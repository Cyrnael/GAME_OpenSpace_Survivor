// La caverne de Gryzzly en relief : le décor, ce que ses pouvoirs posent au sol, et l'introduction « Chut… » (déroulé dans src/story-caverne.js).
import * as T from 'three';
import { Kit } from './kit.js';
import { U, asKit, paint } from './decor.js';
import { word } from './chiefs.js';
import { rock, spike, crystal, DEN, STONE } from './den.js';
import { employee, duck, sleeper } from './people.js';
import { matter } from './look.js';
import { WORLD } from '../../src/shared.js';
import { DISC } from '../../src/maps.js';
import { THING, DUTY } from '../../src/fight-kit.js';
import { BEAR, CLAWS, PILLARS } from '../../src/fights-caverne.js';
import { MOUTH } from '../../src/story-caverne.js';
import { aids } from '../signs2d.js';

const TAU = Math.PI * 2, HUB = { x: WORLD.w / U / 2, z: WORLD.h / U / 2 }, R = DISC.r / U;
const GATE = Math.atan2(MOUTH.z, MOUTH.x), off = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

const ground = () => paint(2048, 2048, g => {
  seed = 11; const c = 1024, S = 2048 / 42; g.translate(c, c); // 42 m de côté
  g.fillStyle = '#3a3048'; g.fillRect(-c, -c, 2048, 2048);
  const base = g.createRadialGradient(0, 0, 60, 0, 0, R * S); base.addColorStop(0, '#a08fae'); base.addColorStop(0.55, '#857492'); base.addColorStop(1, '#5f5170'); g.fillStyle = base; g.beginPath(); g.arc(0, 0, (R + 1) * S, 0, TAU); g.fill();
  for (let i = 0; i < 150; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * R * S, w = 30 + rnd() * 120, q = g.createRadialGradient(0, 0, 0, 0, 0, w); q.addColorStop(0, i % 2 ? '#c0aecb2c' : '#2f253f38'); q.addColorStop(1, '#0000'); g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r); g.scale(1, 0.6 + rnd() * 0.4); g.fillStyle = q; g.fillRect(-w, -w, w * 2, w * 2); g.restore(); }
  // Dalles fendues : traits sombres doublés d'un reflet.
  g.lineCap = 'round'; for (let i = 0; i < 60; i++) { let a = rnd() * TAU, x = Math.cos(a) * rnd() * R * S, y = Math.sin(a) * rnd() * R * S; a = rnd() * TAU; const pts = [[x, y]]; for (let j = 0; j < 6; j++) { a += (rnd() - 0.5) * 1.4; x += Math.cos(a) * (14 + rnd() * 30); y += Math.sin(a) * (14 + rnd() * 30); pts.push([x, y]); } for (const [o, col, w] of [[2.5, '#d9c9e23a', 2], [0, '#3b2f4c8c', 2 + rnd() * 2]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach(([u, v], j) => j ? g.lineTo(u, v + o) : g.moveTo(u, v + o)); g.stroke(); } }
  for (let i = 0; i < 700; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * R * S; g.fillStyle = i % 3 ? '#4a3d5c70' : '#d3c4de60'; g.beginPath(); g.ellipse(Math.cos(a) * r, Math.sin(a) * r, 2 + rnd() * 5, 1.5 + rnd() * 3, rnd() * 3, 0, TAU); g.fill(); }
  // Traces de griffes et lueur des cristaux au pied de la paroi.
  for (const [a, r, t] of [[2.2, 0.62, 0.5], [4.4, 0.74, 1.9], [0.35, 0.7, 2.6]]) { g.save(); g.translate(Math.cos(a) * r * R * S, Math.sin(a) * r * R * S); g.rotate(t); g.strokeStyle = '#2f2440b0'; for (let j = -1; j < 3; j++) { g.lineWidth = 7; g.beginPath(); g.moveTo(-55, j * 19); g.quadraticCurveTo(0, j * 19 - 14, 58, j * 19 + 5); g.stroke(); } g.restore(); }
  for (let i = 0; i < 15; i++) { const a = i * TAU / 15 + 0.2, q = g.createRadialGradient(0, 0, 0, 0, 0, 130); q.addColorStop(0, ['#b98cff66', '#6fe3ff55', '#ffb95a55'][i % 3]); q.addColorStop(1, '#0000'); g.save(); g.translate(Math.cos(a) * R * S * 0.985, Math.sin(a) * R * S * 0.985); g.fillStyle = q; g.fillRect(-130, -130, 260, 260); g.restore(); }
  // Mousse, flaques sombres et cailloux au pied des parois, ombre sous les piliers.
  for (let i = 0; i < 64; i++) { const a = rnd() * TAU, r = (0.8 + rnd() * 0.2) * R * S, w = 20 + rnd() * 46, x = Math.cos(a) * r, y = Math.sin(a) * r, q = g.createRadialGradient(x, y, 0, x, y, w); q.addColorStop(0, '#4d665264'); q.addColorStop(1, '#4d665200'); g.fillStyle = q; g.fillRect(x - w, y - w, w * 2, w * 2); for (let j = 0; j < 60; j++) { const d = Math.sqrt(rnd()) * w, b = rnd() * TAU; g.fillStyle = ['#5f7a6480', '#86a07870', '#3f574880'][j % 3]; g.beginPath(); g.arc(x + Math.cos(b) * d, y + Math.sin(b) * d * 0.8, 1.2 + rnd() * 3.4, 0, TAU); g.fill(); } }
  for (let i = 0; i < 130; i++) { const a = rnd() * TAU, r = (0.35 + rnd() * 0.65) * R * S, x = Math.cos(a) * r, y = Math.sin(a) * r, w = 3 + rnd() * 7; g.fillStyle = '#1d152a70'; g.beginPath(); g.ellipse(x + 2, y + w * 0.5, w * 1.15, w * 0.7, 0, 0, TAU); g.fill(); g.fillStyle = ['#8d7f9c', '#a99bb8', '#75678a'][i % 3]; g.beginPath(); g.ellipse(x, y, w, w * 0.72, rnd() * 3, 0, TAU); g.fill(); g.fillStyle = '#e6dcf030'; g.beginPath(); g.ellipse(x - w * 0.25, y - w * 0.25, w * 0.45, w * 0.25, 0, 0, TAU); g.fill(); }
  for (const p of PILLARS) { const x = (p.x / U - HUB.x) * S, y = (p.y / U - HUB.z) * S, q = g.createRadialGradient(x, y, 40, x, y, 118); q.addColorStop(0, '#0d0818cc'); q.addColorStop(1, '#0d081800'); g.fillStyle = q; g.fillRect(x - 120, y - 120, 240, 240); }
  const day = g.createRadialGradient(0, 0, 0, 0, 0, 210); day.addColorStop(0, '#ffe9b48c'); day.addColorStop(1, '#ffe9b400'); g.save(); g.translate(Math.cos(GATE) * R * S * 0.92, Math.sin(GATE) * R * S * 0.92); g.fillStyle = day; g.fillRect(-210, -210, 420, 420); g.restore();
});

// Pilier de pierre : il cache un joueur du rugissement. Trapu, pour ne pas masquer ce qui se passe derrière.
function pillar(k, i) {
  for (let j = 0; j < 8; j++) { const a = j * 0.785 + i; rock(k, Math.cos(a) * 1.0, 0.28, Math.sin(a) * 1.0, [0.46, 0.4, 0.46], j + i); }
  rock(k, 0, 0.75, 0, [1.18, 0.95, 1.14], i, true); rock(k, 0.06, 1.55, -0.04, [0.95, 0.75, 0.92], i + 1, true); rock(k, -0.05, 2.2, 0.02, [0.72, 0.5, 0.7], i + 2, true);
  for (const [u, v, h] of [[0, 0, 0.8], [0.34, 0.1, 0.5], [-0.3, -0.12, 0.55]]) spike(k, u, 2.35, v, 0.24, h, STONE[(i + 2) % 4]);
  crystal(k, 0.95, 0.15, 0.75, 0.62, i); crystal(k, -1.05, 0.1, 0.5, 0.45, i + 1);
}
// Rochers qui bouchent l'entrée, dans l'ordre où ils tombent. Renvoie x, z, taille.
export const PLUG = [[-1.3, 0.2, 1.05], [1.2, 0.1, 1.1], [0, 0.6, 1.2], [-0.6, -0.4, 0.95, 1.25], [0.75, -0.3, 0.95, 1.35], [0.1, 0, 0.85, 2.2], [-1.6, 1.1, 0.6], [1.7, 1.2, 0.65], [0.5, 1.7, 0.5]];

export function buildCavern() {
  seed = 3; const group = new T.Group(), hub = new T.Group(), k = new Kit(), plug = new Kit(); group.add(hub); hub.position.set(HUB.x, 0, HUB.z);
  const floor = new T.Mesh(new T.PlaneGeometry(42, 42).rotateX(-Math.PI / 2), matter(new T.MeshStandardMaterial({ map: ground(), roughness: 0.85 }), 'concrete')); floor.receiveShadow = true; hub.add(floor);
  const deep = new T.Mesh(new T.PlaneGeometry(220, 220).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#17111f' })); deep.position.y = -0.4; hub.add(deep);
  // La paroi : basse devant la caméra, de plus en plus haute au fond.
  for (let ringNo = 0; ringNo < 4; ringNo++) for (let i = 0, n = 50 + ringNo * 6; i < n; i++) {
    const a = (i + ringNo * 0.5) * TAU / n, back = (1 - Math.sin(a)) / 2, r = R + 1 + ringNo * 1.75 + rnd() * 0.5, high = 0.5 + back * (1.6 + ringNo * 2.1); if (off(a, GATE) < 0.115 && ringNo < 3) continue;
    const s = 1.15 + rnd() * 0.5; rock(k, Math.cos(a) * r, high * 0.42, Math.sin(a) * r, [s, 0.55 + high * 0.75, s], (rnd() * 4 | 0), ringNo > 0);
    if (ringNo === 1 && i % 4 === 1) spike(k, Math.cos(a) * r, high, Math.sin(a) * r, 0.55, 1.2 + back * 2.6, STONE[i % 4]);
  }
  for (let i = 0; i < 15; i++) { const a = i * TAU / 15 + 0.2; if (off(a, GATE) > 0.2) crystal(k, Math.cos(a) * (R + 0.35), 0, Math.sin(a) * (R + 0.35), 0.8 + i % 3 * 0.22, i); }
  // Champignons luisants par bouquets, contre la paroi.
  for (let i = 0; i < 22; i++) { const a = i * TAU / 22 + 0.07; if (off(a, GATE) < 0.22) continue; for (let j = 0; j < 4; j++) { const s = 0.5 + (i * 3 + j * 5) % 7 / 9, r = R + 0.18 + j % 2 * 0.26, b = a + (j - 1.5) * 0.018, x = Math.cos(b) * r, z = Math.sin(b) * r, c = i % 2 ? '#7fe9d8' : '#d79bff'; k.tube(0.045 * s, 0.07 * s, 0.42 * s, '#e9e0d2', x, 0.2 * s, z).ball(0.17 * s, c, x, 0.42 * s, z, { scale: [1, 0.62, 1], glow: true }); } }
  for (const [i, q] of PILLARS.entries()) k.at(q.x / U - HUB.x, 0, q.y / U - HUB.z, p => pillar(p, i));
  // L'entrée, au fond à droite, et la lumière du dehors.
  k.at(Math.cos(GATE) * (R + 2.2), 0, Math.sin(GATE) * (R + 2.2), q => {
    q.box(4.6, 4.6, 0.1, '#ffe7ae', 0, 2.1, -2.2, { glow: true }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) rock(q, s * (2.5 - i * 0.1), 0.6 + i * 1.15, -0.2 - i * 0.12, [0.95, 0.95, 1], i + (s > 0 ? 2 : 0), true); for (let i = -2; i < 3; i++) rock(q, i * 0.95, 4.7 - Math.abs(i) * 0.2, -0.5, [1, 0.85, 1], i + 4, true);
    for (const [x, h] of [[-1.3, 0.8], [-0.4, 1.2], [0.5, 0.7], [1.3, 1]]) spike(q, x, 4 - h, -0.1, 0.22, h, STONE[2], [Math.PI, 0, 0]);
  }, [0, Math.PI / 2 - GATE + Math.PI, 0]);
  // « Ne pas déranger », son bois, ses pots de miel vides et ses archives.
  k.at(-6.2, 0, -15.6, q => { for (const s of [-1, 1]) q.tube(0.1, 0.12, 2.2, '#7a4f2c', s * 1.7, 1.1, 0); q.soft(4.4, 1.6, 0.18, '#a9753c', 0, 1.95, 0.1, 0.06).box(4.1, 1.3, 0.05, '#e8cf9c', 0, 1.95, 0.2); word(q, 'NE PAS', 0, 2.24, 0.24, 0.4, '#542490'); word(q, 'DÉRANGER', 0, 1.68, 0.24, 0.4, '#542490'); }, [-0.2, 0.3, 0.02]);
  for (const [x, z, i] of [[4.6, -16.2, 0], [5.6, -15.9, 1], [5.1, -15.2, 2], [-15.7, 4, 3], [-15.2, 5, 4]]) k.at(x, 0, z, q => DEN.honeypot(q), [i === 2 ? 1.4 : 0, i, 0], 1.35);
  for (const [x, z, a] of [[-14.6, -7.6, 0.8], [15.9, 4.6, -1.3]]) k.at(x, 0, z, q => { for (let i = 0; i < 9; i++) q.box(1.5, 0.2, 1.1, i % 2 ? '#f6f3ff' : '#d9cfee', Math.sin(i * 2) * 0.09, 0.1 + i * 0.2, Math.cos(i * 3) * 0.07, { rot: [0, Math.sin(i) * 0.15, 0] }); }, [0, a, 0]);
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 2 + (i * 7 % 13) * 0.42; k.at(Math.cos(a) * r, 0.02 + i * 0.001, Math.sin(a) * r, q => DEN.leaflet(q), [-Math.PI / 2, i, 0], 0.8); } // feuilles échappées du nid
  hub.add(...asKit(k));
  const dx = Math.cos(GATE) * (R + 0.9), dz = Math.sin(GATE) * (R + 0.9); for (const [i, [x, z, s, y = 0]] of PLUG.entries()) rock(plug, dx + x, y + s * 0.65, dz + z, [s, s * 0.9, s], i, true);
  const shut = new T.Group(); shut.add(...asKit(plug)); hub.add(shut);
  group.userData = { floor: floor.material, shine: { color: new T.Color() }, racks: new Map(), shut, plug: { x: dx, z: dz } }; return group;
}

// --- Pendant le combat -------------------------------------------------------
export function cavernStage({ item, mark, beam, puff, light, chevron, signs, U }) {
  const col = new T.Color(), wedge = new T.CircleGeometry(1, 28, -CLAWS.swipe.half, CLAWS.swipe.half * 2).rotateX(-Math.PI / 2), arc = new T.RingGeometry(0.86, 1, 28, 1, -CLAWS.swipe.half, CLAWS.swipe.half * 2).rotateX(-Math.PI / 2);
  let claw = null, slash = null;
  function things(list, boss, now) {
    const seen = list.find(q => q[1] === THING.claw); if (claw && !seen && claw.k > 70) slash = { ...claw, at: now }; claw = seen ? { x: boss?.x ?? seen[2], y: boss?.y ?? seen[3], a: seen[5], k: seen[6] } : null;
    if (slash) { const f = (now - slash.at) / 280; if (f > 1 || f < 0) slash = null; else for (let j = 0; j < 4; j++) mark(arc, slash.x, slash.y, 330 * (0.45 + j * 0.17) * (0.75 + f * 0.3), j % 2 ? '#ffffff' : '#ffd0ff', 1 - f, 0.4 + j * 0.02, -slash.a); }
    for (const [id, kind, x0, y0, r, a, k, c] of list) {
      const own = kind === THING.claw && boss, x = own ? boss.x : x0, y = own ? boss.y : y0, X = x / U, Z = y / U, f = k / 100;
      if (kind === THING.claw) signs.sector(x, y, r, a, CLAWS.swipe.half, f, now);
      else if (kind === THING.cover) { // l'ombre du pilier, où le rugissement ne porte pas
        if (!aids.level) continue; const beat = 0.5 + 0.5 * Math.sin(now / 140); for (const [d, w] of [[95, 46], [150, 54], [210, 62]]) mark('disc', x + Math.cos(a) * d, y + Math.sin(a) * d, w, '#4be08a', 0.42 - d / 900, 0.05); mark('dash', x + Math.cos(a) * 95, y + Math.sin(a) * 95, 46 + beat * 4, '#ffffff', 1, 0.07, now / 900); beam(x + Math.cos(a) * 95, 0.1, y + Math.sin(a) * 95, x + Math.cos(a) * 95, 4.5, y + Math.sin(a) * 95, 0.22, '#4be08a', '#d8ffe6');
      } else if (kind === THING.stack) {
        const t = c ? '#ff4a30' : '#3b8bff', pulse = 0.5 + 0.5 * Math.sin(now / 110); mark('disc', x, y, r, t, 0.28, 0.04); mark('disc', x, y, r * f, t, 0.35, 0.045); mark('thick', x, y, r, '#ffffff', 0.9, 0.05); mark('dash', x, y, r + 16, t, 1, 0.05, now / 800);
        for (let j = 0; j < 4; j++) { const q = j * Math.PI / 2 + 0.785, d = r + (c ? 46 + pulse * 16 : 62 - pulse * 18); signs.arrow(x + Math.cos(q) * d, y + Math.sin(q) * d, q + (c ? 0 : Math.PI), 36, c ? '#ff7a50' : '#8fd0ff'); }
        mark('disc', x, y, 20 + 60 * f, '#140a20', 0.4 * f, 0.06);
      } else if (kind === THING.honey) { mark('disc', x, y, r, '#e8920c', 0.8 * f, 0.03); mark('disc', x + 14, y - 10, r * 0.72, '#ffbe2e', 0.75 * f, 0.034); mark('disc', x - r * 0.55, y + r * 0.45, r * 0.42, '#e8920c', 0.8 * f, 0.031); mark('disc', x + 4, y - 22, r * 0.2, '#fff3c0', 0.9 * f, 0.038); const b = (now / 900 + id * 0.37) % 1; puff(x + Math.sin(id) * 26, 0.05, y + Math.cos(id) * 20, 0.16 * Math.sin(b * Math.PI) * f, '#ffc52e'); }
      else if (kind === THING.clock) {
        const buzz = c || k > 0 ? Math.sin(now / 22) * 0.1 : 0; item(c ? 'alarmOn' : 'alarm').at(X, c ? Math.abs(Math.sin(now / 90)) * 0.12 : 0, Z, 0, 0, buzz, 1.15); if (c) { for (let j = 0; j < 3; j++) { const q = (now / 700 + j / 3) % 1; mark('ring', x, y, 30 + q * 90, '#8fffc0', 1 - q, 0.05); } continue; }
        mark('disc', x, y, r, '#ffe14d', 0.28 + 0.1 * Math.sin(now / 150), 0.04); mark('disc', x, y, r * f, '#6ff0a0', 0.7, 0.045); mark('dash', x, y, r, '#ffffff', 1, 0.05, now / 1000); beam(x, 2.2, y, x, 7, y, 0.3, '#ffe14d', '#fff8d0'); light(id % 2, x, y + 20, '#ffe14d', 20);
      } else if (kind === THING.burrow) { item('burrow').at(X, -0.2 + 0.2 * f, Z, 0, id, 0, Math.max(0.05, f)); if (f > 0.3) for (let j = 0; j < 7; j++) { const q = (now / 600 + j / 7) % 1; puff(x + Math.cos(j * 2.4) * (20 + q * 40), 0.1 + q * 0.7, y + Math.sin(j * 2.4) * (16 + q * 30), 0.2 * (1 - q) * f, '#a08fae'); } }
    }
  }
  // Pierres annoncées par les zones rouges : une ombre, puis la stalactite.
  const falling = ([id, x, y, r, left], now) => { if (left < 0.75) item('stalactite').at(x / U, 1.1 + 15 * (left / 0.75) ** 1.4, y / U, 0, id, 0, 1.25); mark('disc', x, y, r * 0.55 * Math.max(0, 1 - left / 1.4), '#140a20', 0.45, 0.06); if (left > 0.6) puff(x + Math.sin(now / 90 + id) * 14, 3.4 - (now / 500 + id) % 1 * 3.2, y, 0.06, '#c0aecb'); };
  function duties(duty, team, now) { if (duty?.[0] !== DUTY.honey) return; for (const [id] of duty[1]) { const o = team.find(q => q.p[0] === id); if (!o) continue; item('honeypot').at(o.x / U, 2.3 + Math.sin(now / 220) * 0.08, o.y / U, 0, now / 700, Math.sin(now / 160) * 0.15, 1.2); mark('thick', o.x, o.y, 44, '#ffc52e', 0.95, 0.05); const q = (now / 500) % 1; puff(o.x, 2.2 * (1 - q), o.y + 6, 0.09, '#ffc52e'); } }
  function mood(x, y, state, size, r, now) {
    if (state === 5) { item('nest').at(x / U, 0, y / U, 0, 0.4, 0, 2.5); mark('disc', x, y, r * 3.6, '#5b78ff', 0.3 + 0.1 * Math.sin(now / 400), 0.05); light(0, x, y, '#7f8cff', 25); }
    if (state === 20) { light(0, x, y, '#ff7a30', 45); for (let j = 0; j < 4; j++) { const q = 1 - (now / 700 + j / 4) % 1; mark('ring', x, y, r + q * 260, '#ff8a3c', 0.9 * (1 - q), 0.06); } for (let j = 0; j < 14; j++) { const q = 1 - (now / 600 + j * 0.618) % 1, a = j * 2.4; puff(x + Math.cos(a) * (r + q * 170), 0.4 + (1 - q) * size * 1.7, y + Math.sin(a) * (r + q * 170), 0.13 * q, j % 2 ? '#ffffff' : '#ffc9a0'); } }
  }
  return { things, falling, duties, mood, tint: col };
}

// --- Introduction ------------------------------------------------------------
export function cavernTale(o, t, team, map, { crowd, chief, item, mark, puff, beam, light, head, FAR, U }) {
  map.visible = true; map.position.set(FAR - HUB.x, 0, -HUB.z); const X = x => (FAR + x) * U, heads = {}, b = o.bear, S = b.size, { plug, shut } = map.userData; shut.visible = o.shut;
  item('nest').at(FAR, 0, 0, 0, 0.4, 0, 1.9); (b.lying ? crowd(b.shut ? 'gryzzly-dort' : 'gryzzly-guette', () => sleeper(!b.shut), 1) : chief(BEAR)).put(FAR + b.x + Math.sin(t * 60) * 0.05 * (b.roar === null ? 0 : 1), b.y, b.z, b.yaw, S, { lie: b.lie, tilt: b.tilt, arms: b.arms }); heads.bear = b.lying ? head(b.x - 0.8 * S, b.y + 1.5 * S, b.z) : head(b.x, b.y + 2.75 * S, b.z);
  if (b.sleep) { mark('disc', X(0), 0, 90, '#5b78ff', 0.25, 0.05); for (let j = 0; j < 3; j++) { const q = (t / 2.6 + j / 3) % 1; puff(X(0.9 + q * 1.3), b.y + 1.75 * S + q * 1.6, 0.7 * U, 0.14 * Math.sin(q * Math.PI), '#cfe0ff'); } }
  if (o.glow > 0) { light(0, X(-1.8), 1.9 * U, '#ffe03a', 6 * o.glow); }
  if (b.roar !== null) { light(0, X(0), 1 * U, '#ff8a3c', 70); for (let j = 0; j < 5; j++) { const q = (b.roar * 3 + j / 5) % 1; mark('ring', X(0), 0, 60 + q * 420, '#ffcf9a', 1 - q, 0.1); } for (let j = 0; j < 30; j++) { const q = (b.roar * 2 + j * 0.618) % 1, a = j * 2.4; item('leaflet').at(FAR + Math.cos(a) * (1 + q * 7), 0.6 + q * (1 - q) * 9, Math.sin(a) * (1 + q * 5), a + q * 7, a, q * 5, 1); }
    for (let j = 0; j < 5; j++) { const q = (b.roar * 1.7 + j * 0.37) % 1, x = Math.sin(j * 5) * 8, z = -5 + j * 2.2; item('stalactite').at(FAR + x, 1 + 11 * (1 - q) ** 1.3, z, 0, j, 0, 0.9); mark('disc', X(x), z * U, 45 * q, '#140a20', 0.5, 0.06); } }
  team.forEach(({ job, color }, i) => {
    const c = o.crew(i); crowd('p' + job + color, () => employee(job, color), 8).put(FAR + c.x, c.y, c.z, c.yaw, 1.12, { walk: c.walk, arms: c.arms }); if (!i) heads.team = head(c.x, 2.75, c.z); if (i === 1) heads.mate = head(c.x, 2.75, c.z);
    if (c.lamp) { const u = Math.sin(c.yaw), v = Math.cos(c.yaw), lx = c.x + u * 0.62 + v * 0.35, lz = c.z + v * 0.62 - u * 0.35; item('lamp').at(FAR + lx, 1.15 + c.y, lz, 0.25, c.yaw, 0, 1.1); mark('disc', X(lx + u * 3), (lz + v * 3) * U, 40, '#fff3b0', 0.1, 0.04, 0, null, true); beam(X(lx + u * 0.3), 1.1, (lz + v * 0.3) * U, X(lx + u * 2.9), 0.1, (lz + v * 2.9) * U, 0.13, '#2e2a18', '#4a452c'); }
  });
  if (o.sheet) item('leaflet').at(FAR + o.sheet.x, o.sheet.y, o.sheet.z, -1.2 + o.sheet.k * 0.9, -0.5, Math.sin(t * 9) * 0.06, 1.25);
  if (o.duck.seen) { const d = o.duck; crowd('canard-caverne', () => duck('#ffd21f', false, true), 1).put(FAR + d.x, d.y, d.z, d.yaw, 1, { tilt: d.tilt, arms: { l: 0, r: 0, wide: d.cry === null ? 0.05 : 0.9 } }); heads.duck = head(d.x, 1.4, d.z); if (d.cry !== null) for (let j = 0; j < 4; j++) { const q = d.cry * 1.5 - j * 0.22; if (q > 0 && q < 1) mark('ring', X(d.x), d.z * U, 20 + q * 330, '#ffe14d', 1 - q, 0.06); } }
  if (!o.shut && t > 20) for (const [i, [x, z, s, y = 0]] of PLUG.entries()) item('boulder').at(FAR + plug.x + x, y + s * 0.65 - 0.8 * s + o.rocks(i), plug.z + z, i, i * 2, 0, s);
  if (o.dust !== null) for (let j = 0; j < 70; j++) { const a = j * 2.4, q = o.dust; puff(X(plug.x + Math.cos(a) * (0.6 + q * (2 + j % 4))), 0.3 + j % 5 * 0.4 + q, (plug.z + 1 + Math.sin(a) * (0.5 + q * 2.4)) * U, 0.3 * (1 - q), j % 2 ? '#b3a3bf' : '#8d7b98'); }
  return heads;
}
