// Les cinq boss de la tournée de livraison (32 à 36), et tout ce qu'ils lancent, posent ou accrochent.
import { Kit } from './kit.js';
import { figure } from './people.js';
import { word } from './chiefs.js';
import { THING } from '../../src/fight-kit.js';
import { BED, TRUCK } from '../../src/maps.js';
import { LOW } from './road.js';
import { DECK, laneX } from '../../src/road.js';
import { CONVOY, SPIKES } from '../../src/fights-livraison.js';

const K = '#1c222b', G = '#8d99a9', W = '#ffffff', S = '#93b86b', mid = BED.x + BED.w / 2, half = BED.w / 2, bottom = BED.y + BED.h;
const rig = joints => ({ body: new Kit(), legL: new Kit(), legR: new Kit(), armL: new Kit(), armR: new Kit(), joints: { body: [0, 0, 0], legL: [-0.2, 0.4, 0], legR: [0.2, 0.4, 0], ...joints } });
const wheel = (k, x, y, z, r, w = 0.18) => { k.tube(r, r, w, '#22262d', x, y, z, { rot: [0, 0, 1.57] }).tube(r * 0.55, r * 0.55, w + 0.03, '#c3ccd6', x, y, z, { rot: [0, 0, 1.57] }); };
const teeth = (k, n, w, x, y, z, c = '#f3ecd2', h = 0.12) => { for (let i = 0; i < n; i++) k.cone(w / n * 0.5, h, c, x - w / 2 + (i + 0.5) * w / n, y, z, { rot: [i % 2 ? 0 : Math.PI, 0, 0] }); };
const eyes = (k, dx, y, z, r, c = '#ffe95c') => { for (const s of [-1, 1]) k.ball(r, c, s * dx, y, z, { glow: true }).ball(r * 0.42, '#2a0d0d', s * dx * 0.92, y, z + r * 0.78); };
// Un cavalier assis : ses jambes sont pliées sur la machine, ses bras tendus vers le guidon.
function rider(o) {
  const f = figure({ zombie: true, tie: false, torn: false, skin: S, hair: null, ...o }), r = rig({ body: [0, 0, 0], armL: [-0.42, 1.62, 0.1], armR: [0.42, 1.62, 0.1], legL: [-0.2, 1.02, 0.05], legR: [0.2, 1.02, 0.05] });
  return { f, r };
}
// 32. Le Livreur pressé : scooter orange, caisse de livraison débordante, casque ouvert et chronomètre au cou.
function livreur() {
  const { f } = rider({ body: '#ff7a2e', pants: '#39435a' }), b = f.body, O = '#ff7a2e';
  b.at(0, -0.62, 0, k => {
    wheel(k, 0, 0.26, 0.72, 0.27); wheel(k, 0, 0.26, -0.62, 0.27); k.soft(0.46, 0.14, 1.1, '#e3e8ee', 0, 0.36, 0, 0.05).soft(0.52, 0.42, 0.62, O, 0, 0.6, -0.42, 0.12).soft(0.46, 0.12, 0.7, K, 0, 0.86, -0.34, 0.05).soft(0.5, 0.74, 0.14, O, 0, 0.72, 0.5, 0.06, { rot: [-0.25, 0, 0] }).soft(0.56, 0.2, 0.42, O, 0, 0.5, 0.74, 0.08);
    k.tube(0.035, 0.035, 0.9, G, 0, 0.9, 0.56, { rot: [-0.25, 0, 0] }).tube(0.035, 0.035, 0.86, K, 0, 1.28, 0.46, { rot: [0, 0, 1.57] }).ball(0.13, '#fff6c0', 0, 1.1, 0.66, { glow: true }).box(0.18, 0.08, 0.05, '#ff3b30', 0, 0.62, -0.75, { glow: true });
    k.soft(0.92, 0.86, 0.8, '#f4efe2', 0, 1.36, -0.86, 0.06).box(0.94, 0.14, 0.82, O, 0, 1.68, -0.86).box(0.94, 0.1, 0.82, O, 0, 1.0, -0.86); word(k, '24 H', 0, 1.34, -1.275, 0.26, O, { rot: [0, Math.PI, 0] }); for (const s of [-1, 1]) word(k, '24 H', s * 0.475, 1.34, -0.86, 0.24, O, { rot: [0, s * 1.571, 0] });
    for (const [x, y, z, w, t] of [[-0.18, 1.98, -0.8, 0.44, 0.2], [0.24, 1.92, -1.0, 0.36, -0.3], [0.05, 2.28, -0.88, 0.32, 0.5]]) k.at(x, y, z, q => q.box(w, w * 0.8, w, '#b98549', 0, 0, 0).box(0.07, w * 0.81, w + 0.01, '#e8cf9c', 0, 0, 0).box(w * 0.4, w * 0.3, 0.01, '#ff4a3a', w * 0.2, 0, w / 2 + 0.005), [0, t, t * 0.2]);
  });
  b.box(0.76, 0.09, 0.05, '#fff6c0', 0, 0.8, 0.3).tube(0.11, 0.11, 0.05, W, 0, 0.98, 0.33, { rot: [1.57, 0, 0] }).box(0.02, 0.08, 0.06, '#d8302a', 0, 1.0, 0.34);
  f.head(h => { h.dome(0.5, O, 0, 0.05, -0.02, 1.62).box(0.12, 0.06, 0.96, W, 0, 0.5, -0.04, { scale: [1, 1, 0.55] }).tube(0.06, 0.06, 0.96, K, 0, 0.16, 0.02, { rot: [0, 0, 1.57] }); for (const s of [-1, 1]) h.tube(0.15, 0.17, 0.05, '#bfe6ff', s * 0.17, 0.27, 0.43, { rot: [1.35, 0, 0] }); });
  f.armR.at(0, -0.5, 0.06, k => { k.box(0.42, 0.34, 0.36, '#b98549', 0, 0, 0).box(0.1, 0.345, 0.37, '#e8cf9c', 0, 0, 0).tube(0.02, 0.02, 0.2, K, 0.1, 0.26, 0).ball(0.05, '#ffb03a', 0.1, 0.38, 0, { glow: true }); }, [1.42, 0, 0]);
  return f;
}
// 33. Le Gendarme zombie : moto bleue, gyrophare, képi, moustache et une herse en réserve.
function gendarme() {
  const { f } = rider({ body: '#2f5fb0', pants: '#22335c' }), b = f.body, B = '#2f5fb0';
  b.at(0, -0.62, 0, k => {
    wheel(k, 0, 0.34, 0.92, 0.36, 0.2); wheel(k, 0, 0.34, -0.78, 0.36, 0.24); k.soft(0.48, 0.44, 1.06, '#e9eef4', 0, 0.68, 0.06, 0.14).soft(0.44, 0.12, 0.8, K, 0, 0.92, -0.38, 0.05).soft(0.62, 0.7, 0.3, B, 0, 0.98, 0.66, 0.12, { rot: [-0.2, 0, 0] }).soft(0.52, 0.34, 0.05, '#bfe6ff', 0, 1.46, 0.62, 0.03, { rot: [-0.4, 0, 0] }).ball(0.16, '#fff6c0', 0, 1.0, 0.86, { glow: true });
    for (const s of [-1, 1]) k.soft(0.3, 0.46, 0.62, W, s * 0.42, 0.74, -0.66, 0.06).box(0.31, 0.12, 0.63, B, s * 0.42, 0.78, -0.66).tube(0.07, 0.08, 0.8, G, s * 0.3, 0.3, -0.5, { rot: [1.5, 0, 0] }).ball(0.1, '#4aa2ff', s * 0.26, 1.32, 0.74, { glow: true });
    k.tube(0.04, 0.04, 1.0, K, 0, 1.36, 0.5, { rot: [0, 0, 1.57] }).tube(0.03, 0.03, 0.9, G, 0.2, 1.3, -0.92).tube(0.13, 0.13, 0.2, '#4aa2ff', 0.2, 1.84, -0.92, { glow: true });
  });
  b.box(0.76, 0.1, 0.05, W, 0, 0.78, 0.3).box(0.08, 0.5, 0.05, W, -0.2, 0.98, 0.29, { rot: [0, 0, 0.35] }).ball(0.07, '#ffd23f', 0.2, 1.0, 0.31);
  f.head(h => { h.tube(0.45, 0.43, 0.3, '#22335c', 0, 0.36, -0.02).tube(0.46, 0.46, 0.07, W, 0, 0.24, -0.02).soft(0.62, 0.05, 0.34, K, 0, 0.2, 0.42, 0.02, { rot: [0.2, 0, 0] }).ball(0.08, '#ffd23f', 0, 0.38, 0.42); h.soft(0.36, 0.12, 0.1, '#3a2c20', 0, -0.08, 0.4, 0.04); for (const s of [-1, 1]) h.cone(0.07, 0.26, '#3a2c20', s * 0.24, -0.06, 0.4, { rot: [0, 0, s * -1.2] }); });
  f.armR.at(0, -0.5, 0.05, k => { k.tube(0.03, 0.03, 0.3, K, 0, 0, 0).tube(0.24, 0.24, 0.05, '#d8302a', 0, 0.36, 0, { rot: [1.57, 0, 0] }).tube(0.18, 0.18, 0.06, W, 0, 0.36, 0, { rot: [1.57, 0, 0] }); word(k, 'STOP', 0, 0.36, 0.035, 0.1, '#d8302a'); }, [1.42, 0, 0]);
  return f;
}
// 34. La Dépanneuse : un camion jaune vu de face, calandre en dents, deux phares pour yeux, et sa grue tendue vers l'arrière.
function depanneuse() {
  const f = rig({ armL: [-0.98, 0.86, -0.05], armR: [0.98, 0.86, -0.05] }), b = f.body, Y = '#ffc02e', D = '#c98a12';
  b.at(0, 0, -0.42, b => {
  for (const s of [-1, 1]) for (const z of [0.42, -0.9]) wheel(b, s * 0.72, 0.3, z, 0.31, 0.3);
  b.box(1.3, 0.2, 2.3, '#39424e', 0, 0.42, -0.3).soft(1.44, 0.62, 0.8, Y, 0, 0.78, 0.5, 0.12).soft(1.36, 0.92, 0.72, Y, 0, 1.24, -0.12, 0.14).soft(1.18, 0.44, 0.06, '#26394a', 0, 1.42, 0.24, 0.05, { rot: [-0.12, 0, 0] });
  eyes(b, 0.46, 0.96, 0.9, 0.17); for (const s of [-1, 1]) b.soft(0.46, 0.1, 0.14, D, s * 0.44, 1.17, 0.94, 0.03, { rot: [0, 0, s * 0.34] });
  b.soft(1.0, 0.36, 0.1, '#20262e', 0, 0.64, 0.9, 0.05); teeth(b, 9, 0.9, 0, 0.76, 0.97); teeth(b, 8, 0.8, 0, 0.55, 0.97); b.soft(1.6, 0.16, 0.2, '#c3ccd6', 0, 0.4, 0.96, 0.05);
  for (let i = 0; i < 7; i++) b.box(0.13, 0.17, 0.02, i % 2 ? K : Y, -0.6 + i * 0.2, 0.4, 1.07, { rot: [0, 0, 0.4] });
  b.soft(1.0, 0.12, 0.2, '#39424e', 0, 1.74, -0.1, 0.04); for (const s of [-1, 1]) b.tube(0.1, 0.11, 0.16, '#ff8a2a', s * 0.36, 1.86, -0.1, { glow: true });
  b.box(1.3, 0.12, 1.3, D, 0, 0.6, -1).at(0, 0.66, -0.7, k => { k.box(0.2, 0.2, 1.3, Y, 0, 0.42, -0.45, { rot: [0.62, 0, 0] }).box(0.5, 0.6, 0.4, '#39424e', 0, 0.2, 0).tube(0.13, 0.13, 0.34, K, 0, 0.8, -0.98, { rot: [0, 0, 1.57] }); for (let i = 0; i < 3; i++) k.box(0.22, 0.05, 0.12, K, 0, 0.36 + i * 0.22, -0.28 - i * 0.34, { rot: [0.62, 0, 0] }); });
  });
  for (const [k, s] of [[f.armL, -1], [f.armR, 1]]) { k.pill(0.12, 0.36, '#39424e', 0, -0.2, 0).ball(0.16, S, 0, -0.5, 0); if (s > 0) k.at(0, -0.56, 0.1, q => q.tube(0.045, 0.045, 0.4, G, 0, 0.2, 0).ring(0.15, 0.05, G, 0, -0.1, 0, { arc: 4.4, rot: [0, 0, -2.4] }), [1.42, 0, 0]); }
  return f;
}
// 35. Le Péage : un auvent vivant qui barre toute la route, avec des feux rouges et deux barrières pour bras. Ses cabines sont dessous.
function peage() {
  const f = rig({ armL: [-2.32, 1.62, 0.42], armR: [2.32, 1.62, 0.42] }), b = f.body, P = '#8a63d2', D = '#5d3fa0';
  b.soft(4.9, 0.94, 0.86, P, 0, 1.98, 0, 0.16).box(4.92, 0.1, 0.88, '#ffd23f', 0, 1.52, 0); b.soft(1.9, 0.46, 0.2, D, 0, 2.66, 0, 0.06); word(b, 'PÉAGE', 0, 2.64, 0.115, 0.27, W);
  for (const s of [-1, 1]) { b.box(0.2, 1.6, 0.3, D, s * 2.3, 0.75, 0); for (let i = 0; i < 4; i++) b.box(0.22, 0.2, 0.32, i % 2 ? W : '#d8302a', s * 2.3, 0.2 + i * 0.36, 0); for (let i = 0; i < 3; i++) b.tube(0.13, 0.13, 0.08, ['#ff3b30', '#ffb03a', '#ff3b30'][i], s * (1.2 + i * 0.4), 1.98, 0.45, { rot: [1.57, 0, 0], glow: true }); }
  eyes(b, 0.42, 2.16, 0.46, 0.21, '#ffe95c'); for (const s of [-1, 1]) b.soft(0.52, 0.12, 0.16, D, s * 0.42, 2.42, 0.46, 0.04, { rot: [0, 0, s * 0.32] });
  b.soft(1.4, 0.34, 0.1, K, 0, 1.76, 0.42, 0.05); teeth(b, 11, 1.3, 0, 1.87, 0.5); teeth(b, 10, 1.2, 0, 1.66, 0.5);
  for (const k of [f.armL, f.armR]) for (let i = 0; i < 6; i++) k.box(0.13, 0.24, 0.1, i % 2 ? '#d8302a' : W, 0, -0.12 - i * 0.24, 0);
  return f;
}
// 36. Le Convoi exceptionnel : le moteur vivant, dressé au bout de sa remorque. Le reste du camion est dans « trailer ».
function convoi() {
  const f = rig({ armL: [-0.86, 1.16, 0.2], armR: [0.86, 1.16, 0.2] }), b = f.body, R = '#d0382c', D = '#7c1f18';
  b.soft(1.5, 1.16, 1.1, '#59616e', 0, 0.9, 0, 0.1).box(1.66, 0.18, 1.24, '#39424e', 0, 0.3, 0).soft(1.6, 0.24, 1.2, R, 0, 1.52, 0, 0.08);
  for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) b.tube(0.1, 0.13, 0.62, '#c3ccd6', s * (0.3 + i * 0.2), 1.9 + i * 0.05, -0.2 + i * 0.12, { rot: [0, 0, -s * 0.35] }).ball(0.08, '#ff9a3c', s * (0.42 + i * 0.2), 2.2 + i * 0.05, -0.2 + i * 0.12, { glow: true }); b.tube(0.1, 0.1, 0.9, D, s * 0.8, 0.9, 0.3); }
  eyes(b, 0.38, 1.14, 0.56, 0.2, '#ff8a2a'); for (const s of [-1, 1]) b.soft(0.52, 0.13, 0.18, R, s * 0.37, 1.38, 0.58, 0.04, { rot: [0, 0, s * 0.36] });
  b.soft(1.18, 0.44, 0.1, '#ff6a1e', 0, 0.64, 0.54, 0.05, { glow: true }); teeth(b, 8, 1.1, 0, 0.8, 0.62, '#dfe6ee', 0.18); teeth(b, 7, 1.0, 0, 0.5, 0.62, '#dfe6ee', 0.18);
  b.tube(0.36, 0.36, 0.08, '#c3ccd6', 0, 1.7, 0.36, { rot: [1.2, 0, 0] }); for (let i = 0; i < 6; i++) b.box(0.1, 0.6, 0.03, '#39424e', 0, 1.72, 0.42, { rot: [-0.37, 0, i * 0.52] });
  for (const k of [f.armL, f.armR]) k.pill(0.14, 0.4, '#39424e', 0, -0.24, 0).tube(0.18, 0.18, 0.14, G, 0, -0.52, 0).at(0, -0.72, 0, q => { for (const s of [-1, 0, 1]) q.box(0.09, 0.3, 0.09, R, s * 0.13, 0, 0, { rot: [0, 0, s * 0.35] }); });
  return f;
}
export const TRIP_CHIEFS = { 32: livreur, 33: gendarme, 34: depanneuse, 35: peage, 36: convoi };
// Les deux qui conduisent sont assis plus haut que la route.
export const saddle = n => n === 32 || n === 33 ? 0.62 : 0;
// Le plancher de la remorque est aussi haut que le plateau.
export const onTrailer = (q, x, y) => { if (!q) return false; const s = q[7] >= 10 ? 1 : -1, d = (x - mid) * s - half; return d > q[4] - 8 && d < q[4] + DECK.w + 110 && Math.abs(y - DECK.y - DECK.h / 2) < 260; };
// Tous roulent dans le sens du camion ou lui font face : ils ne tournent pas la tête vers les joueurs. x : leur place sur la route.
export const headingOf = (n, x) => { const s = x > mid ? 1 : -1; return n === 32 || n === 33 ? Math.PI + s * 1.75 : n === 36 ? -s * 0.5 : 0; };

const parcel = k => { k.box(0.9, 0.72, 0.9, '#b98549', 0, 0.36, 0).box(0.16, 0.73, 0.91, '#e8cf9c', 0, 0.36, 0).box(0.91, 0.73, 0.16, '#e8cf9c', 0, 0.36, 0).box(0.3, 0.3, 0.02, '#d8302a', 0.27, 0.36, 0.46); word(k, '!', 0.27, 0.36, 0.475, 0.22, W); };
export const TRIP_PROPS = {
  shot27: k => { k.box(0.5, 0.4, 0.4, '#b98549', 0, 0, 0).box(0.1, 0.41, 0.41, '#e8cf9c', 0, 0, 0); },
  shot28: k => { for (const s of [-1, 1]) k.ring(0.17, 0.05, '#dfe6ee', s * 0.24, 0, 0).box(0.1, 0.12, 0.09, G, s * 0.24, 0.18, 0); k.box(0.16, 0.05, 0.05, G, 0, 0, 0); },
  shot29: k => { k.tube(0.2, 0.2, 0.16, '#ffc02e', 0, 0, 0, { rot: [1.57, 0, 0] }).tube(0.1, 0.1, 0.17, K, 0, 0, 0, { rot: [1.57, 0, 0] }); for (let i = 0; i < 6; i++) k.box(0.12, 0.14, 0.14, '#d99c18', Math.cos(i * 1.047) * 0.22, Math.sin(i * 1.047) * 0.22, 0, { rot: [0, 0, i * 1.047] }); },
  shot30: k => { k.tube(0.26, 0.26, 0.09, '#ffd23f', 0, 0, 0, { rot: [1.57, 0, 0] }).tube(0.19, 0.19, 0.1, '#e0a51c', 0, 0, 0, { rot: [1.57, 0, 0] }); word(k, '2', 0, 0, 0.055, 0.22, '#fff6c0'); },
  shot31: k => { k.ring(0.25, 0.11, '#22262d', 0, 0, 0).tube(0.15, 0.15, 0.1, '#c3ccd6', 0, 0, 0, { rot: [1.57, 0, 0] }); },
  bomb: k => { parcel(k); k.tube(0.035, 0.035, 0.34, K, 0, 0.86, 0, { rot: [0, 0, 0.3] }); },
  colis: k => { k.box(0.9, 0.72, 0.9, '#b98549', 0, 0.36, 0).box(0.16, 0.73, 0.91, '#e8cf9c', 0, 0.36, 0).box(0.3, 0.24, 0.02, W, 0.25, 0.4, 0.46); },
  sou: k => { k.tube(0.46, 0.46, 0.14, '#ffd23f', 0, 0, 0, { rot: [1.57, 0, 0] }).tube(0.35, 0.35, 0.16, '#e8b020', 0, 0, 0, { rot: [1.57, 0, 0] }); word(k, '2', 0, 0, 0.09, 0.42, '#fff6c0'); word(k, '2', 0, 0, -0.09, 0.42, '#fff6c0', { rot: [0, Math.PI, 0] }); },
  herse: k => { k.box(4.9, 0.12, 0.5, '#39424e', 0, 0.06, 0); for (let i = 0; i < 14; i++) for (const s of [-1, 1]) k.cone(0.1, 0.55, i % 2 ? '#dfe6ee' : '#ff5340', -2.27 + i * 0.35, 0.36, s * 0.13, { rot: [s * 0.35, 0, 0] }); for (let i = 0; i < 8; i++) k.box(0.32, 0.13, 0.51, i % 2 ? W : '#d8302a', -2.2 + i * 0.63, 0.062, 0); },
  cabine: k => { k.box(2.1, 1.4, 1.6, '#aeb4bd', 0, -0.7, 0); k.soft(1.7, 2.3, 1.3, '#efe9da', 0, 1.15, 0, 0.12).soft(1.9, 0.22, 1.5, '#8a63d2', 0, 2.36, 0, 0.08).soft(1.3, 0.86, 0.06, '#26394a', 0, 1.6, 0.64, 0.04).box(1.72, 0.3, 1.32, '#8a63d2', 0, 0.3, 0).ball(0.26, S, 0, 1.5, 0.62).ball(0.06, '#ffe95c', -0.1, 1.55, 0.86, { glow: true }).ball(0.06, '#ffe95c', 0.1, 1.55, 0.86, { glow: true }).tube(0.05, 0.05, 1, '#c3ccd6', 0, 0.86, 0.9, { rot: [0, 0, 1.57] }); },
  ruine: k => { k.box(2.1, 1.4, 1.6, '#aeb4bd', 0, -0.7, 0); k.soft(1.7, 0.5, 1.3, '#cfc8b8', 0, 0.25, 0, 0.1).box(1.2, 0.2, 0.9, '#8a63d2', 0.3, 0.6, 0.2, { rot: [0.2, 0.4, 0.35] }).box(0.2, 0.8, 0.2, '#efe9da', -0.7, 0.8, 0.4, { rot: [0.1, 0, 0.2] }).box(0.7, 0.4, 0.1, '#26394a', 0.2, 0.45, 0.7, { rot: [-0.8, 0.2, 0.3] }); },
  // La remorque : son plancher est à la hauteur du plateau, et son tracteur roule devant. Le bord proche du camion est du côté −x.
  trailerR: k => trailer(k, 1), trailerL: k => trailer(k, -1),
};
function trailer(k, m) {
  const w = DECK.w / 40, d = 13; k.box(w + 2.4, 0.3, d, '#7c2a22', m * 1.2, -0.17, 0).box(w + 2.44, 0.5, 0.3, '#ffd23f', m * 1.2, -0.35, d / 2).box(w + 1.6, 0.5, d - 0.6, '#2a2e36', m * 1.2, -0.7, 0); for (let i = 0; i < 9; i++) k.box(0.42, 0.52, 0.02, i % 2 ? K : '#ffd23f', m * 1.2 - 2.9 + i * 0.72, -0.35, d / 2 + 0.16, { rot: [0, 0, 0.35] });
  for (let i = 0; i < 12; i++) k.box(w + 2.2, 0.02, 0.06, '#54180f', m * 1.2, -0.01, -d / 2 + 0.6 + i * 1.07); for (const x of [-0.9, 3.4]) for (const z of [-4, -2.4, 2.6, 4.4]) wheel(k, m * x, -1.05, z, 0.62, 0.7);
  k.at(m * 1.2, 0, -d / 2 - 2.6, q => { q.soft(6.4, 3, 4, '#d0382c', 0, 0.35, 0, 0.35).soft(6, 1.1, 0.1, '#26394a', 0, 1.1, 2.0, 0.05).box(6.5, 0.4, 4.05, '#7c1f18', 0, -0.4, 0); for (const s of [-1, 1]) q.tube(0.26, 0.26, 3.2, '#c3ccd6', s * 2.7, 2.2, 1.6).ball(0.2, '#ff9a3c', s * 2.1, 2, 1.2, { glow: true }); q.soft(5, 0.9, 0.2, '#ffd23f', 0, 2.3, 1.5, 0.06); word(q, 'CONVOI EXCEPTIONNEL', 0, 2.3, 1.62, 0.28, K); });
}
export const TRIP_CAPS = { shot27: 60, shot28: 80, shot29: 80, shot30: 80, shot31: 80, bomb: 10, colis: 2, sou: 10, herse: 2, cabine: 3, ruine: 3, trailerL: 1, trailerR: 1 };

// Ce que ces combats posent sur le plateau et sur la route. Renvoie true si l'objet est l'un des leurs.
export function tripStage({ item, mark, beam, puff, light, chevron, U }) {
  const flat = (x, y, w, h, c, o, z = 0.04) => mark('square', x, y, 1, c, o, z)?.scale.set(w / 2 / U, 1, h / 2 / U);
  return ([id, kind, , , r, a, k, c], x, y, now) => {
    const X = x / U, Z = y / U, blink = 0.5 + 0.5 * Math.sin(now / 80);
    if (kind === THING.trap) {
      const up = c ? Math.sin(a * Math.PI) * 4 : a > 0 ? 5 * a * (2 - a) : 0, fast = Math.max(60, k * 3), hot = now % (fast * 2) < fast; item('bomb').at(X, up + 0.02, Z, c || a > 0 ? now / 130 : 0, id + (c ? now / 90 : 0), 0, 1); if (c) { puff(x, up + 0.4, y, 0.3, '#ffd9a0'); return true; }
      mark('disc', x, y, r, '#ff5a30', 0.1 + (hot ? 0.16 : 0), 0.03); mark('ring', x, y, r, '#ff5a30', 0.7, 0.035); mark('disc', x, y, 40, '#3fe08a', 0.5, 0.04); mark('dash', x, y, 44, '#eafff2', 1, 0.045, now / 700); mark('ring', x, y, 44 + (r - 44) * k / 100, '#ffffff', 0.8, 0.05); if (hot) puff(x + 4, 1.05 + up, y, 0.12, '#ffb03a'); return true;
    }
    if (kind === THING.coin) { item('sou').at(X, 0.75 + Math.sin(now / 260 + id) * 0.12, Z, 0, now / 380 + id, 0, 1); mark('disc', x, y, r, '#ffd23f', 0.35, 0.03); mark('ring', x, y, r + 5 * blink, '#fff6c0', 0.9, 0.04); return true; }
    if (kind === THING.spikes) { // les herses arrivent de l'avant ; la moitié du plateau à quitter est rouge, l'autre verte
      const s = c ? 1 : -1, sx = mid + s * half / 2, good = mid - s * half / 2, z = -500 + (TRUCK.y - 30 + 500) * (k / 100) ** 0.8, lean = a * -s; item('herse').at(sx / U, LOW + 0.05, z / U, 0, 0, 0, 1.15);
      flat(sx, BED.y + BED.h / 2, half, BED.h, '#ff2a20', 0.16 + 0.16 * blink); flat(good, BED.y + BED.h / 2, half, BED.h, '#1fd07a', 0.26); for (let i = 0; i < 4; i++) { const f = (now / 650 + i / 4) % 1; mark(chevron, sx - s * f * half, BED.y + 90 + i * 150, 38, '#d9ffe8', Math.sin(f * Math.PI), 0.05, -s * Math.PI / 2); }
      for (let i = 0; i < 2; i++) flat(mid - s * (half * (0.06 + 0.88 * Math.max(0, Math.min(1, lean))) * 0.5), bottom - 16, half * 0.88 * Math.max(0.04, Math.min(1, lean)), 12, lean > SPIKES.lean ? '#7dffb4' : '#ffd23f', 0.9, 0.06); return true;
    }
    if (kind === THING.cable) { // du crochet à la grue : le câble s'effile
      const y0 = bottom - 20, n = 7; for (let i = 0; i < n; i++) { const f = i / n, g = (i + 1) / n, sag = q => 0.5 + q * 2.2 - Math.sin(q * Math.PI) * 0.25 + Math.sin(now / 40 + q * 9) * 0.05; beam(mid + (x - mid) * f, sag(f), y0 + (y + 10 - y0) * f, mid + (x - mid) * g, sag(g), y0 + (y + 10 - y0) * g, 0.06 + 0.09 * k / 100, k < 35 ? '#ff7a50' : '#dfe6ee', '#ffffff'); }
      const at = bottom - 34; mark('disc', mid, at, r, '#3f9cff', 0.25, 0.05); mark('dash', mid, at, r, '#dcefff', 1, 0.055, now / 900); mark('thick', mid, y0 + 8, 20, '#ffc02e', 1, 0.07); if (k < 60) for (let j = 0; j < 5; j++) { const f = (now / 260 + j * 0.3) % 1; puff(mid + Math.cos(j * 3) * 30 * f, 0.6 + f, y0 + Math.sin(j * 3) * 20 * f, 0.09 * (1 - f), '#ffd23f'); } return true;
    }
    if (kind === THING.booth) { const X0 = laneX(c) / U, open = k > 0, hit = open && k < 45; item(open ? 'cabine' : 'ruine').at(X0 + (hit ? Math.sin(now / 30) * 0.05 : 0), LOW + 1.5, (y + 34) / U, 0, 0, hit ? 0.07 : 0, 1.15); if (open) { mark('disc', laneX(c), y + 40, 66, '#ff5a40', 0.2 + 0.2 * blink, 0.05); } else for (let j = 0; j < 4; j++) { const f = (now / 1300 + j / 4) % 1; puff(laneX(c) + Math.sin(j * 4) * 18, LOW + 0.6 + f * 2, y + 34, 0.4 * (1 - f) + 0.1, '#6b6872'); } return true; }
    if (kind === THING.trailer) {
      const s = c >= 10 ? 1 : -1, mode = c % 10, near = mid + s * (half + r), cx = near + s * DECK.w / 2; item(s > 0 ? 'trailerR' : 'trailerL').at(cx / U, 0, (DECK.y + DECK.h / 2) / U, 0, 0, 0, 1);
      if (mode === 1) { flat(mid + s * (half - CONVOY.band / 2), BED.y + BED.h / 2, CONVOY.band, BED.h, '#ff2a20', 0.2 + 0.4 * blink); for (let i = 0; i < 4; i++) { const f = (now / 420 + i / 4) % 1; mark(chevron, mid + s * (half - f * CONVOY.band), BED.y + 90 + i * 150, 40, '#ffe0d8', Math.sin(f * Math.PI), 0.05, -s * Math.PI / 2); } light(0, x, y, '#ff5a30', 50); }
      if (mode === 2 || mode === 3) { const tint = mode === 2 ? '#1fd07a' : '#ff2a20', w = mode === 2 ? s : -s; flat(cx, DECK.y + DECK.h / 2, DECK.w, DECK.h, tint, 0.25 + 0.2 * blink, 0.05); for (let i = 0; i < 3; i++) { const f = (now / 600 + i / 3) % 1; mark(chevron, mid + s * half + w * (f - 0.4) * 150, DECK.y + DECK.h / 2, 46, '#ffffff', Math.sin(f * Math.PI), 0.06, w * Math.PI / 2); } }
      return true;
    }
    return false;
  };
}
// Ce qui les distingue : fumée des pots, gyrophares, câble du convoi et braises du moteur.
export function tripMood({ puff, light, mark, U }) {
  return (n, x, y, state, size, r, now) => {
    if (n === 32 || n === 33) for (let j = 0; j < 5; j++) { const f = (now / 500 + j / 5) % 1; puff(x + Math.sin(j * 9) * 8, 0.5 + f * 0.9, y + r + f * 90, 0.12 + f * 0.24, n === 32 ? '#d8cbb8' : '#dfe6ee'); }
    if (n === 33 || n === 34) light(0, x, y, n === 34 ? '#ff9a2e' : now % 500 < 250 ? '#3f8cff' : '#ff4a3a', 34);
    if (n === 35) { light(0, x, y, '#ff4a3a', 26 + 10 * Math.sin(now / 160)); }
    if (n === 36) { light(0, x, y, '#ff7a2a', 36); for (let j = 0; j < 8; j++) { const f = (now / 700 + j / 8) % 1, s = j % 2 ? 1 : -1; puff(x + s * (r * 0.5 + (j % 4) * 5) , size * 2.3 + f * 1.6, y - 8 + f * 40, 0.14 + f * 0.34, f < 0.25 ? '#ffb060' : '#5b5964'); } }
    if (state === 1 || state === 13) mark('ring', x, y, r * (1.5 + 0.2 * Math.sin(now / 60)), '#ffffff', 0.8, 0.05);
  };
}
