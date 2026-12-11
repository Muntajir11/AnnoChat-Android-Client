import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, text } from '../ui/parts';
import { CheckIcon, Mark } from '../ui/icons';
import { colors, fonts, links } from '../ui/theme';

const POINTS = [
  "Be kind. There's a real person on the other side.",
  'Keep your name, number and socials to yourself.',
  'Report anyone who makes you uncomfortable.',
];

/** First launch: what this is, the three rules, and the 18+ check, on one screen. */
export function WelcomeScreen({ onDone }: { onDone: () => void }) {
  const insets = useSafeAreaInsets();
  const [agreed, setAgreed] = useState(false);

  return (
    <View style={[styles.root, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 24 }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Mark size={72} />
        <Text style={[text.display, styles.title]} accessibilityRole="header">
          Talk to a stranger
        </Text>
        <Text style={[text.body, styles.lead]}>
          Free text and video chats with random people. No sign-up, no names, and nothing is saved.
        </Text>
        <View style={styles.box}>
          <Text style={styles.boxTitle}>Before you start</Text>
          {POINTS.map((p) => (
            <View key={p} style={styles.point}>
              <CheckIcon color={colors.lemon} />
              <Text style={styles.pointText}>{p}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: agreed }}
        onPress={() => setAgreed((v) => !v)}
        style={styles.agree}>
        <View style={[styles.check, agreed && styles.checkOn]}>{agreed && <CheckIcon size={16} color={colors.ink} />}</View>
        <Text style={styles.agreeText}>
          I'm 18 or older and I agree to the{' '}
          <Text style={styles.link} onPress={() => void Linking.openURL(links.rules)} accessibilityRole="link">
            community rules
          </Text>
        </Text>
      </Pressable>
      <Button label="Get started" onPress={onDone} disabled={!agreed} style={styles.cta} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.sea, paddingHorizontal: 24 },
  scroll: { paddingBottom: 16 },
  title: { fontSize: 46, lineHeight: 52, marginTop: 24 },
  lead: { fontSize: 17, lineHeight: 25, marginTop: 10 },
  box: { marginTop: 28, padding: 18, borderRadius: 22, backgroundColor: colors.sea1, gap: 10 },
  boxTitle: { fontFamily: fonts.bold, color: colors.white, fontSize: 15, marginBottom: 2 },
  point: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  pointText: { flex: 1, fontFamily: fonts.regular, color: colors.white, fontSize: 15, lineHeight: 21 },
  agree: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 4 },
  check: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.mist,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.lemon, borderColor: colors.lemon },
  agreeText: { flex: 1, fontFamily: fonts.regular, color: colors.white, fontSize: 15, lineHeight: 21 },
  link: { color: colors.lemon, textDecorationLine: 'underline' },
  cta: { marginTop: 8 },
});
