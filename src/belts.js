// Les chemins de convoyeur de l'entrepôt : on marche dessus et ils emportent joueurs et zombies, avec des caisses qui avancent toujours.
// Même calcul chez l'hôte et dans le navigateur, pour que le personnage ne tremble pas.
import { moveCircle } from './shared.js';

export const BELT = { half: 45, speed: 70, crazy: 430, gap: 185, crate: 22 };
// Chaque chemin entre par un mur et ressort par un autre.
const PATHS = [
  [[0, 610], [1940, 610], [1940, 210], [2300, 210], [2300, 740], [2400, 740]],
  [[0, 1112], [1640, 1112], [1640, 1600]],
];
export const TRACKS = PATHS.map(points => {
  let from = 0;
  const parts = points.slice(1).map(([x2, y2], i) => { const [x, y] = points[i], len = Math.hypot(x2 - x, y2 - y), s = { x, y, dx: (x2 - x) / len, dy: (y2 - y) / len, len, from }; from += len; return s; });
  return { parts, len: from };
});
// Passages dans les murs, au format des allées : axe suivi, position sur l'autre axe, côté (0 : début, 1 : fin).
export const PORTS = PATHS.flatMap(p => [p[0], p.at(-1)]).map(([x, y]) => x === 0 || x === 2400 ? { axis: 'x', at: y, end: x ? 1 : 0, belt: true } : { axis: 'y', at: x, end: y ? 1 : 0, belt: true });

export function along(track, d) {
  const s = track.parts.findLast(s => d >= s.from) ?? track.parts[0], u = d - s.from;
  return { x: s.x + s.dx * u, y: s.y + s.dy * u, dx: s.dx, dy: s.dy };
}
// Lattes du tapis : dans un virage, chaque tronçon s'arrête au bord du suivant, qui couvre tout le carré.
// Une latte à cheval sur un bout est coupée au ras du cadre ; len est ce qu'il en reste.
export const SLAT = 26;
export function* slats(off) {
  for (const { parts } of TRACKS) for (const [i, s] of parts.entries()) {
    const from = i ? -BELT.half : 0, to = s.len - (parts[i + 1] ? BELT.half : 0);
    for (let u = from - SLAT + (((off - s.from - from) % SLAT) + SLAT) % SLAT; u < to; u += SLAT) {
      const a = Math.max(u, from), len = Math.min(u + SLAT, to) - a, c = a + len / 2;
      if (len > 0.5) yield { x: s.x + s.dx * c, y: s.y + s.dy * c, dx: s.dx, dy: s.dy, len };
    }
  }
}
// Caisses pour une avance donnée du tapis.
export const crates = off => TRACKS.flatMap((t, k) => { const list = []; for (let d = (off + k * 90) % BELT.gap; d < t.len; d += BELT.gap) list.push({ ...along(t, d), k: Math.floor((off + k * 90) / BELT.gap) - Math.floor(d / BELT.gap) }); return list; });

// Morceau de tapis sous un personnage. Dans un virage, c'est le tronçon suivant qui l'emporte. c : écart au milieu.
export function under(o) {
  for (const { parts } of TRACKS) for (let i = parts.length - 1; i >= 0; i--) {
    const s = parts[i], a = (o.x - s.x) * s.dx + (o.y - s.y) * s.dy, c = (o.y - s.y) * s.dx - (o.x - s.x) * s.dy;
    if (Math.abs(c) <= BELT.half && a >= (i ? -BELT.half : 0) && a <= s.len) return { s, c };
  }
  return null;
}

// Emporte un personnage, et l'écarte des caisses. boxes : crates(avance du tapis).
export function carry(o, r, speed, boxes, dt, obstacles) {
  const on = under(o);
  if (on) { const { s, c } = on, side = -c * Math.min(1, speed / 160 * dt); moveCircle(o, s.dx * speed * dt - s.dy * side, s.dy * speed * dt + s.dx * side, r, obstacles); }
  const reach = BELT.crate + r;
  for (const b of boxes) {
    const ex = o.x - b.x, ey = o.y - b.y;
    if (Math.abs(ex) >= reach || Math.abs(ey) >= reach) continue;
    const d = Math.hypot(ex, ey); if (d < reach && d > 0) moveCircle(o, ex / d * (reach - d), ey / d * (reach - d), r, obstacles);
  }
}
