// La tour de bureaux, vue de côté : étages, sauts, échelles, ascenseur, planchers qui s'écroulent et fenêtres qui cèdent.
// Ici, y est la hauteur (vers le bas) et tout le monde a des pieds : pieds = y + FOOT. Ce fichier sert au serveur et au navigateur,
// pour que chacun voie son propre personnage bouger sans attendre la réponse de l'hôte.
import { PLAYER, ZOMBIES, clamp } from './shared.js';

export const FOOT = 38; // du centre d'un personnage à ses pieds
export const SIDE = { l: 400, r: 2000 }; // murs de la tour
export const BASE = 1400, GAP = 185; // pieds au rez-de-chaussée, et écart entre deux niveaux
export const LEVELS_UP = 4, COL = 200, COLS = 8, DESK = 58; // DESK : hauteur d'un meuble sur lequel on monte
export const levelY = n => BASE - n * GAP;
export const VIEW = { x: 1200, y: 975, w: 1860, h: 1010 }; // ce que montre la caméra, toujours en entier
const G = 1550, JUMP = 680, FALL = 900, CLIMB = 190;
export const LIFT = { x: 1200, half: 72, h: 128, speed: 170, stay: 14, drain: 100 / 16, more: 100 / 60, refill: 100 / 45, heal: 0.035, harm: 0.25, fix: 9, limit: 40, near: 170, slow: 0.18, fall: 0.35, wait: 12 };
export const CROWD = [0.8, 0.85, 0.9, 0.95, 1]; // nombre de zombies par vague, selon l'équipe
export const CRACK = { warn: 1.7, back: 15, dmg: 16, every: [10, 7], first: 14, max: 4 };
export const GLASS = { warn: 2.2, r: 95, dmg: 9 };
export const EXIT = 16, RIDE = 3; // secondes pour rejoindre l'ascenseur, puis durée du trajet
export const STOREY = 3; // vagues par étage

// Un étage : quatre planchers, du plus bas au plus haut (# plancher fragile, = plancher solide, . vide), des échelles [x, du niveau, au niveau]
// et des meubles [x, niveau, largeur, dessin] sur lesquels on peut monter.
export const STAGES = [
  { key: 'accueil', name: "L'accueil", rows: ['.##==##.', '##.==.##', '###==###', '..#==#..'], ladders: [[700, 0, 1], [1700, 0, 1], [1040, 1, 2], [1360, 1, 2], [500, 2, 3], [1900, 2, 3], [900, 3, 4], [1500, 3, 4]],
    desks: [[930, 0, 190, 'desk'], [1470, 0, 190, 'desk'], [500, 0, 130, 'sofa'], [1900, 0, 130, 'sofa'], [880, 1, 110, 'plant'], [1500, 1, 110, 'plant'], [690, 3, 120, 'sofa'], [1710, 3, 120, 'sofa']] },
  { key: 'cantine', name: 'La cantine', rows: ['##.==.##', '.##==##.', '##.==.##', '.##==##.'], ladders: [[500, 0, 1], [1900, 0, 1], [700, 1, 2], [1700, 1, 2], [1040, 2, 3], [1360, 2, 3], [740, 3, 4], [1660, 3, 4]],
    desks: [[760, 0, 170, 'meal'], [980, 0, 130, 'meal'], [1420, 0, 130, 'meal'], [1640, 0, 170, 'meal'], [580, 1, 120, 'vending'], [1820, 1, 120, 'vending'], [860, 2, 150, 'meal'], [1540, 2, 150, 'meal'], [560, 3, 150, 'counter'], [1840, 3, 150, 'counter']] },
  { key: 'comptabilite', name: 'La comptabilité', rows: ['###==###', '##.==.##', '..#==#..', '##.==.##'], ladders: [[900, 0, 1], [1500, 0, 1], [500, 1, 2], [1900, 1, 2], [1040, 2, 3], [1360, 2, 3], [560, 2, 4], [1840, 2, 4]],
    desks: [[560, 0, 150, 'files'], [1840, 0, 150, 'files'], [720, 1, 170, 'desk'], [1680, 1, 170, 'desk'], [700, 2, 120, 'files'], [1700, 2, 120, 'files'], [900, 3, 150, 'desk'], [1500, 3, 150, 'desk']] },
  { key: 'direction', name: 'La direction', rows: ['.##==##.', '#.#==#.#', '###==###', '.##==##.'], ladders: [[700, 0, 1], [1700, 0, 1], [1040, 1, 2], [1360, 1, 2], [500, 0, 2], [1900, 0, 2], [900, 2, 3], [1500, 2, 3], [740, 3, 4], [1660, 3, 4]],
    desks: [[940, 0, 190, 'board'], [1460, 0, 190, 'board'], [860, 1, 140, 'sofa'], [1540, 1, 140, 'sofa'], [560, 3, 160, 'boss'], [1840, 3, 160, 'boss'], [900, 4, 120, 'plant'], [1500, 4, 120, 'plant']] },
  { key: 'toit', name: 'Le toit', roof: true, rows: ['##.==.##', '..#==#..', '#.#==#.#', '...==...'], ladders: [[560, 0, 1], [1840, 0, 1], [1040, 1, 2], [1360, 1, 2], [470, 1, 3], [1930, 1, 3], [940, 2, 3], [1460, 2, 3], [1080, 3, 4], [1320, 3, 4]],
    desks: [[820, 0, 150, 'clim'], [1580, 0, 150, 'clim'], [1010, 0, 110, 'vent'], [1390, 0, 110, 'vent'], [700, 1, 110, 'vent'], [1700, 1, 110, 'vent']] },
];

// Piles de factures de la Comptable : trois marches, posées sur un niveau.
export const STACK = { from: 100, slots: 16, step: 100, tall: 3, h: 75 };
export const stackId = (slot, level) => STACK.from + level * STACK.slots + slot;
// Tout ce sur quoi on tient debout, une fois les planchers tombés retirés. gone : numéros des plaques tombées (rang * 8 + colonne).
const built = new Map();
export function solidsOf(stage, gone = []) {
  const key = stage + ':' + gone;
  if (built.has(key)) return built.get(key);
  const s = STAGES[stage], pieces = [];
  for (let c = 0; c < COLS; c++) pieces.push({ x1: SIDE.l + c * COL, x2: SIDE.l + (c + 1) * COL, y: BASE, kind: 'ground', id: -1, level: 0 });
  s.rows.forEach((row, r) => { for (let c = 0; c < COLS; c++) if (row[c] !== '.' && !gone.includes(r * 8 + c)) pieces.push({ x1: SIDE.l + c * COL, x2: SIDE.l + (c + 1) * COL, y: levelY(r + 1), kind: 'slab', id: r * 8 + c, level: r + 1 }); });
  for (const [x, n, w, look] of s.desks) {
    const y = levelY(n); if (!pieces.some(p => p.y === y && x >= p.x1 && x <= p.x2)) continue; // tombé avec son plancher
    pieces.push({ x1: x - w / 2, x2: x + w / 2, y: y - DESK, kind: 'desk', look, id: -1, level: n });
  }
  for (const id of gone) if (id >= STACK.from) { const n = (id - STACK.from) / STACK.slots | 0, x = SIDE.l + ((id - STACK.from) % STACK.slots + 0.5) * STACK.step, y = levelY(n); if (pieces.some(p => p.y === y && x >= p.x1 && x <= p.x2)) for (let j = 1; j <= STACK.tall; j++) pieces.push({ x1: x - 66 + j * 4, x2: x + 66 - j * 4, y: y - j * STACK.h, kind: 'desk', look: 'stack', id: -1, level: n }); }
  const out = { stage, pieces, ladders: s.ladders.map(([x, a, b]) => ({ x, y2: levelY(a), y1: levelY(b) })) };
  if (built.size > 400) built.clear();
  built.set(key, out);
  return out;
}
// Plaques qui peuvent tomber : jamais celles qui portent une échelle, pour que chacun puisse toujours remonter.
export const fragile = STAGES.map(s => s.rows.flatMap((row, r) => [...row].map((k, c) => k === '#' && !s.ladders.some(([x, a, b]) => r + 1 >= a && r + 1 <= b && ((x - SIDE.l) / COL | 0) === c) ? r * 8 + c : -1)).filter(i => i >= 0));

// La première surface sous un point (y : hauteur des pieds).
export function under(S, x, y, slack = 6, skip = null) {
  let best = null;
  for (const p of S.pieces) if (x >= p.x1 - 8 && x <= p.x2 + 8 && p.y >= y - slack && p.y !== skip && (!best || p.y < best.y)) best = p;
  return best;
}
export const settle = (S, x, y) => (under(S, x, y + FOOT)?.y ?? BASE) - FOOT;

export const inLift = (l, x, y) => Math.abs(x - LIFT.x) < LIFT.half && Math.abs(y + FOOT - l.y) < 70 && y + FOOT <= l.y + 4;

export const newLegs = () => ({ vy: 0, on: false, climb: false, coy: 0, buf: 0, held: false, drop: 0, skip: null, extra: 0 });

// Un pas de déplacement d'un joueur. o : { x, y, legs } ; go : { x, y, j } (j : barre d'espace) ; lift : l'ascenseur s'il marche.
export function walk(o, go, speed, dt, S, lift = null, twice = false) {
  const q = o.legs, up = go.y < -0.5, down = go.y > 0.5;
  let feet = o.y + FOOT;
  const cabin = lift && q.on && inLift(lift, o.x, o.y), want = go.j || up && !cabin, tap = want && !q.held; // dans la cabine, haut et bas commandent l'ascenseur
  q.held = want; q.buf = tap ? 0.12 : Math.max(0, q.buf - dt); q.drop = Math.max(0, q.drop - dt); if (!q.drop) q.skip = null;
  const l = cabin ? null : S.ladders.find(l => Math.abs(l.x - o.x) < 28 && feet >= l.y1 - 3 && feet <= l.y2 + 3);
  if (!q.climb && l && (up && !go.j && feet > l.y1 + 6 || down && feet < l.y2 - 6)) { q.climb = true; q.vy = 0; q.buf = 0; }
  if (q.climb && !l) q.climb = false;
  if (q.climb) {
    if (go.j && tap) { q.climb = false; q.vy = -JUMP * 0.8; q.buf = 0; o.y -= 1; }
    else if (Math.abs(go.x) > 0.5 && !up && !down) q.climb = false;
    else {
      o.x += clamp(l.x - o.x, -240 * dt, 240 * dt); feet = clamp(feet + (up ? -1 : down ? 1 : 0) * CLIMB * dt, l.y1, l.y2);
      o.y = feet - FOOT; q.on = false; q.vy = 0; q.coy = 0.1; q.extra = 1;
      if (up && feet <= l.y1 || down && feet >= l.y2) { q.climb = false; q.on = true; q.held = true; }
      return;
    }
  }
  const at = q.on ? under(S, o.x, feet, 2) : null;
  if (q.on && (!at || at.y > feet + 2)) q.on = false;
  q.coy = q.on ? 0.1 : Math.max(0, q.coy - dt); if (q.on) q.extra = 1;
  if (down && !cabin && q.on && at.kind !== 'ground') { q.skip = at.y; q.drop = 0.25; q.on = false; q.vy = 80; q.coy = 0; }
  if (q.buf > 0 && (q.coy > 0 || twice && q.extra > 0)) { if (!(q.coy > 0)) q.extra = 0; q.vy = -JUMP; q.coy = q.buf = 0; q.on = false; }
  o.x = clamp(o.x + clamp(go.x, -1, 1) * speed * dt, SIDE.l + PLAYER.r + 4, SIDE.r - PLAYER.r - 4);
  if (q.on) return;
  q.vy = Math.min(FALL, q.vy + G * (q.vy < 0 && !want ? 2.2 : 1) * dt);
  const next = feet + q.vy * dt, floor = q.vy >= 0 ? under(S, o.x, feet, 0.5, q.skip) : null;
  if (floor && floor.y <= next || next >= BASE) { feet = Math.min(BASE, floor?.y ?? BASE); q.on = true; q.vy = 0; } else feet = next;
  o.y = feet - FOOT;
}

// --- Chemin des zombies ------------------------------------------------------
// Chaque plaque est un point du plan ; on y passe en marchant, par une échelle, en se laissant tomber ou en montant sur un meuble.
function linksOf(S) {
  if (S.links) return S.links;
  const { pieces } = S, back = pieces.map(() => []), add = (a, b, cost, how, x, y) => back[b].push({ a, b, cost, how, x, y });
  pieces.forEach((p, i) => {
    if (p.kind !== 'desk') pieces.forEach((q, j) => { if (q.y === p.y && q.kind !== 'desk' && (q.x1 === p.x2 || q.x2 === p.x1)) add(i, j, 1, 'walk', q.x1 === p.x2 ? q.x1 + 30 : q.x2 - 30); });
    for (const u of [p.x1 + 25, (p.x1 + p.x2) / 2, p.x2 - 25]) { const q = under(S, u, p.y + 5, 0); if (q) add(i, pieces.indexOf(q), 0.7, 'drop', u); }
    if (p.kind === 'desk') { const q = under(S, (p.x1 + p.x2) / 2, p.y + 5, 0); if (q) add(pieces.indexOf(q), i, 0.6, 'hop', (p.x1 + p.x2) / 2); }
  });
  for (const l of S.ladders) { const a = pieces.findIndex(p => p.kind !== 'desk' && p.y === l.y2 && l.x >= p.x1 && l.x <= p.x2), b = pieces.findIndex(p => p.kind !== 'desk' && p.y === l.y1 && l.x >= p.x1 && l.x <= p.x2); if (a >= 0 && b >= 0) add(a, b, 1.6, 'ladder', l.x, l.y1); }
  return S.links = back;
}
// Pour chaque plaque, le prochain pas vers le joueur le plus proche.
export function route(S, list) {
  const back = linksOf(S), far = S.pieces.map(() => Infinity), via = S.pieces.map(() => null), queue = [];
  for (const p of list) { const i = S.pieces.indexOf(under(S, p.x, p.y + FOOT)); if (i >= 0 && far[i]) { far[i] = 0; queue.push(i); } }
  for (let k = 0; k < queue.length; k++) for (const e of back[queue[k]]) { const d = far[e.b] + e.cost; if (d < far[e.a] - 1e-6) { far[e.a] = d; via[e.a] = e; queue.push(e.a); } }
  return via;
}

// Un pas d'un zombie. Renvoie rien ; p : le joueur visé.
export function stalk(g, z, p, speed, dt, crowd) {
  const S = g.tw.S, r = ZOMBIES[z.type].r; let feet = z.y + FOOT;
  if (z.up) { // sur une échelle
    z.x += clamp(z.up.x - z.x, -120 * dt, 120 * dt); z.y = Math.max(z.up.y - FOOT, z.y - speed * 0.8 * dt); if (z.y <= z.up.y - FOOT) { z.up = null; z.vy = 0; } return;
  }
  const inside = z.x > SIDE.l + r && z.x < SIDE.r - r; if (inside) z.entered = true;
  if (!z.entered) { z.x += (z.x < 1200 ? 1 : -1) * Math.max(60, speed) * dt; return; } // il enjambe la fenêtre
  const at = under(S, z.x, feet, 3, z.skip ?? null);
  if (!at || at.y > feet + 2 || z.vy < 0) {
    z.vy = Math.min(FALL, (z.vy ?? 0) + G * dt); const next = feet + z.vy * dt;
    if (z.vy >= 0 && at && at.y <= next) { feet = at.y; z.vy = 0; z.skip = null; } else feet = Math.min(BASE, next);
    z.y = feet - FOOT; z.x = clamp(z.x + (z.dir ?? 0) * speed * 0.5 * dt, SIDE.l + r, SIDE.r - r); return;
  }
  z.vy = 0; z.y = at.y - FOOT; z.skip = null;
  const n = S.pieces.indexOf(at), e = g.tw.via?.[n], level = Math.abs(p.y - z.y) < 24, reach = r + PLAYER.r;
  let to = p.x;
  if (e && !(level && Math.abs(p.x - z.x) < 190)) {
    to = e.x;
    if (Math.abs(to - z.x) < 9 || e.how === 'hop' && Math.abs(to - z.x) < (S.pieces[e.b].x2 - S.pieces[e.b].x1) / 2 - 6) {
      if (e.how === 'ladder') { z.up = { x: e.x, y: e.y }; return; }
      if (e.how === 'drop') { z.skip = at.y; z.vy = 60; z.y += 4; return; }
      if (e.how === 'hop') { z.vy = -470; z.y -= 1; return; }
    }
  }
  const d = to - z.x; let dx = Math.abs(d) < 4 ? 0 : Math.sign(d);
  if (level && Math.abs(p.x - z.x) < reach - 4) dx = 0;
  if (dx) z.dir = dx;
  for (const o of crowd) { if (o === z || o.up || Math.abs(o.y - z.y) > 30) continue; const u = z.x - o.x || (z.id > o.id ? 0.1 : -0.1), min = (r + ZOMBIES[o.type].r) * 0.8; if (Math.abs(u) < min) dx += Math.sign(u) * (1 - Math.abs(u) / min) * 0.7; }
  z.x = clamp(z.x + dx * speed * dt, SIDE.l + r, SIDE.r - r);
}

// --- La tour, côté hôte ------------------------------------------------------
export function openTower(g) {
  g.rides = []; g.gags = [];
  g.tw = { stage: 0, gone: [], cracks: [], crackIn: CRACK.first, win: [], lift: null, exit: 0, ride: 0, S: null, via: null, viaIn: 0, msg: 0, msgAt: 0 };
  setStage(g, 0);
}
function setStage(g, n) {
  const t = g.tw, roof = STAGES[n].roof;
  Object.assign(t, { stage: n, gone: [], cracks: [], crackIn: CRACK.first, exit: 0, S: solidsOf(n), via: null, viaIn: 0, breakIn: 22 + g.random() * 40 });
  t.win = [0, 1].map(() => Array.from({ length: LEVELS_UP + 1 }, (_, i) => ({ state: i && !roof ? 0 : 2, left: 0 })));
  t.lift = { level: 0, to: 0, y: BASE, charge: 100, state: 0, fix: 0, left: 0, stay: LIFT.stay }; // state : 0 il marche, 1 il bouge, 2 en panne, 3 il tombe, 4 il redémarre
  g.zombies = g.boss ? [g.boss] : []; g.devices = []; g.bullets = []; g.shots = []; g.zones = []; g.traps = [];
  for (const p of g.players.values()) stand(g, p);
}
export function stand(g, p) { p.x = LIFT.x + (g.random() - 0.5) * 110; p.y = BASE - FOOT; p.legs = newLegs(); p.legs.on = true; p.lift = false; }
const working = l => l.state < 2;
const say = (g, n) => { g.tw.msg = n; g.tw.msgAt = g.time + 4; };
export const SAY = { stage: 1, broken: 2, fixed: 3, fell: 4, exit: 5, glass: 6 };

export function towerMove(g, dt, speedOf, dbl) {
  const t = g.tw, l = t.lift;
  for (const p of g.players.values()) {
    if (p.dead) continue;
    if (p.lift) { p.x = clamp(p.x + (p.alive ? p.mx : 0) * speedOf(p) * dt, LIFT.x - LIFT.half + 18, LIFT.x + LIFT.half - 18); p.y = l.y - FOOT; continue; }
    const cabin = p.alive && working(l) && l.state === 0 && p.legs.on && inLift(l, p.x, p.y);
    const push = Math.abs(p.my) > 0.5 ? Math.sign(p.my) : 0;
    if (cabin && push && push !== p.legs.push && !t.exit) call(g, push);
    p.legs.push = push;
    walk(p, p.alive ? { x: p.mx, y: p.my, j: p.j } : { x: 0, y: 0 }, speedOf(p), dt, t.S, l.state === 0 ? l : null, dbl(p));
  }
}
// Départ de l'ascenseur, avec tous ceux qui sont dedans.
function call(g, dir) {
  const l = g.tw.lift, to = clamp(l.level - dir, 0, LEVELS_UP);
  if (to === l.level || l.state) return false;
  l.to = to; l.state = 1; for (const p of g.players.values()) if (!p.dead && inLift(l, p.x, p.y)) p.lift = true;
  return true;
}

export function towerWave(g) { // une ou deux fenêtres cèdent à chaque vague
  const t = g.tw, shut = t.win.flatMap((side, s) => side.map((w, i) => [w, s, i])).filter(([w]) => w.state === 0);
  for (let i = 0; i < Math.min(shut.length, 1 + (g.wave - 1) % STOREY + (g.team > 3)); i++) { const [w] = shut.splice(g.random() * shut.length | 0, 1)[0]; w.state = 1; w.left = GLASS.warn + i * 4; }
}

// D'où sort un zombie : une porte ou une fenêtre ouverte, plutôt loin des joueurs.
export function entrance(g, alive) {
  const list = g.tw.win.flatMap((side, s) => side.map((w, i) => ({ w, x: s ? SIDE.r + 26 : SIDE.l - 26, y: levelY(i) - FOOT }))).filter(o => o.w.state === 2);
  let best = null, most = -1;
  for (let i = 0; i < 3; i++) { const o = list[g.random() * list.length | 0], d = Math.min(400, ...alive.map(p => Math.hypot(p.x - o.x, p.y - o.y))) + g.random() * 60; if (d > most) { most = d; best = o; } }
  return { x: best.x, y: best.y };
}

// Fin d'un étage : tout le monde à l'ascenseur.
export function leaveStage(g) {
  const t = g.tw, l = t.lift; t.exit = EXIT; g.toSpawn = 0; l.charge = 100; if (l.state !== 1) l.state = 0; say(g, SAY.exit);
  t.cracks = []; for (const x of g.gems) if (!x.count) x.fly = true;
}

export function rebuild(g) { const t = g.tw; t.S = solidsOf(t.stage, t.gone); t.via = null; t.viaIn = 0; }
export const crackX = id => SIDE.l + (id % 8) * COL, crackY = id => levelY((id >> 3) + 1);

export function stepTower(g, alive, dt) {
  const t = g.tw, l = t.lift, up = alive.filter(p => p.alive);
  // Le trajet entre deux étages : portes fermées, rien ne bouge.
  if (t.exit > 0) {
    t.exit -= dt;
    if (up.length && l.state === 0 && (t.exit <= 0 || up.every(p => p.legs.on && inLift(l, p.x, p.y)))) { t.exit = 0; t.ride = RIDE; g.zombies = []; return; }
    if (t.exit <= 0) t.exit = 0.1; // il finit d'arriver
  }
  if ((t.viaIn -= dt) <= 0) { t.viaIn = 0.2; t.via = route(t.S, up); }
  if (t.msg && g.time > t.msgAt) t.msg = 0;
  windows(g, up, dt); floors(g, up, dt); elevator(g, up, dt);
  for (const o of g.gems) if (!o.fly) drop(t.S, o, dt);
  for (const o of g.donuts) drop(t.S, o, dt);
  for (const o of g.traps) drop(t.S, o, dt);
}
const drop = (S, o, dt) => { const y = settle(S, o.x, o.y); o.x = clamp(o.x, SIDE.l + 15, SIDE.r - 15); if (o.y < y) o.y = Math.min(y, o.y + 420 * dt); };

// Le jeu attend pendant le trajet ; au milieu, on arrive à l'étage suivant.
export function riding(g, dt) {
  const t = g.tw; if (!(t.ride > 0)) return false;
  const was = t.ride; t.ride -= dt;
  if (was > RIDE / 2 && t.ride <= RIDE / 2) { setStage(g, Math.min(STAGES.length - 1, t.stage + 1)); say(g, SAY.stage); g.nextWave(true); }
  return true;
}

function windows(g, up, dt) {
  for (const [s, side] of g.tw.win.entries()) for (const [i, w] of side.entries()) {
    if (w.state !== 1 || (w.left -= dt) > 0) continue;
    w.state = 2; const x = s ? SIDE.r : SIDE.l, y = levelY(i) - FOOT; g.fx.push(['wb', x, y]);
    for (const p of up) if (Math.hypot(p.x - x, p.y - y) < GLASS.r) g.hurt(p, GLASS.dmg, { x, y });
  }
}

export function crack(g, id, warn = CRACK.warn) {
  const t = g.tw; if (t.gone.includes(id) || t.cracks.some(c => c.id === id)) return false;
  t.cracks.push({ id, left: warn, down: false }); return true;
}
function floors(g, up, dt) {
  const t = g.tw;
  if (!t.exit && (t.crackIn -= dt) <= 0) {
    t.crackIn = CRACK.every[0] + g.random() * CRACK.every[1] - Math.min(4, g.wave * 0.25);
    const free = fragile[t.stage].filter(id => !t.gone.includes(id)), mine = free.filter(id => up.some(p => p.x > crackX(id) && p.x < crackX(id) + COL && Math.abs(p.y + FOOT - crackY(id)) < 20));
    for (let i = 0, n = 1 + (g.wave > 6) + (g.team > 4); i < n && t.cracks.length < CRACK.max; i++) { const list = !i && mine.length ? mine : free, id = list[g.random() * list.length | 0]; if (id !== undefined) crack(g, id); }
  }
  let changed = false;
  t.cracks = t.cracks.filter(c => {
    if ((c.left -= dt) > 0) return true;
    changed = true;
    if (c.down) { t.gone = t.gone.filter(i => i !== c.id); return false; }
    c.down = true; c.left = CRACK.back; t.gone = [...t.gone, c.id].sort((a, b) => a - b);
    // La plaque s'écrase sur ce qu'il y a dessous.
    const x = crackX(c.id) + COL / 2, y = crackY(c.id), low = under(solidsOf(t.stage, t.gone), x, y + 5)?.y ?? BASE, hit = o => Math.abs(o.x - x) < COL / 2 && o.y + FOOT > y + 30 && o.y + FOOT <= low + 4;
    for (const p of up) if (hit(p)) g.hurt(p, CRACK.dmg, { x, y });
    for (const z of g.zombies) if (z.hp > 0 && !ZOMBIES[z.type].boss && hit(z)) { z.hp -= CRACK.dmg * 4; if (z.hp <= 0) g.fall(z, null); }
    g.fx.push(['wf', c.id, low]);
    return true;
  });
  if (changed) rebuild(g);
}

function elevator(g, up, dt) {
  const t = g.tw, l = t.lift, inside = up.filter(p => inLift(l, p.x, p.y)), close = up.filter(p => Math.hypot(p.x - LIFT.x, p.y + FOOT - l.y) < LIFT.near);
  const horde = g.zombies.filter(z => z.hp > 0 && !ZOMBIES[z.type].boss && Math.abs(z.x - LIFT.x) < 130 && Math.abs(z.y + FOOT - l.y) < 40).length;
  if (l.state === 1) {
    const goal = levelY(l.to), d = goal - l.y, m = LIFT.speed * dt;
    if (Math.abs(d) > m) l.y += Math.sign(d) * m; else { l.y = goal; l.level = l.to; l.state = 0; l.stay = LIFT.stay; g.fx.push(['wd', LIFT.x, Math.round(goal)]); for (const p of g.players.values()) if (p.lift) { p.lift = false; p.y = goal - FOOT; Object.assign(p.legs, { on: true, vy: 0, held: true, climb: false }); } }
    for (const p of g.players.values()) if (p.lift) p.y = l.y - FOOT;
  }
  if (l.state < 2) {
    if (inside.length) { // le refuge : on y est soigné et protégé, tant qu'il reste du courant
      for (const p of inside) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * LIFT.heal * dt);
      if (!t.exit) l.charge -= (LIFT.drain * 0.5 + LIFT.more * inside.length * 1.5 + Math.min(8, horde) * LIFT.more * 0.7) * dt;
    } else {
      l.charge = Math.min(100, l.charge + LIFT.refill * dt);
      if (l.state === 0 && !t.exit && (l.stay -= dt) <= 0) { l.stay = LIFT.stay; const n = g.random() < 0.5 ? 1 : -1; call(g, n) || call(g, -n); }
    }
    if (!t.exit && !g.boss && t.breakIn > 0 && (t.breakIn -= dt) <= 0) l.charge = 0; // une panne surprise par étage
    if (l.charge <= 0 && l.state === 0) { l.charge = 0; l.state = 2; l.fix = 0; l.left = LIFT.limit; say(g, SAY.broken); }
  } else if (l.state === 2) {
    l.left -= dt; const n = close.length; if (n) l.fix += dt / LIFT.fix * (0.7 + 0.3 * n) * Math.max(0.15, 1 - LIFT.slow * horde);
    if (l.fix >= 1) { l.state = 0; l.charge = 100; l.stay = LIFT.stay; say(g, SAY.fixed); g.xp += g.xpNeeded() * 0.25; g.fx.push(['wd', LIFT.x, Math.round(l.y)]); }
    else if (l.left <= 0) { l.state = 3; l.vy = 0; for (const p of inside) p.lift = true; }
  } else if (l.state === 3) { // il décroche : aïe pour ceux qui sont dedans ou dessous, zombies compris
    l.vy = Math.min(1100, l.vy + 1700 * dt); const y = l.y; l.y = Math.min(BASE, l.y + l.vy * dt);
    const crush = o => Math.abs(o.x - LIFT.x) < LIFT.half && o.y + FOOT > y - 5 && o.y + FOOT <= l.y + 5;
    for (const z of g.zombies) if (z.hp > 0 && !ZOMBIES[z.type].boss && crush(z)) { z.hp = 0; g.fall(z, null); }
    for (const p of up) if (!p.lift && !p.crushed && crush(p)) { p.crushed = true; bruise(g, p); }
    if (l.y >= BASE) {
      for (const p of g.players.values()) { if (p.lift) { p.lift = false; if (p.alive) bruise(g, p); p.y = BASE - FOOT; p.legs.on = true; } p.crushed = false; }
      l.level = l.to = 0; l.state = 4; l.left = LIFT.wait; say(g, SAY.fell); g.rings.push([LIFT.x, BASE - FOOT, 150, 1]); g.fx.push(['wc', LIFT.x, BASE]);
    }
  } else if ((l.left -= dt) <= 0) { l.state = 0; l.charge = 60; l.stay = LIFT.stay; }
}
const bruise = (g, p) => g.lose(p, Math.min(p.hp - 1, p.maxHp * LIFT.fall)); // jamais mortel

export const sheltered = (g, p) => g.tw && g.tw.lift.state < 2 && inLift(g.tw.lift, p.x, p.y);
// Pousse un personnage, ou pose un objet au sol.
export function shove(g, o, dx, r) { o.x = clamp(o.x + dx, SIDE.l + r, SIDE.r - r); if (o.hp === undefined) o.y = settle(g.tw.S, o.x, o.y); }
export function spotIn(g, r = 24) { const S = g.tw.S.pieces.filter(p => p.kind !== 'desk'), p = S[g.random() * S.length | 0]; return { x: p.x1 + r + g.random() * (COL - 2 * r), y: p.y - FOOT }; }

// [étage, plaques tombées, plaques fendues, fenêtres, ascenseur, secondes pour partir, trajet, annonce, joueurs]
export function towerView(g) {
  const t = g.tw; if (!t) return undefined; const r = Math.round, l = t.lift;
  return [t.stage, t.gone, t.cracks.filter(c => !c.down || c.left < 1.2).map(c => [c.id, r(c.left * 100) / 100, c.down ? 1 : 0]), t.win.map(s => s.map(w => w.state === 1 && w.left > GLASS.warn ? 0 : w.state)), [r(l.y * 10) / 10, r(l.charge), l.state, r(l.fix * 100), Math.max(0, Math.ceil(l.left)), l.level],
    Math.ceil(t.exit), r(t.ride * 100) / 100, t.msg, [...g.players.values()].map(p => [p.id, r(p.legs.vy), (p.legs.climb ? 1 : 0) | (p.legs.on ? 2 : 0) | (p.lift ? 4 : 0), p.legs.extra])];
}
