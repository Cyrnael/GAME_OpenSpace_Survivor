// Le Maître du Temps, seul boss de sa carte : portails, arrêt du temps, retour en arrière, aiguilles géantes, journée à justifier, et la boucle.
// Un seul grand pouvoir à la fois ; entre deux, il lance ses aiguilles et fait venir des petits zombies par ses portails.
import { PLAYER, BONE, COPY, TEMP, clamp } from './shared.js';
import { alone, gap, spread, standing, middle, near, clear, around, THING, thing, HELD, hold, daze, shoot, aim, say } from './fight-kit.js';
import { DISC } from './maps.js';
import { TIP } from './tips.js';

export const MASTER = 17;
export const POWERS = {
  phases: [0.68, 0.34], quick: [1, 1.12, 1.25], // paliers de vie, et vitesse à chaque palier
  portal: { r: 46, open: 0.9, life: 6.5, every: 1.7, speed: 235, dmg: 7, rest: 1.4, pairs: n => alone(n, 1, Math.min(3, 1 + Math.ceil(n / 3))) },
  stop: { warn: n => alone(n, 4.4, 3.8), time: 3.2, r: 72, tiles: n => Math.max(2, Math.ceil(n * 0.75) + 1), dmg: 9, volleys: [0.7, 1.6, 2.5] },
  rewind: { at: [0.62, 0.42, 0.2], time: n => alone(n, 14, 12), glasses: 3, hp: 165, heal: 0.045, daze: 5 },
  hands: { warn: 1.8, time: 8.5, turn: 0.46, faster: 0.05, idle: 0.05, minute: 735, hour: 470, w: 20, dmg: 17 },
  justify: { r: 78, dist: 235, time: n => alone(n, 7.5, 6.5), loss: 0.25 },
  loop: { copies: 2, ring: 250, hide: 1.3, last: 11 },
  shield: { pace: 140, span: 4 }, // sa cape amortit les plus grosses cadences, pour que tous les styles se vaillent à peu près
  call: { size: n => 4 + 3 * n, max: n => 12 + 7 * n },
};
const P = POWERS, busy = f => f.stop || f.rewind || f.sweep || f.hours || f.holo > 0 || f.jump;
// Un portail. pair : l'autre bout ; a : numéro de la paire ; c : 0 on peut le traverser, 1 des zombies en sortent, 2 il ne sert qu'à lui.
const gate = (g, at, c, life = P.portal.life) => Object.assign(thing(g, THING.portal, at, { r: P.portal.r, c }), { age: 0, life, fire: 0.5, pair: null });

export const master = {
  open(f, g, b) { Object.assign(f, { gates: [], queue: [], stop: null, sweep: null, rewind: null, jump: null, done: 0, a: -0.6, guard: 0, flow: 0, pace: b.max / P.shield.pace }); b.next = 2.5; f.hands = thing(g, THING.hands, DISC, { r: P.hands.minute, a: f.a }); },
  attacks: {
    // Des cercles orange par deux : ses feuilles d'heures en sortent, et l'on passe de l'un à l'autre.
    portals(g) {
      const f = g.fight, n = P.portal.pairs(g.team) * 2, spots = around(g, middle(standing(g)), n, [190, 380], 190, 60), list = spots.map(at => gate(g, at, 0));
      list.forEach((q, i) => { q.pair = list[(i + n / 2) % n]; q.a = i % (n / 2); q.fire += i * 0.25; }); f.gates.push(...list);
    },
    // Ses renforts : des petits zombies, qui laissent de quoi monter en puissance.
    call(g) {
      const f = g.fight, room = P.call.max(g.team) - g.zombies.length, n = Math.min(room, P.call.size(g.team)); if (n <= 0) return;
      const spots = around(g, middle(standing(g)), g.team > 3 ? 3 : 2, [330, 520], 300, 60).map(at => gate(g, at, 1, 3.6)); f.gates.push(...spots);
      for (let i = 0; i < n; i++) f.queue.push({ at: spots[i % spots.length], type: i % 7 === 6 ? TEMP : i % 3 === 2 ? 1 : 0, wait: P.portal.open + i * 2 / n });
    },
    // Il traverse un portail et surgit près d'un joueur.
    jump(g, z, p) { const f = g.fight, to = near(g, p, 270, g.random() * 6.28); f.jump = { left: 0.9, to }; f.gates.push(gate(g, z, 2, 1.8), gate(g, to, 2, 1.8)); },
    stop(g, z) {
      const f = g.fight, n = P.stop.tiles(g.team), time = P.stop.warn(g.team);
      f.stop = { warn: time, total: time, left: P.stop.time, shot: 0, tiles: around(g, middle(standing(g)), n, [130, 330], 200, P.stop.r).map(at => thing(g, THING.tile, at, { r: P.stop.r })) }; say(g, 'ts', z);
    },
    hands(g) { const f = g.fight; f.sweep = { warn: P.hands.warn, left: P.hands.time, dir: g.random() < 0.5 ? 1 : -1 }; },
    justify(g) {
      const up = standing(g), c = middle(up), start = g.random() * 6.28, time = P.justify.time(g.team), d = Math.hypot(c.x - DISC.x, c.y - DISC.y), k = Math.min(1, (DISC.r - P.justify.dist - P.justify.r - 20) / (d || 1));
      const x = DISC.x + (c.x - DISC.x) * k, y = DISC.y + (c.y - DISC.y) * k; // les quatre cases tiennent dans le cadran
      g.fight.hours = { set: 1, left: time, total: time, boxes: [0, 1, 2, 3].map(i => { const a = spread(4, i, start); return { x: x + Math.cos(a) * P.justify.dist, y: y + Math.sin(a) * P.justify.dist }; }), who: new Map(up.map(p => [p.id, (g.random() * 4) | 0])) };
    },
    // Lundi, mardi, mercredi : trois fois le même jour, un seul est le vrai.
    loop(g, z, p) {
      const k = P.loop.copies + 1, start = g.random() * 6.28, real = (g.random() * k) | 0; g.rings.push([Math.round(z.x), Math.round(z.y), 110, 7]);
      for (let i = 0; i < k; i++) { const at = near(g, p, P.loop.ring, spread(k, i, start)), o = i === real ? z : g.add(COPY, at); if (o) { o.x = at.x; o.y = at.y; o.ready = g.time + P.loop.hide; o.s = 2 + i; } }
      g.fight.holo = P.loop.last;
    },
  },
  // Pendant un grand pouvoir qui le laisse libre, il ne fait que lancer ses aiguilles.
  next: f => f.sweep || f.hours ? ['fan', 2.6] : null,
  acts(g, f, z, dt) {
    if (f.jump) { if ((f.jump.left -= dt) <= 0) { Object.assign(z, { x: f.jump.to.x, y: f.jump.to.y, next: 0.7 }); f.jump = null; g.rings.push([Math.round(z.x), Math.round(z.y), 100, 7]); } return true; }
    if (f.stop || f.rewind) return true;
    // Il remonte le temps à certains paliers de sa vie, dès qu'il a les mains libres.
    if (f.done < P.rewind.at.length && z.hp < z.max * P.rewind.at[f.done] && !busy(f)) { f.done++; begin(g, f, z); return true; }
    return undefined;
  },
  // Plus l'équipe tape vite, plus la cape amortit : deux fois plus de coups ne font pas deux fois plus mal.
  soak(f, loss) { f.flow += loss; return loss / (1 + f.flow / P.shield.span / f.pace); },
  step(g, f, b, alive, dt) {
    f.flow *= Math.exp(-dt / P.shield.span);
    const rank = b.hp > b.max * P.phases[0] ? 1 : b.hp > b.max * P.phases[1] ? 2 : 3;
    if (rank > f.phase) { // un palier : il accélère, et l'équipe reprend des forces
      f.phase = rank; b.quick = P.quick[rank - 1]; b.step = 0; g.rings.push([Math.round(b.x), Math.round(b.y), 220, 7]);
      for (let i = 0; i <= g.team; i++) g.donuts.push({ id: g.nextId++, ...near(g, b, 80, spread(g.team + 1, i)), life: 60 });
    }
    if ((f.guard -= dt) <= 0) { f.guard = 28; for (const p of g.players.values()) p.guard = 0; } // EPI au maximum : un coup annulé à chaque tour, comme à chaque vague ailleurs
    travel(g, f, alive, dt); turn(g, f, alive, dt); halt(g, f, b, alive, dt); timesheet(g, f, alive, dt);
    if (f.rewind) back(g, f, b, dt);
    f.queue = f.queue.filter(q => { if ((q.wait -= dt) > 0) return true; const z = g.add(q.type, near(g, q.at, 18, g.random() * 6.28)); if (z) z.stun = 0; return false; });
  },
  close(g, f) { f.gates = []; f.queue = []; },
  tip: f => f.rewind ? TIP.rewind : f.stop ? f.stop.warn > 0 ? TIP.stop : TIP.stopped : f.sweep ? TIP.hands : f.hours ? TIP.hours : f.holo > 0 ? TIP.loop : f.gates.some(q => !q.c) ? TIP.portal : 0,
  left: f => f.rewind?.left ?? (f.stop ? f.stop.warn > 0 ? f.stop.warn : f.stop.left : f.hours?.left ?? 0),
  mood: f => f.stop ? 18 : f.rewind ? 19 : f.jump ? 8 : 0,
  things: (g, f) => [f.hands, ...f.gates, ...(f.stop ? f.stop.tiles : [])],
};

// Les portails s'ouvrent, tirent, puis se ferment. Celui qui en traverse un ressort par l'autre.
function travel(g, f, alive, dt) {
  f.gates = f.gates.filter(q => {
    q.age += dt; q.k = clamp(Math.min(q.age / P.portal.open, (q.life - q.age) / 0.4), 0, 1);
    if (!q.c && q.k >= 1 && !f.stop && (q.fire -= dt) <= 0) {
      q.fire += P.portal.every; const p = alive.filter(o => o.alive).sort((a, b) => gap(a, q) - gap(b, q))[0];
      if (p && gap(p, q) > 70) for (const u of [-0.2, 0.2]) g.shots.push({ id: g.nextId++, x: q.x, y: q.y, a: aim(q, p) + u, speed: P.portal.speed, kind: 6, life: 3.4, dmg: P.portal.dmg });
    }
    return q.age < q.life;
  });
  for (const p of alive) {
    if (!p.alive || p.held > g.time || p.warp > g.time) continue;
    const q = f.gates.find(o => o.pair && o.k >= 1 && o.pair.k >= 1 && gap(o, p) < 34); if (!q) continue;
    p.x = q.pair.x; p.y = q.pair.y; p.warp = g.time + P.portal.rest; p.safe = Math.max(p.safe, g.time + 0.5); p.vx = p.vy = 0; say(g, 'tp', p); for (const o of [q, q.pair]) g.rings.push([Math.round(o.x), Math.round(o.y), 60, 7]);
  }
}
// Les deux aiguilles du cadran avancent toujours ; pendant le balayage elles blessent.
function turn(g, f, alive, dt) {
  const s = f.sweep, q = f.hands, H = P.hands, go = s && s.warn <= 0;
  q.k = !s ? 0 : go ? 1 : 0.5; if (!s) { q.a = f.a += H.idle * dt; return; }
  if (s.warn > 0) { s.warn -= dt; q.a = f.a += s.dir * 0.1 * dt; return; }
  q.a = f.a += s.dir * (H.turn + H.faster * (f.phase - 1)) * Math.min(1, (H.time - s.left) / 0.8 + 0.2) * dt;
  for (const p of alive) {
    if (!p.alive || p.swept > g.time) continue;
    for (const [turnBy, len] of [[0, H.minute], [Math.PI, H.hour]]) {
      const a = f.a + turnBy, dx = p.x - DISC.x, dy = p.y - DISC.y, on = dx * Math.cos(a) + dy * Math.sin(a), off = Math.abs(dy * Math.cos(a) - dx * Math.sin(a));
      if (on < 0 || on > len || off > H.w + PLAYER.r) continue;
      p.swept = g.time + 1.1; g.hurt(p, H.dmg); say(g, 'th', p); break;
    }
  }
  if ((s.left -= dt) <= 0) f.sweep = null;
}
// Arrêt du temps : une fois le décompte fini, seuls ceux qui sont sur une case éclairée bougent encore.
function halt(g, f, b, alive, dt) {
  const s = f.stop; if (!s) return;
  if (s.warn > 0) {
    s.warn -= dt; for (const q of s.tiles) q.k = Math.max(0, s.warn / s.total); if (s.warn > 0) return;
    g.rings.push([Math.round(b.x), Math.round(b.y), 900, 8]);
    for (const p of alive) if (p.alive && !s.tiles.some(q => gap(q, p) < q.r)) { hold(g, p, s.left, HELD.frozen); say(g, 'tg', p); }
  }
  for (const z of g.zombies) if (z !== b && z.type !== BONE && z.type !== COPY) z.stun = z.timed = g.time + 0.12;
  s.left -= dt; const past = P.stop.time - s.left;
  while (s.shot < P.stop.volleys.length && past >= P.stop.volleys[s.shot]) { s.shot++; for (const p of alive) if (p.alive) shoot(g, b, aim(b, p), 460, P.stop.dmg); }
  if (s.left <= 0) f.stop = null;
}
// Une tâche absurde par joueur. Pas de saisie refusée ici : ceux qui n'ont rien justifié perdent un quart de leur vie.
function timesheet(g, f, alive, dt) {
  const h = f.hours; if (!h) return; h.left -= dt; let open = 0;
  for (const p of alive) { const t = h.who.get(p.id); if (!p.alive || !(t >= 0)) continue; if (gap(p, h.boxes[t]) > P.justify.r) open++; else { h.who.set(p.id, -1); say(g, 'ho', p); } }
  if (open && h.left > 0) return;
  for (const p of alive) if (p.alive && h.who.get(p.id) >= 0) { g.lose(p, p.maxHp * P.justify.loss); say(g, 'hu', p); }
  f.hours = null;
}
// Retour en arrière : trois sabliers à casser. Il regagne de la vie pour chacun de ceux qui restent.
function begin(g, f, b) {
  const time = P.rewind.time(g.team); f.rewind = { left: time, total: time }; f.gates = []; say(g, 'tr', b);
  for (const at of around(g, b, P.rewind.glasses, [170, 300], 230, 40)) { const z = g.add(BONE, at); if (z) Object.assign(z, { ax: at.x, ay: at.y, age: 0, s: 1, hp: z.hp / 42 * P.rewind.hp, max: z.max / 42 * P.rewind.hp }); }
}
function back(g, f, b, dt) {
  const left = g.zombies.filter(z => z.type === BONE && z.hp > 0); f.rewind.left -= dt;
  if (!left.length) { f.rewind = null; daze(g, f, b, P.rewind.daze); g.rings.push([Math.round(b.x), Math.round(b.y), 160, 7]); return; }
  if (f.rewind.left > 0) return;
  const gain = Math.min(b.max - b.hp, b.max * P.rewind.heal * left.length); b.hp += gain; g.fx.push(['h', Math.round(b.x), Math.round(b.y), Math.round(gain)]);
  for (const z of left) z.hp = 0; g.rings.push([Math.round(b.x), Math.round(b.y), 260, 7]); f.rewind = null; b.next = 1;
}
export const ARENE = { [MASTER]: master };
