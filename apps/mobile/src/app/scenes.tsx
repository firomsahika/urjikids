import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SCENE_ENVIRONMENTS, type SceneHotspot } from '@urjiikids/curriculum-builder';
import { pickLang, UI_DICTIONARY } from '@urjiikids/shared-types';
import { useAppStore } from '../store/useAppStore';
import { TactileButton } from '../components/TactileButton';
import { COLORS, RADII } from '../theme/tokens';

/**
 * Module 4: True Trilingual Bridge & Scene Explorer (PRD 3.5)
 */
export default function ScenesScreen() {
  const router = useRouter();
  const activeLang = useAppStore((s) => s.activeLang);
  const recordAttempt = useAppStore((s) => s.recordAttempt);

  const [sceneIdx, setSceneIdx] = useState(0);
  const [selectedHotspot, setSelectedHotspot] = useState<SceneHotspot | null>(null);

  const scene = SCENE_ENVIRONMENTS[sceneIdx % SCENE_ENVIRONMENTS.length];

  const handleTapHotspot = (hs: SceneHotspot) => {
    setSelectedHotspot(hs);
    recordAttempt({
      conceptKey: `scene_${scene.slug}_${hs.objectKey}`,
      lessonType: 'SCENE_TAP',
      isCorrect: true,
      score: 1.0,
      starsEarned: 2,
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

      <Text style={styles.title}>{pickLang(UI_DICTIONARY.modules.sceneExplorer, activeLang)}</Text>
      <Text style={styles.sceneName}>{pickLang(scene.title, activeLang)}</Text>

      {/* Interactive Vector Scene Canvas */}
      <View style={[styles.sceneCanvas, { backgroundColor: scene.bgGradient[0] }]}>
        {scene.hotspots.map((hs) => (
          <Pressable
            key={hs.objectKey}
            onPress={() => handleTapHotspot(hs)}
            style={[styles.hotspot, { left: `${hs.xPct}%`, top: `${hs.yPct}%` }]}
          >
            <Text style={styles.hotspotEmoji}>{hs.emoji}</Text>
          </Pressable>
        ))}
      </View>

      {/* Trilingual 3-Way Bridge Card */}
      {selectedHotspot ? (
        <View style={styles.bridgeCard}>
          <Text style={styles.bridgeEmoji}>{selectedHotspot.emoji}</Text>
          <View style={styles.langRow}>
            <Text style={styles.langTag}>OM</Text>
            <Text style={styles.langWord}>{selectedHotspot.labels.om}</Text>
            <Text style={styles.phonetic}>({selectedHotspot.phonetics.om})</Text>
          </View>
          <View style={styles.langRow}>
            <Text style={[styles.langTag, { backgroundColor: COLORS.featherGreenSoft }]}>አማ</Text>
            <Text style={styles.langWord}>{selectedHotspot.labels.am}</Text>
            <Text style={styles.phonetic}>({selectedHotspot.phonetics.am})</Text>
          </View>
          <View style={styles.langRow}>
            <Text style={[styles.langTag, { backgroundColor: COLORS.urjiiGoldSoft }]}>EN</Text>
            <Text style={styles.langWord}>{selectedHotspot.labels.en}</Text>
            <Text style={styles.phonetic}>({selectedHotspot.phonetics.en})</Text>
          </View>
        </View>
      ) : (
        <Text style={styles.hint}>Tap any object in the scene to hear & see all 3 languages!</Text>
      )}

      <TactileButton
        label="Switch Scene →"
        onPress={() => {
          setSceneIdx((i) => i + 1);
          setSelectedHotspot(null);
        }}
        color={COLORS.urjiiGold}
        shadowColor={COLORS.urjiiGoldDark}
        textColor={COLORS.inkDark}
        style={{ marginTop: 16 }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '900', color: COLORS.inkDark },
  sceneName: { fontSize: 17, fontWeight: '800', color: COLORS.skyBlueDark, marginBottom: 12 },
  sceneCanvas: {
    height: 250,
    borderRadius: RADII.lg,
    borderWidth: 3,
    borderColor: COLORS.urjiiGoldDark,
    position: 'relative',
    overflow: 'hidden',
  },
  hotspot: {
    position: 'absolute',
    backgroundColor: COLORS.white,
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: COLORS.urjiiGold,
  },
  hotspotEmoji: { fontSize: 32 },
  hint: { textAlign: 'center', fontSize: 15, fontWeight: '700', color: COLORS.inkMuted, marginTop: 16 },
  bridgeCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 5,
    padding: 16,
    marginTop: 16,
    gap: 8,
  },
  bridgeEmoji: { fontSize: 36, textAlign: 'center', marginBottom: 4 },
  langRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  langTag: {
    backgroundColor: COLORS.skyBlueSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    fontWeight: '900',
    fontSize: 12,
  },
  langWord: { fontSize: 17, fontWeight: '900', color: COLORS.inkDark },
  phonetic: { fontSize: 13, fontWeight: '600', color: COLORS.inkMuted },
});

