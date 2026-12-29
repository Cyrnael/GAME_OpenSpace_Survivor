// Les cartes. Les trois premières ont la même taille et les mêmes vagues ; les arènes (arena) n'ont qu'un boss, sur un sol rond (DISC).
// harm : dégâts reçus, un peu réduits dans l'entrepôt où les allées laissent moins de place pour fuir.
// Les obstacles arrêtent les personnages, mais on tire par-dessus.
export const OFFICE = 0;
// Allées sans obstacle, pour le transpalette (traffic.js) : axe suivi, et position sur l'autre axe. Celles des chaises à roulettes sont dans traffic.js.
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
// La salle des serveurs (servers.js), vue à la première personne (fps).
export const SERVERS = 5;
// La tour de bureaux (tour.js), vue de côté (side) : ici, y est la hauteur.
export const TOUR = 6;
// La tournée de livraison (road.js) : le plateau du camion, dont les joueurs ne sortent pas, et le camion entier avec sa cabine.
export const ROUTE = 7, BED = { x: 1000, y: 480, w: 400, h: 640 }, TRUCK = { kind: 'truck', x: 1000, y: 310, w: 400, h: 810 };
// Câbles électriques en travers des allées : d'un bout à l'autre.
export const CABLES = [[530, 200, 660, 215], [340, 240, 390, 370], [860, 440, 810, 570], [420, 440, 450, 570], [1440, 300, 1602, 330], [1672, 560, 1828, 520], [1898, 250, 2058, 280], [2128, 330, 2400, 300],
  [334, 1090, 500, 1120], [570, 1330, 726, 1290], [796, 1090, 956, 1060], [0, 1330, 264, 1300], [1520, 1030, 1570, 1160], [2060, 1030, 2010, 1160], [1560, 1230, 1610, 1360], [2100, 1230, 2070, 1360], [1740, 1190, 1870, 1200],
  [1200, 200, 1200, 420], [1200, 1180, 1200, 1400], [300, 700, 330, 880], [2080, 740, 2050, 900]].map(([x1, y1, x2, y2]) => ({ x1, y1, x2, y2 }));
export const MAPS = [
  { key: 'bureau', name: 'Open space', saved: 'le bureau est sauvé', obstacles: office(), lanes: [] },
  { key: 'entrepot', name: 'Entrepôt', saved: "l'entrepôt est sauvé", harm: 0.88, obstacles: warehouse(), lanes: LANES },
  { key: 'froid', name: 'Chambre froide', saved: 'la chambre froide est sauvée', harm: 0.88, obstacles: coldRoom(), lanes: [] },
  { key: 'arene', name: 'Le Bureau hors du temps', saved: 'plus personne ne déclare ses heures', arena: true, harm: 1.75, obstacles: Object.assign([], { disc: DISC }), lanes: [] },
  { key: 'caverne', name: 'La caverne de Gryzzly', saved: "l'hiver peut reprendre", arena: true, harm: 1.75, obstacles: Object.assign(cave(), { disc: DISC }), lanes: [] },
  { key: 'serveurs', name: 'Salle des serveurs', fps: true, obstacles: serverRoom(), lanes: [] },
  { key: 'tour', name: 'La tour de bureaux', saved: 'la tour est sauvée', side: true, harm: 0.56, tough: 0.78, obstacles: [], lanes: [] },
  { key: 'tournee', name: 'La tournée de livraison', saved: 'la livraison est arrivée', harm: 0.78, obstacles: Object.assign(cargo(), { hull: BED }), lanes: [] },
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

// Deux grandes piles de colis au milieu du plateau, et deux petites près de la cabine et du hayon : de quoi se cacher, sans gêner le passage.
function cargo() { return [['cargo', 1160, 600, 80, 120], ['cargo', 1160, 880, 80, 120], ['boxes', 1040, 560, 40, 80], ['boxes', 1320, 960, 40, 80]].map(([kind, x, y, w, h]) => ({ kind, x, y, w, h })); }

// Quatre quartiers de baies, couchées puis debout, autour d'un pupitre de contrôle. Les climatiseurs sont contre les murs.
function serverRoom() {
  const list = [], put = (kind, x, y, w, h) => list.push({ kind, x, y, w, h });
  for (const y of [170, 370, 570]) { put('server', 200, y, 330, 70); put('server', 660, y, 330, 70); }
  for (const x of [1370, 1602, 1828, 2058]) { put('server', x, 170, 70, 220); put('server', x, 510, 70, 180); }
  for (const x of [264, 500, 726, 956]) { put('server', x, 940, 70, 190); put('server', x, 1240, 70, 220); }
  for (const y of [960, 1160, 1360]) { put('server', 1410, y, 330, 70); put('server', 1870, y, 330, 70); }
  put('console', 1080, 762, 240, 80);
  for (const x of [300, 780, 1500, 1980]) put('clim', x, 0, 130, 50);
  for (const y of [420, 1080]) { put('clim', 0, y, 50, 130); put('clim', 2350, y, 50, 130); }
  for (const [x, y] of [[1150, 520], [1150, 1040], [700, 780], [1640, 780]]) put('ups', x, y, 100, 50);
  return list;
}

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
