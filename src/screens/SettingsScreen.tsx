import React, { useEffect, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import { SETTINGS_KEYS, type CameraFacing } from '../lib/settings';
import { IconButton, Tap } from '../ui/parts';
import { BackIcon, ChevronIcon } from '../ui/icons';
import { colors, fonts, links } from '../ui/theme';
import { rateApp, shareApp } from '../lib/share';

function Toggle({ label, sub, on, onChange }: { label: string; sub: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <Tap
      accessibilityRole="switch"
      accessibilityState={{ checked: on }}
      accessibilityLabel={label}
      accessibilityHint={sub}
      onPress={() => onChange(!on)}
      style={[styles.row, styles.rowLine]}>
      <View style={styles.rowText}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowSub}>{sub}</Text>
      </View>
      <View style={[styles.track, on && styles.trackOn]}>
        <View style={[styles.knob, on && styles.knobOn]} />
      </View>
    </Tap>
  );
}

function LinkRow({ label, url, last }: { label: string; url: string; last?: boolean }) {
  return (
    <Tap
      accessibilityRole="link"
      onPress={() => void Linking.openURL(url).catch(() => undefined)}
      style={[styles.row, !last && styles.rowLine]}>
      <Text style={[styles.rowLabel, styles.flex]}>{label}</Text>
      <ChevronIcon color={colors.foam} />
    </Tap>
  );
}

function ActionRow({ label, onPress, last }: { label: string; onPress: () => void; last?: boolean }) {
  return (
    <Tap accessibilityRole="button" onPress={onPress} style={[styles.row, !last && styles.rowLine]}>
      <Text style={[styles.rowLabel, styles.flex]}>{label}</Text>
      <ChevronIcon color={colors.foam} />
    </Tap>
  );
}

export function SettingsScreen({ navigation }: { navigation: any }) {
  const insets = useSafeAreaInsets();
  const [alerts, setAlerts] = useState(true);
  const [filterOn, setFilterOn] = useState(true);
  const [camera, setCamera] = useState<CameraFacing>('user');

  useEffect(() => {
    void (async () => {
      const [[, n], [, f], [, c]] = await AsyncStorage.multiGet([
        SETTINGS_KEYS.notifications,
        SETTINGS_KEYS.filter,
        SETTINGS_KEYS.camera,
      ]);
      if (n !== null) setAlerts(n !== '0');
      if (f !== null) setFilterOn(f !== '0');
      if (c === 'environment' || c === 'user') setCamera(c);
    })();
  }, []);

  const save = (key: string, value: string) => void AsyncStorage.setItem(key, value);

  const segment = (value: CameraFacing, label: string) => {
    const on = camera === value;
    return (
      <Tap
        accessibilityRole="radio"
        accessibilityState={{ checked: on }}
        onPress={() => {
          setCamera(value);
          save(SETTINGS_KEYS.camera, value);
        }}
        style={[styles.seg, on && styles.segOn]}>
        <Text style={[styles.segText, on && styles.segTextOn]}>{label}</Text>
      </Tap>
    );
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.head}>
        <IconButton label="Back" onPress={() => navigation.goBack()} background="transparent">
          <BackIcon />
        </IconButton>
        <Text style={styles.title} accessibilityRole="header">
          Settings
        </Text>
      </View>

      <Text style={styles.section}>Chat</Text>
      <View style={styles.group}>
        <Toggle
          label="Hide rude words"
          sub="Blocks common slurs and spam in messages you receive."
          on={filterOn}
          onChange={(v) => {
            setFilterOn(v);
            save(SETTINGS_KEYS.filter, v ? '1' : '0');
          }}
        />
        <Toggle
          label="Notifications"
          sub="News and updates from AnnoChat."
          on={alerts}
          onChange={(v) => {
            setAlerts(v);
            save(SETTINGS_KEYS.notifications, v ? '1' : '0');
          }}
        />
        <View style={styles.row}>
          <Text style={[styles.rowLabel, styles.flex]}>Video starts with</Text>
          <View style={styles.segs} accessibilityRole="radiogroup">
            {segment('user', 'Front')}
            {segment('environment', 'Back')}
          </View>
        </View>
      </View>

      <Text style={styles.section}>Help</Text>
      <View style={styles.group}>
        <LinkRow label="Community rules" url={links.rules} />
        <LinkRow label="Privacy policy" url={links.privacy} />
        <LinkRow label="Contact support" url={links.support} />
        <ActionRow label="Share AnnoChat" onPress={() => void shareApp()} />
        <ActionRow label="Rate AnnoChat" onPress={() => void rateApp()} last />
      </View>

      <Text style={styles.version}>AnnoChat {DeviceInfo.getVersion()}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.sea },
  content: { paddingHorizontal: 16, flexGrow: 1 },
  flex: { flex: 1 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  title: { fontFamily: fonts.display, color: colors.white, fontSize: 30, lineHeight: 38 },
  section: { fontFamily: fonts.semibold, color: colors.foam, fontSize: 14, marginTop: 22, marginBottom: 8, marginHorizontal: 4 },
  group: { backgroundColor: colors.sea1, borderRadius: 22, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 16, minHeight: 56 },
  rowLine: { borderBottomWidth: 1, borderBottomColor: colors.line },
  rowText: { flex: 1 },
  rowLabel: { fontFamily: fonts.semibold, color: colors.white, fontSize: 16 },
  rowSub: { fontFamily: fonts.regular, color: colors.foam, fontSize: 14, lineHeight: 19, marginTop: 3 },
  track: { width: 52, height: 30, borderRadius: 15, backgroundColor: colors.sea2, padding: 4 },
  trackOn: { backgroundColor: colors.lemon },
  knob: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.white },
  knobOn: { marginLeft: 22, backgroundColor: colors.sea },
  segs: { flexDirection: 'row', padding: 3, borderRadius: 12, backgroundColor: colors.sea2 },
  seg: { height: 36, paddingHorizontal: 14, borderRadius: 9, justifyContent: 'center' },
  segOn: { backgroundColor: colors.lemon },
  segText: { fontFamily: fonts.semibold, color: colors.white, fontSize: 14 },
  segTextOn: { fontFamily: fonts.bold, color: colors.sea },
  version: { marginTop: 'auto', paddingTop: 28, textAlign: 'center', fontFamily: fonts.regular, color: colors.foam, fontSize: 13 },
});
