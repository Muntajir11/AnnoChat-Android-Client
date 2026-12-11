import React, { useRef } from 'react';
import { Animated, PanResponder, StyleSheet } from 'react-native';
import { RTCView, MediaStream } from 'react-native-webrtc';
import { colors } from '../../ui/theme';

/** Your camera in a small window over the stranger's video. Drag it out of the way. */
export function LocalVideoDraggable({
  stream,
  mirror,
  bottom,
}: {
  stream: MediaStream | null;
  mirror: boolean;
  bottom: number;
}) {
  const pos = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        pos.extractOffset();
      },
      onPanResponderMove: Animated.event([null, { dx: pos.x, dy: pos.y }], { useNativeDriver: false }),
      onPanResponderRelease: () => pos.flattenOffset(),
    }),
  ).current;

  if (!stream) return null;

  return (
    <Animated.View
      accessibilityLabel="Your camera"
      style={[styles.pip, { bottom, transform: pos.getTranslateTransform() }]}
      {...pan.panHandlers}>
      <RTCView streamURL={stream.toURL()} style={styles.video} objectFit="cover" mirror={mirror} zOrder={1} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pip: {
    position: 'absolute',
    right: 14,
    width: 108,
    height: 150,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: colors.lemon,
    backgroundColor: colors.sea2,
  },
  video: { flex: 1 },
});
