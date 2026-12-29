// Un combat différent pour chaque boss, sauf Bruno qui garde le sien : la réunion obligatoire d'Effrédéric, les os de Fabrice,
// les hologrammes et la sieste de Samuel, les trois phases de Cryptophe. bosses.js donne l'ordre des attaques.
import { PLAYER, WORLD, ZOMBIES, BONE, COPY, GUARD, GHOST, FIRST_BOSS, clamp } from './shared.js';
import { RARE, YETI, LAVEUR, RARES } from './bosses.js';
import { YETI_ATTACKS, yetiActs, yetiSoak, stepYeti, yetiView } from './yeti.js';
import { safeArea, inFire } from './events.js';
import { alone, count, spread, near, clear, lane, thingView, THING } from './fight-kit.js';
import { DEPOT } from './fights-depot.js';
import { FROID } from './fights-froid.js';
import { ARENE } from './fights-arene.js';
import { CAVERNE } from './fights-caverne.js';
import { SERVEURS } from './fights-serveurs.js';
import { LAVAGE } from './laveur.js';
import { ROUTIERS } from './fights-route.js';
import { BUREAUX } from './fights-tour.js';
import { LIVRAISON } from './fights-livraison.js';
import { TIP } from './tips.js';
export { TIP, TIPS, ORDERS, HINTS, SOON_NAMES, advice } from './tips.js';

// Les boss de l'entrepôt et de la chambre froide : chacun a son combat, dans fights-depot.js et fights-froid.js. Les arènes : fights-arene.js et fights-caverne.js.
export const FIGHTS = { ...DEPOT, ...FROID, ...ARENE, ...CAVERNE, ...SERVEURS, [LAVEUR]: LAVAGE, ...ROUTIERS, ...BUREAUX, ...LIVRAISON };
const HURT = 2; // dégâts multipliés quand un boss est assommé

export const MEETING = { r: 215, loss: 0.4, time: n => alone(n, 7, 5.5) };
export const BONES = { r: 20, max: n => Math.min(9, 3 + n), wait: n => alone(n, 6, 4), chew: n => alone(n, 4, 3), heal: n => alone(n, 0.03, 0.045), total: 0.3, blast: 48 };
export const HOLO = { copies: 3, ring: 260, hide: 1.4, last: 11, fuse: 0.8, blast: 115, dmg: 20 };
export const NAP = { time: 5, harm: 2 };
// Samuel est à 80 % : il se bat du lundi au jeudi, disparaît le vendredi et revient plus rapide le lundi.
export const WEEK = { day: 5.5, off: 6.5, faster: 0.13, max: 1.5, every: n => alone(n, 1.5, 1.1), speed: 225, dmg: 7 };
export const DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven'];
export const LAST = { ghosts: 0.7, giant: 0.35, size: 1.5, guards: n => Math.min(7, 1 + n), haunt: 14, r: n => 330 + 15 * n, wait: 3, close: n => alone(n, 40, 28), burn: 8 };
// Gryzzly et le Yétiquette : trois parties sur dix, à l'une de ces vagues.
export const GRYZZLY = { chance: 0.3, waves: [4, 5, 7, 8] };
export const rareWave = (random, map) => { const k = random(), w = random(); return RARES[map] && k < GRYZZLY.chance ? GRYZZLY.waves[(w * GRYZZLY.waves.length) | 0] : 0; };
// Déclarez vos heures ! Une tâche par joueur, une case par tâche. again : temps rendu après un refus ; reward : élan de l'équipe une fois Gryzzly battu.
export const HOURS = { r: 78, dist: 235, time: n => alone(n, 8, 6.5), again: 4.5, refuse: 0.3, faster: 0.1, max: 1.5, angry: 6, reward: 30, speed: 1.2 };
export const TASKS = [
  { text: 'Réunion : 0,25 h', box: 'Réunion', on: 'bleue', color: '#3b8bff' }, { text: 'Support : 1,5 h', box: 'Support', on: 'orange', color: '#ff9430' },
  { text: 'Trajet : 2 h', box: 'Trajet', on: 'verte', color: '#2fbf71' }, { text: 'Mails : 0,75 h', box: 'Mails', on: 'rose', color: '#ff5aa5' },
  // Celles du Maître du Temps, quatre par quatre aussi.
  { text: 'Temps passé à déclarer ton temps : 2 h', box: 'Déclaration', on: 'bleue', color: '#3b8bff' }, { text: 'Réunion pour préparer la réunion : 1,5 h', box: 'Réunion', on: 'orange', color: '#ff9430' },
  { text: 'Attendre que le logiciel charge : 3 h', box: 'Chargement', on: 'verte', color: '#2fbf71' }, { text: 'Chercher le bon code projet : 45 min', box: 'Code projet', on: 'rose', color: '#ff5aa5' },
];
// Attaques propres à chaque fantôme, dans l'ordre des boss.
const HAUNT = [[['ducks', 3], ['fan', 1.8]], [['dash', 1.6]], [['fan', 1.4], ['ring', 2]], [['blink', 1], ['ring', 1.8]]];

const minions = [BONE, COPY, GUARD, GHOST];
export function openFight(g) {
  const b = g.boss, n = b.type - FIRST_BOSS;
  g.fight = { n, phase: 1, meeting: null, healed: 0, nap: 0, holo: 0, ghost: 0, next: 0, area: null, hours: null, missing: 0, late: 0, angry: 0, week: 1, clock: 0, away: null, wind: null, daze: 0, melt: 0 };
  FIGHTS[n]?.open(g.fight, g, b);
  if (n === 4) {
    for (let i = 0, k = LAST.guards(g.team); i < k; i++) g.add(GUARD, near(g, b, 80, spread(k, i)));
    b.shield = true;
  }
}
// Le boss est battu : ses os, ses copies, ses gardes et ses fantômes disparaissent avec lui.
export function closeFight(g) {
  for (const z of g.zombies) if (minions.includes(z.type)) z.hp = 0;
  FIGHTS[g.fight?.n]?.close?.(g, g.fight);
  for (const p of g.players.values()) { p.windy = false; p.held = 0; }
  g.fight = null;
}

// Attaques spéciales, appelées par bossActs. p : le joueur le plus proche.
export const SPECIAL = {
  ...YETI_ATTACKS, ...Object.assign({}, ...Object.values(FIGHTS).map(k => k.attacks)),
  // Une réunion à mi-chemin de l'équipe : dehors à la fin, on perd beaucoup de vie ; dedans, il fonce dans le tas.
  meeting(g, z) {
    const up = [...g.players.values()].filter(p => p.alive), a = g.random() * Math.PI * 2, d = 260;
    const x = up.reduce((s, p) => s + p.x, 0) / up.length + Math.cos(a) * d, y = up.reduce((s, p) => s + p.y, 0) / up.length + Math.sin(a) * d, time = MEETING.time(g.team);
    g.fight.meeting = { ...clear(g, clamp(x, MEETING.r, WORLD.w - MEETING.r), clamp(y, MEETING.r, WORLD.h - MEETING.r), 70), left: time, total: time };
    g.fx.push(['j', Math.round(z.x), Math.round(z.y)]);
  },
  // Des os tombent autour des joueurs et restent plantés dans le sol.
  bones(g) {
    const up = [...g.players.values()].filter(p => p.alive), room = BONES.max(g.team) - count(g, BONE) - g.zones.filter(q => q.bone).length;
    for (let i = 0; i < Math.min(room, 2 + g.team); i++) {
      const p = up[i % up.length], a = g.random() * Math.PI * 2, d = 90 + g.random() * 150;
      g.zones.push({ id: g.nextId++, ...clear(g, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, BONES.r + 8), r: BONES.blast, left: 1.1, dmg: 9, bone: true });
    }
  },
  // Quatre Samuel apparaissent en cercle, un seul est le vrai.
  holo(g, z, p) {
    const start = g.random() * Math.PI * 2, k = HOLO.copies + 1, real = (g.random() * k) | 0;
    g.rings.push([Math.round(z.x), Math.round(z.y), 90, 1]);
    for (let i = 0; i < k; i++) {
      const at = near(g, p, HOLO.ring, spread(k, i, start)), o = i === real ? z : g.add(COPY, at);
      if (o) { o.x = at.x; o.y = at.y; o.ready = g.time + HOLO.hide; }
    }
    g.fight.holo = HOLO.last;
  },
  nap(g) { g.fight.nap = NAP.time; },
  // Une fiche pour chaque joueur, quatre cases au sol autour de l'équipe.
  hours(g) {
    const up = [...g.players.values()].filter(p => p.alive), m = HOURS.dist + HOURS.r + 20, start = g.random() * Math.PI * 2, time = HOURS.time(g.team);
    if (g.fight.n !== RARE || g.fight.hours || !up.length) return;
    const x = clamp(up.reduce((s, p) => s + p.x, 0) / up.length, m, WORLD.w - m), y = clamp(up.reduce((s, p) => s + p.y, 0) / up.length, m, WORLD.h - m);
    g.fight.hours = { left: time, total: time, boxes: TASKS.map((_, i) => { const a = spread(4, i, start); return clear(g, x + Math.cos(a) * HOURS.dist, y + Math.sin(a) * HOURS.dist, 34); }), who: new Map(up.map(p => [p.id, (g.random() * 4) | 0])), refused: new Set() };
  },
};

// Un os touche le sol : il devient un obstacle qu'il faut casser.
export function plant(g, q) {
  const z = g.fight?.n === 2 && g.add(BONE, q);
  if (z) { z.ax = q.x; z.ay = q.y; z.age = 0; }
}

// Avant les attaques d'un boss. Renvoie true s'il ne se déplace pas tout seul, false s'il marche sans attaquer, undefined sinon.
export function fightActs(g, z, dt, p) {
  const f = g.fight, n = g.team;
  if (z.type === COPY) return !(g.time > z.ready);
  if (z.type === GHOST && (z.left -= dt) <= 0) { z.hp = 0; g.rings.push([Math.round(z.x), Math.round(z.y), 60, 1]); return true; }
  if (!f || z !== g.boss) return undefined;
  if (f.n === YETI) return yetiActs(g, f, z, dt);
  const own = FIGHTS[f.n];
  if (own && f.daze > 0) { f.daze -= dt; return true; }
  if (f.nap > 0) { f.nap -= dt; return true; }
  if (f.holo > 0) { // le temps de l'illusion, le vrai se comporte comme ses copies
    f.holo -= dt;
    if (!count(g, COPY)) f.holo = Math.min(f.holo, 0.6);
    if (f.holo <= 0) { for (const o of g.zombies) if (o.type === COPY) o.hp = 0; z.next = 1; }
    return !(g.time > z.ready);
  }
  if (own) return own.acts?.(g, f, z, dt, p);
  if (f.n === 2 && !(z.warn > 0 || z.dash > 0)) {
    // Il va ronger l'os le plus proche, une fois celui-ci planté depuis assez longtemps.
    if (!(z.goal?.hp > 0)) { z.goal = null; z.chew = 0; let best = Infinity; for (const o of g.zombies) if (o.type === BONE && o.hp > 0 && o.age > BONES.wait(n)) { const d = Math.hypot(o.x - z.x, o.y - z.y); if (d < best) { best = d; z.goal = o; } } z.hunt = 0; }
    const o = z.goal; if (!o) return undefined;
    if (z.hunt % 1 < dt) g.flow([o], g.scent);
    if ((z.hunt += dt) > 12) { o.age = -8; z.goal = null; z.chew = 0; return undefined; } // hors d'atteinte : il y renonce un moment
    if (Math.hypot(o.x - z.x, o.y - z.y) > ZOMBIES[z.type].r + BONES.r + 10) return false;
    if ((z.chew += dt) >= BONES.chew(n)) {
      const gain = Math.min(z.max - z.hp, z.max * BONES.heal(n), z.max * BONES.total - f.healed);
      if (gain > 0) { z.hp += gain; f.healed += gain; g.fx.push(['h', Math.round(z.x), Math.round(z.y), Math.round(gain)]); }
      o.hp = 0; z.goal = null; z.chew = 0; z.next = Math.max(z.next, 0.8);
    }
    return true;
  }
  if (f.meeting && !(z.warn > 0 || z.dash > 0)) z.next = Math.min(z.next, 1.1); // pendant la réunion, il enchaîne les charges
  return undefined;
}
// L'attaque suivante d'un boss : [nom, délai].
export function nextAttack(g, z) {
  const f = g.fight, only = z === g.boss && FIGHTS[f?.n]?.next?.(f); if (only) return only;
  const list = z.type === GHOST ? HAUNT[z.s] : f && z === g.boss ? (f.meeting ? [['dash', 1.1]] : f.angry > 0 ? [['dash', 0.7]] : ZOMBIES[z.type].phases?.[f.phase - 1]) : null;
  const l = list ?? ZOMBIES[z.type].attacks;
  return l[z.step++ % l.length];
}

// Dégâts réellement reçus : bouclier, sommeil, et paliers du dernier boss, qui ne change pas de phase deux fois d'un coup.
export function soak(g, z, loss, p) {
  if (z.type === COPY) { // toucher une copie la fait exploser
    if (g.time > z.ready) { z.hp = 0; g.zones.push({ id: g.nextId++, x: z.x, y: z.y, r: HOLO.blast, left: HOLO.fuse, dmg: HOLO.dmg }); }
    return 0;
  }
  const f = g.fight;
  if (!f || z !== g.boss) return loss;
  const own = FIGHTS[f.n]; if (own && f.daze > 0) loss *= HURT;
  if (own) return f.holo > 0 && !(g.time > z.ready) ? 0 : own.soak?.(f, loss, g, z, p) ?? loss;
  if (f.n === 3) return f.holo > 0 && !(g.time > z.ready) ? 0 : loss * (f.nap > 0 ? NAP.harm : 1);
  if (f.n === YETI) return yetiSoak(f, loss);
  if (f.n !== 4) return loss;
  if (z.shield) return 0;
  const floor = f.phase === 1 ? LAST.ghosts : f.phase === 2 ? LAST.giant : 0;
  return floor ? Math.max(0, Math.min(loss, z.hp - z.max * floor)) : loss;
}

// À chaque pas, après les déplacements des zombies.
export function stepFight(g, alive, dt) {
  const f = g.fight, b = g.boss;
  if (!f || !b || b.hp <= 0) return;
  for (const z of g.zombies) {
    if (z.type === BONE) z.age += dt;
    if (z.type === COPY && z.hp > 0 && alive.some(p => p.alive && Math.hypot(p.x - z.x, p.y - z.y) < ZOMBIES[COPY].r + PLAYER.r + 4)) soak(g, z, 1);
  }
  if (f.meeting && (f.meeting.left -= dt) <= 0) {
    const m = f.meeting; f.meeting = null; g.rings.push([Math.round(m.x), Math.round(m.y), MEETING.r, 5]);
    for (const p of alive) if (p.alive && Math.hypot(p.x - m.x, p.y - m.y) > MEETING.r) { g.lose(p, p.maxHp * MEETING.loss); g.fx.push(['a', Math.round(p.x), Math.round(p.y)]); }
  }
  FIGHTS[f.n]?.step?.(g, f, b, alive, dt);
  if (f.n === 3) fourDays(g, f, b, alive, dt);
  if (f.n === 4) lastFight(g, f, b, alive, dt);
  if (f.n === RARE) timesheet(g, f, b, alive, dt);
  if (f.n === YETI) stepYeti(g, f, b, alive, dt);
}
// Chacun rejoint la case de sa tâche. Une saisie peut être refusée une fois ; celles qui manquent à la fin le rendent plus rapide, puis furieux.
function timesheet(g, f, b, alive, dt) {
  if (f.angry > 0) f.angry -= dt;
  const h = f.hours; if (!h) return;
  const say = (code, p) => g.fx.push([code, Math.round(p.x), Math.round(p.y)]);
  h.left -= dt;
  let open = 0;
  for (const p of alive) {
    const t = h.who.get(p.id); if (!p.alive || !(t >= 0)) continue;
    if (Math.hypot(p.x - h.boxes[t].x, p.y - h.boxes[t].y) > HOURS.r) { open++; continue; }
    if (!h.refused.has(p.id) && g.random() < HOURS.refuse) {
      h.refused.add(p.id); h.who.set(p.id, (t + 1 + ((g.random() * 3) | 0)) % 4); open++; say('hn', p);
      h.left = Math.max(h.left, HOURS.again); h.total = Math.max(h.total, h.left);
    } else { h.who.set(p.id, -1); say('ho', p); }
  }
  if (open && h.left > 0) return;
  for (const p of alive) if (p.alive && h.who.get(p.id) >= 0) { f.missing++; f.late++; say('hu', p); }
  f.hours = null; b.quick = Math.min(HOURS.max, 1 + HOURS.faster * f.late);
  if (f.missing >= Math.max(2, g.team)) { f.missing = 0; f.angry = HOURS.angry; b.next = Math.min(b.next, 0.4); say('ha', b); }
}
// La semaine avance. Le vendredi, il quitte la salle : plus rien à viser, seulement des messages d'absence à esquiver.
function fourDays(g, f, b, alive, dt) {
  f.clock += dt;
  if (!f.away) {
    if (f.clock < WEEK.day * 4 || f.holo > 0 || f.nap > 0) return; // il finit d'abord son illusion ou sa sieste
    f.away = { x: b.x, y: b.y, next: 1.2 }; f.clock = 0;
    g.zombies = g.zombies.filter(z => z !== b); g.fx.push(['k', Math.round(b.x), Math.round(b.y)]); g.rings.push([Math.round(b.x), Math.round(b.y), 80, 1]);
    return;
  }
  const up = alive.filter(p => p.alive);
  if (f.clock < WEEK.off - 1 && (f.away.next -= dt) <= 0 && up.length) {
    f.away.next = WEEK.every(g.team);
    const send = (x, y, a) => g.shots.push({ id: g.nextId++, x, y, a, speed: WEEK.speed, kind: 5, life: 4, dmg: WEEK.dmg });
    for (const p of up) { // trois messages de front, venus d'un côté au hasard
      const a = g.random() * Math.PI * 2, x = p.x - Math.cos(a) * 430, y = p.y - Math.sin(a) * 430;
      for (const u of [-1, 0, 1]) send(x - Math.sin(a) * u * 95, y + Math.cos(a) * u * 95, a);
    }
    for (let i = 0, k = g.random(); i < 6; i++) send(f.away.x, f.away.y, spread(6, i, k));
  }
  if (f.clock < WEEK.off) return;
  Object.assign(b, { x: f.away.x, y: f.away.y, next: 1.2, step: 0, quick: Math.min(WEEK.max, 1 + WEEK.faster * f.week) });
  f.away = null; f.clock = 0; f.week++; g.zombies.push(b); g.rings.push([Math.round(b.x), Math.round(b.y), 90, 1]);
}
function lastFight(g, f, b, alive, dt) {
  if (f.phase === 1) {
    if (b.shield && !count(g, GUARD)) { b.shield = false; g.rings.push([Math.round(b.x), Math.round(b.y), 120, 1]); }
    if (b.hp <= b.max * LAST.ghosts + 0.01) { f.phase = 2; f.next = 1; b.step = 0; }
  } else if (f.phase === 2) {
    // Les quatre autres boss reviennent en fantômes, un par un.
    const there = count(g, GHOST);
    if (!there && f.ghost < 4 && (f.next -= dt) <= 0) {
      const p = alive.find(q => q.alive); if (!p) return;
      const z = g.add(GHOST, near(g, p, 300, g.random() * Math.PI * 2));
      if (z) { Object.assign(z, { s: f.ghost++, next: 1.4, step: 0, warn: 0, dash: 0, left: LAST.haunt }); f.next = 1.5; g.rings.push([Math.round(z.x), Math.round(z.y), 90, 1]); }
    }
    b.shield = b.hp <= b.max * LAST.giant + 0.01 && (there > 0 || f.ghost < 4);
    if (f.ghost === 4 && !there && b.hp <= b.max * LAST.giant + 0.01) {
      const up = alive.filter(p => p.alive); if (!up.length) return;
      const r = LAST.r(g.team), x = up.reduce((s, p) => s + p.x, 0) / up.length, y = up.reduce((s, p) => s + p.y, 0) / up.length;
      f.phase = 3; f.area = { ...clear(g, clamp(x, r, WORLD.w - r), clamp(y, r, WORLD.h - r), 70), r, k: 0, t: 0 };
      b.big = LAST.size; b.s = 1; b.step = 0; b.next = 1.5; b.shield = false; g.rings.push([Math.round(b.x), Math.round(b.y), 200, 1]);
    }
  } else {
    const a = f.area; a.t += dt; a.k = clamp((a.t - LAST.wait) / LAST.close(g.team), 0, 1);
    const s = safeArea(a.x, a.y, a.r, a.k);
    for (const p of alive) if (p.alive && inFire(s, p.x, p.y)) g.lose(p, p.maxHp / LAST.burn * dt);
  }
}

// Le prochain grand pouvoir d'un boss d'arène, et dans combien de secondes.
function soon(g, own, b) {
  const f = g.fight, list = ZOMBIES[b.type].phases[f.phase - 1]; let wait = Math.max(0, b.next);
  if (f.rewind || f.sleep) return 0;
  for (let i = 0; i < list.length; i++) { const [name, delay] = list[(b.step + i) % list.length]; if (own.big[name]) return [own.big[name], Math.ceil(wait)]; wait += delay / (b.quick ?? 1); }
  return 0;
}

// Ce que les joueurs doivent savoir : consigne, secondes restantes, réunion, zone qui se referme.
export function fightView(g) {
  const v = viewOf(g), b = g.boss; if (!v || !(b.warn > 0)) return v;
  // Toute charge montre sa bande rouge, même celle d'un boss qui n'a pas la sienne.
  if (!v[7]?.some(q => q[1] === THING.lane)) { (v[7] ||= []).push(thingView(lane(b, g.fight.n === YETI ? 730 : 430, ZOMBIES[b.type].r))); v[0] ||= TIP.dash; }
  return v;
}
function viewOf(g) {
  const f = g.fight, b = g.boss; if (!f || !b) return undefined;
  const m = f.meeting, a = f.area, r = Math.round;
  const hours = f.hours ? [r(f.hours.left / f.hours.total * 1000) / 1000, f.hours.boxes.map(q => [r(q.x), r(q.y)]), [...f.hours.who], (f.hours.set ?? 0) * 4] : 0; // le dernier : première tâche de la série
  const own = FIGHTS[f.n]; if (own) return [f.daze > 0 ? f.n === 15 ? TIP.hot : TIP.dazed : own.tip?.(f, b) ?? 0, Math.max(0, Math.ceil(own.left?.(f) ?? 0)), 0, 0, 0, hours, [r(((own.scale?.(f) ?? 1) - 1) * 100), 0, r((own.melt?.(f) ?? 0) * 100)], (own.things?.(g, f, b) ?? []).map(thingView), own.duty?.(f, g) || 0, own.big ? soon(g, own, b) : 0];
  const bones = f.n === 2 && count(g, BONE);
  const tip = f.n === YETI ? (f.wind ? TIP.wind : f.daze > 0 ? TIP.dazed : b.warn > 0 || b.dash > 0 ? TIP.slide : f.melt > 0.25 ? TIP.melt : TIP.tags) : f.hours ? TIP.hours : f.angry > 0 ? TIP.angry : f.away ? TIP.friday : m ? TIP.meeting : f.n === 2 && b.chew > 0 ? TIP.chew : bones ? TIP.bones : f.holo > 0 ? TIP.holo : f.nap > 0 ? TIP.nap : f.n === 4 ? (f.phase === 1 ? (b.shield ? TIP.shield : 0) : f.phase === 2 ? TIP.ghosts : TIP.area) : 0;
  return [tip, Math.max(0, Math.ceil(m?.left ?? f.hours?.left ?? (tip === TIP.nap ? f.nap : f.away ? WEEK.off - f.clock : 0))), m ? [r(m.x), r(m.y), MEETING.r, r(m.left / m.total * 1000) / 1000] : 0, a ? [r(a.x), r(a.y), a.r, r(a.k * 10000) / 10000] : 0, f.n === 3 ? [f.away ? 4 : Math.min(3, (f.clock / WEEK.day) | 0), f.week, f.away ? 1 : 0, r(f.away?.x ?? 0), r(f.away?.y ?? 0)] : 0,
    hours, f.n === YETI ? yetiView(f) : 0];
}
// État d'un boss pour son dessin : 5 il dort, 6 bouclier, 7 il ronge, 8 il apparaît, 9 il est furieux, 12 il est assommé, 13 il souffle, 14 il glisse ou charge, 15 il parle à la radio, 16 il aspire, 17 il s'affaire, 18 il arrête le temps, 19 il le remonte, 20 il va rugir.
export function mood(g, z) {
  const f = g.fight;
  if (z.type === COPY) return g.time > z.ready ? 0 : 8;
  if (!f || z !== g.boss) return 0;
  const own = FIGHTS[f.n]; if (own) return f.daze > 0 ? 12 : f.holo > 0 && !(g.time > z.ready) ? 8 : own.mood?.(f, z) ?? 0;
  if (f.n === YETI) return f.daze > 0 ? 12 : f.wind ? 13 : z.dash > 0 ? 14 : 0;
  return f.angry > 0 ? 9 : f.nap > 0 ? 5 : z.shield ? 6 : z.chew > 0 ? 7 : f.holo > 0 && !(g.time > z.ready) ? 8 : 0;
}
// Les os plantés arrêtent les joueurs et les zombies.
export function bump(o, r, bones, move) {
  for (const b of bones) { const dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy), min = r + BONES.r; if (d < min) move(o, (d ? dx / d : 1) * (min - d), (d ? dy / d : 0) * (min - d), r); }
}
