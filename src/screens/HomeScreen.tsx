import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useOnlineCount } from '../hooks/useOnlineCount';
import { Button, IconButton, Tap, text } from '../ui/parts';
import { CameraIcon, ChatIcon, GearIcon, Mark, ShareIcon, StarIcon } from '../ui/icons';
import { rateApp, shareApp } from '../lib/share';
import { colors, fonts } from '../ui/theme';

type Mode = 'text' | 'video';

/** Pick Text or Video, then one big Start button. */
export function HomeScreen({ navigation }: { navigation: any }) {
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<Mode>('text');
  const { online, status } = useOnlineCount();

  const card = (m: Mode, label: string, icon: (color: string) => React.ReactNode) => {
    const on = mode === m;
    const fg = on ? colors.ink : colors.white;
    return (
      <Tap
        accessibilityRole="radio"
        accessibilityState={{ checked: on }}
        accessibilityLabel={`${label} chat`}
        onPress={() => setMode(m)}
        style={[styles.card, on && styles.cardOn]}>
        {icon(fg)}
        <Text style={[styles.cardLabel, { color: fg }]}>{label}</Text>
      </Tap>
    );
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.top}>
        <Mark size={34} />
        <Text style={styles.brand}>AnnoChat</Text>
        <View style={styles.spacer} />
        <IconButton label="Settings" onPress={() => navigation.navigate('Settings')}>
          <GearIcon />
        </IconButton>
      </View>

      <Text style={[text.display, styles.title]} accessibilityRole="header">
        How do you want to talk?
      </Text>
      <View style={styles.cards} accessibilityRole="radiogroup">
        {card('text', 'Text', (c) => <ChatIcon color={c} />)}
        {card('video', 'Video', (c) => <CameraIcon size={30} color={c} />)}
      </View>
      <Text style={[text.body, styles.hint]}>
        You'll be matched with one random person. Tap Next anytime to meet someone else.
      </Text>
      {status === 'ready' && online > 0 && (
        <View style={styles.online}>
          <View style={styles.dot} />
          <Text style={styles.onlineText}>
            {online.toLocaleString()} {online === 1 ? 'person' : 'people'} online now
          </Text>
        </View>
      )}

      <View style={styles.spacer} />
      <View style={styles.extras}>
        <Tap accessibilityRole="button" onPress={() => void shareApp()} style={styles.extra}>
          <ShareIcon />
          <Text style={styles.extraText}>Share AnnoChat</Text>
        </Tap>
        <Tap accessibilityRole="button" onPress={() => void rateApp()} style={styles.extra}>
          <StarIcon />
          <Text style={styles.extraText}>Rate us</Text>
        </Tap>
      </View>
      <Button
        label={mode === 'text' ? 'Start text chat' : 'Start video chat'}
        onPress={() => navigation.navigate(mode === 'text' ? 'TextChat' : 'VideoChat')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.sea, paddingHorizontal: 20 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brand: { fontFamily: fonts.display, color: colors.white, fontSize: 24, lineHeight: 30 },
  spacer: { flex: 1 },
  title: { fontSize: 40, lineHeight: 44, marginTop: 40 },
  cards: { flexDirection: 'row', gap: 12, marginTop: 24 },
  card: {
    flex: 1,
    height: 168,
    borderRadius: 24,
    backgroundColor: colors.sea1,
    padding: 18,
    justifyContent: 'space-between',
  },
  cardOn: { backgroundColor: colors.lemon },
  cardLabel: { fontFamily: fonts.bold, fontSize: 20 },
  hint: { marginTop: 20, marginHorizontal: 4 },
  extras: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  extra: {
    flex: 1,
    height: 48,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.ghostBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  extraText: { fontFamily: fonts.semibold, color: colors.white, fontSize: 15 },
  online: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14, marginHorizontal: 4 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.lemon },
  onlineText: { fontFamily: fonts.semibold, color: colors.white, fontSize: 14 },
});
