// Comment se dessine ce que les armes lancent et posent. Partagé : l'hôte envoie un numéro, le navigateur sait quoi montrer.
// s : prop (objet 3D), zone (cercle au sol), wall (barrière) ; c : couleur ; spin, bob, h : mouvement et hauteur de l'objet ; p : particules ; r : taille de référence.
const L = (s, c, o = {}) => ({ s, c, ...o });
export const LOOKS = {
  // tirs
  staple: L('prop', '#d5dde2'), cup2: L('prop', '#7a4526', { spin: 1 }), chair2: L('prop', '#3d6fb8', { flat: 1, spin: 0.6 }), postit2: L('prop', '#ffe14d'), keycap: L('prop', '#4b5563', { spin: 1 }), mail2: L('prop', '#ffffff'),
  strapclip: L('prop', '#2f3f4c'), pallet2: L('prop', '#b98549', { spin: 0.4 }), plank: L('prop', '#c69a62', { spin: 1 }), snow2: L('prop', '#ffffff', { grow: 1, spin: 1 }), iceshard: L('prop', '#c9f1ff', { trail: '#7fd8ff' }), peas2: L('prop', '#6fce4a', { spin: 1 }), pea: L('prop', '#6fce4a', { flat: 1, spin: 1 }), thermo2: L('prop', '#d8302a', { trail: '#ff8a7d' }),
  cable2: L('prop', '#e07a20', { trail: '#ffb060' }), usb2: L('prop', '#5a6fd8', { spin: 1 }), orb: L('prop', '#5fd0ff', { glow: 1, spark: 1 }), disk2: L('prop', '#aab4bb', { spin: 1.4 }), bottle2: L('prop', '#4fa8e0', { spin: 1 }), wbomb: L('prop', '#2f7fd8', { spin: 1 }), tray2: L('prop', '#c07a30', { spin: 1.2 }), ball2: L('prop', '#e05a8a', { spin: 1 }),
  parcel2: L('prop', '#a9753c', { spin: 0.8 }), tyre2: L('prop', '#2f3338', { flat: 1, spin: 1.2 }), flare2: L('prop', '#ff4a3a', { trail: '#ff8a3a', glow: 1 }), rocket: L('prop', '#2f9e8b', { trail: '#ffb060' }), nitro2: L('prop', '#7a8fe0', { spin: 1 }), needle: L('prop', '#ffd766', { trail: '#ffe9a8' }), arrow2: L('prop', '#5fe0f0', { trail: '#8ff0ff' }), bolt2: L('prop', '#c9f1ff', { trail: '#8fdcf5' }), medkit2: L('prop', '#e8485a', { spin: 0.5 }),
  // objets posés et compagnons
  plant2: L('prop', '#3f9b4f', { bite: 1, r: 95 }), heater2: L('prop', '#ff5a2a', { zone: 0.3, p: '#ff8a3a' }), penguin2: L('prop', '#26323a', { walk: 1 }), robot2: L('prop', '#2f9e5b', { walk: 1 }), pigeon2: L('prop', '#7f8a99', { h: 2.4, bob: 1 }), scooter2: L('prop', '#d04f9a', { walk: 1 }), forklift2: L('prop', '#f0a020', {}), camera2: L('prop', '#39434a', { h: 0.9 }), cone2: L('prop', '#ff7a1f'), clock2: L('prop', '#e04a3a', { shake: 1, zone: 0.2 }), trap2: L('prop', '#6b5a48'), cuckoo2: L('prop', '#8a5a30', { h: 2.2, bob: 1 }), icicle2: L('prop', '#c9f1ff'), table2: L('prop', '#4f7fc4', { zone: 0.35 }), glass2: L('prop', '#d8b060', { zone: 0.35, p: '#ffe2a0' }),
  // zones au sol
  hot: L('zone', '#6b3a1c', { p: '#f1e6da' }), confetti: L('zone', '#d0487f', { p: 'mix', a: 0.12 }), tape2: L('zone', '#d9b25a', { a: 0.75 }), cold2: L('zone', '#8fb4ff', { p: '#e6f4ff', a: 0.35 }), ice2: L('zone', '#aee6ff', { a: 0.6 }), wet: L('zone', '#5fb4e8', { a: 0.5, sign: 1 }), oil2: L('zone', '#15121f', { a: 0.85 }), fire2: L('zone', '#ff6a2a', { p: 'fire', a: 0.4 }), honey2: L('zone', '#f0a820', { a: 0.75 }), warm: L('zone', '#ffd766', { a: 0.16 }), firering: L('ring', '#ff7a2a'), telegraph: L('zone', '#ffffff', { a: 0.28 }),
  // barrières
  icewall2: L('wall', '#aee6ff'), flames: L('wall', '#ff7a2a'), belt2: L('wall', '#59656c'),
};
export const LOOK_LIST = Object.keys(LOOKS), BULLET_FROM = 3, DEVICE_FROM = 8;
export const bulletOf = key => BULLET_FROM + LOOK_LIST.indexOf(key), deviceOf = key => DEVICE_FROM + LOOK_LIST.indexOf(key);
// Couleurs des éclats, des jets et des ondes : l'hôte n'envoie que le numéro.
export const TINTS = ['#ffffff', '#ff8a3a', '#7fd8ff', '#ffe14d', '#6ff0a0', '#ff5a8a', '#b48cff', '#c9a24a', '#5fb4e8', '#d5dde2'];
export const TINT = { white: 0, fire: 1, ice: 2, gold: 3, heal: 4, pink: 5, time: 6, brown: 7, water: 8, steel: 9 };
