// Introduction de la salle des serveurs en relief, par les yeux d'un employé. Le déroulé est dans src/story-serveurs.js.
import { employee, duck, zombie } from './people.js';
import { word } from './chiefs.js';
import { DUCK, EXIT, CROWD } from '../../src/story-serveurs.js';

const U = 40;

// Le premier zombie croisé porte encore le badge du service informatique.
function helpdesk() {
  const f = zombie(0, 0, 0);
  f.body.box(0.05, 0.42, 0.02, '#2c7be0', -0.13, 1.02, 0.27, { rot: [0, 0, 0.32] }).box(0.05, 0.42, 0.02, '#2c7be0', 0.13, 1.02, 0.27, { rot: [0, 0, -0.32] }).soft(0.44, 0.34, 0.04, '#ffffff', 0, 0.7, 0.33, 0.02).box(0.44, 0.11, 0.045, '#2c7be0', 0, 0.81, 0.332);
  word(f.body, 'INFO', 0, 0.67, 0.36, 0.12, '#1c222b'); return f;
}
export function serverTale(o, t, team, { crowd, horde, item, mark, light, spot }) {
  const heads = {}, at = (who, x, y, z) => { const p = spot(x * U, z * U, y); if (p) heads[who] = [p[0], p[1]]; }, d = o.duck, dim = o.power < 0.1;
  crowd('canard-clavier', () => duck('#ffd21f', false, true), 1).put(d.x, d.y, d.z, d.yaw, 0.95, { tilt: d.tilt, arms: { l: 0, r: 0, wide: d.flap > 0.5 ? 0.9 + Math.sin(t * 30) * 0.6 : 0.05 } }); at('duck', d.x, d.y + 1, d.z);
  if (o.lit && !dim) light(0, DUCK.x * U, (DUCK.z - 0.2) * U, '#5fb0ff', 14);
  item('keyboard').at(d.x, 0.98, 20.86, 0, 0, 0, 1);
  team.forEach(({ job, color }, i) => {
    if (!i) return; const c = o.crew(i); crowd('p' + job + color, () => employee(job, color), 8).put(c.x, 0, c.z, c.yaw, 1.12, { walk: c.walk, arms: c.arms }); if (i === 1) at('mate', c.x, 2.7, c.z);
    if (c.lamp && dim) mark('disc', (c.x + Math.sin(c.yaw) * 2.6) * U, (c.z + Math.cos(c.yaw) * 2.6) * U, 50, '#ffe9bf', 0.1, 0.04, 0, null, true);
  });
  if (o.zombie && o.crowd === null) { const z = o.zombie; crowd('informaticien', helpdesk, 1).put(z.x, 0, z.z, z.yaw, 1.22, { arms: 'zombie', walk: z.walk, tilt: Math.sin(t * 3) * 0.06 }); at('zombie', z.x, 2.75, z.z); }
  if (o.crowd !== null) { for (const [i, z] of CROWD.entries()) (i ? horde(z.type, 0, 0) : crowd('informaticien', helpdesk, 1)).put(z.x, 0, z.z + o.crowd, Math.atan2(30.2 - z.x, 36 - z.z), 1.15, { arms: 'zombie', walk: t * 7 + i, tilt: Math.sin(t * 3 + i) * 0.06 }); }
  if (o.exit) { // la sortie : la lumière du couloir, puis les deux battants qui claquent
    if (o.door < 1) { item('hallway').at(EXIT.x, 0, EXIT.z, 0, 0, 0, 1); light(1, EXIT.x * U, (EXIT.z - 1.2) * U, '#ffe2b0', 46 * (1 - o.door)); }
    for (const s of [-1, 1]) item('leaf').at(EXIT.x + s * (0.66 + 1.3 * (1 - o.door)), 0, EXIT.z - 0.12, 0, 0, 0, 1);
    if (o.locked) { item('locked').at(EXIT.x, 1.9, EXIT.z - 0.24, 0, Math.PI, 0, 1); light(0, EXIT.x * U, (EXIT.z - 1) * U, '#ff3b24', 26 + 12 * Math.sin(t * 9)); }
  }
  return heads;
}
