import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { COLORS } from '../theme/tokens';

interface UrjiiMascotProps {
  mood?: 'happy' | 'excited' | 'thinking' | 'sleeping';
  size?: number;
  speechBubble?: string;
}

/**
 * Urjii the Guiding Star Explorer — animated SVG star companion.
 */
export function UrjiiMascot({ mood = 'happy', size = 86, speechBubble }: UrjiiMascotProps) {
  const isSleeping = mood === 'sleeping';

  return (
    <View style={styles.row}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size} viewBox="0 0 100 100">
          {/* Outer warm glow */}
          <Circle cx="50" cy="50" r="46" fill={COLORS.urjiiGoldSoft} />
          {/* 5-point Star Body */}
          <Path
            d="M50 8 L61 34 L89 36 L67 55 L74 83 L50 68 L26 83 L33 55 L11 36 L39 34 Z"
            fill={COLORS.urjiiGold}
            stroke={COLORS.urjiiGoldDark}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          {/* Eyes */}
          {isSleeping ? (
            <>
              <Path d="M36 46 Q41 50 46 46" stroke={COLORS.inkDark} strokeWidth="3" fill="none" strokeLinecap="round" />
              <Path d="M54 46 Q59 50 64 46" stroke={COLORS.inkDark} strokeWidth="3" fill="none" strokeLinecap="round" />
            </>
          ) : (
            <>
              <Circle cx="41" cy="46" r="4.2" fill={COLORS.inkDark} />
              <Circle cx="59" cy="46" r="4.2" fill={COLORS.inkDark} />
              <Circle cx="42.5" cy="44.5" r="1.4" fill={COLORS.white} />
              <Circle cx="60.5" cy="44.5" r="1.4" fill={COLORS.white} />
            </>
          )}
          {/* Cheeks */}
          <Circle cx="34" cy="53" r="3.5" fill="#FF8A80" opacity={0.7} />
          <Circle cx="66" cy="53" r="3.5" fill="#FF8A80" opacity={0.7} />
          {/* Mouth */}
          {mood === 'excited' ? (
            <Path d="M42 54 Q50 65 58 54 Z" fill={COLORS.coralRed} stroke={COLORS.inkDark} strokeWidth="2" />
          ) : isSleeping ? (
            <Circle cx="50" cy="56" r="2.5" fill={COLORS.inkDark} />
          ) : (
            <Path d="M43 55 Q50 61 57 55" stroke={COLORS.inkDark} strokeWidth="3" fill="none" strokeLinecap="round" />
          )}
        </Svg>
      </View>

      {speechBubble ? (
        <View style={styles.bubble}>
          <Text style={styles.bubbleText}>{speechBubble}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bubble: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 4,
  },
  bubbleText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.inkDark,
    lineHeight: 20,
  },
});

