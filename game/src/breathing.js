// The closing breathing cue: four slow breaths, each one in for four
// seconds, held for two, out for six. The circle the renderer draws
// grows and shrinks with the same numbers, so what the player sees and
// what the words say are never out of step.

import { BREATH } from './config.js';

export function createBreathing() {
  return { cycle: 0, phase: 'inhale', timeInPhase: 0, done: false };
}

export function resetBreathing(breathing) {
  breathing.cycle = 0;
  breathing.phase = 'inhale';
  breathing.timeInPhase = 0;
  breathing.done = false;
}

function phaseLength(phase) {
  if (phase === 'inhale') return BREATH.inhaleSeconds;
  if (phase === 'hold') return BREATH.holdSeconds;
  return BREATH.exhaleSeconds;
}

export function updateBreathing(breathing, dt) {
  if (breathing.done) return;
  breathing.timeInPhase += dt;
  if (breathing.timeInPhase < phaseLength(breathing.phase)) return;
  breathing.timeInPhase = 0;
  if (breathing.phase === 'inhale') {
    breathing.phase = 'hold';
  } else if (breathing.phase === 'hold') {
    breathing.phase = 'exhale';
  } else {
    breathing.cycle += 1;
    if (breathing.cycle >= BREATH.cycles) {
      breathing.done = true;
    } else {
      breathing.phase = 'inhale';
    }
  }
}

/** How full the breathing circle is, 0 for empty and 1 for full. */
export function breathFullness(breathing) {
  const length = phaseLength(breathing.phase);
  const fraction = Math.min(1, breathing.timeInPhase / length);
  if (breathing.phase === 'inhale') return 0.35 + 0.65 * easeInOut(fraction);
  if (breathing.phase === 'hold') return 1;
  return 1 - 0.65 * easeInOut(fraction);
}

export function breathLabel(breathing) {
  if (breathing.phase === 'inhale') return 'breathe in';
  if (breathing.phase === 'hold') return 'hold';
  return 'breathe out';
}

export function breathCountLabel(breathing) {
  return `breath ${Math.min(breathing.cycle + 1, BREATH.cycles)} of ${BREATH.cycles}`;
}

function easeInOut(fraction) {
  return fraction * fraction * (3 - 2 * fraction);
}
