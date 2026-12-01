import React, { useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  PanResponder,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  type LayoutChangeEvent,
} from 'react-native';
import Svg, { Path, Circle, Rect, Polygon } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { pickLang, type LanguageCode, type TrilingualText } from '@urjiikids/shared-types';
import { useAppStore } from '../store/useAppStore';
import { TactileButton } from '../components/TactileButton';
import { ConfettiBurst } from '../components/ConfettiBurst';
import { playSuccessChime } from '../utils/soundPlayer';
import { COLORS, RADII } from '../theme/tokens';

interface Point {
  x: number;
  y: number;
}

interface DrawStroke {
  points: Point[];
  color: string;
  width: number;
}

interface DrawPrompt {
  id: string;
  title: TrilingualText;
  emoji: string;
}

const PROMPTS: DrawPrompt[] = [
  { id: 'sun', title: { om: 'Biiftuu (Sun)', am: 'ፀሐይ (Sun)', en: 'Draw a Bright Sun' }, emoji: '☀️' },
  { id: 'house', title: { om: 'Mana (House)', am: 'ቤት (House)', en: 'Draw a Cozy House' }, emoji: '🏠' },
  { id: 'tree', title: { om: 'Muka (Tree)', am: 'ዛፍ (Tree)', en: 'Draw a Green Tree' }, emoji: '🌳' },
  { id: 'star', title: { om: 'Urjii (Star)', am: 'ኮከብ (Star)', en: 'Draw a Shining Star' }, emoji: '⭐' },
];

const PALETTE = ['#1F2937', '#EF4444', '#F59E0B', '#22C55E', '#3B82F6', '#8B5CF6', '#EC4899', '#92400E'];
const VIEW_W = 340;
const VIEW_H = 240;

function toSmoothPath(points: Point[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) {
    return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)} L ${(points[0].x + 0.1).toFixed(1)} ${(points[0].y + 0.1).toFixed(1)}`;
  }
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const mx = (points[i].x + points[i + 1].x) / 2;
    const my = (points[i].y + points[i + 1].y) / 2;
    d += ` Q ${points[i].x.toFixed(1)} ${points[i].y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

function PromptIllustration({ id, ghost = false }: { id: string; ghost?: boolean }) {
  const opacity = ghost ? 0.22 : 1;
  if (id === 'sun') {
    return (
      <Svg width={ghost ? 200 : 88} height={ghost ? 170 : 88} viewBox="0 0 120 120" opacity={opacity}>
        <Circle cx="60" cy="60" r="24" fill={ghost ? 'none' : COLORS.urjiiGold} stroke={ghost ? '#94A3B8' : COLORS.warmAmberDark} strokeWidth="4" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          return (
            <Path
              key={deg}
              d={`M ${60 + Math.cos(rad) * 32} ${60 + Math.sin(rad) * 32} L ${60 + Math.cos(rad) * 46} ${60 + Math.sin(rad) * 46}`}
              stroke={ghost ? '#94A3B8' : COLORS.warmAmber}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          );
        })}
      </Svg>
    );
  }
  if (id === 'house') {
    return (
      <Svg width={ghost ? 200 : 88} height={ghost ? 170 : 88} viewBox="0 0 120 120" opacity={opacity}>
        <Polygon points="60,18 20,56 100,56" fill={ghost ? 'none' : COLORS.coralRed} stroke={ghost ? '#94A3B8' : COLORS.inkDark} strokeWidth="4" strokeLinejoin="round" />
        <Rect x="28" y="56" width="64" height="46" rx="4" fill={ghost ? 'none' : COLORS.urjiiGoldSoft} stroke={ghost ? '#94A3B8' : COLORS.inkDark} strokeWidth="4" />
        <Rect x="50" y="74" width="20" height="28" rx="3" fill={ghost ? 'none' : COLORS.skyBlue} stroke={ghost ? '#94A3B8' : COLORS.inkDark} strokeWidth="3.5" />
      </Svg>
    );
  }
  if (id === 'tree') {
    return (
      <Svg width={ghost ? 200 : 88} height={ghost ? 170 : 88} viewBox="0 0 120 120" opacity={opacity}>
        <Rect x="50" y="64" width="20" height="42" rx="4" fill={ghost ? 'none' : '#92400E'} stroke={ghost ? '#94A3B8' : COLORS.inkDark} strokeWidth="3.5" />
        <Circle cx="60" cy="46" r="28" fill={ghost ? 'none' : COLORS.featherGreen} stroke={ghost ? '#94A3B8' : COLORS.featherGreenDark} strokeWidth="4" />
      </Svg>
    );
  }
  return (
    <Svg width={ghost ? 200 : 88} height={ghost ? 170 : 88} viewBox="0 0 120 120" opacity={opacity}>
      <Path
        d="M60 14 L72 42 L102 44 L79 64 L86 94 L60 78 L34 94 L41 64 L18 44 L48 42 Z"
        fill={ghost ? 'none' : COLORS.urjiiGold}
        stroke={ghost ? '#94A3B8' : COLORS.urjiiGoldDark}
        strokeWidth="4"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const TITLES: Record<LanguageCode, string> = {
  OM: 'Fakkii Kaasi & Halluu Dibadhu',
  AM: 'ስዕል ተመልክተህ ሳል',
  EN: 'Draw What You See!',
};

export default function DrawingBoardScreen() {
  const router = useRouter();
  const activeLang = useAppStore((s) => s.activeLang);
  const recordAttempt = useAppStore((s) => s.recordAttempt);

  const [promptIdx, setPromptIdx] = useState(0);
  const [strokes, setStrokes] = useState<DrawStroke[]>([]);
  const [color, setColor] = useState(PALETTE[0]);
  const [brushWidth, setBrushWidth] = useState(6);
  const [showGuide, setShowGuide] = useState(true);
  const [celebrated, setCelebrated] = useState(false);

  const canvasSizeRef = useRef({ width: VIEW_W, height: VIEW_H });
  const isDrawingWeb = useRef(false);
  const colorRef = useRef(color);
  const widthRef = useRef(brushWidth);
  colorRef.current = color;
  widthRef.current = brushWidth;

  const prompt = PROMPTS[promptIdx % PROMPTS.length];

  const toPt = (lx: number, ly: number): Point => {
    const { width, height } = canvasSizeRef.current;
    return {
      x: Math.max(0, Math.min(VIEW_W, (lx / Math.max(1, width)) * VIEW_W)),
      y: Math.max(0, Math.min(VIEW_H, (ly / Math.max(1, height)) * VIEW_H)),
    };
  };

  const begin = (pt: Point) => {
    setCelebrated(false);
    setStrokes((p) => [...p, { points: [pt], color: colorRef.current, width: widthRef.current }]);
  };

  const extend = (pt: Point) => {
    setStrokes((p) => {
      if (p.length === 0) return [{ points: [pt], color: colorRef.current, width: widthRef.current }];
      const copy = [...p];
      const last = copy[copy.length - 1];
      copy[copy.length - 1] = { ...last, points: [...last.points, pt] };
      return copy;
    });
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => Platform.OS !== 'web',
        onMoveShouldSetPanResponder: () => Platform.OS !== 'web',
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (e) => begin(toPt(e.nativeEvent.locationX, e.nativeEvent.locationY)),
        onPanResponderMove: (e) => extend(toPt(e.nativeEvent.locationX, e.nativeEvent.locationY)),
      }),
    [],
  );

  const webHandlers =
    Platform.OS === 'web'
      ? {
          onPointerDown: (e: any) => {
            const rect = e.currentTarget?.getBoundingClientRect?.();
            if (!rect) return;
            isDrawingWeb.current = true;
            e.currentTarget?.setPointerCapture?.(e.pointerId);
            begin(toPt(e.clientX - rect.left, e.clientY - rect.top));
          },
          onPointerMove: (e: any) => {
            if (!isDrawingWeb.current) return;
            const rect = e.currentTarget?.getBoundingClientRect?.();
            if (!rect) return;
            extend(toPt(e.clientX - rect.left, e.clientY - rect.top));
          },
          onPointerUp: () => {
            isDrawingWeb.current = false;
          },
        }
      : {};

  const finishDrawing = () => {
    if (strokes.length === 0) return;
    playSuccessChime();
    setCelebrated(true);
    recordAttempt({
      conceptKey: `draw_${prompt.id}`,
      lessonType: 'DRAWING_BOARD',
      isCorrect: true,
      score: 1.0,
      starsEarned: 5,
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.topRow}>
        <TactileButton
          label="← Back"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          color={COLORS.softGray}
          shadowColor={COLORS.borderMuted}
          textColor={COLORS.inkDark}
          style={{ paddingVertical: 8, paddingHorizontal: 14, minHeight: 40 }}
        />
        <Pressable
          onPress={() => setShowGuide((g) => !g)}
          style={[styles.guideBtn, showGuide && { backgroundColor: COLORS.skyBlueSoft, borderColor: COLORS.skyBlue }]}
        >
          <Text style={styles.guideBtnText}>{showGuide ? '👁️ Outline: ON' : '🎨 Free Draw'}</Text>
        </Pressable>
      </View>

      <Text style={styles.title}>{TITLES[activeLang]}</Text>

      {/* Reference Board */}
      <View style={styles.modelBoard}>
        <PromptIllustration id={prompt.id} />
        <View style={{ flex: 1 }}>
          <Text style={styles.modelLabel}>Look & Draw:</Text>
          <Text style={styles.modelTitle}>{pickLang(prompt.title, activeLang)}</Text>
        </View>
      </View>

      {/* Crayon Color Palette */}
      <View style={styles.paletteBar}>
        <View style={styles.colorRow}>
          {PALETTE.map((c) => (
            <Pressable
              key={c}
              onPress={() => setColor(c)}
              style={[styles.swatch, { backgroundColor: c }, color === c && styles.swatchActive]}
            />
          ))}
        </View>
        <View style={styles.sizeRow}>
          {[4, 7, 11].map((w) => (
            <Pressable
              key={w}
              onPress={() => setBrushWidth(w)}
              style={[styles.sizeChip, brushWidth === w && { backgroundColor: COLORS.inkDark }]}
            >
              <Text style={[styles.sizeText, brushWidth === w && { color: COLORS.white }]}>
                {w === 4 ? 'Thin' : w === 7 ? 'Med' : 'Big'}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Paper Canvas */}
      <View
        style={[
          styles.paper,
          Platform.OS === 'web' ? ({ touchAction: 'none', userSelect: 'none', cursor: 'crosshair' } as any) : null,
        ]}
        onLayout={(e: LayoutChangeEvent) => {
          const { width, height } = e.nativeEvent.layout;
          if (width > 0 && height > 0) canvasSizeRef.current = { width, height };
        }}
        {...panResponder.panHandlers}
        {...webHandlers}
      >
        {showGuide ? (
          <View style={styles.ghostWrap} pointerEvents="none">
            <PromptIllustration id={prompt.id} ghost />
          </View>
        ) : null}

        <Svg width="100%" height={VIEW_H} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}>
          {strokes.map((st, idx) => (
            <Path
              key={idx}
              d={toSmoothPath(st.points)}
              stroke={st.color}
              strokeWidth={st.width}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          ))}
        </Svg>
      </View>

      <ConfettiBurst visible={celebrated} stars={5} />

      <View style={styles.actions}>
        <TactileButton
          label="↩ Undo"
          onPress={() => setStrokes((p) => p.slice(0, -1))}
          color={COLORS.softGray}
          shadowColor={COLORS.borderMuted}
          textColor={COLORS.inkDark}
          style={{ flex: 1 }}
        />
        <TactileButton
          label="Clear"
          onPress={() => {
            setStrokes([]);
            setCelebrated(false);
          }}
          color={COLORS.softGray}
          shadowColor={COLORS.borderMuted}
          textColor={COLORS.inkDark}
          style={{ flex: 1 }}
        />
        <TactileButton
          label="Done ✨"
          onPress={finishDrawing}
          color={COLORS.featherGreen}
          shadowColor={COLORS.featherGreenDark}
          style={{ flex: 1.5 }}
        />
      </View>

      {celebrated ? (
        <TactileButton
          label="Draw Next Picture →"
          onPress={() => {
            setPromptIdx((i) => i + 1);
            setStrokes([]);
            setCelebrated(false);
          }}
          color={COLORS.skyBlue}
          shadowColor={COLORS.skyBlueDark}
          style={{ marginTop: 12 }}
        />
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 14, paddingBottom: 32 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  guideBtn: {
    backgroundColor: COLORS.softGray,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    borderWidth: 1.5,
    borderColor: COLORS.borderMuted,
  },
  guideBtnText: { fontSize: 12, fontWeight: '800', color: COLORS.inkDark },
  title: { fontSize: 22, fontWeight: '900', color: COLORS.inkDark, marginBottom: 10 },
  modelBoard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.urjiiGoldSoft,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.urjiiGold,
    padding: 12,
    marginBottom: 10,
  },
  modelLabel: { fontSize: 12, fontWeight: '800', color: COLORS.urjiiGoldDark },
  modelTitle: { fontSize: 18, fontWeight: '900', color: COLORS.inkDark, marginTop: 2 },
  paletteBar: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.md,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    padding: 10,
    marginBottom: 10,
    gap: 8,
  },
  colorRow: { flexDirection: 'row', justifyContent: 'space-between' },
  swatch: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: COLORS.white },
  swatchActive: { borderColor: COLORS.urjiiGold, transform: [{ scale: 1.2 }] },
  sizeRow: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  sizeChip: { backgroundColor: COLORS.softGray, paddingHorizontal: 14, paddingVertical: 4, borderRadius: RADII.pill },
  sizeText: { fontSize: 11, fontWeight: '800', color: COLORS.inkDark },
  paper: {
    backgroundColor: '#FFFDF7',
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 6,
    overflow: 'hidden',
    position: 'relative',
  },
  ghostWrap: {
    position: 'absolute',
    inset: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: { flexDirection: 'row', gap: 8, marginTop: 12 },
});

