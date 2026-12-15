// The hunt itself: scene state, timer, scoring, streaks, hints and mistakes.
// Pure rules with no drawing in it — the renderer reads this, the input
// layer pokes it, and the audio layer reacts to what it reports back.

import { HINT_SECONDS, HINTS_PER_SCENE, SCORING, PANEL } from './config.js';
import { sceneAt, twinChanges } from './scenes.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_COMPLETE = 'complete';
export const SCREEN_TIMEUP = 'timeup';
export const SCREEN_END = 'end';

/** One full run of SECOND LOOK: every scene in the tour, scored as one hunt. */
export class HuntState {
  constructor() {
    this.screen = SCREEN_TITLE;
    this.sceneIndex = 0;
    this.bankedScore = 0;
    this.bestScore = 0;
    try {
      this.bestScore = Number(localStorage.getItem('second-look.best')) || 0;
    } catch {
      this.bestScore = 0;
    }
    this.frozen = false;
    this.resetScene(0);
  }

  get scene() {
    return sceneAt(this.sceneIndex);
  }

  get totalScore() {
    return this.bankedScore + this.sceneScore;
  }

  get foundCount() {
    return this.found.size;
  }

  get remaining() {
    return this.scene.differences.length - this.found.size;
  }

  /** Start a scene fresh: timer full, hints refilled, markers cleared. */
  resetScene(index) {
    this.sceneIndex = Math.max(0, Math.min(5, index));
    this.sceneScore = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.mistakes = 0;
    this.hintsUsed = 0;
    this.hintsLeft = HINTS_PER_SCENE;
    this.timeLeft = this.scene.timeLimit;
    this.sceneTime = 0;
    this.found = new Set();
    this.foundAt = new Map();
    this.foundOrder = [];
    this.bursts = [];
    this.wrongs = [];
    this.activeHint = null;
    this.lastTickSecond = -1;
    this.twin = twinChanges(this.scene);
    this.completeStats = null;
  }

  /** Begin a campaign from a scene: banked score resets, tour runs forward. */
  startCampaign(fromIndex) {
    this.bankedScore = 0;
    this.resetScene(fromIndex);
    this.screen = SCREEN_PLAY;
  }

  /** The difference a tap at (x, y) lands on, if any and not already found. */
  differenceAt(x, y) {
    if (x < 0 || y < 0 || x > PANEL.width || y > PANEL.height) return null;
    let best = null;
    let bestDist = Infinity;
    for (const d of this.scene.differences) {
      if (this.found.has(d.id)) continue;
      const dist = Math.hypot(x - d.x, y - d.y);
      if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
    }
    return best;
  }

  /** Judge a tap on either panel. Returns an outcome the caller announces. */
  pick(x, y, panel) {
    if (this.screen !== SCREEN_PLAY) return { result: 'idle' };
    const d = this.differenceAt(x, y);
    if (!d) {
      const already = this.scene.differences.find((x2) => this.found.has(x2.id) && Math.hypot(x - x2.x, y - x2.y) <= x2.r);
      if (already) return { result: 'already', difference: already };
      this.mistakes += 1;
      this.streak = 0;
      this.sceneScore = Math.max(0, this.sceneScore - SCORING.wrongPenalty);
      this.timeLeft = Math.max(0, this.timeLeft - SCORING.wrongTimeCost);
      this.wrongs.push({ x, y, panel, born: this.sceneTime });
      return { result: 'wrong' };
    }
    this.found.add(d.id);
    this.foundAt.set(d.id, this.sceneTime);
    this.foundOrder.push(d);
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    const points = SCORING.findBase + SCORING.findStreakStep * Math.min(SCORING.findStreakCap, this.streak - 1);
    this.sceneScore += points;
    this.timeLeft = Math.min(this.scene.timeLimit, this.timeLeft + SCORING.findTimeBonus);
    this.bursts.push({ x: d.x, y: d.y, born: this.sceneTime });
    if (this.activeHint && this.activeHint.id === d.id) this.activeHint = null;
    const outcome = { result: 'found', difference: d, points, streak: this.streak };
    if (this.remaining === 0) this.finishScene();
    return outcome;
  }

  /** Spend a hint: a golden halo rings one unfound difference for a few seconds. */
  useHint() {
    if (this.screen !== SCREEN_PLAY || this.hintsLeft <= 0 || this.remaining === 0) return null;
    const unfound = this.scene.differences.filter((d) => !this.found.has(d.id));
    const pickIdx = Math.floor(Math.random() * unfound.length);
    const target = unfound[pickIdx];
    this.hintsLeft -= 1;
    this.hintsUsed += 1;
    this.sceneScore = Math.max(0, this.sceneScore - SCORING.hintCost);
    this.activeHint = { id: target.id, until: this.sceneTime + HINT_SECONDS };
    return target;
  }

  /** Advance the clock by dt seconds of play. Handles expiry and hint decay. */
  tick(dt) {
    this.sceneTime += dt;
    this.bursts = this.bursts.filter((b) => this.sceneTime - b.born < 0.95);
    this.wrongs = this.wrongs.filter((w) => this.sceneTime - w.born < 0.7);
    if (this.activeHint && this.sceneTime > this.activeHint.until) this.activeHint = null;
    if (this.screen !== SCREEN_PLAY || this.frozen) return;
    this.timeLeft -= dt;
    const whole = Math.ceil(this.timeLeft);
    if (whole <= 5 && whole >= 1 && whole !== this.lastTickSecond) {
      this.lastTickSecond = whole;
      this.ticked = whole;
    } else {
      this.ticked = 0;
    }
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.timedOut();
    }
  }

  /** Bank the scene: time bonus, star rating and the next screen. */
  finishScene() {
    const timeBonus = Math.round(this.timeLeft) * SCORING.timeBonusPerSecond;
    let stars = 3;
    if (this.mistakes > 0) stars -= 1;
    if (this.hintsUsed > 1) stars -= 1;
    if (this.mistakes > 3) stars -= 1;
    stars = Math.max(1, stars);
    this.completeStats = {
      sceneScore: this.sceneScore,
      timeBonus,
      stars,
      mistakes: this.mistakes,
      hintsUsed: this.hintsUsed,
      bestStreak: this.bestStreak,
      timeLeft: Math.round(this.timeLeft),
    };
    this.bankedScore += this.sceneScore + timeBonus;
    this.sceneScore = 0;
    this.saveBest();
    this.screen = this.sceneIndex >= 5 ? SCREEN_END : SCREEN_COMPLETE;
  }

  /** Time ran out: a penalty, then the same scene again with the clock reset. */
  timedOut() {
    this.screen = SCREEN_TIMEUP;
    this.bankedScore = Math.max(0, this.bankedScore - SCORING.timeoutPenalty);
  }

  /** Retry after a timeout, keeping the banked score from finished scenes. */
  retryScene() {
    this.resetScene(this.sceneIndex);
    this.screen = SCREEN_PLAY;
  }

  /** Replay the just-finished scene for a better star rating. */
  replayScene() {
    this.bankedScore = Math.max(0, this.bankedScore - this.completeStats.sceneScore - this.completeStats.timeBonus);
    this.resetScene(this.sceneIndex);
    this.screen = SCREEN_PLAY;
  }

  /** Move on from a completed scene to the next in the tour. */
  nextScene() {
    this.resetScene(this.sceneIndex + 1);
    this.screen = SCREEN_PLAY;
  }

  /** Remember the best total in this browser, when storage allows it. */
  saveBest() {
    this.bestScore = Math.max(this.bestScore, this.totalScore);
    try {
      localStorage.setItem('second-look.best', String(this.bestScore));
    } catch {
      // Private browsing or a hosted frame may refuse; the hunt goes on.
    }
  }

  /** A rank title for a finished tour, from the final total. */
  rankTitle() {
    const s = this.totalScore;
    if (s >= 10000) return 'Eagle Eye';
    if (s >= 8200) return 'Sharp Eye';
    if (s >= 6400) return 'Keen Eye';
    if (s >= 4500) return 'Steady Eye';
    return 'Warming Up';
  }
}
