// Introduction de la tournée de livraison en relief : la vraie route, un fossé et un pare-brise ajoutés pour la scène. Le déroulé est dans src/story-tournee.js.
import * as T from 'three';
import { Kit } from './kit.js';
import { asKit } from './decor.js';
import { employee, duck, figure } from './people.js';
import { word } from './chiefs.js';
import { HORDE, HIKER, ROAD } from '../../src/story-tournee.js';

const SKIN = '#93b86b';
// Le bas-côté : une bande d'herbe et son fossé, qui restent sur place quand le camion part.
export function buildVerge() {
  const group = new T.Group(), verge = new T.Group(), cabin = new T.Group(), k = new Kit(), c = new Kit(); group.add(verge, cabin);
  k.box(15, 0.1, 104, '#7bb35e', 12.6, 0, 0).box(0.5, 0.14, 104, '#c9b88f', 20.2, 0.01, 0).box(5.6, 0.04, 100, '#4f7a3e', 15.4, 0.07, 0).box(4, 0.04, 98, '#33522b', 15.4, 0.1, 0);
  for (let i = 0; i < 74; i++) { const s = i % 2 ? 1 : -1, z = -47 + i * 1.3; k.blob(0.42 + i % 3 * 0.12, 7, i % 3 ? '#689f4a' : '#83b85f', 15.4 + s * (2.7 + i % 4 * 0.12), 0.16, z, { scale: [1.1, 0.7, 1.4] }); if (i % 3 === 0) for (let j = 0; j < 3; j++) k.cone(0.05, 0.7, '#5d8f42', 15.4 + s * 2.5 + j * 0.16, 0.4, z + j * 0.13, { rot: [0.1 * j, 0, 0.12 * (j - 1)] }); }
  k.at(18.9, 0, 1.6, p => { p.box(0.12, 3, 0.12, '#8b94a0', 0, 1.5, 0).tube(0.62, 0.62, 0.06, '#d8302a', 0, 3, 0, { rot: [1.57, 0, 0] }).tube(0.48, 0.48, 0.07, '#ffffff', 0, 3, 0, { rot: [1.57, 0, 0] }); word(p, '90', 0, 3, -0.045, 0.42, '#1c222b', { rot: [0, Math.PI, 0] }); word(p, '90', 0, 3, 0.045, 0.42, '#1c222b'); }, [0, 0.25, 0]);
  verge.add(...asKit(k)); verge.position.y = ROAD + 0.02;
  // Le pare-brise et le volant, à l'avant de la cabine : une vraie vitre, et le canard derrière.
  const Z = 7.86; for (const [w, h, y] of [[8.4, 0.26, 1.93], [8.4, 0.2, 0.32]]) c.soft(w, h, 0.22, '#efe9da', 30, y, Z, 0.05); for (const x of [-1, 1]) c.soft(0.3, 1.75, 0.22, '#efe9da', 30 + x * 4.05, 1.12, Z, 0.05);
  c.box(7.8, 0.16, 0.5, '#3d4658', 30, 0.46, 8.25).soft(1.5, 1.05, 0.3, '#59616e', 29.9, 0.95, 9.9, 0.1); for (const s of [-1, 1]) c.box(1.7, 0.05, 0.05, '#14181b', 30 + s * 2.4, 0.62, Z - 0.13, { rot: [0, 0, 0.12] });
  const glass = new T.Mesh(new T.PlaneGeometry(7.9, 1.5), new T.MeshBasicMaterial({ color: '#a9d4ee', transparent: true, opacity: 0.17, depthWrite: false, side: T.DoubleSide })), shine = new T.Mesh(new T.PlaneGeometry(0.5, 1.9), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide })); glass.position.set(30, 1.1, Z);
  const streak = new T.Shape([[-0.35, -0.69], [0.15, -0.69], [0.75, 0.69], [0.25, 0.69]].map(p => new T.Vector2(...p))); shine.geometry = new T.ShapeGeometry(streak); shine.position.set(32.3, 1.1, Z - 0.01); cabin.add(glass, shine);
  c.at(29.9, 0.72, 8.36, p => p.ring(0.34, 0.05, '#14181b', 0, 0, 0).box(0.66, 0.07, 0.05, '#14181b', 0, 0, 0).tube(0.1, 0.1, 0.06, '#ffd23f', 0, 0, 0, { rot: [1.57, 0, 0] }), [0.5, 0, 0]);
  for (const s of [-1, 1]) c.ball(0.42, '#fff6c0', 30 + s * 3.5, -0.35, 7.6, { glow: true, scale: [1, 1, 0.4] }); c.soft(4.6, 0.6, 0.14, '#3d4658', 30, -0.4, 7.62, 0.05); for (let i = 0; i < 4; i++) c.box(4.2, 0.05, 0.05, '#c3ccd6', 30, -0.6 + i * 0.14, 7.52);
  cabin.add(...asKit(c)); group.userData = { verge, cabin }; return group;
}
function hitcher() {
  const f = figure({ zombie: true, body: '#d98a2e', skin: SKIN, hair: '#6b5a3a', pants: '#4b5b74', tie: false }); f.body.soft(0.5, 0.7, 0.32, '#3f7a4c', 0, 0.98, -0.36, 0.1).tube(0.16, 0.16, 0.7, '#c98a5a', 0, 1.42, -0.36, { rot: [0, 0, 1.57] }).soft(0.34, 0.26, 0.1, '#2f5e3a', 0, 0.86, -0.56, 0.04);
  f.head(h => h.tube(0.5, 0.52, 0.04, '#e6d3a3', 0, 0.26, 0).tube(0.3, 0.36, 0.26, '#e6d3a3', 0, 0.38, 0).tube(0.365, 0.365, 0.07, '#b03a2e', 0, 0.3, 0));
  f.armL.at(0, -0.5, 0.06, k => { k.box(0.78, 0.48, 0.03, '#c99a5e', 0, 0, 0); word(k, 'SUD', 0, 0, 0.02, 0.26, '#1c222b'); }, [1.25, 0, 0]); return f;
}
// Le poing fermé, vu de profil : quatre doigts repliés l'un sur l'autre. Le pouce, lui, tient à peine.
const fist = () => { const f = { body: new Kit() }; f.body.soft(0.2, 0.24, 0.2, SKIN, 0, 0, 0, 0.06); for (let i = 0; i < 4; i++) f.body.soft(0.22, 0.055, 0.09, '#83a65c', 0, 0.085 - i * 0.058, 0.09, 0.025); return f; };
const thumb = () => { const f = { body: new Kit() }; f.body.pill(0.06, 0.07, SKIN, 0, 0.08, 0).ball(0.045, '#dcebc0', 0, 0.13, 0.045, { scale: [0.9, 1, 0.4] }).ball(0.05, '#a03a30', 0, 0, 0, { scale: [1, 0.5, 1] }); return f; };

export function tripTale(o, t, team, set, { crowd, horde, item, puff, light, spot, U }) {
  const heads = {}, at = (who, x, y, z) => { const p = spot(x * U, z * U, y); if (p) heads[who] = [p[0], p[1]]; }, smoke = (x, y, z, r, c) => puff(x * U, y, z * U, r, c); set.userData.verge.position.z = o.run;
  team.forEach(({ job, color }, i) => { const c = o.crew(i); crowd('p' + job + color, () => employee(job, color), 8).put(c.x, c.y, c.z, c.yaw, 1.12, { walk: c.walk, arms: c.arms, lie: c.lie }); if (i < 2) at(i ? 'mate' : 'team', c.x, c.y + 2.6, c.z); });
  { const [x, y, z] = o.parcel.at; item('colis').at(x, y - 0.35, z, 0, o.parcel.spin, 0, 0.95); }
  at('gps', 30, 2.4, 8);
  const h = o.hiker; if (h.seen && o.run < 40) {
    const s = h.size, z = h.z + o.run, raise = -1.25 + h.wave * 0.6 + h.sad * 0.75, out = 1.05 - h.sad * 0.7, cy = Math.cos(h.yaw), sy = Math.sin(h.yaw), reach = Math.sin(-raise) * 0.5, side = 0.36 + Math.sin(out) * 0.52, front = Math.cos(out) * reach, hx = h.x + (cy * side + sy * front) * s, hz = z + (-sy * side + cy * front) * s, hy = ROAD + (1.05 - Math.cos(raise) * Math.cos(out) * 0.5) * s, q = h.thumb;
    crowd('autostoppeur', hitcher, 1).put(h.x, ROAD, z, h.yaw, s, { arms: { l: -0.95, r: raise, wide: out }, walk: h.walk, tilt: h.sad * 0.12 + Math.sin(t * 2) * 0.03, lie: h.sad * 0.1 }); at('hiker', h.x, ROAD + 3.2, z);
    crowd('poing', fist, 1).put(hx, hy, hz, h.yaw - 0.5, s * 1.25); const drop = q.fall ** 2; crowd('pouce', thumb, 1).put(hx + sy * q.fall * 0.7, Math.max(ROAD + 0.12, hy + 0.17 - drop * (hy - ROAD)) + Math.sin(Math.min(1, q.fall) * Math.PI) * 0.35, hz + cy * q.fall * 0.7, h.yaw, s * 1.55, { lie: q.fall * 4.6, tilt: q.fall * 0.6 });
    if (q.fall > 0 && q.fall < 1) for (let j = 0; j < 6; j++) smoke(hx + Math.cos(j) * 0.2 * q.fall, hy + 0.15 + q.fall * 0.3, hz + Math.sin(j) * 0.2, 0.07 * (1 - q.fall), j % 2 ? '#8be04a' : '#c8f56a');
  }
  if (o.horde) for (const [j, e] of HORDE.entries()) { const p = o.horde(j); if (p.up <= 0 || p.z > 60) continue; horde(e.type, 0, 0).put(p.x, p.y, p.z, Math.atan2(28 - p.x, 12 - p.z + 6), e.type === 2 ? 1.5 : 1.3, { arms: p.up < 1 ? 'up' : 'zombie', walk: p.walk, tilt: Math.sin(t * 3 + j) * 0.07 }); if (p.up < 1) for (let q = 0; q < 4; q++) smoke(p.x + Math.cos(q * 1.6 + j) * 0.5, ROAD + 0.15 + p.up * 0.5, p.z + Math.sin(q * 1.6 + j) * 0.5, 0.2 * (1 - p.up), q % 2 ? '#6d4e34' : '#8a6a48'); }
  const d = o.duck; if (d.seen) { crowd('canard-volant', () => duck('#ffd21f', false, true), 1).put(29.9, 0.5 + d.hop * 0.2, 8.95, Math.PI + d.turn, 1.22, { arms: { l: 0, r: 0, wide: d.honk ? 0.9 + Math.sin(t * 30) * 0.6 : 0.25 } }); at('duck', 29.9, 2.1, 7.9); }
  if (o.speed > 0) for (let j = 0; j < 26; j++) { const f = (t * 1.3 + j / 26) % 1, s = j % 2 ? 1 : -1; smoke(30 + s * (4.6 + f), ROAD + 0.2 + f * 1.3, 24 + f * 9, (0.25 + f * 0.8) * (1 - f) * (1.3 - o.speed * 0.6), j % 3 ? '#d8d5cc' : '#aeb0b2'); }
  light(0, 30 * U, 5 * U, '#fff3c4', d.seen ? 20 : 0); return heads;
}
