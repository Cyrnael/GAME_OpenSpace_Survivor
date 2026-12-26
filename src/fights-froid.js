// Les combats de la chambre froide : le Surgelé en chef, le Général Moins-Quarante, le Contrôleur qualité, le Compresseur
// et la Reine des glaçons. Même découpage que dans fights-depot.js.
import { PLAYER, WORLD, ZOMBIES, TEMP, COPY, clamp } from './shared.js';
import { alone, gap, spread, standing, middle, near, around, THING, thing, DUTY, daze, shove, knock, shoot, aim, say } from './fight-kit.js';
import { MAPS, COLD, PRINTER } from './maps.js';
import { HEATER, warm, freeze } from './cold.js';
import { sheltered } from './yeti.js';
import { TIP } from './tips.js';

// Ses poissons rebondissent sur les meubles et les murs. Quand il cherche le suivant dans son congélateur, il ne se défend plus.
export const CHEF = { fish: 3, speed: 255, bounce: 2, life: 6, search: 3.4 };
const chef = {
  open: f => { f.search = 0; },
  attacks: {
    fish(g, z, p) { const a = aim(z, p); for (let i = 0; i < CHEF.fish; i++) shoot(g, z, a + (i - 1) * 0.5, CHEF.speed, 7, { bounce: CHEF.bounce, life: CHEF.life }); },
    rain(g) { for (const p of standing(g)) for (let i = 0; i < 3; i++) g.zones.push({ id: g.nextId++, x: p.x + (i ? (g.random() - 0.5) * 300 : 0), y: p.y + (i ? (g.random() - 0.5) * 300 : 0), r: 62, left: 1.15 + i * 0.3, dmg: 11 }); },
    search(g, z) { const f = g.fight; f.search = CHEF.search; f.chest = thing(g, THING.chest, near(g, z, 72, g.random() * 6.28)); },
  },
  acts(g, f, z, dt) { if (!(f.search > 0)) return undefined; f.search -= dt; return true; },
  soak: (f, loss) => loss * (f.search > 0 ? 2 : 1),
  tip: f => f.search > 0 ? TIP.search : TIP.fish,
  mood: f => f.search > 0 ? 17 : 0,
  things: (g, f) => f.search > 0 ? [f.chest] : [],
};

// Le grand froid : la jauge de gel monte loin des radiateurs. Il les débranche un par un, et fond quand il s'en approche.
export const FROST = { fill: n => alone(n, 19, 16), warm: 2.6, r: 165, heaters: n => alone(n, 3, 4), plug: 1.4, near: 82, unplug: 1.5, wide: 165, melt: 3, cool: 9, weak: 0.9, after: 0.35, slow: 7 };
const hot = (g, f, o) => f.heaters.some(q => q.k >= 1 && gap(q, o) < q.r && (!q.c || warm(g)));
const general = {
  open(f, g) {
    const up = standing(g); f.melt = 0; f.unplug = 0; f.hunt = 0; for (const p of up) p.frost = 0;
    f.heaters = around(g, middle(up), FROST.heaters(g.team), [330, 560], 300, 46).map(at => thing(g, THING.heater, at, { r: FROST.r, k: 1 }));
    f.heaters.push(thing(g, THING.heater, PRINTER, { r: HEATER.r, k: 1, c: 1 })); // l'imprimante chauffe aussi, il la débranche comme les autres
  },
  attacks: {
    // D'abord le chauffage où l'équipe se réchauffe.
    unplug(g, z) {
      const f = g.fight, up = standing(g), crowd = q => up.filter(p => gap(p, q) < q.r).length, lit = f.heaters.filter(q => q.k >= 1).sort((a, b) => crowd(b) - crowd(a) || gap(a, z) - gap(b, z));
      if (!lit.length) return; f.target = lit[0]; f.unplug = 0; f.hunt = 0; z.goal = f.target;
    },
    // Des éclats glacés : ils font aussi monter la jauge.
    shards(g, z, p) { const a = aim(z, p); for (let i = -2; i <= 2; i++) shoot(g, z, a + i * 0.24, 255, 6, { frost: 0.12 }); },
  },
  acts(g, f, z, dt) {
    const q = f.target; if (!q || z.warn > 0 || z.dash > 0) return undefined;
    if (f.hunt % 0.6 < dt) g.flow([q], g.scent);
    if (q.k < 1 || (f.hunt += dt) > FROST.slow) { f.target = z.goal = null; return undefined; }
    if (gap(q, z) > ZOMBIES[z.type].r + (q.c ? 105 : 40)) return false;
    if ((f.unplug += dt) >= FROST.unplug) { q.k = 0; f.target = z.goal = null; say(g, 'fu', q); }
    return true;
  },
  soak: (f, loss) => loss * (1 + FROST.weak * f.melt),
  step(g, f, b, alive, dt) {
    f.melt = clamp(f.melt + (hot(g, f, b) ? dt / FROST.melt : -dt / FROST.cool), 0, 1);
    for (const q of f.heaters) if (q.k < 1) { q.k = clamp(q.k + (alive.some(p => p.alive && !(p.cold.ice > 0) && gap(p, q) < (q.c ? FROST.wide : FROST.near)) ? dt / FROST.plug : -dt / 4), 0, 1); if (q.k === 1) say(g, 'fo', q); }
    for (const p of alive) {
      if (!p.alive || p.cold.ice > 0) continue;
      p.frost = clamp((p.frost ?? 0) + (hot(g, f, p) ? -dt / FROST.warm : dt / FROST.fill(g.team)), 0, 1);
      if (p.frost >= 1) { p.frost = FROST.after; freeze(g, p); }
    }
  },
  close(g) { for (const p of g.players.values()) p.frost = 0; },
  tip: f => f.melt > 0.3 ? TIP.thaw : f.heaters.some(q => q.k < 1) ? TIP.plug : TIP.frost,
  mood: f => f.unplug > 0 && f.target ? 17 : 0,
  things: (g, f) => f.heaters,
  duty: (f, g) => [DUTY.frost, standing(g).map(p => [p.id, Math.round((p.frost ?? 0) * 100)])],
  melt: f => f.melt,
};

// L'étiquette « PÉRIMÉ » explose au bout de quelques secondes : on la recolle sur un zombie, ou mieux, sur lui.
export const EXPIRY = { time: n => alone(n, 7.5, 6.5), marks: n => n > 5 ? 3 : n > 2 ? 2 : 1, stick: 34, fuse: 0.7, r: 135, self: 0.3, mate: 0.18, zombie: 0.8, boss: 0.055 };
const qualite = {
  open: f => { f.labels = new Map(); },
  attacks: {
    label(g, z) {
      const f = g.fight, list = standing(g).filter(p => !f.labels.has(p.id)); for (let i = EXPIRY.marks(g.team) - f.labels.size; i > 0 && list.length; i--) { const [p] = list.splice((g.random() * list.length) | 0, 1); f.labels.set(p.id, EXPIRY.time(g.team)); say(g, 'qe', p); }
    },
  },
  step(g, f, b, alive, dt) {
    for (const [id, left] of [...f.labels]) {
      const p = g.players.get(id); if (!p?.alive) { f.labels.delete(id); continue; }
      const onto = (a, z) => gap(p, z) < ZOMBIES[z.type].r * (z.big ?? 1) + PLAYER.r + EXPIRY.stick, z = left < EXPIRY.time(g.team) - 0.8 && (onto(p, b) ? b : g.zombies.find(o => o.hp > 0 && !ZOMBIES[o.type].boss && onto(p, o)));
      if (z) { f.labels.delete(id); say(g, 'qs', p); g.zones.push({ id: g.nextId++, x: z.x, y: z.y, r: EXPIRY.r, left: EXPIRY.fuse, dmg: 0, blast: true, on: z }); continue; }
      if (left - dt > 0) { f.labels.set(id, left - dt); continue; }
      f.labels.delete(id); g.rings.push([Math.round(p.x), Math.round(p.y), EXPIRY.r, 2]);
      for (const o of alive) if (o.alive && gap(o, p) < EXPIRY.r) g.lose(o, o.maxHp * (o === p ? EXPIRY.self : EXPIRY.mate));
    }
  },
  tip: f => f.labels.size ? TIP.expired : 0,
  duty: f => f.labels.size && [DUTY.label, [...f.labels].map(([id, left]) => [id, Math.round(left * 10)])],
};
// L'étiquette recollée explose : elle n'abîme que les zombies et le boss.
export function labelBlast(g, q) {
  g.rings.push([Math.round(q.x), Math.round(q.y), q.r, 2]);
  for (const z of g.zombies) {
    if (z.hp <= 0 || gap(z, q) > q.r + ZOMBIES[z.type].r) continue;
    if (z === g.boss) z.hp -= z.max * EXPIRY.boss; else if (!ZOMBIES[z.type].boss && !(z.down > g.time) && (z.hp -= z.max * EXPIRY.zombie) <= 0) g.fall(z);
  }
}

// Il aspire tout, puis souffle un vent glacial. Après l'effort, il surchauffe.
export const BLOWER = { warn: 0.8, suck: 3, blow: 2.6, r: 620, pull: 125, push: 235, chill: 0.05, heat: 4.5 };
const phase = f => { const b = f.breath; return !b ? '' : b.left > BLOWER.blow + BLOWER.suck ? 'warn' : b.left > BLOWER.blow ? 'suck' : 'blow'; };
const compresseur = {
  open: f => { f.breath = null; },
  attacks: { breath(g) { g.fight.breath = { left: BLOWER.warn + BLOWER.suck + BLOWER.blow }; } },
  acts: (g, f) => f.breath ? true : undefined,
  step(g, f, b, alive, dt) {
    for (const p of alive) p.windy = false; if (!f.breath) return;
    f.breath.left -= dt; const now = phase(f);
    if (f.breath.left <= 0) { f.breath = null; daze(g, f, b, BLOWER.heat); return; }
    for (const p of alive) {
      const d = gap(p, b), a = aim(b, p); if (!p.alive || p.cold.ice > 0 || d > BLOWER.r * (now === 'blow' ? 1.4 : 1)) continue;
      if (now === 'suck' && d > 70) shove(g, p, a + Math.PI, BLOWER.pull, dt);
      if (now === 'blow' && !sheltered(g.obstacles, p, a)) { shove(g, p, a, BLOWER.push, dt); if (p.hp > p.maxHp * 0.12) g.lose(p, p.maxHp * BLOWER.chill * dt); }
    }
  },
  tip: f => ({ warn: TIP.inhale, suck: TIP.inhale, blow: TIP.exhale })[phase(f)] ?? 0,
  mood: f => ({ warn: 1, suck: 16, blow: 13 })[phase(f)] ?? 0,
  things: (g, f, z) => f.breath ? [{ id: 0, kind: phase(f) === 'blow' ? THING.gust : THING.pull, x: z.x, y: z.y, r: BLOWER.r, a: 0, k: phase(f) === 'warn' ? 0 : 1, c: 0 }] : [],
};

// Des plaques de glace, des copies d'elle-même, et les zombies pris dans les blocs qu'elle réveille.
export const QUEEN = { slicks: n => 3 + Math.ceil(n / 2), max: 9, r: 125, life: 16, grip: 0.85, copies: n => alone(n, 3, 4), ring: 270, hide: 1.4, last: 11, second: 0.5, faster: 1.3 };
export const slick = (g, p) => !!g.fight?.slicks?.some(q => q.k > 0.3 && gap(q, p) < q.r * q.k);
const reine = {
  open: f => { f.slicks = []; },
  attacks: {
    slicks(g) { const f = g.fight, up = standing(g); for (let i = Math.min(QUEEN.slicks(g.team), QUEEN.max - f.slicks.length); i > 0; i--) { const p = up[i % up.length], a = g.random() * 6.28, d = 40 + g.random() * 240; f.slicks.push(thing(g, THING.ice, { x: clamp(p.x + Math.cos(a) * d, 60, WORLD.w - 60), y: clamp(p.y + Math.sin(a) * d, 60, WORLD.h - 60) }, { r: QUEEN.r, left: QUEEN.life })); } },
    mirror(g, z, p) {
      const start = g.random() * 6.28, k = QUEEN.copies(g.team) + 1, real = (g.random() * k) | 0; g.rings.push([Math.round(z.x), Math.round(z.y), 100, 6]);
      for (let i = 0; i < k; i++) { const at = near(g, p, QUEEN.ring, spread(k, i, start)), o = i === real ? z : g.add(COPY, at); if (o) { o.x = at.x; o.y = at.y; o.ready = g.time + QUEEN.hide; if (o !== z) o.s = 1; } }
      g.fight.holo = QUEEN.last;
    },
    // Les zombies pris dans la glace les plus proches se réveillent.
    wake(g, z, p) {
      const blocks = MAPS[COLD].obstacles.filter(o => o.kind === 'ice').map(o => ({ x: o.x + o.w / 2, y: o.y + o.h / 2 })).sort((a, b) => gap(a, p) - gap(b, p)).slice(0, 3); g.cold.thaw = Math.max(g.cold.thaw, g.time + 12);
      for (const [i, q] of blocks.entries()) { g.rings.push([q.x, q.y, 90, 6]); for (let j = 0, n = 1 + Math.ceil(g.team / 3); j < n; j++) { const o = g.add(!j && !i ? 2 : j % 2 ? TEMP : 0, near(g, q, 62, j * 2.1 + i)); if (o) o.stun = g.time + 0.8; } }
    },
  },
  step(g, f, b, alive, dt) {
    if (b.hp < b.max * QUEEN.second && f.phase === 1) { f.phase = 2; b.quick = QUEEN.faster; b.step = 0; g.rings.push([Math.round(b.x), Math.round(b.y), 200, 6]); }
    f.slicks = f.slicks.filter(q => { q.left -= dt; q.k = clamp(Math.min((QUEEN.life - q.left) / 0.8, q.left / 1.5), 0, 1); return q.left > 0; });
  },
  tip: f => f.holo > 0 ? TIP.mirror : f.slicks.length ? TIP.slick : 0,
  things: (g, f) => f.slicks,
};
export const FROID = { 12: chef, 13: general, 14: qualite, 15: compresseur, 16: reine };
