// Les boss, dans l'ordre : un toutes les 3 vagues. Battre le dernier termine la partie.
// line : sa phrase quand il arrive ; last : ses derniers mots.
export const BOSS_EVERY = 3;
// Après FINAL, les boss hors série : ils surgissent rarement, chacun sur sa carte (RARES, dans l'ordre des cartes ; 0 : aucun).
export const FINAL = 4, RARE = 5, YETI = 6;
export const RARES = [RARE, 0, YETI];
export const BOSSES = [
  { name: 'Bruno COIN-COIN', title: 'Responsable Technique', line: 'Qui a touché à mes canards ?', last: 'Je suis… canné.',
    r: 36, speed: 72, hp: 360, dmg: 14, color: '#e8b820', shot: 0, attacks: [['fan', 2], ['ducks', 2.6], ['fan', 2]] },
  { name: 'Effrédéric MORTIN', title: "Directeur d'Agence", line: 'Vous avez cinq minutes ? Non ? Tant pis.', last: 'Cette réunion… aurait pu être un mail.',
    r: 37, speed: 80, hp: 950, dmg: 16, color: '#3b5fa8', shot: 1, attacks: [['fan', 1.8], ['meeting', 1.2], ['fan', 1.6], ['dash', 1.8], ['dash', 2]] },
  { name: 'Fabrice RONGE-OS', title: 'Directeur des Agences', line: 'J\'ai une dent contre vous !', last: 'Je suis tombé… sur un os.',
    r: 40, speed: 70, hp: 1500, dmg: 18, color: '#7c8a52', shot: 2, attacks: [['bones', 2.6], ['fan', 1.8], ['dash', 2.2], ['ring', 2.2]] },
  { name: 'Samuel MORT-ÉVEILLÉ', title: 'Directeur Technique et Innovation', line: 'Je ne dors pas, j\'innove !', last: 'Réveillez-moi… lundi.',
    r: 38, speed: 76, hp: 2900, dmg: 16, color: '#4a8f9c', shot: 3, attacks: [['ring', 1.8], ['holo', 1], ['ring', 1.6], ['nap', 1.2], ['zones', 2.2]] },
  { name: 'Cryptophe CATTOMBI', title: 'Président', line: 'Ici, on ne quitte pas l\'entreprise. On y repose.', last: 'Je vous lègue… la boîte.',
    r: 46, speed: 78, hp: 4000, dmg: 18, color: '#6b3f8f', shot: 4, attacks: [],
    // Avec ses gardes, puis avec les fantômes, puis en géant.
    phases: [[['zones', 2.6], ['ring', 2.4], ['dash', 2.2]], [['zones', 4], ['fan', 3.4]], [['ring', 1.9], ['dash', 2.1], ['zones', 1.8], ['summon', 2.4], ['fan', 1.6]]] },
  { name: 'Gryzzly', title: 'Feuilles de temps', line: 'Il me manque 0,25 h sur ton mardi !', last: 'Je vais hiberner… Le Maître du Temps, lui, ne dort jamais. Il se vengera !',
    r: 45, speed: 74, hp: 0, dmg: 15, color: '#9c86ff', shot: 6, attacks: [['hours', 2.2], ['fan', 1.8], ['dash', 2.1], ['ring', 2.2], ['fan', 1.8]] },
  { name: 'Le YÉTIQUETTE', title: 'Conservation à −18\u00a0°C', line: 'Vous allez être étiquetés… et congelés !', last: 'Rupture… de la chaîne… du froid…',
    r: 45, speed: 72, hp: 0, dmg: 15, color: '#7fdcff', shot: 7, attacks: [['tags', 2], ['slide', 2.4], ['tags', 1.8], ['blizzard', 1.8], ['slide', 2.4], ['tags', 1.8]] },
];
