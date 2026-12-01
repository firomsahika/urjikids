import React from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { type LanguageCode, type LessonType } from '@urjiikids/shared-types';
import { useAppStore } from '../store/useAppStore';
import { UrjiiMascot } from '../components/UrjiiMascot';
import { COLORS, RADII } from '../theme/tokens';

const TITLES: Record<'header' | 'skills' | 'languages' | 'trophies', Record<LanguageCode, string>> = {
  header: { OM: 'Guddina Koo', AM: 'የእኔ እድገት', EN: 'My Progress' },
  skills: { OM: 'Dandeettii 4n & STEM', AM: '4ቱ ክህሎቶች እና STEM', EN: '4-Skills & STEM Mastery' },
  languages: { OM: 'Afaanota Sadan', AM: 'ሦስቱ ቋንቋዎች', EN: 'Trilingual Balance' },
  trophies: { OM: 'Badhaasa & Qabxii', AM: 'ዋንጫዎች እና ባጆች', EN: 'Trophies & Badges' },
};

const SKILL_GROUPS: Array<{
  key: string;
  label: string;
  emoji: string;
  types: LessonType[];
  color: string;
  target: number;
}> = [
  { key: 'writing', label: 'Writing & Tracing', emoji: '✍️', types: ['WRITING_BOARD', 'TRACING'], color: COLORS.warmAmber, target: 6 },
  { key: 'reading', label: 'Reading Aloud AI', emoji: '📖', types: ['READING_ALOUD'], color: COLORS.coralRed, target: 4 },
  { key: 'speaking', label: 'Speaking Coach', emoji: '🗣️', types: ['SPEAKING_DIALOGUE'], color: COLORS.featherGreen, target: 4 },
  { key: 'listening', label: 'Listening Memory', emoji: '🎧', types: ['LISTENING_MEMORY'], color: COLORS.skyBlue, target: 4 },
  { key: 'stem', label: 'Math, STEM & Code', emoji: '⚡', types: ['ARITHMETIC', 'QUIZ_PUZZLE', 'STEM_SIM', 'BLOCK_CODING', 'SCENE_TAP'], color: COLORS.amethyst, target: 8 },
];

export default function ProgressScreen() {
  const profiles = useAppStore((s) => s.profiles);
  const activeChildId = useAppStore((s) => s.activeChildId);
  const activeLang = useAppStore((s) => s.activeLang);
  const masteryMap = useAppStore((s) => s.masteryMap);
  const lessonCounts = useAppStore((s) => s.lessonCounts);

  const activeChild = profiles.find((p) => p.id === activeChildId) ?? profiles[0];
  const childEntries = Object.entries(masteryMap).filter(([k]) =>
    k.startsWith(`${activeChild.id}:`),
  );

  const totalMastered = childEntries.filter(([, m]) => m.masteryScore >= 0.7).length;
  const rankTitle =
    activeChild.virtualStars >= 80
      ? 'Super Nova Explorer'
      : activeChild.virtualStars >= 40
        ? 'Bright Comet'
        : 'Rising Star';

  const nextMilestone = activeChild.virtualStars >= 80 ? 150 : activeChild.virtualStars >= 40 ? 80 : 40;
  const milestonePct = Math.min(100, Math.round((activeChild.virtualStars / nextMilestone) * 100));

  const langCount = (lang: LanguageCode) =>
    childEntries.filter(([k]) => k.endsWith(`:${lang}`)).length;

  const countForTypes = (types: LessonType[]) =>
    types.reduce((sum, t) => sum + (lessonCounts[`${activeChild.id}:${t}`] ?? 0), 0);

  const badges = [
    { id: 'b1', emoji: '✏️', name: 'First Stroke', unlocked: childEntries.length >= 1 || activeChild.virtualStars >= 10 },
    { id: 'b2', emoji: '🔥', name: `${activeChild.currentStreakDays}-Day Streak`, unlocked: activeChild.currentStreakDays >= 3 },
    { id: 'b3', emoji: '🗣️', name: 'Polite Greeter', unlocked: countForTypes(['SPEAKING_DIALOGUE']) > 0 },
    { id: 'b4', emoji: '🥭', name: 'Mango Counter', unlocked: countForTypes(['ARITHMETIC']) > 0 },
    { id: 'b5', emoji: '⚡', name: 'GERD Engineer', unlocked: countForTypes(['STEM_SIM']) > 0 },
    { id: 'b6', emoji: '🧩', name: 'Code Builder', unlocked: countForTypes(['BLOCK_CODING']) > 0 },
  ];

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.pageTitle}>{TITLES.header[activeLang]}</Text>

      {/* Hero Rank & Star Summary Card */}
      <View style={styles.rankCard}>
        <UrjiiMascot
          mood="happy"
          size={68}
          speechBubble={`${activeChild.displayName}: ${rankTitle}!`}
        />

        <View style={styles.statsGrid}>
          <View style={[styles.statBox, { backgroundColor: COLORS.urjiiGoldSoft }]}>
            <Text style={styles.statValue}>⭐ {activeChild.virtualStars}</Text>
            <Text style={styles.statLabel}>Total Stars</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: COLORS.coralRedSoft }]}>
            <Text style={[styles.statValue, { color: COLORS.coralRedDark }]}>
              🔥 {activeChild.currentStreakDays}d
            </Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: COLORS.featherGreenSoft }]}>
            <Text style={[styles.statValue, { color: COLORS.featherGreenDark }]}>
              🏆 {totalMastered}
            </Text>
            <Text style={styles.statLabel}>Mastered</Text>
          </View>
        </View>

        <View style={styles.milestoneWrap}>
          <View style={styles.milestoneHeader}>
            <Text style={styles.milestoneText}>Next Trophy Goal</Text>
            <Text style={styles.milestoneText}>
              {activeChild.virtualStars}/{nextMilestone} ⭐
            </Text>
          </View>
          <View style={styles.barTrack}>
            <View style={[styles.barFill, { width: `${milestonePct}%`, backgroundColor: COLORS.urjiiGold }]} />
          </View>
        </View>
      </View>

      {/* 4-Skills & STEM Breakdown */}
      <Text style={styles.sectionTitle}>{TITLES.skills[activeLang]}</Text>
      <View style={styles.card}>
        {SKILL_GROUPS.map((grp) => {
          const count = countForTypes(grp.types);
          const pct = Math.min(100, Math.round((count / grp.target) * 100));
          return (
            <View key={grp.key} style={styles.skillRow}>
              <View style={styles.skillHeader}>
                <Text style={styles.skillName}>
                  {grp.emoji} {grp.label}
                </Text>
                <Text style={styles.skillCount}>
                  {count}/{grp.target}
                </Text>
              </View>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${Math.max(6, pct)}%`, backgroundColor: grp.color }]} />
              </View>
            </View>
          );
        })}
      </View>

      {/* Trilingual Language Balance */}
      <Text style={styles.sectionTitle}>{TITLES.languages[activeLang]}</Text>
      <View style={styles.langRow}>
        {[
          { code: 'OM' as const, label: 'Afaan Oromoo', bg: COLORS.featherGreenSoft, fg: COLORS.featherGreenDark },
          { code: 'AM' as const, label: 'አማርኛ', bg: COLORS.skyBlueSoft, fg: COLORS.skyBlueDark },
          { code: 'EN' as const, label: 'English', bg: COLORS.amethystSoft, fg: COLORS.amethystDark },
        ].map((l) => (
          <View key={l.code} style={[styles.langCard, { backgroundColor: l.bg }]}>
            <Text style={[styles.langCode, { color: l.fg }]}>{l.code}</Text>
            <Text style={styles.langName}>{l.label}</Text>
            <Text style={[styles.langCount, { color: l.fg }]}>{langCount(l.code)} practiced</Text>
          </View>
        ))}
      </View>

      {/* Trophy & Badge Shelf */}
      <Text style={styles.sectionTitle}>{TITLES.trophies[activeLang]}</Text>
      <View style={styles.badgeGrid}>
        {badges.map((b) => (
          <View key={b.id} style={[styles.badgeCard, !b.unlocked && styles.badgeLocked]}>
            <Text style={[styles.badgeEmoji, !b.unlocked && { opacity: 0.35 }]}>{b.emoji}</Text>
            <Text style={styles.badgeName}>{b.name}</Text>
            <Text style={[styles.badgeState, b.unlocked && { color: COLORS.featherGreenDark }]}>
              {b.unlocked ? 'Unlocked ✓' : 'Locked'}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 14, paddingBottom: 32 },
  pageTitle: { fontSize: 24, fontWeight: '900', color: COLORS.inkDark, marginBottom: 12 },
  rankCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 5,
    padding: 14,
    marginBottom: 16,
  },
  statsGrid: { flexDirection: 'row', gap: 8, marginTop: 12 },
  statBox: {
    flex: 1,
    borderRadius: RADII.md,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  statValue: { fontSize: 17, fontWeight: '900', color: COLORS.inkDark },
  statLabel: { fontSize: 11, fontWeight: '700', color: COLORS.inkMuted, marginTop: 2 },
  milestoneWrap: { marginTop: 14 },
  milestoneHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  milestoneText: { fontSize: 12, fontWeight: '800', color: COLORS.inkDark },
  barTrack: {
    height: 11,
    backgroundColor: COLORS.softGray,
    borderRadius: RADII.pill,
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: RADII.pill },
  sectionTitle: { fontSize: 17, fontWeight: '900', color: COLORS.inkDark, marginBottom: 10 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 5,
    padding: 14,
    gap: 12,
    marginBottom: 16,
  },
  skillRow: { gap: 5 },
  skillHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  skillName: { fontSize: 13, fontWeight: '800', color: COLORS.inkDark },
  skillCount: { fontSize: 12, fontWeight: '800', color: COLORS.inkMuted },
  langRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  langCard: {
    flex: 1,
    borderRadius: RADII.md,
    padding: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  langCode: { fontSize: 18, fontWeight: '900' },
  langName: { fontSize: 11, fontWeight: '700', color: COLORS.inkDark, marginTop: 2 },
  langCount: { fontSize: 11, fontWeight: '800', marginTop: 4 },
  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  badgeCard: {
    width: '31%',
    backgroundColor: COLORS.white,
    borderRadius: RADII.md,
    borderWidth: 2,
    borderColor: COLORS.urjiiGold,
    borderBottomWidth: 4,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  badgeLocked: {
    borderColor: COLORS.borderMuted,
    backgroundColor: COLORS.softGray,
  },
  badgeEmoji: { fontSize: 28, marginBottom: 6 },
  badgeName: { fontSize: 11, fontWeight: '800', color: COLORS.inkDark, textAlign: 'center' },
  badgeState: { fontSize: 10, fontWeight: '700', color: COLORS.inkMuted, marginTop: 3 },
});

