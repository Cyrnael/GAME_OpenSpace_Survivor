// Entrepôt : on écrase et on bloque les allées.
import { TAU, volley, put, every, push, lasting, sized, along, dist, angle } from '../gestes.js';
import { bulletOf, TINT } from '../looks.js';
import { ZOMBIES, WORLD, clamp } from '../shared.js';
import { up, plus, top, aim, any, bullet, place, line, wave, burst, swing, near, stun, slow, boss, foes } from './outils.js';

export const ENTREPOT = {
  tape: { delay: () => 0.16, use(g, p, l) {
    const last = p.tapeAt, far = !last || Math.hypot(last.x - p.x, last.y - p.y) > 34, old = !last || g.time - last.t > 1.6; if (!far && !old || !any(g, p, 520)) return false;
    p.tapeAt = { x: p.x, y: p.y, t: g.time }; const seen = new Set();
    place(g, p, 'tape2', { r: sized(g, p, l >= 3 ? 48 : 34), life: (4 + 2 * up(l, 4)) * lasting(p), run: (d, dt) => { if (!every(d, dt, 0.4)) return; for (const z of near(g, d, d.r)) { slow(g, z, 0.6); if (z.tapeHit > g.time) continue; z.tapeHit = g.time + 0.35; g.hit(z, 8 * plus(l, 50, 2, 5), p); if (top(p, 'tape') && !seen.has(z)) { seen.add(z); stun(g, z, 0.6); } } } }); return true;
  } },
  strap: { delay: l => l >= 4 ? 2.6 : 3.4, use(g, p, l) {
    const first = aim(g, p, 400); if (!first?.type && first?.type !== 0) return false; const list = [first]; while (list.length < 4 + 2 * up(l, 2, 5)) { const z = foes(g).filter(o => !list.includes(o) && dist(o, list.at(-1)) < 190).sort((a, b) => dist(a, list.at(-1)) - dist(b, list.at(-1)))[0]; if (!z) break; list.push(z); }
    const part = l >= 3 ? 0.55 : 0.35; line(g, p, first, TINT.steel); const d = place(g, p, 'telegraph', { x: first.x, y: first.y, r: 0, life: 5 * lasting(p), air: true, run: (d, dt) => {
      const on = list.filter(z => z.hp > 0); if (top(p, 'strap')) for (const z of list) if (z.hp <= 0 && !z.burstAt) { z.burstAt = 1; burst(g, p, z.x, z.y, 80, 30, TINT.steel); }
      if (on.length < 2) { d.life = 0; return; } if (every(d, dt, 0.25)) for (let i = 1; i < on.length; i++) line(g, on[i - 1], on[i], TINT.steel, 2);
    }, done: () => { for (const z of list) if (z.link?.d === d) z.link = null; } });
    for (const z of list) { z.link = { d, list, part }; g.hit(z, 22, p); slow(g, z, 1.5); } return true;
  } },
  pallet: { delay: l => l >= 4 ? 2.1 : 2.8, use(g, p, l) {
    const z = aim(g, p, 420); if (!z) return false; const dmg = 40 * plus(l, 40, 2, 5);
    bullet(g, p, angle(p, z), 'pallet2', { speed: 380, life: 1.35, dmg, pierce: 99, size: l >= 3 ? 40 : 28, tool: 'roll', hit: (z, b) => { push(g, z, b.a, 46); stun(g, z, 0.4); }, end: top(p, 'pallet') ? b => { for (let i = 0; i < 6; i++) bullet(g, p, i * TAU / 6 + b.a, 'plank', { x: b.x, y: b.y, speed: 480, life: 0.45, dmg: dmg * 0.4, pierce: 3, tool: 'roll' }); } : null }); return true;
  } },
  forklift: { delay: l => l >= 4 ? 4.6 : 6.2, use(g, p, l) {
    const z = aim(g, p, 460); if (!z) return false; const go = a => { const seen = new Set(), w = sized(g, p, l >= 3 ? 62 : 44); place(g, p, 'forklift2', { x: z.x - Math.cos(a) * 520, y: z.y - Math.sin(a) * 520, a, r: w, air: true, life: 1.25, run: (d, dt) => {
      d.x += Math.cos(a) * 860 * dt; d.y += Math.sin(a) * 860 * dt; if (g.tw) d.y = z.y; for (const o of near(g, d, w + 10)) { if (seen.has(o)) continue; seen.add(o); g.hit(o, 58 * plus(l, 40, 2, 5), p); push(g, o, a + (Math.sin(angle(d, o) - a) > 0 ? 0.9 : -0.9), 55); }
    } }); }; const a = angle(p, z); go(a); if (top(p, 'forklift')) go(a + Math.PI / 2); return true;
  } },
  cutter: { delay: l => l >= 4 ? 0.36 : 0.48, use(g, p, l) {
    p.cuts = (p.cuts ?? 0) + 1; const big = top(p, 'cutter') && p.cuts % 4 === 0; const hit = swing(g, p, 100 * (l >= 3 ? 1.25 : 1), big ? Math.PI : 0.85, 13 * plus(l, 40, 2, 5) * (big ? 3 : 1), big ? TINT.gold : TINT.steel, null, 'note'); if (!hit) p.cuts--; return !!hit;
  } },
  belt: { delay: () => 6.5, use(g, p, l) {
    const z = aim(g, p, 360); if (!z) return false; const a = angle(p, z), len = sized(g, p, l >= 2 ? 300 : 215), m = plus(l, 50, 3, 5);
    place(g, p, 'belt2', { x: p.x + Math.cos(a) * (60 + len / 2), y: p.y + Math.sin(a) * (60 + len / 2), a, r: len, len, life: (5 + 2 * up(l, 4)) * lasting(p), run: (d, dt) => {
      const hurt = every(d, dt, 0.3); for (const z of foes(g)) { const u = (z.x - d.x) * Math.cos(a) + (z.y - d.y) * Math.sin(a), v = (z.y - d.y) * Math.cos(a) - (z.x - d.x) * Math.sin(a); if (Math.abs(u) > len / 2 || Math.abs(v) > (l >= 2 ? 84 : 70)) continue;
        push(g, z, a, 210 * dt); slow(g, z, 0.2); if (hurt) g.hit(z, 34 * m * (top(p, 'belt') && u > len / 2 - 55 ? 5 : 1), p); }
    } }); return true;
  } },
};
