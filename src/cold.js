// La chambre froide, troisième carte : sol verglacé, batteries qui se vident, étiquettes qui collent,
// portiques RFID, chaîne du froid à sauver et imprimante thermique. L'affichage lit les réglages ici.
import { PLAYER, WORLD, ZOMBIES, TEMP, clamp } from './shared.js';
import { COLD, STATIONS, PORTALS, PROBES, PRINTER, MAPS } from './maps.js';

export const GRIP = { ice: 3.4, dry: 11 }; // plus c'est petit, plus on glisse ; le sol est sec près de l'imprimante
// last : secondes pour vider une batterie pleine ; fill : pour la remplir ; slow : cadence des armes quand elle est vide.
export const BATTERY = { last: 80, fill: 3.5, r: 100, slow: 0.6, low: 0.25 };
// uses : nombre de fois où une étiquette colle avant de se décoller et d'aller se poser ailleurs.
export const STICKER = { count: 12, r: 46, held: 1, zombie: 1.6, rest: 3.5, uses: 6, back: 7 };
export const PORTAL = { half: 76, rest: 40, lure: 560, time: 5, faster: 1.35, show: 14, reach: 44 };
export const BONUS = { donut: 0, notes: 1, battery: 2 };
export const CHAIN = { first: [70, 40], rest: [105, 50], r: 62, scan: 1.2, freeze: 3.5, thaw: 40, from: -18, to: 8 };
// Imprimante : chaude un moment (warm : base et part de hasard), puis elle chauffe trop (warn) et crache (jam).
export const HEATER = { r: 250, heal: 0.025, warm: [32, 14], warn: 2.6, jam: 9, every: 0.5, blast: 58, dmg: 11, zombie: 0.4 };
export const STATE = { warm: 0, warn: 1, jam: 2 };

export const newCold = () => ({ bat: 1, stuck: 0, peel: 0, tags: 0, tagAt: 0, ice: 0, broken: 0 });
export const openCold = map => map === COLD ? { labels: null, gates: PORTALS.map(() => 0), bonus: [], chain: null, next: null, thaw: 0, printer: { state: STATE.warm, left: HEATER.warm[0], next: 0 }, spare: 0 } : null;

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const near = p => gap(p, PRINTER) < HEATER.r;
export const flat = p => p.cold.bat <= 0;
// Accroche du sol sous un joueur. warm : l'imprimante chauffe.
export const grip = (p, warm = true) => warm && near(p) ? GRIP.dry : GRIP.ice;
export const warm = g => g.cold?.printer.state !== STATE.jam;
// Immobilisé par une étiquette du sol ou pris dans un bloc de glace.
export const heldFast = (g, p) => p.cold.ice > 0 ? 5 : p.cold.stuck > g.time ? 4 : 0;
export const lured = (g, z) => z.lure > g.time ? PORTAL.faster : 1;

// Un endroit dégagé pour une étiquette, à l'écart de ce qui a déjà un rôle.
function place(g) {
  const busy = [...STATIONS, ...PORTALS, ...PROBES].map(q => [q, 125]).concat([[PRINTER, 270]], (g.cold.labels ?? []).map(q => [q, 210]));
  for (let i = 0; i < 60; i++) {
    const at = { x: 90 + g.random() * (WORLD.w - 180), y: 90 + g.random() * (WORLD.h - 180) }, m = STICKER.r + 6;
    if (busy.some(([q, d]) => gap(q, at) < d) || i < 40 && [...g.players.values()].some(p => gap(p, at) < 130)) continue;
    if (MAPS[COLD].obstacles.every(f => at.x < f.x - m || at.x > f.x + f.w + m || at.y < f.y - m || at.y > f.y + f.h + m)) return at;
  }
  return null;
}
const sticker = g => { const at = place(g); return at && { id: g.nextId++, ...at, a: g.random() * 6.28, uses: STICKER.uses }; };

export function stepCold(g, alive, dt) {
  const c = g.cold; if (!c) return;
  const up = alive.filter(p => p.alive), zombies = g.zombies.filter(z => z.hp > 0 && !ZOMBIES[z.type].boss);
  batteries(g, c, up, dt); labels(g, c, up, zombies); portals(g, c, up, zombies, dt); chain(g, c, up, zombies, dt); printer(g, c, up, dt); thaw(g, dt);
}

// Le froid vide le PDA, sauf près de l'imprimante. Une station le recharge.
function batteries(g, c, up, dt) {
  for (const p of up) {
    const plugged = STATIONS.some(q => gap(p, q) < BATTERY.r), was = p.cold.bat;
    if (plugged) p.cold.bat = Math.min(1, p.cold.bat + dt / BATTERY.fill);
    else if (!(c.spare > g.time) && !(warm(g) && near(p))) p.cold.bat = Math.max(0, p.cold.bat - dt / BATTERY.last);
    if (was > 0 && p.cold.bat === 0) g.fx.push(['cn', Math.round(p.x), Math.round(p.y)]);
  }
}

function labels(g, c, up, zombies) {
  if (!c.labels) { c.labels = []; for (let i = 0; i < STICKER.count; i++) { const q = sticker(g); if (q) c.labels.push(q); } }
  for (const [i, q] of c.labels.entries()) {
    if (q.back) { if (g.time >= q.back) c.labels[i] = sticker(g) ?? { ...q, back: g.time + 2 }; continue; }
    const on = (o, r = 0) => (o.x - q.x) ** 2 + (o.y - q.y) ** 2 < (STICKER.r + r) ** 2;
    for (const p of up) if (q.uses > 0 && !(p.cold.peel > g.time) && !(p.cold.ice > 0) && on(p)) {
      p.cold.stuck = g.time + STICKER.held; p.cold.peel = p.cold.stuck + STICKER.rest; q.uses--; g.fx.push(['cs', Math.round(p.x), Math.round(p.y)]);
    }
    for (const z of zombies) if (q.uses > 0 && !(z.peel > g.time) && on(z)) { z.glued = z.stun = Math.max(z.stun ?? 0, g.time + STICKER.zombie); z.peel = z.stun + STICKER.rest; q.uses--; }
    if (q.uses <= 0) q.back = g.time + STICKER.back;
  }
}

// Passer sous un portique : il sonne, montre ce que cachent les racks voisins et excite les zombies.
function portals(g, c, up, zombies, dt) {
  for (const [i, q] of PORTALS.entries()) {
    if (g.time < c.gates[i] || !up.some(p => Math.abs(p.x - q.x) < 22 && Math.abs(p.y - q.y) < PORTAL.half)) continue;
    c.gates[i] = g.time + PORTAL.rest;
    const x = q.x + (g.random() < 0.5 ? -1 : 1) * (70 + g.random() * 90), y = q.y + (g.random() < 0.5 ? -1 : 1) * 62;
    c.bonus.push({ id: g.nextId++, x, y, kind: (g.random() * 3) | 0, left: PORTAL.show });
    for (const z of zombies) if (gap(z, q) < PORTAL.lure) z.lure = g.time + PORTAL.time;
    g.fx.push(['cb', q.x, q.y]);
  }
  c.bonus = c.bonus.filter(b => {
    const p = up.find(o => gap(o, b) < PORTAL.reach);
    if (!p) return (b.left -= dt) > 0;
    if (b.kind === BONUS.donut) g.donuts.push({ id: g.nextId++, x: b.x, y: b.y, life: 60 });
    if (b.kind === BONUS.notes) { const v = Math.max(1, Math.ceil(g.xpNeeded() * 0.05)); for (let i = 0; i < 8; i++) g.gems.push({ id: g.nextId++, x: b.x + Math.cos(i) * 22, y: b.y + Math.sin(i) * 14, v, fly: true }); }
    if (b.kind === BONUS.battery) for (const o of up) o.cold.bat = 1;
    g.fx.push(['cg', Math.round(p.x), Math.round(p.y), b.kind]);
    return false;
  });
}

// Alerte de température : trois sondes à scanner. Raté, les zombies pris dans la glace se réveillent.
function chain(g, c, up, zombies, dt) {
  const wait = ([base, more]) => g.time + base + g.random() * more;
  c.next ??= wait(CHAIN.first);
  const q = c.chain;
  if (!q) {
    if (g.time < c.next || g.event || g.boss || g.bossDue >= 0 || !up.length) return;
    // Trois sondes différentes. Le temps donné dépend du chemin à parcourir.
    const list = [...PROBES]; for (let i = list.length - 1; i > 0; i--) { const j = (g.random() * (i + 1)) | 0; [list[i], list[j]] = [list[j], list[i]]; }
    const probes = list.slice(0, 3).map(({ x, y }) => ({ x, y, k: 0 }));
    let at = up[0], path = 0, left = [...probes]; while (left.length) { left.sort((a, b) => gap(a, at) - gap(b, at)); path += gap(left[0], at); at = left.shift(); }
    const total = Math.round(clamp(9 + path / PLAYER.speed * (up.length > 1 ? 1.15 : 1.6), 16, 34));
    c.chain = { left: total, total, probes };
    return;
  }
  if (!g.event) g.eventIn = Math.max(g.eventIn, 3); // une seule consigne à la fois
  q.left -= dt;
  for (const o of q.probes) if (o.k < 1) { o.k = clamp(o.k + (up.some(p => gap(p, o) < CHAIN.r) ? dt / CHAIN.scan : -dt / 3), 0, 1); if (o.k === 1) g.fx.push(['ck', o.x, o.y]); }
  const won = q.probes.every(o => o.k === 1);
  if (!won && q.left > 0) return;
  c.chain = null; c.next = wait(CHAIN.rest); g.fx.push(['cv', won ? 1 : 0]);
  if (won) { for (const z of zombies) z.frost = z.stun = Math.max(z.stun ?? 0, g.time + CHAIN.freeze); for (const p of up) p.cold.bat = 1; return; }
  c.thaw = g.time + CHAIN.thaw;
  for (const [i, f] of MAPS[COLD].obstacles.filter(o => o.kind === 'ice').entries()) {
    g.rings.push([f.x + f.w / 2, f.y + f.h / 2, 90, 6]);
    for (let j = 0, n = 1 + Math.ceil(g.team / 2); j < n; j++) {
      const at = { x: f.x + f.w / 2 + Math.cos(j * 2.1 + i) * 60, y: f.y + f.h / 2 + Math.sin(j * 2.1 + i) * 60 }; g.move(at, 0, 0, 20);
      const z = g.add(g.wave >= 6 && !j && i % 3 === 0 ? 2 : g.wave >= 4 && j % 2 ? TEMP : 0, at); if (z) z.stun = g.time + 0.8;
    }
  }
}

function printer(g, c, up, dt) {
  const q = c.printer;
  if (q.state !== STATE.jam && !g.fight?.heaters?.some(h => h.c && h.k < 1)) for (const p of up) if (near(p)) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * HEATER.heal * dt);
  if ((q.left -= dt) <= 0) {
    q.state = (q.state + 1) % 3; q.left = q.state === STATE.warm ? HEATER.warm[0] + g.random() * HEATER.warm[1] : q.state === STATE.warn ? HEATER.warn : HEATER.jam; q.next = 0;
  }
  if (q.state !== STATE.jam || (q.next -= dt) > 0) return;
  q.next = HEATER.every / Math.min(2, 0.8 + 0.2 * g.team);
  // Une étiquette sur deux vise un joueur proche, les autres partent au hasard.
  const close = up.filter(p => gap(p, PRINTER) < 560), p = g.random() < 0.5 && close[(g.random() * close.length) | 0], a = g.random() * Math.PI * 2, d = p ? g.random() * 50 : 170 + g.random() * 290, o = p || PRINTER;
  g.zones.push({ id: g.nextId++, x: clamp(o.x + Math.cos(a) * d, 30, WORLD.w - 30), y: clamp(o.y + Math.sin(a) * d, 30, WORLD.h - 30), r: HEATER.blast, left: 1.2, dmg: HEATER.dmg, burn: true });
}
// L'étiquette enflammée retombe : les zombies brûlent aussi.
export function scorch(g, q) {
  for (const z of g.zombies) if (z.hp > 0 && !ZOMBIES[z.type].boss && gap(z, q) < q.r + 6 && !(z.down > g.time) && (z.hp -= z.max * HEATER.zombie) <= 0) g.fall(z);
}

// --- Bloc de glace : trois étiquettes du Yétiquette et l'on gèle sur place (yeti.js).
export const ICE = { tags: 3, keep: 9, solo: 3.2, team: 9, near: 85, crack: 1.1, safe: 1.5, harm: 0.35 };
export function tag(g, p) {
  const c = p.cold; if (c.ice > 0 || p.safe > g.time || !p.alive) return;
  c.tags++; c.tagAt = g.time;
  if (c.tags >= ICE.tags) freeze(g, p);
}
// Le joueur gèle sur place, jusqu'à ce qu'un collègue casse la glace ou qu'il se libère.
export function freeze(g, p) {
  const c = p.cold; if (c.ice > 0 || p.safe > g.time || !p.alive) return;
  const mates = [...g.players.values()].some(o => o !== p && o.alive);
  c.tags = 0; c.ice = mates ? ICE.team : ICE.solo; c.broken = 0; p.beams = []; g.fx.push(['cf', Math.round(p.x), Math.round(p.y)]);
}
function thaw(g, dt) {
  for (const p of g.players.values()) {
    const c = p.cold; if (!p.alive) { c.ice = c.tags = 0; continue; }
    if (c.tags && g.time - c.tagAt > ICE.keep) c.tags = 0;
    if (!(c.ice > 0)) continue;
    const help = [...g.players.values()].filter(o => o !== p && o.alive && !(o.cold.ice > 0) && gap(o, p) < ICE.near).length;
    c.broken += help * dt / ICE.crack; c.ice -= dt;
    if (c.broken < 1 && c.ice > 0) continue;
    c.ice = 0; p.safe = g.time + ICE.safe; g.fx.push(['cl', Math.round(p.x), Math.round(p.y)]); g.rings.push([Math.round(p.x), Math.round(p.y), 55, 6]);
  }
}

const r = Math.round;
export const coldPlayer = p => [r(p.cold.bat * 100), p.cold.tags, p.cold.ice > 0 ? r(clamp(p.cold.broken, 0, 1) * 100) : -1];
// [étiquettes, secondes avant que chaque portique remarche, bonus révélés, alerte, imprimante, blocs brisés]
export const coldView = g => {
  const c = g.cold; if (!c) return undefined;
  return [(c.labels ?? []).filter(q => !q.back).map(q => [q.id, r(q.x), r(q.y), r(q.a * 100) / 100, q.uses]), c.gates.map(t => Math.max(0, Math.ceil(t - g.time))), c.bonus.map(b => [b.id, r(b.x), r(b.y), b.kind, Math.ceil(b.left)]),
    c.chain ? [Math.ceil(c.chain.left), c.chain.total, c.chain.probes.map(o => [o.x, o.y, r(o.k * 100)])] : 0, [c.printer.state, r(c.printer.left * 10) / 10], c.thaw > g.time ? 1 : 0];
};
