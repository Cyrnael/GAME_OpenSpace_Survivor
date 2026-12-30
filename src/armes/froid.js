// Chambre froide : on gèle, puis on brise. Un zombie gelé prend moitié plus de dégâts (gestes.js).
import { TAU, volley, lob, crowd, every, chill, frozen, frail, burn, push, companion, count, lasting, sized } from '../gestes.js';
import { bulletOf, TINT } from '../looks.js';
import { ZOMBIES } from '../shared.js';
import { nearest } from '../sim.js';
import { UP } from '../upgrades.js';
import { up, plus, top, aim, any, bullet, place, kindOf, line, wave, burst, swing, near, angle, dist, stun, slow, boss, foes } from './outils.js';

export const cloud = (g, p, look, o, hit) => place(g, p, look, { ...o, run: (d, dt) => { d.r = Math.min(d.max ?? d.r, d.r + (d.swell ?? 0) * dt); if (every(d, dt, 0.3)) for (const z of near(g, d, d.r)) hit(z, d); } });
export const FROID = {
  frostgun: { delay: () => 0.16, use(g, p, l) {
    const cold = l >= 2 ? 0.2 : 0.14; return !!swing(g, p, 205 * (l >= 3 ? 1.25 : 1), l >= 5 ? 0.55 : 0.36, 3 * plus(l, 60, 4), TINT.ice, z => { if (chill(g, z, cold, 2.2) && top(p, 'frostgun')) { wave(g, z.x, z.y, 90, TINT.ice); for (const o of near(g, z, 90)) if (o !== z) chill(g, o, 0.55, 1.6); } }, 'film');
  } },
  icicle: { delay: l => l >= 4 ? 1.6 : 2.2, use(g, p, l) {
    const list = near(g, p, 420); if (!list.length) return false; const n = 2 + up(l, 2) + 2 * up(l, 5), dmg = 32 * plus(l, 40, 3);
    for (let i = 0; i < n; i++) { const z = list[(g.random() * list.length) | 0], x = z.x + (i ? (g.random() - 0.5) * 40 : 0), y = z.y + (i ? (g.random() - 0.5) * 40 : 0); let left = 0.35 + i * 0.07, fell = false;
      place(g, p, 'icicle2', { x, y, r: 0, full: 0.4, life: top(p, 'icicle') ? 1.8 : 0.6 + i * 0.07, run: (d, dt) => { if (fell || (left -= dt) > 0) return; fell = true; d.r = 1; burst(g, p, d.x, d.y, 52, dmg, TINT.ice, z => chill(g, z, 0.35)); }, done: top(p, 'icicle') ? d => burst(g, p, d.x, d.y, 80, dmg * 0.7, TINT.ice, z => chill(g, z, 0.35)) : null }); } return true;
  } },
  fish: { delay: l => l >= 4 ? 1.2 : 1.6, use(g, p, l) {
    return !!swing(g, p, 115 * (l >= 3 ? 1.25 : 1), 1.15, 34 * plus(l, 40, 2, 5), TINT.water, (z, a) => { if (top(p, 'fish') && frozen(g, z) && !boss(z)) { wave(g, z.x, z.y, 45, TINT.ice); g.hit(z, z.hp * 3, p); } else push(g, z, a, 58); });
  } },
  snowball: { delay: l => l >= 4 ? 2 : 2.7, use(g, p, l) {
    const z = aim(g, p, 430); if (!z) return false; const m = plus(l, 40, 2);
    volley(g, p, angle(p, z), 1 + up(l, 5), 0.5, { kind: bulletOf('snow2'), speed: 270, life: l >= 3 ? 2.9 : 2.1, dmg: 16 * m, pierce: 99, size: 8, tool: 'roll', swell: 15, hit: z => chill(g, z, 0.3), end: top(p, 'snowball') ? b => burst(g, p, b.x, b.y, 125, 40, TINT.ice, z => chill(g, z, 1, 2)) : null }); return true;
  } },
  icewall: { delay: l => l >= 5 ? 5.5 : 7, use(g, p, l) {
    const z = aim(g, p, 380); if (!z) return false; const a = angle(p, z), far = Math.min(200, Math.max(80, dist(p, z) - 35)), len = sized(g, p, l >= 2 ? 250 : 180), m = plus(l, 50, 3), c = -Math.sin(a), s = Math.cos(a);
    place(g, p, 'icewall2', { x: p.x + Math.cos(a) * far, y: p.y + Math.sin(a) * far, a: a + Math.PI / 2, r: len, len, life: (5 + 2 * up(l, 4)) * lasting(p), run: (d, dt) => {
      const hurt = every(d, dt, 0.35); for (const z of foes(g)) { const t = (z.x - d.x) * c + (z.y - d.y) * s, off = (z.x - d.x) * s - (z.y - d.y) * c; if (Math.abs(t) > len / 2 + 8 || Math.abs(off) > ZOMBIES[z.type].r + 16) continue; push(g, z, off > 0 ? a : a + Math.PI, 150 * dt); if (hurt) { g.hit(z, 34 * m, p); chill(g, z, 0.3); } }
    }, done: top(p, 'icewall') ? d => { for (const k of [-0.34, 0, 0.34]) burst(g, p, d.x + c * len * k, d.y + s * len * k, 85, 32, TINT.ice, z => chill(g, z, 0.5)); } : null }); return true;
  } },
  skates: { delay: l => l >= 4 ? 0.24 : 0.32, use(g, p, l) {
    const run = Math.hypot(p.mx, p.my) > 0.2 || !!g.road, R = 72 * (l >= 3 ? 1.25 : 1); if (run && top(p, 'skates') && !(p.iceAt > g.time)) { p.iceAt = g.time + 0.25; cloud(g, p, 'ice2', { r: 36, life: 2.5 * lasting(p) }, z => { g.hit(z, 4, p); chill(g, z, 0.35); }); }
    const list = near(g, p, sized(g, p, R)); if (!list.length) return false; for (const z of list) { g.hit(z, (run ? 11 : 6) * plus(l, 40, 2, 5), p); chill(g, z, 0.1); } wave(g, p.x, p.y, R, TINT.steel); return true;
  } },
  nitro: { delay: l => l >= 5 ? 3.6 : 4.8, use(g, p, l) {
    const z = crowd(g, p, 390, 100); if (!z) return false; const dmg = 7 * plus(l, 50, 3), max = l >= 2 ? 165 : 130;
    lob(g, p, z, 0.55, { kind: bulletOf('nitro2'), land: (x, y) => { const hit = (z, d) => { const live = z.hp > 0; g.hit(z, dmg, p); chill(g, z, 0.16); if (live && z.hp <= 0 && top(p, 'nitro') && !d.small && count(g, p, kindOf('cold2')) < 9) cloud(g, p, 'cold2', { x: z.x, y: z.y, r: 45, life: 1.8, small: true }, hit); }; cloud(g, p, 'cold2', { x, y, r: 35, swell: 38, max: sized(g, p, max), life: (l >= 4 ? 5 : 3.6) * lasting(p) }, hit); } }); return true;
  } },
  heater: { delay: () => 7.5, use(g, p, l) {
    if (!any(g, p, 380)) return false; const m = plus(l, 50, 3, 5);
    place(g, p, 'heater2', { r: sized(g, p, l >= 2 ? 145 : 112), life: (6.5 + 3 * up(l, 4)) * lasting(p), run: (d, dt) => { if (every(d, dt, 0.4)) for (const z of near(g, d, d.r)) { g.hit(z, 6 * m, p); burn(g, z, p, 5 * m, 1); } }, done: top(p, 'heater') ? d => burst(g, p, d.x, d.y, 165, 75, undefined, z => burn(g, z, p, 14, 3)) : null }); return true;
  } },
  salt: { delay: l => l >= 5 ? 1.2 : 1.6, use(g, p, l) {
    const m = plus(l, 50, 3); return !!swing(g, p, 215, l >= 4 ? 0.75 : 0.5, 11 * m, TINT.white, z => { burn(g, z, p, 9 * m, l >= 2 ? 5 : 3); if (top(p, 'salt')) frail(g, z, 1.3, 4); }, 'ink');
  } },
  penguin: { delay: () => 0.5, use(g, p, l) { return pets(g, p, l, 'penguin', 'penguin2', 2); } },
  peas: { delay: l => l >= 4 ? 1.9 : 2.5, use(g, p, l) {
    const m = plus(l, 40, 2), n = 8 + 4 * up(l, 3), cold = top(p, 'peas'); let any = false;
    const slip = (z, b) => { if (cold) chill(g, z, 0.35); if (z.slipAt > g.time) return; z.slipAt = g.time + 1.4; stun(g, z, 0.6); push(g, z, b?.a ?? 0, 26); };
    for (let i = 0; i < 1 + up(l, 5); i++) { const z = crowd(g, p, 380, 70); if (!z) break; any = true; lob(g, p, z, 0.5, { kind: bulletOf('peas2'), land: (x, y) => { burst(g, p, x, y, 62, 22 * m, TINT.heal); const turn = g.random(); for (let j = 0; j < n; j++) bullet(g, p, (j + turn) * TAU / n, 'pea', { x, y, speed: 330 + 90 * (j % 2), life: 0.95, bounce: 2, dmg: 10 * m, pierce: cold ? 99 : 2, tool: 'note', hit: slip }); } }); } return any;
  } },
  thermo: { delay: () => 2.6, use(g, p, l) {
    const list = near(g, p, 420).filter(z => !(z.probe > g.time)).sort((a, b) => dist(a, p) - dist(b, p)).slice(0, 1 + up(l, 4)); if (!list.length) return false; const R = sized(g, p, l >= 3 ? 100 : 76), m = plus(l, 40, 2, 5);
    const stick = (z, jumps) => { z.probe = g.time + 4; place(g, p, 'thermo2', { x: z.x, y: z.y, r: R, life: 4 * lasting(p), air: true, free: true, run: (d, dt) => { if (z.hp <= 0) { d.life = 0; if (top(p, 'thermo') && jumps > 0) { const o = nearest(d, foes(g).filter(o => !(o.probe > g.time)), 260); if (o) later.push([o, jumps - 1]); } return; } d.x = z.x; d.y = z.y; if (every(d, dt, 0.4)) for (const o of near(g, d, R)) g.hit(o, 7 * m, p); }, done: () => { while (later.length) stick(...later.shift()); } }); }, later = [];
    for (const z of list) bullet(g, p, angle(p, z), 'thermo2', { speed: 700, life: 1, home: 9, goal: z, dmg: 12 * m, tool: 'gun', hit: z => { if (z.hp > 0) stick(z, 3); } }); return true;
  } },
};
// Compagnon qui court frapper les groupes : pingouin, robot, pigeon.
export function pets(g, p, l, key, look, most, act) {
  if (count(g, p, kindOf(look)) >= (top(p, key) ? most : 1)) return true;
  const o = { life: Infinity, tick: 1, r: 0, air: true, free: true, x: p.x + 20 }; o.run = (d, dt) => { const l = p.up[UP[key]]; companion(g, d, dt, { speed: 340, gap: l >= 3 ? 0.65 : 0.88, touch: 34, act: z => { burst(g, p, d.x, d.y, l >= 4 ? 82 : 60, 17 * plus(l, 40, 2, 5), TINT.white, top(p, key) ? z => stun(g, z, 0.7) : null, key === 'antivirus' ? key : 'pda'); act?.(z, d); } }); };
  place(g, p, look, o); return true;
}
