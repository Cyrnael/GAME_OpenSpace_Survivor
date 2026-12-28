// Ce qui traverse la salle de temps en temps, et emporte tout sur son passage jusqu'au mur d'en face :
// des chaises à roulettes au bureau (on se retrouve assis dessus ; elles filent dans toutes les allées d'un sens, puis de l'autre), un transpalette à l'entrepôt (il pousse).
import { PLAYER, WORLD, ZOMBIES, clamp } from './shared.js';
import { EVENT, running } from './events.js';
import { MAPS, OFFICE } from './maps.js';

export const RIDE = { wait: 0, go: 1, stop: 2, back: 3 };
// half : demi-longueur ; from : départ, au-delà du mur (négatif) ou devant ; hurt : part de la vie perdue par un joueur contre le mur.
export const RIDES = [
  { key: 'chairs', half: 24, from: 30, speed: 470, hold: 1.3, hurt: 0.2 },
  { key: 'truck', half: 62, side: 34, from: -82, speed: 430, hold: 1, hurt: 0.3, back: 0.6 },
];
// Groupes qui passent ensemble. at, side : centre et demi-largeur ; way : 1 dans le sens du passage, -1 en sens inverse ; seats : place de chaque chaise.
const chairs = (at, n, way) => ({ at, side: n * 21 - 3, way, seats: Array.from({ length: n }, (_, i) => at + (i - (n - 1) / 2) * 42) });
const both = (size, list) => list.flatMap(([at, n, way]) => [chairs(at, n, way), chairs(size - at, n, -way)]);
// Dans chaque couloir du tour : quatre chaises, un espace où s'abriter, trois chaises en sens inverse. Puis les allées entre les bureaux.
const RACE = { x: both(WORLD.h, [[85, 4, 1], [316, 3, -1], [535, 3, 1]]), y: both(WORLD.w, [[90, 4, 1], [321, 3, -1], [612.5, 2, 1], [767.5, 2, -1]]) };
export const groups = (map, axis, at) => map === OFFICE ? RACE[axis] : [{ at, side: RIDES[map].side, way: 1 }];
export const spotOf = (group, axis, u) => group.way > 0 ? u : (axis === 'x' ? WORLD.w : WORLD.h) - u;
const WARN = 2.2, GAP = PLAYER.r * 2, ZOMBIE = { hurt: 0.6, stun: 1.2 };

// Au bureau, deux courses par partie, et une troisième une fois sur deux. À l'entrepôt, un passage, et un second un peu plus d'une fois sur deux.
export function planRides(random, map) {
  if (map === OFFICE) { const list = [50 + random() * 60, 190 + random() * 80]; return random() < 0.5 ? [...list, 350 + random() * 90] : list; }
  const first = 60 + random() * 120;
  return random() < 0.6 ? [first, first + 150 + random() * 150] : [first];
}
const long = lane => lane.axis === 'x' ? WORLD.w : WORLD.h;
const other = lane => lane.axis === 'x' ? 'y' : 'x';
export const starting = (map, lane, dir) => dir > 0 ? RIDES[map].from : long(lane) - RIDES[map].from;

// Une allée au hasard, plus souvent là où se trouve un joueur.
function pick(g, alive, lanes) {
  const side = RIDES[g.map].side, clear = lanes.filter(l => !g.fallen.length || g.obstacles.every(f => l.axis === 'x' ? l.at + side <= f.y || l.at - side >= f.y + f.h : l.at + side <= f.x || l.at - side >= f.x + f.w)); // un rack tombé barre parfois le passage
  const busy = clear.filter(l => alive.some(p => Math.abs(p[other(l)] - l.at) < 260)), list = busy.length && g.random() < 0.75 ? busy : clear;
  return list[(g.random() * list.length) | 0];
}

function depart(g, lane) {
  const dir = g.random() < 0.5 ? 1 : -1;
  return { lane, dir, state: RIDE.wait, left: WARN, u: starting(g.map, lane, dir), load: new Map() };
}

export function stepTraffic(g, alive, dt) {
  const t = g.ride, kind = RIDES[g.map];
  if (!t) {
    if (!RIDES[g.map]) return; // rien ne traverse la chambre froide
    if (!(g.time >= g.rides[0]) || running(g, EVENT.drill)) return;
    g.rides.shift();
    g.ride = depart(g, g.map === OFFICE ? { axis: g.random() < 0.5 ? 'x' : 'y', at: 0 } : pick(g, alive, MAPS[g.map].lanes));
    if (g.map === OFFICE) g.ride.next = true;
    return;
  }
  const { half } = kind, { lane, dir } = t, size = long(lane), end = dir > 0 ? size - GAP - half : GAP + half;
  if (t.state === RIDE.wait) { if ((t.left -= dt) <= 0) t.state = RIDE.go; return; }
  if (t.state === RIDE.stop) { if ((t.left -= dt) <= 0) { if (kind.back) t.state = RIDE.back; else g.ride = t.next ? depart(g, { axis: other(lane), at: 0 }) : null; } return; } // les chaises repartent dans l'autre sens de la salle
  if (t.state === RIDE.back) {
    t.u -= dir * kind.speed * kind.back * dt;
    if ((t.u - starting(g.map, lane, dir)) * dir <= 0) g.ride = null;
    return;
  }
  const from = t.u; t.u += dir * kind.speed * dt;
  const arrived = (t.u - end) * dir >= 0; if (arrived) t.u = end;
  const along = lane.axis, across = other(lane), wide = across === 'x' ? WORLD.w : WORLD.h;
  const list = groups(g.map, along, lane.at), step = Math.abs(t.u - from);
  const shove = (o, r) => {
    const held = t.load.get(o);
    if (held && held.seat !== null) { o[along] = spotOf(held.group, along, t.u); o[across] = held.seat; return; } // déjà assis : on ne descend plus avant le mur
    t.load.delete(o);
    for (const group of list) {
      const { at, side, seats } = group, to = dir * group.way, u = spotOf(group, along, t.u);
      const off = o[across] - at, ahead = (o[along] - u) * to, front = half + r; // ahead : devant si positif
      if (Math.abs(off) > side + r * 0.6 || ahead >= front || ahead < -half - step) continue;
      if (seats) {
        const taken = new Set([...t.load.values()].map(h => h.seat)), free = seats.filter(s => !taken.has(s)).sort((a, b) => Math.abs(a - o[across]) - Math.abs(b - o[across]))[0];
        if (free !== undefined) { t.load.set(o, { group, seat: free }); o[along] = u; o[across] = free; return; }
      } else if (ahead < 0) { o[across] = clamp(at + (off < 0 ? -1 : 1) * (side + r), r, wide - r); return; } // touché sur le côté : on est écarté
      o[along] = clamp(u + to * front, r, size - r); t.load.set(o, { group, seat: null }); return;
    }
  };
  for (const o of t.load.keys()) if (o.up ? !o.alive : o.hp <= 0) t.load.delete(o);
  for (const p of alive) if (p.alive) shove(p, PLAYER.r);
  for (const z of g.zombies) if (z.hp > 0 && !ZOMBIES[z.type].boss) shove(z, ZOMBIES[z.type].r);
  if (!arrived) return;
  // Choc contre le mur. Un joueur y perd de la vie, mais jamais la dernière.
  t.state = RIDE.stop; t.left = kind.hold;
  for (const o of t.load.keys()) {
    if (o.up) { if (g.players.has(o.id)) g.lose(o, Math.max(0, Math.min(o.maxHp * kind.hurt, o.hp - 1))); continue; }
    o.stun = Math.max(o.stun ?? 0, g.time + ZOMBIE.stun);
    if (!(o.down > g.time) && (o.hp -= o.max * ZOMBIE.hurt) <= 0) g.fall(o);
  }
}

// 0 : libre de ses mouvements, 1 : poussé, 2 : assis.
export const carried = (g, p) => g.ride?.state !== RIDE.go || !g.ride.load.has(p) ? 0 : g.ride.load.get(p).seat === null ? 1 : 2;
export const rideView = t => t && [t.lane.axis === 'x' ? 0 : 1, t.lane.at, Math.round(t.u * 10) / 10, t.dir, t.state];
