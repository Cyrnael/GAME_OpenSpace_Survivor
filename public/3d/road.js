// La tournée de livraison en 3D : le camion reste sur place, c'est la route qui défile et qui tourne.
import * as T from 'three';
import { BED, TRUCK, ROUTE, MAPS } from '../../src/maps.js';
import { DANGER, RISK, PART, SPOTS, REPAIR, SCROLL, laneX, bridgeY } from '../../src/road.js';
import { Kit } from './kit.js';
import { asKit, paint, U } from './decor.js';

const L = BED.x / U, R = (BED.x + BED.w) / U, FRONT = BED.y / U, BACK = (BED.y + BED.h) / U, NOSE = TRUCK.y / U, MID = (L + R) / 2, HEAD = BED.y - TRUCK.y;
export const LOW = -1.6; // hauteur de la route sous le plateau
const LONG = 125, FAR = -78, REP = 12.5, PIVOT = 20; // longueur de route affichée, son bout, longueur du motif, point autour duquel elle tourne
// Hauteur du sol à cet endroit : le plateau, ou la route en contrebas.
export function floorAt(x, y) { const dx = Math.max(BED.x - x, 0, x - BED.x - BED.w), dy = Math.max(BED.y - y, 0, y - BED.y - BED.h), d = Math.hypot(dx, dy); return d <= 0 ? 0 : LOW * Math.min(1, d / 34); }

let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const asphalt = () => paint(1024, 512, g => { // 44 unités de large, 12,5 de long
  const p = 1024 / 44; g.fillStyle = '#5d646d'; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 26000; i++) { g.fillStyle = rnd() > 0.5 ? '#ffffff12' : '#0a0e1622'; g.fillRect(rnd() * 1024, rnd() * 512, 2, 3); }
  g.fillStyle = '#4c535c55'; for (const x of [-6.3, 6.3]) for (const w of [-3.4, 3.4]) g.fillRect(512 + (x * 2 + w) * p - 20, 0, 40, 512);
  g.fillStyle = '#f1f0e6'; for (const x of [-19.4, 19.4]) g.fillRect(512 + x * p - 6, 0, 12, 512);
  for (const x of [-6.6, 6.6]) g.fillRect(512 + x * p - 5, 90, 10, 230);
}, [1, LONG / REP]);
const grass = () => paint(512, 256, g => { g.fillStyle = '#7bb35e'; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 9000; i++) { g.fillStyle = rnd() > 0.5 ? '#97c972' : '#619a4c'; g.globalAlpha = 0.45; g.fillRect(rnd() * 512, rnd() * 256, 3, 6); } g.globalAlpha = 0.35; for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? '#a9cf74' : '#5c9148'; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 256, 20 + rnd() * 46, 8 + rnd() * 18, rnd(), 0, 7); g.fill(); } }, [5, LONG / REP]);
const planks = () => paint(512, 1024, g => {
  g.fillStyle = '#a98357'; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 8; i++) { g.fillStyle = ['#b28b5d', '#a57e52', '#ad8659', '#9f7a50'][i % 4]; g.fillRect(i * 64 + 1, 0, 62, 1024); g.fillStyle = '#5f452c'; g.fillRect(i * 64 - 1, 0, 3, 1024); for (let j = 0; j < 60; j++) { g.fillStyle = rnd() > 0.5 ? '#ffffff12' : '#3a241420'; g.fillRect(i * 64 + 4 + rnd() * 56, rnd() * 1024, 2, 30 + rnd() * 90); } for (let j = 0; j < 9; j++) { g.fillStyle = '#4c3825'; g.fillRect(i * 64 + 8 + j % 2 * 44, 20 + j * 122, 5, 5); } }
  const line = (x, y, w, h) => { for (let d = 0; d < Math.max(w, h); d += 32) { g.fillStyle = d / 32 % 2 ? '#2a2d33' : '#e8e4d8'; g.fillRect(w > h ? x + d : x, w > h ? y : y + d, w > h ? 32 : w, w > h ? h : 32); } };
  line(0, 0, 512, 9); line(0, 1015, 512, 9); line(0, 0, 9, 1024); line(503, 0, 9, 1024);
});

// Petits décors du bord de route : ils défilent et suivent les virages.
const tree = (k, a, b) => { k.tube(0.2, 0.3, 1.6, '#7a573a', 0, 0.8, 0); for (const [x, y, z, r] of [[0, 2.6, 0, 1.35], [0.8, 2, 0.3, 0.9], [-0.75, 2.1, -0.3, 0.95], [0.1, 3.6, 0.1, 0.85]]) k.blob(r, 9, y > 3 ? b : a, x, y, z); };
const fir = k => { k.tube(0.18, 0.22, 1, '#6b4c33', 0, 0.5, 0); for (let i = 0; i < 3; i++) k.cone(1.5 - i * 0.38, 1.9, ['#3f7f4c', '#4b8f57', '#5aa165'][i], 0, 1.7 + i * 1.05, 0); };
const bush = k => { for (const [x, z, r] of [[0, 0, 0.7], [0.7, 0.2, 0.5], [-0.6, 0.1, 0.55]]) k.blob(r, 8, '#689f4a', x, r * 0.6, z); };
const lamppost = k => { k.tube(0.09, 0.13, 7, '#8b94a0', 0, 3.5, 0).box(2.6, 0.12, 0.14, '#8b94a0', 1.2, 7, 0).soft(1, 0.16, 0.4, '#5b636e', 2.3, 6.95, 0).box(0.8, 0.04, 0.3, '#fff3cf', 2.3, 6.86, 0, { glow: true }); };
const kilometre = k => { k.soft(0.5, 0.8, 0.35, '#f4f1e6', 0, 0.4, 0, 0.12).soft(0.52, 0.3, 0.37, '#c98a3a', 0, 0.72, 0, 0.1); };
const house = k => { k.box(6, 3.4, 5, '#efe3cf', 0, 1.7, 0).box(4.4, 0.3, 5.8, '#b8694a', -1.75, 4.3, 0, { rot: [0, 0, 0.62] }).box(4.4, 0.3, 5.8, '#a95d40', 1.75, 4.3, 0, { rot: [0, 0, -0.62] }).box(1, 1.8, 0.1, '#7a5a3f', 0, 0.9, 2.52); for (const x of [-1.9, 1.9]) k.box(1, 1, 0.1, '#9cc6df', x, 1.9, 2.52); k.box(0.6, 1.4, 0.6, '#a95d40', 1.4, 5, -1); };
const board = k => { for (const x of [-1.7, 1.7]) k.box(0.18, 3.4, 0.18, '#8b94a0', x, 1.7, 0); k.soft(4.6, 2.1, 0.16, '#35507a', 0, 3.6, 0, 0.1).box(4.3, 1.8, 0.02, '#f2f5f8', 0, 3.6, 0.09).box(4.1, 1.6, 0.02, '#35507a', 0, 3.6, 0.1).box(2.4, 0.26, 0.02, '#f2f5f8', -0.5, 3.95, 0.12).box(1.7, 0.26, 0.02, '#f2f5f8', -0.85, 3.35, 0.12).box(0.24, 0.9, 0.02, '#f2f5f8', 1.45, 3.55, 0.12).cone(0.36, 0.5, '#f2f5f8', 1.45, 4.15, 0.12); };
// Pile de colis sur le plateau, qui remplit tout son emplacement.
function cargo(k, w, d, tall) {
  k.box(w, 0.16, d, '#8d6a45', 0, 0.08, 0); let n = 0; const cols = Math.max(1, Math.round(w / 1)), rows = Math.max(1, Math.round(d / 1)), cw = w / cols, cd = d / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { let y = 0.16; for (let q = 0, h = tall + (i * 7 + j * 5) % 3 * 0.3; y < h; q++) { const t = 0.45 + (i * 3 + j * 5 + q * 7) % 4 * 0.1; k.box(cw * 0.96, t, cd * 0.96, ['#b98549', '#c99a5e', '#ad7a42', '#c08d52'][n++ % 4], (i + 0.5) * cw - w / 2, y + t / 2, (j + 0.5) * cd - d / 2).box(0.12, t + 0.01, cd * 0.97, '#e8cf9c', (i + 0.5) * cw - w / 2, y + t / 2, (j + 0.5) * cd - d / 2); if (n % 2) k.box(cw * 0.3, t * 0.4, 0.02, '#ffffff', (i + 0.68) * cw - w / 2, y + t * 0.45, (j + 0.98) * cd - d / 2); y += t; } }
}
// Une ridelle de longueur len, en trois panneaux. broken : ce qu'il en reste.
function rail(len, broken) {
  const k = new Kit(), n = Math.round(len / 3.3), s = len / n; for (let i = 0; i <= n; i++) k.box(0.22, broken ? 0.45 : 1.02, 0.22, '#4a515c', -len / 2 + i * s, broken ? 0.1 : 0.4, 0);
  for (let i = 0; i < n; i++) { const x = -len / 2 + (i + 0.5) * s; if (broken) { k.box(0.5, 0.2, 0.1, '#c9c4b4', x - s * 0.36, 0.2, 0, { rot: [0.3, 0, 0.5] }).box(0.4, 0.18, 0.1, '#b9b4a4', x + s * 0.37, 0.12, 0.05, { rot: [-0.4, 0, -0.4] }); continue; } for (const y of [0.28, 0.66]) k.soft(s - 0.2, 0.3, 0.1, y > 0.5 ? '#e2ddcd' : '#cfc9b8', x, y, 0, 0.03); }
  return k;
}
function cab(k) {
  const z = (NOSE + FRONT) / 2, d = FRONT - NOSE; // la cabine, basse : on voit la route par-dessus
  k.at(MID, 0, z, q => {
    // Creuse à l'avant : un plancher, deux montants, un toit et une cloison, pour qu'on puisse s'asseoir derrière le pare-brise.
    q.soft(9.2, 1.45, d - 0.5, '#efe9da', 0, -0.375, 0, 0.2).soft(9.2, 2.5, 1.5, '#efe9da', 0, 0.15, 1.12, 0.3).soft(8.6, 0.36, d - 0.75, '#dfd8c6', 0, 1.88, -0.05, 0.15).box(8.5, 1.5, 0.06, '#2c4157', 0, 1.05, 0.36).box(8.5, 0.04, 2.1, '#33465a', 0, 0.37, -0.75);
    for (const s of [-1, 1]) q.soft(0.42, 1.5, 2.4, '#efe9da', s * 4.38, 1.05, -0.65, 0.1);
    q.box(9.24, 0.4, d - 0.46, '#3d4658', 0, -0.2, 0);
    for (const s of [-1, 1]) { q.soft(0.35, 1, 0.7, '#2b303a', s * 5, 0.8, -1.2, 0.08).box(0.7, 0.1, 0.1, '#2b303a', s * 4.7, 0.9, -1.2).tube(0.17, 0.17, 2.3, '#a9b2bd', s * 3.95, 2.1, 1.35).tube(0.2, 0.2, 0.25, '#6d7681', s * 3.95, 3.2, 1.35); q.box(1.4, 0.14, 0.5, '#ffb03a', s * 2.6, 2.12, 0.2, { glow: true }); }
    q.soft(2.6, 0.5, 1.3, '#59616e', 0, 2.15, 0.6, 0.08); for (let i = 0; i < 6; i++) q.box(0.22, 0.05, 1, '#2a2f38', -0.95 + i * 0.38, 2.42, 0.6); // capot du moteur, avec ses grilles
    q.box(9.6, 0.5, 0.4, '#3d4658', 0, -1, -d / 2 + 0.1);
  });
  k.box(R - L + 0.3, 1.5, 0.2, '#59616e', MID, 0.5, FRONT - 0.12); for (let i = 0; i < 9; i++) k.box(0.12, 1.5, 0.26, '#3f4651', L + 0.7 + i * 1.08, 0.5, FRONT - 0.1);
}
function chassis(k) {
  k.box(R - L + 0.24, 0.34, BACK - FRONT + 0.24, '#3b414c', MID, -0.2, (FRONT + BACK) / 2).box(R - L - 2, 0.5, BACK - NOSE, '#2a2e36', MID, -0.7, (NOSE + BACK) / 2);
  k.box(R - L, 0.35, 0.3, '#565e6a', MID, -0.75, BACK + 0.1); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) k.box(0.75, 0.24, 0.05, i ? '#ffb03a' : '#ff4a3a', MID + s * (4.3 - i * 0.9), -0.75, BACK + 0.27, { glow: true });
  k.box(1.9, 0.42, 0.05, '#f7f7f2', MID, -0.75, BACK + 0.27); for (let i = 0; i < 9; i++) k.box(i % 3 ? 0.05 : 0.1, 0.28, 0.02, '#14181b', MID - 0.7 + i * 0.17, -0.75, BACK + 0.3); // plaque : un code-barres
}
const wheel = () => { const k = new Kit(); k.tube(0.8, 0.8, 0.7, '#22262d', 0, 0, 0, { rot: [0, 0, Math.PI / 2] }).tube(0.42, 0.42, 0.74, '#b9c1cb', 0, 0, 0, { rot: [0, 0, Math.PI / 2] }); for (let i = 0; i < 5; i++) k.box(0.76, 0.12, 0.12, '#5b636e', 0, Math.cos(i * 1.257) * 0.25, Math.sin(i * 1.257) * 0.25); return k; };
// Pont bas : tablier, piles, et un panneau par couloir. Les panneaux rayés ferment les couloirs interdits.
function deck() { const k = new Kit(); k.box(52, 1.5, 3.4, '#b9b3a6', MID, 6.2, 0).box(52, 0.4, 3.9, '#99938a', MID, 7.1, 0); for (const s of [-1, 1]) k.box(2, 8.4, 3, '#a8a296', MID + s * 23, 1.4, 0); for (let i = 0; i < 24; i++) k.box(0.1, 0.9, 0.1, '#6d7681', MID - 24 + i * 2.1, 7.7, 1.7); k.box(50, 0.12, 0.14, '#6d7681', MID, 8.15, 1.7); return k; }
function gate() { const w = (R - L) / RISK.lanes, k = new Kit(); k.box(w - 0.1, 4.6, 0.9, '#3a3f48', 0, 3.3, 0); for (let i = 0; i < 5; i++) k.box(w - 0.1, 0.46, 0.04, i % 2 ? '#23272e' : '#ff5340', 0, 1.25 + i * 0.46, 0.47, { glow: true }); for (const a of [-1, 1]) k.box(1.9, 0.36, 0.06, '#ffffff', 0, 4.6, 0.5, { rot: [0, 0, a * 0.785], glow: true }); return k; }
function free() { const k = new Kit(); k.box(2.8, 1.5, 0.3, '#0f6b3c', 0, 6.3, 1.75).box(0.4, 0.7, 0.06, '#8dffc0', 0, 6.55, 1.93, { glow: true }); for (const a of [-1, 1]) k.box(0.8, 0.3, 0.06, '#8dffc0', a * 0.24, 6.08, 1.93, { rot: [0, 0, a * 0.785], glow: true }); return k; }
export function buildRoad() {
  const group = new T.Group(), parts = {}, still = new Kit(), add = (kit, into = group) => { const g = new T.Group(); g.add(...asKit(kit)); into.add(g); return g; };
  chassis(still); cab(still);
  for (const { kind, x, y, w, h } of MAPS[ROUTE].obstacles) still.at((x + w / 2) / U, 0, (y + h / 2) / U, k => cargo(k, w / U, h / U, kind === 'cargo' ? 1.5 : 0.9));
  const body = add(still), floor = new T.Mesh(new T.PlaneGeometry(R - L, BACK - FRONT).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: planks(), roughness: 0.75 })); floor.position.set(MID, 0, (FRONT + BACK) / 2); floor.receiveShadow = true; group.add(floor);
  const sides = [[L - 0.02, (FRONT + BACK) / 2, Math.PI / 2, BACK - FRONT], [R + 0.02, (FRONT + BACK) / 2, Math.PI / 2, BACK - FRONT], [MID, BACK + 0.02, 0, R - L]].map(([x, z, turn, len]) => [false, true].map(broken => { const g = add(rail(len, broken)); g.position.set(x, 0, z); g.rotation.y = turn; return g; }));
  // Des lots pour tout ce qui se répète.
  const lot = (kit, n) => { const list = asKit(kit).map(m => { const i = new T.InstancedMesh(m.geometry, m.material, n); i.castShadow = m.castShadow; i.receiveShadow = m.receiveShadow; i.frustumCulled = false; group.add(i); return i; }); return { n, put(j, m) { for (const i of list) i.setMatrixAt(j, m); }, end() { for (const i of list) i.instanceMatrix.needsUpdate = true; } }; };
  const kinds = [k => tree(k, '#6fae4c', '#86c25e'), k => tree(k, '#8fb84a', '#a5cb5f'), fir, bush, lamppost, kilometre, house, board], count = [16, 12, 18, 30, 10, 10, 3, 2];
  const wild = kinds.map((make, i) => { const k = new Kit(); make(k); const l = lot(k, count[i]); l.spots = Array.from({ length: count[i] }, (_, j) => { const s = j % 2 ? 1 : -1, tidy = i === 4 || i === 5; return { x: s * (i === 4 ? 21.6 : i === 5 ? 22.6 : i === 6 ? 40 + rnd() * 9 : i === 7 ? 27 : 25 + rnd() ** 1.5 * 34), z: (j + (tidy ? 0.5 : rnd())) * LONG / count[i], yaw: i === 4 ? s > 0 ? Math.PI : 0 : i > 5 ? -s * 0.25 : tidy ? 0 : rnd() * 6, s: tidy || i > 5 ? 1 : 0.8 + rnd() * 0.7 }; }); return l; });
  const wheels = lot(wheel(), 8), spots = [[NOSE + 1.3, 5], [18, 4.75], [23, 4.75], [25.2, 4.75]];
  // Rubans qui suivent le virage : herbe, route, glissières.
  const ribbon = (w, x, y, material, shade = true) => { const geo = new T.PlaneGeometry(w, LONG, 1, 50).rotateX(-Math.PI / 2), m = new T.Mesh(geo, material), p = geo.attributes.position, base = p.array.slice(); m.position.set(MID + x, y, FAR + LONG / 2); m.receiveShadow = shade; m.frustumCulled = false; group.add(m); return { curve(k) { for (let i = 0; i < p.count; i++) p.setX(i, base[i * 3] + k * (base[i * 3 + 2] + FAR + LONG / 2 - PIVOT) ** 2); p.needsUpdate = true; } }; };
  const lawn = new T.MeshStandardMaterial({ map: grass(), roughness: 1 }), tar = new T.MeshStandardMaterial({ map: asphalt(), roughness: 0.92 }), steel = new T.MeshStandardMaterial({ color: '#c3cad3', roughness: 0.5 });
  const strips = [ribbon(170, 0, LOW - 0.06, lawn), ribbon(44, 0, LOW, tar), ...[-1, 1].flatMap(s => [ribbon(0.5, s * 22.2, LOW + 0.85, steel), ribbon(0.9, s * 22.4, LOW + 0.012, new T.MeshStandardMaterial({ color: '#8d8678', roughness: 1 }))])];
  const bridge = new T.Group(), gates = []; bridge.add(...asKit(deck())); for (let i = 0; i < RISK.lanes; i++) { const shut = new T.Group(), open = new T.Group(); shut.add(...asKit(gate())); open.add(...asKit(free())); shut.position.x = open.position.x = laneX(i) / U; bridge.add(shut, open); gates.push([shut, open]); } bridge.visible = false; group.add(bridge);
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3(); let bent = 0;
  const put = (l, j, x, y, z, yaw, size, rx = 0) => l.put(j, m.compose(v.set(x, y, z), q.setFromEuler(e.set(rx, yaw, 0, 'YXZ')), s.setScalar(size)));
  // off : chemin parcouru ; curve : courbure ; states : [vie, ouvert] de chaque partie ; danger, comme dans src/road.js
  group.userData.tick = ({ off, curve = 0, states, danger, now, dock = 0 }) => {
    const run = off / U; for (const map of [lawn.map, tar.map]) map.offset.y = run / REP % 1;
    if (Math.abs(curve - bent) > 1e-6 || !strips.ready) { bent = curve; strips.ready = true; for (const r of strips) r.curve(bent); }
    const away = z => bent * (z - PIVOT) ** 2;
    for (const l of wild) { l.spots.forEach((o, j) => { const z = FAR + (o.z + run) % LONG; put(l, j, MID + o.x + away(z), LOW, z, o.yaw, o.s); }); l.end(); }
    for (let j = 0; j < 8; j++) { const [z, x] = spots[j >> 1]; put(wheels, j, MID + (j % 2 ? 1 : -1) * x, LOW + 0.8, z, 0, 1, -run / 0.8 % 6.283); } wheels.end();
    for (const [i, [whole, wreck]] of sides.entries()) { const [hp, open] = states?.[i] ?? [100, 0]; const gone = dock && i === (dock > 0 ? 1 : 0); whole.visible = !open && !gone; wreck.visible = !!open && !gone; const lean = (1 - hp / 100) * 0.28; if (i < 2) whole.rotation.set(0, Math.PI / 2, (i ? -1 : 1) * 0, 'YXZ'); whole.rotation.x = (i === 0 ? -1 : 1) * lean + (hp < 60 ? Math.sin(now / 40 + i) * 0.015 : 0); }
    bridge.visible = danger?.[0] === DANGER.bridge; if (bridge.visible) { bridge.position.set(0, 0, bridgeY(danger[1] / 100) / U); for (const [i, [shut, open]] of gates.entries()) { shut.visible = i !== danger[2]; open.visible = i === danger[2]; } }
  };
  group.userData.tick({ off: 0, now: 0 });
  group.userData.shine = body.children.find(m => m.material.isMeshBasicMaterial).material; parts.length = 0;
  return group;
}
// Courbure de la route pendant un virage : la route part du côté opposé à la poussée.
export const bendOf = d => { if (d?.[0] !== DANGER.bend) return 0; const t = d[1] / 100, k = Math.min(1, Math.max(0, (t + 1.4) / 1.6)) * Math.min(1, Math.max(0, (RISK.bend.last + 0.2 - t) / 1.2)); return -d[2] * 0.0085 * k * k * (3 - 2 * k); };

// Ce qui bouge sur le camion : fumée du moteur, éclats, couloirs du pont, sens de la poussée, endroits à réparer.
export function roadStage({ mark, puff, light, beam, chevron, U }) {
  return {
    draw(rd, me, now) {
      const [, speed, stopped, parts, d] = rd, [hp] = parts[PART.engine], bad = 1 - hp / 100, x0 = MID * U, y0 = (NOSE + 2.6) * U;
      if (bad > 0.3) for (let j = 0, n = Math.round(4 + bad * 12); j < n; j++) { const f = (now / (stopped ? 1500 : 800) + j / n) % 1; puff(x0 + Math.sin(j * 5) * 34 + f * 14, 2.4 + f * (stopped ? 4 : 2), y0 + f * (stopped ? 20 : 170), (0.2 + f * 0.75) * bad, stopped ? '#3c3a3f' : '#8d8b90'); }
      if (stopped) light(1, x0, y0 + 60, '#ff5a30', 30 + 30 * Math.sin(now / 90));
      if (speed > 40) for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { const f = (now / 420 + j / 4 + s * 0.13) % 1; puff((MID + s * 4.6) * U, LOW + 0.25 + f * 0.5, (BACK + 0.3 + f * 4) * U, 0.3 * (1 - f) * speed / 100, '#cfc8bb'); }
      for (const [i, [life, open, fix]] of parts.entries()) if (life < 100) { // endroit où se tenir
        const { x, y } = SPOTS[i], c = open || i === PART.engine && stopped ? '#ff5a3c' : '#ffb347', near = me && Math.hypot(me.x - x, me.y - y) < REPAIR.r, beat = Math.sin(now / 170) * 3;
        if (life > 85 && !fix && !near) { mark('dash', x, y, REPAIR.r, '#ffffff', 0.35, 0.04); continue; }
        mark('disc', x, y, REPAIR.r, fix ? '#3fe08a' : c, 0.22, 0.03); mark('disc', x, y, REPAIR.r * life / 100, '#3fe08a', 0.34, 0.035); mark(fix ? 'ring' : 'dash', x, y, REPAIR.r + beat, fix ? '#9dffc8' : c, 0.95, 0.045, now / 1400);
        if (fix) for (let j = 0; j < 5; j++) { const f = (now / 380 + j * 0.37) % 1; puff(x + Math.cos(j * 2.4 + now / 200) * 30 * f, 0.5 + f * 1.2, y + Math.sin(j * 2.4) * 26 * f, 0.09 * (1 - f), j % 2 ? '#ffe9a0' : '#ffb347'); }
      }
      if (!d) return; const t = d[1] / 100, w = BED.w / RISK.lanes, blink = 0.55 + 0.45 * Math.sin(now / 90);
      if (d[0] === DANGER.bridge && t < 1.3) for (let i = 0; i < RISK.lanes; i++) {
        const x = laneX(i), safe = i === d[2], m = mark('square', x, BED.y + BED.h / 2, 1, safe ? '#1fd07a' : '#ff2a20', safe ? 0.3 : 0.18 + 0.2 * blink, 0.03); m?.scale.set((w / 2 - 3) / U, 1, BED.h / 2 / U);
        for (let y = 0; y < 5; y++) safe ? mark('ring', x, BED.y + 64 + y * 128, 34 + 5 * blink, '#d9ffe8', 0.9, 0.05) : [-1, 1].forEach(a => { const c = mark('square', x, BED.y + 64 + y * 128, 1, '#ffd9d2', 0.75 * blink, 0.05, a * 0.785); c?.scale.set(0.75, 1, 0.13); });
      }
      if (d[0] === DANGER.bend && t < RISK.bend.last) for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const f = (now / 700 + i / 4) % 1; mark(chevron, x0 + d[2] * (f - 0.5) * BED.w * 0.9, BED.y + 80 + j * 160, 36, t < 0 ? '#ffd23f' : '#ff7a30', Math.sin(f * Math.PI) * (t < 0 ? 0.55 + 0.35 * blink : 0.95), 0.05, d[2] * Math.PI / 2); }
      if (d[0] === DANGER.bend) { const side = d[2] > 0 ? BED.x + BED.w - 12 : BED.x + 12, m = mark('square', side, BED.y + BED.h / 2, 1, '#ff2a20', 0.3 + 0.35 * blink, 0.045); m?.scale.set(0.3, 1, BED.h / 2 / U); }
      if (d[0] === DANGER.block) { const m = mark('square', x0, BED.y + 85, 1, '#ffb347', 0.14 + 0.14 * blink, 0.03); m?.scale.set(BED.w / 2 / U, 1, 85 / U); for (let i = 0; i < 3; i++) mark(chevron, laneX(i), BED.y + 90 - (now / 12 % 40), 30, '#ffd23f', 0.8, 0.05, Math.PI); }
    },
    // Coup de Klaxon : des ondes en éventail, devant celui qui souffle.
    blast(x, y, a, life) { const f = 1 - life; for (let j = 0; j < 4; j++) { const r = 60 + (f + j * 0.12) * 460; for (let u = -3; u < 3; u++) { const p = a + u * 0.18, q = p + 0.18; beam(x + Math.cos(p) * r, 0.9 + j * 0.1, y + Math.sin(p) * r, x + Math.cos(q) * r, 0.9 + j * 0.1, y + Math.sin(q) * r, 0.22 * life, '#ffd23f', '#fff6d0'); } } light(0, x, y, '#ffd23f', 60 * life); },
  };
}
// Camion vu de derrière, un peu au-dessus, avec la route devant.
export const REAR = { fov: 38, h: 17, back: 20.5, aim: 17.6 };
export function lookRear(cam, eye, w, h, sway = 0, roll = 0, slide = 0) {
  const narrow = Math.max(1, 1.5 / (w / h)), x = MID + (eye.x / U - MID) * 0.35, z = BACK + (eye.y / U - 20) * 0.12 + slide; cam.fov = REAR.fov;
  cam.position.set(x + sway, REAR.h * narrow, z + REAR.back * narrow - 2); cam.up.set(0, 1, 0); cam.lookAt(MID + (x - MID) * 0.7, 0, REAR.aim + slide); if (roll) cam.rotateZ(roll); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  return h / (2 * Math.tan(REAR.fov * Math.PI / 360) * cam.position.distanceTo(new T.Vector3(MID, 0, 20 + slide)));
}
export const speedOf = rd => SCROLL * rd[1] / 100;
