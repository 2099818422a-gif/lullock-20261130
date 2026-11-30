// The puzzle: three rings round the moon, each carrying one small star.
// Turn a ring until its star rests at the top and it settles with a soft
// chime. A settled ring stays put. There is no wrong move and no hurry:
// the rings only ever turn as slowly as the player's hand turns them.

import { RINGS, SNAP_RADIANS, START_CLEARANCE, TOP_ANGLE } from './config.js';
import { pickAngleAwayFromTop } from './random.js';

function wrapAngle(angle) {
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}

export function angleToTop(angle) {
  return wrapAngle(angle - TOP_ANGLE);
}

export function createPuzzle(random) {
  return {
    rings: RINGS.map((ring) => ({
      angle: pickAngleAwayFromTop(random, START_CLEARANCE),
      locked: false,
      /** Seconds since this ring settled; drives its glow pulse. */
      settledAge: 0,
    })),
  };
}

export function resetPuzzle(puzzle, random) {
  const fresh = createPuzzle(random);
  puzzle.rings = fresh.rings;
}

/** Turn ring `index` by `delta` radians. Locked rings do not move. */
export function turnRing(puzzle, index, delta) {
  const ring = puzzle.rings[index];
  if (!ring || ring.locked) return;
  ring.angle = wrapAngle(ring.angle + delta);
}

/**
 * Check every ring for a star close enough to the top to settle.
 * Returns the list of ring indexes that settled on this call.
 */
export function settleRings(puzzle) {
  const settled = [];
  for (let index = 0; index < puzzle.rings.length; index += 1) {
    const ring = puzzle.rings[index];
    if (ring.locked) continue;
    if (Math.abs(angleToTop(ring.angle)) <= SNAP_RADIANS) {
      ring.angle = TOP_ANGLE;
      ring.locked = true;
      ring.settledAge = 0;
      settled.push(index);
    }
  }
  return settled;
}

export function settledCount(puzzle) {
  return puzzle.rings.filter((ring) => ring.locked).length;
}

export function allSettled(puzzle) {
  return puzzle.rings.every((ring) => ring.locked);
}

export function updatePuzzle(puzzle, dt) {
  for (const ring of puzzle.rings) {
    if (ring.locked) ring.settledAge += dt;
  }
}

/** Which ring, if any, lies under a point at `radius` from the centre. */
export function ringAtRadius(radius) {
  let best = -1;
  let bestGap = Infinity;
  for (let index = 0; index < RINGS.length; index += 1) {
    const gap = Math.abs(radius - RINGS[index].radius);
    if (gap < bestGap) {
      bestGap = gap;
      best = index;
    }
  }
  return bestGap <= 30 ? best : -1;
}

export function starPosition(index, angle) {
  const radius = RINGS[index].radius;
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius,
  };
}
