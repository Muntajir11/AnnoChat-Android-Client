import React from 'react';
import Svg, { Path, Rect, Circle, Text as SvgText } from 'react-native-svg';
import { colors } from './theme';

// One stroke icon set on a 24px grid.
type P = { size?: number; color?: string; strokeWidth?: number };

function Icon({ size = 22, color = colors.white, strokeWidth = 2, children }: P & { children: React.ReactNode }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {children}
    </Svg>
  );
}

export const BackIcon = (p: P) => (
  <Icon {...p}>
    <Path d="M15 5l-7 7 7 7" />
  </Icon>
);
export const FlagIcon = (p: P) => (
  <Icon size={20} {...p}>
    <Path d="M5 21V4h11l-1.5 4L16 12H5" />
  </Icon>
);
export const SendIcon = (p: P) => (
  <Icon strokeWidth={2.4} {...p}>
    <Path d="M5 12h14M13 6l6 6-6 6" />
  </Icon>
);
export const GearIcon = (p: P) => (
  <Icon size={20} {...p}>
    <Circle cx="12" cy="12" r="3" />
    <Path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
  </Icon>
);
export const ChatIcon = (p: P) => (
  <Icon size={30} {...p}>
    <Path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
  </Icon>
);
export const CameraIcon = (p: P) => (
  <Icon size={24} {...p}>
    <Rect x="2" y="6" width="14" height="12" rx="3" />
    <Path d="M16 10l6-3v10l-6-3" />
  </Icon>
);
export const CameraOffIcon = (p: P) => (
  <Icon size={24} {...p}>
    <Path d="M16 16v-1M10 6h3a3 3 0 0 1 3 3v1l6-3v10M5 6a3 3 0 0 0-3 3v6a3 3 0 0 0 3 3h8M3 3l18 18" />
  </Icon>
);
export const MicIcon = (p: P) => (
  <Icon size={24} {...p}>
    <Rect x="9" y="3" width="6" height="11" rx="3" />
    <Path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
  </Icon>
);
export const MicOffIcon = (p: P) => (
  <Icon size={24} {...p}>
    <Path d="M9 9V6a3 3 0 0 1 6 0v5M15 14a3 3 0 0 1-6-1M5 11a7 7 0 0 0 11.5 5.4M19 11a7 7 0 0 1-.6 2.8M12 18v3M3 3l18 18" />
  </Icon>
);
export const FlipIcon = (p: P) => (
  <Icon size={24} {...p}>
    <Path d="M4 8V5h3M20 16v3h-3M4 5a9 9 0 0 1 15 4M20 19a9 9 0 0 1-15-4" />
  </Icon>
);
export const CloseIcon = (p: P) => (
  <Icon size={24} {...p}>
    <Path d="M6 6l12 12M18 6L6 18" />
  </Icon>
);
export const CheckIcon = (p: P) => (
  <Icon size={20} strokeWidth={2.4} {...p}>
    <Path d="M5 12l5 5 9-10" />
  </Icon>
);
export const ChevronIcon = (p: P) => (
  <Icon size={18} {...p}>
    <Path d="M9 5l7 7-7 7" />
  </Icon>
);

export const ShareIcon = (p: P) => (
  <Icon size={20} {...p}>
    <Circle cx="18" cy="5" r="3" />
    <Circle cx="6" cy="12" r="3" />
    <Circle cx="18" cy="19" r="3" />
    <Path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
  </Icon>
);
export const StarIcon = (p: P) => (
  <Icon size={20} {...p}>
    <Path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />
  </Icon>
);

/** The AnnoChat mark: a lemon speech bubble that says "hi". */
export function Mark({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Path d="M8 4h32a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H22l-10 8v-8H8a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6z" fill={colors.lemon} />
      <SvgText x="24" y="27" textAnchor="middle" fontFamily="Baloo2-ExtraBold" fontSize="20" fill={colors.ink}>
        hi
      </SvgText>
    </Svg>
  );
}
