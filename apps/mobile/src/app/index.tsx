import React from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { pickLang, UI_DICTIONARY } from '@urjiikids/shared-types';
import { useAppStore } from '../store/useAppStore';
import { UrjiiMascot } from '../components/UrjiiMascot';
import { COLORS, RADII } from '../theme/tokens';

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
  const selectProfile = useAppStore((s) => s.selectProfile);
  const activeLang = useAppStore((s) => s.activeLang);

  const activeChild = profiles.find((p) => p.id === activeChildId) ?? profiles[0];

  const learningPath = [
    {
      route: '/tracing' as const,
      emoji: '✍️',
      title: pickLang(UI_DICTIONARY.modules.tracing, activeLang),
      subtitle: 'Qubee • አቡጊዳ • ABC',
      color: COLORS.skyBlue,
      shadow: COLORS.skyBlueDark,
      offset: 0,
    },
    {
      route: '/writing' as const,
      emoji: '📝',
      title: pickLang(UI_DICTIONARY.modules.writingBoard, activeLang),
      subtitle: 'Homework: Letters -> Words -> Sentences',
      color: COLORS.warmAmber,
      shadow: COLORS.warmAmberDark,
      offset: 32,
    },
    {
      route: '/reading' as const,
      emoji: '📖',
      title: pickLang(UI_DICTIONARY.modules.readingAi, activeLang),
      subtitle: 'Letters -> Words -> Sentences AI',
      color: COLORS.coralRed,
      shadow: COLORS.coralRedDark,
      offset: -26,
    },
    {
      route: '/speaking' as const,
      emoji: '🗣️',
      title: pickLang(UI_DICTIONARY.modules.speakingCoach, activeLang),
      subtitle: 'AI Greetings & Dialogue Coach',
      color: COLORS.featherGreen,
      shadow: COLORS.featherGreenDark,
      offset: 28,
    },
    {
      route: '/listening' as const,
      emoji: '🎧',
      title: pickLang(UI_DICTIONARY.modules.listeningLab, activeLang),
      subtitle: 'Listen & Memorize Recall Lab',
      color: COLORS.skyBlue,
      shadow: COLORS.skyBlueDark,
      offset: -24,
    },
    {
      route: '/arithmetic' as const,
      emoji: '🥭',
      title: pickLang(UI_DICTIONARY.modules.arithmetic, activeLang),
      subtitle: '1–100 • + - × ÷',
      color: COLORS.featherGreen,
      shadow: COLORS.featherGreenDark,
      offset: 30,
    },
    {
      route: '/minigames' as const,
      emoji: '🎈',
      title: pickLang(UI_DICTIONARY.modules.miniGames, activeLang),
      subtitle: 'SM-2 Adaptive Quiz',
      color: COLORS.warmAmber,
      shadow: COLORS.warmAmberDark,
      offset: -28,
    },
    {
      route: '/scenes' as const,
      emoji: '🧺',
      title: pickLang(UI_DICTIONARY.modules.sceneExplorer, activeLang),
      subtitle: 'Market & Coffee Farm',
      color: COLORS.urjiiGold,
      shadow: COLORS.urjiiGoldDark,
      offset: 24,
    },
    {
      route: '/stem' as const,
      emoji: '⚡',
      title: pickLang(UI_DICTIONARY.modules.stemLabs, activeLang),
      subtitle: 'GERD Hydro & Coffee Botany',
      color: COLORS.skyBlue,
      shadow: COLORS.skyBlueDark,
      offset: -24,
    },
    {
      route: '/coding' as const,
      emoji: '🧩',
      title: pickLang(UI_DICTIONARY.modules.blockCoding, activeLang),
      subtitle: 'Trilingual Block IDE',
      color: COLORS.amethyst,
      shadow: COLORS.amethystDark,
      offset: 0,
    },
  ];

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      {/* Zero-Text Visual Avatar Selector (PRD 3.1) */}
      <Text style={styles.sectionHeading}>{pickLang(UI_DICTIONARY.chooseProfile, activeLang)}</Text>
      <View style={styles.avatarRow}>
        {profiles.map((child) => {
          const selected = child.id === activeChild.id;
          return (
            <Pressable
              key={child.id}
              onPress={() => selectProfile(child.id)}
              style={[styles.avatarCard, selected && styles.avatarCardActive]}
            >
              <Text style={styles.avatarEmoji}>{MASCOT_EMOJI[child.avatarConfig.mascot] ?? '⭐'}</Text>
              <Text style={styles.avatarName}>{child.displayName}</Text>
              <Text style={styles.tierBadge}>{pickLang(UI_DICTIONARY.tiers[child.ageTier], activeLang)}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* Urjii Mascot Welcome */}
      <View style={styles.mascotBox}>
        <UrjiiMascot
          mood="excited"
          size={82}
          speechBubble={`${pickLang(UI_DICTIONARY.welcomeTitle, activeLang)} ${activeChild.displayName}!`}
        />
      </View>

      {/* Duolingo-Inspired Winding Learning Path */}
      <View style={styles.pathContainer}>
        {learningPath.map((node, idx) => (
          <Pressable
            key={node.route}
            onPress={() => router.push(node.route)}
            style={[styles.nodeWrapper, { transform: [{ translateX: node.offset }] }]}
          >
            <View
              style={[
                styles.nodeCircle,
                { backgroundColor: node.color, borderBottomColor: node.shadow },
              ]}
            >
              <Text style={styles.nodeEmoji}>{node.emoji}</Text>
            </View>
            <View style={styles.nodeLabelCard}>
              <Text style={styles.nodeStep}>LEVEL {idx + 1}</Text>
              <Text style={styles.nodeTitle}>{node.title}</Text>
              <Text style={styles.nodeSub}>{node.subtitle}</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 48,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.inkMuted,
    marginBottom: 10,
  },
  avatarRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  avatarCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADII.md,
    padding: 10,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 5,
  },
  avatarCardActive: {
    borderColor: COLORS.urjiiGoldDark,
    backgroundColor: COLORS.urjiiGoldSoft,
  },
  avatarEmoji: {
    fontSize: 30,
    marginBottom: 4,
  },
  avatarName: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.inkDark,
  },
  tierBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.inkMuted,
    textAlign: 'center',
    marginTop: 2,
  },
  mascotBox: {
    marginBottom: 22,
  },
  pathContainer: {
    alignItems: 'center',
    gap: 20,
  },
  nodeWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    width: '88%',
  },
  nodeCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 7,
  },
  nodeEmoji: {
    fontSize: 34,
  },
  nodeLabelCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADII.md,
    padding: 12,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 4,
  },
  nodeStep: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.inkMuted,
  },
  nodeTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.inkDark,
  },
  nodeSub: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.inkMuted,
    marginTop: 2,
  },
});

