// La salle des serveurs : visée du joueur, baies qui arrêtent les tirs, câbles, pannes et mises à jour.
import { ARSENAL } from '../src/arsenal.js';
import { test, expect } from 'bun:test';
import { Game } from '../src/sim.js';
import { MAPS, SERVERS, CABLES } from '../src/maps.js';
import { PLAYER } from '../src/shared.js';
import { UPGRADES, UP } from '../src/upgrades.js';
import { EVENT } from '../src/events.js';
import { OUTAGE, CABLE, WIRE, PATCH, TOOLS, reach, sees, tall, toCable, outage } from '../src/servers.js';
import { createImpacts } from '../public/impacts.js';

const rng = seed => () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const room = (seed = 3, n = 1) => { const g = new Game(rng(seed), SERVERS), ps = Array.from({ length: n }, (_, i) => g.addPlayer(i + 1, 'ABCDEFGH'[i], 0)); g.start(); g.toSpawn = 0; g.waveLeft = 1e9; g.eventIn = 1e9; g.srv.nextOut = g.srv.nextPatch = 1e9; for (const w of g.srv.wires) w.left = 1e9; g.zombies = []; return [g, ...ps]; };
const run = (g, s) => { for (let i = 0; i < s * 30; i++) g.step(1 / 30); };
const foe = (g, x, y, hp = 1000) => { const z = { id: g.nextId++, type: 0, x, y, hp, max: hp, cool: 0, stun: 1e9 }; g.zombies.push(z); return z; };

test('le pistolet ne tire que clic appuyé, et seulement là où on regarde', () => {
  const [g, p] = room(); expect(p.up[UP.gun]).toBeGreaterThan(0); for (const i of UPGRADES.keys()) if (i !== UP.gun) p.up[i] = 0;
  const open = { x: 1200, y: 1000 }; Object.assign(p, open); const z = foe(g, 1320, 1000), back = foe(g, 1080, 1000);
  g.setAim(1, 0, false); run(g, 2); expect(z.hp).toBe(1000);
  g.setAim(1, 0, true); run(g, 2); expect(z.hp).toBeLessThan(1000); expect(back.hp).toBe(1000); expect(p.view.hits).toBeGreaterThan(0);
  const hp = z.hp; g.setAim(1, Math.PI, true); run(g, 0.2); run(g, 2); expect(back.hp).toBeLessThan(1000); expect(hp - z.hp).toBeLessThan(60);
});

test('une visée absurde envoyée par un navigateur est ignorée', () => {
  const [g, p] = room(); g.setAim(1, 1, true); for (const a of [NaN, Infinity, 'x', null, undefined, {}]) { g.setAim(1, a, true); expect(Number.isFinite(p.aim)).toBe(true); }
  g.setAim(99, 1, true);
});

test('une baie arrête les tirs et la vue, un pupitre non', () => {
  const { obstacles } = MAPS[SERVERS], f = obstacles.find(tall), low = obstacles.find(o => o.kind === 'console');
  const y = f.y + f.h / 2; expect(sees({ x: f.x - 40, y }, { x: f.x + f.w + 40, y }, [f])).toBe(false); expect(reach({ x: f.x - 40, y }, 0, 900, [f])).toBeCloseTo(40);
  expect(sees({ x: low.x - 40, y: low.y + 9 }, { x: low.x + low.w + 40, y: low.y + 9 }, [low])).toBe(true);
  const [g, p] = room(), rack = obstacles.find(o => o.kind === 'server' && o.w < o.h); for (const i of UPGRADES.keys()) if (i !== UP.gun) p.up[i] = 0;
  Object.assign(p, { x: rack.x - 40, y: rack.y + rack.h / 2 }); const z = foe(g, rack.x + rack.w + 40, p.y); g.setAim(1, 0, true); run(g, 3); expect(z.hp).toBe(1000);
});

test('un câble prévient, puis électrocute joueurs et zombies, sans jamais tuer un joueur', () => {
  const [g, p] = room(), c = CABLES[0], x = (c.x1 + c.x2) / 2, y = (c.y1 + c.y2) / 2, w = g.srv.wires[0]; expect(toCable({ x, y }, c)).toBeCloseTo(0);
  const far = CABLES.map((q, i) => i).sort((i, j) => toCable({ x, y }, CABLES[j]) - toCable({ x, y }, CABLES[i]))[0], d = CABLES[far], zx = (d.x1 + d.x2) / 2, zy = (d.y1 + d.y2) / 2;
  Object.assign(p, { x, y, safe: 0, hp: 3 }); p.up.fill(0); const z = foe(g, zx, zy); z.stun = 0;
  w.left = 0.01; run(g, 0.3); expect(w.state).toBe(WIRE.warn); expect(p.hp).toBeCloseTo(3); expect(z.hp).toBe(1000);
  Object.assign(z, { x: zx, y: zy }); p.hp = 3; for (const q of [w, g.srv.wires[far]]) { q.state = WIRE.live; q.left = CABLE.live; } g.step(1 / 30);
  expect(p.alive).toBe(true); expect(p.hp).toBeGreaterThanOrEqual(1); expect(p.hp).toBeLessThan(3); expect(z.hp).toBeLessThan(1000); expect(z.stun).toBeGreaterThan(g.time);
});

test('la panne éteint la salle, coupe les câbles, puis tout revient', () => {
  const [g] = room(); g.srv.nextOut = 0.01; run(g, 0.1); expect(g.snapshot().sv[0]).toBe(1); expect(outage(g)).toBe(false);
  g.srv.wires[0].state = WIRE.live; run(g, OUTAGE.warn + 0.2); expect(g.snapshot().sv[0]).toBe(2); expect(g.srv.wires.every(w => w.state === WIRE.idle)).toBe(true);
  run(g, OUTAGE.last); expect(g.snapshot().sv[0]).toBe(0);
});

test("la mise à jour bloque une arme, jamais la seule, et la rend ensuite", () => {
  const [g, p, q] = room(3, 2); p.up.fill(0); q.up.fill(0); p.up[UP.gun] = q.up[UP.gun] = 1; q.up[UP.pda] = 1;
  g.srv.nextPatch = 0.01; run(g, 0.1); expect(p.view.patch).toBe(-1); expect([UP.gun, UP.pda]).toContain(q.view.patch); expect(g.snapshot().sv[3]).toBe(PATCH.last);
  q.view.patch = UP.gun; q.up[UP.pda] = 0; Object.assign(q, { x: 1200, y: 1000 }); Object.assign(p, { x: 200, y: 1400 }); const z = foe(g, 1320, 1000); g.setAim(2, 0, true); run(g, 2); expect(z.hp).toBe(1000);
  run(g, PATCH.last + 1); expect(q.view.patch).toBe(-1); expect(z.hp).toBeLessThan(1000);
});

test('la partie est gagnée une fois le Serveur central détruit, pas à la fin d’une vague', () => {
  const [g, p] = room(); g.wave = 12; g.waveLeft = 0.05; p.safe = 1e9; run(g, 0.5); expect(g.phase).toBe('play'); expect(g.wave).toBe(13);
  g.wave = 15; g.bossDue = 23; g.zombies = []; g.spawnBoss([p]); g.fight.disks = 1; g.boss.hp = 1; g.fight.daze = 1; g.hit(g.boss, 9, p); run(g, 0.1); expect(g.won).toBe(true); expect(g.phase).toBe('over');
});

test("ni l'extinction des feux ni l'exercice incendie n'arrivent dans cette salle", () => {
  for (let s = 1; s < 60; s++) { const [g, p] = room(s); p.safe = 1e9; g.eventIn = 0; run(g, 0.2); expect([EVENT.blackout, EVENT.drill]).not.toContain(g.event?.kind); }
});

test('un zombie lève les bras avant de frapper, et manque son coup si on recule', () => {
  const [g, p] = room(); p.up.fill(0); Object.assign(p, { x: 1200, y: 1000, safe: 0 }); g.setAim(1, 0, false); const z = foe(g, 1228, 1000); z.stun = 0;
  g.step(1 / 30); expect(z.wind).toBeGreaterThan(g.time); expect(p.hp).toBe(p.maxHp); expect(g.snapshot().z.find(e => e[0] === z.id)[5]).toBe(21);
  p.x = 1050; run(g, 0.35); expect(p.hp).toBe(p.maxHp); expect(z.wind).toBe(0);
  Object.assign(z, { x: p.x + 28, y: p.y, cool: 0 }); p.view.next = 0; run(g, 0.5); const front = p.maxHp - p.hp; expect(front).toBeGreaterThan(0);
  const [h, q] = room(); q.up.fill(0); Object.assign(q, { x: 1200, y: 1000, safe: 0 }); h.setAim(1, Math.PI, false); foe(h, 1228, 1000).stun = 0; run(h, 0.5); expect(q.maxHp - q.hp).toBeGreaterThan(0); expect(q.maxHp - q.hp).toBeLessThan(front);
});

test('une foule ne frappe pas tout le monde à la fois', () => {
  const [g, p] = room(); p.up.fill(0); Object.assign(p, { x: 1200, y: 1000, safe: 0 }); g.setAim(1, 0, false); for (let i = 0; i < 8; i++) foe(g, 1200 + Math.cos(i * 0.785) * 28, 1000 + Math.sin(i * 0.785) * 28).stun = 0;
  g.step(1 / 30); expect(g.zombies.filter(z => z.wind > 0)).toHaveLength(1);
});

test('chaque arme envoie son choc au navigateur, une seule fois, et le dernier est signalé', () => {
  const [g, p] = room(); p.up.fill(0); p.up[UP.gun] = 1; Object.assign(p, { x: 1200, y: 1000, safe: 1e9 }); g.setAim(1, 0, true); const z = foe(g, 1300, 1000, 1000); z.max = 1000; let seen = [];
  for (let i = 0; i < 40; i++) { g.step(1 / 30); seen.push(...g.snapshot().sv[5]); } expect(seen.length).toBeGreaterThan(0); expect(seen[0][0]).toBe(z.id); expect(TOOLS[seen[0][4]]).toBe('gun'); expect(seen[0][5]).toBe(1); expect(Math.abs(seen[0][3])).toBeLessThan(0.3); expect(seen.every(b => !b[7])).toBe(true);
  expect(z.x).toBeGreaterThan(1300); z.hp = 1; seen = []; for (let i = 0; i < 40; i++) { g.step(1 / 30); seen.push(...g.snapshot().sv[5]); } expect(seen.filter(b => b[0] === z.id && b[7])).toHaveLength(1); expect(g.snapshot().sv[5]).toHaveLength(0);
  for (const k of ARSENAL.serveurs.weapons) expect(TOOLS).toContain(k);
});

test('à l\'écran, un zombie battu laisse un corps qui disparaît, et les dégâts s\'additionnent', () => {
  const h = createImpacts(), row = (dmg, dead) => [7, 100, 0, 0, TOOLS.indexOf('roll'), 1, dmg, dead, 0, 0];
  h.add([row(12, 0)], 1000, 1); expect(h.react(7, 1060, 100, 0, Math.atan2(-1, 0)).lie).toBeLessThan(-0.2); expect(h.dead(7)).toBe(false);
  h.add([row(9, 1)], 1200, 1); expect(h.nums(1210)).toHaveLength(1); expect(h.nums(1210)[0].dmg).toBe(21); expect(h.dead(7)).toBe(true); expect(h.combo).toBe(1);
  const [b] = h.bodies(1900); expect(b.x).toBeGreaterThan(130); expect(Math.abs(b.lie)).toBeGreaterThan(1.3); expect(h.bodies(3100)).toHaveLength(0);
});

// --- Le saut, avec la barre d'espace
import { HOP, TOPS, newHop, stepHop } from '../src/hop.js';
const leap = (g, p) => { g.setAim(p.id, p.aim, false, p.view.leap < 0 ? 0 : p.view.leap); g.setAim(p.id, p.aim, false, p.view.leap + 1); };

test('Espace fait sauter : on monte à un mètre environ, on retombe, et un seul appui ne fait qu\'un saut', () => {
  const [g, p] = room(); Object.assign(p, { x: 1200, y: 1000, safe: 1e9 }); run(g, 0.2); expect(p.view.hop.h).toBe(0);
  leap(g, p); let top = 0, n = 0; while (n++ < 60) { g.step(1 / 30); top = Math.max(top, p.view.hop.h); } expect(top).toBeGreaterThan(1.05); expect(top).toBeLessThan(1.3); expect(p.view.hop).toMatchObject({ h: 0, on: true });
  run(g, 1); expect(p.view.hop.h).toBe(0); leap(g, p); run(g, 0.2); expect(p.view.hop.on).toBe(false); expect(g.snapshot().sv[4][0].slice(6)).toEqual([Math.round(p.view.hop.h * 100), 1]);
  for (const j of [NaN, 'x', null, {}, -5, 1.5]) g.setAim(1, 0, false, j); run(g, 1); expect(Number.isFinite(p.view.hop.h)).toBe(true);
});

test('un saut passe au-dessus d\'un câble sous tension et par-dessus une batterie, jamais à travers une baie', () => {
  const [g, p] = room(), c = CABLES[0], x = (c.x1 + c.x2) / 2, y = (c.y1 + c.y2) / 2; p.up.fill(0); Object.assign(p, { x, y, safe: 0 }); leap(g, p); run(g, 0.1); expect(p.view.hop.h).toBeGreaterThan(HOP.cable);
  Object.assign(g.srv.wires[0], { state: WIRE.live, left: 9 }); p.x = x; p.y = y; g.step(1 / 30); expect(p.hp).toBe(p.maxHp); run(g, 1); expect(p.hp).toBeLessThan(p.maxHp);
  const { obstacles } = MAPS[SERVERS], low = obstacles.find(f => f.kind === 'ups'), cross = jump => { const [h, q] = room(); q.safe = 1e9; Object.assign(q, { x: low.x + low.w / 2, y: low.y - PLAYER.r - 25 }); h.setInput(1, 0, 1); if (jump) leap(h, q); run(h, 0.75); return q.y; };
  expect(cross(false)).toBeLessThan(low.y); expect(cross(true)).toBeGreaterThan(low.y + low.h / 2);
  const rack = obstacles.find(f => f.kind === 'server' && f.w > f.h), [h, q] = room(); q.safe = 1e9; Object.assign(q, { x: rack.x + rack.w / 2, y: rack.y - PLAYER.r - 5 }); h.setInput(1, 0, 1); for (let i = 0; i < 4; i++) { leap(h, q); run(h, 0.7); } expect(q.y).toBeLessThan(rack.y);
});

test('sur le pupitre on reste debout, les zombies y mordent encore, et on en redescend', () => {
  const [g, p] = room(), desk = MAPS[SERVERS].obstacles.find(f => f.kind === 'console'); p.up.fill(0); Object.assign(p, { x: desk.x + desk.w / 2, y: desk.y + desk.h + PLAYER.r + 12, safe: 1e9 }); g.setInput(1, 0, -1); leap(g, p); run(g, 0.4); g.setInput(1, 0, 0); run(g, 1);
  expect(p.view.hop).toMatchObject({ h: TOPS.console, on: true }); expect(p.y).toBeLessThan(desk.y + desk.h); const at = { x: p.x, y: p.y }; run(g, 2); expect({ x: p.x, y: p.y }).toEqual(at);
  p.safe = 0; const z = foe(g, p.x, desk.y + desk.h + 30); z.stun = 0; run(g, 8); expect(p.hp).toBeLessThan(p.maxHp); g.zombies = [];
  g.setInput(1, 0, 1); run(g, 1.2); expect(p.view.hop).toMatchObject({ h: 0, on: true }); expect(p.y).toBeGreaterThan(desk.y + desk.h);
});

test('le saut est le même à 30 ou à 144 images par seconde', () => {
  const peak = dt => { const q = newHop(), o = { x: 1200, y: 1000 }; q.buf = HOP.early; let top = 0, t = 0; do { stepHop(q, o, [], dt); top = Math.max(top, q.h); t += dt; } while (!q.on && t < 2); return [top, t]; };
  const [a, s] = peak(1 / 30), [b, u] = peak(1 / 144); expect(Math.abs(a - b)).toBeLessThan(0.05); expect(Math.abs(s - u)).toBeLessThan(0.05);
});
