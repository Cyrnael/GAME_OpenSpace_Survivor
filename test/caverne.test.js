// La caverne de Gryzzly : chaque pouvoir et sa parade, l'hibernation, la fin, et l'introduction.
import { test, expect } from 'bun:test';
import { Game } from '../src/sim.js';
import { CAVE, DISC, MAPS } from '../src/maps.js';
import { FIRST_BOSS } from '../src/shared.js';
import { BEAR, CLAWS, PILLARS, hidden } from '../src/fights-caverne.js';
import { THING, DUTY } from '../src/fight-kit.js';
import { TIP } from '../src/fights.js';
import { TALES } from '../src/story.js';

const rng = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647, dt = 1 / 30;
// Une partie lancée, sans armes : seul le pouvoir essayé agit.
function duel(n = 1) {
  const g = new Game(rng(5), CAVE); for (let i = 1; i <= n; i++) g.addPlayer(i, 'P' + i, i - 1); g.start(); for (let i = 1; i <= n; i++) g.dress(i, 0); g.step(dt);
  const ps = [...g.players.values()]; for (const p of ps) p.up.fill(0); return { g, ps, b: g.boss, f: g.fight };
}
const quiet = b => { b.next = 99; b.step = 0; }, put = (o, x, y) => Object.assign(o, { x: DISC.x + x, y: DISC.y + y });
const cast = (d, name, target = d.ps[0]) => { quiet(d.b); Object.assign(d.f, { cast: null, carrier: null }); for (const p of d.ps) p.hp = p.maxHp; bear(d, name, target); };
const run = (d, s, each = () => {}) => { for (let t = 0; t < s; t += dt) { quiet(d.b); each(); d.g.step(dt); } };
const hold = (d, spots) => () => d.ps.forEach((p, i) => spots[i] && put(p, ...spots[i]));
import { CAVERNE } from '../src/fights-caverne.js';
const bear = (d, name, p) => CAVERNE[BEAR].attacks[name](d.g, d.b, p);

test('caverne : une seule carte, un seul boss, quatre piliers et rien d\'autre', () => {
  const { b } = duel(); expect(b.type).toBe(FIRST_BOSS + BEAR); expect(MAPS[CAVE].arena).toBe(true); expect(PILLARS.length).toBe(4);
  expect(hidden({ x: DISC.x, y: DISC.y }, { x: PILLARS[0].x * 2 - DISC.x, y: PILLARS[0].y * 2 - DISC.y })).toBe(true); expect(hidden(DISC, { x: DISC.x, y: DISC.y + 300 })).toBe(false);
});

test('griffes : devant on est touché, derrière non', () => {
  for (const [y, hit] of [[150, true], [-150, false]]) { const d = duel(); put(d.b, 0, 0); put(d.ps[0], 0, 150); cast(d, 'swipe'); run(d, CLAWS.swipe.warn + 0.1, hold(d, [[0, y]])); expect(d.ps[0].hp < d.ps[0].maxHp).toBe(hit); }
});

test('charge : contre un pilier il est assommé, dans le vide non', () => {
  for (const [x, y, stun] of [[430, 430, true], [0, 600, false]]) { const d = duel(); put(d.b, 0, 0); put(d.ps[0], x, y); let seen = false; cast(d, 'stampede'); run(d, 3.4, () => { hold(d, [[x, y]])(); seen ||= d.b.dazed > 0 || d.f.dazed > 0 || d.g.fx.some(q => q[0] === 'cw'); }); expect(seen).toBe(stun); }
});

test('rugissement : un pilier protège', () => {
  for (const [at, hit] of [[[430, 430], false], [[0, 430], true]]) { const d = duel(); put(d.b, 0, 0); cast(d, 'roar'); run(d, CLAWS.roar.time(1) - 0.1, hold(d, [at])); expect(d.g.snapshot().ft[7].filter(q => q[1] === THING.cover).length).toBe(4); run(d, 0.2, hold(d, [at])); expect(d.ps[0].hp < d.ps[0].maxHp).toBe(hit); }
});

test('bond : partagé à quatre il pique, seul il fait très mal ; tout seul on l\'évite', () => {
  const loss = spots => { const d = duel(4); put(d.b, 0, 0); cast(d, 'pounce'); const on = d.f.cast.on, rest = d.ps.filter(p => p !== on); let first = 0; run(d, CLAWS.pounce.time + 0.1, () => { put(on, 0, 450); rest.forEach((p, i) => put(p, ...spots(i))); first ||= 1 - on.hp / on.maxHp; }); return first; };
  const shared = loss(i => [i * 20 - 20, 480]), lonely = loss(i => [i * 60 - 400, -450]); expect(lonely).toBeGreaterThan(shared * 2); expect(lonely).toBeLessThan(0.9);
  const d = duel(); put(d.b, 0, 0); put(d.ps[0], 0, 450); cast(d, 'pounce'); expect(d.f.cast.solo).toBe(true); run(d, 2, hold(d, [[0, -450]])); expect(d.ps[0].hp).toBe(d.ps[0].maxHp);
});

test('miel : le boss suit son porteur, les flaques ralentissent les autres', () => {
  const d = duel(2); put(d.b, 0, -400); cast(d, 'honey'); const on = d.f.carrier.on, other = d.ps.find(p => p !== on); let s, stuck = false;
  run(d, 4, () => { put(on, 0, 400); s = d.g.snapshot(); const pool = d.f.honey[0]; if (pool) { Object.assign(other, { x: pool.x, y: pool.y }); stuck ||= other.sticky; } });
  expect(s.ft[8]).toEqual([DUTY.honey, [[on.id]]]); expect(s.ft[0]).toBe(TIP.honey); expect(stuck).toBe(true); expect(d.b.y).toBeGreaterThan(DISC.y - 100);
});

test('hibernation : tous les réveils sonnés, il est sonné ; oubliés, il reprend de la vie', () => {
  for (const ring of [true, false]) {
    const d = duel(), { g, b, f, ps: [p] } = d; p.up.fill(0); quiet(b); f.cast = null; b.hp = b.max * 0.67; g.step(dt); expect(f.sleep.clocks.length).toBe(3); expect(g.snapshot().ft[0]).toBe(TIP.alarm); const before = b.hp;
    run(d, 21, () => { p.hp = p.maxHp; p.alive = true; const q = ring && f.sleep?.clocks.find(q => !q.c); if (q) Object.assign(p, { x: q.x, y: q.y }); else put(p, 0, 650); });
    expect(f.sleep).toBe(null); expect(f.phase).toBe(2); if (ring) expect(b.hp).toBeLessThanOrEqual(before); else expect(b.hp).toBeGreaterThan(before);
  }
});

test('caverne : le battre gagne la partie', () => { const { g, b } = duel(); b.hp = 0; g.step(dt); expect([g.phase, g.won]).toEqual(['over', true]); });

test('introduction « Chut… » : tout est calculable, du début à la fin, à huit', () => {
  const s = TALES[CAVE], walk = o => { if (typeof o === 'number') expect(Number.isFinite(o)).toBe(true); else if (o && typeof o === 'object') Object.values(o).forEach(walk); };
  for (let t = 0; t < s.time; t += 0.1) { const o = s.scene(t); walk(o); for (let i = 0; i < 8; i++) walk(o.crew(i)); for (let i = 0; i < 9; i++) walk(o.rocks(i)); if (o.line) expect(typeof s.speaker(o.line.who, t, 'A')).toBe('string'); }
  expect(s.scene(s.time - 0.1).end).toBe(true);
});
