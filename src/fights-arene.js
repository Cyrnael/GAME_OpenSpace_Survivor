// Le Maître du Temps, seul boss de sa carte, pensé comme un boss de raid : trois phases, un seul grand pouvoir à la fois,
// toujours dans le même ordre, et chacun a sa parade, écrite en haut de l'écran et dessinée au sol (rouge : danger ; vert : à l'abri ; bleu : ensemble).
//   Quarts d'heure : les parts rouges du cadran explosent, puis les autres.     Demi-journée : une moitié du cadran explose, des portails mènent à l'autre.
//   Aiguilles : tourner avec elles.                                            Pointeuses : quelqu'un dans chaque cercle.
//   Dossier urgent : celui qui le porte s'éloigne et le dépose au bord.         Arrêt du temps : monter sur une case verte.
//   Justifiez votre journée : chacun sa case.                                  La boucle : trouver le vrai.
// Entre deux phases il remonte le temps : intouchable, jusqu'à ce que ses trois sabliers soient cassés.
import { PLAYER, BONE, COPY, TEMP, clamp } from './shared.js';
import { alone, gap, spread, standing, middle, near, around, THING, thing, DUTY, HELD, hold, daze, turnTo, say } from './fight-kit.js';
import { DISC } from './maps.js';
import { TIP, SOON } from './tips.js';

export const MASTER = 17;
export const POWERS = {
  phases: [0.68, 0.34], quick: [1, 1.1, 1.2], // paliers de vie, et vitesse à chaque phase
  // Les pertes (loss) sont des parts de la vie maximale : une stratégie ratée coûte pareil à tout le monde.
  quarts: { n: 8, first: n => alone(n, 3.4, 3), then: [2.5, 2.3, 2.1], waves: [2, 3, 4], loss: 0.34 },
  half: { warn: n => alone(n, 5.4, 5), loss: 0.6, pairs: n => alone(n, 1, Math.min(3, 1 + Math.ceil(n / 3))) },
  hands: { warn: 2.2, time: 8.5, turn: 0.46, faster: 0.04, idle: 0.05, minute: 735, hour: 470, w: 20, dmg: 17, pause: 1.3 },
  towers: { r: 76, time: n => alone(n, 6.5, 6), n: up => clamp(Math.ceil(up * 0.6), 1, 4), loss: 0.24 },
  bomb: { r: 165, time: n => alone(n, 5.5, 5), marks: n => n > 5 ? 3 : n > 3 ? 2 : 1, loss: 0.35, self: 0.08, rift: { r: 95, life: 34, open: 1.4, burn: 0.16, max: 7 } },
  stop: { warn: n => alone(n, 4.4, 4), time: 1.9, r: 76, tiles: n => Math.max(2, Math.ceil(n * 0.75) + 1), loss: 0.35 },
  rewind: { time: n => alone(n, 17, 15), glasses: 3, hp: 165, heal: 0.05, daze: 5.5 },
  justify: { r: 78, dist: 235, time: n => alone(n, 7.5, 6.5), loss: 0.25 },
  loop: { copies: 2, ring: 250, hide: 1.3, last: 11 },
  portal: { r: 46, open: 0.7, rest: 1.4 },
  shield: { pace: 140, span: 4 }, // sa cape amortit les plus grosses cadences, pour que tous les styles se vaillent à peu près
  call: { size: n => 4 + 3 * n, max: n => 12 + 7 * n },
};
const P = POWERS, TAU = Math.PI * 2, R = Math.round;
// Un grand pouvoir est en cours : il n'en lance pas d'autre.
const busy = f => f.quarts || f.half || f.sweep || f.towers || f.bombs || f.stop || f.hours || f.rewind || f.holo > 0;
const lose = (g, p, part, code) => { if (p.safe > g.time) return; g.lose(p, p.maxHp * part); if (code) say(g, code, p); };
const ring = (g, o, r, look) => g.rings.push([R(o.x), R(o.y), r, look]);
// Un portail. pair : la sortie, si on peut y entrer ; a : couleur ; c : 0 entrée, 3 sortie, 1 des zombies en sortent, 2 il ne sert qu'à lui.
const gate = (g, at, c, life) => Object.assign(thing(g, THING.portal, at, { r: P.portal.r, c }), { age: 0, life, pair: null });
// Une part du cadran. half : son demi-angle ; k : avancée du compte à rebours.
const slice = (g, a, half) => thing(g, THING.slice, DISC, { r: DISC.r, a, c: R(half * 100) });
export const inSlice = (q, p) => turnTo(Math.atan2(p.y - DISC.y, p.x - DISC.x), q.a) < q.c / 100;
// Les parts qui viennent d'exploser restent allumées un instant.
function burst(g, f, list, loss) {
  for (const p of standing(g)) if (list.some(q => inSlice(q, p))) lose(g, p, loss, 'tx');
  f.flash = { left: 0.45, list: list.map(q => ({ ...q, id: g.nextId++, kind: THING.burst })) }; ring(g, DISC, 180, 2);
}
const onDial = (a, d) => ({ x: DISC.x + Math.cos(a) * d, y: DISC.y + Math.sin(a) * d });

export const master = {
  open(f, g, b) { Object.assign(f, { gates: [], queue: [], rifts: [], quarts: null, half: null, sweep: null, towers: null, bombs: null, stop: null, rewind: null, jump: null, flash: null, done: 0, a: -0.6, guard: 0, flow: 0, pace: b.max / P.shield.pace }); b.next = 2.5; f.hands = thing(g, THING.hands, DISC, { r: P.hands.minute, a: f.a }); },
  attacks: {
    // Ses renforts : des petits zombies, qui laissent de quoi monter en puissance.
    call(g) {
      const f = g.fight, room = P.call.max(g.team) - g.zombies.length, n = Math.min(room, P.call.size(g.team)); if (n <= 0) return;
      const spots = around(g, middle(standing(g)), g.team > 3 ? 3 : 2, [330, 520], 300, 60).map(at => gate(g, at, 1, 3.6)); f.gates.push(...spots);
      for (let i = 0; i < n; i++) f.queue.push({ at: spots[i % spots.length], type: i % 7 === 6 ? TEMP : i % 3 === 2 ? 1 : 0, wait: P.portal.open + i * 2 / n });
    },
    // Il traverse un portail et surgit près d'un joueur.
    jump(g, z, p) { const f = g.fight, to = near(g, p, 270, g.random() * TAU); f.jump = { left: 0.9, to }; f.gates.push(gate(g, z, 2, 1.8), gate(g, to, 2, 1.8)); },
    // Une part sur deux est rouge ; après l'explosion, ce sont les autres.
    quarts(g) { const f = g.fight, time = P.quarts.first(g.team); f.quarts = { wave: 0, waves: P.quarts.waves[f.phase - 1], start: g.random() * TAU, left: time, total: time }; cut(g, f.quarts); },
    // La moitié où se trouve l'équipe.
    half(g) {
      const f = g.fight, up = standing(g), c = middle(up), a = Math.hypot(c.x - DISC.x, c.y - DISC.y) > 60 ? Math.atan2(c.y - DISC.y, c.x - DISC.x) + (g.random() - 0.5) : g.random() * TAU, time = P.half.warn(g.team), n = P.half.pairs(g.team);
      f.half = { left: time, total: time, slices: [slice(g, a, Math.PI / 2)] };
      for (let i = 0; i < n; i++) { const turn = (i - (n - 1) / 2) * 0.85, q = gate(g, onDial(a + turn, 470), 0, time), to = gate(g, onDial(a + Math.PI - turn, 380), 3, time); q.pair = to; q.a = to.a = i; f.gates.push(q, to); }
    },
    hands(g) { const f = g.fight; f.sweep = { warn: P.hands.warn, left: P.hands.time, dir: g.random() < 0.5 ? 1 : -1, back: f.phase > 2 }; },
    // Des pointeuses à occuper : une seule laissée vide, et toute l'équipe le paie.
    towers(g) {
      const f = g.fight, up = standing(g), n = P.towers.n(up.length), time = P.towers.time(g.team), start = g.random() * TAU;
      const at = n === 1 ? around(g, up[0], 1, [240, 380], 0, P.towers.r) : Array.from({ length: n }, (_, i) => onDial(spread(n, i, start), 330 + 60 * (i % 2)));
      f.towers = { left: time, total: time, list: at.map(o => thing(g, THING.tower, o, { r: P.towers.r })) };
    },
    // Un dossier urgent, qui explose sur celui qui le porte et laisse une faille au sol : on va le poser au bord, loin des autres.
    bomb(g) {
      const f = g.fight, up = standing(g).sort(() => g.random() - 0.5).slice(0, P.bomb.marks(g.team)), time = P.bomb.time(g.team);
      f.bombs = { left: time, total: time, list: up.map(p => Object.assign(thing(g, THING.bomb, p, { r: P.bomb.r }), { on: p })) }; for (const p of up) say(g, 'tb', p);
    },
    stop(g, z) {
      const f = g.fight, n = P.stop.tiles(g.team), time = P.stop.warn(g.team);
      f.stop = { warn: time, total: time, left: P.stop.time, tiles: around(g, middle(standing(g)), n, [130, 330], 200, P.stop.r).map(at => thing(g, THING.tile, at, { r: P.stop.r })) }; say(g, 'ts', z);
    },
    justify(g) {
      const up = standing(g), c = middle(up), start = g.random() * TAU, time = P.justify.time(g.team), d = Math.hypot(c.x - DISC.x, c.y - DISC.y), k = Math.min(1, (DISC.r - P.justify.dist - P.justify.r - 20) / (d || 1));
      const x = DISC.x + (c.x - DISC.x) * k, y = DISC.y + (c.y - DISC.y) * k; // les quatre cases tiennent dans le cadran
      g.fight.hours = { set: 1, left: time, total: time, boxes: [0, 1, 2, 3].map(i => { const a = spread(4, i, start); return { x: x + Math.cos(a) * P.justify.dist, y: y + Math.sin(a) * P.justify.dist }; }), who: new Map(up.map(p => [p.id, (g.random() * 4) | 0])) };
    },
    // Lundi, mardi, mercredi : trois fois le même jour, un seul est le vrai.
    loop(g, z, p) {
      const k = P.loop.copies + 1, start = g.random() * TAU, real = (g.random() * k) | 0; ring(g, z, 110, 7);
      for (let i = 0; i < k; i++) { const at = near(g, p, P.loop.ring, spread(k, i, start)), o = i === real ? z : g.add(COPY, at); if (o) { o.x = at.x; o.y = at.y; o.ready = g.time + P.loop.hide; o.s = 2 + i; } }
      g.fight.holo = P.loop.last;
    },
  },
  acts(g, f, z, dt) {
    // Un palier de vie : il interrompt tout et remonte le temps.
    if (f.done < P.phases.length && z.hp <= z.max * P.phases[f.done] + 0.5 && !f.rewind) { begin(g, f, z); return true; }
    if (f.jump) { if ((f.jump.left -= dt) <= 0) { Object.assign(z, { x: f.jump.to.x, y: f.jump.to.y, next: 0.7 }); f.jump = null; ring(g, z, 100, 7); } return true; }
    if (f.stop || f.rewind || f.quarts || f.half) return true; // il se concentre
    return busy(f) ? false : undefined; // il marche, sans rien lancer d'autre
  },
  // Plus l'équipe tape vite, plus la cape amortit. Il ne saute jamais une phase, et ne craint rien tant qu'il remonte le temps.
  soak(f, loss, g, z) {
    if (f.rewind) return 0;
    f.flow += loss; loss /= 1 + f.flow / P.shield.span / f.pace;
    return f.done < P.phases.length ? clamp(loss, 0, Math.max(0, z.hp - z.max * P.phases[f.done])) : loss;
  },
  step(g, f, b, alive, dt) {
    f.flow *= Math.exp(-dt / P.shield.span);
    if ((f.guard -= dt) <= 0) { f.guard = 28; for (const p of g.players.values()) p.guard = 0; } // EPI au maximum : un coup annulé à chaque tour, comme à chaque vague ailleurs
    if (f.flash && (f.flash.left -= dt) <= 0) f.flash = null;
    travel(g, f, alive, dt); turn(g, f, alive, dt); chime(g, f, dt); clockIn(g, f, alive, dt); urgent(g, f, alive, dt); halt(g, f, b, alive, dt); timesheet(g, f, alive, dt);
    if (f.rewind) back(g, f, b, dt);
    f.queue = f.queue.filter(q => { if ((q.wait -= dt) > 0) return true; const z = g.add(q.type, near(g, q.at, 18, g.random() * TAU)); if (z) z.stun = 0; return false; });
  },
  close(g, f) { f.gates = []; f.queue = []; },
  tip: f => f.rewind ? TIP.rewind : f.quarts ? TIP.quarts : f.half ? TIP.half : f.stop ? f.stop.warn > 0 ? TIP.stop : TIP.stopped : f.sweep ? f.sweep.turning > 0 ? TIP.reverse : TIP.hands : f.towers ? TIP.towers : f.bombs ? TIP.bomb : f.hours ? TIP.hours : f.holo > 0 ? TIP.loop : f.rifts.length ? TIP.rift : 0,
  left: f => (f.rewind ?? f.quarts ?? f.half ?? f.towers ?? f.bombs ?? f.hours)?.left ?? (f.stop ? f.stop.warn > 0 ? f.stop.warn : f.stop.left : 0),
  mood: f => f.stop ? 18 : f.rewind ? 19 : f.jump ? 8 : f.quarts || f.half ? 18 : 0,
  things: (g, f) => [...f.rifts, ...f.quarts?.slices ?? [], ...f.half?.slices ?? [], ...f.flash?.list ?? [], f.hands, ...f.gates, ...f.towers?.list ?? [], ...f.stop?.tiles ?? [], ...f.bombs?.list ?? []],
  duty: f => f.bombs ? [DUTY.bomb, f.bombs.list.map(q => [q.on.id, Math.ceil(f.bombs.left * 10)])] : 0,
  // Les grands pouvoirs, annoncés à l'avance sous sa barre de vie.
  big: { quarts: SOON.quarts, half: SOON.half, hands: SOON.hands, towers: SOON.towers, bomb: SOON.bomb, stop: SOON.stop, justify: SOON.justify, loop: SOON.loop },
};

// Les portails s'ouvrent puis se ferment. Celui qui passe par une entrée ressort par l'autre bout.
function travel(g, f, alive, dt) {
  f.gates = f.gates.filter(q => { q.age += dt; q.k = clamp(Math.min(q.age / P.portal.open, (q.life - q.age) / 0.25), 0, 1); return q.age < q.life; });
  for (const p of alive) {
    if (!p.alive || p.held > g.time || p.warp > g.time) continue;
    const q = f.gates.find(o => o.pair && o.k >= 1 && gap(o, p) < 36); if (!q) continue;
    p.x = q.pair.x; p.y = q.pair.y; p.warp = g.time + P.portal.rest; p.safe = Math.max(p.safe, g.time + 0.5); p.vx = p.vy = 0; say(g, 'tp', p); for (const o of [q, q.pair]) ring(g, o, 60, 7);
  }
}
// Les parts rouges de la vague en cours.
function cut(g, s) { const w = TAU / P.quarts.n; s.slices = Array.from({ length: P.quarts.n / 2 }, (_, i) => slice(g, s.start + (i * 2 + s.wave % 2) * w, w / 2)); }
function chime(g, f, dt) {
  const s = f.quarts, h = f.half;
  if (s) {
    s.left -= dt; for (const q of s.slices) q.k = clamp(1 - s.left / s.total, 0, 1);
    if (s.left <= 0) { burst(g, f, s.slices, P.quarts.loss); if (++s.wave >= s.waves) f.quarts = null; else { s.left = s.total = P.quarts.then[f.phase - 1]; cut(g, s); } }
  }
  if (h) { h.left -= dt; h.slices[0].k = clamp(1 - h.left / h.total, 0, 1); if (h.left <= 0) { burst(g, f, h.slices, P.half.loss); f.half = null; } }
}
// Les deux aiguilles du cadran avancent toujours ; pendant le balayage elles blessent. En dernière phase, elles repartent dans l'autre sens à mi-course.
function turn(g, f, alive, dt) {
  const s = f.sweep, q = f.hands, H = P.hands, go = s && s.warn <= 0 && !(s.turning > 0);
  q.k = !s ? 0 : go ? 1 : 0.5; q.c = !s || s.dir > 0 ? 1 : 0; if (!s) { q.a = f.a += H.idle * dt; return; }
  if (s.warn > 0) { s.warn -= dt; return; }
  if (s.turning > 0) { s.turning -= dt; if (s.turning <= 0) s.ramp = s.left; return; }
  if (s.back && s.left < H.time / 2) { s.back = false; s.turning = H.pause; s.dir = -s.dir; return; }
  q.a = f.a += s.dir * (H.turn + H.faster * (f.phase - 1)) * Math.min(1, ((s.ramp ?? H.time) - s.left) / 0.8 + 0.2) * dt;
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
// Pointeuses : à la fin du décompte, chacune doit avoir quelqu'un.
function clockIn(g, f, alive, dt) {
  const s = f.towers; if (!s) return; s.left -= dt;
  for (const q of s.list) { q.c = alive.filter(p => p.alive && gap(p, q) < q.r).length; q.k = clamp(1 - s.left / s.total, 0, 1); }
  if (s.left > 0) return; f.towers = null; const missed = s.list.filter(q => !q.c);
  for (const q of s.list) { ring(g, q, q.c ? 90 : 260, q.c ? 6 : 2); if (q.c) say(g, 'tk', q); else say(g, 'tm', q); }
  if (missed.length) for (const p of alive) if (p.alive) lose(g, p, Math.min(0.6, P.towers.loss * missed.length));
}
// Les dossiers suivent leur porteur, puis explosent là où il se trouve.
function urgent(g, f, alive, dt) {
  const s = f.bombs, B = P.bomb;
  if (s) {
    s.left -= dt; s.list = s.list.filter(q => q.on.alive && g.players.has(q.on.id));
    for (const q of s.list) { q.x = q.on.x; q.y = q.on.y; q.k = clamp(1 - s.left / s.total, 0, 1); }
    if (s.left <= 0 || !s.list.length) {
      f.bombs = null;
      for (const q of s.list) {
        ring(g, q, B.r, 2); for (const p of alive) if (p.alive && gap(p, q) < B.r) lose(g, p, p === q.on ? B.self : B.loss, p === q.on ? '' : 'tx');
        f.rifts.push(Object.assign(thing(g, THING.rift, q, { r: B.rift.r }), { age: 0 })); if (f.rifts.length > B.rift.max) f.rifts.shift();
      }
    }
  }
  f.rifts = f.rifts.filter(q => { q.age += dt; q.k = clamp(Math.min(q.age / B.rift.open, (B.rift.life - q.age) / 1.2), 0, 1); return q.age < B.rift.life; });
  for (const p of alive) if (p.alive && f.rifts.some(q => q.age > B.rift.open && gap(q, p) < q.r * q.k)) g.lose(p, p.maxHp * B.rift.burn * dt);
}
// Arrêt du temps : une fois le décompte fini, ceux qui ne sont pas sur une case verte sont figés, puis frappés.
function halt(g, f, b, alive, dt) {
  const s = f.stop; if (!s) return;
  if (s.warn > 0) {
    s.warn -= dt; for (const q of s.tiles) q.k = Math.max(0, s.warn / s.total); if (s.warn > 0) return;
    ring(g, b, 900, 8);
    for (const p of alive) if (p.alive && !s.tiles.some(q => gap(q, p) < q.r)) { hold(g, p, s.left, HELD.frozen); say(g, 'tg', p); }
  }
  for (const z of g.zombies) if (z !== b && z.type !== BONE && z.type !== COPY) z.stun = z.timed = g.time + 0.12;
  if ((s.left -= dt) > 0) return; f.stop = null;
  for (const p of alive) if (p.alive && p.heldAs === HELD.frozen && p.held > g.time - 0.2) { ring(g, p, 70, 1); lose(g, p, P.stop.loss, 'tx'); }
}
// Une tâche absurde par joueur. Pas de saisie refusée ici : ceux qui n'ont rien justifié perdent un quart de leur vie.
function timesheet(g, f, alive, dt) {
  const h = f.hours; if (!h) return; h.left -= dt; let open = 0;
  for (const p of alive) { const t = h.who.get(p.id); if (!p.alive || !(t >= 0)) continue; if (gap(p, h.boxes[t]) > P.justify.r) open++; else { h.who.set(p.id, -1); say(g, 'ho', p); } }
  if (open && h.left > 0) return;
  for (const p of alive) if (p.alive && h.who.get(p.id) >= 0) lose(g, p, P.justify.loss, 'hu');
  f.hours = null;
}
// Retour en arrière, au centre du cadran : trois sabliers à casser. Il regagne de la vie pour chacun de ceux qui restent.
function begin(g, f, b) {
  const time = P.rewind.time(g.team); f.done++; Object.assign(f, { rewind: { left: time, total: time }, gates: [], quarts: null, half: null, sweep: null, towers: null, bombs: null, stop: null, hours: null, jump: null, holo: 0 });
  for (const z of g.zombies) if (z.type === COPY) z.hp = 0;
  for (const p of g.players.values()) if (p.heldAs === HELD.frozen) p.held = 0;
  Object.assign(b, { x: DISC.x, y: DISC.y, warn: 0, dash: 0 }); say(g, 'tr', b); ring(g, b, 220, 7);
  for (const at of around(g, b, P.rewind.glasses, [250, 420], 330, 40)) { const z = g.add(BONE, at); if (z) Object.assign(z, { ax: at.x, ay: at.y, age: 0, s: 1, hp: z.hp / 42 * P.rewind.hp, max: z.max / 42 * P.rewind.hp }); }
}
function back(g, f, b, dt) {
  const left = g.zombies.filter(z => z.type === BONE && z.hp > 0); f.rewind.left -= dt; if (left.length && f.rewind.left > 0) return;
  f.rewind = null; f.phase = f.done + 1; b.quick = P.quick[f.done]; b.step = 0; b.next = 1; ring(g, b, 220, 7);
  for (let i = 0; i <= g.team; i++) g.donuts.push({ id: g.nextId++, ...near(g, b, 90, spread(g.team + 1, i)), life: 60 }); // l'équipe reprend des forces
  if (!left.length) return daze(g, f, b, P.rewind.daze);
  const gain = Math.min(b.max - b.hp, b.max * P.rewind.heal * left.length); b.hp += gain; g.fx.push(['h', R(b.x), R(b.y), R(gain)]); for (const z of left) z.hp = 0;
}
export const ARENE = { [MASTER]: master };
