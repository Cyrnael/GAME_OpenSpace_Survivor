// Introduction de la tour de bureaux, « L'ascenseur » : l'équipe monte à une réunion, la musique ralentit, la cabine se bloque,
// et le canard de Bruno appuie sur tous les boutons. En secondes et en mètres ; les portes sont au fond de la cabine.
import { ease, clamp, follow, shot } from './story-kit.js';

const JAM = 11.6, HOP = 14.2, DROP = 18, LAND = 20.6, OPEN = 21.8, NOTE = 26.6, END = 32.4;
export const TIME = 34.2, HOP_EVERY = 0.36, PRESSES = 8;
export const CAGE = { half: 3.1, high: 3.7, back: -2.1, front: 1.7, door: 1.35 }; // demi-largeur, hauteur, fond, devant, demi-largeur des portes
export const LINES = [
  { from: 0.8, to: 3.6, who: 'team', text: 'Une réunion au dernier étage ? À cette heure-ci ?' },
  { from: 4, to: 6.7, who: 'mate', text: 'Avec le Grand Patron. « Urgent, et avec le sourire. »' },
  { from: 7.3, to: 8.3, who: 'duck', text: 'Coin.' },
  { from: 8.6, to: 11, who: 'team', text: 'Et le canard de Bruno, il est invité aussi ?' },
  { from: JAM + 0.4, to: HOP - 0.2, who: 'mate', text: 'Euh… on n\'avance plus, là.' },
  { from: HOP + 0.2, to: HOP + 1.5, who: 'duck', text: 'COIN ! COIN ! COIN !' },
  { from: HOP + 1.7, to: DROP - 0.1, who: 'team', text: 'Non ! Pas TOUS les boutons !' },
  { from: DROP + 0.2, to: LAND - 0.1, who: 'team', text: 'AAAAAAH !' },
  { from: OPEN + 1.1, to: OPEN + 4.1, who: 'zombie', text: 'Bienvenue… Vous avez… rendez-vous ?' },
  { from: NOTE + 3.4, to: END - 0.1, who: 'mate', text: 'Finalement, l\'escalier, c\'est très bien.' },
].map(l => ({ ...l, text: l.text.replace(/ (?=[?!»])|(?<=«) /g, '\u00a0') }));
const SHOTS = [[0, 0, 1.75, -0.4, 13, 0.16], [4, 0, 1.7, -0.4, 11.5, 0.14], [7, 0.6, 1.6, -0.6, 10.6, 0.14], [7, 1.9, 1.5, -1.4, 4.7, 0.14], [8.5, 1.9, 1.5, -1.4, 4.5, 0.14], [8.5, 0, 1.65, -0.5, 10.8, 0.14], [HOP - 0.1, 0, 1.65, -0.5, 10.2, 0.14], [HOP - 0.1, 1.9, 1.75, -1.6, 4.7, 0.12], [HOP + 2.4, 1.8, 1.8, -1.6, 4.3, 0.12], [HOP + 2.4, 0, 1.7, -0.5, 11, 0.13], [OPEN, 0, 1.7, -0.6, 11, 0.13], [OPEN + 1.4, 0, 1.75, -2.4, 9.8, 0.21], [NOTE + 3, 0, 1.75, -2.4, 9.3, 0.21], [END, 0, 1.75, -1, 11.6, 0.14], [40, 0, 1.75, -1, 11.6, 0.14]];
// Où l'on se tient dans la cabine, puis où l'on recule quand les portes s'ouvrent.
const SPOTS = [[-0.75, 0.2], [0.55, 0.35], [-1.75, -0.35], [1.35, 0.75], [-2.35, 0.65], [2.4, 0.5], [-0.15, -0.95], [-1.45, 0.95]];
export const SILL = { x: 2.15, y: 0.95, z: -1.72 }; // petite console sous le panneau de boutons, où le canard s'est installé
export const CROWD = [[0, -4.4, 0], [-1.3, -5.2, 1], [1.4, -5, 2], [-2.6, -6.2, 0], [2.7, -6, 1], [0.6, -6.6, 1], [-0.9, -7.2, 2], [-3.6, -7.6, 1], [3.7, -7.4, 0], [1.9, -7.9, 0]].map(([x, z, type]) => ({ x, z, type }));
export function scene(t) {
  const jolt = (u, d) => t > u && t < u + d ? 1 - (t - u) / d : 0, falling = t > DROP && t < LAND, n = Math.floor((t - HOP) / HOP_EVERY), hop = t > HOP && t < HOP + HOP_EVERY * PRESSES ? ((t - HOP) / HOP_EVERY) % 1 : 0, open = ease(clamp((t - OPEN) / 1)), scared = t > OPEN + 0.5;
  // Étage affiché : 1 à 4 pendant la montée, puis il s'affole et redescend.
  const floor = t < JAM ? Math.min(3, Math.floor(t / 3.2)) : t < DROP ? 3 : t < LAND ? Math.max(0, 3 - Math.floor((t - DROP) / 0.65)) : 0;
  return {
    cam: shot(SHOTS, t), near: t > 7 && t < 8.5 || t > HOP - 0.1 && t < HOP + 2.4, // gros plan sur le canard
    shake: Math.max(jolt(JAM, 0.7), jolt(LAND, 0.8) * 1.6, falling ? 0.35 : 0), burst: null,
    // Vitesse des lumières qui défilent sur les portes : vers le bas quand on monte, vers le haut quand on tombe.
    pass: t < JAM ? t * 0.55 : t < DROP ? JAM * 0.55 : t < LAND ? JAM * 0.55 - (t - DROP) ** 2 * 1.5 : null,
    floor, stuck: t > JAM && t < DROP, light: t > JAM && t < JAM + 1.2 ? Math.floor(t * 13) % 2 ? 0.35 : 1 : falling ? 0.45 + 0.35 * Math.sin(t * 24) : t > LAND ? 0.8 : 1,
    lit: t < HOP ? 0 : Math.min(PRESSES, n + (hop > 0.45 || t > HOP + HOP_EVERY * PRESSES ? 1 : 0)), notes: t < JAM - 1.4 ? 1 : t < JAM ? 0.45 : 0,
    duck: { x: SILL.x + (hop ? Math.sin(n * 2.6) * 0.14 : 0), y: SILL.y + Math.sin(hop * Math.PI) * 0.75 + (falling ? 0.5 : 0), z: SILL.z + 0.15, yaw: hop ? Math.PI : t < 7 ? -0.6 : t < JAM ? 0 : t < HOP ? 2.2 : -0.3, flap: hop || falling ? 1 : 0.05 },
    door: open, float: falling ? clamp((t - DROP) / 0.4) * clamp((LAND - t) / 0.25) : 0,
    crew: i => {
      const [x, z] = SPOTS[i], back = [x * 1.02, Math.min(1.25, z + 0.75)], w = i * 0.09, p = follow([[0, x, z], [OPEN + 0.5 + w, x, z], [OPEN + 1.1 + w, ...back], [60, back[0], back[1] + 0.01]], t, t > OPEN - 0.2 ? Math.PI + (x > 0 ? 0.35 : -0.35) : t > HOP && t < DROP ? Math.PI / 2 + 0.3 : (i % 2 ? -0.45 : 0.45) + Math.sin(t * 0.6 + i) * 0.1);
      return { ...p, yaw: t > OPEN ? Math.PI + (x > 0 ? 0.35 : -0.35) : p.yaw, y: 0, arms: falling || scared && t < NOTE + 1 ? 'up' : null, seen: true };
    },
    zombies: t > OPEN - 0.1 ? Math.max(0, Math.min(1.1, (t - OPEN - 4.2) * 0.3)) : null,
    notice: t > NOTE && t < NOTE + 3.4 ? { k: ease(clamp((t - NOTE) / 0.35)) * (1 - ease(clamp((t - NOTE - 3) / 0.4))), age: t - NOTE } : null,
    line: LINES.find(l => t >= l.from && t < l.to), end: t > END + 0.2, dark: clamp((0.6 - t) / 0.6) + clamp((t - END + 0.3) / 0.6) * 0.92,
  };
}
export const speaker = (who, t, name) => ({ duck: 'Le canard de Bruno', mate: 'Un collègue', zombie: 'L\'accueil', team: name })[who];
export const CUES = [[0.1, 'ding'], [0.6, 'lounge'], [4, 'lounge'], [7.3, 'quack'], [7.7, 'lounge'], [JAM - 1.4, 'loungeSlow'], [JAM, 'slam'], [JAM + 0.1, 'powerdown'], [JAM + 0.9, 'creak'], ...Array.from({ length: PRESSES }, (_, i) => [HOP + (i + 0.45) * HOP_EVERY, i % 3 ? 'button' : 'quack']), [DROP - 0.4, 'zap'], [DROP, 'rush'], [DROP + 0.9, 'rush'], [LAND, 'slam'], [LAND + 0.05, 'boom'], [OPEN - 0.35, 'ding'], [OPEN + 0.2, 'gate'], [OPEN + 1.1, 'groan'], [OPEN + 2.6, 'groan'], [NOTE, 'ding'], [NOTE + 0.4, 'button'], [NOTE + 1.6, 'groan'], [END, 'event1']];
