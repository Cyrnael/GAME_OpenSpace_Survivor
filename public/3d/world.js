// Affichage 3D : reçoit l'état du jeu à chaque image et le met en scène. Les textes restent dessinés à plat, par-dessus.
import * as T from 'three';
import { SERVER_CAPS } from './duels-serveurs.js';
import { VIRUS } from '../../src/bosses.js';
import { VIRUS as VIRUS_FIGHT } from '../../src/fights-serveurs.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { WORLD, PLAYER, ZOMBIES, ORBIT, DUCK, GIANT, PALLET, BARCODE, DEADZONE, TERMINAL, FIVES, FIVE_S, BONE, COPY, GUARD, GHOST, FIRST_BOSS, terminals, clamp } from '../../src/shared.js';
import { BOSSES, YETI } from '../../src/bosses.js';
import { YETI_FIGHT } from '../../src/yeti.js';
import { HOURS, TASKS } from '../../src/fights.js';
import { DEVICE } from '../../src/devices.js';
import { UP, isUltimate } from '../../src/upgrades.js';
import { JOBS, AURA } from '../../src/jobs.js';
import { MAPS, GAPS, ARENA, CAVE, SERVERS, TOUR } from '../../src/maps.js';
import { RIDE, groups, spotOf } from '../../src/traffic.js';
import { GAG, GAGS, LORRY } from '../../src/gags.js';
import { BELT, TRACKS, slats, crates } from '../../src/belts.js';
import { EVENT, SIGHT, safeArea, inFire } from '../../src/events.js';
import { LAST, HOLO } from '../../src/fights.js';
import { TIP } from '../../src/tips.js';
import { signStage } from './signs.js';
import { relicStage, RELIC_CAPS, palOf, glowOf } from './relics.js';
import { loud } from '../signs2d.js';
import { Kit } from './kit.js';
import { JOINTS, employee, zombie, boss, gun, bruno, baker, duck, storeman, sleeper } from './people.js';
import { prop } from './props.js';
import { buildMap, buildMeeting, buildDepot, carKit, paint, U } from './decor.js';
import { coldStage } from './cold.js';
import { duelStage } from './duels.js';
import { THING } from '../../src/fight-kit.js';
import { reine } from './chiefs.js';
import { buildArena, DIAL } from './arena.js';
import { buildSet, arenaTale } from './story-arene.js';
import { buildCavern, cavernStage, cavernTale } from './cavern.js';
import { serverTale } from './story-serveurs.js';
import { TOWER_CAPS } from './tour-props.js';
import { buildTower, towerStage, frameTower, LANE } from './tour.js';
import { buildServers, sparks, sleeve, grip as grasp } from './servers.js';
import { hourglass } from './master.js';
import { ROUTE_CAPS } from './chiefs-route.js';
import { buildVerge, tripTale } from './story-tournee.js';
import { armStage, ARM_CAPS, HELD_ARMS } from './arms.js';
import { UP as ARM_NO } from '../../src/upgrades.js';
import { TRIP_CAPS, headingOf, saddle, onTrailer } from './chiefs-livraison.js';
import { buildRoad, roadStage, floorAt, LOW, bendOf, lookRear, gunTo } from './road.js';
import { OBJ } from '../../src/drive.js';
import { BARRIER } from '../../src/shared.js';
import { ROUTE } from '../../src/maps.js';
import { MASTER } from '../../src/fights-arene.js';
import { BEAR } from '../../src/fights-caverne.js';
import { SEATS } from '../../src/story.js';
import { buildLift, liftTale } from './story-tour.js';
import { buildFreezer, coldTale } from './story-cold.js';
import { HORDE, DUCK_SIZE, MAN_SIZE } from '../../src/story-depot.js';
import { matter, setLook, sunlight, outline, halo, SHINY } from './look.js';
import { particles } from './particles.js';
import { BASE, FOOT } from '../../src/tour.js';

const TILT = new T.Vector3(0, 27, 21.5).normalize(), FOV = 27, SUN = new T.Vector3(-13, 21, -7);
// Nombre maximal d'exemplaires affichés de chaque objet.
const CAPS = { ...SERVER_CAPS, ...RELIC_CAPS, ...TOWER_CAPS, ...ROUTE_CAPS, ...TRIP_CAPS, ...ARM_CAPS, alarm: 5, alarmOn: 5, stalactite: 60, boulder: 12, burrow: 6, nest: 1, honeypot: 1, lamp: 8, leaflet: 40, chunk: 110, crate: 1, drop: 420, film: 60, label: 200, note: 260, parcel: 90, pda: 70, plane: 60, post: 60, roll: 40, rotor: 100, tomb: 8, trap: 30, truck: 1, seat: 30, page: 170, slat: 260, freight: 260, lorry: 1, spool: 1, goldduck: 2, croissant: 2, pastry: 1, turret: 24, jack: 24, drone: 24, donut: 24, shot0: 90, shot1: 90, shot2: 90, shot3: 90, shot4: 90, shot5: 90, shot6: 90, shot7: 90, cup: 1, shard: 110, sticker: 14, portal: 4, portalOff: 4, probe: 8, battery: 10, star: 40, order: 40, panel: 3, badger: 5, heater: 5, heaterOff: 5, chest: 1, tape: 16, expired: 4, shot8: 90, shot9: 60, shot10: 60, shot11: 60, shot12: 90, shot13: 60, shot14: 90, gate0: 6, gate1: 6, gate2: 6, gateZombie: 6, gateBoss: 3, tie: 1, plug: 1 };
// Axes de l'image des ombres, vue depuis le soleil.
const sunX = new T.Vector3(0, 1, 0).cross(SUN).normalize(), sunY = SUN.clone().normalize().cross(sunX);
const NIGHT = 0.6; // part de lumière qui reste pendant la coupure de courant
const FONT = '"Segoe UI",system-ui,sans-serif';
const yawOf = a => Math.PI / 2 - a; // angle du jeu vers rotation d'un modèle tourné vers +z

const m1 = new T.Matrix4(), m2 = new T.Matrix4(), root = new T.Matrix4(), v1 = new T.Vector3(), v2 = new T.Vector3(), q1 = new T.Quaternion(), e1 = new T.Euler(), one = new T.Vector3(1, 1, 1), col = new T.Color(), WHITE = new T.Color('#fff');

// Vue de côté (la tour) : la hauteur du jeu devient la hauteur de l'image, et la profondeur ne sert plus qu'à ranger les gens.
const FEET = (BASE - FOOT) / U, MID = BASE / U;
export function createWorld(canvas, ground) {
  let side = false, wall = false, deep = 0, laid = false; // side : on dessine la tour ; deep : profondeur du moment ; laid : cercles posés au sol
  const flat3 = v => side ? v.set(v.x, FEET - v.z + v.y, deep) : v;
  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.setPixelRatio(1); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 0.9;
  const env = new T.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture;
  const scene = new T.Scene(), top = new T.PerspectiveCamera(FOV, 1, 3, 140), eyes = new T.PerspectiveCamera(68, 1, 0.05, 80), rear = new T.PerspectiveCamera(42, 1, 3, 170), BACK = new T.Color('#141a2c');
  let cam = top; // vue du dessus, par les yeux du personnage (eyes), ou de derrière le camion (rear)
  let onRoad = false, trailer = null; const low = (x, y) => onRoad && !onTrailer(trailer, x, y) ? floorAt(x, y) : 0; // sur la route, le sol est plus bas que le plateau
  const torch = new T.SpotLight('#fff1d6', 0, 34, 0.58, 0.6, 0.72); torch.visible = false; scene.add(torch, torch.target);
  scene.background = BACK; scene.environment = env;
  const sky = new T.HemisphereLight('#cfe0ff', '#8a6a5a', 0.8), sun = new T.DirectionalLight('#ffe2b4', 3); scene.add(sky, sun, sun.target);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: -30, far: 80 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.035;
  const flashes = [0, 1].map(() => { const l = new T.PointLight('#ff9a3c', 0, 13, 1.7); scene.add(l); return l; });
  const solid = matter(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.58 }), 'figure'), ghostly = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, transparent: true, opacity: 0.5, emissive: '#3b6cff', emissiveIntensity: 0.35 }), glow = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });

  const options = { outline: false, light: false }; let shining; // réglages facultatifs, voir setOptions
  const FX = particles(scene);
  // N'envoie à la carte graphique que les exemplaires affichés.
  const send = (m, n) => { for (const [a, size] of [[m.instanceMatrix, 16], [m.instanceColor, 3]]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * size); } };
  // --- Lots : une seule commande d'affichage pour tous les exemplaires d'une même pièce.
  class Batch {
    constructor(kit, cap, into = scene, skin = solid, figure = false) {
      this.inked = figure && into === scene && skin === solid; this.cap = cap; this.n = 0; this.meshes = [];
      for (const part of ['solid', 'glow']) {
        const geo = kit.build(part); if (!geo) continue;
        const m = new T.InstancedMesh(geo, part === 'solid' ? skin : glow, cap); m.count = 0; m.frustumCulled = false; m.castShadow = m.receiveShadow = part === 'solid' && skin === solid;
        m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.setColorAt(0, WHITE); m.instanceColor.setUsage(T.DynamicDrawUsage); into.add(m); this.meshes.push(m); if (part === 'glow') m.layers.enable(SHINY);
      }
    }
    put(matrix, tint = WHITE) { if (this.n >= this.cap) return; for (const m of this.meshes) { m.setMatrixAt(this.n, matrix); m.setColorAt(this.n, tint); } this.n++; }
    // Position, rotation (ordre YXZ) et taille ; s peut être un nombre ou un vecteur.
    at(x, y, z, rx, ry, rz, s, tint) { this.put(m1.compose(flat3(v1.set(x, y, z)), q1.setFromEuler(e1.set(rx, ry, rz, 'YXZ')), typeof s === 'number' ? v2.setScalar(s) : s), tint); }
    end() {
      // Contour facultatif, fabriqué la première fois qu'il sert.
      if (this.inked && options.outline && this.n && !this.line) { const m = this.meshes.find(m => m.material === solid); if (m) { this.line = outline(m); scene.add(this.line); } else this.inked = false; }
      if (this.line) { this.line.count = this.n; this.line.visible = options.outline && this.n > 0; }
      for (const m of this.meshes) { m.count = this.n; m.visible = this.n > 0; if (this.n) { send(m, this.n); m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } }
      this.n = 0;
    }
  }
  class Crowd { // un personnage articulé, en plusieurs exemplaires
    constructor(fig, cap, into, skin) { this.bones = Object.keys(JOINTS).filter(k => fig[k]).map(k => ({ name: k, joint: (fig.joints ?? JOINTS)[k], batch: new Batch(fig[k], cap, into, skin, true) })); }
    put(x, y, z, yaw, s, { walk = 0, arms, tint, lie = 0, tilt = 0, hand, sit } = {}) {
      root.compose(flat3(v1.set(x, y, z)), q1.setFromEuler(e1.set(lie, yaw, tilt, 'YXZ')), v2.setScalar(s));
      const step = Math.sin(walk) * 0.55, bob = walk ? Math.abs(Math.cos(walk)) * 0.05 : 0;
      for (const { name, joint, batch } of this.bones) {
        const [jx, jy, jz] = joint, left = name.endsWith('L') ? 1 : -1;
        const own = typeof arms === 'object' && arms && name.startsWith('arm') ? arms : null; // angles donnés un par un : l, r, et écart du corps
        const rx = own ? (left > 0 ? own.l : own.r) : name === 'body' ? 0 : name.startsWith('leg') ? (sit ? -1.45 : step * left) : arms === 'hold' ? -1.15 : arms === 'up' ? -2.85 + Math.sin(performance.now() / 60) * 0.2 : arms === 'eat' && left < 0 ? -2.05 : arms === 'point' && left > 0 ? -1.9 + Math.sin(performance.now() / 300) * 0.25 : arms === 'zombie' ? -1.42 + step * left * 0.2 : arms === 'aim' && left < 0 ? -1.5 : step * left * -0.9;
        m2.compose(v1.set(jx, jy + (name.startsWith('leg') ? 0 : bob), jz), q1.setFromEuler(e1.set(rx, 0, name.startsWith('arm') && arms !== 'zombie' ? -left * (own?.wide ?? 0.14) : 0)), one).premultiply(root);
        batch.put(m2, tint);
        if (hand && name === 'armR') hand.put(m1.copy(m2).multiply(GRIP), WHITE);
      }
    }
    end() { for (const b of this.bones) b.batch.end(); }
  }
  const GRIP = new T.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, -0.55, 0.06);
  const made = new Map(), crowd = (key, make, cap, skin) => { if (!made.has(key)) { const fine = cap === 1 && !/^[bg]\d/.test(key); if (fine) Kit.detail(true); const f = make(); Kit.detail(false); made.set(key, new Crowd(f, cap, undefined, skin)); } return made.get(key); }; // les personnages uniques des vidéos, vus de près, ont des formes plus rondes
  // Zombies d'un type donné. style : numéro de la carte, plusieurs types y changent de tenue.
  const horde = (type, n, style) => { const own = style && type < BONE && type !== DUCK && type !== GIANT && type !== PALLET && type !== BARCODE && (style === 2 || type !== FIVES); return type === BONE && n ? crowd('sablier', () => { const k = new Kit(); hourglass(k); return { body: k }; }, 3) : type === COPY && n === VIRUS_FIGHT.mark ? crowd('copie-virus', () => boss(VIRUS), 6) : type === COPY && n > 1 ? chief(MASTER) : type === COPY && n ? crowd('copie-reine', () => reine(true), 6) : type === COPY || type === GHOST ? chief(type === COPY ? 3 : n, type === GHOST) : crowd('z' + type + (type === FIVES ? n % 2 : '') + (own ? 'w' + style : ''), () => zombie(type, n, own ? style : 0), 250); };
  const chief = (n, ghost) => ghost ? crowd('g' + n, () => boss(n), 1, ghostly) : crowd('b' + (FIRST_BOSS + n), () => boss(n), n === 3 ? 1 + HOLO.copies : n === MASTER ? 3 : 1);
  const props = {}, item = (name, cap = CAPS[name]) => props[name] ??= new Batch(prop(name).body, cap);
  const guns = new Batch(gun(), 8);

  // --- Marques au sol et lueurs : petits objets transparents réutilisés d'une image à l'autre.
  const flatGeo = { disc: new T.CircleGeometry(1, 48), thin: new T.RingGeometry(0.975, 1, 72), ring: new T.RingGeometry(0.93, 1, 56), thick: new T.RingGeometry(0.82, 1, 40), square: new T.PlaneGeometry(2, 2) };
  { const seg = []; for (let i = 0; i < 24; i++) { const g = new T.RingGeometry(0.955, 1, 4, 1, i * Math.PI / 12, Math.PI / 21).toNonIndexed(); seg.push(...g.attributes.position.array); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(seg, 3)); flatGeo.dash = g; }
  for (const g of Object.values(flatGeo)) g.rotateX(-Math.PI / 2);
  let stage; // animations de la chambre froide, créées plus bas
  const chevron = new T.ShapeGeometry(new T.Shape([[-1, -0.5], [0, 0.5], [1, -0.5], [1, 0.1], [0, 1.1], [-1, 0.1]].map(([x, y]) => new T.Vector2(x, y)))).rotateX(Math.PI / 2); chevron.scale(-1, 1, 1);
  // Deux réserves, avec et sans texture : changer la texture d'un matériau à chaque image coûte cher.
  const plain = [], printed = [], fresh = pool => { const m = new T.Mesh(flatGeo.disc, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })); scene.add(m); pool.push(m); return m; };
  let used = 0, taken = [0, 0];
  function mark(shape, x, y, r, color, opacity, h = 0.03, turn = 0, map = null, add = false) {
    if (opacity <= 0.01) return; const kind = map ? 1 : 0, pool = kind ? printed : plain, m = pool[taken[kind]] ?? fresh(pool); used++; taken[kind]++;
    m.visible = true; m.geometry = typeof shape === 'string' ? flatGeo[shape] : shape; if (side) { const lying = laid && r <= 90; m.rotation.set(lying ? 0 : Math.PI / 2, turn, 0); m.position.set(x / U, lying ? FEET - y / U + h + used * 0.0004 : MID - y / U, lying ? deep : deep - 0.3 + used * 0.0004); } else { m.rotation.set(0, turn, 0); m.position.set(x / U, h + low(x, y) + used * 0.0004, y / U); } m.scale.set(r / U, 1, r / U);
    m.material.color.set(color); m.material.opacity = opacity; if (m.material.map !== map) { m.material.map = map; m.material.needsUpdate = true; } m.material.blending = add ? T.AdditiveBlending : T.NormalBlending; m.renderOrder = used; return m;
  }
  const tube = new T.CylinderGeometry(1, 1, 1, 7, 1, true), ray = opacity => { const m = new T.InstancedMesh(tube, new T.MeshBasicMaterial({ transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }), 700); m.frustumCulled = false; m.setColorAt(0, WHITE); scene.add(m); return { m, n: 0 }; };
  const cores = ray(1), halos = ray(0.5), UPV = new T.Vector3(0, 1, 0), pa = new T.Vector3(), pb = new T.Vector3();
  function beam(ax, ah, ay, bx, bh, by, w, color, core = '#ffffff') {
    flat3(pa.set(ax / U, ah + low(ax, ay), ay / U)); flat3(pb.set(bx / U, bh + low(bx, by), by / U)); const len = pa.distanceTo(pb); if (len < 0.01) return;
    q1.setFromUnitVectors(UPV, v1.copy(pb).sub(pa).divideScalar(len)); pa.lerp(pb, 0.5);
    for (const [r, k, c] of [[halos, w, color], [cores, w * 0.36, core]]) if (r.n < 700) { r.m.setMatrixAt(r.n, m1.compose(pa, q1, v2.set(k, len, k))); r.m.setColorAt(r.n, col.set(c)); r.n++; }
  }
  // Boules de feu et fumée des explosions
  const heat = document.createElement('canvas'); heat.width = heat.height = 64;
  { const g = heat.getContext('2d'), r = g.createRadialGradient(28, 24, 2, 32, 32, 34); r.addColorStop(0, '#ffffff'); r.addColorStop(0.45, '#ffe9c4'); r.addColorStop(1, '#a8583c'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }
  const heatMap = new T.CanvasTexture(heat); heatMap.colorSpace = T.SRGBColorSpace;
  const fire = new T.InstancedMesh(new T.IcosahedronGeometry(1, 2), new T.MeshMatcapMaterial({ matcap: heatMap, toneMapped: false }), 420); fire.frustumCulled = false; fire.setColorAt(0, WHITE); scene.add(fire);
  let fires = 0, booms = [];
  const puff = (x, h, y, r, c) => { if (FX.puff(x, h, y, r, c) || fires >= 420 || r <= 0) return; fire.setMatrixAt(fires, m1.compose(flat3(v1.set(x / U, h, y / U)), q1.identity(), v2.setScalar(r))); fire.setColorAt(fires++, col.set(c)); };

  // Vapeur blanche : la tasse du vrai Samuel, ou celle qu'il laisse en partant.
  const wisps = (x, y, h, tall, r, now) => { for (let j = 0; j < 8; j++) { const f = (now / 1700 + j / 8) % 1; FX.smoke.put(x + Math.sin(j * 4 + now / 280) * 9 * f, h + f * tall, y, r * 1.5 * Math.sin(Math.sqrt(f) * Math.PI) + 0.02, '#ffffff', 0.55, f * 0.3, 0, 0, j * 0.21); } };

  // --- Incendie : un tapis de braises animé, percé de la zone encore épargnée, et des flammes en volume.
  const blaze = new T.Mesh(new T.PlaneGeometry(WORLD.w / U, WORLD.h / U).rotateX(-Math.PI / 2).translate(WORLD.w / U / 2, 0.05, WORLD.h / U / 2), new T.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, uniforms: { t: { value: 0 }, lo: { value: new T.Vector2() }, hi: { value: new T.Vector2() }, c: { value: 0 }, dark: { value: 0 } },
    vertexShader: 'varying vec2 p; void main() { p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 p; uniform float t, c, dark; uniform vec2 lo, hi;
      float h(vec2 q) { return fract(sin(dot(q, vec2(12.99, 78.23))) * 43758.5); }
      float n(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        float d = length(p - clamp(p, lo + c, hi - c)) - c; if (d < 0.0) discard;
        float w = n(p * 1.3 + vec2(0.0, t)) * 0.6 + n(p * 3.1 - vec2(t * 0.7, t)) * 0.4, rim = 1.0 - smoothstep(0.0, 0.5, d);
        vec3 k = mix(vec3(0.16, 0.03, 0.02), vec3(1.0, 0.33, 0.05), smoothstep(0.3, 0.75, w)); k = mix(k, vec3(1.0, 0.85, 0.35), max(rim, smoothstep(0.72, 0.95, w)));
        k = mix(k, vec3(k.r * 0.55 + k.b * 0.4, k.g * 0.35, k.r * 0.95), dark); gl_FragColor = vec4(k, 0.82); }`,
  })); blaze.visible = false; blaze.frustumCulled = false; scene.add(blaze);
  // Une touffe de trois langues de feu, penchées chacune de leur côté.
  const tongue = mergeGeometries([[0, 0, 1, 0.1], [0.26, 0.12, 0.62, -0.32], [-0.24, 0.16, 0.5, 0.36]].map(([x, z, s, lean]) => new T.LatheGeometry([[0, 0], [0.24, 0.04], [0.3, 0.22], [0.2, 0.7], [0.1, 1.2], [0, 1.8]].map(([u, v]) => new T.Vector2(u, v)), 6).rotateZ(lean).scale(s, s, s).translate(x, 0, z)));
  { const y = tongue.attributes.position, c = []; for (let i = 0; i < y.count; i++) { col.set('#fff0a0').lerp(new T.Color('#ff8a14'), clamp(y.getY(i) / 0.55, 0, 1)).lerp(new T.Color('#f0300a'), clamp((y.getY(i) - 0.5) / 0.9, 0, 1)); c.push(col.r, col.g, col.b); } tongue.setAttribute('color', new T.Float32BufferAttribute(c, 3)); }
  const wisp = tongue.clone(); { const c = wisp.attributes.color; for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * 0.5 + c.getZ(i) * 0.4, c.getY(i) * 0.4, c.getX(i)); } // flammes violettes du dernier boss
  const FLAMES = 700, flames = new T.InstancedMesh(tongue, glow, FLAMES); flames.frustumCulled = false; flames.visible = false; flames.setColorAt(0, WHITE); scene.add(flames);
  function burn(x, y, r, k, view, now, dark = false) {
    flames.geometry = dark ? wisp : tongue; blaze.material.uniforms.dark.value = dark ? 1 : 0;
    const a = safeArea(x, y, r, k), u = blaze.material.uniforms, step = level === 0 ? 84 : 58; let n = 0;
    blaze.visible = k > 0; u.t.value = now / 700 % 1000; u.lo.value.set(a.l / U, a.t / U); u.hi.value.set(a.r / U, a.b / U); u.c.value = a.c / U;
    const x0 = Math.max(0, Math.floor((view.x - view.vw * 0.75) / step)), x1 = Math.min(WORLD.w / step, (view.x + view.vw * 0.75) / step), y0 = Math.max(0, Math.floor((view.y - view.vh) / step)), y1 = Math.min(WORLD.h / step, (view.y + view.vh * 0.8) / step);
    for (let i = x0; i < x1; i++) for (let j = y0; j < y1 && n < FLAMES; j++) {
      const s = Math.abs(Math.sin(i * 12.9 + j * 78.2) * 437.5) % 1, fx = (i + 0.2 + s * 0.6) * step, fy = (j + 0.2 + (s * 7 % 1) * 0.6) * step; if (fx > WORLD.w || fy > WORLD.h || !inFire(a, fx, fy)) continue;
      const beat = Math.sin(now / 110 + s * 40), g = 0.65 + s * 0.6;
      flames.setMatrixAt(n, m1.compose(v1.set(fx / U, 0, fy / U), q1.setFromEuler(e1.set(beat * 0.08, s * 6, Math.sin(now / 170 + s * 20) * 0.14)), v2.set(g, g * (0.85 + beat * 0.22), g))); flames.setColorAt(n++, WHITE);
    }
    flames.count = n; flames.visible = n > 0; if (n) { send(flames, n); flames.instanceMatrix.needsUpdate = flames.instanceColor.needsUpdate = true; }
  }

  // --- Textures dessinées : QR codes et point de rassemblement
  const drawn = (n, fn) => { const c = document.createElement('canvas'); c.width = c.height = n; fn(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
  const codes = [1, 2, 3].map(id => drawn(170, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 170, 170); g.fillStyle = '#14181b'; for (let u = 0; u < 17; u++) for (let v = 0; v < 17; v++) { const cu = u > 11 ? u - 12 : u, cv = v > 11 ? v - 12 : v, eye = cu < 6 && cv < 6 && (u < 6 || v < 6) && !(u > 5 && u < 12) && !(v > 5 && v < 12), h = Math.sin(u * 12.9898 + v * 78.233 + id) * 43758.5; if (eye ? cu < 5 && cv < 5 && (cu % 4 === 0 || cv % 4 === 0 || (cu === 2 && cv === 2)) : h - Math.floor(h) < 0.48) g.fillRect(u * 10, v * 10, 10, 10); } }));
  const meet = drawn(256, g => { g.fillStyle = '#12a05a'; g.beginPath(); g.roundRect(4, 4, 248, 248, 26); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 9; g.strokeRect(22, 22, 212, 212); g.fillStyle = '#fff'; for (const [u, v] of [[-34, 6], [34, 6], [0, 22]]) { g.beginPath(); g.arc(128 + u, 92 + v, 16, 0, 7); g.fill(); g.beginPath(); g.roundRect(110 + u, 112 + v, 36, 46, 12); g.fill(); } for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.moveTo(128 + a * 58, 128 + b * 58); g.lineTo(128 + a * 94, 128 + b * 66); g.lineTo(128 + a * 66, 128 + b * 94); g.fill(); } });
  const fans = new Map(), fan = half => { if (!fans.has(half)) fans.set(half, new T.CircleGeometry(1, 20, -half, half * 2).rotateX(-Math.PI / 2)); return fans.get(half); };

  // --- Cartes, construites à la première utilisation
  const maps = [];
  const mapAt = i => maps[i] ??= (() => { const m = i === ARENA ? buildArena() : i === CAVE ? buildCavern() : i === SERVERS ? buildServers() : i === TOUR ? buildTower() : i === ROUTE ? buildRoad() : buildMap(MAPS[i], ground[MAPS[i].key]); m.visible = false; scene.add(m); return m; })();

  const place = (m, x, z) => m.position.set(x, 0, z), CHILL = new T.Color('#86a8ff'); // une introduction peut emprunter une carte : elle retrouve sa place ici
  let power = 1, frozen = 0, flow = 0, hush = 1, level = 2, W = 1, H = 1, scale = 1, night = 1, unit = 30, sharp = 1;
  const yaws = new Map();
  function setQuality(n) {
    level = n; const s = n === 2 ? 2048 : 1024; sun.castShadow = n > 0;
    if (sun.shadow.mapSize.x !== s) { sun.shadow.mapSize.set(s, s); sun.shadow.map?.dispose(); sun.shadow.map = null; }
    setLook({ grain: n > 0, sun: options.light && n > 0 }); W = 0; // force un nouveau calcul de la taille
  }
  // Réglages facultatifs du joueur : contour des personnages (avec son reflet) et lumières (halos, soleil par les fenêtres).
  function setOptions(o) { Object.assign(options, o); setLook({ rim: options.outline, sun: options.light && level > 0 }); }
  // Un boss vaincu disparaît dans un nuage de poussière.
  const dust = (x, y, r) => booms.push({ x, y, r, t: 0, dust: true });
  const setSharp = k => { sharp = k; W = 0; }; // finesse de l'image, baissée un peu avant de retirer quoi que ce soit
  const renew = () => { W = 0; }; // surface d'affichage refaite à la prochaine image
  function resize(w, h, dpr) {
    // Nombre de points plafonné : un écran 4K ne doit pas demander quatre fois plus de travail.
    const k = Math.min(level === 2 ? Math.min(dpr, 1.5) : level === 1 ? 1 : 0.75, Math.sqrt([0.75e6, 1.5e6, 2.6e6][level] / (w * h))) * sharp;
    if (w === W && h === H && k === scale) return;
    W = w; H = h; scale = k; R.setSize(Math.round(w * k), Math.round(h * k), false); for (const c of [top, eyes, rear]) { c.aspect = w / h; c.updateProjectionMatrix(); }
  }
  // Point du jeu vers pixels de la page. h : hauteur au-dessus du sol.
  const project = (x, y, h = 0) => { (wall ? v1.set(x / U, FEET - y / U + h, LANE.team) : v1.set(x / U, h, y / U)).project(cam); return [(v1.x + 1) * W / 2, (1 - v1.y) * H / 2]; };
  function look(eye) {
    if (side) { unit = frameTower(cam, sun, W, H, eye); return { x: 1200, y: 975, vw: 4000, vh: 4000 }; }
    const zoom = clamp(Math.max(W / 1350, H / 800), 0.6, 1.5), vw = W / zoom, vh = H / zoom;
    const { x, y } = eye; // le personnage reste au centre, même contre un mur
    const d = vh / U / (2 * Math.tan(FOV * Math.PI / 360)) * 0.94; unit = H / (2 * Math.tan(FOV * Math.PI / 360) * d);
    cam.position.set(x / U, 0.9, y / U).addScaledVector(TILT, d); cam.lookAt(x / U, 0.9, y / U); cam.updateMatrixWorld();
    // Le soleil suit la caméra par pas d'un point exact de l'image des ombres : sinon leurs bords tremblent quand on marche.
    const texel = 52 / sun.shadow.mapSize.x, across = v1.set(x / U, 0, y / U).dot(sunX), along = v1.dot(sunY);
    sun.target.position.set(0, 0, 0).addScaledVector(sunX, Math.round(across / texel) * texel).addScaledVector(sunY, Math.round(along / texel) * texel); sun.position.copy(sun.target.position).add(SUN);
    return { x, y, vw, vh };
  }
  // De derrière le camion : tout le plateau tient dans l'image.
  let leaning = 0, slide = 0, wheelman = 0, aside = 0, rush = 0, jolt = 0; // le camion penche du côté où l'équipe se met, quand il faut éviter les herses
  function lookBack(eye, rd, now, lean = 0, n = 0, me = -1) { // slide : la vue glisse vers l'arrière pour la dépanneuse, vers l'avant pour le péage
    slide += ((n === 34 ? 3.4 : n === 35 ? -1.8 : 0) - slide) * 0.06;    leaning += (lean - leaning) * 0.12;
    const go = rd ? rd[1] / 100 : 1, k = bendOf(rd?.[4]) / 0.0085, z = 19; const d = rd?.[6], ease = (a, b, v) => a + (b - a) * v; // au volant, la vue avance ; elle penche dans les virages, recule en turbo et saute dans les bosses
    wheelman = ease(wheelman, d?.[0] === me ? 1 : 0, 0.06); aside = ease(aside, (d?.[2] ?? 0) / 470, 0.12); rush = ease(rush, Math.max(0, go - 1), 0.06); jolt *= 0.9; const off = d && Math.abs(d[1]) > 576 ? 0.06 : 0;
    unit = lookRear(rear, eye, W, H, Math.sin(now / 90) * 0.012 * go + Math.sin(now / 21) * (jolt + off * go), k * 0.035 + leaning * 0.05 + aside * 0.035, slide, { wheel: wheelman, side: aside * 1.5, rush: rush * 9 });
    const texel = 52 / sun.shadow.mapSize.x, across = v1.set(30, 0, z).dot(sunX), along = v1.dot(sunY); sun.target.position.set(0, 0, 0).addScaledVector(sunX, Math.round(across / texel) * texel).addScaledVector(sunY, Math.round(along / texel) * texel); sun.position.copy(sun.target.position).add(SUN);
    return { x: 1200, y: 800, vw: 3400, vh: 2400 };
  }
  // Vue à la première personne. eye : place du joueur ; f : regard (yaw, pitch), hauteur, roulis.
  const DAY = new T.Color('#b5dcf2'), HAZE = new T.Fog('#b5dcf2', 60, 118), FOG = new T.Fog('#070b16', 12, 58), DIM = new T.Color('#04060c'), LIT = new T.Color('#1b2536'), ahead = new T.Vector3();
  function lookFirst(eye, f) {
    // Collé à soi, un personnage remplirait l'écran : il est dessiné un peu plus loin, dans la même direction.
    const push = (x, y) => { const dx = x - eye.x, dy = y - eye.y, d = Math.hypot(dx, dy) || 1, k = Math.max(d, 38 + d * 0.45) / d; return d > 69 ? [x, y] : [eye.x + dx * k, eye.y + dy * k]; };
    const c = Math.cos(f.yaw), s = Math.sin(f.yaw); ahead.set(c * Math.cos(f.pitch), Math.sin(f.pitch), s * Math.cos(f.pitch));
    cam.position.set(eye.x / U, f.h, eye.y / U); cam.up.set(0, 1, 0); cam.lookAt(v1.copy(cam.position).add(ahead)); if (f.roll) cam.rotateZ(f.roll); cam.updateMatrixWorld(); unit = 34;
    const texel = 52 / sun.shadow.mapSize.x, tx = eye.x / U + c * 11, tz = eye.y / U + s * 11, across = v1.set(tx, 0, tz).dot(sunX), along = v1.dot(sunY);
    sun.target.position.set(0, 0, 0).addScaledVector(sunX, Math.round(across / texel) * texel).addScaledVector(sunY, Math.round(along / texel) * texel); sun.position.copy(sun.target.position).add(SUN);
    torch.position.copy(cam.position).addScaledVector(ahead, 0.55); torch.position.y -= 0.12; torch.target.position.copy(cam.position).addScaledVector(ahead, 6); torch.target.updateMatrixWorld();
    // vw et vh : assez larges pour ne rien couper ; sees écarte ce qui est derrière soi.
    return { x: eye.x, y: eye.y, vw: 3400, vh: 2000, sees: (x, y) => (x - eye.x) * c + (y - eye.y) * s > -90, push };
  }
  // Point du jeu vers l'écran : [x, y, pixels par unité, distance], ou rien s'il est derrière soi.
  const spot = (x, y, h = 0) => { v1.set(x / U, h, y / U).applyMatrix4(cam.matrixWorldInverse); const d = -v1.z; if (d < 0.3) return null; v1.applyMatrix4(cam.projectionMatrix); return [(v1.x + 1) * W / 2, (1 - v1.y) * H / 2, H / (2 * Math.tan(eyes.fov * Math.PI / 360) * d), d]; };
  // Lampes des collègues pendant une panne : un cône de lumière, sans calcul d'éclairage.
  const cones = Array.from({ length: 8 }, () => { const m = new T.Mesh(new T.ConeGeometry(1.7, 6.5, 20, 1, true).translate(0, -3.25, 0).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffe9bf', transparent: true, opacity: 0.045, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false })); m.visible = false; scene.add(m); return m; });
  Kit.detail(true); const arm = new Batch(sleeve(), 1), hand = new Batch(grasp(), 1), helds = Object.entries(HELD_ARMS).map(([k, make]) => { const kit = new Kit(); make(kit); return [ARM_NO[k], new Batch(kit, 1)]; }); Kit.detail(false); // toujours en gros plan
  const flashlight = new Batch(prop('lamp').body, 1);
  // L'arme tenue, en bas à droite de l'image ; elle balance avec les pas et recule à chaque tir.
  function hold(s, f) {
    const p = s.b?.P.get(s.me); if (!p?.[4] || f.hide !== s.me) return;
    const sway = f.still ? 0 : 1, x = 0.17 + Math.sin(f.bob) * 0.008 * sway, y = -0.155 - Math.abs(Math.cos(f.bob)) * 0.01 * sway - (f.off ? 0.09 : 0), z = -0.34 + f.kick * 0.035;
    m1.compose(v1.set(x, y, z), q1.setFromEuler(e1.set(0.03 + f.kick * 0.09 + (f.off ? -0.5 : 0), Math.PI + 0.06, 0, 'YXZ')), v2.setScalar(0.36)).premultiply(cam.matrixWorld);
    const [, mine] = helds.reduce((b, [i, h]) => (p[9]?.[i] ?? 0) > b[0] ? [p[9][i], h] : b, [0, hand]); if (mine !== hand) m1.scale(v2.setScalar(0.78)); mine.put(m1); if (mine !== hand) m1.scale(v2.setScalar(1 / 0.78)); arm.put(m1, col.set(s.roster.get(s.me)?.color ?? '#999999'));
    if (f.kick > 0.75) { v1.set(x, y + 0.02, z - 0.2).applyMatrix4(cam.matrixWorld); puff(v1.x * U, v1.y, v1.z * U, 0.018 + Math.random() * 0.012, '#ffd27a'); light(0, v1.x * U, v1.z * U, '#ffc47a', 9); }
  }
  const turn = (key, goal, dt) => { const old = yaws.get(key) ?? goal, d = Math.atan2(Math.sin(goal - old), Math.cos(goal - old)), y = old + d * Math.min(1, dt * 12); yaws.set(key, y); return y; };
  const facing = dx => dx < 0 ? -1.12 : 1.12, along = a => side ? [a, Math.PI / 2] : [0, yawOf(a)]; // de profil, un peu tourné vers nous ; angle d'un projectile
  const nearest = (ps, x, y) => { let best = null, bd = Infinity; for (const p of ps) { const d = (p[1] - x) ** 2 + (p[2] - y) ** 2; if (p[4] && d < bd) { bd = d; best = p; } } return best; };

  // Tapis des convoyeurs et leurs caisses, seulement ce qui est à l'écran.
  function belts({ belt: [off, speed], view, now }) {
    const seen = (x, y) => Math.abs(x - view.x) < view.vw * 0.75 + 80 && y > view.y - view.vh * 1.05 - 80 && y < view.y + view.vh * 0.8 + 80, mad = speed > BELT.speed * 1.5, tint = mad ? col.set('#ffb09a') : WHITE;
    for (const p of slats(off)) { if (seen(p.x, p.y)) item('slat').at(p.x / U, 0, p.y / U, 0, Math.atan2(p.dx, p.dy), 0, v2.set(1, 1, p.len / U), tint); }
    for (const b of crates(off)) if (seen(b.x, b.y)) item('freight').at(b.x / U, 0.02 + (mad ? Math.abs(Math.sin(now / 45 + b.k)) * 0.12 : 0), b.y / U, 0, Math.atan2(b.dx, b.dy) + (mad ? Math.sin(now / 60 + b.k) * 0.15 : 0), 0, 0.92 + (b.k & 1) * 0.12);
  }
  const style = map => map === SERVERS || map === TOUR ? 0 : map === ROUTE ? 1 : map; // tenue des zombies : sur la route, celle de l'entrepôt
  // Assis sur une chaise lancée ?
  const seated = (s, x, y) => { if (s.map !== 0 || s.ride?.[4] !== RIDE.go) return false; const [axis, , u] = s.ride, along = axis ? 'y' : 'x'; return groups(0, along).some(q => Math.abs((axis ? y : x) - spotOf(q, along, u)) < 9 && q.seats.some(v => Math.abs((axis ? x : y) - v) < 6)); };
  function zombies(s, view) {
    const { b, a, k, now, dt, at } = s, heads = [];
    for (const e of b.z) {
      if (e[3] === COPY && e[6] === VIRUS_FIGHT.mark && (now + e[0] * 377) % 1050 < 85) continue; // une copie du virus grésille
      let [x, y] = at(a.Z, e); if (view.push) [x, y] = view.push(x, y); if (view.sees && !view.sees(x, y) || Math.abs(x - view.x) > view.vw * 0.75 + 120 || y < view.y - view.vh * 1.05 - 120 || y > view.y + view.vh * 0.8 + 120) continue;
      const [id, , , type, hp, state, n] = e, t = ZOMBIES[type], big = type >= FIRST_BOSS, old = a.Z.get(id), p = nearest(b.p, x, y);
      const post = big && s.ft?.[7]?.find(q => q[1] === THING.beam || q[1] === THING.lane || q[1] === THING.claw || q[1] === THING.disk), rolling = big && state === 14 && old && Math.hypot(e[1] - old[1], e[2] - old[2]) > 1; // il regarde là où va sa lampe ou sa charge
      const trip = type - FIRST_BOSS >= 32, moved = trip ? headingOf(type - FIRST_BOSS, x) : post ? yawOf(post[5]) : rolling ? Math.atan2(e[1] - old[1], e[2] - old[2]) : (type === FIVES || state === 30) && old && Math.hypot(e[1] - old[1], e[2] - old[2]) > 1 ? Math.atan2(e[1] - old[1], e[2] - old[2]) : p ? Math.atan2(p[1] - x, p[2] - y) : 0;
      const face = turn(id, side ? facing(big && state === 14 ? 1200 - x : p ? p[1] - x : 1) : moved, dt); if (side) deep = big ? LANE.boss : LANE.foes + id % 7 * 0.07; const size = type > FIRST_BOSS + BEAR || type === COPY && n === VIRUS_FIGHT.mark ? (type === COPY ? BOSSES[VIRUS].r : t.r) / 14.1 * 0.78 : big ? t.r / 14.1 * (n && type === FIRST_BOSS + 4 ? LAST.size : type === FIRST_BOSS + YETI ? 1 - YETI_FIGHT.small * (s.ft?.[6]?.[0] ?? 0) / 100 : type > FIRST_BOSS + YETI && type < FIRST_BOSS + MASTER ? 1 + (s.ft?.[6]?.[0] ?? 0) / 100 : 1) : type === COPY && n > 1 ? ZOMBIES[FIRST_BOSS + MASTER].r / 14.1 : type === COPY || type === GHOST ? t.r / 14.1 : type === BONE ? 1.15 : type === DUCK || type === GIANT ? t.r / 12 : type === PALLET ? t.r / 17 : t.r / 14;
      if (s.hits?.dead(id)) continue; const hit = s.hits?.react(id, now, x, y, face), yaw = face + (hit?.twist ?? 0);
      if (type === BONE) { horde(type, n).put(x / U, 0, y / U, id * 1.7, size, { tint: hp < 100 ? col.set('#ffffff').lerp(new T.Color('#ff9a80'), 0.5 - hp / 200) : WHITE }); heads.push({ x, y, type, hp, size, n, state, yaw: 0 }); mark('ring', x, y, n ? 36 : 30, n ? '#ffb53a' : '#fff3cf', n ? 1 : 0.7, 0.04); if (n) { light(0, x, y, '#ffb53a', 25); beam(x, 2.2, y, x, 6, y, 0.12, '#ffb53a', '#fff0c0'); } continue; }
      const doze = big && type === FIRST_BOSS + BEAR && state === 5, kind = doze ? crowd('gryzzly-dort', () => sleeper(), 1) : big ? chief(type - FIRST_BOSS, type === FIRST_BOSS + 22) : horde(type, n, style(s.map));
      if (type === BARRIER) { y -= 150 * (1 - (s.rd?.[4]?.[1] ?? 0) / 1000); kind.put(x / U, LOW, y / U, 0, 1 + 0.02 * Math.sin(now / 90)); mark('ring', x, y, 120, '#ff5a3c', 0.8, 0.05); heads.push({ x, y, type, hp, size: 1.25, n, state, yaw: 0 }); continue; }
      if (big && state === 22) { duels.stare(x, y, size, face, now); heads.push({ x, y, type, hp, size, n, state, yaw: face }); continue; } // le fantôme, invisible : deux yeux dans le noir
      const sat = seated(s, x, y);
      const held = state === 2 || state === 10 || state === 11 || state === 18 && !big, off = state === 4, shake = state === 10 ? Math.sin(now / 30 + id) * 0.05 : state === 1 ? Math.sin(now / 18) * 0.12 : 0;
      kind.put(x / U + shake + (hit?.dx ?? 0), doze ? 0.25 : sat ? 0.42 : off ? 0.3 : state === 31 ? 0.75 : type === DUCK || type === GIANT ? Math.abs(Math.sin(now / (type === GIANT ? 170 : 90) + id)) * (type === GIANT ? 0.4 : 0.12) : low(x, y) + (trip ? saddle(type - FIRST_BOSS) * size + Math.sin(now / 45) * 0.03 : 0), y / U + (side ? 0 : hit?.dy ?? 0), doze ? 0 : yaw, doze ? size * (0.84 + 0.012 * Math.sin(now / 700)) : size, { walk: trip || held || off || sat || state === 5 || state === 7 || state >= 12 && state < 30 ? 0.01 : state === 31 ? now / 45 : now / (big ? 160 : 130) + id, arms: state === 5 || state === 12 ? undefined : state === 21 || state === 31 || big && (state === 18 || state === 19 || state === 20) ? 'up' : state === 13 || state === 17 ? 'hold' : state === 15 ? RADIO : 'zombie', lie: (hit?.lie ?? 0) + (off ? -1.4 : state === 21 ? 0.3 : state === 31 ? -1.1 : doze ? 0 : state === 5 ? 0.24 + Math.sin(now / 700) * 0.05 : state === 7 ? 0.35 + Math.sin(now / 70) * 0.1 : state === 14 ? 0.5 : state === 13 ? 0.16 : state === 20 ? -0.2 + Math.sin(now / 40) * 0.02 : state === 16 ? -0.12 + Math.sin(now / 50) * 0.02 : state === 17 ? 0.3 + Math.sin(now / 110) * 0.12 : 0), tilt: (hit?.tilt ?? 0) + (held || off || doze ? 0 : state === 12 ? Math.sin(now / 240) * 0.2 : Math.sin(now / 260 + id) * 0.05), tint: hit?.tint ? col.setRGB(...hit.tint) : state === 21 ? col.set('#ffc2b0') : state === 10 ? WHITE : state === 18 && !big ? col.set('#8fb0ff') : held ? col.set('#a9d8ff') : state === 3 ? col.set('#d0ecff') : state === 1 || state === 9 && now % 300 < 150 ? col.set(type === FIRST_BOSS + YETI ? '#8fd0ff' : '#ffb0a0') : off ? col.set('#8a93a0') : state === 8 ? col.set(now % 160 < 80 ? '#7fe9ff' : '#dffaff') : state === 5 ? col.set('#aab4d8') : WHITE });
      if (hit?.tags && !big && !off) stickers(id, x, y, yaw, size, hit.tags, (hit?.lie ?? 0) + (state === 21 ? 0.3 : 0));
      if (type >= COPY) extras(s, { id, x, y, type, state, n, size, yaw, r: t.r });
      if (state === 30) relics.pirate(x, y, size, now);
      if (state === 11) stage.ice(x, y, yaw, size * 0.92); else if (state === 10) mark('ring', x, y, 26 * size, '#ffd21f', 0.9, 0.09);
      if (state === 33) for (let j = 0; j < 3; j++) { const f = (now / 420 + j / 3 + id * 0.3) % 1; puff(x + Math.sin(j * 2.4 + id) * 13, 0.5 + f * 1.7 * size, y + Math.cos(j * 2.4 + id) * 10, 0.2 * (1 - f), j % 2 ? '#ffc04a' : '#ff7a2a'); }
      if (state === 34) for (let j = 0; j < 3; j++) { const t = now / 240 + j * 2.09 + id; item('star').at((x + Math.cos(t) * 14 * size) / U, size * 2.05, (y + Math.sin(t) * 14 * size) / U, 0, now / 200, 0, 0.4); }
      if (state === 2) item('film').at(x / U, 0, y / U, 0, yaw, 0, size);
      if (type === GIANT) { mark('ring', x, y, t.r * 1.5, '#ffd23f', 0.8, 0.04); if (state === 1) mark('disc', x, y, t.r * 1.5, '#ff4a30', 0.4, 0.04); }
      if (big) mark('ring', x, y, t.r * 1.5, BOSSES[type - FIRST_BOSS].color, 0.8, 0.04);
      heads.push({ x, y, type, hp, size, n, state, yaw });
    }
    return heads;
  }
  // Étiquettes restées collées sur la poitrine d'un zombie touché au pistolet.
  function stickers(id, x, y, yaw, size, n, lie) {
    for (let j = 0; j < n; j++) { const u = (hashed(id, j) - 0.5) * 0.42, h = 1.02 + hashed(j, id) * 0.36, f = 0.31 + j * 0.006 + h * Math.sin(lie) * 0.9; item('label').at((x / U) + (Math.cos(yaw) * u + Math.sin(yaw) * f) * size, h * Math.cos(lie) * size, (y / U) + (Math.cos(yaw) * f - Math.sin(yaw) * u) * size, Math.PI / 2 + lie, yaw, (hashed(id + j, 5) - 0.5) * 1.3, 0.5 * size); }
  }
  const hashed = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233 + 3) * 43758.5; return v - Math.floor(v); };
  // Zombies battus qui tombent, et éclats des coups.
  function fallen(s, view) {
    const near = view.sees ?? ((x, y) => Math.abs(x - view.x) < view.vw * 0.75 + 80 && Math.abs(y - view.y) < view.vh * 1.1), look = style(s.map); if (side) deep = LANE.foes;
    for (const b of s.hits.bodies(s.now)) { if (!near(b.x, b.y)) continue; const t = ZOMBIES[b.type], size = b.type === DUCK || b.type === GIANT ? t.r / 12 : b.type === PALLET ? t.r / 17 : t.r / 14; if (b.t < 1.3 && !low(b.x, b.y)) FX.stain.put(b.x, b.y, 30 * size, 0.55 * Math.min(1, (1.3 - b.t) * 3)); if (b.type === BARRIER) continue; horde(b.type, b.n, look).put(b.x / U, (side ? Math.max(0.2, b.h) : b.h) * size + low(b.x, b.y), b.y / U, b.yaw, side && b.t > 1 ? size * Math.max(0.01, 1 - (b.t - 1) / 0.6) : size, { walk: 0.01, arms: b.t < 0.5 ? 'up' : undefined, lie: b.lie + b.roll, tilt: b.tilt, tint: col.setRGB(...b.tint) }); if (b.look === 4 && b.t < 1.2) for (let j = 0; j < 3; j++) { const f = (s.now / 700 + j / 3) % 1; puff(b.x + Math.sin(j * 4 + b.at) * 12, 0.3 + f * 1.3, b.y + Math.cos(j * 4) * 12, 0.13 * Math.sin(f * Math.PI), '#4a464a'); } }
    for (const p of s.hits.specks(s.now)) if (near(p.x, p.y)) p.shape === 'puff' ? puff(p.x, p.h, p.y, p.r, p.color) : item('chunk').at(p.x / U, p.h, p.y / U, p.spin, p.spin * 0.7, 0, p.r, col.set(p.color));
  }
  // Ce qui distingue chaque combat : café fumant du vrai Samuel, bouclier et liens de Cryptophe, lueur des fantômes.
  const bubble = new T.Mesh(new T.SphereGeometry(1, 28, 18), new T.MeshBasicMaterial({ color: '#b06cf0', transparent: true, opacity: 0.26, depthWrite: false, toneMapped: false })); bubble.visible = false; scene.add(bubble);
  function extras(s, { x, y, type, state, n, size, yaw, r }) {
    const { now } = s, boss3 = type === FIRST_BOSS + 3, last = type === FIRST_BOSS + 4;
    if (boss3 && state !== 5) wisps(x + Math.sin(yaw) * r * 1.32, y + Math.cos(yaw) * r * 1.32, size * 1.4, size * 1.25, 0.34, now);
    if (state === 5) mark('disc', x, y, r * 1.5, '#5b78ff', 0.3 + 0.1 * Math.sin(now / 400), 0.05);
    if (state === 7) for (let j = 0; j < 7; j++) { const f = (now / 450 + j / 7) % 1, a = j * 2.4; item('chunk').at((x + Math.sin(yaw) * r + Math.cos(a) * f * 34) / U, 1.1 + f * (1 - f) * 4, (y + Math.cos(yaw) * r + Math.sin(a) * f * 34) / U, a + f * 8, a, 0, 0.12, col.set('#f3ecd6')); }
    if (type === FIRST_BOSS + YETI) frost(s, x, y, state, size, yaw, r);
    if (type > FIRST_BOSS + YETI) duels.mood(s, x, y, state, size, yaw, r, type - FIRST_BOSS); if (type === FIRST_BOSS + BEAR) cavern.mood(x, y, state, size, r, now);
    if (type === GHOST) { mark('disc', x, y, r * 1.6, '#6fa0ff', 0.35, 0.04, 0, null, true); light(1, x, y, '#6f9bff', 26); }
    if (last && state === 6) { bubble.visible = true; bubble.position.set(x / U, size * 1.05, y / U); bubble.scale.setScalar(size * (1.42 + Math.sin(now / 200) * 0.03)); light(0, x, y, '#b06cf0', 30); for (const e of s.b.z) if (e[3] === GUARD) { const [u, v] = s.at(s.a.Z, e); beam(u, 1.6, v, x, size, y, 0.12, '#8b3bff', '#f0dcff'); } }
    if (last && n) light(0, x, y, '#b06cf0', 45);
  }
  // Le Yétiquette : il fond près de l'imprimante, glisse dans une gerbe de neige, souffle, ou voit des étoiles.
  function frost(s, x, y, state, size, yaw, r) {
    const { now } = s, melt = (s.ft?.[6]?.[0] ?? 0) / 100, ax = Math.sin(yaw), ay = Math.cos(yaw);
    if (melt > 0.05) { mark('disc', x, y, r * (0.8 + melt), '#6fc8ff', 0.45 * melt, 0.035); for (let j = 0; j < 14 * melt; j++) { const f = (now / 600 + j * 0.37) % 1; stage.flake(x + Math.cos(j * 2.4) * r * 0.7, size * 1.6 * (1 - f), y + Math.sin(j * 2.4) * r * 0.6, 0.09, '#8fdcff'); } }
    if (state === 12) for (let j = 0; j < 5; j++) { const a = now / 300 + j * 1.257; item('star').at((x + Math.cos(a) * r * 0.9) / U, size * 2.55 + Math.sin(a * 2) * 0.1, (y + Math.sin(a) * r * 0.9) / U, 0, now / 200, 0, 1.2); }
    if (state === 13) for (let j = 0; j < 16; j++) { const f = (now / 420 + j / 16) % 1, w = (j % 5 - 2) * 0.12, a = Math.atan2(ay, ax) + w; stage.flake(x + Math.cos(a) * (r + f * 190), size * 1.75 * (1 - f * 0.4), y + Math.sin(a) * (r + f * 190), (0.12 + f * 0.4) * (1 - f), '#ffffff'); }
    if (state === 14) for (let j = 0; j < 12; j++) { const f = (now / 330 + j / 12) % 1; stage.flake(x - ax * (r * 0.4 + f * 130) + Math.cos(j * 5) * 26, 0.15 + f * 0.6, y - ay * (r * 0.4 + f * 130) + Math.sin(j * 5) * 26, 0.32 * (1 - f), '#ffffff'); }
    if (state === 1) { const a = Math.atan2(ay, ax); for (let j = 1; j < 9; j++) mark(chevron, x + Math.cos(a) * j * 80, y + Math.sin(a) * j * 80, 40, '#7fdcff', 0.7 * (1 - j / 10) + 0.2 * Math.sin(now / 80 - j), 0.05, yaw); }
  }
  // Réunion obligatoire : le cercle se vide à mesure que le temps passe.
  function meetingRoom([x, y, r, left], now) {
    const hot = left < 0.35 && now % 260 < 130, c = hot ? '#ff5a4a' : '#3b8bff'; mark('disc', x, y, r, c, 0.2, 0.03); mark('disc', x, y, r * left, c, 0.28, 0.035); mark('ring', x, y, r + 6, hot ? '#ffd0c8' : '#ffffff', 0.9, 0.04); mark('dash', x, y, r + 26, c, 1, 0.04, now / 1200);
    for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4 + 0.2; item('seat').at((x + Math.cos(a) * (r + 26)) / U, 0, (y + Math.sin(a) * (r + 26)) / U, 0, yawOf(a) + Math.PI, 0, 0.8, col.set('#6fa8ff')); }
  }
  // Cases de Gryzzly : la mienne se remplit et clignote, celles des collègues restent discrètes.
  function desks([left, boxes, who, from], me, now) {
    boxes.forEach(([x, y], i) => {
      const t = who.find(q => q[0] === me)?.[1] === i, c = TASKS[from + i].color; if (!who.some(q => q[1] === i)) return void mark('ring', x, y, HOURS.r, c, 0.45, 0.04);
      mark('disc', x, y, HOURS.r, c, t ? 0.4 : 0.2, 0.03); if (t) mark('disc', x, y, HOURS.r * left, c, 0.45, 0.035); mark('ring', x, y, HOURS.r, '#ffffff', t ? 0.95 : 0.5, 0.04); mark('dash', x, y, HOURS.r + (t ? 14 + Math.sin(now / 130) * 5 : 12), c, 1, 0.04, now / 1200); if (t) light(0, x, y, c, 18);
    });
  }
  const pets = new Map(), wounds = new Map(); // wounds : dernier coup reçu et chute de chaque joueur
  function people(s) {
    const { b, a, now, dt, at, me, mine, roster, dir, orbit } = s, out = [];
    for (const p of b.p) {
      const w = wounds.get(p[0]) ?? { hp: p[3], at: -1e9, down: -1e9, up: !!p[4] }; if (w.hp - p[3] >= 2 && now - w.at > 450) w.at = now; if (w.up && !p[4]) w.down = now; w.hp = p[3]; w.up = !!p[4]; wounds.set(p[0], w); const ouch = Math.max(0, 1 - (now - w.at) / 260);
      let [x, y] = at(a.P, p); if (p[0] === me && mine?.alive) ({ x, y } = mine);
      const r = roster.get(p[0]), color = r?.color ?? '#999999', job = r?.job ?? 0, old = a.P.get(p[0]);
      const dx = p[0] === me ? dir.x : old ? p[1] - old[1] : 0, dy = p[0] === me ? dir.y : old ? p[2] - old[2] : 0, wheel = s.rd?.[6][0] === p[0], moving = !wheel && Math.hypot(dx, dy) > 0.01, armed = !!p[9][UP.gun];
      const leg = side ? s.tw?.[8].find(q => q[0] === p[0]) : null, up = leg && leg[2] & 1, [lift, off] = s.feet?.(p[0]) ?? [0, false], air = off || leg && !(leg[2] & 7); if (side) deep = s.tw && towers.inside(s.tw, x, y, leg) ? LANE.cabin : LANE.team + b.p.indexOf(p) * 0.03;
      const yaw = side ? turn('p' + p[0], up ? Math.PI : dx ? facing(dx) : yaws.get('p' + p[0]) ?? facing(1), dt) : turn('p' + p[0], wheel ? Math.PI : moving ? Math.atan2(dx, dy) : armed ? yawOf(p[5]) : yaws.get('p' + p[0]) ?? 0, dt), X = x / U, Z = y / U;
      out.push({ p, x, y, r, h: lift }); const hidden = s.fps && (s.fps.hide === p[0] || Math.hypot(x - s.eye.x, y - s.eye.y) < 30); // un collègue collé à l'œil : on serait dans sa tête
      if (p[10] === -1) { item('tomb').at(X, 0, Z, 0, 0.15, 0, 1); mark('thick', x, y, 26, color, 0.9); continue; }
      const kind = crowd('p' + job + color, () => employee(job, color), 8);
      if (!p[4] && hidden) continue;
      if (!p[4]) { const fall = Math.min(1, (now - w.down) / 420) ** 2; kind.put(X, 0.32 * fall + Math.sin(fall * Math.PI) * 0.25, Z + (side ? 0 : 0.5 * fall), yaw, 1.12, { lie: -1.5 * fall, arms: fall < 1 ? 'up' : undefined, tint: col.set('#b9c0cc') }); mark('disc', x, y, 44, '#ff4a3a', 0.16 + Math.sin(now / 200) * 0.06); continue; }
      if (duels.person(p, x, y, now)) continue;
      const sat = p[13] === 2;
      if (!hidden) kind.put(X, sat ? 0.42 : lift, Z, yaw, 1.12, { walk: up ? (dy ? now / 90 : 0.6) : air ? 0.9 : (side ? dx : moving) && !sat ? now / 75 : 0, arms: up ? { l: -2.6 + Math.sin(now / 90) * (dy ? 0.5 : 0), r: -2.6 - Math.sin(now / 90) * (dy ? 0.5 : 0), wide: 0.1 } : air && !armed ? { l: -2, r: -0.4, wide: 0.5 } : armed ? 'aim' : null, hand: armed && !up ? guns : null, lie: -0.3 * ouch * ouch, tilt: Math.sin(now / 28) * 0.07 * ouch, tint: ouch ? col.setRGB(1 + ouch * 1.2, 1 - ouch * 0.35, 1 - ouch * 0.4) : WHITE });
      if (!hidden) mark('thick', x, y, 25, color, 0.95, 0.035);
      if (p[13] === 3) item('film').at(X, 0, Z, 0, now / 900, 0, 1.12);
      if (p[14]) { // l'objet unique suit son joueur
        const pet = pets.get(p[0]) ?? { x: x - 30, y: y + 20 }, gap = Math.hypot(x - pet.x, y - pet.y), pull = gap > 400 ? 1 : gap > 38 ? 1 - Math.exp(-dt * 6) : 0, face = side ? facing(x - pet.x) : Math.atan2(x - pet.x, y - pet.y);
        pet.x += (x - pet.x) * pull; pet.y = side ? y : pet.y + (y - pet.y) * pull; pets.set(p[0], pet); item(palOf(p[14])).at(pet.x / U, Math.abs(Math.sin(now / 110)) * (gap > 40 ? 0.2 : 0.04), pet.y / U, 0, face, 0, 0.95); mark('disc', pet.x, pet.y, 22, glowOf(p[14]), 0.35 + 0.15 * Math.sin(now / 250), 0.03, 0, null, true);
      }
      if (p[10] === -2) mark('ring', x, y, 38, '#ffe14d', 0.9, 0.04);
      if (b.p.length > 1 && JOBS[job].aura) mark('dash', x, y, AURA, '#ffd54f', 0.55, 0.03, now / 9000);
      for (let j = 0, n = terminals(p[9][UP.pda]); j < n; j++) {
        const spin = (t, r) => item('pda').at(X + Math.cos(t) * r / U, 0.95 + Math.sin(now / 200 + j) * 0.06, Z + Math.sin(t) * r / U, 0, -t, 0, 1);
        spin(orbit + j * Math.PI * 2 / n, ORBIT.r); if (isUltimate({ up: p[9] }, 'pda')) spin(-orbit + j * Math.PI * 2 / n, ORBIT.outer);
      }
    }
    for (const [id, tx, ty, heat] of b.l) { const o = out.find(o => o.p[0] === id); if (o) { const own = s.fps?.hide === id, c = own ? Math.cos(s.fps.yaw) : 0, n = own ? Math.sin(s.fps.yaw) : 0; beam(o.x + c * 20 - n * 6, own ? 1.45 : 1.15, o.y + n * 20 + c * 6, tx, 0.9, ty, 0.07 + heat / 700, '#ff1a30', heat > 70 ? '#fff4e0' : '#ffc4c4'); mark('disc', tx, ty, 18 + heat / 8, '#ff5a3a', 0.4, 0.9, 0, null, true); } }
    return out;
  }
  const arms = armStage({ item, mark, beam, puff, light, fan, col, U, yawOf, along, isSide: () => side, eye: () => cam === eyes ? eyes : null });
  function devices(s) {
    const { b, now, dev, offline } = s;
    for (const [id, x, y, kind, ang, size, done] of dev) {
      if (kind > DEVICE.wave) { arms.device([id, x, y, kind, ang, size, done], now); continue; }
      const X = x / U, Z = y / U;
      if (kind === DEVICE.ink) { for (let j = 0; j < 6; j++) mark('disc', x + Math.cos(j * 1.05 + id) * size * 0.68, y + Math.sin(j * 1.05 + id) * size * 0.68, size * 0.3, '#15121f', 0.8, 0.02); mark('disc', x, y, size * 0.84, '#15121f', 0.85, 0.02); for (let j = 0; j < 5; j++) { const h = (now / 700 + j / 5 + id * 0.37) % 1; puff(x + Math.sin(j * 2.4 + id) * size * 0.55, h * 1.3, y + Math.cos(j * 3.1 + id) * size * 0.5, 0.16 * (1 - h), j % 2 ? '#ff7a2a' : '#ffc04a'); } }
      else if (kind === DEVICE.printer) item('turret').at(X, 0, Z, 0, yawOf(ang), 0, 1);
      else if (kind === DEVICE.jack) item('jack').at(X, 0, Z, 0, yawOf(ang), 0, 1.05);
      else if (kind === DEVICE.parcel) item('parcel').at(X, 0, Z, 0, id % 5 * 0.3 - 0.6, 0, (size < 70 ? 0.6 : 1) * (1 + Math.max(0, Math.sin(now / 120 + id)) * 0.06));
      else if (kind === DEVICE.drone) { const h = offline ? 0.45 : 2.5 + Math.sin(now / 260 + id) * 0.12; item('drone').at(X, h, Z, offline ? 0.15 : 0.05, now / 1400 + id, 0, 1); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const c = Math.cos(now / 1400 + id), q = Math.sin(now / 1400 + id); item('rotor').at(X + (u * c + v * q) * 0.5, h + 0.17, Z + (v * c - u * q) * 0.5, 0, offline ? u : now / 22 + u, 0, 1); } }
      else if (kind === DEVICE.gate) {
        const c = Math.cos(ang) * size / 2, d = Math.sin(ang) * size / 2; for (const u of [-1, 1]) item('post').at(X + c * u / U, 0, Z + d * u / U, 0, -ang, 0, 1);
        if (!offline) for (const h of [0.45, 0.95, 1.4]) { let px = x - c, py = y - d, ph = h; for (let j = 1; j <= 6; j++) { const t = j / 3 - 1, w = j < 6 ? (Math.random() - 0.5) * 16 : 0, nx = x + c * t + w * 0.4, ny = y + d * t + w * 0.4, nh = h + w / 70; beam(px, ph, py, nx, nh, ny, 0.07, '#1f7bff', '#d8f0ff'); px = nx; py = ny; ph = nh; } }
      } else if (kind === DEVICE.qr) { const l = y - size + size * 2 * done / 100; mark('square', x, y, size, '#ffffff', 0.85, 0.03, 0, codes[id % 3]); beam(x - size, 0.12, l, x + size, 0.12, l, 0.12, '#14ff7a', '#e0fff0'); }
    }
  }
  function items(s) {
    const { b, a, now, at, ev } = s;
    for (const e of b.g) if (e[4]) { // pastille d'inventaire : grande, elle tourne dans un rayon de lumière, au-dessus d'un cercle bleu cerclé de blanc
      const [x, y] = at(a.G, e), beat = 0.5 + 0.5 * Math.sin(now / 190 + e[0]);
      mark('disc', x, y, 34, '#0a3fd6', 0.75, 0.04); mark('ring', x, y, 35 + beat * 5, '#ffffff', 0.95, 0.045); mark('ring', x, y, 40 + (now / 900 + e[0] * 0.37) % 1 * 34, '#2f8bff', 0.9 * (1 - (now / 900 + e[0] * 0.37) % 1), 0.05);
      beam(x, 0.1, y, x, 3.4, y, 0.3 + beat * 0.12, '#1f6bff', '#a9d4ff'); item('note').at(x / U, 0.85 + Math.sin(now / 300 + e[0]) * 0.12, y / U, 1.1, now / 500 + e[0], 0, 0.85, col.set('#1f7bff'));
    } else { const [x, y] = at(a.G, e), big = e[3] >= 6, w = big ? 0.5 : 0.35, bob = Math.sin(now / 300 + e[0]) * 0.05; item('note').at(x / U, 0.2 + bob, y / U, 0.35, e[0] % 7 * 0.2 - 0.6, 0.12, w, col.set(big ? '#ff6aa8' : '#ffdc2e')); }
    for (const [id, x, y, left] of b.o) if (left > 10 || now % 500 > 180) { item('donut').at(x / U, 0.62 + Math.sin(now / 250 + id) * 0.09, y / U, -0.35, now / 900 + id, 0, 1.15); mark('disc', x, y, 26, '#ff9ecb', 0.35); }
    for (const [id, x, y] of b.k) { item('trap').at(x / U, 0, y / U, 0, 0.2, 0, 1); mark('ring', x, y, 27 + Math.sin(now / 150 + id) * 4, '#ff3b30', 0.9); }
    for (const q of b.w) { const f = clamp(1 - q[4] / 1.6, 0, 1); if (q[5]) stage.burning(q, now); signs.zone(q[1], q[2], q[3], f, now); if (s.map === CAVE) cavern.falling(q, now); }
    for (const e of b.z) if (e[3] === DEADZONE) { const [x, y] = at(a.Z, e); mark('disc', x, y, ZOMBIES[DEADZONE].jam, '#1b222c', 0.32); mark('dash', x, y, ZOMBIES[DEADZONE].jam, '#d6dde2', 0.8, 0.03, now / 5000); }
    if (ev?.[0] === EVENT.drill) { mark('disc', ev[2], ev[3], ev[4], '#1fd07a', 0.3); mark('dash', ev[2], ev[3], ev[4], '#d9ffe8', 1, 0.03, now / 1500); mark('square', ev[2], ev[3], 40, '#ffffff', 1, 0.03, 0, meet); }
    if (s.belt) belts(s);
    if (s.map === 1) for (const [i, rack] of maps[1]?.userData.racks ?? []) { // racks debout, qui tremblent, ou tombés
      const q = s.gag?.[0] === GAG.rack ? s.gag : null, down = s.fallen.find(f => GAPS[f[0]].racks[f[1]] === i), mine = q && GAPS[q[6]].racks[q[7]] === i;
      const k = !down ? 0 : mine && q[4] ? clamp((GAGS[GAG.rack].last - q[5]) / 0.45, 0, 1) : 1, side = (down ?? [0, q?.[7]])[1] ? -1 : 1;
      rack.userData.lean(down ? side * 0.95 * k * k : mine ? side * (0.05 + 0.04 * Math.sin(now / 28)) : 0); if (!down) continue;
      const f = GAPS[down[0]]; for (let j = 0; j < 58; j++) { // les cartons remplissent l'allée d'un bord à l'autre
        const col0 = j % 15, row = (j / 15) | 0, wave = Math.sin(j * 12.9) * 0.5, x = f.x + 14 + (col0 + 0.5 + wave * 0.5) / 15 * (f.w - 28), z = 0.12 + row / 3 * 0.76, y = side > 0 ? f.y + z * f.h : f.y + f.h - z * f.h, from = side > 0 ? f.y - 30 : f.y + f.h + 30;
        item('freight').at(x / U, (1 - k * k) * 2 + (row === 1 ? 0.35 : 0) * k, (from + (y - from) * k) / U, k * wave * 0.5, j * 1.7, k * Math.cos(j * 7.7) * 0.35, 0.95 + j % 4 * 0.1);
      }
    }
    if (s.map === 1) item('spool').at(1622 / U, 0.05, 997 / U, 0, s.gag?.[0] === GAG.wrapper ? now / (s.gag[4] ? 70 : 200) : 0.6, 0, 1);
    if (s.ride) { // l'allée clignote, puis les chaises ou le transpalette passent
      const [axis, lane, u, dir, state] = s.ride, chairs = s.map === 0, along = axis ? 'y' : 'x', size = axis ? WORLD.h : WORLD.w, x = axis ? lane : u, y = axis ? u : lane, turned = to => axis ? (to > 0 ? 0 : Math.PI) : to * Math.PI / 2, yaw = turned(dir);
      const { view } = s, near = (x, y) => Math.abs(x - view.x) < view.vw * 0.75 + 80 && y > view.y - view.vh * 1.05 - 80 && y < view.y + view.vh * 0.8 + 80;
      if (state < RIDE.stop) for (const group of groups(s.map, along, lane)) for (let d = 60, to = dir * group.way; d < size; d += chairs ? 160 : 120) { const o = state ? 0.35 : 0.35 + 0.35 * Math.sin(now / 110 - d / 160), q = to > 0 ? d : size - d, cx = axis ? group.at : q, cy = axis ? q : group.at; if (state && (q - spotOf(group, along, u)) * to < 0 || !near(cx, cy)) continue; mark(chevron, cx, cy, chairs ? Math.min(46, group.side) : 34, chairs ? '#3fd0ff' : '#ffb21a', o, 0.04, turned(to)); }
      if (chairs) for (const group of groups(0, along)) group.seats.forEach((seat, j) => { // elles tremblent, filent, puis tournoient contre le mur
        const to = dir * group.way, run = spotOf(group, along, u), x = axis ? seat : run, y = axis ? run : seat; if (!near(x, y)) return;
        const spin = state === RIDE.stop ? now / 160 + j : state === RIDE.go ? Math.sin(now / 90 + j * 2) * 0.12 : Math.sin(now / 35 + j) * 0.1; item('seat').at(x / U, 0, y / U, 0, turned(to) + Math.PI + spin, 0, 1.1, col.set(['#ff6b57', '#ffd23f', '#3fd0ff'][j % 3]));
        if (state === RIDE.go) for (let n = 1; n < 4; n++) puff(x - (axis ? 0 : to * (n * 26 + 14)), 0.18, y - (axis ? to * (n * 26 + 14) : 0), 0.2 - n * 0.04, '#d9e2ea'); });
      else { item('truck').at(x / U, state === RIDE.go ? Math.abs(Math.sin(now / 45)) * 0.03 : 0, y / U, 0, yaw, 0, 1); if (state < RIDE.back) { mark('disc', x, y, 78, '#ff3a20', 0.18 + 0.14 * Math.sin(now / 90), 0.05, 0, null, true); light(1, x, y, '#ff3a20', 30 + 25 * Math.sin(now / 90)); } }
    }
    if (s.gag) {
      const [kind, x, y, r, on, left, tx, ty] = s.gag, fade = on ? Math.min(1, left / 1.5) : 1;
      if (kind === GAG.copier) {
        light(1, x, y, '#62e0ff', 25 + 25 * Math.sin(now / 60)); mark('disc', x, y, r, '#eaf6ff', 0.2 * fade, 0.03); mark('dash', x, y, r, '#ffffff', 0.8 * fade, 0.04, now / 4000);
        if (on) for (let j = 0; j < 100; j++) { const q = j * 2.39996, d = Math.sqrt((j + 0.5) / 100) * r * 0.97; item('page').at((x + Math.cos(q) * d) / U, 0.03 + j % 7 * 0.004, (y + Math.sin(q) * d) / U, 0, j * 1.7, 0, fade); }
        for (let j = 0, n = on ? 60 : 8; j < n; j++) { const f = (now / 1100 + j * 0.618) % 1, q = j * 2.39996 + Math.floor(now / 1100 + j * 0.618), d = f * (on ? Math.max(r, 60) * (0.35 + j % 5 * 0.13) : 40); item('page').at((x + Math.cos(q) * d) / U, 1.5 + Math.sin(f * Math.PI) * (on ? 2.6 : 0.8) - f * 1.4, (y + Math.sin(q) * d) / U, now / 170 + j, now / 230 + j, 0, on ? fade : 0.7); }
      } else if (kind === GAG.rack) {
        const f = GAPS[tx], fell = GAGS[kind].last - left;
        if (!on) { mark('square', x, y, 1, '#ff2a20', 0.25 + 0.15 * Math.sin(now / 70), 0.04).scale.set(f.w / 2 / U, 1, f.h / 2 / U); light(1, x, y, '#ff3a20', 30 + 30 * Math.sin(now / 70)); }
        else if (fell < 1) for (let j = 0; j < 40; j++) puff(x + (j / 39 - 0.5) * f.w * (1 + fell * 0.4), 0.2 + fell * (0.5 + j % 4 * 0.4), y + (j % 5 / 4 - 0.5) * f.h, 0.55 * (1 - fell), '#cdbfa8');
      } else if (kind === GAG.lorry) {
        const back = on ? y : WORLD.h + 70, fell = GAGS[kind].last - left;
        if (!on) { mark('square', x, (LORRY.y + WORLD.h) / 2, 1, '#ff2a20', 0.25 + 0.15 * Math.sin(now / 90), 0.04).scale.set(LORRY.half / U, 1, (WORLD.h - LORRY.y) / 2 / U); light(1, x, WORLD.h - 60, '#ffb21a', 40 + 40 * Math.sin(now / 90)); }
        item('lorry').at(x / U + (on ? 0 : Math.sin(now / 30) * 0.04), 0, back / U, 0, Math.PI, 0, 1);
        if (on && fell < 1) { for (let j = 0; j < 16; j++) { const q = j * 0.4 + 3.14, d = 40 + fell * 190; puff(x + Math.cos(q) * d, 0.3 + fell * (0.4 + j % 3 * 0.3), WORLD.h - 30 + Math.sin(q) * d * 0.7, 0.5 * (1 - fell), '#b9b4ab'); item('chunk').at((x + Math.cos(q) * d * 1.2) / U, 0.2 + fell * (1 - fell) * 6, (WORLD.h - 30 + Math.sin(q) * d) / U, j + fell * 8, j, fell * 5, 0.4, col.set('#8a949b')); } light(0, x, WORLD.h - 60, '#ffb060', 60 * (1 - fell)); }
      } else if (kind === GAG.wrapper) {
        light(1, x, y, '#bfeeff', 30 + 25 * Math.sin(now / 80)); mark('dash', x, y, on ? r : GAGS[kind].r, '#bfeeff', on ? 0.9 * fade : 0.5, 0.04, -now / 1200); if (on) mark('disc', x, y, r, '#bfeeff', 0.14 * fade, 0.03);
        const beat = GAGS[kind].last - left; if (on && tx !== undefined && (beat + 0.7) % 1.1 < 0.45) beam(x, 1.4, y, tx, 0.9, ty, 0.12, '#9fe2ff', '#ffffff');
      } else if (kind === GAG.belt) {
        if (!on) for (const { parts } of TRACKS) for (const p of parts) for (let d = 60; d < p.len; d += 160) mark(chevron, p.x + p.dx * d, p.y + p.dy * d, 40, '#ff3a20', 0.45 + 0.4 * Math.sin(now / 90 - d / 90), 0.07, Math.atan2(p.dx, p.dy));
      } else {
        for (let j = 0; j < 14; j++) { const f = (now / 900 + j / 14) % 1; puff(x + Math.sin(j * 5 + now / 400) * 22 * f, 1.8 + f * 2.6, y - 6, (on ? 0.22 : 0.34) * (1 - f) + 0.05, on ? '#e8ddd2' : '#ffffff'); }
        if (!on) { light(1, x, y, '#ff3a20', 40 + 40 * Math.sin(now / 70)); mark('ring', x, y, GAGS[kind].blast, '#ff5a4a', 0.9, 0.04); mark('disc', x, y, GAGS[kind].blast * (1 - left / GAGS[kind].warn), '#ff2a20', 0.35, 0.04); }
        else {
          light(1, x, y, '#ff8a3c', 40 * fade); mark('disc', x, y, r, '#ff8a3c', 0.55 * fade, 0.03); for (let j = 0; j < 9; j++) mark('disc', x + Math.cos(j * 0.7) * r * 0.62, y + Math.sin(j * 0.7) * r * 0.62, r * (0.28 + j % 3 * 0.04), '#5a2d14', 0.8 * fade, 0.05); mark('disc', x, y, r * 0.72, '#5a2d14', 0.9 * fade, 0.05);
          for (let j = 0; j < 22; j++) { const f = (now / 1300 + j * 0.618) % 1, q = j * 2.39996, d = Math.sqrt((j + 0.5) / 22) * r; puff(x + Math.cos(q) * d, 0.1 + f * 1.1, y + Math.sin(q) * d, 0.13 * Math.sin(f * Math.PI) * fade, j % 3 ? '#f1e6da' : '#8a4a22'); }
        }
      }
    }
    if (ev?.[0] === EVENT.delivery) { const open = ev[5] >= ev[6]; item('crate').at(ev[2] / U, open ? Math.abs(Math.sin(now / 180)) * 0.25 : 0, ev[3] / U, 0, 0.2, 0, 1); mark('disc', ev[2], ev[3], 64, open ? '#6ff0a0' : '#ffb347', 0.3); mark('ring', ev[2], ev[3], 64 + Math.sin(now / 200) * 3, open ? '#6ff0a0' : '#ffb347', 1); if (open) beam(ev[2], 0, ev[3], ev[2], 7, ev[3], 0.5, '#2ee67a', '#0c4a28'); }
    for (const e of b.b) {
      const [x, y] = at(a.B, e), yaw = yawOf(e[3]); if (s.fps && Math.hypot(x - s.eye.x, y - s.eye.y) < 62) continue; // au ras de l'œil, un tir couvrirait l'écran
      if (e[4] > 2) { arms.bullet(e, x, y, now); continue; }
      if (e[4] === 0) { item('label').at(x / U, 1.1, y / U, ...along(e[3]), 0, 1); beam(x - Math.cos(e[3]) * 26, 1.1, y - Math.sin(e[3]) * 26, x, 1.1, y, 0.05, '#ffb84a', '#fff0c0'); }
      else if (e[4] === 1) item('plane').at(x / U, 1.1, y / U, ...along(e[3]), Math.sin(now / 150 + e[0]) * 0.15, 1.15);
      else item('roll').at(x / U, 0.7, y / U, side ? Math.PI / 2 : 0, now / 70, 0, 1 + Math.max(0, (e[5] || 10) - 10) / 22);
    }
    if (side) deep = LANE.shots; for (const e of b.h) { const [x, y] = at(a.H, e), k = e[4]; mark('disc', x, y, 19, '#ff2a20', 0.45); item('shot' + k).at(x / U, 0.85, y / U, k === 4 ? 0.9 : 0, k === 11 || k === 12 || k === 14 || k === 18 ? yawOf(e[3]) : k === 1 || k >= 5 && k < 8 || k === 9 || k === 13 || k === 16 || k === 19 || k === 21 ? s.fps ? Math.atan2(s.eye.x - x, s.eye.y - y) : 0 : k === 0 || k === 3 ? yawOf(e[3]) : k > 21 && k < 27 ? Math.sin(now / 170) * 0.6 : now / 160, 0, 1.05); }
  }
  function effects(s) {
    const { fx, rings, parts, dt, now } = s;
    for (const { f, life } of fx) {
      if (side && duels.passing(f, life)) continue;
      const o = Math.min(1, life / 0.2);
      if (arms.effect(f, life, now)) continue;
      if (f[0] === 'z') for (let j = 1; j < f[1].length; j++) { const [ax, ay] = f[1][j - 1], [bx, by] = f[1][j]; let px = ax, py = ay, ph = 1.1; for (let q = 1; q <= 5; q++) { const w = q < 5 ? 1 : 0, nx = ax + (bx - ax) * q / 5 + (Math.random() - 0.5) * 26 * w, ny = ay + (by - ay) * q / 5 + (Math.random() - 0.5) * 26 * w, nh = 1 + (Math.random() - 0.5) * 0.7 * w; beam(px, ph, py, nx, nh, ny, 0.13 * o, '#2a86ff', '#eaf6ff'); px = nx; py = ny; ph = nh; } mark('disc', bx, by, 34, '#6ab8ff', 0.6 * o, 0.05, 0, null, true); light(1, bx, by, '#7cc4ff', 26 * o); }
      if (f[0] === 'c') { const g = fan(f[5]); mark(g, f[1], f[2], f[4], '#bfeeff', 0.4 * o, 0.5, -f[3]); mark(g, f[1], f[2], f[4] * (1.05 - life), '#ffffff', 0.25 * o, 0.6, -f[3]); }
      if (f[0] === 'kx') roadside.blast(f[1], f[2], f[3] / 100, life / 0.6);
      if (f[0] === 'q') mark('square', f[1], f[2], f[3], '#8dffc0', 0.8 * o, 0.06, 0, null, true);
    }
    for (const q of rings) {
      const f = 1 - q.life / 0.35;
      if (q.danger === 2 && !q.seen) { q.seen = true; if (booms.length < 14) { booms.push({ x: q.x, y: q.y, r: q.r, t: 0 }); if (!low(q.x, q.y)) FX.scar(q.x, q.y, q.r); } }
      if (q.danger === 3) { mark('disc', q.x, q.y, q.r * (0.35 + 0.65 * f), '#ff9a30', (1 - f) * 0.4, 0.1, 0, null, true); mark('ring', q.x, q.y, q.r * (0.35 + 0.65 * f), '#ffe2a8', 1 - f, 0.12); for (let j = 0; j < 6; j++) { const t = j * 1.05 + q.x, d = q.r * f * 0.9; item('label').at((q.x + Math.cos(t) * d) / U, 0.6 + f * (1 - f) * 4, (q.y + Math.sin(t) * d) / U, t + f * 9, t, 0, 0.7); } }
      if (q.danger === 4) { for (const w of [1, 0.78, 0.56]) mark('thick', q.x, q.y, q.r * f * w, '#ffe14d', (1 - f) * w, 0.12); mark('disc', q.x, q.y, q.r * f, '#ffe14d', (1 - f) * 0.3, 0.1, 0, null, true); light(0, q.x, q.y, '#ffd23f', 60 * (1 - f)); }
      if (q.danger === 5) { mark('thick', q.x, q.y, q.r * (1 + f * 0.5), '#ffffff', 1 - f, 0.12); mark('disc', q.x, q.y, q.r, '#6fb0ff', (1 - f) * 0.6, 0.1, 0, null, true); }
      if (q.danger === 6) { mark('thick', q.x, q.y, q.r * (0.4 + 0.8 * f), '#dff6ff', 1 - f, 0.12); mark('disc', q.x, q.y, q.r, '#7fd8ff', (1 - f) * 0.5, 0.1, 0, null, true); for (let j = 0; j < 9; j++) { const t = j * 0.7 + q.x, d = q.r * (0.3 + f); item('shard').at((q.x + Math.cos(t) * d) / U, 0.3 + f * (1 - f) * 5, (q.y + Math.sin(t) * d) / U, t + f * 8, t, f * 5, 0.3, col.set('#b5e8ff')); } }
      if (q.danger === 7) { mark('thick', q.x, q.y, q.r * (0.3 + 0.8 * f), '#ffb347', 1 - f, 0.12); mark('ring', q.x, q.y, q.r * (0.6 + 0.8 * f), '#fff0c0', 1 - f, 0.13); mark('disc', q.x, q.y, q.r * (0.3 + 0.7 * f), '#ff9a2e', (1 - f) * 0.5, 0.1, 0, null, true); light(0, q.x, q.y, '#ff9a2e', 50 * (1 - f)); }
      if (q.danger === 8) { for (const w of [1, 0.86, 0.72]) mark('thin', q.x, q.y, q.r * f * w, '#e6efff', (1 - f) * w, 0.14); mark('disc', q.x, q.y, q.r * f, '#7fa4ff', (1 - f) * 0.45, 0.1, 0, null, true); }
      if (q.danger < 2) { mark('thick', q.x, q.y, q.r * (0.4 + 0.6 * f), q.danger ? '#ff4a30' : '#ff3d6a', 1 - f, 0.08); mark('disc', q.x, q.y, q.r * (0.4 + 0.6 * f), q.danger ? '#ff6a30' : '#ff6a90', (1 - f) * 0.35, 0.07); }
    }
    booms = booms.filter(o => (o.t += dt / (o.dust ? 0.9 : 0.75)) < 1);
    for (const o of booms) {
      FX.boom(o, [0.45, 0.7, 1][level] ?? 1); if (o.dust) continue;
      const e = 1 - (1 - o.t) ** 3; light(0, o.x, o.y, '#ff8a2c', 70 * (1 - o.t) ** 1.5); mark('ring', o.x, o.y, o.r * (0.4 + e * 0.95), '#fff0cc', (1 - o.t) ** 1.5 * 0.9, 0.1);
      for (let j = 0; j < 7; j++) { const t = j * 0.9 + o.x, d = o.r * (0.2 + 1.1 * e); item('chunk').at((o.x + Math.cos(t) * d) / U, 0.3 + o.t * (1 - o.t) * 7, (o.y + Math.sin(t) * d) / U, t + o.t * 9, t, o.t * 6, 0.24 * (1 - o.t * 0.5)); }
    }
    for (const p of parts) { const t = 1 - p.life * 2; item('drop').at(p.x / U, 0.7 + t * (1 - t) * 3 - t * 0.55, p.y / U, 0, 0, 0, p.r / U * 1.7 * (1 - t * 0.6), col.set('#7ed04a')); }
  }
  const towers = towerStage({ item, mark, beam, puff, light, chevron, U, depth: z => { deep = z; }, fx: FX });
  const relics = relicStage({ item, mark, light, puff, U, size: (x, y, z) => v2.set(x, y, z) });
  const signs = signStage({ item, mark, beam, puff, light, U });
  stage = coldStage({ item, mark, beam, puff, light, horde, scene, U });
  const duels = duelStage({ item, mark, beam, puff, light, flake: (...a) => stage.flake(...a), chevron, signs, U, depth: z => { deep = z; } }), RADIO = { l: -2.3, r: -1.2, wide: 0.05 };
  const roadside = roadStage({ mark, puff, light, beam, chevron, U });
  const cavern = cavernStage({ item, mark, beam, puff, light, chevron, signs, U });
  function light(i, x, y, color, power) { const l = flashes[i]; if (level < 1 || power < l.intensity) return; l.color.set(color); side ? l.position.set(x / U, FEET - y / U + 1.6, 4) : l.position.set(x / U, 2.4, y / U); l.intensity = power; }

  function draw(s) {
    leave(); side = wall = !!MAPS[s.map].side; FX.side(side ? { up: FEET, z: LANE.team } : null); deep = LANE.things; bubble.visible = false; step = s.dt; air = s.map === SERVERS ? 0.3 + 0.7 * power : night; sunlight(s.map === 0 ? night : 0);
    onRoad = s.map === ROUTE; trailer = onRoad ? s.ft?.[7]?.find(q => q[1] === THING.trailer) : null; cam = s.fps ? eyes : onRoad ? rear : top; resize(s.W, s.H, s.dpr); const view = s.fps ? lookFirst(s.eye, s.fps) : onRoad ? lookBack(s.eye, s.rd, s.now, s.ft?.[7]?.find(q => q[1] === THING.spikes)?.[5], s.b.z.find(e => e[3] >= FIRST_BOSS)?.[3] - FIRST_BOSS, s.me) : look(s.eye); let heads = [], team = [];
    for (let i = 0; i < MAPS.length; i++) if (i === s.map || maps[i]) mapAt(i).visible = i === s.map;
    if (s.ev?.[0] === EVENT.drill) burn(s.ev[2], s.ev[3], s.ev[4], s.ev[7], view, s.now); else if (s.ft?.[3]) burn(...s.ft[3], view, s.now, true); else blaze.visible = flames.visible = false;
    for (const l of flashes) l.intensity = 0; used = 0; taken = [0, 0];
    const dark = s.ev?.[0] === EVENT.blackout; night += ((dark ? NIGHT : 1) - night) * Math.min(1, s.dt * 6);
    sun.color.set(s.cd ? s.cd[3] ? '#ffb48a' : '#e6f1ff' : '#ffe2b4'); sun.intensity = 3 * night; sky.intensity = 0.8 * night; scene.environmentIntensity = 0.32 * night; place(maps[s.map], 0, 0);
    sky.color.set(s.map === ARENA ? '#d8ccff' : s.map === CAVE ? '#c9b3ff' : '#cfe0ff'); if (s.map === CAVE) { sun.color.set('#ffd2a0'); sun.intensity = 2.5; maps[CAVE].userData.shut.visible = true; } if (s.map === ARENA) { const held = s.ft?.[0] === TIP.stopped; frozen += ((held ? 1 : 0) - frozen) * Math.min(1, s.dt * 8); sun.color.lerp(CHILL, frozen); sun.intensity *= 1 - 0.45 * frozen; if (!held) flow += s.dt; const h = s.b ? duels.hands(s) : null; maps[ARENA].userData.tick(flow, h?.a, h?.up); }
    const calm = maps[s.map].userData.floor; if (calm) { hush += ((loud(s.ft?.[7]) ? 0.36 : 1) - hush) * Math.min(1, s.dt * 6); calm.color.setScalar(hush); } // les signaux ressortent sur un sol assombri
    maps[s.map].userData.shine.color.setScalar(night);
    if (side) { const light = towers.air(s); sun.color.set(light.sun); sun.intensity = light.power * night; sky.color.set(light.sky); sky.intensity = light.soft * night; scene.environmentIntensity = 0.36 * night; maps[TOUR].userData.set(s.tw, s.now, s.dt, night); }
    const room = s.map === SERVERS; torch.visible = room; scene.fog = room ? FOG : onRoad ? HAZE : null; scene.background = onRoad ? HAZE.color : BACK;
    if (onRoad) { HAZE.color.copy(DAY).multiplyScalar(night); sky.color.set('#dcebff'); sun.color.set('#fff0d0'); maps[ROUTE].userData.tick({ off: s.rd?.[0] ?? 0, curve: bendOf(s.rd?.[4]), states: s.rd?.[3], danger: s.rd?.[4], now: s.now, dock: s.rd?.[5], drive: s.rd?.[6], things: s.rd?.[7], fork: s.rd?.[8] }); tunnel(maps[ROUTE].userData.dim ?? 0, s); if (s.rd) strollers(s); if (s.rd) roadside.draw(s.rd, s.mine?.alive && s.mine, s.now); } else for (const m of beams) m.visible = false; for (const c of cones) c.visible = false;
    if (room) { // panne : la lumière vacille, puis il ne reste que les lampes de poche
      const out = s.sv?.[0] ?? 0, goal = out === 2 ? 0 : out === 1 && Math.floor(s.now / 70) % 3 ? 0.25 : 1; power += (goal - power) * Math.min(1, s.dt * (out === 1 ? 30 : 9));
      sun.color.set('#dbe9ff'); sun.intensity = 1.5 * power; sky.color.set('#b9d2ff'); sky.intensity = 0.09 + 0.88 * power; scene.environmentIntensity = 0.015 + 0.25 * power; torch.intensity = 42 * (1 - power); FOG.color.lerpColors(DIM, LIT, power); maps[SERVERS].userData.light(power, s.now); maps[SERVERS].userData.roof.visible = !!s.fps; maps[s.map].userData.shine.color.setScalar(0.35 + 0.65 * power);
      if (s.sv) sparks(s.sv[2], s.now, { mark, beam, light }, s.eye);
    }
    if (s.b) { s.view = view; if (side) { s.first = FIRST_BOSS; towers.draw(s); } deep = LANE.things; devices(s); items(s); bubble.visible = false; if (s.ft?.[4]?.[2]) { const [, , , x, y] = s.ft[4]; item('cup').at(x / U, 0, y / U, 0, 0.4, 0, 1); mark('ring', x, y, 42 + Math.sin(s.now / 200) * 3, '#ffb36a', 0.8, 0.04); wisps(x, y, 0.9, 1.7, 0.24, s.now); }
      if (s.ft?.[2]) meetingRoom(s.ft[2], s.now); if (s.ft?.[5]) desks(s.ft[5], s.me, s.now); laid = true; team = people(s); laid = false; deep = LANE.team; if (s.b.rl) relics.draw(s.b.rl, id => { const q = team.find(o => o.p[0] === id); return q && [q.x, q.y]; }, id => s.b.Z.has(id) ? s.at(s.a.Z, s.b.Z.get(id)) : null, e => s.at(s.a.R, e), s.now); if (s.cd) stage.draw({ cd: s.cd, now: s.now, view, wind: s.ft?.[6]?.[1], players: team.filter(o => o.p[4] && o.p[17] >= 0).map(o => ({ x: o.x, y: o.y, frozen: true, crack: o.p[17] > 0 })) }); laid = true; heads = zombies(s, view); laid = false; if (s.hits) fallen(s, view); if (s.ft?.[7]?.length) { const boss = heads.find(h => h.type >= FIRST_BOSS); duels.things(s.ft[7], boss, s.now, s.fps && s.eye); if (s.map === CAVE) cavern.things(s.ft[7], boss, s.now); } duels.duties(s.ft?.[8], team, s.now); cavern.duties(s.ft?.[8], team, s.now); deep = LANE.fx; effects(s); const force = level ? 0.62 : 0.8; for (const t of team) if (t.p[0] !== s.fps?.hide) FX.stain.put(t.x, t.y + 2, t.p[4] ? 27 : 36, force); for (const h of heads) if (!low(h.x, h.y)) FX.stain.put(h.x, h.y + 2, h.type === GIANT || h.type === PALLET ? ZOMBIES[h.type].r * 1.5 : 23 * h.size, force); }
    if (yaws.size > 900) yaws.clear();
    if (s.fps) hold(s, s.fps);
    if (s.sv?.[0] === 2) for (const [i, t] of team.entries()) if (t.p[4] && t.p[0] !== s.fps?.hide && cones[i]) { const m = cones[i], a = t.p[5]; m.visible = true; m.position.set(t.x / U + Math.cos(a) * 0.5, 1.35, t.y / U + Math.sin(a) * 0.5); m.rotation.y = Math.PI / 2 - a; mark('disc', t.x + Math.cos(a) * 150, t.y + Math.sin(a) * 150, 70, '#ffe9bf', 0.07, 0.03, 0, null, true); }
    flush();
    R.setViewport(0, 0, canvas.width, canvas.height); R.setScissorTest(false); show(); side = false;
    return { team, heads, view };
  }
  // Dans le tunnel : presque noir, les phares du camion ouvrent la route.
  const DUSK = new T.Color('#10131f'), beams = [-1, 1].map(s => { const m = new T.Mesh(new T.PlaneGeometry(1, 1, 1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, toneMapped: false, map: paint(128, 256, c => { const l = c.createLinearGradient(0, 256, 0, 0); l.addColorStop(0, '#ffedb8'); l.addColorStop(0.5, '#7a6a3c'); l.addColorStop(1, '#000000'); c.fillStyle = '#000'; c.fillRect(0, 0, 128, 256); c.fillStyle = l; c.beginPath(); c.moveTo(48, 256); c.lineTo(80, 256); c.lineTo(126, 0); c.lineTo(2, 0); c.fill(); }) })); m.scale.set(19, 1, 40); m.position.set(30 + s * 3.2, LOW + 0.09, 7.6 - 20); m.visible = false; scene.add(m); return m; });
  function tunnel(dim, s) { for (const m of beams) { m.visible = dim > 0.05 && !!s.rd; m.material.opacity = dim * 0.85; } if (dim < 0.01) { HAZE.near = 60; HAZE.far = 118; return; } HAZE.near = 60 - 26 * dim; HAZE.far = 118 - 26 * dim; HAZE.color.lerp(DUSK, dim); sun.intensity *= 1 - 0.8 * dim; sky.intensity *= 1 - 0.45 * dim; scene.environmentIntensity *= 1 - 0.5 * dim; }
  // Ceux qui traînent sur la route, et ceux qui volent par-dessus le capot.
  function strollers(s) {
    const drive = s.rd[6]; for (const [id, kind, x, y, n] of s.rd[7]) if (kind === OBJ.walker && y > -2700) horde(n, 0, style(s.map)).put((1200 + x - drive[1]) / U, floorAt(0, 0), y / U, Math.sin(s.now / 700 + id) * 0.5, ZOMBIES[n].r / 14, { arms: 'zombie', walk: s.now / 180 + id });
    for (const e of s.fx) { const { f, life } = e; if (f[0] === 'dh') { const t = 0.9 - life, way = f[1] < 1010 ? -1 : f[1] > 1390 ? 1 : (f[1] - 1200) / 260 + ((f[2] * 7 + f[1]) % 5 - 2) * 0.22, head = Math.abs(f[1] - 1200) < 215 && f[2] < 330, h = Math.max(-1.4, head ? 0.4 + t * 13 - t * t * 13 : t * 8 - t * t * 14 - 1); horde(f[3], 0, style(s.map)).put(f[1] / U + way * t * (head ? 7 : 11), h, f[2] / U + t * (head ? 9 : 14), t * 4, ZOMBIES[f[3]]?.r / 14 || 1, { arms: 'up', walk: 0.01, lie: t * 9, tilt: t * 5 }); }
      if (f[0] === 'dt') { const from = gunTo(f[1], f[2]); if (from) { beam(from[0], from[1], from[2], f[1], 0.2, f[2], 0.1, '#ffffff', '#fff6c0'); if (life > 0.1) puff(f[1], 0.2, f[2], 0.3, '#fff6c0'); } }
      if (e.met) continue; e.met = true; if (f[0] === 'dl') jolt = 0.5; if (f[0] === 'dr') { jolt = Math.max(jolt, 0.18); for (let j = 0; j < 14; j++) puff(f[1] + Math.random() * 14, LOW + 0.6 + Math.random(), 400 + Math.random() * 700, 0.16, j % 2 ? '#ffe27a' : '#ff9a3a'); } if (f[0] === 'dc') jolt = Math.max(jolt, f[3] > 2 ? 0.4 : 0.14); if (f[0] === 'dB') jolt = 0.3; }
  }
  let step = 0, air = 1; // temps écoulé et clarté, pour les fumées
  // Les ombres sont recalculées une image sur deux : l'œil ne voit pas la différence, la carte graphique si.
  R.shadowMap.autoUpdate = false; let turnOf = 0, shown = -1;
  const show = () => { const here = maps.findIndex(m => m?.visible); R.shadowMap.needsUpdate = !sun.shadow.map || here < 0 || here !== shown || !(turnOf++ & 1); shown = here; R.render(scene, cam); if (options.light && level > 0 && cam !== eyes) (shining ??= halo(R))(scene, cam); };
  function flush() {
    for (const c of made.values()) c.end(); for (const p of Object.values(props)) p.end(); guns.end(); arm.end(); hand.end(); for (const [, h] of helds) h.end(); flashlight.end(); stage.end();
    for (const [k, pool] of [plain, printed].entries()) for (let i = taken[k]; i < pool.length; i++) pool[i].visible = false;
    for (const r of [cores, halos]) { r.m.count = r.n; r.m.visible = r.n > 0; if (r.n) send(r.m, r.n); r.m.instanceMatrix.needsUpdate = r.m.instanceColor.needsUpdate = true; r.n = 0; }
    FX.end(step, air);
    fire.count = fires; fire.visible = fires > 0; if (fires) send(fire, fires); fire.instanceMatrix.needsUpdate = fire.instanceColor.needsUpdate = true; fires = 0;
  }

  // --- Introduction : la salle de réunion, montée loin des cartes le temps de la scène.
  const FAR = -400, rooms = {};
  function intro({ W: w, H: h, dpr, t, team, tale }) { wall = side = false; FX.side(null); // tale : introduction ou cinématique de victoire, voir src/story.js
    if (tale.key === 'servers') return firstPerson({ w, h, dpr, t, team, o: tale.scene(t) });
    if (tale.key === 'trip') return roadside3d({ w, h, dpr, t, team, o: tale.scene(t) });
    const arena = tale.key === 'arena' || tale.key === 'freedom', name = arena ? 'arena' : tale.key; cam = top; plainAir(); resize(w, h, dpr); const room = rooms[name] ??= (() => { const g = { depot: buildDepot, cold: buildFreezer, meeting: buildMeeting, arena: buildSet, lift: buildLift, cave: () => new T.Group() }[name](); g.position.x = FAR; scene.add(g); return g; })(); leave();
    for (const m of maps) if (m) m.visible = false; room.visible = true; blaze.visible = flames.visible = false;
    for (const l of flashes) l.intensity = 0; used = 0; taken = [0, 0];
    const o = tale.scene(t), [cx, cy, cz, far, tip] = o.cam, wide = far * Math.max(1, 1.45 / (w / h)), jolt = Math.sin(t * 70) * 0.05 * o.shake + (o.burst !== null ? Math.sin(t * 90) * 0.1 * (1 - o.burst) : 0);
    cam.position.set(FAR + cx * 0.8 + jolt, cy + wide * tip, cz + wide * Math.sqrt(1 - tip * tip)); cam.lookAt(FAR + cx + jolt, cy, cz); cam.updateMatrixWorld();
    sun.target.position.set(FAR, 0, 0); sun.position.copy(sun.target.position).add(SUN); sun.color.set(tale.key === 'cold' ? '#e6f1ff' : '#ffe2b4'); sun.intensity = 2.6; sky.intensity = 0.85; scene.environmentIntensity = 0.34;
    const head = (x, y, z) => { v1.set(FAR + x, y, z).project(cam); return [(v1.x + 1) * W / 2, (1 - v1.y) * H / 2]; };
    if (arena) { const heads = arenaTale(o, t, team, { office: mapAt(0), dial: mapAt(ARENA), set: room }, { crowd, chief, item, mark, puff, beam, light, head, FAR, U }); if (o.place === 'dial') sky.color.set('#d8ccff'); flush(); R.setViewport(0, 0, canvas.width, canvas.height); R.setScissorTest(false); show(); sky.color.set('#cfe0ff'); return { state: o, heads }; }
    if (tale.key === 'cave') { sky.color.set('#c9b3ff'); sun.color.set('#ffd2a0'); sun.intensity = 2.1; const heads = cavernTale(o, t, team, mapAt(CAVE), { crowd, chief, item, mark, puff, beam, light, head, FAR, U }); flush(); R.setViewport(0, 0, canvas.width, canvas.height); R.setScissorTest(false); show(); sky.color.set('#cfe0ff'); return { state: o, heads }; }
    if (tale.key === 'depot') return { state: o, heads: depot(o, t, team, room, head) };
    if (tale.key === 'lift') { sun.color.set('#fff0d2'); sun.intensity = 2.2 * o.light; sky.intensity = 0.95 * o.light; const heads = liftTale(o, t, team, room, { crowd, horde, item, puff, beam, light, head, FAR, U }); flush(); R.setViewport(0, 0, canvas.width, canvas.height); R.setScissorTest(false); show(); return { state: o, heads }; }
    if (tale.key === 'cold') { const heads = coldTale(o, t, team, room, { crowd, horde, item, mark, puff, beam, light, stage, head, FAR, U }); flush(); R.setViewport(0, 0, canvas.width, canvas.height); R.setScissorTest(false); show(); return { state: o, heads }; }
    team.forEach(({ job, color }, i) => { const [x, z, yaw] = SEATS[i], up = o.scare; crowd('p' + job + color, () => employee(job, color), 8).put(FAR + x, 0.2 + up * (0.25 + Math.abs(Math.sin(t * 9 + i)) * 0.3), z + (z < 0 ? -0.35 : 0.35) * up, yaw + Math.sin(t * 0.8 + i * 2) * 0.14 * (1 - up), 1.12, { sit: up < 0.3, arms: up > 0.3 ? 'up' : null, tilt: Math.sin(t * 1.3 + i * 1.7) * 0.02 }); });
    const { bruno: c, baker: k } = o;
    if (c.seen) (o.zombie ? chief(0) : crowd('bruno', bruno, 1)).put(FAR + c.x, 0, c.z, c.yaw, c.size, { walk: c.walk, arms: c.arms, tint: o.shake ? col.set('#ffffff').lerp(new T.Color('#7be05a'), o.shake * (0.5 + 0.5 * Math.sin(t * 22))) : WHITE });
    if (k.seen) {
      crowd('baker', baker, 1).put(FAR + k.x, 0, k.z, k.yaw, 1.12, { walk: k.walk, arms: k.arms }); const hold = k.arms === 'hold', bx = Math.sin(k.yaw) * 0.98, bz = Math.cos(k.yaw) * 0.98;
      if (hold) item('pastry').at(FAR + k.x + bx, 0.92, k.z + bz, 0, k.yaw, 0, 1); else item('pastry').at(FAR - 2.6, 0.16, -1.9, 0, 0.5, 0, 1);
      if (o.croissant) { const f = o.croissant.k, hx = c.x + Math.sin(c.yaw) * 0.5 - 0.1, hz = c.z + Math.cos(c.yaw) * 0.5, x = k.x + bx, z = k.z + bz; item('croissant').at(FAR + x + (hx - x) * f, 1.25 + (1.55 - 1.25) * f + Math.sin(f * Math.PI) * 0.35, z + (hz - z) * f, 0.4, 0.4, 0, 0.95 * o.croissant.left); }
    }
    if (o.shake || o.burst !== null) { const p = o.burst ?? o.shake; for (let j = 0; j < 16; j++) { const q = j * 2.4 + t * (o.burst === null ? 5 : 1), r = o.burst === null ? 1.1 - (t * 1.6 + j / 16) % 1 * 0.5 : 0.5 + p * 3; puff((FAR + c.x + Math.cos(q) * r) * U, 0.3 + (j % 5) * 0.45 + p * 0.5, (c.z + Math.sin(q) * r) * U, 0.2 * (o.burst === null ? o.shake : 1 - p), ['#8be04a', '#c8f56a', '#4fae3a'][j % 3]); } light(0, (FAR + c.x) * U, (c.z + 1) * U, '#8cff4a', 30 * (o.burst === null ? o.shake : 1 - p)); }
    if (o.burst !== null) { mark('thick', (FAR + c.x) * U, c.z * U, 40 + o.burst * 190, '#d8ff8a', 1 - o.burst, 0.08); for (let j = 0; j < 10; j++) item('chunk').at(FAR + c.x + Math.cos(j) * o.burst * 3, 1 + o.burst * (1 - o.burst) * 6, c.z + Math.sin(j) * o.burst * 3, j + o.burst * 9, j, 0, 0.16); }
    flush(); R.setViewport(0, 0, canvas.width, canvas.height); R.setScissorTest(false); show();
    return { state: o, heads: { bruno: head(c.x, o.zombie ? 3.9 : 2.75, c.z), baker: head(k.x, 2.75, k.z) } };
  }
  // Tournée de livraison : la scène se joue sur la vraie route, avec le camion encore arrêté.
  function roadside3d({ w, h, dpr, t, team, o }) {
    leave(); plainAir(); cam = rear; resize(w, h, dpr); const room = mapAt(ROUTE), set = rooms.trip ??= (() => { const g = buildVerge(); scene.add(g); return g; })(), [x, y, z, u, v, q] = o.cam, jolt = Math.sin(t * 70) * 0.12 * o.shake;
    for (const m of maps) if (m) m.visible = false; room.visible = set.visible = true; place(room, 0, 0); bubble.visible = blaze.visible = flames.visible = false; for (const l of flashes) l.intensity = 0; used = 0; taken = [0, 0];
    tunnel(0, {}); room.userData.tick({ off: o.run * U, now: t * 1000 }); rear.fov = Math.min(75, 42 * Math.max(1, 1.45 / (w / h))); rear.up.set(0, 1, 0); rear.position.set(x + jolt, y + jolt * 0.6, z); rear.lookAt(u + jolt, v, q); rear.updateProjectionMatrix(); rear.updateMatrixWorld();
    scene.fog = HAZE; HAZE.color.copy(DAY); scene.background = HAZE.color; sky.color.set('#dcebff'); sky.intensity = 0.9; sun.color.set('#fff0d0'); sun.intensity = 2.6; scene.environmentIntensity = 0.34; sun.target.position.set(u, 0, q); sun.position.copy(sun.target.position).add(SUN);
    const heads = tripTale(o, t, team, set, { crowd, horde, item, puff, light, spot, U });
    flush(); R.setViewport(0, 0, canvas.width, canvas.height); R.setScissorTest(false); show(); sky.color.set('#cfe0ff'); return { state: o, heads };
  }
  // Salle des serveurs : la scène se joue dans la vraie carte, par les yeux du premier joueur.
  function firstPerson({ w, h, dpr, t, team, o }) {
    const [x, y, z, yaw, pitch] = o.cam, jolt = Math.sin(t * 70) * 0.03 * o.shake, room = mapAt(SERVERS), on = o.power, now = t * 1000; leave(); plainAir(); cam = eyes; resize(w, h, dpr);
    for (const m of maps) if (m) m.visible = false; room.visible = true; place(room, 0, 0); bubble.visible = blaze.visible = flames.visible = false; for (const l of flashes) l.intensity = 0; used = 0; taken = [0, 0];
    lookFirst({ x: x * U, y: z * U }, { yaw: yaw + jolt, pitch: pitch + jolt, h: y, roll: jolt });
    scene.fog = FOG; FOG.color.lerpColors(DIM, LIT, on); sun.color.set('#dbe9ff'); sun.intensity = 1.5 * on; sky.color.set('#b9d2ff'); sky.intensity = 0.05 + 0.92 * on; scene.environmentIntensity = 0.01 + 0.255 * on;
    torch.visible = true; torch.intensity = 48 * o.lamp; room.userData.light(on, now); room.userData.roof.visible = true; room.userData.shine.color.setScalar(on < 0.1 ? 0.12 : 0.35 + 0.65 * on);
    const heads = serverTale(o, t, team, { crowd, horde, item, mark, light, spot });
    if (t > 18.6) { // la lampe, tenue à la main
      const up = Math.min(1, (t - 18.6) * 2.5), bob = Math.sin(o.walk) * 0.012; m1.compose(v1.set(0.2, -0.36 + 0.18 * up + bob, -0.42), q1.setFromEuler(e1.set(0.06, Math.PI + 0.08, 0, 'YXZ')), v2.setScalar(0.42)).premultiply(cam.matrixWorld); flashlight.put(m1); arm.put(m1, col.set(team[0].color));
    }
    flush(); power = 1; R.setViewport(0, 0, canvas.width, canvas.height); R.setScissorTest(false); show(); sky.color.set('#cfe0ff'); return { state: o, heads };
  }
  function depot(o, t, team, room, head) {
    room.userData.open(o.door); const at = (x, y, z) => [(FAR + x) * U, y, z * U];
    room.userData.roof.visible = !o.inside;
    if (o.duck.seen) { const d = o.duck; crowd('canard', () => duck('#c9cf6a', true, true), 1).put(FAR + d.x, d.y, d.z, d.yaw, DUCK_SIZE, { lie: d.pitch, tilt: d.tilt ?? 0, arms: { l: 0, r: 0, wide: d.flap ? d.flap * (1.35 + Math.sin(t * 30) * 0.75) : 0.05 } }); }
    if (o.worker.seen && t > 3) { const w = o.worker; (w.zombie ? horde(0, 0, 1) : crowd(w.hurt ? 'mordu' : 'magasinier', () => storeman(w.hurt), 1)).put(FAR + w.x, 0, w.z, w.yaw, MAN_SIZE, { walk: w.walk, arms: w.arms, tint: o.shake ? col.set('#ffffff').lerp(new T.Color('#7be05a'), o.shake * (0.5 + 0.5 * Math.sin(t * 22))) : WHITE }); }
    if (o.pinch !== null) { const [x, y, z] = at(o.worker.hand.x, o.worker.hand.y, o.worker.hand.z); for (let j = 0; j < 9; j++) { const q = j * 0.698, r = (0.18 + o.pinch * 0.5) * U; puff(x + Math.cos(q) * r, y + Math.sin(q) * r / U, z + 0.25 * U, 0.07 * (1 - o.pinch), j % 2 ? '#ffe14d' : '#ff5a3c'); } }
    if (o.venom && !o.zombie) { const [x, y, z] = at(o.worker.hand.x, o.worker.hand.y, o.worker.hand.z); for (let j = 0; j < 7; j++) { const f = (t * 1.3 + j / 7) % 1, q = j * 2.4; puff(x + Math.cos(q) * 0.16 * U, y + f * 0.4, z + Math.sin(q) * 0.16 * U, 0.075 * o.venom * (1 - f), ['#8be04a', '#c8f56a', '#4fae3a'][j % 3]); } }
    if (o.shake || o.burst !== null) { const p = o.burst ?? 0, [px, , py] = at(o.worker.x, 0, o.worker.z); for (let j = 0; j < 16; j++) { const q = j * 2.4 + t * 3, r = (o.burst === null ? 0.8 : 0.5 + p * 2.6) * U; puff(px + Math.cos(q) * r, 0.3 + j % 5 * 0.45, py + Math.sin(q) * r, 0.13 * (o.burst === null ? o.shake : 1 - p), ['#8be04a', '#c8f56a', '#4fae3a'][j % 3]); } if (o.burst !== null) mark('thick', px, py, 40 + p * 170, '#d8ff8a', 1 - p, 0.08); }
    if (!o.inside) for (let i = 0; i < (team.length > 4 ? 2 : 1); i++) (props['car' + i] ??= new Batch(carKit(['#4d8fe0', '#d6424e'][i]), 1)).at(FAR + o.car.x - i * 7.4, o.car.walk ? Math.abs(Math.sin(t * 15)) * 0.03 : 0, o.car.z, 0, o.car.yaw, 0, 1.6);
    team.forEach(({ job, color }, i) => { const c = o.crew(i); if (c.seen) crowd('p' + job + color, () => employee(job, color), 8).put(FAR + c.x, o.scare * Math.abs(Math.sin(t * 9 + i)) * 0.25, c.z + o.scare * 0.3, c.yaw, 1.12, { walk: c.walk, arms: o.scare ? 'up' : null }); });
    if (o.horde !== null) for (const [i, z] of HORDE.entries()) horde(z.type, z.n, 1).put(FAR + z.x, 0, z.z + o.horde, Math.sin(t + i) * 0.12, z.type === 2 ? 1.6 : 1.1, { arms: 'zombie', walk: o.horde ? t * 7 + i : 0.01, tilt: Math.sin(t * 3 + i) * 0.05 });
    flush(); R.setViewport(0, 0, canvas.width, canvas.height); R.setScissorTest(false); show();
    const first = o.crew(0); return { duck: head(o.duck.x, o.duck.y + 0.9, o.duck.z), worker: head(o.worker.x, 2.75, o.worker.z), team: first.seen ? head(first.x, 2.75, first.z) : head(o.car.x, 2.7, o.car.z) };
  }
  const plainAir = () => { onRoad = false; scene.background = BACK; scene.fog = null; torch.visible = false; for (const c of cones) c.visible = false; };
  const leave = () => { for (const r of Object.values(rooms)) r.visible = false; };

  // --- Studio : portraits des personnages, sur fond transparent, recopiés dans les pages du menu.
  const studio = new T.Scene(), lens = new T.PerspectiveCamera(20, 1, 1, 60), cast = new Map(); studio.environment = env; studio.environmentIntensity = 0.3;
  { const key = new T.DirectionalLight('#ffe9c8', 2.5), rim = new T.DirectionalLight('#8fc0ff', 1.6); key.position.set(-4, 7, 7); rim.position.set(5, 4, -6); studio.add(new T.HemisphereLight('#dfeaff', '#8a7a70', 0.7), key, rim); }
  const actor = (key, make) => { if (!cast.has(key)) { Kit.detail(true); cast.set(key, new Crowd(make(), 6, studio)); Kit.detail(false); } return cast.get(key); };
  // actors : [{ key, make, x, yaw, s, walk, arms }], from : hauteur visée et distance.
  function shoot(target, actors, { h = 1.05, d = 7, side = 0 } = {}) {
    const w = Math.min(target.width, canvas.width), t = Math.min(target.height, canvas.height); if (!w || !t) return;
    for (const a of actors) actor(a.key, a.make).put(a.x ?? 0, a.y ?? 0, a.z ?? 0, a.yaw ?? 0, a.s ?? 1, a);
    for (const c of cast.values()) c.end();
    lens.aspect = target.width / target.height; lens.position.set(side, h + d * 0.2, d); lens.lookAt(side, h, 0); lens.updateProjectionMatrix();
    R.setScissorTest(true); R.setScissor(0, 0, w, t); R.setViewport(0, 0, w, t); R.setClearColor(0, 0); R.render(studio, lens); R.setScissorTest(false);
    const g = target.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, target.width, target.height); g.drawImage(canvas, 0, canvas.height - t, w, t, 0, 0, target.width, target.height);
  }
  const hero = (job, color, o) => ({ key: 'p' + job + color, make: () => employee(job, color), ...o });
  const foe = (type, o) => ({ key: 'z' + type, make: () => zombie(type), arms: 'zombie', ...o });
  // Vue d'ensemble d'une carte, pour sa vignette.
  function thumb(target, i) {
    const w = Math.min(target.width, canvas.width), t = Math.min(target.height, canvas.height), shown = maps.map(m => m?.visible); for (const [j, m] of maps.entries()) if (m) m.visible = j === i; mapAt(i).visible = true; place(mapAt(i), 0, 0); plainAir(); if (i === TOUR) mapAt(i).userData.set(null, 0, 0, 1); if (i === SERVERS) { mapAt(i).userData.light(1, 0); mapAt(i).userData.roof.visible = false; }
    if (i === ROUTE) { scene.fog = HAZE; scene.background = HAZE.color.copy(DAY); }
    const c = new T.PerspectiveCamera(24, target.width / target.height, 4, 300), round = !!MAPS[i].arena, x = round ? DIAL.x : i ? 26 : 30, z = round ? DIAL.z + 1 : i ? 17 : 20, far = round ? 1.6 : 1; c.position.set(x, 44 * far, z + 40 * far); c.lookAt(x, 0, z); if (i === ROUTE) { c.position.set(41, 15, 52); c.lookAt(29, 0, 15); } sun.target.position.set(x, 0, z); sun.position.copy(sun.target.position).add(SUN); if (i === TOUR) frameTower(c, sun, target.width, target.height, null, true);
    R.setScissorTest(true); R.setScissor(0, 0, w, t); R.setViewport(0, 0, w, t); R.shadowMap.needsUpdate = true; R.render(scene, c); R.setScissorTest(false); scene.fog = null; scene.background = BACK;
    target.getContext('2d').drawImage(canvas, 0, canvas.height - t, w, t, 0, 0, target.width, target.height); for (const [j, m] of maps.entries()) if (m) m.visible = shown[j] ?? false;
  }
  setQuality(2); mapAt(0);
  // Prépare d'avance tous les modèles et réglages de la carte graphique, sous le sol : sinon l'image se fige à chaque nouveau zombie.
  function warm() {
    for (const n of [0, 1, 2, 3, 22]) chief(n, true).put(30, -40, 20, 0, 1); horde(COPY, VIRUS_FIGHT.mark).put(30, -40, 20, 0, 1);
    for (let t = 0; t < FIRST_BOSS; t++) if (t !== FIVES && t !== COPY && t !== GHOST) for (const style of [0, 1, 2]) horde(t, 0, style).put(30, -40, 20, 0, 1);
    for (const n of [0, 1]) crowd('z' + FIVES + n, () => zombie(FIVES, n), 250).put(30, -40, 20, 0, 1);
    for (let n = 0; n < BOSSES.length; n++) chief(n).put(30, -40, 20, 0, 1); horde(BONE, 1).put(30, -40, 20, 0, 1);
    for (const [name, cap] of Object.entries(CAPS)) item(name, cap).at(30, -40, 20, 0, 0, 0, 1);
    beam(1200, -40, 800, 1210, -40, 800, 0.1, '#fff'); puff(1200, -40, 800, 0.1, '#fff'); used = 0; taken = [0, 0]; mark('disc', 1200, 800, 1, '#fff', 0.5, -40); mark('square', 1200, 800, 1, '#fff', 0.5, -40, 0, meet);
    resize(innerWidth, innerHeight, 1); look({ x: 1200, y: 800 }); flush(); show();
  }
  // Conseil de départ d'après la carte graphique : logicielle, intégrée ou dédiée.
  const gl = R.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info'), card = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  const advice = /swiftshader|llvmpipe|basic render|software/i.test(card) ? -1 : /intel|radeon\(tm\) graphics|vega|mali|adreno|powervr/i.test(card) && !/arc/i.test(card) ? 1 : 2;
  if (advice >= 0) warm();
  return { advice, renew, setSharp, get sharp() { return sharp; }, setOptions, dust, intro, card, warm, draw, project, spot, resize, setQuality, shoot, hero, foe, thumb, get unit() { return unit; }, get level() { return level; }, info: R.info, renderer: R };
}
