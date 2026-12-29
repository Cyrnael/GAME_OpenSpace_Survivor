// Partie en ligne : les navigateurs se parlent directement (WebRTC). Le service gratuit de PeerJS sert seulement à
// trouver la partie à partir de son code ; le jeu lui-même n'y passe pas.
import { Peer } from 'peerjs';
import { inflateSync, strFromU8 } from 'three/examples/jsm/libs/fflate.module.js';
import { newCode, cleanCode } from '../src/code.js';

const NAME = 'openspace-survivor-', LATE = 64 * 1024, GUESTS = 12; // octets en attente avant de sauter une image ; connexions acceptées
const JOIN = 25000, QUIET = 10000; // attente maximale d'une connexion ; silence de l'hôte avant de le croire parti
const OFFLINE = 'Le service qui relie les joueurs ne répond pas. Vérifie ta connexion internet. Au travail, il est peut-être bloqué.';
const OLD = 'Ce navigateur ne sait pas jouer en ligne. Essaie avec une version récente de Chrome, Edge ou Firefox.';

// --- Chez l'hôte : une porte ouverte sous un code. Chaque invité est relié au programme du jeu, sur ce PC. ---
let door = null;
export function closeDoor() { door?.stop(); door = null; }
// tell reçoit l'état : open (en cours), ready (code) ou error (text).
export function openDoor(tell) {
  if (door) return tell(door.state);
  const self = door = { state: null, stop() { clearInterval(self.watch); self.peer?.destroy(); } }, live = () => door === self;
  const say = state => { if (live()) tell(self.state = state); };
  const fail = text => { if (!live()) return; closeDoor(); tell({ state: 'error', text }); };
  const open = (code, tries) => {
    let ready = false; const peer = self.peer = new Peer(NAME + code, { debug: 0 });
    peer.on('open', () => { ready = true; sessionStorage.setItem('porte', code); say({ state: 'ready', code }); });
    peer.on('connection', conn => bridge(conn, peer));
    peer.on('error', e => {
      if (!live() || self.peer !== peer || ready) return; // une fois la porte ouverte, un incident ne concerne qu'un invité, ou se répare tout seul
      if (e.type === 'unavailable-id' && tries > 0) { peer.destroy(); return open(newCode(), tries - 1); }
      fail(e.type === 'browser-incompatible' ? OLD : OFFLINE);
    });
  };
  say({ state: 'open' });
  // Après une coupure, la porte se rouvre sous le même code ; les invités déjà reliés ne sentent rien.
  self.watch = setInterval(() => { const p = self.peer; if (p?.disconnected && !p.destroyed && self.state?.state === 'ready') try { p.reconnect(); } catch { /* on réessaiera */ } }, 4000);
  open(cleanCode(sessionStorage.getItem('porte')) || newCode(), 4); // même code après un rechargement de la page
}
function bridge(conn, peer) {
  if (Object.values(peer.connections).flat().length > GUESTS) return conn.close();
  const game = new WebSocket(`ws://${location.host}/ws?enligne`), early = []; game.binaryType = 'arraybuffer';
  const end = () => { game.close(); conn.close(); };
  conn.on('data', m => { if (typeof m !== 'string') return; if (game.readyState === 1) game.send(m); else if (early.length < 20) early.push(m); });
  conn.on('close', end); conn.on('error', end);
  game.onopen = () => { for (const m of early) game.send(m); };
  game.onclose = end;
  // Seules les images du jeu arrivent en binaire : on en saute quand la connexion de l'invité ne suit plus.
  game.onmessage = e => { const line = conn.dataChannel; if (line?.readyState !== 'open' || typeof e.data !== 'string' && line.bufferedAmount > LATE) return; line.send(e.data); };
}

// --- Chez l'invité : se comporte comme une WebSocket vers la partie qui porte ce code. ---
export function callHost(code) {
  const line = { readyState: 0, onopen: null, onmessage: null, onclose: null, send(s) { conn?.send(s); }, close() { end(''); } };
  let conn = null, heard = performance.now(), over = false;
  const peer = new Peer({ debug: 0 });
  const end = reason => {
    if (over) return; over = true; clearTimeout(late); clearInterval(watch); removeEventListener('pagehide', leave);
    line.readyState = 3; peer.destroy(); setTimeout(() => line.onclose?.({ reason }), 0);
  }, leave = () => end('');
  const late = setTimeout(() => end("La partie existe, mais la connexion ne passe pas. Un des deux réseaux la bloque peut-être."), JOIN);
  const watch = setInterval(() => { if (line.readyState === 1 && performance.now() - heard > QUIET) end("L'hôte ne répond plus."); }, 1000);
  addEventListener('pagehide', leave);
  peer.on('open', () => {
    if (conn) return;
    conn = peer.connect(NAME + cleanCode(code), { serialization: 'raw', reliable: true });
    conn.on('open', () => { clearTimeout(late); heard = performance.now(); line.readyState = 1; line.onopen?.(); });
    conn.on('data', m => { heard = performance.now(); line.onmessage?.({ data: typeof m === 'string' ? m : strFromU8(inflateSync(new Uint8Array(m))) }); });
    conn.on('close', () => end("La connexion avec l'hôte est coupée."));
  });
  peer.on('error', e => {
    if (e.type === 'peer-unavailable') return end("Aucune partie ouverte avec ce code. Vérifie-le avec l'hôte.");
    if (line.readyState !== 1) end(e.type === 'browser-incompatible' ? OLD : OFFLINE); // une fois relié, le service ne sert plus
  });
  return line;
}
