// Introduction de la chambre froide en relief : le couloir et sa porte, la salle, et les acteurs. Le déroulé est dans src/story-cold.js.
import * as T from 'three';
import { Kit } from './kit.js';
import { MAKE, asKit, paint } from './decor.js';
import { employeeCold, iceman, coldMate, coldDuck } from './people.js';
import { GATE, EXIT, MAN, SIZE, DUCK_SIZE, BLOCKS } from '../../src/story-cold.js';

const FONT = '"Segoe UI",system-ui,sans-serif', PANEL = '#e2edf4', TRIM = '#2f86c4', BASE = '#a9cfe4';
const poster = (w, h, pw, ph, draw) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: paint(pw, ph, draw), toneMapped: false })); return m; };
const ground = (w, d, material, x = 0, z = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new T.MeshStandardMaterial(material)); m.position.set(x, 0, z); m.receiveShadow = true; return m; };
const snowdrift = (k, x, z, i) => k.blob(0.4, 8, i % 3 ? '#ffffff' : '#dff0fa', x, 0.03, z, { scale: [1 + i * 7 % 5 * 0.3, 0.45 + i * 3 % 4 * 0.12, 0.8] });
const icicle = (k, x, y, z, i) => { const l = 0.14 + i * 11 % 6 * 0.06; k.cone(0.05, l, '#c9f0ff', x, y - l / 2, z, { rot: [Math.PI, 0, 0] }); };
// Mur percé d'une porte large de GATE.w, centrée en x.
function wall(k, x, z, half, tall) {
  const { w, h } = GATE, l = x - w / 2 + half, r = half - x - w / 2;
  for (const [size, u] of [[l, -half + l / 2], [r, half - r / 2]]) k.box(size, tall, 0.4, PANEL, u, tall / 2, z).box(size, 0.4, 0.46, BASE, u, 0.2, z);
  k.box(w, tall - h, 0.4, PANEL, x, h + (tall - h) / 2, z).box(half * 2, 0.16, 0.5, TRIM, 0, tall, z);
  for (const s of [-1, 1]) k.box(0.22, h + 0.2, 0.56, TRIM, x + s * (w / 2 + 0.1), h / 2 + 0.1, z); k.box(w + 0.4, 0.22, 0.56, TRIM, x, h + 0.1, z);
  for (let u = -half + 1.5; u < half; u += 1.5) if (Math.abs(u - x) > w / 2 + 0.3) k.box(0.04, tall - 0.5, 0.02, '#b9cfdc', u, tall / 2 + 0.2, z + 0.21);
}
// Porte coulissante, centrée sur son ouverture quand elle est fermée.
function slider() {
  const { w, h } = GATE, k = new Kit(), door = new T.Group(); k.soft(w + 0.3, h + 0.1, 0.22, '#f6fafc', 0, h / 2, 0, 0.04).box(w - 0.3, h - 0.5, 0.02, '#e3ecf2', 0, h / 2 + 0.05, 0.12);
  for (let j = 0; j < 8; j++) k.box(w / 8, 0.24, 0.02, j % 2 ? '#20262b' : '#f2c21f', -w / 2 + (j + 0.5) * w / 8, 0.16, 0.13);
  for (let i = 0; i < 5; i++) k.blob(0.3, 8, '#ffffff', -w / 2 + 0.3 + i * 0.65, 0.05, 0.14, { scale: [1.2, 0.5, 0.5] });
  door.add(...asKit(k)); return door;
}
function lever() { const k = new Kit(), g = new T.Group(); k.soft(0.16, 0.9, 0.12, '#d8302a', 0, 0, 0.16, 0.04).box(0.12, 0.12, 0.18, '#59707f', 0, 0.36, 0.06).box(0.12, 0.12, 0.18, '#59707f', 0, -0.36, 0.06); for (const [u, v] of [[0, 0.46], [0.03, 0.1], [-0.03, -0.3]]) k.blob(0.11, 7, '#e8f8ff', u, v, 0.18); for (const u of [-0.04, 0.05]) k.cone(0.03, 0.22, '#c9f0ff', u, -0.54, 0.17, { rot: [Math.PI, 0, 0] }); g.add(...asKit(k)); return g; }

export function buildFreezer() {
  const group = new T.Group(), out = new T.Group(), room = new T.Group(); group.add(out, room);
  { // Le couloir : la porte, son écran, et l'étiquette du produit à l'intérieur.
    const k = new Kit(), { w, h } = GATE; wall(k, 0, 0, 15, 5.2); k.box(0.3, 0.02, 30, '#f2c21f', 0, 0.01, 3.4, { rot: [0, Math.PI / 2, 0] });
    k.box(2.05, 1.35, 0.16, '#20262b', 3.2, 2.15, 0.26); for (const [i, c] of ['#4bf08a', '#ffd23f', '#ff4a3a'].entries()) k.ball(0.08, c, 2.6 + i * 0.6, 1.3, 0.3, { glow: true });
    for (let i = 0; i < 12; i++) icicle(k, -w / 2 + 0.1 + i * 0.28, h + 0.02, 0.3, i); for (let i = 0; i < 9; i++) snowdrift(k, -2.2 + i * 0.55, 0.42, i);
    for (const s of [-1, 1]) { k.at(s * 6.6, 0, 0.9, p => MAKE.pallet(p, 1.6, 1.6)); k.box(0.5, 0.5, 0.06, '#1f6fd6', s * 4.9, 2.2, 0.24).box(0.3, 0.06, 0.08, '#ffffff', s * 4.9, 2.2, 0.24).box(0.06, 0.3, 0.08, '#ffffff', s * 4.9, 2.2, 0.24); }
    k.box(w, h, 0.1, '#bfe4f7', 0, h / 2, -3, { glow: true }); for (const s of [-1, 1]) k.box(0.2, h, 3, '#d3e8f4', s * w / 2, h / 2, -1.6); k.box(w, 0.2, 3, '#d3e8f4', 0, h, -1.6);
    out.add(...asKit(k), ground(40, 14, { color: '#8b97a1', roughness: 0.8 }, 0, 6.8)); const ice = ground(w, 3, { color: '#d9eff9', roughness: 0.3 }, 0, -1.5); out.add(ice);
    const sign = poster(6.4, 1, 960, 150, g => { g.fillStyle = TRIM; g.fillRect(0, 0, 960, 150); g.fillStyle = '#fff'; g.font = `800 104px ${FONT}`; g.textAlign = 'center'; g.fillText('CHAMBRE FROIDE', 480, 112); }); sign.position.set(0, 4.2, 0.24); out.add(sign);
    const dial = poster(1.85, 1.15, 460, 286, g => { g.fillStyle = '#0c2233'; g.fillRect(0, 0, 460, 286); g.textAlign = 'center'; g.fillStyle = '#7fe9ff'; g.font = `800 128px ${FONT}`; g.fillText('−18\u00a0°C', 230, 168); g.font = `600 38px ${FONT}`; g.fillStyle = '#c9f3ff'; g.fillText('Température', 230, 52); g.fillStyle = '#4bf08a'; g.fillText('Fermeture auto.', 230, 244); }); dial.position.set(3.2, 2.15, 0.36); out.add(dial);
    const door = slider(), grip = lever(); grip.position.set(-GATE.w / 2 + 0.45, 1.35, 0.12); door.add(grip); door.position.z = 0.36; out.add(door); out.userData.door = door;
  }
  { // La salle, vue de face ; la porte est au fond à droite.
    const k = new Kit(), { x, z } = EXIT, { w, h } = GATE, back = z - 0.4; wall(k, x, back, 8.4, 4.4);
    for (const s of [-1, 1]) k.box(0.4, 4.4, 11, PANEL, s * 8.4, 2.2, -0.7).box(0.46, 0.4, 11, BASE, s * 8.4, 0.2, -0.7).box(0.5, 0.16, 11, TRIM, s * 8.4, 4.4, -0.7);
    k.box(w + 2, h + 1, 0.1, '#fff3d6', x, h / 2, back - 2, { glow: true }); // lumière du couloir
    k.at(-6.4, 0, -4.9, r => MAKE.frozen(r, 3.4, 1.5)); k.at(7.5, 0, -0.9, r => MAKE.frozen(r, 1.3, 3.4)); k.at(-0.2, 0, -4.7, r => MAKE.thermal(r, 3.3, 1.9));
    for (const u of [-6, -1.4]) { k.soft(3.6, 0.9, 0.7, '#c9d7e0', u, 3.6, back + 0.5, 0.06); for (const v of [-1, 1]) k.tube(0.34, 0.34, 0.06, '#24384a', u + v * 0.85, 3.6, back + 0.88, { rot: [1.57, 0, 0] }).box(0.6, 0.09, 0.02, '#8fb0c4', u + v * 0.85, 3.6, back + 0.92, { rot: [0, 0, 0.5 * v] }).box(0.6, 0.09, 0.02, '#8fb0c4', u + v * 0.85, 3.6, back + 0.92, { rot: [0, 0, 0.5 * v + 1.57] }); for (let i = 0; i < 12; i++) icicle(k, u - 1.65 + i * 0.3, 3.16, back + 0.6, i); }
    for (let i = 0; i < 22; i++) { const u = -8 + i * 0.75; if (Math.abs(u - x) > w / 2 + 0.2) snowdrift(k, u, back + 0.35, i); } for (let i = 0; i < 12; i++) for (const s of [-1, 1]) snowdrift(k, s * 8.1, -5.4 + i * 0.85, i + 1);
    for (const o of [{ x: MAN.x, z: MAN.z }, ...BLOCKS]) for (let i = 0; i < 9; i++) k.blob(0.3, 8, i % 2 ? '#ffffff' : '#dff0fa', o.x + Math.cos(i * 0.7) * 0.86, 0.03, o.z + Math.sin(i * 0.7) * 0.86, { scale: [1.3, 0.45, 1] });
    room.add(...asKit(k)); const cut = new T.Mesh(new T.BoxGeometry(40, 0.1, 12), new T.MeshStandardMaterial({ color: '#dcebf4', roughness: 0.95 })); cut.position.set(0, -0.07, 0); room.add(cut);
    room.add(ground(16.6, 11, { roughness: 0.25, map: paint(1024, 680, g => {
      g.fillStyle = '#a9d3ea'; g.fillRect(0, 0, 1024, 680); const n = i => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };
      for (let i = 0; i < 60; i++) { const u = n(i) * 1024, v = n(i + 90) * 680, r = 40 + n(i + 40) * 110, s = g.createRadialGradient(u, v, 0, u, v, r), c = i % 3 ? '255,255,255' : '80,150,196'; s.addColorStop(0, `rgba(${c},.35)`); s.addColorStop(1, `rgba(${c},0)`); g.fillStyle = s; g.fillRect(u - r, v - r, r * 2, r * 2); }
      g.lineCap = 'round'; for (let i = 0; i < 26; i++) { let u = n(i + 5) * 1024, v = n(i + 25) * 680, a = n(i + 50) * 6.28; g.strokeStyle = i % 2 ? '#ffffffb0' : '#6fa9c980'; g.lineWidth = 2; g.beginPath(); g.moveTo(u, v); for (let j = 0; j < 5; j++) { a += (n(i * 9 + j) - 0.5) * 1.5; u += Math.cos(a) * 26; v += Math.sin(a) * 26; g.lineTo(u, v); } g.stroke(); }
    }) }, 0, -0.7));
    const door = slider(), grip = lever(); door.position.set(x, 0, back + 0.36); room.add(door, grip); room.userData.door = door; room.userData.grip = grip;
    // L'étiquette collée sur le front du magasinier.
    const body = new T.Group(), head = new T.Group(), tag = poster(0.66, 0.36, 520, 284, g => { g.fillStyle = '#fffdf2'; g.fillRect(0, 0, 520, 284); g.fillStyle = '#d8302a'; g.fillRect(0, 0, 520, 22); g.fillStyle = '#14181b'; g.textAlign = 'center'; g.font = `800 66px ${FONT}`; g.fillText('À consommer', 260, 96); g.fillText('avant 2019', 260, 168); for (let i = 0, u = 70; u < 440; i++) { const b = [14, 6, 9, 5][i % 4]; g.fillRect(u, 196, b, 66); u += b + 8; } });
    body.rotation.order = 'YXZ'; head.position.set(0, 1.52, 0); head.rotation.z = 0.14; tag.position.set(0, 0.325, 0.4); tag.rotation.x = -0.42; head.add(tag); body.add(head); room.add(body); room.userData.tag = body;
  }
  group.userData = { out, room }; return group;
}

// Fissures qui courent sur la face avant et le dessus d'un bloc de glace.
const VEINS = [[[0, 1.35], [0.3, 1.7], [0.12, 2.05], [0.42, 2.5]], [[0, 1.35], [-0.32, 1.12], [-0.2, 0.75], [-0.6, 0.4]], [[0, 1.35], [0.4, 1.15], [0.8, 1.3]], [[0, 1.35], [-0.4, 1.6], [-0.83, 1.5]], [[0.4, 1.15], [0.5, 0.6], [0.3, 0.1]]];

export function coldTale(o, t, team, set, { crowd, horde, item, mark, puff, beam, light, stage, head, FAR, U }) {
  const { out, room } = set.userData, at = (x, z) => [(FAR + x) * U, z * U], tint = new T.Color('#b9e6ff'), pale = new T.Color('#a5e2ff'); out.visible = !o.inside; room.visible = o.inside;
  const vapour = (x, z, n, r, wide) => { for (let j = 0; j < n; j++) { const f = (t / 2.4 + j / n) % 1, [px, py] = at(x + Math.sin(j * 5.3) * wide, z + f * 1.6); stage.flake(px, 0.1 + f * 0.5, py, r * Math.sin(f * Math.PI), '#ffffff'); } };
  if (o.duck.seen) {
    const d = o.duck; crowd('canardFroid', coldDuck, 1).put(FAR + d.x, d.y, d.z, d.yaw, DUCK_SIZE, { lie: d.pitch, tilt: d.tilt, arms: { l: 0, r: 0, wide: d.flap ? d.flap * (1.2 + Math.sin(t * 30) * 0.7) : 0.05 } });
    if (d.dizzy) for (let j = 0; j < 4; j++) item('star').at(FAR + d.x + Math.cos(t * 5 + j * 1.57) * 0.42, 1.28, d.z + Math.sin(t * 5 + j * 1.57) * 0.42, 0, t * 4, 0, 0.5);
    if (o.inside && d.flap === 1) for (let j = 0; j < 9; j++) { const [px, py] = at(d.x + 0.3 + j * 0.13, d.z - 0.3 - j * 0.13); stage.flake(px + Math.sin(j * 7 + t * 20) * 12, 0.1 + j % 3 * 0.12, py, 0.11 - j * 0.009, '#ffffff'); }
  }
  team.forEach(({ job, color }, i) => { const c = o.crew(i); crowd('froid' + job + color, () => employeeCold(job, color), 8).put(FAR + c.x, o.scare * Math.abs(Math.sin(t * 9 + i)) * 0.22, c.z, c.yaw, 1.1, { walk: c.walk, arms: c.arms, lie: c.pull ? -0.16 + Math.sin(t * 16) * 0.07 : 0 }); });
  if (!o.inside) { out.userData.door.position.x = -o.door * (GATE.w + 0.1); vapour(0, 0.2, 26, 0.12 * Math.max(0.25, o.door), 1.5); return { duck: head(o.duck.x, o.duck.y + 1.2, o.duck.z), team: head(o.crew(0).x, 2.75, o.crew(0).z) }; }

  // La porte et sa poignée, qui finit par terre.
  const { door, grip, tag } = room.userData; door.position.x = EXIT.x - o.door * (GATE.w + 0.1);
  { const k = o.handle?.k ?? 0, gx = door.position.x - GATE.w / 2 + 0.5; grip.position.set(gx + k * 0.3, 1.35 * (1 - k * k) + 0.12 * k + Math.sin(k * Math.PI) * 0.5, door.position.z + 0.12 + k * 1.3); grip.rotation.set(-k * 1.5, 0, k * 1.9); }
  if (o.slam !== null) for (let j = 0; j < 16; j++) { const [px, py] = at(EXIT.x - 1.6 + j * 0.21, EXIT.z + 0.3 + o.slam * 1.2 * (j % 3 + 1) / 3); stage.flake(px, 0.2 + j * 7 % 5 * 0.6 * (1 - o.slam * 0.5), py, 0.2 * (1 - o.slam), '#ffffff'); }
  // Le magasinier dans son bloc.
  const m = o.man; (m.eyes > 1 && t > 19 ? crowd('congelé2', () => iceman(2), 1) : crowd('congelé' + m.eyes, () => iceman(m.eyes), 1)).put(FAR + m.x, 0.02, m.z, m.yaw, SIZE, { lie: m.lean, arms: m.arms, walk: m.walk });
  tag.position.set(m.x, 0.02, m.z); tag.rotation.set(m.lean, m.yaw, 0); tag.scale.setScalar(SIZE);
  const block = (x, z, turn, tall, crack, shake) => {
    const [px, py] = at(x + shake, z); stage.ice(px, py, turn, 1.02, tall); if (crack <= 0 || tall < 0.9) return; const c = Math.cos(turn), s = Math.sin(turn), put = ([u, v]) => { const [a, b] = at(x + shake + u * c + 0.89 * s, z - u * s + 0.89 * c); return [a, v, b]; };
    for (const [n, vein] of VEINS.entries()) { const span = Math.max(0, crack * 1.3 - n * 0.08) * (vein.length - 1); for (let j = 1; j < vein.length; j++) { const f = Math.min(1, span - j + 1); if (f <= 0) break; const a = vein[j - 1], b = vein[j]; beam(...put(a), ...put([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]), 0.032, '#9fe0ff'); } }
  };
  if (o.ice.base) block(MAN.x, MAN.z, 0.12, o.ice.top ? 1 : 0.44, o.ice.crack, o.ice.tremble);
  for (const [i, b] of BLOCKS.entries()) {
    const q = o.others, go = q.step; horde(b.type, 0, 2).put(FAR + b.x + Math.sin(b.yaw) * go, 0.04, b.z + Math.cos(b.yaw) * go, b.yaw, b.type === 2 ? 1.12 : 1.02, { arms: 'zombie', walk: go ? t * 7 + i : 0.01, tint: q.broke ? undefined : tint });
    if (!q.broke) block(b.x, b.z, 0.1 * (i % 3 - 1), 1, q.crack, q.tremble);
  }
  for (const s of o.shards) for (let j = 0; j < 12; j++) { const a = j * 2.4 + s.x, r = 0.5 + s.k * (1 + j % 4 * 0.5); item('shard').at(FAR + s.x + Math.cos(a) * r, Math.max(0.08, s.y + (j % 5 - 1) * 0.25 + s.k * 1.6 - s.k * s.k * (s.y + 2.4)), s.z + Math.sin(a) * r * 0.8, a + s.k * 9, a, s.k * 6, 0.12 + j % 4 * 0.07, pale); }
  if (!o.ice.top) for (let j = 0; j < 8; j++) item('shard').at(FAR + MAN.x + Math.cos(j * 0.8 + 0.3) * (1 + j % 3 * 0.2), 0.08, MAN.z + Math.sin(j * 0.8 + 0.3) * (0.95 + j % 2 * 0.25), j, j * 2, 0, 0.2 + j % 3 * 0.06, pale);
  // Le collègue et son PDA.
  const w = o.mate; (w.sick ? horde(0, 0, 2) : crowd(w.hurt ? 'collègueMordu' : 'collègue', () => coldMate(w.hurt), 1)).put(FAR + w.x, 0, w.z, w.yaw, SIZE, { walk: w.walk, arms: w.arms });
  if (o.pda) item('pda').at(FAR + w.hand.x, w.hand.y + 0.1, w.hand.z, -0.25, w.yaw, 0, 0.5);
  if (o.drop) { const { k, from } = o.drop; item('pda').at(FAR + from.x + k * 0.5, from.y * (1 - k * k) + 0.06, from.z + k * 0.7, -1.57 * k, w.yaw + k * 3, 0, 0.5); }
  if (o.pinch !== null) for (let j = 0; j < 9; j++) { const q = j * 0.698, r = 0.18 + o.pinch * 0.5, [px, py] = at(w.hand.x + Math.cos(q) * r, w.hand.z + 0.3); puff(px, w.hand.y + Math.sin(q) * r, py, 0.07 * (1 - o.pinch), j % 2 ? '#ffe14d' : '#ff5a3c'); }
  if (w.hurt && !w.sick) for (let j = 0; j < 7; j++) { const f = (t * 1.3 + j / 7) % 1, q = j * 2.4, [px, py] = at(w.hand.x + Math.cos(q) * 0.16, w.hand.z + Math.sin(q) * 0.16); puff(px, w.hand.y + f * 0.4, py, 0.07 * (1 - f), ['#8be04a', '#c8f56a', '#4fae3a'][j % 3]); }
  // L'étiqueteuse en panne : fumée et voyant rouge. Buée au sol et neige qui tombe.
  { const [px, py] = at(-0.2, -4.5); for (let j = 0; j < 12; j++) { const f = (t / 1.7 + j / 12) % 1; stage.flake(px + Math.sin(j * 5 + t * 2) * 40, 2.6 + f * 1.5, py, 0.22 * Math.sin(f * Math.PI), '#8a7f7a'); } light(0, px, py + 60, '#ff3a20', 12 + 10 * Math.sin(t * 9)); }
  for (let j = 0; j < 40; j++) { const f = (t / 5 + j * 0.618) % 1, [px, py] = at((j * 0.7548 % 1 - 0.5) * 15 + Math.sin(t * 1.4 + j) * 0.4, (j * 0.5698 % 1) * 8 - 5); stage.flake(px, 4.4 * (1 - f), py, 0.035, '#ffffff'); }
  const first = o.crew(0); return { duck: head(o.duck.x, o.duck.y + 1.25, o.duck.z), mate: head(w.x, 2.75, w.z), team: head(first.x, 2.75, first.z) };
}
