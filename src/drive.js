// Conduire le camion de la tournée : le volant, la vitesse, le turbo, les dérapages, ce qui arrive sur la route, les bifurcations et les améliorations.
// Le camion ne bouge jamais dans le repère du jeu : c'est la route qui recule (v) et qui glisse de côté (vx). x : place du camion sur la route, 0 au milieu.
import { ZOMBIES, TEMP, BARRIER, FIRST_BOSS, clamp } from './shared.js';
import { BED, TRUCK } from './maps.js';
import { knock } from './fight-kit.js';
import { PART, SCROLL, DANGER, damage, moveOut, pushAt } from './road.js';

const R = Math.round, mid = BED.x + BED.w / 2, half = TRUCK.w / 2, front = TRUCK.y, back = TRUCK.y + TRUCK.h;
export const WHEEL = { x: 1120, y: 508, r: 66, ask: 5, harm: 0.45 }; // la place du conducteur, contre la cabine
export const LANES = [-500, 0, 500], EDGE = 576, RAIL = 672, SEEN = -3150; // voies, bord du goudron, glissière, bout de la route visible
export const PACE = { slow: 0.42, cruise: 1, fast: 1.28, duck: 0.62, turbo: 1.95, gain: 0.75, brake: 1.3, kick: 2.2 };
export const TURN = { side: 470, drift: 1.55, grip: 3.4, tyres: 0.35, bend: 1.75, drag: 0.6 };
export const TURBO = { last: 2.6, more: 0.45, can: 0.4, kill: 0.035, drift: 0.13, jump: 0.25 };
export const HOP = { last: 1.15, high: 2.6, ring: 230, crush: 0.7 };

// Ce qu'on rencontre. w, h : demi-largeur et demi-longueur ; hurt : dégâts au moteur ; slow : vitesse gardée après le choc ; own : sa propre vitesse vers nous.
export const OBJ = { cone: 1, barrel: 2, wreck: 3, car: 4, ramp: 5, oil: 6, can: 7, tools: 8, crate: 9, walker: 10 };
export const BODY = {
  1: { w: 24, h: 24, hurt: 0.015, slow: 0.97 }, 2: { w: 34, h: 34, hurt: 0.07, slow: 0.85, boom: true }, 3: { w: 86, h: 120, hurt: 0.17, slow: 0.45 }, 4: { w: 80, h: 130, hurt: 0.22, slow: 0.4, own: 380 },
  5: { w: 130, h: 110 }, 6: { w: 105, h: 80 }, 7: { w: 70, h: 40, gift: true }, 8: { w: 70, h: 40, gift: true }, 9: { w: 110, h: 60, gift: true }, 10: { w: 18, h: 18, slow: 0.985 },
};
// Les routes. rows : obstacles et leurs chances ; every : écart entre deux rangées ; crowd : chances d'un groupe de zombies à écraser ; gifts : chances de bonus.
export const LAND = { farm: 0, highway: 1, town: 2, tunnel: 3, works: 4 };
const O = OBJ;
export const LANDS = [
  { name: 'Route de campagne', hint: 'Calme, peu de bonus', risk: 1, rows: [[O.cone, 3], [O.barrel, 2], [O.wreck, 1]], every: 1900, fill: 0.55, crowd: 0.45, ramp: 0.14, can: 0.2, tools: 0.12, top: 1 },
  { name: 'Autoroute à contresens', hint: 'Rapide, voitures en face, turbo à gogo', risk: 3, rows: [[O.car, 5], [O.cone, 1]], every: 1750, fill: 0.72, crowd: 0.12, ramp: 0.1, can: 0.45, tools: 0.1, top: 1.16 },
  { name: 'Centre-ville', hint: 'Épaves, foule à écraser, boîtes à outils', risk: 2, rows: [[O.wreck, 4], [O.cone, 2], [O.barrel, 1]], every: 1650, fill: 0.7, crowd: 0.75, ramp: 0.12, can: 0.16, tools: 0.32, top: 0.95 },
  { name: 'Tunnel', hint: 'Dans le noir, mais la vague finit plus tôt', risk: 3, rows: [[O.wreck, 3], [O.barrel, 3], [O.cone, 1]], every: 1700, fill: 0.66, crowd: 0.5, ramp: 0, can: 0.22, tools: 0.14, top: 1, short: 1.5 },
  { name: 'Zone industrielle', hint: 'Huile et barils, une amélioration à la clé', risk: 2, rows: [[O.barrel, 4], [O.oil, 3], [O.wreck, 1]], every: 1600, fill: 0.68, crowd: 0.35, ramp: 0.3, can: 0.18, tools: 0.16, top: 1, gift: true },
];
export const FORK = { first: 26, rest: [46, 16], from: -6200, wide: 60 };
// Les améliorations du camion, de zéro à deux niveaux.
export const KIT = { bumper: 0, cannon: 1, armour: 2, turbo: 3, tyres: 4 };
export const KITS = [
  ['Pare-buffle', 'Les chocs abîment moins le moteur'], ['Lance-étiquettes sur le toit', 'Il tire tout seul sur la route'], ['Remorque blindée', 'Les côtés résistent mieux'],
  ['Gros turbo', 'Il dure plus longtemps'], ['Pneus neufs', "Le camion tourne mieux, l'huile ne fait plus rien"],
];
export const TOP = 2;
const CANNON = { every: [0, 0.95, 0.5], reach: 560, base: 16, wave: 3.4, x: mid, y: 400 };

export const openDrive = () => ({ driver: 0, x: 0, vx: 0, side: 0, v: SCROLL, gauge: 0.4, boost: false, drift: false, slip: 0, air: 0, hop: 0, scrape: 0, ram: 0, thud: 0, things: [], ids: 1, row: 1500, land: 0, fork: null, nextFork: FORK.first, ups: KITS.map(() => 0), due: 0, boss: false, cannon: 1, ask: null });
export const liftOf = s => s.air > 0 ? Math.sin(Math.PI * (1 - s.air / HOP.last)) : 0;

// --- Le volant ---------------------------------------------------------------
export const nearWheel = p => Math.hypot(p.x - WHEEL.x, p.y - WHEEL.y) < WHEEL.r;
export function sit(g, p) { const s = g.road; s.driver = p.id; s.ask = null; p.wheel = { x: 0, y: 0, turbo: false, wait: true }; p.mx = p.my = 0; g.fx.push(['dw', R(WHEEL.x), R(WHEEL.y)]); }
export function leave(g) { const s = g.road, p = g.players.get(s.driver); s.driver = 0; s.boost = false; if (p) p.wheel = null; }
// Touches d'un joueur sur cette carte. turbo : Espace ; swap : E. Renvoie true s'il conduit.
export function steering(g, p, x, y, turbo, swap) {
  const s = g.road, tap = turbo && !p.tapped, turn = swap && !p.swapped; p.tapped = turbo; p.swapped = swap;
  if (p.alive && (turn || tap && s.driver !== p.id)) {
    if (s.driver === p.id) { leave(g); return false; }
    if (nearWheel(p) && !(p.held > g.time)) { if (!s.driver) sit(g, p); else if (s.ask?.id !== p.id) s.ask = { id: p.id, left: WHEEL.ask }; }
  }
  if (s.driver !== p.id) return false;
  if (p.wheel.wait && !turbo) p.wheel.wait = false;
  Object.assign(p.wheel, { x: Math.abs(x) > 0.2 ? Math.sign(x) : 0, y: Math.abs(y) > 0.2 ? Math.sign(y) : 0, turbo: turbo && !p.wheel.wait }); p.mx = p.my = 0; return true;
}

// --- Un pilote automatique : le canard de Bruno, sans talent, et les joueurs simulés. Renvoie où braquer, de −1 à 1.
export function pilot(s, d, { ahead = 2.4, greedy = 1 } = {}) {
  let best = null, low = Infinity; const v = Math.max(200, s.v);
  for (let x = -540; x <= 540; x += 60) {
    let cost = Math.abs(x - s.x) * 0.0016 + Math.abs(x) * 0.0006;
    for (const o of s.things) {
      const b = BODY[o.kind], t = (front - o.y - b.h) / (v + (b.own ?? 0)); if (o.y - b.h > back || t > ahead) continue;
      const gap = Math.abs(o.x - x) - half - b.w; if (b.gift || o.kind === OBJ.ramp || o.kind === OBJ.walker) { if (gap < -20 && t > Math.abs(x - s.x) / 420) cost -= (o.kind === OBJ.walker ? 0.12 : 0.9) * greedy; continue; }
      if (o.kind === OBJ.cone) { if (gap < 0) cost += 0.2; continue; }
      if (gap < 30) cost += (gap < 0 ? 3 : 1.2) * (o.kind === OBJ.oil ? 0.5 : 1) / (0.4 + Math.max(0, t)) + 1;
      const lo = Math.min(x, s.x) - half - b.w, hi = Math.max(x, s.x) + half + b.w; if (o.x > lo && o.x < hi && t < 0.35) cost += 3; // ne pas se rabattre dessus
    }
    if (d?.kind === DANGER.bridge && d.t < 0.2) cost += Math.abs(x - LANES[d.arg]) * 0.02;
    if (d?.kind === DANGER.block && d.z?.hp > 0) cost += Math.max(0, 410 - Math.abs(x - d.x)) * 0.012;
    if (cost < low) { low = cost; best = x; }
  }
  return clamp((best - s.x) / 70, -1, 1);
}

// --- À chaque instant ---------------------------------------------------------
export function stepDrive(g, s, alive, dt) {
  let p = g.players.get(s.driver); if (s.driver && !p?.alive) { leave(g); p = null; } if (!s.driver) p = null;
  if (s.ask && ((s.ask.left -= dt) <= 0 || !g.players.get(s.ask.id)?.alive)) s.ask = null;
  if (s.ask && !s.driver) { const q = g.players.get(s.ask.id); if (nearWheel(q)) { sit(g, q); p = q; } else s.ask = null; }
  if (p) { p.x = WHEEL.x; p.y = WHEEL.y; }
  const w = p?.wheel ?? { x: 0, y: 0, turbo: false }, d = s.danger, land = LANDS[s.land], flying = s.air > 0, tyres = s.ups[KIT.tyres];
  speeds(s, w, p, d, land, flying, dt);
  // De côté : on braque, on dérape, on glisse, et le virage pousse vers l'extérieur.
  const ix = p ? w.x : s.stop ? 0 : pilot(s, d, { ahead: 1.5, greedy: 0 }) * 0.6;
  s.drift = !!p && !flying && w.x !== 0 && w.y > 0 && s.speed > 0.6; s.slip = Math.max(0, s.slip - dt);
  if (!flying) {
    const want = ix * TURN.side * (1 + TURN.tyres * 0.5 * tyres) * Math.min(1, 0.25 + 0.75 * s.speed) * (s.drift ? TURN.drift : 1) * (s.dock ? 0.4 : 1) * (s.stop ? s.speed : 1), grip = s.slip > 0 ? 0.35 : TURN.grip * (1 + TURN.tyres * tyres) * (s.drift ? 1.3 : 1);
    s.vx += (want - s.vx) * (1 - Math.exp(-grip * dt));
  }
  if (s.drift && Math.abs(s.vx) > 380) s.gauge = Math.min(1, s.gauge + TURBO.drift * dt);
  const push = d?.kind === DANGER.bend ? pushAt(d.arg, d.t) * TURN.bend * s.speed : 0; let side = s.vx + push; s.x += side * dt;
  s.scrape = Math.max(0, s.scrape - dt); if (Math.abs(s.x) > RAIL) side = rail(g, s, Math.sign(s.x), side);
  s.side = side; s.v = s.speed * SCROLL;
  if (flying && (s.air -= dt) <= 0) land0(g, s); s.hop = liftOf(s);
  crowd(g, s, p ?? alive[0], side, dt); traffic(g, s, p ?? alive[0], alive, dt); plan(g, s, dt); cannon(g, s, p ?? alive[0], dt);
}

function speeds(s, w, p, d, land, flying, dt) {
  const big = s.ups[KIT.turbo]; s.boost = !!p && w.turbo && !s.stop && s.gauge > (s.boost ? 0 : 0.08);
  if (s.boost) s.gauge = Math.max(0, s.gauge - dt / (TURBO.last * (1 + TURBO.more * big)));
  let want = !p ? PACE.duck : s.boost ? PACE.turbo + 0.1 * big : (w.y < 0 ? PACE.fast : w.y > 0 ? PACE.slow : PACE.cruise) * land.top;
  if (Math.abs(s.x) > EDGE) want = Math.min(want, 0.8); want = s.stop ? 0 : want * (1 - s.drag * (s.boost ? 0.3 : 1));
  if (!flying) s.speed += clamp(want - s.speed, -dt * PACE.brake, dt * (s.boost ? PACE.kick : PACE.gain));
}
// La glissière : elle rebondit, abîme le côté, et racle les zombies accrochés.
function rail(g, s, way, side) {
  s.x = way * RAIL; const hard = Math.abs(side); s.vx = -way * Math.min(260, hard * 0.45);
  if (s.scrape > 0) return s.vx; s.scrape = 0.7; damage(g, way > 0 ? PART.right : PART.left, 0.05 + hard / 6000); g.fx.push(['dr', R(mid + way * half), 760]);
  for (const z of g.zombies) if (z.out && !ZOMBIES[z.type].boss && z.hp > 0 && (z.x - mid) * way > half - 10 && (z.x - mid) * way < half + 120 && z.y > front - 60 && z.y < back + 40) squash(g, s, z, null, 1);
  return s.vx;
}
function land0(g, s) {
  s.air = 0; g.fx.push(['dl', mid, 760]); g.rings.push([mid, 780, HOP.ring + 170, 2]); s.gauge = Math.min(1, s.gauge + TURBO.jump);
  for (const z of g.zombies) if (z.out && !ZOMBIES[z.type].boss && z.type !== BARRIER && z.hp > 0 && Math.abs(z.x - mid) < half + HOP.ring && z.y > front - 160 && z.y < back + HOP.ring) squash(g, s, z, null, HOP.crush);
}
// part : morceau de vie arraché. Ce sont des coups du camion : ils comptent pour qui conduit.
function squash(g, s, z, p, part) {
  const by = p ?? g.players.get(s.driver) ?? [...g.players.values()].find(q => q.alive); if (!by) return; const was = z.hp; z.hp -= z.max * part; z.cling = 0; z.stun = Math.max(z.stun ?? 0, g.time + 0.5);
  if (z.hp > 0) { z.hp = Math.max(1, z.hp); return; } g.fall(z, by); by.stats.damage = (by.stats.damage ?? 0) + was; s.gauge = Math.min(1, s.gauge + TURBO.kill); g.fx.push(['dh', R(z.x), R(z.y), z.type]);
}

// Les zombies qui courent sur la route glissent avec elle. Un coup de volant les percute, et secoue ceux qui s'accrochent.
function crowd(g, s, p, side, dt) {
  s.ram = Math.max(0, s.ram - dt); const back0 = (s.speed - 1) * SCROLL * 0.26;
  for (const z of g.zombies) {
    if (!z.out || z.hp <= 0 || z.type === BARRIER) continue; const t = ZOMBIES[z.type], r = t.r, off = z.x - mid, way = Math.sign(side), along = z.y > front - 30 && z.y < back + 30;
    if (t.boss) {
      const n = z.type - FIRST_BOSS; if (n !== 32 && n !== 33 && n !== 26) continue; moveOut(z, -side * 0.75 * dt, 0, r);
      if (s.ram <= 0 && along && off * way > 0 && Math.abs(z.x - mid) < half + r + 16 && Math.abs(side) > 300) { s.ram = 3.2; g.hit(z, z.max * (g.team === 1 ? 0.05 : 0.035), p); g.fx.push(['dB', R(z.x), R(z.y)]); g.rings.push([R(z.x), R(z.y), 130, 2]); moveOut(z, way * 170, 0, r); s.vx *= 0.3; }
      continue;
    }
    const hit = along && off * way > 0 && Math.abs(off) < half + r + 12 && Math.abs(side) > 330 && !(z.ram > g.time);
    if (hit) { z.ram = g.time + 0.7; squash(g, s, z, p, clamp(Math.abs(side) / 900, 0.35, 0.8) * (t.hp > 120 ? 0.5 : 1)); continue; }
    if (z.cling > 0 && !s.drift) continue; if (z.cling > 0) { z.cling = 0; z.stun = Math.max(z.stun ?? 0, g.time + 0.35); }
    moveOut(z, -side * 0.55 * dt, z.y > front ? back0 * dt : 0, r); z.x = clamp(z.x, r, 2400 - r); z.y = Math.min(z.y, 1570);
  }
}

// --- Ce qui arrive sur la route -------------------------------------------------
export const drop = (s, kind, x, y = SEEN, n = 0) => { if (s.things.length < 44) s.things.push({ id: s.ids = s.ids % 30000 + 1, kind, x: R(x), y, n }); };
function traffic(g, s, p, alive, dt) {
  const flying = s.air > 0;
  s.things = s.things.filter(o => {
    const b = BODY[o.kind], was = o.y; o.y += (s.v + (b.own ?? 0)) * dt; if (o.y > 1900) return false;
    const wide = half + b.w * (b.gift ? 1.25 : 0.9), gap = Math.abs(o.x - s.x); if (gap > wide || o.y + b.h < front || o.y - b.h > back) return true;
    const nose = was + b.h <= front + 90, x = mid + o.x - s.x;
    if (b.gift) { gift(g, s, o, x); return false; }
    if (flying) return true;
    if (o.kind === OBJ.ramp) { if (nose && !o.used && s.speed > 0.35) { o.used = true; s.air = HOP.last; g.fx.push(['dj', mid, front + 40]); } return true; }
    if (o.kind === OBJ.oil) { if (!o.used) { o.used = true; if (!s.ups[KIT.tyres]) { s.slip = 1.25; s.vx = (s.vx || (g.random() - 0.5) * 300) * 1.35; g.fx.push(['ds', R(x), front + 40]); } } return true; }
    if (o.kind === OBJ.walker) { const z = g.add(o.n, { x: clamp(x, 40, 2360), y: front - 24 }); if (z) { z.out = true; squash(g, s, z, p, 1); } s.speed *= s.ups[KIT.bumper] ? 1 : b.slow; return false; }
    const soft = (nose ? 1 : 0.6) * (1 - 0.35 * s.ups[KIT.bumper]) * (s.boost ? 0.6 : 1) * (s.driver ? 1 : 0.5) * clamp(0.4 + 0.6 * s.speed, 0.4, 1.5) * (g.team === 1 ? 0.8 : 1);
    if (nose) damage(g, PART.engine, b.hurt * soft); else damage(g, o.x > s.x ? PART.right : PART.left, b.hurt * soft);
    if (b.boom) { g.rings.push([R(x), R(clamp(o.y, front, back)), 150, 2]); for (const z of g.zombies) if (z.out && !ZOMBIES[z.type].boss && z.type !== BARRIER && z.hp > 0 && Math.hypot(z.x - x, z.y - o.y) < 170) squash(g, s, z, p, 0.8); }
    s.speed *= s.boost ? Math.sqrt(b.slow) : b.slow; if (!nose) s.vx = -Math.sign(o.x - s.x) * 160; g.fx.push(['dc', R(x), R(clamp(o.y, front - 20, back)), o.kind]);
    if (b.hurt > 0.1) for (const q of alive) if (q.alive && q.id !== s.driver && !(q.safe > g.time)) knock(g, q, 0.03);
    return false;
  });
}
function gift(g, s, o, x) {
  if (o.kind === OBJ.can) s.gauge = Math.min(1, s.gauge + TURBO.can);
  if (o.kind === OBJ.tools) for (const [i, q] of s.parts.entries()) { q.hp = Math.min(1, q.hp + 0.4); if (q.open && q.hp >= 0.5) { q.open = false; g.fx.push(['yf', i]); } }
  if (o.kind === OBJ.crate) { s.ups[o.n] = Math.min(TOP, s.ups[o.n] + 1); s.due = Math.max(0, s.due - 1); for (const q of s.things) if (q.kind === OBJ.crate && q !== o) q.y = 1e5; }
  g.fx.push(['dg', R(x), front - 10, o.kind, o.n]);
}

// Ce que la route prépare : les bifurcations, les caisses d'améliorations, puis des rangées qui laissent toujours une voie libre.
export const canGain = s => s.ups.map((v, i) => [v, i]).filter(q => q[0] < TOP).map(q => q[1]);
function crates(g, s) {
  const l = canGain(s); if (!l.length) { s.due = 0; return; } const a = l.splice((g.random() * l.length) | 0, 1)[0], b = l.length ? l[(g.random() * l.length) | 0] : a;
  drop(s, OBJ.crate, -330, SEEN, a); drop(s, OBJ.crate, 330, SEEN, b);
}
function plan(g, s, dt) {
  const boss = !!g.boss || g.bossDue >= 0; if (s.boss && !g.boss) s.due++; s.boss = !!g.boss; // chaque boss battu : une amélioration
  if (s.fork) return fork(g, s, dt);
  if (!boss && !s.stop && !s.danger && (s.nextFork -= dt) <= 0 && s.due < 1) { const l = LANDS.map((_, i) => i).filter(i => i !== s.land), pick = () => l.splice((g.random() * l.length) | 0, 1)[0]; s.fork = { y: FORK.from, a: pick(), b: pick() }; s.things = s.things.filter(o => o.y > SEEN + 900); return; }
  if ((s.row -= s.v * dt) > 0) return; const q = LANDS[s.land]; s.row = q.every * (0.85 + g.random() * 0.4) * (boss ? 1.7 : 1) * (g.team === 1 ? 1.2 : 1);
  if (s.danger && s.danger.kind !== DANGER.bend) return; // le pont et le barrage suffisent
  if (s.due > 0 && !boss) { if (!s.things.some(o => o.kind === OBJ.crate)) crates(g, s); return; }
  const free = (g.random() * 3) | 0, u = g.random; let at = 0;
  const cast = () => { let k = u() * q.rows.reduce((n, r) => n + r[1], 0); for (const [kind, n] of q.rows) if ((k -= n) <= 0) return kind; return q.rows[0][0]; };
  for (let i = 0; i < 3; i++) {
    if (i === free || u() > q.fill) continue; const kind = cast(), x = LANES[i] + (u() - 0.5) * 110, y = SEEN - at; at += u() * 260;
    if (kind === OBJ.cone) for (let j = -1; j < 2; j++) drop(s, kind, x + j * 80, y + j * 34, j + 1); else if (kind === OBJ.barrel) for (let j = 0; j < 2; j++) drop(s, kind, x + (j - 0.5) * 100, y - j * 60, j); else drop(s, kind, x, y, (u() * 4) | 0);
  }
  if (u() < q.crowd) for (let i = 0, n = 3 + ((u() * 4) | 0), x = LANES[free]; i < n; i++) drop(s, OBJ.walker, x + (u() - 0.5) * 330, SEEN - 240 - u() * 320, u() < 0.7 ? 0 : TEMP);
  const k = u(), x = LANES[free] + (u() - 0.5) * 160; if (k < q.ramp && !boss) drop(s, OBJ.ramp, x, SEEN - 60); else if (k < q.ramp + q.can) drop(s, OBJ.can, x); else if (k < q.ramp + q.can + q.tools) drop(s, OBJ.tools, x);
}
function fork(g, s, dt) {
  const f = s.fork; f.y += s.v * dt; if (f.y < front) return;
  if (Math.abs(s.x) < half + FORK.wide - 60) { damage(g, PART.engine, 0.06); g.fx.push(['dc', mid - R(s.x), front, OBJ.barrel]); s.vx = (s.x < 0 ? -1 : 1) * 420; } // trop tard pour choisir : on mord sur l'îlot
  s.land = s.x < 0 ? f.a : f.b; s.fork = null; s.nextFork = FORK.rest[0] + g.random() * FORK.rest[1]; s.row = 900; if (LANDS[s.land].gift && canGain(s).length) s.due++;
  g.fx.push(['dv', mid, 560, s.land]);
}

function cannon(g, s, p, dt) {
  const n = s.ups[KIT.cannon]; if (!n || !p || (s.cannon -= dt) > 0) return; let best = null, far = CANNON.reach;
  for (const z of g.zombies) if (z.out && z.hp > 0 && !(z.down > g.time)) { const l = Math.hypot(z.x - CANNON.x, z.y - 720) - (z === s.danger?.z ? 400 : 0); if (l < far) { far = l; best = z; } }
  s.cannon = best ? CANNON.every[n] : 0.2; if (!best) return; g.hit(best, CANNON.base + CANNON.wave * g.wave, p); g.fx.push(['dt', R(best.x), R(best.y)]);
}
// Plus on roule vite, plus vite on arrive : la vague suit l'allure.
export const hurry = s => s.stop ? 0 : clamp(0.5 + 0.5 * s.speed, 0.45, 1.5) * (LANDS[s.land].short ?? 1);

// [conducteur, place sur la route, glissement, turbo en %, 1 turbo + 2 dérapage + 4 huile + 8 glissière, hauteur en %, route, améliorations, qui demande le volant], [ce qui arrive…], bifurcation ou 0
export const driveView = s => [
  [s.driver, R(s.x * 10) / 10, R(s.side ?? 0), R(s.gauge * 100), (s.boost ? 1 : 0) | (s.drift ? 2 : 0) | (s.slip > 0 ? 4 : 0) | (s.scrape > 0 ? 8 : 0), R(s.hop * 100), s.land, s.ups, s.ask?.id ?? 0],
  s.things.map(o => [o.id, o.kind, o.x, R(o.y), o.n]), s.fork ? [R(s.fork.y), s.fork.a, s.fork.b] : 0,
];
