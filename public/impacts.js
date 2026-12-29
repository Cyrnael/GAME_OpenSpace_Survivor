// Ce qu'on voit quand un coup porte, dans la vue à la première personne : le zombie recule dans le sens du coup, chaque arme laisse sa trace,
// et un zombie battu tombe, vole ou grille avant de s'enfoncer dans le sol. Le serveur envoie les chocs (voir struck dans src/servers.js).
import { ZOMBIES, clamp } from '../src/shared.js';
import { BLOW, BLOWS, TOOLS } from '../src/servers.js';

const { tag, cut, heavy, shock, burn, slap, blast, ink, wrap } = BLOW;
//             ampleur du recul, durée, glissade du corps, saut du corps, attente avant de tomber
const LOOK = { [tag]: [0.3, 0.24, 34, 0.12, 0], [cut]: [0.4, 0.28, 46, 0.2, 0], [heavy]: [0.75, 0.42, 95, 0.7, 0], [shock]: [0.2, 0.34, 8, 0, 0.3], [burn]: [0.1, 0.2, 10, 0, 0.18], [slap]: [0.6, 0.32, 60, 0.35, 0], [blast]: [0.85, 0.5, 150, 1.9, 0], [ink]: [0.05, 0.3, 6, 0, 0.12], [wrap]: [0.08, 0.2, 14, 0, 0] };
//             éclats : forme, couleurs, nombre, vitesse
const BITS = { [tag]: ['chunk', ['#ffffff', '#ffffff', '#c8402f'], 4, 2.4], [cut]: ['chunk', ['#ffffff', '#cfe6ec'], 6, 3], [heavy]: ['puff', ['#ffe9a8', '#ffffff'], 7, 3.4], [shock]: ['puff', ['#8fe3ff', '#ffffff', '#4da3ff'], 6, 3.2], [burn]: ['puff', ['#ffb04a', '#ff6a2a', '#5a5048'], 2, 1.2], [slap]: ['puff', ['#ffffff', '#9fc4ff'], 5, 2.6], [blast]: ['chunk', ['#b98549', '#ffb04a', '#ffffff'], 9, 5], [ink]: ['puff', ['#171b2c', '#303a55'], 2, 1.4], [wrap]: ['puff', ['#dff6ff'], 2, 1] };
const LAST = 1.75, SINK = 1.05, BODIES = 26, SPECKS = 90; // durée d'un corps, moment où il s'enfonce ; plafonds
const back = v => v * v * (3 - 2 * v);

export function createImpacts(calm = () => false) {
  const live = new Map(), gone = new Map(); let bodies = [], specks = [], nums = [], seed = 0; const rnd = () => { seed = (seed * 16807 + 11) % 2147483647; return seed / 2147483647; };
  const s = { hit: -1e9, kill: -1e9, combo: 0 };
  s.reset = () => { live.clear(); gone.clear(); bodies = []; specks = []; nums = []; s.combo = 0; s.hit = s.kill = -1e9; };
  function burst(x, y, a, look, now, k) {
    const [shape, colors, n, v] = BITS[look];
    for (let i = 0; i < n * k && specks.length < SPECKS; i++) { const q = a + (rnd() - 0.5) * 2.2, w = v * (0.4 + rnd()); specks.push({ shape, color: colors[i % colors.length], x, y, h: 1 + rnd() * 0.5, vx: Math.cos(q) * w, vy: Math.sin(q) * w, vh: 1.4 + rnd() * 2.2, r: shape === 'puff' ? 0.05 + rnd() * 0.06 : 0.09, at: now, life: 0.35 + rnd() * 0.3, turn: rnd() * 6 }); }
  }
  // Chocs reçus avec une image du jeu.
  s.add = (blows, now, me) => {
    for (const [id, x, y, a, tool, who, dmg, dead, type, n] of blows) {
      const { look } = BLOWS[TOOLS[tool]], h = live.get(id) ?? { tags: 0, x, y, yaw: Math.atan2(-Math.cos(a), -Math.sin(a)), spark: -1e9 }, steady = look === burn || look === ink || look === wrap || TOOLS[tool] === 'gate';
      if (!steady || now - (h.at ?? -1e9) > 150) { h.at = now; h.a = a; h.look = look; h.amp = LOOK[look][0] * (ZOMBIES[type].heavy ? 0.55 : 1) * (calm() ? 0.5 : 1); h.side = rnd() < 0.5 ? -1 : 1; }
      if (look === tag) h.tags = Math.min(4, h.tags + 1);
      if (dead || now - h.spark > (steady ? 130 : 60)) { h.spark = now; burst(h.x, h.y, a, look, now, dead ? 1.6 : 1); }
      if (who === me) {
        s.hit = now; const old = nums.find(q => q.id === id && now - q.at < 550); if (old) Object.assign(old, { dmg: old.dmg + dmg, at: now, x: h.x, y: h.y, dead: old.dead || dead }); else { nums.push({ id, x: h.x, y: h.y, dmg, at: now, dead, side: rnd() - 0.5 }); if (nums.length > 24) nums.shift(); }
        if (dead) { s.combo = now - s.kill < 2200 ? s.combo + 1 : 1; s.kill = now; }
      }
      if (!dead) { live.set(id, h); continue; }
      live.delete(id); gone.set(id, now); if (ZOMBIES[type].boss) continue;
      bodies.push({ x: h.x, y: h.y, yaw: h.yaw, tags: h.tags, a, look, type, n, at: now, spin: rnd() - 0.5 }); if (bodies.length > BODIES) bodies.shift();
    }
  };
  s.dead = id => gone.has(id);
  // Pose d'un zombie encore debout ; on retient où il a été dessiné, pour que son corps tombe au même endroit.
  s.react = (id, now, x, y, yaw) => {
    const h = live.get(id); if (!h) return null; h.x = x; h.y = y; h.yaw = yaw; h.seen = now;
    const [, last] = LOOK[h.look], t = (now - h.at) / 1000, k = t >= last ? 0 : Math.min(1, t / 0.045) * (1 - t / last) ** 2, along = Math.cos(h.a) * Math.sin(yaw) + Math.sin(h.a) * Math.cos(yaw), across = Math.cos(h.a) * Math.cos(yaw) - Math.sin(h.a) * Math.sin(yaw);
    const shiver = h.look === shock && k ? Math.sin(now / 13) * 0.09 * k : 0;
    return { k, tags: h.tags, lie: along * h.amp * k, tilt: -across * h.amp * k + shiver, twist: h.look === slap || h.look === heavy ? h.side * 0.9 * k : h.side * 0.25 * k, dx: Math.cos(h.a) * h.amp * 0.3 * k + shiver, dy: Math.sin(h.a) * h.amp * 0.3 * k, tint: k > 0.02 ? tint(h.look, k, now) : null };
  };
  // Couleur du choc : un éclat blanc, puis la teinte de l'arme.
  const tint = (look, k, now) => look === burn ? [1 + k * 0.9, 1 - k * 0.35, 1 - k * 0.7] : look === ink ? [1 - k * 0.55, 1 - k * 0.55, 1 - k * 0.4] : look === shock ? now % 90 < 45 ? [1 + k, 1 + k * 1.6, 1 + k * 2.2] : [0.7, 0.85, 1] : look === wrap ? [1, 1 + k * 0.2, 1 + k * 0.3] : [1 + k * 1.3, 1 + k * 1.1, 1 + k];
  s.bodies = now => {
    if (gone.size) for (const [id, at] of gone) if (now - at > 1500) gone.delete(id);
    bodies = bodies.filter(b => now - b.at < LAST * 1000 && now >= b.at);
    return bodies.map(b => {
      const [, , slide, hop, wait] = LOOK[b.look], t = (now - b.at) / 1000, u = clamp((t - wait) / (hop > 1 ? 0.62 : 0.4), 0, 1), front = Math.cos(b.a) * Math.sin(b.yaw) + Math.sin(b.a) * Math.cos(b.yaw) <= 0, way = front ? -1 : 1;
      const goal = Math.atan2(way * Math.cos(b.a), way * Math.sin(b.a)), d = Math.atan2(Math.sin(goal - b.yaw), Math.cos(goal - b.yaw)), glide = slide * (1 - (1 - u) ** 2), sunk = Math.max(0, t - SINK), thud = u === 1 ? Math.max(0, 0.12 - (t - wait - 0.4)) * 0.8 : 0;
      const jolt = b.look === shock && t < wait ? Math.sin(now / 11) * 0.12 : 0, char = b.look === burn ? clamp(1 - t * 1.6, 0.22, 1) : b.look === shock ? clamp(1.2 - t, 0.45, 1) : b.look === ink ? 0.4 : 1, flash = Math.max(0, 1 - t / 0.12);
      return { ...b, x: b.x + Math.cos(b.a) * glide, y: b.y + Math.sin(b.a) * glide, h: 0.28 * u + Math.sin(u * Math.PI) * hop + thud - sunk * sunk * 2.4, yaw: b.yaw + d * back(Math.min(1, u * 1.6)), lie: way * 1.5 * (hop > 1 ? u * 1 + 0 : u * u), roll: hop > 1 ? way * Math.PI * 2 * back(u) : 0, tilt: jolt + b.spin * 0.5 * u, tint: b.look === burn && t < 0.35 ? [1.9, 0.75, 0.3] : b.look === shock && t < wait ? tint(shock, 1, now) : [char + flash, char + flash, char + flash], t };
    });
  };
  s.specks = now => { specks = specks.filter(p => now - p.at < p.life * 1000 && now >= p.at); return specks.map(p => { const t = (now - p.at) / 1000, f = t / p.life; return { ...p, x: p.x + p.vx * t * 40, y: p.y + p.vy * t * 40, h: Math.max(0.03, p.h + p.vh * t - 5.5 * t * t), r: p.r * (p.shape === 'puff' ? 1 - f : 1), spin: p.turn + t * 14 }; }); };
  s.nums = now => { nums = nums.filter(q => now - q.at < 800 && now >= q.at); return nums; };
  s.prune = ids => { if (live.size > 60) for (const id of live.keys()) if (!ids.has(id)) live.delete(id); };
  return s;
}
