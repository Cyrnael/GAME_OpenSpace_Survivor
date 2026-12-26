// Introduction de la chambre froide vue à plat, et le gros plan sur l'écran du PDA, commun aux affichages 2D et 3D.
import { scene, GATE, EXIT, MAN, BLOCKS } from '../src/story-cold.js';
import { iceBlock2d, parka2d } from './cold.js';

const FONT = '"Segoe UI",system-ui,sans-serif';
const box = (g, x, y, w, h, r, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const disc = (g, x, y, r, fill) => { g.fillStyle = fill; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.fill(); };
const text = (g, t, x, y, size, color, weight = 800) => { g.font = `${weight} ${Math.round(size)}px ${FONT}`; g.textAlign = 'center'; g.fillStyle = color; g.fillText(t, x, y); };

// PDA durci qui monte du bas de l'écran : « Lecture… », puis « PRODUIT PÉRIMÉ ».
export function pdaCloseUp(g, { k, read, age }, W, H) {
  const s = Math.max(0.62, Math.min(W / 900, H / 560, 1.3)), w = 270 * s, h = 400 * s, x = 30 * s, y = H - (h * 0.82) * k;
  g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(0.06 + (read && age < 0.35 ? Math.sin(age * 70) * 0.02 : 0)); g.translate(-w / 2, -h / 2);
  box(g, 6 * s, 10 * s, w, h, 30 * s, '#0b0e1855'); for (const [u, v] of [[-8, -8], [w / s - 32, -8], [-8, h / s - 32], [w / s - 32, h / s - 32]]) box(g, u * s, v * s, 40 * s, 40 * s, 14 * s, '#f0a020');
  box(g, 0, 0, w, h, 26 * s, '#20262b'); box(g, 14 * s, 14 * s, w - 28 * s, h - 28 * s, 16 * s, '#343c43'); box(g, 24 * s, 26 * s, w - 48 * s, 210 * s, 8 * s, read ? (age % 0.5 < 0.3 ? '#d8302a' : '#a81d18') : '#0c3a52');
  const c = w / 2; if (read) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(c, 46 * s); g.lineTo(c + 40 * s, 112 * s); g.lineTo(c - 40 * s, 112 * s); g.fill(); text(g, '!', c, 106 * s, 48 * s, '#d8302a'); text(g, 'PRODUIT', c, 156 * s, 38 * s, '#fff'); text(g, 'PÉRIMÉ', c, 196 * s, 38 * s, '#fff'); text(g, 'depuis 2019', c, 223 * s, 19 * s, '#ffd9d4', 600); }
  else { text(g, 'Lecture…', c, 74 * s, 30 * s, '#9fe9ff'); for (let i = 0, u = 52; u < 214; i++) { const b = [9, 4, 6, 3][i % 4]; box(g, u * s, 100 * s, b * s, 84 * s, 0, '#e6faff'); u += b + 5; } box(g, 40 * s, (112 + 28 * Math.sin(age * 12)) * s + 26 * s, w - 80 * s, 4 * s, 0, '#ff3a20'); }
  for (let i = 0; i < 9; i++) box(g, (50 + i % 3 * 60) * s, (256 + (i / 3 | 0) * 42) * s, 48 * s, 30 * s, 7 * s, i === 4 ? '#ffc917' : '#dfe5e9');
  g.restore();
}

export function coldTale2d(g, t, W, H, team, { person2d, employee2d, common2d, duck }) {
  const o = scene(t), [cx, , cz, far] = o.cam, near = Math.max(1, Math.min(2.3, 17 / far)), low = o.inside ? 0.6 + (near - 1) * 0.1 : 0.76, // la vue se rapproche en même temps que la caméra 3D
    z = o.inside ? Math.min(W / 16.6, H / 9.6) * near : Math.min(W / 13.5, H / 9.9), jolt = Math.sin(t * 80) * 5 * o.shake;
  const X = x => W / 2 + (x - cx) * z + jolt, Y = (d, y = 0) => H * low + (d - (o.inside ? cz : 2.4)) * z * 0.8 - y * z, r = z * 0.5, { w, h } = GATE, things = [];
  const door = (x, d, slid) => { const u = X(x - w / 2 - slid * (w + 0.1)); box(g, u, Y(d, h), w * z, h * z, 4, '#f6fafc'); box(g, u + z * 0.2, Y(d, h - 0.25), (w - 0.4) * z, (h - 0.7) * z, 3, '#e3ecf2'); for (let j = 0; j < 8; j++) box(g, u + j * w / 8 * z, Y(d, 0.3), w / 8 * z, z * 0.22, 0, j % 2 ? '#20262b' : '#f2c21f'); return u; };
  const lever = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); box(g, -z * 0.08, -z * 0.42, z * 0.16, z * 0.84, z * 0.06, '#d8302a'); disc(g, 0, -z * 0.34, z * 0.09, '#e8f8ff'); disc(g, z * 0.02, z * 0.2, z * 0.08, '#e8f8ff'); g.restore(); };
  const snow = (d, from, to, skip) => { for (let u = from, i = 0; u < to; u += 0.55, i++) if (!skip?.(u)) { g.fillStyle = i % 3 ? '#fff' : '#dff0fa'; g.beginPath(); g.ellipse(X(u), Y(d), z * 0.42, z * (0.14 + i % 3 * 0.05), 0, 0, 7); g.fill(); } };
  const chick = () => { const d = o.duck, right = Math.sin(d.yaw) >= 0, x = X(d.x), y = Y(d.z, d.y + 0.3), q = r * 0.85; g.save(); g.translate(x, y); g.rotate((right ? 1 : -1) * d.pitch); duck(0, 0, q, right, true, t * 20); g.scale(right ? 1 : -1, 1); g.translate(q * 0.5, -q * 0.82); g.rotate(-0.1); g.fillStyle = '#e8485a'; g.beginPath(); g.arc(0, 0, q * 0.5, Math.PI, 0); g.fill(); box(g, -q * 0.56, -q * 0.1, q * 1.12, q * 0.22, q * 0.1, '#fff'); disc(g, 0, -q * 0.56, q * 0.18, '#fff'); g.restore(); if (d.dizzy) for (let j = 0; j < 4; j++) text(g, '★', x + Math.cos(t * 5 + j * 1.57) * q * 1.1, y - q * 1.9 + Math.sin(t * 5 + j * 1.57) * q * 0.3, q * 0.7, '#ffd83a'); };
  const crew = () => { for (const [i, p] of team.entries()) { const c = o.crew(i); things.push([c.z, () => { const x = X(c.x), y = Y(c.z) - r - o.scare * Math.abs(Math.sin(t * 9 + i)) * r * 0.5, right = Math.sin(c.yaw) >= 0; employee2d(x, y, r, p.color, p.job, c.walk, right); for (let j = 0; j < 2; j++) { g.strokeStyle = '#0003'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - r * 0.68, y + r * (0.05 + j * 0.35)); g.lineTo(x + r * 0.68, y + r * (0.05 + j * 0.35)); g.stroke(); } box(g, x - r * 0.6, y - r * 0.36, r * 1.2, r * 0.26, r * 0.13, '#f3e7d2'); }]); } };
  g.fillStyle = '#dcebf4'; g.fillRect(0, 0, W, H);
  if (!o.inside) {
    box(g, 0, 0, W, Y(0), 0, '#e2edf4'); box(g, 0, Y(0, 0.4), W, z * 0.4, 0, '#a9cfe4'); box(g, 0, Y(0), W, H, 0, '#8b97a1'); box(g, 0, Y(3.4), W, z * 0.2, 0, '#f2c21f');
    box(g, X(-w / 2 - 0.2), Y(0, h + 0.2), (w + 0.4) * z, (h + 0.2) * z, 3, '#2f86c4'); box(g, X(-w / 2), Y(0, h), w * z, h * z, 0, '#bfe4f7'); box(g, X(-w / 2), Y(0, 0.7), w * z, z * 0.7, 0, '#d9eff9');
    g.save(); g.beginPath(); g.rect(X(-w / 2), Y(0, h), w * z, h * z); g.clip(); for (const [i, p] of team.entries()) { const c = o.crew(i); if (c.z <= 0) employee2d(X(c.x), Y(c.z * 0.3) - r, r * 0.9, p.color, p.job, c.walk, i % 2 === 0); } g.restore();
    const u = door(0, 0, o.door); lever(u + z * 0.4, Y(0, 1.35), 0); snow(0.1, -2.4, 2.6);
    box(g, X(-3.2), Y(0, 4.75), 6.4 * z, z, 4, '#2f86c4'); text(g, 'CHAMBRE FROIDE', X(0), Y(0, 4), z * 0.66, '#fff'); box(g, X(2.2), Y(0, 2.85), 2.1 * z, 1.4 * z, 6, '#20262b'); box(g, X(2.3), Y(0, 2.75), 1.9 * z, 1.2 * z, 3, '#0c2233'); text(g, '−18\u00a0°C', X(3.25), Y(0, 1.98), z * 0.5, '#7fe9ff'); text(g, 'Température', X(3.25), Y(0, 2.46), z * 0.19, '#c9f3ff', 600); text(g, 'Fermeture auto.', X(3.25), Y(0, 1.68), z * 0.17, '#4bf08a', 600);
    crew(); if (o.duck.seen) things.push([o.duck.z, chick]); for (const [d, draw] of things.sort((a, b) => a[0] - b[0])) if (d > 0) draw();
    const c = o.crew(0); return { state: o, heads: { duck: [X(o.duck.x), Y(o.duck.z, 1.5)], team: [X(c.x), Y(c.z) - r * 3.2] } };
  }
  const back = EXIT.z - 0.4;
  box(g, 0, Y(back), W, H * 4, 0, '#a9d3ea'); for (let i = 0; i < 14; i++) { g.fillStyle = '#e4f7ff80'; g.beginPath(); g.ellipse(X((i * 0.618 % 1 - 0.5) * 16), Y(-5 + (i * 0.755 % 1) * 8), z * (0.6 + i % 3 * 0.3), z * 0.26, 0, 0, 7); g.fill(); }
  box(g, 0, 0, W, Y(back), 0, '#e2edf4'); box(g, 0, Y(back, 0.4), W, z * 0.4, 0, '#a9cfe4'); box(g, X(EXIT.x - w / 2 - 0.2), Y(back, h + 0.2), (w + 0.4) * z, (h + 0.2) * z, 3, '#2f86c4'); box(g, X(EXIT.x - w / 2), Y(back, h), w * z, h * z, 0, '#fff3d6');
  const edge = door(EXIT.x, back, o.door), f = o.handle?.k ?? 0; lever(edge + z * (0.4 + f * 0.4), Y(back + f * 1.2, 1.35 * (1 - f * f) + Math.sin(f * Math.PI) * 0.5 + 0.1), f * 1.7);
  { const x = X(-1.8), y = Y(-4.1, 2.5); box(g, x, y, 3.3 * z, 2.5 * z, 8, '#39434d'); box(g, x + z * 0.15, y + z * 0.1, 3 * z, 1.1 * z, 6, '#e9eef2'); for (let i = 0; i < 6; i++) box(g, x + z * (0.3 + i * 0.32), y + z * 0.2, z * 0.2, z * 0.7, 2, i % 2 ? '#ff6a1a' : '#ffa53a'); box(g, x, y + z * 1.25, 3.3 * z, z * 0.16, 2, '#ff8a1e'); box(g, x + z * 0.5, y + z * 1.6, 1.9 * z, z * 0.25, 3, '#ffb03a'); box(g, x + z * 0.6, y + z * 1.75, 1.7 * z, z * 0.8, 2, '#fff'); disc(g, x + 2.9 * z, y + 1.8 * z, z * 0.12, Math.sin(t * 9) > 0 ? '#ff3a20' : '#7a1c10'); for (let j = 0; j < 9; j++) { const q = (t / 1.7 + j / 9) % 1; g.globalAlpha = 0.55 * Math.sin(q * Math.PI); disc(g, x + z * (1.5 + Math.sin(j * 5 + t * 2)), y - q * z * 1.4, z * 0.24, '#8a7f7a'); } g.globalAlpha = 1; }
  snow(back + 0.2, -9, 10, u => Math.abs(u - EXIT.x) < w / 2 + 0.2);
  for (const [i, b] of BLOCKS.entries()) { const q = o.others, d = b.z + Math.cos(b.yaw) * q.step; things.push([d, () => { const x = X(b.x + Math.sin(b.yaw) * q.step), y = Y(d) - r; common2d(x, y, r, b.type, q.step ? t * 7 + i : 0, b.yaw > 0); if (!q.broke) iceBlock2d(g, x + q.tremble * z, y, r * 1.05, q.crack > 0.3); }]); }
  const m = o.man, mx = X(m.x), my = Y(m.z) - r * 1.1, R = r * 1.15;
  things.push([m.z, () => {
    person2d(mx, my, R, '#2f62ad', '#9fd0d8', null, m.walk, true, ['#e9f03a', '#dfe6ea', '#2f62ad']);
    for (const [i, u] of [0.4, 0.12].entries()) { const x = mx + u * R, y = my - R * 0.7; disc(g, x, y, R * 0.13, i < m.eyes ? '#ffe03a' : '#9fd0d8'); if (i < m.eyes) disc(g, x, y, R * 0.05, '#8a1c10'); else box(g, x - R * 0.12, y, R * 0.24, R * 0.05, 1, '#2f5560'); } // un œil, puis deux
    g.fillStyle = '#c9f0ff'; for (const u of [0.18, 0.3]) { g.beginPath(); g.moveTo(mx + R * (u - 0.05), my - R * 0.45); g.lineTo(mx + R * (u + 0.05), my - R * 0.45); g.lineTo(mx + R * u, my - R * 0.1); g.fill(); }
    if (m.arms === 'zombie' || m.arms.l < -0.5) for (const v of [-0.1, 0.15]) { box(g, mx + R * 0.4, my + R * v, R * 0.75, R * 0.22, R * 0.1, '#2f62ad'); disc(g, mx + R * 1.2, my + R * (v + 0.11), R * 0.15, '#e8872a'); }
    if (o.ice.top) iceBlock2d(g, mx + o.ice.tremble * z, my, R * 1.05, o.ice.crack > 0.2); else if (o.ice.base) { g.fillStyle = '#8fdcff88'; g.strokeStyle = '#e6fbff'; g.lineWidth = 3; g.beginPath(); g.roundRect(mx - R * 1.4, my + R * 0.1, R * 2.8, R * 1.2, 6); g.fill(); g.stroke(); }
    g.save(); g.translate(mx + R * 0.15, my - R * 1.42); g.rotate(-0.08); box(g, -R * 0.85, -R * 0.42, R * 1.7, R * 0.8, 2, '#fffdf2'); box(g, -R * 0.85, -R * 0.42, R * 1.7, R * 0.1, 0, '#d8302a'); text(g, 'À consommer', 0, -R * 0.04, R * 0.23, '#14181b'); text(g, 'avant 2019', 0, R * 0.25, R * 0.25, '#14181b'); g.restore();
  }]);
  const p = o.mate, px = X(p.x + 0.25), py = Y(p.z) - r * 1.1, right = Math.sin(p.yaw) >= 0, hx = o.pda || (p.hurt && t < 20.8) ? mx + R * 1.05 : px + (right ? 1 : -1) * R, hy = my - R * 0.35;
  things.push([p.z, () => {
    if (p.sick) return common2d(px, py, R, 0, p.walk || t * 7, right);
    if (o.pda || (p.hurt && t < 20.8)) { g.strokeStyle = '#d6453a'; g.lineCap = 'round'; g.lineWidth = R * 0.34; g.beginPath(); g.moveTo(px - R * 0.5, py + R * 0.05); g.lineTo(hx + R * 0.1, hy); g.stroke(); g.lineCap = 'butt'; disc(g, hx, hy, R * 0.2, '#2b3440'); }
    person2d(px, py, R, '#2c3646', '#f0bd95', null, p.walk, right, []); parka2d(g, px, py, R, 0, right, true);
    if (o.pda) { box(g, hx - R * 0.18, hy - R * 0.55, R * 0.36, R * 0.62, 3, '#20262b'); box(g, hx - R * 0.12, hy - R * 0.48, R * 0.24, R * 0.28, 1, '#7fd8ff'); }
  }]);
  if (o.duck.seen) things.push([o.duck.z, chick]); crew();
  for (const [, draw] of things.sort((a, b) => a[0] - b[0])) draw();
  for (const s of o.shards) for (let j = 0; j < 12; j++) { const a = j * 2.4 + s.x, d = 0.5 + s.k * (1 + j % 4 * 0.5); g.save(); g.translate(X(s.x + Math.cos(a) * d), Y(s.z + Math.sin(a) * d * 0.8, Math.max(0.08, s.y + (j % 5 - 1) * 0.25 + s.k * 1.6 - s.k * s.k * (s.y + 2.4)))); g.rotate(a + s.k * 9); const q = z * (0.12 + j % 4 * 0.06); box(g, -q / 2, -q / 2, q, q * 0.8, 2, j % 2 ? '#d6f4ff' : '#8fdcff'); g.restore(); }
  if (o.drop) { const { k } = o.drop; g.save(); g.translate(hx + k * z * 0.5, Y(p.z + k * 0.7, 1.5 * (1 - k * k))); g.rotate(k * 4); box(g, -R * 0.18, -R * 0.3, R * 0.36, R * 0.62, 3, '#20262b'); box(g, -R * 0.12, -R * 0.24, R * 0.24, R * 0.28, 1, '#ff4a3a'); g.restore(); }
  if (o.pinch !== null) for (let j = 0; j < 9; j++) { const q = j * 0.698, d = z * (0.2 + o.pinch * 0.5); disc(g, hx + Math.cos(q) * d, hy + Math.sin(q) * d, r * 0.14 * (1 - o.pinch), j % 2 ? '#ffe14d' : '#ff5a3c'); }
  if (o.slam !== null) { g.globalAlpha = 1 - o.slam; for (let j = 0; j < 12; j++) disc(g, X(EXIT.x - 1.5 + j * 0.27), Y(back + 0.3 + o.slam, j * 7 % 5 * 0.5), z * 0.2, '#fff'); g.globalAlpha = 1; }
  for (let j = 0; j < 40; j++) disc(g, (j * 0.7548 % 1) * W + Math.sin(t * 1.4 + j) * 14, ((t / 5 + j * 0.618) % 1) * H, 2.4, '#ffffffd0');
  const c = o.crew(0); return { state: o, heads: { duck: [X(o.duck.x), Y(o.duck.z, 1.6)], mate: [px, py - R * 1.7], team: [X(c.x), Y(c.z) - r * 3.2] } };
}
