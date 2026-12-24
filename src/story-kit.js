// Outils communs aux introductions.
export const ease = t => t * t * (3 - 2 * t), clamp = v => Math.max(0, Math.min(1, v));
// Suit des points [instant, x, z] ; renvoie la position, l'orientation et si l'on marche.
export function follow(points, t, rest) {
  let i = 0; while (i < points.length - 2 && t >= points[i + 1][0]) i++;
  const [t0, x0, z0] = points[i], [t1, x1, z1] = points[i + 1], k = clamp((t - t0) / (t1 - t0)), walking = k > 0 && k < 1 && Math.hypot(x1 - x0, z1 - z0) > 0.05;
  return { x: x0 + (x1 - x0) * k, z: z0 + (z1 - z0) * k, yaw: walking ? Math.atan2(x1 - x0, z1 - z0) : rest, walk: walking ? t * 13 : 0 };
}
// Plans de caméra : [instant, point visé x y z, distance, hauteur relative]. Deux plans au même instant font une coupe.
export function shot(shots, t) {
  let i = 0; while (i < shots.length - 2 && t >= shots[i + 1][0]) i++;
  const a = shots[i], b = shots[i + 1], k = ease(clamp((t - a[0]) / (b[0] - a[0] || 1)));
  return a.slice(1).map((v, j) => v + (b[j + 1] - v) * k);
}
