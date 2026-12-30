// Où aller pour suivre la consigne, d'après ce que l'hôte envoie. Sert à la flèche au pied du joueur, et aux joueurs simulés.
// Renvoie null (rien à faire), { ok: true } (bien placé), ou { x, y, look } avec look : danger, go, team ou hit, comme dans tips.js.
import { ZOMBIES, BONE, PLAYER, clamp } from './shared.js';
import { THING as T, DUTY, turnTo, free, errand } from './fight-kit.js';
import { TIP } from './tips.js';
import { DISC } from './maps.js';
import { PILLARS, CLAWS } from './fights-caverne.js';
import { POWERS, inSlice } from './fights-arene.js';
import { safeArea, inFire } from './events.js';
import { sheltered } from './yeti.js';
import { roadGuide } from './road.js';
import { officeGuide } from './guide-tour.js';
import { tripGuide } from './fights-livraison.js';

const TAU = Math.PI * 2, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), OK = { ok: true };
const side = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)); // écart signé
const polar = (a, d, c = DISC) => ({ x: c.x + Math.cos(a) * d, y: c.y + Math.sin(a) * d });
const nearest = (list, at) => { let best = null, d = Infinity; for (const q of list) { const v = dist(q, at); if (v < d) { d = v; best = q; } } return best; };
const go = (q, look) => q && { x: q.x, y: q.y, look };
const away = (at, q, d, look = 'danger') => { const a = Math.atan2(at.y - q.y, at.x - q.x); return { x: at.x + Math.cos(a) * d, y: at.y + Math.sin(a) * d, look }; };
const view = q => ({ id: q[0], x: q[2], y: q[3], r: q[4], a: q[5], k: q[6], c: q[7] });

// ft : combat ; zones : cercles rouges ; zombies et boss : états envoyés ; team : joueurs debout { id, x, y } ; obstacles : meubles de la carte.
export function guide({ ft, zones = [], zombies = [], team, me, at, obstacles, rd, tw }) {
  if (at && rd && rd[6][0] === me) return null; // au volant : ses repères sont sur la route
  if (at && rd) { const q = roadGuide(rd, at); if (q) return q; }
  if (!ft || !at) return null; if (ft[0] === TIP.checked) return OK; const [tip] = ft, list = ft[7] || [], all = kind => list.filter(q => q[1] === kind).map(view), mates = team.filter(p => p.id !== me), duty = ft[8] || [0, []], mine = duty[1].some(q => q[0] === me);
  const hit = zones.find(q => Math.hypot(at.x - q[1], at.y - q[2]) < q[3] + PLAYER.r);
  if (tw) { const q = hit ? null : officeGuide({ tip, list, zombies, at, tw }); if (q || !hit) return q; }
  return dodge() ?? (hit ? away(at, { x: hit[1], y: hit[2] }, hit[3]) : null) ?? task();

  // Les dangers dessinés au sol, d'abord.
  function dodge() {
    const d = dist(at, DISC), a = Math.atan2(at.y - DISC.y, at.x - DISC.x), red = all(T.slice), lost = red.find(q => { const wide = q.c / 100 + (q.c > 150 ? 0 : Math.min(0.12, 14 / Math.max(d, 60))); return turnTo(a, q.a) < wide || q.c > 150 && inSlice(q, at); });
    if (lost && lost.c > 150) { // une moitié : tout droit vers l'autre, ou par un portail s'il est plus près
      const deep = (at.x - DISC.x) * Math.cos(lost.a) + (at.y - DISC.y) * Math.sin(lost.a), door = nearest(all(T.portal).filter(q => q.c === 0 && q.k >= 60), at);
      return door && dist(door, at) < deep ? go(door, 'go') : { x: at.x - Math.cos(lost.a) * (deep + 70), y: at.y - Math.sin(lost.a) * (deep + 70), look: 'danger' };
    }
    if (lost) { const s = side(a, lost.a) < 0 ? -1 : 1, half = lost.c / 100, r = Math.max(d, 130); return { ...polar(lost.a + s * (half + Math.min(half, 62 / r)), r), look: 'danger' }; }
    if (red.length) return OK;
    const h = all(T.hands)[0];
    if (h?.k > 0) {
      const dir = h.c ? 1 : -1; let risk = false;
      for (const [turn, len] of [[0, h.r], [Math.PI, POWERS.hands.hour]]) { const ahead = ((a - h.a - turn) * dir % TAU + TAU) % TAU; if (d < len + 40 && (ahead < 0.85 || ahead > TAU - 0.1)) risk = true; }
      return risk ? { ...polar(a + dir * Math.min(0.9, 190 / Math.max(120, Math.min(d, 280))), clamp(d, 110, 280)), look: 'danger' } : OK;
    }
    const rift = all(T.rift).find(q => dist(q, at) < q.r + 12); if (rift) return away(at, rift, rift.r);
    for (const q of all(T.lane)) { const u = at.x - q.x, v = at.y - q.y, on = u * Math.cos(q.a) + v * Math.sin(q.a), off = -u * Math.sin(q.a) + v * Math.cos(q.a), w = q.k + 30; if (on > -30 && on < q.r && Math.abs(off) < w) { const s = off < 0 ? -1 : 1; return { x: at.x - Math.sin(q.a) * s * (w + 40), y: at.y + Math.cos(q.a) * s * (w + 40), look: 'danger' }; } }
    for (const q of all(T.claw)) { const half = CLAWS.swipe.half + 0.12, b = Math.atan2(at.y - q.y, at.x - q.x), f = dist(at, q); if (f < q.r + 24 && turnTo(b, q.a) < half) { const s = side(b, q.a) < 0 ? -1 : 1; return { ...polar(q.a + s * (half + 0.5), Math.max(90, f), q), look: 'danger' }; } }
    for (const q of all(T.beam)) { const b = Math.atan2(at.y - q.y, at.x - q.x), half = q.k / 100 + 0.12, f = dist(at, q); if (f < q.r && turnTo(b, q.a) < half) { const s = side(b, q.a) < 0 ? -1 : 1; return { ...polar(q.a + s * (half + 0.4), Math.max(120, f), q), look: 'danger' }; } }
    for (const q of all(T.pull)) if (dist(at, q) < q.r) return away(at, q, 200);
    return null;
  }
  function task() {
    if (rd && tip >= TIP.trap) { const q = tripGuide(tip, all, at, mates); if (q !== undefined) return q; }
    if (tip === TIP.stop || tip === TIP.stopped) { const q = nearest(all(T.tile), at); return !q ? null : dist(q, at) < q.r - 14 ? OK : tip === TIP.stop ? go(q, 'go') : null; }
    const posts = all(T.tower); if (posts.length) return clockIn(posts);
    const bombs = all(T.bomb); if (bombs.length) return files(bombs);
    if (ft[5]) { const [, boxes, who] = ft[5], t = who.find(q => q[0] === me)?.[1]; return t === undefined ? null : t < 0 ? OK : go({ x: boxes[t][0], y: boxes[t][1] }, 'go'); }
    if (tip === TIP.rewind || tip === TIP.bones || tip === TIP.chew) return go(nearest(zombies.filter(e => e[3] === BONE && e[4] > 0).map(e => ({ x: e[1], y: e[2] })), at), 'hit');
    if (ft[2]) { const q = { x: ft[2][0], y: ft[2][1] }; return dist(q, at) < ft[2][2] - 24 ? OK : go(q, 'go'); }
    if (ft[3]) { const [x, y, r, k] = ft[3]; return inFire(safeArea(x, y, r, Math.min(1, k + 0.03)), at.x, at.y) ? { x, y, look: 'go' } : null; }
    const cover = all(T.cover); if (cover.length) { const spots = cover.map(q => polar(q.a, 95, q)), q = nearest(spots, at), back = PILLARS.length && cover.some(p => Math.abs((at.x - p.x) * Math.sin(p.a) - (at.y - p.y) * Math.cos(p.a)) < p.r * 0.7 && (at.x - p.x) * Math.cos(p.a) + (at.y - p.y) * Math.sin(p.a) > p.r * 0.5 && dist(p, at) < 260); return back ? OK : go(q, 'go'); }
    const stack = all(T.stack)[0]; if (stack) { const d = dist(stack, at); return stack.c ? d < stack.r + 20 ? away(at, stack, stack.r) : OK : d < stack.r - 18 ? OK : go(stack, 'team'); }
    if (tip === TIP.honey) { const q = duty[1][0] && team.find(p => p.id === duty[1][0][0]); if (!q) return null; if (mine) { const m = nearest(mates, at); return m && dist(m, at) < 330 ? away(at, m, 220) : null; } return dist(q, at) < 200 ? away(at, q, 200) : null; }
    const bells = all(T.clock); if (bells.length) { const q = nearest(bells.filter(o => !o.c), at); return !q ? null : dist(q, at) < q.r - 10 ? OK : go(q, 'go'); }
    const codes = all(T.panel).filter(q => !q.c); if (codes.length) { const q = nearest(codes, at); return dist(q, at) < q.r - 10 ? OK : go(q, 'go'); }
    const gust = all(T.gust)[0] ?? all(T.glare)[0], wind = ft[6]?.[1]; if (gust || wind?.length) return shade(gust ? p => Math.atan2(p.y - gust.y, p.x - gust.x) : () => wind[0]);
    if (duty[0] === DUTY.label && mine) { const b = zombies.find(e => ZOMBIES[e[3]].boss && ZOMBIES[e[3]].title); return b && go({ x: b[1], y: b[2] }, 'go'); }
    const q = errand(list, ft[8], me, at); return q && (dist(q, at) < 40 ? OK : go(q, 'go'));
  }
  // Une pointeuse par joueur : chacun va à la plus proche de celles qui restent, en commençant par celui qui en est le plus près.
  function clockIn(posts) {
    if (posts.some(q => dist(q, at) < q.r - 12)) return OK;
    const open = posts.filter(q => !team.some(p => dist(p, q) < q.r)), idle = team.filter(p => !posts.some(q => dist(p, q) < q.r));
    while (open.length && idle.length) { let best = null; for (const q of open) for (const p of idle) { const d = dist(p, q); if (!best || d < best.d) best = { d, p, q }; } if (best.p.id === me) return go(best.q, 'team'); open.splice(open.indexOf(best.q), 1); idle.splice(idle.indexOf(best.p), 1); }
    return OK;
  }
  // Mon dossier va au bord, loin des autres et des failles déjà ouvertes ; celui d'un collègue, je m'en écarte.
  function files(bombs) {
    const rifts = all(T.rift), other = nearest(bombs.filter(q => dist(q, at) > 1 || !mine), at);
    if (!mine) { const q = nearest(bombs, at); return dist(q, at) < q.r + 26 ? away(at, q, 180) : OK; }
    const alone = !mates.some(p => dist(p, at) < POWERS.bomb.r + 14), edge = dist(at, DISC) > DISC.r - 190; if (alone && edge && !rifts.some(q => dist(q, at) < q.r + 40)) return OK;
    let best = null, low = Infinity;
    for (let i = 0; i < 24; i++) { const q = polar(i * TAU / 24, DISC.r - 80); let cost = dist(q, at); for (const p of mates) cost += Math.max(0, 260 - dist(p, q)) * 3; for (const o of rifts) cost += Math.max(0, 190 - dist(o, q)) * 4; if (other && other.x !== at.x && dist(other, q) < 200) cost += 200; if (cost < low) { low = cost; best = q; } }
    return go(best, 'danger');
  }
  // À l'abri du vent : le point libre le plus proche avec un meuble du bon côté.
  function shade(from) {
    if (sheltered(obstacles, at, from(at))) return OK; const g = { obstacles };
    for (let d = 50; d < 620; d += 45) for (let i = 0; i < 20; i++) { const q = polar(i * TAU / 20, d, at); if (free(g, q.x, q.y, PLAYER.r + 2) && sheltered(obstacles, q, from(q))) return go(q, 'go'); }
    return null;
  }
}
