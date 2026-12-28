// Les cartes. Les trois premières ont la même taille et les mêmes vagues ; les arènes (arena) n'ont qu'un boss, sur un sol rond (DISC).
// harm : dégâts reçus, un peu réduits dans l'entrepôt où les allées laissent moins de place pour fuir.
// Les obstacles arrêtent les personnages, mais on tire par-dessus.
// Allées sans obstacle, pour les chaises à roulettes et le transpalette (traffic.js) : axe suivi, et position sur l'autre axe.
// Au bureau, un large couloir fait le tour de la salle : la rangée de chaises y passe de front, espace compris.
const AISLES = [{ axis: 'x', at: 190 }, { axis: 'x', at: 1410 }, { axis: 'y', at: 195 }, { axis: 'y', at: 2205 }];
export const LANES = [{ axis: 'x', at: 112 }, { axis: 'x', at: 875 }, { axis: 'y', at: 64 }, { axis: 'y', at: 780 }, { axis: 'y', at: 1280 }];
// Quais de l'entrepôt, sur le mur du bas : jamais sur le passage d'un convoyeur ni du transpalette.
export const DOCKS = [290, 560, 1030, 1460];
// Chambre froide (cold.js) : centre des stations de recharge, des portiques, des sondes et de l'imprimante.
export const COLD = 2;
export const PRINTER = { x: 1200, y: 800 };
export const STATIONS = [{ x: 1200, y: 384 }, { x: 1200, y: 1216 }, { x: 490, y: 800 }, { x: 1910, y: 800 }, { x: 490, y: 64 }, { x: 1910, y: 1536 }];
export const PORTALS = [{ x: 490, y: 470 }, { x: 1910, y: 470 }, { x: 490, y: 1130 }, { x: 1910, y: 1130 }]; // dans les allées entre deux racks
export const PROBES = [{ x: 1200, y: 110 }, { x: 1200, y: 1490 }, { x: 110, y: 800 }, { x: 2290, y: 800 }, { x: 150, y: 130 }, { x: 2250, y: 130 }, { x: 150, y: 1470 }, { x: 2250, y: 1470 }];
// Arène du Maître du Temps : un cadran suspendu dans le vide. On ne peut pas en tomber (moveCircle).
export const ARENA = 3, DISC = { x: 1200, y: 800, r: 752 };
// La caverne de Gryzzly : même sol rond, avec quatre piliers de pierre. Ils cachent de son rugissement et l'assomment quand il charge.
export const CAVE = 4;
export const MAPS = [
  { key: 'bureau', name: 'Open space', saved: 'le bureau est sauvé', obstacles: office(), lanes: AISLES },
  { key: 'entrepot', name: 'Entrepôt', saved: "l'entrepôt est sauvé", harm: 0.88, obstacles: warehouse(), lanes: LANES },
  { key: 'froid', name: 'Chambre froide', saved: 'la chambre froide est sauvée', harm: 0.88, obstacles: coldRoom(), lanes: [] },
  { key: 'arene', name: 'Le Bureau hors du temps', saved: 'plus personne ne déclare ses heures', arena: true, harm: 1.75, obstacles: Object.assign([], { disc: DISC }), lanes: [] },
  { key: 'caverne', name: 'La caverne de Gryzzly', saved: "l'hiver peut reprendre", arena: true, harm: 1.75, obstacles: Object.assign(cave(), { disc: DISC }), lanes: [] },
];
export const validMap = n => Number.isInteger(n) && n >= 0 && n < MAPS.length ? n : 0;

function office() {
  const list = [];
  for (const x of [390, 810, 1410, 1830])
    for (const y of [380, 610, 910, 1140]) list.push({ kind: 'desk', x, y, w: 180, h: 80 });
  list.push({ kind: 'table', x: 1060, y: 740, w: 280, h: 120 });
  for (const [x, y] of [[670, 400], [1180, 400], [1690, 400], [670, 1160], [1180, 1160], [1690, 1160]])
    list.push({ kind: 'plant', x, y, w: 40, h: 40 });
  list.push({ kind: 'printer', x: 655, y: 770, w: 70, h: 60 });
  list.push({ kind: 'coffee', x: 1675, y: 770, w: 70, h: 60 });
  return list;
}

function cave() { return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => ({ kind: 'pillar', x: DISC.x + u * 270 - 48, y: DISC.y + v * 270 - 48, w: 96, h: 96 })); }

function warehouse() {
  const list = [], put = (kind, x, y, w, h) => list.push({ kind, x, y, w, h });
  // Racks de stockage, avec des allées assez larges pour les plus gros boss.
  for (const [x, y] of [[280, 220], [840, 220], [1400, 220], [280, 440], [840, 440], [1400, 440], [280, 725], [280, 945]]) put('rack', x, y, 400, 80);
  // Une palette en attente face à chaque quai.
  for (const [x, y] of DOCKS.map(x => [x - 36, 1240])) put('pallet', x, y, 72, 72);
  put('forklift', 1560, 735, 110, 70); put('wrapper', 1580, 955, 84, 84);
  // Salle SAV dans l'angle : deux ouvertures dans les murs, deux établis.
  put('wall', 1720, 1060, 200, 24); put('wall', 2080, 1060, 320, 24);
  put('wall', 1720, 1060, 24, 180); put('wall', 1720, 1400, 24, 200);
  put('bench', 1980, 1200, 240, 70); put('bench', 1980, 1420, 240, 70);
  return list;
}

function coldRoom() {
  const list = [], put = (kind, x, y, w, h) => list.push({ kind, x, y, w, h });
  for (const x of [300, 1720]) for (const y of [300, 560, 960, 1220]) put('frozen', x, y, 380, 80);
  for (const x of [880, 1440]) for (const y of [230, 1050]) put('frozen', x, y, 80, 320);
  put('thermal', PRINTER.x - 100, PRINTER.y - 55, 200, 110);
  for (const q of STATIONS) put('station', q.x - 28, q.y - 24, 56, 48);
  // Zombies pris dans la glace.
  for (const [x, y] of [[760, 120], [1576, 120], [790, 768], [1546, 768], [760, 1416], [1576, 1416]]) put('ice', x, y, 64, 64);
  return list;
}

// Allées de l'entrepôt qu'un rack peut barrer en basculant : largeur de l'allée, et les deux racks qui la bordent (numéros des meubles).
const racks = MAPS[1].obstacles.map((f, i) => ({ ...f, i })).filter(f => f.kind === 'rack');
export const GAPS = racks.flatMap(a => racks.filter(b => b.x === a.x && b.y > a.y && b.y - a.y - a.h <= 180 && b.y - a.y - a.h >= 100 && !(a.y === 440)).map(b => ({ x: a.x, y: a.y + a.h, w: a.w, h: b.y - a.y - a.h, racks: [a.i, b.i] })));
// Meubles d'une carte, une fois des allées barrées : les deux racks et ce qui est tombé entre eux ne font plus qu'un bloc. fallen : [allée, rack]…
const known = new Map();
export function solids(map, fallen = []) {
  if (!fallen.length) return MAPS[map].obstacles;
  const key = map + ':' + fallen.map(f => f[0]).sort();
  if (!known.has(key)) {
    const gaps = fallen.map(f => GAPS[f[0]]), gone = new Set(gaps.flatMap(q => q.racks)), all = MAPS[map].obstacles;
    known.set(key, [...all.filter((_, i) => !gone.has(i)), ...gaps.map(q => { const [a, b] = q.racks.map(i => all[i]); return { kind: 'fallen', x: a.x, y: a.y, w: a.w, h: b.y + b.h - a.y }; })]);
  }
  return known.get(key);
}
