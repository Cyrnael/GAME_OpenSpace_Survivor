// Salle de jeu : relie des connexions à la simulation. Une connexion est une
// simple fonction send(texte) ; le moyen de transport (réseau local aujourd'hui,
// Internet plus tard) reste dans server.js.
import { Game } from './sim.js';
import { MAX_PLAYERS, COLORS, TICK, VERSION } from './shared.js';
import { validJob } from './jobs.js';
import { MAPS, ARENA, validMap } from './maps.js';
import { LEVELS, validLevel } from './levels.js';
import { STATS } from './awards.js';
import { roll } from './dice.js';
import { TALES, FINALES } from './story.js';
import { cleanCode } from './code.js';

// Accueil : dirige chaque connexion vers la partie commune, ou vers une partie solo rien que pour elle.
export class Hall {
  constructor(records = null) { this.records = records; this.multi = new Room(false, true, records); this.onMulti = null; } // appelé quand l'hôte ouvre la partie sur le réseau local

  // via : « host » sur le PC de l'hôte, « lan » depuis le réseau local, « net » depuis internet, relié par la page de l'hôte.
  connect(send, via = 'host') { return { send, via, room: null, member: null }; }

  receive(c, text) {
    let msg;
    try { msg = JSON.parse(text); } catch { return; }
    if (!msg || typeof msg !== 'object') return;
    if (!c.room) {
      if (msg.t !== 'join') return;
      const solo = msg.mode === 'solo' && c.via !== 'net'; // d'internet, on ne rejoint que la partie commune
      if (c.via === 'host' && !solo && msg.mode !== 'online') { if (this.multi.net) this.multi.link(null); this.onMulti?.(); }
      c.room = solo ? new Room(true, true, this.records) : this.multi;
      c.member = c.room.connect(c.send, c.via);
    } else if (msg.t === 'door') { if (c.via === 'host' && c.room === this.multi) this.multi.link(this.door(msg.net)); return; }
    c.room.receive(c.member, msg);
  }

  // État de la partie en ligne, annoncé par la page de l'hôte : c'est elle qui relie les invités.
  door(net) {
    if (net?.state === 'ready') return { state: 'ready', code: cleanCode(net.code) };
    if (net?.state === 'error') return { state: 'error', text: String(net.text ?? '').slice(0, 200) };
    return net?.state === 'open' ? { state: 'open' } : null;
  }

  disconnect(c) {
    if (!c.room) return;
    c.room.disconnect(c.member);
    if (c.room.solo) c.room.close();
  }
}

// Discussion de la salle d'attente : longueur d'un message, messages gardés pour les suivants, et rythme maximal par joueur.
export const CHAT = { long: 160, keep: 50, burst: 8, every: 5000 };
// Votes à plusieurs, retour au menu ou pause : durée, et attente après un refus avant de pouvoir redemander la même chose.
// back : après le vote de reprise, le temps de reposer les mains sur le clavier.
export const VOTE = { time: 20, wait: 20, back: 3 };

// L'arène du Maître du Temps s'ouvre une fois Gryzzly battu dans sa caverne, sur ce PC. Les autres cartes sont toujours ouvertes.
export const arenaOpen = records => !!records?.arena;

export class Room {
  constructor(solo = false, story = false, records = null) {
    this.solo = solo;
    this.records = records; // classement de l'hôte, s'il y en a un
    this.ranked = null; // place de la dernière partie dans ce classement
    this.story = story;
    this.paused = false;
    this.rest = null; // pause à plusieurs : { yes: joueurs qui veulent reprendre, end: instant de la reprise une fois décidée }
    this.game = new Game();
    this.next = { map: this.game.map, hard: this.game.hard }; // carte et difficulté de la prochaine partie
    this.urls = [];
    this.net = null; // partie en ligne : son état, puis son code
    this.members = new Map();
    this.nextId = 1;
    this.last = performance.now();
    this.acc = 0;
    this.told = new Set(); // cartes dont l'introduction a déjà été montrée
    this.intro = null; // scène d'introduction : { from: instant de départ, skip: joueurs qui l'ont passée }
    this.outro = null; // cinématique de victoire, sur les cartes qui en ont une
    this.vote = null; // vote en cours à plusieurs : { what: 'leave' ou 'pause', by, end, yes, no }
    this.voteAt = { leave: 0, pause: 0 };
    this.chat = []; // discussion : [numéro du joueur, nom, couleur, texte]
    this.ticks = 0; // horloge du jeu, envoyée aux joueurs pour un affichage régulier
    this.timer = setInterval(() => this.update(), 1000 / 60);
  }

  close() { clearInterval(this.timer); }

  connect(send, via = 'host') { const m = { id: this.nextId++, send, via, joined: false, ready: false, said: [] }; this.members.set(m.id, m); return m; }

  disconnect(m) {
    this.members.delete(m.id); this.intro?.skip.delete(m.id); this.outro?.skip.delete(m.id); this.vote?.yes.delete(m.id); this.vote?.no.delete(m.id); this.rest?.yes.delete(m.id);
    if (m.joined) { this.game.removePlayer(m.id); if (!this.game.players.size) this.chat = []; this.roster(); }
  }

  receive(m, msg) {
    if (msg.t === 'join' && !m.joined) {
      if (this.game.players.size >= MAX_PLAYERS) return m.send(JSON.stringify({ t: 'full' }));
      const used = new Set([...this.game.players.values()].map(p => p.color));
      const name = String(msg.name ?? '').trim().slice(0, 14) || `Employé ${m.id}`;
      this.game.addPlayer(m.id, name, COLORS.findIndex((_, i) => !used.has(i)), validJob(msg.job));
      m.joined = true;
      if (this.game.players.size === 1) { this.plan('map', this.mapFor(msg.map)); this.plan('hard', validLevel(msg.hard)); } // le premier arrivé propose sa carte et sa difficulté
      // Les pages d'avant la 0.7.1 ne savent pas se recharger seules : on affiche la consigne à la place de l'adresse.
      const urls = m.via === 'net' ? [] : msg.v ? this.urls : ['Nouvelle version : recharge cette page (touche F5)'];
      m.send(JSON.stringify({ t: 'you', id: m.id, urls, solo: this.solo, v: VERSION }));
      if (!this.solo) { m.send(JSON.stringify({ t: 'net', net: this.net })); m.send(JSON.stringify({ t: 'chat', all: this.chat })); }
      if (this.solo) this.start();
      this.roster();
    } else if (!m.joined) return;
    else if (msg.t === 'move') { this.game.setInput(m.id, msg.x, msg.y, msg.j, msg.e); if (this.game.fps) this.game.setAim(m.id, msg.a, msg.f, msg.j); }
    else if (msg.t === 'pick' && !this.paused) this.game.pick(m.id, msg.i);
    else if (msg.t === 'style' && !this.paused) this.game.dress(m.id, msg.i);
    else if (msg.t === 'roll' && !this.paused) roll(this.game, m.id);
    else if (msg.t === 'ready' && this.game.phase !== 'play') { m.ready = msg.on === true; this.roster(); }
    else if (msg.t === 'job' && this.game.phase !== 'play') { this.game.players.get(m.id).job = validJob(msg.job); this.roster(); }
    else if (msg.t === 'map' && this.game.phase !== 'play') { this.plan('map', this.mapFor(msg.map)); this.roster(); }
    else if (msg.t === 'hard' && this.game.phase !== 'play') { this.plan('hard', validLevel(msg.hard)); this.roster(); }
    else if (msg.t === 'say' && !this.solo && this.game.phase !== 'play') this.say(m, msg.text);
    else if (msg.t === 'start') this.start();
    else if (msg.t === 'skip') (this.intro ?? this.outro)?.skip.add(m.id);
    else if (msg.t === 'leave') this.ask(m, 'leave');
    else if (msg.t === 'vote') this.cast(m, msg.yes === true);
    else if (msg.t === 'pause' && this.solo) this.paused = msg.on === true && this.game.phase === 'play' && !this.intro;
    else if (msg.t === 'pause') this.rest ? this.wake(m, msg.on !== true) : msg.on === true && this.ask(m, 'pause');
  }

  // La partie en ligne a changé d'état : toute la salle le voit, et chacun peut inviter.
  link(net) { this.net = net; this.broadcast({ t: 'net', net }); }

  mapFor(n) { n = validMap(n); return n === ARENA && !arenaOpen(this.records) ? 0 : n; }

  // Choix pour la prochaine partie. Sur l'écran de fin, la partie finie garde sa carte et sa difficulté : son résumé et sa cinématique en dépendent.
  plan(what, n) { this.next[what] = n; if (this.game.phase !== 'over') this.game[what] = n; }

  // Un message de la discussion part vers toute la salle. Le nom est gardé avec lui : son auteur peut quitter la partie.
  say(m, text, now = performance.now()) {
    text = String(text ?? '').replace(/\s+/g, ' ').trim().slice(0, CHAT.long);
    m.said = m.said.filter(t => now - t < CHAT.every);
    if (!text || m.said.length >= CHAT.burst) return;
    m.said.push(now);
    const p = this.game.players.get(m.id), line = [m.id, p.name, p.color, text];
    this.chat = [...this.chat, line].slice(-CHAT.keep);
    this.broadcast({ t: 'chat', line });
  }

  // En multijoueur, tout le monde doit avoir coché « Prêt ».
  start() {
    const joined = [...this.members.values()].filter(m => m.joined);
    if (this.game.phase === 'play' || (!this.solo && !joined.every(m => m.ready))) return;
    for (const m of joined) m.ready = false;
    Object.assign(this.game, this.next); this.game.start(); this.ranked = null; this.outro = null;
    if (this.story && TALES[this.game.map] && !this.told.has(this.game.map)) this.intro = { from: this.ticks, skip: new Set() };
    this.told.add(this.game.map); // une seule fois par carte : « Rejouer » repart directement
    this.roster();
  }

  // Retour au menu ou pause à plusieurs : la majorité des joueurs présents doit dire oui avant la fin du temps.
  ask(m, what) {
    if (this.solo || this.game.phase !== 'play' || this.intro) return;
    if (this.vote?.what === what) return this.cast(m, true); // déjà proposé par un collègue : c'est un oui
    if (this.vote || this.ticks < this.voteAt[what]) return m.send(JSON.stringify({ t: 'wait', left: this.vote ? 0 : Math.ceil((this.voteAt[what] - this.ticks) * TICK) }));
    this.vote = { what, by: m.id, end: this.ticks + VOTE.time / TICK, yes: new Set([m.id]), no: new Set() };
    this.count();
  }

  cast(m, yes) {
    if (!this.vote) return;
    this.vote.yes.delete(m.id); this.vote.no.delete(m.id);
    (yes ? this.vote.yes : this.vote.no).add(m.id);
    this.count();
  }

  // Pendant la pause, chacun dit s'il veut reprendre. Ce vote-là n'a pas de fin : la pause dure tant que la majorité n'est pas d'accord.
  wake(m, yes) {
    if (this.rest.end) return;
    if (yes) this.rest.yes.add(m.id); else this.rest.yes.delete(m.id);
    this.count();
  }

  count() {
    const v = this.vote, r = this.rest, all = this.joined().length;
    if (this.game.phase !== 'play') { this.vote = null; if (r) this.resume(); return; }
    if (r && !r.end && r.yes.size > all / 2) r.end = this.ticks + VOTE.back / TICK;
    if (r?.end && this.ticks >= r.end) this.resume();
    if (!v) return;
    if (v.yes.size > all / 2) { if (v.what === 'leave') return this.disband(); this.vote = null; this.paused = true; this.rest = { yes: new Set(), end: 0 }; return; }
    if (v.no.size < all / 2 && this.ticks < v.end) return;
    this.vote = null; this.voteAt[v.what] = this.ticks + VOTE.wait / TICK;
    this.broadcast({ t: 'stay', what: v.what });
  }

  resume() { this.rest = null; this.paused = false; }

  // Tout le monde rentre au menu ; la salle redevient libre pour une nouvelle partie.
  disband() {
    this.vote = null; this.resume(); this.chat = []; this.broadcast({ t: 'menu' });
    for (const m of this.joined()) { m.joined = m.ready = false; this.game.removePlayer(m.id); }
  }

  joined() { return [...this.members.values()].filter(m => m.joined); }

  // L'introduction dure jusqu'au bout, ou jusqu'à ce que tous les joueurs l'aient passée.
  telling() {
    if (!this.intro) return false;
    if ((this.ticks - this.intro.from) * TICK < TALES[this.game.map].time && !this.joined().every(m => this.intro.skip.has(m.id))) return true;
    this.intro = null; return false;
  }

  // Une victoire peut se terminer par une cinématique, que l'on passe de la même façon.
  ending() {
    const film = FINALES[this.game.map]; if (!film || this.game.phase !== 'over' || !this.game.won) { this.outro = null; return; }
    this.outro ??= { from: this.ticks, skip: new Set(), over: !this.story };
    if ((this.ticks - this.outro.from) * TICK >= film.time || this.joined().every(m => this.outro.skip.has(m.id))) this.outro.over = true;
  }

  roster() {
    this.broadcast({ t: 'r', arena: arenaOpen(this.records), map: this.game.map, hard: this.game.hard, next: [this.next.map, this.next.hard], p: [...this.game.players.values()].map(p => [p.id, p.name, p.color, this.members.get(p.id)?.ready ? 1 : 0, p.job]) });
  }

  // Fin de partie : le résultat entre au classement, une seule fois.
  rank(end) {
    if (!this.records || this.ranked || end.phase !== 'over' || !end.board?.length) return;
    const kills = 4 + STATS.findIndex(s => s.key === 'kills');
    this.ranked = this.records.add({
      map: MAPS[this.game.map].key, level: LEVELS[this.game.hard].key, names: end.board.map(p => p[1]),
      won: end.won, wave: MAPS[this.game.map].arena ? 100 - (end.boss?.[1] ?? 0) : end.wave, // dans l'arène : part de la vie du boss déjà enlevée
      time: end.time, kills: end.board.reduce((n, p) => n + p[kills], 0),
    });
    this.broadcast({ t: 'rank', ...this.ranked });
  }

  broadcast(o) {
    const s = JSON.stringify(o);
    for (const m of this.members.values()) if (m.joined) m.send(s);
  }

  update() {
    const now = performance.now();
    this.acc = Math.min(this.acc + (now - this.last) / 1000, 0.25);
    this.last = now;
    let stepped = false;
    while (this.acc >= TICK) { if (!this.paused && !this.telling()) this.game.step(TICK); this.acc -= TICK; this.ticks++; stepped = true; }
    if (stepped) this.count();
    const v = this.vote, r = this.rest;
    if (!stepped || !this.game.players.size) return;
    if (this.game.tamed) { this.game.tamed = false; if (this.records && !this.records.arena) { this.records.unlock(); this.roster(); this.broadcast({ t: 'arena' }); } }
    this.ending(); const film = f => f && !f.over ? [f.from, f.skip.size, this.joined().length, [...f.skip]] : undefined, state = this.game.snapshot();
    this.broadcast({ ...state, n: this.ticks, intro: film(this.intro), outro: film(this.outro), paused: this.paused, vote: v ? [v.by, Math.ceil((v.end - this.ticks) * TICK), [...v.yes], [...v.no], this.joined().length, v.what] : undefined, rest: r ? [[...r.yes], this.joined().length, r.end ? Math.ceil((r.end - this.ticks) * TICK) : 0] : undefined });
    this.rank(state);
  }
}
