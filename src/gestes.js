// Les gestes communs aux armes : lancer, poser, balayer, repousser, geler, brûler… Une arme les combine à sa façon (weapons.js, armes/).
import { WORLD, ZOMBIES, clamp } from './shared.js';
import { FOOT, SIDE, BASE, settle, under } from './tour.js';
import { TRUCK, BED } from './maps.js';
import { onBed } from './road.js';
import { UP, isUltimate } from './upgrades.js';
import { nearest } from './sim.js';
import { ROLE, GIFT } from './styles.js';

export const TAU = Math.PI * 2;
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
export const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)); // de a vers b, par le plus court
export const foes = g => g.zombies.filter(z => z.hp > 0 && !z.hack);
export const near = (g, o, r) => g.zombies.filter(z => z.hp > 0 && !z.hack && dist(z, o) < r + ZOMBIES[z.type].r * 0.5);
export const boss = z => !!ZOMBIES[z.type].boss;
const r1 = Math.round;

// --- États d'un zombie -------------------------------------------------------
export const slow = (g, z, s) => { z.slow = Math.max(z.slow ?? 0, g.time + s); };
export const stun = (g, z, s) => { if (boss(z)) return slow(g, z, s); z.stun = Math.max(z.stun ?? 0, g.time + s); };
// Fragile : il prend k fois plus de dégâts pendant s secondes.
export const frail = (g, z, k, s) => { if (!(z.frail?.until > g.time) || z.frail.k <= k) z.frail = { k, until: g.time + s }; };
export const frailty = (g, z) => (z.frail?.until > g.time ? z.frail.k : 1) * (z.frost > g.time ? 1.5 : 1);
// Brûlure : dps points par seconde. Une brûlure plus forte remplace la précédente.
export const burn = (g, z, p, dps, s) => { const b = z.burn; if (b && b.until > g.time && b.dps > dps) { b.until = Math.max(b.until, g.time + s); return; } z.burn = { p, dps, until: g.time + s, tick: b?.tick ?? 0.25 }; };
// Froid : il ralentit, et à 1 le zombie gèle sur place pendant s secondes. Un boss ne gèle pas, il ralentit.
export function chill(g, z, k, s = 2) {
  slow(g, z, 1.2); if (boss(z) || z.frost > g.time) return false;
  z.cold = (z.coldAt > g.time ? z.cold : 0) + k / (ZOMBIES[z.type].heavy ? 2 : 1); z.coldAt = g.time + 3;
  if (z.cold < 1) return false;
  z.cold = 0; z.stun = z.frost = Math.max(z.stun ?? 0, g.time + s); return true;
}
export const frozen = (g, z) => z.frost > g.time;
// Recul de k points, dans la direction a. Les boss ne bougent pas. Sur le camion, un zombie poussé contre la ridelle passe par-dessus bord.
export function push(g, z, a, k) {
  const t = ZOMBIES[z.type]; if (t.boss || z.held) return false;
  const m = t.heavy ? k * 0.4 : k, x = z.x, y = z.y; g.move(z, Math.cos(a) * m, Math.sin(a) * m, t.r);
  if (g.road && !z.out && m > 12 && Math.hypot(z.x - x, z.y - y) < m * 0.6) return overboard(g, z, a);
  return false;
}
export function overboard(g, z, a) {
  if (boss(z) || z.out) return false; const u = Math.cos(a), v = Math.sin(a), r = ZOMBIES[z.type].r;
  const mid = BED.x + BED.w / 2; z.out = true; z.hook = null; z.cling = 0;
  if (v > Math.abs(u)) { z.x = clamp(z.x, BED.x, BED.x + BED.w); z.y = TRUCK.y + TRUCK.h + r + 40; } else z.x = (u || z.x - mid) < 0 ? TRUCK.x - r - 45 : TRUCK.x + TRUCK.w + r + 45;
  z.stun = Math.max(z.stun ?? 0, g.time + 1); return true;
}
// Attire vers un point, sans le dépasser.
export function pull(g, z, to, k) { const m = dist(z, to); if (boss(z) || m < 6) return; g.move(z, (to.x - z.x) / m * Math.min(m, k), (to.y - z.y) / m * Math.min(m, k), ZOMBIES[z.type].r); }

// À chaque image : brûlures en cours.
export function stepStates(g, dt) {
  for (const z of g.zombies) {
    // Fusée de détresse au maximum : le feu passe aux voisins quand le zombie tombe.
    if (z.torch && z.hp <= 0) { const q = z.torch; z.torch = null; if (z.burn) for (const o of near(g, z, 95)) { burn(g, o, q.p, q.dps, 3); if (q.left > 1 && !o.torch) o.torch = { ...q, left: q.left - 1 }; } }
    const b = z.burn; if (!b) continue; if (b.until <= g.time || z.hp <= 0) { z.burn = null; continue; }
    if ((b.tick -= dt) > 0) continue; b.tick += 0.5; g.hit(z, b.dps * 0.5, b.p);
  }
}

// --- Choisir une cible -------------------------------------------------------
// Centre du groupe le plus dense autour d'un joueur.
export function crowd(g, p, range, r) {
  const list = near(g, p, range); let best = null, most = 0;
  for (let i = 0; i < Math.min(12, list.length); i++) { const z = list[(g.random() * list.length) | 0], n = near(g, z, r).length; if (n > most) { most = n; best = z; } }
  return best;
}
// Zombies touchés par une ligne partant de o, de demi-largeur w.
export const along = (g, o, a, len, w = 4) => foes(g).filter(z => {
  const t = (z.x - o.x) * Math.cos(a) + (z.y - o.y) * Math.sin(a), off = (z.y - o.y) * Math.cos(a) - (z.x - o.x) * Math.sin(a);
  return t > 0 && t < len + ZOMBIES[z.type].r && Math.abs(off) < ZOMBIES[z.type].r + w;
});
// Zombies dans un cône de demi-angle half.
export const within = (g, o, a, r, half) => near(g, o, r).filter(z => dist(z, o) < 30 || Math.abs(turn(a, angle(o, z))) < half);

// --- Tirs --------------------------------------------------------------------
// Un tir. kind : dessin (LOOK). Options : pierce, bounce (rebonds), home (radians par seconde), grow, size, hit(z, b), end(b), fall (il tombe, dans la tour), lob.
export function shot(g, p, a, o) { const b = { id: g.nextId++, owner: p, x: p.x, y: p.y, a, hits: new Set(), pierce: 1, speed: 500, life: 1, dmg: 10, kind: 0, ...o }; g.bullets.push(b); return b; }
export function volley(g, p, a, n, spread, o) { for (let i = 0; i < n; i++) shot(g, p, a + (i - (n - 1) / 2) * spread, o); }
// Lancer en cloche vers un point : rien n'est touché en vol, land(x, y) à l'arrivée. Dans la tour, vue de côté, c'est une vraie parabole.
export function lob(g, p, to, time, o) {
  const b = shot(g, p, angle(p, to), { ...o, life: time + 1 });
  if (g.tw) { b.vx = (to.x - p.x) / time; b.vy = (to.y - p.y) / time - ARC * time / 2; b.fall = ARC; } else b.lob = { x: p.x, y: p.y, to: { x: to.x, y: to.y }, t: 0, time };
  return b;
}
const ARC = 1100;
// Avance un tir particulier. Renvoie false s'il s'arrête, true s'il ne touche personne à cette image, undefined pour laisser jouer la règle commune.
export function steer(g, b, dt) {
  if (b.lob) {
    const q = b.lob, k = Math.min(1, (q.t += dt) / q.time); if (g.road && !onBed(q.to.x, q.to.y)) drift(g, q.to, dt);
    b.x = q.x + (q.to.x - q.x) * k; b.y = q.y + (q.to.y - q.y) * k; b.size = Math.round(Math.sin(k * Math.PI) * 100);
    if (k < 1) return true; b.land(b.x, b.y); return false;
  }
  if (b.home) { if (!(b.goal?.hp > 0)) b.goal = nearest(b, foes(g).filter(z => !b.hits.has(z.id)), b.seek ?? 520); if (b.goal) b.a += clamp(turn(b.a, angle(b, b.goal)), -b.home * dt, b.home * dt); }
  if (b.fall) {
    b.vy += b.fall * dt; b.a = Math.atan2(b.vy, b.vx); b.speed = Math.hypot(b.vx, b.vy);
    const floor = b.vy > 0 && under(g.tw.S, b.x, b.y, 8), y = b.y + b.vy * dt, out = b.x < SIDE.l + 12 || b.x > SIDE.r - 12;
    if (out) { b.x = clamp(b.x, SIDE.l + 12, SIDE.r - 12); b.vx *= -1; b.hits.clear(); }
    if (floor && floor.y <= y + 8 || y > BASE) {
      const at = Math.min(floor?.y ?? BASE, BASE) - 8; b.y = at;
      if (b.land) { b.land(b.x, at - FOOT + 8); return false; }
      if (b.roll) { b.vy = 0; b.y = at - 0.5; } else { if (--b.bounce < 0) { b.end?.(b); return false; } b.vy *= -0.82; b.hits.clear(); b.knock?.(b); }
    }
    b.a = Math.atan2(b.vy, b.vx); b.speed = Math.hypot(b.vx, b.vy);
    if (b.land && foes(g).some(z => dist(z, b) < ZOMBIES[z.type].r + 14)) { b.land(b.x, b.y); return false; }
  }
}
// Rebond contre un mur ou un meuble. Renvoie false quand il n'en reste plus.
export function ricochet(g, b) {
  const m = 10, solid = (x, y) => x < m || y < m || x > WORLD.w - m || y > WORLD.h - m || g.tw && (x < SIDE.l + m || x > SIDE.r - m) || g.obstacles.some(f => x > f.x - m && x < f.x + f.w + m && y > f.y - m && y < f.y + f.h + m) || Math.hypot(x - g.obstacles.disc?.x, y - g.obstacles.disc?.y) > g.obstacles.disc?.r - m;
  if (!solid(b.x, b.y)) { b.px = b.x; b.py = b.y; return true; }
  if (b.px === undefined) return true; // lancé depuis un meuble : il en sort d'abord
  if (b.bounce-- <= 0) return false;
  let c = Math.cos(b.a) * (solid(b.x, b.py) ? -1 : 1), s = Math.sin(b.a) * (solid(b.px, b.y) ? -1 : 1); if (c === Math.cos(b.a) && s === Math.sin(b.a)) { c = -c; s = -s; }
  b.a = Math.atan2(s, c); b.x = b.px; b.y = b.py; b.hits.clear(); b.knock?.(b); return true;
}

// --- Ce qui reste en jeu -----------------------------------------------------
// Sur la tournée, ce qui touche la route recule avec elle.
export function drift(g, o, dt) { if (!g.road || onBed(o.x, o.y)) return; o.y += (g.road.v ?? 0) * dt; o.x -= (g.road.side ?? 0) * dt; }
// Un objet posé. run(d, dt) est appelé à chaque image, done(d) à la fin. free : il ne suit pas la route.
export function put(g, p, kind, o) {
  const d = { id: g.nextId++, kind, owner: p, x: p.x, y: p.y, a: 0, life: 5, tick: 0, ...o };
  if (g.tw && !d.air) { d.x = clamp(d.x, SIDE.l + 20, SIDE.r - 20); d.y = settle(g.tw.S, d.x, d.y); }
  g.devices.push(d); return d;
}
export const every = (d, dt, gap) => (d.tick -= dt) <= 0 && ((d.tick += gap), true);
export const count = (g, p, kind) => g.devices.reduce((n, d) => n + (d.owner === p && d.kind === kind && d.life > 0 ? 1 : 0), 0);
// Compagnon : il vole ou court vers le groupe le plus proche de son maître et agit (act) une fois sur place.
export function companion(g, d, dt, { speed = 330, range = 480, gap, act, touch = 30 }) {
  const p = d.owner; if (!p.alive || !g.players.has(p.id)) { d.life = 0; return; }
  if (!d.goal || d.goal.hp <= 0 || dist(d.goal, p) > range) d.goal = crowd(g, p, range - 30, 70);
  const to = d.goal ?? { x: p.x + 40, y: p.y - 40 }, m = dist(d, to), v = Math.min(m, speed * dt);
  if (m > 1) { d.x += (to.x - d.x) / m * v; d.y += (to.y - d.y) / m * v; if (v > 0.5) d.a = angle(d, to); }
  d.tick -= dt; if (d.tick > 0 || !d.goal || m > touch) return; d.tick = gap; const z = d.goal; d.goal = null; act(z);
}
// Largeur des zones : bonus Rouleau XXL compris ; au maximum, une sur dix est deux fois plus grande.
export const wide = p => 1 + 0.1 * p.up[UP.xxl];
export const sized = (g, p, r) => r1(r * wide(p) * (isUltimate(p, 'xxl') && g.random() < 0.1 ? 2 : 1));
export const lasting = p => (1 + 0.15 * p.up[UP.battery]) * (p.role === ROLE.trapper ? GIFT.last : 1); // Batterie longue durée
export const mend = (g, p, hp) => { if (!p.alive || p.hp >= p.maxHp) return; const n = Math.min(hp, p.maxHp - p.hp); p.hp += n; p.mended = (p.mended ?? 0) + n; if (p.mended >= 10) { g.fx.push(['h', r1(p.x), r1(p.y), r1(p.mended)]); p.mended = 0; } };
