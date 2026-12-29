import { test, expect } from 'bun:test';
import { mkdtempSync, writeFileSync, chmodSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { serve } from '../src/server.js';
import { Records } from '../src/records.js';
import { Online, fetchTool, named, newCode, cleanCode, addressIn } from '../src/online.js';
import { VERSION } from '../src/shared.js';

const folder = () => mkdtempSync(join(tmpdir(), 'oss-'));
const until = async (done, ms = 5000) => { for (const end = Date.now() + ms; !done(); await Bun.sleep(20)) if (Date.now() > end) throw new Error('trop long'); };
// Faux cloudflared : il écrit le même journal que le vrai, puis reste ouvert.
const LOG = 'INF Requesting new quick Tunnel on trycloudflare.com...\nINF |  https://petit-canard-dore.trycloudflare.com  |\n';
function fake(body) { const dir = folder(), path = join(dir, 'faux'); writeFileSync(path, `#!/bin/sh\n${body}\n`); chmodSync(path, 0o755); return { dir, tool: async () => path, check: async () => true }; }
const good = () => fake(`printf '%s\\n' '${LOG}INF Registered tunnel connection connIndex=0' >&2\nexec sleep 60`);
function player(port, hello, headers) {
  const c = { got: {}, n: 0, closed: false }, ws = c.ws = new WebSocket(`ws://127.0.0.1:${port}/ws`, headers ? { headers } : undefined);
  ws.onopen = () => c.say({ t: 'join', name: 'J', v: VERSION, ...hello }); ws.onclose = () => { c.closed = true; };
  ws.onmessage = e => { const m = JSON.parse(e.data); c.got[m.t] = m; c.n++; };
  c.say = o => ws.send(JSON.stringify(o));
  return c;
}

test('le code est lisible, et se tape en minuscules ou avec des espaces', () => {
  for (let i = 0; i < 200; i++) expect(newCode()).toMatch(/^[A-HJKMNP-Z2-9]{6}$/);
  expect(cleanCode(' ab c-234 ')).toBe('ABC234'); expect(cleanCode(null)).toBe(''); expect(cleanCode({})).not.toBe(newCode());
  expect(addressIn('failed: Post "https://api.trycloudflare.com/tunnel"')).toBe(null); expect(addressIn(LOG)).toBe('https://petit-canard-dore.trycloudflare.com');
});

test("l'outil est téléchargé une seule fois, et refusé si son empreinte est fausse", async () => {
  let asked = 0; const body = Buffer.alloc(300000, 7), web = Bun.serve({ port: 0, fetch: () => { asked++; return new Response(body); } }), from = `http://127.0.0.1:${web.port}/`;
  const tool = { file: 'outil', sha: createHash('sha256').update(body).digest('hex') }, dir = folder(), seen = [];
  const path = await fetchTool(dir, p => seen.push(p), undefined, tool, from); expect(existsSync(path)).toBe(true); expect(seen[0]).toBe(0);
  await fetchTool(dir, () => {}, undefined, tool, from); expect(asked).toBe(1);
  writeFileSync(path, 'abîmé'); await fetchTool(dir, () => {}, undefined, tool, from); expect(asked).toBe(2);
  const other = folder(); await expect(fetchTool(other, () => {}, undefined, { ...tool, sha: 'x' }, from)).rejects.toThrow('damaged'); expect(readdirSync(other)).toEqual([]);
  web.stop(true); await expect(fetchTool(other, () => {}, undefined, tool, from)).rejects.toThrow('download');
});

test("l'adresse n'est montrée que quand l'annuaire la connaît", async () => {
  let n = 0; const ask = async () => Response.json(++n < 3 ? { Status: 3 } : { Answer: [{}] });
  expect(await named('x', new AbortController().signal, ask, async () => {})).toBe(true); expect(n).toBe(3);
});

test('en ligne : code demandé, réseau local fermé, pas de partie solo ni de classement sans code', async () => {
  const host = serve(4400, 10, () => ['127.0.0.3'], new Records(), good()), port = host.server.port;
  const me = player(port, { mode: 'online' }); await until(() => me.got.net?.net?.state === 'ready');
  const { url, code } = me.got.net.net; expect(url).toBe('https://petit-canard-dore.trycloudflare.com'); expect(code).toMatch(/^.{6}$/);
  expect(await fetch(`http://127.0.0.3:${port}/`).then(() => true, () => false)).toBe(false);
  const far = port + 100, at = `http://127.0.0.1:${far}`;
  expect((await (await fetch(at + '/arene')).json()).via).toBe('net'); expect((await fetch(at + '/')).status).toBe(200);
  expect((await fetch(at + '/classement')).status).toBe(403); expect((await fetch(at + '/classement', { headers: { 'x-code': code } })).status).toBe(200);
  const lost = player(far, { mode: 'multi' }); await until(() => lost.got.code); expect(lost.got.you).toBeUndefined();
  for (let i = 0; i < 4; i++) lost.say({ t: 'join', mode: 'multi', code: 'FAUX' + i }); await until(() => lost.closed);
  const pal = player(far, { mode: 'solo', code: code.toLowerCase() }); await until(() => pal.got.r?.p.length === 2);
  expect(pal.got.you.solo).toBe(false); expect(pal.got.you.urls).toEqual([]); expect(pal.got.net.net.url).toBe(url);
  pal.say({ t: 'online' }); pal.say({ t: 'ready', on: true }); me.say({ t: 'ready', on: true }); await Bun.sleep(100); me.say({ t: 'start' });
  await until(() => pal.got.s?.phase === 'play'); const n = pal.n; await Bun.sleep(500); expect(pal.n - n).toBeGreaterThan(8);
  // L'hôte repasse au réseau local : le lien se ferme.
  const child = host.online.run.child; const again = player(port, { mode: 'multi' }); await until(() => pal.closed && again.got.you); expect(again.got.net.net).toBe(null); expect(host.hall.code).toBe(null);
  await child.exited; await expect(fetch(at + '/arene')).rejects.toThrow();
  me.ws.close(); again.ws.close(); host.stop();
});

test('un lien qui casse le dit, et peut être relancé avec un nouveau code', async () => {
  const host = serve(4420, 10, () => [], new Records(), good()), me = player(host.server.port, { mode: 'online' });
  await until(() => me.got.net?.net?.state === 'ready'); const first = me.got.net.net.code;
  host.online.run.child.kill(); await until(() => me.got.net.net.state === 'error'); expect(me.got.net.net.text).toContain('coupé'); expect(host.hall.code).toBe(null);
  me.say({ t: 'online' }); await until(() => me.got.net.net.state === 'ready'); expect(me.got.net.net.code).not.toBe(first);
  me.ws.close(); host.stop();
});

test('chaque panne a son explication', async () => {
  const end = async parts => { const seen = []; const o = new Online(parts.dir, s => seen.push(s), parts); await o.open(1); return seen.at(-1); };
  expect((await end(fake("echo 'failed to request quick Tunnel: 429' >&2; exit 1"))).text).toContain('Cloudflare');
  expect((await end(fake('exit 1'))).text).toContain('antivirus');
  expect((await end({ ...good(), tool: async () => { throw new Error('download'); } })).text).toContain('téléchargé');
  expect((await end({ ...good(), tool: async () => '/nulle/part' })).text).toContain('antivirus');
});

test("un autre site ouvert sur le PC de l'hôte ne peut pas ouvrir la partie", async () => {
  const host = serve(4440, 10, () => [], new Records(), good()), bad = player(host.server.port, { mode: 'online' }, { origin: 'https://ailleurs.example' });
  await until(() => bad.closed); expect(host.online.run).toBe(null);
  const ok = player(host.server.port, { mode: 'solo' }, { origin: `http://127.0.0.1:${host.server.port}` }); await until(() => ok.got.you); ok.ws.close(); host.stop();
});
