import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../theme/tokens';

export function ConfettiBurst({ visible, stars = 5 }: { visible: boolean; stars?: number }) {
  if (!visible) return null;
  return (
    <View style={styles.banner}>
      <Text style={styles.emojis}>🎉 ⭐ 🎊 🌟 ✨</Text>
      <Text style={styles.text}>+{stars} Urjii Stars!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: COLORS.urjiiGoldSoft,
    borderColor: COLORS.urjiiGoldDark,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 18,
    alignItems: 'center',
    marginVertical: 10,
  },
  emojis: {
    fontSize: 24,
    marginBottom: 4,
  },
  text: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.inkDark,
  },
});

