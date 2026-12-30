// Choix du rôle, au début d'une arène : quatre équipements tout prêts.
import { rolesOf } from '../src/styles.js';
import { UPGRADES } from '../src/upgrades.js';
import { icon } from './icons.js';

const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
let key = '', choose = () => {};

function card({ name, text, why, gift, color, gear }, i) {
  const b = el('button', 'style'), top = el('span', 'top'), list = el('span', 'gear'); b.type = 'button'; b.style.setProperty('--c', color);
  top.append(el('strong', '', name), el('kbd', '', i + 1)); b.append(top, el('b', '', text), el('span', 'why', why), el('span', 'gift', gift));
  for (const u of gear) { const row = el('span', UPGRADES[u].weapon ? 'arm' : ''); row.append(icon(UPGRADES[u].key), UPGRADES[u].name); list.append(row); }
  b.append(list); b.onclick = () => choose(i); return b;
}
// s : dernière image de l'hôte. pick(rôle) envoie le choix ; name : nom d'un joueur.
export function openStyles(s, { me, pick, name }) {
  const st = s.phase === 'play' && !s.intro ? s.st : null, mine = st?.wait.includes(me); $('styles').hidden = !st; if (!st) { key = ''; return; }
  $('styles-left').textContent = mine ? `Choix automatique dans ${st.left} s` : `On attend ${st.wait.map(name).join(', ')} (${st.left} s)`;
  const now = `${mine} ${s.map}`; if (key === now) return; key = now; choose = pick;
  $('styles-title').textContent = mine ? 'Choisis ton rôle' : 'Rôle enregistré'; $('styles-cards').replaceChildren(...mine ? rolesOf(s.map).map(card) : []); $('styles-cards').hidden = !mine;
}
addEventListener('keydown', e => { const m = /^(?:Digit|Numpad)([1-4])$/.exec(e.code); if (m && !$('styles').hidden && $('pause').hidden) $('styles-cards').children[m[1] - 1]?.click(); });
