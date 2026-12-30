// Ce qui dérape dans le décor : le convoyeur et les racks de l'entrepôt une ou deux fois par partie,
// et des surprises rares, absentes de la plupart des parties. Celles-là ne sont annoncées nulle part, pour étonner même les habitués.
import { PLAYER, WORLD, ZOMBIES, TEMP, GIANT, clamp, moveCircle } from './shared.js';
import { BELT, crates, carry } from './belts.js';
import { MAPS, GAPS, DOCKS, COLD } from './maps.js';
import { grip, warm, heldFast } from './cold.js';
import { slick, QUEEN } from './fights-froid.js';

export const GAG = { copier: 0, coffee: 1, belt: 2, rack: 3, lorry: 4, wrapper: 5, duck: 6 };
// warn : secondes d'avertissement ; last : durée ; on : meuble concerné ; often : une ou deux fois par partie.
export const GAGS = [
  { map: 0, warn: 2, last: 15, on: 'printer', r: 430, grow: 3, text: 'Le photocopieur devient fou !' },
  { map: 0, warn: 3, last: 16, on: 'coffee', r: 160, grow: 0.3, blast: 210, text: 'La machine à café va exploser !' },
  { map: 1, warn: 2, last: 9, often: true, text: "Le convoyeur s'emballe !" },
  { map: 1, warn: 2.6, last: 3, often: true, r: 0, text: "Un rack va basculer ! Sors de l'allée !" },
  { map: 1, warn: 2.5, last: 14, docks: DOCKS.slice(1, 3), r: 0, text: 'Un camion arrive beaucoup trop vite au quai !' },
  { map: 1, warn: 2, last: 16, on: 'wrapper', r: 240, grow: 0.5, text: 'La filmeuse devient folle !' },
  { map: 1, warn: 0, last: 0 },
];
export const LORRY = { half: 66, y: 1330, in: 0.45, out: 1.2 };
export const BIG = 0.3; // le Canard géant, boss rare de l'entrepôt : trois parties sur dix
const CHANCE = 1 / 6, GRIP = 1.1; // GRIP : plus il est petit, plus on glisse
const HEAT = { blast: 0.25, player: 0.1, zombie: 0.25 }; // part de la vie : explosion, puis chaque seconde dans la flaque
const FALL = { player: 0.25, zombie: 0.8, stun: 2 };
const FILM = { every: 1.1, held: 2, rest: 5, zombie: 4 };

export function planGags(random) {
  const list = [];
  for (const [kind, t] of GAGS.entries()) {
    if (t.often) { const at = 45 + random() * 120; list.push({ kind, at }); if (random() < 0.6) list.push({ kind, at: at + 130 + random() * 160 }); }
    else if (random() < (kind === GAG.duck ? BIG : CHANCE)) list.push({ kind, at: kind === GAG.duck ? 100 + random() * 200 : 80 + random() * 320 });
  }
  return list.sort((a, b) => a.at - b.at);
}

const inside = (q, o) => q?.on && Math.hypot(o.x - q.x, o.y - q.y) < q.r;
export const slips = (g, o) => g.gag?.kind === GAG.copier && !!inside(g.gag, o);
export const wrapped = (g, p) => p.wrap > g.time;

// Vitesse d'un joueur : sur les feuilles, on garde son élan au lieu de s'arrêter ou de tourner net. Dans le film, on ne bouge plus.
export function glide(g, p, vx, vy, dt) {
  if (wrapped(g, p) || p.held > g.time) vx = vy = 0;
  if (g.map === COLD && heldFast(g, p)) p.vx = p.vy = vx = vy = 0;
  const k = g.map === COLD ? 1 - Math.exp(-(slick(g, p) ? QUEEN.grip : grip(p, warm(g))) * dt) : slips(g, p) ? Math.min(1, GRIP * dt) : 1;
  p.vx = (p.vx ?? 0) + (vx - (p.vx ?? 0)) * k; p.vy = (p.vy ?? 0) + (vy - (p.vy ?? 0)) * k;
  return [p.vx * dt, p.vy * dt];
}

// Le convoyeur tourne toute la partie ; il accélère d'un coup quand il s'emballe.
export function stepBelts(g, alive, dt) {
  if (g.map !== 1) return;
  const b = g.belt, goal = g.gag?.kind === GAG.belt && g.gag.on ? BELT.crazy : BELT.speed;
  b.speed += clamp(goal - b.speed, -500 * dt, 500 * dt); b.off += b.speed * dt;
  const boxes = crates(b.off), held = g.ride?.load; // emporté par le transpalette : le tapis n'y peut rien
  for (const p of alive) if (p.alive && !held?.has(p)) carry(p, PLAYER.r, b.speed, boxes, dt, p.deep ? [] : g.obstacles);
  for (const z of g.zombies) if (z.hp > 0 && !ZOMBIES[z.type].boss && !held?.has(z)) carry(z, ZOMBIES[z.type].r, b.speed, boxes, dt, g.obstacles);
}

function begin(g, alive, kind) {
  const t = GAGS[kind], q = { kind, x: 0, y: 0, r: 0, on: false, left: t.warn, was: [] };
  if (kind === GAG.duck) return void g.spawnGiant(alive);
  if (kind === GAG.rack) {
    const open = GAPS.map((_, i) => i).filter(i => !g.fallen.some(f => f[0] === i)), near = open.filter(i => { const f = GAPS[i]; return alive.some(p => Math.hypot(p.x - f.x - f.w / 2, p.y - f.y - f.h / 2) < 480); }), list = near.length ? near : open;
    if (!list.length) return;
    const i = list[(g.random() * list.length) | 0], f = GAPS[i]; Object.assign(q, { x: f.x + f.w / 2, y: f.y + f.h / 2, was: [i, g.random() < 0.5 ? 0 : 1] });
  }
  if (t.docks) { q.x = t.docks[(g.random() * t.docks.length) | 0]; q.y = WORLD.h; }
  if (t.on) {
    let spots = MAPS[g.map].obstacles.filter(f => f.kind === t.on);
    const close = spots.filter(f => alive.some(p => Math.hypot(p.x - f.x - f.w / 2, p.y - f.y - f.h / 2) < 420)); if (close.length) spots = close;
    const f = spots[(g.random() * spots.length) | 0]; q.x = f.x + f.w / 2; q.y = f.y + f.h / 2; q.box = f;
  }
  return q;
}

// Le Cariste fou accroche un rack : même chute que d'habitude, s'il n'y a pas déjà une surprise en cours.
export function openRack(g) {
  if (g.gag) return false;
  g.gag = begin(g, [...g.players.values()].filter(p => p.alive), GAG.rack) ?? null;
  return !!g.gag;
}

const START = {
  [GAG.coffee](g, q, t, alive, zombies) {
    g.rings.push([q.x, q.y, t.blast, 3]);
    for (const p of alive) if (Math.hypot(p.x - q.x, p.y - q.y) < t.blast) bump(g, p, HEAT.blast);
    for (const z of zombies) if (Math.hypot(z.x - q.x, z.y - q.y) < t.blast) harm(g, z, 0.6);
  },
  // Le rack bascule et barre l'allée jusqu'à la fin de la partie. Ce qui s'y trouve est chassé par le bout le plus proche : personne ne reste dessous.
  [GAG.rack](g, q, t, alive, zombies) {
    const f = GAPS[q.was[0]], out = (o, r) => {
      if (o.x + r <= f.x || o.x - r >= f.x + f.w || o.y < f.y - 20 || o.y > f.y + f.h + 20) return false;
      o.x = o.x < q.x ? f.x - r - 1 : f.x + f.w + r + 1; o.y = clamp(o.y, f.y + Math.min(r, f.h / 2), f.y + f.h - Math.min(r, f.h / 2)); return true;
    };
    g.block(q.was);
    for (const p of g.players.values()) if (out(p, PLAYER.r) && p.alive) bump(g, p, FALL.player);
    for (const z of g.zombies) if (out(z, ZOMBIES[z.type].r) && zombies.includes(z)) { z.stun = Math.max(z.stun ?? 0, g.time + FALL.stun); harm(g, z, FALL.zombie); }
    for (const o of [...g.gems, ...g.donuts]) out(o, 14);
  },
  [GAG.lorry](g, q) { q.toCome = 6 + 3 * g.team; q.next = 0.9; q.hit = new Set(); },
  [GAG.wrapper](g, q) { q.next = 0.4; },
};
const STEP = {
  [GAG.copier](g, q, t, alive, zombies, dt) {
    for (const z of zombies) { // les zombies patinent aussi
      if (!inside(q, z)) { z.ice = null; continue; }
      const i = z.ice ??= { x: z.x, y: z.y, vx: 0, vy: 0 }, k = Math.min(1, GRIP * dt), r = ZOMBIES[z.type].r;
      if (Math.hypot(z.x - i.x, z.y - i.y) > PLAYER.r * 4) { z.ice = null; continue; } // déplacé d'un coup : on repart de là
      i.vx += ((z.x - i.x) / dt - i.vx) * k; i.vy += ((z.y - i.y) / dt - i.vy) * k;
      z.x = i.x; z.y = i.y; g.move(z, i.vx * dt, i.vy * dt, r); i.x = z.x; i.y = z.y;
    }
  },
  [GAG.coffee](g, q, t, alive, zombies, dt) {
    for (const p of alive) if (p.alive && inside(q, p)) g.lose(p, p.maxHp * HEAT.player * dt);
    for (const z of zombies) if (inside(q, z)) harm(g, z, HEAT.zombie * dt);
  },
  // Le camion défonce le quai, chasse tout ce qu'il touche, puis lâche ses passagers par l'arrière.
  [GAG.lorry](g, q, t, alive, zombies, dt) {
    const done = t.last - q.left, box = lorryBox(q.x, q.y = lorryAt(q.left)), ram = done < LORRY.in + 0.1;
    const push = (o, r) => { if (o.x + r <= box.x || o.x - r >= box.x + box.w || o.y + r <= box.y) return false; if (ram && Math.abs(o.x - q.x) < LORRY.half) { o.y = box.y - r; moveCircle(o, 0, 0, r, []); } else moveCircle(o, 0, 0, r, [box]); return ram; };
    for (const p of alive) if (p.alive && push(p, PLAYER.r) && !q.hit.has(p)) { q.hit.add(p); bump(g, p, 0.25); }
    for (const z of zombies) if (push(z, ZOMBIES[z.type].r) && !q.hit.has(z)) { q.hit.add(z); z.stun = Math.max(z.stun ?? 0, g.time + 1); harm(g, z, 0.6); }
    if (!q.toCome || q.left < LORRY.out + 0.5 || (q.next -= dt) > 0) return;
    q.next = 0.3; q.toCome--; g.add(q.toCome % 3 ? 0 : TEMP, { x: q.x + (g.random() - 0.5) * 60, y: LORRY.y - 26 });
  },
  // Toutes les secondes, la filmeuse emballe quelqu'un. Dans le film on ne bouge plus, mais on ne peut pas être mordu.
  [GAG.wrapper](g, q, t, alive, zombies, dt) {
    if ((q.next -= dt) > 0 || q.left < 0.5) return;
    q.next = FILM.every;
    const free = [...alive.filter(p => p.alive && !(p.wrapRest > g.time)), ...zombies.filter(z => !(z.stun > g.time))].filter(o => inside(q, o)), d = o => Math.hypot(o.x - q.x, o.y - q.y) - (o.up ? 60 : 0); // un joueur l'attire un peu plus
    const o = free.sort((a, b) => d(a) - d(b))[0]; if (!o) return;
    q.was = [Math.round(o.x), Math.round(o.y)];
    if (o.up) { o.wrap = g.time + FILM.held; o.wrapRest = o.wrap + FILM.rest; o.safe = Math.max(o.safe, o.wrap); } else o.filmed = o.stun = g.time + FILM.zombie;
  },
};

export function stepGags(g, alive, dt) {
  const q = g.gag;
  if (!q) {
    while (g.gags.length && GAGS[g.gags[0].kind].map !== g.map) g.gags.shift(); // prévu pour l'autre carte
    if (g.time >= g.gags[0]?.at && !g.event) g.gag = begin(g, alive, g.gags.shift().kind) ?? null;
    return;
  }
  const t = GAGS[q.kind], up = alive.filter(p => p.alive), zombies = g.zombies.filter(z => z.hp > 0 && !ZOMBIES[z.type].boss);
  if (!g.event) g.eventIn = Math.max(g.eventIn, 2); // une seule surprise à la fois
  if ((q.left -= dt) <= 0) {
    if (q.on) { g.gag = null; for (const z of g.zombies) z.ice = null; return; }
    q.on = true; q.left = t.last; START[q.kind]?.(g, q, t, up, zombies);
  }
  if (!q.on) return;
  if (t.r) q.r = t.r * clamp((t.last - q.left) / t.grow, 0.05, 1);
  STEP[q.kind]?.(g, q, t, up, zombies.filter(z => z.hp > 0), dt);
}

// Arrière du camion : il entre d'un coup, puis repart à la fin. Le camion est ensuite un obstacle comme un autre.
export const lorryAt = left => WORLD.h - (WORLD.h - LORRY.y) * Math.min(1, (GAGS[GAG.lorry].last - left) / LORRY.in, left / LORRY.out);
export const lorryBox = (x, y) => ({ x: x - LORRY.half, y, w: LORRY.half * 2, h: WORLD.h - y + 60 });

function bump(g, p, part) { g.lose(p, Math.max(0, Math.min(p.maxHp * part, p.hp - 1))); } // un choc ne tue jamais
function harm(g, z, part) { if (!(z.down > g.time) && (z.hp -= z.max * part) <= 0) g.fall(z); }

export const gagView = q => q && [q.kind, q.x, Math.round(q.y), Math.round(q.r), q.on ? 1 : 0, Math.round(q.left * 100) / 100, ...q.was];
