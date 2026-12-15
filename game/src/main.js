// SECOND LOOK — entry point. Boots the hunt: grabs the page elements,
// wires buttons, pointer and keys, runs the frame loop and keeps the HUD
// (differences left, clock, score, streak, found chips) in step with the
// state. Screenshot scenes arrive through ?shot= and freeze the clock.

import { HuntState, SCREEN_COMPLETE, SCREEN_END, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TIMEUP, SCREEN_TITLE } from './state.js';
import { SCENES } from './scenes.js';
import { drawBothPanels, drawLens } from './render.js';
import { attachPanelInput, attachKeyboard } from './input.js';
import { SoundBank } from './audio.js';
import { stageShot, requestedShot } from './shots.js';

const $ = (id) => document.getElementById(id);
const els = {
  status: $('status'),
  sceneName: $('sceneName'),
  sceneBlurb: $('sceneBlurb'),
  remainingCount: $('remainingCount'),
  timerText: $('timerText'),
  timerFill: $('timerFill'),
  scoreText: $('scoreText'),
  streakText: $('streakText'),
  streakPill: $('streakPill'),
  progressPips: $('progressPips'),
  foundChips: $('foundChips'),
  canvasLeft: $('canvasLeft'),
  canvasRight: $('canvasRight'),
  panelLeft: $('panelLeft'),
  panelRight: $('panelRight'),
  lens: $('lens'),
  lensCanvas: $('lensCanvas'),
  overlayTitle: $('overlayTitle'),
  overlayPause: $('overlayPause'),
  overlayComplete: $('overlayComplete'),
  overlayTimeup: $('overlayTimeup'),
  overlayEnd: $('overlayEnd'),
  completeStars: $('completeStars'),
  completeBreakdown: $('completeBreakdown'),
  timeupText: $('timeupText'),
  endRank: $('endRank'),
  endBreakdown: $('endBreakdown'),
  endBestText: $('endBestText'),
  bestText: $('bestText'),
  sceneMap: $('sceneMap'),
  hintBtn: $('hintBtn'),
  hintCount: $('hintCount'),
  lensBtn: $('lensBtn'),
  pauseBtn: $('pauseBtn'),
  restartBtn: $('restartBtn'),
  soundBtn: $('soundBtn'),
  toast: $('toast'),
};

const state = new HuntState();
const sound = new SoundBank();
const leftCtx = els.canvasLeft.getContext('2d');
const rightCtx = els.canvasRight.getContext('2d');
const lensCtx = els.lensCanvas.getContext('2d');
let hover = null;
let lensArmed = false;
let toastTimer = null;
let lastScreen = null;
let lastHudSignature = '';

function announce(text) {
  els.status.textContent = text;
}

function showToast(text, bad = false) {
  els.toast.textContent = text;
  els.toast.classList.toggle('bad', bad);
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), 1700);
  announce(text);
}

function shakePanel(panelName) {
  const el = panelName === 'left' ? els.panelLeft : els.panelRight;
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
  setTimeout(() => el.classList.remove('shake'), 360);
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Rebuild the progress pips and found chips for the current scene. */
function syncSceneParts() {
  els.progressPips.innerHTML = '';
  for (const d of state.scene.differences) {
    const pip = document.createElement('span');
    pip.className = 'pip';
    pip.dataset.diffId = d.id;
    els.progressPips.appendChild(pip);
  }
  els.foundChips.innerHTML = '';
  for (const d of state.foundOrder) {
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.textContent = d.label;
    els.foundChips.appendChild(chip);
  }
  els.sceneName.textContent = state.scene.name;
  els.sceneBlurb.textContent = state.scene.blurb;
}

function syncPipsAndChips() {
  for (const pip of els.progressPips.children) {
    pip.classList.toggle('filled', state.found.has(pip.dataset.diffId));
  }
  const chipLabels = [...els.foundChips.children].map((c) => c.textContent);
  const wanted = state.foundOrder.map((d) => d.label);
  if (chipLabels.join('|') !== wanted.join('|')) {
    els.foundChips.innerHTML = '';
    for (const label of wanted) {
      const chip = document.createElement('span');
      chip.className = 'chip';
      chip.textContent = label;
      els.foundChips.appendChild(chip);
    }
  }
}

/** Fill the complete-scene card from the scene's final statistics. */
function fillCompleteCard() {
  const s = state.completeStats;
  if (!s) return;
  let stars = '';
  for (let i = 0; i < 3; i += 1) {
    stars += `<span class="${i < s.stars ? 'starOn' : 'starOff'}">&#9733;</span>`;
  }
  els.completeStars.innerHTML = stars;
  els.completeBreakdown.innerHTML =
    `Scene score <b>${s.sceneScore}</b> &middot; time bonus <b>+${s.timeBonus}</b> (${s.timeLeft}s left)<br>` +
    `Mistakes <b>${s.mistakes}</b> &middot; hints used <b>${s.hintsUsed}</b> &middot; best streak <b>x${s.bestStreak}</b><br>` +
    `Hunt total <b>${state.totalScore}</b>`;
  $('nextBtn').textContent = state.sceneIndex >= 4 ? 'FINAL SCENE \u2192' : 'NEXT SCENE \u2192';
}

/** Fill the end-of-tour card: rank title, total and best. */
function fillEndCard() {
  els.endRank.textContent = `\u2605 ${state.rankTitle()} \u2605`;
  els.endBreakdown.innerHTML =
    `Final score <b>${state.totalScore}</b> points<br>` +
    `Best hunt in this browser: <b>${state.bestScore}</b> points`;
  els.endBestText.textContent = `Six scenes, ${SCENES.length === 6 ? 'every twin unmasked' : ''} — the gallery rests, briefly.`;
}

/** Show or hide the five overlay cards to match the current screen. */
function syncOverlays() {
  els.overlayTitle.hidden = state.screen !== SCREEN_TITLE;
  els.overlayPause.hidden = state.screen !== SCREEN_PAUSED;
  els.overlayComplete.hidden = state.screen !== SCREEN_COMPLETE;
  els.overlayTimeup.hidden = state.screen !== SCREEN_TIMEUP;
  els.overlayEnd.hidden = state.screen !== SCREEN_END;
  els.bestText.textContent = `Best hunt so far: ${state.bestScore} points`;
  if (state.screen !== SCREEN_PLAY) {
    els.lens.hidden = true;
  }
}

/** Seconds a streak may idle between finds before it cools back to zero. */
const STREAK_WINDOW_SECONDS = 12;
let lastFindSceneTime = 0;
let streakSceneIndex = -1;

/**
 * Chain-or-lose streak: a find feeds the next only if it lands inside the
 * window, so racking up a streak means hunting briskly, not just eventually.
 * Checked on every HUD sync; cooling announces itself once, then disarms.
 */
function coolStaleStreak() {
  if (state.sceneIndex !== streakSceneIndex) {
    streakSceneIndex = state.sceneIndex;
    lastFindSceneTime = state.sceneTime;
  }
  if (state.screen !== SCREEN_PLAY || state.streak < 2) return;
  if (state.sceneTime - lastFindSceneTime > STREAK_WINDOW_SECONDS) {
    state.streak = 0;
    sound.playAlready();
    showToast(`Streak cooled — chain finds within ${STREAK_WINDOW_SECONDS} seconds to keep the bonus`);
    announce('Streak cooled. Find differences quickly in a row to rebuild it.');
  }
}

/** Push the hunt state into every HUD readout. */
function syncHud() {
  const signature = `${state.sceneIndex}|${state.foundCount}|${state.scene.differences.length}|${state.foundOrder.map((d) => d.id).join(',')}`;
  if (signature !== lastHudSignature) {
    lastHudSignature = signature;
    syncSceneParts();
  }
  coolStaleStreak();
  syncPipsAndChips();
  els.remainingCount.textContent = String(state.remaining);
  els.scoreText.textContent = String(state.totalScore);
  els.streakText.textContent = `\u2605 x${state.streak}`;
  els.streakPill.classList.toggle('hot', state.streak >= 3);
  els.timerText.textContent = formatTime(state.timeLeft);
  const low = state.timeLeft <= 20 && state.screen === SCREEN_PLAY;
  els.timerText.classList.toggle('low', low);
  els.timerFill.classList.toggle('low', low);
  const frac = Math.max(0, Math.min(1, state.timeLeft / state.scene.timeLimit));
  els.timerFill.style.width = `${frac * 100}%`;
  els.hintCount.textContent = String(state.hintsLeft);
  els.hintBtn.disabled = state.screen !== SCREEN_PLAY || state.hintsLeft <= 0;
  els.pauseBtn.disabled = !(state.screen === SCREEN_PLAY || state.screen === SCREEN_PAUSED);
}

/** React to screen changes: fill cards, play the fanfare or the sigh. */
function onScreenChanged(prev, next) {
  if (next === SCREEN_COMPLETE || next === SCREEN_END) {
    fillCompleteCard();
    fillEndCard();
    sound.playFanfare();
    announce(`Scene solved. ${state.remaining} differences remain in the hunt.`);
  }
  if (next === SCREEN_TIMEUP) {
    els.timeupText.textContent =
      `${state.scene.name} kept ${state.remaining} secret${state.remaining === 1 ? '' : 's'} from you.`;
    sound.playTimeout();
    announce('Time is up. Try the scene again.');
  }
  if (prev === SCREEN_PAUSED && next === SCREEN_PLAY) sound.playClick();
}

/** Handle a tap on either picture. */
function handlePick(panel, x, y) {
  sound.ensure();
  const outcome = state.pick(x, y, panel);
  if (outcome.result === 'found') {
    lastFindSceneTime = state.sceneTime;
    sound.playFind(outcome.streak);
    const streakNote = outcome.streak >= 2 ? ` streak x${outcome.streak}!` : '!';
    showToast(`Found — ${outcome.difference.label}  +${outcome.points}${streakNote}`);
    if (state.remaining === 0) showToast(`All differences found — ${outcome.difference.label}!`);
  } else if (outcome.result === 'wrong') {
    sound.playWrong();
    shakePanel(panel);
    showToast('Not there — that costs 4 seconds', true);
  } else if (outcome.result === 'already') {
    sound.playAlready();
    showToast(`Already found — ${outcome.difference.label}`);
  }
}

/** Spend a hint, ring it softly on both pictures and announce it. */
function handleHint() {
  sound.ensure();
  const target = state.useHint();
  if (!target) {
    if (state.hintsLeft <= 0) showToast('No hints left in this scene', true);
    return;
  }
  sound.playHint();
  const width = els.canvasLeft.width || 640;
  const height = els.canvasLeft.height || 480;
  const row = target.y < height / 3 ? 'upper' : target.y > (2 * height) / 3 ? 'lower' : 'middle';
  const col = target.x < width / 3 ? 'left' : target.x > (2 * width) / 3 ? 'right' : 'centre';
  const sector = row === 'middle' && col === 'centre' ? 'centre of the picture' : `${row}-${col} of the picture`;
  showToast(`Hint (\u221260): a change hides in the ${sector} — search the golden halo's neighbourhood`);
}

function togglePause() {
  if (state.screen === SCREEN_PLAY) {
    state.screen = SCREEN_PAUSED;
    sound.playClick();
    announce('Paused.');
  } else if (state.screen === SCREEN_PAUSED) {
    state.screen = SCREEN_PLAY;
    sound.playClick();
    announce('Resumed.');
  }
}

function restartCurrent() {
  sound.ensure();
  if (state.screen === SCREEN_COMPLETE) state.replayScene();
  else if (state.screen === SCREEN_END || state.screen === SCREEN_TITLE) state.startCampaign(0);
  else if (state.screen === SCREEN_TIMEUP) state.retryScene();
  else {
    state.resetScene(state.sceneIndex);
    state.screen = SCREEN_PLAY;
  }
  lastHudSignature = '';
  sound.playClick();
  showToast(`${state.scene.name} — a fresh look`);
}

function toggleLens() {
  lensArmed = !lensArmed;
  els.lensBtn.classList.toggle('armed', lensArmed);
  els.lensBtn.setAttribute('aria-pressed', String(lensArmed));
  if (!lensArmed) els.lens.hidden = true;
  sound.playClick();
}

function toggleMute() {
  sound.ensure();
  const muted = !sound.muted;
  sound.setMuted(muted);
  els.soundBtn.innerHTML = muted ? 'SOUND OFF' : 'SOUND ON';
  els.soundBtn.setAttribute('aria-pressed', String(muted));
  if (!muted) sound.playClick();
}

function confirmAction() {
  if (state.screen === SCREEN_TITLE) { state.startCampaign(0); return true; }
  if (state.screen === SCREEN_COMPLETE) { state.nextScene(); return true; }
  if (state.screen === SCREEN_END) { state.startCampaign(0); return true; }
  if (state.screen === SCREEN_TIMEUP) { state.retryScene(); return true; }
  if (state.screen === SCREEN_PAUSED) { state.screen = SCREEN_PLAY; return true; }
  return false;
}

// ---- wiring: buttons, scene map, pointer, keys ----
$('startBtn').addEventListener('click', () => { sound.ensure(); state.startCampaign(0); sound.playClick(); });
$('resumeBtn').addEventListener('click', togglePause);
$('restartPauseBtn').addEventListener('click', restartCurrent);
$('nextBtn').addEventListener('click', () => { sound.ensure(); state.nextScene(); sound.playClick(); });
$('replayBtn').addEventListener('click', () => { sound.ensure(); state.replayScene(); sound.playClick(); });
$('retryBtn').addEventListener('click', () => { sound.ensure(); state.retryScene(); sound.playClick(); });
$('againBtn').addEventListener('click', () => { sound.ensure(); state.startCampaign(0); sound.playClick(); });
els.hintBtn.addEventListener('click', handleHint);
els.lensBtn.addEventListener('click', toggleLens);
els.pauseBtn.addEventListener('click', togglePause);
els.restartBtn.addEventListener('click', restartCurrent);
els.soundBtn.addEventListener('click', toggleMute);

for (let i = 0; i < SCENES.length; i += 1) {
  const chip = document.createElement('button');
  chip.className = 'sceneChip';
  chip.textContent = `${i + 1}. ${SCENES[i].name}`;
  chip.addEventListener('click', () => {
    sound.ensure();
    state.startCampaign(i);
    sound.playClick();
  });
  els.sceneMap.appendChild(chip);
}

// ---- keyboard cursor: hunt by keyboard alone, not only by mouse ----
// Arrows/WASD aim a dashed gold ring on one picture (the renderer's existing
// mirrored ring answers on the other), Shift creeps in fine steps, Tab swaps
// the picture being aimed at, and Enter/Space picks. A pointermove hands
// control straight back to the mouse. The gold dash keeps this cursor
// visually distinct from the solid coral rings that mark a found change.
let keyboardCursor = { panel: 'left', x: 320, y: 240, active: false };
let keyboardCursorEl = null;

function panelSize() {
  return { width: els.canvasLeft.width || 640, height: els.canvasLeft.height || 480 };
}

/** Build the keyboard ring once: dashed gold border, coral centre dot. */
function ensureKeyboardCursorEl() {
  if (keyboardCursorEl) return keyboardCursorEl;
  const el = document.createElement('div');
  el.id = 'keyboardCursor';
  el.setAttribute('aria-hidden', 'true');
  el.style.cssText =
    'position:absolute;width:48px;height:48px;margin:-24px 0 0 -24px;' +
    'border:3px dashed #ffc94d;border-radius:50%;pointer-events:none;z-index:6;' +
    'box-shadow:0 2px 10px rgba(0,0,0,0.45), inset 0 0 0 2px rgba(43,33,53,0.55);';
  const dot = document.createElement('span');
  dot.style.cssText =
    'position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px 0 0 -4px;' +
    'border-radius:50%;background:#ff5d73;border:2px solid #fff6e9;';
  el.appendChild(dot);
  el.hidden = true;
  keyboardCursorEl = el;
  return el;
}

/** Park the ring over the aimed picture (or hide it away from play). */
function syncKeyboardCursorEl() {
  const el = ensureKeyboardCursorEl();
  if (!keyboardCursor.active || state.screen !== SCREEN_PLAY) {
    el.hidden = true;
    return;
  }
  const canvas = keyboardCursor.panel === 'left' ? els.canvasLeft : els.canvasRight;
  const wrap = canvas.closest('.canvasWrap');
  if (wrap) wrap.appendChild(el);
  const { width, height } = panelSize();
  el.hidden = false;
  el.style.left = `${(keyboardCursor.x / width) * 100}%`;
  el.style.top = `${(keyboardCursor.y / height) * 100}%`;
}

function noteKeyboardShortcuts() {
  const hints = document.getElementById('shortcutHints');
  if (hints && !hints.dataset.keyboardAim) {
    hints.dataset.keyboardAim = '1';
    hints.innerHTML =
      '<b>Arrows/WASD</b> aim &middot; <b>Shift</b> creep &middot; <b>Tab</b> picture &middot; <b>Enter</b> pick &middot; ' +
      '<b>H</b> hint &middot; <b>L</b> lens &middot; <b>P</b> pause &middot; <b>R</b> restart &middot; <b>M</b> mute';
  }
}

/** Place the keyboard ring, clamped inside the panel, and mirror the hover. */
function setKeyboardCursor(panel, x, y, announceActivation = false) {
  const { width, height } = panelSize();
  const wasActive = keyboardCursor.active;
  keyboardCursor.panel = panel === 'right' ? 'right' : 'left';
  keyboardCursor.x = Math.max(0, Math.min(width, x));
  keyboardCursor.y = Math.max(0, Math.min(height, y));
  keyboardCursor.active = true;
  hover = { panel: keyboardCursor.panel, x: keyboardCursor.x, y: keyboardCursor.y };
  syncKeyboardCursorEl();
  noteKeyboardShortcuts();
  if (announceActivation && !wasActive) {
    showToast('Keyboard cursor on — arrows aim, Shift creeps, Tab swaps picture, Enter picks');
  }
}

function moveKeyboardCursor(dx, dy) {
  setKeyboardCursor(keyboardCursor.panel, keyboardCursor.x + dx, keyboardCursor.y + dy, true);
}

function switchKeyboardPanel() {
  const next = keyboardCursor.panel === 'left' ? 'right' : 'left';
  setKeyboardCursor(next, keyboardCursor.x, keyboardCursor.y, true);
  showToast(`Keyboard cursor on the ${next === 'left' ? 'Original' : 'Twin'} — Enter picks here`);
}

/** Give the mouse back: a pointermove retires the keyboard ring. */
function deactivateKeyboardCursor() {
  keyboardCursor.active = false;
  if (keyboardCursorEl) keyboardCursorEl.hidden = true;
}

/**
 * Screenshot staging aid: park the ring where it reads in a shot without
 * betraying an unfound change — the grid point with the most clearance from
 * every still-hidden difference, biased toward the upper-left of the scene.
 */
function placeKeyboardCursorForShot() {
  if (state.screen !== SCREEN_PLAY) return;
  const { width, height } = panelSize();
  const hidden = state.scene.differences.filter((d) => !state.found.has(d.id));
  let best = null;
  let bestScore = -Infinity;
  for (let x = 70; x <= width - 70; x += 35) {
    for (let y = 70; y <= height - 70; y += 35) {
      let clearance = Infinity;
      for (const d of hidden) clearance = Math.min(clearance, Math.hypot(x - d.x, y - d.y) - d.r);
      const score = Math.min(clearance, 140) - 0.25 * Math.hypot(x - 180, y - 170);
      if (score > bestScore) { bestScore = score; best = { x, y }; }
    }
  }
  if (best) setKeyboardCursor('left', best.x, best.y);
}

/** Arrow/WASD aiming, Tab panel swap, Enter/Space picking — play screen only. */
function attachKeyboardCursorKeys() {
  window.addEventListener('keydown', (ev) => {
    if (state.screen !== SCREEN_PLAY) return;
    const key = ev.key;
    const lower = key.toLowerCase();
    const isAimKey = key.startsWith('Arrow') || ['w', 'a', 's', 'd'].includes(lower);
    if (isAimKey) {
      ev.preventDefault();
      const step = ev.shiftKey ? 6 : 18;
      if (!keyboardCursor.active) {
        const { width, height } = panelSize();
        setKeyboardCursor(keyboardCursor.panel, width / 2, height / 2, true);
      }
      let dx = 0;
      let dy = 0;
      if (key === 'ArrowUp' || lower === 'w') dy = -step;
      else if (key === 'ArrowDown' || lower === 's') dy = step;
      else if (key === 'ArrowLeft' || lower === 'a') dx = -step;
      else if (key === 'ArrowRight' || lower === 'd') dx = step;
      moveKeyboardCursor(dx, dy);
      return;
    }
    if (key === 'Tab') {
      ev.preventDefault();
      if (!keyboardCursor.active) {
        const { width, height } = panelSize();
        setKeyboardCursor(keyboardCursor.panel, width / 2, height / 2, true);
      } else {
        switchKeyboardPanel();
      }
      return;
    }
    if ((key === 'Enter' || key === ' ') && keyboardCursor.active) {
      ev.preventDefault();
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      handlePick(keyboardCursor.panel, keyboardCursor.x, keyboardCursor.y);
    }
  });
}

attachPanelInput({
  leftCanvas: els.canvasLeft,
  rightCanvas: els.canvasRight,
  onPick: handlePick,
  onHover: (point) => {
    hover = point;
    if (point) deactivateKeyboardCursor();
  },
  lensEl: els.lens,
  lensCanvas: els.lensCanvas,
  lensCtx,
  lensOn: () => lensArmed && state.screen === SCREEN_PLAY,
  drawLens,
});

attachKeyboard({
  onHint: handleHint,
  onPause: togglePause,
  onMute: toggleMute,
  onLens: toggleLens,
  onRestart: restartCurrent,
  onConfirm: () => {
    if (state.screen === SCREEN_PLAY) return false;
    sound.ensure();
    return confirmAction();
  },
});
attachKeyboardCursorKeys();

// ---- screenshot staging (?shot=cover|dest|market|complete) ----
const params = new URLSearchParams(window.location.search);
const shot = requestedShot(params);
if (shot) {
  const sceneParam = Number(params.get('scene'));
  if (Number.isInteger(sceneParam) && params.get('scene') !== null) state.resetScene(sceneParam);
  stageShot(state, shot);
  placeKeyboardCursorForShot();
  lastHudSignature = '';
}

// ---- main loop ----
let lastNow = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  state.tick(dt);
  if (state.ticked) sound.playTick();
  if (state.screen !== lastScreen) {
    onScreenChanged(lastScreen, state.screen);
    lastScreen = state.screen;
  }
  drawBothPanels(leftCtx, rightCtx, state, hover, now / 1000);
  syncKeyboardCursorEl();
  syncOverlays();
  syncHud();
  requestAnimationFrame(frame);
}

syncSceneParts();
syncOverlays();
syncHud();
announce('Second Look. Two pictures side by side. Click a change, or aim with the arrow keys and press Enter.');
requestAnimationFrame(frame);
