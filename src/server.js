// Programme de l'hôte : sert la page du jeu et relie les joueurs, du réseau local ou d'internet.
import os from 'node:os';
import { dirname, join } from 'node:path';
import page from '../public/index.html';
import { Hall, arenaOpen } from './room.js';
import { Records, recordsFile } from './records.js';
import { Online, newCode, cleanCode } from './online.js';

const VIRTUAL = /vethernet|virtualbox|vmware|wsl|docker|hyper-v|loopback|tailscale|zerotier|^br-|^veth|vpn|^utun|^tun/i;

export function lanAddresses() {
  const found = [];
  for (const [name, list] of Object.entries(os.networkInterfaces()))
    for (const a of list ?? [])
      if (a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.')) found.push({ ip: a.address, virtual: VIRTUAL.test(name) });
  const real = found.filter(a => !a.virtual);
  return (real.length ? real : found).map(a => a.ip);
}

// Au lancement, le jeu n'écoute que sur ce PC. Le réseau s'ouvre au premier clic sur « Multijoueur local »
// depuis ce PC : c'est seulement là que Windows peut demander l'autorisation du pare-feu.
// En ligne, une image du jeu est sautée quand la connexion d'un joueur ne suit plus, plutôt que de prendre du retard.
const LATE = 64 * 1024, JOIN = 15000; // octets en attente ; temps laissé à une connexion d'internet pour donner le code

export function serve(port, tries = 10, addresses = lanAddresses, records = new Records(), tunnel = {}) {
  const hall = new Hall(records), room = hall.multi, open = new Map(); // adresse du réseau -> serveur ouvert
  const listen = (hostname, from, via = 'lan') => {
    for (let i = 0; ; i++) {
      try {
        return Bun.serve({
          port: from + i, hostname, development: false,
          routes: { '/': page },
          fetch(req, srv) {
            const { pathname, host } = new URL(req.url), origin = req.headers.get('origin');
            if (pathname === '/classement' && via === 'net' && (!hall.code || cleanCode(req.headers.get('x-code')) !== hall.code)) return new Response('Code demandé', { status: 403 });
            if (pathname === '/classement') return Response.json(records.list(), { headers: { 'cache-control': 'no-store' } });
            if (pathname === '/arene') return Response.json({ open: arenaOpen(records), via }, { headers: { 'cache-control': 'no-store' } });
            if (pathname === '/ws' && via === 'host' && origin && origin !== `http://${host}`) return new Response('Refusé', { status: 403 }); // un autre site ouvert sur ce PC ne doit pas piloter le jeu
            if (pathname === '/ws' && srv.upgrade(req, { data: {} })) return;
            return new Response('Introuvable', { status: 404 });
          },
          websocket: {
            maxPayloadLength: 1024, idleTimeout: 30, perMessageDeflate: via === 'net',
            open(ws) {
              if (via !== 'net') { ws.data.link = hall.connect(s => ws.send(s), via); return; }
              const link = ws.data.link = hall.connect(s => { if (!s.startsWith('{"t":"s"') || ws.getBufferedAmount() < LATE) ws.send(s, true); }, via, () => ws.close());
              ws.data.wait = setTimeout(() => { if (!link.room) ws.close(); }, JOIN);
            },
            message(ws, m) { hall.receive(ws.data.link, String(m)); },
            close(ws) { clearTimeout(ws.data.wait); hall.disconnect(ws.data.link); },
          },
        });
      } catch (e) {
        if (e?.code !== 'EADDRINUSE' || i + 1 >= tries) throw e;
      }
    }
  };
  let server;
  try { server = listen('127.0.0.1', port, 'host'); } catch (e) { room.close(); throw e; }
  // En ligne : une entrée à part, sur ce PC seulement, que cloudflared relie à internet. Le code change à chaque nouveau lien.
  let entry = null;
  const online = new Online(tunnel.dir ?? join(os.tmpdir(), 'openspace-survivor'), net => {
    if (!net || net.state === 'error') { hall.code = null; entry?.stop(true); entry = null; }
    room.link(net && { ...net, code: net.state === 'ready' ? hall.code : undefined });
  }, tunnel);
  hall.onOnline = () => {
    if (online.run) return false;
    hall.code = newCode(); entry = listen('127.0.0.1', server.port + 100, 'net'); online.open(entry.port);
    return true;
  };
  hall.onMulti = () => {
    online.close();
    const now = addresses(), added = now.filter(ip => !open.has(ip));
    for (const ip of added) try { open.set(ip, listen(ip, server.port)); } catch (e) { console.error(`  Adresse ${ip} impossible à ouvrir :`, e.message); }
    room.urls = now.filter(ip => open.has(ip)).map(ip => `http://${ip}:${open.get(ip).port}`);
    return added.length > 0;
  };
  return { server, room, hall, online, stop() { online.close(); for (const s of [server, ...open.values()]) s.stop(true); room.close(); } };
}

function openBrowser(url) {
  const cmd = process.platform === 'win32' ? ['cmd', '/c', 'start', '', url] : process.platform === 'darwin' ? ['open', url] : ['xdg-open', url];
  try { Bun.spawn(cmd, { stdout: 'ignore', stderr: 'ignore' }); } catch { /* l'adresse reste affichée */ }
}

if (import.meta.main) {
  try {
    const file = recordsFile(), { server, room, hall, online } = serve(Number(process.env.PORT) || 3000, 10, lanAddresses, new Records(file), { dir: join(dirname(file), 'en-ligne') });
    const local = `http://localhost:${server.port}`;
    console.log('\n  OPEN SPACE SURVIVOR\n');
    console.log(`  Sur ce PC       : ${local}`);
    console.log('  Pour les autres : choisis « Multijoueur local » ou « Multijoueur en ligne »,');
    console.log('                    leur adresse apparaîtra dans le jeu.');
    const open = hall.onMulti;
    hall.onMulti = () => {
      if (!open()) return;
      for (const u of room.urls) console.log(`  Pour les autres : ${u}`);
      if (!room.urls.length) console.log('  Aucun réseau détecté : les autres ne pourront pas rejoindre.');
    };
    const change = online.onChange;
    online.onChange = net => {
      change(net);
      if (net?.state === 'ready') console.log(`  En ligne        : ${net.url}  (code ${hall.code})`);
      if (net?.state === 'error') console.log(`  En ligne        : ${net.text}`);
    };
    // La fenêtre se ferme : le lien internet se ferme avec elle.
    process.on('exit', () => online.kill());
    for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGBREAK']) try { process.on(s, () => process.exit(0)); } catch { /* signal inconnu de ce système */ }
    console.log('\n  Garde cette fenêtre ouverte pendant la partie. Ferme-la pour tout arrêter.\n');
    if (!process.env.NO_OPEN) openBrowser(local);
  } catch (e) {
    console.error('\n  Impossible de démarrer :', e.message);
    console.error('  Cette fenêtre se fermera dans 30 secondes.');
    await Bun.sleep(30000);
    process.exit(1);
  }
}
