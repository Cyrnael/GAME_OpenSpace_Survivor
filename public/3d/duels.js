// Mise en scène des combats de l'entrepôt et de la chambre froide : ce qui est posé au sol, et ce que fait le boss.
import * as T from 'three';
import { THING, DUTY, HELD } from '../../src/fight-kit.js';
import { PARCELS } from '../../src/fights-depot.js';
import { BOSSES } from '../../src/bosses.js';
import { FIRST_BOSS } from '../../src/shared.js';

const COLD_ONES = 12; // à partir de ce numéro, les boss de la chambre froide
export function duelStage({ item, mark, beam, puff, light, flake, chevron, U }) {
  const col = new T.Color(), cone = new Map(), wedge = half => { const key = Math.round(half * 100); if (!cone.has(key)) cone.set(key, new T.CircleGeometry(1, 24, -half, half * 2).rotateX(-Math.PI / 2)); return cone.get(key); };
  // boss : sa position affichée, pour que ce qui part de lui le suive sans trembler.
  function things(list, boss, now) {
    for (const [id, kind, x0, y0, r, a, k, c] of list) {
      const own = !id && boss, x = own ? boss.x : x0, y = own ? boss.y : y0, X = x / U, Z = y / U;
      if (kind === THING.lane) for (let d = 40; d < r; d += 80) mark(chevron, x + Math.cos(a) * d, y + Math.sin(a) * d, k, '#ff3a20', 0.3 + 0.5 * Math.max(0, Math.sin(now / 90 - d / 90)), 0.05, Math.PI / 2 - a);
      else if (kind === THING.parcel) { const bob = Math.sin(now / 260 + id) * 0.06; mark('disc', x, y, r, PARCELS[c], 0.35, 0.03); mark('ring', x, y, r, '#ffffff', 0.9, 0.04); item('order').at(X, 0.12 + bob, Z, 0, now / 1400 + id, 0, 1.25, col.set(PARCELS[c])); }
      else if (kind === THING.panel) { const done = c > 0, tint = done ? '#5fe08f' : '#ff3a20'; mark('disc', x, y, r, tint, done ? 0.12 : 0.2, 0.03); if (!done) { mark('disc', x, y, r * k / 100, '#ffffff', 0.45, 0.035); mark('dash', x, y, r, '#ffffff', 0.9, 0.04, now / 1500); } item('panel').at(X, 1.1 + Math.sin(now / 300 + id) * 0.08, Z, -0.35, Math.sin(now / 700 + id) * 0.25, 0, 1.15, col.set(done ? '#8fe8b0' : '#ffffff')); if (!done) { const h = 0.8 + 0.6 * (0.5 + 0.5 * Math.sin(now / 160)); beam(x - 32, h, y + 14, x + 32, h, y + 14, 0.08, '#ff1a30', '#ffd0d0'); } }
      else if (kind === THING.beam) { const half = k / 100, g = wedge(half); mark(g, x, y, r, '#fff0a0', 0.42, 0.05, -a); mark(g, x, y, r * 0.66, '#fff8d0', 0.32, 0.06, -a); light(0, x + Math.cos(a) * 170, y + Math.sin(a) * 170, '#fff0a0', 45); for (const s of [-1, 1]) beam(x + Math.cos(a) * 40, 2.1, y + Math.sin(a) * 40, x + Math.cos(a + s * half) * r, 0.1, y + Math.sin(a + s * half) * r, 0.06, '#ffe98a', '#fffbe0'); }
      else if (kind === THING.post) { item('badger').at(X, 0, Z, 0, 0.3, 0, 1); mark('disc', x, y, r, '#ffd21f', 0.3 + 0.15 * Math.sin(now / 130), 0.03); mark('dash', x, y, r, '#ffffff', 1, 0.04, now / 900); beam(x, 2, y, x, 7, y, 0.35, '#ffd21f', '#fff6c8'); }
      else if (kind === THING.heater) {
        const lit = k >= 100, reach = c ? 165 : 82; if (c) { if (!lit) { mark('disc', x, y, r, '#8fc6e8', 0.6, 0.045); mark('dash', x, y, reach, '#ffffff', 0.9, 0.05, now / 1400); mark('disc', x, y, reach * k / 100, '#ff9a50', 0.5, 0.048); } continue; }
        item(lit ? 'heater' : 'heaterOff').at(X, 0, Z, 0, 0.25, 0, 1.15); if (lit) { mark('disc', x, y, r, '#ff7a30', 0.2 + 0.04 * Math.sin(now / 300), 0.03); mark('ring', x, y, r, '#ffb070', 0.6, 0.035); light(id % 2, x, y + 20, '#ff6a30', 26); for (let j = 0; j < 4; j++) { const f = (now / 1500 + j / 4) % 1; mark('ring', x, y, r * f, '#ffb070', 0.35 * (1 - f), 0.04); } }
        else { mark('disc', x, y, 82, '#7fb4d8', 0.25, 0.03); mark('dash', x, y, 82, '#ffffff', 0.9, 0.04, now / 1400); mark('disc', x, y, 82 * k / 100, '#ff9a50', 0.5, 0.035); if (now % 700 < 90) beam(x - 30, 0.1, y + 24, x - 44, 0.5, y + 30, 0.06, '#7fd0ff'); }
      } else if (kind === THING.pull) {
        const on = k > 0; mark('dash', x, y, r, on ? '#ff5a40' : '#ffb347', 0.9, 0.04, -now / 900); mark('disc', x, y, r, on ? '#ff5a40' : '#ffb347', 0.08, 0.03);
        for (let j = 0; j < 40; j++) { const f = 1 - (now / (on ? 900 : 2200) + j * 0.618) % 1, q = j * 2.4 + f * 1.6; puff(x + Math.cos(q) * r * f, 0.4 + (1 - f) * 1.2, y + Math.sin(q) * r * f, 0.05 + 0.09 * f, j % 3 ? '#ffffff' : '#c9b28a'); } for (let j = 1; j < 4; j++) { const f = 1 - (now / 1100 + j / 3) % 1; mark('ring', x, y, r * f, '#ffffff', 0.4 * (1 - f), 0.05); }
      } else if (kind === THING.gust) for (let j = 0; j < 70; j++) { const f = (now / 700 + j * 0.618) % 1, q = j * 2.4, d = 60 + f * r * 1.3; flake(x + Math.cos(q) * d, 0.5 + j % 5 * 0.35, y + Math.sin(q) * d, 0.3 * (1 - f * 0.7), j % 2 ? '#ffffff' : '#bfeaff'); if (j < 4) mark('ring', x, y, 60 + ((now / 700 + j / 4) % 1) * r * 1.3, '#dff6ff', 0.5, 0.06); }
      else if (kind === THING.chest) { item('chest').at(X, 0, Z, 0, 0.2, 0, 1); for (let j = 0; j < 6; j++) { const f = (now / 700 + j / 6) % 1; if (j % 2) item('shot11').at(X + Math.sin(j * 4) * f * 1.3, 1 + f * (1 - f) * 6, Z + Math.cos(j * 4) * f, now / 200, j, 0, 0.7); else puff(x + Math.sin(j * 3) * 20, 1 + f, y, 0.25 * (1 - f), '#eaf8ff'); } }
      else if (kind === THING.ice) { mark('disc', x, y, r * k / 100, '#bfeaff', 0.5, 0.025); mark('disc', x - r * 0.2, y - r * 0.2, r * 0.55 * k / 100, '#f2fcff', 0.4, 0.03); mark('ring', x, y, r * k / 100, '#ffffff', 0.85, 0.035); for (let j = 0; j < 4; j++) beamless(x, y, r * k / 100, j + id, now); }
    }
  }
  const beamless = (x, y, r, j, now) => { const s = Math.max(0, Math.sin(now / 260 + j * 1.9)), q = j * 2.4; if (s > 0.6) flake(x + Math.cos(q) * r * 0.6, 0.15, y + Math.sin(q) * r * 0.6, 0.12 * s, '#ffffff'); };
  // Étiquettes et menottes des joueurs. Renvoie true si le joueur ne doit pas être dessiné.
  function person(p, x, y, now) {
    if (p[13] === HELD.eaten) return true;
    if (p[13] === HELD.cuffed) { for (const h of [0.45, 0.95]) item('tape').at(x / U, h, y / U, 0, now / 900 * (h > 0.6 ? 1 : -1), 0, 1); mark('thick', x, y, 34, '#ffd21f', 0.9, 0.05); }
    return false;
  }
  function duties(duty, team, now) {
    if (duty?.[0] !== DUTY.label) return;
    for (const [id, left] of duty[1]) { const o = team.find(q => q.p[0] === id); if (!o) continue; const hot = now % Math.max(120, left * 9) < 60 + left; item('expired').at(o.x / U, 2.15 + Math.sin(now / 200) * 0.06, o.y / U, 0, 0, Math.sin(now / 90) * (left < 25 ? 0.15 : 0.04), 1.1); mark('ring', o.x, o.y, 135, '#ff3a20', hot ? 0.9 : 0.35, 0.04); }
  }
  function mood(s, x, y, state, size, yaw, r, n) {
    const { now } = s, ax = Math.sin(yaw), ay = Math.cos(yaw), cold = n >= COLD_ONES, melt = (s.ft?.[6]?.[2] ?? 0) / 100;
    if (state === 12) { for (let j = 0; j < 5; j++) { const a = now / 300 + j * 1.257; item('star').at((x + Math.cos(a) * r * 0.9) / U, size * 2.5 + Math.sin(a * 2) * 0.1, (y + Math.sin(a) * r * 0.9) / U, 0, now / 200, 0, 1.2); } if (n === 15 || n === 7 || n === 11) for (let j = 0; j < 10; j++) { const f = (now / 1000 + j / 10) % 1; puff(x + Math.sin(j * 5) * r * 0.7, size * 1.6 + f * 2.6, y, 0.4 * (1 - f) + 0.06, n === 15 ? '#ffb48a' : '#8a929a'); } }
    if (state === 14 || state === 1 && n !== 15) for (let j = 0; j < 12; j++) { const f = (now / 330 + j / 12) % 1; if (cold) flake(x - ax * (r * 0.4 + f * 130) + Math.cos(j * 5) * 26, 0.15 + f * 0.6, y - ay * (r * 0.4 + f * 130) + Math.sin(j * 5) * 26, 0.32 * (1 - f), '#ffffff'); else puff(x - ax * (r * 0.4 + f * 130) + Math.cos(j * 5) * 26, 0.15 + f * 0.7, y - ay * (r * 0.4 + f * 130) + Math.sin(j * 5) * 26, 0.3 * (1 - f), '#b9b4ab'); }
    if (state === 15) { light(0, x, y, '#ffd21f', 30); for (let j = 0; j < 3; j++) { const f = (now / 900 + j / 3) % 1; mark('ring', x, y, r + f * 170, '#ffe98a', 0.9 * (1 - f), 0.05); } }
    if (melt > 0.05) { mark('disc', x, y, r * (0.8 + melt), '#6fc8ff', 0.45 * melt, 0.035); for (let j = 0; j < 14 * melt; j++) { const f = (now / 600 + j * 0.37) % 1; flake(x + Math.cos(j * 2.4) * r * 0.7, size * 1.6 * (1 - f), y + Math.sin(j * 2.4) * r * 0.6, 0.09, '#8fdcff'); } }
    if (n === 16 && state !== 8) for (let j = 0; j < 4; j++) { const f = (now / 800 + j / 4) % 1; item('star').at((x + Math.cos(j * 1.57 + now / 900) * r * 0.55) / U, size * (1.95 + 0.25 * f), (y + Math.sin(j * 1.57 + now / 900) * r * 0.4) / U, 0, now / 200, 0, 0.55 * Math.sin(f * Math.PI)); } // l'or de la vraie couronne scintille
  }
  return { things, person, duties, mood };
}
