// Introduction de la tour en relief : la cabine ouverte de notre côté, et l'accueil plein de zombies derrière ses portes.
import * as T from 'three';
import { Kit } from './kit.js';
import { MAKE, asKit, paint } from './decor.js';
import { duck, employee, zombie } from './people.js';
import { word } from './chiefs.js';
import { CAGE, CROWD, SILL, PRESSES } from '../../src/story-tour.js';

const FONT = '"Segoe UI",system-ui,sans-serif', WOOD = '#7a4b33', DARK = '#5b3524', GOLD = '#d9ae55', STEEL = '#b9c3cd';
const poster = (w, h, pw, ph, draw) => new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: paint(pw, ph, draw), toneMapped: false }));
// Boutons de la cabine : deux rangées ; ceux que le canard a touchés s'allument.
export const buttonAt = i => [SILL.x - 0.16 + i % 2 * 0.32, 2.42 - (i >> 1) * 0.27];

function leaf() { const k = new Kit(), g = new T.Group(), w = CAGE.door; k.box(w, 3, 0.1, '#8c98a4', 0, 1.5, 0).box(w - 0.24, 2.7, 0.02, '#9aa6b1', 0, 1.5, 0.06).box(0.05, 3, 0.12, '#7d8893', -w / 2 + 0.025, 1.5, 0).box(0.05, 3, 0.12, '#7d8893', w / 2 - 0.025, 1.5, 0); g.add(...asKit(k)); return g; }
export function buildLift() {
  const group = new T.Group(), k = new Kit(), { half, high, back, front, door } = CAGE, deep = front - back, mid = (front + back) / 2;
  // La cabine
  k.box(half * 2, 0.14, deep, '#8a3140', 0, -0.07, mid).box(half * 2 - 0.5, 0.02, deep - 0.5, '#a33d4e', 0, 0.01, mid).box(half * 2, 0.2, deep, DARK, 0, high + 0.1, mid);
  for (const s of [-1, 1]) {
    k.box(0.16, high, deep, WOOD, s * (half + 0.08), high / 2, mid).box(0.05, 0.1, deep, GOLD, s * (half - 0.1), 1.25, mid); for (const z of [-1.2, 0.1, 1.2]) k.box(0.03, 1.5, 0.9, '#8d5a3e', s * (half - 0.01), 2.45, z);
    const w = half - door; k.box(w, high, 0.16, WOOD, s * (door + w / 2), high / 2, back).box(w - 0.35, 0.95, 0.04, '#8d5a3e', s * (door + w / 2), 0.68, back + 0.1).box(0.14, 3.1, 0.24, GOLD, s * (door + 0.02), 1.55, back + 0.02);
    k.box(1.1, 0.06, 0.6, '#fff3cf', s * 1.5, high - 0.02, 0, { glow: true });
  }
  k.box(door * 2 + 0.3, high - 3, 0.18, WOOD, 0, 3 + (high - 3) / 2, back).box(1.5, 0.52, 0.08, '#171b22', 0, 3.33, back + 0.12).box(1.62, 0.64, 0.05, GOLD, 0, 3.33, back + 0.1);
  k.soft(0.95, 1.45, 0.1, STEEL, SILL.x, 2.02, back + 0.12, 0.04).box(0.8, 0.09, 0.62, DARK, SILL.x, SILL.y - 0.05, SILL.z + 0.12); for (let i = 0; i < PRESSES; i++) { const [x, y] = buttonAt(i); k.tube(0.1, 0.1, 0.06, '#69747f', x, y, back + 0.18, { rot: [1.57, 0, 0], sides: 24 }); }
  k.box(1.1, 0.75, 0.04, '#efe6cf', -2.2, 2.2, back + 0.1).box(1.2, 0.85, 0.03, GOLD, -2.2, 2.2, back + 0.09); // affiche
  // La gaine, sombre, cache tout ce qui dépasse.
  for (const s of [-1, 1]) k.box(26, 40, 0.2, '#171b24', s * (half + 13.15), 4, front - 0.05).box(0.16, high + 0.3, 0.26, '#5d6875', s * (half + 0.12), high / 2, front); k.box(60, 18, 0.2, '#171b24', 0, high + 9.2, front - 0.05).box(60, 14, 0.2, '#171b24', 0, -7.14, front - 0.05).box(half * 2 + 0.4, 0.16, 0.26, '#5d6875', 0, high + 0.12, front).box(half * 2 + 0.4, 0.16, 0.26, '#5d6875', 0, -0.1, front);
  // L'accueil
  k.box(18, 0.1, 9, '#c9d0c9', 0, -0.06, -6.8).box(18, 6, 0.2, '#c9bfa9', 0, 3, -11).box(18, 1.1, 0.24, '#8fa5a0', 0, 0.55, -10.95); for (let i = 0; i < 8; i++) k.box(1.1, 0.02, 9, '#b9c2ba', -8.4 + i * 2.4, 0, -6.8);
  k.soft(4.6, 1.15, 1, '#a8744a', 0, 0.58, -9.4, 0.06).box(4.8, 0.1, 1.2, '#e9e4d6', 0, 1.18, -9.4).box(3.6, 0.8, 0.08, '#2f7a78', 0, 2.35, -10.85); for (const s of [-1, 1]) { k.at(s * 4.2, 0, -9.6, p => MAKE.plant?.(p, 1, 1) ?? p.ball(0.6, '#4a8f55', 0, 1, 0)); k.box(1.6, 1.9, 0.06, '#bfe0f0', s * 4.6, 2.9, -10.85, { glow: true }); }
  word(k, 'ACCUEIL', 0, 2.35, -10.79, 0.48, '#ffffff'); group.add(...asKit(k));
  const ad = poster(1.02, 0.67, 306, 201, g => { g.fillStyle = '#f7f1df'; g.fillRect(0, 0, 306, 201); g.textAlign = 'center'; g.fillStyle = '#8a3140'; g.font = `800 40px ${FONT}`; g.fillText('SOURIEZ,', 153, 72); g.font = `800 34px ${FONT}`; g.fillText('on vous monte', 153, 116); g.font = `600 19px ${FONT}`; g.fillStyle = '#5d6a70'; g.fillText('Charge maximale : 8 collègues', 153, 164); }); ad.position.set(-2.2, 2.2, back + 0.13); group.add(ad);
  const leaves = [-1, 1].map(s => { const q = leaf(); q.position.set(s * door / 2, 0, back - 0.06); group.add(q); return q; });
  const bars = [0, 1].map(() => { const m = new T.Mesh(new T.PlaneGeometry(door * 2 - 0.1, 0.5), new T.MeshBasicMaterial({ color: '#fff3cf', transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); m.position.z = back + 0.03; group.add(m); return m; });
  const digits = ['1', '2', '3', '4', '!!'].map(c => { const q = new Kit(), g = new T.Group(); word(q, c, 0, 0, 0, 0.36, '#ffb52e', { glow: true }); g.add(...asKit(q)); g.position.set(0, 3.33, back + 0.18); group.add(g); return g; });
  const lamps = Array.from({ length: PRESSES }, (_, i) => { const m = new T.Mesh(new T.CylinderGeometry(0.085, 0.085, 0.05, 24).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffe05a', toneMapped: false })), [x, y] = buttonAt(i); m.position.set(x, y, back + 0.23); group.add(m); return m; });
  group.userData = { leaves, bars, digits, lamps, door, back }; return group;
}
// La première zombie porte encore son badge d'accueil.
function greeter() { const f = zombie(0, 0, 0); f.body.soft(0.46, 0.3, 0.04, '#ffffff', 0, 0.74, 0.33, 0.02).box(0.46, 0.1, 0.045, '#2f7a78', 0, 0.84, 0.332); word(f.body, 'BADGE', 0, 0.7, 0.36, 0.1, '#1c222b'); return f; }
export function liftTale(o, t, team, room, { crowd, horde, item, puff, beam, light, head, FAR, U }) {
  const u = room.userData, heads = {}, { back, door } = u, now = t * 1000;
  for (const [i, q] of u.leaves.entries()) q.position.x = (i ? 1 : -1) * (door / 2 + o.door * door * 0.98);
  for (const [i, m] of u.bars.entries()) { const f = o.pass === null ? null : 1 - (((o.pass + i * 0.5) % 1) + 1) % 1; m.visible = f !== null; if (f !== null) { m.position.y = 0.2 + f * 2.7; m.material.opacity = 0.42 * Math.sin(f * Math.PI); } }
  for (const [i, d] of u.digits.entries()) d.visible = o.stuck ? i === 4 && now % 500 < 320 : i === o.floor; for (const [i, l] of u.lamps.entries()) { l.visible = i < o.lit; l.material.color.set(t > 17.4 && now % 260 < 130 ? '#ff5240' : '#ffe05a'); }
  light(0, FAR * U, 10, '#ffe9c0', 14 * o.light); if (o.door > 0) light(1, FAR * U, -5 * U, '#e9f4ff', 16 * o.door);
  const d = o.duck; crowd('canard-ascenseur', () => duck('#ffd21f', false, true), 1).put(FAR + d.x, d.y, d.z, d.yaw, 0.95, { arms: { l: 0, r: 0, wide: d.flap > 0.5 ? 0.9 + Math.sin(t * 32) * 0.6 : 0.05 } }); heads.duck = head(d.x, d.y + 1.05, d.z);
  team.forEach(({ job, color }, i) => { const c = o.crew(i); if (o.near && c.x > 0) return; crowd('p' + job + color, () => employee(job, color), 8).put(FAR + c.x, o.float * (0.55 + 0.18 * Math.sin(t * 9 + i * 2)), c.z, c.yaw, 1.12, { walk: c.walk, arms: c.arms, tilt: o.float * Math.sin(t * 7 + i) * 0.3 + Math.sin(t * 1.2 + i) * 0.02 }); if (i < 2) heads[i ? 'mate' : 'team'] = head(c.x, 2.75 + o.float * 0.5, c.z); });
  if (o.zombies !== null) for (const [i, z] of CROWD.entries()) (i ? horde(z.type, 0, 0) : crowd('hote', greeter, 1)).put(FAR + z.x, 0, z.z + o.zombies, -z.x * 0.08, 1.15, { arms: 'zombie', walk: o.zombies > 0 && o.zombies < 1.1 ? t * 7 + i : 0.01, tilt: Math.sin(t * 2.6 + i) * 0.07 }); heads.zombie = head(CROWD[0].x, 2.8, CROWD[0].z);
  if (o.notes) for (let i = 0; i < 4; i++) { const f = (t * (0.22 + 0.13 * o.notes) + i / 4) % 1, x = -2.5 + f * 1.8, y = 3 + Math.sin(f * 9 + i) * 0.22, z = -1.2, big = Math.sin(f * Math.PI) * o.notes; if (big > 0.1) { puff((FAR + x) * U, y, z * U, 0.1 * big, '#ffd54f'); beam((FAR + x + 0.09 * big) * U, y, z * U, (FAR + x + 0.09 * big) * U, y + 0.42 * big, z * U, 0.045, '#ffd54f'); beam((FAR + x + 0.09 * big) * U, y + 0.42 * big, z * U, (FAR + x + 0.26 * big) * U, y + 0.34 * big, z * U, 0.05, '#ffd54f'); } }
  if (o.stuck && t > 17.3 || o.float > 0) for (let i = 0; i < 6; i++) if ((now / 90 + i * 7) % 5 < 1.4) { const x = SILL.x + Math.sin(i * 3 + t * 9) * 0.45, y = 2 + Math.cos(i * 5 + t * 7) * 0.6; beam((FAR + x) * U, y, (back + 0.3) * U, (FAR + x + Math.sin(i + t * 20) * 0.3) * U, y - 0.3, (back + 0.6) * U, 0.04, '#7fd0ff'); }
  if (t > 20.6 && t < 21.7) for (let i = 0; i < 16; i++) { const f = (t - 20.6) / 1.1; puff((FAR - 2.8 + i * 0.37) * U, 0.1 + f * (0.3 + i % 3 * 0.25), (0.9 - i % 4 * 0.6) * U, 0.32 * (1 - f), '#cbbfae'); }
  return heads;
}
