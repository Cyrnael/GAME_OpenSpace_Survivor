// Quelles armes sortent sur quelle carte, et avec laquelle chaque métier commence. Partagé avec le navigateur pour les textes.
import { UPGRADES, UP } from './upgrades.js';
import { JOBS } from './jobs.js';
import { MAPS } from './maps.js';

const ALL = UPGRADES.filter(u => u.weapon).map(u => u.key);
// Armes de chaque carte, par sa clé dans MAPS. Une carte absente de cette liste propose toutes les armes.
// starts : arme de départ de chaque métier, quand elle change sur cette carte.
export const ARSENAL = {};

const of = map => ARSENAL[MAPS[map]?.key];
export const weaponsOf = map => of(map)?.weapons ?? ALL;
export const startOf = (job, map) => of(map)?.starts?.[JOBS[job].key] ?? { key: JOBS[job].weapon, level: JOBS[job].level ?? 1 };
const sets = new Map();
// Cette amélioration peut-elle sortir ici ? Les bonus passifs sortent partout.
export function allowed(i, map) {
  if (!UPGRADES[i].weapon) return true;
  if (!sets.has(map)) sets.set(map, new Set(weaponsOf(map).map(k => UP[k])));
  return sets.get(map).has(i);
}
