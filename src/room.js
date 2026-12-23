// Salle de jeu : relie des connexions à la simulation. Une connexion est une
// simple fonction send(texte) ; le moyen de transport (réseau local aujourd'hui,
// Internet plus tard) reste dans server.js.
import { Game } from './sim.js';
import { MAX_PLAYERS, COLORS } from './shared.js';

const TICK = 1 / 30;

export class Room {
  constructor(urls = []) {
    this.game = new Game();
    this.urls = urls;
    this.members = new Map();
    this.nextId = 1;
    this.last = performance.now();
    this.acc = 0;
    this.timer = setInterval(() => this.update(), 1000 / 60);
  }

  close() { clearInterval(this.timer); }

  connect(send) { const m = { id: this.nextId++, send, joined: false }; this.members.set(m.id, m); return m; }

  disconnect(m) {
    this.members.delete(m.id);
    if (m.joined) { this.game.removePlayer(m.id); this.roster(); }
  }

  receive(m, text) {
    let msg;
    try { msg = JSON.parse(text); } catch { return; }
    if (!msg || typeof msg !== 'object') return;
    if (msg.t === 'join' && !m.joined) {
      if (this.game.players.size >= MAX_PLAYERS) return m.send(JSON.stringify({ t: 'full' }));
      const used = new Set([...this.game.players.values()].map(p => p.color));
      const name = String(msg.name ?? '').trim().slice(0, 14) || `Employé ${m.id}`;
      this.game.addPlayer(m.id, name, COLORS.findIndex((_, i) => !used.has(i)));
      m.joined = true;
      m.send(JSON.stringify({ t: 'you', id: m.id, urls: this.urls }));
      this.roster();
    } else if (msg.t === 'move' && m.joined) this.game.setInput(m.id, msg.x, msg.y);
    else if (msg.t === 'pick' && m.joined) this.game.pick(m.id, msg.i);
    else if (msg.t === 'start' && m.joined) this.game.start();
  }

  roster() {
    this.broadcast({ t: 'r', p: [...this.game.players.values()].map(p => [p.id, p.name, p.color]) });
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
    while (this.acc >= TICK) { this.game.step(TICK); this.acc -= TICK; stepped = true; }
    if (stepped && this.game.players.size) this.broadcast(this.game.snapshot());
  }
}
