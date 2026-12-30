// Salle des serveurs : de vraies armes de jeu de tir. On vise et on tire soi-même (aim renvoie null tant qu'on ne tire pas).
import { TAU, volley, lob, every, chill, frozen, frail, burn, push, sized, lasting, along, foes } from '../gestes.js';
import { bulletOf, TINT } from '../looks.js';
import { ZOMBIES } from '../shared.js';
import { reach, sees } from '../servers.js';
import { up, plus, top, aim, any, bullet, place, line, wave, burst, swing, near, angle, dist, stun, slow, boss, with_ } from './outils.js';
import { pets } from './froid.js';

export const SERVEURS = {
  shotcable: { delay: l => l >= 4 ? 0.72 : 0.95, use(g, p, l) {
    const z = aim(g, p, 420); if (!z) return false; const n = 7 + 2 * up(l, 3), fire = a => volley(g, p, a, n, 0.062, { kind: bulletOf('cable2'), speed: 980, life: 0.38, dmg: 9.5 * plus(l, 30, 2, 5), pierce: 2, tool: 'shotcable' }), a = angle(p, z);
    fire(a); if (top(p, 'shotcable')) place(g, p, 'telegraph', { r: 0, life: 0.14, air: true, run: () => {}, done: () => { if (p.alive) fire(g.fps ? p.aim : a); } }); return true;
  } },
  fibre: { delay: l => 1.7 / (1 + 0.3 * up(l, 3, 5)), use(g, p, l) {
    const z = aim(g, p, 1300); if (!z) return false; const a = g.fps ? p.aim : angle(p, z), len = g.fps ? reach(p, a, 1400, g.obstacles) : 900; let dmg = 58 * plus(l, 40, 2, 4); with_(g, 'fibre', a);
    for (const o of along(g, p, a, len, 7).sort((u, v) => dist(u, p) - dist(v, p))) { g.hit(o, dmg, p); if (top(p, 'fibre')) dmg = Math.min(400, dmg * 1.25); } line(g, p, { x: p.x + Math.cos(a) * len, y: p.y + Math.sin(a) * len }, TINT.heal, 4); return true;
  } },
  usb: { delay: l => l >= 4 ? 2 : 2.6, use(g, p, l) {
    const z = aim(g, p, 420); if (!z) return false; const r = l >= 2 ? 135 : 108, m = plus(l, 40, 3, 5);
    lob(g, p, z, 0.5, { kind: bulletOf('usb2'), land: (x, y) => { burst(g, p, x, y, r, 45 * m, undefined, null, 'usb'); if (top(p, 'usb')) for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + g.random(); later.push([{ x, y }, { x: x + Math.cos(a) * 95, y: y + Math.sin(a) * 95 }]); } } });
    const later = []; if (top(p, 'usb')) place(g, p, 'telegraph', { r: 0, life: 1.2, air: true, run: () => { while (later.length) { const [from, to] = later.shift(); lob(g, p, to, 0.35, { kind: bulletOf('usb2'), land: (x, y) => burst(g, p, x, y, 82, 28 * m, undefined, null, 'usb') }).lob = { x: from.x, y: from.y, to, t: 0, time: 0.35 }; } } }); return true;
  } },
  ups: { delay: l => l >= 4 ? 3 : 4, use(g, p, l) {
    const z = aim(g, p, 430); if (!z) return false; const R = l >= 3 ? 145 : 112, m = plus(l, 40, 2, 5);
    const b = bullet(g, p, angle(p, z), 'orb', { speed: 210, life: 2.7, dmg: 24 * m, pierce: 99, size: 22, tool: 'ups', end: top(p, 'ups') ? b => burst(g, p, b.x, b.y, 170, 70, TINT.water, z => stun(g, z, 0.8), 'ups') : null });
    place(g, p, 'telegraph', { r: 0, life: 2.7, air: true, free: true, run: (d, dt) => { if (!g.bullets.includes(b)) { d.life = 0; return; } if (!every(d, dt, 0.25)) return; with_(g, 'ups', b); for (const o of near(g, b, R).slice(0, 5)) { g.hit(o, 10 * m, p); g.fx.push(['z', [[Math.round(b.x), Math.round(b.y)], [Math.round(o.x), Math.round(o.y)]]]); } } }); return true;
  } },
  airduster: { delay: () => 0.12, use(g, p, l) {
    const cold = l >= 4 ? 0.17 : 0.11; return !!swing(g, p, 235 * (l >= 3 ? 1.25 : 1), 0.3, 3 * plus(l, 50, 2, 5), TINT.ice, z => { if (z.hp <= 0 && top(p, 'airduster') && frozen(g, z)) burst(g, p, z.x, z.y, 90, 26, TINT.ice); else chill(g, z, cold, 2); }, 'airduster');
  } },
  firewall: { delay: () => 7, use(g, p, l) {
    const z = aim(g, p, 420); if (!z) return false; const a = g.fps ? p.aim : angle(p, z), far = Math.min(170, dist(p, z)), len = sized(g, p, l >= 2 ? 300 : 210), m = plus(l, 50, 3, 5), c = -Math.sin(a), s = Math.cos(a), life = (5 + 2 * up(l, 4)) * lasting(p);
    place(g, p, 'flames', { x: p.x + Math.cos(a) * far, y: p.y + Math.sin(a) * far, a: a + Math.PI / 2, r: len, len, life, run: (d, dt) => { if (!every(d, dt, 0.3)) return; with_(g, 'firewall'); for (const z of foes(g)) { const t = (z.x - d.x) * c + (z.y - d.y) * s, off = (z.x - d.x) * s - (z.y - d.y) * c; if (Math.abs(t) > len / 2 + 8 || Math.abs(off) > ZOMBIES[z.type].r + 20) continue; g.hit(z, 13 * m, p); burn(g, z, p, 9 * m, 2.5); slow(g, z, 0.5); } } });
    if (top(p, 'firewall')) place(g, p, 'firering', { r: 120, life, air: true, free: true, run: (d, dt) => { d.x = p.x; d.y = p.y; if (!every(d, dt, 0.35)) return; with_(g, 'firewall'); for (const z of near(g, d, 135)) if (dist(z, d) > 80) { g.hit(z, 12, p); burn(g, z, p, 10, 2); } } }); return true;
  } },
  disk: { delay: l => l >= 4 ? 1.2 : 1.6, use(g, p, l) {
    const z = aim(g, p, 460); if (!z) return false; const o = { kind: bulletOf('disk2'), speed: 640, life: 2.4, dmg: 23 * plus(l, 40, 2, 5), pierce: 99, bounce: 4 + 2 * up(l, 3), size: 5, tool: 'disk' }; let split = top(p, 'disk');
    volley(g, p, angle(p, z), 1, 0, { ...o, knock: b => { if (!split) return; split = false; later.push(b); } });
    const later = []; if (split) place(g, p, 'telegraph', { r: 0, life: 2.4, air: true, run: d => { for (const b of later.splice(0)) { for (const u of [-0.45, 0.45]) bullet(g, p, b.a + u, 'disk2', { ...o, x: b.x, y: b.y }); d.life = 0; } } }); return true;
  } },
  ping: { delay: l => l >= 4 ? 3.4 : 4.5, use(g, p, l) {
    const R = 330 * (l >= 2 ? 1.25 : 1); if (!any(g, p, R)) return false; const m = plus(l, 50, 3, 5), go = k => burst(g, p, p.x, p.y, R, 21 * m * k, TINT.heal, z => { slow(g, z, 0.8); frail(g, z, 1.15, 2.5); }, 'ping');
    go(1); if (top(p, 'ping')) place(g, p, 'telegraph', { r: 0, life: 0.6, air: true, run: () => {}, done: () => { if (p.alive) go(2); } }); return true;
  } },
  antivirus: { delay: () => 0.5, use(g, p, l) { return pets(g, p, l, 'antivirus', 'robot2', 2); } },
  rackfan: { delay: () => 0.2, use(g, p, l) {
    const k = l >= 2 ? 26 : 18; return !!swing(g, p, 215 * (l >= 3 ? 1.25 : 1), l >= 5 ? 0.75 : 0.5, 4 * plus(l, 60, 4), TINT.white, (z, a) => { const x = z.x, y = z.y; push(g, z, a, k); if (top(p, 'rackfan') && !boss(z) && !(z.crushAt > g.time) && Math.hypot(z.x - x, z.y - y) < k * 0.3) { z.crushAt = g.time + 0.6; g.hit(z, 45, p); wave(g, z.x, z.y, 40, TINT.steel); } }, 'rackfan');
  } },
};
