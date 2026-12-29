// Affichage 2D des boss de la tournée de livraison : ce qu'ils lancent, posent ou accrochent.
import { THING } from '../src/fight-kit.js';
import { BED, TRUCK } from '../src/maps.js';
import { DECK, laneX } from '../src/road.js';
import { CONVOY, SPIKES } from '../src/fights-livraison.js';

const FONT = '"Segoe UI",system-ui,sans-serif', mid = BED.x + BED.w / 2, half = BED.w / 2, bottom = BED.y + BED.h, K = '#1c222b';
const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.fill(); };
const ring = (g, x, y, r, c, w = 3, dash, off = 0) => { g.save(); g.strokeStyle = c; g.lineWidth = w; if (dash) { g.setLineDash(dash); g.lineDashOffset = off; } g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.stroke(); g.restore(); };
const box = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const word = (g, t, x, y, size, c) => { g.save(); g.font = `800 ${size}px ${FONT}`; g.textAlign = 'center'; g.fillStyle = c; g.fillText(t, x, y); g.restore(); };
const arrow = (g, x, y, way, c) => { g.save(); g.translate(x, y); g.scale(way, 1); g.strokeStyle = c; g.lineWidth = 11; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-12, -24); g.lineTo(12, 0); g.lineTo(-12, 24); g.stroke(); g.restore(); };
const coin = (g, x, y, r, now, t) => { g.save(); g.translate(x, y); g.scale(Math.max(0.15, Math.abs(Math.cos(now / 380 + x))), 1); disc(g, 0, 0, r, '#c78a12'); disc(g, 0, -2, r * 0.9, '#ffd23f'); word(g, t, 0, r * 0.4, r * 1.2, '#a06c08'); g.restore(); };
const carton = (g, w) => { box(g, -w / 2, -w / 2, w, w * 0.86, 3, '#b98549'); box(g, -w * 0.09, -w / 2, w * 0.18, w * 0.86, 0, '#e8cf9c'); box(g, w * 0.14, -w * 0.05, w * 0.26, w * 0.26, 1, '#d8302a'); };

// Renvoie true si l'objet est l'un des leurs.
export function trip2d(g, [, kind, x, y, r, a, k, c], now) {
  if (kind < THING.trap || kind > THING.trailer) return false; const blink = 0.5 + 0.5 * Math.sin(now / 80); g.save();
  if (kind === THING.trap) {
    const up = c ? Math.sin(a * Math.PI) * 90 : a > 0 ? 110 * a * (2 - a) : 0; if (!c) { const hot = now % Math.max(120, k * 6) < Math.max(60, k * 3); disc(g, x, y, r, hot ? '#ff5a3055' : '#ff5a3022'); ring(g, x, y, r, '#ff5a30'); disc(g, x, y, 40, '#3fe08a77'); ring(g, x, y, 44, '#eafff2', 4, [14, 9], -now / 30); ring(g, x, y, 44 + (r - 44) * k / 100, '#fff', 3); }
    g.translate(x, y - up - 8); if (c || a > 0) g.rotate(now / 130); carton(g, 34); disc(g, 4, -24, now % 200 < 100 ? 6 : 4, '#ffb03a');
  } else if (kind === THING.coin) { disc(g, x, y, r, '#ffd23f44'); ring(g, x, y, r + 4 * blink, '#fff6c0'); coin(g, x, y - 6, 17, now, '2'); }
  else if (kind === THING.spikes) {
    const s = c ? 1 : -1, y0 = -500 + (TRUCK.y - 30 + 500) * (k / 100) ** 0.8, sx = s > 0 ? mid : BED.x, gx = s > 0 ? BED.x : mid, lean = Math.max(0, Math.min(1, -a * s)); g.globalAlpha = 0.24 + 0.16 * blink; box(g, sx, BED.y, half, BED.h, 0, '#ff2a20'); g.globalAlpha = 0.3; box(g, gx, BED.y, half, BED.h, 0, '#1fd07a'); g.globalAlpha = 1;
    for (let i = 0; i < 4; i++) { const f = (now / 650 + i / 4) % 1; g.globalAlpha = Math.sin(f * Math.PI); arrow(g, sx + half / 2 - s * (f - 0.25) * half, BED.y + 90 + i * 150, -s, '#d9ffe8'); } g.globalAlpha = 1;
    box(g, s > 0 ? mid - half * 0.94 : mid + half * 0.06, bottom - 24, half * 0.88, 14, 7, '#161b2ccc'); const w = half * 0.88 * Math.max(0.03, lean); box(g, s > 0 ? mid - half * 0.06 - w : mid + half * 0.06, bottom - 24, w, 14, 7, lean > SPIKES.lean ? '#7dffb4' : '#ffd23f');
    g.translate(sx + half / 2, y0); box(g, -half * 0.52, -9, half * 1.04, 18, 4, '#39424e'); for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#dfe6ee' : '#ff5340'; g.beginPath(); g.moveTo(-half * 0.49 + i * half * 0.07, 6); g.lineTo(-half * 0.455 + i * half * 0.07, -26); g.lineTo(-half * 0.42 + i * half * 0.07, 6); g.fill(); }
  } else if (kind === THING.cable) {
    const y0 = bottom - 12, at = bottom - 34; disc(g, mid, at, r, '#3f9cff33'); ring(g, mid, at, r, '#dcefff', 4, [16, 10], -now / 30); g.lineCap = 'round'; for (const [w, tint] of [[4 + 9 * k / 100, '#20262e'], [2 + 6 * k / 100, k < 35 ? '#ff7a50' : '#dfe6ee']]) { g.strokeStyle = tint; g.lineWidth = w; g.beginPath(); g.moveTo(mid, y0); g.quadraticCurveTo((mid + x) / 2 + Math.sin(now / 40) * 3, (y0 + y) / 2 + 16, x, y - 80); g.stroke(); } disc(g, mid, y0, 12, '#ffc02e'); disc(g, mid, y0, 5, K);
  } else if (kind === THING.booth) { g.translate(laneX(c), y + 26); if (k > 0) { if (k < 45) g.rotate(Math.sin(now / 30) * 0.03); box(g, -36, -78, 72, 96, 7, '#efe9da'); box(g, -40, -86, 80, 14, 5, '#8a63d2'); box(g, -27, -64, 54, 38, 4, '#26394a'); disc(g, 0, -42, 12, '#93b86b'); disc(g, -5, -45, 3, '#ffe95c'); disc(g, 5, -45, 3, '#ffe95c'); box(g, -32, -4, 64, 8, 4, K); box(g, -31, -3, 62 * k / 100, 6, 3, '#ff7a5a'); } else { box(g, -36, -8, 72, 26, 5, '#cfc8b8'); g.rotate(0.3); box(g, -20, -22, 44, 14, 3, '#8a63d2'); } }
  else {
    const s = c >= 10 ? 1 : -1, mode = c % 10, near = mid + s * (half + r), x0 = s > 0 ? near : near - DECK.w - 100, w = DECK.w + 100; box(g, x0, 480, w, 640, 4, '#7c2a22'); g.fillStyle = '#54180f'; for (let i = 0; i < 12; i++) g.fillRect(x0, 500 + i * 52, w, 4); box(g, x0, 1096, w, 24, 3, '#ffd23f'); for (let i = 0; i < 7; i++) box(g, x0 + 8 + i * 38, 1098, 18, 20, 2, K); box(g, x0 - 4, 300, w + 8, 176, 16, '#d0382c'); box(g, x0 + 14, 412, w - 28, 50, 8, '#26394a'); box(g, x0 + 20, 322, w - 40, 32, 5, '#ffd23f'); word(g, 'CONVOI EXCEPTIONNEL', x0 + w / 2, 344, 17, K);
    if (mode === 1) { g.globalAlpha = 0.25 + 0.4 * blink; box(g, s > 0 ? mid + half - CONVOY.band : BED.x, BED.y, CONVOY.band, BED.h, 0, '#ff2a20'); g.globalAlpha = 1; for (let i = 0; i < 4; i++) { const f = (now / 420 + i / 4) % 1; g.globalAlpha = Math.sin(f * Math.PI); arrow(g, mid + s * (half - f * CONVOY.band), BED.y + 90 + i * 150, -s, '#ffe0d8'); } }
    if (mode === 2 || mode === 3) { const way = mode === 2 ? s : -s; g.globalAlpha = 0.35 + 0.2 * blink; box(g, s > 0 ? near : near - DECK.w, DECK.y, DECK.w, DECK.h, 0, mode === 2 ? '#1fd07a' : '#ff2a20'); for (let i = 0; i < 3; i++) { const f = (now / 600 + i / 3) % 1; g.globalAlpha = Math.sin(f * Math.PI); arrow(g, mid + s * half + way * (f - 0.4) * 150, DECK.y + DECK.h / 2, way, '#fff'); } }
  }
  g.restore(); return true;
}
// Projectiles 27 à 31 : colis, menottes, boulon, pièce, pneu.
export function tripShot2d(g, x, y, kind, now) {
  if (kind === 30) return coin(g, x, y, 12, now, '2'); g.save(); g.translate(x, y); g.rotate(now / 160);
  if (kind === 27) carton(g, 21); else if (kind === 28) { ring(g, -9, 0, 8, '#dfe6ee', 4); ring(g, 9, 0, 8, '#dfe6ee', 4); }
  else if (kind === 29) { for (let i = 0; i < 6; i++) { g.rotate(1.047); box(g, -3, -14, 6, 7, 1, '#d99c18'); } disc(g, 0, 0, 10, '#ffc02e'); disc(g, 0, 0, 4, K); }
  else { disc(g, 0, 0, 13, '#22262d'); disc(g, 0, 0, 6, '#c3ccd6'); box(g, -1, -6, 2, 12, 0, K); }
  g.restore();
}
