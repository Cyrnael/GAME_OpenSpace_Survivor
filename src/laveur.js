// Le Laveur de vitres zombie : il se bat depuis sa nacelle, dehors, d'un côté puis de l'autre de la tour (tour.js).
// Et l'objet qu'il garde : la Raclette géante, qui balaie tous les zombies d'un côté de l'écran.
import { ZOMBIES, clamp } from './shared.js';
import { alone, daze, say } from './fight-kit.js';
import { SIDE, FOOT, BASE, LEVELS_UP, levelY, crack, fragile } from './tour.js';
import { TIP } from './tips.js';

export const WASH = { off: 62, speed: 95, foam: { warn: 1.6, time: 1.1, high: 46, dmg: 17 }, dive: { warn: 1.5, speed: 1250, dmg: 22, daze: 4 }, knock: n => 3 + Math.ceil(n * 1.5) };
export const RACLETTE = { every: 13, dmg: 75, boss: 0.4 };
const spot = side => side ? SIDE.r + WASH.off : SIDE.l - WASH.off;
const rows = Array.from({ length: LEVELS_UP + 1 }, (_, i) => i);
const levelOf = y => rows.reduce((a, n) => Math.abs(levelY(n) - y - FOOT) < Math.abs(levelY(a) - y - FOOT) ? n : a, 0);

export const LAVAGE = {
  open(f, g, b) { f.side = g.random() < 0.5 ? 0 : 1; f.cast = null; b.x = spot(f.side); b.y = levelY(LEVELS_UP) - FOOT; b.next = 2.2; },
  attacks: {
    bucket(g, z, p) { // un seau d'eau savonneuse, en éventail
      const a = Math.atan2(p.y - z.y, p.x - z.x), n = g.team > 2 ? 7 : 5;
      for (let i = 0; i < n; i++) g.shots.push({ id: g.nextId++, x: z.x, y: z.y, a: a + (i - (n - 1) / 2) * 0.17, speed: 285, kind: ZOMBIES[z.type].shot, life: 6, dmg: 8 });
    },
    foam(g, z, p) { g.fight.cast = { kind: 1, level: levelOf(p.y), t: 0, hit: new Set() }; },
    dive(g, z, p) { g.fight.cast = { kind: 2, level: levelOf(p.y), t: 0, hit: new Set() }; },
    knock(g, z) { // il cogne au carreau : deux fenêtres cèdent, un plancher aussi, et ses clients entrent
      const t = g.tw, side = t.win[g.fight.side]; let n = 2; for (const w of side) if (n && w.state < 2) { w.state = 1; w.left = 1.2; n--; }
      const list = fragile[t.stage].filter(id => !t.gone.includes(id)); if (list.length) crack(g, list[g.random() * list.length | 0]);
      for (let i = 0; i < WASH.knock(g.team); i++) { const q = g.add(i % 3 ? 0 : 1, { x: spot(g.fight.side) + (g.fight.side ? 1 : -1) * i * 14, y: levelY(i % (LEVELS_UP + 1)) - FOOT }); if (q) q.entered = false; }
      say(g, 'wk', z);
    },
  },
  acts(g, f, z, dt, p) {
    const c = f.cast, goal = levelY(c ? c.level : levelOf(p.y)) - FOOT;
    if (!c || c.t < (c.kind === 1 ? WASH.foam.warn : WASH.dive.warn)) { z.x = spot(f.side); z.y += clamp(goal - z.y, -WASH.speed * (c ? 3 : 1) * dt, WASH.speed * (c ? 3 : 1) * dt); }
    if (!c) return undefined; // il choisit sa prochaine attaque
    c.t += dt; z.next = Math.max(z.next, 0.9);
    const q = c.kind === 1 ? WASH.foam : WASH.dive, on = c.t - q.warn, dir = f.side ? -1 : 1, feet = levelY(c.level); if (on < 0) return true;
    if (c.kind === 1) { // la mousse balaie tout le niveau : on saute, ou on change d'étage
      const x = (f.side ? SIDE.r : SIDE.l) + dir * (SIDE.r - SIDE.l) * on / q.time; c.x = x;
      for (const o of g.players.values()) if (o.alive && !c.hit.has(o.id) && (x - o.x) * dir > 0 && (x - o.x) * dir < 130 && o.y + FOOT > feet - q.high && o.y + FOOT < feet + 6) { c.hit.add(o.id); g.hurt(o, q.dmg, { x, y: o.y }); }
      if (on >= q.time) f.cast = null;
    } else { // il traverse la tour sur sa corde, puis reste sonné de l'autre côté
      z.y = goal; z.x += dir * q.speed * dt; z.a = f.side ? Math.PI : 0;
      for (const o of g.players.values()) if (o.alive && !c.hit.has(o.id) && Math.hypot(o.x - z.x, o.y - z.y) < ZOMBIES[z.type].r + 26) { c.hit.add(o.id); g.hurt(o, q.dmg, z); }
      if ((z.x - spot(1 - f.side)) * dir >= 0) { f.side = 1 - f.side; z.x = spot(f.side); f.cast = null; daze(g, f, z, WASH.dive.daze); say(g, 'cw', z); }
    }
    return true;
  },
  tip: f => f.cast?.kind === 1 ? TIP.foam : f.cast ? TIP.dive : 0,
  left: f => f.cast ? Math.max(0, (f.cast.kind === 1 ? WASH.foam.warn : WASH.dive.warn) - f.cast.t) : 0,
  mood: f => f.cast?.kind === 2 && f.cast.t > WASH.dive.warn ? 14 : f.cast ? 1 : 0,
};
// [côté, attaque (1 mousse, 2 plongeon), niveau, secondes d'avertissement, front de mousse]
export const washView = f => f?.side === undefined ? 0 : [f.side, f.cast?.kind ?? 0, f.cast?.level ?? 0, f.cast ? Math.round(Math.max(0, (f.cast.kind === 1 ? WASH.foam.warn : WASH.dive.warn) - f.cast.t) * 100) / 100 : 0, Math.round(f.cast?.x ?? 0)];

// La Raclette géante part toute seule : elle balaie le côté où il y a le plus de zombies, sur toute la hauteur. Renvoie son temps de repos.
export function squeegee(g, p) {
  const side = o => o.x > p.x ? 1 : 0, foes = g.zombies.filter(z => z.hp > 0 && !z.held && !z.hack), n = foes.reduce((k, z) => k + (side(z) ? 1 : -1), 0);
  if (!foes.length) return 1;
  const s = n >= 0 ? 1 : 0; g.fx.push(['wr', Math.round(p.x), Math.round(p.y), s]);
  for (const z of foes) if (side(z) === s) {
    const t = ZOMBIES[z.type]; if (g.srv) { g.srv.tool = 'gold'; g.srv.from = null; } g.hit(z, RACLETTE.dmg * (1 + 0.12 * Math.max(0, g.wave - 1)) * (t.boss ? RACLETTE.boss : 1), p);
    if (z.hp > 0 && !t.boss) { if (g.tw) z.up = null; g.move(z, (s ? 1 : -1) * (g.tw ? 700 : 260), 0, t.r); z.stun = Math.max(z.stun ?? 0, g.time + 0.8); }
  }
  return RACLETTE.every;
}
