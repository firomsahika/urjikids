import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { ARITHMETIC_ITEMS } from '@urjiikids/curriculum-builder';
import { pickLang, UI_DICTIONARY } from '@urjiikids/shared-types';
import { useAppStore } from '../store/useAppStore';
import { TactileButton } from '../components/TactileButton';
import { ConfettiBurst } from '../components/ConfettiBurst';
import { COLORS, RADII } from '../theme/tokens';

const ITEM_EMOJI = {
  mango: '🥭',
  injera: '🫓',
  coffee_bean: '🫘',
  nyala: '🦌',
} as const;

/**
 * Module 2: Concrete Ethiopian Visual Arithmetic (PRD 3.3)
 */
export default function ArithmeticScreen() {
  const router = useRouter();
  const activeLang = useAppStore((s) => s.activeLang);
  const recordAttempt = useAppStore((s) => s.recordAttempt);

  const [idx, setIdx] = useState(0);
  const [feedback, setFeedback] = useState<'NONE' | 'CORRECT' | 'WRONG'>('NONE');

  const item = ARITHMETIC_ITEMS[idx % ARITHMETIC_ITEMS.length];
  const emoji = ITEM_EMOJI[item.itemType];

  const handleSelect = (option: number) => {
    const isCorrect = option === item.answer;
    setFeedback(isCorrect ? 'CORRECT' : 'WRONG');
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
      <Text style={styles.levelBadge}>Level {item.level}</Text>

      {/* Concrete Tactile Ethiopian Objects */}
      <View style={styles.basketCard}>
        <Text style={styles.visualGroup}>{emoji.repeat(item.operands[0])}</Text>
        <Text style={styles.operatorText}>{item.operator}</Text>
        <Text style={styles.visualGroup}>{emoji.repeat(item.operands[1])}</Text>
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
            setIdx((i) => i + 1);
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
    fontWeight: '900',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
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
    gap: 8,
  },
  visualGroup: { fontSize: 30, textAlign: 'center', letterSpacing: 4 },
  operatorText: { fontSize: 28, fontWeight: '900', color: COLORS.warmAmberDark },
  equation: { fontSize: 32, fontWeight: '900', color: COLORS.inkDark, marginTop: 8 },
  retry: {
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.warmAmberDark,
    marginVertical: 10,
  },
  optionsRow: { flexDirection: 'row', gap: 12, marginTop: 18 },
});

