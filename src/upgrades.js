// Armes et améliorations proposées à chaque niveau. Partagé avec le navigateur pour les textes.
import { TEXTES } from './armes/textes.js';
export const MAX_WEAPONS = 4, MAX_PASSIVES = 4;
export const UPGRADES = [
  { key: 'gun', name: "Pistolet à étiquettes", weapon: true, max: 6, color: '#c8402f', text: ["Tire sur le zombie le plus proche.", "Dégâts +30 %.", "Une étiquette de plus.", "Dégâts +30 %.", "Une étiquette de plus.", "Cadence +30 %."], ultimate: "Chaque étiquette explose à l'impact." },
  { key: 'pda', name: "Terminaux durcis", weapon: true, max: 5, color: '#3f6fb5', text: ["Un PDA d'entrepôt tourne autour de toi.", "Un deuxième terminal.", "Dégâts +50 %.", "Un troisième terminal.", "Un quatrième terminal."], ultimate: "Un second cercle de terminaux tourne en sens inverse." },
  { key: 'ink', name: "Encre thermique", weapon: true, max: 5, color: '#30363c', text: ["Renverse une flaque qui brûle les zombies.", "Flaque plus large.", "Dégâts +50 %.", "Une deuxième flaque.", "Dégâts +50 %."], ultimate: "Les zombies tués dans la flaque en créent une nouvelle." },
  { key: 'note', name: "Bon de livraison", weapon: true, max: 5, color: '#4f8f9b', text: ["Plié en avion, il traverse toute une file de zombies.", "Dégâts +40 %.", "Un deuxième avion.", "Cadence +30 %.", ""], ultimate: "Part en éventail de cinq avions." },
  { key: 'stamp', name: "Tampon « NON CONFORME »", weapon: true, max: 5, color: '#a3305f', text: ["Repousse et blesse les zombies autour de toi.", "Zone plus large.", "Dégâts +50 %.", "Cadence +30 %.", "Zone plus large et dégâts +50 %."], ultimate: "Une deuxième onde, plus large, assomme les zombies." },
  { key: 'scanner', name: "Douchette code-barres", weapon: true, max: 5, color: '#e02020', text: ["Un laser continu, de plus en plus fort sur la même cible.", "Portée +25 %.", "Dégâts +50 %.", "Le laser chauffe deux fois plus vite.", "Un deuxième laser."], ultimate: "Le laser traverse tous les zombies alignés." },
  { key: 'printer', name: "Imprimante d'étiquettes", weapon: true, max: 5, color: '#7d8a92', text: ["Pose une tourelle qui tire toute seule.", "Dégâts +40 %.", "La tourelle dure 3 s de plus.", "Cadence +40 %.", "Deux tourelles à la fois."], ultimate: "Tire dans toutes les directions." },
  { key: 'gate', name: "Portique RFID", weapon: true, max: 5, color: '#2c7be0', text: ["Une barrière électrique entre deux bornes.", "Barrière plus longue.", "Dégâts +50 %.", "La barrière dure 2 s de plus.", ""], ultimate: "Une troisième borne forme un triangle électrique." },
  { key: 'chip', name: "Puce RFID", weapon: true, max: 5, color: '#d09a10', text: ["Un éclair qui saute sur 4 zombies.", "Deux sauts de plus.", "Dégâts +50 %.", "Cadence +30 %.", "Trois sauts de plus."], ultimate: "Chaque zombie tué par l'éclair en lance un autre." },
  { key: 'roll', name: "Rouleau d'étiquettes", weapon: true, max: 5, color: '#b98a4a', text: ["Un boomerang qui touche à l'aller et au retour.", "Dégâts +40 %.", "Va plus loin.", "Un deuxième rouleau.", "Cadence +30 %."], ultimate: "Grossit à chaque zombie touché." },
  { key: 'jack', name: "Transpalette", weapon: true, max: 5, color: '#e06a1b', text: ["Fonce, embarque les zombies et les écrase contre un mur.", "Dégâts +50 %.", "Embarque plus de zombies.", "Revient plus vite.", "Dégâts +50 %."], ultimate: "Explose en touchant un mur ou un meuble." },
  { key: 'parcel', name: "Colis piégé", weapon: true, max: 5, color: '#a9753c', text: ["Dépose un carton qui explose au contact.", "Explosion plus large.", "Dégâts +50 %.", "Dépose les colis plus vite.", "Deux colis à la fois."], ultimate: "L'explosion lance trois petits colis piégés." },
  { key: 'drone', name: "Drone d'inventaire", weapon: true, max: 5, color: '#4a5b8c', text: ["Vole seul et bombarde les groupes de cartons.", "Dégâts +40 %.", "Cadence +30 %.", "Impact plus large.", ""], ultimate: "Une escouade de trois drones." },
  { key: 'film', name: "Film étireur", weapon: true, max: 5, color: '#6fa9b8', text: ["Un cône qui ralentit, puis immobilise.", "Portée +30 %.", "Dégâts +60 %.", "Cône plus large.", "Immobilise plus longtemps."], ultimate: "Les zombies immobilisés éclatent et blessent leurs voisins." },
  { key: 'qr', name: "QR code géant", weapon: true, max: 5, color: '#1c2226', text: ["Scanne une zone au sol, puis efface tout ce qui s'y trouve.", "Zone plus large.", "Dégâts +50 %.", "Scan plus fréquent.", "Un deuxième QR code."], ultimate: "Aspire les zombies vers le centre avant de les effacer." },
  { key: 'shoes', name: 'Baskets de télétravail', max: 4, color: '#35845a', text: ['Déplacement +8 %.'], ultimate: 'Tu traverses le mobilier, et tu accélères quand on te touche.' },
  { key: 'health', name: 'Mutuelle premium', max: 4, color: '#35845a', text: ['Santé maximale +25, et 25 de soin.'], ultimate: 'Ta vie remonte lentement toute seule.' },
  { key: 'espresso', name: 'Double expresso', max: 5, color: '#35845a', text: ['Toutes tes armes sont 8 % plus rapides.'], ultimate: 'Une fois sur cinq, tes armes tirent deux fois de suite.' },
  { key: 'overtime', name: 'Heures sup', max: 5, color: '#35845a', text: ['Tous tes dégâts +12 %.'], ultimate: 'Une attaque sur dix fait des dégâts triplés.' },
  { key: 'badge', name: 'Badge magnétique', max: 3, color: '#35845a', text: ['Ramasse les post-it de plus loin.'], ultimate: 'Attire tous les post-it de la carte toutes les 30 secondes.' },
  { key: 'epi', name: 'Équipement EPI', max: 4, color: '#35845a', text: ['Tu prends 8 % de dégâts en moins.'], ultimate: 'Le premier coup de chaque vague est annulé.' },
  { key: 'xxl', name: 'Rouleau XXL', max: 4, color: '#35845a', text: ['Tes zones et tes explosions sont 10 % plus larges.'], ultimate: 'Une zone ou une explosion sur dix est deux fois plus grande.' },
  { key: 'training', name: 'Formation continue', max: 4, color: '#35845a', text: ['Les post-it que tu ramasses rapportent 10 % d\'expérience en plus.'], ultimate: 'Un choix de plus à chaque niveau.' },
  { key: 'battery', name: 'Batterie longue durée', max: 4, color: '#35845a', text: ['Tes tourelles, flaques et barrières durent 15 % plus longtemps.'], ultimate: 'Elles explosent en disparaissant.' },
  { key: 'spirit', name: "Esprit d'équipe", max: 3, color: '#35845a', text: ['Tu relèves tes collègues 30 % plus vite.'], ultimate: 'Le collègue que tu relèves est invincible 5 secondes.',
    solo: { text: ['Tu te relèves tout seul, une fois par partie.', 'Tu te relèves avec plus de vie.', ''], ultimate: 'Tu te relèves avec toute ta vie, invincible 5 secondes.' } },
  { key: 'snack', name: 'Distributeur', max: Infinity, color: '#35845a', text: ['Rend 40 points de santé.'] },
  ...TEXTES, // toujours à la fin : une amélioration est désignée par son rang
];
export const UP = Object.fromEntries(UPGRADES.map((u, i) => [u.key, i]));
export const COMMON = UPGRADES.filter(u => u.weapon && !TEXTES.includes(u)).map(u => u.key); // les quinze armes d'origine
// Au dernier niveau, chaque arme et chaque bonus passif débloque son pouvoir ultime.
export const isUltimate = (p, key) => p.up[UP[key]] === UPGRADES[UP[key]].max;
// Seul, l'Esprit d'équipe agit autrement : ses textes changent aussi.
export const describe = (u, next, solo = false) => { const { text } = solo && u.solo || u; return text[Math.min(next, text.length) - 1]; };
export const powerOf = (u, solo = false) => (solo && u.solo || u).ultimate;
// L'hôte n'envoie que les améliorations obtenues : [numéro, niveau, numéro, niveau…]. levels() redonne le tableau complet.
export function levels(list) { const up = new Array(UPGRADES.length).fill(0); for (let i = 0; i < list.length; i += 2) up[list[i]] = list[i + 1]; return up; }
