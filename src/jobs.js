// Les six métiers, choisis avant la partie. Partagé avec le navigateur pour les textes.
// level : niveau de l'arme de départ, plus haut pour celles qui ne touchent que de près.
// speed, haste, damage, reach, revive : multiplicateurs ; hp : part de la santé de départ.
export const JOBS = [
  { key: 'logistique', name: 'Logistique', weapon: 'pda', level: 2, text: 'Se déplace 15 % plus vite.', speed: 1.15 },
  { key: 'sav', name: 'Technicien SAV', weapon: 'film', text: 'Relève les collègues deux fois plus vite.', revive: 2 },
  { key: 'support', name: 'Support chef de projet', weapon: 'chip', text: 'Attaque 20 % plus vite, mais a 25 % de vie en moins.', haste: 1.2, hp: 0.75 },
  { key: 'commercial', name: 'Commercial', weapon: 'note', text: 'Ramasse les post-it deux fois plus loin.', reach: 2 },
  { key: 'chef', name: 'Chef de projet', weapon: 'stamp', level: 2, text: 'Fait 20 % de dégâts en plus.', damage: 1.2 },
  { key: 'manager', name: 'Manager', weapon: 'drone', text: 'Ses collègues proches font 15 % de dégâts en plus. En solo, il en profite.', aura: 1.15 },
];
export const AURA = 280; // portée du bonus du manager
export const validJob = n => Number.isInteger(n) && n >= 0 && n < JOBS.length ? n : 0;
