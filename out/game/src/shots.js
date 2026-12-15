// Screenshot staging behind ?shot=cover|dest|market|complete. Each shot
// plays the real hunt forward to a telling moment — some differences found
// and ringed, the rest still hiding, the counter counting down — then
// freezes the clock so the frame holds still for the camera.

import { SCREEN_COMPLETE, SCREEN_PLAY } from './state.js';

/** Mark a list of differences found, settled long ago with their rings set. */
function presetFound(state, ids, scoreEach = 125) {
  state.foundOrder = [];
  for (const id of ids) {
    const d = state.scene.differences.find((x) => x.id === id);
    if (!d) continue;
    state.found.add(d.id);
    state.foundAt.set(d.id, -5 - state.foundOrder.length);
    state.foundOrder.push(d);
    state.sceneScore += scoreEach;
  }
}

/** Set the hunt to the named screenshot scene. Returns true if it matched. */
export function stageShot(state, name) {
  state.frozen = true;
  state.bursts = [];
  state.wrongs = [];

  if (name === 'cover') {
    state.resetScene(0);
    state.screen = SCREEN_PLAY;
    presetFound(state, ['clock-hour', 'missing-book', 'teapot-color']);
    state.streak = 3;
    state.bestStreak = 3;
    state.timeLeft = 74;
    state.mistakes = 0;
    return true;
  }

  if (name === 'dest') {
    state.resetScene(1);
    state.screen = SCREEN_PLAY;
    presetFound(state, ['umbrella-stripe', 'cooler-lid'], 130);
    const target = state.scene.differences.find((d) => d.id === 'extra-gull');
    state.activeHint = { id: target.id, until: 9999 };
    state.streak = 2;
    state.bestStreak = 2;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.timeLeft = 88;
    return true;
  }

  if (name === 'market') {
    state.resetScene(4);
    state.screen = SCREEN_PLAY;
    presetFound(state, ['sign-moon', 'vendor-pompom', 'lantern-color', 'fish-spot', 'drum-pattern', 'cat-scarf'], 150);
    state.streak = 4;
    state.bestStreak = 4;
    state.hintsLeft = 1;
    state.hintsUsed = 2;
    state.mistakes = 1;
    state.timeLeft = 52;
    return true;
  }

  if (name === 'complete') {
    state.resetScene(2);
    state.screen = SCREEN_PLAY;
    state.bankedScore = 5030;
    presetFound(state, state.scene.differences.map((d) => d.id), 140);
    state.mistakes = 1;
    state.hintsUsed = 1;
    state.hintsLeft = 2;
    state.bestStreak = 5;
    state.streak = 5;
    state.timeLeft = 38;
    state.finishScene();
    state.screen = SCREEN_COMPLETE;
    return true;
  }

  if (name === 'cabin') {
    state.resetScene(2);
    state.screen = SCREEN_PLAY;
    presetFound(state, ['snowman-scarf', 'lantern-core', 'picture-peak'], 140);
    state.streak = 2;
    state.bestStreak = 2;
    state.timeLeft = 83;
    return true;
  }

  if (name === 'garden') {
    state.resetScene(3);
    state.screen = SCREEN_PLAY;
    presetFound(state, ['bunting-flag', 'cake-cherry', 'frog-spots', 'can-color'], 135);
    state.streak = 3;
    state.bestStreak = 3;
    state.timeLeft = 71;
    return true;
  }

  if (name === 'observatory') {
    state.resetScene(5);
    state.screen = SCREEN_PLAY;
    presetFound(state, ['planet-ring', 'robot-eye', 'chart-stars', 'moon-crater', 'scope-stripe'], 155);
    state.streak = 5;
    state.bestStreak = 5;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.timeLeft = 96;
    return true;
  }

  state.frozen = false;
  return false;
}

/** True when the page was opened for a screenshot (a ?shot= name is present). */
export function requestedShot(params) {
  return params.get('shot') || null;
}
