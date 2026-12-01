import { Platform } from 'react-native';

interface NoteStep {
  freq: number;
  dur: number;
}

let activeAudioCtx: any = null;
let stopTimer: ReturnType<typeof setTimeout> | null = null;

function getAudioContext(): any {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!activeAudioCtx) {
    activeAudioCtx = new AudioCtx();
  }
  if (activeAudioCtx.state === 'suspended') {
    activeAudioCtx.resume?.();
  }
  return activeAudioCtx;
}

export function playTone(freq: number, durationSec = 0.22, type: 'sine' | 'triangle' = 'triangle') {
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);

  gain.gain.setValueAtTime(0.001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + durationSec + 0.02);
}

export function playSuccessChime() {
  playMelody([
    { freq: 523.25, dur: 0.12 }, // C5
    { freq: 659.25, dur: 0.12 }, // E5
    { freq: 783.99, dur: 0.22 }, // G5
  ]);
}

export function playMelody(notes: NoteStep[], onDone?: () => void) {
  if (stopTimer) {
    clearTimeout(stopTimer);
    stopTimer = null;
  }
  const ctx = getAudioContext();
  if (!ctx) {
    if (onDone) setTimeout(onDone, 1200);
    return;
  }

  let offset = ctx.currentTime + 0.02;
  let totalMs = 0;
  for (const n of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(n.freq, offset);
    gain.gain.setValueAtTime(0.001, offset);
    gain.gain.exponentialRampToValueAtTime(0.18, offset + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, offset + n.dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(offset);
    osc.stop(offset + n.dur + 0.02);
    offset += n.dur + 0.03;
    totalMs += (n.dur + 0.03) * 1000;
  }

  if (onDone) {
    stopTimer = setTimeout(onDone, totalMs);
  }
}

export const SONG_MELODIES = {
  birthday: [
    { freq: 261.63, dur: 0.22 }, { freq: 261.63, dur: 0.18 }, { freq: 293.66, dur: 0.35 },
    { freq: 261.63, dur: 0.35 }, { freq: 349.23, dur: 0.35 }, { freq: 329.63, dur: 0.6 },
    { freq: 261.63, dur: 0.22 }, { freq: 261.63, dur: 0.18 }, { freq: 293.66, dur: 0.35 },
    { freq: 261.63, dur: 0.35 }, { freq: 392.0, dur: 0.35 }, { freq: 349.23, dur: 0.6 },
  ],
  sport: [
    { freq: 392.0, dur: 0.16 }, { freq: 523.25, dur: 0.16 }, { freq: 659.25, dur: 0.16 },
    { freq: 783.99, dur: 0.32 }, { freq: 659.25, dur: 0.16 }, { freq: 783.99, dur: 0.45 },
  ],
  celebration: [
    { freq: 523.25, dur: 0.15 }, { freq: 587.33, dur: 0.15 }, { freq: 659.25, dur: 0.15 },
    { freq: 783.99, dur: 0.25 }, { freq: 880.0, dur: 0.22 }, { freq: 783.99, dur: 0.35 },
    { freq: 1046.5, dur: 0.45 },
  ],
  morning: [
    { freq: 329.63, dur: 0.2 }, { freq: 392.0, dur: 0.2 }, { freq: 440.0, dur: 0.2 },
    { freq: 523.25, dur: 0.35 }, { freq: 440.0, dur: 0.2 }, { freq: 392.0, dur: 0.2 },
    { freq: 523.25, dur: 0.45 },
  ],
};

