// Les cinq boss de la tournée de livraison (32 à 36). Aucun ne monte sur le plateau : ils roulent à côté, derrière ou devant.
import { ZOMBIES, TEMP, PLAYER, clamp } from './shared.js';
import { alone, thing, THING, knock, daze, say, hold, HELD, standing, clear, aim } from './fight-kit.js';
import { moveOut, damage, PART, laneX, SPOTS, DECK, onBed } from './road.js';
import { LANES } from './drive.js';
import { BED, TRUCK } from './maps.js';
import { TIP } from './tips.js';

const mid = BED.x + BED.w / 2, right = BED.x + BED.w, bottom = BED.y + BED.h, half = BED.w / 2, R = Math.round;
const near = (a, b, d) => Math.hypot(a.x - b.x, a.y - b.y) < d;
const ring = (g, o, size, kind) => g.rings.push([R(o.x), R(o.y), size, kind]);
const jolt = (g, p, part, time) => { if (p.safe > g.time) return; knock(g, p, part); hold(g, p, time, HELD.stun); say(g, 'yo', p); };
// Il rejoint un point sans jamais passer à travers le camion : il en fait le tour par l'arrière.
function drive(z, x, y, speed, dt) {
  const s = Math.sign(x - mid) || 1, wide = TRUCK.w / 2 + 40;
  if ((z.x - mid) * s < wide && y < bottom && Math.abs(x - mid) > half) { y = bottom + 130; if (z.y < bottom + 90) x = z.x; }
  const d = Math.hypot(x - z.x, y - z.y), m = Math.min(d, speed * dt); if (d > 1) moveOut(z, (x - z.x) / d * m, (y - z.y) / d * m, ZOMBIES[z.type].r); return d;
}
// Des zombies montent à bord par l'avant (from : BED.y) ou par l'arrière.
export function gang(g, n, y) { for (let i = 0; i < n; i++) { const o = g.add(i % 3 ? TEMP : 0, { x: BED.x + 40 + (i + 0.5) / n * (BED.w - 80), y }); if (o) { o.out = false; o.cool = 0.8; } } }

// --- Le Livreur pressé lance des colis piégés. En courant dessus, ou d'un dérapage, on les lui renvoie.
export const RUSH = { aside: 62, speed: 330, turn: n => alone(n, 7, 5.5), fuse: n => alone(n, 5, 4.2), fall: 0.7, catch: 40, blast: 105, harm: 17, back: 0.45, part: n => alone(n, 0.09, 0.055), stun: n => alone(n, 2, 3), daze: 3.6, swerve: 520, count: n => Math.min(5, 1 + Math.ceil(n * 0.7)) };
const livreur = {
  open(f, g, b) { b.out = true; f.side = b.x < mid ? -1 : 1; f.clock = 0; f.ride = 0; f.traps = []; f.back = 0; },
  attacks: { toss(g, z) { const f = g.fight, up = standing(g); for (let i = 0, n = RUSH.count(g.team); i < n && up.length; i++) { const p = up[i % up.length], a = g.random() * 6.283, d = 70 + g.random() * 90, at = clear(g, clamp(p.x + Math.cos(a) * d, BED.x + 40, right - 40), clamp(p.y + Math.sin(a) * d, BED.y + 40, bottom - 40), 30); f.traps.push(thing(g, THING.trap, at, { r: RUSH.blast, left: RUSH.fuse(g.team), fall: RUSH.fall, from: { x: z.x, y: z.y }, fly: 0 })); } say(g, 'yp', z); } },
  acts(g, f, z, dt) {
    if ((f.clock += dt) > RUSH.turn(g.team)) { f.clock = 0; f.side *= -1; } f.ride += dt;
    drive(z, mid + f.side * (half + RUSH.aside), 800 + Math.sin(f.ride * 0.9) * 170, RUSH.speed, dt); return undefined;
  },
  step(g, f, b, alive, dt) {
    f.traps = f.traps.filter(q => {
      if (q.c) { // renvoyé : il vole vers le livreur
        q.fly += dt; const k = Math.min(1, q.fly / RUSH.back); q.x = q.from.x + (b.x - q.from.x) * k; q.y = q.from.y + (b.y - q.from.y) * k; q.a = k; if (k < 1) return true;
        g.hit(b, b.max * RUSH.part(g.team), q.by ?? alive[0]); ring(g, b, 90, 2); say(g, 'yr', b); if (++f.back >= RUSH.stun(g.team)) { f.back = 0; daze(g, f, b, RUSH.daze); } return false;
      }
      if (q.fall > 0) { q.fall -= dt; q.a = Math.max(0, q.fall / RUSH.fall); q.k = 1; return true; }
      q.left -= dt; q.a = 0; q.k = q.left / RUSH.fuse(g.team);
      if (g.road.driver && Math.abs(g.road.side) > RUSH.swerve) { q.c = 1; q.by = g.players.get(g.road.driver); q.from = { x: q.x, y: q.y }; return true; } // coup de volant : ils glissent du plateau, jusqu'à lui
      if (alive.some(p => p.alive && near(p, q, RUSH.catch))) { q.c = 1; q.by = alive.find(p => p.alive && near(p, q, RUSH.catch)); q.from = { x: q.x, y: q.y }; return true; }
      if (q.left > 0) return true; ring(g, q, RUSH.blast, 2); for (const p of alive) if (p.alive && near(p, q, RUSH.blast)) g.hurt(p, RUSH.harm, q); return false;
    });
  },
  tip: f => f.traps.some(q => !q.c) ? TIP.trap : TIP.scooter,
  things: (g, f) => f.traps,
};

// --- Le Gendarme zombie pose des herses d'un côté. On les évite d'un coup de volant, ou en faisant pencher le camion.
export const SPIKES = { warn: n => alone(n, 4.6, 4.2), lean: 0.22, hurt: 0.14, held: 1, side: 0.5, engine: 0.12, daze: 4.2, aside: 70, swerve: 210 };
export const leaning = alive => { const up = alive.filter(p => p.alive); return up.length ? up.reduce((s, p) => s + clamp((p.x - mid) / 95, -1, 1), 0) / up.length : 0; };
const gendarme = {
  open(f, g, b) { b.out = true; f.side = b.x < mid ? -1 : 1; f.spikes = null; f.ride = 0; f.lean = 0; },
  attacks: { spikes(g, z) { const f = g.fight; if (f.spikes) return; const { x } = g.road; f.side = Math.abs(x) > 150 ? Math.sign(x) : g.random() < 0.5 ? -1 : 1; f.spikes = { left: SPIKES.warn(g.team), total: SPIKES.warn(g.team), from: x }; say(g, 'yh', z); } },
  acts(g, f, z, dt) { f.ride += dt; drive(z, mid + f.side * (half + SPIKES.aside), f.spikes ? 640 : 740 + Math.sin(f.ride * 0.7) * 170, 300, dt); if (f.spikes) { z.next = Math.max(z.next, 0.9); return true; } return undefined; },
  step(g, f, b, alive, dt) {
    const want = leaning(alive); const q = f.spikes, moved = q ? (g.road.x - q.from) / SPIKES.swerve * SPIKES.lean : 0, lean = clamp(want + moved, -1, 1); f.lean += clamp(lean - f.lean, -dt * 3, dt * 3); if (!q || (q.left -= dt) > 0) return; f.spikes = null;
    if (lean * -f.side > SPIKES.lean) { say(g, 'ye', b); ring(g, b, 130, 2); daze(g, f, b, SPIKES.daze); return; } // évitées : c'est lui qui roule dessus
    const at = { x: mid + f.side * half, y: 760 }; say(g, 'yc', at); ring(g, at, 200, 2); damage(g, f.side > 0 ? PART.right : PART.left, SPIKES.side); damage(g, PART.engine, SPIKES.engine); for (const p of alive) if (p.alive) jolt(g, p, SPIKES.hurt, SPIKES.held);
  },
  tip: f => f.spikes ? TIP.spikes : TIP.gendarme, left: f => f.spikes?.left ?? 0,
  things: (g, f) => f.spikes ? [{ id: 0, kind: THING.spikes, x: mid + f.side * half / 2 - (g.road.x - f.spikes.from), y: 0, r: half / 2, a: f.lean, k: 1 - f.spikes.left / f.spikes.total, c: f.side > 0 ? 1 : 0 }] : [],
};

// --- La Dépanneuse accroche le camion. Tant que le câble tient, c'est lui qui prend les coups.
export const TOW = { last: n => alone(n, 13, 11), cable: 0.075, hands: 0.09, wear: 0.03, r: 78, gang: n => 2 + n, hurt: 0.15, held: 1, daze: 4.5, behind: 70, aside: 165, drag: 0.5, pull: 0.3 };
const depanneuse = {
  open(f, g, b) { b.out = true; f.cable = null; f.ride = 0; f.side = 1; },
  attacks: { hook(g, z) { const f = g.fight; if (f.cable) return; f.cable = { hp: 1, left: TOW.last(g.team) }; f.side = z.x < mid ? -1 : 1; say(g, 'yj', z); } },
  acts(g, f, z, dt) { f.ride += dt; const y = bottom + ZOMBIES[z.type].r + TOW.behind; drive(z, f.cable ? mid + f.side * TOW.aside : mid + Math.sin(f.ride * 0.7) * 190, y + (f.cable ? Math.sin(f.ride * 9) * 5 : 0), 260, dt); return undefined; },
  next: f => f.cable ? ['fan', 2.6] : null,
  step(g, f, b, alive, dt) {
    const c = f.cable; g.road.drag = c ? TOW.drag : 0; if (!c) return;
    for (const p of alive) if (p.alive && near(p, SPOTS[PART.rear], TOW.r)) c.hp -= TOW.hands * dt;
    if (g.road.boost) c.hp -= TOW.pull * dt; // plein gaz : le câble souffre
    damage(g, PART.rear, TOW.wear * dt); c.left -= dt;
    if (c.hp <= 0) { f.cable = null; say(g, 'yx', { x: mid, y: bottom }); ring(g, { x: mid, y: bottom + 30 }, 120, 6); daze(g, f, b, TOW.daze); return; }
    if (c.left > 0) return; f.cable = null; say(g, 'yc', { x: mid, y: bottom }); damage(g, PART.rear, 1); for (const p of alive) if (p.alive) { jolt(g, p, TOW.hurt, TOW.held); p.y = Math.max(p.y, bottom - 90); g.move(p, 0, 0, PLAYER.r); } gang(g, TOW.gang(g.team), bottom - 26);
  },
  soak(f, loss, g, z) { if (!f.cable) return loss; f.cable.hp -= loss / (z.max * TOW.cable); return loss * 0.25; },
  tip: f => f.cable ? TIP.cable : TIP.tow, left: f => f.cable?.left ?? 0,
  things: (g, f, z) => f.cable ? [{ id: 0, kind: THING.cable, x: z.x, y: z.y, r: TOW.r, a: 0, k: Math.max(0, f.cable.hp), c: 0 }] : [],
  close(g) { if (g.road) g.road.drag = 0; },
};

// --- Le Péage approche. Trois cabines, une par voie : on en détruit une et on passe par là. Les pièces ramassées aident.
export const TOLL = { from: 120, to: 252, time: n => alone(n, 19, 16), booth: n => alone(n, 0.075, n < 5 ? 0.1 : 0.075), leak: n => alone(n, 0.65, n < 5 ? 0.6 : 0.8), coin: n => alone(n, 0.45, 0.22), coins: n => alone(n, 3, 2.6), r: 34, engine: 0.45, hurt: 0.15, held: 0.9, gang: n => 2 + n, daze: 5 };
export const laneNow = x => LANES.reduce((b, l, i) => Math.abs(l - x) < Math.abs(LANES[b] - x) ? i : b, 0); // voie où se trouve le camion
const cabin = (f, g) => { const i = laneNow(g.road.x); return f.booths[i] > 0 ? i : -1; };
const round = (f, g) => { f.booths = [1, 1, 1]; f.left = f.total = TOLL.time(g.team); f.fresh = false; };
const peage = {
  open(f, g, b) { b.out = true; b.x = mid - g.road.x; b.y = TOLL.from; f.coins = []; f.coin = 2; round(f, g); },
  acts(g, f, z, dt) { if (f.fresh) { round(f, g); say(g, 'yq', z); } const x = laneX(laneNow(g.road.x), g.road.x); z.x += clamp(x - z.x, -900 * dt, 900 * dt); z.y = TOLL.from + (TOLL.to - TOLL.from) * clamp(1 - f.left / f.total, 0, 1) ** 0.6; return undefined; },
  step(g, f, b, alive, dt) {
    f.coins = f.coins.filter(q => { const p = alive.find(o => o.alive && near(o, q, TOLL.r)); if (!p) return (q.left -= dt) > 0; const i = cabin(f, g); if (i >= 0) f.booths[i] -= TOLL.coin(g.team); say(g, 'ym', p); return false; });
    if (f.daze > 0 || f.fresh) return;
    if ((f.coin -= dt) <= 0) { f.coin = TOLL.coins(g.team); for (let i = 0; i < Math.ceil(g.team / 3) && f.coins.length < 8; i++) f.coins.push(thing(g, THING.coin, clear(g, BED.x + 50 + g.random() * (BED.w - 100), BED.y + 60 + g.random() * (BED.h - 120), 30), { r: TOLL.r, left: 9 })); }
    f.left -= dt * clamp(g.road.speed, 0.45, 1.3); if (f.left > 0) return;
    if (f.booths[laneNow(g.road.x)] <= 0) { f.fresh = true; say(g, 'yg', b); ring(g, b, 240, 2); daze(g, f, b, TOLL.daze); return; }
    f.fresh = true; g.road.speed *= 0.4; say(g, 'yc', { x: mid, y: TRUCK.y }); ring(g, { x: mid, y: TRUCK.y }, 240, 2); damage(g, PART.engine, TOLL.engine); for (const p of alive) if (p.alive) jolt(g, p, TOLL.hurt, TOLL.held); gang(g, TOLL.gang(g.team), BED.y + 26);
  },
  soak(f, loss, g, z, p) { if (f.daze > 0 || f.fresh) return loss; const i = cabin(f, g); if (i >= 0) f.booths[i] -= loss / (z.max * TOLL.booth(g.team)); return loss * TOLL.leak(g.team); },
  tip: f => TIP.toll, left: f => f.fresh ? 0 : f.left,
  things: (g, f, z) => [...f.coins, ...f.fresh ? [] : f.booths.map((v, i) => ({ id: -1 - i, kind: THING.booth, x: laneX(i, g.road.x), y: z.y, r: 40, a: 0, k: Math.max(0, v), c: i }))],
};

// --- Le Convoi exceptionnel percute le camion, puis reste coincé contre lui : on saute sur sa remorque pour frapper son moteur.
export const CONVOY = { gap: 150, cruise: n => alone(n, 6, 5), warn: n => alone(n, 2.6, 2.2), dock: n => alone(n, 12, 10), leave: 2.4, band: 120, hurt: 0.22, held: 0.8, side: 0.38, fall: 0.22, far: 0.4, deck: 1.5, share: 0.28, off: DECK.w + 64, dodge: 190, miss: 0.06, daze: 4 };
export const onDeck = (p, side) => (p.x - mid) * side > half;
const place = (f, z) => { z.x = mid + f.side * (half + CONVOY.off + f.gap); z.y = DECK.y + DECK.h / 2; };
const convoi = {
  open(f, g, b) { b.out = true; f.side = b.x < mid ? -1 : 1; f.mode = 0; f.clock = CONVOY.cruise(g.team); f.gap = CONVOY.gap * 2.4; f.took = 0; place(f, b); },
  // 0 il roule à côté, 1 il prend son élan, 2 il est coincé, 3 il va repartir, 4 il change de côté
  acts(g, f, z, dt) {
    const want = f.mode === 1 ? CONVOY.gap * 1.25 : f.mode === 2 || f.mode === 3 ? 0 : f.mode === 4 ? CONVOY.gap * 3.2 : CONVOY.gap; f.gap += clamp(want - f.gap, -dt * 420, dt * (f.mode === 4 ? 360 : 160)); place(f, z);
    if (f.mode === 1 || f.mode === 4) { z.next = Math.max(z.next, 0.8); return true; } return undefined;
  },
  step(g, f, b, alive, dt) {
    const go = (mode, time) => { f.mode = mode; f.clock = time; }, up = alive.filter(p => p.alive);
    if (f.mode === 2 && f.took > CONVOY.share && f.clock > 0.1) f.clock = 0;
    if (g.road.dock) for (const z of g.zombies) if (z.out && z !== b && z.hp > 0 && (z.x - mid) * f.side > half && Math.abs(z.y - DECK.y - DECK.h / 2) < DECK.h / 2 + 40) { z.y += (z.y > DECK.y + DECK.h / 2 ? 260 : -260) * dt; if (z.hook) z.hook.y = z.y; z.cling = 0; } // la remorque leur barre le passage
    if ((f.clock -= dt) > 0) return;
    if (f.mode === 0) { if (f.daze > 0) return; go(1, CONVOY.warn(g.team)); f.from = g.road.x; say(g, 'yz', b); }
    else if (f.mode === 1 && (g.road.x - f.from) * -f.side > CONVOY.dodge) { // esquivé : il part dans le décor
      go(0, CONVOY.daze + 1); f.gap = CONVOY.gap * 2; place(f, b); say(g, 'yt', b); ring(g, b, 200, 2); g.hit(b, b.max * CONVOY.miss / CONVOY.far, up[0]); daze(g, f, b, CONVOY.daze);
    }
    else if (f.mode === 1) {
      go(2, CONVOY.dock(g.team)); f.took = 0; f.gap = 0; place(f, b); g.road.dock = f.side; const at = { x: mid + f.side * half, y: 800 }; say(g, 'yc', at); ring(g, at, 220, 2); damage(g, f.side > 0 ? PART.right : PART.left, CONVOY.side);
      for (const p of up) if ((p.x - mid) * f.side > half - CONVOY.band) { jolt(g, p, CONVOY.hurt, CONVOY.held); g.move(p, -f.side * 70, 0, PLAYER.r); }
    } else if (f.mode === 2) { go(3, CONVOY.leave); say(g, 'yu', b); }
    else if (f.mode === 3) { undock(g, up, f.side, true); go(4, 1.5); }
    else { f.side *= -1; f.gap = CONVOY.gap * 3.2; place(f, b); go(0, CONVOY.cruise(g.team)); }
  },
  next: f => f.mode === 2 || f.mode === 3 ? ['zones', 3.2] : null, // de si près, ses tirs ne pardonneraient pas
  soak(f, loss, g, z, p) { const out = loss * (g.road.dock && p && onDeck(p, f.side) ? CONVOY.deck : CONVOY.far); if (g.road.dock) f.took += out / z.max; return out; },
  tip: f => [TIP.convoy, TIP.ram, TIP.dock, TIP.back, TIP.convoy][f.mode], left: f => f.mode && f.mode < 4 ? f.clock : 0,
  things: (g, f, z) => [{ id: 0, kind: THING.trailer, x: z.x, y: z.y, r: f.gap, a: 0, k: f.mode === 1 ? 1 - f.clock / CONVOY.warn(g.team) : 0, c: (f.side > 0 ? 10 : 0) + f.mode }],
  close(g) { if (g.road?.dock) undock(g, standing(g), g.road.dock, false); },
};
// La remorque s'écarte : ceux qui y sont encore retombent sur le plateau.
function undock(g, up, side, late) { g.road.dock = 0; for (const p of g.players.values()) if (onDeck(p, side) || !onBed(p.x, p.y)) { p.x = mid + side * (half - 40); if (late && p.alive) jolt(g, p, CONVOY.fall, 0.9); g.move(p, 0, 0, PLAYER.r); } }

export const LIVRAISON = { 32: livreur, 33: gendarme, 34: depanneuse, 35: peage, 36: convoi };

// Où aller pendant ces combats : flèche au pied du joueur, et joueurs simulés. undefined : rien de particulier ici.
export function tripGuide(tip, all, at, mates) {
  // Pour changer de côté, on passe entre les piles de colis.
  const go = (x, y, look) => { const across = (at.x - mid) * (x - mid) < 0 && Math.abs(at.x - x) > 60 || Math.abs(at.x - mid) < 58 && Math.abs(x - mid) > 60, row = at.y < 660 ? 565 : at.y < 940 ? 800 : 1050; return across && (Math.abs(at.y - row) > 26 && at.y > 575 && at.y < 1030) ? { x: at.x, y: row, look } : across ? { x, y: at.y, look } : { x, y, look }; }, d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), first = (q, n = 1) => mates.filter(p => d(p, q) < d(at, q)).length < n;
  if (tip === TIP.trap) { const l = all(THING.trap).filter(q => !q.c && first(q)).sort((a, b) => d(a, at) - d(b, at)); if (l.length) return go(l[0].x, l[0].y, 'go'); const q = all(THING.trap).find(o => !o.c && o.k < 40 && d(o, at) < RUSH.blast + 20); return q ? go(at.x + (at.x - q.x), at.y + (at.y - q.y), 'danger') : null; }
  if (tip === TIP.spikes) { const s = all(THING.spikes)[0]; if (!s) return null; const side = s.c ? -1 : 1; return (at.x - mid) * side > 95 ? { ok: true } : go(mid + side * 130, at.y, 'go'); }
  if (tip === TIP.cable) { const q = SPOTS[PART.rear]; return d(q, at) < TOW.r - 14 ? { ok: true } : first(q, 1 + (mates.length >> 1)) ? go(q.x, q.y, 'team') : null; }
  if (tip === TIP.toll) { const l = all(THING.coin).filter(q => first(q)).sort((a, b) => d(a, at) - d(b, at)); if (l.length) return go(l[0].x, l[0].y, 'go'); return at.y < BED.y + 200 ? null : go(at.x, BED.y + 120, 'hit'); }
  const t = all(THING.trailer)[0]; if (!t) return undefined; const side = t.c >= 10 ? 1 : -1;
  if (tip === TIP.ram) return (at.x - mid) * side < half - CONVOY.band - 10 ? { ok: true } : go(mid - side * 60, at.y, 'danger');
  if (tip === TIP.back) return onDeck(at, side) ? go(mid + side * (half - 60), DECK.y + DECK.h / 2, 'danger') : null;
  if (tip === TIP.dock) return onDeck(at, side) ? { ok: true } : go(Math.abs(at.y - DECK.y - DECK.h / 2) < DECK.h / 2 - 30 ? mid + side * (half + DECK.w - 40) : mid + side * (half - 40), DECK.y + DECK.h / 2, 'go');
  return null;
}
