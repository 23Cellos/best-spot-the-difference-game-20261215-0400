// Scene 6 — Starlight Observatory. The final hunt: a great telescope, a
// ringed planet on a string, a robot assistant and a desk of charts. Ten
// small differences for the keenest eyes — crater counts, constellation
// dots, a stripe, a leaf, an eye.

import {
  drawSparkle, drawStar, fillCircle, fillEllipse, fillRound, fillSkyGradient,
  roundRectPath, strokeLine,
} from './art-helpers.js';
import { hash01 } from './random.js';

/** The great telescope on its mount, striped tube aimed at the slit. */
function drawTelescope(ctx, has) {
  ctx.save();
  ctx.translate(336, 300);
  ctx.rotate(-0.62);
  fillRound(ctx, -118, -21, 236, 42, 18, '#8b5ea3');
  if (!has('scope-stripe')) fillRound(ctx, -30, -21, 34, 42, 8, '#ffc94d');
  else fillRound(ctx, -30, -21, 34, 42, 8, '#2ec4b6');
  fillRound(ctx, -128, -27, 26, 54, 12, '#5d4a72');
  fillCircle(ctx, -115, 0, 13, '#bfe8f2');
  fillRound(ctx, 78, -27, 44, 54, 14, '#5d4a72');
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(300, 392); ctx.lineTo(340, 282); ctx.lineTo(378, 392);
  ctx.closePath();
  ctx.fillStyle = '#3d315e'; ctx.fill();
  ctx.strokeStyle = '#2b2135'; ctx.lineWidth = 4; ctx.stroke();
  fillCircle(ctx, 340, 284, 14, '#ffc94d');
  strokeLine(ctx, 352, 288, 392, 316, 5, '#2b2135');
  fillCircle(ctx, 396, 318, 7, '#e5534b');
  fillRound(ctx, 292, 388, 96, 12, 6, '#2b2135');
}

/** The robot assistant: one cyan eye here, one amber eye in the twin. */
function drawRobot(ctx, has, t) {
  ctx.save();
  ctx.translate(552, 336);
  fillRound(ctx, -30, -64, 60, 52, 16, '#7f8c9b');
  fillRound(ctx, -22, -56, 44, 32, 10, '#2b3a4d');
  fillCircle(ctx, -10, -40, 6, has('robot-eye') ? '#ffb84d' : '#7fe7dc');
  fillCircle(ctx, 12, -40, 6, has('robot-eye') ? '#ffb84d' : '#7fe7dc');
  const blink = Math.sin(t * 0.7) > 0.97;
  if (blink) {
    strokeLine(ctx, -16, -40, -4, -40, 3, '#7fe7dc');
    strokeLine(ctx, 6, -40, 18, -40, 3, '#7fe7dc');
  }
  ctx.beginPath(); ctx.arc(1, -28, 8, Math.PI * 0.15, Math.PI * 0.85);
  ctx.strokeStyle = '#7fe7dc'; ctx.lineWidth = 2.5; ctx.stroke();
  strokeLine(ctx, 0, -64, 0, -80, 3, '#2b2135');
  fillCircle(ctx, 0, -84, 6, '#7fe7dc');
  fillRound(ctx, -24, -10, 48, 52, 12, '#8fa3b8');
  fillCircle(ctx, 0, 12, 9, '#ffc94d');
  drawStar(ctx, 0, 12, 7, '#2b2135');
  ctx.beginPath(); ctx.arc(-36, 2, 16, Math.PI * 0.3, Math.PI * 1.4);
  ctx.strokeStyle = '#8fa3b8'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.arc(36, 2, 16, -Math.PI * 0.4, Math.PI * 0.7);
  ctx.stroke();
  strokeLine(ctx, -14, 42, -18, 66, 7, '#7f8c9b');
  strokeLine(ctx, 14, 42, 18, 66, 7, '#7f8c9b');
  fillEllipse(ctx, -18, 70, 12, 6, '#2b2135');
  fillEllipse(ctx, 18, 70, 12, 6, '#2b2135');
  ctx.restore();
}

/** The observatory interior with its ten planted differences. */
export function drawObservatory(ctx, changed, t) {
  const has = (id) => changed.has(id);

  fillSkyGradient(ctx, 0, 0, 640, 480, '#2a2350', '#4d3f72');
  ctx.beginPath();
  ctx.arc(320, 430, 330, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = '#1d1838'; ctx.fill();
  ctx.beginPath();
  ctx.arc(320, 430, 330, Math.PI, Math.PI * 2);
  ctx.strokeStyle = '#5d4a8a'; ctx.lineWidth = 6; ctx.stroke();

  // The dome slit with starry sky.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(300, 16); ctx.lineTo(352, 16); ctx.lineTo(430, 190); ctx.lineTo(378, 190);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = '#14102e';
  ctx.fillRect(280, 0, 200, 220);
  for (let i = 0; i < 14; i += 1) {
    drawSparkle(ctx, 296 + hash01(i * 3 + 6) * 130, 24 + hash01(i * 9 + 1) * 150, 3 + hash01(i * 5) * 3.4, '#dfe9ff');
  }
  ctx.restore();
  strokeLine(ctx, 300, 16, 378, 190, 5, '#5d4a8a');
  strokeLine(ctx, 352, 16, 430, 190, 5, '#5d4a8a');
  fillRound(ctx, 292, 8, 68, 12, 6, '#5d4a8a');

  // Wall star decals: an extra one twinkles in the twin.
  for (const [sx, sy] of [[120, 120], [180, 196], [492, 110], [540, 184], [96, 250]]) {
    drawSparkle(ctx, sx, sy, 9, '#8b7cc6');
  }
  if (has('wall-star')) drawSparkle(ctx, 452, 236, 10, '#ffc94d');
  else drawSparkle(ctx, 452, 236, 10, '#8b7cc6');

  // Ringed planet hanging from the dome.
  strokeLine(ctx, 132, 0, 132, 96, 2, 'rgba(217,201,163,0.8)');
  ctx.save();
  ctx.translate(132, 128);
  ctx.rotate(-0.32);
  fillEllipse(ctx, 0, 0, 66, 17, has('planet-ring') ? '#ff8fab' : '#2ec4b6');
  fillCircle(ctx, 0, 0, 30, '#f5a85c');
  fillEllipse(ctx, -8, -6, 16, 9, '#e08a4e');
  fillEllipse(ctx, 10, 8, 12, 7, '#e08a4e');
  ctx.beginPath(); ctx.ellipse(0, 0, 66, 17, 0, 0, Math.PI * 2);
  ctx.strokeStyle = has('planet-ring') ? '#ffb6c1' : '#7fe7dc'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, 54, 12, 0, Math.PI * 0.05, Math.PI * 0.95);
  ctx.strokeStyle = 'rgba(43,33,53,0.35)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  fillCircle(ctx, 132, 128, 4, '#2b2135');

  // Astronaut plush on the shelf, chest patch changing colour.
  fillRound(ctx, 58, 264, 150, 10, 4, '#5d4a8a');
  ctx.save();
  ctx.translate(96, 238);
  fillRound(ctx, -16, -6, 32, 30, 9, '#e8ecf2');
  fillCircle(ctx, 0, -16, 15, '#e8ecf2');
  fillCircle(ctx, 0, -16, 10, '#3e6fa8');
  fillCircle(ctx, -3, -18, 4, '#bfe8f2');
  fillRound(ctx, -24, 0, 9, 24, 4, '#e8ecf2');
  fillRound(ctx, 15, 0, 9, 24, 4, '#e8ecf2');
  fillRound(ctx, -5, 2, 13, 12, 3, has('plush-patch') ? '#ff5d73' : '#2ec4b6');
  ctx.restore();
  // Rocket model beside the plush: cabin light on or off.
  ctx.save();
  ctx.translate(170, 240);
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.quadraticCurveTo(11, -12, 11, 16); ctx.lineTo(-11, 16); ctx.quadraticCurveTo(-11, -12, 0, -34);
  ctx.closePath(); ctx.fillStyle = '#e5534b'; ctx.fill();
  fillCircle(ctx, 0, -4, 6, has('rocket-window') ? '#bfe8f2' : '#ffd94d');
  if (!has('rocket-window')) fillCircle(ctx, 0, -4, 3, '#fff6e9');
  ctx.beginPath(); ctx.moveTo(-11, 8); ctx.lineTo(-20, 22); ctx.lineTo(-9, 22); ctx.closePath();
  ctx.fillStyle = '#b5533c'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(11, 8); ctx.lineTo(20, 22); ctx.lineTo(9, 22); ctx.closePath(); ctx.fill();
  ctx.restore();

  // Potted plant with a leaf that comes and goes.
  ctx.save();
  ctx.translate(84, 420);
  ctx.beginPath(); ctx.moveTo(-22, -6); ctx.lineTo(22, -6); ctx.lineTo(16, 34); ctx.lineTo(-16, 34); ctx.closePath();
  ctx.fillStyle = '#b5533c'; ctx.fill();
  ctx.fillRect(-22, -12, 44, 8);
  const leafCount = has('plant-leaf') ? 5 : 6;
  for (let i = 0; i < leafCount; i += 1) {
    const a = -Math.PI / 2 + (i - (leafCount - 1) / 2) * 0.42;
    const lx = Math.sin(a) * -30;
    const ly = -12 + Math.cos(a) * -30 + 12;
    ctx.beginPath();
    ctx.ellipse(lx * 0.9, ly - 12, 7, 15, a * 0.5, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 ? '#5da85f' : '#6fbf73';
    ctx.fill();
  }
  ctx.restore();

  drawTelescope(ctx, has);

  // Desk with star chart, books and the moon model.
  fillRound(ctx, 176, 404, 300, 14, 6, '#5d4a8a');
  ctx.fillRect(192, 418, 12, 44); ctx.fillRect(448, 418, 12, 44);
  fillRound(ctx, 188, 362, 104, 44, 4, '#fff6e9');
  const chartStarCount = has('chart-stars') ? 4 : 7;
  const chartPts = [];
  for (let i = 0; i < chartStarCount; i += 1) {
    const px = 202 + hash01(i * 13 + 20) * 74;
    const py = 372 + hash01(i * 17 + 30) * 24;
    chartPts.push([px, py]);
    drawSparkle(ctx, px, py, 4.5, '#8b5ea3');
  }
  ctx.beginPath();
  chartPts.forEach(([px, py], i) => { if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
  ctx.strokeStyle = 'rgba(139,94,163,0.6)';
  ctx.lineWidth = 1.8; ctx.stroke();
  strokeLine(ctx, 198, 354, 282, 354, 2, 'rgba(139,94,163,0.5)');
  strokeLine(ctx, 198, 360, 260, 360, 2, 'rgba(139,94,163,0.4)');

  // Book stack: the middle spine changes colour.
  const spineColors = ['#e5534b', has('book-spine') ? '#5aa9e6' : '#ffc94d', '#3e9e6b'];
  spineColors.forEach((c, i) => {
    fillRound(ctx, 306, 392 - i * 13, 52, 12, 3, c);
    ctx.fillStyle = 'rgba(255,246,233,0.8)';
    ctx.fillRect(312, 396 - i * 13, 40, 3);
  });

  // Moon model on its stand: craters come and go.
  strokeLine(ctx, 420, 404, 420, 384, 5, '#2b2135');
  fillCircle(ctx, 420, 358, 27, '#e8e2d4');
  fillCircle(ctx, 420, 358, 27, 'rgba(43,33,53,0.08)');
  const craterCount = has('moon-crater') ? 1 : 3;
  for (let i = 0; i < craterCount; i += 1) {
    fillCircle(ctx, 406 + i * 13, 348 + (i % 2) * 14, 5.5 - i, '#c9c0aa');
  }
  ctx.beginPath(); ctx.arc(420, 358, 27, 0, Math.PI * 2);
  ctx.strokeStyle = '#8d8578'; ctx.lineWidth = 2.5; ctx.stroke();
  fillRound(ctx, 404, 402, 32, 6, 3, '#2b2135');

  drawRobot(ctx, has, t);

  // Floor sheen.
  ctx.fillStyle = 'rgba(255,246,233,0.05)';
  ctx.beginPath(); ctx.ellipse(320, 466, 300, 16, 0, 0, Math.PI * 2); ctx.fill();

  roundRectPath(ctx, 2, 2, 636, 476, 10);
  ctx.strokeStyle = 'rgba(255,246,233,0.22)';
  ctx.lineWidth = 4;
  ctx.stroke();
}
