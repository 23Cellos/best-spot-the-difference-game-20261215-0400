// The scene registry: the tour of SECOND LOOK, in play order. Each scene
// names its painter, its time allowance and every planted difference with
// the spot a tap must land in. Difficulty climbs scene by scene — more
// differences, smaller targets, quieter changes.

import { drawReadingRoom } from './scene-library.js';
import { drawSeasidePicnic } from './scene-seaside.js';
import { drawMountainCabin } from './scene-cabin.js';
import { drawGardenTea } from './scene-garden.js';
import { drawNightMarket } from './scene-market.js';
import { drawObservatory } from './scene-observatory.js';

/** A difference: id (used by the painter), label (announced on the find), tap spot. */
function diff(id, label, x, y, r) {
  return { id, label, x, y, r };
}

export const SCENES = [
  {
    id: 'library',
    name: 'The Reading Room',
    blurb: 'A lamplit library, a sleeping cat and six gentle changes.',
    timeLimit: 90,
    draw: drawReadingRoom,
    differences: [
      diff('moon-phase', 'The Moon', 132, 92, 38),
      diff('clock-hour', 'Clock Time', 288, 118, 48),
      diff('missing-book', 'Missing Book', 505, 108, 40),
      diff('globe-sea', 'Globe Seas', 340, 302, 50),
      diff('cat-tail', 'Cat Tail', 362, 450, 34),
      diff('teapot-color', 'Teapot Colour', 102, 320, 42),
    ],
  },
  {
    id: 'seaside',
    name: 'Seaside Picnic',
    blurb: 'Umbrella shade, a sailboat and lunch on the sand. Eight changes.',
    timeLimit: 105,
    draw: drawSeasidePicnic,
    differences: [
      diff('umbrella-stripe', 'Umbrella Stripe', 228, 205, 74),
      diff('sail-stripe', 'Sail Stripe', 495, 215, 36),
      diff('extra-gull', 'Extra Gull', 342, 66, 40),
      diff('kite-bow', 'Kite Bow', 522, 196, 34),
      diff('lighthouse-band', 'Lighthouse Bands', 66, 268, 46),
      diff('cooler-lid', 'Cooler Lid', 310, 396, 46),
      diff('melon-seeds', 'Melon Seeds', 396, 432, 36),
      diff('castle-flag', 'Castle Flag', 552, 370, 36),
    ],
  },
  {
    id: 'cabin',
    name: 'Mountain Cabin',
    blurb: 'Firelight, aurora and a snowman at the window. Seven changes.',
    timeLimit: 115,
    draw: drawMountainCabin,
    differences: [
      diff('aurora-stars', 'Aurora Stars', 142, 150, 72),
      diff('snowman-scarf', 'Snowman Scarf', 128, 362, 42),
      diff('chair-cushion', 'Chair Cushion', 320, 368, 46),
      diff('ski-stripe', 'Ski Stripe', 596, 302, 38),
      diff('lantern-core', 'Lantern Glow', 316, 80, 38),
      diff('picture-peak', 'Picture Peak', 524, 104, 44),
      diff('mantel-mug', 'Mantel Mug', 532, 182, 30),
    ],
  },
  {
    id: 'garden',
    name: 'Garden Tea Party',
    blurb: 'Bunting, cake and a frog of distinction. Eight changes.',
    timeLimit: 125,
    draw: drawGardenTea,
    differences: [
      diff('bunting-flag', 'Bunting Flag', 321, 74, 38),
      diff('bird-crest', 'Bird Crest', 140, 56, 32),
      diff('butterfly-dots', 'Butterfly Dots', 512, 168, 46),
      diff('teapot-steam', 'Teapot Steam', 268, 274, 36),
      diff('cake-cherry', 'Cake Cherries', 348, 302, 38),
      diff('frog-spots', 'Frog Spots', 128, 434, 36),
      diff('can-color', 'Watering Can', 532, 420, 50),
      diff('bed-flower', 'Flower Bed', 462, 448, 30),
    ],
  },
  {
    id: 'market',
    name: 'Night Market',
    blurb: 'Lanterns, drums and a fox who sells oranges. Nine changes.',
    timeLimit: 135,
    draw: drawNightMarket,
    differences: [
      diff('string-bulb', 'String Bulb', 466, 78, 32),
      diff('sign-moon', 'Market Sign', 320, 152, 38),
      diff('vendor-pompom', 'Fox Pompom', 320, 256, 34),
      diff('parasol-dot', 'Parasol Spots', 150, 300, 44),
      diff('lantern-color', 'Paper Lantern', 122, 282, 38),
      diff('fish-spot', 'Spotted Fish', 128, 352, 38),
      diff('cat-scarf', 'Cat Scarf', 102, 438, 34),
      diff('drum-pattern', 'Drum Pattern', 514, 362, 38),
      diff('balloon-count', 'Balloons', 586, 182, 56),
    ],
  },
  {
    id: 'observatory',
    name: 'Starlight Observatory',
    blurb: 'The final hunt: ten quiet changes among the stars.',
    timeLimit: 150,
    draw: drawObservatory,
    differences: [
      diff('planet-ring', 'Planet Ring', 132, 128, 68),
      diff('wall-star', 'Wall Star', 452, 236, 32),
      diff('rocket-window', 'Rocket Window', 170, 236, 32),
      diff('plush-patch', 'Plush Patch', 96, 242, 28),
      diff('scope-stripe', 'Telescope Stripe', 325, 305, 46),
      diff('chart-stars', 'Star Chart', 240, 384, 50),
      diff('book-spine', 'Book Spine', 332, 382, 38),
      diff('moon-crater', 'Moon Model', 420, 358, 38),
      diff('plant-leaf', 'Plant Leaf', 84, 386, 42),
      diff('robot-eye', 'Robot Eyes', 552, 296, 36),
    ],
  },
];

/** The empty change-set that paints the original (left) picture. */
export const NO_CHANGES = new Set();

/** The full change-set that paints the twin (right) picture of a scene. */
export function twinChanges(scene) {
  return new Set(scene.differences.map((d) => d.id));
}

/** Look a scene up by index, clamped into range. */
export function sceneAt(index) {
  const i = Math.max(0, Math.min(SCENES.length - 1, index));
  return SCENES[i];
}
