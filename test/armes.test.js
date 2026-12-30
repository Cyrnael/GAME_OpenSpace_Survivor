// Les armes propres à chaque carte : elles touchent, elles ne sortent que chez elles, et tout se dessine.
import { test, expect } from 'bun:test';
import { Game } from '../src/sim.js';
import { MAPS } from '../src/maps.js';
import { UPGRADES, UP } from '../src/upgrades.js';
import { JOBS } from '../src/jobs.js';
import { ARSENAL, ICONIC, weaponsOf, startOf, allowed } from '../src/arsenal.js';
import { rolesOf } from '../src/styles.js';
import { LOOKS } from '../src/looks.js';
import { ARM_PROPS } from '../public/3d/arms.js';

const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const maps = MAPS.map((m, i) => [m.key, i]);

test('chaque carte de survie a quinze armes à elle, et on ne propose que celles-là', () => {
  for (const [key, i] of maps) {
    if (MAPS[i].arena) continue; const own = weaponsOf(i); expect([key, own.length, ICONIC.every(k => own.includes(k))]).toEqual([key, 15, true]);
    for (let j = 0; j < JOBS.length; j++) expect(own).toContain(startOf(j, i).key);
    const g = new Game(rng(2), i), p = g.addPlayer(1, 'A', 0); g.start(); const seen = new Set(); for (let n = 0; n < 200; n++) for (const u of g.offer(p)) if (UPGRADES[u].weapon) seen.add(UPGRADES[u].key);
    for (const k of seen) expect(own).toContain(k);
  }
  const own = Object.values(ARSENAL).flatMap(a => a.weapons.filter(k => !ICONIC.includes(k))); expect(new Set(own).size).toBe(own.length); // aucune arme sur deux cartes, sauf les trois communes
});

test('chaque arme blesse des zombies sur sa carte, au premier et au dernier niveau, sans rien laisser d\'illisible', () => {
  const weak = [], broken = new Set(); for (const [key, i] of maps) for (const k of MAPS[i].arena ? [...new Set(rolesOf(i).flatMap(r => r.gear))].map(u => UPGRADES[u]).filter(u => u.weapon).map(u => u.key) : weaponsOf(i)) for (const lvl of [1, UPGRADES[UP[k]].max]) {
    const g = new Game(rng(7), i), p = g.addPlayer(1, 'A', 0); g.start(); if (MAPS[i].arena) { g.dress(1, 0); g.step(1 / 30); g.boss.next = 1e9; }
    p.up.fill(0); p.up[UP[k]] = lvl; let dealt = 0; const hit = g.hit.bind(g); g.hit = (z, d, q) => { const was = z.hp; hit(z, d, q); dealt += was - z.hp; };
    for (let n = 0; n < 30 * 14; n++) { if (n % 60 === 30 && !MAPS[i].arena) g.zombies.filter(z => z.hp > 0).slice(0, 4).forEach((z, j) => { if (g.road) { if (j % 2) return; z.out = false; if (z.cling) z.cling = 0; } z.x = p.x + (j % 2 ? 1 : -1) * (70 + 45 * j); z.y = p.y; }); g.pending = 0; g.xp = 0; p.maxHp = p.hp = 1e5; if (g.fps) { const z = g.zombies.filter(z => z.hp > 0).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (z) g.setAim(1, Math.atan2(z.y - p.y, z.x - p.x), true); } if (MAPS[i].arena && g.boss) { g.boss.next = 1e9; p.x = g.boss.x + 90; p.y = g.boss.y; } g.step(1 / 30); const s = g.snapshot(), bad = [...s.b, ...s.d, ...s.f, ...s.z].find(e => e.some(v => typeof v === 'number' ? !Number.isFinite(v) : v === undefined || v === null)); if (bad) broken.add(k + ' ' + JSON.stringify(bad)); }
    if (!(dealt > 20)) weak.push([key, k, lvl, Math.round(dealt)]);
  }
  expect([...broken].slice(0, 5)).toEqual([]); expect(weak).toEqual([]);
}, 60000);

test('chaque objet lancé ou posé a son dessin en 3D', () => { for (const [k, l] of Object.entries(LOOKS)) if (l.s === 'prop' && l.r !== 0) expect([k, !!ARM_PROPS[k]]).toEqual([k, true]); });
