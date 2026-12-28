// Props + the three small animals (giraffe, zebra, leopard) for "Jungle Ka Asli Raja Kaun?".
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {BALL, C, Look, add, eye, grp, std, taper} from './Africa3D';
import {tube} from './Haathi3D';
import {Rig} from './JungleRigs3D';
import {Sdf, V, blend, cap, clamp, ell, hairClumps, mesh, mix, rng, ss} from './kit';

const box = (x: number, y: number, z: number, r = 0.06) => new RoundedBoxGeometry(x, y, z, 5, r);
const gloss = (c: string, r = 0.2) => new T.MeshPhysicalMaterial({color: c, roughness: r, clearcoat: 1});

/** distance to the nearest / second nearest of jittered points: giraffe patches, leopard spots */
const cells = (k: number) => (x: number, y: number, z: number) => {
  const X = Math.floor(x * k), Y = Math.floor(y * k), Z = Math.floor(z * k); let a = 9, b = 9;
  for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let l = -1; l < 2; l++) {
    const p = X + i, q = Y + j, s = Z + l, h = (n: number) => { const v = Math.sin(p * 127.1 + q * 311.7 + s * 74.7 + n * 53.3) * 43758.5; return v - Math.floor(v); };
    const d = Math.hypot(p + h(1) - x * k, q + h(2) - y * k, s + h(3) - z * k); if (d < a) { b = a; a = d; } else if (d < b) b = d;
  }
  return [a, b];
};
type Beast = {body: Sdf[]; lo: V; hi: V; col: (x: number, y: number, z: number) => T.Color; legs: {p: V; h: number; r1: number; r2: number}[]; leg: (y: number) => T.Color; head: V; skull: Sdf[]; hcol: (x: number, y: number, z: number) => T.Color; nose: V; ears: V; earC: string; lid: string; eyes: V; er: number; tail: V[]; tuft: string};
const vc = std({vertexColors: true, roughness: 0.75});
const makeBeast = (o: Beast): Rig => {
  const root = new T.Group(), torso = grp(root); add(torso, mesh(blend(0.22, ...o.body), o.lo, o.hi, 0.045, o.col), vc);
  const legs = [-1, 1].flatMap((s) => o.legs.map((l) => { const g = grp(root, [s * l.p[0], l.p[1], l.p[2]]); add(g, mesh(blend(0.08, cap([0, 0, 0], [0, -l.h + 0.08, 0], l.r1, l.r2), ell([0, -l.h + 0.08, 0.04], [l.r2 * 1.35, 0.09, l.r2 * 1.7])), [-0.35, -l.h - 0.05, -0.35], [0.35, 0.35, 0.35], 0.034, (_, y) => o.leg(y + l.p[1])), vc); return g; }));
  const head = grp(root, o.head); add(head, mesh(blend(0.12, ...o.skull), [-0.45, -0.5, -0.45], [0.45, 0.45, 0.95], 0.024, o.hcol), vc);
  add(head, BALL, gloss('#1a100c', 0.3), o.nose, [0.075, 0.05, 0.05]);
  const jaw = grp(head, [0, -0.16, 0.12]); add(jaw, BALL, std({color: '#5a2028'}), [0, -0.02, 0.24], [0.09, 0.05, 0.2]);
  const ears = [-1, 1].map((s) => { const e = grp(head, [s * o.ears[0], o.ears[1], o.ears[2]]); e.rotation.z = -s * 0.75; add(e, BALL, std({color: o.earC}), [0, 0.1, 0], [0.08, 0.15, 0.04]); return e; });
  const lid = std({color: o.lid}), eyes = [-1, 1].map((s) => eye(head, [s * o.eyes[0], o.eyes[1], o.eyes[2]], o.er, '#3a1d0c', lid));
  const brows = [-1, 1].map((s) => { const b = add(head, new T.CapsuleGeometry(0.02, 0.1, 6, 10), std({color: '#1c1009'}), [s * o.eyes[0], o.eyes[1] + 0.17, o.eyes[2] + 0.05]); b.rotation.z = Math.PI / 2; return b; });
  add(root, tube(o.tail, 0.035), std({color: o.lid})); add(root, BALL, std({color: o.tuft}), o.tail[o.tail.length - 1], [0.06, 0.14, 0.06]);
  return {root, torso, head, jaw, eyes, brows, ears, legs, er: o.er, by: o.eyes[1] + 0.17, jm: 0.35, crown: [0, 0.3, 0], cs: 0.6, hy: o.head[1]};
};
export const makeGiraffe = () => {
  const v = cells(3.1), b = C('#b0541a'), c = C('#f0cf86'), pat = (x: number, y: number, z: number) => { const [p, q] = v(x, y, z); return c.clone().lerp(b, ss(q - p, 0.1, 0.2)); };
  const g = makeBeast({body: [ell([0, 2.5, -0.1], [0.5, 0.52, 0.95]), cap([0, 2.7, 0.5], [0, 4.65, 1.25], 0.34, 0.17)], lo: [-0.8, 1.7, -1.3], hi: [0.8, 5.0, 1.7], col: pat, legs: [{p: [0.27, 2.35, 0.5], h: 2.35, r1: 0.19, r2: 0.09}, {p: [0.27, 2.3, -0.75], h: 2.3, r1: 0.22, r2: 0.09}], leg: (y) => c.clone().lerp(b, ss(y, 1.1, 1.7) * 0.8), head: [0, 4.85, 1.3], skull: [ell([0, 0.02, 0], [0.23, 0.23, 0.27]), cap([0, -0.02, 0.12], [0, -0.14, 0.52], 0.17, 0.135)], hcol: (_, y, z) => c.clone().lerp(b, ss(y, 0.02, 0.18) * 0.7).lerp(C('#6a3a1c'), ss(z, 0.45, 0.65) * 0.5), nose: [0, -0.1, 0.66], ears: [0.2, 0.1, -0.08], earC: '#c9823a', lid: '#b0641f', eyes: [0.17, 0.08, 0.17], er: 0.105, tail: [[0, 2.7, -1.0], [0, 2.2, -1.2], [0, 1.5, -1.15]], tuft: '#24120a'});
  for (const s of [-1, 1]) { add(g.head, tube([[s * 0.09, 0.18, -0.02], [s * 0.11, 0.44, -0.05]], 0.035), std({color: '#b0541a'})); add(g.head, BALL, std({color: '#24120a'}), [s * 0.11, 0.46, -0.05], 0.06); } return g;
};
export const makeZebra = () => {
  const w = C('#f6efe0'), k = C('#17131a'), st = (a: number) => ss(Math.sin(a), -0.15, 0.15);
  const z = makeBeast({body: [ell([0, 1.35, -0.15], [0.48, 0.48, 0.9]), cap([0, 1.5, 0.5], [0, 2.1, 0.95], 0.33, 0.22)], lo: [-0.8, 0.7, -1.3], hi: [0.8, 2.6, 1.5], col: (_, y, q) => w.clone().lerp(k, st((q - 0.35 * (y - 1.3)) * 17)), legs: [{p: [0.25, 1.2, 0.45], h: 1.2, r1: 0.18, r2: 0.09}, {p: [0.26, 1.2, -0.75], h: 1.2, r1: 0.22, r2: 0.09}], leg: (y) => w.clone().lerp(k, y < 0.14 ? 1 : st(y * 24)), head: [0, 2.25, 1.1], skull: [ell([0, 0.02, 0], [0.24, 0.25, 0.28]), cap([0, -0.04, 0.14], [0, -0.17, 0.54], 0.18, 0.145)], hcol: (x, y, q) => w.clone().lerp(k, st((y * 1.4 + q + Math.abs(x) * 0.5) * 24)).lerp(k, ss(q, 0.42, 0.55)), nose: [0, -0.12, 0.69], ears: [0.17, 0.2, -0.08], earC: '#f6efe0', lid: '#4a444a', eyes: [0.18, 0.08, 0.18], er: 0.11, tail: [[0, 1.55, -1.0], [0, 1.2, -1.2], [0, 0.8, -1.15]], tuft: '#17131a'});
  z.root.add(hairClumps(Array.from({length: 26}, (_, i) => { const q = i / 25; return {p: [0, mix(1.95, 2.55, q), mix(0.3, 0.98, q)] as V, d: [0, 1, -0.5] as V, s: [0.05, 0.24, 0.06] as V, c: C(i % 3 ? '#17131a' : '#f6efe0')}; }), 9, [0, 1.8, 0.8])); return z;
};
export const makeLeopard = () => {
  const v = cells(5.2), b = C('#d98a1e'), d = C('#24120a'), l = C('#f3d9a0'), pat = (x: number, y: number, z: number) => { const a = v(x, y, z)[0]; return b.clone().lerp(l, ss(0.75 - y, 0, 0.2) * 0.8).lerp(d, ss(a, 0.2, 0.26) * (1 - ss(a, 0.4, 0.46)) * 0.9); };
  return makeBeast({body: [ell([0, 1.0, 0.25], [0.37, 0.4, 0.6]), ell([0, 0.98, -0.6], [0.34, 0.36, 0.62]), cap([0, 1.1, 0.5], [0, 1.35, 0.85], 0.29, 0.25)], lo: [-0.6, 0.4, -1.4], hi: [0.6, 1.8, 1.3], col: pat, legs: [{p: [0.22, 0.92, 0.45], h: 0.92, r1: 0.17, r2: 0.1}, {p: [0.22, 0.9, -0.8], h: 0.9, r1: 0.21, r2: 0.1}], leg: (y) => b.clone().lerp(d, ss(Math.sin(y * 34), 0.55, 0.8) * 0.8), head: [0, 1.52, 1.05], skull: [ell([0, 0, 0], [0.31, 0.28, 0.29]), ell([0, -0.1, 0.22], [0.18, 0.13, 0.16])], hcol: (x, y, z) => b.clone().lerp(l, ss(z, 0.2, 0.32) * ss(-y, -0.02, 0.06)).lerp(d, ss(v(x * 1.5, y * 1.5, z * 1.5)[0] * -1, -0.24, -0.18) * (z < 0.2 ? 0.9 : 0)), nose: [0, -0.03, 0.37], ears: [0.21, 0.2, -0.05], earC: '#b06a16', lid: '#b9741a', eyes: [0.135, 0.07, 0.2], er: 0.105, tail: [[0, 1.1, -1.15], [0.1, 1.0, -1.6], [0.1, 1.5, -1.9]], tuft: '#24120a'});
};

export const makeProps = (S: T.Scene, K: Look, treeSrc: T.Group) => {
  // a silly roast (no gore) for "who is the thief"
  const meat = grp(S), bone = gloss('#fff4dc', 0.35); add(meat, BALL, gloss('#4e2410', 0.4), [0, 0, 0], [0.58, 0.42, 0.42]); add(meat, BALL, gloss('#6e3818', 0.4), [0.12, 0.12, 0.12], [0.42, 0.3, 0.32]); add(meat, new T.CapsuleGeometry(0.09, 1.5, 8, 16), bone).rotation.z = Math.PI / 2; for (const s of [-1, 1]) for (const y of [-0.08, 0.08]) add(meat, BALL, bone, [s * 0.86, y, 0], 0.12);
  const lock = grp(S), gold = gloss('#ffc21a'); add(lock, box(0.62, 0.5, 0.24, 0.09), gold); add(lock, new T.TorusGeometry(0.2, 0.055, 14, 40, Math.PI), std({color: '#d5dae6', roughness: 0.25, metalness: 0.4}), [0, 0.24, 0]); add(lock, BALL, std({color: '#3a2108'}), [0, 0.04, 0.12], [0.065, 0.065, 0.02]); add(lock, box(0.05, 0.15, 0.03, 0.01), std({color: '#3a2108'}), [0, -0.05, 0.12]);
  const aloo = grp(S), r = rng(17), ab = blend(0.3, ell([0, 0.72, 0], [0.86, 0.66, 0.6]), ell([-0.35, 0.8, 0.05], [0.55, 0.6, 0.52])); add(aloo, mesh((x, y, z) => ab(x, y, z) + Math.sin(x * 6 + 1) * Math.sin(y * 7) * Math.sin(z * 6 + 2) * 0.03, [-1.1, 0, -0.8], [1.1, 1.6, 0.8], 0.045, (x, y, z) => C('#8c6a40').lerp(C('#4a2e16'), ss(Math.sin(x * 11 + z * 4) * Math.sin(y * 13) * Math.sin(z * 9 + 1), 0.45, 0.7))), std({vertexColors: true, roughness: 0.85}));
  const cars = ['#e0131f', '#1467d8', '#ffc21a', '#12954a', '#e8641a'].map((c) => { const g = grp(S), p = gloss(c, 0.18), gl = gloss('#9fd4f2', 0.08), ty = std({color: '#17161c', roughness: 0.8}); add(g, box(1.7, 0.42, 0.86, 0.16), p, [0, 0.42, 0]); add(g, box(0.98, 0.42, 0.74, 0.16), p, [-0.06, 0.76, 0]); for (const s of [-1, 1]) { add(g, box(0.36, 0.24, 0.03, 0.012), gl, [-0.27, 0.77, s * 0.37]); add(g, box(0.36, 0.24, 0.03, 0.012), gl, [0.16, 0.77, s * 0.37]); for (const x of [-0.5, 0.5]) { add(g, new T.CylinderGeometry(0.2, 0.2, 0.16, 28), ty, [x, 0.2, s * 0.38]).rotation.x = Math.PI / 2; add(g, new T.CylinderGeometry(0.1, 0.1, 0.17, 20), std({color: '#d5dae6', roughness: 0.3}), [x, 0.2, s * 0.385]).rotation.x = Math.PI / 2; } } add(g, BALL, gloss('#fff3c0'), [0.84, 0.46, 0.26], 0.075); add(g, BALL, gloss('#fff3c0'), [0.84, 0.46, -0.26], 0.075); return g; });
  const saw = grp(S), plank = grp(saw, [0, 1.0, 0]), wood = std({color: '#8a4a1c', roughness: 0.8}); add(plank, box(12.4, 0.2, 2.0, 0.08), wood); add(saw, new T.CylinderGeometry(0.12, 0.85, 1.0, 4), std({color: '#c23a12', roughness: 0.6}), [0, 0.45, 0]).rotation.y = Math.PI / 4;
  const shot = grp(S), dk = std({color: '#22242e', roughness: 0.5}), camB = grp(shot, [0, 1.15, 0]); add(camB, box(0.62, 0.44, 0.34, 0.06), dk); add(camB, new T.CylinderGeometry(0.16, 0.17, 0.26, 30), dk, [0, 0, 0.27]).rotation.x = Math.PI / 2; add(camB, BALL, gloss('#2f86d8', 0.05), [0, 0, 0.38], [0.13, 0.13, 0.05]); add(camB, BALL, gloss('#ff2a2a'), [0.23, 0.14, 0.18], 0.035); const legs = [0, 1, 2].map((i) => { const a = i * 2.094 + 0.5; return add(shot, tube([[0, 1.0, 0], [Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4]], 0.035, 4), dk); });
  const bush = grp(S), bs = blend(0.25, ...Array.from({length: 9}, () => ell([(r() - 0.5) * 1.9, 0.3 + r() * 0.5, (r() - 0.5) * 0.8], [0.45 + r() * 0.2, 0.42 + r() * 0.2, 0.42]))); add(bush, mesh((x, y, z) => bs(x, y, z) + Math.sin(x * 13) * Math.sin(y * 12) * Math.sin(z * 12) * 0.05, [-1.8, -0.1, -1.2], [1.8, 1.4, 1.2], 0.06, (x, y, z) => C(K.leaf[0]).lerp(C(K.leaf[1]), clamp(ss(y, 0, 1) + Math.sin(x * 9) * Math.sin(z * 9) * 0.15))), std({vertexColors: true, roughness: 0.9}));
  const bow = new T.Group(), red = gloss('#e8265e', 0.35); for (const s of [-1, 1]) add(bow, BALL, red, [s * 0.32, 0.06, 0], [0.32, 0.22, 0.12]).rotation.z = s * 0.4; add(bow, BALL, gloss('#ffcf33'), [0, 0, 0.06], 0.13); S.add(bow);
  // dense jungle = copies of the one tree (shared geometry)
  const grove = grp(S), G: [number, number, number][] = [[-6.6, 0.4, 1.0], [6.7, 0.2, 1.05], [-3.9, -2.4, 0.95], [4.0, -2.6, 0.98], [-1.6, -4.4, 1.05], [1.7, -4.6, 1.0], [-6.8, -4.2, 1.1], [6.9, -4.4, 1.1], [-4.1, -6.8, 1.15], [4.4, -6.8, 1.1], [0.1, -7.6, 1.2], [-9, -1.6, 1.05], [9.2, -1.8, 1.05]], trees = G.map(([x, z, s], i) => { const q = treeSrc.clone(true); q.visible = true; q.position.set(x, 0, z); q.scale.setScalar(s); q.rotation.y = i * 1.7; grove.add(q); return q; });
  // beehive fence + maize
  const fence = grp(S), post = std({color: '#8a4a1c', roughness: 0.9}), hives: T.Group[] = []; for (let i = -3; i <= 3; i++) add(fence, new T.CylinderGeometry(0.075, 0.09, 1.95, 12), post, [i * 1.55, 0.95, 0]);
  for (let i = -3; i < 3; i++) { const h = grp(fence, [(i + 0.5) * 1.55, 1.72, 0]); hives.push(h); for (const s of [-1, 1]) add(h, tube([[s * 0.76, 0.02, 0], [s * 0.4, -0.14, 0]], 0.014, 4), std({color: '#c9ccd6'})); add(h, new T.CylinderGeometry(0.29, 0.29, 0.86, 26), std({color: '#e08a14', roughness: 0.7}), [0, -0.45, 0]).rotation.z = Math.PI / 2; for (const s of [-1, 0, 1]) add(h, new T.TorusGeometry(0.295, 0.02, 8, 30), std({color: '#5d2a0c'}), [s * 0.3, -0.45, 0]).rotation.y = Math.PI / 2; add(h, BALL, std({color: '#1c1009'}), [0, -0.45, 0.285], [0.075, 0.075, 0.03]); }
  const corn = grp(S), stalk = std({color: K.grass[1], roughness: 0.8}), cob = gloss('#f7b814', 0.5), lf = new T.SphereGeometry(1, 12, 8); for (let i = 0; i < 30; i++) { const g = grp(corn, [-4.4 + (i % 15) * 0.63 + (r() - 0.5) * 0.2, 0, Math.floor(i / 15) * 0.7]); g.scale.setScalar(0.5 + r() * 0.12); add(g, new T.CylinderGeometry(0.04, 0.055, 2.3, 8), stalk, [0, 1.15, 0]); for (let k = 0; k < 5; k++) { const a = k * 2.3 + r(), q = add(g, lf, stalk, [Math.cos(a) * 0.32, 0.7 + k * 0.34, Math.sin(a) * 0.32], [0.38, 0.03, 0.075]); q.rotation.set(0, -a, -0.45); } add(g, BALL, cob, [0.09, 1.35, 0.09], [0.1, 0.24, 0.1]); }
  const tuft = new T.Group(); for (let i = 0; i < 22; i++) { const g = add(tuft, new T.ConeGeometry(0.03, 0.55 + r() * 0.3, 4), std({color: K.grass[i % 5]}), [(r() - 0.5) * 0.7, 0.05, (r() - 0.5) * 0.15]); g.rotation.z = (r() - 0.5) * 1.6; } S.add(tuft);
  void legs; void taper;
  return {meat, lock, aloo, cars, saw, plank, shot, camB, bush, bow, grove, trees, fence, hives, corn, tuft, propList: [meat, lock, aloo, ...cars, saw, shot, bush, bow, grove, fence, corn, tuft] as T.Object3D[]};
};
