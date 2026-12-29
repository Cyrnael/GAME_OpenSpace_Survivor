// Les objets uniques, un par boss rare, gagnés aux dés (dice.js). Ils s'ajoutent aux armes et suivent leur joueur toute la partie.
// p.relic : numéro de l'objet, 0 si aucun ; p.gold : secondes avant sa prochaine action.
import { WORLD, ZOMBIES, BONE, FIRST_BOSS, clamp } from './shared.js';
import { RARE, YETI, VIRUS, LAVEUR, RADAR } from './bosses.js';
import { squeegee } from './laveur.js';
import { blocked } from './servers.js';

export const RELIC = { duck: 1, tie: 2, snow: 3, key: 4, wipe: 5, horn: 6 };
// won : ce que lit le gagnant ; seen : ce que lisent les autres.
export const RELICS = [null,
  { key: 'gold', name: 'Canard en plastique doré', the: 'le Canard en plastique doré', color: '#ffe14d', won: 'Il est à toi ! Il te suit partout et pousse un énorme « COIN ! » qui repousse les zombies.', seen: 'Son « COIN ! » repousse les zombies.' },
  { key: 'tie', name: 'Cravate de Gryzzly', the: 'la Cravate de Gryzzly', color: '#b79bff', won: 'Elle est à toi ! Elle attrape un zombie et le fait tournoyer sur les autres.', seen: 'Elle attrape un zombie et le fait tournoyer sur les autres.' },
  { key: 'snow', name: 'Rouleau du Yéti', the: 'le Rouleau du Yéti', color: '#9fe6ff', won: 'Il est à toi ! Sa boule de neige ramasse les zombies, grossit, puis éclate en les gelant.', seen: 'Sa boule de neige ramasse les zombies, puis éclate en les gelant.' },
  { key: 'key', name: 'Clé USB infectée', the: 'la Clé USB infectée', color: '#8dff4a', won: 'Elle est à toi ! Elle pirate un zombie, qui se bat pour toi, puis explose et contamine ses voisins.', seen: 'Elle pirate un zombie, qui explose et contamine ses voisins.' },
  { key: 'wipe', name: 'Raclette géante', the: 'la Raclette géante', color: '#4fc3e8', won: 'Elle est à toi ! Elle balaie tous les zombies d\'un côté de l\'écran.', seen: 'Elle balaie tous les zombies d\'un côté de l\'écran.' },
  { key: 'horn', name: 'Klaxon de 38 tonnes', the: 'le Klaxon de 38 tonnes', color: '#ff9a3c', won: 'Il est à toi ! Il souffle tout ce qui se trouve devant toi, vers le zombie le plus proche.', seen: 'Il souffle tout ce qui se trouve devant lui.' }];
export const LOOT_OF = { [FIRST_BOSS + RARE]: RELIC.tie, [FIRST_BOSS + YETI]: RELIC.snow, [FIRST_BOSS + VIRUS]: RELIC.key, [FIRST_BOSS + LAVEUR]: RELIC.wipe, [FIRST_BOSS + RADAR]: RELIC.horn };

export const GOLD = { every: 5, r: 620, dmg: 32, push: 90 };
export const TIE = { every: 5.5, range: 330, r: 125, turns: 3, time: 1.9, dmg: 34, again: 0.4, fling: 170, blast: 95, last: 45 };
export const SNOW = { every: 7, range: 520, speed: 270, r: 20, grow: 5, max: 74, hold: 12, life: 3.2, turn: 2.4, dmg: 16, blast: 95, last: 46, freeze: 2.8 };
export const KEY = { every: 6.5, range: 480, life: 5, less: 0.7, dmg: 24, gap: 0.45, sight: 420, blast: 125, last: 48, spread: 2, reach: 210, rounds: 2, max: 8, speed: 170 };
export const HORN = { every: 5, range: 540, half: 0.62, dmg: 46, push: 150 };

const r = Math.round, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const power = g => 1 + 0.12 * Math.max(0, g.wave - 1); // les zombies durcissent au fil des vagues, l'objet aussi
const here = (g, z) => z.hp > 0 && g.zombies.includes(z);
// Un zombie que l'on peut attraper : ni boss, ni gros, ni déjà pris.
const light = z => { const t = ZOMBIES[z.type]; return z.hp > 0 && !t.boss && !t.heavy && z.type < BONE && !z.held && !z.hack; };
const strike = (g, z, dmg, p, from, tool) => { if (g.srv) { g.srv.tool = tool; g.srv.from = from; } g.hit(z, dmg * power(g), p); };
const around = (g, o, range) => g.zombies.filter(z => z.hp > 0 && !z.held && !z.hack && dist(z, o) < range + ZOMBIES[z.type].r * 0.5);
const closest = (list, o) => list.reduce((b, z) => !b || dist(z, o) < dist(b, o) ? z : b, null);
// Reposé au sol, à côté des meubles.
const drop = (g, z) => { z.held = null; if (z.hp > 0) g.move(z, 0, 0, ZOMBIES[z.type].r); };
const boom = (g, o, range, look) => g.rings.push([r(o.x), r(o.y), range, look]);

const USE = {
  [RELIC.duck](g, p) { // un énorme « COIN ! » qui blesse et repousse les zombies à l'écran
    boom(g, p, GOLD.r, 4);
    for (const z of g.zombies) {
      const d = dist(z, p); if (z.hp <= 0 || d > GOLD.r) continue;
      strike(g, z, GOLD.dmg, p, null, 'gold');
      if (z.hp > 0 && !ZOMBIES[z.type].boss) g.move(z, (z.x - p.x) / (d || 1) * GOLD.push, (z.y - p.y) / (d || 1) * GOLD.push, ZOMBIES[z.type].r);
    }
    return GOLD.every;
  },
  [RELIC.tie](g, p) {
    const z = closest(g.zombies.filter(q => light(q) && dist(q, p) < TIE.range), p); if (!z) return 0;
    const t = { id: g.nextId++, kind: RELIC.tie, p, z, a: Math.atan2(z.y - p.y, z.x - p.x), far: dist(z, p), left: TIE.time, hit: new Map() };
    z.held = t; g.relics.push(t); g.fx.push(['rt', r(z.x), r(z.y)]); return TIE.every;
  },
  [RELIC.snow](g, p) {
    const z = closest(around(g, p, SNOW.range), p); if (!z) return 0;
    const a = Math.atan2(z.y - p.y, z.x - p.x);
    g.relics.push({ id: g.nextId++, kind: RELIC.snow, p, x: p.x + Math.cos(a) * 30, y: p.y + Math.sin(a) * 30, a, r: SNOW.r, spin: 0, left: SNOW.life, stuck: [], hit: new Map() });
    g.fx.push(['rn', r(p.x), r(p.y)]); return SNOW.every;
  },
  [RELIC.key](g, p) {
    const z = closest(g.zombies.filter(q => light(q) && dist(q, p) < KEY.range), p); if (!z) return 0;
    hack(g, z, p, 0); g.fx.push(['rk', r(z.x), r(z.y)]); return KEY.every;
  },
  [RELIC.wipe]: squeegee,
  [RELIC.horn](g, p) { // un souffle en éventail, vers le zombie le plus proche
    const z = closest(around(g, p, HORN.range), p); if (!z) return 0;
    const a = Math.atan2(z.y - p.y, z.x - p.x); g.fx.push(['kx', r(p.x), r(p.y), r(a * 100)]);
    for (const o of around(g, p, HORN.range)) {
      const d = Math.atan2(o.y - p.y, o.x - p.x) - a; if (dist(o, p) > 40 && Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) > HORN.half) continue;
      strike(g, o, HORN.dmg, p, p, 'gold'); if (o.hp > 0 && !ZOMBIES[o.type].boss) g.move(o, Math.cos(a) * HORN.push, Math.sin(a) * HORN.push, ZOMBIES[o.type].r);
    }
    return HORN.every;
  },
};

// Piraté, il quitte son camp : il fonce sur les autres zombies et plus personne ne le vise.
function hack(g, z, p, round) { z.hack = { p, round, left: KEY.life * KEY.less ** round, wait: 0.3 }; z.stun = z.slow = 0; z.wind = 0; z.squad = null; }

const STEP = {
  [RELIC.tie](g, t, dt) { // t.a : où se trouve le zombie autour du joueur
    const { p, z } = t; if (!here(g, z) || !p.alive || !g.players.has(p.id)) { drop(g, z); return false; }
    t.left -= dt; const old = t.a; t.a += TIE.turns * 2 * Math.PI / TIE.time * dt; t.far += (TIE.r - t.far) * Math.min(1, dt * 9);
    z.x = clamp(p.x + Math.cos(t.a) * t.far, 12, WORLD.w - 12); z.y = clamp(p.y + Math.sin(t.a) * t.far, 12, WORLD.h - 12); z.stun = Math.max(z.stun ?? 0, g.time + 0.1);
    for (const o of around(g, p, TIE.r + 45)) { // balayés au passage
      const d = dist(o, p), turn = ((Math.atan2(o.y - p.y, o.x - p.x) - old) % 6.2832 + 6.2832) % 6.2832; if (d < 30 || turn > t.a - old + 0.45 || t.hit.get(o.id) > g.time) continue;
      t.hit.set(o.id, g.time + TIE.again); strike(g, o, TIE.dmg, p, z, 'gold');
      if (o.hp > 0 && !ZOMBIES[o.type].boss) g.move(o, (o.x - p.x) / d * 46, (o.y - p.y) / d * 46, ZOMBIES[o.type].r);
    }
    if (t.left > 0) return true;
    // Lâché en plein élan : il finit sa course dans les autres.
    drop(g, z); for (let i = 0; i < 8; i++) g.move(z, Math.cos(t.a) * TIE.fling / 8, Math.sin(t.a) * TIE.fling / 8, ZOMBIES[z.type].r);
    boom(g, z, TIE.blast, 3); for (const o of around(g, z, TIE.blast)) strike(g, o, TIE.last, p, z, 'gold'); return false;
  },
  [RELIC.snow](g, b, dt) {
    b.left -= dt; b.stuck = b.stuck.filter(q => here(g, q.z) && q.z.held === b);
    const goal = closest(around(g, b, 420), b);
    if (goal) { const d = Math.atan2(goal.y - b.y, goal.x - b.x) - b.a, turn = Math.atan2(Math.sin(d), Math.cos(d)); b.a += clamp(turn, -SNOW.turn * dt, SNOW.turn * dt); }
    b.x += Math.cos(b.a) * SNOW.speed * dt; b.y += Math.sin(b.a) * SNOW.speed * dt; b.spin += dt * 5;
    let end = b.left <= 0 || b.x < 20 || b.y < 20 || b.x > WORLD.w - 20 || b.y > WORLD.h - 20 || blocked(b.x, b.y, g.obstacles);
    for (const z of around(g, b, b.r)) {
      if (light(z)) { if (b.stuck.length < SNOW.hold) { z.held = b; b.stuck.push({ z, a: b.stuck.length * 2.4 }); b.r = Math.min(SNOW.max, b.r + SNOW.grow); strike(g, z, SNOW.dmg, b.p, b, 'gold'); } else end = true; }
      else if (ZOMBIES[z.type].boss) end = true; else if (!(b.hit.get(z.id) > g.time)) { b.hit.set(z.id, g.time + 0.4); strike(g, z, SNOW.dmg, b.p, b, 'gold'); }
    }
    for (const q of b.stuck) { q.z.x = clamp(b.x + Math.cos(q.a + b.spin) * b.r * 0.8, 12, WORLD.w - 12); q.z.y = clamp(b.y + Math.sin(q.a + b.spin) * b.r * 0.5, 12, WORLD.h - 12); q.z.stun = Math.max(q.z.stun ?? 0, g.time + 0.1); }
    if (!end) return true;
    for (const q of b.stuck) { drop(g, q.z); if (q.z.hp > 0) for (let i = 0; i < 4; i++) g.move(q.z, Math.cos(q.a + b.spin) * (10 + q.a % 3 * 7), Math.sin(q.a + b.spin) * (12 + q.a % 3 * 7), ZOMBIES[q.z.type].r); } // projetés tout autour
    const wide = r(SNOW.blast + b.r); boom(g, b, wide, 6);
    for (const z of around(g, b, wide)) { strike(g, z, SNOW.last * (1 + b.stuck.length * 0.08), b.p, b, 'gold'); if (z.hp > 0 && !ZOMBIES[z.type].boss) z.frost = z.stun = Math.max(z.stun ?? 0, g.time + SNOW.freeze); }
    return false;
  },
};

// Appelé à chaque image du serveur, avant que les zombies bougent.
export function stepRelics(g, alive, dt) {
  for (const p of alive) if (p.alive && p.gold !== null && (p.gold -= dt) <= 0) p.gold = USE[p.relic](g, p);
  if (g.relics.length) g.relics = g.relics.filter(q => STEP[q.kind](g, q, dt));
}

// Un zombie piraté, à la place de ses mouvements habituels.
export function hacked(g, z, dt) {
  const h = z.hack, t = ZOMBIES[z.type], foe = closest(around(g, z, KEY.sight), z);
  h.left -= dt; h.wait -= dt;
  if (h.left <= 0) return burst(g, z);
  if (!foe) return;
  const d = dist(foe, z) || 1;
  if (d > t.r + ZOMBIES[foe.type].r + 6) return g.move(z, (foe.x - z.x) / d * KEY.speed * dt, (foe.y - z.y) / d * KEY.speed * dt, t.r);
  if (h.wait <= 0) { h.wait = KEY.gap; strike(g, foe, KEY.dmg, h.p, z, 'key'); }
}

function burst(g, z) {
  const { p, round } = z.hack; z.hack = null; z.rose = true; // il ne redémarre pas
  boom(g, z, KEY.blast, 2); for (const o of around(g, z, KEY.blast)) if (o !== z) strike(g, o, KEY.last, p, z, 'key');
  let room = KEY.max - g.zombies.filter(o => o.hack && o.hp > 0).length;
  if (round < KEY.rounds) for (const o of around(g, z, KEY.reach).filter(o => o !== z && light(o)).sort((a, b) => dist(a, z) - dist(b, z)).slice(0, KEY.spread)) {
    if (room-- <= 0) break;
    hack(g, o, p, round + 1); g.fx.push(['z', [[r(z.x), r(z.y)], [r(o.x), r(o.y)]]]);
  }
  z.stun = z.down = 0; const type = ZOMBIES[z.type]; if (g.srv) { g.srv.tool = 'key'; g.srv.from = null; }
  for (let i = 0; i < 20 && z.hp > 0; i++) g.hit(z, 1e6, p); // un code-barres illisible peut esquiver
}

// [numéro, x, y, objet, rayon] pour la boule de neige ; [numéro, 0, 0, objet, joueur, zombie] pour la cravate.
export const relicsView = g => g.relics.length ? g.relics.map(q => q.kind === RELIC.tie ? [q.id, 0, 0, q.kind, q.p.id, q.z.id] : [q.id, r(q.x * 10) / 10, r(q.y * 10) / 10, q.kind, r(q.r)]) : undefined;
