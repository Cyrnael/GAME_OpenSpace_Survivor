import { test, expect } from 'bun:test';
import { Room, CHAT } from '../src/room.js';

const guest = (room, name) => { const got = [], m = room.connect(s => { const o = JSON.parse(s); if (o.t === 'chat') got.push(o); }); room.receive(m, { t: 'join', name, v: 1 }); return [m, got]; };

test("la discussion de la salle d'attente atteint tout le monde, et les arrivants lisent ce qui précède", () => {
  const room = new Room(); room.close(); const [a, seenA] = guest(room, 'Ana'), [b, seenB] = guest(room, 'Bob');
  expect(seenA).toEqual([{ t: 'chat', all: [] }]);
  room.receive(a, { t: 'say', text: '  Salut\n <b>toi</b>  ' }); const line = [a.id, 'Ana', 0, 'Salut <b>toi</b>'];
  for (const seen of [seenA, seenB]) expect(seen.at(-1)).toEqual({ t: 'chat', line });
  for (const text of ['', '   ', undefined, null]) room.receive(b, { t: 'say', text }); expect(room.chat.length).toBe(1);
  room.receive(b, { t: 'say', text: 'x'.repeat(500) }); expect(seenA.at(-1).line[3].length).toBe(CHAT.long);
  room.disconnect(a); expect(guest(room, 'Cléo')[1][0].all[0]).toEqual(line); // le message reste, même si son auteur est parti
});

test("la discussion limite les rafales, se tait pendant la partie et s'efface quand la salle se vide", () => {
  const room = new Room(); room.close(); const [a] = guest(room, 'Ana');
  for (let i = 0; i < 20; i++) room.say(a, 'm' + i, 1000); expect(room.chat.length).toBe(CHAT.burst);
  for (let i = 0; i < 100; i++) room.say(a, 'n' + i, 1e5 + i * 1000); expect(room.chat.length).toBe(CHAT.keep); expect(room.chat.at(-1)[3]).toBe('n99');
  room.game.phase = 'play'; a.said = []; room.receive(a, { t: 'say', text: 'chut' }); expect(room.chat.at(-1)[3]).toBe('n99');
  room.game.phase = 'over'; room.receive(a, { t: 'say', text: 'bien joué' }); expect(room.chat.at(-1)[3]).toBe('bien joué');
  room.disconnect(a); expect(room.chat).toEqual([]);
  const solo = new Room(true); solo.close(); const [s, seen] = guest(solo, 'Seul'); solo.game.phase = 'over'; solo.receive(s, { t: 'say', text: 'ohé' }); expect(seen).toEqual([]);
});
