import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { LISTENING_MEMORY_ITEMS } from '@urjiikids/curriculum-builder';
import { pickLang, UI_DICTIONARY } from '@urjiikids/shared-types';
import { useAppStore } from '../store/useAppStore';
import { TactileButton } from '../components/TactileButton';
import { ConfettiBurst } from '../components/ConfettiBurst';
import { COLORS, RADII } from '../theme/tokens';

/**
 * Module 9: Listening & Audio Memory Lab (PRD 3.10)
 * Step 1: Listen without text crutches.
 * Step 2: Memorize & recall the exact spoken sequence!
 */
export default function ListeningMemoryScreen() {
  const router = useRouter();
  const activeLang = useAppStore((s) => s.activeLang);
  const recordAttempt = useAppStore((s) => s.recordAttempt);

  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<'LISTEN' | 'RECALL'>('LISTEN');
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [result, setResult] = useState<'IDLE' | 'CORRECT' | 'WRONG'>('IDLE');

  const item = LISTENING_MEMORY_ITEMS[idx % LISTENING_MEMORY_ITEMS.length];
  const allChoices = [...item.sequenceAnswer, item.distractor];

  const handleTapCard = (cardId: string) => {
    if (result === 'CORRECT') return;
    const next = [...pickedIds, cardId];
    setPickedIds(next);

    if (next.length === item.sequenceAnswer.length) {
      const matched = item.sequenceAnswer.every((ans, i) => ans.id === next[i]);
      setResult(matched ? 'CORRECT' : 'WRONG');
      recordAttempt({
        conceptKey: `listen_${item.id}`,
        lessonType: 'LISTENING_MEMORY',
        isCorrect: matched,
        score: matched ? 1.0 : 0.3,
        starsEarned: matched ? 5 : 0,
      });
    }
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

      <Text style={styles.title}>{pickLang(UI_DICTIONARY.modules.listeningLab, activeLang)}</Text>
      <Text style={styles.subtitle}>{pickLang(item.title, activeLang)}</Text>

      {phase === 'LISTEN' ? (
        <View style={styles.audioBox}>
          <Text style={{ fontSize: 52 }}>🎧</Text>
          <Text style={styles.audioPrompt}>"{pickLang(item.spokenAudioScript, activeLang)}"</Text>
          <TactileButton
            label="I Memorized It! Start Recall →"
            onPress={() => {
              setPhase('RECALL');
              setPickedIds([]);
              setResult('IDLE');
            }}
            color={COLORS.skyBlue}
            shadowColor={COLORS.skyBlueDark}
            style={{ width: '100%', marginTop: 14 }}
          />
        </View>
      ) : (
        <View>
          <Text style={styles.recallQuestion}>{pickLang(item.question, activeLang)}</Text>
          <Text style={styles.progressText}>
            Selected: {pickedIds.length} / {item.sequenceAnswer.length}
          </Text>

          <View style={{ gap: 10, marginTop: 12 }}>
            {allChoices.map((card) => (
              <TactileButton
                key={card.id}
                icon={card.emoji}
                label={pickLang(card.label, activeLang)}
                onPress={() => handleTapCard(card.id)}
                color={pickedIds.includes(card.id) ? COLORS.urjiiGoldSoft : COLORS.white}
                shadowColor={COLORS.borderMuted}
                textColor={COLORS.inkDark}
              />
            ))}
          </View>

          <ConfettiBurst visible={result === 'CORRECT'} stars={5} />
          {result === 'WRONG' ? (
            <View style={{ marginTop: 12, gap: 10 }}>
              <Text style={styles.retry}>{pickLang(UI_DICTIONARY.tryAgainPrompt, activeLang)}</Text>
              <TactileButton
                label="Listen Again 🎧"
                onPress={() => {
                  setPhase('LISTEN');
                  setPickedIds([]);
                  setResult('IDLE');
                }}
                color={COLORS.warmAmber}
                shadowColor={COLORS.warmAmberDark}
              />
            </View>
          ) : null}

          {result === 'CORRECT' ? (
            <TactileButton
              label="Next Memory Challenge →"
              onPress={() => {
                setIdx((i) => i + 1);
                setPhase('LISTEN');
                setPickedIds([]);
                setResult('IDLE');
              }}
              color={COLORS.featherGreen}
              shadowColor={COLORS.featherGreenDark}
              style={{ marginTop: 14 }}
            />
          ) : null}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '900', color: COLORS.inkDark },
  subtitle: { fontSize: 15, fontWeight: '700', color: COLORS.skyBlueDark, marginBottom: 14 },
  audioBox: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 6,
    padding: 22,
    alignItems: 'center',
    gap: 10,
  },
  audioPrompt: { fontSize: 18, fontWeight: '800', color: COLORS.inkDark, textAlign: 'center', lineHeight: 26 },
  recallQuestion: { fontSize: 18, fontWeight: '900', color: COLORS.inkDark },
  progressText: { fontSize: 14, fontWeight: '700', color: COLORS.inkMuted, marginTop: 4 },
  retry: { textAlign: 'center', fontSize: 16, fontWeight: '800', color: COLORS.warmAmberDark },
});

