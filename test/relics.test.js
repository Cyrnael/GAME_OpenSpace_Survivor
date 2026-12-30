// Les objets uniques des boss rares, et la vie des boss.
import { test, expect } from 'bun:test';
import { Game } from '../src/sim.js';
import { RELIC, RELICS, LOOT_OF, TIE, SNOW, KEY } from '../src/relics.js';
import { RARES, BOSSES } from '../src/bosses.js';
import { FIRST_BOSS, GIANT, ZOMBIES } from '../src/shared.js';
import { MAPS } from '../src/maps.js';

function room(map, foes = [], item = 0) {
  const g = new Game(); g.map = map; g.addPlayer(1, 'A', 0); g.start(); const p = g.players.get(1); g.choice = g.styles = null; g.toSpawn = 0; g.waveLeft = 1e9; g.eventIn = 1e9; g.rides = []; g.gags = []; p.up.fill(0); g.zombies = [];
  if (g.srv) g.srv.next = 1e9; Object.assign(p, { x: 1200, y: 1000, safe: 1e9 });
  const zs = foes.map(([x, y, type = 0]) => { const z = g.add(type, { x, y }); Object.assign(z, { x, y, hp: 1e4, max: 1e4 }); return z; });
  if (item) g.prize(p, item); const run = (t, each) => { for (let i = 0; i < t * 30; i++) { p.hp = p.maxHp; g.waveLeft = 1e9; g.choice = null; g.step(1 / 30); each?.(); } };
  return { g, p, zs, run };
}

test('chaque carte hors arène a son boss rare et son objet unique', () => {
  for (const [i, m] of MAPS.entries()) { if (m.arena) { expect(RARES[i]).toBe(0); continue; } const item = RARES[i] ? LOOT_OF[FIRST_BOSS + RARES[i]] : RELIC.duck; expect(RELICS[item].name.length).toBeGreaterThan(5); }
  for (const [map, n, item] of [[0, 5, RELIC.tie], [2, 6, RELIC.snow], [5, 24, RELIC.key]]) {
    const { g, p, run } = room(map); g.addPlayer(2, 'B', 0); g.wave = 6; g.bossDue = n; run(0.1); g.fight.hours = null; g.hit(g.boss, 1e7, p); for (let i = 0; i < 90 && !g.dice; i++) { if (g.boss) g.boss.hp = Math.min(g.boss.hp, 1); if (g.boss) g.hit(g.boss, 1e7, p); g.step(1 / 30); }
    expect(g.dice.item).toBe(item); expect(g.snapshot().dice[4]).toBe(item); g.dice.win = 1; g.dice.left = 0.1; while (g.dice) g.step(1 / 30); expect(g.snapshot().p.map(q => q[14])).toEqual([item, 0]);
    g.removePlayer(1); const back = g.addPlayer(9, 'A', 0); expect([back.relic, back.gold !== null]).toEqual([item, true]); // il le retrouve en revenant
  }
});

test('Cravate de Gryzzly : un zombie tournoie autour du joueur et balaie les autres', () => {
  const { g, p, zs: [z, o, far, big], run } = room(0, [[1300, 1000], [1200, 1130], [1900, 1000], [1240, 960, 2]], RELIC.tie); for (const q of [o, far, big]) q.stun = 1e9;
  run(1.6); expect(z.held).toBeTruthy(); expect(big.held).toBeFalsy(); expect(g.snapshot().rl[0].slice(3)).toEqual([RELIC.tie, 1, z.id]); const seen = new Set(); run(0.6, () => seen.add(Math.sign(z.x - p.x) + ',' + Math.sign(z.y - p.y))); expect(seen.size).toBeGreaterThan(3);
  run(2); expect(z.held).toBe(null); expect(g.snapshot().rl).toBe(undefined); expect(o.hp).toBeLessThan(o.max - TIE.dmg); expect(far.hp).toBe(far.max); expect(Math.hypot(z.x - p.x, z.y - p.y)).toBeGreaterThan(TIE.r);
});

test('Rouleau du Yéti : la boule ramasse, grossit, puis éclate en gelant', () => {
  const { g, zs, run } = room(2, [[1290, 1000], [1330, 1010], [1370, 995], [1420, 1000], [1450, 1005, 2]], RELIC.snow); for (const z of zs) z.stun = 1e9; let most = 0, held = 0;
  run(5, () => { const b = g.snapshot().rl?.[0]; if (b) { most = Math.max(most, b[4]); held = Math.max(held, zs.filter(z => z.held).length); } for (const z of zs) if (z.stun < 1e8 && !z.held && !(z.frost > g.time)) z.stun = 1e9; });
  expect(held).toBeGreaterThan(2); expect(most).toBeGreaterThan(SNOW.r + 2 * SNOW.grow); expect(zs.every(z => !z.held)).toBe(true); expect(zs.filter(z => z.frost > 0).length).toBeGreaterThan(2); expect(zs.every(z => z.hp > 0)).toBe(true);
});

test('Clé USB infectée : le zombie piraté se bat pour nous, explose et contamine ses voisins', () => {
  const { g, p, zs: [z, o, n], run } = room(5, [[1200, 1090], [1200, 1200], [1230, 1230]], RELIC.key); for (const q of [z, o, n]) q.stun = 0; const s = () => g.snapshot().z.find(e => e[0] === z.id)?.[5];
  run(1.6); expect(z.hack).toBeTruthy(); expect(s()).toBe(30); const hp = z.hp; g.hit(z, 50, p); expect(z.hp).toBe(hp); // on ne lui tire pas dessus
  run(2.5); expect(Math.min(o.hp, n.hp)).toBeLessThan(1e4); let sick = false; run(4, () => { if (o.hack || n.hack) sick = true; }); expect(z.hp).toBeLessThanOrEqual(0); expect(sick).toBe(true);
  for (let i = 0; i < 30 * 40; i++) { p.gold = 1e9; g.waveLeft = 1e9; p.hp = p.maxHp; g.step(1 / 30); } expect(g.zombies.some(q => q.hack)).toBe(false); // la contamination s'arrête
});

test('les boss ont un peu plus de vie : +20 %, +10 % pour Fabrice', () => {
  expect([0, 1, 2, 3, 4, 17, 18].map(i => BOSSES[i].hp)).toEqual([430, 1140, 1650, 3480, 4800, 24000, 24000]); expect(ZOMBIES[GIANT].hp).toBe(500);
});

test('le canard géant battu donne le canard doré, sans arrêter la partie', () => {
  const { g, p, zs: [z], run } = room(1, [[1400, 1000, GIANT]]); g.hit(z, 1e7, p); expect(g.dice.item).toBe(RELIC.duck);
  for (let i = 0; i < 40 * 30 && p.gold === null; i++) { p.hp = p.maxHp; g.waveLeft = 1e9; g.choice = null; g.step(1 / 30); } expect(p.relic).toBe(RELIC.duck); run(5); expect(Number.isFinite(p.gold)).toBe(true);
});
