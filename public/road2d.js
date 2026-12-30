// La tournée de livraison à plat : la route qui défile, le camion, les dangers ; et, pour les deux affichages, les repères écrits par-dessus l'image.
import { WORLD } from '../src/shared.js';
import { BED, TRUCK, MAPS, ROUTE } from '../src/maps.js';
import { DANGER, RISK, PART, PARTS, SPOTS, REPAIR, bridgeY } from '../src/road.js';
import { LANES, LAND, OBJ, KIT } from '../src/drive.js';

const TAU = Math.PI * 2, FONT = '"Segoe UI",system-ui,sans-serif', right = BED.x + BED.w, bottom = BED.y + BED.h, MID = BED.x + BED.w / 2, REP = 500;
const box = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }, disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fill(); };
const ring = (g, x, y, r, c, w, dash, off = 0) => { g.save(); g.strokeStyle = c; g.lineWidth = w; if (dash) { g.setLineDash(dash); g.lineDashOffset = off; } g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.stroke(); g.restore(); };
const noise = i => { const h = Math.sin(i * 127.1) * 43758.5; return h - Math.floor(h); };

function land(g) { // un motif de 500 points de haut, qui se raccorde
  g.fillStyle = '#7bb35e'; g.fillRect(0, 0, WORLD.w, REP); for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? '#8cc16b' : '#6aa352'; g.fillRect(noise(i) * WORLD.w, noise(i + 5e3) * (REP - 8), 4, 8); }
  g.fillStyle = '#8d8678'; g.fillRect(MID - 900, 0, 1800, REP); g.fillStyle = '#5d646d'; g.fillRect(MID - 850, 0, 1700, REP); g.fillStyle = '#f1f0e6'; for (const s of [-1, 1]) { g.fillRect(MID + s * 800 - 5, 0, 10, REP); g.fillRect(MID + s * 330 - 5, 110, 10, 230); }
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const x = MID + s * (1010 + i * 90), y = 110 + i * 250; disc(g, x + 8, y + 10, 52, '#0003'); disc(g, x, y, 50, '#4f8f46'); disc(g, x - 12, y - 12, 32, '#69a959'); }
}
function truck(g) {
  box(g, TRUCK.x - 10, TRUCK.y - 6, TRUCK.w + 20, TRUCK.h + 18, 14, '#2a2e36'); for (const y of [340, 700, 900, 990]) for (const x of [TRUCK.x - 18, right + 2]) box(g, x, y, 16, 62, 4, '#1c2028');
  box(g, TRUCK.x + 8, TRUCK.y, TRUCK.w - 16, 140, 26, '#efe9da'); box(g, TRUCK.x + 30, TRUCK.y + 18, TRUCK.w - 60, 34, 10, '#3a5068'); box(g, MID - 60, TRUCK.y + 70, 120, 58, 8, '#59616e'); for (let i = 0; i < 6; i++) box(g, MID - 48 + i * 17, TRUCK.y + 78, 8, 42, 2, '#2a2f38');
  for (let i = 0; i < 8; i++) { box(g, BED.x + i * 50, BED.y, 50, BED.h, 0, ['#b28b5d', '#a57e52', '#ad8659', '#9f7a50'][i % 4]); box(g, BED.x + i * 50, BED.y, 2, BED.h, 0, '#5f452c'); } box(g, BED.x, BED.y - 14, BED.w, 14, 0, '#59616e');
  for (const f of MAPS[ROUTE].obstacles) { box(g, f.x + 4, f.y + 6, f.w, f.h, 3, '#0004'); const n = Math.round(f.h / 40), m = Math.round(f.w / 40), w = f.w / m, h = f.h / n; for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const x = f.x + i * w, y = f.y + j * h; box(g, x + 1, y + 1, w - 2, h - 2, 3, ['#b98549', '#c99a5e', '#ad7a42'][(i + j) % 3]); box(g, x + w / 2 - 3, y + 1, 6, h - 2, 0, '#e8cf9c'); box(g, x + w - 16, y + h - 14, 11, 8, 1, '#fff'); } }
}
const cached = (w, h, draw) => { let c; return () => { if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); } return c; }; };
const landPicture = cached(WORLD.w, REP, land), truckPicture = cached(500, 860, g => { g.translate(-950, -280); truck(g); });
// Bas-côtés des autres routes, par-dessus l'herbe : immeubles, murs du tunnel, usines.
function sides2d(g, land, off) {
  if (land === LAND.farm) return; for (const s of [-1, 1]) { const at = d => s < 0 ? MID - d : MID + d, bar = (d, w, y, h, r, c) => box(g, s < 0 ? at(d) - w : at(d), y, w, h, r, c); bar(900, 1700, -1300, 3400, 0, ['', '#a9a98a', '#a5a29c', '#2c303c', '#a8967f'][land]);
    for (let i = -4; i < 6; i++) { const y = i * 400 + off % 800 - 400, k = i & 1;
      if (land === LAND.highway) { bar(915, 22, y, 390, 3, '#8fb0c6'); } else if (land === LAND.tunnel) { bar(900, 60, y, 400, 0, '#4a4f5c'); bar(906, 12, y + 90, 200, 5, '#ffd98a'); }
      else if (land === LAND.town) { bar(960, 360, y + 14, 360, 6, k ? '#c9a98a' : '#a9b4bf'); bar(976, 328, y + 30, 328, 4, k ? '#b8957a' : '#93a0ac'); for (let j = 0; j < 4; j++) bar(1000 + j % 2 * 150, 90, y + 60 + (j >> 1) * 150, 70, 4, '#66727f'); }
      else { bar(960, 330, y + 10, 330, 4, k ? '#b7bec6' : '#c0482f'); if (k) { for (let j = 0; j < 5; j++) bar(960, 330, y + 20 + j * 64, 8, 0, '#7d8894'); } else { g.fillStyle = '#dfe3e6'; disc(g, at(1125), y + 175, 120, '#dfe3e6'); disc(g, at(1125), y + 175, 70, '#ffb03a'); } } } }
}
const car2d = (g, c, dark, wreck) => { box(g, -80, -122, 160, 248, 30, '#0004'); box(g, -78, -124, 156, 244, 30, c); box(g, -64, -60, 128, 130, 20, '#22303f'); box(g, -60, -32, 120, 72, 12, dark); if (wreck) { box(g, -50, 74, 90, 30, 4, '#2a2622'); g.strokeStyle = '#2a2622'; g.lineWidth = 5; g.beginPath(); g.moveTo(-60, -90); g.lineTo(-10, -70); g.lineTo(30, -100); g.stroke(); } else for (const s of [-1, 1]) disc(g, s * 52, 112, 13, '#fff6c8'); };
function thing2d(g, [id, kind, x, y, n], now) {
  if (y < -1250 || y > WORLD.h + 200) return; g.save(); g.translate(MID + x, y); const glow = 46 + Math.sin(now / 200 + id) * 5;
  if (kind === OBJ.cone) { box(g, -20, -20, 40, 40, 5, '#23272e'); disc(g, 0, 0, 16, '#ff6a2a'); disc(g, 0, 0, 9, '#fff'); disc(g, 0, 0, 5, '#ff6a2a'); }
  else if (kind === OBJ.barrel) { disc(g, 4, 6, 34, '#0004'); disc(g, 0, 0, 33, '#d8302a'); disc(g, 0, 0, 24, '#ffcf3a'); disc(g, 0, 0, 17, '#d8302a'); }
  else if (kind === OBJ.wreck) { g.rotate(id * 2.4 % 6.28); car2d(g, n % 2 ? '#6b7a86' : '#8a5f4a', n % 2 ? '#55626d' : '#6d4a3a', true); }
  else if (kind === OBJ.car) car2d(g, ['#e0483a', '#f2f2ee', '#3f78d0', '#ffc53a'][n % 4], ['#b93529', '#cfd3d6', '#2f5fa8', '#d99f22'][n % 4]);
  else if (kind === OBJ.ramp) { box(g, -130, -110, 260, 220, 6, '#c98a3a'); box(g, -130, -110, 14, 220, 0, '#23272e'); box(g, 116, -110, 14, 220, 0, '#23272e'); g.strokeStyle = '#fff27a'; g.lineWidth = 16; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-55, 70 - i * 66); g.lineTo(0, 30 - i * 66); g.lineTo(55, 70 - i * 66); g.stroke(); } }
  else if (kind === OBJ.oil) { for (const [u, v, r] of [[0, 0, 74], [60, 24, 48], [-64, -20, 46]]) disc(g, u, v, r, '#15131f'); disc(g, 14, 8, 24, '#4a3f7a'); disc(g, 20, 4, 10, '#8f7fd0'); }
  else if (kind === OBJ.walker) { disc(g, 0, 0, 16, '#93b86b'); disc(g, -5, 4, 3, '#ffe95c'); disc(g, 5, 4, 3, '#ffe95c'); box(g, -18, 8, 7, 20, 3, '#93b86b'); box(g, 11, 8, 7, 20, 3, '#93b86b'); }
  else { const c = kind === OBJ.can ? '#6fe3ff' : kind === OBJ.tools ? '#6ff0a0' : '#ffe14d'; disc(g, 0, 0, glow, c + '44'); ring(g, 0, 0, glow, c, 4); if (kind === OBJ.can) { box(g, -16, -32, 32, 64, 12, '#2f8bff'); box(g, -16, -8, 32, 16, 0, '#fff'); } else if (kind === OBJ.tools) { box(g, -34, -20, 68, 42, 6, '#e0483a'); box(g, -5, -13, 10, 28, 1, '#fff'); box(g, -14, -4, 28, 10, 1, '#fff'); } else { box(g, -38, -38, 76, 76, 8, '#d9973a'); g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 24); g.lineTo(0, -20); g.moveTo(-18, -2); g.lineTo(0, -22); g.lineTo(18, -2); g.stroke(); } }
  g.restore();
}
function island2d(g, [y]) { for (let i = 0; i < 6; i++) { box(g, MID - 50, y - 40 - i * 90, 100, 70, 16, i ? i % 2 ? '#fff' : '#e0483a' : '#ffcf3a'); } }
// Améliorations du camion, vues de dessus.
function kit2d(g, ups) {
  const n = i => ups[i]; if (n(KIT.bumper)) { box(g, TRUCK.x + 10, TRUCK.y - 24, TRUCK.w - 20, 12, 5, n(KIT.bumper) > 1 ? '#ffb03a' : '#c3ccd6'); for (let i = 0; i < 4; i++) box(g, TRUCK.x + 40 + i * 104, TRUCK.y - 24, 10, 26, 2, '#c3ccd6'); }
  if (n(KIT.armour)) for (const x of [BED.x - 20, right + 10]) for (let i = 0; i < 5; i++) box(g, x, BED.y + 4 + i * 128, 10, 120, 3, n(KIT.armour) > 1 ? '#ffb03a' : '#7d8894');
  if (n(KIT.turbo)) for (const s of [-1, 1]) { disc(g, MID + s * 158, 446, 16, '#6fe3ff'); disc(g, MID + s * 158, 446, 9, '#23272e'); }
  if (n(KIT.cannon)) { disc(g, MID + 108, 390, 26, '#3a414c'); box(g, MID + 92, 372, 32, 34, 6, '#e8ecf0'); box(g, MID + 103, 330, 10, 46, 3, '#3f9cff'); }
}
// Vue fixe, pour la vignette du menu.
export function roadGround2d(g) { for (let y = 0; y < WORLD.h; y += REP) g.drawImage(landPicture(), 0, y); truck(g); }

export function road2d(g, rd, bend, now) {
  const [off, , stopped, parts, d, , [, x, vx, , flags, lift, land, ups], things, fork] = rd; g.fillStyle = '#7bb35e'; g.fillRect(-800, -300, WORLD.w + 1600, WORLD.h + 600);
  g.save(); if (bend) g.transform(1, 0, -bend * 0.25, 1, bend * 200, 0); g.translate(-x, 0); g.fillRect(-1600, -1300, WORLD.w + 3200, WORLD.h + 1700); for (let y = off % REP - REP * 3; y < WORLD.h + REP; y += REP) g.drawImage(landPicture(), 0, y); sides2d(g, land, off); for (const o of things) thing2d(g, o, now); if (fork) island2d(g, fork); g.restore();
  if (lift > 2) { g.fillStyle = `rgba(0,0,0,${0.35 - lift / 500})`; g.beginPath(); g.roundRect(TRUCK.x - 20 + lift * 0.4, TRUCK.y + lift * 0.5, TRUCK.w + 40, TRUCK.h + 30, 30); g.fill(); }
  if (land === LAND.tunnel) { g.fillStyle = '#080b16b0'; g.fillRect(-1600, -1300, WORLD.w + 3200, WORLD.h + 1700); for (const s of [-1, 1]) { const l = g.createLinearGradient(0, TRUCK.y, 0, -700); l.addColorStop(0, '#ffedb888'); l.addColorStop(1, '#ffedb800'); g.fillStyle = l; g.beginPath(); g.moveTo(MID + s * 110, TRUCK.y); g.lineTo(MID + s * 170, TRUCK.y); g.lineTo(MID + s * 420, -700); g.lineTo(MID + s * 20, -700); g.fill(); } }
  if (flags & 1) for (const s of [-1, 1]) for (let j = 0; j < 6; j++) { const f = (now / 180 + j / 6) % 1; g.globalAlpha = 1 - f; disc(g, MID + s * 210, 1130 + f * 120, 22 * (1 - f) + 5, f < 0.4 ? '#8fe9ff' : '#ff8a2a'); } if (flags & 6) for (const s of [-1, 1]) for (let j = 0; j < 6; j++) { const f = (now / 520 + j / 6) % 1; g.globalAlpha = 0.6 * (1 - f); disc(g, MID + s * 190 - vx * f * 0.15, 1080 + f * 190, 16 + f * 30, '#e6e3dc'); } g.globalAlpha = 1;
  g.drawImage(truckPicture(), 950, 280); kit2d(g, ups);
  for (const [i, [hp, open]] of parts.entries()) { // ridelles
    if (i === PART.engine) continue; const flat = i === PART.rear, x = i === PART.right ? right : BED.x - 9, y = flat ? bottom : BED.y, w = flat ? BED.w : 9, h = flat ? 9 : BED.h;
    if (!open) box(g, flat ? BED.x : x, y, w, h, 2, hp > 60 ? '#e2ddcd' : now % 500 < 250 ? '#ffb347' : '#cfc9b8'); else for (let u = 0; u < 5; u++) box(g, flat ? BED.x + u * 96 : x, flat ? y : y + u * 152, flat ? 16 : 9, flat ? 9 : 24, 1, '#ff5a3c');
  }
  const bad = 1 - parts[PART.engine][0] / 100; if (bad > 0.3) for (let j = 0; j < 9; j++) { const f = (now / 1100 + j / 9) % 1; g.globalAlpha = (1 - f) * 0.7; disc(g, MID + Math.sin(j * 5) * 40, 420 + f * (stopped ? -90 : 130), 10 + f * 34 * bad, stopped ? '#3c3a3f' : '#9a989c'); } g.globalAlpha = 1;
  for (const [i, [hp, open, fix]] of parts.entries()) if (hp <= 85 || fix) { const { x, y } = SPOTS[i]; disc(g, x, y, REPAIR.r, open ? '#ff5a3c33' : '#ffb34733'); disc(g, x, y, REPAIR.r * hp / 100, '#3fe08a55'); ring(g, x, y, REPAIR.r, fix ? '#9dffc8' : open ? '#ff5a3c' : '#ffb347', 4, fix ? null : [14, 9], now / 40); }
  if (!d) return; const t = d[1] / 100, blink = 0.5 + 0.5 * Math.sin(now / 90);
  if (d[0] === DANGER.bridge && t < 0) for (let i = 0; i < 5; i++) { const cx = MID + LANES[d[2]] - x, y = 250 - i * 70 - now / 6 % 70; g.strokeStyle = '#1fe08a'; g.lineWidth = 14; g.globalAlpha = 0.8; g.beginPath(); g.moveTo(cx - 40, y + 24); g.lineTo(cx, y); g.lineTo(cx + 40, y + 24); g.stroke(); g.globalAlpha = 1; }
  if (d[0] === DANGER.bend) for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { const f = (now / 700 + i / 3) % 1, x = MID + d[2] * (f - 0.5) * BED.w * 0.9, y = BED.y + 80 + j * 160; g.save(); g.globalAlpha = Math.sin(f * Math.PI); g.translate(x, y); g.scale(d[2], 1); g.strokeStyle = t < 0 ? '#ffd23f' : '#ff7a30'; g.lineWidth = 13; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-14, -26); g.lineTo(12, 0); g.lineTo(-14, 26); g.stroke(); g.restore(); }
  if (d[0] === DANGER.bend) { g.globalAlpha = 0.4 + 0.4 * blink; box(g, d[2] > 0 ? right - 16 : BED.x, BED.y, 16, BED.h, 0, '#ff2a20'); g.globalAlpha = 1; }
  if (d[0] === DANGER.block) { g.globalAlpha = 0.15 + 0.15 * blink; box(g, BED.x, BED.y, BED.w, 170, 0, '#ffb347'); g.globalAlpha = 1; }
}
// Le pont passe au-dessus de tout le monde : dessiné en dernier.
export function bridge2d(g, d, shift = 0) {
  if (d?.[0] !== DANGER.bridge) return; const y = bridgeY(d[1] / 100), w = 450; if (y < -1300 || y > WORLD.h + 300) return; g.save(); g.translate(-shift, 0);
  g.globalAlpha = 0.93; box(g, MID - 1000, y - 70, 2000, 110, 0, '#b9b3a6'); box(g, MID - 1000, y - 78, 2000, 14, 0, '#99938a'); g.globalAlpha = 1;
  for (let i = 0; i < 3; i++) { const x = MID + LANES[i] - w / 2; if (i === d[2]) { box(g, x + 3, y - 70, w - 6, 110, 0, '#1fd07a99'); continue; } for (let u = 0; u < 8; u++) box(g, x + u * w / 8, y + 8, w / 8, 36, 0, u % 2 ? '#ff5340' : '#fff'); }
  g.restore();
}
export function barrier2d(g, x, y, hp, now) {
  for (let i = -2; i < 3; i++) box(g, x + i * 84 - 40, y - 10, 80, 42, 6, i % 2 ? '#bab5a8' : '#d2cdc0'); for (let i = 0; i < 9; i++) box(g, x - 189 + i * 42, y - 40, 42, 22, 0, i % 2 ? '#f4f1e6' : '#e0452f');
  for (const s of [-1, 1]) disc(g, x + s * 190, y - 46, 12, now % 500 < 250 ? '#ffb03a' : '#8a5a20'); box(g, x - 90, y - 66, 180, 10, 4, '#161b2c'); box(g, x - 88, y - 64, 176 * hp / 100, 6, 3, '#ff6b57');
}
export function flash2d(g, x, y, k, now) { const f = Math.min(1, k / 100); disc(g, x, y, 60 + 60 * f, `rgba(255,255,255,${0.3 + 0.5 * f})`); ring(g, x, y, 700 * (1 - f) + 60, '#fff', 4 + 5 * f); for (let j = 0; j < 10; j++) { const a = j * 0.628 + now / 700; g.strokeStyle = '#ffffffcc'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30); g.lineTo(x + Math.cos(a) * (60 + 150 * f), y + Math.sin(a) * (60 + 150 * f)); g.stroke(); } }
export function ticket2d(g, x, y, now) { g.save(); g.translate(x, y); g.rotate(now / 170); box(g, -9, -13, 18, 26, 2, '#fff3c4'); box(g, -9, -13, 18, 6, 1, '#d8302a'); for (let i = 0; i < 3; i++) box(g, -6, -3 + i * 5, 12 - i * 3, 2, 0, '#8a6a20'); g.restore(); }
export function blast2d(g, x, y, a, life) { g.save(); g.lineCap = 'round'; g.globalAlpha = Math.min(1, life * 1.6); for (let j = 0; j < 4; j++) { g.strokeStyle = j % 2 ? '#fff6d0' : '#ffb03a'; g.lineWidth = 10 * life + 2; g.beginPath(); g.arc(x, y, 60 + (1 - life + j * 0.12) * 460, a - 0.55, a + 0.55); g.stroke(); } g.restore(); }

// Par-dessus l'image, dans les deux affichages : état des parties abîmées. to(x, y, hauteur) : place à l'écran ; q : taille.
export function roadMarks(g, { rd, me, now, q, to }) {
  const [, , stopped, parts] = rd; g.save(); g.textAlign = 'center'; g.lineJoin = 'round';
  for (const [i, [hp, open, fix]] of parts.entries()) {
    if (hp > 85 && !fix) continue; const s = SPOTS[i], [x, y] = to(s.x, s.y, 0), out = open || i === PART.engine && stopped, near = me && Math.hypot(me.x - s.x, me.y - s.y) < REPAIR.r, w = 78 * q, top = y + 26 * q, c = fix ? '#5fe08f' : out ? '#ff7a60' : '#ffb347';
    box(g, x - w / 2 - 3 * q, top - 3 * q, w + 6 * q, 14 * q, 7 * q, '#161b2cd9'); if (hp > 0) box(g, x - w / 2, top, Math.max(8 * q, w * hp / 100), 8 * q, 4 * q, c);
    const say = (t, v, size, color) => { g.font = `800 ${Math.round(size * q)}px ${FONT}`; g.lineWidth = 4 * q; g.strokeStyle = '#161b2c'; g.strokeText(t, x, v); g.fillStyle = color; g.fillText(t, x, v); };
    say(fix ? near ? 'Reste là !' : 'Réparation…' : out ? `${PARTS[i]} : à réparer !` : `${PARTS[i]} : ${hp} %`, top + 28 * q, out && !fix ? 17 : 14, out && !fix && now % 600 < 300 ? '#fff' : fix ? '#a8ffcb' : c);
  }
  g.restore();
}
// Aveuglé par le flash : tout blanc, puis l'image revient par les bords.
export function dazzle(g, W, H, k) { if (k <= 0) return; g.save(); const a = Math.min(1, k * 1.5), s = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.hypot(W, H) * 0.55); s.addColorStop(0, `rgba(255,255,255,${a})`); s.addColorStop(1, `rgba(255,255,255,${a * 0.82})`); g.fillStyle = s; g.fillRect(0, 0, W, H); g.restore(); }

// Bandeau du danger en cours : [clé de l'icône, titre, consigne, secondes ou reste, part du temps restant].
export function roadAlert(rd) {
  if (!rd) return null; const [, , stopped, parts, d] = rd, t = d ? d[1] / 100 : 0;
  if (stopped) { const hp = parts[PART.engine][0]; return ['engine', 'Moteur en panne !', "Le camion est arrêté et les zombies rappliquent. Va réparer le moteur, à l'avant.", `${Math.min(99, Math.round(hp / REPAIR.start))} %`, hp / 100 / REPAIR.start]; }
  if (d?.[0] === DANGER.bridge && t < 1.1) return ['bridge', 'Pont bas !', "Le camion doit passer sous l'arche verte !", t < 0 ? `${Math.ceil(-t)} s` : '', Math.max(0, -t / RISK.bridge.warn)];
  if (d?.[0] === DANGER.bend) return ['bend', `Virage à ${d[2] > 0 ? 'gauche' : 'droite'} !`, `Au volant, contre-braque ! À l'arrière, éloigne-toi du bord rouge${parts[d[2] > 0 ? PART.right : PART.left][1] ? ' : il est cassé, on tombe !' : '.'}`, t < 0 ? `${Math.ceil(-t)} s` : '', t < 0 ? -t / RISK.bend.warn : 1 - t / RISK.bend.last];
  if (d?.[0] === DANGER.block) return ['block', 'Barrage droit devant !', "Tirez dessus depuis l'avant, ou doublez-le par le côté !", `${Math.max(0, Math.ceil(RISK.block.warn - t))} s`, d[3] / 100];
  return null;
}
