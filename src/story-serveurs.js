// Introduction de la salle des serveurs, vue par les yeux d'un employé : une panne de réseau, un canard assis sur un clavier,
// la touche « Entrée »… et le noir. En secondes et en mètres, dans le repère de la carte (la sortie est en z = 40).
import { ease, clamp, follow, shot } from './story-kit.js';

const PRESS = 12.6, OPEN = 13.1, CLOSE = 16.9, OUT = 17, LAMP = 19.3, RUN = 22.4, SHUT = 24.9, LOCK = 25.4, BACK = 27.2, END = 29;
export const TIME = 31;
export const LINES = [
  { from: 0.7, to: 4, who: 'team', text: 'Plus de réseau à aucun étage. La panne vient forcément d\'ici.' },
  { from: 6.4, to: 7.4, who: 'duck', text: 'Coin.' },
  { from: 7.7, to: 9.9, who: 'team', text: 'Un canard de Bruno ? Assis sur le clavier ?!' },
  { from: 10.1, to: 12.3, who: 'mate', text: 'Surtout, qu\'il n\'appuie pas sur « Entrée »…' },
  { from: PRESS, to: 13.5, who: 'duck', text: 'COIN !' },
  { from: 14.2, to: CLOSE - 0.2, who: 'team', text: 'Une mise à jour ? Maintenant ?!' },
  { from: OUT + 0.6, to: LAMP - 0.2, who: 'mate', text: 'Euh… quelqu\'un a une lampe ?' },
  { from: LAMP + 0.5, to: RUN - 0.1, who: 'zombie', text: 'Vous avez… ouvert… un ticket ?' },
  { from: RUN + 0.1, to: SHUT - 0.1, who: 'team', text: 'Vers la sortie ! Vite !' },
  { from: LOCK + 0.1, to: BACK - 0.1, who: 'team', text: 'Verrouillée ?! On est enfermés !' },
  { from: 27.9, to: END - 0.1, who: 'duck', text: 'Coin.' },
].map(l => ({ ...l, text: l.text.replace(/ (?=[?!»])|(?<=«) /g, '\u00a0') }));
export const DUCK = { x: 30.69, y: 1.04, z: 20.72 }, EXIT = { x: 30, z: 39.72 };
// Les yeux : [instant, x, hauteur, z, direction, inclinaison]. Direction : −π/2 vers les baies du fond, π/2 vers la sortie.
const N = -Math.PI / 2, S = Math.PI / 2;
const EYES = [[0, 30, 1.66, 38.2, N + 0.05, 0.02], [0.8, 30, 1.66, 38, N + 0.12, 0], [3.2, 32.2, 1.66, 31, N - 0.02, -0.04], [5.4, 32.2, 1.66, 26, N - 0.2, -0.12], [6.7, 30.9, 1.62, 23.3, N - 0.07, -0.22], [10, 30.8, 1.6, 23.1, N - 0.05, -0.2], [PRESS - 0.4, 30.75, 1.5, 22.5, N - 0.03, -0.22], [OPEN, 30.75, 1.5, 22.5, N, -0.14], [OUT, 30.8, 1.62, 23, N, -0.03], [LAMP - 0.5, 30.8, 1.64, 23.1, N + 0.7, -0.05], [LAMP, 30.8, 1.64, 23.1, N + 1.02, -0.02], [RUN - 0.3, 30.5, 1.66, 23.6, N + 0.84, 0], [RUN + 0.35, 31, 1.6, 24.2, S - 0.25, -0.05], [RUN + 1, 32.2, 1.62, 27.5, S + 0.1, -0.02], [SHUT, 30.5, 1.64, 34.6, S + 0.06, 0.02], [LOCK, 30.3, 1.66, 35.3, S + 0.05, 0.06], [BACK, 30.2, 1.66, 35.6, S + 0.05, 0.08], [BACK + 0.8, 30.2, 1.66, 35.7, S - Math.PI + 0.06, 0], [TIME, 30.2, 1.66, 36.1, S - Math.PI + 0.03, 0]];
// Où se tiennent les collègues : à gauche de la console, puis devant la porte.
const DESK = [[30.8, 23.1], [28.3, 22.5], [27, 22.1], [26, 21.2], [27.6, 24], [26.2, 23.5], [25.1, 22.4], [28.9, 24.6]], GATE = [[30.3, 35.3], [28.6, 37.9], [31.9, 38], [27.4, 37], [33.2, 37.1], [29.4, 38.7], [31.1, 38.8], [26.5, 38.2]];
// Ceux qui attendent dans le noir, au dernier demi-tour.
export const CROWD = [[30.4, 29.6, 0], [28.3, 28.4, 1], [32.8, 28.6, 2], [26.6, 30, 0], [34.6, 30.2, 1], [29.4, 24.5, 2], [31.9, 24.2, 0], [27.3, 25.6, 1]].map(([x, z, type]) => ({ x, z, type }));
export function scene(t) {
  const cam = shot(EYES, t), [x, , z] = cam, speed = Math.hypot(shot(EYES, t + 0.05)[0] - x, shot(EYES, t + 0.05)[2] - z) / 0.05, steps = t < 7 ? t * 8 : t * 12, jolt = u => t > u && t < u + 0.5 ? 1 - (t - u) / 0.5 : 0;
  const hop = clamp((t - PRESS + 0.35) / 0.35), after = t > OUT, near = ease(clamp((t - LAMP - 0.4) / 2.4));
  return {
    cam: [x, cam[1] + Math.abs(Math.sin(steps)) * 0.045 * Math.min(1, speed / 2), z, cam[3], cam[4]], walk: speed > 0.3 ? steps : 0, shake: Math.max(jolt(PRESS) * 0.4, jolt(SHUT), jolt(LAMP) * 0.5),
    // Courant : 1, il vacille, puis plus rien. La lampe hésite avant de s'allumer.
    power: t < OUT - 0.5 ? 1 : t < OUT ? Math.floor(t * 14) % 2 ? 0.25 : 0.9 : Math.max(0, 0.6 - (t - OUT) * 4), lamp: t < LAMP ? 0 : t < LAMP + 0.3 ? Math.floor(t * 20) % 2 : 1,
    duck: { ...DUCK, y: DUCK.y + Math.sin(hop * Math.PI) * 0.35, yaw: t < 5.6 ? 1.2 : 0.1 + 0.12 * Math.sin(t * 2), tilt: t > PRESS ? 0 : Math.sin(t * 3) * 0.05, pitch: 0, flap: hop > 0 && hop < 1 ? 1 : 0.05, down: t > PRESS }, lit: t >= PRESS,
    update: t > OPEN && t < CLOSE ? { k: ease(clamp((t - OPEN) / 0.35)) * (1 - ease(clamp((t - CLOSE + 0.25) / 0.25))), age: t - OPEN } : null,
    zombie: after ? { x: 33.6 - near * 1.15, z: 21.3 + near * 0.55, yaw: Math.atan2(30.8 - 33.6, 23.1 - 21.3), walk: t > LAMP + 0.4 ? t * 6 : 0 } : null,
    crowd: t > SHUT ? Math.max(0, t - BACK) * 0.75 : null,
    door: t < SHUT - 0.3 ? 0 : clamp((t - SHUT + 0.3) / 0.3) ** 2, exit: t > RUN - 0.5, locked: t > LOCK,
    crew: i => {
      const [u, v] = DESK[i], [a, b] = GATE[i], w = i * 0.12, p = follow([[0, u + 3.6, 33.6 - i], [0.4 + w, u + 3.6, 33.4 - i], [3.4 + w, 33.4 - i % 2, 28.8], [5.6 + w, u, v], [RUN - 0.1 + w, u, v], [RUN + 1 + w, 33.2 + i % 2 * 0.8, 27.6], [SHUT - 0.1 + w, a, b], [60, a, b + 0.01]], t, t < RUN ? Math.atan2(DUCK.x - u, DUCK.z - v) : t > BACK ? Math.PI : 0);
      return { ...p, seen: true, lamp: t > LAMP + 0.8 + i * 0.25, arms: t > RUN && t < SHUT || t > BACK + 0.6 ? 'up' : null };
    },
    line: LINES.find(l => t >= l.from && t < l.to), end: t > END + 0.2, burst: null,
    dark: clamp((0.6 - t) / 0.6) + clamp((t - END + 0.4) / 0.6) * 0.92,
  };
}
export const speaker = (who, t, name) => ({ duck: 'Le canard', mate: 'Un collègue', zombie: 'Service informatique', team: name })[who];
export const CUES = [[0.2, 'slam'], [6.4, 'quack'], [PRESS - 0.35, 'film'], [PRESS, 'touch'], [PRESS + 0.05, 'quack'], [OPEN, 'reboot'], [OUT - 0.4, 'zap'], [OUT, 'powerdown'], [OUT + 0.1, 'boom'], [LAMP, 'pick'], [LAMP + 0.15, 'behind'], [LAMP + 0.6, 'groan'], [RUN - 0.6, 'groan'], [SHUT, 'slam'], [SHUT + 0.05, 'boom'], [LOCK, 'miss'], [BACK + 0.4, 'groan'], [27.9, 'quack'], [28.4, 'groan'], [END, 'event1']];
