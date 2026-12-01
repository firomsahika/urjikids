import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, SafeAreaView, Platform } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { pickLang, UI_DICTIONARY } from '@urjiikids/shared-types';
import { useAppStore } from '../store/useAppStore';
import { TrilingualPill } from '../components/TrilingualPill';
import { ParentGateModal } from '../components/ParentGateModal';
import { UrjiiMascot } from '../components/UrjiiMascot';
import { TactileButton } from '../components/TactileButton';
import { BottomNavBar } from '../components/BottomNavBar';
import { COLORS } from '../theme/tokens';

export default function RootLayout() {
  const [gateOpen, setGateOpen] = useState(false);
  const profiles = useAppStore((s) => s.profiles);
  const activeChildId = useAppStore((s) => s.activeChildId);
  const activeLang = useAppStore((s) => s.activeLang);
  const isSleepingTime = useAppStore((s) => s.isSleepingTime);
  const setSleepingTime = useAppStore((s) => s.setSleepingTime);

  const activeChild = profiles.find((p) => p.id === activeChildId) ?? profiles[0];

  if (isSleepingTime) {
    return (
      <SafeAreaView style={styles.sleepScreen}>
        <UrjiiMascot mood="sleeping" size={140} />
        <Text style={styles.sleepTitle}>{pickLang(UI_DICTIONARY.restingTitle, activeLang)}</Text>
        <Text style={styles.sleepSubtitle}>{pickLang(UI_DICTIONARY.restingSubtitle, activeLang)}</Text>
        <TactileButton
          label="Parent Override"
          onPress={() => setSleepingTime(false)}
          color={COLORS.amethyst}
          shadowColor={COLORS.amethystDark}
          style={{ marginTop: 24 }}
        />
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.webOuter}>
      <SafeAreaView style={[styles.safe, Platform.OS === 'web' && styles.webPhoneFrame]}>
        <StatusBar style="dark" />
      {/* Persistent Top Gamified HUD */}
      <View style={styles.header}>
        <View style={styles.statsRow}>
          <View style={styles.statBadge}>
            <Text style={styles.statText}>⭐ {activeChild.virtualStars}</Text>
          </View>
          <View style={[styles.statBadge, { backgroundColor: COLORS.coralRedSoft }]}>
            <Text style={[styles.statText, { color: COLORS.coralRedDark }]}>
              🔥 {activeChild.currentStreakDays}
            </Text>
          </View>
        </View>

        <View style={styles.rightControls}>
          <TrilingualPill />
          <Pressable onPress={() => setGateOpen(true)} style={styles.gearBtn}>
            <Text style={{ fontSize: 18 }}>⚙️</Text>
          </Pressable>
        </View>
      </View>

      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COLORS.creamBg },
        }}
      />

      <BottomNavBar />

      <ParentGateModal visible={gateOpen} onClose={() => setGateOpen(false)} />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  webOuter: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? '#F1F5F9' : COLORS.creamBg,
    alignItems: Platform.OS === 'web' ? 'center' : 'stretch',
    justifyContent: 'center',
  },
  webPhoneFrame: {
    width: '100%',
    maxWidth: 460,
    flex: 1,
    backgroundColor: COLORS.creamBg,
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 18,
  },
  safe: {
    flex: 1,
    backgroundColor: COLORS.creamBg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: COLORS.white,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.borderMuted,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statBadge: {
    backgroundColor: COLORS.urjiiGoldSoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  statText: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.inkDark,
  },
  rightControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  gearBtn: {
    padding: 6,
    borderRadius: 12,
    backgroundColor: COLORS.softGray,
  },
  sleepScreen: {
    flex: 1,
    backgroundColor: '#1E1B4B',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  sleepTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.white,
    textAlign: 'center',
    marginTop: 20,
  },
  sleepSubtitle: {
    fontSize: 16,
    color: '#C7D2FE',
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 22,
  },
});

