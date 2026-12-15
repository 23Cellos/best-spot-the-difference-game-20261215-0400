// Scene 5 — Night Market. String lights, striped canopies, a fox vendor,
// balloon seller's bunch and stalls piled with fish and drums. Nine
// differences thread through the bustle: a bulb missing, a pompom swapped,
// a lantern repainted, a balloon let go.

import {
  drawBalloon, drawHeart, drawSparkle, drawStar, fillCircle, fillEllipse,
  fillRound, fillSkyGradient, roundRectPath, strokeLine,
} from './art-helpers.js';
import { hash01 } from './random.js';

/** A striped stall canopy with scalloped edge. */
function drawCanopy(ctx, x, y, w, c1, c2) {
  for (let i = 0; i < 8; i += 1) {
    ctx.fillStyle = i % 2 ? c2 : c1;
    ctx.beginPath();
    ctx.moveTo(x + (i * w) / 8, y);
    ctx.lineTo(x + ((i + 1) * w) / 8, y);
    ctx.lineTo(x + ((i + 1) * w) / 8, y + 34);
    ctx.arc(x + ((i + 0.5) * w) / 8, y + 34, w / 16, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(43,33,53,0.25)';
  ctx.fillRect(x, y - 4, w, 5);
}

/** The centre fox vendor behind her counter, pompom hat and all. */
function drawFoxVendor(ctx, has) {
  ctx.save();
  ctx.translate(320, 300);
  fillRound(ctx, -34, 20, 68, 74, 14, '#8b5ea3');
  fillCircle(ctx, 0, -6, 30, '#e08a4e');
  ctx.beginPath();
  ctx.moveTo(-28, -18); ctx.lineTo(-34, -48); ctx.lineTo(-10, -30);
  ctx.closePath(); ctx.fillStyle = '#e08a4e'; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(28, -18); ctx.lineTo(34, -48); ctx.lineTo(10, -30);
  ctx.closePath(); ctx.fill();
  fillCircle(ctx, -12, -8, 4, '#2b2135');
  fillCircle(ctx, 12, -8, 4, '#2b2135');
  fillEllipse(ctx, 0, 8, 9, 7, '#2b2135');
  fillEllipse(ctx, 0, 14, 13, 9, '#fff6e9');
  ctx.fillStyle = '#c94f5e';
  ctx.beginPath(); ctx.moveTo(-22, -26); ctx.lineTo(22, -26); ctx.lineTo(16, -40); ctx.lineTo(-16, -40); ctx.closePath(); ctx.fill();
  fillCircle(ctx, 0, -44, 9, has('vendor-pompom') ? '#2ec4b6' : '#ffc94d');
  drawHeart(ctx, -16, 52, 0.7, '#ffc94d');
  ctx.restore();
}

/** The whole night market with its nine planted differences. */
export function drawNightMarket(ctx, changed, t) {
  const has = (id) => changed.has(id);

  fillSkyGradient(ctx, 0, 0, 640, 480, '#232046', '#3d315e');
  for (let i = 0; i < 26; i += 1) {
    const sx = hash01(i * 3 + 2) * 640;
    const sy = hash01(i * 7 + 5) * 190;
    drawSparkle(ctx, sx, sy, 3 + hash01(i) * 3, 'rgba(255,233,168,0.85)');
  }
  ctx.beginPath();
  ctx.arc(588, 52, 22, 0, Math.PI * 2);
  ctx.fillStyle = '#f7e7a1'; ctx.fill();
  ctx.beginPath(); ctx.arc(576, 44, 19, 0, Math.PI * 2);
  ctx.fillStyle = '#232046'; ctx.fill();

  // String lights sagging across the top; one bulb is missing in the twin.
  for (const [x0, x1, yTop, sag] of [[0, 260, 26, 44], [250, 640, 20, 52]]) {
    ctx.beginPath();
    ctx.moveTo(x0, yTop);
    ctx.quadraticCurveTo((x0 + x1) / 2, yTop + sag * 2, x1, yTop);
    ctx.strokeStyle = 'rgba(255,246,233,0.5)';
    ctx.lineWidth = 2; ctx.stroke();
    const bulbTotal = 9;
    for (let i = 1; i < bulbTotal; i += 1) {
      const u = i / bulbTotal;
      const bx = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * ((x0 + x1) / 2) + u * u * x1;
      const by = (1 - u) * (1 - u) * yTop + 2 * (1 - u) * u * (yTop + sag * 2) + u * u * yTop;
      const isMissing = has('string-bulb') && x0 === 250 && i === 5;
      if (isMissing) continue;
      const warm = 0.75 + Math.sin(t * 3 + i * 1.3) * 0.25;
      const glow = ctx.createRadialGradient(bx, by + 7, 1, bx, by + 7, 17);
      glow.addColorStop(0, `rgba(255,205,110,${0.75 * warm})`);
      glow.addColorStop(1, 'rgba(255,205,110,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(bx - 17, by - 10, 34, 34);
      fillEllipse(ctx, bx, by + 7, 5.5, 7.5, '#ffd94d');
      strokeLine(ctx, bx, by, bx, by + 3, 2, '#2b2135');
    }
  }

  // Hanging sign: crescent moon here, star there.
  strokeLine(ctx, 318, 96, 322, 126, 3, '#d9c9a3');
  fillRound(ctx, 282, 126, 76, 52, 8, '#5d3d24');
  fillRound(ctx, 288, 132, 64, 40, 6, '#3c2c1e');
  if (has('sign-moon')) {
    drawStar(ctx, 320, 152, 15, '#ffc94d');
  } else {
    ctx.beginPath(); ctx.arc(324, 152, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#f7e7a1'; ctx.fill();
    ctx.beginPath(); ctx.arc(330, 147, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#3c2c1e'; ctx.fill();
  }

  // Centre stall with the fox vendor.
  drawCanopy(ctx, 236, 190, 168, '#e5534b', '#fff6e9');
  fillRound(ctx, 250, 224, 140, 10, 4, '#5d3d24');
  drawFoxVendor(ctx, has);
  fillRound(ctx, 244, 336, 152, 78, 8, '#7a4a52');
  fillRound(ctx, 244, 336, 152, 16, 8, '#8f5a63');
  for (const bx of [272, 320, 368]) {
    fillEllipse(ctx, bx, 352, 20, 11, '#f28b3c');
    fillEllipse(ctx, bx - 8, 346, 13, 9, '#f5a85c');
  }
  fillEllipse(ctx, 296, 376, 22, 12, '#ffc94d');
  fillEllipse(ctx, 344, 376, 22, 12, '#c94f5e');
  fillCircle(ctx, 296, 370, 4, '#2b2135');
  fillCircle(ctx, 344, 370, 4, '#2b2135');

  // Left fish stall: one fish wears spots in the twin.
  drawCanopy(ctx, 24, 216, 168, '#2ec4b6', '#fff6e9');
  fillRound(ctx, 36, 330, 156, 74, 8, '#3f6d8e');
  fillRound(ctx, 36, 330, 156, 15, 8, '#4d84ab');
  fillEllipse(ctx, 70, 356, 26, 14, '#9fd8e8');
  fillEllipse(ctx, 128, 352, 28, 15, '#7fc4d9');
  fillEllipse(ctx, 100, 374, 24, 13, '#bfe8f2');
  for (const [fx, fy] of [[52, 356], [112, 352], [86, 374]]) {
    ctx.beginPath(); ctx.moveTo(fx + 22, fy); ctx.lineTo(fx + 34, fy - 8); ctx.lineTo(fx + 34, fy + 8); ctx.closePath();
    ctx.fillStyle = '#5aa9c9'; ctx.fill();
    fillCircle(ctx, fx - 62 + 62, fy, 3, '#2b2135');
  }
  if (has('fish-spot')) {
    fillCircle(ctx, 128, 348, 4.5, '#3e7cb1');
    fillCircle(ctx, 138, 356, 4, '#3e7cb1');
    fillCircle(ctx, 122, 358, 3.4, '#3e7cb1');
  }
  fillCircle(ctx, 70, 352, 3, '#2b2135');
  fillCircle(ctx, 128, 348, 3, '#2b2135');

  // Right drum stall.
  drawCanopy(ctx, 448, 216, 168, '#8b5ea3', '#fff6e9');
  fillRound(ctx, 460, 330, 156, 74, 8, '#5d4a72');
  fillCircle(ctx, 514, 362, 26, '#fff6e9');
  ctx.beginPath(); ctx.arc(514, 362, 26, 0, Math.PI * 2);
  ctx.strokeStyle = '#b5533c'; ctx.lineWidth = 5; ctx.stroke();
  if (has('drum-pattern')) {
    ctx.beginPath(); ctx.arc(514, 362, 13, 0, Math.PI * 2);
    ctx.strokeStyle = '#3e7cb1'; ctx.lineWidth = 4; ctx.stroke();
    fillCircle(ctx, 514, 362, 4, '#3e7cb1');
  } else {
    for (let i = 0; i < 6; i += 1) {
      const a = (i * Math.PI) / 3;
      fillCircle(ctx, 514 + Math.cos(a) * 14, 362 + Math.sin(a) * 14, 4, '#e5534b');
    }
  }
  fillCircle(ctx, 570, 360, 20, '#f2b95e');
  ctx.beginPath(); ctx.arc(570, 360, 20, 0, Math.PI * 2);
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 4; ctx.stroke();
  fillRound(ctx, 484, 404, 110, 8, 4, '#3c2c1e');

  // Paper lanterns strung left: coral here, teal in the twin.
  strokeLine(ctx, 60, 250, 150, 250, 2, 'rgba(255,246,233,0.5)');
  for (const [lx, ly, diffId, base] of [
    [84, 282, null, '#ff5d73'],
    [122, 282, 'lantern-color', '#ff8fab'],
    [160, 282, null, '#ffc94d'],
  ]) {
    const color = diffId && has(diffId) ? '#2ec4b6' : base;
    strokeLine(ctx, lx, 250, lx, ly - 14, 2, '#d9c9a3');
    fillEllipse(ctx, lx, ly, 16, 19, color);
    ctx.strokeStyle = 'rgba(43,33,53,0.3)'; ctx.lineWidth = 2;
    for (const off of [-9, 0, 9]) {
      ctx.beginPath(); ctx.ellipse(lx + off, ly, 5, 18, 0, 0, Math.PI * 2); ctx.stroke();
    }
    strokeLine(ctx, lx, ly + 19, lx, ly + 27, 3, '#ffc94d');
  }

  // Parasol over the left counter: spotted here, plain in the twin.
  ctx.save();
  ctx.translate(150, 330);
  ctx.rotate(-0.16);
  ctx.beginPath(); ctx.arc(0, 0, 52, Math.PI, Math.PI * 2); ctx.closePath();
  ctx.fillStyle = '#ff8fab'; ctx.fill();
  if (!has('parasol-dot')) {
    for (const [dx, dy] of [[-28, -26], [0, -36], [28, -26], [-14, -14], [14, -14]]) {
      fillCircle(ctx, dx, dy, 5, '#fff6e9');
    }
  }
  ctx.beginPath(); ctx.arc(0, 0, 52, Math.PI, Math.PI * 2);
  ctx.strokeStyle = 'rgba(43,33,53,0.3)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  strokeLine(ctx, 142, 326, 128, 404, 5, '#8a5a33');

  // Balloon bunch at the right edge: four balloons here, three in the twin.
  const balloonDefs = [
    [566, 150, '#ff5d73'], [596, 168, '#ffc94d'], [572, 196, '#2ec4b6'], [606, 210, '#8b5ea3'],
  ];
  const balloonCount = has('balloon-count') ? 3 : 4;
  strokeLine(ctx, 584, 300, 588, 244, 2, 'rgba(255,246,233,0.6)');
  for (let i = 0; i < balloonCount; i += 1) {
    const [bx2, by2, bc] = balloonDefs[i];
    drawBalloon(ctx, bx2, by2, 0.85, bc, Math.sin(t * 1.8 + i * 2) * 4);
  }

  // Street the stalls stand on, with crates tucked at the corners.
  ctx.fillStyle = '#2c2347';
  ctx.fillRect(0, 412, 640, 68);
  ctx.strokeStyle = 'rgba(200,180,255,0.14)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i += 1) {
    ctx.beginPath(); ctx.arc(40 + i * 80, 446, 26, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(80 + i * 80, 470, 26, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  }
  fillRound(ctx, 8, 428, 44, 34, 4, '#7a5a3c');
  ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(8, 445); ctx.lineTo(52, 445); ctx.stroke();
  fillRound(ctx, 22, 402, 36, 28, 4, '#8a6a48');
  fillRound(ctx, 592, 434, 42, 30, 4, '#7a5a3c');
  ctx.beginPath(); ctx.moveTo(592, 449); ctx.lineTo(634, 449); ctx.stroke();

  // Cat customer with a shopping bag: striped scarf here, plain there.
  ctx.save();
  ctx.translate(128, 442);
  fillEllipse(ctx, 0, 0, 34, 24, '#8d8578');
  fillCircle(ctx, -26, -16, 17, '#8d8578');
  ctx.beginPath(); ctx.moveTo(-40, -28); ctx.lineTo(-34, -42); ctx.lineTo(-22, -30); ctx.closePath();
  ctx.fillStyle = '#8d8578'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-20, -30); ctx.lineTo(-12, -42); ctx.lineTo(-6, -28); ctx.closePath(); ctx.fill();
  fillCircle(ctx, -30, -18, 3, '#2b2135');
  fillEllipse(ctx, -14, -12, 5, 4, '#c9184a');
  ctx.beginPath(); ctx.arc(16, 8, 18, Math.PI * 0.05, Math.PI * 1.1);
  ctx.strokeStyle = '#8d8578'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
  const scarfColor = has('cat-scarf') ? '#5aa9e6' : '#e5534b';
  fillRound(ctx, -40, -4, 30, 11, 5, scarfColor);
  if (!has('cat-scarf')) {
    fillRound(ctx, -40, 0, 30, 4, 2, '#fff6e9');
  }
  fillRound(ctx, 20, 6, 26, 30, 4, '#d9a441');
  ctx.beginPath(); ctx.arc(33, 8, 9, Math.PI, Math.PI * 2);
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  drawSparkle(ctx, 420, 452, 7, 'rgba(255,233,168,0.9)');
  drawHeart(ctx, 66, 452, 0.7, '#ff8fab');

  roundRectPath(ctx, 2, 2, 636, 476, 10);
  ctx.strokeStyle = 'rgba(43,33,53,0.35)';
  ctx.lineWidth = 4;
  ctx.stroke();
}
