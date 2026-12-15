[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/23Cellos/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/23Cellos/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400)

Compete in this bounty at [make.fun](https://make.fun/c/best-spot-the-difference-game-20261215-0400).

# SECOND LOOK — the twin-picture detective hunt

A spot-the-difference game in the browser. Two near-identical scenes sit
side by side — **The Original** and **The Twin** — and somebody has quietly
tampered with the second one. Study both pictures, click every change to
ring it on both, and clear all six scenes before the clock wins.

**Play:** open the game in a desktop browser (see below) and click
**START THE HUNT**. The four screenshots in `screenshots/` are real renders
of the game mid-hunt (`01-cover.jpg` is the cover); `shots.json` lists the
`?shot=` scenes they were taken from.

## How to play

- **Click a difference** on either picture. It rings on both, pays points,
  and feeds your streak — finds in a row are worth more, as long as each
  lands within 12 seconds of the last: idle too long and the streak cools.
- **Wrong taps cost 4 seconds** and break your streak. Tapping an
  already-ringed change just knocks politely.
- **Timer pressure:** the clock bar drains as you play; running out sends
  you back to retry the scene (−150). Unused seconds become a time bonus.
- **Hints (H):** three per scene. A golden halo rings the neighbourhood of
  one hidden change for a few seconds, at a price of 60 points, and the
  message names its sector (upper/lower, left/centre/right) — search that
  neighbourhood; the exact spot is still yours to find.
- **Lens (L):** a magnifier follows the mouse over either picture, and a
  dashed ring on the opposite picture mirrors where you are pointing.
- **Stars:** finish a scene cleanly for three stars; mistakes and hints
  cost them. Honours after the sixth scene run from *Warming Up* to
  *Eagle Eye*.
- **Keyboard hunt:** arrow keys or `W`/`A`/`S`/`D` aim a dashed gold cursor
  (its mirror ring answers on the other picture), `Shift` creeps in fine
  steps, `Tab` swaps the picture being aimed at, and `Enter`/`Space` picks.
  Moving the mouse hands control straight back to the pointer.
- **Keyboard:** `H` hint · `L` lens · `P`/`Esc` pause · `R` restart ·
  `M` sound · `Enter`/`Space` confirms menus. Sound is synthesised live
  with WebAudio — there are no audio files.

## The six scenes

1. **The Reading Room** — 6 gentle changes: lamplit shelves, a wall clock,
   a sleeping cat, Earl Grey going cold.
2. **Seaside Picnic** — 8 changes: a repainted umbrella stripe, a gull too
   many, a kite bow gone missing.
3. **Mountain Cabin** — 7 changes: aurora stars, a snowman's scarf, ski
   stripes, a cushion gone teal.
4. **Garden Tea Party** — 8 changes: cake cherries, frog spots, steam that
   vanishes, one conspicuously orange blossom.
5. **Night Market** — 9 changes: a missing string bulb, a fox's pompom, a
   balloon let go.
6. **Starlight Observatory** — 10 quiet changes: crater counts, the robot's
   eyes, a constellation with dots gone missing.

Every scene is drawn procedurally in code (vector art on canvas, no image
files): the twin picture is the same painter handed the scene's list of
changes, so each difference is planted exactly where the tap regions say
it is.

## Run it

Static files, no build step, no network requests — everything the game
loads lives under `game/`:

```sh
node serve.ts            # serves game/ at http://localhost:8080
# open http://localhost:8080 in desktop Chrome
```

Or serve `game/` with any static HTTP server. Node 22.18 or later is
needed for `serve.ts` / `main.ts`.

Screenshot staging (used for `screenshots/`): `?shot=cover|dest|market|complete`
(plus `cabin`, `garden`, `observatory` for QA) opens the game already
mid-hunt with the clock frozen.

## Build the hand-in output

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# writes out/game/, out/screenshots/ and out/dossier.json
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with
`buildDossier` from the vendored `vendor/makefun-game.ts` (the kit's copy,
unchanged).

## Layout

| File | Job |
| --- | --- |
| `game/index.html` | Page, HUD (differences-left counter, clock, score, streak), both panels, overlay cards, styles |
| `game/src/main.js` | Boot, frame loop, HUD sync, buttons, toasts, screenshot staging |
| `game/src/state.js` | Hunt rules: scenes, timer, scoring, streaks, hints, mistakes |
| `game/src/scenes.js` | Scene tour and every planted difference (spot + tap radius) |
| `game/src/scene-*.js` | One painter per scene; each takes the change-set and repaints only the tampered details |
| `game/src/art-helpers.js` | Shared canvas primitives: shapes, stars, clouds, creatures |
| `game/src/render.js` | Both panels plus markers, bursts, wrong-tap crosses, hint halo, mirror ring, lens |
| `game/src/input.js` | Pointer conversion, hover/lens tracking, keyboard shortcuts |
| `game/src/audio.js` | WebAudio synth: find chimes that climb with the streak, buzzes, fanfare |
| `game/src/shots.js` | Frozen mid-hunt staging behind `?shot=` |
| `game/src/random.js`, `config.js` | Deterministic placement hashes; every tuning number |

License: MIT (see `LICENSE`).
