// Introduction de la chambre froide : une panne d'étiqueteuse, un canard qui glisse, un magasinier congelé, et la porte qui claque.
// En secondes et en mètres. Dehors, la porte est en z = 0 et on regarde vers -z ; dedans, elle est au fond à droite (EXIT).
import { ease, clamp, follow, shot } from './story-kit.js';
import { handOf } from './story-depot.js';

const rightHand = (p, a) => { const l = handOf(p, a), k = 2 * (0.36 + 0.56 * Math.sin(0.14)) * SIZE; return { ...l, x: l.x + k * Math.cos(p.yaw), z: l.z - k * Math.sin(p.yaw) }; };

export const TIME = 29.5;
const STOP = 2.3, OPEN = 4.5, WALK = 5.3, IN = 7.8, SLIDE = 8.7, HIT = 10.1, CRACK = 12.2, SHED = 13.5, WAKE = 14.4, COME = 15.2, NEAR = 16.7, BEEP = 17.5, SECOND = 18.7, BITE = 19.6, FREE = 20.8, RUN = 21.2, SLAM = 22.4, SNAP = 23.5, BREAK = 24.7, TURN = 25.3, END = 27.4;
export const LINES = [
  { from: 1.5, to: 4.4, who: 'team', text: 'C\'est là, l\'étiqueteuse en panne. Brrr, −18\u00a0°C !' },
  { from: 6.2, to: 7.6, who: 'duck', text: 'Coin ?' },
  { from: SLIDE + 0.15, to: HIT, who: 'duck', text: 'COIN COIIIIIN !' },
  { from: HIT + 0.5, to: CRACK, who: 'team', text: 'Encore un canard de Bruno ? Avec un bonnet ?!' },
  { from: COME, to: BEEP - 0.1, who: 'mate', text: 'Tiens, il a une étiquette. Je la scanne…' },
  { from: BEEP + 0.35, to: BITE - 0.1, who: 'mate', text: '« Produit périmé » ? Ah bon…' },
  { from: BITE + 0.1, to: RUN, who: 'mate', text: 'Aïe ! Il m\'a mordu !' },
  { from: RUN + 0.1, to: SLAM, who: 'team', text: 'Tout le monde dehors !' },
  { from: SNAP + 0.2, to: 25.9, who: 'team', text: 'Qui a laissé la porte se fermer ?!' },
  { from: 26, to: END - 0.3, who: 'duck', text: 'Coin.' },
];
export const GATE = { w: 3.2, h: 3 }, EXIT = { x: 4.6, z: -5.6 }; // porte vue du couloir, puis de l'intérieur
export const MAN = { x: -1.9, z: -0.7 }, SIZE = 1.15, DUCK_SIZE = 0.95;
// Les autres blocs de glace : place, orientation et zombie enfermé dedans.
export const BLOCKS = [[-5.7, -2.5, 0.5, 0], [-6, 0.4, 0.8, 1], [-3.6, -4.4, 0.2, 2], [-6.7, 3, 0.8, 0], [6.9, 1.4, -0.7, 1], [-4.2, 2.1, 0.7, 2]].map(([x, z, yaw, type]) => ({ x, z, yaw, type }));
const OUTSIDE = [[-0.9, 2.6], [0.9, 2.7], [-2.3, 3.1], [2.3, 3.2], [-1.6, 4], [1.6, 4.1], [-3.2, 4.3], [3.2, 4.4]];
const INSIDE = [[2.5, -1.2], [3.9, -1.7], [3.3, 0.1], [4.9, -0.5], [5.2, 1], [2.6, 1.3], [4, 1.7], [6, 0.2]];
const AT_DOOR = [[4.12, -5], [5.4, -4.6], [2.3, -4.2], [6.4, -4], [5.2, -3.4], [6.5, -2.9], [2, -3.1], [5.8, -2.3]];
const FACE = 1.3, MATE = { x: MAN.x + Math.sin(FACE) * 1.42 + 0.13, z: MAN.z + Math.cos(FACE) * 1.42 - 0.49 }; // le collègue s'arrête à bout de bras, sa main droite devant le visage
const mix = (a, b, k) => a + (b - a) * k, part = (t, from, to) => ease(clamp((t - from) / (to - from)));

const SHOTS = [[0, -2, 1.9, 1.6, 20, 0.26], [STOP, 0, 2.1, 1.2, 17, 0.24], [3.2, 0.9, 2.2, 0.6, 14, 0.2], [OPEN, 0.4, 2.1, 0.8, 15.5, 0.22], [IN, 0, 1.9, 0.8, 14, 0.24], [IN, 1.4, 1, -1.8, 17.5, 0.42], [SLIDE, 1.2, 1, -1.8, 16.5, 0.42], [HIT, -0.4, 1.1, -1, 11.5, 0.38], [CRACK, -0.8, 1.2, -0.8, 10, 0.34], [SHED, -1.8, 1.45, -0.6, 6.4, 0.22], [WAKE, -1.75, 1.75, -0.4, 4, 0.12], [COME + 0.2, -1.7, 1.75, -0.4, 4.2, 0.12], [NEAR, -1.75, 1.45, -0.4, 6.8, 0.2], [BITE, -1.5, 1.5, -0.4, 5.9, 0.2], [FREE, -0.9, 1.4, -0.5, 7, 0.3], [RUN + 0.2, 1.6, 1.2, -2, 15, 0.42], [SLAM, 4.2, 1.4, -4.2, 9.5, 0.34], [BREAK, 4.2, 1.4, -4, 8.6, 0.34], [TURN + 0.9, 0.6, 1.2, -1.6, 17.5, 0.44], [TIME, 0.6, 1.2, -1.6, 16.5, 0.44]];

// Le canard : il trottine derrière l'équipe, perd ses appuis sur la glace, tourne sur lui-même et percute le bloc.
const STUCK = { x: MAN.x + 1.45, z: MAN.z - 0.35 };
function bird(t) {
  if (t < IN) { const p = follow([[0, -9, 3.6], [WALK - 0.4, -9, 3.6], [6.7, -0.4, 2.4], [IN + 0.1, 0, -1.5], [60, 0, -1.6]], t, Math.PI); return { ...p, y: p.walk ? Math.abs(Math.sin(t * 13)) * 0.12 : 0, tilt: p.walk ? Math.sin(t * 13) * 0.16 : 0, pitch: 0, flap: 0.15 }; }
  if (t < HIT) { const k = clamp((t - SLIDE) / (HIT - SLIDE)); return { x: mix(EXIT.x, STUCK.x, k), y: 0, z: mix(EXIT.z - 0.8, STUCK.z, k), yaw: mix(-0.9, -1.75 - Math.PI * 4, k), pitch: -0.5 * part(t, SLIDE, SLIDE + 0.3), tilt: 0.18 * Math.sin(t * 20), flap: 1 }; }
  const s = t - HIT, k = clamp(s / 0.45), flee = part(t, BITE + 0.3, FREE); // rebond, puis assis, sonné ; il se met à l'abri pendant la morsure
  return { x: STUCK.x + 1.3 * ease(k) + flee * 1.4, y: Math.sin(k * Math.PI) * 0.55 + Math.abs(Math.sin(flee * 12)) * 0.12 * (flee < 1 ? 1 : 0), z: STUCK.z - flee * 1.7, yaw: mix(mix(-1.75, 0.5, k), 0.9, flee), pitch: k < 1 ? -Math.PI * 2 * k : -0.18 * (1 - part(t, 12.6, 13)), tilt: s < 2 ? Math.sin(s * 7) * 0.2 * (1 - s / 2) : 0, flap: k < 1 ? 1 : 0.05 };
}
// Le magasinier congelé : prisonnier, il ouvre un œil, puis deux, et happe la main tendue.
function man(t) {
  const turn = part(t, NEAR - 0.3, BEEP), bite = part(t, BITE - 0.14, BITE) * (1 - part(t, FREE, FREE + 0.2)), step = Math.max(0, t - TURN) * 0.55;
  const yaw = mix(0.35, FACE, turn), tug = t > BITE && t < FREE ? Math.sin((t - BITE) * 15) * 0.05 : 0;
  return { x: MAN.x + Math.sin(yaw) * (bite * 0.12 + tug + step), z: MAN.z + Math.cos(yaw) * (bite * 0.12 + tug + step), yaw, lean: bite * 0.12, eyes: t < WAKE ? 0 : t < SECOND ? 1 : 2, arms: t < BITE - 0.3 ? { l: 0, r: 0 } : t < FREE ? { l: -0.9, r: -0.9 } : 'zombie', walk: step ? t * 7 : 0 };
}
function mate(t) {
  const back = part(t, FREE, FREE + 0.5), tug = t > BITE && t < FREE ? Math.sin((t - BITE) * 15) * 0.05 : 0, sick = t > TURN;
  const p = follow([[0, 2, 0.2], [COME, 2, 0.2], [NEAR, MATE.x, MATE.z], [60, MATE.x, MATE.z + 0.01]], t, t < COME ? -1.9 : FACE + Math.PI);
  const d = back * 0.75 + tug, up = part(t, NEAR - 0.35, NEAR + 0.2), wild = t > BITE ? 1 - part(t, FREE + 0.4, RUN) : 0;
  const yaw = sick ? mix(FACE + Math.PI, 1.9, part(t, TURN, TURN + 0.5)) : p.yaw;
  return { ...p, x: p.x + Math.sin(FACE) * d, z: p.z + Math.cos(FACE) * d, yaw, sick, hurt: t > BITE,
    arms: sick ? 'zombie' : { r: mix(0, -1.98, up) * (1 - back * 0.55), l: -(0.9 + Math.sin(t * 19) * 0.6) * wild } };
}
export function scene(t) {
  const inside = t >= IN, m = man(t), k = mate(t), hand = rightHand(k, k.arms.r ?? -1.4), door = inside ? 1 - clamp((t - RUN - 0.5) / (SLAM - RUN - 0.5)) ** 3 : ease(clamp((t - OPEN) / 0.9));
  const jolt = u => t > u && t < u + 0.5 ? 1 - (t - u) / 0.5 : 0;
  const scare = clamp((t - BREAK - 0.5) / 0.3) * (t < END ? 1 : 0), broke = t > BREAK + 0.6;
  return {
    cam: shot(SHOTS, t), inside, door, scare, shake: Math.max(jolt(HIT), jolt(SHED) * 0.6, jolt(SLAM), jolt(BREAK + 0.6)) * 1.4,
    duck: { ...bird(t), seen: t > WALK - 0.4 && (t < IN || t > SLIDE - 0.1), dizzy: t > HIT + 0.45 && t < HIT + 2.2 },
    man: m, mate: { ...k, hand, seen: inside }, pda: t > NEAR - 0.6 && t < BITE + 0.2, // PDA tenu en main
    drop: t > BITE + 0.2 ? { k: clamp((t - BITE - 0.2) / 0.5), from: rightHand(mate(BITE + 0.2), -1.98) } : null,
    // Le bloc du magasinier : entier, fissuré, sans son sommet, puis en miettes.
    ice: { crack: clamp((t - HIT) / 0.2) * 0.35 + part(t, CRACK, SHED) * 0.65, top: t < SHED, base: t < BITE - 0.16, tremble: t > CRACK && t < SHED ? Math.sin(t * 60) * 0.03 : 0 },
    others: { crack: part(t, BREAK - 0.7, BREAK + 0.6), broke, tremble: t > BREAK - 0.4 && !broke ? Math.sin(t * 55) * 0.03 : 0, step: Math.max(0, t - BREAK - 1) * 0.5 },
    shards: [[HIT, STUCK.x - 0.5, 0.5, STUCK.z], [SHED, MAN.x, 1.8, MAN.z], [BITE - 0.16, MAN.x, 0.7, MAN.z]].filter(([u]) => t > u && t < u + 0.9).map(([u, x, y, z]) => ({ k: (t - u) / 0.9, x, y, z })).concat(broke && t < BREAK + 1.5 ? BLOCKS.map(b => ({ k: (t - BREAK - 0.6) / 0.9, x: b.x, y: 1.1, z: b.z })) : []),
    pinch: t > BITE && t < BITE + 0.4 ? (t - BITE) / 0.4 : null,
    handle: t < SNAP ? null : { k: clamp((t - SNAP) / 0.5) }, slam: t > SLAM && t < SLAM + 0.5 ? (t - SLAM) / 0.5 : null,
    // Gros plan sur l'écran du PDA : 0 avant la lecture, 1 après.
    screen: t > BEEP - 0.6 && t < BITE - 0.05 ? { k: part(t, BEEP - 0.6, BEEP - 0.25) * (1 - part(t, BITE - 0.3, BITE - 0.05)), read: t > BEEP, age: t - BEEP } : null,
    crew: i => {
      if (!inside) { const [x, z] = OUTSIDE[i], w = i * 0.06; return { ...follow([[0, x - 9.5, z + 0.5], [STOP - 0.3 + w, x, z], [WALK + w * 2, x, z], [WALK + 1 + w * 2, x * 0.3, 0.6], [WALK + 1.9 + w * 2, x * 0.3, -2.2], [60, x * 0.3, -2.3]], t, Math.PI - Math.sign(x) * (i % 2 ? 0.6 : 1.1)), seen: true }; }
      const x = INSIDE[i][0] + 0.7, z = INSIDE[i][1], [u, v] = AT_DOOR[i], w = i * 0.05, late = t > SNAP + 0.25;
      const p = follow([[IN - 0.3, x + 0.2, z - 1.4], [IN + 0.7 + w, x, z], [RUN + w, x, z], [SLAM - 0.1 + w * 3, u, v], [60, u, v - 0.01]], t, t < RUN ? Math.atan2(MAN.x - x, MAN.z - z) : late ? -0.5 - i % 3 * 0.25 : i ? Math.PI : -1.9);
      return { ...p, seen: true, pull: i === 0 && t > SLAM + 0.3 && t < SNAP, arms: i === 0 && t > SLAM + 0.3 && !late ? { l: -1.45, r: -1.45 } : scare > 0.4 || t > RUN && t < SLAM ? 'up' : null };
    },
    line: LINES.find(l => t >= l.from && t < l.to), end: t > END + 0.2, burst: null,
    dark: clamp((0.5 - t) / 0.5) + clamp(1 - Math.abs(t - IN) / 0.25) + clamp((t - END + 0.3) / 0.5) * 0.92,
  };
}
export const speaker = (who, t, name) => ({ duck: 'Le canard', mate: 'Un collègue', team: name })[who];
export const CUES = [[0.3, 'wind'], [OPEN, 'jack'], [OPEN + 0.5, 'wind'], [6.2, 'quack'], [SLIDE, 'film'], [SLIDE + 0.3, 'quack'], [SLIDE + 0.8, 'quack'], [HIT, 'ice'], [HIT + 0.02, 'boom'], [CRACK, 'ice'], [CRACK + 0.7, 'ice'], [SHED, 'ice'], [SHED + 0.05, 'slam'], [WAKE, 'pick'], [BEEP, 'scan'], [BEEP + 0.15, 'powerdown'], [SECOND, 'groan'], [BITE - 0.15, 'ice'], [BITE, 'hurt'], [BITE + 0.4, 'groan'], [SLAM, 'slam'], [SLAM + 0.05, 'boom'], [SNAP, 'stick'], [SNAP + 0.4, 'pick'], [BREAK, 'ice'], [BREAK + 0.6, 'ice'], [BREAK + 0.65, 'boom'], [TURN + 0.2, 'groan'], [26, 'quack'], [END - 0.6, 'groan'], [END, 'event1']];
