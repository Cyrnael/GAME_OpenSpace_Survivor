// Les boss de la salle des serveurs, un combat à la fois : le boss est immobile et muet, on lui fait faire une seule attaque.
import { test, expect } from 'bun:test';
import { Game } from '../src/sim.js';
import { FIRST_BOSS, COPY } from '../src/shared.js';
import { BOSSES, ORDER, RARES } from '../src/bosses.js';
import { FIGHTS, TIP } from '../src/fights.js';
import { SERVERS } from '../src/maps.js';
import { PLUGS, LOCK, AIR, SPOOK, TOWER, VIRUS } from '../src/fights-serveurs.js';
import { outage } from '../src/servers.js';
import { thingView, THING } from '../src/fight-kit.js';
import { codeOf } from '../public/duels-serveurs2d.js';

const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const put = (o, x, y) => { o.x = x; o.y = y; };
function duel(n, players = 1, seed = 5) {
  const g = new Game(rng(seed + n), SERVERS), team = Array.from({ length: players }, (_, i) => g.addPlayer(i + 1, 'P' + i, i)); g.start(); Object.defineProperty(g, 'obstacles', { value: [], configurable: true });
  for (const p of team) { p.up.fill(0); p.hp = p.maxHp = 1e6; }
  Object.assign(g, { wave: 3, toSpawn: 0, waveLeft: 1e9, eventIn: 1e9, rides: [], gags: [], zombies: [], bossDue: n }); g.srv.nextOut = g.srv.nextPatch = 1e9; for (const w of g.srv.wires) w.left = 1e9;
  g.spawnBoss(team); const b = g.boss; b.hp = b.max = 1e5; b.next = 1e9;
  const run = (s, each) => { for (let i = 0; i < s * 30 && g.phase === 'play'; i++) { g.choice = null; g.pending = 0; b.next = 1e9; each?.(i / 30); g.step(1 / 30); } };
  const face = (p, q) => g.setAim(p.id, Math.atan2(q.y - p.y, q.x - p.x), true);
  return { g, f: g.fight, b, team, p: team[0], run, face, use: name => FIGHTS[n].attacks[name](g, b, team[0]) };
}

test('la salle a ses cinq boss et son boss rare', () => { expect(ORDER[SERVERS]).toEqual([19, 20, 21, 22, 23]); expect(BOSSES[RARES[SERVERS]].name).toBe('Le GRAND VIRUS'); });

test('Stagiaire : il débranche, le noir tombe à la moitié ; tout rebranché, il prend le courant', () => {
  const { g, f, b, p, run, use } = duel(19); expect(f.plugs.length).toBe(PLUGS.n(1)); put(p, 60, 60); use('yank'); const q = f.target; put(b, q.x + 60, q.y); run(PLUGS.pull + 0.3, () => put(p, 60, 60)); expect(q.k).toBeLessThan(1); expect(f.dark).toBe(false);
  for (const o of f.plugs) o.k = 0; run(0.2, () => put(p, 60, 60)); expect(f.dark).toBe(true); expect(outage(g)).toBe(true); expect(g.snapshot().sv[0]).toBe(2);
  for (const o of f.plugs) run(PLUGS.plug + 0.2, () => { put(p, o.x, o.y); if (o !== f.plugs.at(-1)) for (const e of f.plugs) if (e.k > 0.99) e.k = 1; }); expect(f.dark).toBe(false); expect(outage(g)).toBe(false); expect(f.daze).toBeGreaterThan(0);
});

test('Mot de passe : blindé ; les bons symboles dans l’ordre l’ouvrent, un mauvais remet tout à zéro', () => {
  const { g, f, b, p, run, face } = duel(20); const hp = b.hp; g.hit(b, 100, p); expect(b.hp).toBe(hp); put(b, 60, 1500);
  const code = g.snapshot().ft[7].find(q => q[1] === THING.code); expect(codeOf(code)).toEqual(f.code); expect(codeOf([0, 0, 0, 0, 3, 0, 0, 12])).toEqual([0, 1, 2]);
  const shootAt = c => { const q = f.pads.find(o => o.c === c); for (const o of f.pads) if (o !== q) put(o, 60, 60); put(q, 1200, 800); put(p, 1200, 1000); face(p, q); };
  shootAt(f.code[0]); run(LOCK.good + 0.1); expect(f.at).toBe(1);
  shootAt(f.pads.find(o => !f.code.includes(o.c)).c); run(LOCK.bad + 0.1); expect(f.at).toBe(0); expect(g.shots.length).toBeGreaterThan(5);
  for (const c of [...f.code]) { shootAt(c); run(LOCK.good + 0.07); } expect(f.open).toBeGreaterThan(0); g.hit(b, 100, p); expect(b.hp).toBeLessThan(hp);
  run(LOCK.open(1) + 0.2); expect(f.open <= 0).toBe(true); expect(f.pads.length).toBe(LOCK.pads); expect(g.snapshot().ft[0]).toBe(TIP.password);
});

test('Climatisation : elle repousse, tombe en panne, et la salle chauffe jusqu’à ce qu’on la relance', () => {
  const { g, f, b, p, run, use } = duel(21); put(b, 1200, 800); put(p, 1200, 1000); use('blow'); run(AIR.warn + AIR.blow + 0.1); expect(p.y).toBeGreaterThan(1200);
  use('blow'); run(AIR.warn + AIR.blow + 0.1); expect(f.broken).toBe(true); const hp = b.hp; g.hit(b, 100, p); expect(hp - b.hp).toBeCloseTo(100 * AIR.weak * p.boost, 3);
  put(p, 60, 60); const far = () => { put(p, 60, 60); for (const q of f.switches) put(q, 2000, 1400); }; run(AIR.heat(1) - 1, far); const life = p.hp; expect(f.heat).toBeGreaterThan(0.9); run(3, far); expect(p.hp).toBeLessThan(life);
  for (const q of [...f.switches]) run(AIR.fix + 0.1, () => put(p, q.x, q.y)); expect(f.broken).toBe(false); run(AIR.cool + 0.5); expect(f.heat).toBe(0);
});

test('Technicien fantôme : dans le noir, rien ne l’atteint sans lampe ; éclairé, il finit ébloui', () => {
  const { g, f, b, p, run, use } = duel(22); put(b, 1200, 800); put(p, 1200, 1100); use('off'); g.setAim(1, Math.PI / 2, false); run(0.3, () => put(b, 1200, 800)); let hp = b.hp; g.hit(b, 100, p); expect(b.hp).toBe(hp); expect(g.snapshot().z.find(z => z[3] === FIRST_BOSS + 22)[5]).toBe(22);
  let dazed = 0; g.setAim(1, -Math.PI / 2, false); run(SPOOK.dazzle + 0.3, () => { put(b, 1200, 800); if (f.daze > 0) dazed = 1; }); expect(dazed).toBe(1); hp = b.hp; g.hit(b, 100, p); expect(b.hp).toBeLessThan(hp);
  run(SPOOK.dark); expect(f.dark).toBe(false); expect(outage(g)).toBe(false);
});

test('Serveur central : un côté à la fois, quatre disques un par un, laser et tourelles', () => {
  const { g, f, b, p, run, use, face } = duel(23); put(p, b.x + 200, b.y); f.face = Math.PI; let hp = b.hp; g.hit(b, 100, p); expect(b.hp).toBe(hp); f.face = 0; g.hit(b, 100, p); expect(b.hp).toBeLessThan(hp);
  g.hit(b, 1e9, p); expect(b.hp).toBeCloseTo(b.max * 0.75, 3); run(0.1); expect(f.disks).toBe(TOWER.disks - 1); expect(outage(g)).toBe(true); expect(f.daze).toBeGreaterThan(0); expect(f.turrets.length).toBe(TOWER.turrets(1)); run(TOWER.dark + 0.2); expect(outage(g)).toBe(false);
  const t = f.turrets[0], n = f.turrets.length; for (const o of f.turrets) if (o !== t) put(o, 60, 60); put(t, 1200, 400); put(p, 1200, 600); face(p, t); run(TOWER.kill + 0.2); expect(f.turrets.length).toBe(n - 1); f.turrets = []; g.shots = [];
  g.setAim(1, 0, false); use('laser'); hp = p.hp; let hit = 0; run(TOWER.laser.warn + TOWER.laser.last, () => { put(p, b.x + 260, b.y); f.turrets = []; if (p.hp < hp) hit = 1; }); expect(hit).toBe(1); expect(f.laser).toBe(null);
});

test('Grand Virus : une seule vraie parmi les copies, et ses fenêtres se ferment en tirant dessus', () => {
  for (const n of [1, 4]) { const { g, run, use } = duel(24, n); use('copy'); const copies = g.zombies.filter(z => z.type === COPY); expect(copies.length).toBe(VIRUS.copies(n)); expect(copies.every(z => z.s === VIRUS.mark)).toBe(true); run(VIRUS.last + 1); expect(g.zombies.filter(z => z.type === COPY && z.hp > 0).length).toBe(0); }
  const { f, b, p, run, use, face } = duel(24); put(b, 60, 60); put(p, 1200, 800); use('popup'); expect(f.popups.length).toBe(2); const [q, o] = f.popups; put(q, 1200, 650); put(o, 1200, 1000); face(p, q); const hp = p.hp; run(VIRUS.shut + 0.15); expect(f.popups).toEqual([o]); run(VIRUS.popup + 1); expect(f.popups.length).toBe(0); expect(p.hp).toBeLessThan(hp);
});

test('battre un boss ou perdre un joueur en plein combat ne laisse rien de coincé', () => {
  for (const n of [...ORDER[SERVERS], RARES[SERVERS]]) for (const [k, name] of Object.keys(FIGHTS[n].attacks ?? { fan: 1 }).entries()) {
    const { g, b, run, use } = duel(n, 3, 20 + k); if (FIGHTS[n].attacks) use(name); run(2, () => { JSON.stringify(g.snapshot()); }); g.removePlayer(1); run(2, () => { g.snapshot(); }); b.hp = 0; run(1, () => { g.snapshot(); });
    expect(outage(g)).toBe(false); if (g.phase === 'play') { expect(g.fight).toBe(null); for (const p of g.players.values()) expect(p.held > g.time).toBe(false); } else expect(n).toBe(23);
  }
});

test('le laser du Serveur central passe sous un joueur qui saute, pas sous un joueur juste perché', () => {
  const burnt = (h, on) => { const { b, p, f, run, use } = duel(23); put(p, b.x + 260, b.y); use('laser'); Object.assign(f.laser, { a: -0.9, dir: 1 }); const hp = p.hp; let hit = false; run(TOWER.laser.warn + TOWER.laser.last, () => { put(p, b.x + 260, b.y); f.turrets = []; p.view.hop = { h, v: 1, on, buf: 0 }; if (p.hp < hp) hit = true; }); return hit; };
  expect(burnt(0.9, false)).toBe(false); expect(burnt(0, true)).toBe(true); expect(burnt(0.1, false)).toBe(true);
});
