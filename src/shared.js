import { version } from '../package.json';
// L'hôte et les pages ouvertes comparent leur version : un onglet resté ouvert d'une ancienne version doit se recharger.
export const VERSION = version;
// Code commun au serveur et au navigateur : carte, réglages, déplacements.
import { BOSSES } from './bosses.js';

export const TICK = 1 / 30; // durée d'un pas de jeu, en secondes
export const WORLD = { w: 2400, h: 1600 };
export const MAX_PLAYERS = 8;
export const PLAYER = { r: 16, speed: 210, hp: 100 };
export const ORBIT = { r: 58, speed: 3.2, outer: 104 }; // outer : second cercle, au niveau ultime
export const terminals = lvl => [0, 1, 2, 2, 3, 4][lvl];
export const COLORS = ['#3d8bfd', '#f2a93b', '#35b57c', '#d95fa8', '#9b6df2', '#e8614d', '#2bb8c4', '#b8a03a'];

export const ZOMBIES = [
  { name: 'Collègue', r: 15, speed: 78, hp: 20, dmg: 8, from: 1, weight: 10, xp: 1 },
  { name: 'Stagiaire', r: 12, speed: 135, hp: 10, dmg: 5, from: 2, weight: 4, xp: 1 },
  { name: 'Manager', r: 24, speed: 55, hp: 90, dmg: 18, from: 4, weight: 1.5, xp: 6, heavy: true },
  { name: 'Canard zombie', r: 11, speed: 125, hp: 8, dmg: 5, from: Infinity, weight: 0, xp: 1 },
  // Zombies propres à l'entreprise. Ils arrivent un par un au fil des vagues ; hint est annoncé à leur première apparition.
  { name: "L'Intérimaire du picking", r: 12, speed: 160, hp: 10, dmg: 5, from: 4, weight: 0.9, xp: 1, group: 4, hint: 'rapide et fragile, il arrive en bande.' },
  { name: 'La Palette vivante', r: 27, speed: 44, hp: 190, dmg: 18, from: 5, weight: 0.7, xp: 8, heavy: true, hint: 'elle encaisse beaucoup et lâche des colis piégés.' },
  { name: 'Le Code-barres illisible', r: 15, speed: 84, hp: 30, dmg: 9, from: 7, weight: 2, xp: 2, dodge: 1 / 3, hint: 'il évite un tir sur trois.' },
  { name: 'La Zone blanche', r: 17, speed: 58, hp: 75, dmg: 10, from: 8, weight: 0.6, xp: 5, jam: 190, hint: 'tes armes tirent moins vite dans son cercle gris.' },
  { name: 'Le Terminal en panne', r: 17, speed: 72, hp: 45, dmg: 11, from: 10, weight: 1.5, xp: 3, reboot: 1.3, hint: 'il se relève une fois.' },
  { name: 'Les 5S', r: 15, speed: 92, hp: 45, dmg: 9, from: 11, weight: 0.5, xp: 2, group: 5, hint: 'ils nettoient les post-it. Élimine-les pour les récupérer.' },
  // Rare : il se bat comme un boss et garde un objet unique (gags.js, dice.js).
  { name: 'Le Canard géant', r: 44, speed: 74, hp: 500, dmg: 13, from: Infinity, weight: 0, xp: 20, boss: true, heavy: true, attacks: [['dash', 2.8], ['ducks', 2.6], ['zones', 2.8]], hint: 'COIN ! Élimine-le, il garde un objet unique.' },
  // Compagnons des boss (fights.js) : os planté, hologramme de Samuel, garde du corps, fantôme d'un autre boss.
  { name: 'Os planté', r: 20, speed: 0, hp: 42, dmg: 0, from: Infinity, weight: 0, xp: 2, boss: true, heavy: true },
  { name: 'Hologramme', r: 38, speed: 76, hp: 1, dmg: 0, from: Infinity, weight: 0, xp: 0, boss: true, heavy: true },
  { name: 'Garde du corps', r: 19, speed: 96, hp: 75, dmg: 11, from: Infinity, weight: 0, xp: 4, heavy: true },
  { name: 'Fantôme', r: 36, speed: 74, hp: 110, dmg: 12, from: Infinity, weight: 0, xp: 6, boss: true, heavy: true },
  // Barrage en travers de la route de la tournée de livraison (road.js).
  { name: 'Barrage', r: 62, speed: 0, hp: 190, dmg: 0, from: Infinity, weight: 0, xp: 10, boss: true, heavy: true },
];
export const DUCK = 3, TEMP = 4, PALLET = 5, BARCODE = 6, DEADZONE = 7, TERMINAL = 8, FIVES = 9, GIANT = 10, BONE = 11, COPY = 12, GUARD = 13, GHOST = 14, BARRIER = 15;
export const FIVE_S = ['Seiri', 'Seiton', 'Seiso', 'Seiketsu', 'Shitsuke']; // trier, ranger, nettoyer, standardiser, maintenir
export const FIRST_BOSS = ZOMBIES.length;
for (const b of BOSSES) ZOMBIES.push({ ...b, boss: true, heavy: true, from: Infinity, weight: 0, xp: 0 });

// Au travers des meubles, mais jamais hors d'un sol rond.
const FLOOR = new Map();
export const through = ({ disc, hull }) => { const k = disc ?? hull; if (!k) return []; if (!FLOOR.has(k)) FLOOR.set(k, Object.assign([], { disc, hull })); return FLOOR.get(k); };
// Déplace un cercle en le faisant glisser le long des meubles et des murs.
// obstacles.disc : sol rond, dont on ne sort pas ; obstacles.hull : plateau du camion, pareil.
export function moveCircle(o, dx, dy, r, obstacles) {
  o.x = clamp(o.x + dx, r, WORLD.w - r);
  o.y = clamp(o.y + dy, r, WORLD.h - r);
  const q = obstacles.disc, far = q && Math.hypot(o.x - q.x, o.y - q.y);
  if (far > q?.r - r) { const k = (q.r - r) / far; o.x = q.x + (o.x - q.x) * k; o.y = q.y + (o.y - q.y) * k; }
  const h = obstacles.hull; if (h) { o.x = clamp(o.x, h.x + r, h.x + h.w - r); o.y = clamp(o.y, h.y + r, h.y + h.h - r); }
  for (const f of obstacles) {
    const nx = clamp(o.x, f.x, f.x + f.w), ny = clamp(o.y, f.y, f.y + f.h);
    const ex = o.x - nx, ey = o.y - ny, d2 = ex * ex + ey * ey;
    if (d2 >= r * r) continue;
    if (d2 > 0) {
      const d = Math.sqrt(d2);
      o.x = nx + (ex / d) * r;
      o.y = ny + (ey / d) * r;
    } else {
      // Centre à l'intérieur du meuble : sortie par le côté le plus proche.
      const l = o.x - f.x, rt = f.x + f.w - o.x, t = o.y - f.y, b = f.y + f.h - o.y;
      const m = Math.min(l, rt, t, b);
      if (m === l) o.x = f.x - r;
      else if (m === rt) o.x = f.x + f.w + r;
      else if (m === t) o.y = f.y - r;
      else o.y = f.y + f.h + r;
    }
  }
}

export function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
