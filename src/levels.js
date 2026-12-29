// Les trois niveaux de difficulté, choisis avant la partie. Partagé avec le navigateur pour les textes.
// aid : aide pendant les combats de boss, de 2 (tout est montré) à 0 (le minimum) ; voir advice() dans tips.js et signs2d.js.
// health : vie des zombies et des boss ; harm : dégâts reçus. Le CDI est la référence de tous les réglages du jeu.
export const LEVELS = [
  { key: 'stagiaire', name: 'Stagiaire', text: 'Avec toutes les aides', aid: 2, health: 0.75, harm: 0.65 },
  { key: 'cdi', name: 'CDI', text: 'La partie normale', aid: 1, health: 1, harm: 1 },
  { key: 'heures-sup', name: 'Heures sup non payées', text: 'Presque sans aide', aid: 0, health: 1.35, harm: 1.35 },
];
export const CDI = 1;
export const validLevel = n => Number.isInteger(n) && n >= 0 && n < LEVELS.length ? n : CDI;
