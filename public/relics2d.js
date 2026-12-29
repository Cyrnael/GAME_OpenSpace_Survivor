// Dessins à plat des objets uniques (src/relics.js) : icônes, compagnon qui suit son joueur, cravate tendue, boule de neige et zombie piraté.
import { RELIC } from '../src/relics.js';

const svg = body => `<svg viewBox="0 0 48 48" aria-hidden="true">${body}</svg>`;
export const RELIC_SVG = [null,
  svg('<ellipse cx="22" cy="31" rx="17" ry="12" fill="#ffc917"/><path d="M8 28 2 17l13 5z" fill="#ffc917"/><circle cx="31" cy="17" r="10" fill="#ffd54f"/><path d="m39 13 9 4-9 4z" fill="#ee7d1f"/><circle cx="33" cy="15" r="2.2" fill="#1c2226"/><path d="M14 30q8 7 15-1" fill="none" stroke="#d99a00" stroke-width="2.5" stroke-linecap="round"/>'),
  svg('<path d="M17 3h14l-3 9h-8z" fill="#6d4bd0"/><path d="M20 12h8l7 24-11 10-11-10z" fill="#8a6bf0"/><path d="m18.7 17 12 7 1.6 6-15.300-8zM15 29l18 10-4 3-15-8z" fill="#ffd23f"/>'),
  svg('<circle cx="24" cy="25" r="20" fill="#cfeeff"/><circle cx="22" cy="22" r="17" fill="#fff"/><g fill="#fff" stroke="#2f7fb0" stroke-width="2"><path d="m9 17 11-6 4 8-11 6zM25 27l12-3 3 9-12 3z"/></g><path d="m13 18 7-4M15 21l6-3M29 29l7-2M30 32l6-2" stroke="#1c2226" stroke-width="2"/>'),
  svg('<path d="M17 3h14v13H17z" fill="#cfd8de"/><path d="M20 7h3v4h-3zM25 7h3v4h-3z" fill="#39434a"/><rect x="12" y="15" width="24" height="30" rx="5" fill="#1f2b24"/><rect x="15" y="18" width="18" height="24" rx="3" fill="#8dff4a"/><circle cx="20.5" cy="28" r="3" fill="#1f2b24"/><circle cx="27.5" cy="28" r="3" fill="#1f2b24"/><path d="M19 36h10" stroke="#1f2b24" stroke-width="3" stroke-dasharray="2 2"/>'),
  svg('<path d="M21 16h6v28h-6z" fill="#ffc53a"/><path d="M17 12h14v9H17z" fill="#1f5f86"/><path d="M3 6h42v7H3z" fill="#c9d3da"/><path d="M2 2h44v5H2z" fill="#1c222b"/><g fill="#eefaff" stroke="#4fc3e8" stroke-width="1.5"><circle cx="8" cy="19" r="4"/><circle cx="39" cy="20" r="5"/><circle cx="35" cy="28" r="3"/></g>'),
  svg('<path d="M6 14h20v9H6zM6 27h15v8H6z" fill="#dfe6ee"/><path d="m25 13 14-7v25l-14-7z" fill="#ffb03a"/><path d="m20 26 13-5v20l-13-5z" fill="#ff9a3c"/><path d="M39 5h4v27h-4zM33 20h4v22h-4z" fill="#fff0c8"/><rect x="2" y="11" width="9" height="27" rx="3" fill="#c4412c"/>')];
export function relicIcon(n) { const s = document.createElement('span'); s.className = 'icon'; s.innerHTML = RELIC_SVG[n] ?? RELIC_SVG[1]; return s; }

const TAU = Math.PI * 2, disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const poly = (g, c, list) => { g.fillStyle = c; g.beginPath(); for (const [x, y] of list) g.lineTo(x, y); g.closePath(); g.fill(); };
function label(g, x, y, turn, k) { g.save(); g.translate(x, y); g.rotate(turn); g.scale(k, k); g.fillStyle = '#2f7fb0'; g.fillRect(-9, -6, 18, 12); g.fillStyle = '#fff'; g.fillRect(-8, -5, 16, 10); g.fillStyle = '#1c2226'; for (const u of [-6, -3, 1, 4]) g.fillRect(u, -3, 1.6, 6); g.restore(); }
function ball(g, x, y, r, now) {
  disc(g, x, y + r * 0.35, r, '#0a203033'); disc(g, x, y, r, '#a9d8ee'); disc(g, x - r * 0.08, y - r * 0.1, r * 0.92, '#ffffff'); disc(g, x + r * 0.2, y + r * 0.3, r * 0.5, '#e2f4fc');
  for (let j = 0; j < 5; j++) { const a = now / 160 + j * 1.257; label(g, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.5, a, r / 34); }
}
function key(g, x, y, k) { g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = '#cfd8de'; g.fillRect(-5, -17, 10, 9); g.fillStyle = '#1f2b24'; g.fillRect(-9, -9, 18, 22); g.fillStyle = '#8dff4a'; g.fillRect(-7, -7, 14, 18); g.fillStyle = '#1f2b24'; g.fillRect(-4.5, -2, 3, 4); g.fillRect(1.5, -2, 3, 4); g.fillRect(-4, 5, 8, 2); g.restore(); }
// Le compagnon : ce que l'on a gagné suit son joueur. Le canard est dessiné par client.js.
export function pal2d(g, n, x, y, now) {
  const hop = Math.abs(Math.sin(now / 130)) * 5;
  if (n === RELIC.tie) { const w = Math.sin(now / 160) * 4; poly(g, '#6d4bd0', [[x - 6, y - 24 - hop], [x + 6, y - 24 - hop], [x + 3, y - 16 - hop], [x - 3, y - 16 - hop]]); poly(g, '#8a6bf0', [[x - 4, y - 16 - hop], [x + 4, y - 16 - hop], [x + 9 + w, y + 8 - hop], [x + w, y + 15 - hop], [x - 9 + w, y + 8 - hop]]); poly(g, '#ffd23f', [[x - 6 + w / 2, y - 4 - hop], [x + 6 + w / 2, y + 1 - hop], [x + 7 + w / 2, y + 5 - hop], [x - 7 + w / 2, y - hop]]); }
  if (n === RELIC.snow) ball(g, x, y - hop, 13, now);
  if (n === RELIC.key) key(g, x, y - 4 - hop, 1.1);
  if (n === RELIC.wipe) { const v = y - hop; g.fillStyle = '#ffc53a'; g.fillRect(x - 2.5, v - 10, 5, 24); g.fillStyle = '#1f5f86'; g.fillRect(x - 6, v - 15, 12, 8); g.fillStyle = '#c9d3da'; g.fillRect(x - 17, v - 20, 34, 6); g.fillStyle = '#1c222b'; g.fillRect(x - 18, v - 23, 36, 4); disc(g, x - 3, v - 11, 1.6, '#fff'); disc(g, x + 3, v - 11, 1.6, '#fff'); disc(g, x - 13, v - 25, 4, '#eefaff'); disc(g, x + 10, v - 26, 5, '#eefaff'); }
  if (n === RELIC.horn) { const v = y - hop; g.fillStyle = '#c4412c'; g.fillRect(x - 16, v - 10, 8, 20); for (const [d, l, c] of [[-6, 20, '#ffb03a'], [5, 14, '#ff9a3c']]) { g.fillStyle = '#dfe6ee'; g.fillRect(x - 9, v + d - 3, l - 6, 6); poly(g, c, [[x - 12 + l, v + d - 3], [x - 2 + l, v + d - 9], [x - 2 + l, v + d + 9], [x - 12 + l, v + d + 3]]); } }
}
// list : objets en action ; at(joueur ou zombie) → place à l'écran, ou rien.
export function relics2d(g, list, player, zombie, place, now) {
  for (const e of list ?? []) {
    if (e[3] === RELIC.snow) { const [x, y] = place(e); ball(g, x, y - e[4] * 0.3, e[4], now); continue; }
    const p = player(e[4]), z = zombie(e[5]); if (!p || !z) continue;
    const mx = (p[0] + z[0]) / 2 + (z[1] - p[1]) * 0.18, my = (p[1] + z[1]) / 2 - (z[0] - p[0]) * 0.18; g.lineCap = 'round';
    for (const [w, c, dash] of [[15, '#3d2a86', []], [11, '#8a6bf0', []], [11, '#ffd23f', [5, 13]]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = dash.length ? 'butt' : 'round'; g.setLineDash(dash); g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(mx, my, z[0], z[1]); g.stroke(); }
    g.setLineDash([]); g.lineCap = 'butt'; g.strokeStyle = '#8a6bf0'; g.lineWidth = 7; g.beginPath(); g.ellipse(z[0], z[1], 17, 8, 0, 0, TAU); g.stroke();
  }
}
export function pirate2d(g, x, y, r, now) { g.strokeStyle = '#8dff4a'; g.lineWidth = 4; g.setLineDash([9, 6]); g.lineDashOffset = now / 30; g.beginPath(); g.ellipse(x, y + r * 0.8, r * 1.5, r * 0.7, 0, 0, TAU); g.stroke(); g.setLineDash([]); disc(g, x, y, r * 1.1, '#8dff4a44'); key(g, x, y - r * 2.1 + Math.sin(now / 150) * 2, 0.8); }
