import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { pickLang, UI_DICTIONARY } from '@urjiikids/shared-types';
import { useAppStore } from '../store/useAppStore';
import { TactileButton } from '../components/TactileButton';
import { ConfettiBurst } from '../components/ConfettiBurst';
import { playSuccessChime, playTone } from '../utils/soundPlayer';
import { COLORS, RADII } from '../theme/tokens';

const ITEM_EMOJI = {
  mango: '🥭',
  injera: '🫓',
  coffee_bean: '🫘',
  nyala: '🦌',
} as const;

const ITEM_KEYS = ['mango', 'injera', 'coffee_bean', 'nyala'] as const;

function generateDynamicPuzzle(round: number) {
  const level: 1 | 2 | 3 = round < 3 ? 1 : round < 7 ? 2 : 3;
  const ops: Array<'+' | '-' | '×'> = level === 1 ? ['+'] : level === 2 ? ['+', '-'] : ['+', '-', '×'];
  const operator = ops[Math.floor(Math.random() * ops.length)];

  let a = 1 + Math.floor(Math.random() * (level === 1 ? 5 : 9));
  let b = 1 + Math.floor(Math.random() * (level === 1 ? 4 : 7));
  if (operator === '-' && b > a) [a, b] = [b, a];
  if (operator === '×') {
    a = 2 + Math.floor(Math.random() * 4);
    b = 2 + Math.floor(Math.random() * 4);
  }

  const answer = operator === '+' ? a + b : operator === '-' ? a - b : a * b;
  const wrongSet = new Set<number>();
  while (wrongSet.size < 3) {
    const delta = Math.floor(Math.random() * 5) - 2;
    const candidate = Math.max(0, answer + (delta === 0 ? 3 : delta));
    if (candidate !== answer) wrongSet.add(candidate);
  }
  const options = [answer, ...Array.from(wrongSet)].sort(() => Math.random() - 0.5);
  const itemType = ITEM_KEYS[round % ITEM_KEYS.length];

  return { level, operands: [a, b] as [number, number], operator, answer, options, itemType };
}

/**
 * Module 2: Dynamic Concrete Ethiopian Visual Arithmetic (PRD 3.3)
 */
export default function ArithmeticScreen() {
  const router = useRouter();
  const activeLang = useAppStore((s) => s.activeLang);
  const recordAttempt = useAppStore((s) => s.recordAttempt);

  const [round, setRound] = useState(0);
  const [feedback, setFeedback] = useState<'NONE' | 'CORRECT' | 'WRONG'>('NONE');

  const item = useMemo(() => generateDynamicPuzzle(round), [round]);
  const emoji = ITEM_EMOJI[item.itemType];

  const handleSelect = (option: number) => {
    const isCorrect = option === item.answer;
    setFeedback(isCorrect ? 'CORRECT' : 'WRONG');
    if (isCorrect) {
      playSuccessChime();
    } else {
      playTone(210, 0.16, 'sine');
    }
    recordAttempt({
      conceptKey: `math_lvl${item.level}_${item.operator}`,
      lessonType: 'ARITHMETIC',
      isCorrect,
      score: isCorrect ? 1.0 : 0.2,
      starsEarned: isCorrect ? 5 : 0,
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

      <Text style={styles.title}>{pickLang(UI_DICTIONARY.modules.arithmetic, activeLang)}</Text>
      <Text style={styles.levelBadge}>
        Level {item.level} • Puzzle #{round + 1}
      </Text>

      {/* Concrete Tactile Ethiopian Objects */}
      <View style={styles.basketCard}>
        <Text style={styles.visualGroup}>{emoji.repeat(Math.min(10, item.operands[0]))}</Text>
        <Text style={styles.operatorText}>{item.operator}</Text>
        <Text style={styles.visualGroup}>{emoji.repeat(Math.min(10, item.operands[1]))}</Text>
        <Text style={styles.equation}>
          {item.operands[0]} {item.operator} {item.operands[1]} = ?
        </Text>
      </View>

      <ConfettiBurst visible={feedback === 'CORRECT'} stars={5} />
      {feedback === 'WRONG' ? (
        <Text style={styles.retry}>{pickLang(UI_DICTIONARY.tryAgainPrompt, activeLang)}</Text>
      ) : null}

      <View style={styles.optionsRow}>
        {item.options.map((opt) => (
          <TactileButton
            key={opt}
            label={String(opt)}
            onPress={() => handleSelect(opt)}
            color={COLORS.skyBlue}
            shadowColor={COLORS.skyBlueDark}
            style={{ flex: 1 }}
          />
        ))}
      </View>

      {feedback === 'CORRECT' ? (
        <TactileButton
          label="Next Puzzle →"
          onPress={() => {
            setRound((r) => r + 1);
            setFeedback('NONE');
          }}
          color={COLORS.featherGreen}
          shadowColor={COLORS.featherGreenDark}
          style={{ marginTop: 16 }}
        />
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '900', color: COLORS.inkDark },
  levelBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.featherGreenSoft,
    color: COLORS.featherGreenDark,
    fontSize: 13,
    fontWeight: '800',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    marginTop: 6,
    marginBottom: 14,
  },
  basketCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 6,
    padding: 20,
    alignItems: 'center',
  },
  visualGroup: { fontSize: 28, textAlign: 'center', lineHeight: 36 },
  operatorText: { fontSize: 28, fontWeight: '900', color: COLORS.warmAmberDark, marginVertical: 4 },
  equation: { fontSize: 32, fontWeight: '900', color: COLORS.inkDark, marginTop: 12 },
  retry: { textAlign: 'center', fontSize: 16, fontWeight: '800', color: COLORS.coralRed, marginTop: 12 },
  optionsRow: { flexDirection: 'row', gap: 10, marginTop: 18 },
});
