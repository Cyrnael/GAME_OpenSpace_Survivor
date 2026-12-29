// Les 15 armes. Chaque arme a un délai et une action ; ce qui reste en jeu
// (tourelles, mines, flaques…) est un « appareil » de game.devices.
import { roadblock } from './road.js';
import { WORLD, ZOMBIES, ORBIT, terminals, clamp } from './shared.js';
import { DEVICE } from './devices.js';
import { UP, isUltimate } from './upgrades.js';
import { JOBS } from './jobs.js';
import { nearest } from './sim.js';
import { EVENT, RFID, running } from './events.js';
import { BATTERY, flat } from './cold.js';
import { FOOT, SIDE, settle } from './tour.js';
import { sighted, holds, updating, blocked, reach } from './servers.js';

const RANGE = 430, TAU = Math.PI * 2;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const near = (g, o, r) => g.zombies.filter(z => z.hp > 0 && !z.hack && dist(z, o) < r + ZOMBIES[z.type].r * 0.5);
const up = (lvl, ...at) => at.filter(l => lvl >= l).length; // nombre de paliers atteints

// Cible d'une arme que l'on tient : le zombie le plus proche, ou un point droit devant sur les cartes où l'on vise soi-même.
const ahead = (g, p, range) => !g.fps ? roadblock(g, p) ?? nearest(p, g.zombies, range) : p.view.fire ? { x: p.x + Math.cos(p.aim) * range, y: p.y + Math.sin(p.aim) * range } : null;

// Centre du groupe le plus dense autour d'un joueur.
function crowd(g, p, range, r) {
  const list = near(g, p, range);
  let best = null, most = 0;
  for (let i = 0; i < Math.min(12, list.length); i++) {
    const z = list[(g.random() * list.length) | 0], n = near(g, z, r).length;
    if (n > most) { most = n; best = z; }
  }
  return best;
}

// Rouleau XXL : zones et explosions élargies ; au maximum, une sur dix est deux fois plus grande.
const wide = p => 1 + 0.1 * p.up[UP.xxl];
const huge = (g, p) => isUltimate(p, 'xxl') && g.random() < 0.1 ? 2 : 1;
const sized = (g, p, r) => Math.round(r * wide(p) * huge(g, p));
// Batterie longue durée : ce que l'on pose tient plus longtemps.
const lasting = p => 1 + 0.15 * p.up[UP.battery];
const BURST = { r: 80, dmg: 30 }, LASTING = [DEVICE.printer, DEVICE.gate, DEVICE.ink];

// Arme qui frappe, et d'où vient le coup : pour les chocs vus de près dans la salle des serveurs.
const using = (g, tool, from = null) => { if (g.srv) { g.srv.tool = tool; g.srv.from = from; } };

function blast(g, p, x, y, base, dmg, look) {
  using(g, 'blast', { x, y });
  const r = sized(g, p, base);
  for (const z of near(g, { x, y }, r)) g.hit(z, dmg, p);
  g.rings.push([Math.round(x), Math.round(y), r, look]);
}

function volley(g, p, a, n, spread, b) {
  for (let i = 0; i < n; i++)
    g.bullets.push({ id: g.nextId++, owner: p, x: p.x, y: p.y, a: a + (i - (n - 1) / 2) * spread, hits: new Set(), ...b });
}

function place(g, p, kind, d) {
  const o = { id: g.nextId++, kind: DEVICE[kind], owner: p, x: p.x, y: p.y, a: 0, ...d }; g.devices.push(o);
  if (g.tw) grounded(g, o);
  return true;
}
// Dans la tour, vue de côté : ce qui se pose tombe jusqu'au plancher, le transpalette roule à plat, le portique se dresse.
function grounded(g, o) {
  if ([DEVICE.printer, DEVICE.parcel, DEVICE.ink, DEVICE.jack].includes(o.kind)) { o.x = clamp(o.x, SIDE.l + 20, SIDE.r - 20); o.y = settle(g.tw.S, o.x, o.y); }
  if (o.kind === DEVICE.jack) o.a = Math.cos(o.a) < 0 ? Math.PI : 0;
  if (o.kind === DEVICE.gate) { o.x = clamp(o.x, SIDE.l + 10, SIDE.r - 10); o.a = Math.PI / 2; o.y = settle(g.tw.S, o.x, o.owner.y) + FOOT - o.len / 2; }
}

// Pour chaque arme : délai selon le niveau, puis action (renvoie false s'il n'y a pas de cible).
const WEAPONS = {
  gun: { delay: l => l >= 6 ? 0.31 : 0.4, use(g, p, l) {
    const z = ahead(g, p, RANGE);
    if (!z) return false;
    p.aim = angle(p, z);
    volley(g, p, p.aim, 1 + up(l, 3, 5), 0.13, { kind: 0, speed: 720, life: 0.7, dmg: 12 * (1 + 0.3 * up(l, 2, 4)), pierce: 1, boom: isUltimate(p, 'gun') ? 58 : 0 });
    return true;
  } },
  note: { delay: l => l >= 4 ? 1.25 : 1.6, use(g, p, l) {
    const z = ahead(g, p, RANGE + 120);
    if (!z) return false;
    volley(g, p, angle(p, z), isUltimate(p, 'note') ? 5 : 1 + up(l, 3), 0.3, { kind: 1, speed: 420, life: 1.7, dmg: l >= 2 ? 25 : 18, pierce: 99 });
    return true;
  } },
  roll: { delay: l => l >= 5 ? 1.5 : 2, use(g, p, l) {
    const z = ahead(g, p, RANGE);
    if (!z) return false;
    const out = l >= 3 ? 0.85 : 0.6;
    volley(g, p, angle(p, z), 1 + up(l, 4), 0.7, { kind: 2, speed: 460, life: 4, out, dmg: l >= 2 ? 21 : 15, pierce: 99, size: 10, grow: isUltimate(p, 'roll') });
    return true;
  } },
  ink: { delay: () => 3.2, use(g, p, l) {
    const list = near(g, p, 330);
    if (!list.length) return false;
    for (let i = 0; i < 1 + up(l, 4); i++) {
      const z = list[(g.random() * list.length) | 0];
      place(g, p, 'ink', { x: z.x, y: z.y, r: sized(g, p, l >= 2 ? 82 : 62), life: 3 * lasting(p), tick: 0, dmg: 7 * (1 + 0.5 * up(l, 3, 5)), spread: isUltimate(p, 'ink') });
    }
    return true;
  } },
  stamp: { delay: l => l >= 4 ? 1.9 : 2.5, use(g, p, l) {
    const base = 95 + 25 * up(l, 2, 5);
    if (!near(g, p, base * wide(p)).length) return false;
    const r = sized(g, p, base);
    for (const z of near(g, p, r)) {
      const t = ZOMBIES[z.type], a = angle(p, z), k = t.boss ? 0 : t.heavy ? 20 : 55;
      g.move(z, Math.cos(a) * k, Math.sin(a) * k, t.r);
      g.hit(z, 14 * (1 + 0.5 * up(l, 3, 5)), p);
    }
    g.rings.push([Math.round(p.x), Math.round(p.y), r, 0]);
    if (isUltimate(p, 'stamp')) place(g, p, 'wave', { life: 0.3, r: r * 1.55, dmg: 18 });
    return true;
  } },
  printer: { delay: () => 8, use(g, p, l) {
    if (!nearest(p, g.zombies, 600)) return false;
    const n = 1 + up(l, 5);
    for (let i = 0; i < n; i++) {
      const at = { x: p.x + (n > 1 ? (i ? 45 : -45) : 0), y: p.y };
      g.move(at, 0, 0, 16);
      place(g, p, 'printer', { ...at, life: (7 + 3 * up(l, 3)) * lasting(p), tick: 0.3, gap: l >= 4 ? 0.32 : 0.45, dmg: l >= 2 ? 25 : 18, ways: isUltimate(p, 'printer') ? 8 : 1 });
    }
    return true;
  } },
  gate: { delay: () => 6, use(g, p, l) {
    const z = ahead(g, p, 380);
    if (!z) return false;
    // Posé entre le joueur et la menace, en travers de son chemin.
    const a = angle(p, z), x = p.x + Math.cos(a) * 70, y = p.y + Math.sin(a) * 70;
    const len = sized(g, p, l >= 2 ? 290 : 200), gate = o => place(g, p, 'gate', { x, y, len, life: (5 + 2 * up(l, 4)) * lasting(p), tick: 0, dmg: l >= 3 ? 24 : 16, ...o });
    if (g.tw) { const s = z.x < p.x ? -1 : 1; gate({ x: p.x + s * 70 }); return isUltimate(p, 'gate') ? gate({ x: p.x - s * 70 }) : true; } // debout, d'un côté ; des deux au maximum
    if (!isUltimate(p, 'gate')) return gate({ a: a + Math.PI / 2 });
    // Triangle : trois barrières dont les bouts se rejoignent sur les trois bornes.
    const mid = len / Math.sqrt(12), cx = x + Math.cos(a) * mid, cy = y + Math.sin(a) * mid;
    for (let i = 0; i < 3; i++) { const t = a + Math.PI + i * TAU / 3; gate({ x: cx + Math.cos(t) * mid, y: cy + Math.sin(t) * mid, a: t + Math.PI / 2 }); }
    return true;
  } },
  chip: { delay: l => l >= 4 ? 1.3 : 1.7, use(g, p, l) {
    let z = !g.fps ? roadblock(g, p) ?? nearest(p, g.zombies, 370) : p.view.fire ? sighted(g, p, g.zombies, 420) : null;
    if (!z) return false;
    const hit = new Set(), ultimate = isUltimate(p, 'chip'), next = [];
    const bolt = (from, z, jumps) => {
      const path = [[Math.round(from.x), Math.round(from.y)]];
      for (; jumps > 0 && z; jumps--) {
        hit.add(z); path.push([Math.round(z.x), Math.round(z.y)]);
        g.hit(z, l >= 3 ? 27 : 18, p);
        if (ultimate && z.hp <= 0) next.push(z);
        z = nearest(z, g.zombies.filter(o => !hit.has(o)), 170);
      }
      if (path.length > 1) g.fx.push(['z', path]);
    };
    bolt(p, z, 4 + 2 * up(l, 2) + 3 * up(l, 5));
    // Chaque zombie tué lance un nouvel éclair, dans une limite raisonnable.
    for (let i = 0; i < 10 && next.length; i++) { const from = next.shift(); bolt(from, nearest(from, g.zombies.filter(o => !hit.has(o)), 200), 3); }
    return true;
  } },
  jack: { delay: l => l >= 4 ? 3.6 : 5, use(g, p, l) {
    const z = ahead(g, p, 480);
    if (!z) return false;
    return place(g, p, 'jack', { a: angle(p, z), life: 1.7, load: [], hits: new Set(), max: l >= 3 ? 14 : 8, dmg: 45 * (1 + 0.5 * up(l, 2, 5)), boom: isUltimate(p, 'jack') });
  } },
  parcel: { delay: l => l >= 4 ? 1.8 : 2.6, use(g, p, l) {
    const mine = g.devices.filter(d => d.owner === p && d.kind === DEVICE.parcel && !d.small);
    if (mine.length > 9) mine[0].life = 0;
    for (let i = 0; i < 1 + up(l, 5); i++)
      place(g, p, 'parcel', { x: p.x + (i ? 40 : 0), life: 25, arm: 0.4, r: l >= 2 ? 120 : 92, dmg: l >= 3 ? 52 : 35, split: isUltimate(p, 'parcel') });
    return true;
  } },
  drone: { delay: () => 0.5, use(g, p, l) { // garde le bon nombre de drones en l'air
    const have = g.devices.filter(d => d.owner === p && d.kind === DEVICE.drone).length;
    if (have < (isUltimate(p, 'drone') ? 3 : 1)) place(g, p, 'drone', { life: Infinity, tick: 1 });
    return true;
  } },
  film: { delay: () => 1.6, use(g, p, l) {
    const base = l >= 2 ? 235 : 180, half = l >= 4 ? 0.85 : 0.55, z = ahead(g, p, base * wide(p));
    if (!z) return false;
    const r = sized(g, p, base), a = angle(p, z);
    for (const o of near(g, p, r)) {
      if (Math.cos(angle(p, o) - a) < Math.cos(half)) continue;
      // Deuxième couche pendant le ralentissement : le zombie est emballé sur place.
      if (o.slow > g.time) o.stun = g.time + (l >= 5 ? 2.6 : 1.4);
      o.slow = g.time + 2.6;
      if (isUltimate(p, 'film') && o.stun > g.time) o.pop ??= { at: g.time + 1, p };
      g.hit(o, l >= 3 ? 21 : 13, p);
    }
    g.fx.push(['c', Math.round(p.x), Math.round(p.y), Math.round(a * 100) / 100, r, half]);
    return true;
  } },
  qr: { delay: l => l >= 4 ? 5 : 6.5, use(g, p, l) {
    const base = l >= 2 ? 105 : 80;
    let any = false;
    for (let i = 0; i < 1 + up(l, 5); i++) {
      const size = sized(g, p, base), z = crowd(g, p, 420, size);
      if (z) any = place(g, p, 'qr', { x: z.x, y: z.y, r: size, life: 1.3, full: 1.3, dmg: l >= 3 ? 135 : 90, pull: isUltimate(p, 'qr') });
    }
    return any;
  } },
};

const hasteOf = p => (1 + 0.08 * p.up[UP.espresso]) * (JOBS[p.job].haste ?? 1) * (p.jam ? 0.6 : 1) * (flat(p) ? BATTERY.slow : 1); // jam : dans une zone blanche ; flat : batterie vide

// Double expresso au maximum : une fois sur cinq, l'arme repart aussitôt, une seule fois de suite.
const twice = (g, p) => isUltimate(p, 'espresso') && g.random() < 0.2;

export function fire(g, alive, dt) {
  const offline = running(g, EVENT.wifi);
  for (const p of alive) {
    const haste = hasteOf(p);
    for (const key in WEAPONS) {
      const l = p.up[UP[key]];
      if (!l || (offline && RFID.includes(key)) || updating(g, p, key)) continue;
      p.cd[key] = (p.cd[key] ?? 0) - dt * haste; using(g, key);
      if (p.cd[key] <= 0 && WEAPONS[key].use(g, p, l)) {
        const again = !p.again[key] && twice(g, p); p.again[key] = again;
        p.cd[key] = again ? 0.12 : WEAPONS[key].delay(l);
      }
      if (g.srv) p.view.load[UP[key]] = Math.round(clamp(1 - p.cd[key] / WEAPONS[key].delay(l), 0, 1) * 100);
    }
    if (!updating(g, p, 'pda')) orbit(g, p, p.up[UP.pda]);
    laser(g, p, updating(g, p, 'scanner') ? 0 : p.up[UP.scanner], dt * haste);
  }
}

function orbit(g, p, l) {
  using(g, 'pda'); const n = terminals(l), rings = isUltimate(p, 'pda') ? 2 : 1;
  for (let i = 0; i < n * rings; i++) {
    const outer = i >= n, r = outer ? ORBIT.outer : ORBIT.r;
    const a = g.time * ORBIT.speed * (outer ? -1 : 1) + i * TAU / n, at = { x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r };
    for (const z of g.zombies) {
      if ((z.pdaAt ?? 0) > g.time || dist(z, at) > ZOMBIES[z.type].r + 18) continue;
      z.pdaAt = g.time + 0.4;
      for (let n = twice(g, p) ? 2 : 1; n--;) g.hit(z, l >= 3 ? 18 : 12, p);
    }
  }
}

// Zombies touchés par une ligne partant de o.
const along = (g, o, a, len) => g.zombies.filter(z => {
  const t = (z.x - o.x) * Math.cos(a) + (z.y - o.y) * Math.sin(a), off = (z.y - o.y) * Math.cos(a) - (z.x - o.x) * Math.sin(a);
  return z.hp > 0 && t > 0 && t < len + ZOMBIES[z.type].r && Math.abs(off) < ZOMBIES[z.type].r + 4;
});

// Laser verrouillé : il garde sa cible et chauffe jusqu'à quadrupler ses dégâts.
function laser(g, p, l, dt) {
  if (!l) return;
  using(g, 'scanner'); const range = l >= 2 ? 375 : 300;
  for (let i = 0; i < 1 + up(l, 5); i++) {
    const b = p.beams[i] ??= { z: null, heat: 0, tick: 0 };
    if (!b.z || b.z.hp <= 0 || dist(b.z, p) > range || g.fps && !holds(g, p, b.z, range)) {
      const other = p.beams[1 - i]?.z;
      b.z = !g.fps ? (roadblock(g, p) !== other && roadblock(g, p) || nearest(p, g.zombies.filter(z => z !== other), range)) : p.view.fire ? sighted(g, p, g.zombies.filter(z => z !== other), range) : null; b.heat = 0;
    }
    if (!b.z) continue;
    const through = isUltimate(p, 'scanner'), a = angle(p, b.z), len = g.fps ? reach(p, a, range, g.obstacles) : range;
    b.end = through ? { x: p.x + Math.cos(a) * len, y: p.y + Math.sin(a) * len } : null;
    b.heat = Math.min(1, b.heat + dt / (l >= 4 ? 1.1 : 2.2));
    b.tick -= dt;
    if (b.tick > 0) continue;
    b.tick += 0.1;
    const dmg = (l >= 3 ? 3.3 : 2.2) * (1 + 3 * b.heat);
    for (const z of through ? along(g, p, a, len) : [b.z]) for (let n = twice(g, p) ? 2 : 1; n--;) g.hit(z, dmg, p);
  }
}

export function moveBullets(g, dt) {
  g.bullets = g.bullets.filter(b => {
    if (b.out !== undefined) { // rouleau : demi-tour, puis retour vers son lanceur
      if (b.out > 0 && (b.out -= dt) <= 0) b.hits.clear();
      if (b.out <= 0) { b.a = angle(b, b.owner); if (dist(b, b.owner) < 24) return false; }
    }
    b.x += Math.cos(b.a) * b.speed * dt; b.y += Math.sin(b.a) * b.speed * dt;
    b.life -= dt;
    if (g.fps && !(b.out <= 0) && blocked(b.x, b.y, g.obstacles)) { if (b.out === undefined) return false; b.out = 0; b.hits.clear(); } // une baie arrête les tirs ; le rouleau fait demi-tour
    for (const z of g.zombies) {
      if (z.hp <= 0 || z.hack || b.hits.has(z.id) || dist(z, b) > ZOMBIES[z.type].r + 11 + (b.size ?? 0)) continue;
      b.hits.add(z.id);
      using(g, ['gun', 'note', 'roll'][b.kind], b.a); g.hit(z, b.dmg, b.owner);
      if (b.boom) blast(g, b.owner, b.x, b.y, b.boom, b.dmg * 0.6, 3);
      if (b.grow) { b.size = Math.min(46, b.size + 4); b.dmg = Math.min(45, b.dmg * 1.08); }
      if (b.hits.size >= b.pierce) return false;
    }
    return b.life > 0;
  });
}

const every = (d, dt, gap) => (d.tick -= dt) <= 0 && ((d.tick += gap), true);

const MOVES = {
  [DEVICE.ink](g, d, dt) {
    if (!every(d, dt, 0.4)) return;
    for (const z of near(g, d, d.r)) {
      g.hit(z, d.dmg, d.owner);
      if (d.spread && z.hp <= 0 && g.devices.filter(o => o.kind === DEVICE.ink && o.owner === d.owner).length < 9)
        place(g, d.owner, 'ink', { x: z.x, y: z.y, r: sized(g, d.owner, 58), life: 2.4 * lasting(d.owner), tick: 0.2, dmg: d.dmg, spread: true });
    }
  },
  [DEVICE.wave](g, d, dt) { // seconde onde du tampon
    d.x = d.owner.x; d.y = d.owner.y;
    if (d.life > dt) return;
    for (const z of near(g, d, d.r)) { z.stun = Math.max(z.stun ?? 0, g.time + 1); g.hit(z, d.dmg, d.owner); }
    g.rings.push([Math.round(d.x), Math.round(d.y), Math.round(d.r), 0]);
  },
  [DEVICE.printer](g, d, dt) {
    if (!every(d, dt, d.gap)) return;
    const z = nearest(d, g.zombies, 330);
    if (!z) return;
    d.a = angle(d, z);
    volley(g, d.owner, d.ways > 1 ? d.a + Math.PI / d.ways : d.a, d.ways, TAU / d.ways, { kind: 0, speed: 640, life: 0.6, dmg: d.dmg, pierce: 1, x: d.x, y: d.y });
  },
  [DEVICE.gate](g, d, dt) {
    if (!every(d, dt, 0.3)) return;
    const c = Math.cos(d.a), s = Math.sin(d.a);
    for (const z of g.zombies) {
      const t = clamp((z.x - d.x) * c + (z.y - d.y) * s, -d.len / 2, d.len / 2);
      if (Math.hypot(z.x - d.x - c * t, z.y - d.y - s * t) > ZOMBIES[z.type].r + 10) continue;
      z.slow = Math.max(z.slow ?? 0, g.time + 0.5);
      g.hit(z, d.dmg, d.owner);
    }
  },
  [DEVICE.jack](g, d, dt) {
    const vx = Math.cos(d.a) * 430 * dt, vy = Math.sin(d.a) * 430 * dt;
    d.x += vx; d.y += vy; if (g.tw) d.y = Math.min(settle(g.tw.S, d.x, d.y), d.y + 520 * dt);
    for (const z of near(g, d, 40)) {
      if (d.hits.has(z.id)) continue;
      d.hits.add(z.id);
      if (ZOMBIES[z.type].boss || d.load.length >= d.max) g.hit(z, d.dmg, d.owner);
      else d.load.push(z);
    }
    d.load = d.load.filter(z => z.hp > 0);
    d.load.forEach((z, i) => {
      const side = (i % 5 - 2) * 13, front = 24 + ((i / 5) | 0) * 12;
      if (g.tw) { z.x = clamp(d.x + Math.cos(d.a) * (front + i * 3), SIDE.l + 15, SIDE.r - 15); z.y = d.y; z.up = null; z.vy = 0; z.stun = g.time + 0.15; return; }
      z.x = clamp(d.x + Math.cos(d.a) * front - Math.sin(d.a) * side, 15, WORLD.w - 15);
      z.y = clamp(d.y + Math.sin(d.a) * front + Math.cos(d.a) * side, 15, WORLD.h - 15);
      z.stun = g.time + 0.15;
    });
    const wall = g.tw && (d.x < SIDE.l + 25 || d.x > SIDE.r - 25) || d.x < 25 || d.y < 25 || d.x > WORLD.w - 25 || d.y > WORLD.h - 25 || Math.hypot(d.x - g.obstacles.disc?.x, d.y - g.obstacles.disc?.y) > g.obstacles.disc?.r - 25
      || g.obstacles.some(f => d.x > f.x - 14 && d.x < f.x + f.w + 14 && d.y > f.y - 14 && d.y < f.y + f.h + 14);
    if (!wall && d.life > dt) return;
    // Contre un mur ou un meuble : écrasement. En fin de course : simple déchargement.
    for (const z of d.load) { g.move(z, 0, 0, ZOMBIES[z.type].r); g.hit(z, wall ? d.dmg * 1.6 : d.dmg * 0.7, d.owner); }
    if (wall && d.boom) blast(g, d.owner, d.x, d.y, 150, d.dmg, 2);
    else g.rings.push([Math.round(d.x), Math.round(d.y), wall ? 60 : 35, 2]);
    d.life = 0;
  },
  [DEVICE.parcel](g, d, dt) {
    if ((d.arm -= dt) > 0 || !g.zombies.some(z => z.hp > 0 && dist(z, d) < ZOMBIES[z.type].r + 24)) return;
    blast(g, d.owner, d.x, d.y, d.r, d.dmg, 2);
    d.life = 0;
    for (let i = 0; d.split && i < 3; i++) {
      const a = g.random() * TAU, at = { x: d.x + Math.cos(a) * 85, y: d.y + Math.sin(a) * 85 };
      g.move(at, 0, 0, 12);
      place(g, d.owner, 'parcel', { ...at, life: 10, arm: 0.35, r: 65, dmg: d.dmg * 0.6, small: true });
    }
  },
  [DEVICE.drone](g, d, dt) {
    const p = d.owner, l = p.up[UP.drone];
    if (!p.alive || !g.players.has(p.id)) { d.life = 0; return; }
    if (!d.goal || d.goal.hp <= 0 || dist(d.goal, p) > 480) d.goal = crowd(g, p, 450, 70);
    const to = d.goal ?? { x: p.x + 40, y: p.y - 40 }, m = dist(d, to), v = Math.min(m, 330 * dt);
    if (m > 1) { d.x += (to.x - d.x) / m * v; d.y += (to.y - d.y) / m * v; }
    if (updating(g, p, 'drone')) return;
    d.tick -= dt * hasteOf(p);
    if (d.tick > 0 || !d.goal || m > 30) return;
    d.tick = l >= 3 ? 0.95 : 1.25; d.goal = null;
    blast(g, p, d.x, d.y, l >= 4 ? 88 : 66, l >= 2 ? 28 : 20, 2);
  },
  [DEVICE.qr](g, d, dt) {
    const inside = g.zombies.filter(z => Math.abs(z.x - d.x) < d.r && Math.abs(z.y - d.y) < d.r);
    for (const z of inside) z.slow = Math.max(z.slow ?? 0, g.time + 0.1); // le scan ralentit, sinon tout le monde en sort
    if (d.pull) for (const z of near(g, d, d.r * 2)) {
      const t = ZOMBIES[z.type], m = dist(z, d);
      if (!t.boss && m > 6) g.move(z, (d.x - z.x) / m * Math.min(m, 190 * dt), (d.y - z.y) / m * Math.min(m, 190 * dt), t.r);
    }
    if (d.life > dt) return;
    for (const z of inside) g.hit(z, d.dmg, d.owner);
    g.fx.push(['q', Math.round(d.x), Math.round(d.y), d.r]);
  },
};

const FROM = { [DEVICE.ink]: 'ink', [DEVICE.wave]: 'stamp', [DEVICE.gate]: 'gate', [DEVICE.jack]: 'jack', [DEVICE.qr]: 'qr', [DEVICE.parcel]: 'parcel', [DEVICE.drone]: 'drone', [DEVICE.printer]: 'printer' };
export function moveDevices(g, alive, dt) {
  // Les appareils créés pendant ce tour (nouvelle flaque, petits colis) s'ajoutent à la fin de la liste.
  const now = g.devices, offline = running(g, EVENT.wifi);
  for (let i = 0, n = now.length; i < n; i++) {
    // Sans Wi-Fi, portiques et drones attendent sur place, sans s'user.
    if (offline && (now[i].kind === DEVICE.gate || now[i].kind === DEVICE.drone) && now[i].owner.alive) continue;
    using(g, FROM[now[i].kind], now[i].kind === DEVICE.gate ? null : now[i].kind === DEVICE.jack ? now[i].a : now[i]); MOVES[now[i].kind](g, now[i], dt); now[i].life -= dt;
  }
  g.devices = now.filter(d => d.life > 0);
  for (const d of now) if (d.life <= 0 && LASTING.includes(d.kind) && isUltimate(d.owner, 'battery')) blast(g, d.owner, d.x, d.y, BURST.r, BURST.dmg, 2);
  // Film ultime : un zombie emballé éclate au bout d'une seconde, ou dès qu'il est éliminé.
  for (let again = true; again;) {
    again = false;
    for (const z of g.zombies) {
      if (!z.pop || (z.hp > 0 && z.pop.at > g.time)) continue;
      const { p } = z.pop;
      z.pop = undefined; again = true;
      blast(g, p, z.x, z.y, 85, 34, 3);
    }
  }
}

export function deviceView(d) {
  const r = Math.round;
  return [d.id, r(d.x * 10) / 10, r(d.y * 10) / 10, d.kind, r(d.a * 100) / 100, d.r ?? d.len ?? 0, d.full ? r((1 - d.life / d.full) * 100) : 0];
}
