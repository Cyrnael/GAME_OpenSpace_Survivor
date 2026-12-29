// Mise en scène des combats de la salle des serveurs : prises, symboles, disjoncteurs, laser, tourelles, fenêtres publicitaires.
import * as T from 'three';
import { THING } from '../../src/fight-kit.js';
import { word } from './chiefs.js';

const K = '#1c222b', G = '#8d99a9', flash = (now, ms) => now % ms < ms / 2;
// Un gros symbole en relief, blanc : il prend la couleur voulue. Dans l'ordre de SYMBOLS.
function glyph(k, i) {
  k.soft(1.02, 1.02, 0.12, '#2a3140', 0, 0, 0, 0.05).ring(0.62, 0.045, '#ffffff', 0, 0, 0, { glow: true });
  const face = z => {
    if (i < 6) word(k, 'A7#?!%'[i], 0, 0, z * 0.07, 0.72, '#ffffff', { glow: true, rot: [0, z < 0 ? Math.PI : 0, 0] });
    else if (i === 6) for (let j = 0; j < 5; j++) k.at(0, 0, z * 0.07, q => q.cone(0.13, 0.36, '#ffffff', 0, 0.2, 0, { scale: [1, 1, 0.2], glow: true }).cone(0.13, 0.14, '#ffffff', 0, 0, 0, { scale: [1, 1, 0.2], rot: [0, 0, Math.PI], glow: true }), [0, 0, j * 1.2566]);
    else { for (const s of [-1, 1]) k.ball(0.17, '#ffffff', s * 0.14, 0.12, z * 0.07, { scale: [1, 1, 0.2], glow: true }); k.cone(0.3, 0.42, '#ffffff', 0, -0.13, z * 0.07, { scale: [1, 1, 0.13], rot: [Math.PI, 0, 0], glow: true }); }
  };
  face(1); face(-1);
}
const outlet = (k, on) => { // une grosse prise de sol, et sa fiche
  k.soft(1.3, 0.36, 0.9, '#e9eef4', 0, 0.18, 0, 0.07).tube(0.3, 0.3, 0.06, K, 0, 0.37, 0).ball(0.08, on ? '#35f08a' : '#ff3b30', 0.5, 0.38, 0.28, { glow: true });
  const plug = q => { q.soft(0.36, 0.42, 0.36, '#ffb52e', 0, 0.2, 0, 0.06).box(0.4, 0.08, 0.4, '#ffffff', 0, 0.32, 0); for (let i = 0; i < 5; i++) q.tube(0.055, 0.055, 0.2, K, i * 0.05, 0.48 + i * 0.1, 0, { rot: [0, 0, -0.45] }); };
  if (on) k.at(0, 0.36, 0, plug); else k.at(-0.95, 0.2, 0.3, q => { plug(q); for (const s of [-1, 1]) q.box(0.06, 0.2, 0.1, '#cfd8e2', s * 0.09, -0.08, 0); }, [0, 0.6, 1.35]);
};
const breaker = (k, on) => { // disjoncteur sur pied
  k.box(0.7, 0.1, 0.5, K, 0, 0.05, 0).box(0.14, 0.9, 0.14, G, 0, 0.5, 0).soft(0.95, 1.05, 0.32, '#f2c21f', 0, 1.35, 0, 0.06).box(0.75, 0.82, 0.03, K, 0, 1.35, 0.165);
  k.box(0.16, 0.5, 0.04, '#59646e', 0, 1.35, 0.185).at(0, 1.35, 0.2, q => q.box(0.1, 0.1, 0.34, '#dfe7f0', 0, 0, 0.14).ball(0.12, on ? '#35f08a' : '#ff3b30', 0, 0, 0.34, { glow: true }), [on ? -0.7 : 0.7, 0, 0]);
  k.box(0.95, 0.26, 0.12, K, 0, 2.02, 0); for (const z of [1, -1]) word(k, on ? 'MARCHE' : 'PANNE', 0, 2.02, z * 0.07, 0.15, on ? '#35f08a' : '#ff6a50', { glow: true, rot: [0, z < 0 ? Math.PI : 0, 0] });
};
const sentry = k => { for (let i = 0; i < 3; i++) k.at(0, 0.32, 0, q => q.box(0.09, 0.62, 0.09, G, 0, -0.05, 0.24, { rot: [-0.75, 0, 0] }), [0, i * 2.09, 0]); k.soft(0.62, 0.5, 0.6, '#343d4b', 0, 0.78, 0, 0.1).box(0.64, 0.08, 0.62, '#ff3b30', 0, 0.7, 0, { glow: true }).ball(0.13, '#ff3b30', 0, 0.88, 0.28, { glow: true }); for (const s of [-1, 1]) k.tube(0.06, 0.07, 0.5, K, s * 0.2, 0.8, 0.45, { rot: [1.57, 0, 0] }); };
const AD = [['GAGNÉ !', '#ffcf3a', '#c01f14'], ['CLIQUE !', '#5fd0ff', '#12324a'], ['GRATUIT', '#ff8fd0', '#5a1248']];
const popup = (k, i) => { const [text, bg, ink] = AD[i]; k.soft(1.5, 1.1, 0.08, '#f4f7fb', 0, 0, 0, 0.03).box(1.5, 0.2, 0.1, '#2c5fd0', 0, 0.46, 0).box(0.16, 0.15, 0.12, '#ff3b30', 0.64, 0.46, 0).box(1.34, 0.8, 0.1, bg, 0, -0.07, 0, { glow: true }); word(k, text, 0, 0.1, 0.06, 0.24, ink); k.soft(0.7, 0.22, 0.13, '#35c06a', 0, -0.28, 0, 0.04); word(k, 'OK', 0, -0.28, 0.075, 0.13, '#ffffff'); };
export const SERVER_PROPS = {
  ...Object.fromEntries([...Array(8)].map((_, i) => ['glyph' + i, k => glyph(k, i)])),
  outlet: k => outlet(k, true), outletOff: k => outlet(k, false), breaker: k => breaker(k, true), breakerOff: k => breaker(k, false), sentry, popup0: k => popup(k, 0), popup1: k => popup(k, 1), popup2: k => popup(k, 2),
  // Pour l'introduction : le clavier, avec sa touche « Entrée », et la porte de sortie.
  keyboard: k => { k.soft(1.5, 0.07, 0.56, '#e6ebf1', 0, 0.02, 0, 0.03); for (let j = 0; j < 4; j++) for (let i = 0; i < 11; i++) k.box(0.085, 0.03, 0.085, '#4a5564', -0.66 + i * 0.105, 0.07, -0.19 + j * 0.125); k.box(0.24, 0.05, 0.34, '#e23b2e', 0.6, 0.075, 0.03); word(k, 'ENTRÉE', 0.6, 0.106, 0.05, 0.05, '#ffffff', { rot: [-1.5708, 0, 0] }); },
  hallway: k => k.box(2.6, 2.75, 0.02, '#fff4d6', 0, 1.375, 0, { glow: true }),
  leaf: k => { k.box(1.32, 2.78, 0.09, '#b8c2cf', 0, 1.39, 0).box(0.5, 0.08, 0.1, '#d8302a', 0, 1.1, -0.07).box(1.32, 0.3, 0.1, '#f2c21f', 0, 0.3, -0.005); for (let i = -2; i < 3; i++) k.box(0.1, 0.3, 0.11, '#1c222b', i * 0.26, 0.3, -0.005, { rot: [0, 0, 0.5] }); },
  locked: k => { k.soft(2.6, 0.55, 0.1, '#2a0d0b', 0, 0, 0, 0.04); word(k, 'VERROUILLÉ', 0, -0.03, 0.06, 0.24, '#ff4a34', { glow: true }); },
  stare: k => { for (const s of [-1, 1]) k.ball(0.075, '#7fb0ff', s * 0.17, 0, 0, { scale: [1.3, 0.7, 0.6], glow: true }); },
  shot15: k => { k.soft(0.3, 0.36, 0.28, '#ffb52e', 0, 0, 0, 0.05); for (const s of [-1, 1]) k.box(0.05, 0.2, 0.08, '#dfe6ee', s * 0.08, 0.26, 0); k.tube(0.045, 0.045, 0.5, K, 0.05, -0.4, 0, { rot: [0, 0, 0.2] }); },
  shot16: k => { for (let i = 0; i < 3; i++) k.box(0.13, 0.62, 0.13, '#ffd23f', 0, 0, 0, { rot: [0, 0, i * 1.047], glow: true }); },
  shot17: k => { k.box(0.13, 0.7, 0.08, '#cfd8e2', 0, 0, 0); for (const s of [-1, 1]) k.ring(0.15, 0.055, '#e8f0ff', 0, s * 0.42, 0, { arc: 4.6, rot: [0, 0, s > 0 ? 2.3 : -0.8] }); },
  shot18: k => k.pill(0.1, 0.5, '#ff3b30', 0, 0, 0, { rot: [1.57, 0, 0], glow: true }).pill(0.05, 0.56, '#fff0e0', 0, 0.04, 0, { rot: [1.57, 0, 0], glow: true }),
  shot19: k => { k.soft(0.8, 0.54, 0.06, '#eaffd8', 0, 0, 0, 0.02); for (const s of [-1, 1]) k.box(0.5, 0.03, 0.08, '#3f9a1c', s * 0.16, 0.1, 0, { rot: [0, 0, s * 0.6] }); word(k, '!', 0, -0.08, 0.04, 0.24, '#c01f14'); },
};
export const SERVER_CAPS = { ...Object.fromEntries([...Array(8)].map((_, i) => ['glyph' + i, 1])), outlet: 6, outletOff: 6, breaker: 4, breakerOff: 4, sentry: 6, popup0: 24, popup1: 24, popup2: 24, stare: 1, hallway: 1, keyboard: 1, leaf: 2, locked: 1, shot15: 60, shot16: 90, shot17: 60, shot18: 90, shot19: 60 };

const SKIP = new T.Color('#8fa0b8'), GOLD = new T.Color('#ffd23f'), DONE = new T.Color('#4bf08a'), HOT = new T.Color('#ffffff');
export function serverStage({ item, mark, beam, puff, light, flake, chevron, U }) {
  // Renvoie true quand la chose est dessinée ici. eye : l'œil du joueur, dans la vue à la première personne.
  function thing([id, kind, , , r, a, k, c], x, y, now, eye) {
    if (kind < THING.plug) return false;
    const X = x / U, Z = y / U, face = eye ? Math.atan2(eye.x - x, eye.y - y) : 0, bob = Math.sin(now / 320 + id) * 0.07;
    if (kind === THING.plug || kind === THING.lever) {
      const on = k >= 100, wall = kind === THING.lever; item(wall ? on ? 'breaker' : 'breakerOff' : on ? 'outlet' : 'outletOff').at(X, 0, Z, 0, wall ? face : 0.3, 0, 1);
      if (on) { mark('ring', x, y, 40, '#4bf08a', 0.5, 0.04); return true; }
      mark('disc', x, y, r, '#ff9a50', 0.2, 0.03); mark('dash', x, y, r, '#ffffff', 0.95, 0.04, now / 1400); mark('disc', x, y, r * k / 100, '#ffb52e', 0.6, 0.035); beam(x, wall ? 2.2 : 0.4, y, x, 4.2, y, eye ? 0.035 : 0.07, flash(now, 500) ? '#ff9a50' : '#ff6a30', '#fff0d0'); light(id % 2, x, y, '#ff9a50', 26);
      if (!wall && now % 420 < 110) for (let j = 0; j < 3; j++) beam(x, 0.42, y, x + Math.cos(j * 2.1 + now) * 22, 0.5 + j * 0.16, y + Math.sin(j * 2.1 + now) * 22, 0.04, '#7fd0ff', '#ffffff');
    } else if (kind === THING.glyph) {
      const ok = a > 0, s = 1 + k / 100 * 0.35, shake = k > 5 && !ok ? Math.sin(now / 22) * 0.04 : 0; item('glyph' + c).at(X + shake, 1.45 + bob, Z, 0, face, 0, s, ok ? DONE : k > 5 ? HOT : GOLD); mark('ring', x, y, r, ok ? '#4bf08a' : '#ffd23f', 0.7, 0.04); beam(x, 0.05, y, x, 0.7, y, 0.05, ok ? '#4bf08a' : '#ffd23f'); if (!ok) light(id % 2, x, y, '#ffd23f', 14);
    } else if (kind === THING.disk) { // le côté à viser : un secteur au sol et un halo rouge devant le disque
      const u = Math.cos(a), v = Math.sin(a), px = x + u * r * 1.12, py = y + v * r * 1.12, beat = 0.5 + 0.5 * Math.sin(now / 160); light(0, px + u * 14, py + v * 14, '#ff4a30', 34); for (let j = 1; j < 4; j++) mark(chevron, x + u * (r + 34 + j * 40), y + v * (r + 34 + j * 40), 28, '#4bf08a', 0.25 + 0.55 * Math.max(0, Math.sin(now / 150 + j)), 0.05, Math.PI - a);
      for (let j = 0; j < 14; j++) { const q = j * 0.449, h = 1.75 + Math.sin(q) * (0.75 + beat * 0.08), w = Math.cos(q) * (30 + beat * 3), q2 = q + 0.449, h2 = 1.75 + Math.sin(q2) * (0.75 + beat * 0.08), w2 = Math.cos(q2) * (30 + beat * 3); beam(px - v * w, h, py + u * w, px - v * w2, h2, py + u * w2, 0.05, '#4bf08a', '#eafff2'); }
    } else if (kind === THING.laser) {
      const on = k > 0, u = Math.cos(a), v = Math.sin(a), way = c ? 1 : -1; beam(x + u * 40, 1.0, y + v * 40, x + u * r, 1.0, y + v * r, on ? 0.17 + 0.03 * Math.sin(now / 30) : flash(now, 160) ? 0.05 : 0.02, '#ff3020', on ? '#fff0e0' : '#ff9a80');
      for (let d = 90; d < r; d += 90) mark(chevron, x + u * d - v * way * 44, y + v * d + u * way * 44, 26, '#ff3a20', on ? 0.55 : 0.35 + 0.35 * Math.sin(now / 90), 0.06, way > 0 ? -a : Math.PI - a);
      if (on) { light(1, x + u * r * 0.96, y + v * r * 0.96, '#ff5030', 40); for (let j = 0; j < 6; j++) { const f = (now / 260 + j / 6) % 1; puff(x + u * r + Math.cos(j * 2.4) * f * 34, 1 + f * 0.7, y + v * r + Math.sin(j * 2.4) * f * 34, 0.13 * (1 - f), j % 2 ? '#ffb080' : '#ff5030'); } }
    } else if (kind === THING.turret) { item('sentry').at(X + (k > 3 ? Math.sin(now / 20) * 0.04 : 0), 0, Z, 0, Math.PI / 2 - a, 0, 1.1); mark('ring', x, y, r + 8, '#ff5a40', 0.8, 0.04); if (k > 3) mark('disc', x, y, (r + 8) * k / 100, '#ffffff', 0.5, 0.045); }
    else if (kind === THING.popup) { // a : secondes avant l'explosion
      const late = a < 1.5, s = (0.85 + Math.min(1, 1 - k / 100) * 0.15) * (late && flash(now, 180) ? 1.12 : 1); item('popup' + c).at(X + (k > 5 ? Math.sin(now / 18) * 0.06 : 0), 1.5 + bob, Z, eye ? 0 : -0.5, face, bob * 0.6, s, late && flash(now, 180) ? new T.Color('#ff9a90') : HOT); mark('dash', x, y, 130, '#ff5a40', late ? 1 : 0.5, 0.04, now / 900); mark('disc', x, y, 130 * Math.max(0, 1 - a / 5), '#ff5a40', 0.3, 0.035); light(id % 2, x, y, '#ffe08a', 14);
    }
    return true;
  }
  // Ce que fait le boss lui-même.
  function mood(n, x, y, state, size, r, melt, now, eye) {
    if (n === 20 && state === 23) for (let j = 0; j < 3; j++) { mark(j % 2 ? 'dash' : 'ring', x, y, r * (1.35 + 0.05 * Math.sin(now / 200 + j)), '#ffd23f', 0.9, 0.5 + j * size * 0.62, now / 700 * (j % 2 ? 1 : -1)); light(0, x, y, '#ffd23f', 20); }
    if (n === 21 && melt > 0.03) { light(0, x, y, '#ff6a30', 50 * melt); for (let j = 0; j < 16; j++) { const f = (now / 1100 + j * 0.37) % 1; puff(x + Math.cos(j * 2.4) * r * 0.8, size * (0.9 + f * 1.2), y + Math.sin(j * 2.4) * r * 0.7, 0.24 * (1 - f) * (0.4 + melt), j % 3 ? '#ffffff' : '#ff9a50'); } }
    if (n === 22) mark('disc', x, y, r * 1.5, '#6fa0ff', 0.3, 0.04, 0, null, true); if (n === 22 && state !== 12) for (let j = 0; j < 5; j++) { const f = (now / 1500 + j / 5) % 1; puff(x + Math.cos(j * 2.4 + f) * r * (0.3 + f), 0.2 + f * 0.8, y + Math.sin(j * 2.4 + f) * r * (0.3 + f), 0.16 * (1 - f), '#a9c8ff'); }
    if (n === 24) for (let j = 0; j < 4; j++) { const f = (now / 900 + j / 4) % 1; flake(x + Math.cos(j * 1.57 + now / 700) * r * 1.2, size * (0.4 + f * 1.5), y + Math.sin(j * 1.57 + now / 700) * r * 1.2, 0.09 * Math.sin(f * Math.PI), '#8dff4a'); }
  }
  const stare = (x, y, size, yaw, now) => { item('stare').at(x / U, 1.5 * size + Math.sin(now / 500) * 0.12, y / U, 0, yaw, 0, size * (now % 2600 < 130 ? 0.3 : 1)); mark('disc', x, y, 30, '#6fa0ff', 0.16 + 0.08 * Math.sin(now / 220), 0.03, 0, null, true); };
  return { thing, mood, stare };
}
