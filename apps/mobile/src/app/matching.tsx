import React, { useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Platform,
  PanResponder,
  Pressable,
  type LayoutChangeEvent,
} from 'react-native';
import Svg, { Line, Circle } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { type LanguageCode } from '@urjiikids/shared-types';
import { useAppStore } from '../store/useAppStore';
import { TactileButton } from '../components/TactileButton';
import { ConfettiBurst } from '../components/ConfettiBurst';
import { playSuccessChime, playTone } from '../utils/soundPlayer';
import { COLORS, RADII } from '../theme/tokens';

interface LetterPair {
  id: string;
  upper: string;
  lower: string;
}

const ROUNDS: LetterPair[][] = [
  [
    { id: 'a', upper: 'A', lower: 'a' },
    { id: 'b', upper: 'B', lower: 'b' },
    { id: 'g', upper: 'G', lower: 'g' },
    { id: 'm', upper: 'M', lower: 'm' },
  ],
  [
    { id: 'd', upper: 'D', lower: 'd' },
    { id: 'e', upper: 'E', lower: 'e' },
    { id: 'q', upper: 'Q', lower: 'q' },
    { id: 'r', upper: 'R', lower: 'r' },
  ],
  [
    { id: 'h', upper: 'ሀ', lower: 'ሁ' },
    { id: 'l', upper: 'ለ', lower: 'ሉ' },
    { id: 's', upper: 'ሰ', lower: 'ሱ' },
    { id: 'n', upper: 'ነ', lower: 'ኑ' },
  ],
];

const TITLES: Record<LanguageCode, string> = {
  OM: 'Qubee Guddaa & Xiqqaa Walqabsiisi',
  AM: 'ትልቅ እና ትንሽ ፊደላትን አዛምድ',
  EN: 'Match Big & Small Letters',
};

const ROW_Y = [42, 112, 182, 252];
const LEFT_X = 62;
const RIGHT_X = 258;
const BOARD_W = 320;
const BOARD_H = 294;

export default function MatchingGameScreen() {
  const router = useRouter();
  const activeLang = useAppStore((s) => s.activeLang);
  const recordAttempt = useAppStore((s) => s.recordAttempt);

  const [roundIdx, setRoundIdx] = useState(0);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [dragLine, setDragLine] = useState<{
    fromId: string;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  } | null>(null);
  const [wrongFlash, setWrongFlash] = useState(false);

  const boardSizeRef = useRef({ width: BOARD_W, height: BOARD_H });
  const round = ROUNDS[roundIdx % ROUNDS.length];

  // Shuffle right side dynamically per round so every playthrough feels fresh
  const rightOrder = useMemo(() => {
    const copy = [...round];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [round, roundIdx]);

  const leftPos = (id: string) => {
    const idx = round.findIndex((p) => p.id === id);
    return { x: LEFT_X, y: ROW_Y[idx] ?? 42 };
  };

  const rightPos = (id: string) => {
    const idx = rightOrder.findIndex((p) => p.id === id);
    return { x: RIGHT_X, y: ROW_Y[idx] ?? 42 };
  };

  const toBoardPt = (localX: number, localY: number) => {
    const { width, height } = boardSizeRef.current;
    return {
      x: (localX / Math.max(1, width)) * BOARD_W,
      y: (localY / Math.max(1, height)) * BOARD_H,
    };
  };

  const handlePairAttempt = (leftId: string, rightId: string) => {
    if (matchedIds.includes(leftId)) return;
    if (leftId === rightId) {
      const next = [...matchedIds, leftId];
      setMatchedIds(next);
      setSelectedLeftId(null);
      playSuccessChime();
      if (next.length === round.length) {
        recordAttempt({
          conceptKey: `match_round_${roundIdx}`,
          lessonType: 'MATCHING_LINE',
          isCorrect: true,
          score: 1.0,
          starsEarned: 6,
        });
      }
    } else {
      setWrongFlash(true);
      playTone(220, 0.18, 'sine');
      setTimeout(() => setWrongFlash(false), 450);
      setSelectedLeftId(null);
    }
  };

  const startDrag = (localX: number, localY: number) => {
    const pt = toBoardPt(localX, localY);
    const hitLeft = round.find((item, idx) => {
      if (matchedIds.includes(item.id)) return false;
      return Math.hypot(pt.x - LEFT_X, pt.y - ROW_Y[idx]) <= 36;
    });
    if (hitLeft) {
      const origin = leftPos(hitLeft.id);
      setSelectedLeftId(hitLeft.id);
      setDragLine({ fromId: hitLeft.id, x1: origin.x, y1: origin.y, x2: pt.x, y2: pt.y });
    }
  };

  const moveDrag = (localX: number, localY: number) => {
    if (!dragLine) return;
    const pt = toBoardPt(localX, localY);
    setDragLine((prev) => (prev ? { ...prev, x2: pt.x, y2: pt.y } : null));
  };

  const endDrag = (localX: number, localY: number) => {
    if (!dragLine) return;
    const pt = toBoardPt(localX, localY);
    const hitRight = rightOrder.find((item, idx) => {
      return Math.hypot(pt.x - RIGHT_X, pt.y - ROW_Y[idx]) <= 40;
    });
    if (hitRight) {
      handlePairAttempt(dragLine.fromId, hitRight.id);
    }
    setDragLine(null);
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => Platform.OS !== 'web',
        onMoveShouldSetPanResponder: () => Platform.OS !== 'web',
        onPanResponderGrant: (e) => startDrag(e.nativeEvent.locationX, e.nativeEvent.locationY),
        onPanResponderMove: (e) => moveDrag(e.nativeEvent.locationX, e.nativeEvent.locationY),
        onPanResponderRelease: (e) => endDrag(e.nativeEvent.locationX, e.nativeEvent.locationY),
      }),
    [dragLine, matchedIds, round, rightOrder],
  );

  const webPointerHandlers =
    Platform.OS === 'web'
      ? {
          onPointerDown: (e: any) => {
            const rect = e.currentTarget?.getBoundingClientRect?.();
            if (!rect) return;
            startDrag(e.clientX - rect.left, e.clientY - rect.top);
          },
          onPointerMove: (e: any) => {
            if (!dragLine) return;
            const rect = e.currentTarget?.getBoundingClientRect?.();
            if (!rect) return;
            moveDrag(e.clientX - rect.left, e.clientY - rect.top);
          },
          onPointerUp: (e: any) => {
            const rect = e.currentTarget?.getBoundingClientRect?.();
            if (!rect) return;
            endDrag(e.clientX - rect.left, e.clientY - rect.top);
          },
        }
      : {};

  const allDone = matchedIds.length === round.length;

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <TactileButton
        label="← Back"
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        color={COLORS.softGray}
        shadowColor={COLORS.borderMuted}
        textColor={COLORS.inkDark}
        style={{ alignSelf: 'flex-start', paddingVertical: 8, minHeight: 40, marginBottom: 10 }}
      />

      <Text style={styles.title}>{TITLES[activeLang]}</Text>
      <Text style={styles.subtitle}>
        Drag a line from the Big Letter to its Small Letter (or tap both)!
      </Text>

      <View
        style={[
          styles.boardCard,
          wrongFlash && { borderColor: COLORS.coralRed },
          Platform.OS === 'web' ? ({ touchAction: 'none', userSelect: 'none' } as any) : null,
        ]}
        onLayout={(e: LayoutChangeEvent) => {
          const { width, height } = e.nativeEvent.layout;
          if (width > 0 && height > 0) boardSizeRef.current = { width, height };
        }}
        {...panResponder.panHandlers}
        {...webPointerHandlers}
      >
        <Svg width="100%" height={BOARD_H} viewBox={`0 0 ${BOARD_W} ${BOARD_H}`}>
          {/* Connected matched lines */}
          {matchedIds.map((id) => {
            const p1 = leftPos(id);
            const p2 = rightPos(id);
            return (
              <Line
                key={id}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={COLORS.featherGreen}
                strokeWidth="6"
                strokeLinecap="round"
              />
            );
          })}

          {/* Active dragging line */}
          {dragLine ? (
            <Line
              x1={dragLine.x1}
              y1={dragLine.y1}
              x2={dragLine.x2}
              y2={dragLine.y2}
              stroke={COLORS.skyBlue}
              strokeWidth="5"
              strokeDasharray="6 4"
              strokeLinecap="round"
            />
          ) : null}

          {/* Connector dots */}
          {round.map((item, idx) => (
            <Circle
              key={`ldot-${item.id}`}
              cx={LEFT_X + 28}
              cy={ROW_Y[idx]}
              r="5"
              fill={matchedIds.includes(item.id) ? COLORS.featherGreen : COLORS.skyBlue}
            />
          ))}
          {rightOrder.map((item, idx) => (
            <Circle
              key={`rdot-${item.id}`}
              cx={RIGHT_X - 28}
              cy={ROW_Y[idx]}
              r="5"
              fill={matchedIds.includes(item.id) ? COLORS.featherGreen : COLORS.warmAmber}
            />
          ))}
        </Svg>

        {/* Left Uppercase Bubbles */}
        {round.map((item, idx) => {
          const matched = matchedIds.includes(item.id);
          const selected = selectedLeftId === item.id;
          return (
            <Pressable
              key={`L-${item.id}`}
              onPress={() => {
                if (!matched) setSelectedLeftId(item.id);
              }}
              style={[
                styles.letterNode,
                { top: ROW_Y[idx] - 26, left: 16 },
                selected && { borderColor: COLORS.skyBlue, backgroundColor: COLORS.skyBlueSoft },
                matched && { borderColor: COLORS.featherGreen, backgroundColor: COLORS.featherGreenSoft },
              ]}
            >
              <Text style={styles.letterText}>{item.upper}</Text>
            </Pressable>
          );
        })}

        {/* Right Lowercase Bubbles */}
        {rightOrder.map((item, idx) => {
          const matched = matchedIds.includes(item.id);
          return (
            <Pressable
              key={`R-${item.id}`}
              onPress={() => {
                if (selectedLeftId && !matched) {
                  handlePairAttempt(selectedLeftId, item.id);
                }
              }}
              style={[
                styles.letterNode,
                { top: ROW_Y[idx] - 26, right: 16 },
                matched && { borderColor: COLORS.featherGreen, backgroundColor: COLORS.featherGreenSoft },
              ]}
            >
              <Text style={styles.letterText}>{item.lower}</Text>
            </Pressable>
          );
        })}
      </View>

      <ConfettiBurst visible={allDone} stars={6} />

      {allDone ? (
        <TactileButton
          label="Next Matching Round →"
          onPress={() => {
            setRoundIdx((r) => r + 1);
            setMatchedIds([]);
            setSelectedLeftId(null);
          }}
          color={COLORS.featherGreen}
          shadowColor={COLORS.featherGreenDark}
          style={{ marginTop: 14 }}
        />
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 14, paddingBottom: 32 },
  title: { fontSize: 22, fontWeight: '900', color: COLORS.inkDark },
  subtitle: { fontSize: 13, fontWeight: '700', color: COLORS.inkMuted, marginTop: 4, marginBottom: 12 },
  boardCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    borderWidth: 3,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 6,
    position: 'relative',
    overflow: 'hidden',
  },
  letterNode: {
    position: 'absolute',
    width: 56,
    height: 52,
    borderRadius: 16,
    backgroundColor: COLORS.urjiiGoldSoft,
    borderWidth: 2.5,
    borderColor: COLORS.urjiiGoldDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letterText: { fontSize: 24, fontWeight: '900', color: COLORS.inkDark },
});

