// Le saut dans la salle des serveurs, calculé de la même façon chez l'hôte et dans le navigateur. Hauteurs en mètres, le sol est à 0.
import { PLAYER, clamp } from './shared.js';

// up : élan ; fall : pesanteur (saut de 1,15 m en 0,62 s) ; step : ce qu'on franchit sous ses pieds ; early : appui un peu en avance.
export const HOP = { up: 7.42, fall: 23.9, step: 0.35, early: 0.15, cable: 0.2, laser: 0.45 };
export const TOPS = { console: 1.0, ups: 1.05 }; // meubles bas : on saute par-dessus, ou on monte dessus
export const newHop = () => ({ h: 0, v: 0, on: true, buf: 0 });

const clears = (f, h) => TOPS[f.kind] !== undefined && h >= TOPS[f.kind] - HOP.step;
// Les meubles qui gênent encore quelqu'un dont les pieds sont à la hauteur h.
export const footing = (obstacles, h) => h > 0 ? obstacles.filter(f => !clears(f, h)) : obstacles;
// Hauteur du sol sous ses pieds.
export function floorAt(o, h, obstacles) {
  let y = 0;
  if (h > 0) for (const f of obstacles) if (clears(f, h) && Math.hypot(o.x - clamp(o.x, f.x, f.x + f.w), o.y - clamp(o.y, f.y, f.y + f.h)) < PLAYER.r * 0.5) y = Math.max(y, TOPS[f.kind]);
  return y;
}
// stuck : électrocuté, attrapé… il retombe mais ne saute pas. Renvoie 1 au départ, −1 à l'atterrissage.
export function stepHop(q, o, obstacles, dt, stuck = false) {
  let did = 0; q.buf = Math.max(0, q.buf - dt);
  if (q.on && q.buf > 0 && !stuck) { q.v = HOP.up; q.on = false; q.buf = 0; did = 1; }
  if (!q.on) { q.h += q.v * dt - HOP.fall * dt * dt / 2; q.v -= HOP.fall * dt; }
  const y = floorAt(o, q.h, obstacles);
  if (q.on && q.h > y) q.on = false; else if (!q.on && q.v <= 0 && q.h <= y) { q.h = y; q.v = 0; q.on = true; did ||= -1; }
  return did;
}
export const airborne = p => !!p.view?.hop && !p.view.hop.on;
