import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from './theme';

/** Pressable with a small press-in, used for every tappable thing. */
export function Tap({ style, children, ...rest }: PressableProps & { style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      {...rest}
      android_ripple={undefined}
      style={({ pressed }) => [style, pressed && styles.pressed, rest.disabled && styles.disabled]}>
      {children as React.ReactNode}
    </Pressable>
  );
}

type Variant = 'lemon' | 'white' | 'ghost' | 'plain';

export function Button({
  label,
  onPress,
  variant = 'lemon',
  disabled,
  style,
  icon,
}: {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  icon?: React.ReactNode;
}) {
  const v = VARIANTS[variant];
  return (
    <Tap
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      onPress={onPress}
      disabled={disabled}
      style={[styles.button, v.box, style]}>
      {icon}
      <Text style={[styles.buttonText, v.text]}>{label}</Text>
    </Tap>
  );
}

const VARIANTS: Record<Variant, { box: ViewStyle; text: { color: string; fontFamily: string; fontSize?: number } }> = {
  lemon: { box: { backgroundColor: colors.lemon, height: 60 }, text: { color: colors.ink, fontFamily: fonts.bold } },
  white: { box: { backgroundColor: colors.white, height: 60 }, text: { color: colors.ink, fontFamily: fonts.bold } },
  ghost: {
    box: { borderWidth: 1.5, borderColor: colors.ghostBorder, height: 56 },
    text: { color: colors.white, fontFamily: fonts.semibold, fontSize: 17 },
  },
  plain: { box: { height: 56 }, text: { color: colors.white, fontFamily: fonts.semibold, fontSize: 17 } },
};

export function IconButton({
  label,
  onPress,
  children,
  background = colors.sea1,
  size = 44,
  radius = 14,
  selected,
  disabled,
}: {
  label: string;
  onPress: () => void;
  children: React.ReactNode;
  background?: string;
  size?: number;
  radius?: number;
  selected?: boolean;
  disabled?: boolean;
}) {
  return (
    <Tap
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? { disabled: !!disabled } : { selected, disabled: !!disabled }}
      hitSlop={size < 48 ? 4 : 0}
      disabled={disabled}
      onPress={onPress}
      style={[styles.iconButton, { width: size, height: size, borderRadius: radius, backgroundColor: background }]}>
      {children}
    </Tap>
  );
}

/** A blank speech-bubble avatar: strangers have no face or name until they share one. */
export function StrangerAvatar() {
  return <View style={styles.avatar} />;
}

function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduce);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => sub.remove();
  }, []);
  return reduce;
}

const GREETINGS = ['hi', 'hola', 'नमस्ते', 'salut', '안녕', 'hey'];

/** The lemon bubble. While searching it cycles greetings in different languages. */
export function GreetingBubble({ cycling = true, scale = 1 }: { cycling?: boolean; scale?: number }) {
  const reduce = useReduceMotion();
  const [i, setI] = useState(0);
  const fade = useRef(new Animated.Value(1)).current;
  const animate = cycling && !reduce;

  useEffect(() => {
    if (!animate) return;
    const id = setInterval(() => {
      Animated.timing(fade, { toValue: 0, duration: 160, useNativeDriver: true }).start(() => {
        setI((n) => (n + 1) % GREETINGS.length);
        Animated.timing(fade, { toValue: 1, duration: 200, useNativeDriver: true }).start();
      });
    }, 1000);
    return () => clearInterval(id);
  }, [animate, fade]);

  const word = animate ? GREETINGS[i] : 'hi';
  const lift = fade.interpolate({ inputRange: [0, 1], outputRange: [8, 0] });
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      style={[styles.bubble, { transform: [{ scale }] }]}>
      <Animated.Text style={[styles.bubbleText, { opacity: fade, transform: [{ translateY: lift }] }]}>{word}</Animated.Text>
    </View>
  );
}

/** Shown only when the connection to the server drops. */
export function ConnectionBanner({ status, onReconnect }: { status: string; onReconnect: () => void }) {
  if (status !== 'closed' && status !== 'reconnecting') return null;
  return (
    <View style={styles.banner} accessibilityLiveRegion="polite">
      <Text style={styles.bannerText}>{status === 'reconnecting' ? 'Lost connection. Reconnecting…' : "You're offline."}</Text>
      <Tap accessibilityRole="button" onPress={onReconnect} hitSlop={10}>
        <Text style={styles.bannerAction}>Reconnect</Text>
      </Tap>
    </View>
  );
}

/** "Stranger left the chat" card with the two ways forward. */
export function LeftCard({ onFind, onHome }: { onFind: () => void; onHome: () => void }) {
  return (
    <View style={styles.card} accessibilityLiveRegion="polite">
      <Text style={styles.cardTitle} accessibilityRole="header">
        Stranger left the chat
      </Text>
      <Text style={styles.cardBody}>That's how it goes. Someone new is a tap away.</Text>
      <View style={styles.stack}>
        <Button label="Find someone new" onPress={onFind} />
        <Button label="Back to home" variant="ghost" onPress={onHome} />
      </View>
    </View>
  );
}

const REASONS = [
  ['spam', 'Spam or ads'],
  ['sexual', 'Sexual content'],
  ['harassment', 'Harassment or hate'],
  ['underage', 'Seems under 18'],
  ['other', 'Something else'],
] as const;

/** Bottom sheet: pick a reason, then report and move on in one tap. */
export function ReportSheet({
  visible,
  onReport,
  onCancel,
}: {
  visible: boolean;
  onReport: (reason: string) => void;
  onCancel: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [reason, setReason] = useState('');
  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent navigationBarTranslucent onRequestClose={onCancel}>
      <Pressable style={styles.scrim} onPress={onCancel} accessibilityLabel="Close" />
      <View style={[styles.sheet, { paddingBottom: Math.max(26, insets.bottom + 16) }]} accessibilityViewIsModal>
        <View style={styles.grabber} />
        <Text style={styles.sheetTitle} accessibilityRole="header">
          Report this person
        </Text>
        <Text style={styles.sheetBody}>We'll end the chat right away. They won't know it was you.</Text>
        <View accessibilityRole="radiogroup">
          {REASONS.map(([value, label]) => {
            const on = reason === value;
            return (
              <Pressable
                key={value}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                onPress={() => setReason(value)}
                style={styles.reason}>
                <View style={[styles.radio, on && styles.radioOn]}>{on && <View style={styles.radioDot} />}</View>
                <Text style={styles.reasonText}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
        <View style={[styles.stack, styles.sheetActions]}>
          <Button
            label="Report and find someone new"
            variant="white"
            disabled={!reason}
            onPress={() => {
              onReport(reason);
              setReason('');
            }}
          />
          <Button
            label="Cancel"
            variant="ghost"
            onPress={() => {
              setReason('');
              onCancel();
            }}
          />
        </View>
      </View>
    </Modal>
  );
}

export const text = StyleSheet.create({
  display: { fontFamily: fonts.display, color: colors.white },
  body: { fontFamily: fonts.regular, color: colors.foam, fontSize: 15, lineHeight: 21 },
});

const styles = StyleSheet.create({
  pressed: { transform: [{ scale: 0.97 }], opacity: 0.92 },
  disabled: { opacity: 0.5 },
  button: { borderRadius: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 20 },
  buttonText: { fontSize: 18 },
  iconButton: { alignItems: 'center', justifyContent: 'center' },
  avatar: {
    width: 42,
    height: 42,
    backgroundColor: colors.white,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    borderBottomRightRadius: 14,
    borderBottomLeftRadius: 4,
  },
  bubble: {
    width: 260,
    height: 150,
    backgroundColor: colors.lemon,
    borderTopLeftRadius: 48,
    borderTopRightRadius: 48,
    borderBottomRightRadius: 48,
    borderBottomLeftRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleText: { fontFamily: fonts.display, fontSize: 60, lineHeight: 92, color: colors.ink, includeFontPadding: false },
  banner: {
    backgroundColor: colors.seaDeep,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  bannerText: { fontFamily: fonts.regular, color: colors.foam, fontSize: 14 },
  bannerAction: { fontFamily: fonts.semibold, color: colors.lemon, fontSize: 14 },
  card: { backgroundColor: colors.sea1, borderRadius: 28, paddingHorizontal: 20, paddingTop: 22, paddingBottom: 20 },
  cardTitle: { fontFamily: fonts.display, color: colors.white, fontSize: 28, lineHeight: 34 },
  cardBody: { fontFamily: fonts.regular, color: colors.foam, fontSize: 15, marginTop: 4, marginBottom: 18 },
  stack: { gap: 10 },
  sheetActions: { marginTop: 18 },
  scrim: { flex: 1, backgroundColor: 'rgba(7,60,70,0.7)' },
  sheet: {
    backgroundColor: colors.sea1,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: colors.line, marginBottom: 18 },
  sheetTitle: { fontFamily: fonts.display, color: colors.white, fontSize: 30, lineHeight: 36 },
  sheetBody: { fontFamily: fonts.regular, color: colors.foam, fontSize: 15, lineHeight: 21, marginTop: 4, marginBottom: 6 },
  reason: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.mist, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: colors.white },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.white },
  reasonText: { fontFamily: fonts.regular, color: colors.white, fontSize: 16 },
});
