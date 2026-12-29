// Les cinq combats de la tour dans l'affichage 2D : badges, purée, plateaux, piles, boutons, cabines, caisses, leviers et projectiles.
import { THING } from '../src/fight-kit.js';
import { SIDE, BASE, LEVELS_UP, STACK, levelY } from '../src/tour.js';
import { PASSES, PUREE } from '../src/fights-tour.js';

const FONT = '"Segoe UI",system-ui,sans-serif', GO = '#4bf08a', RED = '#ff2a20', GOLD = '#e3b341', TOP = levelY(LEVELS_UP) - 150;
const box = (g, x, y, w, h, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.fill(); };
const ring = (g, x, y, r, c, w = 4) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.stroke(); };
const text = (g, t, x, y, size, c) => { g.font = `800 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(t, x, y); g.textBaseline = 'alphabetic'; };
const arrow = (g, x, y, s, c, turn = 0) => { g.save(); g.translate(x, y); g.rotate(turn); g.strokeStyle = c; g.lineWidth = s * 0.45; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(-s, -s * 0.5); g.lineTo(0, s * 0.5); g.lineTo(s, -s * 0.5); g.stroke(); g.restore(); }; // 0 : vers le bas
const zone = (g, x, y, w, h, now, a = 0.28) => { g.globalAlpha = a + 0.12 * Math.sin(now / 80); box(g, x - w / 2, y, w, h, RED); g.globalAlpha = 1; };
const goal = (g, x, y, r, k, now) => { const beat = Math.sin(now / 160); disc(g, x, y, r, '#4bf08a2c'); if (k > 0) disc(g, x, y, r * k / 100, '#4bf08a99'); ring(g, x, y, r + beat * 3, GO, 6); arrow(g, x, y - r - 24 - beat * 6, 20, GO); };
const badge = (g, x, y, c, s) => { const [letter, tint] = PASSES[c]; box(g, x - 16 * s, y - 21 * s, 32 * s, 42 * s, '#fff', 4 * s); box(g, x - 16 * s, y - 21 * s, 32 * s, 11 * s, tint, 3 * s); text(g, letter, x, y + 6 * s, 24 * s, tint); };
const cabin = (g, x, foot, door) => { box(g, x - 64, foot - 168, 128, 170, '#9c2434', 5); box(g, x - 56, foot - 156, 112, 150, '#5a3a34'); for (const s of [-54, 49]) box(g, x + s, foot - 156, 5, 150, GOLD); box(g, x - 64, foot - 6, 128, 8, '#4b5563'); if (door) box(g, x - 2, foot - 156, 4, 150, '#3a2522'); };

export function officeThing2d(g, [id, kind, x, y, r, a, k, c], now) {
  if (kind < THING.pass || kind > THING.hook) return false;
  if (kind === THING.pass) { const bob = Math.sin(now / 280 + id) * 3; badge(g, x, y + bob, c, k ? 1.15 : 0.85); if (k) goal(g, x, y, r, 0, now); }
  else if (kind === THING.wanted) { const X = x + (x < 1200 ? 96 : -96), Y = y - 62; disc(g, X, Y, 38, '#141a2cdd'); ring(g, X, Y, 38, PASSES[c][1], 5); badge(g, X, Y, c, 1.05); const f = now / 1200 % 1; g.globalAlpha = 0.7 * (1 - f); ring(g, x, y - 20, 60 + f * 26, '#ff7aa8', 3); g.globalAlpha = 1; }
  else if (kind === THING.puree) {
    const w = SIDE.r - SIDE.l, deep = PUREE.high + 6;
    if (c) { zone(g, 1200, BASE - deep - 12, w, deep + 14, now, 0.4); for (let u = SIDE.l + 70; u < SIDE.r - 40; u += 160) arrow(g, u, BASE - 66 - (now / 8) % 26, 18, GO, Math.PI); }
    else if (k > 0) { const h = deep * k / 100; box(g, SIDE.l, BASE - h, w, h, '#eebf3f'); for (let i = 0; i < 45; i++) disc(g, SIDE.l + 14 + i * 35.5, BASE - h + 4 + Math.sin(now / 260 + i * 0.9) * 3, 17, i % 3 ? '#f2cf5a' : '#f8df86'); for (let i = 0; i < 9; i++) { const f = (now / 900 + i * 0.37) % 1; disc(g, SIDE.l + 60 + (i * 613 + Math.floor(now / 900 + i * 0.37) * 271) % (w - 120), BASE - h - f * 60, 12 * (1 - f), '#fffaf0aa'); } }
  } else if (kind === THING.tray) { g.save(); g.translate(x, y); g.rotate(Math.sin(now / 90) * 0.12); box(g, -26, -4, 52, 9, '#c0523a', 3); box(g, -20, -12, 20, 9, '#fff', 3); disc(g, -10, -12, 7, '#f2cf5a'); box(g, 6, -15, 10, 12, '#bfe4f2', 2); g.restore(); if (!c) { ring(g, x, y, r * 0.8, '#ffb347', 4); arrow(g, x + Math.cos(a) * 52, y, 12, '#ffb347', a > 1 ? Math.PI / 2 : -Math.PI / 2); } else ring(g, x, y, r * 0.6, GO, 4); }
  else if (kind === THING.pile) {
    const h = STACK.tall * STACK.h;
    if (!c) { zone(g, x, y - h, r * 2, h, now, 0.14 + k / 700); ring(g, x, y - 40, 30, RED, 6); for (const j of [0, 1]) arrow(g, x, y - 150 + (now / 7 + j * 46) % 92, 20, '#ffd0c8'); }
    const f = Math.max(0, (k / 100 - 0.72) / 0.28); if (!c && !f) return true;
    const base = y - (c ? 0 : (1 - f * f) * 520), u = x + (c === 2 ? Math.sin(now / 24) * 2 : 0);
    for (let j = 0; j < STACK.tall; j++) { const w = 132 - (j + 1) * 8, v = base - (j + 1) * STACK.h; for (let i = 0; i < 6; i++) box(g, u - w / 2 + i % 3, v + i * 12.5, w - i % 3 * 2, 11.5, i % 2 ? '#e9e1cb' : '#fffdf5', 2); box(g, u + w * 0.2, v, 10, STACK.h, j % 2 ? '#d8302a' : '#2f7fd0'); }
    text(g, 'REFUSÉ', u - 10, base - 112, 19, '#d8302a'); if (c === 2) zone(g, x, y - h, r * 2, h, now, 0.2);
  } else if (kind === THING.button) { goal(g, x, y, r, k, now); box(g, x - 3, y - 4, 6, 42, '#59636e'); box(g, x - 20, y - 28, 40, 34, '#ffd23a', 4); disc(g, x, y - 11, 12, '#1c222b'); disc(g, x, y - 11, 9, '#e8261c'); }
  else if (kind === THING.cab) {
    if (c) { const foot = y; box(g, x - 1.5, TOP - 80, 3, Math.max(0, foot - TOP - 88), '#c9d1da'); cabin(g, x + (k ? Math.sin(now / 40) * 1.5 : 0), foot + 6); if (k) for (let j = 0; j < 8; j++) { const f = (now / 420 + j / 8) % 1, s = j % 2 ? 1 : -1; g.strokeStyle = '#ffcf5a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + s * 64, foot - 20 - j * 18); g.lineTo(x + s * (64 + f * 34), foot - 28 - j * 18 + f * 36); g.stroke(); } }
    else if (k <= 0) { zone(g, x, TOP, r * 2, BASE - TOP, now); for (const s of [-1, 1]) box(g, x + s * r - 2, TOP, 4, BASE - TOP, '#ffd0c8'); for (let j = 0; j < 6; j++) arrow(g, x, TOP + (now / 4 + j * 150) % 860, 26, '#ffd0c8dd'); }
    else { const f = k / 100; cabin(g, x, TOP + (BASE - TOP) * f * f, true); }
  } else if (kind === THING.crate) {
    if (k < 0) return true; const f = Math.min(1, k / 100) ** 2, Y = y + (BASE - 34 - y) * f;
    if (k > 102) { const t = (k / 100 - 1) / 0.6; for (let j = 0; j < 9; j++) { g.save(); g.translate(x + (j - 4) * (16 + t * 34), BASE - 16 - (j % 3) * t * 50 + t * t * 30); g.rotate(t * 7 + j); g.globalAlpha = Math.max(0, 1 - t * 0.8); box(g, -13, -4, 26, 8, '#b98549', 1); g.restore(); } return true; }
    if (!k) { box(g, x - 2, Y - 190, 4, 150, '#cfd8e2'); box(g, x - 190, Y - 190, 194, 7, '#ffc53a'); } g.strokeStyle = '#cfd8e2'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 40, Y - 34); g.lineTo(x, Y - 66); g.lineTo(x + 40, Y - 34); g.stroke();
    box(g, x - 52, Y - 36, 104, 72, '#b98549', 3); for (const s of [-52, 43]) box(g, x + s, Y - 36, 9, 72, '#8a5c30'); for (const s of [-36, 27]) box(g, x - 52, Y + s, 104, 9, '#8a5c30'); text(g, 'FRAGILE', x, Y, 17, '#d8302a');
  } else { if (c) goal(g, x, y, r, k, now); else { g.globalAlpha = 0.5; ring(g, x, y, r * 0.8, '#cfd8e6', 3); g.globalAlpha = 1; } box(g, x - 20, y + 20, 40, 18, '#39424f', 3); box(g, x - 20, y + 20, 40, 4, '#ffc53a'); g.strokeStyle = '#cfd8e2'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 4, y + 22); g.lineTo(x + 20, y - 22); g.stroke(); disc(g, x + 20, y - 24, 9, '#ff5240'); }
  return true;
}
// Pales de l'hélicoptère, et trombe de papiers sous le fauteuil de la Comptable.
export function officeBoss2d(g, n, x, y, r, now, dazed) {
  if (n === 31) { const w = r * 2.5 * Math.abs(Math.cos(now / (dazed ? 420 : 40))), v = y - r * 2.55; box(g, x - w, v, w * 2, 6, '#20262f', 3); for (const s of [-1, 1]) box(g, x + s * w - (s > 0 ? 12 : 0), v, 12, 6, '#ff5240', 2); if (dazed) for (let j = 0; j < 7; j++) { const f = (now / 900 + j / 7) % 1; disc(g, x + Math.sin(j * 5) * 40, y - r - f * 100, 18 * (1 - f), '#4b525caa'); } }
  if (n === 29) for (let j = 0; j < 12; j++) { const q = now / 260 + j * 0.9; g.save(); g.translate(x + Math.cos(q) * (14 + j % 5 * 9) * 1.5, y + r + 10 + j % 5 * 10); g.rotate(q); box(g, -7, -9, 14, 18, '#fffdf5', 1); box(g, -5, -4, 10, 2, '#9aa7b5'); g.restore(); }
}
export function officeShot2d(g, x, y, kind, now) {
  g.save(); g.translate(x, y); g.rotate(kind === 25 ? now / 160 : Math.sin(now / 150) * 0.35);
  if (kind === 22) { box(g, -9, -12, 18, 24, '#fff', 3); box(g, -9, -12, 18, 7, '#d83c74', 3); box(g, -5, 0, 10, 2.5, '#1c222b'); box(g, -3, 5, 6, 2.5, '#8d99a9'); }
  else if (kind === 23) for (const [u, v, q] of [[0, 0, 11], [8, -3, 6], [-8, -4, 6], [1, 8, 6]]) disc(g, u, v, q, q > 9 ? '#f2cf5a' : '#f8df86');
  else if (kind === 24) { box(g, -11, -14, 22, 28, '#fffdf5', 1); box(g, -8, -9, 16, 2.5, '#8d99a9'); box(g, -8, -4, 16, 2.5, '#8d99a9'); box(g, -8, 4, 16, 5, '#d8302a'); }
  else if (kind === 25) { for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * 1.047); box(g, 8, -3, 6, 6, '#9aa6b3', 1); g.restore(); } ring(g, 0, 0, 8, '#cfd8e2', 6); }
  else { box(g, -14, -8, 28, 16, '#4fa06a', 2); box(g, -4, -8, 8, 16, '#f3e8c0'); }
  g.restore();
}
export function officeFx2d(g, f, life) {
  const [kind, x, y] = f, t = Math.max(0, 1 - life / 0.9), A = g.globalAlpha; if (life > 0.9) return; g.globalAlpha = Math.max(0, 1 - t);
  const burst = (n, colors, r) => { for (let j = 0; j < n; j++) { const q = j * 2.4, d = 20 + t * (40 + j % 4 * 22); disc(g, x + Math.cos(q) * d, y - 6 + Math.sin(q) * d, r * (1 - t), colors[j % colors.length]); } };
  if (kind === 'uh') for (let j = 0; j < 14; j++) disc(g, x + (j - 6.5) * (12 + t * 14), y + 30 - t * (j % 3) * 20, 18 * (1 - t), '#d9d2c4');
  else if (kind === 'uc') for (let j = 0; j < 20; j++) { g.save(); g.translate(x + Math.sin(j * 5) * (30 + t * 110), y - 60 + (j % 7) * 16 + t * t * 120); g.rotate(t * 6 + j); box(g, -8, -11, 16, 22, '#fffdf5', 1); g.restore(); }
  else if (kind === 'uo' || kind === 'ur' || kind === 'ug') { ring(g, x, y, 30 + t * 80, GO, 6); burst(8, [GO, '#ffffff'], 10); }
  else if (kind === 'un') burst(8, ['#ff5240'], 12); else if (kind === 'uk' || kind === 'ux' || kind === 'us') { burst(kind === 'uk' ? 12 : 20, ['#ffd54f', '#ff7a30', '#ffffff'], kind === 'ux' ? 28 : 16); ring(g, x, y, 30 + t * 130, '#ffd54f', 5); }
  g.globalAlpha = A;
}
