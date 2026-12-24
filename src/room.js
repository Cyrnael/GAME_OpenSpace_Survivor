// Salle de jeu : relie des connexions à la simulation. Une connexion est une
// simple fonction send(texte) ; le moyen de transport (réseau local aujourd'hui,
// Internet plus tard) reste dans server.js.
import { Game } from './sim.js';
import { MAX_PLAYERS, COLORS, TICK, VERSION } from './shared.js';
import { validJob } from './jobs.js';
import { validMap } from './maps.js';

// Accueil : dirige chaque connexion vers la partie commune, ou vers une partie solo rien que pour elle.
export class Hall {
  constructor() { this.multi = new Room(); }

  connect(send) { return { send, room: null, member: null }; }

  receive(c, text) {
    let msg;
    try { msg = JSON.parse(text); } catch { return; }
    if (!msg || typeof msg !== 'object') return;
    if (!c.room) {
      if (msg.t !== 'join') return;
      c.room = msg.mode === 'solo' ? new Room(true) : this.multi;
      c.member = c.room.connect(c.send);
    }
    c.room.receive(c.member, msg);
  }

  disconnect(c) {
    if (!c.room) return;
    c.room.disconnect(c.member);
    if (c.room.solo) c.room.close();
  }
}

export class Room {
  constructor(solo = false) {
    this.solo = solo;
    this.paused = false;
    this.game = new Game();
    this.urls = [];
    this.members = new Map();
    this.nextId = 1;
    this.last = performance.now();
    this.acc = 0;
    this.ticks = 0; // horloge du jeu, envoyée aux joueurs pour un affichage régulier
    this.timer = setInterval(() => this.update(), 1000 / 60);
  }

  close() { clearInterval(this.timer); }

  connect(send) { const m = { id: this.nextId++, send, joined: false, ready: false }; this.members.set(m.id, m); return m; }

  disconnect(m) {
    this.members.delete(m.id);
    if (m.joined) { this.game.removePlayer(m.id); this.roster(); }
  }

  receive(m, msg) {
    if (msg.t === 'join' && !m.joined) {
      if (this.game.players.size >= MAX_PLAYERS) return m.send(JSON.stringify({ t: 'full' }));
      const used = new Set([...this.game.players.values()].map(p => p.color));
      const name = String(msg.name ?? '').trim().slice(0, 14) || `Employé ${m.id}`;
      this.game.addPlayer(m.id, name, COLORS.findIndex((_, i) => !used.has(i)), validJob(msg.job));
      m.joined = true;
      if (this.game.players.size === 1) this.game.map = validMap(msg.map); // le premier arrivé propose sa carte
      // Les pages d'avant la 0.7.1 ne savent pas se recharger seules : on affiche la consigne à la place de l'adresse.
      const urls = msg.v ? this.urls : ['Nouvelle version : recharge cette page (touche F5)'];
      m.send(JSON.stringify({ t: 'you', id: m.id, urls, solo: this.solo, v: VERSION }));
      if (this.solo) this.start();
      this.roster();
    } else if (!m.joined) return;
    else if (msg.t === 'move') this.game.setInput(m.id, msg.x, msg.y);
    else if (msg.t === 'pick' && !this.paused) this.game.pick(m.id, msg.i);
    else if (msg.t === 'ready' && this.game.phase !== 'play') { m.ready = msg.on === true; this.roster(); }
    else if (msg.t === 'job' && this.game.phase !== 'play') { this.game.players.get(m.id).job = validJob(msg.job); this.roster(); }
    else if (msg.t === 'map' && this.game.phase !== 'play') { this.game.map = validMap(msg.map); this.roster(); }
    else if (msg.t === 'start') this.start();
    else if (msg.t === 'pause' && this.solo) this.paused = msg.on === true && this.game.phase === 'play';
  }

  // En multijoueur, tout le monde doit avoir coché « Prêt ».
  start() {
    const joined = [...this.members.values()].filter(m => m.joined);
    if (this.game.phase === 'play' || (!this.solo && !joined.every(m => m.ready))) return;
    for (const m of joined) m.ready = false;
    this.game.start();
    this.roster();
  }

  roster() {
    this.broadcast({ t: 'r', map: this.game.map, p: [...this.game.players.values()].map(p => [p.id, p.name, p.color, this.members.get(p.id)?.ready ? 1 : 0, p.job]) });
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
    while (this.acc >= TICK) { if (!this.paused) this.game.step(TICK); this.acc -= TICK; this.ticks++; stepped = true; }
    if (stepped && this.game.players.size) this.broadcast({ ...this.game.snapshot(), n: this.ticks, paused: this.paused });
  }
}
