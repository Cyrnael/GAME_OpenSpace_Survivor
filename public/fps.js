// Vue à la première personne : souris et clavier d'un côté, viseur, radar et repères à l'écran de l'autre.
import { ZOMBIES, DUCK, FIRST_BOSS, clamp } from '../src/shared.js';
import { BOSSES } from '../src/bosses.js';
import { TIP } from '../src/tips.js';
import { sees } from '../src/servers.js';
import { THING, DUTY, errand, free } from '../src/fight-kit.js';
import { TOWER } from '../src/fights-serveurs.js';
import { nextSign } from './duels-serveurs2d.js';
import { aids } from './signs2d.js';

const PITCH = 0.7, ABOUT = 0.2, TURN = 2.4, KEYS = { ArrowLeft: -1, ArrowRight: 1 }, TRIGGER = ['Enter'];

// send(message) ; ready() : la partie se joue, sans menu ouvert ; flat() : affichage 2D, on vise avec le pointeur ; onFree() : Échap a libéré la souris.
export function createAim({ canvas, send, ready, flat, onFree }) {
  const held = new Set(), s = { yaw: 0, pitch: 0, fire: false, bob: 0, kick: 0, about: 0, flinch: 0, tilt: 0, leap: 0, onLeap: null, speed: clamp(+(localStorage.getItem('souris') ?? 50) || 50, 5, 100), freed: -1e9 };
  let mouse = false, own = false, x = 0, y = 0, last = '', sentAt = 0, was = false, grace = 0; // grace : la souris reprise juste avant la fin d'une pause
  const locked = () => document.pointerLockElement === canvas;
  s.locked = locked;
  // Juste après Échap, le navigateur refuse un instant : second essai un peu plus tard. Sinon le bandeau reste, et un clic suffit.
  s.lock = (again = true) => {
    if (flat() || locked()) return; grace = performance.now() + 700;
    const failed = () => { if (again) setTimeout(() => { if (ready()) s.lock(false); }, 1400); };
    try { canvas.requestPointerLock()?.catch?.(failed); } catch { failed(); }
  };
  s.release = () => { own = true; document.exitPointerLock(); };
  s.setSpeed = v => { s.speed = v; localStorage.setItem('souris', v); };
  document.addEventListener('pointerlockchange', () => { if (locked()) return; mouse = false; if (own) { own = false; return; } if (ready()) { s.freed = performance.now(); onFree(); } });
  addEventListener('mousemove', e => {
    x = e.clientX; y = e.clientY; if (!locked()) return;
    const k = s.speed / 50 * 0.0024; // un saut énorme vient du navigateur, pas de la main
    if (Math.abs(e.movementX) > 400 || Math.abs(e.movementY) > 400) return;
    s.yaw += e.movementX * k; s.pitch = clamp(s.pitch - e.movementY * k, -PITCH, PITCH);
  });
  // Demi-tour rapide : touche à gauche du Z.
  const turnAbout = () => { if (!flat() && !s.about) s.about = Math.PI; };
  addEventListener('mousedown', e => { if (!ready() || e.button || e.target.closest?.('#sound,button,input,select,dialog')) return; if (!flat() && !locked()) return s.lock(); mouse = true; });
  addEventListener('mouseup', e => { if (!e.button) mouse = false; });
  addEventListener('contextmenu', e => { if (ready()) e.preventDefault(); held.clear(); });
  addEventListener('keydown', e => { if (!ready() || e.target.closest?.('button,input,select')) return; if (e.code === 'KeyQ' && !e.repeat) return turnAbout(); if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) { s.leap = (s.leap + 1) % 1e6; s.onLeap?.(); } return; } if (TRIGGER.includes(e.code) || !flat() && KEYS[e.code]) { held.add(e.code); e.preventDefault(); } });
  addEventListener('keyup', e => held.delete(e.code));
  const drop = () => { held.clear(); mouse = false; }; addEventListener('blur', drop); document.addEventListener('visibilitychange', drop);

  // Une fois par image. walk : touches de déplacement ; centre : place du joueur à l'écran, en 2D. Renvoie la direction de marche dans la salle.
  s.tick = (now, dt, walk, centre) => {
    const on = ready();
    if (!on) { mouse = false; held.clear(); if (locked() && now > grace) s.release(); } else if (flat() && locked()) s.release(); else if (!was) s.lock();
    was = on;
    if (on && flat() && centre) s.yaw = Math.atan2(y - centre.y, x - centre.x);
    if (on) for (const k of held) s.yaw += (KEYS[k] ?? 0) * TURN * dt;
    if (s.about && on) { const d = Math.min(s.about, Math.PI * dt / ABOUT); s.yaw += d; s.about = s.about - d < 1e-6 ? 0 : s.about - d; } s.flinch = Math.max(0, s.flinch - dt * 4.5);
    s.fire = on && (mouse || TRIGGER.some(k => held.has(k)));
    const c = Math.cos(s.yaw), n = Math.sin(s.yaw), dir = flat() ? walk : { x: -c * walk.y - n * walk.x, y: -n * walk.y + c * walk.x };
    s.bob += walk.x || walk.y ? dt * 9.5 : 0; s.kick = Math.max(0, s.kick - dt * 7);
    const m = { t: 'move', x: Math.round(dir.x * 1e3) / 1e3, y: Math.round(dir.y * 1e3) / 1e3, a: Math.round(Math.atan2(n, c) * 1e3) / 1e3, f: s.fire ? 1 : 0, j: s.leap }, key = JSON.stringify(m);
    if (key !== last && now - sentAt > 30 || now - sentAt > 400) { last = key; sentAt = now; send(m); }
    return dir;
  };
  s.reset = yaw => { s.yaw = yaw; s.pitch = s.about = s.flinch = 0; last = ''; };
  return s;
}

const font = (g, size, w = 700) => { g.font = `${w} ${Math.round(size)}px "Segoe UI",system-ui,sans-serif`; };
// o : g, W, H, b (état), heads, team, spot(x, y, h) → [x, y, pixels par unité, distance] ou null, eye, yaw, me, obstacles, fx, now, aim, sv, mine, gems
export function drawFps(o) {
  const { g, W, H, heads, team, spot, eye, yaw, me, obstacles, now, aim, sv, fx, b } = o, dark = sv?.[0] === 2, q = clamp(H / 900, 0.75, 1.4);
  const text = (t, x, y, size, color, w) => { font(g, size, w); g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#0b0f1a'; g.fillStyle = color; g.strokeText(t, x, y); g.fillText(t, x, y); };
  const bar = (x, y, w, h, f, color) => { g.fillStyle = '#0b0f1ad9'; g.fillRect(x - w / 2 - 2, y - 2, w + 4, h + 4); g.fillStyle = color; g.fillRect(x - w / 2, y, w * f, h); };
  for (const h of heads) {
    if (h.hp >= 100 || h.type === DUCK || h.state === 22) continue; const p = spot(h.x, h.y, 2.2 * h.size); if (!p || p[3] > 18 || dark && p[3] > 7 || !sees(eye, h, obstacles)) continue;
    bar(p[0], p[1], clamp(p[2] * 0.8 * h.size, 14, 130), clamp(p[2] * 0.06, 3, 7), h.hp / 100, '#ff6b57');
  }
  for (const { p, x, y, r, h } of team) {
    if (p[0] === me || p[0] === o.hide) continue; const up = p[4], s = spot(x, y, up ? 2.6 + (h ?? 0) : 1.2); if (!s) continue;
    const near = clamp(1.25 - s[3] / 40, 0.75, 1.15) * q; g.globalAlpha = sees(eye, { x, y }, obstacles) ? 1 : 0.6;
    text(r?.name ?? '', s[0], s[1], 17 * near, '#fff');
    if (up) bar(s[0], s[1] + 7 * near, 60 * near, 5 * near, p[3] / 100, p[3] > 35 ? '#5fe08f' : '#ff6b57');
    else if (p[10] !== -1) text(p[8] ? `On le relève… ${p[8]} %` : `À terre, ${p[10]} s`, s[0], s[1] + 22 * near, 16 * near, p[8] ? '#5fe08f' : '#ff8f80', 800);
    g.globalAlpha = 1;
  }
  let bzzt = false;
  for (const { f, life } of fx) {
    const show = (t, size, color, h) => { const p = spot(f[1], f[2], h); if (p && p[3] < 20 && sees(eye, { x: f[1], y: f[2] }, obstacles)) { g.globalAlpha = Math.min(1, life / 0.2); text(t, p[0], p[1], clamp(size * 12 / Math.max(4, p[3]), 11, size * 1.3), color, 800); g.globalAlpha = 1; } };
    if (f[0] === 'h') { if (mineAt(o, f)) { g.globalAlpha = Math.min(1, life / 0.2); text('+' + f[3], W / 2, H * 0.62 + (life - 0.9) * 40, 30, '#6ff0a0', 800); g.globalAlpha = 1; } else show('+' + f[3], 24, '#6ff0a0', 2.6); }
    const cry = f[0] !== 'h' && o.shout(f); if (cry) { const [t, size, c, up] = cry, p = spot(f[1], f[2], up), on = p && p[0] > 60 && p[0] < W - 60 && sees(eye, { x: f[1], y: f[2] }, obstacles); g.globalAlpha = Math.min(1, life / 0.25); if (on) text(t, p[0], clamp(p[1], H * 0.3, H * 0.75), clamp(size * 11 / Math.max(5, p[3]), 14, size) * q, c, 800); else if (f[0][0] === 'v' && f[0] !== 'vg') text(t, W / 2, H * 0.36, size * q, c, 800); g.globalAlpha = 1; }
    if (f[0] === 't') show('×3', 24, '#ffcf3a', 2.4); if (f[0] === 'm') show('Illisible', 17, '#e6ecf5', 2.3);
    if (f[0] === 'sz' && !bzzt && !mineAt(o, f)) bzzt = true, show('Bzzt !', 22, '#8fd0ff', 2.4);
  }
  // Repère au bord de l'écran vers un point hors champ : seul le côté compte.
  const arrow = (x, y, color, label) => {
    const s = spot(x, y, 0.9), turn = Math.atan2(y - eye.y, x - eye.x) - yaw, side = Math.sin(turn); if (s && s[0] > 50 && s[0] < W - 50) { g.fillStyle = color; g.strokeStyle = '#0b0f1a'; g.lineWidth = 3; g.beginPath(); const Y = Math.min(s[1], H * 0.8) - 26 * q; g.moveTo(s[0], Y + 14); g.lineTo(s[0] - 11, Y); g.lineTo(s[0] + 11, Y); g.closePath(); g.stroke(); g.fill(); if (label) text(label, s[0], Y - 8, 15 * q, '#fff'); return; }
    const X = side > 0 ? W - 40 : 40, d = side > 0 ? 1 : -1; g.fillStyle = color; g.strokeStyle = '#0b0f1a'; g.lineWidth = 3; g.beginPath(); g.moveTo(X + d * 22, H / 2); g.lineTo(X - d * 12, H / 2 - 17); g.lineTo(X - d * 5, H / 2); g.lineTo(X - d * 12, H / 2 + 17); g.closePath(); g.stroke(); g.fill();
  };
  threats(o, dark, q); damage(o, text, q);
  if (o.goal) arrow(...o.goal);
  // Combats de boss : prise ou disjoncteur à rejoindre, jauge de ce que l'on vise, et boss hors champ.
  const list = o.ft?.[7] ?? [], own = o.mine?.() ?? eye, task = o.alive && errand(list, o.ft?.[8], me, own); if (task) arrow(task.x, task.y, '#ff9a50', o.ft[8][0] === DUTY.fix && list.some(e => e[1] === THING.lever) ? 'Relance' : 'Rebranche');
  // Serveur central : le côté du disque ouvert. Climatisation : la baie la plus proche pour s'abriter du souffle.
  const disk = list.find(e => e[1] === THING.disk), gust = list.find(e => e[1] === THING.gust);
  if (aids.level > 1 && o.alive && disk && Math.abs(Math.atan2(Math.sin(Math.atan2(own.y - disk[3], own.x - disk[2]) - disk[5]), Math.cos(Math.atan2(own.y - disk[3], own.x - disk[2]) - disk[5]))) > TOWER.face) arrow(disk[2] + Math.cos(disk[5]) * 230, disk[3] + Math.sin(disk[5]) * 230, '#25f58a', 'Passe par là');
  if (aids.level > 1 && o.alive && gust && sees({ x: gust[2], y: gust[3] }, own, obstacles)) { let goal = null; for (let d = 60; d < 560 && !goal; d += 50) for (let i = 0; i < 16 && !goal; i++) { const q = { x: own.x + Math.cos(i * Math.PI / 8) * d, y: own.y + Math.sin(i * Math.PI / 8) * d }; if (free({ obstacles }, q.x, q.y, 20) && !sees({ x: gust[2], y: gust[3] }, q, obstacles)) goal = q; } if (goal) arrow(goal.x, goal.y, '#25f58a', 'À l\'abri ici'); }
  for (const e of list) if ((e[1] === THING.glyph || e[1] === THING.turret || e[1] === THING.popup) && e[6] > 0 && e[6] < 100 && sees(eye, { x: e[2], y: e[3] }, obstacles)) { const s = spot(e[2], e[3], e[1] === THING.turret ? 0.9 : 1.45); if (!s) continue; const R = clamp(s[2] * 0.85, 22, 120), bad = e[1] === THING.glyph && e[7] !== nextSign(list); g.lineWidth = 7 * q; g.strokeStyle = '#0b0f1acc'; g.beginPath(); g.arc(s[0], s[1], R, 0, 7); g.stroke(); g.strokeStyle = bad ? '#ff5a40' : '#ffffff'; g.beginPath(); g.arc(s[0], s[1], R, -Math.PI / 2, -Math.PI / 2 + 6.283 * e[6] / 100); g.stroke(); }
  const chief = !dark && b.z.find(e => e[3] >= FIRST_BOSS && e[5] !== 22 && e[5] !== 8); if (chief && !list.some(e => e[1] === THING.glyph) && ![TIP.virus].includes(o.ft?.[0])) { const s = spot(chief[1], chief[2], 1.5); if (!s || s[0] < 50 || s[0] > W - 50) arrow(chief[1], chief[2], BOSSES[chief[3] - FIRST_BOSS].color); }
  for (const { p, x, y, r } of team) if (!p[4] && p[10] > 0 && p[0] !== me) arrow(x, y, '#ff6b57', `Relève ${r?.name ?? 'ton collègue'}`);
  for (const e of o.gems) if (e[4]) { const s = spot(e[1], e[2], 1.7); if (s) { g.fillStyle = '#4da3ff'; g.beginPath(); g.arc(s[0], s[1], clamp(s[2] * 0.09, 3, 8), 0, 7); g.fill(); } }
  if (o.alive) sight(g, W / 2, H / 2, q, aim, o.hit, o.kill);
  // D'où vient le coup : un arc rouge autour du viseur.
  if (o.hurt && now - o.hurt.at < 900) { const a = o.hurt.from - yaw - Math.PI / 2; g.save(); g.globalAlpha = 1 - (now - o.hurt.at) / 900; g.strokeStyle = '#ff3b30'; g.lineWidth = 13 * q; g.beginPath(); g.arc(W / 2, H / 2, 120 * q, a - 0.42, a + 0.42); g.stroke(); g.restore(); }
  if (o.shock && now - o.shock < 450) { g.save(); g.globalAlpha = 0.34 * (1 - (now - o.shock) / 450); g.fillStyle = '#9fd0ff'; g.fillRect(0, 0, W, H); g.restore(); }
  radar(o, dark, q);
}
// Zombies hors de vue mais tout proches : un chevron autour du viseur, du côté où ils arrivent. Rouge et plus gros quand l'un d'eux va frapper.
function threats({ g, W, H, b, eye, yaw, now, alive, hits }, dark, q) {
  if (!alive) return; const near = dark ? 150 : 270, seen = [];
  for (const [id, x, y, type, , state] of b.z) {
    if (ZOMBIES[type].dmg === 0 || hits.dead(id)) continue; const dx = x - eye.x, dy = y - eye.y, d = Math.hypot(dx, dy); if (d > near) continue; const a = Math.atan2(Math.sin(Math.atan2(dy, dx) - yaw), Math.cos(Math.atan2(dy, dx) - yaw)); if (Math.abs(a) < 0.82) continue;
    const old = seen.find(t => Math.abs(Math.atan2(Math.sin(t.a - a), Math.cos(t.a - a))) < 0.42), hot = state === 21; if (old) { old.hot ||= hot; if (d < old.d) old.d = d; } else seen.push({ a, d, hot });
  }
  for (const { a, d, hot } of seen) {
    const k = 1 - d / near, R = 178 * q, z = (hot ? 25 : 15 + 7 * k) * q; g.save(); g.translate(W / 2, H / 2); g.rotate(a); g.translate(0, -R); g.globalAlpha = hot ? now % 200 < 120 ? 1 : 0.55 : 0.4 + 0.5 * k; g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = '#0b0f1a'; g.fillStyle = hot ? '#ff3b30' : '#ffb347';
    g.beginPath(); g.moveTo(0, -z); g.lineTo(z * 1.25, z * 0.35); g.lineTo(z * 0.8, z * 0.75); g.lineTo(0, -z * 0.2); g.lineTo(-z * 0.8, z * 0.75); g.lineTo(-z * 1.25, z * 0.35); g.closePath(); g.stroke(); g.fill(); g.restore();
  }
}
// Dégâts de ses propres coups, additionnés sur un même zombie.
function damage({ g, W, H, hits, spot, now, eye, obstacles }, text, q) {
  for (const n of hits.nums(now)) { const age = (now - n.at) / 800, p = spot(n.x, n.y, 2.15 + age * 0.5); if (!p || p[3] > 22 || !sees(eye, n, obstacles)) continue; g.globalAlpha = Math.min(1, (1 - age) * 2.5); text(String(Math.min(9999, n.dmg)), p[0] + n.side * p[2] * 0.7, p[1], clamp(150 / Math.sqrt(p[3] * 4), 13, 30) * q * (n.dead ? 1.25 : 1), n.dead ? '#ff8a5c' : '#fff3c4', 800); g.globalAlpha = 1; }
  const t = (now - hits.kill) / 900; if (t >= 0 && t < 1) { g.globalAlpha = Math.min(1, (1 - t) * 2.2); text(hits.combo > 1 ? `Éliminé ×${hits.combo}` : 'Éliminé', W / 2, H / 2 + 92 * q, (hits.combo > 1 ? 21 : 17) * q * (1 + 0.35 * Math.max(0, 1 - t * 7)), hits.combo > 2 ? '#ffcf3a' : '#ff8a7a', 800); g.globalAlpha = 1; }
}
const mineAt = (o, f) => Math.hypot(f[1] - o.eye.x, f[2] - o.eye.y) < 30;
function sight(g, x, y, q, aim, hit, kill) {
  const r = (7 + aim.kick * 7) * q, arms = (d, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (const [u, v] of d) { g.moveTo(x + u * r, y + v * r); g.lineTo(x + u * (r + 9 * q), y + v * (r + 9 * q)); } g.stroke(); }, plus = [[1, 0], [-1, 0], [0, 1], [0, -1]], cross = [[0.8, 0.8], [-0.8, 0.8], [0.8, -0.8], [-0.8, -0.8]];
  arms(plus, 5 * q, '#0b0f1acc'); arms(plus, 2.4 * q, '#ffffff'); if (kill > 0) { g.globalAlpha = Math.min(1, kill * 1.6); g.save(); g.translate(x, y); g.scale(1.35 + 0.3 * kill, 1.35 + 0.3 * kill); g.translate(-x, -y); arms(cross, 6 * q, '#0b0f1acc'); arms(cross, 3.6 * q, '#ff3b30'); g.restore(); g.globalAlpha = 1; } else if (hit > 0) { g.globalAlpha = hit; arms(cross, 3 * q, '#ffffff'); g.globalAlpha = 1; }
}
// Radar : le haut est devant soi. Il est aveugle pendant une panne de courant.
const VIEW = 520;
function radar({ g, W, eye, yaw, b, me, team, obstacles, goal, now, ft }, dark, q) {
  const R = 74 * q, cx = W - R - 18, cy = R + 48, k = R / VIEW, c = Math.cos(-yaw - Math.PI / 2), s = Math.sin(-yaw - Math.PI / 2), at = (x, y) => { const u = (x - eye.x) * k, v = (y - eye.y) * k; return [u * c - v * s, u * s + v * c]; };
  g.save(); g.translate(cx, cy); g.beginPath(); g.arc(0, 0, R, 0, 7); g.fillStyle = '#0b1424cc'; g.fill(); g.save(); g.clip();
  if (dark) { for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(150,180,220,${Math.random() * 0.22})`; g.fillRect(-R, -R + i * R / 13, R * 2, R / 20); } }
  else {
    g.save(); g.rotate(-yaw - Math.PI / 2); g.scale(k, k); g.translate(-eye.x, -eye.y); g.fillStyle = '#5f7698'; for (const f of obstacles) g.fillRect(f.x, f.y, f.w, f.h); g.strokeStyle = '#8fa6c8'; g.lineWidth = 14; g.strokeRect(0, 0, 2400, 1600); g.restore();
    const dot = (x, y, r, color) => { const [u, v] = at(x, y); if (Math.hypot(u, v) > R) return; g.fillStyle = color; g.beginPath(); g.arc(u, v, r * q, 0, 7); g.fill(); };
    const COLOR = { [THING.glyph]: '#ffd23f', [THING.plug]: '#ffb52e', [THING.lever]: '#ff9a50', [THING.turret]: '#ff8a7a', [THING.popup]: '#8dff4a' }; for (const e of ft?.[7] ?? []) if (COLOR[e[1]]) dot(e[2], e[3], 4, e[1] === THING.glyph && e[5] > 0 || (e[1] === THING.plug || e[1] === THING.lever) && e[6] >= 100 ? '#4bf08a' : COLOR[e[1]]);
    for (const e of b.o) dot(e[1], e[2], 3.4, '#ff9ecb'); for (const e of b.z) dot(e[1], e[2], ZOMBIES[e[3]].r > 20 ? 4.2 : 2.8, '#ff5a4a');
  }
  g.restore();
  // Les collègues restent visibles, au bord s'ils sont loin : leur PDA a sa propre batterie.
  for (const { p, x, y, r } of team) if (p[0] !== me && p[10] !== -1) { let [u, v] = at(x, y); const d = Math.hypot(u, v), m = R - 5; if (d > m) { u *= m / d; v *= m / d; } g.fillStyle = p[4] ? r?.color ?? '#fff' : now % 500 < 250 ? '#fff' : '#ff3b30'; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.arc(u, v, 4.6 * q, 0, 7); g.fill(); g.stroke(); }
  if (goal) { let [u, v] = at(goal[0], goal[1]); const d = Math.hypot(u, v), m = R - 6; if (d > m) { u *= m / d; v *= m / d; } g.fillStyle = goal[2]; g.fillRect(u - 5, v - 5, 10, 10); }
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -8 * q); g.lineTo(6 * q, 6 * q); g.lineTo(-6 * q, 6 * q); g.fill();
  g.strokeStyle = '#8fa6c8'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke();
  if (dark) { font(g, 13 * q); g.textAlign = 'center'; g.fillStyle = '#dfe8f5'; g.fillText('Hors service', 0, R * 0.62); }
  g.restore();
}
