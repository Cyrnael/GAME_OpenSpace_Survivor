// Le Maître du Temps et ses accessoires : portail, sablier, cadran lumineux, aiguilles. Son décor est dans arena.js.
import { figure } from './people.js';

const TAU = Math.PI * 2;
export const GOLD = '#e2ab3c', DARK = '#8a5a1c', INK = '#1d1740', PAPER = '#fbf3dc';

// Aiguille ouvragée : pivot à l'origine, pointe vers +y.
export function needle(k, len, w, c, o) {
  const eye = len * 0.63, stem = eye - w * 1.3, tip = eye + w * 1.3;
  k.box(w, stem, w * 0.5, c, 0, stem / 2, 0, o).ring(w * 1.5, w * 0.42, c, 0, eye, 0, o).cone(w * 1.15, len - tip, c, 0, (len + tip) / 2, 0, { ...o, scale: [1, 1, 0.45] }).box(w * 0.8, len * 0.16, w * 0.5, c, 0, -len * 0.08, 0, o);
}
// Feuille d'heures violette ou ivoire : une ligne par jour, une case refusée en rouge. Haut de la feuille à l'origine.
export function leaf(k, w, h, bg, line, i) {
  k.box(w, h, 0.02, bg, 0, -h / 2, 0).box(w, h * 0.13, 0.028, line, 0, -h * 0.08, 0);
  for (let j = 0; j < 3; j++) k.box(w * (0.35 + (i * 3 + j * 5) % 4 * 0.1), h * 0.075, 0.028, (i + j) % 5 ? line : '#ff5a4a', -w * 0.12, -h * (0.3 + j * 0.21), 0);
}

// Le Maître du Temps : réveil sur le crâne, moustache en aiguilles, pointeuse en pendentif, cape de feuilles d'heures.
export function timeMaster() {
  const f = figure({ zombie: true, tie: false, torn: false, skin: '#a3bf8e', body: '#2b2a45', pants: '#1f1e33', hair: null }), b = f.body, V = '#6d3fc4', V2 = '#5630a6';
  // Costume : chemise, revers, cravate dorée, boutons.
  b.soft(0.22, 0.4, 0.05, '#ffffff', 0, 0.97, 0.235, 0.02).soft(0.09, 0.42, 0.05, GOLD, 0, 0.9, 0.27, 0.02).soft(0.12, 0.09, 0.07, GOLD, 0, 1.13, 0.27, 0.02);
  for (const s of [-1, 1]) b.box(0.1, 0.42, 0.04, '#3d3b63', s * 0.135, 0.96, 0.262, { rot: [0, s * 0.3, -s * 0.2] }).ball(0.026, GOLD, s * 0.1, 0.62, 0.265);
  b.tube(0.335, 0.345, 0.07, '#17162a', 0, 0.56, 0, { scale: [1, 1, 0.84] });
  // Cape : trois rangs de feuilles, ouverte devant.
  for (const [row, n, y, r, w, h, lean] of [[0, 13, 0.62, 0.52, 0.34, 0.56, 0.36], [1, 11, 0.95, 0.42, 0.31, 0.5, 0.3], [2, 9, 1.23, 0.32, 0.29, 0.46, 0.3]])
    for (let i = 0; i < n; i++) { const u = i / (n - 1) - 0.5, a = Math.PI + u * (row === 2 ? 4 : 4.1); b.at(0, y, 0, k => k.at(0, 0, r + (i % 2) * 0.025, q => leaf(q, w, h * (row ? 1 : 0.9 + (i * 7 % 5) * 0.06), (i + row) % 4 === 1 ? '#efe6ff' : i % 2 ? V : V2, (i + row) % 4 === 1 ? V : '#b99cf2', i + row), [-lean, 0, 0]), [0, a, 0]); }
  // Grand col dressé et chaîne de la pointeuse.
  for (let i = -3; i <= 3; i++) if (i) b.at(0, 1.2, 0, k => k.at(0, 0, 0.36, q => q.box(0.24, 0.5 - Math.abs(i) * 0.015, 0.05, i % 2 ? V : V2, 0, 0.2, 0).box(0.24, 0.045, 0.06, GOLD, 0, 0.44 - Math.abs(i) * 0.008, 0), [0.42, 0, 0]), [0, Math.PI + i * 0.46, 0]);
  b.at(0, 1.2, 0, k => { k.at(0, 0, 0.36, q => q.box(0.24, 0.52, 0.05, V2, 0, 0.2, 0), [0.42, 0, 0]); }, [0, Math.PI, 0]);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) b.ball(0.03, GOLD, s * (0.27 - i * 0.045), 1.13 - i * 0.075, 0.24 + i * 0.022);
  b.at(0, 0.73, 0.35, k => { // pointeuse
    k.soft(0.34, 0.34, 0.1, GOLD, 0, 0, 0, 0.04).tube(0.125, 0.125, 0.03, '#ffffff', 0, 0.03, 0.05, { rot: [Math.PI / 2, 0, 0] }).box(0.24, 0.028, 0.02, INK, 0, -0.128, 0.05).box(0.15, 0.12, 0.012, '#fff4d6', 0, -0.17, 0.065, { rot: [-0.2, 0, 0.08] }).box(0.1, 0.014, 0.018, '#d8302a', 0, -0.18, 0.072);
    for (const [l, a, c] of [[0.09, 0.9, INK], [0.065, -1.2, '#d8302a']]) k.at(0, 0.03, 0.07, q => q.box(0.018, l, 0.01, c, 0, l / 2, 0), [0, 0, a]);
  });
  f.head(h => {
    for (const s of [-1, 1]) { // timbres de réveil, tempes blanches, sourcils et moustache en aiguilles
      h.at(s * 0.22, 0.42, 0, k => k.tube(0.03, 0.03, 0.14, DARK, 0, -0.02, 0).dome(0.19, GOLD, 0, 0.04, 0, 1.6).ball(0.035, DARK, 0, 0.24, 0), [0, 0, -s * 0.45]);
      h.ball(0.15, '#e9e4f5', s * 0.37, 0.12, -0.06, { scale: [0.6, 1.1, 1.3] }).box(0.2, 0.055, 0.06, '#e9e4f5', s * 0.17, 0.165, 0.4, { rot: [0, 0, s * 0.42] });
      h.at(s * 0.02, -0.12, 0.44, k => { const l = s < 0 ? 0.16 : 0.24; k.box(0.05, l, 0.05, '#f4f0ff', 0, l / 2, 0).cone(0.085, 0.24, '#f4f0ff', 0, l + 0.11, 0, { scale: [1, 1, 0.5] }); }, [0, s * 0.35, -s * 1.22]);
    }
    h.ball(0.07, '#8fab7b', 0, -0.03, 0.45).ball(0.05, GOLD, 0, -0.12, 0.47).at(0, 0.44, 0, k => k.tube(0.022, 0.022, 0.24, DARK, 0, 0.06, 0).ball(0.065, DARK, 0, 0.2, 0));
    h.ball(0.2, '#8fab7b', 0, -0.33, 0.24, { scale: [0.75, 0.55, 0.7] }); // menton en galoche
  });
  const held = (side, fn) => f[side].at(0, -0.47, 0, fn, [1.42, 0, 0]);
  for (const k of [f.armL, f.armR]) k.tube(0.13, 0.17, 0.16, V, 0, -0.32, 0).tube(0.175, 0.175, 0.03, GOLD, 0, -0.4, 0);
  held('armR', k => { k.at(0.2, -0.6, 0.04, q => { needle(q, 1.95, 0.075, GOLD); q.ball(0.1, DARK, 0, -0.26, 0); }, [0, 0, -0.22]); }); // une aiguille d'horloge en guise de bâton
  held('armL', k => k.at(-0.3, -0.08, 0.2, q => dial(q, 0.46), [0, -0.35, 0]));
  return f;
}
// Cercle magique : un cadran lumineux. Sert aussi de cadre aux portails.
export function dial(k, r, c = '#ff9a2e', c2 = '#ffd98a') {
  const g = { glow: true }; k.ring(r, r * 0.045, c, 0, 0, 0, g).ring(r * 0.76, r * 0.022, c2, 0, 0, 0, g);
  for (let i = 0; i < 12; i++) k.at(0, 0, 0, q => q.box(r * (i % 3 ? 0.035 : 0.075), r * (i % 3 ? 0.1 : 0.17), 0.02, c2, 0, r * 0.88, 0, g), [0, 0, i * TAU / 12]);
  k.ring(r * 0.42, r * 0.02, c, 0, 0, 0, g); for (let i = 0; i < 9; i++) k.at(0, 0, 0, q => q.at(0, r * 0.59, 0, t => t.box(r * 0.03, r * 0.4, 0.015, c, 0, 0, 0, g), [0, 0, 0.6]), [0, 0, i * TAU / 9]); // rayons en turbine
  k.at(0, 0, 0.01, q => q.box(r * 0.05, r * 0.6, 0.02, '#ffffff', 0, r * 0.26, 0, g), [0, 0, -1]).at(0, 0, 0.01, q => q.box(r * 0.06, r * 0.4, 0.02, '#ffffff', 0, r * 0.16, 0, g), [0, 0, 1]);
}
// Portail dressé, posé au sol.
export function portal(k, c = '#ff9a2e') {
  k.at(0, 1.75, 0, q => {
    q.tube(1.5, 1.5, 0.02, '#2a0f52', 0, 0, -0.04, { rot: [Math.PI / 2, 0, 0], glow: true }); for (let i = 0; i < 15; i++) { const r = 1.34 * 0.86 ** i; q.ring(r, 0.012 + r * 0.045, ['#7d3fe0', '#4d22a0', '#ff9a4a'][i % 3], 0, 0, -0.03 + i * 0.002, { glow: true, arc: 3.6, rot: [0, 0, i * 0.85] }); } q.ball(0.16, '#ffe9b8', 0, 0, 0, { glow: true, scale: [1, 1, 0.2] });
    q.ring(1.6, 0.085, c, 0, 0, 0, { glow: true }).ring(1.42, 0.03, '#ffe2a0', 0, 0, 0, { glow: true });
    for (let i = 0; i < 12; i++) q.at(0, 0, 0, t => t.box(i % 3 ? 0.06 : 0.12, 0.2, 0.05, '#ffe2a0', 0, 1.78, 0, { glow: true }), [0, 0, i * TAU / 12]);
    for (let i = 0; i < 34; i++) { const a = i * 2.4, r = 1.72 + (i * 7 % 10) * 0.045; q.at(Math.cos(a) * r, Math.sin(a) * r, 0, t => t.box(0.2, 0.03, 0.03, i % 2 ? '#ffcf6a' : c, 0, 0, 0, { glow: true }), [0, 0, a + 1.2]); }
  });
}
export function hourglass(k, s = 1) {
  k.at(0, 0, 0, q => {
    for (const y of [0.08, 1.72]) q.tube(0.52, 0.52, 0.16, GOLD, 0, y, 0).tube(0.44, 0.44, 0.2, DARK, 0, y, 0);
    for (let i = 0; i < 3; i++) q.tube(0.045, 0.045, 1.6, GOLD, Math.cos(i * 2.094 + 0.5) * 0.44, 0.9, Math.sin(i * 2.094 + 0.5) * 0.44);
    q.tube(0.07, 0.36, 0.66, '#cfe8ff', 0, 0.5, 0).tube(0.36, 0.07, 0.66, '#cfe8ff', 0, 1.3, 0).tube(0.25, 0.4, 0.36, '#ffb53a', 0, 0.35, 0, { glow: true }).tube(0.31, 0.14, 0.28, '#ffb53a', 0, 1.18, 0, { glow: true });
  }, undefined, s);
}
// Ce qu'il lance : une aiguille d'horloge tournée vers +z.
export const dart = k => k.at(0, 0, -0.5, q => needle(q, 1.15, 0.085, GOLD, { glow: true }), [Math.PI / 2, 0, 0]);
