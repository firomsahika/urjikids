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
import Svg, { Path, Line, Circle, Text as SvgText } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { WRITING_BOARD_ITEMS, type WritingStage } from '@urjiikids/curriculum-builder';
import { pickLang, UI_DICTIONARY } from '@urjiikids/shared-types';
import { useAppStore } from '../store/useAppStore';
import { TactileButton } from '../components/TactileButton';
import { ConfettiBurst } from '../components/ConfettiBurst';
import { COLORS, RADII } from '../theme/tokens';

interface Point {
  x: number;
  y: number;
}

interface InkStroke {
  points: Point[];
  color: string;
  width: number;
}

const VIEWBOX_W = 340;
const VIEWBOX_H = 240;

const STAGE_LABELS: Record<WritingStage, string> = {
  LETTERS_NUMBERS: 'Letters',
  NUMBERS: '123 Numbers',
  SIMPLE_WORDS: 'Words',
  SENTENCES: 'Sentences',
};

const PEN_COLORS = [
  { id: 'graphite', color: '#1F2937', label: 'Pencil' },
  { id: 'blue', color: '#1D4ED8', label: 'Blue' },
  { id: 'green', color: '#15803D', label: 'Green' },
  { id: 'red', color: '#DC2626', label: 'Red' },
];

const PEN_SIZES = [
  { id: 'fine', width: 3.5, label: 'Fine' },
  { id: 'pen', width: 5.5, label: 'Pen' },
  { id: 'marker', width: 8.5, label: 'Thick' },
];

/**
 * Converts raw pointer samples into a smooth quadratic Bézier SVG path
 * so handwriting feels fluid like real ink/pencil on paper.
 */
function pointsToSmoothSvgPath(points: Point[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) {
    const p = points[0];
    return `M ${p.x.toFixed(1)} ${p.y.toFixed(1)} L ${(p.x + 0.1).toFixed(1)} ${(p.y + 0.1).toFixed(1)}`;
  }
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const midX = (points[i].x + points[i + 1].x) / 2;
    const midY = (points[i].y + points[i + 1].y) / 2;
    d += ` Q ${points[i].x.toFixed(1)} ${points[i].y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

/**
 * Module 1B: Independent Freehand Homework & Classwork Writing Board (PRD 3.2.1)
 * Look at the school chalkboard above and write naturally on ruled paper below.
 */
export default function WritingBoardScreen() {
  const router = useRouter();
  const activeLang = useAppStore((s) => s.activeLang);
  const recordAttempt = useAppStore((s) => s.recordAttempt);

  const [stage, setStage] = useState<WritingStage>('LETTERS_NUMBERS');
  const [itemIdx, setItemIdx] = useState(0);
  const [strokes, setStrokes] = useState<InkStroke[]>([]);
  const [penColor, setPenColor] = useState(PEN_COLORS[0].color);
  const [penWidth, setPenWidth] = useState(PEN_SIZES[1].width);
  const [showGhostGuide, setShowGhostGuide] = useState(true);
  const [status, setStatus] = useState<'IDLE' | 'SUCCESS' | 'RETRY'>('IDLE');

  const canvasSizeRef = useRef({ width: VIEWBOX_W, height: VIEWBOX_H });
  const isDrawingWebRef = useRef(false);
  const penColorRef = useRef(penColor);
  const penWidthRef = useRef(penWidth);
  penColorRef.current = penColor;
  penWidthRef.current = penWidth;

  const stageItems = WRITING_BOARD_ITEMS.filter((it) => it.stage === stage);
  const item = stageItems[itemIdx % stageItems.length] ?? WRITING_BOARD_ITEMS[0];
  const modelString = pickLang(item.modelText, activeLang);

  const toViewBoxPoint = (localX: number, localY: number): Point => {
    const { width, height } = canvasSizeRef.current;
    const x = Math.max(0, Math.min(VIEWBOX_W, (localX / Math.max(1, width)) * VIEWBOX_W));
    const y = Math.max(0, Math.min(VIEWBOX_H, (localY / Math.max(1, height)) * VIEWBOX_H));
    return { x, y };
  };

  const startStroke = (pt: Point) => {
    setStatus('IDLE');
    setStrokes((prev) => [
      ...prev,
      { points: [pt], color: penColorRef.current, width: penWidthRef.current },
    ]);
  };

  const appendPoint = (pt: Point) => {
    setStrokes((prev) => {
      if (prev.length === 0) {
        return [{ points: [pt], color: penColorRef.current, width: penWidthRef.current }];
      }
      const copy = [...prev];
      const last = copy[copy.length - 1];
      const prevPt = last.points[last.points.length - 1];
      if (prevPt && Math.hypot(pt.x - prevPt.x, pt.y - prevPt.y) < 1.5) {
        return prev;
      }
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
        onPanResponderGrant: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          startStroke(toViewBoxPoint(locationX, locationY));
        },
        onPanResponderMove: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          appendPoint(toViewBoxPoint(locationX, locationY));
        },
      }),
    [],
  );

  const handleCanvasLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      canvasSizeRef.current = { width, height };
    }
  };

  const webPointerHandlers =
    Platform.OS === 'web'
      ? {
          onPointerDown: (e: any) => {
            const rect = e.currentTarget?.getBoundingClientRect?.();
            if (!rect) return;
            isDrawingWebRef.current = true;
            e.currentTarget?.setPointerCapture?.(e.pointerId);
            startStroke(toViewBoxPoint(e.clientX - rect.left, e.clientY - rect.top));
          },
          onPointerMove: (e: any) => {
            if (!isDrawingWebRef.current) return;
            const rect = e.currentTarget?.getBoundingClientRect?.();
            if (!rect) return;
            appendPoint(toViewBoxPoint(e.clientX - rect.left, e.clientY - rect.top));
          },
          onPointerUp: () => {
            isDrawingWebRef.current = false;
          },
          onPointerCancel: () => {
            isDrawingWebRef.current = false;
          },
        }
      : {};

  const checkHomework = () => {
    const totalPoints = strokes.reduce((acc, s) => acc + s.points.length, 0);
    const passed = strokes.length >= item.minStrokes && totalPoints >= 10;
    setStatus(passed ? 'SUCCESS' : 'RETRY');

    recordAttempt({
      conceptKey: `write_${item.id}`,
      lessonType: 'WRITING_BOARD',
      isCorrect: passed,
      score: passed ? 1.0 : 0.35,
      starsEarned: passed ? 5 : 0,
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
          onPress={() => setShowGhostGuide((g) => !g)}
          style={[styles.guideToggle, showGhostGuide && styles.guideToggleActive]}
        >
          <Text style={[styles.guideToggleText, showGhostGuide && { color: COLORS.skyBlueDark }]}>
            {showGhostGuide ? '👁️ Paper Guide: ON' : '📝 Freehand Mode'}
          </Text>
        </Pressable>
      </View>

      <Text style={styles.title}>{pickLang(UI_DICTIONARY.modules.writingBoard, activeLang)}</Text>

      {/* Stage Selector: Letters -> Numbers -> Simple Words -> Sentences */}
      <View style={styles.tabRow}>
        {(['LETTERS_NUMBERS', 'NUMBERS', 'SIMPLE_WORDS', 'SENTENCES'] as const).map((st) => {
          const active = stage === st;
          return (
            <Pressable
              key={st}
              onPress={() => {
                setStage(st);
                setItemIdx(0);
                setStrokes([]);
                setStatus('IDLE');
              }}
              style={[styles.tab, active && styles.tabActive]}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{STAGE_LABELS[st]}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* Top Reference Chalkboard */}
      <View style={styles.chalkboard}>
        <Text style={styles.chalkHint}>{pickLang(item.hint, activeLang)}</Text>
        <Text
          style={[
            styles.chalkModel,
            stage === 'SENTENCES' && { fontSize: 22 },
            stage === 'SIMPLE_WORDS' && { fontSize: 28 },
          ]}
        >
          {modelString}
        </Text>
      </View>

      {/* Pen & Pencil Toolbar */}
      <View style={styles.toolbar}>
        <View style={styles.toolGroup}>
          {PEN_COLORS.map((p) => {
            const active = penColor === p.color;
            return (
              <Pressable
                key={p.id}
                onPress={() => setPenColor(p.color)}
                style={[
                  styles.colorDot,
                  { backgroundColor: p.color },
                  active && styles.colorDotActive,
                ]}
              />
            );
          })}
        </View>
        <View style={styles.toolGroup}>
          {PEN_SIZES.map((sz) => {
            const active = penWidth === sz.width;
            return (
              <Pressable
                key={sz.id}
                onPress={() => setPenWidth(sz.width)}
                style={[styles.sizeChip, active && styles.sizeChipActive]}
              >
                <Text style={[styles.sizeText, active && { color: COLORS.white }]}>{sz.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Authentic Ruled School Exercise Paper */}
      <View
        style={[
          styles.notebook,
          Platform.OS === 'web' ? ({ touchAction: 'none', userSelect: 'none', cursor: 'crosshair' } as any) : null,
        ]}
        onLayout={handleCanvasLayout}
        {...panResponder.panHandlers}
        {...webPointerHandlers}
      >
        <Svg width="100%" height={240} viewBox={`0 0 ${VIEWBOX_W} ${VIEWBOX_H}`}>
          {/* Spiral notebook binding holes on the left */}
          {[28, 68, 108, 148, 188, 220].map((cy) => (
            <Circle key={cy} cx="16" cy={cy} r="5.5" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1.5" />
          ))}

          {/* Classic red/pink vertical margin line */}
          <Line x1="38" y1="0" x2="38" y2={VIEWBOX_H} stroke="#FDA4AF" strokeWidth="2" />

          {/* Ruled handwriting lines (Ascender, Mid dashed x-height, Baseline, Descender) */}
          <Line x1="0" y1="54" x2={VIEWBOX_W} y2="54" stroke="#BAE6FD" strokeWidth="1.4" />
          <Line
            x1="0"
            y1="104"
            x2={VIEWBOX_W}
            y2="104"
            stroke="#93C5FD"
            strokeWidth="1.6"
            strokeDasharray="6 5"
          />
          <Line x1="0" y1="154" x2={VIEWBOX_W} y2="154" stroke="#60A5FA" strokeWidth="2" />
          <Line x1="0" y1="196" x2={VIEWBOX_W} y2="196" stroke="#BAE6FD" strokeWidth="1.4" />

          {/* Optional faint ghost guide on the paper */}
          {showGhostGuide ? (
            <SvgText
              x="190"
              y="144"
              textAnchor="middle"
              fontSize={
              stage === 'LETTERS_NUMBERS' || stage === 'NUMBERS'
                ? 74
                : stage === 'SIMPLE_WORDS'
                  ? 42
                  : 24
            }
              fontWeight="800"
              fill="#CBD5E1"
              opacity={0.55}
            >
              {modelString}
            </SvgText>
          ) : null}

          {/* Smooth ink strokes */}
          {strokes.map((stroke, idx) => (
            <Path
              key={idx}
              d={pointsToSmoothSvgPath(stroke.points)}
              stroke={stroke.color}
              strokeWidth={stroke.width}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          ))}
        </Svg>
      </View>

      <ConfettiBurst visible={status === 'SUCCESS'} stars={5} />
      {status === 'RETRY' ? (
        <Text style={styles.retry}>{pickLang(UI_DICTIONARY.tryAgainPrompt, activeLang)}</Text>
      ) : null}

      <View style={styles.actions}>
        <TactileButton
          label="↩ Undo"
          onPress={() => {
            setStrokes((prev) => prev.slice(0, -1));
            setStatus('IDLE');
          }}
          color={COLORS.softGray}
          shadowColor={COLORS.borderMuted}
          textColor={COLORS.inkDark}
          style={{ flex: 1 }}
        />
        <TactileButton
          label="Clear"
          onPress={() => {
            setStrokes([]);
            setStatus('IDLE');
          }}
          color={COLORS.softGray}
          shadowColor={COLORS.borderMuted}
          textColor={COLORS.inkDark}
          style={{ flex: 1 }}
        />
        <TactileButton
          label="Check ✓"
          onPress={checkHomework}
          color={COLORS.featherGreen}
          shadowColor={COLORS.featherGreenDark}
          style={{ flex: 1.6 }}
        />
      </View>

      {status === 'SUCCESS' ? (
        <TactileButton
          label="Next Exercise →"
          onPress={() => {
            setItemIdx((i) => i + 1);
            setStrokes([]);
            setStatus('IDLE');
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
  container: { padding: 14, paddingBottom: 36 },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  guideToggle: {
    backgroundColor: COLORS.softGray,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    borderWidth: 1.5,
    borderColor: COLORS.borderMuted,
  },
  guideToggleActive: {
    backgroundColor: COLORS.skyBlueSoft,
    borderColor: COLORS.skyBlue,
  },
  guideToggleText: { fontSize: 12, fontWeight: '800', color: COLORS.inkMuted },
  title: { fontSize: 22, fontWeight: '900', color: COLORS.inkDark, marginBottom: 10 },
  tabRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  tab: {
    flex: 1,
    backgroundColor: COLORS.softGray,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    alignItems: 'center',
  },
  tabActive: { backgroundColor: COLORS.skyBlue },
  tabText: { fontSize: 12, fontWeight: '800', color: COLORS.inkMuted },
  tabTextActive: { color: COLORS.white },
  chalkboard: {
    backgroundColor: '#1E3A2F',
    borderRadius: RADII.lg,
    borderWidth: 4,
    borderColor: '#92400E',
    padding: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  chalkHint: { fontSize: 12, fontWeight: '700', color: '#A7F3D0', marginBottom: 6, textAlign: 'center' },
  chalkModel: { fontSize: 34, fontWeight: '900', color: COLORS.white, textAlign: 'center' },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderRadius: RADII.md,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 10,
  },
  toolGroup: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  colorDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  colorDotActive: {
    borderColor: COLORS.urjiiGold,
    transform: [{ scale: 1.18 }],
  },
  sizeChip: {
    backgroundColor: COLORS.softGray,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  sizeChipActive: { backgroundColor: COLORS.inkDark },
  sizeText: { fontSize: 11, fontWeight: '800', color: COLORS.inkDark },
  notebook: {
    backgroundColor: '#FFFDF5',
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderBottomWidth: 6,
    overflow: 'hidden',
  },
  retry: { textAlign: 'center', fontSize: 15, fontWeight: '800', color: COLORS.warmAmberDark, marginTop: 10 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 12 },
});
