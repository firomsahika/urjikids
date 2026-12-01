import React, { useState } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { pickLang, type LanguageCode, type TrilingualText } from '@urjiikids/shared-types';
import { useAppStore } from '../store/useAppStore';
import { TactileButton } from '../components/TactileButton';
import { ConfettiBurst } from '../components/ConfettiBurst';
import { playSuccessChime, playTone } from '../utils/soundPlayer';
import { COLORS, RADII } from '../theme/tokens';

interface BodyOrganItem {
  id: string;
  emoji: string;
  name: TrilingualText;
  fact: TrilingualText;
  color: string;
}

const ORGANS: BodyOrganItem[] = [
  {
    id: 'eye',
    emoji: '👁️',
    name: { om: 'Ija', am: 'ዓይን', en: 'Eye' },
    fact: { om: 'Ijaan ni argina!', am: 'በዓይናችን እናያለን!', en: 'We see the world with our eyes!' },
    color: COLORS.skyBlueSoft,
  },
  {
    id: 'ear',
    emoji: '👂',
    name: { om: 'Gurra', am: 'ጆሮ', en: 'Ear' },
    fact: { om: 'Gurraan ni dhageenya!', am: 'በጆሯችን እንሰማለን!', en: 'We listen to music and voices with our ears!' },
    color: COLORS.warmAmberSoft,
  },
  {
    id: 'nose',
    emoji: '👃',
    name: { om: 'Funyaan', am: 'አፍንጫ', en: 'Nose' },
    fact: { om: 'Funyaaniin ni fuunfanna!', am: 'በአፍንጫችን እናሸታለን!', en: 'We breathe and smell flowers with our nose!' },
    color: COLORS.featherGreenSoft,
  },
  {
    id: 'mouth',
    emoji: '👄',
    name: { om: 'Afaan', am: 'አፍ', en: 'Mouth' },
    fact: { om: 'Afaaniin ni dubbanna, ni nyaanna!', am: 'በአፋችን እንናገራለን፣ እንበላለን!', en: 'We speak kindly and eat with our mouth!' },
    color: COLORS.coralRedSoft,
  },
  {
    id: 'heart',
    emoji: '❤️',
    name: { om: 'Onnee', am: 'ልብ', en: 'Heart' },
    fact: { om: 'Onneen dhiiga qaama keessa raabsa!', am: 'ልብ ደም ወደ ሰውነታችን ይረጫል!', en: 'Our heart beats and pumps blood!' },
    color: COLORS.coralRedSoft,
  },
  {
    id: 'brain',
    emoji: '🧠',
    name: { om: 'Sammuu', am: 'አእምሮ', en: 'Brain' },
    fact: { om: 'Sammuun ittiin yaadna!', am: 'በአእምሯችን እናስባለን፣ እንማራለን!', en: 'Our brain helps us think and learn!' },
    color: COLORS.amethystSoft,
  },
  {
    id: 'hand',
    emoji: '✋',
    name: { om: 'Harka', am: 'እጅ', en: 'Hand' },
    fact: { om: 'Harkaan ni barreessina!', am: 'በእጃችን እንጽፋለን!', en: 'We write, draw, and wave with our hands!' },
    color: COLORS.urjiiGoldSoft,
  },
  {
    id: 'foot',
    emoji: '🦶',
    name: { om: 'Miila', am: 'እግር', en: 'Foot' },
    fact: { om: 'Miilaan ni deemna, ni fiigna!', am: 'በእግራችን እንራመዳለን፣ እንሮጣለን!', en: 'We walk, run, and play with our feet!' },
    color: COLORS.featherGreenSoft,
  },
];

const TITLES: Record<LanguageCode, string> = {
  OM: 'Qaama Namaa (Afaan Sadan)',
  AM: 'የሰውነት ክፍሎች (በ3 ቋንቋ)',
  EN: 'Body Organs in 3 Languages',
};

export default function BodyOrgansScreen() {
  const router = useRouter();
  const activeLang = useAppStore((s) => s.activeLang);
  const recordAttempt = useAppStore((s) => s.recordAttempt);

  const [mode, setMode] = useState<'EXPLORE' | 'GAME'>('EXPLORE');
  const [selected, setSelected] = useState<BodyOrganItem>(ORGANS[0]);
  const [quizIdx, setQuizIdx] = useState(0);
  const [status, setStatus] = useState<'IDLE' | 'CORRECT' | 'WRONG'>('IDLE');

  const target = ORGANS[quizIdx % ORGANS.length];
  const quizChoices = [
    target,
    ORGANS[(quizIdx + 2) % ORGANS.length],
    ORGANS[(quizIdx + 4) % ORGANS.length],
    ORGANS[(quizIdx + 6) % ORGANS.length],
  ].sort((a, b) => a.id.localeCompare(b.id));

  const answerQuiz = (id: string) => {
    const ok = id === target.id;
    setStatus(ok ? 'CORRECT' : 'WRONG');
    if (ok) {
      playSuccessChime();
      recordAttempt({
        conceptKey: `body_${target.id}`,
        lessonType: 'BODY_ORGANS',
        isCorrect: true,
        score: 1.0,
        starsEarned: 5,
      });
    } else {
      playTone(210, 0.18, 'sine');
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
          onPress={() => setMode('EXPLORE')}
          style={[styles.modeBtn, mode === 'EXPLORE' && styles.modeBtnActive]}
        >
          <Text style={[styles.modeText, mode === 'EXPLORE' && { color: COLORS.white }]}>🧬 Explore Organs</Text>
        </Pressable>
        <Pressable
          onPress={() => setMode('GAME')}
          style={[styles.modeBtn, mode === 'GAME' && styles.modeBtnActive]}
        >
          <Text style={[styles.modeText, mode === 'GAME' && { color: COLORS.white }]}>🎯 Find Organ Game</Text>
        </Pressable>
      </View>

      {mode === 'EXPLORE' ? (
        <>
          <View style={[styles.detailCard, { backgroundColor: selected.color }]}>
            <Text style={styles.detailEmoji}>{selected.emoji}</Text>
            <Text style={styles.detailTitle}>{pickLang(selected.name, activeLang)}</Text>
            <View style={styles.triBadges}>
              <Text style={styles.triText}>OM: {selected.name.om}</Text>
              <Text style={styles.triText}>AM: {selected.name.am}</Text>
              <Text style={styles.triText}>EN: {selected.name.en}</Text>
            </View>
            <Text style={styles.detailFact}>{pickLang(selected.fact, activeLang)}</Text>
          </View>

          <View style={styles.organGrid}>
            {ORGANS.map((org) => {
              const active = selected.id === org.id;
              return (
                <Pressable
                  key={org.id}
                  onPress={() => {
                    setSelected(org);
                    playTone(587.33, 0.12);
                  }}
                  style={[styles.organTile, active && styles.organTileActive]}
                >
                  <Text style={{ fontSize: 30 }}>{org.emoji}</Text>
                  <Text style={styles.organName}>{pickLang(org.name, activeLang)}</Text>
                </Pressable>
              );
            })}
          </View>
        </>
      ) : (
        <View style={styles.quizBox}>
          <Text style={styles.quizPrompt}>Find the organ:</Text>
          <Text style={styles.quizTarget}>{pickLang(target.name, activeLang)}</Text>
          <Text style={styles.quizSub}>
            {target.name.om} • {target.name.am} • {target.name.en}
          </Text>

          <View style={styles.choiceGrid}>
            {quizChoices.map((ch) => (
              <Pressable
                key={ch.id}
                onPress={() => answerQuiz(ch.id)}
                style={[styles.choiceCard, { backgroundColor: ch.color }]}
              >
                <Text style={{ fontSize: 42 }}>{ch.emoji}</Text>
              </Pressable>
            ))}
          </View>

          <ConfettiBurst visible={status === 'CORRECT'} stars={5} />
          {status === 'WRONG' ? (
            <Text style={styles.wrongText}>Try again! You can find it!</Text>
          ) : null}
          {status === 'CORRECT' ? (
            <TactileButton
              label="Next Organ →"
              onPress={() => {
                setQuizIdx((q) => q + 1);
                setStatus('IDLE');
              }}
              color={COLORS.featherGreen}
              shadowColor={COLORS.featherGreenDark}
              style={{ marginTop: 14, width: '100%' }}
            />
          ) : null}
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
  modeBtnActive: { backgroundColor: COLORS.amethyst },
  modeText: { fontSize: 13, fontWeight: '800', color: COLORS.inkMuted },
  detailCard: {
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 5,
    padding: 16,
    alignItems: 'center',
    marginBottom: 14,
  },
  detailEmoji: { fontSize: 48 },
  detailTitle: { fontSize: 26, fontWeight: '900', color: COLORS.inkDark, marginTop: 4 },
  triBadges: { flexDirection: 'row', gap: 10, marginTop: 8, flexWrap: 'wrap', justifyContent: 'center' },
  triText: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.inkDark,
  },
  detailFact: { fontSize: 14, fontWeight: '700', color: COLORS.inkDark, textAlign: 'center', marginTop: 10 },
  organGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  organTile: {
    width: '23.3%',
    backgroundColor: COLORS.white,
    borderRadius: RADII.md,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 4,
    paddingVertical: 10,
    alignItems: 'center',
  },
  organTileActive: { borderColor: COLORS.amethyst, backgroundColor: COLORS.amethystSoft },
  organName: { fontSize: 11, fontWeight: '800', color: COLORS.inkDark, marginTop: 4 },
  quizBox: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 6,
    padding: 18,
    alignItems: 'center',
  },
  quizPrompt: { fontSize: 14, fontWeight: '700', color: COLORS.inkMuted },
  quizTarget: { fontSize: 30, fontWeight: '900', color: COLORS.inkDark, marginTop: 4 },
  quizSub: { fontSize: 12, fontWeight: '700', color: COLORS.amethystDark, marginBottom: 14 },
  choiceGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, width: '100%', justifyContent: 'center' },
  choiceCard: {
    width: '46%',
    height: 98,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wrongText: { fontSize: 15, fontWeight: '800', color: COLORS.coralRed, marginTop: 12 },
});

