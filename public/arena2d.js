// L'arène du Maître du Temps à plat : cadran, portails, cases, aiguilles, sabliers ; son introduction et sa cinématique de victoire.
// Le bandeau du jour (la boucle) et la question du logiciel servent aussi à l'affichage 3D.
import { WORLD } from '../src/shared.js';
import { DISC } from '../src/maps.js';
import { THING } from '../src/fight-kit.js';
import { POWERS } from '../src/fights-arene.js';
import { SCREEN, SOCKET, THRONE } from '../src/story-arene.js';

const FONT = '"Segoe UI",system-ui,sans-serif', TAU = Math.PI * 2, GOLD = '#e2ab3c', INK = '#1d1740', ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.fill(); };
const box = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const ring = (g, x, y, r, c, w = 3, dash, off = 0) => { g.save(); g.strokeStyle = c; g.lineWidth = w; if (dash) { g.setLineDash(dash); g.lineDashOffset = off; } g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.stroke(); g.restore(); };
const line = (g, x, y, u, v, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); g.lineCap = 'butt'; };

// Le cadran, vu de dessus. Il est peint une fois, puis sert de sol et de vignette.
function face(g, r) {
  const base = g.createRadialGradient(0, 0, r * 0.1, 0, 0, r); base.addColorStop(0, '#3f9fa8'); base.addColorStop(0.72, '#22697f'); base.addColorStop(1, '#184a62');
  disc(g, 0, r * 0.03, r * 1.03, '#0b0920'); disc(g, 0, 0, r * 1.025, GOLD); disc(g, 0, 0, r, base); ring(g, 0, 0, r * 0.845, '#f0e4c4', r * 0.17); ring(g, 0, 0, r * 0.965, '#2b2262', r * 0.04); ring(g, 0, 0, r * 0.76, GOLD, r * 0.01);
  for (let i = 0; i < 60; i++) { g.save(); g.rotate(i * TAU / 60); box(g, -(i % 5 ? 1 : 3) * r * 0.003, -r * 0.98, (i % 5 ? 2 : 6) * r * 0.003, r * 0.03, 0, i % 5 ? '#cbb9f0' : '#ffcf5a'); g.restore(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#30245f'; g.font = `700 ${r * 0.145}px Georgia,"DejaVu Serif",serif`;
  ROMAN.forEach((t, i) => { g.save(); g.rotate(i * TAU / 12); g.translate(0, -r * 0.843); if (i > 3 && i < 9) g.rotate(Math.PI); g.fillText(t, 0, r * 0.008); g.restore(); });
  for (const [a, name, c, k] of [[0.5, 'RÉUNION', '#3b82f6', 0.7], [0.5 + 1 / 3, 'PAUSE', '#35c08a', 0.08], [0.5 + 2 / 3, 'HEURES SUP', '#ff5a4a', 0.93]]) {
    const x = Math.sin(a * TAU) * r * 0.5, y = -Math.cos(a * TAU) * r * 0.5; disc(g, x, y, r * 0.17, GOLD); disc(g, x, y, r * 0.16, '#2b2262'); g.strokeStyle = c; g.lineWidth = r * 0.02; g.beginPath(); g.arc(x, y, r * 0.135, -TAU / 4, -TAU / 4 + k * TAU); g.stroke(); g.fillStyle = '#fff'; g.font = `800 ${r * 0.032}px ${FONT}`; g.fillText(name, x, y + r * 0.06); line(g, x, y, x + Math.sin(k * TAU) * r * 0.1, y - Math.cos(k * TAU) * r * 0.1, '#ffe2a0', r * 0.009);
  }
  disc(g, 0, 0, r * 0.2, GOLD); disc(g, 0, 0, r * 0.19, '#241a56'); for (const [x, y, q, c] of [[-0.06, 0.03, 0.1, GOLD], [0.09, 0.05, 0.065, '#c8703a'], [0.05, -0.09, 0.085, '#b9c3cc']]) for (let i = 0; i < 12; i++) { g.save(); g.translate(x * r, y * r); g.rotate(i * TAU / 12); box(g, -r * 0.012, -q * r, r * 0.024, q * r, 0, c); g.restore(); if (!i) ring(g, x * r, y * r, q * r * 0.8, c, r * 0.022); }
  g.textBaseline = 'alphabetic';
}
const night = (g, w, h, n = 260) => { g.fillStyle = '#1a1444'; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const v = i * 0.618 % 1, u = i * 0.7548 % 1; disc(g, u * w, v * h, 0.8 + i % 5 * 0.5, i % 3 ? '#ffffff88' : '#ffcf6a99'); } };
export function arenaGround2d(g) { g.save(); night(g, WORLD.w, WORLD.h); g.translate(DISC.x, DISC.y); face(g, DISC.r + 8); g.restore(); }

function needle(g, len, w, c) { box(g, -len * 0.12, -w / 2, len * 0.72, w, 2, c); ring(g, len * 0.63, 0, w * 1.1, c, w * 0.6); g.fillStyle = c; g.beginPath(); g.moveTo(len * 0.67, -w * 0.9); g.lineTo(len, 0); g.lineTo(len * 0.67, w * 0.9); g.fill(); }
const HUES = ['#ff9a2e', '#3fd0ff', '#ff6aa8'];
export function gate2d(g, x, y, r, c, now) {
  g.save(); g.translate(x, y); g.scale(1, 1.15); disc(g, 0, 0, r, '#2a0f52'); for (let i = 0; i < 6; i++) { g.strokeStyle = i % 2 ? '#7d3fe0' : c + '99'; g.lineWidth = r * 0.07; const a = now / 260 + i, q = r * (0.85 - i * 0.14); g.beginPath(); g.arc(0, 0, q, a, a + 3.4); g.stroke(); }
  ring(g, 0, 0, r, c, r * 0.12); ring(g, 0, 0, r * 0.86, '#ffe2a0', r * 0.03); for (let i = 0; i < 12; i++) { const a = now / 500 + i * TAU / 12, d = r * (1.12 + 0.07 * Math.sin(now / 70 + i * 2)); disc(g, Math.cos(a) * d, Math.sin(a) * d, r * 0.05, i % 2 ? '#fff0c0' : c); } g.restore();
}
export function hourglass2d(g, x, y, hp, now) {
  ring(g, x, y + 10, 34, '#ffb53a', 3, [10, 7], now / 40); g.fillStyle = '#cfe8ff'; g.beginPath(); g.moveTo(x - 15, y - 38); g.lineTo(x + 15, y - 38); g.lineTo(x + 3, y - 8); g.lineTo(x + 15, y + 20); g.lineTo(x - 15, y + 20); g.lineTo(x - 3, y - 8); g.fill();
  g.fillStyle = '#ffb53a'; g.beginPath(); g.moveTo(x - 9, y - 26); g.lineTo(x + 9, y - 26); g.lineTo(x, y - 8); g.fill(); g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x + 14, y + 20); g.lineTo(x - 14, y + 20); g.fill();
  for (const v of [-43, 19]) box(g, x - 20, y + v, 40, 7, 2, GOLD); for (const u of [-18, 15]) box(g, x + u, y - 40, 3, 62, 1, GOLD); if (hp < 100) { box(g, x - 22, y - 56, 44, 6, 1, '#0008'); box(g, x - 22, y - 56, 44 * hp / 100, 6, 1, '#ff6b57'); }
}
export const dart2d = (g, x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.translate(-14, 0); needle(g, 34, 6, '#ffcf5a'); g.restore(); };
export function arena2d(g, list, now) {
  for (const [, kind, x, y, r, a, k, c] of list) {
    if (kind === THING.hands) for (const [turn, len, w] of [[Math.PI, POWERS.hands.hour, 20], [0, r, 15]]) { g.save(); g.translate(x, y); g.rotate(a + turn); if (k) { g.globalAlpha = k >= 100 ? 0.5 : 0.25 + 0.2 * Math.sin(now / 90); box(g, 0, -26, len, 52, 12, '#ff3a20'); g.globalAlpha = 1; } needle(g, len, w, k >= 100 ? '#ffb070' : '#ffe2a0'); g.restore(); }
    else if (kind === THING.tile) { const wait = k > 0; disc(g, x, y, r, '#fff0a0aa'); disc(g, x, y, r * (wait ? k / 100 : 1), '#ffd23fbb'); ring(g, x, y, r, '#fff', 6); ring(g, x, y, r * 1.18, '#ffcf3a', 4, [16, 10], -now / 40); }
    else if (kind === THING.portal) { const f = k / 100, hue = c === 1 ? '#7ed957' : c === 2 ? '#b06cf0' : HUES[a % 3]; disc(g, x, y + 8, r * f, hue + '44'); gate2d(g, x, y - 14, r * 0.95 * f, hue, now); }
  }
}

// La boucle : le jour au-dessus de chacun, et une montre qui n'avance que chez le vrai.
export function dayTag(g, x, y, q, day, real, now) {
  const r = 21 * q, a = real ? now / 1000 * TAU / 2.5 : 0.9; g.save(); g.textAlign = 'center'; g.font = `800 ${Math.round(17 * q)}px ${FONT}`; const w = g.measureText(day).width + 20 * q;
  box(g, x - w / 2 - 2, y - 2, w + 4, 27 * q + 4, 7 * q, INK); box(g, x - w / 2, y, w, 27 * q, 6 * q, PAPER); box(g, x - w / 2, y, w, 6 * q, 4 * q, '#d8302a'); g.fillStyle = INK; g.fillText(day, x, y + 21.5 * q);
  const v = y - r - 8 * q; disc(g, x, v, r + 5 * q, INK); disc(g, x, v, r + 3 * q, GOLD); disc(g, x, v, r, '#fff'); for (let i = 0; i < 12; i++) disc(g, x + Math.sin(i * TAU / 12) * r * 0.8, v - Math.cos(i * TAU / 12) * r * 0.8, r * (i % 3 ? 0.05 : 0.1), INK);
  line(g, x, v, x - r * 0.3, v - r * 0.35, INK, 3.5 * q); line(g, x, v, x + Math.sin(a) * r * 0.75, v - Math.cos(a) * r * 0.75, '#d8302a', 3 * q); disc(g, x, v, r * 0.1, INK); g.restore();
}
const PAPER = '#fbf3dc';
export const DAY = ['LUNDI', 'MARDI', 'MERCREDI'];

// « Déclarer le temps passé… » en gros plan, sur la cinématique de victoire.
export function askCloseUp(g, { k, type, blink }, W, H) {
  const s = Math.min(W / 760, H / 520, 1.35), w = 640 * s, h = 300 * s, x = (W - w) / 2, y = (H - h) / 2 - 10 * s, text = "Déclarer le temps passé\nà sauver l'entreprise ?", shown = text.slice(0, Math.ceil(text.length * type)).split('\n');
  g.save(); g.globalAlpha = Math.min(1, k * 1.4); g.translate(W / 2, H / 2); g.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); g.translate(-W / 2, -H / 2); g.textAlign = 'center';
  box(g, x + 8 * s, y + 14 * s, w, h, 18 * s, '#0b0e1877'); box(g, x - 4 * s, y - 4 * s, w + 8 * s, h + 8 * s, 20 * s, INK); box(g, x, y, w, h, 16 * s, '#ffffff'); box(g, x, y, w, 58 * s, [16 * s, 16 * s, 0, 0], '#6d3fc4');
  g.fillStyle = '#fff'; g.font = `700 ${24 * s}px ${FONT}`; g.fillText('Gestion des temps', W / 2, y + 38 * s); g.fillStyle = INK; g.font = `800 ${38 * s}px ${FONT}`; shown.forEach((l, i) => g.fillText(l + (i === shown.length - 1 && blink && type < 1 ? '|' : ''), W / 2, y + (118 + i * 48) * s));
  if (type >= 1) for (const [u, t] of [[-140, 'Oui'], [140, 'Oui, tout de suite']]) { box(g, W / 2 + (u - 125) * s, y + 208 * s, 250 * s, 62 * s, 12 * s, u < 0 ? '#6d3fc4' : blink ? '#8a5ee0' : '#6d3fc4'); g.fillStyle = '#fff'; g.font = `700 ${25 * s}px ${FONT}`; g.fillText(t, W / 2 + u * s, y + 247 * s); }
  g.restore();
}

// Les deux scènes à plat. tools : personnages dessinés par client.js.
export function arenaTale2d(g, tale, t, W, H, team, { employee2d, boss2d, chief2d, duck, bear, master }) {
  const o = tale.scene(t), dial = o.place === 'dial', [cx, , cz, far] = o.cam, near = Math.max(0.8, Math.min(1.9, 13 / far)), z = Math.min(W / 15, H / 10) * near, jolt = Math.sin(t * 80) * 6 * o.shake;
  const X = x => W / 2 + (x - cx) * z + jolt, Y = (d, y = 0) => H * 0.62 + (d - cz) * z * 0.62 - y * z * 0.8, r = z * 0.5, list = [], heads = {}, now = t * 1000;
  if (dial) { g.save(); night(g, W, H); g.translate(X(0), Y(0)); g.scale(1, 0.62); face(g, 19 * z); g.rotate(-0.6 + o.spin * 0.35); needle(g, 17 * z, z * 0.4, '#ffe2a0'); g.rotate(Math.PI); needle(g, 11 * z, z * 0.5, '#ffcf5a'); g.restore(); }
  else {
    box(g, 0, 0, W, H, 0, '#76858c'); const s = z * 2; for (let i = -9; i < 10; i++) for (let j = -6; j < 7; j++) if ((i + j) % 2) box(g, X(i * 2), Y(j * 2), s, s * 0.62, 0, '#707f86');
    for (const u of [-8.2, 6.2]) for (const d of [-5, 1.2]) { box(g, X(u) + 6, Y(d) + 8, 3.6 * z, 1.1 * z, 5, '#0003'); box(g, X(u), Y(d), 3.6 * z, 1.1 * z, 5, '#d3b489'); for (const v of [0.4, 2.1]) { box(g, X(u + v), Y(d, 0.7), z, z * 0.6, 4, '#252c31'); box(g, X(u + v) + 4, Y(d, 0.7) + 4, z - 8, z * 0.6 - 10, 2, '#8fc7e8'); } }
  }
  if (o.hole) { g.save(); g.translate(X(o.hole.x), Y(o.hole.z)); g.scale(1, 0.55); gate2d(g, 0, 0, o.hole.r * o.hole.k * z, HUES[0], now); g.restore(); }
  if (o.gate?.k > 0.02) { g.save(); g.translate(X(0), H * 0.1); g.scale(1, 0.35); gate2d(g, 0, 0, 3 * o.gate.k * z, HUES[0], now); g.restore(); }
  if (o.door?.k > 0.02) list.push([o.door.z, () => gate2d(g, X(o.door.x), Y(o.door.z, 2.6), 2.4 * z * o.door.k, HUES[0], now)]);
  if (o.screen3) {
    const { on, pulled, spark } = o.screen3; list.push([SCREEN.z, () => {
      const x = X(SCREEN.x), y = Y(SCREEN.z, 3.3); for (const u of [-1, 0.9]) box(g, x + u * z, y, z * 0.12, Y(SCREEN.z) - y, 0, '#39434a'); box(g, x - 2 * z, y - 6, 4 * z, 2.2 * z, 8, '#20262b'); box(g, x - 1.9 * z, y, 3.8 * z, 2 * z, 4, pulled ? '#0b0d12' : on ? '#efe9ff' : '#1f5f8a');
      if (!pulled) { g.textAlign = 'center'; g.fillStyle = on ? INK : '#fff'; g.font = `800 ${z * (on ? 0.32 : 0.55)}px ${FONT}`; g.fillText(on ? 'Déclarer le temps passé' : 'VENDREDI', x, y + z * (on ? 0.8 : 0.85)); g.fillText(on ? "à sauver l'entreprise ?" : '17:00', x, y + z * (on ? 1.3 : 1.6)); }
      const sx = X(SOCKET.x), sy = Y(SOCKET.z, 0.8); box(g, sx - z * 0.4, sy - z * 0.4, z * 0.8, z * 1.1, 5, '#e9ecef'); disc(g, sx, sy, z * 0.15, '#aeb6bc'); if (!pulled) { g.strokeStyle = '#0c0e14'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 1.2 * z, Y(SCREEN.z)); g.quadraticCurveTo(x + 2.4 * z, Y(SCREEN.z + 0.6), sx, sy); g.stroke(); }
      if (spark != null) for (let j = 0; j < 9; j++) line(g, sx + Math.cos(j * 0.7) * z * 0.2, sy + Math.sin(j * 0.7) * z * 0.2, sx + Math.cos(j * 0.7) * z * (0.4 + spark), sy + Math.sin(j * 0.7) * z * (0.4 + spark), '#bfe8ff', 4 * (1 - spark));
    }]); heads.screen = [X(SCREEN.x), Y(SCREEN.z, 3.6)];
  }
  if (o.bear?.seen) { const b = o.bear, x = X(b.x) + (b.ring === null ? 0 : Math.sin(t * 70) * 3), y = Y(b.z); heads.bear = [x, y - z * (b.lie < -0.7 ? 1.4 : 4)]; heads.clock = [x, y - z * 1.6];
    list.push([b.z, () => { g.save(); g.translate(x, y - r); g.rotate(b.lie); boss2d(0, 0, bear, 0, true, false, r * 1.9, ''); g.restore(); if (b.ring !== null) for (let j = 0; j < 4; j++) { const f = (b.ring * 1.6 + j / 4) % 1; g.globalAlpha = 1 - f; ring(g, x, y - r, r + f * z * 2.4, '#ffe14d', 5); g.globalAlpha = 1; } }]); }
  for (const [i, p] of team.entries()) { const c = o.crew(i); if (!c.seen) continue; const x = X(c.x), y = Y(c.z, c.y) - r, s = c.y < 0 ? 1 + c.y * 0.18 : 1; if (!i) heads.team = [x, y - r * 2]; if (i === 1) heads.mate = [x, y - r * 2]; list.push([c.z, () => { g.save(); g.globalAlpha = Math.max(0, Math.min(1, s * 1.4)); employee2d(x, y, r * Math.max(0.1, s), p.color, p.job, c.walk, Math.sin(c.yaw) >= 0); g.restore(); if (c.plug) { box(g, x + r * 0.7, y - r * 0.7, r * 0.5, r * 0.4, 4, '#20262b'); for (const v of [0.05, 0.2]) box(g, x + r * 1.2, y - r * (0.65 - v), r * 0.25, 3, 0, '#d9dee2'); } }]); }
  if (o.master.seen) {
    const m = o.master, x = X(m.x), y = Y(m.z, m.y) - r, s = r * 1.15 * m.size; heads.master = [x, y - s * 3];
    list.push([m.z, () => { g.save(); g.translate(x, y); g.rotate(m.yaw * 0.7 + (m.lie > 0.3 ? 0.25 : 0)); chief2d(g, master, 0, 0, s, 1, 0, false); if (o.crack) for (const [u, v] of [[0.35, 0.25], [-0.3, 0.35], [-0.35, -0.2], [0.2, -0.4]]) line(g, 0, -s * 0.9, u * o.crack * s, (v - 0.9) * s, '#fff', 4); g.restore(); if (o.burst !== null) for (let j = 0; j < 18; j++) { const q = j * 2.4; box(g, x + Math.cos(q) * o.burst * z * 3, y - s * 0.9 + Math.sin(q) * o.burst * z * 2.2, 9, 7, 1, j % 2 ? '#ffd98a' : '#fff'); }
      if (o.tie?.held && o.tie.seen) { const u = x - s * 1.05, v = y - s * 0.7; box(g, u - 5, v - 6, 10, 9, 2, '#8f2a1d'); g.fillStyle = '#c8402f'; g.beginPath(); g.moveTo(u - 4, v + 3); g.lineTo(u + 4, v + 3); g.lineTo(u + z * 0.16, v + z * 0.7); g.lineTo(u, v + z * 0.9); g.lineTo(u - z * 0.16, v + z * 0.7); g.fill(); } }]);
    if (o.tie?.seen && !o.tie.held) { g.save(); g.translate(X(THRONE.x - 0.6), Y(THRONE.z + 1.2)); g.rotate(1.2); box(g, -z * 0.1, 0, z * 0.2, z * 0.8, 4, '#c8402f'); g.restore(); }
  }
  if (o.suck > 0) for (let j = 0; j < 40; j++) { const f = 1 - (t * 0.9 + j * 0.618) % 1, q = j * 2.4 + f * 3; list.push([9, () => { g.save(); g.translate(X(Math.cos(q) * f * 6.5), Y(THRONE.z - 1, 2.6) + Math.sin(q) * f * 3.6 * z); g.rotate(q + t * 4); box(g, -8, -10, 16, 20, 2, j % 3 ? '#fffaf0' : '#ffcf6a'); g.restore(); }]); }
  if (o.duck?.seen) { const d = o.duck, x = X(d.x), y = Y(d.z, d.y) - r * 0.5; heads.duck = [x, y - r * 1.2]; list.push([d.z, () => { const right = Math.sin(d.yaw) >= 0; duck(x, y, r * 0.85, right, false, d.walk); disc(g, x + (right ? 1 : -1) * r * 0.42, y + r * 0.05, r * 0.24, GOLD); disc(g, x + (right ? 1 : -1) * r * 0.42, y + r * 0.05, r * 0.17, '#fff'); line(g, x + (right ? 1 : -1) * r * 0.42, y + r * 0.05, x + (right ? 1 : -1) * r * 0.42, y - r * 0.07, INK, 2); }]); }
  list.sort((a, b) => a[0] - b[0]).forEach(e => e[1]()); return { state: o, heads };
}
