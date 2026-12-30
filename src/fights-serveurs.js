// Les combats de la salle des serveurs : le Stagiaire informatique, le Mot de passe, la Climatisation, le Technicien fantôme,
// le Serveur central, et le Grand Virus, plus rare. Même découpage que dans fights-depot.js. On y vise soi-même : certaines choses se tirent dessus.
import { HOP, airborne } from './hop.js';
import { PLAYER, WORLD, ZOMBIES, COPY, clamp } from './shared.js';
import { alone, gap, spread, standing, middle, near, clear, around, THING, thing, DUTY, daze, shove, shoot, aim, say } from './fight-kit.js';
import { sees, reach, off } from './servers.js';
import { TIP } from './tips.js';

const r = Math.round, ring = (g, o, size, look) => g.rings.push([r(o.x), r(o.y), size, look]);
// Quelqu'un tire-t-il sur cette chose ? margin : largeur de visée en plus de sa taille.
const aimed = (g, q, alive, margin = 0.05, far = 950) => alive.some(p => p.alive && p.view.fire && gap(p, q) < far && off(p, q, p.aim) < margin + Math.atan2(q.r, gap(p, q)) && sees(p, q, g.obstacles));
const close = (p, q, d) => p.alive && gap(p, q) < d;

// --- Le Stagiaire informatique débranche les prises. La moitié débranchées : noir complet. Tout rebranché : il prend le courant.
export const PLUGS = { n: n => alone(n, 3, 5), near: 88, plug: 1.1, pull: 1.3, slow: 8, daze: 4 };
const stagiaire = {
  open(f, g) { f.plugs = around(g, middle(standing(g)), PLUGS.n(g.team), [230, 520], 260, 46).map(at => thing(g, THING.plug, at, { r: PLUGS.near, k: 1 })); f.dark = false; f.pull = 0; f.hunt = 0; },
  attacks: {
    yank(g, z) { const f = g.fight, on = f.plugs.filter(q => q.k >= 1).sort((a, b) => gap(a, z) - gap(b, z)); if (!on.length) return; f.target = z.goal = on[0]; f.pull = f.hunt = 0; },
  },
  acts(g, f, z, dt) {
    const q = f.target; if (!q || z.warn > 0 || z.dash > 0) return undefined;
    if (f.hunt % 0.6 < dt) g.flow([q], g.scent);
    if (q.k < 1 || (f.hunt += dt) > PLUGS.slow) { f.target = z.goal = null; return undefined; }
    if (gap(q, z) > ZOMBIES[z.type].r + 40) return false;
    if ((f.pull += dt) >= PLUGS.pull) { q.k = 0; f.target = z.goal = null; say(g, 'fu', q); }
    return true;
  },
  step(g, f, b, alive, dt) {
    for (const q of f.plugs) if (q.k < 1) { q.k = clamp(q.k + (alive.some(p => close(p, q, PLUGS.near)) ? dt / PLUGS.plug : -dt / 5), 0, 1); if (q.k === 1) say(g, 'fo', q); }
    const out = f.plugs.filter(q => q.k < 1).length;
    if (!f.dark && out * 2 > f.plugs.length) { f.dark = true; say(g, 'vn', b); }
    if (f.dark && !out) { f.dark = false; f.target = b.goal = null; daze(g, f, b, PLUGS.daze); g.fx.push(['sz', r(b.x), r(b.y)]); }
  },
  tip: f => f.dark ? TIP.replug : f.plugs.some(q => q.k < 1) ? TIP.unplugged : TIP.trainee,
  mood: f => f.pull > 0 && f.target ? 17 : 0,
  things: (g, f) => f.plugs,
  duty: (f, g) => f.plugs.some(q => q.k < 1) && [DUTY.fix, standing(g).map(p => [p.id])],
};

// --- Le Mot de passe est blindé tant qu'on n'a pas tiré sur les bons symboles, dans l'ordre affiché.
export const SYMBOLS = ['A', '7', '#', '?', '!', '%', '★', '♥'];
export const LOCK = { size: n => alone(n, 3, 4), pads: 6, r: 34, good: 0.4, bad: 0.95, open: n => alone(n, 10, 8.5) };
function newCode(g, f) {
  const all = SYMBOLS.map((_, i) => i).sort(() => g.random() - 0.5).slice(0, LOCK.pads); f.code = all.slice(0, LOCK.size(g.team)); f.at = 0; f.bad = 0;
  f.pads = around(g, middle([...standing(g), g.boss]), LOCK.pads, [170, 380], 150, 44).map((at, i) => thing(g, THING.glyph, at, { r: LOCK.r, c: all[i] }));
}
const motdepasse = {
  open(f, g) { f.open = 0; newCode(g, f); },
  step(g, f, b, alive, dt) {
    if (f.open > 0) { if ((f.open -= dt) <= 0) { newCode(g, f); ring(g, b, 130, 1); say(g, 'vb', b); } return; }
    for (const q of f.pads) {
      if (q.a) continue; const good = q.c === f.code[f.at]; q.k = clamp(q.k + (aimed(g, q, alive, good ? 0.05 : 0.01) ? dt / (good ? LOCK.good : LOCK.bad) : -dt * 1.5), 0, 1); if (q.k < 1) continue;
      if (good) { q.a = 1; q.k = 0; f.at++; say(g, 'vg', q); if (f.at >= f.code.length) { f.open = LOCK.open(g.team); f.pads = []; ring(g, b, 160, 6); say(g, 'vc', b); return; } }
      else { f.at = 0; for (const o of f.pads) o.a = o.k = 0; say(g, 'vw', q); for (let i = 0; i < 12; i++) shoot(g, b, spread(12, i), 200, 7); return; } // mot de passe incorrect
    }
  },
  soak: (f, loss) => f.open > 0 ? loss * 1.5 : 0,
  tip: f => f.open > 0 ? TIP.unlocked : TIP.password,
  left: f => f.open > 0 ? f.open : 0,
  mood: f => f.open > 0 ? 0 : 23,
  things: (g, f, z) => f.open > 0 ? [] : [...f.pads, { id: 0, kind: THING.code, x: z.x, y: z.y, r: f.code.length, a: 0, k: f.at / 100, c: f.code.reduce((s, v) => s * 10 + v, 0) }],
};

// --- La Climatisation souffle deux fois, puis tombe en panne : la salle chauffe jusqu'à ce qu'on relance les deux disjoncteurs. En panne, elle est fragile.
export const AIR = { warn: 0.9, blow: 2.8, r: 760, push: 215, chill: 0.035, puffs: 2, heat: n => alone(n, 20, 21), cool: 5, burn: 0.07, near: 88, fix: 1.6, switches: n => n > 2 ? 3 : 2, weak: 1.7 };
const climatisation = {
  open: f => { f.heat = 0; f.puffs = 0; f.gust = 0; f.broken = false; f.switches = []; },
  attacks: { blow(g) { g.fight.gust = AIR.warn + AIR.blow; } },
  acts: (g, f) => f.gust > 0 || f.broken ? true : undefined,
  step(g, f, b, alive, dt) {
    for (const p of alive) p.windy = false;
    if (f.gust > 0) {
      f.gust -= dt; if (f.gust < AIR.blow) for (const p of alive) { const a = aim(b, p); if (!close(p, b, AIR.r) || !sees(b, p, g.obstacles)) continue; shove(g, p, a, AIR.push, dt); if (p.hp > p.maxHp * 0.12) g.lose(p, p.maxHp * AIR.chill * dt); }
      if (f.gust <= 0 && ++f.puffs >= AIR.puffs) { f.puffs = 0; f.broken = true; f.switches = around(g, middle(standing(g)), AIR.switches(g.team), [200, 480], 260, 46).map(at => thing(g, THING.lever, at, { r: AIR.near })); say(g, 'va', b); ring(g, b, 120, 2); }
    }
    f.heat = clamp(f.heat + (f.broken ? dt / AIR.heat(g.team) : -dt / AIR.cool), 0, 1);
    if (!f.broken) return;
    for (const q of f.switches) if (q.k < 1) { q.k = clamp(q.k + (alive.some(p => close(p, q, AIR.near)) ? dt / AIR.fix : -dt / 6), 0, 1); if (q.k === 1) say(g, 'fo', q); }
    if (f.heat >= 1) for (const p of alive) if (p.alive && p.hp > p.maxHp * 0.12) g.lose(p, p.maxHp * AIR.burn * dt); // la chaleur affaiblit, elle n'achève pas
    if (f.switches.every(q => q.k >= 1)) { f.broken = false; f.switches = []; b.next = 1; ring(g, b, 200, 6); }
  },
  soak: (f, loss) => loss * (f.broken ? AIR.weak : 1),
  tip: f => f.broken ? f.heat > 0.55 ? TIP.overheat : TIP.breakdown : f.gust > 0 ? TIP.gust : 0,
  mood: f => f.broken ? 7 : f.gust > AIR.blow ? 1 : f.gust > 0 ? 13 : 0,
  melt: f => f.heat,
  things: (g, f, z) => [...f.switches, ...f.gust > 0 && f.gust <= AIR.blow ? [{ id: 0, kind: THING.gust, x: z.x, y: z.y, r: 480, a: 0, k: 1, c: 0 }] : []],
  duty: (f, g) => f.broken && [DUTY.fix, standing(g).map(p => [p.id])],
};

// --- Le Technicien fantôme éteint la lumière et disparaît : rien ne l'atteint, sauf si une lampe de poche l'éclaire. Éclairé assez longtemps, il est ébloui.
export const SPOOK = { dark: 15, cone: 0.36, far: 560, dazzle: 0.8, daze: 3.6, sneak: 210 };
const spotted = (g, b, alive) => alive.some(p => close(p, b, SPOOK.far) && off(p, b, p.aim) < SPOOK.cone && sees(p, b, g.obstacles));
const fantome = {
  open: f => { f.dark = false; f.time = 0; f.lit = 0; f.seen = true; },
  attacks: {
    off(g, z) { const f = g.fight; if (f.dark) return; f.dark = true; f.time = SPOOK.dark; f.lit = 0; f.seen = false; say(g, 'vn', z); },
    // Il reparaît dans le dos de quelqu'un, et lui fonce dessus.
    sneak(g, z) { const up = standing(g), p = up[(g.random() * up.length) | 0]; if (!p) return; Object.assign(z, near(g, p, SPOOK.sneak, p.aim + Math.PI + (g.random() - 0.5))); say(g, 'vs', z); z.a = aim(z, p); z.warn = 0.8; },
  },
  step(g, f, b, alive, dt) {
    if (!f.dark) return; f.seen = spotted(g, b, alive);
    f.lit = clamp(f.lit + (f.seen ? dt : -dt * 0.5), 0, SPOOK.dazzle); if (f.lit >= SPOOK.dazzle && !(f.daze > 0)) { f.lit = 0; daze(g, f, b, SPOOK.daze); b.warn = b.dash = 0; say(g, 'vf', b); }
    if ((f.time -= dt) <= 0) { f.dark = false; f.seen = true; }
  },
  soak: (f, loss) => f.dark && !f.seen && !(f.daze > 0) ? 0 : loss,
  tip: f => f.dark ? TIP.torch : TIP.lights,
  left: f => f.dark ? f.time : 0,
  mood: f => f.dark && !f.seen ? 22 : 0,
};

// --- Le Serveur central ne bouge pas. Un disque à la fois est ouvert, d'un seul côté. Chaque disque détruit coupe le courant et réveille des tourelles.
export const TOWER = { disks: 4, face: 1.25, turn: 9, daze: 3.5, dark: 9, laser: { warn: 1.3, last: 7, speed: 0.5, len: 1000, wide: 24, dmg: 17 }, turrets: n => 1 + Math.ceil(n / 2), kill: 0.6, every: n => alone(n, 2.3, 1.7) };
const turrets = (g, f, b) => { const room = TOWER.turrets(g.team) - f.turrets.length; if (room > 0) for (const at of around(g, b, room, [230, 460], 200, 34)) f.turrets.push(thing(g, THING.turret, at, { r: 30, next: 1.4 + g.random() })); };
const central = {
  open(f, g, b) { Object.assign(b, clear(g, 1490, 825, 60)); ring(g, b, 220, 6); f.disks = TOWER.disks; f.face = g.random() * 6.28; f.goal = f.face; f.clock = 0; f.dark = false; f.cut = 0; f.laser = null; f.turrets = []; },
  attacks: {
    laser(g, z, p) { const f = g.fight, n = f.disks > 2 ? 1 : 2; f.laser = { a: aim(z, p) + (g.random() < 0.5 ? 0.9 : -0.9), dir: g.random() < 0.5 ? 1 : -1, warn: TOWER.laser.warn, left: TOWER.laser.last, n }; },
    turrets(g, z) { turrets(g, g.fight, z); },
  },
  acts(g, f, z, dt) { if (f.laser) { z.next = Math.max(z.next - dt, 0.6); return true; } return undefined; },
  step(g, f, b, alive, dt) {
    if (f.cut > 0 && (f.cut -= dt) <= 0) f.dark = false;
    if ((f.clock += dt) > TOWER.turn) { f.clock = 0; f.goal = f.face + (g.random() < 0.5 ? 1 : -1) * (1.4 + g.random() * 1.2); } f.face += clamp(f.goal - f.face, -dt * 0.9, dt * 0.9); b.a = f.face;
    // Un disque de moins : tout s'éteint, la tour est sonnée.
    if (f.disks > 1 && b.hp <= b.max * (f.disks - 1) / TOWER.disks + 0.01) { f.disks--; f.laser = null; f.clock = 0; f.goal = f.face + Math.PI * (0.7 + g.random() * 0.6); f.dark = true; f.cut = TOWER.dark; daze(g, f, b, TOWER.daze); ring(g, b, 210, 2); say(g, 'vd', b); say(g, 'vn', b); turrets(g, f, b); b.quick = 1 + 0.12 * (TOWER.disks - f.disks); }
    const l = f.laser, q = TOWER.laser;
    if (l) {
      if (l.warn > 0) l.warn -= dt; else { l.a += l.dir * q.speed * dt; l.left -= dt; for (const p of alive) { const d = gap(p, b); if (!p.alive || p.burnt > g.time || d < 40 || airborne(p) && p.view.hop.h > HOP.laser) continue; for (let i = 0; i < l.n; i++) { const a = l.a + i * Math.PI, w = off(b, p, a); if (w < 1.5 && Math.sin(w) * d < q.wide + PLAYER.r * 0.5 && reach(b, a, q.len, g.obstacles) > d) { p.burnt = g.time + 1; g.hurt(p, q.dmg, b); break; } } } }
      if (l.left <= 0) f.laser = null;
    }
    f.turrets = f.turrets.filter(t => {
      t.k = clamp(t.k + (aimed(g, t, alive) ? dt / TOWER.kill : -dt / 3), 0, 1); if (t.k >= 1) { ring(g, t, 80, 2); return false; }
      const p = alive.filter(o => o.alive && gap(o, t) < 620 && sees(t, o, g.obstacles)).sort((a, c) => gap(a, t) - gap(c, t))[0]; if (p) t.a = aim(t, p);
      if (!(f.daze > 0) && (t.next -= dt) <= 0) { t.next = TOWER.every(g.team) * (0.8 + g.random() * 0.4); if (p) g.shots.push({ id: g.nextId++, x: t.x, y: t.y, a: t.a, speed: 260, kind: ZOMBIES[b.type].shot, life: 3, dmg: 7 }); } return true;
    });
  },
  // On ne l'abîme que du côté du disque ouvert ; et jamais deux disques d'un coup.
  soak(f, loss, g, z, p) { if (!(f.daze > 0) && p && off(z, p, f.face) > TOWER.face) return 0; return Math.max(0, Math.min(loss, z.hp - (f.disks > 1 ? z.max * (f.disks - 1) / TOWER.disks : 0))); },
  tip: f => f.laser ? TIP.laser : f.turrets.length ? TIP.turrets : TIP.disk,
  mood: () => 24,
  things(g, f, z) {
    const l = f.laser, list = [...f.turrets, { id: 0, kind: THING.disk, x: z.x, y: z.y, r: ZOMBIES[z.type].r, a: f.face, k: 0, c: f.disks }];
    if (l) for (let i = 0; i < l.n; i++) { const a = l.a + i * Math.PI; list.push({ id: 0, kind: THING.laser, x: z.x, y: z.y, r: reach(z, a, TOWER.laser.len, g.obstacles), a, k: l.warn > 0 ? 0 : 1, c: l.dir > 0 ? 1 : 0 }); }
    return list;
  },
};

// --- Le Grand Virus se copie, un seul est le vrai ; ses fenêtres publicitaires explosent si on ne les ferme pas en tirant dessus.
export const VIRUS = { copies: n => alone(n, 3, 5), ring: 250, hide: 1.3, last: 11, mark: 9, popup: 4.6, shut: 0.3, r: 34, harm: 13, dist: 170 };
const virus = {
  open: f => { f.popups = []; },
  attacks: {
    copy(g, z, p) {
      const start = g.random() * 6.28, k = VIRUS.copies(g.team) + 1, real = (g.random() * k) | 0; ring(g, z, 100, 1);
      for (let i = 0; i < k; i++) { const at = near(g, p, VIRUS.ring, spread(k, i, start)), o = i === real ? z : g.add(COPY, at); if (o) { o.x = at.x; o.y = at.y; o.ready = g.time + VIRUS.hide; if (o !== z) o.s = VIRUS.mark; } }
      g.fight.holo = VIRUS.last;
    },
    popup(g) { const f = g.fight; for (const p of standing(g)) for (let i = 0; i < 2; i++) f.popups.push(thing(g, THING.popup, near(g, p, VIRUS.dist + i * 40, p.aim + (i ? -0.55 : 0.45) + (g.random() - 0.5) * 0.3), { r: VIRUS.r, left: VIRUS.popup + i * 0.7, c: (g.random() * 3) | 0 })); },
  },
  step(g, f, b, alive, dt) {
    f.popups = f.popups.filter(q => {
      if (aimed(g, q, alive, 0.06)) q.k += dt / VIRUS.shut; if (q.k >= 1) { ring(g, q, 46, 3); return false; }
      if ((q.left -= dt) > 0) { q.a = q.left; return true; }
      ring(g, q, 130, 2); for (const p of alive) if (close(p, q, 260)) g.hurt(p, VIRUS.harm, q); return false;
    });
  },
  tip: f => f.holo > 0 ? TIP.virus : f.popups.length ? TIP.popup : 0,
  things: (g, f) => f.popups,
};
export const SERVEURS = { 19: stagiaire, 20: motdepasse, 21: climatisation, 22: fantome, 23: central, 24: virus };
