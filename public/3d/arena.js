// Le Bureau hors du temps : l'arène du Maître du Temps, son cadran géant suspendu dans le vide, et le boss lui-même.
import * as T from 'three';
import { Kit } from './kit.js';
import { figure } from './people.js';
import { word } from './chiefs.js';
import { WORLD } from '../../src/shared.js';
import { U, MAKE, asKit, paint } from './decor.js';

const TAU = Math.PI * 2, GOLD = '#e2ab3c', DARK = '#8a5a1c', INK = '#1d1740', PAPER = '#fbf3dc';
export const DIAL = { x: WORLD.w / U / 2, z: WORLD.h / U / 2, r: 19 }; // en unités 3D
const ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

// Aiguille ouvragée : pivot à l'origine, pointe vers +y.
function needle(k, len, w, c, o) {
  const eye = len * 0.63, stem = eye - w * 1.3, tip = eye + w * 1.3;
  k.box(w, stem, w * 0.5, c, 0, stem / 2, 0, o).ring(w * 1.5, w * 0.42, c, 0, eye, 0, o).cone(w * 1.15, len - tip, c, 0, (len + tip) / 2, 0, { ...o, scale: [1, 1, 0.45] }).box(w * 0.8, len * 0.16, w * 0.5, c, 0, -len * 0.08, 0, o);
}
// Roue dentée couchée sur le sol.
function gear(k, r, n, c, h = 0.4) {
  k.ring(r * 0.82, r * 0.13, c, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], scale: [1, 1, h / r / 0.2] }).tube(r * 0.22, r * 0.22, h * 1.3, c);
  for (let i = 0; i < n; i++) k.at(0, 0, 0, q => q.box(r * 0.2, h, r * 3.2 / n, c, r * 0.99, 0, 0), [0, i / n * TAU, 0]);
  for (let i = 0; i < 5; i++) k.at(0, 0, 0, q => q.box(r * 0.62, h * 0.7, r * 0.13, c, r * 0.45, 0, 0), [0, i / 5 * TAU, 0]);
}
// Feuille d'heures violette ou ivoire : une ligne par jour, une case refusée en rouge. Haut de la feuille à l'origine.
function leaf(k, w, h, bg, line, i) {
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
  for (let i = -3; i <= 3; i++) if (i) b.at(0, 1.2, 0, k => k.at(0, 0, 0.36, q => q.soft(0.24, 0.5 - Math.abs(i) * 0.015, 0.05, i % 2 ? V : V2, 0, 0.2, 0, 0.03).box(0.24, 0.045, 0.06, GOLD, 0, 0.44 - Math.abs(i) * 0.008, 0), [0.42, 0, 0]), [0, Math.PI + i * 0.46, 0]);
  b.at(0, 1.2, 0, k => { k.at(0, 0, 0.36, q => q.soft(0.24, 0.52, 0.05, V2, 0, 0.2, 0, 0.03), [0.42, 0, 0]); }, [0, Math.PI, 0]);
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
// Éphéméride géante.
function calendar(k, day, n) {
  k.soft(2.4, 2.7, 0.24, PAPER, 0, 0, 0, 0.05).soft(2.44, 0.72, 0.28, '#d8302a', 0, 1.02, 0, 0.05); word(k, day, 0, 1, 0.15, 0.36, '#ffffff'); word(k, n, 0, -0.32, 0.13, 1.15, INK);
  for (const s of [-1, 1]) k.ring(0.16, 0.05, '#aeb6bc', s * 0.7, 1.42, 0, { rot: [0, Math.PI / 2, 0] }); k.box(0.6, 0.6, 0.2, '#e6d9b4', 0.95, -1.12, 0.1, { rot: [0.2, 0.2, 0.7] });
}

const face = () => paint(2048, 2048, g => {
  const c = 1024, R = 1024; g.translate(c, c);
  const base = g.createRadialGradient(0, 0, 100, 0, 0, R); base.addColorStop(0, '#3f9fa8'); base.addColorStop(0.72, '#22697f'); base.addColorStop(1, '#184a62'); g.fillStyle = base; g.fillRect(-c, -c, 2048, 2048);
  const ring = (r, w, s) => { g.strokeStyle = s; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r * R, 0, TAU); g.stroke(); };
  for (let i = 0; i < 180; i++) { g.save(); g.rotate(i * TAU / 180); g.fillStyle = i % 2 ? '#ffffff10' : '#04203022'; g.beginPath(); g.moveTo(0, 0); g.lineTo(18, -0.74 * R); g.lineTo(-18, -0.74 * R); g.fill(); g.restore(); } // guillochage
  ring(0.845, 0.17 * R, '#f0e4c4'); ring(0.76, 8, GOLD); ring(0.93, 8, GOLD); ring(0.965, 40, '#2b2262');
  for (let i = 0; i < 60; i++) { g.save(); g.rotate(i * TAU / 60); g.fillStyle = i % 5 ? '#cbb9f0' : '#ffcf5a'; g.fillRect(i % 5 ? -3 : -9, -0.982 * R, i % 5 ? 6 : 18, 34); g.restore(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#30245f'; g.font = '700 150px Georgia,"DejaVu Serif",serif';
  ROMAN.forEach((t, i) => { g.save(); g.rotate(i * TAU / 12); g.translate(0, -0.843 * R); if (i > 3 && i < 9) g.rotate(Math.PI); g.scale(0.86, 1); g.fillText(t, 0, 8); g.restore(); });
  ring(0.5, 5, '#e2ab3c99'); ring(0.485, 2, '#e2ab3c99');
  // Trois petits compteurs, comme sur un chronomètre.
  for (const [a, name, k, col] of [[0.5, 'RÉUNION', 0.7, '#3b82f6'], [0.5 + 1 / 3, 'PAUSE', 0.08, '#35c08a'], [0.5 + 2 / 3, 'HEURES SUP', 0.93, '#ff5a4a']]) {
    g.save(); g.translate(Math.sin(a * TAU) * 0.5 * R, -Math.cos(a * TAU) * 0.5 * R); g.fillStyle = '#2b2262'; g.strokeStyle = GOLD; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 172, 0, TAU); g.fill(); g.stroke();
    g.strokeStyle = '#ffffff22'; g.lineWidth = 20; g.beginPath(); g.arc(0, 0, 138, 0, TAU); g.stroke(); g.strokeStyle = col; g.beginPath(); g.arc(0, 0, 138, -TAU / 4, -TAU / 4 + k * TAU); g.stroke();
    g.fillStyle = '#ffffff'; g.font = '800 33px "Segoe UI",Inter,"DejaVu Sans",sans-serif'; g.fillText(name, 0, 58); g.strokeStyle = '#ffe2a0'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(k * TAU) * 100, -Math.cos(k * TAU) * 100); g.stroke(); g.beginPath(); g.arc(0, 0, 13, 0, TAU); g.fillStyle = GOLD; g.fill(); g.restore();
  }
});
// Le vide : un tourbillon de cadrans et d'heures qui s'enfonce.
const abyss = () => paint(2048, 2048, g => {
  g.translate(1024, 1024); const base = g.createRadialGradient(0, 0, 40, 0, 0, 1024); base.addColorStop(0, '#5a2f9e'); base.addColorStop(0.35, '#33206e'); base.addColorStop(0.75, '#1a1444'); base.addColorStop(1, '#0d0b26'); g.fillStyle = base; g.fillRect(-1024, -1024, 2048, 2048);
  let s = 11; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  g.lineCap = 'round'; for (let arm = 0; arm < 5; arm++) for (let i = 0; i < 150; i++) { const t = i / 150, r = 160 + t * 860, a = arm * TAU / 5 + t * 3.4, w = 30 + t * 90; g.fillStyle = arm % 2 ? `rgba(255,140,60,${0.035 * (1 - t * 0.5)})` : `rgba(150,90,255,${0.06 * (1 - t * 0.4)})`; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, w, 0, TAU); g.fill(); }
  for (let i = 0; i < 900; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * 1024; g.fillStyle = `rgba(255,${200 + rnd() * 55 | 0},${200 + rnd() * 55 | 0},${0.25 + rnd() * 0.75})`; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 0.6 + rnd() ** 4 * 3, 0, TAU); g.fill(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 60px Georgia,"DejaVu Serif",serif';
  for (let i = 0; i < 64; i++) { const t = i / 64, a = t * 5 * TAU / 1.6, r = 1000 - t * 700; g.save(); g.rotate(a); g.translate(0, -r); g.scale(1.1 - t * 0.7, 1.1 - t * 0.7); g.fillStyle = `rgba(255,207,120,${0.5 - t * 0.2})`; g.fillText(ROMAN[i % 12], 0, 0); g.restore(); }
});

// Renvoie le décor ; tick(secondes) fait tourner les rouages, les aiguilles et les objets en orbite.
export function buildArena() {
  const group = new T.Group(), hub = new T.Group(), R = DIAL.r, moving = []; group.add(hub); hub.position.set(DIAL.x, 0, DIAL.z);
  const piece = (fn, into = hub) => { const k = new Kit(), g = new T.Group(); fn(k); g.add(...asKit(k)); into.add(g); return g; };
  const floor = new T.Mesh(new T.RingGeometry(R * 0.2, R, 120, 1).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: face(), roughness: 0.42, metalness: 0.05 })); floor.receiveShadow = true; hub.add(floor);
  const glass = new T.Mesh(new T.CircleGeometry(R * 0.2, 64).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#a9d8ff', transparent: true, opacity: 0.16, roughness: 0.08, depthWrite: false })); glass.position.y = 0.01; hub.add(glass);
  const metal = new T.MeshStandardMaterial({ color: GOLD, roughness: 0.32, metalness: 0.55 }), solid = (geo, m, y = 0, flat) => { const q = new T.Mesh(geo, m); if (flat) q.rotation.x = Math.PI / 2; q.position.y = y; q.castShadow = q.receiveShadow = true; hub.add(q); return q; };
  solid(new T.TorusGeometry(R + 0.2, 0.42, 12, 140), metal, 0.05, true); solid(new T.TorusGeometry(R * 0.2, 0.16, 8, 80), metal, 0.02, true);
  solid(new T.CylinderGeometry(R + 0.2, R - 1.2, 1.9, 120, 1, true), new T.MeshStandardMaterial({ color: '#4a3a8c', roughness: 0.5 }), -1); solid(new T.TorusGeometry(R - 1.1, 0.3, 10, 120), metal, -1.95, true);
  // Mécanisme visible sous le verre, puis grands rouages accrochés sous le cadran.
  const floorUnder = new T.Mesh(new T.CircleGeometry(R * 0.21, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#241a56' })); floorUnder.position.y = -1.7; hub.add(floorUnder);
  for (const [x, z, r, n, c, y, v] of [[-1.1, 0.5, 2, 18, '#e2ab3c', -1.25, 0.3], [1.75, 0.95, 1.25, 11, '#c8703a', -1.25, -0.49], [0.9, -1.75, 1.7, 15, '#b9c3cc', -0.85, -0.36], [-1.7, -2.2, 0.95, 9, '#c8703a', -0.85, 0.6]]) { const g = piece(k => gear(k, r, n, c, 0.3)); g.position.set(x, y, z); moving.push(t => { g.rotation.y = t * v; }); }
  for (const [a, r, n, v] of [[0.5, 5, 26, 0.12], [1.5, 6.2, 30, -0.1], [2.45, 4.6, 22, 0.14], [3.6, 5.6, 26, -0.1], [5.4, 5.2, 24, 0.12]]) { const g = piece(k => gear(k, r, n, a > 2 && a < 4 ? '#8a5a1c' : '#b98028', 0.8)); g.position.set(Math.cos(a) * (R - 1.4), -2.9, Math.sin(a) * (R - 1.4)); moving.push(t => { g.rotation.y = t * v; }); }
  // Une borne lumineuse par heure, plus haute à midi, trois, six et neuf heures.
  piece(k => { for (let i = 0; i < 12; i++) { const a = i * TAU / 12, big = i % 3 === 0; k.at(Math.sin(a) * (R + 0.2), 0.3, -Math.cos(a) * (R + 0.2), q => { if (big) return hourglass(q, 1.25); q.tube(0.22, 0.34, 0.5, DARK, 0, 0.2, 0).tube(0.16, 0.16, 0.5, GOLD, 0, 0.65, 0).ball(0.3, '#ffcf6a', 0, 1.1, 0, { glow: true }).ring(0.33, 0.04, GOLD, 0, 1.1, 0); }); } });
  // Grandes aiguilles, au ras du sol.
  for (const [len, w, c, v, a, y] of [[R * 0.5, 0.42, '#ffcf5a', -0.012, 0.9, 0.12], [R * 0.72, 0.3, '#ffe2a0', -0.14, -0.85, 0.2]]) { const g = piece(k => k.at(0, 0, 0, q => needle(q, len, w, c), [-Math.PI / 2, 0, 0])); g.position.y = y; moving.push(t => { g.rotation.y = a + t * v; }); }
  piece(k => k.tube(0.75, 0.85, 0.36, GOLD, 0, 0.2, 0).tube(0.45, 0.45, 0.44, DARK, 0, 0.22, 0));
  // Bureaux, éphémérides et feuilles en orbite.
  const orbit = (fn, a, r, y, s, rot, v = 0.03) => { const g = piece(fn), i = a * 7; g.scale.setScalar(s); moving.push(t => { const b = a + t * v; g.position.set(Math.cos(b) * r, y + Math.sin(t * 0.8 + i) * 0.35, Math.sin(b) * r); g.rotation.set(rot[0] + Math.sin(t * 0.5 + i) * 0.08, rot[1] + t * v * 2, rot[2]); }); };
  for (const [i, [a, r, y, tilt]] of [[0.12, 27, -0.5, 0.25], [0.95, 25, -3, -0.3], [1.95, 25.5, -3.4, 0.3], [2.75, 26.5, -1, -0.25], [3.4, 27.5, 0.5, 0.3], [4.25, 25.5, 0.6, -0.2], [5.15, 26.5, 0, 0.28]].entries()) orbit(k => k.at(0, 0, 0, q => MAKE.desk(q, 4.5, 2)), a, r, y, 0.95, [tilt * 0.6, i * 0.35 - 0.8, tilt]);
  for (const [i, [a, r, y, day, n]] of [[0.52, 25.5, -2, 'LUNDI', '32'], [2.35, 26, -2.4, 'MARDI', '0'], [3.75, 25.5, 1, 'LUNDI', '1'], [4.72, 25.5, 1.4, 'MARDI', '41'], [5.65, 25.5, 0.6, 'LUNDI', '13']].entries()) orbit(k => calendar(k, day, n), a, r, y, 1.15, [-0.55, i % 2 ? 0.35 : -0.3, i % 2 ? 0.16 : -0.2], 0.03);
  for (const [a, r, y] of [[1.45, 24.5, -3], [3.05, 24, -1.6], [6.05, 24.3, -1]]) orbit(k => hourglass(k, 1.5), a, r, y, 1, [0.3, 0, 0.4], 0.03);
  for (let j = 0; j < 3; j++) { const g = piece(k => { for (let i = 0; i < 34; i++) { const a = i * TAU / 34 + j, r = 21.6 + (i * 7 + j * 5) % 11 * 0.95; k.at(Math.cos(a) * r, (i * 5 + j * 3) % 9 * 0.42 - 2, Math.sin(a) * r, q => leaf(q, 0.62, 0.8, i % 3 ? '#fffaf0' : '#d9c8ff', '#7a55cc', i), [i * 1.3, i * 2.1, i * 0.7]); } }); moving.push(t => { g.rotation.y = -t * (0.03 + j * 0.015); }); }
  const pit = new T.Mesh(new T.PlaneGeometry(210, 210).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: abyss(), toneMapped: false })); pit.position.y = -26; hub.add(pit); moving.push(t => { pit.rotation.y = t * 0.02; });
  const tick = t => { for (const m of moving) m(t); }; tick(0);
  return { group, tick };
}
