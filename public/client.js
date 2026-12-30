import { VERSION, TICK, WORLD, PLAYER, COLORS, ZOMBIES, ORBIT, DUCK, GIANT, TEMP, PALLET, BARCODE, DEADZONE, TERMINAL, FIVES, FIVE_S, BONE, COPY, GUARD, GHOST, BARRIER, FIRST_BOSS, terminals, moveCircle, through, clamp } from '../src/shared.js';
import { BOSSES, RARE, YETI, lastBoss } from '../src/bosses.js';
import { TIP, HINTS, advice, SOON_NAMES, DAYS, LAST, HOURS, TASKS, bump } from '../src/fights.js';
import { icon } from './icons.js';
import { openDoor, closeDoor, callHost } from './online.js';
import { CODE, cleanCode } from '../src/code.js';
import { hear, listen, silence } from './audio.js';
import { DEVICE } from '../src/devices.js';
import { bullet2d, ground2d, prop2d, stands, effect2d } from './arms2d.js';
import { startOf } from '../src/arsenal.js';
import { UPGRADES, UP, levels, describe, powerOf, isUltimate } from '../src/upgrades.js';
import { JOBS, AURA, validJob } from '../src/jobs.js';
import { LEVELS, CDI, validLevel } from '../src/levels.js';
import { MAPS, ARENA, CAVE, SERVERS, CABLES, validMap, GAPS, DOCKS, solids } from '../src/maps.js';
import { MASTER } from '../src/fights-arene.js';
import { BEAR } from '../src/fights-caverne.js';
import { pillar2d, cavernGround2d, cavern2d, falling2d, nightcap2d, bearMood2d, sleeper2d, cavernTale2d } from './cavern2d.js';
import { arenaGround2d, arena2d, hourglass2d, dart2d, dayTag, DAY, askCloseUp, arenaTale2d } from './arena2d.js';
import { openStyles } from './styles.js';
import { STATS, award } from '../src/awards.js';
import { RIDE, RIDES, groups, spotOf } from '../src/traffic.js';
import { GAG, GAGS, LORRY, lorryBox } from '../src/gags.js';
import { BELT, TRACKS, slats, crates, carry } from '../src/belts.js';
import { EVENT, EVENTS, SIGHT, safeArea, inFire } from '../src/events.js';
import { grip, CHAIN } from '../src/cold.js';
import { YETI_FIGHT } from '../src/yeti.js';
import { frostGround, frostFurniture, coldMarks, degrees, tagShot2d, burning2d, iceBlock2d, coldGround2d, coldThings2d, coldAir2d, coated, parka2d, yeti2d, yetiMood2d } from './cold.js';
import { serverHud2d } from './duels-serveurs2d.js';
import { tripTale2d, gpsCloseUp } from './story-tournee2d.js';
import { serverTale2d, updateCloseUp } from './story-serveurs2d.js';
import { VIRUS } from '../src/bosses.js';
import { VIRUS as VIRUS_FIGHT } from '../src/fights-serveurs.js';
import { guide } from '../src/guide.js';
import { steer as lead, zone2d, aids } from './signs2d.js';
import { chief2d, duels2d, shotDuel2d, duties } from './duels2d.js';
import { HELD, DUTY } from '../src/fight-kit.js';
import { ROUTE } from '../src/maps.js';
import { DANGER, PART, PARTS, SPOTS, pushAt, withDeck } from '../src/road.js';
import { bendOf } from './3d/road.js';
import { WHEEL, KITS, LANDS } from '../src/drive.js';
import { cockpit } from './cockpit.js';
import { road2d, roadGround2d, bridge2d, barrier2d, blast2d, roadMarks, roadAlert, dazzle } from './road2d.js';
import { WIRE, OUTAGE, PATCH, TOOLS } from '../src/servers.js';
import { HOP, newHop, stepHop, footing } from '../src/hop.js';
import { RELICS } from '../src/relics.js';
import { relicIcon, pal2d, relics2d, pirate2d } from './relics2d.js';
import { createAim, drawFps } from './fps.js';
import { createImpacts } from './impacts.js';
import { shooter, shooterTick, clearShooter } from './shooter.js';
import { createWorld } from './3d/world.js';
import { TOUR } from '../src/maps.js';
import { STAGES, VIEW, FOOT, SAY, RIDE as TRIP, solidsOf, walk as stroll, newLegs } from '../src/tour.js';
import { stageFloor, thumbTour, tour2d, nacelle2d, wash2d, fx2d, liftTag, trip2d } from './tour2d.js';
import { TALES, FINALES, SEATS, DOOR } from '../src/story.js';
import { liftTale2d, stairsCloseUp } from './story-tour2d.js';
import { coldTale2d, pdaCloseUp } from './story-cold2d.js';
import { HORDE as INVADERS, PORT, CRATE } from '../src/story-depot.js';

const $ = id => document.getElementById(id);
const WEB = 'https://cyrnael.github.io/GAME_OpenSpace_Survivor/', PROJECT = 'https://github.com/Cyrnael/GAME_OpenSpace_Survivor';
const via = ['localhost', '127.0.0.1'].includes(location.hostname) ? 'host' : location.protocol === 'https:' ? 'web' : 'lan'; // d'où vient cette page : jeu lancé sur ce PC, réseau local, ou site du jeu
let net = null, called = '', lost = 0, site = false; // état de la partie en ligne ; code appelé ; essais de reconnexion ; le site du jeu répond
const delay = () => mode === 'join' ? 160 : 90; // ms de retard d'affichage, pour lisser les mouvements reçus ; internet est moins régulier
let ws, me = 0, urls = [], roster = new Map(), snaps = [], joined = false, name = '', mode = 'multi', paused = false, job = 0, map = 0, hard = CDI, ranked = null, opened = false, setup = false, wish = [0, CDI]; // wish : carte et difficulté choisies pour la prochaine partie
let tower = false; // vue de côté : la tour
let mine = null, parts = [], phase = 'lobby', shake = 0, lastHp = 100, rings = [], fx = [], picking = false, arenaOpen = false, film = false; // film : cinématique de victoire à l'écran

// --- Connexion -------------------------------------------------------------
function connect() {
  const far = mode === 'join';
  if (far && !joined) note('Connexion à la partie…');
  ws = far ? callHost(called) : new WebSocket(`ws://${location.host}/ws`);
  ws.onopen = () => { note(''); send({ t: 'join', name, mode: far ? 'multi' : mode, job, map, hard, v: VERSION }); if (mode === 'online') openDoor(state => send({ t: 'door', net: state })); };
  ws.onmessage = e => receive(JSON.parse(e.data));
  ws.onclose = e => {
    if (far && (!joined || ++lost > 8)) return goHome(joined ? "La partie de l'hôte ne répond plus." : e.reason);
    if (!joined) return note("Impossible de joindre l'hôte. Vérifie que son programme est ouvert.");
    if (mode === 'solo') return goHome('La connexion avec le programme est perdue.');
    silence(); note("Connexion perdue. Nouvel essai…");
    snaps = []; mine = null;
    setTimeout(connect, 1500);
  };
}
// Quitte la partie en cours et revient à l'écran d'accueil.
function goHome(message = '') {
  if (ws) { ws.onclose = null; ws.close(); ws = null; }
  map = validMap(+(localStorage.getItem('carte') ?? 0));
  hard = validLevel(+(localStorage.getItem('difficulte') ?? CDI)); ranked = null;
  joined = false; phase = 'lobby'; snaps = []; mine = null; roster = new Map(); picking = false; paused = false;
  rings = []; fx = []; parts = [];
  film = false; showChat([]); $('chat-text').value = ''; for (const id of ['pause', 'choice', 'styles', 'news', 'tale', 'vote', 'burn', 'dice']) $(id).hidden = true;
  silence(); renderLobby(); note(message); $('name').focus();
}
const send = o => ws?.readyState === 1 && ws.send(JSON.stringify(o));

function receive(m) {
  if (m.t === 'net') { net = m.net; return invite(); }
  if (m.t === 'full') return goHome('La partie est complète : 8 joueurs au maximum.');
  if (m.t === 'menu') return goHome("L'équipe est revenue au menu.");
  if (m.t === 'stay') return announce(m.what === 'pause' ? 'Pas de majorité pour la pause : la partie continue.' : `Pas de majorité pour revenir au menu : ${paused ? 'la pause' : 'la partie'} continue.`);
  if (m.t === 'wait') return announce(m.left ? `L'équipe vient de refuser. Tu pourras redemander dans ${m.left} s.` : 'Un autre vote est déjà en cours.');
  // L'hôte a changé de version pendant que cet onglet était ouvert : on recharge, une seule fois par version.
  if (m.t === 'you' && m.v !== VERSION && mode === 'join') return goHome(`L'hôte joue avec la version ${m.v}, et toi avec la ${VERSION}. Prenez tous la dernière version du jeu.`);
  if (m.t === 'you' && m.v !== VERSION && sessionStorage.getItem('version') !== m.v) { sessionStorage.setItem('version', m.v); return location.reload(); }
  if (m.t === 'you') { me = m.id; urls = m.urls; joined = true; lost = 0; lastMove = ''; }
  if (m.t === 'r') { roster = new Map(m.p.map(([id, n, c, ready, job]) => [id, { name: n, color: COLORS[c], ready: !!ready, job }])); map = m.map; hard = m.hard; tower = !!MAPS[map].side; aids.level = LEVELS[hard].aid; wish = m.next; unlock(m.arena); renderLobby(); }
  if (m.t === 'chat') return m.all ? showChat(m.all) : hearChat(m.line);
  if (m.t === 'arena') { opened = true; unlock(true); renderLobby(); }
  if (m.t === 'rank') { ranked = m; renderLobby(); }
  if (m.t !== 's') return;
  for (const p of m.p ?? []) if (p[9]) p[9] = levels(p[9]);
  const s = { ...m, map, at: clockAt(m.n, performance.now()), P: index(m.p), Z: index(m.z), B: index(m.b), G: index(m.g), H: index(m.h), D: index(m.d), R: index(m.rl ?? []) };
  for (const f0 of m.f) if (!news(f0)) { const f = f0[0] === 'yk' || f0[0] === 'yf' ? [f0[0], SPOTS[f0[1]].x, SPOTS[f0[1]].y, f0[1]] : f0; fx.push({ f, life: LASTS[f[0]] ?? (f[0] === 'h' || f[0] === 'a' || f[0] === 'ho' || f[0] === 'hu' ? 0.9 : f[0] === 'hn' ? 1.4 : f[0] === 'j' || f[0] === 'k' || f[0] === 'ha' ? 2.6 : 0.3) }); }
  for (const [x, y, r, danger] of m.e) rings.push({ x, y, r, danger, life: 0.35 });
  const prev = snaps.at(-1);
  if (prev) for (const z of prev.z) if (!s.Z.has(z[0]) && m.phase === 'play' && z[3] !== BONE && z[3] !== COPY && z[3] !== GHOST && !(s.ft?.[4]?.[2] && z[3] >= FIRST_BOSS)) for (let n = z[3] >= FIRST_BOSS ? 8 : 1; n--;) splat(z[1], z[2], ZOMBIES[z[3]].r);
  if (prev && m.phase === 'play' && !flat && !MAPS[map].fps) knocks(s, prev);
  listen(s, prev, me, MAPS[map].fps && !flat ? aim.yaw : null);
  snaps.push(s);
  if (snaps.length > 30) snaps.shift();
  if (m.sv && m.phase === 'play') feel(s, prev); else if (!$('shooter').hidden) shooter({});
  if (m.phase !== phase || !prev) { if (!MAPS[map].fps) { hits.reset(); struck.clear(); } if (m.phase === 'play' && MAPS[map].fps) { aim.reset(s.P.get(me)?.[5] || 0); hits.reset(); clearShooter(); announce(flat ? 'Vise avec la souris, garde le clic gauche appuyé pour tirer.' : 'Tourne-toi avec la souris, garde le clic gauche appuyé pour tirer.'); announce('Attention aux câbles : quand ils crépitent, écarte-toi ou saute avec Espace !'); } phase = m.phase; setup = false; if (phase === 'play') { ranked = null; opened = false; } mine = null; if (phase === 'play') document.activeElement?.blur(); renderLobby(); }
  const p = s.P.get(me);
  if (p) {
    if (lastHp - p[3] >= 8 && !calm.matches) shake = 1; // seulement pour les gros coups
    lastHp = p[3];
    if (!mine || !p[4] || Math.hypot(mine.x - p[1], mine.y - p[2]) > 90) mine = { x: p[1], y: p[2], vx: 0, vy: 0 };
    if (s.tw) feet(s.tw);
    mine.sx = p[1]; mine.sy = p[2]; mine.seen = s.at; mine.alive = !!p[4]; mine.speed = p[7];
  }
  if (m.phase !== 'play') met.clear();
  else if (!MAPS[map].arena) for (const z of m.z) if (ZOMBIES[z[3]].hint && !met.has(z[3])) { met.add(z[3]); announce(`${ZOMBIES[z[3]].name} : ${ZOMBIES[z[3]].hint}`); }
  if (m.phase === 'play' && m.v && !snaps.at(-2)?.v) announce(map ? 'Attention, un transpalette arrive ! Quitte son allée.' : 'Course de chaises à roulettes ! Sors des allées fléchées.');
  else if (m.phase === 'play' && m.v && snaps.at(-2).v[0] !== m.v[0]) announce(m.v[0] ? 'Les chaises repassent, de haut en bas !' : 'Les chaises repassent, en travers de la salle !');
  if (m.phase === 'play' && m.gag && !snaps.at(-2)?.gag) announce(GAGS[m.gag[0]].text);
  picking = !!m.c || !!m.dice || !!m.st;
  if (film !== !!m.outro) { film = !!m.outro; if (!film && m.won) hear('win'); renderLobby(); }
  if (paused !== m.paused) { paused = m.paused; menu(paused); }
  if (mode !== 'solo' && (phase !== 'play' || s.vote && !paused) && !$('pause').hidden) menu(false);
  if (s.tw && m.phase === 'play') towerTalk(s.tw); tale(s); vote(s.vote); rest(s.rest); hud(s); choice(s); dice(s); styles(s);
}
// Menu de la touche Échap. En solo il met la partie en pause ; à plusieurs elle continue : la pause, la reprise et le retour au menu se votent.
function menu(on) {
  const solo = mode === 'solo', halt = !solo && paused; restKey = '';
  $('pause').hidden = !on; if (!on) return void document.activeElement?.blur();
  $('pause-title').textContent = solo || halt ? 'Pause' : 'Menu';
  $('resume').textContent = 'Reprendre'; $('resume').disabled = false; $('resume').removeAttribute('aria-pressed');
  $('halt').hidden = solo || halt; $('halt-label').textContent = roster.size > 1 ? 'Proposer une pause' : 'Mettre en pause'; $('rest').hidden = !halt; $('pause-esc').hidden = halt;
  $('quit').textContent = solo ? 'Retour au menu' : roster.size > 1 ? "Proposer le retour au menu" : 'Retour au menu';
  $('pause-text').textContent = solo ? 'La partie en cours sera perdue si tu reviens au menu.' : halt ? '' : roster.size > 1 ? "Attention, la partie continue. Toute l'équipe vote : il faut une majorité de oui." : 'Attention, la partie continue.';
  $('mouse-box').hidden = !MAPS[map].fps || flat; $('mouse').value = aim.speed;
  if (halt) document.activeElement?.blur(); else $('resume').focus(); // la pause votée tombe en plein jeu : Espace ne doit pas voter tout seul
}
// Pause votée à plusieurs : qui veut reprendre, puis le compte à rebours.
let restKey = '';
function rest(r) {
  const key = JSON.stringify([r, roster.size]); if (!r || key === restKey) return; restKey = key;
  const [yes, all, left] = r, mineToo = yes.includes(me), need = Math.floor(all / 2) + 1;
  $('resume').textContent = left ? `Reprise dans ${left}…` : mineToo ? 'Tu as voté oui' : all > 1 ? 'Oui, on reprend' : 'Reprendre'; $('resume').disabled = !!left; $('resume').setAttribute('aria-pressed', mineToo);
  $('rest-text').textContent = left ? 'Tout le monde en place !' : `${yes.length} oui sur ${need} ${need > 1 ? 'nécessaires' : 'nécessaire'} pour reprendre.`;
  $('rest-who').textContent = yes.length ? 'Ont dit oui : ' + yes.map(id => id === me ? 'toi' : roster.get(id)?.name ?? 'un collègue').join(', ') : 'La partie est arrêtée pour toute l\'équipe.';
}
// Proposer la pause, ou voter pour la reprise. Un second appui retire son oui.
const halt = () => { if (mode === 'solo') return send({ t: 'pause', on: !paused }); send({ t: 'pause', on: !paused || !!snaps.at(-1)?.rest?.[0].includes(me) }); if (!paused) menu(false); };
$('halt').onclick = halt;
addEventListener('keydown', e => { if (e.key.toLowerCase() === 'p' && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey && joined && phase === 'play' && $('tale').hidden && !['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) && !document.querySelector('dialog[open]')) halt(); });
// Vote en cours, retour au menu ou pause : bandeau en bas de l'écran, sans arrêter la partie.
let voteKey = '';
function vote(v) {
  $('vote').hidden = !v; const key = JSON.stringify([v, roster.size]); if (!v || key === voteKey) return; voteKey = key;
  const [by, left, yes, no, all, kind] = v, what = kind === 'pause' ? 'une pause' : 'de revenir au menu', said = yes.includes(me) ? 'yes' : no.includes(me) ? 'no' : '';
  $('vote-title').textContent = by === me ? `Tu proposes ${what}` : `${roster.get(by)?.name ?? 'Un collègue'} propose ${what}`;
  $('vote-text').textContent = `${yes.length} oui, ${no.length} non. Il faut ${Math.floor(all / 2) + 1} oui sur ${all}. Encore ${left} s.`;
  for (const id of ['yes', 'no']) $('vote-' + id).setAttribute('aria-pressed', said === id);
}
for (const id of ['yes', 'no']) $('vote-' + id).onclick = e => { e.currentTarget.blur(); send({ t: 'vote', yes: id === 'yes' }); };
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (!$('vote').hidden && !e.repeat && (k === 'o' || k === 'n')) send({ t: 'vote', yes: k === 'o' }); });
// Introduction en cours : bouton « Passer », avec le compte des joueurs qui l'ont déjà pressé.
let cue = 0;
function tale(s) {
  const box = $('tale'), told = s.phase === 'play' ? s.intro : s.outro, on = !!told, what = s.outro ? 'la cinématique' : "l'introduction";
  if (on && box.hidden) cue = 0;
  box.hidden = !on; if (!on) return;
  const [, done, all, who] = told, mineDone = who.includes(me), text = mineDone ? `On attend les autres (${done} sur ${all})` : all > 1 && done ? `Passer ${what} (${done} sur ${all})` : `Passer ${what}`;
  if ($('skip').textContent !== text) $('skip').textContent = text; $('skip').disabled = mineDone;
}
$('skip').onclick = e => { e.target.blur(); send({ t: 'skip' }); };
addEventListener('keydown', e => { if (!$('tale').hidden && !e.repeat && performance.now() - typedAt > 1500 && ['Escape', 'Space', 'Enter'].includes(e.code)) { e.preventDefault(); send({ t: 'skip' }); } });
// Heure d'un état du jeu, d'après l'horloge de l'hôte. Les messages arrivent par à-coups : s'y fier ferait trembler l'image.
let lag = null;
function clockAt(n, now) {
  const t = n * TICK * 1000, gap = now - t;
  lag = lag === null || Math.abs(gap - lag) > 300 ? gap : lag + (gap - lag) * 0.03;
  return t;
}
const index = a => new Map(a.map(e => [e[0], e]));

// --- Interface --------------------------------------------------------------
function note(t) { $('note').textContent = t; $('note').hidden = !t; }
function person(id) {
  const r = roster.get(id), li = document.createElement('li'), dot = document.createElement('span'), nm = document.createElement('span');
  dot.className = 'dot'; dot.style.background = r?.color ?? '#999';
  nm.className = 'nm'; nm.textContent = (r?.name ?? '…') + (id === me ? ' (toi)' : '');
  li.append(dot, nm);
  return li;
}
const help = () => { $('how').textContent = MAPS[map].side ? 'ou les flèches pour bouger et grimper, Espace pour sauter. Tes armes attaquent toutes seules.' : MAPS[map].fps ? 'pour bouger, la souris pour viser, clic gauche pour tirer, Espace pour sauter, A pour faire demi-tour.' : 'ou les flèches pour bouger. Tes armes attaquent toutes seules.'; };
function renderLobby() {
  showJob(); // l'arme de départ dépend de la carte
  $('join').hidden = joined; $('lobby').hidden = !joined;
  $('panel').hidden = (phase === 'play' || film) && joined; $('hud').hidden = !joined || phase !== 'play';
  const solo = mode === 'solo', all = [...roster.values()], waited = all.filter(r => !r.ready).map(r => r.name), again = phase === 'over';
  $('heading').textContent = !joined ? 'Open Space Survivor' : !again ? "Salle d'attente" : snaps.at(-1)?.won ? 'Victoire !' : 'Fin de partie';
  $('chat').hidden = solo; $('panel').classList.toggle('talk', joined && !solo);
  $('team-room').hidden = $('ready-box').hidden = solo;
  $('board').hidden = !again || setup; $('room').hidden = again && !setup;
  $('swap').hidden = !again; $('swap').textContent = setup ? 'Revoir le tableau' : 'Changer de métier';
  $('count').textContent = `${all.length} sur 8`;
  $('roster').replaceChildren(...[...roster.keys()].map(id => {
    const li = person(id), tag = document.createElement('span'), ok = roster.get(id).ready, role = document.createElement('span');
    role.className = 'role'; role.textContent = JOBS[roster.get(id).job].name; li.querySelector('.dot').replaceWith(face(roster.get(id).job, roster.get(id).color)); li.append(role);
    tag.className = ok ? 'tag ok' : 'tag'; tag.textContent = ok ? 'Prêt' : 'En attente'; li.append(tag);
    return li;
  }));
  // Le choix du métier suit le joueur : écran d'accueil, puis lobby et écran de fin.
  const slot = $(joined ? 'job-slot' : 'picks');
  if (!slot.contains($('job'))) { slot.prepend($('job')); (joined ? $('job') : $('info-home')).append($('job-info')); }
  // Après une partie, la carte et la difficulté de la suivante se choisissent sous le tableau.
  const maps = again ? $('next') : slot, levels = again ? $('next') : joined ? slot : $('desk'), [pickedMap, pickedHard] = joined ? wish : [map, hard];
  if ($('map').parentElement !== maps || $('hard').parentElement !== levels) { maps.append($('map')); levels.append($('hard')); }
  $('next').hidden = !again;
  for (const radio of $('maps').querySelectorAll('input')) radio.checked = +radio.value === pickedMap;
  for (const radio of $('levels').querySelectorAll('input')) radio.checked = +radio.value === pickedHard;
  help();
  mark('maps'); mark('levels'); $('ready-box').classList.toggle('on', !!roster.get(me)?.ready); $('go').classList.toggle('alone', solo); $('room').classList.toggle('alone', solo);
  $('ready').checked = !!roster.get(me)?.ready; $('ready-text').textContent = $('ready').checked ? 'Prêt !' : 'Je suis prêt';
  $('start').disabled = !solo && waited.length > 0;
  const plan = again ? `${MAPS[pickedMap].name}, en ${LEVELS[pickedHard].name}. ` : '';
  $('waiting').textContent = plan + (solo ? '' : waited.length ? `On attend : ${waited.join(', ')}.` : 'Tout le monde est prêt.');
  invite();
  const s = snaps.at(-1);
  $('panel').classList.toggle('after', joined && again); $('panel').classList.toggle('many', joined && again && s?.board?.length > 4); // grande équipe : lignes plus serrées, pour garder la suite à l'écran
  $('result').hidden = !again; $('start-text').textContent = again && pickedMap === map && pickedHard === hard ? 'Rejouer' : 'Lancer la partie';
  if (phase === 'over' && s) {
    const k = s.p.reduce((n, p) => n + p[6], 0);
    const last = BOSSES[lastBoss(map)]; $('result').textContent = s.won && MAPS[map].key === 'tournee' && !last ? `Mission accomplie : ${MAPS[map].saved}. En ${clock(s.time)}, ${solo ? 'tu as' : "l'équipe a"} éliminé ${k} zombies.` : s.won && lastBoss(map) === undefined ? `${solo ? 'Tu as' : "L'équipe a"} nettoyé les cinq étages et ${MAPS[map].saved}. En ${clock(s.time)}, ${solo ? 'tu as' : "l'équipe a"} éliminé ${k} zombies.` : s.won ? `${BOSSES[lastBoss(map)].name} est ${BOSSES[lastBoss(map)].name.startsWith('La ') ? 'battue' : 'battu'} et ${MAPS[map].saved}. En ${clock(s.time)}, ${solo ? 'tu as' : "l'équipe a"} éliminé ${k} zombies.` : `${solo ? 'Tu as' : "L'équipe a"} tenu ${clock(s.time)}, ${MAPS[map].arena ? `et ${BOSSES[lastBoss(map)].name} a gardé ${s.boss?.[1] ?? 100}\u00a0% de sa vie` : `jusqu'à la vague ${s.wave} et au niveau ${s.lvl}`}. ${solo ? 'Tu as' : 'Elle a'} éliminé ${k} zombie${k > 1 ? 's' : ''}.`;
    if (s.won && last) $('result').prepend(Object.assign(document.createElement('strong'), { id: 'last-word', textContent: `«\u00a0${BOSSES[lastBoss(map)].last}\u00a0»` }));
    $('result').append(` Difficulté : ${LEVELS[hard].name}.`);
    if (opened) $('result').append(el('b', 'rank new', `Nouvelle carte ouverte : ${MAPS[ARENA].name}. Le maître de Gryzzly ${mode === 'solo' ? "t'y" : 'vous y'} attend.`));
    if (ranked) $('result').append(el('b', ranked.place ? 'rank new' : 'rank', rankText(ranked)));
    if (s.board) scores(s.board);
  }
}
// Comment inviter : l'adresse du réseau local, ou le code de la partie en ligne.
function invite() {
  const n = net, ready = n?.state === 'ready', bad = n?.state === 'error';
  $('invite').hidden = mode === 'join' && !ready;
  $('invite-text').textContent = !n ? 'Pour rejoindre, tes collègues ouvrent cette adresse sur le même réseau :' : ready ? 'Donne ce code à tes amis :' : bad ? n.text : 'Ouverture de la partie en ligne…';
  $('urls').hidden = !!n; $('urls').replaceChildren(...(urls.length ? urls : ['Aucun réseau détecté : connecte ce PC au réseau, puis reviens au menu.']).map(u => el('div', '', u)));
  $('net').hidden = !n; $('net-code').hidden = $('copy').hidden = $('net-more').hidden = !ready; $('net-code').textContent = n?.code ?? ''; $('retry').hidden = !bad || mode !== 'online';
}
$('retry').onclick = () => openDoor(state => send({ t: 'door', net: state }));
$('copy').onclick = async () => {
  const text = `Viens jouer à Open Space Survivor avec moi !\nCode de la partie : ${net.code}\n` + (site || via === 'web' ? `Ouvre ce lien dans ton navigateur, sans rien installer : ${WEB}#${net.code}` : `Lance le jeu, choisis « Multijoueur en ligne », puis tape le code.\nPour télécharger le jeu : ${PROJECT}`);
  try { await navigator.clipboard.writeText(text); } catch { // presse-papiers réservé aux pages sûres : l'ancienne méthode marche partout
    const box = document.body.appendChild(Object.assign(document.createElement('textarea'), { value: text })); box.select(); document.execCommand('copy'); box.remove();
  }
  $('copy').textContent = 'Invitation copiée !'; setTimeout(() => { $('copy').textContent = "Copier l'invitation"; }, 2500);
};
// Résultat de la partie face au classement gardé par l'hôte.
function rankText({ place, best }) {
  const mineOnly = mode === 'solo', was = best && (best.won ? `victoire en ${clock(best.time)}` : MAPS[map].arena ? `boss entamé à ${best.wave}\u00a0%` : `vague ${best.wave}`) + ` en ${LEVELS.find(l => l.key === best.level)?.name ?? best.level}`;
  if (!place) return best ? `${mineOnly ? 'Ton record' : "Le record de l'équipe"} tient toujours : ${was}.` : '';
  const at = place === 1 ? 'Première place' : `${place}e place`;
  return `${best ? 'Nouveau record !' : 'Entrée au classement !'} ${at} ${mineOnly ? 'en solo' : 'des équipes'} sur cette carte.`;
}
// Petit portrait d'un joueur, à sa couleur et dans la tenue de son métier.
function face(job, color) {
  const c = el('canvas', 'face'); c.width = c.height = 96;
  portrait(c, job, color);
  return c;
}
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
// Tableau de fin : une ligne par joueur avec ses titres ; seul, tous les compteurs sans titre.
function scores(board) {
  const num = n => n.toLocaleString('fr-FR'), rows = board.map(([id, name, color, job, ...v]) => ({ id, name, color, job, ...Object.fromEntries(STATS.map((s, i) => [s.key, v[i]])) }));
  if (mode === 'solo') {
    const list = el('dl', 'tiles');
    for (const { key, label } of STATS) if (key !== 'revives' && key !== 'downs') { const box = el('div'); box.append(el('dt', '', label), el('dd', '', num(rows[0][key]))); list.append(box); }
    return $('board').replaceChildren(list);
  }
  const won = award(rows), table = el('table'), head = el('tr'), body = el('tbody'), top = el('thead'), shown = [['kills', 'Zombies'], ['damage', 'Dégâts'], ['revives', 'Relevés']];
  for (const t of ['Joueur', 'Titres', ...shown.map(s => s[1])]) { const th = el('th', '', t); th.scope = 'col'; head.append(th); }
  for (const [r, titles] of rows.map((r, i) => [r, won[i]]).sort((a, b) => b[0].kills - a[0].kills)) {
    const tr = el('tr', r.id === me ? 'mine' : ''), who = el('th'), box = el('div', 'who'), names = el('div'), list = el('td', 'titles');
    who.scope = 'row'; names.append(el('span', 'nm', r.name + (r.id === me ? ' (toi)' : '')), el('span', 'role', JOBS[r.job].name)); box.append(face(r.job, COLORS[r.color]), names); who.append(box);
    for (const t of titles) { const chip = el('span', 'title'); chip.title = `${t.why} (${num(r[t.stat])})`; chip.append(el('b', '', t.name), el('span', '', ` ${chip.title}`)); list.append(chip); }
    tr.append(who, list, ...shown.map(([key, label]) => { const td = el('td', 'num', num(r[key])); td.dataset.label = label; return td; }));
    body.append(tr);
  }
  top.append(head); table.append(top, body); $('board').replaceChildren(table);
}
const clock = t => `${Math.floor(t / 60)} min ${String(t % 60).padStart(2, '0')} s`;
// Annonces : vie gagnée (+), joueur mort (x), joueur revenu (r).
let newsTimer, newsLines = [];
const met = new Set(); // zombies déjà annoncés dans cette partie
function announce(line) {
  newsLines.push(line); newsLines = newsLines.slice(-3);
  $('news').textContent = newsLines.join('\n'); $('news').hidden = false;
  clearTimeout(newsTimer); newsTimer = setTimeout(() => { newsLines = []; $('news').hidden = true; }, 4500);
}
function news([kind, id, ok]) {
  if (kind === 'se') { announce(id === me ? "Tu te relèves tout seul ! Une seule fois par partie." : `${roster.get(id)?.name ?? 'Un collègue'} se relève tout seul !`); return true; }
  if (kind === 'cv') { announce(id ? 'La chaîne du froid est sauvée : les zombies gèlent sur place !' : 'La glace a fondu : les zombies congelés se réveillent !'); return true; }
  if (kind === 'v') { const e = EVENTS[id]; announce(ok ? e.win : e.lose); return true; }
  if (!'+xr'.includes(kind)) return false;
  const who = roster.get(id)?.name ?? 'Un collègue';
  announce(kind === '+' ? 'Le boss lâche une vie bonus pour le groupe !' : kind === 'x' ? (id === me ? "Tu n'as pas survécu." : `${who} n'a pas survécu.`) : id === me ? 'Tu reviens grâce à une vie du groupe !' : `${who} revient grâce à une vie du groupe !`);
  return true;
}

const styles = s => openStyles(s, { me, name: id => roster.get(id)?.name ?? '…', pick: i => { hear('pick'); send({ t: 'style', i }); } });
// Choix d'une amélioration : tout le monde est en pause pendant ce temps.
let choiceKey = '';
function choice(s) {
  const c = s.phase === 'play' ? s.c : null, mineOffers = c?.o.find(o => o[0] === me)?.[1], up = s.P.get(me)?.[9];
  $('choice').hidden = !c;
  if (!c) { choiceKey = ''; return; }
  $('timer').textContent = mineOffers ? `Choix automatique dans ${c.left} s` : `On attend ${c.o.map(o => roster.get(o[0])?.name ?? '…').join(', ')} (${c.left} s)`;
  const key = s.lvl + ':' + (mineOffers ?? 'ok');
  if (key === choiceKey) return;
  choiceKey = key;
  $('choice-title').textContent = mineOffers ? `Niveau ${s.lvl} : choisis ta prime` : 'Choix enregistré';
  $('cards').replaceChildren(...(mineOffers ?? []).map((u, i) => {
    const b = document.createElement('button'), n = document.createElement('strong'), l = document.createElement('span'), t = document.createElement('span'), lvl = up?.[u] ?? 0, max = UPGRADES[u].max, next = MAPS[map].arena && u !== UP.snack ? max : lvl + 1, last = next === max; // dans l'arène, chaque niveau mène droit au pouvoir ultime
    n.textContent = UPGRADES[u].name; t.textContent = next > lvl + 1 ? 'Passe directement au niveau maximal.' : describe(UPGRADES[u], next, mode === 'solo');
    l.className = 'lvl'; l.textContent = u === UP.snack ? 'Effet immédiat' : last ? 'Niveau ultime' : lvl ? 'Amélioration' : 'Nouveau';
    b.append(band(u, i + 1), icon(UPGRADES[u].key), l, n, t);
    b.classList.toggle('ultimate', last);
    if (last && UPGRADES[u].ultimate) {
      const power = document.createElement('span'), title = document.createElement('b');
      power.className = 'power'; title.textContent = 'Pouvoir ultime'; power.append(title, tower && u === UP.shoes ? 'Tu sautes une deuxième fois en l\'air, et tu accélères quand on te touche.' : powerOf(UPGRADES[u], mode === 'solo')); b.append(power); t.hidden = !t.textContent;
    }
    if (u !== UP.snack) b.append(steps(next, max));
    b.onclick = () => { hear(last ? 'ultimate' : 'pick'); send({ t: 'pick', i }); };
    return b;
  }));
}
addEventListener('keydown', e => { const m = /^(?:Digit|Numpad)([1-4])$/.exec(e.code); if (m && picking && !paused) $('cards').children[m[1] - 1]?.click(); });

// --- Lancer de dé pour l'objet unique ---------------------------------------
const D20_SVG = '<svg viewBox="0 0 100 110" aria-hidden="true"><path class="edge" d="M50 3 96 29v52L50 107 4 81V29z"/><path class="face" d="M50 24 80 76H20z"/><path class="line" d="M50 3v21M96 29 50 24 4 29M96 29 80 76l16 5M4 29l16 47L4 81M80 76 50 107 20 76"/></svg>';
let diceKey = '', rolled = new Map(); // joueur -> { n, at } : le dé tourne un instant avant de montrer son score
const SPIN = 1100;
function dice(s) {
  const d = s.phase === 'play' ? s.dice : null; $('dice').hidden = !d;
  if (!d) { diceKey = ''; rolled.clear(); return; }
  const [left, round, win, rows, what = 1] = d, prize = RELICS[what], now = performance.now();
  for (const [id, n] of rows) { if (!n) rolled.delete(id); else if (!rolled.has(id)) rolled.set(id, { n, at: calm.matches ? 0 : now }); }
  const shown = id => { const q = rolled.get(id); return q ? now - q.at > SPIN ? q.n : -1 : 0; }, mineRow = rows.find(q => q[0] === me), can = win === null && mineRow?.[2] && !mineRow[1], name = id => id === me ? 'Toi' : roster.get(id)?.name ?? 'Un collègue';
  $('dice-title').textContent = `Objet unique : ${prize.the}`; if ($('dice-item').dataset.n !== String(what)) { $('dice-item').dataset.n = what; $('dice-item').replaceChildren(relicIcon(what)); }
  $('dice-text').textContent = win !== null ? (win === me ? prize.won : `${name(win)} remporte l'objet ! ${prize.seen}`)
    : round > 1 ? 'Égalité ! Les ex æquo relancent.' : "Le plus gros score gagne l'objet.";
  $('dice-roll').hidden = !can; $('dice-left').textContent = win === null && rows.some(q => q[2] && !q[1]) ? `Lancer automatique dans ${left} s` : ' ';
  const key = JSON.stringify([win, rows.map(q => [q[0], shown(q[0]), q[2]])]); if (key === diceKey) return; diceKey = key;
  $('dice-rows').replaceChildren(...rows.map(([id, , inRace]) => {
    const li = document.createElement('li'), die = document.createElement('div'), b = document.createElement('b'), who = document.createElement('span'), n = shown(id);
    die.className = 'd20'; die.innerHTML = D20_SVG; b.textContent = n > 0 ? n : n ? '' : '?'; die.append(b); die.classList.toggle('spin', n < 0); die.classList.toggle('crit', n === 20); die.classList.toggle('fail', n === 1); die.style.setProperty('--c', roster.get(id)?.color ?? '#999');
    who.textContent = name(id); const em = document.createElement('em'); em.textContent = win === id ? 'Gagné !' : n === 20 ? 'Coup critique !' : n === 1 ? 'Échec critique' : ' ';
    li.classList.toggle('win', win === id); li.classList.toggle('out', win !== null ? win !== id : !inRace); li.append(die, who, em); return li;
  }));
}
$('dice-roll').onclick = () => send({ t: 'roll' });
addEventListener('keydown', e => { if (!$('dice').hidden && !$('dice-roll').hidden && !e.repeat && ['Space', 'Enter'].includes(e.code)) { e.preventDefault(); send({ t: 'roll' }); } });

const taskOf = (ft, id) => ft?.[5] ? ft[5][2].find(q => q[0] === id)?.[1] : undefined; // tâche à déclarer, -1 si c'est fait
// Consigne différente pour celui qui est visé et pour ses collègues : [nature, ordre, explication], ou rien.
function ownTip(ft) {
  const [kind, rows] = ft?.[8] || [], tip = ft?.[0], mine = rows?.some(r => r[0] === me), name = rows?.length && roster.get(rows[0][0])?.name || 'Un collègue', task = taskOf(ft, me), todo = task >= 0 && TASKS[ft[5][3] + task];
  if (tip === TIP.hours && todo) return ['go', 'COURS SUR TA CASE', `Déclare « ${todo.text} » sur la case ${todo.on}.`];
  if (tip === TIP.hours && task === -1) return ['go', 'C\'EST VALIDÉ', 'Tes heures sont déclarées !'];
  if (tip === TIP.badge && kind === DUTY.badge) return mine ? ['go', 'COURS BADGER', 'Votre badge ! Va à la borne jaune, vite !'] : ['info', 'DÉGAGEZ LE PASSAGE', `${name} doit badger à la borne.`];
  if (tip === TIP.expired && kind === DUTY.label && !mine) return ['danger', 'ÉCARTE-TOI', `${name} est périmé : ne reste pas à côté !`];
  if (tip === TIP.honey && kind === DUTY.honey) return mine ? ['danger', 'EMMÈNE-LE AU LOIN', 'Tu portes le miel, il te suit ! Éloigne-toi des autres.'] : ['hit', 'FRAPPEZ', `Il suit le miel de ${name} : frappez-le, et évitez les flaques !`];
  if (tip === TIP.bomb && kind === DUTY.bomb && mine) return ['danger', 'COURS AU BORD', mode === 'solo' ? 'Tu portes le dossier urgent : pose-le au bord, il laisse une faille au sol !' : 'Tu portes le dossier urgent : pose-le au bord, loin des autres !'];
  if (tip === TIP.order && kind === DUTY.order && rows.find(r => r[0] === me)?.length === 1) return ['go', 'COMMANDE PRÊTE', 'Tu as tous tes colis !'];
  if (tip === TIP.towers && mode === 'solo') return ['team', 'VA À LA POINTEUSE', 'Reste dans le cercle bleu jusqu\'à la fin !'];
  return null;
}
// La consigne du moment, en grand : un ordre et sa couleur, l'explication, les secondes qui restent, et une coche quand on est bien placé.
const SIGN = { danger: '<path d="M12 2 23 21H1Z"/><path class="in" d="M11 9h2v6h-2zM11 16.5h2v2h-2z"/>', go: '<path d="M2 9h10V3l10 9-10 9v-6H2z"/>', team: '<circle cx="7" cy="7" r="4"/><circle cx="17" cy="7" r="4"/><path d="M0 21c0-6 3-9 7-9s5 2 5 2 1-2 5-2 7 3 7 9z"/>', hit: '<path d="M13 1 3 14h7l-2 9 12-14h-8z"/>', info: '<circle cx="12" cy="12" r="11"/><path class="in" d="M11 10h2v8h-2zM11 6h2v2h-2z"/>' };
let order = '', placed = -1e9, metAt = 0; // metAt : arrivée du boss
function orderHud(s, b) {
  const box = $('boss-tip'), [tip, left] = s.ft ?? [0, 0], aid = aids.level, [kind, title, text] = advice(aid, tip, ownTip(s.ft)) ?? (!tip && HINTS[b[0]] && (aid > 1 || aid && performance.now() - metAt < 14000) ? ['info', 'À RETENIR', HINTS[b[0]]] : ['', '', '']), key = title + text;
  const spot = aid > 1 && mine?.alive && !MAPS[map].fps ? guideNow(s, { id: me, x: mine.x, y: mine.y }) : null; if (spot?.ok) placed = performance.now();
  box.hidden = !title; if (order !== key) { order = key; box.className = title && !text ? kind + ' bare' : kind; box.replaceChildren(); if (title) { box.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${SIGN[kind]}</svg><b></b><span></span><i></i><em>✓ Bien placé</em>`; box.children[1].textContent = title; box.children[2].textContent = text; if (kind !== 'info') { void box.offsetWidth; box.classList.add('new'); } } }
  $('boss').classList.toggle('low', b[0] === 35); // le Péage est tout en haut : la consigne passe à gauche
  if (title) { box.children[3].textContent = tip && left ? left : ''; box.classList.toggle('last', left > 0 && left < 3); box.classList.toggle('ok', performance.now() - placed < 220); }
  const next = s.ft?.[9], soon = next && aid > 1 ? `À suivre : ${SOON_NAMES[next[0]]}${next[1] && !(tip && left) ? ` dans ${next[1]} s` : ''}` : ''; $('boss-soon').hidden = !soon; if ($('boss-soon').textContent !== soon) $('boss-soon').textContent = soon;
}
// Où aller, d'après la consigne du moment.
const guideNow = (s, at) => guide({ ft: s.ft, zones: s.w, zombies: s.z, team: s.p.filter(p => p[4]).map(p => p[0] === me ? at : { id: p[0], x: p[1], y: p[2] }), me, at, obstacles: withDeck(MAPS[map].obstacles, s.rd?.[5]), rd: s.rd, tw: s.tw });
let introFor = -1, introTimer;
function bossHud(s) {
  const b = s.phase === 'play' ? s.boss : null, info = b && BOSSES[b[0]];
  $('boss').hidden = !b;
  if (!b) { if (introFor >= 0 && s.phase === 'play') { quote(introFor, 'last'); if (introFor === YETI) announce(`Le froid est vaincu : ${mode === 'solo' ? 'ta batterie reste pleine' : 'vos batteries restent pleines'} pendant 60 secondes.`); if (introFor === RARE) announce(`Plus d'heures à déclarer ! ${mode === 'solo' ? 'Tu cours' : "Toute l'équipe court"} plus vite pendant ${HOURS.reward} secondes.`); } else if (s.phase !== 'play') hush(); introFor = -1; return; }
  $('boss-name').textContent = `${info.name}, ${info.title}`;
  orderHud(s, b);
  const week = s.ft?.[4], page = week ? week.slice(0, 2).join() : ''; // calendrier de Samuel
  $('boss-week').hidden = !week; if (week && $('boss-week').dataset.page !== page) { $('boss-week').dataset.page = page; $('boss-week').replaceChildren(...[`Semaine ${week[1]}`, ...DAYS].map((d, i) => { const e = document.createElement('span'); e.textContent = d; e.className = i ? i - 1 === week[0] ? 'today' : i - 1 < week[0] ? 'past' : '' : 'week'; return e; })); }
  $('boss-hp').style.width = b[1] + '%'; $('boss-hp').style.background = info.color;
  if (introFor === b[0]) return;
  introFor = b[0]; metAt = performance.now(); quote(b[0], 'line');
}
const hush = () => { $('intro').hidden = true; $('hud').classList.remove('speech', 'farewell'); $('hud').style.removeProperty('--shout'); };
// Le mot du boss quand il arrive (line) ou quand il est battu (last).
function quote(n, key) {
  const { name, title, color, [key]: words } = BOSSES[n], last = key === 'last', box = $('intro');
  $('intro-name').textContent = last ? `Les derniers mots de ${name}`.replace('de Le ', 'du ').replace(/de L(a |')/, 'de l$1') : `${name}, ${title}`; $('intro-line').textContent = `«\u00a0${words}\u00a0»`;
  box.className = key; box.style.borderColor = color; box.hidden = true; void box.offsetWidth; box.hidden = false; // relance l'animation
  clearTimeout(introTimer); introTimer = setTimeout(hush, 5500);
  $('hud').classList.toggle('speech', !last); $('hud').classList.toggle('farewell', last); $('hud').style.setProperty('--shout', box.offsetHeight + 4 + 'px'); // le reste descend sous le bandeau
}
// Bandeau en haut de la carte : arme, bonus passif ou soin, avec la touche du clavier à droite.
function band(u, key) {
  const kind = UPGRADES[u].weapon ? 'weapon' : u === UP.snack ? 'heal' : 'passive', box = document.createElement('span'), text = document.createElement('span'), k = document.createElement('kbd');
  box.className = `band ${kind}`; text.textContent = { weapon: 'Arme', passive: 'Bonus passif', heal: 'Soin' }[kind]; k.textContent = key;
  box.append(icon(kind), text, k);
  return box;
}
// « 3 sur 6 », avec une case par niveau ; la case du niveau proposé est mise en avant.
function steps(at, max) {
  const box = document.createElement('span'), bar = document.createElement('span'), text = document.createElement('span');
  box.className = 'steps'; bar.className = 'pips'; bar.setAttribute('aria-hidden', 'true'); text.textContent = `${at} sur ${max}`;
  for (let i = 1; i <= max; i++) { const pip = document.createElement('i'); pip.className = i < at ? 'had' : i === at ? 'next' : ''; bar.append(pip); }
  box.append(bar, text);
  return box;
}

// Événement surprise : nom, consigne, avancement et compte à rebours.
let eventFor = -1;
function eventHud(s) {
  const e = s.phase === 'play' ? s.ev : null, box = $('event'), ring = s.phase === 'play' && s.ft?.[3] || (e?.[0] === EVENT.drill ? [e[2], e[3], e[4], e[7]] : null), hot = ring && mine?.alive && inFire(safeArea(...ring), mine.x, mine.y);
  $('burn').hidden = !hot; if (hot && performance.now() - scorch > 420) { scorch = performance.now(); hear('burn'); }
  const alert = s.phase === 'play' && s.cd?.[3], srv = s.phase === 'play' && !e && s.sv && (s.sv[0] && s.sv[1] || s.sv[3] > 0); const way = s.phase === 'play' && roadAlert(s.rd); box.hidden = !e && !alert && !srv && !way; if (way) return roadHud(box, way);
  if (srv) return serverHud(box, s.sv);
  if (!e && alert) return chainHud(box, alert);
  if (!e) { eventFor = -1; return; }
  const [kind, left, , , , n, total] = e, info = EVENTS[kind];
  if (eventFor !== kind) {
    eventFor = kind; $('event-icon').replaceChildren(icon('event' + kind)); $('event-name').textContent = info.name;
    box.style.animation = 'none'; void box.offsetWidth; box.style.animation = '';
  }
  const text = hot ? 'Tu brûles ! Cours au point vert !' : kind === EVENT.delivery && n >= total ? 'La voie est libre : touchez le colis !' : info.text, count = kind === EVENT.inventory || kind === EVENT.drill || (kind === EVENT.delivery && n < total) ? ` ${n} sur ${total}` : '';
  if ($('event-text').textContent !== text + count) $('event-text').textContent = text + count;
  $('event-left').textContent = `${left} s`; $('event-bar').style.width = left / info.time * 100 + '%';
  box.classList.toggle('late', left <= 5);
}

// Rupture de la chaîne du froid : trois sondes à scanner avant que la glace ne fonde.
function chainHud(box, alert) {
  const [left, total, probes] = alert, text = `Scannez les trois sondes, en restant dans leur cercle ! ${probes.filter(q => q[2] >= 100).length} sur ${probes.length}`;
  if (eventFor !== 'chain') { eventFor = 'chain'; $('event-icon').replaceChildren(icon('chain')); box.style.animation = 'none'; void box.offsetWidth; box.style.animation = ''; }
  const t = degrees(alert), title = `Rupture de la chaîne du froid : ${t > 0 ? '+' : t < 0 ? '−' : ''}${Math.abs(t)}\u00a0°C`; if ($('event-name').textContent !== title) $('event-name').textContent = title;
  if ($('event-text').textContent !== text) $('event-text').textContent = text;
  $('event-left').textContent = `${left} s`; $('event-bar').style.width = left / total * 100 + '%'; box.classList.toggle('late', left <= 5);
}

// Salle des serveurs : panne de courant, ou mise à jour forcée d'une arme.
function roadHud(box, [key, name, text, left, part]) {
  if (eventFor !== key) { eventFor = key; $('event-icon').replaceChildren(icon(key)); $('event-name').textContent = name; box.style.animation = 'none'; void box.offsetWidth; box.style.animation = ''; }
  if ($('event-name').textContent !== name) $('event-name').textContent = name; if ($('event-text').textContent !== text) $('event-text').textContent = text;
  $('event-left').textContent = left; $('event-bar').style.width = Math.max(0, Math.min(1, part)) * 100 + '%'; box.classList.toggle('late', key === 'bridge' || key === 'block' && parseInt(left) < 4);
}
function serverHud(box, sv) {
  const dark = !!sv[0], blocked = sv[4].find(r => r[0] === me)?.[1] ?? -1, left = dark ? sv[1] : sv[3], total = dark ? OUTAGE.last : PATCH.last, kind = dark ? 'dark' : 'patch';
  if (eventFor !== kind) { eventFor = kind; $('event-icon').replaceChildren(icon(dark ? 'event1' : 'patch')); $('event-name').textContent = dark ? 'Panne de courant !' : 'Mise à jour en cours'; box.style.animation = 'none'; void box.offsetWidth; box.style.animation = ''; }
  const text = dark ? flat ? "Tu ne vois plus qu'autour de toi. Les câbles sont sans danger." : 'Ta lampe de poche éclaire devant toi. Les câbles sont sans danger, mais le radar est éteint.' : blocked >= 0 ? `« ${UPGRADES[blocked].name} » redémarre et ne répond plus. Tes autres armes marchent.` : 'Tu as une seule arme : elle est épargnée.';
  if ($('event-text').textContent !== text) $('event-text').textContent = text;
  $('event-left').textContent = `${left} s`; $('event-bar').style.width = left / total * 100 + '%'; box.classList.toggle('late', false);
}

let hudKey = '', scorch = 0;
function hud(s) {
  bossHud(s); eventHud(s); const stuck = s.sv?.[3] > 0 ? s.sv[4].find(r => r[0] === me)?.[1] ?? -1 : -1; // arme en pleine mise à jour
  const key = JSON.stringify([s.phase, s.wave, s.left, s.lvl, s.xp, roster.size, !!s.boss, s.lives, stuck, s.tw && [s.tw[0], s.tw[5]], s.sv ? s.z.length : 0, s.p.map(p => [p[0], p[3], p[6], p[8], p[9], p[10], p[14]])]);
  if (key === hudKey) return;
  hudKey = key;
  $('wave').textContent = s.tw && s.tw[5] ? `Tous à l'ascenseur ! ${s.tw[5]} s` : s.tw ? `${STAGES[s.tw[0]].name} · vague ${s.wave} · ${s.boss ? 'battez le boss !' : `prochaine dans ${s.left} s`}` : MAPS[map].arena ? MAPS[map].name : s.boss ? `Vague ${s.wave} · battez le boss !` : `Vague ${s.wave} · prochaine dans ${s.left} s`;
  $('hud').classList.toggle('fps', !!MAPS[map].fps); if (MAPS[map].fps && s.sv) { const n = s.z.filter(z => ZOMBIES[z[3]].dmg).length, t = n > 1 ? `${n} zombies dans la salle` : n ? 'Un zombie dans la salle' : 'La salle est vide'; $('foes').textContent = t; } $('foes').hidden = !!s.boss;
  $('team').replaceChildren(...s.p.map(p => {
    const li = person(p[0]), k = document.createElement('span');
    k.textContent = p[10] === -1 ? 'R.I.P.' : p[10] > 0 ? `à terre ${p[10]} s` : p[6];
    li.append(k);
    if (MAPS[map].fps && p[0] !== me && p[4]) { const b = document.createElement('span'), i = document.createElement('i'); b.className = 'bar'; i.style.width = p[3] + '%'; i.style.background = p[3] > 35 ? '#5fe08f' : '#ff6b57'; b.append(i); li.append(b); }
    li.style.opacity = p[10] === -1 ? 0.45 : 1; if (p[10] > 0) k.style.color = '#ff9a8a';
    return li;
  }));
  $('lives').textContent = `♥ ${s.lives} vie${s.lives > 1 ? 's' : ''} de groupe`; $('lives').hidden = !s.lives;
  const p = s.P.get(me);
  $('xp').firstElementChild.style.width = s.xp + '%'; $('level').textContent = `Niveau ${s.lvl}`;
  const gold = () => { const li = document.createElement('li'); li.className = 'full'; li.append(relicIcon(p[14]), RELICS[p[14]].name); return [li]; };
  $('gear').replaceChildren(...p?.[14] && !MAPS[map].fps ? gold() : [], ...UPGRADES.flatMap((u, i) => {
    if (!p?.[9][i] || i === UP.snack || u.weapon && MAPS[map].fps) return []; // dans la salle des serveurs, les armes ont leur propre barre
    const li = document.createElement('li'); const full = p[9][i] === u.max; li.append(icon(u.key), `${u.name} ${full ? 'MAX' : `${p[9][i]}/${u.max}`}`); li.classList.toggle('full', full); li.classList.toggle('stuck', i === stuck); return [li];
  }));
  note(s.phase !== 'play' || !p || p[4] ? '' : p[10] === -1 ? MAPS[map].arena ? "Tu n'as pas survécu. Tes collègues peuvent encore gagner pour toi." : "Tu n'as pas survécu. Si l'équipe bat un boss, il a une chance sur deux de donner une vie." : p[8] ? `On te relève… ${p[8]} %` : `Tu es à terre. Un collègue a ${p[10]} s pour te relever, en restant à côté de toi.`);
}
// Choix coché mis en avant par une classe : les navigateurs un peu anciens ne connaissent pas :has().
function mark(id) { for (const r of $(id).querySelectorAll('input')) r.parentElement.classList.toggle('on', r.checked); }
function showJob() {
  const j = JOBS[job], w = UPGRADES[UP[startOf(job, map).key]], title = document.createElement('strong'), text = document.createElement('span'), start = document.createElement('span');
  title.textContent = j.name; text.textContent = j.text; start.className = 'first'; start.append(icon(w.key), `Arme : ${w.name}`);
  $('job-info').replaceChildren(title, text, start);
  mark('jobs');
}
job = validJob(+(localStorage.getItem('metier') ?? 0));
$('jobs').append(...JOBS.map((j, i) => {
  const label = document.createElement('label'), radio = document.createElement('input'), cv = document.createElement('canvas'), nm = document.createElement('span');
  Object.assign(radio, { type: 'radio', name: 'job', value: i, checked: i === job });
  radio.onchange = () => { job = i; localStorage.setItem('metier', i); showJob(); send({ t: 'job', job }); };
  cv.width = 144; cv.height = 144; cv.className = 'portrait'; nm.textContent = j.name;
  label.append(radio, cv, nm);
  return label;
}));
showJob();
$('name').value = localStorage.getItem('nom') ?? '';
$('name').focus();
// Ceux qui ouvrent l'adresse de l'hôte viennent rejoindre sa partie. Sur le site du jeu, on ne peut que rejoindre une partie en ligne, avec son code.
function entrance() {
  const guest = via !== 'host', web = via === 'web';
  $('online').hidden = $('online').disabled = guest; $('solo').hidden = $('solo').disabled = web; $('code-box').hidden = !web;
  $('multi-name').textContent = guest ? 'Rejoindre la partie' : 'Multijoueur local'; $('multi-text').textContent = guest ? "Jusqu'à 8 joueurs" : "Jusqu'à 8 sur le même réseau";
  if (web) for (const b of document.querySelectorAll('.top-open')) b.hidden = true; // le classement reste sur le PC de l'hôte
  if (guest) $('solo').before($('multi')); $('modes').dataset.via = via;
}
entrance(); $('code').value = $('ask-code').value = cleanCode(location.hash) || (sessionStorage.getItem('code') ?? '');
$('join').onsubmit = e => {
  e.preventDefault();
  if (ws && ws.readyState < 2) return; // connexion déjà en cours
  if (e.submitter?.value === 'online') { $('ask').showModal(); $('ask-create').focus(); return; }
  if (via === 'web') return joinWith($('code'));
  mode = e.submitter?.value ?? $('modes').firstElementChild.value;
  name = $('name').value.trim(); localStorage.setItem('nom', name); net = null; note(''); if (mode !== 'online') closeDoor(); connect();
};
// Jouer en ligne : créer une partie, ou rejoindre celle d'un ami avec son code.
function begin(how) { if (ws && ws.readyState < 2) return; mode = how; name = $('name').value.trim(); localStorage.setItem('nom', name); net = null; note(''); if (how !== 'online') closeDoor(); connect(); }
function joinWith(input) {
  const code = cleanCode(input.value); input.setCustomValidity(code.length === CODE ? '' : `Le code a ${CODE} lettres ou chiffres.`);
  if (!input.reportValidity()) return;
  called = code; lost = 0; sessionStorage.setItem('code', code); if ($('ask').open) $('ask').close(); begin('join');
}
for (const id of ['code', 'ask-code']) $(id).oninput = e => e.target.setCustomValidity('');
$('ask-create').onclick = () => { $('ask').close(); begin('online'); };
$('ask-form').onsubmit = e => { e.preventDefault(); joinWith($('ask-code')); };
$('ask-close').onclick = () => $('ask').close();
if (via === 'host') fetch(WEB, { method: 'HEAD' }).then(r => { site = r.ok; }).catch(() => {}); // le site du jeu n'est proposé dans l'invitation que s'il répond
$('ready').onchange = e => { e.target.blur(); send({ t: 'ready', on: e.target.checked }); };
$('start').onclick = e => { e.target.blur(); send({ t: 'start' }); };
// --- Discussion de la salle d'attente ---------------------------------------
let typedAt = -1e9, lowest = true; // dernière frappe ; derniers messages à l'écran, ou relecture plus haut
const chatLog = $('chat-log'), toLast = () => { lowest = true; chatLog.scrollTop = chatLog.scrollHeight; };
chatLog.onscroll = () => { if (chatLog.clientHeight) lowest = chatLog.scrollHeight - chatLog.scrollTop - chatLog.clientHeight < 40; };
new ResizeObserver(() => { if (lowest) toLast(); }).observe(chatLog); // retour d'une partie, ou fenêtre agrandie
function chatLine([, who, color, text]) {
  const li = el('li'), dot = el('span', 'dot'); dot.style.background = COLORS[color];
  li.append(dot, el('b', '', who), ' ', el('span', 'said', text));
  return li;
}
function showChat(lines) {
  chatLog.replaceChildren(...lines.map(chatLine)); toLast();
}
function hearChat(line) {
  const follow = lowest || line[0] === me;
  chatLog.append(chatLine(line)); while (chatLog.children.length > 50) chatLog.firstChild.remove();
  if (follow) toLast();
  if (line[0] !== me && !$('panel').hidden) hear('pick', { vol: 0.6 });
}
$('chat-text').onkeydown = () => { typedAt = performance.now(); };
$('chat-form').onsubmit = e => {
  e.preventDefault();
  const text = $('chat-text').value.trim();
  if (text && ws?.readyState === 1) { send({ t: 'say', text }); $('chat-text').value = ''; }
};
$('swap').onclick = () => { setup = !setup; renderLobby(); };
$('leave').onclick = () => goHome();
$('quit').onclick = () => { if (mode === 'solo') return goHome(); send({ t: 'leave' }); menu(false); };
$('rules-open').onclick = () => $('rules').showModal();
$('resume').onclick = () => { if (mode !== 'solo' && paused) { $('resume').blur(); return halt(); } if (MAPS[map].fps && phase === 'play') aim.lock(); back(); };
const back = () => mode === 'solo' ? send({ t: 'pause', on: false }) : menu(false);
addEventListener('keydown', e => { if (e.code === 'Escape' && !e.repeat && joined && phase === 'play' && $('tale').hidden && performance.now() - aim.freed > 400) { e.preventDefault(); if (mode === 'solo') send({ t: 'pause', on: !paused }); else if (!paused) menu($('pause').hidden); } });

// --- Clavier (positions physiques : ZQSD en AZERTY, WASD en QWERTY) ----------
const keys = new Set(), DIR = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
let dir = { x: 0, y: 0 }, walk = dir, lastMove = '', movedAt = 0;
const driving = () => map === ROUTE && snaps.at(-1)?.rd?.[6]?.[0] === me; // au volant du camion
const jumping = () => (tower || map === ROUTE) && joined && phase === 'play' && !picking && !paused && $('tale').hidden && $('dice').hidden && $('vote').hidden;
function steer() {
  let x = 0, y = 0;
  const fps = joined && phase === 'play' && MAPS[map].fps;
  for (const k of keys) { if (!DIR[k]) continue; if (!fps || flat || !DIR[k][0] || !k.startsWith('Arrow')) x += DIR[k][0]; y += DIR[k][1]; } // vue du personnage : ces flèches le font tourner
  x = Math.sign(x); y = Math.sign(y);
  const l = Math.hypot(x, y) || 1;
  walk = { x: x / l, y: y / l }; if (fps) return void (lastMove = ''); // la visée envoie tout, voir fps.js
  if (joined && tower) walk = { x, y, j: keys.has('Space') }; // vue de côté : haut et bas ne ralentissent pas la course
  if (joined && map === ROUTE) walk = { ...walk, j: keys.has('Space'), e: keys.has('KeyE') }; // Espace : turbo ; E : prendre ou lâcher le volant
  dir = walk;
  const m = x + ',' + y + ',' + !!dir.j + ',' + !!dir.e;
  if (joined && (m !== lastMove || performance.now() - movedAt > 400)) { lastMove = m; movedAt = performance.now(); send({ t: 'move', ...dir }); }
}
// Une touche dont le relâchement se perd (menu du clic droit, autre fenêtre, fenêtre du navigateur) ne doit jamais rester enfoncée.
const letGo = () => { if (keys.size) { keys.clear(); steer(); } };
addEventListener('keydown', e => { if (e.altKey || e.metaKey) return letGo(); if (DIR[e.code] && !['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) { keys.add(e.code); steer(); e.preventDefault(); } });
addEventListener('keydown', e => { if ((e.code === 'Space' || e.code === 'KeyE' && map === ROUTE) && jumping() && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) { keys.add(e.code); steer(); e.preventDefault(); } });
addEventListener('keyup', e => { if (!e.code || e.key === 'Meta' || e.key === 'Alt') letGo(); else if (keys.delete(e.code)) steer(); });
addEventListener('blur', letGo); document.addEventListener('visibilitychange', letGo); document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement) letGo(); });
addEventListener('focusin', e => { if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) letGo(); });
addEventListener('contextmenu', e => { if (joined && phase === 'play' && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) e.preventDefault(); letGo(); }); // clic droit : pas de menu en pleine partie

// --- Visée à la première personne (salle des serveurs) -------------------------
let centre = null, hitAt = -1e9, hurt = null, shockAt = 0; // place du joueur à l'écran en 2D ; dernier zombie touché ; dernier coup reçu
const aim = createAim({
  canvas: $('c'), send, flat: () => flat,
  ready: () => joined && phase === 'play' && !!MAPS[map].fps && !picking && !paused && $('tale').hidden && $('pause').hidden && !document.querySelector('dialog[open]'),
  onFree: () => mode === 'solo' ? send({ t: 'pause', on: true }) : menu(true),
});
aim.onLeap = () => { if (mine?.alive && mine.hop) mine.hop.buf = HOP.early; };
// Hauteur des pieds d'un joueur entre deux images reçues, et s'il est en l'air.
const feetOf = (a, b, k, id) => { const row = s => s?.sv?.[4].find(r => r[0] === id), r = row(b), o = row(a) ?? r; return r ? [(o[6] + (r[6] - o[6]) * k) / 100, !!r[7]] : [0, false]; };
// Son propre saut part tout de suite ; si l'hôte n'est pas d'accord longtemps, il a raison.
function hopTick(real, stuck, solid) {
  const q = mine.hop ??= { ...newHop(), see: 0, dip: 0, odd: 0 }, host = snaps.at(-1)?.sv?.[4].find(r => r[0] === me); if (!host) return;
  const did = stepHop(q, mine, solid, real, stuck); if (did === 1) hear('hop'); if (did === -1) { hear('land'); q.dip = 1; }
  q.odd = q.on && !host[7] && Math.abs(q.h - host[6] / 100) > 0.3 ? q.odd + real : 0; if (q.odd > 0.35) { q.h = host[6] / 100; q.odd = 0; }
  q.see += (q.h - q.see) * (1 - Math.exp(-real * 28)); q.dip = Math.max(0, q.dip - real * 6);
}
$('mouse').oninput = e => aim.setSpeed(+e.target.value);
// Ce que la dernière image du jeu change pour soi : recul de l'arme, zombie touché, coup reçu.
const hits = createImpacts(() => calm.matches);
// Vue du dessus : le serveur n'envoie pas les chocs, on les déduit de deux images du jeu. Un zombie touché recule, un zombie battu tombe, loin du joueur ou de l'explosion.
const struck = new Map(), KNOCK = { hit: TOOLS.indexOf('pda'), cut: TOOLS.indexOf('note'), heavy: TOOLS.indexOf('roll'), blast: TOOLS.indexOf('parcel') };
function knocks(s, prev) {
  const at = performance.now(), blows = [], gentle = s.ft?.[4]?.[2];
  for (const z of prev.z) {
    const [id, x, y, type, hp, , n] = z, next = s.Z.get(id); if (next && next[4] >= hp || type === BONE || type === COPY || type === GHOST) continue;
    if (type === BARRIER) continue;
    if (type >= FIRST_BOSS) { if (!next && !gentle && world) world.dust(x, y, ZOMBIES[type].r * 2.2); continue; }
    if (next && at - (struck.get(id) ?? -1e9) < 260) continue; struck.set(id, at);
    const bang = s.e.find(q => q[3] === 2 && Math.hypot(q[0] - x, q[1] - y) < q[2] + 30); let from = bang && { x: bang[0], y: bang[1] };
    if (!from) { let best = Infinity; for (const p of s.p) { const d = (p[1] - x) ** 2 + (p[2] - y) ** 2; if (p[4] && d < best) { best = d; from = { x: p[1], y: p[2] }; } } }
    blows.push([id, x, y, from ? tower ? x < from.x ? Math.PI : 0 : Math.atan2(y - from.y, x - from.x) : 0, bang ? KNOCK.blast : next ? KNOCK.hit : id % 3 ? KNOCK.cut : KNOCK.heavy, -1, 0, next ? 0 : 1, type, n ?? 0]);
  }
  hits.add(blows, at, me); hits.prune(s.Z); if (struck.size > 500) struck.clear();
}
function feel(s, prev) {
  { const at = performance.now(), load = s.sv[4].find(r => r[0] === me); hits.add(s.sv[5] ?? [], at, me); hits.prune(s.Z); shooter({ p: s.P.get(me), load: load?.[5], stuck: s.sv[3] > 0 ? load?.[1] ?? -1 : -1, blows: s.sv[5], names: id => roster.get(id), now: at, goldIcon: relicIcon }); }
  const row = q => q?.sv?.[4].find(r => r[0] === me), r = row(s), old = row(prev), now = performance.now(); if (!r || !old) return;
  if (r[2] !== old[2]) hitAt = now; if (r[3] !== old[3]) { hurt = { at: now, from: r[4] }; if (!calm.matches) { aim.flinch = 1; aim.tilt = Math.sin(r[4] - aim.yaw) >= 0 ? -1 : 1; } }
  if (mine) { if (s.b.some(e => !prev.B.has(e[0]) && Math.hypot(e[1] - mine.x, e[2] - mine.y) < 75)) aim.kick = 1; if (s.f.some(f => f[0] === 'sz' && Math.hypot(f[1] - mine.x, f[2] - mine.y) < 40)) shockAt = now; }
}

// --- Dessin -----------------------------------------------------------------
const cv = $('c');
let g = cv.getContext('2d');
function box(c, x, y, w, h, r, fill) { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function disc(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }

// Chaque décor est peint une seule fois, puis réutilisé pour la partie et pour sa vignette.
function paintFloor(obstacles, paintGround) {
  const floor = document.createElement('canvas'); floor.width = WORLD.w; floor.height = WORLD.h;
  const c = floor.getContext('2d');
  paintGround(c);
  c.strokeStyle = '#3a454b'; c.lineWidth = 16; c.strokeRect(0, 0, WORLD.w, WORLD.h);
  for (const f of obstacles) {
    const { x, y, w, h } = f, cx = x + w / 2, cy = y + h / 2;
    if (f.kind === 'pillar') { pillar2d(c, cx, cy, w / 2, f.x > 1200 ? 1 : 2); continue; }
    if (f.kind === 'plant') {
      disc(c, cx + 3, cy + 5, 24, '#0003'); disc(c, cx, cy, 18, '#a4583a');
      for (let i = 0; i < 7; i++) disc(c, cx + Math.cos(i * 0.9) * 13, cy + Math.sin(i * 0.9) * 13, 10, i % 2 ? '#3f8f4f' : '#2f7a42');
      disc(c, cx, cy, 9, '#56a863');
      continue;
    }
    if (f.kind !== 'ice') box(c, x + 4, y + 7, w, h, 6, '#0003');
    if (['frozen', 'thermal', 'station', 'ice'].includes(f.kind)) { frostFurniture(c, f); continue; }
    if (f.kind === 'server') { // baies : rangées de voyants
      const wide = w > h, n = Math.round((wide ? w : h) / 32); box(c, x, y, w, h, 4, '#1b212c'); box(c, x + 3, y + 3, w - 6, h - 12, 3, '#2b3443');
      for (let i = 0; i < n; i++) { const u = wide ? x + 6 + i * (w - 12) / n : x + 8, v = wide ? y + 8 : y + 6 + i * (h - 16) / n, a = wide ? (w - 12) / n - 4 : w - 16, b = wide ? h - 24 : (h - 16) / n - 4; box(c, u, v, a, b, 2, '#10141c'); for (let j = 0; j < 5; j++) box(c, u + 4 + (wide ? j % 2 * 9 : j * 9), v + 4 + (wide ? j * 8 : i % 2 * 7), 4, 4, 1, ['#3dff7a', '#4aa8ff', '#3dff7a', '#ffa52e'][(i * 3 + j) % 4]); }
    } else if (f.kind === 'clim') {
      box(c, x, y, w, h, 6, '#c5ced9'); const wide = w > h; for (const s of [-1, 1]) { const u = cx + (wide ? s * w * 0.24 : 0), v = cy + (wide ? 0 : s * h * 0.24), r = Math.min(w, h) * 0.34; disc(c, u, v, r, '#39424f'); disc(c, u, v, r * 0.3, '#8d99a9'); }
    } else if (f.kind === 'console') {
      box(c, x, y, w, h, 6, '#8b97a8'); for (let i = 0; i < 4; i++) for (const v of [10, h - 36]) { box(c, x + 14 + i * 56, y + v, 46, 24, 3, '#151a23'); box(c, x + 17 + i * 56, y + v + 3, 40, 18, 1, ['#2f8ae0', '#2fa870', '#24507a', '#c26a35'][(i + (v > 20 ? 2 : 0)) % 4]); }
    } else if (f.kind === 'ups') {
      box(c, x, y, w, h, 5, '#39424f'); box(c, x + 6, y + 6, w - 12, 7, 2, '#f2c21f'); for (let i = 0; i < 4; i++) box(c, x + 10 + i * 22, y + 20, 14, 16, 2, i < 3 ? '#5bf08a' : '#ffb347');
    } else if (f.kind === 'desk') {
      for (const dx of [28, 118]) { box(c, x + dx, y + h - 4, 36, 28, 9, '#35566b'); box(c, x + dx - 2, y + h + 20, 40, 9, 4, '#274354'); }
      box(c, x, y, w, h, 5, '#d3b489'); box(c, x, y + h - 9, w, 9, 4, '#a98a60');
      box(c, x + w / 2 - 2, y, 4, h - 9, 0, '#a98a60');
      for (const dx of [22, 112]) {
        box(c, x + dx, y + 10, 48, 24, 3, '#252c31'); box(c, x + dx + 3, y + 13, 42, 18, 1, '#8fc7e8');
        box(c, x + dx + 6, y + 44, 36, 11, 2, '#efece2'); box(c, x + dx - 14, y + 42, 12, 17, 1, '#fff');
      }
    } else if (f.kind === 'table') {
      box(c, x, y, w, h, 30, '#8b5e3c'); box(c, x + 8, y + 6, w - 16, h - 20, 24, '#a06f49');
      for (const dx of [50, 130, 210]) { box(c, x + dx, y + 28, 24, 32, 1, '#f5f3ea'); disc(c, x + dx + 38, y + 72, 7, '#fff'); disc(c, x + dx + 38, y + 72, 5, '#5a3420'); }
    } else if (f.kind === 'rack') { // montants bleus, lisses orange, cartons et bacs
      box(c, x, y, w, h, 2, '#7d5a35'); box(c, x + 4, y + 4, w - 8, h - 18, 1, '#a3794a');
      for (let i = 0, u = 12; u < w - 40; i++) {
        const cw = 34 + (i * 17 + y) % 26, ch = 30 + (i * 11) % 18; if ((i * 7 + y / 20) % 9 < 1) { u += cw; continue; }
        box(c, x + u, y + h - 20 - ch, cw, ch, 2, i % 5 === 3 ? '#3f6fb5' : i % 2 ? '#c99a5e' : '#b98549'); box(c, x + u + cw / 2 - 2, y + h - 20 - ch, 5, ch, 0, i % 5 === 3 ? '#2d5590' : '#e2c48d'); box(c, x + u + 5, y + h - 32, 11, 8, 0, '#fff');
        u += cw + 6;
      }
      box(c, x, y + h - 18, w, 11, 1, '#e8742a'); for (let u = 0; u <= w; u += w / 4) box(c, x + u - (u ? 9 : 0), y - 4, 9, h + 6, 1, '#2a4d86');
    } else if (f.kind === 'wrapper') { // filmeuse
      box(c, x, y, w, h, 6, '#39434a'); disc(c, cx, cy, 38, '#8d989e'); box(c, cx - 24, cy - 24, 48, 48, 3, '#b98549'); box(c, cx - 3, cy - 24, 6, 48, 0, '#e2c48d'); box(c, x + 68, y + 66, 12, 14, 2, '#f2c21f');
      c.strokeStyle = '#dff6ffaa'; c.lineWidth = 4; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(cx - 25, cy - 18 + i * 12); c.lineTo(cx + 25, cy - 14 + i * 12); c.stroke(); }
    } else if (f.kind === 'pallet') {
      for (let i = 0; i < 5; i++) box(c, x, y + i * h / 5, w, h / 5 - 3, 1, '#c69a62');
      box(c, x + 6, y - 8, 30, 36, 2, '#b98549'); box(c, x + 37, y - 4, 29, 32, 2, '#c99a5e'); box(c, x + 6, y + 29, 60, 32, 2, '#b98549'); box(c, x + 32, y + 29, 6, 32, 0, '#e2c48d'); box(c, x + 46, y + 44, 14, 10, 0, '#fff');
      c.strokeStyle = '#e4f7ff66'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(x + 5, y + i * 17); c.lineTo(x + w - 5, y + 8 + i * 17); } c.stroke();
    } else if (f.kind === 'forklift') {
      box(c, x + 66, y + 14, 44, 9, 2, '#c9ced1'); box(c, x + 66, y + 47, 44, 9, 2, '#c9ced1'); box(c, x + 60, y + 6, 10, 58, 2, '#20262b'); box(c, x, y + 4, 62, 62, 8, '#f0a51e'); box(c, x + 14, y + 12, 36, 46, 5, '#2b3338'); box(c, x + 20, y + 22, 18, 26, 4, '#59656c');
      for (const [u, v] of [[6, -1], [42, -1], [6, 62], [42, 62]]) box(c, x + u, y + v, 16, 8, 3, '#14181b');
    } else if (f.kind === 'wall') {
      box(c, x, y, w, h, 2, '#dfe3e0'); box(c, x, y + h - 6, w, 6, 1, '#9aa5a4');
    } else if (f.kind === 'bench') { // établi du SAV : PDA ouverts, tapis bleu, outils
      box(c, x, y, w, h, 4, '#c9ced1'); box(c, x, y + h - 9, w, 9, 3, '#8f9a9f'); box(c, x + 12, y + 8, w - 24, h - 24, 3, '#2f6fae');
      for (const u of [30, 92, 158]) { box(c, x + u, y + 12, 24, 38, 3, '#20262b'); box(c, x + u + 3, y + 16, 18, 16, 1, u === 92 ? '#ff6b57' : '#7fd0f0'); for (let i = 0; i < 6; i++) box(c, x + u + 4 + i % 3 * 6, y + 36 + (i / 3 | 0) * 6, 4, 4, 1, '#9fb0b8'); }
      box(c, x + 66, y + 18, 5, 26, 1, '#e8872a'); box(c, x + 134, y + 18, 5, 26, 1, '#c8402f'); disc(c, x + 206, y + 30, 9, '#fff'); disc(c, x + 206, y + 30, 6, '#5a3420');
    } else if (f.kind === 'printer') {
      box(c, x, y, w, h, 5, '#c9ced1'); box(c, x + 10, y + 8, w - 20, 16, 2, '#4c565c'); box(c, x + 14, y + 32, w - 28, 22, 1, '#fff');
    } else {
      box(c, x, y, w, h, 5, '#39434a'); box(c, x + 12, y + 8, 30, 36, 3, '#c8402f'); disc(c, x + 27, y + 34, 7, '#fff'); disc(c, x + 55, y + 34, 6, '#e9e4d3');
    }
  }
  return floor;
}
const GROUND = {
  serveurs(c) {
    for (let y = 0; y < WORLD.h; y += 64) for (let x = 0; x < WORLD.w; x += 64) { c.fillStyle = ['#566173', '#5b6679', '#515c6d'][(x / 64 * 7 + y / 64 * 3) % 3]; c.fillRect(x, y, 64, 64); if ((x / 64 + y / 32) % 7 === 1) { c.fillStyle = '#2f3745'; for (let u = 0; u < 5; u++) for (let v = 0; v < 5; v++) c.fillRect(x + 9 + u * 10, y + 9 + v * 10, 5, 5); } c.strokeStyle = '#414b5b'; c.lineWidth = 2; c.strokeRect(x, y, 64, 64); }
  },
  tournee: roadGround2d, froid: frostGround, arene: arenaGround2d, caverne: cavernGround2d,
  bureau(c) {
    for (let y = 0; y < WORLD.h; y += 80) for (let x = 0; x < WORLD.w; x += 80) { c.fillStyle = (x + y) / 80 % 2 ? '#76858c' : '#707f86'; c.fillRect(x, y, 80, 80); }
    box(c, 1000, 670, 400, 260, 14, '#8a7f6c');
  },
  entrepot(c) {
    c.fillStyle = '#868a88'; c.fillRect(0, 0, WORLD.w, WORLD.h);
    c.strokeStyle = '#7b7f7d'; c.lineWidth = 3; c.beginPath(); for (let x = 300; x < WORLD.w; x += 300) { c.moveTo(x, 0); c.lineTo(x, WORLD.h); } for (let y = 267; y < WORLD.h; y += 267) { c.moveTo(0, y); c.lineTo(WORLD.w, y); } c.stroke();
    // Zone des racks, zone de préparation et emplacement hachuré, marqués en jaune, sans toucher aux convoyeurs.
    c.strokeStyle = '#e3b72f'; c.lineWidth = 7; c.strokeRect(150, 170, 1690, 380); c.strokeRect(150, 674, 1546, 368); c.strokeRect(820, 725, 660, 268);
    c.save(); c.beginPath(); c.rect(820, 725, 660, 268); c.clip(); c.strokeStyle = '#e3b72f2e'; c.lineWidth = 16; for (let u = 300; u < 1600; u += 70) { c.beginPath(); c.moveTo(u, 1050); c.lineTo(u + 440, 610); c.stroke(); } c.restore();
    // Quais de chargement sur le mur du bas.
    c.textAlign = 'center';
    for (const [i, x] of DOCKS.entries()) {
      box(c, x - 105, 1478, 210, 122, 4, '#2f373c'); for (let v = 0; v < 5; v++) box(c, x - 92, 1490 + v * 21, 184, 17, 1, '#c3cacd');
      for (const u of [-125, 108]) for (let v = 0; v < 6; v++) box(c, x + u, 1478 + v * 20, 17, 20, 0, v % 2 ? '#20262b' : '#f2c21f');
      c.font = '800 34px "Segoe UI",system-ui,sans-serif'; c.fillStyle = '#f4f1e4'; c.fillText(`QUAI ${i + 1}`, x, 1462);
    }
    // Salle SAV : carrelage clair.
    for (let y = 1072; y < WORLD.h; y += 48) for (let x = 1732; x < WORLD.w; x += 48) { c.fillStyle = (Math.round((x - 1732) / 48) + Math.round((y - 1072) / 48)) % 2 ? '#a9b8bb' : '#b4c2c5'; c.fillRect(x, y, 48, 48); }
    c.font = '800 54px "Segoe UI",system-ui,sans-serif'; c.fillStyle = '#4b6470'; c.fillText('SAV', 1862, 1345);
    // Lit des convoyeurs, sous le tapis animé.
    for (const [w, k] of [[104, '#e3b72f'], [92, '#2f373c']]) for (const { parts } of TRACKS) { c.strokeStyle = k; c.lineWidth = w; c.lineJoin = 'miter'; c.beginPath(); c.moveTo(parts[0].x, parts[0].y); for (const p of parts) c.lineTo(p.x + p.dx * p.len, p.y + p.dy * p.len); c.stroke(); }
  },
};
const floors = MAPS.map((m, i) => m.side ? null : paintFloor(i === ROUTE ? [] : m.obstacles, GROUND[m.key]));

// --- Qualité de l'image ------------------------------------------------------
// auto : figurines 3D, allégées tout seul si l'ordinateur peine. flat : affichage 2D, aussi utilisé quand la 3D manque.
let still = 0, frozen = ''; // image figée pendant les pauses, voir frame3d
const DETAIL = { belle: 2, legere: 1, mini: 0 };
let world = null, flat = true, quality = localStorage.getItem('image') ?? 'auto', autoLevel = +(localStorage.getItem('image-auto') ?? NaN), pace = 0, paceTime = 0, late = 0, extras = {};
if (!['auto', '2d', ...Object.keys(DETAIL)].includes(quality)) quality = 'auto';
function setImage(q) {
  frozen = ''; quality = q; pace = late = 0; paceTime = -1000; // la première seconde sert à tout charger
  let level = q === '2d' ? -1 : DETAIL[q] ?? (Number.isNaN(autoLevel) ? 2 : autoLevel);
  if (level >= 0 && !world) {
    try { world = createWorld($('gl'), GROUND); $('gl').addEventListener('webglcontextlost', () => { flat = true; refreshImage(); }); }
    catch (e) { console.warn('Affichage 3D indisponible :', e.message); level = -1; for (const o of $('image').options) o.disabled = o.value !== '2d'; }
  }
  if (q === 'auto' && world && Number.isNaN(autoLevel)) level = autoLevel = world.advice; // selon la carte graphique
  flat = level < 0; if (!flat) { world.setSharp(1); world.setQuality(level); world.resize(innerWidth, innerHeight, devicePixelRatio || 1); }
  setExtras();
  $('image').value = !world || (flat && q !== 'auto') ? '2d' : q; $('gl').hidden = flat;
}
function refreshImage() {
  $('gl').hidden = flat;
  for (const [i, c] of [...document.querySelectorAll('.portrait')].entries()) portrait(c, i, '#4f86c6');
  for (const [i, c] of [...document.querySelectorAll('#maps canvas')].map(c => [+c.parentElement.querySelector('input').value, c])) if (flat) c.getContext('2d').drawImage(floors[i] ??= thumbTour(), 0, 0, c.width, c.height); else world.thumb(c, i);
  if (joined) renderLobby();
}
$('image').onchange = () => { localStorage.setItem('image', $('image').value); autoLevel = NaN; localStorage.removeItem('image-auto'); setImage($('image').value); refreshImage(); $('image').blur(); };
// Mesure la fluidité pendant la partie ; après une seconde et demie trop lente, descend d'un cran.
function watchPace(ms) {
  if (quality !== 'auto' || flat || document.hidden || ms > 1000) return;
  if ((paceTime += ms) < 0) return;
  pace++; if (ms > 40) late++;
  if (paceTime < 1500) return;
  // Trop lent : moins de 45 images par seconde, ou trop d'à-coups. Au dernier cran avant la 2D, moins de 25.
  const slow = autoLevel ? paceTime / pace > 22 || late / pace > 0.1 : paceTime / pace > 40; pace = paceTime = late = 0;
  if (!slow) return;
  if (world.sharp > 0.9) return world.setSharp(0.82); // d'abord une image à peine moins fine, sans rien retirer
  if (extras.outline || extras.light) { localStorage.setItem('contour', 0); localStorage.setItem('lumieres', 0); setExtras(); return announce('Contour et lumières coupés pour que le jeu reste fluide.'); }
  autoLevel--; localStorage.setItem('image-auto', autoLevel); setImage('auto');
  if (flat) refreshImage();
  announce('Image allégée pour que le jeu reste fluide.');
}
// Réglages facultatifs, dans le petit panneau « Options d'image ». Sans choix du joueur, contour et lumières ne s'allument que sur une carte graphique dédiée.
function setExtras() {
  const on = key => { const v = localStorage.getItem(key); return v === null ? world?.advice === 2 : v === '1'; };
  extras = { outline: on('contour'), light: on('lumieres') }; world?.setOptions(extras); frozen = '';
  for (const [id, v] of [['contour', extras.outline], ['lumieres', extras.light]]) { $(id).checked = v; $(id).disabled = flat; }
  $('ips').checked = localStorage.getItem('ips') === '1'; $('rate').hidden = !$('ips').checked;
}
for (const id of ['contour', 'lumieres', 'ips']) $(id).onchange = () => { localStorage.setItem(id, $(id).checked ? 1 : 0); setExtras(); pace = late = 0; paceTime = -1000; $(id).blur(); };
$('looks').onclick = () => { const open = $('options').hidden; $('options').hidden = !open; $('looks').setAttribute('aria-expanded', open); $('looks').blur(); };
addEventListener('pointerdown', e => { if (!$('options').hidden && !e.target.closest('#options,#looks')) { $('options').hidden = true; $('looks').setAttribute('aria-expanded', false); } });
// Compteur d'images par seconde, avec le niveau d'image réellement affiché.
let shots = 0, since = 0;
function countRate(now) {
  if ($('rate').hidden) return; shots++; if (now - since < 500) return;
  if (since && now - since < 3000) $('rate').textContent = `${Math.round(shots * 1000 / (now - since))} images/s · ${flat ? '2D' : ['3D mini', '3D légère', '3D belle'][world.level]}`; shots = 0; since = now;
}
map = validMap(+(localStorage.getItem('carte') ?? 0));
// L'arène du Maître du Temps reste fermée tant que Gryzzly n'a pas été battu dans sa caverne ; l'hôte le dit.
function unlock(open) {
  arenaOpen = open; const input = $('maps').querySelector(`input[value="${ARENA}"]`), label = input.parentElement; label.classList.toggle('locked', !open); input.disabled = !open; label.querySelector('span').textContent = open ? MAPS[ARENA].name : 'Bats Gryzzly pour ouvrir';
  label.title = open ? '' : `${MAPS[ARENA].name} : bats d'abord Gryzzly dans sa caverne.`; if (!open && map === ARENA && !joined) { map = 0; $('maps').querySelector('input').checked = true; mark('maps'); }
}
$('maps').append(...[0, 1, 2, SERVERS, TOUR, ROUTE, CAVE, ARENA].map(i => [MAPS[i], i]).map(([m, i]) => {
  const label = document.createElement('label'), radio = document.createElement('input'), view = document.createElement('canvas'), nm = document.createElement('span');
  Object.assign(radio, { type: 'radio', name: 'map', value: i, checked: i === map });
  radio.onchange = () => { if (phase !== 'over') map = i; wish = [i, wish[1]]; localStorage.setItem('carte', i); renderLobby(); send({ t: 'map', map: i }); };
  view.width = 288; view.height = 192; nm.textContent = m.name;
  label.append(radio, view, nm);
  return label;
}));
mark('maps'); unlock(false); map = validMap(+(localStorage.getItem('carte') ?? 0));
fetch('./arene').then(r => r.json()).then(({ open }) => { if (joined) return; unlock(open); for (const r of $('maps').querySelectorAll('input')) r.checked = +r.value === map; mark('maps'); }).catch(() => {});
hard = validLevel(+(localStorage.getItem('difficulte') ?? CDI));
$('levels').append(...LEVELS.map((l, i) => {
  const label = el('label'), radio = document.createElement('input');
  Object.assign(radio, { type: 'radio', name: 'hard', value: i, checked: i === hard });
  radio.onchange = () => { if (phase !== 'over') hard = i; wish = [wish[0], i]; localStorage.setItem('difficulte', i); renderLobby(); send({ t: 'hard', hard: i }); };
  label.append(radio, el('b', '', l.name), el('span', '', l.text));
  return label;
}));
mark('levels');

// --- Classement -------------------------------------------------------------
let games = [], topMap = 0, topSolo = true;
function showTop() {
  const tab = (text, on, pick) => { const b = el('button', '', text); b.type = 'button'; b.setAttribute('aria-pressed', on); b.onclick = () => { pick(); showTop(); }; return b; };
  $('top-maps').replaceChildren(...MAPS.map((m, i) => tab(m.name, i === topMap, () => { topMap = i; })));
  $('top-teams').replaceChildren(tab('Solo', topSolo, () => { topSolo = true; }), tab('En équipe', !topSolo, () => { topSolo = false; }));
  const list = games.filter(r => r.map === MAPS[topMap].key && (r.names.length === 1) === topSolo);
  if (!list.length) return $('top-list').replaceChildren(el('p', 'none', games.length ? 'Aucune partie ici pour le moment.' : "Aucune partie terminée pour le moment. La prochaine ouvrira le classement."));
  $('top-list').replaceChildren(el('ol'));
  $('top-list').firstChild.append(...list.map((r, i) => {
    const li = el('li', r.won ? 'won' : ''), who = el('div', 'names'), more = el('div', 'more');
    who.append(el('strong', '', r.names.join(', ')), el('span', '', `${LEVELS.find(l => l.key === r.level)?.name ?? r.level}, ${r.kills.toLocaleString('fr-FR')} zombies`));
    more.append(el('strong', '', r.won ? `Victoire en ${clock(r.time)}` : `${MAPS[topMap].arena ? `Boss entamé à ${r.wave}\u00a0%` : `Vague ${r.wave}`}, ${clock(r.time)}`), el('span', '', `Version ${r.version ?? '?'}${r.date ? `, le ${r.date.split('-').reverse().join('/')}` : ''}`));
    li.append(el('b', 'place', i + 1), who, more); return li;
  }));
}
for (const b of document.querySelectorAll('.top-open')) b.onclick = async () => {
  topMap = map; if (joined) topSolo = roster.size < 2;
  try { games = await (await fetch('./classement')).json(); } catch { return note("Le classement n'a pas pu être lu."); }
  if (!joined && !games.some(r => r.names.length === 1) && games.length) topSolo = false;
  showTop(); $('top').showModal();
};
setImage(quality); help();

function lerpMap(a, b, k, i) { // entité i de b, interpolée depuis a
  const e = b[1], p = a?.get(i);
  return p ? [p[1] + (e[1] - p[1]) * k, p[2] + (e[2] - p[2]) * k] : [e[1], e[2]];
}
function splat(x, y, r) {
  if (parts.length > 400) return;
  for (let i = 0; i < 9; i++) { const a = Math.random() * 7, v = 40 + Math.random() * 130; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: r * (0.15 + Math.random() * 0.25), life: 0.5 }); }
}
// work : tenue de magasinier, sans chemise ni cravate. [gilet, bande, coiffe]
function person2d(x, y, r, body, skin, hair, walk, right, work) {
  g.save(); g.translate(x, y);
  g.fillStyle = '#0003'; g.beginPath(); g.ellipse(0, r * 0.95, r * 0.95, r * 0.4, 0, 0, 7); g.fill();
  const s = Math.sin(walk) * r * 0.28;
  box(g, -r * 0.5, r * 0.4 + Math.max(0, s), r * 0.4, r * 0.55, 2, '#2b3338'); box(g, r * 0.1, r * 0.4 + Math.max(0, -s), r * 0.4, r * 0.55, 2, '#2b3338');
  g.scale(right ? 1 : -1, 1);
  box(g, -r * 0.7, -r * 0.3, r * 1.4, r * 1.05, r * 0.3, body);
  if (work) { if (work[0]) { box(g, -r * 0.6, -r * 0.3, r * 1.2, r * 0.95, 3, work[0]); box(g, -r * 0.6, r * 0.18, r * 1.2, r * 0.18, 0, work[1]); box(g, r * 0.02, -r * 0.3, r * 0.06, r * 0.95, 0, '#20262b'); } }
  else {
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-r * 0.2, -r * 0.3); g.lineTo(r * 0.3, -r * 0.3); g.lineTo(r * 0.05, r * 0.2); g.fill();
    box(g, -r * 0.02, -r * 0.25, r * 0.15, r * 0.6, 1, '#a52d20');
  }
  disc(g, 0, -r * 0.75, r * 0.58, skin);
  if (hair) { g.fillStyle = hair; g.beginPath(); g.arc(0, -r * 0.8, r * 0.6, Math.PI * 0.95, Math.PI * 1.95); g.fill(); }
  if (work?.[2]) { g.fillStyle = work[2]; g.beginPath(); g.arc(0, -r * 0.85, r * 0.64, Math.PI, 0); g.fill(); box(g, -r * 0.6, -r * 0.92, r * 1.5, r * 0.15, 2, work[2]); }
  disc(g, r * 0.12, -r * 0.7, r * 0.09, '#1c2226'); disc(g, r * 0.4, -r * 0.7, r * 0.09, '#1c2226');
  g.restore();
}

// Un employé dans la tenue de son métier. La couleur du haut reste celle du joueur.
// Les trois zombies ordinaires, en tenue de bureau ou de magasinier selon la carte.
const CREW = [['#2f62ad', '#e9f03a', '#dfe6ea', '#2f62ad'], ['#3f8f5a', '#7a5a38', '#5f4529', '#d6342a'], ['#33405a', '#ff8a1c', '#fff6c8', '#f4f6f8']];
function common2d(x, y, r, type, walk, right) {
  if (map === 2) { person2d(x, y, r, '#2c3646', type === 2 ? '#86b3a0' : '#9bcfb4', null, walk, right, []); return parka2d(g, x, y, r, type, right); }
  if (map !== 1) return person2d(x, y, r, ['#66757c', '#a48c4c', '#4a3f5c'][type], '#8fbf6a', '#3d4a33', walk, right);
  const [body, ...work] = CREW[type]; person2d(x, y, r, body, '#8fbf6a', null, walk, right, work);
}
// Ce qui traverse la salle (chaises ou transpalette) et son allée qui clignote.
function ride2d([axis, lane, u, dir, state], now) {
  const size = axis ? WORLD.h : WORLD.w, chairs = map === 0, along = axis ? 'y' : 'x'; g.save(); g.beginPath(); g.rect(0, 0, WORLD.w, WORLD.h); g.clip();
  if (axis) g.transform(0, 1, 1, 0, 0, 0); // l'allée suit maintenant l'axe horizontal
  if (state < RIDE.stop) for (const group of groups(map, along, lane)) for (let d = 60; d < size; d += 90) { const v = group.at, to = dir * group.way, q = to > 0 ? d : size - d; if (state && (q - spotOf(group, along, u)) * to < 0) continue; g.globalAlpha = state ? 0.35 : 0.4 + 0.35 * Math.sin(now / 110 - d / 120); g.strokeStyle = chairs ? '#1f9fd6' : '#ffb21a'; g.lineWidth = 11; g.beginPath(); g.moveTo(q - 12 * to, v - 28); g.lineTo(q + 12 * to, v); g.lineTo(q - 12 * to, v + 28); g.stroke(); }
  g.globalAlpha = 1;
  if (chairs) for (const group of groups(map, along, lane)) group.seats.forEach((seat, j) => {
    g.save(); g.translate(spotOf(group, along, u), seat); g.scale(dir * group.way, 1); g.rotate(state === RIDE.stop ? now / 160 + j : Math.sin(now / (state ? 90 : 35) + j) * 0.1);
    if (state === RIDE.go) for (let n = -1; n < 2; n++) box(g, -54, n * 11 - 1, 26, 2, 1, '#8fa3ad');
    box(g, -17, -16, 36, 36, 9, '#0003'); box(g, -16, -17, 34, 34, 8, ['#e8584a', '#f2c21f', '#2fa8dc'][j % 3]); box(g, -21, -17, 9, 34, 4, '#39434a'); box(g, -8, -20, 20, 5, 2, '#20262b'); box(g, -8, 15, 20, 5, 2, '#20262b'); g.restore();
  });
  else {
    g.translate(u, lane); g.scale(dir, 1); const { half: h, side: w } = RIDES[1];
    box(g, -h + 3, -w + 5, h * 2, w * 2, 6, '#0004'); box(g, -6, -w, h + 6, w * 2, 2, '#c69a62'); for (const [v, l, y, z, k] of [[-2, 30, -w + 2, 32, '#b98549'], [30, 30, -w + 2, 32, '#c99a5e'], [-2, 34, 2, 30, '#c99a5e'], [34, 26, 2, 30, '#b98549']]) { box(g, v, y, l, z, 2, k); box(g, v + l / 2 - 2, y, 4, z, 0, '#e2c48d'); }
    box(g, -h, -w + 3, 52, w * 2 - 6, 7, '#ffc917'); for (let i = 0; i < 5; i++) for (const y of [-w + 3, w - 10]) box(g, -h + 4 + i * 10, y, 5, 7, 0, '#20262b'); box(g, -h + 12, -16, 26, 32, 4, '#20262b'); disc(g, -h + 25, 0, 8 + Math.sin(now / 90) * 2, '#ff2a1a');
  }
  g.restore();
}
// Tapis des convoyeurs et leurs caisses.
function belts2d([off, speed]) {
  g.save(); g.beginPath(); g.rect(4, 4, WORLD.w - 8, WORLD.h - 8); g.clip(); // rien ne déborde sur les murs
  const mad = speed > BELT.speed * 1.5;
  for (const p of slats(off)) { p.dx ? box(g, p.x - p.len / 2, p.y - 45, Math.max(0.5, p.len - 8), 90, 0, mad ? '#8a5a4c' : '#59656c') : box(g, p.x - 45, p.y - p.len / 2, 90, Math.max(0.5, p.len - 8), 0, mad ? '#8a5a4c' : '#59656c'); }
  for (const b of crates(off)) { const { x, y } = b; box(g, x - 19, y - 16, 42, 42, 3, '#0003'); box(g, x - 21, y - 21, 42, 42, 2, b.k & 1 ? '#c99a5e' : '#b98549'); box(g, x - 3, y - 21, 6, 42, 0, '#e2c48d'); box(g, x + 6, y + 8, 11, 8, 0, '#fff'); }
  g.restore();
}
// Allées barrées par un rack tombé : le rack couché en travers, et ses cartons d'un bord à l'autre.
function fallen2d([i, side], gag) {
  const f = GAPS[i], k = gag?.[0] === GAG.rack && gag[6] === i ? clamp((GAGS[GAG.rack].last - gag[5]) / 0.45, 0, 1) : 1, y0 = side ? f.y + f.h : f.y, d = side ? -1 : 1;
  box(g, f.x, side ? y0 - 92 * k : y0, f.w, 92 * k, 2, '#7d5a35'); for (const u of [0.45, 1]) box(g, f.x, y0 + d * 92 * k * u - 6, f.w, 11, 1, '#e8742a'); for (let u = 0; u < 5; u++) box(g, f.x + u * (f.w - 9) / 4, side ? y0 - 92 * k : y0, 9, 92 * k, 1, '#2a4d86');
  for (let j = 0; j < 58; j++) { const wave = Math.sin(j * 12.9) * 0.5, x = f.x + 14 + (j % 15 + 0.5 + wave * 0.5) / 15 * (f.w - 28), y = y0 + d * (0.12 + ((j / 15) | 0) / 3 * 0.76) * f.h * k, z = 26 + j % 4 * 3; g.save(); g.translate(x, y); g.rotate(j * 1.7); box(g, -z / 2 + 2, -z / 2 + 3, z, z, 2, '#0003'); box(g, -z / 2, -z / 2, z, z, 2, j % 3 ? '#c99a5e' : '#b98549'); box(g, -2, -z / 2, 4, z, 0, '#e2c48d'); g.restore(); }
}
// Arrière-plan des surprises de l'entrepôt, puis ce qui passe au-dessus des personnages.
function depotGag2d([kind, x, y, r, on, left, tx, ty], now, over) {
  const t = GAGS[kind], fell = t.last - left; g.save();
  if (kind === GAG.belt && !on && !over) for (const { parts } of TRACKS) for (const p of parts) for (let d = 60; d < p.len; d += 160) { g.save(); g.translate(p.x + p.dx * d, p.y + p.dy * d); g.rotate(Math.atan2(p.dy, p.dx)); g.globalAlpha = 0.5 + 0.4 * Math.sin(now / 90 - d / 90); g.strokeStyle = '#ff3a20'; g.lineWidth = 12; g.beginPath(); g.moveTo(-14, -28); g.lineTo(14, 0); g.lineTo(-14, 28); g.stroke(); g.restore(); }
  if (kind === GAG.rack && !over) {
    const f = GAPS[tx]; if (!on) box(g, f.x, f.y, f.w, f.h, 4, `rgba(255,42,32,${0.28 + 0.14 * Math.sin(now / 70)})`);
    else if (fell < 1) { g.globalAlpha = 0.6 * (1 - fell); for (let j = 0; j < 30; j++) disc(g, x + (j / 29 - 0.5) * f.w * (1 + fell * 0.4), y + (j % 5 / 4 - 0.5) * f.h, 14 + fell * 20, '#cdbfa8'); }
  }
  if (kind === GAG.lorry && !over) {
    if (!on) box(g, x - LORRY.half, LORRY.y, LORRY.half * 2, WORLD.h - LORRY.y, 4, `rgba(255,42,32,${0.28 + 0.14 * Math.sin(now / 90)})`);
    else { g.beginPath(); g.rect(0, 0, WORLD.w, WORLD.h); g.clip(); box(g, x - 62, y + 6, 132, 320, 6, '#0004'); box(g, x - 66, y, 132, 320, 6, '#e9eef2'); box(g, x - 66, y + 60, 132, 16, 0, '#d6342a'); box(g, x - 58, y, 116, 14, 2, '#1b2026'); for (const u of [-66, 48]) box(g, x + u, y + 14, 18, 8, 2, '#ff2a1a'); if (fell < 1) for (let j = 0; j < 14; j++) { const q = 3.14 + j * 0.25, d = 40 + fell * 170; g.globalAlpha = 1 - fell; box(g, x + Math.cos(q) * d * 1.2, WORLD.h - 30 + Math.sin(q) * d, 18, 12, 2, '#8a949b'); } }
  }
  if (kind === GAG.wrapper) {
    if (!over) { disc(g, x, y, on ? r : t.r, on ? '#bfeeff26' : '#bfeeff14'); g.strokeStyle = '#bfeeff'; g.lineWidth = 4; g.setLineDash([26, 18]); g.lineDashOffset = now / 12; g.beginPath(); g.arc(x, y, on ? r : t.r, 0, 7); g.stroke(); }
    else { g.translate(x, y); if (on && tx !== undefined && (fell + 0.7) % 1.1 < 0.45) { g.strokeStyle = '#dff6ff'; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 0); g.lineTo(tx - x, ty - y); g.stroke(); } g.rotate(now / (on ? 70 : 200)); box(g, -6, -46, 12, 46, 3, '#f2c21f'); disc(g, 0, -44, 9, '#dff6ff'); }
  }
  g.restore();
}
// Le Canard en plastique doré.
const pets = new Map();
function pet2d(id, x, y, now, n = 1) {
  const p = pets.get(id) ?? { x: x - 30, y: y + 20 }, gap = Math.hypot(x - p.x, y - p.y), pull = gap > 400 ? 1 : gap > 38 ? 0.1 : 0; p.x += (x - p.x) * pull; p.y += (y - p.y) * pull; pets.set(id, p);
  disc(g, p.x, p.y + 4, 21, RELICS[n].color + '44'); if (n > 1) return pal2d(g, n, p.x, p.y, now); duck(p.x, p.y, 14, x > p.x, false, now / 90);
}
// Les surprises rares du bureau.
function gag2d([kind, x, y, r, on, left], now) {
  const fade = on ? Math.min(1, left / 1.5) : 1, page = (px, py, turn, k) => { g.save(); g.translate(px, py); g.rotate(turn); box(g, -8 * k, -11 * k, 16 * k, 22 * k, 1, '#fff'); for (let i = 0; i < 3; i++) box(g, -5 * k, (-6 + i * 5) * k, 10 * k, 2 * k, 0, '#8fa3ad'); g.restore(); };
  g.save(); g.globalAlpha = fade;
  if (kind === GAG.copier) {
    if (on) { disc(g, x, y, r, '#ffffff55'); for (let j = 0; j < 90; j++) { const q = j * 2.39996, d = Math.sqrt((j + 0.5) / 90) * r * 0.97; page(x + Math.cos(q) * d, y + Math.sin(q) * d, j * 1.7, 1); } }
    for (let j = 0, n = on ? 40 : 8; j < n; j++) { const f = (now / 1100 + j * 0.618) % 1, q = j * 2.39996 + Math.floor(now / 1100 + j * 0.618), d = f * (on ? Math.max(r, 60) * 0.7 : 45); page(x + Math.cos(q) * d, y + Math.sin(q) * d - Math.sin(f * Math.PI) * 60, now / 200 + j, 1.2); }
  } else if (!on) {
    const k = GAGS[kind]; disc(g, x, y, k.blast * (1 - left / k.warn), '#ff2a2055'); g.strokeStyle = '#ff5a4a'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, k.blast, 0, 7); g.stroke();
  } else {
    disc(g, x, y, r, '#ff8a3caa'); for (let j = 0; j < 9; j++) disc(g, x + Math.cos(j * 0.7) * r * 0.62, y + Math.sin(j * 0.7) * r * 0.62, r * (0.28 + j % 3 * 0.04), '#5a2d14'); disc(g, x, y, r * 0.72, '#5a2d14');
    for (let j = 0; j < 16; j++) { const f = (now / 1300 + j * 0.618) % 1, q = j * 2.39996, d = Math.sqrt((j + 0.5) / 16) * r; g.globalAlpha = 0.45 * Math.sin(f * Math.PI) * fade; disc(g, x + Math.cos(q) * d, y + Math.sin(q) * d - f * 30, 9, '#fff'); }
  }
  if (kind === GAG.coffee) for (let j = 0; j < 8; j++) { const f = (now / 900 + j / 8) % 1; g.globalAlpha = 0.6 * (1 - f); disc(g, x + Math.sin(j * 5 + now / 400) * 18 * f, y - 20 - f * 60, 8 + f * 10, '#fff'); }
  g.restore();
}
function employee2d(x, y, r, color, job, walk, right) {
  person2d(x, y, r, color, '#e8b98f', ['#4b3426', '#4b3426', '#6b3f22', '#1f1a18', '#2c2622', '#8d8f94'][job], walk, right);
  g.save(); g.translate(x, y); g.scale(right ? 1 : -1, 1);
  if (job === 0) { // gilet de sécurité et casque de chantier
    box(g, -r * 0.62, -r * 0.3, r * 0.26, r * 1.02, 2, '#f7e017'); box(g, r * 0.36, -r * 0.3, r * 0.26, r * 1.02, 2, '#f7e017'); box(g, -r * 0.7, r * 0.34, r * 1.4, r * 0.2, 1, '#f7e017');
    g.fillStyle = '#ffc21f'; g.beginPath(); g.arc(0, -r * 0.92, r * 0.64, Math.PI, 0); g.fill(); box(g, -r * 0.7, -r * 1.02, r * 1.62, r * 0.17, 2, '#d99a08'); box(g, -r * 0.1, -r * 1.62, r * 0.2, r * 0.62, 2, '#d99a08');
  } else if (job === 1) { // casquette et clé plate
    g.fillStyle = '#2d4a6b'; g.beginPath(); g.arc(0, -r * 0.88, r * 0.63, Math.PI, 0); g.fill(); box(g, r * 0.1, -r * 1.02, r * 0.95, r * 0.16, 2, '#1d3350');
    g.save(); g.translate(-r * 0.85, r * 0.2); g.rotate(-0.35); box(g, -r * 0.11, -r * 0.55, r * 0.22, r * 1.05, 2, '#c3ccd1'); g.strokeStyle = '#c3ccd1'; g.lineWidth = r * 0.17; g.beginPath(); g.arc(0, -r * 0.72, r * 0.22, -0.7, 3.85); g.stroke(); g.restore();
  } else if (job === 2) { // casque-micro
    g.strokeStyle = '#20262b'; g.lineWidth = r * 0.14; g.beginPath(); g.arc(0, -r * 0.8, r * 0.66, Math.PI * 0.98, Math.PI * 1.98); g.stroke();
    box(g, -r * 0.3, -r * 0.92, r * 0.3, r * 0.42, 3, '#20262b'); g.lineWidth = r * 0.09; g.beginPath(); g.moveTo(-r * 0.12, -r * 0.55); g.quadraticCurveTo(r * 0.05, -r * 0.3, r * 0.42, -r * 0.4); g.stroke(); disc(g, r * 0.45, -r * 0.42, r * 0.1, '#e8485a');
  } else if (job === 3) { // lunettes de soleil et mallette
    box(g, -r * 0.05, -r * 0.84, r * 0.3, r * 0.24, 2, '#14181b'); box(g, r * 0.3, -r * 0.84, r * 0.27, r * 0.24, 2, '#14181b'); box(g, -r * 0.5, -r * 0.82, r * 0.85, r * 0.08, 0, '#14181b');
    g.strokeStyle = '#3f2817'; g.lineWidth = r * 0.11; g.strokeRect(-r * 1.12, r * 0.12, r * 0.34, r * 0.2); box(g, -r * 1.42, r * 0.26, r * 0.95, r * 0.64, 2, '#7a4b28'); box(g, -r * 1.02, r * 0.47, r * 0.16, r * 0.16, 1, '#f0c53a');
  } else if (job === 4) { // lunettes et porte-bloc
    g.strokeStyle = '#20262b'; g.lineWidth = r * 0.08; g.beginPath(); g.arc(r * 0.1, -r * 0.7, r * 0.17, 0, 7); g.moveTo(r * 0.59, -r * 0.7); g.arc(r * 0.42, -r * 0.7, r * 0.17, 0, 7); g.moveTo(-r * 0.07, -r * 0.72); g.lineTo(-r * 0.5, -r * 0.78); g.stroke();
    g.save(); g.translate(-r * 0.85, r * 0.2); g.rotate(-0.15); box(g, -r * 0.38, -r * 0.5, r * 0.76, r * 1.02, 2, '#8a5a33'); box(g, -r * 0.29, -r * 0.36, r * 0.58, r * 0.78, 1, '#fff'); box(g, -r * 0.16, -r * 0.58, r * 0.32, r * 0.18, 1, '#9aa5ab');
    for (const [i, c] of ['#35a06a', '#35a06a', '#e8485a'].entries()) box(g, -r * 0.2, r * (-0.2 + i * 0.2), r * 0.4, r * 0.08, 0, c); g.restore();
  } else { // veste de costume et tasse de café
    g.fillStyle = '#23282f'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * r * 0.7, -r * 0.2); g.lineTo(s * r * 0.32, -r * 0.3); g.lineTo(s * r * 0.2, r * 0.75); g.lineTo(s * r * 0.7, r * 0.75); g.fill(); }
    disc(g, r * 0.5, 0, r * 0.12, '#f0c53a');
    g.strokeStyle = '#c8402f'; g.lineWidth = r * 0.12; g.beginPath(); g.arc(-r * 1.22, r * 0.26, r * 0.17, 0, 7); g.stroke(); box(g, -r * 1.18, -r * 0.02, r * 0.55, r * 0.56, 3, '#c8402f'); box(g, -r * 1.12, 0, r * 0.43, r * 0.13, 1, '#5a3420');
  }
  g.restore();
}
// Portrait en buste, en figurine 3D ou dessiné selon l'affichage. Les figurines déjà faites sont gardées.
const faces = new Map();
function portrait(c, job, color) {
  const key = [job, color, c.width].join();
  if (!flat && !faces.has(key)) { const copy = document.createElement('canvas'); copy.width = copy.height = c.width; world.shoot(copy, [world.hero(job, color, { yaw: 0.3 })], { h: 1.38, d: 4.6 }); faces.set(key, copy); }
  const main = g; g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
  if (flat) employee2d(c.width * 0.53, c.width * 0.57, c.width * 0.305, color, job, 0, true); else g.drawImage(faces.get(key), 0, 0);
  g = main;
}

// Les zombies de l'entreprise, reconnaissables à leur costume ou à leur objet.
// Gros PDA durci : écran fêlé, coins orange, clavier.
function tough2d(r, screen) {
  for (const u of [-1, 1]) for (const v of [-0.82, 0.62]) box(g, u * r * 0.44 - r * 0.13, v * r, r * 0.26, r * 0.26, 3, '#f08a1e'); box(g, -r * 0.48, -r * 0.76, r * 0.96, r * 1.58, 4, '#20262b'); box(g, -r * 0.36, -r * 0.63, r * 0.72, r * 0.72, 1, screen);
  g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); for (const e of [-0.17, 0.17]) { g.moveTo(r * (e - 0.09), -r * 0.48); g.lineTo(r * (e + 0.09), -r * 0.3); g.moveTo(r * (e + 0.09), -r * 0.48); g.lineTo(r * (e - 0.09), -r * 0.3); } g.moveTo(-r * 0.14, -r * 0.08); g.lineTo(r * 0.14, -r * 0.08); g.stroke();
  for (let i = 0; i < 9; i++) box(g, r * (-0.32 + (i % 3) * 0.24), r * (0.19 + (i / 3 | 0) * 0.19), r * 0.17, r * 0.12, 1, i === 8 ? '#39c06a' : i === 6 ? '#e0433a' : '#cfd8dd');
}
function staff2d(x, y, r, [id, , , type, , state, s], now, right) {
  const walk = now / 130 + id, skin = '#8fbf6a', f = right ? 1 : -1;
  if (type === PALLET) {
    g.fillStyle = '#0003'; g.beginPath(); g.ellipse(x, y + r * 0.95, r * 1.15, r * 0.35, 0, 0, 7); g.fill();
    const st = Math.sin(walk * 0.6) * 4; box(g, x - r * 0.45, y + r * 0.55 + Math.max(0, st), r * 0.3, r * 0.42, 3, '#2b3338'); box(g, x + r * 0.15, y + r * 0.55 + Math.max(0, -st), r * 0.3, r * 0.42, 3, '#2b3338');
    box(g, x - r * 0.75, y - r * 1.5, r * 0.8, r * 0.75, 2, '#b98549'); box(g, x + r * 0.05, y - r * 1.25, r * 0.7, r * 0.55, 2, '#c99a5e'); box(g, x - r * 0.42, y - r * 1.5, r * 0.12, r * 0.75, 0, '#e2c48d');
    box(g, x - r, y - r * 0.72, r * 2, r * 1.32, 3, '#8a6238');
    for (let i = 0; i < 4; i++) box(g, x - r, y - r * (0.72 - i * 0.35), r * 2, r * 0.24, 2, '#c69a62');
    disc(g, x + f * r * 0.25, y - r * 0.28, r * 0.42, skin); for (const e of [0.12, 0.46]) disc(g, x + f * r * e, y - r * 0.33, r * 0.07, '#1c2226'); box(g, x + f * r * 0.28 - r * 0.16, y - r * 0.1, r * 0.32, r * 0.08, 1, '#4a2f2f');
    box(g, x - r * 1.12, y - r * 0.1, r * 0.3, r * 0.26, 4, skin); box(g, x + r * 0.82, y - r * 0.1, r * 0.3, r * 0.26, 4, skin);
    g.strokeStyle = '#e4f7ff8c'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 4; i++) { g.moveTo(x - r * 0.78, y - r * (1.35 - i * 0.18)); g.lineTo(x + r * 0.78, y - r * (1.2 - i * 0.18)); } g.stroke();
    return;
  }
  if (type === TERMINAL && state === 4) { // éteint au sol : l'écran redémarre
    g.save(); g.translate(x, y + r * 0.4); g.fillStyle = '#0003'; g.beginPath(); g.ellipse(0, r * 0.35, r * 1.5, r * 0.4, 0, 0, 7); g.fill();
    g.save(); g.rotate(1.5); person2d(0, 0, r, '#8f2f3f', skin, '#20262b', 0, true, []); g.restore(); g.translate(r * 0.2, r * 0.75); g.rotate(0.25); tough2d(r, now % 400 < 200 ? '#39d98a' : '#12331f'); g.restore();
    return;
  }
  person2d(x, y, r, { [TEMP]: '#5e6b73', [BARCODE]: '#f2f0e6', [DEADZONE]: '#59646b', [TERMINAL]: '#8f2f3f', [FIVES]: '#f4f7f8' }[type], type === BARCODE ? '#dfe3d2' : skin, type === FIVES ? '#2b2622' : type === DEADZONE ? '#4b5257' : null, walk, right, type === TERMINAL || map === 1 && type !== TEMP ? [] : undefined);
  if (map === 2 && coated(type)) parka2d(g, x, y, r, type, right);
  g.save(); g.translate(x, y); g.scale(f, 1);
  if (type === TEMP) { // gilet trop grand, casque de travers, bras en avant
    box(g, -r * 0.95, -r * 0.35, r * 1.9, r * 1.25, 4, '#f07a1c'); box(g, -r * 0.95, r * 0.2, r * 1.9, r * 0.2, 0, '#ffe9a8'); g.fillStyle = '#5e6b73'; g.beginPath(); g.moveTo(-r * 0.2, -r * 0.35); g.lineTo(r * 0.3, -r * 0.35); g.lineTo(r * 0.05, r * 0.15); g.fill();
    const w = Math.sin(walk) * r * 0.12; box(g, r * 0.3, -r * 0.2 + w, r * 1.15, r * 0.24, 3, skin); box(g, r * 0.3, r * 0.12 - w, r * 1.05, r * 0.24, 3, '#7fae5c');
    g.translate(-r * 0.12, -r * 1.02); g.rotate(-0.42); g.fillStyle = '#ffd21f'; g.beginPath(); g.arc(0, 0, r * 0.66, Math.PI, 0); g.fill(); box(g, -r * 0.72, -r * 0.08, r * 1.6, r * 0.17, 2, '#d99a08');
  } else if (type === BARCODE) { // t-shirt blanc, grand code-barres sur le torse
    let u = -0.6; for (const w of [0.12, 0.05, 0.08, 0.14, 0.05, 0.1, 0.06, 0.14, 0.05, 0.1]) { box(g, u * r, -r * 0.22, w * r, r * 0.66, 0, '#14181b'); u += w + 0.04; }
    for (let i = 0; i < 6; i++) box(g, r * (-0.5 + i * 0.18), r * 0.52, r * 0.1, r * 0.12, 0, '#14181b');
    for (const e of [0.12, 0.4]) disc(g, r * e, -r * 0.7, r * 0.1, '#d42a2a');
  } else if (type === DEADZONE) { // antenne cassée et Wi-Fi barré sur le torse
    g.strokeStyle = '#20262b'; g.lineWidth = r * 0.12; g.beginPath(); g.moveTo(-r * 0.1, -r * 1.3); g.lineTo(-r * 0.1, -r * 1.85); g.lineTo(r * 0.38, -r * 2.05); g.stroke(); disc(g, r * 0.4, -r * 2.05, r * 0.12, '#e8485a'); box(g, -r * 0.35, -r * 1.42, r * 0.5, r * 0.2, 2, '#20262b');
    g.strokeStyle = '#fff'; g.lineWidth = r * 0.09; for (const q of [0.2, 0.4]) { g.beginPath(); g.arc(-r * 0.1, r * 0.55, r * q, -2.3, -0.84); g.stroke(); } disc(g, -r * 0.1, r * 0.52, r * 0.08, '#fff');
    g.strokeStyle = '#ff5a4a'; g.lineWidth = r * 0.12; g.beginPath(); g.moveTo(-r * 0.5, r * 0.62); g.lineTo(r * 0.3, 0); g.stroke();
  } else if (type === TERMINAL) { // technicien en combinaison, casquette à l'envers, gros PDA durci en main
    box(g, -r * 0.7, -r * 0.12, r * 1.4, r * 0.14, 0, '#dfe6ea'); box(g, -r * 0.04, -r * 0.3, r * 0.07, r * 0.9, 0, '#5e1c29'); box(g, -r * 0.7, r * 0.5, r * 1.4, r * 0.17, 0, '#3a2a1c'); box(g, -r * 0.08, r * 0.49, r * 0.2, r * 0.19, 1, '#e0b13a'); box(g, -r * 0.82, r * 0.42, r * 0.28, r * 0.42, 2, '#e8872a');
    g.fillStyle = '#20262b'; g.beginPath(); g.arc(0, -r * 0.88, r * 0.63, Math.PI, 0); g.fill(); box(g, -r * 1.02, -r * 0.98, r * 0.62, r * 0.17, 2, '#e8872a'); for (const e of [0.12, 0.4]) disc(g, r * e, -r * 0.68, r * 0.11, '#ffe03a');
    const w = Math.sin(walk) * r * 0.06; box(g, r * 0.3, -r * 0.1 + w, r * 0.75, r * 0.26, 3, '#8f2f3f'); g.translate(r * 1.15, -r * 0.18 + w); g.rotate(0.1); tough2d(r, '#2f7bff'); disc(g, -r * 0.46, r * 0.2, r * 0.17, skin);
  } else { // blouse impeccable, balai ou étiqueteuse
    box(g, -r * 0.72, -r * 0.3, r * 1.44, r * 1.15, 3, '#f8fbfc'); g.strokeStyle = '#b9c6cc'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -r * 0.3); g.lineTo(0, r * 0.85); g.stroke();
    if (s % 2) { box(g, r * 0.62, 0, r * 0.62, r * 0.3, 2, '#c8402f'); box(g, r * 0.7, r * 0.2, r * 0.2, r * 0.35, 2, '#8f2a1d'); box(g, r * 1.2, r * 0.05, r * 0.25, r * 0.2, 0, '#fff'); }
    else { box(g, r * 0.86, -r * 0.95, r * 0.13, r * 1.6, 1, '#a9753c'); box(g, r * 0.62, r * 0.6, r * 0.6, r * 0.32, 2, '#e7c04a'); }
  }
  g.restore();
  if (type === FIVES) {
    box(g, x - r * 0.56, y - r * 0.2, r * 1.12, r * 0.86, 3, '#d6342a'); g.textAlign = 'center'; g.font = `800 ${Math.round(r * 0.8)}px "Segoe UI",system-ui,sans-serif`; g.fillStyle = '#fff'; g.fillText('5S', x, y + r * 0.52);
    g.font = '700 11px "Segoe UI",system-ui,sans-serif'; g.lineWidth = 3; g.strokeStyle = '#20262b'; g.fillStyle = '#fff'; g.strokeText(FIVE_S[s], x, y - r * 2.05); g.fillText(FIVE_S[s], x, y - r * 2.05);
  }
}

function duck(x, y, r, right, zombie, step = 0) {
  g.save(); g.translate(x, y); g.scale(right ? 1 : -1, 1); g.rotate(Math.sin(step) * 0.12);
  g.fillStyle = zombie ? '#c9cf6a' : '#ffd21f'; g.beginPath(); g.ellipse(0, r * 0.25, r, r * 0.68, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(-r * 0.7, r * 0.1); g.lineTo(-r * 1.25, -r * 0.4); g.lineTo(-r * 0.3, -r * 0.2); g.fill();
  disc(g, r * 0.55, -r * 0.5, r * 0.52, zombie ? '#b7c25c' : '#ffd21f');
  g.fillStyle = '#ee7d1f'; g.beginPath(); g.moveTo(r * 0.98, -r * 0.65); g.lineTo(r * 1.5, -r * 0.42); g.lineTo(r * 0.98, -r * 0.28); g.fill();
  disc(g, r * 0.68, -r * 0.6, r * 0.12, zombie ? '#d42a2a' : '#1c2226');
  if (zombie) { g.strokeStyle = '#5b6430'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-r * 0.5, r * 0.1); g.lineTo(0, r * 0.4); g.moveTo(-r * 0.35, r * 0.4); g.lineTo(-r * 0.1, r * 0.1); g.stroke(); }
  g.restore();
}
function bone(x, y, a, l) {
  g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#f3ecd6'; g.fillRect(-l / 2, -l * 0.1, l, l * 0.2);
  for (const u of [-1, 1]) for (const v of [-1, 1]) disc(g, u * l / 2, v * l * 0.13, l * 0.16, '#f3ecd6');
  g.restore();
}
// Personnages inventés : chaque boss se reconnaît à son accessoire, pas à un visage.
function boss2d(x, y, n, now, right, charging, r = BOSSES[n].r, label = BOSSES[n].name, dazed = false) {
  const f = right ? 1 : -1, bob = Math.sin(now / 180) * 2;
  if (charging) x += (Math.random() - 0.5) * 7;
  if (n === BEAR) { bear2d(x, y, r, f, bob, charging, true); nightcap2d(g, x, y, r, f, bob); return nameTag(label, x, y - r * 2.5); }
  if (n > YETI) { chief2d(g, n, x, y, r, f, bob, charging, dazed); return nameTag(label, x, y - r * 2.9); }
  if (n === YETI) { yeti2d(g, x, y, r, f, bob, charging); return nameTag(label, x, y - r * 2); }
  if (n === RARE) { bear2d(x, y, r, f, bob, charging); return nameTag(label, x, y - r * 2.3); }
  if (n === 4) { g.fillStyle = '#4b1f33'; g.beginPath(); g.moveTo(x - r * 0.5, y - r * 0.4); g.lineTo(x + r * 0.5, y - r * 0.4); g.lineTo(x + r * 1.05, y + r * 0.95); g.lineTo(x - r * 1.05, y + r * 0.95); g.fill(); }
  person2d(x, y, r, ['#d9a514', '#31508f', '#66733f', '#357b88', '#332a45'][n], ['#9cc06f', '#a9c79a', '#c2c79c', '#93c3b4', '#a99bc4'][n], ['#5a4a2a', '#22262e', '#4a3a2c', '#e6e6e6', null][n], now / 160, right);
  for (const e of [0.12, 0.4]) disc(g, x + f * r * e, y - r * 0.7, r * 0.1, charging ? '#ffea00' : '#e0282e');
  g.save(); g.translate(x, y);
  if (n === 0) { // bouée canard et canard sur la tête
    g.strokeStyle = '#ffd21f'; g.lineWidth = r * 0.3; g.beginPath(); g.ellipse(0, r * 0.4, r * 0.95, r * 0.36, 0, 0, 7); g.stroke();
    duck(f * r * 0.95, r * 0.22, r * 0.34, right); duck(0, -r * 1.55 + bob, r * 0.36, right);
  } else if (n === 1) { // casque-micro et mallette qui déborde de courrier
    g.strokeStyle = '#1c2226'; g.lineWidth = 4; g.beginPath(); g.arc(0, -r * 0.8, r * 0.68, Math.PI, 0); g.stroke();
    box(g, -r * 0.8, -r * 0.95, r * 0.24, r * 0.4, 4, '#1c2226'); box(g, r * 0.56, -r * 0.95, r * 0.24, r * 0.4, 4, '#1c2226');
    g.scale(f, 1); g.translate(r * 0.98, r * 0.12);
    for (const [u, a] of [[-0.26, -0.3], [0.26, 0.25]]) { g.save(); g.translate(u * r, r * 0.1); g.rotate(a); box(g, -r * 0.2, -r * 0.16, r * 0.4, r * 0.3, 2, '#fff'); g.strokeStyle = '#3b5fa8'; g.lineWidth = 2; g.beginPath(); g.moveTo(-r * 0.18, -r * 0.14); g.lineTo(0, r * 0.02); g.lineTo(r * 0.18, -r * 0.14); g.stroke(); g.restore(); }
    box(g, -r * 0.17, -r * 0.04, r * 0.34, r * 0.22, 4, '#3a2114'); box(g, -r * 0.09, r * 0.04, r * 0.18, r * 0.14, 2, '#31508f');
    box(g, -r * 0.5, r * 0.14, r, r * 0.62, 5, '#8a4f2a'); box(g, -r * 0.5, r * 0.3, r, r * 0.05, 0, '#5d3219'); for (const u of [-0.32, 0.2]) box(g, u * r, r * 0.25, r * 0.12, r * 0.15, 1, '#f0c53a');
  } else if (n === 2) { // os dans le chignon, gros os en main
    g.save(); g.scale(f, 1); // barbe brune en pointe et moustache
    g.fillStyle = '#4a3a2c'; g.beginPath(); g.moveTo(-r * 0.5, -r * 0.66); g.quadraticCurveTo(-r * 0.5, -r * 0.1, r * 0.05, r * 0.3); g.quadraticCurveTo(r * 0.6, -r * 0.1, r * 0.56, -r * 0.6);
    g.quadraticCurveTo(r * 0.45, -r * 0.47, r * 0.27, -r * 0.5); g.quadraticCurveTo(-r * 0.2, -r * 0.46, -r * 0.5, -r * 0.66); g.fill();
    g.strokeStyle = '#e9dcc4'; g.lineWidth = 3; g.beginPath(); g.moveTo(r * 0.13, -r * 0.3); g.lineTo(r * 0.42, -r * 0.32); g.stroke(); g.restore();
    g.fillStyle = '#4a3a2c'; g.beginPath(); g.moveTo(-r * 0.24, -r * 1.2); for (const [u, v] of [[-0.42, -1.72], [-0.17, -1.62], [0, -1.95], [0.17, -1.62], [0.42, -1.72], [0.24, -1.2]]) g.lineTo(u * r, v * r); g.fill(); // chignon traversé par un os
    box(g, -r * 0.24, -r * 1.3, r * 0.48, r * 0.12, 2, '#c8402f'); bone(0, -r * 1.48, 0, r * 0.95); bone(f * r * 1.02, -r * 0.05, -1.35 * f, r * 1.25);
  } else if (n === 3) { // bonnet de nuit, lunettes, barbe et tasse géante
    g.scale(f, 1); // dessiné tourné vers la droite, puis retourné d'un bloc
    g.fillStyle = '#8b8f94'; g.beginPath(); g.moveTo(-r * 0.5, -r * 0.62); g.quadraticCurveTo(-r * 0.5, r * 0.12, r * 0.12, r * 0.1); g.quadraticCurveTo(r * 0.6, r * 0.06, r * 0.57, -r * 0.62);
    g.quadraticCurveTo(r * 0.5, -r * 0.42, r * 0.26, -r * 0.44); g.quadraticCurveTo(-r * 0.2, -r * 0.42, -r * 0.5, -r * 0.62); g.fill();
    g.strokeStyle = '#5a2f2a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(r * 0.13, -r * 0.25); g.lineTo(r * 0.4, -r * 0.27); g.stroke();
    g.strokeStyle = '#1c2226'; g.lineWidth = 3; g.fillStyle = '#ffffff4d'; g.beginPath(); g.moveTo(-r * 0.55, -r * 0.76); g.lineTo(-r * 0.1, -r * 0.7); g.stroke();
    for (const e of [0.06, 0.45]) { g.beginPath(); g.arc(r * e, -r * 0.68, r * 0.18, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = '#5c6fc4'; g.beginPath(); g.moveTo(r * 0.64, -r * 0.95); g.quadraticCurveTo(r * 0.45, -r * 1.75, -r * 0.35, -r * 1.75); g.quadraticCurveTo(-r * 0.95, -r * 1.75, -r * 1.1, -r * 1.25 + bob);
    g.quadraticCurveTo(-r * 0.75, -r * 1.4, -r * 0.64, -r * 0.95); g.fill();
    disc(g, -r * 1.1, -r * 1.2 + bob, r * 0.17, '#fff'); box(g, -r * 0.68, -r * 1.1, r * 1.36, r * 0.22, 5, '#eef1ff');
    g.strokeStyle = '#fff'; g.lineWidth = r * 0.11; g.beginPath(); g.arc(r * 0.72, r * 0.27, r * 0.17, 0, 7); g.stroke(); // tasse droite, tenue par l'anse
    box(g, r * 0.78, -r * 0.05, r * 0.56, r * 0.64, 5, '#fff'); box(g, r * 0.78, r * 0.2, r * 0.56, r * 0.13, 0, '#e8872a'); box(g, r * 0.83, -r * 0.05, r * 0.46, r * 0.12, 2, '#5a3420');
  } else { // couronne et sceptre
    // Crâne chauve et brillant, avec une petite couronne posée de travers.
    g.fillStyle = '#ffffff8c'; g.beginPath(); g.ellipse(f * r * 0.24, -r * 1.12, r * 0.17, r * 0.08, f * 0.5, 0, 7); g.fill();
    g.save(); g.translate(-f * r * 0.24, -r * 1.24); g.rotate(-f * 0.32); g.fillStyle = '#f0c53a'; g.beginPath(); g.moveTo(-r * 0.32, 0);
    for (const [u, v] of [[-0.38, -0.42], [-0.16, -0.2], [0, -0.52], [0.16, -0.2], [0.38, -0.42], [0.32, 0]]) g.lineTo(u * r, v * r);
    g.fill(); disc(g, 0, -r * 0.12, r * 0.07, '#d8304a'); g.restore();
    box(g, f * r * 0.98 - 3, -r * 0.6, 6, r * 1.5, 3, '#f0c53a'); disc(g, f * r * 0.98, -r * 0.7, r * 0.2, '#eee7d5'); disc(g, f * r * 0.98 - 4, -r * 0.72, 2.5, '#1c2226'); disc(g, f * r * 0.98 + 4, -r * 0.72, 2.5, '#1c2226'); box(g, f * r * 0.98 - r * 0.1, -r * 0.58, r * 0.2, r * 0.12, 2, '#eee7d5');
  }
  g.restore();
  nameTag(label, x, y - r * 2.15);
}
function nameTag(label, x, y) {
  if (!$('tale').hidden) return;
  if (MAPS[map].side) { const half = VIEW.w / 2 - 95; x = Math.max(VIEW.x - half, Math.min(VIEW.x + half, x)); }
  g.font = '700 17px "Segoe UI",system-ui,sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#20262b'; g.fillStyle = '#ffe14d';
  g.strokeText(label, x, y); g.fillText(label, x, y);
}
// Gryzzly : ours violet, pointeuse sur le ventre, cravate et feuilles d'heures sur les griffes.
function sheet2d(w, bad) { box(g, -w / 2, -w * 0.62, w, w * 1.24, 1, '#fff'); box(g, -w / 2, -w * 0.62, w, w * 0.2, 1, '#2f6fd0'); for (let j = 0; j < 4; j++) { box(g, -w * 0.38, w * (-0.3 + j * 0.22), w * 0.2, w * 0.1, 0, '#59646e'); box(g, -w * 0.05, w * (-0.3 + j * 0.22), w * 0.4, w * 0.1, 0, j === bad ? '#d8302a' : '#8fc7a4'); } }
function bear2d(x, y, r, f, bob, mad, bed) { // bed : sans sa cravate, en bonnet de nuit
  const fur = '#a08af5', dark = '#542490', pale = '#f6f3ff';
  g.fillStyle = '#0004'; g.beginPath(); g.ellipse(x, y + r * 1.02, r * 0.95, r * 0.28, 0, 0, 7); g.fill();
  g.save(); g.translate(x, y); g.scale(f, 1);
  for (const u of [-0.42, 0.42]) { g.fillStyle = dark; g.beginPath(); g.ellipse(u * r, r * 0.88 + (u < 0 ? bob : -bob), r * 0.34, r * 0.2, 0, 0, 7); g.fill(); for (const v of [-0.16, 0, 0.16]) disc(g, (u + v) * r, r * 1.02 + (u < 0 ? bob : -bob), r * 0.05, '#f0e8d0'); }
  g.fillStyle = fur; g.beginPath(); g.ellipse(0, r * 0.15, r * 0.82, r * 0.86, 0, 0, 7); g.fill(); g.fillStyle = pale; g.beginPath(); g.ellipse(r * 0.06, r * 0.28, r * 0.58, r * 0.62, 0, 0, 7); g.fill();
  box(g, -r * 0.36, -r * 0.08, r * 0.84, r * 0.8, 5, '#59646e'); box(g, -r * 0.3, -r * 0.02, r * 0.72, r * 0.68, 3, '#c9d2d8'); // pointeuse
  disc(g, r * 0.06, r * 0.24, r * 0.23, '#20262b'); disc(g, r * 0.06, r * 0.24, r * 0.19, '#fff'); g.strokeStyle = '#20262b'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(r * 0.06, r * 0.24); g.lineTo(-r * 0.05, r * 0.32); g.stroke(); g.strokeStyle = '#d8302a'; g.beginPath(); g.moveTo(r * 0.06, r * 0.24); g.lineTo(r * 0.1, r * 0.09); g.stroke();
  box(g, -r * 0.18, r * 0.53, r * 0.48, r * 0.05, 0, '#20262b'); box(g, -r * 0.08, r * 0.56, r * 0.28, r * 0.24, 1, '#fff4d6'); disc(g, r * 0.34, r * 0.05, r * 0.05, '#ff3b2a');
  for (const [u, a, bad] of [[-0.95, -0.25, 2], [1.02, 0.3, 1]]) { g.fillStyle = dark; g.beginPath(); g.ellipse(u * r * 0.9, r * 0.08 + bob, r * 0.27, r * 0.3, 0, 0, 7); g.fill(); g.save(); g.translate(u * r * 1.1, r * 0.3 + bob); g.rotate(a); sheet2d(r * 0.5, bad); g.restore(); for (const v of [-0.12, 0, 0.12]) box(g, (u * 0.95 + v) * r - 2, r * 0.16 + bob, 4, r * 0.24, 2, '#f0e8d0'); }
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-r * 0.4, -r * 0.42); g.lineTo(r * 0.5, -r * 0.42); g.lineTo(r * 0.08, -r * 0.18); g.fill(); if (!bed) { g.fillStyle = '#d23b2d'; g.beginPath(); g.moveTo(r * 0.02, -r * 0.34); g.lineTo(r * 0.2, -r * 0.34); g.lineTo(r * 0.24, -r * 0.08); g.lineTo(0, -r * 0.08); g.fill(); }
  for (const u of [-0.5, 0.58]) { disc(g, u * r, -r * 1.55, r * 0.25, fur); disc(g, u * r, -r * 1.55, r * 0.14, pale); }
  g.fillStyle = fur; g.beginPath(); g.ellipse(r * 0.04, -r * 1.02, r * 0.74, r * 0.66, 0, 0, 7); g.fill(); g.fillStyle = '#86b854'; g.beginPath(); g.ellipse(-r * 0.34, -r * 1.38, r * 0.2, r * 0.13, -0.4, 0, 7); g.fill();
  box(g, -r * 0.1, -r * 0.78, r * 0.66, r * 0.28, 5, '#4a1614'); for (const u of [-0.03, 0.42]) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(u * r, -r * 0.78); g.lineTo((u + 0.12) * r, -r * 0.78); g.lineTo((u + 0.06) * r, -r * 0.58); g.fill(); }
  g.fillStyle = pale; g.beginPath(); g.ellipse(r * 0.24, -r * 0.9, r * 0.38, r * 0.24, 0, 0, 7); g.fill(); g.fillStyle = '#1c1512'; g.beginPath(); g.ellipse(r * 0.32, -r * 1.02, r * 0.16, r * 0.1, 0, 0, 7); g.fill();
  g.lineWidth = r * 0.1; g.strokeStyle = dark; for (const [u, a] of [[-0.16, 1], [0.52, -1]]) { disc(g, u * r, -r * 1.16, r * 0.17, '#2f3d26'); disc(g, u * r, -r * 1.16, r * 0.12, mad ? '#ff5a3a' : '#ffe03a'); disc(g, (u + 0.03) * r, -r * 1.15, r * 0.05, '#8a1c10'); g.beginPath(); g.moveTo((u - 0.2 * a) * r, -r * 1.42); g.lineTo((u + 0.18 * a) * r, -r * 1.27); g.stroke(); }
  g.restore();
}
// Cases des tâches et fiche au-dessus de chaque joueur. to : point du jeu vers l'écran ; q : taille du texte ; arrow : flèche si la case est hors champ.
function desks2d([left, boxes, who, from], now) {
  boxes.forEach(([x, y], i) => {
    const c = TASKS[from + i].color, t = who.find(q => q[0] === me)?.[1] === i, used = who.some(q => q[1] === i); if (used) disc(g, x, y, HOURS.r, c + (t ? '66' : '38')); if (t) disc(g, x, y, HOURS.r * left, c + '77');
    g.save(); g.strokeStyle = t ? '#fff' : '#ffffff99'; g.lineWidth = t ? 6 : 3; g.beginPath(); g.arc(x, y, HOURS.r, 0, 7); g.stroke(); g.strokeStyle = c; g.lineWidth = 5; g.setLineDash([20, 12]); g.lineDashOffset = -now / 40; g.beginPath(); g.arc(x, y, HOURS.r + 11, 0, 7); g.stroke(); g.restore();
  });
}
function tasks(ft, players, to, q, arrow) {
  if (!ft?.[5]) return; const [, boxes, who, from] = ft[5], own = taskOf(ft, me), list = TASKS.slice(from); g.save(); g.textAlign = 'center'; g.lineJoin = 'round';
  boxes.forEach(([x, y], i) => { if (i !== own && !who.some(o => o[1] === i)) return; const [u, v] = to(x, y, 0.2), size = Math.round((i === own ? 25 : 17) * q); g.font = `800 ${size}px "Segoe UI",system-ui,sans-serif`; g.lineWidth = 5 * q; g.strokeStyle = '#161b2c'; g.fillStyle = '#fff'; g.strokeText(list[i].box, u, v + size / 3); g.fillText(list[i].box, u, v + size / 3); });
  for (const { id, x, y } of players) {
    const t = who.find(o => o[0] === id)?.[1]; if (t === undefined) continue; const [u, v] = to(x, y, 3.35), text = t < 0 ? 'Validé' : list[t].text; g.font = `700 ${Math.round(13 * q)}px "Segoe UI",system-ui,sans-serif`; const w = g.measureText(text).width + 16 * q, h = 21 * q;
    box(g, u - w / 2 - 2, v - h - 2, w + 4, h + 4, 5 * q, '#161b2c'); box(g, u - w / 2, v - h, w, h, 4 * q, '#fff'); box(g, u - w / 2, v - h, w, 5 * q, 3 * q, t < 0 ? '#8fc7a4' : list[t].color); g.fillStyle = t < 0 ? '#1f7a45' : '#20262b'; g.fillText(text, u, v - 4 * q);
  }
  g.restore(); if (own >= 0) arrow(...boxes[own], list[own].color);
}
let melted = 0; // le Yétiquette fond : 0 à 100
const spirit = n => `Fantôme de ${BOSSES[n].name.split(' ')[0]}`;
// Combats de boss en 2D : os plantés, gardes du corps, fantômes, et ce que fait le boss (il dort, il ronge, il est protégé).
function fighter2d([id, , , type, hp, state, n], x, y, now, right, all) {
  const r = ZOMBIES[type].r, f = right ? 1 : -1;
  if (type === BONE && n) return hourglass2d(g, x, y, hp, now);
  if (type === BONE) { g.fillStyle = '#6d645c'; g.beginPath(); g.ellipse(x, y + 12, 22, 10, 0, 0, 7); g.fill(); g.strokeStyle = '#fff3cf99'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y + 12, 28, 14, 0, 0, 7); g.stroke(); bone(x, y - 12, -1.4, 52); if (hp < 100) { box(g, x - 20, y - 54, 40, 5, 1, '#0008'); box(g, x - 20, y - 54, 40 * hp / 100, 5, 1, '#ff6b57'); } return; }
  if (type === GUARD) {
    person2d(x, y, r, '#1d2028', '#8fae78', '#17181c', now / 130 + id, right); g.save(); g.translate(x, y); g.scale(f, 1); box(g, -r * 0.05, -r * 0.84, r * 0.3, r * 0.24, 2, '#0c0d11'); box(g, r * 0.3, -r * 0.84, r * 0.27, r * 0.24, 2, '#0c0d11'); box(g, -r * 0.5, -r * 0.82, r * 0.85, r * 0.08, 0, '#0c0d11');
    box(g, 0, -r * 0.2, r * 0.3, r * 0.6, 1, '#fff'); box(g, r * 0.1, -r * 0.2, r * 0.11, r * 0.5, 1, '#d23b2d'); g.restore(); if (hp < 100) { box(g, x - r, y - r * 1.8, r * 2, 4, 1, '#0008'); box(g, x - r, y - r * 1.8, r * 2 * hp / 100, 4, 1, '#ff6b57'); } return;
  }
  if (state === 22) { for (const s of [-1, 1]) disc(g, x + s * 6, y - ZOMBIES[type].r * 2, 4, '#7fb0ff'); return; } if (type === COPY && n === VIRUS_MARK && (now + id * 377) % 1050 < 85) return;
  const b = type === COPY ? n === VIRUS_MARK ? VIRUS : n > 1 ? MASTER : n ? 16 : 3 : type === GHOST ? n : type - FIRST_BOSS, R = type === FIRST_BOSS + 4 && n ? BOSSES[4].r * LAST.size : b === YETI ? BOSSES[b].r * (1 - YETI_FIGHT.small * melted / 100) : b > YETI ? BOSSES[b].r * (1 + melted / 100) : BOSSES[b].r;
  g.save(); if (type === GHOST) { disc(g, x, y, R * 1.3, '#6fa0ff55'); g.globalAlpha = 0.6; } if (state === 8) g.globalAlpha = now % 160 < 80 ? 0.35 : 0.8;
  if (state === 6) for (const e of all) if (e[3] === GUARD) { g.strokeStyle = '#a35bff'; g.lineWidth = 5; g.beginPath(); g.moveTo(e[1], e[2]); g.lineTo(x, y - R * 0.3); g.stroke(); }
  if (state === 7) y += Math.sin(now / 60) * 3;
  if (b === BEAR && state === 20) bearMood2d(g, x, y, R, state, now);
  if (b === BEAR && state === 5) { for (let j = 0; j < 26; j++) { const a = j * 2.4, d = Math.sqrt(j / 26) * R * 2.2; g.save(); g.translate(x + Math.cos(a) * d, y + R * 0.5 + Math.sin(a) * d * 0.5); g.rotate(j); box(g, -13, -16, 26, 32, 2, j % 3 ? '#f6f3ff' : '#d9cfee'); box(g, -9, -9, 18, 3, 0, '#a08af5'); g.restore(); } sleeper2d(g, x, y, R, Math.sin(now / 700)); }
  else if (b === MASTER && n) { chief2d(g, MASTER, x, y, R, f, Math.sin(now / 180) * 2, state === 1); dayTag(g, x, y - R * 3.1, 1, DAY[n - 2], type !== COPY, now); } else if (type === COPY && n) { chief2d(g, b === VIRUS ? VIRUS : 99, x, y, R, f, Math.sin(now / 180) * 2); nameTag(BOSSES[b].name, x, y - R * 2.9); } else boss2d(x, y, b, state === 5 ? 0 : now, right, state === 1 || state === 9, R, type === GHOST ? spirit(n) : b === MASTER || b === BEAR ? '' : BOSSES[b].name, state === 12); g.restore();
  if (state === 23) { ring2(x, y - R * 0.6, R * 1.9, '#ffd23f', 5); ring2(x, y - R * 0.6, R * 1.65, '#ffd23f88', 3); }
  if (b > YETI && state === 12) { g.textAlign = 'center'; g.font = '800 24px "Segoe UI",system-ui,sans-serif'; g.fillStyle = '#ffe14d'; g.strokeStyle = '#20262b'; g.lineWidth = 4; for (let j = 0; j < 4; j++) { const q = now / 300 + j * 1.57; g.strokeText('★', x + Math.cos(q) * R, y - R * 2.6 + Math.sin(q) * 9); g.fillText('★', x + Math.cos(q) * R, y - R * 2.6 + Math.sin(q) * 9); } }
  if (b > YETI && state === 15) for (let j = 0; j < 3; j++) { const q = (now / 900 + j / 3) % 1; g.globalAlpha = 1 - q; g.strokeStyle = '#ffe98a'; g.lineWidth = 4; g.beginPath(); g.arc(x, y - R, R + q * 120, 0, 7); g.stroke(); }
  g.globalAlpha = 1;
  if (b === YETI) yetiMood2d(g, x, y, R, state, melted / 100, now);
  if (type === FIRST_BOSS + 3 && state !== 5) for (let j = 0; j < 6; j++) { const q = (now / 1500 + j / 6) % 1; g.globalAlpha = 0.75 * Math.sin(q * Math.PI); disc(g, x + f * R * 1.06 + Math.sin(j * 4 + now / 260) * 6 * q, y - R * 0.15 - q * 44, 5 + q * 6, '#fff'); }
  g.globalAlpha = 1;
  if (state === 5) zzz((t, u, v, size) => { g.font = `800 ${size}px "Segoe UI",system-ui,sans-serif`; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#20262b'; g.fillStyle = '#cfe0ff'; g.strokeText(t, u, v); g.fillText(t, u, v); }, x, y - R * 2.4, now);
  if (state === 6) { disc(g, x, y - R * 0.35, R * 1.7, '#b06cf044'); g.strokeStyle = '#d9b3ff'; g.lineWidth = 4; g.beginPath(); g.arc(x, y - R * 0.35, R * 1.7, 0, 7); g.stroke(); }
}
const ring2 = (x, y, r, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
function zzz(write, x, y, now) { for (let j = 0; j < 3; j++) { const q = (now / 1800 + j / 3) % 1; g.globalAlpha = Math.sin(q * Math.PI); write('Z', x + 14 + q * 34 + Math.sin(now / 300 + j) * 5, y - q * 44, Math.round(15 + q * 17)); } g.globalAlpha = 1; }
function meeting2d([x, y, r, left], now) {
  const hot = left < 0.35 && now % 260 < 130, c = hot ? '#ff5a4a' : '#3b8bff'; disc(g, x, y, r, c + '38'); disc(g, x, y, r * left, c + '48'); g.save(); g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.strokeStyle = c; g.lineWidth = 5; g.setLineDash([26, 14]); g.lineDashOffset = -now / 40; g.beginPath(); g.arc(x, y, r + 14, 0, 7); g.stroke(); g.restore();
}
const areaNow = (a, b, k) => b?.[3] ? b[3].with(3, a?.[3] ? a[3][3] + (b[3][3] - a[3][3]) * k : b[3][3]) : 0;
// Objets d'un combat entre deux images de l'hôte.
const thingsNow = (a, b, k) => b.ft[7].map(e => { const o = e[0] ? a.ft?.[7]?.find(q => q[0] === e[0]) : a.ft?.[7]?.find(q => !q[0] && q[1] === e[1]); return o ? [e[0], e[1], o[2] + (e[2] - o[2]) * k, o[3] + (e[3] - o[3]) * k, e[4], Math.abs(e[5] - o[5]) < 1 ? o[5] + (e[5] - o[5]) * k : e[5], e[6], e[7]] : e; });
function shot2d(x, y, a, kind, now) {
  disc(g, x, y, 14, '#ff3b3055');
  if (kind === 14) return dart2d(g, x, y, a);
  if (kind === 20) { for (const [u, v, q] of [[0, 0, 10], [7, 5, 6], [-7, 4, 6], [1, -8, 5]]) disc(g, x + u, y + v, q, q > 9 ? '#8fd8f5' : '#fff'); return; } // eau savonneuse
  if (kind > 7) return shotDuel2d(g, x, y, a, kind, now);
  if (kind === 0) return duck(x, y, 10, Math.cos(a) > 0, false, now / 60);
  if (kind === 2) return bone(x, y, now / 90, 20);
  if (kind === 7) return tagShot2d(g, x, y, now);
  g.save(); g.translate(x, y); g.rotate(kind === 1 ? a : now / 160);
  if (kind === 6) { g.rotate(-now / 160 + Math.sin(now / 120) * 0.3); sheet2d(19, 2); }
  if (kind === 5) { g.rotate(-now / 160); box(g, -15, -10, 30, 20, 2, '#fff4d6'); g.strokeStyle = '#c8782a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-15, -10); g.lineTo(0, 1); g.lineTo(15, -10); g.stroke(); box(g, -8, 2, 18, 6, 1, '#d8302a'); }
  if (kind === 1) { box(g, -11, -7, 22, 14, 2, '#fff'); g.strokeStyle = '#3b5fa8'; g.lineWidth = 2; g.beginPath(); g.moveTo(-11, -7); g.lineTo(0, 2); g.lineTo(11, -7); g.stroke(); }
  if (kind === 3) { disc(g, 0, 0, 9, '#c8322d'); g.strokeStyle = '#1c2226'; g.lineWidth = 2; g.beginPath(); for (const u of [-5, 0, 5]) { g.moveTo(u, -12); g.lineTo(u, 12); } g.moveTo(-9, 0); g.lineTo(9, 0); g.stroke(); }
  if (kind === 4) { box(g, -9, -11, 18, 22, 1, '#efe6ff'); for (const v of [-6, -1, 4]) box(g, -6, v, 12, 2, 0, '#6b3f8f'); }
  g.restore();
}

function pda() {
  box(g, -11, -18, 22, 36, 4, '#20262b'); box(g, -13, -18, 4, 9, 2, '#f0a020'); box(g, 9, -18, 4, 9, 2, '#f0a020');
  box(g, -8, -14, 16, 15, 1, '#7fd0ee'); for (let u = 0; u < 3; u++) for (let v = 0; v < 3; v++) box(g, -7 + v * 5, 4 + u * 4, 4, 3, 0.5, '#e7ecee');
}
function carton(x, y, w, h) { box(g, x - w / 2, y - h / 2, w, h, 2, '#b98549'); box(g, x - 2.5, y - h / 2, 5, h, 0, '#e2c48d'); box(g, x + w * 0.16, y + h * 0.04, w * 0.27, h * 0.3, 1, '#fff'); }
// Appareils dessinés au sol, sous les personnages. d = [id, x, y, type, angle, taille, avancement]
function floorDevice([id, x, y, kind, ang, size, done], now, side) {
  if (kind > DEVICE.wave) return ground2d(g, [id, x, y, kind, ang, size, done], now, side);
  if (kind === DEVICE.ink) {
    g.globalAlpha = 0.8; for (let j = 0; j < 6; j++) disc(g, x + Math.cos(j * 1.05 + id) * size * 0.72, y + Math.sin(j * 1.05 + id) * size * 0.72, size * 0.27, '#171b1f');
    disc(g, x, y, size * 0.84, '#171b1f'); g.globalAlpha = 0.5; disc(g, x - size * 0.2, y - size * 0.2, size * 0.4, '#3d2a4f');
    for (let j = 0; j < 4; j++) { const h = (now / 800 + j / 4 + id * 0.37) % 1; disc(g, x + Math.sin(j * 2.4) * size * 0.5, y - h * 32, 6 * (1 - h), '#ff7a3a'); }
    g.globalAlpha = 1;
  } else if (kind === DEVICE.qr) {
    const n = 17, c = size * 2 / n, x0 = x - size, y0 = y - size;
    g.globalAlpha = 0.8; g.fillStyle = '#fff'; g.fillRect(x0, y0, size * 2, size * 2); g.fillStyle = '#14181b'; g.beginPath();
    for (let u = 0; u < n; u++) for (let v = 0; v < n; v++) {
      const cu = u > 11 ? u - 12 : u, cv2 = v > 11 ? v - 12 : v, finder = cu < 6 && cv2 < 6 && (u < 6 || v < 6) && !(u > 5 && u < 12) && !(v > 5 && v < 12);
      const h = Math.sin(u * 12.9898 + v * 78.233 + id) * 43758.5;
      if (finder ? cu < 5 && cv2 < 5 && (cu % 4 === 0 || cv2 % 4 === 0 || (cu === 2 && cv2 === 2)) : h - Math.floor(h) < 0.48) g.rect(x0 + u * c, y0 + v * c, c, c);
    }
    g.fill();
    g.globalAlpha = 1; const ly = y - size + size * 2 * done / 100;
    g.fillStyle = '#2ee67a55'; g.fillRect(x - size, y - size, size * 2, ly - y + size); box(g, x - size - 6, ly - 2, size * 2 + 12, 4, 2, '#2ee67a');
  } else if (kind === DEVICE.parcel) {
    g.save(); if (size < 70) { g.translate(x * 0.4, y * 0.4); g.scale(0.6, 0.6); } // petit colis
    g.fillStyle = '#0003'; g.fillRect(x - 13, y - 5, 30, 18); carton(x, y, 28, 24); disc(g, x - 8, y - 7, 3, Math.sin(now / 120 + id) > 0 ? '#ff2a2a' : '#6b1a12'); g.restore();
  } else if (kind === DEVICE.gate) {
    const c = Math.cos(ang) * size / 2, s2 = Math.sin(ang) * size / 2;
    for (const [w, col] of [[9, '#2c9bff44'], [2.5, '#c9ecff']]) {
      g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x - c, y - s2);
      for (let j = 1; j < 12; j++) { const t = j / 6 - 1, o = (Math.random() - 0.5) * 16; g.lineTo(x + c * t - s2 / size * 2 * o, y + s2 * t + c / size * 2 * o); }
      g.lineTo(x + c, y + s2); g.stroke();
    }
    for (const u of [-1, 1]) { disc(g, x + c * u + 2, y + s2 * u + 5, 12, '#0004'); box(g, x + c * u - 7, y + s2 * u - 30, 14, 36, 4, '#e8edf0'); box(g, x + c * u - 4, y + s2 * u - 25, 8, 20, 2, '#2c7be0'); }
  }
}
function standDevice([, x, y, kind, ang]) {
  g.save(); g.translate(x, y);
  if (kind === DEVICE.printer) {
    disc(g, 2, 14, 19, '#0003'); box(g, -18, -14, 36, 28, 5, '#4c585f'); box(g, -18, -14, 36, 9, 4, '#dfe5e8'); disc(g, 9, 3, 3, '#48d77c'); g.rotate(ang); box(g, 4, -4, 22, 8, 2, '#20262b'); box(g, 22, -5, 8, 10, 1, '#fff');
  } else {
    g.rotate(ang); box(g, -20, -13, 24, 28, 4, '#0003'); box(g, -22, -15, 20, 30, 4, '#e06a1b'); box(g, -2, -12, 40, 8, 2, '#c9ced1'); box(g, -2, 4, 40, 8, 2, '#c9ced1'); box(g, -36, -3, 16, 6, 3, '#20262b'); box(g, -40, -10, 6, 20, 3, '#20262b');
  }
  g.restore();
}
function drone(x, y, now, ground) {
  g.fillStyle = '#0003'; g.beginPath(); g.ellipse(x, ground + 8, 17, 7, 0, 0, 7); g.fill();
  y += Math.sin(now / 160) * 3; carton(x, y + 15, 16, 13);
  g.strokeStyle = '#2b3338'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 18, y - 6); g.lineTo(x + 18, y + 6); g.moveTo(x + 18, y - 6); g.lineTo(x - 18, y + 6); g.stroke();
  for (const [u, v] of [[-18, -6], [18, -6], [-18, 6], [18, 6]]) { g.fillStyle = '#dfe9ee99'; g.beginPath(); g.ellipse(x + u, y + v - 2, 11, 4, 0, 0, 7); g.fill(); }
  box(g, x - 9, y - 7, 18, 13, 5, '#4a5b8c'); disc(g, x, y, 3, '#ff4a3a');
}
function tomb(x, y, color) {
  g.fillStyle = '#0003'; g.beginPath(); g.ellipse(x, y + 15, 19, 7, 0, 0, 7); g.fill();
  box(g, x - 14, y - 18, 28, 33, [14, 14, 3, 3], '#aeb7bc'); box(g, x - 10, y - 14, 20, 26, [10, 10, 2, 2], '#c9d0d4'); box(g, x - 17, y + 11, 34, 6, 2, color);
  g.font = '800 9px "Segoe UI",system-ui,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#39434a'; g.fillText('R.I.P.', x, y + 1);
}
function giant2d(x, y, r, right, now, e) {
  g.strokeStyle = e[5] === 1 ? '#ff4a30' : '#ffd23f'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y + r * 0.8, r * 1.3, r * 0.5, 0, 0, 7); g.stroke();
  duck(x, y, r, right, true, now / 170); const f = right ? 1 : -1, hx = x + f * r * 0.5, hy = y - r * 1.02;
  g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(hx - 16, hy + 6); g.lineTo(hx - 18, hy - 14); g.lineTo(hx - 8, hy - 4); g.lineTo(hx, hy - 18); g.lineTo(hx + 8, hy - 4); g.lineTo(hx + 18, hy - 14); g.lineTo(hx + 16, hy + 6); g.fill();
  box(g, x - 40, y - r * 1.7, 80, 8, 3, '#20262b'); box(g, x - 38, y - r * 1.7 + 2, 76 * e[4] / 100, 4, 1.5, '#ffd23f');
}
function wrap(x, y, r, held) { // film étirable autour d'un zombie
  g.globalAlpha = held ? 0.65 : 0.35; g.strokeStyle = '#dff6ff'; g.lineWidth = 3;
  for (let j = 0; j < (held ? 5 : 2); j++) { const v = y - r * 0.9 + j * r * 0.42; g.beginPath(); g.moveTo(x - r * 0.8, v); g.lineTo(x + r * 0.8, v + r * 0.25); g.stroke(); }
  if (held) { g.fillStyle = '#dff6ff'; g.globalAlpha = 0.35; g.beginPath(); g.ellipse(x, y, r * 0.95, r * 1.35, 0, 0, 7); g.fill(); }
  g.globalAlpha = 1;
}
// Mots affichés pendant un combat : coup paré, joueur absent à la réunion, cri d'Effrédéric.
const VIRUS_MARK = VIRUS_FIGHT.mark;
const SHOUT = { ud: ['Des renforts !', 24, '#ff9a8a', 3.6], ub: ['Guichet fermé !', 25, '#ff9a8a', 3.6], uo: ['BON BADGE ! Frappez !', 26, '#6ff0a0', 2.9], un: ['Mauvais badge !', 24, '#ff7a6a', 2.9], up: ['PURÉE !', 32, '#ffe27a', 3.6], uk: ['Retour à l\'envoyeur !', 24, '#6ff0a0', 3.4], ur: ['Renvoyé !', 23, '#6ff0a0', 2.7], uf: ['REFUSÉ !', 28, '#ff7a6a', 3.6], us: ['COINCÉ ! Frappez !', 27, '#ffe14d', 3.8], uv: ['Il fonce !', 26, '#ffcf3a', 3.4], ux: ['TOUCHÉ ! Frappez !', 28, '#ffe14d', 3.8], ug: ['Largué !', 24, '#6ff0a0', 2.8], yp: ['Colis express !', 23, '#ffcf3a', 2.9], yr: ['RETOUR À L\'EXPÉDITEUR !', 26, '#6ff0a0', 3], yh: ['HERSES !', 29, '#ff8f80', 3.4], ye: ['ÉVITÉES !', 29, '#6ff0a0', 3.4], yj: ['ACCROCHÉ !', 29, '#ff8f80', 3.4], yx: ['CÂBLE CASSÉ !', 29, '#6ff0a0', 3.4], yq: ['Nouveau péage !', 26, '#ffcf3a', 3.4], yg: ['PÉAGE FORCÉ !', 30, '#6ff0a0', 3.6], ym: ['L\'appoint !', 23, '#ffd23f', 2.7], yz: ['IL PREND SON ÉLAN !', 27, '#ff8f80', 3.4], yu: ['Il repart ! Revenez !', 27, '#ffcf3a', 3.4], wk: ['TOC TOC !', 27, '#8fe0ff', 2.9], wc: ['CRAC !', 27, '#ff9a8a', 2], yk: ['', 26, '#ff8f80', 2.6], yf: ['', 24, '#6ff0a0', 2.6], yt: ['ESQUIVÉ !', 30, '#6ff0a0', 3.6], dw: ['Au volant !', 22, '#ffcf3a', 2.9], dr: ['', 24, '#ff9a8a', 2.6], dc: ['', 26, '#ff7a6a', 2.4], dp: ['DOUBLÉ !', 30, '#6ff0a0', 3.4], da: ['Ça passe !', 27, '#6ff0a0', 3], dj: ['TREMPLIN !', 32, '#ffe14d', 3.4], dl: ['BOUM !', 30, '#ffcf3a', 2.6], dB: ['PERCUTÉ !', 28, '#ffe14d', 3.4], ds: ["De l'huile !", 24, '#ff9a8a', 2.6], dg: ['', 24, '#6ff0a0', 3], dv: ['', 28, '#ffffff', 3.4], yo: ['Aïe !', 25, '#ff9a8a', 2.9], yb: ['À bord !', 20, '#ffcf3a', 2.6], yw: ['BARRAGE DÉTRUIT !', 30, '#6ff0a0', 4.2], yc: ['COLLISION !', 32, '#ff7a6a', 4.2], yl: ['FLASHÉ !', 30, '#ffffff', 3.6], yv: ['Excès de vitesse !', 22, '#ff9a8a', 2.9], kx: ['TUUUUT !', 30, '#ffcf3a', 3.1], rk: ['Piraté !', 24, '#8dff4a', 2.9], rt: ['Attrapé !', 23, '#c9b4ff', 2.9], tx: ['Touché !', 24, '#ff7a6a', 2.7], tb: ['DOSSIER URGENT !', 25, '#ff8f80', 4], tk: ['Pointé !', 23, '#6ff0a0', 3], tm: ['Personne n\'a pointé !', 25, '#ff7a6a', 3], ts: ['Arrêt du temps !', 26, '#cfe0ff', 3.6], tg: ['Figé !', 23, '#a9c8ff', 2.7], th: ['Fauché !', 22, '#ff9a8a', 2.7], tr: ['On rembobine !', 26, '#ffcf6a', 3.6], tp: ['Hop !', 21, '#ffc98a', 2.7], ep: ['Protégé !', 21, '#ffc21f', 2.7], b: ['Bouclier !', 16, '#d9b3ff', 2.9], a: ['Absent !', 24, '#ff7a6a', 2], j: ['Un petit point rapide !', 24, '#ffffff', 2.9], k: ['Je suis à 80 %, voyez ça lundi !', 24, '#ffffff', 1.4],
  cn: ['Batterie à plat !', 20, '#ff9a8a', 2.7], cs: ['Collé !', 20, '#ffe14d', 2.7], cb: ['BIP ! Butin repéré', 21, '#8fe6ff', 3.6], cg: ['', 20, '#ffe14d', 2.7], ck: ['Sonde scannée !', 21, '#6ff0a0', 3], cl: ['Libéré !', 21, '#bff3ff', 2.7], gc: ['Griffes !', 22, '#ff9a8a', 2.7], gh: ['Assourdi !', 24, '#ff9a8a', 2.7], gm: ['Du miel !', 23, '#ffc52e', 3.4], gp: ['Choc partagé !', 23, '#8fd0ff', 3], gz: ['Il se rendort…', 25, '#cfe0ff', 3.6], ga: ['DRIIING !', 25, '#8fffc0', 3], gw: ['Bien reposé !', 25, '#ff9a8a', 3.6], cw: ['SONNÉ ! Frappez !', 27, '#ffe14d', 3.6],
  po: ['Votre commande !', 25, '#c6f135', 3.6], pg: ['Colis pris !', 20, '#6ff0a0', 2.7], pw: ['Mauvais colis !', 21, '#ff7a6a', 2.7], pl: ['Commande en retard !', 22, '#ff7a6a', 2.7], px: ['Scanné !', 23, '#6ff0a0', 3], pb: ['Votre badge !', 25, '#ffe14d', 2.9], ps: ['REPÉRÉ !', 27, '#ffe14d', 2.9], pc: ['Pas de badge !', 24, '#ff7a6a', 2.9], pe: ['Avalé !', 26, '#ff7a6a', 3.4], pr: ['Recraché !', 23, '#6ff0a0', 2.9],
  fu: ['Débranché !', 23, '#7fd0ff', 2.6], fo: ['Rebranché !', 23, '#ffb070', 2.6], vb: ['Mot de passe expiré !', 25, '#ffcf3a', 3.4], vg: ['Bon symbole !', 21, '#6ff0a0', 2.4], vw: ['Mot de passe incorrect !', 24, '#ff7a6a', 2.4], vc: ['MOT DE PASSE ACCEPTÉ !', 27, '#6ff0a0', 3.4], va: ['EN PANNE !', 27, '#ffb070', 3.4], vn: ['Plus de courant !', 25, '#9fc4ff', 3.4], vs: ['Derrière toi !', 23, '#9fc4ff', 2.9], vf: ['ÉBLOUI !', 27, '#ffe14d', 3.2], vd: ['DISQUE DÉTRUIT !', 27, '#6ff0a0', 3.4], qe: ['PÉRIMÉ !', 25, '#ff7a6a', 3.6], qs: ['Recollée !', 23, '#6ff0a0', 3], ho: ['Validé !', 21, '#6ff0a0', 2.7], hn: ['Saisie refusée !', 25, '#ff7a6a', 2.7], hu: ['Heures manquantes !', 21, '#ff7a6a', 2.7], ha: ['SEMAINE INCOMPLÈTE !', 27, '#ff7a6a', 2.9] };
const LASTS = { ud: 1.2, ub: 1.4, uo: 1.6, un: 1.2, up: 1.4, uk: 1.2, ur: 0.8, uf: 1.2, us: 1.7, uv: 1.3, ux: 1.7, ug: 1, uh: 0.9, uc: 0.9, yt: 1.8, dw: 1.2, dr: 0.9, dc: 1, dp: 1.4, da: 1.1, dj: 1.1, dl: 1, dB: 1.3, ds: 1.2, dg: 1.5, dv: 2.2, dh: 0.9, dt: 0.16, yp: 1.2, yr: 1.2, yh: 1.4, ye: 1.8, yj: 1.6, yx: 1.8, yq: 1.6, yg: 1.8, ym: 1, yz: 1.6, yu: 1.6, wb: 0.9, wf: 0.9, wc: 1.4, wr: 0.7, wd: 0.8, wk: 1.3, yk: 1.8, yf: 1.3, yo: 1.2, yb: 0.8, yw: 1.8, yc: 1.8, yl: 1.4, yv: 1.4, kx: 0.6, rk: 1.2, rt: 0.9, tx: 1.1, tb: 1.5, tk: 1.3, tm: 1.8, gc: 0.8, gh: 1.4, gm: 1.4, gp: 1.4, gz: 2, ga: 1.2, gw: 2, ts: 2, tg: 1.4, th: 1.1, tr: 2, tp: 0.8, cn: 1.6, cs: 0.9, cb: 1.8, cg: 1.4, ck: 1.2, cl: 1.1, cw: 1.8, ep: 1.2, po: 1.6, pg: 1, pw: 1.1, pl: 1.6, px: 1.2, pb: 1.4, ps: 1.2, pc: 1.6, pe: 1.3, pr: 1.2, fu: 1.3, fo: 1.3, vb: 1.6, vg: 1, vw: 1.6, vc: 1.9, va: 1.8, vn: 1.6, vs: 1, vf: 1.6, vd: 1.9, qe: 1.4, qs: 1.2 }, LOOT = ['Un donut !', 'Des post-it !', 'Batteries pleines !']; // durée d'affichage, et contenu des bonus du portique
const WRECKED = { 1: '', 2: 'BOUM !', 3: 'CRAC !', 4: 'COLLISION !' }, GIFTS = { 7: 'Turbo !', 8: 'Camion réparé !' };
const shout = f => f[0] === 'dr' ? SHOUT.dr.with(0, 'Ça frotte !') : f[0] === 'dc' ? SHOUT.dc.with(0, WRECKED[f[3]] ?? '') : f[0] === 'dv' ? SHOUT.dv.with(0, LANDS[f[3]].name) : f[0] === 'dg' ? SHOUT.dg.with(0, GIFTS[f[3]] ?? `${KITS[f[4]][0]} !`) : f[0] === 'yk' ? SHOUT.yk.with(0, `${PARTS[f[3]]} ${f[3] === PART.engine ? 'en panne' : 'cassé'} !`) : f[0] === 'yf' ? SHOUT.yf.with(0, f[3] === PART.engine ? 'Le camion repart !' : 'Réparé !') : f[0] === 'cg' ? SHOUT.cg.with(0, LOOT[f[3]]) : SHOUT[f[0]];
function effects(dt) {
  fx = fx.filter(q => (q.life -= dt) > 0);
  for (const { f, life } of fx) {
    if (effect2d(g, f, life)) continue;
    g.globalAlpha = Math.min(1, life / 0.2);
    if (f[0] === 'z') for (const [w, c] of [[8, '#ffd23f55'], [2.5, '#fffbe0']]) {
      g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...f[1][0]);
      for (let j = 1; j < f[1].length; j++) { const [x0, y0] = f[1][j - 1], [x1, y1] = f[1][j]; g.lineTo((x0 + x1) / 2 + (Math.random() - 0.5) * 26, (y0 + y1) / 2 + (Math.random() - 0.5) * 26); g.lineTo(x1, y1); }
      g.stroke();
    }
    if (f[0] === 'c') { g.globalAlpha *= 0.45; g.fillStyle = '#c4ecfa'; g.beginPath(); g.moveTo(f[1], f[2]); g.arc(f[1], f[2], f[4], f[3] - f[5], f[3] + f[5]); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; for (let j = 1; j < 5; j++) { g.beginPath(); g.arc(f[1], f[2], f[4] * j / 5, f[3] - f[5], f[3] + f[5]); g.stroke(); } }
    if (f[0] === 'h') { g.font = '800 18px "Segoe UI",system-ui,sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#20262b'; g.fillStyle = '#6ff0a0'; const y = f[2] - 48 - (0.9 - life) * 30; g.strokeText('+' + f[3], f[1], y); g.fillText('+' + f[3], f[1], y); }
    if (f[0] === 't') { g.font = '800 20px "Segoe UI",system-ui,sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#20262b'; g.fillStyle = '#ffcf3a'; const y = f[2] - 34 - (0.3 - life) * 40; g.strokeText('×3', f[1], y); g.fillText('×3', f[1], y); }
    if (f[0] === 'm') { g.font = '700 13px "Segoe UI",system-ui,sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#20262b'; g.fillStyle = '#fff'; const y = f[2] - 34 - (0.3 - life) * 40; g.strokeText('Illisible', f[1], y); g.fillText('Illisible', f[1], y); }
    if (SHOUT[f[0]]) { const [t, size, c, up] = shout(f); g.font = `800 ${size}px "Segoe UI",system-ui,sans-serif`; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#20262b'; g.fillStyle = c; g.strokeText(t, f[1], f[2] - up * 38); g.fillText(t, f[1], f[2] - up * 38); }
    if (f[0] === 'dt') { g.strokeStyle = '#fff6c0'; g.lineWidth = 5; g.beginPath(); g.moveTo(1308, 350); g.lineTo(f[1], f[2]); g.stroke(); }
    if (f[0] === 'dh') { const t = 0.9 - life, way = f[1] < 1010 ? -1 : f[1] > 1390 ? 1 : (f[1] - 1200) / 260; g.save(); g.translate(f[1] + way * t * 420, f[2] + t * 420); g.rotate(t * 11); const k = 1 + Math.sin(Math.min(1, t * 1.2) * Math.PI) * 0.8; g.scale(k, k); disc(g, 0, 0, 16, '#93b86b'); box(g, -10, 10, 20, 18, 5, '#3f78d0'); disc(g, -5, -3, 3, '#ffe95c'); disc(g, 5, -3, 3, '#ffe95c'); g.restore(); }
    if (f[0] === 'kx') blast2d(g, f[1], f[2], f[3] / 100, life / 0.6);
    if (f[0] === 'q') { g.fillStyle = '#b9ffd5'; g.fillRect(f[1] - f[3], f[2] - f[3], f[3] * 2, f[3] * 2); }
  }
  g.globalAlpha = 1;
}

// Flèche au bord de l'écran vers un point hors champ.
function pointer(x, y, color, eye, ox, oy, vw, vh) {
  if (x > -ox && x < vw - ox && y > -oy && y < vh - oy) return;
  g.save(); g.translate(clamp(x, 34 - ox, vw - ox - 34), clamp(y, 130 - oy, vh - oy - 34)); g.rotate(Math.atan2(y - eye.y, x - eye.x));
  g.fillStyle = color; g.strokeStyle = '#20262b'; g.lineWidth = 3; g.beginPath(); g.moveTo(22, 0); g.lineTo(-14, -17); g.lineTo(-6, 0); g.lineTo(-14, 17); g.closePath(); g.fill(); g.stroke(); g.restore();
}
// Pastilles de l'inventaire : des étoiles blanches scintillent autour, et une flèche montre la plus proche si elle est hors de l'écran.
function twinkle(gems, to, q, now, arrow) {
  const list = gems.filter(e => e[4]); if (!list.length) return;
  g.save(); g.fillStyle = '#fff'; g.strokeStyle = '#0a3fd6'; g.lineJoin = 'round';
  for (const [id, x, y] of list) { const [u, v] = to(x, y, 0.85); for (let j = 0; j < 4; j++) {
    const t = now / 620 + j / 4 + id * 0.37, k = Math.sin((t % 1) * Math.PI), a = (Math.floor(t) * 2.4 + j * 1.7 + id) % 6.283, d = (j ? 20 : 4) * q, r = (j ? 11 : 16) * k * q, X = u + Math.cos(a) * d, Y = v + Math.sin(a) * d;
    if (r < 1.5) continue; g.lineWidth = 2.5 * q; g.beginPath(); for (let i = 0; i < 8; i++) { const m = i % 2 ? r * 0.24 : r, n = i * Math.PI / 4; g.lineTo(X + Math.cos(n) * m, Y + Math.sin(n) * m); } g.closePath(); g.stroke(); g.fill();
  } }
  g.restore();
  if (mine?.alive) { let near = null, best = Infinity; for (const e of list) { const d = Math.hypot(e[1] - mine.x, e[2] - mine.y); if (d < best) { best = d; near = e; } } arrow(near[1], near[2], '#2f8bff'); }
}
// Avancée du feu entre deux messages de l'hôte.
// La route entre deux messages : chemin parcouru (il repart de zéro après un million) et horloge du danger.
const dash = (rd, W, H, now, q, to, b) => cockpit(g, { rd, me, mine: mine?.alive && mine, name: id => roster.get(id)?.name ?? 'Un collègue', W, H, now, q, to, solo: mode === 'solo', boss: b.boss });
const roadNow = (a, b, k) => !a || !b ? b : [a[0] + ((b[0] - a[0] + 15e5) % 1e6 - 5e5) * k, b[1], b[2], b[3], b[4] && a[4] && a[4][0] === b[4][0] ? [b[4][0], a[4][1] + (b[4][1] - a[4][1]) * k, ...b[4].slice(2)] : b[4], b[5], driveNow(a[6], b[6], k), b[7].map(o => { const p = a[7].find(q => q[0] === o[0]); return p ? o.with(3, p[3] + (o[3] - p[3]) * k) : o; }), b[8] && a[8] ? b[8].with(0, a[8][0] + (b[8][0] - a[8][0]) * k) : b[8]];
const driveNow = (a, b, k) => b.map((v, i) => i === 1 || i === 2 || i === 3 || i === 5 ? a[i] + (v - a[i]) * k : v);
const beltNow = (a, b, k) => a && b ? [a[0] + (b[0] - a[0]) * k, b[1]] : b;
const rideNow = (a, b, k) => a && b && a[4] === b[4] ? b.with(2, a[2] + (b[2] - a[2]) * k) : b;
const fireNow = (a, b, k) => (a?.[0] === b[0] ? a[7] + (b[7] - a[7]) * k : b[7]);
// Le feu de l'exercice incendie, vu de dessus.
function fire2d([, , x, y, r], k, now, left, top, vw, vh, dark = false) {
  const s = safeArea(x, y, r, k), step = 46;
  g.save(); g.beginPath(); g.rect(0, 0, WORLD.w, WORLD.h); g.roundRect(s.l, s.t, s.r - s.l, s.b - s.t, s.c); g.fillStyle = dark ? '#4a1a86b8' : '#c93a0fb8'; g.fill('evenodd');
  g.strokeStyle = dark ? '#d9a8ff' : '#ffd24a'; g.lineWidth = 6; g.beginPath(); g.roundRect(s.l, s.t, s.r - s.l, s.b - s.t, s.c); g.stroke();
  for (let i = Math.max(0, Math.floor(left / step)); i < Math.min(WORLD.w, left + vw) / step; i++) for (let j = Math.max(0, Math.floor(top / step)); j < Math.min(WORLD.h, top + vh + 40) / step; j++) {
    const q = Math.abs(Math.sin(i * 12.9 + j * 78.2) * 437.5) % 1, u = (i + 0.2 + q * 0.6) * step, v = (j + 0.2 + (q * 7 % 1) * 0.6) * step; if (!inFire(s, u, v)) continue;
    const w = 9 + q * 6, h = w * (2.3 + Math.sin(now / 110 + q * 40) * 0.5), lean = Math.sin(now / 170 + q * 20) * 5;
    for (const [m, c] of (dark ? [[1, '#8b3bff'], [0.55, '#e2b8ff']] : [[1, '#ff6a1a'], [0.55, '#ffd95a']])) { g.fillStyle = c; g.beginPath(); g.moveTo(u + lean, v - h * m); g.quadraticCurveTo(u + w * m * 1.3, v - h * 0.2 * m, u, v + 3); g.quadraticCurveTo(u - w * m * 1.3, v - h * 0.2 * m, u + lean, v - h * m); g.fill(); }
  }
  g.restore();
}
// Marquage au sol du point de rassemblement et de la livraison.
function eventGround([kind, , x, y, r, n, total], now) {
  if (kind === EVENT.drill) {
    disc(g, x, y, r, '#2fbf7147'); g.save(); g.strokeStyle = '#d9ffe8'; g.lineWidth = 5; g.setLineDash([22, 14]); g.lineDashOffset = -now / 40; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.restore();
    box(g, x - 33, y - 33, 66, 66, 6, '#12814a'); g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(x - 28, y - 28, 56, 56);
    for (const [u, v] of [[-9, 3], [9, 3], [0, 6]]) { disc(g, x + u, y + v - 10, 4.5, '#fff'); box(g, x + u - 5, y + v - 4, 10, 13, 4, '#fff'); }
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x + u * 14, y + v * 14); g.lineTo(x + u * 23, y + v * 16); g.lineTo(x + u * 16, y + v * 23); g.fill(); }
  } else if (kind === EVENT.delivery) {
    disc(g, x, y, 62, n >= total ? '#6ff0a033' : '#ffb34733'); g.strokeStyle = n >= total ? '#6ff0a0' : '#ffb347'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 62 + Math.sin(now / 200) * 3, 0, 7); g.stroke();
  }
}
function crate([, , x, y, , n, total], now) {
  const open = n >= total, hop = open ? Math.abs(Math.sin(now / 180)) * 7 : 0;
  g.fillStyle = '#0004'; g.beginPath(); g.ellipse(x, y + 22, 34, 11, 0, 0, 7); g.fill();
  g.save(); g.translate(x, y - hop); box(g, -29, -26, 58, 48, 4, '#a9753c'); box(g, -29, -26, 58, 17, 4, '#c99a5e'); box(g, -5, -26, 10, 48, 0, '#e8cf9c'); box(g, 9, 0, 16, 13, 1, '#fff'); for (const u of [11, 14, 16, 20, 22]) box(g, u, 2, 1.4, 8, 0, '#1c2226');
  g.font = '800 11px "Segoe UI",system-ui,sans-serif'; g.textAlign = 'center'; box(g, -28, 4, 22, 12, 2, '#c8402f'); g.fillStyle = '#fff'; g.font = '800 9px "Segoe UI",system-ui,sans-serif'; g.fillText('24H', -17, 13); g.restore();
}
function noSignal(x, y) {
  g.strokeStyle = '#fff'; g.lineWidth = 3; for (const q of [6, 12]) { g.beginPath(); g.arc(x, y, q, -2.3, -0.84); g.stroke(); }
  disc(g, x, y, 2.5, '#fff'); g.strokeStyle = '#ff5a4a'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x - 11, y + 2); g.lineTo(x + 11, y - 13); g.stroke();
}
// Coupure de courant : un voile noir, percé autour des joueurs et de ce qui brille.
let veil;
// at : point du jeu vers pixels de l'image ; z : pixels par point ; squash : écrasement des cercles en perspective.
function darkness(b, k, a, left, now, at, z, squash = 1) {
  const q = 4, w = Math.ceil(cv.width / q), h = Math.ceil(cv.height / q), fade = left > 15 ? (Math.floor(now / 90) % 3 ? 0.95 : 0.45) : left <= 1 ? (Math.floor(now / 90) % 2 ? 0.5 : 0.95) : 0.95;
  veil ??= document.createElement('canvas'); if (veil.width !== w || veil.height !== h) { veil.width = w; veil.height = h; }
  const c = veil.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h); c.fillStyle = '#070a1a'; c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'destination-out';
  const hole = (px, py, r, force = 1) => { const [u, v] = at(px, py), x = 0, y = 0; c.setTransform(z / q, 0, 0, z / q * squash, u / q, v / q); const s = c.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, `rgba(0,0,0,${force})`); s.addColorStop(0.55, `rgba(0,0,0,${force * 0.85})`); s.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = s; c.fillRect(x - r, y - r, r * 2, r * 2); };
  for (const p of b.p) if (p[10] !== -1) { let [x, y] = lerpMap(a.P, [0, p], k, p[0]); if (p[0] === me && mine?.alive) ({ x, y } = mine); hole(x, y, p[0] === me ? SIGHT : p[4] ? SIGHT * 0.8 : 90); }
  for (const e of b.b) hole(e[1], e[2], 60, 0.7);
  for (const l of b.l) hole(l[1], l[2], 80, 0.8);
  for (const { f, life } of fx) if (f[0] === 'z') for (const [x, y] of f[1]) hole(x, y, 110, Math.min(1, life * 4));
  for (const r of rings) hole(r.x, r.y, r.r * 1.6, r.life * 2.5);
  for (const e of b.w) hole(e[1], e[2], e[3] * 1.25);
  for (const e of [...b.o, ...b.k]) hole(e[1], e[2], 55, 0.8);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = fade; g.imageSmoothingEnabled = true; g.drawImage(veil, 0, 0, cv.width, cv.height); g.restore();
  if (!flat) return;
  // Les yeux des zombies luisent dans le noir.
  for (const e of b.z) { if (e[3] === DUCK || e[5] === 4) continue; const [x, y] = lerpMap(a.Z, [0, e], k, e[0]), r = ZOMBIES[e[3]].r, f = nearestPlayer(b.p, x, y) > x ? 1 : -1; for (const u of [0.12, 0.42]) disc(g, x + f * u * r, y - r * 0.7, Math.max(1.8, r * 0.12), '#ffe95c'); }
}

const calm = matchMedia('(prefers-reduced-motion:reduce)');
let prevT = performance.now();
refreshImage();
// Écran d'accueil : le joueur en grand sur son badge, et une petite horde qui le poursuit au-dessus.
let homeT = 0; // l'accueil en 3D se contente de 30 images par seconde
function home(now) {
  const main = g, size = el => {
    const r = Math.min(devicePixelRatio || 1, 2), w = el.clientWidth, h = el.clientHeight;
    if (el.width !== Math.round(w * r) || el.height !== Math.round(h * r)) { el.width = Math.round(w * r); el.height = Math.round(h * r); }
    g = el.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); g.lineJoin = 'round';
    return [w, h];
  };
  if (!flat) { $('gl').hidden = true; if (now - homeT > 30) { homeT = now; home3d(calm.matches ? 0 : now, size); } return; }
  const t = calm.matches ? 0 : now, [w, h] = size($('me')), m = Math.min(w, h);
  employee2d(w / 2 + m * 0.04, h * 0.6, m * 0.31, '#4f86c6', job, 0, true);
  const [sw, sh] = size($('scene')), r = sh * 0.24, ground = sh - r * 1.05, gap = r * 3.1;
  if (sh) {
    const horde = [[TEMP, 0.86], [TEMP, 0.86], [BARCODE, 1], [TERMINAL, 1.02], [PALLET, 1.45], [DEADZONE, 1.05], [FIVES, 1], [FIVES, 1]], n = Math.min(horde.length, Math.max(2, Math.floor((sw - r * 6) / gap)));
    for (let i = n; i--;) { const [type, k] = horde[i]; staff2d(sw - r * 6 - i * gap + Math.sin(t / 700 + i * 2) * r * 0.25, ground - (k - 1) * r, r * k, [i * 3, 0, 0, type, 0, 0, i % 5], t, true); }
    employee2d(sw - r * 1.7, ground, r, '#4f86c6', job, t / 75, true);
  }
  g = main;
}
const HORDE = [[TEMP, 0.95], [TEMP, 0.95], [BARCODE, 1], [TERMINAL, 1], [PALLET, 1.15], [DEADZONE, 0.95], [FIVES, 1], [DUCK, 1.1]];
function home3d(t, size) {
  const main = g; size($('me')); world.shoot($('me'), [world.hero(job, '#4f86c6', { yaw: 0.35 + Math.sin(t / 1400) * 0.3 })], { h: 1.05, d: 6.4 });
  const [w, h] = size($('scene'));
  if (h) {
    const wide = 2.75 * w / h, n = clamp(Math.floor((wide - 3.4) / 1.75), 2, HORDE.length);
    world.shoot($('scene'), [
      ...HORDE.slice(0, n).map(([type, s], i) => world.foe(type, { x: wide / 2 - 4.1 - i * 1.75 + Math.sin(t / 700 + i * 2) * 0.14, z: i % 2 * -0.5, yaw: 0.95, s, walk: t / 150 + i * 2, tilt: Math.sin(t / 300 + i) * 0.05 })),
      world.hero(job, '#4f86c6', { x: wide / 2 - 1.3, yaw: 1.05, walk: t / 85 }),
    ], { h: 1.12, d: 7.8 });
  }
  g = main;
}
// La tour : on rejoue sur place les mêmes règles que l'hôte, puis on se rapproche doucement de ce qu'il dit.
function feet(tw) {
  const q = tw[8].find(e => e[0] === me); if (!q) return; const was = mine.host ?? {};
  mine.host = { vy: q[1], climb: !!(q[2] & 1), on: !!(q[2] & 2), lift: !!(q[2] & 4), extra: q[3] }; if (was.stage !== tw[0]) mine.legs = null; mine.host.stage = tw[0];
  if (!mine.legs) mine.legs = { ...newLegs(), ...mine.host };
}
function stride(real) {
  const last = snaps.at(-1), { tw } = last; if (!tw || !mine.legs) return;
  const S = solidsOf(tw[0], tw[1]), l = tw[4], lift = l[2] === 0 ? { y: l[0] } : null, twice = isUltimate({ up: last.P.get(me)?.[9] ?? [] }, 'shoes'), h = mine.host, q = mine.legs, loose = last.P.get(me)?.[13];
  if (h.lift || tw[6] > 0 || loose) { const k = 1 - Math.exp(-real * 16); mine.x += (mine.sx - mine.x) * k; mine.y += (mine.sy - mine.y) * k; mine.legs = { ...newLegs(), ...h, held: q.held }; mine.odd = 0; return; }
  for (let left = real; left > 0; left -= 1 / 60) stroll(mine, { x: dir.x, y: dir.y, j: dir.j }, mine.speed, Math.min(left, 1 / 60), S, lift, twice);
  const since = clamp((performance.now() - lag - mine.seen) / 1000, 0, 0.15), tx = clamp(mine.sx + dir.x * mine.speed * since, 0, WORLD.w), dy = mine.sy - mine.y, same = h.on === q.on && h.climb === q.climb;
  mine.x += (tx - mine.x) * (1 - Math.exp(-real * (dir.x ? 2 : 8)));
  mine.odd = same && Math.abs(dy) < (q.on ? 5 : 70) ? 0 : (mine.odd ?? 0) + real; // désaccord qui dure : l'hôte a raison
  if (mine.odd > 0.28) { mine.y = mine.sy; mine.legs = { ...q, ...h, buf: 0 }; mine.odd = 0; } else if (q.climb && h.climb) mine.y += dy * (1 - Math.exp(-real * (dir.y ? 1.5 : 8)));
}
// La tour entre deux images de l'hôte.
function towerNow(a, b, k) {
  if (!b?.tw) return null; const t = [...b.tw], old = a?.tw; if (!old || old[0] !== t[0]) return t;
  t[4] = [old[4][0] + (t[4][0] - old[4][0]) * k, ...t[4].slice(1)]; t[6] = old[6] && t[6] ? old[6] + (t[6] - old[6]) * k : t[6]; if (t[9] && old[9] && old[9][4]) t[9] = [...t[9].slice(0, 4), old[9][4] + (t[9][4] - old[9][4]) * k]; return t;
}
let told2 = 0; // dernière annonce de la tour
function towerTalk(tw) {
  if (tw[7] === told2) return; told2 = tw[7]; const solo = mode === 'solo';
  const line = { [SAY.stage]: `Étage ${tw[0] + 1} sur ${STAGES.length} : ${STAGES[tw[0]].name.toLowerCase()} !`, [SAY.broken]: `L'ascenseur est en panne ! ${solo ? 'Reste' : 'Restez'} à côté pour le réparer.`, [SAY.fixed]: "L'ascenseur remarche : on s'y soigne à l'abri.", [SAY.fell]: "L'ascenseur s'est décroché ! Il redémarre bientôt.", [SAY.exit]: `Étage nettoyé ! Vite, ${solo ? 'va' : 'tous'} à l'ascenseur !` }[tw[7]];
  if (line) announce(line);
}
function frame(now) {
  requestAnimationFrame(frame);
  if (!joined) home(now);
  countRate(now);
  if (joined && phase === 'play' && !picking && !paused && $('tale').hidden) watchPace(now - prevT); else { pace = late = 0; paceTime = -1000; }
  const real = Math.min(0.25, (now - prevT) / 1000), dt = Math.min(0.05, real); prevT = now;
  const dpr = Math.min(devicePixelRatio || 1, flat ? 2 : 1.5), W = innerWidth, H = innerHeight;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }

  const fps = joined && phase === 'play' && MAPS[map].fps; $('lock').hidden = true;
  if (joined && phase === 'play' && !fps) steer(); // l'hôte reçoit régulièrement la direction, même si un message s'est perdu
  if (fps) { steer(); dir = aim.tick(now, real, walk, centre); $('lock').hidden = flat || aim.locked() || $('panel').hidden === false || !$('tale').hidden || picking || paused || !$('pause').hidden; } else if (aim.locked()) aim.release();
  // Son propre personnage bouge tout de suite, puis se recale sur l'hôte.
  if (mine?.alive && phase !== 'over' && !picking && !paused && $('tale').hidden) {
    if (tower) stride(real); else if (driving()) { mine.x = mine.sx; mine.y = mine.sy; } else {
    const last = snaps.at(-1), free = isUltimate({ up: snaps.at(-1)?.P.get(me)?.[9] ?? [] }, 'shoes'), lorry = last?.gag?.[0] === GAG.lorry && last.gag[4] ? [lorryBox(last.gag[1], last.gag[2])] : []; // baskets au maximum : on traverse le mobilier
    const solid = [...free ? through(solids(map, last?.fr)) : solids(map, last?.fr), ...lorry], [off, belt] = last?.bt ?? [0, 0], since = clamp((now - lag - mine.seen) / 1000, 0, 0.15), boxes = belt ? crates(off + belt * since) : []; solid.disc = MAPS[map].obstacles.disc; solid.hull = MAPS[map].obstacles.hull; if (last?.rd?.[5]) { const deck = withDeck(MAPS[map].obstacles, last.rd[5]); solid.push(...deck.slice(MAPS[map].obstacles.length)); solid.hull = deck.hull; } // la remorque du dernier boss
    const bend = last?.rd?.[4], shove = bend?.[0] === DANGER.bend ? pushAt(bend[2], bend[1] / 100 + since) : 0; // virage : tout le monde est poussé
    const loose = snaps.at(-1)?.P.get(me)?.[13], go = loose ? { x: 0, y: 0 } : dir; // emporté ou en glissade : on suit l'hôte de près
    let ground = solid; if (fps) { for (let left = real; left > 1e-6; left -= 0.034) hopTick(Math.min(left, 0.034), !!loose, solid); if (mine.hop?.h > 0) { ground = footing(solid, mine.hop.h); ground.disc = solid.disc; ground.hull = solid.hull; } }
    for (let left = real; left > 0; left -= 0.05) { const t = Math.min(left, 0.05); if (last?.cd) { // sol verglacé : même inertie que chez l'hôte
      const hold = 1 - Math.exp(-grip(mine, last.cd[4][0] !== 2) * t); if (loose > 3) mine.vx = mine.vy = 0;
      mine.vx += (dir.x * mine.speed - mine.vx) * hold; mine.vy += (dir.y * mine.speed - mine.vy) * hold; if (!(loose > 3)) moveCircle(mine, mine.vx * t, mine.vy * t, PLAYER.r, solid);
    } else moveCircle(mine, (go.x * mine.speed + shove) * t, go.y * mine.speed * t, PLAYER.r, ground); if (belt && !(loose === 1 || loose === 2)) carry(mine, PLAYER.r, belt, boxes, t, solid); }
    if (!free && last?.ft) bump(mine, PLAYER.r, last.z.filter(e => e[3] === BONE).map(e => ({ x: e[1], y: e[2] })), (o, dx, dy, r) => moveCircle(o, dx, dy, r, ground));
    // La position de l'hôte est prolongée jusqu'à maintenant : sans cela, elle avance par bonds et la caméra tremble.
    const pull = 1 - Math.exp(-real * (loose ? 14 : dir.x || dir.y ? 2 : last?.cd ? 4 : 8)), age = since, to = { x: mine.sx, y: mine.sy };
    if (last?.cd) moveCircle(to, loose > 3 ? 0 : mine.vx * age, loose > 3 ? 0 : mine.vy * age, PLAYER.r, solid); else moveCircle(to, (go.x * mine.speed + shove) * age, go.y * mine.speed * age, PLAYER.r, ground);
    if (belt && !(loose === 1 || loose === 2)) carry(to, PLAYER.r, belt, boxes, age, solid);
    mine.x += (to.x - mine.x) * pull; mine.y += (to.y - mine.y) * pull;
  } }
  if (fps && shooterTick(now, real, !picking && !paused)) hear('beat');
  const at = now - lag - delay();
  let i = snaps.length - 1;
  while (i > 0 && snaps[i - 1].at > at) i--;
  const b = snaps[i], a = snaps[i - 1] ?? b, k = b && b !== a ? clamp((at - a.at) / (b.at - a.at), 0, 1) : 1;

  const last = snaps.at(-1), told = joined && (phase === 'play' ? last?.intro : last?.outro), story = phase === 'play' ? TALES[map] : FINALES[map]; if (told && story) return frameTale(story, clamp((now - lag) / 1000 - told[0] * TICK, 0, story.time), W, H, dpr);

  // Un joueur à terre suit un collègue encore debout.
  let eye = mine ?? { x: WORLD.w / 2, y: WORLD.h / 2 };
  const gone = b?.P.get(me)?.[10] === -1; let seen = me; // seen : par les yeux de qui on regarde
  if (mine && !mine.alive && b && (!fps || flat || gone)) { const q = b.p.find(p => p[4]); if (q) { const [x, y] = lerpMap(a.P, [0, q], k, q[0]); eye = { x, y }; seen = q[0]; } }
  // Secousse douce après un gros coup : un petit balancement qui s'éteint, pas un tremblement.
  shake = Math.max(0, shake - dt * 3); const sway = [Math.sin(now / 28) * shake * shake * 4, Math.cos(now / 35) * shake * shake * 3];
  if (!flat) return frame3d({ sway, W, H, dpr, eye, b, a, k, now, dt, fps, seen });
  const tw = tower ? towerNow(a, b, k) ?? [0, [], [], [[], []], [1400, 100, 0, 0, 0, 0], 0, 0, 0, [], 0] : null;
  const helm = driving() && mine?.alive ? { x: 1200, y: 130, h: 2060 } : null; // au volant, on voit loin devant
  const zoom = helm ? H / helm.h : tw ? Math.min(W / VIEW.w, H / VIEW.h) : Math.max(0.6, Math.min(1.5, Math.max(W / 1350, H / 800)));
  const vw = W / zoom, vh = H / zoom;
  const cam = (v, half, size) => size < half * 2 ? size / 2 : clamp(v, half - 30, size - half + 30);
  const ox = vw / 2 - (helm ? helm.x : tw ? VIEW.x : cam(eye.x, vw / 2, WORLD.w)) + sway[0], oy = vh / 2 - (helm ? helm.y : tw ? VIEW.y : cam(eye.y, vh / 2, WORLD.h)) + sway[1];
  // De côté, les personnages ont les pieds sur le plancher et sont un peu plus grands.
  const stack = []; // pseudos déjà écrits, pour les empiler
  const tall = (x, y, r, draw) => { if (!tw) return draw(); const k = r > 30 ? 1.1 : 1.5; g.save(); g.translate(x, y + FOOT); g.scale(k, k); g.translate(-x, -(y + r)); draw(); g.restore(); };
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#20262b'; g.fillRect(0, 0, cv.width, cv.height);
  const z = zoom * dpr;
  centre = { x: (eye.x + ox) * zoom, y: (eye.y + oy) * zoom };
  g.setTransform(z, 0, 0, z, ox * z, oy * z);
  g.lineJoin = 'round';
  const rd = b && roadNow(a?.rd, b.rd, k); if (rd) road2d(g, rd, bendOf(rd[4]) / 0.0085, now); else g.drawImage(tw ? stageFloor(tw[0]) : floors[map], 0, 0); if (tw) tour2d(g, tw, now);
  if (!b) return;

  const list0 = [];
  const devices = b.d.map(d => { const [x, y] = lerpMap(a.D, [0, d], k, d[0]); return [d[0], x, y, ...d.slice(3)]; });
  const ev = b.ev, offline = ev?.[0] === EVENT.wifi;
  const blaze = ev?.[0] === EVENT.drill && fireNow(a.ev, ev, k);
  if (blaze) fire2d(ev, blaze, now, -ox, -oy, vw, vh);
  if (b.sv) cables2d(b.sv[2], now);
  if (b.ft?.[3]) { const [x, y, r, close] = areaNow(a.ft, b.ft, k); fire2d([0, 0, x, y, r], close, now, -ox, -oy, vw, vh, true); }
  if (b.ft?.[4]?.[2]) { const [, , , x, y] = b.ft[4]; box(g, x + 12, y - 14, 16, 20, 7, '#fff'); box(g, x + 15, y - 10, 9, 12, 4, '#7d8894'); box(g, x - 17, y - 20, 34, 36, 5, '#fff'); box(g, x - 17, y - 4, 34, 8, 0, '#e8872a'); box(g, x - 14, y - 20, 28, 6, 2, '#5a3420'); }
  if (b.ft?.[2]) meeting2d(b.ft[2], now);
  if (b.ft?.[5]) desks2d(b.ft[5], now);
  if (b.ft?.[7]) { const list = thingsNow(a, b, k); if (map === ARENA) arena2d(g, list, now); else if (map === CAVE) { cavern2d(g, list, now); duels2d(g, list, now); } else duels2d(g, list, now); }
  if (ev) eventGround(ev, now);
  const wind = b.ft?.[6]?.[1], area = { x: -ox, y: -oy, w: vw, h: vh }; melted = b.ft?.[6]?.[0] ?? 0;
  if (b.cd) { coldGround2d(g, b.cd, now, wind); list0.push(...coldThings2d(g, b.cd, now, (x, y, type) => common2d(x, y, 20, type, 0, type !== 1))); }
  for (const f of b.fr ?? []) fallen2d(f, b.gag);
  if (b.bt) belts2d(beltNow(a.bt, b.bt, k));
  const ride = rideNow(a.v, b.v, k); if (ride) ride2d(ride, now);
  if (b.gag) b.gag[0] > GAG.coffee ? depotGag2d(b.gag, now, false) : gag2d(b.gag, now);
  for (const d of devices) floorDevice(d, now, !!tw);
  for (const q of b.w) { // zones dangereuses annoncées
    const f = clamp(1 - q[4] / 1.6, 0, 1); if (q[5]) list0.push([WORLD.h * 2, () => burning2d(g, q, now)]);
zone2d(g, q[1], q[2], q[3], f, now);
    if (map === CAVE) list0.push([WORLD.h * 2, () => falling2d(g, q)]);
  }
  for (const e of b.z) if (e[3] === DEADZONE) { // sans réseau : les armes ralentissent dans ce cercle
    const [x, y] = lerpMap(a.Z, [0, e], k, e[0]), r = ZOMBIES[DEADZONE].jam;
    disc(g, x, y, r, '#3a424838'); g.save(); g.strokeStyle = '#c3cbd08c'; g.lineWidth = 2.5; g.setLineDash([4, 10]); g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.restore();
  }
  for (const [id, x, y] of b.k) { // colis piégés de la palette : cerclés de rouge, à la différence de ceux des joueurs
    g.strokeStyle = '#ff3b30'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 23 + Math.sin(now / 150 + id) * 3, 0, 7); g.stroke(); carton(x, y, 28, 24);
    g.strokeStyle = '#d42a2a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 7, y - 6); g.lineTo(x + 7, y + 6); g.moveTo(x + 7, y - 6); g.lineTo(x - 7, y + 6); g.stroke();
  }
  for (const e of b.g) { // post-it d'expérience
    const [x, y] = lerpMap(a.G, [0, e], k, e[0]), w = e[4] ? 26 : e[3] >= 6 ? 17 : 11;
    if (e[4]) { const beat = Math.sin(now / 190 + e[0]) * 3; disc(g, x, y, 30, '#0a3fd6'); g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 30 + beat, 0, 7); g.stroke(); }
    g.save(); g.translate(x, y); g.rotate((e[0] % 7 - 3) * 0.09); box(g, -w / 2 + 1, -w / 2 + 2, w, w, 1, '#0004'); box(g, -w / 2, -w / 2, w, w, 1, e[4] ? '#1f7bff' : e[3] >= 6 ? '#ff7eb0' : '#ffe14d'); box(g, -w / 2 + 2, -1, w - 5, 1.5, 0, '#0005'); g.restore();
  }
  for (const d of devices) if (stands(d[3])) list0.push([d[2], () => prop2d(g, d, now)]); else if (d[3] === DEVICE.printer || d[3] === DEVICE.jack) list0.push([d[2], () => tall(d[1], d[2], 20, () => standDevice(d))]);
  for (const [id, x, y0, left] of b.o) { // donuts de soin ; ils clignotent les 10 dernières secondes
    if (left <= 10 && now % 500 < 180) continue;
    const y = y0 + Math.sin(now / 250 + id) * 3;
    disc(g, x, y0, 23, '#ffb3d033'); g.fillStyle = '#0003'; g.beginPath(); g.ellipse(x, y0 + 13, 12, 5, 0, 0, 7); g.fill();
    g.lineWidth = 10; g.strokeStyle = '#c98a45'; g.beginPath(); g.arc(x, y + 1, 9, 0, 7); g.stroke();
    g.lineWidth = 8; g.strokeStyle = '#ff7eb0'; g.beginPath(); g.arc(x, y - 1, 9, 0, 7); g.stroke();
    for (let j = 0; j < 8; j++) { const t = j * 0.785 + 0.3; g.save(); g.translate(x + Math.cos(t) * 9, y - 1 + Math.sin(t) * 9); g.rotate(j * 1.9); box(g, -2.2, -0.9, 4.4, 1.8, 0.9, ['#fff', '#ffe14d', '#7fd0ee', '#6b3d22'][j % 4]); g.restore(); }
  }
  const orbit = picking || paused || b === a || b.orbit < a.orbit ? b.orbit : a.orbit + (b.orbit - a.orbit) * k;
  const list = list0;
  if (ev?.[0] === EVENT.delivery) list.push([ev[3] + 20, () => crate(ev, now)]);
  for (const e of b.z) {
    const [x, y] = lerpMap(a.Z, [0, e], k, e[0]);
    if (x < -ox - 90 || x > vw - ox + 90 || y < -oy - 90 || y > vh - oy + 90) continue;
    const target = nearestPlayer(b.p, x, y);
    if (e[3] === BARRIER) { list.push([y, () => barrier2d(g, x, y, e[4], now)]); continue; }
    list.push([y, () => tall(x, y, ZOMBIES[e[3]].r, () => {
      const r = ZOMBIES[e[3]].r; if (tw && e[3] === FIRST_BOSS + b.boss?.[0] && (x < 400 || x > 2000)) nacelle2d(g, x, y + r - FOOT, now);
      if (e[3] >= BONE) { fighter2d(e, x, y, now, target > x, b.z); if (e[3] === GUARD && (e[5] === 2 || e[5] === 3)) wrap(x, y, r, e[5] === 2); return; }
      if (e[3] === DUCK) return duck(x, y, r, target > x, true, now / 70 + e[0]);
      if (e[3] === GIANT) return giant2d(x, y, r, target > x, now, e);
      if (e[3] > DUCK) staff2d(x, y, r, e, now, target > x); else
      common2d(x, y, r, e[3], now / 130 + e[0], target > x);
      if (e[5] === 30) pirate2d(g, x, y, r, now);
      if (e[5] === 11) iceBlock2d(g, x, y, r, 0);
      if (e[5] === 18) disc(g, x, y - r * 0.4, r * 1.25, '#6f9bff66'); // figé dans le temps
      if (e[5] === 2 || e[5] === 3) wrap(x, y, r, e[5] === 2);
      if (e[5] === 33) for (let j = 0; j < 3; j++) { const f = (now / 420 + j / 3 + e[0] * 0.3) % 1; disc(g, x + Math.sin(j * 2.4 + e[0]) * r * 0.6, y - f * r * 1.5, 7 * (1 - f), j % 2 ? '#ffc04a' : '#ff7a2a'); }
      if (e[5] === 34) for (let j = 0; j < 3; j++) { const t = now / 240 + j * 2.09; disc(g, x + Math.cos(t) * r * 0.75, y - r * 1.45 + Math.sin(t) * 5, 3.5, '#ffd21f'); }
      if (e[4] < 100 && e[5] !== 31) { box(g, x - r, y - r * 1.8, r * 2, 4, 1, '#0008'); box(g, x - r, y - r * 1.8, r * 2 * e[4] / 100, 4, 1, '#ff6b57'); }
    })]);
  }
  for (const p of b.p) if (p[4] && b.p.length > 1 && JOBS[roster.get(p[0])?.job]?.aura) { // portée du bonus du manager
    let [x, y] = lerpMap(a.P, [0, p], k, p[0]); if (p[0] === me && mine?.alive) ({ x, y } = mine);
    g.save(); g.strokeStyle = '#ffd54f8c'; g.lineWidth = 2.5; g.setLineDash([12, 12]); g.beginPath(); g.arc(x, y, AURA, 0, 7); g.stroke(); g.restore();
  }
  for (const p of b.p) {
    let [x, y] = lerpMap(a.P, [0, p], k, p[0]);
    if (p[0] === me && mine?.alive) ({ x, y } = mine);
    const old = a.P.get(p[0]), moving = p[0] === me ? dir.x || dir.y : old && (old[1] !== p[1] || old[2] !== p[2]);
    const r = roster.get(p[0]);
    list.push([y, () => tall(x, y, PLAYER.r, () => {
      if (p[10] === -1) tomb(x, y, r?.color ?? '#999');
      else if (!p[4]) {
        g.save(); g.globalAlpha = 0.7; g.translate(x, y); g.rotate(1.5); employee2d(0, 0, PLAYER.r, r?.color ?? '#999', r?.job ?? 0, 0, true); g.restore();
        g.lineWidth = 5; g.strokeStyle = '#0007'; g.beginPath(); g.arc(x, y, 26, 0, 7); g.stroke();
        g.strokeStyle = p[8] ? '#5fd08a' : '#ff6b57'; g.beginPath(); g.arc(x, y, 26, -1.57, -1.57 + (p[8] ? p[8] / 100 : p[10] / 60) * 6.283); g.stroke();
        g.font = '800 17px "Segoe UI",system-ui,sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#20262b'; g.fillStyle = p[10] <= 15 ? '#ff8f80' : '#fff';
        g.strokeText(p[10] + ' s', x, y + 47); g.fillText(p[10] + ' s', x, y + 47);
      }
      else {
        if (p[10] === -2) { g.strokeStyle = '#ffe14d'; g.lineWidth = 3; g.beginPath(); g.arc(x, y - 2, 30, 0, 7); g.stroke(); disc(g, x, y - 2, 30, '#ffe14d33'); }
        g.strokeStyle = r?.color ?? '#fff'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y + 15, 20, 9, 0, 0, 7); g.stroke();
        if (b.sv) { const h = p[0] === me ? mine?.hop?.see ?? 0 : feetOf(a, b, k, p[0])[0]; if (h > 0.02) { disc(g, x, y + 15, 13, '#0004'); y -= h * 26; } }
        employee2d(x, y, PLAYER.r, r?.color ?? '#999', r?.job ?? 0, moving ? now / 75 : 0, Math.cos(p[5]) >= 0);
        if (p[17] >= 0) iceBlock2d(g, x, y, PLAYER.r, p[17]);
        if (p[13] === 3) wrap(x, y, PLAYER.r, true);
        if (p[13] === HELD.cuffed) { g.setLineDash([9, 7]); g.strokeStyle = '#ffd21f'; g.lineWidth = 7; for (const v of [-8, 8]) { g.lineDashOffset = v * now / 300; g.beginPath(); g.ellipse(x, y + v, 21, 8, 0, 0, 7); g.stroke(); } g.setLineDash([]); }
        if (p[13] === HELD.stun) for (let j = 0; j < 4; j++) disc(g, x + Math.cos(now / 280 + j * 1.57) * 20, y - 30 + Math.sin(now / 280 + j * 1.57) * 7, 4, '#ffd83a');
        if (p[13] === HELD.frozen) { disc(g, x, y - 4, 32, '#8fb4ff77'); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(x, y - 4, 32, 0, 7); g.stroke(); }
        if (p[14]) pet2d(p[0], x, y, now, p[14]);
        if (p[9][UP.gun]) { g.save(); g.translate(x, y + 2); g.rotate(p[5]); box(g, 10, -4, 17, 7, 2, '#c8402f'); box(g, 12, 1, 5, 9, 2, '#8f2a1d'); disc(g, 17, -5, 4, '#f6f3e8'); g.restore(); }
        for (let j = 0, n = terminals(p[9][UP.pda]); j < n; j++) {
          const t = orbit + j * Math.PI * 2 / n;
          g.save(); g.translate(x + Math.cos(t) * ORBIT.r, y + Math.sin(t) * ORBIT.r); g.rotate(t + 1.57);
          pda(); g.restore();
          if (!isUltimate({ up: p[9] }, 'pda')) continue;
          const o = -orbit + j * Math.PI * 2 / n; // second cercle, en sens inverse
          g.save(); g.translate(x + Math.cos(o) * ORBIT.outer, y + Math.sin(o) * ORBIT.outer); g.rotate(o - 1.57); pda(); g.restore();
        }
      }
      g.font = '600 13px "Segoe UI",system-ui,sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#20262b'; g.fillStyle = '#fff';
      let top = p[4] ? y - 41 : y - 30; if (tw) { while (stack.some(o => Math.abs(o[0] - x) < 82 && Math.abs(o[1] - top) < 24)) top -= 26; stack.push([x, top]); } // debout : pseudo, puis barre de vie juste dessous
      g.strokeText(r?.name ?? '', x, top); g.fillText(r?.name ?? '', x, top);
      if (p[4]) { box(g, x - 23, y - 37, 46, 8, 3, '#20262b'); box(g, x - 21, y - 35, 42 * p[3] / 100, 4, 1.5, p[3] > 35 ? '#5fd08a' : '#ff6b57'); }
      if (p[12]) { // gêné par une zone blanche
        const at = x + g.measureText(r?.name ?? '').width / 2 + 12; g.lineWidth = 2; g.strokeStyle = '#fff'; for (const q of [4, 8]) { g.beginPath(); g.arc(at, top, q, -2.3, -0.84); g.stroke(); }
        g.strokeStyle = '#ff5a4a'; g.beginPath(); g.moveTo(at - 7, top + 1); g.lineTo(at + 7, top - 9); g.stroke(); g.lineWidth = 4;
      }
      if (p[11]) { // motivé par un manager
        const at = x - g.measureText(r?.name ?? '').width / 2 - 11; g.fillStyle = '#ffd54f'; g.lineWidth = 3; g.beginPath(); g.moveTo(at, top - 12); g.lineTo(at + 7, top - 1); g.lineTo(at - 7, top - 1); g.closePath(); g.stroke(); g.fill();
      }
    })]);
  }
  list.sort((m, n) => m[0] - n[0]).forEach(e => e[1]());
  if (b.gag?.[0] > GAG.coffee) depotGag2d(b.gag, now, true);
  if (b.cd) coldAir2d(g, b.cd, now, wind, area);
  if (tw) { wash2d(g, tw[9], now); for (const q of fx) fx2d(g, q.f, q.life, tw[0]); liftTag(g, 1200, tw[4][0] - 128, 1.1, tw, now); }
  relics2d(g, b.rl, id => id === me && mine?.alive ? [mine.x, mine.y] : b.P.has(id) ? lerpMap(a.P, [0, b.P.get(id)], k, id) : null, id => b.Z.has(id) ? lerpMap(a.Z, [0, b.Z.get(id)], k, id) : null, e => lerpMap(a.R, [0, e], k, e[0]), now);
  for (const e of b.b) {
    const [x, y] = lerpMap(a.B, [0, e], k, e[0]);
    if (e[4] > 2) { bullet2d(g, e, x, y, now, !!tw); continue; }
    g.save(); g.translate(x, y); g.rotate(e[4] === 2 ? now / 70 : e[3]);
    if (e[4] === 0) { box(g, -8, -4, 16, 8, 1.5, '#fff'); for (const u of [-5, -3, 0, 2, 5]) box(g, u, -2.5, 1.3, 5, 0, '#1c2226'); }
    else if (e[4] === 1) {
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(17, 0); g.lineTo(-12, -11); g.lineTo(-6, 0); g.lineTo(-12, 11); g.fill();
      g.fillStyle = '#b8c6cc'; g.beginPath(); g.moveTo(17, 0); g.lineTo(-6, 0); g.lineTo(-12, 11); g.fill();
    } else { if (e[5] > 10) g.scale(1 + (e[5] - 10) / 22, 1 + (e[5] - 10) / 22); disc(g, 0, 0, 16, '#fbf8ee'); disc(g, 0, 0, 7, '#b98a4a'); disc(g, 0, 0, 4, '#5a4326'); box(g, 12, -4, 16, 8, 1, '#fbf8ee'); box(g, 16, -2, 8, 1.5, 0, '#1c2226'); }
    g.restore();
  }
  for (const [id, tx, ty, heat] of b.l) { // laser de la douchette
    const o = id === me && mine?.alive ? mine : (e => e && { x: e[1], y: e[2] })(b.P.get(id));
    if (!o) continue;
    g.lineCap = 'round';
    for (const [w, c] of [[5 + heat / 10, '#ff2a2a44'], [1.5 + heat / 30, heat > 70 ? '#fff0e8' : '#ff4a3a']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(o.x, o.y + 2); g.lineTo(tx, ty); g.stroke(); }
    g.lineCap = 'butt';
  }
  for (const d of devices) if (d[3] === DEVICE.drone) offline ? drone(d[1], d[2] - 8, 0, d[2]) : drone(d[1], d[2] - 46, now, d[2]);
  if (offline) for (const d of devices) if (d[3] === DEVICE.drone || d[3] === DEVICE.gate) noSignal(d[1], d[2] - 44);
  effects(dt);
  if (ev?.[0] === EVENT.blackout) darkness(b, k, a, ev[1], now, (x, y) => [(x + ox) * z, (y + oy) * z], z);
  if (b.sv?.[0]) darkness(b, k, a, b.sv[0] === 1 ? 16 : b.sv[1] || 9, now, (x, y) => [(x + ox) * z, (y + oy) * z], z);
  if (b.sv && mine?.alive) aim2d(now);
  if (ev && (ev[0] === EVENT.delivery || ev[0] === EVENT.drill)) pointer(ev[2], ev[3], ev[0] === EVENT.drill ? '#2fbf71' : '#ffb347', eye, ox, oy, vw, vh);
  // Flèche au bord de l'écran quand le boss est hors champ.
  const far = b.boss && b.z.find(e => e[3] >= FIRST_BOSS);
  if (far && ![TIP.holo, TIP.mirror, TIP.loop, TIP.virus, TIP.torch].includes(b.ft?.[0])) pointer(far[1], far[2], BOSSES[b.boss[0]].color, eye, ox, oy, vw, vh); // pas pendant l'illusion : elle le trahirait
  if (b.ft?.[2]) { const [x, y] = b.ft[2]; pointer(x, y, '#3b8bff', eye, ox, oy, vw, vh); g.font = '800 44px "Segoe UI",system-ui,sans-serif'; g.textAlign = 'center'; g.lineWidth = 7; g.strokeStyle = '#20262b'; g.fillStyle = '#fff'; const left = snaps.at(-1).ft?.[1] ?? 0; g.strokeText(left, x, y + 14); g.fillText(left, x, y + 14); }
  twinkle(b.g, (x, y) => [x, y], 1, now, (x, y, c) => pointer(x, y, c, eye, ox, oy, vw, vh));
  if (b.cd) coldMarks(g, { cd: b.cd, me, now, q: 1, players: b.p.map(p => { const [x, y] = p[0] === me && mine?.alive ? [mine.x, mine.y] : lerpMap(a.P, [0, p], k, p[0]); return { id: p[0], x, y, p }; }), to: (x, y, h) => [x, y - h * 24], at: o => [o.x, o.y - 26], arrow: (x, y, c) => pointer(x, y, c, eye, ox, oy, vw, vh) });
  tasks(b.ft, b.p.filter(p => p[4]).map(p => { const [x, y] = lerpMap(a.P, [0, p], k, p[0]); return p[0] === me && mine?.alive ? { id: me, x: mine.x, y: mine.y } : { id: p[0], x, y }; }), (x, y, h) => [x, y - h * 18], 1, (x, y, c) => pointer(x, y, c, eye, ox, oy, vw, vh));
  duties({ g, ft: b.ft, me, now, q: 1, flat: true, players: b.p.filter(p => p[4]).map(p => { const [x, y] = lerpMap(a.P, [0, p], k, p[0]); return p[0] === me && mine?.alive ? { id: me, x: mine.x, y: mine.y } : { id: p[0], x, y }; }), to: (x, y, h) => [x, y - h * 18], arrow: (x, y, c) => pointer(x, y, c, eye, ox, oy, vw, vh) });
  if (b.boss && mine?.alive) { const s = guideNow(b, { id: me, x: mine.x, y: mine.y }); if (s) lead(g, s, mine, (x, y, h) => [x, y - h * 18], 1, now, WORLD.w, WORLD.h); }
  for (const e of b.h) { const [x, y] = lerpMap(a.H, [0, e], k, e[0]); shot2d(x, y, e[3], e[4], now); }
  rings = rings.filter(q => (q.life -= dt) > 0);
  for (const q of rings) {
    const f = 1 - q.life / 0.35;
    if (q.danger === 4) { const f = 1 - q.life / 0.35; g.strokeStyle = '#ffe14d'; g.globalAlpha = 1 - f; for (const w of [1, 0.78, 0.56]) { g.lineWidth = 9 * w; g.beginPath(); g.arc(q.x, q.y, q.r * f * w, 0, 7); g.stroke(); } g.globalAlpha = 1; continue; }
    if (q.danger > 6) { g.globalAlpha = 1 - f; const c = q.danger === 7 ? '#ff9a2e' : '#8fb0ff'; disc(g, q.x, q.y, q.r * (0.3 + 0.7 * f), c + '66'); for (const w of [1, 0.8]) { g.strokeStyle = w === 1 ? '#fff' : c; g.lineWidth = 6; g.beginPath(); g.arc(q.x, q.y, q.r * (0.3 + 0.7 * f) * w, 0, 7); g.stroke(); } g.globalAlpha = 1; continue; }
    if (q.danger === 6) { g.globalAlpha = 1 - f; disc(g, q.x, q.y, q.r * (0.4 + 0.6 * f), '#bfeeff88'); g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(q.x, q.y, q.r * (0.4 + 0.6 * f), 0, 7); g.stroke(); for (let j = 0; j < 9; j++) { const t = j * 0.7 + q.x, d = q.r * (0.3 + f); g.save(); g.translate(q.x + Math.cos(t) * d, q.y + Math.sin(t) * d); g.rotate(t + f * 6); box(g, -7, -6, 14, 12, 2, '#d6f6ff'); g.restore(); } g.globalAlpha = 1; continue; }
    if (q.danger === 5) { g.globalAlpha = 1 - f; g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.arc(q.x, q.y, q.r * (1 + f * 0.5), 0, 7); g.stroke(); g.globalAlpha = 1; continue; }
    if (q.danger === 3) { // éclat : étiquette explosive ou film qui éclate
      g.globalAlpha = (1 - f) * 0.7; disc(g, q.x, q.y, q.r * (0.35 + 0.65 * f), '#ffe9a8'); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(q.x, q.y, q.r * (0.35 + 0.65 * f), 0, 7); g.stroke();
      continue;
    }
    if (q.danger === 2) { // explosion de colis
      g.globalAlpha = (1 - f) * 0.8; disc(g, q.x, q.y, q.r * (0.5 + 0.5 * f), '#ffb347'); disc(g, q.x, q.y, q.r * 0.6 * (0.5 + 0.5 * f), '#fff1c9');
      for (let j = 0; j < 7; j++) { const t = j * 0.9 + q.x, m = q.r * (0.3 + 0.9 * f); g.save(); g.translate(q.x + Math.cos(t) * m, q.y + Math.sin(t) * m); g.rotate(t + f * 4); box(g, -6, -4, 12, 8, 1, '#a9753c'); g.restore(); }
      continue;
    }
    g.globalAlpha = 1 - f; g.strokeStyle = '#d8304a'; g.lineWidth = 7; g.beginPath(); g.arc(q.x, q.y, q.r * (0.4 + 0.6 * f), 0, 7); g.stroke();
    if (q.danger) continue;
    g.save(); g.translate(q.x, q.y - 52); g.rotate(-0.2); g.font = '800 20px "Segoe UI",system-ui,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ff5a70'; g.fillText('NON CONFORME', 0, 0); g.restore();
  }
  g.globalAlpha = 1;
  parts = parts.filter(p => (p.life -= dt) > 0);
  for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = p.life * 2; disc(g, p.x, p.y, p.r, '#6fa04c'); }
  g.globalAlpha = 1;
  if (tw) { g.setTransform(dpr, 0, 0, dpr, 0, 0); trip2d(g, tw, W, H); }
  if (rd) { bridge2d(g, rd[4], rd[6][1]); roadMarks(g, { rd, me: mine?.alive && mine, now, q: 1, to: (x, y, h) => [x, y - h * 18] }); if (!b.boss && mine?.alive) { const s = guideNow(b, { id: me, x: mine.x, y: mine.y }); if (s) lead(g, s, mine, (x, y, h) => [x, y - h * 18], 1, now, WORLD.w, WORLD.h); } g.setTransform(dpr, 0, 0, dpr, 0, 0); dash(rd, W, H, now, clamp(H / 900, 0.75, 1.3), (x, y, h) => [(x + ox) * zoom, (y + oy - h * 18) * zoom], b); blinded(b, now, W, H); }
  if (b.boss) { g.setTransform(dpr, 0, 0, dpr, 0, 0); serverHud2d(g, W, H, b.ft, b.boss, $('boss').getBoundingClientRect().bottom + 14, clamp(H / 900, 0.7, 1.3), now); }
}
function nearestPlayer(ps, x, y) { let bd = Infinity, bx = x; for (const p of ps) { const d = (p[1] - x) ** 2 + (p[2] - y) ** 2; if (p[4] && d < bd) { bd = d; bx = p[1]; } } return bx; }

// Salle des serveurs en 2D : câbles au sol et ligne de visée.
function cables2d(states, now) {
  g.lineCap = 'round';
  for (const [i, c] of CABLES.entries()) {
    const line = (w, color, dash = []) => { g.setLineDash(dash); g.lineWidth = w; g.strokeStyle = color; g.beginPath(); g.moveTo(c.x1, c.y1); g.lineTo(c.x2, c.y2); g.stroke(); };
    if (states[i] === WIRE.live || states[i] === WIRE.warn && now % 240 < 120) line(40, states[i] === WIRE.live ? '#3f9bff77' : '#ffb21a66');
    g.lineCap = 'butt'; line(17, '#14181f'); line(17, '#f2c21f', [6, 16]); g.setLineDash([]); g.lineCap = 'round';
    if (states[i] === WIRE.live) { const n = Math.hypot(c.x2 - c.x1, c.y2 - c.y1) / 22 | 0; g.strokeStyle = '#d6ecff'; g.lineWidth = 3; g.beginPath(); for (let j = 0; j <= n; j++) g.lineTo(c.x1 + (c.x2 - c.x1) * j / n + (Math.random() - 0.5) * 22, c.y1 + (c.y2 - c.y1) * j / n + (Math.random() - 0.5) * 22); g.stroke(); }
  }
  g.lineCap = 'butt';
}
function aim2d(now) {
  const c = Math.cos(aim.yaw), s = Math.sin(aim.yaw); g.save(); g.globalAlpha = 0.55; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.setLineDash([5, 12]); g.beginPath(); g.moveTo(mine.x + c * 42, mine.y + s * 42); g.lineTo(mine.x + c * 230, mine.y + s * 230); g.stroke(); g.setLineDash([]);
  g.globalAlpha = 1; g.strokeStyle = now - hitAt < 160 ? '#ff5a4a' : '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(mine.x + c * 240, mine.y + s * 240, 9, 0, 7); g.stroke(); g.restore();
}

// --- Affichage 3D : la scène d'un côté, les textes et les jauges dessinés par-dessus ---------
// Pendant une pause ou un choix de carte, la dernière image est figée dans le calque du dessus et la scène 3D est retirée.
// À la reprise elle repart sur une surface neuve : sur certains PC, elle restait saccadée après être passée sous un menu.
// Flash du radar : l'écran reste blanc un instant, puis la vue revient peu à peu.
let glareAt = -1e9; const BLIND = 2600;
function blinded(b, now, W, H) { if (b.P.get(me)?.[15] && now - glareAt > BLIND + 400) glareAt = now; const t = (now - glareAt) / BLIND; if (t < 1) dazzle(g, W, H, calm.matches ? 0.6 * (1 - t) : 1 - t); }
function frame3d({ sway, W, H, dpr, eye, b, a, k, now, dt, fps, seen }) {
  const size = cv.width + 'x' + cv.height, stop = joined && phase === 'play' && (paused || picking);
  if (stop && frozen === size) return;
  if (frozen) { frozen = ''; still = 0; world.renew(); }
  if (!stop) still = 0; else still ||= now;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
  $('gl').hidden = !joined || !$('panel').hidden; // le menu couvre tout l'écran
  if ($('gl').hidden) return;
  fx = fx.filter(e => (e.life -= dt) > 0); rings = rings.filter(q => (q.life -= dt) > 0); parts = parts.filter(p => (p.life -= dt) > 0);
  for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; }
  const at = (m, e) => lerpMap(m, [0, e], k, e[0]), ev = b?.ev?.[0] === EVENT.drill ? b.ev.with(7, fireNow(a.ev, b.ev, k)) : b?.ev, offline = ev?.[0] === EVENT.wifi;
  const dev = b ? b.d.map(d => [d[0], ...at(a.D, d), ...d.slice(3)]) : [], orbit = !b || picking || paused || b === a || b.orbit < a.orbit ? b?.orbit ?? 0 : a.orbit + (b.orbit - a.orbit) * k;
  const down = fps && seen === me && mine && !mine.alive, still0 = !(walk.x || walk.y);
  const view = fps && { yaw: aim.yaw, pitch: aim.pitch, h: down ? 0.55 : 1.68 + (seen === me && mine ? (mine.hop?.see ?? 0) - (calm.matches ? 0 : 0.09 * Math.sin(Math.PI * (mine.hop?.dip ?? 0))) : feetOf(a, b, k, seen)[0]) + (still0 || calm.matches ? 0 : Math.sin(aim.bob * 2) * 0.03), roll: down ? 0.45 : aim.flinch ** 2 * 0.055 * aim.tilt, bob: aim.bob, kick: aim.kick, still: still0 || calm.matches, hide: seen, off: b?.sv?.[3] > 0 && b.sv[4].find(r => r[0] === me)?.[1] === UP.gun };
  const { team, heads } = world.draw({ feet: b?.sv && (id => feetOf(a, b, k, id)), hits, fps: view, sv: b?.sv, W, H, dpr, eye: { x: eye.x + sway[0], y: eye.y + sway[1], shake: sway }, tw: towerNow(a, b, k), map, b, a, k, now, dt, at, me, mine, roster, dir, orbit, dev, offline, ev, rd: b && roadNow(a?.rd, b.rd, k), cd: b?.cd, ft: b?.ft && [b.ft[0], b.ft[1], b.ft[2], areaNow(a.ft, b.ft, k), b.ft[4], b.ft[5], b.ft[6], b.ft[7] && thingsNow(a, b, k), b.ft[8]], ride: rideNow(a?.v, b?.v, k), gag: b?.gag, belt: beltNow(a?.bt, b?.bt, k), fallen: b?.fr ?? [], fx, rings, parts });
  if (!b) return;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.lineJoin = 'round';
  if (fps) {
    drawFps({ hits, kill: 1 - (now - hits.kill) / 420, g, W, H, heads, team, spot: world.spot, eye, yaw: aim.yaw, me, hide: seen, alive: !!mine?.alive, obstacles: MAPS[map].obstacles, fx, now, aim, sv: b.sv, b, ft: b.ft && [...b.ft.slice(0, 7), b.ft[7] && thingsNow(a, b, k), b.ft[8]], shout: f => SHOUT[f[0]] && shout(f), gems: b.g, hit: 1 - (now - hitAt) / 180, hurt, shock: shockAt, goal: ev?.[0] === EVENT.delivery ? [ev[2], ev[3], '#ffb347'] : null }); serverHud2d(g, W, H, b.ft, b.boss, b.boss ? $('boss').getBoundingClientRect().bottom + 14 : 0, clamp(H / 900, 0.7, 1.3), now);
    return freeze(now, size);
  }
  const to = world.project, u = world.unit, q = clamp(u / 34, 0.72, 1.35); // u : pixels par unité 3D
  const text = (t, x, y, size, color, weight = 700) => { g.font = `${weight} ${Math.round(size * q)}px "Segoe UI",system-ui,sans-serif`; g.textAlign = 'center'; g.lineWidth = 4 * q; g.strokeStyle = '#161b2c'; g.fillStyle = color; g.strokeText(t, x, y); g.fillText(t, x, y); };
  const bar = (x, y, w, h, f, color) => { box(g, x - w / 2 - 2, y - 2, w + 4, h + 4, h / 2 + 2, '#161b2cd9'); if (f > 0) box(g, x - w / 2, y, Math.max(h, w * f), h, h / 2, color); };
  if (ev?.[0] === EVENT.blackout) {
    darkness(b, k, a, ev[1], now, (x, y) => to(x, y, 0.6).map(v => v * dpr), u / 40 * dpr, 0.8);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const h of heads) if (h.type !== DUCK && h.state !== 4 && Math.cos(h.yaw) > -0.3) { const [x, y] = to(h.x, h.y, 1.5 * h.size), s = h.size * u; for (const e of [-0.15, 0.15]) disc(g, x + (e * Math.cos(h.yaw) + 0.38 * Math.sin(h.yaw)) * s, y, Math.max(1.8, s * 0.075), '#ffe95c'); }
  }
  for (const h of heads) {
    const chief = h.type >= FIRST_BOSS ? h.type - FIRST_BOSS : h.type === COPY ? h.n === VIRUS_MARK ? VIRUS : h.n > 1 ? MASTER : h.n ? 16 : 3 : h.type === GHOST ? h.n : -1, boss = chief >= 0, [x, y] = to(h.x, h.y, (boss ? chief > YETI ? 2.8 : 2.55 : h.type === BONE ? 1.7 : h.type === DUCK || h.type === GIANT ? 1.12 : 2.2) * h.size);
    if (chief === MASTER && h.n) { dayTag(g, x, y - 26 * q, q, DAY[h.n - 2], h.type !== COPY, now); continue; }
    if (chief === BEAR && h.state === 5) zzz((t, m, n, size) => text(t, m, n, size * 1.3, '#cfe0ff', 800), x, y - 6 * q, now);
    if (chief === MASTER || chief === BEAR) continue; // seul dans son arène : son nom est déjà au-dessus de sa vie
    if (chief === 34 || chief === 35) continue; // derrière ou devant le camion : son nom couvrirait l'équipe ou la consigne
    if (boss) { text(h.type === GHOST ? spirit(chief) : BOSSES[chief].name, x, y - 6, h.type === GHOST ? 16 : 19, h.type === GHOST ? '#bcd2ff' : '#ffe14d', 800); if (h.type === GHOST) bar(x, y, u * 1.5, 4 * q, h.hp / 100, '#8fb0ff'); if (h.state === 5) zzz((t, m, n, size) => text(t, m, n, size * 1.3, '#cfe0ff', 800), x, y - 26 * q, now); continue; }
    if (h.type === BARRIER) { text(`Barrage : ${h.hp} %`, tower ? Math.max(100 * q, Math.min(W - 100 * q, x)) : x, y - 8 * q, 17, '#ffcf3a', 800); bar(x, y, u * 4, 7 * q, h.hp / 100, '#ff6b57'); continue; }
    if (h.type === FIVES) text(FIVE_S[h.n], x, y - 8 * q, 13, '#fff');
    if (h.hp < 100 && h.state !== 31) bar(x, y, u * 0.8 * h.size, 3.5 * q, h.hp / 100, '#ff6b57');
  }
  const seen2 = []; // de côté, on est souvent les uns devant les autres : les noms s'empilent au lieu de se cacher
  for (const { p, x: px, y: py, r } of team) {
    const name = r?.name ?? '', up = p[4], [x, y0] = to(px, py, up ? 2.75 : 1.5), w = 54 * q; let y = y0; if (tower) { while (seen2.some(o => Math.abs(o[0] - x) < 74 * q && Math.abs(o[1] - y) < 26 * q)) y -= 30 * q; seen2.push([x, y]); }
    text(name, x, y, 15, '#fff'); const half = g.measureText(name).width / 2;
    if (up) bar(x, y + 6 * q, w, 5 * q, p[3] / 100, p[3] > 35 ? '#5fe08f' : '#ff6b57');
    else if (p[10] !== -1) {
      const [cx, cy] = to(px, py, 0.4), R = u * 0.95; g.lineWidth = 6 * q; g.strokeStyle = '#161b2ca6'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
      g.strokeStyle = p[8] ? '#5fe08f' : '#ff6b57'; g.beginPath(); g.arc(cx, cy, R, -1.57, -1.57 + (p[8] ? p[8] / 100 : p[10] / 60) * 6.283); g.stroke(); text(p[10] + ' s', cx, cy + R + 22 * q, 19, p[10] <= 15 ? '#ff8f80' : '#fff', 800);
    }
    if (up && p[12]) jammed(x + half + 14 * q, y - 2, q);
    if (up && p[11]) { const l = x - half - 13 * q; g.fillStyle = '#ffd54f'; g.strokeStyle = '#161b2c'; g.lineWidth = 3; g.beginPath(); g.moveTo(l, y - 13 * q); g.lineTo(l + 8 * q, y - q); g.lineTo(l - 8 * q, y - q); g.closePath(); g.stroke(); g.fill(); }
  }
  if (offline) for (const d of dev) if (d[3] === DEVICE.drone || d[3] === DEVICE.gate) noSignal(...to(d[1], d[2], 1.9));
  for (const { f, life } of fx) {
    g.globalAlpha = Math.min(1, life / 0.2);
    if (f[0] === 'h') { const [x, y] = to(f[1], f[2], 2.9 + (0.9 - life)); text('+' + f[3], x, y, 21, '#6ff0a0', 800); }
    if (f[0] === 't') { const [x, y] = to(f[1], f[2], 2.5 + (0.3 - life) * 2); text('×3', x, y, 20, '#ffcf3a', 800); }
    if (SHOUT[f[0]]) { const [t, size, c, up] = shout(f), [x, y] = to(f[1], f[2], up * (f[0] === 'a' ? 1.3 : f[0][0] === 'h' && f[0] !== 'ha' ? 1.95 : 2.6)); const wide = f[0] === 'j' || f[0] === 'k' || f[0] === 'ha' ? 330 * q : 0; text(t, wide ? clamp(x, wide, W - wide) : x, wide ? clamp(y, 190, H - 60) : y, size, c, 800); }
    if (f[0] === 'm') { const [x, y] = to(f[1], f[2], 2.4 + (0.3 - life) * 2); text('Illisible', x, y, 12, '#e6ecf5'); }
  }
  for (const r of rings) if (r.danger === 0) { const [x, y] = to(r.x, r.y, 2.2); g.save(); g.globalAlpha = Math.min(1, r.life / 0.2); g.translate(x, y); g.rotate(-0.16); text('NON CONFORME', 0, 0, 23, '#ff5a70', 800); g.restore(); }
  g.globalAlpha = 1;
  const arrow = (x, y, color) => pointer(...to(x, y), color, { x: W / 2, y: H / 2 }, 0, 0, W, H);
  if (ev?.[0] === EVENT.delivery || ev?.[0] === EVENT.drill) arrow(ev[2], ev[3], ev[0] === EVENT.drill ? '#2fbf71' : '#ffb347');
  const far = b.boss && b.z.find(e => e[3] >= FIRST_BOSS);
  if (far && ![TIP.holo, TIP.mirror, TIP.loop, TIP.virus, TIP.torch].includes(b.ft?.[0])) arrow(far[1], far[2], BOSSES[b.boss[0]].color);
  if (b.ft?.[2]) { const [x, y] = b.ft[2], [u0, v0] = to(x, y, 0.2); arrow(x, y, '#3b8bff'); text(snaps.at(-1).ft?.[1] ?? 0, u0, v0 + 16 * q, 52, '#fff', 800); }
  twinkle(b.g, to, q, now, arrow);
  if (b.cd) coldMarks(g, { cd: b.cd, me, now, q, players: team.map(({ p, x, y }) => ({ id: p[0], x, y, p })), to, at: o => { const [x, y] = to(o.x, o.y, 2.75); return [x, y + 15 * q]; }, arrow });
  tasks(b.ft, team.filter(o => o.p[4]).map(({ p, x, y }) => ({ id: p[0], x, y })), to, q, arrow);
  if (b.rd) roadMarks(g, { rd: b.rd, me: mine?.alive && mine, now, q, to });
  if ((b.boss || b.rd) && mine?.alive) { const s = guideNow(b, { id: me, x: mine.x, y: mine.y }); if (s) lead(g, s, mine, to, q, now, W, H); }
  if (b.tw) { const tw = towerNow(a, b, k), [x, y] = to(1200, tw[4][0] - FOOT, 3.75); liftTag(g, x, y, q, tw, now); trip2d(g, tw, W, H); }
  duties({ g, ft: b.ft, me, now, q, players: team.filter(o => o.p[4]).map(({ p, x, y }) => ({ id: p[0], x, y })), to, arrow });
  if (b.rd) { dash(roadNow(a?.rd, b.rd, k), W, H, now, clamp(H / 900, 0.75, 1.3), to, b); blinded(b, now, W, H); }
  freeze(now, size);
}
function freeze(now, size) {
  if (still && now - still > 250) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-over'; g.drawImage($('gl'), 0, 0, cv.width, cv.height); g.globalCompositeOperation = 'source-over';
    $('gl').hidden = true; frozen = size;
  }
}
// --- Introduction ------------------------------------------------------------
function wrapText(text, width) { const lines = ['']; for (const w of text.split(' ')) { const next = (lines.at(-1) + ' ' + w).trim(); if (g.measureText(next).width > width && lines.at(-1)) lines.push(w); else lines[lines.length - 1] = next; } return lines; }
const EXTRAS = [[5, '#7fa8c9'], [2, '#c98a7f'], [3, '#8fb58a'], [4, '#b59ac9']]; // collègues qui complètent la table quand on est peu nombreux
function frameTale(story, t, W, H, dpr) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.lineJoin = 'round';
  const { cues, speaker, key } = story;
  while (cue < cues.length && t >= cues[cue][0]) { if (t - cues[cue][0] < 0.6) hear(cues[cue][1], { n: 0 }); cue++; }
  const crew = [...roster.values()].map(r => ({ job: r.job, color: r.color, name: r.name })), team = [...crew, ...EXTRAS.slice(0, Math.max(0, 4 - crew.length)).map(([job, color]) => ({ job, color }))];
  $('gl').hidden = flat;
  const { state, heads } = flat ? { depot: depot2d, cold: cold2d, meeting: tale2d, arena: arenaFlat, freedom: arenaFlat, cave: caveFlat, servers: serversFlat, lift: liftFlat, trip: tripFlat }[key](t, W, H, team, story) : world.intro({ W, H, dpr, t, team, tale: story }), q = clamp(W / 1100, 0.72, 1.25), font = (n, w = 600) => { g.font = `${w} ${Math.round(n * q)}px "Segoe UI",system-ui,sans-serif`; };
  if (state.screen) pdaCloseUp(g, state.screen, W, H);
  if (state.ask) askCloseUp(g, state.ask, W, H);
  if (state.gps) gpsCloseUp(g, state.gps, W, H);
  if (state.update) updateCloseUp(g, state.update, W, H);
  if (state.notice) stairsCloseUp(g, state.notice, W, H);
  g.textAlign = 'center';
  if (state.line) { // bulle de dialogue, gardée dans l'écran
    const { who, text } = state.line, name = speaker(who, t, team[0].name), [hx, hy] = heads[who] ?? [W / 2, H], loud = /^(COIN|GRR)/.test(text);
    font(loud ? 40 : 21, loud ? 800 : 600); const lines = wrapText(text, Math.min(430 * q, W - 60)), lh = (loud ? 46 : 28) * q, w = Math.max(...lines.map(l => g.measureText(l).width), 120 * q) + 40 * q, h = lines.length * lh + 44 * q;
    const x = clamp(hx, w / 2 + 12, W - w / 2 - 12), y = clamp(hy - h - 18 * q, H * 0.06 + 14, H - h - 120), tip = clamp(hx, x - w / 2 + 24, x + w / 2 - 24);
    g.fillStyle = '#fffdf6'; g.strokeStyle = '#161b2c'; g.lineWidth = 4 * q; g.beginPath(); g.roundRect(x - w / 2, y, w, h, 16 * q); g.stroke();
    if (heads[who]) { g.beginPath(); g.moveTo(tip - 12 * q, y + h - 2); g.lineTo(clamp(hx, tip - 30, tip + 30), y + h + 18 * q); g.lineTo(tip + 12 * q, y + h - 2); g.stroke(); g.fill(); } g.beginPath(); g.roundRect(x - w / 2, y, w, h, 16 * q); g.fill();
    g.fillStyle = '#161b2c'; for (const [i, l] of lines.entries()) g.fillText(l, x, y + (name ? 34 : 22) * q + (i + 0.78) * lh);
    font(15, 800); g.fillStyle = who === 'bruno' ? (state.zombie && t > 15 ? '#3d8a2a' : '#a56a00') : '#b03a6c'; g.fillText(name, x, y + 26 * q);
  }
  if (state.dark > 0) { g.globalAlpha = Math.min(1, state.dark); g.fillStyle = '#0b0e18'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  const words = state.end ? story.words : '';
  if (words) { font(38, 800); g.fillStyle = '#ffd54f'; for (const [i, l] of wrapText(words, Math.min(760 * q, W - 40)).entries()) g.fillText(l, W / 2, H / 2 - 20 * q + i * 48 * q); }
  const said = words || (state.line ? [speaker(state.line.who, t, team[0].name), state.line.text].filter(Boolean).join(' : ') : ''); if (said && $('tale-text').textContent !== said) $('tale-text').textContent = said;
}
const arenaFlat = (t, W, H, team, story) => arenaTale2d(g, story, t, W, H, team, { employee2d, boss2d, chief2d, duck, bear: RARE, master: MASTER });
const caveFlat = (t, W, H, team, story) => cavernTale2d(g, story, t, W, H, team, { employee2d, boss2d, duck, bear: BEAR });
const tripFlat = (t, W, H, team, story) => tripTale2d(g, story, t, W, H, team, { employee2d, person2d, common2d, duck });
const serversFlat = (t, W, H, team, story) => serverTale2d(g, story, t, W, H, team, { floor: floors[5], employee2d, person2d, common2d, duck });
const liftFlat = (t, W, H, team, story) => liftTale2d(g, story, t, W, H, team, { employee2d, common2d, duck });
const cold2d = (t, W, H, team) => coldTale2d(g, t, W, H, team, { person2d, employee2d, common2d, duck });
// Introduction de l'entrepôt en 2D : l'intérieur, puis la cour vue de face avec la porte du quai.
function depot2d(t, W, H, team) {
  const o = TALES[1].scene(t), z = o.inside ? Math.min(W / 11, H / 7) : Math.min(W / 17, H / 12), [cx, cz, low] = o.inside ? [-0.4, -7.2, 0.66] : [0, 3, 0.7], side = o.inside ? -0.6 : 0, // les corps plats sont plus larges : on écarte un peu la main et le canard
    X = x => W / 2 + (x - cx) * z, Y = (d, y = 0) => H * low + (d - cz) * z * 0.8 - y * z, r = z * 0.52;
  g.fillStyle = '#20262b'; g.fillRect(0, 0, W, H);
  if (o.inside) {
    box(g, 0, Y(-11), W, H, 0, '#8d969c'); box(g, 0, 0, W, Y(-11), 0, '#c3ccd6');
    for (let i = -2; i < 3; i++) { box(g, X(i * 4) - z * 1.8, Y(-11, 3.2), z * 3.6, z * 3.2, 2, '#31507d'); for (let j = 0; j < 6; j++) box(g, X(i * 4) - z * 1.6 + j % 3 * z * 1.1, Y(-11, 2.9 - (j / 3 | 0) * 1.5), z, z * 1.05, 2, ['#b98549', '#c99a5e', '#4d7fc4'][j % 3]); }
    for (const u of [-5, 5]) box(g, X(u), Y(-11), 5, H, 0, '#f2c21f');
  } else {
    box(g, 0, 0, W, Y(-0.5, 4.2), 0, '#a9d3ec'); box(g, 0, Y(0, 5), W, z * 5, 0, '#dfe5ec'); box(g, 0, Y(0, 0.5), W, z * 0.5, 0, '#2f6fd0'); box(g, 0, Y(0), W, H, 0, '#5b6470'); box(g, X(-PORT.w / 2) - 6, Y(0, PORT.h) - 6, PORT.w * z + 12, PORT.h * z + 6, 2, '#f2c21f');
    g.save(); g.beginPath(); g.rect(X(-PORT.w / 2), Y(0, PORT.h), PORT.w * z, PORT.h * z + (o.horde ? o.horde * z * 1.4 : 0)); g.clip(); g.fillStyle = o.door > 0 ? '#2b3138' : '#7d8894'; g.fillRect(0, 0, W, Y(0));
    if (o.horde !== null && o.door > 0) for (const [i, e] of [...INVADERS.entries()].sort((a, b) => a[1].z - b[1].z)) { const x = X(e.x), y = Y(Math.min(0.6, e.z * 0.35 + o.horde)) - r, s = r * (e.type === 2 ? 1.4 : 1); e.type > DUCK ? staff2d(x, y, s, [i, 0, 0, e.type, 100, 0, e.n], t * 1000, i % 2 === 0) : common2d(x, y, s, e.type, t * 7 + i, i % 2 === 0); }
    const shut = (1 - o.door) * PORT.h; for (let i = 0; i < 7; i++) box(g, X(-PORT.w / 2), Y(0, PORT.h) + (shut * i / 7) * z, PORT.w * z, shut / 7 * z - 2, 0, i % 2 ? '#aeb9c5' : '#c2ccd7'); g.restore();
    g.fillStyle = '#23407c'; g.font = `800 ${Math.round(z * 0.9)}px "Segoe UI",system-ui,sans-serif`; g.textAlign = 'center'; g.fillText('ENTREPÔT', X(0), Y(0, 3.95));
    for (let i = 0; i < (team.length > 4 ? 2 : 1); i++) { const x = X(o.car.x - i * 7), y = Y(o.car.z), c = ['#4d8fe0', '#d6424e'][i]; box(g, x - z * 1.4, y - z * 1.9, z * 2.6, z, z * 0.3, '#26324a'); box(g, x - z * 3, y - z * 1.2, z * 6, z * 1.1, z * 0.3, c); for (const u of [-1.8, 1.8]) { disc(g, x + u * z, y, z * 0.5, '#171a20'); disc(g, x + u * z, y, z * 0.22, '#c9d1da'); } box(g, x + z * 2.75, y - z * 0.95, z * 0.25, z * 0.3, 2, '#fff3c4'); }
  }
  const w = o.worker, wx = X(w.x), wy = Y(w.z);
  if (o.inside) { if (o.zombie) common2d(wx, wy, r * 1.3, 0, 0, false); else person2d(wx, wy, r * 1.3, '#2f62ad', '#f0bd95', null, w.walk, w.yaw > 0.4, ['#e9f03a', '#dfe6ea', '#2f62ad']);
    const c = CRATE, cy = Y(c.z + c.d / 2); if (!o.zombie && w.hand.x < w.x - 0.5 && w.arms.l < -0.8) { const hx = X(w.hand.x + side), hy = Y(w.z, w.hand.y - 0.65); g.strokeStyle = '#2f62ad'; g.lineCap = 'round'; g.lineWidth = r * 0.36; g.beginPath(); g.moveTo(wx - r * 0.7, wy + r * 0.05); g.lineTo(hx, hy); g.stroke(); disc(g, hx, hy, r * 0.24, '#f0bd95'); }
    box(g, X(c.x + side - c.w / 2), cy - z * c.h, z * c.w, z * c.h, 3, '#b98549'); box(g, X(c.x + side) - z * 0.06, cy - z * c.h, z * 0.12, z * c.h, 0, '#e2c48d'); }
  if (o.burst !== null) { g.globalAlpha = 1 - o.burst; disc(g, wx, wy, r * (1 + o.burst * 5), '#b7ee6a'); g.globalAlpha = 1; }
  if (o.pinch !== null) for (let j = 0; j < 9; j++) { const q = j * 0.698, d = z * (0.2 + o.pinch * 0.5); disc(g, X(w.hand.x + side) + Math.cos(q) * d, Y(w.z, w.hand.y - 0.65) + Math.sin(q) * d, r * 0.14 * (1 - o.pinch), j % 2 ? '#ffe14d' : '#ff5a3c'); }
  if (o.duck.seen) { const d = o.duck, right = Math.sin(d.yaw) >= 0, a = (right ? 1 : -1) * d.pitch, c = Math.cos(a), s = Math.sin(a), bx = r * 1.1, by = -r * 0.36;
    const at = o.held ? [X(w.hand.x + side) - bx * c + by * s, Y(w.z, w.hand.y - 0.65) - bx * s - by * c] : [X(d.x + side), Y(o.inside ? w.z : d.z, d.y + 0.3)]; // pendu : le bec reste sur la main
    g.save(); g.translate(...at); g.rotate(a); duck(0, 0, r * 0.8, right, true, t * 20); g.restore(); }
  if (!o.inside) for (const [i, p] of team.entries()) { const c = o.crew(i); if (c.seen) employee2d(X(c.x), Y(c.z) - o.scare * Math.abs(Math.sin(t * 9 + i)) * r * 0.5, r, p.color, p.job, c.walk, i % 2 === 0); }
  const first = o.crew(0); return { state: o, heads: { duck: [X(o.duck.x + side), Y(o.inside ? w.z : o.duck.z, o.duck.y + 1.3)], worker: [wx, wy - r * 2.8], team: first.seen ? [X(first.x), Y(first.z) - r * 2.2] : [X(o.car.x), Y(o.car.z) - z * 2.2] } };
}
// La réunion de l'open space vue à plat, pour l'affichage 2D.
function tale2d(t, W, H, team) {
  const o = TALES[0].scene(t), z = Math.min(W / 17, H / 13), X = x => W / 2 + (x - 0.4) * z, Y = y => H * 0.56 + y * z, r = z * 0.52;
  g.fillStyle = '#20262b'; g.fillRect(0, 0, W, H); box(g, X(-7.2), Y(-6.6), 15.2 * z, 11.4 * z, 6, '#e8dcc6'); box(g, X(-7), Y(-4.5), 14.8 * z, 9.1 * z, 0, '#b98a5a'); box(g, X(DOOR[0]) - z, Y(-6.6), 2 * z, 2.1 * z, 0, '#53677a');
  box(g, X(-3.4), Y(-6.4), 4.4 * z, 1.7 * z, 4, '#fff'); for (let i = 0; i < 6; i++) box(g, X(-3 + i * 0.6), Y(-4.9 - i * 0.2), z * 0.4, z * i * 0.2 + 4, 1, ['#4d8fe0', '#3aa983', '#e8ac3a'][i % 3]);
  const seat = s => { for (const [i, p] of team.entries()) { const [x, y] = SEATS[i]; if (y > 0 === s) employee2d(X(x), Y(y) - Math.abs(Math.sin(t * 9 + i)) * o.scare * r * 0.6, r, p.color, p.job, 0, i % 2 === 0); } };
  seat(false); box(g, X(-3.3), Y(-0.95), 6.6 * z, 2.3 * z, 14, '#8b5e3c'); box(g, X(-3.15), Y(-0.85), 6.3 * z, 1.9 * z, 10, '#a06f49'); duck(X(-2.8), Y(0), r * 0.5, true, false); seat(true);
  const shake = Math.sin(t * 60) * 3 * o.shake;
  if (o.bruno.seen) { if (o.zombie) boss2d(X(o.bruno.x) + shake, Y(o.bruno.z), 0, t * 1000, o.bruno.yaw > 0, false, z * (0.55 + 0.4 * (o.bruno.size - 1.2))); else person2d(X(o.bruno.x) + shake, Y(o.bruno.z), r * 1.1, '#e0ac18', '#f0bd95', '#5a4a2a', o.bruno.walk, true); }
  if (o.baker.seen) { person2d(X(o.baker.x), Y(o.baker.z), r, '#f08fb4', '#e8b08a', '#3a2a20', o.baker.walk, o.baker.yaw > 0); g.fillStyle = '#4d8fe0'; g.beginPath(); g.moveTo(X(o.baker.x) - r * 0.4, Y(o.baker.z) - r * 1.25); g.lineTo(X(o.baker.x) + r * 0.4, Y(o.baker.z) - r * 1.25); g.lineTo(X(o.baker.x), Y(o.baker.z) - r * 2.1); g.fill(); if (o.baker.arms === 'hold') { box(g, X(o.baker.x) - r * 0.7, Y(o.baker.z) + r * 0.05, r * 1.4, r * 0.6, 3, '#fff'); for (const u of [-0.35, 0, 0.35]) disc(g, X(o.baker.x) + u * r, Y(o.baker.z) + r * 0.1, r * 0.2, '#e39a44'); } }
  if (o.croissant) { const f = o.croissant.k, x = X(o.baker.x) + (X(o.bruno.x) + r * 0.7 - X(o.baker.x)) * f, y = Y(o.baker.z) + (Y(o.bruno.z) - r * 0.4 - Y(o.baker.z)) * f - Math.sin(f * 3.14) * r; g.strokeStyle = '#d98a35'; g.lineCap = 'round'; g.lineWidth = r * 0.3; g.beginPath(); g.arc(x, y, r * 0.35, 3.4, 3.4 + 2.6 * o.croissant.left); g.stroke(); g.lineCap = 'butt'; }
  if (o.burst !== null) { g.globalAlpha = 1 - o.burst; disc(g, X(o.bruno.x), Y(o.bruno.z), r * (1 + o.burst * 5), '#b7ee6a'); g.globalAlpha = 1; }
  return { state: o, heads: { bruno: [X(o.bruno.x), Y(o.bruno.z) - r * (o.zombie ? 3.6 : 2)], baker: [X(o.baker.x), Y(o.baker.z) - r * 2.2] } };
}
// Wi-Fi barré à côté du pseudo d'un joueur gêné par une zone blanche.
function jammed(x, y, q) {
  g.lineWidth = 2 * q; g.strokeStyle = '#fff'; for (const r of [4, 8]) { g.beginPath(); g.arc(x, y, r * q, -2.3, -0.84); g.stroke(); }
  g.strokeStyle = '#ff5a4a'; g.beginPath(); g.moveTo(x - 7 * q, y + 1); g.lineTo(x + 7 * q, y - 9 * q); g.stroke();
}
requestAnimationFrame(frame);
