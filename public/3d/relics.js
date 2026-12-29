// Objets uniques en 3D (src/relics.js) : modèles, compagnon qui suit son joueur, cravate tendue, boule de neige, zombie piraté.
import { RELIC, RELICS } from '../../src/relics.js';

const tag = (k, x, y, z, rot) => k.at(x, y, z, d => { d.box(0.46, 0.3, 0.03, '#ffffff', 0, 0, 0); for (const [u, w] of [[-0.16, 0.04], [-0.09, 0.02], [-0.02, 0.05], [0.06, 0.02], [0.13, 0.05]]) d.box(w, 0.2, 0.035, '#1c2226', u, 0, 0.002); }, rot);
export const RELIC_CAPS = { relic2: 8, relic3: 8, relic4: 24, snowball: 8, tiebit: 80 };
export const RELIC_PROPS = {
  // Une cravate violette à rayures dorées qui sautille toute seule.
  relic2: k => { k.soft(0.3, 0.2, 0.18, '#5c3cc0', 0, 1.12, 0, 0.06).soft(0.24, 0.34, 0.1, '#8a6bf0', 0, 0.86, 0, 0.03).soft(0.36, 0.42, 0.1, '#8a6bf0', 0, 0.52, 0, 0.03).box(0.27, 0.27, 0.098, '#8a6bf0', 0, 0.32, 0, { rot: [0, 0, 0.785] }); for (const [y, w] of [[0.8, 0.3], [0.58, 0.4], [0.36, 0.42]]) k.box(w, 0.07, 0.115, '#ffd23f', 0, y, 0, { rot: [0, 0, -0.45] }); for (const s of [-1, 1]) k.ball(0.05, '#ffffff', s * 0.07, 1.14, 0.1).ball(0.026, '#1c2226', s * 0.07, 1.14, 0.145); },
  // Une petite boule de neige couverte d'étiquettes.
  relic3: k => { k.ball(0.4, '#f4fbff', 0, 0.4, 0); tag(k, 0.1, 0.5, 0.385, [-0.25, 0.2, 0.2]); tag(k, -0.36, 0.42, 0.12, [0, -1.2, -0.3]); tag(k, 0.36, 0.36, -0.12, [0, 1.8, 0.4]); tag(k, -0.05, 0.79, -0.05, [-1.5, 0, 0.5]); },
  // Une clé USB avec une tête de mort.
  relic4: k => { k.box(0.3, 0.26, 0.12, '#d3dbe2', 0, 1.02, 0).box(0.07, 0.09, 0.125, '#39434a', -0.07, 1.05, 0).box(0.07, 0.09, 0.125, '#39434a', 0.07, 1.05, 0).soft(0.56, 0.72, 0.22, '#1f2b24', 0, 0.55, 0, 0.06).box(0.42, 0.56, 0.235, '#8dff4a', 0, 0.55, 0, { glow: true }); for (const s of [-1, 1]) k.box(0.1, 0.11, 0.245, '#16201a', s * 0.1, 0.62, 0).box(0.05, 0.1, 0.245, '#16201a', s * 0.06, 0.4, 0); k.box(0.05, 0.1, 0.245, '#16201a', 0.18, 0.4, 0).box(0.05, 0.1, 0.245, '#16201a', -0.18, 0.4, 0); },
  // Rayon 1 : agrandie à l'affichage.
  snowball: k => { k.ball(1, '#f4fbff', 0, 0, 0); for (let i = 0; i < 9; i++) { const a = i * 2.4, h = -0.85 + i * 0.21, w = Math.sqrt(1 - h * h); k.at(0, 0, 0, d => tag(d, 0, 0, 1, [0, 0, (i % 3 - 1) * 0.5]), [-Math.asin(h), a, 0]); if (i % 2) k.ball(0.24, '#ffffff', Math.cos(a) * w * 0.86, h * 0.86, Math.sin(a) * w * 0.86); } },
  tiebit: k => k.box(0.36, 0.09, 1.06, '#8a6bf0').box(0.37, 0.1, 0.24, '#ffd23f', 0, 0, 0.1),
};
export const palOf = n => n > 1 ? 'relic' + n : 'goldduck';
export const glowOf = n => RELICS[n]?.color ?? '#ffe14d';

export const relicStage = ({ item, mark, light, puff, U, size }) => ({
  // Le zombie piraté : cercle vert et clé au-dessus de la tête.
  pirate(x, y, k, now) { mark('dash', x, y, 34 * k, '#8dff4a', 0.95, 0.05, now / 500); mark('disc', x, y, 30 * k, '#8dff4a', 0.3, 0.04, 0, null, true); item('relic4').at(x / U, 1.75 * k + Math.sin(now / 160) * 0.06, y / U, 0, now / 420, 0, 0.55); },
  draw(list, player, zombie, place, now) {
    for (const e of list ?? []) {
      if (e[3] === RELIC.snow) {
        const [x, y] = place(e), r = e[4] / U; mark('disc', x, y, e[4] * 1.15, '#5fb8e6', 0.35, 0.035); item('snowball').at(x / U, r * 0.95, y / U, now / 170, now / 900, 0, r);
        for (let j = 0; j < 4; j++) { const f = (now / 500 + j / 4) % 1, a = j * 2.4 + now / 700; puff(x + Math.cos(a) * e[4] * (0.7 + f * 0.6), 0.12 + f * 0.5, y + Math.sin(a) * e[4] * (0.7 + f * 0.6), 0.16 * (1 - f), '#e9f7ff'); }
        continue;
      }
      const p = player(e[4]), z = zombie(e[5]); if (!p || !z) continue;
      // Une courbe de petits morceaux : la cravate traîne derrière le mouvement.
      const n = 9, at = f => { const b = Math.sin(f * Math.PI); return [p[0] + (z[0] - p[0]) * f + (z[1] - p[1]) * 0.2 * b, 1.15 + 0.35 * b, p[1] + (z[1] - p[1]) * f - (z[0] - p[0]) * 0.2 * b]; };
      for (let j = 0; j < n; j++) { const a = at(j / n), b = at((j + 1) / n), dx = b[0] - a[0], dy = b[2] - a[2], len = Math.hypot(dx, dy) / U; item('tiebit').at((a[0] + b[0]) / 2 / U, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 / U, -Math.atan2(b[1] - a[1], len), Math.atan2(dx, dy), 0, size(1, 1, Math.max(0.05, len))); }
      mark('thick', p[0], p[1], Math.hypot(z[0] - p[0], z[1] - p[1]), '#b79bff', 0.28, 0.04); light(1, z[0], z[1], '#b79bff', 14);
    }
  },
});
