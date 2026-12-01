import React, { useState } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { pickLang, type LanguageCode, type TrilingualText } from '@urjiikids/shared-types';
import { useAppStore } from '../store/useAppStore';
import { TactileButton } from '../components/TactileButton';
import { ConfettiBurst } from '../components/ConfettiBurst';
import { playMelody, playSuccessChime, SONG_MELODIES } from '../utils/soundPlayer';
import { COLORS, RADII } from '../theme/tokens';

interface RoutineStep {
  id: string;
  emoji: string;
  time: string;
  title: TrilingualText;
  tip: TrilingualText;
}

const ROUTINE_STEPS: RoutineStep[] = [
  {
    id: 'wakeup',
    emoji: '⏰',
    time: '06:30 AM',
    title: { om: "Ganama Dafii Ka'i", am: 'በጠዋት በጊዜ ተነሳ', en: 'Wake Up Early' },
    tip: {
      om: 'Akkam bulte! Aduun baateetti, kottaa kaana!',
      am: 'እንደምን አደርክ! ፀሐይ ወጥታለች፣ ተነሳ!',
      en: 'Good morning! Stretch your arms and smile!',
    },
  },
  {
    id: 'wash_face',
    emoji: '🚿',
    time: '06:40 AM',
    title: { om: 'Fuula & Ilkaan Dhiqadhu', am: 'ፊትህን ታጠብና ጥርስህን ቦርሽ', en: 'Wash Face & Brush Teeth' },
    tip: {
      om: 'Bishaan qulqulluun fuula kee dhiqadhu.',
      am: 'በንጹህ ውሃ ፊትህን ታጠብ።',
      en: 'Splash fresh water and brush for a bright smile!',
    },
  },
  {
    id: 'eat_healthy',
    emoji: '🥣',
    time: '07:00 AM',
    title: { om: 'Ciree Fayyaa Nyaadhu', am: 'ጤናማ ቁርስ በደንብ ብላ', en: 'Eat Healthy Breakfast' },
    tip: {
      om: 'Fuduraa, midhaan fi bishaan dhugi!',
      am: 'ፍራፍሬ፣ ጤናማ ምግብ እና ውሃ ጠጣ!',
      en: 'Healthy food gives you energy to learn and play!',
    },
  },
  {
    id: 'wash_hands',
    emoji: '🧼',
    time: '07:20 AM',
    title: { om: 'Harka Saamunaan Dhiqadhu', am: 'እጅህን በሳሙና ታጠብ', en: 'Wash Hands With Soap' },
    tip: {
      om: 'Nyaata dura fi booda harka dhiqadhu.',
      am: 'ከምግብ በፊትና በኋላ እጅህን ታጠብ።',
      en: 'Soap keeps germs away and keeps you strong!',
    },
  },
  {
    id: 'go_school',
    emoji: '🎒',
    time: '07:45 AM',
    title: { om: 'Mana Barumsaa Deemi', am: 'በደስታ ወደ ትምህርት ቤት ሂድ', en: 'Go to School Ready!' },
    tip: {
      om: 'Kitaaba kee qabadhuutii gammachuun baradhu!',
      am: 'ቦርሳህን ይዘህ በደስታ ተማር!',
      en: 'Pack your bag and have an awesome school day!',
    },
  },
];

const TITLES: Record<LanguageCode, string> = {
  OM: 'Fayyaa & Hojiilee Ganamaa',
  AM: 'ጤና እና የጠዋት ልምዶች',
  EN: 'Morning Routine & Health',
};

export default function HealthRoutineScreen() {
  const router = useRouter();
  const activeLang = useAppStore((s) => s.activeLang);
  const recordAttempt = useAppStore((s) => s.recordAttempt);

  const [doneIds, setDoneIds] = useState<string[]>([]);
  const [songPlaying, setSongPlaying] = useState(false);

  const toggleStep = (id: string) => {
    const already = doneIds.includes(id);
    const next = already ? doneIds.filter((x) => x !== id) : [...doneIds, id];
    setDoneIds(next);
    if (!already) {
      playSuccessChime();
      if (next.length === ROUTINE_STEPS.length) {
        recordAttempt({
          conceptKey: 'health_morning_routine',
          lessonType: 'HEALTH_ROUTINE',
          isCorrect: true,
          score: 1.0,
          starsEarned: 8,
        });
      }
    }
  };

  const playMorningSong = () => {
    setSongPlaying(true);
    playMelody(SONG_MELODIES.morning, () => setSongPlaying(false));
  };

  const allDone = doneIds.length === ROUTINE_STEPS.length;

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

      {/* Morning Music Motivator Card */}
      <View style={styles.songCard}>
        <Text style={styles.songEmoji}>{songPlaying ? '🎶☀️🎶' : '☀️🎵'}</Text>
        <Text style={styles.songHeading}>Good Morning Wake-Up Song!</Text>
        <Text style={styles.songSub}>Play the cheerful morning tune & tap each healthy habit!</Text>
        <TactileButton
          label={songPlaying ? '🎵 Playing Morning Tune...' : '▶ Play Morning Music'}
          onPress={playMorningSong}
          color={COLORS.urjiiGold}
          shadowColor={COLORS.urjiiGoldDark}
          textColor={COLORS.inkDark}
          style={{ marginTop: 10, width: '100%' }}
        />
      </View>

      {/* Progress Pill */}
      <View style={styles.progressRow}>
        <Text style={styles.progressLabel}>Morning Progress</Text>
        <Text style={styles.progressCount}>
          {doneIds.length}/{ROUTINE_STEPS.length} Done
        </Text>
      </View>

      {/* Checklist Cards */}
      <View style={styles.list}>
        {ROUTINE_STEPS.map((step, idx) => {
          const done = doneIds.includes(step.id);
          return (
            <Pressable
              key={step.id}
              onPress={() => toggleStep(step.id)}
              style={[styles.stepCard, done && styles.stepCardDone]}
            >
              <View style={[styles.stepIconBox, done && { backgroundColor: COLORS.featherGreen }]}>
                <Text style={{ fontSize: 28 }}>{step.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.timeTag}>
                  Step {idx + 1} • {step.time}
                </Text>
                <Text style={styles.stepTitle}>{pickLang(step.title, activeLang)}</Text>
                <Text style={styles.stepTip}>{pickLang(step.tip, activeLang)}</Text>
              </View>
              <View style={[styles.checkCircle, done && styles.checkCircleDone]}>
                <Text style={[styles.checkMark, done && { color: COLORS.white }]}>
                  {done ? '✓' : ''}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      <ConfettiBurst visible={allDone} stars={8} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 14, paddingBottom: 32 },
  title: { fontSize: 22, fontWeight: '900', color: COLORS.inkDark, marginBottom: 12 },
  songCard: {
    backgroundColor: COLORS.skyBlueSoft,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.skyBlue,
    padding: 16,
    alignItems: 'center',
    marginBottom: 14,
  },
  songEmoji: { fontSize: 34 },
  songHeading: { fontSize: 18, fontWeight: '900', color: COLORS.inkDark, marginTop: 4 },
  songSub: { fontSize: 12, fontWeight: '700', color: COLORS.inkMuted, textAlign: 'center', marginTop: 3 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressLabel: { fontSize: 14, fontWeight: '800', color: COLORS.inkDark },
  progressCount: { fontSize: 14, fontWeight: '900', color: COLORS.featherGreenDark },
  list: { gap: 10 },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.white,
    borderRadius: RADII.md,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 5,
    padding: 12,
  },
  stepCardDone: {
    borderColor: COLORS.featherGreen,
    backgroundColor: COLORS.featherGreenSoft,
  },
  stepIconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: COLORS.urjiiGoldSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeTag: { fontSize: 11, fontWeight: '800', color: COLORS.skyBlueDark },
  stepTitle: { fontSize: 15, fontWeight: '900', color: COLORS.inkDark, marginTop: 1 },
  stepTip: { fontSize: 12, fontWeight: '600', color: COLORS.inkMuted, marginTop: 2 },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
  },
  checkCircleDone: { backgroundColor: COLORS.featherGreen, borderColor: COLORS.featherGreenDark },
  checkMark: { fontSize: 15, fontWeight: '900' },
});

