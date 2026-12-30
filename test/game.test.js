import { ARSENAL, startOf } from '../src/arsenal.js';
import { COMMON } from '../src/upgrades.js';
import { openRoad } from '../src/road.js';
import { test, expect } from 'bun:test';
import { Game } from '../src/sim.js';
import { serve } from '../src/server.js';
import { VERSION, WORLD, PLAYER, MAX_PLAYERS, ZOMBIES, PALLET, BARCODE, DEADZONE, TERMINAL, FIVES, TEMP, DUCK, GIANT, BONE, COPY, GUARD, GHOST, FIRST_BOSS } from '../src/shared.js';
import { hasIcon } from '../public/icons.js';
import { GRYZZLY, rareWave } from '../src/fights.js';
import { BOSSES, ORDER, RARES, BOSS_EVERY, RARE } from '../src/bosses.js';
import { UPGRADES, UP, MAX_WEAPONS, MAX_PASSIVES } from '../src/upgrades.js';
import { JOBS } from '../src/jobs.js';
import { GAPS, DOCKS, LANES, solids, MAPS } from '../src/maps.js';
import { createSound } from '../public/sound.js';
import { EVENT, EVENTS, DRILL, startEvent, eventView } from '../src/events.js';
import { award, STATS, TITLES } from '../src/awards.js';
import { DEVICE } from '../src/devices.js';
import { RIDE, RIDES, groups, planRides, starting } from '../src/traffic.js';
import { GAG, GAGS, LORRY, planGags } from '../src/gags.js';
import { PORTS, BELT, TRACKS, along, slats, under } from '../src/belts.js';
import { openDice, roll } from '../src/dice.js';

function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }
// Joueur simulé : fuit les zombies proches et revient vers le centre.
function flee(g, p) {
  let x = (1200 - p.x) / 500, y = (640 - p.y) / 500;
  for (const z of g.zombies) { const dx = p.x - z.x, dy = p.y - z.y, d = Math.hypot(dx, dy); if (d < 220) { x += dx / d * (220 - d) / 60; y += dy / d * (220 - d) / 60; } }
  g.setInput(p.id, x, y);
}
function play(n, move, seed = 7) {
  const g = new Game(rng(seed));
  for (let i = 1; i <= n; i++) g.addPlayer(i, 'P' + i, i - 1);
  g.start();
  while (g.phase === 'play' && g.time < 1500) { if (g.choice) for (const id of [...g.choice.offers.keys()]) g.pick(id, 0); if (move) for (const p of g.players.values()) flee(g, p); g.step(1 / 30); }
  return g;
}

test('une partie finit toujours, seul ou à plusieurs', () => {
  for (const n of [1, 2, 4, 8]) {
    const still = play(n, false), moving = play(n, true);
    console.log(`${n} joueur(s) : immobiles vague ${still.wave}, ${still.time | 0} s ; mobiles vague ${moving.wave}, ${moving.time | 0} s`);
    expect(still.phase).toBe('over');
    expect(moving.phase).toBe('over');
    expect(still.time).toBeGreaterThan(20); // même sans bouger, on ne tombe pas tout de suite
  }
}, 30000);

test('les zombies contournent les meubles et atteignent un joueur', () => {
  for (const [m, { obstacles }] of MAPS.entries()) for (const f of obstacles) {
    if (f.y + f.h > 1560 || f.y === 0) continue; // collé au bord : rien derrière
    const g = new Game(rng(3), m); const p = g.addPlayer(1, 'A', 0); g.start();
    Object.assign(p, { x: f.x + f.w / 2, y: f.y + f.h + PLAYER.r + 1 }); p.up.fill(0);
    g.toSpawn = 0; g.waveLeft = 1e9;
    g.zombies = [{ id: 1, type: 0, x: f.x + f.w / 2, y: Math.max(20, f.y - 90), hp: 20, max: 20, cool: 0 }];
    let far = () => {}; if (MAPS[m].arena) { const z = g.zombies; g.zombies = []; g.dress(1, 0); g.step(1 / 30); p.up.fill(0); const b = g.boss; g.zombies.push(...z); far = () => { b.next = 1e9; b.x = 1200; b.y = p.y > 800 ? 150 : 1450; }; } // le boss reste à l'écart, sans attaquer
    for (let i = 0; i < 30 * 15; i++) { far(); g.step(1 / 30); }
    expect(p.stats.taken).toBeGreaterThan(0); // l’imprimante de la chambre froide peut l’avoir soigné depuis
  }
});

function calm(seed = 5) { // deux joueurs éloignés, sans menace
  const g = new Game(rng(seed)); const a = g.addPlayer(1, 'A', 0), b = g.addPlayer(2, 'B', 1); g.start();
  g.toSpawn = 0; g.waveLeft = 1e9; g.eventIn = 1e9; g.level = 999; a.up.fill(0); b.up.fill(0);
  g.zombies = [{ id: 1, type: 0, x: 30, y: 30, hp: 1e9, max: 1e9, cool: 1e9 }];
  Object.assign(a, { x: 1200, y: 640 }); Object.assign(b, { x: 700, y: 640 });
  return [g, a, b, s => { for (let i = 0; i < s * 30; i++) { g.zombies.forEach(z => { z.x = z.y = 30; }); g.step(1 / 30); } }];
}

test('à terre une minute, puis mort ; la vague suivante et une reconnexion ne ramènent personne', () => {
  const [g, a, b, run] = calm();
  a.hp = 50; g.hurt(b, 1e4); g.nextWave(); g.toSpawn = 0; g.waveLeft = 1e9;
  expect(b.alive).toBe(false); expect(a.hp).toBe(75);
  run(55); expect(b.dead).toBe(false); expect(g.team).toBe(2);
  g.removePlayer(2); const c = g.addPlayer(3, 'B', 1); expect(c.alive).toBe(false); expect(c.down).toBeLessThan(6);
  run(6); expect(c.dead).toBe(true); expect(g.team).toBe(1);
  Object.assign(a, { x: c.x, y: c.y }); run(5); expect(c.alive).toBe(false);
  g.removePlayer(3); expect(g.addPlayer(4, 'B', 1).dead).toBe(true);
  g.start(); g.phase = 'over'; g.start(); expect([...g.players.values()].every(p => p.alive && !p.dead)).toBe(true);
});

test('une vie du groupe ramène un mort, ou sauve la partie quand tout le monde tombe', () => {
  let [g, a, b, run] = calm();
  g.lives = 1; g.hurt(b, 1e4); run(61); expect(b.alive).toBe(true); expect(g.lives).toBe(0); expect(b.x).toBe(a.x);
  [g, a, b, run] = calm(); g.lives = 1; g.hurt(a, 1e4); g.hurt(b, 1e4); run(0.1);
  expect(g.phase).toBe('play'); expect([a, b].filter(p => p.alive).length).toBe(1); expect(g.lives).toBe(0);
  g.hurt(a, 1e4); expect(a.alive).toBe(true); // protégé juste après son retour
  run(2.1); g.hurt(a, 1e4); g.hurt(b, 1e4); run(0.1); expect(g.phase).toBe('over');
  // Boss battu : une chance sur deux, et la vie sert tout de suite s'il y a un mort.
  let won = 0;
  for (let i = 1; i <= 400; i++) { [g, a, b] = calm(i * 7919); g.boss = { type: FIRST_BOSS, x: 500, y: 500 }; if (i % 2) { b.alive = false; b.dead = true; } g.bossDown(); if (i % 2 ? b.alive : g.lives === 1) won++; }
  expect(won).toBeGreaterThan(160); expect(won).toBeLessThan(240);
});

test('plus il y a de joueurs, plus les zombies et les boss ont de vie', () => {
  let zombie = 0, boss = 0;
  for (let n = 1; n <= MAX_PLAYERS; n++) {
    const g = new Game(rng(6)); for (let i = 1; i <= n; i++) g.addPlayer(i, 'P' + i, i - 1); g.start();
    const alive = [...g.players.values()]; g.zombies = []; g.add(0, { x: 50, y: 50 }); g.bossDue = 0; g.spawnBoss(alive);
    expect(g.zombies[0].max).toBeGreaterThan(zombie); expect(g.boss.max).toBeGreaterThan(boss);
    zombie = g.zombies[0].max; boss = g.boss.max;
  }
});

test('chaque métier a son arme de départ et son pouvoir', () => {
  const J = key => JOBS.findIndex(j => j.key === key);
  JOBS.forEach((j, i) => {
    const g = new Game(rng(3)); const p = g.addPlayer(1, 'A', 0, i); g.start();
    expect([j.key, UPGRADES.filter((u, n) => u.weapon && p.up[n]).map(u => u.key)]).toEqual([j.key, [startOf(i, 0).key]]);
    expect(p.hp).toBe(j.key === 'support' ? 75 : 100);
  });
  const pair = (ja, jb) => { const c = calm(); c[1].job = J(ja); c[2].job = J(jb); return c; };
  // Logistique : plus rapide. SAV : relève en deux fois moins de temps.
  let [g, a, b, run] = pair('logistique', 'sav'); expect(g.snapshot().p[0][7]).toBeGreaterThan(g.snapshot().p[1][7]);
  g.hurt(a, 1e4); a.x = b.x + 30; a.y = b.y; run(1.4); expect(a.alive).toBe(true);
  // Commercial : ramasse de plus loin.
  [g, a, b, run] = pair('commercial', 'sav'); g.gems = [{ id: 1, x: a.x + 130, y: a.y, v: 1 }, { id: 2, x: b.x + 130, y: b.y, v: 1 }]; run(1); expect(g.gems.map(o => o.id)).toEqual([2]);
  // Chef de projet et manager : dégâts. Le manager aide ses collègues proches, et lui-même s'il est seul.
  const dmg = (g, p) => { const z = { type: 0, x: 0, y: 0, hp: 1000 }; g.hit(z, 100, p); return Math.round(1000 - z.hp); };
  [g, a, b, run] = pair('chef', 'manager'); run(0.1); expect(dmg(g, a)).toBe(120); expect(dmg(g, b)).toBe(100);
  a.x = b.x + 200; run(0.1); expect(dmg(g, a)).toBe(138); expect(dmg(g, b)).toBe(100);
  g.removePlayer(1); run(0.1); expect(dmg(g, b)).toBe(115);
  // Support : attaque plus souvent.
  const shots = job => { const [g, a, , run] = pair(job, 'sav'); a.up[UP.gun] = 1; let n = 0; const z = g.zombies[0]; g.hit = () => n++; for (let i = 0; i < 300; i++) { z.x = a.x + 150; z.y = a.y; z.cool = 9; g.step(1 / 30); } return n; };
  expect(shots('support')).toBeGreaterThan(shots('sav'));
});

test('les zombies de l’entreprise arrivent peu à peu et ont chacun leur comportement', () => {
  // Aucun avant sa vague, tous présents avant la fin.
  const g0 = new Game(rng(12)); g0.addPlayer(1, 'A', 0); g0.start(); const seen = new Set();
  for (let w = 1; w <= 15; w++) { g0.wave = w; for (let i = 0; i < 300; i++) { g0.zombies = []; g0.toSpawn = 9; g0.spawn([...g0.players.values()]); for (const z of g0.zombies) { expect(ZOMBIES[z.type].from).toBeLessThanOrEqual(w); seen.add(z.type); } } }
  for (const t of [TEMP, PALLET, BARCODE, DEADZONE, TERMINAL, FIVES]) expect(seen.has(t)).toBe(true);
  const wide = s => { const c = calm(); c[0].zombies = s.map(([type, x, y], i) => ({ id: 50 + i, type, x, y, hp: 100, max: 100, cool: 1e9 })); return [c[0], c[1], c[0].zombies, n => { for (let i = 0; i < n * 30; i++) c[0].step(1 / 30); }]; };
  // Palette : ses colis blessent un joueur qui reste dessus, après une annonce au sol.
  let [g, a, z, run] = wide([[PALLET, 300, 1000]]); run(3); expect(g.traps.length).toBe(1); const t = g.traps[0]; a.x = t.x; a.y = t.y; run(0.1); expect(g.zones.length).toBe(1); expect(a.hp).toBe(100); run(1); expect(a.hp).toBeLessThan(100);
  // Code-barres : évite environ un tir sur trois.
  [g, a] = wide([[TEMP, 30, 30]]); let hit = 0; for (let i = 0; i < 3000; i++) { const o = { type: BARCODE, x: 0, y: 0, hp: 100, max: 100 }; g.hit(o, 1, a); if (o.hp < 100) hit++; } expect(hit).toBeGreaterThan(1850); expect(hit).toBeLessThan(2150);
  // Zone blanche : gêne seulement dans son cercle.
  [g, a, z, run] = wide([[DEADZONE, 1320, 640]]); g.step(1 / 30); expect(a.jam).toBe(true); a.x = 1600; g.step(1 / 30); expect(a.jam).toBe(false);
  // Terminal : intouchable pendant son redémarrage, puis meurt pour de bon.
  [g, a, z, run] = wide([[TERMINAL, 300, 1000]]); g.hit(z[0], 999, a); expect(z[0].hp).toBe(50); expect(a.kills).toBe(0); g.hit(z[0], 999, a); expect(z[0].hp).toBe(50); run(1.5); g.hit(z[0], 999, a); expect(z[0].hp).toBeLessThanOrEqual(0); expect(a.kills).toBe(1);
  // 5S : en ligne, ramassent les post-it, et les rendent quand on les élimine.
  g = new Game(rng(21)); a = g.addPlayer(1, 'A', 0); g.start(); a.up.fill(0); a.hp = a.maxHp = 1e6; g.toSpawn = 0; g.waveLeft = 1e9; g.level = 999;
  const squad = { line: [], trail: [] }; g.zombies = [0, 1, 2, 3, 4].map(s => ({ id: 60 + s, type: FIVES, x: 200, y: 1100, hp: 100, max: 100, cool: 1e9, squad, s, bag: 0 })); squad.line = [...g.zombies];
  a.x = 2200; a.y = 200; g.gems = [400, 500, 600].map((x, i) => ({ id: 80 + i, x, y: 1100, v: 5 })); const five = [...g.zombies];
  for (let i = 0; i < 30 * 5; i++) g.step(1 / 30);
  expect(five.reduce((n, o) => n + o.bag, 0)).toBe(15); expect(g.gems.length).toBe(0);
  for (let i = 1; i < 5; i++) { const d = Math.hypot(five[i].x - five[i - 1].x, five[i].y - five[i - 1].y); expect(d).toBeGreaterThan(18); expect(d).toBeLessThan(60); }
  g.hit(five[0], 999, a); g.step(1 / 30); expect(g.zombies.length).toBe(4); for (let i = 0; i < 60; i++) g.step(1 / 30);
  for (const o of five.slice(1)) g.hit(o, 999, a); expect(g.gems.reduce((n, o) => n + o.v, 0)).toBe(15 + 5 * ZOMBIES[FIVES].xp);
});

test('les deux cartes : tout le sol est accessible, même pour le plus gros boss, et une partie s’y termine', () => {
  for (const [m, { obstacles }] of MAPS.entries()) {
    // Remplissage depuis le centre avec le rayon du plus gros boss, sur une grille de 20.
    const R = obstacles.hull ? 16 : Math.max(...[...ORDER[m], RARES[m]].map(n => BOSSES[n].r)), /* le Radar flasheur reste sur la route */ h = obstacles.hull, free = (x, y) => (!h || x >= h.x + 16 && x <= h.x + h.w - 16 && y >= h.y + 16 && y <= h.y + h.h - 16) && x >= R && y >= R && x <= 2400 - R && y <= 1600 - R && !obstacles.some(f => Math.hypot(x - Math.max(f.x, Math.min(x, f.x + f.w)), y - Math.max(f.y, Math.min(y, f.y + f.h))) < R);
    const seen = new Set(), queue = [[1200, m === 5 ? 680 : m === 6 ? 800 : 620 + 20 * m]]; let all = 0;
    for (let x = 0; x <= 2400; x += 20) for (let y = 0; y <= 1600; y += 20) if (free(x, y)) all++;
    while (queue.length) { const [x, y] = queue.pop(), k = x + ',' + y; if (seen.has(k) || !free(x, y)) continue; seen.add(k); queue.push([x + 20, y], [x - 20, y], [x, y + 20], [x, y - 20]); }
    expect([m, seen.size]).toEqual([m, all]);
  }
  const g = new Game(rng(7), 1); for (let i = 1; i <= 4; i++) g.addPlayer(i, 'P' + i, i - 1); g.start();
  while (g.phase === 'play' && g.time < 1500) { if (g.choice) for (const id of [...g.choice.offers.keys()]) g.pick(id, 0); for (const p of g.players.values()) flee(g, p); g.step(1 / 30); }
  expect(g.phase).toBe('over'); expect(g.wave).toBeGreaterThan(2);
}, 30000);

test('bilan de fin : chaque action est comptée pour le bon joueur', () => {
  const [g, a, b, run] = calm(); const of = p => { const phase = g.phase; g.phase = 'over'; g.board = null; const row = g.snapshot().board.find(r => r[0] === p.id).slice(4); g.phase = phase; return Object.fromEntries(STATS.map((s, i) => [s.key, row[i]])); };
  g.hit({ type: 0, x: 0, y: 0, hp: 30 }, 100, a); expect(of(a)).toMatchObject({ kills: 1, damage: 30, boss: 0 }); // pas plus que la vie du zombie
  g.hit({ type: FIRST_BOSS, x: 0, y: 0, hp: 500 }, 100, b); expect(of(b)).toMatchObject({ kills: 0, damage: 100, boss: 100 });
  g.gems = [{ id: 1, x: a.x, y: a.y, v: 6 }]; a.hp = 40; g.donuts = [{ id: 2, x: a.x, y: a.y, life: 60 }]; run(0.1); expect(of(a)).toMatchObject({ notes: 1, donuts: 1 });
  g.hurt(b, 1e4); expect(of(b)).toMatchObject({ downs: 1, taken: 100 }); b.x = a.x + 30; b.y = a.y; run(3); expect(b.alive).toBe(true); expect(of(a).revives).toBe(1); expect(of(b).revives).toBe(0);
  g.removePlayer(1); const back = g.addPlayer(9, 'A', 0); expect(of(back)).toMatchObject({ kills: 1, revives: 1 }); // reconnexion
  expect(g.snapshot().board).toBe(undefined); g.phase = 'over'; const before = g.snapshot().board.length; g.addPlayer(10, 'Tard', 2); expect(g.snapshot().board.length).toBe(before); g.start(); expect(g.board).toBe(null); expect(back.stats.damage).toBe(0);
});

test('événements : Wi-Fi, inventaire, livraison, exercice incendie et pause café', () => {
  const UPS = Object.fromEntries(UPGRADES.map((u, i) => [u.key, i]));
  let [g, a, b, run] = calm(); const both = [a, b], go = k => startEvent(g, EVENT[k], both);
  // Panne de Wi-Fi : la puce se tait, puis repart.
  a.up[UPS.chip] = 1; const near = { id: 9, type: 0, x: 1300, y: 640, hp: 1e9, max: 1e9, cool: 1e9, stun: 1e9 }; const hold = s => { for (let i = 0; i < s * 30; i++) { near.x = 1300; near.y = 640; g.step(1 / 30); } };
  g.zombies.push(near); go('wifi'); hold(4.5); expect(near.hp).toBe(1e9); hold(4); expect(near.hp).toBeLessThan(1e9); expect(g.event).toBe(null);
  // Inventaire : tout ramasser donne un donut chacun ; sinon les post-it restants disparaissent.
  [g, a, b, run] = calm(); both.splice(0, 2, a, b); go('inventory'); expect(g.gems.length).toBe(18); g.nextWave(); g.toSpawn = 0; g.waveLeft = 1e9; expect(g.gems.some(o => o.fly)).toBe(false);
  for (const o of g.gems) Object.assign(o, { x: a.x, y: a.y }); run(0.2); expect(g.event).toBe(null); expect(g.donuts.length).toBe(2);
  go('inventory'); for (const o of g.gems) Object.assign(o, { x: 40, y: 1500 }); run(26); expect(g.gems.length).toBe(0); expect(g.donuts.length).toBe(2);
  // Livraison : les gardiens attendent, et le colis ne s'ouvre qu'après eux.
  [g, a, b, run] = calm(); both.splice(0, 2, a, b); a.x = 300; b.x = 300; a.y = b.y = 1450; go('delivery'); const e = g.event, lvl = g.level, at = e.guards.map(z => z.x); expect(e.total).toBe(8);
  for (let i = 0; i < 60; i++) g.step(1 / 30); expect(e.guards.map(z => z.x)).toEqual(at);
  a.safe = b.safe = 1e9; Object.assign(a, { x: e.x, y: e.y }); g.step(1 / 30); expect(g.level).toBe(lvl);
  for (const z of e.guards) g.hit(z, 1e9, a); g.step(1 / 30); g.step(1 / 30); expect(g.level).toBe(lvl + 1); expect(g.choice).toBeTruthy();
  // Exercice incendie : le feu se referme sur le point ; cinq secondes dedans suffisent, et l'équipe réunie est soignée à la fin.
  [g, a, b, run] = calm(); both.splice(0, 2, a, b); go('drill'); const meet = { x: g.event.x, y: g.event.y }; Object.assign(a, meet); Object.assign(b, { x: 20, y: 1580 }); g.waveLeft = 0; const wave = g.wave;
  run(1.9); expect([a.hp, b.hp]).toEqual([100, 100]); run(2.6); expect(b.hp).toBeGreaterThan(40); expect(b.hp).toBeLessThan(60); run(2.9); expect(b.alive).toBe(false); expect(a.hp).toBe(100); expect(g.wave).toBe(wave);
  Object.assign(b, { alive: true, hp: 10, ...meet }); a.hp = 10; run(12); expect([a.hp, b.hp]).toEqual([10, 10]); expect(g.event).toBeTruthy(); run(3); expect([a.hp, b.hp]).toEqual([100, 100]); expect(g.event).toBe(null);
  // Depuis n'importe quel coin, on a le temps d'arriver : le feu avance moins vite qu'un joueur.
  expect(Math.max(WORLD.w, WORLD.h) / DRILL.close).toBeLessThan(PLAYER.speed * 0.8);
  // Pause café : la vague attend.
  go('coffee'); g.toSpawn = 5; g.spawnIn = 0; g.waveLeft = 20; const n = g.zombies.length; run(9); expect(g.zombies.length).toBe(n); expect(g.waveLeft).toBe(20); run(2); expect(g.zombies.length).toBeGreaterThan(n);
});

test('les événements arrivent tous avant de se répéter, jamais pendant un boss, et la panne épargne qui n\'a que du RFID', () => {
  const [g, a, b, run] = calm(); g.rides = []; a.up[0] = b.up[0] = 1; a.safe = b.safe = 1e9; const seen = [];
  g.eventIn = 1; for (let i = 0; i < 30 * 1000 && seen.length < 12; i++) { const was = g.event; if (g.choice) for (const id of [...g.choice.offers.keys()]) g.pick(id, 0); g.zombies.forEach(z => { z.x = z.y = 30; }); g.step(1 / 30); if (g.event && !was) { seen.push(g.event.kind); expect(eventView(g.event).every(Number.isFinite)).toBe(true); } }
  expect(new Set(seen.slice(0, 6)).size).toBe(6); expect(new Set(seen.slice(6)).size).toBe(6);
  const [h, c, d, go] = calm(); h.boss = { id: 5, type: FIRST_BOSS, x: 30, y: 30, hp: 1e9, max: 1e9, cool: 1e9, next: 1e9, step: 0, warn: 0, dash: 0 }; h.eventIn = 0; go(5); expect(h.event).toBe(null);
  h.boss = null; c.up.fill(0); c.up[UPGRADES.findIndex(u => u.key === 'chip')] = 1; d.up[0] = 1; h.eventBag = [EVENT.wifi, EVENT.coffee]; go(0.1); expect(h.event.kind).toBe(EVENT.coffee);
});

test('les huit titres vont à ceux qui les méritent', () => {
  const row = (kills, damage, boss, revives, downs, notes, donuts, taken) => ({ kills, damage, boss, revives, downs, notes, donuts, taken }), names = rows => award(rows).map(l => l.map(t => t.name));
  expect(TITLES.length).toBe(8);
  expect(names([row(90, 900, 10, 0, 0, 5, 1, 50), row(40, 500, 80, 1, 3, 9, 0, 300), row(10, 100, 5, 4, 1, 2, 3, 20)])).toEqual([
    ['Employé du mois'], ['Tueur de réunions', 'En arrêt maladie', 'Collectionneur de post-it'], ['Sauveteur secouriste du travail', 'Pause goûter', 'Zéro accident du travail', 'En télétravail']]);
  expect(names([row(5, 5, 5, 5, 5, 5, 5, 5)])).toEqual([[]]); // solo
  expect(names([row(3, 1, 0, 0, 0, 0, 0, 9), row(3, 1, 0, 0, 0, 0, 0, 9)])).toEqual([[], []]); // rien ne les départage
  expect(names([row(9, 1, 0, 2, 0, 0, 0, 0), row(1, 1, 0, 2, 0, 0, 0, 5), row(2, 1, 0, 0, 0, 0, 0, 5)])[1]).toContain('Sauveteur secouriste du travail'); // égalité : au moins titré
});

test('un donut disparaît au bout d’une minute', () => {
  const [g, , , run] = calm(); g.donuts = [{ id: 9, x: 300, y: 1000, life: 60 }];
  run(59); expect(g.donuts.length).toBe(1); run(1.5); expect(g.donuts.length).toBe(0);
});

test("l'expérience ouvre un choix en pause, limité à 4 armes, avec choix automatique", () => {
  const g = new Game(rng(9)); const a = g.addPlayer(1, 'A', 0, 1), b = g.addPlayer(2, 'B', 1, 1); g.start();
  g.zombies = []; g.gems = [{ id: 1, x: a.x, y: a.y, v: g.xpNeeded() }];
  g.step(1 / 30);
  expect(g.level).toBe(2); expect(g.choice.offers.size).toBe(2);
  const t = g.time, total = p => p.up.reduce((s, n) => s + n, 0);
  g.pick(1, 7); g.pick(1, 'x'); expect(total(a)).toBe(1);
  g.pick(1, 1); g.pick(1, 1); expect(total(a)).toBe(2);
  g.step(1 / 30); expect(g.time).toBe(t);
  for (let i = 0; i < 30 * 16; i++) if (g.choice) g.step(1 / 30);
  expect(g.choice).toBe(null); expect(total(b)).toBe(2);
  for (let i = 0; i < 80; i++) { const o = g.offer(a); expect(o.length).toBeGreaterThan(0); expect(new Set(o).size).toBe(o.length); g.apply(a, o[0]); }
  expect(UPGRADES.filter((u, i) => u.weapon && a.up[i]).length).toBe(MAX_WEAPONS);
  UPGRADES.forEach((u, i) => expect(a.up[i]).toBeLessThanOrEqual(u.max));
  g.pending = 1; g.openChoice(); g.removePlayer(1); g.removePlayer(2);
});

test('chaque arme élimine des zombies', () => {
  for (const u of UPGRADES.filter(u => u.weapon)) {
    const home = Math.max(0, MAPS.findIndex((m, i) => !m.arena && !m.fps && !m.side && !openRoad(i) && ARSENAL[m.key]?.weapons.includes(u.key))); if (!COMMON.includes(u.key) && !ARSENAL[MAPS[home].key].weapons.includes(u.key)) continue; // tour, serveurs, tournée et arènes : plus bas
    const g = new Game(rng(5), home); const p = g.addPlayer(1, 'A', 0); g.start();
    p.up.fill(0); p.up[UP[u.key]] = 1; p.maxHp = p.hp = 1e6; g.level = 999;
    for (let i = 0; i < 30 * 40; i++) g.step(1 / 30);
    expect([u.key, p.kills > 3]).toEqual([u.key, true]);
  }
});

test('comportements propres aux nouvelles armes', () => {
  const setup = (key, lvl, zs) => {
    const g = new Game(rng(2)); const p = g.addPlayer(1, 'A', 0); g.start();
    g.toSpawn = 0; g.waveLeft = 1e9; g.level = 999; p.up.fill(0); p.up[UP[key]] = lvl; p.x = 700; p.y = 460; p.maxHp = p.hp = 1e6;
    g.zombies = zs.map(([x, y, hp = 1e6, type = 0], i) => ({ id: 100 + i, type, x, y, hp, max: hp, cool: 0 }));
    return [g, p, g.zombies];
  };
  const run = (g, s, each) => { for (let i = 0; i < s * 30; i++) { g.step(1 / 30); each?.(); } };
  // Film : ralenti, puis immobilisé.
  let [g, p, [z]] = setup('film', 1, [[860, 460]]); run(g, 0.2); expect(z.slow > g.time).toBe(true); expect(z.stun > g.time).toBe(false);
  run(g, 1.7); expect(z.stun > g.time).toBe(true); const x = z.x; run(g, 0.5); expect(z.x).toBe(x);
  // Rouleau : touche deux fois avec un seul lancer.
  [g, p, [z]] = setup('roll', 1, [[840, 460]]); let hits = 0; const h = g.hit.bind(g); g.hit = (...a) => { hits++; h(...a); }; run(g, 1.8); expect(hits).toBe(2);
  // Puce : cinq zombies alignés, quatre touchés.
  [g, p] = setup('chip', 1, [1, 2, 3, 4, 5].map(i => [700 + i * 100, 460])); const five = g.zombies; run(g, 0.05); expect(five.filter(o => o.hp < o.max).length).toBe(4);
  // Transpalette : pousse le zombie et l'écrase contre un meuble.
  [g, p, [z]] = setup('jack', 1, [[700, 500]]); p.y = 560; let top = z.y; run(g, 1.5, () => { top = Math.min(top, z.y); }); expect(top).toBeLessThan(470); expect(z.max - z.hp).toBeCloseTo(72, 0);
  // Douchette : les dégâts montent sur la même cible.
  [g, p, [z]] = setup('scanner', 1, [[850, 460, 1e6, 2]]); run(g, 0.5); const a = z.max - z.hp; run(g, 2); const b = z.hp; run(g, 0.5); expect(b - z.hp).toBeGreaterThan(a * 2);
  // Portique : ralentit et blesse. Tourelle, colis, drone et QR code : dégâts à distance du joueur.
  for (const key of ['gate', 'printer', 'parcel', 'drone', 'qr']) { [g, p, [z]] = setup(key, 1, [[900, 460]]); run(g, 6); expect([key, z.hp < z.max]).toEqual([key, true]); }
  // Un drone seulement, même après longtemps ; il disparaît avec son joueur.
  for (const m of MAPS) if (!m.arena) expect([m.key, new Set(ARSENAL[m.key].weapons).size]).toEqual([m.key, 15]);
  [g, p] = setup('drone', 1, [[900, 460]]); g.addPlayer(2, 'B', 1); run(g, 5); const own = () => g.devices.filter(d => d.owner === p).length; expect(own()).toBe(1); g.removePlayer(1); g.step(1 / 30); expect(own()).toBe(0);
});

test('au dernier niveau, chaque arme débloque son pouvoir ultime', () => {
  const setup = (key, zs, hp = 1e6) => {
    const g = new Game(rng(2)); const p = g.addPlayer(1, 'A', 0, 1); g.start();
    g.toSpawn = 0; g.waveLeft = 1e9; g.level = 999; p.up.fill(0); p.up[UP[key]] = UPGRADES[UP[key]].max; p.x = 700; p.y = 460; p.maxHp = p.hp = 1e6;
    g.zombies = zs.map(([x, y, h = hp], i) => ({ id: 100 + i, type: 0, x, y, hp: h, max: h, cool: 0 }));
    return [g, p, g.zombies];
  };
  const run = (g, s, each) => { for (let i = 0; i < s * 30; i++) { g.step(1 / 30); each?.(); } }, hurt = z => z.hp < z.max;
  const count = (g, kind) => g.devices.filter(d => d.kind === DEVICE[kind]).length;
  for (const u of UPGRADES) expect([u.key, !!u.ultimate]).toEqual([u.key, u.key !== 'snack']);
  // Pistolet : l'explosion touche un voisin hors de la trajectoire.
  let [g, p, z] = setup('gun', [[850, 460], [880, 505]]); let rings = 0; run(g, 0.5, () => { if (g.rings.some(r => r[3] === 3)) rings++; }); expect(rings).toBeGreaterThan(0); expect(hurt(z[1])).toBe(true);
  // Terminaux : le second cercle touche à 104 de distance.
  [g, p, z] = setup('pda', [[804, 460]]); z[0].stun = 1e9; run(g, 1); expect(hurt(z[0])).toBe(true);
  // Encre : un mort dans la flaque en crée une autre.
  [g, p, z] = setup('ink', [[800, 460, 1], [830, 460], [860, 460]]); let most = 0; run(g, 3, () => { most = Math.max(most, count(g, 'ink')); }); expect(most).toBeGreaterThan(2); expect(most).toBeLessThan(10);
  // Bon de livraison : cinq avions.
  [g, p] = setup('note', [[900, 460]]); g.step(1 / 30); expect(g.bullets.length).toBe(5);
  // Tampon : la seconde onde assomme plus loin que la première.
  [g, p, z] = setup('stamp', [[780, 460], [900, 460]]); z[1].stun = 0.01; run(g, 0.4); expect(z[1].stun).toBeGreaterThan(g.time); expect(hurt(z[1])).toBe(true);
  // Douchette : tous les zombies alignés.
  [g, p, z] = setup('scanner', [[800, 460], [880, 460], [960, 460]]); run(g, 0.3); expect(z.every(hurt)).toBe(true);
  // Imprimante : tire aussi du côté opposé.
  [g, p, z] = setup('printer', [[790, 460], [500, 460]]); z.forEach(o => { o.stun = 1e9; }); run(g, 3); expect(z.every(hurt)).toBe(true);
  // Portique : trois barrières, trois bornes communes.
  [g, p] = setup('gate', [[900, 460]]); g.step(1 / 30); expect(count(g, 'gate')).toBe(3);
  const ends = new Set(g.devices.flatMap(d => [-1, 1].map(s => `${Math.round((d.x + s * Math.cos(d.a) * d.len / 2) / 5)},${Math.round((d.y + s * Math.sin(d.a) * d.len / 2) / 5)}`))); expect(ends.size).toBe(3);
  // Puce : un éclair de plus par zombie tué, sans boucle infinie.
  [g, p] = setup('chip', Array.from({ length: 60 }, (_, i) => [760 + i % 10 * 30, 380 + (i / 10 | 0) * 30]), 1); g.step(1 / 30); const bolts = g.fx.filter(f => f[0] === 'z').length; expect(bolts).toBeGreaterThan(3); expect(bolts).toBeLessThan(12);
  // Rouleau : grossit.
  [g, p] = setup('roll', [[750, 460], ...[90, 140, 190].map(d => [700 + d * Math.cos(0.35), 460 + d * Math.sin(0.35)])]); let size = 0; run(g, 0.7, () => { for (const b of g.bullets) size = Math.max(size, b.size); }); expect(size).toBeGreaterThan(18);
  // Transpalette : l'explosion contre le meuble touche un zombie à côté.
  [g, p, z] = setup('jack', [[700, 400], [790, 400]]); let boom = 0; run(g, 1.5, () => { if (g.rings.some(r => r[2] === 150)) boom++; }); expect(boom).toBeGreaterThan(0);
  // Colis : trois petits, qui ne se divisent pas à leur tour.
  [g, p] = setup('parcel', [[760, 460]]); let small = 0; run(g, 6, () => { small = Math.max(small, g.devices.filter(d => d.small).length); }); expect(small).toBeGreaterThan(2); expect(g.devices.every(d => !(d.small && d.split))).toBe(true);
  // Drones : trois.
  [g, p] = setup('drone', [[900, 460]]); run(g, 4); expect(count(g, 'drone')).toBe(3);
  // Film : un zombie immobilisé éclate et blesse son voisin hors du cône.
  [g, p, z] = setup('film', [[850, 460]]); boom = 0; run(g, 5, () => { if (g.rings.some(r => r[2] === 85)) boom++; }); expect(boom).toBeGreaterThan(0);
  // QR code : attire un zombie resté hors de la zone.
  [g, p, z] = setup('qr', [[860, 460], [870, 470], [865, 455]]); g.step(1 / 30); const d = g.devices[0], far = { id: 999, type: 0, x: d.x + 170, y: d.y, hp: 1e6, max: 1e6, cool: 0 }; g.zombies.push(far); far.stun = 1e9; run(g, 0.9); expect(Math.abs(far.x - d.x)).toBeLessThan(110);
});

test('les donuts tombent rarement et soignent seulement un joueur blessé', () => {
  const g = new Game(rng(8)); const a = g.addPlayer(1, 'A', 0), b = g.addPlayer(2, 'B', 1); g.start();
  g.toSpawn = 0; g.waveLeft = 1e9; g.eventIn = 1e9; g.level = 999; a.up.fill(0); b.up.fill(0);
  let n = 0;
  for (let i = 0; i < 5000; i++) { g.donuts = []; g.gems = []; g.hit({ type: 0, x: 0, y: 0, hp: 1 }, 5, a); n += g.donuts.length; }
  expect(n).toBeGreaterThan(60); expect(n).toBeLessThan(145);
  g.gems = []; g.zombies = [{ id: 1, type: 0, x: 30, y: 30, hp: 1e6, max: 1e6, cool: 0 }];
  Object.assign(a, { x: 700, y: 460 }); Object.assign(b, { x: 1000, y: 460 }); g.donuts = [{ id: 5, x: 700, y: 460, life: 60 }];
  g.step(1 / 30); expect(g.donuts.length).toBe(1);
  a.hp = 50; g.step(1 / 30); expect(a.hp).toBe(80); expect(g.donuts.length).toBe(0);
  a.hp = 90; g.donuts = [{ id: 6, x: 700, y: 460, life: 60 }]; g.step(1 / 30); expect(a.hp).toBe(100);
});

test('les bruitages et la musique se fabriquent sans erreur, sans fichier audio', () => {
  // Faux contexte audio : vérifie les réglages transmis, car certaines valeurs (0, NaN) font échouer un vrai navigateur.
  const ok = v => { if (!Number.isFinite(v)) throw new Error('valeur invalide : ' + v); }, sources = [];
  const param = () => ({ value: 0, setValueAtTime(v, t) { ok(v); ok(t); }, linearRampToValueAtTime(v, t) { ok(v); ok(t); }, exponentialRampToValueAtTime(v, t) { ok(v); ok(t); expect(v).toBeGreaterThan(0); }, setTargetAtTime(v, t, c) { ok(v); ok(t); ok(c); } });
  const node = () => new Proxy({ connect: n => n, disconnect() {}, start(t) { ok(t); sources.push(this); }, stop: ok }, { get: (o, k) => k in o ? o[k] : (o[k] = param()), set: (o, k, v) => (o[k] = v, true) });
  const ctx = { currentTime: 1, sampleRate: 100, destination: node(), createBuffer: () => ({ getChannelData: () => new Float32Array(100) }) };
  for (const n of ['Gain', 'DynamicsCompressor', 'BiquadFilter', 'Oscillator', 'BufferSource', 'StereoPanner']) ctx['create' + n] = node;
  const s = createSound(ctx), end = () => { for (const n of sources.splice(0)) n.onended(); };
  for (const name of s.names) { for (const n of [0, 3, 14]) { ctx.currentTime += 5; expect([name, s.play(name, { n })]).toEqual([name, true]); expect(sources.length).toBeGreaterThan(0); end(); } expect(s.play(name)).toBe(false); } // deux fois au même instant : une seule
  for (const mode of ['calm', 'boss', 'final']) { s.setMusic(mode, 2); s.schedule(12); expect(sources.length).toBeGreaterThan(50); end(); }
  s.setMusic('off'); s.schedule(12); expect(sources.length).toBe(0);
});

test('chaque arme et chaque bonus a son icône', () => {
  for (const i of EVENTS.keys()) expect(hasIcon('event' + i)).toBe(true);
  for (const u of UPGRADES) expect([u.key, hasIcon(u.key)]).toEqual([u.key, true]);
});

test('un collègue proche relève un joueur à terre, un collègue éloigné non', () => {
  const g = new Game(rng(5)); const a = g.addPlayer(1, 'A', 0), b = g.addPlayer(2, 'B', 1); g.start();
  g.toSpawn = 0; g.waveLeft = 1e9; g.zombies = [{ id: 1, type: 0, x: 30, y: 30, hp: 1e9, max: 1e9, cool: 0 }];
  Object.assign(a, { x: 1200, y: 640 }); Object.assign(b, { x: 700, y: 640, alive: false, hp: 0 });
  for (let i = 0; i < 90; i++) g.step(1 / 30);
  expect(b.alive).toBe(false);
  a.x = 740;
  for (let i = 0; i < 90; i++) g.step(1 / 30);
  expect(b.alive).toBe(true); expect(b.hp).toBe(50);
});

test('les cinq boss arrivent dans l’ordre, attaquent, et battre le dernier fait gagner', () => {
  const g = new Game(rng(11)); const p = g.addPlayer(1, 'A', 0); g.start();
  const seen = [];
  for (let i = 0; i < 30 * 1500 && g.phase === 'play'; i++) {
    p.hp = p.maxHp = 1e6; if (g.boss?.type === FIRST_BOSS + RARE) g.boss.hp = 0; // Gryzzly peut s'inviter, hors de cet ordre
    if (g.choice) g.pick(1, 0);
    if (g.boss?.hp > 0 && !g.boss.seen) { g.boss.seen = g.time; g.boss.hp = g.boss.max = 1e9; seen.push([g.wave, g.zombies.find(z => z === g.boss) && BOSSES[g.boss.type - FIRST_BOSS].name, new Set()]); }
    if (g.boss?.hp > 0) {
      if (g.shots.length) seen.at(-1)[2].add('tir'); if (g.zones.length) seen.at(-1)[2].add('zone');
      if (g.boss.dash > 0) seen.at(-1)[2].add('charge'); if (g.zombies.some(z => z.type === 3)) seen.at(-1)[2].add('canards');
      if (g.time - g.boss.seen > 20) { expect(g.wave).toBe(seen.at(-1)[0]); g.boss.hp = 1; g.hit(g.boss, 10, p); }
    }
    g.step(1 / 30);
  }
  expect(seen.map(s => s[1])).toEqual(BOSSES.slice(0, RARE).map(b => b.name));
  expect(seen.map(s => s[0])).toEqual([1, 2, 3, 4, 5].map(n => n * BOSS_EVERY));
  for (const s of seen) expect(s[2].has('tir')).toBe(true);
  expect(seen[0][2].has('canards')).toBe(true); expect(seen[1][2].has('charge')).toBe(true); expect(seen[4][2].has('zone')).toBe(true);
  expect(g.won).toBe(true); expect(g.phase).toBe('over');
  g.start(); expect(g.won).toBe(false); expect(g.wave).toBe(1);
}, 30000);

test('connexions réelles : 8 joueurs, le 9e est refusé, les messages invalides sont ignorés', async () => {
  const { server, room } = serve(4310);
  const join = (i, mode) => new Promise(ok => {
    const ws = new WebSocket(`ws://localhost:${server.port}/ws`), c = { ws, got: {} };
    ws.onopen = () => ws.send(JSON.stringify({ t: 'join', name: 'J' + i, mode }));
    ws.onmessage = e => { const m = JSON.parse(e.data); c.got[m.t] = m; if (m.t === 'you' || m.t === 'full') ok(c); };
  });
  const all = [];
  for (let i = 0; i < MAX_PLAYERS; i++) all.push(await join(i));
  expect((await join(9)).got.full).toBeTruthy();
  expect(all[0].got.you.v).toBe(VERSION); expect(all[0].got.you.urls[0]).toContain('recharge cette page'); // une page d'avant la 0.7.1 n'envoie pas sa version
  for (const bad of ['{', 'null', '{"t":"move","x":"a"}', '{"t":"move","x":1e999,"y":0}']) all[0].ws.send(bad);
  all[0].ws.send('{"t":"start"}'); await Bun.sleep(150); expect(all[7].got.s.phase).toBe('lobby');
  all[1].ws.send('{"t":"job","job":5}'); all[4].ws.send('{"t":"job","job":99}'); await Bun.sleep(100); expect(all[7].got.r.p.map(p => p[4])).toEqual([0, 5, 0, 0, 0, 0, 0, 0]);
  all[6].ws.send('{"t":"map","map":1}'); await Bun.sleep(100); expect(all[0].got.r.map).toBe(1);
  for (const c of all.slice(1)) c.ws.send('{"t":"ready","on":true}');
  all[0].ws.send('{"t":"start"}'); await Bun.sleep(150); expect(all[7].got.s.phase).toBe('lobby'); // il en manque un
  all[0].ws.send('{"t":"ready","on":true}'); all[0].ws.send('{"t":"start"}');
  await Bun.sleep(300);
  expect(all[7].got.s.phase).toBe('play');
  expect(all[7].got.s.p.length).toBe(8);
  all[2].ws.send('{"t":"job","job":3}'); await Bun.sleep(100); expect(all[7].got.r.p[2][4]).toBe(0); // pas pendant la partie
  all[2].ws.send('{"t":"map","map":0}'); await Bun.sleep(100); expect(room.game.map).toBe(1);
  all[3].ws.close();
  await Bun.sleep(200);
  expect(all[7].got.r.p.length).toBe(7);
  // Arrivée en cours de partie ; seul, un joueur ne peut pas mettre la pause aux autres.
  const late = await join(10); await Bun.sleep(150); expect(late.got.s.phase).toBe('play'); expect(late.got.s.p.length).toBe(8);
  for (const c of [...all, late]) if (c.ws.readyState === 1) c.ws.send('{"t":"skip"}'); await Bun.sleep(100); expect(late.got.s.intro).toBeUndefined();
  late.ws.send('{"t":"pause","on":true}'); const t0 = room.game.time; await Bun.sleep(200); expect(room.game.time).toBeGreaterThan(t0);
  late.ws.close();
  // Solo : une partie à part, qui démarre tout de suite et que l'on peut mettre en pause.
  const solo = await join(11, 'solo'); await Bun.sleep(300);
  expect(solo.got.you.solo).toBe(true); expect(solo.got.s.phase).toBe('play'); expect(solo.got.s.p.length).toBe(1);
  solo.ws.send('{"t":"skip"}'); await Bun.sleep(100); solo.ws.send('{"t":"pause","on":true}'); await Bun.sleep(150); const before = JSON.stringify(solo.got.s.z);
  expect(solo.got.s.paused).toBe(true); await Bun.sleep(400); expect(JSON.stringify(solo.got.s.z)).toBe(before);
  solo.ws.send('{"t":"pause","on":false}'); await Bun.sleep(400); expect(JSON.stringify(solo.got.s.z)).not.toBe(before);
  solo.ws.close();
  for (const c of all) c.ws.close();
  room.close(); server.stop(true);
});

test('pause à plusieurs : la majorité la vote, et la vote encore pour reprendre', async () => {
  const { Room } = await import('../src/room.js'), room = new Room(); room.close(); const got = []; let last;
  const [a, b, c] = ['A', 'B', 'C'].map(name => { const m = room.connect(s => { const o = JSON.parse(s); if (o.t === 's') last = o; else if (o.t === 'stay' || o.t === 'wait') got.push(name + o.t); }); room.receive(m, { t: 'join', name, v: 1 }); room.receive(m, { t: 'ready', on: true }); return m; });
  const pause = (m, on) => room.receive(m, { t: 'pause', on }), wait = s => { for (let i = 0; i < s * 30; i++) { room.last = performance.now() - 1000 / 30; room.update(); } };
  pause(a, true); expect(room.vote).toBe(null); // pas dans la salle d'attente
  room.receive(a, { t: 'start' }); pause(a, false); expect(room.vote).toBe(null);
  // Une voix sur trois : la partie continue. La deuxième l'arrête, que ce soit un oui ou la même demande.
  pause(a, true); wait(1); expect(room.paused).toBe(false); expect(last.vote[5]).toBe('pause'); expect(room.game.time).toBeGreaterThan(0.5);
  pause(b, true); wait(1); expect(last.paused).toBe(true); expect(last.vote).toBeUndefined(); const t = room.game.time; wait(30); expect(room.game.time).toBe(t);
  // Reprise : on peut retirer son oui ; avec la majorité, trois secondes puis ça repart.
  pause(a, false); pause(a, true); pause(b, false); wait(2); expect(last.rest).toEqual([[b.id], 3, 0]); expect(room.game.time).toBe(t);
  pause(c, false); wait(1); expect(last.rest[2]).toBeGreaterThan(0); pause(c, true); expect(room.game.time).toBe(t); wait(3); expect(last.paused).toBe(false); expect(last.rest).toBeUndefined(); expect(room.game.time).toBeGreaterThan(t);
  // Refus : il faut attendre pour redemander la pause, mais pas pour proposer le retour au menu.
  pause(a, true); room.receive(b, { t: 'vote', yes: false }); room.receive(c, { t: 'vote', yes: false }); expect(got.splice(0)).toEqual(['Astay', 'Bstay', 'Cstay']);
  pause(a, true); expect(room.vote).toBe(null); expect(got.splice(0)).toEqual(['Await']); room.receive(a, { t: 'leave' }); expect(room.vote.what).toBe('leave');
  room.receive(b, { t: 'vote', yes: false }); room.receive(c, { t: 'vote', yes: false }); room.ticks += 700;
  // Un départ pendant la pause ne la bloque pas : les oui des présents suffisent.
  pause(a, true); pause(b, true); expect(room.paused).toBe(true); pause(a, false); pause(b, false); room.rest.end = 0; pause(b, true); room.disconnect(b); room.disconnect(c); wait(4); expect(room.paused).toBe(false);
  // Retour au menu pendant la pause : la salle suivante n'est pas en pause.
  pause(a, true); expect(room.paused).toBe(true); room.receive(a, { t: 'leave' }); expect(room.paused).toBe(false); expect(room.rest).toBe(null); expect(room.game.phase).toBe('lobby');
});

test('chaque carte a son introduction, jouable du début à la fin pour huit joueurs', async () => {
  const { TALES } = await import('../src/story.js'), { MAPS } = await import('../src/maps.js');
  expect(MAPS.every((m, i) => TALES[i])).toBe(true);
  for (const { time, scene, speaker, cues, words } of TALES) {
    expect(words.length).toBeGreaterThan(5); expect(cues.every(([t], i) => t < time && (!i || t >= cues[i - 1][0]))).toBe(true); expect(scene(time - 0.1).end).toBe(true);
    for (let t = 0; t <= time; t += 0.1) { const o = scene(t); expect(o.cam.every(Number.isFinite)).toBe(true); if (o.line) expect(typeof speaker(o.line.who, t, 'A')).toBe('string'); if (o.crew) for (let i = 0; i < 8; i++) { const c = o.crew(i); expect(Number.isFinite(c.x + c.z + c.yaw)).toBe(true); } }
  }
});

test("l'introduction retarde la partie, se passe à l'unanimité et ne se rejoue pas", async () => {
  const { Room } = await import('../src/room.js'), room = new Room(false, true); room.close();
  let last; const join = name => { const m = room.connect(s => { last = JSON.parse(s); }); room.receive(m, { t: 'join', name, v: 1 }); room.receive(m, { t: 'ready', on: true }); return m; };
  const a = join('A'), b = join('B'), wait = s => { for (let i = 0; i < s * 30; i++) { room.last = performance.now() - 1000 / 30; room.update(); } };
  room.receive(a, { t: 'start' }); wait(3); expect(room.game.time).toBe(0); expect(last.intro.slice(1, 3)).toEqual([0, 2]);
  room.receive(a, { t: 'skip' }); wait(1); expect(room.game.time).toBe(0); expect(last.intro[3]).toEqual([a.id]);
  room.receive(b, { t: 'skip' }); wait(1); expect(room.game.time).toBeGreaterThan(0.5); expect(last.intro).toBeUndefined();
  const alone = new Room(true, true); alone.close(); const m = alone.connect(() => {}); alone.receive(m, { t: 'join', name: 'C', v: 1 });
  for (let i = 0; i < 30 * 23; i++) { alone.last = performance.now() - 1000 / 30; alone.update(); } expect(alone.game.time).toBeGreaterThan(0.5); // finit toute seule
  alone.game.phase = 'over'; alone.receive(m, { t: 'start' }); expect(alone.intro).toBe(null);
});

test('retour au menu à plusieurs : la majorité décide, dans un temps limité', async () => {
  const { Room } = await import('../src/room.js'), room = new Room(); room.close(); const got = [];
  const team = ['A', 'B', 'C'].map((name, i) => { const m = room.connect(s => { const o = JSON.parse(s); if (o.t === 'menu' || o.t === 'stay') got.push(name + o.t); }); room.receive(m, { t: 'join', name, v: 1 }); room.receive(m, { t: 'ready', on: true }); return m; });
  const [a, b, c] = team; room.receive(a, { t: 'leave' }); expect(room.vote).toBe(null); room.receive(a, { t: 'start' }); expect(room.game.phase).toBe('play');
  // Deux refus sur trois : la partie continue, et il faut attendre avant de redemander.
  room.receive(a, { t: 'leave' }); expect(room.vote.yes.size).toBe(1); room.receive(b, { t: 'vote', yes: false }); expect(room.vote).toBeTruthy(); room.receive(c, { t: 'vote', yes: false }); expect(room.vote).toBe(null); expect(got.splice(0)).toEqual(['Astay', 'Bstay', 'Cstay']);
  room.receive(a, { t: 'leave' }); expect(room.vote).toBe(null); room.ticks += 700;
  // Sans réponse, le vote s'arrête tout seul.
  room.receive(a, { t: 'leave' }); room.ticks += 700; room.count(); expect(room.vote).toBe(null); expect(got.splice(0).length).toBe(3); room.ticks += 700;
  // Deux oui sur trois : tout le monde rentre au menu et la salle est libre.
  room.receive(a, { t: 'leave' }); room.receive(b, { t: 'vote', yes: true }); expect(got).toEqual(['Amenu', 'Bmenu', 'Cmenu']); expect(room.game.phase).toBe('lobby'); expect(room.game.players.size).toBe(0);
  for (const m of team) room.disconnect(m);
});

test('bonus passifs au maximum : mobilier traversé, vie qui remonte, coups triplés et aimant', () => {
  const max = (p, key) => { p.up[UP[key]] = UPGRADES[UP[key]].max; };
  // Baskets : on traverse un bureau, mais ni les murs ni les zombies, et on n'y est pas à l'abri.
  let [g, a, b, run] = calm(); const desk = g.obstacles[0], y = desk.y + desk.h / 2; b.x = 2300; b.y = 1500;
  Object.assign(a, { x: desk.x - 40, y }); g.setInput(1, 1, 0); run(1); expect(a.x).toBeLessThan(desk.x);
  max(a, 'shoes'); run(0.6); expect(a.x).toBeGreaterThan(desk.x + 40); expect(a.x).toBeLessThan(desk.x + desk.w);
  g.setInput(1, 0, 0); a.x = desk.x + desk.w / 2; const z = g.add(0, { x: a.x, y: desk.y - 150 }); z.hp = z.max = 1e9; const pace = g.snapshot().p[0][7]; for (let i = 0; i < 180; i++) g.step(1 / 30); expect(a.hp).toBeLessThan(100); expect(g.snapshot().p[0][7]).toBeGreaterThan(pace);
  for (const [map, down] of [[0, []], [1, []], [1, GAPS.map((_, i) => [i, 0])]]) for (const f of solids(map, down)) { // au milieu de n'importe quel meuble, un zombie finit par mordre
    const [h, c, d] = calm(); h.map = map; for (const q of down) h.block(q); max(c, 'shoes'); Object.assign(c, { x: f.x + f.w / 2, y: f.y + f.h / 2 }); d.alive = false; d.dead = true; h.zombies = []; h.waveLeft = 1e9;
    const at = { x: f.x + f.w / 2 + 60, y: Math.max(20, f.y - 80) }; h.move(at, 0, 0, 15); h.add(0, at).hp = 1e9; const under = { x: at.x, y: Math.min(1580, f.y + f.h + 80) }; h.move(under, 0, 0, 15); h.add(0, under).hp = 1e9; for (let i = 0; i < 300 && c.hp === 100; i++) h.step(1 / 30); expect([map, f.kind, f.x, f.y, c.hp < 100]).toEqual([map, f.kind, f.x, f.y, true]);
  }
  g.hurt(a, 1e6); expect(a.alive).toBe(false); expect(a.y < desk.y || a.y > desk.y + desk.h).toBe(true);
  // Mutuelle : environ 1 % de la vie par seconde.
  [g, a, b, run] = calm(); max(a, 'health'); a.hp = b.hp = 50; run(10); expect(a.hp).toBeCloseTo(60, 0); expect(b.hp).toBe(50);
  // Heures sup : un coup sur dix est triplé, soit 20 % de dégâts en plus en moyenne.
  max(a, 'overtime'); const dummy = { type: 0, x: 0, y: 0, hp: 1e9, max: 1e9 }; for (let i = 0; i < 20000; i++) g.hit(dummy, 1, a); expect((1e9 - dummy.hp) / 20000 / (1 + 0.12 * 5)).toBeCloseTo(1.2, 1);
  // Double expresso : environ un tir sur cinq repart, jamais deux fois de suite.
  [g, a, b, run] = calm(); a.up[UP.gun] = 1; const shots = () => { const n = g.nextId; for (let i = 0; i < 30 * 400; i++) { g.zombies = [{ id: 1, type: 0, x: 1300, y: 640, hp: 1e9, max: 1e9, cool: 1e9, stun: 1e9 }]; g.waveLeft = 1e9; g.step(1 / 30); } return g.nextId - n; };
  const plain = shots(); a.up[UP.espresso] = 4; const quick = shots(); max(a, 'espresso'); const doubled = shots(); expect(doubled / quick).toBeGreaterThan(1.12); expect(doubled / quick).toBeLessThan(1.4); expect(quick).toBeGreaterThan(plain);
  // Badge : tous les post-it, puis plus rien pendant 30 secondes. L'inventaire surprise reste à faire à la main.
  [g, a, b, run] = calm(); const far = v => ({ id: 900 + v, x: 40, y: 1560, v }); max(a, 'badge'); g.gems = [far(1), { ...far(2), count: true }]; run(0.1); expect(g.gems.map(o => !!o.fly)).toEqual([true, false]);
  g.gems = [far(3)]; run(25); expect(g.gems[0].fly).toBeFalsy(); run(5.5); expect(g.gems[0]?.fly ?? true).toBe(true);
});

test("le réseau ne s'ouvre qu'en choisissant Multijoueur", async () => {
  const host = serve(4330, 10, () => ['127.0.0.2']), lan = `http://127.0.0.2:${host.server.port}/`, reachable = () => fetch(lan).then(r => r.ok, () => false); // 127.0.0.2 joue le rôle de l'adresse du réseau
  const join = mode => new Promise(ok => { const ws = new WebSocket(`ws://127.0.0.1:${host.server.port}/ws`); ws.onopen = () => ws.send(JSON.stringify({ t: 'join', name: 'H', mode, v: VERSION })); ws.onmessage = e => { const m = JSON.parse(e.data); if (m.t === 'you') ok([ws, m]); }; });
  expect(host.server.hostname).toBe('127.0.0.1'); expect(await reachable()).toBe(false);
  const [solo, a] = await join('solo'); expect(a.urls).toEqual([]); expect(await reachable()).toBe(false);
  const [multi, b] = await join('multi'); expect(b.urls).toEqual([lan.slice(0, -1)]); expect(await reachable()).toBe(true);
  solo.close(); multi.close(); host.stop();
});

// Lance tout de suite un passage dans une allée choisie.
function launch(g, lane, dir) { g.rides = [0]; g.step(1 / 30); Object.assign(g.ride, { lane, dir, u: starting(g.map, lane, dir) }); }
const until = (g, done, n = 900) => { while (n-- > 0 && !done()) g.step(1 / 30); return n > 0; };

test('chaises à roulettes et transpalette : ils préviennent, emportent joueurs et zombies contre le mur, puis disparaissent', () => {
  for (const m of [0, 1]) {
    const lanes = m ? MAPS[1].lanes : [{ axis: 'x', at: 0 }, { axis: 'y', at: 0 }], { hurt } = RIDES[m];
    for (const lane of lanes) for (const group of groups(m, lane.axis, lane.at)) {
      for (const f of MAPS[m].obstacles) { const [a, b] = lane.axis === 'x' ? [f.y, f.y + f.h] : [f.x, f.x + f.w]; expect(group.at + group.side <= a || group.at - group.side >= b).toBe(true); } // aucune allée ne traverse un meuble
      for (const dir of [1, -1]) {
        const [g, a, b] = calm(); g.map = m; const size = lane.axis === 'x' ? WORLD.w : WORLD.h, other = lane.axis === 'x' ? 'y' : 'x', to = dir * group.way, spot = f => ({ [lane.axis]: to > 0 ? size * f : size * (1 - f), [other]: group.at });
        Object.assign(a, spot(0.5)); Object.assign(b, { x: 1200, y: 640 }); g.zombies = []; const z = g.add(0, spot(0.55)); z.hp = z.max = 1000; z.cool = 1e9; z.stun = 1e9;
        launch(g, lane, dir); g.ride.next = false; const was = a[lane.axis]; for (let i = 0; i < 60; i++) g.step(1 / 30); expect(a[lane.axis]).toBe(was); Object.assign(z, spot(0.55)); // deux secondes pour partir
        let flag = 0; expect(until(g, () => { flag = Math.max(flag, g.snapshot().p[0][13]); return g.ride.state === RIDE.stop; })).toBe(true);
        expect(flag).toBe(m ? 1 : 2); for (const o of [a, z]) expect(Math.abs(o[lane.axis] - (to > 0 ? size : 0))).toBeLessThan(70);
        expect(a.hp).toBeCloseTo(100 - hurt * 100, 0); expect(z.hp).toBeCloseTo(400, 0); expect(b.hp).toBe(100);
        expect(until(g, () => !g.ride)).toBe(true);
      }
    }
    // Presque plus de vie : le choc ne tue pas.
    const [g, a] = calm(); g.map = m; a.hp = 5; Object.assign(a, { x: 1200, y: groups(m, 'x', lanes[0].at)[0].at }); launch(g, lanes[0], 1); until(g, () => g.ride.state === RIDE.stop); expect(a.alive).toBe(true); expect(a.hp).toBeCloseTo(1, 0);
  }
});

test('course de chaises : dans les deux sens de la salle, avec des abris entre les groupes', () => {
  for (const [axis, n] of [['x', 20], ['y', 22]]) {
    const list = groups(0, axis).toSorted((a, b) => a.at - b.at); expect(list.flatMap(q => q.seats).length).toBe(n);
    for (let i = 1; i < list.length; i++) expect(list[i].at - list[i].side - list[i - 1].at - list[i - 1].side).toBeGreaterThan(70); // jamais deux groupes collés
    // Dans le couloir, entre les quatre chaises et les trois qui viennent en face, deux joueurs de front ne risquent rien.
    const other = axis === 'x' ? 'y' : 'x', mid = (list[0].at + list[0].side + list[1].at - list[1].side) / 2, [g, a, b] = calm(); g.zombies = [];
    Object.assign(a, { [axis]: 800, [other]: mid - 17 }); Object.assign(b, { [axis]: 800, [other]: mid + 17 }); launch(g, { axis, at: 0 }, 1); expect(until(g, () => g.ride.state === RIDE.stop)).toBe(true); for (const p of [a, b]) { expect(p[axis]).toBe(800); expect(p.hp).toBe(100); }
    // Puis elles repartent dans l'autre sens de la salle, une seule fois.
    g.zombies = []; expect(until(g, () => g.ride?.lane.axis === other)).toBe(true); expect(g.ride.state).toBe(RIDE.wait); expect(until(g, () => !g.ride)).toBe(true); expect(g.rides.length).toBe(0);
  }
  // Deux ou trois courses par partie au bureau, assez tôt ; un ou deux passages à l'entrepôt.
  const seen = new Set(); for (let i = 1; i < 200; i++) { const l = new Game(rng(i), 0).rides; seen.add(l.length); expect(l[1]).toBeLessThan(271); for (let j = 1; j < l.length; j++) expect(l[j] - l[j - 1]).toBeGreaterThan(75); expect([1, 2]).toContain(planRides(rng(i), 1).length); }
  expect([...seen].sort()).toEqual([2, 3]);
});

test('surprises rares du bureau : on glisse près du photocopieur, la machine à café explose et brûle', () => {
  const r = rng(5); let n = 0; let big = 0; const rare = GAGS.filter(t => !t.often).length - 1; for (let i = 0; i < 6000; i++) for (const q of planGags(r)) { if (q.kind === GAG.duck) big++; else if (!GAGS[q.kind].often) n++; } n /= rare; expect(Math.abs(big / 6000 - 0.3)).toBeLessThan(0.02); expect(n / 6000).toBeGreaterThan(0.14); expect(n / 6000).toBeLessThan(0.19);
  { const [g, a, b] = calm(); Object.assign(a, { x: 760, y: 900 }); Object.assign(b, { x: 1500, y: 900 }); g.gags = [{ kind: GAG.copier, at: 0 }]; g.zombies = [];
    until(g, () => g.gag?.r > 400); g.setInput(1, 1, 0); g.setInput(2, 1, 0); for (let i = 0; i < 15; i++) g.step(1 / 30); g.setInput(1, 0, 0); g.setInput(2, 0, 0); g.step(1 / 30);
    const [ax, bx] = [a.x, b.x]; for (let i = 0; i < 10; i++) g.step(1 / 30); expect(a.x - ax).toBeGreaterThan(10); expect(b.x).toBe(bx); expect(g.snapshot().p.map(p => p[13])).toEqual([1, 0]);
    expect(until(g, () => !g.gag)).toBe(true); const x = a.x; g.step(1 / 30); expect(a.x).toBe(x); }
  { const [g, a, b] = calm(); Object.assign(a, { x: 1700, y: 880 }); Object.assign(b, { x: 1000, y: 640 }); g.gags = [{ kind: GAG.coffee, at: 0 }]; g.zombies = []; g.add(0, { x: 100, y: 200 }).stun = 1e9; const z = g.add(0, { x: 1745, y: 890 }); z.hp = z.max = 1000; z.stun = 1e9;
    g.step(1 / 30); expect(a.hp).toBe(100); until(g, () => g.gag.on); expect(a.hp).toBeCloseTo(75, 0); expect(z.hp).toBeLessThan(410); for (let i = 0; i < 60; i++) g.step(1 / 30); expect(a.hp).toBeGreaterThan(50); expect(a.hp).toBeLessThan(60); expect(b.hp).toBe(100);
    a.x = 1300; expect(until(g, () => !g.gag)).toBe(true); }
  const [g] = calm(); g.map = 1; g.gags = [{ kind: GAG.copier, at: 0 }]; g.step(1 / 30); expect(g.gag).toBe(null); // rien de tout cela à l'entrepôt
});

test("convoyeurs de l'entrepôt : libres de tout meuble, ils emportent les personnages et s'emballent", () => {
  for (const { parts } of TRACKS) for (const s of parts) for (const f of MAPS[1].obstacles) {
    const x = [s.x, s.x + s.dx * s.len].sort((a, b) => a - b), y = [s.y, s.y + s.dy * s.len].sort((a, b) => a - b);
    expect(x[1] + (s.dy ? 45 : 0) <= f.x || x[0] - (s.dy ? 45 : 0) >= f.x + f.w || y[1] + (s.dx ? 45 : 0) <= f.y || y[0] - (s.dx ? 45 : 0) >= f.y + f.h).toBe(true);
  }
  const [g, a, b] = calm(); g.map = 1; g.gags = []; g.rides = []; g.zombies = []; Object.assign(a, { x: 1000, y: 620 }); Object.assign(b, { x: 1000, y: 800 }); const z = g.add(0, { x: 600, y: 610 }); z.hp = z.max = 1e6; z.stun = 1e9;
  for (let i = 0; i < 30; i++) g.step(1 / 30); expect(a.x).toBeGreaterThan(1060); expect(a.x).toBeLessThan(1110); expect(z.x).toBeGreaterThan(660); expect(b.x).toBe(1000);
  g.gags = [{ kind: GAG.belt, at: 0 }]; until(g, () => g.gag?.on); const x = a.x; for (let i = 0; i < 45; i++) g.step(1 / 30); expect(a.x - x).toBeGreaterThan(250); expect(g.snapshot().bt[1]).toBe(BELT.crazy);
  // Emporté jusqu'au bout du chemin, virages compris, sans jamais rester coincé.
  g.gags = []; for (const [t, end] of [[TRACKS[0], [2384, 740]], [TRACKS[1], [1640, 1584]]]) { Object.assign(a, along(t, 30)); g.gag = { kind: GAG.belt, on: true, left: 1e9, r: 0, x: 0, y: 0, was: [] }; for (let i = 0; i < 600; i++) { g.waveLeft = 99; a.hp = 100; a.alive = true; g.event = null; g.eventIn = 99; g.step(1 / 30); } expect(Math.hypot(a.x - end[0], a.y - end[1])).toBeLessThan(75); }
});

test("surprises de l'entrepôt : rack qui tombe, camion fou, filmeuse", () => {
  const start = kind => { const [g, a, b] = calm(); g.map = 1; g.rides = []; g.gags = [{ kind, at: 0 }]; g.zombies = []; g.add(0, { x: 2300, y: 1500 }).stun = 1e9; return [g, a, b]; };
  { const [g, a, b] = start(GAG.rack); Object.assign(a, { x: 1040, y: 370 }); Object.assign(b, { x: 1200, y: 800 }); g.step(1 / 30); const f = GAPS[g.gag.was[0]], y = f.y + 60; Object.assign(a, { x: f.x + 90, y }); const z = g.add(0, { x: f.x + 300, y }); z.hp = z.max = 1000; z.stun = 1e9; g.gems.push({ id: 9e5, x: f.x + 250, y, v: 1 });
    g.step(1 / 30); expect(a.hp).toBe(100); until(g, () => g.gag.on); expect(a.hp).toBeCloseTo(75, 0); expect(a.x).toBeLessThan(f.x); expect(z.x).toBeGreaterThan(f.x + f.w); expect(b.hp).toBe(100); expect(z.hp).toBeCloseTo(200, 0); expect(g.gems.every(o => o.x < f.x || o.x > f.x + f.w)).toBe(true);
    expect(until(g, () => !g.gag)).toBe(true); g.zombies = [z]; z.stun = 1e9; a.y = f.y + 70; a.hp = 100; g.setInput(1, 1, 0); for (let i = 0; i < 30; i++) g.step(1 / 30); expect(a.x).toBeLessThan(f.x); expect(g.fallen.length).toBe(1); // l'allée reste barrée
    a.up[UP.shoes] = UPGRADES[UP.shoes].max; for (let i = 0; i < 60; i++) g.step(1 / 30); expect(a.x).toBeGreaterThan(f.x + 100); }
  { const [g, a, b] = start(GAG.lorry); g.step(1 / 30); Object.assign(a, { x: g.gag.x + 10, y: 1500 }); Object.assign(b, { x: 1200, y: 800 }); until(g, () => g.gag.on); for (let i = 0; i < 20; i++) g.step(1 / 30);
    expect(a.y).toBeLessThan(LORRY.y); expect(a.hp).toBeCloseTo(75, 0); const n = g.zombies.length; for (let i = 0; i < 90; i++) { a.hp = 100; g.step(1 / 30); } expect(g.zombies.length).toBeGreaterThan(n + 4);
    Object.assign(a, { x: g.gag.x, y: 1500 }); g.step(1 / 30); expect(Math.abs(a.x - g.gag.x)).toBeGreaterThan(LORRY.half); a.x = 100; a.y = 100; expect(until(g, () => { a.hp = b.hp = 100; return !g.gag; })).toBe(true); }
  { const [g, a, b] = start(GAG.wrapper); Object.assign(b, { x: 1200, y: 800 }); g.step(1 / 30); Object.assign(a, { x: 1500, y: 1000 }); until(g, () => a.wrap > g.time, 200); expect(g.snapshot().p[0][13]).toBe(3);
    g.setInput(1, -1, 0); const x = a.x; for (let i = 0; i < 30; i++) g.step(1 / 30); expect(a.x).toBe(x); g.hurt(a, 50); expect(a.hp).toBe(100); for (let i = 0; i < 45; i++) g.step(1 / 30); expect(a.x).toBeLessThan(x); expect(b.wrap).toBe(0); }
});

test('Canard géant : il faut le vaincre, puis le plus gros dé à vingt faces gagne', () => {
  const [g, a, b] = calm(); g.map = 1; g.rides = []; g.gags = [{ kind: GAG.duck, at: 0 }]; g.zombies = []; g.step(1 / 30); const z = g.zombies.find(z => z.type === GIANT); expect(z.hp).toBeGreaterThan(300); for (let i = 0; i < 400; i++) { a.hp = b.hp = 100; g.step(1 / 30); } expect(g.zombies.some(o => o.type === DUCK)).toBe(true);
  let won = null; g.prize = p => { won = p; }; g.hit(z, 1e6, a); expect(g.dice.in).toEqual([1, 2]); const time = g.time, dice = [11, 11, 4, 17]; g.random = () => (dice.shift() - 1) / 20 + 0.001;
  roll(g, 1); roll(g, 1); g.step(1 / 30); expect(g.snapshot().dice[3]).toEqual([[1, 11, 1], [2, 0, 1]]); expect(g.time).toBe(time); // un seul lancer chacun, et le jeu attend
  until(g, () => g.dice.round === 2); expect(g.dice.rolls.size).toBe(0); roll(g, 1); until(g, () => g.dice.win); expect(g.dice.win).toBe(2); until(g, () => !g.dice); expect(won).toBe(b); // le second lance tout seul au bout du temps
  g.removePlayer(2); g.random = rng(3); openDice(g); expect(g.dice.win).toBe(1); // seul : d'office
});

test('Canard en plastique doré : il blesse et repousse tout ce qui est à l’écran, et attend son joueur', () => {
  const [g, a, b] = calm(); g.zombies = []; const near = g.add(0, { x: a.x + 200, y: a.y }), far = g.add(0, { x: a.x + 900, y: a.y }); for (const z of [near, far]) { z.hp = z.max = 1000; z.stun = 1e9; }
  g.prize(a); const x = near.x; for (let i = 0; i < 50; i++) g.step(1 / 30); expect(near.hp).toBeLessThan(970); expect(near.x).toBeGreaterThan(x + 50); expect(far.hp).toBe(1000); expect(g.snapshot().p.map(p => p[14])).toEqual([1, 0]);
  g.removePlayer(1); expect(g.addPlayer(7, 'A', 0).gold).not.toBe(null); g.phase = 'over'; g.start(); expect([...g.players.values()].every(p => p.gold === null)).toBe(true);
});

test('tapis des convoyeurs : aucune latte ne dépasse du cadre et aucune ne manque, bouts et virages compris', () => {
  const total = TRACKS.reduce((n, t) => n + t.len, 0); // dans un virage, ce qui manque à un tronçon est couvert par le suivant
  for (let off = 0; off < 200; off += 3.7) {
    let sum = 0;
    for (const p of slats(off)) { sum += p.len; const ends = [-1, 1].map(k => ({ x: p.x + p.dx * k * (p.len / 2 - 0.01), y: p.y + p.dy * k * (p.len / 2 - 0.01) })); for (const e of ends) expect(under(e)).not.toBe(null); }
    expect(Math.abs(sum - total)).toBeLessThan(6);
  }
});

test("racks tombés : quelles que soient les allées barrées, tout le reste de l'entrepôt reste accessible", () => {
  expect(GAPS.length).toBe(4); const R = Math.max(...BOSSES.map(b => b.r));
  for (let bits = 0; bits < 16; bits++) {
    const obstacles = solids(1, GAPS.map((_, i) => [i, 0]).filter((_, i) => bits >> i & 1));
    for (const r of [PLAYER.r, R]) {
      const free = (x, y) => x >= r && y >= r && x <= 2400 - r && y <= 1600 - r && !obstacles.some(f => Math.hypot(x - Math.max(f.x, Math.min(x, f.x + f.w)), y - Math.max(f.y, Math.min(y, f.y + f.h))) < r);
      const seen = new Set(), queue = [[1200, 640]]; let all = 0; for (let x = 0; x <= 2400; x += 20) for (let y = 0; y <= 1600; y += 20) if (free(x, y)) all++;
      while (queue.length) { const [x, y] = queue.pop(), k = x + ',' + y; if (seen.has(k) || !free(x, y)) continue; seen.add(k); queue.push([x + 20, y], [x - 20, y], [x, y + 20], [x, y - 20]); }
      expect([bits, r, seen.size]).toEqual([bits, r, all]);
    }
    expect(LANES.some(l => obstacles.every(f => l.axis === 'x' ? l.at + 34 <= f.y || l.at - 34 >= f.y + f.h : l.at + 34 <= f.x || l.at - 34 >= f.x + f.w))).toBe(true);
  }
});

test("murs de l'entrepôt : portes et quais ne se chevauchent pas", () => {
  const doors = [...LANES.flatMap(l => [0, 1].map(end => ({ ...l, end }))), ...PORTS];
  for (const [i, a] of doors.entries()) for (const b of doors.slice(i + 1)) if (a.axis === b.axis && a.end === b.end) expect(Math.abs(a.at - b.at)).toBeGreaterThanOrEqual(108);
  for (const l of LANES) if (l.axis === 'y') for (const d of DOCKS) expect(Math.abs(l.at - d)).toBeGreaterThanOrEqual(174);
  for (const [i, d] of DOCKS.entries()) { for (const p of PORTS) if (p.axis === 'y') expect(Math.abs(p.at - d)).toBeGreaterThanOrEqual(174); if (i) expect(d - DOCKS[i - 1]).toBeGreaterThanOrEqual(250); }
});

test('exercice incendie : un zombie avance deux fois moins vite dans le feu', () => {
  const walk = k => { const [g, a] = calm(); g.map = 1; g.rides = []; g.gags = []; Object.assign(a, { x: 1200, y: 120 }); g.zombies = []; const z = g.add(0, { x: 700, y: 120 }); z.hp = z.max = 1e6; z.cool = 1e9;
    startEvent(g, EVENT.drill, [a]); Object.assign(g.event, { x: 1200, y: 800 }); g.event.left = EVENTS[EVENT.drill].time - DRILL.wait - k * DRILL.close; g.step(1 / 30); let way = 0; for (let i = 0; i < 15; i++) { const { x, y } = z; a.hp = 100; g.step(1 / 30); way += Math.hypot(z.x - x, z.y - y); } return way; };
  const free = walk(-0.1), burnt = walk(0.5); expect(free).toBeGreaterThan(10); expect(burnt / free).toBeCloseTo(0.5, 1);
});

test('les canards de Bruno ne s\'accumulent pas sans fin', () => {
  const [g, a] = calm(); g.zombies = []; const z = g.add(FIRST_BOSS, { x: 2000, y: 1500 }); Object.assign(z, { hp: 1e9, max: 1e9, step: 0, next: 1, warn: 0, dash: 0 }); let most = 0;
  for (let i = 0; i < 30 * 60; i++) { for (const p of g.players.values()) p.hp = p.maxHp; z.x = 2000; z.y = 1500; g.toSpawn = 0; g.waveLeft = 1e9; g.zombies = g.zombies.filter(o => o === z || o.type === DUCK); g.step(1 / 30); most = Math.max(most, g.zombies.filter(o => o.type === DUCK).length); }
  expect(most).toBeGreaterThan(3); expect(most).toBeLessThanOrEqual(7 + 4 * g.team);
});

// Un boss donné, face à une équipe qui ne meurt pas et n'attaque pas.
function duel(n, players = 1, map = 0) {
  const g = new Game(rng(40 + n), map), team = Array.from({ length: players }, (_, i) => g.addPlayer(i + 1, 'P' + i, i)); g.start();
  for (const p of team) { p.up.fill(0); p.hp = p.maxHp = 1e6; }
  Object.assign(g, { wave: 3 * (n + 1), toSpawn: 0, waveLeft: 1e9, eventIn: 1e9, rides: [], gags: [], zombies: [], bossDue: n }); g.spawnBoss(team); g.boss.hp = g.boss.max = 1e5;
  return { g, team, p: team[0], run: (s, each) => { for (let i = 0; i < s * 30 && g.phase === 'play'; i++) { g.choice = null; g.pending = 0; each?.(i / 30); g.step(1 / 30); } } };
}
const kinds = (g, type) => g.zombies.filter(z => z.type === type && z.hp > 0);
test('Effrédéric : rater la réunion coûte beaucoup de vie, y être ne coûte que ses charges', () => {
  for (const inside of [false, true]) {
    const { g, p, run } = duel(1); let met = 0, lost = 0;
    run(40, () => { const m = g.fight.meeting; if (m && !met) met = 1; if (m) { p.x = inside ? m.x : m.x > 1200 ? 60 : 2340; p.y = inside ? m.y : 60; p.safe = m.left > 0.1 ? 1e9 : 0; p.hp = p.maxHp; } else if (met === 1) { met = 2; lost = 1 - p.hp / p.maxHp; } });
    expect(met).toBe(2); expect(lost > 0.35).toBe(!inside);
  }
});
test('Fabrice : ses os barrent le passage, il les ronge pour se soigner, sauf si on les casse', () => {
  const { g, p, run } = duel(2); let healed = 0; g.boss.hp = 5e4;
  run(6); const bone = kinds(g, BONE)[0]; expect(bone).toBeDefined();
  p.x = bone.x - 60; p.y = bone.y; p.mx = 1; p.my = 0; run(0.6); expect(Math.hypot(p.x - bone.x, p.y - bone.y)).toBeGreaterThan(34); p.mx = 0;
  run(40, () => { healed = Math.max(healed, g.fight.healed); }); expect(healed).toBeGreaterThan(0); expect(g.boss.hp).toBeGreaterThan(5e4);
  const again = duel(2); again.g.boss.hp = 5e4; again.run(40, () => { for (const z of kinds(again.g, BONE)) again.g.hit(z, 1e9, again.p); }); expect(again.g.boss.hp).toBe(5e4);
});
test('Samuel : toucher une copie la fait exploser, il prend double dégâts endormi, et il est absent le vendredi', () => {
  const { g, p, run } = duel(3); p.safe = 1e9; let copies = 0, slept = 0, gone = 0, back = 0;
  run(75, () => {
    const c = kinds(g, COPY); copies = Math.max(copies, c.length);
    if (c.length === 3 && g.time > c[0].ready) { const n = g.zones.length; g.hit(c[0], 1, p); expect(kinds(g, COPY).length).toBe(2); expect(g.zones.length).toBe(n + 1); }
    if (g.fight.nap > 0) { const hp = g.boss.hp; g.hit(g.boss, 10, p); expect(hp - g.boss.hp).toBeCloseTo(20 * p.boost, 5); slept = 1; }
    if (g.fight.away) { gone = 1; expect(g.zombies.includes(g.boss)).toBe(false); expect(g.snapshot().ft[4][0]).toBe(4); } else if (gone) { back = 1; expect(g.zombies.includes(g.boss)).toBe(true); }
  });
  expect([copies, slept, gone, back]).toEqual([3, 1, 1, 1]); expect(g.fight.week).toBeGreaterThan(1); expect(g.boss.quick).toBeGreaterThan(1);
});
test('Cryptophe : bouclier tenu par ses gardes, puis quatre fantômes, puis géant dans une salle qui se referme', () => {
  for (const players of [1, 4]) {
    const { g, p, run } = duel(4, players), seen = new Set(); for (const q of g.players.values()) q.safe = 1e9;
    g.hit(g.boss, 1e4, p); expect(g.boss.hp).toBe(1e5); expect(kinds(g, GUARD).length).toBe(players + 1);
    for (const z of kinds(g, GUARD)) g.hit(z, 1e9, p); run(0.1); g.hit(g.boss, 9e4, p); expect(g.boss.hp).toBeCloseTo(7e4, 0);
    run(70, () => { g.hit(g.boss, 9e4, p); for (const z of kinds(g, GHOST)) seen.add(z.s); }); expect([...seen]).toEqual([0, 1, 2, 3]);
    expect(g.phase).toBe('over'); expect(g.won).toBe(true);
  }
  const { g, p, run } = duel(4); for (const z of kinds(g, GUARD)) g.hit(z, 1e9, p); run(0.1); Object.assign(g.fight, { phase: 2, ghost: 4 }); g.boss.hp = 3.5e4; run(50, () => { p.x = 30; p.y = 30; if (g.fight.phase < 3) p.hp = p.maxHp; });
  expect(g.fight.area.k).toBeGreaterThan(0.3); expect(p.hp).toBe(0);
});

test('Gryzzly : rare, dans l’open space seulement, et sa vie suit la vague', () => {
  const r = rng(3); let n = 0; for (let i = 0; i < 6000; i++) { const w = rareWave(r, 0); if (w) { n++; expect(GRYZZLY.waves).toContain(w); } expect(rareWave(r, 1)).toBe(0); }
  expect(Math.abs(n / 6000 - GRYZZLY.chance)).toBeLessThan(0.02);
  const life = wave => { const g = new Game(rng(1)); g.addPlayer(1, 'A', 0); g.start(); Object.assign(g, { wave, bossDue: RARE }); g.spawnBoss([...g.players.values()]); return g.boss.hp; };
  expect(life(5)).toBeGreaterThan(100); expect(life(10)).toBeGreaterThan(life(5)); expect(life(10)).toBeLessThan(5000);
});
test('Gryzzly : on déclare ses heures sur la bonne case ; les saisies oubliées le rendent plus rapide, puis furieux', () => {
  for (const good of [true, false]) {
    const { g, team, run } = duel(RARE, 2); let asked = 0, angry = 0, refused = 0, before = null;
    run(70, () => {
      const h = g.fight.hours; if (h && h !== before) { asked++; before = h; expect(h.who.size).toBe(2); }
      if (h?.refused.size) refused = 1; if (g.fight.angry > 0) angry = 1;
      for (const p of team) { const t = h?.who.get(p.id), at = t >= 0 ? h.boxes[t] : null; if (good && at) { p.x = at.x; p.y = at.y; } else if (!good) { p.x = 60; p.y = 60; } p.hp = p.maxHp; }
    });
    expect(asked).toBeGreaterThan(2); expect(angry).toBe(good ? 0 : 1); expect(refused).toBe(good ? 1 : 0); expect((g.boss.quick ?? 1) > 1).toBe(!good);
    if (good) { g.boss.hp = 1; g.hit(g.boss, 10, team[0]); g.step(1 / 30); expect(g.won).toBe(false); expect(g.phase).toBe('play'); expect(g.dice.item).toBe(2); while (g.dice) g.step(1 / 30); expect(team.filter(p => p.relic === 2).length).toBe(1); g.step(1 / 30); expect(team[0].free).toBe(true); for (let i = 0; i < 31 * 30; i++) { g.choice = null; g.pending = 0; team[0].hp = team[1].hp = 1e6; g.step(1 / 30); } expect(team[0].free).toBe(false); }
  }
});

test('la phrase d’un boss se lit avant le choix d’une amélioration', () => {
  const { g, p } = duel(1); g.pending = 1; g.step(1 / 30); expect(g.choice).toBe(null);
  for (let i = 0; i < 150; i++) { p.hp = p.maxHp; g.step(1 / 30); } expect(g.choice).not.toBe(null);
  g.choice = null; g.pending = 0; g.boss.hp = 1; g.hit(g.boss, 10, p); g.step(1 / 30); g.pending = 1;
  for (let i = 0; i < 90; i++) g.step(1 / 30); expect(g.choice).toBe(null); for (let i = 0; i < 60; i++) g.step(1 / 30); expect(g.choice).not.toBe(null);
});

test('nouveaux bonus passifs : 4 au plus, et chacun fait ce que dit sa carte', () => {
  const max = (p, key) => { p.up[UP[key]] = UPGRADES[UP[key]].max; }, foe = (g, x, y) => { const z = g.add(0, { x, y }); z.hp = z.max = 1e6; z.stun = 1e9; z.cool = 1e9; return z; };
  let [g, a, b, run] = calm();
  for (let i = 0; i < 80; i++) for (const o of [g.offer(a)]) g.apply(a, o.find(u => !UPGRADES[u].weapon) ?? o[0]);
  expect(UPGRADES.filter((u, i) => !u.weapon && u.key !== 'snack' && a.up[i]).length).toBe(MAX_PASSIVES);
  // EPI : un tiers de dégâts en moins, et le premier coup de chaque vague ne compte pas.
  const loss = (p, n = 10) => { p.hp = 100; g.hurt(p, n); return 100 - p.hp; };
  [g, a, b, run] = calm(); const plain = loss(a); a.up[UP.epi] = 2; expect(loss(a)).toBeCloseTo(plain * 0.84, 5); max(a, 'epi'); expect(loss(a)).toBe(0); expect(loss(a)).toBeCloseTo(plain * 0.68, 5); g.wave++; expect(loss(a)).toBe(0);
  // Formation : plus d'expérience pour celui qui ramasse, puis un quatrième choix.
  const xp = p => { g.xp = 0; g.gems = [{ id: 1, x: p.x, y: p.y, v: 10 }]; g.collect([p], 1 / 30); return g.xp; };
  [g, a, b, run] = calm(); g.level = 999; expect(xp(a)).toBe(10); expect(g.offer(a).length).toBe(3); max(a, 'training'); expect(xp(a)).toBeCloseTo(14, 5); expect(xp(b)).toBe(10); expect(g.offer(a).length).toBe(4); expect(g.offer(b).length).toBe(3);
  // Rouleau XXL : la flaque est plus large, et parfois énorme.
  const pools = () => { const r = new Set(); for (let i = 0; i < 90; i++) { a.cd = {}; a.again = {}; g.devices = []; g.step(1 / 30); for (const d of g.devices) r.add(d.r); } return [...r].sort((x, y) => x - y); };
  [g, a, b, run] = calm(); a.up[UP.ink] = 1; foe(g, a.x + 150, a.y); expect(pools()).toEqual([62]); a.up[UP.xxl] = 2; expect(pools()).toEqual([74]); max(a, 'xxl'); expect(pools()).toEqual([87, 174]);
  // Batterie : l'imprimante dure plus longtemps, puis explose.
  [g, a, b, run] = calm(); a.up[UP.printer] = 1; foe(g, a.x + 150, a.y); g.step(1 / 30); expect(g.devices[0].life).toBeCloseTo(7, 0); g.devices = []; a.cd = {}; max(a, 'battery'); g.step(1 / 30); const d = g.devices[0]; expect(d.life).toBeCloseTo(11.2, 0);
  a.up[UP.printer] = 0; const near = foe(g, d.x + 40, d.y), was = near.hp; d.life = 0.01; d.tick = 9; g.step(1 / 30); expect(g.devices.length).toBe(0); expect(was - near.hp).toBeCloseTo(30, 0);
  // Esprit d'équipe : relevé plus rapide, puis protégé 5 secondes.
  const lift = lvl => { [g, a, b, run] = calm(); a.up[UP.spirit] = lvl; b.x = a.x + 20; b.y = a.y; g.hurt(b, 1e6); let t = 0; while (!b.alive && t < 10) { g.step(1 / 30); t += 1 / 30; } return [t, b.safe - g.time]; };
  const [slow, short] = lift(0), [fast, long] = lift(3); expect(fast).toBeLessThan(slow * 0.6); expect(short).toBeCloseTo(2, 1); expect(long).toBeCloseTo(5, 1);
  // En solo, il relève son joueur une seule fois.
  g = new Game(rng(3)); a = g.addPlayer(1, 'A', 0); g.start(); a.up[UP.spirit] = 1; g.lose(a, 1e6); g.step(1 / 30); expect(a.alive).toBe(true); expect(a.hp).toBeCloseTo(a.maxHp * 0.4, 5); a.safe = 0; g.lose(a, 1e6); g.step(1 / 30); expect(g.phase).toBe('over');
});

test('la difficulté change la vie des zombies et les dégâts reçus, et se choisit avec la carte', async () => {
  const { Room } = await import('../src/room.js'), seen = hard => { const g = new Game(rng(5)), p = g.addPlayer(1, 'A', 0); g.hard = hard; g.start(); g.zombies = []; g.hurt(p, 20); return [g.add(0, { x: 50, y: 50 }).max, p.maxHp - p.hp]; };
  const [easy, normal, tough] = [0, 1, 2].map(seen); for (const i of [0, 1]) { expect(easy[i]).toBeLessThan(normal[i]); expect(tough[i]).toBeGreaterThan(normal[i]); }
  const room = new Room(); room.close(); let last; const m = room.connect(s => { const o = JSON.parse(s); if (o.t === 'r') last = o; });
  room.receive(m, { t: 'join', name: 'A', hard: 2, v: 1 }); expect(last.hard).toBe(2); room.receive(m, { t: 'hard', hard: 7 }); expect(last.hard).toBe(1); room.receive(m, { t: 'hard', hard: 0 }); expect(last.hard).toBe(0);
  room.receive(m, { t: 'ready', on: true }); room.receive(m, { t: 'start' }); room.receive(m, { t: 'hard', hard: 2 }); expect(room.game.hard).toBe(0); room.disconnect(m);
});

test("écran de fin : choisir la prochaine carte ne change rien à la partie finie, puis elle démarre avec ce choix", async () => {
  const { Room } = await import('../src/room.js'), { Records } = await import('../src/records.js'), records = new Records(); records.unlock(); const room = new Room(false, true, records), out = []; room.close();
  const [a, b] = [0, 1].map(() => room.connect(s => out.push(JSON.parse(s)))), tick = () => { room.last = performance.now() - 40; room.update(); return out.findLast(q => q.t === 's'); };
  for (const m of [a, b]) { room.receive(m, { t: 'join', name: 'P' + m.id, map: 0, hard: 1, v: 1 }); room.receive(m, { t: 'ready', on: true }); }
  room.receive(a, { t: 'start' }); room.receive(b, { t: 'map', map: 2 }); expect(room.next.map).toBe(0); // pas pendant la partie
  room.game.phase = 'over'; room.game.won = true; room.receive(b, { t: 'map', map: 3 }); room.receive(a, { t: 'hard', hard: 2 });
  expect(out.findLast(q => q.t === 'r')).toMatchObject({ map: 0, hard: 1, next: [3, 2] }); expect(tick().outro).toBe(undefined); // la cinématique du Maître du Temps ne part pas par erreur
  room.receive(b, { t: 'map', map: 1 }); for (const m of [a, b]) room.receive(m, { t: 'ready', on: true }); room.receive(a, { t: 'start' });
  expect([room.game.phase, room.game.map, room.game.hard]).toEqual(['play', 1, 2]); expect(out.findLast(q => q.t === 'r')).toMatchObject({ map: 1, hard: 2, next: [1, 2] }); expect(tick().intro).toBeTruthy();
});

test('le classement reste dans son fichier, garde le record de chaque équipe et survit à un fichier abîmé', async () => {
  const { Records, recordsFile } = await import('../src/records.js'), { Room } = await import('../src/room.js'), fs = await import('node:fs'), { join } = await import('node:path');
  expect(recordsFile({ APPDATA: 'X' }, 'H')).toBe(join('X', 'OpenSpaceSurvivor', 'classement.json')); expect(recordsFile({}, 'H')).toContain('H');
  const dir = fs.mkdtempSync(join((await import('node:os')).tmpdir(), 'classement-')), file = join(dir, 'sous', 'classement.json'), game = o => ({ map: 'bureau', level: 'cdi', names: ['A'], won: false, wave: 5, time: 200, kills: 50, ...o });
  const r = new Records(file); expect(r.list()).toEqual([]); expect(r.add(game())).toEqual({ place: 1, best: null });
  expect(r.add(game({ names: ['B'], won: true, wave: 15, time: 700 })).place).toBe(1); expect(r.add(game({ names: ['C'], won: true, wave: 15, time: 800, level: 'heures-sup' })).place).toBe(1);
  expect(r.add(game({ wave: 4 })).place).toBe(0); expect(r.add(game({ wave: 8 }))).toMatchObject({ place: 3, best: { wave: 5 } });
  r.add(game({ names: ['A', 'B'] })); expect(r.add(game({ names: ['b', 'a'], wave: 3 })).place).toBe(0); // même équipe dans un autre ordre
  const again = new Records(file); expect(again.top('bureau', true).map(o => o.names[0])).toEqual(['C', 'B', 'A']); expect(again.top('bureau', false).length).toBe(1); expect(again.games.every(o => /^\d+\.\d+/.test(o.version))).toBe(true);
  // Une partie finie y entre une seule fois.
  const room = new Room(true, false, again); room.close(); const got = [], m = room.connect(s => { const o = JSON.parse(s); if (o.t === 'rank') got.push(o); }); room.receive(m, { t: 'join', name: 'Zoé', map: 1, v: 1 }); room.game.phase = 'over';
  for (let i = 0; i < 5; i++) { room.last = performance.now() - 1000 / 30; room.update(); } expect(got.length).toBe(1); expect(again.top('entrepot', true)[0].names).toEqual(['Zoé']); room.disconnect(m);
  fs.writeFileSync(file, '{"games": [abîmé'); expect(new Records(file).list()).toEqual([]); expect(fs.existsSync(file + '.abime')).toBe(true); fs.rmSync(dir, { recursive: true });
});
