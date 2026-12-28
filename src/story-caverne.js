// Introduction de la caverne, « Chut… » : l'équipe vient reprendre ses heures pendant que Gryzzly hiberne. Le canard de Bruno la suit.
// En secondes et en mètres. Le décor est la vraie carte, centrée en 0 : Gryzzly dort au milieu, l'entrée est au fond à droite.
import { BOSSES } from './bosses.js';
import { ease, clamp, follow, shot } from './story-kit.js';

const part = (t, from, to) => ease(clamp((t - from) / (to - from))), cut = (t, at) => clamp(1 - Math.abs(t - at) / 0.18);
const jolt = (t, u, d = 0.6) => t > u && t < u + d ? 1 - (t - u) / d : 0;
export const TIME = 27;
const NEST = 4, TIP = 7.2, PULL = 11.2, BIRD = 13.2, COIN = 16.4, EYES = 18.4, ROAR = 20, FALL = 22, SHUT = 23, END = 24.8;
export const MOUTH = { x: 13.2, z: -12.4 }; // entrée de la caverne
export const LINES = [
  { from: 0.8, to: 3.7, who: 'team', text: 'Chut… Il hiberne. On reprend nos heures, et on file.' },
  { from: NEST + 0.3, to: TIP - 0.2, who: 'bear', text: 'ZzzZ… 0,25 h… ZzzZ… mardi…' },
  { from: PULL - 1.6, to: PULL - 0.1, who: 'team', text: 'Doucement…' },
  { from: PULL + 0.9, to: BIRD, who: 'team', text: 'Je l\'ai ! Ma semaine 12 !' },
  { from: BIRD + 1.1, to: COIN - 0.5, who: 'mate', text: 'Oh non. Pas lui. Pas maintenant.' },
  { from: COIN, to: COIN + 1.7, who: 'duck', text: 'COIN !' },
  { from: ROAR, to: FALL - 0.1, who: 'bear', text: 'GRRROOOAAAAR !' },
  { from: SHUT, to: END - 0.1, who: 'team', text: 'La sortie est bouchée !' },
];
export const speaker = (who, t, name) => ({ bear: BOSSES[18].name, duck: 'Le canard de Bruno', mate: 'Un collègue', team: name })[who];
// Places autour du dormeur ; le premier tire la feuille.
const AROUND = [[2.5, 1.5], [3.9, 2.4], [-2.9, 2.6], [5, 1], [-4.3, 1.6], [0.9, 4], [5.6, 2.9], [-1.4, 4.2]];
const FLEE = [[3.6, 3.4], [5, 3.6], [-3.6, 4], [6.2, 2.4], [-5, 3], [1.2, 5.2], [6.6, 3.8], [-1.6, 5.4]];
const SHOTS = [[0, 11.6, 1.6, -9.6, 13, 0.34], [NEST, 10.6, 1.4, -8.6, 11.5, 0.34], [NEST, 0, 2.3, 0, 12.5, 0.3], [TIP, 0, 2.2, 0, 11, 0.28], [TIP, 1.6, 1.2, 0.6, 15, 0.42], [PULL - 1.6, 1.4, 1.3, 0.8, 11, 0.36], [PULL + 0.4, 1.6, 1.4, 0.8, 8.8, 0.3], [BIRD, 1.8, 1.4, 0.8, 8.6, 0.3],
  [BIRD, 3.6, 0.9, 3, 12, 0.36], [COIN - 0.5, 2, 0.8, 4.4, 8, 0.28], [COIN - 0.1, 1.4, 0.7, 5.4, 4.6, 0.18], [EYES - 0.4, 1.4, 0.7, 5.4, 5, 0.18], [EYES - 0.4, -1.5, 1.5, 0.4, 7.4, 0.16], [ROAR - 0.2, -1.7, 1.5, 0.4, 6, 0.14], [ROAR, 0, 2.6, 0, 13, 0.24], [FALL, 0, 2.4, 0, 14.5, 0.28],
  [FALL, 12, 1.7, -10.6, 13, 0.32], [SHUT + 0.8, 12, 1.5, -10.6, 12, 0.32], [SHUT + 0.8, 0, 1.6, 1, 19, 0.44], [TIME, 0, 1.6, 1, 22, 0.5]];

export function scene(t) {
  const awake = t >= EYES, up = part(t, ROAR, ROAR + 0.4), pull = part(t, PULL, PULL + 0.7), snore = Math.sin(t * 2.1);
  const bird = follow([[BIRD, 11, 6.4], [COIN - 0.6, 1.5, 5.4], [ROAR, 1.5, 5.4], [ROAR + 1.4, 9, 7.4]], t, COIN - 0.6 < t && t < ROAR ? 0.15 : 1.5), scare = t > ROAR ? 1 : 0;
  return {
    cam: shot(SHOTS, t), burst: null, shake: Math.max(t > ROAR && t < FALL ? 0.9 * (1 - part(t, FALL - 0.6, FALL)) : 0, jolt(t, FALL + 0.35), jolt(t, FALL + 0.75) * 0.8),
    // Couché en entier sur le flanc jusqu'au rugissement, puis debout d'un bond.
    bear: { x: 0, y: t < ROAR ? 0.12 : 0.42 * up + 0.8 * Math.sin(up * Math.PI), z: 0, yaw: 0, size: t < ROAR ? 2 + 0.03 * snore : 2.1, lying: t < ROAR, shut: !awake, sleep: !awake, lie: t < ROAR ? 0 : -0.16 * up, tilt: 0, arms: 'up', roar: t > ROAR && t < FALL ? (t - ROAR) / (FALL - ROAR) : null },
    glow: awake && t < ROAR ? part(t, EYES, EYES + 0.4) : 0,
    crew: i => {
      const [x, z] = AROUND[i], [u, v] = FLEE[i], lag = i * 0.28;
      if (t < NEST) { const p = follow([[lag * 0.6, MOUTH.x + 0.6 - i % 2 * 1.2, MOUTH.z - 0.6 - i * 0.5], [5.4 + lag, 9.6 - i % 2, -6.2 - i * 0.3]], t, -0.6); return { ...p, y: p.walk ? Math.abs(Math.sin(t * 5 + i)) * 0.07 : 0, walk: p.walk * 0.45, arms: { l: -0.9, r: -0.9, wide: 0.2 }, lamp: true, seen: true }; }
      if (t < ROAR + 0.1 + i * 0.04) {
        const from = x > 0 ? [9.2 + i * 0.3, 0.4 + i * 0.5] : [-8.6 - i * 0.2, 3 + i * 0.3], p = follow([[TIP - 1 + lag * 0.4, ...from], [PULL - 1.4 + lag * 0.3, x, z], [60, x, z + 0.01]], t, 0), look = t > BIRD + 0.7 ? Math.atan2(bird.x - x, bird.z - z) : Math.atan2(-x, -z);
        const reach = i === 0 && t > PULL - 1.2 && t < BIRD + 0.6;
        return { ...p, yaw: p.walk ? p.yaw : t > EYES - 0.4 ? Math.atan2(-x, -z) : look, walk: p.walk * 0.45, y: p.walk ? Math.abs(Math.sin(t * 5 + i)) * 0.07 : 0, arms: reach ? { l: -0.2, r: -1.35 } : p.walk ? { l: -0.9, r: -0.9, wide: 0.2 } : t > COIN && t < ROAR ? { l: -2.5, r: -2.5, wide: 0.1 } : null, lamp: !!p.walk, seen: true };
      }
      const p = follow([[ROAR + 0.1 + i * 0.04, x, z], [ROAR + 0.9, u, v], [60, u, v + 0.01]], t, t > FALL + 0.2 && t < SHUT + 1.4 ? Math.atan2(MOUTH.x - u, MOUTH.z - v) : Math.atan2(-u, -v));
      return { ...p, y: Math.abs(Math.sin(t * 9 + i)) * 0.18 * scare * (1 - part(t, SHUT, END)), arms: t < SHUT ? 'up' : null, seen: true };
    },
    // La feuille tirée du tas : k va de 0 (coincée sous l'ours) à 1 (dans la main).
    sheet: t > PULL - 0.6 && t < ROAR ? { k: pull, x: 1.5 + pull * 0.45, y: 0.75 + pull * 0.75, z: 1.15 + pull * 0.25 } : null,
    duck: { ...bird, y: bird.walk ? Math.abs(Math.sin(t * 13)) * 0.12 : t > COIN && t < COIN + 0.35 ? Math.sin((t - COIN) / 0.35 * Math.PI) * 0.3 : 0, tilt: bird.walk ? Math.sin(t * 13) * 0.16 : 0, seen: t > BIRD && t < FALL, cry: t > COIN && t < COIN + 1.6 ? (t - COIN) / 1.6 : null },
    // Les rochers qui bouchent l'entrée : hauteur de chacun au-dessus de sa place.
    rocks: i => { const k = (t - FALL - i * 0.07) / 0.42; return k < 0 ? 9 : k > 1 ? 0 : 9 * (1 - k * k); },
    dust: t > FALL + 0.3 && t < SHUT + 0.8 ? (t - FALL - 0.3) / 1.5 : null, shut: t > FALL + 0.9,
    line: LINES.find(l => t >= l.from && t < l.to), end: t > END + 0.2,
    dark: clamp((0.6 - t) / 0.6) + cut(t, NEST) + part(t, END - 0.2, END + 0.3) * 0.86,
  };
}
export const CUES = [[0.3, 'wind'], [NEST + 0.2, 'snore'], [NEST + 1.9, 'snore'], [TIP + 0.6, 'snore'], [TIP + 2.3, 'snore'], [PULL, 'film'], [PULL + 0.9, 'pick'], [BIRD + 0.8, 'drop'], [BIRD + 1.5, 'drop'], [BIRD + 2.2, 'drop'], [COIN, 'quack'], [COIN + 0.55, 'echo'], [EYES, 'creak'], [ROAR, 'roar'], [FALL + 0.35, 'slam'], [FALL + 0.75, 'boom'], [SHUT, 'crash'], [END, 'boss']];
