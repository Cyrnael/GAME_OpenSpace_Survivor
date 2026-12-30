// Le tableau de bord de la tournée, dessiné par-dessus l'image dans les deux affichages : vitesse, turbo, volant à prendre, choix de la route, améliorations.
import { WHEEL, LANDS, KITS, OBJ, LANES } from '../src/drive.js';
import { BED, TRUCK } from '../src/maps.js';

const FONT = '"Segoe UI",system-ui,sans-serif', mid = BED.x + BED.w / 2, INK = '#161b2c';
const box = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const write = (g, t, x, y, size, c, align = 'center', edge = 4) => { g.font = `800 ${Math.round(size)}px ${FONT}`; g.textAlign = align; if (edge) { g.lineWidth = edge; g.strokeStyle = INK; g.strokeText(t, x, y); } g.fillStyle = c; g.fillText(t, x, y); };
const chevron = (g, x, y, way, s, c) => { g.save(); g.translate(x, y); g.scale(way * s, s); g.strokeStyle = c; g.lineWidth = 6; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-6, -11); g.lineTo(6, 0); g.lineTo(-6, 11); g.stroke(); g.restore(); };
const fit = (g, t, size, max, w = 800) => { g.font = `${w} ${size}px ${FONT}`; const l = g.measureText(t).width; return l > max ? size * max / l : size; };
export const LEVEL = ['', '', ' II'];

// to(x, y, hauteur) : place à l'écran ; low : hauteur de la route sous le plateau, dans la même unité ; q : taille ; name : nom d'un joueur.
export function cockpit(g, { rd, me, mine, name, W, H, now, q, to, solo, boss }) {
  const drive = rd?.[6]; if (!drive) return; const [driver, x, , gauge, flags, , , ups, ask] = drive, things = rd[7], fork = rd[8], blink = 0.5 + 0.5 * Math.sin(now / 160); g.save(); g.lineJoin = 'round';
  for (const o of things) if (o[1] === OBJ.crate && o[3] > -2600 && o[3] < 700) { const [u, v] = to(mid + o[2] - x, o[3], 1.7), far = Math.max(0.5, Math.min(1, 1 + o[3] / 4200)); write(g, KITS[o[4]][0], u, v, 21 * q * far, '#ffe14d'); }
  if (fork) signs(g, fork, x, W, H, q, blink);
  const y = H - 74 * q;
  if (driver === me) {
    const w = 400 * q, l = W / 2 - w / 2, kmh = Math.round(rd[1] * 0.9), on = flags & 1;
    box(g, l - 12 * q, y - 14 * q, w + 24 * q, 76 * q, 16 * q, '#161b2ce0'); write(g, String(kmh), l + 58 * q, y + 24 * q, 36 * q, on ? '#6fe3ff' : '#fff', 'right', 0); write(g, 'km/h', l + 64 * q, y + 24 * q, 13 * q, '#b9c4d6', 'left', 0);
    const bx = l + 118 * q, bw = w - 124 * q; write(g, flags & 4 ? 'Ça glisse !' : flags & 2 ? 'Dérapage !' : flags & 8 ? 'La glissière !' : on ? 'TURBO !' : 'Turbo', bx, y + 4 * q, 14 * q, flags & 12 ? '#ff9a8a' : flags & 2 ? '#ffcf3a' : '#dfe8f5', 'left', 0);
    box(g, bx, y + 11 * q, bw, 15 * q, 7 * q, '#ffffff22'); if (gauge > 2) box(g, bx, y + 11 * q, Math.max(14 * q, bw * gauge / 100), 15 * q, 7 * q, on ? '#6fe3ff' : gauge > 8 ? '#3f9cff' : '#8a93a5');
    write(g, solo ? 'Flèches : conduire · Espace : turbo · E : lâcher le volant' : 'Flèches : conduire · Espace : turbo · E : laisser la place', W / 2, y + 49 * q, fit(g, 'Flèches : conduire · Espace : turbo · E : lâcher le volant', 14 * q, w), '#b9c4d6', 'center', 0);
    if (ask) { const t = `${name(ask)} veut conduire : appuie sur E pour laisser la place`, s = fit(g, t, 18 * q, W - 60), m = g.measureText(t).width; box(g, W / 2 - m / 2 - 18, y - 60 * q, m + 36, 34 * q, 12 * q, '#ffcf3ae6'); write(g, t, W / 2, y - 37 * q, s, INK, 'center', 0); }
    if (rd[4]?.[0] === 1) guideTo(g, LANES[rd[4][2]] - x, 125, W, H, q, blink);
  } else if (mine) {
    const near = Math.hypot(mine.x - WHEEL.x, mine.y - WHEEL.y) < WHEEL.r, [u, v] = to(WHEEL.x, WHEEL.y, 0.3);
    if (!driver) { g.strokeStyle = `rgba(255,207,58,${0.5 + 0.5 * blink})`; g.lineWidth = 5 * q; g.beginPath(); g.ellipse(u, v, 44 * q, 30 * q, 0, 0, 7); g.stroke(); write(g, near ? 'E : prendre le volant' : 'Personne ne conduit !', u, v - 44 * q, 19 * q, '#ffcf3a'); }
    else if (near) write(g, ask === me ? 'Demande envoyée…' : `E : demander le volant à ${name(driver)}`, u, v + 52 * q, 15 * q, '#ffcf3a');
  }
  const got = ups.map((n, i) => [n, i]).filter(o => o[0]); // améliorations du camion, en bas à droite
  g.font = `700 ${13 * q}px ${FONT}`; got.forEach(([n, i], j) => { const t = KITS[i][0] + LEVEL[n], w = g.measureText(t).width + 18 * q, v = H - 22 * q - j * 27 * q, l = W - 14 - w; g.font = `700 ${13 * q}px ${FONT}`; box(g, l, v - 16 * q, w, 23 * q, 8 * q, '#161b2cc9'); g.fillStyle = n > 1 ? '#ffe14d' : '#dfe8f5'; g.textAlign = 'left'; g.fillText(t, l + 9 * q, v); });
  g.restore();
}
// De quel côté braquer pour atteindre une voie.
function guideTo(g, gap, free, W, H, q, blink) { if (Math.abs(gap) < free * 0.8) return write(g, 'Tout droit !', W / 2, H - 108 * q, 24 * q, '#6ff0a0'); const way = Math.sign(gap); for (let i = 0; i < 3; i++) chevron(g, W / 2 + way * (60 + i * 26) * q, H - 116 * q, way, 1.5 * q, i / 3 < blink ? '#6ff0a0' : '#6ff0a066'); }
function signs(g, [y, a, b], x, W, H, q, blink) {
  const w = Math.min(330 * q, W * 0.36), h = 96 * q, top = Math.max(118 * q, H * 0.16), left = Math.max(0, (TRUCK.y - y) / 6500); write(g, 'Quelle route ?', W / 2, top + 22 * q, 21 * q, '#fff');
  box(g, W / 2 - 60 * q, top + 34 * q, 120 * q, 8 * q, 4 * q, '#161b2cc0'); box(g, W / 2 - 60 * q, top + 34 * q, 120 * q * Math.min(1, left), 8 * q, 4 * q, '#ffcf3a');
  for (const [s, n] of [[-1, a], [1, b]]) {
    const land = LANDS[n], on = s < 0 === x < 0, l = s < 0 ? W / 2 - 84 * q - w : W / 2 + 84 * q; g.globalAlpha = on ? 1 : 0.62; box(g, l - 4, top - 4, w + 8, h + 8, 16 * q, on ? '#6ff0a0' : '#ffffffaa'); box(g, l, top, w, h, 13 * q, '#1f4f8f');
    chevron(g, s < 0 ? l + 24 * q : l + w - 24 * q, top + h / 2, s, (1.2 + (on ? 0.3 * blink : 0)) * q, on ? '#6ff0a0' : '#fff'); const c = l + w / 2 + s * -10 * q, room = w - 84 * q;
    write(g, land.name, c, top + 31 * q, fit(g, land.name, 21 * q, room), '#fff', 'center', 0); g.font = `600 ${fit(g, land.hint, 14 * q, room, 600)}px ${FONT}`; g.fillStyle = '#d3e3f7'; g.textAlign = 'center'; g.fillText(land.hint, c, top + 54 * q);
    write(g, ['', 'Tranquille', 'Risqué', 'Dangereux'][land.risk], c, top + 79 * q, 14 * q, ['', '#6ff0a0', '#ffcf3a', '#ff9a8a'][land.risk], 'center', 0); g.globalAlpha = 1;
  }
}
