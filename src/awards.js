// Bilan de fin de partie : ce que l'on compte pour chaque joueur, et les titres qui en découlent.
export const STATS = [
  { key: 'kills', label: 'Zombies' },
  { key: 'damage', label: 'Dégâts' },
  { key: 'boss', label: 'Dégâts aux boss' },
  { key: 'revives', label: 'Relevés' },
  { key: 'downs', label: 'À terre' },
  { key: 'notes', label: 'Post-it' },
  { key: 'donuts', label: 'Donuts' },
  { key: 'taken', label: 'Dégâts reçus' },
];
export const noStats = () => ({ damage: 0, boss: 0, revives: 0, downs: 0, notes: 0, donuts: 0, taken: 0 });

// least : le titre va à la plus petite valeur.
export const TITLES = [
  { name: 'Employé du mois', stat: 'kills', why: 'le plus de zombies éliminés' },
  { name: 'Tueur de réunions', stat: 'boss', why: 'le plus de dégâts aux boss' },
  { name: 'Sauveteur secouriste du travail', stat: 'revives', why: 'le plus de collègues relevés' },
  { name: 'En arrêt maladie', stat: 'downs', why: 'le plus souvent à terre' },
  { name: 'Collectionneur de post-it', stat: 'notes', why: 'le plus de post-it ramassés' },
  { name: 'Pause goûter', stat: 'donuts', why: 'le plus de donuts mangés' },
  { name: 'Zéro accident du travail', stat: 'taken', why: 'le moins de dégâts reçus', least: true },
  { name: 'En télétravail', stat: 'kills', why: 'le moins de zombies éliminés', least: true },
];

// rows : un objet par joueur, avec toutes les valeurs de STATS. Renvoie la liste des titres de chacun, dans le même ordre.
// Seul, il n'y a personne à qui se comparer. À égalité, le titre va à celui qui en a le moins.
export function award(rows) {
  const won = rows.map(() => []);
  if (rows.length < 2) return won;
  for (const t of TITLES) {
    const all = rows.map(r => r[t.stat]), best = t.least ? Math.min(...all) : Math.max(...all);
    if (all.every(v => v === best) || (!t.least && !best)) continue; // tout le monde pareil, ou personne ne l'a fait
    const tied = rows.map((_, i) => i).filter(i => all[i] === best).sort((a, b) => won[a].length - won[b].length);
    won[tied[0]].push(t);
  }
  return won;
}
