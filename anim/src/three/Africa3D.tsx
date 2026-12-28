// 3D-cartoon sample: a boastful lion and the elephant standing right behind it.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {BokehPass} from 'three/examples/jsm/postprocessing/BokehPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {V, blend, cap, clamp, ell, fur, hairClumps, instances, lock, mesh, mix, noiseTex, rng, ss} from './kit';
import {BALOO} from './font';

export const C = (h: string) => new T.Color(h);
export const std = (o: T.MeshStandardMaterialParameters) => new T.MeshStandardMaterial({roughness: 0.7, ...o});
export const add = (p: T.Object3D, g: T.BufferGeometry, m: T.Material, pos: V = [0, 0, 0], s: V | number = 1, shadow = true) => {
  const o = new T.Mesh(g, m); o.position.set(...pos); if (typeof s === 'number') o.scale.setScalar(s); else o.scale.set(...s);
  o.castShadow = shadow; o.receiveShadow = shadow; p.add(o); return o;
};
export const grp = (p: T.Object3D, pos: V = [0, 0, 0]) => { const g = new T.Group(); g.position.set(...pos); p.add(g); return g; };
export const BALL = new T.SphereGeometry(1, 40, 28);
const LID = new T.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2);

type Eye = {ball: T.Group; up: T.Mesh; lo: T.Mesh};
export const eye = (p: T.Object3D, pos: V, r: number, iris: string, lid: T.Material): Eye => {
  const g = grp(p, pos); g.scale.setScalar(r);
  const ball = grp(g);
  add(ball, BALL, new T.MeshPhysicalMaterial({color: '#fbfaf4', roughness: 0.12, clearcoat: 1}));
  const ring = (rad: number, z: number, c: string) => { const G = new T.SphereGeometry(z, 32, 12, 0, Math.PI * 2, 0, rad); G.rotateX(Math.PI / 2); add(ball, G, new T.MeshPhysicalMaterial({color: c, roughness: 0.1, clearcoat: 1}), [0, 0, 0], 1, false); };
  ring(0.68, 1.006, '#2a1608'); ring(0.61, 1.012, iris); ring(0.36, 1.02, '#070505');
  add(g, BALL, new T.MeshBasicMaterial({color: '#fff'}), [-0.2, 0.16, 0.95], 0.12, false);
  add(g, BALL, new T.MeshBasicMaterial({color: '#fff'}), [0.2, -0.2, 0.97], 0.06, false);
  return {ball, up: add(g, LID, lid, [0, 0, 0], 1.07), lo: add(g, LID, lid, [0, 0, 0], 1.06)};
};
/** open 0..1.2, look x/y in radians, tilt = angry(+)/sad(-) */
export const setEye = (e: Eye, open: number, lx: number, ly: number, tilt: number) => {
  e.ball.rotation.set(-ly, lx, 0);
  e.up.rotation.set(mix(0.32, -0.9, clamp(open / 1.2)), 0, tilt, 'ZXY');
  e.lo.rotation.set(mix(Math.PI + 0.25, Math.PI + 1.0, clamp(open / 1.2)), 0, 0);
};

export const crown = () => {
  const g = new T.Group(), r = rng(21), bark = std({color: '#7a4a22', roughness: 0.9});
  for (let k = 0; k < 4; k++) {
    const pts = Array.from({length: 14}, (_, i) => { const a = (i / 14) * 6.283; return new T.Vector3(Math.cos(a) * (0.36 + r() * 0.04), (k - 1.5) * 0.035 + Math.sin(a * 3 + k) * 0.03, Math.sin(a) * (0.36 + r() * 0.04)); });
    add(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 60, 0.026, 8, true), bark);
  }
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.283, h = i % 2 ? 0.2 : 0.34, t = add(g, new T.ConeGeometry(0.035, h, 7), bark, [Math.cos(a) * 0.39, h / 2, Math.sin(a) * 0.39]);
    t.rotation.set(Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3);
    const l = add(g, BALL, std({color: i % 3 ? '#5f9e2f' : '#e8b423', roughness: 0.5}), [Math.cos(a + 0.3) * 0.42, 0.06, Math.sin(a + 0.3) * 0.42], [0.085, 0.045, 0.018]); l.rotation.set(0.4, -a, 0.7);
  }
  return g;
};

export type LionOpt = {mane?: string[]; core?: string; tuft?: [string, string]; brow?: string; gold?: string; cream?: string; skin?: string; female?: boolean};
/** Lion (default = the approved sample). `female` = no mane, a real neck; `mane` = 5 hair colours. */
export const makeLion = (o: LionOpt = {}) => {
  const root = new T.Group(), gold = C(o.gold ?? '#cf7f1c'), cream = C(o.cream ?? '#f2d49c'), r = rng(5), core = o.core ?? '#7a3208', skinC = o.skin ?? '#c08442', tuft = o.tuft ?? ['#5e2408', '#74300a'];
  const f = blend(0.17, ell([0, 0.98, -0.2], [0.52, 0.8, 0.56]), ell([0, 1.3, 0.08], [0.44, 0.44, 0.4]), ell([-0.46, 0.44, -0.18], [0.32, 0.42, 0.5]), ell([0.46, 0.44, -0.18], [0.32, 0.42, 0.5]),
    cap([-0.24, 1.0, 0.22], [-0.26, 0.16, 0.42], 0.19, 0.16), cap([0.24, 1.0, 0.22], [0.26, 0.16, 0.42], 0.19, 0.16), ...(o.female ? [cap([0, 1.35, 0.02], [0, 1.85, 0.12], 0.36, 0.31)] : []));
  const paws = blend(0.07, ...[-0.26, 0.26].flatMap((x) => [ell([x, 0.12, 0.5], [0.19, 0.13, 0.22]), ell([x - 0.1, 0.1, 0.68], [0.075, 0.085, 0.09]), ell([x, 0.1, 0.71], [0.075, 0.085, 0.09]), ell([x + 0.1, 0.1, 0.68], [0.075, 0.085, 0.09])]),
    ...[-0.64, 0.64].flatMap((x) => [ell([x, 0.1, 0.26], [0.17, 0.12, 0.26]), ell([x - 0.08, 0.09, 0.5], [0.07, 0.08, 0.08]), ell([x + 0.08, 0.09, 0.5], [0.07, 0.08, 0.08])]));
  const all = blend(0.1, f, paws);
  const G = mesh(all, [-1.05, -0.08, -1], [1.05, 2.25, 1], 0.035, (x, y, z) => gold.clone().lerp(cream, clamp(ss(z, 0.12, 0.4) * ss(y, 0.55, 0.9) * (1 - Math.abs(x) * 2.6)) * 0.9 + (y < 0.22 ? 0.35 : 0)));
  const body = grp(root); add(body, G, std({vertexColors: true}));
  body.add(fur(G, 70000, (_, y) => (y < 0.1 ? 0 : 0.055), [0, -0.8, 0.1], 7, 0.0052));
  // tail
  const tail = grp(body, [0.3, 0.3, -0.6]);
  add(tail, new T.TubeGeometry(new T.CatmullRomCurve3([[0, 0, 0], [0.5, 0.02, 0], [0.85, 0.25, 0.1], [0.95, 0.7, 0.15]].map((p) => new T.Vector3(...(p as V)))), 30, 0.055, 10), std({color: skinC}));
  const L = lock(0.5), hair = std({roughness: 0.62});
  tail.add(hairClumps(Array.from({length: 16}, (_, i) => ({p: [0.95, 0.62, 0.15] as V, d: [Math.cos(i * 2.4) * 0.35, 1, Math.sin(i * 2.4) * 0.35] as V, s: [0.055, 0.36, 0.07] as V, c: C(tuft[i % 2 ? 0 : 1])})), 14, [0.95, 0.7, 0]));
  // head
  const head = grp(root, [0, 1.98, 0.22]);
  const hs = blend(0.13, ell([0, 0.02, 0], [0.5, 0.47, 0.44]), ell([-0.27, -0.14, 0.2], [0.23, 0.21, 0.22]), ell([0.27, -0.14, 0.2], [0.23, 0.21, 0.22]), ell([0, 0.0, 0.38], [0.13, 0.16, 0.17]), ell([-0.125, -0.13, 0.46], [0.16, 0.125, 0.14]), ell([0.125, -0.13, 0.46], [0.16, 0.125, 0.14]));
  const HG = mesh(hs, [-0.65, -0.55, -0.6], [0.65, 0.65, 0.75], 0.022, (x, y, z) => gold.clone().lerp(cream, clamp(ss(z, 0.4, 0.5) * (1 - ss(y, -0.06, 0.02)) + ss(-y, 0.2, 0.34) * 0.8 + Math.exp(-((Math.abs(x) - 0.19) ** 2 + (y - 0.12) ** 2) * 50) * (z > 0 ? 0.5 : 0))));
  add(head, HG, std({vertexColors: true}));
  head.add(fur(HG, 50000, (x, y, z) => (Math.hypot(Math.abs(x) - 0.19, y - 0.13) < 0.17 && z > 0.2 ? 0 : z > 0.42 ? (y < -0.17 ? 0.006 : 0.02) : 0.042), [0, -0.15, -0.35], 11, 0.0042));
  const nose = add(head, BALL, new T.MeshPhysicalMaterial({color: '#7b3a34', roughness: 0.3, clearcoat: 0.7}), [0, 0.03, 0.57], [0.1, 0.066, 0.065]);
  const dot = new T.MeshBasicMaterial({color: '#6e4420'});
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) add(head, BALL, dot, [s * (0.12 + (i % 2) * 0.07), -0.1 - Math.floor(i / 2) * 0.055, 0.606 - (i % 2) * 0.03], 0.0125, false);
  const mouth = grp(head, [0, -0.225, 0.4]);
  const inner = add(mouth, BALL, std({color: '#5a1218', roughness: 0.5}), [0, 0, 0], 1, false);
  const tongue = add(mouth, BALL, std({color: '#e8707a', roughness: 0.35}), [0, 0, 0], 1, false);
  const jaw = add(head, BALL, std({color: '#e8d2aa'}), [0, -0.3, 0.38], [0.17, 0.09, 0.14]);
  const teeth = [-1, 1].map((s) => { const t = add(mouth, new T.ConeGeometry(0.026, 0.085, 10), std({color: '#fffaf0', roughness: 0.25}), [s * 0.095, -0.03, 0.135]); t.rotation.x = Math.PI; return t; });
  const lid = std({color: '#bd8242'});
  const eyes = [-1, 1].map((s) => eye(head, [s * 0.19, 0.13, 0.315], 0.158, '#c98a12', lid));
  const browM = std({color: o.brow ?? '#6e2f10'});
  const brows = [-1, 1].map((s) => { const b = add(head, new T.CapsuleGeometry(0.036, 0.17, 8, 14), browM, [s * 0.2, 0.36, 0.42]); b.rotation.z = Math.PI / 2; return b; });
  const ears = [-1, 1].map((s) => { const e = grp(head, [s * 0.46, 0.42, 0.02]); add(e, BALL, std({color: skinC}), [0, 0.08, 0], [0.17, 0.18, 0.08]); add(e, BALL, std({color: '#f0a68c'}), [0, 0.08, 0.05], [0.11, 0.12, 0.05]); return e; });
  // mane: rings of locks around the face, long and dark at the back
  const mane: Parameters<typeof instances>[2] = [], pal = o.mane ?? ['#7a3208', '#6a2806', '#8c3d0a', '#5a2005', '#9c4a0e'];
  [[0.42, 0.14, 60, 0.34, 0.75], [0.47, 0.0, 68, 0.46, 0.4], [0.48, -0.16, 72, 0.56, 0.12], [0.42, -0.3, 44, 0.6, -0.35], [0.28, -0.4, 30, 0.6, -0.9]].forEach(([rad, z, n, len, fw], ring) => {
    for (let i = 0; i < n; i++) {
      const a = ((i + r() * 0.7) / n) * 6.283, ca = Math.cos(a), sa = Math.sin(a), dn = sa < 0 ? 1 + -sa * 0.45 : 1;
      mane.push({p: [ca * rad, sa * rad * 0.95, z], d: [ca + (r() - 0.5) * 0.18, sa * 0.95 - 0.14 + (r() - 0.5) * 0.18, fw * 0.45 + (r() - 0.5) * 0.25], s: [0.088 + r() * 0.03, len * dn * (0.8 + r() * 0.25), 0.13], c: C(pal[(ring + Math.floor(r() * 3)) % 5]), roll: r() * 6.28});
    }
  });
  if (o.female) return {root, body, head, eyes, brows, ears, jaw, inner, tongue, teeth, nose, tail, maneM: new T.Group() as T.Object3D};
  const maneM = hairClumps(mane, 16, [0, 0, -0.1]); head.add(maneM);
  const chest = hairClumps(Array.from({length: 60}, () => { const a = (r() - 0.5) * 2.6; return {p: [Math.sin(a) * 0.4, 1.62 - r() * 0.32, 0.1 + Math.cos(a) * 0.3] as V, d: [Math.sin(a) * 0.45, -1, Math.cos(a) * 0.55] as V, s: [0.09, 0.42 + r() * 0.2, 0.1] as V, c: C(pal[Math.floor(r() * 5)]), roll: r() * 6}; }), 16, [0, 1.5, -0.2]);
  body.add(chest);
  add(body, BALL, std({color: core, roughness: 1}), [0, 1.52, 0.1], [0.42, 0.36, 0.33]); add(head, BALL, std({color: core, roughness: 1}), [0, -0.12, -0.2], [0.56, 0.6, 0.36]);
  maneM.receiveShadow = chest.receiveShadow = false;
  return {root, body, head, eyes, brows, ears, jaw, inner, tongue, teeth, nose, tail, maneM: maneM as T.Object3D};
};

export const makeElephant = () => {
  const root = new T.Group(), bump = noiseTex(1024, 1.6), a = C('#667593'), b = C('#465470'), pink = C('#bd727b');
  bump.repeat.set(2, 2);
  const skin = std({vertexColors: true, roughness: 0.82, bumpMap: bump, bumpScale: 0.8});
  const plain = std({color: '#647391', roughness: 0.82, bumpMap: bump, bumpScale: 0.6});
  const f = blend(0.5, ell([0, 2.7, -1.5], [1.35, 1.3, 1.75]), ell([0, 3.0, -0.3], [1.0, 1.0, 0.9]), ...[[-0.72, -0.2], [0.72, -0.2], [-0.78, -2.5], [0.78, -2.5]].map(([x, z]) => cap([x, 2.1, z], [x, 0.3, z + 0.05], 0.5, 0.43)));
  add(root, mesh(f, [-1.7, 0, -3.6], [1.7, 4.4, 1], 0.075, (_, y) => a.clone().lerp(b, ss(2.4 - y, 0, 2.2))), skin);
  const nail = std({color: '#e6dccb', roughness: 0.4});
  for (const x of [-0.72, 0.72]) for (let i = -1.5; i < 2; i++) add(root, BALL, nail, [x + Math.sin(i * 0.42) * 0.43, 0.14, -0.15 + Math.cos(i * 0.42) * 0.42], [0.1, 0.13, 0.05]);
  const head = grp(root, [0, 3.7, 0.55]);
  const hs = blend(0.35, ell([0, 0.15, 0], [0.88, 0.85, 0.8]), ell([-0.22, 0.68, -0.05], [0.44, 0.44, 0.5]), ell([0.22, 0.68, -0.05], [0.44, 0.44, 0.5]), ell([-0.42, -0.35, 0.28], [0.4, 0.38, 0.4]), ell([0.42, -0.35, 0.28], [0.4, 0.38, 0.4]), ell([0, -0.1, 0.62], [0.42, 0.5, 0.36]));
  add(head, mesh(hs, [-1.2, -1, -1.1], [1.2, 1.3, 1.25], 0.05, (_, y, z) => a.clone().lerp(pink, ss(z, 0.6, 1.0) * 0.35).lerp(b, ss(-y, 0.3, 0.9) * 0.6)), skin);
  const ears = [-1, 1].map((s) => {
    const e = grp(head, [s * 0.74, 0.35, -0.15]);
    const es = blend(0.3, ell([s * 0.75, 0.12, 0], [0.82, 0.78, 0.11]), ell([s * 0.6, -0.55, 0], [0.5, 0.72, 0.1]));
    const G = mesh((x, y, z) => es(x, y, z - Math.sin(x * 2.2) * 0.1 * s - Math.sin(y * 4) * 0.035), [s > 0 ? -0.3 : -1.8, -1.5, -0.45], [s > 0 ? 1.8 : 0.3, 1.1, 0.45], 0.038, (x, y, z) => a.clone().lerp(pink, z > 0 ? ss(1 - Math.hypot((x - s * 0.72) / 0.85, (y + 0.1) / 1.05), 0, 0.5) * 0.75 : 0));
    add(e, G, skin); return e;
  });
  const trunk = add(head, new T.BufferGeometry(), plain);
  const tusks = [-1, 1].map((s) => add(head, (() => { const c = new T.CatmullRomCurve3([[0, 0, 0], [s * 0.1, -0.35, 0.3], [s * 0.1, -0.5, 0.75], [s * 0.02, -0.38, 1.1]].map((p) => new T.Vector3(...(p as V)))); return taper(c, (k) => 0.115 * Math.sqrt(1 - k * 0.97), 30); })(), new T.MeshPhysicalMaterial({color: '#fff2d6', roughness: 0.3, clearcoat: 0.5}), [s * 0.42, -0.42, 0.6]));
  const mouth = grp(head, [0, -0.72, 0.5]);
  const inner = add(mouth, BALL, std({color: '#6a1f2a'}), [0, 0, 0], [0.36, 0.2, 0.25], false), lip = add(mouth, BALL, plain, [0, -0.12, 0], [0.4, 0.14, 0.33]);
  const lid = std({color: '#586782', roughness: 0.8});
  const eyes = [-1, 1].map((s) => { const e = eye(head, [s * 0.43, 0.22, 0.6], 0.25, '#8a5a24', lid); return e; });
  const brows = [-1, 1].map((s) => { const q = add(head, new T.CapsuleGeometry(0.05, 0.27, 8, 14), std({color: '#4a4d5e'}), [s * 0.45, 0.6, 0.74]); q.rotation.z = Math.PI / 2; return q; });
  return {root, head, ears, trunk, tusks, eyes, brows, inner, lip, mouth};
};
/** tube along a curve with changing radius (rings = trunk wrinkles) */
export const taper = (c: T.Curve<T.Vector3>, rad: (k: number) => number, seg: number) => {
  const n = 20, F = c.computeFrenetFrames(seg, false), p: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= seg; i++) { const q = c.getPointAt(i / seg), r = rad(i / seg); for (let j = 0; j <= n; j++) { const a = (j / n) * 6.283, v = F.normals[i].clone().multiplyScalar(Math.cos(a) * r).addScaledVector(F.binormals[i], Math.sin(a) * r).add(q); p.push(v.x, v.y, v.z); uv.push(j / n, i / seg * 2); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
};

const LION: V = [-1.75, 0.62, 2.2], ELE: V = [1.45, 0, -0.7], ES = 1.12;

/** colours + light of the savanna; the default is the locked v4 look, `DEEP` in JungleRaja3D.tsx is the darker one (owner, 2026-12-28) */
export type Look = {tone: T.ToneMapping; exp: number; fog: string; env: number; hemi: [string, string, number]; key: [string, number]; rim: [string, number]; glow: string; ground: string; hills: [string, string]; grass: string[]; leaf: [string, string]; bark: string; sky: string};
export const LOOK: Look = {tone: T.AgXToneMapping, exp: 1.22, fog: '#e0a95c', env: 0.28, hemi: ['#c9d8e6', '#8f7a52', 1.0], key: ['#ffe6c4', 2.5], rim: ['#ffc98c', 1.9], glow: '1.,.85,.62)*pow(s,8.)*.16', ground: '#75761f', hills: ['#7c8a3a', '#4f7f86'], grass: ['#a8921f', '#7f8a1e', '#5f8420', '#bd9a26', '#4c7a1f'], leaf: ['#24501c', '#6b9427'], bark: '#6d4a30', sky: '0.02,.62'};
/** Savanna + light + lens (LOCKED look). `clear` = circles [x, z, r] without grass. */
export const makeWorld = (canvas: HTMLCanvasElement, w: number, h: number, clear: V[] = [[LION[0], LION[2], 1.5]], rock = true, horizon = '.98,.66,.30', zenith = '.03,.25,.62', bare?: (x: number, z: number) => boolean, K: Look = LOOK) => {
  const gl = new T.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true}); gl.setSize(w, h, false);
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.toneMapping = K.tone; gl.toneMappingExposure = K.exp;
  const S = new T.Scene(), r = rng(99); S.fog = new T.Fog(K.fog, 26, 150);
  const pm = new T.PMREMGenerator(gl); S.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; S.environmentIntensity = K.env;
  // sky
  S.add(new T.Mesh(new T.SphereGeometry(120, 32, 24), new T.ShaderMaterial({side: T.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;void main(){vec3 d=normalize(p);float y=clamp(d.y*1.7,0.,1.);vec3 c=mix(vec3('+horizon+'),vec3('+zenith+'),smoothstep('+K.sky+',y));float s=max(dot(d,normalize(vec3(-.42,.2,-1.))),0.);c+=vec3('+K.glow+';gl_FragColor=vec4(c,1.);}'})));
  S.add(new T.HemisphereLight(...K.hemi));
  const key = new T.DirectionalLight(...K.key); key.position.set(-6, 9, 9); key.target.position.set(0, 2, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 9;
  Object.assign(key.shadow.camera, {left: -9, right: 9, top: 9, bottom: -5, near: 1, far: 34}); S.add(key, key.target);
  const rim = new T.DirectionalLight(...K.rim); rim.position.set(-7, 6, -12); S.add(rim);
  // ground, hills
  const gg = new T.PlaneGeometry(160, 160, 120, 120); gg.rotateX(-Math.PI / 2); const gp = gg.getAttribute('position') as T.BufferAttribute;
  for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), z = gp.getZ(i); gp.setY(i, Math.hypot(x, z) > 9 ? Math.sin(x * 0.21) * Math.cos(z * 0.17) * 0.5 : 0); } gg.computeVertexNormals();
  add(S, gg, std({color: K.ground, roughness: 1})).castShadow = false;
  [[-30, -58, 22, 7, K.hills[0]], [22, -64, 30, 10, K.hills[1]], [52, -52, 18, 6, K.hills[0]], [-62, -50, 22, 11, K.hills[1]]].forEach(([x, z, s, q, c]) => add(S, BALL, std({color: c as string}), [x as number, 0, z as number], [s as number, q as number, 6], false));
  // grass
  const bl = new T.ConeGeometry(0.03, 1, 3, 3); bl.translate(0, 0.5, 0); const bp = bl.getAttribute('position') as T.BufferAttribute; for (let i = 0; i < bp.count; i++) bp.setZ(i, bp.getZ(i) + bp.getY(i) ** 2 * 0.3);
  const blades: Parameters<typeof instances>[2] = [];
  for (let i = 0; i < 26000; i++) { const x = (r() - 0.5) * 44, z = 7 - Math.pow(r(), 1.5) * 42; if (clear.some((q) => Math.hypot(x - q[0], z - q[1]) < q[2]) || bare?.(x, z)) continue; const near = Math.abs(x) < 3.5 && z > -3; blades.push({p: [x, 0, z], d: [(r() - 0.5) * 0.5, 1, (r() - 0.5) * 0.5], s: [1.1, (near ? 0.2 : 0.35) + r() * 0.35, 1.1], c: C(K.grass[Math.floor(r() * 5)]), roll: r() * 6.28}); }
  const gr = instances(bl, std({side: T.DoubleSide, roughness: 0.9}), blades); gr.castShadow = false; S.add(gr);
  // acacias
  const leaf = [0, 1, 2].map((k) => { const q = rng(30 + k * 7), parts = Array.from({length: 11}, () => ell([(q() - 0.5) * 4.6, (q() - 0.3) * 0.5, (q() - 0.5) * 3], [0.7 + q() * 0.7, 0.26 + q() * 0.22, 0.7 + q() * 0.5])); const s = blend(0.3, ...parts); return mesh((x, y, z) => s(x, y, z) + (Math.sin(x * 9) * Math.sin(y * 11) * Math.sin(z * 9)) * 0.055, [-4, -1, -3], [4, 1.4, 3], 0.13, (_, y) => C(K.leaf[0]).lerp(C(K.leaf[1]), ss(y, -0.2, 0.7))); });
  const lm = std({vertexColors: true, roughness: 0.9}), bark = std({color: K.bark, roughness: 1});
  [[-7.5, -9, 1.15, 0], [8.8, -12, 1.4, 1], [-15, -22, 1.5, 2], [2, -28, 1.4, 0], [18, -26, 1.6, 1], [-4.5, -34, 1.4, 1]].forEach(([x, z, s, k]) => {
    const t = grp(S, [x, 0, z]); t.scale.setScalar(s); add(t, leaf[k], lm, [0, 4.1, 0]);
    [[0, 0, 0, 0.1, 1.9, 0, 0.26, 0.18], [0.1, 1.9, 0, -1.5, 3.9, 0.2, 0.15, 0.07], [0.1, 1.9, 0, 1.4, 3.9, -0.3, 0.15, 0.07], [0.1, 1.9, 0, 0.2, 4, 0.5, 0.12, 0.06]].forEach(([a, b, c, d, e, f, r1, r2]) => { const A = new T.Vector3(a, b, c), B = new T.Vector3(d, e, f), m = add(t, new T.CylinderGeometry(r2, r1, A.distanceTo(B), 9), bark, A.clone().lerp(B, 0.5).toArray() as V); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); });
  });
  // rock throne
  if (rock) {
  const rs = blend(0.18, ell([0, 0.1, 0], [1.5, 0.52, 1.2]), ell([-0.7, 0.05, 0.6], [0.7, 0.4, 0.6]), ell([0.9, 0.0, 0.3], [0.8, 0.42, 0.7]));
  add(S, mesh((x, y, z) => Math.max(rs(x, y, z) + Math.sin(x * 5 + z * 3) * 0.02 + Math.sin(z * 7 + y * 6) * 0.018, y - 0.6), [-2, -0.5, -1.6], [2, 0.8, 1.6], 0.06, (x, y, z) => C('#5c4330').lerp(C('#9a7450'), clamp(y * 1.2 + Math.sin(x * 9 + z * 7) * 0.12))), std({vertexColors: true, roughness: 0.95, bumpMap: noiseTex(512, 3, 8), bumpScale: 3}), [LION[0], 0.03, LION[2]]);
  }
  const cam = new T.PerspectiveCamera(32, w / h, 0.1, 300);

  const dust = instances(new T.SphereGeometry(1, 6, 5), new T.MeshBasicMaterial({color: '#fff0c0', transparent: true, opacity: 0.55}), Array.from({length: 70}, () => ({p: [(r() - 0.5) * 9, r() * 5, r() * 6 - 1] as V, d: [0, 1, 0] as V, s: [0.013, 0.013, 0.013] as V, c: C('#fff')}))); dust.castShadow = false; S.add(dust);
  const rt = new T.WebGLRenderTarget(w, h, {type: T.HalfFloatType, samples: 8}), comp = new EffectComposer(gl, rt);
  const dof = new BokehPass(S, cam, {focus: 8, aperture: 0.0009, maxblur: 0.0065});
  comp.addPass(new RenderPass(S, cam)); comp.addPass(dof); comp.addPass(new OutputPass());
  return {gl, S, cam, dust, comp, dof};
};

const build = (canvas: HTMLCanvasElement, w: number, h: number) => {
  const W = makeWorld(canvas, w, h), S = W.S;
  const lion = makeLion(), ele = makeElephant(), cr = crown();
  lion.root.position.set(...LION); ele.root.position.set(...ELE); ele.root.scale.setScalar(ES); S.add(lion.root, ele.root, cr);
  return {...W, lion, ele, cr};
};

// ---- timing (seconds) ----
export const CUT1 = 3.5, CUT2 = 7.7, TOTAL = 12;
const TALK_L: [number, number][] = [[0.35, 2.7]], TALK_E: [number, number][] = [[4.1, 5.3], [8.5, 9.6]];
const talk = (t: number, r: [number, number][]) => (r.some(([a, b]) => t > a && t < b) ? Math.abs(Math.sin(t * 13)) * 0.6 + Math.abs(Math.sin(t * 7.3 + 1)) * 0.4 : 0);
export const blink = (t: number, at: number[]) => at.reduce((v, a) => Math.min(v, clamp(Math.abs(t - a) / 0.09)), 1);

const pose = (s: ReturnType<typeof build>, t: number) => {
  const {lion: l, ele: e, cr, cam} = s;
  // ---- lion ----
  const shock = ss(t, 6.05, 6.35), proud = 1 - ss(t, 3.7, 4.2), look = ss(t, 4.0, 4.5) * (1 - ss(t, 9.75, 9.95)), m = Math.max(talk(t, TALK_L), shock * (0.8 + Math.sin(t * 9) * 0.05));
  const hop = Math.sin(clamp((t - 6.05) / 0.35) * Math.PI) * 0.28;
  l.root.position.y = LION[1] + hop; l.root.rotation.y = 0.12;
  const br = Math.sin(t * 2.6) * 0.012; l.body.scale.set(1 - br, 1 + br + proud * 0.03 - shock * 0.03, 1 - br);
  l.head.position.y = 1.98 + br * 1.5 + proud * 0.05;
  l.head.rotation.set(-0.12 * proud - look * 0.34 + Math.sin(t * 6) * 0.03 * (m > 0 ? 1 : 0), look * 0.7 + Math.sin(t * 1.9) * 0.1 * proud, Math.sin(t * 2.2) * 0.06 * proud + look * 0.1);
  const lo = blink(t, [2.95, 5.2, 9.3]) * (0.62 * proud + (1 - proud) * mix(0.9, 1.2, shock));
  l.eyes.forEach((q, i) => { const sd = i ? 1 : -1; setEye(q, lo, mix(0, 0.28, look), mix(0, 0.32, look), sd * 0.12 * proud); q.ball.parent!.scale.setScalar(0.158 * (1 + shock * 0.13)); });
  l.brows.forEach((b, i) => { const sd = i ? 1 : -1; b.position.y = 0.35 + shock * 0.1 + look * 0.03 + Math.sin(t * 5) * 0.012 * proud; b.rotation.z = Math.PI / 2 + sd * (0.22 * proud - 0.3 * shock); });
  l.ears.forEach((q, i) => { const sd = i ? 1 : -1; q.rotation.z = -sd * (0.35 + shock * 0.7); });
  const op = 0.02 + m * 0.13; l.inner.scale.set(0.13 + m * 0.03, op + 0.02, 0.16); l.inner.position.set(0, -op * 0.55, 0); l.tongue.scale.set(0.09, op * 0.4 + 0.004, 0.1); l.tongue.position.set(0, -op * 1.05, 0.06);
  l.jaw.position.y = -0.285 - op * 1.15; l.teeth.forEach((q) => (q.visible = m > 0.15));
  l.tail.rotation.z = Math.sin(t * 3) * 0.12; l.maneM.scale.setScalar(1 + shock * 0.08 + Math.sin(t * 3.1) * 0.006); l.maneM.rotation.z = Math.sin(t * 2.1) * 0.02;
  // ---- elephant ----
  const down = ss(t, 3.1, 3.9), smug = ss(t, 7.0, 7.6), em = talk(t, TALK_E);
  e.root.rotation.y = -0.3; e.root.position.y = Math.sin(t * 1.7) * 0.015;
  e.head.rotation.set(0.3 * down - 0.22 * smug + em * 0.03, -0.2 * down + 0.05 * smug, 0.07 * down + Math.sin(t * 2.4) * 0.05 * smug);
  e.ears.forEach((q, i) => { const sd = i ? 1 : -1; q.rotation.y = -sd * (0.35 + Math.sin(t * 2.5 + i * 0.3) * 0.13); });
  const eo = blink(t, [1.6, 4.0, 6.9, 10.4]) * mix(0.78, 0.62, smug);
  e.eyes.forEach((q, i) => { const sd = i ? 1 : -1; setEye(q, eo, mix(-0.34, -0.2, smug), mix(-0.36, -0.1, smug), -sd * 0.06); });
  e.brows.forEach((b, i) => { const sd = i ? 1 : -1, up = i ? 1 : 0; b.position.y = 0.6 + up * (0.12 * down) + em * 0.02; b.rotation.z = Math.PI / 2 - sd * mix(0.12 + up * 0.12 * down, up ? 0.2 : -0.22, smug); });
  e.inner.scale.y = 0.1 + em * 0.15; e.lip.position.y = -0.1 - em * 0.14;
  // ---- crown + trunk ----
  S_UPDATE(s);
  const onLion = l.head.localToWorld(new T.Vector3(0.03, 0.55, 0.05)), onEle = e.head.localToWorld(new T.Vector3(0.05, 1.12, 0.12));
  const grab = 5.7, rest = 7.25, up = ss(t, grab, rest);
  const p = onLion.clone().lerp(onEle, up); p.z += Math.sin(up * Math.PI) * 1.15; p.y += Math.sin(up * Math.PI) * 0.55;
  const hq = new T.Quaternion(), eq = new T.Quaternion(); l.head.getWorldQuaternion(hq); e.head.getWorldQuaternion(eq);
  cr.position.copy(p); cr.quaternion.copy(hq.slerp(eq, up)); cr.rotateZ(-0.14 + Math.sin(up * Math.PI) * 0.35); cr.scale.setScalar(mix(1, 1.45, up));
  const reach = ss(t, 4.7, 5.6), back = ss(t, 7.35, 8.0);
  const hang = new T.Vector3(-0.35 + Math.sin(t * 1.8) * 0.12, -2.35, 1.35), tipCrown = e.head.worldToLocal(p.clone().add(new T.Vector3(0.12, 0.2, 0.1)));
  const curl = new T.Vector3(-0.75 + Math.sin(t * 2.6) * 0.08, -1.25, 2.0);
  const tip = hang.clone().lerp(tipCrown, reach).lerp(curl, back);
  const base = new T.Vector3(0, -0.08, 0.72), lift = up * (1 - back);
  const c1 = new T.Vector3(0, mix(-0.85, -0.1, lift), mix(1.35, 2.3, lift)), c2 = tip.clone().add(new T.Vector3(mix(0.1, 0.1, reach), mix(0.8, 0.75, reach) * mix(1, 0.6, back), mix(-0.05, 0.55, Math.max(reach, back))));
  const cv = new T.CubicBezierCurve3(base, c1, c2, tip);
  e.trunk.geometry.dispose(); e.trunk.geometry = taper(cv, (k) => mix(0.4, 0.13, Math.pow(k, 0.75)) * (1 + Math.pow(Math.abs(Math.sin(k * 46)), 3) * -0.07) * (k > 0.97 ? 1.12 : 1), 90);
  s.dust.position.set(Math.sin(t * 0.5) * 0.3, (t * 0.06) % 1, 0);
  // ---- camera ----
  const shot = (a: V, a2: V, b: V, b2: V, fov: number, k: number) => { cam.fov = fov; cam.position.set(mix(a[0], a2[0], k), mix(a[1], a2[1], k), mix(a[2], a2[2], k)); cam.lookAt(mix(b[0], b2[0], k), mix(b[1], b2[1], k), mix(b[2], b2[2], k)); };
  if (t < CUT1) shot([-1.7, 2.4, 8.6], [-1.6, 2.4, 7.9], [-1.0, 2.2, 2.2], [-1.05, 2.22, 2.2], 24, ss(t, -1, CUT1 + 1));
  else if (t < CUT2) shot([-2.6, 2.6, 12.2], [-1.9, 2.8, 11.4], [0, 2.75, 1], [0.1, 2.85, 1], 32, ss(t, CUT1 - 0.5, CUT2 + 0.5));
  else shot([-2.0, 2.3, 9.6], [-1.5, 2.5, 8.9], [0, 3.2, 1], [-0.1, 3.2, 1], 34, ss(t, CUT2 - 0.5, TOTAL + 0.5));
  const q = t > 6.05 && t < 6.5 ? (6.5 - t) * 0.12 : 0; cam.position.x += Math.sin(t * 70) * q; cam.position.y += Math.cos(t * 63) * q;
  cam.updateProjectionMatrix();
  (s.dof.uniforms as any).focus.value = cam.position.distanceTo(new T.Vector3(LION[0], 2.4, t < CUT1 ? LION[2] + 0.4 : 1.9));
};
const S_UPDATE = (s: ReturnType<typeof build>) => s.S.updateMatrixWorld(true);

const Say: React.FC<{t: number; a: number; b: number; x: number; y: number; tx: number; text: string}> = ({t, a, b, x, y, tx, text}) => {
  if (t < a || t > b) return null;
  const k = Math.min(ss(t, a, a + 0.16) * 1.08 - ss(t, a + 0.16, a + 0.28) * 0.08, 1 - ss(t, b - 0.12, b));
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${k})`, transformOrigin: `${tx}px 100%`, background: '#fffdf6', borderRadius: 44, padding: '20px 46px', fontFamily: BALOO, fontWeight: 800, fontSize: 64, lineHeight: 1.15, color: '#2b1a10', whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(60,25,0,.35)'}}>
      {text}
      <svg width="60" height="50" style={{position: 'absolute', left: `calc(50% + ${tx}px)`, bottom: -40}}><path d="M4 0 L50 0 L20 48 Z" fill="#fffdf6" /></svg>
    </div>
  );
};

export const Africa3D: React.FC = () => {
  const f = useCurrentFrame(), {fps, width, height} = useVideoConfig(), t = f / fps;
  const ref = useRef<HTMLCanvasElement>(null), w = useRef<ReturnType<typeof build> | null>(null);
  useLayoutEffect(() => { if (!w.current) w.current = build(ref.current!, width, height); pose(w.current, t); w.current.comp.render(); }, [t, width, height]);
  const title = ss(t, 9.75, 10.0);
  const sfx: [number, string, number][] = useMemo(() => [[0.3, 'pop', 0.5], [4.1, 'pop', 0.5], [5.7, 'whoosh', 0.5], [6.05, 'boing', 0.6], [7.25, 'ding', 0.45], [8.5, 'pop', 0.5], [9.75, 'impact', 0.55]], []);
  return (
    <AbsoluteFill style={{background: '#ffd9a0'}}>
      <canvas ref={ref} style={{width, height, filter: 'contrast(1.2) saturate(1.42) brightness(0.97)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 20% 12%, rgba(255,226,180,.1), transparent 48%), radial-gradient(ellipse at center, transparent 62%, rgba(40,25,10,.22))'}} />
      <Say t={t} a={0.3} b={3.3} x={1390} y={170} tx={-225} text="Main Hoon Jungle Ka Raja!" />
      <Say t={t} a={4.1} b={5.6} x={640} y={150} tx={120} text="Achha? Pakka?" />
      <Say t={t} a={8.45} b={9.7} x={640} y={160} tx={70} text="Ab Bolo!" />
      {title > 0 && <div style={{position: 'absolute', left: 0, right: 0, bottom: 70, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 150, lineHeight: 1.2, color: '#ffd23a', WebkitTextStroke: '22px #26130a', paintOrder: 'stroke fill', transform: `scale(${interpolate(title, [0, 0.7, 1], [1.7, 0.96, 1])})`, opacity: title}}>Asli Raja Kaun?</div>}
      <Audio src={staticFile('africa_sample/music.wav')} volume={0.55} />
      {sfx.map(([at, n, v], i) => <Sequence key={i} from={Math.round(at * fps)}><Audio src={staticFile(`sfx/${n}.wav`)} volume={v} /></Sequence>)}
    </AbsoluteFill>
  );
};
