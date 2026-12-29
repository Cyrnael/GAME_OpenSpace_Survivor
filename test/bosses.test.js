// Les dix boss de l'entrepôt et de la chambre froide.
import { test, expect } from 'bun:test';
import { Game } from '../src/sim.js';
import { FIRST_BOSS, ZOMBIES, PLAYER, GUARD, PALLET, COPY, WORLD } from '../src/shared.js';
import { BOSSES, ORDER, FINAL } from '../src/bosses.js';
import { LEVELS } from '../src/levels.js';
import { FIGHTS, TIP, TIPS, ORDERS, HINTS, SOON_NAMES, advice } from '../src/fights.js';
import { STOCK, PATROL, LORRY } from '../src/fights-depot.js';
import { FROST, EXPIRY, QUEEN, slick } from '../src/fights-froid.js';
import { gap, errand } from '../src/fight-kit.js';
import { PRINTER } from '../src/maps.js';

const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const far = { x: 60, y: 60 };
// Un boss immobile et muet : on lui fait faire une seule attaque. use('nom') la déclenche.
function duel(n, players = 1, seed = 7) {
  const map = n < 12 ? 1 : 2, g = new Game(rng(seed + n), map), team = Array.from({ length: players }, (_, i) => g.addPlayer(i + 1, 'P' + i, i)); g.start();
  for (const p of team) { p.up.fill(0); p.hp = p.maxHp = 1e6; }
  Object.assign(g, { wave: 3 * (ORDER[map].indexOf(n) + 1), toSpawn: 0, waveLeft: 1e9, eventIn: 1e9, rides: [], gags: [], zombies: [], bossDue: n }); g.step(1 / 30);
  if (!g.boss) g.spawnBoss(team); const b = g.boss; b.hp = b.max = 1e5; b.next = 1e9;
  if (g.cold) { g.cold.next = 1e9; g.cold.labels = []; g.cold.printer.left = 1e9; }
  const run = (s, each) => { for (let i = 0; i < s * 30 && g.phase === 'play'; i++) { g.choice = null; g.pending = 0; b.next = 1e9; each?.(i / 30); g.step(1 / 30); } };
  return { g, f: g.fight, b, team, p: team[0], run, use: name => FIGHTS[n].attacks[name](g, b, team[0]) };
}
const floor = (g, list) => Object.defineProperty(g, 'obstacles', { value: list });
const put = (o, x, y) => { o.x = x; o.y = y; };

test('chaque carte a ses cinq boss, sans doublon, tous avec leurs phrases', () => {
  expect(new Set(ORDER.flat()).size).toBe(32);
  for (const n of ORDER.flat()) { expect(BOSSES[n].name.length).toBeGreaterThan(3); expect(ZOMBIES[FIRST_BOSS + n].boss).toBeTruthy(); }
  expect(TIPS.length).toBe(Object.keys(TIP).length);
  for (const map of [1, 2]) for (const rank of [0, FINAL]) {
    const { g, b, team } = duel(ORDER[map][rank]); g.hit(b, 1e9, team[0]); g.step(1 / 30); g.step(1 / 30); expect(g.won).toBe(rank === FINAL);
  }
});

test('chaque consigne a sa nature, un ordre court et une explication ; chaque boss a son conseil', () => {
  for (const [kind, order, text] of ORDERS.slice(1)) { expect(['danger', 'go', 'team', 'hit', 'info']).toContain(kind); expect(order.length).toBeGreaterThan(3); expect(order.length).toBeLessThan(28); expect(text.length).toBeLessThan(100); }
  expect(HINTS.filter(Boolean).length).toBe(BOSSES.length); for (const f of Object.values(FIGHTS)) for (const n of Object.values(f?.big ?? {})) expect(SOON_NAMES[n]).toBeTruthy();
});

test('les aides selon la difficulté : tout en Stagiaire et en CDI, le minimum en Heures sup', () => {
  expect(LEVELS.map(l => l.aid)).toEqual([2, 1, 0]);
  for (const aid of [2, 1]) { expect(advice(aid, TIP.half)).toBe(ORDERS[TIP.half]); expect(advice(aid, 0)).toBe(null); }
  for (const t of ['half', 'quarts', 'hands', 'claws', 'truck', 'trainee', 'dazed']) expect([t, advice(0, TIP[t])]).toEqual([t, null]); // dessiné au sol, ou évident
  for (const t of ['stop', 'roar', 'towers', 'password', 'loop', 'alarm', 'rewind', 'inhale']) expect([t, advice(0, TIP[t])]).toEqual([t, [...ORDERS[TIP[t]].slice(0, 2), '']]);
  expect(advice(0, TIP.bomb, ['danger', 'COURS AU BORD', 'Longue explication'])).toEqual(['danger', 'COURS AU BORD', '']); // le porteur est prévenu
  const own = ['go', 'COURS SUR TA CASE', 'Déclare « x » sur la case bleue.']; expect(advice(0, TIP.hours, own)).toEqual(own);
});

test('Cariste fou : lancé contre un rack ou un mur, il est assommé et prend double', () => {
  const { g, f, b, p, run, use } = duel(7); put(b, 1200, 760); put(p, 1200, 60); use('charge'); let dazed = 0;
  run(5, () => { if (f.daze > 0) dazed = 1; }); expect(dazed).toBe(1);
  f.daze = 3; const hp = b.hp; g.hit(b, 10, p); expect(hp - b.hp).toBeCloseTo(20 * p.boost, 5);
});

test('Préparatrice : commande complète, elle est assommée ; commande ratée, on le paie et elle accélère', () => {
  for (const good of [true, false]) {
    const { g, f, b, p, run, use } = duel(8); put(b, 60, 60); use('order'); const hp = p.hp; expect(f.orders.get(1).length).toBe(2);
    run(16, () => { const ft = g.snapshot().ft, at = good && ft[8] && errand(ft[7], ft[8], 1, p); if (at) put(p, at.x, at.y); else if (f.orders) put(p, 2340, 1540); if (f.daze > 0 && good) f.done = 1; });
    expect(f.orders).toBe(null); expect(!!f.done).toBe(good); expect((b.quick ?? 1) > 1).toBe(!good); if (!good) expect(p.hp).toBeLessThan(hp * 0.8);
  }
});

test('Inventaire : il enfle et durcit, ses trois codes scannés le dégonflent et l’assomment', () => {
  const { g, f, b, p, run } = duel(9); put(p, 60, 60); run(12, () => put(p, 60, 60)); const solid = 100 * p.boost; let hp = b.hp; g.hit(b, 100, p); expect(hp - b.hp).toBeLessThan(solid); expect(b.big).toBeGreaterThan(1.05);
  let dazed = 0; run(12, () => { const q = f.panels.find(o => !o.c); if (q) put(p, q.x, q.y); if (f.daze > 0) dazed = 1; }); expect(dazed).toBe(1);
});

test('Sécurité : dans la lampe on est chargé, pas derrière un meuble ; sans badge, menotté puis libre', () => {
  const { g, f, b, p, run, use } = duel(10); floor(g, []); put(b, 1200, 760); let spotted = 0;
  run(PATROL.time, t => { put(p, 1200, 1000); if (!t) use('patrol'); if (b.warn > 0 || b.dash > 0) spotted = 1; }); expect(spotted).toBe(1);
  const h = duel(10); floor(h.g, [{ x: 1000, y: 860, w: 400, h: 60 }]); put(h.b, 1200, 760); let seen = 0; h.run(PATROL.time, t => { if (!t) { put(h.p, 1200, 1000); h.use('patrol'); } put(h.p, 1200, 1000); if (h.b.warn > 0) seen = 1; }); expect(seen).toBe(0);
  const c = duel(10); put(c.b, 60, 60); c.use('badge'); c.g.setInput(1, 0, 0); put(c.p, 2300, 1500); let held = 0; c.run(12, () => { if (c.p.held > c.g.time) held++; }); expect(held / 30).toBeCloseTo(PATROL.held, 0); expect(c.p.held > c.g.time).toBe(false);
  const d = duel(10); put(d.b, 60, 60); d.use('badge'); put(d.p, d.f.badge.post.x, d.f.badge.post.y); d.run(0.2); expect(d.f.badge).toBe(null); expect(d.p.held > d.g.time).toBe(false);
  const r = duel(10, 4); r.use('radio'); r.run(PATROL.speak - 0.3); expect(r.g.zombies.filter(z => z.type === GUARD).length).toBe(PATROL.guards(4));
});

test('Quai numéro 13 : l’avalé ressort toujours, plus vite sous les coups, et un camion bredouille s’étouffe', () => {
  for (const hits of [false, true]) {
    const { g, f, b, team, p, run, use } = duel(11, 2); put(b, 1200, 760); put(p, 1200, 860); put(team[1], 60, 1540); use('suck'); let inside = 0;
    run(9, () => { if (f.eaten.length) { inside++; if (hits) g.hit(b, 1e3, team[1]); } }); expect(inside).toBeGreaterThan(0);
    if (hits) expect(inside).toBeLessThan(LORRY.eat * 30 * 0.7); expect(f.eaten.length).toBe(0); expect(p.held > g.time).toBe(false); expect(p.x > 0 && p.y > 0 && p.x < WORLD.w && p.y < WORLD.h).toBe(true);
  }
  const e = duel(11); put(e.b, 1200, 760); put(e.p, 60, 1540); e.use('suck'); let choke = 0; e.run(6, () => { if (e.f.daze > 0) choke = 1; }); expect(choke).toBe(1);
  // Le camion battu pendant qu'il tient quelqu'un : tout le monde est libre.
  const k = duel(11, 2); put(k.b, 1200, 760); put(k.p, 1200, 850); k.use('suck'); k.run(4, () => { if (k.f.eaten.length) k.b.hp = Math.min(k.b.hp, 1); if (k.f.eaten.length) k.g.hit(k.b, 1e9, k.team[1]); }); expect(k.g.won).toBe(true); for (const p of k.team) expect(p.held > k.g.time).toBe(false);
  const s = duel(11, 8); s.use('spit'); expect(s.g.zombies.filter(z => z.type === PALLET).length).toBe(4);
});

test('Surgelé en chef : ses poissons rebondissent ; quand il fouille, il prend double', () => {
  const { g, f, b, p, run, use } = duel(12); put(b, 1200, 760); put(p, 60, 60); use('fish'); expect(g.shots.length).toBe(3); const start = g.shots.map(s => Math.atan2(s.vy, s.vx)); let turned = 0;
  run(5, () => { put(p, 60, 60); for (const s of g.shots) if (!start.some(a => Math.abs(Math.atan2(Math.sin(a - Math.atan2(s.vy, s.vx)), Math.cos(a - Math.atan2(s.vy, s.vx)))) < 0.05)) turned = 1; }); expect(turned).toBe(1);
  use('search'); const hp = b.hp; g.hit(b, 10, p); expect(hp - b.hp).toBeCloseTo(20 * p.boost, 5);
});

test('Général : loin du chaud on gèle, près d’un radiateur jamais ; il débranche tout, on rebranche', () => {
  const near = duel(13), away = duel(13); for (const d of [near, away]) { put(d.b, 60, 1540); d.b.stun = 1e9; } let ice = [0, 0];
  near.run(30, () => { const q = near.f.heaters[0]; put(near.p, q.x, q.y + 50); if (near.p.cold.ice > 0) ice[0] = 1; }); away.run(30, () => { put(away.p, 60, 60); if (away.p.cold.ice > 0) ice[1] = 1; }); expect(ice).toEqual([0, 1]);
  const { g, f, b, p, run, use } = duel(13); expect(f.heaters.length).toBe(FROST.heaters(1) + 1); put(p, PRINTER.x, PRINTER.y + 110); use('unplug'); expect(f.target.c).toBe(1);
  put(b, f.target.x + 90, f.target.y); run(3, () => put(p, 60, 60)); const q = f.heaters.at(-1); expect(q.k).toBeLessThan(1); put(b, 60, 1540); run(FROST.plug + 1.5, () => { put(b, 60, 1540); put(p, PRINTER.x, PRINTER.y + 110); }); expect(q.k).toBe(1);
  f.melt = 1; const hp = b.hp; g.hit(b, 10, p); expect(hp - b.hp).toBeCloseTo(10 * (1 + FROST.weak) * p.boost, 5);
});

test('Contrôleur qualité : l’étiquette explose sur nous, ou sur celui à qui on la recolle', () => {
  const lone = duel(14); put(lone.b, 60, 60); put(lone.p, 2300, 1500); lone.use('label'); const hp = lone.p.hp; lone.run(EXPIRY.time(1) + 0.5, () => { put(lone.b, 60, 60); lone.b.stun = 1e9; }); expect(lone.p.hp).toBeCloseTo(hp * (1 - EXPIRY.self), -4); expect(lone.f.labels.size).toBe(0);
  const { b, f, p, run, use } = duel(14); put(p, 1200, 1000); b.stun = 1e9; use('label'); run(1.2, () => put(b, 60, 60)); const life = b.hp; run(2, t => { if (t < 0.5) put(p, b.x + 45, b.y); }); expect(f.labels.size).toBe(0); expect(life - b.hp).toBeCloseTo(b.max * EXPIRY.boss, 0);
  for (const n of [1, 4, 8]) { const d = duel(14, n); d.use('label'); expect(d.f.labels.size).toBe(EXPIRY.marks(n)); }
});

test('Compresseur : il attire, puis repousse, sauf à l’abri, et finit en surchauffe', () => {
  const { g, f, b, p, run, use } = duel(15); floor(g, []); put(b, 1200, 760); put(p, 1200, 1100); use('breath'); const d = [gap(b, p)]; run(3.6); d.push(gap(b, p)); run(2.2); d.push(gap(b, p)); expect(d[1]).toBeLessThan(d[0] - 60); expect(d[2]).toBeGreaterThan(d[1] + 60);
  run(1); expect(f.daze).toBeGreaterThan(0); expect(g.snapshot().ft[0]).toBe(TIP.hot);
});

test('Reine des glaçons : une seule vraie parmi les copies, plaques qui glissent puis fondent', () => {
  for (const n of [1, 4]) { const { g, run, use } = duel(16, n); use('mirror'); expect(g.zombies.filter(z => z.type === COPY).length).toBe(QUEEN.copies(n)); run(QUEEN.last + 1); expect(g.zombies.filter(z => z.type === COPY && z.hp > 0).length).toBe(0); }
  const { g, f, p, run, use } = duel(16); use('slicks'); run(1.5); const q = f.slicks[0]; put(p, q.x, q.y); expect(slick(g, p)).toBe(true); run(QUEEN.life); expect(f.slicks.length).toBe(0);
  const w = duel(16); const before = w.g.zombies.length; w.use('wake'); expect(w.g.zombies.length).toBeGreaterThan(before + 2);
});

test('battre un boss ou perdre un joueur en plein combat ne laisse rien de coincé', () => {
  for (const n of ORDER.slice(1, 5).flat()) for (const [k, name] of Object.keys(FIGHTS[n].attacks).entries()) {
    const { g, b, team, run, use } = duel(n, 3, 20 + k); put(b, 1200, 900); use(name); run(1.5, () => { g.snapshot(); }); g.removePlayer(1); run(1.5, () => { g.snapshot(); });
    if (g.boss) g.hit(b, 1e9, team[1]); b.hp = Math.min(b.hp, 0); run(5, () => { g.snapshot(); }); if (g.phase === 'play') { expect(g.fight).toBe(null); for (const p of g.players.values()) expect(p.held > g.time).toBe(false); }
  }
});
