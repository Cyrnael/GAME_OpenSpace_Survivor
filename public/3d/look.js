// Rendu des matières : grain des surfaces, assombrissement des pieds de meubles, et les réglages facultatifs (contour, reflet, lumières).
// Un réglage coupé retire son calcul de la carte graphique : il ne coûte alors plus rien.
import * as T from 'three';

export const LOOK = { grain: true, rim: false, sun: false };
const skins = new Set(), sunny = { value: 0 };
let noise; // une seule image répétée partout. rouge : fil du bois ; vert : tissu ; bleu : béton ; quatrième : nuages
export function grainMap() {
  if (noise) return noise;
  const n = 256, data = new Uint8Array(n * n * 4), rnd = (x, y, s) => { const v = Math.sin((x % s + s) % s * 127.1 + ((y % s + s) % s) * 311.7 + s * 17.3) * 43758.5453; return v - Math.floor(v); };
  const soft = (x, y, s, t) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (p, q) => { const w = Math.sin(((p % s) + s) % s * 127.1 + ((q % t) + t) % t * 311.7 + s * 17.3) * 43758.5453; return w - Math.floor(w); }; return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n, v = y / n, k = (y * n + x) * 4;
    const wood = soft(u * 4, v * 64, 4, 64) * 0.6 + soft(u * 8, v * 128, 8, 128) * 0.4;
    const weave = 0.5 + 0.22 * Math.sin(x * Math.PI / 2) * Math.sin(y * Math.PI / 2) + (rnd(x, y, n) - 0.5) * 0.7;
    const stone = soft(u * 5, v * 5, 5, 5) * 0.34 + soft(u * 13, v * 13, 13, 13) * 0.26 + soft(u * 48, v * 48, 48, 48) * 0.2 + rnd(x, y, n) * 0.2;
    data[k] = wood * 255; data[k + 1] = Math.max(0, Math.min(1, weave)) * 255; data[k + 2] = stone * 255; data[k + 3] = (soft(u * 6, v * 6, 6, 6) * 0.5 + soft(u * 14, v * 14, 14, 14) * 0.32 + soft(u * 30, v * 30, 30, 30) * 0.18) * 255;
  }
  noise = new T.DataTexture(data, n, n); noise.wrapS = noise.wrapT = T.RepeatWrapping; noise.magFilter = T.LinearFilter; noise.minFilter = T.LinearMipmapLinearFilter; noise.generateMipmaps = true; noise.anisotropy = 2; noise.needsUpdate = true;
  return noise;
}
// Force du grain, selon la surface : meuble (bois si la couleur est chaude, peinture sinon), objet, personnage, sol.
const GRAIN = {
  furniture: `bool warm = c.r > c.b * 1.45 && c.b > c.r * 0.07 && c.r > 0.03 && c.g > c.r * 0.38 && c.g < c.r * 0.86; vec4 q = texture2D(grain, p * (warm ? 0.55 : 0.4)); k = warm ? 1.0 + (q.r - 0.5) * 0.46 : 1.0 + (q.b - 0.5) * 0.3; roughnessFactor = clamp(roughnessFactor + (warm ? (q.r - 0.5) * 0.4 : (q.b - 0.5) * 0.35), 0.15, 1.0);`,
  smooth: 'k = 1.0 + (texture2D(grain, p * 0.4).b - 0.5) * 0.24;',
  figure: 'k = 1.0 + (texture2D(grain, p * 1.6).g - 0.5) * 0.2;',
  carpet: 'k = 1.0 + (texture2D(grain, p * 1.1).g - 0.5) * 0.5 + (texture2D(grain, p * 0.09).b - 0.5) * 0.3;',
  concrete: 'vec4 q = texture2D(grain, p * 0.23); k = 1.0 + (q.b - 0.5) * 0.42 + (texture2D(grain, p * 0.041).b - 0.5) * 0.35; roughnessFactor = clamp(roughnessFactor + (q.b - 0.5) * 0.5, 0.2, 1.0);',
};
// cover : image posée par-dessus la matière, sur toute la surface (tapis, ombres sous les meubles).
export function matter(m, kind = 'furniture', cover = null) {
  m.customProgramCacheKey = () => ['matiere', kind, !!cover, LOOK.grain, LOOK.rim && kind === 'figure', LOOK.sun].join();
  m.onBeforeCompile = sh => {
    const rim = LOOK.rim && kind === 'figure', { grain, sun } = LOOK; if (!grain && !rim && !sun && !cover) return;
    sh.uniforms.grain = { value: grainMap() }; sh.uniforms.sunny = sunny; sh.uniforms.cover = { value: cover };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vG, vH, vW; varying vec2 vC;').replace('#include <project_vertex>', `#include <project_vertex>
      ${cover ? 'vC = uv;' : 'vC = vec2(0.0);'}
      vG = position; vH = normal; { vec4 w = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        w = instanceMatrix * w;
      #endif
      vW = (modelMatrix * w).xyz; }`);
    let f = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vG, vH, vW; uniform sampler2D grain, cover; uniform float sunny; varying vec2 vC;');
    if (cover) f = f.replace('#include <map_fragment>', '#include <map_fragment>\n { vec4 q = texture2D(cover, vC); diffuseColor.rgb = mix(diffuseColor.rgb, q.rgb, q.a); }');
    if (grain) f = f.replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
      { vec3 a = abs(vH), c = diffuseColor.rgb; vec2 p = a.y > max(a.x, a.z) ? vG.xz : a.x > a.z ? vG.zy : vG.xy; float k; ${GRAIN[kind]} diffuseColor.rgb *= k; }`);
    // Soleil par les fenêtres : de grands carreaux de lumière en biais, qui montent sur les meubles.
    const late = `${sun ? `{ vec2 g = mat2(0.94, 0.34, -0.34, 0.94) * (vW.xz + vec2(0.62, 0.33) * vW.y); vec2 c = abs(fract(g / vec2(13.0, 9.0)) - 0.5) * vec2(13.0, 9.0);
        float w = (1.0 - smoothstep(3.2, 4.1, c.x)) * (1.0 - smoothstep(2.0, 2.9, c.y)) * smoothstep(0.02, 0.22, abs(c.x - 1.4)); outgoingLight *= mix(vec3(1.0), mix(vec3(0.84, 0.86, 0.94), vec3(1.2, 1.12, 1.0), w), sunny); }` : ''}
      ${rim ? '{ float e = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.6) * smoothstep(-0.2, 0.7, normal.y + 0.35 * normal.x); outgoingLight += e * vec3(0.55, 0.66, 0.85); }' : ''}`;
    sh.fragmentShader = f.replace('#include <opaque_fragment>', late + '\n#include <opaque_fragment>');
  };
  skins.add(m); return m;
}
export function setLook(o) { if (Object.keys(o).every(k => LOOK[k] === o[k])) return; Object.assign(LOOK, o); for (const m of skins) m.needsUpdate = true; }
export const sunlight = v => { sunny.value = v; };

// Pieds des meubles et bas des murs plus sombres, une fois pour toutes, dans les couleurs du modèle.
export function ground(geo, reach = 0.9, force = 0.42) {
  if (!geo) return geo; const p = geo.attributes.position, n = geo.attributes.normal, c = geo.attributes.color;
  for (let i = 0; i < p.count; i++) { const low = 1 - Math.min(1, Math.max(0, p.getY(i)) / reach), side = 1 - Math.max(0, n.getY(i)), k = 1 - force * low * side; if (p.getY(i) > 0.012) c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); }
  return geo;
}
// Ombre douce sous le mobilier, peinte dans l'image du sol. boxes : rectangles en points du jeu ; k : points de l'image par point du jeu.
export function contact(g, boxes, k = 1, force = 0.5) {
  g.save(); g.shadowColor = `rgba(8,8,20,${force})`; g.fillStyle = '#000';
  for (const [blur, grow] of [[26, 0], [9, 2]]) { g.shadowBlur = blur * k; g.shadowOffsetX = 20000; for (const b of boxes) { if (b.round) { g.beginPath(); g.arc(b.x * k - 20000, b.y * k, (b.round + grow) * k, 0, 7); g.fill(); } else g.fillRect((b.x - grow) * k - 20000, (b.y - grow) * k, (b.w + grow * 2) * k, (b.h + grow * 2) * k); } }
  g.restore();
}

// Découpe un grand décor en carreaux : la carte graphique saute ceux qui sont hors de l'image.
export function tiles(geo, size = 10) {
  const p = geo.attributes.position, idx = geo.index.array, bins = new Map();
  for (let i = 0; i < idx.length; i += 3) { const mid = f => Math.floor((p[f](idx[i]) + p[f](idx[i + 1]) + p[f](idx[i + 2])) / 3 / size), key = mid('getX') + ',' + mid('getZ'); if (!bins.has(key)) bins.set(key, []); bins.get(key).push(idx[i], idx[i + 1], idx[i + 2]); }
  return [...bins.values()].map(list => {
    const seen = new Map(), g = new T.BufferGeometry(), index = list.map(v => { if (!seen.has(v)) seen.set(v, seen.size); return seen.get(v); });
    for (const name of Object.keys(geo.attributes)) { const a = geo.attributes[name], n = a.itemSize, out = new Float32Array(seen.size * n); let j = 0; for (const v of seen.keys()) { for (let c = 0; c < n; c++) out[j * n + c] = a.array[v * n + c]; j++; } g.setAttribute(name, new T.BufferAttribute(out, n)); }
    g.setIndex(index); return g;
  });
}

// Contour sombre : la même forme, à peine gonflée, vue de l'intérieur. Son épaisseur suit la distance, pour rester un trait fin même en gros plan.
// Le trait est aussi reculé dans l'image : seul le tour du personnage est souligné, pas chaque détail posé sur lui.
const ink = new T.MeshBasicMaterial({ color: '#1b1830', side: T.BackSide });
ink.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `
  mat4 pose = modelViewMatrix;
  #ifdef USE_INSTANCING
    pose = modelViewMatrix * instanceMatrix;
  #endif
  vec4 mvPosition = pose * vec4(transformed, 1.0);
  mvPosition.xyz += normalize(mat3(pose) * normal) * min(0.034, -mvPosition.z * 0.0042 / projectionMatrix[1][1]);
  mvPosition.xyz += normalize(mvPosition.xyz) * 0.16;
  gl_Position = projectionMatrix * mvPosition;
  // Trop près de la caméra, le personnage est coupé : sans cela, il n'en resterait qu'une silhouette noire.
  if (-(pose * vec4(0.0, 0.0, 0.0, 1.0)).z < projectionMatrix[3][2] / (projectionMatrix[2][2] - 1.0) + 0.7) gl_Position = vec4(0.0, 0.0, 2.0, 1.0);`); };
export function outline(m) {
  const geo = m.geometry, g = new T.BufferGeometry(), p = geo.attributes.position, n = geo.attributes.normal, sum = new Map(), keys = [];
  for (let i = 0; i < p.count; i++) { const k = Math.round(p.getX(i) * 500) + ',' + Math.round(p.getY(i) * 500) + ',' + Math.round(p.getZ(i) * 500), v = sum.get(k) ?? new T.Vector3(); keys.push(k); v.x += n.getX(i); v.y += n.getY(i); v.z += n.getZ(i); sum.set(k, v); }
  const out = new Float32Array(p.count * 3); for (const v of sum.values()) v.normalize();
  for (let i = 0; i < p.count; i++) { const v = sum.get(keys[i]); out.set([v.x, v.y, v.z], i * 3); }
  g.setAttribute('position', p); g.setAttribute('normal', new T.BufferAttribute(out, 3)); g.setIndex(geo.index);
  const o = new T.InstancedMesh(g, ink, 1); o.instanceMatrix = m.instanceMatrix; o.frustumCulled = false; return o;
}

// Lumières qui rayonnent : les objets lumineux (couche 1) sont redessinés seuls, en petit, floutés, puis ajoutés à l'image.
export const SHINY = 1;
export function halo(R) {
  const make = () => new T.WebGLRenderTarget(4, 4, { depthBuffer: false }), a = make(), b = make(), lens = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2)), room = new T.Scene(), old = new T.Color(), size = new T.Vector2(); room.add(quad); quad.frustumCulled = false;
  const vertexShader = 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', base = { vertexShader, depthTest: false, depthWrite: false, toneMapped: false };
  const blur = new T.ShaderMaterial({ ...base, uniforms: { map: { value: null }, d: { value: new T.Vector2() } }, fragmentShader: 'varying vec2 v; uniform sampler2D map; uniform vec2 d; void main() { vec3 c = texture2D(map, v).rgb * 0.2; for (int i = 1; i < 5; i++) { float w = i == 1 ? 0.17 : i == 2 ? 0.12 : i == 3 ? 0.07 : 0.04; vec2 o = d * (float(i) * 1.7); c += (texture2D(map, v + o).rgb + texture2D(map, v - o).rgb) * w; } gl_FragColor = vec4(c, 1.0); }' });
  const add = new T.ShaderMaterial({ ...base, transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: { map: { value: null } }, fragmentShader: 'varying vec2 v; uniform sampler2D map; void main() { gl_FragColor = vec4(pow(texture2D(map, v).rgb, vec3(0.75)) * 0.42, 0.0); }' });
  const pass = (mat, from, to, x = 0, y = 0) => { quad.material = mat; mat.uniforms.map.value = from.texture; mat.uniforms.d?.value.set(x, y); R.setRenderTarget(to); R.render(room, lens); };
  return (scene, cam) => {
    R.getDrawingBufferSize(size); const w = Math.max(2, size.x >> 2), h = Math.max(2, size.y >> 2); if (a.width !== w || a.height !== h) { a.setSize(w, h); b.setSize(w, h); }
    const back = scene.background, alpha = R.getClearAlpha(), auto = R.autoClear; R.getClearColor(old); scene.background = null; R.setClearColor(0, 1); cam.layers.set(SHINY); R.setRenderTarget(a); R.render(scene, cam); cam.layers.set(0); scene.background = back;
    pass(blur, a, b, 1 / w, 0); pass(blur, b, a, 0, 1 / h); pass(blur, a, b, 2.2 / w, 0); pass(blur, b, a, 0, 2.2 / h);
    R.autoClear = false; pass(add, a, null); R.autoClear = auto; R.setClearColor(old, alpha);
  };
}
