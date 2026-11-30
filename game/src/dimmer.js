// The dimmer: one number, 0 for the open night and 1 for nearly dark,
// that eases toward its target instead of jumping. The picture and the
// sound both read it, so the scene and the drone darken together.

export function createDimmer() {
  return { level: 0, target: 0 };
}

export function setDimTarget(dimmer, target) {
  dimmer.target = Math.max(0, Math.min(1, target));
}

export function updateDimmer(dimmer, dt) {
  const rate = 0.45;
  dimmer.level += (dimmer.target - dimmer.level) * Math.min(1, dt * rate);
  if (Math.abs(dimmer.target - dimmer.level) < 0.002) dimmer.level = dimmer.target;
}

/** Mix an [r, g, b] colour toward the night veil by `level`. */
export function dimmedRgb(rgb, level) {
  const veil = [4, 6, 16];
  const keep = 1 - level * 0.72;
  return [
    Math.round(rgb[0] * keep + veil[0] * (1 - keep)),
    Math.round(rgb[1] * keep + veil[1] * (1 - keep)),
    Math.round(rgb[2] * keep + veil[2] * (1 - keep)),
  ];
}

export function rgbString(rgb, alpha = 1) {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}
