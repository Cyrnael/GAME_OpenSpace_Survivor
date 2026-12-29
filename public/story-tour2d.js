// « L'ascenseur » sans la 3D : la cabine vue de face. Et, pour les deux affichages, l'écran « Veuillez prendre l'escalier ».
import { CAGE, CROWD, SILL, PRESSES } from '../src/story-tour.js';

const FONT = '"Segoe UI",system-ui,sans-serif', box = (g, x, y, w, h, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }, disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.fill(); };
const text = (g, t, x, y, size, c, w = 800) => { g.font = `${w} ${Math.round(size)}px ${FONT}`; g.textAlign = 'center'; g.fillStyle = c; g.fillText(t, x, y); };
export function stairsCloseUp(g, { k, age }, W, H) {
  const s = Math.min(W / 820, H / 560, 1.35), w = 640 * s, h = 300 * s; g.save(); g.globalAlpha = Math.min(1, k * 1.3); g.translate(W / 2, H * 0.36); g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); g.translate(-w / 2, -h / 2);
  box(g, 6 * s, 14 * s, w, h, '#05081a88', 20 * s); box(g, -10 * s, -10 * s, w + 20 * s, h + 20 * s, '#b9994f', 22 * s); box(g, 0, 0, w, h, '#14171d', 14 * s);
  const on = age % 1 < 0.72 || age > 1.6; text(g, 'ASCENSEUR EN PANNE', w / 2, 62 * s, 30 * s, on ? '#ff6b57' : '#5a2a24'); text(g, 'Veuillez prendre', w / 2, 132 * s, 52 * s, '#ffb52e'); text(g, 'l\'escalier', w / 2, 190 * s, 52 * s, '#ffb52e');
  g.strokeStyle = '#ffb52e'; g.lineWidth = 7 * s; g.lineJoin = 'miter'; g.beginPath(); for (let i = 0; i < 6; i++) { g.lineTo((180 + i * 46) * s, (270 - i * 10) * s); g.lineTo((226 + i * 46) * s, (270 - i * 10) * s); } g.stroke(); const f = (age * 0.7) % 1, x = 190 + f * 90, y = 262 - Math.floor(f * 90 / 46) * 10 - 8; disc(g, x * s, (y - 28) * s, 8 * s, '#fff'); g.strokeStyle = '#fff'; g.lineWidth = 6 * s; g.beginPath(); g.moveTo(x * s, (y - 19) * s); g.lineTo(x * s, (y - 4) * s); g.stroke(); g.restore();
}
export function liftTale2d(g, tale, t, W, H, team, { employee2d, common2d, duck }) {
  const o = tale.scene(t), cx = o.near ? 0.7 : 0, z = Math.min(W / 9, H / 5.4) * (o.near ? 1.12 : o.zombies !== null ? 1.08 : 1), jolt = Math.sin(t * 80) * 6 * o.shake, { half, high, back, door } = CAGE, heads = {}, r = z * 0.42;
  const X = x => W / 2 + (x - cx) * z + jolt, Y = (y, d = 0) => H * 0.78 - y * z + (d - back) * z * 0.16, bar = (x, y, w, h, c, q = 0) => box(g, X(x - w / 2), Y(y + h), w * z, h * z, c, q);
  g.fillStyle = '#171b24'; g.fillRect(0, 0, W, H); bar(0, 0, half * 2, high, '#7a4b33');
  g.save(); g.beginPath(); g.rect(X(-door), Y(3), door * 2 * z, 3 * z); g.clip(); bar(0, 0, door * 2, 3, '#c9bfa9'); bar(0, 0, door * 2, 0.7, '#a9b4ad'); box(g, X(-1.1), Y(2.75), 2.2 * z, 0.5 * z, '#2f7a78', 5); text(g, 'ACCUEIL', X(0), Y(2.38), z * 0.34, '#fff');
  if (o.zombies !== null) for (const [i, q] of [...CROWD.entries()].reverse()) { const near = (q.z + o.zombies + 9) / 6; common2d(X(q.x * 0.5), Y(0.42 + (1 - near) * 0.5), r * (0.7 + near * 0.25), q.type, t * 6 + i, i % 2 > 0); } heads.zombie = [X(0), Y(1.9)];
  for (const s of [-1, 1]) { const x = s * (door / 2 + o.door * door); bar(x, 0, door, 3, '#b9c3cd'); bar(x, 0.15, door - 0.24, 2.7, '#cdd6de'); }
  if (o.pass !== null) for (const i of [0, 1]) { const f = 1 - (((o.pass + i * 0.5) % 1) + 1) % 1; g.globalAlpha = 0.5 * Math.sin(f * Math.PI); bar(0, 0.05 + f * 2.5, door * 2, 0.45, '#fff3cf'); g.globalAlpha = 1; } g.restore();
  for (const s of [-1, 1]) { bar(s * (door + 0.07), 0, 0.14, 3.06, '#d9ae55'); bar(s * (half + door) / 2, 0.2, half - door - 0.4, 0.95, '#8d5a3e', 3); bar(s * 1.5, high - 0.12, 1.1, 0.12, '#fff3cf'); } bar(0, 3.08, 1.5, 0.5, '#171b22', 4);
  if (!o.stuck || t % 0.5 < 0.32) text(g, o.stuck ? '! !' : String(o.floor + 1), X(0), Y(3.18), z * 0.4, '#ffb52e');
  bar(-2.2, 1.8, 1.15, 0.8, '#efe6cf', 3); text(g, 'SOURIEZ,', X(-2.2), Y(2.28), z * 0.17, '#8a3140'); text(g, 'on vous monte', X(-2.2), Y(2.03), z * 0.14, '#8a3140');
  bar(SILL.x, 1.35, 0.95, 1.35, '#b9c3cd', 5); for (let i = 0; i < PRESSES; i++) disc(g, X(SILL.x - 0.18 + i % 2 * 0.36), Y(2.45 - (i >> 1) * 0.28), z * 0.1, i < o.lit ? t > 17.4 && t % 0.26 < 0.13 ? '#ff5240' : '#ffe05a' : '#69747f'); bar(SILL.x, SILL.y - 0.1, 0.8, 0.1, '#5b3524');
  if (o.light < 0.9) { g.globalAlpha = 0.6 * (1 - o.light); g.fillStyle = '#05070f'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  const d = o.duck; duck(X(d.x), Y(d.y + 0.32), r * 0.62, Math.sin(d.yaw) > 0, false, d.flap > 0.5 ? t * 20 : 0); heads.duck = [X(d.x), Y(d.y + 1)];
  const list = team.map((p, i) => ({ p, i, c: o.crew(i) })).sort((a, b) => a.c.z - b.c.z); for (const { p, i, c } of list) { const y = Y(0.45 + o.float * (0.5 + 0.15 * Math.sin(t * 9 + i)), c.z); employee2d(X(c.x), y, r, p.color, p.job, c.walk, Math.sin(c.yaw) >= 0); if (i < 2) heads[i ? 'mate' : 'team'] = [X(c.x), y - r * 1.9]; }
  if (o.notes) for (let i = 0; i < 4; i++) { const f = (t * (0.22 + 0.13 * o.notes) + i / 4) % 1; g.globalAlpha = Math.sin(f * Math.PI) * o.notes; text(g, i % 2 ? '♪' : '♫', X(-2.6 + f * 1.9), Y(3 + Math.sin(f * 9 + i) * 0.2), z * 0.36, '#ffd54f'); g.globalAlpha = 1; }
  bar(0, -4, 60, 3.9, '#171b24'); for (const s of [-1, 1]) bar(s * (half + 0.1), -0.45, 0.2, high + 0.6, '#5d6875'); bar(0, high, half * 2 + 0.4, 0.16, '#5d6875');
  return { state: o, heads };
}
