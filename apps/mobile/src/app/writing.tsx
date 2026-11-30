import React, { useMemo, useState } from 'react';
import { View, Text, PanResponder, StyleSheet, ScrollView, Pressable } from 'react-native';
import Svg, { Path, Line } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { WRITING_BOARD_ITEMS, type WritingStage } from '@urjiikids/curriculum-builder';
import { pickLang, UI_DICTIONARY } from '@urjiikids/shared-types';
import { useAppStore } from '../store/useAppStore';
import { TactileButton } from '../components/TactileButton';
import { ConfettiBurst } from '../components/ConfettiBurst';
import { COLORS, RADII } from '../theme/tokens';

type Stroke = Array<{ x: number; y: number }>;

const STAGE_LABELS: Record<WritingStage, string> = {
  LETTERS_NUMBERS: 'Letters & 123',
  SIMPLE_WORDS: 'Words',
  SENTENCES: 'Sentences',
};

/**
 * Module 1B: Independent Freehand Homework & Classwork Writing Board (PRD 3.2.1)
 * Look at the school chalkboard above and write independently on the lined notebook below.
 */
export default function WritingBoardScreen() {
  const router = useRouter();
  const activeLang = useAppStore((s) => s.activeLang);
  const recordAttempt = useAppStore((s) => s.recordAttempt);

  const [stage, setStage] = useState<WritingStage>('LETTERS_NUMBERS');
  const [itemIdx, setItemIdx] = useState(0);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [status, setStatus] = useState<'IDLE' | 'SUCCESS' | 'RETRY'>('IDLE');

  const stageItems = WRITING_BOARD_ITEMS.filter((it) => it.stage === stage);
  const item = stageItems[itemIdx % stageItems.length] ?? WRITING_BOARD_ITEMS[0];

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          setStatus('IDLE');
          setStrokes((prev) => [...prev, [{ x: locationX, y: locationY }]]);
        },
        onPanResponderMove: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          setStrokes((prev) => {
            if (prev.length === 0) return [[{ x: locationX, y: locationY }]];
            const copy = [...prev];
            copy[copy.length - 1] = [...copy[copy.length - 1], { x: locationX, y: locationY }];
            return copy;
          });
        },
      }),
    [],
  );

  const checkHomework = () => {
    const totalPoints = strokes.reduce((acc, s) => acc + s.length, 0);
    const passed = strokes.length >= item.minStrokes && totalPoints >= 10;
    setStatus(passed ? 'SUCCESS' : 'RETRY');

    recordAttempt({
      conceptKey: `write_${item.id}`,
      lessonType: 'WRITING_BOARD',
      isCorrect: passed,
      score: passed ? 1.0 : 0.35,
      starsEarned: passed ? 5 : 0,
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TactileButton
        label="← Back"
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        color={COLORS.softGray}
        shadowColor={COLORS.borderMuted}
        textColor={COLORS.inkDark}
        style={{ alignSelf: 'flex-start', paddingVertical: 8, minHeight: 40, marginBottom: 12 }}
      />

      <Text style={styles.title}>{pickLang(UI_DICTIONARY.modules.writingBoard, activeLang)}</Text>

      {/* Stage Selector: Letters & Numbers -> Simple Words -> Sentences */}
      <View style={styles.tabRow}>
        {(['LETTERS_NUMBERS', 'SIMPLE_WORDS', 'SENTENCES'] as const).map((st) => {
          const active = stage === st;
          return (
            <Pressable
              key={st}
              onPress={() => {
                setStage(st);
                setItemIdx(0);
                setStrokes([]);
                setStatus('IDLE');
              }}
              style={[styles.tab, active && styles.tabActive]}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{STAGE_LABELS[st]}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* Top Reference Chalkboard */}
      <View style={styles.chalkboard}>
        <Text style={styles.chalkHint}>{pickLang(item.hint, activeLang)}</Text>
        <Text style={styles.chalkModel}>{pickLang(item.modelText, activeLang)}</Text>
      </View>

      {/* Bottom Freehand Ruled School Notebook */}
      <View style={styles.notebook} {...panResponder.panHandlers}>
        <Svg width="100%" height={210} viewBox="0 0 320 210">
          {/* Ruled lines */}
          <Line x1="0" y1="55" x2="320" y2="55" stroke="#BAE6FD" strokeWidth="1.5" />
          <Line x1="0" y1="105" x2="320" y2="105" stroke="#93C5FD" strokeWidth="2" strokeDasharray="6 4" />
          <Line x1="0" y1="155" x2="320" y2="155" stroke="#BAE6FD" strokeWidth="1.5" />
          <Line x1="36" y1="0" x2="36" y2="210" stroke="#FECACA" strokeWidth="2" />

          {strokes.map((stroke, idx) => {
            const d = stroke
              .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
              .join(' ');
            return (
              <Path
                key={idx}
                d={d}
                stroke={COLORS.inkDark}
                strokeWidth={5}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            );
          })}
        </Svg>
      </View>

      <ConfettiBurst visible={status === 'SUCCESS'} stars={5} />
      {status === 'RETRY' ? (
        <Text style={styles.retry}>{pickLang(UI_DICTIONARY.tryAgainPrompt, activeLang)}</Text>
      ) : null}

      <View style={styles.actions}>
        <TactileButton
          label="Clear"
          onPress={() => {
            setStrokes([]);
            setStatus('IDLE');
          }}
          color={COLORS.softGray}
          shadowColor={COLORS.borderMuted}
          textColor={COLORS.inkDark}
          style={{ flex: 1 }}
        />
        <TactileButton
          label="Check Homework ✓"
          onPress={checkHomework}
          color={COLORS.featherGreen}
          shadowColor={COLORS.featherGreenDark}
          style={{ flex: 2 }}
        />
      </View>

      {status === 'SUCCESS' ? (
        <TactileButton
          label="Next Exercise →"
          onPress={() => {
            setItemIdx((i) => i + 1);
            setStrokes([]);
            setStatus('IDLE');
          }}
          color={COLORS.skyBlue}
          shadowColor={COLORS.skyBlueDark}
          style={{ marginTop: 12 }}
        />
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '900', color: COLORS.inkDark, marginBottom: 10 },
  tabRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  tab: {
    flex: 1,
    backgroundColor: COLORS.softGray,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    alignItems: 'center',
  },
  tabActive: { backgroundColor: COLORS.skyBlue },
  tabText: { fontSize: 12, fontWeight: '800', color: COLORS.inkMuted },
  tabTextActive: { color: COLORS.white },
  chalkboard: {
    backgroundColor: '#1E3A2F',
    borderRadius: RADII.lg,
    borderWidth: 4,
    borderColor: '#92400E',
    padding: 18,
    alignItems: 'center',
    marginBottom: 14,
  },
  chalkHint: { fontSize: 13, fontWeight: '700', color: '#A7F3D0', marginBottom: 8, textAlign: 'center' },
  chalkModel: { fontSize: 34, fontWeight: '900', color: COLORS.white, textAlign: 'center' },
  notebook: {
    backgroundColor: '#FFFBEB',
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 6,
    overflow: 'hidden',
  },
  retry: { textAlign: 'center', fontSize: 16, fontWeight: '800', color: COLORS.warmAmberDark, marginTop: 10 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 14 },
});

