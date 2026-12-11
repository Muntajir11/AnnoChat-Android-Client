// Ocean + lemon. Names describe the role, not the hue.
export const colors = {
  sea: '#0B4F5C',
  seaDeep: '#073C46',
  sea1: '#14606E',
  sea2: '#1D7180',
  ink: '#083A44',
  lemon: '#FFE45C',
  foam: '#C2EEF2',
  mist: '#93C3CB',
  white: '#FFFFFF',
  line: 'rgba(255,255,255,0.12)',
  ghostBorder: 'rgba(255,255,255,0.18)',
  scrim: 'rgba(7,60,70,0.75)',
} as const;

// Static font files in assets/fonts (Android uses the file name as the family).
export const fonts = {
  display: 'Baloo2-ExtraBold',
  regular: 'Onest-Regular',
  medium: 'Onest-Medium',
  semibold: 'Onest-SemiBold',
  bold: 'Onest-Bold',
} as const;

export const links = {
  rules: 'https://annnochat.me/#rules',
  privacy: 'https://annnochat.me/privacy',
  support: 'mailto:support@annnochat.me?subject=AnnoChat%20app',
  playStore: 'market://details?id=com.annochat',
  playStoreWeb: 'https://play.google.com/store/apps/details?id=com.annochat',
} as const;
