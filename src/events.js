// Les événements surprises. Chacun arrive une fois avant que l'un d'eux ne revienne, jamais pendant un boss.
import { PLAYER, WORLD, clamp } from './shared.js';
import { spotIn } from './tour.js';

export const EVENT = { wifi: 0, blackout: 1, inventory: 2, delivery: 3, drill: 4, coffee: 5 };
export const EVENTS = [
  { name: 'Panne de Wi-Fi', time: 5, text: 'Puces RFID, portiques et drones sont hors service.' },
  { name: 'Coupure de courant', time: 16, text: "On ne voit plus qu'autour de soi. Restez groupés !" },
  { name: 'Inventaire surprise', time: 25, text: 'Ramassez tous les post-it bleus avant la fin.', win: 'Inventaire complet ! Un donut pour chacun.', lose: 'Inventaire incomplet.' },
  { name: 'Livraison express', time: 45, text: 'Éliminez les gardiens, puis touchez le colis.', win: "Colis ouvert : un niveau de plus pour l'équipe !", lose: 'Le colis est reparti au dépôt.' },
  { name: 'Exercice incendie', time: 25, text: 'Le feu se referme ! Tous au point de rassemblement.', win: 'Feu éteint, équipe au complet : tout le monde est soigné !', lose: 'Rassemblement manqué.' },
  { name: 'Pause café', time: 10, text: 'Aucun nouveau zombie. Soufflez un peu.' },
];
export const RFID = ['chip', 'gate', 'drone']; // armes coupées par la panne de Wi-Fi
export const SIGHT = 250; // ce qu'un joueur voit autour de lui pendant la coupure de courant
const FIRST = 40, REST = [32, 24]; // délai avant le premier, puis entre deux : base et part de hasard
const GUARDED = 270;
// Exercice incendie : rayon du point de rassemblement, secondes avant que le feu n'avance, secondes pour se refermer,
// et temps passé dans les flammes qui suffit à vider toute la vie d'un joueur.
// slow : part de leur vitesse que gardent les zombies et les boss dans les flammes.
export const DRILL = { r: 120, wait: 2, close: 18, hold: 1, burn: 5, slow: 0.5 };

// Zone encore épargnée par le feu : toute la salle au départ (k = 0), le cercle de rassemblement à la fin (k = 1).
export function safeArea(x, y, r, k) {
  const mix = (a, b) => a + (b - a) * k;
  return { l: mix(0, x - r), t: mix(0, y - r), r: mix(WORLD.w, x + r), b: mix(WORLD.h, y + r), c: r * k }; // c : arrondi des coins
}
export const inFire = (s, x, y) => Math.hypot(x - clamp(x, s.l + s.c, s.r - s.c), y - clamp(y, s.t + s.c, s.b - s.c)) > s.c + 1e-6;

export const running = (g, kind) => g.event?.kind === kind;
// Zone sans feu pendant l'exercice, sinon rien.
export const refuge = g => running(g, EVENT.drill) ? safeArea(g.event.x, g.event.y, g.event.r, g.event.k) : null;
export const firstDelay = () => FIRST;

// Un point libre, à une distance donnée d'un joueur debout pris au hasard.
function spot(g, alive, min, max, r) {
  if (g.tw) return spotIn(g, r);
  const p = alive[(g.random() * alive.length) | 0];
  for (let i = 0; i < 30; i++) {
    const a = g.random() * Math.PI * 2, d = min + g.random() * (max - min);
    const at = { x: clamp(p.x + Math.cos(a) * d, r + 30, WORLD.w - r - 30), y: clamp(p.y + Math.sin(a) * d, r + 30, WORLD.h - r - 30) };
    if (Math.hypot(at.x - p.x, at.y - p.y) < min * 0.7) continue;
    if (g.obstacles.every(f => at.x < f.x - r || at.x > f.x + f.w + r || at.y < f.y - r || at.y > f.y + f.h + r)) return at;
  }
  const at = { x: p.x, y: p.y }; g.move(at, 0, 0, r); // très encombré : au plus près du joueur
  return at;
}

const START = {
  [EVENT.inventory](g, e, alive) {
    e.total = 10 + 4 * alive.length; e.n = 0;
    const v = Math.max(1, Math.ceil(g.xpNeeded() * 0.6 / e.total));
    for (let i = 0; i < e.total; i++) g.gems.push({ id: g.nextId++, ...spot(g, alive, 90, 480, 24), v, count: true });
  },
  [EVENT.delivery](g, e, alive) {
    Object.assign(e, spot(g, alive, 420, 620, 60)); e.total = 4 + 2 * g.team; e.n = 0;
    e.guards = [];
    for (let i = 0; i < e.total; i++) {
      const a = i / e.total * Math.PI * 2, z = g.add(i === 0 && g.wave >= 4 ? 2 : i % 3 ? 0 : 1, { x: e.x + Math.cos(a) * 75, y: e.y + Math.sin(a) * 60 });
      if (z) { z.guard = { x: e.x, y: e.y }; e.guards.push(z); }
    }
    e.total = e.guards.length;
  },
  [EVENT.drill](g, e, alive) { Object.assign(e, spot(g, alive, 350, 650, 70)); e.r = DRILL.r; e.held = 0; e.k = 0; },
};

// Chaque suite renvoie true quand l'équipe a réussi.
const STEP = {
  [EVENT.inventory](g, e) { e.n = e.total - g.gems.filter(o => o.count).length; return e.n >= e.total; },
  [EVENT.delivery](g, e, alive) {
    e.n = e.guards.filter(z => z.hp <= 0).length;
    return e.n >= e.total && alive.some(p => p.alive && Math.hypot(p.x - e.x, p.y - e.y) < PLAYER.r + 34);
  },
  [EVENT.drill](g, e, alive, dt) {
    e.k = clamp((EVENTS[EVENT.drill].time - e.left - DRILL.wait) / DRILL.close, 0, 1);
    const area = refuge(g);
    for (const p of alive) if (p.alive && inFire(area, p.x, p.y)) g.lose(p, p.maxHp / DRILL.burn * dt);
    const up = alive.filter(p => p.alive);
    e.n = up.filter(p => Math.hypot(p.x - e.x, p.y - e.y) <= e.r).length; e.total = up.length;
    e.held = e.k === 1 && e.n === e.total && e.n ? e.held + dt : 0;
    return e.held >= DRILL.hold;
  },
};
const REWARD = {
  [EVENT.inventory](g, e, alive) { for (const p of alive) if (p.alive) g.donuts.push({ id: g.nextId++, x: clamp(p.x + 45, 30, WORLD.w - 30), y: p.y, life: 60 }); },
  [EVENT.delivery](g) { g.level++; g.pending++; },
  [EVENT.drill](g, e, alive) { for (const p of alive) if (p.alive) { const gain = Math.round(p.maxHp - p.hp); p.hp = p.maxHp; if (gain) g.fx.push(['h', Math.round(p.x), Math.round(p.y), gain]); } },
};

// Sans arme de secours, une panne de Wi-Fi laisserait un joueur sans défense : elle attend.
const allowed = (g, kind, alive, UP, weapons) => !(g.tw && [EVENT.blackout, EVENT.delivery, EVENT.drill].includes(kind)) && !(g.road && kind !== EVENT.wifi && kind !== EVENT.coffee) && !(g.srv && (kind === EVENT.blackout || kind === EVENT.drill)) && (kind !== EVENT.wifi || alive.every(p => weapons.some(k => !RFID.includes(k) && p.up[UP[k]])));

export function startEvent(g, kind, alive) {
  g.event = { kind, left: EVENTS[kind].time };
  START[kind]?.(g, g.event, alive);
}

export function stepEvents(g, alive, dt, UP, weapons) {
  const e = g.event;
  if (!e) {
    if (g.boss || g.tw?.exit > 0 || g.bossDue >= 0 || (g.eventIn -= dt) > 0) return;
    if (!g.eventBag.length) g.eventBag = EVENTS.map((_, i) => i).map(i => [g.random(), i]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
    const at = g.eventBag.findIndex(k => allowed(g, k, alive, UP, weapons));
    if (at < 0) { g.eventIn = 5; g.eventBag = []; return; }
    startEvent(g, g.eventBag.splice(at, 1)[0], alive);
    return;
  }
  e.left -= dt;
  const won = STEP[e.kind]?.(g, e, alive, dt) ?? false;
  if (!won && e.left > 0) return;
  if (won) REWARD[e.kind](g, e, alive);
  g.gems = g.gems.filter(o => !o.count);
  for (const z of e.guards ?? []) z.guard = null;
  if (EVENTS[e.kind].win) g.fx.push(['v', e.kind, won ? 1 : 0]);
  g.event = null; g.eventIn = REST[0] + g.random() * REST[1];
}

// Un gardien reste près du colis tant qu'aucun joueur n'approche et qu'on ne l'a pas touché.
export function onGuard(z, gap) {
  if (!z.guard) return false;
  if (gap < GUARDED || z.hp < z.max) { z.guard = null; return false; }
  return true;
}

export const eventView = e => e && [e.kind, Math.ceil(e.left), Math.round(e.x ?? 0), Math.round(e.y ?? 0), e.r ?? 0, e.n ?? 0, e.total ?? 0, Math.round((e.k ?? 0) * 1000) / 1000];
