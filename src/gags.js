// Les surprises rares du bureau, absentes de la plupart des parties : le photocopieur fou et la machine à café.
// Elles ne sont annoncées nulle part, pour étonner même les habitués.
import { PLAYER, ZOMBIES, clamp } from './shared.js';
import { MAPS } from './maps.js';

export const GAG = { copier: 0, coffee: 1 };
export const GAGS = [
  { on: 'printer', warn: 2, last: 15, r: 430, grow: 3 },
  { on: 'coffee', warn: 3, last: 16, r: 160, grow: 0.3, blast: 210 },
];
const CHANCE = 1 / 6, GRIP = 1.1; // GRIP : plus il est petit, plus on glisse
const HEAT = { blast: 0.25, player: 0.1, zombie: 0.25 }; // part de la vie : explosion, puis chaque seconde dans la flaque

// Chaque surprise a une chance sur six d'arriver, à un moment quelconque de la partie.
export const planGags = random => GAGS.map((_, kind) => ({ kind, at: random() < CHANCE ? 80 + random() * 340 : Infinity })).filter(q => q.at < Infinity).sort((a, b) => a.at - b.at);
const inside = (q, o) => q?.on && Math.hypot(o.x - q.x, o.y - q.y) < q.r;
export const slips = (g, o) => g.gag?.kind === GAG.copier && !!inside(g.gag, o);

// Vitesse d'un joueur : sur les feuilles, on garde son élan au lieu de s'arrêter ou de tourner net.
export function glide(g, p, vx, vy, dt) {
  const k = slips(g, p) ? Math.min(1, GRIP * dt) : 1;
  p.vx = (p.vx ?? 0) + (vx - (p.vx ?? 0)) * k; p.vy = (p.vy ?? 0) + (vy - (p.vy ?? 0)) * k;
  return [p.vx * dt, p.vy * dt];
}

export function stepGags(g, alive, dt) {
  const q = g.gag;
  if (!q) {
    if (!(g.time >= g.gags[0]?.at) || g.event) return;
    const { kind } = g.gags.shift(), spot = MAPS[g.map].obstacles.find(f => f.kind === GAGS[kind].on);
    if (spot) g.gag = { kind, x: spot.x + spot.w / 2, y: spot.y + spot.h / 2, r: 0, on: false, left: GAGS[kind].warn };
    return;
  }
  const t = GAGS[q.kind], zombies = g.zombies.filter(z => z.hp > 0 && !ZOMBIES[z.type].boss);
  if (!g.event) g.eventIn = Math.max(g.eventIn, 2); // une seule surprise à la fois
  if ((q.left -= dt) <= 0) {
    if (q.on) { g.gag = null; for (const z of g.zombies) z.ice = null; return; }
    q.on = true; q.left = t.last;
    if (q.kind === GAG.coffee) {
      g.rings.push([q.x, q.y, t.blast, 3]);
      for (const p of alive) if (p.alive && Math.hypot(p.x - q.x, p.y - q.y) < t.blast) g.lose(p, Math.max(0, Math.min(p.maxHp * HEAT.blast, p.hp - 1)));
      for (const z of zombies) if (Math.hypot(z.x - q.x, z.y - q.y) < t.blast) scald(g, z, 0.6);
    }
  }
  if (!q.on) return;
  q.r = t.r * clamp((t.last - q.left) / t.grow, 0.05, 1);
  if (q.kind === GAG.coffee) {
    for (const p of alive) if (p.alive && inside(q, p)) g.lose(p, p.maxHp * HEAT.player * dt);
    for (const z of zombies) if (z.hp > 0 && inside(q, z)) scald(g, z, HEAT.zombie * dt);
    return;
  }
  for (const z of zombies) { // les zombies patinent aussi
    if (!inside(q, z)) { z.ice = null; continue; }
    const i = z.ice ??= { x: z.x, y: z.y, vx: 0, vy: 0 }, k = Math.min(1, GRIP * dt), r = ZOMBIES[z.type].r;
    if (Math.hypot(z.x - i.x, z.y - i.y) > PLAYER.r * 4) { z.ice = null; continue; } // déplacé d'un coup : on repart de là
    i.vx += ((z.x - i.x) / dt - i.vx) * k; i.vy += ((z.y - i.y) / dt - i.vy) * k;
    z.x = i.x; z.y = i.y; g.move(z, i.vx * dt, i.vy * dt, r); i.x = z.x; i.y = z.y;
  }
}
function scald(g, z, part) { if (!(z.down > g.time) && (z.hp -= z.max * part) <= 0) g.fall(z); }

export const gagView = q => q && [q.kind, q.x, q.y, Math.round(q.r), q.on ? 1 : 0, Math.round(q.left * 10) / 10];
