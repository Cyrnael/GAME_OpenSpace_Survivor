// Les modèles 3D : chacun se construit et reste assez léger pour huit joueurs et une grosse horde.
import { test, expect } from 'bun:test';
import { employee, zombie, boss, JOINTS } from '../public/3d/people.js';
import { PROPS, prop } from '../public/3d/props.js';
import { JOBS } from '../src/jobs.js';
import { ZOMBIES, FIRST_BOSS } from '../src/shared.js';

const triangles = parts => Object.entries(parts).filter(([, k]) => k.build).reduce((n, [, k]) => n + ['solid', 'glow'].reduce((s, p) => s + (k.build(p)?.index.count ?? 0) / 3, 0), 0);

test('chaque métier, zombie et boss a sa figurine, et elle reste légère', () => {
  const all = [...JOBS.keys()].map(j => employee(j, '#3b82f6'));
  for (let t = 0; t < FIRST_BOSS; t++) all.push(zombie(t, 0), zombie(t, 1), zombie(t, 0, true));
  for (const f of all) { expect(triangles(f)).toBeGreaterThan(100); expect(triangles(f)).toBeLessThan(2500); }
  for (let n = 0; n < ZOMBIES.length - FIRST_BOSS; n++) { const f = boss(n); expect(Object.keys(JOINTS).every(k => f[k])).toBe(true); expect(triangles(f)).toBeLessThan(4000); }
});
test('chaque objet du jeu a un modèle', () => { for (const name of Object.keys(PROPS)) expect(triangles(prop(name))).toBeGreaterThan(0); });
