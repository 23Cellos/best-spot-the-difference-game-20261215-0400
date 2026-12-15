// Drawing the two pictures and everything laid over them: found markers
// with their pop, sparkle bursts, wrong-tap crosses, the hint halo, the
// mirrored hover ring and the magnifying lens. The scene painters supply
// the pictures; this file supplies the game on top.

import { NO_CHANGES } from './scenes.js';
import { fillCircle, strokeLine } from './art-helpers.js';
import { clamp, hash01 } from './random.js';

/** Out-back easing for the marker pop: overshoots, then settles. */
function easeOutBack(t) {
  const c = 1.70158;
  const u = t - 1;
  return 1 + (c + 1) * u * u * u + c * u * u;
}

/** Draw one found marker: a coral double ring with a tick, popping in. */
function drawMarker(ctx, d, age) {
  const pop = easeOutBack(clamp(age / 0.38, 0, 1));
  const r = Math.max(26, Math.min(58, d.r * 0.82)) * pop;
  if (r <= 1) return;
  ctx.save();
  ctx.translate(d.x, d.y);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,93,115,0.95)';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,246,233,0.95)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-r * 0.42, 0);
  ctx.lineTo(-r * 0.1, r * 0.34);
  ctx.lineTo(r * 0.46, -r * 0.36);
  ctx.strokeStyle = '#ff5d73';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

/** Sparkle burst particles radiating from a fresh find. */
function drawBurst(ctx, burst, age) {
  const life = 0.95;
  const u = age / life;
  if (u < 0 || u > 1) return;
  for (let i = 0; i < 16; i += 1) {
    const a = hash01(i * 7 + Math.floor(burst.born * 10)) * Math.PI * 2;
    const speed = 40 + hash01(i * 13 + 3) * 90;
    const px = burst.x + Math.cos(a) * speed * age;
    const py = burst.y + Math.sin(a) * speed * age + age * age * 60;
    const r = 4.5 * (1 - u) + 1;
    fillCircle(ctx, px, py, r, i % 3 === 0 ? '#ffc94d' : i % 3 === 1 ? '#ff5d73' : '#2ec4b6');
  }
}

/** The fading red cross of a wrong tap. */
function drawWrong(ctx, wrong, age) {
  const u = age / 0.7;
  if (u < 0 || u > 1) return;
  const s = 13 * (0.7 + 0.3 * u);
  const alpha = 1 - u;
  ctx.save();
  ctx.globalAlpha = alpha;
  strokeLine(ctx, wrong.x - s, wrong.y - s, wrong.x + s, wrong.y + s, 5, '#e5534b');
  strokeLine(ctx, wrong.x + s, wrong.y - s, wrong.x - s, wrong.y + s, 5, '#e5534b');
  ctx.restore();
}

/** Pulsing golden halo that marks where a hint points, on both pictures. */
function drawHintHalo(ctx, d, now) {
  const pulse = 0.5 + Math.sin(now * 6) * 0.5;
  const r = d.r * 0.62 + 12 + pulse * 6;
  ctx.save();
  ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(255,201,77,${0.14 + pulse * 0.12})`;
  ctx.fill();
  ctx.setLineDash([10, 7]);
  ctx.lineDashOffset = -now * 30;
  ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffc94d';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
}

/** Paint one panel: scene (original or twin), markers, fx, mirrors, hint. */
export function drawPanel(ctx, state, isTwin, hover, now) {
  const scene = state.scene;
  scene.draw(ctx, isTwin ? state.twin : NO_CHANGES, state.sceneTime);

  for (const d of scene.differences) {
    if (!state.found.has(d.id)) continue;
    drawMarker(ctx, d, state.sceneTime - (state.foundAt.get(d.id) ?? 0));
  }
  for (const burst of state.bursts) drawBurst(ctx, burst, state.sceneTime - burst.born);

  const panelName = isTwin ? 'right' : 'left';
  for (const wrong of state.wrongs) {
    if (wrong.panel === panelName) drawWrong(ctx, wrong, state.sceneTime - wrong.born);
  }

  if (state.activeHint) {
    const target = scene.differences.find((d) => d.id === state.activeHint.id);
    if (target && !state.found.has(target.id)) drawHintHalo(ctx, target, now);
  }

  // Mirrored hover ring on the opposite panel: where you point here answers there.
  if (hover && hover.panel !== panelName && state.screen === 'play') {
    ctx.beginPath(); ctx.arc(hover.x, hover.y, 17, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,246,233,0.85)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
    fillCircle(ctx, hover.x, hover.y, 2.5, 'rgba(255,246,233,0.9)');
  }
}

/** Draw the magnifying lens: a zoomed crop of the hovered source canvas. */
export function drawLens(lensCtx, sourceCanvas, x, y, size, zoom) {
  const half = size / zoom / 2;
  lensCtx.clearRect(0, 0, size, size);
  lensCtx.save();
  lensCtx.beginPath(); lensCtx.arc(size / 2, size / 2, size / 2 - 2, 0, Math.PI * 2);
  lensCtx.clip();
  lensCtx.drawImage(
    sourceCanvas,
    x - half, y - half, half * 2, half * 2,
    0, 0, size, size,
  );
  lensCtx.beginPath(); lensCtx.arc(size / 2, size / 2, size / 2 - 6, 0, Math.PI * 2);
  lensCtx.strokeStyle = 'rgba(255,201,77,0.9)';
  lensCtx.lineWidth = 3;
  ctx3(lensCtx, size);
  lensCtx.restore();
}

function ctx3(ctx, size) {
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 2, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,201,77,0.95)';
  ctx.fill();
}

/** Paint both panels for this frame. */
export function drawBothPanels(leftCtx, rightCtx, state, hover, now) {
  drawPanel(leftCtx, state, false, hover, now);
  drawPanel(rightCtx, state, true, hover, now);
}
