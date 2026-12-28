// Classement des meilleures parties, gardé sur le PC de l'hôte dans un fichier à part du programme :
// remplacer le .exe par une nouvelle version ne l'efface donc pas.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import os from 'node:os';
import { MAPS } from './maps.js';
import { LEVELS } from './levels.js';
import { VERSION } from './shared.js';

const TOP = 10;

export const recordsFile = (env = process.env, home = os.homedir()) => env.APPDATA ? join(env.APPDATA, 'OpenSpaceSurvivor', 'classement.json') : join(home, '.openspace-survivor', 'classement.json');

// Une partie gagnée passe devant une partie perdue, puis la difficulté compte. Ensuite : la plus rapide des victoires, ou la plus longue résistance.
const rankOf = r => LEVELS.findIndex(l => l.key === r.level);
export const compare = (a, b) => b.won - a.won || rankOf(b) - rankOf(a) || (a.won ? a.time - b.time : b.wave - a.wave || b.time - a.time) || b.kills - a.kills;

const valid = r => r && typeof r === 'object' && typeof r.map === 'string' && typeof r.level === 'string' && Array.isArray(r.names) && r.names.length > 0 && r.names.every(n => typeof n === 'string')
  && typeof r.won === 'boolean' && [r.time, r.wave, r.kills].every(Number.isFinite);
// Une équipe, ce sont les mêmes noms, dans n'importe quel ordre.
const teamOf = r => JSON.stringify([r.map, r.names.map(n => n.toLowerCase()).sort()]);

export class Records {
  constructor(file = null) { this.file = file; this.arena = false; this.games = this.read(); } // sans fichier, le classement ne vit que le temps du programme

  read() {
    if (!this.file || !existsSync(this.file)) return this.games ?? [];
    try { const { games, caverne } = JSON.parse(readFileSync(this.file, 'utf8')); this.arena ||= caverne === true; if (Array.isArray(games)) return games.filter(valid); } catch { /* fichier abîmé */ }
    // On met le fichier illisible de côté plutôt que de l'écraser.
    try { renameSync(this.file, this.file + '.abime'); } catch { /* il sera remplacé */ }
    return this.games ?? [];
  }

  write() {
    if (!this.file) return;
    try {
      mkdirSync(dirname(this.file), { recursive: true });
      writeFileSync(this.file + '.tmp', JSON.stringify({ games: this.games, caverne: this.arena }, null, 1));
      renameSync(this.file + '.tmp', this.file); // remplacement d'un coup : une coupure ne laisse pas un fichier à moitié écrit
    } catch (e) { console.error("  Le classement n'a pas pu être enregistré :", e.message); }
  }

  // La caverne est finie : l'arène du Maître du Temps reste ouverte sur ce PC.
  unlock() { if (this.arena) return; this.games = this.read(); this.arena = true; this.write(); }

  // Meilleures parties d'une carte, en solo ou en équipe. Chaque équipe n'y figure qu'une fois.
  top(map, solo) { return this.games.filter(r => r.map === map && (r.names.length === 1) === solo).sort(compare).slice(0, TOP); }

  list() { return MAPS.flatMap(m => [...this.top(m.key, true), ...this.top(m.key, false)]); }

  // Ajoute une partie. Renvoie sa place si c'est le record de l'équipe, et l'ancien record s'il y en avait un.
  add(game) {
    this.games = this.read(); // une autre fenêtre du jeu a pu écrire entre-temps
    const r = { ...game, version: VERSION, date: new Date().toISOString().slice(0, 10) }, team = teamOf(r), old = this.games.find(o => teamOf(o) === team);
    if (old && compare(old, r) <= 0) return { place: 0, best: old };
    this.games = [...this.games.filter(o => o !== old), r];
    this.write();
    return { place: this.top(r.map, r.names.length === 1).indexOf(r) + 1, best: old ?? null };
  }
}
