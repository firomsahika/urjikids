import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { pickLang, UI_DICTIONARY } from '@urjiikids/shared-types';
import { useAppStore } from '../store/useAppStore';
import { TactileButton } from '../components/TactileButton';
import { ConfettiBurst } from '../components/ConfettiBurst';
import { COLORS, RADII } from '../theme/tokens';

/**
 * Module 6: Contextual Ethiopian STEM Labs (PRD 3.7)
 * Lab 1: Grand Ethiopian Renaissance Dam (GERD) Hydroelectricity Physics Simulation
 */
export default function StemLabScreen() {
  const router = useRouter();
  const activeLang = useAppStore((s) => s.activeLang);
  const recordAttempt = useAppStore((s) => s.recordAttempt);

  const [waterFlowPct, setWaterFlowPct] = useState(40);
  const [solarAnglePct, setSolarAnglePct] = useState(60);
  const [gridLit, setGridLit] = useState(false);

  const turbineRpm = Math.round(waterFlowPct * 18);
  const totalMw = Math.round(waterFlowPct * 42 + solarAnglePct * 8);

  const testGrid = () => {
    const success = totalMw >= 2800;
    setGridLit(success);
    recordAttempt({
      conceptKey: 'stem_gerd_hydro',
      lessonType: 'STEM_SIM',
      isCorrect: success,
      score: success ? 1.0 : 0.4,
      starsEarned: success ? 5 : 0,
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

      <Text style={styles.title}>{pickLang(UI_DICTIONARY.modules.stemLabs, activeLang)}</Text>
      <Text style={styles.sub}>GERD Hydroelectricity & Solar Grid Lab (Target: 2,800+ MW)</Text>

      <View style={styles.labCard}>
        <Text style={styles.emoji}>{gridLit ? '🏙️✨⚡' : '🌊⚙️☀️'}</Text>
        <Text style={styles.metric}>Turbine Speed: {turbineRpm} RPM</Text>
        <Text style={styles.metric}>Grid Output: {totalMw} MW</Text>

        <Text style={styles.controlLabel}>Blue Nile Water Flow: {waterFlowPct}%</Text>
        <View style={styles.btnRow}>
          <TactileButton
            label="-15%"
            onPress={() => setWaterFlowPct((v) => Math.max(10, v - 15))}
            color={COLORS.skyBlue}
            shadowColor={COLORS.skyBlueDark}
            style={{ flex: 1 }}
          />
          <TactileButton
            label="+15%"
            onPress={() => setWaterFlowPct((v) => Math.min(100, v + 15))}
            color={COLORS.skyBlue}
            shadowColor={COLORS.skyBlueDark}
            style={{ flex: 1 }}
          />
        </View>

        <Text style={styles.controlLabel}>Solar Panel Tilt: {solarAnglePct}%</Text>
        <View style={styles.btnRow}>
          <TactileButton
            label="-15%"
            onPress={() => setSolarAnglePct((v) => Math.max(10, v - 15))}
            color={COLORS.urjiiGold}
            shadowColor={COLORS.urjiiGoldDark}
            textColor={COLORS.inkDark}
            style={{ flex: 1 }}
          />
          <TactileButton
            label="+15%"
            onPress={() => setSolarAnglePct((v) => Math.min(100, v + 15))}
            color={COLORS.urjiiGold}
            shadowColor={COLORS.urjiiGoldDark}
            textColor={COLORS.inkDark}
            style={{ flex: 1 }}
          />
        </View>
      </View>

      <ConfettiBurst visible={gridLit} stars={5} />

      <TactileButton
        icon="⚡"
        label="Power the City Grid!"
        onPress={testGrid}
        color={COLORS.featherGreen}
        shadowColor={COLORS.featherGreenDark}
        style={{ marginTop: 16 }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '900', color: COLORS.inkDark },
  sub: { fontSize: 14, fontWeight: '700', color: COLORS.skyBlueDark, marginBottom: 14 },
  labCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 6,
    padding: 18,
    gap: 10,
  },
  emoji: { fontSize: 40, textAlign: 'center' },
  metric: { fontSize: 18, fontWeight: '900', color: COLORS.inkDark, textAlign: 'center' },
  controlLabel: { fontSize: 15, fontWeight: '800', color: COLORS.inkMuted, marginTop: 6 },
  btnRow: { flexDirection: 'row', gap: 10 },
});

