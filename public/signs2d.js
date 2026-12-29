// Les signaux au sol dans l'affichage 2D, avec les mêmes couleurs qu'en 3D (3d/signs.js) ; et la flèche « va par là » au pied du joueur, dans les deux.
import { THING } from '../src/fight-kit.js';
import { POWERS } from '../src/fights-arene.js';

const TAU = Math.PI * 2, RED = '#ff1230', HOT = '#ff5a3c', SAFE = '#25f58a', TEAM = '#2f9bff', EDGE = '#1a0210';
// Aide du niveau de difficulté (levels.js) : 2, flèche au pied du joueur ; 1, tout le marquage au sol ; 0, les zones seules, sans flèches ni endroits sûrs.
export const aids = { level: 2 };
export const LOOK = { danger: SAFE, go: SAFE, team: '#4aa8ff', hit: '#ffd23f' };
const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.fill(); };
const ring = (g, x, y, r, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.stroke(); };
const pie = (g, x, y, r, a, half, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y); g.arc(x, y, Math.max(0, r), a - half, a + half); g.fill(); };
export function arrow2d(g, x, y, a, size, color = RED, o = 1, edge = color === RED ? '#fff' : EDGE) {
  if (!aids.level) return; g.save(); g.globalAlpha *= Math.max(0, o); g.translate(x, y); g.rotate(a); g.scale(size, size); g.beginPath(); for (const [u, v] of [[-1, -0.36], [0.05, -0.36], [0.05, -0.9], [1, 0], [0.05, 0.9], [0.05, 0.36], [-1, 0.36]]) g.lineTo(u, v); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 0.34; g.strokeStyle = edge; g.stroke(); g.fillStyle = color; g.fill(); g.restore();
}
export function lane2d(g, x, y, a, len, half, now) {
  g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = 0.42 + 0.14 * Math.sin(now / 85); g.fillStyle = RED; g.fillRect(0, -half, len, half * 2); g.globalAlpha = 1; for (const [c, w] of [[EDGE, 9], ['#fff', 4]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(0, half * s); g.lineTo(len, half * s); } g.stroke(); }
  for (let d = (now / 3.2) % 110; d < len - 20; d += 110) arrow2d(g, d, 0, 0, Math.min(38, half * 0.8), RED, Math.min(1, d / 60, (len - d) / 60)); g.restore();
}
export function sector2d(g, x, y, r, a, half, k, now) { g.save(); g.globalAlpha = 0.5 + 0.14 * Math.sin(now / (k > 0.65 ? 55 : 110)); pie(g, x, y, r, a, half, RED); g.globalAlpha = 0.45; pie(g, x, y, r * k, a, half, HOT); g.globalAlpha = 1; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a - half, a + half); g.closePath(); g.strokeStyle = EDGE; g.lineWidth = 9; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); g.restore(); }
export function zone2d(g, x, y, r, k, now) { disc(g, x, y, r, '#ff123055'); disc(g, x, y, r * k, '#ff123088'); ring(g, x, y, r, EDGE, 8); ring(g, x, y, r, now % 220 < 110 ? '#fff' : '#ff8a90', 4); }
export function spot2d(g, x, y, r, color, k, now, pull) {
  disc(g, x, y, r, color + '66'); disc(g, x, y, r * k, color + '77'); ring(g, x, y, r, EDGE, 13); ring(g, x, y, r, color, 8); ring(g, x, y, r, '#fff', 3);
  if (pull) for (let j = 0; j < 4; j++) { const q = j * TAU / 4 + 0.785, d = r + 50 - 12 * Math.sin(now / 130); arrow2d(g, x + Math.cos(q) * d, y + Math.sin(q) * d, q + Math.PI, 24, color); }
}
// Ce que pose le Maître du Temps. Renvoie true si c'était à lui.
export function sign2d(g, [, kind, x, y, r, a, k, c], now) {
  const f = k / 100, half = c / 100;
  if (kind === THING.slice) {
    if (aids.level) pie(g, x, y, r, half > 1.5 ? a + Math.PI : a + half * 2, half, SAFE + '2e'); sector2d(g, x, y, r, a, half, f, now);
    if (half > 1.5) { const u = Math.cos(a), v = Math.sin(a), s = (now / 9) % 60; for (const deep of [150, 340, 530]) for (const w of [-460, -230, 0, 230, 460]) if (Math.hypot(deep, w) < r - 60) arrow2d(g, x + u * (deep - s + 30) - v * w, y + v * (deep - s + 30) + u * w, a + Math.PI, 38); }
    else for (const [d, size] of [[250, 22], [430, 29], [620, 34]]) for (const w of [-1, 1]) { const q = a + w * half * (0.3 + 0.35 * ((now / 700) % 1)); arrow2d(g, x + Math.cos(q) * d, y + Math.sin(q) * d, q + w * TAU / 4, size); }
  } else if (kind === THING.burst) pie(g, x, y, r, a, half, '#fff0b8cc');
  else if (kind === THING.tower) { const ok = c > 0; spot2d(g, x, y, r, ok ? SAFE : TEAM, f, now, !ok); g.fillStyle = '#20262b'; g.beginPath(); g.roundRect(x - 17, y - 24, 34, 44, 6); g.fill(); g.fillStyle = ok ? SAFE : '#fff'; g.beginPath(); g.roundRect(x - 12, y - 18, 24, 15, 3); g.fill(); g.fillStyle = '#ffd21f'; g.fillRect(x - 11, y + 4, 22, 8); }
  else if (kind === THING.bomb) { const beat = 0.5 + 0.5 * Math.sin(now / (f > 0.6 ? 45 : 100)); zone2d(g, x, y, r, f, now); for (let j = 0; j < 6; j++) { const q = j * TAU / 6 + now / 1400; arrow2d(g, x + Math.cos(q) * (r + 6 + 14 * beat), y + Math.sin(q) * (r + 6 + 14 * beat), q, 24); } }
  else if (kind === THING.rift) { disc(g, x, y, r * 1.07 * f, RED); disc(g, x, y, r * f, '#1a0830'); for (let j = 0; j < 3; j++) { g.save(); g.setLineDash([22, 16]); g.lineDashOffset = now / 18 * (j % 2 ? -1 : 1); ring(g, x, y, r * f * (0.88 - j * 0.27), j % 2 ? '#ff5aa8' : '#b45aff', 6); g.restore(); } }
  else if (kind === THING.tile) spot2d(g, x, y, r, SAFE, k > 0 ? f : 1, now, k > 0);
  else if (kind === THING.hands) { if (!k) return false; const dir = c ? 1 : -1, wide = 0.42, on = k >= 100; for (const [turn, len] of [[0, r], [Math.PI, POWERS.hands.hour]]) { const q = a + turn; g.save(); g.globalAlpha = on ? 0.55 : 0.32 + 0.2 * Math.sin(now / 80); pie(g, x, y, len, q + dir * wide, wide, RED); g.globalAlpha = 1; for (let d = 130, i = 0; d < len - 30; d += 105, i++) { const e = q + dir * (0.24 + 0.32 * ((now / 620 + i * 0.13) % 1)); arrow2d(g, x + Math.cos(e) * d, y + Math.sin(e) * d, e + dir * TAU / 4, 19 + d / 42); } g.restore(); } return false; }
  else return false; return true;
}
// Un pouvoir au sol est en cours : le cadran s'assombrit pour que les signaux ressortent.
export const loud = list => !!list?.some(q => q[1] === THING.slice || q[1] === THING.tower || q[1] === THING.tile || q[1] === THING.bomb || q[1] === THING.hands && q[6] > 0 || q[1] === THING.claw || q[1] === THING.stack || q[1] === THING.cover);

// Au pied du joueur : une grosse flèche vers l'endroit où aller, et un repère sur place. to : point du jeu et hauteur vers l'écran ; s : réponse de guide().
export function steer(g, s, at, to, q, now, W, H) {
  if (aids.level < 2) return;
  const [u, v] = to(at.x, at.y, 0.1); if (s.ok) { g.save(); g.lineCap = g.lineJoin = 'round'; for (const [c, w] of [[EDGE, 11], [SAFE, 5.5]]) { g.strokeStyle = c; g.lineWidth = w * q; g.beginPath(); g.moveTo(u + 30 * q, v - 6 * q); g.lineTo(u + 38 * q, v + 3 * q); g.lineTo(u + 54 * q, v - 17 * q); g.stroke(); } g.restore(); return; }
  const [x, y] = to(s.x, s.y, 0.1), a = Math.atan2(y - v, x - u), far = Math.hypot(x - u, y - v), color = LOOK[s.look], beat = 0.5 + 0.5 * Math.sin(now / 110);
  if (far > 24 * q) arrow2d(g, u + Math.cos(a) * (74 + 12 * beat) * q, v + Math.sin(a) * (74 + 12 * beat) * q, a, (31 + 3 * beat) * q, color, 1, s.look === 'danger' ? '#fff' : EDGE);
  if (s.look !== 'danger' && far > 90 * q && x > 0 && y > 0 && x < W && y < H) arrow2d(g, x, y - (s.look === 'hit' ? 112 : 64) * q - 14 * beat * q, Math.PI / 2, 24 * q, color, 1, EDGE);
}
