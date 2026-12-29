// La tournée de livraison : le Radar flasheur (25), le barrage, l'avis de contravention et le Klaxon de 38 tonnes.
import { Kit } from './kit.js';
import { word } from './chiefs.js';

// 25. Le Radar flasheur : une cabine de radar automatique montée sur remorque, un gros objectif pour œil, et la main leste.
export function radar() {
  const f = { body: new Kit(), legL: new Kit(), legR: new Kit(), armL: new Kit(), armR: new Kit(), joints: { body: [0, 0, 0], armL: [-0.6, 1.35, 0.05], armR: [0.6, 1.35, 0.05], legL: [-0.62, 0.28, 0], legR: [0.62, 0.28, 0] } }, b = f.body, G = '#8f99a5', D = '#555e6a', K = '#1c222b', S = '#93b86b';
  for (const k of [f.legL, f.legR]) { k.tube(0.28, 0.28, 0.2, K, 0, 0, 0, { rot: [0, 0, 1.57] }).tube(0.15, 0.15, 0.22, '#c3ccd6', 0, 0, 0, { rot: [0, 0, 1.57] }); for (let i = 0; i < 4; i++) k.box(0.23, 0.05, 0.05, D, 0, Math.cos(i * 1.571) * 0.09, Math.sin(i * 1.571) * 0.09); }
  b.soft(1.3, 0.16, 0.95, D, 0, 0.36, 0, 0.05).box(0.12, 0.1, 0.9, D, 0, 0.34, 0.75).tube(0.05, 0.05, 0.3, K, 0, 0.2, 1.1);
  b.soft(1.06, 1.62, 0.78, G, 0, 1.24, 0, 0.09).soft(1.16, 0.12, 0.88, D, 0, 2.08, 0, 0.04).soft(1.12, 0.1, 0.84, D, 0, 0.5, 0, 0.03);
  b.soft(0.84, 0.66, 0.1, K, 0, 1.62, 0.37, 0.05).tube(0.27, 0.3, 0.2, '#3a424e', 0, 1.64, 0.46, { rot: [1.57, 0, 0] }).ball(0.22, '#bfe6ff', 0, 1.64, 0.5, { scale: [1, 1, 0.5], glow: true }).ball(0.12, '#0c1a2c', 0, 1.64, 0.585, { scale: [1, 1, 0.5] }).ball(0.045, '#ff3b30', 0.02, 1.66, 0.645, { glow: true }).ball(0.05, '#ffffff', -0.09, 1.75, 0.58, { glow: true });
  for (const s of [-1, 1]) b.soft(0.5, 0.1, 0.16, '#39424e', s * 0.22, 1.98, 0.46, 0.03, { rot: [0, 0, s * 0.3] }); // sourcils froncés
  b.soft(0.72, 0.2, 0.08, '#fff6cf', 0, 1.2, 0.39, 0.03, { glow: true }); for (let i = 0; i < 6; i++) b.box(0.02, 0.2, 0.09, '#d9c98a', -0.3 + i * 0.12, 1.2, 0.395); // barre du flash
  b.soft(0.62, 0.2, 0.06, K, 0, 0.92, 0.385, 0.04); for (let i = 0; i < 6; i++) b.cone(0.045, 0.1, '#efe9c9', -0.22 + i * 0.088, i % 2 ? 0.87 : 0.96, 0.42, { rot: [i % 2 ? 0 : Math.PI, 0, 0] }); // sourire à avis de contravention
  b.box(0.36, 0.34, 0.03, '#ffffff', 0.05, 0.7, 0.47, { rot: [0.35, 0, 0.06] }).box(0.26, 0.03, 0.035, '#d8302a', 0.05, 0.76, 0.5, { rot: [0.35, 0, 0.06] }).box(0.26, 0.02, 0.035, '#8a929a', 0.05, 0.68, 0.475, { rot: [0.35, 0, 0.06] });
  for (const [i, c] of ['#ffd23f', '#1c222b', '#ffd23f', '#1c222b', '#ffd23f'].entries()) b.box(0.02, 0.3, 0.16, c, 0.535, 0.75, -0.3 + i * 0.15).box(0.02, 0.3, 0.16, c, -0.535, 0.75, -0.3 + i * 0.15);
  b.tube(0.05, 0.05, 0.36, D, 0, 2.3, -0.1).tube(0.4, 0.4, 0.07, '#d8302a', 0, 2.72, -0.1, { rot: [1.57, 0, 0] }).tube(0.31, 0.31, 0.08, '#ffffff', 0, 2.72, -0.1, { rot: [1.57, 0, 0] }); word(b, '90', 0, 2.72, -0.05, 0.3, '#14181b'); word(b, '90', 0, 2.72, -0.15, 0.3, '#14181b', { rot: [0, Math.PI, 0] });
  for (const s of [-1, 1]) b.tube(0.09, 0.1, 0.12, '#ff8a2a', s * 0.42, 2.18, 0, { glow: true });
  for (const [k, s] of [[f.armL, -1], [f.armR, 1]]) k.pill(0.1, 0.32, '#3b4a63', 0, -0.2, 0).ball(0.13, S, 0, -0.48, 0).box(0.2, 0.06, 0.2, '#ffffff', 0, -0.36, 0);
  f.armR.at(0, -0.55, 0, k => { k.box(0.34, 0.03, 0.44, '#ffe58a', 0, 0, 0.12).box(0.24, 0.035, 0.04, '#d8302a', 0, 0, 0).box(0.24, 0.035, 0.03, '#8a6a20', 0, 0, 0.12).box(0.18, 0.035, 0.03, '#8a6a20', 0, 0, 0.2); }, [1.42, 0, 0]);
  return f;
}
// Barrage posé en travers de la route, dessiné comme un zombie immobile.
export function barrage() {
  const b = new Kit(); for (const s of [-1, 0, 1]) b.soft(3.5, 1.1, 1, s ? '#c9c4b8' : '#bab5a8', s * 3.6, 0.55, 0, 0.1).box(3.5, 0.3, 1.02, '#e8792e', s * 3.6, 0.75, 0);
  for (const s of [-1, 1]) { b.box(0.2, 2.6, 0.2, '#4a515c', s * 4.6, 1.8, 0).ball(0.28, '#ffb03a', s * 4.6, 3.3, 0, { glow: true }); for (let i = 0; i < 4; i++) b.box(1.7, 0.14, 1.3, i % 2 ? '#c69a62' : '#b98a52', s * 2.4, 1.2 + i * 0.22, 0, { rot: [0, s * i * 0.08, 0] }); }
  for (let i = 0; i < 9; i++) b.box(1.05, 0.55, 0.14, i % 2 ? '#f4f1e6' : '#e0452f', (i - 4) * 1.05, 2.6, 0.1); b.at(0, 2.6, 0.22, q => { q.tube(0.75, 0.75, 0.1, '#e0452f', 0, 0, 0, { rot: [Math.PI / 2, 0, 0] }).box(1, 0.26, 0.08, '#ffffff', 0, 0, 0.05); });
  return { body: b };
}

export const ROUTE_PROPS = {
  shot21: k => { k.soft(0.5, 0.7, 0.05, '#fff3c4', 0, 0, 0, 0.02).box(0.5, 0.14, 0.06, '#d8302a', 0, 0.24, 0); for (let i = 0; i < 3; i++) k.box(0.36 - i * 0.08, 0.04, 0.06, '#8a6a20', -i * 0.04, 0.08 - i * 0.11, 0); word(k, '!', 0.13, -0.18, 0.035, 0.18, '#d8302a'); },
  // Une paire de trompes chromées, montée sur sa poire.
  relic6: k => { for (const [s, l] of [[-1, 0.8], [1, 0.62]]) k.at(s * 0.17, 0.62 - (s > 0 ? 0.02 : 0), -0.1, q => q.tube(0.05, 0.05, l, '#dfe6ee', 0, 0, l / 2 - 0.2, { rot: [1.57, 0, 0] }).tube(0.24, 0.06, 0.3, '#ffb03a', 0, 0, l - 0.08, { rot: [1.57, 0, 0] }).ring(0.23, 0.03, '#fff0c8', 0, 0, l + 0.06).tube(0.19, 0.19, 0.02, '#5a3410', 0, 0, l + 0.03, { rot: [1.57, 0, 0] })); k.soft(0.52, 0.3, 0.26, '#c4412c', 0, 0.6, -0.36, 0.06).box(0.36, 0.3, 0.2, '#3b424d', 0, 0.36, -0.3).soft(0.6, 0.12, 0.5, '#3b424d', 0, 0.16, -0.2, 0.04); },
};
export const ROUTE_CAPS = { shot21: 60, relic6: 8 };

// Le flash qui se prépare, vu de partout : l'objectif blanchit, un cercle se resserre.
export function glare({ mark, beam, light }, x, y, k, now) {
  const f = Math.min(1, k / 100); light(0, x, y, '#ffffff', 25 + 75 * f); mark('disc', x, y, 90 + 60 * f, '#ffffff', 0.25 + 0.5 * f, 0.05, 0, null, true); mark('ring', x, y, 700 * (1 - f) + 70, '#ffffff', 0.35 + 0.6 * f, 0.06); mark('ring', x, y, 1100 * (1 - f) + 70, '#cfe8ff', 0.3 + 0.4 * f, 0.06);
  for (let j = 0; j < 10; j++) { const a = j * 0.628 + now / 700, d = 60 + 190 * f; beam(x + Math.cos(a) * 24, 2.2, y + Math.sin(a) * 24, x + Math.cos(a) * d, 2.2 + Math.sin(j * 2) * 0.9, y + Math.sin(a) * d, 0.05 + 0.1 * f, '#dff0ff', '#ffffff'); }
}
