// Scene 1 — The Reading Room. A lamplit library at night: tall shelves, a
// sleeping cat, a wall clock, a globe and Earl Grey going cold. Six gentle
// differences teach the hunt: a missing book, a changed hour, a full moon.

import {
  drawBook, drawCloud, drawCrescentMoon, drawSleepingCat, drawStar, drawSteam,
  fillCircle, fillEllipse, fillRound, fillSkyGradient, roundRectPath, strokeLine,
} from './art-helpers.js';
import { hash01 } from './random.js';

const BOOK_COLORS = ['#c94f5e', '#3e7cb1', '#e0a458', '#6a9a5b', '#8b5ea3', '#d97557', '#4d8f8a', '#b5533c'];

/** One shelf of upright books; `skip` leaves a gap (the missing-book change). */
function drawBookShelf(ctx, x, y, w, skipIndex) {
  fillRound(ctx, x - 8, y - 10, w + 16, 10, 3, '#5d3d24');
  let bx = x;
  const total = Math.floor(w / 26);
  for (let i = 0; i < total; i += 1) {
    const bw = 18 + hash01(i * 7 + x) * 8;
    const bh = 74 + hash01(i * 13 + y) * 22;
    if (i === skipIndex) { bx += bw + 6; continue; }
    const lean = i === skipIndex + 1 ? 0.12 : 0;
    ctx.save();
    ctx.translate(bx + bw / 2, y + 96);
    ctx.rotate(lean);
    drawBook(ctx, -bw / 2, -bh, bw, bh, BOOK_COLORS[i % BOOK_COLORS.length], 'rgba(255,246,233,0.75)');
    ctx.restore();
    bx += bw + 3 + hash01(i * 3 + w) * 3;
  }
  fillRound(ctx, x - 8, y + 96, w + 16, 10, 3, '#5d3d24');
}

/** The room itself: window, shelves, clock, globe, chair, cat and tea table. */
export function drawReadingRoom(ctx, changed, t) {
  const has = (id) => changed.has(id);

  fillSkyGradient(ctx, 0, 0, 640, 480, '#7c5a44', '#5d4231');
  ctx.fillStyle = '#74452b';
  ctx.fillRect(0, 392, 640, 88);
  ctx.strokeStyle = 'rgba(40,22,10,0.35)';
  ctx.lineWidth = 2;
  for (let x = 20; x < 640; x += 64) { ctx.beginPath(); ctx.moveTo(x, 392); ctx.lineTo(x - 18, 480); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,220,170,0.12)';
  for (let y = 408; y < 480; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(640, y); ctx.stroke(); }

  // Window with the night outside.
  fillRound(ctx, 30, 34, 158, 186, 8, '#3c2c1e');
  fillRound(ctx, 38, 42, 142, 170, 6, '#27355e');
  drawCloud(ctx, 62, 78, 0.7, 'rgba(220,226,245,0.85)');
  drawCloud(ctx, 116, 176, 0.55, 'rgba(220,226,245,0.7)');
  for (let i = 0; i < 8; i += 1) {
    drawStar(ctx, 52 + hash01(i * 3 + 1) * 116, 54 + hash01(i * 5 + 9) * 130, 4 + hash01(i) * 3, '#ffe9a8');
  }
  if (has('moon-phase')) {
    drawCrescentMoon(ctx, 132, 92, 26, '#f7e7a1', '#27355e', 0.5);
  } else {
    fillCircle(ctx, 132, 92, 26, '#f7e7a1');
    fillCircle(ctx, 122, 84, 5, '#e8d189');
    fillCircle(ctx, 142, 100, 4, '#e8d189');
  }
  ctx.strokeStyle = 'rgba(255,246,233,0.25)';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(109, 42); ctx.lineTo(109, 212); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(38, 127); ctx.lineTo(180, 127); ctx.stroke();
  fillRound(ctx, 24, 214, 170, 12, 5, '#3c2c1e');
  ctx.fillStyle = '#a34a52';
  ctx.beginPath(); ctx.moveTo(30, 34); ctx.lineTo(58, 34); ctx.lineTo(50, 226); ctx.lineTo(24, 226); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(160, 34); ctx.lineTo(188, 34); ctx.lineTo(194, 226); ctx.lineTo(168, 226); ctx.closePath(); ctx.fill();

  // Bookshelves on the right wall.
  fillRound(ctx, 398, 36, 214, 356, 6, '#4a3220');
  drawBookShelf(ctx, 414, 56, 182, has('missing-book') ? 4 : -1);
  drawBookShelf(ctx, 414, 166, 182, -1);
  drawBookShelf(ctx, 414, 276, 182, -1);

  // Wall clock: ten past ten in the original, three o'clock in the twin.
  fillCircle(ctx, 288, 118, 46, '#3c2c1e');
  fillCircle(ctx, 288, 118, 38, '#fff6e9');
  for (let i = 0; i < 12; i += 1) {
    const a = (i * Math.PI) / 6 - Math.PI / 2;
    fillCircle(ctx, 288 + Math.cos(a) * 30, 118 + Math.sin(a) * 30, i % 3 === 0 ? 3.4 : 2, '#2b2135');
  }
  const hourA = has('clock-hour') ? 0 : (-Math.PI / 2 + (10.17 / 12) * Math.PI * 2);
  const minA = has('clock-hour') ? -Math.PI / 2 : (-Math.PI / 2 + (10 / 60) * Math.PI * 2);
  strokeLine(ctx, 288, 118, 288 + Math.cos(hourA) * 19, 118 + Math.sin(hourA) * 19, 5, '#2b2135');
  strokeLine(ctx, 288, 118, 288 + Math.cos(minA) * 28, 118 + Math.sin(minA) * 28, 3.5, '#2b2135');
  fillCircle(ctx, 288, 118, 4, '#c94f5e');

  // Armchair.
  fillRound(ctx, 196, 258, 96, 118, 16, '#3f7d74');
  fillRound(ctx, 182, 286, 26, 84, 12, '#356a62');
  fillRound(ctx, 280, 286, 26, 84, 12, '#356a62');
  fillRound(ctx, 212, 276, 64, 52, 12, '#4b9184');
  fillRound(ctx, 226, 366, 36, 26, 6, '#d97557');
  ctx.fillStyle = '#2c574f';
  ctx.fillRect(196, 372, 96, 14);

  // Globe on its stand: teal seas here, violet seas in the twin.
  strokeLine(ctx, 340, 348, 340, 392, 8, '#5d3d24');
  strokeLine(ctx, 316, 394, 364, 394, 7, '#5d3d24');
  const sea = has('globe-sea') ? '#8b5ea3' : '#3f8f9e';
  fillCircle(ctx, 340, 302, 46, sea);
  ctx.save();
  ctx.beginPath(); ctx.arc(340, 302, 46, 0, Math.PI * 2); ctx.clip();
  fillEllipse(ctx, 316, 280, 24, 16, '#7fae5f', 0.4);
  fillEllipse(ctx, 358, 320, 19, 12, '#7fae5f', -0.5);
  fillEllipse(ctx, 332, 334, 11, 8, '#8fbf6f', 0.2);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath(); ctx.ellipse(322, 276, 28, 11, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.arc(340, 302, 46, 0, Math.PI * 2);
  ctx.strokeStyle = '#3c2c1e'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(340, 302, 46, Math.PI * 0.15, Math.PI * 0.85);
  ctx.strokeStyle = 'rgba(60,44,30,0.5)'; ctx.lineWidth = 2; ctx.stroke();

  // Rug and the sleeping cat: two tail stripes become three.
  fillEllipse(ctx, 330, 444, 150, 34, '#a34a52');
  fillEllipse(ctx, 330, 444, 116, 24, '#c9706b');
  fillEllipse(ctx, 330, 444, 80, 15, '#e8b4a0');
  drawSleepingCat(ctx, 330, 434, 1.05, '#e09a4e', has('cat-tail') ? 3 : 2, has('cat-tail') ? '#fff6e9' : '#e09a4e');

  // Side table with the teapot: red in the original, blue in the twin.
  fillRound(ctx, 40, 338, 122, 12, 5, '#5d3d24');
  ctx.fillRect(48, 350, 10, 62); ctx.fillRect(144, 350, 10, 62);
  const potColor = has('teapot-color') ? '#3e7cb1' : '#c94f5e';
  fillEllipse(ctx, 102, 324, 30, 20, potColor);
  fillCircle(ctx, 102, 306, 9, potColor);
  fillCircle(ctx, 102, 302, 4, '#2b2135');
  ctx.beginPath(); ctx.arc(74, 318, 12, Math.PI * 0.6, Math.PI * 1.45);
  ctx.strokeStyle = potColor; ctx.lineWidth = 6; ctx.stroke();
  ctx.beginPath(); ctx.arc(131, 318, 11, -Math.PI * 0.45, Math.PI * 0.55);
  ctx.stroke();
  drawSteam(ctx, 84, 296, 0.8, t);
  drawSteam(ctx, 118, 296, 0.8, t + 1.3);

  // Floor lamp, pool of light at the right.
  strokeLine(ctx, 606, 330, 606, 430, 7, '#2b2135');
  strokeLine(ctx, 584, 432, 628, 432, 7, '#2b2135');
  const glow = ctx.createRadialGradient(606, 296, 8, 606, 296, 130);
  glow.addColorStop(0, 'rgba(255,214,120,0.35)');
  glow.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(470, 160, 170, 280);
  ctx.beginPath();
  ctx.moveTo(578, 326); ctx.lineTo(594, 268); ctx.lineTo(618, 268); ctx.lineTo(634, 326);
  ctx.closePath();
  ctx.fillStyle = '#f2b95e'; ctx.fill();
  fillEllipse(ctx, 606, 326, 28, 7, '#ffe1a0');

  roundRectPath(ctx, 2, 2, 636, 476, 10);
  ctx.strokeStyle = 'rgba(43,33,53,0.35)';
  ctx.lineWidth = 4;
  ctx.stroke();
}
