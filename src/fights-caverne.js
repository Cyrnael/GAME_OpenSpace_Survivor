// Gryzzly réveillé en pleine hibernation, seul boss de sa carte. Chaque pouvoir s'annonce et a sa parade :
// griffes (passer derrière), charge (l'attirer contre un pilier), rugissement (se cacher derrière un pilier),
// bond (se regrouper pour partager), miel (l'emmener loin des autres), éboulis, et hibernation (faire sonner les réveils).
import { PLAYER, ZOMBIES, TEMP, clamp } from './shared.js';
import { alone, gap, spread, standing, middle, near, around, THING, DUTY, thing, lane, daze, knock, aim, turnTo, say } from './fight-kit.js';
import { CAVE, DISC, MAPS } from './maps.js';
import { TIP, SOON } from './tips.js';

export const BEAR = 18;
export const CLAWS = {
  phases: [0.68, 0.34], quick: [1, 1.12, 1.25], // paliers de vie, et vitesse à chaque palier
  swipe: { warn: 1.15, r: 330, half: 1.05, dmg: 30 },
  stampede: { warn: 1.2, lock: 0.4, speed: 620, len: 1150, dmg: 26, daze: 5 },
  roar: { time: n => alone(n, 4.6, 4), loss: 0.45, push: 90 },
  pounce: { time: 3.2, r: 125, share: 0.3, max: 0.75, dmg: 30 }, // share : part de vie par joueur de l'équipe, divisée entre ceux du cercle
  rocks: { r: 78, dmg: 17, every: 2.6 }, // every : en dernière phase, il en tombe sans arrêt
  honey: { time: 6.5, every: 0.6, r: 58, life: 13, slow: 0.5, speed: 165 },
  sleep: { time: n => alone(n, 20, 16), clocks: n => clamp(n + 1, 3, 5), ring: 1.1, r: 72, harm: 0.12, heal: 0.05, daze: 6, snore: 2.4 },
  shield: { pace: 140, span: 4 }, // sa fourrure amortit les plus grosses cadences, pour que tous les styles se vaillent à peu près
  call: { size: n => 4 + 3 * n, max: n => 12 + 7 * n, open: 0.8, life: 3.6 },
};
const C = CLAWS, R = Math.round;
export const PILLARS = MAPS[CAVE].obstacles.map(f => ({ x: f.x + f.w / 2, y: f.y + f.h / 2, r: f.w / 2 }));
// Terriers au pied de la paroi : les petits zombies en sortent.
export const BURROWS = [0, 1, 2, 3, 4, 5].map(i => { const a = spread(6, i, 0.52); return { x: DISC.x + Math.cos(a) * (DISC.r - 70), y: DISC.y + Math.sin(a) * (DISC.r - 70) }; });

// Un pilier se trouve-t-il entre le boss et ce joueur ?
export function hidden(from, p) {
  const dx = p.x - from.x, dy = p.y - from.y, d2 = dx * dx + dy * dy || 1;
  return PILLARS.some(q => { const k = clamp(((q.x - from.x) * dx + (q.y - from.y) * dy) / d2, 0, 1); return Math.hypot(from.x + dx * k - q.x, from.y + dy * k - q.y) < q.r + 6; });
}
const cast = (f, name, time, o) => { f.cast = { name, left: time, total: time, ...o }; };
const ring = (g, o, r, kind) => g.rings.push([R(o.x), R(o.y), r, kind]);
const inside = (z, p, a) => gap(z, p) < C.swipe.r + PLAYER.r && turnTo(aim(z, p), a) < C.swipe.half;
function rock(g, at, left = 1.35) { g.zones.push({ id: g.nextId++, x: at.x, y: at.y, r: C.rocks.r, left, dmg: C.rocks.dmg }); }
// Une salve de pierres : une sur chaque joueur, d'autres au hasard autour de lui.
function shower(g, extra = 1) {
  for (const p of standing(g)) { rock(g, p); for (let i = 0; i < extra; i++) rock(g, near(g, p, 130 + g.random() * 170, g.random() * 6.28), 1.6); }
}

const bear = {
  open(f, g, b) { Object.assign(f, { cast: null, sleep: null, honey: [], burrows: [], queue: [], carrier: null, done: 0, guard: 0, flow: 0, fall: 0, pace: b.max / C.shield.pace }); b.next = 2.5; },
  attacks: {
    // Ses renforts sortent des terriers les plus proches et laissent de quoi monter en puissance.
    burrow(g) {
      const f = g.fight, n = Math.min(C.call.max(g.team) - g.zombies.length, C.call.size(g.team)); if (n <= 0) return;
      const c = middle(standing(g)), holes = [...BURROWS].sort((a, b) => gap(a, c) - gap(b, c)).slice(1, g.team > 3 ? 4 : 3).map(at => Object.assign(thing(g, THING.burrow, at, { r: 44 }), { age: 0 }));
      f.burrows.push(...holes);
      for (let i = 0; i < n; i++) f.queue.push({ at: holes[i % holes.length], type: i % 7 === 6 ? TEMP : i % 3 === 2 ? 1 : 0, wait: C.call.open + i * 2 / n });
    },
    swipe(g, z, p) { z.a = aim(z, p); cast(g.fight, 'swipe', C.swipe.warn); },
    // Il charge le joueur le plus loin : à lui de se placer pour qu'un pilier soit sur le chemin.
    stampede(g, z) { const p = standing(g).sort((a, b) => gap(b, z) - gap(a, z))[0]; z.a = aim(z, p); cast(g.fight, 'stampede', C.stampede.warn, { on: p }); },
    roar(g, z) { cast(g.fight, 'roar', C.roar.time(g.team)); say(g, 'gr', z); },
    // À plusieurs, on partage le choc en se serrant dans le cercle. Tout seul, on s'écarte.
    pounce(g, z, p) { const up = standing(g), solo = up.length < 2; cast(g.fight, 'pounce', solo ? 1.7 : C.pounce.time, { solo, on: up[(g.random() * up.length) | 0] ?? p }); const q = g.fight.cast; q.x = q.on.x; q.y = q.on.y; },
    rocks(g) { cast(g.fight, 'rocks', 1.5, { next: 0 }); },
    honey(g) { const up = standing(g), on = up[(g.random() * up.length) | 0]; if (on) { g.fight.carrier = { on, left: C.honey.time, drop: 0.8 }; say(g, 'gm', on); } },
  },
  acts(g, f, z, dt) {
    if (f.sleep) return true;
    if (f.done < C.phases.length && z.hp <= z.max * C.phases[f.done] && !f.cast && !(z.dash > 0)) { f.done++; doze(g, f, z); return true; }
    if (z.dash > 0) { charge(g, f, z, dt); return true; }
    if (f.cast) { act(g, f, z, dt); return true; }
    if (f.carrier) { // l'odeur du miel : il ne suit plus que son porteur
      const { on } = f.carrier, a = aim(z, on); if (gap(z, on) > 40) g.move(z, Math.cos(a) * C.honey.speed * dt, Math.sin(a) * C.honey.speed * dt, ZOMBIES[z.type].r); return true;
    }
    return undefined;
  },
  // Plus l'équipe tape vite, plus la fourrure amortit. Endormi, il ne sent presque rien.
  soak(f, loss) { if (f.sleep) return loss * C.sleep.harm; f.flow += loss; return loss / (1 + f.flow / C.shield.span / f.pace); },
  step(g, f, b, alive, dt) {
    f.flow *= Math.exp(-dt / C.shield.span);
    if ((f.guard -= dt) <= 0) { f.guard = 28; for (const p of g.players.values()) p.guard = 0; } // EPI au maximum : un coup annulé à chaque tour, comme à chaque vague ailleurs
    if (f.sleep) snooze(g, f, b, alive, dt);
    else if (f.phase === 3 && f.cast?.name !== 'roar' && (f.fall += dt) > C.rocks.every) { f.fall = 0; shower(g, 0); }
    drip(g, f, alive, dt);
    f.burrows = f.burrows.filter(q => { q.age += dt; q.k = clamp(Math.min(q.age / C.call.open, (C.call.life - q.age) / 0.4), 0, 1); return q.age < C.call.life; });
    f.queue = f.queue.filter(q => { if ((q.wait -= dt) > 0) return true; g.add(q.type, near(g, q.at, 18, g.random() * 6.28)); return false; });
  },
  close(g) { for (const p of g.players.values()) p.sticky = false; },
  tip: f => f.sleep ? TIP.alarm : f.cast ? { swipe: TIP.claws, stampede: TIP.stampede, roar: TIP.roar, pounce: f.cast.solo ? TIP.pounce : TIP.stack, rocks: TIP.rocks }[f.cast.name] : f.running ? TIP.stampede : f.carrier ? TIP.honey : f.phase === 3 ? TIP.rocks : 0,
  left: f => f.sleep?.left ?? (f.cast && ['roar', 'pounce'].includes(f.cast.name) ? f.cast.left : f.carrier?.left ?? 0),
  mood: (f, z) => f.sleep ? 5 : z.dash > 0 ? 14 : f.cast?.name === 'roar' ? 20 : f.cast && f.cast.name !== 'pounce' ? 1 : 0,
  things(g, f, b) {
    const c = f.cast, k = c ? 1 - c.left / c.total : 0, list = [...f.honey, ...f.burrows, ...(f.sleep?.clocks ?? [])];
    if (c?.name === 'swipe') list.push(thing({ nextId: 0 }, THING.claw, b, { r: C.swipe.r, a: b.a, k }));
    if (c?.name === 'stampede') list.push(lane(b, C.stampede.len, ZOMBIES[b.type].r));
    if (c?.name === 'pounce') list.push(thing({ nextId: 0 }, THING.stack, c, { r: C.pounce.r, k, c: c.solo ? 1 : 0 }));
    if (c?.name === 'roar') PILLARS.forEach((q, i) => list.push(thing({ nextId: -1 - i }, THING.cover, q, { r: q.r, a: aim(b, q), k })));
    return list;
  },
  duty: f => f.carrier ? [DUTY.honey, [[f.carrier.on.id]]] : 0,
  big: { swipe: SOON.swipe, stampede: SOON.stampede, roar: SOON.roar, pounce: SOON.pounce, honey: SOON.honey, rocks: SOON.rocks },
};

// Le pouvoir annoncé se prépare, puis frappe.
function act(g, f, z, dt) {
  const c = f.cast; c.left -= dt;
  if (c.name === 'stampede' && c.left > C.stampede.lock && c.on.alive) z.a = aim(z, c.on);
  if (c.name === 'pounce' && !c.solo) { if (!c.on.alive) c.on = standing(g)[0] ?? c.on; c.x = c.on.x; c.y = c.on.y; }
  if (c.name === 'rocks' && (c.next -= dt) <= 0) { c.next = 0.7; shower(g); }
  if (c.left > 0) return;
  f.cast = null;
  if (c.name === 'swipe') { ring(g, z, C.swipe.r * 0.6, 5); say(g, 'gc', z); for (const p of standing(g)) if (inside(z, p, z.a)) g.hurt(p, C.swipe.dmg); }
  if (c.name === 'stampede') { z.dash = C.stampede.len / C.stampede.speed; f.running = true; f.hit = new Set(); }
  if (c.name === 'roar') {
    ring(g, z, 900, 7);
    for (const p of standing(g)) if (!hidden(z, p)) { knock(g, p, C.roar.loss); const a = aim(z, p); g.move(p, Math.cos(a) * C.roar.push, Math.sin(a) * C.roar.push, PLAYER.r); say(g, 'gh', p); }
  }
  if (c.name === 'pounce') {
    const at = near(g, c, 0, 0), struck = standing(g).filter(p => gap(p, c) < C.pounce.r + 4);
    z.x = at.x; z.y = at.y; ring(g, c, C.pounce.r, 2);
    if (c.solo) for (const p of struck) g.hurt(p, C.pounce.dmg);
    else for (const p of struck) g.lose(p, p.maxHp * Math.min(C.pounce.max, C.pounce.share * g.team / struck.length));
    if (!c.solo && struck.length > 1) say(g, 'gp', c);
  }
}
// La charge : un pilier l'assomme, la paroi l'arrête seulement.
function charge(g, f, z, dt) {
  const r = ZOMBIES[z.type].r, step = C.stampede.speed * dt, ux = Math.cos(z.a), uy = Math.sin(z.a), x = z.x, y = z.y;
  z.dash -= dt; g.move(z, ux * step, uy * step, r);
  for (const p of standing(g)) if (!f.hit.has(p.id) && gap(p, z) < r + PLAYER.r + 8) { f.hit.add(p.id); g.hurt(p, C.stampede.dmg); }
  const wall = g.obstacles.some(q => { const dx = clamp(z.x, q.x, q.x + q.w) - z.x, dy = clamp(z.y, q.y, q.y + q.h) - z.y, d = Math.hypot(dx, dy); return d < r + 3 && dx * ux + dy * uy > d * 0.35; });
  if (wall) { z.dash = 0; daze(g, f, z, C.stampede.daze); say(g, 'cw', z); ring(g, z, 130, 6); }
  else if (Math.hypot(z.x - x, z.y - y) < step * 0.5) z.dash = 0;
  if (z.dash <= 0) f.running = false;
}
// Le porteur laisse des flaques derrière lui ; on y marche deux fois moins vite.
function drip(g, f, alive, dt) {
  const c = f.carrier, H = C.honey;
  if (c) { c.left -= dt; if (c.left <= 0 || !c.on.alive || !g.players.has(c.on.id) || f.sleep) f.carrier = null; else if ((c.drop -= dt) <= 0) { c.drop = H.every; f.honey.push(Object.assign(thing(g, THING.honey, c.on, { r: H.r, k: 1 }), { left: H.life, from: c.on, dry: g.time + 0.9 })); } }
  f.honey = f.honey.filter(q => { q.left -= dt; q.k = clamp(q.left / 1.5, 0, 1); return q.left > 0; });
  // Le porteur ne colle pas à la flaque qui vient de tomber sous ses pieds.
  for (const p of alive) p.sticky = p.alive && f.honey.some(q => gap(q, p) < q.r && !(q.from === p && q.dry > g.time));
}
// Il se rendort au milieu de la caverne. Il faut faire sonner tous les réveils, sinon il reprend des forces.
function doze(g, f, z) {
  const S = C.sleep, time = S.time(g.team);
  Object.assign(z, { x: DISC.x, y: DISC.y, a: Math.PI / 2 }); f.carrier = null; ring(g, z, 160, 7); say(g, 'gz', z);
  f.sleep = { left: time, total: time, snore: S.snore, clocks: around(g, DISC, S.clocks(g.team), [330, 580], 260, 60).map(at => thing(g, THING.clock, at, { r: S.r })) };
  bear.attacks.burrow(g);
}
function snooze(g, f, b, alive, dt) {
  const s = f.sleep, S = C.sleep; s.left -= dt;
  if ((s.snore -= dt) <= 0) { s.snore = S.snore; shower(g, 0); } // ses ronflements décrochent des pierres
  for (const q of s.clocks) { if (q.c) continue; if (alive.some(p => p.alive && gap(p, q) < q.r)) q.k = Math.min(1, q.k + dt / S.ring); else q.k = Math.max(0, q.k - dt / 3); if (q.k >= 1) { q.c = 1; say(g, 'ga', q); } }
  const quiet = s.clocks.filter(q => !q.c).length; if (quiet && s.left > 0) return;
  f.sleep = null; f.phase = f.done + 1; b.quick = C.quick[f.done]; b.step = 0; b.next = 1.2; ring(g, b, 220, 7);
  for (let i = 0; i <= g.team; i++) g.donuts.push({ id: g.nextId++, ...near(g, b, 110, spread(g.team + 1, i)), life: 60 }); // l'équipe reprend des forces à chaque palier
  if (!quiet) return daze(g, f, b, S.daze);
  const gain = Math.min(b.max - b.hp, b.max * S.heal * quiet); b.hp += gain; g.fx.push(['h', R(b.x), R(b.y), R(gain)]); say(g, 'gw', b);
}
export const CAVERNE = { [BEAR]: bear };
