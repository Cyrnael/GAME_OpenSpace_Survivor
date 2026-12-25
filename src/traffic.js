// Ce qui traverse la salle de temps en temps, et emporte tout sur son passage jusqu'au mur d'en face :
// une rangée de chaises à roulettes au bureau (on se retrouve assis dessus ; trois chaises, un espace où s'abriter, trois chaises), un transpalette à l'entrepôt (il pousse).
import { PLAYER, WORLD, ZOMBIES, clamp } from './shared.js';
import { EVENT, running } from './events.js';
import { MAPS } from './maps.js';

export const RIDE = { wait: 0, go: 1, stop: 2, back: 3 };
// half, side : demi-longueur et demi-largeur d'un groupe ; rows : centre de chaque groupe, en largeur ; from : départ, au-delà du mur (négatif) ou devant ; hurt : part de la vie perdue par un joueur contre le mur.
export const RIDES = [
  { key: 'chairs', half: 24, side: 60, rows: [-126, 126], from: 30, speed: 470, hold: 1.3, hurt: 0.2, seats: [-168, -126, -84, 84, 126, 168] },
  { key: 'truck', half: 62, side: 34, rows: [0], from: -82, speed: 430, hold: 1, hurt: 0.3, back: 0.6 },
];
export const reach = kind => kind.side + Math.max(...kind.rows); // demi-largeur de tout le passage
const WARN = 2.2, GAP = PLAYER.r * 2, ZOMBIE = { hurt: 0.6, stun: 1.2 };

// Une fois par partie, et une seconde plus tard un peu plus d'une fois sur deux.
export function planRides(random) {
  const first = 60 + random() * 120;
  return random() < 0.6 ? [first, first + 150 + random() * 150] : [first];
}
const long = lane => lane.axis === 'x' ? WORLD.w : WORLD.h;
const other = lane => lane.axis === 'x' ? 'y' : 'x';
export const starting = (map, lane, dir) => dir > 0 ? RIDES[map].from : long(lane) - RIDES[map].from;

// Une allée au hasard, plus souvent là où se trouve un joueur.
function pick(g, alive, lanes) {
  const side = reach(RIDES[g.map]), clear = lanes.filter(l => !g.fallen.length || g.obstacles.every(f => l.axis === 'x' ? l.at + side <= f.y || l.at - side >= f.y + f.h : l.at + side <= f.x || l.at - side >= f.x + f.w)); // un rack tombé barre parfois le passage
  const busy = clear.filter(l => alive.some(p => Math.abs(p[other(l)] - l.at) < 260)), list = busy.length && g.random() < 0.75 ? busy : clear;
  return list[(g.random() * list.length) | 0];
}

export function stepTraffic(g, alive, dt) {
  const t = g.ride, kind = RIDES[g.map];
  if (!t) {
    if (!MAPS[g.map].lanes.length) return; // rien ne traverse la chambre froide
    if (!(g.time >= g.rides[0]) || running(g, EVENT.drill)) return;
    g.rides.shift();
    const lane = pick(g, alive, MAPS[g.map].lanes), dir = g.random() < 0.5 ? 1 : -1;
    g.ride = { lane, dir, state: RIDE.wait, left: WARN, u: starting(g.map, lane, dir), load: new Map() };
    return;
  }
  const { half, side } = kind, { lane, dir } = t, size = long(lane), end = dir > 0 ? size - GAP - half : GAP + half;
  if (t.state === RIDE.wait) { if ((t.left -= dt) <= 0) t.state = RIDE.go; return; }
  if (t.state === RIDE.stop) { if ((t.left -= dt) <= 0) { if (kind.back) t.state = RIDE.back; else g.ride = null; } return; }
  if (t.state === RIDE.back) {
    t.u -= dir * kind.speed * kind.back * dt;
    if ((t.u - starting(g.map, lane, dir)) * dir <= 0) g.ride = null;
    return;
  }
  const from = t.u; t.u += dir * kind.speed * dt;
  const arrived = (t.u - end) * dir >= 0; if (arrived) t.u = end;
  const along = lane.axis, across = other(lane), wide = across === 'x' ? WORLD.w : WORLD.h;
  const shove = (o, r) => {
    const seat = t.load.get(o);
    if (seat !== undefined && seat !== null) { o[along] = t.u; o[across] = lane.at + seat; return; } // déjà assis : on ne descend plus avant le mur
    t.load.delete(o);
    const at = kind.rows.reduce((a, b) => Math.abs(o[across] - lane.at - b) < Math.abs(o[across] - lane.at - a) ? b : a); // le groupe le plus proche
    const off = o[across] - lane.at - at, ahead = (o[along] - t.u) * dir, front = half + r; // ahead : devant si positif
    if (Math.abs(off) > side + r * 0.6 || ahead >= front || ahead < -half - Math.abs(t.u - from)) return;
    if (kind.seats) {
      const taken = new Set(t.load.values()), free = kind.seats.filter(s => Math.abs(s - at) <= side && !taken.has(s)).sort((a, b) => Math.abs(a - at - off) - Math.abs(b - at - off))[0];
      if (free !== undefined) { t.load.set(o, free); o[along] = t.u; o[across] = lane.at + free; return; }
    } else if (ahead < 0) { o[across] = clamp(lane.at + at + (off < 0 ? -1 : 1) * (side + r), r, wide - r); return; } // touché sur le côté : on est écarté
    o[along] = clamp(t.u + dir * front, r, size - r); t.load.set(o, null);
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
export const carried = (g, p) => g.ride?.state !== RIDE.go || !g.ride.load.has(p) ? 0 : g.ride.load.get(p) === null ? 1 : 2;
export const rideView = t => t && [t.lane.axis === 'x' ? 0 : 1, t.lane.at, Math.round(t.u * 10) / 10, t.dir, t.state];
