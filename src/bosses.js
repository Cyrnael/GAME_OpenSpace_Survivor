// Les boss, dans l'ordre : un toutes les 3 vagues. Battre le dernier termine la partie.
export const BOSS_EVERY = 3;
export const BOSSES = [
  { name: 'Bruno BOURRE-COIN-COIN', title: 'Responsable Technique', line: 'Coin coin ! Ton ticket est en bas de la mare.',
    r: 36, speed: 72, hp: 360, dmg: 14, color: '#e8b820', shot: 0, attacks: [['fan', 2], ['ducks', 2.6], ['fan', 2]] },
  { name: 'Effrédéric MORTIN', title: "Directeur d'Agence", line: 'On se fait un petit point rapide ?',
    r: 37, speed: 80, hp: 950, dmg: 16, color: '#3b5fa8', shot: 1, attacks: [['dash', 2.4], ['dash', 1.8], ['fan', 2.2]] },
  { name: 'Fabrice RONGE-OS', title: 'Directeur des Agences', line: 'Il y a un os dans vos chiffres.',
    r: 40, speed: 70, hp: 2000, dmg: 18, color: '#7c8a52', shot: 2, attacks: [['ring', 2.4], ['fan', 1.6], ['dash', 2.4]] },
  { name: 'Samuel MORT-ÉVEILLÉ', title: 'Directeur Technique et Innovation', line: 'Une mise à jour est disponible : la vôtre.',
    r: 38, speed: 76, hp: 2900, dmg: 16, color: '#4a8f9c', shot: 3, attacks: [['blink', 1], ['ring', 2], ['zones', 2.4]] },
  { name: 'Cryptophe CATTOMBI', title: 'Président', line: 'Réunion extraordinaire. Présence obligatoire. Pour toujours.',
    r: 46, speed: 78, hp: 4000, dmg: 18, color: '#6b3f8f', shot: 4, attacks: [['zones', 2], ['summon', 1.8], ['ring', 1.8], ['dash', 2], ['zones', 1.4], ['fan', 1.6]] },
];
