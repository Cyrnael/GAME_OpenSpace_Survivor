// Les cinq boss de la tour (27 à 31) et ce qui sert pendant leurs combats. Des personnages inventés.
import { figure } from './people.js';
import { word } from './chiefs.js';

const K = '#1c222b', W = '#ffffff', G = '#8d99a9', GOLD = '#e3b341';
const held = (f, side, fn) => f[side].at(0, -0.47, 0, fn, [1.42, 0, 0]);
const PASS = [['A', '#3b8bff'], ['B', '#ff9430'], ['C', '#2fbf71'], ['D', '#ff5aa5']];

// 27. L'Hôtesse d'accueil : tailleur rose, foulard, chignon, micro-casque, et un éventail de badges visiteurs.
function hotesse() {
  const f = figure({ zombie: true, tie: false, torn: false, skin: '#b4cf8e', body: '#d83c74', pants: '#7c2146', hair: '#5a2a1c' }), b = f.body, D = '#a02553';
  b.tube(0.3, 0.42, 0.34, D, 0, 0.5, 0, { scale: [1, 1, 0.85] }).box(0.05, 0.5, 0.05, D, 0, 0.86, 0.27); for (const y of [0.74, 0.88]) b.ball(0.035, GOLD, 0.06, y, 0.3); // jupe et boutons
  for (const s of [-1, 1]) b.box(0.14, 0.34, 0.05, '#f06a9b', s * 0.1, 1.02, 0.25, { rot: [-0.1, 0, s * -0.35] });
  b.ring(0.23, 0.07, '#3fb7e8', 0, 1.2, 0.02, { rot: [1.57, 0, 0] }).cone(0.13, 0.26, '#3fb7e8', 0.16, 1.06, 0.27, { rot: [Math.PI, 0, 0.5] }); // foulard
  b.soft(0.28, 0.13, 0.03, W, -0.2, 0.9, 0.29, 0.02).box(0.2, 0.03, 0.035, K, -0.2, 0.91, 0.295);
  f.head(h => {
    h.ball(0.24, '#5a2a1c', 0, 0.46, -0.12).ring(0.2, 0.04, '#3fb7e8', 0, 0.35, -0.1, { rot: [1.3, 0, 0] });
    h.at(0, 0.4, 0.08, k => k.tube(0.34, 0.36, 0.13, '#d83c74', 0, 0, 0).tube(0.35, 0.35, 0.03, GOLD, 0, -0.03, 0).ball(0.05, GOLD, 0, 0.02, 0.35), [0.25, 0, -0.18]); // calot
    h.ring(0.47, 0.03, K, 0, 0.02, 0, { arc: Math.PI }).tube(0.11, 0.11, 0.1, K, -0.45, -0.02, 0, { rot: [0, 0, 1.57] }).tube(0.018, 0.018, 0.42, K, -0.28, -0.14, 0.26, { rot: [1.2, 0.7, 0] }).ball(0.05, K, -0.12, -0.2, 0.43);
    h.soft(0.26, 0.1, 0.05, '#e0345a', 0.02, -0.17, 0.375, 0.03).box(0.16, 0.035, 0.05, W, 0.02, -0.165, 0.39); // sourire professionnel
    for (const s of [-1, 1]) h.box(0.17, 0.035, 0.04, '#5a2a1c', s * 0.16, 0.18, 0.385, { rot: [0, 0, s * -0.3] }).ball(0.045, GOLD, s * 0.45, -0.14, 0.02);
  });
  held(f, 'armR', k => PASS.forEach(([c, tint], i) => k.at(0, 0.02, i * 0.02, q => { q.soft(0.24, 0.34, 0.03, W, 0, 0.36, 0, 0.03).box(0.24, 0.1, 0.04, tint, 0, 0.47, 0); word(q, c, 0, 0.28, 0.025, 0.14, tint); }, [0, 0, 0.66 - i * 0.44])));
  held(f, 'armL', k => k.at(0, 0.12, 0, q => q.tube(0.2, 0.23, 0.08, '#6b4127', 0, 0, 0).dome(0.19, GOLD, 0, 0.04, 0, 1.55).ball(0.05, W, 0, 0.25, 0))); // sonnette du comptoir
  return f;
}
// 28. Le Chef de la cantine : gros ventre, toque penchée, louche pleine et marmite de purée.
function chefCantine() {
  const f = figure({ zombie: true, tie: false, torn: false, skin: '#9fc07a', body: '#f3f1e8', pants: '#5b6b80', hair: null }), b = f.body, P = '#f2cf5a';
  b.ball(0.45, '#f3f1e8', 0, 0.78, 0.08, { scale: [1.05, 0.95, 0.95] }).soft(0.62, 0.62, 0.1, '#d8302a', 0, 0.72, 0.48, 0.05).box(0.5, 0.05, 0.03, W, 0, 0.9, 0.54).box(0.3, 0.2, 0.03, '#a8221d', 0, 0.62, 0.545); // tablier
  for (const [x, y, r] of [[-0.16, 0.8, 0.09], [0.18, 0.66, 0.12], [0.02, 0.5, 0.08]]) b.ball(r, P, x, y, 0.53, { scale: [1, 1.2, 0.35] });
  b.ring(0.24, 0.075, '#3f8f5a', 0, 1.2, 0.03, { rot: [1.57, 0, 0] });
  f.head(h => {
    h.at(0, 0.34, -0.02, k => { k.tube(0.4, 0.38, 0.26, W, 0, 0.04, 0); for (let i = 0; i < 6; i++) k.ball(0.23, '#fbfaf5', Math.cos(i * 1.047) * 0.25, 0.3, Math.sin(i * 1.047) * 0.25); k.ball(0.3, W, 0, 0.36, 0); }, [-0.05, 0, 0.12]);
    for (const s of [-1, 1]) h.ball(0.1, '#6a3b1e', s * 0.1, -0.09, 0.4, { scale: [1.5, 0.7, 0.6] }).cone(0.05, 0.2, '#6a3b1e', s * 0.29, -0.03, 0.36, { rot: [0, 0, s * -1.1] }).box(0.19, 0.05, 0.05, '#6a3b1e', s * 0.16, 0.18, 0.385, { rot: [0, 0, s * 0.35] }).ball(0.075, '#e0725a', s * 0.29, -0.08, 0.3);
  });
  held(f, 'armR', k => k.tube(0.04, 0.04, 0.95, '#cfd8e0', 0, 0.3, 0).dome(0.2, '#cfd8e0', 0, 0.8, 0.05, 1.6, { rot: [Math.PI, 0, 0] }).ball(0.19, P, 0, 0.84, 0.05, { scale: [1, 0.7, 1] }).cone(0.07, 0.2, P, 0.1, 0.66, 0.1, { rot: [Math.PI, 0, 0] }));
  held(f, 'armL', k => k.at(0, 0.02, 0.18, q => { q.tube(0.34, 0.3, 0.42, '#77838f', 0, 0, 0).ring(0.34, 0.035, '#aab6c1', 0, 0.2, 0, { rot: [1.57, 0, 0] }); for (const [x, z, r] of [[-0.12, 0.05, 0.16], [0.12, -0.04, 0.17], [0, 0.14, 0.14]]) q.ball(r, P, x, 0.22, z); q.ball(0.09, P, 0.3, 0.02, 0.12, { scale: [0.8, 1.8, 0.8] }); }));
  return f;
}
// 29. La Comptable en colère : sur son fauteuil volant, lunettes papillon, crayon dans le chignon, calculatrice qui crache son ticket.
function comptable() {
  const f = figure({ zombie: true, tie: false, torn: false, skin: '#a7c98c', body: '#3f8a57', pants: '#3a4152', hair: '#9aa3ad' }), b = f.body;
  b.soft(0.9, 0.16, 0.86, K, 0, 0.42, -0.1, 0.06).soft(0.86, 1.05, 0.16, '#2b3340', 0, 1.02, -0.5, 0.07).tube(0.06, 0.06, 0.3, G, 0, 0.22, -0.1); for (const s of [-1, 1]) b.soft(0.12, 0.08, 0.6, '#2b3340', s * 0.5, 0.74, -0.08, 0.03).box(0.06, 0.28, 0.06, G, s * 0.5, 0.58, -0.2);
  for (let i = 0; i < 5; i++) { const a = i * 1.257; b.box(0.44, 0.06, 0.08, '#4a5464', Math.cos(a) * 0.22, 0.08, -0.1 + Math.sin(a) * 0.22, { rot: [0, -a, 0] }).ball(0.07, K, Math.cos(a) * 0.44, 0.03, -0.1 + Math.sin(a) * 0.44); }
  b.soft(0.24, 0.4, 0.05, W, 0, 1, 0.24, 0.02); for (const s of [-1, 1]) b.box(0.13, 0.5, 0.05, '#2f6b43', s * 0.15, 0.94, 0.26, { rot: [-0.05, 0, s * -0.1] }); for (let i = 0; i < 7; i++) b.ball(0.04, '#f5f0de', Math.sin((i - 3) * 0.35) * 0.24, 1.16 - Math.cos((i - 3) * 0.35) * 0.09, 0.27);
  f.head(h => {
    h.ball(0.22, '#9aa3ad', 0, 0.45, -0.1).tube(0.028, 0.028, 0.72, '#ffc53a', 0.04, 0.46, -0.08, { rot: [0.2, 0, 1.2] }).cone(0.04, 0.1, '#e9b48a', -0.33, 0.33, -0.15, { rot: [0, 0, 1.9] });
    for (const s of [-1, 1]) h.ring(0.135, 0.032, '#c8302a', s * 0.17, 0.02, 0.43).cone(0.05, 0.18, '#c8302a', s * 0.33, 0.13, 0.4, { rot: [0, 0, s * -0.9] }).box(0.2, 0.05, 0.05, '#6d7681', s * 0.17, 0.2, 0.4, { rot: [0, 0, s * 0.5] }); h.box(0.08, 0.03, 0.03, '#c8302a', 0, 0.03, 0.45);
    h.ring(0.09, 0.03, '#5a1614', 0.01, -0.2, 0.36, { arc: Math.PI }); // la bouche des mauvais jours
    for (const [x, t] of [[-0.3, 0.5], [0.32, -0.5]]) h.cone(0.08, 0.26, '#ff6a3a', x, 0.52, 0.02, { rot: [0, 0, t], glow: true }); // elle fume
  });
  held(f, 'armR', k => { k.at(0, 0.16, 0.05, q => { q.soft(0.36, 0.52, 0.1, '#39424f', 0, 0, 0, 0.03).box(0.28, 0.12, 0.11, '#9fe6b0', 0, 0.15, 0.005, { glow: true }); for (let i = 0; i < 9; i++) q.box(0.07, 0.06, 0.12, i === 8 ? '#ff5240' : '#e6ebf0', -0.1 + i % 3 * 0.1, 0.02 - (i / 3 | 0) * 0.09, 0.01); for (let i = 0; i < 5; i++) q.box(0.2, 0.17, 0.015, '#fffdf2', Math.sin(i) * 0.03, 0.33 + i * 0.15, -0.03 - Math.sin(i * 1.4) * 0.08, { rot: [Math.sin(i * 1.7) * 0.5, 0, 0] }); }); });
  held(f, 'armL', k => k.at(0, 0.14, 0, q => { q.tube(0.05, 0.05, 0.4, '#6b4127', 0, 0, 0).soft(0.34, 0.16, 0.24, '#8a5a34', 0, 0.26, 0, 0.03).box(0.36, 0.05, 0.26, '#d8302a', 0, 0.35, 0); })); // tampon « refusé »
  return f;
}
// 30. L'Ascensoriste : uniforme bordeaux à double rangée de boutons, calot, gants blancs et grande manette.
function ascensoriste() {
  const f = figure({ zombie: true, tie: false, torn: false, skin: '#8fb39a', body: '#9c2434', pants: '#4a1620', hair: '#20242c' }), b = f.body;
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) b.ball(0.04, GOLD, s * 0.12, 0.66 + i * 0.14, 0.28); b.soft(0.24, 0.09, 0.26, GOLD, s * 0.34, 1.12, 0, 0.03); for (let i = 0; i < 4; i++) b.tube(0.018, 0.018, 0.1, GOLD, s * (0.27 + i * 0.05), 1.04, 0.1); b.box(0.05, 0.2, 0.36, GOLD, s * 0.17, -0.02 + 0.42, 0); }
  b.tube(0.36, 0.37, 0.09, K, 0, 0.54, 0, { scale: [1, 1, 0.85] }).box(0.13, 0.12, 0.05, GOLD, 0, 0.54, 0.32).tube(0.24, 0.26, 0.1, GOLD, 0, 1.21, 0.01);
  for (const k of [f.armL, f.armR]) k.ball(0.13, W, 0, -0.45, 0).tube(0.12, 0.12, 0.09, GOLD, 0, -0.33, 0);
  f.head(h => {
    h.at(0, 0.42, 0, k => { k.tube(0.3, 0.33, 0.28, '#9c2434', 0, 0, 0).tube(0.335, 0.335, 0.06, GOLD, 0, -0.1, 0).tube(0.305, 0.305, 0.03, GOLD, 0, 0.13, 0); k.cone(0.1, 0.13, W, 0, 0.05, 0.31).cone(0.1, 0.13, W, 0, -0.06, 0.33, { rot: [Math.PI, 0, 0] }); }, [0.05, 0, -0.16]);
    h.ring(0.42, 0.022, K, 0, -0.02, 0.02, { arc: Math.PI, rot: [0, 0, Math.PI] }); for (const s of [-1, 1]) h.cone(0.04, 0.22, '#20242c', s * 0.12, -0.08, 0.41, { rot: [0, 0, s * -1.35] }).box(0.17, 0.035, 0.04, '#20242c', s * 0.16, 0.17, 0.39, { rot: [0, 0, s * 0.4] });
  });
  held(f, 'armR', k => { k.tube(0.05, 0.05, 0.8, GOLD, 0, 0.3, 0).ball(0.13, '#e8485a', 0, 0.76, 0, { glow: true }).soft(0.26, 0.24, 0.2, '#4a5464', 0, -0.12, 0, 0.04); });
  held(f, 'armL', k => k.at(0, 0.14, 0.04, q => { q.soft(0.34, 0.56, 0.08, '#c9d1d9', 0, 0, 0, 0.03); for (let i = 0; i < 6; i++) q.tube(0.055, 0.055, 0.04, i === 2 ? '#ffd54f' : '#59636e', i % 2 ? 0.08 : -0.08, 0.17 - (i >> 1) * 0.17, 0.05, { rot: [1.57, 0, 0], glow: i === 2 }); })); // tous les boutons
  return f;
}
// 31. Le Grand Patron : cigare, haut-de-forme et montre en or, debout dans son hélicoptère privé (les pales tournent à part).
function patron() {
  const f = figure({ zombie: true, tie: true, torn: false, skin: '#a3bd84', body: '#2a2f45', pants: '#2a2f45', hair: null }), b = f.body, R = '#2b3350', L = '#3d4870';
  b.ball(0.4, '#2a2f45', 0, 0.8, 0.06, { scale: [1.05, 1, 0.9] }).soft(0.36, 0.44, 0.07, '#b8892e', 0, 0.86, 0.37, 0.03).soft(0.16, 0.34, 0.06, '#c0262e', 0, 0.98, 0.4, 0.02); for (let i = 0; i < 7; i++) b.ball(0.026, GOLD, -0.18 + i * 0.05, 0.72 - Math.sin(i / 6 * Math.PI) * 0.06, 0.43);
  f.head(h => {
    h.tube(0.33, 0.31, 0.5, '#1a1e2e', 0, 0.62, -0.02).tube(0.55, 0.55, 0.05, '#1a1e2e', 0, 0.37, -0.02).tube(0.325, 0.32, 0.1, GOLD, 0, 0.45, -0.02);
    for (const s of [-1, 1]) h.ball(0.15, '#dfe3e8', s * 0.36, -0.12, 0.12, { scale: [0.8, 1.3, 1] }).box(0.2, 0.06, 0.06, '#dfe3e8', s * 0.16, 0.18, 0.39, { rot: [0, 0, s * 0.4] }); h.ring(0.125, 0.024, GOLD, 0.15, 0.03, 0.45);
    h.tube(0.05, 0.05, 0.34, '#6b4127', 0.14, -0.2, 0.5, { rot: [1.35, 0, -0.3] }).ball(0.06, '#ff7a30', 0.19, -0.16, 0.67, { glow: true });
  });
  held(f, 'armR', k => k.soft(0.3, 0.16, 0.2, '#4fa06a', 0, 0.12, 0, 0.02).box(0.32, 0.05, 0.22, '#f3e8c0', 0, 0.12, 0).soft(0.3, 0.16, 0.2, '#4fa06a', 0.03, 0.29, 0.02, 0.02).box(0.32, 0.05, 0.22, '#f3e8c0', 0.03, 0.29, 0.02)); // des liasses
  f.armL.ring(0.12, 0.035, GOLD, 0, -0.34, 0, { rot: [1.57, 0, 0] });
  // L'appareil : coque ouverte devant, bulle, queue, patins.
  b.at(0, 0, 0, k => {
    k.ball(0.8, R, 0, 0.36, 0.1, { scale: [0.85, 0.62, 1.2] }).ball(0.81, GOLD, 0, 0.36, 0.1, { scale: [0.86, 0.09, 1.2] }).soft(0.95, 0.12, 1.3, '#59422a', 0, 0.66, 0, 0.05);
    k.at(0, 0.62, -1.45, q => q.tube(0.13, 0.3, 1.7, R, 0, 0, 0, { rot: [-1.5, 0, 0] })).soft(0.1, 0.72, 0.42, GOLD, 0, 0.95, -2.2, 0.04).box(0.8, 0.06, 0.3, L, 0, 0.68, -2.05); // queue
    for (const s of [-1, 1]) { k.tube(0.05, 0.05, 1.9, G, s * 0.5, -0.36, 0.05, { rot: [1.57, 0, 0] }).ball(0.06, G, s * 0.5, -0.33, 1.02); for (const z of [-0.5, 0.55]) k.tube(0.035, 0.035, 0.5, G, s * 0.45, -0.14, z, { rot: [0, 0, s * 0.25] }); k.tube(0.03, 0.03, 1.75, L, s * 0.42, 1.5, -0.5, { rot: [0.05, 0, s * 0.18] }); word(k, 'PDG', s * 0.7, 0.32, 0.3, 0.22, GOLD, { rot: [0, s * 1.57, 0] }); }
    k.soft(0.62, 0.26, 0.9, R, 0, 2.42, -0.42, 0.08).tube(0.05, 0.05, 0.3, G, 0, 2.65, -0.35); k.ball(0.09, '#fff3b0', 0, 0.3, 1.04, { glow: true });
  });
  for (const k of [f.legL, f.legR]) k.box(0.01, 0.01, 0.01, R, 0, 0, 0);
  return f;
}
export const OFFICE_CHIEFS = { 27: hotesse, 28: chefCantine, 29: comptable, 30: ascensoriste, 31: patron };

export const OFFICE_CAPS = { pass0: 6, pass1: 6, pass2: 6, pass3: 6, platter: 14, mash: 10, bills: 8, stopbtn: 4, liftbox: 8, hanger: 4, pullbar: 4, blades: 2, tailfan: 2, shot22: 80, shot23: 80, shot24: 80, shot25: 80, shot26: 80 };
const pass = i => k => { const [c, tint] = PASS[i]; k.soft(0.78, 1.02, 0.07, W, 0, 0, 0, 0.05).box(0.78, 0.24, 0.08, tint, 0, 0.36, 0).box(0.2, 0.06, 0.1, K, 0, 0.45, 0); word(k, c, 0, -0.1, 0.05, 0.52, tint); word(k, c, 0, -0.1, -0.05, 0.52, tint, { rot: [0, Math.PI, 0] }); k.box(0.05, 0.3, 0.02, tint, 0, 0.62, 0); };
const cabin = (k, w, tint) => { k.box(w, 0.16, 1.5, '#4b5563', 0, 0.08, 0).box(w, 0.24, 1.5, tint, 0, 4.1, 0).box(w, 3.9, 0.08, '#5a3a34', 0, 2.1, -0.72); for (const s of [-1, 1]) k.box(0.16, 4, 1.5, tint, s * (w / 2 - 0.08), 2.1, 0).box(0.05, 3.9, 0.06, GOLD, s * (w / 2 - 0.2), 2.1, 0.74); k.box(w - 0.4, 0.07, 0.07, GOLD, 0, 1.3, -0.66); };
export const OFFICE_PROPS = {
  pass0: pass(0), pass1: pass(1), pass2: pass(2), pass3: pass(3),
  platter: k => { k.soft(1.15, 0.08, 0.8, '#c0523a', 0, 0, 0, 0.03).box(1.02, 0.05, 0.68, '#a8432e', 0, 0.03, 0).tube(0.24, 0.17, 0.07, W, -0.2, 0.09, 0).ball(0.17, '#f2cf5a', -0.2, 0.15, 0, { scale: [1, 0.6, 1] }).tube(0.1, 0.09, 0.22, '#bfe4f2', 0.32, 0.15, -0.14).soft(0.24, 0.12, 0.18, '#8fcf6a', 0.32, 0.1, 0.16, 0.02); },
  mash: k => { for (let i = 0; i < 9; i++) k.blob(0.42 + (i * 7 % 4) * 0.05, 9, i % 3 ? '#f2cf5a' : '#f8df86', -1.8 + i * 0.45, 0, (i * 5 % 3 - 1) * 0.35, { scale: [1.15, 0.5, 1.3] }); },
  // Pile de factures : trois marches, larges de 3,1 / 2,9 / 2,7 et hautes de 1,875 chacune, comme dans src/tour.js.
  bills: k => { for (let j = 0; j < 3; j++) { const w = (132 - (j + 1) * 8) / 40, y = j * 1.875; for (let i = 0; i < 6; i++) k.box(w - (i % 3) * 0.05, 0.29, 1.25 - (i % 2) * 0.06, i % 2 ? '#f1ead6' : '#fffdf5', (i * 7 % 5 - 2) * 0.02, y + 0.16 + i * 0.312, 0).box(w * 0.5, 0.05, 0.03, '#9aa7b5', -w * 0.12, y + 0.16 + i * 0.312, 0.635); k.box(0.24, 1.86, 1.29, j % 2 ? '#d8302a' : '#2f7fd0', w * 0.28, y + 0.935, 0); } word(k, 'REFUSÉ', -0.28, 2.8, 0.7, 0.31, '#d8302a', { rot: [0, 0, 0.12] }); },
  stopbtn: k => { k.box(0.14, 1.1, 0.14, '#59636e', 0, 0.55, 0).soft(0.95, 0.85, 0.3, '#ffd23a', 0, 1.35, 0, 0.06).tube(0.31, 0.33, 0.16, K, 0, 1.35, 0.17, { rot: [1.57, 0, 0] }).tube(0.24, 0.27, 0.2, '#e8261c', 0, 1.35, 0.25, { rot: [1.57, 0, 0], glow: true }); for (let i = 0; i < 4; i++) k.box(0.12, 0.1, 0.31, K, -0.36 + i * 0.24, 1.72, 0.002, { rot: [0, 0, 0.6] }); },
  liftbox: k => { cabin(k, 3.1, '#9c2434'); word(k, 'SERVICE', 0, 4.1, 0.77, 0.17, GOLD); },
  // Caisse suspendue : origine au milieu de la caisse ; elle pend à une grue de toit.
  hanger: k => { k.box(2.5, 1.7, 1.5, '#b98549', 0, 0, 0); for (const s of [-1, 1]) k.box(0.2, 1.74, 1.56, '#8a5c30', s * 1.12, 0, 0).box(2.54, 0.2, 1.56, '#8a5c30', 0, s * 0.76, 0); k.box(2.9, 0.18, 0.06, '#8a5c30', 0, 0, 0.76, { rot: [0, 0, 0.55] }); for (const s of [-1, 1]) k.tube(0.035, 0.035, 1.35, '#cfd8e2', s * 0.5, 1.2, 0, { rot: [0, 0, s * 0.75] }); k.ring(0.17, 0.05, GOLD, 0, 1.68, 0); word(k, 'FRAGILE', 0, 0.28, 0.79, 0.26, '#d8302a'); },
  pullbar: k => { k.soft(0.95, 0.42, 0.7, '#39424f', 0, 0.21, 0, 0.05).box(0.96, 0.1, 0.71, '#ffc53a', 0, 0.36, 0).tube(0.055, 0.055, 1.35, '#cfd8e2', 0.26, 0.95, 0, { rot: [0, 0, -0.4] }).ball(0.2, '#ff5240', 0.52, 1.58, 0, { glow: true }); },
  blades: k => { k.tube(0.09, 0.09, 0.14, '#cfd8e2', 0, 0, 0); for (const s of [-1, 1]) k.box(2.9, 0.04, 0.24, '#20262f', s * 1.45, 0, 0).box(0.3, 0.045, 0.25, '#ff5240', s * 2.75, 0, 0); },
  tailfan: k => { k.ball(0.06, G, 0, 0, 0); for (const a of [0, 1.57]) k.box(0.05, 0.9, 0.1, '#20262f', 0, 0, 0, { rot: [a, 0, 0] }); },
  shot22: k => { k.soft(0.4, 0.54, 0.05, W, 0, 0, 0, 0.03).box(0.4, 0.13, 0.06, '#d83c74', 0, 0.2, 0).box(0.24, 0.05, 0.06, K, 0, -0.02, 0).box(0.16, 0.05, 0.06, G, 0, -0.13, 0); },
  shot23: k => { k.blob(0.26, 9, '#f2cf5a', 0, 0, 0, { scale: [1.15, 0.85, 1] }); for (const [x, y, r] of [[0.2, 0.08, 0.13], [-0.18, 0.1, 0.12], [0.03, -0.16, 0.12]]) k.blob(r, 7, '#f8df86', x, y, 0.1); },
  shot24: k => { k.box(0.5, 0.64, 0.035, '#fffdf5', 0, 0, 0, { rot: [0, 0, 0.08] }).box(0.36, 0.05, 0.05, G, 0, 0.18, 0).box(0.36, 0.05, 0.05, G, 0, 0.06, 0).box(0.34, 0.12, 0.05, '#d8302a', 0.02, -0.15, 0, { rot: [0, 0, 0.3] }); },
  shot25: k => { k.ring(0.2, 0.09, '#cfd8e2', 0, 0, 0); for (let i = 0; i < 6; i++) k.box(0.13, 0.13, 0.17, '#9aa6b3', Math.cos(i * 1.047) * 0.29, Math.sin(i * 1.047) * 0.29, 0, { rot: [0, 0, i * 1.047] }); },
  shot26: k => { k.box(0.62, 0.34, 0.12, '#4fa06a', 0, 0, 0).box(0.15, 0.36, 0.13, '#f3e8c0', 0, 0, 0).ball(0.07, GOLD, 0, 0, 0.07); },
};
