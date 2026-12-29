// La tour vue de côté, pour l'affichage 2D : décor, planchers, échelles, ascenseur, nacelle. Les personnages restent dessinés par client.js.
import { STAGES, SIDE, BASE, DESK, FOOT, COL, LEVELS_UP, LIFT, levelY, solidsOf, crackX, crackY } from '../src/tour.js';
import { officeFx2d } from './duels-tour2d.js';
import { TOP, paintSky, paintWall } from './tour-art.js';

const box = (c, x, y, w, h, fill, r = 0) => { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const disc = (c, x, y, r, fill) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
export const SLAB = ['#8d9c98', '#b58a58', '#83937f', '#7a4f33', '#6b7388'], EDGE = ['#5c6b68', '#7d5a35', '#56655a', '#432a1b', '#444b5e'];
const floors = [];
// Décor fixe d'un étage, peint une seule fois.
export function stageFloor(n) {
  if (floors[n]) return floors[n];
  const cv = document.createElement('canvas'); cv.width = 2400; cv.height = 1600; const c = cv.getContext('2d'); paintSky(c, n); paintWall(c, n);
  if (!STAGES[n].roof) { box(c, SIDE.l - 16, TOP - 16, SIDE.r - SIDE.l + 32, 18, EDGE[n]); }
  box(c, 0, BASE, 2400, 200, STAGES[n].roof ? '#3c4254' : '#565c62'); box(c, SIDE.l - 16, BASE, SIDE.r - SIDE.l + 32, 26, SLAB[n]); box(c, SIDE.l - 16, BASE + 22, SIDE.r - SIDE.l + 32, 10, EDGE[n]);
  return floors[n] = cv;
}
export const thumbTour = () => { const cv = document.createElement('canvas'); cv.width = 2400; cv.height = 1600; const c = cv.getContext('2d'); c.drawImage(stageFloor(0), 0, 0); scene(c, solidsOf(0), 0, 0); return cv; };
function furniture(c, p) {
  const { x1: x, y, look } = p, w = p.x2 - p.x1, h = DESK;
  if (look === 'plant') { box(c, x + w / 2 - 34, y + 26, 68, 32, '#8f5238', 6); for (let i = 0; i < 9; i++) disc(c, x + w / 2 - 34 + i * 8.5, y + 16 + (i % 3) * 7, 14, i % 2 ? '#3f7f49' : '#2f6a3d'); box(c, x, y, w, 6, '#6d4a35', 3); return; }
  if (look === 'sofa') { box(c, x, y, w, 34, '#5b6f86', 10); box(c, x, y + 26, w, 24, '#6d839c', 8); box(c, x - 3, y + 16, 16, 38, '#4d6075', 6); box(c, x + w - 13, y + 16, 16, 38, '#4d6075', 6); box(c, x + 8, y + 50, 8, 8, '#2b3038'); box(c, x + w - 16, y + 50, 8, 8, '#2b3038'); return; }
  if (look === 'vending' || look === 'files') { box(c, x, y, w, h, look === 'files' ? '#76827a' : '#8a5648', 4); for (let u = 6; u < w - 20; u += (w - 12) / 3) { box(c, x + u, y + 8, (w - 12) / 3 - 5, 19, '#ffffff22', 2); box(c, x + u, y + 31, (w - 12) / 3 - 5, 19, '#ffffff22', 2); box(c, x + u + 10, y + 15, 14, 4, '#e8e6da'); } return; }
  if (look === 'clim' || look === 'vent') { box(c, x, y, w, h, '#8b95a5', 4); for (let u = 8; u < w - 40; u += 48) { disc(c, x + u + 21, y + 30, 20, '#4a5364'); disc(c, x + u + 21, y + 30, 6, '#8b95a5'); } box(c, x, y, w, 5, '#a9b3c2', 2); return; }
  const top = { meal: '#d9d2c0', board: '#5e3a24', boss: '#4a2a18' }[look] ?? '#c7a87c'; box(c, x, y, w, 10, top, 3); box(c, x + 10, y + 10, 8, h - 10, '#4f565e'); box(c, x + w - 18, y + 10, 8, h - 10, '#4f565e');
  if (look === 'desk' || look === 'boss') { box(c, x + w - 62, y + 10, 44, h - 14, '#a98a60', 2); }
}
// Tout ce qui peut changer : planchers, échelles et meubles.
export function scene(c, S, n) {
  for (const l of S.ladders) { for (const s of [-15, 12]) box(c, l.x + s, l.y1 - 22, 4, l.y2 - l.y1 + 22, '#d7dde4', 2); for (let y = l.y2 - 14; y > l.y1 - 16; y -= 20) box(c, l.x - 13, y, 26, 4, '#aab4bf', 1); }
  for (const p of S.pieces) if (p.look === 'stack') continue; else if (p.kind === 'desk') furniture(c, p); else if (p.kind === 'slab') { box(c, p.x1, p.y, COL, 14, SLAB[n]); box(c, p.x1, p.y + 11, COL, 6, EDGE[n]); }
}
export function tour2d(c, tw, now) {
  const [n, gone, cracks, wins, [ly, , state]] = tw, S = solidsOf(n, gone);
  // Ascenseur
  const lit = state < 2, blink = now % 500 < 250; box(c, LIFT.x - 1.5, TOP, 3, ly - LIFT.h - TOP, '#8a94a2'); box(c, LIFT.x - 74, ly - LIFT.h, 148, LIFT.h, '#77828f', 5); box(c, LIFT.x - 66, ly - LIFT.h + 8, 132, LIFT.h - 14, lit ? '#e9dcae' : blink ? '#5a2c2a' : '#33383f'); box(c, LIFT.x - 74, ly - 7, 148, 8, '#4f5964');
  if (lit) { box(c, LIFT.x - 60, ly - 92, 120, 4, '#b99f62', 2); box(c, LIFT.x - 5, ly - 112, 10, 3, '#4c9f6a'); }
  scene(c, S, n);
  for (const [i, side] of wins.entries()) for (const [k, w] of side.entries()) { // fenêtres des façades, vues par la tranche
    const x = i ? SIDE.r + 2 : SIDE.l - 14, y = levelY(k); if (STAGES[n].roof) continue; box(c, x, y - 185, 12, 40, EDGE[n]); box(c, x, y - 34, 12, 48, EDGE[n]);
    const d = w === 1 ? Math.sin(now / 25) * 3 : 0; if (k && w < 2) { box(c, x + 3 + d, y - 146, 6, 113, w ? '#ffb0a0' : '#c3ecff'); if (w) { c.strokeStyle = '#ff5a4a'; c.lineWidth = 3; c.strokeRect(x - 8, y - 150, 28, 120); } } else for (const v of [-146, -44]) box(c, x + 3, y + v, 6, 10, '#c3ecff');
  }
  for (const [id, left, down] of cracks) { const x = crackX(id), y = crackY(id); if (down) { c.globalAlpha = 0.5 + 0.4 * Math.sin(now / 70); c.strokeStyle = '#8fe6b0'; c.lineWidth = 4; c.setLineDash([14, 10]); c.strokeRect(x + 4, y, COL - 8, 14); c.setLineDash([]); c.globalAlpha = 1; continue; }
    c.globalAlpha = 0.5 + 0.35 * Math.sin(now / 60); box(c, x, y - 4, COL, 24, '#ff3b2a'); c.globalAlpha = 1; c.strokeStyle = '#1c1210'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(x + i * COL / 8, y + 8 + (i % 2 ? 7 : -6)); c.stroke(); }
}
// La nacelle du laveur, puis ses attaques : bande rouge sur le niveau visé, vague de mousse.
export function nacelle2d(c, x, y, now) { const f = y + FOOT; for (const u of [-52, 50]) box(c, x + u, 0, 2.5, f - 60, '#c9d1da'); box(c, x - 60, f, 120, 9, '#c98a2e', 2); box(c, x - 60, f - 34, 120, 5, '#c98a2e', 2); for (const u of [-60, -20, 18, 55]) box(c, x + u, f - 34, 5, 36, '#c98a2e'); box(c, x + 26, f - 24, 24, 24, '#5f7f9f', 3); disc(c, x + 34, f - 26, 7, '#ffffffcc'); disc(c, x + 43, f - 28, 6, '#ffffffcc'); }
export function wash2d(c, wash, now) {
  if (!wash?.[1]) return; const [side, kind, level, warn, front] = wash, y = levelY(level), dir = side ? -1 : 1, h = kind === 1 ? 46 : 96;
  if (warn > 0) { c.globalAlpha = 0.3 + 0.18 * Math.sin(now / 80); box(c, SIDE.l, y - h, SIDE.r - SIDE.l, h, '#ff2a20'); c.globalAlpha = 0.9; c.strokeStyle = '#ffd0c8'; c.lineWidth = 5; for (let x = SIDE.l + 60; x < SIDE.r - 40; x += 130) { c.beginPath(); c.moveTo(x - 12 * dir, y - h / 2 - 14); c.lineTo(x + 6 * dir, y - h / 2); c.lineTo(x - 12 * dir, y - h / 2 + 14); c.stroke(); } c.globalAlpha = 1; }
  else if (kind === 1) for (let i = 0; i < 26; i++) { const x = front - dir * i * 6; disc(c, x, y - 10 - Math.abs(Math.sin(i * 2.1 + now / 90)) * 34 * (1 - i / 34), 15 - i * 0.25, i % 3 ? '#ffffffe0' : '#bfe9ff'); }
}
export function wipe2d(c, f, k) { const [, x, , s] = f, e = k * k * (3 - 2 * k), at = x + ((s ? SIDE.r : SIDE.l) - x) * e; c.globalAlpha = 0.35 * (1 - k); box(c, Math.min(x, at), TOP, Math.abs(at - x), BASE - TOP, '#9fe6ff'); c.globalAlpha = Math.min(1, (1 - k) * 4); box(c, at - 10, TOP, 20, BASE - TOP, '#2f4b66', 4); box(c, at + (s ? 8 : -18), TOP, 10, BASE - TOP, '#ffc53a', 3); c.globalAlpha = 1; }
// --- Dessiné par-dessus l'image, pour les deux affichages
const FONT = '"Segoe UI",system-ui,sans-serif';
const write = (c, t, x, y, size, fill) => { c.font = `800 ${Math.round(size)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineWidth = size / 4; c.lineJoin = 'round'; c.strokeStyle = '#161b2c'; c.fillStyle = fill; c.strokeText(t, x, y); c.fillText(t, x, y); };
// Au-dessus de la cabine : son courant quand il baisse, la réparation pendant une panne, la flèche quand il faut partir. x, y : milieu du haut de la cabine.
export function liftTag(c, x, y, q, tw, now) {
  const [, charge, state, fix, left] = tw[4], bar = (f, col) => { const w = 96 * q, h = 9 * q; box(c, x - w / 2 - 2, y - 14 * q - 2, w + 4, h + 4, '#161b2ce0', 6); if (f > 0) box(c, x - w / 2, y - 14 * q, w * Math.min(1, f), h, col, 5); };
  if (tw[5]) { const h = Math.sin(now / 160) * 7 * q; c.fillStyle = '#5fe08f'; c.strokeStyle = '#161b2c'; c.lineWidth = 5 * q; c.lineJoin = 'round'; c.beginPath(); for (const [u, v] of [[-13, -62], [13, -62], [13, -38], [30, -38], [0, -8], [-30, -38], [-13, -38]]) c.lineTo(x + u * q, y + v * q + h); c.closePath(); c.stroke(); c.fill(); write(c, `${tw[5]} s`, x, y - 72 * q + h, 24 * q, '#fff'); return; }
  if (state === 2) { bar(fix / 100, '#5fe08f'); write(c, fix ? `Réparation ${fix} %` : 'En panne !', x, y - 22 * q, 17 * q, fix ? '#8ff0b4' : '#ffb347'); if (left <= 12) write(c, `Il lâche dans ${left} s`, x, y - 42 * q, 16 * q, '#ff8f80'); }
  else if (state === 4) write(c, `Redémarre dans ${left} s`, x, y - 10 * q, 15 * q, '#cfd8e6');
  else if (state < 2 && charge < 99) { bar(charge / 100, charge > 35 ? '#7fd0ff' : now % 400 < 200 ? '#ff6b57' : '#ffb347'); if (charge <= 35) write(c, 'Batterie faible', x, y - 22 * q, 15 * q, '#ffb347'); }
}
// Le trajet entre deux étages : l'image s'éteint, puis on lit où l'on arrive.
export function trip2d(c, tw, W, H) {
  const left = tw[6]; if (!(left > 0)) return; const dark = Math.min(1, (1.5 - Math.abs(left - 1.5)) / 0.55), next = left > 1.5 ? tw[0] + 1 : tw[0], k = Math.min(1.4, W / 1100);
  c.globalAlpha = Math.max(0, dark); c.fillStyle = '#10141f'; c.fillRect(0, 0, W, H); if (STAGES[next]) { write(c, STAGES[next].name, W / 2, H / 2 + 12 * k, 52 * k, '#ffd54f'); write(c, `Étage ${next + 1} sur ${STAGES.length}`, W / 2, H / 2 - 48 * k, 24 * k, '#fff'); } c.globalAlpha = 1;
}
// Effets de passage, en 2D seulement.
export function fx2d(c, f, life, n) {
  if (f[0][0] === 'u' && f[0].length === 2) return officeFx2d(c, f, life);
  if (f[0] === 'wr') return wipe2d(c, f, 1 - life / 0.7);
  if (f[0] === 'wb') { const t = 1 - life / 0.9; c.fillStyle = '#d8f4ff'; for (let j = 0; j < 14; j++) { const a = j * 2.4, d = 14 + t * (40 + j * 8), x = f[1] + (f[1] < 1200 ? 1 : -1) * d * Math.abs(Math.cos(a)), y = f[2] - 30 + Math.sin(a) * d * 0.6 + t * t * 120; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 9, y + 3); c.lineTo(x + 3, y + 11); c.fill(); } }
  if (f[0] === 'wf') { const t = 1 - life / 0.9, y0 = crackY(f[1]), y = y0 + t * t * 1300; if (y < f[2]) box(c, crackX(f[1]), y, COL, 15, SLAB[n]); else for (let j = 0; j < 12; j++) { c.globalAlpha = 0.6 * (1 - t); disc(c, crackX(f[1]) + 8 + j * 17, f[2] - 8 - t * (j % 3) * 26, 18, '#cdbfa8'); c.globalAlpha = 1; } }
  if (f[0] === 'wc') { const t = 1 - life / 1.4; c.globalAlpha = 0.6 * (1 - t); for (let j = 0; j < 14; j++) disc(c, f[1] + (j - 6.5) * (14 + t * 26), f[2] - 8 - t * (j % 4) * 26, 22, '#b9b4ab'); c.globalAlpha = 1; }
}
