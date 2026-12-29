// Les boss de la salle des serveurs : 19 à 23, et le Grand Virus (24). Des personnages et des machines inventés.
import { Kit } from './kit.js';
import { figure } from './people.js';
import { word } from './chiefs.js';

const rig = joints => ({ body: new Kit(), legL: new Kit(), legR: new Kit(), armL: new Kit(), armR: new Kit(), joints: { body: [0, 0, 0], ...joints } });
const held = (f, side, fn) => f[side].at(0, -0.47, 0, fn, [1.42, 0, 0]);
const K = '#1c222b', G = '#8d99a9';
const plug = (k, c = '#ffb52e') => { k.soft(0.2, 0.26, 0.16, c, 0, 0, 0, 0.04).box(0.22, 0.06, 0.18, '#ffffff', 0, -0.09, 0); for (const s of [-1, 1]) k.box(0.035, 0.13, 0.05, '#dfe6ee', s * 0.055, 0.19, 0); };
const badge = (b, y = 0.86) => { b.box(0.03, 0.34, 0.02, '#2c7be0', -0.08, y + 0.2, 0.265, { rot: [-0.05, 0, 0.35] }).box(0.03, 0.34, 0.02, '#2c7be0', 0.08, y + 0.2, 0.265, { rot: [-0.05, 0, -0.35] }).soft(0.2, 0.26, 0.03, '#ffffff', 0, y - 0.06, 0.29, 0.02).box(0.09, 0.09, 0.035, '#8fae78', 0, y - 0.02, 0.295).box(0.14, 0.025, 0.035, '#2c7be0', 0, y - 0.12, 0.295); };
const wire = (k, c, pts, r = 0.03) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], d = b.map((v, j) => v - a[j]), len = Math.hypot(...d); k.tube(r, r, len * 1.06, c, ...a.map((v, j) => (v + b[j]) / 2), { rot: [Math.atan2(Math.hypot(d[0], d[2]), d[1]) || 0, Math.atan2(d[0], d[2]), 0] }); } };

// 19. Le Stagiaire informatique : sweat à capuche, casque audio, badge tout neuf, et des câbles plein les bras.
function stagiaire() {
  const f = figure({ zombie: true, tie: false, torn: false, skin: '#a9cf7c', body: '#2f6fd0', pants: '#39435a', hair: '#7a3f1d' }), b = f.body;
  b.ball(0.3, '#2458ab', 0, 1.2, -0.2, { scale: [1.15, 0.6, 0.75] }).soft(0.42, 0.2, 0.06, '#2458ab', 0, 0.62, 0.26, 0.03); badge(b);
  for (const [i, c] of ['#ffb52e', '#e8485a', '#35c06a'].entries()) b.ring(0.37 + i * 0.012, 0.035, c, 0, 0.98 - i * 0.12, 0, { rot: [1.35 + i * 0.12, 0, 0.5 - i * 0.5] });
  b.soft(0.5, 0.52, 0.22, '#e8485a', 0, 0.92, -0.36, 0.07).soft(0.34, 0.2, 0.08, '#b8303f', 0, 0.8, -0.49, 0.03); // sac à dos
  f.head(h => {
    h.ring(0.46, 0.05, '#20262b', 0, 0.02, 0, { arc: Math.PI }); for (const s of [-1, 1]) h.tube(0.14, 0.14, 0.12, '#ffb52e', s * 0.46, -0.02, 0, { rot: [0, 0, 1.57] });
    for (const [x, z, t] of [[-0.18, 0.24, 0.5], [0.02, 0.28, 0.1], [0.2, 0.2, -0.4]]) h.cone(0.11, 0.3, '#7a3f1d', x, 0.42, z, { rot: [0.35, 0, t] });
    for (const s of [-1, 1]) h.box(0.17, 0.04, 0.05, '#54290f', s * 0.16, 0.2, 0.39, { rot: [0, 0, -s * 0.3] }); // l'air de ne pas avoir fait exprès
  });
  held(f, 'armR', k => { plug(k); wire(k, '#ffb52e', [[0, -0.12, 0], [0.05, -0.4, 0.05], [-0.1, -0.62, 0], [0.12, -0.8, -0.1]]); });
  held(f, 'armL', k => { k.at(0, 0.02, 0, q => plug(q, '#e8485a'), [0, 0, 0.5]).at(0.1, -0.02, 0.05, q => plug(q, '#35c06a'), [0, 0.4, -0.4]); wire(k, '#e8485a', [[0, -0.1, 0], [-0.08, -0.4, 0], [0.06, -0.66, 0.06]]); wire(k, '#35c06a', [[0.12, -0.14, 0.05], [0.16, -0.45, 0], [0.02, -0.75, 0]]); });
  return f;
}
// 20. Le Mot de passe : un cadenas géant, quatre molettes et un trou de serrure pour bouche.
function motdepasse() {
  const f = rig({ legL: [-0.26, 0.42, 0], legR: [0.26, 0.42, 0], armL: [-0.66, 1.05, 0], armR: [0.66, 1.05, 0] }), b = f.body, Y = '#f2b81f', D = '#b97f0c';
  for (const k of [f.legL, f.legR]) k.pill(0.12, 0.14, K, 0, -0.15, 0).soft(0.32, 0.16, 0.44, D, 0, -0.34, 0.06, 0.05);
  for (const [k, s] of [[f.armL, -1], [f.armR, 1]]) k.pill(0.11, 0.3, K, 0, -0.2, 0).ball(0.18, Y, 0, -0.5, 0).ball(0.1, D, s * 0.03, -0.05, 0);
  b.soft(1.24, 1.06, 0.66, Y, 0, 0.92, 0, 0.16).soft(1.3, 0.14, 0.72, D, 0, 0.5, 0, 0.05).soft(1.3, 0.14, 0.72, D, 0, 1.36, 0, 0.05);
  for (const s of [-1, 1]) { b.tube(0.1, 0.1, 0.36, '#cfd8e2', s * 0.36, 1.56, 0); for (const y of [0.5, 1.36]) b.ball(0.05, '#fff0b8', s * 0.54, y, 0.37); }
  b.ring(0.36, 0.1, '#cfd8e2', 0, 1.72, 0, { arc: Math.PI });
  for (const s of [-1, 1]) b.ball(0.17, '#2f3d26', s * 0.27, 1.14, 0.3).ball(0.13, '#ffffff', s * 0.27, 1.14, 0.35, { glow: true }).ball(0.055, '#c01f14', s * 0.25, 1.13, 0.46).box(0.34, 0.08, 0.09, K, s * 0.27, 1.29, 0.4, { rot: [0, 0, s * 0.35] });
  b.ball(0.1, K, 0, 1.02, 0.31).box(0.1, 0.18, 0.06, K, 0, 0.92, 0.325); // trou de serrure
  for (let i = 0; i < 4; i++) b.at(-0.33 + i * 0.22, 0.67, 0.33, k => { k.soft(0.2, 0.26, 0.1, '#f7fafc', 0, 0, 0, 0.03); word(k, '1234'[i], 0, 0, 0.055, 0.15, '#c01f14'); });
  for (let i = 0; i < 4; i++) b.cone(0.05, 0.1, '#efe9c9', -0.12 + i * 0.08, 0.83, 0.34, { rot: [0, 0, 0] });
  word(b, 'EXPIRÉ', 0, 0.95, -0.345, 0.2, '#7a2a10', { rot: [0, Math.PI, 0.12] });
  return f;
}
// 21. La Climatisation : une armoire blanche à deux ventilateurs, un tuyau dans chaque main.
function climatisation() {
  const f = rig({ legL: [-0.34, 0.3, 0], legR: [0.34, 0.3, 0], armL: [-0.66, 1.2, 0], armR: [0.66, 1.2, 0] }), b = f.body, W = '#eaf1f6', B = '#4d9fd8';
  for (const k of [f.legL, f.legR]) k.box(0.14, 0.12, 0.3, G, 0, -0.06, 0).tube(0.14, 0.14, 0.12, K, 0, -0.16, 0.1, { rot: [0, 0, 1.57] }).tube(0.14, 0.14, 0.12, K, 0, -0.16, -0.14, { rot: [0, 0, 1.57] });
  for (const [k, s] of [[f.armL, -1], [f.armR, 1]]) { for (let i = 0; i < 6; i++) k.tube(0.13, 0.13, 0.08, i % 2 ? '#aeb9c4' : '#d8e1e9', 0, -0.02 - i * 0.085, 0); k.tube(0.13, 0.22, 0.2, B, 0, -0.6, 0).tube(0.18, 0.18, 0.02, K, 0, -0.705, 0).ball(0.05, '#7fe0ff', s * 0.12, -0.52, 0.1, { glow: true }); }
  b.soft(1.16, 1.42, 0.68, W, 0, 1.04, 0, 0.08).soft(1.22, 0.13, 0.74, B, 0, 1.78, 0, 0.05).soft(1.22, 0.13, 0.74, B, 0, 0.36, 0, 0.05);
  b.at(0, 0.74, 0.35, k => { k.tube(0.3, 0.3, 0.05, K, 0, 0, 0, { rot: [1.57, 0, 0] }).ring(0.31, 0.035, B, 0, 0, 0.02); for (let i = 0; i < 5; i++) k.at(0, 0, 0.04, q => q.box(0.12, 0.24, 0.02, '#9fd8ff', 0, 0.14, 0, { rot: [0.4, 0, 0] }), [0, 0, i * 1.257]); k.ball(0.06, B, 0, 0, 0.05); for (const s of [-1, 0, 1]) k.box(0.6, 0.014, 0.014, '#dfe8f0', 0, s * 0.14, 0.09); });
  for (const s of [-1, 1]) b.ball(0.16, K, s * 0.27, 1.42, 0.29).ball(0.12, '#7fe0ff', s * 0.27, 1.42, 0.375, { glow: true }).ball(0.05, '#12324a', s * 0.26, 1.41, 0.48).box(0.34, 0.07, 0.08, B, s * 0.27, 1.58, 0.36, { rot: [0, 0, s * 0.3] });
  for (let i = 0; i < 3; i++) b.box(0.62, 0.035, 0.05, '#7f95a8', 0, 1.12 + i * 0.07, 0.35); for (let i = 0; i < 6; i++) b.cone(0.035, 0.12, '#d8f5ff', -0.28 + i * 0.11, 1.04, 0.38, { rot: [Math.PI, 0, 0], glow: true }); // bouche d'air et stalactites
  b.box(0.42, 0.2, 0.03, '#12324a', 0, 1.0, -0.35); word(b, '-18', 0, 1.0, -0.37, 0.13, '#7fe0ff', { rot: [0, Math.PI, 0], glow: true });
  for (const s of [-1, 1]) b.box(0.02, 0.9, 0.4, '#b9c8d4', s * 0.585, 1.0, 0); for (let i = 0; i < 7; i++) b.blob(0.12, 7, '#ffffff', -0.5 + i * 0.17, 1.86, Math.sin(i * 2) * 0.2, { scale: [1.1, 0.45, 1.2] });
  return f;
}
// 22. Le Technicien fantôme : bleu de travail translucide, pas de jambes, une clé plate et un vieux combiné.
function fantome() {
  const f = figure({ zombie: true, tie: false, torn: false, skin: '#cfe4ff', body: '#5f86c9', pants: '#5f86c9', hair: null }), b = f.body;
  f.legL = new Kit(); f.legR = new Kit(); for (const [k, s] of [[f.legL, -1], [f.legR, 1]]) k.cone(0.17, 0.5, '#6f97da', s * -0.05, -0.12, -0.05, { rot: [Math.PI - 0.25, 0, s * 0.12] });
  b.tube(0.3, 0.16, 0.34, '#5f86c9', 0, 0.5, 0).soft(0.4, 0.28, 0.06, '#e2edff', 0, 0.96, 0.25, 0.03).box(0.42, 0.06, 0.05, '#ffcf3a', 0, 0.78, 0.27); word(b, 'SAV', 0, 0.98, 0.29, 0.13, '#2a4a86');
  f.head(h => { h.dome(0.46, '#2a4a86', 0, 0.08, 0, 1.5).soft(0.5, 0.05, 0.3, '#1f3868', 0, 0.12, 0.42, 0.02).box(0.2, 0.12, 0.03, '#ffcf3a', 0, 0.27, 0.4); h.ring(0.47, 0.035, K, 0, 0.05, 0, { arc: Math.PI }).tube(0.13, 0.13, 0.12, K, -0.46, -0.02, 0, { rot: [0, 0, 1.57] }).tube(0.018, 0.018, 0.4, K, -0.34, -0.14, 0.22, { rot: [1.2, 0.6, 0] }); h.ball(0.12, '#24304a', 0, -0.2, 0.34, { scale: [1, 1.3, 0.5] }); });
  held(f, 'armR', k => { k.box(0.1, 0.62, 0.05, '#c3ccd8', 0, 0.12, 0); for (const y of [0.46, -0.2]) k.ring(0.12, 0.045, '#dfe7f0', 0, y, 0, { arc: 4.6, rot: [0, 0, y > 0 ? 2.3 : -0.8] }); });
  held(f, 'armL', k => { k.soft(0.13, 0.5, 0.12, '#e8485a', 0, 0.1, 0, 0.05).soft(0.17, 0.14, 0.2, '#e8485a', 0, 0.34, 0.06, 0.04).soft(0.17, 0.14, 0.2, '#e8485a', 0, -0.14, 0.06, 0.04); for (let i = 0; i < 9; i++) k.ring(0.05, 0.014, K, Math.sin(i) * 0.02, -0.24 - i * 0.05, 0, { rot: [1.57, 0, 0] }); });
  return f;
}
// 23. Le Serveur central : une pile de baies noires, coiffée d'un vieil écran. Devant, le disque ouvert ; tout autour, ses yeux rouges.
function central() {
  const f = rig({ legL: [-0.4, 0.2, 0], legR: [0.4, 0.2, 0], armL: [-0.64, 1.1, 0.1], armR: [0.64, 1.1, 0.1] }), b = f.body, D = '#262d38', E = '#343d4b';
  for (const k of [f.legL, f.legR]) k.box(0.01, 0.01, 0.01, D, 0, 0, 0);
  for (const [k, s] of [[f.armL, -1], [f.armR, 1]]) k.pill(0.08, 0.2, E, 0, -0.12, 0).at(0, -0.32, 0, q => q.soft(0.22, 0.22, 0.22, D, 0, 0, 0, 0.05).tube(0.05, 0.06, 0.26, G, 0, -0.18, 0).ball(0.05, '#ff3b30', 0, -0.31, 0, { glow: true }).box(0.03, 0.16, 0.1, '#ff3b30', s * 0.12, 0, 0, { glow: true }));
  b.soft(1.3, 0.2, 1.2, E, 0, 0.1, 0, 0.05).soft(1.04, 0.98, 0.94, D, 0, 0.68, 0, 0.05).soft(1.14, 0.1, 1.04, E, 0, 1.2, 0, 0.03);
  for (const s of [-1, 1]) for (const z of [-0.47, 0.47]) b.box(0.05, 0.9, 0.05, '#ff3b30', s * 0.52, 0.68, z, { glow: true }); // arêtes lumineuses
  for (const turn of [Math.PI / 2, Math.PI, -Math.PI / 2]) b.at(0, 0, 0, q => { const out = turn === Math.PI ? 0.475 : 0.525; for (let j = 0; j < 5; j++) q.at(0, 0.32 + j * 0.18, out, k => { k.box(0.74, 0.15, 0.03, '#141921').box(0.26, 0.05, 0.04, '#5d6a7c', 0.18, 0, 0.003); for (let u = 0; u < 4; u++) k.box(0.04, 0.04, 0.045, (u + j) % 3 ? '#35f08a' : '#ffb52e', -0.3 + u * 0.08, 0, 0.003, { glow: true }); }); }, [0, turn, 0]);
  b.at(0, 0.66, 0.47, k => k.soft(0.66, 0.66, 0.14, '#5d6a7c', 0, 0, 0, 0.04).tube(0.27, 0.27, 0.06, '#dfe7f0', 0, 0.01, 0.08, { rot: [1.57, 0, 0] }).tube(0.2, 0.2, 0.07, '#a9b6c4', 0, 0.01, 0.08, { rot: [1.57, 0, 0] }).tube(0.085, 0.085, 0.09, '#ff3b30', 0, 0.01, 0.08, { rot: [1.57, 0, 0], glow: true }).box(0.05, 0.28, 0.04, K, 0.15, -0.12, 0.13, { rot: [0, 0, 0.7] })); // le disque ouvert
  b.at(0, 1.5, 0.06, k => { // la tête : un vieil écran, et ses deux yeux rouges
    k.soft(0.86, 0.52, 0.46, '#c9c3b2', 0, 0, 0, 0.06).soft(0.6, 0.36, 0.3, '#a8a291', 0, 0, -0.3, 0.05).box(0.7, 0.38, 0.03, '#1a0d10', 0, 0, 0.23);
    for (const s of [-1, 1]) k.box(0.18, 0.1, 0.03, '#ff3b30', s * 0.18, 0.05, 0.245, { rot: [0, 0, s * 0.3], glow: true }); for (let i = 0; i < 7; i++) k.box(0.055, 0.05, 0.03, '#ff3b30', -0.21 + i * 0.07, i % 2 ? -0.1 : -0.13, 0.245, { glow: true });
    for (const s of [-1, 1]) k.tube(0.015, 0.02, 0.36, G, s * 0.2, 0.4, -0.05, { rot: [0, 0, -s * 0.4] }).ball(0.04, '#ff3b30', s * 0.27, 0.58, -0.05, { glow: true });
  }, [0.12, 0, 0.04]);
  for (const [i, c] of ['#2c7be0', '#ffb52e', '#e8485a', '#35c06a'].entries()) { const a = 1.9 + i * 0.85; wire(b, c, [[Math.sin(a) * 0.62, 1.18, Math.cos(a) * 0.62], [Math.sin(a) * 0.78, 0.8, Math.cos(a) * 0.78], [Math.sin(a + 0.2) * 0.74, 0.35, Math.cos(a + 0.2) * 0.74], [Math.sin(a) * 0.92, 0.04, Math.cos(a) * 0.92]], 0.04); }
  return f;
}
// 24. Le Grand Virus : une boule verte hérissée, un sourire de vendeur et un curseur de souris au poing.
function virus() {
  const f = rig({ legL: [-0.24, 0.4, 0], legR: [0.24, 0.4, 0], armL: [-0.6, 1.1, 0], armR: [0.6, 1.1, 0] }), b = f.body, V = '#58c92a', L = '#8dff4a', P = '#7a2fd0';
  for (const k of [f.legL, f.legR]) k.pill(0.09, 0.18, V, 0, -0.16, 0).soft(0.28, 0.14, 0.38, P, 0, -0.34, 0.06, 0.05);
  for (const k of [f.armL, f.armR]) k.pill(0.085, 0.3, V, 0, -0.18, 0).ball(0.15, L, 0, -0.46, 0);
  b.ball(0.62, V, 0, 1.05, 0, { scale: [1, 0.98, 0.94] });
  for (let i = 0; i < 22; i++) { const y = 1 - (i + 0.5) / 11, q = Math.sqrt(1 - y * y), a = i * 2.4, x = Math.cos(a) * q, z = Math.sin(a) * q; if (z > 0.45 && y > -0.75 && y < 0.7) continue; b.tube(0.045, 0.06, 0.2, V, x * 0.68, 1.05 + y * 0.67, z * 0.64, { rot: [Math.atan2(Math.hypot(x, z), y), Math.atan2(x, z), 0] }).ball(0.1, i % 3 ? L : P, x * 0.81, 1.05 + y * 0.8, z * 0.77, { glow: i % 3 > 0 }); }
  for (const s of [-1, 1]) b.ball(0.18, '#ffffff', s * 0.22, 1.2, 0.46, { glow: true }).ball(0.08, '#c01f14', s * 0.2, 1.18, 0.6).box(0.34, 0.08, 0.08, '#2c6b12', s * 0.23, 1.4, 0.52, { rot: [0, 0, s * 0.42] });
  b.at(0, 0.88, 0.53, k => { k.soft(0.62, 0.24, 0.08, '#2a0f1c', 0, 0, 0, 0.06); for (let i = 0; i < 6; i++) k.box(0.085, 0.09, 0.05, '#ffffff', -0.24 + i * 0.095, 0.05, 0.03).box(0.085, 0.07, 0.05, '#ffffff', -0.24 + i * 0.095, -0.06, 0.03); }, [0.18, 0, 0]);
  b.at(0, 1.66, 0, k => k.soft(0.72, 0.1, 0.5, P, 0, 0, 0, 0.03).soft(0.42, 0.24, 0.36, P, 0, 0.14, 0, 0.05).box(0.44, 0.07, 0.38, '#ffcf3a', 0, 0.08, 0), [0, 0, 0.16]); // petit chapeau de bonimenteur
  held(f, 'armR', k => { k.at(0.24, 0.3, 0.03, q => { q.box(0.12, 0.62, 0.08, '#ffffff', 0, -0.1, 0); q.cone(0.24, 0.42, '#ffffff', 0, 0.22, 0, { scale: [1, 1, 0.4] }); q.cone(0.3, 0.5, K, 0, 0.215, -0.01, { scale: [1, 1, 0.24] }); q.box(0.17, 0.66, 0.05, K, 0, -0.1, 0); }, [0, 0, -0.35]); });
  held(f, 'armL', k => { k.at(-0.05, 0.2, 0.05, q => { q.soft(0.36, 0.62, 0.06, K, 0, 0, 0, 0.04).box(0.31, 0.5, 0.07, '#ffcf3a', 0, 0.01, 0, { glow: true }); word(q, 'GAGNÉ', 0, 0.06, 0.05, 0.075, '#c01f14'); q.box(0.2, 0.08, 0.08, '#35c06a', 0, -0.12, 0, { glow: true }); }, [0, 0, 0.12]); });
  return f;
}
export const SERVER_CHIEFS = { 19: stagiaire, 20: motdepasse, 21: climatisation, 22: fantome, 23: central, 24: virus };
