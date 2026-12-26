// Chambre froide : les repères affichés par-dessus le jeu (2D et 3D), et tout son dessin en 2D.
import { WORLD, TEMP, BARCODE, DEADZONE, TERMINAL, FIVES, clamp } from '../src/shared.js';
import { MAPS, COLD, PRINTER, PORTALS, PROBES, STATIONS } from '../src/maps.js';
import { BATTERY, BONUS, CHAIN, HEATER, STATE, STICKER } from '../src/cold.js';
import { lee } from '../src/yeti.js';

const box = (c, x, y, w, h, r, fill) => { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const disc = (c, x, y, r, fill) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const ring = (c, x, y, r, w, color, dash, off = 0) => { c.save(); c.strokeStyle = color; c.lineWidth = w; if (dash) { c.setLineDash(dash); c.lineDashOffset = off; } c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.restore(); };
const FONT = '"Segoe UI",system-ui,sans-serif', noise = i => { const h = Math.sin(i * 127.1) * 43758.5; return h - Math.floor(h); };
const BLOCKS = MAPS[COLD].obstacles.filter(f => f.kind === 'ice');

// --- Sol et meubles, peints une seule fois -----------------------------------
export function frostGround(c) {
  c.fillStyle = '#a9cbdf'; c.fillRect(0, 0, WORLD.w, WORLD.h);
  for (let i = 0; i < 260; i++) { const x = noise(i) * WORLD.w, y = noise(i + 900) * WORLD.h, r = 40 + noise(i + 300) * 130, s = c.createRadialGradient(x, y, 0, x, y, r), k = i % 3 ? '255,255,255' : '96,158,196'; s.addColorStop(0, `rgba(${k},.3)`); s.addColorStop(1, `rgba(${k},0)`); c.fillStyle = s; c.fillRect(x - r, y - r, r * 2, r * 2); }
  // Allées peintes sous la glace.
  c.strokeStyle = '#2f86c466'; c.lineWidth = 8; for (const x of [270, 1690]) for (const y of [270, 930]) c.strokeRect(x, y, 440, 400); for (const x of [850, 1410]) for (const y of [200, 1020]) c.strokeRect(x, y, 140, 380);
  for (const { x, y } of PORTALS) { c.fillStyle = '#33a8e84d'; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(x + i * 34 - 10, y - 30); c.lineTo(x + i * 34 + 10, y); c.lineTo(x + i * 34 - 10, y + 30); c.lineTo(x + i * 34 - 2, y); c.fill(); } }
  // Plaques de glace brillantes, fissures et reflets.
  for (let i = 0; i < 46; i++) { c.save(); c.translate(noise(i + 40) * WORLD.w, noise(i + 77) * WORLD.h); c.rotate(noise(i) * 3); c.fillStyle = '#e4f7ff70'; c.beginPath(); c.ellipse(0, 0, 60 + noise(i + 5) * 70, 26 + noise(i + 6) * 30, 0, 0, 7); c.fill(); c.strokeStyle = '#ffffffb0'; c.lineWidth = 3; for (const u of [-18, 0]) { c.beginPath(); c.moveTo(u - 14, 9); c.lineTo(u + 12, -11); c.stroke(); } c.restore(); }
  c.lineCap = 'round';
  for (let i = 0; i < 70; i++) { let x = noise(i + 500) * WORLD.w, y = noise(i + 600) * WORLD.h, a = noise(i + 700) * 6.28; c.strokeStyle = i % 2 ? '#ffffffa0' : '#6fa9c980'; c.lineWidth = 1.5 + noise(i) * 1.5; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 5; j++) { a += (noise(i * 9 + j) - 0.5) * 1.5; x += Math.cos(a) * 26; y += Math.sin(a) * 26; c.lineTo(x, y); } c.stroke(); }
  c.lineCap = 'butt';
  // Sol sec et tiède autour de l'imprimante.
  const { x, y } = PRINTER, s = c.createRadialGradient(x, y, 60, x, y, HEATER.r + 14); s.addColorStop(0, '#a08c7c'); s.addColorStop(0.82, '#a99a8e'); s.addColorStop(1, '#a99a8e00'); c.fillStyle = s; c.beginPath(); c.arc(x, y, HEATER.r + 14, 0, 7); c.fill();
  for (const q of STATIONS) { box(c, q.x - 62, q.y - 58, 124, 116, 18, '#2fbf7133'); c.strokeStyle = '#17834a88'; c.lineWidth = 5; c.strokeRect(q.x - 54, q.y - 50, 108, 100); }
  for (const q of PROBES) ring(c, q.x, q.y, 34, 5, '#2f86c488');
}
export function frostFurniture(c, { kind, x, y, w, h }) {
  const cx = x + w / 2, cy = y + h / 2;
  if (kind === 'frozen') {
    c.save(); if (h > w) { c.translate(x + w, y); c.rotate(Math.PI / 2); [x, y, w, h] = [0, 0, h, w]; } // rack vu dans l'autre sens
    box(c, x, y, w, h, 2, '#6f93ad'); box(c, x + 4, y + 4, w - 8, h - 18, 1, '#a9c6d8');
    for (let i = 0, u = 10; u < w - 40; i++) { const cw = 32 + i * 17 % 24, ch = 32 + i * 11 % 16; if (i % 7 !== 4) { box(c, x + u, y + h - 19 - ch, cw, ch, 2, ['#cfe6f4', '#3f8fc9', '#ffffff', '#c7a67c', '#8fd0ea'][i % 5]); box(c, x + u, y + h - 19 - ch, cw, 8, 2, '#fff'); box(c, x + u + 5, y + h - 31, 12, 8, 0, '#fff'); box(c, x + u + 5, y + h - 31, 12, 3, 0, '#1f6fd6'); } u += cw + 6; }
    box(c, x, y + h - 18, w, 11, 1, '#8fb9d6'); for (let u = 0; u <= w; u += w / 4) box(c, x + u - (u ? 9 : 0), y - 4, 9, h + 6, 1, '#4f7ba0');
    for (let u = 6, i = 0; u < w; u += 26, i++) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x + u, y + 3, 19, 7 + i % 3 * 3, 0, 0, 7); c.fill(); c.fillStyle = '#d6f4ff'; c.beginPath(); c.moveTo(x + u - 4, y + h - 7); c.lineTo(x + u + 4, y + h - 7); c.lineTo(x + u, y + h + 2 + i * 7 % 9); c.fill(); }
    c.restore();
  } else if (kind === 'thermal') {
    box(c, x, y, w, h, 10, '#39434d'); box(c, x + 6, y + 5, w - 12, 60, 8, '#e9eef2'); for (let i = 0; i < 8; i++) box(c, x + 18 + i * 18, y + 12, 12, 38, 2, i % 2 ? '#ff6a1a' : '#ffa53a');
    box(c, x + w - 42, y + 14, 30, 34, 3, '#14202b'); box(c, x + w - 38, y + 18, 22, 26, 1, '#ffcf5a'); box(c, x + w - 29, y + 21, 4, 12, 1, '#d8302a'); disc(c, x + w - 27, y + 39, 2.5, '#d8302a');
    box(c, x + 18, y + 70, w - 66, 13, 3, '#ffb03a'); box(c, x + 26, y + 80, w - 82, 40, 1, '#fff'); for (let i = 0, u = 34; u < w - 66; i++) { const k = [3, 6, 4, 8][i % 4]; box(c, x + u, y + 90, k, 20, 0, '#14181b'); u += k + 4; } for (const [i, k] of ['#4bf08a', '#ffd23f', '#ff4a3a'].entries()) disc(c, x + w - 18, y + 74 + i * 12, 4, k);
    for (const u of [0, w]) { disc(c, x + u, y + 36, 18, '#fbf8ee'); disc(c, x + u, y + 36, 7, '#b98a4a'); }
  } else if (kind === 'station') {
    box(c, x, y, w, h, 7, '#eef4f8'); box(c, x, y + h - 14, w, 14, 5, '#2b3a48'); for (const u of [4, 21, 38]) { box(c, x + u, y + 15, 14, 24, 3, '#20262b'); box(c, x + u + 2, y + 18, 10, 11, 1, '#58f09a'); }
    box(c, cx - 14, y - 22, 28, 32, 6, '#17834a'); c.fillStyle = '#eafff2'; c.beginPath(); c.moveTo(cx + 5, y - 19); c.lineTo(cx - 9, y - 4); c.lineTo(cx - 1, y - 4); c.lineTo(cx - 5, y + 8); c.lineTo(cx + 9, y - 8); c.lineTo(cx + 1, y - 8); c.fill();
  } else for (let i = 0; i < 9; i++) disc(c, cx + Math.cos(i * 0.7) * 32, cy + 6 + Math.sin(i * 0.7) * 27, 13, i % 2 ? '#fff' : '#dff0fa'); // le bloc de glace est animé
}

// --- Repères communs aux deux affichages --------------------------------------
// to(x, y, h) : point du jeu vers l'écran ; at(o) : juste sous la barre de vie du joueur o ; q : échelle du texte ; arrow : flèche si le point est hors champ.
export function coldMarks(g, { cd, players, me, to, at, q, arrow, now }) {
  const text = (t, x, y, size, color) => { g.font = `800 ${Math.round(size * q)}px ${FONT}`; g.textAlign = 'center'; g.lineWidth = 4 * q; g.strokeStyle = '#161b2c'; g.fillStyle = color; g.strokeText(t, x, y); g.fillText(t, x, y); };
  g.save(); g.lineJoin = 'round';
  if (cd[3]) for (const [x, y, k] of cd[3][2]) { const [u, v] = to(x, y, 2.3), done = k >= 100; text(done ? '✓' : k ? `${k} %` : 'Sonde à scanner', u, v, done ? 30 : 18, done ? '#6ff0a0' : '#ffb59a'); if (!done) arrow(x, y, '#ff5a3c'); }
  for (const { id, x, y, p } of players) {
    if (!p[4]) continue;
    const [u, v] = at({ x, y }), charge = p[15], w = 54 * q, h = 4 * q, low = charge < BATTERY.low * 100, c = low ? '#ff9a3c' : '#58c7ff';
    box(g, u - w / 2 - 2, v - 2, w + 4, h + 4, 3 * q, '#161b2cd9'); if (charge) box(g, u - w / 2, v, Math.max(h, w * charge / 100), h, 2 * q, c); else if (now % 600 < 350) box(g, u - w / 2, v, w, h, 2 * q, '#ff4a3a');
    g.fillStyle = low ? '#ff9a3c' : '#ffe14d'; g.strokeStyle = '#161b2c'; g.lineWidth = 2.5 * q; g.beginPath(); for (const [a, b] of [[3, -7], [-4, 2], [0, 2], [-3, 9], [4, 0], [0, 0]]) g.lineTo(u - w / 2 - 9 * q + a * q, v + h / 2 + b * q); g.closePath(); g.stroke(); g.fill();
    for (let j = 0; j < p[16]; j++) { const X = u + (j - (p[16] - 1) / 2) * 22 * q, Y = to(x, y, 3.3)[1]; box(g, X - 10 * q, Y - 14 * q, 20 * q, 15 * q, 2, '#161b2c'); box(g, X - 9 * q, Y - 13 * q, 18 * q, 13 * q, 2, '#fff'); box(g, X - 9 * q, Y - 13 * q, 18 * q, 4 * q, 1, '#1f8fe6'); box(g, X - 6 * q, Y - 6 * q, 12 * q, 2.5 * q, 0, '#14181b'); }
    if (p[17] >= 0) { const [a, b] = to(x, y, 1.2), own = id === me; text(p[17] ? `${p[17]} %` : own ? 'Congelé !' : 'Casse la glace !', a, b, own ? 24 : 20, '#e6faff'); if (!own) arrow(x, y, '#7fdcff'); }
    if (id !== me) continue;
    if (charge === 0 && p[17] < 0) text('Batterie à plat', u, v + 24 * q, 15, '#ff9a8a');
    if (low) { const s = STATIONS.reduce((a, b) => Math.hypot(b.x - x, b.y - y) < Math.hypot(a.x - x, a.y - y) ? b : a); arrow(s.x, s.y, '#4bf08a'); const [a, b] = to(s.x, s.y, 2.6); text('Recharge ici', a, b - 6 * q, 17, '#8dffb8'); }
  }
  g.restore();
}
// Température affichée pendant l'alerte : elle monte à mesure que le temps passe.
export const degrees = ([left, total]) => Math.round(CHAIN.from + (CHAIN.to - CHAIN.from) * (1 - left / total));

// --- Affichage 2D ---------------------------------------------------------------
const tagCard = (g, w, big) => { const h = w * 0.72; box(g, -w / 2, -h / 2, w, h, 3, '#fff'); box(g, -w / 2, -h / 2, w, h * 0.26, 2, '#1f8fe6'); g.fillStyle = '#14304a'; g.textAlign = 'center'; if (big) { g.font = `800 ${Math.round(w * 0.3)}px ${FONT}`; g.fillText('−18 °C', 0, h * 0.32); } else box(g, -w * 0.32, h * 0.02, w * 0.64, h * 0.22, 0, '#14304a'); };
export function tagShot2d(g, x, y, now) { g.save(); g.translate(x, y); g.rotate(Math.sin(now / 110 + x) * 0.4); tagCard(g, 30, false); g.restore(); }
function flame(g, x, y, r, now) { for (const [k, c] of [[1, '#ff7a20'], [0.7, '#ffab35'], [0.4, '#ffe27a']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - r * k * 0.6, y); g.quadraticCurveTo(x - r * k * 0.7, y - r * k, x + Math.sin(now / 80 + x) * 4, y - r * k * 1.8); g.quadraticCurveTo(x + r * k * 0.7, y - r * k, x + r * k * 0.6, y); g.fill(); } }
export function burning2d(g, [id, x, y, r, left], now) {
  const f = clamp(1 - left / 1.2, 0, 1), X = PRINTER.x + (x - PRINTER.x) * f, Y = PRINTER.y - 40 + (y - PRINTER.y + 40) * f - Math.sin(f * Math.PI) * 120; disc(g, x, y, r * f, '#ff8a2c66'); flame(g, X, Y, 24, now); g.save(); g.translate(X, Y); g.rotate(now / 150 + id); box(g, -15, -10, 30, 20, 2, '#fff4d6'); for (const u of [-10, -5, 1, 6]) box(g, u, -5, 3, 11, 0, '#3a2414'); g.restore();
}
function cube(g, x, y, w, h, lit) { // bloc de glace translucide autour d'un personnage
  g.fillStyle = '#8fdcff66'; g.strokeStyle = '#e6fbff'; g.lineWidth = 3; g.beginPath(); g.roundRect(x - w / 2, y - h, w, h, 7); g.fill(); g.stroke(); g.fillStyle = '#ffffff70'; g.beginPath(); g.moveTo(x - w / 2 + 7, y - h * 0.5); g.lineTo(x - w * 0.05, y - h + 6); g.lineTo(x + w * 0.12, y - h + 6); g.lineTo(x - w / 2 + 7, y - h * 0.28); g.fill();
  g.strokeStyle = '#ffffffc0'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + w * 0.4, y - h * 0.75); g.lineTo(x + w * 0.2, y - h * 0.55); g.lineTo(x + w * 0.32, y - h * 0.35); if (lit) { g.moveTo(x + w * 0.2, y - h * 0.55); g.lineTo(x - w * 0.2, y - h * 0.4); g.lineTo(x - w * 0.1, y - h * 0.12); } g.stroke();
}
export const iceBlock2d = (g, x, y, r, crack) => cube(g, x, y + r * 1.25, r * 2.7, r * 3.2, crack > 0);
// Sous les personnages : étiquettes, portiques au sol, sondes, chaleur, bonus et abris du vent.
export function coldGround2d(g, cd, now, wind) {
  const [labels, gates, bonus, alert, [state]] = cd, { x, y } = PRINTER;
  if (state !== STATE.jam) { disc(g, x, y, HEATER.r, `rgba(255,160,70,${0.2 + 0.04 * Math.sin(now / 500)})`); ring(g, x, y, HEATER.r, 4, '#ffcf96', [22, 16], -now / 60); }
  if (state === STATE.warn) ring(g, x, y, 140 + Math.sin(now / 80) * 9, 8, '#ff3a20');
  for (const s of STATIONS) ring(g, s.x, s.y, BATTERY.r, 3, '#2fbf7199', [14, 14], -now / 80);
  for (const [, u, v, a, uses] of labels) { ring(g, u, v, STICKER.r + 6, 4, uses > 2 ? '#ffd21f' : '#ff9a3c', [15, 10], -now / 50); g.save(); g.translate(u, v); g.rotate(-a); box(g, -40, -26, 84, 60, 3, '#0003'); box(g, -42, -30, 84, 60, 3, '#fffdf2'); box(g, -42, -30, 84, 13, 3, '#ffd21f'); for (let i = 0, k = -32; i < 10; i++) { const w = [5, 2, 3, 2][i % 4]; box(g, k, -11, w, 24, 0, '#14181b'); k += w + 4; } box(g, -32, 18, 44, 4, 0, '#59646e'); g.fillStyle = '#e4dcb8'; g.beginPath(); g.moveTo(42, 30); g.lineTo(22, 30); g.lineTo(42, 10); g.fill(); g.restore(); }
  PORTALS.forEach((o, i) => { if (!gates[i]) box(g, o.x - 20, o.y - 76, 40, 152, 4, `rgba(51,200,255,${0.2 + 0.1 * Math.sin(now / 260)})`); else if (gates[i] > 38) for (let j = 0; j < 3; j++) { const f = (now / 600 + j / 3) % 1; g.globalAlpha = 1 - f; ring(g, o.x, o.y, f * 300, 7, '#33c8ff'); g.globalAlpha = 1; } });
  if (alert) for (const [u, v, k] of alert[2]) { const c = k >= 100 ? '#2fbf71' : '#ff5a3c'; disc(g, u, v, CHAIN.r, c + '40'); disc(g, u, v, CHAIN.r * k / 100, '#4bf08a80'); ring(g, u, v, CHAIN.r, 5, '#fff'); ring(g, u, v, CHAIN.r + 10, 5, c, [18, 12], -now / 30); }
  for (const [id, u, v, , s] of bonus) if (s > 4 || now % 400 > 150) { disc(g, u, v, 36 + Math.sin(now / 160 + id) * 3, '#ffd84a80'); ring(g, u, v, 38, 4, '#fff'); }
  if (wind) for (const [u, v] of lee(MAPS[COLD].obstacles, wind[0])) box(g, u - 24, v - 24, 48, 48, 0, wind[1] ? '#1fc46a66' : `rgba(47,224,127,${0.25 + 0.12 * Math.sin(now / 110)})`);
}
// Objets debout, à trier avec les personnages : [hauteur à l'écran, dessin].
export function coldThings2d(g, cd, now, person) {
  const list = [], [, gates, bonus, alert, , broken] = cd;
  for (const s of PROBES) list.push([s.y, () => { for (const u of [-10, 0, 10]) { g.strokeStyle = '#59707f'; g.lineWidth = 3; g.beginPath(); g.moveTo(s.x, s.y - 14); g.lineTo(s.x + u, s.y + 8); g.stroke(); } box(g, s.x - 13, s.y - 48, 26, 36, 4, '#f4f8fb'); box(g, s.x - 10, s.y - 44, 20, 15, 2, '#17324a'); box(g, s.x - 7, s.y - 37, 5, 2, 0, '#7fe9ff'); box(g, s.x, s.y - 41, 2, 9, 0, '#7fe9ff'); box(g, s.x + 4, s.y - 41, 4, 9, 0, '#7fe9ff'); box(g, s.x - 2, s.y - 26, 4, 12, 2, '#d8302a'); if (alert) disc(g, s.x + 9, s.y - 52, 4, now % 400 < 200 ? '#ff3a20' : '#7a1c10'); }]);
  PORTALS.forEach((o, i) => { for (const s of [-1, 1]) list.push([o.y + s * 78, () => { const v = o.y + s * 78; box(g, o.x - 11, v - 46, 22, 52, 5, '#eef3f7'); box(g, o.x - 6, v - 40, 12, 38, 3, gates[i] ? '#52616c' : '#33c8ff'); box(g, o.x - 15, v + 2, 30, 7, 3, '#39434a'); if (s > 0) { g.globalAlpha = 0.75; box(g, o.x - 9, o.y - 122, 18, 156, 5, '#eef3f7'); box(g, o.x - 3, o.y - 114, 6, 140, 2, gates[i] ? '#52616c' : '#33c8ff'); g.globalAlpha = 1; } }]); });
  BLOCKS.forEach((f, i) => { const x = f.x + 32, y = f.y + 32; list.push([y + 10, () => { if (broken) { for (let j = 0; j < 7; j++) { g.save(); g.translate(x + Math.cos(j * 0.9) * 34, y + Math.sin(j * 0.9) * 26); g.rotate(j); box(g, -9, -7, 18, 14, 2, '#c4efff'); g.restore(); } return; } person(x, y, i % 3); cube(g, x + (alert ? Math.sin(now / 40 + i) * 1.5 : 0), y + 26, 62, 74, !!alert); if (alert) for (let j = 0; j < 3; j++) { const q = (now / 700 + j / 3 + i * 0.2) % 1; disc(g, x - 22 + j * 22, y - 30 + q * 60, 3.5, '#4fb6f0'); } }]); });
  for (const [id, x, y, kind, s] of bonus) if (s > 4 || now % 400 > 150) list.push([y, () => { const v = y - 6 + Math.sin(now / 240 + id) * 4; if (kind === BONUS.donut) { for (const [w, c] of [[11, '#c98a45'], [8, '#ff7eb0']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.arc(x, v, 11, 0, 7); g.stroke(); } } else if (kind === BONUS.battery) { box(g, x - 12, v - 17, 24, 34, 4, '#20262b'); box(g, x - 5, v - 22, 10, 6, 1, '#c9d2d8'); for (let j = 0; j < 3; j++) box(g, x - 9, v - 13 + j * 9, 18, 7, 1, '#4bf08a'); } else for (let j = 0; j < 3; j++) { g.save(); g.translate(x - 5 + j * 5, v + 5 - j * 5); g.rotate(j * 0.25 - 0.2); box(g, -11, -11, 22, 22, 1, j % 2 ? '#ff7eb0' : '#ffe14d'); g.restore(); } }]);
  return list;
}
// Au-dessus de tout : fumée de l'imprimante, blizzard et flocons. view : partie visible de la carte.
export function coldAir2d(g, cd, now, wind, { x, y, w, h }) {
  const [state] = cd[4], jam = state === STATE.jam, warn = state === STATE.warn;
  for (let j = 0, k = jam ? 20 : warn ? 12 : 5; j < k; j++) { const f = (now / (jam ? 700 : 1500) + j / k) % 1; g.globalAlpha = 0.6 * Math.sin(f * Math.PI); disc(g, PRINTER.x + Math.sin(j * 5 + now / 500) * 66, PRINTER.y - 40 - f * (jam ? 95 : 55), jam ? 17 : 10, jam ? ['#ff7a20', '#5d5050', '#ffc04a', '#3d3436'][j % 4] : warn ? '#8a7f7a' : '#fff'); }
  for (let j = 0; j < 40; j++) { const f = (now / 6000 + noise(j)) % 1; g.globalAlpha = 0.8 * Math.sin(f * Math.PI); disc(g, x + noise(j + 50) * w + Math.sin(now / 700 + j) * 16, y + ((noise(j + 90) + f * 0.4) % 1) * h, 2.2, '#fff'); }
  if (wind) { const [a, on] = wind, c = Math.cos(a), s = Math.sin(a), size = Math.max(w, h) * 1.3; if (on) { g.globalAlpha = 0.16; box(g, x, y, w, h, 0, '#fff'); } g.lineCap = 'round'; for (let j = 0, k = on ? 100 : 28; j < k; j++) { const f = ((now / (on ? 620 : 1300) + noise(j)) % 1 - 0.5) * size, v = (noise(j + 30) - 0.5) * size, l = on ? 110 : 45, X = x + w / 2 + c * f - s * v, Y = y + h / 2 + s * f + c * v; g.globalAlpha = 0.3 + noise(j) * 0.5; g.strokeStyle = '#fff'; g.lineWidth = 2 + j % 3; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + c * l, Y + s * l); g.stroke(); } g.lineCap = 'butt'; }
  g.globalAlpha = 1;
}
// Doudoune, capuche en fourrure et stalactite sous le nez, par-dessus un zombie déjà dessiné.
const COATS = { 0: ['#d6453a', '#f3e7d2'], 1: ['#2f8fd6', '#ffffff'], 2: ['#37445c', '#cdb893'], [TEMP]: ['#f08a1e', '#fff3d6'], [DEADZONE]: ['#6b7480', '#dfe6ea'], [TERMINAL]: ['#8f2f3f', '#e9d9c4'], [FIVES]: ['#f4f7f8', '#cfe3ee'] };
export const coated = type => type in COATS;
export function parka2d(g, x, y, r, type, right, alive) {
  const [coat, fur] = COATS[type]; g.save(); g.translate(x, y); g.scale(right ? 1 : -1, 1);
  if (type !== FIVES) { for (let i = 0; i < 3; i++) box(g, -r * 0.8, r * (-0.32 + i * 0.37), r * 1.6, r * 0.38, r * 0.19, coat); g.strokeStyle = '#0003'; g.lineWidth = 1.5; for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo(-r * 0.72, r * (-0.32 + i * 0.37)); g.lineTo(r * 0.72, r * (-0.32 + i * 0.37)); g.stroke(); } box(g, r * 0.06, -r * 0.3, r * 0.08, r * 1.08, 0, '#20262b'); }
  g.strokeStyle = coat; g.lineWidth = r * 0.34; g.beginPath(); g.arc(-r * 0.03, -r * 0.8, r * 0.66, 2.1, 5.9); g.stroke(); g.strokeStyle = fur; g.lineWidth = r * 0.2; g.setLineDash([r * 0.2, r * 0.09]); g.beginPath(); g.arc(0, -r * 0.76, r * 0.53, 1.6, 6.1); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#c9f0ff'; if (!alive) for (const [u, l] of [[0.2, 0.3], [0.33, 0.4]]) { g.beginPath(); g.moveTo(r * (u - 0.05), -r * 0.58); g.lineTo(r * (u + 0.05), -r * 0.58); g.lineTo(r * u, -r * (0.58 - l)); g.fill(); }
  g.restore();
}
// Le Yétiquette : yéti blanc givré, couvert d'étiquettes « −18 °C », rouleau géant dans le dos.
export function yeti2d(g, x, y, r, f, bob, mad) {
  const fur = '#eef8ff', shade = '#b9dcf0', skin = '#7fb8cf';
  g.fillStyle = '#0003'; g.beginPath(); g.ellipse(x, y + r * 1.02, r, r * 0.3, 0, 0, 7); g.fill();
  g.save(); g.translate(x, y); g.scale(f, 1);
  g.save(); g.translate(-r * 0.72, -r * 0.35); disc(g, 0, 0, r * 0.62, '#fbf8ee'); ring(g, 0, 0, r * 0.45, 2, '#d8d2c0'); disc(g, 0, 0, r * 0.22, '#b98a4a'); disc(g, 0, 0, r * 0.12, '#5a4326'); g.restore();
  for (const u of [-0.42, 0.42]) { g.fillStyle = shade; g.beginPath(); g.ellipse(u * r, r * 0.86 + (u < 0 ? bob : -bob), r * 0.36, r * 0.22, 0, 0, 7); g.fill(); }
  const tuft = (cx, cy, rx, ry, n, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = i / n * Math.PI, k = i % 2 ? 1 : 1.13; g.lineTo(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k); } g.fill(); };
  tuft(0, r * 0.12, r * 0.86, r * 0.84, 14, shade); tuft(0, r * 0.08, r * 0.78, r * 0.76, 14, fur);
  for (const u of [-1, 1]) { tuft(u * r * 0.98, r * 0.1 + bob * u, r * 0.28, r * 0.5, 9, fur); disc(g, u * r * 1.03, r * 0.56 + bob * u, r * 0.2, skin); }
  for (const [u, v, a, s] of [[0.12, 0.2, -0.12, 0.72], [-0.48, 0.5, 0.3, 0.4], [0.95, 0.02, 0.5, 0.36], [-0.98, 0.1, -0.4, 0.36]]) { g.save(); g.translate(u * r, v * r); g.rotate(a); tagCard(g, s * r, s > 0.5); g.restore(); }
  tuft(r * 0.03, -r * 0.92, r * 0.7, r * 0.66, 12, shade); tuft(r * 0.03, -r * 0.95, r * 0.63, r * 0.6, 12, fur);
  g.fillStyle = skin; g.beginPath(); g.ellipse(r * 0.14, -r * 0.95, r * 0.44, r * 0.34, 0, 0, 7); g.fill();
  for (const u of [-0.04, 0.34]) { disc(g, u * r, -r * 1.04, r * 0.12, '#fff'); disc(g, (u + 0.03) * r, -r * 1.03, r * 0.07, mad ? '#ff3a20' : '#1f6fd6'); } g.strokeStyle = fur; g.lineWidth = r * 0.12; for (const [u, d] of [[-0.06, 1], [0.36, -1]]) { g.beginPath(); g.moveTo((u - 0.14 * d) * r, -r * 1.27); g.lineTo((u + 0.13 * d) * r, -r * 1.17); g.stroke(); }
  box(g, -r * 0.14, -r * 0.84, r * 0.56, r * 0.17, 4, '#23384a'); g.fillStyle = '#fff'; for (const u of [-0.06, 0.26]) { g.beginPath(); g.moveTo(u * r, -r * 0.67); g.lineTo((u + 0.1) * r, -r * 0.67); g.lineTo((u + 0.05) * r, -r * 0.8); g.fill(); }
  g.fillStyle = '#bfeaff'; g.strokeStyle = '#6fb6d6'; g.lineWidth = 1.5; for (let i = 0; i < 7; i++) { const u = -0.36 + i * 0.16, l = [0.2, 0.34, 0.26, 0.42, 0.28, 0.34, 0.2][i]; g.beginPath(); g.moveTo((u - 0.07) * r, -r * 0.6); g.lineTo((u + 0.07) * r, -r * 0.6); g.lineTo(u * r, (l - 0.6) * r); g.closePath(); g.fill(); g.stroke(); }
  g.restore();
}
// Étoiles autour du boss sonné, ou neige soulevée par sa glissade et gouttes quand il fond.
export function yetiMood2d(g, x, y, r, state, melt, now) {
  if (state === 12) for (let j = 0; j < 5; j++) { const a = now / 300 + j * 1.257, X = x + Math.cos(a) * r * 0.9, Y = y - r * 1.85 + Math.sin(a) * r * 0.25; g.fillStyle = '#ffd83a'; g.strokeStyle = '#20262b'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 10; i++) { const k = i % 2 ? 5 : 12, b = i * 0.628 - 1.57; g.lineTo(X + Math.cos(b) * k, Y + Math.sin(b) * k); } g.closePath(); g.stroke(); g.fill(); }
  if (state === 14) for (let j = 0; j < 14; j++) { const f = (now / 330 + j / 14) % 1, a = j * 2.4; g.globalAlpha = 1 - f; disc(g, x + Math.cos(a) * r * (0.6 + f), y + r * 0.8 + Math.sin(a) * r * 0.4 * (1 + f), 9 + f * 8, '#fff'); }
  if (melt > 0.05) for (let j = 0; j < 14 * melt; j++) { const f = (now / 600 + j * 0.37) % 1; g.globalAlpha = 0.9; disc(g, x + Math.cos(j * 2.4) * r * 0.75, y - r * 0.8 + f * r * 1.8, 4, '#5fc0f5'); }
  g.globalAlpha = 1;
}
