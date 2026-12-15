// Scene 4 — Garden Tea Party. Bunting overhead, a cloth-draped tea table,
// a frog enthroned on his lily pad and flowers going spare. Eight
// differences hide in the foliage: cherries, steam, spots and one
// conspicuously repainted blossom.

import {
  drawFlower, drawHeart, drawSparkle, drawStar, drawSteam, fillCircle,
  fillEllipse, fillRound, fillSkyGradient, roundRectPath, strokeLine,
} from './art-helpers.js';
import { hash01 } from './random.js';

const FLAG_COLORS = ['#ff5d73', '#ffc94d', '#2ec4b6', '#8b5ea3', '#ff8fab'];
const PETALS = ['#ff8fab', '#ffffff', '#c39bd3', '#ff5d73', '#ffb6c1'];

/** The cake on its stand: three cherries here, one in the twin. */
function drawCake(ctx, x, y, cherryCount) {
  fillEllipse(ctx, x, y + 26, 34, 7, '#d9d3c8');
  strokeLine(ctx, x, y + 26, x, y + 40, 5, '#8d8578');
  fillRound(ctx, x - 30, y - 4, 60, 30, 8, '#fff1d6');
  fillRound(ctx, x - 30, y - 4, 60, 12, 6, '#ff8fab');
  fillEllipse(ctx, x, y - 4, 30, 8, '#ffb6c1');
  for (let i = 0; i < cherryCount; i += 1) {
    const cx = x - 16 + i * 16;
    fillCircle(ctx, cx, y - 10, 6, '#c9184a');
    fillCircle(ctx, cx - 2, y - 12, 2, 'rgba(255,255,255,0.8)');
    strokeLine(ctx, cx, y - 14, cx + 3, y - 20, 2, '#3e7c4f');
  }
}

/** The whole garden party with its eight planted differences. */
export function drawGardenTea(ctx, changed, t) {
  const has = (id) => changed.has(id);

  fillSkyGradient(ctx, 0, 0, 640, 196, '#aee3f5', '#e8f7ee');
  fillCircle(ctx, 560, 66, 30, '#ffd94d');
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4;
    strokeLine(ctx, 560 + Math.cos(a) * 42, 66 + Math.sin(a) * 42, 560 + Math.cos(a) * 54, 66 + Math.sin(a) * 54, 4, '#ffd94d');
  }
  ctx.fillStyle = '#7fb069';
  ctx.fillRect(0, 150, 640, 330);
  ctx.fillStyle = '#8fc97f';
  for (let i = 0; i < 12; i += 1) {
    fillEllipse(ctx, 30 + i * 54, 204, 34, 15, '#8fc97f');
  }
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 10; i += 1) {
    fillEllipse(ctx, 40 + i * 66, 238 + (i % 2) * 22, 20, 7, 'rgba(255,255,255,0.18)');
  }
  ctx.fillStyle = '#6da35e';
  for (let i = 0; i < 9; i += 1) {
    const bx = 20 + i * 76;
    ctx.beginPath(); ctx.arc(bx, 120, 44, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(bx - 44, 118, 88, 40);
  }
  ctx.fillStyle = 'rgba(93,140,80,0.5)';
  for (let i = 0; i < 14; i += 1) {
    fillCircle(ctx, 26 + hash01(i * 3 + 1) * 590, 104 + hash01(i * 7 + 4) * 44, 5, 'rgba(93,140,80,0.55)');
    fillCircle(ctx, 40 + hash01(i * 5 + 9) * 560, 92 + hash01(i * 11 + 2) * 50, 3.4, '#e5534b');
  }

  // Bunting across the top: the fifth flag changes colour in the twin.
  ctx.beginPath();
  ctx.moveTo(0, 26);
  ctx.quadraticCurveTo(320, 96, 640, 26);
  ctx.strokeStyle = 'rgba(43,33,53,0.55)';
  ctx.lineWidth = 2.5; ctx.stroke();
  for (let i = 0; i < 11; i += 1) {
    const fx = 26 + i * 59;
    const fy = 34 + Math.sin((i / 10) * Math.PI) * 34;
    let color = FLAG_COLORS[i % FLAG_COLORS.length];
    if (has('bunting-flag') && i === 5) color = '#3e7cb1';
    ctx.beginPath();
    ctx.moveTo(fx - 13, fy); ctx.lineTo(fx + 13, fy); ctx.lineTo(fx, fy + 26);
    ctx.closePath();
    ctx.fillStyle = color; ctx.fill();
  }

  // Bird on the hedge branch, crest feather present or not.
  strokeLine(ctx, 60, 96, 176, 78, 5, '#5d3d24');
  fillEllipse(ctx, 128, 82, 24, 16, '#5aa9e6');
  fillCircle(ctx, 148, 70, 12, '#5aa9e6');
  ctx.beginPath(); ctx.moveTo(158, 66); ctx.lineTo(174, 71); ctx.lineTo(158, 76); ctx.closePath();
  ctx.fillStyle = '#f28b3c'; ctx.fill();
  fillCircle(ctx, 151, 68, 2.6, '#2b2135');
  fillEllipse(ctx, 116, 84, 13, 8, '#8fc7f2', -0.4);
  strokeLine(ctx, 104, 90, 88, 104, 5, '#3e6fa8');
  if (!has('bird-crest')) {
    ctx.beginPath();
    ctx.moveTo(144, 60); ctx.quadraticCurveTo(140, 44, 132, 40);
    ctx.quadraticCurveTo(148, 44, 150, 58);
    ctx.closePath();
    ctx.fillStyle = '#ff5d73'; ctx.fill();
  }

  // Butterfly drifting upper right: two wing dots become four.
  const bx = 512 + Math.sin(t * 0.9) * 8;
  const by = 168 + Math.sin(t * 1.7) * 6;
  const wingFlap = 0.55 + Math.sin(t * 10) * 0.18;
  ctx.save();
  ctx.translate(bx, by);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side * wingFlap, 1);
    fillEllipse(ctx, 16, -8, 18, 12, '#8b5ea3', -0.5);
    fillEllipse(ctx, 15, 9, 15, 10, '#b07cc6', 0.5);
    ctx.restore();
  }
  fillEllipse(ctx, 0, 0, 4.5, 13, '#2b2135');
  const dots = has('butterfly-dots') ? 4 : 2;
  for (let i = 0; i < dots; i += 1) {
    const side = i % 2 === 0 ? -1 : 1;
    const row = Math.floor(i / 2);
    fillCircle(ctx, side * (8 + row * 7), row === 0 ? -8 : 8, 3, '#fff6e9');
  }
  strokeLine(ctx, -2, -12, -8, -20, 2, '#2b2135');
  strokeLine(ctx, 2, -12, 8, -20, 2, '#2b2135');
  ctx.restore();

  // Tea table with cloth, teapot, cups and cake.
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(236, 386, 12, 66); ctx.fillRect(392, 386, 12, 66);
  fillRound(ctx, 216, 336, 208, 58, 10, '#fff6e9');
  ctx.fillStyle = '#e5534b';
  for (let i = 0; i < 6; i += 1) ctx.fillRect(226 + i * 34, 336, 16, 58);
  ctx.fillStyle = 'rgba(229,83,75,0.35)';
  ctx.fillRect(216, 336, 208, 10);
  const potColor = '#5da85f';
  fillEllipse(ctx, 268, 322, 26, 19, potColor);
  fillCircle(ctx, 268, 306, 8, potColor);
  ctx.beginPath(); ctx.arc(244, 316, 11, Math.PI * 0.6, Math.PI * 1.45);
  ctx.strokeStyle = potColor; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.arc(293, 316, 10, -Math.PI * 0.45, Math.PI * 0.55); ctx.stroke();
  if (!has('teapot-steam')) drawSteam(ctx, 268, 294, 0.75, t);
  drawCake(ctx, 348, 308, has('cake-cherry') ? 1 : 3);
  fillRound(ctx, 306, 326, 20, 14, 4, '#5aa9e6');
  fillRound(ctx, 382, 330, 20, 14, 4, '#ff8fab');
  fillEllipse(ctx, 238, 348, 14, 5, '#d9d3c8');
  fillEllipse(ctx, 402, 352, 14, 5, '#d9d3c8');
  fillRound(ctx, 228, 338, 20, 12, 4, '#fff6e9');
  fillRound(ctx, 394, 342, 20, 12, 4, '#fff6e9');

  // Lily pond with the frog: three back spots here, one in the twin.
  fillEllipse(ctx, 128, 436, 104, 38, '#7fc4d9');
  fillEllipse(ctx, 128, 436, 86, 30, '#9ad2e6');
  fillEllipse(ctx, 84, 424, 30, 12, '#5da85f');
  fillEllipse(ctx, 176, 446, 34, 13, '#5da85f');
  fillEllipse(ctx, 128, 430, 26, 17, '#6fbf73');
  fillCircle(ctx, 112, 414, 10, '#6fbf73');
  fillCircle(ctx, 144, 414, 10, '#6fbf73');
  fillCircle(ctx, 112, 412, 5.5, '#ffffff');
  fillCircle(ctx, 144, 412, 5.5, '#ffffff');
  fillCircle(ctx, 112, 413, 2.8, '#2b2135');
  fillCircle(ctx, 144, 413, 2.8, '#2b2135');
  ctx.beginPath(); ctx.arc(128, 422, 12, Math.PI * 0.15, Math.PI * 0.85);
  ctx.strokeStyle = '#2b2135'; ctx.lineWidth = 2.2; ctx.stroke();
  const spots = has('frog-spots') ? 1 : 3;
  for (let i = 0; i < spots; i += 1) {
    fillCircle(ctx, 114 + i * 13, 434 + (i % 2) * 5, 3.6, '#3e7c4f');
  }
  drawHeart(ctx, 196, 404, 0.55, '#ff5d73');
  drawSparkle(ctx, 74, 448, 6, '#ffffff');

  // Watering can: sage green here, coral in the twin.
  const canColor = has('can-color') ? '#e5534b' : '#7fae5f';
  ctx.save();
  ctx.translate(532, 420);
  fillRound(ctx, -26, -6, 52, 38, 10, canColor);
  ctx.beginPath(); ctx.arc(-26, 12, 16, Math.PI * 0.55, Math.PI * 1.45);
  ctx.strokeStyle = canColor; ctx.lineWidth = 8; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(24, 4); ctx.lineTo(52, -10); ctx.lineTo(56, 2); ctx.lineTo(26, 16);
  ctx.closePath(); ctx.fillStyle = canColor; ctx.fill();
  fillRound(ctx, -8, -18, 16, 12, 5, canColor);
  ctx.beginPath(); ctx.arc(0, -12, 15, Math.PI, Math.PI * 2);
  ctx.strokeStyle = canColor; ctx.lineWidth = 5; ctx.stroke();
  for (let i = 0; i < 4; i += 1) {
    const dx = 58 + (i % 2) * 7;
    strokeLine(ctx, dx, 4 + i * 6, dx + 4, 18 + i * 6, 2, '#5aa9e6');
  }
  ctx.restore();

  // A round garden tree and stepping stones across the lawn.
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(596, 258, 12, 44);
  fillCircle(ctx, 602, 226, 34, '#5da85f');
  fillCircle(ctx, 572, 244, 24, '#6fbf73');
  fillCircle(ctx, 632, 244, 24, '#6fbf73');
  fillCircle(ctx, 602, 210, 22, '#7fc97f');
  fillCircle(ctx, 590, 222, 4, '#e5534b');
  fillCircle(ctx, 616, 234, 4, '#e5534b');
  fillCircle(ctx, 602, 246, 4, '#ff8fab');
  for (const [sx, sy] of [[470, 356], [438, 374], [404, 390]]) {
    fillEllipse(ctx, sx, sy, 16, 7, '#cfd8dc');
  }

  // Flower beds: one blossom among the pinks changes colour.
  for (let i = 0; i < 9; i += 1) {
    const fx = 30 + i * 72;
    const bedIndex = i;
    let petal = PETALS[i % PETALS.length];
    if (has('bed-flower') && bedIndex === 6) petal = '#f28b3c';
    drawFlower(ctx, fx, 448, 1, petal, '#ffc94d');
    drawFlower(ctx, fx + 34, 462, 0.8, PETALS[(i + 2) % PETALS.length], '#fff6e9');
  }
  // Tall sunflower at the left edge.
  strokeLine(ctx, 36, 452, 36, 300, 6, '#3e7c4f');
  fillEllipse(ctx, 24, 380, 14, 8, '#3e7c4f', -0.6);
  fillEllipse(ctx, 50, 352, 14, 8, '#3e7c4f', 0.6);
  for (let i = 0; i < 10; i += 1) {
    const a = (i * Math.PI) / 5;
    fillEllipse(ctx, 36 + Math.cos(a) * 26, 282 + Math.sin(a) * 26, 13, 8, '#ffc94d', a);
  }
  fillCircle(ctx, 36, 282, 19, '#8a5a33');
  fillCircle(ctx, 30, 276, 3, '#a9764a');
  fillCircle(ctx, 42, 286, 3, '#a9764a');
  fillCircle(ctx, 36, 290, 3, '#a9764a');
  drawStar(ctx, 604, 300, 8, '#ffd94d');

  roundRectPath(ctx, 2, 2, 636, 476, 10);
  ctx.strokeStyle = 'rgba(43,33,53,0.35)';
  ctx.lineWidth = 4;
  ctx.stroke();
}
