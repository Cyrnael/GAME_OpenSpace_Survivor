// Relie le jeu au son : réglages du joueur, et bruitages déduits des images reçues du serveur.
import { LOOK_LIST, BULLET_FROM, DEVICE_FROM } from '../src/looks.js';
import { createSound } from './sound.js';
import { ZOMBIES, FIRST_BOSS, DUCK, GIANT, COPY } from '../src/shared.js';
import { GAG } from '../src/gags.js';
import { DEVICE } from '../src/devices.js';
import { lastBoss } from '../src/bosses.js';
import { CABLES } from '../src/maps.js';
import { WIRE } from '../src/servers.js';
import { DUTY } from '../src/fight-kit.js';
import { TIP } from '../src/fights.js';
import { DANGER, PART } from '../src/road.js';
import { EVENT } from '../src/events.js';
import { PRINTER } from '../src/maps.js';

const $ = id => document.getElementById(id);
let ctx, sound, heard = 0, xpNote = 0;
const saved = JSON.parse(localStorage.getItem('son') ?? 'null') ?? {};
const prefs = { volume: Number.isFinite(saved.volume) ? saved.volume : 50, mute: !!saved.mute, music: saved.music !== false };

// Les navigateurs n'autorisent le son qu'après un premier clic ou une première touche.
function wake() {
  if (!ctx) { ctx = new AudioContext({ latencyHint: 'interactive' }); sound = createSound(ctx); apply(); setInterval(() => ctx.state === 'running' && sound.schedule(), 40); }
  if (ctx.state === 'suspended' && !document.hidden) ctx.resume();
}
for (const type of ['pointerdown', 'keydown']) addEventListener(type, wake, true);
addEventListener('visibilitychange', () => document.hidden ? ctx?.suspend() : ctx?.resume());

function apply() {
  sound?.setVolume(prefs.mute ? 0 : prefs.volume / 100, prefs.music);
  $('mute').setAttribute('aria-pressed', prefs.mute); $('mute').title = prefs.mute ? 'Remettre le son (M)' : 'Couper le son (M)';
  $('music').setAttribute('aria-pressed', !prefs.music); $('music').title = prefs.music ? 'Couper la musique' : 'Remettre la musique';
  $('volume').value = prefs.volume;
  localStorage.setItem('son', JSON.stringify(prefs));
}
const toggle = key => { prefs[key] = !prefs[key]; apply(); };
$('mute').onclick = e => { e.currentTarget.blur(); toggle('mute'); };
$('music').onclick = e => { e.currentTarget.blur(); toggle('music'); };
$('volume').oninput = e => { prefs.volume = +e.target.value; prefs.mute = false; apply(); };
$('volume').onchange = e => { e.target.blur(); sound?.play('pick'); };
addEventListener('keydown', e => { if (e.key.toLowerCase() === 'm' && !e.repeat && !e.ctrlKey && !e.metaKey && !['name', 'chat-text'].includes(e.target.id)) toggle('mute'); });
apply();

export const hear = (name, opt) => sound?.play(name, opt);
export function silence() { heard = 0; sound?.setMusic('off'); sound?.setMuffled(false); }

// Sons des armes propres à chaque carte : ce qu'elles lancent, ce qu'elles posent, puis les ondes, jets et traits selon leur couleur.
const ARM_SHOT = { staple: 'tick', cup2: 'drop', chair2: 'spin', postit2: 'stick', keycap: 'button', mail2: 'plane', strapclip: 'film', pallet2: 'roll', snow2: 'roll', iceshard: 'label', peas2: 'plane', pea: 'pop', thermo2: 'stick', cable2: 'zap', usb2: 'drop', orb: 'charge', disk2: 'spin', bottle2: 'roll', wbomb: 'plane', tray2: 'spin', ball2: 'hop', parcel2: 'plane', tyre2: 'roll', flare2: 'burnt', rocket: 'rush', nitro2: 'drop', needle: 'tick', arrow2: 'warp', bolt2: 'label', medkit2: 'drop' };
const ARM_SET = { plant2: 'pop', heater2: 'burnt', penguin2: 'quack', robot2: 'reboot', pigeon2: 'plane', scooter2: 'horn', forklift2: 'jack', camera2: 'beep', cone2: 'drop', clock2: 'tick', trap2: 'creak', cuckoo2: 'ding', table2: 'ringing', glass2: 'portal', icewall2: 'ice', flames: 'burnt', belt2: 'wheels', tape2: 'film', oil2: 'ink', wet: 'land', honey2: 'ink', cold2: 'ice', confetti: 'print' };
const WAVES = ['land', 'boom', 'ice', 'coin', 'pick', 'slam', 'warp', 'jack', 'wind', 'stamp'], SPRAYS = ['wind', 'burnt', 'ice', 'coin', 'pick', 'roll', 'gong', 'roll', 'wind', 'stamp'];
const shotSound = k => k < BULLET_FROM ? BULLET[k] : ARM_SHOT[LOOK_LIST[k - BULLET_FROM]], setSound = k => k < DEVICE_FROM ? PLACED[k] : ARM_SET[LOOK_LIST[k - DEVICE_FROM]];
const TOWER = { ud: 'whistle', ub: 'gate', uo: 'pick', un: 'miss', up: 'donut', ut: 'plane', uk: 'coin', ur: 'stamp', uf: 'stamp', uh: 'slam', uc: 'film', ul: 'creak', us: 'zap', uv: 'rush', ux: 'boom', ug: 'gate', wb: 'crash', wd: 'pick', wc: 'crash', wk: 'slam', wr: 'coin' }; // la tour
const BULLET = ['label', 'plane', 'roll'], RING = ['stamp', 'slam', 'boom', 'pop', 'coin', 'gate', 'ice', 'warp', 'timestop'], FX = { yt: 'eventWin', dw: 'gate', dr: 'crash', dp: 'eventWin', da: 'eventWin', dj: 'whistle', dl: 'boom', dB: 'crash', ds: 'stick', dg: 'pick', dv: 'qr', dh: 'kill', yp: 'event5', yr: 'pick', yh: 'whistle', ye: 'eventWin', yj: 'slam', yx: 'boom', yq: 'event3', yg: 'eventWin', ym: 'qr', yz: 'bighorn', yu: 'whistle', yo: 'slam', yb: 'groan', yw: 'crash', yc: 'crash', yl: 'camera', yv: 'miss', kx: 'bighorn', rt: 'film', rn: 'ice', rk: 'portal', ts: 'gong', tg: 'freeze', th: 'slam', tr: 'rewind', z: 'zap', c: 'film', q: 'qr', h: 'donut', m: 'miss', '+': 'life', x: 'dead', r: 'up', b: 'miss', a: 'slam', j: 'event3', k: 'event5', ho: 'donut', hn: 'miss', ep: 'gate', hu: 'miss', ha: 'slam', cn: 'powerdown', cs: 'stick', cb: 'portal', cg: 'pick', ck: 'qr', cf: 'freeze', cl: 'ice', cw: 'crash', po: 'event3', pg: 'pick', pw: 'miss', pl: 'eventLose', px: 'qr', pb: 'portal', ps: 'event5', pc: 'slam', pe: 'slam', pr: 'pop', fu: 'powerdown', fo: 'gate', vb: 'portal', vg: 'pick', vw: 'eventLose', vc: 'eventWin', va: 'whistle', vn: 'powerdown', vs: 'behind', vf: 'freeze', vd: 'boom', qe: 'stick', qs: 'stick', gr: 'groan', gh: 'slam', gm: 'stick', gc: 'slam', gp: 'gate', gz: 'snore', ga: 'ringing', gw: 'boss' };
const PLACED = { [DEVICE.printer]: 'print', [DEVICE.gate]: 'gate', [DEVICE.jack]: 'jack', [DEVICE.parcel]: 'drop', [DEVICE.ink]: 'ink' };

// s : dernière image, prev : la précédente, me : numéro du joueur.
export function listen(s, prev, me, yaw = null) { // yaw : regard du joueur, dans la vue à la première personne
  if (!sound || ctx.state !== 'running') return;
  if (s.phase !== 'play') {
    if (prev?.phase === 'play' && s.phase === 'over' && !s.outro) sound.play(s.won ? 'win' : 'lose');
    sound.setMusic('off'); sound.setMuffled(false);
    return;
  }
  sound.setMusic(s.boss ? (s.boss[0] === lastBoss(s.map ?? 0) ? 'final' : 'boss') : 'calm', s.wave >= 10 ? 2 : s.wave >= 5 ? 1 : 0);
  sound.setMuffled(!!s.c || s.paused || s.ev?.[0] === EVENT.blackout || s.sv?.[0] === 2);
  if (prev?.phase !== 'play') return;
  const p = s.P.get(me), was = prev.P.get(me);
  if (!p) return;
  // Plus c'est loin du joueur, moins on l'entend.
  const at = (name, x, y, vol = 1) => { const dx = x - p[1], d = Math.hypot(dx, y - p[2]); sound.play(name, { vol: vol * Math.max(0, 1 - d / 1000) ** 1.5, pan: Math.max(-0.8, Math.min(0.8, yaw === null ? dx / 800 : Math.sin(Math.atan2(y - p[2], dx) - yaw) * Math.min(0.8, d / 160))) }); };
  for (const b of s.b) if (b[0] > heard && shotSound(b[4])) at(shotSound(b[4]), b[1], b[2], b[4] < BULLET_FROM ? 0.8 : 0.6);
  for (const d of s.d) if (d[0] > heard && setSound(d[3])) at(setSound(d[3]), d[1], d[2], d[3] < DEVICE_FROM ? 1 : 0.7);
  for (const h of s.h) if (h[0] > heard) at('shot', h[1], h[2]);
  for (const a of [s.b, s.d, s.h]) for (const e of a) heard = Math.max(heard, e[0]);
  for (const [x, y, , kind] of s.e) at(RING[kind], x, y);
  for (const f of s.f) {
    if (f[0] === 'o') at(WAVES[f[4]], f[1], f[2], 0.7);
    else if (f[0] === 'w') at(SPRAYS[f[6]], f[1], f[2], 0.55);
    else if (f[0] === 'l') at(f[6] > 5 ? 'zap' : 'label', f[1], f[2], 0.6);
    else if (f[0] === 'e') at(f[3] ? 'jack' : 'print', f[1], 1000);
    else if (f[0] === 'a2') at('siren', f[1], f[2]);
    else if (f[0] === 'z') at('zap', ...f[1][0]);
    else if (f[0] === 'v') sound.play(f[2] ? 'eventWin' : 'eventLose');
    else if (f[0] === 'cv') sound.play(f[1] ? 'eventWin' : 'eventLose');
    else if (f[0] === 'yk') sound.play(f[1] === PART.engine ? 'powerdown' : 'crash', { vol: 0.8 }); else if (f[0] === 'yf') sound.play('gate');
    else if (f[0] === 'se') sound.play('up');
    else if ('+xr'.includes(f[0])) sound.play(FX[f[0]]);
    else if (f[0] === 'wf') at('slam', 500 + f[1] % 8 * 200, f[2]);
    else if (TOWER[f[0]]) at(TOWER[f[0]], f[1], f[2]);
    else if (FX[f[0]]) at(FX[f[0]], f[1], f[2]);
  }
  for (const l of s.l) at('scan', l[1], l[2]);
  for (const z of prev.z) if (z[3] < FIRST_BOSS && z[3] !== COPY && !s.Z.has(z[0])) at(z[3] === GIANT ? 'coin' : z[3] === DUCK ? 'quack' : 'kill', z[1], z[2], 0.9);
  for (const z of s.z) if (z[5] === 4 && prev.Z.get(z[0])?.[5] !== 4) at('reboot', z[1], z[2]);
  if (s.z.length && Math.random() < 0.02) { const z = s.z[Math.random() * s.z.length | 0]; at(z[3] === DUCK || z[3] === GIANT ? 'quack' : 'groan', z[1], z[2]); }
  if (s.ev && !prev.ev) sound.play('event' + s.ev[0]);
  if (s.sv && yaw !== null) { // coups portés, et grognement d'un zombie qui arme son bras hors de vue
    const own = (s.sv[5] ?? []).filter(b => b[5] === me); if (own.some(b => b[7])) sound.play('finish'); else if (own.length) sound.play('touch', { n: own.length % 4, vol: 0.8 });
    for (const z of s.z) if (z[5] === 21 && prev.Z.get(z[0])?.[5] !== 21 && Math.cos(Math.atan2(z[2] - p[2], z[1] - p[1]) - yaw) < 0.6) at('behind', z[1], z[2], 1.2);
  }
  if (s.tw && prev.tw) { // la tour : plancher qui craque, fenêtre qui tremble, panne, départ
    for (const c of s.tw[2]) if (!c[2] && !prev.tw[2].some(q => q[0] === c[0])) at('creak', 500 + c[0] % 8 * 200, p[2], 1.6);
    for (const i of [0, 1]) for (const [j, w] of s.tw[3][i].entries()) if (w === 1 && prev.tw[3][i][j] === 0) at('creak', i ? 2000 : 400, p[2]);
    const now = s.tw[4][2], old = prev.tw[4][2]; if (now === 2 && old < 2) sound.play('powerdown'); if (now === 0 && old > 1) sound.play('charge', { n: 100 }); if (s.tw[5] && !prev.tw[5]) sound.play('eventWin'); if (s.tw[6] && !prev.tw[6]) sound.play('warp');
  }
  if (s.rd && prev.rd) { // la tournée : pneus qui crissent, turbo, voiture en face
    const a = prev.rd[6], b = s.rd[6], on = n => (b[4] & n) && !(a[4] & n); if (on(2) || on(4)) sound.play('tyres', { vol: 0.8 }); if (on(1)) sound.play('truck', { vol: 0.7 }); if (s.rd[8] && !prev.rd[8]) sound.play('qr');
    for (const o of s.rd[7]) if (o[1] === 4 && o[3] > -700 && prev.rd[7].some(q => q[0] === o[0] && q[3] <= -700)) sound.play('horn', { vol: 0.5, pan: Math.max(-0.8, Math.min(0.8, (o[2] - b[1]) / 700)) });
  }
  if (s.sv && prev.sv) { // salle des serveurs : panne, câbles, mise à jour
    const [out, , wires, patch] = s.sv, [old, , before, had] = prev.sv;
    if (out && !old) sound.play('event1'); if (!out && old) sound.play('charge', { n: 100 });
    if (patch && !had) sound.play('powerdown'); if (!patch && had) sound.play('pick');
    for (const [i, w] of wires.entries()) if (w === WIRE.live && before[i] !== WIRE.live) { const c = CABLES[i]; at('zap', (c.x1 + c.x2) / 2, (c.y1 + c.y2) / 2, 0.6); }
  }
  if (s.rd && prev.rd) { // route : un signal par danger, le pont qui passe, le moteur qui repart
    const d = s.rd[4], old = prev.rd[4]; if (d && (!old || old[0] !== d[0])) sound.play({ [DANGER.bridge]: 'horn', [DANGER.bend]: 'tyres', [DANGER.block]: 'event3' }[d[0]]);
    if (d && old && d[0] === old[0]) { if (d[0] === DANGER.bridge && old[1] < 0 && d[1] >= 0) sound.play('rush', { vol: 1.2 }); if (d[0] === DANGER.bend && old[1] < 0 && d[1] >= 0) sound.play('tyres'); if (d[0] !== DANGER.block && d[1] < 0 && Math.floor(d[1] / 100) !== Math.floor(old[1] / 100)) sound.play('beep', { vol: 0.6 }); }
    if (!s.rd[2] && prev.rd[2]) sound.play('truck'); if (s.rd[2] && Math.random() < 0.05) sound.play('whistle', { vol: 0.4 });
  }
  if (s.v) { // chaises à roulettes ou transpalette
    const [axis, lane, u, , state] = s.v, truck = s.map === 1, x = truck ? (axis ? lane : u) : p[1], y = truck ? (axis ? u : lane) : p[2]; // les chaises passent partout : on les entend où qu'on soit
    if (!prev.v || prev.v[0] !== axis) sound.play('horn', { vol: truck ? 0.8 : 0.5 });
    else if (state === 1 && prev.v[4] === 0) at(truck ? 'truck' : 'wheels', x, y);
    else if (state === 2 && prev.v[4] === 1) at('crash', x, y);
    else if (state === 3 && Math.random() < 0.05) at('beep', x, y, 0.7);
  }
  if (s.gag) {
    const [kind, x, y, , on, left] = s.gag, first = !prev.gag, began = on && !prev.gag?.[4];
    if (kind === GAG.copier) at('copier', x, y);
    if (kind === GAG.coffee && !on) at('whistle', x, y);
    if (kind === GAG.belt) { if (!on) sound.play('siren', { vol: 0.7 }); else sound.play('rush', { vol: 0.8 }); }
    if (kind === GAG.rack) { if (!on) at('creak', x, y); else if (began) { at('crash', x, y); at('slam', x, y); } }
    if (kind === GAG.lorry) { if (first) sound.play('horn'); else if (!on || left < 1.3) at('beep', x, y); if (began) { at('crash', x, y); at('boom', x, y); } }
    if (kind === GAG.wrapper) { at('spin', x, y); if (s.gag[6] !== prev.gag?.[6] || s.gag[7] !== prev.gag?.[7]) at('film', x, y); }
  }
  if (s.cd && prev.cd) { // chambre froide : alarme, imprimante, recharge, vent
    const [, , , alert, [state]] = s.cd, had = prev.cd[3], { x: px, y: py } = PRINTER;
    if (alert && !had) sound.play('event3'); if (alert && had && alert[0] !== had[0]) sound.play(alert[0] < 6 ? 'beep' : 'siren', { vol: alert[0] < 6 ? 1 : 0.35 });
    if (state === 1) at('whistle', px, py); if (state === 2) at('burnt', px, py);
    if (was && p[15] > was[15] && p[15] < 100) sound.play('charge', { n: p[15] }); if (was && p[15] === 100 && was[15] < 100 && was[15] > 0) sound.play('pick');
    if (s.ft?.[6]?.[1]) sound.play('wind', { vol: s.ft[6][1][1] ? 1 : 0.5 });
  }
  if (s.dice && !prev.dice) sound.play('eventWin');
  if (s.dice) { const n = d => d?.[3].filter(q => q[1]).length ?? 0; if (n(s.dice) > n(prev.dice)) sound.play('dice'); if (s.dice[2] !== null && prev.dice && prev.dice[2] === null) sound.play('ultimate'); }
  const tip = s.ft?.[0], old = prev.ft?.[0]; // chaque combat a ses signaux
  if (tip !== old) sound.play({ [TIP.chew]: 'creak', [TIP.holo]: 'spin', [TIP.nap]: 'whistle', [TIP.friday]: 'eventLose', [TIP.ghosts]: 'boss', [TIP.area]: 'boss', [TIP.angry]: 'boss', [TIP.radio]: 'portal', [TIP.truck]: 'horn', [TIP.suck]: 'rush', [TIP.inhale]: 'rush', [TIP.exhale]: 'wind', [TIP.hot]: 'whistle', [TIP.search]: 'creak', [TIP.mirror]: 'spin', [TIP.slick]: 'freeze', [TIP.half]: 'siren', [TIP.quarts]: 'gong', [TIP.towers]: 'event3', [TIP.bomb]: 'siren', [TIP.reverse]: 'spin', [TIP.stop]: 'warp', [TIP.rewind]: 'boss', [TIP.dash]: 'rush', [TIP.hands]: 'gong', [TIP.laser]: 'charge', [TIP.gust]: 'wind', [TIP.overheat]: 'siren', [TIP.virus]: 'spin', [TIP.popup]: 'event3', [TIP.password]: 'gate', [TIP.loop]: 'spin', [TIP.stopped]: 'tick', [TIP.claws]: 'groan', [TIP.stampede]: 'rush', [TIP.roar]: 'rush', [TIP.stack]: 'event3', [TIP.pounce]: 'event3', [TIP.rocks]: 'creak', [TIP.honey]: 'stick', [TIP.alarm]: 'snore', [TIP.flash]: 'charge', [TIP.checking]: 'siren', [TIP.checked]: 'eventLose' }[tip] ?? (old === TIP.shield ? 'crash' : 'pick'), { n: 4, vol: 0.7 });
  if (tip === TIP.meeting && s.ft[1] !== prev.ft?.[1] && s.ft[1] < 4) sound.play('beep');
  const task = f => f?.[5] && f[5][2].find(q => q[0] === me)?.[1], due = task(s.ft), had = task(prev.ft); // la saisie de Gryzzly : validée ou refusée
  if (had >= 0 && due !== had) sound.play(due >= 0 ? 'eventLose' : due === -1 || tip !== TIP.angry ? 'pick' : 'eventLose', { n: 6 });
  if (tip === TIP.hours && due >= 0 && s.ft[1] !== prev.ft?.[1] && s.ft[1] < 4) sound.play('beep');
  if ([TIP.half, TIP.towers, TIP.bomb, TIP.quarts].includes(tip) && s.ft[1] !== prev.ft?.[1] && s.ft[1] < 4) sound.play('beep');
  if (old === TIP.quarts && tip !== old || old === TIP.half && tip !== old) sound.play('boom', { vol: 0.8 });
  if ([TIP.stop, TIP.rewind].includes(tip) && s.ft[1] !== prev.ft?.[1]) sound.play('tick', { vol: s.ft[1] < 4 ? 1 : 0.6 });
  if (old === TIP.roar && tip !== TIP.roar && s.boss) sound.play('roar'); // le cri part à la fin de la préparation
  if ([TIP.roar, TIP.stack].includes(tip) && s.ft[1] !== prev.ft?.[1] && s.ft[1] < 4) sound.play('beep');
  if (tip === TIP.alarm) { if (Math.random() < 0.03) sound.play('snore', { vol: 0.8 }); if (s.ft[1] !== prev.ft?.[1]) sound.play('tick', { vol: s.ft[1] < 5 ? 1 : 0.5 }); }
  if (tip === TIP.hands && Math.random() < 0.08) sound.play('tick', { vol: 0.5 });
  if ([TIP.order, TIP.badge].includes(tip) && s.ft[1] !== prev.ft?.[1] && s.ft[1] < 5) sound.play('beep');
  if ([TIP.suck, TIP.inhale].includes(tip)) sound.play('rush', { vol: 0.5 }); if (tip === TIP.exhale) sound.play('wind');
  const label = f => f?.[8]?.[0] === DUTY.label && f[8][1].find(q => q[0] === me)?.[1], fuse = label(s.ft);
  if (fuse > 0 && Math.floor(fuse / (fuse < 25 ? 4 : 10)) !== Math.floor((label(prev.ft) || 0) / (fuse < 25 ? 4 : 10))) sound.play('beep');
  if (tip === TIP.gust && Math.random() < 0.4) sound.play('wind', { vol: 0.8 }); if (tip === TIP.overheat && Math.random() < 0.04) sound.play('beep'); if (tip === TIP.laser && Math.random() < 0.15) sound.play('zap', { vol: 0.35 });
  if (tip === TIP.chew && Math.random() < 0.12) sound.play('creak', { vol: 0.6 });
  if (s.boss && !prev.boss) sound.play('boss', { n: s.boss[0] });
  if (!s.boss && prev.boss) sound.play('bossDown');
  if (s.lvl > prev.lvl) { sound.play('level'); xpNote = 0; } else if (s.xp > prev.xp) sound.play('xp', { n: xpNote++ });
  if (was && p[4] && p[3] < was[3]) sound.play('hurt');
  if (was?.[4] && !p[4]) sound.play('down');
  if (was && !was[4] && p[4]) sound.play('up');
}
