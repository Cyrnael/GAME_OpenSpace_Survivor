// Les deux cartes. Même taille, mêmes vagues et mêmes boss : seuls les obstacles et le décor changent.
// harm : dégâts reçus, un peu réduits dans l'entrepôt où les allées laissent moins de place pour fuir.
// Les obstacles arrêtent les personnages, mais on tire par-dessus.
// Allées sans obstacle, pour les chaises à roulettes et le transpalette (traffic.js) : axe suivi, et position sur l'autre axe.
const AISLES = [{ axis: 'x', at: 60 }, { axis: 'x', at: 1540 }, { axis: 'y', at: 230 }, { axis: 'y', at: 550 }, { axis: 'y', at: 1850 }, { axis: 'y', at: 2170 }];
export const LANES = [{ axis: 'x', at: 112 }, { axis: 'x', at: 895 }, { axis: 'y', at: 80 }, { axis: 'y', at: 780 }, { axis: 'y', at: 1300 }];
export const MAPS = [
  { key: 'bureau', name: 'Open space', saved: 'le bureau est sauvé', obstacles: office(), lanes: AISLES },
  { key: 'entrepot', name: 'Entrepôt', saved: "l'entrepôt est sauvé", harm: 0.88, obstacles: warehouse(), lanes: LANES },
];
export const validMap = n => Number.isInteger(n) && n >= 0 && n < MAPS.length ? n : 0;

function office() {
  const list = [];
  for (const x of [300, 800, 1420, 1920])
    for (const y of [260, 560, 960, 1260]) list.push({ kind: 'desk', x, y, w: 180, h: 80 });
  list.push({ kind: 'table', x: 1060, y: 740, w: 280, h: 120 });
  for (const [x, y] of [[120, 120], [2240, 120], [120, 1440], [2240, 1440], [1180, 420], [1180, 1140]])
    list.push({ kind: 'plant', x, y, w: 40, h: 40 });
  list.push({ kind: 'printer', x: 620, y: 770, w: 70, h: 60 });
  list.push({ kind: 'coffee', x: 1710, y: 770, w: 70, h: 60 });
  return list;
}

function warehouse() {
  const list = [], put = (kind, x, y, w, h) => list.push({ kind, x, y, w, h });
  // Racks de stockage, avec des allées assez larges pour les plus gros boss.
  for (const [x, y] of [[280, 220], [840, 220], [1400, 220], [280, 440], [840, 440], [1400, 440], [280, 700], [280, 960]]) put('rack', x, y, 400, 80);
  put('conveyor', 2020, 220, 80, 560);
  // Marchandises en attente devant les quais, sur le mur du bas.
  for (const [x, y] of [[320, 1300], [560, 1240], [840, 1340], [1080, 1220], [1360, 1320]]) put('pallet', x, y, 72, 72);
  put('forklift', 1560, 760, 110, 70);
  // Salle SAV dans l'angle : deux ouvertures dans les murs, deux établis.
  put('wall', 1720, 1060, 200, 24); put('wall', 2080, 1060, 320, 24);
  put('wall', 1720, 1060, 24, 180); put('wall', 1720, 1400, 24, 200);
  put('bench', 1980, 1200, 240, 70); put('bench', 1980, 1420, 240, 70);
  return list;
}
