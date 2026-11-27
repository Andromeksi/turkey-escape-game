// Gobble Dash — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 640 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** Pixels of scroll per metre of distance. */
export const PX_PER_M = 50;

/** Distance (m) where the run is won: the forest gate. */
export const WIN_DISTANCE = 1000;

/** Stage boundaries in metres: Farmyard -> Barn -> Kitchen. */
export const STAGES = [
  { name: 'FARMYARD', until: 300 },
  { name: 'THE BARN', until: 650 },
  { name: 'THE KITCHEN', until: WIN_DISTANCE },
];

export const TURKEY = {
  x: 320,
  width: 62,
  height: 64,
  slideHeight: 38,
  jumpVel: -920,
  doubleJumpVel: -820,
  gravity: 2600,
  coyote: 0.1,
  slideTime: 0.55,
};

export const RUN = {
  baseSpeed: 380,
  speedPerMetre: 0.34,
  maxSpeed: 720,
  mudSlow: 0.75,
  mudTime: 1.0,
  hitSlow: 0.7,
  hitSlowTime: 0.9,
};

export const HEARTS = 3;
export const INVULN_TIME = 1.6;
export const FEATHER_TIME = 3.0;

export const FARMER = {
  startGap: 260,
  maxGap: 420,
  catchGap: 0,
  gainPerSecond: 14,
  cornBonus: 26,
  featherBonus: 130,
  hitPenalty: 70,
  throwEvery: 4.2,
  throwWindup: 0.6,
};

export const SPAWN = {
  // The gap between hazards must stay jumpable: a jump covers ~0.71 s of
  // travel, so the interval floor keeps the spacing above that plus a margin,
  // even at top speed and in the later stages.
  baseInterval: 1.25,
  minInterval: 0.9,
  intervalPerStage: 0.9,
};

export const KNIFE_FALL = {
  speed: 620,
  telegraph: 0.55,
  stickTime: 1.3,
};

export const SCORE = { perMetre: 1, corn: 10, feather: 25, stageBonus: 50 };

export const PALETTE = {
  title: '#2a1608',
  // One autumn palette per stage: sky top/bottom, sun, far hill, ground, ground line.
  stages: [
    {
      skyTop: '#ff9e4f', skyBottom: '#ffd9a0', sun: '#fff3c4',
      far: '#b0703a', near: '#7c4a21', ground: '#8a5a28', groundTop: '#c98d4b',
      accent: '#e8641b',
    },
    {
      skyTop: '#e86a3c', skyBottom: '#ffb37a', sun: '#ffe9b0',
      far: '#8a4a2e', near: '#5f3018', ground: '#6e4520', groundTop: '#a06a35',
      accent: '#d94f04',
    },
    {
      skyTop: '#7a3b2e', skyBottom: '#e08a5a', sun: '#ffd9a0',
      far: '#5c2a20', near: '#40201a', ground: '#54301e', groundTop: '#7d4a2c',
      accent: '#ff7a2e',
    },
  ],
  turkeyBody: '#8a5230',
  turkeyDark: '#6b3d22',
  turkeyTail: ['#a0522d', '#d2691e', '#e8a33c', '#c9402e'],
  turkeyHead: '#e8dcc8',
  wattle: '#e5534b',
  beak: '#f2b234',
  farmerShirt: '#3f6fb5',
  farmerOveralls: '#2e4a6b',
  farmerSkin: '#e8b98a',
  farmerHat: '#7a5a2e',
  knifeBlade: '#d7dce3',
  knifeHandle: '#7a4a26',
  corn: '#f2c94c',
  cornHusk: '#5a9e3f',
  feather: '#ffd94a',
  oven: '#3d3d46',
  ovenFire: '#ff7a2e',
  hay: '#e8c25a',
  mud: '#5a3a1e',
  fence: '#8a6a42',
  text: '#fff6e8',
  textDark: '#2a1608',
  muted: '#ffd9a0',
  panel: 'rgba(42, 22, 8, 0.82)',
  heart: '#e5534b',
  heartEmpty: 'rgba(255,255,255,0.25)',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'gobble-dash.best';
