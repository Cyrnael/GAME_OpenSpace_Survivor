// La caverne de Gryzzly à plat : le sol, les signes de ses pouvoirs, les pierres qui tombent, et l'introduction « Chut… ».
import { WORLD } from '../src/shared.js';
import { DISC } from '../src/maps.js';
import { THING } from '../src/fight-kit.js';
import { CLAWS, PILLARS } from '../src/fights-caverne.js';
import { MOUTH } from '../src/story-caverne.js';

const FONT = '"Segoe UI",system-ui,sans-serif', TAU = Math.PI * 2, INK = '#1d1528', HUES = ['#b98cff', '#6fe3ff', '#ffb95a'];
const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.fill(); };
const oval = (g, x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0, a), Math.max(0, b), 0, 0, 7); g.fill(); };
const box = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const ring = (g, x, y, r, c, w = 3, dash, off = 0) => { g.save(); g.strokeStyle = c; g.lineWidth = w; if (dash) { g.setLineDash(dash); g.lineDashOffset = off; } g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.stroke(); g.restore(); };
const shape = (g, c, ...pts) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); };
const noise = i => (Math.sin(i * 127.1) * 43758.5453 % 1 + 1) % 1;

// Un rocher à facettes, éclairé d'en haut à gauche.
function rock(g, x, y, r, i = 0, tint = '#8d7b98') {
  const pts = Array.from({ length: 8 }, (_, j) => { const a = j * TAU / 8 + i, q = r * (0.85 + noise(i * 9 + j) * 0.25); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
  shape(g, '#0004', ...pts.map(([u, v]) => [u + r * 0.08, v + r * 0.18])); shape(g, tint, ...pts); shape(g, '#ffffff22', ...pts.map(([u, v]) => [x - r * 0.12 + (u - x) * 0.68, y - r * 0.16 + (v - y) * 0.62])); shape(g, '#ffffff18', ...pts.map(([u, v]) => [x - r * 0.2 + (u - x) * 0.36, y - r * 0.26 + (v - y) * 0.34]));
}
function crystal(g, x, y, r, c) { for (const [u, h, w] of [[-0.45, 0.8, 0.26], [0.42, 0.95, 0.28], [0, 1.5, 0.34]]) { shape(g, c, [x + (u - w) * r, y], [x + (u - w) * r, y - h * r * 0.7], [x + u * r, y - h * r], [x + (u + w) * r, y - h * r * 0.7], [x + (u + w) * r, y]); shape(g, '#ffffff66', [x + (u - w) * r, y], [x + (u - w) * r, y - h * r * 0.7], [x + u * r, y - h * r], [x + u * r, y]); } }
export const pillar2d = (g, x, y, r, i = 0) => { for (let j = 0; j < 8; j++) rock(g, x + Math.cos(j * 0.785) * r * 0.95, y + Math.sin(j * 0.785) * r * 0.85 + r * 0.15, r * 0.36, j + i, '#6d5d79'); rock(g, x, y, r * 1.05, i, '#8d7b98'); rock(g, x - r * 0.04, y - r * 0.32, r * 0.74, i + 2, '#a08fae'); rock(g, x, y - r * 0.6, r * 0.42, i + 4, '#b6a5c4'); crystal(g, x + r * 0.7, y + r * 0.9, r * 0.36, HUES[i % 3]); };

// Le sol, peint une fois ; il sert aussi de vignette. r : rayon de la salle, centrée en 0.
function cave(g, r) {
  const base = g.createRadialGradient(0, 0, r * 0.05, 0, 0, r); base.addColorStop(0, '#a08fae'); base.addColorStop(0.6, '#857492'); base.addColorStop(1, '#5b4d6b');
  for (let i = 0; i < 46; i++) { const a = i * TAU / 46; rock(g, Math.cos(a) * r * 1.16, Math.sin(a) * r * 1.16, r * 0.11, i, '#4a3d58'); } disc(g, 0, 0, r * 1.05, '#4a3d58'); disc(g, 0, 0, r, base);
  for (let i = 0; i < 60; i++) { const a = noise(i) * TAU, d = Math.sqrt(noise(i + 80)) * r * 0.92; oval(g, Math.cos(a) * d, Math.sin(a) * d, r * (0.02 + noise(i + 9) * 0.07), r * (0.015 + noise(i + 5) * 0.04), i % 2 ? '#c0aecb22' : '#2f253f22'); }
  g.lineCap = 'round'; for (let i = 0; i < 26; i++) { let a = noise(i + 30) * TAU, x = Math.cos(a) * noise(i + 60) * r * 0.85, y = Math.sin(a) * noise(i + 60) * r * 0.85; g.strokeStyle = '#3b2f4c77'; g.lineWidth = r * 0.005; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) { a += noise(i * 7 + j) - 0.5; x += Math.cos(a) * r * 0.04; y += Math.sin(a) * r * 0.04; g.lineTo(x, y); } g.stroke(); }
  for (const [a, d, t] of [[2.2, 0.62, 0.5], [4.4, 0.74, 1.9], [0.35, 0.7, 2.6]]) { g.save(); g.translate(Math.cos(a) * d * r, Math.sin(a) * d * r); g.rotate(t); g.strokeStyle = '#2f244099'; g.lineWidth = r * 0.012; for (let j = -1; j < 3; j++) { g.beginPath(); g.moveTo(-r * 0.07, j * r * 0.026); g.quadraticCurveTo(0, (j - 0.6) * r * 0.026, r * 0.075, j * r * 0.026); g.stroke(); } g.restore(); }
  for (let i = 0; i < 20; i++) { const a = i * 2.4, d = r * (0.1 + noise(i + 3) * 0.24); g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(i); box(g, -r * 0.014, -r * 0.018, r * 0.028, r * 0.036, 1, i % 3 ? '#f6f3ff' : '#d9cfee'); g.restore(); }
  for (let i = 0; i < 15; i++) { const a = i * TAU / 15 + 0.2; disc(g, Math.cos(a) * r, Math.sin(a) * r, r * 0.06, HUES[i % 3] + '33'); crystal(g, Math.cos(a) * r * 1.02, Math.sin(a) * r * 1.02 + r * 0.03, r * 0.045, HUES[i % 3]); } g.lineCap = 'butt';
}
export function cavernGround2d(g) { g.save(); g.fillStyle = '#17111f'; g.fillRect(0, 0, WORLD.w, WORLD.h); g.translate(DISC.x, DISC.y); cave(g, DISC.r + 8); g.restore(); }

// Bonnet de nuit de Gryzzly, posé sur le dessin de l'ours.
export function nightcap2d(g, x, y, r, f, bob) {
  g.save(); g.translate(x, y); g.scale(f, 1); shape(g, '#3557c8', [-r * 0.6, -r * 1.5], [r * 0.1, -r * 2.35], [r * 0.62, -r * 1.5]); g.fillStyle = '#3557c8'; g.beginPath(); g.moveTo(-r * 0.1, -r * 2.2); g.quadraticCurveTo(-r * 0.75, -r * 2.5, -r * 1, -r * 1.75 + bob); g.lineTo(-r * 0.84, -r * 1.7 + bob); g.quadraticCurveTo(-r * 0.6, -r * 2, -r * 0.3, -r * 1.8); g.fill();
  for (const [u, v] of [[-0.12, -1.75], [0.24, -1.68], [0.08, -2.02], [-0.62, -2.08]]) disc(g, u * r, v * r, r * 0.06, '#ffe27a'); box(g, -r * 0.7, -r * 1.62, r * 1.42, r * 0.24, r * 0.12, '#f4f0ff'); disc(g, -r * 0.94, -r * 1.64 + bob, r * 0.17, '#f4f0ff'); g.restore();
}
// Endormi en entier, couché sur le flanc : la tête à gauche sur une patte, le ventre et la pointeuse vers nous. open : il vient d'ouvrir les yeux.
export function sleeper2d(g, x, y, r, breath = 0, open = false) {
  const fur = '#a08af5', dark = '#542490', pale = '#f6f3ff', claw = '#f0e8d0', at = (u, v, a, fn) => { g.save(); g.translate(u * r, v * r); g.rotate(a); fn(); g.restore(); }, blob = (u, v, a, b, c, t = 0) => at(u, v, t, () => oval(g, 0, 0, a * r, b * r, c));
  const foot = (u, v) => { blob(u - 0.3, v - 0.05, 0.42, 0.27, fur); blob(u, v, 0.27, 0.32, dark); blob(u + 0.03, v + 0.06, 0.13, 0.14, pale); for (const q of [-0.15, 0, 0.15]) disc(g, (u + 0.03 + q) * r, (v - 0.17 + Math.abs(q) * 0.3) * r, r * 0.055, pale); };
  g.save(); g.translate(x, y); oval(g, 0.1 * r, 0.95 * r, 2.1 * r, 0.32 * r, '#0004');
  blob(1.62, 0.25, 0.17, 0.17, dark); foot(1.5, 0.05); at(0.35, 0.18, 0, () => { g.scale(1, 1 + breath * 0.03); oval(g, 0, 0, 1.3 * r, 0.82 * r, fur); oval(g, 0.05 * r, 0.22 * r, 0.98 * r, 0.56 * r, pale); }); for (let i = 0; i < 6; i++) { const u = -0.45 + i * 0.32, v = 0.18 - 0.8 * Math.sqrt(Math.max(0, 1 - ((u - 0.35) / 1.3) ** 2)); shape(g, dark, [(u - 0.1) * r, (v + 0.05) * r], [(u + 0.04) * r, (v - 0.2) * r], [(u + 0.12) * r, (v + 0.05) * r]); }
  at(0.42, 0.3, 0.12, () => { box(g, -0.4 * r, -0.36 * r, 0.8 * r, 0.76 * r, 5, '#59646e'); box(g, -0.33 * r, -0.29 * r, 0.66 * r, 0.62 * r, 3, '#c9d2d8'); disc(g, 0, -0.04 * r, 0.22 * r, '#20262b'); disc(g, 0, -0.04 * r, 0.18 * r, '#fff'); g.strokeStyle = '#d8302a'; g.lineWidth = r * 0.04; g.beginPath(); g.moveTo(0, -0.04 * r); g.lineTo(0.05 * r, -0.18 * r); g.stroke(); g.strokeStyle = '#20262b'; g.beginPath(); g.moveTo(0, -0.04 * r); g.lineTo(-0.1 * r, 0.03 * r); g.stroke(); box(g, -0.2 * r, 0.22 * r, 0.4 * r, 0.05 * r, 0, '#20262b'); });
  foot(1.3, 0.62); at(-0.2, 0.05, 0.5, () => { box(g, -0.2 * r, -0.2 * r, 0.85 * r, 0.4 * r, 0.2 * r, '#8f78e6'); }); blob(0.42, 0.42, 0.24, 0.22, dark); for (const q of [-0.1, 0.02, 0.14]) box(g, 0.56 * r, (0.38 + q) * r, 0.2 * r, 0.06 * r, 2, claw);
  blob(-0.75, 0.82, 0.62, 0.22, fur); blob(-1.4, 0.82, 0.26, 0.22, dark); for (const q of [-0.1, 0.02, 0.14]) box(g, -1.76 * r, (0.76 + q) * r, 0.2 * r, 0.06 * r, 2, claw);
  at(-1.02, 0.2, -0.14, () => { // la tête
    for (const u of [-0.56, 0.56]) { disc(g, u * r, -0.5 * r, 0.25 * r, fur); disc(g, u * r, -0.5 * r, 0.14 * r, pale); } oval(g, 0, 0, 0.76 * r, 0.66 * r, fur);
    oval(g, 0, 0.26 * r, 0.42 * r, 0.27 * r, pale); oval(g, 0, 0.12 * r, 0.16 * r, 0.1 * r, '#1c1512'); oval(g, 0, 0.42 * r, (0.12 + breath * 0.02) * r, (0.09 + breath * 0.03) * r, '#4a1614'); for (const u of [-0.09, 0.09]) shape(g, '#fff', [(u - 0.04) * r, 0.34 * r], [(u + 0.04) * r, 0.34 * r], [u * r, 0.44 * r]);
    for (const u of [-0.32, 0.32]) if (open) { disc(g, u * r, -0.08 * r, 0.3 * r, '#ffe03a55'); disc(g, u * r, -0.08 * r, 0.17 * r, '#2f3d26'); disc(g, u * r, -0.08 * r, 0.13 * r, '#ffe03a'); disc(g, u * r, -0.07 * r, 0.05 * r, '#8a1c10'); } else { g.strokeStyle = dark; g.lineWidth = r * 0.07; g.lineCap = 'round'; g.beginPath(); g.arc(u * r, -0.12 * r, 0.14 * r, 0.3, Math.PI - 0.3); g.stroke(); g.lineCap = 'butt'; }
    g.translate(0, 1.02 * r); nightcap2d(g, 0, 0, r, 1, breath * 2);
  });
  g.restore();
}
// Cercles qui se resserrent avant son rugissement.
export function bearMood2d(g, x, y, r, state, now) {
  if (state === 20) for (let j = 0; j < 4; j++) { const q = 1 - (now / 700 + j / 4) % 1; g.globalAlpha = 0.9 * (1 - q); ring(g, x, y, r + q * 260, '#ff8a3c', 5); g.globalAlpha = 1; }
}
export function alarm2d(g, x, y, r, now, on) {
  if (on) x += Math.sin(now / 22) * r * 0.12; for (const s of [-1, 1]) { disc(g, x + s * r * 0.6, y - r * 0.85, r * 0.42, '#ffcf3a'); box(g, x + s * r * 0.6 - r * 0.12, y + r * 0.7, r * 0.24, r * 0.5, 2, '#20262b'); }
  disc(g, x, y, r * 1.08, INK); disc(g, x, y, r, on ? '#3fcf85' : '#e0402f'); disc(g, x, y, r * 0.76, '#fff'); g.strokeStyle = INK; g.lineWidth = r * 0.14; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - r * 0.5); g.lineTo(x, y); g.lineTo(x + r * 0.35, y + r * 0.2); g.stroke(); g.lineCap = 'butt';
}
export function honeypot2d(g, x, y, r) { oval(g, x, y, r, r * 0.92, '#a4582a'); box(g, x - r * 0.72, y - r * 1.12, r * 1.44, r * 0.34, r * 0.12, '#c8773c'); oval(g, x, y - r * 0.95, r * 0.6, r * 0.18, '#ffc52e'); box(g, x - r * 0.62, y - r * 0.98, r * 0.3, r * 0.8, r * 0.15, '#ffc52e'); box(g, x - r * 0.5, y - r * 0.3, r, r * 0.5, 2, '#fff4d6'); g.fillStyle = INK; g.font = `800 ${Math.round(r * 0.42)}px ${FONT}`; g.textAlign = 'center'; g.fillText('MIEL', x, y + r * 0.1); }
const stalactite = (g, x, y, r) => { shape(g, '#5f5170', [x - r * 0.5, y - r * 2.4], [x + r * 0.5, y - r * 2.4], [x, y]); shape(g, '#a08fae', [x - r * 0.5, y - r * 2.4], [x, y - r * 2.4], [x, y]); };
// Une pierre annoncée par sa zone rouge : son ombre, puis la stalactite.
export function falling2d(g, [id, x, y, r, left]) { disc(g, x, y, r * 0.4 * Math.max(0, 1 - left / 1.4), '#140a2055'); if (left < 0.75) stalactite(g, x + Math.sin(id) * 3, y - 620 * (left / 0.75) ** 1.4, r * 0.62); }

export function cavern2d(g, list, now) {
  for (const [id, kind, x, y, r, a, k, c] of list) {
    const f = k / 100;
    if (kind === THING.claw) { const w = CLAWS.swipe.half, cone = (d, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y); g.arc(x, y, d, a - w, a + w); g.fill(); }; cone(r, '#ff302044'); cone(r * f, '#ff302055'); g.strokeStyle = '#ffd0c0'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a - w, a + w); g.closePath(); g.stroke(); }
    else if (kind === THING.cover) { // l'ombre du pilier, où le rugissement ne porte pas
      for (const [d, w] of [[210, 62], [150, 54], [95, 46]]) disc(g, x + Math.cos(a) * d, y + Math.sin(a) * d, w, '#4be08a55'); ring(g, x + Math.cos(a) * 95, y + Math.sin(a) * 95, 46 + 4 * Math.sin(now / 140), '#fff', 4, [14, 9], -now / 30);
    } else if (kind === THING.stack) {
      const t = c ? '#ff4a30' : '#3b8bff', pulse = 0.5 + 0.5 * Math.sin(now / 110); disc(g, x, y, r, t + '44'); disc(g, x, y, r * f, t + '55'); ring(g, x, y, r, '#fff', 6); ring(g, x, y, r + 14, t, 4, [16, 10], -now / 40);
      for (let j = 0; j < 4; j++) { g.save(); g.translate(x, y); g.rotate(j * TAU / 4 + 0.785); g.translate(r + (c ? 46 + pulse * 16 : 62 - pulse * 18), 0); if (!c) g.rotate(Math.PI); shape(g, c ? '#ff7a50' : '#8fd0ff', [-14, -20], [16, 0], [-14, 20], [-5, 0]); g.restore(); }
    } else if (kind === THING.honey) { g.save(); g.globalAlpha = f; for (const [u, v, q, col] of [[0, 0, 1, '#e8920c'], [-0.55, 0.45, 0.42, '#e8920c'], [0.24, -0.16, 0.7, '#ffbe2e'], [0.05, -0.4, 0.18, '#fff3c0']]) disc(g, x + u * r, y + v * r, r * q, col); g.restore(); }
    else if (kind === THING.clock) {
      if (c) for (let j = 0; j < 3; j++) { const q = (now / 700 + j / 3) % 1; g.globalAlpha = 1 - q; ring(g, x, y, 30 + q * 90, '#8fffc0', 4); g.globalAlpha = 1; } else { disc(g, x, y, r, '#ffe14d44'); disc(g, x, y, r * f, '#6ff0a0aa'); ring(g, x, y, r, '#fff', 4, [16, 9], -now / 40); }
      alarm2d(g, x, y - 6, 25, now, c || k > 0);
    } else if (kind === THING.burrow) { oval(g, x, y + 4, r * 1.15 * f, r * 0.85 * f, '#5f5170'); oval(g, x, y, r * 0.85 * f, r * 0.6 * f, '#120b1a'); for (let j = 0; j < 7; j++) rock(g, x + Math.cos(j * 0.9) * r * f, y + Math.sin(j * 0.9) * r * 0.75 * f, 10 * f, j); }
  }
}

// L'introduction à plat. tools : personnages dessinés par client.js.
export function cavernTale2d(g, tale, t, W, H, team, { employee2d, boss2d, duck, bear }) {
  const o = tale.scene(t), [cx, cy, cz, far] = o.cam, z = Math.min(W / 15, H / 10) * Math.max(0.7, Math.min(1.9, 12 / far)), jolt = Math.sin(t * 80) * 7 * o.shake, r = z * 0.5, now = t * 1000, list = [], heads = {};
  const X = x => W / 2 + (x - cx) * z + jolt, Y = (d, y = 0) => H * 0.6 + (d - cz) * z * 0.66 + (Math.max(1.5, cy) - 1.5 - y) * z * 0.8, mx = X(MOUTH.x), my = Y(MOUTH.z);
  g.fillStyle = '#17111f'; g.fillRect(0, 0, W, H); g.save(); g.translate(X(0), Y(0)); g.scale(1, 0.66); cave(g, 19 * z); g.restore();
  // L'entrée : la lumière du dehors, puis les rochers qui la bouchent.
  if (!o.shut) { const q = g.createRadialGradient(mx, my - z, 0, mx, my - z, z * 5); q.addColorStop(0, '#ffe9b4aa'); q.addColorStop(1, '#ffe9b400'); g.fillStyle = q; g.fillRect(mx - z * 5, my - z * 6, z * 10, z * 10); }
  list.push([MOUTH.z - 1.5, () => { box(g, mx - z * 2.2, my - z * 4.2, z * 4.4, z * 4.4, [z * 2.2, z * 2.2, 0, 0], o.shut ? '#2a2036' : '#ffe7ae'); for (let j = 0; j < 9; j++) { const a = Math.PI + j * Math.PI / 8; rock(g, mx + Math.cos(a) * z * 2.6, my - z * 1.9 + Math.sin(a) * z * 2.6, z * 0.72, j, '#5b4d6b'); } for (const s of [-1, 1]) rock(g, mx + s * z * 2.6, my - z * 0.7, z * 0.8, s + 3, '#5b4d6b'); }]);
  if (t > 21) [[-1.3, 0.8, 1.1], [1.2, 0.8, 1.1], [0, 0.9, 1.25], [-0.7, 2.1, 1], [0.8, 2.2, 1], [0, 3.2, 0.9], [-1.7, 0.3, 0.6], [1.8, 0.3, 0.6]].forEach(([u, v, s], i) => list.push([MOUTH.z + 1 + i * 0.01, () => { const h = o.rocks(i); if (h < 9) rock(g, mx + u * z, my + z * 0.3 - (v + h) * z, s * z, i, '#8d7b98'); }]));
  if (o.dust !== null) list.push([9, () => { g.globalAlpha = Math.max(0, 0.7 * (1 - o.dust)); for (let j = 0; j < 26; j++) disc(g, mx + Math.cos(j * 2.4) * z * (1 + o.dust * 3), my + Math.sin(j * 2.4) * z * (0.6 + o.dust), z * (0.3 + j % 4 * 0.15), j % 2 ? '#b3a3bf' : '#8d7b98'); g.globalAlpha = 1; }]);
  PILLARS.forEach((q, i) => { const u = (q.x - DISC.x) / 40, v = (q.y - DISC.y) / 40; list.push([v + 1, () => pillar2d(g, X(u), Y(v, 0.6), q.r / 40 * z * 1.1, i)]); });
  // Gryzzly dans son nid de feuilles d'heures.
  const b = o.bear, bx = X(0) + (b.roar === null ? 0 : Math.sin(t * 60) * 4), by = Y(0), br = r * b.size * 1.05, lift = b.lying ? 0 : 1; heads.bear = b.lying ? [bx - br, by - br * 2] : [bx, by - br * 3.3];
  list.push([0, () => {
    if (b.roar !== null) for (let j = 0; j < 5; j++) { const q = (b.roar * 3 + j / 5) % 1; g.globalAlpha = 1 - q; g.save(); g.translate(bx, by); g.scale(1, 0.6); ring(g, 0, 0, br + q * z * 9, '#ffcf9a', 9); g.restore(); g.globalAlpha = 1; }
    for (let j = 0; j < 34; j++) { const a = j * 2.4, d = Math.sqrt(j / 34) * z * 2.9; g.save(); g.translate(X(0) + Math.cos(a) * d, by + Math.sin(a) * d * 0.5); g.rotate(j); box(g, -z * 0.28, -z * 0.36, z * 0.56, z * 0.72, 2, j % 3 ? '#f6f3ff' : '#d9cfee'); box(g, -z * 0.2, -z * 0.2, z * 0.4, z * 0.06, 0, '#a08af5'); g.restore(); }
    g.save(); g.translate(bx, by - br * (0.45 + lift * 0.45)); if (b.lying) sleeper2d(g, 0, 0, br * 0.95, Math.sin(t * 2.1), !b.shut); else boss2d(0, 0, bear, 0, true, false, br, '');
    g.restore();
    if (b.sleep) for (let j = 0; j < 3; j++) { const q = (t / 2.6 + j / 3) % 1; g.globalAlpha = Math.sin(q * Math.PI); g.fillStyle = '#cfe0ff'; g.font = `800 ${Math.round(z * (0.4 + q * 0.5))}px ${FONT}`; g.textAlign = 'center'; g.fillText('Z', bx - br * 0.2 + q * z * 1.2, by - br * 1.5 - q * z * 1.4); g.globalAlpha = 1; }
  }]);
  if (b.roar !== null) for (let j = 0; j < 5; j++) { const q = (b.roar * 1.7 + j * 0.37) % 1; list.push([8, () => stalactite(g, X(Math.sin(j * 5) * 8), Y(-5 + j * 2.2, 11 * (1 - q) ** 1.3), z * 0.5)]); }
  for (const [i, p] of team.entries()) { const c = o.crew(i); if (!c.seen) continue; const x = X(c.x), y = Y(c.z, c.y) - r, right = Math.sin(c.yaw) >= 0; if (!i) heads.team = [x, y - r * 2]; if (i === 1) heads.mate = [x, y - r * 2];
    list.push([c.z, () => { if (c.lamp) { const u = Math.sin(c.yaw), v = Math.cos(c.yaw); shape(g, '#fff3b044', [x, y], [x + (u * 3.2 - v) * z, y + r + (v * 3.2 + u) * z * 0.66], [x + (u * 3.2 + v) * z, y + r + (v * 3.2 - u) * z * 0.66]); } employee2d(x, y, r, p.color, p.job, c.walk, right); if (c.lamp) { box(g, x + (right ? 0.5 : -1) * r, y, r * 0.5, r * 0.24, 2, INK); disc(g, x + (right ? 1.05 : -1.05) * r, y + r * 0.12, r * 0.16, '#fff3b0'); } }]); }
  if (o.sheet) list.push([1.6, () => { g.save(); g.translate(X(o.sheet.x), Y(o.sheet.z, o.sheet.y)); g.rotate(Math.sin(t * 9) * 0.08 - 0.1); box(g, -z * 0.34, -z * 0.45, z * 0.68, z * 0.9, 2, '#fff'); box(g, -z * 0.34, -z * 0.45, z * 0.68, z * 0.18, 2, '#6d3fc4'); for (let j = 0; j < 4; j++) box(g, -z * 0.24, -z * (0.14 - j * 0.14), z * 0.48, z * 0.05, 0, '#b9aee0'); g.restore(); }]);
  if (o.duck.seen) { const d = o.duck, x = X(d.x), y = Y(d.z, d.y) - r * 0.6; heads.duck = [x, y - r * 1.2]; list.push([d.z, () => { duck(x, y, r * 0.95, Math.sin(d.yaw) >= 0, false, d.walk); if (d.cry !== null) for (let j = 0; j < 4; j++) { const q = d.cry * 1.5 - j * 0.22; if (q > 0 && q < 1) { g.globalAlpha = 1 - q; ring(g, x, y, r + q * z * 6, '#ffe14d', 5); g.globalAlpha = 1; } } }]); }
  list.sort((p, q) => p[0] - q[0]).forEach(e => e[1]()); return { state: o, heads };
}
