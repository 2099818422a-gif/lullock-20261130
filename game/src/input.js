// Hands on the night: drag a ring with the mouse, or pick a ring with
// 1, 2, 3 and turn it with the arrow keys. Everything moves at the same
// unhurried pace, however hard the player pushes.

import { CENTER, TURN_SPEED } from './config.js';
import { ringAtRadius, turnRing } from './puzzle.js';

function pointerAngle(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = (event.clientX - rect.left) * scaleX - CENTER.x;
  const y = (event.clientY - rect.top) * scaleY - CENTER.y;
  return { angle: Math.atan2(y, x), radius: Math.hypot(x, y) };
}

function wrapDelta(delta) {
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
}

/**
 * Wire the canvas and the keyboard to the game. `game` carries the puzzle,
 * the screen and the callbacks main.js owns; this file only translates
 * gestures into turns.
 */
export function attachInput(canvas, game) {
  const pointer = { ring: -1, lastAngle: 0, down: false };

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    if (game.screen === 'title') {
      game.begin();
      return;
    }
    if (game.screen !== 'play') return;
    const { angle, radius } = pointerAngle(event, canvas);
    const ring = ringAtRadius(radius);
    if (ring === -1) return;
    pointer.ring = ring;
    pointer.lastAngle = angle;
    pointer.down = true;
    game.selectRing(ring);
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!pointer.down || pointer.ring === -1) return;
    if (game.screen !== 'play') return;
    const { angle } = pointerAngle(event, canvas);
    let delta = wrapDelta(angle - pointer.lastAngle);
    // A flick can never spin a ring: each move is capped to a slow step.
    const cap = 0.07;
    delta = Math.max(-cap, Math.min(cap, delta));
    pointer.lastAngle = angle;
    turnRing(game.puzzle, pointer.ring, delta);
  });

  function endPointer() {
    pointer.down = false;
    pointer.ring = -1;
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  window.addEventListener('keydown', (event) => {
    if (event.repeat && event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (game.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
      game.begin();
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      game.toggleMute();
      return;
    }
    if (event.key === 'r' || event.key === 'R') {
      game.restart();
      return;
    }
    if (game.screen !== 'play') return;
    if (event.key === '1' || event.key === '2' || event.key === '3') {
      game.selectRing(Number(event.key) - 1);
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const direction = event.key === 'ArrowLeft' ? -1 : 1;
      // One key frame turns the ring a little; holding it turns it slowly.
      turnRing(game.puzzle, game.selectedRing, direction * TURN_SPEED * (1 / 30));
    }
  });
}
