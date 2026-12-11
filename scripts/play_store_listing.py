#!/usr/bin/env python3
"""Push the store listing in fastlane/metadata/android/<lang>/ to Google Play.

Uses the official Google Play Developer API (androidpublisher v3) through one "edit":
text (title, short and full description, promo video link), then the icon, feature graphic
and screenshots, then a commit. Nothing goes live until the commit succeeds, and you can
run it with --dry-run to see what would change.

Needs a Google Cloud service account that is invited to your Play Console with permission
to edit the store listing. Pass its key file with --key or in PLAY_SERVICE_ACCOUNT_JSON.

  pip install google-api-python-client google-auth
  python scripts/play_store_listing.py --key service-account.json          # listing + images
  python scripts/play_store_listing.py --key key.json --aab app-release.aab --track internal
"""
import argparse
import json
import os
import sys
from pathlib import Path

PACKAGE = "com.annochat"
ROOT = Path(__file__).resolve().parent.parent / "fastlane" / "metadata" / "android"
IMAGE_DIRS = {  # Play image type -> folder or file name
    "icon": "icon.png",
    "featureGraphic": "featureGraphic.png",
    "phoneScreenshots": "phoneScreenshots",
    "sevenInchScreenshots": "sevenInchScreenshots",
    "tenInchScreenshots": "tenInchScreenshots",
}
LIMITS = {"title": 30, "shortDescription": 80, "fullDescription": 4000}


def read(p: Path) -> str:
    return p.read_text(encoding="utf-8").strip() if p.exists() else ""


def service(key: str):
    from google.oauth2 import service_account
    from googleapiclient.discovery import build

    info = json.loads(Path(key).read_text()) if key and Path(key).exists() else json.loads(os.environ["PLAY_SERVICE_ACCOUNT_JSON"])
    creds = service_account.Credentials.from_service_account_info(
        info, scopes=["https://www.googleapis.com/auth/androidpublisher"]
    )
    return build("androidpublisher", "v3", credentials=creds, static_discovery=True)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--key", default="", help="service account JSON key file (or set PLAY_SERVICE_ACCOUNT_JSON)")
    ap.add_argument("--no-images", action="store_true", help="update text only")
    ap.add_argument("--aab", help="also upload this app bundle")
    ap.add_argument("--track", default="internal", help="track for --aab: internal, alpha, beta or production")
    ap.add_argument("--dry-run", action="store_true", help="check files and limits, change nothing")
    args = ap.parse_args()

    langs = sorted(d.name for d in ROOT.iterdir() if d.is_dir())
    plan = {}
    for lang in langs:
        d = ROOT / lang
        listing = {
            "language": lang,
            "title": read(d / "title.txt"),
            "shortDescription": read(d / "short_description.txt"),
            "fullDescription": read(d / "full_description.txt"),
        }
        video = read(d / "video.txt")
        if video:
            listing["video"] = video
        for field, limit in LIMITS.items():
            if len(listing[field]) > limit:
                print(f"{lang}: {field} is {len(listing[field])} characters, the limit is {limit}", file=sys.stderr)
                return 1
        images = {}
        for kind, name in IMAGE_DIRS.items():
            p = d / "images" / name
            files = sorted(p.glob("*.png")) + sorted(p.glob("*.jpg")) if p.is_dir() else ([p] if p.exists() else [])
            if files:
                images[kind] = files
        plan[lang] = (listing, images)
        print(f"{lang}: title {len(listing['title'])}/30, short {len(listing['shortDescription'])}/80, "
              f"full {len(listing['fullDescription'])}/4000, images " + ", ".join(f"{k} {len(v)}" for k, v in images.items()))

    if args.dry_run:
        print("Dry run: nothing sent.")
        return 0

    from googleapiclient.http import MediaFileUpload

    api = service(args.key)
    edits = api.edits()
    edit_id = edits.insert(packageName=PACKAGE, body={}).execute()["id"]
    try:
        for lang, (listing, images) in plan.items():
            edits.listings().update(packageName=PACKAGE, editId=edit_id, language=lang, body=listing).execute()
            if args.no_images:
                continue
            for kind, files in images.items():
                # Replace, don't append: clear this slot, then upload in file-name order.
                edits.images().deleteall(packageName=PACKAGE, editId=edit_id, language=lang, imageType=kind).execute()
                for f in files:
                    mime = "image/png" if f.suffix == ".png" else "image/jpeg"
                    edits.images().upload(packageName=PACKAGE, editId=edit_id, language=lang, imageType=kind,
                                          media_body=MediaFileUpload(str(f), mimetype=mime)).execute()
                print(f"{lang}: uploaded {len(files)} {kind}")

        if args.aab:
            bundle = edits.bundles().upload(packageName=PACKAGE, editId=edit_id,
                                            media_body=MediaFileUpload(args.aab, mimetype="application/octet-stream",
                                                                       resumable=True)).execute()
            code = bundle["versionCode"]
            edits.tracks().update(packageName=PACKAGE, editId=edit_id, track=args.track,
                                  body={"releases": [{"versionCodes": [str(code)], "status": "completed"}]}).execute()
            print(f"uploaded bundle versionCode {code} to the {args.track} track")

        edits.commit(packageName=PACKAGE, editId=edit_id).execute()
        print("Committed. Changes may take a few hours to show on Google Play.")
        return 0
    except Exception:
        edits.delete(packageName=PACKAGE, editId=edit_id).execute()
        print("Nothing was changed on Google Play.", file=sys.stderr)
        raise


if __name__ == "__main__":
    sys.exit(main())
