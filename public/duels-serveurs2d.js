// Les combats de la salle des serveurs, à plat : objets au sol, projectiles, et ce qui s'affiche par-dessus l'image dans les deux vues.
import { THING } from '../src/fight-kit.js';
import { SYMBOLS } from '../src/fights-serveurs.js';

const FONT = '"Segoe UI",system-ui,sans-serif', TAU = Math.PI * 2;
const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fill(); }, box = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const ring = (g, x, y, r, c, w = 3, dash, off = 0) => { g.save(); g.strokeStyle = c; g.lineWidth = w; if (dash) { g.setLineDash(dash); g.lineDashOffset = off; } g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.stroke(); g.restore(); };
const text = (g, t, x, y, size, c, edge) => { g.font = `800 ${Math.round(size)}px ${FONT}`; g.textAlign = 'center'; if (edge) { g.lineWidth = size / 5; g.strokeStyle = edge; g.strokeText(t, x, y); } g.fillStyle = c; g.fillText(t, x, y); };
export const codeOf = q => String(q[7]).padStart(q[4], '0').split('').map(Number); // q : la chose « code » : r en donne la longueur
export const nextSign = list => { const q = list?.find(o => o[1] === THING.code); return q ? codeOf(q)[q[6]] : -1; };

export function serverThing2d(g, [id, kind, x, y, r, a, k, c], now) {
  if (kind === THING.plug || kind === THING.lever) {
    const on = k >= 100; if (!on) { disc(g, x, y, r, '#ff9a5033'); disc(g, x, y, r * k / 100, '#ffb52e88'); ring(g, x, y, r, '#fff', 3, [12, 9], -now / 40); } g.save(); g.lineJoin = 'round';
    if (kind === THING.plug) { box(g, x - 24, y - 14, 48, 30, 6, '#e9eef4'); disc(g, x, y, 10, '#1c222b'); if (on) box(g, x - 8, y - 18, 16, 20, 4, '#ffb52e'); else box(g, x - 46, y + 6, 18, 14, 4, '#ffb52e'); disc(g, x + 17, y + 9, 4, on ? '#35f08a' : '#ff3b30'); }
    else { box(g, x - 17, y - 42, 34, 44, 5, '#f2c21f'); box(g, x - 12, y - 37, 24, 34, 3, '#1c222b'); box(g, x - 3, y - 32, 6, 24, 2, '#59646e'); disc(g, x, on ? y - 30 : y - 11, 7, on ? '#35f08a' : '#ff3b30'); } g.restore();
  } else if (kind === THING.glyph) { const ok = a > 0; disc(g, x, y, 30, '#2a3140'); ring(g, x, y, 30, ok ? '#4bf08a' : '#ffd23f', 4); if (k > 0) { g.save(); g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.arc(x, y, 38, -Math.PI / 2, -Math.PI / 2 + TAU * k / 100); g.stroke(); g.restore(); } text(g, SYMBOLS[c], x, y + 12, 34, ok ? '#4bf08a' : '#ffd23f'); }
  else if (kind === THING.disk) { g.save(); g.fillStyle = `rgba(75,240,138,${0.22 + 0.12 * Math.sin(now / 200)})`; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r + 90, a - 0.9, a + 0.9); g.fill(); g.restore(); disc(g, x + Math.cos(a) * r, y + Math.sin(a) * r, 13, '#dfe7f0'); disc(g, x + Math.cos(a) * r, y + Math.sin(a) * r, 5, '#ff3b30'); }
  else if (kind === THING.laser) { g.save(); g.lineCap = 'round'; for (const [w, col] of k > 0 ? [[20, '#ff302055'], [9, '#ff3b30'], [3, '#fff0e0']] : [[3, now % 160 < 80 ? '#ff5a40' : '#ff5a4066']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); } g.restore(); }
  else if (kind === THING.turret) { ring(g, x, y, r + 6, '#ff5a40', 3); if (k > 0) disc(g, x, y, (r + 6) * k / 100, '#ffffff66'); g.save(); g.translate(x, y); g.rotate(a); box(g, 0, -10, 32, 6, 2, '#1c222b'); box(g, 0, 4, 32, 6, 2, '#1c222b'); g.restore(); disc(g, x, y, 17, '#343d4b'); disc(g, x, y, 7, '#ff3b30'); }
  else if (kind === THING.popup) { const late = a < 1.5 && now % 180 < 90; ring(g, x, y, 130, '#ff5a40', 3, [14, 10], -now / 40); disc(g, x, y, 130 * Math.max(0, 1 - a / 5), '#ff5a4033'); box(g, x - 42, y - 32, 84, 62, 5, late ? '#ffb0a8' : '#f4f7fb'); box(g, x - 42, y - 32, 84, 13, 4, '#2c5fd0'); box(g, x + 29, y - 30, 10, 9, 2, '#ff3b30'); box(g, x - 37, y - 16, 74, 41, 2, ['#ffcf3a', '#5fd0ff', '#ff8fd0'][c]); text(g, ['GAGNÉ !', 'CLIQUE !', 'GRATUIT'][c], x, y + 3, 16, ['#c01f14', '#12324a', '#5a1248'][c]); box(g, x - 14, y + 8, 28, 13, 4, '#35c06a'); }
  else return kind === THING.code; return true;
}
export function serverShot2d(g, x, y, a, kind, now) {
  g.save(); g.translate(x, y);
  if (kind === 15) { g.rotate(now / 160); box(g, -7, -8, 14, 15, 3, '#ffb52e'); box(g, -5, -15, 3, 8, 0, '#dfe6ee'); box(g, 2, -15, 3, 8, 0, '#dfe6ee'); box(g, -2, 7, 4, 13, 1, '#1c222b'); }
  else if (kind === 16) text(g, '✱', 0, 9, 27, '#ffd23f', '#5a3a00');
  else if (kind === 17) { g.rotate(now / 160); box(g, -3, -12, 6, 24, 1, '#cfd8e2'); ring(g, 0, -13, 6, '#e8f0ff', 4); ring(g, 0, 13, 6, '#e8f0ff', 4); }
  else if (kind === 18) { g.rotate(a); box(g, -13, -4, 26, 8, 4, '#ff3b30'); box(g, -8, -2, 18, 4, 2, '#fff0e0'); }
  else { box(g, -14, -10, 28, 20, 3, '#eaffd8'); g.strokeStyle = '#3f9a1c'; g.lineWidth = 2; g.beginPath(); g.moveTo(-13, -9); g.lineTo(0, 2); g.lineTo(13, -9); g.stroke(); }
  g.restore();
}
// Par-dessus l'image : le code à composer, la chaleur, les disques restants. y : haut du bloc. q : taille.
export function serverHud2d(g, W, H, ft, boss, y, q, now) {
  if (!ft || !boss) return; g.save(); g.lineJoin = 'round'; const list = ft[7] ?? [], code = list.find(o => o[1] === THING.code), tower = list.find(o => o[1] === THING.disk), heat = (ft[6]?.[2] ?? 0) / 100;
  if (code) { const all = codeOf(code), at = code[6], w = 58 * q, X = W / 2 - all.length * w / 2; box(g, X - 10 * q, y - 8 * q, all.length * w + 14 * q, w + 12 * q, 10 * q, '#0b1424d9'); all.forEach((s, i) => { const own = i === at; box(g, X + i * w + 2 * q, y, w - 8 * q, w - 6 * q, 8 * q, i < at ? '#1f7a48' : own ? now % 700 < 350 ? '#ffd23f' : '#ffe58a' : '#2a3140'); text(g, SYMBOLS[s], X + i * w + w / 2 - 2 * q, y + w * 0.66, 34 * q, i < at ? '#c9ffde' : own ? '#1c222b' : '#8fa0b8'); }); }
  if (tower) { const n = 4, w = 40 * q, X = W / 2 - n * w / 2; box(g, X - 8 * q, y - 6 * q, n * w + 16 * q, 44 * q, 10 * q, '#0b1424d9'); for (let i = 0; i < n; i++) { const on = i < tower[7], x = X + (i + 0.5) * w, v = y + 16 * q; disc(g, x, v, 14 * q, on ? '#dfe7f0' : '#2a3140'); disc(g, x, v, 5 * q, on ? '#ff3b30' : '#0b1424'); if (!on) { g.strokeStyle = '#ff5a40'; g.lineWidth = 4 * q; g.beginPath(); g.moveTo(x - 10 * q, v - 10 * q); g.lineTo(x + 10 * q, v + 10 * q); g.moveTo(x + 10 * q, v - 10 * q); g.lineTo(x - 10 * q, v + 10 * q); g.stroke(); } } }
  if (heat > 0.02) { // la salle chauffe : thermomètre, et l'image rougit par les bords
    const hot = heat >= 1 && now % 300 < 150, w = 260 * q, X = W / 2 - w / 2, s = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.55); s.addColorStop(0, '#ff5a2000'); s.addColorStop(1, `rgba(255,80,20,${0.5 * heat * (hot ? 1.2 : 1)})`); g.fillStyle = s; g.fillRect(0, 0, W, H);
    box(g, X - 6 * q, y - 6 * q, w + 12 * q, 42 * q, 9 * q, '#0b1424d9'); box(g, X, y + 17 * q, w, 12 * q, 6 * q, '#2a3140'); box(g, X, y + 17 * q, Math.max(12 * q, w * heat), 12 * q, 6 * q, heat > 0.75 ? '#ff4a30' : heat > 0.4 ? '#ff9a40' : '#ffd23f'); text(g, `Température : ${Math.round(18 + heat * 42)} °C`, W / 2, y + 11 * q, 15 * q, hot ? '#ff8a7a' : '#fff');
  }
  g.restore();
}
