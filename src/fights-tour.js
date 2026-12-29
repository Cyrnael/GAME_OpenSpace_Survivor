// Les cinq boss de la tour de bureaux, un par étage, vus de côté : l'Hôtesse d'accueil, le Chef de la cantine, la Comptable en colère,
// l'Ascensoriste et le Grand Patron. Ils se déplacent seuls ; bosses.js donne l'ordre de leurs attaques.
import { ZOMBIES, clamp } from './shared.js';
import { alone, thing, THING, HELD, hold, knock, say, daze, aim, lane, shoot } from './fight-kit.js';
import { SIDE, FOOT, BASE, COL, LEVELS_UP, levelY, spotIn, stackId, STACK, sheltered, rebuild } from './tour.js';
import { TIP } from './tips.js';

export const HOTESSE = 27, CHEF = 28, COMPTABLE = 29, ASCENSORISTE = 30, PATRON = 31;
// Badges visiteurs : une couleur et une lettre, pour ne pas dépendre des couleurs seules.
export const PASSES = [['A', '#3b8bff'], ['B', '#ff9430'], ['C', '#2fbf71'], ['D', '#ff5aa5']];
export const DESKWORK = { r: 48, open: n => alone(n, 15, 12), leak: 0.3, wrong: 0.08, post: 8 };
export const PUREE = { warn: 2.4, time: 4.2, burn: 0.11, high: 30 };
export const TRAY = { speed: 330, back: 700, r: 46, dmg: 13, loss: 0.03, need: n => alone(n, 2, 3), daze: 5 };
export const BILLS = { warn: 1.5, time: 10, dmg: 15, half: 65, far: 0.4, near: 130, stay: 9, share: 0.14 };
export const SHAFT = { warn: 1.6, fall: 0.35, half: 82, dmg: 18, press: 0.8, r: 60, wait: 3, daze: 6, speed: 150, shut: 0.45 };
export const CHOPPER = { y: levelY(3) - 50, speed: 330, press: 0.9, r: 62, daze: 6.5, loss: 0.06, again: 9, park: n => alone(n, 8, 6.5), shut: 0.55, drop: 0.45, reach: 170 };
export const HOOKS = [[580, 500, 1], [800, 1200, 2], [1690, 1900, 1]]; // [caisse, levier, niveau du levier]
export const CRATE_Y = levelY(LEVELS_UP) - 95;

const up = g => [...g.players.values()].filter(p => p.alive), feet = o => o.y + FOOT;
const walk = (z, x, speed, dt) => { const d = x - z.x; if (Math.abs(d) > 6) { z.x += Math.sign(d) * Math.min(Math.abs(d), speed * dt); z.a = d > 0 ? 0 : Math.PI; } return Math.abs(x - z.x) <= 6; };
const on = (q, r) => p => Math.abs(p.x - q.x) < r && Math.abs(p.y - q.y) < 60;
const apart = (g, list, far) => { let best = null, most = -1; for (let i = 0; i < 12; i++) { const q = spotIn(g), d = Math.min(far, ...list.map(o => Math.hypot(o.x - q.x, (o.y - q.y) * 1.5))); if (d > most) { most = d; best = q; } } return best; };
const crew = (g, n, z) => { for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, q = g.add(i % 4 ? 0 : 1, { x: clamp(z.x + s * (60 + i * 12), SIDE.l + 30, SIDE.r - 30), y: z.y }); if (q) q.entered = true; } };

// 1. Elle barre les échelles et reste intouchable tant que personne n'a le badge demandé.
const hotesse = {
  open(f, g, b) { b.x = 1200; b.y = BASE - FOOT; f.shut = true; f.opened = 0; f.post = 0; f.passes = []; f.want = 0; deal(g, f); },
  attacks: { bell(g, z) { say(g, 'ud', z); crew(g, 2 + g.team, z); } },
  acts(g, f, z, dt, p) {
    f.post -= dt; if (f.post <= 0 || f.at === undefined) { f.post = DESKWORK.post; const l = g.tw.S.ladders.filter(q => q.y2 === BASE).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x)); f.at = (l[0] ?? { x: 1200 }).x; }
    walk(z, f.at, ZOMBIES[z.type].speed * (f.shut ? 1 : 0.6), dt); return undefined;
  },
  step(g, f, b, alive, dt) {
    if (!f.shut) { if ((f.opened -= dt) <= 0) { f.shut = true; deal(g, f); say(g, 'ub', b); } return; }
    for (const q of f.passes) { q.y = Math.min(q.y, spotDown(g, q)); const p = alive.find(o => o.alive && on(q, DESKWORK.r)(o)); if (!p || p.held > g.time) continue;
      if (q.c === f.want) { f.shut = false; f.opened = DESKWORK.open(g.team); f.passes = []; b.next = Math.max(b.next, 1.2); say(g, 'uo', p); return; }
      knock(g, p, DESKWORK.wrong); hold(g, p, 0.7, HELD.shock); say(g, 'un', p); f.passes = f.passes.filter(o => o !== q); f.passes.push({ ...q, ...apart(g, [...f.passes, p], 400), id: g.nextId++ }); return; }
  },
  soak: (f, loss) => f.shut ? loss * DESKWORK.leak : loss,
  tip: f => f.shut ? TIP.pass : TIP.passed, left: f => f.shut ? 0 : f.opened, mood: f => f.shut ? 6 : 0,
  things: (g, f, z) => f.shut ? [...f.passes.map(q => ({ ...q, kind: THING.pass, r: DESKWORK.r, a: 0, k: q.c === f.want ? 1 : 0 })), thing(g, THING.wanted, z, { id: 0, c: f.want })] : [],
};
const spotDown = (g, q) => Math.max(q.y, ...g.tw.S.pieces.filter(p => q.x >= p.x1 && q.x <= p.x2 && p.y >= q.y + FOOT - 4).sort((a, b) => a.y - b.y).slice(0, 1).map(p => p.y - FOOT));
function deal(g, f) { f.want = g.random() * PASSES.length | 0; f.passes = []; for (let c = 0; c < PASSES.length; c++) f.passes.push({ id: g.nextId++, c, ...apart(g, [...f.passes, ...up(g)], 420) }); }

// 2. Il noie le rez-de-chaussée sous la purée ; ses plateaux se renvoient en sautant dedans.
const chef = {
  open(f, g, b) { b.x = 1200; b.y = BASE - FOOT; f.puree = null; f.trays = []; f.hits = 0; },
  attacks: {
    puree(g, z) { if (!g.fight.puree) { g.fight.puree = { t: 0 }; say(g, 'up', z); } },
    tray(g, z) { const list = up(g); for (let i = 0, n = Math.min(3, list.length); i < n; i++) { const p = list[(z.step + i) % list.length], s = p.x > z.x ? 1 : -1; g.fight.trays.push({ id: g.nextId++, x: z.x + s * 40, y: z.y, to: p.y, s, back: false }); } say(g, 'ut', z); },
  },
  acts(g, f, z, dt, p) { walk(z, clamp(p.x + (p.x > z.x ? -170 : 170), SIDE.l + 60, SIDE.r - 60), ZOMBIES[z.type].speed, dt); return undefined; },
  step(g, f, b, alive, dt) {
    const q = f.puree;
    if (q) { q.t += dt; if (q.t > PUREE.warn) for (const p of alive) if (p.alive && feet(p) > BASE - PUREE.high && !sheltered(g, p)) g.lose(p, p.maxHp * PUREE.burn * dt); if (q.t > PUREE.warn + PUREE.time) f.puree = null; }
    f.trays = f.trays.filter(o => {
      if (o.back) { const a = aim(o, b); o.x += Math.cos(a) * TRAY.back * dt; o.y += Math.sin(a) * TRAY.back * dt; if (Math.hypot(o.x - b.x, o.y - b.y) > 45) return true;
        g.hit(b, b.max * TRAY.loss, o.by); say(g, 'uk', b); if (++f.hits >= TRAY.need(g.team) && !(f.daze > 0) && b.hp > 0) { f.hits = 0; daze(g, f, b, TRAY.daze); } return false; }
      o.x += o.s * TRAY.speed * dt; o.y += clamp(o.to - o.y, -260 * dt, 260 * dt);
      for (const p of alive) if (p.alive && !p.lift && Math.hypot(p.x - o.x, p.y - o.y) < TRAY.r) { if (!p.legs.on && !p.legs.climb) { o.back = true; o.by = p; say(g, 'ur', o); return true; } if (sheltered(g, p)) return false; g.hurt(p, TRAY.dmg, o); return false; }
      return o.x > SIDE.l - 30 && o.x < SIDE.r + 30;
    });
  },
  tip: f => f.puree ? TIP.puree : f.trays.some(o => !o.back) ? TIP.tray : 0, left: f => f.puree ? Math.max(0, PUREE.warn - f.puree.t) : 0,
  things: (g, f) => [...f.puree ? [thing(g, THING.puree, { x: 1200, y: BASE }, { id: 0, r: 800, k: clamp((f.puree.t - PUREE.warn) / 0.4, 0, 1) * clamp((PUREE.warn + PUREE.time - f.puree.t) / 0.4, 0, 1), c: f.puree.t < PUREE.warn ? 1 : 0 })] : [], ...f.trays.map(o => ({ id: o.id, kind: THING.tray, x: o.x, y: o.y, r: TRAY.r, a: o.s > 0 ? 0 : Math.PI, k: 0, c: o.back ? 1 : 0 }))],
};

// 3. Elle flotte sur son fauteuil : on ne l'atteint bien qu'à sa hauteur, en grimpant sur ses piles de factures.
const PERCH = [[900, 1], [1500, 1], [600, 2], [1800, 2]]; // [x, niveau sous elle]
const comptable = {
  open(f, g, b) { f.at = 0; f.piles = []; f.stay = 0; f.mark = b.max; b.x = PERCH[0][0]; b.y = levelY(PERCH[0][1] + 1) - FOOT; f.first = 0.8; },
  attacks: {
    piles(g, z) { const f = g.fight; for (const p of up(g).slice(0, 3)) pile(g, f, p.x + (g.random() - 0.5) * 60, levelOn(g, p)); beside(g, f); say(g, 'uf', z); },
  },
  acts(g, f, z, dt) {
    const [x, n] = PERCH[f.at], y = levelY(n + 1) - FOOT, d = Math.hypot(x - z.x, y - z.y), m = Math.min(d, 420 * dt); if (d > 1) { z.x += (x - z.x) / d * m; z.y += (y - z.y) / d * m; }
    if (d < 5) f.stay += dt; if (f.stay > BILLS.stay * 2 || f.mark - z.hp > z.max * BILLS.share) { f.stay = 0; f.mark = z.hp; f.at = (f.at + 1 + (g.random() * 3 | 0)) % PERCH.length; f.first = 1; z.next = Math.max(z.next, 1.2); }
    return d > 60 ? true : undefined;
  },
  step(g, f, b, alive, dt) {
    if (f.first > 0 && (f.first -= dt) <= 0) beside(g, f); let changed = false;
    f.piles = f.piles.filter(q => {
      q.t += dt; const y = levelY(q.level);
      if (!q.down && q.t >= BILLS.warn) { q.down = true; changed = true; g.tw.gone = [...g.tw.gone, q.code].sort((a, c) => a - c); say(g, 'uh', { x: q.x, y: y - FOOT }); for (const p of alive) if (p.alive && Math.abs(p.x - q.x) < BILLS.half && feet(p) <= y + 4 && feet(p) > y - 230 && !sheltered(g, p)) g.hurt(p, BILLS.dmg, { x: q.x, y: y - 200 }); }
      if (q.t < BILLS.warn + BILLS.time) return true;
      changed = true; g.tw.gone = g.tw.gone.filter(i => i !== q.code); say(g, 'uc', { x: q.x, y: y - 80 }); return false;
    });
    if (changed) rebuild(g);
  },
  soak: (f, loss, g, z, p) => f.daze > 0 || !p || Math.abs(p.y - z.y) < BILLS.near ? loss : loss * BILLS.far,
  tip: () => TIP.bills, left: () => 0,
  things: (g, f) => f.piles.map(q => ({ id: q.id, kind: THING.pile, x: q.x, y: levelY(q.level), r: BILLS.half, a: 0, k: q.down ? 1 : q.t / BILLS.warn, c: q.down ? q.t > BILLS.warn + BILLS.time - 2 ? 2 : 1 : 0 })),
  close(g, f) { const codes = f.piles.map(q => q.code); g.tw.gone = g.tw.gone.filter(i => !codes.includes(i)); rebuild(g); },
};
const levelOn = (g, p) => clamp(Math.round((BASE - feet(p)) / (BASE - levelY(1)) - 0.2), 0, LEVELS_UP - 1);
function pile(g, f, x, level) {
  const slot = clamp(Math.floor((x - SIDE.l) / STACK.step), 0, STACK.slots - 1), code = stackId(slot, level), at = SIDE.l + (slot + 0.5) * STACK.step;
  if (f.piles.length >= 7 || f.piles.some(q => q.code === code) || Math.abs(at - 1200) < 110 || !g.tw.S.pieces.some(p => p.y === levelY(level) && p.kind !== 'desk' && at > p.x1 && at < p.x2)) return;
  f.piles.push({ id: g.nextId++, code, level, x: at, t: 0, down: false });
}
const beside = (g, f) => { const [x, n] = PERCH[f.at]; pile(g, f, x + (g.random() < 0.5 ? -50 : 50), n); };

// 4. Il ne quitte pas sa cabine de service : on la bloque avec les boutons d'arrêt. Les autres cabines tombent sur l'équipe.
const COLUMNS = [500, 700, 900, 1500, 1700, 1900];
const ascensoriste = {
  open(f, g, b) { f.x = 700; f.dir = -1; f.buttons = []; f.wait = 1.5; f.cabs = []; b.x = 700; b.y = levelY(2) - FOOT; },
  attacks: {
    crush(g, z) { const f = g.fight, want = new Set(up(g).map(p => COLUMNS.reduce((a, c) => Math.abs(c - p.x) < Math.abs(a - p.x) ? c : a))); if (g.team > 2) want.add(COLUMNS[g.random() * COLUMNS.length | 0]); let i = 0; for (const x of want) if (i < 4 && !f.cabs.some(q => q.x === x)) f.cabs.push({ id: g.nextId++, x, t: -0.25 * i++, hit: new Set() }); say(g, 'ul', z); },
    shift(g) { const f = g.fight, free = COLUMNS.filter(x => x !== f.x); f.x = free[g.random() * free.length | 0]; },
  },
  acts(g, f, z, dt) {
    if (Math.abs(z.x - f.x) > 3) { z.x += clamp(f.x - z.x, -480 * dt, 480 * dt); return true; }
    z.y += f.dir * SHAFT.speed * dt; const top = levelY(LEVELS_UP) - FOOT, low = BASE - FOOT; if (z.y <= top) { z.y = top; f.dir = 1; } if (z.y >= low) { z.y = low; f.dir = -1; } return undefined;
  },
  step(g, f, b, alive, dt) {
    if (!(f.daze > 0) && !f.buttons.length && (f.wait -= dt) <= 0) for (let i = 0; i < 2; i++) f.buttons.push({ id: g.nextId++, ...apart(g, [...f.buttons, ...alive.filter(p => p.alive)], 380), k: 0 });
    for (const q of f.buttons) {
      q.y = spotDown(g, q); if (alive.some(p => p.alive && on(q, SHAFT.r)(p))) q.k += dt / SHAFT.press; else q.k = Math.max(0, q.k - dt);
      if (q.k >= 1) { f.buttons = []; f.wait = SHAFT.wait; const n = clamp(Math.floor((BASE - feet(b)) / (BASE - levelY(1))), 0, LEVELS_UP - 1); b.y = (levelY(n) + levelY(n + 1)) / 2 - FOOT; b.x = f.x; daze(g, f, b, SHAFT.daze); say(g, 'us', b); break; }
    }
    f.cabs = f.cabs.filter(q => { q.t += dt; const k = (q.t - SHAFT.warn) / SHAFT.fall; if (k > 0) { const y = levelY(LEVELS_UP) - 150 + (BASE - levelY(LEVELS_UP) + 150) * Math.min(1, k) ** 2; for (const p of alive) if (p.alive && !q.hit.has(p.id) && Math.abs(p.x - q.x) < SHAFT.half && feet(p) < y + 40 && feet(p) > y - 160 && !sheltered(g, p)) { q.hit.add(p.id); g.hurt(p, SHAFT.dmg, { x: q.x, y }); } if (k >= 1 && !q.down) { q.down = true; say(g, 'wc', { x: q.x, y: BASE }); } } return k < 2.2; });
  },
  soak: (f, loss) => f.daze > 0 ? loss : loss * SHAFT.shut,
  tip: f => f.cabs.some(q => q.t < SHAFT.warn) ? TIP.crush : f.buttons.length ? TIP.button : TIP.shut, left: f => { const q = f.cabs.find(o => o.t < SHAFT.warn); return q ? SHAFT.warn - q.t : 0; },
  mood: f => f.cabs.length ? 1 : 0,
  things: (g, f, z) => [thing(g, THING.cab, { x: z.x, y: feet(z) }, { id: 0, k: f.daze > 0 ? 1 : 0, c: 1 }), ...f.buttons.map(q => ({ id: q.id, kind: THING.button, x: q.x, y: q.y, r: SHAFT.r, a: 0, k: q.k, c: 0 })), ...f.cabs.map(q => ({ id: q.id, kind: THING.cab, x: q.x, y: BASE, r: SHAFT.half, a: 0, k: clamp((q.t - SHAFT.warn) / SHAFT.fall, 0, 1), c: 0 }))],
};

// 5. Il tourne en hélicoptère au-dessus du toit : une caisse décrochée au bon moment le fait tomber.
const patron = {
  open(f, g, b) { b.x = SIDE.r - 100; b.y = CHOPPER.y; f.to = 1200; f.park = -1; f.left = 0; f.fall = 0; f.run = null; f.crates = HOOKS.map(() => ({ wait: 0, k: 0, t: 0 })); },
  attacks: {
    hover(g) { const f = g.fight, ready = HOOKS.map((_, i) => i).filter(i => !f.crates[i].wait && !f.crates[i].t); if (!ready.length) return; f.park = ready[g.random() * ready.length | 0]; f.left = CHOPPER.park(g.team); },
    raid(g, z) { const f = g.fight, s = z.x > 1200 ? -1 : 1, p = up(g)[0]; f.park = -1; f.run = { s, y: clamp(p?.y ?? BASE - FOOT, levelY(2) - FOOT, BASE - FOOT) - 12, t: 0, hit: new Set() }; say(g, 'uv', z); },
    bags(g, z) { for (const p of up(g)) for (let i = 0; i < 2; i++) g.zones.push({ id: g.nextId++, x: clamp(p.x + (i ? (g.random() - 0.5) * 340 : 0), SIDE.l + 40, SIDE.r - 40), y: p.y, r: 80, left: 1.4 + i * 0.3, dmg: ZOMBIES[z.type].dmg }); },
    crew(g, z) { say(g, 'ud', z); for (let i = 0; i < 2 + g.team; i++) { const q = g.add(i % 3 ? 0 : 2, { x: i % 2 ? SIDE.r + 26 : SIDE.l - 26, y: levelY(i % 2) - FOOT }); if (q) q.entered = false; } },
  },
  acts(g, f, z, dt) {
    const r = f.run;
    if (r) { // passage en rase-mottes : il se place, prévient, puis traverse
      r.t += dt; const from = r.s > 0 ? SIDE.l - 60 : SIDE.r + 60; if (r.t < 1.6) { z.x += clamp(from - z.x, -900 * dt, 900 * dt); z.y += clamp(r.y - z.y, -520 * dt, 520 * dt); z.a = r.s > 0 ? 0 : Math.PI; z.next = Math.max(z.next, 1); return true; }
      z.y = r.y; z.x += r.s * 1050 * dt; for (const p of g.players.values()) if (p.alive && !r.hit.has(p.id) && Math.abs(p.x - z.x) < 80 && Math.abs(p.y - z.y) < 70 && !sheltered(g, p)) { r.hit.add(p.id); g.hurt(p, 20, z); }
      if (r.s > 0 ? z.x > SIDE.r + 40 : z.x < SIDE.l - 40) f.run = null; return true;
    }
    if (f.park >= 0) { f.to = HOOKS[f.park][0]; if ((f.left -= dt) <= 0) f.park = -1; } else if (Math.abs(f.to - z.x) < 10) f.to = SIDE.l + 130 + g.random() * (SIDE.r - SIDE.l - 260);
    const d = f.to - z.x; z.x += clamp(d, -CHOPPER.speed * dt, CHOPPER.speed * dt); if (Math.abs(d) > 12) z.a = d > 0 ? 0 : Math.PI; z.y += clamp(CHOPPER.y - z.y, -260 * dt, 260 * dt);
    if (f.park >= 0) z.next = Math.max(z.next, 0.5); // il compte ses billets
    return z.y > CHOPPER.y + 60 ? true : undefined;
  },
  step(g, f, b, alive, dt) {
    if (f.daze > 0) b.y = Math.min(BASE - FOOT, b.y + (f.fall += 1700 * dt) * dt); else f.fall = 0;
    for (const [i, c] of f.crates.entries()) {
      const [x, lx, n] = HOOKS[i];
      if (c.wait) { c.wait = Math.max(0, c.wait - dt); continue; }
      if (c.t) { // elle tombe
        const was = c.t; c.t += dt; if (was < CHOPPER.drop * 0.4 && c.t >= CHOPPER.drop * 0.4 && !(f.daze > 0) && !f.run && Math.abs(b.x - x) < CHOPPER.reach) { g.hit(b, b.max * CHOPPER.loss, c.by); if (b.hp > 0) daze(g, f, b, CHOPPER.daze); f.park = -1; say(g, 'ux', b); }
        if (c.t > CHOPPER.drop * 1.6) { Object.assign(c, { t: 0, k: 0, wait: CHOPPER.again }); say(g, 'wc', { x, y: BASE }); } continue;
      }
      const q = { x: lx, y: levelY(n) - FOOT }, p = alive.find(o => o.alive && on(q, CHOPPER.r)(o)), under = Math.abs(b.x - x) < CHOPPER.reach && !f.run && !(f.daze > 0); // le levier ne sert qu'au bon moment : pas de caisse gâchée
      c.k = p && under ? c.k + dt / CHOPPER.press : Math.max(0, c.k - dt); if (c.k >= 1) { c.t = 0.001; c.by = p; say(g, 'ug', q); }
    }
  },
  soak: (f, loss) => f.daze > 0 ? loss : loss * CHOPPER.shut,
  tip: (f, z) => f.run && f.run.t < 1.6 ? TIP.raid : f.park >= 0 && Math.abs(z.x - HOOKS[f.park][0]) < CHOPPER.reach ? TIP.hook : TIP.boss, left: f => f.run ? Math.max(0, 1.6 - f.run.t) : f.park >= 0 ? f.left : 0,
  mood: f => f.run ? 14 : 0,
  things: (g, f, z) => [...f.crates.map((c, i) => ({ id: i + 1, kind: THING.crate, x: HOOKS[i][0], y: CRATE_Y, r: 0, a: 0, k: c.wait ? -1 : c.t / CHOPPER.drop, c: 0 })), ...f.crates.flatMap((c, i) => c.wait || c.t ? [] : [{ id: 10 + i, kind: THING.hook, x: HOOKS[i][1], y: levelY(HOOKS[i][2]) - FOOT, r: CHOPPER.r, a: 0, k: c.k, c: f.park === i ? 1 : 0 }]),
    ...f.run && f.run.t < 1.6 ? [{ ...lane({ x: 1200 - f.run.s * 800, y: f.run.y, a: f.run.s > 0 ? 0 : Math.PI }, 1600, 70) }] : []],
};
export const BUREAUX = { [HOTESSE]: hotesse, [CHEF]: chef, [COMPTABLE]: comptable, [ASCENSORISTE]: ascensoriste, [PATRON]: patron };
