// Small 3D-cartoon kit: smooth organic bodies (SDF -> surface nets), fur, tufts, grass.
import * as T from 'three';

export type V = [number, number, number];
export type Sdf = (x: number, y: number, z: number) => number;
export const rng = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** smooth 0..1 between t0 and t1 */
export const ss = (t: number, t0: number, t1: number) => { const k = clamp((t - t0) / (t1 - t0)); return k * k * (3 - 2 * k); };

export const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const ell = (c: V, r: V): Sdf => (x, y, z) => {
  const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2];
  const k0 = Math.hypot(a, b, d), k1 = Math.hypot(a / r[0], b / r[1], d / r[2]);
  return k1 < 1e-6 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
};
export const cap = (a: V, b: V, r1: number, r2: number): Sdf => (x, y, z) => {
  const ba = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], pa = [x - a[0], y - a[1], z - a[2]];
  const h = clamp((pa[0] * ba[0] + pa[1] * ba[1] + pa[2] * ba[2]) / (ba[0] ** 2 + ba[1] ** 2 + ba[2] ** 2));
  return Math.hypot(pa[0] - ba[0] * h, pa[1] - ba[1] * h, pa[2] - ba[2] * h) - mix(r1, r2, h);
};
export const blend = (k: number, ...fs: Sdf[]): Sdf => (x, y, z) => { let d = 1e3; for (const f of fs) d = smin(d, f(x, y, z), k); return d; };

/** Surface nets: turns an SDF into a smooth mesh. `color` paints each vertex. */
export const mesh = (f: Sdf, lo: V, hi: V, h: number, color?: (x: number, y: number, z: number) => T.Color) => {
  const n = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / h) + 1);
  const id = (i: number, j: number, k: number) => i + n[0] * (j + n[1] * k);
  const g = new Float32Array(n[0] * n[1] * n[2]);
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) g[id(i, j, k)] = f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  const vid = new Int32Array(g.length).fill(-1), pos: number[] = [], nor: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    let c = 0, sx = 0, sy = 0, sz = 0;
    const at = (a: number, b: number, d: number) => g[id(i + a, j + b, k + d)];
    for (const [a, b] of EDGES) {
      const u = at(a[0], a[1], a[2]), v = at(b[0], b[1], b[2]);
      if (u < 0 === v < 0) continue;
      const w = u / (u - v); c++;
      sx += mix(a[0], b[0], w); sy += mix(a[1], b[1], w); sz += mix(a[2], b[2], w);
    }
    if (!c) continue;
    const x = lo[0] + (i + sx / c) * h, y = lo[1] + (j + sy / c) * h, z = lo[2] + (k + sz / c) * h, e = h * 0.5;
    vid[id(i, j, k)] = pos.length / 3; pos.push(x, y, z);
    const N = new T.Vector3(f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)).normalize();
    nor.push(N.x, N.y, N.z); uv.push((x + z) * 0.35, (y + z * 0.4) * 0.35);
    if (color) { const q = color(x, y, z); col.push(q.r, q.g, q.b); }
  }
  const tri = (a: number, b: number, c: number) => {
    if (a < 0 || b < 0 || c < 0) return;
    const p = (q: number) => new T.Vector3(pos[q * 3], pos[q * 3 + 1], pos[q * 3 + 2]);
    const A = p(a), N = p(b).sub(A).cross(p(c).sub(A));
    if (N.x * nor[a * 3] + N.y * nor[a * 3 + 1] + N.z * nor[a * 3 + 2] < 0) idx.push(a, c, b); else idx.push(a, b, c);
  };
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) {
    const s = g[id(i, j, k)] < 0;
    const quad = (a: number, b: number, c: number, d: number) => { tri(a, b, c); tri(a, c, d); };
    if (s !== g[id(i + 1, j, k)] < 0) quad(vid[id(i, j - 1, k - 1)], vid[id(i, j, k - 1)], vid[id(i, j, k)], vid[id(i, j - 1, k)]);
    if (s !== g[id(i, j + 1, k)] < 0) quad(vid[id(i - 1, j, k - 1)], vid[id(i, j, k - 1)], vid[id(i, j, k)], vid[id(i - 1, j, k)]);
    if (s !== g[id(i, j, k + 1)] < 0) quad(vid[id(i - 1, j - 1, k)], vid[id(i, j - 1, k)], vid[id(i, j, k)], vid[id(i - 1, j, k)]);
  }
  const G = new T.BufferGeometry();
  G.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  G.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  if (color) G.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  G.setIndex(idx);
  return G;
};
const EDGES: [V, V][] = [];
for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) { const v = (q: number): V => [q & 1, (q >> 1) & 1, (q >> 2) & 1]; EDGES.push([v(a), v(a | b)]); }

/** Soft hair: strands take the light of the body under them (per-instance normal `aN`), roots a bit darker than tips. */
export const softHair = (amount: number, root: number, tip: number) => {
  const m = new T.MeshStandardMaterial({roughness: 0.9});
  m.onBeforeCompile = (q) => {
    q.vertexShader = 'attribute vec3 aN;\n' + q.vertexShader
      .replace('#include <color_vertex>', `#include <color_vertex>\n vColor.rgb *= mix(${root.toFixed(3)}, ${tip.toFixed(3)}, clamp(position.y, 0., 1.));`)
      .replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>\n transformedNormal = normalize(mix(normalize(transformedNormal), normalize(normalMatrix * aN), ${amount.toFixed(3)}));`);
  };
  m.customProgramCacheKey = () => `hair${amount}_${root}_${tip}`;
  return m;
};
/** Short fur: thin instanced strands on a mesh. `len` can return 0 to leave bare skin. */
export const fur = (G: T.BufferGeometry, count: number, len: (x: number, y: number, z: number) => number, comb: V, seed = 7, wid = 0.011) => {
  const r = rng(seed), P = G.getAttribute('position'), N = G.getAttribute('normal'), C = G.getAttribute('color'), I = G.getIndex()!;
  const cone = new T.ConeGeometry(1, 1, 3, 1, true); cone.translate(0, 0.5, 0);
  const nT = I.count / 3, area: number[] = []; let sum = 0;
  const v = (q: number) => new T.Vector3().fromBufferAttribute(P as any, q);
  for (let t = 0; t < nT; t++) { const a = v(I.getX(t * 3)); sum += v(I.getX(t * 3 + 1)).sub(a).cross(v(I.getX(t * 3 + 2)).sub(a)).length(); area.push(sum); }
  const M = new T.InstancedMesh(cone, softHair(1, 0.93, 1.05), count), aN = new Float32Array(count * 3);
  const up = new T.Vector3(0, 1, 0), m = new T.Matrix4(), c = new T.Color(); let k = 0;
  for (let i = 0; i < count; i++) {
    const s = r() * sum; let lo = 0, hi = nT - 1; while (lo < hi) { const q = (lo + hi) >> 1; if (area[q] < s) lo = q + 1; else hi = q; }
    const q = I.getX(lo * 3 + Math.floor(r() * 3)), q2 = I.getX(lo * 3 + Math.floor(r() * 3));
    const p = v(q).lerp(v(q2), r()), L = len(p.x, p.y, p.z); if (L <= 0) continue;
    const d = new T.Vector3().fromBufferAttribute(N as any, q).multiplyScalar(0.55).add(new T.Vector3(comb[0] + (r() - 0.5) * 0.3, comb[1] + (r() - 0.5) * 0.3, comb[2] + (r() - 0.5) * 0.3)).normalize();
    m.compose(p, new T.Quaternion().setFromUnitVectors(up, d), new T.Vector3(wid, L * (0.7 + r() * 0.6), wid)); M.setMatrixAt(k, m);
    if (C) c.fromBufferAttribute(C as any, q); c.multiplyScalar(0.97 + r() * 0.06); M.setColorAt(k, c); aN.set([N.getX(q), N.getY(q), N.getZ(q)], k * 3); k++;
  }
  M.count = k; cone.setAttribute('aN', new T.InstancedBufferAttribute(aN, 3)); M.receiveShadow = true; M.frustumCulled = false;
  return M;
};

/** Tapered, bent lock of hair along +Y (mane, tail tuft). */
export const lock = (bend = 0.35, ws = 14, hs = 18, wave = 0) => {
  const g = new T.SphereGeometry(1, ws, hs); const p = g.getAttribute('position') as T.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const y = (p.getY(i) + 1) / 2, w = 1 - 0.5 * y; p.setXYZ(i, p.getX(i) * w, y, p.getZ(i) * w * 0.6 + bend * y * y + wave * Math.sin(y * 7)); }
  g.computeVertexNormals(); return g;
};
/** Split every lock into a clump of fine hairs that share the clump's soft shading. */
export const hairClumps = (list: {p: V; d: V; s: V; c: T.Color; roll?: number}[], n: number, centre: V, seed = 4) => {
  const r = rng(seed), out: Lock[] = [], nor: number[] = [], g = lock(5.2, 6, 12, 0.9);
  for (const o of list) for (let i = 0; i < n; i++) {
    const a = r() * 6.283, q = Math.sqrt(r()) * o.s[0] * 0.85, j = () => (r() - 0.5) * 0.22;
    out.push({p: [o.p[0] + Math.cos(a) * q, o.p[1] + Math.sin(a) * q, o.p[2] + (r() - 0.5) * o.s[0]], d: [o.d[0] + j(), o.d[1] + j(), o.d[2] + j()], fall: [Math.sign(o.d[0]) * 0.7 + (r() - 0.5) * 0.5, -1, -0.45 + (r() - 0.5) * 0.5], s: [o.s[0] * 0.2, o.s[1] * (0.85 + r() * 0.3), o.s[0] * 0.27], c: o.c.clone().multiplyScalar(0.93 + r() * 0.14), roll: (o.roll ?? 0) + (r() - 0.5) * 0.7});
    const v = new T.Vector3(o.p[0] - centre[0], o.p[1] - centre[1], o.p[2] - centre[2] + 0.35).normalize(); nor.push(v.x, v.y, v.z);
  }
  g.setAttribute('aN', new T.InstancedBufferAttribute(new Float32Array(nor), 3));
  return instances(g, softHair(0.88, 0.74, 1.1), out);
};
type Lock = {p: V; d: V; s: V; c: T.Color; roll?: number; fall?: V};
export const instances = (g: T.BufferGeometry, mat: T.Material, list: Lock[]) => {
  const M = new T.InstancedMesh(g, mat, list.length), m = new T.Matrix4(), up = new T.Vector3(0, 1, 0);
  list.forEach((o, i) => {
    const q = new T.Quaternion().setFromUnitVectors(up, new T.Vector3(...o.d).normalize()); if (o.roll) q.multiply(new T.Quaternion().setFromAxisAngle(up, o.roll));
    if (o.fall) { const y = new T.Vector3(...o.d).normalize(), z = new T.Vector3(...o.fall); z.addScaledVector(y, -z.dot(y)).normalize(); q.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(y, z), y, z)); }
    m.compose(new T.Vector3(...o.p), q, new T.Vector3(...o.s)); M.setMatrixAt(i, m); M.setColorAt(i, o.c);
  });
  M.castShadow = M.receiveShadow = true; M.frustumCulled = false; return M;
};

/** Grey noise picture used as a bump map (wrinkled skin, rock). */
export const noiseTex = (size: number, stretch: number, seed = 3) => {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d')!, r = rng(seed);
  x.fillStyle = '#888'; x.fillRect(0, 0, size, size);
  for (let i = 0; i < 1500; i++) { const a = r() * size, b = r() * size, w = 10 + r() * 50; x.strokeStyle = r() > 0.55 ? 'rgba(20,20,20,.28)' : 'rgba(240,240,240,.18)'; x.lineWidth = 1 + r() * 2.5; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + w / 2, b + (r() - 0.5) * 16, a + w, b + (r() - 0.5) * 12 * stretch); x.stroke(); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t;
};
