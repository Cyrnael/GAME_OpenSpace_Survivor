// Le combat du Yétiquette, boss rare de la chambre froide : étiquettes qui gèlent, blizzard, glissade, et la chaleur qui le fait fondre.
import { PLAYER, WORLD, ZOMBIES, clamp } from './shared.js';
import { PRINTER } from './maps.js';
import { tag } from './cold.js';

export const YETI_FIGHT = { shots: 5, speed: 245, wait: 1.3, blow: 4.2, push: 170, chill: 0.02, shelter: 190, slide: 1.3, rush: 560, aim: 0.95, daze: 4, harm: 2, heat: 330, melt: 5, freeze: 14, small: 0.38, weak: 0.7 };
const Y = YETI_FIGHT;

export const YETI_ATTACKS = {
  tags(g, z, p) {
    const up = [...g.players.values()].filter(o => o.alive), others = up.filter(o => o !== p), goals = [p, ...others.sort(() => g.random() - 0.5).slice(0, up.length > 5 ? 2 : up.length > 2 ? 1 : 0)];
    for (const o of goals) { const a = Math.atan2(o.y - z.y, o.x - z.x); for (let i = 0; i < Y.shots; i++) g.shots.push({ id: g.nextId++, x: z.x, y: z.y, a: a + (i - (Y.shots - 1) / 2) * 0.24, speed: Y.speed, kind: 7, life: 4, dmg: 4, tag: true }); }
  },
  blizzard(g, z) {
    const up = [...g.players.values()].filter(o => o.alive); if (!up.length) return;
    g.fight.wind = { a: Math.atan2(up.reduce((s, p) => s + p.y, 0) / up.length - z.y, up.reduce((s, p) => s + p.x, 0) / up.length - z.x), left: Y.wait + Y.blow };
  },
  slide(g, z, p) { z.a = Math.atan2(p.y - z.y, p.x - z.x); z.warn = Y.aim; },
};

// Abrité : un meuble se trouve tout près, du côté d'où vient le vent.
export function sheltered(obstacles, p, a) {
  for (let d = PLAYER.r + 6; d < Y.shelter; d += 18) { const x = p.x - Math.cos(a) * d, y = p.y - Math.sin(a) * d; if (obstacles.some(f => x > f.x && x < f.x + f.w && y > f.y && y < f.y + f.h)) return true; }
  return false;
}
export const blowing = f => f?.wind && f.wind.left <= Y.blow;

// true : il ne marche pas tout seul.
export function yetiActs(g, f, z, dt) {
  if (f.daze > 0) { f.daze -= dt; return true; }
  if (f.wind) return true;
  if (z.warn > 0) { if ((z.warn -= dt) <= 0) z.dash = Y.slide; return true; }
  if (!(z.dash > 0)) return undefined;
  const x = z.x, y = z.y, step = Y.rush * dt, r = ZOMBIES[z.type].r; z.dash -= dt;
  g.move(z, Math.cos(z.a) * step, Math.sin(z.a) * step, r);
  const hit = Math.hypot(z.x - x, z.y - y) < step * 0.5 && g.obstacles.some(o => Math.hypot(z.x - clamp(z.x, o.x, o.x + o.w), z.y - clamp(z.y, o.y, o.y + o.h)) < r + 4);
  if (hit) { z.dash = 0; f.daze = Y.daze; z.next = Math.max(z.next, 0.8); g.fx.push(['cw', Math.round(z.x), Math.round(z.y)]); g.rings.push([Math.round(z.x), Math.round(z.y), 120, 6]); }
  return true;
}
export const yetiSoak = (f, loss) => loss * (f.daze > 0 ? Y.harm : 1) * (1 + Y.weak * f.melt);

export function stepYeti(g, f, b, alive, dt) {
  f.melt = clamp(f.melt + (Math.hypot(b.x - PRINTER.x, b.y - PRINTER.y) < Y.heat ? dt / Y.melt : -dt / Y.freeze), 0, 1); b.big = 1 - Y.small * f.melt;
  const w = f.wind; for (const p of alive) p.windy = false;
  if (!w) return;
  if ((w.left -= dt) <= 0) { f.wind = null; b.next = Math.max(b.next, 1); return; }
  if (!blowing(f)) return;
  for (const p of alive) {
    if (!p.alive || p.cold.ice > 0 || sheltered(g.obstacles, p, w.a)) continue;
    p.windy = true; g.move(p, Math.cos(w.a) * Y.push * dt, Math.sin(w.a) * Y.push * dt, PLAYER.r);
    if (p.hp > p.maxHp * 0.1) g.lose(p, p.maxHp * Y.chill * dt);
  }
}
export const yetiView = f => [Math.round(f.melt * 100), f.wind ? [Math.round(f.wind.a * 100) / 100, blowing(f) ? 1 : 0] : 0];
// Points à l'abri du vent sur toute la carte, pour les montrer aux joueurs. Le vent ne change pas pendant une bourrasque : on garde le dernier calcul.
let last = null;
export function lee(obstacles, a) {
  if (last?.a === a) return last.list;
  const list = [], inside = (x, y) => obstacles.some(f => x > f.x - 8 && x < f.x + f.w + 8 && y > f.y - 8 && y < f.y + f.h + 8);
  for (let x = 24; x < WORLD.w; x += 48) for (let y = 24; y < WORLD.h; y += 48) if (!inside(x, y) && sheltered(obstacles, { x, y }, a)) list.push([x, y]);
  last = { a, list }; return list;
}
