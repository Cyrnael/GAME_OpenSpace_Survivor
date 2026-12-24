// Code commun au serveur et au navigateur : carte, réglages, déplacements.
import { BOSSES } from './bosses.js';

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
];
export const DUCK = 3, FIRST_BOSS = ZOMBIES.length;
for (const b of BOSSES) ZOMBIES.push({ ...b, boss: true, heavy: true, from: Infinity, weight: 0, xp: 0 });

// Meubles : obstacles pour les personnages, mais on tire par-dessus.
export const FURNITURE = buildFurniture();

function buildFurniture() {
  const list = [];
  for (const x of [300, 800, 1420, 1920])
    for (const y of [260, 560, 960, 1260]) list.push({ kind: 'desk', x, y, w: 180, h: 80 });
  list.push({ kind: 'table', x: 1060, y: 740, w: 280, h: 120 });
  for (const [x, y] of [[120, 120], [2240, 120], [120, 1440], [2240, 1440], [1180, 420], [1180, 1140]])
    list.push({ kind: 'plant', x, y, w: 40, h: 40 });
  list.push({ kind: 'printer', x: 620, y: 770, w: 70, h: 60 });
  list.push({ kind: 'coffee', x: 1710, y: 770, w: 70, h: 60 });
  return list;
}

// Déplace un cercle en le faisant glisser le long des meubles et des murs.
export function moveCircle(o, dx, dy, r) {
  o.x = clamp(o.x + dx, r, WORLD.w - r);
  o.y = clamp(o.y + dy, r, WORLD.h - r);
  for (const f of FURNITURE) {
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
