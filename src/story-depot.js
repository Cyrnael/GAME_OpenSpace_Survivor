// Introduction de l'entrepôt : un canard de Bruno mord un magasinier, puis l'équipe arrive en voiture pour son intervention.
// En secondes et en mètres. La façade est en z = 0 : l'entrepôt derrière (z < 0), la cour devant (z > 0).
import { BOSSES } from './bosses.js';
import { ease, clamp, follow, shot } from './story-kit.js';

export const TIME = 23.6;
const IN = 3.8, LAND = 4.8, BITE = 7.2, TURN = 8.9, BURST = 10.6, OUT = 12.3, PARK = 14.8, WALK = 15.4, OPEN = 17.7, END = 21.2;
export const PORT = { w: 6, h: 3.5 }; // porte du quai
export const LINES = [
  { from: 0.7, to: IN, who: 'voice', text: `Un canard de ${BOSSES[0].name} s'est envolé…` },
  { from: 5, to: 7, who: 'worker', text: 'Tiens, un petit canard ! Viens là, toi.' },
  { from: BITE + 0.1, to: TURN - 0.1, who: 'worker', text: 'Aïe ! Il m\'a mordu !' },
  { from: TURN, to: BURST - 0.1, who: 'worker', text: 'Je me sens… coin… coin…' },
  { from: 12.9, to: 15.2, who: 'team', text: 'On y est ! C\'est ici, l\'intervention.' },
  { from: 15.9, to: 17.6, who: 'team', text: 'Bizarre, il n\'y a personne…' },
  { from: 19, to: END - 0.2, who: 'team', text: 'C\'est rempli de zombies !' },
];
// Places devant la porte, du premier joueur au huitième, et zombies qui attendent derrière.
const SPOTS = [[-0.7, 3.6], [0.7, 3.6], [-2.1, 3.9], [2.1, 3.9], [-1.4, 5], [1.4, 5], [-2.8, 5.2], [2.8, 5.2]];
export const HORDE = Array.from({ length: 26 }, (_, i) => ({ x: (i % 6 - 2.5) * 1.05 + Math.sin(i * 7.3) * 0.3, z: -1.7 - (i / 6 | 0) * 1.25 - Math.cos(i * 3.1) * 0.35, type: [0, 4, 0, 1, 6, 4, 9, 0, 2][i % 9], n: i % 5 }));

const SHOTS = [[0, -5, 2.6, 2.5, 25, 0.34], [IN, 0, 2.4, 0, 19, 0.32], [IN, 0, 1.3, -8, 8.5, 0.4], [BITE, 0.2, 1.3, -7.8, 7.2, 0.36], [BURST, 0.4, 1.4, -7.8, 6, 0.32], [OUT, 0.3, 1.4, -7.6, 7.4, 0.36], [OUT, -6, 1.9, 4, 25, 0.36], [PARK, -2.4, 1.8, 3.6, 22, 0.36], [OPEN, -0.4, 1.8, 2, 16, 0.36], [OPEN + 1.6, 0, 1.6, 0.6, 13, 0.34], [TIME, 0, 1.5, -0.4, 11.5, 0.32]];

export function scene(t) {
  const inside = t >= IN && t < OUT, zombie = t >= BURST || (t > TURN + 0.5 && Math.floor(t * (6 + (t - TURN) * 5)) % 2 === 1), shake = t > TURN && t < BURST ? (t - TURN) / (BURST - TURN) : 0;
  // Le canard : vol au-dessus de la cour, atterrissage près du magasinier, puis bond pour mordre.
  const a = clamp(t / IN), b = ease(clamp((t - IN) / (LAND - IN))), leap = clamp((t - BITE + 0.35) / 0.35), off = ease(clamp((t - BITE - 0.5) / 0.6));
  const duck = t < IN ? { x: -13 + 13 * a, y: 5.2 - 3.4 * ease(a) + Math.sin(t * 6) * 0.22, z: 9 - 11 * a, yaw: 2.3, fly: true }
    : { x: -3.2 + 2 * b + 1.35 * leap - 1.5 * off, y: 2.6 * (1 - b) + Math.sin(leap * Math.PI / 2) * 1.1 * (1 - off), z: -5.5 - 2 * b + 0.25 * leap, yaw: t < LAND ? 2.2 : 1.6, fly: b < 1 || (leap > 0 && off < 1) };
  const worker = { x: 0.7 + Math.sin(t * 60) * 0.07 * shake, z: -7.6, yaw: t < 4.9 ? 2.4 : t < BURST ? -0.75 : 0, arms: zombie ? 'zombie' : t > BITE ? 'up' : t < 4.9 || t > 6 ? 'aim' : null, zombie };
  const car = { ...follow([[0, -22, 6.7], [OUT, -22, 6.7], [PARK, -5, 6.7], [60, -5, 6.7]], t, Math.PI / 2), yaw: Math.PI / 2 };
  const door = t < 11 ? 1 : ease(clamp((t - OPEN) / 1.3)); // 1 : grande ouverte
  const scare = clamp((t - 19) / 0.3) * (t < END ? 1 : 0);
  return {
    cam: shot(SHOTS, t), inside, duck: { ...duck, seen: t < OUT }, worker: { ...worker, seen: t < OUT }, car, door, scare, shake, zombie,
    horde: t > OUT ? Math.max(0, t - OPEN - 0.9) * 0.45 : null, // distance déjà parcourue par la horde
    crew: i => { const [x, z] = SPOTS[i]; return { ...follow([[0, -3.6 - (i % 4) * 0.8, 5.4], [WALK + i * 0.07, -3.6 - (i % 4) * 0.8, 5.4], [WALK + 1.6 + i * 0.07, x, z], [60, x, z + 0.01]], t, Math.PI), seen: t > WALK - 0.25 }; },
    burst: t > BURST && t < BURST + 0.7 ? (t - BURST) / 0.7 : null,
    line: LINES.find(l => t >= l.from && t < l.to), end: t > END + 0.2,
    dark: clamp((0.5 - t) / 0.5) + clamp(1 - Math.abs(t - IN) / 0.18) + clamp(1 - Math.abs(t - OUT) / 0.25) + clamp((t - END + 0.3) / 0.5) * 0.92,
  };
}
export const speaker = (who, t, name) => ({ voice: '', worker: t >= BURST ? 'Un zombie' : 'Un magasinier', team: name })[who];
export const CUES = [[0.4, 'quack'], [2.2, 'quack'], [LAND, 'quack'], [BITE, 'hurt'], [BITE + 0.2, 'quack'], [TURN, 'film'], [TURN + 0.8, 'groan'], [BURST, 'boom'], [BURST + 0.5, 'groan'], [PARK, 'pick'], [OPEN, 'jack'], [18.8, 'groan'], [19, 'boss'], [20, 'groan'], [END, 'event1']];
