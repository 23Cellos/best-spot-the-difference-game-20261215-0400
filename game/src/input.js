// Pointer and keyboard glue: turning mouse taps on either picture into
// panel coordinates, tracking the mirrored hover point, driving the
// magnifying lens, and mapping shortcut keys to game actions.

import { PANEL } from './config.js';

/** Convert a pointer position on a canvas into panel coordinates. */
export function panelPoint(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * PANEL.width,
    y: ((clientY - rect.top) / rect.height) * PANEL.height,
  };
}

const LENS_SIZE = 168;
const LENS_ZOOM = 2.4;

/**
 * Wire both canvases to the game. Callbacks:
 * onPick(panel, x, y), onHover(point|null), and lensEl/lensCanvas/lensCtx
 * for the magnifier overlay (shown when lensOn() returns true).
 */
export function attachPanelInput(env) {
  const { leftCanvas, rightCanvas, onPick, onHover, lensEl, lensCanvas, lensCtx, lensOn, drawLens } = env;
  const panels = [
    { canvas: leftCanvas, name: 'left' },
    { canvas: rightCanvas, name: 'right' },
  ];
  let hoverPoint = null;

  const showLens = (panel, point) => {
    if (!lensEl || !lensOn()) { if (lensEl) lensEl.hidden = true; return; }
    const source = panel.name === 'left' ? leftCanvas : rightCanvas;
    drawLens(lensCtx, source, point.x, point.y, LENS_SIZE, LENS_ZOOM);
    const wrap = source.closest('.canvasWrap');
    wrap.appendChild(lensEl);
    const rect = source.getBoundingClientRect();
    const wrapRect = wrap.getBoundingClientRect();
    const px = ((point.x / PANEL.width) * rect.width) + rect.left - wrapRect.left;
    const py = ((point.y / PANEL.height) * rect.height) + rect.top - wrapRect.top;
    lensEl.hidden = false;
    lensEl.style.left = `${Math.max(6, Math.min(wrapRect.width - LENS_SIZE - 6, px - LENS_SIZE / 2))}px`;
    lensEl.style.top = `${Math.max(6, Math.min(wrapRect.height - LENS_SIZE - 6, py - LENS_SIZE / 2))}px`;
  };

  for (const panel of panels) {
    panel.canvas.addEventListener('pointermove', (ev) => {
      const p = panelPoint(panel.canvas, ev.clientX, ev.clientY);
      hoverPoint = { panel: panel.name, x: p.x, y: p.y };
      onHover(hoverPoint);
      showLens(panel, p);
    });
    panel.canvas.addEventListener('pointerleave', () => {
      hoverPoint = null;
      onHover(null);
      if (lensEl) lensEl.hidden = true;
    });
    panel.canvas.addEventListener('click', (ev) => {
      const p = panelPoint(panel.canvas, ev.clientX, ev.clientY);
      onPick(panel.name, p.x, p.y);
    });
    panel.canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());
  }

  return {
    currentHover: () => hoverPoint,
  };
}

/** Map the keyboard shortcuts and hand them to the given actions. */
export function attachKeyboard(actions) {
  window.addEventListener('keydown', (ev) => {
    if (ev.repeat) return;
    const key = ev.key.toLowerCase();
    if (key === 'h') actions.onHint?.();
    else if (key === 'p' || key === 'escape') actions.onPause?.();
    else if (key === 'm') actions.onMute?.();
    else if (key === 'l') actions.onLens?.();
    else if (key === 'r') actions.onRestart?.();
    else if (key === 'enter' || key === ' ') {
      if (actions.onConfirm?.()) ev.preventDefault();
    }
  });
}
