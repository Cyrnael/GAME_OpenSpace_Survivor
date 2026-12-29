// La tour de bureaux en 3D, vue de côté : murs, planchers qui tombent, échelles, ascenseur, fenêtres, nacelle du laveur.
// x va de gauche à droite, la hauteur du jeu devient la hauteur de l'image ; z ne sert qu'à ranger les gens les uns devant les autres.
import * as T from 'three';
import { STAGES, SIDE, BASE, DESK, COL, LEVELS_UP, LIFT, VIEW, FOOT, levelY, solidsOf, STACK, crackX, crackY } from '../../src/tour.js';
import { TOP, SKY, paintSky, paintWall } from '../tour-art.js';
import { Kit } from './kit.js';
import { matter } from './look.js';
import { asKit, paint, U } from './decor.js';

export const LANE = { cabin: -0.45, things: 0.75, foes: 0.55, team: 1.12, shots: 1.3, fx: 1.2, boss: 1.1 };
const BACK = -1.45, FRONT = 1.6, X = x => x / U, Y = y => (BASE - y) / U, L = X(SIDE.l), R = X(SIDE.r), HIGH = Y(TOP);
const SLAB = ['#93a5a0', '#b98d5a', '#8a9c86', '#7d5236', '#707993'], EDGE = ['#5a6b68', '#7d5a35', '#546659', '#40281a', '#434b62'], LIGHT = [
  { sun: '#fff0d2', power: 2.3, sky: '#dbe8ff', soft: 1.15 }, { sun: '#ffe6bd', power: 2.3, sky: '#ffeed8', soft: 1.1 }, { sun: '#f4ffe6', power: 2.1, sky: '#e2f3e6', soft: 1.15 }, { sun: '#ffd9a0', power: 2.4, sky: '#f0d4c0', soft: 1.05 }, { sun: '#c3cfff', power: 1.9, sky: '#9aa8ea', soft: 1.15 }];

// Caméra fixe : toute la tour tient à l'écran, quel que soit son format. Renvoie le nombre de pixels par unité.
export function frameTower(cam, sun, w, h, eye, near = false) {
  const t = Math.tan(cam.fov * Math.PI / 360), high = VIEW.h / U * (near ? 0.86 : 1), wide = VIEW.w / U * (near ? 1 : 1.05), d = near ? high / 2 / t : Math.max(high / 2 / t, wide / 2 / t / (w / h)), sx = eye ? (eye.shake?.[0] ?? 0) / U : 0, sy = eye ? (eye.shake?.[1] ?? 0) / U : 0;
  const cx = X(VIEW.x) + sx, cy = Y(VIEW.y) + sy; cam.position.set(cx, cy + d * 0.085, d); cam.lookAt(cx, cy, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  sun.target.position.set(X(1200), 11, 0); sun.position.set(X(1200) - 9, 11 + 19, 22); return h / (2 * t * d);
}

// --- Meubles : le dessus est toujours plat, à la bonne hauteur, car on y monte.
const T0 = DESK / U;
const LOOKS = {
  desk(k, w) { k.box(w, 0.1, 1.5, '#c9a77a', 0, T0 - 0.05, 0).box(0.1, T0 - 0.1, 1.3, '#59616b', -w / 2 + 0.15, T0 / 2 - 0.05, 0).soft(1, T0 - 0.15, 1.2, '#a98a62', w / 2 - 0.65, T0 / 2 - 0.05, 0, 0.05); for (const v of [0.3, 0.72, 1.12]) k.box(0.4, 0.05, 0.04, '#e9e2d2', w / 2 - 0.65, v, 0.62); k.soft(1.05, 0.68, 0.07, '#20262f', -0.4, T0 + 0.52, -0.5, 0.03).box(0.92, 0.55, 0.075, '#7fb2cc', -0.4, T0 + 0.53, -0.495, { glow: true }).box(0.12, 0.2, 0.1, '#20262f', -0.4, T0 + 0.1, -0.5); },
  board(k, w) { k.soft(w, 0.16, 1.6, '#6b4127', 0, T0 - 0.08, 0, 0.05); for (const u of [-w / 2 + 0.5, w / 2 - 0.5]) k.tube(0.14, 0.34, T0 - 0.16, '#3b2417', u, T0 / 2 - 0.08, 0); for (const u of [-1.2, 0.1, 1.3]) k.box(0.4, 0.02, 0.55, '#f3efe4', u, T0 + 0.01, -0.35); },
  boss(k, w) { k.soft(w, 0.16, 1.6, '#4b2a19', 0, T0 - 0.08, 0, 0.05).box(w - 0.4, T0 - 0.16, 1.2, '#5d3722', 0, T0 / 2 - 0.08, 0); for (const u of [-1, 0, 1]) k.box((w - 0.9) / 3, 0.8, 0.04, '#6f452c', u * (w - 0.5) / 3, T0 / 2 - 0.05, 0.61); k.box(0.7, 0.16, 0.2, '#c9a64f', 0, T0 + 0.08, -0.4); },
  sofa(k, w) { k.soft(w, 0.55, 1.5, '#64809c', 0, 0.5, 0, 0.12).soft(w, 0.9, 0.42, '#55708b', 0, T0 - 0.46, -0.55, 0.12); for (const s of [-1, 1]) k.soft(0.4, T0 - 0.15, 1.5, '#4e6780', s * (w / 2 - 0.2), T0 / 2 + 0.07, 0, 0.12).box(0.14, 0.25, 0.14, '#2b3038', s * (w / 2 - 0.35), 0.12, 0.5); k.soft(w - 0.1, 0.1, 0.9, '#7893ae', 0, T0 - 0.05, -0.35, 0.04); },
  plant(k, w) { k.soft(w, 0.55, 1.2, '#94553a', 0, 0.28, 0, 0.08).box(w - 0.2, 0.08, 1, '#4a3526', 0, 0.56, 0); for (let i = 0; i < 14; i++) k.ball(0.32, i % 2 ? '#4a8f55' : '#35713f', -w / 2 + 0.35 + (i % 7) * (w - 0.7) / 6, 0.82 + (i * 5 % 3) * 0.14, i < 7 ? -0.25 : 0.25); k.box(w, 0.06, 0.9, '#7a5640', 0, T0 - 0.03, -0.1); for (const s of [-1, 1]) k.box(0.07, T0 - 0.5, 0.07, '#7a5640', s * (w / 2 - 0.06), T0 / 2 + 0.25, -0.1); },
  meal(k, w) { k.box(w, 0.09, 1.5, '#e3dcc9', 0, T0 - 0.045, 0).tube(0.09, 0.09, T0 - 0.1, '#7d868f', 0, T0 / 2, 0).tube(0.55, 0.62, 0.07, '#59616b', 0, 0.04, 0); for (const u of [-w / 4, w / 4]) k.box(0.7, 0.04, 0.45, '#a8553a', u, T0 + 0.02, -0.4).tube(0.17, 0.12, 0.05, '#ffffff', u, T0 + 0.05, -0.4).tube(0.28, 0.28, 0.1, '#8a5a3a', u, 0.75, 0.75).tube(0.05, 0.05, 0.72, '#59616b', u, 0.36, 0.75); },
  vending(k, w) { k.soft(w, T0, 1.5, '#8e5a4a', 0, T0 / 2, 0, 0.05).box(w * 0.62, T0 - 0.35, 0.05, '#2b3138', -w * 0.14, T0 / 2, 0.76); for (let i = 0; i < 8; i++) k.box(0.22, 0.24, 0.06, ['#c9a45c', '#7fa08c', '#b06a55', '#8a94ad'][i % 4], -w * 0.38 + (i % 4) * w * 0.155, i < 4 ? 0.98 : 0.55, 0.77); k.box(0.3, 0.5, 0.05, '#d9d2c0', w * 0.36, 0.9, 0.76); },
  counter(k, w) { k.box(w, 0.12, 1.6, '#d5dade', 0, T0 - 0.06, 0).box(w - 0.15, T0 - 0.12, 1.35, '#a8744a', 0, T0 / 2 - 0.06, 0); for (let i = 0; i < 6; i++) k.box(0.04, T0 - 0.2, 0.03, '#8a5c38', -w / 2 + 0.4 + i * (w - 0.8) / 5, T0 / 2 - 0.06, 0.69); k.tube(0.3, 0.26, 0.3, '#8d969e', -0.7, T0 + 0.15, -0.45).tube(0.3, 0.26, 0.3, '#8d969e', 0.2, T0 + 0.15, -0.45); },
  files(k, w) { k.soft(w, T0, 1.4, '#7c8a81', 0, T0 / 2, 0, 0.04); const n = Math.max(2, Math.round(w / 1.2)); for (let i = 0; i < n; i++) for (const v of [0.38, 1.02]) k.box(w / n - 0.12, 0.54, 0.04, '#93a197', (i + 0.5) * w / n - w / 2, v, 0.71).box(0.36, 0.06, 0.06, '#3f4a44', (i + 0.5) * w / n - w / 2, v + 0.1, 0.74).box(0.3, 0.13, 0.05, '#efe9d6', (i + 0.5) * w / n - w / 2, v - 0.08, 0.72); },
  clim(k, w) { k.soft(w, T0, 1.5, '#8b96a8', 0, T0 / 2, 0, 0.05); for (const u of [-w / 4, w / 4]) { k.tube(0.56, 0.56, 0.06, '#39424f', u, T0 / 2, 0.76, { rot: [1.57, 0, 0] }).ring(0.56, 0.05, '#aab4c4', u, T0 / 2, 0.8); for (let i = 0; i < 5; i++) k.at(u, T0 / 2, 0.8, q => q.box(0.16, 0.44, 0.03, '#6d7889', 0, 0.26, 0), [0, 0, i * 1.257]); } },
  vent(k, w) { k.soft(w, T0, 1.4, '#7c879a', 0, T0 / 2, 0, 0.05); for (let i = 0; i < 6; i++) k.box(w - 0.4, 0.08, 0.08, '#4a5464', 0, 0.28 + i * 0.18, 0.7, { rot: [0.5, 0, 0] }); },
};
function slab(n, weak) { // les planchers fragiles se reconnaissent : planches fendillées ; les solides ont une poutre
  const k = new Kit(), w = X(COL), d = FRONT - BACK; k.box(w, 0.3, d, SLAB[n], w / 2, -0.15, (FRONT + BACK) / 2).box(w, 0.07, 0.04, '#ffffff', w / 2, -0.05, FRONT + 0.005, { scale: [1, 1, 1] });
  if (weak) { for (let i = 0; i < 4; i++) k.box(0.05, 0.31, 0.03, EDGE[n], 0.35 + i * 1.35, -0.15, FRONT + 0.01); for (const [x, a] of [[1.1, 0.7], [2.7, -0.6], [4, 0.5]]) k.box(0.42, 0.045, 0.035, '#2a211c', x, -0.17, FRONT + 0.015, { rot: [0, 0, a] }); }
  else k.box(w, 0.26, 0.3, EDGE[n], w / 2, -0.42, FRONT - 0.3).box(w, 0.1, 0.05, EDGE[n], w / 2, -0.24, FRONT + 0.01);
  return k;
}

export function buildTower() {
  const group = new T.Group(), stages = [], shine = new T.MeshBasicMaterial({ vertexColors: true }); let shown = null, gone = '', falls = [];
  const flat = (w, h, map, x, y, z, basic) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), basic ? new T.MeshBasicMaterial({ map, toneMapped: false }) : new T.MeshStandardMaterial({ map, roughness: 0.95 })); m.position.set(x, y, z); m.receiveShadow = !basic; return m; };
  const place = (into, kit, kind) => { const g = new T.Group(); for (const m of asKit(kit, kind)) g.add(m); into.add(g); return g; };
  function build(n) {
    const g = new T.Group(), { roof, desks } = STAGES[n], S = solidsOf(n), w = SIDE.r - SIDE.l; group.add(g);
    const sky = flat(92, 92 * SKY.h / SKY.w, paint(2048, Math.round(2048 * SKY.h / SKY.w), c => { c.scale(2048 / SKY.w, 2048 / SKY.w); c.translate(-SKY.x, -SKY.y); paintSky(c, n); }), X(1200), 15.5, -18, true); g.add(sky);
    if (roof) { const m = flat(w / U, HIGH, paint(1600, Math.round(1600 * HIGH * U / w), c => { c.scale(1600 / w, 1600 / w); c.translate(-SIDE.l, -TOP); paintWall(c, n); }), X(1200), HIGH / 2, BACK, false); m.material.transparent = true; m.material.alphaTest = 0.3; g.add(m); }
    else g.add(flat(w / U, HIGH, paint(2048, Math.round(2048 * HIGH * U / w), c => { c.scale(2048 / w, 2048 / w); c.translate(-SIDE.l, -TOP); paintWall(c, n); }), X(1200), HIGH / 2, BACK, false));
    const k = new Kit(), mid = (L + R) / 2;
    k.box(R - L + 0.8, 0.3, FRONT - BACK, SLAB[n], mid, -0.15, (FRONT + BACK) / 2).box(R - L + 0.8, 0.12, 0.05, EDGE[n], mid, -0.24, FRONT + 0.01).box(R - L + 0.8, 6, FRONT - BACK - 0.1, roof ? '#4d5670' : EDGE[n], mid, -3.3, (FRONT + BACK) / 2 - 0.05);
    if (roof) { for (let i = 0; i < 16; i++) k.box(1.5, 1.4, 0.06, i % 3 ? '#26304c' : '#ffdf9a', L + 1.4 + i * 2.5, -1.7, FRONT - 0.02, i % 3 ? undefined : { glow: true }); for (const x of [L - 0.25, R + 0.25]) k.box(0.5, 1.5, FRONT - BACK, '#69728a', x, 0.75, (FRONT + BACK) / 2); k.tube(0.05, 0.08, 6, '#aab4c4', X(1290), HIGH + 0.4, -1, {}).ball(0.16, '#ff5a4a', X(1290), HIGH + 3.4, -1, { glow: true }); }
    else {
      k.box(140, 6, 34, '#5d646c', mid, -3.32, -8).box(140, 0.06, 1.2, '#8f979e', mid, -0.28, 6); // la rue
      k.box(R - L + 0.8, 0.5, FRONT - BACK, EDGE[n], mid, HIGH + 0.25, (FRONT + BACK) / 2);
      for (const x of [L - 0.2, R + 0.2]) for (let i = 0; i <= LEVELS_UP; i++) { const y = Y(levelY(i)); k.box(0.4, 1.0, FRONT - BACK, EDGE[n], x, y + 4.1, (FRONT + BACK) / 2); if (i) k.box(0.4, 1.15, FRONT - BACK, EDGE[n], x, y + 0.25, (FRONT + BACK) / 2).box(0.62, 0.1, FRONT - BACK + 0.1, '#d9dde0', x, y + 0.85, (FRONT + BACK) / 2); else k.box(0.46, 0.14, FRONT - BACK, '#d9dde0', x, 3.55, (FRONT + BACK) / 2); }
    }
    for (const l of S.ladders) { const h = Y(l.y1) - Y(l.y2), x = X(l.x); for (const s of [-1, 1]) k.box(0.09, h + 0.85, 0.09, '#dfe5ea', x + s * 0.38, Y(l.y2) + h / 2 + 0.42, 0.42); for (let i = 0; i < h / 0.42; i++) k.box(0.7, 0.07, 0.07, '#b3bdc6', x, Y(l.y2) + 0.25 + i * 0.42, 0.42); }
    place(g, k);
    const plates = new Map(), parts = [[true, slab(n, true)], [false, slab(n, false)]].map(([, kit]) => asKit(kit));
    for (const p of S.pieces) if (p.kind === 'slab') { const q = new T.Group(); for (const m of parts[STAGES[n].rows[p.level - 1][p.id % 8] === '#' ? 0 : 1]) { const c = m.clone(); q.add(c); } q.position.set(X(p.x1), Y(p.y), 0); q.userData.y = Y(p.y); g.add(q); plates.set(p.id, q); }
    const things = desks.map(([x, at, w, look]) => { const kit = new Kit(); LOOKS[look](kit, w / U); const q = place(g, kit); q.position.set(X(x), Y(levelY(at)), -0.45); return { q, x, y: levelY(at) - DESK }; });
    return { g, plates, things };
  }
  // Ascenseur
  const cage = new T.Group(), H = LIFT.h / U, half = LIFT.half / U + 0.05; group.add(cage);
  { const k = new Kit(); k.box(half * 2, 0.16, 1.55, '#59636e', 0, -0.08, -0.55).box(half * 2, 0.2, 1.55, '#59636e', 0, H + 0.1, -0.55); for (const s of [-1, 1]) k.box(0.13, H, 1.5, '#8a95a1', s * half, H / 2, -0.55).box(0.2, H, 0.12, '#c3ccd4', s * half, H / 2, 0.22); k.box(half * 2 - 0.2, 0.07, 0.07, '#b99f62', 0, 1.1, -1.2); place(cage, k); }
  const back = new T.Mesh(new T.PlaneGeometry(half * 2, H), new T.MeshBasicMaterial({ color: '#efe2b6' })); back.position.set(0, H / 2, -1.3); cage.add(back);
  const lampOn = new T.Mesh(new T.BoxGeometry(1.2, 0.16, 0.1), new T.MeshBasicMaterial({ color: '#5fe08f', toneMapped: false })); lampOn.position.set(0, H + 0.1, 0.26); cage.add(lampOn);
  const cable = new T.Mesh(new T.BoxGeometry(0.06, 1, 0.06), new T.MeshBasicMaterial({ color: '#aab4bf' })); group.add(cable);
  // Fenêtres des façades : carreau entier, qui tremble, puis brisé.
  const glass = new T.MeshStandardMaterial({ color: '#a9dcf5', transparent: true, opacity: 0.55, roughness: 0.1 }), alarm = new T.MeshBasicMaterial({ color: '#ff6a4a', transparent: true, opacity: 0.8, toneMapped: false }), pane = new T.BoxGeometry(0.1, 2.7, FRONT - BACK - 0.1), bits = new Kit();
  for (let i = 0; i < 9; i++) bits.cone(0.11, 0.3 + i % 3 * 0.16, '#cfeefb', 0, i % 2 ? 0.2 : 2.5, BACK + 0.3 + i * 0.33, { rot: [i % 2 ? 0 : Math.PI, 0, 0] });
  const panes = [0, 1].map(s => Array.from({ length: LEVELS_UP + 1 }, (_, i) => { const q = new T.Group(), m = new T.Mesh(pane, glass), b = place(q, bits); m.position.set(0, 1.35, (FRONT + BACK) / 2); q.add(m); q.position.set(s ? R + 0.2 : L - 0.2, Y(levelY(i)) + 0.88, 0); group.add(q); return { q, m, b, x: q.position.x }; }));
  // Plancher qui va céder : une lueur rouge qui bat.
  const warns = Array.from({ length: 8 }, () => { const m = new T.Mesh(new T.BoxGeometry(X(COL) - 0.05, 0.42, FRONT - BACK + 0.1), new T.MeshBasicMaterial({ color: '#ff3324', transparent: true, depthWrite: false, toneMapped: false })); m.visible = false; group.add(m); return m; });

  function set(tw, now, dt, night) {
    const n = tw?.[0] ?? 0; if (shown !== n) { shown = n; gone = null; falls = []; } for (const [i, s] of stages.entries()) if (s) s.g.visible = i === n; const s = stages[n] ??= build(n); s.g.visible = true;
    const all = tw?.[1] ?? [], lost = all.filter(id => id < STACK.from), cracks = tw?.[2] ?? [], roof = STAGES[n].roof;
    if (gone !== String(lost)) { const S = solidsOf(n, lost), old = (gone ?? '').split(',').filter(Boolean).map(Number); if (gone !== null) for (const id of lost) if (!old.includes(id)) falls.push({ id, t: 0 }); falls = falls.filter(f => lost.includes(f.id)); gone = String(lost); for (const { q, x, y } of s.things) q.visible = S.pieces.some(p => p.kind === 'desk' && p.y === y && Math.abs((p.x1 + p.x2) / 2 - x) < 2); }
    for (const [id, q] of s.plates) { const c = cracks.find(c => c[0] === id && !c[2]), f = falls.find(f => f.id === id); q.visible = !lost.includes(id) || !!f && f.t < 0.55; q.position.y = q.userData.y; q.rotation.z = 0; if (c) { q.position.y += Math.sin(now / 22 + id) * 0.05; q.rotation.z = Math.sin(now / 31) * 0.012; } if (f) { f.t += dt; q.position.y -= f.t * f.t * 26; q.rotation.z = f.t * 0.5; } }
    for (const [i, m] of warns.entries()) { const c = cracks[i]; m.visible = !!c; if (!c) continue; m.position.set(X(crackX(c[0]) + COL / 2), Y(crackY(c[0])) - 0.15, (FRONT + BACK) / 2); m.material.color.set(c[2] ? '#6ff0a0' : '#ff3324'); m.material.opacity = c[2] ? 0.25 + 0.2 * Math.sin(now / 70) : 0.45 + 0.35 * Math.sin(now / 55); }
    const [ly, , state] = tw?.[4] ?? [BASE, 100, 0]; cage.position.set(X(LIFT.x) + (state === 2 ? Math.sin(now / 60) * 0.015 : 0), Y(ly), 0); cage.rotation.z = state === 2 ? 0.03 : 0; const works = state < 2, blink = now % 500 < 250;
    back.material.color.set(works ? '#efe2b6' : blink ? '#7a3a34' : '#2b3038').multiplyScalar(night); lampOn.material.color.set(works ? '#5fe08f' : blink ? '#ff5240' : '#5a2320');
    const h = HIGH + (roof ? -0.4 : 0) - Y(ly) - H; cable.visible = state !== 3 && h > 0.1; cable.position.set(X(LIFT.x), Y(ly) + H + h / 2, -0.9); cable.scale.y = Math.max(0.1, h);
    for (const [i, side] of panes.entries()) for (const [j, p] of side.entries()) { const w = tw?.[3][i][j] ?? 0; p.q.visible = !roof && j > 0; p.m.visible = w < 2; p.b.visible = w === 2; p.m.material = w === 1 && now % 220 < 130 ? alarm : glass; p.q.position.x = p.x + (w === 1 ? Math.sin(now / 18) * 0.07 : 0); }
  }
  group.userData = { shine, set }; return group;
}

// Ce qui bouge et se dessine avec les outils communs : poussière, mousse, nacelle, coup de raclette.
export const towerStage = ({ item, mark, beam, puff, light, chevron, U, depth, fx: FX }) => ({
  air: s => LIGHT[s.tw?.[0] ?? 0],
  inside: (tw, x, y, leg) => leg[2] & 4 || Math.abs(x - LIFT.x) < LIFT.half + 6 && Math.abs(y + FOOT - tw[4][0]) < 60,
  draw(s) {
    const { tw, now, fx } = s; if (!tw) return; const [, , cracks, wins, [ly, , state, fix], , , , , wash] = tw;
    depth(LANE.fx);
    for (const [id, , down] of cracks) if (!down) for (let j = 0; j < 6; j++) { const f = (now / 500 + j / 6) % 1; puff(crackX(id) + 15 + j * 34, -f * 1.4, crackY(id) - FOOT + 10, 0.13 * (1 - f), '#cbbfae'); }
    if (state === 2) for (let j = 0; j < 5; j++) { const f = (now / 900 + j / 5) % 1; puff(LIFT.x + Math.sin(j * 5 + now / 300) * 22, 3.2 + f * 1.8, ly - FOOT, 0.3 * (1 - f), '#5a5f68'); }
    if (state === 2 && now % 700 < 90) light(1, LIFT.x, ly - 100, '#ffb04a', 22);
    if (state === 2) { mark('ring', LIFT.x, ly - 46, LIFT.near * 0.62, fix ? '#6ff0a0' : '#ffb347', 0.75, 0.05); }
    for (const [i, side] of wins.entries()) for (const [j, w] of side.entries()) if (w === 1) mark('disc', i ? SIDE.r : SIDE.l, levelY(j) - 85, 46 + Math.sin(now / 90) * 6, '#ff4a30', 0.35, 0.05);
    for (const { f, life } of fx) {
      if (f[0] === 'wb') { const t = 1 - life / 0.9; for (let j = 0; j < 14; j++) { const a = j * 2.4, d = 20 + t * (50 + j * 9), dir = f[1] < 1200 ? 1 : -1; item('shard').at((f[1] + dir * d * Math.abs(Math.cos(a))) / U, 1.4 + Math.sin(a) + t * 2 - t * t * 5, f[2] / U, a + t * 8, a, t * 6, 0.24); } }
      if (f[0] === 'wf') { const t = 1 - life / 0.9, x = crackX(f[1]) + COL / 2; if (t > 0.35) for (let j = 0; j < 12; j++) puff(x + (j - 5.5) * 20 * (0.8 + t * 0.4), (t - 0.35) * (0.6 + j % 3 * 0.8), f[2] - FOOT, 0.5 * (1 - t) + 0.1, '#cdbfa8'); }
      if (f[0] === 'wc') { const t = 1 - life / 1.4; for (let j = 0; j < 14; j++) puff(f[1] + (j - 6.5) * (14 + t * 26), 0.2 + t * (j % 4) * 0.7, f[2] - FOOT, 0.55 * (1 - t), '#b9b4ab'); light(0, f[1], f[2] - 60, '#ffb060', 60 * (1 - t)); }
      if (f[0] === 'wr') { const t = 1 - life / 0.7, e = t * t * (3 - 2 * t), x = f[1] + ((f[3] ? SIDE.r : SIDE.l) - f[1]) * e, dir = f[3] ? 1 : -1; depth(1.5); item('wiper').at(x / U, 0, (BASE - FOOT) / U, 0, f[3] ? 0 : Math.PI, 0, Math.min(1, (1 - t) * 5)); for (let j = 0; j < 22; j++) puff(x - dir * (12 + j % 4 * 16), j * 1.02 + Math.sin(now / 40 + j) * 0.3, BASE - FOOT, 0.42 * (1 - t) + 0.05, j % 3 ? '#e9f9ff' : '#ffffff'); depth(LANE.fx); }
      if (f[0] === 'wd') mark('ring', f[1], f[2] - 60, 40 + (1 - life / 0.8) * 60, '#ffe9a8', life, 0.05);
    }
    if (!wash) return;
    const [side, kind, level, warn, front] = wash, y = levelY(level), dir = side ? -1 : 1, high = kind === 1 ? 46 : 96, boss = s.b.z.find(e => e[3] === s.b.boss?.[0] + s.first);
    if (boss) { const [x, by] = s.at(s.a.Z, boss), Z = by / U, up = (by + FOOT) / U; depth(LANE.boss); if (x < SIDE.l || x > SIDE.r) item('nacelle').at(x / U, 0, Z, 0, 0, Math.sin(now / 600) * 0.02, 1); for (const u of [-52, 52]) beam(x + u, 1.4, by, x + u, up, by, 0.05, '#7d8894', '#e6ecf2'); }
    if (!kind) return; depth(1.45);
    if (warn > 0) { mark('square', 1200, y - high / 2, 1, '#ff2a20', 0.3 + 0.15 * Math.sin(now / 80), 0.05).scale.set((SIDE.r - SIDE.l) / 2 / U, 1, high / 2 / U); for (let x = SIDE.l + 60; x < SIDE.r - 40; x += 130) mark(chevron, x, y - high / 2, 22, '#ffd0c8', 0.55 + 0.4 * Math.sin(now / 90 - dir * x / 130), 0.06, dir * Math.PI / 2); }
    else if (kind === 1) for (let j = 0; j < 40; j++) { const u = j * 4.2, h = 0.15 + Math.abs(Math.sin(j * 2.1 + now / 90)) * (1 - j / 46), x = front - dir * u; if (x > SIDE.l && x < SIDE.r) item('suds').at(x / U, h, (y - FOOT) / U, now / 200 + j, j, 0, 0.42 - j * 0.006); }
  },
});
