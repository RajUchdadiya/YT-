// Hindi Short "Itna bada haathi kisse darta hai?" (2026-12-28), locked 3D look: elephants flee from bees.
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill} from 'remotion';
import * as T from 'three';
import {BALL, C, add, blink, eye, grp, makeElephant, makeWorld, setEye, std, taper} from './Africa3D';
import {Pill, cam, hops, shk} from './Sherni3D';
import {V, blend, cap, clamp, ell, fur, mesh, mix, rng, ss} from './kit';
import {Scene} from '../types';
import {at} from '../parts/DadiUlluScenes';

type Vis = React.FC<{f: number; dur: number; sc: Scene; fps: number}>;
const W = 1080, H = 1920;
const v3 = (p: V) => new T.Vector3(...p);
export const tube = (pts: V[], r: number, seg = 24) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v3)), seg, r, 10);

// ---------- cast ----------
export const makeBee = () => {
  const root = new T.Group(), yel = C('#f2a90f'), blk = C('#1c1009');
  const G = mesh(blend(0.12, ell([0, 0, 0.12], [0.34, 0.33, 0.34]), ell([0, -0.02, -0.42], [0.36, 0.35, 0.48])), [-0.5, -0.5, -1.05], [0.5, 0.5, 0.6], 0.03, (_, _y, z) => (z < -0.02 && Math.floor((z + 2) * 4.4) % 2 ? blk.clone() : yel.clone()));
  add(root, G, std({vertexColors: true})); root.add(fur(G, 14000, () => 0.05, [0, -0.2, -0.4], 5, 0.0045));
  add(root, new T.ConeGeometry(0.05, 0.24, 12), std({color: '#1c1009', roughness: 0.3}), [0, -0.03, -0.98]).rotation.x = -Math.PI / 2;
  const head = grp(root, [0, 0.08, 0.5]); add(head, BALL, std({color: '#f2a90f'}), [0, 0, 0], [0.31, 0.29, 0.26]);
  const lid = std({color: '#d58f0a'}), eyes = [-1, 1].map((s) => eye(head, [s * 0.14, 0.05, 0.16], 0.125, '#5a2f0c', lid));
  const brows = [-1, 1].map((s) => add(head, new T.CapsuleGeometry(0.02, 0.1, 6, 10), std({color: '#1c1009'}), [s * 0.14, 0.215, 0.22]));
  const arc = new T.TorusGeometry(0.075, 0.012, 8, 24, 2.2); arc.rotateZ(-Math.PI / 2 - 1.1); add(head, arc, std({color: '#4a1c12'}), [0, -0.06, 0.262], 1, false);
  for (const s of [-1, 1]) { add(head, tube([[s * 0.08, 0.24, 0.05], [s * 0.14, 0.4, 0.14], [s * 0.2, 0.48, 0.28]], 0.013), std({color: '#1c1009'})); add(head, BALL, std({color: '#1c1009'}), [s * 0.2, 0.48, 0.28], 0.035); }
  const wm = new T.MeshPhysicalMaterial({color: '#e8f4ff', transparent: true, opacity: 0.55, roughness: 0.15, side: T.DoubleSide});
  const wings = [-1, 1].map((s) => { const g = grp(root, [s * 0.12, 0.28, -0.05]); add(g, BALL, wm, [s * 0.4, 0.12, -0.12], [0.42, 0.02, 0.22], false); add(g, BALL, wm, [s * 0.28, 0.06, -0.34], [0.28, 0.018, 0.15], false); return g; });
  return {root, head, eyes, brows, wings};
};
const makeMouse = () => {
  const root = new T.Group(), g = C('#8a7f78'), cr = C('#e6d6c4');
  const G = mesh(blend(0.12, ell([0, 0.36, -0.04], [0.32, 0.36, 0.32]), ell([-0.22, 0.12, 0.1], [0.12, 0.1, 0.2]), ell([0.22, 0.12, 0.1], [0.12, 0.1, 0.2])), [-0.5, 0, -0.5], [0.5, 0.85, 0.45], 0.026, (x, y, z) => g.clone().lerp(cr, ss(z, 0.1, 0.26) * (1 - Math.abs(x) * 2.5)));
  add(root, G, std({vertexColors: true})); root.add(fur(G, 16000, () => 0.038, [0, -0.7, 0], 3, 0.0036));
  const head = grp(root, [0, 0.88, 0.05]), HG = mesh(blend(0.12, ell([0, 0, 0], [0.34, 0.3, 0.3]), ell([0, -0.07, 0.27], [0.15, 0.12, 0.17])), [-0.45, -0.4, -0.4], [0.45, 0.4, 0.55], 0.022, (_, y, z) => g.clone().lerp(cr, ss(z, 0.2, 0.36) * ss(-y, -0.05, 0.06)));
  add(head, HG, std({vertexColors: true})); head.add(fur(HG, 14000, (x, y, z) => (Math.hypot(Math.abs(x) - 0.14, y - 0.07) < 0.13 && z > 0.1 ? 0 : 0.03), [0, -0.1, -0.4], 4, 0.0034));
  add(head, BALL, std({color: '#e0707a', roughness: 0.3}), [0, -0.04, 0.44], 0.045);
  for (const s of [-1, 1]) { const e = grp(head, [s * 0.29, 0.27, -0.03]); e.rotation.z = -s * 0.35; add(e, BALL, std({color: '#8a7f78'}), [0, 0.09, 0], [0.21, 0.23, 0.05]); add(e, BALL, std({color: '#e39a9a'}), [0, 0.09, 0.03], [0.15, 0.17, 0.035]); }
  const lid = std({color: '#776d67'}), eyes = [-1, 1].map((s) => eye(head, [s * 0.14, 0.07, 0.2], 0.105, '#3a2212', lid));
  const arms = [-1, 1].map((s) => { const a = grp(root, [s * 0.24, 0.52, 0.12]); add(a, new T.CapsuleGeometry(0.055, 0.2, 8, 14), std({color: '#8a7f78'}), [s * 0.13, 0.02, 0.05]).rotation.z = -s * 1.35; add(a, BALL, std({color: '#e39a9a'}), [s * 0.27, 0.06, 0.06], 0.062); return a; });
  add(root, tube([[0.1, 0.1, -0.28], [0.5, 0.06, -0.3], [0.72, 0.28, -0.2], [0.66, 0.5, -0.15]], 0.028), std({color: '#d08a8a'}));
  return {root, head, eyes, arms};
};
const makeRoach = () => {
  const root = new T.Group(), sh = new T.MeshPhysicalMaterial({color: '#6b2a0c', roughness: 0.25, clearcoat: 0.8}), dk = std({color: '#3a1606'});
  add(root, BALL, sh, [0, 0.16, -0.12], [0.24, 0.13, 0.42]); add(root, BALL, std({color: '#8a3a12', roughness: 0.35}), [0, 0.19, 0.24], [0.19, 0.11, 0.14]); add(root, BALL, dk, [0, 0.17, 0.4], [0.12, 0.1, 0.09]);
  const eyes = [-1, 1].map((s) => eye(root, [s * 0.075, 0.25, 0.42], 0.075, '#2a1608', sh));
  for (const s of [-1, 1]) { add(root, tube([[s * 0.04, 0.24, 0.46], [s * 0.18, 0.5, 0.7], [s * 0.42, 0.56, 0.86]], 0.01), dk); for (let i = 0; i < 3; i++) add(root, tube([[s * 0.16, 0.13, 0.2 - i * 0.24], [s * 0.38, 0.24, 0.24 - i * 0.3], [s * 0.5, 0.0, 0.26 - i * 0.36]], 0.018), dk); }
  return {root, eyes};
};
export const makeFarmer = () => {
  const root = new T.Group(), skin = std({color: '#8a5433'}), shirt = std({color: '#c8341f', roughness: 0.85}), pant = std({color: '#26406b', roughness: 0.9}), straw = std({color: '#d9a640', roughness: 0.95});
  for (const s of [-1, 1]) { add(root, new T.CapsuleGeometry(0.17, 0.5, 8, 18), pant, [s * 0.2, 0.42, 0]); add(root, BALL, std({color: '#3a2415'}), [s * 0.21, 0.09, 0.1], [0.17, 0.1, 0.27]); }
  add(root, mesh(blend(0.2, ell([0, 1.12, 0], [0.42, 0.5, 0.32]), ell([0, 1.45, 0], [0.4, 0.2, 0.26])), [-0.6, 0.5, -0.5], [0.6, 1.8, 0.5], 0.035), shirt);
  add(root, new T.CylinderGeometry(0.12, 0.14, 0.25, 18), skin, [0, 1.68, 0]);
  const head = grp(root, [0, 2.08, 0.03]); add(head, BALL, skin, [0, 0, 0], [0.38, 0.41, 0.37]); add(head, BALL, skin, [0, -0.05, 0.37], [0.085, 0.075, 0.08]);
  for (const s of [-1, 1]) add(head, BALL, skin, [s * 0.38, -0.02, 0], [0.06, 0.1, 0.08]);
  const eyes = [-1, 1].map((s) => eye(head, [s * 0.145, 0.07, 0.26], 0.108, '#3a1d0c', skin)), brows = [-1, 1].map((s) => { const b = add(head, new T.CapsuleGeometry(0.024, 0.12, 6, 10), std({color: '#160c06'}), [s * 0.15, 0.225, 0.33]); b.rotation.z = Math.PI / 2; return b; });
  const ga = new T.TorusGeometry(0.12, 0.014, 10, 30, 2.0); ga.rotateZ(-Math.PI / 2 - 1.0); const grin = add(head, ga, std({color: '#4a2012'}), [0, -0.09, 0.345], 1, false);
  add(head, new T.SphereGeometry(0.4, 32, 16, 0, 6.3, 0, 1.75), std({color: '#1d120c', roughness: 0.95}), [0, 0.05, -0.05], [1, 1.02, 0.98]); // hair
  add(head, new T.CylinderGeometry(0.62, 0.66, 0.05, 48), straw, [0, 0.36, -0.04]); add(head, new T.SphereGeometry(0.4, 40, 20, 0, 6.3, 0, 1.6), straw, [0, 0.36, -0.04], [1, 0.75, 1]); add(head, new T.CylinderGeometry(0.405, 0.41, 0.09, 40), std({color: '#8c1f14'}), [0, 0.42, -0.04]);
  const arms = [-1, 1].map((s) => { const a = grp(root, [s * 0.4, 1.46, 0.02]); add(a, new T.CapsuleGeometry(0.105, 0.38, 8, 16), shirt, [0, -0.2, 0]); const b = grp(a, [0, -0.44, 0]); add(b, new T.CapsuleGeometry(0.075, 0.34, 8, 16), skin, [0, -0.18, 0]); add(b, BALL, skin, [0, -0.42, 0], 0.105); return {a, b}; });
  return {root, head, eyes, brows, arms, grin};
};
export type Ele = ReturnType<typeof makeElephant> & {hang: number};
export const tailed = (e: ReturnType<typeof makeElephant>, hang = 0): Ele => { add(e.root, tube([[0, 3.0, -3.15], [0.15, 2.5, -3.6], [0.3, 1.7, -3.55]], 0.07), std({color: '#647391'})); add(e.root, BALL, std({color: '#2b3040'}), [0.31, 1.6, -3.55], [0.1, 0.24, 0.1]); return {...e, hang}; };

const make = () => {
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const w = makeWorld(canvas, W, H, [[0, -0.6, 2.4], [0, 1.6, 1.3]], false, '.30,.66,.84', '.01,.15,.52'), S = w.S, r = rng(12);
  const E = tailed(makeElephant()), E2 = tailed(makeElephant(), 1), bee = makeBee(), bees = [makeBee(), makeBee(), makeBee()], mouse = makeMouse(), roach = makeRoach(), man = makeFarmer();
  S.add(E.root, E2.root, bee.root, ...bees.map((b) => b.root), mouse.root, roach.root, man.root);
  // thin tree he hides behind
  const tree = grp(S), bark = std({color: '#6d4a30', roughness: 1}); add(tree, taper(new T.CatmullRomCurve3([[0, -0.1, 0], [0.05, 1.6, 0], [-0.06, 3.2, 0], [0.04, 5.3, 0]].map((p) => v3(p as V))), (k) => 0.24 - k * 0.09, 30), bark);
  const lf = mesh(blend(0.35, ...Array.from({length: 9}, () => ell([(r() - 0.5) * 2.6, (r() - 0.3) * 0.7, (r() - 0.5) * 1.6], [0.7 + r() * 0.3, 0.4 + r() * 0.2, 0.65]))), [-2.6, -1.2, -1.9], [2.6, 1.6, 1.9], 0.08, (x, y, z) => C('#24501c').lerp(C('#6b9427'), clamp(ss(y, -0.3, 0.9) + Math.sin(x * 9) * Math.sin(z * 9) * 0.12))); add(tree, lf, std({vertexColors: true, roughness: 0.9}), [0, 5.75, 0]);
  // loudspeaker
  const spk = grp(S), box = std({color: '#2a2d38', roughness: 0.6}); add(spk, new T.BoxGeometry(1.0, 1.35, 0.7), box, [0, 0.72, 0]); const cones = ([[0.45, 0.32], [1.05, 0.2]] as const).map(([y, q]) => { const g = grp(spk, [0, y, 0.36]); add(g, new T.TorusGeometry(q, 0.045, 12, 40), std({color: '#c9ccd6', roughness: 0.3})); add(g, BALL, std({color: '#0f1016', roughness: 0.4}), [0, 0, -0.02], [q * 0.95, q * 0.95, 0.06]); add(g, BALL, std({color: '#e8a010', roughness: 0.4}), [0, 0, 0.03], q * 0.35); return g; });
  const rings = Array.from({length: 4}, () => add(S, new T.TorusGeometry(1, 0.035, 10, 60), new T.MeshBasicMaterial({color: '#ffd23a', transparent: true}), [0, 0, 0], 1, false));
  // beehive fence + maize field behind it
  const fence = grp(S), wood = std({color: '#8a5a2c', roughness: 0.9}), roof = std({color: '#5d3a1c', roughness: 0.9}), hives: T.Group[] = [];
  for (let i = -2; i <= 2; i++) add(fence, new T.CylinderGeometry(0.075, 0.09, 1.95, 12), wood, [i * 1.55, 0.95, 0]);
  for (let i = -2; i < 2; i++) { const h = grp(fence, [(i + 0.5) * 1.55, 1.72, 0]); hives.push(h); for (const s of [-1, 1]) add(h, tube([[s * 0.76, 0.02, 0], [s * 0.4, -0.14, 0]], 0.014, 4), std({color: '#c9ccd6'})); add(h, new T.CylinderGeometry(0.29, 0.29, 0.86, 26), std({color: '#d9942c', roughness: 0.8}), [0, -0.45, 0]).rotation.z = Math.PI / 2; for (const s of [-1, 0, 1]) add(h, new T.TorusGeometry(0.295, 0.02, 8, 30), roof, [s * 0.3, -0.45, 0]).rotation.y = Math.PI / 2; add(h, BALL, std({color: '#1c1009'}), [0, -0.45, 0.285], [0.075, 0.075, 0.03]); const rf = add(h, new T.CylinderGeometry(0.38, 0.38, 1.0, 26, 1, true, -1.1, 2.2), std({color: '#5d3a1c', side: T.DoubleSide}), [0, -0.42, 0]); rf.rotation.set(0, 0, Math.PI / 2); rf.visible = false; }
  const corn = grp(S), stalk = std({color: '#4c7a1f', roughness: 0.8}), cob = std({color: '#f0b420', roughness: 0.6}), leafG = new T.SphereGeometry(1, 12, 8);
  for (let i = 0; i < 34; i++) { const g = grp(corn, [-3.4 + (i % 12) * 0.6 + (r() - 0.5) * 0.2, 0, -1.1 - Math.floor(i / 12) * 0.75]); g.scale.setScalar(0.85 + r() * 0.25); add(g, new T.CylinderGeometry(0.04, 0.055, 2.3, 8), stalk, [0, 1.15, 0]); for (let k = 0; k < 5; k++) { const a = k * 2.3 + r(), q = add(g, leafG, stalk, [Math.cos(a) * 0.32, 0.7 + k * 0.34, Math.sin(a) * 0.32], [0.38, 0.03, 0.075]); q.rotation.set(0, -a, -0.45); } add(g, BALL, cob, [0.09, 1.35, 0.09], [0.085, 0.22, 0.085]); }
  // honey jar
  const jar = grp(S), honey = new T.MeshPhysicalMaterial({color: '#e88a06', roughness: 0.08, clearcoat: 1}); add(jar, new T.CylinderGeometry(0.26, 0.24, 0.46, 32), honey, [0, 0, 0]); add(jar, new T.CylinderGeometry(0.245, 0.245, 0.1, 32), std({color: '#c8202c'}), [0, 0.28, 0]); add(jar, new T.CylinderGeometry(0.262, 0.252, 0.2, 32, 1, false, -0.9, 1.8), std({color: '#fff1d8'}), [0, -0.01, 0.006]);
  // gym headband + barbell
  const band = grp(E.head); add(band, new T.TorusGeometry(0.66, 0.085, 14, 60), std({color: '#e0131f', roughness: 0.8}), [0, 0.8, -0.02], [1.04, 0.92, 1.5]).rotation.x = Math.PI / 2 + 0.12;
  const bar = grp(S), iron = std({color: '#30333f', roughness: 0.35, metalness: 0.5}); add(bar, new T.CylinderGeometry(0.05, 0.05, 2.6, 16), std({color: '#c9ccd6', roughness: 0.25, metalness: 0.6})).rotation.z = Math.PI / 2; for (const s of [-1, 1]) for (const [d, q] of [[0.95, 0.46], [1.12, 0.36]]) add(bar, new T.CylinderGeometry(q, q, 0.14, 36), iron, [s * d, 0, 0]).rotation.z = Math.PI / 2;
  const puffs = Array.from({length: 14}, () => add(S, BALL, std({color: '#d9c08a', transparent: true, opacity: 0.8, roughness: 1}), [0, 0, 0], 0.3, false));
  return {...w, canvas, E, E2, bee, bees, mouse, roach, man, tree, spk, cones, rings, fence, hives, corn, jar, band, bar, puffs};
};
type World = ReturnType<typeof make>;
let WORLD: World | null = null;
const world = () => (WORLD ??= make());

// ---------- acting ----------
export type EleP = {x?: number; y?: number; z?: number; ry?: number; s?: number; sq?: number; yaw?: number; pitch?: number; roll?: number; eye?: number; big?: number; lx?: number; ly?: number; worry?: number; brow?: number; m?: number; fan?: number; flap?: number; tip?: V; lift?: number};
/** worry 1 = scared brows, -1 = confident; fan = ears spread; tip = trunk tip in head space; lift 0 hangs .. 1 reaches out */
export const ele = (e: Ele, t: number, o: EleP) => {
  const {x = 0, y = 0, z = 0, ry = 0, s = 0.8, sq = 0, yaw = 0, pitch = 0, roll = 0, eye: op = 0.85, big = 0, lx = 0, ly = 0, worry = 0, brow = 0, m = 0, fan = 0, flap = 1, tip = [Math.sin(t * 1.8) * 0.14, -2.35, 1.3] as V, lift = 0} = o;
  e.root.visible = true; e.root.position.set(x, y, z); e.root.rotation.set(0, ry, 0); e.root.scale.set(s * (1 + sq * 0.4), s * (1 - sq), s * (1 + sq * 0.4));
  e.head.rotation.set(pitch, yaw, roll);
  e.ears.forEach((q, i) => { const d = i ? 1 : -1; q.rotation.y = -d * (0.45 - fan * 0.5 + Math.sin(t * 2.6 + i * 0.3) * 0.13 * flap); });
  const bl = blink(t % 4.1, [3.0]);
  e.eyes.forEach((q, i) => { const d = i ? 1 : -1; setEye(q, op * bl, lx, ly, -d * worry * 0.22); q.ball.parent!.scale.setScalar(0.25 * (1 + big * 0.2)); });
  e.brows.forEach((b, i) => { const d = i ? 1 : -1; b.position.y = 0.6 + brow * 0.12 + big * 0.05; b.rotation.z = Math.PI / 2 - d * worry * 0.42; });
  e.inner.scale.y = 0.08 + m * 0.24; e.lip.position.y = -0.1 - m * 0.24;
  const T1 = v3(tip), c1 = new T.Vector3(0, mix(-0.85, -0.25, lift), mix(1.35, 2.2, lift)), c2 = T1.clone().add(new T.Vector3(0, mix(0.85, -0.5, lift), mix(0, 0.75, lift)));
  e.trunk.geometry.dispose(); e.trunk.geometry = taper(new T.CubicBezierCurve3(new T.Vector3(0, -0.08, 0.72), c1, c2, T1), (k) => mix(0.4, 0.13, Math.pow(k, 0.75)) * (1 + Math.pow(Math.abs(Math.sin(k * 46)), 3) * -0.07) * (k > 0.97 ? 1.12 : 1), 80);
};
export const buzz = (b: ReturnType<typeof makeBee>, t: number, p: V, s: number, ry: number, angry = 0, i = 0) => {
  b.root.visible = true; b.root.position.set(p[0] + Math.sin(t * 5 + i) * 0.05, p[1] + Math.sin(t * 7 + i * 2) * 0.07, p[2]); b.root.scale.setScalar(s); b.root.rotation.set(0.1, ry, Math.sin(t * 6 + i) * 0.1);
  b.wings.forEach((w, k) => { w.rotation.z = (k ? 1 : -1) * (0.25 + Math.sin(t * 95 + i) * 0.55); }); b.eyes.forEach((q, k) => setEye(q, 0.95 - angry * 0.3, 0, 0, (k ? 1 : -1) * angry * 0.4)); b.brows.forEach((q, k) => (q.rotation.z = Math.PI / 2 + (k ? 1 : -1) * mix(-0.15, 0.5, angry)));
};
export const farmer = (m: World['man'], t: number, x: number, z: number, s: number, ry: number, wave: number, hold = 0) => {
  m.root.visible = true; m.root.position.set(x, Math.abs(Math.sin(t * 5)) * 0.05 * wave, z); m.root.scale.setScalar(s); m.root.rotation.y = ry; m.head.rotation.set(0, Math.sin(t * 1.7) * 0.12, Math.sin(t * 3) * 0.05);
  m.eyes.forEach((q) => setEye(q, 0.95 * blink(t % 3.3, [2]), 0, 0, 0)); m.arms.forEach((a, i) => { const d = i ? 1 : -1, up = i ? wave : 0; a.a.rotation.set(-hold * 0.75, 0, d * mix(0.22, 2.5 + Math.sin(t * 9) * 0.18, up)); a.b.rotation.set(-hold * 0.95, 0, -d * hold * 0.55 + d * up * 0.3); });
};
const dust = (w: World, f: number, a: number, x: number, z: number, dx = 0) => w.puffs.forEach((p, i) => { const k = (f - a - i * 1.6) / 26; p.visible = k > 0 && k < 1; if (!p.visible) return; p.position.set(x + ((i % 5) - 2) * 0.5 + dx * i * 0.1, 0.25 + k * 0.7, z + ((i * 7) % 5) * 0.2 - 0.3); p.scale.setScalar(0.18 + k * 0.42); (p.material as T.MeshStandardMaterial).opacity = 0.75 * (1 - k); });

const Stage3D: React.FC<{f: number; draw: (w: World, t: number) => void; children?: React.ReactNode}> = ({f, draw, children}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const w = world(); [w.E.root, w.E2.root, w.bee.root, ...w.bees.map((b) => b.root), w.mouse.root, w.roach.root, w.man.root, w.tree, w.spk, ...w.rings, w.fence, w.corn, w.jar, w.band, w.bar, ...w.puffs].forEach((o) => (o.visible = false));
    w.dust.position.set(Math.sin(f / 60) * 0.3, (f / 500) % 1, 0);
    draw(w, f / 30); w.comp.render(); ref.current!.getContext('2d')!.drawImage(w.canvas, 0, 0);
  });
  return (
    <AbsoluteFill style={{background: '#7fa3c4'}}>
      <canvas ref={ref} width={W} height={H} style={{width: W, height: H, filter: 'contrast(1.2) saturate(1.42) brightness(0.97)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 66%, rgba(40,25,10,.2))'}} />
      {children}
    </AbsoluteFill>
  );
};
const SCARED: V = [0.3, -0.75, 1.15];

// ---------- scenes ----------
// 1 hook: a huge elephant hiding behind a thin tree from one small bee
const Hook: Vis = ({f, sc}) => {
  const n = at(sc, 'नन्ही', 1, 32), z = ss(f, n - 4, n + 12);
  return <Stage3D f={f} draw={(w, t) => {
    const q = Math.sin(f * 1.9) * 0.018;
    w.tree.visible = true; w.tree.position.set(-0.3, 0, 1.35);
    ele(w.E, t, {x: -0.3 + q, z: -0.7, s: 0.72, yaw: 0.22, pitch: 0.12, roll: 0.05, eye: 1.2, big: 0.8, lx: 0.3, ly: -0.12, worry: 1, brow: 1, m: 0.35, fan: 0.25, tip: SCARED, lift: 0.3});
    buzz(w.bee, t, [mix(1.08, 0.95, z), 1.9 + 0.1 * z, 2.6], 0.46, -0.75);
    cam(w, [mix(0.2, 0.45, z), 2.7, mix(16, 13.8, z)], [mix(0.05, 0.3, z), mix(2.6, 2.45, z), 0.4], 30, 1.0);
  }} />;
};
// 2 "a mouse?" the mouse shrugs, the elephant does not care
const Mouse: Vis = ({f, sc}) => {
  const no = at(sc, 'सबूत', 1, 42);
  return <Stage3D f={f} draw={(w, t) => {
    const sh = ss(f, no - 6, no + 2);
    ele(w.E, t, {x: 0.1, z: -1.2, s: 0.74, yaw: -0.05, pitch: 0.22, roll: -0.05, eye: 0.5, ly: -0.4, worry: -0.2, brow: 0.2, tip: [-0.9, -1.7, 1.7], lift: 0.2});
    const m = w.mouse; m.root.visible = true; m.root.position.set(0.1, Math.abs(Math.sin(f * 0.3)) * 0.05 * (1 - sh), 1.7); m.root.scale.setScalar(1.2); m.root.rotation.y = -0.15;
    m.head.rotation.set(-0.05, Math.sin(f * 0.12) * 0.25 * (1 - sh), 0.18 * sh); m.eyes.forEach((e) => setEye(e, 1.05 * blink(t % 2.7, [1.4]), 0, 0.1, 0)); m.arms.forEach((a, i) => (a.rotation.z = (i ? 1 : -1) * (0.5 * sh + 0.05 - 0.6 * (1 - sh))));
    cam(w, [0.3, 2.3, 15.4 - f * 0.012], [0.1, 2.2, 0.6], 30, 1.6);
  }}><Pill f={f} at={no} x={540} y={1440} text="Pakka Saboot Nahi" c="#e0131f" fg="#fff" fs={60} /></Stage3D>;
};
// 3 close-up: thick skin, but eyes and the inside of the trunk are soft
const Sting: Vis = ({f, sc}) => {
  const sk = at(sc, 'चमड़ी', 1, 24), ey = at(sc, 'आँख', 1, 44), tr = at(sc, 'सूँड', 1, 56), bite = at(sc, 'काट', 1, 72);
  return <Stage3D f={f} draw={(w, t) => {
    const p = ss(f, bite - 2, bite + 3), k1 = ss(f, ey - 10, ey), k2 = ss(f, tr - 8, tr + 2), a = f * 0.13;
    const orbit: V = [Math.cos(a) * 1.5, 3.4 + Math.sin(a * 1.3) * 0.5, 1.7 + Math.sin(a) * 0.4], e1: V = [0.95, 3.45, 1.55], e2: V = [0.62, 1.85, 2.5];
    const b = orbit.map((o, i) => mix(mix(o, e1[i], k1), e2[i], k2)) as V;
    ele(w.E, t, {x: 0, z: -0.2, y: Math.sin(clamp((f - bite) / 14) * Math.PI) * 0.35, s: 0.82, yaw: 0.08, eye: mix(0.75, 1.2, ss(f, sk, ey)), big: 0.4 + p * 0.6, lx: mix(0.1, 0.35, k1), ly: mix(0, -0.3, k2), worry: mix(0.2, 1, k1), brow: k1, m: 0.1 + p * 0.9, fan: 0.4 * p, roll: Math.sin(f * 1.4) * 0.05 * p, tip: [0.3, mix(-2.1, -1.8, k2), 1.75], lift: 0.25});
    buzz(w.bee, t, b, 0.4, -0.9, 1);
    cam(w, [shk(f, bite, 0.12, 16), 3.0, 14.6 - 1.2 * k1], [0, 2.55, 0.4], 30, 1.0);
  }}>{f < ey - 2 && <Pill f={f} at={sk} x={540} y={1420} text="Chamdi: Moti" />}<Pill f={f} at={ey} x={540} y={1330} text="Aankh: Naram!" c="#ff7a1a" fg="#fff" /><Pill f={f} at={tr} x={540} y={1450} text="Soond Ke Andar!" c="#e0131f" fg="#fff" /></Stage3D>;
};
// 4 the experiment: only the SOUND of bees, and the herd runs
const Sound: Vis = ({f, sc}) => {
  const on = at(sc, 'भिनभिनाहट', 1, 20), run = at(sc, 'भाग', 1, 58), pn = ss(f, on, on + 6);
  return <Stage3D f={f} draw={(w, t) => {
    const go = clamp((f - run + 12) / 34), h = hops(f, run - 12, run + 22, 4, 0.45), tn = ss(f, run - 14, run - 4), g2 = go * go;
    ele(w.E, t, {x: 0.55 + g2 * 5.5, y: h.y, sq: h.sq, z: -0.9, s: 0.66, ry: -0.1 + tn * 1.35, yaw: -0.25 * (1 - tn), eye: mix(0.7, 1.2, pn), big: pn, worry: pn, brow: pn, m: pn * 0.8, fan: pn * 0.6, lx: -0.3 * (1 - tn), ly: -0.2, tip: pn > 0.5 ? [0, 0.4, 2.2] : undefined, lift: pn});
    ele(w.E2, t + 1, {x: -1.15 + g2 * 6.5, y: h.y * 0.8, sq: h.sq, z: -2.2, s: 0.42, ry: 0.15 + tn * 1.25, eye: mix(0.8, 1.2, pn), big: pn, worry: pn, brow: pn, m: pn, fan: pn * 0.6, tip: pn > 0.5 ? [0, 0.3, 2.0] : undefined, lift: pn});
    w.spk.visible = true; w.spk.position.set(-1.0, 0, 2.3); w.spk.rotation.y = 0.35; w.spk.scale.setScalar(1 + pn * Math.sin(f * 1.7) * 0.025); w.cones.forEach((c) => c.scale.setScalar(1 + pn * Math.sin(f * 2.1) * 0.08));
    w.rings.forEach((r, i) => { const k = ((f - on) / 26 + i / 4) % 1; r.visible = f > on && k > 0; r.position.set(-0.82 + k * 0.4, 0.75, 2.8 + k * 0.3); r.rotation.y = 0.35; r.scale.setScalar(0.3 + k * 1.3); (r.material as T.MeshBasicMaterial).opacity = 0.85 * (1 - k); });
    dust(w, f, run - 8, 0.6, -0.4, 2.5);
    cam(w, [shk(f, run - 10, 0.06, 24), 2.6, 15.6], [0, 2.4, 0.3], 30, 1.0);
  }}><Pill f={f} at={on} x={690} y={1440} text="Bzzzzz!" c="#ffc23a" fs={70} /></Stage3D>;
};
// 5 farmers hang hives around the field
const Fence: Vis = ({f, sc}) => {
  const fe = at(sc, 'छत्तों', 1, 30);
  return <Stage3D f={f} draw={(w, t) => {
    w.corn.visible = w.fence.visible = true; w.corn.position.set(0, 0, 0.2); w.fence.position.set(0, 0, 0.6);
    w.hives.forEach((h, i) => { const k = ss(f, fe - 14 + i * 4, fe - 6 + i * 4); h.scale.setScalar(Math.max(0.001, k * 1.15 - 0.15 * ss(f, fe - 6 + i * 4, fe - 1 + i * 4))); h.rotation.x = Math.sin(t * 2.2 + i) * 0.08; });
    farmer(w.man, t, -0.72, 2.2, 1.05, 0.2, 1);
    w.bees.forEach((b, i) => { if (f > fe + i * 4) buzz(b, t, [-0.05 + i * 0.7, 2.25 + Math.sin(i * 2.1) * 0.35, 1.4], 0.24, -0.5 + i * 0.4, 0, i * 3); });
    cam(w, [0.5 - f * 0.004, 2.5, 14.4], [0, 2.35, 0.6], 30, 1.8);
  }}><Pill f={f} at={fe} x={620} y={1450} text="Chhatton Ki Baad" c="#ffc23a" /></Stage3D>;
};
// 6 the elephant gives up; the farmer enjoys the honey
const Honey: Vis = ({f, sc}) => {
  const n = at(sc, 'छियासी', 1, 24), ho = at(sc, 'शहद', 1, 62), p = ss(f, ho - 14, ho - 2);
  return <Stage3D f={f} draw={(w, t) => {
    const h = hops(f, n, n + 26, 2, 0.2);
    w.fence.visible = true; w.fence.position.set(0, 0, 0.75); w.hives.forEach((q, i) => { q.scale.setScalar(1); q.rotation.x = Math.sin(t * 2.2 + i) * 0.08; });
    ele(w.E, t, {x: 0.25, y: h.y, sq: h.sq, z: -1.2 - ss(f, n, n + 26) * 1.4, s: 0.76, yaw: -0.12 * p, pitch: 0.1, eye: mix(1.15, 0.8, p), big: 0.5, ly: -0.25, lx: -0.2 * p, worry: 1, brow: 0.6, m: 0.12, fan: 0.1, tip: SCARED, lift: 0.3});
    w.bees.forEach((b, i) => buzz(b, t, [[-1.25, 1.2, 0.2][i], [2.5, 2.6, 1.75][i] + Math.sin(i * 2.1 + t) * 0.15, 1.2], 0.24, Math.PI - 0.6 + i * 0.5, 1, i * 3));
    if (p > 0) { farmer(w.man, t, mix(-4.2, -0.72, p), 2.9, 0.98, 0.25, 0, 1); w.jar.visible = true; w.S.updateMatrixWorld(true); const a = v3([0, 0, 0]).applyMatrix4(w.man.arms[0].b.children[1].matrixWorld), b = v3([0, 0, 0]).applyMatrix4(w.man.arms[1].b.children[1].matrixWorld); w.jar.position.copy(a.add(b).multiplyScalar(0.5)).add(v3([0, 0.08, 0.06])); w.jar.rotation.y = 0.25; w.jar.scale.setScalar(1.15); }
    cam(w, [0, 2.6, 15.6], [0, 2.4, 0.4], 30, 1.6);
  }}>{f < ho - 8 && <Pill f={f} at={n} x={540} y={1430} text="100 Mein Se 86!" c="#e0131f" fg="#fff" fs={74} />}<Pill f={f} at={ho} x={660} y={1450} text="Muft Ka Shahad!" c="#ffc23a" fs={58} /></Stage3D>;
};
// 7 share line: the gym elephant meets a cockroach (then hides again in the hook)
const Send: Vis = ({f, sc}) => {
  const bo = at(sc, 'बॉडी', 1, 22), co = at(sc, 'कॉकरोच', 1, 50), s = ss(f, co, co + 4), k = ss(f, co - 14, co + 4);
  return <Stage3D f={f} draw={(w, t) => {
    const up = (0.5 - 0.5 * Math.cos((f - bo) * 0.3)) * (1 - s), tip: V = s > 0.02 ? [mix(0, 0.3, s), mix(-0.6, -0.75, s), mix(2.1, 1.15, s)] : [0, -1.0 + up * 0.75, 2.05];
    ele(w.E, t, {x: 0, y: Math.sin(clamp((f - co) / 14) * Math.PI) * 0.55, z: -0.7, s: 0.76, pitch: 0.06, eye: mix(0.6, 1.2, s), big: s, ly: -0.35 * s, worry: mix(-0.8, 1, s), brow: s, m: s * 0.9, fan: s * 0.6, tip, lift: mix(0.6, 0.3, s)});
    w.band.visible = true; w.bar.visible = true; w.S.updateMatrixWorld(true);
    if (s <= 0.02) w.bar.position.copy(w.E.head.localToWorld(v3([tip[0], tip[1] + 0.08, tip[2] + 0.05]))); else w.bar.position.set(0.0, Math.max(0.46, 2.6 - (f - co) * 0.2), 1.35); w.bar.rotation.z = Math.sin(f * 0.2) * 0.06;
    const r = w.roach; r.root.visible = f > co - 14; r.root.position.set(mix(2.6, 0.75, k), 0.05, 3.2); r.root.rotation.y = mix(-1.5, -0.5, k); r.root.scale.setScalar(1.15); r.root.rotation.z = Math.sin(f * 1.5) * 0.05; r.eyes.forEach((e) => setEye(e, 1, 0, 0, 0));
    cam(w, [shk(f, co, 0.1, 16), 2.4, 15.2], [0, 2.35, 0.5], 30, 1.4);
  }} />;
};
export const HAATHI_VISUALS: Record<string, Vis> = {h3_hook: Hook, h3_mouse: Mouse, h3_sting: Sting, h3_sound: Sound, h3_fence: Fence, h3_honey: Honey, h3_send: Send};
