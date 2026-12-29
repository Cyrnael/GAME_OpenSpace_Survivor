// Les boss de l'entrepôt (7 à 11) et de la chambre froide (12 à 16). Des personnages et des machines inventés.
import { Kit } from './kit.js';
import { figure, helmet, vest } from './people.js';
import { SERVER_CHIEFS } from './chiefs-serveurs.js';
import { TOWER_CHIEFS } from './tour-props.js';
import { TRIP_CHIEFS } from './chiefs-livraison.js';
import { radar } from './chiefs-route.js';

const rig = joints => ({ body: new Kit(), legL: new Kit(), legR: new Kit(), armL: new Kit(), armR: new Kit(), joints: { body: [0, 0, 0], ...joints } });
// Le bras est tendu devant : dans ce repère, posé sur la main, le haut est vraiment le haut.
const held = (f, side, fn, x = 0, z = 0) => f[side].at(x, -0.47, z, fn, [1.42, 0, 0]);
// Petites lettres en relief, faites de pavés : 3 points de large, 5 de haut.
const FONT = { B: '35353', F: '71311', H: '55755', K: '55355', '%': '54215', '!': '22202', '?': '74202', '#': '57575', '*': '05250', 2: '74717', 5: '71747', 8: '75757', 9: '75747', G: '61556', A: '25755', C: '61116', D: '35553', E: '71317', É: '71317', I: '72227', L: '11117', M: '57755', N: '35555', O: '25552', P: '35311', Q: '25576', R: '35355', S: '61243', T: '72222', U: '55557', V: '55552', X: '55255', Z: '74217', 7: '74222', 0: '75557', 1: '23227', 3: '74647', 4: '55744', '-': '00700', ' ': '00000' };
export function word(k, text, x, y, z, h, color, o = {}) {
  const u = h / 5, w = (text.length * 4 - 1) * u;
  return k.at(x, y, z, q => [...text].forEach((c, i) => {
    const at = (a, b, row) => q.box((b - a) * u, u * 1.02, 0.02, color, -w / 2 + (i * 4 + (a + b) / 2) * u, h / 2 - (row + 0.5) * u, 0, { glow: o.glow });
    [...(FONT[c] ?? FONT[' '])].forEach((hex, row) => { const bits = parseInt(hex, 16); for (let a = 0; a < 3; a++) if (bits >> a & 1) { let b = a; while (b < 3 && bits >> b & 1) b++; at(a, b, row); a = b; } });
    if (c === 'É') q.box(u * 1.4, u * 0.8, 0.02, color, -w / 2 + (i * 4 + 1.9) * u, h / 2 + u * 0.8, 0, { rot: [0, 0, 0.5], glow: o.glow });
  }), o.rot ?? [0, 0, 0]);
}
export const bars = (k, x, y, z, w, h, rot = [0, 0, 0], glow) => k.at(x, y, z, q => { q.box(w * 1.16, h * 1.24, 0.02, '#ffffff'); let u = -w / 2; for (const [i, b] of [3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2].entries()) { const t = b * w / 26; q.box(t, h, 0.03, glow ?? '#0c0f11', u + t / 2, 0, 0); u += t + w * (i % 2 ? 0.02 : 0.028); } }, rot);
const parcel = (k, x, y, z, w, h, d, rot, c = '#b98549') => k.at(x, y, z, q => q.box(w, h, d, c).box(w * 0.16, h + 0.012, d + 0.012, '#e8cf9c').box(w * 0.3, h * 0.36, 0.02, '#ffffff', w * 0.27, 0, d / 2), rot);
const spikes = (k, pts, c = '#c9f1ff') => { for (const [x, y, z, l, r = 0.035] of pts) k.cone(r, l, c, x, y - l / 2, z, { rot: [Math.PI, 0, 0], glow: true }); };
const eyes = (h, y, z, dx, r, c = '#ffe03a') => { for (const s of [-1, 1]) h.ball(r * 1.4, '#22301d', s * dx, y, z).ball(r, c, s * dx, y, z + r * 0.8, { glow: true }).ball(r * 0.36, '#8a1c10', s * dx * 0.96, y, z + r * 1.65); };
const green = '#93b86b';

// 7. Le Cariste fou, assis dans son chariot élévateur, une palette sur les fourches.
function cariste() {
  const f = figure({ zombie: true, tie: false, skin: green, body: '#3a4a63', pants: '#2c3444', hair: null }), up = 0.52, back = -0.32, b = f.body, Y = '#ffc81f', K = '#23282e';
  f.legL = new Kit(); f.legR = new Kit();
  f.joints = { body: [0, up, back], armL: [-0.36, 1.05 + up, back], armR: [0.36, 1.05 + up, back], legL: [-0.6, 0.27, 0.55], legR: [0.6, 0.27, 0.55] };
  for (const [k, s] of [[f.legL, -1], [f.legR, 1]]) k.tube(0.29, 0.29, 0.22, K, 0, 0, 0, { rot: [0, 0, 1.57] }).tube(0.16, 0.16, 0.24, Y, 0, 0, 0, { rot: [0, 0, 1.57] }).box(0.25, 0.07, 0.24, '#c08f00', s * 0.01, 0, 0);
  vest(b, '#ff7a1c', '#fff0b0', false); f.head(h => { helmet(h, '#ffffff', '#cfd6dc', 0.3); h.soft(0.34, 0.12, 0.06, '#3a1a18', 0.02, -0.18, 0.35, 0.02); for (let i = 0; i < 4; i++) h.box(0.045, 0.055, 0.03, '#efe9c9', -0.09 + i * 0.075, -0.15 - i % 2 * 0.05, 0.385); });
  b.at(0, -up, -back, k => {
    k.soft(1.08, 0.5, 1.15, Y, 0, 0.42, -0.02, 0.09).soft(1.12, 0.72, 0.42, K, 0, 0.6, -0.72, 0.1).box(0.84, 0.14, 0.03, Y, 0, 0.62, -0.94); // caisse et contrepoids
    for (let i = 0; i < 4; i++) k.box(0.1, 0.16, 0.035, K, -0.36 + i * 0.24, 0.62, -0.945, { rot: [0, 0, 0.5] });
    for (const s of [-1, 1]) { k.tube(0.22, 0.22, 0.2, K, s * 0.5, 0.22, -0.62, { rot: [0, 0, 1.57] }).tube(0.12, 0.12, 0.22, '#aeb6bc', s * 0.5, 0.22, -0.62, { rot: [0, 0, 1.57] }); k.box(0.07, 1.75, 0.07, K, s * 0.5, 1.62, -0.66, { rot: [0.05, 0, 0] }).box(0.07, 2, 0.07, K, s * 0.5, 1.55, 0.42, { rot: [-0.1, 0, 0] }).box(0.07, 0.07, 1.1, K, s * 0.5, 2.5, -0.12); word(k, 'S13', s * 0.55, 0.44, 0, 0.2, K, { rot: [0, s * Math.PI / 2, 0] }); }
    for (let i = 0; i < 5; i++) k.box(1.05, 0.045, 0.07, K, 0, 2.52, -0.62 + i * 0.25);
    k.tube(0.1, 0.12, 0.13, '#ff7a1c', 0.28, 2.6, -0.5, { glow: true }).soft(0.7, 0.12, 0.5, '#20242c', 0, 0.98, back, 0.04); // gyrophare et siège
    k.tube(0.035, 0.035, 0.5, K, 0, 1.24, 0.3, { rot: [-0.5, 0, 0] }).ring(0.2, 0.035, K, 0, 1.45, 0.2, { rot: [1.05, 0, 0] }); // volant
    for (const s of [-1, 1]) k.box(0.1, 2.3, 0.12, '#59646e', s * 0.41, 1.3, 0.78).box(0.12, 0.06, 1.05, '#aeb6bc', s * 0.24, 0.46, 1.4).box(0.12, 0.6, 0.06, '#aeb6bc', s * 0.24, 0.75, 0.88).ball(0.09, '#fff6b0', s * 0.44, 0.76, 0.6, { glow: true });
    for (const y of [0.55, 1.25, 2.4]) k.box(0.92, 0.09, 0.1, '#59646e', 0, y, 0.78);
    for (let i = 0; i < 3; i++) k.box(0.95, 0.05, 0.2, '#c69a62', 0, 0.6, 1.1 + i * 0.32); for (const s of [-1, 0, 1]) k.box(0.1, 0.12, 0.85, '#a87c45', s * 0.4, 0.53, 1.42);
    parcel(k, -0.2, 0.86, 1.38, 0.48, 0.46, 0.55, [0, 0.12, 0]); parcel(k, 0.27, 0.8, 1.45, 0.38, 0.34, 0.45, [0, -0.2, 0], '#c99a5e'); parcel(k, 0.08, 1.2, 1.4, 0.4, 0.24, 0.4, [0, 0.5, 0.14], '#a8763d');
  });
  return f;
}
// 8. La Préparatrice de l'enfer : pile de colis sur un bras, douchette au poing et liste de commandes qui n'en finit pas.
function preparatrice() {
  const f = figure({ zombie: true, tie: false, torn: false, skin: '#a3c97c', body: '#7c2f86', pants: '#2f3548', hair: '#d8452c' }), b = f.body, K = '#23282e';
  vest(b, '#c6f135', '#ffffff', false); b.tube(0.35, 0.36, 0.09, K, 0, 0.57, 0, { scale: [1, 1, 0.84] }).box(0.13, 0.2, 0.1, '#e8872a', -0.3, 0.52, 0.12); word(b, '300', 0, 0.86, -0.32, 0.2, K, { rot: [0, Math.PI, 0] });
  f.head(h => {
    h.ball(0.2, '#d8452c', 0, 0.36, -0.3).at(0, 0.36, -0.42, q => { q.cone(0.2, 0.75, '#d8452c', 0, -0.32, -0.08, { rot: [Math.PI + 0.25, 0, 0] }).tube(0.12, 0.12, 0.08, '#c6f135', 0, 0.02, -0.04, { rot: [1.2, 0, 0] }); }).ball(0.2, '#d8452c', -0.24, 0.27, 0.22, { scale: [1.3, 0.6, 0.8] }).ball(0.18, '#d8452c', 0.22, 0.3, 0.22, { scale: [1.3, 0.5, 0.8] });
    h.ring(0.48, 0.05, K, 0, 0.03, 0, { arc: Math.PI }); for (const s of [-1, 1]) h.tube(0.15, 0.15, 0.12, '#c6f135', s * 0.47, -0.02, 0, { rot: [0, 0, 1.57] }).box(0.19, 0.045, 0.05, '#7a2415', s * 0.16, 0.17, 0.4, { rot: [0, 0, s * 0.42] });
    h.tube(0.018, 0.018, 0.42, K, 0.33, -0.14, 0.24, { rot: [1.2, -0.6, 0] }).ball(0.05, K, 0.18, -0.2, 0.43).soft(0.24, 0.07, 0.04, '#b0243a', 0.02, -0.17, 0.385, 0.02);
  });
  held(f, 'armR', k => { // douchette code-barres, rayon rouge
    k.soft(0.17, 0.34, 0.16, '#ffcf1f', 0, -0.05, 0, 0.05).soft(0.26, 0.24, 0.5, K, 0, 0.2, 0.12, 0.06).box(0.2, 0.13, 0.03, '#ff2a1a', 0, 0.2, 0.375, { glow: true }).box(0.27, 0.05, 0.4, '#ffcf1f', 0, 0.27, 0.1);
  });
  held(f, 'armL', k => { // colis en équilibre et liste interminable
    parcel(k, -0.12, 0.2, 0.08, 0.68, 0.38, 0.56, [0, 0.1, 0]); parcel(k, -0.08, 0.53, 0.06, 0.52, 0.28, 0.46, [0, -0.25, 0.04], '#e0556a'); parcel(k, -0.16, 0.81, 0.08, 0.44, 0.28, 0.4, [0, 0.3, -0.06], '#3f8fd8'); parcel(k, -0.1, 1.04, 0.06, 0.3, 0.2, 0.3, [0, -0.1, 0.12], '#4fb36a');
  });
  b.at(0.13, 0.66, 0.36, k => { for (let i = 0; i < 5; i++) k.at(Math.sin(i * 1.2) * 0.025, -0.06 - i * 0.105, 0.01 + Math.abs(Math.sin(i * 0.9)) * 0.05, q => { q.box(0.25, 0.115, 0.02, '#fffdf2'); for (const y of [0.025, -0.025]) q.box(0.12, 0.016, 0.026, '#59646e', -0.04, y, 0).box(0.03, 0.026, 0.026, i % 2 ? '#d8302a' : '#35a06a', 0.08, y, 0); }, [i % 2 ? 0.16 : -0.12, 0, 0]); });
  return f;
}
// 9. L'Inventaire : un géant fait de cartons, codes-barres rouges sur le ventre et les épaules.
function inventaire() {
  const f = rig({ legL: [-0.32, 0.5, 0], legR: [0.32, 0.5, 0], armL: [-0.72, 1.45, 0], armR: [0.72, 1.45, 0] }), b = f.body, A = '#b98549', B = '#c99a5e', C = '#a2733c';
  for (const [k, s] of [[f.legL, -1], [f.legR, 1]]) { parcel(k, 0, -0.12, 0, 0.4, 0.32, 0.4, [0, s * 0.1, 0], C); parcel(k, 0, -0.38, 0.07, 0.48, 0.22, 0.58, [0, -s * 0.08, 0], A); }
  for (const [k, s] of [[f.armL, -1], [f.armR, 1]]) { parcel(k, 0, -0.02, 0, 0.42, 0.4, 0.42, [0.1, 0, s * 0.15], A); parcel(k, s * 0.02, -0.38, 0, 0.34, 0.34, 0.34, [0, 0.2, -s * 0.1], B); parcel(k, 0, -0.78, 0, 0.5, 0.46, 0.5, [0, -0.1, 0], C); for (const u of [-1, 0, 1]) k.box(0.1, 0.24, 0.14, B, u * 0.16, -1.08, 0.12, { rot: [0.2, 0, u * 0.12] }); }
  parcel(b, 0, 0.75, 0, 1.05, 0.56, 0.8, [0, 0.05, 0], C); parcel(b, -0.24, 1.26, 0, 0.66, 0.5, 0.78, [0, -0.06, 0.03], A); parcel(b, 0.38, 1.24, 0.02, 0.56, 0.46, 0.72, [0, 0.1, -0.03], B); parcel(b, 0, 1.6, -0.12, 0.8, 0.24, 0.6, [0, 0.15, 0], C);
  bars(b, 0.02, 0.78, 0.43, 0.6, 0.32, [0, 0.05, 0], '#d8302a'); bars(b, -0.28, 1.3, 0.42, 0.34, 0.24, [0, -0.06, 0.08]); bars(b, 0.1, 1.0, -0.43, 0.6, 0.4, [0, Math.PI, 0], '#d8302a');
  for (const y of [0.99, 1.02]) b.box(1.1, 0.02, 0.86, '#2f6fd0', 0, y, 0); // feuillard bleu
  b.at(0, 1.98, 0.08, h => { // tête : un carton ouvert, deux yeux dans le noir, des rabats en guise de cheveux
    h.box(0.86, 0.66, 0.74, B).box(0.62, 0.2, 0.02, '#1b140d', 0, 0.1, 0.375).box(0.5, 0.13, 0.02, '#1b140d', 0, -0.17, 0.375); eyes(h, 0.1, 0.36, 0.17, 0.078);
    for (let i = 0; i < 5; i++) h.cone(0.05, 0.11, '#efe0bd', -0.2 + i * 0.1, -0.13, 0.39, { rot: [Math.PI, 0, 0] });
    for (const s of [-1, 1]) h.box(0.36, 0.03, 0.72, A, s * 0.56, 0.45, 0, { rot: [0, 0, s * 0.65] }).box(0.84, 0.03, 0.3, C, 0, 0.44, s * 0.46, { rot: [-s * 0.7, 0, 0] }); h.box(0.26, 0.05, 0.03, C, -0.17, 0.25, 0.38, { rot: [0, 0, -0.35] }).box(0.26, 0.05, 0.03, C, 0.17, 0.25, 0.38, { rot: [0, 0, 0.35] });
    for (let i = 0; i < 9; i++) h.ball(0.09, i % 2 ? '#ffffff' : '#f3e2c0', Math.cos(i * 2.4) * 0.26, 0.36 + i % 3 * 0.05, Math.sin(i * 2.4) * 0.22); // chips de calage
  }, [0.04, -0.06, 0.09]);
  return f;
}
// 10. La Sécurité : vigile colossal, casquette, lampe torche et talkie-walkie.
function securite() {
  const f = figure({ zombie: true, tie: false, torn: false, skin: '#8fae78', body: '#1d2230', pants: '#14171f', hair: null }), b = f.body, K = '#14171f', Y = '#ffd21f';
  b.ball(0.46, '#1d2230', 0, 0.98, 0, { scale: [1.12, 0.85, 0.84] }).ball(0.4, '#1d2230', 0, 0.68, 0.05, { scale: [1.05, 0.72, 0.95] }).tube(0.42, 0.42, 0.1, '#3a2a1c', 0, 0.55, 0.02, { scale: [1, 1, 0.9] }).box(0.16, 0.12, 0.04, '#e0b13a', 0, 0.55, 0.4);
  b.soft(0.74, 0.17, 0.05, Y, 0, 0.93, 0.375, 0.02); word(b, 'SÉCURITÉ', 0, 0.915, 0.405, 0.095, K); b.soft(0.72, 0.24, 0.05, Y, 0, 0.98, -0.37, 0.02); word(b, 'SÉCURITÉ', 0, 0.97, -0.4, 0.1, K, { rot: [0, Math.PI, 0] });
  b.box(0.13, 0.17, 0.02, '#ffffff', 0.26, 0.74, 0.4, { rot: [-0.1, 0.35, 0] }).box(0.07, 0.07, 0.03, '#8fae78', 0.26, 0.76, 0.405, { rot: [-0.1, 0.35, 0] }).box(0.1, 0.025, 0.03, '#d8302a', 0.26, 0.69, 0.4, { rot: [-0.1, 0.35, 0] });
  for (const s of [-1, 1]) b.soft(0.24, 0.07, 0.24, Y, s * 0.36, 1.19, 0, 0.03, { rot: [0, 0, -s * 0.25] }).tube(0.05, 0.05, 0.3, '#59646e', s * 0.4, 0.42, 0.05);
  for (const [k, s] of [[f.armL, -1], [f.armR, 1]]) { k.pill(0.145, 0.3, '#1d2230', 0, -0.18, 0).ball(0.155, '#8fae78', 0, -0.45, 0).tube(0.16, 0.16, 0.1, Y, 0, -0.14, 0); }
  f.head(h => {
    h.soft(0.52, 0.2, 0.24, '#7f9d69', 0, -0.28, 0.13, 0.08).tube(0.5, 0.42, 0.2, '#1d2230', 0, 0.34, -0.02).tube(0.44, 0.44, 0.11, K, 0, 0.21, 0).soft(0.62, 0.045, 0.32, K, 0, 0.17, 0.38, 0.02, { rot: [0.22, 0, 0] }); // mâchoire et casquette
    h.at(0, 0.33, 0.42, q => { q.soft(0.17, 0.17, 0.04, '#e0b13a', 0, 0, 0, 0.04).ball(0.035, '#ff4a30', 0, 0, 0.03, { glow: true }); }); h.box(0.72, 0.03, 0.02, Y, 0, 0.215, 0.44).soft(0.26, 0.07, 0.05, '#2a2420', 0, -0.1, 0.41, 0.02);
    for (const s of [-1, 1]) h.box(0.2, 0.05, 0.06, '#2a2420', s * 0.16, 0.13, 0.41, { rot: [0, 0, s * 0.3] });
  });
  held(f, 'armR', k => k.tube(0.095, 0.095, 0.62, K, 0, 0, 0.16, { rot: [1.57, 0, 0] }).tube(0.19, 0.11, 0.24, '#3a4250', 0, 0, 0.55, { rot: [1.57, 0, 0] }).tube(0.165, 0.165, 0.03, '#fff3b0', 0, 0, 0.675, { rot: [1.57, 0, 0], glow: true }).box(0.05, 0.03, 0.1, '#ff3b2a', 0, 0.1, 0.15, { glow: true }));
  held(f, 'armL', k => { k.soft(0.24, 0.5, 0.18, K, 0, 0.13, 0, 0.05).tube(0.03, 0.04, 0.42, K, -0.07, 0.55, 0).box(0.17, 0.11, 0.02, '#7fe06a', 0, 0.27, 0.095, { glow: true }); for (let i = 0; i < 4; i++) k.box(0.16, 0.018, 0.02, '#8a939c', 0, 0.15 - i * 0.04, 0.095); k.box(0.05, 0.12, 0.05, Y, 0.14, 0.12, 0); });
  return f;
}
// 11. Le Quai numéro 13 : camion vivant, calandre pleine de dents, bras de zombie et remorque numérotée.
function quai() {
  const f = rig({ legL: [-0.78, 0.33, 0.62], legR: [0.78, 0.33, 0.62], armL: [-0.86, 1.05, 0.45], armR: [0.86, 1.05, 0.45] }), b = f.body, R = '#a92f2a', K = '#1c2026', S = '#c9d2d8';
  const wheel = (k, x, y, z) => k.tube(0.33, 0.33, 0.26, K, x, y, z, { rot: [0, 0, 1.57] }).tube(0.17, 0.17, 0.28, '#8f99a1', x, y, z, { rot: [0, 0, 1.57] }).box(0.29, 0.07, 0.26, '#59646e', x, y, z);
  wheel(f.legL, 0, 0, 0); wheel(f.legR, 0, 0, 0); for (const z of [-1.45, -2.15]) for (const s of [-1, 1]) wheel(b, s * 0.76, 0.33, z);
  for (const [k, s] of [[f.armL, -1], [f.armR, 1]]) { k.pill(0.16, 0.5, '#7fa35a', 0, -0.32, 0).tube(0.2, 0.18, 0.2, R, 0, -0.05, 0).ball(0.22, '#93b86b', 0, -0.76, 0); for (const u of [-1, 0, 1]) k.pill(0.055, 0.17, '#93b86b', u * 0.12, -0.98, 0.05, { rot: [-0.25, 0, u * 0.15] }).cone(0.04, 0.1, '#f0e8d0', u * 0.14, -1.13, 0.09, { rot: [Math.PI, 0, 0] }); k.ball(0.09, '#5c7a3d', s * 0.12, -0.35, 0.06); }
  // Remorque frappée du 13, plus haute que la cabine
  b.soft(1.62, 1.75, 2.3, '#e4e8ea', 0, 1.5, -1.35, 0.07).box(1.66, 0.16, 2.32, R, 0, 0.78, -1.35).box(1.1, 0.2, 2.7, K, 0, 0.5, -1.1);
  for (const s of [-1, 1]) { word(b, '13', s * 0.83, 1.6, -1.3, 0.8, R, { rot: [0, s * Math.PI / 2, 0] }); b.ball(0.2, '#7fa35a', s * 0.8, 1.15, -2.05, { scale: [0.2, 1.3, 1] }).ball(0.14, '#7fa35a', s * 0.8, 2.12, -0.6, { scale: [0.2, 1, 1.5] }); }
  b.box(1.4, 1.5, 0.03, K, 0, 1.5, -2.51).at(-0.42, 1.5, -2.6, q => q.box(0.72, 1.5, 0.05, '#cfd8de'), [0, 0.6, 0]).at(0.42, 1.5, -2.6, q => q.box(0.72, 1.5, 0.05, '#cfd8de'), [0, -0.6, 0]);
  // Cabine : pare-brise fêlé, paupières lourdes sur les phares, gueule en calandre
  b.soft(1.6, 1.7, 1.15, R, 0, 1.27, 0.42, 0.14).box(1.34, 0.5, 0.05, '#22384a', 0, 1.72, 0.99).box(0.5, 0.42, 0.055, '#7fb7d0', -0.36, 1.73, 0.99, { rot: [0, 0, 0] });
  for (const [x, y, l, r] of [[0.3, 1.75, 0.3, 0.6], [0.42, 1.66, 0.22, -0.7], [0.2, 1.63, 0.2, 1.3]]) b.box(l, 0.016, 0.06, '#e6f4fa', x, y, 0.99, { rot: [0, 0, r] });
  for (const s of [-1, 1]) {
    b.ball(0.23, '#2f3d26', s * 0.5, 1.24, 0.93, { scale: [1, 1, 0.6] }).ball(0.175, '#ffe03a', s * 0.5, 1.24, 1.01, { glow: true, scale: [1, 1, 0.6] }).ball(0.065, '#8a1c10', s * 0.47, 1.23, 1.11).soft(0.48, 0.13, 0.2, '#7d1f1c', s * 0.5, 1.41, 1.02, 0.04, { rot: [0.2, 0, s * 0.32] });
    b.box(0.06, 0.4, 0.24, K, s * 0.95, 1.72, 0.78).box(0.2, 0.05, 0.05, K, s * 0.86, 1.86, 0.78).tube(0.07, 0.07, 1.1, S, s * 0.74, 2.05, -0.12).tube(0.09, 0.07, 0.12, K, s * 0.74, 2.62, -0.12);
  }
  b.soft(1.26, 0.6, 0.18, '#3a100e', 0, 0.74, 0.97, 0.06); for (let i = 0; i < 7; i++) b.cone(0.085, 0.24, '#f4ecd2', -0.51 + i * 0.17, 0.92, 1.07, { rot: [Math.PI, 0, 0] }).cone(0.08, 0.2, '#f4ecd2', -0.48 + i * 0.16, 0.56, 1.07);
  b.soft(0.5, 0.07, 0.42, '#d8606a', 0.08, 0.68, 1.12, 0.03, { rot: [0.35, 0, 0] }).soft(1.7, 0.2, 0.2, S, 0, 0.36, 1.03, 0.06);
  b.at(0, 2.3, 0.62, q => { q.soft(0.98, 0.42, 0.16, K, 0, 0, 0, 0.05).box(0.88, 0.32, 0.03, Y13, 0, 0, 0.08); word(q, 'QUAI 13', 0, 0, 0.105, 0.145, K); }, [-0.08, 0, -0.06]); // enseigne du quai
  for (const s of [-1, 0, 1]) b.ball(0.05, '#ff8a1f', s * 0.55, 2.13, 0.9, { glow: true });
  return f;
}
const Y13 = '#ffd21f';
// Poisson congelé : tête vers +x.
export function fish(k, s = 1, c = '#7fc3e0') {
  return k.at(0, 0, 0, q => { q.ball(0.3, c, 0, 0, 0, { scale: [1.6, 0.72, 0.5] }).ball(0.24, '#dff4fb', 0.02, -0.06, 0, { scale: [1.7, 0.6, 0.54] }).cone(0.2, 0.34, c, -0.56, 0, 0, { rot: [0, 0, -1.57], scale: [1, 1, 0.35] }).cone(0.12, 0.22, '#5aa2c4', 0, 0.25, 0, { scale: [1.3, 1, 0.3] }); for (const u of [-1, 1]) q.ball(0.06, '#ffffff', 0.32, 0.05, u * 0.12).ball(0.03, '#14181b', 0.33, 0.05, u * 0.165); q.box(0.1, 0.02, 0.16, '#2f5a70', 0.44, -0.06, 0); for (const [x, y, z] of [[-0.15, 0.2, 0.05], [0.15, 0.21, -0.04], [-0.35, 0.09, 0.06]]) q.ball(0.075, '#ffffff', x, y, z, { scale: [1.4, 0.5, 1] }); }, [0, 0, 0], s);
}
// 12. Le Surgelé en chef : toque givrée, moustache de glace, un gros poisson congelé dans chaque main.
function cuisinier() {
  const f = figure({ zombie: true, tie: false, torn: false, skin: '#9bcfc4', body: '#f4f7f8', pants: '#3f5872', hair: null }), b = f.body;
  b.ball(0.42, '#f4f7f8', 0, 0.76, 0.05, { scale: [1.05, 0.86, 0.92] }).soft(0.6, 0.46, 0.05, '#cfe6f2', 0, 0.6, 0.42, 0.03, { rot: [0.08, 0, 0] }).box(0.72, 0.05, 0.05, '#4d8fc0', 0, 0.82, 0.41); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.ball(0.035, '#2f4458', s * 0.13, 1.12 - i * 0.11, 0.3 + i * 0.045);
  b.tube(0.27, 0.31, 0.12, '#d8453a', 0, 1.19, 0, { scale: [1, 1, 0.9] }).cone(0.12, 0.22, '#d8453a', 0.05, 1.07, 0.3, { rot: [Math.PI, 0, 0], scale: [1, 1, 0.4] });
  b.box(0.34, 0.035, 0.03, '#d8302a', 0.02, 0.62, 0.46); spikes(b, [[-0.22, 0.4, 0.42, 0.15], [-0.08, 0.38, 0.44, 0.2], [0.1, 0.38, 0.44, 0.13], [0.23, 0.4, 0.42, 0.18]]);
  f.head(h => {
    h.tube(0.4, 0.43, 0.3, '#ffffff', 0, 0.38, -0.02); for (let i = 0; i < 6; i++) h.ball(0.22, i % 2 ? '#ffffff' : '#eaf4f9', Math.cos(i * 1.047) * 0.26, 0.66, Math.sin(i * 1.047) * 0.26 - 0.02); h.ball(0.28, '#ffffff', 0, 0.76, -0.02).tube(0.44, 0.44, 0.06, '#8fd0ee', 0, 0.25, -0.02);
    for (const s of [-1, 1]) h.cone(0.07, 0.34, '#c9f1ff', s * 0.17, -0.1, 0.42, { rot: [0, 0, s * -1.95], glow: true }).box(0.19, 0.05, 0.06, '#e8f8ff', s * 0.16, 0.16, 0.4, { rot: [0, 0, s * 0.35] });
    h.ball(0.1, '#e88a7a', 0, -0.03, 0.43); spikes(h, [[-0.06, -0.24, 0.36, 0.14], [0.06, -0.24, 0.36, 0.2]]);
  });
  held(f, 'armR', k => k.at(0.2, 0.2, 0.1, q => fish(q, 1.05), [0, 0.35, 0.95]));
  held(f, 'armL', k => k.at(-0.2, 0.16, 0.08, q => fish(q, 0.85, '#e58b72'), [0, Math.PI - 0.35, -0.95]));
  b.at(0, 0.86, -0.46, k => { k.soft(0.74, 0.62, 0.36, '#d5ecf7', 0, 0, 0, 0.06).box(0.76, 0.12, 0.37, '#4d8fc0', 0, 0.12, 0); for (const [x, r] of [[-0.2, 0.3], [0.05, -0.1], [0.25, 0.25]]) k.at(x, 0.42, 0, q => fish(q, 0.62, x > 0 ? '#e58b72' : '#7fc3e0'), [0, 0, 1.57 + r]); }); // glacière pleine sur le dos
  return f;
}
// 13. Le Général Moins-Quarante : manteau d'officier couvert de givre, thermomètre géant en guise de bâton.
export function thermometer(k, level = 0.12, len = 1.5) {
  k.pill(0.13, len, '#ffffff', 0, 0, 0).pill(0.085, len - 0.12, '#dff2fb', 0, 0.02, 0.06).tube(0.05, 0.05, len * level + 0.12, '#2f8fe8', 0, -len / 2 + len * level / 2, 0.115, { glow: true }).ball(0.21, '#1f6fd6', 0, -len / 2 - 0.1, 0.02, { glow: true });
  for (let i = 0; i < 9; i++) k.box(i % 2 ? 0.06 : 0.1, 0.018, 0.02, i > 5 ? '#d8302a' : '#22384a', 0.09, -len / 2 + 0.25 + i * (len - 0.3) / 9, 0.135);
}
function general() {
  const f = figure({ zombie: true, tie: false, torn: false, skin: '#8fbccc', body: '#4b6a86', pants: '#33485e', hair: '#e8f4fa' }), b = f.body, G = '#f0c53a', F = '#f4fbff';
  b.tube(0.4, 0.56, 0.72, '#4b6a86', 0, 0.62, 0, { scale: [1, 1, 0.84] }).ball(0.4, '#4b6a86', 0, 1, 0, { scale: [1.06, 0.62, 0.86] }).tube(0.44, 0.47, 0.1, '#2a3a4a', 0, 0.74, 0, { scale: [1.06, 1, 0.9] }).box(0.15, 0.13, 0.05, G, 0, 0.74, 0.42);
  b.ring(0.3, 0.1, F, 0, 1.18, 0, { rot: [1.57, 0, 0] }); for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) b.ball(0.034, G, s * 0.13, 1.08 - i * 0.15 - (i > 1 ? 0.06 : 0), 0.33 + i * 0.03); b.soft(0.3, 0.08, 0.3, G, s * 0.42, 1.18, 0, 0.03, { rot: [0, 0, -s * 0.2] }); for (let i = 0; i < 5; i++) b.cone(0.03, 0.15, G, s * 0.55, 1.07, -0.12 + i * 0.06, { rot: [Math.PI, 0, 0] }); b.blob(0.17, 8, F, s * 0.42, 1.24, -0.04, { scale: [1.1, 0.5, 1] }); }
  for (const [x, c] of [[-0.3, '#d8302a'], [-0.21, '#2f6fd0'], [-0.12, '#35a06a']]) b.box(0.07, 0.09, 0.03, c, x - 0.02, 0.98, 0.33, { rot: [0, -0.4, 0] }).at(x - 0.02, 0.87, 0.36, k => { for (let i = 0; i < 3; i++) k.box(0.1, 0.022, 0.02, '#ffffff', 0, 0, 0, { rot: [0, 0, i * 1.047], glow: true }); });
  for (let i = 0; i < 11; i++) { const a = i * 0.571; b.blob(0.13, 7, F, Math.cos(a) * 0.53, 0.29, Math.sin(a) * 0.45, { scale: [1.2, 0.6, 1.2] }); } spikes(b, [[-0.35, 0.26, 0.34, 0.16], [-0.12, 0.24, 0.45, 0.2], [0.15, 0.24, 0.45, 0.14], [0.37, 0.26, 0.33, 0.2]]);
  f.head(h => {
    h.tube(0.6, 0.44, 0.24, '#3d5871', 0, 0.42, -0.04, { rot: [-0.12, 0, 0] }).tube(0.45, 0.45, 0.12, '#a92f2a', 0, 0.24, 0).soft(0.6, 0.045, 0.32, '#18202a', 0, 0.19, 0.38, 0.02, { rot: [0.3, 0, 0] }).blob(0.5, 10, F, 0, 0.55, -0.06, { scale: [1.05, 0.28, 1.05] });
    h.at(0, 0.4, 0.51, k => { for (let i = 0; i < 3; i++) k.box(0.24, 0.045, 0.03, G, 0, 0, 0, { rot: [0, 0, i * 1.047] }); k.ball(0.05, '#ffffff', 0, 0, 0.02); });
    for (const s of [-1, 1]) { h.cone(0.1, 0.42, F, s * 0.2, -0.12, 0.4, { rot: [0, 0, s * -1.75] }).box(0.2, 0.06, 0.07, F, s * 0.16, 0.14, 0.41, { rot: [0, 0, s * 0.4] }); spikes(h, [[s * 0.12, -0.14, 0.43, 0.24], [s * 0.24, -0.12, 0.4, 0.16]]); }
  });
  for (const k of [f.armL, f.armR]) k.tube(0.13, 0.15, 0.14, F, 0, -0.33, 0).ball(0.125, '#2a3a4a', 0, -0.46, 0);
  held(f, 'armR', k => k.at(0.2, 0.22, 0.04, q => thermometer(q), [0, -0.1, -0.2]));
  return f;
}
// 14. Le Contrôleur qualité : blouse, charlotte, loupe à l'œil et tampon « PÉRIMÉ » géant.
export function expired(k, s = 1) { return k.at(0, 0, 0, q => { q.box(1.04, 0.42, 0.03, '#ffffff').box(0.98, 0.36, 0.036, '#d8302a').box(0.92, 0.3, 0.042, '#ffffff'); word(q, 'PÉRIMÉ', 0, -0.015, 0.025, 0.17, '#d8302a'); }, undefined, s); }
function controleur() {
  const f = figure({ zombie: true, tie: true, torn: false, skin: '#b9d3a0', body: '#f7fafb', pants: '#4a5563', hair: null }), b = f.body;
  b.tube(0.35, 0.45, 0.72, '#f7fafb', 0, 0.68, 0, { scale: [1, 1, 0.84] }).box(0.03, 0.6, 0.03, '#c3d0d6', 0, 0.62, 0.36, { rot: [-0.1, 0, 0] }).soft(0.2, 0.17, 0.04, '#dfe8ec', -0.22, 0.86, 0.29, 0.02).box(0.03, 0.15, 0.03, '#d8302a', -0.26, 0.96, 0.3).box(0.03, 0.15, 0.03, '#2f6fd0', -0.2, 0.96, 0.3).soft(0.2, 0.36, 0.05, '#ffffff', 0, 1, 0.27, 0.02).soft(0.09, 0.36, 0.05, '#1f8f7a', 0, 0.94, 0.3, 0.02);
  b.at(0.21, 0.88, 0.31, k => k.box(0.2, 0.13, 0.02, '#1f8f7a').box(0.14, 0.025, 0.03, '#ffffff', 0, 0.025, 0).box(0.1, 0.02, 0.03, '#ffffff', 0, -0.025, 0), [-0.05, 0.3, 0]); b.at(0, 0.72, -0.37, k => expired(k, 0.62), [-0.12, Math.PI, 0.16]);
  f.head(h => {
    h.dome(0.5, '#a9dff2', 0, 0.1, -0.04, 1.5); for (let i = 0; i < 12; i++) h.ball(0.075, '#c9eefa', Math.cos(i * 0.5236) * 0.47, 0.14, Math.sin(i * 0.5236) * 0.47 - 0.03); // charlotte
    h.ring(0.17, 0.035, '#e0b13a', 0.17, 0.03, 0.45).tube(0.155, 0.155, 0.02, '#bfefff', 0.17, 0.03, 0.44, { rot: [1.57, 0, 0] }).ball(0.1, '#ffe03a', 0.17, 0.03, 0.44, { glow: true }).ball(0.045, '#8a1c10', 0.17, 0.03, 0.53).ring(0.12, 0.022, '#20262b', -0.16, 0.03, 0.44);
    h.box(0.22, 0.03, 0.05, '#4a3a2c', -0.15, 0.19, 0.42, { rot: [0, 0, -0.25] }).cone(0.06, 0.2, '#9fbb85', 0, -0.06, 0.47, { rot: [1.8, 0, 0] }).soft(0.24, 0.05, 0.05, '#4a3a2c', 0, -0.12, 0.4, 0.02);
  });
  held(f, 'armR', k => { // tampon géant, semelle vers l'avant
    k.at(0.05, 0.1, 0.05, q => { q.tube(0.075, 0.075, 0.5, '#8a4f2a', 0, 0, -0.02, { rot: [1.57, 0, 0] }).ball(0.13, '#8a4f2a', 0, 0, -0.27).soft(1.02, 0.5, 0.2, '#6b3a1e', 0, 0, 0.3, 0.05).box(1.04, 0.46, 0.06, '#d8302a', 0, 0, 0.42); word(q, 'PÉRIMÉ', 0, -0.02, 0.46, 0.21, '#ffffff'); }, [0, -0.2, 0.08]);
  });
  held(f, 'armL', k => { k.soft(0.46, 0.62, 0.05, '#8a5a33', -0.04, 0.16, 0.04, 0.02).box(0.38, 0.5, 0.02, '#ffffff', -0.04, 0.14, 0.075).box(0.2, 0.08, 0.05, '#9aa5ab', -0.04, 0.44, 0.07); for (let i = 0; i < 4; i++) k.box(0.18, 0.025, 0.02, '#8a939c', 0.02, 0.3 - i * 0.1, 0.09).box(0.055, 0.055, 0.02, '#d8302a', -0.16, 0.3 - i * 0.1, 0.09); });
  return f;
}
// 15. Le Compresseur : groupe froid en colère, un énorme ventilateur en guise de gueule et des tuyaux pour bras.
function compresseur() {
  const f = rig({ legL: [-0.45, 0.4, 0], legR: [0.45, 0.4, 0], armL: [-0.86, 1.35, 0], armR: [0.86, 1.35, 0] }), b = f.body, S = '#c7d3da', D = '#5d6f7c', K = '#1f2830', O = '#ff7a1c';
  for (const k of [f.legL, f.legR]) k.tube(0.14, 0.14, 0.3, D, 0, -0.1, 0).ring(0.16, 0.035, K, 0, -0.06, 0, { rot: [1.57, 0, 0] }).soft(0.42, 0.16, 0.56, K, 0, -0.32, 0.05, 0.05);
  for (const [k, s] of [[f.armL, -1], [f.armR, 1]]) { for (let i = 0; i < 6; i++) k.tube(0.16, 0.16, 0.08, i % 2 ? '#8fa0ab' : D, s * Math.sin(i * 0.5) * 0.04, -0.06 - i * 0.1, 0); k.tube(0.25, 0.17, 0.2, O, 0, -0.74, 0).tube(0.2, 0.2, 0.03, K, 0, -0.85, 0); for (let i = 0; i < 4; i++) k.cone(0.045, 0.14, '#e8f8ff', Math.cos(i * 1.57) * 0.18, -0.9, Math.sin(i * 1.57) * 0.18, { rot: [Math.PI, 0, 0] }); }
  b.soft(1.6, 1.65, 1, S, 0, 1.25, -0.05, 0.1).box(1.64, 0.13, 1.04, O, 0, 0.55, -0.05).box(1.64, 0.13, 1.04, O, 0, 1.94, -0.05);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) b.box(0.03, 0.045, 0.72, D, s * 0.81, 0.8 + i * 0.15, -0.05);
  b.at(0, 1.02, 0.46, k => { // ventilateur denté
    k.tube(0.53, 0.53, 0.06, '#0e151b', 0, 0, 0, { rot: [1.57, 0, 0] }).ring(0.54, 0.075, O, 0, 0, 0.05); for (let i = 0; i < 6; i++) k.at(0, 0, 0.06, q => q.soft(0.21, 0.4, 0.04, '#7fd6f5', 0, 0.26, 0, 0.02, { rot: [0, 0.5, 0.2] }), [0, 0, i * 1.047]);
    k.ball(0.13, O, 0, 0, 0.09); for (let i = 0; i < 14; i++) k.at(0, 0, 0.11, q => q.cone(0.06, 0.17, '#f4fbff', 0, 0.42, 0, { rot: [Math.PI, 0, 0] }), [0, 0, i * 0.4488]);
  });
  for (const s of [-1, 1]) b.tube(0.23, 0.23, 0.12, K, s * 0.37, 1.73, 0.47, { rot: [1.57, 0, 0] }).tube(0.195, 0.195, 0.13, '#ffe9a0', s * 0.37, 1.73, 0.475, { rot: [1.57, 0, 0], glow: true }).box(0.035, 0.16, 0.02, '#d8302a', s * 0.37 - s * 0.03, 1.76, 0.55, { rot: [0, 0, s * 0.6] }).ball(0.045, '#1f1208', s * 0.37, 1.7, 0.55).soft(0.54, 0.11, 0.14, O, s * 0.37, 1.96, 0.52, 0.03, { rot: [0.1, 0, s * 0.34] }); // manomètres
  b.tube(0.3, 0.3, 0.5, '#e8872a', -0.35, 2.25, -0.2).dome(0.3, '#e8872a', -0.35, 2.49, -0.2, 1.57).tube(0.31, 0.31, 0.06, K, -0.35, 2.2, -0.2).tube(0.11, 0.11, 0.55, D, 0.4, 2.27, -0.25).tube(0.16, 0.16, 0.08, K, 0.4, 2.55, -0.25).ring(0.24, 0.05, '#c8703a', 0.06, 2.15, -0.1, { arc: Math.PI });
  for (const [x, z, r] of [[-0.6, 0.2, 0.2], [0.1, 0.3, 0.22], [0.62, 0.15, 0.24], [0.2, -0.1, 0.18]]) b.blob(r, 9, '#f4fbff', x, 2.02, z, { scale: [1.3, 0.5, 1.1] }); spikes(b, [[-0.72, 2, 0.48, 0.3, 0.05], [-0.62, 2, 0.48, 0.2, 0.04], [0.68, 2, 0.48, 0.34, 0.05], [0.78, 2, 0.46, 0.2, 0.04], [-0.5, 0.5, 0.45, 0.2], [0, 0.5, 0.47, 0.25], [0.42, 0.5, 0.46, 0.18]]);
  return f;
}
// 16. La Reine des glaçons : robe de glace, longue chevelure givrée, sceptre. fake : ses copies, toutes bleues, sans la couronne d'or.
export function reine(fake) {
  const f = figure({ zombie: true, tie: false, torn: false, skin: fake ? '#9fe0f5' : '#a9d6cf', body: fake ? '#6fc4ea' : '#4fa8e0', pants: '#3f8fc8', hair: fake ? '#c4ecfa' : '#eef8ff' }), b = f.body, I = '#c9f1ff', G = fake ? '#8fdcf5' : '#ffd23f', W = fake ? '#d8f4fc' : '#ffffff', H = fake ? '#b4e6f8' : '#e6f4fc';
  b.tube(0.28, 0.72, 0.78, fake ? '#7fcfee' : '#5cb4ea', 0, 0.42, 0, { scale: [1, 1, 0.92] }); for (let i = 0; i < 12; i++) { const a = i * 0.5236; b.at(0, 0.42, 0, k => k.cone(0.13, 0.74, i % 2 ? I : '#9fdcf5', 0, 0, 0.6, { rot: [-0.52, 0, 0], scale: [1, 1, 0.4] }), [0, a, 0]).blob(0.12, 7, W, Math.sin(a) * 0.72, 0.07, Math.cos(a) * 0.66, { scale: [1.2, 0.7, 1.2] }); }
  b.tube(0.3, 0.27, 0.07, G, 0, 0.78, 0, { scale: [1.08, 1, 0.9] }).ball(0.06, fake ? I : '#ff5a8a', 0, 0.78, 0.29, { glow: true });
  b.at(0, 1.12, -0.12, k => { for (let i = -3; i <= 3; i++) k.cone(0.12, 0.72 - Math.abs(i) * 0.07, I, i * 0.15, 0.27 - Math.abs(i) * 0.05, -0.12 + Math.abs(i) * 0.05, { rot: [-0.25, 0, -i * 0.26], scale: [1, 1, 0.3] }); }); // col d'éclats de glace
  for (const k of [f.armL, f.armR]) k.cone(0.2, 0.34, W, 0, -0.05, 0, { rot: [Math.PI, 0, 0] }).tube(0.115, 0.115, 0.06, G, 0, -0.36, 0);
  f.head(h => {
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) h.ball(0.17 - i * 0.02, i % 2 ? H : W, s * (0.38 + i * 0.03), 0 - i * 0.21, -0.1 - i * 0.02, { scale: [0.9, 1.3, 1] }); h.ball(0.4, H, 0, -0.1, -0.2, { scale: [1, 1.3, 0.8] }).ball(0.16, W, -0.17, 0.3, 0.24, { scale: [1.5, 0.55, 0.7] }).ball(0.15, W, 0.2, 0.31, 0.22, { scale: [1.4, 0.5, 0.7] });
    h.at(0, 0.38, 0, k => { k.tube(0.33, 0.3, 0.12, G); for (let i = 0; i < 8; i++) { const a = i * 0.7854, big = i % 2 === 0; k.cone(0.075, big ? 0.42 : 0.24, G, Math.sin(a) * 0.29, big ? 0.24 : 0.16, Math.cos(a) * 0.29).ball(0.045, fake ? I : i % 4 ? '#5cc8ff' : '#ff5a8a', Math.sin(a) * 0.31, 0.02, Math.cos(a) * 0.31, { glow: true }); } });
    for (const s of [-1, 1]) h.box(0.17, 0.028, 0.05, '#3f7fa8', s * 0.16, 0.17, 0.4, { rot: [0, 0, s * 0.35] }).cone(0.028, 0.12, '#2a5f86', s * 0.27, 0.07, 0.36, { rot: [0, 0, s * -1.1] }); h.soft(0.17, 0.06, 0.04, fake ? '#4f9fc8' : '#c8385e', 0.02, -0.17, 0.39, 0.02);
  });
  held(f, 'armR', k => { k.tube(0.045, 0.045, 1.5, G, 0, 0.12, 0).ball(0.09, G, 0, 0.86, 0); for (let i = 0; i < 7; i++) k.at(0, 1, 0, q => q.cone(0.08, 0.36, I, 0, 0.17, 0, { glow: true, scale: [1, 1, 0.6] }), [i % 2 ? 0.35 : -0.35, 0, (i - 3) * 0.52]); });
  return f;
}
const MADE = [cariste, preparatrice, inventaire, securite, quai, cuisinier, general, controleur, compresseur, reine];
export const chief = n => (SERVER_CHIEFS[n] ?? TOWER_CHIEFS[n] ?? TRIP_CHIEFS[n] ?? (n === 26 ? radar : MADE[n - 7]))();
