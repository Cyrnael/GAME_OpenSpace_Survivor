// Chambre froide en relief : tout ce qui bouge sur la troisième carte, dessiné avec les outils de world.js.
import * as T from 'three';
import { WORLD, clamp } from '../../src/shared.js';
import { MAPS, COLD, PRINTER, PORTALS, PROBES, STATIONS } from '../../src/maps.js';
import { CHAIN, HEATER, STATE, BATTERY, BONUS } from '../../src/cold.js';
import { lee } from '../../src/yeti.js';

const BLOCKS = MAPS[COLD].obstacles.filter(f => f.kind === 'ice');
// w : outils de world.js (item, mark, beam, puff, light, horde, scene, U)
export function coldStage({ item, mark, beam, puff, light, horde, scene, U }) {
  const cube = new T.InstancedMesh(new T.BoxGeometry(1.7, 2.5, 1.7).translate(0, 1.25, 0), new T.MeshStandardMaterial({ color: '#74ccff', transparent: true, opacity: 0.6, roughness: 0.12, metalness: 0.1, emissive: '#2f9fe0', emissiveIntensity: 0.25, depthWrite: false }), 260);
  cube.frustumCulled = false; cube.renderOrder = 5; scene.add(cube); let n = 0; const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), z = new T.Vector3(), tint = new T.Color('#b9e6ff');
  const ice = (x, y, turn, w, h = w) => { if (n < 260) cube.setMatrixAt(n++, m.compose(v.set(x / U, 0, y / U), q.setFromEuler(e.set(0, turn, 0)), z.set(w, h, w))); };
  // Neige, gouttes et vapeur : de petites boules claires.
  const snow = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }), 420); snow.frustumCulled = false; snow.setColorAt(0, tint); scene.add(snow); let flakes = 0; const hue = new T.Color(); q.identity();
  const flake = (x, h, y, r, c) => { if (flakes < 420 && r > 0) { snow.setMatrixAt(flakes, m.compose(v.set(x / U, h, y / U), q.identity(), z.set(r, r, r))); snow.setColorAt(flakes++, hue.set(c)); } };
  function draw({ cd, now, view, wind, players }) {
    const seen = (x, y, m = 120) => Math.abs(x - view.x) < view.vw * 0.75 + m && y > view.y - view.vh * 1.05 - m && y < view.y + view.vh * 0.8 + m;
    const [labels, gates, bonus, alert, [state, left], broken] = cd;
    for (const [id, x, y, a, uses] of labels) if (seen(x, y)) { item('sticker').at(x / U, 0, y / U, 0, a, 0, 1 + 0.02 * Math.sin(now / 300 + id)); mark('dash', x, y, 52, uses > 2 ? '#ffd21f' : '#ff9a3c', 0.85, 0.09, now / 3000); }
    PORTALS.forEach((o, i) => {
      if (!seen(o.x, o.y)) return; const ready = !gates[i]; item(ready ? 'portal' : 'portalOff').at(o.x / U, 0, o.y / U, 0, 0, 0, 1);
      if (ready) { mark('square', o.x, o.y, 1, '#33c8ff', 0.16 + 0.08 * Math.sin(now / 260), 0.03).scale.set(0.5, 1, 1.9); const f = now / 900 % 1; beam(o.x, 0.3 + f * 2.4, o.y - 72, o.x, 0.3 + f * 2.4, o.y + 72, 0.05, '#1f9bff', '#d8f4ff'); }
      else if (gates[i] > 38) for (let j = 0; j < 3; j++) mark('thick', o.x, o.y, ((now / 600 + j / 3) % 1) * 300, '#33c8ff', 0.7 * (1 - (now / 600 + j / 3) % 1), 0.08);
    });
    for (const [id, x, y, kind, s] of bonus) if (s > 4 || now % 400 > 150) {
      const h = 0.95 + Math.sin(now / 240 + id) * 0.12; mark('disc', x, y, 38, '#ffd84a', 0.5, 0.04); mark('ring', x, y, 42 + Math.sin(now / 160) * 4, '#ffffff', 1, 0.045); beam(x, 2.1, y, x, 6, y, 0.3, '#ffb81a', '#ffdc7a'); light(1, x, y, '#ffd84a', 26);
      if (kind === BONUS.donut) item('donut').at(x / U, h, y / U, -0.35, now / 600, 0, 1.6); else if (kind === BONUS.battery) item('battery').at(x / U, h, y / U, 0, now / 600, 0, 1.3); else for (let j = 0; j < 4; j++) item('note').at(x / U, h - 0.2 + j * 0.13, y / U, 0.2, now / 600 + j * 0.5, 0, 0.75, tint.clone().set(j % 2 ? '#ff6aa8' : '#ffdc2e'));
    }
    // Sondes : discrètes au repos, bien visibles pendant l'alerte.
    for (const o of PROBES) if (seen(o.x, o.y)) item('probe').at(o.x / U, 0, (o.y - 14) / U, 0, 0, 0, 1);
    if (alert) for (const [x, y, k] of alert[2]) {
      const done = k >= 100, c = done ? '#4bf08a' : '#ff5a3c'; if (!seen(x, y)) continue; mark('disc', x, y, CHAIN.r, c, 0.22, 0.03); if (k && !done) mark('disc', x, y, CHAIN.r * k / 100, '#4bf08a', 0.5, 0.035); mark('ring', x, y, CHAIN.r, '#ffffff', 0.9, 0.04); mark('dash', x, y, CHAIN.r + 13, c, 1, 0.04, now / 900);
      beam(x, 0, y - 14, x, 7, y - 14, 0.4, done ? '#1fd07a' : '#ff3a20', done ? '#0c4a28' : '#5a1408'); light(0, x, y, c, 24);
    }
    for (const o of STATIONS) if (seen(o.x, o.y)) mark('dash', o.x, o.y, BATTERY.r, '#4bf08a', 0.6, 0.03, now / 6000);
    printer(state, left, now, seen);
    BLOCKS.forEach((f, i) => {
      const x = f.x + f.w / 2, y = f.y + f.h / 2; if (!seen(x, y)) return;
      if (broken) { ice(x, y, 0.2, 0.92, 0.22); for (let j = 0; j < 7; j++) item('shard').at((x + Math.cos(j * 0.9) * 42) / U, 0.12, (y + Math.sin(j * 0.9) * 40) / U, j, j * 2, 0, 0.42, tint.clone().set('#a5e2ff')); return; }
      horde(i % 3, 0, 2).put(x / U, 0.12, y / U, 0.3 - i % 3 * 0.3, i % 3 === 2 ? 1.05 : 0.95, { arms: 'zombie', walk: 0.01, tint }); ice(x, y, 0.08 * (i % 3 - 1) + (alert ? Math.sin(now / 40 + i) * 0.02 : 0), 1, 1);
      if (alert) for (let j = 0; j < 3; j++) { const g = (now / 700 + j / 3 + i * 0.2) % 1; flake(x + Math.cos(j * 2 + i) * 34, 1.9 * (1 - g), y + 34, 0.07, '#7fd4ff'); } // la glace goutte
    });
    if (wind) blow(wind, now, view, seen);
    // Quelques flocons qui tombent.
    for (let j = 0; j < 36; j++) { const f = (now / 5200 + j * 0.618) % 1, x = view.x + ((j * 137.5) % 1 + (j * 0.381) % 1 - 0.5) * view.vw * 1.1, y = view.y + ((j * 0.724) % 1 - 0.5) * view.vh * 1.4; flake(x + Math.sin(now / 700 + j) * 18, 5 * (1 - f), y, 0.045, '#ffffff'); }
    for (const p of players) if (p.frozen) { ice(p.x, p.y, 0.3 + (p.crack ? Math.sin(now / 25) * 0.05 : 0), 0.95, 1); mark('ring', p.x, p.y, 46, '#7fdcff', 1, 0.05); mark('dash', p.x, p.y, 85, '#ffffff', 0.7, 0.04, now / 1500); }
    return ice;
  }
  function printer(state, left, now, seen) {
    const { x, y } = PRINTER; if (!seen(x, y, 300)) return;
    const jam = state === STATE.jam, warn = state === STATE.warn;
    if (!jam) { mark('disc', x, y, HEATER.r, '#ff9a3c', 0.2 + 0.04 * Math.sin(now / 500), 0.03); mark('dash', x, y, HEATER.r, '#ffc27a', 0.8, 0.035, now / 5000); }
    light(0, x, y + 60, warn ? '#ff3a20' : '#ff9a3c', jam ? 60 + 30 * Math.sin(now / 50) : warn ? 40 + 40 * Math.sin(now / 70) : 45);
    if (warn) mark('ring', x, y, 150 + Math.sin(now / 80) * 10, '#ff3a20', 0.95, 0.05);
    for (let j = 0, k = jam ? 22 : warn ? 14 : 5; j < k; j++) { const f = (now / (jam ? 700 : 1500) + j / k) % 1; (jam ? puff : flake)(x + Math.sin(j * 5 + now / 500) * 70, 2.6 + f * (jam ? 3.4 : 1.6), y - 8 + Math.cos(j * 3) * 24, (jam ? 0.42 : 0.2) * Math.sin(f * Math.PI) + 0.03, jam ? ['#ff7a20', '#5d5050', '#ffc04a', '#3d3436'][j % 4] : warn ? '#8a7f7a' : '#ffffff'); }
  }
  // Étiquette enflammée qui retombe sur sa zone.
  function burning([id, x, y, r, left], now) {
    const f = clamp(1 - left / 1.2, 0, 1), px = PRINTER.x + (x - PRINTER.x) * f, py = PRINTER.y + (y - PRINTER.y) * f, h = 2.4 * (1 - f) + 5 * f * (1 - f) * 2; item('label').at(px / U, h, py / U, now / 120 + id, id, now / 150, 1.7);
    for (let j = 0; j < 4; j++) puff(px - (x - PRINTER.x) * j * 0.02, h + 0.12 + j * 0.16, py, 0.24 - j * 0.045, ['#ffe27a', '#ffab35', '#ff7a20', '#6d5a56'][j]); mark('disc', x, y, r * f, '#ff8a2c', 0.5, 0.04, 0, null, true);
  }
  // Blizzard : traînées de neige, et abris en vert derrière les racks.
  function blow([a, on], now, view, seen) {
    for (const [x, y] of lee(MAPS[COLD].obstacles, a)) if (seen(x, y, 40)) mark('square', x, y, 24, '#1fc46a', on ? 0.42 : 0.3 + 0.14 * Math.sin(now / 110), 0.035);
    const c = Math.cos(a), s = Math.sin(a), k = on ? 170 : 40;
    for (let j = 0; j < k; j++) { const f = (now / (on ? 620 : 1300) + j * 0.618) % 1, along = (f - 0.5) * view.vw * 1.3, side = ((j * 0.7548) % 1 - 0.5) * view.vw * 1.2, x = view.x + c * along - s * side, y = view.y + s * along + c * side, h = 0.3 + j % 7 * 0.45, l = on ? 120 : 50; beam(x, h, y, x + c * l, h, y + s * l, on ? 0.06 : 0.045, '#9fd8ff', '#ffffff'); if (on || j % 2) flake(x, h, y, 0.07 + j % 4 * 0.05, '#ffffff'); }
  }
  return { draw, ice, burning, flake, end() { snow.count = flakes; snow.visible = flakes > 0; snow.instanceMatrix.needsUpdate = snow.instanceColor.needsUpdate = true; flakes = 0; cube.count = n; cube.visible = n > 0; cube.instanceMatrix.needsUpdate = true; n = 0; } };
}
