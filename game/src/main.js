// Lullock's session: one slow puzzle that dims and quiets as it goes,
// then closes on a short breathing cue. No score, no timer, no fail
// state — the whole point is a calm wind down.

import { CENTER, DIM_AFTER_RING, DIM_BREATHING, VIEW } from './config.js';
import { mulberry32, range } from './random.js';
import { createPuzzle, resetPuzzle, settleRings, settledCount, allSettled, updatePuzzle } from './puzzle.js';
import { createDimmer, setDimTarget, updateDimmer } from './dimmer.js';
import { createBreathing, resetBreathing, updateBreathing, breathFullness } from './breathing.js';
import { createAudio, startAudio, setQuiet, playChime, setBreathSwell, toggleMute } from './audio.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

function makeSkyStars(random) {
  const stars = [];
  for (let index = 0; index < 110; index += 1) {
    const x = random() * VIEW.width;
    const y = random() * VIEW.height;
    const fromCentre = Math.hypot(x - CENTER.x, y - CENTER.y);
    if (fromCentre < 300) continue;
    stars.push({
      x,
      y,
      size: range(random, 0.7, 1.9),
      speed: range(random, 0.2, 0.7),
      phase: random() * Math.PI * 2,
    });
  }
  return stars;
}

function createGame(seed) {
  const random = mulberry32(seed);
  const game = {
    seed,
    random,
    puzzle: createPuzzle(random),
    dimmer: createDimmer(),
    breathing: createBreathing(),
    audio: createAudio(),
    screen: 'title',
    time: 0,
    skyStars: makeSkyStars(random),
    selectedRing: 0,
    muted: false,
    settlePause: 0,
  };

  game.selectRing = (index) => {
    game.selectedRing = Math.max(0, Math.min(2, index));
  };

  game.begin = () => {
    if (game.screen !== 'title') return;
    startAudio(game.audio);
    game.screen = 'play';
  };

  game.toggleMute = () => {
    startAudio(game.audio);
    game.muted = toggleMute(game.audio);
  };

  game.restart = () => {
    resetPuzzle(game.puzzle, game.random);
    game.dimmer.level = 0;
    game.dimmer.target = 0;
    resetBreathing(game.breathing);
    game.screen = 'title';
    game.time = 0;
    game.settlePause = 0;
    game.selectedRing = 0;
  };

  // Reset the night without showing the title: the screenshot scenes use it.
  game.restartSilent = () => {
    resetPuzzle(game.puzzle, game.random);
    game.dimmer.level = 0;
    game.dimmer.target = 0;
    resetBreathing(game.breathing);
    game.settlePause = 0;
    game.selectedRing = 0;
  };

  return game;
}

function update(game, dt) {
  game.time += dt;
  updatePuzzle(game.puzzle, dt);
  updateDimmer(game.dimmer, dt);

  if (game.screen === 'play') {
    const settled = settleRings(game.puzzle);
    if (settled.length > 0) {
      playChime(game.audio);
      const count = settledCount(game.puzzle);
      setDimTarget(game.dimmer, DIM_AFTER_RING[Math.max(0, count - 1)]);
    }
    if (allSettled(game.puzzle)) {
      game.settlePause += dt;
      if (game.settlePause > 1.4) {
        game.screen = 'breathing';
        resetBreathing(game.breathing);
        setDimTarget(game.dimmer, DIM_BREATHING);
      }
    }
  } else if (game.screen === 'breathing') {
    updateBreathing(game.breathing, dt);
    setBreathSwell(game.audio, breathFullness(game.breathing));
    if (game.breathing.done) {
      game.screen = 'end';
    }
  }

  setQuiet(game.audio, game.dimmer.level);
}

function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const seed = Number(params.get('seed') || '1') || 1;
  const game = createGame(seed);
  attachInput(canvas, game);

  const shot = params.get('shot');
  if (shot) {
    stageShot(shot, game);
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    update(game, dt);
    render(ctx, game);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

boot();
