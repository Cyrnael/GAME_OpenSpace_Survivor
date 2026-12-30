// Rôles des arènes : quatre armes, quatre bonus passifs et un don, déjà choisis, à mi-puissance. Partagé avec le navigateur pour les textes.
import { UPGRADES, UP } from './upgrades.js';
import { MAPS } from './maps.js';

// arms : les armes de chaque arène, par sa clé dans MAPS. path : ordre dans lequel les améliorations sont proposées ; les chiffres 1 à 4 désignent les armes.
const ROLES = [
  { key: 'tireur', name: 'Le Tireur', text: 'De loin', color: '#4d8fe0', why: 'Tu restes à distance et tu touches juste.', gift: 'Don : 15 % de dégâts en plus de loin.', passives: ['espresso', 'overtime', 'shoes', 'training'],
    arms: { arene: ['needles', 'arrow', 'gun', 'scanner'], caverne: ['crossbow', 'beacon', 'gun', 'note'] }, path: [1, 'espresso', 2, 'overtime', 3, 'shoes', 4, 'training'] },
  { key: 'bagarreur', name: 'Le Bagarreur', text: 'Au contact', color: '#e8614d', why: 'Tu encaisses et tu colles au boss.', gift: 'Don : tu prends 30 % de dégâts en moins.', passives: ['epi', 'health', 'overtime', 'shoes'],
    arms: { arene: ['pendulum', 'clocker', 'pda', 'stamp'], caverne: ['torch', 'pickaxe', 'cutter', 'stamp'] }, path: [1, 'epi', 2, 'health', 3, 'overtime', 'shoes', 4] },
  { key: 'piegeur', name: 'Le Piégeur', text: 'Prépare le terrain', color: '#f2a93b', why: 'Tu poses, tu recules, ça explose.', gift: 'Don : ce que tu poses reste 30 % plus longtemps.', passives: ['battery', 'xxl', 'overtime', 'espresso'],
    arms: { arene: ['hourglass', 'timebomb', 'printer', 'qr'], caverne: ['beartrap', 'honey', 'parcel', 'gate'] }, path: [1, 'xxl', 2, 'overtime', 3, 'espresso', 4, 'battery'] },
  { key: 'soutien', name: 'Le Soutien', text: "Soigne l'équipe", color: '#35b57c', why: 'Tu soignes, tu ralentis et tu relèves tout le monde.', gift: 'Don : tes collègues proches récupèrent un peu de vie.', passives: ['spirit', 'health', 'epi', 'badge'],
    arms: { arene: ['cuckoo', 'rewind', 'chip', 'film'], caverne: ['medkit', 'lantern', 'drone', 'film'] }, path: [1, 2, 'spirit', 3, 'health', 4, 'epi', 'badge'] },
];
export const ROLE = { shooter: 0, brawler: 1, trapper: 2, support: 3 };
export const GIFT = { far: 260, sharp: 1.15, tough: 0.7, last: 1.3, heal: 0.7, near: 260 }; // heal : points de vie par seconde
export const STYLE_TIME = { solo: 120, team: 60 };
export const half = i => Math.ceil(UPGRADES[i].max / 2);

const known = new Map();
// Les quatre rôles d'une arène, avec leur équipement (numéros d'améliorations) et l'ordre des améliorations.
export function rolesOf(map) {
  if (!known.has(map)) known.set(map, ROLES.map(r => { const arms = r.arms[MAPS[map]?.key] ?? r.arms.arene; return { ...r, gear: [...arms, ...r.passives].map(k => UP[k]), path: r.path.map(k => UP[typeof k === 'number' ? arms[k - 1] : k]) }; }));
  return known.get(map);
}
