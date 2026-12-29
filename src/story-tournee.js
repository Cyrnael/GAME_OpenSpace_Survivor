// Introduction de la tournée de livraison, « Livraison avant 18 h » : le dernier colis, un GPS pressé, un auto-stoppeur
// dont le pouce tombe, une horde dans le fossé… et le canard de Bruno au volant. En secondes et en mètres, dans le repère de la carte.
import { ease, clamp, follow } from './story-kit.js';

export const ROAD = -1.6, HIKER = { x: 19.4, z: 5.4, size: 1.5 }; // la route est plus basse que le plateau
const TOSS = 1.5, LAND = 2.3, GPS = 5.8, CALM = 8.4, SIDE = 10.7, DROP = 14, RISE = 16.8, QUACK = 19.6, GO = 20.9, END = 25;
export const TIME = 27;
export const LINES = [
  { from: 0.6, to: 2.6, who: 'mate', text: 'Attrape ! C\'est le dernier colis !' },
  { from: 3, to: 5.5, who: 'team', text: 'Livraison avant 18 h… On est large.' },
  { from: GPS + 0.5, to: CALM, who: 'gps', text: 'Vous êtes en retard.' },
  { from: CALM + 0.2, to: SIDE - 0.1, who: 'team', text: 'Mais… on n\'est pas encore partis !' },
  { from: SIDE + 0.4, to: DROP - 0.4, who: 'mate', text: 'Oh, un auto-stoppeur. On l\'emmène ?' },
  { from: DROP + 0.9, to: RISE - 0.1, who: 'hiker', text: 'Un petit coup… de main ?' },
  { from: RISE + 0.6, to: QUACK - 0.1, who: 'team', text: 'Toute la horde sort du fossé ! DÉMARRE !' },
  { from: QUACK + 0.25, to: GO + 0.5, who: 'duck', text: 'COIN COIN !' },
  { from: 22.3, to: END - 0.2, who: 'gps', text: 'Faites demi-tour dès que possible.' },
].map(l => ({ ...l, text: l.text.replace(/ (?=[?!»…])|(?<=«) /g, '\u00a0') }));
// Caméra : [instant, sa place x y z, le point visé x y z]. Deux plans au même instant font une coupe.
const CAMS = [
  [0, 40.5, 6.4, 38.5, 30.4, 0.6, 25.5], [GPS, 38, 5, 35.6, 30.6, 0.8, 24.6], [CALM, 38, 5, 35.6, 30.6, 0.8, 24.6], [SIDE, 37.4, 4.6, 34.6, 30.4, 1, 24],
  [SIDE, 29, 2.8, -4.4, 20.2, 0.2, 5.8], [DROP, 26.4, 1.6, -0.6, 19.6, 0.5, 5.4], [RISE, 25.4, 1, 0, 19.4, 0.2, 5.6],
  [RISE, 28, 5.4, -7.4, 17.4, -1, 7.6], [QUACK, 27.4, 4.2, -6.4, 18.4, -0.8, 7.6],
  [QUACK, 30.6, 2.2, -1.4, 29.9, 0.9, 8.2], [GO, 30.4, 1.7, 0.4, 29.9, 0.9, 8.2],
  [GO, 21.8, 4.4, -7.4, 28.6, 0, 16], [TIME, 22.6, 6.6, -12.4, 27.6, -0.4, 19],
];
// La horde : d'où elle sort, dans le fossé, le long de la route.
export const HORDE = Array.from({ length: 17 }, (_, i) => ({ x: 14.6 + i * 5 % 4 * 1.05 + (i % 3) * 0.3, z: 0.6 + i * 1.25, type: i % 5 === 4 ? 2 : i % 3 === 1 ? 1 : 0, wait: i * 7 % 11 * 0.13 }));
// Sur le plateau : le joueur, puis ses collègues. Le deuxième lance le colis depuis la route avant de monter.
const BED = [[32.7, 25.2], [28.2, 26], [26.6, 22.6], [33.4, 20.6], [26.4, 18.4], [33.2, 16.4], [27.6, 20.4], [32.2, 22.4]];
const thrown = [30.6, ROAD + 1.4, 31.2], caught = [32.2, 1.5, 26.4], stacked = [31.6, 0.4, 25.9];
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
export function scene(t) {
  let i = 0; while (i < CAMS.length - 2 && t >= CAMS[i + 1][0]) i++;
  const a = CAMS[i], b = CAMS[i + 1], cam = mix(a.slice(1), b.slice(1), ease(clamp((t - a[0]) / (b[0] - a[0] || 1)))), jolt = u => t > u && t < u + 0.5 ? 1 - (t - u) / 0.5 : 0;
  const go = Math.max(0, t - GO), run = go < 2 ? go * go * 3.4 : 13.6 + (go - 2) * 13.6, fly = clamp((t - TOSS) / (LAND - TOSS)), down = clamp((t - 2.7) / 0.5), fall = clamp((t - DROP) / 0.75);
  return {
    cam, shake: Math.max(jolt(GO) * 0.7, jolt(GO + 0.35) * 0.4, jolt(DROP + 0.75) * 0.15), run, speed: Math.min(1, go / 2),
    parcel: t < TOSS ? { at: thrown, spin: 0 } : t < LAND ? { at: mix(thrown, caught, fly).map((v, j) => j === 1 ? v + Math.sin(fly * Math.PI) * 1.7 : v), spin: fly * 3.14 } : { at: mix(caught, stacked, ease(down)), spin: 3.14 },
    crew: j => {
      const [x, z] = BED[j], hop = clamp((t - 4.4) / 0.9), scared = t > RISE + 0.5, look = t < SIDE ? 0.5 + j * 0.4 : Math.atan2(HIKER.x - x, HIKER.z - z), lean = go > 0 && go < 1.1 ? Math.sin(go / 1.1 * Math.PI) : 0;
      if (j === 1 && t < 5.3) { const p = follow([[0, 30.6, 32], [3.4, 30.6, 32], [4.4, 29, 29.4], [5.3, x, z]], t, Math.PI); return { ...p, y: ROAD * (1 - hop) + Math.sin(hop * Math.PI) * 1.3, arms: t < TOSS + 0.25 ? 'hold' : hop > 0 ? 'up' : null, lie: 0 }; }
      return { x, z, y: scared && !lean ? Math.abs(Math.sin(t * 9 + j)) * 0.18 : 0, yaw: j ? look : t < 2.8 ? 0.1 : look, walk: 0, arms: j ? scared ? 'up' : null : t < 0.9 ? null : t < 2.8 ? 'hold' : scared ? 'up' : null, lie: -0.5 * lean };
    },
    gps: t > GPS && t < CALM ? { k: ease(clamp((t - GPS) / 0.35)) * (1 - ease(clamp((t - CALM + 0.25) / 0.25))), age: t - GPS } : null,
    // L'auto-stoppeur : le pouce levé… puis le pouce tombe.
    hiker: { ...HIKER, seen: t >= SIDE, yaw: 2.35, thumb: { fall, spin: fall * 9 }, wave: t < DROP ? Math.sin(t * 5) * 0.12 : 0, sad: t > DROP + 0.8 ? 1 : 0, walk: t > RISE + 1.4 ? t * 7 : 0 },
    horde: t < RISE - 0.5 ? null : j => { const h = HORDE[j], up = ease(clamp((t - RISE + 0.3 - h.wait) / 0.9)), walk = Math.max(0, t - RISE - 1.1 - h.wait) * 1.25; return { x: Math.min(23.6 - j % 3 * 0.5, h.x + walk), z: h.z + run + (24.6 - h.x) * 0.02, y: ROAD - 2.5 * (1 - up), up, walk: walk > 0 ? t * 7 + j : 0 }; },
    duck: { seen: t >= QUACK - 0.4, hop: Math.abs(Math.sin(clamp((t - QUACK - 0.2) / 1.1) * Math.PI * 3)) * 0.22, turn: t > GO ? 0.3 * Math.sin((t - GO) * 9) : 0, honk: t > QUACK + 0.2 && t < GO + 0.4 },
    line: LINES.find(l => t >= l.from && t < l.to), end: t > END + 0.2, burst: null, dark: clamp((0.5 - t) / 0.5) + clamp((t - END + 0.4) / 0.6) * 0.92,
  };
}
export const speaker = (who, t, name) => ({ duck: 'Le canard de Bruno', mate: 'Un collègue', hiker: 'L\'auto-stoppeur', gps: 'Le GPS', team: name })[who];
export const CUES = [[TOSS, 'slam'], [LAND, 'pick'], [3.2, 'stick'], [GPS, 'portal'], [GPS + 0.5, 'event3'], [SIDE + 0.2, 'miss'], [DROP, 'stick'], [DROP + 0.75, 'pop'], [DROP + 0.9, 'groan'], [RISE, 'groan'], [RISE + 0.5, 'groan'], [RISE + 1.2, 'groan'], [QUACK + 0.2, 'quack'], [QUACK + 0.6, 'bighorn'], [GO, 'boom'], [GO + 0.3, 'crash'], [22.3, 'event3'], [END, 'event1']];
