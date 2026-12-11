# Play Store listing

Everything Google Play shows on the app's page lives here, so it is versioned with the app:

- `metadata/android/en-US/title.txt`, `short_description.txt`, `full_description.txt`
- `metadata/android/en-US/images/`: `icon.png` (512×512), `featureGraphic.png` (1024×500),
  `phoneScreenshots/` (1080×1920), `sevenInchScreenshots/` (1080×1920), `tenInchScreenshots/` (1920×1080)
- `metadata/android/en-US/video.txt` (optional): the YouTube link of the promo video

## Push it to Google Play

One-time setup (about 10 minutes):

1. Google Cloud console: create a project (or use one), enable **Google Play Android Developer API**,
   then create a **service account** and download its JSON key.
2. Play Console → **Users and permissions** → **Invite new users** → paste the service account's email.
   Under **App permissions** add AnnoChat with **Edit store listing** (and **Release apps to testing tracks**
   if you also want bundle uploads). Send the invite.
3. GitHub → this repo → Settings → Secrets and variables → Actions → **New repository secret**:
   name `PLAY_SERVICE_ACCOUNT_JSON`, value = the whole JSON key.

Then: Actions tab → **Update Play Store listing** → **Run workflow** (try **Dry run** first).

Or from your PC: `pip install google-api-python-client google-auth`, then
`python scripts/play_store_listing.py --key path/to/key.json` (add `--dry-run` to only check).
