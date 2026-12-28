// Les objets de la caverne : rochers, stalactites, réveils, terriers, tas de feuilles et pot de miel. Le décor complet est dans cavern.js.
import * as T from 'three';
import { sheet } from './people.js';

const ROCK = new T.IcosahedronGeometry(1, 0), LUMP = new T.IcosahedronGeometry(1, 1), SPIKE = new T.ConeGeometry(1, 1, 6).toNonIndexed(); SPIKE.computeVertexNormals();
export const STONE = ['#7d6c8c', '#6b5b7a', '#8d7b98', '#5d4f6d'], MINERAL = ['#b98cff', '#6fe3ff', '#ffb95a'];
// Un rocher à facettes. big : un peu plus rond.
export const rock = (k, x, y, z, s, i = 0, big = false) => k.add(big ? LUMP : ROCK, STONE[i % 4], x, y, z, { scale: Array.isArray(s) ? s : [s, s * 0.8, s], rot: [i * 1.3, i * 2.1, i * 0.7] });
export const spike = (k, x, y, z, r, h, c, rot) => k.add(SPIKE, c, x, y + h / 2, z, { scale: [r, h, r], rot });
// Bouquet de cristaux lumineux.
export function crystal(k, x, y, z, s, i = 0) { for (const [u, v, h, a, b] of [[0, 0, 1.25, 0, 0.08], [0.24, 0.1, 0.8, 0.2, -0.42], [-0.22, 0.12, 0.7, 0.25, 0.45], [0.05, 0.26, 0.55, 0.55, 0]]) k.at(x + u * s, y, z + v * s, q => { q.add(SPIKE, MINERAL[i % 3], 0, h * s * 0.45, 0, { scale: [0.15 * s, h * s, 0.15 * s], glow: true }); }, [a, i, b]); }

// Un gros réveil à cloches, de face.
function alarm(k, on) {
  const c = on ? '#35b57c' : '#e8453a', ink = '#20262b'; for (const s of [-1, 1]) k.at(s * 0.34, 0.16, 0, q => q.tube(0.06, 0.07, 0.36, ink), [0, 0, s * 0.45]).at(s * 0.4, 1.5, 0, q => q.dome(0.27, '#f0c53a', 0, 0, 0, 1.6).ball(0.06, ink, 0, 0.28, 0), [0, 0, -s * 0.6]);
  k.tube(0.66, 0.66, 0.42, c, 0, 0.88, 0, { rot: [1.57, 0, 0] }).tube(0.56, 0.56, 0.05, '#fffdf2', 0, 0.88, 0.21, { rot: [1.57, 0, 0], glow: true }).box(0.05, 0.36, 0.05, ink, 0, 1.66, 0).ball(0.09, ink, 0, 1.84, 0).ring(0.2, 0.04, ink, 0, 1.95, 0);
  for (let i = 0; i < 12; i++) k.at(0, 0.88, 0.245, q => q.box(i % 3 ? 0.03 : 0.06, i % 3 ? 0.07 : 0.12, 0.02, ink, 0, 0.45, 0), [0, 0, i * Math.PI / 6]);
  k.at(0, 0.88, 0.26, q => q.box(0.07, 0.3, 0.02, ink, 0, 0.13, 0), [0, 0, 1]).at(0, 0.88, 0.27, q => q.box(0.05, 0.42, 0.02, '#d8302a', 0, 0.19, 0), [0, 0, -0.35]);
}
export const DEN = {
  alarm: k => alarm(k, false), alarmOn: k => alarm(k, true),
  stalactite: k => { k.add(SPIKE, STONE[2], 0, -0.6, 0, { scale: [0.5, 2.2, 0.5], rot: [Math.PI, 0, 0] }).add(SPIKE, STONE[1], 0.3, 0, 0.1, { scale: [0.26, 1.2, 0.26], rot: [Math.PI, 0, 0.1] }).add(SPIKE, STONE[0], -0.28, 0.1, -0.05, { scale: [0.24, 1, 0.24], rot: [Math.PI, 0, -0.1] }); rock(k, 0, 0.55, 0, [0.62, 0.3, 0.6], 1); },
  boulder: k => { rock(k, 0, 0.8, 0, [1.15, 1, 1.05], 2, true); },
  burrow: k => { k.tube(1.02, 1.1, 0.05, '#120c1c', 0, 0.03, 0, { scale: [1, 1, 0.8] }); for (let i = 0; i < 11; i++) { const a = i * 0.571; rock(k, Math.cos(a) * 1.12, 0.12, Math.sin(a) * 0.92, 0.26 + i % 3 * 0.07, i); } },
  nest: k => { for (let i = 0; i < 46; i++) { const a = i * 2.4, r = Math.sqrt(i / 46) * 1.75; k.at(Math.cos(a) * r, 0.24 * (1 - (r / 1.9) ** 2) + i % 4 * 0.02, Math.sin(a) * r * 0.9, p => sheet(p), [-1.35 + Math.sin(i * 1.7) * 0.35, i * 1.9, Math.cos(i * 2.3) * 0.3], 1.05); } k.tube(1.35, 1.75, 0.2, '#efeaf8', 0, 0.1, 0, { scale: [1, 1, 0.9] }); },
  honeypot: k => { k.ball(0.34, '#c9772a', 0, 0.3, 0, { scale: [1, 0.95, 1] }).tube(0.27, 0.27, 0.1, '#e8a13a', 0, 0.58, 0).tube(0.23, 0.23, 0.03, '#ffc52e', 0, 0.64, 0, { glow: true }).soft(0.4, 0.2, 0.04, '#fff4d6', 0, 0.3, 0.32, 0.02).ball(0.09, '#ffc52e', 0.16, 0.46, 0.27, { scale: [0.7, 1.7, 0.5], glow: true }).ball(0.07, '#ffc52e', -0.2, 0.5, 0.22, { scale: [0.7, 1.4, 0.5], glow: true }); for (const s of [-1, 0, 1]) k.box(0.06, 0.09, 0.02, '#8a4f1a', s * 0.1, 0.3, 0.345); },
  lamp: k => k.tube(0.06, 0.06, 0.34, '#20262b', 0, 0, 0, { rot: [1.57, 0, 0] }).tube(0.1, 0.07, 0.1, '#f2a93b', 0, 0, 0.2, { rot: [1.57, 0, 0] }).tube(0.085, 0.085, 0.02, '#fff8d0', 0, 0, 0.26, { rot: [1.57, 0, 0], glow: true }),
  leaflet: k => sheet(k),
};
