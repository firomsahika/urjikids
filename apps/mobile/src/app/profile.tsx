import React, { useState } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet, Modal, TextInput } from 'react-native';
import {
  pickLang,
  UI_DICTIONARY,
  type AgeTier,
  type AvatarConfig,
  type LanguageCode,
} from '@urjiikids/shared-types';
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

const MASCOT_CHOICES: Array<{ id: AvatarConfig['mascot']; emoji: string; label: string }> = [
  { id: 'urjii_star', emoji: '⭐', label: 'Urjii' },
  { id: 'lion_cub', emoji: '🦁', label: 'Lion' },
  { id: 'ethiopian_wolf', emoji: '🦊', label: 'Fox' },
  { id: 'gelada_baboon', emoji: '🐒', label: 'Monkey' },
];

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
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTier, setNewTier] = useState<AgeTier>('EXPLORER_4_6');
  const [newMascot, setNewMascot] = useState<AvatarConfig['mascot']>('urjii_star');
  const [newLang, setNewLang] = useState<LanguageCode>('OM');
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const profiles = useAppStore((s) => s.profiles);
  const activeChildId = useAppStore((s) => s.activeChildId);
  const selectProfile = useAppStore((s) => s.selectProfile);
  const addChildProfile = useAppStore((s) => s.addChildProfile);
  const activeLang = useAppStore((s) => s.activeLang);
  const setActiveLang = useAppStore((s) => s.setActiveLang);
  const dailyLimitMins = useAppStore((s) => s.dailyLimitMins);
  const syncOutbox = useAppStore((s) => s.syncOutbox);
  const isSyncing = useAppStore((s) => s.isSyncing);
  const lastSyncedAt = useAppStore((s) => s.lastSyncedAt);
  const syncPendingOutbox = useAppStore((s) => s.syncPendingOutbox);

  const activeChild = profiles.find((p) => p.id === activeChildId) ?? profiles[0];
  const pendingCount = syncOutbox.filter((r) => r.status === 'PENDING').length;

  const handleCreateProfile = () => {
    if (newName.trim().length < 2) return;
    const birthYear = newTier === 'EXPLORER_4_6' ? 2021 : newTier === 'BUILDER_7_9' ? 2018 : 2015;
    addChildProfile({
      displayName: newName.trim(),
      birthYear,
      ageTier: newTier,
      primaryLearningLang: newLang,
      mascot: newMascot,
    });
    setNewName('');
    setCreateOpen(false);
  };

  const handleManualSync = async () => {
    const ok = await syncPendingOutbox();
    setSyncMessage(
      ok
        ? 'All progress synced with server!'
        : 'Saved offline safely — backend API not reachable right now.',
    );
  };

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

      {/* Switch or Add Explorer Profile */}
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>{pickLang(UI_DICTIONARY.chooseProfile, activeLang)}</Text>
        <Pressable onPress={() => setCreateOpen(true)} style={styles.addBtn}>
          <Text style={styles.addBtnText}>＋ Add Child</Text>
        </Pressable>
      </View>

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

      {/* Offline Persistence & Cloud Sync Status */}
      <View style={styles.syncCard}>
        <Text style={styles.syncTitle}>☁️ Progress & Sync Status</Text>
        <Text style={styles.syncSub}>
          Saved locally • {pendingCount} pending sync{lastSyncedAt ? ` • Last: ${new Date(lastSyncedAt).toLocaleTimeString()}` : ''}
        </Text>
        {syncMessage ? <Text style={styles.syncFeedback}>{syncMessage}</Text> : null}
        <TactileButton
          label={isSyncing ? 'Syncing...' : '↻ Sync Progress Now'}
          onPress={handleManualSync}
          color={COLORS.skyBlue}
          shadowColor={COLORS.skyBlueDark}
          style={{ marginTop: 10 }}
        />
      </View>

      {/* Parent & Screen Time Settings */}
      <View style={styles.parentCard}>
        <Text style={styles.parentTitle}>🛡️ Parent Zone & Safety</Text>
        <Text style={styles.parentSub}>Daily Limit: {dailyLimitMins} mins • COPPA Offline Mode</Text>
        <TactileButton
          label="Open Parent Controls"
          onPress={() => setGateOpen(true)}
          color={COLORS.amethyst}
          shadowColor={COLORS.amethystDark}
          style={{ marginTop: 12 }}
        />
      </View>

      {/* Add New Child Modal */}
      <Modal visible={createOpen} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Create Explorer Profile</Text>
            <TextInput
              value={newName}
              onChangeText={setNewName}
              placeholder="Child's Name (e.g. Roba)"
              style={styles.input}
            />

            <Text style={styles.fieldLabel}>Choose Mascot</Text>
            <View style={styles.choiceRow}>
              {MASCOT_CHOICES.map((m) => (
                <Pressable
                  key={m.id}
                  onPress={() => setNewMascot(m.id)}
                  style={[styles.choiceChip, newMascot === m.id && styles.choiceChipActive]}
                >
                  <Text style={{ fontSize: 22 }}>{m.emoji}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.fieldLabel}>Age Group</Text>
            <View style={styles.choiceRow}>
              {([
                { id: 'EXPLORER_4_6', label: '4–6 yrs' },
                { id: 'BUILDER_7_9', label: '7–9 yrs' },
                { id: 'INNOVATOR_10_12', label: '10–12 yrs' },
              ] as const).map((t) => (
                <Pressable
                  key={t.id}
                  onPress={() => setNewTier(t.id)}
                  style={[styles.tierChip, newTier === t.id && styles.tierChipActive]}
                >
                  <Text style={[styles.tierChipText, newTier === t.id && { color: COLORS.white }]}>
                    {t.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.fieldLabel}>Primary Language</Text>
            <View style={styles.choiceRow}>
              {(['OM', 'AM', 'EN'] as LanguageCode[]).map((l) => (
                <Pressable
                  key={l}
                  onPress={() => setNewLang(l)}
                  style={[styles.tierChip, newLang === l && styles.tierChipActive]}
                >
                  <Text style={[styles.tierChipText, newLang === l && { color: COLORS.white }]}>{l}</Text>
                </Pressable>
              ))}
            </View>

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
              <TactileButton
                label="Cancel"
                onPress={() => setCreateOpen(false)}
                color={COLORS.softGray}
                shadowColor={COLORS.borderMuted}
                textColor={COLORS.inkDark}
                style={{ flex: 1 }}
              />
              <TactileButton
                label="Create ✓"
                onPress={handleCreateProfile}
                color={COLORS.featherGreen}
                shadowColor={COLORS.featherGreenDark}
                style={{ flex: 1.4 }}
              />
            </View>
          </View>
        </View>
      </Modal>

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
  gearTag: { backgroundColor: COLORS.softGray, paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADII.pill },
  gearText: { fontSize: 12, fontWeight: '700', color: COLORS.inkDark },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 17, fontWeight: '900', color: COLORS.inkDark, marginBottom: 8 },
  addBtn: { backgroundColor: COLORS.featherGreenSoft, paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADII.pill },
  addBtnText: { fontSize: 12, fontWeight: '900', color: COLORS.featherGreenDark },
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
  profileCardActive: { borderColor: COLORS.skyBlue, backgroundColor: COLORS.skyBlueSoft },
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
  radioActive: { backgroundColor: COLORS.skyBlue, borderColor: COLORS.skyBlueDark },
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
  langBtnActive: { backgroundColor: COLORS.featherGreen, borderColor: COLORS.featherGreenDark },
  langBtnCode: { fontSize: 15, fontWeight: '900', color: COLORS.inkDark },
  langBtnSub: { fontSize: 10, fontWeight: '700', color: COLORS.inkMuted, marginTop: 2 },
  syncCard: {
    backgroundColor: COLORS.skyBlueSoft,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.skyBlue,
    padding: 14,
    marginBottom: 14,
  },
  syncTitle: { fontSize: 15, fontWeight: '900', color: COLORS.inkDark },
  syncSub: { fontSize: 12, fontWeight: '700', color: COLORS.inkMuted, marginTop: 3 },
  syncFeedback: { fontSize: 12, fontWeight: '800', color: COLORS.skyBlueDark, marginTop: 6 },
  parentCard: {
    backgroundColor: COLORS.amethystSoft,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.amethyst,
    padding: 14,
  },
  parentTitle: { fontSize: 16, fontWeight: '900', color: COLORS.inkDark },
  parentSub: { fontSize: 12, fontWeight: '700', color: COLORS.inkMuted, marginTop: 3 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.55)',
    justifyContent: 'center',
    padding: 20,
  },
  modalBox: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    padding: 18,
  },
  modalTitle: { fontSize: 20, fontWeight: '900', color: COLORS.inkDark, marginBottom: 12 },
  input: {
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderRadius: RADII.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
  },
  fieldLabel: { fontSize: 12, fontWeight: '800', color: COLORS.inkMuted, marginBottom: 6 },
  choiceRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  choiceChip: {
    flex: 1,
    backgroundColor: COLORS.softGray,
    borderRadius: RADII.md,
    paddingVertical: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  choiceChipActive: { borderColor: COLORS.urjiiGold, backgroundColor: COLORS.urjiiGoldSoft },
  tierChip: {
    flex: 1,
    backgroundColor: COLORS.softGray,
    borderRadius: RADII.pill,
    paddingVertical: 8,
    alignItems: 'center',
  },
  tierChipActive: { backgroundColor: COLORS.skyBlue },
  tierChipText: { fontSize: 12, fontWeight: '800', color: COLORS.inkDark },
});
