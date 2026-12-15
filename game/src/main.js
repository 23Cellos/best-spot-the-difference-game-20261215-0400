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

/** Push the hunt state into every HUD readout. */
function syncHud() {
  const signature = `${state.sceneIndex}|${state.foundCount}|${state.scene.differences.length}|${state.foundOrder.map((d) => d.id).join(',')}`;
  if (signature !== lastHudSignature) {
    lastHudSignature = signature;
    syncSceneParts();
  }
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
  showToast(`Hint: something near here changed (\u221260)`);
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

attachPanelInput({
  leftCanvas: els.canvasLeft,
  rightCanvas: els.canvasRight,
  onPick: handlePick,
  onHover: (point) => { hover = point; },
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

// ---- screenshot staging (?shot=cover|dest|market|complete) ----
const params = new URLSearchParams(window.location.search);
const shot = requestedShot(params);
if (shot) {
  const sceneParam = Number(params.get('scene'));
  if (Number.isInteger(sceneParam) && params.get('scene') !== null) state.resetScene(sceneParam);
  stageShot(state, shot);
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
  syncOverlays();
  syncHud();
  requestAnimationFrame(frame);
}

syncSceneParts();
syncOverlays();
syncHud();
announce('Second Look. Two pictures side by side. Press Start the Hunt to begin.');
requestAnimationFrame(frame);
