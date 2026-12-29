// Le Radar flasheur, boss rare de la tournée de livraison. Il roule à côté du camion et ne monte jamais dessus.
import { alone, thing, THING, knock, shoot, aim, say } from './fight-kit.js';
import { sheltered } from './yeti.js';
import { moveOut } from './road.js';
import { BED, TRUCK } from './maps.js';
import { TIP } from './tips.js';

export const SPEEDCAM = { aside: 60, ride: 190, run: 300, turn: n => alone(n, 11, 8), flash: n => alone(n, 2.2, 1.9), hurt: 0.12, blind: 2.6, warn: 1.3, live: 1.5, ease: 0.3, fine: 0.1 };
const mid = BED.x + BED.w / 2, bottom = TRUCK.y + TRUCK.h;
export const hiddenFrom = (g, z, p) => sheltered(g.obstacles, p, aim(z, p));
const radar = {
  open(f, g, b) { b.out = true; f.side = b.x < mid ? -1 : 1; f.ride = 0; f.turn = 0; f.flash = 0; f.check = 0; f.moved = new Map(); },
  attacks: {
    flash(g) { g.fight.flash = SPEEDCAM.flash(g.team); },
    check(g) { g.fight.check = SPEEDCAM.warn + SPEEDCAM.live; g.fight.moved = new Map(); },
  },
  acts(g, f, z, dt) {
    const wide = TRUCK.w / 2 + SPEEDCAM.aside, still = f.flash > 0 || f.check > 0;
    if (!still && (f.turn += dt) > SPEEDCAM.turn(g.team)) { f.turn = 0; f.side *= -1; }
    if (!still) f.ride += dt; let x = mid + f.side * wide, y = 800 + Math.sin(f.ride * 0.8) * SPEEDCAM.ride;
    if ((z.x - mid) * f.side < wide - 60) { y = bottom + 130; if (z.y < bottom + 90) x = z.x; } // il passe derrière le camion
    const d = Math.hypot(x - z.x, y - z.y), m = Math.min(d, SPEEDCAM.run * dt); if (d > 1) moveOut(z, (x - z.x) / d * m, (y - z.y) / d * m, 42);
    if (still) { z.next = Math.max(z.next - dt, 0.6); return true; } return undefined;
  },
  step(g, f, b, alive, dt) {
    if (f.flash > 0 && (f.flash -= dt) <= 0) {
      say(g, 'yl', b); for (const p of alive) if (p.alive && p.safe <= g.time && !hiddenFrom(g, b, p)) { knock(g, p, SPEEDCAM.hurt); p.blind = g.time + SPEEDCAM.blind; }
    }
    if (f.check > 0) {
      f.check -= dt; if (f.check > SPEEDCAM.live) return;
      for (const p of alive) {
        if (!p.alive || p.held > g.time || !(p.mx || p.my)) continue; const t = (f.moved.get(p.id) ?? 0) + dt; f.moved.set(p.id, t);
        if (t >= SPEEDCAM.ease && t - dt < SPEEDCAM.ease) { knock(g, p, SPEEDCAM.fine); say(g, 'yv', p); const a = aim(b, p); for (const u of [-0.16, 0, 0.16]) shoot(g, b, a + u, 300, 7); }
      }
    }
  },
  tip: f => f.flash > 0 ? TIP.flash : f.check > SPEEDCAM.live ? TIP.checking : f.check > 0 ? TIP.checked : TIP.radar,
  left: f => f.flash > 0 ? f.flash : 0,
  mood: f => f.flash > 0 ? 25 : f.check > 0 ? 26 : 0,
  things: (g, f, z) => f.flash > 0 ? [thing(g, THING.glare, z, { id: 0, r: 900, k: 1 - f.flash / SPEEDCAM.flash(g.team) })] : [],
  close(g) { for (const p of g.players.values()) p.blind = 0; },
};
export const ROUTIERS = { 26: radar };
