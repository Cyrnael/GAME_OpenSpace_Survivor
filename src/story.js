// Introduction de l'open space : la réunion où tout a commencé. Le déroulé est ici, en secondes et en mètres,
// l'affichage 3D (public/3d/world.js) et l'affichage 2D (public/client.js) ne font que le montrer.
import { BOSSES } from './bosses.js';
import { ease, clamp, follow, shot } from './story-kit.js';
import * as depot from './story-depot.js';
import * as cold from './story-cold.js';
import * as arena from './story-arene.js';
import * as cave from './story-caverne.js';
import * as lift from './story-tour.js';
import * as trip from './story-tournee.js';
import * as servers from './story-serveurs.js';

const INTRO = 21.5;
const BITE = 11.6, TURN = 13.4, BURST = 15.2, GONE = 18.2;

const LINES = [
  { from: 0.6, to: 3.6, who: 'bruno', text: "Bonjour l'équipe ! On commence la réunion. Premier point : les objectifs." },
  { from: 4.2, to: 7.4, who: 'baker', text: "Salut tout le monde ! C'est mon anniversaire, j'ai apporté des croissants !" },
  { from: 8.8, to: 10.9, who: 'bruno', text: 'Oh, des croissants ! Allez, j\'en prends un.' },
  { from: 11.7, to: 13.4, who: 'bruno', text: 'Miam… Il a un drôle de goût, non ?' },
  { from: 13.7, to: 15.1, who: 'bruno', text: 'Je me sens… coin… coin…' },
  { from: 15.5, to: 17.3, who: 'bruno', text: 'COIN COIN !' },
  { from: 17.4, to: 19.1, who: 'baker', text: 'Mais… ils venaient d\'où, ces croissants ?' },
];
// Où l'on s'assoit : d'abord derrière la table, face à la caméra.
export const SEATS = [[-0.8, -1.75, 0], [0.8, -1.75, 0], [-2.4, -1.75, 0], [2.4, -1.75, 0], [-0.8, 2.15, Math.PI], [0.8, 2.15, Math.PI], [2.4, 2.15, Math.PI], [-2.4, 2.15, Math.PI]];
export const DOOR = [5.7, -4.4];

// Plans de caméra : [instant, point visé x y z, distance, hauteur relative]
const SHOTS = [[0, 0, 1, -0.4, 17, 0.62], [3.4, -0.6, 1, -0.4, 15.5, 0.6], [4.4, 3, 1.2, -1.6, 12, 0.5], [7.2, 2.6, 1.2, -1.6, 11, 0.5], [9, -3.2, 1.3, -0.8, 9.5, 0.42], [TURN, -4, 1.4, -0.6, 6.8, 0.34], [BURST, -3.6, 2.2, -0.6, 9.5, 0.3], [16.2, -2.2, 1.9, -1, 13, 0.42], [GONE, 2, 1.2, -1.2, 14, 0.55], [INTRO, 1.6, 1.2, -1, 13, 0.55]];

// État de la scène à l'instant t.
export function scene(t) {
  const zombie = t >= BURST || (t > TURN + 0.5 && Math.floor(t * (6 + (t - TURN) * 5)) % 2 === 1), shake = t > TURN && t < BURST ? (t - TURN) / (BURST - TURN) : 0;
  const bruno = follow([[0, -4.4, -0.7], [16.2, -4.4, -0.7], [16.7, -3.9, -3.1], [17.9, 5.2, -3.2], [GONE, 5.7, -5.4]], t, t > 9 && t < 11 ? 0.9 : 0.55);
  bruno.x += Math.sin(t * 60) * 0.07 * shake;
  const baker = follow([[0, 5.7, -5.6], [3.7, 5.7, -5.6], [4.5, 5.4, -2.9], [7.2, 5.4, -2.9], [9.2, -2.9, -3.1], [9.5, -2.9, -1.9], [BURST, -2.9, -1.9], [BURST + 0.45, -1.6, -2.8], [30, -1.6, -2.8]], t, t < 8 ? -0.4 : -1.1);
  const scare = clamp((t - BURST) / 0.2) * clamp((GONE + 0.6 - t) / 0.4);
  return {
    cam: shot(SHOTS, t), zombie, shake, scare, bruno: { ...bruno, seen: t < GONE, size: 1.2 + clamp((t - BURST + 0.15) / 0.3) * 0.75, arms: zombie ? 'zombie' : t > 10 && t < TURN ? 'eat' : t < 3.6 ? 'point' : null },
    baker: { ...baker, seen: t > 3.6, arms: t < BURST ? 'hold' : 'up' },
    // Le croissant passe de la boîte à la main de Bruno, puis disparaît bouchée après bouchée.
    croissant: t > 9.9 && t < TURN ? { k: ease(clamp((t - 9.9) / 0.8)), left: t < BITE ? 1 : t < BITE + 0.6 ? 0.7 : 0.4 } : null,
    burst: t > BURST && t < BURST + 0.7 ? (t - BURST) / 0.7 : null,
    line: LINES.find(l => t >= l.from && t < l.to), dark: clamp((0.5 - t) / 0.5) + clamp((t - 18.9) / 0.5) * clamp((INTRO + 1 - t)),
    end: t > 19.3,
  };
}
const speaker = (who, t) => who === 'baker' ? 'Un collègue' : t >= BURST ? BOSSES[0].name : 'Bruno';
// Bruitages : instant, nom.
const CUES = [[3.7, 'pick'], [9.9, 'drop'], [BITE, 'donut'], [BITE + 0.6, 'donut'], [TURN, 'film'], [TURN + 0.5, 'quack'], [TURN + 1.2, 'quack'], [BURST, 'boom'], [BURST + 0.3, 'boss'], [BURST + 1, 'quack'], [19.3, 'event1']];

// Une introduction par carte, dans l'ordre de src/maps.js.
export const TALES = [
  { key: 'meeting', time: INTRO, scene, speaker, cues: CUES, words: "Bruno s'est échappé, et l'infection gagne l'open space. Survivez !" },
  { key: 'depot', time: depot.TIME, scene: depot.scene, speaker: depot.speaker, cues: depot.CUES, words: "L'entrepôt est envahi. Survivez !" },
  { key: 'cold', time: cold.TIME, scene: cold.scene, speaker: cold.speaker, cues: cold.CUES, words: 'La chambre froide se réveille. Survivez !' },
  { key: 'arena', time: arena.TIME, scene: arena.scene, speaker: arena.speaker, cues: arena.CUES, words: 'Le Bureau hors du temps vous attend. Pointez !' },
  { key: 'cave', time: cave.TIME, scene: cave.scene, speaker: cave.speaker, cues: cave.CUES, words: 'Gryzzly est réveillé, et de mauvaise humeur. Bonne chance !' },
  { key: 'servers', time: servers.TIME, scene: servers.scene, speaker: servers.speaker, cues: servers.CUES, words: 'La mise à jour est à 1 %, et la porte est verrouillée. Survivez !' },
  { key: 'lift', time: lift.TIME, scene: lift.scene, speaker: lift.speaker, cues: lift.CUES, words: 'La réunion est au dernier étage. Montez… à pied !' },
  { key: 'trip', time: trip.TIME, scene: trip.scene, speaker: trip.speaker, cues: trip.CUES, words: 'La tournée commence, et vous êtes déjà en retard. Prenez le volant, et défendez le camion !' },
];
// Cinématiques de victoire, par numéro de carte. Seule l'arène du Maître du Temps en a une.
export const FINALES = { 3: { key: 'freedom', time: arena.END_TIME, scene: arena.finale, speaker: arena.speaker, cues: arena.END_CUES, words: 'Déconnexion réussie. Bon week-end !' } };
