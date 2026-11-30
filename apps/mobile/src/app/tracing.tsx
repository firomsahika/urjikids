import React, { useMemo, useState } from 'react';
import { View, Text, PanResponder, StyleSheet, ScrollView } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { TRACING_ITEMS } from '@urjiikids/curriculum-builder';
import { pickLang, UI_DICTIONARY } from '@urjiikids/shared-types';
import { useAppStore } from '../store/useAppStore';
import { TactileButton } from '../components/TactileButton';
import { ConfettiBurst } from '../components/ConfettiBurst';
import { COLORS, RADII } from '../theme/tokens';

/**
 * Module 1: Trilingual Interactive Tracing & Script Mastery (PRD 3.2)
 * Validates start-point (24pt radius), sequential waypoints, and >= 80% coverage.
 */
export default function TracingScreen() {
  const router = useRouter();
  const activeLang = useAppStore((s) => s.activeLang);
  const recordAttempt = useAppStore((s) => s.recordAttempt);

  const [index, setIndex] = useState(0);
  const [drawnPoints, setDrawnPoints] = useState<Array<{ x: number; y: number }>>([]);
  const [hitWaypoints, setHitWaypoints] = useState<Set<number>>(new Set());
  const [status, setStatus] = useState<'IDLE' | 'SUCCESS' | 'RETRY'>('IDLE');

  const item = TRACING_ITEMS[index % TRACING_ITEMS.length];

  const checkPoint = (x: number, y: number, currentHits: Set<number>) => {
    const nextHits = new Set(currentHits);
    item.waypoints.forEach((wp, idx) => {
      const dist = Math.hypot(x - wp.x, y - wp.y);
      // 24pt radius for start point, 28pt snap tolerance for intermediate waypoints
      const tolerance = idx === 0 ? 24 : 28;
      if (dist <= tolerance) {
        if (idx === 0 || nextHits.has(idx - 1)) {
          nextHits.add(idx);
        }
      }
    });
    return nextHits;
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          setStatus('IDLE');
          setDrawnPoints([{ x: locationX, y: locationY }]);
          setHitWaypoints(checkPoint(locationX, locationY, new Set()));
        },
        onPanResponderMove: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          setDrawnPoints((prev) => [...prev, { x: locationX, y: locationY }]);
          setHitWaypoints((prev) => checkPoint(locationX, locationY, prev));
        },
        onPanResponderRelease: () => {
          const coverage = hitWaypoints.size / item.waypoints.length;
          if (coverage >= 0.8) {
            setStatus('SUCCESS');
            recordAttempt({
              conceptKey: `trace_${item.script}_${item.character}`,
              lessonType: 'TRACING',
              isCorrect: true,
              score: 1.0,
              starsEarned: 5,
            });
          } else {
            setStatus('RETRY');
            recordAttempt({
              conceptKey: `trace_${item.script}_${item.character}`,
              lessonType: 'TRACING',
              isCorrect: false,
              score: coverage,
              starsEarned: 0,
            });
          }
        },
      }),
    [item, hitWaypoints, recordAttempt],
  );

  const userStrokePath = drawnPoints
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  const nextItem = () => {
    setIndex((i) => i + 1);
    setDrawnPoints([]);
    setHitWaypoints(new Set());
    setStatus('IDLE');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.topRow}>
        <TactileButton
          label="← Back"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          color={COLORS.softGray}
          shadowColor={COLORS.borderMuted}
          textColor={COLORS.inkDark}
          style={{ paddingVertical: 8, minHeight: 40 }}
        />
        <Text style={styles.badge}>{item.script}</Text>
      </View>

      <Text style={styles.title}>{pickLang(UI_DICTIONARY.modules.tracing, activeLang)}</Text>
      <Text style={styles.subtitle}>
        Trace "{item.character}" following the glowing star dots!
      </Text>

      {/* Skia-compatible Vector Tracing Canvas */}
      <View style={styles.canvasCard} {...panResponder.panHandlers}>
        <Svg width={260} height={250} viewBox="0 0 260 250">
          <Path
            d={item.svgPath}
            stroke="#E2E8F0"
            strokeWidth={22}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          {item.waypoints.map((wp, idx) => (
            <Circle
              key={idx}
              cx={wp.x}
              cy={wp.y}
              r={idx === 0 ? 11 : 7}
              fill={hitWaypoints.has(idx) ? COLORS.featherGreen : COLORS.urjiiGold}
            />
          ))}
          {userStrokePath ? (
            <Path
              d={userStrokePath}
              stroke={COLORS.skyBlue}
              strokeWidth={14}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          ) : null}
        </Svg>
      </View>

      <ConfettiBurst visible={status === 'SUCCESS'} stars={5} />

      {status === 'SUCCESS' ? (
        <View style={styles.wordCard}>
          <Text style={styles.wordEmoji}>{item.exampleEmoji}</Text>
          <Text style={styles.wordMain}>
            {item.character} — {item.exampleWord.om} / {item.exampleWord.am} / {item.exampleWord.en}
          </Text>
        </View>
      ) : null}

      {status === 'RETRY' ? (
        <Text style={styles.retryText}>{pickLang(UI_DICTIONARY.tryAgainPrompt, activeLang)}</Text>
      ) : null}

      <View style={styles.actions}>
        <TactileButton
          label="Clear"
          onPress={() => {
            setDrawnPoints([]);
            setHitWaypoints(new Set());
            setStatus('IDLE');
          }}
          color={COLORS.softGray}
          shadowColor={COLORS.borderMuted}
          textColor={COLORS.inkDark}
          style={{ flex: 1 }}
        />
        <TactileButton
          label="Next Letter →"
          onPress={nextItem}
          color={COLORS.featherGreen}
          shadowColor={COLORS.featherGreenDark}
          style={{ flex: 2 }}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  badge: {
    backgroundColor: COLORS.skyBlueSoft,
    color: COLORS.skyBlueDark,
    fontWeight: '900',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  title: { fontSize: 24, fontWeight: '900', color: COLORS.inkDark },
  subtitle: { fontSize: 15, fontWeight: '600', color: COLORS.inkMuted, marginBottom: 16 },
  canvasCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    borderWidth: 3,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 7,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
  },
  wordCard: {
    backgroundColor: COLORS.featherGreenSoft,
    borderRadius: RADII.md,
    padding: 14,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 2,
    borderColor: COLORS.featherGreen,
  },
  wordEmoji: { fontSize: 38 },
  wordMain: { fontSize: 17, fontWeight: '900', color: COLORS.inkDark, marginTop: 4, textAlign: 'center' },
  retryText: {
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.warmAmberDark,
    marginTop: 12,
  },
  actions: { flexDirection: 'row', gap: 12, marginTop: 16 },
});

