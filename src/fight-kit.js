// Ce que partagent les combats de boss : placer un point, compter, charger tout droit, tirer vers soi ou repousser.
import { PLAYER, WORLD, ZOMBIES, clamp } from './shared.js';

// Seul, on a plus de temps et moins d'adversaires. n : joueurs encore en vie.
export const alone = (n, solo, team) => n === 1 ? solo : team;
export const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const count = (g, type) => g.zombies.reduce((n, z) => n + (z.type === type && z.hp > 0 ? 1 : 0), 0);
export const spread = (n, i, start = 0) => start + i * Math.PI * 2 / n;
export const standing = g => [...g.players.values()].filter(p => p.alive);
export const middle = list => ({ x: list.reduce((s, p) => s + p.x, 0) / list.length, y: list.reduce((s, p) => s + p.y, 0) / list.length });

export function near(g, o, d, a) {
  const at = { x: o.x + Math.cos(a) * d, y: o.y + Math.sin(a) * d };
  g.move(at, 0, 0, 40);
  return at;
}
const within = (h, x, y, r) => x >= h.x + r && x <= h.x + h.w - r && y >= h.y + r && y <= h.y + h.h - r;
export const free = (g, x, y, r) => !(Math.hypot(x - g.obstacles.disc?.x, y - g.obstacles.disc?.y) > g.obstacles.disc?.r - r) && !(g.obstacles.hull && !within(g.obstacles.hull, x, y, r)) && x > r && y > r && x < WORLD.w - r && y < WORLD.h - r && g.obstacles.every(f => Math.hypot(x - clamp(x, f.x, f.x + f.w), y - clamp(y, f.y, f.y + f.h)) >= r);
// Point libre le plus proche d'un endroit voulu, en s'éloignant peu à peu.
export function clear(g, x, y, r) {
  for (let i = 0; i < 90; i++) { const a = i * 2.4 + g.random(), d = i * 6, u = clamp(x + Math.cos(a) * d, r + 1, WORLD.w - r - 1), v = clamp(y + Math.sin(a) * d, r + 1, WORLD.h - r - 1); if (free(g, u, v, r)) return { x: u, y: v }; }
  const at = { x, y }; g.move(at, 0, 0, r); return at;
}
// Quelques points libres autour d'un centre, écartés les uns des autres. d : distances la plus courte et la plus longue.
export function around(g, c, n, [from, to], apart, r) {
  const list = [], start = g.random() * Math.PI * 2;
  for (let i = 0; i < n; i++) {
    let best = null, far = -1;
    for (let k = 0; k < 8; k++) {
      const a = spread(n, i, start) + (g.random() - 0.5) * 1.2, d = from + g.random() * (to - from), at = clear(g, clamp(c.x + Math.cos(a) * d, 60, WORLD.w - 60), clamp(c.y + Math.sin(a) * d, 60, WORLD.h - 60), r);
      const m = Math.min(Infinity, ...list.map(q => gap(q, at))); if (m > far) { best = at; far = m; } if (far > apart) break;
    }
    list.push(best);
  }
  return list;
}

// Objets propres à un combat, envoyés aux joueurs et dessinés par kind : [id, kind, x, y, r, angle, k, c].
export const THING = { lane: 1, parcel: 2, panel: 3, beam: 4, post: 5, heater: 6, pull: 7, gust: 8, chest: 9, ice: 10, portal: 11, tile: 12, hands: 13, claw: 14, cover: 15, stack: 16, honey: 17, clock: 18, burrow: 19, plug: 20, glyph: 21, code: 22, lever: 23, disk: 24, laser: 25, turret: 26, popup: 27,
  // Le Maître du Temps : part du cadran qui va exploser, part qui explose, pointeuse, dossier urgent, faille.
  slice: 28, burst: 29, tower: 30, bomb: 31, rift: 32,
  // Le Radar flasheur : l'éclair qui se prépare.
  glare: 33,
  // Les boss de la tour (fights-tour.js) : badge à prendre, badge demandé, purée, plateau, pile de factures, bouton d'arrêt, cabine, caisse suspendue, levier.
  pass: 40, wanted: 41, puree: 42, tray: 43, pile: 44, button: 45, cab: 46, crate: 47, hook: 48,
  // Les boss de la tournée : colis piégé, herses, câble, cabine, pièce, remorque.
  trap: 50, spikes: 51, cable: 52, booth: 53, coin: 54, trailer: 55 };
export const thing = (g, kind, at, o = {}) => ({ id: g.nextId++, kind, x: at.x, y: at.y, r: 0, a: 0, k: 0, c: 0, ...o });
const r = Math.round;
export const thingView = q => [q.id, q.kind, r(q.x), r(q.y), r(q.r), r(q.a * 1000) / 1000, r(q.k * 100), q.c];
// Ce que chaque joueur a à faire, affiché au-dessus de lui : [nature, [joueur, valeurs…]…].
export const DUTY = { order: 1, badge: 2, label: 3, frost: 4, honey: 5, fix: 6, bomb: 7 };
// Un joueur retenu ne bouge plus : menotté par la Sécurité, avalé par le camion, ou figé par le Maître du Temps.
export const HELD = { cuffed: 6, eaten: 7, frozen: 8, shock: 9, stun: 10 };
export function hold(g, p, time, as) { p.held = g.time + time; p.heldAs = as; p.beams = []; }

// Endroit où un joueur doit aller, d'après ce que l'hôte envoie. Sert aux flèches et aux joueurs simulés.
export function errand(things, duty, id, at) {
  const mine = duty && duty[1].find(q => q[0] === id); if (!mine || !things) return null;
  const pick = ok => { let best = null, d = Infinity; for (const q of things) if (ok(q)) { const v = Math.hypot(q[2] - at.x, q[3] - at.y); if (v < d) { d = v; best = q; } } return best && { x: best[2], y: best[3], c: best[7] }; };
  if (duty[0] === DUTY.order) return mine.length > 1 ? pick(q => q[1] === THING.parcel && mine.slice(1).includes(q[7])) : null;
  if (duty[0] === DUTY.badge) return pick(q => q[1] === THING.post);
  // Trop froid : le radiateur allumé le plus proche, sinon celui à rebrancher.
  if (duty[0] === DUTY.frost) return mine[1] > 50 ? pick(q => q[1] === THING.heater && q[6] >= 100) ?? pick(q => q[1] === THING.heater) : null;
  if (duty[0] === DUTY.fix) return pick(q => (q[1] === THING.plug || q[1] === THING.lever) && q[6] < 100);
  return null;
}

// Charge en ligne droite. Renvoie true si le boss vient de s'écraser contre un meuble ou un mur.
export function rush(g, z, dt, speed) {
  const x = z.x, y = z.y, step = speed * dt, R = ZOMBIES[z.type].r; z.dash -= dt;
  g.move(z, Math.cos(z.a) * step, Math.sin(z.a) * step, R);
  if (Math.hypot(z.x - x, z.y - y) >= step * 0.5) return false;
  z.dash = 0; g.fx.push(['cw', r(z.x), r(z.y)]); g.rings.push([r(z.x), r(z.y), 120, 6]);
  return true;
}
export const daze = (g, f, z, time) => { f.daze = time; z.next = Math.max(z.next, 0.8); };
// Couloir de la charge, montré pendant que le boss se prépare.
export const lane = (z, len, w) => ({ id: 0, kind: THING.lane, x: z.x, y: z.y, r: len, a: z.a, k: w / 100, c: 0 });
// Pousse un joueur debout ; il suit alors l'hôte de près.
export function shove(g, p, a, speed, dt) { p.windy = true; g.move(p, Math.cos(a) * speed * dt, Math.sin(a) * speed * dt, PLAYER.r); }
// Un choc ne tue jamais à lui seul.
export const knock = (g, p, part) => g.lose(p, Math.max(0, Math.min(p.maxHp * part, p.hp - 1)));
export const shoot = (g, z, a, speed, dmg, o) => g.shots.push({ id: g.nextId++, x: z.x, y: z.y, a, speed, kind: ZOMBIES[z.type].shot, life: 4, dmg, ...o });
export const say = (g, code, o) => g.fx.push([code, r(o.x), r(o.y)]);
export const aim = (z, p) => Math.atan2(p.y - z.y, p.x - z.x);
// Écart entre deux angles, de 0 à π.
export const turnTo = (a, b) => Math.abs(((a - b) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
