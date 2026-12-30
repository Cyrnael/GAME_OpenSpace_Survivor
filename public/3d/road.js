// La tournée de livraison en 3D : le camion reste sur place, c'est la route qui défile et qui tourne.
import * as T from 'three';
import { BED, TRUCK, ROUTE, MAPS } from '../../src/maps.js';
import { DANGER, RISK, PART, SPOTS, REPAIR, SCROLL, bridgeY } from '../../src/road.js';
import { LANES, LANDS, LAND, OBJ, HOP, KIT, KITS } from '../../src/drive.js';
import { Kit } from './kit.js';
import { asKit, paint, U } from './decor.js';

const L = BED.x / U, R = (BED.x + BED.w) / U, FRONT = BED.y / U, BACK = (BED.y + BED.h) / U, NOSE = TRUCK.y / U, MID = (L + R) / 2, HEAD = BED.y - TRUCK.y;
export const LOW = -1.6; // hauteur de la route sous le plateau
const LONG = 125, FAR = -78, REP = 12.5, PIVOT = 20; // longueur de route affichée, son bout, longueur du motif, point autour duquel elle tourne
// Hauteur du sol à cet endroit : le plateau, ou la route en contrebas.
let dip = 0; // le camion est en l'air : la route descend sous lui
export function floorAt(x, y) { const dx = Math.max(BED.x - x, 0, x - BED.x - BED.w), dy = Math.max(BED.y - y, 0, y - BED.y - BED.h), d = Math.hypot(dx, dy); return d <= 0 ? 0 : (LOW - dip) * Math.min(1, d / 34); }

let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const asphalt = () => paint(1024, 512, g => { // 44 unités de large, 12,5 de long
  const p = 1024 / 44; g.fillStyle = '#5d646d'; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 26000; i++) { g.fillStyle = rnd() > 0.5 ? '#ffffff12' : '#0a0e1622'; g.fillRect(rnd() * 1024, rnd() * 512, 2, 3); }
  g.fillStyle = '#4c535c55'; for (const x of [-6.3, 6.3]) for (const w of [-3.4, 3.4]) g.fillRect(512 + (x * 2 + w) * p - 20, 0, 40, 512);
  g.fillStyle = '#f1f0e6'; for (const x of [-19.4, 19.4]) g.fillRect(512 + x * p - 6, 0, 12, 512);
  for (const x of [-6.6, 6.6]) g.fillRect(512 + x * p - 5, 90, 10, 230);
}, [1, LONG / REP]);
const grass = () => paint(512, 256, g => { g.fillStyle = '#7bb35e'; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 9000; i++) { g.fillStyle = rnd() > 0.5 ? '#97c972' : '#619a4c'; g.globalAlpha = 0.45; g.fillRect(rnd() * 512, rnd() * 256, 3, 6); } g.globalAlpha = 0.35; for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? '#a9cf74' : '#5c9148'; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 256, 20 + rnd() * 46, 8 + rnd() * 18, rnd(), 0, 7); g.fill(); } }, [5, LONG / REP]);
const planks = () => paint(512, 1024, g => {
  g.fillStyle = '#a98357'; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 8; i++) { g.fillStyle = ['#b28b5d', '#a57e52', '#ad8659', '#9f7a50'][i % 4]; g.fillRect(i * 64 + 1, 0, 62, 1024); g.fillStyle = '#5f452c'; g.fillRect(i * 64 - 1, 0, 3, 1024); for (let j = 0; j < 60; j++) { g.fillStyle = rnd() > 0.5 ? '#ffffff12' : '#3a241420'; g.fillRect(i * 64 + 4 + rnd() * 56, rnd() * 1024, 2, 30 + rnd() * 90); } for (let j = 0; j < 9; j++) { g.fillStyle = '#4c3825'; g.fillRect(i * 64 + 8 + j % 2 * 44, 20 + j * 122, 5, 5); } }
  const line = (x, y, w, h) => { for (let d = 0; d < Math.max(w, h); d += 32) { g.fillStyle = d / 32 % 2 ? '#2a2d33' : '#e8e4d8'; g.fillRect(w > h ? x + d : x, w > h ? y : y + d, w > h ? 32 : w, w > h ? h : 32); } };
  line(0, 0, 512, 9); line(0, 1015, 512, 9); line(0, 0, 9, 1024); line(503, 0, 9, 1024);
});

// Petits décors du bord de route : ils défilent et suivent les virages.
const tree = (k, a, b) => { k.tube(0.2, 0.3, 1.6, '#7a573a', 0, 0.8, 0); for (const [x, y, z, r] of [[0, 2.6, 0, 1.35], [0.8, 2, 0.3, 0.9], [-0.75, 2.1, -0.3, 0.95], [0.1, 3.6, 0.1, 0.85]]) k.blob(r, 9, y > 3 ? b : a, x, y, z); };
const fir = k => { k.tube(0.18, 0.22, 1, '#6b4c33', 0, 0.5, 0); for (let i = 0; i < 3; i++) k.cone(1.5 - i * 0.38, 1.9, ['#3f7f4c', '#4b8f57', '#5aa165'][i], 0, 1.7 + i * 1.05, 0); };
const bush = k => { for (const [x, z, r] of [[0, 0, 0.7], [0.7, 0.2, 0.5], [-0.6, 0.1, 0.55]]) k.blob(r, 8, '#689f4a', x, r * 0.6, z); };
const lamppost = k => { k.tube(0.09, 0.13, 7, '#8b94a0', 0, 3.5, 0).box(2.6, 0.12, 0.14, '#8b94a0', 1.2, 7, 0).soft(1, 0.16, 0.4, '#5b636e', 2.3, 6.95, 0).box(0.8, 0.04, 0.3, '#fff3cf', 2.3, 6.86, 0, { glow: true }); };
const kilometre = k => { k.soft(0.5, 0.8, 0.35, '#f4f1e6', 0, 0.4, 0, 0.12).soft(0.52, 0.3, 0.37, '#c98a3a', 0, 0.72, 0, 0.1); };
const house = k => { k.box(6, 3.4, 5, '#efe3cf', 0, 1.7, 0).box(4.4, 0.3, 5.8, '#b8694a', -1.75, 4.3, 0, { rot: [0, 0, 0.62] }).box(4.4, 0.3, 5.8, '#a95d40', 1.75, 4.3, 0, { rot: [0, 0, -0.62] }).box(1, 1.8, 0.1, '#7a5a3f', 0, 0.9, 2.52); for (const x of [-1.9, 1.9]) k.box(1, 1, 0.1, '#9cc6df', x, 1.9, 2.52); k.box(0.6, 1.4, 0.6, '#a95d40', 1.4, 5, -1); };
const board = k => { for (const x of [-1.7, 1.7]) k.box(0.18, 3.4, 0.18, '#8b94a0', x, 1.7, 0); k.soft(4.6, 2.1, 0.16, '#35507a', 0, 3.6, 0, 0.1).box(4.3, 1.8, 0.02, '#f2f5f8', 0, 3.6, 0.09).box(4.1, 1.6, 0.02, '#35507a', 0, 3.6, 0.1).box(2.4, 0.26, 0.02, '#f2f5f8', -0.5, 3.95, 0.12).box(1.7, 0.26, 0.02, '#f2f5f8', -0.85, 3.35, 0.12).box(0.24, 0.9, 0.02, '#f2f5f8', 1.45, 3.55, 0.12).cone(0.36, 0.5, '#f2f5f8', 1.45, 4.15, 0.12); };
// Pile de colis sur le plateau, qui remplit tout son emplacement.
function cargo(k, w, d, tall) {
  k.box(w, 0.16, d, '#8d6a45', 0, 0.08, 0); let n = 0; const cols = Math.max(1, Math.round(w / 1)), rows = Math.max(1, Math.round(d / 1)), cw = w / cols, cd = d / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { let y = 0.16; for (let q = 0, h = tall + (i * 7 + j * 5) % 3 * 0.3; y < h; q++) { const t = 0.45 + (i * 3 + j * 5 + q * 7) % 4 * 0.1; k.box(cw * 0.96, t, cd * 0.96, ['#b98549', '#c99a5e', '#ad7a42', '#c08d52'][n++ % 4], (i + 0.5) * cw - w / 2, y + t / 2, (j + 0.5) * cd - d / 2).box(0.12, t + 0.01, cd * 0.97, '#e8cf9c', (i + 0.5) * cw - w / 2, y + t / 2, (j + 0.5) * cd - d / 2); if (n % 2) k.box(cw * 0.3, t * 0.4, 0.02, '#ffffff', (i + 0.68) * cw - w / 2, y + t * 0.45, (j + 0.98) * cd - d / 2); y += t; } }
}
// Une ridelle de longueur len, en trois panneaux. broken : ce qu'il en reste.
function rail(len, broken) {
  const k = new Kit(), n = Math.round(len / 3.3), s = len / n; for (let i = 0; i <= n; i++) k.box(0.22, broken ? 0.45 : 1.02, 0.22, '#4a515c', -len / 2 + i * s, broken ? 0.1 : 0.4, 0);
  for (let i = 0; i < n; i++) { const x = -len / 2 + (i + 0.5) * s; if (broken) { k.box(0.5, 0.2, 0.1, '#c9c4b4', x - s * 0.36, 0.2, 0, { rot: [0.3, 0, 0.5] }).box(0.4, 0.18, 0.1, '#b9b4a4', x + s * 0.37, 0.12, 0.05, { rot: [-0.4, 0, -0.4] }); continue; } for (const y of [0.28, 0.66]) k.soft(s - 0.2, 0.3, 0.1, y > 0.5 ? '#e2ddcd' : '#cfc9b8', x, y, 0, 0.03); }
  return k;
}
function cab(k) {
  const z = (NOSE + FRONT) / 2, d = FRONT - NOSE; // la cabine, basse : on voit la route par-dessus
  k.at(MID, 0, z, q => {
    // Creuse à l'avant : un plancher, deux montants, un toit et une cloison, pour qu'on puisse s'asseoir derrière le pare-brise.
    q.soft(9.2, 1.45, d - 0.5, '#efe9da', 0, -0.375, 0, 0.2).soft(9.2, 2.5, 1.5, '#efe9da', 0, 0.15, 1.12, 0.3).soft(8.6, 0.36, d - 0.75, '#dfd8c6', 0, 1.88, -0.05, 0.15).box(8.5, 1.5, 0.06, '#2c4157', 0, 1.05, 0.36).box(8.5, 0.04, 2.1, '#33465a', 0, 0.37, -0.75);
    for (const s of [-1, 1]) q.soft(0.42, 1.5, 2.4, '#efe9da', s * 4.38, 1.05, -0.65, 0.1);
    q.box(9.24, 0.4, d - 0.46, '#3d4658', 0, -0.2, 0);
    for (const s of [-1, 1]) { q.soft(0.35, 1, 0.7, '#2b303a', s * 5, 0.8, -1.2, 0.08).box(0.7, 0.1, 0.1, '#2b303a', s * 4.7, 0.9, -1.2).tube(0.17, 0.17, 2.3, '#a9b2bd', s * 3.95, 2.1, 1.35).tube(0.2, 0.2, 0.25, '#6d7681', s * 3.95, 3.2, 1.35); q.box(1.4, 0.14, 0.5, '#ffb03a', s * 2.6, 2.12, 0.2, { glow: true }); }
    q.soft(2.6, 0.5, 1.3, '#59616e', 0, 2.15, 0.6, 0.08); for (let i = 0; i < 6; i++) q.box(0.22, 0.05, 1, '#2a2f38', -0.95 + i * 0.38, 2.42, 0.6); // capot du moteur, avec ses grilles
    q.box(9.6, 0.5, 0.4, '#3d4658', 0, -1, -d / 2 + 0.1);
  });
  k.box(R - L + 0.3, 1.5, 0.2, '#59616e', MID, 0.5, FRONT - 0.12); for (let i = 0; i < 9; i++) k.box(0.12, 1.5, 0.26, '#3f4651', L + 0.7 + i * 1.08, 0.5, FRONT - 0.1);
}
function chassis(k) {
  k.box(R - L + 0.24, 0.34, BACK - FRONT + 0.24, '#3b414c', MID, -0.2, (FRONT + BACK) / 2).box(R - L - 2, 0.5, BACK - NOSE, '#2a2e36', MID, -0.7, (NOSE + BACK) / 2);
  k.box(R - L, 0.35, 0.3, '#565e6a', MID, -0.75, BACK + 0.1); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) k.box(0.75, 0.24, 0.05, i ? '#ffb03a' : '#ff4a3a', MID + s * (4.3 - i * 0.9), -0.75, BACK + 0.27, { glow: true });
  k.box(1.9, 0.42, 0.05, '#f7f7f2', MID, -0.75, BACK + 0.27); for (let i = 0; i < 9; i++) k.box(i % 3 ? 0.05 : 0.1, 0.28, 0.02, '#14181b', MID - 0.7 + i * 0.17, -0.75, BACK + 0.3); // plaque : un code-barres
}
const wheel = () => { const k = new Kit(); k.tube(0.8, 0.8, 0.7, '#22262d', 0, 0, 0, { rot: [0, 0, Math.PI / 2] }).tube(0.42, 0.42, 0.74, '#b9c1cb', 0, 0, 0, { rot: [0, 0, Math.PI / 2] }); for (let i = 0; i < 5; i++) k.box(0.76, 0.12, 0.12, '#5b636e', 0, Math.cos(i * 1.257) * 0.25, Math.sin(i * 1.257) * 0.25); return k; };
// Pont bas : tablier, piles, et un panneau par couloir. Les panneaux rayés ferment les couloirs interdits.
function deck() { const k = new Kit(); k.box(52, 1.5, 3.4, '#b9b3a6', MID, 6.2, 0).box(52, 0.4, 3.9, '#99938a', MID, 7.1, 0); for (const s of [-1, 1]) k.box(2, 8.4, 3, '#a8a296', MID + s * 23, 1.4, 0).box(1.1, 7.6, 2.6, '#a8a296', MID + s * 6.25, 1.8, 0); for (let i = 0; i < 24; i++) k.box(0.1, 0.9, 0.1, '#6d7681', MID - 24 + i * 2.1, 7.7, 1.7); k.box(50, 0.12, 0.14, '#6d7681', MID, 8.15, 1.7); return k; }
function gate() { const w = 11.3, k = new Kit(); k.box(w - 0.1, 4.6, 0.9, '#3a3f48', 0, 3.3, 0); for (let i = 0; i < 5; i++) k.box(w - 0.1, 0.46, 0.04, i % 2 ? '#23272e' : '#ff5340', 0, 1.25 + i * 0.46, 0.47, { glow: true }); for (const a of [-1, 1]) k.box(2.6, 0.4, 0.06, '#ffffff', 0, 4.6, 0.5, { rot: [0, 0, a * 0.785], glow: true }); return k; }
function free() { const k = new Kit(); k.box(11, 1.7, 0.3, '#0f6b3c', 0, 6.3, 1.75).box(11.4, 0.3, 0.4, '#8dffc0', 0, 5.4, 1.8, { glow: true }); for (const s of [-1, 1]) k.box(0.3, 7, 0.4, '#8dffc0', s * 5.6, 1.9, 1.8, { glow: true }); for (const x of [-3.4, 0, 3.4]) { k.box(0.4, 0.7, 0.06, '#8dffc0', x, 6.55, 1.93, { glow: true }); for (const a of [-1, 1]) k.box(0.8, 0.3, 0.06, '#8dffc0', x + a * 0.24, 6.08, 1.93, { rot: [0, 0, a * 0.785], glow: true }); } return k; }

// --- Ce qui arrive sur la route : obstacles, tremplins, bonus. En unités 3D, le sol à zéro, l'avant vers nous (+z).
const word = (k, t, x, y, z) => { const m = { x: [[0, 0, 0.785], [0, 0, -0.785]] }; for (const rot of m.x) k.box(t, 0.22, 0.05, '#ffffff', x, y, z, { rot, glow: true }); };
const auto = (c, dark, wreck) => k => {
  k.soft(4, 1.15, 6.2, c, 0, 1.05, 0, 0.35).soft(3.5, 1.15, 3, dark, 0, 2.05, wreck ? 0.3 : -0.35, 0.4).soft(3.1, 0.75, 3.06, '#22303f', 0, 2.05, wreck ? 0.3 : -0.35, 0.2).box(4.1, 0.35, 0.3, '#3a414c', 0, 0.75, 3.05).box(4.1, 0.35, 0.3, '#3a414c', 0, 0.75, -3.05);
  for (const s of [-1, 1]) for (const z of [-1.9, 1.95]) if (!wreck || s * z < 0) k.tube(0.62, 0.62, 0.5, '#1d2127', s * 1.85, 0.62, z, { rot: [0, 0, 1.571] }).tube(0.3, 0.3, 0.54, '#aab3bd', s * 1.85, 0.62, z, { rot: [0, 0, 1.571] });
  if (wreck) k.box(3, 0.12, 1.9, dark, 0.2, 2, 2.1, { rot: [-0.7, 0.1, 0.12] }).box(1.4, 0.7, 1.4, '#2a2622', 0, 1.6, 2.1).box(0.9, 0.1, 1.2, c, -2.5, 0.12, 0.8, { rot: [0.1, 0.5, 0.1] }).ball(0.24, '#ff7a2a', 0.3, 2, 2.2, { glow: true });
  else for (const s of [-1, 1]) k.soft(0.8, 0.42, 0.12, '#fff6c8', s * 1.35, 1.2, 3.12, 0.05, { glow: true });
};
const glowRing = (k, c) => k.ring(1.5, 0.09, c, 0, 0.05, 0, { rot: [1.571, 0, 0], glow: true });
const THINGS = {
  [OBJ.cone]: { n: 18, make: [k => { k.box(1.2, 0.14, 1.2, '#23272e', 0, 0.07, 0).cone(0.52, 1.7, '#ff6a2a', 0, 0.95, 0).tube(0.24, 0.32, 0.32, '#ffffff', 0, 1, 0); }] },
  [OBJ.barrel]: { n: 12, make: [k => { k.tube(0.82, 0.82, 1.9, '#d8302a', 0, 0.95, 0); for (const y of [0.35, 1.55]) k.tube(0.87, 0.87, 0.12, '#8f1f1b', 0, y, 0); k.tube(0.84, 0.84, 0.5, '#ffcf3a', 0, 0.95, 0).tube(0.2, 0.2, 0.1, '#23272e', 0.3, 1.94, 0); }] },
  [OBJ.wreck]: { n: 6, make: [auto('#8a5f4a', '#6d4a3a', true), auto('#6b7a86', '#55626d', true)] },
  [OBJ.car]: { n: 6, make: [auto('#e0483a', '#b93529'), auto('#f2f2ee', '#cfd3d6'), auto('#3f78d0', '#2f5fa8'), auto('#ffc53a', '#d99f22')] },
  [OBJ.ramp]: { n: 3, make: [k => { k.box(6.6, 0.3, 6, '#c98a3a', 0, 0.95, 0, { rot: [0.32, 0, 0] }); for (const s of [-1, 1]) k.box(0.3, 0.42, 6.1, '#23272e', s * 3.25, 1, 0, { rot: [0.32, 0, 0] }).box(0.3, 1.8, 0.3, '#5f452c', s * 2.8, 0.9, -2.6); for (let i = 0; i < 3; i++) for (const a of [-1, 1]) k.box(1.9, 0.08, 0.5, '#fff27a', a * 0.62, 1.13 + (i - 1) * 0.58, 0.05 - (i - 1) * 1.75, { rot: [0.32, a * 0.7, 0], glow: true }); }] },
  [OBJ.oil]: { n: 5, make: [k => { for (const [x, z, r] of [[0, 0, 1.9], [1.5, 0.6, 1.2], [-1.6, -0.5, 1.15], [0.6, -1.3, 0.9]]) k.tube(r, r, 0.05, '#15131f', x, 0.03, z); k.tube(0.7, 0.7, 0.02, '#4a3f7a', 0.3, 0.07, 0.2).tube(0.3, 0.3, 0.02, '#8f7fd0', 0.5, 0.085, 0.1); }] },
  [OBJ.can]: { n: 4, float: true, make: [k => { k.tube(0.62, 0.62, 1.9, '#2f8bff', 0, 1.25, 0).tube(0.34, 0.6, 0.35, '#2f8bff', 0, 2.35, 0).tube(0.2, 0.2, 0.4, '#dfe6ee', 0, 2.65, 0).tube(0.65, 0.65, 0.5, '#ffffff', 0, 1.25, 0); for (const a of [-1, 1]) k.box(0.7, 0.16, 0.05, '#ff8a2a', a * 0.02, 1.25 + a * 0.12, 0.66, { rot: [0, 0, 0.9], glow: true }); glowRing(k, '#6fe3ff'); }] },
  [OBJ.tools]: { n: 4, float: true, make: [k => { k.soft(2.1, 1.1, 1.1, '#e0483a', 0, 1.1, 0, 0.12).box(2.14, 0.16, 1.14, '#b9c1cb', 0, 1.25, 0).box(1.1, 0.16, 0.2, '#23272e', 0, 2.05, 0); for (const s of [-1, 1]) k.box(0.16, 0.45, 0.2, '#23272e', s * 0.5, 1.85, 0); for (const z of [-0.58, 0.58]) k.box(0.62, 0.2, 0.05, '#ffffff', 0, 0.9, z, { glow: true }).box(0.2, 0.62, 0.05, '#ffffff', 0, 0.9, z, { glow: true }); glowRing(k, '#6ff0a0'); }] },
  [OBJ.crate]: { n: 2, float: true, make: [k => { k.soft(2.6, 2.2, 2.6, '#d9973a', 0, 1.5, 0, 0.12); for (const s of [-1, 1]) k.box(2.72, 0.3, 2.72, '#8f5f22', 0, 1.5 + s * 0.98, 0); for (const z of [-1.33, 1.33]) { k.box(0.36, 1.2, 0.05, '#ffffff', 0, 1.35, z, { glow: true }); for (const a of [-1, 1]) k.box(0.95, 0.34, 0.05, '#ffffff', a * 0.3, 1.9, z, { rot: [0, 0, -a * 0.785], glow: true }); } k.ring(2.3, 0.12, '#ffe14d', 0, 0.05, 0, { rot: [1.571, 0, 0], glow: true }); }] },
};
// --- Décors des autres routes. at : routes où on les trouve ; spot : place de chacun.
const block = (h, c, trim) => k => { // immeuble : la façade regarde la route (+x), l'autre arête regarde la caméra (+z)
  k.box(9, h, 11, c, 0, h / 2, 0).box(9.4, 0.5, 11.4, trim, 0, h + 0.1, 0).box(9.1, 2.6, 11.1, trim, 0, 1.3, 0).box(2, 1.4, 2, '#8b94a0', -1, h + 0.9, 1);
  for (let y = 4.2; y < h - 1; y += 2.6) for (let i = 0; i < 4; i++) { const lit = (i * 3 + (y * 5 | 0)) % 5 === 0; k.box(0.08, 1.5, 1.5, lit ? '#ffe7a8' : '#5f7f9b', 4.53, y, -4 + i * 2.65, { glow: lit }); if (i < 3) k.box(1.5, 1.5, 0.08, lit ? '#ffe7a8' : '#5f7f9b', -2.7 + i * 2.7, y, 5.53, { glow: lit }); }
  k.box(1.6, 0.16, 9, h > 12 ? '#2f8f6a' : '#e0483a', 5.2, 2.7, 0);
};
const shed = (c, roof) => k => { k.box(12, 6, 14, c, 0, 3, 0); for (let i = 0; i < 4; i++) k.box(12.2, 0.3, 3.9, roof, 0, 6.6, -5.2 + i * 3.5, { rot: [-0.42, 0, 0] }); for (let i = 0; i < 2; i++) k.box(0.1, 3.4, 3.6, '#d7dbe0', 6.05, 1.7, -3.4 + i * 6.6); k.box(5, 1.2, 0.1, '#ffcf3a', 0, 4.6, 7.05); };
const MORE = [
  { n: 12, at: [LAND.town], make: block(11, '#c9a98a', '#8d6a52'), spot: (j, n) => ({ x: (j % 2 ? 1 : -1) * 32, z: (j >> 1) * LONG * 2 / n, yaw: j % 2 ? Math.PI : 0, s: 1 }) },
  { n: 12, at: [LAND.town], make: block(16, '#a9b4bf', '#66727f'), spot: (j, n) => ({ x: (j % 2 ? 1 : -1) * 44, z: ((j >> 1) + 0.5) * LONG * 2 / n, yaw: j % 2 ? Math.PI : 0, s: 1.1 }) },
  { n: 14, at: [LAND.town], make: k => { k.box(0.24, 3.6, 0.24, '#3a414c', 0, 1.8, 0).soft(0.7, 1.9, 0.6, '#23272e', 0, 4.2, 0, 0.1); for (const [i, c] of ['#ff5340', '#5c4a1a', '#1c4a30'].entries()) k.ball(0.22, c, 0, 4.8 - i * 0.58, 0.3, { glow: !i }); }, spot: (j, n) => ({ x: (j % 2 ? 1 : -1) * 23.2, z: j * LONG / n, yaw: 0, s: 1 }) },
  { n: 6, at: [LAND.works], make: shed('#b7bec6', '#7d8894'), spot: (j, n) => ({ x: (j % 2 ? 1 : -1) * 33, z: (j + 0.2) * LONG / n, yaw: j % 2 ? Math.PI : 0, s: 1 }) },
  { n: 4, at: [LAND.works], make: k => { for (const x of [0, 5]) { k.tube(1.2, 1.7, 20, '#c9b8a8', x, 10, 0); for (const y of [15, 18]) k.tube(1.36, 1.42, 1.1, '#d8302a', x, y, 0); } }, spot: (j, n) => ({ x: (j % 2 ? 1 : -1) * 48, z: (j + 0.7) * LONG / n, yaw: 0, s: 1 }) },
  { n: 8, at: [LAND.works], make: k => { k.tube(2.6, 2.6, 5, '#dfe3e6', 0, 2.5, 0).dome(2.6, '#c3cad3', 0, 5, 0).tube(2.65, 2.65, 0.6, '#ffb03a', 0, 3, 0).box(0.3, 5.4, 0.8, '#5b636e', 2.7, 2.7, 0); }, spot: (j, n) => ({ x: (j % 2 ? 1 : -1) * 26.4, z: (j + 0.55) * LONG / n, yaw: j % 2 ? Math.PI : 0, s: 0.9 }) },
  { n: 14, at: [LAND.works], make: k => { const c = ['#2f78c0', '#c0482f', '#3f9a5f']; for (let i = 0; i < 2; i++) { k.box(3, 2.9, 7, c[i], 0, 1.45 + i * 2.95, i * 0.4); for (let z = -3; z < 3.4; z += 0.8) k.box(3.1, 2.6, 0.14, '#00000022', 0, 1.45 + i * 2.95, z + i * 0.4); } }, spot: (j, n) => ({ x: (j % 2 ? 1 : -1) * (24.9 + j % 3 * 0.4), z: (j + 0.1) * LONG / n, yaw: 0, s: 1 }) },
  { n: 3, at: [LAND.highway], make: k => { for (const s of [-1, 1]) k.box(0.5, 11, 0.5, '#8b94a0', s * 23.4, 5.5, 0); k.box(47, 0.5, 0.5, '#8b94a0', 0, 10.8, 0); for (const x of [-12.5, 0, 12.5]) { k.soft(3.4, 2.6, 0.2, '#23272e', x, 10.8, 0.4, 0.1); for (const a of [-1, 1]) k.box(2.4, 0.3, 0.05, '#ff5340', x, 10.8, 0.55, { rot: [0, 0, a * 0.785], glow: true }); } }, spot: (j, n) => ({ x: 0, z: (j + 0.5) * LONG / n, yaw: 0, s: 1 }) },
  { n: 26, at: [LAND.highway], make: k => { k.box(0.5, 3.4, 9, '#9fb7c9', 0, 1.7, 0).box(0.6, 0.4, 9.1, '#5b7f9b', 0, 3.4, 0); for (const z of [-4.5, 4.5]) k.box(0.7, 4, 0.4, '#5b636e', 0, 2, z); }, spot: (j, n) => ({ x: (j % 2 ? 1 : -1) * 25.5, z: (j >> 1) * LONG * 2 / n, yaw: 0, s: 1 }) },
  // Le tunnel : deux parois et leurs néons. Pas de plafond : la caméra est au-dessus.
  { n: 20, at: [LAND.tunnel], make: k => { k.box(1.2, 7, 12.6, '#565c6b', 0, 3.5, 0).box(1.3, 1.6, 12.6, '#b0a06a', 0, 0.8, 0).box(60, 1, 12.6, '#2b2f3a', -29.4, 7, 0); for (const z of [-3.2, 3.2]) k.box(0.2, 0.4, 4, '#ffd98a', 0.66, 5.6, z, { glow: true }); k.box(0.2, 0.7, 1.2, '#6dffad', 0.66, 3.2, 0, { glow: true }); }, spot: (j, n) => ({ x: (j % 2 ? 1 : -1) * 23.6, z: (j >> 1) * LONG * 2 / n, yaw: j % 2 ? Math.PI : 0, s: 1 }) },
];
// Quelle route on voyait à cet endroit : le décor change au loin, jamais sous nos yeux.
function tracker() { let log = [[-1e9, 0]], last = -1, dim = 0, was = 0; return {
  dim(land, run) { if (run < was - 200 || run > was + 60) { log = [[-1e9, land]]; last = land; } was = run; if (land !== last) { last < 0 ? log = [[-1e9, land]] : log.push([run + 4, land]); last = land; if (log.length > 6) log.shift(); } const here = this.at(run - 78); dim += ((here === LAND.tunnel ? 1 : 0) - dim) * 0.03; return dim; },
  at(a) { for (let i = log.length - 1; i >= 0; i--) if (a >= log[i][0] || !i) return log[i][1]; },
}; }
// Les améliorations vissées sur le camion.
function upgrades(add) {
  const make = f => { const k = new Kit(); f(k); const g = add(k); g.visible = false; return g; }, S = BACK - FRONT;
  const bars = [1, 2].map(n => make(k => { const z = NOSE - 0.5; for (const x of [-3.6, -1.3, 1.3, 3.6]) k.tube(0.16, 0.16, 2.2, '#dfe6ee', MID + x, -0.4, z); for (const y of n > 1 ? [-1.1, -0.4, 0.3] : [-1, 0.2]) k.tube(0.2, 0.2, 9.4, n > 1 ? '#ffb03a' : '#c3ccd6', MID, y, z, { rot: [0, 0, 1.571] }); if (n > 1) for (let i = 0; i < 7; i++) k.cone(0.26, 0.9, '#dfe6ee', MID - 3.9 + i * 1.3, -0.4, z - 0.5, { rot: [-1.571, 0, 0] }); }));
  const plates = [1, 2].map(n => make(k => { for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.box(0.16, 0.95, S / 5 - 0.18, n > 1 ? '#ffb03a' : '#7d8894', MID + s * 5.2, -0.35, FRONT + (i + 0.5) * S / 5).box(0.2, 0.2, S / 5 - 0.5, '#3a414c', MID + s * 5.22, -0.35, FRONT + (i + 0.5) * S / 5); for (let i = 0; i < 4; i++) k.box(2.2, 0.8, 0.16, n > 1 ? '#ffb03a' : '#7d8894', MID - 3.75 + i * 2.5, -0.35, BACK + 0.34); }));
  const pipes = [1, 2].map(n => make(k => { for (const s of [-1, 1]) { k.tube(0.42 + n * 0.08, 0.3, 1.1, '#6fe3ff', MID + s * 3.95, 2.9, NOSE + 3.35, { rot: [0.5, 0, 0] }); if (n > 1) k.ring(0.6, 0.1, '#ffb03a', MID + s * 3.95, 2.6, NOSE + 3.2, { rot: [2, 0, 0] }); } }));
  const gun = make(k => { k.tube(0.8, 1, 0.5, '#3a414c', 0, 0, 0).soft(1.5, 1, 1.7, '#e8ecf0', 0, 0.7, 0, 0.15).tube(0.6, 0.6, 1.1, '#f6f2e4', 0, 1.1, 0.35, { rot: [0, 0, 1.571] }).tube(0.2, 0.26, 1.7, '#3f9cff', 0, 0.7, -1.4, { rot: [1.571, 0, 0] }).box(0.8, 0.1, 0.6, '#ffcf3a', 0, 0.7, -2.2); }); gun.position.set(MID + 2.7, 2.35, NOSE + 1.5);
  const at = { yaw: 0 }; const tick = (ups, flags, now) => { [[bars, KIT.bumper], [plates, KIT.armour], [pipes, KIT.turbo]].forEach(([l, i]) => l.forEach((g, j) => { g.visible = ups[i] === j + 1; })); gun.visible = !!ups[KIT.cannon]; gun.scale.setScalar(ups[KIT.cannon] > 1 ? 1.25 : 1); gun.rotation.y += Math.atan2(Math.sin(at.yaw - gun.rotation.y), Math.cos(at.yaw - gun.rotation.y)) * 0.3; };
  UP_GUN.aim = (x, y) => { at.yaw = Math.atan2(gun.position.x - x / U, gun.position.z - y / U); return [gun.position.x * U, gun.position.y + 0.7, gun.position.z * U]; }; return tick;
}
const UP_GUN = { aim: null };
export const gunTo = (x, y) => UP_GUN.aim?.(x, y); // il se tourne vers sa cible ; renvoie d'où part le tir
// Le portique d'une bifurcation : deux panneaux, et un îlot entre les deux.
function panels(group) {
  const g = new T.Group(), k = new Kit(); for (const x of [-22.6, 0, 22.6]) k.box(0.8, 14, 0.8, '#8b94a0', x, 7, 0); k.box(46, 0.7, 0.7, '#8b94a0', 0, 13.6, 0);
  k.soft(3, 2.4, 5, '#ffcf3a', 0, 1.2, 2.4, 0.5); for (let i = 0; i < 5; i++) k.tube(0.5, 0.5, 1.8, i % 2 ? '#ffffff' : '#e0483a', 0, 0.9, -4 - i * 3.4); for (const a of [-1, 1]) k.box(0.4, 1.7, 0.06, '#23272e', a * 0.55, 1.5, 4.93, { rot: [0, 0, a * 0.785] }).box(0.4, 1.7, 0.06, '#23272e', a * 0.55, 0.9, 4.93, { rot: [0, 0, -a * 0.785] });
  g.add(...asKit(k)); const skins = LANDS.map(l => paint(768, 320, c => { c.fillStyle = '#1f4f8f'; c.fillRect(0, 0, 768, 320); c.strokeStyle = '#fff'; c.lineWidth = 12; c.strokeRect(14, 14, 740, 292); c.fillStyle = '#fff'; c.textAlign = 'center'; let s = 84; do { c.font = `800 ${s}px "Segoe UI",system-ui,sans-serif`; s -= 4; } while (c.measureText(l.name).width > 690); c.fillText(l.name, 384, 140); c.fillStyle = ['', '#6ff0a0', '#ffcf3a', '#ff9a8a'][l.risk]; c.font = '800 62px "Segoe UI",system-ui,sans-serif'; c.fillText(['', 'Tranquille', 'Risqué', 'Dangereux'][l.risk], 384, 244); }));
  const boards = [-1, 1].map(s => { const m = new T.Mesh(new T.PlaneGeometry(17, 7), new T.MeshBasicMaterial({ map: skins[0], toneMapped: false })); m.position.set(s * 11.3, 10.6, 0.5); g.add(m); return m; }); g.visible = false; group.add(g); let last = null, from = 0;
  return (fork, run, X, away, floor) => {
    if (fork) { last = fork; from = run; for (const [i, m] of boards.entries()) if (m.material.map !== skins[fork[i + 1]]) { m.material.map = skins[fork[i + 1]]; m.material.needsUpdate = true; } } if (last && run < from) last = null;
    const z = last ? last[0] / U + run - from : 0; g.visible = !!last && z > FAR - 4 && z < 60; if (g.visible) g.position.set(X + away(z), floor, z); if (z > 60) last = null;
  };
}

export function buildRoad() {
  const group = new T.Group(), parts = {}, still = new Kit(), add = (kit, into = group) => { const g = new T.Group(); g.add(...asKit(kit)); into.add(g); return g; };
  chassis(still); cab(still); const helm = new Kit(); helm.ring(0.52, 0.09, '#23272e', 0, 0, 0).box(0.98, 0.1, 0.08, '#3a414c').box(0.1, 0.5, 0.08, '#3a414c', 0, -0.26, 0).ball(0.13, '#ffcf3a', 0, 0, 0.05); const wheelIn = add(helm); wheelIn.position.set(28, 1.38, 12.2); still.tube(0.09, 0.12, 1.4, '#59616e', 28, 0.7, 12.12);
  for (const { kind, x, y, w, h } of MAPS[ROUTE].obstacles) still.at((x + w / 2) / U, 0, (y + h / 2) / U, k => cargo(k, w / U, h / U, kind === 'cargo' ? 1.5 : 0.9));
  const body = add(still), floor = new T.Mesh(new T.PlaneGeometry(R - L, BACK - FRONT).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: planks(), roughness: 0.75 })); floor.position.set(MID, 0, (FRONT + BACK) / 2); floor.receiveShadow = true; group.add(floor);
  const sides = [[L - 0.02, (FRONT + BACK) / 2, Math.PI / 2, BACK - FRONT], [R + 0.02, (FRONT + BACK) / 2, Math.PI / 2, BACK - FRONT], [MID, BACK + 0.02, 0, R - L]].map(([x, z, turn, len]) => [false, true].map(broken => { const g = add(rail(len, broken)); g.position.set(x, 0, z); g.rotation.y = turn; return g; }));
  // Des lots pour tout ce qui se répète.
  const lot = (kit, n) => { const list = asKit(kit).map(m => { const i = new T.InstancedMesh(m.geometry, m.material, n); i.castShadow = m.castShadow; i.receiveShadow = m.receiveShadow; i.frustumCulled = false; group.add(i); return i; }); return { n, put(j, m) { for (const i of list) i.setMatrixAt(j, m); }, end(count = n) { for (const i of list) { i.count = count; i.visible = count > 0; i.instanceMatrix.needsUpdate = true; } } }; };
  const kinds = [k => tree(k, '#6fae4c', '#86c25e'), k => tree(k, '#8fb84a', '#a5cb5f'), fir, bush, lamppost, kilometre, house, board, ...MORE.map(m => m.make)], count = [16, 12, 18, 30, 10, 10, 3, 2, ...MORE.map(m => m.n)];
  const F = LAND.farm, H = LAND.highway, C = LAND.town, W = LAND.works, where = [[F, H], [F, H, C], [F, H], [F, H, W], [F, C, W], [F, H], [F], [F, H, W], ...MORE.map(m => m.at)]; // sur quelles routes on trouve chaque décor
  const wild = kinds.map((make, i) => { const k = new Kit(); make(k); const l = lot(k, count[i]); l.where = where[i]; l.spots = Array.from({ length: count[i] }, (_, j) => { if (i > 7) return MORE[i - 8].spot(j, count[i]); const s = j % 2 ? 1 : -1, tidy = i === 4 || i === 5; return { x: s * (i === 4 ? 21.6 : i === 5 ? 22.6 : i === 6 ? 40 + rnd() * 9 : i === 7 ? 27 : 25 + rnd() ** 1.5 * 34), z: (j + (tidy ? 0.5 : rnd())) * LONG / count[i], yaw: i === 4 ? s > 0 ? Math.PI : 0 : i > 5 ? -s * 0.25 : tidy ? 0 : rnd() * 6, s: tidy || i > 5 ? 1 : 0.8 + rnd() * 0.7 }; }); return l; });
  const wheels = lot(wheel(), 8), spots = [[NOSE + 1.3, 5], [18, 4.75], [23, 4.75], [25.2, 4.75]];
  // Rubans qui suivent le virage : herbe, route, glissières.
  const ribbon = (w, x, y, material, shade = true) => { const geo = new T.PlaneGeometry(w, LONG, 1, 50).rotateX(-Math.PI / 2), m = new T.Mesh(geo, material), p = geo.attributes.position, base = p.array.slice(); m.position.set(MID + x, y, FAR + LONG / 2); m.receiveShadow = shade; m.frustumCulled = false; group.add(m); return { move(dx, dy) { m.position.x = MID + x + dx; m.position.y = y + dy; }, curve(k) { for (let i = 0; i < p.count; i++) p.setX(i, base[i * 3] + k * (base[i * 3 + 2] + FAR + LONG / 2 - PIVOT) ** 2); p.needsUpdate = true; } }; };
  const lawn = new T.MeshStandardMaterial({ map: grass(), roughness: 1 }), tar = new T.MeshStandardMaterial({ map: asphalt(), roughness: 0.92 }), steel = new T.MeshStandardMaterial({ color: '#c3cad3', roughness: 0.5 });
  const strips = [ribbon(170, 0, LOW - 0.06, lawn), ribbon(44, 0, LOW, tar), ...[-1, 1].flatMap(s => [ribbon(0.5, s * 22.2, LOW + 0.85, steel), ribbon(0.9, s * 22.4, LOW + 0.012, new T.MeshStandardMaterial({ color: '#8d8678', roughness: 1 }))])];
  const bridge = new T.Group(), gates = []; bridge.add(...asKit(deck())); for (let i = 0; i < 3; i++) { const shut = new T.Group(), open = new T.Group(); shut.add(...asKit(gate())); open.add(...asKit(free())); shut.position.x = open.position.x = MID + LANES[i] / U; bridge.add(shut, open); gates.push([shut, open]); } bridge.visible = false; group.add(bridge);
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3(); let bent = 0;
  const put = (l, j, x, y, z, yaw, size, rx = 0) => l.put(j, m.compose(v.set(x, y, z), q.setFromEuler(e.set(rx, yaw, 0, 'YXZ')), s.setScalar(size)));
  // off : chemin parcouru ; curve : courbure ; states : [vie, ouvert] de chaque partie ; danger, comme dans src/road.js
  const lots = Object.fromEntries(Object.entries(THINGS).map(([k, t]) => [k, t.make.map(f => { const q = new Kit(); f(q); return lot(q, t.n); })])), extras = upgrades(add), gantry = panels(group), route = tracker(), LAWN = [['#ffffff'], ['#ece9c8'], ['#a9a7a4'], ['#5b5a66'], ['#b3a58e']].map(c => new T.Color(c[0])), trail = lot((() => { const q = new Kit(); for (const a of [-1, 1]) q.box(2.1, 0.06, 0.55, '#6dffad', a * 0.72, 0, 0, { rot: [0, a * 0.72, 0], glow: true }); return q; })(), 10);
  group.userData.tick = ({ off, curve = 0, states, danger, now, dock = 0, drive, things = [], fork = 0 }) => {
    const [, slide = 0, , , flags = 0, lift = 0, land = 0, ups] = drive ?? [], X = MID - slide / U; dip = lift / 100 * HOP.high; group.userData.dim = route.dim(land, off / U);
    wheelIn.rotation.set(-0.45, 0, -(drive?.[2] ?? 0) / 260);
    const run = off / U; for (const map of [lawn.map, tar.map]) map.offset.y = run / REP % 1;
    for (const r of strips) r.move(-slide / U, -dip); lawn.color.lerp(LAWN[land], 0.03);
    if (Math.abs(curve - bent) > 1e-6 || !strips.ready) { bent = curve; strips.ready = true; for (const r of strips) r.curve(bent); }
    const away = z => bent * (z - PIVOT) ** 2;
    for (const l of wild) { let n = 0; for (const o of l.spots) { const at = (o.z + run) % LONG, z = FAR + at; if (l.where.includes(route.at(run - at))) put(l, n++, X + o.x + away(z), LOW - dip, z, o.yaw, o.s); } l.end(n); }
    const seen = {}; for (const [id, kind, x, y, n] of things) { // ce qui arrive sur la route
      const t = THINGS[kind]; if (!t) continue; const z = y / U; if (z < FAR) continue; const i = kind === OBJ.car || kind === OBJ.wreck ? n % t.make.length : 0, key = kind + '-' + i, j = seen[key] ?? 0; if (j >= t.n) continue; seen[key] = j + 1;
      put(lots[kind][i], j, X + x / U + away(z), LOW - dip + (t.float ? 0.5 + Math.sin(now / 260 + id) * 0.22 : 0), z, t.float ? now / 900 + id : kind === OBJ.wreck ? id * 2.4 % 6.28 : kind === OBJ.cone ? id : 0, 1);
    }
    for (const [k, list] of Object.entries(lots)) list.forEach((l, i) => l.end(seen[k + '-' + i] ?? 0));
    let arrows = 0; if (danger?.[0] === DANGER.bridge) { const far = bridgeY(danger[1] / 100) / U; for (let i = 0; i < 10; i++) { const z = NOSE - 3 - i * 5.5 - (now / 160) % 5.5; if (z > far && far < NOSE) put(trail, arrows++, X + LANES[danger[2]] / U + away(z), LOW - dip + 0.06, z, 0, 1.3); } } trail.end(arrows);
    gantry(fork, run, X, away, LOW - dip); extras(ups ?? [], flags, now);
    for (let j = 0; j < 8; j++) { const [z, x] = spots[j >> 1], turn = j < 2 ? -Math.max(-0.45, Math.min(0.45, (drive?.[2] ?? 0) / 900)) : 0; put(wheels, j, MID + (j % 2 ? 1 : -1) * x, LOW + 0.8 - dip * 0.12, z, turn, 1, -run / 0.8 % 6.283); } wheels.end();
    for (const [i, [whole, wreck]] of sides.entries()) { const [hp, open] = states?.[i] ?? [100, 0]; const gone = dock && i === (dock > 0 ? 1 : 0); whole.visible = !open && !gone; wreck.visible = !!open && !gone; const lean = (1 - hp / 100) * 0.28; if (i < 2) whole.rotation.set(0, Math.PI / 2, (i ? -1 : 1) * 0, 'YXZ'); whole.rotation.x = (i === 0 ? -1 : 1) * lean + (hp < 60 ? Math.sin(now / 40 + i) * 0.015 : 0); }
    bridge.visible = danger?.[0] === DANGER.bridge; if (bridge.visible) { { const z = bridgeY(danger[1] / 100) / U; bridge.position.set(-slide / U + away(z), -dip, z); } for (const [i, [shut, open]] of gates.entries()) { shut.visible = i !== danger[2]; open.visible = i === danger[2]; } }
  };
  group.userData.tick({ off: 0, now: 0 });
  group.userData.shine = body.children.find(m => m.material.isMeshBasicMaterial).material; parts.length = 0;
  return group;
}
// Courbure de la route pendant un virage : la route part du côté opposé à la poussée.
export const bendOf = d => { if (d?.[0] !== DANGER.bend) return 0; const t = d[1] / 100, k = Math.min(1, Math.max(0, (t + 1.4) / 1.6)) * Math.min(1, Math.max(0, (RISK.bend.last + 0.2 - t) / 1.2)); return -d[2] * 0.0085 * k * k * (3 - 2 * k); };

// Ce qui bouge sur le camion : fumée du moteur, éclats, couloirs du pont, sens de la poussée, endroits à réparer.
export function roadStage({ mark, puff, light, beam, chevron, U }) {
  return {
    draw(rd, me, now) {
      const [, speed, stopped, parts, d] = rd, [hp] = parts[PART.engine], bad = 1 - hp / 100, x0 = MID * U, y0 = (NOSE + 2.6) * U;
      if (bad > 0.3) for (let j = 0, n = Math.round(4 + bad * 12); j < n; j++) { const f = (now / (stopped ? 1500 : 800) + j / n) % 1; puff(x0 + Math.sin(j * 5) * 34 + f * 14, 2.4 + f * (stopped ? 4 : 2), y0 + f * (stopped ? 20 : 170), (0.2 + f * 0.75) * bad, stopped ? '#3c3a3f' : '#8d8b90'); }
      if (stopped) light(1, x0, y0 + 60, '#ff5a30', 30 + 30 * Math.sin(now / 90));
      if (speed > 40) for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { const f = (now / 420 + j / 4 + s * 0.13) % 1; puff((MID + s * 4.6) * U, LOW + 0.25 + f * 0.5, (BACK + 0.3 + f * 4) * U, 0.3 * (1 - f) * speed / 100, '#cfc8bb'); }
      for (const [i, [life, open, fix]] of parts.entries()) if (life < 100) { // endroit où se tenir
        const { x, y } = SPOTS[i], c = open || i === PART.engine && stopped ? '#ff5a3c' : '#ffb347', near = me && Math.hypot(me.x - x, me.y - y) < REPAIR.r, beat = Math.sin(now / 170) * 3;
        if (life > 85 && !fix && !near) { mark('dash', x, y, REPAIR.r, '#ffffff', 0.35, 0.04); continue; }
        mark('disc', x, y, REPAIR.r, fix ? '#3fe08a' : c, 0.22, 0.03); mark('disc', x, y, REPAIR.r * life / 100, '#3fe08a', 0.34, 0.035); mark(fix ? 'ring' : 'dash', x, y, REPAIR.r + beat, fix ? '#9dffc8' : c, 0.95, 0.045, now / 1400);
        if (fix) for (let j = 0; j < 5; j++) { const f = (now / 380 + j * 0.37) % 1; puff(x + Math.cos(j * 2.4 + now / 200) * 30 * f, 0.5 + f * 1.2, y + Math.sin(j * 2.4) * 26 * f, 0.09 * (1 - f), j % 2 ? '#ffe9a0' : '#ffb347'); }
      }
      for (const s of [-1, 1]) if (rd[6][4] & 6) for (let j = 0; j < 6; j++) { const f = (now / 520 + j / 6 + s * 0.2) % 1; puff((MID + s * (4.8 + f)) * U - rd[6][2] * f * 0.12, LOW + 0.3 + f * 1.4, (BACK - 1 + f * 5) * U, 0.35 + f * 0.8, '#e6e3dc'); } // les pneus fument
      if (rd[6][4] & 1) for (const s of [-1, 1]) for (let j = 0; j < 7; j++) { const f = (now / 170 + j / 7) % 1; puff((MID + s * 3.95) * U, 3.3 + f * 0.5, (NOSE + 3.4 + f * 3.2) * U, 0.42 * (1 - f), f < 0.4 ? '#8fe9ff' : j % 2 ? '#ffb347' : '#ff6a2a'); }
      if (!d) return; const t = d[1] / 100, blink = 0.55 + 0.45 * Math.sin(now / 90);
      if (d[0] === DANGER.bend && t < RISK.bend.last) for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const f = (now / 700 + i / 4) % 1; mark(chevron, x0 + d[2] * (f - 0.5) * BED.w * 0.9, BED.y + 80 + j * 160, 36, t < 0 ? '#ffd23f' : '#ff7a30', Math.sin(f * Math.PI) * (t < 0 ? 0.55 + 0.35 * blink : 0.95), 0.05, d[2] * Math.PI / 2); }
      if (d[0] === DANGER.bend) { const side = d[2] > 0 ? BED.x + BED.w - 12 : BED.x + 12, m = mark('square', side, BED.y + BED.h / 2, 1, '#ff2a20', 0.3 + 0.35 * blink, 0.045); m?.scale.set(0.3, 1, BED.h / 2 / U); }
      if (d[0] === DANGER.block) { const m = mark('square', x0, BED.y + 85, 1, '#ffb347', 0.14 + 0.14 * blink, 0.03); m?.scale.set(BED.w / 2 / U, 1, 85 / U); for (let i = 0; i < 3; i++) mark(chevron, x0 + (i - 1) * 133, BED.y + 90 - (now / 12 % 40), 30, '#ffd23f', 0.8, 0.05, Math.PI); }
    },
    // Coup de Klaxon : des ondes en éventail, devant celui qui souffle.
    blast(x, y, a, life) { const f = 1 - life; for (let j = 0; j < 4; j++) { const r = 60 + (f + j * 0.12) * 460; for (let u = -3; u < 3; u++) { const p = a + u * 0.18, q = p + 0.18; beam(x + Math.cos(p) * r, 0.9 + j * 0.1, y + Math.sin(p) * r, x + Math.cos(q) * r, 0.9 + j * 0.1, y + Math.sin(q) * r, 0.22 * life, '#ffd23f', '#fff6d0'); } } light(0, x, y, '#ffd23f', 60 * life); },
  };
}
// Camion vu de derrière, un peu au-dessus, avec la route devant.
// au volant, on se rapproche de l'horizon pour voir la route venir.
export const REAR = { fov: 38, h: 17, back: 20.5, aim: 17.6 }, WHEELMAN = { h: 15.2, back: 19, aim: 7.5, fov: 46 };
export function lookRear(cam, eye, w, h, sway = 0, roll = 0, slide = 0, { wheel = 0, side = 0, rush = 0 } = {}) {
  const narrow = Math.max(1, 1.5 / (w / h)), mix = (a, b) => a + (b - a) * wheel, x = MID + (eye.x / U - MID) * 0.35 * (1 - wheel) - side, z = BACK + (eye.y / U - 20) * 0.12 * (1 - wheel) + slide, aim = mix(REAR.aim, WHEELMAN.aim); cam.fov = mix(REAR.fov, WHEELMAN.fov) + rush;
  cam.position.set(x + sway, mix(REAR.h, WHEELMAN.h) * narrow, z + mix(REAR.back, WHEELMAN.back) * narrow - 2); cam.up.set(0, 1, 0); cam.lookAt(MID + (x - MID) * 0.7 + side * 0.25, 0, aim + slide); if (roll) cam.rotateZ(roll); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  return h / (2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.distanceTo(new T.Vector3(MID, 0, 20 + slide)));
}
export const speedOf = rd => SCROLL * rd[1] / 100;
