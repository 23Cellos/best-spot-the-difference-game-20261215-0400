// Small canvas drawing primitives shared by every scene: rounded shapes,
// stars, hearts, clouds, creatures' parts and textured fills. Each scene
// composes these into its own little picture, so the twin pictures always
// share one visual language.

/** Path of a rounded rectangle, ready to fill or stroke. */
export function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.arcTo(x + w, y, x + w, y + rad, rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  ctx.lineTo(x + rad, y + h);
  ctx.arcTo(x, y + h, x, y + h - rad, rad);
  ctx.lineTo(x, y + rad);
  ctx.arcTo(x, y, x + rad, y, rad);
  ctx.closePath();
}

/** Fill a rounded rectangle. */
export function fillRound(ctx, x, y, w, h, r, color) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}

/** Fill a plain circle. */
export function fillCircle(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

/** Fill an ellipse, optionally rotated. */
export function fillEllipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

/** A bold stroked line with round caps. */
export function strokeLine(ctx, x1, y1, x2, y2, width, color) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.stroke();
}

/** A simple five-point star. */
export function drawStar(ctx, x, y, r, color, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const rad = i % 2 === 0 ? r : r * 0.48;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

/** A four-point sparkle star, the kind drawn on maps and magic. */
export function drawSparkle(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

/** A puffy cloud made of overlapping circles. */
export function drawCloud(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 16 * s, 0, Math.PI * 2);
  ctx.arc(x + 20 * s, y - 8 * s, 20 * s, 0, Math.PI * 2);
  ctx.arc(x + 42 * s, y, 15 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 14 * s, y, 66 * s, 12 * s);
}

/** A heart shape centred on x, y. */
export function drawHeart(ctx, x, y, s, color) {
  ctx.beginPath();
  ctx.moveTo(x, y + 12 * s);
  ctx.bezierCurveTo(x - 18 * s, y, x - 10 * s, y - 14 * s, x, y - 5 * s);
  ctx.bezierCurveTo(x + 10 * s, y - 14 * s, x + 18 * s, y, x, y + 12 * s);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

/** The classic gull silhouette: two arcs meeting in the middle. */
export function drawGull(ctx, x, y, s, color) {
  ctx.beginPath();
  ctx.arc(x - 11 * s, y, 11 * s, Math.PI * 1.08, Math.PI * 1.95);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6 * s;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 11 * s, y, 11 * s, Math.PI * 1.05, Math.PI * 1.92);
  ctx.stroke();
}

/** A vertical linear gradient fill over a rectangle, top colour to bottom. */
export function fillSkyGradient(ctx, x, y, w, h, top, bottom) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/** Horizontal wood-plank banding across a rectangle. */
export function drawPlanks(ctx, x, y, w, h, plankH, color, seam) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = seam;
  ctx.lineWidth = 2;
  for (let py = y + plankH; py < y + h; py += plankH) {
    ctx.beginPath();
    ctx.moveTo(x, py);
    ctx.lineTo(x + w, py);
    ctx.stroke();
  }
}

/** A small upright book with a spine band, spine facing the viewer. */
export function drawBook(ctx, x, y, w, h, color, bandColor) {
  fillRound(ctx, x, y, w, h, 3, color);
  ctx.fillStyle = bandColor;
  ctx.fillRect(x + 3, y + h * 0.28, w - 6, 4);
  ctx.fillRect(x + 3, y + h * 0.62, w - 6, 4);
}

/** A simple five-petal flower on a stem. */
export function drawFlower(ctx, x, y, s, petalColor, centreColor) {
  strokeLine(ctx, x, y + 4 * s, x, y + 22 * s, 3 * s, '#3e7c4f');
  for (let i = 0; i < 5; i += 1) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    fillCircle(ctx, x + Math.cos(a) * 7 * s, y + Math.sin(a) * 7 * s, 5.5 * s, petalColor);
  }
  fillCircle(ctx, x, y, 4.5 * s, centreColor);
}

/** A balloon with string, hanging from its knot at x, y. */
export function drawBalloon(ctx, x, y, s, color, sway) {
  ctx.beginPath();
  ctx.moveTo(x, y + 34 * s);
  ctx.quadraticCurveTo(x + sway, y + 48 * s, x - sway * 0.6, y + 64 * s);
  ctx.strokeStyle = 'rgba(43,33,53,0.55)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  fillEllipse(ctx, x, y, 20 * s, 26 * s, color);
  fillEllipse(ctx, x - 7 * s, y - 9 * s, 6 * s, 9 * s, 'rgba(255,255,255,0.5)', -0.5);
  ctx.beginPath();
  ctx.moveTo(x - 4 * s, y + 25 * s);
  ctx.lineTo(x + 4 * s, y + 25 * s);
  ctx.lineTo(x, y + 33 * s);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

/** A wavy steam curl rising from a cup, drifting with time t. */
export function drawSteam(ctx, x, y, s, t, color = 'rgba(255,255,255,0.75)') {
  ctx.beginPath();
  for (let i = 0; i < 3; i += 1) {
    const wob = Math.sin(t * 2.1 + i * 1.7 + x) * 3 * s;
    ctx.moveTo(x + (i - 1) * 8 * s + wob, y);
    ctx.bezierCurveTo(
      x + (i - 1) * 8 * s + wob + 5 * s, y - 8 * s,
      x + (i - 1) * 8 * s + wob - 5 * s, y - 14 * s,
      x + (i - 1) * 8 * s + wob, y - 22 * s,
    );
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4 * s;
  ctx.lineCap = 'round';
  ctx.stroke();
}

/** A crescent moon: bright disc with a shadow disc bitten out of it. */
export function drawCrescentMoon(ctx, x, y, r, color, shadowColor, bite = 0.55) {
  fillCircle(ctx, x, y, r, color);
  fillCircle(ctx, x + r * bite, y - r * 0.18, r * 0.82, shadowColor);
}

/** A sleeping cat curled into a comma, seen from above-ish: body, head, ears, tail. */
export function drawSleepingCat(ctx, x, y, s, bodyColor, stripeCount, tipColor) {
  fillEllipse(ctx, x, y, 46 * s, 30 * s, bodyColor);
  fillCircle(ctx, x - 34 * s, y - 8 * s, 19 * s, bodyColor);
  ctx.beginPath();
  ctx.moveTo(x - 48 * s, y - 20 * s);
  ctx.lineTo(x - 42 * s, y - 34 * s);
  ctx.lineTo(x - 30 * s, y - 22 * s);
  ctx.closePath();
  ctx.fillStyle = bodyColor;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 28 * s, y - 22 * s);
  ctx.lineTo(x - 20 * s, y - 34 * s);
  ctx.lineTo(x - 10 * s, y - 20 * s);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 44 * s, y - 24 * s);
  ctx.lineTo(x - 41 * s, y - 31 * s);
  ctx.lineTo(x - 35 * s, y - 24 * s);
  ctx.closePath();
  ctx.fillStyle = '#f2a0a8'; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 25 * s, y - 24 * s);
  ctx.lineTo(x - 21 * s, y - 31 * s);
  ctx.lineTo(x - 15 * s, y - 24 * s);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - 6 * s, y - 6 * s, 3.2 * s, Math.PI * 0.15, Math.PI * 0.85);
  ctx.strokeStyle = 'rgba(43,33,53,0.6)';
  ctx.lineWidth = 2 * s;
  ctx.stroke();
  fillCircle(ctx, x - 38 * s, y - 4 * s, 3 * s, '#2b2135');
  ctx.beginPath();
  ctx.arc(x + 8 * s, y + 10 * s, 26 * s, Math.PI * 0.1, Math.PI * 1.05);
  ctx.strokeStyle = bodyColor;
  ctx.lineWidth = 11 * s;
  ctx.lineCap = 'round';
  ctx.stroke();
  for (let i = 0; i < stripeCount; i += 1) {
    const a = 0.5 + i * 0.45;
    strokeLine(
      ctx,
      x + Math.cos(a) * 22 * s, y + 10 * s + Math.sin(a) * 22 * s,
      x + Math.cos(a) * 31 * s, y + 10 * s + Math.sin(a) * 31 * s,
      4 * s, 'rgba(120,70,40,0.55)',
    );
  }
  fillCircle(ctx, x + 33 * s, y + 24 * s, 6 * s, tipColor);
}
