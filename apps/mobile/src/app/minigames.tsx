import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { QUIZ_ITEMS } from '@urjiikids/curriculum-builder';
import { pickLang, UI_DICTIONARY } from '@urjiikids/shared-types';
import { useAppStore } from '../store/useAppStore';
import { TactileButton } from '../components/TactileButton';
import { ConfettiBurst } from '../components/ConfettiBurst';
import { COLORS, RADII } from '../theme/tokens';

/**
 * Module 3: Sensory Mini-Games & SM-2 Adaptive Reinforcement (PRD 3.4)
 */
export default function MiniGamesScreen() {
  const router = useRouter();
  const activeLang = useAppStore((s) => s.activeLang);
  const recordAttempt = useAppStore((s) => s.recordAttempt);

  const [idx, setIdx] = useState(0);
  const [status, setStatus] = useState<'IDLE' | 'CORRECT' | 'WRONG'>('IDLE');
  const [nextReviewNote, setNextReviewNote] = useState<string | null>(null);

  const quiz = QUIZ_ITEMS[idx % QUIZ_ITEMS.length];

  const handlePick = (isCorrect: boolean) => {
    setStatus(isCorrect ? 'CORRECT' : 'WRONG');
    const sm2 = recordAttempt({
      conceptKey: quiz.targetConcept,
      lessonType: 'QUIZ_PUZZLE',
      isCorrect,
      score: isCorrect ? 1.0 : 0.25,
      starsEarned: isCorrect ? 5 : 0,
    });
    setNextReviewNote(
      isCorrect
        ? `SM-2: Mastery ${(sm2.masteryScore * 100).toFixed(0)}% • Next review in ${sm2.intervalMinutes / 1440}d`
        : `SM-2: Re-queued in 10m as ${sm2.recommendedLessonType}`,
    );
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

      <Text style={styles.title}>{pickLang(UI_DICTIONARY.modules.miniGames, activeLang)}</Text>

      <View style={styles.promptCard}>
        <Text style={styles.promptText}>{pickLang(quiz.question, activeLang)}</Text>
      </View>

      <View style={{ gap: 12, marginTop: 16 }}>
        {quiz.options.map((opt) => (
          <TactileButton
            key={opt.id}
            icon={opt.emoji}
            label={pickLang(opt.label, activeLang)}
            onPress={() => handlePick(opt.isCorrect)}
            color={COLORS.skyBlue}
            shadowColor={COLORS.skyBlueDark}
          />
        ))}
      </View>

      <ConfettiBurst visible={status === 'CORRECT'} stars={5} />
      {status === 'WRONG' ? (
        <Text style={styles.retry}>{pickLang(UI_DICTIONARY.tryAgainPrompt, activeLang)}</Text>
      ) : null}

      {nextReviewNote ? <Text style={styles.sm2Note}>{nextReviewNote}</Text> : null}

      {status === 'CORRECT' ? (
        <TactileButton
          label="Next Quiz →"
          onPress={() => {
            setIdx((i) => i + 1);
            setStatus('IDLE');
            setNextReviewNote(null);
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
  container: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '900', color: COLORS.inkDark, marginBottom: 14 },
  promptCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 5,
    padding: 20,
  },
  promptText: { fontSize: 19, fontWeight: '800', color: COLORS.inkDark, textAlign: 'center' },
  retry: { textAlign: 'center', fontSize: 17, fontWeight: '800', color: COLORS.warmAmberDark, marginTop: 12 },
  sm2Note: { textAlign: 'center', fontSize: 13, fontWeight: '700', color: COLORS.inkMuted, marginTop: 8 },
});

