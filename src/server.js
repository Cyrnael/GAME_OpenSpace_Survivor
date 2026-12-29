// Programme de l'hôte : sert la page du jeu et relie les joueurs, du réseau local ou d'internet.
import os from 'node:os';
import { rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import page from '../public/index.html';
import { Hall, arenaOpen } from './room.js';
import { Records, recordsFile } from './records.js';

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
export function serve(port, tries = 10, addresses = lanAddresses, records = new Records()) {
  const hall = new Hall(records), room = hall.multi, open = new Map(); // adresse du réseau -> serveur ouvert
  // En ligne, chaque image du jeu part compressée. La même sert à tous les invités.
  let last = '', pack = null;
  const packed = s => { if (s !== last) { last = s; pack = Bun.deflateSync(s, { level: 5 }); } return pack; };
  const listen = (hostname, from, via = 'lan') => {
    for (let i = 0; ; i++) {
      try {
        return Bun.serve({
          port: from + i, hostname, development: false,
          routes: { '/': page },
          fetch(req, srv) {
            const { pathname, host, search } = new URL(req.url), origin = req.headers.get('origin');
            if (pathname === '/classement') return Response.json(records.list(), { headers: { 'cache-control': 'no-store' } });
            if (pathname === '/arene') return Response.json({ open: arenaOpen(records), via }, { headers: { 'cache-control': 'no-store' } });
            if (pathname === '/ws' && via === 'host' && origin && origin !== `http://${host}`) return new Response('Refusé', { status: 403 }); // un autre site ouvert sur ce PC ne doit pas piloter le jeu
            if (pathname === '/ws' && srv.upgrade(req, { data: { via: via === 'host' && search === '?enligne' ? 'net' : via } })) return;
            return new Response('Introuvable', { status: 404 });
          },
          websocket: {
            maxPayloadLength: 1024, idleTimeout: 30,
            open(ws) { ws.data.link = hall.connect(ws.data.via === 'net' ? s => ws.send(s.startsWith('{"t":"s"') ? packed(s) : s) : s => ws.send(s), ws.data.via); },
            message(ws, m) { hall.receive(ws.data.link, String(m)); },
            close(ws) { hall.disconnect(ws.data.link); },
          },
        });
      } catch (e) {
        if (e?.code !== 'EADDRINUSE' || i + 1 >= tries) throw e;
      }
    }
  };
  let server;
  try { server = listen('127.0.0.1', port, 'host'); } catch (e) { room.close(); throw e; }
  hall.onMulti = () => {
    const now = addresses(), added = now.filter(ip => !open.has(ip));
    for (const ip of added) try { open.set(ip, listen(ip, server.port)); } catch (e) { console.error(`  Adresse ${ip} impossible à ouvrir :`, e.message); }
    room.urls = now.filter(ip => open.has(ip)).map(ip => `http://${ip}:${open.get(ip).port}`);
    return added.length > 0;
  };
  return { server, room, hall, stop() { for (const s of [server, ...open.values()]) s.stop(true); room.close(); } };
}

function openBrowser(url) {
  const cmd = process.platform === 'win32' ? ['cmd', '/c', 'start', '', url] : process.platform === 'darwin' ? ['open', url] : ['xdg-open', url];
  try { Bun.spawn(cmd, { stdout: 'ignore', stderr: 'ignore' }); } catch { /* l'adresse reste affichée */ }
}

if (import.meta.main) {
  try {
    const file = recordsFile(), { server, room, hall } = serve(Number(process.env.PORT) || 3000, 10, lanAddresses, new Records(file));
    try { rmSync(join(dirname(file), 'en-ligne'), { recursive: true, force: true }); } catch { /* encore utilisé */ } // outil de connexion de la 0.29.0, devenu inutile
    const local = `http://localhost:${server.port}`;
    console.log('\n  OPEN SPACE SURVIVOR\n');
    console.log(`  Sur ce PC       : ${local}`);
    console.log('  Pour les autres : choisis « Multijoueur local » ou « Multijoueur en ligne »,');
    console.log('                    l\'adresse ou le code apparaîtra dans le jeu.');
    const open = hall.onMulti;
    hall.onMulti = () => {
      if (!open()) return;
      for (const u of room.urls) console.log(`  Pour les autres : ${u}`);
      if (!room.urls.length) console.log('  Aucun réseau détecté : les autres ne pourront pas rejoindre.');
    };
    console.log('\n  Garde cette fenêtre ouverte pendant la partie. Ferme-la pour tout arrêter.\n');
    if (!process.env.NO_OPEN) openBrowser(local);
  } catch (e) {
    console.error('\n  Impossible de démarrer :', e.message);
    console.error('  Cette fenêtre se fermera dans 30 secondes.');
    await Bun.sleep(30000);
    process.exit(1);
  }
}
