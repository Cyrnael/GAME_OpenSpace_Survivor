// L'arène du Maître du Temps : son introduction, puis « Déconnexion », la cinématique de victoire.
// En secondes et en mètres. Deux décors : le bureau (place 'office') et le cadran (place 'dial'), centrés en 0.
import { BOSSES, RARE } from './bosses.js';
import { ease, clamp, follow, shot } from './story-kit.js';

const mix = (a, b, k) => a + (b - a) * k, part = (t, from, to) => ease(clamp((t - from) / (to - from)));
const said = (lines, t) => lines.find(l => t >= l.from && t < l.to), cut = (t, at) => clamp(1 - Math.abs(t - at) / 0.22);
const jolt = (t, u, d = 0.5) => t > u && t < u + d ? 1 - (t - u) / d : 0;
const MASTER = BOSSES.length - 1;
export const speaker = (who, t, name) => ({ bear: BOSSES[RARE].name, clock: 'La pointeuse', master: BOSSES[MASTER].name, screen: 'Le logiciel', duck: 'Le canard', mate: 'Un collègue', team: name })[who];

// --- Introduction : Gryzzly tombe, sa pointeuse sonne, un portail avale l'équipe, et son maître les attend.
export const TIME = 25;
const FALL = 2.2, RING = 6, OPEN = 8, DROP = 10, LAND = 11.6, COME = 12.6, DOWN = 14.4, PICK = 15.2, END = 22.4;
export const LINES = [
  { from: 0.4, to: 2.4, who: 'bear', text: 'Il me manquait… 0,25 h…' },
  { from: 3.2, to: 5.7, who: 'team', text: "On l'a eu ! Plus jamais d'heures à déclarer !" },
  { from: RING, to: 7.7, who: 'clock', text: 'DRIIIIIIING !' },
  { from: OPEN + 0.3, to: DROP - 0.1, who: 'team', text: "Euh… c'est quoi, ce rond par terre ?" },
  { from: PICK + 0.3, to: 17.7, who: 'master', text: 'La cravate de mon Gryzzly…' },
  { from: 18, to: 20, who: 'master', text: 'Vous allez me le payer.' },
  { from: 20.4, to: END - 0.3, who: 'master', text: "À l'heure." },
];
export const BEAR = { x: -3, z: -0.6 }, HOLE = { x: 2.3, z: 0.5, r: 3.7 }, THRONE = { x: 0, z: -4.4 };
const GROUP = [[0.9, 0.2], [2.4, -0.5], [2.2, 1.4], [3.9, 0.1], [0.7, 1.9], [3.7, 1.7], [4.6, -1], [1.3, -1.4]];
const RINGSIDE = [[-1.3, 3.2], [1.3, 3.3], [-3, 2.5], [3, 2.6], [-2.2, 4.5], [2.2, 4.6], [-4.6, 3.6], [4.6, 3.7]];
const SHOTS = [[0, -1.6, 2.3, -0.4, 13, 0.24], [FALL, -1.8, 1.9, -0.4, 12, 0.24], [3, 0.4, 1.3, 0, 13, 0.3], [5.7, 0.4, 1.3, 0, 12.4, 0.3], [RING, -2.6, 0.9, -0.3, 7, 0.36], [7.8, -2.6, 0.9, -0.3, 6.4, 0.36], [OPEN, 2, 0.9, 0.4, 13, 0.46], [LAND - 0.7, 2, 0.7, 0.4, 12, 0.5],
  [LAND - 0.7, 0, 1.6, 0, 27, 0.4], [COME + 0.4, 0, 2, -1, 24, 0.34], [DOWN, 0, 2.1, -2.6, 15, 0.2], [PICK, 0, 2, -3.6, 11, 0.16], [17.9, 0, 2.8, -4, 9.4, 0.1], [20.2, 0, 3.1, -4, 7.8, 0.06], [20.4, 0, 2.4, -3, 18, 0.24], [TIME, 0, 3, -3, 25, 0.36]];
const CUT = LAND - 0.7;
export function scene(t) {
  const dial = t >= CUT, bow = part(t, DOWN, PICK) * (1 - part(t, PICK + 0.2, PICK + 1)), high = 5.5 * (1 - part(t, COME, DOWN)), fell = part(t, FALL, FALL + 0.6);
  return {
    place: dial ? 'dial' : 'office', cam: shot(SHOTS, t), shake: Math.max(jolt(t, FALL + 0.5), jolt(t, OPEN) * 0.7, jolt(t, LAND) * 0.8), burst: null,
    bear: { ...BEAR, y: fell * 0.55, yaw: 0.55, lie: -1.5 * fell, tilt: t < FALL ? Math.sin(t * 6) * 0.13 : 0, seen: !dial, ring: t > RING && t < OPEN ? t - RING : null },
    hole: !dial && t > OPEN - 0.4 ? { ...HOLE, k: part(t, OPEN - 0.4, OPEN + 0.3) } : null,
    crew: i => {
      if (!dial) { const [x, z] = GROUP[i], drop = clamp((t - DROP - i * 0.05) / 0.75), joy = t > 3 && t < 5.7; return { x, z, y: joy ? Math.abs(Math.sin(t * 8 + i)) * 0.22 : -4.2 * drop * drop, yaw: t < OPEN ? Math.atan2(BEAR.x - x, BEAR.z - z) + 0.5 : Math.sin(i * 2.3 + t * 1.5) * 0.6, walk: 0, arms: joy || drop > 0 ? 'up' : null, seen: drop < 1 }; }
      const [x, z] = RINGSIDE[i], f = clamp((t - CUT - i * 0.04) / (LAND - CUT)), hop = t > LAND ? Math.sin(clamp((t - LAND - i * 0.04) / 0.3) * Math.PI) * 0.35 : 0;
      return { x, z, y: 8 * (1 - f * f) + hop, yaw: Math.PI + Math.atan2(-x, 9) * 0.6, walk: 0, arms: f < 1 || t > 20.6 && t < 21.8 ? 'up' : null, seen: true };
    },
    gate: dial ? { x: 0, y: 7.4, z: 3.4, k: 1 - part(t, LAND + 0.3, LAND + 1), flat: true } : null, // le portail du plafond se referme
    door: dial ? { x: THRONE.x, y: 0, z: THRONE.z - 1.6, k: part(t, COME - 0.8, COME) } : null,
    master: { ...THRONE, y: high + 0.1 + (t < DOWN ? Math.sin(t * 2) * 0.1 : 0), yaw: 0, lie: bow * 0.75, seen: dial && t > COME - 0.2, arms: t > 20.4 ? 'up' : t > PICK - 0.4 && t < 20.4 ? { l: mix(-0.3, -1.75, part(t, PICK + 0.2, PICK + 1)), r: -0.2 } : { l: -0.35, r: -0.35, wide: 0.7 }, size: 1.75 },
    tie: { held: t > PICK + 0.15, seen: dial && t < 20.4 }, spin: t > 20.4 ? (t - 20.4) * 3 : 0,
    line: said(LINES, t), end: t > END + 0.2, dark: clamp((0.5 - t) / 0.5) + cut(t, CUT) + part(t, END - 0.3, END + 0.2) * 0.88,
  };
}
export const CUES = [[0.4, 'groan'], [FALL + 0.45, 'slam'], [FALL + 0.5, 'boom'], [3.2, 'event1'], [RING, 'ringing'], [RING + 0.8, 'ringing'], [OPEN - 0.3, 'warp'], [DROP, 'film'], [LAND, 'slam'], [COME - 0.7, 'warp'], [COME, 'boss'], [PICK + 0.2, 'pick'], [20.4, 'gong'], [END, 'gong']];

// --- « Déconnexion » : sa montre casse, son portail l'aspire, retour au bureau un vendredi à 17 h.
export const END_TIME = 33;
const CRACK = 3.9, SUCK = 5.8, GONE = 9, BACK = 9.8, ASK = 13.4, READ = 18, PLUG = 21.2, PULL = 22.2, DUCK = 24.6, COIN = 27.2, OVER = 29.6;
export const END_LINES = [
  { from: 0.4, to: 3.8, who: 'master', text: BOSSES[MASTER].last },
  { from: SUCK, to: GONE - 0.4, who: 'master', text: 'Attendez ! Il vous reste une ligne à remplir !' },
  { from: BACK + 0.9, to: ASK - 0.5, who: 'team', text: "Le bureau ! Et on est… vendredi, 17 h !" },
  { from: PULL + 0.4, to: DUCK, who: 'mate', text: 'Oups. Panne de courant.' },
  { from: COIN, to: OVER - 0.3, who: 'duck', text: 'Coin.' },
];
export const SCREEN = { x: 0, z: -2.6 }, SOCKET = { x: 3.4, z: -2.9 };
const HOME = [[-1.1, 1.2], [1.2, 1.3], [-2.8, 0.6], [2.9, 0.7], [-2.1, 2.5], [2.1, 2.6], [-4.3, 1.6], [4.4, 1.7]];
const END_SHOTS = [[0, 0, 2.1, -2.6, 9, 0.14], [CRACK, 0, 1.9, -2.6, 8, 0.1], [CRACK + 0.8, 0, 2, -2.6, 8.4, 0.14], [SUCK, 0, 2.2, -2, 15, 0.26], [GONE, 0, 1.8, -2, 17, 0.32], [BACK, 0, 1.9, -0.6, 13.5, 0.2], [ASK - 0.6, 0, 1.8, -1, 12, 0.2], [READ, 0, 1.5, 0.4, 9.5, 0.16], [PLUG - 0.8, 0, 1.5, 0.4, 9, 0.16], [PLUG - 0.8, 2.6, 1.1, -1.6, 9, 0.24], [DUCK - 0.2, 2.4, 1.1, -1.6, 8.4, 0.24], [DUCK, 0, 0.9, 1.6, 12, 0.24], [COIN - 0.5, 0.2, 0.75, 3.2, 5, 0.18], [END_TIME, 0.2, 0.75, 3.2, 4.6, 0.18]];
export function finale(t) {
  const office = t >= BACK, pull = part(t, SUCK, GONE - 0.3), crack = clamp((t - CRACK) / 0.35), glance = t > READ && t < PLUG - 0.8;
  const bird = follow([[DUCK, -9, 3.4], [COIN - 0.5, 0.2, 3.4], [OVER, 0.2, 3.4], [OVER + 3, 7, 3.4]], t, 0), out = t > PULL;
  return {
    place: office ? 'office' : 'dial', cam: shot(END_SHOTS, t), shake: Math.max(jolt(t, CRACK), jolt(t, GONE, 0.4), jolt(t, PULL, 0.3) * 0.6), burst: t > CRACK && t < CRACK + 0.7 ? (t - CRACK) / 0.7 : null, crack,
    door: office ? null : { x: 0, y: 0, z: THRONE.z - 1.4, k: part(t, SUCK - 1, SUCK - 0.2) * (1 - part(t, GONE - 0.2, GONE + 0.2)) },
    master: { x: Math.sin(t * 13) * 0.12 * (pull > 0 ? 1 - pull : 0), y: pull * 1.4, z: mix(THRONE.z + 1.8, THRONE.z - 1.3, pull), yaw: pull * pull * 9, lie: t < SUCK ? 0.12 : -0.5 * pull, tilt: t < SUCK ? Math.sin(t * 3) * 0.06 : 0, size: 1.75 * (1 - pull * 0.93), seen: t < GONE - 0.25, arms: t < CRACK ? { l: -0.5, r: -0.5, wide: 0.3 } : 'up' },
    spin: t > CRACK ? (t - CRACK) * 5 : 0, suck: t > SUCK && t < GONE ? pull : 0,
    screen3: office ? { on: t > ASK - 0.6 && !out, spark: t > PULL && t < PULL + 0.5 ? (t - PULL) / 0.5 : null, pulled: out } : null,
    ask: t > ASK && t < READ ? { k: part(t, ASK, ASK + 0.35) * (1 - part(t, READ - 0.35, READ)), type: clamp((t - ASK - 0.4) / 1.6), blink: t % 0.8 < 0.4 } : null,
    crew: i => {
      if (!office) { const [x, z] = RINGSIDE[i], joy = t > GONE - 0.1; return { x, z, y: joy ? Math.abs(Math.sin(t * 9 + i)) * 0.25 : 0, yaw: Math.PI + Math.atan2(-x, 9) * 0.6, walk: 0, arms: joy ? 'up' : null, seen: true }; }
      const [x, z] = HOME[i], joy = t > BACK + 0.8 && t < ASK - 0.6 || t > PULL + 0.5 && t < DUCK - 0.2, look = glance ? Math.sin(t * 2.4 + i * Math.PI) * 1.2 : t > DUCK ? Math.atan2(bird.x - x, 3.4 - z) : t > ASK - 0.6 && t < READ ? Math.PI : t > PLUG - 0.8 ? Math.atan2(SOCKET.x - x, SOCKET.z - z) : 0;
      if (t > PLUG - 0.8 && t < DUCK - 0.2 && i !== 1) { const j = i && i - 1; return { x: 0.2 - j * 0.95, z: -0.9 + j % 2 * 0.8, y: joy ? Math.abs(Math.sin(t * 8 + i)) * 0.2 : 0, yaw: 1.3, walk: 0, arms: joy ? 'up' : null, seen: true }; } // de côté, pour laisser voir la prise
      if (i === 1 && t > PLUG - 1.4) { const p = follow([[PLUG - 1.4, x, z], [PLUG, SOCKET.x - 1.05, SOCKET.z + 0.55], [60, SOCKET.x - 1.05, SOCKET.z + 0.56]], t, out && t > PULL + 0.4 ? 0.2 : 1.6); return { ...p, y: 0, arms: t > PLUG ? { l: 0, r: out ? -1.7 : -1.1 } : null, plug: out, seen: true }; }
      return { x, z, y: joy ? Math.abs(Math.sin(t * 8 + i)) * 0.2 : 0, yaw: look, walk: 0, arms: joy ? 'up' : null, seen: true };
    },
    duck: { ...bird, y: bird.walk ? Math.abs(Math.sin(t * 13)) * 0.12 : 0, tilt: bird.walk ? Math.sin(t * 13) * 0.16 : 0, seen: t > DUCK },
    line: said(END_LINES, t), end: t > OVER + 0.2, dark: clamp((0.4 - t) / 0.4) + clamp(1 - Math.abs(t - BACK) / 0.25) + part(t, OVER - 0.2, OVER + 0.2) * 0.86,
  };
}
export const END_CUES = [[0.3, 'groan'], [CRACK, 'ice'], [CRACK + 0.05, 'gong'], [SUCK - 0.9, 'warp'], [SUCK, 'wind'], [SUCK + 1.4, 'wind'], [GONE - 0.1, 'boom'], [BACK + 0.8, 'event1'], [ASK, 'pick'], [ASK + 0.5, 'scan'], [PULL, 'powerdown'], [COIN, 'quack'], [OVER, 'event1']];
