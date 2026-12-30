// Les armes propres à chaque carte, dans l'affichage simple : le dessin de l'icône sert d'objet, les zones et les éclats sont tracés.
import { LOOKS, LOOK_LIST, BULLET_FROM, DEVICE_FROM, TINTS } from '../src/looks.js';
import { UPGRADES } from '../src/upgrades.js';
import { drawingOf } from './icons.js';

const PIC = { staple: 'stapler', cup2: 'coffee', chair2: 'chair', postit2: 'postit', keycap: 'keyboard', mail2: 'mail', strapclip: 'strapper', pallet2: 'pallet', snow2: 'snowball', peas2: 'peas', thermo2: 'thermo', usb2: 'usb', disk2: 'disk', bottle2: 'bottle', wbomb: 'waterbomb', tray2: 'tray', ball2: 'ball', parcel2: 'parcel', tyre2: 'tyre', flare2: 'flare', nitro2: 'nitro', medkit2: 'medkit', plant2: 'plant', heater2: 'heater', penguin2: 'penguin', robot2: 'antivirus', pigeon2: 'pigeon', scooter2: 'scooter', forklift2: 'forklift', camera2: 'camera', cone2: 'cones', clock2: 'timebomb', trap2: 'beartrap', cuckoo2: 'cuckoo', icicle2: 'icicle', table2: 'meeting', glass2: 'hourglass', rocket: 'gps' };
const SIZE = { forklift2: 92, scooter2: 62, table2: 74, heater2: 58, pallet2: 60, chair2: 46, plant2: 60, tyre2: 44, glass2: 56, clock2: 46, penguin2: 46, robot2: 48, orb: 40, staple: 18, keycap: 22, postit2: 22, mail2: 26, icicle2: 50 };
const SWUNG = ['mouse', 'cutter', 'fish', 'umbrella', 'whip', 'wiper', 'pendulum', 'clocker', 'torch', 'pickaxe'];
const pics = new Map(), TAU = Math.PI * 2;
function pic(key) { let i = pics.get(key); if (!i) { i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(drawingOf(key)); pics.set(key, i); } return i.complete && i.naturalWidth ? i : null; }
const disc = (g, x, y, r, c, a = 1) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fill(); g.globalAlpha = 1; };
const ring = (g, x, y, r, c, w = 3, a = 1) => { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.stroke(); g.globalAlpha = 1; };
function stamp(g, key, x, y, size, turn = 0, l = LOOKS[key]) {
  const i = PIC[key] && pic(PIC[key]); if (PIC[key] && !i) return; g.save(); g.translate(x, y); g.rotate(turn);
  if (i) g.drawImage(i, -size / 2, -size / 2, size, size);
  else { g.fillStyle = l.c; g.strokeStyle = '#20262b'; g.lineWidth = 1.5; g.beginPath(); if (l.glow) g.arc(0, 0, size / 3, 0, TAU); else { g.moveTo(size * 0.5, 0); g.lineTo(-size * 0.4, -size * 0.16); g.lineTo(-size * 0.4, size * 0.16); g.closePath(); } g.fill(); g.stroke(); }
  g.restore();
}
export function bullet2d(g, [id, , , a, kind, size], x, y, now, side) {
  const key = LOOK_LIST[kind - BULLET_FROM], l = LOOKS[key]; if (!l) return; const lob = !side && ['cup2', 'nitro2', 'peas2', 'usb2', 'parcel2', 'medkit2', 'flare2'].includes(key);
  const s = key === 'pea' ? 13 : l.grow ? 14 + size * 1.5 : SIZE[key] ?? 32, up = lob ? size * 0.6 : 0; if (lob) disc(g, x, y, 11, '#000000', 0.25);
  if (key === 'pea') { disc(g, x, y, 6.5, '#20262b'); disc(g, x, y, 5, '#6fce4a'); return; }
  if (l.spark) { disc(g, x, y, 44 + 6 * Math.sin(now / 60), l.c, 0.35); disc(g, x, y, 20, '#ffffff'); return; }
  if (l.trail) { g.globalAlpha = 0.7; g.strokeStyle = l.trail; g.lineWidth = 4; g.beginPath(); g.moveTo(x - Math.cos(a) * 40, y - Math.sin(a) * 40); g.lineTo(x, y); g.stroke(); g.globalAlpha = 1; }
  stamp(g, key, x, y - up, s, l.spin ? now / 130 * l.spin + id : PIC[key] && key !== 'staple' ? 0 : a);
}
// Zones et barrières, sous les personnages.
export function ground2d(g, [id, x, y, kind, a, size], now, side) {
  const key = LOOK_LIST[kind - DEVICE_FROM], l = LOOKS[key]; if (!l) return; const r = size;
  if (l.s === 'zone') {
    if (r < 3) return; if (side) { g.globalAlpha = 0.7; g.fillStyle = l.c; g.fillRect(x - r, y + 10, r * 2, 7); g.globalAlpha = 1; return; }
    disc(g, x, y, r, l.c, Math.min(0.75, l.a ?? 0.6)); ring(g, x, y, r, '#ffffff', 2, 0.35);
    if (l.p) for (let j = 0; j < 6; j++) { const f = (now / 1000 + j / 6 + id * 0.37) % 1, d = r * Math.sqrt((j * 0.618 + 0.1) % 1); disc(g, x + Math.sin(j * 2.4 + id) * d, y + Math.cos(j * 2.4 + id) * d - f * 30, 7 * (1 - f), l.p === 'mix' ? ['#ffd21f', '#48d77c', '#3f8fd8', '#d0487f'][j % 4] : l.p === 'fire' ? '#ff9a3a' : l.p, 0.85); }
  } else if (l.s === 'ring') { ring(g, x, y, r, '#ff6a1a', 13, 0.55); ring(g, x, y, r, '#ffd04a', 5, 0.8); }
  else if (l.s === 'wall') {
    g.save(); g.translate(x, y); g.rotate(a); const n = Math.max(3, Math.round(r / 26)), w = r / n;
    if (key === 'flames') { for (let i = 0; i < n * 2; i++) disc(g, -r / 2 + (i + 0.5) * w / 2, Math.sin(now / 90 + i * 2) * 5, 10, i % 3 ? '#ff7a2a' : '#ffd04a', 0.85); }
    else for (let i = 0; i < n; i++) { g.fillStyle = l.c; g.strokeStyle = '#20262b'; g.lineWidth = 2; const h = key === 'belt2' ? 44 : 22; g.fillRect(-r / 2 + i * w + 1, -h / 2, w - 2, h); g.strokeRect(-r / 2 + i * w + 1, -h / 2, w - 2, h); if (key === 'belt2') { const m = -r / 2 + (i + (now / 260) % 1) * w; g.strokeStyle = '#f0a020'; g.beginPath(); g.moveTo(m, -9); g.lineTo(m + 8, 0); g.lineTo(m, 9); g.stroke(); } }
    g.restore();
  } else if (l.zone) { disc(g, x, y, r, l.c, 0.22); ring(g, x, y, r, l.c, 3, 0.8); } else if (l.bite) ring(g, x, y, r, l.c, 2, 0.4);
}
export const stands = kind => LOOKS[LOOK_LIST[kind - DEVICE_FROM]]?.s === 'prop';
export function prop2d(g, [id, x, y, kind, a, size, done], now) {
  const key = LOOK_LIST[kind - DEVICE_FROM], l = LOOKS[key]; if (!l) return; if (!size && key !== 'icicle2' && l.r === 0) return;
  const fall = key === 'icicle2' && !size ? 220 * Math.max(0, 1 - done / 100) : 0, h = (l.h ?? 0) * 24 + (l.bob ? Math.sin(now / 170 + id) * 4 : 0) + fall; if (h) disc(g, x, y, 13, '#000000', 0.25); if (fall) ring(g, x, y, 40, '#7fd8ff', 3, 0.8);
  const s = SIZE[key] ?? 40; g.save(); if (Math.cos(a) < 0 && (l.walk || key === 'scooter2' || key === 'forklift2' || key === 'pigeon2')) { g.translate(x * 2, 0); g.scale(-1, 1); } stamp(g, key, x, y - s * 0.25 - h, s, l.shake ? Math.sin(now / 22) * 0.12 : 0); g.restore();
}
// Éclats : onde, trait, jet, colonne, alarme. life : de 0,3 à 0.
export function effect2d(g, f, life) {
  const o = Math.min(1, life / 0.2), k = 1 - life / 0.3;
  if (f[0] === 'o') { const c = TINTS[f[4]]; ring(g, f[1], f[2], f[3] * (0.3 + 0.7 * k), c, 7, 1 - k); disc(g, f[1], f[2], f[3] * (0.4 + 0.6 * k), c, (1 - k) * 0.3); }
  else if (f[0] === 'l') { g.lineCap = 'round'; for (const [w, c, a] of [[f[6] * 2.2, TINTS[f[5]], 0.6], [f[6] * 0.8, '#ffffff', 0.9]]) { g.globalAlpha = a * o; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(f[1], f[2]); g.lineTo(f[3], f[4]); g.stroke(); } g.lineCap = 'butt'; }
  else if (f[0] === 'w') { const [, x, y, a, r, half, t, blade] = f, h = Math.min(half, Math.PI), key = UPGRADES[blade]?.key; if (SWUNG.includes(key)) { const q = Math.min(1, k * 1.1), b = h > 3 ? a + q * TAU : a + h * (2 * q - 1), i = pic(key); if (i && q < 1) g.drawImage(i, x + Math.cos(b) * r * 0.6 - 21, y + Math.sin(b) * r * 0.6 - 21, 42, 42); } for (const [q, c, al] of [[r, TINTS[t], 0.4], [r * (0.45 + 0.55 * k), '#ffffff', 0.25]]) { g.globalAlpha = al * o; g.fillStyle = c; g.beginPath(); if (h < 3) g.moveTo(x, y); g.arc(x, y, q, a - h, a + h); g.fill(); } }
  else if (f[0] === 'e') { const [, x, w, up, y] = f; g.globalAlpha = 0.3 * o; g.fillStyle = '#b48cff'; g.fillRect(x - w, 600, w * 2, (up === 1 ? y : 1400) - 600); g.globalAlpha = o; for (let j = 0; j < 12; j++) { const u = (j * 0.37 + (up ? 1 - k : k)) % 1; g.fillStyle = up ? '#d9c8ff' : '#d8a860'; g.fillRect(x + ((j * 0.618) % 1 * 2 - 1) * w - 9, 620 + u * 760, 18, up ? 26 : 13); } }
  else if (f[0] === 'a2') { const [, x, y, all] = f; g.globalAlpha = 0.5 * o; g.fillStyle = '#ff5a4a'; for (const v of all ? [0, 185, 370, 555, 740] : [0]) g.fillRect(400, (all ? 1362 - v : y) - 60, 1600, 60); ring(g, x, y, 60 + 260 * k, '#ff5a4a', 8, o); }
  else return false; g.globalAlpha = 1; return true;
}
