import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import type { LanguageCode } from '@urjiikids/shared-types';
import { useAppStore } from '../store/useAppStore';
import { NavHomeIcon, NavProgressIcon, NavProfileIcon } from './PremiumIcons';
import { COLORS, RADII } from '../theme/tokens';

const TAB_LABELS: Record<'home' | 'progress' | 'profile', Record<LanguageCode, string>> = {
  home: { OM: 'Mana', AM: 'መነሻ', EN: 'Home' },
  progress: { OM: 'Guddina', AM: 'እድገት', EN: 'Progress' },
  profile: { OM: 'Eenyummaa', AM: 'መገለጫ', EN: 'Profile' },
};

const MAIN_TABS = [
  { key: 'home' as const, route: '/' as const, activeBg: COLORS.skyBlueSoft, activeColor: COLORS.skyBlueDark },
  { key: 'progress' as const, route: '/progress' as const, activeBg: COLORS.featherGreenSoft, activeColor: COLORS.featherGreenDark },
  { key: 'profile' as const, route: '/profile' as const, activeBg: COLORS.amethystSoft, activeColor: COLORS.amethystDark },
];

export function BottomNavBar() {
  const pathname = usePathname();
  const router = useRouter();
  const activeLang = useAppStore((s) => s.activeLang);

  // Always render BottomNavBar on every page so kids can jump Home, Progress, or Profile anytime.
  const isHomeFamily = pathname !== '/progress' && pathname !== '/profile';

  return (
    <View style={styles.wrapper}>
      <View style={styles.bar}>
        {MAIN_TABS.map((tab) => {
          const active = tab.key === 'home' ? isHomeFamily : pathname === tab.route;
          return (
            <Pressable
              key={tab.key}
              onPress={() => {
                if (!active) router.replace(tab.route);
              }}
              style={({ pressed }) => [
                styles.tabBtn,
                active && { backgroundColor: tab.activeBg },
                pressed && { transform: [{ scale: 0.96 }] },
              ]}
            >
              <View style={styles.iconWrap}>
                {tab.key === 'home' ? (
                  <NavHomeIcon active={active} size={28} />
                ) : tab.key === 'progress' ? (
                  <NavProgressIcon active={active} size={28} />
                ) : (
                  <NavProfileIcon active={active} size={28} />
                )}
              </View>
              <Text style={[styles.label, active && { color: tab.activeColor, fontWeight: '900' }]}>
                {TAB_LABELS[tab.key][activeLang]}
              </Text>
              {active ? <View style={[styles.activeDot, { backgroundColor: tab.activeColor }]} /> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: COLORS.white,
    borderTopWidth: 2,
    borderTopColor: COLORS.borderMuted,
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 10,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    gap: 8,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    paddingHorizontal: 8,
    borderRadius: RADII.md,
    position: 'relative',
  },
  iconWrap: {
    marginBottom: 2,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.inkMuted,
  },
  activeDot: {
    width: 18,
    height: 3.5,
    borderRadius: 999,
    marginTop: 3,
  },
});

