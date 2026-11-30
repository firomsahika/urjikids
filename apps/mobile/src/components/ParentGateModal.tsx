import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TextInput, StyleSheet } from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { pickLang, UI_DICTIONARY } from '@urjiikids/shared-types';
import { COLORS, RADII } from '../theme/tokens';
import { TactileButton } from './TactileButton';

interface ParentGateModalProps {
  visible: boolean;
  onClose: () => void;
}

/**
 * Math-Locked Parental Gate (PRD 3.1):
 * - Randomized arithmetic prompt with 15-second countdown
 * - 60-second lockout on failed attempt
 * - Screen-time controls (20 / 30 / 45 mins) + Sleeping Urjii preview
 */
export function ParentGateModal({ visible, onClose }: ParentGateModalProps) {
  const activeLang = useAppStore((s) => s.activeLang);
  const dailyLimitMins = useAppStore((s) => s.dailyLimitMins);
  const setDailyLimitMins = useAppStore((s) => s.setDailyLimitMins);
  const setSleepingTime = useAppStore((s) => s.setSleepingTime);
  const syncOutbox = useAppStore((s) => s.syncOutbox);

  const [a, setA] = useState(14);
  const [b, setB] = useState(9);
  const [input, setInput] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(15);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    if (!visible) {
      setUnlocked(false);
      setInput('');
      return;
    }
    setA(Math.floor(Math.random() * 12) + 8);
    setB(Math.floor(Math.random() * 9) + 4);
    setSecondsLeft(15);
  }, [visible]);

  useEffect(() => {
    if (!visible || unlocked) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setLockedUntil(Date.now() + 60_000);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [visible, unlocked]);

  const isLocked = lockedUntil !== null && Date.now() < lockedUntil;

  const verify = () => {
    if (isLocked) return;
    if (Number(input.trim()) === a + b) {
      setUnlocked(true);
    } else {
      setLockedUntil(Date.now() + 60_000);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>{pickLang(UI_DICTIONARY.parentGateTitle, activeLang)}</Text>

          {!unlocked ? (
            <>
              <Text style={styles.mathPrompt}>
                Calculate: {a} + {b} = ? ({secondsLeft}s)
              </Text>
              {isLocked ? (
                <Text style={styles.errorText}>Locked for 60 seconds after failed/expired attempt.</Text>
              ) : (
                <>
                  <TextInput
                    value={input}
                    onChangeText={setInput}
                    keyboardType="number-pad"
                    placeholder="Enter answer"
                    style={styles.input}
                  />
                  <TactileButton label="Unlock" onPress={verify} color={COLORS.skyBlue} shadowColor={COLORS.skyBlueDark} />
                </>
              )}
            </>
          ) : (
            <View style={{ gap: 12 }}>
              <Text style={styles.sectionLabel}>Daily Screen-Time Limit: {dailyLimitMins} min</Text>
              <View style={styles.row}>
                {([20, 30, 45] as const).map((m) => (
                  <TactileButton
                    key={m}
                    label={`${m}m`}
                    onPress={() => setDailyLimitMins(m)}
                    color={dailyLimitMins === m ? COLORS.featherGreen : COLORS.softGray}
                    shadowColor={dailyLimitMins === m ? COLORS.featherGreenDark : COLORS.borderMuted}
                    textColor={dailyLimitMins === m ? COLORS.white : COLORS.inkDark}
                    style={{ flex: 1 }}
                  />
                ))}
              </View>

              <Text style={styles.sectionLabel}>Offline Sync Outbox: {syncOutbox.length} queued deltas</Text>
              <TactileButton
                label="Preview Sleeping Urjii Screen"
                onPress={() => {
                  setSleepingTime(true);
                  onClose();
                }}
                color={COLORS.amethyst}
                shadowColor={COLORS.amethystDark}
              />
            </View>
          )}

          <TactileButton
            label="Close"
            onPress={onClose}
            color={COLORS.softGray}
            shadowColor={COLORS.borderMuted}
            textColor={COLORS.inkDark}
            style={{ marginTop: 14 }}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.55)',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    padding: 22,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.inkDark,
    marginBottom: 10,
  },
  mathPrompt: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.inkDark,
    marginBottom: 12,
  },
  input: {
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderRadius: RADII.md,
    padding: 12,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  errorText: {
    color: COLORS.coralRed,
    fontWeight: '700',
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.inkDark,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
});

