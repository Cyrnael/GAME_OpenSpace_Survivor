// Introduction de l'entrepôt : un canard de Bruno mord un magasinier, puis l'équipe arrive en voiture pour son intervention.
// En secondes et en mètres. La façade est en z = 0 : l'entrepôt derrière (z < 0), la cour devant (z > 0).
import { BOSSES } from './bosses.js';
import { ease, clamp, follow, shot } from './story-kit.js';

export const TIME = 25;
const IN = 3.8, LAND = 5, WALKS = 5.4, OFFER = 6.3, BITE = 7.4, FLING = 9, GROUND = 9.6, LEAVE = 10.2, TURN = 10.3, BURST = 12, OUT = 13.7, PARK = 16.2, WALK = 16.8, OPEN = 19.1, GASP = 20.4, END = 22.6;
export const PORT = { w: 6, h: 3.5 }; // porte du quai
export const LINES = [
  { from: 0.7, to: IN, who: 'voice', text: `Un canard de ${BOSSES[0].name} s'est envolé…` },
  { from: WALKS, to: 7.2, who: 'worker', text: 'Tiens, un petit canard ! Viens là, toi.' },
  { from: BITE + 0.1, to: FLING - 0.1, who: 'worker', text: 'Aïe ! Il me mord ! Lâche-moi !' },
  { from: GROUND + 0.1, to: TURN, who: 'duck', text: 'COIN !' },
  { from: TURN + 0.1, to: BURST - 0.1, who: 'worker', text: 'Je me sens… coin… coin…' },
  { from: 14.3, to: 16.6, who: 'team', text: 'On y est ! C\'est ici, l\'intervention.' },
  { from: 17.3, to: 19, who: 'team', text: 'Bizarre, il n\'y a personne…' },
  { from: GASP, to: END - 0.2, who: 'team', text: 'C\'est rempli de zombies !' },
];
// Places devant la porte, du premier joueur au huitième, et zombies qui attendent derrière.
const SPOTS = [[-0.7, 3.6], [0.7, 3.6], [-2.1, 3.9], [2.1, 3.9], [-1.4, 5], [1.4, 5], [-2.8, 5.2], [2.8, 5.2]];
export const HORDE = Array.from({ length: 26 }, (_, i) => ({ x: (i % 6 - 2.5) * 1.05 + Math.sin(i * 7.3) * 0.3, z: -1.7 - (i / 6 | 0) * 1.25 - Math.cos(i * 3.1) * 0.35, type: [0, 4, 0, 1, 6, 4, 9, 0, 2][i % 9], n: i % 5 }));

// Le carton où le canard se pose, à hauteur de main.
export const CRATE = { x: -1.3, z: -7.48, w: 1, h: 0.62, d: 0.9 };
export const DUCK_SIZE = 0.85, MAN_SIZE = 1.15;
const BEAK = [0.62 * DUCK_SIZE, 0.6 * DUCK_SIZE]; // hauteur et avancée du bec, canard à plat
// Bout de la main gauche d'un personnage dont le bras est levé de l'angle p (mêmes proportions que les figurines).
export function handOf({ x, z, yaw }, p) {
  const u = (-0.36 - 0.56 * Math.sin(0.14)) * MAN_SIZE, l = 0.56 * Math.cos(0.14), y = (1.05 - l * Math.cos(p)) * MAN_SIZE, f = -l * Math.sin(p) * MAN_SIZE;
  return { x: x + u * Math.cos(yaw) + f * Math.sin(yaw), y, z: z - u * Math.sin(yaw) + f * Math.cos(yaw) };
}
// Canard accroché par le bec à un point : où se trouve son corps, selon son inclinaison (négative : bec en l'air).
function hang(at, yaw, pitch) {
  const y = BEAK[0] * Math.cos(pitch) - BEAK[1] * Math.sin(pitch), f = BEAK[0] * Math.sin(pitch) + BEAK[1] * Math.cos(pitch);
  return { x: at.x - f * Math.sin(yaw), y: at.y - y, z: at.z - f * Math.cos(yaw), yaw, pitch };
}
const mix = (a, b, k) => a + (b - a) * k, part = (t, from, to) => ease(clamp((t - from) / (to - from)));

const SHOTS = [[0, -5, 2.6, 2.5, 25, 0.34], [IN, 0, 2.4, 0, 19, 0.32], [IN, 0.3, 1.3, -7.7, 8, 0.4], [LAND, -0.1, 1.3, -7.6, 7.2, 0.36], [OFFER, -0.3, 1.25, -7.5, 6.2, 0.3], [BITE, -0.3, 1.25, -7.5, 5.4, 0.28], [FLING, 0.1, 1.3, -7.4, 5.8, 0.3], [GROUND, -0.8, 1.2, -7.2, 7.4, 0.34], [LEAVE, -0.7, 1.3, -7.2, 7.2, 0.34], [BURST, 0.5, 1.4, -7.3, 5.8, 0.32], [OUT, 0.5, 1.4, -7.3, 7.2, 0.36], [OUT, -6, 1.9, 4, 25, 0.36], [PARK, -2.4, 1.8, 3.6, 22, 0.36], [OPEN, -0.4, 1.8, 2, 16, 0.36], [OPEN + 1.6, 0, 1.6, 0.6, 13, 0.34], [TIME, 0, 1.5, -0.4, 11.5, 0.32]];

// Le magasinier : il range, se retourne, s'approche, tend la main, se fait pincer, secoue le bras et recule.
function man(t, shake) {
  const near = part(t, WALKS, OFFER), back = part(t, BITE + 0.05, BITE + 0.5), s = Math.max(0, t - BITE), wild = clamp(s / 0.25) * (1 - part(t, FLING, FLING + 0.15));
  const w = { x: 1.5 - 1.3 * near + 0.65 * back + Math.sin(t * 60) * 0.06 * shake, z: -7.2, walk: t > WALKS && t < OFFER ? t * 9 : 0 };
  w.yaw = mix(2.4, -1.25, part(t, LAND + 0.05, LAND + 0.6)) + 0.35 * part(t, BITE, BITE + 0.35) + 0.5 * part(t, TURN - 0.3, TURN + 0.3) + 0.4 * part(t, BURST - 0.2, BURST);
  const still = mix(mix(-1.35, 0, part(t, LAND, WALKS)), -1.5, part(t, OFFER, OFFER + 0.4)); // bras posé sur les cartons, le long du corps, puis tendu
  const l = t < BITE ? still : mix(mix(-1.5, -1.62, clamp(s / 0.3)) + Math.sin(s * 13) * 0.36 * wild, mix(-2.15, -0.9, part(t, FLING + 0.2, TURN)), part(t, FLING - 0.02, FLING + 0.14));
  const r = t < LAND + 0.4 ? mix(-1.35, 0, part(t, LAND, WALKS)) : mix(-(0.7 + Math.sin(s * 17) * 0.4) * wild, -0.8, part(t, TURN, TURN + 0.4));
  return { ...w, arms: { l, r } };
}
// Le canard : il entre par la porte, se pose sur le carton, pince la main, y reste pendu, est lancé au loin, fanfaronne et repart.
function bird(t) {
  if (t < IN) { const a = t / IN, k = 1 - (1 - a) ** 2; return { x: -13 + 13 * k, y: 5.2 - 3.4 * ease(a) + Math.sin(t * 6) * 0.2, z: 9 - 11 * a, yaw: Math.atan2(26 * (1 - a), -11), pitch: 0, flap: 1 }; }
  const face = Math.PI / 2, perch = { x: CRATE.x, y: CRATE.h, z: CRATE.z, yaw: face, pitch: 0, flap: 0 };
  if (t < LAND) { const k = part(t, IN, LAND); return { ...perch, x: mix(-3.6, perch.x, k), y: mix(3.1, perch.y, k), z: mix(-4.6, perch.z, k), yaw: mix(2.4, face, k), pitch: -0.35 * Math.sin(k * Math.PI), flap: 1 }; }
  const lunge = BITE - 0.14;
  if (t < lunge) return { ...perch, y: perch.y + Math.max(0, Math.sin((t - LAND) * 9)) * 0.07 * (t < LAND + 0.7 ? 1 : 0), tilt: 0.3 * part(t, OFFER, OFFER + 0.35) * (1 - part(t, lunge - 0.25, lunge)), pitch: -0.22 * part(t, lunge - 0.3, lunge) };
  const held = u => { const s = u - BITE, k = clamp(s / 0.35); return hang(handOf(man(u, 0), man(u, 0).arms.l), face, mix(0.12, -1.05, k) + Math.sin(s * 13 - 0.9) * 0.3 * k); };
  if (t < BITE) { const k = (t - lunge) / 0.14, to = held(BITE); return { ...perch, x: mix(perch.x, to.x, k), y: mix(perch.y, to.y, k) + Math.sin(k * Math.PI) * 0.05, z: mix(perch.z, to.z, k), pitch: mix(-0.22, 0.12, k), flap: 0.6 }; }
  if (t < FLING) return { ...held(t), flap: 1 };
  const floor = { x: -2.4, y: 0, z: -6.7 };
  if (t < GROUND) { const from = held(FLING), k = (t - FLING) / (GROUND - FLING); return { x: mix(from.x, floor.x, k), y: mix(from.y, 0, k * k) + Math.sin(k * Math.PI) * 0.9, z: mix(from.z, floor.z, k), yaw: face, pitch: mix(from.pitch, -Math.PI * 2, k), flap: 1 }; }
  if (t < LEAVE) return { ...floor, y: Math.abs(Math.sin((t - GROUND) * 10.5)) * 0.2 * (1 - 0.6 * (t - GROUND) / (LEAVE - GROUND)), yaw: mix(face, 0.35, part(t, GROUND, GROUND + 0.25)), pitch: -0.12, flap: 0.5 };
  const k = clamp((t - LEAVE) / 1.1); return { x: floor.x - 4.5 * k * k, y: 4.6 * ease(k), z: floor.z + 4.5 * k, yaw: mix(0.35, -0.75, clamp(k * 3)), pitch: -0.4, flap: 1 };
}

export function scene(t) {
  const inside = t >= IN && t < OUT, zombie = t >= BURST || (t > TURN + 0.5 && Math.floor(t * (6 + (t - TURN) * 5)) % 2 === 1), shake = t > TURN && t < BURST ? (t - TURN) / (BURST - TURN) : 0;
  const duck = bird(t), pose = man(t, shake), worker = { ...pose, hand: handOf(pose, pose.arms.l), zombie, hurt: t > BITE, arms: zombie ? 'zombie' : pose.arms };
  const car = { ...follow([[0, -22, 6.7], [OUT, -22, 6.7], [PARK, -5, 6.7], [60, -5, 6.7]], t, Math.PI / 2), yaw: Math.PI / 2 };
  const door = t < OUT ? 1 : ease(clamp((t - OPEN) / 1.3)); // 1 : grande ouverte
  const scare = clamp((t - GASP) / 0.3) * (t < END ? 1 : 0);
  return {
    cam: shot(SHOTS, t), inside, held: t >= BITE && t < FLING, // canard pendu à la main
    duck: { ...duck, seen: t < LEAVE + 1.1 }, worker: { ...worker, seen: t < OUT }, car, door, scare, shake, zombie,
    horde: t > OUT ? Math.max(0, t - OPEN - 0.9) * 0.45 : null, // distance déjà parcourue par la horde
    crew: i => { const [x, z] = SPOTS[i]; return { ...follow([[0, -3.6 - (i % 4) * 0.8, 5.4], [WALK + i * 0.07, -3.6 - (i % 4) * 0.8, 5.4], [WALK + 1.6 + i * 0.07, x, z], [60, x, z + 0.01]], t, Math.PI), seen: t > WALK - 0.25 }; },
    pinch: t > BITE && t < BITE + 0.4 ? (t - BITE) / 0.4 : null, venom: t > BITE ? part(t, BITE + 0.4, TURN) * (1 - part(t, TURN, TURN + 0.5)) : 0, // éclat de la morsure, puis venin sur la main
    burst: t > BURST && t < BURST + 0.7 ? (t - BURST) / 0.7 : null,
    line: LINES.find(l => t >= l.from && t < l.to), end: t > END + 0.2,
    dark: clamp((0.5 - t) / 0.5) + clamp(1 - Math.abs(t - IN) / 0.18) + clamp(1 - Math.abs(t - OUT) / 0.25) + clamp((t - END + 0.3) / 0.5) * 0.92,
  };
}
export const speaker = (who, t, name) => ({ voice: '', duck: 'Le canard', worker: t >= BURST ? 'Un zombie' : 'Un magasinier', team: name })[who];
export const CUES = [[0.4, 'quack'], [2.2, 'quack'], [LAND, 'quack'], [BITE, 'hurt'], [BITE + 0.5, 'quack'], [FLING, 'film'], [GROUND, 'pick'], [GROUND + 0.1, 'quack'], [TURN + 0.8, 'groan'], [BURST, 'boom'], [BURST + 0.5, 'groan'], [PARK, 'pick'], [OPEN, 'jack'], [GASP - 0.2, 'groan'], [GASP, 'boss'], [GASP + 1, 'groan'], [END, 'event1']];
