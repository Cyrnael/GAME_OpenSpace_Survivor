// Introduction de la salle des serveurs sans la 3D : la carte vue de dessus, l'employé au centre. Et, dans les deux affichages, l'écran « Mise à jour 1 % ».
import { EXIT, CROWD } from '../src/story-serveurs.js';

const FONT = '"Segoe UI",system-ui,sans-serif', U = 40;
const box = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
export function updateCloseUp(g, { k, age }, W, H) {
  const s = Math.min(W / 820, H / 560, 1.35), w = 620 * s, h = 330 * s; g.save(); g.globalAlpha = Math.min(1, k * 1.3); g.translate(W / 2, H * 0.4); g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); g.translate(-w / 2, -h / 2); g.textAlign = 'center';
  const text = (t, y, size, color, weight = 700) => { g.font = `${weight} ${size * s}px ${FONT}`; g.fillStyle = color; g.fillText(t, w / 2, y * s); };
  box(g, 6 * s, 12 * s, w, h, 18 * s, '#05081a88'); box(g, -8 * s, -8 * s, w + 16 * s, h + 16 * s, 20 * s, '#151a23'); box(g, 0, 0, w, h, 12 * s, '#1c5fc4');
  for (let i = 0; i < 8; i++) { const a = age * 4 - i * 0.55 + Math.sin(age * 2) * 0.6; g.globalAlpha = Math.min(1, k * 1.3) * (1 - i * 0.1); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2 + Math.cos(a) * 30 * s, 62 * s + Math.sin(a) * 30 * s, 5 * s, 0, 7); g.fill(); } g.globalAlpha = Math.min(1, k * 1.3);
  text('Mise à jour 1 %', 162, 56, '#fff', 800); box(g, 90 * s, 186 * s, 440 * s, 18 * s, 9 * s, '#0d3f8a'); box(g, 90 * s, 186 * s, 18 * s, 18 * s, 9 * s, '#fff');
  text('Temps restant : quinze vagues de zombies', 246, 25, '#d9e8ff', 600); text('N\'éteignez pas la lumière.', 288, 25, '#d9e8ff', 600); g.restore();
}
export function serverTale2d(g, tale, t, W, H, team, { floor, employee2d, person2d, common2d, duck }) {
  const o = tale.scene(t), [ex, , ez, yaw] = o.cam, z = Math.max(W / 24, H / 13) / U, jolt = Math.sin(t * 80) * 6 * o.shake, r = U * z * 0.5, heads = {}, list = [], dim = o.power < 0.1;
  const X = x => W / 2 + (x - ex) * U * z + jolt, Y = v => H * 0.55 + (v - ez) * U * z;
  g.fillStyle = '#20262b'; g.fillRect(0, 0, W, H); g.drawImage(floor, X(0), Y(0), 2400 * z, 1600 * z);
  if (o.exit) { const x = X(EXIT.x), y = Y(40), u = U * z; if (o.door < 1) box(g, x - 1.3 * u, y - 0.45 * u, 2.6 * u, 0.5 * u, 0, '#fff4d6'); for (const s of [-1, 1]) { const c = x + s * (0.66 + 1.3 * (1 - o.door)) * u; box(g, c - 0.64 * u, y - 0.5 * u, 1.28 * u, 0.5 * u, 3, '#b8c2cf'); box(g, c - 0.25 * u, y - 0.3 * u, 0.5 * u, 0.1 * u, 1, '#d8302a'); } }
  for (const [i, p] of team.entries()) { const c = i ? o.crew(i) : { x: ex, z: ez, walk: o.walk, yaw: Math.PI / 2 - yaw }; if (i === 1) heads.mate = [X(c.x), Y(c.z) - r * 1.7]; list.push([c.z, () => employee2d(X(c.x), Y(c.z), r, p.color, p.job, c.walk, Math.sin(c.yaw) >= 0)]); }
  { const d = o.duck; heads.duck = [X(d.x), Y(d.z) - r * 1.3]; list.push([d.z, () => duck(X(d.x), Y(d.z) - (d.y - 1.04) * U * z, r * 0.8, false, false, 0)]); }
  if (o.zombie && o.crowd === null) { const q = o.zombie; heads.zombie = [X(q.x), Y(q.z) - r * 1.8]; list.push([q.z, () => { common2d(X(q.x), Y(q.z), r * 1.1, 0, q.walk, false); box(g, X(q.x) - r * 0.45, Y(q.z) + r * 0.05, r * 0.7, r * 0.45, 2, '#fff'); box(g, X(q.x) - r * 0.45, Y(q.z) + r * 0.05, r * 0.7, r * 0.15, 0, '#2c7be0'); }]); }
  if (o.crowd !== null) for (const [i, q] of CROWD.entries()) list.push([q.z + o.crowd, () => common2d(X(q.x), Y(q.z + o.crowd), r, q.type, t * 7 + i, q.x < ex)]);
  list.sort((a, b) => a[0] - b[0]).forEach(e => e[1]());
  if (o.power < 0.95) { // le noir, sauf devant les lampes de poche
    const veil = new Path2D(), cone = (x, v, a) => { veil.moveTo(x, v); veil.arc(x, v, 7.5 * U * z, a - 0.42, a + 0.42); veil.closePath(); };
    veil.rect(0, 0, W, H); if (o.lamp) cone(X(ex), Y(ez), yaw);
    g.fillStyle = `rgba(5,8,18,${0.93 * (1 - o.power)})`; g.fill(veil, 'evenodd');
    if (dim) for (const [i, q] of (o.crowd === null ? o.zombie ? [o.zombie] : [] : CROWD).entries()) for (const s of [-1, 1]) { g.fillStyle = '#ffe95c'; g.beginPath(); g.arc(X(q.x) + (s * 0.16 + (o.crowd === null ? -0.2 : 0)) * r * 1.4, Y(q.z + (o.crowd ?? 0)) - r * 0.75 + Math.sin(i), Math.max(1.6, r * 0.07), 0, 7); g.fill(); }
  }
  if (o.locked) { const u = U * z; g.fillStyle = t % 0.5 < 0.3 ? '#ff4a34' : '#a81d18'; g.textAlign = 'center'; g.font = `800 ${Math.round(u * 0.55)}px ${FONT}`; g.fillText('VERROUILLÉ', X(EXIT.x), Y(40) - 0.75 * u); }
  return { state: o, heads };
}
