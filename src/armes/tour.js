// Tour de bureaux, vue de côté : on joue avec les étages. Ici, y est la hauteur.
import { lob, crowd, every, push, burn, frail, sized, lasting, foes, count } from '../gestes.js';
import { bulletOf, TINT } from '../looks.js';
import { ZOMBIES } from '../shared.js';
import { GAP, BASE, SIDE, FOOT, levelY } from '../tour.js';
import { nearest } from '../sim.js';
import { UP } from '../upgrades.js';
import { up, plus, top, aim, any, bullet, place, kindOf, line, wave, spray, burst, swing, near, angle, dist, stun, slow, boss } from './outils.js';
import { pets } from './froid.js';

const side = (p, z) => z.x < p.x ? -1 : 1, level = (z, y) => Math.abs(z.y - y) < 62;
const floorOf = (g, p, range) => foes(g).filter(z => level(z, p.y) && Math.abs(z.x - p.x) < range);
// Tout ce qui se trouve dans une colonne de demi-largeur w autour de x.
const column = (g, x, w, ok = () => true) => foes(g).filter(z => Math.abs(z.x - x) < w + ZOMBIES[z.type].r && ok(z));
export const TOUR = {
  bottle: { delay: l => l >= 3 ? 2.2 : 3, use(g, p, l) {
    const z = aim(g, p, 520); if (!z) return false; const go = s => { const b = bullet(g, p, 0, 'bottle2', { life: 5, dmg: 24 * plus(l, 40, 2, 4), pierce: 99, size: 10, tool: 'roll', roll: true, fall: 1100, end: top(p, 'bottle') ? b => burst(g, p, b.x, b.y, 110, 55, TINT.water) : null }); b.vx = s * 340; b.vy = -60; }; const s = side(p, z); go(s); if (l >= 5) go(-s); return true;
  } },
  waterbomb: { delay: l => l >= 4 ? 1.7 : 2.3, use(g, p, l) {
    const r = l >= 2 ? 112 : 88, m = plus(l, 40, 3); let any = false; const later = [];
    for (let i = 0; i < 1 + up(l, 5); i++) { const z = crowd(g, p, 480, r) ?? aim(g, p, 480); if (!z) break; any = true; lob(g, p, z, 0.6, { kind: bulletOf('wbomb'), dmg: 0, land: (x, y) => { burst(g, p, x, y, r, 29 * m, TINT.water, z => slow(g, z, 1.5)); if (top(p, 'waterbomb')) for (const u of [-1, 0, 1]) later.push([x, y, u]); } }); }
    if (any && top(p, 'waterbomb')) place(g, p, 'telegraph', { r: 0, life: 1.8, air: true, run: () => { for (const [x, y, u] of later.splice(0)) { const b = lob(g, p, { x: x + u * 110, y }, 0.45, { kind: bulletOf('wbomb'), land: (x, y) => burst(g, p, x, y, 68, 16 * m, TINT.water) }); b.x = x; b.y = y - 12; b.vx = u * 240; b.vy = -330; } } }); return any;
  } },
  hose: { delay: () => 0.15, use(g, p, l) {
    const R = 330 * (l >= 3 ? 1.25 : 1), list = floorOf(g, p, R); if (!list.length) return false; const z = nearest(p, list, R + 80), s = z ? side(p, z) : 1, both = top(p, 'hose');
    for (const o of list) { const u = side(p, o); if (u !== s && !both) continue; g.hit(o, 4.6 * plus(l, 40, 2, 5), p); push(g, o, u > 0 ? 0 : Math.PI, l >= 4 ? 15 : 10); } for (const u of both ? [-1, 1] : [s]) line(g, p, { x: Math.max(SIDE.l, Math.min(SIDE.r, p.x + u * R)), y: p.y + 6 }, TINT.water, 9); return true;
  } },
  tray: { delay: l => l >= 4 ? 1.5 : 2, use(g, p, l) {
    const list = floorOf(g, p, 420), z = list.length ? nearest(p, list, 500) : aim(g, p, 300); if (!z) return false; const go = a => bullet(g, p, a, 'tray2', { speed: 520, life: 4, out: l >= 3 ? 0.95 : 0.65, dmg: 21 * plus(l, 40, 2, 5), pierce: 99, size: 12, tool: 'roll' });
    const flat = level(z, p.y), a = flat ? side(p, z) > 0 ? 0 : Math.PI : angle(p, z); go(a); if (top(p, 'tray')) go(a + Math.PI); return true;
  } },
  stressball: { delay: l => l >= 4 ? 1.6 : 2.1, use(g, p, l) {
    const z = aim(g, p, 460); if (!z) return false; for (let i = 0; i < 1 + up(l, 5); i++) { const b = bullet(g, p, 0, 'ball2', { life: 6, dmg: 19 * plus(l, 40, 2), pierce: 99, bounce: 6 + 3 * up(l, 3), size: 6, tool: 'pda', fall: 1100, knock: top(p, 'stressball') ? b => burst(g, p, b.x, b.y, 74, 15, TINT.pink) : null }); b.vx = side(p, z) * (300 + i * 130); b.vy = -330 - i * 120; } return true;
  } },
  folders: { delay: l => l >= 4 ? 2 : 2.7, use(g, p, l) {
    const list = near(g, p, 640); if (!list.length) return false; const w = (l >= 3 ? 92 : 66) * (1 + 0.1 * p.up[UP.xxl]), spots = [];
    for (let i = 0; i < (top(p, 'folders') ? 3 : 1); i++) { const left = list.filter(z => spots.every(x => Math.abs(x - z.x) > w)); if (!left.length) break; let best = left[0], most = 0; for (const z of left.slice(0, 14)) { const n = column(g, z.x, w).length; if (n > most) { most = n; best = z; } } spots.push(best.x); }
    for (const x of spots) { for (const z of column(g, x, w)) { g.hit(z, 27 * plus(l, 40, 2, 5), p); stun(g, z, 0.35); } g.fx.push(['e', Math.round(x), Math.round(w), 0]); } return true;
  } },
  hoist: { delay: l => l >= 4 ? 1.8 : 2.4, use(g, p, l) {
    const w = (l >= 3 ? 105 : 78) * (1 + 0.1 * p.up[UP.xxl]), all = top(p, 'hoist'), list = column(g, p.x, w, z => all || z.y < p.y + 40); if (!list.length) return false;
    for (const z of list) { g.hit(z, 31 * plus(l, 40, 2, 5), p); if (!boss(z) && z.entered) { z.up = null; z.vy = -430; z.y -= 2; } } g.fx.push(['e', Math.round(p.x), Math.round(w), all ? 2 : 1, Math.round(p.y)]); return true;
  } },
  alarm: { delay: l => l >= 4 ? 4 : 5.4, use(g, p, l) {
    const all = top(p, 'alarm'), list = all ? foes(g) : foes(g).filter(z => level(z, p.y)); if (list.length < 1) return false; for (const z of list) { g.hit(z, 20 * plus(l, 50, 2, 5), p); stun(g, z, l >= 3 ? 1.8 : 1.1); } g.fx.push(['a2', Math.round(p.x), Math.round(p.y), all ? 1 : 0]); return true;
  } },
  pigeon: { delay: () => 0.5, use(g, p, l) { return pets(g, p, l, 'pigeon', 'pigeon2', 3); } },
  umbrella: { delay: l => l >= 4 ? 0.85 : 1.15, use(g, p, l) {
    const all = top(p, 'umbrella'); p.cover = { k: all ? 0.7 : 0.85, until: g.time + 2 }; return !!swing(g, p, 105 * (l >= 3 ? 1.25 : 1), all ? Math.PI : 1.05, 21 * plus(l, 40, 2, 5), TINT.steel, z => push(g, z, z.x < p.x ? Math.PI : 0, 62));
  } },
  wetfloor: { delay: () => 5.2, use(g, p, l) {
    const z = aim(g, p, 380); if (!z) return false; place(g, p, 'wet', { x: (z.x + p.x) / 2, y: z.y, r: sized(g, p, l >= 3 ? 145 : 105), life: (6 + 3 * up(l, 4)) * lasting(p), run: (d, dt) => {
      const shock = top(p, 'wetfloor') && every(d, dt, 0.4); for (const z of foes(g)) { if (Math.abs(z.x - d.x) > d.r || Math.abs(z.y - d.y) > 40) continue; if (shock) { g.hit(z, 12, p); } if (z.slipAt > g.time) continue; z.slipAt = g.time + 1.3; g.hit(z, 17 * plus(l, 50, 2, 5), p); stun(g, z, 0.75); push(g, z, (z.dir ?? 1) > 0 ? 0 : Math.PI, 40); }
    } }); return true;
  } },
  camera: { delay: () => 7.5, use(g, p, l) {
    if (!any(g, p, 460)) return false; const R = 330 * (l >= 3 ? 1.25 : 1); place(g, p, 'camera2', { y: p.y - 55, r: 0, air: true, life: (8.5 + 3 * up(l, 4)) * lasting(p), run: (d, dt) => {
      if (!every(d, dt, 0.25)) return; const list = near(g, d, R).sort((a, b) => dist(a, d) - dist(b, d)).slice(0, top(p, 'camera') ? 3 : 1); for (const z of list) { d.a = angle(d, z); g.hit(z, 13 * plus(l, 40, 2, 5), p); line(g, d, z, TINT.pink, 3); }
    } }); return true;
  } },
};
