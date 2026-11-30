import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, type ViewStyle, type StyleProp } from 'react-native';
import { COLORS, RADII } from '../theme/tokens';

interface TactileButtonProps {
  label: string;
  onPress: () => void;
  color?: string;
  shadowColor?: string;
  textColor?: string;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  icon?: string;
}

/**
 * Duolingo-style 3D chunky tactile button with bottom lip that depresses on press.
 */
export function TactileButton({
  label,
  onPress,
  color = COLORS.featherGreen,
  shadowColor = COLORS.featherGreenDark,
  textColor = COLORS.white,
  style,
  disabled = false,
  icon,
}: TactileButtonProps) {
  const [pressed, setPressed] = useState(false);

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={[
        styles.base,
        {
          backgroundColor: disabled ? COLORS.borderMuted : color,
          borderBottomColor: disabled ? '#CBD5E1' : shadowColor,
          borderBottomWidth: pressed ? 2 : 6,
          transform: [{ translateY: pressed ? 4 : 0 }],
        },
        style,
      ]}
    >
      <Text style={[styles.label, { color: disabled ? COLORS.inkMuted : textColor }]}>
        {icon ? `${icon}  ${label}` : label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: RADII.md,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 54,
  },
  label: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});

