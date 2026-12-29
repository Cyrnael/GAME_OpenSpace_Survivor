// La salle des serveurs en relief : baies aux voyants qui clignotent, faux plancher, chemins de câbles au plafond, et tout ce que
// demande la vue à la première personne : la main qui tient l'arme, la lampe de poche, les étincelles des câbles.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit } from './kit.js';
import { paint, asKit, U } from './decor.js';
import { WORLD } from '../../src/shared.js';
import { MAPS, SERVERS, CABLES } from '../../src/maps.js';
import { matter, ground as shade, contact } from './look.js';
import { WIRE } from '../../src/servers.js';

const W = WORLD.w / U, H = WORLD.h / U, TOP = 4.3, RACK = 2.9; // hauteurs : plafond, baie
const FONT = '"Segoe UI",system-ui,sans-serif';
const hash = (a, b = 0) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5; return v - Math.floor(v); };

// Façade d'une baie : des tiroirs de serveurs, sans leurs voyants. Une image couvre deux baies, 1,6 × 2,9 unités, répétée le long du rang.
const front = () => paint(1024, 1856, g => { g.scale(2, 2); for (const n of [0, 1]) { g.save(); g.translate(n * 256, 0); drawer(g, n * 57); g.restore(); } });
const drawer = (g, more) => {
  g.fillStyle = '#10141c'; g.fillRect(0, 0, 256, 928); g.fillStyle = '#2b3342'; g.fillRect(0, 0, 14, 928); g.fillRect(242, 0, 14, 928);
  for (let y = 26, i = more; y < 880; i++) {
    const h = [30, 30, 62, 30, 46][Math.floor(hash(i, 3) * 5)], tone = ['#343d4d', '#2a3240', '#3d4758', '#262d3a'][Math.floor(hash(i, 7) * 4)];
    g.fillStyle = tone; g.fillRect(20, y, 216, h - 5); g.fillStyle = '#ffffff18'; g.fillRect(20, y, 216, 2);
    g.fillStyle = '#0a0d13'; if (hash(i, 1) > 0.35) for (let x = 100; x < 220; x += 8) g.fillRect(x, y + 7, 4, h - 19); else for (let x = 92; x < 220; x += 34) { g.fillRect(x, y + 5, 30, h - 15); }
    if (hash(i, 9) > 0.7) { g.fillStyle = '#ffffff'; g.fillRect(56, y + 7, 30, 13); g.fillStyle = '#14181b'; for (let x = 59; x < 83; x += 3) g.fillRect(x, y + 9, 1 + hash(x, i) * 1.6, 9); }
    // Vis, voyant éteint et poignées des tiroirs.
    g.fillStyle = '#8c98ab'; for (const x of [24, 230]) { g.beginPath(); g.arc(x, y + h / 2 - 2, 1.7, 0, 7); g.fill(); } g.fillStyle = '#ffffff10'; g.fillRect(20, y + h - 8, 216, 1);
    y += h;
  }
  // Cordons de couleur qui pendent d'un tiroir à l'autre.
  g.lineCap = 'round'; for (let i = 0; i < (more ? 13 : 7); i++) { const x = 100 + hash(i + more, 31) * 118, y = 60 + hash(i + more, 33) * 690, d = 40 + hash(i + more, 35) * 120, x2 = x + (hash(i + more, 37) - 0.5) * 70, sag = 16 + hash(i + more, 39) * 34; for (const [o, c, w] of [[1.5, '#00000070', 4], [0, ['#2c7be0', '#f0a51e', '#30b56a', '#c9d3e0', '#a765d8'][i % 5], 2.8]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y + o); g.bezierCurveTo(x + sag, y + d * 0.3 + o, x2 + sag, y + d * 0.8 + o, x2, y + d + o); g.stroke(); } g.fillStyle = '#e7edf5'; g.fillRect(x - 3, y - 3, 6, 6); g.fillRect(x2 - 3, y + d - 3, 6, 6); }
};
const floorTile = () => paint(512, 512, g => {
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const x = i * 128, y = j * 128, holes = (i + j * 2) % 5 === 1; g.fillStyle = ['#5d6777', '#626c7c', '#586272'][Math.floor(hash(i, j) * 3)]; g.fillRect(x, y, 128, 128);
    for (let k = 0; k < 150; k++) { g.fillStyle = hash(k, i * 9 + j) > 0.5 ? '#ffffff10' : '#0000001c'; g.fillRect(x + hash(k, i) * 126, y + hash(k, j + 50) * 126, 2, 2); }
    if (holes) { g.fillStyle = '#12161f'; for (let a = 0; a < 9; a++) for (let b = 0; b < 9; b++) { g.beginPath(); g.arc(x + 16 + a * 12, y + 16 + b * 12, 3.2, 0, 7); g.fill(); } }
    g.strokeStyle = '#2c3442'; g.lineWidth = 3; g.strokeRect(x, y, 128, 128); g.strokeStyle = '#ffffff16'; g.lineWidth = 1; g.strokeRect(x + 3, y + 3, 122, 122);
  }
}, [W / 6.4, H / 6.4]);
const ceiling = () => paint(256, 256, g => { g.fillStyle = '#39414f'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#262d39'; g.lineWidth = 5; g.strokeRect(0, 0, 256, 256); for (let k = 0; k < 500; k++) { g.fillStyle = '#ffffff0c'; g.fillRect(hash(k) * 256, hash(k, 2) * 256, 3, 2); } }, [W / 3, H / 3]);
const sign = (text, bg, w = 1024) => paint(w, 160, g => { g.fillStyle = bg; g.fillRect(0, 0, w, 160); g.fillStyle = '#fff'; g.font = `800 100px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, 86); });

export function buildServers() {
  const group = new T.Group(), k = new Kit(), high = new Kit(), faces = [], { obstacles } = MAPS[SERVERS];
  const face = (x, z, w, h, y, turn, u0) => { const q = new T.PlaneGeometry(w, h), uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w + u0, uv.getY(i) * h); faces.push(q.rotateY(turn).translate(x, y, z)); };
  for (const [i, f] of obstacles.entries()) {
    const x = (f.x + f.w / 2) / U, z = (f.y + f.h / 2) / U, w = f.w / U, d = f.h / U;
    if (f.kind === 'server') {
      const along = w > d, len = Math.max(w, d), deep = Math.min(w, d), n = Math.round(len / 0.8);
      k.box(w, RACK, d, '#232a36', x, RACK / 2, z).box(w + 0.06, 0.1, d + 0.06, '#151a23', x, 0.05, z).box(w + 0.04, 0.09, d + 0.04, '#3a4454', x, RACK, z);
      for (const s of [-1, 1]) if (along) face(x, z + s * (deep / 2 + 0.012), len - 0.06, RACK - 0.2, RACK / 2, s > 0 ? 0 : Math.PI, i * 8); else face(x + s * (deep / 2 + 0.012), z, len - 0.06, RACK - 0.2, RACK / 2, s * Math.PI / 2, i * 8);
      // Au bout du rang : une étiquette avec son code-barres, comme il se doit.
      for (const s of [-1, 1]) k.at(along ? x + s * len / 2 : x, 0, along ? z : z + s * len / 2, q => { q.box(0.78, 0.5, 0.02, '#ffffff', 0, 1.7, 0.02).box(0.78, 0.13, 0.024, ['#2c7be0', '#e08a1a', '#1f9d63', '#c23b5c'][i % 4], 0, 1.88, 0.021); let u = -0.3; for (let b = 0; u < 0.3; b++) { const e = 0.012 + hash(b, i) * 0.022; q.box(e, 0.24, 0.026, '#14181b', u, 1.62, 0.021); u += e + 0.018; } q.box(1.2, 0.05, 0.03, '#f2c21f', 0, 0.35, 0.02); }, [0, along ? s * Math.PI / 2 : s > 0 ? 0 : Math.PI, 0]);
      // Faisceaux qui montent vers le plafond.
      for (let j = 0; j < n; j += 3) { const u = (j + 0.5) / n * len - len / 2, px = along ? x + u : x, pz = along ? z : z + u; for (const [c, o] of [['#2c7be0', -0.12], ['#f0a51e', 0], ['#30b56a', 0.12]]) high.tube(0.045, 0.045, TOP - RACK - 0.5, c, px + (along ? o : 0), (TOP + RACK - 0.5) / 2, pz + (along ? 0 : o)); }
      high.at(x, TOP - 0.5, z, q => { const a = along ? [len + 0.8, 0.5] : [0.5, len + 0.8]; q.box(a[0], 0.04, a[1], '#7a8698', 0, 0, 0); for (const s of [-1, 1]) q.box(along ? a[0] : 0.04, 0.16, along ? 0.04 : a[1], '#8f9bad', along ? 0 : s * 0.25, 0.06, along ? s * 0.25 : 0); });
    } else if (f.kind === 'clim') {
      const turn = f.x === 0 ? Math.PI / 2 : f.x > 2000 && f.w < f.h ? -Math.PI / 2 : 0;
      k.at(x, 0, z, q => { const l = Math.max(w, d), t = Math.min(w, d); q.soft(l, 2.6, t, '#c5ced9', 0, 1.3, 0, 0.08); for (let j = 0; j < 9; j++) q.box(l * 0.84, 0.05, 0.03, '#5b6675', 0, 0.35 + j * 0.12, t / 2 + 0.01); for (const s of [-1, 1]) q.tube(0.5, 0.5, 0.04, '#39424f', s * l * 0.24, 1.95, t / 2 + 0.005, { rot: [Math.PI / 2, 0, 0] }).ring(0.5, 0.03, '#eef3f8', s * l * 0.24, 1.95, t / 2 + 0.03).box(0.86, 0.1, 0.02, '#8d99a9', s * l * 0.24, 1.95, t / 2 + 0.035, { rot: [0, 0, 0.6 + s] }).box(0.86, 0.1, 0.02, '#8d99a9', s * l * 0.24, 1.95, t / 2 + 0.036, { rot: [0, 0, 2.2 + s] }); q.box(0.4, 0.16, 0.03, '#7fe9ff', 0, 1.36, t / 2 + 0.01, { glow: true }); }, [0, turn, 0]);
    } else if (f.kind === 'console') {
      k.soft(w, 0.12, d, '#8b97a8', x, 0.92, z, 0.05).box(w - 0.4, 0.86, d - 0.5, '#2a3240', x, 0.44, z);
      for (let j = 0; j < 4; j++) for (const s of [-1, 1]) k.at(x - w / 2 + 0.85 + j * 1.42, 0.98, z + s * 0.12, q => { q.soft(1.2, 0.42, 0.06, '#151a23', 0, 0.26, 0, 0.03).box(1.08, 0.33, 0.02, ['#1c6fd0', '#138a5a', '#0f2b45', '#8a3b16'][(j + (s > 0 ? 0 : 2)) % 4], 0, 0.26, 0.03, { glow: true }); for (let b = 0; b < 6; b++) { const t = 0.05 + hash(j * 7 + b, s) * 0.2; q.box(0.09, t, 0.01, '#d9f3ff', -0.4 + b * 0.16, 0.13 + t / 2, 0.045, { glow: true }); } q.box(0.8, 0.03, 0.26, '#20262b', 0, -0.03, 0.55); }, [0, s > 0 ? 0 : Math.PI, 0]);
    } else { // batteries de secours
      k.soft(w, 1.05, d, '#39424f', x, 0.53, z, 0.06).box(w - 0.3, 0.05, d + 0.02, '#f2c21f', x, 0.9, z);
      for (const s of [-1, 1]) for (let j = 0; j < 4; j++) k.box(0.42, 0.42, 0.02, '#232a36', x - 0.84 + j * 0.56, 0.45, z + s * (d / 2 + 0.01)).box(0.24, 0.06, 0.02, j < 3 ? '#5bf08a' : '#ffb347', x - 0.84 + j * 0.56, 0.56, z + s * (d / 2 + 0.02), { glow: true });
    }
  }
  // Murs, plinthes, tuyaux et porte de sortie.
  const wall = new Kit();
  for (const [x, z, w, turn] of [[W / 2, 0, W, 0], [W / 2, H, W, Math.PI], [0, H / 2, H, Math.PI / 2], [W, H / 2, H, -Math.PI / 2]]) wall.at(x, 0, z, q => {
    q.box(w + 0.6, TOP, 0.3, '#6d788a', 0, TOP / 2, -0.15).box(w, 0.35, 0.05, '#323b49', 0, 0.17, 0.02).box(w, 0.1, 0.04, '#2c7be0', 0, 1.2, 0.02);
    for (let u = -w / 2 + 2; u < w / 2; u += 4) q.box(0.06, TOP, 0.04, '#535d6e', u, TOP / 2, 0.01);
    for (const [y, c] of [[3.35, '#c8553a'], [3.65, '#8d99a9'], [3.95, '#8d99a9']]) q.tube(0.08, 0.08, w, c, 0, y, 0.2, { rot: [0, 0, Math.PI / 2] });
  }, [0, turn, 0]);
  wall.at(W / 2, 0, H, q => { q.box(2.7, 2.9, 0.1, '#323b49', 0, 1.45, 0.02); for (const s of [-1, 1]) q.box(1.22, 2.7, 0.08, '#b8c2cf', s * 0.63, 1.35, 0.06).box(0.5, 0.08, 0.1, '#d8302a', s * 0.4, 1.1, 0.13); }, [0, Math.PI, 0]);

  const paintwork = matter(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.05 })), shine = new T.MeshBasicMaterial({ vertexColors: true });
  const add = (geo, mat, cast, into = group) => { if (!geo) return; if (mat === paintwork && into === group) shade(geo, 0.7, 0.5); const m = new T.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = mat !== shine; into.add(m); return m; };
  add(k.build(), paintwork, true); add(k.build('glow'), shine, false); add(wall.build(), paintwork, false);
  const racks = mergeGeometries(faces), skin = front(); skin.wrapS = skin.wrapT = T.RepeatWrapping; skin.repeat.set(1 / 1.6, 1 / RACK);
  add(racks, new T.MeshStandardMaterial({ map: skin, roughness: 0.42, metalness: 0.15 }), false);
  // Voyants : dessinés par la carte graphique, chacun à son rythme. on : part encore allumée (les batteries en gardent quelques-uns en rouge).
  const lamps = new T.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 }, on: { value: 1 } },
    vertexShader: 'varying vec2 p; varying float far; void main() { p = uv; vec4 v = modelViewMatrix * vec4(position + normal * 0.012, 1.0); far = -v.z; gl_Position = projectionMatrix * v; }',
    fragmentShader: `varying vec2 p; varying float far; uniform float t, on;
      float h(vec2 q) { return fract(sin(dot(q, vec2(12.99, 78.23))) * 43758.5); }
      void main() {
        vec2 g = vec2(0.062, 0.115), c = floor(p / g), f = fract(p / g) - 0.5; float col = mod(p.x, 0.8), a = h(c), b = h(c + 7.0), k = h(c + 19.0);
        if (col < 0.07 || col > 0.29 && a < 0.86 || col > 0.73 || a < 0.38) discard;
        float d = length(f * g) / 0.021, halo = exp(-d * d * 1.1) + 0.12 * exp(-d * 0.9);
        vec3 tint = b < 0.52 ? vec3(0.15, 1.0, 0.42) : b < 0.86 ? vec3(0.2, 0.62, 1.0) : vec3(1.0, 0.58, 0.1);
        float beat = k < 0.4 ? 1.0 : step(0.42, fract(t * (0.5 + 3.5 * k) + b));
        float saved = step(0.965, a) * step(0.5, fract(t * 0.9 + b)); tint = mix(vec3(1.0, 0.12, 0.08), tint, on); beat = mix(saved, beat, on);
        gl_FragColor = vec4(tint * halo * beat * 1.5 * exp(-far * 0.045), 1.0); }`,
  });
  add(racks, lamps, false).receiveShadow = false;
  const flat = (geo, map, y, roughness, into = group) => { const m = new T.Mesh(geo, matter(new T.MeshStandardMaterial({ map, roughness }), 'concrete', paint(1500, 1000, g => contact(g, obstacles, 0.625, 0.75)))); m.position.set(W / 2, y, H / 2); m.receiveShadow = true; into.add(m); };
  flat(new T.PlaneGeometry(W, H).rotateX(-Math.PI / 2), floorTile(), 0, 0.42);
  // Plafond, retiré pour la vignette du menu. Ses dalles lumineuses s'éteignent avec le courant.
  const roof = new T.Group(); group.add(roof); const slabs = new T.MeshStandardMaterial({ map: ceiling(), roughness: 0.9, emissive: '#4a586f' }), lid = new T.Mesh(new T.PlaneGeometry(W, H).rotateX(Math.PI / 2), slabs); slabs.emissiveMap = slabs.map; lid.position.set(W / 2, TOP, H / 2); roof.add(lid); add(high.build(), paintwork, false, roof);
  const tubes = new Kit(); for (let x = 4; x < W; x += 6.5) for (let z = 3; z < H; z += 5.6) tubes.box(2.6, 0.05, 0.42, '#eaf4ff', x, TOP - 0.03, z, { glow: true });
  const neon = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }); add(tubes.build('glow'), neon, false, roof);
  for (const [text, bg, x, y, z, turn, w] of [['SALLE DES SERVEURS', '#1d4a8f', W / 2, 2.75, 0.04, 0, 6.4], ['SORTIE', '#12a05a', W / 2, 3.12, H - 0.08, Math.PI, 2.2]]) { const m = new T.Mesh(new T.PlaneGeometry(w, w === 2.2 ? 0.5 : 1), new T.MeshBasicMaterial({ map: sign(text, bg, w === 2.2 ? 704 : 1024) })); m.position.set(x, y, z); m.rotation.y = turn; group.add(m); }
  // Les câbles au sol : une grosse gaine noire cerclée de jaune.
  const hose = new Kit();
  for (const c of CABLES) { const dx = (c.x2 - c.x1) / U, dz = (c.y2 - c.y1) / U, len = Math.hypot(dx, dz); hose.at((c.x1 + c.x2) / 2 / U, 0.05, (c.y1 + c.y2) / 2 / U, q => { for (const s of [-1, 0, 1]) q.tube(0.075, 0.075, len, s ? '#14181f' : '#2a303b', 0, 0.02, s * 0.15, { rot: [0, 0, Math.PI / 2] }); for (let u = -len / 2 + 0.2; u < len / 2; u += 0.55) q.box(0.16, 0.12, 0.5, '#f2c21f', u, 0.02, 0); }, [0, -Math.atan2(dz, dx), 0]); }
  for (const m of asKit(hose)) { m.castShadow = false; group.add(m); }
  group.userData = { shine, roof, racks: new Map(), light(on, now) { neon.color.setScalar(0.03 + 0.97 * on); slabs.emissiveIntensity = 1.6 * on; lamps.uniforms.on.value = on > 0.3 ? 1 : 0; lamps.uniforms.t.value = now / 1000 % 5000; } };
  return group;
}

// Main et manche du joueur, pour la vue à la première personne. La manche est blanche : elle prend la couleur du joueur.
export const sleeve = () => new Kit().tube(0.13, 0.17, 0.75, '#ffffff', 0, -0.2, -0.52, { rot: [Math.PI / 2 - 0.2, 0, 0] });
export const grip = () => new Kit().ball(0.13, '#f0bd95', 0, -0.13, -0.05).soft(0.15, 0.2, 0.42, '#ff5340', 0, 0, 0.12, 0.04).soft(0.1, 0.24, 0.12, '#8f2a1d', 0, -0.14, 0, 0.03).tube(0.13, 0.13, 0.1, '#ffffff', 0, 0.14, 0.04, { rot: [0, 0, Math.PI / 2] }).tube(0.05, 0.05, 0.105, '#b98a4a', 0, 0.14, 0.04, { rot: [0, 0, Math.PI / 2] }).box(0.09, 0.07, 0.06, '#ffffff', 0, 0.02, 0.35).box(0.05, 0.03, 0.03, '#20262b', 0, 0.115, 0.3);

// Étincelles : le câble crépite, puis il est sous tension. Un trait clignotant au sol le signale même de loin.
export function sparks(states, now, { mark, beam, light }, eye) {
  for (const [i, state] of states.entries()) {
    if (!state) continue; const c = CABLES[i], live = state === WIRE.live, len = Math.hypot(c.x2 - c.x1, c.y2 - c.y1), a = Math.atan2(c.y2 - c.y1, c.x2 - c.x1), mx = (c.x1 + c.x2) / 2, my = (c.y1 + c.y2) / 2;
    if (live || now % 240 < 120) { const m = mark('square', mx, my, 1, live ? '#3f9bff' : '#ffb21a', live ? 0.5 + 0.2 * Math.sin(now / 40) : 0.5, 0.03, -a, null, true); m?.scale.set(len / 2 / U, 1, 24 / U); }
    const n = live ? Math.round(len / 26) : 2;
    for (let j = 0; j < n; j++) {
      const t = live ? j / n : Math.random(), w = live ? 1 / n : 0.12, at = u => [c.x1 + (c.x2 - c.x1) * u, c.y1 + (c.y2 - c.y1) * u], [ax, ay] = at(t), [bx, by] = at(Math.min(1, t + w)), h = 0.15 + Math.random() * (live ? 0.75 : 0.3), px = (ax + bx) / 2 + (Math.random() - 0.5) * 26, py = (ay + by) / 2 + (Math.random() - 0.5) * 26;
      beam(ax, 0.1, ay, px, h, py, live ? 0.05 : 0.03, live ? '#2a86ff' : '#ffb21a', '#ffffff'); beam(px, h, py, bx, 0.1, by, live ? 0.05 : 0.03, live ? '#2a86ff' : '#ffb21a', '#ffffff');
    }
    if (live && Math.hypot(mx - eye.x, my - eye.y) < 620) light(1, mx, my, '#6ab4ff', 26 + Math.random() * 26);
  }
}
