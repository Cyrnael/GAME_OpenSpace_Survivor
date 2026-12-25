// La chambre froide et le Yétiquette.
import { test, expect } from 'bun:test';
import { Game } from '../src/sim.js';
import { PLAYER, FIRST_BOSS, ZOMBIES, WORLD } from '../src/shared.js';
import { UP } from '../src/upgrades.js';
import { MAPS, COLD, STATIONS, PORTALS, PROBES, PRINTER } from '../src/maps.js';
import { BATTERY, STICKER, CHAIN, HEATER, STATE, ICE, PORTAL } from '../src/cold.js';
import { YETI, BOSSES } from '../src/bosses.js';
import { rareWave, GRYZZLY, TIP } from '../src/fights.js';
import { YETI_FIGHT, sheltered } from '../src/yeti.js';

const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// Une partie sans vagues ni événements : on observe une règle à la fois.
function quiet(n = 1, seed = 4) {
  const g = new Game(rng(seed), COLD); for (let i = 1; i <= n; i++) g.addPlayer(i, 'P' + i, i - 1); g.start();
  g.toSpawn = 0; g.waveLeft = 1e9; g.eventIn = 1e9; g.level = 999; g.zombies = [{ id: 9999, type: 0, x: 30, y: 30, hp: 1e9, max: 1e9, cool: 1e9, stun: 1e9 }];
  const team = [...g.players.values()]; for (const [i, p] of team.entries()) { p.up.fill(0); Object.assign(p, { x: 1200 + i * 40, y: 640 }); }
  g.step(1 / 30); g.cold.next = 1e9; g.cold.labels = []; g.cold.printer.left = 1e9;
  return { g, team, a: team[0], run: s => { for (let i = 0; i < s * 30; i++) g.step(1 / 30); } };
}
const free = (q, m) => MAPS[COLD].obstacles.every(f => Math.hypot(q.x - Math.max(f.x, Math.min(q.x, f.x + f.w)), q.y - Math.max(f.y, Math.min(q.y, f.y + f.h))) >= m);

test('chambre froide : portiques et sondes sont accessibles, les stations sont à portée', () => {
  for (const q of [...PORTALS, ...PROBES]) expect(free(q, 46)).toBe(true);
  for (const s of STATIONS) expect([[0, 60], [0, -60], [70, 0], [-70, 0]].some(([x, y]) => { const q = { x: s.x + x, y: s.y + y }; return q.y > 16 && q.y < WORLD.h - 16 && free(q, PLAYER.r) && Math.hypot(x, y) < BATTERY.r; })).toBe(true);
});

test('sol verglacé : on démarre et on s’arrête en glissant, moins près de l’imprimante', () => {
  const slide = at => { const { g, a, run } = quiet(); Object.assign(a, at); g.setInput(1, 1, 0); run(1); g.setInput(1, 0, 0); const x = a.x; run(1.5); return a.x - x; };
  const ice = slide({ x: 300, y: 720 }), dry = slide({ x: 1020, y: 700 }); expect(ice).toBeGreaterThan(40); expect(ice).toBeLessThan(90); expect(dry).toBeGreaterThan(5); expect(dry).toBeLessThan(ice / 2);
});

test('batterie : le froid la vide, les armes ralentissent, une station la recharge et l’imprimante la garde', () => {
  const { g, a, run } = quiet(); Object.assign(a, { x: 300, y: 720 }); run(BATTERY.last / 2); expect(a.cold.bat).toBeCloseTo(0.5, 1); run(BATTERY.last / 2 + 2); expect(a.cold.bat).toBe(0);
  const shots = bat => { const { g, a } = quiet(); Object.assign(a, { x: 1200, y: 90 }); a.up[UP.gun] = 1; g.zombies = [{ id: 1, type: 0, x: 1400, y: 90, hp: 1e9, max: 1e9, cool: 1e9, stun: 1e9 }]; const seen = new Set(); for (let i = 0; i < 300; i++) { a.cold.bat = bat; g.step(1 / 30); for (const b of g.bullets) seen.add(b.id); } return seen.size; };
  const full = shots(1), empty = shots(0); expect(empty / full).toBeGreaterThan(0.5); expect(empty / full).toBeLessThan(0.7);
  Object.assign(a, { x: STATIONS[2].x, y: STATIONS[2].y + 60 }); run(BATTERY.fill + 0.2); expect(a.cold.bat).toBe(1);
  Object.assign(a, { x: PRINTER.x, y: PRINTER.y + 100, hp: 40 }); run(5); expect(a.cold.bat).toBe(1); expect(a.hp).toBeGreaterThan(50);
});

test('étiquette : elle retient joueurs et zombies, puis se décolle et va ailleurs', () => {
  const { g, a, run } = quiet(); g.step(1 / 30); g.cold.labels = [{ id: 1, x: 300, y: 740, a: 0, uses: 2 }];
  Object.assign(a, { x: 300, y: 740, vx: 0 }); g.setInput(1, 1, 0); g.step(1 / 30); const x = a.x; run(STICKER.held - 0.1); expect(a.x).toBeCloseTo(x, 1); expect(g.snapshot().p[0][13]).toBe(4); run(1); expect(a.x).toBeGreaterThan(x + 60);
  const z = { id: 5, type: 0, x: 310, y: 740, hp: 50, max: 50, cool: 9 }; g.zombies.push(z); g.step(1 / 30); expect(z.stun).toBeGreaterThan(g.time + 1); expect(g.snapshot().z.find(e => e[0] === 5)[5]).toBe(10);
  expect(g.cold.labels[0].back).toBeGreaterThan(g.time); run(STICKER.back + 0.5); expect(g.cold.labels[0].uses).toBeGreaterThan(0); expect(Math.hypot(g.cold.labels[0].x - 300, g.cold.labels[0].y - 740)).toBeGreaterThan(20);
});
test('étiquettes : elles se posent toujours dans un endroit dégagé', () => {
  for (let s = 0; s < 12; s++) { const g = new Game(rng(s), COLD); g.addPlayer(1, 'A', 0); g.start(); g.step(1 / 30); expect(g.cold.labels.length).toBe(STICKER.count); for (const q of g.cold.labels) expect(free(q, STICKER.r)).toBe(true); }
});

test('portique : il montre un bonus et excite les zombies proches, puis se repose', () => {
  const { g, a, run } = quiet(), q = PORTALS[0], z = { id: 5, type: 0, x: q.x + 300, y: q.y, hp: 1e6, max: 1e6, cool: 1e9 }; g.zombies.push(z); Object.assign(a, { x: q.x, y: q.y }); g.step(1 / 30);
  expect(g.cold.bonus.length).toBe(1); expect(z.lure).toBeGreaterThan(g.time); const b = g.cold.bonus[0]; expect(free(b, PLAYER.r)).toBe(true); expect(Math.hypot(b.x - q.x, b.y - q.y)).toBeGreaterThan(PORTAL.reach);
  a.cold.bat = 0.1; b.kind = 2; Object.assign(a, { x: b.x, y: b.y }); g.step(1 / 30); expect(g.cold.bonus.length).toBe(0); expect(a.cold.bat).toBe(1);
  Object.assign(a, { x: q.x, y: q.y }); run(1); expect(g.cold.bonus.length).toBe(0); expect(g.cold.gates[0]).toBeGreaterThan(g.time);
});

test('chaîne du froid : trois sondes scannées figent les zombies, sinon les blocs de glace se réveillent', () => {
  { const { g, a, run } = quiet(); g.cold.next = 0; g.step(1 / 30); expect(g.snapshot().cd[3][2].length).toBe(3); const z = { id: 5, type: 0, x: 600, y: 720, hp: 50, max: 50, cool: 9 }; g.zombies.push(z);
    for (const o of [...g.cold.chain.probes]) { Object.assign(a, { x: o.x, y: o.y, vx: 0, vy: 0 }); run(CHAIN.scan + 0.1); } expect(g.cold.chain).toBe(null); expect(z.frost).toBeGreaterThan(g.time); expect(g.cold.thaw).toBe(0); }
  { const { g, run } = quiet(2); g.cold.next = 0; g.step(1 / 30); const before = g.zombies.length; run(g.cold.chain.total + 0.1); expect(g.cold.chain).toBe(null); expect(g.zombies.length).toBe(before + 12); expect(g.snapshot().cd[5]).toBe(1); }
});
test('chaîne du froid : le temps donné suffit, même seul', () => {
  for (let s = 0; s < 20; s++) {
    const { g, a } = quiet(1, s); Object.assign(a, { x: 1200, y: 660 }); g.cold.next = 0; g.step(1 / 30); const c = g.cold.chain;
    for (let i = 0; i < 40 * 30 && g.cold.chain; i++) { // chemin simple : on contourne les racks par les bords
      const o = c.probes.filter(q => q.k < 1).sort((m, n) => Math.hypot(m.x - a.x, m.y - a.y) - Math.hypot(n.x - a.x, n.y - a.y))[0]; let best = null; g.flow([o], g.scent); const X = (a.x / 40) | 0, Y = (a.y / 40) | 0;
      for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) { const k = (Y + v) * 60 + X + u; if (X + u < 0 || Y + v < 0 || X + u > 59 || Y + v > 39) continue; if (!best || g.scent[k] < best[0]) best = [g.scent[k], u, v]; }
      const d = Math.hypot(o.x - a.x, o.y - a.y); g.setInput(1, d < 90 ? (o.x - a.x) / 40 : (X + best[1] + 0.5) * 40 - a.x, d < 90 ? (o.y - a.y) / 40 : (Y + best[2] + 0.5) * 40 - a.y); g.step(1 / 30);
    }
    expect([s, c.probes.every(q => q.k === 1)]).toEqual([s, true]);
  }
});

test('imprimante : elle soigne, prévient, puis crache des étiquettes qui brûlent aussi les zombies', () => {
  const { g, a, run } = quiet(); Object.assign(a, { x: 1200, y: 700, hp: 100 }); g.cold.printer.left = 0.1; run(0.2); expect(g.cold.printer.state).toBe(STATE.warn); run(HEATER.warn + 0.1); expect(g.cold.printer.state).toBe(STATE.jam); a.safe = 1e9; a.hp = 50;
  run(1); expect(g.zones.some(q => q.burn)).toBe(true); expect(a.hp).toBe(50); const q = g.zones.find(o => o.burn), z = { id: 7, type: 0, x: q.x, y: q.y, hp: 10, max: 10, cool: 9, stun: 1e9 }; g.zombies.push(z); run(1.3); expect(z.hp).toBeLessThanOrEqual(6.1);
  run(HEATER.jam); expect(g.cold.printer.state).toBe(STATE.warm);
});

// --- Yétiquette -------------------------------------------------------------
function duel(n = 1) { const d = quiet(n); d.g.wave = 5; d.g.bossDue = YETI; d.g.spawnBoss([...d.g.players.values()]); d.b = d.g.boss; d.f = d.g.fight; d.b.next = 1e9; return d; }
test('Yétiquette : trois parties sur dix, dans la chambre froide seulement', () => {
  const r = rng(3); let n = 0; for (let i = 0; i < 6000; i++) if (rareWave(r, COLD)) n++; expect(Math.abs(n / 6000 - GRYZZLY.chance)).toBeLessThan(0.02);
  const { b } = duel(); expect(b.type).toBe(FIRST_BOSS + YETI); expect(b.hp).toBeGreaterThan(100); expect(BOSSES[YETI].line).toBe('Vous allez être étiquetés… et congelés !'); expect(BOSSES[YETI].last).toBe('Rupture… de la chaîne… du froid…');
});
test('Yétiquette : trois étiquettes gèlent un joueur ; un collègue casse la glace, seul on se libère', () => {
  const stick = (g, p) => { for (let i = 0; i < ICE.tags; i++) { p.safe = 0; g.shots.push({ id: 100 + i, x: p.x, y: p.y, a: 0, speed: 0, kind: 7, life: 1, dmg: 1, tag: true }); g.step(1 / 30); } };
  { const { g, a, b, run } = duel(1); Object.assign(b, { x: 2300, y: 1500 }); stick(g, a); expect(a.cold.ice).toBeGreaterThan(0); g.setInput(1, 1, 0); const x = a.x; run(1); expect(a.x).toBe(x); expect(g.snapshot().p[0][13]).toBe(5); run(ICE.solo); expect(a.cold.ice).toBe(0); expect(a.x).toBeGreaterThan(x); }
  { const { g, team: [a, c], b, run } = duel(2); Object.assign(b, { x: 2300, y: 1500 }); Object.assign(c, { x: 1800, y: 700 }); stick(g, a); run(ICE.solo + 1); expect(a.cold.ice).toBeGreaterThan(0); Object.assign(c, { x: a.x + 40, y: a.y }); run(ICE.crack + 0.1); expect(a.cold.ice).toBe(0); expect(a.safe).toBeGreaterThan(g.time); }
});
test('Yétiquette : le blizzard pousse, sauf derrière un rack', () => {
  const { g, team: [a, c], b, f, run } = duel(2); Object.assign(b, { x: 200, y: 340 }); Object.assign(a, { x: 760, y: 340, hp: 100 }); Object.assign(c, { x: 200, y: 700, hp: 100 }); f.wind = { a: 0, left: YETI_FIGHT.wait + YETI_FIGHT.blow };
  expect(sheltered(g.obstacles, a, 0)).toBe(true); expect(sheltered(g.obstacles, c, 0)).toBe(false); const x = a.x, y = c.x; expect(g.snapshot().ft[0]).toBe(TIP.wind); run(3); expect(a.x).toBeCloseTo(x, 0); expect(c.x).toBeGreaterThan(y + 150); expect(c.hp).toBeLessThan(100); run(4); expect(f.wind).toBe(null);
});
test('Yétiquette : il glisse, s’assomme contre un rack et y prend le double', () => {
  const { g, a, b, f, run } = duel(); Object.assign(b, { x: 200, y: 340 }); Object.assign(a, { x: 760, y: 420 }); a.safe = 1e9; b.a = 0; b.warn = 0.3; run(0.2); expect(g.snapshot().ft[0]).toBe(TIP.slide); run(0.5); expect(f.daze).toBeGreaterThan(3); expect(g.snapshot().z.find(e => e[3] === b.type)[5]).toBe(12);
  const hp = b.hp; f.melt = 0; g.hit(b, 10, a); expect(hp - b.hp).toBeCloseTo(20, 5); const x = b.x; run(1); expect(b.x).toBe(x); run(4); expect(f.daze).toBeLessThanOrEqual(0);
});
test('Yétiquette : la chaleur le rétrécit et l’affaiblit ; battu, les batteries sont pleines', () => {
  const { g, a, b, f, run } = duel(); a.safe = 1e9; for (let i = 0; i < 180; i++) { Object.assign(b, { x: 1200, y: 1000 }); g.step(1 / 30); } expect(f.melt).toBe(1); expect(b.big).toBeCloseTo(1 - YETI_FIGHT.small, 5); const hp = b.hp; g.hit(b, 10, a); expect(hp - b.hp).toBeCloseTo(17, 5);
  a.cold.bat = 0.1; b.hp = 0; g.step(1 / 30); expect(g.boss).toBe(null); Object.assign(a, { x: 300, y: 720 }); run(10); expect(a.cold.bat).toBe(1);
});
test('la chambre froide se joue jusqu’au bout sans erreur, avec des nombres valides', () => {
  const g = new Game(rng(11), COLD); for (let i = 1; i <= 3; i++) g.addPlayer(i, 'P' + i, i - 1); g.start(); let t = 0;
  while (g.phase === 'play' && t++ < 30 * 400) { if (g.choice) for (const id of [...g.choice.offers.keys()]) g.pick(id, 0); if (g.wave > 3) g.rareAt = 5; for (const p of g.players.values()) { if (t % 40 === 0) g.setInput(p.id, Math.cos(t + p.id), Math.sin(t * 1.3 + p.id)); if (p.alive) p.hp = Math.max(p.hp, 60); } g.step(1 / 30); if (t % 15 === 0) expect(JSON.stringify(g.snapshot())).not.toContain('null,null'); }
  for (const p of g.players.values()) expect(Number.isFinite(p.x + p.y + p.cold.bat)).toBe(true);
}, 30000);
