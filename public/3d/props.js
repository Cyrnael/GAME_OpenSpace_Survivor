// Objets posés ou lancés pendant la partie : armes, projectiles, bonus et événements.
import { SERVER_PROPS } from './duels-serveurs.js';
import { Kit } from './kit.js';
import { mug, COLD_TAG } from './people.js';
import { word, bars, fish, expired } from './chiefs.js';
import { portal as gate, dart } from './master.js';
import { DEN } from './den.js';
import { RELIC_PROPS } from './relics.js';
import { TOWER_PROPS } from './tour-props.js';
import { ROUTE_PROPS } from './chiefs-route.js';
import { TRIP_PROPS } from './chiefs-livraison.js';
import { ARM_PROPS } from './arms.js';

const quack = (k, s = 1) => k.at(0, 0, 0, d => { const c = '#ffd21f'; d.ball(0.36, c, 0, 0.3, 0, { scale: [0.95, 0.78, 1.2] }).ball(0.24, c, 0, 0.66, 0.24).cone(0.1, 0.22, '#ff8a1f', 0, 0.62, 0.53, { rot: [1.57, 0, 0] }); for (const u of [-1, 1]) d.ball(0.04, '#20242c', u * 0.11, 0.73, 0.43); }, undefined, s);
const carton = (k, w, h, d) => k.box(w, h, d, '#b98549', 0, h / 2, 0).box(0.12, h + 0.01, d + 0.01, '#e8cf9c', 0, h / 2, 0).box(w * 0.28, h * 0.32, 0.02, '#ffffff', w * 0.27, h * 0.4, d / 2 + 0.005);

// Portique RFID en travers d'une allée : on passe dessous, d'ouest en est.
function portal(k, c, glow = true) {
  for (const s of [-1, 1]) k.soft(0.42, 2.9, 0.3, '#eef3f7', 0, 1.45, s * 2.02, 0.08).box(0.44, 2.1, 0.12, c, 0, 1.5, s * 2.02, { glow }).box(0.2, 2.1, 0.32, c, 0, 1.5, s * 2.02, { glow }).soft(0.7, 0.16, 0.56, '#39434a', 0, 0.08, s * 2.02, 0.04);
  k.soft(0.5, 0.42, 4.34, '#eef3f7', 0, 3, 0, 0.1).box(0.52, 0.12, 3.6, c, 0, 3, 0, { glow }); for (const u of [-1, 1]) for (let i = 0; i < 3; i++) k.ring(0.12 + i * 0.13, 0.025, glow ? '#ffffff' : '#8b979e', u * 0.27, 2.86, 0, { arc: 1.9, rot: [0, 1.57, 0.62], glow }); k.box(0.2, 0.06, 3.7, c, 0, 3.22, 0, { glow }).blob(0.4, 8, '#ffffff', 0, 3.16, -1.75, { scale: [0.7, 0.35, 0.9] }).blob(0.4, 8, '#ffffff', 0, 3.16, 1.6, { scale: [0.7, 0.35, 1.1] });
}

// Radiateur électrique sur roulettes : deux résistances rouges quand il chauffe.
function heater(k, on) {
  k.soft(1.5, 0.95, 0.34, '#f1f4f6', 0, 0.72, 0, 0.08).box(1.26, 0.62, 0.03, on ? '#3a1410' : '#2a3036', 0, 0.76, 0.17); for (const s of [-1, 1]) k.box(0.12, 0.1, 0.62, '#59646e', s * 0.52, 0.2, 0).ball(0.08, '#20262b', s * 0.52, 0.09, 0.26).ball(0.08, '#20262b', s * 0.52, 0.09, -0.26);
  for (const y of [0.6, 0.76, 0.92]) k.tube(0.045, 0.045, 1.16, on ? '#ff4a20' : '#8f7a72', 0, y, 0.2, { rot: [0, 0, 1.57], glow: on }); for (let i = 0; i < 9; i++) k.box(0.022, 0.62, 0.02, '#c3ccd1', -0.56 + i * 0.14, 0.76, 0.25);
  k.box(0.14, 0.08, 0.04, on ? '#5fe08f' : '#d8302a', 0.55, 1.12, 0.17, { glow: true }).tube(0.03, 0.03, 0.5, '#20262b', on ? -0.95 : -0.98, 0.06, 0.3, { rot: [1.57, 0.5, 0] });
  if (!on) k.box(0.2, 0.14, 0.14, '#20262b', -1.1, 0.08, 0.6).box(0.03, 0.03, 0.14, '#c3ccd1', -1.05, 0.08, 0.72).box(0.03, 0.03, 0.14, '#c3ccd1', -1.15, 0.08, 0.72);
}
export const PROPS = {
  ...DEN, ...SERVER_PROPS,
  // --- Combats de boss de l'entrepôt et de la chambre froide
  order: k => k.box(0.95, 0.68, 0.8, '#ffffff', 0, 0.34, 0).box(0.14, 0.69, 0.81, '#d8d2c4', 0, 0.34, 0).box(0.3, 0.22, 0.03, '#f7f7f7', 0.27, 0.32, 0.4),
  panel: k => { k.soft(1.7, 1.15, 0.1, '#ffffff', 0, 0, 0, 0.04); bars(k, 0, 0.06, 0.065, 1.3, 0.72); bars(k, 0, 0.06, -0.065, 1.3, 0.72, [0, Math.PI, 0]); },
  badger: k => { k.tube(0.32, 0.4, 0.12, '#20262b', 0, 0.06, 0).tube(0.09, 0.09, 1.1, '#59646e', 0, 0.6, 0).soft(0.7, 0.9, 0.24, '#20262b', 0, 1.4, 0, 0.07).box(0.54, 0.34, 0.03, '#7fe06a', 0, 1.6, 0.13, { glow: true }).box(0.5, 0.26, 0.05, '#ffd21f', 0, 1.2, 0.12); word(k, 'BADGE', 0, 1.6, 0.155, 0.12, '#14321a'); },
  heater: k => heater(k, true), heaterOff: k => heater(k, false),
  chest: k => { k.soft(1.9, 0.9, 1, '#f4f8fb', 0, 0.5, 0, 0.07).box(1.7, 0.1, 0.8, '#7fd0f0', 0, 0.93, 0).box(1.92, 0.12, 1.02, '#4d8fc0', 0, 0.62, 0).at(0, 1.35, -0.55, q => q.soft(1.9, 0.12, 1, '#dfeaf2', 0, 0, 0, 0.04), [-1.25, 0, 0]); for (const x of [-0.5, 0.1, 0.55]) k.at(x, 1, 0, q => fish(q, 0.6, x > 0.3 ? '#e58b72' : '#7fc3e0'), [0, 0.5, 1.1 + x]); },
  tape: k => { for (let i = 0; i < 10; i++) k.box(0.36, 0.15, 0.03, i % 2 ? '#20262b' : '#ffd21f', Math.sin(i * 0.6283) * 0.55, 0, Math.cos(i * 0.6283) * 0.55, { rot: [0, i * 0.6283, 0] }); },
  expired: k => { expired(k, 1.25); },
  shot8: k => k.at(0, -0.22, 0, q => carton(q, 0.55, 0.42, 0.5)),
  shot9: k => { k.soft(0.5, 0.68, 0.06, '#ffffff', 0, 0, 0, 0.03).box(0.5, 0.17, 0.07, '#d8302a', 0, 0.24, 0).ball(0.12, '#8fae78', 0, 0.02, 0.05).box(0.32, 0.05, 0.08, '#59646e', 0, -0.2, 0); },
  shot10: k => { for (let i = 0; i < 4; i++) k.box(0.95, 0.08, 0.17, '#c69a62', 0, 0.08, -0.33 + i * 0.22); for (const s of [-1, 0, 1]) k.box(0.13, 0.13, 0.85, '#a87c45', s * 0.38, -0.03, 0); },
  shot11: k => k.at(0, 0, 0, q => fish(q, 0.95), [0, -Math.PI / 2, 0]),
  shot12: k => k.cone(0.2, 0.8, '#c9f1ff', 0, 0, 0.15, { rot: [1.57, 0, 0], glow: true }).cone(0.2, 0.3, '#8fdcf5', 0, 0, -0.38, { rot: [-1.57, 0, 0], glow: true }),
  shot13: k => { for (const a of [0, Math.PI]) k.at(0, 0, 0, q => expired(q, 0.72), [0, a, 0]); },
  // --- L'arène du Maître du Temps : portails que l'on traverse (deux couleurs de plus à trois paires), ceux des zombies, les siens
  gate0: k => gate(k), gate1: k => gate(k, '#3fd0ff'), gate2: k => gate(k, '#ff6aa8'), gateZombie: k => gate(k, '#7ed957'), gateBoss: k => gate(k, '#b06cf0'),
  shot14: k => dart(k),
  tie: k => k.box(0.13, 0.1, 0.05, '#8f2a1d').cone(0.11, 0.62, '#c8402f', 0, -0.3, 0, { scale: [1, 1, 0.3] }).box(0.2, 0.3, 0.04, '#c8402f', 0, -0.62, 0, { rot: [0, 0, 0.78] }).box(0.2, 0.05, 0.05, '#ffd54f', 0, -0.45, 0, { rot: [0, 0, 0.4] }),
  plug: k => { k.soft(0.2, 0.2, 0.22, '#20262b', 0, 0, 0, 0.05); for (const s of [-1, 1]) k.tube(0.022, 0.022, 0.16, '#d9dee2', s * 0.05, 0, 0.18, { rot: [1.57, 0, 0] }); },
  // --- Projectiles et petits objets, tournés vers +z
  label: k => { k.soft(0.36, 0.05, 0.56, '#ffffff', 0, 0, 0, 0.02); for (let i = 0; i < 5; i++) k.box(0.24, 0.055, 0.025 + i % 2 * 0.03, '#14181b', 0, 0, -0.18 + i * 0.085); },
  plane: k => { for (const s of [-1, 1]) k.box(0.42, 0.025, 0.85, s > 0 ? '#ffffff' : '#dbe7f0', s * 0.2, 0.03, 0, { rot: [0, s * 0.42, -s * 0.12] }); k.box(0.04, 0.2, 0.85, '#b9ccd8', 0, -0.06, 0); },
  roll: k => k.tube(0.42, 0.42, 0.34, '#fbf8ee').tube(0.18, 0.18, 0.36, '#b98a4a').tube(0.1, 0.1, 0.37, '#5a4326').box(0.5, 0.3, 0.02, '#fbf8ee', 0.36, 0, 0.36),
  pda: k => { k.soft(0.5, 0.86, 0.14, '#20262b', 0, 0, 0, 0.05).box(0.38, 0.38, 0.02, '#7fd8ff', 0, 0.15, 0.075, { glow: true }).box(0.38, 0.38, 0.02, '#7fd8ff', 0, 0.15, -0.075, { glow: true }); for (const s of [-1, 1]) k.soft(0.1, 0.24, 0.2, '#f0a020', s * 0.25, 0.3, 0, 0.04); for (let i = 0; i < 9; i++) for (const z of [-0.08, 0.08]) k.box(0.08, 0.06, 0.02, '#e7ecee', (i % 3 - 1) * 0.12, -0.14 - (i / 3 | 0) * 0.1, z); },
  note: k => k.box(1, 0.09, 1, '#ffffff').box(0.7, 0.1, 0.07, '#8a8a8a', -0.05, 0, -0.15).box(0.55, 0.1, 0.07, '#8a8a8a', -0.12, 0, 0.12),
  shot0: k => k.at(0, -0.3, 0, d => quack(d)),
  shot1: k => k.soft(0.75, 0.5, 0.06, '#ffffff', 0, 0, 0, 0.02).box(0.5, 0.03, 0.08, '#3b5fa8', -0.15, 0.09, 0, { rot: [0, 0, -0.6] }).box(0.5, 0.03, 0.08, '#3b5fa8', 0.15, 0.09, 0, { rot: [0, 0, 0.6] }).ball(0.07, '#e8485a', 0, 0, 0.04),
  shot2: k => { k.tube(0.07, 0.07, 0.7, '#f3ecd6', 0, 0, 0, { rot: [1.57, 0, 0] }); for (const u of [-1, 1]) for (const v of [-1, 1]) k.ball(0.1, '#f3ecd6', v * 0.08, 0, u * 0.36); },
  shot3: k => { k.ball(0.26, '#d8302a', 0, 0, 0, { scale: [1, 0.7, 1.2] }).ball(0.15, '#20262b', 0, 0, 0.3); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.box(0.3, 0.03, 0.03, '#20262b', s * 0.32, -0.05, -0.18 + i * 0.18, { rot: [0, 0, -s * 0.4] }); k.box(0.03, 0.02, 0.5, '#20262b', 0, 0.18, -0.04); },
  shot5: k => k.soft(0.8, 0.54, 0.06, '#fff4d6', 0, 0, 0, 0.02).box(0.5, 0.03, 0.08, '#c8782a', -0.16, 0.1, 0, { rot: [0, 0, -0.6] }).box(0.5, 0.03, 0.08, '#c8782a', 0.16, 0.1, 0, { rot: [0, 0, 0.6] }).at(0.05, -0.12, 0.045, m => m.box(0.5, 0.17, 0.02, '#d8302a').box(0.4, 0.05, 0.03, '#ffffff'), [0, 0, 0.14]), // message d'absence
  // Tasse posée par terre par Samuel le vendredi.
  shot6: k => k.box(0.6, 0.76, 0.05, '#ffffff').box(0.6, 0.14, 0.07, '#542490', 0, 0.31, 0).box(0.44, 0.06, 0.07, '#8fc7a4', 0, 0.12, 0).box(0.44, 0.06, 0.07, '#8fc7a4', 0, -0.04, 0).box(0.44, 0.08, 0.07, '#d8302a', 0, -0.22, 0), // feuille d'heures
  shot7: k => k.at(0, 0, 0, t => COLD_TAG(t, 0, 0, 0, [0, 0, 0], 2.1)), // étiquette du Yétiquette
  // --- Chambre froide
  sticker: k => { // étiquette géante posée au sol, un coin qui rebique
    k.box(2.1, 0.05, 1.5, '#fffdf2', 0, 0.03, 0).box(2.1, 0.054, 0.3, '#ffd21f', 0, 0.032, -0.6); for (let i = 0, u = -0.8; i < 11; i++) { const w = [0.12, 0.05, 0.08, 0.05][i % 4]; k.box(w, 0.056, 0.6, '#14181b', u + w / 2, 0.034, 0.02); u += w + 0.07; } k.box(1.1, 0.056, 0.09, '#59646e', -0.25, 0.034, 0.5);
    k.box(0.5, 0.03, 0.5, '#e9e2c4', 0.92, 0.13, 0.6, { rot: [0.35, 0.78, 0.5] });
  },
  portal: k => portal(k, '#33c8ff'), portalOff: k => portal(k, '#52616c', false),
  probe: k => { // sonde de température sur trépied
    for (let i = 0; i < 3; i++) k.tube(0.04, 0.04, 0.8, '#59707f', Math.cos(i * 2.09) * 0.22, 0.36, Math.sin(i * 2.09) * 0.22, { rot: [Math.sin(i * 2.09) * -0.5, 0, Math.cos(i * 2.09) * 0.5] });
    k.soft(0.66, 0.9, 0.28, '#f4f8fb', 0, 1.15, 0, 0.07).soft(0.5, 0.4, 0.04, '#17324a', 0, 1.3, 0.14, 0.02).box(0.12, 0.05, 0.02, '#7fe9ff', -0.12, 1.3, 0.17, { glow: true }).box(0.05, 0.22, 0.02, '#7fe9ff', 0, 1.3, 0.17, { glow: true }).box(0.1, 0.22, 0.02, '#7fe9ff', 0.13, 1.3, 0.17, { glow: true }).tube(0.05, 0.05, 0.34, '#d8302a', 0, 0.9, 0.16).ball(0.09, '#d8302a', 0, 0.76, 0.16).tube(0.02, 0.02, 0.5, '#59707f', 0.2, 1.8, 0);
  },
  battery: k => k.soft(0.62, 0.9, 0.4, '#20262b', 0, 0, 0, 0.08).box(0.24, 0.14, 0.24, '#c9d2d8', 0, 0.5, 0).box(0.48, 0.2, 0.42, '#4bf08a', 0, -0.25, 0, { glow: true }).box(0.48, 0.2, 0.42, '#4bf08a', 0, 0, 0, { glow: true }).box(0.48, 0.2, 0.42, '#4bf08a', 0, 0.25, 0, { glow: true }),
  shard: k => k.box(1, 0.7, 0.8, '#ffffff', 0, 0, 0, { glow: true }),
  star: k => k.at(0, 0, 0, s => { for (let i = 0; i < 5; i++) s.at(0, 0, 0, a => a.cone(0.13, 0.36, '#ffd83a', 0, 0.2, 0, { glow: true, scale: [1, 1, 0.4] }), [0, 0, i * 1.257]); }),
  cup: k => k.tube(0.42, 0.37, 0.8, '#ffffff', 0, 0.42, 0).tube(0.36, 0.36, 0.03, '#4a2916', 0, 0.81, 0).tube(0.41, 0.4, 0.17, '#e8872a', 0, 0.42, 0).ring(0.22, 0.065, '#ffffff', 0.5, 0.42, 0),
  shot4: k => { k.box(0.6, 0.03, 0.78, '#efe6ff'); for (let i = 0; i < 4; i++) k.box(0.42, 0.04, 0.05, '#6b3f8f', 0, 0, -0.25 + i * 0.13); k.ball(0.07, '#e8485a', 0.15, 0.02, 0.28); },
  chunk: k => k.box(1, 0.7, 0.3, '#c99a5e'),
  drop: k => k.ball(0.1, '#ffffff', 0, 0, 0, { scale: [5, 5, 5] }),
  // --- Appareils et bonus
  parcel: k => { carton(k, 0.72, 0.52, 0.62); k.ball(0.09, '#ff3020', -0.22, 0.54, 0.12, { glow: true }); },
  trap: k => { carton(k, 0.72, 0.52, 0.62); for (const r of [-0.8, 0.8]) k.box(0.8, 0.03, 0.13, '#d8231a', 0, 0.54, 0, { rot: [0, r, 0], glow: true }); },
  turret: k => { k.soft(0.95, 0.55, 0.8, '#4c585f', 0, 0.55, 0, 0.08).soft(0.95, 0.16, 0.8, '#e4eaee', 0, 0.86, 0, 0.05).soft(0.3, 0.2, 0.55, '#20262b', 0, 0.55, 0.55, 0.04).box(0.24, 0.02, 0.2, '#ffffff', 0, 0.55, 0.88).ball(0.06, '#48f08c', 0.32, 0.6, 0.41, { glow: true }); for (let i = 0; i < 3; i++) k.tube(0.04, 0.04, 0.45, '#7d8a92', Math.cos(i * 2.09) * 0.3, 0.16, Math.sin(i * 2.09) * 0.3); },
  post: k => k.soft(0.36, 1.5, 0.36, '#eef2f5', 0, 0.75, 0, 0.1).box(0.2, 1, 0.38, '#2c8bff', 0, 0.85, 0, { glow: true }).box(0.38, 1, 0.2, '#2c8bff', 0, 0.85, 0, { glow: true }).tube(0.32, 0.36, 0.1, '#39434a', 0, 0.05, 0),
  // Chaise à roulettes : on y est assis face à -z.
  seat: k => {
    for (let i = 0; i < 5; i++) { const a = i * 1.257; k.box(0.42, 0.06, 0.08, '#20242f', Math.cos(a) * 0.2, 0.13, Math.sin(a) * 0.2, { rot: [0, -a, 0] }).ball(0.07, '#14181b', Math.cos(a) * 0.4, 0.07, Math.sin(a) * 0.4); }
    k.tube(0.05, 0.05, 0.36, '#8790a5', 0, 0.32, 0).soft(0.84, 0.16, 0.8, '#ffffff', 0, 0.56, 0, 0.07).soft(0.78, 0.86, 0.13, '#ffffff', 0, 1.1, 0.42, 0.06);
    for (const s of [-1, 1]) k.box(0.07, 0.3, 0.07, '#20242f', s * 0.46, 0.72, 0.05).soft(0.12, 0.07, 0.5, '#20242f', s * 0.46, 0.88, 0, 0.03);
  },
  page: k => k.box(0.42, 0.02, 0.58, '#ffffff').box(0.28, 0.024, 0.05, '#7d889c', 0, 0, -0.15).box(0.28, 0.024, 0.05, '#7d889c', 0, 0, 0).box(0.18, 0.024, 0.05, '#7d889c', -0.05, 0, 0.15),
  // Convoyeurs : une latte du tapis (longueur 1, ajustée à l'affichage), au ras du sol pour ne pas couvrir les pieds ni les marques, et un carton qui avance.
  slat: k => k.box(2.25, 0.02, 0.9, '#59656c', 0, 0, 0).box(2.25, 0.028, 0.1, '#8b979e', 0, 0, 0.4),
  freight: k => carton(k, 1.05, 0.8, 0.95),
  goldduck: k => { quack(k, 1.1); }, ...RELIC_PROPS, ...TOWER_PROPS, ...ROUTE_PROPS, ...TRIP_PROPS, ...ARM_PROPS,
  // Camion qui recule : son arrière est à l'origine, il s'étend vers -z.
  lorry: k => {
    k.soft(3.3, 2.5, 5.4, '#e9eef2', 0, 1.75, -2.7, 0.1).box(3.34, 0.35, 5.3, '#d6342a', 0, 1.35, -2.7).box(2.9, 2.1, 0.06, '#1b2026', 0, 1.7, 0).box(3.2, 0.3, 6.9, '#20262b', 0, 0.45, -3.4);
    for (const s of [-1, 1]) { k.box(1.4, 2.2, 0.08, '#cfd8de', s * 2.15, 1.7, 0.42, { rot: [0, s * -0.9, 0] }).box(0.35, 0.16, 0.08, '#ff2a1a', s * 1.35, 0.5, 0.05, { glow: true }); for (const z of [-0.9, -1.9, -6]) k.tube(0.45, 0.45, 0.35, '#14181b', s * 1.4, 0.45, z, { rot: [0, 0, 1.57] }); for (let i = 0; i < 4; i++) k.box(0.2, 0.18, 0.05, i % 2 ? '#20262b' : '#ffc917', s * (1.5 - i * 0.2), 0.72, 0.03); }
    k.soft(3, 2, 1.7, '#2f6fd0', 0, 1.6, -6.4, 0.2).box(2.6, 0.8, 0.05, '#9fd0ee', 0, 2, -7.26);
  },
  // Bras de la filmeuse, avec sa bobine : il tourne autour de l'axe.
  spool: k => k.box(0.22, 2.5, 0.22, '#f2c21f', 0, 1.35, -1.05).box(0.2, 0.2, 1.1, '#f2c21f', 0, 2.55, -0.55).tube(0.2, 0.2, 0.9, '#dff6ff', 0.05, 1.3, -0.8).tube(0.08, 0.08, 1.1, '#20262b', 0.05, 1.3, -0.8).ball(0.12, '#ff3a20', 0, 2.75, 0, { glow: true }),
  // Transpalette de l'entrepôt : gros, jaune et noir, gyrophare rouge, chargé de cartons à l'avant (+z).
  truck: k => {
    k.soft(1.5, 0.85, 1, '#ffc917', 0, 0.62, -1.05, 0.12).soft(1.3, 0.3, 0.5, '#20262b', 0, 1.15, -1.15, 0.08).box(0.12, 1.5, 0.12, '#20262b', -0.55, 1.5, -0.62).box(0.12, 1.5, 0.12, '#20262b', 0.55, 1.5, -0.62).box(1.3, 0.12, 0.16, '#20262b', 0, 2.25, -0.62);
    k.tube(0.16, 0.18, 0.12, '#20262b', 0, 2.36, -0.62).ball(0.17, '#ff2a1a', 0, 2.5, -0.62, { glow: true });
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) k.box(0.02, 0.18, 0.17, i % 2 ? '#20262b' : '#ffc917', s * 0.77, 0.35, -1.46 + i * 0.17); for (const s of [-1, 1]) { k.tube(0.24, 0.24, 0.2, '#14181b', s * 0.62, 0.24, -1.1, { rot: [0, 0, 1.57] }).box(0.24, 0.1, 2, '#c9ced1', s * 0.36, 0.14, 0.5); }
    for (let i = 0; i < 4; i++) k.box(1.6, 0.09, 0.4, '#c69a62', 0, 0.3, -0.24 + i * 0.5); for (const s of [-1, 0, 1]) k.box(0.18, 0.16, 1.9, '#a57c48', s * 0.68, 0.18, 0.5);
    for (const [x, y, z, w, h, c] of [[-0.4, 0.35, 0.05, 0.76, 0.7, '#b98549'], [0.4, 0.35, 0.05, 0.76, 0.58, '#c99a5e'], [-0.4, 0.35, 0.95, 0.76, 0.6, '#c99a5e'], [0.4, 0.35, 0.95, 0.76, 0.72, '#b98549'], [-0.35, 1.05, 0.05, 0.74, 0.5, '#c99a5e'], [0.38, 1.07, 0.9, 0.7, 0.46, '#c99a5e']]) k.box(w, h, 0.82, c, x, y + h / 2, z).box(0.1, h + 0.01, 0.83, '#e8cf9c', x, y + h / 2, z).box(0.2, 0.14, 0.02, '#ffffff', x + 0.2, y + h * 0.35, z + 0.42);
  },
  jack: k => { for (const s of [-1, 1]) k.box(0.22, 0.1, 1.5, '#c9ced1', s * 0.26, 0.12, 0.55); k.soft(0.85, 0.55, 0.45, '#ee6f1b', 0, 0.38, -0.35, 0.08).tube(0.05, 0.05, 1.1, '#20262b', 0, 0.95, -0.65, { rot: [-0.45, 0, 0] }).tube(0.05, 0.05, 0.5, '#20262b', 0, 1.42, -0.87, { rot: [0, 0, 1.57] }); for (const s of [-1, 1]) k.tube(0.13, 0.13, 0.1, '#20262b', s * 0.3, 0.13, -0.45, { rot: [0, 0, 1.57] }); },
  drone: k => { k.soft(0.52, 0.26, 0.6, '#4a5b8c', 0, 0, 0, 0.1).ball(0.09, '#ff4a3a', 0, -0.02, 0.3, { glow: true }).box(0.3, 0.26, 0.3, '#b98549', 0, -0.3, 0); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.tube(0.03, 0.03, 0.5, '#2b3338', x * 0.32, 0.04, z * 0.32, { rot: [1.57, x * z * 0.785, 0] }).tube(0.05, 0.05, 0.12, '#2b3338', x * 0.5, 0.1, z * 0.5); },
  rotor: k => k.box(0.72, 0.02, 0.07, '#dfe9ee'),
  donut: k => { k.ring(0.3, 0.15, '#d9964a', 0, -0.03, 0).ring(0.3, 0.145, '#ff7eb0', 0, 0, 0.035); for (let i = 0; i < 12; i++) { const a = i * 0.524; k.box(0.09, 0.03, 0.03, ['#ffffff', '#ffe14d', '#7fd0ee', '#6b3d22'][i % 4], Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.18, { rot: [0, 0, i * 1.9] }); } },
  crate: k => { k.box(1.5, 1.15, 1.2, '#a9753c', 0, 0.58, 0).box(0.24, 1.16, 1.21, '#e8cf9c', 0, 0.58, 0).box(1.51, 0.16, 1.21, '#c99a5e', 0, 1.02, 0).box(0.42, 0.32, 0.02, '#ffffff', 0.45, 0.45, 0.61).box(0.5, 0.26, 0.02, '#e23a2c', -0.42, 0.45, 0.61, { glow: true }); for (let i = 0; i < 6; i++) k.box(0.03, 0.2, 0.01, '#14181b', 0.32 + i * 0.055, 0.45, 0.622); },
  tomb: k => k.soft(0.8, 1.15, 0.26, '#aeb7bc', 0, 0.6, 0, 0.12).soft(0.6, 0.85, 0.05, '#c9d0d4', 0, 0.64, 0.12, 0.02).soft(1.1, 0.18, 0.6, '#8f9a9f', 0, 0.09, 0, 0.05).box(0.3, 0.06, 0.02, '#59656c', 0, 0.78, 0.15).box(0.06, 0.3, 0.02, '#59656c', 0, 0.72, 0.15),
  film: k => { for (let i = 0; i < 5; i++) k.tube(0.42, 0.44, 0.13, '#e4f8ff', 0, 0.4 + i * 0.27, 0, { rot: [0.12, i, 0.1] }); },
  croissant: k => { for (let i = -3; i <= 3; i++) { const a = i * 0.36, q = 1.25 - Math.abs(i) * 0.26; k.ball(0.13, i % 2 ? '#d98a35' : '#eaa550', Math.sin(a) * 0.36, 0, Math.cos(a) * 0.36 - 0.3, { scale: [q * 0.8, q, q], rot: [0, a, 0] }); } },
  pastry: k => { k.soft(1.05, 0.2, 0.7, '#ffffff', 0, 0, 0, 0.04).box(0.95, 0.02, 0.6, '#f4d9e4', 0, 0.105, 0); // couvercle rabattu vers l'avant, loin du visage
    k.box(1.05, 0.4, 0.035, '#fff6ea', 0, -0.13, 0.4, { rot: [-0.14, 0, 0] }).box(0.93, 0.05, 0.02, '#e8485a', 0, 0.0, 0.405, { rot: [-0.14, 0, 0] }).box(0.93, 0.05, 0.02, '#e8485a', 0, -0.26, 0.442, { rot: [-0.14, 0, 0] }); k.at(0, -0.17, 0.44, c => PROPS.croissant(c), [1.43, 0, 0], 0.32);
    for (let i = 0; i < 6; i++) k.at((i % 3 - 1) * 0.29, 0.18, i < 3 ? -0.12 : 0.17, c => PROPS.croissant(c), [0, i * 0.8, 0], 0.5); },
  mug: k => mug(k, 0, 0, 0, '#ffffff'),
};
export function prop(name) { const k = new Kit(); PROPS[name](k); return { body: k }; }
