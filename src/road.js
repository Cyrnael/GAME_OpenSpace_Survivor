// La tournée de livraison : toute l'équipe est sur le plateau d'un camion qui roule vers le haut de la carte. C'est la route qui défile.
// Un joueur conduit (drive.js), les autres défendent quatre parties du camion et les réparent. Ponts, virages et barrages se jouent au volant et depuis le plateau. Le reste du jeu ne connaît que les fonctions exportées ici.
import { PLAYER, WORLD, ZOMBIES, TEMP, BARRIER, moveCircle, clamp } from './shared.js';
import { ROUTE, BED, TRUCK } from './maps.js';
import { JOBS } from './jobs.js';
import { hold, HELD } from './fight-kit.js';
import { openDrive, stepDrive, driveView, LANES, KIT } from './drive.js';

const T = TRUCK, R = Math.round, right = BED.x + BED.w, bottom = BED.y + BED.h, mid = BED.x + BED.w / 2;
export const SCROLL = 620; // vitesse de la route, en points du jeu par seconde
export const CROWD = (n, boss = false) => n === 1 ? boss ? 0.28 : 0.42 : n === 2 ? 0.72 : n < 5 ? 0.92 : 1; // seul, on ne peut pas être partout
export const FRAIL = (n, rare) => n === 1 ? rare ? 0.55 : 0.85 : n === 2 ? 0.9 : 1; // de même, ses boss résistent moins à une toute petite équipe
// Les parties du camion, dans l'ordre, et l'endroit où se tenir pour les réparer.
export const PART = { left: 0, right: 1, rear: 2, engine: 3 };
export const SPOTS = [{ x: BED.x + 36, y: 800 }, { x: right - 36, y: 800 }, { x: mid, y: bottom - 34 }, { x: mid, y: BED.y + 36 }];
export const PARTS = ['Côté gauche', 'Côté droit', 'Arrière', 'Moteur'];
// tough : solidité selon le nombre de joueurs ; fix : secondes pour tout réparer seul ; more : apport de chaque collègue en plus ; shut, start : réparé assez pour refermer, ou redémarrer.
export const REPAIR = { r: 64, tough: n => n === 1 ? 420 : 170 + 70 * n, fix: n => n === 1 ? 2.8 : 4.6, more: 0.6, sav: 1.5, shut: 0.5, start: 0.4 };
// La remorque du dernier boss, quand elle est coincée contre le camion : on peut y sauter. side : −1 à gauche, 1 à droite.
export const DECK = { y: 690, h: 220, w: 170 };
const docked = new Map();
export function withDeck(list, side) {
  if (!side) return list; const x = side > 0 ? right : BED.x - DECK.w; if (docked.get(list)?.side === side) return docked.get(list).solid;
  const solid = [...list, { kind: 'edge', x, y: BED.y, w: DECK.w, h: DECK.y - BED.y }, { kind: 'edge', x, y: DECK.y + DECK.h, w: DECK.w, h: bottom - DECK.y - DECK.h }]; solid.hull = { x: Math.min(x, BED.x), y: BED.y, w: BED.w + DECK.w, h: BED.h };
  docked.set(list, { side, solid }); if (docked.size > 40) docked.delete(docked.keys().next().value); return solid;
}
export const DANGER = { bridge: 1, bend: 2, block: 3 };
export const RISK = {
  first: 12, rest: [13, 9],
  bridge: { warn: 4.6, hurt: 0.22, held: 0.9, engine: 0.14, wide: 125, zombie: 0.7 },
  bend: { warn: 3, last: 3.6, push: 132, hurt: 0.2, held: 1.1, zombie: 0.35 },
  block: { warn: 9.5, from: 60, to: 296, pass: 372, engine: 0.45, ram: 0.35, hurt: 0.1, held: 0.7, gang: n => 3 + n },
};
const JUMPERS = [1, TEMP], CLIMB = 0.4, JUMP = 1.2; // Stagiaires et Intérimaires sautent à bord ; les autres montent là où c'est cassé
const HALT = { every: 2.6 }; // camion arrêté : un renfort toutes les tant de secondes
const OUT = [TRUCK]; // pour ceux qui courent sur la route, le camion entier est un mur

export const openRoad = map => map === ROUTE ? { ...openDrive(), off: 0, speed: 1, stop: false, parts: SPOTS.map(() => ({ hp: 1, open: false })), danger: null, next: RISK.first, bag: [], halt: 0, drag: 0, dock: 0 } : null;
export const onBed = (x, y) => x > BED.x && x < right && y > BED.y && y < bottom;
const inside = (o, m = 24) => ({ x: clamp(o.x, BED.x + m, right - m), y: clamp(o.y, BED.y + m, bottom - m) });
export const laneX = (c, x) => mid + LANES[c] - x; // voie de la route, vue du camion
// Où se trouve le pont (d'après le temps écoulé), et le barrage qui se rapproche.
export const bridgeY = t => BED.y + t * SCROLL;
export const blockY = t => RISK.block.from + (RISK.block.to - RISK.block.from) * clamp(t / RISK.block.warn, 0, 1);

// Déplacement d'un zombie qui court sur la route : autour du camion, jamais au travers.
export const moveOut = (o, dx, dy, r) => moveCircle(o, dx, dy, r, OUT);

// Poussée du virage à cet instant, en points par seconde : l'hôte et l'écran de chacun font le même calcul.
export const pushAt = (arg, t) => t < 0 || t > RISK.bend.last ? 0 : arg * RISK.bend.push * Math.sin(Math.PI * Math.min(1, t / RISK.bend.last * 1.1)) ** 0.6 || 0;
// D'où arrivent les zombies : surtout de derrière, et des bas-côtés.
export function roadEdge(g) {
  if (g.random() < 0.55) return { x: 900 + g.random() * 600, y: WORLD.h - 40 };
  const s = g.random() < 0.5 ? -1 : 1; return { x: mid + s * (560 + g.random() * 120), y: 640 + g.random() * 620 };
}

const dentsOf = (g, z) => ZOMBIES[z.type].dmg * (1 + 0.05 * (g.wave - 1)) * g.rules.harm;
export function damage(g, i, part) {
  const q = g.road.parts[i]; if (q.hp <= 0) return; if (i !== PART.engine) part /= 1 + 0.45 * g.road.ups[KIT.armour]; q.hp = Math.max(0, q.hp - part); if (q.hp > 0) return;
  if (i === PART.engine) g.road.stop = true; else q.open = true;
  g.fx.push(['yk', i]);
}

// Chaque zombie choisit une partie du camion d'après sa place, la rejoint en contournant le camion, puis tape dessus ou monte.
function choose(g, z, r) {
  const k = g.random(), s = z.x < mid - 40 ? PART.left : z.x > mid + 40 ? PART.right : g.random() < 0.5 ? PART.left : PART.right, ok = !g.road.stop;
  z.part = z.y > bottom + 120 ? k < 0.5 ? PART.rear : k < 0.9 || !ok ? s : PART.engine : k < 0.2 && ok ? PART.engine : s;
  z.side = s === PART.left ? -1 : 1; z.cling = 0;
  const u = g.random(); z.hook = z.part === PART.rear ? { x: BED.x + 30 + u * (BED.w - 60), y: bottom + r } : { x: z.side < 0 ? T.x - r : T.x + T.w + r, y: z.part === PART.engine ? T.y + 30 + u * 90 : BED.y + 60 + u * (BED.h - 110) };
}
export function chase(g, z, speed, dt, others) {
  const road = g.road, t = ZOMBIES[z.type], r = t.r; if (!z.hook || z.part === PART.engine && road.stop) choose(g, z, r);
  let { x, y } = z.hook; const around = z.part !== PART.rear && z.y > bottom + r - 2 && (z.x - mid) * z.side < T.w / 2 + r + 2;
  if (around) { x = z.side < 0 ? T.x - r - 26 : T.x + T.w + r + 26; y = Math.min(z.y, bottom + r + 70); }
  const d = Math.hypot(x - z.x, y - z.y), far = Math.hypot(z.hook.x - z.x, z.hook.y - z.y);
  if (!around && d < 9) {
    z.cling += dt; const q = road.parts[z.part], opened = q.open && z.part !== PART.engine;
    if (z.cling > (opened ? CLIMB : JUMP) && (opened || z.part !== PART.engine && JUMPERS.includes(z.type))) return board(g, z, r);
    if (z.cool <= 0 && !opened) { z.cool = 0.8; z.bang = g.time + 0.25; damage(g, z.part, dentsOf(g, z) / REPAIR.tough(g.team)); }
    return;
  }
  const v = Math.max(speed, 70) * (1 + clamp((far - 140) / 260, 0, 1) * 0.9), m = Math.min(d, v * dt); let dx = (x - z.x) / (d || 1) * m, dy = (y - z.y) / (d || 1) * m;
  for (const o of others) { if (o === z || !o.out || o.hp <= 0) continue; const ex = z.x - o.x, ey = z.y - o.y, l = Math.hypot(ex, ey) || 0.01, min = (r + ZOMBIES[o.type].r) * 0.8; if (l < min) { dx += ex / l * (1 - l / min) * 1.3 * v * dt; dy += ey / l * (1 - l / min) * 1.3 * v * dt; } }
  moveOut(z, dx, dy, r);
}
// À l'avant du plateau, les armes visent d'abord le barrage.
export const roadblock = (g, p) => { const z = g.road?.danger?.z; if (z?.hp > 0 && p.y < BED.y + 190) return z; const b = g.boss; return b?.hp > 0 && g.road && b.y < TRUCK.y && p.y < BED.y + 260 ? b : null; };
export function board(g, z, r) { const at = inside(z, r + 3); z.out = false; z.hook = null; z.x = at.x; z.y = at.y; g.move(z, 0, 0, r); z.cool = 0.5; g.fx.push(['yb', R(z.x), R(z.y)]); }

export function stepRoad(g, alive, dt) {
  const s = g.road; if (!s) return;
  stepDrive(g, s, alive, dt); s.off = (s.off + s.speed * SCROLL * dt) % 1e6;
  for (const z of g.zombies) if (z.out && z.stun > g.time && !ZOMBIES[z.type].boss) { moveOut(z, 0, SCROLL * 0.2 * s.speed * dt, ZOMBIES[z.type].r); z.cling = 0; } // immobilisé sur la route : il prend du retard
  for (const o of [...g.gems, ...g.donuts]) if (!onBed(o.x, o.y) && !(s.dock && (o.x - mid) * s.dock < BED.w / 2 + DECK.w && Math.abs(o.y - DECK.y - DECK.h / 2) < DECK.h / 2)) Object.assign(o, inside(o, 30)); // ce qui tombe sur la route rebondit jusqu'au bord du plateau
  repair(g, s, alive, dt);
  if (s.stop) { if ((s.halt -= dt) <= 0) { s.halt = HALT.every; g.toSpawn += 1; } }
  dangers(g, s, alive, dt);
}

function repair(g, s, alive, dt) {
  for (const [i, q] of s.parts.entries()) {
    q.fix = false; if (q.hp >= 1) continue; let n = 0, k = 0;
    for (const p of alive) if (p.alive && p.id !== s.driver && Math.hypot(p.x - SPOTS[i].x, p.y - SPOTS[i].y) < REPAIR.r) k += (n++ ? REPAIR.more : 1) * (JOBS[p.job].key === 'sav' ? REPAIR.sav : 1);
    if (!n) continue; q.fix = true; q.hp = Math.min(1, q.hp + k * dt / REPAIR.fix(g.team));
    if (q.open && q.hp >= REPAIR.shut) { q.open = false; g.fx.push(['yf', i]); }
    if (i === PART.engine && s.stop && q.hp >= REPAIR.start) { s.stop = false; g.fx.push(['yf', i]); }
  }
}

function dangers(g, s, alive, dt) {
  const d = s.danger;
  if (!d) {
    if (g.boss || g.bossDue >= 0 || s.stop || s.fork || s.due > 0 && s.things.length || s.speed < 0.5 || (s.next -= dt) > 0) return;
    if (!s.bag.length) s.bag = Object.values(DANGER).map(k => [g.random(), k]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
    return openDanger(g, s.bag.pop());
  }
  const was = d.t; d.t += d.kind === DANGER.bend ? dt : dt * (d.kind === DANGER.block ? Math.max(0.3, s.speed) : s.speed); if (g.event === null) g.eventIn = Math.max(g.eventIn, 3); // une seule consigne à la fois
  if (STEPS[d.kind](g, s, d, alive, dt, was)) { s.danger = null; s.next = RISK.rest[0] + g.random() * RISK.rest[1]; }
}
const frail = n => n === 1 ? 0.4 : n === 2 ? 0.7 : 1; // barrage moins solide pour une petite équipe
export function openDanger(g, kind) {
  const s = g.road, d = s.danger = { kind, t: 0, arg: 0, hit: new Set() };
  if (kind === DANGER.bridge) { d.t = -RISK.bridge.warn; d.arg = (g.random() * 3) | 0; }
  if (kind === DANGER.bend) { d.t = -RISK.bend.warn; d.arg = g.random() < 0.5 ? -1 : 1; } // sens dans lequel on est poussé
  if (kind === DANGER.block) { d.x = clamp(R(s.x), -300, 300); const z = g.add(BARRIER, { x: mid, y: blockY(0) }); if (!z) { s.danger = null; return; } z.out = true; z.x = mid + d.x - s.x; z.y = blockY(0); z.hp = z.max *= frail(g.team); d.z = z; }
}
const stun = (g, p, part, time) => { if (p.safe > g.time) return; g.lose(p, Math.max(0, Math.min(p.maxHp * part, p.hp - 1))); hold(g, p, time, HELD.stun); g.fx.push(['yo', R(p.x), R(p.y)]); }; // un choc ne tue jamais
const bump = (g, z, part) => { z.hp -= z.max * part; if (z.hp <= 0) g.fall(z); };
export const underArch = (s, c) => Math.abs(s.x - LANES[c]) < RISK.bridge.wide;
const STEPS = {
  // Le pont a trois arches, une seule assez haute. Bien pris, il racle les zombies accrochés ; sinon, tout le monde se cogne.
  [DANGER.bridge](g, s, d, alive, dt, was) {
    const from = bridgeY(was), to = bridgeY(d.t); if (to > bottom + 500) return true;
    if (from < T.y && to >= T.y) { d.bad = !underArch(s, d.arg) && !(s.air > 0); if (d.bad) { damage(g, PART.engine, RISK.bridge.engine); s.speed *= 0.5; g.fx.push(['yc', mid, T.y]); } else g.fx.push(['da', mid, T.y + 60]); }
    const under = o => o.y > from && o.y <= to;
    if (d.bad) { for (const p of alive) if (p.alive && under(p)) stun(g, p, RISK.bridge.hurt, RISK.bridge.held); }
    for (const z of g.zombies) if (z.hp > 0 && !ZOMBIES[z.type].boss && z.type !== BARRIER && under(z) && (d.bad ? !z.out : z.out && Math.abs(z.x - mid) < T.w / 2 + 130)) { z.stun = g.time + 1.6; bump(g, z, RISK.bridge.zombie); }
    return false;
  },
  // Le virage pousse tout le monde vers l'extérieur. Là où la ridelle est cassée, on tombe, et on se rattrape à l'arrière.
  [DANGER.bend](g, s, d, alive, dt) {
    if (d.t < 0) return false; const q = RISK.bend; if (d.t > q.last) return true;
    const push = pushAt(d.arg, d.t), side = d.arg > 0 ? PART.right : PART.left, edge = d.arg > 0 ? right : BED.x;
    for (const p of alive) {
      if (!p.alive) continue; g.move(p, push * dt, 0, PLAYER.r);
      if (s.parts[side].open && Math.abs(p.x - edge) < PLAYER.r + 3 && !d.hit.has(p.id)) { d.hit.add(p.id); stun(g, p, q.hurt, q.held); const at = { x: mid + (g.random() - 0.5) * 160, y: bottom - 50 }; p.x = at.x; p.y = at.y; }
    }
    for (const z of g.zombies) {
      if (z.hp <= 0 || ZOMBIES[z.type].boss) continue; const r = ZOMBIES[z.type].r;
      if (z.out) { z.cling = 0; moveOut(z, push * 1.5 * dt, 0, r); continue; }
      g.move(z, push * 1.1 * dt, 0, r);
      if (Math.abs(z.x - edge) < r + 4 && !d.hit.has(z)) { d.hit.add(z); if (s.parts[side].open) { z.out = true; z.hook = null; z.x = edge + d.arg * (r + 60); } bump(g, z, q.zombie); }
    }
    return false;
  },
  // Le barrage roule devant nous : on le détruit, on le double, ou on l'enfonce avec le pare-buffle et le turbo.
  [DANGER.block](g, s, d, alive) {
    const q = RISK.block, z = d.z; if (z.hp <= 0 || !g.zombies.includes(z)) { g.fx.push(['yw', R(z.x), R(z.y)]); return true; }
    z.x = mid + d.x - s.x; z.y = blockY(d.t); if (d.t < q.warn) return false;
    if (Math.abs(d.x - s.x) > q.pass || s.air > 0) { z.hp = 0; g.fx.push(['dp', R(clamp(z.x, 700, 1700)), 420]); s.gauge = Math.min(1, s.gauge + 0.2); return true; }
    if (s.boost && s.ups[KIT.bumper]) { z.hp = 0; g.fx.push(['yw', R(z.x), R(z.y)]); g.rings.push([R(z.x), R(z.y), 240, 2]); damage(g, PART.engine, 0.12); return true; }
    s.speed *= 0.3; z.hp = 0; g.fx.push(['yc', R(z.x), R(z.y)]); g.rings.push([R(z.x), R(z.y), 240, 2]); damage(g, PART.engine, q.engine);
    for (const p of alive) if (p.alive) stun(g, p, q.hurt, q.held);
    for (let i = 0, n = q.gang(g.team); i < n; i++) { const o = g.add(i % 3 ? TEMP : 0, { x: BED.x + 40 + (i + 0.5) / n * (BED.w - 80), y: BED.y + 24 }); if (o) { o.out = false; o.cool = 0.8; } }
    return true;
  },
};


// [chemin parcouru, allure en %, 1 si arrêté, [vie en %, 1 si ouvert, 1 si on répare] de chaque partie, danger : [nature, centièmes de seconde, couloir ou sens, vie du barrage en %] ou 0]
export const roadView = g => {
  const s = g.road; if (!s) return undefined; const d = s.danger;
  return [R(s.off), R(s.speed * 100), s.stop ? 1 : 0, s.parts.map(q => [Math.ceil(q.hp * 100), q.open ? 1 : 0, q.fix ? 1 : 0]), d ? [d.kind, R(d.t * 100), d.arg, d.z ? Math.ceil(Math.max(0, d.z.hp / d.z.max) * 100) : 0, d.x ?? 0] : 0, s.dock, ...driveView(s)];
};

// Où aller, d'après ce que l'hôte envoie : sert aux flèches et aux joueurs simulés. Même forme que guide.js.
export function roadGuide(rd, at) {
  if (!rd) return null; const [, , , , d] = rd;
  if (d && d[0] === DANGER.bend && d[1] < 250) { const x = d[2] > 0 ? BED.x + 90 : right - 90; return (at.x - x) * d[2] < 30 ? { ok: true } : { x, y: at.y, look: 'danger' }; }
  if (d && d[0] === DANGER.block) return at.y < BED.y + 170 ? { ok: true } : { x: at.x, y: BED.y + 90, look: 'hit' };
  return null;
}
// La partie la plus abîmée qui vaut le déplacement : le moteur d'abord s'il est en panne.
export function worst(rd, low = 60) { let best = -1, v = low; for (const [i, [hp, open]] of (rd?.[3] ?? []).entries()) { const k = hp - (open ? 30 : 0) - (i === PART.engine ? 10 : 0) - (i === PART.engine && rd[2] ? 60 : 0); if (k < v) { v = k; best = i; } } return best; }
