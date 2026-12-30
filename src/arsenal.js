// Quelles armes sortent sur quelle carte, et avec laquelle chaque métier commence. Partagé avec le navigateur pour les textes.
import { UPGRADES, UP, COMMON } from './upgrades.js';
import { JOBS } from './jobs.js';
import { MAPS } from './maps.js';

// Armes de chaque carte, par sa clé dans MAPS. Les arènes n'y sont pas : on y joue un rôle tout prêt (styles.js).
// starts : arme de départ de chaque métier, quand elle change sur cette carte.
// Trois armes sont partout en mode survie ; chaque carte y ajoute les douze siennes.
export const ICONIC = ['gun', 'scanner', 'stamp'];
const map = (own, starts) => ({ weapons: [...ICONIC, ...own], starts: Object.fromEntries(Object.entries(starts).map(([job, s]) => [job, { key: [s].flat()[0], level: [s].flat()[1] ?? 1 }])) });
export const ARSENAL = {
  bureau: map(['ink', 'printer', 'stapler', 'coffee', 'chair', 'postit', 'keyboard', 'mouse', 'punch', 'plant', 'meeting', 'mail'], { logistique: ['mouse', 2], sav: 'plant', support: 'mail', commercial: 'postit', chef: ['stamp', 2], manager: 'meeting' }),
  entrepot: map(['pda', 'jack', 'film', 'gate', 'drone', 'roll', 'tape', 'strap', 'pallet', 'forklift', 'cutter', 'belt'], { logistique: ['pda', 2], sav: 'film', support: 'strap', commercial: 'roll', chef: ['stamp', 2], manager: 'drone' }),
  froid: map(['frostgun', 'icicle', 'fish', 'snowball', 'icewall', 'skates', 'nitro', 'heater', 'salt', 'penguin', 'peas', 'thermo'], { logistique: ['skates', 2], sav: 'heater', support: 'thermo', commercial: 'peas', chef: ['fish', 2], manager: 'penguin' }),
  serveurs: map(['chip', 'qr', 'shotcable', 'fibre', 'usb', 'ups', 'airduster', 'firewall', 'disk', 'ping', 'antivirus', 'rackfan'], { logistique: 'shotcable', sav: 'airduster', support: 'chip', commercial: 'disk', chef: 'fibre', manager: 'antivirus' }),
  tour: map(['bottle', 'waterbomb', 'hose', 'tray', 'stressball', 'folders', 'hoist', 'alarm', 'pigeon', 'umbrella', 'wetfloor', 'camera'], { logistique: 'tray', sav: 'wetfloor', support: 'camera', commercial: 'stressball', chef: ['umbrella', 2], manager: 'pigeon' }),
  tournee: map(['parcel', 'note', 'catapult', 'whip', 'tyre', 'oil', 'cones', 'flare', 'gps', 'wiper', 'scooter', 'washer'], { logistique: 'tyre', sav: 'washer', support: 'gps', commercial: 'note', chef: ['whip', 2], manager: 'scooter' }),
};

const of = map => ARSENAL[MAPS[map]?.key];
export const weaponsOf = map => of(map)?.weapons ?? COMMON;
export const startOf = (job, map) => of(map)?.starts?.[JOBS[job].key] ?? { key: JOBS[job].weapon, level: JOBS[job].level ?? 1 };
const sets = new Map();
// Cette amélioration peut-elle sortir ici ? Les bonus passifs sortent partout.
export function allowed(i, map) {
  if (!UPGRADES[i].weapon) return true;
  if (!sets.has(map)) sets.set(map, new Set(weaponsOf(map).map(k => UP[k])));
  return sets.get(map).has(i);
}
