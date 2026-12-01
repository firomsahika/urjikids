import React, { useState } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { pickLang, type LanguageCode, type TrilingualText } from '@urjiikids/shared-types';
import { useAppStore } from '../store/useAppStore';
import { TactileButton } from '../components/TactileButton';
import { ConfettiBurst } from '../components/ConfettiBurst';
import { playMelody, playTone, SONG_MELODIES } from '../utils/soundPlayer';
import { COLORS, RADII } from '../theme/tokens';

interface SongCard {
  id: keyof typeof SONG_MELODIES;
  emoji: string;
  title: TrilingualText;
  lyric: TrilingualText;
  color: string;
  shadow: string;
}

const SONGS: SongCard[] = [
  {
    id: 'birthday',
    emoji: '🎂',
    title: { om: 'Baga Dhalatte!', am: 'መልካም ልደት!', en: 'Happy Birthday Song' },
    lyric: {
      om: 'Baga guyyaa dhalootaa geesse, Urjii!',
      am: 'መልካም የልደት በዓል ይሁንልህ!',
      en: 'Happy Birthday to you, celebrate & shine!',
    },
    color: COLORS.coralRed,
    shadow: COLORS.coralRedDark,
  },
  {
    id: 'sport',
    emoji: '⚽',
    title: { om: 'Sirba Ispoortii', am: 'የስፖርት ድል መዝሙር', en: 'Sport Champion Cheer' },
    lyric: {
      om: 'Fiigi, utaali, injifadhu!',
      am: 'ሩጥ፣ ዝለል፣ አሸንፍ!',
      en: 'Run fast, jump high, team victory!',
    },
    color: COLORS.featherGreen,
    shadow: COLORS.featherGreenDark,
  },
  {
    id: 'celebration',
    emoji: '🎉',
    title: { om: 'Ayyaana & Gammachuu', am: 'የደስታ እና የበዓል ዜማ', en: 'Celebration Party Beat' },
    lyric: {
      om: 'Harka rukutaa, gammadhaa!',
      am: 'አጨብጭቡ፣ ተደሰቱ!',
      en: 'Clap your hands and dance together!',
    },
    color: COLORS.amethyst,
    shadow: COLORS.amethystDark,
  },
  {
    id: 'morning',
    emoji: '☀️',
    title: { om: 'Faarfannaa Ganamaa', am: 'የጠዋት ማንቂያ ዜማ', en: 'Morning Sunshine Song' },
    lyric: {
      om: 'Ganama ka’i, gara mana barumsaa!',
      am: 'በጠዋት ተነሳ፣ ወደ ትምህርት ቤት!',
      en: 'Rise and shine, ready for a great day!',
    },
    color: COLORS.skyBlue,
    shadow: COLORS.skyBlueDark,
  },
];

const PIANO_KEYS = [
  { note: 'Do', freq: 261.63, color: '#EF4444' },
  { note: 'Re', freq: 293.66, color: '#F97316' },
  { note: 'Mi', freq: 329.63, color: '#FACC15' },
  { note: 'Fa', freq: 349.23, color: '#22C55E' },
  { note: 'Sol', freq: 392.0, color: '#1CB0F6' },
  { note: 'La', freq: 440.0, color: '#6366F1' },
  { note: 'Ti', freq: 493.88, color: '#A855F7' },
  { note: 'Do+', freq: 523.25, color: '#EC4899' },
];

const TITLES: Record<LanguageCode, string> = {
  OM: 'Muuziqaa & Ayyaana Urjii',
  AM: 'የሙዚቃ እና የደስታ መድረክ',
  EN: 'Music & Celebration Stage',
};

export default function MusicStageScreen() {
  const router = useRouter();
  const activeLang = useAppStore((s) => s.activeLang);
  const recordAttempt = useAppStore((s) => s.recordAttempt);

  const [playingId, setPlayingId] = useState<string | null>(null);
  const [notesTapped, setNotesTapped] = useState(0);

  const startSong = (song: SongCard) => {
    setPlayingId(song.id);
    playMelody(SONG_MELODIES[song.id], () => setPlayingId(null));
    recordAttempt({
      conceptKey: `music_${song.id}`,
      lessonType: 'MUSIC_STAGE',
      isCorrect: true,
      score: 1.0,
      starsEarned: 3,
    });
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

      {/* Celebration Jukebox */}
      <View style={styles.songGrid}>
        {SONGS.map((song) => {
          const active = playingId === song.id;
          return (
            <Pressable
              key={song.id}
              onPress={() => startSong(song)}
              style={[
                styles.songCard,
                { backgroundColor: song.color, borderBottomColor: song.shadow },
                active && { transform: [{ scale: 0.98 }] },
              ]}
            >
              <Text style={styles.songEmoji}>{active ? '🎶' : song.emoji}</Text>
              <Text style={styles.songTitle}>{pickLang(song.title, activeLang)}</Text>
              <Text style={styles.songLyric}>{pickLang(song.lyric, activeLang)}</Text>
              <View style={styles.playPill}>
                <Text style={styles.playPillText}>{active ? '♪ Playing...' : '▶ Play'}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Rainbow Xylophone */}
      <Text style={styles.sectionTitle}>🎹 Tap the Rainbow Xylophone!</Text>
      <View style={styles.xylophone}>
        {PIANO_KEYS.map((k) => (
          <Pressable
            key={k.note}
            onPress={() => {
              playTone(k.freq, 0.28);
              const next = notesTapped + 1;
              setNotesTapped(next);
              if (next === 8) {
                recordAttempt({
                  conceptKey: 'music_xylophone',
                  lessonType: 'MUSIC_STAGE',
                  isCorrect: true,
                  score: 1.0,
                  starsEarned: 4,
                });
              }
            }}
            style={({ pressed }) => [
              styles.keyBar,
              { backgroundColor: k.color },
              pressed && { transform: [{ translateY: 3 }] },
            ]}
          >
            <Text style={styles.keyLabel}>{k.note}</Text>
          </Pressable>
        ))}
      </View>

      <ConfettiBurst visible={notesTapped >= 8} stars={4} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 14, paddingBottom: 32 },
  title: { fontSize: 22, fontWeight: '900', color: COLORS.inkDark, marginBottom: 12 },
  songGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 18 },
  songCard: {
    width: '48.5%',
    borderRadius: RADII.lg,
    borderBottomWidth: 6,
    padding: 14,
    alignItems: 'center',
  },
  songEmoji: { fontSize: 34, marginBottom: 6 },
  songTitle: { fontSize: 15, fontWeight: '900', color: COLORS.white, textAlign: 'center' },
  songLyric: { fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.9)', textAlign: 'center', marginTop: 4 },
  playPill: {
    backgroundColor: 'rgba(255,255,255,0.28)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    marginTop: 10,
  },
  playPillText: { fontSize: 11, fontWeight: '900', color: COLORS.white },
  sectionTitle: { fontSize: 17, fontWeight: '900', color: COLORS.inkDark, marginBottom: 10 },
  xylophone: { flexDirection: 'row', gap: 6, justifyContent: 'space-between' },
  keyBar: {
    flex: 1,
    height: 110,
    borderRadius: 12,
    borderBottomWidth: 5,
    borderBottomColor: 'rgba(0,0,0,0.2)',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 10,
  },
  keyLabel: { fontSize: 12, fontWeight: '900', color: COLORS.white },
});

