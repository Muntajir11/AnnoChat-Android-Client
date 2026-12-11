import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, ScrollView, StyleSheet, Text, TextInput, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSignaling } from '../hooks/useSignaling';
import { usePeerChat } from '../hooks/usePeerChat';
import { filterText } from '../lib/filter';
import { getKeywordFilterEnabled } from '../lib/settings';
import { MAX_INPUT_CHARS, MAX_RELAY_TEXT } from '../lib/protocol';
import {
  Button,
  ConnectionBanner,
  GreetingBubble,
  IconButton,
  LeftCard,
  ReportSheet,
  StrangerAvatar,
  Tap,
  text,
} from '../ui/parts';
import { BackIcon, FlagIcon, SendIcon } from '../ui/icons';
import { colors, fonts } from '../ui/theme';

export function TextChatScreen({ navigation }: { navigation: any }) {
  const insets = useSafeAreaInsets();
  const [filterOn, setFilterOn] = useState(true);
  const [input, setInput] = useState('');
  const [reporting, setReporting] = useState(false);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const autoStarted = useRef(false);
  const signaling = useSignaling();
  const chat = usePeerChat({ send: signaling.send, onFrame: signaling.onFrame, mode: 'text' });

  useEffect(() => {
    void getKeywordFilterEnabled().then(setFilterOn);
  }, []);

  // With the keyboard up, drop the navigation-bar inset under the composer and keep the newest message in view.
  const [keyboardUp, setKeyboardUp] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardUp(true);
      scrollRef.current?.scrollToEnd({ animated: true });
    });
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardUp(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  useEffect(() => {
    void signaling.connect('text');
    return () => signaling.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- connect once per mount
  }, []);

  // People came here from "Start text chat", so start looking as soon as we're connected.
  useEffect(() => {
    if (signaling.status === 'ready' && !autoStarted.current) {
      autoStarted.current = true;
      chat.find();
    }
  }, [signaling.status, chat]);

  useEffect(() => {
    if (!chat.matched) setReporting(false);
  }, [chat.matched]);

  const ready = chat.matched && chat.transport !== 'none';
  const composerPad = keyboardUp ? 10 : insets.bottom + 14;
  const maxLen = chat.transport === 'relay' ? MAX_RELAY_TEXT : MAX_INPUT_CHARS;
  const messages = chat.messages.filter((m) => m.sender !== 'system');

  const leaveAndGoHome = () => {
    if (chat.matched) chat.leave();
    else if (chat.searching) chat.cancel();
    navigation.goBack();
  };

  const send = () => {
    const t = input.trim();
    if (!ready || !t) return;
    chat.sendTyping(false);
    if (chat.sendMessage(t)) setInput('');
  };

  const banner = <ConnectionBanner status={signaling.status} onReconnect={() => void signaling.reconnect()} />;

  // Before a match: connecting, searching, or idle after Cancel.
  if (!chat.matched && !chat.peerLeft) {
    const connecting = signaling.status !== 'ready';
    return (
      <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom + 24 }]}>
        {banner}
        <View style={styles.topLeft}>
          <IconButton label="Back to home" onPress={leaveAndGoHome} background="transparent">
            <BackIcon />
          </IconButton>
        </View>
        <View style={styles.center}>
          <GreetingBubble cycling={chat.searching} />
          <Text style={[text.display, styles.waitTitle]} accessibilityRole="header" accessibilityLiveRegion="polite">
            {chat.searching ? 'Finding someone…' : connecting ? 'Connecting…' : 'Ready when you are'}
          </Text>
          <Text style={[text.body, styles.waitBody]}>
            {chat.chatError ||
              signaling.error ||
              (chat.searching
                ? 'This usually takes a few seconds.'
                : "You'll be matched with one random person. Tap Next anytime to meet someone else.")}
          </Text>
        </View>
        <View style={styles.pad}>
          {chat.searching ? (
            <Button label="Cancel" variant="plain" onPress={() => chat.cancel()} />
          ) : (
            <Button label="Find someone" onPress={() => chat.find()} disabled={connecting} />
          )}
        </View>
      </View>
    );
  }

  const status = chat.peerLeft
    ? 'Left the chat'
    : chat.connectFailed
      ? "Couldn't connect"
      : chat.transport === 'none'
        ? 'Connecting…'
        : chat.peerTyping
          ? 'Typing…'
          : 'Online';

  // Edge-to-edge (Android 15+) ignores adjustResize, so lift the input above the keyboard here.
  return (
    <KeyboardAvoidingView style={[styles.root, { paddingTop: insets.top }]} behavior="padding">
      {banner}
      <View style={styles.header}>
        <IconButton label="Leave chat" onPress={leaveAndGoHome} background="transparent">
          <BackIcon />
        </IconButton>
        <StrangerAvatar />
        <View style={styles.headerText}>
          <Text style={styles.name}>Stranger</Text>
          <Text style={styles.status} accessibilityLiveRegion="polite">
            {status}
          </Text>
        </View>
        {chat.matched && (
          <IconButton label="Report this person" onPress={() => setReporting(true)}>
            <FlagIcon />
          </IconButton>
        )}
      </View>

      <ScrollView
        ref={scrollRef}
        style={[styles.list, chat.peerLeft && styles.faded]}
        contentContainerStyle={styles.listContent}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        keyboardShouldPersistTaps="handled">
        <Text style={styles.intro}>You're chatting with a random stranger</Text>
        {chat.connectFailed && (
          <Text style={styles.intro}>We couldn't connect you two. Tap Next to try someone else.</Text>
        )}
        {messages.map((m) =>
          m.sender === 'you' ? (
            <Text key={m.id} style={[styles.msg, styles.mine]}>
              {m.text}
            </Text>
          ) : (
            <Text key={m.id} style={[styles.msg, styles.theirs]}>
              {filterText(m.text, filterOn)}
            </Text>
          ),
        )}
        {chat.peerTyping && chat.matched && (
          <View style={styles.typing} accessibilityLabel="Stranger is typing">
            <View style={styles.typingDot} />
            <View style={[styles.typingDot, styles.dot2]} />
            <View style={[styles.typingDot, styles.dot3]} />
          </View>
        )}
      </ScrollView>

      {chat.peerLeft ? (
        <View style={[styles.leftWrap, { paddingBottom: insets.bottom + 26 }]}>
          <LeftCard onFind={() => chat.find()} onHome={() => navigation.goBack()} />
        </View>
      ) : (
        <View style={[styles.composer, { paddingBottom: composerPad }]}>
          <Tap accessibilityRole="button" onPress={() => chat.next()} style={styles.next}>
            <Text style={styles.nextText}>Next</Text>
          </Tap>
          <View style={styles.field}>
            <TextInput
              value={input}
              onChangeText={(v) => {
                setInput(v);
                chat.sendTyping(v.length > 0);
                if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
                typingTimeoutRef.current = setTimeout(() => chat.sendTyping(false), 1500);
              }}
              onSubmitEditing={send}
              submitBehavior="submit"
              returnKeyType="send"
              editable={ready}
              maxLength={maxLen}
              placeholder={ready ? 'Message' : 'Connecting…'}
              placeholderTextColor={colors.mist}
              accessibilityLabel="Message"
              style={styles.input}
            />
          </View>
          <IconButton
            label="Send message"
            onPress={send}
            disabled={!ready || !input.trim()}
            background={colors.lemon}
            size={52}
            radius={18}>
            <SendIcon color={colors.ink} />
          </IconButton>
        </View>
      )}

      <ReportSheet
        visible={reporting}
        onCancel={() => setReporting(false)}
        onReport={(reason) => {
          chat.report(reason);
          setReporting(false);
          chat.next();
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.sea },
  topLeft: { paddingHorizontal: 12, paddingTop: 8 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  waitTitle: { fontSize: 40, lineHeight: 46, marginTop: 40, textAlign: 'center' },
  waitBody: { fontSize: 17, lineHeight: 24, marginTop: 10, textAlign: 'center' },
  pad: { paddingHorizontal: 24 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  headerText: { flex: 1, minWidth: 0 },
  name: { fontFamily: fonts.bold, color: colors.white, fontSize: 17 },
  status: { fontFamily: fonts.regular, color: colors.foam, fontSize: 13, marginTop: 1 },
  list: { flex: 1 },
  faded: { opacity: 0.75 },
  listContent: { paddingHorizontal: 14, paddingVertical: 18, gap: 10 },
  intro: { alignSelf: 'center', textAlign: 'center', fontFamily: fonts.regular, color: colors.foam, fontSize: 13, marginBottom: 4 },
  msg: {
    maxWidth: '78%',
    paddingHorizontal: 15,
    paddingVertical: 11,
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 22,
    overflow: 'hidden',
  },
  mine: {
    alignSelf: 'flex-end',
    backgroundColor: colors.lemon,
    color: colors.ink,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 6,
  },
  theirs: {
    alignSelf: 'flex-start',
    backgroundColor: colors.sea2,
    color: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    borderBottomLeftRadius: 6,
  },
  typing: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: 5,
    backgroundColor: colors.sea2,
    paddingHorizontal: 16,
    paddingVertical: 15,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    borderBottomLeftRadius: 6,
  },
  typingDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.white },
  dot2: { opacity: 0.6 },
  dot3: { opacity: 0.3 },
  leftWrap: { paddingHorizontal: 12 },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  next: { height: 52, paddingHorizontal: 18, borderRadius: 18, backgroundColor: colors.white, justifyContent: 'center' },
  nextText: { fontFamily: fonts.bold, color: colors.ink, fontSize: 16 },
  field: { flex: 1, minWidth: 0, height: 52, borderRadius: 18, backgroundColor: colors.sea1, justifyContent: 'center', paddingHorizontal: 16 },
  input: { fontFamily: fonts.regular, color: colors.white, fontSize: 16, padding: 0 },
});
