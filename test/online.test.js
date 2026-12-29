import { test, expect } from 'bun:test';
import { serve } from '../src/server.js';
import { newCode, cleanCode } from '../src/code.js';
import { VERSION } from '../src/shared.js';

const until = async (done, ms = 5000) => { for (const end = Date.now() + ms; !done(); await Bun.sleep(20)) if (Date.now() > end) throw new Error('trop long'); };
function player(port, path, hello, headers) {
  const c = { got: {}, n: 0, packs: 0, closed: false }, ws = c.ws = new WebSocket(`ws://127.0.0.1:${port}${path}`, headers ? { headers } : undefined); ws.binaryType = 'arraybuffer';
  ws.onopen = () => c.say({ t: 'join', name: 'J', v: VERSION, ...hello }); ws.onclose = () => { c.closed = true; };
  ws.onmessage = e => { const pack = typeof e.data !== 'string'; c.packs += pack; const m = JSON.parse(pack ? new TextDecoder().decode(Bun.inflateSync(new Uint8Array(e.data))) : e.data); expect(m.t === 's').toBe(pack || path === '/ws' && m.t === 's'); c.got[m.t] = m; c.n++; };
  c.say = o => ws.send(JSON.stringify(o));
  return c;
}

test('le code est lisible, et se tape en minuscules ou avec des espaces', () => {
  for (let i = 0; i < 200; i++) expect(newCode()).toMatch(/^[A-HJKMNP-Z2-9]{6}$/);
  expect(cleanCode(' ab c-234 ')).toBe('ABC234'); expect(cleanCode(null)).toBe('');
});

test("en ligne : le réseau local reste fermé, l'invité rejoint la partie commune avec des images compressées", async () => {
  const host = serve(4400, 10, () => ['127.0.0.3']), port = host.server.port, me = player(port, '/ws', { mode: 'online' });
  await until(() => me.got.you); me.say({ t: 'door', net: { state: 'ready', code: 'abc234' } }); await until(() => me.got.net?.net?.code === 'ABC234');
  expect(await fetch(`http://127.0.0.3:${port}/`).then(() => true, () => false)).toBe(false);
  const pal = player(port, '/ws?enligne', { mode: 'solo' }); await until(() => pal.got.r?.p.length === 2 && pal.packs > 3); // d'internet, jamais de partie solo
  expect(pal.got.you.solo).toBe(false); expect(pal.got.you.urls).toEqual([]); expect(pal.got.net.net).toEqual({ state: 'ready', code: 'ABC234' });
  pal.say({ t: 'door', net: null }); pal.say({ t: 'ready', on: true }); me.say({ t: 'ready', on: true }); await Bun.sleep(100); me.say({ t: 'start' });
  await until(() => pal.got.s?.phase === 'play'); expect(me.got.net.net.state).toBe('ready'); // un invité ne ferme pas la porte
  me.ws.close(); await until(() => pal.got.r.p.length === 1);
  const again = player(port, '/ws', { mode: 'multi' }); await until(() => again.got.net); expect(again.got.net.net).toBe(null); // l'hôte repasse au réseau local
  pal.ws.close(); again.ws.close(); host.stop();
});

test("un autre site ouvert sur le PC de l'hôte ne peut pas piloter la partie", async () => {
  const host = serve(4440, 10, () => []), port = host.server.port, bad = player(port, '/ws?enligne', {}, { origin: 'https://ailleurs.example' });
  await until(() => bad.closed); expect(bad.got.you).toBeUndefined();
  const ok = player(port, '/ws', { mode: 'solo' }, { origin: `http://127.0.0.1:${port}` }); await until(() => ok.got.you); ok.ws.close(); host.stop();
});
