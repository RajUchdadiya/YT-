// Hindi Short "Sherni ne is sher ko thukra diya" (2026-12-28): the first Short in the locked 3D look.
// One shared 3D world draws every scene (sliding scenes overlap), each scene copies the picture to its own canvas.
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Easing, interpolate} from 'remotion';
import * as T from 'three';
import {BALL, C, add, blink, crown, grp, makeLion, makeWorld, setEye, std} from './Africa3D';
import {V, clamp, mix, ss} from './kit';
import {BALOO} from './font';
import {Scene} from '../types';
import {at} from '../parts/DadiUlluScenes';

type Vis = React.FC<{f: number; dur: number; sc: Scene; fps: number}>;
const W = 1080, H = 1920;

// ---------- cast + props ----------
export type Lion = ReturnType<typeof makeLion> & {smile: T.Mesh; pant: T.Mesh; sweat: T.Mesh[]; tear: T.Mesh; shades: T.Group; board: T.Group};
export const water = new T.MeshPhysicalMaterial({color: '#5cc3f2', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.88});
export const dress = (l: ReturnType<typeof makeLion>): Lion => {
  const arc = new T.TorusGeometry(0.105, 0.0125, 10, 30, 2.1); arc.rotateZ(-Math.PI / 2 - 1.05);
  const smile = add(l.head, arc, std({color: '#4a1c12'}), [0, -0.12, 0.585], 1, false);
  const pant = add(l.head, BALL, std({color: '#ea6f7c', roughness: 0.3}), [0, -0.44, 0.55], [0.085, 0.19, 0.03]);
  const sweat = Array.from({length: 10}, () => add(l.head, BALL, water, [0, 0, 0], [0.034, 0.05, 0.034], false));
  const tear = add(l.head, BALL, water, [0, 0, 0], [0.036, 0.055, 0.03], false);
  const shades = grp(l.head, [0, 0.13, 0.47]), dark = new T.MeshPhysicalMaterial({color: '#0b0c12', roughness: 0.08, clearcoat: 1});
  for (const s of [-1, 1]) { add(shades, BALL, dark, [s * 0.195, -0.01, 0], [0.18, 0.135, 0.075]); add(shades, new T.BoxGeometry(0.025, 0.03, 0.4), dark, [s * 0.37, 0.05, -0.18]); }
  add(shades, new T.BoxGeometry(0.62, 0.035, 0.05), dark, [0, 0.085, 0.02]);
  const board = grp(l.root), wood = std({color: '#8a5a2c', roughness: 0.85}), tyre = std({color: '#3a2415'});
  add(board, new T.BoxGeometry(2.0, 0.14, 1.7), wood, [0, -0.07, 0.05]);
  for (const x of [-0.75, 0.75]) for (const z of [-0.6, 0.86]) { const q = add(board, new T.CylinderGeometry(0.17, 0.17, 0.1, 24), tyre, [x, -0.2, z]); q.rotation.x = Math.PI / 2; }
  return {...l, smile, pant, sweat, tear, shades, board};
};
const heartGeo = () => {
  const s = new T.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.75, 0.05, -0.5, 0.6, -0.22, 0.52); s.bezierCurveTo(-0.08, 0.5, 0, 0.36, 0, 0.3); s.bezierCurveTo(0, 0.36, 0.08, 0.5, 0.22, 0.52); s.bezierCurveTo(0.5, 0.6, 0.75, 0.05, 0, -0.5);
  const g = new T.ExtrudeGeometry(s, {depth: 0.12, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.09, bevelSegments: 8, curveSegments: 24}); g.center(); return g;
};
const make = () => {
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const w = makeWorld(canvas, W, H, [[-1.05, 0.6, 0.95], [1.05, 0.4, 0.95]], false, '.30,.66,.84', '.01,.15,.52');
  // golden (pale) mane, near-black mane, lioness
  const A = dress(makeLion({mane: ['#c98a2a', '#b87a20', '#d69a38', '#a96c1a', '#dfa646'], core: '#a96c1a', tuft: ['#a96c1a', '#c98a2a'], brow: '#8a5210'}));
  const B = dress(makeLion({mane: ['#22120b', '#1a0d08', '#2e1a10', '#140a06', '#38200f'], core: '#1a0d08', tuft: ['#140a06', '#22120b'], brow: '#1a0d08', gold: '#c0701a'}));
  const F = dress(makeLion({female: true, gold: '#d8923a', cream: '#f7e0b4', tuft: ['#5e2408', '#74300a'], brow: '#7a4212', skin: '#cf8c3c'}));
  F.brows.forEach((b) => (b.position.z = 0.335));
  const fl = grp(F.head, [-0.4, 0.46, 0.2]), petal = std({color: '#e8265e', roughness: 0.5}); fl.rotation.set(-0.15, -0.35, 0); // flower behind her ear
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283, q = add(fl, BALL, petal, [Math.cos(a) * 0.105, Math.sin(a) * 0.105, 0], [0.085, 0.055, 0.03]); q.rotation.z = a; } add(fl, BALL, std({color: '#ffcf33'}), [0, 0, 0.03], 0.055);
  w.S.add(A.root, B.root, F.root);
  const red = new T.MeshPhysicalMaterial({color: '#e0131f', roughness: 0.25, clearcoat: 0.8}), white = std({color: '#ffffff', roughness: 0.5});
  const X = grp(w.S); for (const s of [-1, 1]) { const a = add(X, new T.CapsuleGeometry(0.15, 1.05, 10, 24), red, [0, 0, 0.08]), b = add(X, new T.CapsuleGeometry(0.21, 1.05, 10, 24), white, [0, 0, -0.06]); a.rotation.z = b.rotation.z = s * Math.PI / 4; }
  const hg = heartGeo(), hearts = Array.from({length: 7}, () => add(w.S, hg, red, [0, 0, 0], 0.4, false));
  const cr = crown(); w.S.add(cr);
  // striped sunshade for the rejected lion
  const um = grp(w.S), dome = new T.SphereGeometry(1.35, 48, 16, 0, Math.PI * 2, 0, Math.PI * 0.42).toNonIndexed(), p = dome.getAttribute('position'), col: number[] = [];
  for (let i = 0; i < p.count; i += 3) { const a = Math.atan2(p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2), p.getX(i) + p.getX(i + 1) + p.getX(i + 2)), q = C(Math.floor(((a + Math.PI) / (Math.PI * 2)) * 12) % 2 ? '#d8202c' : '#fff1d8'); for (let k = 0; k < 3; k++) col.push(q.r, q.g, q.b); }
  dome.setAttribute('color', new T.Float32BufferAttribute(col, 3)); add(um, dome, std({vertexColors: true, side: T.DoubleSide}), [0, 2.75, 0], [1, 0.62, 1]);
  add(um, new T.CylinderGeometry(0.045, 0.045, 3.7, 16), std({color: '#f3e6cc'}), [0, 1.8, 0]);
  return {...w, canvas, A, B, F, X, hearts, cr, um};
};
type World = ReturnType<typeof make>;
let WORLD: World | null = null;
const world = () => (WORLD ??= make());

// ---------- acting ----------
export type CatP = {x?: number; y?: number; z?: number; ry?: number; s?: number; sq?: number; yaw?: number; pitch?: number; roll?: number; eye?: number; lx?: number; ly?: number; m?: number; anger?: number; brow?: number; ear?: number; smile?: number; pant?: number; sweat?: number; tear?: number; puff?: number; swing?: number; shades?: number; toy?: boolean; big?: number};
export const cat = (l: Lion, t: number, o: CatP) => {
  const {x = 0, y = 0, z = 0, ry = 0, s = 1, sq = 0, yaw = 0, pitch = 0, roll = 0, eye = 0.9, lx = 0, ly = 0, m = 0, anger = 0, brow = 0, ear = 0, smile = 0, pant = 0, sweat = 0, tear = -1, puff = 0, swing = 0, shades = 0, toy = false, big = 0} = o;
  const v = toy ? 0 : 1, br = Math.sin(t * (pant ? 13 : 2.6)) * (pant ? 0.022 : 0.012) * v;
  l.root.visible = true; l.root.position.set(x, y + (toy ? 0.37 : 0), z); l.root.rotation.set(0, ry, 0); l.root.scale.set(s * (1 + sq * 0.5), s * (1 - sq), s * (1 + sq * 0.5));
  l.body.scale.set(1 - br, 1 + br, 1 - br); l.head.position.y = 1.98 + br * 1.5; l.head.rotation.set(pitch, yaw, roll);
  const bl = toy ? 1 : blink(t % 3.7, [2.6]);
  l.eyes.forEach((q, i) => { const d = i ? 1 : -1; setEye(q, Math.min(eye, eye * bl), lx, ly, d * anger * 0.4); q.ball.parent!.scale.setScalar(0.158 * (1 + big * 0.14)); });
  l.brows.forEach((b, i) => { const d = i ? 1 : -1; b.position.y = l.maneM.type === 'Group' ? 0.325 + brow * 0.025 : 0.355 + brow * 0.09; b.rotation.z = Math.PI / 2 + d * anger * 0.42; });
  l.ears.forEach((q, i) => { const d = i ? 1 : -1; q.rotation.z = -d * (0.35 + ear); });
  const op = 0.02 + m * 0.14; l.inner.scale.set(0.12 + m * 0.045, op + 0.015, 0.16); l.inner.position.set(0, -op * 0.55, 0); l.tongue.scale.set(0.09, op * 0.4 + 0.004, 0.1); l.tongue.position.set(0, -op * 1.05, 0.06);
  l.inner.visible = l.tongue.visible = m > 0.06; l.jaw.position.y = -0.285 - op * 1.15; l.teeth.forEach((q) => (q.visible = m > 0.15));
  l.smile.visible = m <= 0.06; l.smile.scale.set(1, smile < 0 ? -0.8 : 0.35 + smile * 0.75, 1); l.smile.position.y = smile < 0 ? -0.29 : -0.12;
  l.pant.visible = pant > 0; l.pant.scale.y = 0.16 + pant * 0.05 + Math.sin(t * 26) * 0.02; l.pant.position.y = -0.33 - op - l.pant.scale.y * 0.55; l.pant.rotation.x = 0.12;
  l.sweat.forEach((d, i) => { d.visible = sweat > 0; const k = (t * 1.1 + i * 0.37) % 1, a = (i % 2 ? 1 : -1); d.position.set(a * (0.34 + (i % 3) * 0.07 + k * 0.42), 0.42 + Math.sin(k * 3) * 0.32 - k * 1.1, 0.5); d.scale.set(0.036, 0.055, 0.036).multiplyScalar(sweat * (1 - k * 0.4)); });
  l.tear.visible = tear >= 0; if (tear >= 0) { const k = tear % 1; l.tear.position.set(0.24, 0.0 - k * 0.3, 0.485 - k * 0.02); l.tear.scale.set(0.04, 0.062, 0.03).multiplyScalar(Math.min(1, k * 5)); }
  l.shades.visible = shades > 0; l.shades.position.y = 0.13 + (1 - shades) * 1.1; l.board.visible = toy;
  l.tail.rotation.z = toy ? 0 : Math.sin(t * 3) * 0.12; l.maneM.scale.setScalar(1 + puff * 0.12 + Math.sin(t * 3.1) * 0.006 * v); l.maneM.rotation.z = swing;
};
/** n cartoon hops between frames a and b: height + squash */
export const hops = (f: number, a: number, b: number, n: number, h = 0.45) => { if (f <= a || f >= b) { const q = f >= b ? clamp(1 - (f - b) / 7) : 0; return {y: 0, sq: q * 0.12}; } const k = (((f - a) / (b - a)) * n) % 1; return {y: Math.sin(k * Math.PI) * h, sq: k < 0.12 || k > 0.9 ? 0.1 : -0.05}; };
const heart = (o: T.Mesh, x: number, y: number, z: number, k: number, s = 0.5) => { o.visible = k > 0 && k < 1; o.position.set(x + Math.sin(k * 7) * 0.12, y + k * 1.1, z); o.rotation.y = Math.sin(k * 6) * 0.5; o.scale.setScalar(s * Math.min(1, k * 5) * (k > 0.8 ? (1 - k) * 5 : 1)); };
const wear = (w: World, l: Lion) => { w.S.updateMatrixWorld(true); w.cr.visible = true; w.cr.position.copy(l.head.localToWorld(new T.Vector3(0.03, 0.6, 0.05))); l.head.getWorldQuaternion(w.cr.quaternion); w.cr.rotateZ(-0.12); w.cr.scale.setScalar(1.05 * l.root.scale.x); };
export const cam = (w: {cam: T.PerspectiveCamera; dof: {uniforms: object}}, p: V, look: V, fov = 30, focus = 0.6) => { w.cam.fov = fov; w.cam.position.set(...p); w.cam.lookAt(...look); w.cam.updateProjectionMatrix(); (w.dof.uniforms as any).focus.value = w.cam.position.distanceTo(new T.Vector3(look[0], look[1], focus)); };
export const shk = (f: number, a: number, k = 0.07, d = 12) => (f >= a && f < a + d ? Math.sin((f - a) * 2.4) * k * (1 - (f - a) / d) : 0);

const Stage3D: React.FC<{f: number; draw: (w: World, t: number) => void; children?: React.ReactNode}> = ({f, draw, children}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const w = world(); [w.A.root, w.B.root, w.F.root, w.X, w.cr, w.um, ...w.hearts].forEach((o) => (o.visible = false));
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
const clampO = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
/** label pill, centre at x,y; keep it inside x 170..910 */
export const Pill: React.FC<{f: number; at: number; x: number; y: number; text: string; c?: string; fg?: string; fs?: number}> = ({f, at: a, x, y, text, c = '#fffdf6', fg = '#2b1a10', fs = 62}) => f < a ? null : (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${interpolate(f, [a, a + 7], [0, 1], {...clampO, easing: Easing.out(Easing.back(1.8))})})`, background: c, color: fg, borderRadius: 40, padding: '12px 36px', fontFamily: BALOO, fontWeight: 800, fontSize: fs, lineHeight: 1.25, whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(40,18,0,.4)'}}>{text}</div>
);

// ---------- scenes ----------
// 1 hook: sad golden lion under a giant X, the lioness turned away with her nose up
const Hook: Vis = ({f, sc}) => {
  const why = at(sc, 'वजह', 1, 45), hair = at(sc, 'बाल', 1, 62), z = ss(f, why - 4, why + 14);
  return <Stage3D f={f} draw={(w, t) => {
    const p = ss(f, hair, hair + 6), h = hops(f, 24, 46, 2, 0.22);
    cat(w.A, t, {x: -0.74, z: 0.75, s: 1.1, ry: 0.1, pitch: mix(0.2, 0.02, z), roll: -0.1 + 0.1 * z, yaw: 0.05, eye: mix(0.72, 1.1, p), ly: mix(-0.12, 0.45, p), anger: -0.9, brow: 0.5, smile: -1, ear: 0.6, tear: f < why ? f / 26 : -1, puff: p, big: 0.5, swing: Math.sin(f * 0.6) * 0.06 * p});
    cat(w.F, t, {x: 0.98 + 0.16 * ss(f, 24, 46), y: h.y, sq: h.sq, z: 0, ry: 0.62, yaw: 0.2, pitch: -0.26, roll: 0.08, eye: 0.02, brow: 0.8, smile: 0.1, ear: -0.1});
    w.X.visible = true; w.X.position.set(-0.66, 3.5, 1.5); w.X.scale.setScalar((0.92 + Math.sin(f * 0.25) * 0.03) * (1 - z)); if (z > 0.98) w.X.visible = false;
    cam(w, [mix(0.1, -0.5, z), 2.7, mix(15.6, 11.8, z)], [mix(0.12, -0.8, z), mix(2.6, 2.75, z), 0.5]);
  }}><Pill f={f} at={hair} x={540} y={1400} text="Wajah: Iske Baal!" c="#e0131f" fg="#fff" fs={70} /></Stage3D>;
};
// 2 he shows off (sunglasses, hair flip, roar); she does not even look
const Style: Vis = ({f, sc}) => {
  const st = at(sc, 'स्टाइल', 1, 12), ro = at(sc, 'दहाड़ा', 1, 34), no = at(sc, 'देखा', 1, 60);
  return <Stage3D f={f} draw={(w, t) => {
    const r = ss(f, ro, ro + 4) * (1 - ss(f, no - 8, no - 2)), sad = ss(f, no, no + 8), sw = Math.sin(clamp((f - st) / 22) * Math.PI * 2) * (f > st && f < st + 22 ? 1 : 0), q = shk(f, ro, 0.12, 20);
    cat(w.A, t, {x: -0.7, z: 0.8, s: 1.1, ry: 0.35, yaw: 0.35 - sw * 0.35, roll: sw * 0.22, pitch: -0.12 - r * 0.22 + sad * 0.3, shades: ss(f, st - 6, st + 2), m: r * (0.95 + Math.sin(f * 1.7) * 0.05), smile: sad ? -1 : 1, brow: 0.6 - sad * 0.4, anger: 0.3 - sad * 1.2, puff: r, swing: sw * 0.3, ear: sad * 0.5});
    const y = Math.max(0, ss(f, no, no + 8) * (1 - ss(f, no + 26, no + 34)));
    cat(w.F, t, {x: 1.05, z: 0.1, ry: 0.5, yaw: 0.5, pitch: -0.12 - y * 0.12, eye: 0.42 - y * 0.4, m: y * 0.8, brow: 0.2, lx: 0.4, smile: -0.2});
    cam(w, [0.1 + q, 2.6 + q * 0.6, 15.4 - f * 0.012], [0.14, 2.45, 0.5]);
  }} />;
};
// 3 the dark-maned lion hops in; hearts around the lioness; golden one in shock behind
const Entry: Vis = ({f, sc}) => {
  const inn = at(sc, 'आया', 1, 6), melt = at(sc, 'पिघल', 1, 52);
  return <Stage3D f={f} draw={(w, t) => {
    const a = inn, b = inn + 34, h = hops(f, a, b, 3, 0.4), k = clamp((f - a) / (b - a)), see = ss(f, a + 12, a + 20), lv = ss(f, melt - 3, melt + 6);
    cat(w.B, t, {x: mix(3.6, 0.88, k), y: h.y, sq: h.sq, z: 0.7, s: 1.14, ry: -0.3 * k, yaw: -0.25 * ss(f, b, b + 10), pitch: -0.12, eye: 0.62, anger: 0.5, brow: 0.3, smile: 0.9, puff: 0.3 + 0.7 * ss(f, b, b + 6), swing: Math.sin(f * 0.35) * 0.08, lx: -0.3 * ss(f, b, b + 8)});
    cat(w.F, t, {x: -0.86 + 0.12 * lv, z: 0.7, sq: 0.05 * lv, ry: 0.3, yaw: mix(-0.4, 0.55, see), pitch: -0.08, roll: 0.24 * lv + Math.sin(f * 0.2) * 0.05 * lv, eye: mix(0.7, 1.15, see), lx: 0.35 * see, big: see * 0.7 + lv * 0.6, brow: see, anger: -0.4 * see, smile: 1, m: see * (1 - lv) * 0.35, ear: -0.2});
    cat(w.A, t, {x: -1.35, z: -3.2, s: 1, ry: 0.4, yaw: 0.3, eye: 1.15, big: 1, m: see * 0.9, brow: 1, anger: -0.6, ear: 0.6});
    w.hearts.forEach((o, i) => heart(o, -0.6 + ((i % 3) - 1) * 0.6, 2.75, 1.7, (f - melt - i * 5) / 34, 0.42));
    cam(w, [0.2, 2.65, 15.9 - 0.7 * lv], [0.02, 2.55, 0.4]);
  }} />;
};
// 4 the real experiment: two toy lions on wheels, the lioness picks the dark one 9 times out of 10
const Test: Vis = ({f, sc}) => {
  const ten = at(sc, 'दस', 1, 40), nine = at(sc, 'नौ', 1, 54), n = Math.min(9, Math.max(0, Math.floor(interpolate(f, [ten, nine + 8], [0, 9.99], clampO))));
  return <Stage3D f={f} draw={(w, t) => {
    const roll = 1 - ss(f, 0, 16), go = ss(f, nine - 6, nine + 18), h = hops(f, nine - 6, nine + 18, 2, 0.35);
    cat(w.A, t, {toy: true, x: -1.08 - roll * 2.4, z: -0.5, s: 0.94, eye: 1.1, smile: 0.8, ry: 0.12});
    cat(w.B, t, {toy: true, x: 1.08 + roll * 2.4, z: -0.5, s: 0.94, eye: 1.1, smile: 0.8, ry: -0.12});
    cat(w.F, t, {x: mix(-0.05, 0.62, go), y: h.y, sq: h.sq, z: mix(2.4, 1.7, go), s: 0.74, ry: Math.PI - 0.25 * go, yaw: go ? -0.1 : Math.sin(f * 0.16) * 0.7, pitch: -0.12, ear: -0.1});
    w.hearts.slice(0, 3).forEach((o, i) => heart(o, 1.0 + (i - 1) * 0.5, 2.9, 0.2, (f - nine - 12 - i * 5) / 32, 0.42));
    cam(w, [0, 3.7, 16], [0, 2.35, 0.2]);
  }}>
    <Pill f={f} at={6} x={320} y={790} text="Nakli" fs={52} /><Pill f={f} at={6} x={760} y={790} text="Nakli" fs={52} />
    {f >= ten && <div style={{position: 'absolute', left: 170, width: 740, top: 1440, display: 'flex', justifyContent: 'center', gap: 13, transform: 'translateY(-50%)'}}>
      {Array.from({length: 10}, (_, i) => <div key={i} style={{width: 58, height: 58, borderRadius: 29, border: '7px solid #fffdf6', background: i < n ? '#1a0d08' : f >= nine + 10 && i === 9 ? '#e8a53a' : 'rgba(255,253,246,.35)', boxShadow: '0 6px 14px rgba(40,18,0,.4)'}} />)}
    </div>}
  </Stage3D>;
};
// 5 what the dark mane says: hero shot from below, crown on
const Power: Vis = ({f, sc}) => {
  const he = at(sc, 'सेहत', 1, 24), fi = at(sc, 'लड़ने', 1, 40);
  return <Stage3D f={f} draw={(w, t) => {
    const r = ss(f, fi, fi + 4) * (1 - ss(f, fi + 22, fi + 28)), q = shk(f, fi, 0.1, 18), j = Math.sin(clamp((f - he) / 12) * Math.PI) * 0.35;
    cat(w.B, t, {x: 0, y: j, z: 0.6, s: 1.25, ry: 0.12, yaw: Math.sin(f * 0.07) * 0.12, pitch: -0.1 - r * 0.15, eye: 0.7, anger: 0.7, brow: 0.2, smile: 0.9, m: r, puff: 0.5 + r, swing: Math.sin(f * 0.3) * 0.05}); wear(w, w.B);
    cam(w, [-0.9 + q + f * 0.008, 1.5, 13.2 - f * 0.012], [0, 2.85, 0.4]);
  }}><Pill f={f} at={he} x={540} y={1330} text="Achhi Sehat" /><Pill f={f} at={fi} x={540} y={1450} text="Tagda Fighter" c="#e0131f" fg="#fff" /></Stage3D>;
};
// 6 twist: the groom melts in the sun, the rejected lion laughs in the shade
const Heat: Vis = ({f, sc}) => {
  const hot = at(sc, 'गर्मी', 1, 20), la = at(sc, 'ठुकराया', 1, 66);
  return <Stage3D f={f} draw={(w, t) => {
    const h = ss(f, hot - 6, hot + 6), l = ss(f, la - 4, la + 3), pan = ss(f, la - 12, la + 4), ha = Math.abs(Math.sin(f * 0.55)) * l;
    cat(w.B, t, {x: 0.98, z: 0.6, s: 1.06, ry: -0.12, yaw: Math.sin(f * 0.1) * 0.1, pitch: 0.12 * h, roll: 0.1 * h, eye: mix(0.9, 0.5, h), anger: -0.8 * h, brow: 0.5, m: 0.5 * h, smile: 0.6, pant: h, sweat: h, ear: 0.5 * h, puff: 0.2});
    cat(w.A, t, {x: -0.98, z: 0.6, s: 1.02, ry: 0.22, yaw: 0.25 * l, pitch: -0.12 - ha * 0.12, roll: Math.sin(f * 0.55) * 0.05 * l, y: ha * 0.06, shades: 1, m: 0.25 + ha * 0.7, smile: 1, brow: 0.5, puff: 0.1});
    w.um.visible = true; w.um.position.set(-0.85, 0.12, -0.35); w.um.rotation.z = 0.04;
    cam(w, [mix(0.75, 0, pan), 2.7, mix(12.2, 16, pan)], [mix(0.95, 0.05, pan), mix(2.6, 2.45, pan), 0.4]);
  }}><Pill f={f} at={hot} x={f < la ? 540 : 740} y={1420} text="Bahut Garmi!" c="#ff7a1a" fg="#fff" fs={56} /></Stage3D>;
};
// 7 the question: who would you pick?
const Pick: Vis = ({f, sc}) => {
  const k = at(sc, 'काले', 1, 20), g = at(sc, 'सुनहरे', 1, 32);
  return <Stage3D f={f} draw={(w, t) => {
    const a = ss(f, g, g + 5) * (1 - ss(f, g + 14, g + 20)), b = ss(f, k, k + 5) * (1 - ss(f, k + 12, k + 18));
    cat(w.A, t, {x: -0.96, z: 0.6, y: a * 0.3, s: 1.06, ry: 0.1, yaw: 0.05, roll: -0.08, eye: 1.05, big: 0.7, smile: 1, brow: 0.7, anger: -0.35, puff: a});
    cat(w.B, t, {x: 0.96, z: 0.6, y: b * 0.3, s: 1.06, ry: -0.1, yaw: -0.05, roll: 0.08, eye: 0.8, smile: 1, brow: 0.4, anger: 0.4, puff: b, sweat: 0.7});
    cam(w, [0, 2.7, 15.8 - f * 0.008], [0, 2.5, 0.4]);
  }}><Pill f={f} at={k} x={740} y={1420} text="Kaale" c="#1a0d08" fg="#fff" /><Pill f={f} at={g} x={335} y={1420} text="Sunehre" c="#ffc23a" /></Stage3D>;
};

export const SHERNI_VISUALS: Record<string, Vis> = {s3_hook: Hook, s3_style: Style, s3_entry: Entry, s3_test: Test, s3_power: Power, s3_heat: Heat, s3_pick: Pick};
