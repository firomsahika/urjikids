import React, { useState } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { pickLang, UI_DICTIONARY, type LanguageCode, type LessonType } from '@urjiikids/shared-types';
import { useAppStore } from '../store/useAppStore';
import { UrjiiMascot } from '../components/UrjiiMascot';
import { ModuleIcon, type ModuleIconKind } from '../components/PremiumIcons';
import { TactileButton } from '../components/TactileButton';
import { COLORS, RADII } from '../theme/tokens';

type CategoryKey = 'ALL' | 'LANGUAGE' | 'GAMES' | 'HEALTH_MUSIC' | 'STEM';

interface LearningModuleItem {
  route:
    | '/tracing'
    | '/writing'
    | '/reading'
    | '/speaking'
    | '/listening'
    | '/matching'
    | '/colors'
    | '/drawing'
    | '/body'
    | '/routine'
    | '/music'
    | '/arithmetic'
    | '/minigames'
    | '/scenes'
    | '/stem'
    | '/coding';
  icon: ModuleIconKind;
  lessonType: LessonType;
  title: string;
  subtitle: string;
  color: string;
  shadow: string;
  softBg: string;
}

interface LearningUnit {
  id: string;
  category: Exclude<CategoryKey, 'ALL'>;
  unitBadge: Record<LanguageCode, string>;
  title: Record<LanguageCode, string>;
  bannerColor: string;
  bannerShadow: string;
  modules: LearningModuleItem[];
}

const CATEGORY_LABELS: Record<CategoryKey, Record<LanguageCode, string>> = {
  ALL: { OM: 'Hunda', AM: 'ሁሉም', EN: 'All' },
  LANGUAGE: { OM: 'Afaan', AM: 'ቋንቋ', EN: 'Language' },
  GAMES: { OM: 'Tapha & Fakkii', AM: 'ጨዋታ እና ስዕል', EN: 'Games & Art' },
  HEALTH_MUSIC: { OM: 'Fayyaa & Muuziqaa', AM: 'ጤና እና ሙዚቃ', EN: 'Health & Music' },
  STEM: { OM: 'Herrega & STEM', AM: 'ሂሳብ እና STEM', EN: 'Math & STEM' },
};

const MASCOT_EMOJI: Record<string, string> = {
  urjii_star: '⭐',
  lion_cub: '🦁',
  ethiopian_wolf: '🦊',
  gelada_baboon: '🐒',
};

export default function HomePathScreen() {
  const router = useRouter();
  const profiles = useAppStore((s) => s.profiles);
  const activeChildId = useAppStore((s) => s.activeChildId);
  const activeLang = useAppStore((s) => s.activeLang);
  const masteryMap = useAppStore((s) => s.masteryMap);
  const lessonCounts = useAppStore((s) => s.lessonCounts);
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>('ALL');

  const activeChild = profiles.find((p) => p.id === activeChildId) ?? profiles[0];

  // Count how many attempts/masteries the active child has recorded
  const childMasteryEntries = Object.entries(masteryMap).filter(([k]) =>
    k.startsWith(`${activeChild.id}:`),
  );
  const dailyGoalTarget = 5;
  const completedToday = Math.min(dailyGoalTarget, childMasteryEntries.length);
  const dailyPct = Math.round((completedToday / dailyGoalTarget) * 100);

  const units: LearningUnit[] = [
    {
      id: 'unit-language',
      category: 'LANGUAGE',
      unitBadge: { OM: 'KUTAA 1', AM: 'ክፍል 1', EN: 'UNIT 1' },
      title: {
        OM: 'Afaan & Dandeettii 4n',
        AM: 'ቋንቋ እና 4ቱ ክህሎቶች',
        EN: 'Language & 4 Skills',
      },
      bannerColor: COLORS.skyBlue,
      bannerShadow: COLORS.skyBlueDark,
      modules: [
        {
          route: '/tracing',
          icon: 'tracing',
          lessonType: 'TRACING',
          title: pickLang(UI_DICTIONARY.modules.tracing, activeLang),
          subtitle: 'Qubee • አቡጊዳ • ABC',
          color: COLORS.skyBlue,
          shadow: COLORS.skyBlueDark,
          softBg: COLORS.skyBlueSoft,
        },
        {
          route: '/writing',
          icon: 'writing',
          lessonType: 'WRITING_BOARD',
          title: pickLang(UI_DICTIONARY.modules.writingBoard, activeLang),
          subtitle: 'Letters • 123 • Words',
          color: COLORS.warmAmber,
          shadow: COLORS.warmAmberDark,
          softBg: COLORS.warmAmberSoft,
        },
        {
          route: '/reading',
          icon: 'reading',
          lessonType: 'READING_ALOUD',
          title: pickLang(UI_DICTIONARY.modules.readingAi, activeLang),
          subtitle: 'Letters • Words • Story',
          color: COLORS.coralRed,
          shadow: COLORS.coralRedDark,
          softBg: COLORS.coralRedSoft,
        },
        {
          route: '/speaking',
          icon: 'speaking',
          lessonType: 'SPEAKING_DIALOGUE',
          title: pickLang(UI_DICTIONARY.modules.speakingCoach, activeLang),
          subtitle: 'AI Greetings & Talk',
          color: COLORS.featherGreen,
          shadow: COLORS.featherGreenDark,
          softBg: COLORS.featherGreenSoft,
        },
        {
          route: '/listening',
          icon: 'listening',
          lessonType: 'LISTENING_MEMORY',
          title: pickLang(UI_DICTIONARY.modules.listeningLab, activeLang),
          subtitle: 'Listen & Memorize',
          color: COLORS.skyBlue,
          shadow: COLORS.skyBlueDark,
          softBg: COLORS.skyBlueSoft,
        },
      ],
    },
    {
      id: 'unit-games',
      category: 'GAMES',
      unitBadge: { OM: 'KUTAA 2', AM: 'ክፍል 2', EN: 'UNIT 2' },
      title: {
        OM: 'Tapha, Halluu & Fakkii',
        AM: 'ጨዋታዎች፣ ቀለማት እና ስዕል',
        EN: 'Games, Colors & Drawing',
      },
      bannerColor: COLORS.warmAmber,
      bannerShadow: COLORS.warmAmberDark,
      modules: [
        {
          route: '/matching',
          icon: 'matching',
          lessonType: 'MATCHING_LINE',
          title: 'Letter Match Line',
          subtitle: 'Big A ↔ Small a',
          color: COLORS.skyBlue,
          shadow: COLORS.skyBlueDark,
          softBg: COLORS.skyBlueSoft,
        },
        {
          route: '/colors',
          icon: 'colors',
          lessonType: 'COLOR_QUIZ',
          title: 'Color Quiz Game',
          subtitle: '3-Language Colors',
          color: COLORS.coralRed,
          shadow: COLORS.coralRedDark,
          softBg: COLORS.coralRedSoft,
        },
        {
          route: '/drawing',
          icon: 'drawing',
          lessonType: 'DRAWING_BOARD',
          title: 'Draw Picture Board',
          subtitle: 'Look & Draw Art',
          color: COLORS.warmAmber,
          shadow: COLORS.warmAmberDark,
          softBg: COLORS.warmAmberSoft,
        },
        {
          route: '/minigames',
          icon: 'minigames',
          lessonType: 'QUIZ_PUZZLE',
          title: pickLang(UI_DICTIONARY.modules.miniGames, activeLang),
          subtitle: 'SM-2 Smart Quiz',
          color: COLORS.featherGreen,
          shadow: COLORS.featherGreenDark,
          softBg: COLORS.featherGreenSoft,
        },
      ],
    },
    {
      id: 'unit-health-music',
      category: 'HEALTH_MUSIC',
      unitBadge: { OM: 'KUTAA 3', AM: 'ክፍል 3', EN: 'UNIT 3' },
      title: {
        OM: 'Fayyaa, Qaama & Muuziqaa',
        AM: 'ጤና፣ የሰውነት ክፍሎች እና ሙዚቃ',
        EN: 'Health, Body & Music',
      },
      bannerColor: COLORS.coralRed,
      bannerShadow: COLORS.coralRedDark,
      modules: [
        {
          route: '/body',
          icon: 'body',
          lessonType: 'BODY_ORGANS',
          title: 'Body Organs',
          subtitle: 'Eye • Heart • Brain',
          color: COLORS.amethyst,
          shadow: COLORS.amethystDark,
          softBg: COLORS.amethystSoft,
        },
        {
          route: '/routine',
          icon: 'routine',
          lessonType: 'HEALTH_ROUTINE',
          title: 'Morning Routine',
          subtitle: 'Wake, Wash & School',
          color: COLORS.featherGreen,
          shadow: COLORS.featherGreenDark,
          softBg: COLORS.featherGreenSoft,
        },
        {
          route: '/music',
          icon: 'music',
          lessonType: 'MUSIC_STAGE',
          title: 'Music & Celebration',
          subtitle: 'Birthday • Sport • Joy',
          color: COLORS.coralRed,
          shadow: COLORS.coralRedDark,
          softBg: COLORS.coralRedSoft,
        },
      ],
    },
    {
      id: 'unit-stem',
      category: 'STEM',
      unitBadge: { OM: 'KUTAA 4', AM: 'ክፍል 4', EN: 'UNIT 4' },
      title: {
        OM: 'Herrega, STEM & Koodii',
        AM: 'ሂሳብ፣ STEM እና ኮዲንግ',
        EN: 'Math, STEM & Coding',
      },
      bannerColor: COLORS.featherGreen,
      bannerShadow: COLORS.featherGreenDark,
      modules: [
        {
          route: '/arithmetic',
          icon: 'arithmetic',
          lessonType: 'ARITHMETIC',
          title: pickLang(UI_DICTIONARY.modules.arithmetic, activeLang),
          subtitle: '1–100 • + - × ÷',
          color: COLORS.featherGreen,
          shadow: COLORS.featherGreenDark,
          softBg: COLORS.featherGreenSoft,
        },
        {
          route: '/scenes',
          icon: 'scenes',
          lessonType: 'SCENE_TAP',
          title: pickLang(UI_DICTIONARY.modules.sceneExplorer, activeLang),
          subtitle: 'Market & Coffee Farm',
          color: COLORS.urjiiGold,
          shadow: COLORS.urjiiGoldDark,
          softBg: COLORS.urjiiGoldSoft,
        },
        {
          route: '/stem',
          icon: 'stem',
          lessonType: 'STEM_SIM',
          title: pickLang(UI_DICTIONARY.modules.stemLabs, activeLang),
          subtitle: 'GERD Hydro & Solar',
          color: COLORS.skyBlue,
          shadow: COLORS.skyBlueDark,
          softBg: COLORS.skyBlueSoft,
        },
        {
          route: '/coding',
          icon: 'coding',
          lessonType: 'BLOCK_CODING',
          title: pickLang(UI_DICTIONARY.modules.blockCoding, activeLang),
          subtitle: 'Trilingual Block IDE',
          color: COLORS.amethyst,
          shadow: COLORS.amethystDark,
          softBg: COLORS.amethystSoft,
        },
      ],
    },
  ];

  const visibleUnits =
    selectedCategory === 'ALL'
      ? units
      : units.filter((u) => u.category === selectedCategory);

  const countDoneForType = (lessonType: LessonType) =>
    lessonCounts[`${activeChild.id}:${lessonType}`] ?? 0;

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      {/* Hero Greeting & Daily Quest Card */}
      <View style={styles.heroCard}>
        <View style={styles.heroTopRow}>
          <UrjiiMascot
            mood="excited"
            size={64}
            speechBubble={`${pickLang(UI_DICTIONARY.welcomeTitle, activeLang)} ${activeChild.displayName}!`}
          />
        </View>

        <View style={styles.heroMetaRow}>
          <Pressable onPress={() => router.replace('/profile')} style={styles.explorerChip}>
            <Text style={styles.explorerEmoji}>
              {MASCOT_EMOJI[activeChild.avatarConfig.mascot] ?? '⭐'}
            </Text>
            <View>
              <Text style={styles.explorerName}>{activeChild.displayName}</Text>
              <Text style={styles.explorerTier}>
                {pickLang(UI_DICTIONARY.tiers[activeChild.ageTier], activeLang)}
              </Text>
            </View>
          </Pressable>

          <View style={styles.questBox}>
            <View style={styles.questHeader}>
              <Text style={styles.questLabel}>Daily Quest</Text>
              <Text style={styles.questCount}>
                {completedToday}/{dailyGoalTarget} ⭐
              </Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${Math.max(12, dailyPct)}%` }]} />
            </View>
          </View>
        </View>

        <TactileButton
          label="▶ Continue: Writing & Letters"
          onPress={() => router.push('/writing')}
          color={COLORS.featherGreen}
          shadowColor={COLORS.featherGreenDark}
          style={{ marginTop: 12, minHeight: 46, paddingVertical: 10 }}
        />
      </View>

      {/* Category Filter Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {(['ALL', 'LANGUAGE', 'GAMES', 'HEALTH_MUSIC', 'STEM'] as const).map((cat) => {
          const active = selectedCategory === cat;
          return (
            <Pressable
              key={cat}
              onPress={() => setSelectedCategory(cat)}
              style={[styles.filterChip, active && styles.filterChipActive]}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>
                {CATEGORY_LABELS[cat][activeLang]}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Organized Learning Units */}
      {visibleUnits.map((unit) => (
        <View key={unit.id} style={styles.unitSection}>
          {/* Unit Banner */}
          <View
            style={[
              styles.unitBanner,
              { backgroundColor: unit.bannerColor, borderBottomColor: unit.bannerShadow },
            ]}
          >
            <View>
              <Text style={styles.unitBadgeText}>{unit.unitBadge[activeLang]}</Text>
              <Text style={styles.unitTitleText}>{unit.title[activeLang]}</Text>
            </View>
            <View style={styles.unitCountPill}>
              <Text style={styles.unitCountText}>{unit.modules.length} Lessons</Text>
            </View>
          </View>

          {/* Structured 2-Column Module Grid */}
          <View style={styles.moduleGrid}>
            {unit.modules.map((mod) => {
              const doneCount = countDoneForType(mod.lessonType);
              return (
                <Pressable
                  key={mod.route}
                  onPress={() => router.push(mod.route)}
                  style={({ pressed }) => [
                    styles.moduleCard,
                    { borderBottomColor: mod.shadow },
                    pressed && { transform: [{ translateY: 2 }], borderBottomWidth: 3 },
                  ]}
                >
                  <View style={styles.cardTopRow}>
                    <View
                      style={[
                        styles.iconBadge,
                        { backgroundColor: mod.color, borderBottomColor: mod.shadow },
                      ]}
                    >
                      <ModuleIcon kind={mod.icon} size={28} />
                    </View>
                    <View
                      style={[
                        styles.statusPill,
                        { backgroundColor: doneCount > 0 ? COLORS.featherGreenSoft : mod.softBg },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          { color: doneCount > 0 ? COLORS.featherGreenDark : COLORS.inkDark },
                        ]}
                      >
                        {doneCount > 0 ? `★ ${doneCount}` : 'Start'}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.moduleTitle} numberOfLines={2}>
                    {mod.title}
                  </Text>
                  <Text style={styles.moduleSubtitle} numberOfLines={1}>
                    {mod.subtitle}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 14,
    paddingBottom: 28,
  },
  heroCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 5,
    padding: 14,
    marginBottom: 14,
  },
  heroTopRow: {
    marginBottom: 10,
  },
  heroMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  explorerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.urjiiGoldSoft,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    borderColor: COLORS.urjiiGold,
  },
  explorerEmoji: {
    fontSize: 22,
  },
  explorerName: {
    fontSize: 13,
    fontWeight: '900',
    color: COLORS.inkDark,
  },
  explorerTier: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.urjiiGoldDark,
  },
  questBox: {
    flex: 1,
    backgroundColor: COLORS.softGray,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADII.md,
  },
  questHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  questLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.inkDark,
  },
  questCount: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.urjiiGoldDark,
  },
  progressTrack: {
    height: 10,
    backgroundColor: COLORS.white,
    borderRadius: RADII.pill,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.borderMuted,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.urjiiGold,
    borderRadius: RADII.pill,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 14,
  },
  filterChip: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 4,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: RADII.pill,
  },
  filterChipActive: {
    backgroundColor: COLORS.skyBlue,
    borderColor: COLORS.skyBlueDark,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.inkMuted,
  },
  filterTextActive: {
    color: COLORS.white,
  },
  unitSection: {
    marginBottom: 18,
  },
  unitBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: RADII.md,
    borderBottomWidth: 5,
    marginBottom: 12,
  },
  unitBadgeText: {
    fontSize: 11,
    fontWeight: '900',
    color: 'rgba(255,255,255,0.88)',
    letterSpacing: 0.8,
  },
  unitTitleText: {
    fontSize: 17,
    fontWeight: '900',
    color: COLORS.white,
    marginTop: 2,
  },
  unitCountPill: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  unitCountText: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.white,
  },
  moduleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  moduleCard: {
    width: '48.5%',
    backgroundColor: COLORS.white,
    borderRadius: RADII.md,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 5,
    padding: 12,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  iconBadge: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 4,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '900',
  },
  moduleTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.inkDark,
    lineHeight: 19,
  },
  moduleSubtitle: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.inkMuted,
    marginTop: 4,
  },
});
