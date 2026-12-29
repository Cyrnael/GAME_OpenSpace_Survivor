// Où aller pendant les combats de la tour, vue de côté : d'abord quitter le danger, ensuite le badge, le bouton ou le levier.
import { ZOMBIES } from './shared.js';
import { THING as T } from './fight-kit.js';
import { TIP } from './tips.js';
import { SIDE, BASE, FOOT, DESK, STAGES, levelY } from './tour.js';
import { PUREE } from './fights-tour.js';

const OK = { ok: true }, span = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) * 1.6;
const closest = (list, at) => list.reduce((b, q) => !b || span(q, at) < span(b, at) ? q : b, null);
const aside = (at, x, r) => { const s = at.x < x ? -1 : 1, to = x + s * (r + 45); return { x: to < SIDE.l + 20 ? x + r + 45 : to > SIDE.r - 20 ? x - r - 45 : to, y: at.y, look: 'danger' }; };
export function officeGuide({ tip, list, zombies, at, tw }) {
  const all = kind => list.filter(q => q[1] === kind).map(q => ({ x: q[2], y: q[3], r: q[4], k: q[6], c: q[7] }));
  const mash = all(T.puree)[0]; if (mash && (mash.c || mash.k > 0)) { if (at.y + FOOT < BASE - PUREE.high) return mash.c ? OK : null; const d = closest(STAGES[tw?.[0] ?? 1].desks.filter(q => !q[1]).map(([x]) => ({ x, y: BASE - DESK - FOOT })), at); return { ...d, look: 'danger' }; }
  const cabin = all(T.cab).find(q => !q.c && q.k < 100 && Math.abs(q.x - at.x) < q.r + 12); if (cabin) return aside(at, cabin.x, cabin.r);
  const pile = all(T.pile).find(q => !q.c && Math.abs(q.x - at.x) < q.r + 12 && at.y + FOOT <= q.y + 5 && at.y + FOOT > q.y - 230); if (pile) return aside(at, pile.x, pile.r);
  const raid = tip === TIP.raid && all(T.lane)[0]; if (raid) return Math.abs(raid.y - at.y) > 85 ? OK : { x: at.x, y: raid.y > levelY(1) ? levelY(1) - FOOT : BASE - FOOT, look: 'danger' };
  const there = q => q && (Math.abs(q.x - at.x) < q.r - 8 && Math.abs(q.y - at.y) < 60 ? OK : { x: q.x, y: q.y, look: 'go' });
  const goal = there(all(T.pass).find(q => q.k > 0)) ?? there(closest(all(T.button), at)) ?? there(all(T.hook).find(q => q.c)); if (goal) return goal;
  if (tip === TIP.bills) { const b = zombies.find(e => ZOMBIES[e[3]].boss && ZOMBIES[e[3]].title); return b && Math.abs(b[2] - at.y) > 100 ? { x: b[1], y: b[2], look: 'hit' } : null; }
  return null;
}
