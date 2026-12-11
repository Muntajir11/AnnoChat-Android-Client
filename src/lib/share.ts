import { Linking, Share } from 'react-native';
import { links } from '../ui/theme';

/** Opens the system share sheet with a link to the app. */
export async function shareApp() {
  try {
    await Share.share({
      message: `Say hi to a stranger on AnnoChat: free anonymous text and video chat. ${links.playStoreWeb}`,
    });
  } catch {
    /* the person closed the sheet */
  }
}

/** Opens AnnoChat in the Play Store app, or on the web if the store app isn't there. */
export async function rateApp() {
  try {
    await Linking.openURL(links.playStore);
  } catch {
    await Linking.openURL(links.playStoreWeb).catch(() => undefined);
  }
}
