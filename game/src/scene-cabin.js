// Scene 3 — Mountain Cabin. Log walls, a stone fireplace, aurora through
// the frosty window and a snowman keeping watch outside. Seven differences:
// a scarf repainted, stars thinned in the aurora, a cushion changed and
// more, each tucked into the clutter of a lived-in room.

import {
  drawCloud, drawSleepingCat, drawSparkle, drawStar, fillCircle, fillEllipse,
  fillRound, roundRectPath, strokeLine,
} from './art-helpers.js';
import { hash01 } from './random.js';

/** The fireplace with flickering flames and its mantel dressing. */
function drawFireplace(ctx, has, t) {
  fillRound(ctx, 404, 210, 150, 216, 8, '#8d8578');
  for (let r = 0; r < 6; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      fillRound(ctx, 412 + c * 48 + (r % 2) * 14, 220 + r * 34, 40, 26, 6, r % 2 ? '#9a9184' : '#847b6d');
    }
  }
  fillRound(ctx, 392, 196, 174, 18, 6, '#5d3d24');
  fillRound(ctx, 434, 300, 90, 112, 10, '#2b2118');
  const flick = Math.sin(t * 9) * 4 + Math.sin(t * 17.3) * 2;
  for (const [fx, fh, fc] of [[458, 58, '#e06a2d'], [482, 78 + flick, '#f28b3c'], [506, 52, '#e06a2d']]) {
    ctx.beginPath();
    ctx.moveTo(fx - 13, 404);
    ctx.quadraticCurveTo(fx - 4, 404 - fh * 0.6, fx + 3, 404 - fh);
    ctx.quadraticCurveTo(fx + 11, 404 - fh * 0.5, fx + 13, 404);
    ctx.closePath();
    ctx.fillStyle = fc; ctx.fill();
  }
  fillEllipse(ctx, 482, 398, 20, 8, '#ffc94d');
  fillRound(ctx, 452, 388, 62, 12, 6, '#5d3d24');
  if (!has('mantel-mug')) {
    fillRound(ctx, 522, 168, 20, 26, 4, '#3e7cb1');
    ctx.beginPath(); ctx.arc(544, 181, 7, -Math.PI / 2, Math.PI / 2);
    ctx.strokeStyle = '#3e7cb1'; ctx.lineWidth = 4; ctx.stroke();
  }
  fillRound(ctx, 416, 178, 18, 18, 4, '#c94f5e');
  fillCircle(ctx, 425, 172, 5, '#2ec4b6');
  strokeLine(ctx, 425, 196, 425, 214, 3, '#2b2135');
  fillRound(ctx, 452, 186, 30, 10, 4, '#8b5ea3');
  ctx.fillStyle = '#e5534b';
  ctx.beginPath(); ctx.moveTo(492, 196); ctx.lineTo(500, 180); ctx.lineTo(508, 196); ctx.closePath(); ctx.fill();
  fillCircle(ctx, 500, 176, 4, '#ffc94d');
}

/** The whole cabin interior with its seven planted differences. */
export function drawMountainCabin(ctx, changed, t) {
  const has = (id) => changed.has(id);

  ctx.fillStyle = '#6d4a2f';
  ctx.fillRect(0, 0, 640, 480);
  for (let y = 0; y < 400; y += 44) {
    ctx.fillStyle = 'rgba(255,220,170,0.07)';
    ctx.fillRect(0, y, 640, 8);
    ctx.fillStyle = 'rgba(30,16,6,0.3)';
    ctx.fillRect(0, y + 40, 640, 4);
  }
  ctx.fillStyle = '#54382a';
  ctx.fillRect(0, 400, 640, 80);
  ctx.strokeStyle = 'rgba(20,10,4,0.4)';
  ctx.lineWidth = 2;
  for (let x = 30; x < 640; x += 80) { ctx.beginPath(); ctx.moveTo(x, 400); ctx.lineTo(x - 22, 480); ctx.stroke(); }

  // Window onto the aurora night. Stars thin out in the twin.
  fillRound(ctx, 44, 52, 196, 196, 10, '#3c2c1e');
  fillRound(ctx, 52, 60, 180, 180, 8, '#1d2c52');
  ctx.save();
  ctx.beginPath(); ctx.rect(52, 60, 180, 180); ctx.clip();
  for (let band = 0; band < 3; band += 1) {
    ctx.beginPath();
    const baseY = 96 + band * 26;
    ctx.moveTo(52, baseY);
    for (let x = 52; x <= 232; x += 20) {
      ctx.lineTo(x, baseY + Math.sin(x * 0.05 + band * 1.4 + t * 0.4) * 10);
    }
    ctx.lineTo(232, baseY + 30);
    ctx.lineTo(52, baseY + 30);
    ctx.closePath();
    ctx.fillStyle = band === 0 ? 'rgba(94,234,168,0.5)' : band === 1 ? 'rgba(94,234,168,0.32)' : 'rgba(168,130,255,0.35)';
    ctx.fill();
  }
  const starCount = has('aurora-stars') ? 3 : 6;
  for (let i = 0; i < starCount; i += 1) {
    drawSparkle(ctx, 66 + hash01(i * 7 + 4) * 152, 74 + hash01(i * 11 + 8) * 96, 5, '#ffe9a8');
  }
  ctx.fillStyle = '#dfeaf5';
  ctx.beginPath(); ctx.moveTo(52, 240); ctx.lineTo(110, 176); ctx.lineTo(150, 240); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(130, 240); ctx.lineTo(200, 160); ctx.lineTo(232, 204); ctx.lineTo(232, 240); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(192, 172); ctx.lineTo(200, 160); ctx.lineTo(208, 172); ctx.lineTo(200, 178); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,246,233,0.5)';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(142, 60); ctx.lineTo(142, 240); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(52, 150); ctx.lineTo(232, 150); ctx.stroke();
  fillRound(ctx, 38, 242, 208, 12, 5, '#3c2c1e');
  drawCloud(ctx, 244, 120, 0.55, 'rgba(223,234,245,0.9)');

  // Framed mountain picture: snowcap here, bare peak in the twin.
  fillRound(ctx, 466, 56, 116, 92, 6, '#3c2c1e');
  fillRound(ctx, 474, 64, 100, 76, 4, '#bfe3f2');
  fillCircle(ctx, 550, 82, 11, '#ffd94d');
  ctx.beginPath(); ctx.moveTo(474, 140); ctx.lineTo(514, 86); ctx.lineTo(546, 140); ctx.closePath();
  ctx.fillStyle = '#7d9bb8'; ctx.fill();
  if (!has('picture-peak')) {
    ctx.beginPath(); ctx.moveTo(504, 100); ctx.lineTo(514, 86); ctx.lineTo(525, 101); ctx.lineTo(518, 108); ctx.lineTo(511, 102); ctx.closePath();
    ctx.fillStyle = '#ffffff'; ctx.fill();
  }
  ctx.beginPath(); ctx.moveTo(524, 140); ctx.lineTo(552, 104); ctx.lineTo(574, 140); ctx.closePath();
  ctx.fillStyle = '#6b8cab'; ctx.fill();

  // Hanging lantern: bright core here, dimmed in the twin.
  strokeLine(ctx, 316, 0, 316, 44, 3, '#2b2135');
  fillRound(ctx, 298, 44, 36, 8, 3, '#2b2135');
  ctx.beginPath(); ctx.moveTo(300, 52); ctx.lineTo(332, 52); ctx.lineTo(340, 104); ctx.lineTo(292, 104); ctx.closePath();
  ctx.fillStyle = 'rgba(255,246,233,0.28)'; ctx.fill();
  ctx.strokeStyle = '#2b2135'; ctx.lineWidth = 3; ctx.stroke();
  const coreColor = has('lantern-core') ? '#ffd94d' : '#ffb84d';
  const coreR = has('lantern-core') ? 9 : 15;
  const glow = ctx.createRadialGradient(316, 80, 4, 316, 80, has('lantern-core') ? 34 : 64);
  glow.addColorStop(0, has('lantern-core') ? 'rgba(255,200,90,0.55)' : 'rgba(255,200,90,0.9)');
  glow.addColorStop(1, 'rgba(255,200,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(316 - 70, 80 - 70, 140, 140);
  fillCircle(ctx, 316, 80, coreR, coreColor);
  fillRound(ctx, 296, 104, 40, 8, 3, '#2b2135');

  // Armchair with cushion, rug and sleeping cat.
  fillEllipse(ctx, 300, 452, 118, 26, '#7a3b4d');
  fillEllipse(ctx, 300, 452, 84, 17, '#93506b');
  fillRound(ctx, 268, 300, 104, 128, 18, '#a34a52');
  fillRound(ctx, 252, 332, 28, 92, 13, '#8a3d47');
  fillRound(ctx, 358, 332, 28, 92, 13, '#8a3d47');
  fillRound(ctx, 284, 340, 70, 56, 12, has('chair-cushion') ? '#3f8f9e' : '#d9a441');
  if (has('chair-cushion')) {
    fillCircle(ctx, 304, 362, 5, '#fff6e9');
    fillCircle(ctx, 330, 362, 5, '#fff6e9');
    fillCircle(ctx, 317, 378, 5, '#fff6e9');
  }
  drawSleepingCat(ctx, 320, 322, 0.72, '#c9c2b8', 2, '#8d8578');

  drawFireplace(ctx, has, t);

  // Snowman by the window: red scarf here, green in the twin.
  fillCircle(ctx, 128, 420, 34, '#f4f8fb');
  fillCircle(ctx, 128, 374, 25, '#f4f8fb');
  fillCircle(ctx, 128, 338, 18, '#f4f8fb');
  fillCircle(ctx, 122, 334, 2.6, '#2b2135');
  fillCircle(ctx, 134, 334, 2.6, '#2b2135');
  ctx.beginPath(); ctx.moveTo(128, 340); ctx.lineTo(148, 344); ctx.lineTo(128, 348); ctx.closePath();
  ctx.fillStyle = '#f28b3c'; ctx.fill();
  const scarf = has('snowman-scarf') ? '#3e9e6b' : '#e5534b';
  fillRound(ctx, 108, 352, 40, 13, 6, scarf);
  fillRound(ctx, 140, 360, 12, 34, 5, scarf);
  fillCircle(ctx, 128, 374, 3, '#2b2135');
  fillCircle(ctx, 128, 388, 3, '#2b2135');
  strokeLine(ctx, 110, 372, 92, 356, 4, '#5d3d24');
  strokeLine(ctx, 92, 356, 84, 348, 3, '#5d3d24');
  strokeLine(ctx, 146, 372, 164, 358, 4, '#5d3d24');
  drawStar(ctx, 128, 312, 9, '#ffc94d');

  // Skis leaning by the door: a stripe vanishes in the twin.
  ctx.save();
  ctx.translate(594, 428);
  ctx.rotate(0.16);
  for (const sx of [-14, 8]) {
    fillRound(ctx, sx, -170, 13, 172, 6, '#b5533c');
    if (!(has('ski-stripe') && sx === 8)) fillRound(ctx, sx + 2, -140, 9, 26, 4, '#fff6e9');
    ctx.beginPath(); ctx.arc(sx + 6, -172, 7, Math.PI, Math.PI * 2);
    ctx.strokeStyle = '#b5533c'; ctx.lineWidth = 6; ctx.stroke();
  }
  ctx.restore();
  strokeLine(ctx, 586, 300, 570, 380, 4, '#2b2135');
  strokeLine(ctx, 592, 302, 576, 382, 4, '#2b2135');

  // Garland with stars strung under the picture, over the fireplace wall.
  ctx.beginPath();
  ctx.moveTo(396, 150);
  ctx.quadraticCurveTo(480, 198, 564, 150);
  ctx.strokeStyle = '#3e7c4f'; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 0; i < 7; i += 1) {
    const gx = 410 + i * 24;
    const gy = 150 + Math.sin((i / 6) * Math.PI) * 30;
    drawStar(ctx, gx, gy + 8, 7, i % 2 ? '#ffc94d' : '#ff5d73');
  }

  roundRectPath(ctx, 2, 2, 636, 476, 10);
  ctx.strokeStyle = 'rgba(43,33,53,0.35)';
  ctx.lineWidth = 4;
  ctx.stroke();
}
