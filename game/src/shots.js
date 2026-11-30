// The screenshot scenes behind ?shot=start|mid|breathing|end. Each one
// sets the real game state — the same rings, the same dimmer, the same
// breathing cue the player meets — so a frame is what a real session
// looks like at that point, and the same seed always gives the same frame.

import { DIM_AFTER_RING, DIM_BREATHING, DIM_END, TOP_ANGLE } from './config.js';
import { setDimTarget } from './dimmer.js';
import { resetBreathing } from './breathing.js';

function lockRingNow(game, index) {
  const ring = game.puzzle.rings[index];
  ring.angle = TOP_ANGLE;
  ring.locked = true;
  ring.settledAge = 0;
}

function setDimNow(game, target) {
  game.dimmer.level = target;
  game.dimmer.target = target;
}

/**
 * Put `game` into the named scene and return the screen to draw.
 * Any other name is the start scene.
 */
export function stageShot(name, game) {
  game.restartSilent();
  if (name === 'mid') {
    lockRingNow(game, 0);
    lockRingNow(game, 1);
    game.puzzle.rings[2].angle = TOP_ANGLE + 0.85;
    setDimNow(game, DIM_AFTER_RING[1]);
    game.time = 40;
    game.screen = 'play';
    return 'play';
  }
  if (name === 'breathing') {
    lockRingNow(game, 0);
    lockRingNow(game, 1);
    lockRingNow(game, 2);
    resetBreathing(game.breathing);
    game.breathing.cycle = 1;
    game.breathing.phase = 'inhale';
    game.breathing.timeInPhase = 2.2;
    setDimNow(game, DIM_BREATHING);
    game.time = 120;
    game.screen = 'breathing';
    return 'breathing';
  }
  if (name === 'end') {
    lockRingNow(game, 0);
    lockRingNow(game, 1);
    lockRingNow(game, 2);
    resetBreathing(game.breathing);
    game.breathing.done = true;
    setDimNow(game, DIM_END);
    game.time = 200;
    game.screen = 'end';
    return 'end';
  }
  game.time = 6;
  game.screen = 'play';
  return 'play';
}
