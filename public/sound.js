// Bruitages et musique, entièrement fabriqués par le navigateur : aucun fichier audio, donc aucun droit à payer.
const NOTE = n => 440 * 2 ** ((n - 69) / 12); // numéro MIDI vers fréquence
const MAX_VOICES = 40, MUSIC = 0.42;

export function createSound(ctx) {
  const out = ctx.createGain(), limit = ctx.createDynamicsCompressor(), sfx = ctx.createGain(), trim = ctx.createGain(), music = ctx.createGain(), muffle = ctx.createBiquadFilter();
  limit.threshold.value = -12; limit.ratio.value = 16; limit.attack.value = 0.002; limit.release.value = 0.12;
  muffle.type = 'lowpass'; muffle.frequency.value = 16000;
  sfx.connect(out); music.connect(muffle).connect(out); out.connect(limit).connect(trim).connect(ctx.destination);
  trim.gain.value = 0.58; // le limiteur remonte le niveau : on le rabaisse pour ne jamais saturer
  sfx.gain.value = 2.6; music.gain.value = MUSIC;
  const hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), data = hiss.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  let voices = 0;

  // Enveloppe commune : attaque très courte, puis extinction.
  function envelope(node, t, dur, g, to, attack = 0.004) {
    const e = ctx.createGain();
    e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(g, t + attack); e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    node.connect(e).connect(to);
    voices++; node.onended = () => { voices--; e.disconnect(); };
    node.start(t); node.stop(t + dur + 0.02);
  }
  function tone(to, t, { type = 'square', f, end = f, dur = 0.1, g = 0.2, attack, cut }) {
    const o = ctx.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f, t); if (end !== f) o.frequency.exponentialRampToValueAtTime(end, t + dur);
    let dest = to;
    if (cut) { dest = ctx.createBiquadFilter(); dest.type = 'lowpass'; dest.frequency.value = cut; dest.connect(to); }
    envelope(o, t, dur, g, dest, attack);
  }
  function noise(to, t, { kind = 'bandpass', f = 1000, end = f, q = 1, dur = 0.1, g = 0.2, attack }) {
    const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(); s.buffer = hiss; s.loop = true;
    b.type = kind; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (end !== f) b.frequency.exponentialRampToValueAtTime(end, t + dur);
    b.connect(to); envelope(s, t, dur, g, b, attack);
  }
  const quack = (o, t, f = 420) => { tone(o, t, { type: 'sawtooth', f, end: f * 0.62, dur: 0.16, g: 0.2, cut: 1500 }); noise(o, t, { f: 1100, q: 5, dur: 0.12, g: 0.1 }); };
  const tune = (o, t, notes, step, opt) => notes.forEach((n, i) => n && tone(o, t + i * step, { f: NOTE(n), dur: step * 1.8, g: 0.16, type: 'triangle', ...opt }));

  // gap : délai minimal entre deux fois le même son, pour ne pas saturer quand toute l'équipe tire.
  const FX = {
    label: [0.07, (o, t) => { noise(o, t, { f: 2600, end: 900, dur: 0.06, g: 0.16 }); tone(o, t, { f: 620, end: 210, dur: 0.06, g: 0.06 }); }],
    plane: [0.12, (o, t) => noise(o, t, { f: 700, end: 2600, q: 2, dur: 0.24, g: 0.15, attack: 0.06 })],
    roll: [0.15, (o, t) => { for (let i = 0; i < 4; i++) noise(o, t + i * 0.05, { f: 900 + i * 160, q: 3, dur: 0.05, g: 0.13 }); }],
    stamp: [0.12, (o, t) => { tone(o, t, { type: 'sine', f: 170, end: 48, dur: 0.17, g: 0.5 }); noise(o, t, { kind: 'lowpass', f: 900, dur: 0.06, g: 0.25 }); }],
    boom: [0.08, (o, t) => { noise(o, t, { kind: 'lowpass', f: 1400, end: 110, dur: 0.34, g: 0.42 }); tone(o, t, { type: 'sine', f: 120, end: 38, dur: 0.3, g: 0.4 }); }],
    pop: [0.06, (o, t) => noise(o, t, { f: 1500, end: 420, dur: 0.09, g: 0.17 })],
    slam: [0.15, (o, t) => { noise(o, t, { kind: 'lowpass', f: 700, end: 70, dur: 0.45, g: 0.5 }); tone(o, t, { type: 'sine', f: 90, end: 30, dur: 0.4, g: 0.5 }); }],
    zap: [0.1, (o, t) => { for (let i = 0; i < 3; i++) tone(o, t + i * 0.035, { type: 'sawtooth', f: 1500 - i * 320, end: 260, dur: 0.05, g: 0.08 }); noise(o, t, { kind: 'highpass', f: 4000, dur: 0.12, g: 0.09 }); }],
    film: [0.2, (o, t) => noise(o, t, { f: 3200, end: 1300, q: 1.5, dur: 0.3, g: 0.13, attack: 0.05 })],
    scan: [0.55, (o, t) => tone(o, t, { type: 'square', f: 2050, dur: 0.07, g: 0.045 })],
    qr: [0.2, (o, t) => tune(o, t, [84, 88, 96], 0.06, { type: 'square', g: 0.06 })],
    print: [0.3, (o, t) => { for (let i = 0; i < 5; i++) noise(o, t + i * 0.06, { f: i % 2 ? 1900 : 2500, q: 6, dur: 0.045, g: 0.14 }); }],
    gate: [0.3, (o, t) => { tone(o, t, { type: 'sawtooth', f: 90, end: 240, dur: 0.3, g: 0.1, cut: 1200 }); noise(o, t, { kind: 'highpass', f: 5000, dur: 0.2, g: 0.05 }); }],
    jack: [0.3, (o, t) => { noise(o, t, { f: 300, end: 800, q: 2, dur: 0.4, g: 0.22, attack: 0.05 }); tone(o, t, { f: 880, dur: 0.07, g: 0.05 }); tone(o, t + 0.12, { f: 880, dur: 0.07, g: 0.05 }); }],
    hop: [0.1, (o, t) => { noise(o, t, { f: 500, end: 1300, q: 1.5, dur: 0.1, g: 0.09, attack: 0.02 }); tone(o, t, { type: 'sine', f: 170, end: 260, dur: 0.09, g: 0.08 }); }],
    land: [0.1, (o, t) => { noise(o, t, { kind: 'lowpass', f: 700, end: 120, dur: 0.12, g: 0.24 }); tone(o, t, { type: 'sine', f: 110, end: 55, dur: 0.1, g: 0.2 }); }],
    drop: [0.2, (o, t) => tone(o, t, { type: 'sine', f: 260, end: 130, dur: 0.09, g: 0.2 })],
    ink: [0.25, (o, t) => { tone(o, t, { type: 'sine', f: 300, end: 900, dur: 0.07, g: 0.13 }); noise(o, t + 0.05, { kind: 'lowpass', f: 1200, end: 300, dur: 0.2, g: 0.14 }); }],
    touch: [0.05, (o, t, n = 0) => { noise(o, t, { f: 1900 + n * 160, end: 700, q: 1.4, dur: 0.045, g: 0.16 }); tone(o, t, { type: 'triangle', f: 330, end: 170, dur: 0.05, g: 0.1 }); }],
    finish: [0.07, (o, t) => { noise(o, t, { kind: 'lowpass', f: 1500, end: 180, dur: 0.14, g: 0.3 }); tone(o, t, { type: 'sine', f: 210, end: 60, dur: 0.16, g: 0.3 }); tone(o, t + 0.03, { type: 'triangle', f: 990, dur: 0.07, g: 0.08 }); }],
    beat: [0.3, (o, t) => { for (const [d, g] of [[0, 0.42], [0.17, 0.28]]) tone(o, t + d, { type: 'sine', f: 66, end: 40, dur: 0.12, g }); }],
    behind: [0.7, (o, t) => { const f = 105 + Math.random() * 25; tone(o, t, { type: 'sawtooth', f, end: f * 1.5, dur: 0.32, g: 0.2, cut: 850, attack: 0.04 }); noise(o, t, { f: 600, q: 2, dur: 0.25, g: 0.08 }); }],
    kill: [0.06, (o, t) => { noise(o, t, { kind: 'lowpass', f: 1000, end: 220, dur: 0.1, g: 0.15 }); tone(o, t, { type: 'triangle', f: 190, end: 75, dur: 0.1, g: 0.09 }); }],
    miss: [0.25, (o, t) => { tone(o, t, { f: 300, dur: 0.07, g: 0.04 }); tone(o, t + 0.08, { f: 240, dur: 0.09, g: 0.04 }); }],
    reboot: [0.2, (o, t) => tune(o, t, [60, 67, 72, 79], 0.09, { type: 'square', g: 0.05 })],
    shot: [0.12, (o, t) => tone(o, t, { type: 'sawtooth', f: 330, end: 110, dur: 0.16, g: 0.1, cut: 1400 })],
    quack: [0.5, (o, t) => quack(o, t, 380 + Math.random() * 140)],
    groan: [1.6, (o, t) => { const f = 75 + Math.random() * 40; tone(o, t, { type: 'sawtooth', f, end: f * 0.7, dur: 0.75, g: 0.1, cut: 480, attack: 0.2 }); }],
    xp: [0.05, (o, t, n = 0) => tone(o, t, { type: 'triangle', f: NOTE(76 + [0, 3, 5, 7, 10, 12][n % 6]), dur: 0.09, g: 0.09 })],
    level: [0.3, (o, t) => tune(o, t, [69, 72, 76, 81], 0.075, { g: 0.2 })],
    pick: [0.1, (o, t) => tune(o, t, [76, 83], 0.06, { g: 0.18 })],
    ultimate: [0.3, (o, t) => { tune(o, t, [69, 73, 76, 81, 85, 88], 0.07, { g: 0.2 }); noise(o, t, { kind: 'highpass', f: 5000, dur: 0.6, g: 0.05, attack: 0.3 }); }],
    donut: [0.2, (o, t) => { for (let i = 0; i < 3; i++) noise(o, t + i * 0.09, { f: 1300 - i * 200, q: 1.5, dur: 0.06, g: 0.2 }); tune(o, t + 0.25, [72, 79], 0.07); }],
    hurt: [0.25, (o, t) => { tone(o, t, { type: 'sawtooth', f: 260, end: 95, dur: 0.16, g: 0.2, cut: 1400 }); noise(o, t, { kind: 'lowpass', f: 800, dur: 0.08, g: 0.2 }); }],
    down: [0.5, (o, t) => tune(o, t, [64, 60, 57, 52], 0.12, { type: 'sawtooth', g: 0.11, cut: 1300 })],
    dead: [0.5, (o, t) => tune(o, t, [57, 56, 55, 0, 45], 0.2, { type: 'sawtooth', g: 0.12, cut: 1000 })],
    up: [0.5, (o, t) => tune(o, t, [60, 64, 67, 72], 0.08, { g: 0.2 })],
    // Événements surprises, dans l'ordre de src/events.js, puis réussite et échec.
    event0: [1, (o, t) => { tune(o, t, [76, 72, 67, 60], 0.14, { type: 'square', g: 0.09, cut: 2500 }); noise(o, t + 0.55, { f: 3000, q: 1, dur: 0.4, g: 0.08 }); }],
    event1: [1, (o, t) => { tone(o, t, { type: 'sine', f: 90, end: 30, dur: 0.35, g: 0.5 }); tone(o, t + 0.1, { type: 'sawtooth', f: 420, end: 32, dur: 1.3, g: 0.14, cut: 900 }); }],
    event2: [1, (o, t) => tune(o, t, [79, 83, 86, 0, 86, 83, 86], 0.09, { g: 0.2 })],
    event3: [1, (o, t) => { tone(o, t, { type: 'sawtooth', f: 311, dur: 0.22, g: 0.12, cut: 1600 }); tone(o, t, { type: 'sawtooth', f: 392, dur: 0.22, g: 0.12, cut: 1600 }); tone(o, t + 0.3, { type: 'sawtooth', f: 311, dur: 0.4, g: 0.12, cut: 1600 }); tone(o, t + 0.3, { type: 'sawtooth', f: 392, dur: 0.4, g: 0.12, cut: 1600 }); }],
    event4: [1, (o, t) => { for (let i = 0; i < 3; i++) { tone(o, t + i * 0.4, { f: 660, end: 990, dur: 0.18, g: 0.1, cut: 3000 }); tone(o, t + 0.2 + i * 0.4, { f: 990, end: 660, dur: 0.18, g: 0.1, cut: 3000 }); } }],
    // Transpalette de l'entrepôt : klaxon, moteur, choc, marche arrière
    horn: [1, (o, t) => { for (const d of [0, 0.28]) for (const f of [392, 494]) tone(o, t + d, { type: 'square', f, dur: 0.2, g: 0.09, cut: 1800 }); }],
    // Tournée : pneus, flash du radar, Klaxon de 38 tonnes
    tyres: [0.8, (o, t) => { noise(o, t, { f: 1500, end: 1050, q: 9, dur: 0.8, g: 0.3, attack: 0.1 }); tone(o, t, { type: 'sawtooth', f: 880, end: 720, dur: 0.7, g: 0.04, cut: 2200, attack: 0.1 }); }],
    camera: [0.5, (o, t) => { noise(o, t, { kind: 'highpass', f: 4500, dur: 0.06, g: 0.3 }); noise(o, t + 0.1, { kind: 'highpass', f: 3800, dur: 0.08, g: 0.24 }); tone(o, t + 0.12, { type: 'sine', f: 2400, end: 5200, dur: 0.9, g: 0.05, attack: 0.1 }); }],
    bighorn: [0.8, (o, t) => { for (const f of [147, 185, 220]) tone(o, t, { type: 'sawtooth', f, end: f * 0.985, dur: 0.75, g: 0.13, cut: 1500, attack: 0.03 }); noise(o, t, { kind: 'lowpass', f: 500, dur: 0.6, g: 0.14 }); }],
    truck: [1, (o, t) => { tone(o, t, { type: 'sawtooth', f: 70, end: 170, dur: 2.4, g: 0.16, cut: 700 }); noise(o, t, { f: 500, end: 900, q: 1, dur: 2.2, g: 0.08 }); }],
    crash: [0.5, (o, t) => { noise(o, t, { kind: 'lowpass', f: 900, dur: 0.45, g: 0.5 }); tone(o, t, { type: 'sine', f: 110, end: 38, dur: 0.4, g: 0.45 }); noise(o, t + 0.05, { f: 2600, q: 2, dur: 0.25, g: 0.15 }); }],
    wheels: [1, (o, t) => { noise(o, t, { f: 260, end: 700, q: 2, dur: 2, g: 0.2 }); for (let i = 0; i < 5; i++) tone(o, t + i * 0.32, { type: 'sine', f: 1500 + i % 2 * 300, end: 1900, dur: 0.12, g: 0.04 }); }],
    copier: [0.42, (o, t) => { noise(o, t, { f: 1900, end: 3400, q: 3, dur: 0.16, g: 0.13 }); tone(o, t + 0.18, { type: 'square', f: 130, dur: 0.12, g: 0.05, cut: 900 }); }],
    whistle: [0.5, (o, t) => { tone(o, t, { type: 'sine', f: 1300, end: 2300, dur: 0.5, g: 0.09 }); noise(o, t, { f: 5000, q: 1, dur: 0.5, g: 0.09 }); }],
    siren: [0.6, (o, t) => tone(o, t, { type: 'square', f: 520, end: 880, dur: 0.5, g: 0.07, cut: 2200 })],
    rush: [0.55, (o, t) => { noise(o, t, { f: 420, end: 600, q: 2, dur: 0.6, g: 0.16 }); tone(o, t, { type: 'sawtooth', f: 95, end: 105, dur: 0.6, g: 0.07, cut: 500 }); }],
    creak: [0.3, (o, t) => { tone(o, t, { type: 'sawtooth', f: 190, end: 120, dur: 0.25, g: 0.07, cut: 900 }); noise(o, t, { f: 1500, q: 5, dur: 0.12, g: 0.12 }); }],
    spin: [0.35, (o, t) => tone(o, t, { type: 'triangle', f: 210, end: 300, dur: 0.34, g: 0.09 })],
    coin: [0.5, (o, t) => { for (const [d, f] of [[0, 430], [0.02, 646]]) tone(o, t + d, { type: 'sawtooth', f, end: f * 0.55, dur: 0.5, g: 0.17, cut: 1700 }); noise(o, t, { f: 900, q: 2, dur: 0.3, g: 0.12 }); }],
    dice: [0.2, (o, t) => { for (let i = 0; i < 6; i++) noise(o, t + i * i * 0.028, { f: 2300 + i % 3 * 500, q: 6, dur: 0.05, g: 0.3 }); }],
    // Chambre froide
    // Musique d'ascenseur, la même qui ralentit et se dérègle, puis la clochette de l'arrivée.
    lounge: [1, (o, t) => { [72, 0, 76, 79, 0, 76, 74, 0, 71, 0, 74, 77, 0, 74, 72, 0].forEach((n, i) => { if (n) tone(o, t + i * 0.21, { f: NOTE(n), dur: 0.4, g: 0.1, type: 'triangle' }); if (i % 4 === 0) for (const c of i < 8 ? [48, 55, 64] : [47, 55, 62]) tone(o, t + i * 0.21, { f: NOTE(c), dur: 0.5, g: 0.06, type: 'sine' }); if (i % 2) noise(o, t + i * 0.21, { kind: 'highpass', f: 6500, dur: 0.04, g: 0.03 }); }); }],
    loungeSlow: [1, (o, t) => { let at = t; [72, 76, 79, 76, 74, 71].forEach((n, i) => { const f = NOTE(n) * 0.93 ** i; tone(o, at, { f, end: f * 0.86, dur: 0.45 + i * 0.12, g: 0.12, type: 'triangle' }); at += 0.22 * 1.28 ** i; }); }],
    ding: [0.3, (o, t) => { for (const [d, n] of [[0, 88], [0.22, 84]]) tone(o, t + d, { type: 'sine', f: NOTE(n), dur: 0.7, g: 0.2 }); }],
    button: [0.04, (o, t, n = 0) => { tone(o, t, { type: 'square', f: 900 + n * 70, dur: 0.05, g: 0.06 }); noise(o, t, { f: 2400, dur: 0.03, g: 0.1 }); }],
    powerdown: [1, (o, t) => tone(o, t, { type: 'square', f: 620, end: 90, dur: 0.6, g: 0.1, cut: 2000 })],
    stick: [0.2, (o, t) => { noise(o, t, { f: 700, end: 2600, q: 2, dur: 0.16, g: 0.24 }); tone(o, t, { type: 'sine', f: 220, end: 420, dur: 0.14, g: 0.16 }); }],
    portal: [0.5, (o, t) => { for (let i = 0; i < 3; i++) tone(o, t + i * 0.16, { type: 'square', f: 1760, dur: 0.1, g: 0.08, cut: 4200 }); }],
    freeze: [0.3, (o, t) => { tune(o, t, [96, 91, 88, 84, 79], 0.05, { type: 'sine', g: 0.14 }); noise(o, t, { kind: 'highpass', f: 5200, dur: 0.5, g: 0.12, attack: 0.1 }); }],
    ice: [0.12, (o, t) => { for (let i = 0; i < 5; i++) tone(o, t + i * 0.028, { type: 'triangle', f: 1700 + i * 7 % 4 * 520, dur: 0.12, g: 0.08 }); noise(o, t, { kind: 'highpass', f: 3200, dur: 0.24, g: 0.22 }); }],
    burnt: [0.5, (o, t) => { noise(o, t, { f: 1500, end: 700, q: 1, dur: 0.45, g: 0.14 }); for (let i = 0; i < 3; i++) noise(o, t + i * 0.13, { f: 2300, q: 6, dur: 0.05, g: 0.13 }); }],
    charge: [0.22, (o, t, n = 50) => tone(o, t, { type: 'sine', f: 440 + n * 6, end: 520 + n * 6, dur: 0.12, g: 0.07 })],
    wind: [0.5, (o, t) => noise(o, t, { f: 420 + Math.random() * 260, end: 760 + Math.random() * 300, q: 1.4, dur: 1.1, g: 0.2, attack: 0.4 })],
    // Arène : réveil, gong, portail, tic-tac
    ringing: [0.6, (o, t) => { for (let i = 0; i < 12; i++) tone(o, t + i * 0.055, { type: 'square', f: i % 2 ? 2350 : 1960, dur: 0.05, g: 0.07, cut: 6000 }); }],
    gong: [0.8, (o, t) => { for (const [k, g] of [[1, 0.34], [2.01, 0.14], [2.76, 0.1], [4.1, 0.05]]) tone(o, t, { type: 'sine', f: 131 * k, end: 129 * k, dur: 2.4 / k ** 0.4, g }); noise(o, t, { f: 900, dur: 0.08, g: 0.2 }); }],
    warp: [0.25, (o, t) => { tone(o, t, { type: 'sine', f: 180, end: 940, dur: 0.4, g: 0.17, attack: 0.05 }); noise(o, t, { f: 700, end: 3600, q: 2, dur: 0.45, g: 0.16, attack: 0.12 }); }],
    tick: [0.2, (o, t, n = 0) => { tone(o, t, { type: 'square', f: n ? 1500 : 1150, dur: 0.035, g: 0.14, cut: 5000 }); noise(o, t, { kind: 'highpass', f: 5000, dur: 0.02, g: 0.12 }); }],
    timestop: [1, (o, t) => { tone(o, t, { type: 'sawtooth', f: 520, end: 36, dur: 0.9, g: 0.16, cut: 1400 }); tone(o, t + 0.1, { type: 'sine', f: 98, dur: 1.8, g: 0.24 }); noise(o, t, { f: 2600, end: 140, dur: 0.8, g: 0.16 }); }],
    rewind: [1, (o, t) => { for (let i = 0; i < 9; i++) tone(o, t + i * 0.07, { type: 'triangle', f: 1500 - i * 130, end: 1900 - i * 130, dur: 0.07, g: 0.11 }); noise(o, t, { f: 3200, end: 500, q: 2, dur: 0.7, g: 0.14, attack: 0.2 }); }],
    // Caverne : rugissement, ronflement, écho du canard
    roar: [1, (o, t) => { for (const [f, d] of [[92, 0], [69, 0.02], [138, 0.05]]) { tone(o, t + d, { type: 'sawtooth', f, end: f * 1.5, dur: 0.5, g: 0.16, cut: 900, attack: 0.12 }); tone(o, t + 0.3 + d, { type: 'sawtooth', f: f * 1.5, end: f * 0.55, dur: 1.4, g: 0.2, cut: 760, attack: 0.05 }); } noise(o, t, { f: 380, end: 900, q: 0.8, dur: 1.7, g: 0.34, attack: 0.25 }); tone(o, t + 0.2, { type: 'sine', f: 64, end: 34, dur: 1.4, g: 0.4 }); }],
    snore: [1.4, (o, t) => { for (let i = 0; i < 9; i++) noise(o, t + i * 0.075, { f: 260 + i * 16, q: 4, dur: 0.07, g: 0.2 }); tone(o, t + 0.95, { type: 'sine', f: 760, end: 420, dur: 0.6, g: 0.05, attack: 0.15 }); }],
    echo: [0.8, (o, t) => { for (let i = 0; i < 4; i++) tone(o, t + i * 0.38, { type: 'sawtooth', f: 400 - i * 12, end: 250 - i * 8, dur: 0.17, g: 0.15 / (i + 1), cut: 1300 - i * 220 }); }],
    beep: [0.5, (o, t) => tone(o, t, { type: 'square', f: 1180, dur: 0.16, g: 0.05, cut: 3000 })],
    burn: [2, (o, t) => { noise(o, t, { f: 1800, q: 0.7, dur: 0.3, g: 0.16 }); noise(o, t + 0.08, { f: 4200, q: 2, dur: 0.1, g: 0.1 }); }],
    event5: [1, (o, t) => { for (let i = 0; i < 5; i++) tone(o, t + i * 0.11, { type: 'sine', f: 240 + i * 45, end: 380 + i * 50, dur: 0.09, g: 0.18 }); tune(o, t + 0.6, [72, 76, 79], 0.12, { g: 0.16 }); }],
    eventWin: [1, (o, t) => tune(o, t, [72, 76, 79, 84, 0, 84, 88], 0.09, { g: 0.22 })],
    eventLose: [1, (o, t) => tune(o, t, [64, 62, 59], 0.18, { g: 0.16 })],
    life: [0.5, (o, t) => tune(o, t, [72, 76, 79, 84, 79, 84], 0.08, { g: 0.2 })],
    boss: [1, (o, t, n = 0) => {
      noise(o, t, { kind: 'lowpass', f: 300, end: 900, dur: 0.9, g: 0.4, attack: 0.4 });
      for (const f of [55, 58, 82]) tone(o, t, { type: 'sawtooth', f: f * (1 + n * 0.06), end: f * 0.7, dur: 1.3, g: 0.15, cut: 700, attack: 0.1 });
      if (n === 0) for (let i = 0; i < 4; i++) quack(o, t + 0.35 + i * 0.2, 330 - i * 25); // Bruno arrive avec ses canards
    }],
    bossDown: [1, (o, t) => { noise(o, t, { kind: 'lowpass', f: 2200, end: 60, dur: 1.1, g: 0.5 }); tone(o, t, { type: 'sine', f: 150, end: 28, dur: 1, g: 0.5 }); tune(o, t + 0.3, [69, 73, 76, 81], 0.12, { g: 0.2 }); }],
    win: [2, (o, t) => { tune(o, t, [69, 69, 69, 73, 0, 71, 73, 76, 0, 81], 0.13, { type: 'square', g: 0.11, cut: 3500 }); tune(o, t, [45, 0, 45, 49, 0, 47, 49, 52, 0, 57], 0.13, { g: 0.24 }); for (const n of [69, 73, 76]) tone(o, t + 1.3, { type: 'triangle', f: NOTE(n), dur: 1.4, g: 0.12 }); }],
    lose: [2, (o, t) => { tune(o, t, [64, 63, 62, 61], 0.3, { type: 'sawtooth', g: 0.12, cut: 1100 }); tone(o, t + 1.2, { type: 'sawtooth', f: NOTE(45), end: NOTE(40), dur: 1.3, g: 0.16, cut: 800 }); }],
  };
  // Bruits très courts, donc peu audibles sous la musique : on les renforce.
  const LOUD = { label: 2.4, plane: 1.7, roll: 2, pop: 2.4, kill: 2, print: 2, shot: 2, xp: 2, hurt: 2, scan: 1.8, miss: 1.5, zap: 1.4, drop: 1.4, quack: 1.6, groan: 0.7, stick: 2.6, burnt: 2.2, charge: 2, powerdown: 1.6, wind: 1.5 };
  const last = {};
  function play(name, { vol = 1, pan = 0, n } = {}) {
    const [gap, make] = FX[name], t = ctx.currentTime;
    if (vol < 0.04 || voices > MAX_VOICES || t - (last[name] ?? -9) < gap) return false;
    last[name] = t;
    const g = ctx.createGain(), p = ctx.createStereoPanner(); g.gain.value = vol * (LOUD[name] ?? 1); p.pan.value = pan; g.connect(p).connect(sfx);
    make(g, t + 0.005, n);
    setTimeout(() => { g.disconnect(); p.disconnect(); }, 3500);
    return true;
  }

  // --- Musique : une boucle de quatre mesures, écrite pour le jeu -------------
  // calm : basse, petites notes et cliquetis de clavier. boss : plus rapide, batterie et riff.
  const ROOTS = [45, 41, 38, 40], CHORDS = [[57, 60, 64, 67], [57, 60, 65, 69], [57, 62, 65, 69], [56, 59, 62, 64]];
  const BASS = [0, 9, 9, 0, 9, 9, 12, 9, 0, 9, 9, 7, 9, 9, 10, 9], ARP = [0, 9, 1, 9, 2, 9, 9, 3, 9, 2, 9, 1, 9, 9, 2, 9]; // 9 : silence
  const RIFF = [12, null, 12, 15, null, 12, null, 11, 12, null, 18, null, 17, 15, 12, 11];
  const song = { mode: 'off', step: 0, next: 0, level: 0 };
  function beat(t, step, m) {
    const bar = (step >> 4) % 4, s = step & 15, root = ROOTS[bar], chord = CHORDS[bar], len = 60 / m.bpm / 4;
    if (song.mode === 'calm') {
      if (BASS[s] !== 9) tone(music, t, { type: 'triangle', f: NOTE(root + BASS[s]), dur: len * 2.4, g: 0.34 });
      if (ARP[s] !== 9) tone(music, t, { type: 'square', f: NOTE(chord[ARP[s]] + 12), dur: len * 2, g: 0.05, cut: 2200 });
      if ((s * 7 + bar) % 5 < 2) noise(music, t, { f: s % 4 ? 3400 : 2300, q: 4, dur: 0.028, g: 0.11 }); // clavier d'ordinateur
      if (s === 14 && bar === 3) tone(music, t, { type: 'sine', f: 2093, dur: 0.35, g: 0.06 }); // sonnette de fin de ligne
      if (song.level > 0 && s % 8 === 0) kick(t, 0.32);
      if (song.level > 0 && s % 8 === 4) noise(music, t, { kind: 'highpass', f: 2500, dur: 0.09, g: 0.1 });
      if (song.level > 1 && s % 2 === 0) noise(music, t, { kind: 'highpass', f: 7000, dur: 0.03, g: 0.07 });
      return;
    }
    const up = m.up ?? 0;
    if (s % 4 === 0) kick(t, 0.6);
    if (s % 8 === 4) { noise(music, t, { f: 1800, q: 0.7, dur: 0.15, g: 0.32 }); tone(music, t, { type: 'triangle', f: 210, end: 120, dur: 0.1, g: 0.2 }); }
    noise(music, t, { kind: 'highpass', f: 7500, dur: s % 4 === 2 ? 0.07 : 0.025, g: 0.09 });
    tone(music, t, { type: 'sawtooth', f: NOTE(root + up + (s % 8 === 6 ? 12 : 0)), dur: len * 1.3, g: 0.22, cut: 620 });
    if (RIFF[s] !== null) tone(music, t, { type: 'square', f: NOTE(45 + 12 + up + RIFF[s]), dur: len * 1.6, g: 0.075, cut: 2600 });
    if (s === 0 || s === 6) for (const n of chord.slice(0, 3)) tone(music, t, { type: 'sawtooth', f: NOTE(n + up), dur: len * 3, g: 0.06, cut: 1700 });
  }
  const kick = (t, g) => tone(music, t, { type: 'sine', f: 150, end: 42, dur: 0.16, g });
  const MODES = { calm: { bpm: 104 }, boss: { bpm: 148 }, final: { bpm: 160, up: 3 } };
  function schedule(ahead = 0.18) {
    const m = MODES[song.mode];
    if (!m) return;
    if (song.next < ctx.currentTime) song.next = ctx.currentTime + 0.05;
    while (song.next < ctx.currentTime + ahead) { beat(song.next, song.step++, m); song.next += 60 / m.bpm / 4; }
  }
  return {
    play, schedule,
    // level : 0 à 2, la musique calme s'étoffe au fil des vagues.
    setMusic(mode, level = 0) { song.level = level; if (song.mode === mode) return; song.mode = mode; song.step = 0; song.next = ctx.currentTime + (MODES[mode]?.bpm > 140 ? 0.5 : 0.1); },
    setMuffled(on) { muffle.frequency.setTargetAtTime(on ? 420 : 16000, ctx.currentTime, 0.12); },
    setVolume(v, withMusic) { out.gain.setTargetAtTime(v ** 1.5 * 3, ctx.currentTime, 0.02); music.gain.setTargetAtTime(withMusic ? MUSIC : 0, ctx.currentTime, 0.05); },
    names: Object.keys(FX), get mode() { return song.mode; },
  };
}
