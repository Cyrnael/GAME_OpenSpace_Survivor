// Met l'icône du jeu dans le .exe à la place de celle de Bun (Bun ne sait le faire que sous Windows).
// Seule la section des ressources est réécrite, à la même place et à la même taille : le programme lui-même ne change pas.
// Usage : bun scripts/icon.js <jeu.exe> <icone.ico>
import { readFileSync, writeFileSync } from 'node:fs';

const ICON = 3, GROUP = 14, DIR = 0x80000000;

function sections(exe) {
  const pe = exe.readUInt32LE(60), at = pe + 24 + exe.readUInt16LE(pe + 20);
  return Array.from({ length: exe.readUInt16LE(pe + 6) }, (_, i) => { const p = at + i * 40; return { name: exe.toString('latin1', p, p + 8).replace(/\0/g, ''), rva: exe.readUInt32LE(p + 12), size: exe.readUInt32LE(p + 16), raw: exe.readUInt32LE(p + 20) }; });
}

// Liste à plat des ressources : { type, id, lang, data }
export function resources(exe) {
  const s = sections(exe).find(s => s.name === '.rsrc'), out = [];
  const walk = (off, path) => {
    const p = s.raw + off, n = exe.readUInt16LE(p + 12) + exe.readUInt16LE(p + 14);
    for (let i = 0; i < n; i++) {
      const id = exe.readUInt32LE(p + 16 + i * 8), to = exe.readUInt32LE(p + 20 + i * 8);
      if (to >= DIR) { walk(to - DIR, [...path, id >= DIR ? 1 : id]); continue; } // un nom (celui de l'icône de Bun) devient le numéro 1
      const from = s.raw + exe.readUInt32LE(s.raw + to) - s.rva, [type, name, lang] = [...path, id];
      out.push({ type, id: name, lang, data: Buffer.from(exe.subarray(from, from + exe.readUInt32LE(s.raw + to + 4))) });
    }
  };
  walk(0, []);
  return out;
}

export function setIcon(exe, ico) {
  const old = resources(exe), group = old.find(r => r.type === GROUP), n = ico.readUInt16LE(4), head = Buffer.alloc(6 + n * 14), icons = [];
  ico.copy(head, 0, 0, 6);
  for (let i = 0; i < n; i++) {
    const e = 6 + i * 16, from = ico.readUInt32LE(e + 12);
    ico.copy(head, 6 + i * 14, e, e + 12); head.writeUInt16LE(i + 1, 6 + i * 14 + 12);
    icons.push({ type: ICON, id: i + 1, lang: group.lang, data: ico.subarray(from, from + ico.readUInt32LE(e + 8)) });
  }
  const list = [...icons, { ...group, data: head }, ...old.filter(r => r.type !== ICON && r.type !== GROUP)];
  const s = sections(exe).find(s => s.name === '.rsrc'), body = Buffer.alloc(s.size);
  // Trois étages de tables (type, numéro, langue), puis les fiches, puis les données.
  const types = [...new Set(list.map(r => r.type))].sort((a, b) => a - b), table = k => 16 + k * 8;
  let at = table(types.length); const names = types.map(t => { const o = at; at += table(list.filter(r => r.type === t).length); return o; });
  const langs = new Map(); for (const r of list) { langs.set(r, at); at += table(1); }
  const cards = new Map(); for (const r of list) { cards.set(r, at); at += 16; }
  const write = (o, rows) => { body.writeUInt16LE(rows.length, o + 14); rows.forEach(([id, to], i) => { body.writeUInt32LE(id, o + 16 + i * 8); body.writeUInt32LE(to, o + 20 + i * 8); }); };
  write(0, types.map((t, i) => [t, names[i] + DIR]));
  types.forEach((t, i) => write(names[i], list.filter(r => r.type === t).sort((a, b) => a.id - b.id).map(r => [r.id, langs.get(r) + DIR])));
  for (const r of list) {
    write(langs.get(r), [[r.lang, cards.get(r)]]);
    at = Math.ceil(at / 8) * 8;
    if (at + r.data.length > body.length) throw new Error("L'icône ne tient pas dans le .exe");
    body.writeUInt32LE(s.rva + at, cards.get(r)); body.writeUInt32LE(r.data.length, cards.get(r) + 4);
    r.data.copy(body, at); at += r.data.length;
  }
  const out = Buffer.from(exe); body.copy(out, s.raw);
  return out;
}

if (import.meta.main) {
  const [file, icon] = process.argv.slice(2);
  writeFileSync(file, setIcon(readFileSync(file), readFileSync(icon)));
  console.log(`Icône posée dans ${file}`);
}
