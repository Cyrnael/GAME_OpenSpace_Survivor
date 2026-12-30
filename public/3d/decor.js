// Les trois cartes en relief : murs, meubles et objets, fondus en une seule géométrie par carte.
import { LANES, DOCKS } from '../../src/maps.js';
import { TRACKS, PORTS, BELT, under } from '../../src/belts.js';
import { PORT, CRATE } from '../../src/story-depot.js';
import * as T from 'three';
import { Kit } from './kit.js';
import { mug, COLD_TAG } from './people.js';
import { WORLD } from '../../src/shared.js';
import { tiles, matter, ground as shade, contact } from './look.js';

export const U = 40; // une unité 3D = 40 points du jeu
let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const W = WORLD.w / U, H = WORLD.h / U;

export function paint(w, h, draw, repeat) {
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
const lawn = () => paint(256, 256, g => { g.fillStyle = '#6fae5c'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 5000; i++) { g.fillStyle = rnd() > 0.5 ? '#86c46e55' : '#4f8f4655'; g.fillRect(rnd() * 256, rnd() * 256, 2, 5); } }, [28, 24]);
export const drift = () => paint(256, 256, g => { g.fillStyle = '#e8f1f6'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { g.fillStyle = rnd() > 0.5 ? '#ffffff88' : '#c3d8e455'; g.fillRect(rnd() * 256, rnd() * 256, 6, 3); } }, [28, 24]);
const parquet = () => paint(1320, 840, g => {
  g.scale(1.5, 1.5); g.fillStyle = '#6b4427'; g.fillRect(0, 0, 880, 560);
  for (let r = 0; r < 14; r++) for (let k = -1; k < 7; k++) { // lames veinées, avec quelques nœuds
    const x = k * 150 + r % 3 * 50, y = r * 40, tone = 47 + rnd() * 12; g.fillStyle = `hsl(${26 + rnd() * 6} ${42 + rnd() * 9}% ${tone}%)`; g.fillRect(x, y, 148.6, 38.8); g.save(); g.beginPath(); g.rect(x, y, 148.6, 38.8); g.clip();
    for (let j = 0; j < 7; j++) { const v = y + 3 + rnd() * 34, bow = (rnd() - 0.5) * 9; g.strokeStyle = rnd() > 0.35 ? '#5a341a2e' : '#ffe2b52b'; g.lineWidth = 0.6 + rnd() * 1.3; g.beginPath(); g.moveTo(x, v); g.quadraticCurveTo(x + 75, v + bow, x + 149, v + (rnd() - 0.5) * 4); g.stroke(); }
    if (rnd() > 0.72) { const u = x + 20 + rnd() * 110, v = y + 10 + rnd() * 18; for (const [q, c] of [[6, '#5a341a26'], [3.4, '#5a341a4d'], [1.6, '#3f2412a0']]) { g.fillStyle = c; g.beginPath(); g.ellipse(u, v, q * 1.7, q, 0, 0, 7); g.fill(); } }
    g.fillStyle = '#ffffff1f'; g.fillRect(x, y, 148.6, 1.4); g.restore();
  }
});
// Tapis des îlots de bureaux, taches d'usure et ombres sous les meubles, par-dessus la moquette.
const RUGS = [['#8d8577', '#b7ad9b'], ['#3d4c63', '#62748f'], ['#75697d', '#988ba1'], ['#66706f', '#8b9695']]; // tons sourds : les couleurs vives sont réservées aux signaux
const comfort = obstacles => paint(1800, 1200, g => {
  const k = 0.75; g.scale(k, k);
  for (let i = 0; i < 46; i++) { const x = rnd() * WORLD.w, y = rnd() * WORLD.h, r = 60 + rnd() * 150, q = g.createRadialGradient(x, y, 0, x, y, r), c = i % 2 ? '255,255,255' : '10,20,45'; q.addColorStop(0, `rgba(${c},.075)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  let n = 0; for (const f of obstacles) if (f.kind === 'desk') {
    const [c, edge] = RUGS[(n * 3 + (n >> 2)) % 4], x = f.x - 26, y = f.y - 14, w = f.w + 52, h = f.h + 98; n++;
    g.globalAlpha = 0.9; g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, 16); g.fill(); g.strokeStyle = edge; g.lineWidth = 4; g.beginPath(); g.roundRect(x + 9, y + 9, w - 18, h - 18, 10); g.stroke();
    g.globalAlpha = 0.16; g.lineWidth = 1.6; g.beginPath(); for (let u = x + 22; u < x + w - 14; u += 8) { g.moveTo(u, y + 16); g.lineTo(u, y + h - 16); } g.stroke(); g.globalAlpha = 1;
  }
  g.setTransform(1, 0, 0, 1, 0, 0); contact(g, [...obstacles.filter(f => f.kind !== 'plant'), ...obstacles.filter(f => f.kind === 'plant').map(f => ({ x: f.x + f.w / 2, y: f.y + f.h / 2, round: f.w * 0.36 }))], k, 0.55);
  contact(g, obstacles.filter(f => f.kind === 'desk').flatMap(f => [-1, 1].map(s => ({ x: f.x + f.w / 2 + s * 44, y: f.y + f.h / 2 + 60, round: 13 }))), k, 0.4);
});
// Usure peinte sur un sol dur : auréoles, traces de pneus, fissures, peinture écaillée, puis ombres du mobilier.
function worn(g, obstacles, cold) {
  const spots = cold ? ['255,255,255', '70,120,165'] : ['255,255,250', '30,34,44', '96,78,52'];
  for (let i = 0; i < 130; i++) { const x = rnd() * WORLD.w, y = rnd() * WORLD.h, r = 30 + rnd() * 150, q = g.createRadialGradient(x, y, r * 0.1, x, y, r); q.addColorStop(0, `rgba(${spots[i % spots.length]},${cold ? 0.16 : 0.1})`); q.addColorStop(1, `rgba(${spots[i % spots.length]},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  g.lineCap = 'round';
  for (let i = 0; i < 26; i++) { // deux roues qui tournent
    const x = rnd() * WORLD.w, y = rnd() * WORLD.h, a = rnd() * 6.3, r = 140 + rnd() * 300, from = rnd() * 6.3, to = from + 0.5 + rnd() * 0.9; g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = cold ? '#4f86ad' : '#23262c'; g.lineWidth = cold ? 9 : 7;
    for (const [d, al] of [[0, 0.13], [26, 0.1]]) { g.globalAlpha = al; g.setLineDash(cold ? [5, 4] : []); g.beginPath(); g.arc(0, 0, r + d, from, to); g.stroke(); } g.restore();
  }
  if (!cold) {
    for (let i = 0; i < 38; i++) { let x = rnd() * WORLD.w, y = rnd() * WORLD.h, a = rnd() * 6.3; const pts = [[x, y]]; for (let j = 0; j < 7; j++) { a += (rnd() - 0.5) * 1.5; x += Math.cos(a) * (8 + rnd() * 20); y += Math.sin(a) * (8 + rnd() * 20); pts.push([x, y]); } for (const [o, c, w] of [[1.6, '#ffffff30', 1.4], [0, '#2b2e35a0', 1.6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([u, v], j) => j ? g.lineTo(u, v + o) : g.moveTo(u, v + o)); g.stroke(); } }
    for (let i = 0; i < 15000; i++) { const x = rnd() * WORLD.w, y = rnd() * WORLD.h; g.fillStyle = '#868a8858'; g.beginPath(); g.ellipse(x, y, 1 + rnd() * 4, 0.8 + rnd() * 2, rnd() * 3, 0, 7); g.fill(); }
  }
  g.lineCap = 'butt'; contact(g, obstacles.filter(f => f.kind !== 'ice'), 1, cold ? 0.42 : 0.55);
}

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
export const MAKE = {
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
    else { k.tube(0.15, 0.17, 0.04, '#2b3242', 0.02, 1.06, -0.45).tube(0.022, 0.022, 0.52, '#8790a5', -0.04, 1.31, -0.48, { rot: [0, 0, 0.16] }).tube(0.022, 0.022, 0.42, '#8790a5', 0.07, 1.63, -0.42, { rot: [0.4, 0, -0.9] }).cone(0.17, 0.2, c, 0.23, 1.68, -0.32, { rot: [0.35, 0, -0.35] }).ball(0.075, '#fff0b8', 0.25, 1.6, -0.29, { glow: true }); } // lampe d'architecte
    k.at(0, 0, 0, q => { // classeurs, bouteille, cadre photo, casque, veste oubliée : jamais deux bureaux pareils
      const side = n % 3 - 1; for (let i = 0; i < 4; i++) q.box(0.085, 0.36 + i % 2 * 0.05, 0.3, ['#d6424e', '#4d8fe0', '#e9edf4', '#e8ac3a', '#3aa983'][(i + n) % 5], -w / 2 + 0.24 + i * 0.1, 1.23 + i % 2 * 0.025, -d / 2 + 0.32).box(0.05, 0.1, 0.012, '#ffffff', -w / 2 + 0.24 + i * 0.1, 1.27, -d / 2 + 0.475);
      if (side) q.tube(0.055, 0.06, 0.26, '#8fd3ee', w / 2 - 0.22, 1.17, -0.1).tube(0.03, 0.03, 0.06, '#ffffff', w / 2 - 0.22, 1.33, -0.1); else q.ring(0.13, 0.03, '#20242f', w / 2 - 0.26, 1.1, 0.02, { rot: [1.45, 0.3, 0] }).ball(0.06, '#d6424e', w / 2 - 0.39, 1.1, 0.05).ball(0.06, '#d6424e', w / 2 - 0.13, 1.1, 0.0);
      if (n % 3 === 1) q.at(0.36, 1.17, -0.62, f => f.box(0.26, 0.24, 0.03, '#5b3a25').box(0.2, 0.18, 0.01, '#bfe3f7', 0, 0, 0.02).ball(0.045, '#f0bd95', -0.03, -0.01, 0.025, { scale: [1, 1, 0.3] }), [-0.2, -0.2, 0]);
      if (n % 3 === 2) { q.tube(0.17, 0.17, 0.025, '#ffffff', -0.42, 1.055, 0.36).ring(0.075, 0.045, '#e58aa9', -0.42, 1.1, 0.36, { rot: [1.57, 0, 0] }); }
      if (n % 4 === 0) q.soft(0.8, 0.62, 0.2, ['#8a4b3c', '#3f6b57', '#a97a3a'][(n >> 2) % 3], -1.1, 1.06, 1.83, 0.07).soft(0.84, 0.16, 0.26, ['#8a4b3c', '#3f6b57', '#a97a3a'][(n >> 2) % 3], -1.1, 1.35, 1.82, 0.06);
      q.tube(0.17, 0.13, 0.36, '#4a5468', 0.05, 0.18, 0.55).ball(0.1, '#fbfaf3', 0.05, 0.37, 0.55).ball(0.07, '#f4efe0', 0.12, 0.36, 0.5); // corbeille
      for (const u of [-1.1, 1.1]) q.box(0.03, 0.8, 0.03, '#20242f', u, 0.55, -d / 2 + 0.16).box(0.4, 0.06, 0.12, '#e9edf4', u, 0.09, -d / 2 + 0.24);
    });
  },
  table(k, w, d) {
    k.soft(w, 0.16, d, '#a8683c', 0, 1, 0, 0.075); for (const s of [-1, 1]) k.box(0.5, 0.92, d - 1, '#5b3a25', s * 2.2, 0.46, 0);
    screen(k, -2, 1.08, -0.5, 1); screen(k, 2, 1.08, -0.5, 0); for (const [x, z, a] of [[-0.6, 0, 0.3], [-0.2, 0.3, -0.3], [0.9, 0.8, 0.6]]) sheet(k, x, 1.09, z, a);
    for (const [x, z, c] of [[-2.9, 0.62, '#d6424e'], [2.95, 0.55, '#4d8fe0'], [-1.6, -0.7, '#3aa983']]) k.box(0.42, 0.05, 0.56, c, x, 1.11, z, { rot: [0, x, 0] }).box(0.36, 0.052, 0.03, '#ffffff', x, 1.112, z, { rot: [0, x, 0] }); k.tube(0.13, 0.1, 0.34, '#bfe6f5', 1.25, 1.25, -0.3).tube(0.3, 0.3, 0.02, '#ffffff', -0.9, 1.09, -0.45); for (let i = 0; i < 4; i++) k.ball(0.1, '#d99a4e', -0.9 + Math.cos(i * 1.6) * 0.14, 1.14, -0.45 + Math.sin(i * 1.6) * 0.14, { scale: [1.3, 0.7, 0.8] });
    k.tube(0.32, 0.38, 0.1, '#262c3c', 0.2, 1.13, 0.5).tube(0.06, 0.06, 0.02, '#49e08a', 0.2, 1.19, 0.5, { glow: true }); mug(k, -1.1, 1.08, 0.7, '#ffffff'); mug(k, 1.9, 1.08, 0.7, '#ffd23f');
    for (const u of [-2.4, -0.8, 0.8, 2.4]) { chair(k, u, 2.05, '#c9454f'); chair(k, u, -2.05, '#c9454f', -1); }
  },
  plant(k) { plant(k, 0, 0, 0, 1.2, 9); },
  printer(k, w, d) {
    k.soft(w, 1.25, d, '#e4e9f2', 0, 0.63, 0, 0.07).soft(w - 0.35, 0.3, d - 0.3, '#3a4358', 0, 1.36, -0.05, 0.05).box(0.4, 0.04, 0.3, '#62e0ff', 0.5, 1.53, 0.35, { glow: true });
    for (const y of [0.35, 0.7]) k.box(w - 0.3, 0.05, 0.04, '#7d889c', 0, y, d / 2).box(0.3, 0.05, 0.05, '#2f3747', 0, y + 0.11, d / 2 + 0.01); k.box(0.7, 0.03, 0.5, '#c3cddd', -w / 2 + 0.2, 1.12, 0, { rot: [0, 0, -0.25] }).ball(0.05, '#3ddc84', 0.78, 1.53, 0.35, { glow: true }).box(0.62, 0.3, 0.42, '#fbfaf3', w / 2 - 0.36, 0.16, d / 2 + 0.02).box(0.64, 0.1, 0.43, '#4d8fe0', w / 2 - 0.36, 0.16, d / 2 + 0.022); sheet(k, -0.15, 1.53, 0.15, 0);
  },
  coffee(k, w, d) {
    k.soft(w, 1, d, '#d8a469', 0, 0.5, 0, 0.05).soft(0.85, 0.9, 0.75, '#d6424e', -0.35, 1.45, -0.2, 0.07).box(0.6, 0.4, 0.06, '#1c1420', -0.35, 1.32, 0.18).box(0.2, 0.08, 0.03, '#ffd23f', -0.35, 1.7, 0.18, { glow: true });
    mug(k, -0.35, 1.12, 0.32, '#ffffff'); for (let i = 0; i < 3; i++) mug(k, 0.45, 1, -0.4 + i * 0.35, ['#ffffff', '#7fd0ff', '#ffd23f'][i]);
  },
  rack(k, w, d) { // montants bleus, lisses orange, cartons et bacs sur deux niveaux
    for (let i = 0; i <= 4; i++) for (const s of [-1, 1]) k.box(0.14, 2.3, 0.14, '#2a4d86', -w / 2 + 0.07 + i * (w - 0.14) / 4, 1.15, s * (d / 2 - 0.07));
    for (const y of [0.12, 1.12]) { for (const s of [-1, 1]) k.box(w, 0.14, 0.08, '#f07a2a', 0, y, s * (d / 2 - 0.05)); k.box(w - 0.2, 0.05, d - 0.2, '#b48a58', 0, y + 0.06, 0); }
    for (const y of [0.21, 1.21]) for (let u = -w / 2 + 0.25, i = Math.floor(rnd() * 9); u < w / 2 - 0.8; i++) {
      const cw = 0.7 + i * 17 % 7 / 10, ch = 0.45 + i * 11 % 4 / 10; if (i % 9 !== 4 && u + cw < w / 2 - 0.1) i % 5 === 3 ? k.soft(cw, 0.45, d - 0.5, '#3f6fb5', u + cw / 2, y + 0.23, 0, 0.05).box(cw * 0.5, 0.16, 0.02, '#ffffff', u + cw / 2, y + 0.25, d / 2 - 0.24) : carton(k, u + cw / 2, y, (i % 3 - 1) * 0.1, cw, ch, d - 0.6, i);
      if (i % 9 !== 4 && u + cw < w / 2 - 0.1) {
        k.box(cw + 0.04, 0.05, d - 0.4, '#a57c48', u + cw / 2, y - 0.005, 0); if (i % 5 !== 3 && i % 4 === 1) k.box(cw + 0.015, ch * 0.62, d - 0.585, '#d3e9f2', u + cw / 2, y + ch * 0.42, (i % 3 - 1) * 0.1); // palette, et film étirable
        if (i % 7 === 2) k.box(cw * 0.55, 0.26, d * 0.42, ['#c99a5e', '#b98549'][i % 2], u + cw * 0.45, y + ch + 0.13, 0.06, { rot: [0, 0.2, 0] });
      }
      u += cw + 0.12;
    }
    for (const y of [0.12, 1.12]) for (let i = 0; i < 4; i++) { const x = -w / 2 + (i + 0.5) * w / 4; k.box(0.42, 0.13, 0.015, '#ffffff', x, y, d / 2 - 0.005); for (let j = 0; j < 7; j++) k.box(0.014 + j % 3 * 0.01, 0.085, 0.006, '#14181b', x - 0.15 + j * 0.05, y, d / 2 + 0.006); } // étiquettes d'emplacement
    for (const s of [-1, 1]) { k.box(0.2, 0.5, 0.2, '#f2c21f', s * (w / 2 - 0.05), 0.25, d / 2 + 0.02).box(0.21, 0.1, 0.21, '#20262b', s * (w / 2 - 0.05), 0.3, d / 2 + 0.02); }
  },
  frozen(k, w, d) { // rack givré : acier clair, bacs et cartons bleutés, neige dessus et stalactites
    if (d > w) return void k.at(0, 0, 0, m => MAKE.frozen(m, d, w), [0, Math.PI / 2, 0]);
    for (let i = 0; i <= 4; i++) for (const s of [-1, 1]) k.box(0.14, 2.3, 0.14, '#4f7ba0', -w / 2 + 0.07 + i * (w - 0.14) / 4, 1.15, s * (d / 2 - 0.07));
    for (const y of [0.12, 1.12, 2.2]) { for (const s of [-1, 1]) k.box(w, 0.14, 0.08, '#8fb9d6', 0, y, s * (d / 2 - 0.05)); k.box(w - 0.2, 0.05, d - 0.2, '#dbe9f2', 0, y + 0.06, 0); }
    for (const y of [0.21, 1.21]) for (let u = -w / 2 + 0.25, i = Math.floor(rnd() * 9); u < w / 2 - 0.8; i++) {
      const cw = 0.7 + i * 17 % 7 / 10, ch = 0.42 + i * 11 % 4 / 10; if (i % 9 !== 4 && u + cw < w / 2 - 0.1) {
        const c = ['#cfe6f4', '#3f8fc9', '#ffffff', '#c7a67c', '#8fd0ea'][i % 5], x = u + cw / 2; k.box(cw, ch, d - 0.55, c, x, y + ch / 2, 0).box(cw * 0.34, 0.16, 0.02, '#ffffff', x + cw * 0.15, y + ch * 0.5, d / 2 - 0.265).box(cw * 0.34, 0.045, 0.022, '#1f6fd6', x + cw * 0.15, y + ch * 0.5 + 0.055, d / 2 - 0.262).box(cw + 0.02, 0.06, d - 0.53, '#ffffff', x, y + ch, 0);
      } u += cw + 0.12;
    }
    for (let u = -w / 2 + 0.3, i = 0; u < w / 2 - 0.1; u += 0.62, i++) k.blob(0.42, 9, i % 4 ? '#ffffff' : '#e3f1fa', u, 2.25, (i % 3 - 1) * 0.36, { scale: [1.3, 0.2 + i % 3 * 0.06, 1.35 + i % 2 * 0.4] }); // neige tassée
    for (let u = -w / 2 + 0.12, i = 0; u < w / 2; u += 0.24, i++) for (const [y, s] of [[2.14, 1], [1.06, 1], [2.14, -1]]) { const l = 0.14 + (i * 7 + y * 5 | 0) % 5 * 0.07; k.cone(0.042, l, '#c9f0ff', u, y - l / 2, s * (d / 2 - 0.02), { rot: [Math.PI, 0, 0], glow: i % 3 === 0 }); }
  },
  ice(k) { // socle de neige ; le bloc de glace et son zombie sont animés (world.js)
    for (let i = 0; i < 9; i++) { const a = i * 0.7; k.blob(0.34, 8, i % 2 ? '#ffffff' : '#dff0fa', Math.cos(a) * 0.72, 0.03, Math.sin(a) * 0.72, { scale: [1.3, 0.5, 1] }); }
  },
  station(k) { // borne de recharge : trois PDA sur leur socle, éclair vert
    k.soft(1.4, 0.24, 1.2, '#2b3a48', 0, 0.12, 0, 0.05).soft(1.2, 1.25, 0.7, '#eef4f8', 0, 0.78, -0.1, 0.08).box(1.22, 0.12, 0.72, '#2fbf71', 0, 1.34, -0.1);
    for (const u of [-0.36, 0, 0.36]) k.at(u, 0.86, 0.3, p => p.soft(0.27, 0.5, 0.1, '#20262b', 0, 0, 0, 0.03).box(0.2, 0.26, 0.02, '#58f09a', 0, 0.07, 0.055, { glow: true }), [-0.2, 0, 0]);
    k.box(1.15, 0.1, 0.35, '#2b3a48', 0, 0.56, 0.3).tube(0.05, 0.05, 0.8, '#7d8a92', 0, 1.75, -0.1).soft(0.8, 0.8, 0.16, '#17834a', 0, 2.3, -0.1, 0.1);
    k.at(0, 2.3, 0.06, b => b.cone(0.17, 0.5, '#f4ff7a', 0.05, 0.16, 0, { rot: [0, 0, -0.4], glow: true, scale: [1, 1, 0.2] }).cone(0.17, 0.5, '#f4ff7a', -0.05, -0.16, 0, { rot: [0, 0, Math.PI - 0.4], glow: true, scale: [1, 1, 0.2] }), [-0.35, 0, 0]);
  },
  thermal(k, w, d) { // imprimante thermique géante : tête chauffante, voyants, et sa longue étiquette sortie vers l'avant
    k.soft(w, 1.5, d, '#39434d', 0, 0.75, 0, 0.12).soft(w + 0.06, 0.2, d + 0.06, '#ff8a1e', 0, 1.38, 0, 0.06).soft(w - 0.3, 1.1, d - 0.5, '#e9eef2', 0, 1.95, -0.12, 0.16).box(w - 1.4, 0.3, 0.1, '#ffb03a', -0.35, 0.78, d / 2 + 0.01, { glow: true }).box(w - 1.2, 0.08, 0.3, '#20262b', -0.35, 1, d / 2 + 0.08).box(w - 1.2, 0.08, 0.3, '#20262b', -0.35, 0.56, d / 2 + 0.08);
    for (let i = 0; i < 7; i++) k.box(0.34, 0.06, d - 0.9, i % 2 ? '#ff6a1a' : '#ffa53a', -w / 2 + 0.85 + i * 0.55, 2.5, -0.12, { glow: true }).box(0.1, 0.12, d - 0.7, '#59656f', -w / 2 + 0.58 + i * 0.55, 2.52, -0.12); // grille brûlante
    k.soft(0.8, 0.62, 0.1, '#14202b', w / 2 - 0.75, 1.92, d / 2 - 0.35, 0.03).box(0.66, 0.48, 0.02, '#ffcf5a', w / 2 - 0.75, 1.92, d / 2 - 0.29, { glow: true }).box(0.12, 0.3, 0.02, '#d8302a', w / 2 - 0.75, 1.96, d / 2 - 0.275).tube(0.1, 0.1, 0.02, '#d8302a', w / 2 - 0.75, 1.8, d / 2 - 0.275, { rot: [1.57, 0, 0] });
    for (const [i, c] of ['#4bf08a', '#ffd23f', '#ff4a3a'].entries()) k.ball(0.09, c, w / 2 - 0.45, 0.45 + i * 0.28, d / 2 + 0.02, { glow: true });
    for (const s of [-1, 1]) k.tube(0.62, 0.62, 0.12, '#fbf8ee', s * (w / 2 + 0.04), 1.95, -0.12, { rot: [0, 0, 1.57] }).tube(0.24, 0.24, 0.16, '#b98a4a', s * (w / 2 + 0.05), 1.95, -0.12, { rot: [0, 0, 1.57] });
    k.box(w - 1.7, 0.03, 0.55, '#ffffff', -0.35, 0.5, d / 2 + 0.3, { rot: [0.95, 0, 0] });
  },
  wrapper(k) { // filmeuse : socle, plateau et palette déjà à moitié emballée
    k.soft(2.1, 0.22, 2.1, '#39434a', 0, 0.11, 0, 0.05).tube(0.95, 0.95, 0.1, '#8d989e', 0, 0.27, 0); carton(k, -0.24, 0.32, -0.2, 0.62, 0.6, 0.6); carton(k, 0.26, 0.32, 0.18, 0.62, 0.6, 0.6, 1); carton(k, 0, 0.92, 0, 0.7, 0.5, 0.65, 2);
    for (let i = 0; i < 3; i++) k.tube(0.66, 0.68, 0.1, '#dff6ff', 0, 0.5 + i * 0.3, 0, { rot: [0.06, i, 0.05] }); k.box(0.3, 0.5, 0.3, '#f2c21f', 0.85, 0.5, 0.85).box(0.2, 0.12, 0.04, '#49e08a', 0.85, 0.62, 1.01, { glow: true });
  },
  pallet(k, w, d) {
    for (let i = 0; i < 5; i++) k.box(w, 0.08, d / 5 - 0.08, '#c69a62', 0, 0.26, -d / 2 + (i + 0.5) * d / 5); for (const u of [-1, 0, 1]) k.box(0.2, 0.2, d, '#a57c48', u * (w / 2 - 0.12), 0.11, 0);
    carton(k, -0.42, 0.3, -0.42, 0.78, 0.62, 0.78, 0); carton(k, 0.42, 0.3, -0.42, 0.78, 0.5, 0.78, 1); carton(k, -0.42, 0.3, 0.42, 0.78, 0.7, 0.78, 2); carton(k, 0.42, 0.3, 0.42, 0.78, 0.62, 0.78, 0); carton(k, -0.05, 1, -0.1, 0.8, 0.5, 0.8, 1); k.box(1.64, 0.3, 1.64, '#d3e9f2', 0, 0.55, 0); for (const u of [-0.42, 0.42]) k.box(0.05, 0.66, 1.66, '#2b3242', u, 0.62, 0);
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
    if (i % 3 < 2) { for (let j = 0; j < 12; j++) k.box(0.2, 0.56, 0.1, '#f4f1ea', x - 1.27 + j * 0.23, 0.62, 0.1); k.box(2.9, 0.06, 0.13, '#dcd6c9', x, 0.93, 0.1).box(4.5, 0.08, 0.3, '#ffffff', x, 0.98, 0.12); if (i % 2) for (const u of [-1.4, 1.5]) plant(k, x + u, 1.01, 0.16, 0.24, 6); } // radiateur et rebord
    if (i < 8) { const m = x + 3.1; if (i % 4 === 0) { k.tube(0.42, 0.42, 0.08, '#20262b', m, 2.5, 0.06, { rot: [1.57, 0, 0] }).tube(0.36, 0.36, 0.09, '#ffffff', m, 2.5, 0.065, { rot: [1.57, 0, 0] }).box(0.04, 0.24, 0.02, '#20262b', m, 2.6, 0.125).box(0.18, 0.04, 0.02, '#20262b', m + 0.08, 2.5, 0.125); } else if (i % 4 === 2) k.tube(0.13, 0.13, 0.52, '#d8302a', m, 1.15, 0.16).tube(0.05, 0.07, 0.12, '#20262b', m, 1.47, 0.16).box(0.3, 0.3, 0.03, '#d8302a', m, 1.95, 0.03).box(0.1, 0.18, 0.02, '#ffffff', m, 1.95, 0.05); else k.box(0.72, 0.95, 0.05, '#5b3a25', m, 2.1, 0.04).box(0.62, 0.85, 0.03, ['#cfe3d6', '#f0e2c8'][i % 2], m, 2.1, 0.06).box(0.5, 0.26, 0.02, '#6f9f86', m, 1.86, 0.08).tube(0.11, 0.11, 0.02, '#f0b95a', m + 0.12, 2.3, 0.08, { rot: [1.57, 0, 0] }); }
    if (i % 3 === 2) { k.soft(3, 1.7, 0.1, '#f8f9fb', x, 1.95, 0.04, 0.03); for (let j = 0; j < 4; j++) k.box(0.35, 0.35, 0.03, ['#ffe14d', '#ff9ec4', '#9ff0c2', '#7fd0ff'][j], x - 1 + j * 0.6, 2.2 - j % 2 * 0.5, 0.1); k.box(1.1, 0.05, 0.03, '#d23b2d', x + 0.5, 1.45, 0.1, { rot: [0, 0, 0.15] }); }
  } else {
    const free = (u, half) => LANES.every(l => l.axis !== 'y' || Math.abs(l.at / U - u) >= half + 1.4); // rien devant ni derrière une porte
    for (let i = 0; i < 9; i++) if (free(3 + i * 7, 0.15)) k.box(0.3, 3.4, 0.3, '#7f8b92', 3 + i * 7, 1.7, 0.1);
    for (const [y, r, c] of [[3.02, 0.09, '#c8553a'], [3.22, 0.06, '#8d99a9']]) { k.tube(r, r, W, c, W / 2, y, 0.2, { rot: [0, 0, 1.57] }); for (let x = 1.5; x < W; x += 3.5) k.box(0.1, r * 2 + 0.06, 0.24, '#5b666d', x, y, 0.12); } // tuyaux
    for (let i = 0; i < 8; i++) if (free(6.5 + i * 7, 1.7)) { const x = 6.5 + i * 7, m = i % 4; if (m === 0) k.box(1, 1.3, 0.22, '#8b99a0', x, 1.15, 0.12).box(0.9, 1.2, 0.02, '#a9b6bc', x, 1.15, 0.24).box(0.2, 0.2, 0.02, '#f2c21f', x, 1.45, 0.26).ball(0.05, '#49e08a', x + 0.3, 1.5, 0.26, { glow: true }).ball(0.05, '#ffb03a', x + 0.3, 1.36, 0.26, { glow: true }); else if (m === 1) k.tube(0.13, 0.13, 0.52, '#d8302a', x, 1.1, 0.16).tube(0.05, 0.07, 0.12, '#20262b', x, 1.42, 0.16).box(0.5, 0.05, 0.14, '#d8302a', x, 0.82, 0.12); else if (m === 2) k.box(1.7, 1.05, 0.05, '#2f5f8a', x, 1.3, 0.05).box(0.5, 0.34, 0.02, '#ffffff', x - 0.5, 1.5, 0.08).box(0.4, 0.5, 0.02, '#ffe9a8', x + 0.1, 1.34, 0.08).box(0.34, 0.3, 0.02, '#cfe6d5', x + 0.58, 1.5, 0.08); else { k.box(1.6, 0.06, 0.4, '#7d8b94', x, 1.2, 0.2); for (let j = 0; j < 3; j++) k.ball(0.19, ['#f2c21f', '#ffffff', '#f2c21f'][j], x - 0.5 + j * 0.5, 1.3, 0.22, { scale: [1, 0.75, 1.15] }); } } // armoire électrique, extincteur, panneau, casques
    for (let i = 0; i < 8; i++) if (free(6.5 + i * 7, 1.7)) k.box(3.4, 0.7, 0.06, i % 2 ? '#f2c21f' : '#d23b2d', 6.5 + i * 7, 2.4, 0.05).box(3, 0.1, 0.03, '#ffffff', 6.5 + i * 7, 2.4, 0.1);
    // Rebords des convoyeurs ; le tapis lui-même est animé (world.js).
    for (const { parts } of TRACKS) for (const [i, p] of parts.entries()) for (const side of [-1, 1]) {
      const turn = n => { const q = parts[n], o = parts[n - 1]; return q && o ? Math.sign(o.dx * q.dy - o.dy * q.dx) : 0; }, m = BELT.half + 3, from = (turn(i) * side) * m, to = p.len - (turn(i + 1) * side) * m, l = (to - from) / U, c = (from + to) / 2;
      k.box(p.dx ? l : 0.14, 0.16, p.dx ? 0.14 : l, '#e3b72f', (p.x + p.dx * c - p.dy * side * m) / U, 0.08, (p.y + p.dy * c + p.dx * side * m) / U);
    }
    // Passages du transpalette et des convoyeurs dans les murs : rideau sombre et poteaux rayés
    // Le transpalette a des poteaux rayés ; un convoyeur, un cadre jaune uni comme ses rebords.
    for (const { axis, at, end, belt } of [...LANES.flatMap(l => [{ ...l, end: 0 }, { ...l, end: 1 }]), ...PORTS]) {
      const u = at / U, tall = axis === 'y' ? (end ? (belt ? 1.2 : 0.62) : 2.7) : 2.12, v = end ? 0.25 : -0.25;
      k.at(axis === 'y' ? u : end * W, 0, axis === 'y' ? end * H : u, g => {
        g.box(2.3, tall, 0.66, '#23292f', 0, tall / 2, v); for (let i = 0; i < 6; i++) g.box(0.03, tall, 0.68, '#4b565d', -0.95 + i * 0.38, tall / 2, v);
        const n = Math.round(tall / 0.3); for (const s of [-1, 1]) if (belt) g.box(0.2, tall + 0.1, 0.74, '#e3b72f', s * 1.24, tall / 2 + 0.05, v); else for (let j = 0; j < n; j++) g.box(0.2, tall / n, 0.74, j % 2 ? '#20262b' : '#f2c21f', s * 1.24, (j + 0.5) * tall / n, v);
        g.box(2.68, 0.14, 0.76, belt ? '#e3b72f' : '#20262b', 0, tall + 0.07, v);
      }, [0, axis === 'y' ? 0 : Math.PI / 2, 0]);
    }
    for (const x of DOCKS) { const u = x / U; k.box(5.4, 0.9, 0.3, '#2f373c', u, 0.45, H + 0.1); for (const s of [-1, 1]) for (let j = 0; j < 4; j++) k.box(0.4, 0.24, 0.42, j % 2 ? '#20262b' : '#f2c21f', u + s * 2.8, 0.12 + j * 0.24, H - 0.05); }
  }
}

// Chambre froide : panneaux isolants, groupes de froid qui soufflent, portes coulissantes, givre partout.
function coldWalls(k) {
  const c = '#e2edf4', trim = '#2f86c4', base = '#a9cfe4';
  k.box(W + 1, 3.4, 0.5, c, W / 2, 1.7, -0.25).box(W + 1, 0.4, 0.56, base, W / 2, 0.2, -0.25).box(W + 1, 0.14, 0.62, trim, W / 2, 3.42, -0.25);
  for (const x of [-0.25, W + 0.25]) k.box(0.5, 2, H + 1, c, x, 1, H / 2).box(0.62, 0.14, H + 1, trim, x, 2.04, H / 2).box(0.56, 0.4, H + 1, base, x, 0.2, H / 2);
  k.box(W + 1, 0.5, 0.5, c, W / 2, 0.25, H + 0.25).box(W + 1, 0.1, 0.6, trim, W / 2, 0.54, H + 0.25);
  for (let x = 2; x < W; x += 2) k.box(0.04, 3, 0.02, '#b9cfdc', x, 1.8, 0.02);
  for (const x of [8, 22, 38, 52]) { // évaporateurs et leurs ventilateurs
    k.soft(5, 1, 0.8, '#c9d7e0', x, 2.75, 0.4, 0.06); for (const u of [-1.6, 0, 1.6]) k.tube(0.4, 0.4, 0.06, '#24384a', x + u, 2.75, 0.82, { rot: [1.57, 0, 0] }).box(0.7, 0.1, 0.02, '#8fb0c4', x + u, 2.75, 0.86, { rot: [0, 0, u + 0.4] }).box(0.7, 0.1, 0.02, '#8fb0c4', x + u, 2.75, 0.86, { rot: [0, 0, u + 1.97] });
    for (let i = 0; i < 16; i++) { const l = 0.2 + i * 7 % 5 * 0.1; k.cone(0.055, l, '#c9f0ff', x - 2.3 + i * 0.306, 2.25 - l / 2, 0.55, { rot: [Math.PI, 0, 0], glow: i % 3 === 0 }); }
  }
  for (const x of [15, 45]) { // porte isotherme et panneau « −18 °C »
    k.box(3.6, 2.6, 0.16, '#f6fafc', x, 1.3, 0.06).box(3.8, 0.16, 0.24, trim, x, 2.68, 0.08).box(0.14, 1, 0.14, '#59707f', x + 1.4, 1.3, 0.2); for (let j = 0; j < 9; j++) k.box(0.4, 0.2, 0.02, j % 2 ? '#20262b' : '#f2c21f', x - 1.6 + j * 0.4, 0.14, 0.15);
    k.tube(0.08, 0.08, 1.4, '#c9f0ff', x + 2.4, 0.95, 0.2, { rot: [0, 0, 0] }).box(0.5, 0.7, 0.1, '#59707f', x + 2.4, 1.75, 0.08).box(0.36, 0.2, 0.02, '#7fe9ff', x + 2.4, 1.88, 0.14, { glow: true });
    COLD_TAG(k, x - 0.2, 1.65, 0.16, [0, 0, 0], 4.4);
  }
  for (const [y, r, c] of [[2.02, 0.07, '#9cc3d8'], [1.84, 0.05, '#d6e6ef']]) k.tube(r, r, W, c, W / 2, y, 0.1, { rot: [0, 0, 1.57] });
  for (let i = 0; i < 60; i++) { const x = rnd() * W; k.blob(0.4, 7, i % 3 ? '#ffffff' : '#dff0fa', x, 0.03, 0.12 + rnd() * 0.2, { scale: [1 + rnd() * 1.6, 0.4 + rnd() * 0.5, 0.8] }); }
  for (let i = 0; i < 40; i++) for (const x of [0.1, W - 0.1]) k.blob(0.4, 7, i % 3 ? '#ffffff' : '#dff0fa', x, 0.03, rnd() * H, { scale: [0.8, 0.4 + rnd() * 0.5, 1 + rnd() * 1.6] });
  for (let x = 0.2, i = 0; x < W; x += 0.45, i++) if (i % 5) { const l = 0.12 + i * 11 % 6 * 0.05; k.cone(0.045, l, '#c9f0ff', x, 3.34 - l / 2, 0.06, { rot: [Math.PI, 0, 0] }); }
}

// Dehors : ce qu'on voit derrière les murs quand on les longe. Rien de haut juste au sud, pour ne pas cacher les joueurs.
let snow = false; // arbres et buissons enneigés autour de la chambre froide
const tree = (k, x, z, s = 1) => k.at(x, 0, z, t => { t.tube(0.22, 0.3, 1.6, '#7a5236', 0, 0.8, 0); for (const [u, h, v, q, c] of [[0, 2.3, 0, 3.4, '#3f9a55'], [0.6, 1.9, 0.4, 2.4, '#57b566'], [-0.6, 2, 0.2, 2.5, '#348a4b'], [0.1, 3, -0.1, 2.3, '#6cc777']]) t.ball(0.35, snow ? (c > '#5' ? '#ffffff' : '#d3e6f0') : c, u, h, v, { scale: [q, q * 0.85, q] }); }, [0, x * 1.7, 0], s);
const bush = (k, x, z) => { for (let i = 0; i < 3; i++) k.ball(0.31, (snow ? ['#ffffff', '#dcebf4', '#ffffff'] : ['#3f9a55', '#57b566', '#348a4b'])[i], x + (i - 1) * 0.55, 0.3, z + i % 2 * 0.2, { scale: [1.6, 1.4, 1.5] }); };
const car = (k, x, z, c, turn = 0) => k.at(x, 0, z, a => {
  // Caisse, capot et coffre ; habitacle vitré qui se resserre vers le toit ; roues avec enjoliveurs.
  a.soft(1.9, 0.5, 3.9, c, 0, 0.58, 0, 0.18).box(1.92, 0.07, 3.3, '#1f2630', 0, 0.4, 0);
  const rim = (w, l, z0, y) => (_, v) => { const t = v * Math.PI * 2, q = n => Math.sign(n) * Math.abs(n) ** 0.35; return [q(Math.sin(t)) * w, y, q(Math.cos(t)) * l + z0]; }, low = rim(0.86, 1.28, -0.2, 0.8), high = rim(0.68, 0.82, -0.28, 1.36), n = a.sides(16, 1.5);
  a.sheet(2, n, (u, v) => u ? low(u, v) : high(u, v), '#24324a', { loop: true });
  a.sheet(3, n, (u, v) => { const [px, , pz] = high(0, v), f = [0, 0.94, 1.04][Math.round(u * 2)]; return [px * f, [1.44, 1.43, 1.35][Math.round(u * 2)], (pz + 0.28) * f - 0.28]; }, c, { loop: true }); // toit
  for (const u of [-1, 1]) {
    for (const [z1, z2] of [[1.02, 0.5], [-0.2, -0.24], [-1.42, -1.06]]) a.at(u * 0.785, 1.08, (z1 + z2) / 2, q => q.box(0.05, 0.6, 0.09, c, 0, 0, 0), [Math.atan2(z2 - z1, 0.56), 0, u * 0.31]); // montants
    for (const v of [-1.2, 1.2]) a.tube(0.36, 0.36, 0.24, '#15181e', u * 0.86, 0.36, v, { rot: [0, 0, 1.57], sides: a.sides(16, 1.5) }).tube(0.19, 0.22, 0.05, '#c5ccd3', u * 0.985, 0.36, v, { rot: [0, 0, u * -1.57], sides: a.sides(10, 1.6) });
    a.box(0.38, 0.15, 0.06, '#fff3c4', u * 0.62, 0.68, 1.94, { glow: true }).box(0.38, 0.13, 0.06, '#e23a2c', u * 0.62, 0.68, -1.94, { glow: true }).box(0.16, 0.1, 0.12, c, u * 1, 0.9, 0.72);
  }
  a.box(0.7, 0.13, 0.05, '#1f2630', 0, 0.66, 1.94).box(0.5, 0.12, 0.04, '#f4f4ee', 0, 0.48, 1.96).box(0.5, 0.12, 0.04, '#f4f4ee', 0, 0.48, -1.96);
}, [0, turn, 0]);
function truck(k, x, z, c) { // remorque à quai, cabine vers le sud
  k.box(3, 2.3, 7, '#eef2f5', x, 1.65, z + 3.5).box(3.02, 0.5, 7.02, c, x, 1.5, z + 3.5).box(2.7, 0.3, 7, '#2b3338', x, 0.4, z + 3.5).soft(2.8, 2.1, 1.9, c, x, 1.35, z + 8.3, 0.15).box(2.3, 0.8, 0.06, '#26324a', x, 1.75, z + 9.26);
  for (const u of [-1, 1]) for (const v of [1.2, 2.2, 5.8, 8.4]) k.tube(0.42, 0.42, 0.35, '#171a20', x + u * 1.25, 0.42, z + v, { rot: [0, 0, 1.57] });
}
const TINTS = ['#d6424e', '#e8ac3a', '#4d8fe0', '#e9edf4', '#3aa983', '#8a63c9'];
function outside(sides, office) {
  const { north, south, west, east } = sides;
  // Trottoir tout autour, puis rangées d'arbres sur les côtés et au nord.
  const path = office ? '#c9c3b6' : snow ? '#cddbe4' : '#9aa2a6';
  for (const [k, w, d, x, z] of [[north, W + 7, 3, W / 2, -2], [south, W + 7, 3, W / 2, H + 2], [west, 3, H + 1, -2, H / 2], [east, 3, H + 1, W + 2, H / 2]]) k.box(w, 0.06, d, path, x, -0.02, z);
  for (let i = 0; i < 14; i++) { tree(north, -8 + i * 5.7, -7.5 - i % 3 * 2.2, 0.9 + i % 4 * 0.12); if (i % 2) bush(north, -6 + i * 5.7, -4.6); }
  for (let i = 0; i < 8; i++) for (const k of [west, east]) { const x = k === east ? W + 7.5 + i % 2 * 3.5 : -7.5 - i % 2 * 3.5; tree(k, x, 1 + i * 5.6, 0.95 + i % 3 * 0.12); bush(k, k === east ? W + 4.6 : -4.6, 3.5 + i * 5.6); }
  const k = south;
  if (office) { // parking au sud
    k.box(W + 8, 0.05, 13, '#5b6270', W / 2, -0.02, H + 11);
    for (let i = 0; i <= 22; i++) k.box(0.12, 0.02, 4.6, '#f4f1e4', 0.5 + i * 2.7, 0.02, H + 7.4);
    for (let i = 0; i < 22; i++) if (i * 7 % 5 < 3) car(k, 1.85 + i * 2.7, H + 7.4, TINTS[i * 5 % 6], i % 3 ? 0 : Math.PI);
    for (let i = 0; i < 12; i++) bush(k, 2 + i * 5.2, H + 4.2);
  } else { // cour des camions au sud, avec des conteneurs
    k.box(W + 40, 0.05, 24, '#6b7076', W / 2, -0.03, H + 15.4);
    if (snow) for (let i = 0; i < 40; i++) k.blob(1, 9, '#ffffff', rnd() * (W + 20) - 10, 0, H + 4.5 + rnd() * 18, { scale: [1 + rnd() * 2.5, 0.12, 0.7 + rnd()] });
    for (const [i, x] of DOCKS.entries()) { for (const s of [-1, 1]) k.box(0.14, 0.02, 12, '#f2c21f', x / U + s * 2.6, 0.02, H + 7); if (i === 0 || i === 3) truck(k, x / U, H + 1.5, TINTS[i * 2 % 6]); }
    for (let i = 0; i < 5; i++) k.box(5.5, 2.4, 2.3, TINTS[i], 45 + i % 2 * 6.4, 1.2, H + 6 + (i >> 1) * 3.2); car(k, 57, H + 7, '#e8ac3a', 0.4);
  }
}

// ground : le sol peint de la carte (marquages de l'entrepôt), réutilisé comme texture.
export function buildMap({ key, obstacles }, ground) {
  seed = 5; desks = 0;
  const office = key === 'bureau', cold = key === 'froid', k = new Kit(), group = new T.Group(); snow = cold;
  if (cold) coldWalls(k); else walls(k, office);
  // Les racks sont à part : ils peuvent basculer. Chacun pivote sur le bord du sol, côté haut ou côté bas.
  group.userData.racks = new Map();
  for (const [i, { kind, x, y, w, h }] of obstacles.entries()) {
    if (kind !== 'rack') { k.at((x + w / 2) / U, 0, (y + h / 2) / U, m => MAKE[kind](m, w / U, h / U)); continue; }
    const own = new Kit(), rack = new T.Group(), inner = new T.Group(); own.at(0, 0, 0, m => MAKE.rack(m, w / U, h / U)); inner.add(...asKit(own)); rack.add(inner); group.add(rack);
    rack.userData.lean = a => { const e = Math.sign(a) * h / U / 2; rack.position.set((x + w / 2) / U, 0, (y + h / 2) / U + e); inner.position.z = -e; rack.rotation.x = a; }; rack.userData.lean(0); group.userData.racks.set(i, rack);
  }
  // Papiers et taches au sol, jamais sous un meuble ni sur un tapis roulant.
  // Zones à laisser propres : chaises des bureaux et parquet, quais et inscriptions au sol.
  const clear = [...obstacles, ...obstacles.filter(f => f.kind === 'desk').map(f => ({ x: f.x, y: f.y, w: f.w, h: f.h + 60 })), ...(office ? [{ x: 1000, y: 670, w: 400, h: 260 }] : cold ? [{ x: 1000, y: 600, w: 400, h: 400 }] : [{ x: 1770, y: 1290, w: 185, h: 70 }, ...DOCKS.map(x => ({ x: x - 130, y: 1430, w: 260, h: 170 }))])];
  const bare = (x, z, m) => clear.every(f => x * U < f.x - m || x * U > f.x + f.w + m || z * U < f.y - m || z * U > f.y + f.h + m) && (office || cold || [[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]].every(([a, b]) => !under({ x: x * U + a, y: z * U + b })));
  for (let i = 0; i < 70; i++) { const x = 1 + rnd() * (W - 2), z = 1 + rnd() * (H - 2), turn = rnd() * 6; if (bare(x, z, 26)) sheet(k, x, 0.02 + i * 0.0002, z, turn, 0.85); }
  if (!cold) for (let i = 0; i < 16; i++) { const x = 2 + rnd() * (W - 4), z = 2 + rnd() * (H - 4), s = 0.6 + rnd() * 0.5; if (bare(x, z, 62)) for (let j = 0; j < 7; j++) { const d = j ? 0.75 * s : 0, q = j ? 0.3 + j % 3 * 0.25 : 1.5; k.ball(0.4, '#79d447', x + Math.cos(j * 2.2 + i) * d, 0.01, z + Math.sin(j * 2.2 + i) * d * 0.7, { scale: [q * s, 0.08, q * s * 0.8] }); } }
  if (cold) for (let i = 0; i < 46; i++) { const x = 1 + rnd() * (W - 2), z = 1 + rnd() * (H - 2); if (bare(x, z, 40)) k.blob(0.5, 9, '#ffffff', x, 0, z, { scale: [0.7 + rnd() * 1.2, 0.09, 0.6 + rnd()] }); } // neige soufflée
  const paintwork = matter(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 })), shine = new T.MeshBasicMaterial({ vertexColors: true });
  const sides = { north: new Kit(), south: new Kit(), west: new Kit(), east: new Kit() }; outside(sides, office);
  // L'extérieur est découpé par côté : la carte graphique ignore ce qui est hors de l'image.
  for (const kit of [k, ...Object.values(sides)]) for (const [part, material] of [['solid', paintwork], ['glow', shine]]) { const geo = kit.build(part); if (geo) { if (part === 'solid') shade(geo); for (const g of kit === k && geo.index.count > 9000 ? tiles(geo) : [geo]) { const m = new T.Mesh(g, material); m.castShadow = m.receiveShadow = part === 'solid'; group.add(m); } } }
  const flat = (w, h, map, x, y, z, roughness = 0.9, kind = 'concrete', cover = null) => { const m = new T.Mesh(new T.PlaneGeometry(w, h).rotateX(-Math.PI / 2), matter(new T.MeshStandardMaterial({ map, roughness }), kind, cover)); m.position.set(x, y, z); m.receiveShadow = true; group.add(m); };
  flat(W + 110, H + 110, cold ? drift() : lawn(), W / 2, -0.06, H / 2);
  if (office) { flat(W, H, carpet(), W / 2, 0, H / 2, 0.95, 'carpet', comfort(obstacles)); flat(10, 6.5, parquet(), 1200 / U, 0.012, 800 / U, 0.42, 'concrete', paint(500, 325, g => contact(g, [{ x: 250 - 80 * 1.25, y: 162 - 40 * 1.25, w: 200, h: 100 }], 1, 0.5))); }
  else flat(W, H, paint(WORLD.w, WORLD.h, g => { ground(g); speckle(g, WORLD.w, WORLD.h, cold ? 30000 : 90000); worn(g, obstacles, cold); }), W / 2, 0, H / 2, cold ? 0.3 : 0.82); snow = false;
  group.userData.shine = shine;
  return group;
}

// Salle de réunion de l'introduction, centrée sur la table.
export const carKit = color => { Kit.detail(true); const k = new Kit(); Kit.detail(false); car(k, 0, 0, color); return k; };
export const asKit = (k, kind) => ['solid', 'glow'].flatMap(part => { const geo = k.build(part); if (!geo) return []; if (part === 'solid') shade(geo); const m = new T.Mesh(geo, part === 'solid' ? matter(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 }), kind) : new T.MeshBasicMaterial({ vertexColors: true })); m.castShadow = m.receiveShadow = part === 'solid'; return [m]; });

// Décor de l'introduction de l'entrepôt : la cour, la façade avec sa porte de quai, et l'allée derrière.
export function buildDepot() {
  desks = 0; const k = new Kit(), group = new T.Group(), { w, h } = PORT, side = 13 - w / 2;
  for (const s of [-1, 1]) k.box(side, 6, 0.4, '#dfe5ec', s * (w / 2 + side / 2), 3, 0).box(side, 0.7, 0.46, '#2f6fd0', s * (w / 2 + side / 2), 0.35, 0).box(0.35, h, 0.6, '#f2c21f', s * (w / 2 + 0.15), h / 2, 0.05);
  k.box(w, 6 - h, 0.4, '#dfe5ec', 0, h + (6 - h) / 2, 0).box(w + 0.7, 0.3, 0.62, '#f2c21f', 0, h + 0.12, 0.05).box(26.4, 0.3, 0.7, '#2f6fd0', 0, 6.05, 0);
  for (const s of [-1, 1]) { k.box(0.4, 6, 15, '#c3ccd6', s * 9.2, 3, -7.6); k.at(s * 7.9, 0, -8, r => MAKE.rack(r, 9, 1.6), [0, Math.PI / 2, 0]); for (let i = 0; i < 3; i++) k.box(1.3, 0.9, 0.1, '#9fd0ee', s * (5.4 + i * 2.4), 4.6, 0.2, { glow: true }); }
  k.box(18.4, 6, 0.4, '#c3ccd6', 0, 3, -15); for (const u of [-4.6, 0, 4.6]) k.at(u, 0, -13.6, r => MAKE.rack(r, 4.2, 1.6));
  k.at(2.6, 0, -8.4, p => MAKE.pallet(p, 1.6, 1.6)); k.at(-3.8, 0, -10, p => MAKE.pallet(p, 1.6, 1.6)); for (const u of [-3, 3]) k.box(0.12, 0.02, 14, '#f2c21f', u, 0.02, -7.4);
  // Cour : marquage du quai, arbres et cartons.
  for (const u of [-w / 2, w / 2]) k.box(0.16, 0.02, 4.4, '#f2c21f', u, 0.02, 2.5); k.box(60, 0.02, 0.16, '#ffffff', 0, 0.02, 9.6); for (let i = 0; i < 9; i++) k.box(1.6, 0.02, 0.14, '#ffffff', -24 + i * 6, 0.02, 12);
  for (const u of [-17, -21, 17, 21]) tree(k, u, 2 + u % 3, 1.3); for (const u of [-7.5, 7.5, 10]) bush(k, u, 1.1); carton(k, 5, 0, 1.5, 1, 0.9, 0.9); carton(k, 5.9, 0, 1.9, 0.8, 0.7, 0.8, 1); carton(k, 5.2, 0.9, 1.5, 0.7, 0.6, 0.7, 2);
  k.at(CRATE.x, 0, CRATE.z, c => { c.box(1.1, 0.1, 1, '#a57c48', 0, 0.05, 0); carton(c, 0, 0.1, 0, CRATE.w, CRATE.h - 0.1, CRATE.d, 1); });
  group.add(...asKit(k));
  // Vu de dehors seulement : le toit, et le ciel derrière le bâtiment.
  const top = new Kit(), roof = new T.Group(); top.box(18.8, 0.2, 15.2, '#8e99a5', 0, 6, -7.5); for (const u of [-5, 0, 5]) top.box(1.8, 0.5, 1.8, '#c3ccd6', u, 6.3, -7); roof.add(...asKit(top));
  const sky = new T.Mesh(new T.PlaneGeometry(220, 70), new T.MeshBasicMaterial({ color: '#a9d8f2', toneMapped: false })); sky.position.set(0, 30, -32); roof.add(sky); group.add(roof); group.userData.roof = roof;
  const flat = (w, d, x, z, color) => { const m = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), matter(new T.MeshStandardMaterial({ color, roughness: 0.95 }), 'concrete')); m.position.set(x, 0, z); m.receiveShadow = true; group.add(m); };
  flat(70, 30, 0, 15, '#5b6470'); flat(18.4, 15, 0, -7.5, '#9aa3a9'); flat(26, 30, -22.2, -15, '#6fae5c'); flat(26, 30, 22.2, -15, '#6fae5c');
  const sign = new T.Mesh(new T.PlaneGeometry(7, 1.3), new T.MeshBasicMaterial({ map: paint(896, 166, g => { g.fillStyle = '#2f6fd0'; g.fillRect(0, 0, 896, 166); g.fillStyle = '#fff'; g.font = '800 124px "Segoe UI",system-ui,sans-serif'; g.textAlign = 'center'; g.fillText('ENTREPÔT', 448, 127); }) })); sign.position.set(0, 4.85, 0.24); group.add(sign);
  // Porte à lames, qui remonte.
  const d = new Kit(); for (let i = 0; i < 7; i++) d.box(w, h / 7 - 0.03, 0.12, i % 2 ? '#aeb9c5' : '#c2ccd7', 0, h / 14 + i * h / 7, 0); d.box(w, 0.12, 0.16, '#d6342a', 0, 0.06, 0.01);
  const door = new T.Group(); door.add(...asKit(d)); group.add(door); group.userData.open = k => { door.position.y = k * h; door.scale.y = Math.max(0.02, 1 - k); };
  return group;
}
export function buildMeeting() {
  desks = 0; const k = new Kit(), group = new T.Group(), wall = '#e8dcc6', trim = '#5a76d8';
  // Mur du fond avec sa porte ouverte à droite, murs des côtés.
  for (const [w, x, y, h] of [[11.8, -1.1, 1.8, 3.6], [1.1, 7.25, 1.8, 3.6], [1.9, 5.75, 3.2, 0.8]]) k.box(w, h, 0.3, wall, x, y, -4.6);
  k.box(15, 0.14, 0.4, trim, 0.3, 3.66, -4.6).box(11.8, 0.25, 0.36, '#8a5f42', -1.1, 0.12, -4.6); for (const x of [4.75, 6.75]) k.box(0.14, 2.8, 0.42, '#8a5f42', x, 1.4, -4.6);
  k.box(0.3, 3.6, 9.4, wall, -7.1, 1.8, 0).box(0.4, 0.14, 9.4, trim, -7.1, 3.66, 0).box(0.3, 1.2, 9.4, wall, 7.9, 0.6, 0).box(0.4, 0.12, 9.4, trim, 7.9, 1.24, 0);
  k.at(6.75, 0, -5.5, d => d.box(0.1, 2.7, 1.8, '#a8683c', 0, 1.35, 0).ball(0.08, '#f0c53a', -0.1, 1.3, 0.7)).box(7, 0.04, 5, '#8fa3b5', 5.7, -0.02, -7);
  // Écran du projecteur : les objectifs, en hausse.
  k.soft(4.6, 2.3, 0.1, '#20262b', -1.2, 2.1, -4.4, 0.03).box(4.4, 2.1, 0.03, '#ffffff', -1.2, 2.1, -4.34, { glow: true }).box(2.2, 0.14, 0.02, '#23315a', -2.1, 2.9, -4.32, { glow: true });
  for (let i = 0; i < 6; i++) { const h = 0.3 + i * 0.2; k.box(0.42, h, 0.02, ['#4d8fe0', '#3aa983', '#e8ac3a'][i % 3], -2.9 + i * 0.62, 1.2 + h / 2, -4.32, { glow: true }); } k.box(3.6, 0.07, 0.02, '#e23a2c', -1.2, 2.25, -4.3, { rot: [0, 0, 0.3], glow: true });
  // Tableau avec des post-it, plantes, et une grande table.
  k.soft(1.7, 1.5, 0.1, '#f8f9fb', -5.6, 1.95, -4.4, 0.03); for (let i = 0; i < 6; i++) k.box(0.32, 0.32, 0.02, ['#ffe14d', '#ff9ec4', '#9ff0c2'][i % 3], -6.05 + i % 3 * 0.45, 2.25 - (i / 3 | 0) * 0.5, -4.33);
  plant(k, -6.3, 0, -3.6, 0.95, 9); plant(k, 7, 0, 3.3, 0.95, 9);
  k.soft(6.6, 0.16, 2.3, '#a8683c', 0, 1, 0.2, 0.075); for (const s of [-1, 1]) k.box(0.4, 0.92, 1.4, '#5b3a25', s * 2.3, 0.46, 0.2);
  for (const u of [-2.4, -0.8, 0.8, 2.4]) { chair(k, u, 2.15, '#c9454f'); chair(k, u, -1.75, '#c9454f', -1); sheet(k, u + 0.1, 1.09, -0.45, 0.15); sheet(k, u - 0.1, 1.09, 0.85, -0.1); mug(k, u + 0.5, 1.08, u > 0 ? -0.4 : 0.8, ['#ffffff', '#ffd23f', '#7fd0ff'][Math.round(u + 3) % 3]); }
  k.tube(0.32, 0.38, 0.1, '#262c3c', 0, 1.13, 0.2).tube(0.06, 0.06, 0.02, '#49e08a', 0, 1.19, 0.2, { glow: true });
  k.at(-2.85, 1.07, 0.2, d => { const c = '#ffd21f'; d.ball(0.36, c, 0, 0.3, 0, { scale: [0.95, 0.78, 1.2] }).ball(0.24, c, 0, 0.66, 0.24).cone(0.1, 0.22, '#ff8a1f', 0, 0.62, 0.53, { rot: [1.57, 0, 0] }); for (const u of [-1, 1]) d.ball(0.04, '#20242c', u * 0.11, 0.73, 0.43); }, [0, 0.6, 0], 0.6); // le canard de Bruno
  for (const [part, material] of [['solid', matter(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 }))], ['glow', new T.MeshBasicMaterial({ vertexColors: true })]]) { const m = new T.Mesh(k.build(part), material); m.castShadow = m.receiveShadow = part === 'solid'; group.add(m); }
  const floor = new T.Mesh(new T.PlaneGeometry(15, 9.4).rotateX(-Math.PI / 2), matter(new T.MeshStandardMaterial({ map: parquet(), roughness: 0.6 }), 'concrete')); floor.position.set(0.4, 0, 0); floor.receiveShadow = true; group.add(floor);
  return group;
}
