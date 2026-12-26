// Introduction de l'arène et cinématique « Déconnexion » en relief. Les décors sont les vraies cartes, déplacées le temps de la scène.
// Le déroulé est dans src/story-arene.js.
import * as T from 'three';
import { Kit } from './kit.js';
import { asKit, paint } from './decor.js';
import { DIAL } from './arena.js';
import { GOLD, INK } from './master.js';
import { employee, duck } from './people.js';
import { SCREEN, SOCKET } from '../../src/story-arene.js';
import { MASTER } from '../../src/fights-arene.js';
import { RARE } from '../../src/bosses.js';

export const HALL = { x: 1200 / 40, z: 1390 / 40 }; // grande allée dégagée, en bas de l'open space
const FONT = '"Segoe UI",system-ui,sans-serif';

// Le canard de Bruno, la montre du Maître du Temps autour du cou.
function watchDuck() {
  const f = duck('#ffd21f', false, true); f.body.ring(0.2, 0.03, INK, 0, 0.5, 0.15, { rot: [1.25, 0, 0] });
  f.body.at(0, 0.36, 0.45, k => { k.tube(0.13, 0.13, 0.05, GOLD, 0, 0, 0, { rot: [1.57, 0, 0] }).tube(0.1, 0.1, 0.06, '#ffffff', 0, 0, 0, { rot: [1.57, 0, 0] }).box(0.018, 0.08, 0.02, INK, 0, 0.03, 0.035).box(0.018, 0.06, 0.02, '#d8302a', 0.02, 0.01, 0.035, { rot: [0, 0, -1.2] }); }, [-0.2, 0, 0]); return f;
}
const plate = (w, h, pw, ph, draw) => new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: paint(pw, ph, draw), toneMapped: false }));

// Grand écran sur pied, prise murale sur sa borne, et leur câble. Dehors de la scène, tout est caché.
export function buildSet() {
  const group = new T.Group(), k = new Kit(), { x, z } = SCREEN, s = SOCKET;
  k.soft(3.9, 2.35, 0.16, '#20262b', x, 2.05, z, 0.05).box(0.14, 1, 0.14, '#39434a', x - 0.9, 0.5, z).box(0.14, 1, 0.14, '#39434a', x + 0.9, 0.5, z).soft(2.6, 0.12, 0.9, '#39434a', x, 0.1, z, 0.04);
  k.soft(0.9, 1.3, 0.3, '#e9ecef', s.x, 0.65, s.z, 0.05).soft(0.44, 0.44, 0.06, '#ffffff', s.x, 0.82, s.z + 0.16, 0.03).tube(0.15, 0.15, 0.05, '#cfd6dc', s.x, 0.82, s.z + 0.18, { rot: [1.57, 0, 0] }); for (const u of [-1, 1]) k.tube(0.025, 0.025, 0.06, INK, s.x + u * 0.06, 0.82, s.z + 0.2, { rot: [1.57, 0, 0] });
  group.add(...asKit(k));
  const face = (color, draw) => { const m = plate(3.7, 2.15, 740, 430, g => { g.fillStyle = color; g.fillRect(0, 0, 740, 430); g.textAlign = 'center'; g.fillStyle = '#fff'; draw(g); }); m.position.set(x, 2.05, z + 0.09); group.add(m); return m; };
  const write = (g, t, y, size, color = '#fff') => { g.font = `800 ${size}px ${FONT}`; g.fillStyle = color; g.fillText(t, 370, y); };
  group.userData = {
    friday: face('#1f5f8a', g => { write(g, 'VENDREDI', 180, 104); write(g, '17:00', 330, 140, '#ffe14d'); }),
    asking: face('#efe9ff', g => { g.fillStyle = '#6d3fc4'; g.fillRect(0, 0, 740, 78); write(g, 'Gestion des temps', 56, 46); write(g, 'Déclarer le temps passé', 180, 50, INK); write(g, "à sauver l'entreprise ?", 242, 50, INK); for (const u of [190, 550]) { g.fillStyle = '#6d3fc4'; g.beginPath(); g.roundRect(u - 120, 300, 240, 84, 14); g.fill(); g.fillStyle = '#fff'; g.font = `800 44px ${FONT}`; g.fillText('Oui', u, 358); } }),
    off: face('#0b0d12', () => {}),
  };
  return group;
}

// ctx : outils d'affichage de world.js. office et dial : les deux cartes ; set : écran et prise.
export function arenaTale(o, t, team, { office, dial, set }, { crowd, chief, item, mark, puff, beam, light, head, FAR, U }) {
  const X = x => (FAR + x) * U, at = (x, z) => [X(x), z * U], col = new T.Color(), pale = new T.Color('#ffffff');
  const inside = o.place === 'dial'; office.visible = !inside; dial.visible = inside; set.visible = !inside && !!o.screen3; (inside ? dial : office).position.set(FAR - (inside ? DIAL.x : HALL.x), 0, -(inside ? DIAL.z : HALL.z));
  if (inside) dial.userData.tick(t, -0.6 + (o.spin ?? 0) * 0.35, 0);
  const swirl = (x, y, z, r, c, n = 14) => { for (let j = 0; j < n; j++) { const q = j / n * 6.283 + t * 4, d = r * (1 + 0.05 * Math.sin(t * 20 + j * 3)); puff(X(x + Math.cos(q) * d), y + Math.sin(q) * d, (z + 0.1) * U, 0.05 + 0.04 * Math.sin(t * 25 + j * 2), j % 2 ? '#fff0c0' : c); } };
  const gate = ({ x, y, z, k }, s) => { if (k <= 0.02) return; item('gate0').at(FAR + x, y + (1 - k) * 1.75 * s, z, 0, 0, 0, s * k); swirl(x, y + 1.75 * s, z, 1.62 * s * k, '#ff9a2e'); light(0, X(x), (z + 1.4) * U, '#ff9a2e', 55 * k); };
  const heads = {};

  team.forEach(({ job, color }, i) => {
    const c = o.crew(i); if (!c.seen) return; crowd('p' + job + color, () => employee(job, color), 8).put(FAR + c.x, c.y, c.z, c.yaw, 1.12, { walk: c.walk, arms: c.arms }); if (!i) heads.team = head(c.x, c.y + 2.75, c.z); if (i === 1) heads.mate = head(c.x, 2.75, c.z);
    if (c.plug) item('plug').at(FAR + c.x + Math.sin(c.yaw) * 0.65 + Math.cos(c.yaw) * 0.36, 1.35, c.z + Math.cos(c.yaw) * 0.65 - Math.sin(c.yaw) * 0.36, 0.3, c.yaw, 0, 1);
  });
  if (o.bear?.seen) {
    const b = o.bear, shake = b.ring === null ? 0 : Math.sin(t * 70) * 0.05; chief(RARE).put(FAR + b.x + shake, b.y, b.z, b.yaw, 1.9, { lie: b.lie, tilt: b.tilt, arms: b.lie < -0.1 ? { l: -0.5, r: -0.5, wide: 1.1 } : 'zombie' }); heads.bear = head(b.x, b.lie < -0.7 ? 2.2 : 4.6, b.z); heads.clock = head(b.x, 2.6, b.z);
    if (b.ring !== null) for (let j = 0; j < 4; j++) { const f = (b.ring * 1.6 + j / 4) % 1, [x, y] = at(b.x, b.z - 1.4); mark('ring', x, y, 40 + f * 130, '#ffe14d', 0.95 * (1 - f), 0.06); for (const s of [-1, 1]) beam(x + s * (40 + f * 50), 1.7 + f * 0.6, y, x + s * (62 + f * 70), 2 + f * 1, y, 0.09 * (1 - f), '#ffcf3a', '#fffbe0'); }
    if (b.lie < -0.1 && b.lie > -1.49) for (let j = 0; j < 16; j++) { const [x, y] = at(b.x + Math.cos(j * 2.4) * 2.2, b.z - 1 + Math.sin(j * 2.4) * 1.5); puff(x, 0.3 + j % 4 * 0.2, y, 0.3, '#d9d2c4'); }
  }
  if (o.hole) { // le portail à plat, sous l'équipe
    const { x, z, r, k } = o.hole, s = r / 1.6 * k, [px, py] = at(x, z); if (s > 0.05) item('gate0').at(FAR + x, 0.06, z + 1.75 * s, -Math.PI / 2, 0, 0, s); mark('disc', px, py, r * U * k, '#2a0f52', 0.95, 0.03); mark('disc', px, py, r * U * 1.2 * k, '#ff9a2e', 0.18, 0.02); light(0, px, py, '#ff9a2e', 26 * k);
    for (let j = 0; j < 26; j++) { const q = j / 26 * 6.283 + t * 2.4, d = r * k * (1 + 0.04 * Math.sin(t * 18 + j)); puff(px + Math.cos(q) * d * U, 0.15 + Math.abs(Math.sin(t * 9 + j * 2)) * 0.5, py + Math.sin(q) * d * U, 0.06, j % 2 ? '#fff0c0' : '#ff9a2e'); }
  }
  if (o.gate) { const { x, y, z, k } = o.gate, s = 2 * k; if (k > 0.03) { item('gate0').at(FAR + x, y, z - 1.75 * s, Math.PI / 2, 0, 0, s); light(0, X(x), z * U, '#ff9a2e', 60 * k); } }
  if (o.door) gate(o.door, 1.75);
  if (o.master.seen) {
    const m = o.master, S = m.size, cy = Math.cos(m.yaw), sy = Math.sin(m.yaw); chief(MASTER).put(FAR + m.x, m.y, m.z, m.yaw, S, { lie: m.lie, tilt: m.tilt ?? 0, arms: m.arms, tint: o.crack && o.burst !== null ? col.set('#ffe9c0') : pale }); heads.master = head(m.x, m.y + 2.55 * S, m.z);
    if (m.y > 0.2 && !o.suck) { const [x, y] = at(m.x, m.z); mark('disc', x, y, 60, '#1a1238', 0.4, 0.03); }
    if (o.crack) { // la pointeuse qu'il porte au cou se fend
      const px = m.x + sy * 0.42 * S, py = m.y + 0.74 * S, pz = m.z + cy * 0.46 * S; for (const [i, [u, v]] of [[0.2, 0.14], [-0.17, 0.2], [-0.2, -0.12], [0.12, -0.22], [0.02, 0.24]].entries()) beam(X(px), py, pz * U, X(px + u * o.crack * S), py + v * o.crack * S, (pz + 0.02) * U, 0.05, '#ff9a2e', '#ffffff'); light(0, X(px), (pz + 0.6) * U, '#ffcf6a', 40);
      if (o.burst !== null) for (let j = 0; j < 20; j++) { const q = j * 2.4, f = o.burst; item('shard').at(FAR + px + Math.cos(q) * f * 2.4, py + Math.sin(q) * f * 1.5 - f * f, pz + 0.2 + j % 3 * f * 0.6, q + f * 9, q, f * 6, 0.16 * (1 - f * 0.6), col.set(j % 2 ? '#ffd98a' : '#ffffff')); }
    }
  }
  if (o.suck > 0) { const d = o.door; for (let j = 0; j < 44; j++) { const f = 1 - (t * 0.9 + j * 0.618) % 1, q = j * 2.4 + f * 3, r = 0.3 + f * 6.5, x = d.x + Math.cos(q) * r, y = 2.9 + Math.sin(q) * r * 0.55, z = d.z + 0.3 + f * 4.5; if (j % 2) item('page').at(FAR + x, Math.max(0.1, y), z, q + t * 5, q, t * 4, 0.9 * Math.min(1, f + 0.3)); else puff(X(x), Math.max(0.1, y), z * U, 0.09 * f + 0.02, j % 4 ? '#ffcf6a' : '#c79bff'); } }
  if (o.tie?.seen) { // la cravate de Gryzzly, par terre puis dans sa main gauche
    const m = o.master, S = m.size, a = m.arms?.l ?? 0; if (o.tie.held) item('tie').at(FAR + m.x - 0.36 * S, m.y + (1.05 - 0.6 * Math.cos(a)) * S, m.z - 0.6 * Math.sin(a) * S + 0.12, 0, 0, Math.sin(t * 3) * 0.08, 1.5); else item('tie').at(FAR + m.x - 0.6, 0.12, m.z + 1.35, -1.5, 0.5, 0, 1.5);
  }
  if (o.screen3) {
    const { on, pulled, spark } = o.screen3, u = set.userData; u.friday.visible = !on && !pulled; u.asking.visible = on; u.off.visible = pulled; heads.screen = head(SCREEN.x, 3.5, SCREEN.z);
    const [x, y] = at(SCREEN.x + 1.2, SCREEN.z + 0.1), end = pulled ? at(SOCKET.x - 0.8, SOCKET.z + 1.2) : at(SOCKET.x, SOCKET.z + 0.25); let p = [x, 0.08, y]; for (let j = 1; j <= 8; j++) { const f = j / 8, n = [x + (end[0] - x) * f, j === 8 ? pulled ? 1.3 : 0.82 : 0.08, y + (end[1] - y) * f + Math.sin(f * 9) * 9]; beam(p[0], p[1], p[2], n[0], n[1], n[2], 0.05, '#0c0e14', '#2a3036'); p = n; }
    if (spark !== null && spark !== undefined) { const [sx, sy] = at(SOCKET.x, SOCKET.z + 0.4); light(1, sx, sy, '#7fd0ff', 60 * (1 - spark)); for (let j = 0; j < 9; j++) { const q = j * 0.7, d = (0.2 + spark) * U * 0.9; beam(sx + Math.cos(q) * d * 0.5, 0.85 + Math.sin(q) * 0.4 * (0.3 + spark), sy, sx + Math.cos(q) * d, 0.85 + Math.sin(q) * 0.8 * (0.3 + spark), sy, 0.06 * (1 - spark), '#4fb4ff'); } }
  }
  if (o.duck?.seen) { const d = o.duck; crowd('canardMontre', watchDuck, 1).put(FAR + d.x, d.y, d.z, d.yaw, 0.95, { tilt: d.tilt, arms: { l: 0, r: 0, wide: 0.05 } }); heads.duck = head(d.x, 1.4, d.z); }
  return heads;
}
