import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { SPEAKING_DIALOGUES } from '@urjiikids/curriculum-builder';
import { pickLang, UI_DICTIONARY } from '@urjiikids/shared-types';
import { useAppStore } from '../store/useAppStore';
import { UrjiiMascot } from '../components/UrjiiMascot';
import { TactileButton } from '../components/TactileButton';
import { ConfettiBurst } from '../components/ConfettiBurst';
import { evaluateSpeakingTurnWithAi } from '../services/apiClient';
import { playSuccessChime } from '../utils/soundPlayer';
import { COLORS, RADII } from '../theme/tokens';

/**
 * Module 8: AI Conversational Speaking Coach — Greetings & Dialogue (PRD 3.9)
 * Real Web Speech TTS/STT + live API evaluation with offline similarity fallback.
 */
export default function SpeakingCoachScreen() {
  const router = useRouter();
  const activeLang = useAppStore((s) => s.activeLang);
  const recordAttempt = useAppStore((s) => s.recordAttempt);

  const [turnIdx, setTurnIdx] = useState(0);
  const [spokenText, setSpokenText] = useState('');
  const [listening, setListening] = useState(false);
  const [coachFeedback, setCoachFeedback] = useState<string | null>(null);
  const [scoreLabel, setScoreLabel] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);

  const turn = SPEAKING_DIALOGUES[turnIdx % SPEAKING_DIALOGUES.length];
  const expectedPhrase = pickLang(turn.expectedReply, activeLang);

  const speakPromptAloud = () => {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(expectedPhrase);
      utter.rate = 0.85;
      utter.pitch = 1.1;
      window.speechSynthesis.speak(utter);
    }
  };

  const evaluateTranscript = async (transcript: string) => {
    const clean = transcript.trim();
    if (!clean) return;

    // Try real NestJS AI endpoint first, fallback cleanly to local similarity check
    const aiRes = await evaluateSpeakingTurnWithAi({
      targetLang: activeLang,
      turnLevel: turn.level,
      childTranscript: clean,
      expectedPhrase,
    });

    let passed = false;
    let score = 0.5;
    let feedback = pickLang(turn.aiCorrectionTip, activeLang);

    if (aiRes) {
      passed = aiRes.isFluent;
      score = aiRes.pronunciationScore;
      feedback = pickLang(aiRes.reply, activeLang);
    } else {
      const norm = (s: string) =>
        s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').split(/\s+/).filter(Boolean);
      const targetWords = norm(expectedPhrase);
      const userWords = norm(clean);
      const matches = targetWords.filter((w) => userWords.includes(w)).length;
      score = targetWords.length > 0 ? matches / targetWords.length : 0.8;
      passed = score >= 0.6;
      feedback = passed
        ? pickLang(turn.aiFeedbackCorrect, activeLang)
        : pickLang(turn.aiCorrectionTip, activeLang);
    }

    setIsCorrect(passed);
    setCoachFeedback(feedback);
    setScoreLabel(`${Math.round(score * 100)}% Match`);
    if (passed) playSuccessChime();

    recordAttempt({
      conceptKey: `speak_${turn.id}`,
      lessonType: 'SPEAKING_DIALOGUE',
      isCorrect: passed,
      score,
      starsEarned: passed ? 5 : 0,
    });
  };

  const startMicRecognition = () => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const SpeechRec =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRec) {
        const rec = new SpeechRec();
        rec.lang = activeLang === 'AM' ? 'am-ET' : 'en-US';
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        setListening(true);
        rec.onresult = (evt: any) => {
          const transcript = evt.results?.[0]?.[0]?.transcript ?? '';
          setSpokenText(transcript);
          setListening(false);
          void evaluateTranscript(transcript);
        };
        rec.onerror = () => setListening(false);
        rec.onend = () => setListening(false);
        rec.start();
        return;
      }
    }
    // Fallback if browser SpeechRecognition isn't supported: evaluate typed/prefilled reply
    const fallback = spokenText.trim() || expectedPhrase;
    setSpokenText(fallback);
    void evaluateTranscript(fallback);
  };

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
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
        size={82}
        speechBubble={pickLang(turn.aiPrompt, activeLang)}
      />

      <View style={styles.replyCard}>
        <Text style={styles.replyLabel}>Say this aloud in {activeLang}:</Text>
        <Text style={styles.replyText}>"{expectedPhrase}"</Text>
        <TactileButton
          label="🔊 Hear Pronunciation"
          onPress={speakPromptAloud}
          color={COLORS.skyBlue}
          shadowColor={COLORS.skyBlueDark}
          style={{ marginTop: 10, minHeight: 42, paddingVertical: 8 }}
        />
      </View>

      <View style={styles.inputCard}>
        <Text style={styles.inputLabel}>Your Spoken / Typed Answer:</Text>
        <TextInput
          value={spokenText}
          onChangeText={setSpokenText}
          placeholder={`Type or speak "${expectedPhrase}"`}
          style={styles.textInput}
        />
      </View>

      {coachFeedback ? (
        <View style={[styles.feedbackBox, isCorrect ? styles.feedbackOk : styles.feedbackTip]}>
          {scoreLabel ? <Text style={styles.scoreBadge}>{scoreLabel}</Text> : null}
          <Text style={styles.feedbackText}>{coachFeedback}</Text>
        </View>
      ) : null}

      <ConfettiBurst visible={isCorrect} stars={5} />

      <View style={{ gap: 10, marginTop: 14 }}>
        <TactileButton
          icon="🎙️"
          label={listening ? 'Listening... Speak Now!' : 'Speak Into Mic'}
          onPress={startMicRecognition}
          color={COLORS.featherGreen}
          shadowColor={COLORS.featherGreenDark}
        />
        <TactileButton
          label="Check My Answer ✓"
          onPress={() => void evaluateTranscript(spokenText || expectedPhrase)}
          color={COLORS.warmAmber}
          shadowColor={COLORS.warmAmberDark}
        />
      </View>

      {isCorrect ? (
        <TactileButton
          label="Next Conversation →"
          onPress={() => {
            setTurnIdx((i) => i + 1);
            setSpokenText('');
            setCoachFeedback(null);
            setScoreLabel(null);
            setIsCorrect(false);
          }}
          color={COLORS.skyBlue}
          shadowColor={COLORS.skyBlueDark}
          style={{ marginTop: 14 }}
        />
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 14, paddingBottom: 32 },
  title: { fontSize: 22, fontWeight: '900', color: COLORS.inkDark },
  levelTag: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.featherGreenSoft,
    color: COLORS.featherGreenDark,
    fontSize: 12,
    fontWeight: '800',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    marginTop: 4,
    marginBottom: 12,
  },
  replyCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    padding: 14,
    marginTop: 12,
  },
  replyLabel: { fontSize: 12, fontWeight: '800', color: COLORS.inkMuted },
  replyText: { fontSize: 20, fontWeight: '900', color: COLORS.inkDark, marginTop: 4 },
  inputCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.md,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    padding: 12,
    marginTop: 10,
  },
  inputLabel: { fontSize: 12, fontWeight: '800', color: COLORS.inkMuted, marginBottom: 6 },
  textInput: {
    backgroundColor: COLORS.softGray,
    borderRadius: RADII.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.inkDark,
  },
  feedbackBox: { marginTop: 12, borderRadius: RADII.md, padding: 14, borderWidth: 2 },
  feedbackOk: { backgroundColor: COLORS.featherGreenSoft, borderColor: COLORS.featherGreen },
  feedbackTip: { backgroundColor: COLORS.warmAmberSoft, borderColor: COLORS.warmAmber },
  scoreBadge: { fontSize: 12, fontWeight: '900', color: COLORS.featherGreenDark, marginBottom: 4 },
  feedbackText: { fontSize: 15, fontWeight: '800', color: COLORS.inkDark, lineHeight: 21 },
});
