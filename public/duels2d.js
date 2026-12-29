// Affichage 2D des boss de l'entrepôt et de la chambre froide, et de ce qu'ils posent ; puis, pour les deux affichages,
// ce que chaque joueur doit faire (commande, badge, étiquette, jauge de gel).
import { THING, DUTY, errand } from '../src/fight-kit.js';
import { PARCELS } from '../src/fights-depot.js';
import { lane2d } from './signs2d.js';
import { SPRITES } from './chiefs2d.js';
import { honeypot2d } from './cavern2d.js';
import { flash2d, ticket2d } from './road2d.js';
import { officeThing2d, officeShot2d, officeBoss2d } from './duels-tour2d.js';
import { trip2d, tripShot2d } from './duels-livraison2d.js';
import { serverThing2d, serverShot2d } from './duels-serveurs2d.js';

const FONT = '"Segoe UI",system-ui,sans-serif', disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.fill(); };
const ring = (g, x, y, r, c, w = 3, dash, off = 0) => { g.save(); g.strokeStyle = c; g.lineWidth = w; if (dash) { g.setLineDash(dash); g.lineDashOffset = off; } g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.stroke(); g.restore(); };
const box = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const pictures = new Map(), picture = n => { if (!pictures.has(n)) { const i = new Image(); i.src = SPRITES[n]; pictures.set(n, i); } return pictures.get(n); };

// n : numéro du boss, ou 99 pour une copie de la Reine. f : 1 tourné vers la droite, −1 vers la gauche.
export function chief2d(g, n, x, y, r, f, bob, angry, dazed) {
  const s = r * 5.1, i = picture(n); g.fillStyle = '#0003'; g.beginPath(); g.ellipse(x, y + r * 0.95, r * 1.05, r * 0.32, 0, 0, 7); g.fill(); if (!i.complete || !i.naturalWidth) return;
  g.save(); g.translate(x, y + r * 0.95 + bob * 0.4); g.scale(f, 1); if (angry) g.filter = 'brightness(1.25)'; g.drawImage(i, -s / 2, -s * 0.785, s, s); g.restore(); officeBoss2d(g, n, x, y, r, performance.now(), dazed);
}
export function duels2d(g, list, now) {
  for (const [id, kind, x, y, r, a, k, c] of list) {
    if (kind === THING.glare) { flash2d(g, x, y, k, now); continue; }
    if (officeThing2d(g, [id, kind, x, y, r, a, k, c], now)) continue;
    if (trip2d(g, [id, kind, x, y, r, a, k, c], now)) continue; if (kind >= THING.slice) continue; if (kind >= THING.plug) { serverThing2d(g, [id, kind, x, y, r, a, k, c], now); continue; }
    if (kind === THING.lane) lane2d(g, x, y, a, r, k, now);
    else if (kind === THING.parcel) { disc(g, x, y, r, PARCELS[c] + '55'); ring(g, x, y, r, '#fff'); box(g, x - 17, y - 16, 34, 28, 3, PARCELS[c]); box(g, x - 3, y - 16, 6, 28, 0, '#fff8'); box(g, x + 5, y - 2, 9, 8, 1, '#fff'); }
    else if (kind === THING.panel) { const done = c > 0; disc(g, x, y, r, done ? '#5fe08f33' : '#ff3a2033'); if (!done) { disc(g, x, y, r * k / 100, '#ffffff66'); ring(g, x, y, r, '#fff', 3, [14, 10], -now / 40); } box(g, x - 33, y - 24, 66, 42, 4, done ? '#a8f0c0' : '#fff'); for (let i = 0; i < 13; i++) box(g, x - 27 + i * 4.3, y - 18, i % 3 ? 1.6 : 3, 30, 0, '#14181b'); if (!done) box(g, x - 36, y - 4 + Math.sin(now / 160) * 13, 72, 3, 1, '#ff2030'); }
    else if (kind === THING.beam) { const h = k / 100, q = g.createRadialGradient(x, y, 20, x, y, r); q.addColorStop(0, '#fff3a0cc'); q.addColorStop(1, '#fff3a033'); g.fillStyle = q; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a - h, a + h); g.fill(); }
    else if (kind === THING.post) { disc(g, x, y, r, '#ffd21f55'); ring(g, x, y, r, '#fff', 4, [16, 9], -now / 30); box(g, x - 3, y - 8, 6, 26, 1, '#59646e'); box(g, x - 16, y - 40, 32, 36, 5, '#20262b'); box(g, x - 12, y - 36, 24, 14, 2, '#7fe06a'); box(g, x - 10, y - 17, 20, 7, 1, '#ffd21f'); }
    else if (kind === THING.heater) { const lit = k >= 100; if (c) { if (!lit) { disc(g, x, y, r, '#8fc6e8aa'); disc(g, x, y, 165 * k / 100, '#ff9a5088'); ring(g, x, y, 165, '#fff', 3, [12, 9], -now / 40); } continue; } if (lit) { disc(g, x, y, r, '#ff7a3033'); ring(g, x, y, r, '#ffb070aa'); } else { disc(g, x, y, 82, '#7fb4d844'); disc(g, x, y, 82 * k / 100, '#ff9a5088'); ring(g, x, y, 82, '#fff', 3, [12, 9], -now / 40); } box(g, x - 30, y - 24, 60, 38, 6, '#f1f4f6'); box(g, x - 25, y - 19, 50, 26, 3, lit ? '#3a1410' : '#2a3036'); for (const v of [-14, -7, 0]) box(g, x - 22, y + v, 44, 3, 1, lit ? '#ff5a28' : '#7a6a66'); box(g, x - 24, y + 14, 8, 6, 1, '#59646e'); box(g, x + 16, y + 14, 8, 6, 1, '#59646e'); }
    else if (kind === THING.pull || kind === THING.gust) { const out = kind === THING.gust, on = k > 0, tint = out ? '#dff6ff' : on ? '#ff7a60' : '#ffc070'; ring(g, x, y, r, tint, 4, [22, 14], now / (out ? -20 : 30)); for (let j = 0; j < 40; j++) { const u = (now / (out ? 650 : on ? 900 : 2200) + j * 0.618) % 1, f = out ? u : 1 - u, q = j * 2.4; g.strokeStyle = tint; g.globalAlpha = 0.7 * (1 - Math.abs(f - 0.5)); g.lineWidth = 3; g.beginPath(); g.moveTo(x + Math.cos(q) * r * f, y + Math.sin(q) * r * f); g.lineTo(x + Math.cos(q) * r * (f + 0.07), y + Math.sin(q) * r * (f + 0.07)); g.stroke(); } g.globalAlpha = 1; }
    else if (kind === THING.chest) { box(g, x - 38, y - 18, 76, 40, 6, '#f4f8fb'); box(g, x - 32, y - 14, 64, 12, 3, '#7fd0f0'); box(g, x - 38, y + 4, 76, 6, 0, '#4d8fc0'); for (let j = 0; j < 3; j++) fish2d(g, x + Math.sin(now / 180 + j * 2) * 34, y - 30 - Math.abs(Math.sin(now / 160 + j)) * 26, now / 200 + j, 13); }
    else if (kind === THING.ice) { disc(g, x, y, r * k / 100, '#c9f0ff99'); disc(g, x - r * 0.2, y - r * 0.2, r * 0.5 * k / 100, '#ffffff66'); ring(g, x, y, r * k / 100, '#ffffffcc'); }
  }
}
function fish2d(g, x, y, a, s) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#7fc3e0'; g.beginPath(); g.ellipse(0, 0, s, s * 0.45, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-s * 0.8, 0); g.lineTo(-s * 1.4, -s * 0.45); g.lineTo(-s * 1.4, s * 0.45); g.fill(); g.fillStyle = '#e4f7ff'; g.beginPath(); g.ellipse(0, s * 0.16, s * 0.8, s * 0.22, 0, 0, 7); g.fill(); disc(g, s * 0.6, -s * 0.1, s * 0.13, '#14181b'); g.restore(); }
// Projectiles 8 à 13 : carton, badge, palette, poisson, éclat de glace, étiquette « PÉRIMÉ ».
export function shotDuel2d(g, x, y, a, kind, now) {
  if (kind === 21) return ticket2d(g, x, y, now); if (kind >= 27) return tripShot2d(g, x, y, kind, now); if (kind > 21) return officeShot2d(g, x, y, kind, now); if (kind > 14) return serverShot2d(g, x, y, a, kind, now);
  if (kind === 11) return fish2d(g, x, y, a, 17); g.save(); g.translate(x, y);
  if (kind === 8) { g.rotate(now / 160); box(g, -10, -8, 20, 16, 2, '#b98549'); box(g, -2, -8, 4, 16, 0, '#e8cf9c'); }
  else if (kind === 9) { box(g, -8, -11, 16, 22, 3, '#fff'); box(g, -8, -11, 16, 6, 3, '#d8302a'); disc(g, 0, 0, 4, '#8fae78'); }
  else if (kind === 10) { g.rotate(now / 160); for (let i = 0; i < 4; i++) box(g, -15, -13 + i * 7, 30, 5, 1, i % 2 ? '#b98a52' : '#c69a62'); }
  else if (kind === 12) { g.rotate(a); g.fillStyle = '#dff8ff'; g.strokeStyle = '#5cb4ea'; g.lineWidth = 2; g.beginPath(); g.moveTo(16, 0); g.lineTo(-7, -7); g.lineTo(-12, 0); g.lineTo(-7, 7); g.closePath(); g.fill(); g.stroke(); }
  else expired2d(g, 0, 0, 0.62);
  g.restore();
}
export function expired2d(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); box(g, -39, -15, 78, 30, 3, '#fff'); g.strokeStyle = '#d8302a'; g.lineWidth = 3; g.strokeRect(-36, -12, 72, 24); g.font = `800 17px ${FONT}`; g.textAlign = 'center'; g.fillStyle = '#d8302a'; g.fillText('PÉRIMÉ', 0, 6); g.restore(); }

// Au-dessus de chaque joueur. to : point du jeu et hauteur vers l'écran ; q : taille du texte ; arrow : flèche si l'endroit est hors champ.
export function duties({ g, ft, players, me, to, q, arrow, now, flat }) {
  const duty = ft?.[8]; if (!duty) return; const [kind, rows] = duty; g.save(); g.textAlign = 'center'; g.lineJoin = 'round';
  const text = (t, x, y, size, c) => { g.font = `800 ${Math.round(size * q)}px ${FONT}`; g.lineWidth = 5 * q; g.strokeStyle = '#161b2c'; g.fillStyle = c; g.strokeText(t, x, y); g.fillText(t, x, y); };
  for (const { id, x, y } of players) {
    const row = rows.find(o => o[0] === id); if (!row) continue; const [u, v] = to(x, y, 3.3);
    if (kind === DUTY.order) { const want = row.slice(1); if (!want.length) text('Fait !', u, v, 16, '#6ff0a0'); else { const w = 26 * q, W = want.length * w + 8 * q; box(g, u - W / 2, v - 28 * q, W, 30 * q, 6 * q, '#161b2c'); box(g, u - W / 2 + 2, v - 28 * q + 2, W - 4, 30 * q - 4, 5 * q, '#fff'); want.forEach((c, i) => { const a = u - W / 2 + 4 * q + i * w; box(g, a + 2 * q, v - 23 * q, 21 * q, 19 * q, 3 * q, PARCELS[c]); box(g, a + 10 * q, v - 23 * q, 4 * q, 19 * q, 0, '#ffffff99'); }); } }
    if (kind === DUTY.honey) { if (flat) { ring(g, x, y, 42, '#ffc52e', 5); honeypot2d(g, u, v - 12, 17); } text(id === me ? 'Tu portes le miel !' : 'Porte le miel', u, v - (flat ? 38 : 12) * q, id === me ? 21 : 15, now % 400 < 200 ? '#ffc52e' : '#fff'); }
    if (kind === DUTY.badge) text('Votre badge !', u, v, id === me ? 21 : 15, now % 400 < 200 ? '#ffe14d' : '#fff');
    if (kind === DUTY.label) { if (flat) { expired2d(g, u, v - 6, 0.8); ring(g, x, y, 135, '#ff3a2088', 3); } text((row[1] / 10).toFixed(1).replace('.', ',') + ' s', u, v - (flat ? 26 : 4) * q, id === me ? 21 : 15, row[1] < 25 ? '#ff7a60' : '#fff'); }
    if (kind === DUTY.frost) { const w = 54 * q, f = row[1] / 100; if (f < 0.04) continue; box(g, u - w / 2 - 2, v - 2, w + 4, 9 * q + 4, 5, '#161b2cd9'); box(g, u - w / 2, v, Math.max(4, w * f), 9 * q, 4, f > 0.75 ? now % 300 < 150 ? '#ffffff' : '#5cc8ff' : '#5cc8ff'); if (id === me && f > 0.5) text('Va te réchauffer !', u, v - 8 * q, 16, '#bfeaff'); }
  }
  g.restore(); const at = players.find(p => p.id === me), goal = at && errand(ft[7], duty, me, at);
  if (goal) arrow(goal.x, goal.y, kind === DUTY.order ? PARCELS[goal.c] : kind === DUTY.badge ? '#ffd21f' : '#ff9a50');
}
