// Les signaux au sol, les mêmes dans tous les combats : rouge, on s'en va ; vert, on y va ; bleu, on se répartit.
// Chaque forme a un bord sombre puis un bord clair, pour ressortir sur n'importe quel sol.
import * as T from 'three';
import { THING } from '../../src/fight-kit.js';
import { POWERS } from '../../src/fights-arene.js';
import { aids } from '../signs2d.js';

const TAU = Math.PI * 2;
export const RED = '#ff1230', HOT = '#ff5a3c', SAFE = '#25f58a', TEAM = '#2f9bff', EDGE = '#1a0210', PALE = '#ffe9e0';
export function signStage({ item, mark, beam, puff, light, U }) {
  const flat = pts => new T.ShapeGeometry(new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y)))).rotateX(-Math.PI / 2);
  const bolt = flat([[-1, -0.36], [0.05, -0.36], [0.05, -0.9], [1, 0], [0.05, 0.9], [0.05, 0.36], [-1, 0.36]]), rim = flat([[-1.18, -0.56], [-0.15, -0.56], [-0.15, -1.32], [1.3, 0], [-0.15, 1.32], [-0.15, 0.56], [-1.18, 0.56]]), strip = flat([[0, -1], [1, -1], [1, 1], [0, 1]]);
  const wedges = new Map(), arcs = new Map(), keyed = (map, half, make) => { const k = Math.round(half * 100); if (!map.has(k)) map.set(k, make().rotateX(-Math.PI / 2)); return map.get(k); };
  const wedge = half => keyed(wedges, half, () => new T.CircleGeometry(1, Math.max(12, Math.round(half * 30)), -half, half * 2)), arc = half => keyed(arcs, half, () => new T.RingGeometry(0.965, 1, Math.max(12, Math.round(half * 30)), 1, -half, half * 2));
  // Grosse flèche. a : direction ; size : demi-longueur.
  function arrow(x, y, a, size, color = RED, o = 1, h = 0.08) { if (!aids.level) return; mark(rim, x, y, size, color === RED ? '#ffffff' : EDGE, o, h, -a); mark(bolt, x, y, size, color, o, h + 0.004, -a); }
  // Bande rouge d'une charge : elle se remplit de flèches qui filent dans le sens du danger.
  function lane(x, y, a, len, half, now) {
    const c = Math.cos(a), s = Math.sin(a), beat = 0.5 + 0.5 * Math.sin(now / 85);
    mark(strip, x, y, len, RED, 0.34 + 0.16 * beat, 0.05, -a).scale.set(len / U, 1, half / U);
    for (const w of [-1, 1]) beam(x - s * half * w, 0.1, y + c * half * w, x + c * len - s * half * w, 0.1, y + s * len + c * half * w, 0.12, RED, PALE);
    for (let d = (now / 3.2) % 130; d < len - 20; d += 130) arrow(x + c * d, y + s * d, a, Math.min(44, half * 0.85), RED, Math.min(1, d / 70, (len - d) / 70));
  }
  // Part de disque dangereuse. k : 0 à 1, elle se remplit jusqu'au coup.
  function sector(x, y, r, a, half, k, now, border = true) {
    const beat = 0.5 + 0.5 * Math.sin(now / (k > 0.65 ? 55 : 110)); mark(wedge(half), x, y, r, RED, 0.42 + 0.14 * beat, 0.05, -a); mark(wedge(half), x, y, r * k, HOT, 0.42, 0.055, -a); mark(arc(half), x, y, r, '#ffffff', 0.95, 0.06, -a);
    if (border) for (const w of [-1, 1]) beam(x + Math.cos(a + w * half) * 24, 0.12, y + Math.sin(a + w * half) * 24, x + Math.cos(a + w * half) * r, 0.12, y + Math.sin(a + w * half) * r, 0.13, RED, '#ffffff');
  }
  // Cercle rouge annoncé.
  function zone(x, y, r, k, now) { mark('disc', x, y, r, RED, 0.34, 0.035); mark('disc', x, y, r * k, RED, 0.5, 0.04); mark('thick', x, y, r * 1.02, EDGE, 0.75, 0.045); mark('ring', x, y, r, '#ffffff', 0.7 + 0.3 * Math.sin(now / 70), 0.05); }
  // Rond où il faut se tenir : des flèches y descendent.
  function spot(x, y, r, color, k, now, pull = true) {
    const beat = 0.5 + 0.5 * Math.sin(now / 130); mark('disc', x, y, r, color, 0.38, 0.045); if (k > 0) mark('disc', x, y, r * k, color, 0.42, 0.05); mark('thick', x, y, r * 1.1, EDGE, 0.8, 0.052); mark('thick', x, y, r * 1.02, color, 1, 0.056); mark('ring', x, y, r * 1.02, '#ffffff', 0.9, 0.06);
    if (aids.level) beam(x, 0, y, x, 5.5, y, 0.32 + 0.1 * beat, color, '#ffffff'); if (pull) for (let j = 0; j < 4; j++) { const q = j * TAU / 4 + 0.785, d = r + 62 - 24 * beat; arrow(x + Math.cos(q) * d, y + Math.sin(q) * d, q + Math.PI, 27, color, 1); }
  }
  // Ce que pose le Maître du Temps. Renvoie true si c'était à lui.
  function thing([id, kind, , , r, a, k, c], x, y, now, hands) {
    const f = k / 100;
    if (kind === THING.slice) {
      const half = c / 100; sector(x, y, r, a, half, f, now); if (half > 1.5) { // une moitié : tout le monde de l'autre côté
        if (aids.level) mark(wedge(half), x, y, r, SAFE, 0.2, 0.05, -a + Math.PI); if (aids.level) mark(arc(half), x, y, r, SAFE, 1, 0.06, -a + Math.PI);
        const u = Math.cos(a), v = Math.sin(a), slide = (now / 9) % 60; for (const deep of [150, 340, 530]) for (const w of [-460, -230, 0, 230, 460]) if (Math.hypot(deep, w) < r - 60) arrow(x + u * (deep - slide + 30) - v * w, y + v * (deep - slide + 30) + u * w, a + Math.PI, 42, RED);
      } else { if (aids.level) mark(wedge(half), x, y, r, SAFE, 0.17, 0.05, -a - half * 2); const slide = (now / 700) % 1; for (const [d, size] of [[250, 24], [430, 32], [620, 38]]) for (const w of [-1, 1]) { const q = a + w * half * (0.3 + 0.35 * slide); arrow(x + Math.cos(q) * d, y + Math.sin(q) * d, q + w * TAU / 4, size, RED); } }
    } else if (kind === THING.burst) { mark(wedge(c / 100), x, y, r, '#fff2c0', 0.75, 0.07, -a, null, true); for (let j = 0; j < 14; j++) { const q = a + (j % 5 / 2 - 1) * c / 110, d = r * (0.15 + (j * 0.618 % 1) * 0.8); puff(x + Math.cos(q) * d, 0.5 + 0.5 * Math.sin(now / 60 + j), y + Math.sin(q) * d, 0.6, j % 2 ? '#ff7a20' : '#ffd45a'); } light(0, x + Math.cos(a) * 300, y + Math.sin(a) * 300, '#ff8a2c', 60); }
    else if (kind === THING.tower) { const ok = c > 0; spot(x, y, r, ok ? SAFE : TEAM, f, now, !ok); item('badger').at(x / U, 0, y / U, 0, 0.3, 0, 1.15); if (!ok) light(id % 2, x, y, TEAM, 30); }
    else if (kind === THING.bomb) { const beat = 0.5 + 0.5 * Math.sin(now / (f > 0.6 ? 45 : 100)); mark('disc', x, y, r, RED, 0.26 + 0.14 * beat, 0.05); mark('disc', x, y, r * f, HOT, 0.35, 0.053); mark('thick', x, y, r * 1.02, EDGE, 0.7, 0.055); mark('ring', x, y, r, '#ffffff', 1, 0.06); for (let j = 0; j < 6; j++) { const q = j * TAU / 6 + now / 1400; arrow(x + Math.cos(q) * (r + 6 + 18 * beat), y + Math.sin(q) * (r + 6 + 18 * beat), q, 27, RED); } item('expired').at(x / U, 3.3 + 0.1 * beat, y / U, 0, now / 500, 0, 1.2); }
    else if (kind === THING.rift) { mark('disc', x, y, r * 1.08 * f, RED, 0.75, 0.032); mark('disc', x, y, r * f, '#1a0830', 0.95, 0.036); for (let j = 0; j < 3; j++) mark('dash', x, y, r * f * (0.92 - j * 0.27), j % 2 ? '#ff5aa8' : '#b45aff', 0.95, 0.04, now / (700 + j * 300) * (j % 2 ? -1 : 1)); for (let j = 0; j < 5; j++) { const q = (now / 1300 + j / 5) % 1; puff(x + Math.cos(j * 2.4) * r * 0.6 * f, q * 1.6, y + Math.sin(j * 2.4) * r * 0.6 * f, 0.13 * (1 - q) * f, '#c46aff'); } }
    else if (kind === THING.tile) spot(x, y, r, SAFE, k > 0 ? f : 1, now, k > 0);
    else if (kind === THING.hands && k > 0) { // devant chaque aiguille, la zone rouge où elle arrive, et des flèches dans son sens
      const on = k >= 100, dir = c ? 1 : -1, wide = 0.42; for (const [turn, len] of [[0, r], [Math.PI, POWERS.hands.hour]]) {
        const q = hands.a + turn, u = Math.cos(q), v = Math.sin(q); mark(wedge(wide), x, y, len, RED, on ? 0.5 : 0.28 + 0.2 * Math.sin(now / 80), 0.05, -(q + dir * wide)); mark(arc(wide), x, y, len, '#ffffff', 0.9, 0.056, -(q + dir * wide)); mark(wedge(wide * 0.5), x, y, len, HOT, on ? 0.4 : 0.2, 0.053, -(q + dir * wide * 0.5));
        for (const s of [-1, 1]) beam(x - v * s * 20, 0.62, y + u * s * 20, x + u * len - v * s * 6, 0.62, y + v * len + u * s * 6, on ? 0.16 : 0.08, RED, '#ffffff');
        for (let d = 130, i = 0; d < len - 30; d += 105, i++) { const e = q + dir * (0.24 + 0.32 * ((now / 620 + i * 0.13) % 1)); arrow(x + Math.cos(e) * d, y + Math.sin(e) * d, e + dir * TAU / 4, 22 + d / 38, RED); }
      }
    } else return kind === THING.hands; return true;
  }
  return { arrow, lane, sector, zone, spot, thing };
}
