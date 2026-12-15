// Every tuning number for SECOND LOOK in one place: panel size, scoring,
// timer pressure, hint costs and the colour language both pictures share.

export const PANEL = { width: 640, height: 480 };

export const SCORING = {
  findBase: 100,
  findStreakStep: 25,
  findStreakCap: 6,
  wrongPenalty: 25,
  wrongTimeCost: 4,
  findTimeBonus: 2,
  hintCost: 60,
  timeBonusPerSecond: 5,
  timeoutPenalty: 150,
};

export const HINTS_PER_SCENE = 3;
export const HINT_SECONDS = 4;

export const COLORS = {
  ink: '#2b2135',
  cream: '#fff6e9',
  coral: '#ff5d73',
  teal: '#2ec4b6',
  gold: '#ffc94d',
  plum: '#3a2b4d',
};

export const FONT_STACK = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
