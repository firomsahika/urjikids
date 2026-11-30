import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SPEAKING_DIALOGUES } from '@urjiikids/curriculum-builder';
import { pickLang, UI_DICTIONARY } from '@urjiikids/shared-types';
import { useAppStore } from '../store/useAppStore';
import { UrjiiMascot } from '../components/UrjiiMascot';
import { TactileButton } from '../components/TactileButton';
import { ConfettiBurst } from '../components/ConfettiBurst';
import { COLORS, RADII } from '../theme/tokens';

/**
 * Module 8: AI Conversational Speaking Coach — Greetings & Dialogue (PRD 3.9)
 * Urjii AI teaches spoken Afaan Oromo, Amharic, and English through natural conversation.
 */
export default function SpeakingCoachScreen() {
  const router = useRouter();
  const activeLang = useAppStore((s) => s.activeLang);
  const recordAttempt = useAppStore((s) => s.recordAttempt);

  const [turnIdx, setTurnIdx] = useState(0);
  const [coachFeedback, setCoachFeedback] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);

  const turn = SPEAKING_DIALOGUES[turnIdx % SPEAKING_DIALOGUES.length];

  const handleSpeakPractice = (fluentAttempt: boolean) => {
    setIsCorrect(fluentAttempt);
    setCoachFeedback(
      fluentAttempt
        ? pickLang(turn.aiFeedbackCorrect, activeLang)
        : pickLang(turn.aiCorrectionTip, activeLang),
    );
    recordAttempt({
      conceptKey: `speak_${turn.id}`,
      lessonType: 'SPEAKING_DIALOGUE',
      isCorrect: fluentAttempt,
      score: fluentAttempt ? 1.0 : 0.45,
      starsEarned: fluentAttempt ? 5 : 0,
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

      <Text style={styles.title}>{pickLang(UI_DICTIONARY.modules.speakingCoach, activeLang)}</Text>
      <Text style={styles.levelTag}>{turn.level}</Text>

      <UrjiiMascot
        mood={isCorrect ? 'excited' : 'happy'}
        size={88}
        speechBubble={pickLang(turn.aiPrompt, activeLang)}
      />

      <View style={styles.replyCard}>
        <Text style={styles.replyLabel}>Say this aloud in {activeLang}:</Text>
        <Text style={styles.replyText}>"{pickLang(turn.expectedReply, activeLang)}"</Text>
      </View>

      {coachFeedback ? (
        <View style={[styles.feedbackBox, isCorrect ? styles.feedbackOk : styles.feedbackTip]}>
          <Text style={styles.feedbackText}>{coachFeedback}</Text>
        </View>
      ) : null}

      <ConfettiBurst visible={isCorrect} stars={5} />

      <View style={{ gap: 10, marginTop: 16 }}>
        <TactileButton
          icon="🎙️"
          label="Tap & Speak Reply"
          onPress={() => handleSpeakPractice(true)}
          color={COLORS.featherGreen}
          shadowColor={COLORS.featherGreenDark}
        />
        <TactileButton
          icon="💡"
          label="Practice Slow Correction"
          onPress={() => handleSpeakPractice(false)}
          color={COLORS.warmAmber}
          shadowColor={COLORS.warmAmberDark}
        />
      </View>

      {isCorrect ? (
        <TactileButton
          label="Next Conversation →"
          onPress={() => {
            setTurnIdx((i) => i + 1);
            setCoachFeedback(null);
            setIsCorrect(false);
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
  title: { fontSize: 24, fontWeight: '900', color: COLORS.inkDark },
  levelTag: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.amethystSoft,
    color: COLORS.amethystDark,
    fontWeight: '900',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginTop: 6,
    marginBottom: 14,
  },
  replyCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 6,
    padding: 18,
    marginTop: 16,
  },
  replyLabel: { fontSize: 13, fontWeight: '800', color: COLORS.inkMuted, marginBottom: 6 },
  replyText: { fontSize: 20, fontWeight: '900', color: COLORS.inkDark },
  feedbackBox: { borderRadius: RADII.md, padding: 14, marginTop: 14, borderWidth: 2 },
  feedbackOk: { backgroundColor: COLORS.featherGreenSoft, borderColor: COLORS.featherGreen },
  feedbackTip: { backgroundColor: COLORS.warmAmberSoft, borderColor: COLORS.warmAmber },
  feedbackText: { fontSize: 15, fontWeight: '800', color: COLORS.inkDark },
});

