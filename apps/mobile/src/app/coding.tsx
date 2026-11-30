import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { BLOCK_CODING_STAGES } from '@urjiikids/curriculum-builder';
import { pickLang, UI_DICTIONARY } from '@urjiikids/shared-types';
import { useAppStore } from '../store/useAppStore';
import { TactileButton } from '../components/TactileButton';
import { ConfettiBurst } from '../components/ConfettiBurst';
import { COLORS, RADII } from '../theme/tokens';

type BlockType = 'MOVE_FORWARD' | 'TURN_RIGHT' | 'TURN_LEFT' | 'REPEAT_2' | 'REPEAT_3' | 'IF_ROCK_JUMP';

/**
 * Module 7: Localized Visual Block Coding & Logic Math (PRD 3.8)
 * Trilingual Scratch-style blocks in Afaan Oromo, Amharic, and English.
 */
export default function BlockCodingScreen() {
  const router = useRouter();
  const activeLang = useAppStore((s) => s.activeLang);
  const recordAttempt = useAppStore((s) => s.recordAttempt);

  const stage = BLOCK_CODING_STAGES[0];
  const [program, setProgram] = useState<BlockType[]>([]);
  const [pos, setPos] = useState<[number, number]>(stage.startPos);
  const [solved, setSolved] = useState(false);

  const addBlock = (block: BlockType) => {
    if (program.length >= stage.maxBlocks) return;
    setProgram((p) => [...p, block]);
  };

  const runProgram = () => {
    let x = stage.startPos[0];
    const y = stage.startPos[1];

    for (const block of program) {
      if (block === 'MOVE_FORWARD') x = Math.min(stage.gridSize - 1, x + 1);
      if (block === 'REPEAT_2') x = Math.min(stage.gridSize - 1, x + 2);
      if (block === 'REPEAT_3') x = Math.min(stage.gridSize - 1, x + 3);
      if (block === 'IF_ROCK_JUMP') x = Math.min(stage.gridSize - 1, x + 1);
    }

    setPos([x, y]);
    const isGoal = x === stage.goalPos[0] && y === stage.goalPos[1];
    setSolved(isGoal);

    recordAttempt({
      conceptKey: `coding_stage_${stage.stageNumber}`,
      lessonType: 'BLOCK_CODING',
      isCorrect: isGoal,
      score: isGoal ? 1.0 : 0.3,
      starsEarned: isGoal ? 10 : 0,
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TactileButton
        label="← Back"
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        color={COLORS.softGray}
        shadowColor={COLORS.borderMuted}
        textColor={COLORS.inkDark}
        style={{ alignSelf: 'flex-start', paddingVertical: 8, minHeight: 40, marginBottom: 12 }}
      />

      <Text style={styles.title}>{pickLang(UI_DICTIONARY.modules.blockCoding, activeLang)}</Text>
      <Text style={styles.sub}>Guide Urjii ⭐ to the Goal Flag 🏁</Text>

      {/* 4x4 Execution Grid */}
      <View style={styles.grid}>
        {Array.from({ length: stage.gridSize }).map((_, rowIdx) => (
          <View key={rowIdx} style={styles.gridRow}>
            {Array.from({ length: stage.gridSize }).map((__, colIdx) => {
              const isUrjii = pos[0] === colIdx && pos[1] === rowIdx;
              const isGoal = stage.goalPos[0] === colIdx && stage.goalPos[1] === rowIdx;
              const isRock = stage.rocks.some(([rx, ry]) => rx === colIdx && ry === rowIdx);
              return (
                <View key={colIdx} style={styles.cell}>
                  <Text style={{ fontSize: 22 }}>
                    {isUrjii ? '⭐' : isGoal ? '🏁' : isRock ? '🪨' : ''}
                  </Text>
                </View>
              );
            })}
          </View>
        ))}
      </View>

      {/* Program Workspace */}
      <View style={styles.workspace}>
        <Text style={styles.wsLabel}>Your Code ({program.length}/{stage.maxBlocks}):</Text>
        {program.length === 0 ? (
          <Text style={styles.emptyText}>Tap trilingual blocks below to snap them here!</Text>
        ) : (
          program.map((b, i) => (
            <View key={i} style={styles.codeBlock}>
              <Text style={styles.codeBlockText}>
                {i + 1}. {pickLang(UI_DICTIONARY.codingBlocks[b], activeLang)}
              </Text>
            </View>
          ))
        )}
      </View>

      {/* Block Palette */}
      <View style={{ gap: 8, marginTop: 12 }}>
        {stage.availableBlocks.map((b) => (
          <TactileButton
            key={b}
            label={`+ ${pickLang(UI_DICTIONARY.codingBlocks[b], activeLang)}`}
            onPress={() => addBlock(b)}
            color={COLORS.amethyst}
            shadowColor={COLORS.amethystDark}
          />
        ))}
      </View>

      <ConfettiBurst visible={solved} stars={10} />

      <View style={styles.actions}>
        <TactileButton
          label="Reset"
          onPress={() => {
            setProgram([]);
            setPos(stage.startPos);
            setSolved(false);
          }}
          color={COLORS.softGray}
          shadowColor={COLORS.borderMuted}
          textColor={COLORS.inkDark}
          style={{ flex: 1 }}
        />
        <TactileButton
          icon="▶"
          label="Run Code"
          onPress={runProgram}
          color={COLORS.featherGreen}
          shadowColor={COLORS.featherGreenDark}
          style={{ flex: 2 }}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '900', color: COLORS.inkDark },
  sub: { fontSize: 15, fontWeight: '700', color: COLORS.amethystDark, marginBottom: 12 },
  grid: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    padding: 10,
    gap: 6,
    alignItems: 'center',
  },
  gridRow: { flexDirection: 'row', gap: 6 },
  cell: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: COLORS.softGray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  workspace: {
    backgroundColor: COLORS.amethystSoft,
    borderRadius: RADII.md,
    padding: 12,
    marginTop: 14,
    gap: 6,
  },
  wsLabel: { fontSize: 14, fontWeight: '900', color: COLORS.amethystDark },
  emptyText: { fontSize: 13, fontWeight: '600', color: COLORS.inkMuted },
  codeBlock: {
    backgroundColor: COLORS.white,
    borderRadius: 10,
    padding: 10,
    borderWidth: 2,
    borderColor: COLORS.amethyst,
  },
  codeBlockText: { fontSize: 14, fontWeight: '800', color: COLORS.inkDark },
  actions: { flexDirection: 'row', gap: 10, marginTop: 16 },
});

