// La tournée de livraison : le camion, ses réparations, les dangers de la route, le Radar flasheur et son Klaxon.
import { test, expect } from 'bun:test';
import { Game } from '../src/sim.js';
import { ROUTE, BED, MAPS } from '../src/maps.js';
import { BARRIER, FIRST_BOSS, ZOMBIES } from '../src/shared.js';
import { DANGER, DECK, PART, SPOTS, bridgeY, damage, onBed, openDanger, roadGuide } from '../src/road.js';
import { BOSSES, ORDER, RADAR, RARES } from '../src/bosses.js';
import { RELIC, LOOT_OF } from '../src/relics.js';
import { bendOf, floorAt, LOW } from '../public/3d/road.js';
import { LIVRAISON, RUSH, SPIKES, TOW, TOLL, CONVOY } from '../src/fights-livraison.js';
import { TIP } from '../src/tips.js';
import { guide } from '../src/guide.js';
import { THING } from '../src/fight-kit.js';
import { fightView } from '../src/fights.js';
import { roadView } from '../src/road.js';
import { roadAlert } from '../public/road2d.js';
import { BODY, KIT, LAND, LANDS, LANES, OBJ, RAIL, TURBO, WHEEL, drop, hurry, leave, pilot, sit } from '../src/drive.js';

function trip(n = 2) {
  const g = new Game(); g.map = ROUTE; for (let i = 1; i <= n; i++) g.addPlayer(i, 'P' + i, 0); g.start(); g.choice = g.styles = null; g.toSpawn = 0; g.waveLeft = 1e9; g.eventIn = 1e9; g.zombies = []; g.road.next = g.road.nextFork = g.road.row = 1e9; leave(g);
  const ps = [...g.players.values()]; for (const p of ps) { p.up.fill(0); p.safe = 0; } const seen = [];
  const run = (t, each) => { for (let i = 0; i < t * 30; i++) { g.waveLeft = 1e9; g.toSpawn = 1; g.spawnIn = 1e9; g.choice = null; g.step(1 / 30); seen.push(...g.fx.map(f => f[0])); g.fx = []; each?.(); } };
  return { g, ps, run, seen, road: g.road };
}
const put = (p, x, y) => Object.assign(p, { x, y });

test('personne ne quitte le plateau, dans aucune direction', () => {
  const { g, ps: [p], run } = trip(1); for (const [x, y] of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1]]) { g.setInput(p.id, x, y); run(5); expect(onBed(p.x, p.y)).toBe(true); }
});
test('les zombies rejoignent le camion, cassent un côté puis montent ; sans les tuer, ils ne traversent jamais les ridelles', () => {
  const { g, ps, run, seen, road } = trip(2); for (const p of ps) { put(p, 1200, 800); p.hp = p.maxHp = 1e6; } for (let i = 0; i < 12; i++) { const z = g.add(0, { x: 700 + i * 90, y: 1500 }); z.hp = z.max = 1e6; z.out = true; }
  run(40, () => { for (const z of g.zombies) if (z.out) expect(onBed(z.x, z.y)).toBe(false); }); expect(seen).toContain('yk'); expect(seen).toContain('yb'); expect(road.parts.some(q => q.hp < 1)).toBe(true); expect(g.zombies.some(z => !z.out)).toBe(true);
});
test('on répare en restant à côté, plus vite à deux ; moteur cassé, le camion s’arrête puis repart', () => {
  const time = n => { const { g, ps, run, road } = trip(2); for (const p of ps) put(p, 1360, 1090); damage(g, PART.engine, 2); expect(road.stop).toBe(true); run(2); expect(road.speed).toBeLessThan(0.05); for (let i = 0; i < n; i++) put(ps[i], SPOTS[3].x + i * 40 - 20, SPOTS[3].y); let t = 0; while (road.stop && t < 20) { run(0.1); t += 0.1; } run(3); expect(road.speed).toBeGreaterThan(0.55); return t; };
  const one = time(1), two = time(2); expect(one).toBeLessThan(6); expect(two).toBeLessThan(one);
});
test('pont : le camion passe sous l’arche verte, ou toute l’équipe se cogne, sans jamais mourir', () => {
  for (const good of [true, false]) { const { g, ps: [a, b], run, road } = trip(2); openDanger(g, DANGER.bridge); const d = road.danger, lane = good ? d.arg : (d.arg + 1) % 3; put(a, 1360, 1050); put(b, 1040, 1050); b.hp = 3; const hp = a.hp; run(12, () => { road.x = LANES[lane]; }); expect(a.hp === hp).toBe(good); expect(b.alive).toBe(true); expect(road.parts[PART.engine].hp < 1).toBe(!good); expect(road.danger).toBe(null); expect(bridgeY(0)).toBe(BED.y); }
});
test('virage : tout le monde est poussé vers l’extérieur ; on ne tombe que si le côté est cassé', () => {
  for (const broken of [false, true]) { const { g, ps: [p], run, road, seen } = trip(1); openDanger(g, DANGER.bend); const s = road.danger.arg; if (broken) damage(g, s > 0 ? PART.right : PART.left, 2); put(p, 1200 + s * 90, 1060); run(7, () => { road.x = 0; }); expect(seen.includes('yo')).toBe(broken); if (!broken) expect((p.x - 1200) * s).toBeGreaterThan(150); expect(onBed(p.x, p.y)).toBe(true); expect(Math.sign(bendOf([DANGER.bend, 150, s]))).toBe(-s); }
});
test('barrage : détruit ou doublé, rien ; sinon le moteur prend le choc', () => {
  for (const how of ['tirs', 'doublé', 'rien']) { const { g, ps, run, seen, road } = trip(2); openDanger(g, DANGER.block); const z = g.zombies.find(q => q.type === BARRIER); expect(z).toBeTruthy(); for (const p of ps) put(p, 1360, 1090); if (how === 'tirs') { run(2); g.hit(z, 1e6, ps[0]); } run(18, () => { road.x = how === 'doublé' ? 500 : 0; if (!road.danger) road.next = 1e9; }); expect(seen.includes({ tirs: 'yw', doublé: 'dp', rien: 'yc' }[how])).toBe(true); expect(road.parts[PART.engine].hp < 1).toBe(how === 'rien'); expect(g.zombies.some(q => q.type === BARRIER)).toBe(false); }
});
test('Radar flasheur : il reste sur la route, aveugle ceux qui ne se cachent pas, et laisse le Klaxon', () => {
  expect(RARES[ROUTE]).toBe(RADAR); expect(LOOT_OF[FIRST_BOSS + RADAR]).toBe(RELIC.horn);
  const { g, ps: [a, b], run, seen } = trip(2); g.wave = 6; g.bossDue = RADAR; run(0.1); expect(g.boss.type).toBe(FIRST_BOSS + RADAR); g.boss.next = 1e9; run(3); expect(onBed(g.boss.x, g.boss.y)).toBe(false);
  const s = g.boss.x > 1200 ? 1 : -1; Object.assign(g.boss, { x: 1200 + s * 280, y: 940 }); g.fight.flash = 0.05; g.shots = []; put(a, 1200 - s * 62, 940); put(b, 1200 + s * 100, 800); a.hp = b.hp = 100; run(0.2); expect(seen).toContain('yl'); expect(b.blind).toBeGreaterThan(g.time); expect(a.blind > g.time).toBe(false);
  const row = g.snapshot().p.find(p => p[0] === b.id); expect(row[15]).toBe(1); run(3); expect(g.snapshot().p.find(p => p[0] === b.id)[15]).toBe(0);
});
test('Klaxon de 38 tonnes : il souffle ce qui est devant, pas ce qui est derrière', () => {
  const { g, ps: [p], run, seen } = trip(1); put(p, 1200, 800); g.prize(p, RELIC.horn); const [near, back] = [[1300, 800], [1040, 800]].map(([x, y]) => { const z = g.add(0, { x, y }); Object.assign(z, {  out: false, hook: null, hp: 1e4, max: 1e4, stun: 1e9 }); return z; }); p.gold = 0; g.step(1 / 30); expect(g.fx.some(f => f[0] === 'kx')).toBe(true); expect(near.hp).toBeLessThan(1e4); expect(near.x).toBeGreaterThan(1310); expect(back.hp).toBe(1e4);
});
test('affichage : sol en contrebas autour du plateau, bandeau pour chaque danger, consigne pour chaque joueur', () => {
  expect(floorAt(1200, 800)).toBe(0); expect(floorAt(700, 800)).toBe(LOW); const parts = SPOTS.map(() => [100, 0, 0]), rd = d => [0, 100, 0, parts, d, 0, [2, 0, 0, 40, 0, 0, 0, [0, 0, 0, 0, 0], 0], [], 0];
  expect(roadAlert(rd(0))).toBe(null); for (const d of [[1, -200, 0, 0], [2, -100, 1, 0], [3, 300, 0, 50]]) expect(roadAlert(rd(d))).toHaveLength(5); expect(roadAlert([0, 0, 1, parts, 0])[0]).toBe('engine');
  expect(roadGuide(rd([2, -100, 1, 0]), { x: 1350, y: 800 }).look).toBe('danger'); expect(guide({ rd: rd([2, -100, 1, 0]), team: [], me: 2, at: { x: 1350, y: 800 }, obstacles: [] })).toBe(null);
  expect(MAPS[ROUTE].obstacles.hull).toBe(BED); expect(ZOMBIES[BARRIER].speed).toBe(0); expect(BOSSES[RADAR].last.length).toBeGreaterThan(5);
});

// --- Les cinq boss, un combat à la fois : le boss est muet, on lui fait faire une seule attaque.
function duel(n, players = 2) {
  const t = trip(players), { g, ps } = t; for (const p of ps) { put(p, 1200, 800); p.hp = p.maxHp = 1e6; } g.wave = 3; g.bossDue = n; g.spawnBoss(ps); const b = g.boss; b.hp = b.max = 1e5;
  const run = (s, each) => t.run(s, () => { b.next = 1e9; each?.(); }); b.next = 1e9; run(3); t.seen.length = 0;
  const tip = p => guide({ ft: fightView(g), rd: roadView(g), zones: [], zombies: [], team: ps, me: p.id, at: p, obstacles: g.obstacles });
  return { ...t, b, f: g.fight, run, tip, use: name => LIVRAISON[n].attacks[name](g, b, ps[0]) };
}
test('la tournée a ses cinq boss, et le dernier battu donne la victoire', () => {
  expect(ORDER[ROUTE]).toEqual([32, 33, 34, 35, 36]); for (const n of ORDER[ROUTE]) { const { g, b, ps } = duel(n); expect(b.out).toBe(true); g.hit(b, 1e9, ps[0]); for (let i = 0; i < 40; i++) g.hit(b, 1e9, ps[0]); g.step(1 / 30); g.step(1 / 30); expect(g.won).toBe(n === 36); }
});
test('livreur : un colis piégé attrapé à temps repart vers lui et le blesse ; oublié, il explose', () => {
  for (const back of [true, false]) { const { b, f, ps, run, use, seen, tip } = duel(32); use('toss'); expect(f.traps.length).toBeGreaterThan(0); run(RUSH.fall + 0.2); f.traps.length = 1; const [q] = f.traps, hp = ps.map(p => p.hp); expect(tip(ps[0])?.look === 'go' || tip(ps[1])?.look === 'go').toBe(true); for (const p of ps) put(p, q.x, back ? q.y : q.y - RUSH.blast + 30); run(back ? 1 : RUSH.fuse(2)); expect(seen.includes('yr')).toBe(back); expect(b.hp < 1e5).toBe(back); expect(ps.some((p, i) => p.hp < hp[i])).toBe(!back); }
});
test('gendarme : du bon côté, le camion penche et évite les herses ; sinon, la ridelle et l’équipe trinquent', () => {
  for (const good of [true, false]) { const { f, ps, road, run, use, seen } = duel(33); use('spikes'); const s = good ? -f.side : f.side; for (const p of ps) put(p, 1200 + s * 150, 800); run(SPIKES.warn(2) + 0.3); expect(seen.includes('ye')).toBe(good); expect(f.daze > 0).toBe(good); expect(road.parts.some(q => q.hp < 0.95)).toBe(!good); }
});
test('dépanneuse : le câble cède aux coups ou à quelqu’un qui le décroche ; sinon l’arrière est arraché', () => {
  for (const how of ['coups', 'mains', 'rien']) { const { g, b, f, ps, road, run, use, seen } = duel(34); use('hook'); run(0.5); expect(f.cable).toBeTruthy(); if (how === 'coups') { g.hit(b, b.max * TOW.cable * 1.1, ps[0]); expect(b.hp).toBeGreaterThan(b.max * 0.97); } if (how === 'mains') for (const p of ps) put(p, 1200 + p.id * 20 - 30, SPOTS[PART.rear].y); run(TOW.last(2)); expect(seen.includes('yx')).toBe(how !== 'rien'); expect(road.parts[PART.rear].open).toBe(how === 'rien'); expect(road.drag).toBe(0); }
});
test('péage : la cabine devant le camion ouvre la voie, et chaque pièce ramassée l’abîme', () => {
  for (const win of [true, false]) { const { g, b, f, ps, road, run, seen } = duel(35); while (f.fresh || f.daze > 0) run(0.2); f.booths = [1, 1, 1]; f.left = f.total; for (const p of ps) put(p, 1360, 1090); const at = () => { road.x = LANES[2]; road.speed = 1; }; at(); if (win) { g.hit(b, b.max * TOLL.booth(2) * 1.2, ps[0]); expect(f.booths[2]).toBeLessThan(0); expect(f.booths[1]).toBe(1); } run(TOLL.time(2) + 0.5, at); expect(seen.includes(win ? 'yg' : 'yc')).toBe(true); expect(road.parts[PART.engine].hp < 1).toBe(!win); }
  const { f, ps, run } = duel(35); f.booths = [1, 1, 1]; f.fresh = false; f.coin = 99; f.coins = [{ id: 1, kind: THING.coin, x: ps[0].x, y: ps[0].y, r: TOLL.r, left: 5 }]; run(0.1); expect(Math.min(...f.booths)).toBeLessThan(1);
});
test('convoi : on monte sur sa remorque quand il est coincé, on y frappe plus fort, et personne n’y reste', () => {
  const { g, b, f, ps, road, run, seen } = duel(36); while (f.mode !== 1) run(0.1); for (const p of ps) put(p, 1200 - f.side * 100, 800); while (f.mode === 1) run(0.1); expect(seen).toContain('yc'); expect(ps.every(p => p.hp === 1e6)).toBe(true); expect(road.dock).toBe(f.side); const s = f.side;
  g.zombies = [b]; f.clock = 60; put(ps[0], 1200 + s * 170, DECK.y + DECK.h / 2); g.setInput(1, s, 0); run(1.2); g.setInput(1, 0, 0); expect((ps[0].x - 1200) * s).toBeGreaterThan(BED.w / 2); expect((ps[0].x - 1200) * s).toBeLessThan(BED.w / 2 + DECK.w);
  const hit = p => { const hp = b.hp; g.hit(b, 100, p); return hp - b.hp; }; expect(hit(ps[0])).toBeGreaterThan(hit(ps[1]) * 2); f.clock = 0.05; run(0.2); run(CONVOY.leave + 0.3); expect(road.dock).toBe(0); for (const p of ps) expect(onBed(p.x, p.y)).toBe(true);
});
test('la consigne guide vers le bon côté, sans traverser les piles de colis', () => {
  const { g, f, ps, tip, use, run } = duel(33, 1), [p] = ps; use('spikes'); const s = -f.side; leave(g); put(p, 1200 + f.side * 120, 800); g: for (let i = 0; i < 200; i++) { const q = tip(p); if (q?.ok) break g; f.spikes.left = 9; const d = Math.hypot(q.x - p.x, q.y - p.y) || 1; ps[0].x += (q.x - p.x) / d * 6; ps[0].y += (q.y - p.y) / d * 6; run(1 / 30); } expect((p.x - 1200) * s).toBeGreaterThan(90);
});

// --- La conduite.
const press = (g, p, x = 0, y = 0, turbo = false, swap = false) => g.setInput(p.id, x, y, turbo, swap);
test('le volant : on le prend et on le lâche avec E, un collègue le demande, et il se libère si le conducteur tombe', () => {
  const { g, ps: [a, b], run, road } = trip(2); put(a, 1360, 1050); press(g, a, 0, 0, false, true); expect(road.driver).toBe(0); press(g, a); put(a, WHEEL.x, WHEEL.y + 20); press(g, a, 0, 0, false, true); expect(road.driver).toBe(a.id); press(g, a, 1, 0); run(1); expect(a.x).toBe(WHEEL.x); expect(road.x).toBeGreaterThan(80);
  put(b, WHEEL.x, WHEEL.y + 30); press(g, b, 0, 0, false, true); expect(road.driver).toBe(a.id); expect(road.ask.id).toBe(b.id); press(g, a, 0, 0, false, true); run(0.1); expect(road.driver).toBe(b.id); b.hp = 0; b.alive = false; run(0.1); expect(road.driver).toBe(0);
  const solo = new Game(); solo.map = ROUTE; solo.addPlayer(1, 'P', 0); solo.start(); expect(solo.road.driver).toBe(1);
});
test('vitesse : accélérer, freiner, turbo qui se vide ; la vague suit l’allure, et la glissière retient le camion', () => {
  const { g, ps: [p], run, road } = trip(1), at = (x, y, turbo, t) => { road.x = 0; run(t, () => press(g, p, x, y, turbo)); return road.speed; }; sit(g, p); run(0.1); press(g, p); const cruise = at(0, 0, false, 2); expect(at(0, -1, false, 2)).toBeGreaterThan(cruise + 0.15); const fast = hurry(road); expect(at(0, 1, false, 2)).toBeLessThan(0.6); expect(hurry(road)).toBeLessThan(fast); road.gauge = 1; expect(at(0, 0, true, 1.4)).toBeGreaterThan(1.7); run(3, () => press(g, p, 0, 0, true)); expect(road.boost).toBe(false); expect(TURBO.last).toBeLessThan(4);
  run(6, () => press(g, p, 1, 0)); expect(road.x).toBeLessThanOrEqual(RAIL); expect(road.parts[PART.right].hp).toBeLessThan(1);
});
test('obstacles : le choc abîme le moteur, le tremplin passe par-dessus, la boîte à outils répare, un zombie écrasé rapporte', () => {
  const meet = (kind, before) => { const t = trip(1); sit(t.g, t.ps[0]); before?.(t); drop(t.road, kind, 0, 0); t.run(3); return t; };
  expect(meet(OBJ.wreck).road.parts[PART.engine].hp).toBeLessThan(0.9); expect(meet(OBJ.wreck, t => { t.road.air = 1.1; }).road.parts[PART.engine].hp).toBe(1); expect(meet(OBJ.ramp).seen).toEqual(expect.arrayContaining(['dj', 'dl']));
  const fixed = meet(OBJ.tools, t => { damage(t.g, PART.engine, 0.5); }); expect(fixed.road.parts[PART.engine].hp).toBeGreaterThan(0.85); const run = meet(OBJ.walker); expect(run.ps[0].kills).toBe(1); expect(run.seen).toContain('dh');
  for (const k of Object.values(OBJ)) expect(BODY[k]).toBeTruthy();
});
test('le pilote automatique contourne une épave et vise un bonus', () => {
  const { road } = trip(1); drop(road, OBJ.wreck, 0, -400); expect(Math.abs(pilot(road, null))).toBeGreaterThan(0.9); road.things = []; drop(road, OBJ.can, 400, -500); expect(pilot(road, null)).toBe(1);
});
test('bifurcation : la moitié de la route choisit la suite ; une caisse prise améliore le camion et retire l’autre', () => {
  for (const side of [-1, 1]) { const { road, run, seen } = trip(2); road.fork = { y: -200, a: LAND.town, b: LAND.tunnel }; run(2, () => { road.x = side * 400; }); expect(road.land).toBe(side < 0 ? LAND.town : LAND.tunnel); expect(seen).toContain('dv'); }
  const { road, run } = trip(2); drop(road, OBJ.crate, -330, -100, KIT.armour); drop(road, OBJ.crate, 330, -100, KIT.tyres); run(2, () => { road.x = -330; }); expect(road.ups[KIT.armour]).toBe(1); expect(road.ups[KIT.tyres]).toBe(0); expect(road.things.length).toBe(0); expect(LANDS.length).toBe(5);
});
test('améliorations : un boss battu en amène une ; la remorque blindée encaisse, le lance-étiquettes tire seul', () => {
  const { g, road, run, ps } = duel(32); g.hit(g.boss, 1e9, ps[0]); run(0.2); expect(road.due).toBe(1);
  const plain = trip(1), tough = trip(1); tough.road.ups[KIT.armour] = 2; for (const t of [plain, tough]) damage(t.g, PART.left, 0.4); expect(tough.road.parts[0].hp).toBeGreaterThan(plain.road.parts[0].hp);
  const t = trip(1); t.road.ups[KIT.cannon] = 1; put(t.ps[0], 1360, 560); const z = t.g.add(0, { x: 900, y: 900 }); z.out = true; z.hp = z.max = 1e5; t.run(2); expect(z.hp).toBeLessThan(1e5); expect(t.seen).toContain('dt');
});
test('boss au volant : percuter le gendarme, esquiver le convoi, arracher le câble au turbo', () => {
  const ram = duel(33); { const { g, b, road, run, ps } = ram; sit(g, ps[0]); road.x = 0; Object.assign(b, { x: 1200 + 260, y: 760 }); road.vx = 700; const hp = b.hp; run(0.4, () => press(g, ps[0], 1, 1)); expect(b.hp).toBeLessThan(hp); expect(ram.seen).toContain('dB'); }
  { const { f, road, run, seen } = duel(36); while (f.mode !== 1) run(0.1); const s = f.side, x = f.from; run(CONVOY.warn(2) + 0.1, () => { road.x = x - s * 250; }); expect(seen).toContain('yt'); expect(f.mode).toBe(0); expect(f.daze).toBeGreaterThan(0); expect(road.dock).toBe(0); }
  { const { g, f, ps, road, run, use, seen } = duel(34); sit(g, ps[0]); press(g, ps[0]); run(0.1); use('hook'); run(5, () => { road.gauge = 1; road.x = 0; press(g, ps[0], 0, 0, true); }); expect(seen).toContain('yx'); expect(f.cable).toBe(null); }
});
