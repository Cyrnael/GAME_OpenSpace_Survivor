// Les figurines : employés, zombies et boss. Un personnage = un corps et quatre membres qui pivotent.
import * as T from 'three';
import { Kit } from './kit.js';
import { chief } from './chiefs.js';
import { barrage } from './chiefs-route.js';
import { timeMaster } from './master.js';
import { DUCK, GIANT, TEMP, PALLET, BARCODE, DEADZONE, TERMINAL, FIVES, BONE, COPY, GUARD, GHOST, BARRIER } from '../../src/shared.js';

// Dessus de chaussure : demi-boule allongée. Boucle de ceinture.
const shoes = new Map(), SHOE = n => { if (!shoes.has(n)) shoes.set(n, new T.SphereGeometry(0.125, n, 4, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.86, 0.95, 1.33).toNonIndexed()); return shoes.get(n); };
const BUCKLE = new T.BoxGeometry(0.07, 0.045, 0.02).toNonIndexed();
const HAIR = ['#5b3a26', '#5b3a26', '#6b3f22', '#1f1a18', '#2c2622', '#a9adb4'];
// Point d'attache de chaque membre, avant agrandissement.
export const JOINTS = { body: [0, 0, 0], legL: [-0.15, 0.46, 0], legR: [0.15, 0.46, 0], armL: [-0.36, 1.05, 0], armR: [0.36, 1.05, 0] };

// Le buste et la tête sont des surfaces connues : tout ce qui se porte (col, cravate, gilet, sourcils) est posé dessus et suit leur arrondi.
const TORSO = [[1.24, 0.1], [1.19, 0.17], [1.12, 0.262], [1.03, 0.31], [0.92, 0.328], [0.8, 0.326], [0.68, 0.315], [0.57, 0.3], [0.5, 0.285], [0.47, 0.2]], FLAT = 0.82;
const girth = y => { for (let i = 1; i < TORSO.length; i++) if (y >= TORSO[i][0]) { const [a, p] = TORSO[i - 1], [b, q] = TORSO[i], f = Math.min(1, (y - b) / (a - b)); return q + (p - q) * f; } return 0.2; };
export const chest = (x, y, off = 0) => { const r = girth(y) + off; return [x, y, FLAT * Math.sqrt(Math.max(0, r * r - x * x))]; };
const HEAD = 0.42, face = (x, y, off = 0) => { const r = HEAD + off, h = r * 0.95; return [x, y, Math.sqrt(Math.max(0, r * r * (1 - y * y / (h * h)) - x * x))]; };
// Vêtement enfilé par-dessus le buste, de la hauteur a à la hauteur b. gap(y) : demi-ouverture devant.
export function wear(b, a, z, c, off = 0.02, gap = null, n = 18) {
  const k = b.sides(n, 1.4), ys = [a, ...TORSO.map(t => t[0]).filter(y => y < a - 0.02 && y > z + 0.02), z], rows = ys.length, at = (u, v, i) => { const y = ys[i], r = girth(y) + (i === 0 || i === rows - 1 ? off * 0.85 : off), g = gap ? Math.asin(Math.min(1, gap(y) / r)) : 0, t = g + v * (Math.PI * 2 - g * 2), lip = gap && (v === 0 || v === 1) ? -off * 0.25 : 0; return [Math.sin(t) * (r + lip), y, Math.cos(t) * (r + lip) * FLAT]; };
  return b.sheet(rows, gap ? k + 1 : k, at, c, { loop: !gap });
}
const arc = (x0, x1, n, fn) => Array.from({ length: n }, (_, i) => { const f = i / (n - 1); return [x0 + (x1 - x0) * f, ...fn(f)]; });
// Chemise blanche dans l'encolure, pointes de col et cravate nouée.
function neckwear(b, shirt, tie, bent = 0) {
  b.sheet(6, 7, (u, v) => chest((v * 2 - 1) * (0.135 - 0.13 * u), 1.14 - u * 0.36, 0.011), shade(shirt, 0.86));
  b.stroke(chest, [[0, 1.1, 0.034], [bent * 0.2, 1.03, 0.026], [bent * 0.6, 0.9, 0.044], [bent, 0.76, 0.056], [bent * 1.15, 0.69, 0.004]], tie, 0.018, 0.014);
  b.stroke(chest, [[0, 1.125, 0.034], [0, 1.085, 0.044], [0, 1.045, 0.028]], tie, 0.03, 0.022);
  for (const s of [-1, 1]) b.sheet(5, 4, (u, v) => { const w = s > 0 ? v : 1 - v, l = 0.012 + 0.075 * u, r = 0.185 - 0.09 * u; return chest(s * (l + (r - l) * w), 1.135 - u * (0.145 - 0.02 * w), 0.02 + 0.014 * Math.sin(u * 2.6)); }, shirt);
}
// Chevelure : une coque posée sur le crâne. low : hauteur de l'implantation devant, side et nape : sur les tempes et la nuque ; puff : volume ; part : côté de la raie.
const HAIRDO = {
  tousled: { low: 0.225, side: -0.06, nape: -0.24, puff: 0.075, quiff: 0.06, part: 0.5, wave: 0.02 },
  slick: { low: 0.23, side: 0.0, nape: -0.24, puff: 0.05, quiff: 0.045, part: -0.6, wave: 0.006 },
  curly: { low: 0.2, side: -0.03, nape: -0.22, puff: 0.085, quiff: 0.02, part: 0.2, wave: 0.028 },
  silver: { low: 0.255, side: -0.02, nape: -0.22, puff: 0.045, quiff: 0.05, part: 0.7, wave: 0.008 },
  under: { low: 0.12, side: -0.12, nape: -0.24, puff: 0.022, quiff: 0, part: 0, wave: 0 },
  wild: { low: 0.2, side: -0.02, nape: -0.22, puff: 0.05, quiff: 0.05, part: 0.4, wave: 0.03 },
};
export function mane(h, c, style, n = 18, rows = 6) {
  const { low, side, nape, puff, quiff, part, wave } = HAIRDO[style], k = h.sides(n, 1.4), clip = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
  h.sheet(rows, k, (u, v) => {
    const a = v * Math.PI * 2, cz = Math.cos(a), sx = Math.sin(a), front = clip(cz, 0.35, 0.8), back = clip(-cz, 0.05, 0.6);
    const edge = side + (low - side + 0.05 * (sx * part) * 1.6) * front + (nape - side) * back; // implantation
    const end = Math.acos(Math.max(-1, Math.min(1, edge / 0.4))), t = end * (u === 1 ? 1 : 0.02 + 1.12 * u), tuck = u === 1 ? -0.035 : 0;
    const vol = u === 1 ? 0 : puff * (0.55 + 0.45 * Math.sin(Math.PI * (0.25 + u * 0.6))) + quiff * front * Math.exp(-(((u - 0.78) / 0.24) ** 2)) * (1 + sx * part * 1.2) + wave * Math.sin(a * Math.round(k / 3) + u * 5) * u, r = HEAD + 0.004 + vol + tuck;
    return [Math.sin(t) * sx * r, Math.cos(t) * r * 0.96, Math.sin(t) * cz * r];
  }, c, { loop: true });
}
const DARKER = new Map(), shade = (c, k = 0.82) => { const id = c + k; if (!DARKER.has(id)) { const v = parseInt(c.slice(1), 16), f = q => Math.round((v >> q & 255) * k).toString(16).padStart(2, '0'); DARKER.set(id, '#' + f(16) + f(8) + f(0)); } return DARKER.get(id); };

// o : body, skin, hair, zombie. Renvoie les pièces, et la tête pour y poser des accessoires.
export function figure({ body, skin, hair, zombie, pants = zombie ? '#3f4450' : '#2b3a5c', torn = zombie, tie = true, smile = true, thumbs = true, style = zombie ? 'wild' : 'slick', brow }) {
  const f = { body: new Kit(), legL: new Kit(), legR: new Kit(), armL: new Kit(), armR: new Kit() }, b = f.body, n = zombie ? 7 : 10;
  for (const k of [f.legL, f.legR]) k.turn([[0.06, 0.1], [0, 0.135], ...(zombie ? [] : [[-0.16, 0.125]]), [-0.3, 0.115], [-0.4, 0.125]], n, pants) // jambe de pantalon, puis chaussure et semelle
    .add(SHOE(zombie ? 7 : 12), '#23252f', 0, -0.44, 0.045).box(0.215, 0.035, 0.33, '#0f1016', 0, -0.452, 0.045);
  for (const [k, s] of [[f.armL, 1], [f.armR, -1]]) k.turn([[0.062, 0], [0.04, 0.08], [-0.03, 0.112], ...(zombie ? [] : [[-0.16, 0.104]]), [-0.28, 0.098], [-0.36, 0.104], [-0.37, 0.07]], n, body)
    .turn([[-0.345, 0.111], [-0.385, 0.111], [-0.388, 0.06]], n, shade(body, 0.8)).ball(0.105, skin, 0, -0.45, 0.005, { scale: [0.82, 1.02, 0.95] }); // manche, revers et main
  if (thumbs) for (const [k, s] of [[f.armL, 1], [f.armR, -1]]) k.ball(0.045, skin, -s * 0.045, -0.425, 0.085, { scale: [0.9, 1.35, 0.9] });
  b.turn(TORSO, zombie ? 11 : 18, body, 0, 0, 0, { scale: [1, 1, FLAT] }).turn([[0.53, 0.27], [0.5, 0.292], [0.42, 0.272], [0.36, 0.12]], zombie ? 11 : 16, pants, 0, 0, 0, { scale: [1, 1, FLAT] });
  if (!zombie) b.turn([[0.545, 0.302], [0.54, 0.312], [0.505, 0.306], [0.5, 0.28]], 16, '#1f2430', 0, 0, 0, { scale: [1, 1, FLAT] }).add(BUCKLE, '#d9b45a', 0, 0.522, 0.256); // ceinture
  if (tie) neckwear(b, zombie ? '#d5d6c4' : '#ffffff', zombie ? '#7d3a34' : '#d23b2d', zombie ? 0.07 : 0);
  if (torn) { b.stroke(chest, [[-0.27, 0.8, 0.012], [-0.2, 0.76, 0.06], [-0.12, 0.7, 0.045], [-0.08, 0.66, 0.008]], '#5c7a3d', 0.007, 0.004); b.stroke(chest, [[0.12, 0.66, 0.008], [0.19, 0.62, 0.05], [0.25, 0.6, 0.012]], '#5c7a3d', 0.007, 0.004); }
  f.head = fn => b.at(0, 1.52, 0, fn, [0, 0, zombie ? 0.14 : 0]);
  f.head(h => {
    h.ball(HEAD, skin, 0, 0, 0, { scale: [1, 0.95, 1] });
    const lash = brow ?? (hair ? shade(hair, 0.8) : '#6b4a34'), blush = shade(skin, 0.9);
    for (const s of [-1, 1]) {
      h.ball(0.09, skin, s * 0.415, -0.04, -0.01, { scale: [0.55, 1.05, 0.8] }); if (!zombie) h.ball(0.05, blush, s * 0.452, -0.045, 0.012, { scale: [0.4, 1.1, 0.8] });
      if (zombie) { h.ball(0.105, '#2f3d26', s * 0.15, 0.03, 0.335).ball(0.075, '#ffe03a', s * 0.15, 0.03, 0.385, { glow: true }).ball(0.028, '#8a1c10', s * 0.15, 0.03, 0.455); continue; }
      h.at(...face(s * 0.145, 0.015, -0.012), e => e.ball(0.121, '#ffffff', 0, 0, 0, { scale: [0.62, 0.8, 0.22] }).ball(0.121, '#2a2019', -s * 0.006, -0.004, 0.012, { scale: [0.43, 0.58, 0.22] }).ball(0.02, '#ffffff', 0.02, 0.03, 0.036, { glow: true }), [-0.03, s * 0.35, 0]); // œil, pupille et reflet
      h.stroke(face, arc(s * 0.075, s * 0.225, 5, u => [0.142 + 0.028 * Math.sin(Math.PI * (0.2 + u * 0.72)), 0.006 + 0.013 * Math.sin(Math.PI * (0.18 + u * 0.7))]), lash, 0.006, 0.01);
    }
    if (zombie) h.stroke(face, arc(-0.1, 0.13, 5, u => [-0.17 + 0.02 * Math.sin(u * 5), 0.006 + 0.036 * Math.sin(Math.PI * u)]), '#3a1a18', 0.012, 0.006).box(0.04, 0.045, 0.03, '#efe9c9', -0.03, -0.145, 0.388);
    else {
      h.ball(0.05, shade(skin, 0.94), 0, -0.055, 0.418, { scale: [0.95, 0.8, 0.8] });
      if (smile) h.stroke(face, arc(-0.105, 0.105, 9, u => [-0.15 - 0.052 * Math.sin(Math.PI * u), 0.003 + 0.0095 * Math.sin(Math.PI * u)]), '#8c3f30', 0.004, 0.004);
    }
    if (hair) mane(h, hair, style, zombie ? 12 : 21, zombie ? 5 : 7);
  });
  return f;
}
export const helmet = (h, c, brim, tilt = 0) => h.at(0, 0, 0, k => k.dome(0.47, c, 0, 0.09, 0, 1.5).tube(0.53, 0.53, 0.045, brim, 0, 0.12, 0.05).ring(0.468, 0.04, brim, 0, 0.09, 0, { arc: Math.PI, rot: [0, Math.PI / 2, 0], scale: [1, 1, 1.5] }), [0, 0, tilt]);
// Gilet de sécurité : suit le buste, ouvert en V sur la cravate, ou fermé par une fermeture éclair avec un badge.
export function vest(b, c, strip, tie = true) {
  const gap = tie ? y => y < 0.76 ? Math.max(0, y - 0.665) * 0.95 : 0.09 + (y - 0.76) * 0.2 : null, n = 14;
  wear(b, 1.13, 0.53, c, 0.04, gap, n); wear(b, 0.635, 0.565, strip, 0.052, null, n);
  for (const s of [-1, 1]) b.stroke((x, y, o) => chest(x, y, o + 0.04), [[s * 0.19, 1.05, 0.03], [s * 0.2, 0.9, 0.032], [s * 0.2, 0.63, 0.032]], strip, 0.006, 0.002); // bretelles réfléchissantes
  if (!tie) b.box(0.025, 0.5, 0.02, '#20262b', 0, 0.8, 0.3).box(0.15, 0.11, 0.03, '#ffffff', 0.13, 0.93, 0.285);
}
const mug = (k, x, y, z, c, s = 1) => k.at(x, y, z, m => m.tube(0.085, 0.075, 0.17, c, 0, 0.085, 0).tube(0.07, 0.07, 0.01, '#4a2916', 0, 0.17, 0).ring(0.05, 0.016, c, 0.095, 0.09, 0), undefined, s);
export { mug };

// Un employé dans la tenue de son métier. La couleur du haut est celle du joueur.
const STYLE = ['under', 'under', 'tousled', 'slick', 'curly', 'silver'];
// Lunettes : deux montures fines, le pont et les branches jusqu'aux oreilles. square : 0 rond, 1 rectangulaire.
function glasses(h, c, square) {
  const w = square ? 0.118 : 0.108, t = square ? 0.082 : 0.108, z = 0.425;
  for (const s of [-1, 1]) {
    h.at(s * 0.142, 0.012, z - 0.02, g => g.wire(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2, p = square ? 0.45 : 1, q = v => Math.sign(v) * Math.abs(v) ** p; return [q(Math.cos(a)) * w, q(Math.sin(a)) * t, 0]; }), 0.012, c), [0, s * 0.3, 0]);
    h.stroke(face, arc(s * 0.245, s * 0.41, 5, () => [0.03, 0.011]), c, 0.02, 0.01);
  }
  h.box(0.07, 0.02, 0.02, c, 0, 0.03, z + 0.012);
}
export function employee(job, color, cold = false) { // cold : sans gilet ni cravate, la doudoune les cache
  const f = figure({ tie: !cold, body: color, skin: '#f0bd95', hair: HAIR[job], style: STYLE[job] }), b = f.body;
  if (job === 0) { if (!cold) vest(b, '#f7e017', '#ffffff'); f.head(h => helmet(h, '#ffc21f', '#f0a800')); }
  if (job === 1) { // casquette et clé plate
    f.head(h => { h.dome(0.465, '#2d4a6b', 0, 0.06, -0.01, 1.45).ball(0.04, '#1d3350', 0, 0.52, 0); visor(h, '#1d3350'); });
    f.armL.soft(0.07, 0.56, 0.04, '#c3ccd1', 0, -0.62, 0.05, 0.02).ring(0.09, 0.034, '#c3ccd1', 0, -0.96, 0.05, { arc: 4.6, rot: [0, 0, -0.75] });
  }
  if (job === 2) f.head(h => { // casque-micro : arceau, écouteurs à coussinets et micro au bout de sa tige
    h.ring(0.492, 0.026, '#20262b', 0, 0, -0.02, { arc: Math.PI });
    for (const s of [-1, 1]) h.tube(0.115, 0.125, 0.06, '#20262b', s * 0.49, -0.03, -0.01, { rot: [0, 0, s * -1.57] }).tube(0.1, 0.1, 0.04, '#4a5560', s * 0.45, -0.03, -0.01, { rot: [0, 0, 1.57] });
    h.stroke((x, y, o) => face(x, y, o + 0.035), [[0.41, -0.09, 0.012], [0.36, -0.15, 0.011], [0.28, -0.2, 0.011], [0.19, -0.215, 0.011]], '#20262b', 0.012, 0.01).ball(0.038, '#e8485a', 0.17, -0.215, 0.375);
  });
  if (job === 3) { f.head(h => glasses(h, '#14181b', 1)); f.armL.soft(0.13, 0.34, 0.5, '#7a4b28', 0, -0.72, 0, 0.04).box(0.135, 0.02, 0.5, '#5d3719', 0, -0.65, 0).box(0.145, 0.06, 0.06, '#f0c53a', 0, -0.65, 0.13).box(0.145, 0.06, 0.06, '#f0c53a', 0, -0.65, -0.13).ring(0.07, 0.018, '#3a2114', 0, -0.545, 0, { arc: Math.PI, rot: [0, 1.57, 0] }); }
  if (job === 4) { f.head(h => glasses(h, '#20262b', 0)); f.armL.soft(0.05, 0.5, 0.4, '#8a5a33', -0.03, -0.55, 0.1, 0.02).box(0.02, 0.4, 0.32, '#ffffff', -0.06, -0.56, 0.1).box(0.07, 0.06, 0.16, '#9aa5ab', -0.03, -0.32, 0.1); for (let i = 0; i < 3; i++) f.armL.box(0.02, 0.04, 0.2, i < 2 ? '#35a06a' : '#e8485a', -0.066, -0.46 - i * 0.1, 0.1); }
  if (job === 5) { // gilet de costume, boutons, badge doré et tasse
    if (!cold) { wear(b, 1.14, 0.49, '#2b313c', 0.03, y => Math.max(0, y - 0.79) * 0.42); for (const y of [0.74, 0.65, 0.56]) b.at(...chest(0, y, 0.03), k => k.ball(0.019, '#d9b45a'));
    b.at(...chest(0.19, 0.93, 0.03), k => k.ball(0.034, '#f0c53a', 0, 0, 0, { scale: [1, 1, 0.5] }), [0, 0.5, 0]); } mug(f.armL, 0, -0.6, 0.1, '#d23b2d', 1.3);
  }
  return f;
}
// Visière de casquette, bombée et arrondie.
function visor(h, c) { h.sheet(4, 9, (u, v) => { const a = (v - 0.5) * 1.75, r = 0.44 + u * 0.27 * Math.cos(a * 1.35); return [Math.sin(a) * r * 0.98, 0.172 - u * 0.035 - (Math.sin(a) ** 2) * 0.045, Math.cos(a) * r]; }, c).sheet(4, 9, (u, v) => { const a = (0.5 - v) * 1.75, r = 0.44 + u * 0.27 * Math.cos(a * 1.35); return [Math.sin(a) * r * 0.98, 0.152 - u * 0.025 - (Math.sin(a) ** 2) * 0.045, Math.cos(a) * r]; }, shade(c, 0.7)); }
// Pour l'introduction : Bruno avant sa transformation, et le collègue qui fête son anniversaire.
export function bruno() { const f = figure({ body: '#e0ac18', skin: '#f0bd95', hair: '#5a4a2a', style: 'silver' }); f.body.soft(0.2, 0.13, 0.03, '#ffffff', -0.17, 0.94, 0.25, 0.02); return f; }
export function baker() {
  const f = figure({ body: '#f08fb4', skin: '#e8b08a', hair: '#3a2a20', style: 'curly' });
  f.head(h => h.at(0.05, 0.42, 0, c => { c.cone(0.2, 0.5, '#4d8fe0', 0, 0.2, 0).ball(0.07, '#ffe14d', 0, 0.47, 0); for (let i = 0; i < 5; i++) c.ball(0.03, '#ffffff', Math.cos(i * 1.3) * 0.13, 0.05 + i * 0.05, Math.sin(i * 1.3) * 0.13); }, [0, 0, -0.15]));
  return f;
}
// Pistolet à étiquettes, ajouté dans la main droite de ceux qui le portent (bras tendu vers l'avant).
export const gun = () => new Kit().soft(0.15, 0.2, 0.42, '#ff5340', 0, 0, 0.12, 0.04).soft(0.1, 0.22, 0.12, '#8f2a1d', 0, -0.14, 0, 0.03).tube(0.13, 0.13, 0.1, '#ffffff', 0, 0.14, 0.04, { rot: [0, 0, 1.57] }).box(0.08, 0.06, 0.08, '#ffffff', 0, 0, 0.36);

// wings : ailes articulées (attachées comme des bras), pour l'introduction ; sinon elles font partie du corps.
export function duck(color, zombie, wings) {
  const f = { body: new Kit() }, b = f.body;
  if (wings) { f.joints = { body: [0, 0, 0], armL: [-0.27, 0.46, -0.02], armR: [0.27, 0.46, -0.02] }; for (const [k, s] of [['armL', -1], ['armR', 1]]) (f[k] = new Kit()).ball(0.2, color, s * 0.04, -0.15, -0.03, { scale: [0.35, 0.95, 1.2] }); }
  b.ball(0.36, color, 0, 0.3, 0, { scale: [0.95, 0.78, 1.2] }).ball(0.24, color, 0, 0.66, 0.24).cone(0.1, 0.22, '#ff8a1f', 0, 0.62, 0.53, { rot: [1.57, 0, 0], scale: [1.2, 1, 0.55] }).cone(0.13, 0.3, color, 0, 0.44, -0.45, { rot: [-0.9, 0, 0] });
  for (const s of [-1, 1]) { b.ball(0.045, zombie ? '#ff4a30' : '#20242c', s * 0.11, 0.73, 0.43, { glow: zombie });
    if (!wings) b.ball(0.2, color, s * 0.3, 0.33, -0.02, { scale: [0.4, 0.7, 1.2] }); b.soft(0.13, 0.05, 0.2, '#ff8a1f', s * 0.13, 0.03, 0.06, 0.02); }
  return f;
}

// Les zombies ordinaires de l'entrepôt : magasinier en bleu de travail, préparateur de commandes, chef d'équipe.
function worker(type, skin) {
  const cloth = ['#2f62ad', '#3f8f5a', '#33405a'][type], glove = ['#e8872a', '#d9dde0', '#20262b'][type];
  const f = figure({ zombie: true, tie: false, skin, body: cloth, pants: ['#254d8a', '#5a5142', '#2a3040'][type], hair: type === 1 ? '#5b3a26' : null }), b = f.body;
  for (const k of [f.armL, f.armR]) k.ball(0.125, glove, 0, -0.45, 0).tube(0.115, 0.115, 0.08, glove, 0, -0.36, 0);
  if (type === 0) { // bleu de travail à bretelles, gilet jaune et casquette
    vest(b, '#e9f03a', '#dfe6ea', false);
    f.head(h => h.dome(0.46, '#2f62ad', 0, 0.06, -0.01, 1.42).box(0.2, 0.12, 0.03, '#ffffff', 0, 0.3, 0.4, { rot: [-0.5, 0, 0] }));
  }
  if (type === 1) { // tablier, casque antibruit
    b.soft(0.46, 0.62, 0.06, '#7a5a38', 0, 0.76, 0.25, 0.03).box(0.26, 0.16, 0.03, '#5f4529', 0, 0.68, 0.29).box(0.05, 0.14, 0.03, '#ffd21f', 0.06, 0.76, 0.3).box(0.05, 0.12, 0.03, '#d6342a', -0.03, 0.75, 0.3); for (const u of [-1, 1]) b.box(0.05, 0.24, 0.04, '#7a5a38', u * 0.17, 1.08, 0.2, { rot: [-0.35, 0, 0] });
    f.head(h => { h.ring(0.47, 0.045, '#20262b', 0, 0.02, 0, { arc: Math.PI }); for (const u of [-1, 1]) h.tube(0.16, 0.16, 0.13, '#d6342a', u * 0.47, -0.02, 0, { rot: [0, 0, 1.57] }); });
  }
  if (type === 2) { // gilet orange, casque blanc, bloc-notes
    vest(b, '#ff8a1c', '#fff6c8', false); f.head(h => helmet(h, '#f4f6f8', '#cfd6dc', -0.16));
    f.armL.soft(0.05, 0.44, 0.34, '#8a5a33', -0.04, -0.6, 0.12, 0.02).box(0.02, 0.34, 0.26, '#ffffff', -0.075, -0.6, 0.12);
  }
  return f;
}
// Le magasinier de l'introduction : même tenue que le zombie qu'il va devenir. hurt : bouche ouverte et sourcils relevés.
export function storeman(hurt) {
  const f = figure({ tie: false, skin: '#f0bd95', body: '#2f62ad', pants: '#254d8a', hair: null, smile: !hurt }); vest(f.body, '#e9f03a', '#dfe6ea', false);
  for (const k of [f.armL, f.armR]) k.tube(0.115, 0.115, 0.08, '#e8872a', 0, -0.36, 0);
  f.head(h => {
    h.dome(0.46, '#2f62ad', 0, 0.06, -0.01, 1.42).box(0.2, 0.12, 0.03, '#ffffff', 0, 0.3, 0.4, { rot: [-0.5, 0, 0] });
    visor(h, '#1f447c'); mane(h, '#4a3324', 'under');
    if (hurt) h.ball(0.085, '#6b1f1a', 0, -0.17, 0.365, { scale: [1, 1.2, 0.5] });
  });
  return f;
}
// Les zombies de la chambre froide : grosse doudoune à bourrelets, capuche à fourrure et stalactites sous le nez.
const PARKA = { 0: ['#d6453a', '#f3e7d2'], 1: ['#2f8fd6', '#ffffff'], 2: ['#37445c', '#cdb893'], [TEMP]: ['#f08a1e', '#fff3d6'], [DEADZONE]: ['#6b7480', '#dfe6ea'], [TERMINAL]: ['#8f2f3f', '#e9d9c4'], [FIVES]: ['#f4f7f8', '#cfe3ee'] };
const icicles = (h, y = -0.09) => { for (const [x, l] of [[-0.05, 0.17], [0.015, 0.24], [0.075, 0.13]]) h.cone(0.032, l, '#c9f1ff', x, y - l / 2, 0.44, { rot: [Math.PI, 0, 0], glow: true }); };
function frosty(type, s) {
  const [coat, fur] = PARKA[type], f = figure({ zombie: true, tie: false, torn: false, thumbs: false, skin: type === 2 ? '#86b3a0' : '#9bcfb4', body: coat, pants: { 1: '#27364f', [TERMINAL]: '#5e1c29' }[type] ?? '#2c3646', hair: null }), b = f.body;
  for (const [y, r] of [[0.58, 0.4], [0.76, 0.43], [0.94, 0.41], [1.1, 0.34]]) b.blob(r, 11, coat, 0, y, 0, { scale: [1, 0.36, 0.86] }); // bourrelets
  b.box(0.035, 0.6, 0.03, '#e9eef2', 0, 0.84, 0.375);
  for (const k of [f.armL, f.armR]) { k.blob(0.175, 8, coat, 0, -0.08, 0, { scale: [1, 0.75, 1] }).blob(0.17, 8, coat, 0, -0.25, 0, { scale: [1, 0.7, 1] }).blob(0.125, 7, '#2b3440', 0, -0.47, 0); }
  f.head(h => { // capuche ouverte sur le visage
    if (type !== TEMP) h.dome(0.49, coat, 0, 0.0, -0.06, 1.75, { rot: [-0.72, 0, 0] });
    h.ring(0.415, 0.075, fur, 0, 0.02, 0.13, { scale: [1, 1.02, 1.2] }); icicles(h);
    if (type !== TEMP) for (const s of [-1, 1]) h.blob(0.07, 6, '#e8f8ff', s * 0.18, 0.175, 0.37, { scale: [1.6, 0.5, 0.6] }); // sourcils givrés
  });
  if (type === 0) b.box(0.24, 0.16, 0.03, '#ffffff', -0.17, 0.93, 0.35, { rot: [0, -0.3, 0] }).box(0.18, 0.03, 0.03, '#1f6fc0', -0.17, 0.95, 0.365, { rot: [0, -0.3, 0] });
  if (type === 1) f.head(h => h.at(0, 0.38, -0.05, c => c.cone(0.24, 0.4, '#ffd23f', 0, 0.14, 0).ball(0.1, '#ffffff', 0, 0.36, 0))); // bonnet à pompon
  if (type === 2) { b.tube(0.4, 0.42, 0.09, '#ffc917', 0, 0.76, 0, { scale: [1.08, 1, 0.94] }); f.armL.soft(0.05, 0.46, 0.36, '#8a5a33', -0.04, -0.62, 0.12, 0.02).box(0.02, 0.36, 0.28, '#ffffff', -0.075, -0.62, 0.12); }
  if (type === TEMP) { b.tube(0.43, 0.44, 0.08, '#fff6b0', 0, 0.68, 0, { scale: [1, 1, 0.88] }); f.head(h => helmet(h, '#ffd21f', '#e0a008', 0.22)); }
  if (type === DEADZONE) { f.head(h => h.tube(0.03, 0.03, 0.5, '#20262b', 0, 0.68, 0).tube(0.03, 0.03, 0.25, '#20262b', 0.1, 0.99, 0, { rot: [0, 0, -1] }).ball(0.075, '#ff4a5a', 0.21, 1.05, 0, { glow: true })); for (const r of [0.1, 0.2]) b.ring(r, 0.025, '#ffffff', 0, 0.76, 0.41, { arc: 1.6, rot: [0, 0, 0.77] }); b.soft(0.42, 0.05, 0.03, '#ff5a4a', 0, 0.84, 0.42, 0.01, { rot: [0, 0, 0.7] }); }
  if (type === TERMINAL) rugged(f);
  if (type === FIVES) for (const side of [0, Math.PI]) b.at(0, 0.84, 0, k => fiveS(k, 0.32), [0, side, 0]);
  return f;
}
// Pour l'introduction de la chambre froide : l'équipe en doudoune, un collègue, le magasinier congelé et le canard au bonnet.
function puffer(f, coat, fur) {
  for (const [y, r] of [[0.58, 0.39], [0.76, 0.42], [0.94, 0.4], [1.09, 0.34]]) f.body.blob(r, 11, coat, 0, y, 0, { scale: [1, 0.36, 0.86] });
  f.body.box(0.035, 0.6, 0.03, '#e9eef2', 0, 0.84, 0.365).ring(0.3, 0.09, fur, 0, 1.17, 0, { rot: [1.57, 0, 0] });
  for (const k of [f.armL, f.armR]) k.blob(0.17, 8, coat, 0, -0.08, 0, { scale: [1, 0.75, 1] }).blob(0.165, 8, coat, 0, -0.25, 0, { scale: [1, 0.7, 1] });
  return f;
}
export const employeeCold = (job, color) => puffer(employee(job, color, true), color, '#f3e7d2');
// Même doudoune rouge que le zombie qu'il va devenir. hurt : bouche ouverte.
export function coldMate(hurt) {
  const [coat, fur] = PARKA[0], f = puffer(figure({ tie: false, skin: '#f0bd95', body: coat, hair: null, smile: !hurt }), coat, fur); for (const k of [f.armL, f.armR]) k.blob(0.145, 9, '#2b3440', 0, -0.46, 0);
  f.head(h => { h.dome(0.49, coat, 0, 0, -0.06, 1.75, { rot: [-0.72, 0, 0] }).ring(0.415, 0.075, fur, 0, 0.02, 0.13, { scale: [1, 1.02, 1.2] }); if (hurt) h.ball(0.085, '#6b1f1a', 0, -0.17, 0.365, { scale: [1, 1.2, 0.5] }); });
  return f;
}
// eyes : nombre d'yeux ouverts, de 0 à 2.
export function iceman(eyes) {
  const skin = '#9fd0d8', f = figure({ zombie: true, tie: false, torn: false, skin, body: '#2f62ad', pants: '#254d8a', hair: null }); vest(f.body, '#e9f03a', '#dfe6ea', false);
  for (const k of [f.armL, f.armR]) k.ball(0.125, '#e8872a', 0, -0.45, 0).tube(0.115, 0.115, 0.08, '#e8872a', 0, -0.36, 0).blob(0.13, 7, '#ffffff', 0, 0.02, 0, { scale: [1, 0.6, 1] });
  f.head(h => {
    for (const [i, s] of [1, -1].entries()) if (i >= eyes) h.ball(0.13, skin, s * 0.15, 0.03, 0.362).box(0.17, 0.022, 0.03, '#2f5560', s * 0.15, 0.0, 0.487); // paupières fermées
    h.dome(0.445, '#2f62ad', 0, 0.06, -0.06, 1.3, { rot: [-0.5, 0, 0] }); for (const [x, y, z, r] of [[0, 0.46, -0.05, 0.2], [-0.22, 0.38, -0.05, 0.16], [0.24, 0.36, -0.08, 0.17], [0.38, 0.12, 0.05, 0.09], [-0.39, 0.1, 0.05, 0.09]]) h.blob(r, 8, '#f4fbff', x, y, z, { scale: [1.2, 0.6, 1] });
    icicles(h);
  });
  return f;
}
export function coldDuck() {
  const f = duck('#c9cf6a', true, true); f.body.at(0, 0.74, 0.21, h => { h.dome(0.245, '#e8485a', 0, 0, 0, 1.5).ring(0.225, 0.055, '#ffffff', 0, 0.02, 0, { rot: [1.57, 0, 0] }).tube(0.235, 0.24, 0.05, '#ffd23f', 0, 0.1, 0).ball(0.085, '#ffffff', 0, 0.28, 0); }, [-0.22, 0, 0.12]);
  return f;
}
// style : tenue selon la carte. 0 bureau, 1 magasinier de l'entrepôt, 2 doudoune de la chambre froide.
export function zombie(type, s = 0, style = 0) {
  const depot = style === 1; if (style === 2 && PARKA[type]) return frosty(type, s);
  if (type === BARRIER) return barrage();
  if (type === DUCK) return duck('#c9cf6a', true);
  if (type === COPY) return boss(3);
  if (type === GHOST) return boss(s);
  if (type === BONE) { // gros os planté de travers, terre soulevée autour
    const b = new Kit(), c = '#f3ecd6'; b.at(0, 0, 0, o => { o.tube(0.15, 0.13, 1.15, c, 0, 0.6, 0); for (const u of [-1, 1]) o.ball(0.22, c, u * 0.17, 1.24, 0); o.box(0.02, 0.3, 0.02, '#b9ad8a', 0.07, 0.75, 0.13, { rot: [0, 0, 0.4] }).box(0.02, 0.2, 0.02, '#b9ad8a', -0.03, 0.5, 0.14, { rot: [0, 0, -0.5] }); }, [0.08, 0, 0.16]);
    for (let i = 0; i < 9; i++) b.box(0.2 + i % 3 * 0.05, 0.16, 0.17, i % 2 ? '#8a7f74' : '#6d645c', Math.cos(i * 0.7) * 0.32, 0.05, Math.sin(i * 0.7) * 0.32, { rot: [i, i * 1.3, 0.4] }); return { body: b };
  }
  if (type === GUARD) { // costume noir, lunettes noires et oreillette
    const f = figure({ zombie: true, torn: false, skin: '#8fae78', body: '#1d2028', pants: '#15171d', hair: '#17181c' }), b = f.body;
    for (const u of [-1, 1]) b.soft(0.17, 0.5, 0.07, '#2a2e39', u * 0.19, 0.86, 0.235, 0.03); b.ball(0.035, '#b06cf0', 0.2, 1.02, 0.28, { glow: true });
    f.head(h => { for (const u of [-1, 1]) h.soft(0.25, 0.16, 0.06, '#0c0d11', u * 0.15, 0.04, 0.45, 0.04); h.box(0.1, 0.03, 0.05, '#0c0d11', 0, 0.08, 0.46).ball(0.05, '#e9edf2', 0.45, -0.02, 0.08); for (let i = 0; i < 4; i++) h.ball(0.02, '#e9edf2', 0.43 - i * 0.03, -0.1 - i * 0.07, 0.04); });
    return f;
  }
  if (type === GIANT) { // avec sa couronne en carton et une dent en moins
    const f = duck('#b9c94f', true), b = f.body; b.tube(0.17, 0.15, 0.09, '#d9a520', 0, 0.9, 0.22); for (let i = 0; i < 5; i++) b.cone(0.045, 0.12, '#ffd23f', Math.cos(i * 1.257) * 0.14, 0.99, 0.22 + Math.sin(i * 1.257) * 0.14);
    for (const s of [-1, 1]) b.box(0.13, 0.03, 0.04, '#39401c', s * 0.11, 0.81, 0.43, { rot: [0, 0, s * -0.45] }); return f;
  }
  const skin = type === 2 ? '#86ad63' : '#93cc6b';
  if (type === PALLET) {
    const f = { body: new Kit(), legL: new Kit(), legR: new Kit(), armL: new Kit(), armR: new Kit() }, b = f.body;
    for (const k of [f.legL, f.legR]) k.box(0.18, 0.4, 0.2, '#2b3338', 0, -0.25, 0);
    for (const k of [f.armL, f.armR]) k.pill(0.1, 0.3, skin, 0, -0.2, 0);
    for (let i = 0; i < 4; i++) { b.box(1.1, 0.14, 0.8, i % 2 ? '#c69a62' : '#b98a52', 0, 0.5 + i * 0.2, 0); }
    b.ball(0.29, skin, 0, 0.85, 0.32); for (const u of [-1, 1]) b.ball(0.06, '#ffe03a', u * 0.1, 0.9, 0.59, { glow: true }); b.soft(0.16, 0.06, 0.05, '#3a1a18', 0, 0.74, 0.59, 0.02);
    b.box(0.55, 0.5, 0.6, '#b98549', -0.25, 1.45, 0).box(0.09, 0.505, 0.605, '#e8cf9c', -0.25, 1.45, 0).box(0.45, 0.35, 0.55, '#c99a5e', 0.28, 1.37, 0).box(0.08, 0.355, 0.555, '#e8cf9c', 0.28, 1.37, 0).box(0.2, 0.14, 0.02, '#ffffff', -0.1, 1.38, 0.305);
    return f;
  }
  if (depot && type < DUCK) return worker(type, skin);
  const f = figure({ zombie: true, tie: !depot && type !== BARCODE && type !== FIVES && type !== TERMINAL, torn: type !== BARCODE && type !== FIVES, thumbs: type !== TERMINAL, skin: type === BARCODE ? '#dfe3d2' : skin, pants: type === TERMINAL ? '#8f2f3f' : undefined, body: { 0: '#5f7f95', 1: '#c9a045', 2: '#6d4f94', [TEMP]: '#5e6b73', [BARCODE]: '#f2f0e6', [DEADZONE]: '#59646b', [TERMINAL]: '#8f2f3f', [FIVES]: '#f4f7f8' }[type], hair: { 0: '#3d4a33', 1: '#5b3a26', [FIVES]: '#2b2622' }[type] }), b = f.body;
  if (type === TEMP) { vest(b, '#ff7a1c', '#fff0b0', !depot); f.head(h => helmet(h, '#ffd21f', '#e0a008', 0.22)); }
  if (type === BARCODE) for (const side of [0, Math.PI]) b.at(0, 0.86, 0, k => { // un grand code-barres devant et derrière
    k.soft(0.6, 0.46, 0.16, '#ffffff', 0, 0, 0.21, 0.04);
    let x = -0.25; for (const w of [0.065, 0.025, 0.045, 0.08, 0.025, 0.06, 0.04]) { k.box(w, 0.3, 0.02, '#0c0f11', x + w / 2, 0.05, 0.29); x += w + 0.0265; }
    for (let i = 0; i < 5; i++) k.box(0.055, 0.05, 0.02, '#0c0f11', -0.2 + i * 0.1, -0.16, 0.29);
  }, [0, side, 0]);
  if (type === DEADZONE) { f.head(h => h.tube(0.09, 0.12, 0.1, '#20262b', 0, 0.42, 0).tube(0.03, 0.03, 0.5, '#20262b', 0, 0.68, 0).tube(0.03, 0.03, 0.25, '#20262b', 0.1, 0.99, 0, { rot: [0, 0, -1] }).ball(0.075, '#ff4a5a', 0.21, 1.05, 0, { glow: true })); for (const r of [0.1, 0.2]) b.ring(r, 0.025, '#ffffff', -0.12, 0.62, 0.29, { arc: 1.6, rot: [0, 0, 0.77] }); b.soft(0.42, 0.05, 0.03, '#ff5a4a', -0.1, 0.72, 0.31, 0.01, { rot: [0, 0, 0.7] }); }
  if (type === TERMINAL) fixer(f);
  if (type === FIVES) { // blouse impeccable, balai ou étiqueteuse
    for (const side of [0, Math.PI]) b.at(0, 0.86, 0, k => fiveS(k), [0, side, 0]); // logo devant et derrière
    if (s % 2) f.armR.soft(0.14, 0.3, 0.2, '#c8402f', 0, -0.6, 0, 0.03); else f.armR.tube(0.03, 0.03, 1.3, '#a9753c', 0, -0.5, 0, { rot: [1.5, 0, 0] }).soft(0.36, 0.14, 0.12, '#e7c04a', 0, -0.52, -0.66, 0.03);
  }
  return f;
}

// Logo « 5S » ; out : distance au centre du corps.
function fiveS(k, out = 0.21) {
  const z = out + 0.09, c = '#ffffff'; k.soft(0.54, 0.4, 0.16, '#d6342a', 0, 0, out, 0.05);
  k.box(0.15, 0.045, 0.03, c, -0.115, 0.125, z).box(0.045, 0.13, 0.03, c, -0.17, 0.08, z).ring(0.078, 0.024, c, -0.125, -0.05, z, { arc: 4.1, rot: [0, 0, -2.3] });
  k.ring(0.066, 0.024, c, 0.125, 0.064, z, { arc: 4.3, rot: [0, 0, 0.4] }).ring(0.066, 0.024, c, 0.125, -0.066, z, { arc: 4.3, rot: [0, 0, 3.54] });
}

// Chaque boss se reconnaît à ses accessoires : ce sont des personnages inventés.
export function boss(n) {
  if (n === 5) return grizzly();
  if (n === 6) return yeti();
  if (n === 17) return timeMaster();
  if (n === 18) return grizzly({ bed: true });
  if (n > 6) return chief(n);
  const f = figure({ zombie: true, torn: false, body: ['#e0ac18', '#31508f', '#66733f', '#357b88', '#332a45'][n], skin: ['#9cc06f', '#a9c79a', '#c2c79c', '#93c3b4', '#a99bc4'][n], hair: ['#5a4a2a', '#22262e', '#4a3a2c', '#e6e6e6', null][n], pants: '#2b2e3a' }), b = f.body;
  const quack = (k, x, y, z, s) => k.at(x, y, z, d => { const c = '#ffd21f'; d.ball(0.36, c, 0, 0.3, 0, { scale: [0.95, 0.78, 1.2] }).ball(0.24, c, 0, 0.66, 0.24).cone(0.1, 0.22, '#ff8a1f', 0, 0.62, 0.53, { rot: [1.57, 0, 0] }); for (const u of [-1, 1]) d.ball(0.04, '#20242c', u * 0.11, 0.73, 0.43); }, undefined, s);
  // Les zombies tendent les bras devant eux : dans ce repère, posé sur la main, le haut est vraiment le haut et l'objet reste droit.
  const held = fn => f.armR.at(0, -0.47, 0, fn, [1.42, 0, 0]);
  if (n === 0) { b.ring(0.5, 0.17, '#ffd21f', 0, 0.72, 0, { rot: [1.57, 0, 0] }); quack(b, 0, 0.7, 0.55, 0.55); f.head(h => quack(h, 0, 0.42, 0, 0.62)); }
  if (n === 1) { // casque-micro et mallette qui déborde de courrier
    f.head(h => { h.ring(0.48, 0.05, '#1c2226', 0, 0.03, 0, { arc: Math.PI }); for (const s of [-1, 1]) h.tube(0.15, 0.15, 0.12, '#1c2226', s * 0.47, -0.02, 0, { rot: [0, 0, 1.57] }); });
    held(k => {
      for (const [x, y, a] of [[-0.21, -0.1, 0.3], [0.23, -0.12, -0.25]]) k.at(x, y, -0.01, e => { e.box(0.3, 0.24, 0.03, '#ffffff'); for (const s of [-1, 1]) e.box(0.17, 0.025, 0.035, '#3b5fa8', s * 0.07, 0.05, 0, { rot: [0, 0, s * 0.62] }); }, [0, 0, a]);
      k.soft(0.82, 0.52, 0.2, '#8a4f2a', 0, -0.43, 0, 0.05).box(0.83, 0.035, 0.21, '#5d3219', 0, -0.33, 0); // corps et couvercle
      for (const s of [-1, 1]) k.box(0.1, 0.12, 0.03, '#f0c53a', s * 0.24, -0.33, 0.105).box(0.05, 0.12, 0.05, '#3a2114', s * 0.13, -0.12, 0);
      k.soft(0.32, 0.06, 0.07, '#3a2114', 0, -0.05, 0, 0.02);
    });
  }
  if (n === 2) { // barbe brune en pointe, moustache, os dans le chignon et os rongé en main
    f.head(h => { h.ball(0.3, '#4a3a2c', 0, -0.24, 0.16, { scale: [1.05, 0.85, 0.85] }).cone(0.2, 0.42, '#4a3a2c', 0, -0.5, 0.26, { rot: [Math.PI - 0.15, 0, 0] }).soft(0.32, 0.07, 0.08, '#4a3a2c', 0, -0.09, 0.4, 0.03).soft(0.16, 0.04, 0.05, '#e9dcc4', 0, -0.17, 0.42, 0.015);
      // chignon d'homme des cavernes, traversé par un os
      h.ball(0.22, '#4a3a2c', 0, 0.52, -0.04, { scale: [1, 0.95, 1] }).tube(0.13, 0.15, 0.07, '#c8402f', 0, 0.4, -0.04); for (let i = 0; i < 5; i++) h.at(0, 0.64, -0.04, c => c.cone(0.09, 0.26, '#4a3a2c', 0, 0.13, 0), [i === 4 ? 0 : Math.sin(i * 1.57) * 0.75, 0, i === 4 ? 0 : Math.cos(i * 1.57) * 0.75]);
      h.at(0, 0.54, 0.02, o => { o.tube(0.068, 0.068, 0.9, '#f3ecd6', 0, 0, 0); for (const u of [-1, 1]) for (const v of [-1, 1]) o.ball(0.1, '#f3ecd6', v * 0.085, u * 0.47, 0); }, [0, 0, 1.5]);
    });
    held(k => k.at(0, 0, 0.02, o => { // gros os brandi comme une massue
      o.tube(0.085, 0.075, 0.85, '#f3ecd6', 0, 0.25, 0); for (const [y, r] of [[0.7, 0.14], [-0.19, 0.11]]) for (const s of [-1, 1]) o.ball(r, '#f3ecd6', s * r * 0.8, y, 0);
    }, [0, 0, -0.2]));
  }
  if (n === 3) { // bonnet de nuit, lunettes rondes, barbe grise et tasse géante
    f.head(h => {
      h.ball(0.31, '#8b8f94', 0, -0.23, 0.15, { scale: [1.1, 0.8, 0.85] }).soft(0.17, 0.045, 0.05, '#5a2f2a', 0, -0.16, 0.42, 0.015);
      for (const s of [-1, 1]) h.ring(0.13, 0.024, '#1c2226', s * 0.155, 0.04, 0.42); h.box(0.07, 0.025, 0.03, '#1c2226', 0, 0.06, 0.45);
      h.dome(0.475, '#5c6fc4', 0, 0.12, -0.02, 1.4).tube(0.49, 0.49, 0.12, '#eef1ff', 0, 0.16, -0.01).tube(0.13, 0.32, 0.42, '#5c6fc4', -0.112, 0.543, -0.05, { rot: [0, 0, 0.55] }).ball(0.133, '#5c6fc4', -0.22, 0.72, -0.05).cone(0.13, 0.45, '#5c6fc4', -0.43, 0.642, -0.05, { rot: [0, 0, 1.93] }).ball(0.12, '#ffffff', -0.62, 0.57, -0.05);
    });
    held(k => { // tasse bien droite, tenue par l'anse
      k.tube(0.25, 0.22, 0.5, '#ffffff', -0.34, 0.03, 0.04).tube(0.255, 0.255, 0.05, '#e3e8ee', -0.34, 0.27, 0.04).tube(0.215, 0.215, 0.02, '#4a2916', -0.34, 0.295, 0.04).tube(0.242, 0.237, 0.1, '#e8872a', -0.34, 0.03, 0.04);
      k.ring(0.14, 0.04, '#ffffff', -0.07, 0.03, 0.04);
    });
  }
  if (n === 4) { // chauve, couronne de travers, cape et sceptre
    f.head(h => { h.ball(0.09, '#d9cfee', 0.16, 0.37, 0.18, { scale: [1.4, 0.4, 0.9] }); h.at(-0.13, 0.4, 0, c => { c.tube(0.25, 0.22, 0.13, '#f0c53a'); for (let i = 0; i < 6; i++) c.cone(0.07, 0.2, '#f0c53a', Math.cos(i * 1.047) * 0.21, 0.15, Math.sin(i * 1.047) * 0.21).ball(0.03, i % 2 ? '#ff4a5a' : '#5cc8ff', Math.cos(i * 1.047) * 0.21, 0.26, Math.sin(i * 1.047) * 0.21, { glow: true }); }, [0, 0, 0.32]); });
    b.at(0, 0.72, -0.12, k => k.tube(0.3, 0.6, 1.05, '#7a2748', 0, 0, -0.05, { scale: [1, 1, 0.55] }).tube(0.36, 0.36, 0.12, '#f3efe6', 0, 0.5, 0.06, { scale: [1, 1, 0.85] })); b.pill(0.33, 0.3, '#332a45', 0, 0.8, 0.09, { scale: [1, 1, 0.75] }).soft(0.09, 0.36, 0.05, '#c9a227', 0, 0.86, 0.33, 0.02);
    held(k => { // sceptre tenu à la verticale, surmonté d'un crâne
      k.tube(0.045, 0.045, 1.5, '#f0c53a', 0, 0, 0.02).ball(0.075, '#c9a227', 0, -0.76, 0.02).tube(0.075, 0.075, 0.2, '#7a2748', 0, 0, 0.02).tube(0.14, 0.07, 0.1, '#f0c53a', 0, 0.76, 0.02);
      k.ball(0.19, '#f4eeda', 0, 0.96, 0.02).soft(0.2, 0.12, 0.2, '#f4eeda', 0, 0.83, 0.07, 0.03).box(0.03, 0.05, 0.02, '#3a3040', 0, 0.9, 0.205);
      for (const s of [-1, 1]) k.ball(0.055, '#3a3040', s * 0.075, 0.97, 0.17).ball(0.028, '#ff4a5a', s * 0.075, 0.97, 0.215, { glow: true }).box(0.015, 0.08, 0.02, '#3a3040', s * 0.035, 0.81, 0.17);
    });
  }
  return f;
}

// Le Terminal en panne : technicien en combinaison bordeaux, casquette à l'envers, un énorme PDA durci à l'écran fêlé dans la main.
function fixer(f) {
  const b = f.body, red = '#8f2f3f', dark = '#5e1c29', grey = '#dfe6ea', black = '#20262b';
  b.tube(0.335, 0.35, 0.07, grey, 0, 0.98, 0, { scale: [1, 1, 0.82] }).tube(0.345, 0.35, 0.1, '#3a2a1c', 0, 0.6, 0, { scale: [1, 1, 0.84] }).box(0.12, 0.1, 0.04, '#e0b13a', 0, 0.6, 0.3); // bande claire et ceinture
  b.box(0.03, 0.5, 0.03, dark, 0, 0.86, 0.262).box(0.17, 0.13, 0.04, dark, -0.16, 0.86, 0.255).box(0.13, 0.07, 0.03, '#ffffff', 0.16, 0.88, 0.265).box(0.15, 0.2, 0.12, '#e8872a', 0.34, 0.55, 0.06).box(0.04, 0.22, 0.04, '#c3ccd1', 0.36, 0.7, 0.06);
  b.ball(0.09, '#2a1a1c', 0.1, 0.74, 0.245, { scale: [1.2, 0.8, 0.3] }).ball(0.08, '#6f8f4a', -0.24, 0.72, 0.17, { scale: [1, 1, 0.4] }); // cambouis et trou
  for (const k of [f.legL, f.legR]) k.tube(0.125, 0.125, 0.06, grey, 0, -0.22, 0);
  for (const k of [f.armL, f.armR]) k.tube(0.108, 0.108, 0.06, grey, 0, -0.27, 0);
  f.head(h => { h.dome(0.46, black, 0, 0.05, -0.02, 1.42, { rot: [-0.1, 0, 0] }).box(0.5, 0.05, 0.3, '#e8872a', 0, 0.1, -0.5).box(0.3, 0.05, 0.04, '#e8872a', 0, 0.2, 0.4, { rot: [-0.35, 0, 0] }); });
  rugged(f);
}
// Énorme PDA durci à l'écran fêlé, dans la main droite.
function rugged(f) {
  const black = '#20262b';
  f.armR.at(0.35, -0.47, -0.02, k => { // le bras est tendu devant : dans ce repère, le PDA est droit, écran vers l'avant
    k.soft(0.7, 1.18, 0.2, black, 0, 0.14, 0, 0.07).box(0.58, 0.62, 0.03, '#0b1a33', 0, 0.33, 0.1).box(0.52, 0.56, 0.02, '#2f7bff', 0, 0.33, 0.115, { glow: true });
    for (const u of [-1, 1]) { for (const v of [-0.4, 0.68]) k.soft(0.18, 0.2, 0.27, '#f08a1e', u * 0.31, v, 0, 0.05); for (const r of [-0.8, 0.8]) k.box(0.17, 0.04, 0.02, '#ffffff', u * 0.13, 0.42, 0.13, { glow: true, rot: [0, 0, r] }); }
    k.box(0.24, 0.04, 0.02, '#ffffff', 0, 0.2, 0.13, { glow: true }); for (const [x, y, l, r] of [[0.17, 0.5, 0.26, 0.9], [0.08, 0.36, 0.16, -0.5], [0.16, 0.22, 0.24, 1.2]]) k.box(l, 0.014, 0.02, '#dff0ff', x, y, 0.14, { glow: true, rot: [0, 0, r] }); // fêlures
    for (let i = 0; i < 9; i++) k.box(0.13, 0.075, 0.04, i === 8 ? '#39c06a' : i === 6 ? '#e0433a' : '#cfd8dd', (i % 3 - 1) * 0.17, -0.07 - (i / 3 | 0) * 0.115, 0.1);
    k.box(0.44, 0.2, 0.03, '#ffffff', 0, 0.42, -0.105).box(0.6, 0.16, 0.07, '#f08a1e', 0, 0.02, -0.12).box(0.065, 0.22, 0.065, black, 0.22, 0.82, 0); for (let i = 0; i < 6; i++) k.box(i % 2 ? 0.03 : 0.05, 0.14, 0.02, '#0c0f11', -0.16 + i * 0.065, 0.42, -0.125); // dos : étiquette et sangle
    for (let i = 0; i < 3; i++) k.box(0.2, 0.085, 0.09, '#93cc6b', -0.31, 0.1 - i * 0.11, 0.1, { rot: [0, 0, -0.2] }); // doigts refermés sur le bord
  }, [1.42, 0.12, -0.08], 0.92);
}
// Le Yétiquette : yéti zombie au pelage givré, couvert d'étiquettes « Conserver à −18 °C », un rouleau géant sur le dos.
export const COLD_TAG = (k, x, y, z, rot, s = 1) => k.at(x, y, z, t => {
  t.box(0.34, 0.24, 0.02, '#ffffff').box(0.34, 0.06, 0.026, '#1f6fd6', 0, 0.09, 0); // bandeau bleu, « −18 » et code-barres
  t.box(0.045, 0.014, 0.03, '#14181b', -0.125, 0.012, 0).box(0.016, 0.075, 0.03, '#14181b', -0.075, 0.012, 0).box(0.05, 0.075, 0.03, '#14181b', -0.025, 0.012, 0); for (const v of [-0.004, 0.028]) t.box(0.02, 0.016, 0.034, '#ffffff', -0.025, v, 0);
  t.box(0.02, 0.02, 0.03, '#14181b', 0.025, 0.04, 0).box(0.045, 0.014, 0.03, '#d8302a', 0.082, 0.043, 0).box(0.045, 0.014, 0.03, '#d8302a', 0.082, -0.018, 0).box(0.014, 0.074, 0.03, '#d8302a', 0.055, 0.012, 0);
  for (let i = 0; i < 5; i++) t.box(i % 2 ? 0.014 : 0.03, 0.05, 0.03, '#14181b', -0.12 + i * 0.055, -0.075, 0);
}, rot, s);
function yeti() {
  const f = { body: new Kit(), legL: new Kit(), legR: new Kit(), armL: new Kit(), armR: new Kit(), joints: { body: [0, 0, 0], legL: [-0.28, 0.46, 0], legR: [0.28, 0.46, 0], armL: [-0.6, 1.36, 0.02], armR: [0.6, 1.36, 0.02] } }, b = f.body;
  const fur = '#ffffff', shade = '#c4e2f5', skin = '#8fc3d6', dark = '#4f7f9c', sick = '#8fc46a', ice = '#bdeeff', claw = '#33475a';
  const tuft = (k, x, y, z, s, rot, c = fur) => k.cone(0.11 * s, 0.3 * s, c, x, y, z, { rot });
  for (const [k, s] of [[f.legL, -1], [f.legR, 1]]) { k.pill(0.24, 0.12, fur, 0, -0.13, 0).ball(0.25, skin, 0, -0.37, 0.1, { scale: [1, 0.48, 1.4] }); for (let i = -1; i < 2; i++) k.ball(0.075, skin, i * 0.13, -0.4, 0.42); for (let i = 0; i < 5; i++) tuft(k, Math.cos(i * 1.257) * 0.2, -0.26, Math.sin(i * 1.257) * 0.2, 0.8, [Math.PI, 0, 0], i % 2 ? shade : fur); }
  for (const [k, s] of [[f.armL, -1], [f.armR, 1]]) { // longs bras velus, une étiquette collée sur chaque
    k.pill(0.22, 0.5, fur, 0, -0.32, 0).ball(0.24, skin, 0, -0.76, 0.03); for (let i = -1; i < 2; i++) k.cone(0.05, 0.22, claw, i * 0.12, -1, 0.08, { rot: [Math.PI, 0, 0] });
    for (let i = 0; i < 6; i++) tuft(k, Math.cos(i * 1.047) * 0.2, -0.62, Math.sin(i * 1.047) * 0.2, 0.95, [Math.PI, 0, 0], i % 2 ? shade : fur);
    COLD_TAG(k, 0, -0.32, -0.235, [0, Math.PI, 0.2 * s], 0.95); COLD_TAG(k, s * 0.23, -0.2, 0, [0, s * Math.PI / 2, -0.25], 0.8);
  }
  b.pill(0.58, 0.46, fur, 0, 1, 0, { scale: [1.08, 1, 0.86] }).ball(0.42, '#e3f3fd', 0, 0.9, 0.24, { scale: [1.05, 1.15, 0.8] });
  for (let i = 0; i < 12; i++) { const a = i * 0.5236; tuft(b, Math.cos(a) * 0.52, 0.5, Math.sin(a) * 0.42, 1.25, [Math.PI, 0, 0], i % 2 ? shade : fur); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) tuft(b, s * (0.5 + i * 0.05), 1.56 - i * 0.12, 0.05 - i * 0.12, 1.2, [0, 0, -s * (1 + i * 0.3)], i % 2 ? shade : fur);
  b.ball(0.12, sick, 0.38, 1.24, 0.34, { scale: [1, 0.8, 0.5] }).ball(0.09, sick, -0.42, 0.66, 0.32, { scale: [1, 1, 0.5] });
  COLD_TAG(b, -0.14, 1.16, 0.545, [-0.12, -0.15, 0.16], 1.35); COLD_TAG(b, 0.24, 0.82, 0.575, [0.1, 0.25, -0.2], 1.15); COLD_TAG(b, -0.26, 0.66, 0.54, [0.2, -0.3, -0.1], 0.9);
  // Rouleau d'étiquettes géant porté sur le dos, sa bande retombe.
  b.at(0, 1.2, -0.76, k => {
    k.tube(0.5, 0.5, 0.62, '#fbf8ee', 0, 0, 0, { rot: [0, 0, 1.57] }).tube(0.2, 0.2, 0.64, '#b98a4a', 0, 0, 0, { rot: [0, 0, 1.57] }).tube(0.12, 0.12, 0.65, '#4a3522', 0, 0, 0, { rot: [0, 0, 1.57] });
    for (const u of [-1, 1]) for (const r of [0.3, 0.4]) k.ring(r, 0.008, '#c9c2ae', u * 0.312, 0, 0, { rot: [0, 1.57, 0] });
    k.box(0.58, 0.62, 0.03, '#fbf8ee', 0, -0.32, -0.5, { rot: [0.08, 0, 0] }); COLD_TAG(k, 0, -0.14, -0.535, [0.08, Math.PI, 0], 1.5); COLD_TAG(k, 0, -0.5, -0.565, [0.08, Math.PI, 0], 1.5);
  });
  for (const s of [-1, 1]) b.box(0.12, 0.5, 0.05, '#3a6ea5', s * 0.36, 1.42, 0.34, { rot: [-0.62, 0, s * 0.1] }); // sangles
  b.at(0, 1.92, 0.14, h => {
    h.ball(0.46, fur, 0, 0, -0.03, { scale: [1.1, 1, 0.98] }).ball(0.33, skin, 0, -0.02, 0.21, { scale: [1.02, 0.95, 0.76] });
    for (const s of [-1, 1]) {
      h.ball(0.11, skin, s * 0.5, 0.02, 0);
      for (let i = 0; i < 3; i++) tuft(h, s * (0.44 + i * 0.03), 0.2 - i * 0.19, 0.12, 1.15, [0, 0, -s * (1.5 + i * 0.45)], i % 2 ? shade : fur); // favoris
      h.ball(0.115, '#22384a', s * 0.155, 0.08, 0.415).ball(0.083, '#ffe03a', s * 0.155, 0.08, 0.465, { glow: true }).ball(0.032, '#8a1c10', s * 0.145, 0.075, 0.54);
      h.box(0.25, 0.1, 0.12, fur, s * 0.17, 0.215, 0.44, { rot: [0, 0, s * 0.32] });
    }
    h.ball(0.07, dark, 0, -0.03, 0.47, { scale: [1.3, 0.8, 0.8] }).soft(0.32, 0.13, 0.1, '#3a1a2a', 0, -0.17, 0.41, 0.04); for (const s of [-1, 1]) h.cone(0.036, 0.12, '#fffbe8', s * 0.11, -0.17, 0.475); h.box(0.05, 0.05, 0.03, '#fffbe8', -0.02, -0.13, 0.47);
    // Barbe de poils et de stalactites.
    for (let i = -3; i <= 3; i++) tuft(h, i * 0.11, -0.36 + Math.abs(i) * 0.03, 0.31 - Math.abs(i) * 0.045, 1.25, [Math.PI - 0.12, 0, 0], i % 2 ? shade : fur);
    for (const [x, l] of [[-0.24, 0.24], [-0.12, 0.36], [0.01, 0.46], [0.14, 0.33], [0.25, 0.22]]) h.cone(0.042, l, ice, x, -0.34 - l / 2, 0.42 - Math.abs(x) * 0.25, { rot: [Math.PI, 0, 0], glow: true });
    for (let i = 0; i < 5; i++) tuft(h, (i - 2) * 0.1, 0.44 - Math.abs(i - 2) * 0.04, -0.02, 1.05, [-0.35, 0, -(i - 2) * 0.3], i % 2 ? shade : fur);
    COLD_TAG(h, 0.22, 0.31, 0.36, [-0.55, 0.3, 0.25], 0.72);
  }, [0, 0, 0.07]);
  return f;
}
// Le grizzly des feuilles de temps : un ours zombie, une pointeuse sur le ventre et des feuilles d'heures plein les griffes.
// bed : tiré de son hibernation, en bonnet de nuit et sans sa cravate, que le Maître du Temps a gardée. shut : paupières fermées, il dort.
// lying : endormi sur le flanc, le ventre vers l'avant et la tête à gauche ; tout tient alors dans une seule pièce.
export function grizzly({ bed = false, shut = false, lying = false } = {}) {
  const f = { body: new Kit(), legL: new Kit(), legR: new Kit(), armL: new Kit(), armR: new Kit(), joints: { body: [0, 0, 0], legL: [-0.27, 0.46, 0], legR: [0.27, 0.46, 0], armL: [-0.56, 1.28, 0.02], armR: [0.56, 1.28, 0.02] } };
  const fur = '#9c86ff', dark = '#542490', pale = '#f6f3ff', sick = '#86b854', claw = '#f0e8d0';
  const leg = k => { k.pill(0.23, 0.14, fur, 0, -0.14, 0).ball(0.24, dark, 0, -0.36, 0.09, { scale: [1, 0.5, 1.35] }); for (let i = -1; i < 2; i++) k.cone(0.045, 0.15, claw, i * 0.12, -0.4, 0.42, { rot: [1.45, 0, 0] }); if (lying) { k.ball(0.12, pale, 0, -0.45, 0.06, { scale: [1.1, 0.35, 1.1] }); for (let i = -1; i < 2; i++) k.ball(0.05, pale, i * 0.12, -0.45, 0.27, { scale: [1, 0.5, 1] }); } }; // coussinets visibles quand il dort
  // Bras épais ; une feuille d'heures empalée sur les griffes de chaque patte.
  const arm = (k, s) => {
    k.pill(0.2, 0.42, fur, 0, -0.27, 0).ball(0.235, dark, 0, -0.62, 0.02).ball(0.13, sick, s * 0.13, -0.24, 0.1, { scale: [0.7, 1.1, 0.7] });
    for (let i = -1; i < 2; i++) k.cone(0.05, 0.27, claw, i * 0.12, -0.88, 0.09, { rot: [Math.PI - 0.15, 0, i * -0.12] });
    if (!lying) k.at(s * 0.2, -0.93, 0.06, p => sheet(p), [1.42, s * 0.12, -s * 0.3], 0.62).at(s * 0.02, -0.9, -0.02, p => sheet(p), [1.5, 0, s * 0.25], 0.55);
  };
  const torso = b => {
    b.pill(0.56, 0.42, fur, 0, 0.94, 0, { scale: [1.05, 1, 0.86] }).ball(0.5, pale, 0, 0.8, 0.17, { scale: [0.86, 1.05, 0.78] }).ball(0.14, dark, 0, 0.62, -0.5).ball(0.17, sick, 0.42, 1.12, 0.26, { scale: [0.9, 1.1, 0.5] }).ball(0.12, sick, -0.46, 0.7, 0.2, { scale: [0.8, 1, 0.6] });
    for (let i = 0; i < 9; i++) b.cone(0.1, 0.26, dark, Math.sin(i * 2.4) * 0.28, 1.5 - i * 0.11, -0.42, { rot: [-1.1, 0, Math.sin(i * 2.4) * 0.4] }); // échine hérissée
    // Pointeuse : cadran, fente et carte de pointage à moitié avalée, voyant rouge.
    b.at(0, 0.71, 0.53, k => {
      k.soft(0.62, 0.6, 0.2, '#59646e', 0, 0, 0, 0.05).soft(0.54, 0.52, 0.06, '#c9d2d8', 0, 0, 0.09, 0.03);
      k.tube(0.17, 0.17, 0.04, '#20262b', 0, 0.075, 0.125, { rot: [1.57, 0, 0] }).tube(0.147, 0.147, 0.05, '#ffffff', 0, 0.075, 0.13, { rot: [1.57, 0, 0] });
      for (let i = 0; i < 12; i++) k.at(0, 0.075, 0.158, h => h.box(i % 3 ? 0.01 : 0.018, i % 3 ? 0.02 : 0.034, 0.01, '#20262b', 0, 0.118, 0), [0, 0, i * Math.PI / 6]);
      k.at(0, 0.075, 0.165, h => h.box(0.022, 0.085, 0.01, '#20262b', 0, 0.035, 0), [0, 0, 2.2]).at(0, 0.075, 0.17, h => h.box(0.014, 0.11, 0.01, '#d8302a', 0, 0.05, 0), [0, 0, 0.35]);
      k.box(0.32, 0.035, 0.03, '#20262b', 0, -0.15, 0.12).at(0.01, -0.235, 0.17, c => { c.box(0.22, 0.2, 0.015, '#fff4d6'); for (let i = 0; i < 3; i++) c.box(0.16, 0.018, 0.02, i ? '#7d8894' : '#d8302a', 0, 0.045 - i * 0.05, 0); }, [-0.3, 0, 0.07]);
      k.ball(0.03, '#ff3b2a', 0.2, 0.2, 0.125, { glow: true }).ball(0.03, '#3a4248', -0.2, 0.2, 0.125);
    }, [-0.06, 0, 0]);
    // Col blanc et cravate desserrée.
    b.tube(0.43, 0.47, 0.11, '#f3f5f7', 0, 1.43, 0.05, { scale: [1, 1, 0.88] }); for (const s of [-1, 1]) b.box(0.2, 0.13, 0.05, '#ffffff', s * 0.12, 1.39, 0.44, { rot: [-0.25, s * 0.3, s * 0.5] });
    if (!bed) b.at(0.02, 1.36, 0.49, k => k.soft(0.15, 0.12, 0.08, '#b8242c', 0, 0, 0, 0.03).soft(0.17, 0.3, 0.05, '#d23b2d', 0.02, -0.18, 0.045, 0.02).box(0.17, 0.035, 0.055, '#f3c14a', 0.02, -0.13, 0.05).box(0.17, 0.035, 0.055, '#f3c14a', 0.02, -0.22, 0.05), [-0.18, 0, 0.1]);
  };
  const head = h => {
    h.ball(0.45, fur, 0, 0, 0, { scale: [1.08, 0.94, 0.98] });
    for (const s of [-1, 1]) {
      h.ball(0.16, fur, s * 0.35, 0.35, -0.03).ball(0.1, pale, s * 0.35, 0.36, 0.09, { scale: [1, 1, 0.6] }).ball(0.17, fur, s * 0.36, -0.13, 0.12);
      if (shut) { h.ball(0.12, dark, s * 0.17, 0.09, 0.375, { scale: [1, 0.85, 1] }).box(0.2, 0.026, 0.05, '#2a1050', s * 0.17, 0.045, 0.49, { rot: [0, 0, s * -0.12] }); continue; }
      h.ball(0.12, '#2f3d26', s * 0.17, 0.09, 0.355).ball(0.087, '#ffe03a', s * 0.17, 0.09, 0.41, { glow: true }).ball(0.034, '#8a1c10', s * 0.16, 0.085, 0.49).box(0.26, 0.07, 0.1, dark, s * 0.18, 0.205, 0.41, { rot: [0, 0, s * 0.38] });
    }
    if (bed) { // bonnet rayé, posé entre les oreilles, pompon qui retombe
      h.dome(0.35, '#3f63c9', 0, 0.2, -0.04, 1.35).tube(0.35, 0.35, 0.11, '#eef1ff', 0, 0.24, -0.03).tube(0.12, 0.26, 0.34, '#3f63c9', 0.08, 0.6, -0.05, { rot: [0, 0, -0.5] }).tube(0.215, 0.235, 0.07, '#eef1ff', 0.055, 0.555, -0.05, { rot: [0, 0, -0.5] });
      h.ball(0.125, '#3f63c9', 0.17, 0.76, -0.05).cone(0.125, 0.42, '#3f63c9', 0.36, 0.68, -0.03, { rot: [0, 0, -1.95] }).ball(0.12, '#ffffff', 0.56, 0.58, -0.02);
    }
    h.ball(0.25, pale, 0, -0.1, 0.38, { scale: [1.05, 0.72, 1] }).ball(0.095, '#1c1512', 0, 0.02, 0.61, { scale: [1.25, 0.8, 0.8] });
    h.soft(0.36, 0.15, 0.24, '#4a1614', 0, -0.265, 0.4, 0.05).soft(0.34, 0.08, 0.26, pale, 0, -0.36, 0.38, 0.03).soft(0.15, 0.04, 0.14, '#d8646a', 0, -0.3, 0.45, 0.02); // gueule ouverte
    for (const s of [-1, 1]) h.cone(0.036, 0.12, claw, s * 0.125, -0.24, 0.53, { rot: [Math.PI, 0, 0] }).cone(0.03, 0.09, claw, s * 0.09, -0.3, 0.52); h.box(0.045, 0.05, 0.03, claw, 0.03, -0.215, 0.545);
    if (!bed) h.ball(0.12, sick, 0.27, 0.27, 0.22, { scale: [1, 0.7, 0.8] }).at(-0.2, 0.33, 0.24, c => c.box(0.2, 0.025, 0.02, '#c9a08c').box(0.02, 0.09, 0.022, '#c9a08c', -0.05).box(0.02, 0.09, 0.022, '#c9a08c', 0.05), [-0.7, 0, 0.5]);
  };
  if (lying) {
    f.body.at(1.0, 0.62, 0, q => {
      torso(q); q.at(-0.08, 1.7, 0.16, head, [0.12, 0, -1.18]);
      q.at(-0.4, 1.36, 0.12, k => arm(k, -1), [-1.6, 0, 0.1]).at(0.46, 1.22, 0.24, k => arm(k, 1), [-0.75, 0, -0.55]); // une patte sur la pointeuse, l'autre sous le menton
      q.at(-0.3, 0.42, 0.1, leg, [-1.25, 0, 0.12]).at(0.3, 0.36, 0.1, leg, [-0.85, 0, -0.05]);
    }, [0, 0, 1.5]);
    return { body: f.body, joints: f.joints };
  }
  torso(f.body); f.body.at(0, 1.78, 0.12, head, [0, 0, 0.09]); leg(f.legL); leg(f.legR); arm(f.armL, -1); arm(f.armR, 1);
  return f;
}
// Le même, endormi en entier sur son lit de feuilles. open : il vient d'ouvrir les yeux.
export const sleeper = (open = false) => grizzly({ bed: true, shut: !open, lying: true });
// Feuille d'heures : en-tête bleu, une ligne par jour, quelques cases remplies et une en rouge.
export function sheet(p) {
  p.box(0.62, 0.76, 0.02, '#ffffff').box(0.62, 0.12, 0.026, '#2f6fd0', 0, 0.32, 0);
  for (let i = 0; i < 5; i++) { p.box(0.55, 0.012, 0.026, '#aab4bd', 0, 0.2 - i * 0.12, 0); p.box(0.12, 0.05, 0.026, '#59646e', -0.2, 0.14 - i * 0.12, 0); p.box(0.1 + i % 3 * 0.06, 0.05, 0.026, i === 3 ? '#d8302a' : '#8fc7a4', 0.08, 0.14 - i * 0.12, 0); }
}
