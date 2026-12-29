// Lancer de dé à vingt faces pour l'objet unique : chacun lance le sien, le plus gros score l'emporte.
// Le jeu est en pause pendant ce temps, quinze secondes au plus comme pour le choix des cartes.
// En cas d'égalité, seuls les ex æquo relancent, une seule fois : ensuite le hasard tranche.
export const DICE = { faces: 20, wait: 6, again: 2, look: 1.7, win: 3.5 };

export function openDice(g, item = 1) { // item : numéro de l'objet (relics.js)
  const team = [...g.players.values()].filter(p => !p.dead).map(p => p.id);
  if (!team.length) return;
  g.dice = { in: team, rolls: new Map(), left: DICE.wait, look: DICE.look, round: 1, win: null, item };
  if (team.length === 1) { g.dice.win = team[0]; g.dice.left = DICE.win; } // seul : l'objet est pour lui
}

export function roll(g, id) {
  const d = g.dice;
  if (d && d.win === null && d.in.includes(id) && !d.rolls.has(id)) d.rolls.set(id, 1 + ((g.random() * DICE.faces) | 0));
}

export function stepDice(g, dt) {
  const d = g.dice;
  d.in = d.in.filter(id => g.players.has(id)); // parti en plein lancer
  if (!d.in.length || (d.win !== null && !g.players.has(d.win))) { g.dice = null; return; }
  if (d.win !== null) { if ((d.left -= dt) <= 0) { const p = g.players.get(d.win); g.dice = null; g.prize(p, d.item); } return; }
  if ((d.left -= dt) <= 0) for (const id of d.in) roll(g, id);
  if (!d.in.every(id => d.rolls.has(id)) || (d.look -= dt) > 0) return; // on laisse le dernier dé s'arrêter
  const best = Math.max(...d.in.map(id => d.rolls.get(id))), top = d.in.filter(id => d.rolls.get(id) === best);
  if (top.length === 1 || d.round > 1) { d.win = top[(g.random() * top.length) | 0]; d.left = DICE.win; return; }
  d.in = top; for (const id of top) d.rolls.delete(id);
  d.left = DICE.again; d.look = DICE.look; d.round++;
}

// [secondes restantes, manche, gagnant, [[joueur, score, encore en lice]…], objet]
export const diceView = (g, d) => d ? [Math.ceil(d.left), d.round, d.win, [...g.players.values()].filter(p => !p.dead).map(p => [p.id, d.rolls.get(p.id) ?? 0, d.in.includes(p.id) ? 1 : 0]), d.item] : undefined;
