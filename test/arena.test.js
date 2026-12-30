import { test, expect } from 'bun:test';
import { Game } from '../src/sim.js';
import { ARENA, CAVE, DISC, MAPS } from '../src/maps.js';
import { MASTER, POWERS, inSlice } from '../src/fights-arene.js';
import { FIRST_BOSS, BONE, COPY, PLAYER } from '../src/shared.js';
import { rolesOf, half, GIFT, ROLE } from '../src/styles.js';
import { UPGRADES, UP, isUltimate } from '../src/upgrades.js';
import { HELD, THING } from '../src/fight-kit.js';
import { TIP, TASKS } from '../src/fights.js';
import { guide } from '../src/guide.js';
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
  const a = g.players.get(1); for (const i of rolesOf(ARENA)[1].gear) expect(a.up[i]).toBe(half(i)); expect(a.maxHp).toBe(PLAYER.hp + 50);
  g.dress(2, 4); expect(g.styles.wait.has(2)).toBe(true); g.dress(2, 0); g.step(1 / 30);
  expect(g.boss.type).toBe(FIRST_BOSS + MASTER); expect(g.snapshot().st).toBe(undefined); g.boss.next = 1e9; for (let i = 0; i < 900; i++) { g.pending = 0; for (const p of g.players.values()) p.hp = 1e4; g.step(1 / 30); }
  expect(g.zombies.length).toBe(1); expect(g.event).toBe(null); expect(g.ride ?? g.gag).toBe(null);
  const late = g.addPlayer(3, 'C', 2); expect(late.up.filter(Boolean).length).toBe(8);
  const up = [...a.up]; g.removePlayer(1); expect(g.addPlayer(7, 'A', 0).up).toEqual(up); // reconnexion : même style
});

test('arène : styles de quatre armes et quatre passifs ; sans réponse, un style est donné', () => {
  for (const map of [ARENA, MAPS.findIndex(m => m.key === 'caverne')]) for (const s of rolesOf(map)) { expect([...s.path].sort()).toEqual([...s.gear].sort()); expect([s.gear.filter(i => UPGRADES[i].weapon).length, new Set(s.gear).size]).toEqual([4, 8]); }
  const g = new Game(rng(1), ARENA); g.addPlayer(1, 'A', 0); g.start(); for (let i = 0; i < 125 * 30 && g.styles; i++) g.step(1 / 30); expect(g.boss).toBeTruthy();
});

test('arène : un choix de niveau mène droit au pouvoir ultime, parmi son équipement seulement', () => {
  const g = new Game(rng(3), ARENA), p = g.addPlayer(1, 'A', 0); g.start(); g.dress(1, 3); g.step(1 / 30);
  for (let i = 0; i < 8; i++) { const [u] = g.offer(p); expect(rolesOf(ARENA)[3].path[i]).toBe(u); g.apply(p, u); expect(p.up[u]).toBe(UPGRADES[u].max); }
  expect(g.offer(p)).toEqual([UP.snack]); expect(p.maxHp).toBe(200); expect(isUltimate(p, 'spirit')).toBe(true);
});

test("arène : on ne sort jamais du cadran, même avec les baskets au maximum", () => {
  const { g, team: [p], run } = duel(1); p.up[UP.shoes] = 4;
  for (let a = 0; a < 6; a++) { g.setInput(1, Math.cos(a), Math.sin(a)); run(8); expect(Math.hypot(p.x - DISC.x, p.y - DISC.y)).toBeLessThanOrEqual(DISC.r - PLAYER.r + 0.01); }
  expect(MAPS[ARENA].obstacles.length).toBe(0);
});

const at = (p, a, d) => Object.assign(p, { x: DISC.x + Math.cos(a) * d, y: DISC.y + Math.sin(a) * d });

test('demi-journée : la moitié rouge explose, un portail mène de l\'autre côté et ne ramène pas', () => {
  const { g, f, team: [p, q], run, go } = duel(); at(p, 0, 300); at(q, 0, 300); go('half'); expect(g.snapshot().ft[0]).toBe(TIP.half); const [red] = f.half.slices; expect(inSlice(red, p)).toBe(true);
  run(1); const door = f.gates.find(o => o.pair), to = door.pair; Object.assign(p, { x: door.x, y: door.y }); g.step(1 / 30); expect([p.x, p.y]).toEqual([to.x, to.y]); expect(inSlice(red, p)).toBe(false); expect(inSlice(red, to)).toBe(false);
  run(3); expect([p.x, p.y]).toEqual([to.x, to.y]); run(3); expect(f.half).toBe(null); expect(p.hp).toBe(1000); expect(q.hp).toBeCloseTo(1000 * (1 - POWERS.half.loss), 0); expect(f.gates.length).toBe(0);
  go('call'); run(3); expect(g.zombies.filter(z => z.type < 5).length).toBe(POWERS.call.size(2));
});

test('quarts d\'heure : les parts rouges explosent, puis ce sont les autres', () => {
  const { f, team: [p, q], run, go } = duel(); go('quarts'); const first = f.quarts.slices, w = Math.PI / 4; at(p, first[0].a, 300); at(q, first[0].a + w, 300); expect([inSlice(first[0], p), first.some(s => inSlice(s, q))]).toEqual([true, false]);
  run(POWERS.quarts.first(2) + 0.1); const once = 1000 * (1 - POWERS.quarts.loss); expect(p.hp).toBeCloseTo(once, 0); expect(q.hp).toBe(1000); expect(f.quarts.slices.some(s => inSlice(s, p))).toBe(false); expect(f.quarts.slices.some(s => inSlice(s, q))).toBe(true);
  run(POWERS.quarts.then[0] + 0.1); expect(p.hp).toBeCloseTo(once, 0); expect(q.hp).toBeCloseTo(once, 0); expect(f.quarts).toBe(null);
});

test('pointeuses : quelqu\'un dans chacune, sinon toute l\'équipe le paie', () => {
  for (const kept of [true, false]) {
    const { f, team, run, go } = duel(4); go('towers'); const { list } = f.towers; expect(list.length).toBe(POWERS.towers.n(4)); for (const p of team) at(p, 0, 0);
    list.forEach((o, i) => { if (kept || i) Object.assign(team[i], { x: o.x, y: o.y }); }); run(POWERS.towers.time(4) + 0.1); expect(f.towers).toBe(null); for (const p of team) expect(p.hp).toBeCloseTo(kept ? 1000 : 1000 * (1 - POWERS.towers.loss), 0);
  }
  const { f, go } = duel(1); go('towers'); expect(f.towers.list.length).toBe(1); // seul, une seule pointeuse
});

test('dossier urgent : posé loin des autres il n\'atteint que son porteur, et laisse une faille qui finit par se refermer', () => {
  for (const far of [true, false]) {
    const { g, f, team, run, go } = duel(2); go('bomb'); const p = f.bombs.list[0].on, q = team.find(o => o !== p); at(p, 0, 600); if (far) at(q, Math.PI, 300); else at(q, 0, 520); expect(g.snapshot().ft[0]).toBe(TIP.bomb);
    run(POWERS.bomb.time(2) + 0.1); expect(f.bombs).toBe(null); expect(p.hp).toBeCloseTo(1000 * (1 - POWERS.bomb.self), 0); expect(q.hp).toBeCloseTo(far ? 1000 : 1000 * (1 - POWERS.bomb.loss), 0); expect(f.rifts.length).toBe(1);
    const hp = p.hp; run(3); expect(p.hp).toBeLessThan(hp); at(p, Math.PI, 300); for (const o of team) o.hp = o.maxHp = 1e6; run(POWERS.bomb.rift.life); expect(f.rifts.length).toBe(0);
  }
});

test('la consigne au sol : suivie, elle évite tout ; sur place, elle le dit', () => {
  const { g, team: [p], run, go } = duel(1), ask = () => { const s = g.snapshot(); return guide({ ft: s.ft, zones: [], zombies: s.z ?? [], team: [{ id: p.id, x: p.x, y: p.y }], me: p.id, at: { x: p.x, y: p.y }, obstacles: [] }); };
  for (const name of ['quarts', 'half', 'towers', 'stop']) {
    at(p, 1, 300); p.hp = 1000; go(name); let ok = false; for (let i = 0; i < 9 * 30; i++) { const w = ask(); if (w?.ok) ok = true; const dx = (w?.x ?? p.x) - p.x, dy = (w?.y ?? p.y) - p.y, d = Math.hypot(dx, dy); g.setInput(1, d > 8 ? dx / d : 0, d > 8 ? dy / d : 0); run(1 / 30); }
    expect([name, ok, p.hp]).toEqual([name, true, 1000]);
  }
});

test('arrêt du temps : une case verte protège, les autres sont figés puis frappés', () => {
  const { g, b, f, team: [p, q], run, go } = duel(); go('stop'); const [t] = f.stop.tiles; Object.assign(p, { x: t.x, y: t.y }); Object.assign(q, { x: DISC.x, y: b.y + 500 }); if (Math.hypot(q.x - t.x, q.y - t.y) < 200) q.x += 260;
  expect(g.snapshot().ft[0]).toBe(TIP.stop); run(POWERS.stop.warn(2) + 0.1); expect(g.snapshot().ft[0]).toBe(TIP.stopped);
  expect(p.held > g.time).toBe(false); expect(q.held > g.time).toBe(true); expect(q.heldAs).toBe(HELD.frozen); g.setInput(2, 1, 0); const x = q.x; run(1.5); expect(q.x).toBe(x);
  run(3); expect(f.stop).toBe(null); expect(q.x).toBeGreaterThan(x); expect(q.hp).toBeCloseTo(1000 * (1 - POWERS.stop.loss), 0); expect(p.hp).toBe(1000);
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

test("arène : tous les pouvoirs servent, un seul grand à la fois, le battre gagne la partie", () => {
  const g = new Game(rng(8), ARENA), p = g.addPlayer(1, 'A', 0), seen = new Set(); g.start(); g.dress(1, 0); g.step(1 / 30); p.up.fill(0); const b = g.boss;
  for (let i = 0; i < 200 * 30; i++) { p.hp = p.maxHp = 1e6; g.choice = null; b.hp = Math.max(1, b.hp - b.max / 6000); g.step(1 / 30); const [t] = g.snapshot().ft, f = g.fight; seen.add(t); expect([f.quarts, f.half, f.sweep, f.towers, f.bombs, f.stop, f.hours, f.rewind].filter(Boolean).length).toBeLessThan(2); }
  for (const t of ['quarts', 'half', 'towers', 'bomb', 'stop', 'stopped', 'rewind', 'hands', 'reverse', 'hours', 'loop']) expect([t, seen.has(TIP[t])]).toEqual([t, true]);
  p.up[UP.gun] = 6; b.hp = 0; g.step(1 / 30); expect([g.phase, g.won]).toEqual(['over', true]);
});

test("seule l'arène du Maître du Temps est fermée au départ ; finir la caverne de Gryzzly l'ouvre, pour de bon", () => {
  const file = join(mkdtempSync(join(tmpdir(), 'oss-')), 'classement.json'), records = new Records(file), room = new Room(false, true, records), out = []; room.close();
  const m = room.connect(s => out.push(JSON.parse(s))); room.receive(m, { t: 'join', name: 'A', map: ARENA, v: 1 }); expect(room.game.map).toBe(0); expect(out.findLast(q => q.t === 'r').arena).toBe(false);
  for (const i of MAPS.keys()) { room.receive(m, { t: 'map', map: i }); expect(room.game.map).toBe(i === ARENA ? 0 : i); }
  const beat = (map, type) => { room.receive(m, { t: 'map', map }); room.receive(m, { t: 'ready', on: true }); room.receive(m, { t: 'start' }); const tick = () => { room.last -= 40; room.update(); }; tick(); room.receive(m, { t: 'skip' }); tick(); room.receive(m, { t: 'style', i: 0 }); tick(); expect(room.game.boss.type).toBe(type); room.game.boss.hp = 0; tick(); };
  beat(CAVE, FIRST_BOSS + BEAR); expect(room.game.won).toBe(true); expect(out.filter(q => q.t === 'arena').length).toBe(1); expect(out.findLast(q => q.t === 'r').arena).toBe(true);
  expect(new Records(file).arena).toBe(true); room.game.phase = 'over'; room.receive(m, { t: 'map', map: ARENA }); expect(room.next.map).toBe(ARENA);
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

test('arène : chaque rôle a son don', () => {
  const start = (n, role) => { const g = new Game(rng(4), ARENA); for (let i = 1; i <= n; i++) g.addPlayer(i, 'P' + i, i); g.start(); for (let i = 1; i <= n; i++) g.dress(i, i === 1 ? role : 0); g.step(1 / 30); g.boss.next = 1e9; return g; };
  const lost = role => { const g = start(1, role), p = g.players.get(1); p.up[UP.epi] = 0; p.hp = 90; p.safe = 0; g.hurt(p, 10); return 90 - p.hp; };
  expect(lost(ROLE.brawler) / lost(ROLE.shooter)).toBeCloseTo(GIFT.tough, 3);
  const dealt = far => { const g = start(1, ROLE.shooter), p = g.players.get(1), z = { type: 0, x: p.x + far, y: p.y, hp: 1e4, max: 1e4 }; g.hit(z, 100, p); return 1e4 - z.hp; };
  expect(dealt(400) / dealt(100)).toBeCloseTo(GIFT.sharp, 3);
  const g = start(2, ROLE.support), [a, b] = [...g.players.values()]; a.up.fill(0); b.hp = 50; for (let i = 0; i < 60; i++) { g.pending = 0; b.x = a.x + 50; b.y = a.y; b.safe = 1e9; g.step(1 / 30); } expect(b.hp).toBeGreaterThan(51);
});
