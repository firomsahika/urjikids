import React from 'react';
import Svg, { Path, Circle, Rect, G } from 'react-native-svg';
import { COLORS } from '../theme/tokens';

interface NavIconProps {
  active: boolean;
  size?: number;
}

/**
 * Iconic, multi-tone product-level SVG icon for the Home tab.
 */
export function NavHomeIcon({ active, size = 28 }: NavIconProps) {
  const roofColor = active ? COLORS.coralRed : '#94A3B8';
  const bodyFill = active ? COLORS.urjiiGoldSoft : 'transparent';
  const strokeColor = active ? COLORS.inkDark : '#94A3B8';
  const doorFill = active ? COLORS.skyBlue : '#CBD5E1';

  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      {/* House body */}
      <Path
        d="M6 14.5 L16 6 L26 14.5 V25.5 C26 26.9 24.9 28 23.5 28 H8.5 C7.1 28 6 26.9 6 25.5 Z"
        fill={bodyFill}
        stroke={strokeColor}
        strokeWidth={active ? 2.4 : 2.1}
        strokeLinejoin="round"
      />
      {/* Roof */}
      <Path
        d="M3.5 15.2 L16 4.5 L28.5 15.2"
        fill="none"
        stroke={roofColor}
        strokeWidth={3.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Door */}
      <Rect
        x="12.5"
        y="18"
        width="7"
        height="10"
        rx="3.5"
        fill={doorFill}
        stroke={strokeColor}
        strokeWidth={active ? 2 : 1.6}
      />
      {/* Sparkle star on active */}
      {active ? (
        <Path
          d="M24 5 L25 7.5 L27.5 8.5 L25 9.5 L24 12 L23 9.5 L20.5 8.5 L23 7.5 Z"
          fill={COLORS.urjiiGold}
        />
      ) : null}
    </Svg>
  );
}

/**
 * Iconic, multi-tone product-level SVG icon for the Progress / Trophy tab.
 */
export function NavProgressIcon({ active, size = 28 }: NavIconProps) {
  const cupFill = active ? COLORS.urjiiGold : 'transparent';
  const cupStroke = active ? COLORS.urjiiGoldDark : '#94A3B8';
  const baseFill = active ? COLORS.featherGreen : '#CBD5E1';

  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      {/* Trophy handles */}
      <Path
        d="M8 8 H5 C4.2 8 3.5 8.7 3.5 9.5 V12.5 C3.5 14.7 5.3 16.5 7.5 16.5 H8.5"
        fill="none"
        stroke={cupStroke}
        strokeWidth={2.3}
        strokeLinecap="round"
      />
      <Path
        d="M24 8 H27 C27.8 8 28.5 8.7 28.5 9.5 V12.5 C28.5 14.7 26.7 16.5 24.5 16.5 H23.5"
        fill="none"
        stroke={cupStroke}
        strokeWidth={2.3}
        strokeLinecap="round"
      />
      {/* Trophy cup */}
      <Path
        d="M8.5 6 H23.5 V13.5 C23.5 17.9 20.1 21 16 21 C11.9 21 8.5 17.9 8.5 13.5 Z"
        fill={cupFill}
        stroke={active ? COLORS.inkDark : '#94A3B8'}
        strokeWidth={2.3}
        strokeLinejoin="round"
      />
      {/* Stem & pedestal */}
      <Path d="M16 21 V24.5" stroke={active ? COLORS.inkDark : '#94A3B8'} strokeWidth={2.6} />
      <Rect
        x="10"
        y="24.5"
        width="12"
        height="4"
        rx="2"
        fill={baseFill}
        stroke={active ? COLORS.inkDark : '#94A3B8'}
        strokeWidth={active ? 2 : 1.6}
      />
      {/* Star inside cup */}
      <Path
        d="M16 9.2 L17.2 11.7 L19.9 12.1 L17.9 14 L18.4 16.7 L16 15.4 L13.6 16.7 L14.1 14 L12.1 12.1 L14.8 11.7 Z"
        fill={active ? COLORS.white : '#CBD5E1'}
      />
    </Svg>
  );
}

/**
 * Iconic, multi-tone product-level SVG icon for the Profile tab.
 */
export function NavProfileIcon({ active, size = 28 }: NavIconProps) {
  const headFill = active ? COLORS.skyBlueSoft : 'transparent';
  const bodyFill = active ? COLORS.amethyst : 'transparent';
  const strokeColor = active ? COLORS.inkDark : '#94A3B8';

  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      {/* Explorer shoulders */}
      <Path
        d="M5.5 26.5 C5.5 21.8 9.8 18.8 16 18.8 C22.2 18.8 26.5 21.8 26.5 26.5 C26.5 27.3 25.8 28 25 28 H7 C6.2 28 5.5 27.3 5.5 26.5 Z"
        fill={bodyFill}
        stroke={strokeColor}
        strokeWidth={2.3}
        strokeLinejoin="round"
      />
      {/* Head */}
      <Circle
        cx="16"
        cy="11.2"
        r="5.6"
        fill={headFill}
        stroke={strokeColor}
        strokeWidth={2.3}
      />
      {/* Cute smile on active */}
      {active ? (
        <G>
          <Circle cx="14.2" cy="10.7" r="1" fill={COLORS.inkDark} />
          <Circle cx="17.8" cy="10.7" r="1" fill={COLORS.inkDark} />
          <Path d="M14.2 13 Q16 14.6 17.8 13" stroke={COLORS.inkDark} strokeWidth={1.6} fill="none" strokeLinecap="round" />
          {/* Star badge */}
          <Circle cx="24.5" cy="7.5" r="4" fill={COLORS.urjiiGold} stroke={COLORS.white} strokeWidth={1.5} />
        </G>
      ) : null}
    </Svg>
  );
}

export type ModuleIconKind =
  | 'tracing'
  | 'writing'
  | 'reading'
  | 'speaking'
  | 'listening'
  | 'arithmetic'
  | 'minigames'
  | 'scenes'
  | 'stem'
  | 'coding'
  | 'matching'
  | 'colors'
  | 'body'
  | 'drawing'
  | 'routine'
  | 'music';

/**
 * Crisp product-level vector icons for each of the 10 learning modules.
 */
export function ModuleIcon({ kind, size = 32 }: { kind: ModuleIconKind; size?: number }) {
  switch (kind) {
    case 'tracing':
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32">
          <Path d="M6 25 Q12 8 18 17 T26 9" stroke={COLORS.white} strokeWidth={3} strokeDasharray="3 3" fill="none" strokeLinecap="round" />
          <Path d="M18 22 L25 7 L28 10 L21 25 L16.5 26.5 Z" fill={COLORS.urjiiGold} stroke={COLORS.inkDark} strokeWidth={1.8} strokeLinejoin="round" />
        </Svg>
      );
    case 'writing':
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32">
          <Rect x="6" y="5" width="18" height="22" rx="3" fill={COLORS.white} stroke={COLORS.inkDark} strokeWidth={2} />
          <Path d="M10 11 H20 M10 16 H20 M10 21 H16" stroke={COLORS.skyBlue} strokeWidth={2.2} strokeLinecap="round" />
          <Path d="M21 24 L27 12 L29.5 13.5 L23.5 25.5 L20 26.5 Z" fill={COLORS.urjiiGold} stroke={COLORS.inkDark} strokeWidth={1.6} strokeLinejoin="round" />
        </Svg>
      );
    case 'reading':
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32">
          <Path d="M4 8 C9 6 14 7 16 10 C18 7 23 6 28 8 V24 C23 22 18 23 16 26 C14 23 9 22 4 24 Z" fill={COLORS.white} stroke={COLORS.inkDark} strokeWidth={2} strokeLinejoin="round" />
          <Path d="M16 10 V26" stroke={COLORS.inkDark} strokeWidth={2} />
          <Path d="M8 13 H13 M8 17 H12 M19 13 H24 M19 17 H23" stroke={COLORS.coralRed} strokeWidth={2} strokeLinecap="round" />
        </Svg>
      );
    case 'speaking':
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32">
          <Path d="M5 7 H23 C24.7 7 26 8.3 26 10 V19 C26 20.7 24.7 22 23 22 H13 L7 27 V22 H5 C3.3 22 2 20.7 2 19 V10 C2 8.3 3.3 7 5 7 Z" fill={COLORS.white} stroke={COLORS.inkDark} strokeWidth={2} strokeLinejoin="round" />
          <Circle cx="10" cy="14.5" r="1.8" fill={COLORS.featherGreenDark} />
          <Circle cx="15" cy="14.5" r="1.8" fill={COLORS.featherGreenDark} />
          <Circle cx="20" cy="14.5" r="1.8" fill={COLORS.featherGreenDark} />
          <Path d="M28 11 C30 13 30 17 28 19" stroke={COLORS.urjiiGold} strokeWidth={2.5} fill="none" strokeLinecap="round" />
        </Svg>
      );
    case 'listening':
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32">
          <Path d="M6 17 V15 C6 9.5 10.5 5 16 5 C21.5 5 26 9.5 26 15 V17" stroke={COLORS.white} strokeWidth={3} fill="none" strokeLinecap="round" />
          <Rect x="4" y="16" width="6" height="10" rx="3" fill={COLORS.urjiiGold} stroke={COLORS.inkDark} strokeWidth={1.8} />
          <Rect x="22" y="16" width="6" height="10" rx="3" fill={COLORS.urjiiGold} stroke={COLORS.inkDark} strokeWidth={1.8} />
          <Path d="M13 20 Q16 23 19 20" stroke={COLORS.white} strokeWidth={2.2} fill="none" strokeLinecap="round" />
        </Svg>
      );
    case 'arithmetic':
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32">
          <Rect x="5" y="5" width="10" height="10" rx="3" fill={COLORS.white} stroke={COLORS.inkDark} strokeWidth={1.8} />
          <Rect x="17" y="5" width="10" height="10" rx="3" fill={COLORS.urjiiGold} stroke={COLORS.inkDark} strokeWidth={1.8} />
          <Rect x="5" y="17" width="10" height="10" rx="3" fill={COLORS.urjiiGold} stroke={COLORS.inkDark} strokeWidth={1.8} />
          <Rect x="17" y="17" width="10" height="10" rx="3" fill={COLORS.white} stroke={COLORS.inkDark} strokeWidth={1.8} />
          <Path d="M10 8 V12 M8 10 H12 M20 10 H24 M8 20 L12 24 M12 20 L8 24 M20 21 H24 M20 23.5 H24" stroke={COLORS.inkDark} strokeWidth={1.8} strokeLinecap="round" />
        </Svg>
      );
    case 'minigames':
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32">
          <Path d="M16 4 L19.4 11.2 L27.3 12.3 L21.6 17.8 L23 25.7 L16 22 L9 25.7 L10.4 17.8 L4.7 12.3 L12.6 11.2 Z" fill={COLORS.urjiiGold} stroke={COLORS.inkDark} strokeWidth={2} strokeLinejoin="round" />
        </Svg>
      );
    case 'scenes':
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32">
          <Circle cx="16" cy="16" r="11" fill={COLORS.white} stroke={COLORS.inkDark} strokeWidth={2} />
          <Path d="M7 19 L13 13 L18 18 L22 14 L25 19" fill={COLORS.featherGreen} stroke={COLORS.inkDark} strokeWidth={1.8} strokeLinejoin="round" />
          <Circle cx="12" cy="11" r="2.2" fill={COLORS.warmAmber} />
        </Svg>
      );
    case 'stem':
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32">
          <Circle cx="16" cy="16" r="5" fill={COLORS.urjiiGold} stroke={COLORS.inkDark} strokeWidth={2} />
          <Path d="M16 4 V8 M16 24 V28 M4 16 H8 M24 16 H28 M7.5 7.5 L10.3 10.3 M21.7 21.7 L24.5 24.5 M24.5 7.5 L21.7 10.3 M10.3 21.7 L7.5 24.5" stroke={COLORS.white} strokeWidth={2.4} strokeLinecap="round" />
        </Svg>
      );
    case 'coding':
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32">
          <Rect x="5" y="6" width="22" height="8" rx="3" fill={COLORS.white} stroke={COLORS.inkDark} strokeWidth={1.8} />
          <Rect x="8" y="18" width="19" height="8" rx="3" fill={COLORS.urjiiGold} stroke={COLORS.inkDark} strokeWidth={1.8} />
          <Circle cx="10" cy="10" r="1.5" fill={COLORS.amethystDark} />
          <Circle cx="13" cy="22" r="1.5" fill={COLORS.inkDark} />
        </Svg>
      );
    case 'matching':
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32">
          <Circle cx="8" cy="10" r="4" fill={COLORS.urjiiGold} stroke={COLORS.inkDark} strokeWidth={1.8} />
          <Circle cx="8" cy="22" r="4" fill={COLORS.white} stroke={COLORS.inkDark} strokeWidth={1.8} />
          <Circle cx="24" cy="10" r="4" fill={COLORS.white} stroke={COLORS.inkDark} strokeWidth={1.8} />
          <Circle cx="24" cy="22" r="4" fill={COLORS.urjiiGold} stroke={COLORS.inkDark} strokeWidth={1.8} />
          <Path d="M12 10 L20 22 M12 22 L20 10" stroke={COLORS.white} strokeWidth={2.5} strokeLinecap="round" />
        </Svg>
      );
    case 'colors':
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32">
          <Circle cx="16" cy="16" r="11" fill={COLORS.white} stroke={COLORS.inkDark} strokeWidth={2} />
          <Circle cx="12" cy="12" r="3" fill={COLORS.coralRed} />
          <Circle cx="20" cy="12" r="3" fill={COLORS.skyBlue} />
          <Circle cx="12" cy="20" r="3" fill={COLORS.urjiiGold} />
          <Circle cx="20" cy="20" r="3" fill={COLORS.featherGreen} />
        </Svg>
      );
    case 'body':
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32">
          <Path
            d="M16 26 C16 26 6 19.5 6 12.5 C6 9 8.8 6.5 12 6.5 C14 6.5 15.3 7.5 16 9 C16.7 7.5 18 6.5 20 6.5 C23.2 6.5 26 9 26 12.5 C26 19.5 16 26 16 26 Z"
            fill={COLORS.white}
            stroke={COLORS.inkDark}
            strokeWidth={2}
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'drawing':
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32">
          <Path d="M6 24 L20 8 L25 13 L11 27 L5 28 Z" fill={COLORS.urjiiGold} stroke={COLORS.inkDark} strokeWidth={1.8} strokeLinejoin="round" />
          <Path d="M17 11 L22 16" stroke={COLORS.coralRed} strokeWidth={2.4} />
        </Svg>
      );
    case 'routine':
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32">
          <Circle cx="16" cy="16" r="7" fill={COLORS.urjiiGold} stroke={COLORS.inkDark} strokeWidth={1.8} />
          <Path d="M16 4 V7 M16 25 V28 M4 16 H7 M25 16 H28" stroke={COLORS.white} strokeWidth={2.5} strokeLinecap="round" />
        </Svg>
      );
    case 'music':
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32">
          <Path d="M12 22 V8 L25 5 V19" stroke={COLORS.white} strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Circle cx="9.5" cy="23" r="3.5" fill={COLORS.urjiiGold} stroke={COLORS.inkDark} strokeWidth={1.8} />
          <Circle cx="22.5" cy="20" r="3.5" fill={COLORS.urjiiGold} stroke={COLORS.inkDark} strokeWidth={1.8} />
        </Svg>
      );
  }
}

