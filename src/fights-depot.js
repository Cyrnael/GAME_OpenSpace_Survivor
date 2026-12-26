// Les combats de l'entrepôt : le Cariste fou, la Préparatrice de l'enfer, l'Inventaire, la Sécurité et le Quai numéro 13.
// Chaque combat : open (mise en place), attacks (coups spéciaux), acts (avant de marcher : true s'il ne marche pas tout seul),
// soak (dégâts reçus), step (à chaque pas), tip et left (consigne et compte à rebours), mood (posture), things et duty (à dessiner).
import { PLAYER, ZOMBIES, GUARD, PALLET, clamp } from './shared.js';
import { alone, gap, count, spread, standing, middle, near, clear, around, THING, thing, DUTY, HELD, hold, rush, daze, lane, shove, knock, shoot, say, aim, turnTo } from './fight-kit.js';
import { openRack } from './gags.js';
import { TIP } from './tips.js';

const boxes = (g, z, n, far, dmg) => { for (let i = 0; i < n; i++) { const a = spread(n, i, g.random()), d = 50 + g.random() * far; g.zones.push({ id: g.nextId++, x: z.x + Math.cos(a) * d, y: z.y + Math.sin(a) * d, r: 62, left: 0.75 + g.random() * 0.4, dmg }); } };

export const TRUCK = { aim: 0.95, again: 0.55, rush: 620, time: 1.25, daze: 3.2, racks: 2, len: 760 };
const cariste = {
  open: f => { f.runs = 0; f.racks = 0; },
  attacks: {
    charge(g, z, p) { z.a = aim(z, p); z.warn = TRUCK.aim; g.fight.runs = z.hp < z.max / 2 ? 2 : 0; },
    // Il accroche un rack au passage : l'allée voisine sera barrée.
    rack(g, z) { const f = g.fight; if (f.racks < TRUCK.racks && openRack(g)) f.racks++; else boxes(g, z, 5, 160, 12); },
  },
  acts(g, f, z, dt, p) {
    if (z.warn > 0) { if ((z.warn -= dt) <= 0) z.dash = TRUCK.time; return true; }
    if (!(z.dash > 0)) return undefined;
    const hit = rush(g, z, dt, TRUCK.rush);
    if (hit) { daze(g, f, z, TRUCK.daze); f.runs = 0; boxes(g, z, 5, 90, 12); }
    else if (z.dash <= 0 && f.runs > 0) { f.runs--; z.a = aim(z, p); z.warn = TRUCK.again; }
    return true;
  },
  tip: (f, b) => b.warn > 0 || b.dash > 0 ? TIP.truck : 0,
  mood: (f, z) => z.dash > 0 ? 14 : 0,
  things: (g, f, z) => z.warn > 0 ? [lane(z, TRUCK.len, 40)] : [],
};

// Une commande par joueur : tant de colis de couleur à ramasser. Un colis qui n'est pas sur la liste mord les doigts.
export const ORDER = { each: 2, colors: 4, decoys: n => 2 + Math.ceil(n / 2), time: n => alone(n, 14, 11), reach: 40, wrong: 0.05, late: 0.22, faster: 0.12, max: 1.5, daze: 4.5 };
export const PARCELS = ['#e0455a', '#3f8fe8', '#ffc42e', '#3fb86a'];
const preparatrice = {
  open: f => { f.orders = null; f.late = 0; f.boxes = []; },
  attacks: {
    order(g, z) {
      const f = g.fight, up = standing(g); if (f.orders || !up.length) return;
      f.orders = new Map(up.map(p => [p.id, Array.from({ length: ORDER.each }, () => (g.random() * ORDER.colors) | 0)]));
      const list = [...f.orders.values()].flat(); for (let i = ORDER.decoys(up.length); i > 0; i--) list.push((g.random() * ORDER.colors) | 0);
      const spots = around(g, middle(up), list.length, [130, 300 + 22 * up.length], 95, 30);
      f.boxes = list.map((c, i) => thing(g, THING.parcel, spots[i], { r: ORDER.reach, c })); f.time = f.left = ORDER.time(g.team); say(g, 'po', z);
    },
  },
  next: f => f.orders ? ['fan', 2.6] : null, // pendant la commande, elle ne fait que lancer
  step(g, f, b, alive, dt) {
    if (!f.orders) return;
    f.left -= dt; let open = 0;
    for (const p of alive) {
      const want = f.orders.get(p.id); if (!p.alive || !want?.length) continue;
      const box = f.boxes.find(q => gap(p, q) < ORDER.reach && want.includes(q.c)), bad = !box && f.boxes.find(q => gap(p, q) < ORDER.reach - 12);
      if (box) { want.splice(want.indexOf(box.c), 1); f.boxes.splice(f.boxes.indexOf(box), 1); say(g, want.length ? 'pg' : 'ho', p); }
      else if (bad && !(p.oops > g.time)) { p.oops = g.time + 1.2; knock(g, p, ORDER.wrong); say(g, 'pw', p); }
      if (want.length) open++;
    }
    if (open && f.left > 0) return;
    let missed = 0; for (const p of alive) if (p.alive && f.orders.get(p.id)?.length) { missed++; knock(g, p, ORDER.late); say(g, 'pl', p); }
    f.orders = null; f.boxes = [];
    if (missed) { f.late++; b.quick = Math.min(ORDER.max, 1 + ORDER.faster * f.late); } else daze(g, f, b, ORDER.daze);
  },
  tip: f => f.orders ? TIP.order : 0,
  left: f => f.orders ? f.left : 0,
  things: (g, f) => f.boxes,
  duty: f => f.orders && [DUTY.order, [...f.orders].map(([id, want]) => [id, ...want])],
};

// Il enfle tant qu'on n'a pas scanné ses trois codes-barres, qui tournent autour de lui.
export const STOCK = { panels: 3, out: 66, reach: 78, scan: 0.9, grow: 26, big: 0.3, hard: 0.5, open: 6.5, rest: 4, spin: 0.35 };
const inventaire = {
  open(f, g, z) { f.grow = 0; f.wait = 1.5; f.panels = []; f.spin = 0; },
  attacks: {
    stack(g, z) { for (const p of standing(g)) for (let i = 0; i < 2; i++) g.zones.push({ id: g.nextId++, x: p.x + (g.random() - 0.5) * 190 * i, y: p.y + (g.random() - 0.5) * 190 * i, r: 72, left: 1.2 + i * 0.35, dmg: 15 }); },
  },
  soak: (f, loss) => loss * (1 - STOCK.hard * f.grow),
  step(g, f, b, alive, dt) {
    f.spin += STOCK.spin * dt; b.big = 1 + STOCK.big * f.grow;
    if (!f.panels.length) {
      f.grow = Math.max(0, f.grow - dt / 2.5);
      if (!(f.daze > 0) && (f.wait -= dt) <= 0) f.panels = Array.from({ length: STOCK.panels }, (_, i) => thing(g, THING.panel, b, { r: STOCK.reach, a: spread(STOCK.panels, i), i, c: 0 }));
      return;
    }
    f.grow = Math.min(1, f.grow + dt / STOCK.grow);
    for (const q of f.panels) {
      const a = spread(STOCK.panels, q.i, f.spin), d = ZOMBIES[b.type].r * b.big + STOCK.out; q.a = a; q.x = b.x + Math.cos(a) * d; q.y = b.y + Math.sin(a) * d;
      if (q.c) continue;
      const by = alive.filter(p => p.alive && gap(p, q) < STOCK.reach).length; q.k = clamp(q.k + (by ? dt / STOCK.scan : -dt / 4), 0, 1);
      if (q.k >= 1) { q.c = 1; say(g, 'px', q); }
    }
    if (f.panels.every(q => q.c)) { f.panels = []; f.wait = STOCK.rest; daze(g, f, b, STOCK.open); g.rings.push([Math.round(b.x), Math.round(b.y), 160, 6]); }
  },
  tip: f => f.panels.length ? TIP.scan : 0,
  things: (g, f) => f.panels,
  scale: f => 1 + STOCK.big * f.grow,
};

// Sa ronde : un faisceau qui balaie la salle. Éclairé, on est repéré et chargé, sauf derrière un meuble.
export const PATROL = { time: 5.2, len: 520, half: 0.3, sweep: 1.05, spot: 0.3, aim: 0.55, rush: 600, dash: 0.95, speak: 5, badge: n => alone(n, 3.2, 2.6), held: 3, reach: 58, guards: n => Math.min(5, 1 + Math.ceil(n / 2)) };
const sees = (g, z, p) => { const d = gap(z, p), k = Math.ceil(d / 16); for (let i = 1; i < k; i++) { const x = z.x + (p.x - z.x) * i / k, y = z.y + (p.y - z.y) * i / k; if (g.obstacles.some(f => x > f.x && x < f.x + f.w && y > f.y && y < f.y + f.h)) return false; } return true; };
const securite = {
  open: f => { f.beam = null; f.radio = 0; f.badge = null; f.seen = new Map(); },
  attacks: {
    patrol(g, z, p) { g.fight.beam = { left: PATROL.time, a: aim(z, p) + 1.3, dir: -1 }; g.fight.seen.clear(); },
    radio(g) { g.fight.radio = PATROL.speak; g.fight.toCome = Math.max(0, PATROL.guards(g.team) - count(g, GUARD)); g.fight.call = 1; },
    // Un joueur au hasard doit badger à une borne avant la fin.
    badge(g, z) {
      const f = g.fight, up = standing(g), p = up[(g.random() * up.length) | 0]; if (f.badge || !p) return;
      const at = around(g, p, 1, [330, 460], 0, 40)[0]; f.badge = { id: p.id, left: PATROL.badge(g.team) + gap(p, at) / PLAYER.speed * 1.5, post: thing(g, THING.post, at, { r: PATROL.reach }) }; say(g, 'pb', p);
    },
  },
  acts(g, f, z, dt, p) {
    if (f.radio > 0) {
      f.radio -= dt; if (f.toCome > 0 && (f.call -= dt) <= 0) { f.toCome--; f.call = 0.8; g.add(GUARD, near(g, z, 100, g.random() * 6.28)); }
      return true;
    }
    if (z.warn > 0) { if ((z.warn -= dt) <= 0) z.dash = PATROL.dash; return true; }
    if (z.dash > 0) { if (rush(g, z, dt, PATROL.rush)) daze(g, f, z, 2); return true; }
    const b = f.beam; if (!b) return undefined;
    b.left -= dt; b.a += b.dir * PATROL.sweep * dt; if (!b.turned && b.left < PATROL.time / 2) { b.turned = true; b.dir = -b.dir; }
    for (const o of standing(g)) {
      const lit = !(o.held > g.time) && gap(z, o) < PATROL.len && turnTo(b.a, aim(z, o)) < PATROL.half && sees(g, z, o), t = lit ? (f.seen.get(o.id) ?? 0) + dt : 0; f.seen.set(o.id, t);
      if (t > PATROL.spot) { f.beam = null; z.a = aim(z, o); z.warn = PATROL.aim; say(g, 'ps', o); return true; }
    }
    if (b.left <= 0) f.beam = null;
    return true;
  },
  soak: (f, loss) => loss * (f.radio > 0 ? 2 : 1),
  step(g, f, b, alive, dt) {
    const q = f.badge; if (!q) return;
    const p = g.players.get(q.id); if (!p?.alive) { f.badge = null; return; }
    if (gap(p, q.post) < PATROL.reach) { say(g, 'ho', p); f.badge = null; return; }
    if ((q.left -= dt) <= 0) { hold(g, p, PATROL.held, HELD.cuffed); say(g, 'pc', p); f.badge = null; }
  },
  tip: f => f.badge ? TIP.badge : f.radio > 0 ? TIP.radio : f.beam ? TIP.patrol : 0,
  left: f => f.badge ? f.badge.left : 0,
  mood: (f, z) => f.radio > 0 ? 15 : z.dash > 0 ? 14 : 0,
  things: (g, f, z) => [...f.badge ? [f.badge.post] : [], ...f.beam ? [{ id: 0, kind: THING.beam, x: z.x, y: z.y, r: PATROL.len, a: f.beam.a, k: PATROL.half, c: 0 }] : [], ...z.warn > 0 ? [lane(z, 560, 44)] : []],
  duty: f => f.badge && [DUTY.badge, [[f.badge.id]]],
};

// Il aspire, avale, puis recrache des palettes. S'il n'a avalé personne, il s'étouffe.
export const LORRY = { warn: 0.9, suck: 3.2, r: 520, pull: 135, eat: 3, loss: 0.2, free: 0.035, choke: 3.5, aim: 1.05, rush: 660, time: 1.7, daze: 3, len: 1050, angry: 0.5, faster: 1.3, pallets: n => 1 + Math.ceil(n / 3) };
const quai = {
  open: f => { f.suck = null; f.eaten = []; f.caught = 0; },
  attacks: {
    drive(g, z, p) { z.a = aim(z, p); z.warn = LORRY.aim; },
    suck(g) { g.fight.suck = { left: LORRY.warn + LORRY.suck }; g.fight.caught = 0; },
    spit(g, z, p) {
      const a = aim(z, p); for (let i = -3; i <= 3; i++) shoot(g, z, a + i * 0.2, i % 2 ? 330 : 250, 8);
      for (let i = Math.min(LORRY.pallets(g.team), 4 - count(g, PALLET)); i > 0; i--) g.add(PALLET, near(g, z, 100, a + (i - 1) * 0.7));
    },
  },
  acts(g, f, z, dt) {
    if (z.warn > 0) { if ((z.warn -= dt) <= 0) z.dash = LORRY.time; return true; }
    if (z.dash > 0) { if (rush(g, z, dt, LORRY.rush)) { daze(g, f, z, LORRY.daze); boxes(g, z, 6, 130, 14); } return true; }
    return f.suck ? true : undefined;
  },
  soak(f, loss) { if (f.eaten.length) f.bruise += loss; return loss; },
  step(g, f, b, alive, dt) {
    if (b.hp < b.max * LORRY.angry) b.quick = LORRY.faster;
    const s = f.suck, R = ZOMBIES[b.type].r; for (const p of alive) p.windy = false;
    if (s) {
      s.left -= dt;
      if (s.left <= LORRY.suck) for (const p of alive) {
        const d = gap(p, b); if (!p.alive || p.held > g.time || d > LORRY.r) continue;
        shove(g, p, aim(p, b), LORRY.pull, dt);
        if (d > R + PLAYER.r + 12 || p.safe > g.time) continue;
        hold(g, p, LORRY.eat, HELD.eaten); if (!f.eaten.length) f.bruise = 0; f.eaten.push(p); f.caught++; s.left = Math.min(s.left, 0.5); p.safe = Math.max(p.safe, p.held); say(g, 'pe', p);
      }
      if (s.left <= 0) { f.suck = null; if (!f.caught) { daze(g, f, b, LORRY.choke); } }
    }
    if (!f.eaten.length) return;
    const out = f.bruise > b.max * LORRY.free; // assez de coups : il recrache tout le monde
    f.eaten = f.eaten.filter(p => {
      if (!p.alive || !g.players.has(p.id)) return false;
      p.x = b.x; p.y = b.y;
      if (!out && p.held > g.time) return true;
      const a = g.random() * 6.28; p.held = 0; p.safe = 0; Object.assign(p, near(g, b, R + 70, a)); if (!out) knock(g, p, LORRY.loss); p.safe = g.time + 2.5; say(g, 'pr', p); return false;
    });
  },
  close(g, f) { for (const p of f.eaten) { p.held = 0; g.move(p, 0, 0, PLAYER.r); } },
  tip: (f, b) => f.eaten.length ? TIP.eaten : f.suck ? TIP.suck : b.warn > 0 || b.dash > 0 ? TIP.truck : 0,
  mood: (f, z) => f.suck ? 16 : z.dash > 0 ? 14 : 0,
  things: (g, f, z) => [...f.suck ? [{ id: 0, kind: THING.pull, x: z.x, y: z.y, r: LORRY.r, a: 0, k: f.suck.left <= LORRY.suck ? 1 : 0, c: 0 }] : [], ...z.warn > 0 ? [lane(z, LORRY.len, 50)] : []],
};
export const DEPOT = { 7: cariste, 8: preparatrice, 9: inventaire, 10: securite, 11: quai };
