import React, { useState } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { pickLang, type LanguageCode, type TrilingualText } from '@urjiikids/shared-types';
import { useAppStore } from '../store/useAppStore';
import { TactileButton } from '../components/TactileButton';
import { ConfettiBurst } from '../components/ConfettiBurst';
import { playSuccessChime, playTone } from '../utils/soundPlayer';
import { COLORS, RADII } from '../theme/tokens';

interface ColorItem {
  id: string;
  hex: string;
  darkHex: string;
  emoji: string;
  name: TrilingualText;
}

const COLOR_ITEMS: ColorItem[] = [
  { id: 'red', hex: '#EF4444', darkHex: '#B91C1C', emoji: '🍎', name: { om: 'Diimaa', am: 'ቀይ', en: 'Red' } },
  { id: 'blue', hex: '#3B82F6', darkHex: '#1D4ED8', emoji: '🌊', name: { om: 'Cuquliisa', am: 'ሰማያዊ', en: 'Blue' } },
  { id: 'green', hex: '#22C55E', darkHex: '#15803D', emoji: '🌿', name: { om: 'Magariisa', am: 'አረንጓዴ', en: 'Green' } },
  { id: 'yellow', hex: '#FACC15', darkHex: '#CA8A04', emoji: '🌻', name: { om: 'Keelloo', am: 'ቢጫ', en: 'Yellow' } },
  { id: 'orange', hex: '#F97316', darkHex: '#C2410C', emoji: '🍊', name: { om: 'Burtukaana', am: 'ብርቱካናማ', en: 'Orange' } },
  { id: 'purple', hex: '#A855F7', darkHex: '#7E22CE', emoji: '🍇', name: { om: 'Dhiilgee', am: 'ወይን ጠጅ', en: 'Purple' } },
];

const TITLES: Record<LanguageCode, string> = {
  OM: 'Halluuwwan Baradhu & Taphadhu',
  AM: 'ቀለማትን ተማር እና ተጫወት',
  EN: 'Color Explorer & Quiz',
};

export default function ColorsScreen() {
  const router = useRouter();
  const activeLang = useAppStore((s) => s.activeLang);
  const recordAttempt = useAppStore((s) => s.recordAttempt);

  const [mode, setMode] = useState<'LEARN' | 'QUIZ'>('QUIZ');
  const [quizIdx, setQuizIdx] = useState(0);
  const [streak, setStreak] = useState(0);
  const [status, setStatus] = useState<'IDLE' | 'CORRECT' | 'WRONG'>('IDLE');

  const target = COLOR_ITEMS[quizIdx % COLOR_ITEMS.length];

  // Build 4 dynamically shuffled options containing the target color
  const options = React.useMemo(() => {
    const others = COLOR_ITEMS.filter((c) => c.id !== target.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    return [target, ...others].sort(() => Math.random() - 0.5);
  }, [target, quizIdx]);

  const handleAnswer = (chosenId: string) => {
    const correct = chosenId === target.id;
    setStatus(correct ? 'CORRECT' : 'WRONG');
    if (correct) {
      playSuccessChime();
      setStreak((s) => s + 1);
      recordAttempt({
        conceptKey: `color_${target.id}`,
        lessonType: 'COLOR_QUIZ',
        isCorrect: true,
        score: 1.0,
        starsEarned: 4,
      });
    } else {
      playTone(210, 0.18, 'sine');
      setStreak(0);
    }
  };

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

      <View style={styles.modeRow}>
        <Pressable
          onPress={() => setMode('QUIZ')}
          style={[styles.modeBtn, mode === 'QUIZ' && styles.modeBtnActive]}
        >
          <Text style={[styles.modeText, mode === 'QUIZ' && { color: COLORS.white }]}>🎮 Color Quiz</Text>
        </Pressable>
        <Pressable
          onPress={() => setMode('LEARN')}
          style={[styles.modeBtn, mode === 'LEARN' && styles.modeBtnActive]}
        >
          <Text style={[styles.modeText, mode === 'LEARN' && { color: COLORS.white }]}>🎨 Color Cards</Text>
        </Pressable>
      </View>

      {mode === 'QUIZ' ? (
        <View style={styles.quizCard}>
          <View style={styles.streakPill}>
            <Text style={styles.streakText}>🔥 Streak: {streak}</Text>
          </View>
          <Text style={styles.promptLabel}>Tap the color:</Text>
          <Text style={styles.targetName}>{pickLang(target.name, activeLang)}</Text>
          <Text style={styles.trilingualHint}>
            {target.name.om} • {target.name.am} • {target.name.en}
          </Text>

          <View style={styles.splatGrid}>
            {options.map((opt) => (
              <Pressable
                key={opt.id}
                onPress={() => handleAnswer(opt.id)}
                style={({ pressed }) => [
                  styles.splatBtn,
                  { backgroundColor: opt.hex, borderBottomColor: opt.darkHex },
                  pressed && { transform: [{ scale: 0.96 }] },
                ]}
              >
                <Text style={styles.splatEmoji}>{opt.emoji}</Text>
              </Pressable>
            ))}
          </View>

          <ConfettiBurst visible={status === 'CORRECT'} stars={4} />
          {status === 'WRONG' ? (
            <Text style={styles.wrongText}>Oops! Try another color splash!</Text>
          ) : null}

          {status === 'CORRECT' ? (
            <TactileButton
              label="Next Color →"
              onPress={() => {
                setQuizIdx((i) => i + 1);
                setStatus('IDLE');
              }}
              color={COLORS.skyBlue}
              shadowColor={COLORS.skyBlueDark}
              style={{ marginTop: 14, width: '100%' }}
            />
          ) : null}
        </View>
      ) : (
        <View style={styles.learnGrid}>
          {COLOR_ITEMS.map((c) => (
            <Pressable
              key={c.id}
              onPress={() => playTone(523.25, 0.16)}
              style={[styles.colorCard, { borderBottomColor: c.darkHex }]}
            >
              <View style={[styles.swatch, { backgroundColor: c.hex }]}>
                <Text style={{ fontSize: 28 }}>{c.emoji}</Text>
              </View>
              <Text style={styles.cardMain}>{pickLang(c.name, activeLang)}</Text>
              <Text style={styles.cardSub}>
                {c.name.om} • {c.name.am} • {c.name.en}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 14, paddingBottom: 32 },
  title: { fontSize: 22, fontWeight: '900', color: COLORS.inkDark, marginBottom: 10 },
  modeRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  modeBtn: {
    flex: 1,
    backgroundColor: COLORS.softGray,
    paddingVertical: 10,
    borderRadius: RADII.pill,
    alignItems: 'center',
  },
  modeBtnActive: { backgroundColor: COLORS.skyBlue },
  modeText: { fontSize: 13, fontWeight: '800', color: COLORS.inkMuted },
  quizCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 6,
    padding: 18,
    alignItems: 'center',
  },
  streakPill: {
    backgroundColor: COLORS.urjiiGoldSoft,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    marginBottom: 8,
  },
  streakText: { fontSize: 12, fontWeight: '900', color: COLORS.urjiiGoldDark },
  promptLabel: { fontSize: 14, fontWeight: '700', color: COLORS.inkMuted },
  targetName: { fontSize: 32, fontWeight: '900', color: COLORS.inkDark, marginTop: 4 },
  trilingualHint: { fontSize: 12, fontWeight: '700', color: COLORS.skyBlueDark, marginBottom: 16 },
  splatGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, width: '100%', justifyContent: 'center' },
  splatBtn: {
    width: '46%',
    height: 100,
    borderRadius: RADII.lg,
    borderBottomWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splatEmoji: { fontSize: 38 },
  wrongText: { fontSize: 15, fontWeight: '800', color: COLORS.coralRed, marginTop: 12 },
  learnGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  colorCard: {
    width: '48.5%',
    backgroundColor: COLORS.white,
    borderRadius: RADII.md,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 5,
    padding: 12,
    alignItems: 'center',
  },
  swatch: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  cardMain: { fontSize: 17, fontWeight: '900', color: COLORS.inkDark },
  cardSub: { fontSize: 10, fontWeight: '700', color: COLORS.inkMuted, marginTop: 3, textAlign: 'center' },
});

