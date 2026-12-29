// La tournée de livraison à plat : la route qui défile, le camion, les dangers ; et, pour les deux affichages, les repères écrits par-dessus l'image.
import { WORLD } from '../src/shared.js';
import { BED, TRUCK, MAPS, ROUTE } from '../src/maps.js';
import { DANGER, RISK, PART, PARTS, SPOTS, REPAIR, laneX, bridgeY } from '../src/road.js';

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
// Vue fixe, pour la vignette du menu.
export function roadGround2d(g) { for (let y = 0; y < WORLD.h; y += REP) g.drawImage(landPicture(), 0, y); truck(g); }

export function road2d(g, rd, bend, now) {
  const [off, , stopped, parts, d] = rd; g.fillStyle = '#7bb35e'; g.fillRect(-800, -300, WORLD.w + 1600, WORLD.h + 600);
  g.save(); if (bend) g.transform(1, 0, -bend * 0.25, 1, bend * 200, 0); for (let y = -REP + off % REP - REP; y < WORLD.h + REP; y += REP) g.drawImage(landPicture(), 0, y); g.restore();
  g.drawImage(truckPicture(), 950, 280);
  for (const [i, [hp, open]] of parts.entries()) { // ridelles
    if (i === PART.engine) continue; const flat = i === PART.rear, x = i === PART.right ? right : BED.x - 9, y = flat ? bottom : BED.y, w = flat ? BED.w : 9, h = flat ? 9 : BED.h;
    if (!open) box(g, flat ? BED.x : x, y, w, h, 2, hp > 60 ? '#e2ddcd' : now % 500 < 250 ? '#ffb347' : '#cfc9b8'); else for (let u = 0; u < 5; u++) box(g, flat ? BED.x + u * 96 : x, flat ? y : y + u * 152, flat ? 16 : 9, flat ? 9 : 24, 1, '#ff5a3c');
  }
  const bad = 1 - parts[PART.engine][0] / 100; if (bad > 0.3) for (let j = 0; j < 9; j++) { const f = (now / 1100 + j / 9) % 1; g.globalAlpha = (1 - f) * 0.7; disc(g, MID + Math.sin(j * 5) * 40, 420 + f * (stopped ? -90 : 130), 10 + f * 34 * bad, stopped ? '#3c3a3f' : '#9a989c'); } g.globalAlpha = 1;
  for (const [i, [hp, open, fix]] of parts.entries()) if (hp <= 85 || fix) { const { x, y } = SPOTS[i]; disc(g, x, y, REPAIR.r, open ? '#ff5a3c33' : '#ffb34733'); disc(g, x, y, REPAIR.r * hp / 100, '#3fe08a55'); ring(g, x, y, REPAIR.r, fix ? '#9dffc8' : open ? '#ff5a3c' : '#ffb347', 4, fix ? null : [14, 9], now / 40); }
  if (!d) return; const t = d[1] / 100, blink = 0.5 + 0.5 * Math.sin(now / 90), w = BED.w / RISK.lanes;
  if (d[0] === DANGER.bridge && t < 1.3) for (let i = 0; i < RISK.lanes; i++) { const safe = i === d[2], x = laneX(i); g.globalAlpha = safe ? 0.35 : 0.2 + 0.2 * blink; g.fillStyle = safe ? '#1fd07a' : '#ff2a20'; g.fillRect(x - w / 2 + 3, BED.y, w - 6, BED.h); g.globalAlpha = 1; if (safe) for (let y = 0; y < 5; y++) ring(g, x, BED.y + 64 + y * 128, 32 + 4 * blink, '#d9ffe8', 4); }
  if (d[0] === DANGER.bend) for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { const f = (now / 700 + i / 3) % 1, x = MID + d[2] * (f - 0.5) * BED.w * 0.9, y = BED.y + 80 + j * 160; g.save(); g.globalAlpha = Math.sin(f * Math.PI); g.translate(x, y); g.scale(d[2], 1); g.strokeStyle = t < 0 ? '#ffd23f' : '#ff7a30'; g.lineWidth = 13; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-14, -26); g.lineTo(12, 0); g.lineTo(-14, 26); g.stroke(); g.restore(); }
  if (d[0] === DANGER.bend) { g.globalAlpha = 0.4 + 0.4 * blink; box(g, d[2] > 0 ? right - 16 : BED.x, BED.y, 16, BED.h, 0, '#ff2a20'); g.globalAlpha = 1; }
  if (d[0] === DANGER.block) { g.globalAlpha = 0.15 + 0.15 * blink; box(g, BED.x, BED.y, BED.w, 170, 0, '#ffb347'); g.globalAlpha = 1; }
}
// Le pont passe au-dessus de tout le monde : dessiné en dernier.
export function bridge2d(g, d) {
  if (d?.[0] !== DANGER.bridge) return; const y = bridgeY(d[1] / 100), w = BED.w / RISK.lanes; if (y < -300 || y > WORLD.h + 300) return;
  g.globalAlpha = 0.93; box(g, MID - 1000, y - 70, 2000, 110, 0, '#b9b3a6'); box(g, MID - 1000, y - 78, 2000, 14, 0, '#99938a'); g.globalAlpha = 1;
  for (let i = 0; i < RISK.lanes; i++) { const x = laneX(i) - w / 2; if (i === d[2]) { box(g, x + 3, y - 70, w - 6, 110, 0, '#1fd07a99'); continue; } for (let u = 0; u < 8; u++) box(g, x + u * w / 8, y + 8, w / 8, 36, 0, u % 2 ? '#ff5340' : '#fff'); }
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
  if (d?.[0] === DANGER.bridge && t < 1.1) return ['bridge', 'Pont bas !', 'Cours dans le couloir vert !', t < 0 ? `${Math.ceil(-t)} s` : '', Math.max(0, -t / RISK.bridge.warn)];
  if (d?.[0] === DANGER.bend) return ['bend', `Virage à ${d[2] > 0 ? 'gauche' : 'droite'} !`, `Tout le monde est poussé vers la ${d[2] > 0 ? 'droite' : 'gauche'}. Éloigne-toi du bord rouge${parts[d[2] > 0 ? PART.right : PART.left][1] ? ' : il est cassé, on tombe !' : '.'}`, t < 0 ? `${Math.ceil(-t)} s` : '', t < 0 ? -t / RISK.bend.warn : 1 - t / RISK.bend.last];
  if (d?.[0] === DANGER.block) return ['block', 'Barrage droit devant !', "Va à l'avant : tes armes le visent. Détruisez-le avant le choc !", `${Math.max(0, Math.ceil(RISK.block.warn - t))} s`, d[3] / 100];
  return null;
}
