// La salle des serveurs, vue par les yeux de son personnage : on vise et on tire soi-même. Trois dangers :
// les pannes de courant, les câbles électriques au sol et la mise à jour forcée. L'affichage lit les réglages ici.
import { PLAYER, ZOMBIES, clamp } from './shared.js';
import { SERVERS, CABLES } from './maps.js';
import { HELD } from './fight-kit.js';
import { UPGRADES, UP } from './upgrades.js';
import { HOP, newHop } from './hop.js';

// first et rest : attente de base, et part de hasard ; warn : la lumière vacille avant de s'éteindre.
export const OUTAGE = { first: [32, 14], rest: [38, 20], warn: 2, last: 15 };
// Un câble dort, crépite (warn), puis électrocute (live) tout ce qui le touche. hurt et zombie : part de la vie perdue.
export const CABLE = { half: 17, idle: [5, 8], warn: 1.4, live: 2.6, hurt: 0.12, held: 0.45, safe: 1.6, zombie: 0.55, stun: 1.4 };
export const WIRE = { idle: 0, warn: 1, live: 2 };
export const PATCH = { first: [55, 15], rest: [42, 20], last: 7 };
// Visée : demi-angle dans lequel la puce et la douchette accrochent un zombie autour du viseur.
export const AIM = { lock: 0.16, keep: 0.24 };

const pick = (g, [base, more]) => base + g.random() * more;
export const openServers = g => g.map !== SERVERS ? null : { out: null, nextOut: pick(g, OUTAGE.first), patch: 0, nextPatch: pick(g, PATCH.first), blows: new Map(), tool: 'gun', from: null, wires: CABLES.map(() => ({ state: WIRE.idle, left: pick(g, CABLE.idle) })) };
// On ne voit que devant soi. view : demi-angle bien vu. Hors de vue, un zombie proche (near) ralentit (creep), mord moins fort (bite)
// et attend son tour. wind : il lève les bras avant de frapper, le temps de reculer ; turn et rear : attente entre deux coups, de face et de dos.
export const FACING = { view: 0.95, near: 340, creep: 0.8, bite: 0.6, wind: 0.26, turn: 0.15, rear: 0.6, miss: 44, crowd: 1, front: 420 };
// Ce que fait chaque arme au zombie touché. look : allure du choc (voir public/impacts.js) ; push : recul ; reel : temps à chanceler, en secondes.
export const BLOW = { tag: 0, cut: 1, heavy: 2, shock: 3, burn: 4, slap: 5, blast: 6, ink: 7, wrap: 8 };
const blow = (look, push = 0, reel = 0) => ({ look, push, reel });
export const BLOWS = {
  shotcable: blow(BLOW.heavy, 30, 0.45), fibre: blow(BLOW.shock, 12, 0.4), usb: blow(BLOW.blast, 24, 0.5), ups: blow(BLOW.shock, 0, 0.3), airduster: blow(BLOW.wrap), firewall: blow(BLOW.burn, 0, 0.1), disk: blow(BLOW.cut, 14, 0.3), ping: blow(BLOW.shock, 6, 0.25), antivirus: blow(BLOW.tag, 5, 0.15), rackfan: blow(BLOW.wrap),
  gun: blow(BLOW.tag, 7, 0.17), printer: blow(BLOW.tag, 5, 0.12), note: blow(BLOW.cut, 9, 0.25), roll: blow(BLOW.heavy, 18, 0.45), stamp: blow(BLOW.heavy, 0, 0.45), jack: blow(BLOW.heavy, 0, 0.3), gold: blow(BLOW.heavy, 0, 0.5),
  chip: blow(BLOW.shock, 0, 0.32), gate: blow(BLOW.shock), wire: blow(BLOW.shock), qr: blow(BLOW.shock, 0, 0.3), scanner: blow(BLOW.burn, 0, 0.06), pda: blow(BLOW.slap, 11, 0.24), blast: blow(BLOW.blast, 24, 0.5), parcel: blow(BLOW.blast, 24, 0.5), drone: blow(BLOW.blast, 18, 0.4), ink: blow(BLOW.ink), film: blow(BLOW.wrap), key: blow(BLOW.shock, 0, 0.3),
};
const SHOWN = 40; // chocs envoyés aux navigateurs, au plus, à chaque image

export const newAim = () => ({ load: [], next: 0, fire: false, patch: -1, hits: 0, hurts: 0, from: 0, zap: 0, hop: newHop(), leap: -1 }); // hop : saut en cours ; leap : nombre d'appuis sur la touche

// Une baie ou un climatiseur arrête les tirs et la vue ; par-dessus un pupitre ou une batterie, on tire.
export const tall = f => f.kind === 'server' || f.kind === 'clim';
export const blocked = (x, y, obstacles, m = 0) => obstacles.some(f => tall(f) && x > f.x - m && x < f.x + f.w + m && y > f.y - m && y < f.y + f.h + m);
// Longueur libre d'un tir dans une direction, avant la première baie ou le mur.
export function reach(o, a, max, obstacles) {
  const c = Math.cos(a), s = Math.sin(a); let best = max;
  for (const f of obstacles) {
    if (!tall(f)) continue;
    let from = 0, to = best;
    for (const [p, d, lo, hi] of [[o.x, c, f.x, f.x + f.w], [o.y, s, f.y, f.y + f.h]]) {
      if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) to = -1; continue; }
      const u = (lo - p) / d, v = (hi - p) / d; from = Math.max(from, Math.min(u, v)); to = Math.min(to, Math.max(u, v));
    }
    if (from <= to) best = Math.min(best, from);
  }
  return best;
}
export const sees = (a, b, obstacles) => { const d = Math.hypot(b.x - a.x, b.y - a.y); return d < 1 || reach(a, Math.atan2(b.y - a.y, b.x - a.x), d, obstacles) >= d - 0.01; };
export const off = (o, z, a) => { const d = Math.atan2(z.y - o.y, z.x - o.x) - a; return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); };
// Zombie sous le viseur : le plus proche du centre, à portée et sans baie entre les deux.
export function sighted(g, p, list, range, cone = AIM.lock) {
  let best = null, bd = Infinity;
  for (const z of list) {
    const d = Math.hypot(z.x - p.x, z.y - p.y); if (z.hp <= 0 || z.hack || d > range) continue;
    const m = Math.max(0, off(p, z, p.aim) - Math.atan2(ZOMBIES[z.type].r, d)); if (m > cone) continue;
    const k = m * 900 + d; if (k < bd && sees(p, z, g.obstacles)) { bd = k; best = z; }
  }
  return best;
}
export const holds = (g, p, z, range) => p.view.fire && Math.hypot(z.x - p.x, z.y - p.y) <= range && off(p, z, p.aim) < AIM.keep + Math.atan2(ZOMBIES[z.type].r, Math.hypot(z.x - p.x, z.y - p.y)) && sees(p, z, g.obstacles);

// Une arme en pleine mise à jour ne répond plus.
export const updating = (g, p, key) => g.srv?.patch > 0 && p.view.patch === UP[key];
export const outage = g => !!g.srv?.out && g.srv.out.warn <= 0 || !!g.srv && !!g.fight?.dark; // dark : un boss a coupé le courant

// Un zombie touché recule et chancelle. Le navigateur reçoit le choc : quelle arme, dans quel sens, combien, et si c'est le dernier.
export function struck(g, z, p, dmg, last) {
  const s = g.srv, b = BLOWS[s.tool] ?? BLOWS.gun, t = ZOMBIES[z.type], o = s.from ?? p ?? z, a = typeof o === 'number' ? o : o === z ? 0 : Math.atan2(z.y - o.y, z.x - o.x), old = s.blows.get(z.id);
  s.blows.set(z.id, { z, a, tool: BLOWS[s.tool] ? s.tool : 'gun', p: p?.id ?? 0, dmg: dmg + (old?.dmg ?? 0), last });
  if (last || t.boss || !(z.hp > 0)) return;
  if (b.push) g.move(z, Math.cos(a) * b.push * (t.heavy ? 0.3 : 1), Math.sin(a) * b.push * (t.heavy ? 0.3 : 1), t.r);
  if (b.reel) { z.reel = Math.max(z.reel ?? 0, g.time + b.reel * (t.heavy ? 0.5 : 1)); if (b.reel > 0.35) z.wind = 0; } // un gros choc coupe son geste
}
export const behind = (p, z) => off(p, z, p.aim) > FACING.view;
// Allure d'un zombie qui approche de p : il chancelle, ou se glisse dans son dos.
export const pace = (g, z, p, gap) => !g.srv ? 1 : z.reel > g.time ? 0.45 : z.wind > 0 ? 0.35 : gap < FACING.near && behind(p, z) ? FACING.creep : 1;
// Il arme son coup, puis frappe si p est encore là. Renvoie la part des dégâts, ou 0.
export function strike(g, z, p, gap, reach) {
  if (z.wind > 0) {
    if (g.time < z.wind) return 0; z.wind = 0; z.cool = 0.9;
    return gap < reach + FACING.miss ? behind(p, z) ? FACING.bite : 1 : 0;
  }
  if (gap >= reach || z.cool > 0 || z.reel > g.time || p.view.next > g.time) return 0;
  z.wind = g.time + FACING.wind; p.view.next = g.time + (behind(p, z) ? FACING.rear : FACING.turn); return 0;
}

// Distance d'un personnage au câble.
export function toCable(o, c) {
  const dx = c.x2 - c.x1, dy = c.y2 - c.y1, t = clamp(((o.x - c.x1) * dx + (o.y - c.y1) * dy) / (dx * dx + dy * dy), 0, 1);
  return Math.hypot(o.x - c.x1 - dx * t, o.y - c.y1 - dy * t);
}

export function stepServers(g, alive, dt) {
  const s = g.srv; if (!s) return;
  power(g, s, dt); wires(g, s, alive, dt); update(g, s, alive, dt);
  if (!g.event && (s.out || s.patch > 0)) g.eventIn = Math.max(g.eventIn, 3); // une seule consigne à la fois
}

function power(g, s, dt) {
  const q = s.out;
  if (!q) { if ((s.nextOut -= dt) <= 0 && !g.event && !g.boss && !(g.bossDue >= 0) && !(s.patch > 0)) s.out = { warn: OUTAGE.warn, left: OUTAGE.last }; return; }
  if (q.warn > 0) { q.warn -= dt; return; }
  if ((q.left -= dt) <= 0) { s.out = null; s.nextOut = pick(g, OUTAGE.rest); for (const w of s.wires) { w.state = WIRE.idle; w.left = pick(g, CABLE.idle); } }
}

// Sans courant, les câbles sont inoffensifs.
function wires(g, s, alive, dt) {
  const dead = outage(g);
  for (const [i, w] of s.wires.entries()) {
    if (dead) { w.state = WIRE.idle; continue; }
    if ((w.left -= dt) <= 0) { w.state = (w.state + 1) % 3; w.left = w.state === WIRE.warn ? CABLE.warn : w.state === WIRE.live ? CABLE.live : pick(g, CABLE.idle); }
    if (w.state !== WIRE.live) continue;
    const c = CABLES[i];
    for (const p of alive) if (p.alive && !(p.view.zap > g.time) && p.safe <= g.time && p.view.hop.h < HOP.cable && toCable(p, c) < CABLE.half + PLAYER.r * 0.5) {
      p.view.zap = g.time + CABLE.safe; p.held = g.time + CABLE.held; p.heldAs = HELD.shock;
      g.lose(p, Math.max(0, Math.min(p.maxHp * CABLE.hurt, p.hp - 1))); g.fx.push(['sz', Math.round(p.x), Math.round(p.y)]); // un câble ne tue jamais
    }
    for (const z of g.zombies) if (z.hp > 0 && !(z.zapAt > g.time) && !ZOMBIES[z.type].boss && toCable(z, c) < CABLE.half + ZOMBIES[z.type].r * 0.5) {
      z.zapAt = g.time + 1.5; if (z.down > g.time) continue;
      z.stun = Math.max(z.stun ?? 0, g.time + CABLE.stun); g.fx.push(['sz', Math.round(z.x), Math.round(z.y)]);
      s.tool = 'wire'; struck(g, z, null, z.max * CABLE.zombie, z.hp <= z.max * CABLE.zombie); if ((z.hp -= z.max * CABLE.zombie) <= 0) g.fall(z);
    }
  }
}

// Une arme de chacun redémarre, jamais la seule qu'il possède.
function update(g, s, alive, dt) {
  if (s.patch > 0) { if ((s.patch -= dt) <= 0) for (const p of g.players.values()) p.view.patch = -1; return; }
  if ((s.nextPatch -= dt) > 0 || s.out || g.event) return;
  s.nextPatch = pick(g, PATCH.rest); s.patch = PATCH.last;
  for (const p of alive) {
    const own = UPGRADES.map((_, i) => i).filter(i => UPGRADES[i].weapon && p.up[i]);
    p.view.patch = own.length > 1 ? own[(g.random() * own.length) | 0] : -1; p.beams = [];
  }
}

const r = Math.round;
export const TOOLS = Object.keys(BLOWS);
// [panne : 0 rien, 1 la lumière vacille, 2 noir ; secondes, état de chaque câble, secondes de mise à jour, joueurs : [numéro, arme bloquée, touches, coups reçus, d'où, charge de chaque arme, hauteur des pieds en cm, 1 en l'air]], chocs : [zombie, x, y, sens, arme, joueur, dégâts, 1 s'il tombe, type, numéro]
export const serversView = g => {
  const s = g.srv; if (!s) return undefined;
  const blows = [...s.blows.values()].sort((a, b) => b.last - a.last).slice(0, SHOWN).map(b => [b.z.id, r(b.z.x), r(b.z.y), r(b.a * 100) / 100, TOOLS.indexOf(b.tool), b.p, Math.max(1, r(b.dmg)), b.last ? 1 : 0, b.z.type, b.z.s ?? 0]); s.blows.clear();
  return [outage(g) ? 2 : s.out ? 1 : 0, s.out ? Math.ceil(s.out.left) : 0, s.wires.map(w => w.state), Math.max(0, Math.ceil(s.patch)), [...g.players.values()].map(p => [p.id, p.view.patch, p.view.hits, p.view.hurts, r(p.view.from * 100) / 100, p.view.load, r(p.view.hop.h * 100), p.view.hop.on ? 0 : 1]), blows];
};
