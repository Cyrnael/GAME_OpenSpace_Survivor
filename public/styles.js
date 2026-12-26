// Choix du style de jeu, au début de l'arène : quatre équipements tout prêts, ou « Sur mesure ».
import { STYLES, CUSTOM } from '../src/styles.js';
import { UPGRADES, UP, MAX_WEAPONS, MAX_PASSIVES, describe } from '../src/upgrades.js';
import { icon } from './icons.js';

const $ = id => document.getElementById(id), KEPT = 'sur-mesure';
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
let key = '', custom = false, picks = new Set(), choose = () => {};
try { for (const k of JSON.parse(localStorage.getItem(KEPT)) ?? []) if (UP[k] !== undefined && k !== 'snack') picks.add(UP[k]); } catch { /* rien de gardé */ }
const count = weapon => [...picks].filter(i => !!UPGRADES[i].weapon === weapon).length, full = () => count(true) === MAX_WEAPONS && count(false) === MAX_PASSIVES;

function card({ name, text, why, color, gear }, i) {
  const b = el('button', 'style'), top = el('span', 'top'), list = el('span', 'gear'); b.type = 'button'; b.style.setProperty('--c', color);
  top.append(el('strong', '', name), el('kbd', '', i + 1)); b.append(top, el('b', '', text), el('span', 'why', why));
  for (const u of gear ?? []) { const row = el('span', UPGRADES[u].weapon ? 'arm' : ''); row.append(icon(UPGRADES[u].key), UPGRADES[u].name); list.append(row); }
  if (!gear) list.append(...Array.from({ length: MAX_WEAPONS + MAX_PASSIVES }, (_, j) => el('span', 'slot', '+')));
  b.append(list); b.onclick = () => gear ? choose(i) : builder(true); return b;
}
// Composer le sien : quatre armes et quatre bonus passifs, gardés pour la prochaine fois.
function builder(on) {
  custom = on; $('styles-cards').hidden = on; $('styles-own').hidden = !on; if (!on) return;
  const group = (weapon, title, max) => {
    const box = el('div', weapon ? 'arms' : ''), grid = el('div', 'grid'); box.append(el('h3', '', `${title} : ${count(weapon)} sur ${max}`), grid);
    UPGRADES.forEach((u, i) => {
      if (i === UP.snack || !!u.weapon !== weapon) return; const b = el('button', ''), has = picks.has(i); b.type = 'button'; b.setAttribute('aria-pressed', has); b.title = describe(u, 1); b.disabled = !has && count(weapon) >= max; b.append(icon(u.key), u.name);
      b.onclick = () => { if (!picks.delete(i)) picks.add(i); builder(true); [...grid.children].find(c => c.dataset.i === String(i))?.focus(); }; b.dataset.i = i; grid.append(b);
    }); return box;
  };
  const row = el('div', 'row'), back = el('button', 'plain', 'Revenir aux styles'), go = el('button', 'go', full() ? 'Prendre cet équipement' : `Encore ${MAX_WEAPONS + MAX_PASSIVES - picks.size} à choisir`); back.type = go.type = 'button'; go.disabled = !full();
  back.onclick = () => builder(false); go.onclick = () => { localStorage.setItem(KEPT, JSON.stringify([...picks].map(i => UPGRADES[i].key))); choose(CUSTOM, [...picks]); }; row.append(back, go);
  $('styles-own').replaceChildren(group(true, 'Armes', MAX_WEAPONS), group(false, 'Bonus passifs', MAX_PASSIVES), row);
}
// s : dernière image de l'hôte. pick(style, liste) envoie le choix ; name : nom d'un joueur.
export function openStyles(s, { me, pick, name }) {
  const st = s.phase === 'play' && !s.intro ? s.st : null, mine = st?.wait.includes(me); $('styles').hidden = !st; if (!st) { key = ''; return; }
  $('styles-left').textContent = mine ? `Choix automatique dans ${st.left} s` : `On attend ${st.wait.map(name).join(', ')} (${st.left} s)`;
  const now = String(mine); if (key === now) return; key = now; choose = pick;
  $('styles-title').textContent = mine ? 'Choisis ton style de combat' : 'Style enregistré'; $('styles-cards').replaceChildren(...mine ? [...STYLES, { name: 'Sur mesure', text: 'À ta façon', color: '#6d3fc4', why: 'Choisis toi-même tes quatre armes et tes quatre bonus passifs.' }].map(card) : []); $('styles-cards').hidden = !mine; builder(false); $('styles-cards').hidden = !mine;
}
addEventListener('keydown', e => { const m = /^(?:Digit|Numpad)([1-5])$/.exec(e.code); if (m && !$('styles').hidden && !custom && $('pause').hidden) $('styles-cards').children[m[1] - 1]?.click(); });
