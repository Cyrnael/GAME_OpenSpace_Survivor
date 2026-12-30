// Les armes des deux arènes : le temps contre le Maître du Temps, la survie en caverne contre Gryzzly.
import { TAU, volley, lob, every, burn, push, pull, frail, mend, companion, count, lasting, sized } from '../gestes.js';
import { bulletOf, TINT } from '../looks.js';
import { ZOMBIES } from '../shared.js';
import { UP } from '../upgrades.js';
import { up, plus, top, aim, any, bullet, place, kindOf, line, wave, burst, swing, near, angle, dist, stun, slow, boss, foes } from './outils.js';

const crew = g => [...g.players.values()].filter(p => p.alive), worst = (g, p, r) => crew(g).filter(q => dist(q, p) < r && q.hp < q.maxHp).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
// Aide un collègue à terre tout proche à se relever.
const lift = (g, o, r, k) => { for (const q of g.players.values()) if (!q.alive && !q.dead && dist(q, o) < r) q.revive = Math.min(0.99, q.revive + k); };
export const ARENES = {
  needles: { delay: l => l >= 4 ? 0.42 : 0.55, use(g, p, l) {
    const z = aim(g, p, 460); if (!z) return false; p.salvo = (p.salvo ?? 0) + 1; const o = { kind: bulletOf('needle'), speed: 860, life: 0.6, dmg: 13 * plus(l, 40, 2, 5), pierce: 3, tool: 'note' }; volley(g, p, angle(p, z), 2 + up(l, 3), 0.09, o); if (top(p, 'needles') && p.salvo % 4 === 0) volley(g, p, angle(p, z) + TAU / 24, 12, TAU / 12, o); return true;
  } },
  arrow: { delay: l => l >= 3 ? 1.15 : 1.5, use(g, p, l) {
    const z = aim(g, p, 480); if (!z) return false; const dmg = 30 * plus(l, 40, 2, 4), n = top(p, 'arrow') ? 2 : 1;
    bullet(g, p, angle(p, z), 'arrow2', { speed: 780, life: 0.75, dmg, pierce: l >= 5 ? 6 : 1, tool: 'note', hit: z => place(g, p, 'telegraph', { x: z.x, y: z.y, r: 0, air: true, life: 1.5 * n + 0.05, tick: 1.5, run: (d, dt) => { if (z.hp <= 0) { d.life = 0; return; } if (every(d, dt, 1.5)) { g.hit(z, dmg * 0.8, p); wave(g, z.x, z.y, ZOMBIES[z.type].r + 26, TINT.ice); } } }) }); return true;
  } },
  pendulum: { delay: l => l >= 4 ? 1.2 : 1.6, use(g, p, l) { const all = top(p, 'pendulum'); return !!swing(g, p, 175 * (l >= 3 ? 1.25 : 1), all ? Math.PI : 1.2, 46 * plus(l, 40, 2, 5), TINT.gold, (z, a) => { push(g, z, a, 40); if (all) stun(g, z, 0.8); }); } },
  clocker: { delay: l => l >= 4 ? 0.42 : 0.56, use(g, p, l) {
    return !!swing(g, p, 135 * (l >= 3 ? 1.25 : 1), 0.95, 13 * plus(l, 40, 2, 5), TINT.time, z => { z.dates = (z.frail?.until > g.time ? z.dates ?? 0 : 0) + 1; if (z.dates > 4 && top(p, 'clocker') && !(z.popAt > g.time)) { z.popAt = g.time + 1.6; burst(g, p, z.x, z.y, 85, 55, TINT.time); } z.dates = Math.min(5, z.dates); frail(g, z, 1 + 0.06 * z.dates, 4); }, 'stamp');
  } },
  hourglass: { delay: l => l >= 4 ? 4.4 : 5.8, use(g, p, l) {
    const z = aim(g, p, 420); if (!z) return false; const m = plus(l, 50, 3, 5); let k = 1; place(g, p, 'glass2', { x: z.x, y: z.y, r: sized(g, p, l >= 2 ? 135 : 105), life: 5 * lasting(p), run: (d, dt) => { if (!every(d, dt, 0.4)) return; k += 0.12; for (const z of near(g, d, d.r)) { slow(g, z, 0.6); g.hit(z, 6 * m * k, p); } }, done: top(p, 'hourglass') ? d => burst(g, p, d.x, d.y, 160, 90, TINT.gold) : null }); return true;
  } },
  timebomb: { delay: l => l >= 4 ? 2.6 : 3.4, use(g, p, l) {
    const z = aim(g, p, 400); if (!z) return false; const r = l >= 2 ? 150 : 118, m = plus(l, 40, 3, 5); let n = top(p, 'timebomb') ? 3 : 1;
    place(g, p, 'clock2', { x: (z.x * 2 + p.x) / 3, y: (z.y * 2 + p.y) / 3, r, life: 2 + 0.8 * n, tick: 2, run: (d, dt) => { if (n < 1) { d.life = 0; return; } if (every(d, dt, 0.8)) { n--; burst(g, p, d.x, d.y, r, 45 * m); } } }); return true;
  } },
  cuckoo: { delay: () => 0.5, use(g, p, l) {
    if (count(g, p, kindOf('cuckoo2'))) return true; let rest = 2; place(g, p, 'cuckoo2', { life: Infinity, r: 0, air: true, tick: 1, run: (d, dt) => {
      const l = p.up[UP.cuckoo], h = l >= 2 ? 11 : 7; companion(g, d, dt, { speed: 360, gap: 0.75, touch: 40, act: () => burst(g, p, d.x, d.y, 62, 21 * plus(l, 50, 3, 5), TINT.gold, null, 'pda') });
      if ((rest -= dt) > 0) return; const list = top(p, 'cuckoo') ? crew(g).filter(q => q.hp < q.maxHp) : [worst(g, p, 520)].filter(Boolean); if (!list.length) return; rest = l >= 4 ? 3.6 : 5; for (const q of list) { mend(g, q, h); line(g, d, q, TINT.heal); }
    } }); return true;
  } },
  rewind: { delay: l => l >= 4 ? 5.6 : 7, use(g, p, l) {
    const R = 240 * (l >= 3 ? 1.25 : 1), hurt = crew(g).some(q => q.hp < q.maxHp && dist(q, p) < R); if (!hurt && !any(g, p, R)) return false;
    for (const q of crew(g)) if (dist(q, p) < R) mend(g, q, l >= 2 ? 12 : 8); if (top(p, 'rewind')) lift(g, p, R, 0.5); burst(g, p, p.x, p.y, R, 44 * plus(l, 50, 5), TINT.heal, z => slow(g, z, 1.2)); return true;
  } },
  crossbow: { delay: l => 1.15 / (1 + 0.3 * up(l, 3, 5)), use(g, p, l) {
    const z = aim(g, p, 520); if (!z) return false; const dmg = 36 * plus(l, 40, 2, 4); let whole = top(p, 'crossbow');
    bullet(g, p, angle(p, z), 'bolt2', { speed: 920, life: 0.65, dmg, pierce: 4, tool: 'note', hit: (z, b) => { if (!whole) return; whole = false; for (const u of [-0.5, -0.25, 0.25, 0.5]) place(g, p, 'telegraph', { r: 0, life: 0.01, air: true, run: () => {}, done: () => bullet(g, p, b.a + u, 'iceshard', { x: b.x, y: b.y, speed: 620, life: 0.5, dmg: dmg * 0.4, pierce: 3, hits: new Set([z.id]), tool: 'note' }) }); } }); return true;
  } },
  beacon: { delay: l => l >= 4 ? 2.1 : 2.8, use(g, p, l) {
    const z = aim(g, p, 480); if (!z) return false; const m = plus(l, 40, 2, 5), k = top(p, 'beacon') ? 1.3 : 1.15; lob(g, p, z, 0.4, { kind: bulletOf('flare2'), land: (x, y) => burst(g, p, x, y, l >= 3 ? 125 : 95, 24 * m, TINT.fire, z => { burn(g, z, p, 12 * m, 4); frail(g, z, k, 4); }) }); return true;
  } },
  torch: { delay: l => l >= 4 ? 0.52 : 0.7, use(g, p, l) { const m = plus(l, 40, 2, 5); return !!swing(g, p, 118 * (l >= 3 ? 1.25 : 1), 0.85, 13 * m, TINT.fire, z => burn(g, z, p, 9 * m * (top(p, 'torch') ? 2 : 1), 3)); } },
  pickaxe: { delay: l => l >= 3 ? 0.95 : 1.25, use(g, p, l) { p.picks = (p.picks ?? 0) + 1; const big = top(p, 'pickaxe') && p.picks % 3 === 0, hit = swing(g, p, 98 * (l >= 4 ? 1.25 : 1), 0.6, 40 * plus(l, 40, 2, 5) * (big ? 3 : 1), big ? TINT.gold : TINT.steel, z => stun(g, z, 0.3)); if (!hit) p.picks--; return !!hit; } },
  beartrap: { delay: l => l >= 4 ? 2.4 : 3.2, use(g, p, l) {
    const z = aim(g, p, 420); if (!z) return false; const n = 1 + up(l, 3), m = plus(l, 40, 2, 5); if (count(g, p, kindOf('trap2')) > 6) return false;
    for (let i = 0; i < n; i++) { const k = 0.45 + i * 0.3; const at = { x: p.x + (z.x - p.x) * k, y: p.y + (z.y - p.y) * k }; g.move(at, 0, 0, 14); place(g, p, 'trap2', { ...at, r: 0, life: 14 * lasting(p), tick: 0.4, run: (d, dt) => { if ((d.tick -= dt) > 0) return; const o = near(g, d, 36)[0]; if (!o) return; d.life = 0; const list = top(p, 'beartrap') ? near(g, d, 110) : [o]; for (const q of list) { g.hit(q, 66 * m, p); stun(g, q, 2.2); } wave(g, d.x, d.y, top(p, 'beartrap') ? 110 : 45, TINT.steel); } }); } return true;
  } },
  honey: { delay: () => 5, use(g, p, l) {
    const z = aim(g, p, 420); if (!z) return false; const m = plus(l, 50, 3, 5); place(g, p, 'honey2', { x: z.x, y: z.y, r: sized(g, p, l >= 2 ? 130 : 100), life: (5.5 + 2 * up(l, 4)) * lasting(p), run: (d, dt) => { if (top(p, 'honey')) for (const z of near(g, d, d.r * 2)) pull(g, z, d, 60 * dt); if (every(d, dt, 0.4)) for (const z of near(g, d, d.r)) { slow(g, z, 0.7); frail(g, z, 1.2, 0.8); g.hit(z, 6 * m, p); } } }); return true;
  } },
  medkit: { delay: l => l >= 4 ? 5.6 : 7, use(g, p, l) {
    const down = top(p, 'medkit') && [...g.players.values()].find(q => !q.alive && !q.dead && dist(q, p) < 600), q = down || worst(g, p, 600), z = q ?? aim(g, p, 380); if (!z) return false; const r = l >= 3 ? 150 : 115, h = 10 + 5 * up(l, 2, 5);
    lob(g, p, z, 0.5, { kind: bulletOf('medkit2'), land: (x, y) => { for (const q of crew(g)) if (dist(q, { x, y }) < r) mend(g, q, h); if (top(p, 'medkit')) lift(g, { x, y }, r, 0.5); burst(g, p, x, y, r, 40, TINT.heal, z => stun(g, z, 0.5)); } }); return true;
  } },
  lantern: { delay: () => 0.5, use(g, p, l) {
    const R = 150 * (l >= 3 ? 1.25 : 1); for (const q of crew(g)) if (dist(q, p) < R) { q.cover = { k: l >= 5 ? 0.85 : 0.9, until: g.time + 0.8 }; if (top(p, 'lantern')) mend(g, q, q.maxHp * 0.005); }
    if (!count(g, p, kindOf('warm'))) place(g, p, 'warm', { r: R, life: 1e9, air: true, run: (d, dt) => { const l = p.up[UP.lantern]; if (!p.alive || !g.players.has(p.id) || !l) { d.life = 0; return; } d.x = p.x; d.y = p.y; d.r = 150 * (l >= 3 ? 1.25 : 1); if (every(d, dt, 0.4)) for (const z of near(g, d, d.r)) g.hit(z, 5 * plus(l, 50, 2, 4), p); } }); return true;
  } },
};
