// Les deux cartes en relief : murs, meubles et objets, fondus en une seule géométrie par carte.
import * as T from 'three';
import { Kit } from './kit.js';
import { mug } from './people.js';
import { WORLD } from '../../src/shared.js';

export const U = 40; // une unité 3D = 40 points du jeu
let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const W = WORLD.w / U, H = WORLD.h / U;

function paint(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'));
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
const speckle = (g, w, h, n) => { for (let i = 0; i < n; i++) { g.fillStyle = rnd() > 0.5 ? '#ffffff14' : '#10183018'; g.fillRect(rnd() * w, rnd() * h, 2, 3); } };
const carpet = () => paint(512, 512, g => {
  for (const [i, c] of ['#52819f', '#497795', '#497795', '#52819f'].entries()) { g.fillStyle = c; g.fillRect(i % 2 * 256, (i >> 1) * 256, 256, 256); }
  speckle(g, 512, 512, 22000); g.strokeStyle = '#2b3b5030'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256); g.strokeRect(256, 256, 256, 256);
}, [WORLD.w / 160, WORLD.h / 160]);
const parquet = () => paint(880, 560, g => { for (let r = 0; r < 14; r++) for (let k = -1; k < 7; k++) { g.fillStyle = `hsl(${27 + rnd() * 5} ${44 + rnd() * 9}% ${50 + rnd() * 12}%)`; g.fillRect(k * 150 + r % 3 * 50, r * 40, 148, 38.5); } });

// --- Petits objets ----------------------------------------------------------
const SCREENS = [
  (k, x, y, z) => { k.box(1.1, 0.68, 0.02, '#3f93e8', x, y, z, { glow: true }); for (let i = 0; i < 5; i++) k.box(0.3 + i * 47 % 40 / 100, 0.035, 0.01, '#e8f4ff', x - 0.2 + i % 3 * 0.08, y + 0.24 - i * 0.11, z + 0.015, { glow: true }); },
  (k, x, y, z) => { k.box(1.1, 0.68, 0.02, '#23a67f', x, y, z, { glow: true }); for (let i = 0; i < 6; i++) { const h = 0.1 + i * 53 % 40 / 100; k.box(0.09, h, 0.01, '#eafff6', x - 0.4 + i * 0.16, y - 0.27 + h / 2, z + 0.015, { glow: true }); } },
  (k, x, y, z) => { k.box(1.1, 0.68, 0.02, '#f0993a', x, y, z, { glow: true }).box(0.86, 0.48, 0.01, '#ffffff', x, y, z + 0.012, { glow: true }); for (let i = 0; i < 11; i++) k.box(0.02 + i % 3 * 0.014, 0.36, 0.01, '#14181b', x - 0.36 + i * 0.072, y, z + 0.022); },
];
function screen(k, x, y, z, i) { k.soft(1.22, 0.8, 0.07, '#171c28', x, y + 0.52, z, 0.03).tube(0.04, 0.04, 0.2, '#2b3242', x, y + 0.07, z).tube(0.22, 0.25, 0.03, '#2b3242', x, y + 0.015, z + 0.02); SCREENS[i](k, x, y + 0.52, z + 0.04); }
function chair(k, x, z, c, back = 1) {
  for (let i = 0; i < 5; i++) k.box(0.4, 0.05, 0.07, '#20242f', x + Math.cos(i * 1.257) * 0.18, 0.07, z + Math.sin(i * 1.257) * 0.18, { rot: [0, -i * 1.257, 0] });
  k.tube(0.05, 0.05, 0.4, '#8790a5', x, 0.3, z).soft(0.78, 0.16, 0.72, c, x, 0.55, z, 0.07).soft(0.72, 0.72, 0.13, c, x, 0.99, z + 0.36 * back, 0.06);
}
const sheet = (k, x, y, z, a, s = 1) => { k.box(0.36 * s, 0.01, 0.48 * s, '#fbfaf3', x, y, z, { rot: [0, a, 0] }); };
function plant(k, x, y, z, s, n) {
  k.tube(0.34, 0.26, 0.5, '#d9693f', x, y + 0.25 * s, z, { scale: [s, s, s] }).tube(0.3, 0.3, 0.03, '#3a261c', x, y + 0.5 * s, z, { scale: [s, s, s] });
  for (let l = 0; l < 3; l++) for (let i = 0; i < n; i++) { const a = i / n * 6.283 + l * 0.4, t = 0.3 + l * 0.42, d = s * (1.05 - l * 0.14); k.at(x, y + 0.5 * s, z, o => o.ball(0.25, ['#1f7a4a', '#35a05c', '#63c878'][l], 0.5 * d, 0, 0, { scale: [2 * d, 0.18, 0.66 * d] }), [0, a, t]); }
}
function carton(k, x, y, z, w, h, d, i = 0) { k.box(w, h, d, ['#b98549', '#c99a5e', '#ad7a42'][i % 3], x, y + h / 2, z).box(Math.min(0.12, w * 0.2), h + 0.01, d + 0.01, '#e8cf9c', x, y + h / 2, z).box(w * 0.28, h * 0.3, 0.02, '#ffffff', x + w * 0.27, y + h * 0.45, z + d / 2 + 0.005); }

// --- Meubles : k est placé au centre du meuble, w et d sont sa largeur et sa profondeur
let desks = 0;
const MAKE = {
  desk(k, w, d) {
    const n = desks++, c = ['#e8794f', '#5a76d8', '#e8ac3a', '#3aa983'][n % 4];
    k.soft(w, 0.12, d, '#d8a469', 0, 0.98, 0, 0.04); for (const u of [-1, 0, 1]) k.box(0.1, 0.92, d - 0.2, '#e9edf4', u * (w / 2 - 0.12), 0.46, 0);
    k.soft(w + 0.1, 1.6, 0.14, c, 0, 0.8, -d / 2, 0.05).box(w + 0.14, 0.07, 0.18, '#e9edf4', 0, 1.62, -d / 2);
    for (let i = 0; i < 6; i++) k.box(0.2, 0.2, 0.015, ['#ffe14d', '#ff9ec4', '#ffffff', '#9ff0c2'][(i + n) % 4], -w / 2 + 0.3 + i * 0.75, 1.38 + i % 2 * 0.08, -d / 2 + 0.08, { rot: [0, 0, (i % 3 - 1) * 0.12] });
    for (const [i, u] of [-1.1, 1.1].entries()) {
      screen(k, u, 1.04, -0.45, (n + i) % 3); k.soft(0.95, 0.05, 0.32, '#2a3040', u, 1.07, 0.3, 0.02).box(0.86, 0.03, 0.24, '#c3cddd', u, 1.095, 0.3); for (let r = 1; r < 3; r++) k.box(0.86, 0.032, 0.012, '#7f8ba0', u, 1.096, 0.18 + r * 0.08);
      k.ball(0.09, '#f2f4fa', u + 0.66, 1.07, 0.32, { scale: [1, 0.55, 1.3] }); sheet(k, u - 0.75, 1.05, 0.35, 0.3 - i); mug(k, u + 0.75, 1.04, -0.15, ['#ff5d52', '#ffffff', '#ffd23f'][(n + i) % 3]); chair(k, u, 1.45, '#3c4a78');
    }
    if (n % 2) plant(k, 0, 1.04, -0.5, 0.42, 6);
  },
  table(k, w, d) {
    k.soft(w, 0.16, d, '#a8683c', 0, 1, 0, 0.075); for (const s of [-1, 1]) k.box(0.5, 0.92, d - 1, '#5b3a25', s * 2.2, 0.46, 0);
    screen(k, -2, 1.08, -0.5, 1); screen(k, 2, 1.08, -0.5, 0); for (const [x, z, a] of [[-0.6, 0, 0.3], [-0.2, 0.3, -0.3], [0.9, 0.8, 0.6]]) sheet(k, x, 1.09, z, a);
    k.tube(0.32, 0.38, 0.1, '#262c3c', 0.2, 1.13, 0.5).tube(0.06, 0.06, 0.02, '#49e08a', 0.2, 1.19, 0.5, { glow: true }); mug(k, -1.1, 1.08, 0.7, '#ffffff'); mug(k, 1.9, 1.08, 0.7, '#ffd23f');
    for (const u of [-2.4, -0.8, 0.8, 2.4]) { chair(k, u, 2.05, '#c9454f'); chair(k, u, -2.05, '#c9454f', -1); }
  },
  plant(k) { plant(k, 0, 0, 0, 1.2, 9); },
  printer(k, w, d) {
    k.soft(w, 1.25, d, '#e4e9f2', 0, 0.63, 0, 0.07).soft(w - 0.35, 0.3, d - 0.3, '#3a4358', 0, 1.36, -0.05, 0.05).box(0.4, 0.04, 0.3, '#62e0ff', 0.5, 1.53, 0.35, { glow: true });
    for (const y of [0.35, 0.7]) k.box(w - 0.3, 0.05, 0.04, '#7d889c', 0, y, d / 2); sheet(k, -0.15, 1.53, 0.15, 0);
  },
  coffee(k, w, d) {
    k.soft(w, 1, d, '#d8a469', 0, 0.5, 0, 0.05).soft(0.85, 0.9, 0.75, '#d6424e', -0.35, 1.45, -0.2, 0.07).box(0.6, 0.4, 0.06, '#1c1420', -0.35, 1.32, 0.18).box(0.2, 0.08, 0.03, '#ffd23f', -0.35, 1.7, 0.18, { glow: true });
    mug(k, -0.35, 1.12, 0.32, '#ffffff'); for (let i = 0; i < 3; i++) mug(k, 0.45, 1, -0.4 + i * 0.35, ['#ffffff', '#7fd0ff', '#ffd23f'][i]);
  },
  rack(k, w, d) { // montants bleus, lisses orange, cartons et bacs sur deux niveaux
    for (let i = 0; i <= 4; i++) for (const s of [-1, 1]) k.box(0.14, 2.3, 0.14, '#2a4d86', -w / 2 + 0.07 + i * (w - 0.14) / 4, 1.15, s * (d / 2 - 0.07));
    for (const y of [0.12, 1.12]) { for (const s of [-1, 1]) k.box(w, 0.14, 0.08, '#f07a2a', 0, y, s * (d / 2 - 0.05)); k.box(w - 0.2, 0.05, d - 0.2, '#b48a58', 0, y + 0.06, 0); }
    for (const y of [0.21, 1.21]) for (let u = -w / 2 + 0.25, i = Math.floor(rnd() * 9); u < w / 2 - 0.8; i++) {
      const cw = 0.7 + i * 17 % 7 / 10, ch = 0.45 + i * 11 % 4 / 10; if (i % 9 !== 4) i % 5 === 3 ? k.soft(cw, 0.45, d - 0.5, '#3f6fb5', u + cw / 2, y + 0.23, 0, 0.05).box(cw * 0.5, 0.16, 0.02, '#ffffff', u + cw / 2, y + 0.25, d / 2 - 0.24) : carton(k, u + cw / 2, y, (i % 3 - 1) * 0.1, cw, ch, d - 0.6, i);
      u += cw + 0.12;
    }
  },
  conveyor(k, w, d) {
    k.box(w, 0.14, d, '#8d989e', 0, 0.62, 0).box(w - 0.45, 0.06, d - 0.2, '#2f373c', 0, 0.7, 0); for (const s of [-1, 1]) k.box(0.14, 0.3, d, '#e3b72f', s * (w / 2 - 0.07), 0.72, 0);
    for (let v = -d / 2 + 0.25; v < d / 2; v += 0.4) k.tube(0.08, 0.08, w - 0.4, '#8b979e', 0, 0.71, v, { rot: [0, 0, 1.57] }); for (let v = -d / 2 + 0.4; v < d / 2; v += 2.6) for (const s of [-1, 1]) k.box(0.14, 0.6, 0.14, '#59656c', s * (w / 2 - 0.15), 0.3, v);
    for (const [i, v] of [40, 150, 300, 430].entries()) carton(k, 0, 0.8, v / U + 0.55 - d / 2, 1.05, 0.6 + i % 2 * 0.25, 0.95, i);
  },
  pallet(k, w, d) {
    for (let i = 0; i < 5; i++) k.box(w, 0.08, d / 5 - 0.08, '#c69a62', 0, 0.26, -d / 2 + (i + 0.5) * d / 5); for (const u of [-1, 0, 1]) k.box(0.2, 0.2, d, '#a57c48', u * (w / 2 - 0.12), 0.11, 0);
    carton(k, -0.42, 0.3, -0.42, 0.78, 0.62, 0.78, 0); carton(k, 0.42, 0.3, -0.42, 0.78, 0.5, 0.78, 1); carton(k, -0.42, 0.3, 0.42, 0.78, 0.7, 0.78, 2); carton(k, 0.42, 0.3, 0.42, 0.78, 0.62, 0.78, 0); carton(k, -0.05, 1, -0.1, 0.8, 0.5, 0.8, 1);
  },
  forklift(k) {
    k.soft(1.6, 0.7, 1.5, '#f0a51e', -0.55, 0.7, 0, 0.12).soft(0.5, 0.75, 1.4, '#3a4147', -1.1, 0.85, 0, 0.1).soft(0.6, 0.18, 0.7, '#20262b', -0.45, 1.1, 0, 0.06).soft(0.14, 0.6, 0.7, '#20262b', -0.75, 1.4, 0, 0.05);
    for (const x of [-1.1, 0.15]) for (const z of [-0.6, 0.6]) k.box(0.07, 1.1, 0.07, '#20262b', x, 1.6, z); k.box(1.4, 0.07, 1.35, '#f0a51e', -0.48, 2.15, 0).ball(0.1, '#ff8a1f', -0.4, 2.25, 0, { glow: true });
    for (const z of [-0.4, 0.4]) k.box(0.1, 2.2, 0.12, '#20262b', 0.45, 1.15, z).box(1.1, 0.06, 0.18, '#c9ced1', 0.95, 0.12, z); k.box(0.08, 0.5, 1, '#59656c', 0.5, 0.45, 0);
    for (const x of [-1.05, 0.05]) for (const z of [-0.72, 0.72]) k.tube(0.3, 0.3, 0.22, '#14181b', x, 0.3, z, { rot: [1.57, 0, 0] }).tube(0.13, 0.13, 0.24, '#c9ced1', x, 0.3, z, { rot: [1.57, 0, 0] });
  },
  wall(k, w, d) { k.box(w, 1.7, d, '#dfe5ea', 0, 0.85, 0).box(w + 0.04, 0.1, d + 0.06, '#3f8f9c', 0, 1.72, 0).box(w + 0.02, 0.2, d + 0.03, '#8b99a0', 0, 0.1, 0); },
  bench(k, w, d) { // établi du SAV : PDA ouverts, tapis bleu, outils
    k.soft(w, 0.12, d, '#c9ced1', 0, 0.95, 0, 0.04).box(w - 0.6, 0.02, d - 0.5, '#2f6fae', 0, 1.02, 0); for (const s of [-1, 1]) k.box(0.14, 0.9, d - 0.2, '#6d7a82', s * (w / 2 - 0.2), 0.45, 0); k.soft(w, 0.9, 0.08, '#7d8b94', 0, 1.45, -d / 2 + 0.05, 0.03);
    for (const [i, x] of [-2, -0.4, 1.2].entries()) k.at(x, 1.06, 0.1, p => { p.soft(0.55, 0.1, 0.95, '#20262b', 0, 0, 0, 0.04).box(0.42, 0.02, 0.4, i === 1 ? '#ff6b57' : '#7fd0f0', 0, 0.055, -0.18, { glow: true }); for (let j = 0; j < 6; j++) p.box(0.09, 0.03, 0.08, '#9fb0b8', (j % 3 - 1) * 0.14, 0.055, 0.14 + (j / 3 | 0) * 0.14); }, [0, 0.15 - i * 0.12, 0]);
    k.box(0.08, 0.05, 0.7, '#e8872a', -1.2, 1.06, 0.1).box(0.08, 0.05, 0.6, '#c8402f', 0.4, 1.06, 0.1); for (let i = 0; i < 6; i++) k.box(0.07, 0.4, 0.05, ['#e8872a', '#c9ced1', '#c8402f'][i % 3], -2 + i * 0.35, 1.55, -d / 2 + 0.12); mug(k, 2.4, 1.02, 0.2, '#ffffff');
  },
};

function walls(k, office) {
  const c = office ? '#e8dcc6' : '#aab4ba', base = office ? '#8a5f42' : '#e3b72f', trim = office ? '#5a76d8' : '#2a4d86';
  k.box(W + 1, 3.4, 0.5, c, W / 2, 1.7, -0.25).box(W + 1, 0.3, 0.56, base, W / 2, 0.15, -0.25).box(W + 1, 0.12, 0.62, trim, W / 2, 3.42, -0.25);
  for (const x of [-0.25, W + 0.25]) k.box(0.5, 2, H + 1, c, x, 1, H / 2).box(0.62, 0.12, H + 1, trim, x, 2.04, H / 2).box(0.56, 0.3, H + 1, base, x, 0.15, H / 2);
  k.box(W + 1, 0.5, 0.5, c, W / 2, 0.25, H + 0.25).box(W + 1, 0.1, 0.6, trim, W / 2, 0.54, H + 0.25);
  if (office) for (let i = 0; i < 9; i++) { // fenêtres, tableaux et affiches
    const x = 4 + i * 6.5;
    if (i % 3 < 2) { k.box(4.2, 2, 0.1, '#ffffff', x, 1.95, 0.02).box(4, 1.8, 0.06, '#9fd8ff', x, 1.95, 0.06, { glow: true }); for (let j = 0; j < 5; j++) k.box(0.55, 0.4 + (i * 7 + j * 5) % 9 / 10, 0.02, '#6f9fd0', x - 1.5 + j * 0.75, 1.27 + (i * 7 + j * 5) % 9 / 20, 0.1, { glow: true }); k.box(0.08, 1.8, 0.06, '#ffffff', x, 1.95, 0.12); }
    else { k.soft(3, 1.7, 0.1, '#f8f9fb', x, 1.95, 0.04, 0.03); for (let j = 0; j < 4; j++) k.box(0.35, 0.35, 0.03, ['#ffe14d', '#ff9ec4', '#9ff0c2', '#7fd0ff'][j], x - 1 + j * 0.6, 2.2 - j % 2 * 0.5, 0.1); k.box(1.1, 0.05, 0.03, '#d23b2d', x + 0.5, 1.45, 0.1, { rot: [0, 0, 0.15] }); }
  } else {
    for (let i = 0; i < 9; i++) k.box(0.3, 3.4, 0.3, '#7f8b92', 3 + i * 7, 1.7, 0.1);
    for (let i = 0; i < 8; i++) k.box(3.4, 0.7, 0.06, i % 2 ? '#f2c21f' : '#d23b2d', 6.5 + i * 7, 2.4, 0.05).box(3, 0.1, 0.03, '#ffffff', 6.5 + i * 7, 2.4, 0.1);
    for (const x of [240, 640, 1040, 1440]) { const u = x / U; k.box(5.4, 0.9, 0.3, '#2f373c', u, 0.45, H + 0.1); for (const s of [-1, 1]) for (let j = 0; j < 4; j++) k.box(0.4, 0.24, 0.42, j % 2 ? '#20262b' : '#f2c21f', u + s * 2.8, 0.12 + j * 0.24, H - 0.05); }
  }
}

// ground : le sol peint de la carte (marquages de l'entrepôt), réutilisé comme texture.
export function buildMap({ key, obstacles }, ground) {
  seed = 5; desks = 0;
  const office = key === 'bureau', k = new Kit(), group = new T.Group();
  walls(k, office);
  for (const { kind, x, y, w, h } of obstacles) k.at((x + w / 2) / U, 0, (y + h / 2) / U, m => MAKE[kind](m, w / U, h / U));
  for (let i = 0; i < 70; i++) { const x = 1 + rnd() * (W - 2), z = 1 + rnd() * (H - 2); sheet(k, x, 0.02 + i * 0.0002, z, rnd() * 6, 0.85); }
  for (let i = 0; i < 16; i++) { const x = 2 + rnd() * (W - 4), z = 2 + rnd() * (H - 4), s = 0.6 + rnd() * 0.5; for (let j = 0; j < 7; j++) { const d = j ? 0.75 * s : 0, q = j ? 0.3 + j % 3 * 0.25 : 1.5; k.ball(0.4, '#79d447', x + Math.cos(j * 2.2 + i) * d, 0.01, z + Math.sin(j * 2.2 + i) * d * 0.7, { scale: [q * s, 0.08, q * s * 0.8] }); } }
  const solid = new T.Mesh(k.build(), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 })), glow = new T.Mesh(k.build('glow'), new T.MeshBasicMaterial({ vertexColors: true }));
  solid.castShadow = solid.receiveShadow = true;
  const flat = (w, h, map, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map, roughness: 0.9 })); m.position.set(x, y, z); m.receiveShadow = true; group.add(m); };
  if (office) { flat(W, H, carpet(), W / 2, 0, H / 2); flat(11.2, 7.2, parquet(), 1200 / U, 0.012, 800 / U); }
  else flat(W, H, paint(WORLD.w, WORLD.h, g => { ground(g); speckle(g, WORLD.w, WORLD.h, 90000); }), W / 2, 0, H / 2);
  group.add(solid, glow); group.userData.glow = glow;
  return group;
}
