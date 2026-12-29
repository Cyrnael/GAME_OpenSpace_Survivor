// Mise en scène des cinq combats de la tour, vus de côté : badges, purée, plateaux, piles, boutons, cabines, caisses et leviers.
import { THING } from '../../src/fight-kit.js';
import { SIDE, BASE, FOOT, LEVELS_UP, STACK, levelY } from '../../src/tour.js';
import { PASSES, PUREE } from '../../src/fights-tour.js';

const GO = '#4bf08a', RED = '#ff2a20', HIGH = levelY(LEVELS_UP), TILL = STACK.tall * STACK.h;
export const isOffice = kind => kind >= THING.pass && kind <= THING.hook;
export function officeStage({ item, mark, beam, puff, light, chevron, depth, U }) {
  const at = (name, x, foot, h = 0) => (...rot) => item(name).at(x / U, h, (foot - FOOT) / U, ...rot);
  const bar = (x, y, w, h, color, opacity) => mark('square', x, y, 1, color, opacity, 0.05).scale.set(w / 2 / U, 1, h / 2 / U);
  // Un endroit où aller : cercle qui bat, flèche qui descend et jauge qui se remplit.
  const goal = (x, y, r, k, now) => { const beat = Math.sin(now / 160); mark('disc', x, y, r, GO, 0.16); if (k > 0) mark('disc', x, y, r * k / 100, GO, 0.55, 0.04); mark('thick', x, y, r + beat * 4, GO, 0.95, 0.05); mark(chevron, x, y - r - 26 - beat * 7, 24, GO, 1, 0.06, 0); };
  // boss : { x, y, yaw, size } tel qu'il est affiché, pour que ce qu'il porte le suive.
  function thing([id, kind, x, y, r, a, k, c], boss, now) {
    if (kind === THING.pass) { depth(0.95); const good = k > 0, bob = Math.sin(now / 280 + id) * 0.08; at('pass' + c, x, y + FOOT, 0.95 + bob)(0, Math.sin(now / 700 + id) * 0.45, 0, good ? 1.15 : 0.85); if (good) { depth(0.7); goal(x, y, r, 0, now); light(0, x, y, PASSES[c][1], 22); } }
    else if (kind === THING.wanted) { // au-dessus de l'Hôtesse : le badge qu'elle réclame
      if (!boss) return; depth(1.25); const X = boss.x + (boss.x < 1200 ? 92 : -92), Y = boss.y, up = boss.size * 1.15; mark('disc', X, Y - up * U + 10, 38, '#141a2c', 0.85, 0.02); mark('thick', X, Y - up * U + 10, 40, PASSES[c][1], 1, 0.03); depth(1.5); item('pass' + c).at(X / U, up + 0.68, Y / U, 0, Math.sin(now / 500) * 0.3, 0, 0.95); depth(0.7); for (let i = 0; i < 2; i++) { const f = (now / 1200 + i / 2) % 1; mark('ring', X, Y - 25, 60 + f * 26, '#ff7aa8', 0.7 * (1 - f)); }
    } else if (kind === THING.puree) puree(k / 100, c, now);
    else if (kind === THING.tray) { depth(1.25); at('platter', x, y + FOOT, 0.95)(0.95, Math.sin(now / 130) * 0.25, Math.sin(now / 90) * 0.12, 1.2); if (c) for (let j = 1; j < 5; j++) puff(x - Math.cos(a) * j * -16, 0.95, y, 0.2 - j * 0.035, '#c9ffdc'); else { mark('ring', x, y, r * 0.8, '#ffb347', 0.9); mark(chevron, x + Math.cos(a) * 52, y, 17, '#ffb347', 0.9, 0.05, a > 1 ? -Math.PI / 2 : Math.PI / 2); } }
    else if (kind === THING.pile) pile(x, y, r, k / 100, c, now);
    else if (kind === THING.button) { depth(0.85); at('stopbtn', x, y + FOOT)(0, 0, 0, 1); depth(0.7); goal(x, y - 12, r, k, now); light(0, x, y, '#ffd23a', 18); }
    else if (kind === THING.cab) cab(x, y, r, k / 100, c, boss, now);
    else if (kind === THING.crate) crate(id, x, y, k / 100, now);
    else if (kind === THING.hook) { depth(0.85); at('pullbar', x, y + FOOT)(0, 0, 0, 1.1); depth(0.7); if (c) goal(x, y, r, k, now); else mark('ring', x, y, r * 0.8, '#cfd8e6', 0.45); }
  }
  function puree(k, warn, now) {
    const wide = SIDE.r - SIDE.l, deep = PUREE.high + 6;
    if (warn) { depth(1.35); bar(1200, BASE - deep / 2 - 4, wide, deep + 16, RED, 0.4 + 0.2 * Math.sin(now / 80)); for (let x = SIDE.l + 70; x < SIDE.r - 40; x += 160) mark(chevron, x, BASE - 62 - (now / 8) % 26, 24, GO, 1, 0.06, Math.PI); return; }
    if (k <= 0) return; const h = deep * k / U; depth(1.4); bar(1200, BASE - deep * k / 2, wide, deep * k, '#eebf3f', 0.97);
    for (let i = 0; i < 10; i++) item('mash').at((SIDE.l + 80 + i * 160) / U, h - 0.12 + Math.sin(now / 260 + i * 0.9) * 0.05, (BASE - FOOT) / U, 0, i % 2 ? Math.PI : 0, Math.sin(now / 330 + i) * 0.015, 1);
    for (let i = 0; i < 9; i++) { const f = (now / 900 + i * 0.37) % 1, x = SIDE.l + 60 + (i * 613 + Math.floor(now / 900 + i * 0.37) * 271) % (wide - 120); puff(x, h + f * 1.7, BASE - FOOT, 0.3 * (1 - f), '#fffaf0'); } light(0, 1200, BASE - 60, '#ffb060', 26);
  }
  function pile(x, y, r, k, c, now) {
    if (!c) { depth(1.35); bar(x, y - TILL / 2, r * 2, TILL, RED, 0.18 + 0.16 * k); mark('thick', x, y - 40, 34, RED, 0.9); for (const j of [0, 1]) mark(chevron, x, y - 120 + (now / 7 + j * 46) % 92 - 40, 26, '#ffd0c8', 0.9, 0.06, 0); depth(0.35); const f = Math.max(0, (k - 0.72) / 0.28); if (f > 0) at('bills', x, y - (1 - f * f) * 520)(0, 0, 0, 1); return; }
    const shake = c === 2 ? Math.sin(now / 24) * 0.05 : 0; depth(0.35); at('bills', x + shake * U, y)(0, 0, shake * 0.4, 1); if (c === 2) { depth(1.3); bar(x, y - TILL / 2, r * 2, TILL, RED, 0.2 + 0.16 * Math.sin(now / 60)); }
  }
  function cab(x, y, r, k, c, boss, now) {
    if (c) { // la sienne : elle monte et descend avec lui
      const X = boss?.x ?? x, foot = (boss?.y ?? y - FOOT) + FOOT; depth(0.35); at('liftbox', X, foot + 6)(0, 0, k ? Math.sin(now / 40) * 0.02 : 0, 1.05); beam(X, 4.4, foot - FOOT, X, (foot - HIGH + 300) / U, foot - FOOT, 0.06, '#9aa7b8', '#e6ecf2');
      if (k) for (let j = 0; j < 7; j++) { const f = (now / 420 + j / 7) % 1; beam(X + (j % 2 ? 62 : -62), 0.6 + j * 0.5, foot - FOOT, X + (j % 2 ? 62 + f * 36 : -62 - f * 36), 0.8 + j * 0.5 - f, foot - FOOT, 0.05, '#ffcf5a', '#ffffff'); } return;
    }
    const top = HIGH - 150; if (k <= 0) { depth(1.35); bar(x, (top + BASE) / 2, r * 2, BASE - top, RED, 0.26 + 0.12 * Math.sin(now / 80)); for (const s of [-1, 1]) bar(x + s * r, (top + BASE) / 2, 5, BASE - top, '#ffd0c8', 0.9); for (let j = 0; j < 6; j++) mark(chevron, x, top + (now / 4 + j * 150) % 900, 34, '#ffd0c8', 0.85, 0.06, 0); return; }
    const foot = top + (BASE - top) * k * k; depth(1.25); at('liftbox', x, foot)(0, 0, 0, 1.05); if (k < 1) for (let j = 0; j < 8; j++) beam(x - 60 + j * 17, 4.3 + j % 3, foot - FOOT, x - 60 + j * 17, 6 + j % 3, foot - FOOT, 0.06, '#ffd0c8', '#ffffff');
  }
  function crate(id, x, y, k, now) {
    if (k < 0) return; const fall = k > 0 ? Math.min(1, k) ** 2 : 0, end = BASE - 34; if (k > 1.02) { depth(1.2); const t = (k - 1) / 0.6; for (let j = 0; j < 9; j++) item('chunk').at((x + (j - 4) * (16 + t * 34)) / U, 0.4 + (j % 3) * t * 1.6 - t * t, (BASE - FOOT) / U, t * 7 + j, j, 0, 0.42 * (1 - t * 0.6)); return; }
    const Y = y + (end - y) * fall, sway = k ? 0 : Math.sin(now / 900 + id) * 0.05; depth(0.95); item('hanger').at(x / U, 0.95, Y / U, 0, 0, sway, 1.05); if (!k) { beam(x, 2.7, Y, x, 7, Y, 0.06, '#cfd8e2', '#ffffff'); beam(x, 7, Y, x - 190, 7, Y, 0.16, '#ffc53a', '#fff0b8'); }
  }
  // Ce que fait le boss lui-même. n : son numéro ; state : 0 rien, 6 à l'abri, 12 sonné, 14 il fonce.
  function mood(n, x, y, state, size, yaw, now) {
    if (n === 29) { depth(1); for (let j = 0; j < 14; j++) { const q = now / 260 + j * 0.9, d = 14 + (j % 5) * 9; item('page').at((x + Math.cos(q) * d * 1.5) / U, -0.15 - (j % 5) * 0.26, y / U, q, j, 0.4, 0.62); } } // une trombe de papiers la porte
    if (n === 31) { // les pales, et le souffle
      depth(1.1); const s = size, spin = state === 12 ? now / 420 : now / 28, tilt = state === 14 ? 0.12 : 0; item('blades').at((x + Math.sin(yaw) * -0.35 * s * U) / U, 2.8 * s, y / U, tilt, spin, 0, s * 0.92); item('tailfan').at((x - Math.sin(yaw) * 2.2 * s * U) / U, 1.12 * s, y / U, now / 30, yaw, 0, s);
      if (state === 12) for (let j = 0; j < 9; j++) { const f = (now / 900 + j / 9) % 1; puff(x + Math.sin(j * 5) * 50, 1.6 * s + f * 2.6, y, 0.5 * (1 - f) + 0.05, j % 3 ? '#4b525c' : '#ff8a3a'); } else for (let j = 0; j < 8; j++) { const f = (now / 420 + j / 8) % 1; puff(x + (j - 3.5) * 34 * (0.6 + f), -0.6 - f * 1.4, y, 0.1 * (1 - f), '#e6ecf5'); }
    }
    if (n === 28 && state !== 12) for (let j = 0; j < 4; j++) { const f = (now / 1300 + j / 4) % 1; puff(x + Math.sin(yaw) * 40 + Math.sin(j * 4 + now / 400) * 8, size * 1.1 + f * 1.4, y, 0.22 * (1 - f), '#ffffff'); }
  }
  // Effets de passage. Renvoie true s'il a dessiné le sien.
  function fx(f, life) {
    const [kind, x, y] = f, t = 1 - life / 0.9; if (kind[0] !== 'u' || kind.length !== 2) return false; depth(1.35);
    const burst = (n, color, r = 0.4) => { for (let j = 0; j < n; j++) { const q = j * 2.4, d = 20 + t * (40 + j % 4 * 22); puff(x + Math.cos(q) * d, 0.9 + Math.sin(q) * d / U, y, r * (1 - t), Array.isArray(color) ? color[j % color.length] : color); } };
    if (kind === 'uh') { for (let j = 0; j < 14; j++) puff(x + (j - 6.5) * (12 + t * 14), 0.2 + t * (j % 3) * 0.5, y, 0.45 * (1 - t), '#d9d2c4'); }
    else if (kind === 'uc') for (let j = 0; j < 22; j++) item('page').at((x + Math.sin(j * 5) * (30 + t * 110)) / U, 2.6 - (j % 7) * 0.4 - t * t * 3 + Math.sin(j) * 0.6, y / U, t * 6 + j, j, t * 4, 0.95);
    else if (kind === 'uo') { burst(12, [GO, '#ffffff'], 0.3); mark('thick', x, y, 40 + t * 90, GO, life, 0.05); }
    else if (kind === 'un') { burst(8, '#ff5240', 0.3); }
    else if (kind === 'uk' || kind === 'ux') { burst(kind === 'ux' ? 20 : 12, ['#ffd54f', '#ff7a30', '#ffffff'], kind === 'ux' ? 0.75 : 0.45); light(0, x, y, '#ffb347', 60 * life); mark('ring', x, y, 30 + t * 130, '#ffd54f', life, 0.05); }
    else if (kind === 'ur') { mark('thick', x, y, 26 + t * 60, GO, life, 0.05); burst(8, '#c9ffdc', 0.22); }
    else if (kind === 'us') { burst(14, ['#ffcf5a', '#ffffff'], 0.3); light(0, x, y, '#ffcf5a', 50 * life); }
    else if (kind === 'ug') mark('ring', x, y, 30 + t * 60, GO, life, 0.05);
    return true;
  }
  return { thing, mood, fx };
}
