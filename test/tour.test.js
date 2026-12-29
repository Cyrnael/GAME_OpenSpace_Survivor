// La tour de bureaux, vue de côté : saut, échelles, ascenseur, planchers, étages, Laveur de vitres et Raclette géante.
import { test, expect } from 'bun:test';
import { Game } from '../src/sim.js';
import { MAPS } from '../src/maps.js';
import { FIRST_BOSS } from '../src/shared.js';
import { THING } from '../src/fight-kit.js';
import { TIP } from '../src/tips.js';
import { guide } from '../src/guide.js';
import { HOTESSE, CHEF, COMPTABLE, ASCENSORISTE, PATRON, DESKWORK, PUREE, BILLS, SHAFT, CHOPPER, HOOKS } from '../src/fights-tour.js';
import { BOSSES, LAVEUR, RARES } from '../src/bosses.js';
import { RELIC } from '../src/relics.js';
import { DESK, STACK, rebuild, FOOT, BASE, LIFT, SAY, STAGES, crack, crackX, crackY, fragile, leaveStage, levelY, route, settle, solidsOf } from '../src/tour.js';
import { WASH } from '../src/laveur.js';

const TOUR = MAPS.findIndex(m => m.side), STEP = 1 / 30;
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function tower(n = 1, calm = true) {
  const g = new Game(rng(7), TOUR); for (let i = 1; i <= n; i++) g.addPlayer(i, 'J' + i, i - 1); g.start(); g.choice = g.styles = null; const p = g.players.get(1);
  if (calm) { g.toSpawn = 0; Object.assign(g.tw, { crackIn: 1e9, breakIn: 1e9 }); for (const q of g.players.values()) q.cd = q.cd?.map?.(() => 1e9) ?? q.cd; }
  const run = (t, each) => { for (let i = 0; i < t * 30; i++) { if (calm) { g.waveLeft = 1e9; g.eventIn = 1e9; g.choice = null; } g.step(STEP); each?.(); } };
  const put = (q, x, y = BASE) => { q.x = x; q.y = y - FOOT; Object.assign(q.legs, { on: true, vy: 0, climb: false }); };
  return { g, t: g.tw, p, run, put };
}

test('on saute, on monte aux échelles et on redescend à travers le plancher', () => {
  const { g, p, run, put } = tower(); put(p, 900); let top = p.y; g.setInput(1, 0, 0, true); run(0.7, () => { top = Math.min(top, p.y); }); expect(BASE - FOOT - top).toBeGreaterThan(100);
  g.setInput(1, 0, 0, false); run(1); const l = g.tw.S.ladders.find(q => q.y2 === BASE); put(p, l.x); g.setInput(1, 0, -1, false); run(2); expect(p.y + FOOT).toBe(l.y1);
  g.setInput(1, 0, 0, false); run(0.2); g.setInput(1, 0, 1, false); run(1.5); expect(p.y + FOOT).toBeGreaterThan(l.y1);
});

test("l'ascenseur soigne, monte, tombe en panne et se répare à plusieurs", () => {
  const { g, t, p, run, put } = tower(3); put(p, LIFT.x); p.hp = 50; run(1); expect(p.hp).toBeGreaterThan(50);
  g.setInput(1, 0, -1, false); run(1.6); expect(t.lift.level).toBe(1); expect(p.y + FOOT).toBe(levelY(1)); g.setInput(1, 0, 0, false);
  t.lift.charge = 0; run(0.1); expect(t.lift.state).toBe(2); expect(t.msg).toBe(SAY.broken); for (const q of g.players.values()) put(q, LIFT.x + 90, levelY(1));
  run(LIFT.fix); expect(t.lift.state).toBeLessThan(2);
});

test("un ascenseur laissé en panne se décroche, sans jamais tuer, puis redémarre", () => {
  const { t, p, run, put } = tower(); t.lift.charge = 0; run(0.1); put(p, 500); t.lift.left = 0.2; run(0.3); expect(t.lift.state).toBeGreaterThan(2);
  put(p, LIFT.x); run(1); expect(p.alive).toBe(true); run(LIFT.wait + 1); expect(t.lift.state).toBeLessThan(2);
});

test('un plancher fendu prévient, tombe, blesse dessous, revient, et le chemin des zombies suit', () => {
  const { g, t, p, run, put } = tower(); const id = fragile[0].find(i => i < 8); p.safe = 0; expect(crack(g, id)).toBe(true); put(p, crackX(id) + 100, settle(t.S, crackX(id) + 100, crackY(id)) + FOOT); g.zombies = []; const z = g.add(0, { x: 500, y: levelY(3) - FOOT }), hp = p.hp;
  run(1); expect(t.gone).toEqual([]); expect(g.snapshot().tw[2][0][0]).toBe(id); run(1); expect(t.gone).toEqual([id]); expect(p.hp).toBeLessThan(hp); expect(crackY(id)).toBeLessThan(BASE); expect(z.y).toBeLessThan(BASE);
  t.cracks[0].left = 0.05; run(0.2); expect(t.gone).toEqual([]);
  for (let s = 0; s < STAGES.length; s++) { const S = solidsOf(s), via = route(S, [{ x: LIFT.x, y: BASE - FOOT }]); expect(via.filter(e => !e).length).toBe(1); } // tout le monde peut rejoindre le rez-de-chaussée
});

test("cinq étages : une fois l'étage nettoyé, tous à l'ascenseur, et le Grand Patron battu fait gagner", () => {
  const { g, t, run, put } = tower(2);
  g.wave = 3; leaveStage(g); expect(g.snapshot().tw[5]).toBeGreaterThan(10); for (const q of g.players.values()) put(q, LIFT.x); run(0.2); expect(t.ride).toBeGreaterThan(0); run(3.2); expect(t.stage).toBe(1); expect(g.wave).toBe(4);
  Object.assign(t, { stage: STAGES.length - 1, crackIn: 1e9 }); g.wave = 14; g.nextWave(); g.eventIn = 1e9; for (let i = 0; i < 30 * 60 && !g.boss; i++) { g.zombies = []; g.toSpawn = 0; for (const p of g.players.values()) p.hp = p.maxHp; g.step(STEP); }
  expect(BOSSES[g.boss?.type - FIRST_BOSS]?.name).toContain('GRAND PATRON'); expect(g.phase).toBe('play'); g.hit(g.boss, 1e9, g.players.get(1)); run(1); expect(g.won).toBe(true);
});

test('le Laveur de vitres : la mousse se saute, le plongeon le laisse sonné de l\'autre côté', () => {
  expect(RARES[TOUR]).toBe(LAVEUR); expect(BOSSES[LAVEUR].name).toContain('LAVEUR');
  const { g, p, run, put } = tower(2); g.wave = 5; g.bossDue = LAVEUR; run(0.2); const z = g.boss, f = g.fight, q = g.players.get(2); expect(z).toBeTruthy(); z.hp = z.max = 1e9;
  const cast = kind => { f.cast = { kind, level: 0, t: 0, hit: new Set() }; }; z.next = 1e9; put(p, 1200); put(q, 900, levelY(1)); q.hp = p.hp = 100; g.tw.lift.state = 4; g.tw.lift.left = 1e9;
  cast(1); g.shots = []; run(WASH.foam.warn + WASH.foam.time + 0.2, () => { g.zombies = [z]; g.shots = []; z.next = 1e9; }); expect(p.hp).toBeLessThan(100); expect(q.hp).toBeGreaterThan(99);
  const side = f.side; cast(2); run(WASH.dive.warn + 2, () => { g.zombies = [z]; g.shots = []; z.next = 1e9; }); expect(f.side).toBe(1 - side); expect(g.snapshot().tw[9][0]).toBe(1 - side);
});

test('la Raclette géante balaie un seul côté, sur toute la hauteur', () => {
  const { g, p, run, put } = tower(); put(p, 1200); const at = [[1500, 0], [1700, 2], [1900, 1], [600, 0]].map(([x, n]) => Object.assign(g.add(0, { x, y: levelY(n) - FOOT }), { x, hp: 1e5, max: 1e5, stun: 1e9, entered: true }));
  g.prize(p, RELIC.wipe); expect(g.snapshot().p[0][14]).toBe(RELIC.wipe); p.gold = 0; p.up.fill(0); run(0.2); for (const z of at.slice(0, 3)) expect(z.hp).toBeLessThan(1e5 - 50); expect(at[3].hp).toBe(1e5);
});

test('de 1 à 8 joueurs : trois minutes agitées sans erreur, images légères', () => {
  for (const n of [1, 2, 4, 8]) {
    const { g } = tower(n, false), r = rng(n); let big = 0;
    for (let i = 0; i < 30 * 180 && g.phase === 'play'; i++) {
      if (i % 9 === 0) for (const p of g.players.values()) g.setInput(p.id, Math.round(r() * 2 - 1), Math.round(r() * 2 - 1), r() < 0.3);
      if (g.choice) for (const id of [...g.choice.offers.keys()]) g.pick(id, 0); for (const p of g.players.values()) p.hp = p.maxHp;
      if (i % 400 === 0) leaveStage(g); g.step(STEP); if (i % 30 === 0) big = Math.max(big, JSON.stringify(g.snapshot()).length);
      for (const o of [...g.players.values(), ...g.zombies]) if (!Number.isFinite(o.x + o.y) || o.y > BASE) throw new Error('perdu : ' + JSON.stringify([o.x, o.y]));
    }
    expect(big).toBeLessThan(40000);
  }
});

// Un combat de la tour, prêt à commencer, sans autre zombie que le boss.
const duel = (n, boss) => { const o = tower(n), { g } = o; g.tw.stage = boss - HOTESSE; g.wave = (boss - HOTESSE + 1) * 3; rebuild(g); g.bossDue = boss; g.toSpawn = 0; g.eventIn = 1e9; g.tw.crackIn = 1e9; g.tw.winIn = 1e9; o.run(0.2); g.boss.hp = g.boss.max = 1e6; g.boss.next = 1e9; const calm = () => { g.zombies = g.zombies.filter(z => z === g.boss); g.shots = []; g.boss.next = 1e9; for (const p of g.players.values()) p.shots = []; }; return { ...o, b: g.boss, f: g.fight, go: (s, fn) => o.run(s, () => { calm(); fn?.(); }) }; };
const kinds = g => (g.snapshot().ft[7] ?? []).map(q => q[1]);
test("l'Hôtesse : un mauvais badge fait mal, le bon ouvre le guichet pour un temps", () => {
  const { g, p, b, f, go, put } = duel(2, HOTESSE); go(0.1); expect(f.shut).toBe(true); expect(kinds(g)).toEqual(expect.arrayContaining([THING.pass, THING.wanted])); g.hit(b, 100, p); const low = 1e6 - b.hp; expect(low).toBeLessThan(60);
  const bad = f.passes.find(q => q.c !== f.want), was = p.hp; Object.assign(p, { x: bad.x, y: bad.y }); go(0.1); expect(p.hp).toBeLessThan(was); expect(f.shut).toBe(true); go(1, () => put(p, 1200)); p.held = 0; const ok = f.passes.find(q => q.c === f.want); Object.assign(p, { x: ok.x, y: ok.y }); go(0.05); expect(f.shut).toBe(false); expect(f.passes.length).toBe(0);
  go(DESKWORK.open(2) + 0.3); expect(f.shut).toBe(true); expect(f.passes.length).toBe(4);
});
test('le Chef : la purée brûle au sol et pas sur les tables, un plateau renvoyé le touche', () => {
  const { g, p, b, f, go, put } = duel(2, CHEF), q = g.players.get(2), d = STAGES[1].desks[0]; f.puree = { t: 0 }; p.hp = q.hp = 100; const keep = () => { put(p, 1100); Object.assign(q, { x: d[0], y: BASE - DESK - FOOT }); }; go(PUREE.warn - 0.2, keep); expect(p.hp).toBeGreaterThan(99); go(2, keep); expect(p.hp).toBeLessThan(90); expect(q.hp).toBeGreaterThan(99);
  go(4); f.trays = [{ id: 9e5, x: 900, y: BASE - FOOT, to: BASE - FOOT, s: 1, back: true, by: p }]; b.x = 1000; const hp = b.hp; go(0.5); expect(b.hp).toBeLessThan(hp - 1e4); expect(f.trays.length).toBe(0);
});
test('la Comptable : ses piles deviennent des marches, puis disparaissent', () => {
  const { g, p, b, f, go } = duel(2, COMPTABLE); go(3); expect(f.piles.length).toBeGreaterThan(0); expect(g.tw.S.pieces.filter(q => q.look === 'stack').length).toBe(f.piles.length * STACK.tall); expect(g.snapshot().tw[1].some(i => i >= STACK.from)).toBe(true);
  p.y = b.y; let was = b.hp; g.hit(b, 100, p); const near = was - b.hp; p.y = b.y + 300; was = b.hp; g.hit(b, 100, p); expect(was - b.hp).toBeLessThan(near * 0.6); go(BILLS.time + 1); expect(f.piles.length).toBe(0); expect(g.tw.S.pieces.some(q => q.look === 'stack')).toBe(false);
});
test("l'Ascensoriste : une cabine écrase sa colonne, le bouton d'arrêt le coince", () => {
  const { g, p, f, go, put } = duel(2, ASCENSORISTE), q = g.players.get(2); p.hp = q.hp = 100; f.cabs = [{ id: 9e5, x: 900, t: 0, hit: new Set() }]; go(SHAFT.warn + SHAFT.fall + 0.1, () => { put(p, 900); put(q, 1200); }); expect(p.hp).toBeLessThan(100); expect(q.hp).toBeGreaterThan(99);
  go(2); const at = f.buttons[0]; expect(at).toBeTruthy(); go(SHAFT.press + 0.2, () => Object.assign(p, { x: at.x, y: at.y })); expect(f.daze).toBeGreaterThan(0); expect(f.buttons.length).toBe(0);
});
test('le Grand Patron : la caisse larguée au bon moment le fait tomber sur le toit', () => {
  const { p, b, f, go } = duel(2, PATRON), lever = HOOKS[1]; go(4, () => { f.park = 1; f.left = 5; }); expect(Math.abs(b.x - HOOKS[1][0])).toBeLessThan(CHOPPER.reach); const hp = b.hp;
  go(CHOPPER.press + 0.5, () => { f.park = 1; f.left = 5; Object.assign(p, { x: lever[1], y: levelY(lever[2]) - FOOT }); }); expect(b.hp).toBeLessThan(hp); expect(f.daze).toBeGreaterThan(0); go(1.5); expect(b.y).toBe(BASE - FOOT); go(CHOPPER.daze + 3, () => Object.assign(p, { x: 1600, y: BASE - FOOT })); expect(b.y).toBeLessThan(levelY(3));
});
test('les aides de la tour montrent où aller', () => {
  const tw = [1], base = { ft: [TIP.puree, 0, 0, 0, 0, 0, 0, [[0, THING.puree, 1200, BASE, 800, 0, 0, 1]]], team: [], me: 1, obstacles: [], tw }; expect(guide({ ...base, at: { x: 700, y: BASE - FOOT } })).toMatchObject({ x: 760, look: 'danger' }); expect(guide({ ...base, at: { x: 760, y: BASE - DESK - FOOT } })).toEqual({ ok: true });
  const cab = { ...base, ft: [TIP.crush, 0, 0, 0, 0, 0, 0, [[5, THING.cab, 500, BASE, SHAFT.half, 0, 0, 0]]] }; expect(guide({ ...cab, at: { x: 480, y: BASE - FOOT } }).x).toBeGreaterThan(580);
});
