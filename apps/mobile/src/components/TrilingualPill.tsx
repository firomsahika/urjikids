import React from 'react';
import { View, Pressable, Text, StyleSheet } from 'react-native';
import type { LanguageCode } from '@urjiikids/shared-types';
import { useAppStore } from '../store/useAppStore';
import { COLORS, RADII } from '../theme/tokens';

const LANG_OPTIONS: Array<{ code: LanguageCode; label: string }> = [
  { code: 'OM', label: 'OM' },
  { code: 'AM', label: 'አማ' },
  { code: 'EN', label: 'EN' },
];

/**
 * Persistent Trilingual Control Pill [OM | አማ | EN] (PRD 3.5).
 * Instantly switches UI script & prompts without reloading state.
 */
export function TrilingualPill() {
  const activeLang = useAppStore((s) => s.activeLang);
  const setActiveLang = useAppStore((s) => s.setActiveLang);

  return (
    <View style={styles.container}>
      {LANG_OPTIONS.map((opt) => {
        const active = activeLang === opt.code;
        return (
          <Pressable
            key={opt.code}
            onPress={() => setActiveLang(opt.code)}
            style={[styles.pill, active && styles.pillActive]}
          >
            <Text style={[styles.text, active && styles.textActive]}>{opt.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: COLORS.softGray,
    borderRadius: RADII.pill,
    padding: 3,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  pillActive: {
    backgroundColor: COLORS.skyBlue,
  },
  text: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.inkMuted,
  },
  textActive: {
    color: COLORS.white,
  },
});

