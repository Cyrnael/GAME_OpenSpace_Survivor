// Open space : on se bat entre les bureaux.
import { TAU, volley, lob, crowd, every, burn, pull, push, companion, lasting, sized } from '../gestes.js';
import { bulletOf } from '../looks.js';
import { TINT } from '../looks.js';
import { ZOMBIES } from '../shared.js';
import { up, plus, top, aim, any, bullet, place, wave, burst, swing, near, angle, dist, stun, slow, boss, foes } from './outils.js';

export const BUREAU = {
  stapler: { delay: l => l >= 4 ? 0.1 : 0.13, use(g, p, l) {
    const z = aim(g, p, 290); if (!z) return false; const a = angle(p, z) + (g.random() - 0.5) * 0.16, nail = top(p, 'stapler') && g.random() < 1 / 6; p.aim = angle(p, z);
    bullet(g, p, a, 'staple', { speed: 820, life: 0.38, dmg: 8 * plus(l, 40, 2, 5), pierce: 1 + up(l, 3), tool: 'gun', hit: nail ? z => stun(g, z, 1) : null }); return true;
  } },
  coffee: { delay: l => l >= 5 ? 2 : 2.6, use(g, p, l) {
    let hit = false; for (let i = 0; i < 1 + up(l, 4); i++) {
      const z = i ? crowd(g, p, 390, 80) : crowd(g, p, 390, 80) ?? aim(g, p, 390); if (!z) break; hit = true;
      lob(g, p, z, 0.55, { kind: bulletOf('cup2'), land: (x, y) => {
        burst(g, p, x, y, 82 * (l >= 2 ? 1.25 : 1), 22 * plus(l, 50, 3), TINT.brown, z => burn(g, z, p, 6 * plus(l, 50, 3), 3));
        if (top(p, 'coffee')) { const r = sized(g, p, 80); place(g, p, 'hot', { x, y, r, life: 3 * lasting(p), run: (d, dt) => { if (every(d, dt, 0.4)) for (const z of near(g, d, d.r)) g.hit(z, 8, p); } }); }
      } });
    } return hit;
  } },
  chair: { delay: l => l >= 4 ? 2 : 2.6, use(g, p, l) {
    const z = aim(g, p, 430); if (!z) return false;
    volley(g, p, angle(p, z), 1 + up(l, 5), 0.5, { kind: bulletOf('chair2'), speed: 440, life: 3.2, dmg: 24 * plus(l, 40, 2), pierce: 99, bounce: 3 + 2 * up(l, 3), size: 14, tool: 'roll', hit: (z, b) => push(g, z, b.a, 26), knock: top(p, 'chair') ? b => { b.speed = Math.min(800, b.speed * 1.18); b.dmg = Math.min(90, b.dmg * 1.25); } : null }); return true;
  } },
  postit: { delay: l => l >= 5 ? 0.38 : 0.5, use(g, p, l) {
    const z = aim(g, p, 430); if (!z) return false; const need = top(p, 'postit') ? 2 : 3, m = plus(l, 40, 2);
    const stick = z => { z.notes = (z.notes ?? 0) + 1; if (z.notes < need) return; z.notes = 0; const near = burst(g, p, z.x, z.y, l >= 4 ? 105 : 78, 34 * m, TINT.gold); if (need === 2) for (const o of near) if (o !== z && o.hp > 0) o.notes = Math.max(o.notes ?? 0, 1); };
    volley(g, p, angle(p, z), 1 + up(l, 3), 0.16, { kind: bulletOf('postit2'), speed: 640, life: 0.75, dmg: 9 * m, tool: 'note', hit: stick }); return true;
  } },
  keyboard: { delay: l => l >= 4 ? 1 : 1.35, use(g, p, l) {
    const z = aim(g, p, 360); if (!z) return false; const o = { kind: bulletOf('keycap'), speed: 560, life: 0.75, dmg: 12 * plus(l, 40, 3), pierce: 2, tool: 'pda' }, n = 5 + 2 * up(l, 2, 5), a = angle(p, z);
    volley(g, p, a, n, 0.17, o); if (top(p, 'keyboard')) volley(g, p, a + Math.PI, n, 0.17, o); return true;
  } },
  mouse: { delay: l => l >= 4 ? 0.9 : 1.2, use(g, p, l) {
    const all = top(p, 'mouse'); return !!swing(g, p, 170 * (l >= 2 ? 1.25 : 1), all ? Math.PI : l >= 5 ? 1.15 : 0.8, 19 * plus(l, 50, 3), TINT.time, z => { if (all) push(g, z, angle(p, z), 34); }, 'pda');
  } },
  punch: { delay: () => 3, use(g, p, l) {
    const z = aim(g, p, 340); if (!z) return false; const a0 = angle(p, z), n = 1 + up(l, 5);
    for (let i = 0; i < n; i++) place(g, p, 'confetti', { a: a0 + (i - (n - 1) / 2) * 0.8, r: sized(g, p, l >= 2 ? 82 : 64), life: (l >= 4 ? 3.6 : 2.5) * lasting(p), run: (d, dt) => {
      const goal = top(p, 'punch') && crowd(g, d, 260, 60); if (goal) d.a = angle(d, goal); d.x += Math.cos(d.a) * 95 * dt; d.y += Math.sin(d.a) * 95 * dt;
      if (every(d, dt, 0.3)) for (const z of near(g, d, d.r)) g.hit(z, 6 * plus(l, 50, 3), p);
    } }); return true;
  } },
  plant: { delay: () => 7, use(g, p, l) {
    if (!any(g, p, 420)) return false; const n = 1 + up(l, 5), R = l >= 3 ? 125 : 100;
    for (let i = 0; i < n; i++) { const at = { x: p.x + (n > 1 ? (i ? 60 : -60) : 0), y: p.y }; g.move(at, 0, 0, 16); place(g, p, 'plant2', { ...at, r: sized(g, p, R), life: 9 * lasting(p), run: (d, dt) => {
      if ((d.tick -= dt) > 0) return; const list = near(g, d, d.r), z = list.sort((a, b) => dist(a, d) - dist(b, d))[0]; if (!z) return; d.tick = l >= 4 ? 0.5 : 0.72; d.a = angle(d, z);
      g.hit(z, top(p, 'plant') && !boss(z) && z.hp < z.max * 0.4 ? z.hp + 1 : 44 * plus(l, 40, 2), p); g.fx.push(['l', Math.round(d.x), Math.round(d.y), Math.round(z.x), Math.round(z.y), TINT.heal, 7]);
    } }); } return true;
  } },
  meeting: { delay: l => l >= 5 ? 5 : 6.5, use(g, p, l) {
    const r = sized(g, p, l >= 2 ? 160 : 125), z = crowd(g, p, 400, r); if (!z) return false; const m = plus(l, 50, 3);
    place(g, p, 'table2', { x: z.x, y: z.y, r, life: 1.8, run: (d, dt) => { for (const z of near(g, d, d.r)) { pull(g, z, d, 130 * dt); slow(g, z, 0.2); } if (every(d, dt, 0.5)) for (const z of near(g, d, d.r)) g.hit(z, 7 * m, p); }, done: d => {
      const list = burst(g, p, d.x, d.y, d.r, 26 * m, TINT.water, z => stun(g, z, l >= 4 ? 2.6 : 1.6), 'stamp'); if (top(p, 'meeting')) for (const z of list.slice(0, 8)) burst(g, p, z.x, z.y, 62, 14, TINT.time);
    } }); return true;
  } },
  mail: { delay: l => l >= 4 ? 1.25 : 1.7, use(g, p, l) {
    const z = aim(g, p, 430); if (!z) return false; const copies = top(p, 'mail') ? 3 : 2, deep = 1 + up(l, 5), dmg = 20 * plus(l, 40, 2);
    const send = (from, a, gen, seen) => bullet(g, p, a, 'mail2', { x: from.x, y: from.y, speed: 430, life: 1.3, dmg: dmg * 0.85 ** gen, home: 5, hits: new Set(seen), pierce: seen.length + 1, tool: 'note', hit: (z, b) => { if (gen < deep && g.bullets.length < 160) for (let i = 0; i < copies; i++) later.push([z, b.a + (i - (copies - 1) / 2) * 1.1, gen + 1, [...b.hits]]); } });
    const later = []; const n = 1 + up(l, 3); for (let i = 0; i < n; i++) send(p, angle(p, z) + (i - (n - 1) / 2) * 0.3, 0, []);
    place(g, p, 'telegraph', { r: 0, life: 6, air: true, run: () => { while (later.length) send(...later.shift()); } }); return true;
  } },
};
