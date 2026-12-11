import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RTCView, mediaDevices, MediaStream } from 'react-native-webrtc';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSignaling } from '../../hooks/useSignaling';
import { usePeerChat } from '../../hooks/usePeerChat';
import { useAudioManager } from '../../utils/useAudioManager';
import { requestCameraAndMicrophonePermissions } from '../../utils/permissions';
import { getDefaultCamera, type CameraFacing } from '../../lib/settings';
import { useCallTiming } from './useCallTiming';
import { LocalVideoDraggable } from './LocalVideoDraggable';
import { Button, ConnectionBanner, GreetingBubble, IconButton, LeftCard, ReportSheet, Tap, text } from '../../ui/parts';
import { BackIcon, CameraIcon, CameraOffIcon, CloseIcon, FlagIcon, FlipIcon, MicIcon, MicOffIcon } from '../../ui/icons';
import { colors, fonts } from '../../ui/theme';

async function getMedia(facing: CameraFacing) {
  const attempts = [
    { audio: true, video: { facingMode: facing } },
    { audio: true, video: true },
    { audio: true, video: false },
  ];
  let last: unknown;
  for (const constraints of attempts) {
    try {
      return (await mediaDevices.getUserMedia(constraints)) as unknown as MediaStream;
    } catch (err) {
      last = err;
    }
  }
  throw last instanceof Error ? last : new Error('Could not access camera or microphone');
}

function clock(secs: number) {
  return `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
}

export function VideoChatScreen({ navigation }: { navigation: any }) {
  const insets = useSafeAreaInsets();
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [facing, setFacing] = useState<CameraFacing>('user');
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCamOn, setIsCamOn] = useState(true);
  const [reporting, setReporting] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const audio = useAudioManager();
  const signaling = useSignaling();
  const chat = usePeerChat({
    send: signaling.send,
    onFrame: signaling.onFrame,
    mode: 'video',
    localStream,
    onRemoteStream: (s) => setRemoteStream(s),
  });
  const elapsed = useCallTiming(chat.matched);

  // Open the camera check with the camera already on.
  const started = useRef(false);
  useEffect(() => {
    void signaling.connect('video');
    void getDefaultCamera().then((f) => {
      setFacing(f);
      if (!started.current) {
        started.current = true;
        void startCamera(f);
      }
    });
    return () => signaling.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per mount
  }, []);

  // Stop the camera and restore audio routing when leaving the screen.
  const streamRef = useRef(localStream);
  useEffect(() => {
    streamRef.current = localStream;
  }, [localStream]);
  useEffect(
    () => () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      void audio.restoreAudioSettings();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- unmount only
    [],
  );

  useEffect(() => {
    if (!chat.matched) {
      setRemoteStream(null);
      setReporting(false);
    }
  }, [chat.matched]);

  async function startCamera(f: CameraFacing = facing) {
    setAsking(true);
    try {
      const ok = await requestCameraAndMicrophonePermissions();
      if (!ok) {
        setMediaError('Camera or microphone permission was denied. You can allow it in Android settings.');
        return null;
      }
      await audio.setupAudioForVideoCall();
      const stream = await getMedia(f);
      setLocalStream(stream);
      setIsMicOn(true);
      setIsCamOn(true);
      setMediaError(null);
      return stream;
    } catch (err) {
      setMediaError(err instanceof Error ? err.message : 'Could not start the camera');
      return null;
    } finally {
      setAsking(false);
    }
  }

  async function flip() {
    const next = facing === 'user' ? 'environment' : 'user';
    try {
      const stream = await getMedia(next);
      stream.getAudioTracks().forEach((t) => (t.enabled = isMicOn));
      stream.getVideoTracks().forEach((t) => (t.enabled = isCamOn));
      const v = stream.getVideoTracks()[0];
      const a = stream.getAudioTracks()[0];
      if (v) await chat.replaceTrack(v);
      if (a) await chat.replaceTrack(a);
      localStream?.getTracks().forEach((t) => t.stop());
      setFacing(next);
      setLocalStream(stream);
      setMediaError(null);
    } catch (err) {
      setMediaError(err instanceof Error ? err.message : 'Could not switch camera');
    }
  }

  const toggleMic = () => {
    localStream?.getAudioTracks().forEach((t) => (t.enabled = !isMicOn));
    setIsMicOn((v) => !v);
  };
  const toggleCam = () => {
    localStream?.getVideoTracks().forEach((t) => (t.enabled = !isCamOn));
    setIsCamOn((v) => !v);
  };

  const start = async () => {
    const stream = localStream || (await startCamera());
    if (stream) chat.find();
  };

  const goHome = () => {
    if (chat.matched) chat.leave();
    else if (chat.searching) chat.cancel();
    navigation.goBack();
  };

  const banner = <ConnectionBanner status={signaling.status} onReconnect={() => void signaling.reconnect()} />;
  const micLabel = isMicOn ? 'Mute microphone' : 'Unmute microphone';

  // In a call, or the stranger just left: their video fills the screen.
  if (chat.matched || chat.peerLeft) {
    return (
      <View style={styles.call}>
        {remoteStream ? (
          <RTCView streamURL={remoteStream.toURL()} style={StyleSheet.absoluteFill} objectFit="cover" />
        ) : (
          <View style={[StyleSheet.absoluteFill, styles.callEmpty]}>
            {!chat.peerLeft && (
              <Text style={[text.body, styles.centerText]} accessibilityLiveRegion="polite">
                {chat.connectFailed ? "We couldn't connect you two. Tap Next to try someone else." : 'Connecting…'}
              </Text>
            )}
          </View>
        )}
        <View style={[styles.callTop, { top: insets.top + 12 }]}>
          <Text style={styles.chip}>Stranger</Text>
          {chat.matched && (
            <Text style={[styles.chip, styles.time]} accessibilityLabel={`Call time ${clock(elapsed)}`}>
              {clock(elapsed)}
            </Text>
          )}
          <View style={styles.flex} />
          {chat.matched && (
            <IconButton label="Report this person" onPress={() => setReporting(true)} background={colors.scrim}>
              <FlagIcon />
            </IconButton>
          )}
        </View>
        {chat.matched && (
          <LocalVideoDraggable
            stream={localStream}
            mirror={facing === 'user'}
            bottom={insets.bottom + 124}
            minBottom={insets.bottom + 96}
            minTop={insets.top + 72}
          />
        )}
        {chat.peerLeft ? (
          <View style={[styles.callBottom, { bottom: insets.bottom + 26 }]}>
            <LeftCard onFind={() => chat.find()} onHome={goHome} />
          </View>
        ) : (
          <View style={[styles.callBottom, styles.controls, { bottom: insets.bottom + 28 }]}>
            <IconButton label="Leave video chat" onPress={() => chat.leave()} background={colors.scrim} size={56} radius={18}>
              <CloseIcon />
            </IconButton>
            <IconButton label={micLabel} selected={!isMicOn} onPress={toggleMic} background={colors.scrim} size={56} radius={18}>
              {isMicOn ? <MicIcon /> : <MicOffIcon />}
            </IconButton>
            <IconButton label="Flip camera" onPress={() => void flip()} background={colors.scrim} size={56} radius={18}>
              <FlipIcon />
            </IconButton>
            <Tap accessibilityRole="button" onPress={() => chat.next()} style={styles.next}>
              <Text style={styles.nextText}>Next</Text>
            </Tap>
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
      </View>
    );
  }

  // Camera check, and the wait while we find someone.
  const connecting = signaling.status !== 'ready';
  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom + 28 }]}>
      {banner}
      <View style={styles.topLeft}>
        <IconButton label="Back to home" onPress={goHome} background="transparent">
          <BackIcon />
        </IconButton>
      </View>
      <View style={styles.previewWrap}>
        <View style={styles.preview}>
          {localStream && isCamOn ? (
            <RTCView streamURL={localStream.toURL()} style={StyleSheet.absoluteFill} objectFit="cover" mirror={facing === 'user'} />
          ) : (
            <View style={styles.previewEmpty}>
              {localStream ? (
                <Text style={[text.body, styles.centerText]}>Your camera is off</Text>
              ) : (
                <>
                  <Text style={[text.body, styles.centerText]}>
                    {mediaError || 'We need your camera and microphone for video chat.'}
                  </Text>
                  <Button label="Allow camera" variant="white" onPress={() => void startCamera()} disabled={asking} style={styles.allow} />
                </>
              )}
            </View>
          )}
          {chat.searching && (
            <View style={styles.searchOverlay}>
              <GreetingBubble scale={0.75} />
            </View>
          )}
        </View>
        {localStream && (
          <View style={styles.previewControls}>
            <IconButton label={micLabel} selected={!isMicOn} onPress={toggleMic} background={colors.sea1} size={56} radius={18}>
              {isMicOn ? <MicIcon /> : <MicOffIcon />}
            </IconButton>
            <IconButton
              label={isCamOn ? 'Turn camera off' : 'Turn camera on'}
              selected={!isCamOn}
              onPress={toggleCam}
              background={colors.sea}
              size={56}
              radius={18}>
              {isCamOn ? <CameraIcon /> : <CameraOffIcon />}
            </IconButton>
            <IconButton label="Flip camera" onPress={() => void flip()} background={colors.sea1} size={56} radius={18}>
              <FlipIcon />
            </IconButton>
          </View>
        )}
      </View>
      <View style={styles.pad}>
        <Text style={[text.display, styles.title]} accessibilityRole="header" accessibilityLiveRegion="polite">
          {chat.searching ? 'Finding someone…' : localStream ? 'Looking good?' : 'Video chat'}
        </Text>
        <Text style={[text.body, styles.sub]}>
          {(localStream && mediaError) ||
            chat.chatError ||
            signaling.error ||
            (chat.searching
              ? 'This usually takes a few seconds.'
              : "The stranger sees you only once you're matched. Tap Next anytime to leave.")}
        </Text>
        <View style={styles.cta}>
          {chat.searching ? (
            <Button label="Cancel" variant="plain" onPress={() => chat.cancel()} />
          ) : (
            <Button
              label={connecting ? 'Connecting…' : 'Start video chat'}
              onPress={() => void start()}
              disabled={connecting || asking}
            />
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.sea },
  flex: { flex: 1 },
  topLeft: { paddingHorizontal: 12, paddingTop: 8 },
  pad: { paddingHorizontal: 20 },
  previewWrap: { flex: 1, marginHorizontal: 20, marginTop: 8, marginBottom: 20 },
  preview: { flex: 1, borderRadius: 28, overflow: 'hidden', backgroundColor: colors.sea2 },
  previewEmpty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28, gap: 16 },
  allow: { height: 48, borderRadius: 16 },
  searchOverlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(11,79,92,0.7)', alignItems: 'center', justifyContent: 'center' },
  previewControls: { marginTop: 14, alignSelf: 'center', flexDirection: 'row', gap: 10 },
  centerText: { textAlign: 'center' },
  title: { fontSize: 32, lineHeight: 38 },
  sub: { marginTop: 6 },
  cta: { marginTop: 20 },
  call: { flex: 1, backgroundColor: colors.sea2 },
  callEmpty: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  callTop: { position: 'absolute', left: 14, right: 14, flexDirection: 'row', alignItems: 'center', gap: 8 },
  chip: {
    backgroundColor: colors.scrim,
    color: colors.white,
    fontFamily: fonts.bold,
    fontSize: 15,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    overflow: 'hidden',
  },
  time: { fontFamily: fonts.medium, fontSize: 14, fontVariant: ['tabular-nums'] },
  callBottom: { position: 'absolute', left: 14, right: 14 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  next: { flex: 1, height: 56, borderRadius: 18, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  nextText: { fontFamily: fonts.bold, color: colors.ink, fontSize: 17 },
});
