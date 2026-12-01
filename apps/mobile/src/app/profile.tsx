import React, { useState } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import { pickLang, UI_DICTIONARY, type LanguageCode } from '@urjiikids/shared-types';
import { useAppStore } from '../store/useAppStore';
import { TactileButton } from '../components/TactileButton';
import { ParentGateModal } from '../components/ParentGateModal';
import { COLORS, RADII } from '../theme/tokens';

const MASCOT_EMOJI: Record<string, string> = {
  urjii_star: '⭐',
  lion_cub: '🦁',
  ethiopian_wolf: '🦊',
  gelada_baboon: '🐒',
};

const COMPANION_LABELS: Record<string, string> = {
  nyala_calf: '🦌 Mountain Nyala',
  hornbill: '🐦 Silvery Hornbill',
  walia_ibex: '🐐 Walia Ibex',
};

const OUTFIT_LABELS: Record<string, string> = {
  oromo_aadaa: '🎨 Oromo Aadaa',
  habesha_kemis: '🧵 Habesha Kemis',
  star_explorer: '🚀 Star Explorer',
};

export default function ProfileScreen() {
  const [gateOpen, setGateOpen] = useState(false);
  const profiles = useAppStore((s) => s.profiles);
  const activeChildId = useAppStore((s) => s.activeChildId);
  const selectProfile = useAppStore((s) => s.selectProfile);
  const activeLang = useAppStore((s) => s.activeLang);
  const setActiveLang = useAppStore((s) => s.setActiveLang);
  const dailyLimitMins = useAppStore((s) => s.dailyLimitMins);

  const activeChild = profiles.find((p) => p.id === activeChildId) ?? profiles[0];

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      {/* Active Child Hero Card */}
      <View style={styles.heroCard}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarLarge}>{MASCOT_EMOJI[activeChild.avatarConfig.mascot] ?? '⭐'}</Text>
        </View>
        <Text style={styles.childName}>{activeChild.displayName}</Text>
        <View style={styles.tierPill}>
          <Text style={styles.tierPillText}>
            {pickLang(UI_DICTIONARY.tiers[activeChild.ageTier], activeLang)}
          </Text>
        </View>

        <View style={styles.gearRow}>
          <View style={styles.gearTag}>
            <Text style={styles.gearText}>
              {OUTFIT_LABELS[activeChild.avatarConfig.outfit] ?? activeChild.avatarConfig.outfit}
            </Text>
          </View>
          <View style={styles.gearTag}>
            <Text style={styles.gearText}>
              {COMPANION_LABELS[activeChild.avatarConfig.companion] ?? activeChild.avatarConfig.companion}
            </Text>
          </View>
        </View>
      </View>

      {/* Switch Explorer Profile */}
      <Text style={styles.sectionTitle}>{pickLang(UI_DICTIONARY.chooseProfile, activeLang)}</Text>
      <View style={styles.profileList}>
        {profiles.map((child) => {
          const selected = child.id === activeChild.id;
          return (
            <Pressable
              key={child.id}
              onPress={() => selectProfile(child.id)}
              style={[styles.profileCard, selected && styles.profileCardActive]}
            >
              <Text style={styles.profileEmoji}>{MASCOT_EMOJI[child.avatarConfig.mascot] ?? '⭐'}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.profileName}>{child.displayName}</Text>
                <Text style={styles.profileMeta}>
                  {pickLang(UI_DICTIONARY.tiers[child.ageTier], activeLang)} • ⭐ {child.virtualStars}
                </Text>
              </View>
              <View style={[styles.radio, selected && styles.radioActive]}>
                {selected ? <Text style={styles.radioCheck}>✓</Text> : null}
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Preferred Learning Language */}
      <Text style={styles.sectionTitle}>Learning Language</Text>
      <View style={styles.langRow}>
        {(['OM', 'AM', 'EN'] as LanguageCode[]).map((code) => {
          const active = activeLang === code;
          const label = code === 'OM' ? 'Afaan Oromoo' : code === 'AM' ? 'አማርኛ' : 'English';
          return (
            <Pressable
              key={code}
              onPress={() => setActiveLang(code)}
              style={[styles.langBtn, active && styles.langBtnActive]}
            >
              <Text style={[styles.langBtnCode, active && { color: COLORS.white }]}>{code}</Text>
              <Text style={[styles.langBtnSub, active && { color: COLORS.white }]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* Parent & Screen Time Settings */}
      <View style={styles.parentCard}>
        <View>
          <Text style={styles.parentTitle}>🛡️ Parent Zone & Safety</Text>
          <Text style={styles.parentSub}>Daily Limit: {dailyLimitMins} mins • COPPA Offline Mode</Text>
        </View>
        <TactileButton
          label="Open Parent Controls"
          onPress={() => setGateOpen(true)}
          color={COLORS.amethyst}
          shadowColor={COLORS.amethystDark}
          style={{ marginTop: 12 }}
        />
      </View>

      <ParentGateModal visible={gateOpen} onClose={() => setGateOpen(false)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 14, paddingBottom: 32 },
  heroCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 5,
    padding: 18,
    alignItems: 'center',
    marginBottom: 18,
  },
  avatarCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: COLORS.urjiiGoldSoft,
    borderWidth: 3,
    borderColor: COLORS.urjiiGold,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  avatarLarge: { fontSize: 44 },
  childName: { fontSize: 22, fontWeight: '900', color: COLORS.inkDark },
  tierPill: {
    backgroundColor: COLORS.skyBlueSoft,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    marginTop: 6,
  },
  tierPillText: { fontSize: 12, fontWeight: '800', color: COLORS.skyBlueDark },
  gearRow: { flexDirection: 'row', gap: 8, marginTop: 12, flexWrap: 'wrap', justifyContent: 'center' },
  gearTag: {
    backgroundColor: COLORS.softGray,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
  gearText: { fontSize: 12, fontWeight: '700', color: COLORS.inkDark },
  sectionTitle: { fontSize: 17, fontWeight: '900', color: COLORS.inkDark, marginBottom: 10 },
  profileList: { gap: 10, marginBottom: 18 },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.white,
    borderRadius: RADII.md,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 4,
    padding: 12,
  },
  profileCardActive: {
    borderColor: COLORS.skyBlue,
    backgroundColor: COLORS.skyBlueSoft,
  },
  profileEmoji: { fontSize: 30 },
  profileName: { fontSize: 16, fontWeight: '900', color: COLORS.inkDark },
  profileMeta: { fontSize: 12, fontWeight: '700', color: COLORS.inkMuted, marginTop: 2 },
  radio: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
  },
  radioActive: {
    backgroundColor: COLORS.skyBlue,
    borderColor: COLORS.skyBlueDark,
  },
  radioCheck: { color: COLORS.white, fontSize: 14, fontWeight: '900' },
  langRow: { flexDirection: 'row', gap: 8, marginBottom: 18 },
  langBtn: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADII.md,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 4,
    paddingVertical: 10,
    alignItems: 'center',
  },
  langBtnActive: {
    backgroundColor: COLORS.featherGreen,
    borderColor: COLORS.featherGreenDark,
  },
  langBtnCode: { fontSize: 15, fontWeight: '900', color: COLORS.inkDark },
  langBtnSub: { fontSize: 10, fontWeight: '700', color: COLORS.inkMuted, marginTop: 2 },
  parentCard: {
    backgroundColor: COLORS.amethystSoft,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.amethyst,
    padding: 14,
  },
  parentTitle: { fontSize: 16, fontWeight: '900', color: COLORS.inkDark },
  parentSub: { fontSize: 12, fontWeight: '700', color: COLORS.inkMuted, marginTop: 3 },
});

