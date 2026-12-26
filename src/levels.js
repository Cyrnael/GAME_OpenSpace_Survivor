// Les trois niveaux de difficulté, choisis avant la partie. Partagé avec le navigateur pour les textes.
// health : vie des zombies et des boss ; harm : dégâts reçus. Le CDI est la référence de tous les réglages du jeu.
export const LEVELS = [
  { key: 'stagiaire', name: 'Stagiaire', text: 'Pour découvrir', health: 0.75, harm: 0.65 },
  { key: 'cdi', name: 'CDI', text: 'La partie normale', health: 1, harm: 1 },
  { key: 'heures-sup', name: 'Heures sup non payées', text: 'Pour les habitués', health: 1.35, harm: 1.35 },
];
export const CDI = 1;
export const validLevel = n => Number.isInteger(n) && n >= 0 && n < LEVELS.length ? n : CDI;
