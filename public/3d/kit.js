// Boîte à outils des modèles : on assemble des formes simples colorées, fondues ensuite en une seule géométrie rapide à afficher.
import * as T from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const cache = new Map(), once = (key, make) => { if (!cache.has(key)) { const g = make(); cache.set(key, g.index ? g.toNonIndexed() : g); } return cache.get(key); };
const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3(), N = new T.Matrix3(), V = new T.Vector3(), C = new T.Color();

export class Kit {
  // detail(true) : formes plus rondes, pour les portraits vus de près ; en jeu, des formes légères.
  static detail(on) { Kit.next = on; }
  constructor() { this.fine = !!Kit.next; this.solid = [[], [], []]; this.glow = [[], [], []]; this.stack = [new T.Matrix4()]; }

  // Déplace tout ce qui est ajouté dans fn. rot : angles x, y, z.
  at(x, y, z, fn, rot = [0, 0, 0], s = 1) {
    this.stack.push(this.stack.at(-1).clone().multiply(M.compose(P.set(x, y, z), Q.setFromEuler(E.set(...rot, 'YXZ')), S.setScalar(s))));
    fn(this); this.stack.pop(); return this;
  }

  // o : rot, scale, glow (couleur vive, sans ombrage)
  add(geo, color, x, y, z, o = {}) {
    const [pos, nor, col] = o.glow ? this.glow : this.solid, a = geo.attributes.position, n = geo.attributes.normal;
    M.compose(P.set(x, y, z), Q.setFromEuler(E.set(...(o.rot ?? [0, 0, 0]), 'YXZ')), S.set(...(o.scale ?? [1, 1, 1]))).premultiply(this.stack.at(-1)); N.getNormalMatrix(M);
    C.set(color);
    for (let i = 0; i < a.count; i++) {
      V.fromBufferAttribute(a, i).applyMatrix4(M); pos.push(V.x, V.y, V.z);
      V.fromBufferAttribute(n, i).applyMatrix3(N).normalize(); nor.push(V.x, V.y, V.z);
      col.push(C.r, C.g, C.b);
    }
    return this;
  }
  box(w, h, d, c, x = 0, y = 0, z = 0, o) { return this.add(once('b' + [w, h, d], () => new T.BoxGeometry(w, h, d)), c, x, y, z, o); }
  soft(w, h, d, c, x = 0, y = 0, z = 0, r = 0.06, o) {
    if (!this.fine && Math.max(w, h, d) < 0.3) return this.box(w, h, d, c, x, y, z, o); // trop petit pour qu'un arrondi se voie
    return this.add(once('r' + [w, h, d, r, this.fine], () => new RoundedBoxGeometry(w, h, d, this.fine ? 2 : 1, Math.min(r, w / 2.02, h / 2.02, d / 2.02))), c, x, y, z, o);
  }
  ball(r, c, x = 0, y = 0, z = 0, o) { const k = this.sides(r > 0.3 ? 14 : r > 0.12 ? 9 : 6, 1.5); return this.add(once('s' + [r, k], () => new T.SphereGeometry(r, k, Math.round(k * 0.65))), c, x, y, z, o); }
  // Boule grossière, aplatie : bourrelets des doudounes, présents en grand nombre à l'écran.
  blob(r, n, c, x = 0, y = 0, z = 0, o) { const k = this.sides(n, 1.6); return this.add(once('l' + [r, k], () => new T.SphereGeometry(r, k, k >> 1)), c, x, y, z, o); }
  tube(a, b, h, c, x = 0, y = 0, z = 0, o) { const k = o?.sides ?? this.sides(Math.max(a, b) > 1.2 ? 30 : Math.max(a, b) > 0.25 ? 14 : Math.max(a, b) > 0.06 ? 8 : 5, 1.5); return this.add(once('t' + [a, b, h, k], () => new T.CylinderGeometry(a, b, h, k)), c, x, y, z, o); }
  pill(r, h, c, x = 0, y = 0, z = 0, o) { const k = this.sides(r > 0.2 ? 14 : 7, 1.4); return this.add(once('p' + [r, h, k], () => new T.CapsuleGeometry(r, h, this.fine ? 4 : r > 0.2 ? 3 : 2, k)), c, x, y, z, o); }
  cone(r, h, c, x = 0, y = 0, z = 0, o) { const k = this.sides(7, 1.7); return this.add(once('c' + [r, h, k], () => new T.ConeGeometry(r, h, k)), c, x, y, z, o); }
  ring(r, t, c, x = 0, y = 0, z = 0, o = {}) { const arc = Math.min(o.arc ?? 7, Math.PI * 2), k = this.sides(r > 1.2 ? 32 : r > 0.2 ? 16 : 9, 1.8), j = this.sides(t > 0.08 ? 7 : 4, 1.6); return this.add(once('o' + [r, t, arc, k], () => new T.TorusGeometry(r, t, j, k, arc)), c, x, y, z, o); }
  dome(r, c, x = 0, y = 0, z = 0, open = 1.45, o) { const k = this.sides(14, 1.5); return this.add(once('d' + [r, open, k], () => new T.SphereGeometry(r, k, k >> 1, 0, Math.PI * 2, 0, open)), c, x, y, z, o); }
  // Forme libre : rows lignes de cols points, donnés par fn(ligne, colonne) → [x, y, z]. L'arrondi de la lumière est calculé tout seul.
  sheet(rows, cols, fn, c, o = {}) {
    const p = [], idx = [], g = new T.BufferGeometry(), w = o.loop ? cols : cols - 1;
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) p.push(...fn(i / (rows - 1), o.loop ? j / cols : j / (cols - 1), i));
    for (let i = 0; i < rows - 1; i++) for (let j = 0; j < w; j++) { const a = i * cols + j, b = i * cols + (j + 1) % cols, d = a + cols, e = b + cols; idx.push(a, d, b, b, d, e); }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return this.add(g.toNonIndexed(), c, 0, 0, 0, o);
  }
  // Forme tournée autour d'un axe vertical : profil [[hauteur, rayon], …] de haut en bas.
  turn(profile, n, c, x = 0, y = 0, z = 0, o = {}) { const k = this.sides(n, 1.4); return this.at(x, y, z, q => q.sheet(profile.length, k, (_, v, i) => { const a = v * Math.PI * 2, [h, r] = profile[i]; return [Math.sin(a) * r, h, Math.cos(a) * r]; }, c, { ...o, loop: true })); }
  // Trait peint sur une surface arrondie (visage, buste) : points [x, y, demi-largeur]. on(x, y, écart) donne le point de la surface.
  stroke(on, pts, c, off = 0.006, bulge = 0.006) {
    const n = pts.length, side = pts.map((_, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
    return this.sheet(n, 5, (_, v, i) => { const [x, y, w] = pts[i], [sx, sy] = side[i], e = v * 2 - 1; return on(x + sx * w * e, y + sy * w * e, Math.abs(e) > 0.9 ? off * 0.45 : off + bulge * (1 - e * e)); }, c);
  }
  // Fil le long d'une boucle fermée (monture de lunettes).
  wire(pts, r, c) { return this.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), true), pts.length, r, 4, true).toNonIndexed(), c, 0, 0, 0); }
  sides(n, k) { return this.fine ? Math.round(n * k) : n; }

  build(part = 'solid') {
    const [pos, nor, col] = this[part];
    if (!pos.length) return null;
    const g = new T.BufferGeometry();
    for (const [name, data] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(name, new T.Float32BufferAttribute(data, 3));
    return mergeVertices(g, 1e-3);
  }
}
