import { test, expect } from 'bun:test';
import { Game } from '../src/sim.js';
import { ARENA, CAVE, DISC, MAPS } from '../src/maps.js';
import { MASTER, POWERS } from '../src/fights-arene.js';
import { FIRST_BOSS, BONE, COPY, PLAYER } from '../src/shared.js';
import { STYLES, CUSTOM, gearOf, half } from '../src/styles.js';
import { UPGRADES, UP, isUltimate } from '../src/upgrades.js';
import { HELD, THING } from '../src/fight-kit.js';
import { TIP, TASKS } from '../src/fights.js';
import { BOSSES } from '../src/bosses.js';
import { Room } from '../src/room.js';
import { Records } from '../src/records.js';
import { BEAR } from '../src/fights-caverne.js';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { FINALES, TALES } from '../src/story.js';

const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// Un combat calme : le boss n'attaque que sur demande, et rien ne le blesse.
function duel(n = 2, style = 0) {
  const g = new Game(rng(5), ARENA); for (let i = 1; i <= n; i++) g.addPlayer(i, 'P' + i, i - 1); g.start(); for (let i = 1; i <= n; i++) g.dress(i, style); g.step(1 / 30);
  const b = g.boss, f = g.fight, team = [...g.players.values()]; b.next = 1e9; for (const p of team) { p.up.fill(0); p.hp = p.maxHp = 1000; }
  const run = s => { for (let i = 0; i < s * 30; i++) { g.pending = 0; g.step(1 / 30); } };
  return { g, b, f, team, run, go: name => BOSSES[MASTER] && f && (MASTERS[name](g, b, team[0])) };
}
import { FIGHTS } from '../src/fights.js';
const MASTERS = FIGHTS[MASTER].attacks;

test('arène : on choisit son style, le boss arrive aussitôt, sans vagues ni surprises', () => {
  const g = new Game(rng(1), ARENA); g.addPlayer(1, 'A', 0); g.addPlayer(2, 'B', 1); g.start();
  expect(g.snapshot().st.wait).toEqual([1, 2]); g.step(1); expect(g.boss).toBe(null);
  g.dress(1, 9); expect(g.styles.wait.has(1)).toBe(true); g.dress(1, 1); g.dress(1, 0); // un seul choix, et valable
  const a = g.players.get(1); for (const i of STYLES[1].gear) expect(a.up[i]).toBe(half(i)); expect(a.maxHp).toBe(PLAYER.hp + 50);
  g.dress(2, CUSTOM, [...STYLES[0].gear.slice(0, 4), ...STYLES[3].gear.slice(4)]); g.step(1 / 30);
  expect(g.boss.type).toBe(FIRST_BOSS + MASTER); expect(g.snapshot().st).toBe(undefined); g.boss.next = 1e9; for (let i = 0; i < 900; i++) { g.pending = 0; for (const p of g.players.values()) p.hp = 1e4; g.step(1 / 30); }
  expect(g.zombies.length).toBe(1); expect(g.event).toBe(null); expect(g.ride ?? g.gag).toBe(null);
  const late = g.addPlayer(3, 'C', 2); expect(late.up.filter(Boolean).length).toBe(8);
  const up = [...a.up]; g.removePlayer(1); expect(g.addPlayer(7, 'A', 0).up).toEqual(up); // reconnexion : même style
});

test('arène : styles de quatre armes et quatre passifs ; sans réponse, un style est donné', () => {
  for (const s of STYLES) expect([s.gear.filter(i => UPGRADES[i].weapon).length, new Set(s.gear).size]).toEqual([4, 8]);
  const mix = STYLES[2].gear; expect(gearOf(CUSTOM, mix)).toEqual(mix);
  for (const bad of [null, [], mix.slice(1), [...mix.slice(1), mix[1]], [...mix.slice(1), UP.snack], [...mix.slice(1), 'x'], [UP.gun, ...mix.slice(0, 4), ...mix.slice(5)]]) expect(gearOf(CUSTOM, bad)).toBe(null);
  const g = new Game(rng(1), ARENA); g.addPlayer(1, 'A', 0); g.start(); for (let i = 0; i < 125 * 30 && g.styles; i++) g.step(1 / 30); expect(g.boss).toBeTruthy();
});

test('arène : un choix de niveau mène droit au pouvoir ultime, parmi son équipement seulement', () => {
  const g = new Game(rng(3), ARENA), p = g.addPlayer(1, 'A', 0); g.start(); g.dress(1, 3); g.step(1 / 30);
  for (let i = 0; i < 8; i++) { const [u] = g.offer(p); expect(STYLES[3].gear).toContain(u); g.apply(p, u); expect(p.up[u]).toBe(UPGRADES[u].max); }
  expect(g.offer(p)).toEqual([UP.snack]); expect(p.maxHp).toBe(200); expect(isUltimate(p, 'spirit')).toBe(true);
});

test("arène : on ne sort jamais du cadran, même avec les baskets au maximum", () => {
  const { g, team: [p], run } = duel(1); p.up[UP.shoes] = 4;
  for (let a = 0; a < 6; a++) { g.setInput(1, Math.cos(a), Math.sin(a)); run(8); expect(Math.hypot(p.x - DISC.x, p.y - DISC.y)).toBeLessThanOrEqual(DISC.r - PLAYER.r + 0.01); }
  expect(MAPS[ARENA].obstacles.length).toBe(0);
});

test('portails : ses feuilles en sortent, et on passe de l\'un à l\'autre', () => {
  const { g, f, team: [p, q], run, go } = duel(); go('portals'); expect(f.gates.length % 2).toBe(0); expect(g.shots.length).toBe(0);
  run(1); const [a] = f.gates, to = a.pair; Object.assign(p, { x: a.x, y: a.y }); Object.assign(q, { x: DISC.x, y: DISC.y + 600 }); g.step(1 / 30); expect([p.x, p.y]).toEqual([to.x, to.y]);
  run(0.3); expect([p.x, p.y]).toEqual([to.x, to.y]); // pas de retour immédiat
  run(1); expect(g.shots.length).toBeGreaterThan(0); run(6); expect(f.gates.length).toBe(0);
  go('call'); run(3); expect(g.zombies.filter(z => z.type < 5).length).toBe(POWERS.call.size(2));
});

test('arrêt du temps : une case éclairée protège, les autres sont figés et ne tirent plus', () => {
  const { g, b, f, team: [p, q], run, go } = duel(); go('stop'); const [t] = f.stop.tiles; Object.assign(p, { x: t.x, y: t.y }); Object.assign(q, { x: DISC.x, y: b.y + 500 }); if (Math.hypot(q.x - t.x, q.y - t.y) < 200) q.x += 260;
  expect(g.snapshot().ft[0]).toBe(TIP.stop); run(POWERS.stop.warn(2) + 0.1); expect(g.snapshot().ft[0]).toBe(TIP.stopped);
  expect(p.held > g.time).toBe(false); expect(q.held > g.time).toBe(true); expect(q.heldAs).toBe(HELD.frozen); g.setInput(2, 1, 0); const x = q.x; run(1.5); expect(q.x).toBe(x); expect(g.shots.length).toBeGreaterThan(0);
  run(3); expect(f.stop).toBe(null); expect(q.x).toBeGreaterThan(x); expect(q.hp).toBeLessThan(1000);
});

test('retour en arrière : sabliers cassés, il est sonné ; sinon il regagne de la vie', () => {
  let { g, b, f, run, team } = duel(); b.hp = b.max * 0.6; run(0.1); const glasses = () => g.zombies.filter(z => z.type === BONE && z.hp > 0); expect(glasses().length).toBe(3); expect(g.snapshot().ft[0]).toBe(TIP.rewind);
  for (const z of glasses()) g.hit(z, 1e6, team[0]); run(0.1); expect(f.daze).toBeGreaterThan(4); expect(b.hp).toBeLessThanOrEqual(b.max * 0.6);
  ({ g, b, f, run, team } = duel()); b.hp = b.max * 0.6; run(0.1); g.hit(glasses()[0], 1e6, team[0]); run(POWERS.rewind.time(2)); expect(b.hp / b.max).toBeCloseTo(0.6 + 2 * POWERS.rewind.heal, 2); expect(glasses().length).toBe(0); expect(f.rewind).toBe(null);
});

test('aiguilles géantes : elles blessent qui reste sur place, pas qui tourne avec elles', () => {
  const { g, f, team: [p, q], run, go } = duel(); go('hands'); run(POWERS.hands.warn); const s = f.sweep;
  Object.assign(q, { x: DISC.x + 200 * Math.cos(f.a - s.dir * 0.3), y: DISC.y + 200 * Math.sin(f.a - s.dir * 0.3) }); // derrière la grande
  Object.assign(p, { x: DISC.x + 600 * Math.cos(f.a + s.dir * 0.8), y: DISC.y + 600 * Math.sin(f.a + s.dir * 0.8) }); // sur son passage
  run(3); expect(p.hp).toBeLessThan(1000); expect(q.hp).toBe(1000); run(7); expect(f.sweep).toBe(null);
});

test('« Justifiez votre journée ! » : la bonne case suffit, sinon on perd un quart de sa vie', () => {
  const { g, f, team: [p, q], run, go } = duel(); go('justify'); const [, boxes, who, from] = g.snapshot().ft[5]; expect(from).toBe(4); expect(TASKS[from].text).toContain('déclarer ton temps');
  for (const o of boxes) expect(Math.hypot(o[0] - DISC.x, o[1] - DISC.y)).toBeLessThan(DISC.r - POWERS.justify.r + 1);
  const o = f.hours.boxes[who[0][1]]; Object.assign(p, o); const away = f.hours.boxes[(who[1][1] + 2) % 4]; Object.assign(q, away); run(0.1); expect(f.hours.who.get(1)).toBe(-1); run(8); expect(f.hours).toBe(null); expect(p.hp).toBe(1000); expect(q.hp).toBe(750);
});

test('la boucle : trois jours, un seul est le vrai', () => {
  const { g, b, f, run, go, team } = duel(); go('loop'); const copies = () => g.zombies.filter(z => z.type === COPY && z.hp > 0); expect(copies().length).toBe(2); expect([b.s, ...copies().map(z => z.s)].sort()).toEqual([2, 3, 4]);
  run(1.5); const hp = b.hp; g.hit(b, 100, team[0]); expect(b.hp).toBeLessThan(hp); g.hit(copies()[0], 1, team[0]); expect(copies().length).toBe(1); run(11); expect(copies().length).toBe(0); expect(f.holo <= 0).toBe(true);
});

test("arène : les six pouvoirs servent tous, le battre gagne la partie", () => {
  const g = new Game(rng(8), ARENA), p = g.addPlayer(1, 'A', 0), seen = new Set(); g.start(); g.dress(1, 0); g.step(1 / 30); p.up.fill(0); const b = g.boss;
  for (let i = 0; i < 200 * 30; i++) { p.hp = p.maxHp = 1e6; g.choice = null; b.hp = Math.max(1, b.hp - b.max / 6000); g.step(1 / 30); const [t] = g.snapshot().ft; seen.add(t); }
  for (const t of ['portal', 'stop', 'stopped', 'rewind', 'hands', 'hours', 'loop']) expect([t, seen.has(TIP[t])]).toEqual([t, true]);
  p.up[UP.gun] = 6; b.hp = 0; g.step(1 / 30); expect([g.phase, g.won]).toEqual(['over', true]);
});

test("seule l'arène du Maître du Temps est fermée au départ ; finir la caverne de Gryzzly l'ouvre, pour de bon", () => {
  const file = join(mkdtempSync(join(tmpdir(), 'oss-')), 'classement.json'), records = new Records(file), room = new Room(false, true, records), out = []; room.close();
  const m = room.connect(s => out.push(JSON.parse(s))); room.receive(m, { t: 'join', name: 'A', map: ARENA, v: 1 }); expect(room.game.map).toBe(0); expect(out.findLast(q => q.t === 'r').arena).toBe(false);
  for (const i of MAPS.keys()) { room.receive(m, { t: 'map', map: i }); expect(room.game.map).toBe(i === ARENA ? 0 : i); }
  const beat = (map, type) => { room.receive(m, { t: 'map', map }); room.receive(m, { t: 'ready', on: true }); room.receive(m, { t: 'start' }); const tick = () => { room.last -= 40; room.update(); }; tick(); room.receive(m, { t: 'skip' }); tick(); room.receive(m, { t: 'style', i: 0 }); tick(); expect(room.game.boss.type).toBe(type); room.game.boss.hp = 0; tick(); };
  beat(CAVE, FIRST_BOSS + BEAR); expect(room.game.won).toBe(true); expect(out.filter(q => q.t === 'arena').length).toBe(1); expect(out.findLast(q => q.t === 'r').arena).toBe(true);
  expect(new Records(file).arena).toBe(true); room.game.phase = 'over'; room.receive(m, { t: 'map', map: ARENA }); expect(room.game.map).toBe(ARENA);
});

test('victoire : cinématique pour tous, que chacun peut passer, puis le classement', () => {
  const out = [], records = new Records(); records.unlock(); const room = new Room(false, true, records); room.close(); const ms = [0, 1].map(() => room.connect(s => out.push(JSON.parse(s)))); for (const m of ms) { room.receive(m, { t: 'join', name: 'P' + m.id, map: ARENA, v: 1 }); room.receive(m, { t: 'ready', on: true }); }
  const tick = () => { room.last -= 40; room.update(); return out.findLast(m => m.t === 's'); };
  room.receive(ms[0], { t: 'start' }); expect(tick().intro).toBeTruthy(); for (const m of ms) room.receive(m, { t: 'skip' }); expect(tick().intro).toBe(undefined);
  for (const [i, m] of ms.entries()) room.receive(m, { t: 'style', i }); tick(); room.game.boss.hp = 0; let s = tick(); expect([s.phase, s.won, !!s.outro]).toEqual(['over', true, true]);
  room.receive(ms[0], { t: 'skip' }); expect(tick().outro[1]).toBe(1); room.receive(ms[1], { t: 'skip' }); expect(tick().outro).toBe(undefined); expect(out.some(m => m.t === 'rank')).toBe(true);
});

test("arène : introduction et « Déconnexion », répliques qui tiennent dans le temps", () => {
  for (const f of [TALES[ARENA], FINALES[ARENA]]) for (let t = 0; t < f.time; t += 0.1) {
    const o = f.scene(t); if (o.line) expect(f.speaker(o.line.who, t, 'Léa')).toBeTruthy(); for (const v of [...o.cam, o.dark, o.shake, o.master?.x, ...[...Array(8).keys()].flatMap(i => { const c = o.crew(i); return [c.x, c.y, c.z, c.yaw]; })]) expect(Number.isFinite(v)).toBe(true);
  }
  expect(FINALES[ARENA].scene(1).line.text).toBe(BOSSES[MASTER].last);
});
