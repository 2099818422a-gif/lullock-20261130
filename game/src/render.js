// The picture: everything is drawn, nothing is loaded. A night sky, a
// soft moon, three rings with one star each, and the words the session
// needs — drawn plainly enough to read even as the night darkens.

import { CENTER, PALETTE, RINGS, TOP_ANGLE, VIEW } from './config.js';
import { dimmedRgb, rgbString } from './dimmer.js';
import { breathFullness, breathLabel, breathCountLabel } from './breathing.js';
import { starPosition } from './puzzle.js';

function drawStarShape(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let point = 0; point < 8; point += 1) {
    const angle = (point * Math.PI) / 4 - Math.PI / 2;
    const radius = point % 2 === 0 ? size : size * 0.38;
    const px = Math.cos(angle) * radius;
    const py = Math.sin(angle) * radius;
    if (point === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSky(ctx, dim, time, skyStars) {
  const top = dimmedRgb(PALETTE.skyTop, dim);
  const bottom = dimmedRgb(PALETTE.skyBottom, dim);
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  gradient.addColorStop(0, rgbString(top));
  gradient.addColorStop(1, rgbString(bottom));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // A field of faint stars that breathe almost too slowly to notice.
  for (const star of skyStars) {
    const twinkle = 0.5 + 0.5 * Math.sin(time * star.speed + star.phase);
    const alpha = (0.25 + 0.55 * twinkle) * (1 - dim * 0.6);
    ctx.fillStyle = `rgba(232, 228, 242, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMoon(ctx, dim, time) {
  const glowPulse = 1 + 0.02 * Math.sin(time * 0.4);
  const glow = ctx.createRadialGradient(
    CENTER.x, CENTER.y, 40,
    CENTER.x, CENTER.y, 210 * glowPulse,
  );
  glow.addColorStop(0, PALETTE.moonGlow);
  glow.addColorStop(1, 'rgba(244, 234, 210, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(CENTER.x - 220, CENTER.y - 220, 440, 440);

  ctx.save();
  ctx.globalAlpha = 1 - dim * 0.45;
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(CENTER.x, CENTER.y, 62, 0, Math.PI * 2);
  ctx.fill();
  // Two quiet craters, barely there.
  ctx.fillStyle = 'rgba(190, 175, 140, 0.5)';
  ctx.beginPath();
  ctx.arc(CENTER.x - 18, CENTER.y - 10, 9, 0, Math.PI * 2);
  ctx.arc(CENTER.x + 16, CENTER.y + 16, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRings(ctx, puzzle, dim, time, selectedRing) {
  for (let index = 0; index < RINGS.length; index += 1) {
    const ring = RINGS[index];
    const state = puzzle.rings[index];
    const trackAlpha = 0.16 * (1 - dim * 0.4);

    ctx.strokeStyle = `rgba(207, 211, 230, ${trackAlpha.toFixed(3)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(CENTER.x, CENTER.y, ring.radius, 0, Math.PI * 2);
    ctx.stroke();

    // Twelve small ticks, so a turn is visible even in the dark.
    for (let tick = 0; tick < 12; tick += 1) {
      const angle = (tick * Math.PI) / 6;
      const inner = ring.radius - 5;
      const outer = ring.radius + 5;
      ctx.strokeStyle = `rgba(207, 211, 230, ${(0.28 * (1 - dim * 0.4)).toFixed(3)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(CENTER.x + Math.cos(angle) * inner, CENTER.y + Math.sin(angle) * inner);
      ctx.lineTo(CENTER.x + Math.cos(angle) * outer, CENTER.y + Math.sin(angle) * outer);
      ctx.stroke();
    }

    // The ring's own star, glowing harder while it is still free.
    const position = starPosition(index, state.angle);
    const x = CENTER.x + position.x;
    const y = CENTER.y + position.y;
    const pulse = state.locked
      ? 1 + 0.25 * Math.max(0, 1 - state.settledAge / 1.6)
      : 1 + 0.12 * Math.sin(time * 1.4 + index * 2.1);
    const starAlpha = state.locked ? 1 : 0.9;
    ctx.save();
    ctx.globalAlpha = starAlpha * (1 - dim * 0.25);
    ctx.shadowColor = ring.glow;
    ctx.shadowBlur = state.locked ? 26 : 14;
    drawStarShape(ctx, x, y, 13 * pulse, ring.color);
    ctx.restore();

    // A settled ring wears a thin gold arc at the top, where it rests.
    if (state.locked) {
      ctx.save();
      ctx.strokeStyle = ring.color;
      ctx.globalAlpha = 0.85 * (1 - dim * 0.3);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(CENTER.x, CENTER.y, ring.radius, TOP_ANGLE - 0.22, TOP_ANGLE + 0.22);
      ctx.stroke();
      ctx.restore();
    }

    // The ring the keyboard has chosen wears a soft dotted halo.
    if (selectedRing === index && !state.locked) {
      ctx.save();
      ctx.strokeStyle = 'rgba(207, 211, 230, 0.4)';
      ctx.setLineDash([2, 9]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(CENTER.x, CENTER.y, ring.radius + 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawWords(ctx, text, x, y, size, color, weight = '400') {
  ctx.save();
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawHint(ctx, dim, hint) {
  ctx.save();
  ctx.globalAlpha = 1 - dim * 0.35;
  drawWords(ctx, hint, VIEW.width / 2, VIEW.height - 52, 19, PALETTE.textSoft);
  ctx.restore();
}

function drawTitle(ctx, dim, showSubtitle = true) {
  ctx.save();
  ctx.globalAlpha = 1 - dim * 0.2;
  drawWords(ctx, 'L U L L O C K', VIEW.width / 2, 54, 30, PALETTE.text, '600');
  if (showSubtitle) {
    drawWords(ctx, 'turn the rings until the stars rest at the top', VIEW.width / 2, 88, 16, PALETTE.textSoft);
  }
  ctx.restore();
}

function drawTitleScreen(ctx, dim) {
  ctx.save();
  ctx.fillStyle = `rgba(4, 6, 16, ${0.42 + dim * 0.2})`;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawWords(ctx, 'Lullock', VIEW.width / 2, 252, 54, PALETTE.text, '600');
  drawWords(ctx, 'a slow puzzle for switching off', VIEW.width / 2, 306, 20, PALETTE.textSoft);
  drawWords(ctx, 'Drag a ring to turn it, or choose a ring with 1  2  3', VIEW.width / 2, 392, 18, PALETTE.text);
  drawWords(ctx, 'and turn it with the arrow keys. Settle all three stars', VIEW.width / 2, 422, 18, PALETTE.text);
  drawWords(ctx, 'at the top, and the night will dim and quiet with you.', VIEW.width / 2, 452, 18, PALETTE.text);
  drawWords(ctx, 'click anywhere to begin', VIEW.width / 2, 528, 19, PALETTE.moon);
  ctx.restore();
}

function drawBreathing(ctx, breathing, dim, time) {
  const fullness = breathFullness(breathing);
  const radius = 62 + fullness * 92;
  const glow = ctx.createRadialGradient(
    CENTER.x, CENTER.y, radius * 0.4,
    CENTER.x, CENTER.y, radius + 60,
  );
  glow.addColorStop(0, 'rgba(217, 179, 106, 0.20)');
  glow.addColorStop(1, 'rgba(217, 179, 106, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(CENTER.x - radius - 70, CENTER.y - radius - 70, (radius + 70) * 2, (radius + 70) * 2);

  ctx.save();
  ctx.globalAlpha = 0.92;
  ctx.strokeStyle = '#d9b36a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(CENTER.x, CENTER.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(217, 179, 106, 0.10)';
  ctx.fill();
  ctx.restore();

  drawWords(ctx, breathLabel(breathing), VIEW.width / 2, CENTER.y - radius - 44, 30, PALETTE.text, '600');
  drawWords(ctx, breathCountLabel(breathing), VIEW.width / 2, CENTER.y + radius + 46, 17, PALETTE.textSoft);
  drawWords(ctx, 'let the night finish the work', VIEW.width / 2, VIEW.height - 52, 19, PALETTE.textSoft);
}

function drawEndScreen(ctx, dim, time) {
  ctx.save();
  ctx.fillStyle = `rgba(4, 6, 16, ${0.25 + dim * 0.25})`;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawWords(ctx, 'Sleep well.', VIEW.width / 2, 300, 46, PALETTE.text, '600');
  drawWords(ctx, 'the stars are home, the night is quiet', VIEW.width / 2, 356, 19, PALETTE.textSoft);
  const blink = 0.55 + 0.45 * Math.sin(time * 1.2);
  ctx.save();
  ctx.globalAlpha = blink;
  drawWords(ctx, 'press R to drift again', VIEW.width / 2, 452, 17, PALETTE.textSoft);
  ctx.restore();
  ctx.restore();
}

function drawVignette(ctx, dim) {
  const gradient = ctx.createRadialGradient(
    CENTER.x, CENTER.y, 300,
    CENTER.x, CENTER.y, 720,
  );
  gradient.addColorStop(0, 'rgba(4, 6, 16, 0)');
  gradient.addColorStop(1, `rgba(4, 6, 16, ${(0.34 + dim * 0.3).toFixed(3)})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

export function render(ctx, game) {
  const { dimmer, puzzle, breathing, screen, time, skyStars, selectedRing, muted } = game;
  const dim = dimmer.level;

  drawSky(ctx, dim, time, skyStars);
  drawMoon(ctx, dim, time);
  drawRings(ctx, puzzle, dim, time, screen === 'play' ? selectedRing : -1);

  if (screen === 'title') {
    drawTitleScreen(ctx, dim);
  } else if (screen === 'play') {
    drawTitle(ctx, dim);
    const settled = puzzle.rings.filter((ring) => ring.locked).length;
    const hint = settled === 0
      ? 'drag a ring, or press 1  2  3 then the arrow keys  ·  M mutes'
      : settled < 3
        ? `${settled} star${settled === 1 ? '' : 's'} home — the night grows darker and quieter`
        : 'all three stars home';
    drawHint(ctx, dim, hint);
  } else if (screen === 'breathing') {
    // No subtitle here: the outer ring's star rests exactly where it sits.
    drawTitle(ctx, dim, false);
    drawBreathing(ctx, breathing, dim, time);
  } else if (screen === 'end') {
    drawEndScreen(ctx, dim, time);
  }

  drawVignette(ctx, dim);

  if (muted) {
    ctx.save();
    ctx.globalAlpha = 0.8;
    drawWords(ctx, 'muted — press M for sound', VIEW.width - 130, 30, 14, PALETTE.textSoft);
    ctx.restore();
  }
}
