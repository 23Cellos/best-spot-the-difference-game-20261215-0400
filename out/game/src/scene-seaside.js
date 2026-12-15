// Scene 2 — Seaside Picnic. Sun, stripey umbrella, a sailboat, a lighthouse
// spit and lunch on a checked blanket. Eight differences: one umbrella stripe
// repainted, a gull too many, a kite bow gone, seeds eaten off the melon.

import {
  drawCloud, drawFlower, drawGull, drawHeart, drawStar, fillCircle, fillEllipse,
  fillRound, fillSkyGradient, roundRectPath, strokeLine,
} from './art-helpers.js';
import { hash01 } from './random.js';

/** The striped beach umbrella, tilted; one panel repaints a stripe. */
function drawUmbrella(ctx, has) {
  ctx.save();
  ctx.translate(228, 262);
  ctx.rotate(-0.1);
  const stripeColors = ['#e5534b', '#fff6e9', '#e5534b', '#fff6e9', '#e5534b', '#fff6e9', '#e5534b', '#fff6e9'];
  if (has('umbrella-stripe')) stripeColors[2] = '#3e7cb1';
  for (let i = 0; i < 8; i += 1) {
    const a0 = Math.PI + (i * Math.PI) / 8;
    const a1 = a0 + Math.PI / 8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 118, a0, a1);
    ctx.closePath();
    ctx.fillStyle = stripeColors[i];
    ctx.fill();
  }
  ctx.beginPath(); ctx.arc(0, 0, 118, Math.PI, Math.PI * 2);
  ctx.strokeStyle = 'rgba(43,33,53,0.25)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  strokeLine(ctx, 236, 258, 262, 408, 6, '#8a5a33');
  fillCircle(ctx, 228, 140, 7, '#e5534b');
  strokeLine(ctx, 228, 140, 228, 152, 4, '#2b2135');
}

/** A little sailboat riding the waves, pennant flying (or not). */
function drawSailboat(ctx, has, t) {
  const bob = Math.sin(t * 1.4) * 3;
  ctx.save();
  ctx.translate(478, 252 + bob);
  ctx.beginPath();
  ctx.moveTo(-58, 18); ctx.lineTo(58, 18); ctx.lineTo(40, 44); ctx.lineTo(-38, 44);
  ctx.closePath();
  ctx.fillStyle = '#b5533c'; ctx.fill();
  ctx.fillRect(-58, 12, 116, 9);
  ctx.fillStyle = '#d97557'; ctx.fillRect(-58, 12, 116, 4);
  strokeLine(ctx, 0, 16, 0, -78, 5, '#5d3d24');
  ctx.beginPath();
  ctx.moveTo(4, -72); ctx.lineTo(52, 10); ctx.lineTo(4, 10);
  ctx.closePath();
  ctx.fillStyle = '#fff6e9'; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(4, -40); ctx.lineTo(34, 10); ctx.lineTo(4, 10);
  ctx.closePath();
  ctx.fillStyle = has('sail-stripe') ? '#2ec4b6' : '#e5534b';
  ctx.fill();
  if (!has('sail-stripe')) {
    ctx.beginPath();
    ctx.moveTo(0, -78); ctx.lineTo(26, -70); ctx.lineTo(0, -62);
    ctx.closePath();
    ctx.fillStyle = '#ffc94d'; ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 3;
  for (const [wx, wy] of [[420, 306], [500, 318], [556, 300]]) {
    ctx.beginPath(); ctx.arc(wx, wy, 14, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  }
}

/** The whole beach picture with its eight planted differences. */
export function drawSeasidePicnic(ctx, changed, t) {
  const has = (id) => changed.has(id);

  fillSkyGradient(ctx, 0, 0, 640, 250, '#5fb4dd', '#bfe8f2');
  fillCircle(ctx, 84, 72, 34, '#ffd94d');
  fillCircle(ctx, 84, 72, 44, 'rgba(255,217,77,0.3)');
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4 + t * 0.05;
    strokeLine(ctx, 84 + Math.cos(a) * 52, 72 + Math.sin(a) * 52, 84 + Math.cos(a) * 66, 72 + Math.sin(a) * 66, 4, '#ffd94d');
  }
  drawCloud(ctx, 300, 62, 1, 'rgba(255,255,255,0.95)');
  drawCloud(ctx, 470, 44, 0.8, 'rgba(255,255,255,0.9)');
  drawCloud(ctx, 180, 108, 0.65, 'rgba(255,255,255,0.85)');

  drawGull(ctx, 250, 84, 1.1, '#33526b');
  drawGull(ctx, 392, 118, 0.95, '#33526b');
  drawGull(ctx, 540, 150, 1.15, '#33526b');
  if (has('extra-gull')) drawGull(ctx, 342, 66, 1.0, '#33526b');

  // Kite with a bow on its tail.
  ctx.save();
  ctx.translate(566, 96);
  ctx.rotate(0.3 + Math.sin(t * 1.1) * 0.05);
  ctx.beginPath();
  ctx.moveTo(0, -34); ctx.lineTo(24, 0); ctx.lineTo(0, 34); ctx.lineTo(-24, 0);
  ctx.closePath();
  ctx.fillStyle = '#e5534b'; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -34); ctx.lineTo(24, 0); ctx.lineTo(0, 0);
  ctx.closePath(); ctx.fillStyle = '#ffc94d'; ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(566, 130);
  ctx.quadraticCurveTo(540 + Math.sin(t * 1.6) * 6, 176, 522, 196);
  ctx.strokeStyle = 'rgba(43,33,53,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  if (!has('kite-bow')) {
    ctx.beginPath();
    ctx.moveTo(522, 196); ctx.lineTo(510, 186); ctx.lineTo(512, 206); ctx.closePath();
    ctx.fillStyle = '#ffc94d'; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(522, 196); ctx.lineTo(534, 186); ctx.lineTo(532, 206); ctx.closePath();
    ctx.fill();
  }

  // Sea and sand.
  fillSkyGradient(ctx, 0, 232, 640, 104, '#3e9dbd', '#63c3cf');
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 7; i += 1) {
    const wy = 252 + hash01(i * 4 + 2) * 70;
    const wx = 190 + hash01(i * 9 + 5) * 420;
    ctx.beginPath(); ctx.arc(wx, wy, 16, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  }
  ctx.fillStyle = '#f4d98c';
  ctx.beginPath(); ctx.moveTo(0, 330);
  ctx.quadraticCurveTo(320, 306, 640, 334);
  ctx.lineTo(640, 480); ctx.lineTo(0, 480);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.moveTo(0, 330);
  ctx.quadraticCurveTo(320, 306, 640, 334);
  ctx.quadraticCurveTo(320, 316, 0, 338);
  ctx.closePath(); ctx.fill();

  // Lighthouse on its spit: three red bands here, two in the twin.
  ctx.save();
  ctx.translate(66, 318);
  ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(30, 0); ctx.lineTo(22, -18); ctx.lineTo(-22, -18); ctx.closePath();
  ctx.fillStyle = '#9a8f82'; ctx.fill();
  const bandCount = has('lighthouse-band') ? 2 : 3;
  for (let i = 0; i < 4; i += 1) {
    const yTop = -94 + i * 19;
    const wTop = 17 - i * 1.6;
    ctx.beginPath();
    ctx.moveTo(-wTop, yTop); ctx.lineTo(wTop, yTop); ctx.lineTo(wTop - 1.6, yTop + 19); ctx.lineTo(-wTop + 1.6, yTop + 19);
    ctx.closePath();
    ctx.fillStyle = i < bandCount && i % 2 === 0 ? '#e5534b' : (i === 3 ? '#fff6e9' : '#fff6e9');
    if (i === bandCount) ctx.fillStyle = '#fff6e9';
    ctx.fill();
  }
  ctx.fillStyle = '#2b2135';
  ctx.fillRect(-11, -112, 22, 18);
  ctx.beginPath(); ctx.moveTo(-16, -112); ctx.lineTo(16, -112); ctx.lineTo(0, -128); ctx.closePath();
  ctx.fillStyle = '#b5533c'; ctx.fill();
  fillCircle(ctx, 0, -103, 5, '#ffd94d');
  ctx.restore();

  drawSailboat(ctx, has, t);
  drawUmbrella(ctx, has);

  // Checked picnic blanket with cooler and melon.
  ctx.save();
  ctx.translate(330, 436);
  ctx.transform(1, 0, -0.06, 0.42, 0, 0);
  fillRound(ctx, -128, -58, 256, 116, 10, '#fff6e9');
  ctx.fillStyle = '#e5534b';
  for (let i = 0; i < 8; i += 1) if (i % 2 === 0) ctx.fillRect(-128 + i * 32, -58, 16, 116);
  for (let i = 0; i < 4; i += 1) if (i % 2 === 1) ctx.fillRect(-128, -58 + i * 29, 256, 14);
  ctx.restore();
  fillRound(ctx, 278, 398, 66, 44, 8, '#3e7cb1');
  fillRound(ctx, 273, 388, 76, 18, 9, has('cooler-lid') ? '#2ec4b6' : '#e5534b');
  fillRound(ctx, 300, 380, 22, 10, 5, '#2b2135');
  strokeLine(ctx, 322, 388, 334, 372, 4, '#ffc94d');
  fillEllipse(ctx, 396, 436, 34, 22, '#f28b82');
  fillEllipse(ctx, 396, 432, 27, 17, '#e5534b');
  ctx.fillStyle = '#5d2b33';
  const seeds = has('melon-seeds') ? 2 : 5;
  for (let i = 0; i < seeds; i += 1) {
    fillEllipse(ctx, 382 + (i % 3) * 13, 426 + Math.floor(i / 3) * 10, 2.6, 3.6, '#5d2b33');
  }
  drawHeart(ctx, 252, 452, 0.8, '#e5534b');
  fillRound(ctx, 356, 402, 34, 26, 5, '#ffc94d');
  fillRound(ctx, 356, 402, 34, 9, 4, '#e5534b');

  // Sandcastle with its flag.
  ctx.fillStyle = '#e8c97e';
  ctx.fillRect(496, 416, 88, 40);
  ctx.fillRect(488, 430, 22, 26); ctx.fillRect(578, 430, 22, 26);
  ctx.fillRect(528, 392, 24, 26);
  ctx.fillStyle = '#d9b96e';
  for (let i = 0; i < 4; i += 1) ctx.fillRect(496 + i * 22, 408, 10, 8);
  strokeLine(ctx, 540, 392, 540, 362, 3, '#8a5a33');
  ctx.beginPath();
  ctx.moveTo(540, 362); ctx.lineTo(566, 370); ctx.lineTo(540, 379);
  ctx.closePath();
  ctx.fillStyle = has('castle-flag') ? '#ff5d73' : '#ffc94d'; ctx.fill();

  // Bucket, spade and a starfish.
  ctx.beginPath();
  ctx.moveTo(150, 424); ctx.lineTo(186, 424); ctx.lineTo(182, 456); ctx.lineTo(154, 456);
  ctx.closePath();
  ctx.fillStyle = '#2ec4b6'; ctx.fill();
  ctx.fillStyle = '#25a99b'; ctx.fillRect(150, 424, 36, 8);
  ctx.beginPath(); ctx.arc(168, 424, 15, Math.PI, Math.PI * 2);
  ctx.strokeStyle = '#2b2135'; ctx.lineWidth = 3; ctx.stroke();
  strokeLine(ctx, 196, 436, 222, 458, 5, '#e5534b');
  ctx.beginPath(); ctx.moveTo(222, 450); ctx.lineTo(236, 462); ctx.lineTo(216, 466); ctx.closePath();
  ctx.fillStyle = '#e5534b'; ctx.fill();
  drawStar(ctx, 452, 452, 15, '#f28b82', 0.3);
  drawFlower(ctx, 96, 452, 0.9, '#ff8fab', '#ffc94d');
  drawFlower(ctx, 612, 430, 0.8, '#ffffff', '#ff5d73');

  roundRectPath(ctx, 2, 2, 636, 476, 10);
  ctx.strokeStyle = 'rgba(43,33,53,0.35)';
  ctx.lineWidth = 4;
  ctx.stroke();
}
