// Fumée, flammes et étincelles : des nuages souples qui s'effilochent, à la place de boules. Deux commandes d'affichage en tout.
import * as T from 'three';
import { grainMap, SHINY } from './look.js';
import { U } from './decor.js';

const MAX = 620, C = new T.Color();
function cloud(scene, hot) {
  const geo = new T.InstancedBufferGeometry(), quad = new T.PlaneGeometry(2, 2), attr = () => { const a = new T.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); a.setUsage(T.DynamicDrawUsage); return a; }, a = attr(), c = attr(), d = attr(), dim = { value: 1 };
  geo.index = quad.index; geo.setAttribute('position', quad.attributes.position); geo.setAttribute('a', a); geo.setAttribute('c', c); geo.setAttribute('d', d);
  // a : place et taille ; c : couleur et force ; d : usure, angle, longueur (étincelle), décalage du motif.
  const m = new T.Mesh(geo, new T.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, blending: hot ? T.AdditiveBlending : T.NormalBlending, uniforms: { grain: { value: grainMap() }, dim },
    vertexShader: `attribute vec4 a, c, d; varying vec4 vc; varying vec3 vd; varying vec2 v;
      void main() { v = position.xy; vc = c; vd = vec3(d.x, d.z, d.w); float s = sin(d.y), k = cos(d.y); vec4 p = viewMatrix * vec4(a.xyz, 1.0);
        p.xy += mat2(k, s, -s, k) * (position.xy * vec2(1.0, d.z > 0.0 ? d.z : 1.0)) * a.w; p.z += min(0.5, a.w); gl_Position = projectionMatrix * p; }`,
    fragmentShader: `varying vec4 vc; varying vec3 vd; varying vec2 v; uniform sampler2D grain; uniform float dim;
      void main() { float r = length(v); if (r > 1.0) discard; vec3 col = vc.rgb; float al;
        if (vd.y > 0.0) { al = pow(1.0 - r, 1.5); col = mix(col, vec3(1.0), (1.0 - r) * 0.6); }
        else {
          float w = texture2D(grain, v * 0.17 + vd.z).a * 0.65 + texture2D(grain, v * 0.4 - vd.z).a * 0.35; w = clamp((w - 0.25) * 2.0, 0.0, 1.0);
          float e = 1.0 - r * r - w * 0.6 - vd.x * 0.9; al = smoothstep(0.0, 0.2, e);
          ${hot ? 'col = mix(col * vec3(1.0, 0.4, 0.16), min(vec3(1.0), col * vec3(1.3, 1.3, 1.1)), smoothstep(0.05, 0.6, e));' : 'col *= dim * (0.78 + 0.34 * smoothstep(-0.8, 0.8, v.y + w * 0.5 - 0.25));'}
        }
        gl_FragColor = vec4(col, al * vc.a);
        #include <colorspace_fragment>
      }`,
  }));
  m.frustumCulled = false; m.visible = false; m.renderOrder = hot ? 9001 : 9000; if (hot) m.layers.enable(SHINY); scene.add(m); let k = 0;
  return {
    dim, m,
    // x et y en points du jeu, h et r en unités 3D.
    put(x, h, y, r, color, force = 1, wear = 0, angle = 0, long = 0, seed = (x + y) * 0.0031) { if (k >= MAX || r <= 0 || force <= 0.01) return; C.set(color); flat ? a.setXYZW(k, x / U, flat.up - y / U + h, flat.z, r) : a.setXYZW(k, x / U, h, y / U, r); c.setXYZW(k, C.r, C.g, C.b, force); d.setXYZW(k++, wear, angle, long, seed); },
    end() { geo.instanceCount = k; m.visible = k > 0; if (k) for (const t of [a, c, d]) { t.clearUpdateRanges(); t.addUpdateRange(0, k * 4); t.needsUpdate = true; } k = 0; },
  };
}
// Taches douces au sol : ombres sous les personnages et traces d'explosion, en une seule commande.
function stains(scene) {
  const n = 420, geo = new T.InstancedBufferGeometry(), quad = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), a = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(T.DynamicDrawUsage); geo.index = quad.index; geo.setAttribute('position', quad.attributes.position); geo.setAttribute('a', a);
  const m = new T.Mesh(geo, new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false,
    vertexShader: 'attribute vec4 a; varying float f; varying vec2 v; void main() { v = position.xz; f = a.w; gl_Position = projectionMatrix * viewMatrix * vec4(a.x + position.x * a.z, 0.022, a.y + position.z * a.z, 1.0); }',
    fragmentShader: 'varying float f; varying vec2 v; void main() { float r = 1.0 - dot(v, v); if (r < 0.0) discard; gl_FragColor = vec4(0.012, 0.012, 0.035, f * r * r); }' }));
  m.frustumCulled = false; m.renderOrder = 0.5; m.visible = false; scene.add(m); let k = 0;
  return { put(x, y, r, force) { if (!flat && k < n && force > 0.01) a.setXYZW(k++, x / U, y / U, r / U, force); }, end() { geo.instanceCount = k; m.visible = k > 0; if (k) { a.clearUpdateRanges(); a.addUpdateRange(0, k * 4); a.needsUpdate = true; } k = 0; } };
}
let flat = null; // vue de côté : hauteur du sol et profondeur
export function particles(scene) {
  const smoke = cloud(scene, false), hot = cloud(scene, true), stain = stains(scene), kinds = new Map(), hsl = {};
  let scars = [];
  // Ce que devient une bouffée d'après sa couleur : 1 fumée, 2 feu, 0 boule pleine (miel, gelée, étincelles colorées).
  const kind = c => { if (!kinds.has(c)) { C.set(c).getHSL(hsl, T.SRGBColorSpace); const chroma = hsl.s * (1 - Math.abs(2 * hsl.l - 1)); kinds.set(c, chroma < 0.17 && hsl.l > 0.2 ? 1 : hsl.s > 0.6 && hsl.h > 0.02 && hsl.h < 0.125 && hsl.l > 0.48 ? 2 : 0); } return kinds.get(c); };
  return {
    smoke, hot, stain, side(o) { flat = o; },
    // Vrai si la bouffée a été prise en charge ici.
    puff(x, h, y, r, c) { if (r < 0.1 || typeof c !== 'string') return r <= 0; const k = kind(c); if (k === 1) smoke.put(x, h, y, r * 1.75, c, 0.62, 0.05); else if (k === 2) hot.put(x, h, y, r * 1.8, c, 0.8, 0.05); return k > 0; },
    // Explosion : boule de feu qui se déchire, fumée qui monte, étincelles en gerbe. t de 0 à 1, k : quantité.
    boom({ x, y, r, t, dust }, k = 1) {
      const S = r / U, e = 1 - (1 - t) ** 3, sd = x * 0.37 + y * 0.11, n = Math.round, half = Math.min(1, S / 2.2) * 0.35 + 0.65;
      for (let j = 0, N = n(15 * k); j < N; j++) { const q = j * 2.4 + sd, d = r * (0.25 + j % 5 * 0.16) * e; smoke.put(x + Math.cos(q) * d, 0.35 + e * (0.4 + j % 4 * 0.36) * half + t * 0.45, y + Math.sin(q) * d, S * (0.27 + 0.15 * e), dust ? ['#d8d2c8', '#b9b2ab', '#efeae2'][j % 3] : ['#6b6068', '#8a7d80', '#544a55'][j % 3], Math.min(1, t * 7) * 0.8, Math.max(0, t - 0.35) * 1.15, j, 0, j * 0.13 + sd); }
      if (dust) return;
      for (let j = 0, N = n(13 * k); j < N; j++) { const q = j * 2.4 + sd + 1, d = r * (0.12 + j % 5 * 0.15) * e; hot.put(x + Math.cos(q) * d, 0.3 + e * (0.3 + j % 4 * 0.3) * half, y + Math.sin(q) * d, S * (0.25 + 0.2 * e), ['#ff9226', '#ffae3c', '#ff7015'][j % 3], 0.62, t * 1.1, j, 0, j * 0.17 + sd); }
      for (let j = 0, N = n(24 * k); j < N; j++) { const q = j * 2.39996 + sd, v = 0.75 + j * 7 % 10 / 9, d = r * 1.35 * v * e; hot.put(x + Math.cos(q) * d, 0.3 + v * 5.5 * t * (1 - t), y + Math.sin(q) * d * 0.95, 0.05 + 0.05 * (1 - t), '#ffc860', 1 - t, 0, Math.atan2(-Math.sin(q), Math.cos(q)) - Math.PI / 2, 3 * (1 - t) + 1.01); }
      hot.put(x, 0.9, y, S * 1.5 * (1 - t * 0.5), '#ff9a40', 0.3 * (1 - t) ** 2, 0, 0, 1.001);
    },
    scar(x, y, r) { scars.push({ x, y, r, t: 0 }); if (scars.length > 16) scars.shift(); },
    // light : clarté ambiante, de 0 à 1.
    end(dt = 0, light = 1) { scars = scars.filter(o => (o.t += dt / 5) < 1); for (const o of scars) stain.put(o.x, o.y, o.r * 0.95, 0.62 * Math.min(1, o.t * 60) * (1 - o.t)); smoke.dim.value = light; smoke.end(); hot.end(); stain.end(); },
    clear() { scars = []; },
  };
}
