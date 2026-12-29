// Les boss, dans l'ordre : un toutes les 3 vagues. Battre le dernier termine la partie.
// line : sa phrase quand il arrive ; last : ses derniers mots.
export const BOSS_EVERY = 3;
// Chaque carte a ses cinq boss (ORDER, dans l'ordre des cartes) ; FINAL : rang du dernier.
// En plus, des boss hors série surgissent rarement, chacun sur sa carte (RARES ; 0 : aucun).
export const FINAL = 4, RARE = 5, YETI = 6, VIRUS = 24, LAVEUR = 25, RADAR = 26;
export const ORDER = [[0, 1, 2, 3, 4], [7, 8, 9, 10, 11], [12, 13, 14, 15, 16], [17], [18], [19, 20, 21, 22, 23], [27, 28, 29, 30, 31], [32, 33, 34, 35, 36]]; // les arènes n'en ont qu'un
export const lastBoss = map => ORDER[map].at(-1);
export const RARES = [RARE, 0, YETI, 0, 0, VIRUS, LAVEUR, RADAR];
export const BOSSES = [
  { name: 'Bruno COIN-COIN', title: 'Responsable Technique', line: 'Qui a touché à mes canards ?', last: 'Je suis… canné.',
    r: 36, speed: 72, hp: 430, dmg: 14, color: '#e8b820', shot: 0, attacks: [['fan', 2], ['ducks', 2.6], ['fan', 2]] },
  { name: 'Effrédéric MORTIN', title: "Directeur d'Agence", line: 'Vous avez cinq minutes ? Non ? Tant pis.', last: 'Cette réunion… aurait pu être un mail.',
    r: 37, speed: 80, hp: 1140, dmg: 16, color: '#3b5fa8', shot: 1, attacks: [['fan', 1.8], ['meeting', 1.2], ['fan', 1.6], ['dash', 1.8], ['dash', 2]] },
  { name: 'Fabrice RONGE-OS', title: 'Directeur des Agences', line: 'J\'ai une dent contre vous !', last: 'Je suis tombé… sur un os.',
    r: 40, speed: 70, hp: 1650, dmg: 18, color: '#7c8a52', shot: 2, attacks: [['bones', 2.6], ['fan', 1.8], ['dash', 2.2], ['ring', 2.2]] },
  { name: 'Samuel MORT-ÉVEILLÉ', title: 'Directeur Technique et Innovation', line: 'Je ne dors pas, j\'innove !', last: 'Réveillez-moi… lundi.',
    r: 38, speed: 76, hp: 3480, dmg: 16, color: '#4a8f9c', shot: 3, attacks: [['ring', 1.8], ['holo', 1], ['ring', 1.6], ['nap', 1.2], ['zones', 2.2]] },
  { name: 'Cryptophe CATTOMBI', title: 'Président', line: 'Ici, on ne quitte pas l\'entreprise. On y repose.', last: 'Je vous lègue… la boîte.',
    r: 46, speed: 78, hp: 4800, dmg: 18, color: '#6b3f8f', shot: 4, attacks: [],
    // Avec ses gardes, puis avec les fantômes, puis en géant.
    phases: [[['zones', 2.6], ['ring', 2.4], ['dash', 2.2]], [['zones', 4], ['fan', 3.4]], [['ring', 1.9], ['dash', 2.1], ['zones', 1.8], ['summon', 2.4], ['fan', 1.6]]] },
  { name: 'Gryzzly', title: 'Feuilles de temps', line: 'Il me manque 0,25 h sur ton mardi !', last: 'Je vais hiberner… Le Maître du Temps, lui, ne dort jamais. Il se vengera !',
    r: 45, speed: 74, hp: 0, dmg: 15, color: '#9c86ff', shot: 6, attacks: [['hours', 2.2], ['fan', 1.8], ['dash', 2.1], ['ring', 2.2], ['fan', 1.8]] },
  { name: 'Le YÉTIQUETTE', title: 'Conservation à −18\u00a0°C', line: 'Vous allez être étiquetés… et congelés !', last: 'Rupture… de la chaîne… du froid…',
    r: 45, speed: 72, hp: 0, dmg: 15, color: '#7fdcff', shot: 7, attacks: [['tags', 2], ['slide', 2.4], ['tags', 1.8], ['blizzard', 1.8], ['slide', 2.4], ['tags', 1.8]] },
  // --- Entrepôt (fights-depot.js)
  { name: 'Le CARISTE FOU', title: 'Chariot sans permis', line: 'Le permis ? Quel permis ?', last: 'J\'ai oublié… le frein à main…',
    r: 38, speed: 84, hp: 430, dmg: 14, color: '#ffc81f', shot: 8, attacks: [['charge', 2.6], ['fan', 2], ['charge', 2.8], ['rack', 2.4]] },
  { name: 'La PRÉPARATRICE DE L\'ENFER', title: 'Cadence infernale', line: '300 colis avant midi. Il est midi.', last: 'Commande… annulée…',
    r: 36, speed: 82, hp: 980, dmg: 15, color: '#c6f135', shot: 8, attacks: [['order', 1.6], ['fan', 1.8], ['dash', 2.1], ['zones', 2.2], ['fan', 1.7]] },
  { name: 'L\'INVENTAIRE', title: 'Stock incontrôlable', line: 'Comptez-moi si vous pouvez !', last: 'Écart… de moins un…',
    r: 40, speed: 60, hp: 1800, dmg: 18, color: '#c99a5e', shot: 8, attacks: [['ring', 2.4], ['stack', 2.4], ['fan', 1.9], ['stack', 2.6]] },
  { name: 'La SÉCURITÉ', title: 'Ronde de nuit', line: 'Badge visible, s\'il vous plaît !', last: 'Fin… de ronde…',
    r: 40, speed: 80, hp: 3480, dmg: 17, color: '#ffd21f', shot: 9, attacks: [['patrol', 1.6], ['badge', 1.5], ['fan', 1.8], ['radio', 1.5], ['fan', 1.7], ['dash', 2.2]] },
  { name: 'Le QUAI NUMÉRO 13', title: 'Dernier chargement', line: 'Chargement… de vous !', last: 'Retour… à l\'expéditeur…',
    r: 46, speed: 78, hp: 4800, dmg: 18, color: '#d6342a', shot: 10, attacks: [['drive', 2.4], ['spit', 2], ['suck', 1.8], ['ring', 2], ['drive', 2.2], ['zones', 2], ['spit', 2.2]] },
  // --- Chambre froide (fights-froid.js)
  { name: 'Le SURGELÉ EN CHEF', title: 'Plat du jour à −18\u00a0°C', line: 'Ce midi, c\'est vous le poisson pané !', last: 'Trop… cuit…',
    r: 37, speed: 72, hp: 430, dmg: 14, color: '#8fd0ee', shot: 11, attacks: [['fish', 2.2], ['rain', 2.3], ['fish', 1.9], ['search', 1]] },
  { name: 'Le GÉNÉRAL MOINS-QUARANTE', title: 'Commandant du grand froid', line: 'Qui a touché au thermostat ?!', last: 'Vingt et un degrés… quelle horreur…',
    r: 38, speed: 78, hp: 1140, dmg: 15, color: '#6fa8dc', shot: 12, attacks: [['unplug', 1.8], ['shards', 1.9], ['zones', 2.4], ['unplug', 1.8], ['shards', 1.8], ['dash', 2.2]] },
  { name: 'Le CONTRÔLEUR QUALITÉ', title: 'Dates limites', line: 'Vous êtes périmé depuis mardi !', last: 'À consommer… avant… hier…',
    r: 37, speed: 74, hp: 1800, dmg: 16, color: '#ff5a4a', shot: 13, attacks: [['label', 1.6], ['fan', 1.9], ['zones', 2.3], ['label', 1.6], ['ring', 2.1], ['dash', 2.2]] },
  { name: 'Le COMPRESSEUR', title: 'Groupe froid en colère', line: 'VRRRRR ! Pas de pause !', last: 'Appelez… la maintenance…',
    r: 42, speed: 70, hp: 2880, dmg: 17, color: '#ff8a3c', shot: 12, attacks: [['breath', 1.8], ['ring', 2], ['fan', 1.8], ['zones', 2.2], ['dash', 2.2]] },
  { name: 'La REINE DES GLAÇONS', title: 'Majesté givrée', line: 'Un glaçon ? J\'en ai dix.', last: 'Je finis… en flaque…',
    r: 40, speed: 76, hp: 4800, dmg: 17, color: '#9fe6ff', shot: 12, attacks: [['slicks', 1.6], ['ring', 2], ['mirror', 1], ['wake', 2.2], ['fan', 1.6], ['zones', 2.1], ['dash', 2.1]] },
  // --- Arène (fights-arene.js)
  { name: 'Le MAÎTRE DU TEMPS', title: 'Grand Sorcier des Feuilles d\'Heures', line: 'Mon Gryzzly est mort. Sur quel projet je l\'impute ?!', last: 'Tout ce temps… et ça ne servait… à rien…',
    r: 42, speed: 74, hp: 24000, dmg: 16, color: '#ff9a2e', shot: 14, attacks: [],
    // Toujours dans cet ordre : on apprend le combat, comme un boss de raid. Entre deux grands pouvoirs, quelques tirs ou des renforts.
    phases: [[['call', 2.2], ['fan', 1.6], ['quarts', 2.4], ['ring', 1.8], ['bomb', 2.2], ['jump', 1.4], ['fan', 1.6], ['towers', 2.2], ['call', 2.2], ['hands', 2.4]],
      [['call', 2], ['stop', 2.2], ['fan', 1.6], ['half', 2.4], ['jump', 1.4], ['ring', 1.6], ['bomb', 2], ['call', 2], ['justify', 2.2], ['fan', 1.5], ['quarts', 2.2], ['towers', 2]],
      [['loop', 1.8], ['call', 2], ['hands', 2.2], ['ring', 1.5], ['bomb', 2], ['quarts', 2.2], ['jump', 1.3], ['fan', 1.4], ['stop', 2], ['towers', 2], ['call', 1.8], ['half', 2.2], ['justify', 2]]] },
  // --- Caverne (fights-caverne.js) : Gryzzly n'était pas mort, il hibernait
  { name: 'Gryzzly', title: 'Réveillé en pleine hibernation', line: 'Qui a osé me réveiller avant la fin du mois ?!', last: 'Bon… je valide… vos heures… Bonne nuit.',
    r: 52, speed: 82, hp: 24000, dmg: 17, color: '#9c86ff', shot: 6, attacks: [],
    phases: [[['burrow', 2], ['swipe', 1.6], ['stampede', 2], ['fan', 1.8], ['roar', 1.8], ['swipe', 1.4], ['burrow', 2], ['pounce', 1.8], ['stampede', 2.2]],
      [['burrow', 1.8], ['honey', 7.5], ['swipe', 1.3], ['roar', 1.6], ['stampede', 1.8], ['rocks', 1.8], ['burrow', 1.8], ['pounce', 1.6], ['swipe', 1.3], ['stampede', 2]],
      [['burrow', 1.6], ['roar', 1.6], ['swipe', 1.1], ['stampede', 1.6], ['honey', 7.5], ['pounce', 1.4], ['burrow', 1.6], ['swipe', 1.1], ['stampede', 1.6], ['ring', 1.6]]] },
  // --- Salle des serveurs (fights-serveurs.js)
  { name: 'Le STAGIAIRE INFORMATIQUE', title: 'Premier jour, tous les accès', line: 'C\'est quoi, ce gros bouton rouge ?', last: 'J\'aurais dû… faire une sauvegarde…',
    r: 34, speed: 92, hp: 500, dmg: 13, color: '#ffb52e', shot: 15, attacks: [['yank', 2.4], ['fan', 1.9], ['yank', 2.6], ['yank', 2.6], ['dash', 2.2]] },
  { name: 'Le MOT DE PASSE', title: 'Expire tous les deux jours', line: 'Il me faut une majuscule, un chiffre et votre âme !', last: 'C\'était… 1234…',
    r: 40, speed: 62, hp: 910, dmg: 16, color: '#ffd23f', shot: 16, attacks: [['fan', 2.6], ['zones', 3], ['fan', 2.4], ['dash', 2.8]] },
  { name: 'La CLIMATISATION', title: 'Réglée par personne', line: 'Trop chaud ? Trop froid ? Trop tard !', last: 'Je perds… mon sang-froid…',
    r: 42, speed: 66, hp: 1860, dmg: 16, color: '#6fd6ff', shot: 12, attacks: [['blow', 2.2], ['fan', 1.9], ['zones', 2.2]] },
  { name: 'Le TECHNICIEN FANTÔME', title: 'Support de niveau 0', line: 'Vous avez essayé d\'éteindre et de rallumer ?', last: 'Ticket… clôturé…',
    r: 37, speed: 80, hp: 3000, dmg: 16, color: '#8fb8ff', shot: 17, attacks: [['off', 2.4], ['sneak', 3], ['fan', 2.2], ['sneak', 3], ['zones', 2.4], ['fan', 2.2]] },
  { name: 'Le SERVEUR CENTRAL', title: 'En service depuis 1998', line: 'Redémarrage prévu : jamais.', last: 'Erreur 404… vie introuvable…',
    r: 48, speed: 0, hp: 4680, dmg: 18, color: '#ff4a5e', shot: 18, attacks: [['laser', 2.4], ['ring', 2.2], ['turrets', 2.2], ['fan', 1.8], ['zones', 2.2]] },
  { name: 'Le GRAND VIRUS', title: 'Pièce jointe suspecte', line: 'Vous avez gagné un téléphone ! Cliquez ici !', last: 'Mis… en quarantaine…',
    r: 40, speed: 78, hp: 0, dmg: 15, color: '#8dff4a', shot: 19, attacks: [['popup', 3], ['fan', 1.8], ['copy', 1], ['dash', 2.1], ['popup', 2.8], ['zones', 2.2]] },
  // --- La tour (laveur.js)
  { name: 'Le LAVEUR DE VITRES', title: 'Suspendu depuis lundi', line: 'Vos vitres sont sales… vous aussi !', last: 'Je raccroche… la nacelle…',
    r: 38, speed: 0, hp: 0, dmg: 15, color: '#4fc3e8', shot: 20, attacks: [['bucket', 2], ['foam', 2.4], ['dive', 1.6], ['bucket', 1.8], ['knock', 2.4], ['foam', 2.2], ['dive', 1.6]] },
  // --- La tournée de livraison (fights-route.js)
  { name: 'Le RADAR FLASHEUR', title: 'Trois points en moins', line: 'Souriez… vous êtes flashés !', last: 'Je conteste… ce procès-verbal…',
    r: 42, speed: 0, hp: 0, dmg: 14, color: '#ff8a1f', shot: 21, attacks: [['fan', 1.8], ['flash', 3.4], ['ring', 2], ['check', 3.6], ['fan', 1.6], ['flash', 3.2]] },
  // --- La tour de bureaux (fights-tour.js)
  { name: 'L\'HÔTESSE D\'ACCUEIL', title: 'Accès refusé', line: 'Vous avez rendez-vous ? Non ? Dommage.', last: 'Votre appel… est important… pour nous…',
    r: 36, speed: 95, hp: 460, dmg: 13, color: '#e0457b', shot: 22, attacks: [['fan', 2.2], ['bell', 2.6], ['fan', 2], ['fan', 2.2]] },
  { name: 'Le CHEF DE LA CANTINE', title: 'Purée depuis 1987', line: 'Vous reprendrez bien un peu de purée ?', last: 'L\'addition… s\'il vous plaît…',
    r: 40, speed: 70, hp: 2900, dmg: 15, color: '#f0a63a', shot: 23, attacks: [['tray', 2.4], ['fan', 1.9], ['puree', 7], ['tray', 2.2], ['tray', 2.4]] },
  { name: 'La COMPTABLE EN COLÈRE', title: 'Notes de frais refusées', line: 'Douze euros de café ? DOUZE EUROS ?!', last: 'Le compte… est bon…',
    r: 37, speed: 0, hp: 560, dmg: 15, color: '#5fae6b', shot: 24, attacks: [['fan', 2], ['piles', 3.2], ['ring', 2.4], ['fan', 1.9]] },
  { name: 'L\'ASCENSORISTE', title: 'Toujours entre deux étages', line: 'Vous montez ? Moi, je vous descends !', last: 'Terminus… tout le monde… descend…',
    r: 38, speed: 0, hp: 2100, dmg: 16, color: '#d6a531', shot: 25, attacks: [['crush', 3], ['fan', 2], ['shift', 1.4], ['crush', 3], ['ring', 2.2]] },
  { name: 'Le GRAND PATRON', title: 'Dernier étage', line: 'Le séminaire est annulé. Vous aussi !', last: 'Mon parachute… doré…',
    r: 46, speed: 0, hp: 3700, dmg: 17, color: '#c7a13a', shot: 26, attacks: [['fan', 1.8], ['hover', 8], ['bags', 2.4], ['raid', 3], ['crew', 2.4], ['hover', 8], ['ring', 2.2], ['raid', 3]] },
  // --- La tournée de livraison (fights-livraison.js)
  { name: 'Le LIVREUR PRESSÉ', title: 'Livré avant d\'être commandé', line: 'Une signature ici, et une explosion là !', last: 'Je laisse… un avis de passage…',
    r: 36, speed: 0, hp: 470, dmg: 13, color: '#ff7a2e', shot: 27, attacks: [['toss', 3.4], ['fan', 1.9], ['toss', 3.6], ['fan', 2]] },
  { name: 'Le GENDARME ZOMBIE', title: 'Brigade des morts', line: 'Papiers, permis… et cerveau !', last: 'Circulez… y a plus rien… à voir…',
    r: 38, speed: 0, hp: 980, dmg: 15, color: '#4f8dff', shot: 28, attacks: [['spikes', 2], ['fan', 1.9], ['ring', 2.2], ['spikes', 2], ['fan', 1.8]] },
  { name: 'La DÉPANNEUSE', title: 'Enlèvement immédiat', line: 'Vous êtes mal garés… à 90 km/h !', last: 'Moi aussi… je suis en panne…',
    r: 44, speed: 0, hp: 1650, dmg: 16, color: '#ffc02e', shot: 29, attacks: [['fan', 1.9], ['hook', 2.4], ['ring', 2.2], ['zones', 2.6], ['hook', 2.4]] },
  { name: 'Le PÉAGE', title: 'Voie sans issue', line: 'Ça fera un bras… et une jambe !', last: 'Bonne… route…',
    r: 50, speed: 0, hp: 2700, dmg: 16, color: '#b58bff', shot: 30, attacks: [['fan', 2.2], ['zones', 2.8], ['ring', 2.6], ['fan', 2]] },
  { name: 'Le CONVOI EXCEPTIONNEL', title: 'Largeur : trois voies', line: 'Serrez à droite… Serrez les dents !', last: 'Arrivée… à destination…',
    r: 50, speed: 0, hp: 3700, dmg: 18, color: '#ff4a3a', shot: 31, attacks: [['fan', 2], ['zones', 2.6], ['ring', 2.4], ['fan', 1.9]] },
];
