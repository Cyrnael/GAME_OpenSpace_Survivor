// Le Laveur de vitres zombie (boss 25) et ses affaires : nacelle, seau d'eau savonneuse, Raclette géante.
import { figure } from './people.js';
import { OFFICE_CHIEFS, OFFICE_CAPS, OFFICE_PROPS } from './chiefs-tour.js';

const B = '#2f8fc0', D = '#1f5f86', W = '#ffffff', K = '#1c222b', Y = '#ffc53a', F = '#eefaff';
const held = (f, side, fn) => f[side].at(0, -0.47, 0, fn, [1.42, 0, 0]);
const squeegee = (k, w = 0.8, h = 1.1) => k.tube(0.05, 0.05, h, Y, 0, h / 2 - 0.2, 0).soft(0.2, 0.16, 0.14, D, 0, h - 0.18, 0, 0.03).box(w, 0.12, 0.12, '#c9d3da', 0, h - 0.06, 0).box(w + 0.06, 0.1, 0.05, K, 0, h + 0.04, 0);
function laveur() {
  const f = figure({ zombie: true, tie: false, skin: '#8fb39a', body: B, pants: D, hair: null }), b = f.body;
  b.soft(0.52, 0.5, 0.1, D, 0, 0.72, 0.24, 0.03).box(0.34, 0.2, 0.05, W, 0, 0.8, 0.3); for (const s of [-1, 1]) b.box(0.09, 0.62, 0.05, D, s * 0.2, 1.08, 0.23, { rot: [-0.12, 0, 0] }).ball(0.05, Y, s * 0.2, 0.98, 0.3); // salopette
  b.tube(0.37, 0.38, 0.12, '#7a4b28', 0, 0.52, 0, { scale: [1, 1, 0.85] }).box(0.16, 0.14, 0.05, Y, 0, 0.52, 0.33).box(0.14, 0.34, 0.1, '#f0a63a', 0.4, 0.42, 0.05).ball(0.17, '#f3d34a', -0.42, 0.42, 0.08, { scale: [1, 0.8, 0.7] }); // ceinture, chiffon et éponge
  b.at(0, 1.2, -0.33, k => k.ring(0.24, 0.05, '#e8485a', 0, 0, 0).ring(0.24, 0.05, '#e8485a', 0.05, -0.05, -0.08)); // corde en bandoulière
  f.head(h => { h.dome(0.46, W, 0, 0.06, -0.01, 1.42).soft(0.54, 0.05, 0.4, D, 0, 0.13, 0.4, 0.02).box(0.86, 0.08, 0.86, B, 0, 0.12, -0.02, { scale: [0.98, 1, 0.98] });
    h.soft(0.42, 0.13, 0.1, '#4a3a2c', 0, -0.07, 0.4, 0.04).ball(0.09, '#4a3a2c', -0.23, -0.1, 0.37).ball(0.09, '#4a3a2c', 0.23, -0.1, 0.37); // grosse moustache
    for (const [x, y, z, r] of [[-0.2, 0.52, 0.1, 0.17], [0.05, 0.57, 0.02, 0.2], [0.26, 0.5, 0.06, 0.14], [0.02, 0.5, 0.24, 0.13]]) h.ball(r, F, x, y, z); }); // mousse sur la casquette
  held(f, 'armR', k => squeegee(k, 0.95, 1.25)); held(f, 'armL', k => k.at(0, 0, 0.12, q => { q.tube(0.27, 0.2, 0.4, '#e8485a', 0, -0.1, 0).ring(0.27, 0.025, '#c9d3da', 0, 0.1, 0, { rot: [1.57, 0, 0] }); for (const [x, z, r] of [[-0.1, 0.05, 0.14], [0.1, -0.03, 0.15], [0, 0.1, 0.13]]) q.ball(r, F, x, 0.14, z); }, [-1.42, 0, 0]));
  return f;
}
export const TOWER_CHIEFS = { 25: laveur, ...OFFICE_CHIEFS };
export const TOWER_CAPS = { ...OFFICE_CAPS, nacelle: 1, wiper: 8, suds: 46, relic5: 8, shot20: 90 };
export const TOWER_PROPS = {
  ...OFFICE_PROPS,
  // Origine : aux pieds du laveur.
  nacelle: k => { k.box(3.1, 0.14, 1.5, '#8d6b45', 0, -0.07, 0); for (const z of [-0.72, 0.72]) for (const y of [0.45, 0.9]) k.box(3.1, 0.07, 0.07, Y, 0, y, z); for (const x of [-1.5, -0.5, 0.5, 1.5]) for (const z of [-0.72, 0.72]) k.box(0.08, 0.95, 0.08, Y, x, 0.45, z); for (const s of [-1, 1]) k.box(0.12, 1.5, 0.5, '#8a95a1', s * 1.5, 0.75, 0).box(0.07, 0.95, 1.5, Y, s * 1.5, 0.45, 0); k.tube(0.26, 0.2, 0.42, '#4f7fb0', 1.05, 0.2, 0.35).ball(0.17, F, 1, 0.45, 0.35).ball(0.15, F, 1.16, 0.44, 0.3).box(1.5, 0.42, 0.04, W, -0.3, 0.62, 0.77).box(1.36, 0.08, 0.05, B, -0.3, 0.68, 0.775).box(0.9, 0.06, 0.05, B, -0.3, 0.55, 0.775); },
  // Raclette géante en plein balayage : toute la hauteur de l'image. Elle avance vers la droite.
  wiper: k => { k.box(0.45, 23, 0.7, '#dfe6ec', 0, 11.4, 0).box(0.28, 23.2, 0.4, K, 0.34, 11.4, 0).soft(0.9, 2.4, 0.9, D, -0.5, 11.4, 0, 0.1).tube(0.26, 0.26, 5, Y, -3, 11.4, 0, { rot: [0, 0, 1.57] }); for (let i = 0; i < 9; i++) k.ball(0.34, F, 0.4, 1 + i * 2.6, 0.35); },
  suds: k => k.blob(1, 9, F, 0, 0, 0).blob(0.6, 7, '#cdeefc', 0.6, 0.5, 0.3).blob(0.5, 7, W, -0.6, 0.4, 0.4),
  // Le compagnon : une raclette qui sautille, avec deux yeux.
  relic5: k => { squeegee(k, 1.05, 1.15); for (const s of [-1, 1]) k.ball(0.1, W, s * 0.13, 1.0, 0.13).ball(0.05, K, s * 0.13, 1.0, 0.21); k.ball(0.14, F, -0.42, 1.28, 0).ball(0.11, F, 0.36, 1.26, 0.03).ball(0.1, F, 0.1, 1.27, 0.05); },
  shot20: k => { k.blob(0.24, 9, '#8fd8f5', 0, 0, 0); for (const [x, y, z, r] of [[0.17, 0.12, 0.08, 0.13], [-0.16, 0.1, 0.12, 0.12], [0.02, -0.16, 0.14, 0.12], [0.05, 0.2, -0.1, 0.1]]) k.ball(r, W, x, y, z); },
};
