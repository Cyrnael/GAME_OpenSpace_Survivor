// Partie en ligne : le PC de l'hôte reçoit une adresse internet provisoire grâce à cloudflared, l'outil de Cloudflare.
// L'outil n'est pas livré avec le jeu : il est téléchargé une seule fois, au premier clic sur « Multijoueur en ligne »,
// et n'est lancé que si son empreinte est exactement celle attendue.
import { chmodSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';

const RELEASE = '2026.12.2', FROM = `https://github.com/cloudflare/cloudflared/releases/download/${RELEASE}/`;
const TOOLS = {
  'win32-x64': { file: 'cloudflared-windows-amd64.exe', sha: '6957105acaf646bd45a85f651057bde93738a7124dc41d6324f8abfe530a7264' },
  'linux-x64': { file: 'cloudflared-linux-amd64', sha: '758796d8fdea3c095a6899865e50a7a80b99d12d63a6e0e881ac14dcb1da51c2' },
};
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sans I, L, O, 0 ni 1, faciles à confondre
const START = 60000, NAMED = 60000; // attente maximale de la connexion, puis de l'adresse

export const newCode = () => Array.from({ length: 6 }, () => { let n; do n = crypto.getRandomValues(new Uint8Array(1))[0]; while (n >= 248); return ALPHABET[n % 31]; }).join(''); // 248 = 8 × 31 : toutes les lettres ont la même chance
export const cleanCode = s => String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);

// Adresse donnée par cloudflared dans son journal. Ses messages d'erreur citent api.trycloudflare.com, qui n'est pas une partie.
export const addressIn = text => text.match(/https:\/\/(?!api\.)[a-z0-9-]+\.trycloudflare\.com/)?.[0] ?? null;

const sum = data => createHash('sha256').update(data).digest('hex');

// Chemin de l'outil, téléchargé si besoin. progress(pourcentage) suit le téléchargement.
export async function fetchTool(dir, progress = () => {}, signal, tool = TOOLS[`${process.platform}-${process.arch}`], from = FROM) {
  if (!tool) { const own = Bun.which('cloudflared'); if (own) return own; throw new Error('system'); }
  const path = join(dir, `${RELEASE}-${tool.file}`);
  if (existsSync(path)) { if (sum(readFileSync(path)) === tool.sha) return path; rmSync(path, { force: true }); }
  progress(0);
  let data;
  try {
    const res = await fetch(from + tool.file, { signal });
    if (!res.ok) throw new Error(String(res.status));
    const total = Number(res.headers.get('content-length')) || 0, parts = []; let got = 0, said = 0;
    for await (const part of res.body) {
      parts.push(part); got += part.length;
      const now = total ? Math.min(99, Math.floor(got / total * 100)) : 0;
      if (now > said) progress(said = now);
    }
    data = Buffer.concat(parts);
  } catch (e) { throw new Error('download', { cause: e }); }
  if (sum(data) !== tool.sha) throw new Error('damaged');
  try {
    mkdirSync(dir, { recursive: true });
    writeFileSync(path + '.tmp', data); chmodSync(path + '.tmp', 0o755); renameSync(path + '.tmp', path);
  } catch (e) { throw new Error('disk', { cause: e }); }
  return path;
}

// L'adresse est affichée par cloudflared quelques secondes avant d'exister vraiment. Un navigateur qui l'ouvre trop tôt
// peut retenir longtemps qu'elle n'existe pas : on la cherche donc dans l'annuaire de Cloudflare avant de la montrer.
export async function named(host, signal, ask = fetch, pause = Bun.sleep) {
  for (const end = Date.now() + NAMED; Date.now() < end && !signal.aborted; await pause(1500)) {
    try {
      const res = await ask(`https://1.1.1.1/dns-query?name=${host}&type=A`, { headers: { accept: 'application/dns-json' }, signal: AbortSignal.any([signal, AbortSignal.timeout(5000)]) });
      if ((await res.json()).Answer?.length) return true;
    } catch { /* annuaire injoignable : on attend simplement plus longtemps */ }
  }
  return false;
}

const WHY = {
  system: "Le jeu en ligne n'est pas prévu pour ce système. Il marche sous Windows 64 bits.",
  download: "L'outil de connexion n'a pas pu être téléchargé. Vérifie ta connexion internet. Au travail, il est peut-être bloqué.",
  damaged: "L'outil de connexion téléchargé n'est pas celui attendu : il n'a pas été lancé. Réessaie plus tard.",
  disk: "L'outil de connexion n'a pas pu être enregistré sur ce PC.",
  launch: "L'outil de connexion n'a pas pu démarrer. Ton antivirus l'a peut-être bloqué.",
  busy: 'Le service gratuit de Cloudflare ne répond pas. Réessaie dans quelques minutes.',
  blocked: 'La connexion au service de Cloudflare ne passe pas. Ton réseau la bloque peut-être.',
  lost: 'Le lien internet a été coupé. Relance-le, puis envoie la nouvelle invitation.',
};

// Un lien internet vers un port de ce PC. onChange reçoit l'état : load (pct), open, ready (url), error (text), ou null une fois fermé.
export class Online {
  constructor(dir, onChange, { tool = fetchTool, check = named, spawn = Bun.spawn } = {}) { Object.assign(this, { dir, onChange, tool, check, spawn }); this.state = null; this.run = null; }

  set(state) { this.state = state; this.onChange(state); }

  async open(port) {
    if (this.run) return;
    const run = this.run = { stop: new AbortController(), child: null }, live = () => this.run === run, tell = s => { if (live()) this.set(s); };
    const fail = why => { if (!live()) return; this.kill(); this.set({ state: 'error', text: WHY[why] ?? WHY.launch }); };
    tell({ state: 'open' });
    let path;
    try { path = await this.tool(this.dir, pct => tell({ state: 'load', pct }), run.stop.signal); } catch (e) { return fail(e.message); }
    if (!live()) return;
    tell({ state: 'open' });
    let ready = false, url = null, linked = false, seen = '';
    try {
      // Un réglage vide, pour ne pas dépendre de celui d'un autre usage de cloudflared sur ce PC.
      const config = join(this.dir, 'reglage-vide.yml'); mkdirSync(dirname(config), { recursive: true }); writeFileSync(config, '');
      run.child = this.spawn([path, 'tunnel', '--no-autoupdate', '--config', config, '--url', `http://127.0.0.1:${port}`], { stdin: 'ignore', stdout: 'ignore', stderr: 'pipe' });
    } catch { return fail('launch'); }
    const late = setTimeout(() => fail(url ? 'blocked' : 'busy'), START);
    run.stop.signal.addEventListener('abort', () => clearTimeout(late));
    const text = new TextDecoder();
    try {
      for await (const part of run.child.stderr) { // lu jusqu'au bout, pour ne jamais bloquer l'outil
        if (linked) continue;
        seen = (seen + text.decode(part, { stream: true })).slice(-20000);
        url ??= addressIn(seen);
        if (!url || !seen.includes('Registered tunnel connection')) continue;
        linked = true; clearTimeout(late);
        this.check(new URL(url).host, run.stop.signal).then(() => { ready = true; tell({ state: 'ready', url }); });
      }
    } catch { /* l'outil s'est arrêté */ }
    await run.child.exited;
    fail(ready ? 'lost' : linked ? 'blocked' : /quick tunnel|429|trycloudflare/i.test(seen) ? 'busy' : 'launch');
  }

  kill() { const run = this.run; this.run = null; run?.stop.abort(); try { run?.child?.kill(); } catch { /* déjà arrêté */ } }
  close() { if (!this.run && !this.state) return; this.kill(); this.set(null); }
}
