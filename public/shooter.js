// Affichage d'un jeu de tir pour la salle des serveurs : vie en grand, armes et leur recharge, zombies éliminés, alerte quand la vie est basse.
import { ZOMBIES } from '../src/shared.js';
import { UPGRADES, UP, MAX_WEAPONS } from '../src/upgrades.js';
import { TOOLS } from '../src/servers.js';
import { RELICS, RELIC } from '../src/relics.js';
import { icon } from './icons.js';

const $ = id => document.getElementById(id), LOW = 30, FEED = 5, TOOL = { gold: ['gold', 'Canard en plastique doré'], key: ['key', 'Clé USB infectée'], wire: ['chip', 'Câble électrique'], blast: ['parcel', 'Explosion'] };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
let hp = 100, lag = 100, held = 0, slots = '', cells = new Map(), feed = [], beatAt = 0;

export function clearShooter() { hp = lag = 100; held = 0; slots = ''; feed = []; $('feed').replaceChildren(); }
// À chaque image du jeu reçue. p : le joueur, load : charge de ses armes, stuck : arme bloquée, blows : chocs, names(id) → { name, color }
export function shooter({ p, load, stuck, blows, names, now, goldIcon }) {
  const on = !!p; $('shooter').hidden = !on; if (!on) return void ($('low').hidden = true);
  const life = p[4] ? p[3] : 0; if (life < hp) held = now + 450; if (life > lag) lag = life; hp = life;
  const text = String(Math.ceil(life)); if ($('life-n').textContent !== text) $('life-n').textContent = text;
  $('life-now').style.width = life + '%'; $('life').className = life <= LOW ? 'low' : life <= 60 ? 'mid' : ''; $('low').hidden = !(p[4] && life <= LOW);
  const mine = UPGRADES.flatMap((u, i) => u.weapon && p[9][i] ? [[u, i, p[9][i]]] : []), key = JSON.stringify([mine.map(([, i, l]) => [i, l]), p[14]]);
  if (key !== slots) {
    slots = key; cells.clear(); const row = mine.map(([u, i, l]) => { const c = el('li', l === u.max ? 'top' : ''), pips = el('span', 'lv'), veil = el('i', 'veil'); for (let k = 0; k < u.max; k++) pips.append(el('b', k < l ? 'on' : '')); c.append(icon(u.key), veil, pips, el('span', 'said', `${u.name}, niveau ${l} sur ${u.max}`)); cells.set(i, { c, veil }); return c; });
    if (p[14]) { const c = el('li', 'top'); c.append(goldIcon(p[14]), el('span', 'said', RELICS[p[14]].name)); row.push(c); }
    for (let k = mine.length; k < MAX_WEAPONS + (mine.some(([u]) => u.key === 'gun') ? 1 : 0); k++) row.push(el('li', 'empty')); $('guns').replaceChildren(...row);
  }
  for (const [i, { c, veil }] of cells) { veil.style.height = (i === stuck ? 100 : 100 - (load?.[i] ?? 100)) + '%'; c.classList.toggle('stuck', i === stuck); }
  // Éliminations, les plus récentes en haut ; deux fois la même chose se regroupe.
  let fresh = false;
  for (const [, , , , tool, who, , dead, type] of blows ?? []) {
    if (!dead) continue; fresh = true; const old = feed.find(f => f.who === who && f.tool === tool && f.type === type && now - f.at < 3500);
    if (old) { old.n++; old.at = now; } else { feed.unshift({ who, tool, type, n: 1, at: now }); feed.length = Math.min(feed.length, FEED); }
  }
  const kept = feed.filter(f => now - f.at < 5000); if (kept.length !== feed.length) fresh = true; feed = kept;
  if (fresh) $('feed').replaceChildren(...feed.map(f => {
    const li = el('li'), who = names(f.who), key = TOOLS[f.tool], [pic, name] = TOOL[key] ?? [key, UPGRADES[UP[key]]?.name ?? '']; const a = el('b', '', who?.name ?? 'Câble'); a.style.color = who?.color ?? '#8fd0ff'; const pict = pic === 'gold' ? goldIcon(RELIC.duck) : pic === 'key' ? goldIcon(RELIC.key) : icon(pic); pict.title = name;
    li.append(a, pict, el('span', '', ZOMBIES[f.type].name + (f.n > 1 ? ` ×${f.n}` : ''))); return li;
  }));
}
// À chaque image dessinée : la vie perdue s'efface avec un léger retard. Renvoie vrai quand le cœur doit battre.
export function shooterTick(now, dt, playing) {
  if ($('shooter').hidden) return false; if (now > held && lag > hp) lag = Math.max(hp, lag - dt * 70); $('life-lag').style.width = lag + '%';
  if (!playing || !(hp > 0 && hp <= LOW) || now < beatAt) return false; beatAt = now + 620 + hp * 14; return true;
}
