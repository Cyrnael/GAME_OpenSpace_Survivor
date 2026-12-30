// Tournée de livraison : le conducteur est assis à l'avant, ses armes tirent seules ; les autres défendent la remorque et la route.
// Ce qui touche la route recule avec elle (gestes.js, drift). Rien ici ne demande de marcher.
import { TAU, volley, lob, crowd, every, burn, push, overboard, sized, lasting, foes, near, turn, dist, angle } from '../gestes.js';
import { bulletOf, TINT } from '../looks.js';
import { ZOMBIES } from '../shared.js';
import { TRUCK } from '../maps.js';
import { UP } from '../upgrades.js';
import { up, plus, top, aim, any, bullet, place, line, wave, spray, burst, swing, stun, slow, boss } from './outils.js';

const rear = TRUCK.y + TRUCK.h, mid = TRUCK.x + TRUCK.w / 2;
// Un tour complet du camion, à k points de son bord : s de 0 à 1.
export function around(s, k = 62) {
  const w = TRUCK.w + 2 * k, h = TRUCK.h + 2 * k, x = TRUCK.x - k, y = TRUCK.y - k; let u = ((s % 1 + 1) % 1) * 2 * (w + h);
  if (u < w) return { x: x + u, y, a: 0 }; if ((u -= w) < h) return { x: x + w, y: y + u, a: Math.PI / 2 }; if ((u -= h) < w) return { x: x + w - u, y: y + h, a: Math.PI }; return { x, y: y + h - (u - w), a: -Math.PI / 2 };
}
export const TOURNEE = {
  catapult: { delay: l => l >= 4 ? 1.8 : 2.4, use(g, p, l) {
    const r = l >= 2 ? 128 : 100, z = aim(g, p, 120) ?? crowd(g, p, 760, r); if (!z) return false; p.lobs = (p.lobs ?? 0) + 1; const n = top(p, 'catapult') && p.lobs % 3 === 0 ? 5 : 1;
    for (let i = 0; i < n; i++) lob(g, p, { x: z.x + (i ? (g.random() - 0.5) * 260 : 0), y: z.y + (i ? (g.random() - 0.5) * 260 : 0) }, 0.6 + i * 0.08, { kind: bulletOf('parcel2'), land: (x, y) => burst(g, p, x, y, r, 40 * plus(l, 40, 3, 5)) }); return true;
  } },
  whip: { delay: l => l >= 4 ? 1.15 : 1.55, use(g, p, l) {
    return !!swing(g, p, 185 * (l >= 3 ? 1.25 : 1), top(p, 'whip') ? Math.PI : 0.95, 30 * plus(l, 40, 2, 5), TINT.fire, (z, a) => { if (g.road && !z.out && z.hp > 0) overboard(g, z, angle(p, z)); else push(g, z, a, 60); });
  } },
  tyre: { delay: l => l >= 4 ? 1.8 : 2.4, use(g, p, l) {
    const z = aim(g, p, 480); if (!z) return false; const fire = top(p, 'tyre'), n = 5 + 2 * up(l, 3);
    volley(g, p, angle(p, z), 1 + up(l, 5), 0.6, { kind: bulletOf('tyre2'), speed: 520, life: 3, dmg: 26 * plus(l, 40, 2), pierce: n, size: 13, tool: 'roll', hit: (z, b) => { push(g, z, b.a, 34); if (fire) burn(g, z, p, 16, 3); const o = foes(g).filter(o => !b.hits.has(o.id) && dist(o, b) < 340).sort((u, v) => dist(u, b) - dist(v, b))[0]; b.a = o ? angle(b, o) : b.a + 2 + g.random(); } }); return true;
  } },
  oil: { delay: l => l >= 4 ? 2.3 : 3, use(g, p, l) {
    const list = foes(g).filter(z => g.road ? z.out : dist(z, p) < 400); if (!list.length) return false; const back = list.filter(z => z.y > rear - 40), z = (back.length ? back : list)[(g.random() * (back.length || list.length)) | 0], seen = new Set(), m = plus(l, 50, 2, 5);
    const x = z.y > rear - 40 ? z.x : z.x < mid ? TRUCK.x - 70 : TRUCK.x + TRUCK.w + 70, y = g.road ? z.y > rear - 40 ? rear + 30 : TRUCK.y + 60 : z.y;
    place(g, p, 'oil2', { x: g.road ? x : z.x, y, r: sized(g, p, l >= 3 ? 125 : 92), life: 3 * lasting(p), run: d => { for (const z of near(g, d, d.r)) { if (seen.has(z)) continue; seen.add(z); g.hit(z, 60 * m, p); stun(g, z, 1.3); if (top(p, 'oil')) burn(g, z, p, 20, 4); } } }); return true;
  } },
  cones: { delay: l => l >= 4 ? 2.7 : 3.5, use(g, p, l) {
    const list = foes(g).filter(z => !g.road || z.out); if (!list.length) return false; const n = 3 + 2 * up(l, 3), m = plus(l, 40, 2, 5), seen = new Set();
    for (let i = 0; i < n; i++) { const z = list[(g.random() * list.length) | 0], x = z.x + (g.random() - 0.5) * 70, y = g.road ? Math.max(120, z.y - 130 - g.random() * 90) : z.y + (g.random() - 0.5) * 70;
      place(g, p, 'cone2', { x, y, r: 0, life: 2.6 * lasting(p), air: true, run: d => { for (const z of near(g, d, 40)) { if (seen.has(z)) continue; seen.add(z); if (top(p, 'cones')) { burst(g, p, d.x, d.y, 92, 60 * m); d.life = 0; } else g.hit(z, 55 * m, p); stun(g, z, 1); push(g, z, Math.PI / 2, 30); } } }); } return true;
  } },
  flare: { delay: l => l >= 4 ? 2 : 2.7, use(g, p, l) {
    const r = l >= 5 ? 128 : 96, z = crowd(g, p, 620, r) ?? aim(g, p, 430); if (!z) return false; const m = plus(l, 50, 3), s = l >= 2 ? 5.5 : 3.8;
    lob(g, p, z, 0.45, { kind: bulletOf('flare2'), land: (x, y) => burst(g, p, x, y, r, 15 * m, TINT.fire, z => { burn(g, z, p, 14 * m, s); if (top(p, 'flare')) z.torch = { p, dps: 14 * m, left: 3 }; }) }); return true;
  } },
  gps: { delay: l => l >= 4 ? 1.35 : 1.8, use(g, p, l) {
    const z = aim(g, p, 700) ; if (!z) return false; const n = 1 + up(l, 3), again = top(p, 'gps'), m = plus(l, 40, 2, 5);
    volley(g, p, angle(p, z), n, 0.9, { kind: bulletOf('rocket'), speed: 470, life: 2.8, dmg: 10, home: 7, seek: 800, pierce: again ? 2 : 1, tool: 'blast', hit: (z, b) => { burst(g, p, b.x, b.y, 62, 27 * m); b.goal = null; b.life = 1.6; } }); return true;
  } },
  wiper: { delay: l => l >= 4 ? 0.8 : 1.05, use(g, p, l) {
    const R = sized(g, p, 215 * (l >= 3 ? 1.25 : 1)), list = near(g, p, R); if (!list.length) return false; p.wipe = p.wipe ? 0 : 1; const both = top(p, 'wiper'), m = 18 * plus(l, 40, 2, 5);
    for (const u of both ? [0, 1] : [p.wipe]) { const a = u ? 0 : Math.PI; for (const z of list) if (Math.abs(turn(a, angle(p, z))) < 1.45) { g.hit(z, m, p); push(g, z, angle(p, z), 26); } spray(g, p, a, R, 1.45, TINT.water); } return true;
  } },
  scooter: { delay: () => 0.5, use(g, p, l) {
    const have = p.scoots = (p.scoots ?? []).filter(d => d.life > 0 && g.devices.includes(d)); if (have.length >= (top(p, 'scooter') ? 2 : 1)) return true; const way = have.length ? -1 : 1; let s = g.random();
    have.push(place(g, p, 'scooter2', { life: Infinity, r: 0, air: true, free: true, run: (d, dt) => {
      if (!p.alive || !g.players.has(p.id)) { d.life = 0; return; } const l = p.up[UP.scooter], v = (l >= 3 ? 640 : 480) * way; let to;
      if (g.road) { s += v * dt / (2 * (TRUCK.w + TRUCK.h + 248)); to = around(s); } else { s += v * dt / 900; to = { x: p.x + Math.cos(s * TAU) * 150, y: p.y + Math.sin(s * TAU) * 150, a: s * TAU + Math.PI / 2 }; } d.x = to.x; d.y = to.y; d.a = way > 0 ? to.a : to.a + Math.PI;
      for (const z of near(g, d, l >= 4 ? 72 : 50)) { if (z.rideAt > g.time) continue; z.rideAt = g.time + 0.5; g.hit(z, 40 * plus(l, 40, 2, 5), p); push(g, z, angle(d, z), 30); }
    } })); return true;
  } },
  washer: { delay: () => 0.12, use(g, p, l) {
    const R = 300 * (l >= 4 ? 1.25 : 1); return !!swing(g, p, R, 0.17, 4.2 * plus(l, 40, 2, 5), TINT.water, (z, a) => { push(g, z, a, l >= 3 ? 20 : 13.5); if (top(p, 'washer')) burn(g, z, p, 14, 2); }, 'pda');
  } },
};
