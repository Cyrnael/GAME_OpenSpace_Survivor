// Styles de jeu de l'arène : quatre armes et quatre bonus passifs déjà choisis, à mi-puissance.
// Le dernier, « Sur mesure », laisse chacun composer le sien. Partagé avec le navigateur pour les textes.
import { UPGRADES, UP, MAX_WEAPONS, MAX_PASSIVES } from './upgrades.js';

export const STYLES = [
  { key: 'tireur', name: 'Le Tireur', text: 'De loin', color: '#4d8fe0', why: 'Tu restes à distance et tu touches juste.', gear: ['gun', 'scanner', 'note', 'roll', 'espresso', 'overtime', 'shoes', 'training'] },
  { key: 'bagarreur', name: 'Le Bagarreur', text: 'Au contact', color: '#e8614d', why: 'Tu encaisses et tu colles au boss.', gear: ['pda', 'stamp', 'ink', 'jack', 'epi', 'health', 'overtime', 'shoes'] },
  { key: 'piegeur', name: 'Le Piégeur', text: 'Prépare le terrain', color: '#f2a93b', why: 'Tu poses, tu recules, ça explose.', gear: ['printer', 'parcel', 'gate', 'qr', 'battery', 'xxl', 'overtime', 'espresso'] },
  { key: 'soutien', name: 'Le Soutien', text: "Sauve l'équipe", color: '#35b57c', why: 'Tu ralentis tout et tu relèves tout le monde.', gear: ['film', 'drone', 'chip', 'stamp', 'spirit', 'health', 'epi', 'badge'] },
].map(s => ({ ...s, gear: s.gear.map(k => UP[k]) }));
export const CUSTOM = STYLES.length; // numéro de « Sur mesure »
export const STYLE_TIME = { solo: 120, team: 60 };
export const half = i => Math.ceil(UPGRADES[i].max / 2);

// Équipement demandé par un joueur. Renvoie null s'il n'est pas valable : il faut exactement quatre armes et quatre bonus passifs.
export function gearOf(style, list) {
  if (STYLES[style]) return STYLES[style].gear;
  if (style !== CUSTOM || !Array.isArray(list) || new Set(list).size !== MAX_WEAPONS + MAX_PASSIVES) return null;
  if (!list.every(i => Number.isInteger(i) && UPGRADES[i] && i !== UP.snack)) return null;
  return list.filter(i => UPGRADES[i].weapon).length === MAX_WEAPONS ? list : null;
}
