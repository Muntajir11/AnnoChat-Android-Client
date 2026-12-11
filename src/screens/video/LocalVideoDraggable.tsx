import React, { useRef } from 'react';
import { Animated, PanResponder, StyleSheet, useWindowDimensions } from 'react-native';
import { RTCView, MediaStream } from 'react-native-webrtc';
import { colors } from '../../ui/theme';

const W = 108;
const H = 150;
const EDGE = 14;

/**
 * Your camera in a small window over the stranger's video. Drag it out of the way:
 * it stays on screen, below the top bar (minTop) and above the call controls (minBottom).
 */
export function LocalVideoDraggable({
  stream,
  mirror,
  bottom,
  minBottom,
  minTop,
}: {
  stream: MediaStream | null;
  mirror: boolean;
  bottom: number;
  minBottom: number;
  minTop: number;
}) {
  const { width, height } = useWindowDimensions();
  const pos = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const start = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  // Translation limits, measured from the starting corner (right: EDGE, bottom: bottom).
  const limits = useRef({ minX: 0, maxX: 0, minY: 0, maxY: 0 });
  limits.current = {
    minX: -(width - W - EDGE * 2),
    maxX: 0,
    minY: -(height - bottom - H - minTop),
    maxY: bottom - minBottom,
  };

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        start.current = { ...current.current };
      },
      onPanResponderMove: (_, g) => {
        const l = limits.current;
        const x = Math.min(l.maxX, Math.max(l.minX, start.current.x + g.dx));
        const y = Math.min(l.maxY, Math.max(l.minY, start.current.y + g.dy));
        current.current = { x, y };
        pos.setValue({ x, y });
      },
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
    right: EDGE,
    width: W,
    height: H,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: colors.lemon,
    backgroundColor: colors.sea2,
  },
  video: { flex: 1 },
});
