// Sheet geometry, teams and the Caldera tournament ladder.
export const W = 1280, H = 720;
export const SHEET = { x: 56, y: 118, w: 1168, h: 492 };
export const HOUSE = { x: 1032, y: 364, rings: [152, 104, 58, 20] };
export const HACK = { x: 168, y: 364 };
export const HOG_X = 612, BACK_X = 1196, TEE_X = HOUSE.x;
export const STONE_R = 17, STONES_PER_END = 8, ENDS = 8;
export const FRICTION = 56;            // px/s^2 on unswept volcanic ice
export const SWEPT_FRICTION = 37;      // sweeping warms the pebble: stone runs farther
export const TEAMS = [
  { id: 0, name: 'YOU', short: 'YOU', color: '#12c2b8', dark: '#067a74', handle: '#0aa79e' },
  { id: 1, name: 'RIVAL', short: 'RIV', color: '#ffb02e', dark: '#b96a00', handle: '#f59a12' },
];
// Five named skips on the rim ladder: aim error (radians) and weight error shrink as you climb.
export const LADDER = [
  { skip: 'Pippa Ash',    club: 'Cinder Rookies',   aimErr: 0.030, weightErr: 0.075, aggression: 0.25 },
  { skip: 'Marco Basalt', club: 'Quarrymen',        aimErr: 0.022, weightErr: 0.058, aggression: 0.40 },
  { skip: 'Sable Vane',   club: 'Obsidian Sisters', aimErr: 0.016, weightErr: 0.044, aggression: 0.55 },
  { skip: 'Old Ferric',   club: 'The Forge Four',   aimErr: 0.011, weightErr: 0.032, aggression: 0.70 },
  { skip: 'Vesna Caldera',club: 'Rim Champions',    aimErr: 0.007, weightErr: 0.022, aggression: 0.85 },
];
export const SHOT_TYPES = [
  { id: 'draw',    label: 'DRAW',    key: '1', power: 0.45, blurb: 'Curl it into the house' },
  { id: 'guard',   label: 'GUARD',   key: '2', power: 0.32, blurb: 'Park it in front' },
  { id: 'takeout', label: 'TAKEOUT', key: '3', power: 0.86, blurb: 'Blast their stone out' },
];
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
