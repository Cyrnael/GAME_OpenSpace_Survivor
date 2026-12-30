// Les modèles 3D : chacun se construit et reste assez léger pour huit joueurs et une grosse horde.
import { test, expect } from 'bun:test';
import { employee, zombie, boss, JOINTS } from '../public/3d/people.js';
import { PROPS, prop } from '../public/3d/props.js';
import { JOBS } from '../src/jobs.js';
import { ZOMBIES, FIRST_BOSS, COPY, GHOST } from '../src/shared.js';
import { scene } from '../src/story-depot.js';

const triangles = parts => Object.entries(parts).filter(([, k]) => k.build).reduce((n, [, k]) => n + ['solid', 'glow'].reduce((s, p) => s + (k.build(p)?.index.count ?? 0) / 3, 0), 0);

test('chaque métier, zombie et boss a sa figurine, et elle reste légère', () => {
  const all = [...JOBS.keys()].map(j => Object.assign(employee(j, '#3b82f6'), { hero: true })); // huit au plus, et vus de près dans les vidéos
  for (let t = 0; t < FIRST_BOSS; t++) if (t !== COPY && t !== GHOST) all.push(zombie(t, 0), zombie(t, 1), zombie(t, 0, true));
  for (const f of all) { expect(triangles(f)).toBeGreaterThan(100); expect(triangles(f)).toBeLessThan(f.hero ? 3400 : 2500); }
  for (let n = 0; n < ZOMBIES.length - FIRST_BOSS; n++) { const f = boss(n); expect(Object.keys(JOINTS).every(k => f[k])).toBe(true); expect(triangles(f)).toBeLessThan(6500); } // un seul à l'écran
});
test('chaque objet du jeu a un modèle', () => { for (const name of Object.keys(PROPS)) expect(triangles(prop(name))).toBeGreaterThan(0); });

test('entrepôt : le canard pend au bout de la main sans jamais entrer dans le magasinier', () => {
  let held = 0;
  for (let t = 5; t < 11.3; t += 1 / 60) {
    const { duck: d, worker: w, held: on } = scene(t);
    // centre du corps du canard (rayon 0,3) et cylindre du buste (rayon 0,37)
    const up = 0.34, x = d.x + Math.sin(d.yaw) * Math.sin(d.pitch) * up, z = d.z + Math.cos(d.yaw) * Math.sin(d.pitch) * up;
    expect(Math.hypot(x - w.x, z - w.z)).toBeGreaterThan(0.67);
    expect(d.y).toBeGreaterThan(-0.05);
    if (!on) continue;
    held++;
    const f = 0.62 * 0.85 * Math.sin(d.pitch) + 0.6 * 0.85 * Math.cos(d.pitch), y = 0.62 * 0.85 * Math.cos(d.pitch) - 0.6 * 0.85 * Math.sin(d.pitch);
    expect(Math.hypot(d.x + f * Math.sin(d.yaw) - w.hand.x, d.y + y - w.hand.y, d.z + f * Math.cos(d.yaw) - w.hand.z)).toBeLessThan(0.02);
  }
  expect(held).toBeGreaterThan(80);
});
test('chambre froide : zombies en doudoune, dans les limites (les plus rares sont plus détaillés)', () => { for (const t of [0, 1, 2, 4, 5, 6, 7, 8, 9]) { const n = triangles(zombie(t, 0, 2)); expect(n).toBeLessThan(t < 7 ? 2500 : 3200); } });
