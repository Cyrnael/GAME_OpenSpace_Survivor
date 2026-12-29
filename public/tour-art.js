// Décors peints de la tour : le ciel et la ville dehors, et le mur du fond de chaque étage. Servent à la vue en relief comme à la vue 2D.
// Tout est donné en points du jeu : x de gauche à droite, y du haut vers le bas.
import { SIDE, BASE, LEVELS_UP, levelY } from '../src/tour.js';

const FONT = '"Segoe UI",system-ui,sans-serif', hash = (a, b = 0) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5; return v - Math.floor(v); };
export const TOP = levelY(LEVELS_UP) - 175; // plafond du dernier niveau
export const SKY = { x: 0, y: 200, w: 2400, h: 1400 };
const { l: L, r: R } = SIDE, W = R - L;
const box = (c, x, y, w, h, fill, r = 0) => { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const disc = (c, x, y, r, fill) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const word = (c, t, x, y, size, fill, w = 800) => { c.font = `${w} ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = fill; c.fillText(t, x, y); };

// Fin de journée sur la ville : plus on monte, plus il fait nuit.
export function paintSky(c, stage) {
  const [a, b, d] = [['#5b8fc4', '#a9c9e2', '#f3dfc0'], ['#4a7fba', '#9fbfe0', '#f7d6a6'], ['#3d5f9e', '#b58fb4', '#f7b27a'], ['#2f4380', '#8f5f9c', '#f08a5c'], ['#141c44', '#40407c', '#c2618a']][stage], g = c.createLinearGradient(0, SKY.y, 0, SKY.y + SKY.h);
  g.addColorStop(0, a); g.addColorStop(0.55, b); g.addColorStop(1, d); c.fillStyle = g; c.fillRect(SKY.x, SKY.y, SKY.w, SKY.h);
  if (stage > 2) for (let i = 0; i < 90; i++) { c.globalAlpha = 0.3 + hash(i, 5) * 0.6; disc(c, hash(i, 1) * 2400, 210 + hash(i, 2) * 560, 1 + hash(i, 3) * 1.6, '#fff'); } c.globalAlpha = 1;
  if (stage === 4) { disc(c, 1770, 640, 62, '#fff2cf22'); disc(c, 1770, 640, 46, '#fff4d8'); disc(c, 1755, 628, 9, '#e6d6b0'); disc(c, 1788, 655, 6, '#e6d6b0'); }
  for (let i = 0; i < 7; i++) { const x = hash(i, 11) * 2400, y = 480 + hash(i, 12) * 330; c.globalAlpha = 0.35; for (let j = 0; j < 5; j++) { c.beginPath(); c.ellipse(x + (j - 2) * 34, y + Math.abs(j - 2) * 6, 42, 15, 0, 0, 7); c.fillStyle = stage > 2 ? '#8f86b8' : '#ffffff'; c.fill(); } } c.globalAlpha = 1;
  for (const [far, tone, lamp] of [[0, ['#8fa8c4', '#86a0bf', '#8f8fb0', '#5f5a8c', '#2d2f5c'][stage], 0.35], [1, ['#6b86a6', '#65809f', '#666a92', '#41406e', '#1d2045'][stage], 0.75]]) // deux rangées d'immeubles
    for (let x = -40, i = far * 50; x < 2420; i++) {
      const w = 80 + hash(i, 21) * 110, h = (far ? 260 : 430) + hash(i, 22) * (far ? 240 : 300), y = SKY.y + SKY.h - h - stage * -28; box(c, x, y, w - 8, h + 200, tone); if (hash(i, 23) > 0.6) box(c, x + w * 0.4, y - 34, 5, 36, tone);
      for (let u = x + 12; u < x + w - 24; u += 19) for (let v = y + 14; v < SKY.y + SKY.h; v += 24) { const on = hash(u, v) < 0.24 + stage * 0.08; c.globalAlpha = lamp; box(c, u, v, 10, 13, on ? '#ffe3a0' : '#ffffff22'); } c.globalAlpha = 1; x += w;
    }
}

const window_ = (c, x, y, w, h, frame, stage) => { // baie vitrée au fond : on devine la ville
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, ['#8fc0e4', '#9cc4e6', '#a68fc0', '#5a5596'][stage]); g.addColorStop(1, ['#e6efe9', '#f5e3c4', '#f3bd94', '#e08a78'][stage]); box(c, x - 7, y - 7, w + 14, h + 14, frame, 3); c.fillStyle = g; c.fillRect(x, y, w, h);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (let i = 0, u = x - 10; u < x + w; i++) { const q = 24 + hash(i, x) * 30, t = h * (0.2 + hash(i, x + 3) * 0.4); box(c, u, y + h - t, q - 3, t, '#40557a55'); u += q; } c.globalAlpha = 0.2; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x + w * 0.15, y); c.lineTo(x + w * 0.4, y); c.lineTo(x + w * 0.12, y + h); c.lineTo(x - w * 0.13, y + h); c.fill(); c.restore();
  box(c, x + w / 2 - 2.5, y, 5, h, frame); box(c, x - 12, y + h + 5, w + 24, 8, frame, 2);
};
const frame = (c, x, y, w, h, edge, fn) => { box(c, x + 4, y + 6, w, h, '#0003', 2); box(c, x, y, w, h, edge, 2); c.save(); c.beginPath(); c.rect(x + 6, y + 6, w - 12, h - 12); c.clip(); fn(x + 6, y + 6, w - 12, h - 12); c.restore(); };
const lamp = (c, x, y, len, col) => { box(c, x - 1, y, 2, len, '#2b3038'); c.fillStyle = col; c.beginPath(); c.moveTo(x - 22, y + len + 15); c.quadraticCurveTo(x, y + len - 13, x + 22, y + len + 15); c.fill(); const g = c.createRadialGradient(x, y + len + 18, 2, x, y + len + 18, 95); g.addColorStop(0, '#fff0b84d'); g.addColorStop(1, '#fff0b800'); c.fillStyle = g; c.fillRect(x - 95, y + len - 70, 190, 180); };
const plate = (c, t, x, y, bg, fg, size = 34) => { c.font = `800 ${size}px ${FONT}`; const w = c.measureText(t).width + size * 1.4; box(c, x - w / 2 + 3, y - size * 0.8 + 5, w, size * 1.6, '#0003', 8); box(c, x - w / 2, y - size * 0.8, w, size * 1.6, bg, 8); word(c, t, x, y + 2, size, fg); };

const SAID = [[['SOURIEZ', 'vous êtes attendus'], ['BIENVENUE', 'prenez un ticket'], ['PATIENCE', 'temps d\'attente : 3 jours'], ['BADGE', 'même mort']], [['purée', 'purée froide', 'dessert : purée'], ['gratin', 'gratin d\'hier', 'gratin de demain'], ['poisson', 'peut-être poisson', 'surprise du chef']], [[]], [[]]];
const plant = (c, x, y) => { box(c, x - 16, y - 34, 32, 30, '#8a7f70', 5); for (let i = 0; i < 7; i++) { c.save(); c.translate(x, y - 34); c.rotate((i - 3) * 0.36); c.fillStyle = i % 2 ? '#5f8a62' : '#4b7551'; c.beginPath(); c.ellipse(0, -32, 9, 34, 0, 0, 7); c.fill(); c.restore(); } };
// Le mur du fond d'un étage. Les couleurs vives sont réservées aux dangers : ici, tout reste calme.
export function paintWall(c, stage) {
  if (stage === 4) return roofWall(c);
  const [wall, low, line, frameC] = [['#c9bfa9', '#8fa5a0', '#7d8f8a', '#6d5b45'], ['#d3c69c', '#b98f5f', '#9c744a', '#7a5a3c'], ['#aebda9', '#7f9184', '#66786c', '#4f5f55'], ['#6b4a35', '#4d3324', '#3a251a', '#a8873f']][stage];
  c.fillStyle = wall; c.fillRect(L, TOP, W, BASE - TOP + 10);
  for (let n = 0; n <= LEVELS_UP; n++) {
    const y = levelY(n), up = y - 185; // chaque niveau : soubassement, plinthe, puis ses fenêtres et ses objets
    box(c, L, y - 52, W, 52, low); box(c, L, y - 56, W, 5, line); box(c, L, y - 7, W, 7, line);
    const shade = c.createLinearGradient(0, up, 0, up + 60); shade.addColorStop(0, '#00000040'); shade.addColorStop(1, '#0000'); c.fillStyle = shade; c.fillRect(L, up, W, 60);
    if (stage === 1) for (let x = L; x < R; x += 32) for (const v of [0, 1]) { c.fillStyle = (x / 32 + v) % 2 ? '#e9dfc6' : '#c9a878'; c.fillRect(x, y - 50 + v * 21, 32, 21); }
    if (stage === 3) for (let x = L + 12; x < R - 60; x += 100) { c.strokeStyle = '#8a6145'; c.lineWidth = 3; c.strokeRect(x, up + 22, 76, 98); c.strokeStyle = '#2c1b12'; c.strokeRect(x + 5, up + 27, 66, 88); }
    if (stage === 2) for (let x = L; x < R; x += 26) { c.fillStyle = '#ffffff0d'; c.fillRect(x, up, 13, 130); }
    if (stage === 0) for (let x = L + 100; x < R; x += 200) box(c, x, up, 2, 130, '#00000014');
    for (let k = 0; k < 8; k++) {
      const x = L + 100 + k * 200; if (k === 3 || k === 4) continue; // la gaine de l'ascenseur est au milieu
      const q = (k * 2 + n * 3 + stage + (hash(k, n) > 0.6 ? 1 : 0)) % 6, Y = up + 36, t = SAID[stage][(k + n * 3) % SAID[stage].length]; if (!n && Math.abs(Math.abs(x - 1200) - (stage === 2 ? 500 : 305)) < 125) continue; // l'enseigne
      if (q < 3) { window_(c, x - 62, Y, 124, 84, frameC, stage); continue; }
      if (stage === 0) q === 3 ? frame(c, x - 52, Y, 104, 78, '#5f6d6a', (a, b, w, h) => { box(c, a, b, w, h, '#eef1ea'); word(c, t[0], a + w / 2, b + 24, 16, '#4f6f86'); word(c, t[1], a + w / 2, b + 46, 9.5, '#5d6a70', 600); }) : q === 4 ? (disc(c, x, Y + 34, 30, '#5f6d6a'), disc(c, x, Y + 34, 26, '#f4f2ea'), box(c, x - 1.5, Y + 14, 3, 20, '#333'), box(c, x, Y + 32, 14, 3, '#333')) : plant(c, x, y);
      if (stage === 1) q === 3 ? frame(c, x - 48, Y - 6, 96, 92, '#6b4a30', (a, b, w, h) => { box(c, a, b, w, h, '#2f3b38'); word(c, 'MENU', a + w / 2, b + 14, 14, '#f0ead6'); for (const [i, m] of t.entries()) word(c, m, a + w / 2, b + 34 + i * 15, 10, '#d9e2cf', 600); }) : lamp(c, x, up, 26 + q * 4, ['#a8553a', '#6f7f4a'][q % 2]);
      if (stage === 2) q === 3 ? frame(c, x - 54, Y, 108, 74, '#4f5f55', (a, b, w, h) => { box(c, a, b, w, h, '#f1f3ec'); c.strokeStyle = '#8f5a4a'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 8; i++) c.lineTo(a + 8 + i * 11, b + 12 + i * 5 + hash(i, k) * 12); c.stroke(); }) : shelf(c, x, Y - 8, k + n);
      if (stage === 3) q === 3 ? frame(c, x - 38, Y - 8, 76, 94, '#b08f45', (a, b, w, h) => { box(c, a, b, w, h, '#39424a'); disc(c, a + w / 2, b + 36, 15, '#93a889'); box(c, a + w / 2 - 22, b + 52, 44, 40, '#20262b', 10); box(c, a + w / 2 - 3, b + 54, 6, 22, '#7b3b3b'); }) : q === 4 ? (box(c, x - 26, Y + 40, 52, 6, '#a8873f'), box(c, x - 9, Y + 14, 18, 18, '#c9a64f', 6), box(c, x - 3, Y + 30, 6, 10, '#c9a64f')) : lamp(c, x, up, 22, '#8f7436');
    }
  }
  const [name, bg, fg] = [['ACCUEIL', '#3f6b72', '#f4f1e6'], ['CANTINE', '#8f5a35', '#fff3d6'], ['COMPTABILITÉ', '#4b6355', '#eef3e4'], ['DIRECTION', '#2a1a12', '#d9b863']][stage]; const out = [495, 495, 300, 495][stage]; for (const x of [L + out, R - out]) plate(c, name, x, BASE - 138, bg, fg, 26);
  shaft(c, stage);
}
const shelf = (c, x, y, s) => { box(c, x - 60, y, 120, 92, '#5e6f63', 2); for (let r = 0; r < 2; r++) { box(c, x - 55, y + 5 + r * 43, 110, 39, '#33403a'); for (let u = 0, i = 0; u < 98; i++) { const w = 7 + hash(i + r * 9, s) * 6; box(c, x - 52 + u, y + 10 + r * 43, w, 33, ['#8d6b52', '#5f7f8f', '#8a8f5a', '#76607f', '#9a9484'][Math.floor(hash(i, s + r) * 5)]); box(c, x - 51 + u, y + 18 + r * 43, w - 2, 7, '#e8e6da'); u += w + 1; } } };
// La gaine de l'ascenseur, sur toute la hauteur.
function shaft(c) {
  box(c, 1114, TOP, 172, BASE - TOP, '#3d444d'); box(c, 1122, TOP, 156, BASE - TOP, '#20252d'); for (let y = TOP + 20; y < BASE; y += 46) box(c, 1122, y, 156, 3, '#2d343f'); for (const x of [1134, 1262]) box(c, x, TOP, 5, BASE - TOP, '#59636f');
}
// Le toit : seulement la machinerie de l'ascenseur, un parapet et une antenne.
function roofWall(c) {
  box(c, 1108, levelY(4) - 180, 184, BASE - levelY(4) + 180, '#4b5262', 4); box(c, 1122, levelY(4) - 170, 156, BASE - levelY(4) + 170, '#20252d'); for (let y = levelY(4) - 150; y < BASE; y += 46) box(c, 1122, y, 156, 3, '#2d343f'); for (const x of [1134, 1262]) box(c, x, levelY(4) - 170, 5, BASE - levelY(4) + 170, '#59636f');
  for (const x of [L, R - 14]) box(c, x, BASE - 70, 14, 70, '#5d6476'); c.strokeStyle = '#3a4055'; c.lineWidth = 6;
  for (const [x, y1] of [[L + 6, levelY(3)], [L + 200, levelY(3)], [L + 400, levelY(1)], [R - 400, levelY(1)], [R - 200, levelY(3)], [R - 6, levelY(3)], [L + 400, levelY(3)], [R - 400, levelY(3)]]) { c.beginPath(); c.moveTo(x, y1); c.lineTo(x, BASE); c.stroke(); } // échafaudage
  c.lineWidth = 2.5; c.strokeStyle = '#3a405599'; for (const x of [L, R - 200]) for (let n = 0; n < 3; n++) { c.beginPath(); c.moveTo(x + 6, levelY(n)); c.lineTo(x + 198, levelY(n + 1)); c.moveTo(x + 198, levelY(n)); c.lineTo(x + 6, levelY(n + 1)); c.stroke(); }
}
