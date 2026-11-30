// A tiny seeded random source, so a screenshot seed always deals the same night.
// Nothing in the game reads Math.random: every shuffle of stars comes from here.

export function mulberry32(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function range(random, low, high) {
  return low + random() * (high - low);
}

export function pickAngleAwayFromTop(random, clearance) {
  // A star angle that keeps its distance from the top, either way round.
  const top = -Math.PI / 2;
  const side = random() < 0.5 ? -1 : 1;
  const away = clearance + random() * (Math.PI - clearance);
  return top + side * away;
}
