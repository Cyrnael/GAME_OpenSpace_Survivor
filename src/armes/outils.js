// Raccourcis communs aux fichiers d'armes : viser, frapper une zone, un cône, tirer un jet, et prévenir l'affichage.
import { isUltimate } from '../upgrades.js';
import { nearest } from '../sim.js';
import { roadblock } from '../road.js';
import { sighted, reach } from '../servers.js';
import { bulletOf, deviceOf } from '../looks.js';
import { near, within, along, angle, dist, sized, shot, put, stun, slow, boss, foes } from '../gestes.js';

const r1 = Math.round, r2 = v => Math.round(v * 100) / 100;
export const up = (l, ...at) => at.filter(n => l >= n).length;
export const plus = (l, pct, ...at) => 1 + pct / 100 * up(l, ...at); // dégâts : + pct % à chacun de ces niveaux
export const top = isUltimate;
// La cible du moment : le zombie le plus proche, ou ce que l'on vise soi-même dans la salle des serveurs.
export const aim = (g, p, range) => {
  if (!g.fps) return roadblock(g, p) ?? nearest(p, g.zombies, range);
  if (!p.view.fire) return null; const z = sighted(g, p, g.zombies, range, 0.2), d = z ? dist(z, p) : reach(p, p.aim, range, g.obstacles) - 20;
  return { x: p.x + Math.cos(p.aim) * d, y: p.y + Math.sin(p.aim) * d, hp: 1 };
};
export const any = (g, p, r) => near(g, p, r).length > 0;
// Dit à la salle des serveurs quelle arme frappe, pour montrer le bon choc.
export const with_ = (g, tool, from = null) => { if (g.srv) { g.srv.tool = tool; g.srv.from = from; } };
export const bullet = (g, p, a, look, o) => shot(g, p, a, { kind: bulletOf(look), ...o });
export const place = (g, p, look, o) => put(g, p, deviceOf(look), o);
export const kindOf = deviceOf;
export const wave = (g, x, y, r, tint) => g.fx.push(['o', r1(x), r1(y), r1(r), tint]);
export const line = (g, a, b, tint, w = 3) => g.fx.push(['l', r1(a.x), r1(a.y), r1(b.x), r1(b.y), tint, w]);
export const spray = (g, o, a, r, half, tint) => g.fx.push(['w', r1(o.x), r1(o.y), r2(a), r1(r), r2(half), tint, g.blade ?? 0]); // le dernier nombre dit quelle arme balaie
// Explosion ou onde : blesse tout dans un cercle, puis fn(z) pour chacun.
export function burst(g, p, x, y, r, dmg, tint, fn, tool = 'blast') {
  with_(g, tool, { x, y }); const size = sized(g, p, r), list = near(g, { x, y }, size); for (const z of list) { g.hit(z, dmg, p); fn?.(z); }
  if (tint === undefined) g.rings.push([r1(x), r1(y), size, 2]); else wave(g, x, y, size, tint); return list;
}
// Coup devant soi. Renvoie les zombies touchés, ou null s'il n'y a personne.
export function swing(g, p, r, half, dmg, tint, fn, tool = 'stamp') {
  const z = aim(g, p, r * (g.fps ? 1 : 1.05)); if (!z) return null; const a = angle(p, z), size = sized(g, p, r); p.aim = g.fps ? p.aim : a; with_(g, tool, a);
  const list = within(g, p, a, size, half); for (const o of list) { g.hit(o, dmg, p); fn?.(o, a); } spray(g, p, a, size, half, tint); return list;
}
export { near, within, along, angle, dist, sized, stun, slow, boss, foes };
