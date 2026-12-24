// Programme de l'hôte : sert la page du jeu et relie les joueurs du réseau local.
import os from 'node:os';
import page from '../public/index.html';
import { Hall } from './room.js';

const VIRTUAL = /vethernet|virtualbox|vmware|wsl|docker|hyper-v|loopback|tailscale|zerotier|^br-|^veth|vpn|^utun|^tun/i;

export function lanAddresses() {
  const found = [];
  for (const [name, list] of Object.entries(os.networkInterfaces()))
    for (const a of list ?? [])
      if (a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.')) found.push({ ip: a.address, virtual: VIRTUAL.test(name) });
  const real = found.filter(a => !a.virtual);
  return (real.length ? real : found).map(a => a.ip);
}

export function serve(port, tries = 10) {
  const hall = new Hall(), room = hall.multi;
  for (let i = 0; ; i++) {
    try {
      const server = Bun.serve({
        port: port + i, hostname: '0.0.0.0', development: false,
        routes: { '/': page },
        fetch(req, srv) {
          if (new URL(req.url).pathname === '/ws' && srv.upgrade(req, { data: {} })) return;
          return new Response('Introuvable', { status: 404 });
        },
        websocket: {
          maxPayloadLength: 1024, idleTimeout: 30,
          open(ws) { ws.data.link = hall.connect(s => ws.send(s)); },
          message(ws, m) { hall.receive(ws.data.link, String(m)); },
          close(ws) { hall.disconnect(ws.data.link); },
        },
      });
      room.urls = lanAddresses().map(ip => `http://${ip}:${server.port}`);
      return { server, room };
    } catch (e) {
      if (e?.code !== 'EADDRINUSE' || i + 1 >= tries) { room.close(); throw e; }
    }
  }
}

function openBrowser(url) {
  const cmd = process.platform === 'win32' ? ['cmd', '/c', 'start', '', url] : process.platform === 'darwin' ? ['open', url] : ['xdg-open', url];
  try { Bun.spawn(cmd, { stdout: 'ignore', stderr: 'ignore' }); } catch { /* l'adresse reste affichée */ }
}

if (import.meta.main) {
  try {
    const { server, room } = serve(Number(process.env.PORT) || 3000);
    const local = `http://localhost:${server.port}`;
    console.log('\n  OPEN SPACE SURVIVOR\n');
    console.log(`  Sur ce PC       : ${local}`);
    if (room.urls.length) for (const u of room.urls) console.log(`  Pour les autres : ${u}`);
    else console.log("  Aucun réseau détecté : les autres ne pourront pas rejoindre.");
    console.log('\n  Garde cette fenêtre ouverte pendant la partie. Ferme-la pour tout arrêter.\n');
    if (!process.env.NO_OPEN) openBrowser(local);
  } catch (e) {
    console.error('\n  Impossible de démarrer :', e.message);
    console.error('  Cette fenêtre se fermera dans 30 secondes.');
    await Bun.sleep(30000);
    process.exit(1);
  }
}
