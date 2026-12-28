// Animals + props for the long video "Jungle Ka Asli Raja Kaun?" (locked 3D look): hyena, crocodile, hippo, rhino,
// a running lion body, gold crown, river, loudspeaker, tree. Geometry is built once and shared by every copy.
import * as T from 'three';
import {BALL, C, LOOK, add, blink, eye, grp, makeLion, setEye, std, taper} from './Africa3D';
import {tube} from './Haathi3D';
import {Lion, dress} from './Sherni3D';
import {Sdf, V, blend, cap, clamp, ell, fur, hairClumps, instances, mesh, mix, noiseTex, rng, ss} from './kit';

const memo = <X,>(f: () => X) => { let v: X | undefined; return () => (v ??= f()); };
const share = (M: T.InstancedMesh) => { const q = new T.InstancedMesh(M.geometry, M.material, M.count); q.instanceMatrix = M.instanceMatrix; q.instanceColor = M.instanceColor; q.receiveShadow = true; q.frustumCulled = false; return q; };
const paint = std({vertexColors: true});
type Leg = {p: V; h: number; r1: number; r2: number; foot: V};
const legGeo = (l: Leg, col: (y: number) => T.Color) => {
  const w = Math.max(l.r1, l.foot[0]) + 0.08, b = Math.max(l.r1, l.foot[2] * 0.7) + 0.08;
  return mesh(blend(0.12, cap([0, 0, 0], [0, -l.h + l.foot[1] * 1.3, 0], l.r1, l.r2), ell([0, -l.h + l.foot[1], l.foot[2] * 0.35], l.foot)), [-w, -l.h - 0.05, -b], [w, l.r1 + 0.08, l.foot[2] * 1.4 + 0.1], 0.036, (_, y) => col(y + l.p[1]));
};
export type Rig = {root: T.Group; head: T.Group; jaw: T.Group; eyes: ReturnType<typeof eye>[]; brows: T.Mesh[]; ears: T.Object3D[]; legs: T.Group[]; torso: T.Group; er: number; by: number; jm: number; crown: V; cs: number; hy: number};
const browPair = (h: T.Object3D, x: number, y: number, z: number, r: number, l: number, c: string) => [-1, 1].map((s) => { const b = add(h, new T.CapsuleGeometry(r, l, 8, 14), std({color: c}), [s * x, y, z]); b.rotation.z = Math.PI / 2; return b; });
const cone = (p: T.Object3D, pos: V, r: number, h: number, down: boolean, m: T.Material) => { const t = add(p, new T.ConeGeometry(r, h, 10), m, pos); if (down) t.rotation.x = Math.PI; return t; };
const ivory = new T.MeshPhysicalMaterial({color: '#fff4d8', roughness: 0.25, clearcoat: 0.6});
const gum = std({color: '#7a1f2c', roughness: 0.45}), tongueM = std({color: '#e8707a', roughness: 0.35});

// ---------- spotted hyena ----------
const HY = memo(() => {
  const tan = C('#8f6a34'), dark = C('#33210f'), cream = C('#cda564');
  const spot = (x: number, y: number, z: number) => ss(Math.sin(x * 19 + 1.0 + Math.sin(z * 5) * 0.8) * Math.sin(y * 18 + 0.7) * Math.sin(z * 16 + 2.1 + x * 3), 0.3, 0.42);
  const col = (x: number, y: number, z: number) => tan.clone().lerp(cream, ss(-(y - 0.95), 0, 0.3) * 0.8).lerp(dark, spot(x, y, z) * 0.85 * ss(y, 0.75, 1.0));
  const T0 = mesh(blend(0.28, ell([0, 1.24, 0.3], [0.37, 0.46, 0.6]), ell([0, 0.98, -0.62], [0.32, 0.35, 0.55]), cap([0, 1.38, 0.5], [0, 1.72, 0.95], 0.32, 0.25)), [-0.6, 0.5, -1.35], [0.6, 2.1, 1.35], 0.034, col);
  const legs: Leg[] = [-1, 1].flatMap((s) => [{p: [s * 0.25, 1.1, 0.5] as V, h: 1.1, r1: 0.165, r2: 0.085, foot: [0.125, 0.09, 0.19] as V}, {p: [s * 0.22, 0.92, -0.85] as V, h: 0.92, r1: 0.18, r2: 0.08, foot: [0.13, 0.09, 0.19] as V}]);
  const lc = (y: number) => tan.clone().lerp(dark, ss(0.75 - y, 0, 0.5) * 0.9), L = [legs[0], legs[1]].map((l) => legGeo(l, lc));
  const HG = mesh(blend(0.12, ell([0, 0, 0], [0.34, 0.31, 0.36]), ell([-0.15, -0.09, 0.15], [0.18, 0.16, 0.2]), ell([0.15, -0.09, 0.15], [0.18, 0.16, 0.2]), cap([0, -0.05, 0.2], [0, -0.075, 0.66], 0.18, 0.125)), [-0.5, -0.45, -0.45], [0.5, 0.45, 0.9], 0.022, (x, y, z) => tan.clone().lerp(cream, ss(-y, 0.05, 0.2) * 0.4).lerp(dark, ss(z, 0.24, 0.42) * 0.95).lerp(dark, Math.exp(-((Math.abs(x) - 0.17) ** 2 + (y - 0.1) ** 2) * 60) * (z > 0 ? 0.55 : 0)));
  const mane: Parameters<typeof instances>[2] = [], r = rng(8);
  for (let i = 0; i < 46; i++) { const k = i / 45; mane.push({p: [(r() - 0.5) * 0.16, mix(1.98, 1.5, k), mix(0.95, -0.35, k)], d: [(r() - 0.5) * 0.4, 1, -0.55], s: [0.055, 0.26 + r() * 0.1, 0.07], c: C(i % 2 ? '#4a2f1a' : '#6a4526')}); }
  return {T0, L, HG, legs, tf: fur(T0, 17000, () => 0.06, [0, -0.45, -0.6], 5, 0.0055), lf: L.map((g) => fur(g, 3200, () => 0.035, [0, -0.8, 0], 3, 0.005)), hf: fur(HG, 13000, (x, y, z) => (Math.hypot(Math.abs(x) - 0.16, y - 0.1) < 0.13 && z > 0.12 ? 0 : z > 0.42 ? 0.014 : 0.04), [0, -0.1, -0.45], 9, 0.0045), mane: hairClumps(mane, 9, [0, 1.4, 0.2])};
});
export const makeHyena = (): Rig => {
  const p = HY(), root = new T.Group(), torso = grp(root);
  add(torso, p.T0, paint); torso.add(share(p.tf), share(p.mane));
  add(torso, tube([[0, 1.12, -1.1], [0, 0.98, -1.3], [0, 0.7, -1.34]], 0.05), std({color: '#8a6236'})); add(torso, BALL, std({color: '#24160c', roughness: 1}), [0, 0.62, -1.34], [0.09, 0.2, 0.09]);
  const legs = p.legs.map((l, i) => { const g = grp(root, l.p); add(g, p.L[i % 2], paint); g.add(share(p.lf[i % 2])); return g; });
  const head = grp(root, [0, 1.86, 1.05]); add(head, p.HG, paint); head.add(share(p.hf));
  add(head, BALL, new T.MeshPhysicalMaterial({color: '#0f0b0a', roughness: 0.25, clearcoat: 0.8}), [0, 0.0, 0.79], [0.08, 0.058, 0.055]);
  const jaw = grp(head, [0, -0.17, 0.12]); add(jaw, new T.CapsuleGeometry(0.095, 0.42, 10, 18), std({color: '#3d2817'}), [0, -0.05, 0.29], [1.15, 1, 0.55]).rotation.x = Math.PI / 2;
  add(jaw, BALL, gum, [0, -0.005, 0.29], [0.09, 0.03, 0.27], false); add(jaw, BALL, tongueM, [0, 0.02, 0.3], [0.055, 0.025, 0.22], false);
  for (const s of [-1, 1]) { cone(jaw, [s * 0.065, 0.05, 0.5], 0.02, 0.085, false, ivory); for (let i = 0; i < 4; i++) cone(head, [s * (0.088 + i * 0.014), -0.185, 0.67 - i * 0.085], i ? 0.017 : 0.022, i ? 0.05 : 0.1, true, ivory); }
  const ears = [-1, 1].map((s) => { const e = grp(head, [s * 0.27, 0.24, -0.06]); e.rotation.z = -s * 0.62; add(e, BALL, std({color: '#6b4720'}), [0, 0.09, 0], [0.145, 0.19, 0.055]); add(e, BALL, std({color: '#3a241c'}), [0, 0.09, 0.03], [0.1, 0.14, 0.04]); return e; });
  const lid = std({color: '#7a4e1e'}), eyes = [-1, 1].map((s) => eye(head, [s * 0.155, 0.1, 0.245], 0.12, '#8a4e10', lid));
  return {root, torso, head, jaw, eyes, ears, legs, brows: browPair(head, 0.16, 0.26, 0.31, 0.025, 0.12, '#2c1a0e'), er: 0.12, by: 0.26, jm: 0.62, crown: [0, 0.38, 0], cs: 0.72, hy: 1.86};
};

// ---------- crocodile (lies along z, looks at +z) ----------
const CR = memo(() => {
  const top = C('#3f8a24'), low = C('#e0c860'), dk = C('#1c5216');
  const col = (x: number, y: number, z: number, cut = 0.3) => top.clone().lerp(dk, ss(Math.sin(x * 14) * Math.sin(z * 9), 0.1, 0.5) * 0.45).lerp(low, ss(cut - y, 0, 0.14));
  const bodyF = blend(0.22, ell([0, 0.44, -0.9], [0.64, 0.38, 1.35]), ell([0, 0.46, 0.25], [0.47, 0.33, 0.75]), cap([0, 0.4, -1.9], [0, 0.3, -3.2], 0.42, 0.22), cap([0, 0.3, -3.2], [0, 0.16, -4.7], 0.22, 0.05),
    ...[-1, 1].flatMap((s) => [0.05, -1.65].flatMap((z) => [cap([s * 0.42, 0.42, z], [s * 0.88, 0.2, z + 0.1], 0.19, 0.13), ell([s * 0.95, 0.1, z + 0.26], [0.15, 0.09, 0.24])])));
  const B = mesh(bodyF, [-1.25, -0.02, -4.9], [1.25, 0.95, 1.15], 0.045, (x, y, z) => col(x, y, z));
  const U = mesh(blend(0.16, ell([0, 0.06, 0], [0.43, 0.26, 0.48]), ell([0, -0.0, 0.95], [0.29, 0.13, 0.95]), ell([0, 0.1, 1.72], [0.17, 0.1, 0.16]), ell([-0.24, 0.27, 0.06], [0.16, 0.17, 0.18]), ell([0.24, 0.27, 0.06], [0.16, 0.17, 0.18])), [-0.6, -0.3, -0.6], [0.6, 0.6, 2.05], 0.03, (x, y, z) => col(x, y, z, -0.04));
  const J = mesh(blend(0.12, ell([0, -0.06, 0.9], [0.27, 0.1, 0.95]), ell([0, -0.05, 0.05], [0.37, 0.16, 0.4])), [-0.5, -0.32, -0.45], [0.5, 0.2, 1.95], 0.03, (x, y, z) => low.clone().lerp(top, ss(y, -0.08, 0.0) * 0.8));
  return {B, U, J, mat: std({vertexColors: true, roughness: 0.62, bumpMap: noiseTex(512, 2, 5), bumpScale: 1.4})};
});
export const makeCroc = (): Rig => {
  const p = CR(), root = new T.Group(), torso = grp(root); add(torso, p.B, p.mat);
  const sc = std({color: '#1f5a18', roughness: 0.7}); for (let i = 0; i < 19; i++) for (const s of [-1, 1]) { const z = 0.45 - i * 0.26, k = clamp((z + 4.5) / 3), y = z > -1.9 ? 0.8 - Math.abs(z + 0.7) * 0.05 : mix(0.2, 0.78, clamp((z + 4.6) / 2.7)); const t = add(torso, new T.ConeGeometry(0.07 + 0.03 * k, 0.13 + 0.05 * k, 7), sc, [s * mix(0.04, 0.19, k), y, z]); t.rotation.x = -0.35; }
  const head = grp(root, [0, 0.52, 0.85]); add(head, p.U, p.mat); const jaw = grp(head, [0, -0.09, -0.05]); add(jaw, p.J, p.mat);
  add(jaw, BALL, std({color: '#e39a8a', roughness: 0.5}), [0, 0.0, 0.85], [0.215, 0.05, 0.88], false); add(jaw, BALL, tongueM, [0, 0.03, 0.72], [0.13, 0.05, 0.6], false); add(head, BALL, std({color: '#c86a68', roughness: 0.5}), [0, -0.08, 0.88], [0.22, 0.06, 0.86], false);
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const z = 0.42 + i * 0.155, x = 0.275 * Math.sqrt(Math.max(0.05, 1 - ((z - 0.95) / 0.95) ** 2)); const big = i === 2 || i === 6 ? 1.5 : 1; cone(head, [s * x, -0.115, z], 0.026, 0.1 * big, true, ivory); if (i < 8) cone(jaw, [s * (x - 0.03), 0.03, z + 0.08], 0.024, 0.09 * big, false, ivory); }
  for (const s of [-1, 1]) add(head, BALL, std({color: '#1a2410'}), [s * 0.075, 0.185, 1.76], [0.03, 0.02, 0.035], false);
  const lid = std({color: '#2f7420', roughness: 0.6}), eyes = [-1, 1].map((s) => eye(head, [s * 0.235, 0.36, 0.15], 0.15, '#d2a50f', lid));
  return {root, torso, head, jaw, eyes, ears: [], legs: [], brows: browPair(head, 0.235, 0.54, 0.2, 0.03, 0.15, '#12300e'), er: 0.15, by: 0.54, jm: 0.62, crown: [0, 0.5, -0.12], cs: 0.75, hy: 0.52};
};

// ---------- hippo ----------
const HI = memo(() => {
  const a = C('#7a4570'), b = C('#4d2350'), pink = C('#d9657a');
  const B = mesh(blend(0.42, ell([0, 1.3, -1.05], [1.08, 0.97, 1.5]), ell([0, 1.42, 0.05], [0.84, 0.82, 0.85])), [-1.4, 0.1, -2.8], [1.4, 2.5, 1.2], 0.06, (_, y) => a.clone().lerp(b, ss(y, 1.6, 2.2) * 0.5).lerp(pink, ss(0.95 - y, 0, 0.55) * 0.8));
  const legs: Leg[] = [-1, 1].flatMap((s) => [{p: [s * 0.58, 0.9, 0] as V, h: 0.9, r1: 0.37, r2: 0.29, foot: [0.33, 0.15, 0.34] as V}, {p: [s * 0.62, 0.9, -1.9] as V, h: 0.9, r1: 0.4, r2: 0.29, foot: [0.33, 0.15, 0.34] as V}]);
  const L = [legs[0], legs[1]].map((l) => legGeo(l, (y) => a.clone().lerp(b, ss(0.5 - y, 0, 0.5) * 0.6)));
  const U = mesh(blend(0.3, ell([0, 0.1, 0], [0.56, 0.5, 0.56]), ell([0, 0.02, 0.62], [0.52, 0.33, 0.5]), ell([-0.24, -0.02, 0.92], [0.42, 0.34, 0.38]), ell([0.24, -0.02, 0.92], [0.42, 0.34, 0.38]), ell([-0.27, 0.27, 1.02], [0.15, 0.13, 0.16]), ell([0.27, 0.27, 1.02], [0.15, 0.13, 0.16]), ell([-0.36, 0.44, 0.12], [0.19, 0.2, 0.2]), ell([0.36, 0.44, 0.12], [0.19, 0.2, 0.2])), [-0.95, -0.6, -0.8], [0.95, 0.85, 1.55], 0.042, (x, y, z) => a.clone().lerp(pink, ss(z, 0.55, 1.1) * 0.5 + ss(-y, 0.05, 0.3) * 0.4));
  const J = mesh(blend(0.22, ell([0, -0.16, 0.78], [0.6, 0.24, 0.56]), ell([0, -0.05, 0.1], [0.5, 0.3, 0.42])), [-0.85, -0.6, -0.5], [0.85, 0.35, 1.5], 0.042, (_, y) => a.clone().lerp(pink, 0.35 + ss(-y, 0.1, 0.35) * 0.4));
  const bump = noiseTex(1024, 1.2, 9); return {B, L, U, J, legs, mat: std({vertexColors: true, roughness: 0.42, bumpMap: bump, bumpScale: 0.5})};
});
export const makeHippo = (): Rig => {
  const p = HI(), root = new T.Group(), torso = grp(root); add(torso, p.B, p.mat); add(torso, tube([[0, 1.5, -2.45], [0, 1.2, -2.62], [0, 0.95, -2.6]], 0.07), std({color: '#4d2350'}));
  const nail = std({color: '#e0cfc0', roughness: 0.4}), legs = p.legs.map((l, i) => { const g = grp(root, l.p); add(g, p.L[i % 2], p.mat); for (let k = -1; k < 2; k++) add(g, BALL, nail, [k * 0.17, -l.h + 0.1, 0.42 - Math.abs(k) * 0.06], [0.075, 0.08, 0.05]); return g; });
  const head = grp(root, [0, 1.72, 0.8]); add(head, p.U, p.mat); const jaw = grp(head, [0, -0.26, 0.05]); add(jaw, p.J, p.mat);
  const inside = std({color: '#e58c8c', roughness: 0.35}); add(jaw, BALL, inside, [0, 0.02, 0.76], [0.5, 0.075, 0.48], false); add(jaw, BALL, tongueM, [0, 0.07, 0.68], [0.27, 0.09, 0.42], false); add(head, BALL, inside, [0, -0.29, 0.7], [0.52, 0.07, 0.5], false); add(jaw, BALL, gum, [0, 0.06, 0.16], [0.4, 0.17, 0.2], false);
  for (const s of [-1, 1]) { add(jaw, taper(new T.CatmullRomCurve3(([[0, -0.05, 0], [s * 0.03, 0.2, 0.06], [s * 0.02, 0.42, 0]] as V[]).map((q) => new T.Vector3(...q))), (k) => 0.08 * Math.sqrt(1 - k * 0.9), 16), ivory, [s * 0.4, 0.03, 1.06]); for (const x of [0.1, 0.2]) cone(jaw, [s * x, 0.12, 1.16], 0.04, 0.2, false, ivory); cone(head, [s * 0.42, -0.37, 1.0], 0.06, 0.17, true, ivory); cone(head, [s * 0.14, -0.36, 1.1], 0.045, 0.13, true, ivory); for (let i = 0; i < 3; i++) { add(jaw, BALL, ivory, [s * 0.43, 0.06, 0.72 - i * 0.15], 0.06); add(head, BALL, ivory, [s * 0.44, -0.33, 0.72 - i * 0.15], 0.055); }
    add(head, BALL, std({color: '#2f1f28'}), [s * 0.27, 0.36, 1.12], [0.055, 0.04, 0.06], false); }
  const ears = [-1, 1].map((s) => { const e = grp(head, [s * 0.44, 0.45, -0.24]); e.rotation.z = -s * 0.5; add(e, BALL, std({color: '#7a4570'}), [0, 0.1, 0], [0.11, 0.15, 0.06]); add(e, BALL, std({color: '#d9657a'}), [0, 0.1, 0.035], [0.07, 0.1, 0.04]); return e; });
  const lid = std({color: '#6a3566', roughness: 0.5}), eyes = [-1, 1].map((s) => eye(head, [s * 0.36, 0.5, 0.21], 0.17, '#5a3416', lid));
  return {root, torso, head, jaw, eyes, ears, legs, brows: browPair(head, 0.36, 0.73, 0.27, 0.035, 0.17, '#2a1230'), er: 0.17, by: 0.73, jm: 1.0, crown: [0, 0.58, -0.12], cs: 1.05, hy: 1.72};
};

// ---------- white-grey rhino with a long horn ----------
const RH = memo(() => {
  const a = C('#6f6672'), b = C('#3c3444'), c = C('#8e8590');
  const B = mesh(blend(0.4, ell([0, 1.62, -1.1], [0.94, 0.92, 1.5]), ell([0, 1.9, 0.0], [0.74, 0.82, 0.72]), cap([0, 1.75, 0.35], [0, 1.65, 0.95], 0.58, 0.47)), [-1.3, 0.45, -2.85], [1.3, 2.95, 1.6], 0.058, (_, y, z) => a.clone().lerp(b, ss(1.3 - y, 0, 0.6) * 0.7).lerp(b, Math.exp(-((z + 0.55) ** 2) * 60) * 0.5 + Math.exp(-((z + 1.95) ** 2) * 60) * 0.4));
  const legs: Leg[] = [-1, 1].flatMap((s) => [{p: [s * 0.5, 1.2, 0.05] as V, h: 1.2, r1: 0.35, r2: 0.24, foot: [0.28, 0.14, 0.3] as V}, {p: [s * 0.55, 1.2, -1.95] as V, h: 1.2, r1: 0.42, r2: 0.25, foot: [0.28, 0.14, 0.3] as V}]);
  const L = [legs[0], legs[1]].map((l) => legGeo(l, (y) => a.clone().lerp(b, ss(0.8 - y, 0, 0.8) * 0.8)));
  const U = mesh(blend(0.24, ell([0, 0.06, 0], [0.47, 0.47, 0.5]), cap([0, -0.05, 0.3], [0, -0.22, 0.92], 0.37, 0.29), ell([0, -0.24, 1.06], [0.36, 0.24, 0.25])), [-0.7, -0.75, -0.7], [0.7, 0.7, 1.5], 0.036, (_, y, z) => a.clone().lerp(c, ss(z, 0.7, 1.1) * 0.6).lerp(b, ss(-y, 0.2, 0.5) * 0.5));
  return {B, L, U, legs, mat: std({vertexColors: true, roughness: 0.8, bumpMap: noiseTex(1024, 1.8, 11), bumpScale: 1.1})};
});
export type Rhino = Rig & {specs: T.Group; horn: V};
export const makeRhino = (): Rhino => {
  const p = RH(), root = new T.Group(), torso = grp(root); add(torso, p.B, p.mat); add(torso, tube([[0, 1.9, -2.5], [0, 1.5, -2.7], [0, 1.1, -2.68]], 0.055), std({color: '#3c3444'})); add(torso, BALL, std({color: '#2c2620'}), [0, 1.02, -2.68], [0.07, 0.17, 0.07]);
  const nail = std({color: '#d8ccb8', roughness: 0.5}), legs = p.legs.map((l, i) => { const g = grp(root, l.p); add(g, p.L[i % 2], p.mat); for (let k = -1; k < 2; k++) add(g, BALL, nail, [k * 0.15, -l.h + 0.1, 0.37 - Math.abs(k) * 0.06], [0.08, 0.09, 0.05]); return g; });
  const head = grp(root, [0, 1.68, 1.25]); add(head, p.U, p.mat); const jaw = grp(head, [0, -0.42, 0.35]); add(jaw, BALL, std({color: '#675e6a', roughness: 0.8}), [0, -0.02, 0.4], [0.27, 0.12, 0.44]); add(jaw, BALL, gum, [0, 0.05, 0.42], [0.2, 0.07, 0.36], false);
  const hornM = std({color: '#ecd6a0', roughness: 0.5, bumpMap: noiseTex(256, 6, 4), bumpScale: 1}), curve = (q: V[]) => new T.CatmullRomCurve3(q.map((o) => new T.Vector3(...o)));
  add(head, taper(curve([[0, -0.08, 1.12], [0, 0.35, 1.4], [0, 0.85, 1.5], [0, 1.3, 1.36]]), (k) => 0.2 * (1 - k * 0.93), 40), hornM); add(head, taper(curve([[0, 0.2, 0.68], [0, 0.5, 0.8], [0, 0.8, 0.8]]), (k) => 0.15 * (1 - k * 0.92), 24), hornM);
  for (const s of [-1, 1]) add(head, BALL, std({color: '#241d2a'}), [s * 0.2, -0.2, 1.25], [0.045, 0.06, 0.04], false);
  const arc = new T.TorusGeometry(0.16, 0.016, 8, 24, 2.0); arc.rotateZ(-Math.PI / 2 - 1.0); add(head, arc, std({color: '#2c2432'}), [0, -0.26, 1.29], 1, false);
  const ears = [-1, 1].map((s) => { const e = grp(head, [s * 0.32, 0.42, -0.12]); e.rotation.z = -s * 0.35; add(e, BALL, std({color: '#6f6672'}), [0, 0.2, 0], [0.12, 0.25, 0.07]); add(e, BALL, std({color: '#c0707c'}), [0, 0.2, 0.04], [0.075, 0.18, 0.045]); return e; });
  const lid = std({color: '#5c5360', roughness: 0.8}), eyes = [-1, 1].map((s) => eye(head, [s * 0.31, 0.16, 0.36], 0.15, '#4a2c12', lid));
  const specs = grp(head, [0, 0.16, 0.5]), rimM = std({color: '#1d1a22', roughness: 0.35}), glass = new T.MeshPhysicalMaterial({color: '#cfe9ff', transparent: true, opacity: 0.08, roughness: 0.3, depthWrite: false}); for (const s of [-1, 1]) { add(specs, new T.TorusGeometry(0.21, 0.028, 12, 40), rimM, [s * 0.31, 0, 0.06]); add(specs, new T.CircleGeometry(0.2, 32), glass, [s * 0.31, 0, 0.07], 1, false); } add(specs, new T.BoxGeometry(0.2, 0.035, 0.03), rimM, [0, 0.02, 0.1]); specs.visible = false;
  return {root, torso, head, jaw, eyes, ears, legs, brows: browPair(head, 0.3, 0.39, 0.44, 0.032, 0.17, '#241d2a'), er: 0.15, by: 0.39, jm: 0.4, crown: [0, 0.98, 1.47], cs: 0.62, hy: 1.68, specs, horn: [0, 0.98, 1.47]};
};

// ---------- the four-legged lion (same head as the approved sitting lion) ----------
export type Runner = Lion & {run: T.Group; legs: T.Group[]};
export const makeRunner = (o: Parameters<typeof makeLion>[0] = {}): Runner => {
  const l = dress(makeLion(o)), gold = C(o.gold ?? '#cf7f1c'), cream = C(o.cream ?? '#f2d49c'), run = grp(l.root);
  const G = mesh(blend(0.26, ell([0, 1.22, 0.35], [0.46, 0.5, 0.62]), ell([0, 1.18, -0.6], [0.41, 0.43, 0.72]), cap([0, 1.35, 0.5], [0, 1.6, 0.9], 0.38, 0.34)), [-0.65, 0.5, -1.55], [0.65, 2.1, 1.4], 0.036, (_, y) => gold.clone().lerp(cream, ss(0.95 - y, 0, 0.25) * 0.8));
  add(run, G, paint); run.add(fur(G, 30000, () => 0.05, [0, -0.35, -0.7], 5, 0.005));
  const P: Leg[] = [{p: [0.27, 1.12, 0.5], h: 1.12, r1: 0.21, r2: 0.13, foot: [0.17, 0.11, 0.24]}, {p: [0.27, 1.1, -0.95], h: 1.1, r1: 0.25, r2: 0.12, foot: [0.17, 0.11, 0.24]}], GL = P.map((q) => legGeo(q, (y) => gold.clone().lerp(cream, ss(0.3 - y, 0, 0.2) * 0.6))), FL = GL.map((g) => fur(g, 5000, () => 0.03, [0, -0.8, 0], 3, 0.0048));
  const legs = [-1, 1].flatMap((s) => P.map((q, i) => { const g = grp(run, [s * q.p[0], q.p[1], q.p[2]]); add(g, GL[i], paint); g.add(share(FL[i])); return g; }));
  const tail = tube([[0, 1.3, -1.25], [0.05, 1.45, -1.75], [0.1, 1.85, -2.05], [0.1, 2.2, -2.0]], 0.05), tc = o.tuft ?? ['#5e2408', '#74300a']; add(run, tail, std({color: o.skin ?? '#c08442'}));
  run.add(hairClumps(Array.from({length: 14}, (_, i) => ({p: [0.1, 2.15, -2.0] as V, d: [Math.cos(i * 2.4) * 0.35, 1, Math.sin(i * 2.4) * 0.35] as V, s: [0.055, 0.34, 0.07] as V, c: C(tc[i % 2])})), 12, [0.1, 2.2, -2]));
  run.visible = false; return {...l, run, legs};
};

// ---------- props ----------
export const goldCrown = () => {
  const g = new T.Group(), n = 126, pk = 7, m = new T.MeshPhysicalMaterial({color: '#ffc21a', metalness: 0.25, roughness: 0.2, clearcoat: 1, emissive: '#a86400', emissiveIntensity: 0.6, side: T.DoubleSide}), p: number[] = [], ix: number[] = [];
  const top = (a: number) => { const k = ((a * pk) / 6.28319) % 1; return 0.15 + 0.24 * (1 - Math.abs(k * 2 - 1)); };
  for (let i = 0; i <= n; i++) { const a = (i / n) * 6.28319, h = top(a); p.push(Math.cos(a) * 0.37, 0, Math.sin(a) * 0.37, Math.cos(a) * (0.37 + h * 0.16), h, Math.sin(a) * (0.37 + h * 0.16)); if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setIndex(ix); G.computeVertexNormals(); add(g, G, m);
  for (const [y, r] of [[0.012, 0.034], [0.125, 0.018]]) add(g, new T.TorusGeometry(0.375 + y * 0.1, r, 12, 60), m, [0, y, 0]).rotation.x = Math.PI / 2;
  const jc = ['#d6112a', '#1467d8', '#12954a'].map((c) => new T.MeshPhysicalMaterial({color: c, roughness: 0.06, clearcoat: 1}));
  for (let i = 0; i < pk; i++) { const a = ((i + 0.5) / pk) * 6.28319, b = a; add(g, BALL, m, [Math.cos(a) * 0.435, 0.415, Math.sin(a) * 0.435], 0.045); add(g, BALL, jc[i % 3], [Math.cos(b) * 0.385, 0.07, Math.sin(b) * 0.385], [0.045, 0.042, 0.045]); }
  return g;
};
export const edge = (x: number) => 0.9 + 0.3 * Math.sin(x * 0.9) + 0.15 * Math.sin(x * 2.3);
const ribbon = (a: (x: number) => number, b: (x: number) => number, y0: number, y1: number, n = 240, X = 45) => {
  const p: number[] = [], uv: number[] = [], ix: number[] = []; for (let i = 0; i <= n; i++) { const x = (i / n - 0.5) * 2 * X; for (const [z, y] of [[a(x), y0], [b(x), y1]]) { p.push(x, y, z); uv.push(x / 7, z / 7); } if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setIndex(ix); G.computeVertexNormals(); return G;
};
/** river in the front half (z > edge(x)) + the grass that grows there when the river is hidden */
export const makeRiver = (S: T.Scene, K = LOOK, waterC = '#157487') => {
  const river = grp(S), wave = noiseTex(512, 0.6, 14), wm = new T.MeshPhysicalMaterial({color: waterC, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, bumpMap: wave, bumpScale: 2.2, side: T.DoubleSide});
  add(river, ribbon(edge, () => 40, 0.035, 0.035), wm).castShadow = false; add(river, ribbon((x) => edge(x) - 0.55, (x) => edge(x) + 0.25, 0.01, 0.045), std({color: '#5a3414', roughness: 0.6, side: T.DoubleSide})).castShadow = false;
  const r = rng(44), reed = std({color: K.grass[4], roughness: 0.8, side: T.DoubleSide}), stone = std({color: '#6a5a58', roughness: 0.9});
  for (let i = 0; i < 90; i++) { const c = [-7.2, 6.6, -10.5, 11][i % 4], x = c + (r() - 0.5) * 1.6, q = add(river, new T.ConeGeometry(0.035, 1.1 + r() * 0.8, 4), reed, [x, 0.6, edge(x) + (r() - 0.4) * 0.5]); q.rotation.set((r() - 0.5) * 0.25, 0, (r() - 0.5) * 0.3); }
  [[-5.2, 0.45], [5.0, 0.35], [7.9, 0.55], [-8.6, 0.6]].forEach(([x, s]) => add(river, BALL, stone, [x, 0.05, edge(x) - 0.1], [s, s * 0.55, s * 0.7]));
  const bl = new T.ConeGeometry(0.03, 1, 3, 3); bl.translate(0, 0.5, 0); const bp = bl.getAttribute('position') as T.BufferAttribute; for (let i = 0; i < bp.count; i++) bp.setZ(i, bp.getZ(i) + bp.getY(i) ** 2 * 0.3);
  const L: Parameters<typeof instances>[2] = []; for (let i = 0; i < 26000; i++) { const x = (r() - 0.5) * 44, z = 7 - Math.pow(r(), 1.5) * 42; if (z < edge(x) - 0.4) continue; const near = Math.abs(x) < 3.5; L.push({p: [x, 0, z], d: [(r() - 0.5) * 0.5, 1, (r() - 0.5) * 0.5], s: [1.1, (near ? 0.2 : 0.35) + r() * 0.35, 1.1], c: C(K.grass[Math.floor(r() * 5)]), roll: r() * 6.28}); }
  const patch = instances(bl, std({side: T.DoubleSide, roughness: 0.9}), L); patch.castShadow = false; S.add(patch);
  return {river, wave, patch};
};
export const makeSpeaker = (S: T.Object3D) => {
  const spk = grp(S); add(spk, new T.BoxGeometry(1.0, 1.35, 0.7), std({color: '#2a2d38', roughness: 0.6}), [0, 0.72, 0]);
  const cones = ([[0.45, 0.32], [1.05, 0.2]] as const).map(([y, q]) => { const g = grp(spk, [0, y, 0.36]); add(g, new T.TorusGeometry(q, 0.045, 12, 40), std({color: '#c9ccd6', roughness: 0.3})); add(g, BALL, std({color: '#0f1016', roughness: 0.4}), [0, 0, -0.02], [q * 0.95, q * 0.95, 0.06]); add(g, BALL, std({color: '#e8a010', roughness: 0.4}), [0, 0, 0.03], q * 0.35); return g; });
  return {spk, cones};
};
export const makeTree = (S: T.Object3D, K = LOOK) => {
  const tree = grp(S), r = rng(12), top = grp(tree, [0, 5.3, 0]); add(tree, taper(new T.CatmullRomCurve3(([[0, -0.1, 0], [0.08, 1.6, 0], [-0.1, 3.2, 0], [0.04, 5.0, 0]] as V[]).map((p) => new T.Vector3(...p))), (k) => 0.34 - k * 0.14, 30), std({color: K.bark, roughness: 1}));
  add(top, mesh(blend(0.35, ...Array.from({length: 9}, () => ell([(r() - 0.5) * 2.8, (r() - 0.3) * 0.7, (r() - 0.5) * 1.8], [0.75 + r() * 0.3, 0.42 + r() * 0.2, 0.7]))), [-2.8, -1.2, -2], [2.8, 1.6, 2], 0.09, (x, y, z) => C(K.leaf[0]).lerp(C(K.leaf[1]), clamp(ss(y, -0.3, 0.9) + Math.sin(x * 9) * Math.sin(z * 9) * 0.12))), std({vertexColors: true, roughness: 0.9}));
  return {tree, top};
};
/** blue underwater room for the hippo's river-bed walk */
export const makeSea = (S: T.Scene) => {
  const sea = grp(S); sea.add(new T.Mesh(new T.SphereGeometry(34, 32, 20), new T.ShaderMaterial({side: T.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float y=clamp(p.y*1.6+.12,0.,1.);gl_FragColor=vec4(mix(vec3(.0,.07,.16),vec3(.02,.36,.50),y),1.);}'})));
  const g = new T.PlaneGeometry(70, 70, 90, 90); g.rotateX(-Math.PI / 2); const p = g.getAttribute('position') as T.BufferAttribute; for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 1.1) * 0.05 + Math.sin(p.getZ(i) * 2.2 + p.getX(i) * 0.6) * 0.045); g.computeVertexNormals(); add(sea, g, std({color: '#a08a55', roughness: 1})).castShadow = false;
  const r = rng(61), weed = std({color: '#1f7a4a', roughness: 0.7, side: T.DoubleSide}), st = std({color: '#5d6a62', roughness: 0.9}), weeds: T.Group[] = [];
  for (let i = 0; i < 26; i++) { const x = (i % 2 ? 1 : -1) * (3.6 + r() * 6), k = grp(sea, [x, 0, -4 + r() * 6]); for (let j = 0; j < 3; j++) add(k, tube([[j * 0.12, 0, 0], [j * 0.2 - 0.15, 0.7, 0.05], [j * 0.22, 1.3 + r() * 0.8, 0]], 0.045), weed); weeds.push(k); } for (let i = 0; i < 12; i++) { const s = 0.2 + r() * 0.5; add(sea, BALL, st, [(r() - 0.5) * 16, 0.05, -5 + r() * 7], [s, s * 0.6, s]); }
  const bm = new T.MeshPhysicalMaterial({color: '#d8f6ff', transparent: true, opacity: 0.45, roughness: 0.05, clearcoat: 1}), bubbles = Array.from({length: 26}, () => add(sea, BALL, bm, [0, 0, 0], 0.1, false));
  const helmet = add(S, BALL, new T.ShaderMaterial({transparent: true, depthWrite: false, vertexShader: 'varying vec3 n;varying vec3 v;void main(){vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*q;}', fragmentShader: 'varying vec3 n;varying vec3 v;void main(){float k=1.-max(dot(n,v),0.);float s=pow(max(dot(n,normalize(vec3(-.5,.6,.62))),0.),60.);gl_FragColor=vec4(vec3(.85,1.,1.),clamp(pow(k,2.6)*.95+s*.9+.03,0.,1.));}'}), [0, 0, 0], 1, false); helmet.visible = false;
  return {sea, weeds, bubbles, helmet};
};

// ---------- acting ----------
export type RigP = {x?: number; y?: number; z?: number; ry?: number; s?: number; sq?: number; yaw?: number; pitch?: number; roll?: number; eye?: number; lx?: number; ly?: number; worry?: number; brow?: number; m?: number; big?: number; walk?: number; ws?: number; bob?: number; rx?: number; ph?: number};
/** worry 1 scared .. -1 angry; m = mouth open; walk = leg swing in radians, ws = steps speed */
export const act = (r: Rig, t: number, o: RigP) => {
  const {x = 0, y = 0, z = 0, ry = 0, rx = 0, s = 1, sq = 0, yaw = 0, pitch = 0, roll = 0, eye: op = 0.9, lx = 0, ly = 0, worry = 0, brow = 0, m = 0, big = 0, walk = 0, ws = 9, ph = 0} = o, br = Math.sin(t * 2.4 + ph) * 0.012;
  r.root.visible = true; r.root.position.set(x, y + (walk ? Math.abs(Math.sin(t * ws + ph)) * 0.09 * s * Math.min(1, walk * 1.6) : 0), z); r.root.rotation.set(rx, ry, 0); r.root.scale.set(s * (1 + sq * 0.4), s * (1 - sq), s * (1 + sq * 0.4));
  r.torso.scale.set(1 + br, 1 + br, 1); r.head.position.y = r.hy + br + (walk ? Math.sin(t * ws * 2 + ph) * 0.03 : 0); r.head.rotation.set(pitch, yaw, roll); r.jaw.rotation.x = m * r.jm;
  const bl = blink((t + ph) % 3.9, [2.7]); r.eyes.forEach((q, i) => { const d = i ? 1 : -1; setEye(q, op * bl, lx, ly, -d * worry * 0.32); q.ball.parent!.scale.setScalar(r.er * (1 + big * 0.18)); });
  r.brows.forEach((b, i) => { const d = i ? 1 : -1; b.position.y = r.by + (brow * 0.35 + big * 0.12) * r.er; b.rotation.z = Math.PI / 2 - d * worry * 0.45; });
  r.legs.forEach((g, i) => { g.rotation.x = Math.sin(t * ws + ph + [0, Math.PI, Math.PI, 0][i]) * walk; });
};
