// Lullock's constants: one quiet place to tune the whole night.
// The palette stays low-contrast and cool so it can darken a long way
// and still be readable; nothing here is ever bright, fast or loud.

export const VIEW = { width: 1280, height: 720 };

export const CENTER = { x: 640, y: 348 };

export const TOP_ANGLE = -Math.PI / 2;

export const RINGS = [
  { radius: 148, color: '#d9b36a', glow: 'rgba(217, 179, 106, 0.55)', name: 'gold' },
  { radius: 204, color: '#c98a9b', glow: 'rgba(201, 138, 155, 0.55)', name: 'rose' },
  { radius: 260, color: '#8fae9b', glow: 'rgba(143, 174, 155, 0.55)', name: 'sage' },
];

/** How close to the top a star must drift before it settles, in radians. */
export const SNAP_RADIANS = 0.09;

/** The slowest a drag or a held key may turn a ring, radians per second. */
export const TURN_SPEED = 0.55;

/** A star never starts closer than this to the top, in radians. */
export const START_CLEARANCE = 0.5;

export const BREATH = {
  inhaleSeconds: 4,
  holdSeconds: 2,
  exhaleSeconds: 6,
  cycles: 4,
};

/** Dim targets: after each settled ring, and once the breathing starts. */
export const DIM_AFTER_RING = [0.22, 0.42, 0.6];
export const DIM_BREATHING = 0.82;
export const DIM_END = 0.88;

export const PALETTE = {
  skyTop: [27, 35, 64],
  skyBottom: [44, 51, 88],
  nightVeil: [4, 6, 16],
  moon: '#f4ead2',
  moonGlow: 'rgba(244, 234, 210, 0.16)',
  star: '#e8e4f2',
  text: '#cfd3e6',
  textSoft: '#9aa1bd',
  ringTrack: 'rgba(207, 211, 230, 0.16)',
  tick: 'rgba(207, 211, 230, 0.28)',
};
