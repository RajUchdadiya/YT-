// Long video "Jungle Ka Asli Raja Kaun?" (Hindi, 16:9, locked 3D look). One shared world draws every scene.
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import * as T from 'three';
import {BALL, C, LOOK, Look, add, grp, makeElephant, makeWorld, std} from './Africa3D';
import {CatP, Pill, cam, cat, hops, shk, water} from './Sherni3D';
import {buzz, ele, farmer, makeBee, makeFarmer, tailed} from './Haathi3D';
import {Rig, Runner, act, edge, goldCrown, makeCroc, makeHippo, makeHyena, makeRhino, makeRiver, makeRunner, makeSea, makeSpeaker, makeTree} from './JungleRigs3D';
import {makeGiraffe, makeLeopard, makeProps, makeZebra} from './JungleProps3D';
import {LikePop} from '../parts/LikePop';
import {V, clamp, mix, ss} from './kit';
import {BALOO} from './font';
import {at as atW} from '../parts/DadiUlluScenes';

type Vis = React.FC<{f: number; dur: number; sc: any; fps: number}>;
const at = (sc: any, w: string, n = 1, fb = 40) => atW(sc, w, n, fb);
const W = 1920, H = 1080, v3 = (p: V) => new T.Vector3(...p);

/** owner 2026-12-28: "gehra, ghata" colours that catch the eye; same world, deeper paint and less wash */
const D: {k: Look; hor: string; zen: string; water: string; fil: string; over: string} = {
  k: {...LOOK, tone: T.AgXToneMapping, exp: 1.12, fog: '#2b2f6e', env: 0.22, hemi: ['#8fb0e0', '#4a5a20', 0.75], key: ['#ffd9a0', 2.8], rim: ['#ff9a40', 2.6], glow: '1.,.45,.08)*pow(s,8.)*.3', ground: '#2f5210', hills: ['#1f6a24', '#163a5e'], grass: ['#5c7a10', '#3f7a12', '#2a6a12', '#8a8412', '#1f5c14'], leaf: ['#0c3a10', '#2f7a18'], bark: '#5a3018', sky: '0.0,.40'},
  hor: '1.,.38,.05', zen: '.01,.09,.50', water: '#04506e', fil: 'contrast(1.3) saturate(1.75) brightness(0.88)', over: 'radial-gradient(ellipse at center, transparent 55%, rgba(16,8,24,.42))'};

const make = () => {
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const w = makeWorld(canvas, W, H, [], false, D.hor, D.zen, (x, z) => z > edge(x) - 0.4, D.k), S = w.S;
  const env = S.children.filter((o) => !(o as any).isLight), fog = S.fog as T.Fog, fog0 = {c: fog.color.clone(), n: fog.near, f: fog.far};
  const river = makeRiver(S, D.k, D.water), sea = makeSea(S);
  const A = makeRunner(), F = makeRunner({female: true, gold: '#d8923a', cream: '#f7e0b4', tuft: ['#5e2408', '#74300a'], brow: '#7a4212', skin: '#cf8c3c'});
  F.brows.forEach((b) => (b.position.z = 0.335));
  const hy = Array.from({length: 7}, makeHyena), cr = Array.from({length: 5}, makeCroc), hippo = makeHippo(), rhino = makeRhino();
  const E = tailed(makeElephant()), E2 = tailed(makeElephant(), 1), bee = makeBee(), man = makeFarmer(), tree = makeTree(S, D.k), spk = makeSpeaker(S), crown = goldCrown();
  const whistle = grp(bee.head, [0, -0.1, 0.36]), wm = new T.MeshPhysicalMaterial({color: '#e0131f', roughness: 0.2, clearcoat: 1}); add(whistle, BALL, wm, [0, -0.02, 0.1], [0.075, 0.075, 0.075]); add(whistle, new T.BoxGeometry(0.06, 0.05, 0.16), wm, [0, 0.02, 0.0]);
  const ruler = grp(S), ry = std({color: '#ffcf33', roughness: 0.5}), rk = std({color: '#2b1a10'}); add(ruler, new T.BoxGeometry(0.16, 0.62, 0.03), ry, [0, 0.31, 0]); for (let i = 1; i < 12; i++) add(ruler, new T.BoxGeometry(i % 2 ? 0.05 : 0.09, 0.012, 0.01), rk, [i % 2 ? 0.05 : 0.03, i * 0.05, 0.02], 1, false);
  const drops = Array.from({length: 46}, () => add(S, BALL, water, [0, 0, 0], 0.08, false)), rings = Array.from({length: 5}, () => add(S, new T.TorusGeometry(1, 0.03, 10, 70), new T.MeshBasicMaterial({color: '#ffffff', transparent: true}), [0, 0, 0], 1, false));
  const soft = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!, g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })(), puffs = Array.from({length: 22}, () => { const p = new T.Sprite(new T.SpriteMaterial({map: soft, color: '#c08a4a', transparent: true, depthWrite: false})); S.add(p); return p; });
  const lg = std({color: '#5f8f24', roughness: 0.8}), leaves = Array.from({length: 22}, () => add(S, BALL, lg, [0, 0, 0], [0.12, 0.02, 0.07]));
  const sm = new T.MeshPhysicalMaterial({color: '#ffd23a', roughness: 0.25, emissive: '#7a4a00'}), sh = new T.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.28319 + Math.PI / 2, q = i % 2 ? 0.45 : 1; if (i) sh.lineTo(Math.cos(a) * q, Math.sin(a) * q); else sh.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
  const sg = new T.ExtrudeGeometry(sh, {depth: 0.18, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08}), stars = Array.from({length: 5}, () => add(S, sg, sm, [0, 0, 0], 0.12, false));
  const pr = makeProps(S, D.k, tree.tree), giraffe = makeGiraffe(), zebra = makeZebra(), leo = makeLeopard(), bees = [0, 1, 2].map(() => makeBee()); S.add(giraffe.root, zebra.root, leo.root, ...bees.map((b) => b.root));
  S.add(A.root, F.root, ...hy.map((h) => h.root), ...cr.map((h) => h.root), hippo.root, rhino.root, E.root, E2.root, bee.root, man.root, crown);
  const all: T.Object3D[] = [A.root, F.root, ...hy.map((h) => h.root), ...cr.map((h) => h.root), hippo.root, rhino.root, rhino.specs, E.root, E2.root, bee.root, whistle, man.root, crown, tree.tree, spk.spk, ruler, sea.sea, sea.helmet, river.river, ...drops, ...rings, ...puffs, ...leaves, ...stars, ...pr.propList, giraffe.root, zebra.root, leo.root, ...bees.map((b) => b.root)];
  return {...w, ...river, ...sea, ...spk, ...pr, giraffe, zebra, leo, bees, tree, env, fog, fog0, canvas, A, F, hy, cr, hippo, rhino, E, E2, bee, whistle, man, crown, ruler, drops, rings, puffs, leaves, stars, all};
};
export type World = ReturnType<typeof make>;
let WORLD: World | null = null;
const world = () => (WORLD ??= make());

// ---------- acting helpers ----------
const sit = (l: Runner, t: number, o: CatP) => { l.body.visible = true; l.run.visible = false; l.head.position.z = 0.22; cat(l, t, o); };
/** four-legged lion: gallop 0..1 = running, `lie` = lying down */
const run = (l: Runner, t: number, o: CatP, gallop = 1, lie = 0, sp = 13) => {
  cat(l, t, o); l.body.visible = false; l.run.visible = true; const b = Math.sin(t * sp) * gallop, s = o.s ?? 1;
  l.head.position.set(0, 1.92 + b * 0.06 - lie * 0.24, 1.16); l.maneM.scale.multiplyScalar(0.86); l.root.position.y += Math.max(0, b) * 0.22 * s - lie * 0.74 * s; l.root.rotation.x = Math.cos(t * sp) * 0.06 * gallop;
  l.legs.forEach((g, i) => { g.rotation.x = Math.sin(t * sp + [0, 2.4, 0.5, 2.9][i]) * 0.85 * gallop - lie * 1.48; });
};
type Headed = {head: T.Object3D; root: T.Object3D};
const LION_C: V = [0.03, 0.6, 0.05], ELE_C: V = [0.05, 1.1, 0.12];
const spot = (w: World, r: Headed, p: V) => { w.S.updateMatrixWorld(true); return r.head.localToWorld(v3(p)); };
const wear = (w: World, r: Headed, p: V, s = 1, tilt = -0.12) => { w.crown.visible = true; w.crown.position.copy(spot(w, r, p)); r.head.getWorldQuaternion(w.crown.quaternion); w.crown.rotateZ(tilt); w.crown.scale.setScalar(s * r.root.scale.y); };
const rigWear = (w: World, r: Rig, tilt = -0.12) => wear(w, r, r.crown, r.cs, tilt);
const toss = (w: World, a: T.Vector3, b: T.Vector3, k: number, s0: number, s1: number, h = 1.6) => { w.crown.visible = true; w.crown.position.lerpVectors(a, b, k); w.crown.position.y += Math.sin(k * Math.PI) * h; w.crown.rotation.set(k * 6.283, k * 3, -0.12 * k); w.crown.scale.setScalar(mix(s0, s1, k)); };
const ground = (w: World, x: number, y: number, z: number, s = 1, t = 0.18) => { w.crown.visible = true; w.crown.position.set(x, y, z); w.crown.rotation.set(0.12, 0.5, t); w.crown.scale.setScalar(s); };
const splash = (w: World, f: number, a: number, x: number, z: number, h = 1) => w.drops.forEach((d, i) => { const k = (f - a) / 30, an = i * 2.399, q = 0.6 + (i % 7) * 0.22; d.visible = k > 0 && k < 1.1; if (!d.visible) return; d.position.set(x + Math.cos(an) * q * k * 2.1, 0.1 + (3.6 + (i % 5) * 0.8) * h * k - 6.2 * k * k, z + Math.sin(an) * q * k * 1.4); if (d.position.y < 0) d.visible = false; const g = 0.028 + (i % 4) * 0.017; d.scale.set(g, g * 1.5, g); });
const ripple = (w: World, t: number, x: number, z: number, s = 1, from = 0, n = 3) => { for (let i = 0; i < n; i++) { const r = w.rings[from + i], k = (t * 0.55 + i / n) % 1; r.visible = true; r.rotation.set(-Math.PI / 2, 0, 0); r.position.set(x, 0.06, z); r.scale.set(s * (0.6 + k * 1.3), s * (0.42 + k * 0.9), 1); (r.material as T.MeshBasicMaterial).opacity = 0.5 * (1 - k); } };
const sound = (w: World, f: number, a: number, p: V, ry: number, s = 1.6, col = '#ffd23a') => w.rings.forEach((r, i) => { const k = ((f - a) / 26 + i / 5) % 1; r.visible = f > a; r.position.set(p[0] + Math.sin(ry) * k * 1.4, p[1], p[2] + Math.cos(ry) * k * 1.4); r.rotation.set(0, ry, 0); r.scale.setScalar(0.2 + k * s); const m = r.material as T.MeshBasicMaterial; m.color.set(col); m.opacity = 0.8 * (1 - k); });
const dust = (w: World, f: number, a: number, x: number, z: number, dx = 0, s = 1) => w.puffs.forEach((p, i) => { const k = (f - a - i * 1.3) / 26; p.visible = k > 0 && k < 1; if (!p.visible) return; p.position.set(x + ((i % 5) - 2) * 0.5 * s + dx * i * 0.08, 0.2 + k * 0.7 * s, z + ((i * 7) % 5) * 0.22 - 0.3); const q = (0.14 + k * 0.4) * s; p.scale.set(q * 4.4, q * 3.2, 1); p.material.opacity = 0.6 * (1 - k); });
/** dust kicked up all the time behind something that runs */
const trail = (w: World, t: number, x: number, z: number, sx = 1) => w.puffs.forEach((p, i) => { const k = (t * 1.3 + i / 22) % 1; p.visible = true; p.position.set(x + (((i * 13) % 11) - 5) * sx, 0.15 + k * 0.6, z - k * 1.6 + ((i * 5) % 7) * 0.2); p.scale.setScalar((0.12 + k * 0.34) * 3.4); p.material.opacity = 0.4 * (1 - k); });

const Stage3D: React.FC<{f: number; draw: (w: World, t: number) => void; children?: React.ReactNode; over?: string}> = ({f, draw, children, over}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const w = world(); w.env.forEach((o) => (o.visible = true)); w.all.forEach((o) => (o.visible = false)); w.patch.visible = true; w.rings.forEach((r) => (r.material as T.MeshBasicMaterial).color.set('#ffffff'));
    w.fog.color.copy(w.fog0.c); w.fog.near = w.fog0.n; w.fog.far = w.fog0.f; w.dust.position.set(Math.sin(f / 60) * 0.3, (f / 500) % 1, 0); w.wave.offset.set(f / 900, f / 420); w.crown.rotation.set(0, 0, 0);
    draw(w, f / 30); w.comp.render(); ref.current!.getContext('2d')!.drawImage(w.canvas, 0, 0);
  });
  return (
    <AbsoluteFill style={{background: '#d9a15a'}}>
      <canvas ref={ref} width={W} height={H} style={{width: W, height: H, filter: D.fil}} />
      <AbsoluteFill style={{background: over ?? D.over}} />
      {children}
    </AbsoluteFill>
  );
};
const wet = (w: World) => { w.river.visible = true; w.patch.visible = false; };
const Big: React.FC<{x: number; y: number; k: number; text: string; fs?: number; c?: string}> = ({x, y, k, text, fs = 110, c = '#ffd23a'}) => k <= 0 ? null : <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${k})`, fontFamily: BALOO, fontWeight: 800, fontSize: fs, lineHeight: 1.2, color: c, WebkitTextStroke: '18px #26130a', paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{text}</div>;
const Bubble: React.FC<{f: number; a: number; b?: number; x: number; y: number; text: string; tail?: number; fs?: number}> = ({f, a, b = 1e6, x, y, text, tail = 0, fs = 54}) => f < a || f > b ? null : (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${ss(f, a, a + 5) * 1.06 - ss(f, a + 5, a + 9) * 0.06})`, background: '#fffdf6', borderRadius: 40, padding: '14px 38px', fontFamily: BALOO, fontWeight: 800, fontSize: fs, lineHeight: 1.2, color: '#2b1a10', whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(60,25,0,.35)'}}>{text}<svg width="54" height="44" style={{position: 'absolute', left: `calc(50% + ${tail}px)`, bottom: -36}}><path d="M4 0 L46 0 L20 42 Z" fill="#fffdf6" /></svg></div>
);
const chomp = (t: number) => Math.abs(Math.sin(t * 7));

// ================= HOOK =================
// 1 the king runs for his life with the crown, five rivals right behind him
const Hook: Vis = ({f, dur}) => <Stage3D f={f} draw={(w, t) => {
  const z = mix(-6.5, 0, clamp(f / dur)), T0 = t + 0.35;
  run(w.A, T0, {x: -0.5, z: z + 2.6, s: 1.15, eye: 1.2, big: 0.8, lx: 0.12 * Math.sin(t * 5), anger: -1, brow: 1, m: 0.6 + 0.2 * Math.sin(t * 9), ear: 0.5});
  act(w.hy[0], T0, {x: -3.5, z: z + 0.7, s: 1.1, walk: 0.8, ws: 15, m: 0.8, eye: 0.85, worry: -0.7, ry: 0.12});
  act(w.cr[0], T0, {x: 3.0, z: z + 1.4, s: 1.0, y: 0.18, m: 0.55 * chomp(t), pitch: -0.3 * chomp(t), eye: 0.8, worry: -0.9, ry: -0.18 + Math.sin(t * 12) * 0.07});
  act(w.rhino, T0, {x: -5.4, z: z - 2.4, s: 1.05, walk: 0.6, ws: 12, pitch: 0.2, eye: 0.7, worry: -1, ry: 0.15, ph: 1});
  act(w.hippo, T0, {x: 5.6, z: z - 2.0, s: 1.1, walk: 0.6, ws: 13, m: 0.7, pitch: -0.25, eye: 0.8, worry: -1, ry: -0.18, ph: 2});
  ele(w.E, T0, {x: 0.9, y: Math.abs(Math.sin(t * 6)) * 0.25, z: z - 4.6, s: 0.95, eye: 0.7, worry: -1, fan: 0.6, m: 0.8, tip: [0.2, 1.1, 2.4], lift: 1});
  wear(w, w.A, LION_C, 1.1, -0.15 + Math.sin(t * 13) * 0.06); trail(w, t, 0, z - 0.5);
  cam(w, [0.1, 2.25, z + 14.6], [0.1, 2.35, z + 1], 30, z + 2.8);
}} />;
// 2 five quick looks at the rivals
const Enemies: Vis = ({f, sc}) => {
  const j = at(sc, 'जबड़े', 1, 50) - 6, d = at(sc, 'दाँत', 1, 80) - 8, n = at(sc, 'एक', 1, 115), tn = at(sc, 'टन', 1, 140);
  return <Stage3D f={f} draw={(w, t) => {
    if (f < j) { act(w.hy[0], t, {x: -2.0, z: 1.6, s: 1.25, ry: 0.3, m: 0.7 + 0.3 * chomp(t), eye: 0.85, worry: -0.6, pitch: 0.06}); act(w.rhino, t, {x: 2.2, z: 0, s: 1.05, ry: -0.35, pitch: 0.25 + 0.1 * Math.sin(t * 6), eye: 0.6, worry: -1}); cam(w, [0, 2.2, 11.2 - f * 0.015], [0.1, 1.75, 0.6], 30, 2.2); }
    else if (f < d) { const k = Math.pow(Math.abs(Math.cos((f - j) * 0.16)), 0.7); act(w.cr[0], t, {x: -0.7, z: -0.4, ry: 0.62, s: 1.35, m: k, pitch: -0.4 * k, eye: 0.8, worry: -0.9}); cam(w, [1.6, 1.7, 8.2], [0.5, 1.05, 1.2], 30, 1.6); }
    else if (f < n) { const k = ss(f, d, d + 10); act(w.hippo, t, {x: -0.9, z: 0.2, s: 1.2, ry: 0.85, m: k, pitch: -0.42 * k, eye: 0.9, worry: -0.6}); cam(w, [0.6, 3.0, 9.8], [0.2, 1.95, 0.6], 30, 1.4); }
    else { ele(w.E, t, {z: -0.5, s: 1.05, y: hops(f, tn - 10, tn + 2, 1, 0.5).y, eye: 0.8, worry: -0.7, fan: 0.7, m: 0.5, tip: [0.4, 0.9, 2.3], lift: 1}); dust(w, f, tn, 0, 1.2, 0, 1.4); cam(w, [shk(f, tn, 0.12, 16) + 0.6, 1.1, 13.4], [0, 2.9, 0], 32, 1.0); }
  }}>{f >= tn && <Pill f={f} at={tn} x={1500} y={760} text="6 TON!" c="#e0131f" fg="#fff" fs={92} />}{f >= j && f < d && <Pill f={f} at={j + 3} x={1400} y={260} text="Sabse Taqatwar Jabda" c="#ffc23a" fs={58} />}{f >= d && f < n && <Pill f={f} at={d + 6} x={1430} y={820} text="Aadhe Meter Ke Daant" c="#ffc23a" fs={58} />}</Stage3D>;
};
// 4 the referee
const Bee: Vis = ({f, sc}) => {
  const b = at(sc, 'भिन्नू', 1, 70), k = ss(f, b - 14, b);
  return <Stage3D f={f} draw={(w, t) => {
    ground(w, mix(0, -2.0, k), 1.15, 1.6, 1.5); w.crown.rotation.set(0.15, t * 0.9, 0.05); w.tree.tree.visible = false;
    if (k > 0) { buzz(w.bee, t, [mix(5, 1.35, k), mix(4, 2.05, k), 2.2], 1.25, -0.4 * k); w.whistle.visible = true; }
    act(w.hy[0], t, {x: -5.0, z: -3.2, ry: 0.7, eye: 0.9, lx: 0.3}); sit(w.A, t, {x: 0.2, z: -3.0, ry: 0, eye: 0.9, ly: 0.05, brow: 0.3}); act(w.rhino, t, {x: 4.6, z: -3.6, ry: -0.6, s: 0.9});
    cam(w, [0, 2.4, 10.4], [0, 1.95, 1], 30, 2.0);
  }}><Pill f={f} at={b} x={1330} y={880} text="Chhoti Par Chalaak!" c="#ffc23a" fs={66} /></Stage3D>;
};
// ================= HYENAS =================
const Sleep: Vis = ({f, sc}) => {
  const s = at(sc, 'सो', 1, 40);
  return <Stage3D f={f} draw={(w, t) => {
    run(w.A, t, {x: -2.0, z: 1.2, s: 1.15, ry: 0.75, eye: 0, pitch: 0.3 + Math.sin(t * 1.6) * 0.03, roll: 0.16, m: 0.12 + 0.12 * Math.sin(t * 1.6), brow: -0.2}, 0, 1);
    sit(w.F, t, {x: 2.5, z: 0.1, s: 1.05, ry: -0.2, yaw: Math.sin(t * 1.7) * 0.45, eye: 1.0, anger: 0.2}); wear(w, w.F, [0.02, 0.52, 0.02], 1.0);
    cam(w, [0.1, 2.3, 12.4], [0.2, 1.65, 0.6], 30, 1.2);
  }}>{f > s && [0, 1, 2].map((i) => { const k = ((f - s) / 60 + i / 3) % 1; return <div key={i} style={{position: 'absolute', left: 760 + k * 150, top: 470 - k * 260, fontFamily: BALOO, fontWeight: 800, fontSize: 60 + k * 70, color: '#fff', WebkitTextStroke: '12px #26130a', paintOrder: 'stroke fill', opacity: Math.min(1, (1 - k) * 3)}}>Z</div>; })}</Stage3D>;
};
const SPOTS: [number, number, number][] = [[0.2, 1.4, 1.15], [-2.5, 0.7, 1.1], [2.8, 0.6, 1.1], [-4.5, -1.2, 1.05], [4.7, -1.3, 1.05], [-1.3, -1.8, 1.05], [1.7, -2.0, 1.05]];
const Hyenas: Vis = ({f, sc}) => {
  const a = at(sc, 'दो', 1, 18), b = at(sc, 'चार', 1, 36), c = at(sc, 'बीस', 1, 54), g = at(sc, 'गैंग', 1, 72);
  return <Stage3D f={f} draw={(w, t) => {
    SPOTS.forEach(([x, z, s], i) => { const on = i === 0 ? a : i < 3 ? b + i * 2 : c + i, k = ss(f, on, on + 7); if (k <= 0) return; act(w.hy[i], t, {x, z, s, y: -2.1 * (1 - k), ry: -x * 0.07, m: f > g ? 0.5 + 0.5 * Math.abs(Math.sin(t * 8 + i)) : 0.1, eye: 0.95, worry: -0.6, pitch: 0.08, roll: Math.sin(t * 5 + i) * 0.06, ph: i}); });
    cam(w, [0, 2.1, 13.0 - f * 0.006], [0.1, 1.5, 0.4], 30, 1.4);
  }}><Pill f={f} at={g} x={960} y={880} text="80 Tak Ki Gang!" c="#e0131f" fg="#fff" fs={76} /></Stage3D>;
};
const Gang: Vis = ({f, sc}) => {
  const e = at(sc, 'घेर', 1, 30), c = at(sc, 'ताज', 1, 95), k = ss(f, c - 8, c + 9);
  return <Stage3D f={f} draw={(w, t) => {
    const back = ss(f, c - 26, c - 8), h = hops(f, c - 26, c - 8, 2, 0.25);
    sit(w.F, t, {x: -0.2, z: -0.4 - back * 1.1, y: h.y, sq: h.sq, s: 1.05, eye: 1.2, big: 0.6, anger: -0.8, brow: 1, m: 0.2, ear: 0.5, yaw: Math.sin(t * 4) * 0.4});
    ([[-2.5, 0.9, 0.95], [2.6, 0.9, -0.95], [-3.9, -0.8, 1.1], [3.9, -0.9, -1.1], [-2.0, -2.8, 0.5], [2.2, -2.9, -0.5]] as V[]).forEach(([x, z, ry], i) => { const n = ss(f, e - 20, e + 6); act(w.hy[i], t, {x: x * mix(1.9, 1, n), z, ry, s: 1.08, walk: n < 1 && f > e - 20 ? 0.6 : 0, m: 0.5 + 0.5 * Math.abs(Math.sin(t * 7 + i)), eye: 0.85, worry: -0.9, ph: i}); });
    const p = spot(w, w.F, [0.02, 0.52, 0.02]), q = spot(w, w.hy[1], w.hy[1].crown); if (k <= 0) wear(w, w.F, [0.02, 0.52, 0.02], 1.0); else if (k < 1) toss(w, p, q, k, 1.05, 0.8); else rigWear(w, w.hy[1]);
    cam(w, [0, 2.7, 12.6], [0, 1.65, 0], 30, 0.8);
  }} />;
};
const Wake: Vis = ({f, sc}) => {
  const r = at(sc, 'दहाड़', 1, 30), c = at(sc, 'ताज', 1, 100), k = ss(f, c - 6, c + 10);
  return <Stage3D f={f} draw={(w, t) => {
    const m = ss(f, r - 2, r + 4) * (1 - ss(f, c - 14, c - 6)), go = clamp((f - r - 4) / 110);
    run(w.A, t, {x: -2.6, z: 1.6, s: 1.28, ry: 0.55, eye: mix(1.0, 0.55, m), anger: 0.9, m: m * (0.95 + 0.05 * Math.sin(t * 40)), pitch: -0.12 * m, yaw: 0.15, puff: m * 0.5, smile: 0.6}, 0);
    [[2.2, 0.6], [4.2, -0.8], [3.0, -2.2], [5.4, -2.4], [5.8, 0.4]].forEach(([x, z], i) => act(w.hy[i], t, {x: x - 1.0 + go * 4.0, z, s: 1.0, ry: mix(-1.0, 1.35, ss(f, r + 2, r + 12)), walk: go > 0 ? 0.9 : 0, ws: 17, eye: 1.2, big: 0.7, worry: 1, brow: 1, m: 0.5, ph: i * 1.3}));
    if (f > r && m > 0.1) sound(w, f, r, [0.1, 2.2, 3.6], 1.0, 1.5, '#fff1d8'); dust(w, f, r + 8, 4, 0, 1.5);
    const p = spot(w, w.hy[0], w.hy[0].crown), q = spot(w, w.A, LION_C); if (k <= 0 && f < r + 6) rigWear(w, w.hy[0]); else if (k <= 0) { ground(w, 1.9, 0.12, 2.2, 0.95); } else if (k < 1) toss(w, v3([1.9, 0.12, 2.2]), q, k, 0.95, 1.3); else wear(w, w.A, LION_C, 1.05); void p;
    cam(w, [shk(f, r, 0.1, 26), 2.3, 12.2], [0.3, 1.85, 0.6], 30, 2.0);
  }}><Pill f={f} at={at(sc, 'किलोमीटर', 1, 50)} x={1420} y={850} text="8 KM Tak!" c="#ffc23a" fs={84} /></Stage3D>;
};
// ================= CROCODILE =================
const Drink: Vis = ({f, sc}) => {
  const e = at(sc, 'आँखें', 1, 60), k = ss(f, e - 16, e + 6);
  return <Stage3D f={f} draw={(w, t) => {
    wet(w); run(w.A, t, {x: -2.7, z: -0.6, s: 1.12, ry: 0.55, pitch: 0.75, eye: 0.35, ly: -0.2, smile: 0.8}, 0); wear(w, w.A, LION_C, 1.05, -0.3); ripple(w, t, -1.6, 2.1, 0.5);
    act(w.cr[0], t, {x: mix(4.4, 2.2, k), z: 3.0, ry: -1.05, y: mix(-2.4, -0.84, k), s: 1.35, eye: 0.75, worry: -0.8, lx: -0.15}); if (k > 0) ripple(w, t, mix(3.6, 1.2, k), 3.5, 0.9, 3, 2);
    cam(w, [0.3, 2.2, 12.2 - k], [0.1, 1.25, 1], 30, 1.8);
  }} />;
};
const Croc: Vis = ({f, sc}) => {
  const a = at(sc, 'छपाक', 1, 6), k = ss(f, a, a + 8), dn = ss(f, a + 34, a + 52);
  return <Stage3D f={f} draw={(w, t) => {
    wet(w); const y = mix(mix(-1.5, 0.35, k), -0.62, dn);
    act(w.cr[0], t, {x: 1.2, z: 2.4, ry: -0.5, y, s: 1.3, rx: mix(-0.42 * k, 0, dn), m: k * (1 - dn), pitch: -0.3 * k * (1 - dn), eye: 0.9, worry: -0.9}); splash(w, f, a, 1.0, 3.2, 1.3); ripple(w, t, 1.0, 4.4, 1.3);
    const h = Math.sin(clamp((f - a) / 14) * Math.PI) * 0.7; sit(w.A, t, {x: -3.2, y: h, z: -0.9, s: 1.1, ry: 0.5, eye: 1.2, big: 1, anger: -1, brow: 1, m: 0.8 * k, puff: k, ear: 0.6}); wear(w, w.A, LION_C, 1.05, -0.12);
    cam(w, [shk(f, a, 0.12, 18), 2.4, 12.8], [-0.4, 1.5, 1], 30, 2.4);
  }} />;
};
const Back: Vis = ({f, sc}) => {
  const b = at(sc, 'बालों', 1, 45), g = at(sc, 'पीछे', 1, 65), c = at(sc, 'ताज', 1, 80), k = ss(f, c - 8, c + 8);
  return <Stage3D f={f} draw={(w, t) => {
    wet(w); const bk = ss(f, g - 12, g + 14), h = hops(f, g - 12, g + 14, 3, 0.18);
    sit(w.A, t, {x: -2.7 - bk * 0.7, y: h.y, sq: h.sq, z: -0.5 - bk * 1.6, s: 1.12, ry: 0.35, pitch: f < b ? 0.35 : 0.1, roll: ss(f, b - 6, b) * 0.12, ly: f < b ? -0.3 : 0.35, eye: 1.0, anger: -0.7, brow: 0.7, smile: -1, puff: ss(f, b - 6, b) * (1 - bk)});
    act(w.cr[0], t, {x: 2.0, z: 1.9, y: -0.4, ry: -0.42, s: 1.3, m: 0.18 + 0.1 * Math.sin(t * 3), eye: mix(0.8, 0.55, k), worry: -0.3, roll: 0.06 * Math.sin(t * 2)}); ripple(w, t, 1.5, 3.6, 1.3);
    const p = spot(w, w.A, LION_C), q = spot(w, w.cr[0], w.cr[0].crown); if (k <= 0) wear(w, w.A, LION_C, 1.05); else if (k < 1) toss(w, p, q, k, 1.15, 1.05); else rigWear(w, w.cr[0]);
    cam(w, [0, 2.5, 12.2], [-0.4, 1.45, 1], 30, 2.6);
  }} />;
};
// ================= HIPPO =================
const Teeth: Vis = ({f, sc}) => {
  const d = at(sc, 'डिग्री', 1, 24), r = at(sc, 'आधे', 1, 60), s = at(sc, 'स्केल', 1, 90), k = ss(f, d - 12, d + 4), q = ss(f, s - 6, s + 4);
  return <Stage3D f={f} draw={(w, t) => {
    wet(w); act(w.hippo, t, {x: -1.6, z: 1.3, y: -0.5, s: 1.3, ry: 0.92, m: k * (0.97 + 0.03 * Math.sin(t * 5)), pitch: -0.5 * k, eye: 0.95, worry: -0.5}); ripple(w, t, -0.8, 2.6, 2);
    if (q > 0) { w.S.updateMatrixWorld(true); const p = w.hippo.jaw.localToWorld(v3([-0.4, 0.0, 1.06])); w.ruler.visible = true; w.ruler.position.copy(p).add(v3([mix(3, 0.3, q), 0.0, 0.25])); w.ruler.rotation.set(0, 0.1, -0.05); w.ruler.scale.setScalar(0.52); }
    cam(w, [1.0, 3.2, mix(12, 11, k)], [0.5, 1.75, 1.4], 30, 2.2);
  }}><Pill f={f} at={d} x={1450} y={330} text="150°" c="#e0131f" fg="#fff" fs={96} /><Pill f={f} at={r} x={1480} y={790} text="Aadha Meter!" c="#ffc23a" fs={72} /></Stage3D>;
};
const Walk: Vis = ({f, sc}) => {
  const m = at(sc, 'चाँद', 1, 90);
  return <Stage3D f={f} over="linear-gradient(180deg, rgba(120,240,255,.22), rgba(0,60,90,.16) 45%, rgba(0,20,40,.35)), repeating-linear-gradient(104deg, rgba(190,255,255,.10) 0 60px, transparent 60px 210px)" draw={(w, t) => {
    w.env.forEach((o) => (o.visible = false)); w.patch.visible = false; w.sea.visible = true; w.fog.color.set('#0c6a7c'); w.fog.near = 12; w.fog.far = 40;
    const q = t * 2.1, hop = Math.pow(Math.abs(Math.sin(q)), 0.8) * 0.75;
    act(w.hippo, t, {x: -2.4 + f * 0.016, y: hop, z: 0.6, s: 1.1, ry: 1.02, walk: 0.55, ws: 2.1, rx: 0, pitch: -0.08, eye: 1.05, big: 0.4, brow: 0.6, yaw: -0.45, m: 0.05});
    w.weeds.forEach((g, i) => (g.rotation.z = Math.sin(t * 1.3 + i) * 0.14)); w.bubbles.forEach((b, i) => { const k = (t * 0.22 + i / 26) % 1; b.visible = true; b.position.set(w.hippo.root.position.x + 1.3 + ((i * 7) % 9) * 0.16 + Math.sin(t * 2 + i) * 0.15 + (i % 3 ? 0 : -4 + (i % 7)), 1.8 + k * 5, 1.6 - (i % 4) * 0.6); b.scale.setScalar(0.05 + ((i * 5) % 7) * 0.022); });
    if (f > m - 4) { w.helmet.visible = true; w.helmet.position.copy(spot(w, w.hippo, [0, 0.12, 0.42])); w.helmet.scale.setScalar(1.42 * ss(f, m - 4, m + 5)); }
    cam(w, [0, 2.6, 13], [0, 2.0, 0.6], 30, 0.9);
  }}><Pill f={f} at={m} x={560} y={300} text="Chaand Jaisi Chaal!" c="#ffc23a" fs={64} /></Stage3D>;
};
const Five: Vis = ({f, sc}) => {
  const a = at(sc, 'भगा', 1, 40), go = clamp((f - a + 16) / 150);
  return <Stage3D f={f} draw={(w, t) => {
    wet(w); act(w.hippo, t, {x: -3.5 + go * 1.0, z: 1.5, y: -0.55, s: 1.25, ry: 0.95, yaw: -0.25, m: 0.55 + 0.45 * Math.sin(t * 5), pitch: -0.3, eye: 0.8, worry: -1, walk: 0.3}); ripple(w, t, -2.6 + go, 3.4, 1.8);
    [[0.9, 3.7], [1.4, 1.5], [2.9, 2.6], [3.9, 1.3], [4.2, 3.9]].forEach(([x, z], i) => act(w.cr[i], t, {x: x + go * 1.6 - 1.1, z, y: -0.2, s: 0.72, ry: mix(-0.9, 1.25, ss(f, a - 20 + i * 2, a - 8 + i * 2)) + Math.sin(t * 9 + i) * 0.1, m: 0.45, pitch: -0.2, eye: 1.2, big: 0.9, worry: 1, brow: 1, ph: i}));
    splash(w, f, a - 6, 2.4, 2.8, 0.8); cam(w, [0, 3.4, 15.4], [0, 1.25, 1.6], 30, 2.6);
  }}><Bubble f={f} a={at(sc, 'पूरे', 1, 60)} x={1330} y={400} text="Bhaago re!" tail={-60} fs={64} /></Stage3D>;
};
// ================= RHINO =================
const RhinoIn: Vis = ({f, sc}) => {
  const a = at(sc, 'गैंडा', 1, 40), k = ss(f, a - 26, a - 4), up = ss(f, a - 2, a + 8);
  return <Stage3D f={f} draw={(w, t) => {
    wet(w); const x = mix(-9, -0.9, k), dn = ss(f, a - 14, a - 4) * (1 - up);
    act(w.rhino, t, {x, z: -1.7, s: 1.15, ry: mix(1.2, 0.62, ss(f, a - 10, a)), pitch: 0.55 * dn - 0.12 * up, walk: k < 1 ? 0.6 : 0, ws: 13, eye: 0.75, worry: -0.7, m: 0.2 * up});
    const q = spot(w, w.rhino, w.rhino.crown); if (up <= 0) ground(w, 1.6, 0.1, 0.35, 0.8); else if (up < 1) toss(w, v3([1.6, 0.1, 0.35]), q, up, 0.8, 0.72, 0.5); else rigWear(w, w.rhino, 0.05);
    act(w.hippo, t, {x: 3.9, z: 2.6, y: -0.95, s: 0.9, ry: -0.7, eye: 1.0, lx: -0.3, worry: 0.5}); ripple(w, t, 3.5, 3.5, 1.1); dust(w, f, a - 22, x, -1, -1.5, 1.2);
    cam(w, [shk(f, a - 24, 0.05, 26), 2.7, 13.2], [0.2, 1.75, 0], 30, 0.6);
  }}><Pill f={f} at={at(sc, 'हज़ार', 1, 60)} x={1430} y={300} text="2000+ Kilo" c="#ffc23a" fs={76} /></Stage3D>;
};
const Blind: Vis = ({f, sc}) => {
  const h = at(sc, 'पेड़', 1, 90), st = at(sc, 'दौड़ा', 1, 70), k = ss(f, st - 18, h), hit = f >= h;
  return <Stage3D f={f} draw={(w, t) => {
    const x = mix(-3.9, 0.25, k * k), sh = shk(f, h, 0.09, 30);
    act(w.rhino, t, {x: x - (hit ? 0.25 * ss(f, h, h + 8) : 0), z: 0.6, s: 1.08, ry: 1.38, sq: hit ? 0.12 * (1 - ss(f, h, h + 14)) : 0, pitch: 0.1, walk: k > 0 && !hit ? 0.75 : 0, ws: 17, eye: hit ? 1.2 : 0.4, big: hit ? 0.9 : 0, worry: hit ? 1 : -1, m: hit ? 0.7 : 0.1, yaw: -0.45 + (k > 0 ? 0 : 0.4 * Math.sin(t * 2.2)), roll: k > 0 ? 0 : 0.06 * Math.sin(t * 3)}); rigWear(w, w.rhino, 0.05 + sh);
    w.tree.tree.visible = true; w.tree.tree.position.set(3.35, 0, 0.6); w.tree.tree.rotation.z = -sh * 0.7 - (hit ? 0.05 : 0); w.tree.top.rotation.z = -sh;
    w.leaves.forEach((l, i) => { const q = (f - h - i * 1.5) / 50; l.visible = q > 0; l.position.set(3.35 + (((i * 7) % 11) - 5) * 0.32 + Math.sin(q * 9 + i) * 0.25, Math.max(0.08, 5.0 - q * 4.8 - (i % 3) * 0.3), 1.0 + ((i * 5) % 7) * 0.25); l.rotation.set(q * 6 + i, i, q * 4); });
    if (hit) { w.S.updateMatrixWorld(true); const p = w.rhino.head.localToWorld(v3([0, 1.0, 0.1])); w.stars.forEach((s, i) => { const a = t * 4 + (i / 5) * 6.283; s.visible = true; s.position.set(p.x + Math.cos(a) * 0.75, p.y + 0.1 + Math.sin(a * 2) * 0.05, p.z + Math.sin(a) * 0.75); s.rotation.y = t * 3; }); } else dust(w, f, st - 14, x - 2, 0.6, -1.5);
    cam(w, [0.2 + sh, 2.8, 14.2], [0.2, 2.35, 0.4], 30, 1.2);
  }}>{hit && <Big x={1330} y={330} k={ss(f, h, h + 5) * (1 - ss(f, h + 40, h + 46))} text="DHADAAM!" fs={130} />}</Stage3D>;
};
const Where: Vis = ({f, sc}) => {
  const k = at(sc, 'कहाँ', 1, 50), l = at(sc, 'हँसी', 1, 70);
  return <Stage3D f={f} draw={(w, t) => {
    act(w.rhino, t, {x: 0, z: 0.8, s: 1.3, yaw: Math.sin(t * 2.2) * 0.35, pitch: 0.05, eye: 1.1, big: 0.3, worry: 0.7, brow: 0.8, m: f > k - 16 && f < k + 12 ? chomp(t * 1.6) : 0.05, lx: Math.sin(t * 2.2) * 0.4}); w.rhino.specs.visible = true; rigWear(w, w.rhino, 0.08);
    const g = f > l ? 1 : 0.3; act(w.hy[0], t, {x: -4.0, z: -0.6, s: 1.1, ry: 0.6, m: g * chomp(t + 0.3), eye: 0.35, worry: 0.3, roll: 0.15 * Math.sin(t * 9) * g}); sit(w.A, t, {x: 3.9, z: -0.8, s: 1.0, ry: -0.45, m: g * chomp(t) * 0.8, eye: 0.4, smile: 1, roll: 0.1 * Math.sin(t * 8) * g});
    buzz(w.bee, t, [2.0, 3.3, 1.8], 0.42, -0.6); cam(w, [0, 2.7, 12.6], [0, 2.05, 0.6], 30, 2.0);
  }}><Bubble f={f} a={at(sc, 'पूछ', 1, 30)} b={l - 4} x={440} y={400} text="Mera taaj kahan hai?" tail={230} />{f > l - 6 && <div style={{position: 'absolute', left: 60, top: -190, width: 1080, height: 1920, transform: 'scale(0.62)', transformOrigin: '0 0'}}><LikePop f={f} at={l + 4} fps={30} text="Like Karo!" /></div>}</Stage3D>;
};
// ================= ELEPHANT =================
const LionGo: Vis = ({f, sc}) => {
  const g = at(sc, 'छोड़', 1, 50), s = at(sc, 'सूँड़', 1, 70), c = at(sc, 'ताज', 1, 90), rc = ss(f, s - 4, c - 8), up = ss(f, c - 8, c + 6), bk = ss(f, c + 6, c + 18);
  return <Stage3D f={f} draw={(w, t) => {
    const go = ss(f, g - 14, g + 34);
    act(w.rhino, t, {x: -3.4 - up * 0.3, z: 0.6, s: 0.92, ry: 0.75, eye: 1.0, worry: 0.8, ly: 0.35, lx: 0.2, brow: 0.7}); w.rhino.specs.visible = true;
    run(w.A, t, {x: 2.6 + go * 0.6, z: 2.0, s: 0.95, ry: 1.25, yaw: -0.9 * (1 - go * 0.4), eye: 1.1, anger: -0.8, brow: 0.7, smile: -1}, go > 0 && go < 1 ? 0.45 : 0, 0, 10); run(w.F, t + 0.4, {x: 3.9 + go * 0.6, z: 0.2, s: 0.95, ry: 1.3, yaw: -0.7, eye: 1.1, anger: -0.7}, go > 0 && go < 1 ? 0.45 : 0, 0, 10);
    ele(w.E2, t, {x: 3.4, z: -4.2, s: 0.62, ry: -0.25, eye: 0.9}); const eo = {x: 0.5, z: -1.3, s: 0.98, ry: -0.12, eye: 0.85, ly: -0.2, lx: -0.3 * (1 - up), worry: -0.2 - 0.3 * up, fan: 0.3 * up, pitch: 0.1 * (1 - up), m: 0.15 * up};
    ele(w.E, t, eo); const a = spot(w, w.rhino, w.rhino.crown), b = spot(w, w.E, ELE_C), p = a.clone().lerp(b, up); p.z += Math.sin(up * Math.PI) * 1.1; const tipW = w.E.head.worldToLocal(p.clone().add(v3([0.1, 0.25, 0.1]))), hang = v3([-0.35, -2.2, 1.35]), tip = hang.lerp(tipW, rc).lerp(v3([-0.8, -1.1, 2.0]), bk);
    ele(w.E, t, {...eo, tip: tip.toArray() as V, lift: up * (1 - bk)}); if (up <= 0) rigWear(w, w.rhino, 0.05); else if (up < 1) { w.crown.visible = true; w.crown.position.copy(p); w.crown.rotation.set(0, up * 3, -0.12); w.crown.scale.setScalar(mix(0.6, 1.4, up)); } else wear(w, w.E, ELE_C, 1.45);
    cam(w, [0, 2.9, 15.2], [0.1, 2.55, 0], 30, 0.6);
  }} />;
};
const BeeWin: Vis = ({f, sc}) => {
  const b = at(sc, 'भिन', 2, 50), r = at(sc, 'भागा', 1, 100), pn = ss(f, b, b + 8), go = clamp((f - r + 14) / 40);
  return <Stage3D f={f} draw={(w, t) => {
    const h = hops(f, r - 14, r + 26, 4, 0.5), j = Math.sin(clamp((f - b) / 14) * Math.PI) * 0.4, tn = ss(f, r - 16, r - 6), k = clamp((f - b - 4) / 22);
    ele(w.E, t, {x: 0.9 + go * go * 8, y: h.y + j, sq: h.sq, z: -1.0, s: 0.98, ry: -0.15 + tn * 1.4, eye: mix(0.7, 1.2, pn), big: pn, worry: mix(-0.4, 1, pn), brow: pn, m: pn * 0.95, fan: pn * 0.8, lx: -0.3 * (1 - tn), ly: -0.1, tip: pn > 0.3 ? [0.4, 0.8, 2.2] : undefined, lift: pn});
    const p = spot(w, w.E, ELE_C); if (k <= 0) wear(w, w.E, ELE_C, 1.45); else { const e = v3([-0.9, 0.12, 2.6]), q = clamp(k * 1.2); toss(w, v3([0.8, 5.0, -0.6]), e, q, 1.4, 1.1, 0.9); if (q >= 1) ground(w, -0.9, 0.12, 2.6, 1.1); void p; }
    buzz(w.bee, t, [-2.3 + pn * 0.4, 2.7, 1.6], 0.75, 0.9, pn * 0.8); w.whistle.visible = true; if (f > b) sound(w, f, b, [-1.6, 2.7, 1.9], 1.1, 0.8);
    dust(w, f, r - 8, 1.5, -0.2, 2.4, 1.3); cam(w, [shk(f, r - 10, 0.08, 30), 2.7, 14.6], [0, 2.5, 0.2], 30, 0.8);
  }}><Pill f={f} at={b} x={430} y={760} text="Bzzzzz!" c="#ffc23a" fs={96} /></Stage3D>;
};
// ================= THE VOICE =================
const Human: Vis = ({f, sc}) => {
  const a = at(sc, 'इंसान', 1, 20), n = at(sc, 'आम', 1, 70);
  return <Stage3D f={f} draw={(w, t) => {
    w.spk.visible = true; w.spk.position.set(0, 0, 1.6); w.spk.scale.setScalar(1.25 + Math.sin(f * 1.5) * 0.015); w.cones.forEach((c) => c.scale.setScalar(1 + Math.sin(f * 1.9) * 0.06)); w.crown.visible = true; w.crown.position.set(0, 1.74, 1.6); w.crown.rotation.set(0, 0.3, -0.06); w.crown.scale.setScalar(1.15); sound(w, f, a, [0, 1.0, 2.2], 0, 2.0);
    const q = (i: number) => Math.sin(f * 1.9 + i) * 0.03;
    act(w.rhino, t, {x: -4.0 + q(0), z: -1.6, s: 1.0, ry: 0.55, eye: 1.2, big: 0.9, worry: 1, brow: 1, m: 0.5, pitch: 0.1}); act(w.hy[0], t, {x: 3.0 + q(1), z: -0.6, s: 1.05, ry: -0.5, eye: 1.2, big: 0.9, worry: 1, brow: 1, m: 0.45}); act(w.hy[1], t, {x: 4.8 + q(2), z: -1.8, s: 1.0, ry: -0.6, eye: 1.2, big: 0.9, worry: 1, brow: 1, m: 0.35, ph: 2});
    act(w.hippo, t, {x: 1.6 + q(3), z: -4.4, s: 1.0, ry: -0.2, eye: 1.2, big: 0.9, worry: 1, brow: 1, m: 0.2}); act(w.hy[2], t, {x: -2.1 + q(4), z: -3.6, s: 1.0, ry: 0.3, eye: 1.2, big: 0.9, worry: 1, brow: 1, m: 0.4, ph: 1});
    cam(w, [0, 2.4, 12.8 - f * 0.006], [0, 1.75, 0.6], 30, 1.4);
  }}><Bubble f={f} a={n} x={640} y={270} text="Arre suno, chai banau?" tail={190} /><Bubble f={f} a={n + 26} x={1390} y={330} text="Haan, do cup!" tail={-150} /></Stage3D>;
};
// ================= VERDICT =================
const End: Vis = ({f, sc}) => {
  const s = at(sc, 'शेर', 1, 40), h = at(sc, 'हाथी', 1, 55);
  return <Stage3D f={f} draw={(w, t) => {
    sit(w.A, t, {x: -3.0, z: 1.3, s: 1.4, ry: 0.4, yaw: 0.2, eye: 0.95, lx: 0.25, ly: 0.15, smile: 1, anger: 0.2, y: Math.sin(clamp((f - s) / 12) * Math.PI) * 0.3}); ele(w.E, t, {x: 3.2, z: -1.2, s: 0.98, ry: -0.42, yaw: -0.1, eye: 0.85, lx: -0.25, ly: -0.2, worry: -0.2, fan: 0.2, y: Math.sin(clamp((f - h) / 12) * Math.PI) * 0.3, tip: [-0.6, -1.3, 1.9], lift: 0.3});
    w.crown.visible = true; w.crown.position.set(0.15, 2.55 + Math.sin(t * 2.4) * 0.12, 2.0); w.crown.rotation.set(0.18, t * 1.3, 0); w.crown.scale.setScalar(1.7); buzz(w.bee, t, [0.2, 4.15, 1.6], 0.5, 0); w.whistle.visible = true;
    cam(w, [0, 2.7, 13.6], [0.1, 2.35, 0.4], 30, 1.4);
  }}><Pill f={f} at={s} x={420} y={880} text="SHER" c="#ffc23a" fs={92} /><Pill f={f} at={h} x={1330} y={880} text="HAATHI" c="#8fb4ff" fs={92} /></Stage3D>;
};
// ================= SECOND HALF OF THE SCENES (2026-12-28) =================
const night = (k: number) => `radial-gradient(ellipse at 50% 55%, rgba(10,8,40,${0.12 * k}) 20%, rgba(8,6,34,${0.8 * k}) 92%)`;
/** the five rivals shrink back from something on the left */
const scared = (i: number, f: number) => ({eye: 1.2, big: 0.9, worry: 1, brow: 1, m: 0.35 + 0.1 * Math.sin(f * 0.7 + i)});
const Tease: Vis = ({f, sc}) => {
  const a = at(sc, 'आवाज़', 1, 40), s = at(sc, 'आपने', 1, 110), k = ss(f, a - 4, a + 8);
  return <Stage3D f={f} over={night(k)} draw={(w, t) => {
    const j = (i: number) => k * Math.sin(f * 1.9 + i) * 0.035, bk = k * 0.55, ry = (b: number) => mix(b, -0.55, k);
    act(w.hy[0], t, {x: -2.6 + bk + j(0), z: 1.4, s: 1.05, ry: ry(0.2), ...(k > 0.3 ? scared(0, f) : {eye: 0.8, worry: -0.8, m: 0.4})});
    act(w.cr[0], t, {x: 0.75 + bk + j(1), z: 0.7, s: 0.85, ry: ry(0.05), ...(k > 0.3 ? scared(1, f) : {eye: 0.8, worry: -0.8, m: 0.25})});
    act(w.rhino, t, {x: 2.7 + bk + j(2), z: 0.2, s: 0.95, ry: ry(-0.2), ...(k > 0.3 ? scared(2, f) : {eye: 0.75, worry: -0.8})});
    act(w.hippo, t, {x: -1.3 + bk + j(3), z: -2.2, s: 1.0, ry: ry(0.1), ...(k > 0.3 ? scared(3, f) : {eye: 0.8, worry: -0.8, m: 0.1})});
    ele(w.E, t, {x: 3.6 + bk + j(4), z: -4.6, s: 0.88, ry: ry(-0.2), eye: k > 0.3 ? 1.2 : 0.8, big: k, worry: mix(-0.6, 1, k), brow: k, m: 0.4 * k, fan: 0.7 * k});
    if (f > a) sound(w, f, a, [-5.0, 2.3, 2.6], 1.35, 2.1);
    cam(w, [-0.2 - k * 0.6, 2.5, 13.6 - f * 0.004], [-0.5, 1.95, 0.4], 30, 1.4);
  }}><Big x={330} y={470} k={ss(f, a, a + 8) * (1 + 0.05 * Math.sin(f * 0.25))} text="?" fs={330} /><Pill f={f} at={s} x={960} y={890} text="Aapne Aaj Bhi Suni Hai!" c="#e0131f" fg="#fff" fs={72} /></Stage3D>;
};
const Boss: Vis = ({f, sc}) => {
  const m = at(sc, 'मादा', 1, 24), n = at(sc, 'नर', 1, 70), k = ss(f, m - 5, m + 5);
  return <Stage3D f={f} draw={(w, t) => {
    act(w.hy[0], t, {x: -1.9, z: 1.8, s: 1.32, ry: mix(-0.4, 0.22, k), pitch: -0.12 * k, eye: 0.6, worry: -0.45, brow: 0.6, m: f > m ? 0.25 + 0.15 * Math.sin(t * 6) : 0.05, y: Math.sin(clamp((f - m) / 12) * Math.PI) * 0.35}); rigWear(w, w.hy[0]);
    [0, 1, 2, 3, 4].forEach((i) => { const q = ss(f, n - 14 + i * 4, n - 4 + i * 4); if (q <= 0) return; act(w.hy[i + 1], t, {x: 0.9 + i * 1.12, z: 0.7 - i * 0.95, y: -2.2 * (1 - q), s: 0.86, ry: -0.75, pitch: 0.28, eye: 0.95, worry: 0.9, brow: 0.8, ly: 0.2, ph: i}); });
    cam(w, [0.1, 2.3, 12.2], [0.2, 1.7, 0.8], 30, 2.0);
  }}><Pill f={f} at={m} x={800} y={890} text="Madam Boss!" c="#e8265e" fg="#fff" fs={78} /><Pill f={f} at={n + 12} x={1400} y={300} text="Nar: Line Mein Peeche" c="#ffc23a" fs={58} /></Stage3D>;
};
const WhoStole: Vis = ({f, sc}) => {
  const u = at(sc, 'उल्टा', 1, 40), s = at(sc, 'शेर', 1, 80), q = at(sc, 'असली', 1, 100), k = ss(f, s - 12, s + 4), go = ss(f, u - 6, s - 12), away = ss(f, s + 4, s + 26);
  return <Stage3D f={f} draw={(w, t) => {
    act(w.hy[0], t, {x: -2.5, z: 1.2, s: 1.25, ry: 0.75, ...(k > 0.4 ? {...scared(0, f), m: 0.7} : {eye: 0.75, worry: 0.1, m: 0.15 + 0.15 * chomp(t), pitch: 0.12, yaw: -0.3 * go})}); rigWear(w, w.hy[0]);
    run(w.A, t, {x: mix(7.6, 3.0, go) + away * 0.1, z: 0.8, s: 1.1, ry: mix(-1.1, mix(-0.95, 0.35, away), go), pitch: 0.1 * (1 - away), eye: mix(0.55, 0.5, away), anger: 0.35, lx: -0.2, smile: 1, brow: 0.6, m: away > 0.5 ? 0.4 * chomp(t) : 0}, go > 0 && go < 1 ? 0.3 : 0, 0, 8);
    w.meat.visible = true; w.meat.position.set(mix(-0.35, 1.9, k) + away * 0.2, 0.52 + Math.sin(k * Math.PI) * 1.0, 2.8); w.meat.rotation.set(0.1, 0.35, 0.12 + k * 6.283); w.meat.scale.setScalar(1.05);
    cam(w, [0.2, 2.4, 12.4], [0.2, 1.75, 0.8], 30, 2.0);
  }}><Pill f={f} at={u} x={470} y={250} text="Shikar: Lakadbaggha" c="#ffc23a" fs={54} /><Pill f={f} at={s} x={1440} y={250} text="Daawat: Sher!" c="#e0131f" fg="#fff" fs={62} /><Big x={860} y={890} k={ss(f, q, q + 7)} text="CHOR KAUN?" fs={120} /></Stage3D>;
};
const NoJungle: Vis = ({f, sc}) => {
  const j = at(sc, 'घने', 1, 60), g = at(sc, 'घास', 1, 100), r = at(sc, 'गिर', 1, 130), up = ss(f, j - 12, j + 6), dn = ss(f, g - 8, g + 8), gi = ss(f, r - 6, r + 8), dense = up * (1 - dn);
  return <Stage3D f={f} over={`radial-gradient(ellipse at center, rgba(4,20,14,${0.1 * dense}) 20%, rgba(4,16,24,${mix(0.42, 0.72, dense)}) 95%)`} draw={(w, t) => {
    w.grove.visible = dense > 0 || gi > 0; w.trees.forEach((q, i) => { const only = [0, 1, 7, 8].includes(i) ? Math.max(dense, gi) : dense; q.visible = only > 0; q.position.y = -8 * (1 - only) - Math.sin(only * Math.PI) * 0.4; });
    const h = hops(f, g, g + 24, 2, 0.35); run(w.A, t, {x: 0, y: h.y, sq: h.sq, z: 1.2, s: 1.25, ry: mix(0.35, 0.15, dn), yaw: dense * Math.sin(t * 3) * 0.5, eye: mix(0.9, 1.15, dense), anger: -0.7 * dense, brow: 0.7 * dense, smile: dense > 0.4 ? -1 : 0.9, m: dn * (1 - gi) * 0.35}, 0); wear(w, w.A, LION_C, 1.05);
    cam(w, [0, 2.4, 13.4], [0, 2.1, 0.4], 30, 2.2);
  }}><Pill f={f} at={j} x={1530} y={300} text={f < g ? 'Ghana Jungle? Nahi!' : 'Ghaas Ka Maidan!'} c={f < g ? '#e0131f' : '#ffc23a'} fg={f < g ? '#fff' : '#2b1a10'} fs={60} /><Pill f={f} at={r} x={1440} y={890} text="Gir: Sookha Jungle" c="#7ee06a" fs={62} /></Stage3D>;
};
const Bite: Vis = ({f, sc}) => {
  const j = at(sc, 'ताक़तवर', 1, 24), b = at(sc, 'बंद', 1, 70), l = at(sc, 'ताला', 1, 85), sh = f < b, k = sh ? 0.35 + 0.6 * chomp(t0(f)) : 1 - ss(f, b, b + 4), lk = ss(f, l - 8, l);
  return <Stage3D f={f} draw={(w, t) => {
    act(w.cr[0], t, {x: -1.1, z: -0.4, s: 1.55, ry: 0.72, m: k, pitch: -0.42 * k, eye: 0.8, worry: -0.9, y: -Math.sin(clamp((f - b) / 8) * Math.PI) * 0.06}); w.S.updateMatrixWorld(true);
    if (lk > 0) { const p = w.cr[0].head.localToWorld(v3([-0.5, 0.02, 1.05])); w.lock.visible = true; w.lock.position.set(p.x, p.y + (1 - lk) * 3, p.z + 0.12); w.lock.rotation.set(0, 0.5, shk(f, l, 0.2, 14)); w.lock.scale.setScalar(1.25); }
    dust(w, f, b, 1.0, 1.6, 0, 0.7); cam(w, [1.4 + shk(f, b, 0.12, 14), 2.0, 10.6], [0.6, 1.25, 0.8], 30, 1.8);
  }}><Pill f={f} at={j} x={1420} y={290} text="Jabda No. 1" c="#ffc23a" fs={74} />{f >= b && <Big x={430} y={360} k={ss(f, b, b + 5) * (1 - ss(f, b + 34, b + 40))} text="KHATAAK!" fs={120} />}</Stage3D>;
};
const t0 = (f: number) => f / 30;
const WeakJaw: Vis = ({f, sc}) => {
  const c = at(sc, 'कम', 1, 60), h = at(sc, 'हाथों', 1, 90), n = at(sc, 'आप', 1, 110), k = ss(f, h - 20, h - 4);
  return <Stage3D f={f} draw={(w, t) => {
    const tug = k * Math.sin(t * 13) * 0.04; act(w.cr[0], t, {x: -2.6 + tug, z: 1.0, s: 1.4, ry: 1.15, yaw: tug, m: k > 0.5 ? 0.02 + 0.03 * Math.abs(Math.sin(t * 9)) : 0.3 + 0.2 * Math.sin(t * 3), pitch: k > 0.5 ? 0 : -0.1, eye: mix(0.75, 1.15, k), big: k * 0.6, worry: mix(-0.6, 0.9, k), brow: k});
    w.S.updateMatrixWorld(true); const p = w.cr[0].head.localToWorld(v3([0, 0, 1.75])); farmer(w.man, t, mix(7.5, p.x + 0.62, k), p.z - 0.1, 1.3, mix(-1.57, -1.25, k), 0, 1); w.man.root.position.y = -0.5 * k; w.man.arms.forEach((a) => { a.a.rotation.x = -0.5 * k - 0.1; a.b.rotation.x = -0.4 * k; });
    cam(w, [0.4, 2.5, 12.2], [0.3, 1.6, 0.8], 30, 1.8);
  }}><Pill f={f} at={c} x={470} y={300} text="Kholne Ka Zor: Kam!" c="#ffc23a" fs={58} /><Pill f={f} at={n} x={960} y={890} text="Aap Mat Karna!" c="#e0131f" fg="#fff" fs={78} /></Stage3D>;
};
const Rumble: Vis = ({f, sc}) => {
  const h = at(sc, 'हिलने', 1, 50), s = at(sc, 'निकला', 1, 80), k = ss(f, h - 4, h + 6), up = ss(f, s - 4, s + 18);
  return <Stage3D f={f} draw={(w, t) => {
    wet(w); const q = k * (1 - up * 0.6) * Math.sin(f * 1.7) * 0.05;
    act(w.cr[0], t, {x: -1.9 + q, z: 3.0, y: -0.42 + q, s: 1.15, ry: 0.35 - 0.25 * up, yaw: 0.6 * up, ...(k > 0.4 ? scared(0, f) : {eye: 0.55, worry: -0.3, m: 0.12, roll: 0.05 * Math.sin(t * 2)})}); rigWear(w, w.cr[0], -0.12 + q * 3);
    if (up > 0) { act(w.hippo, t, {x: 2.0, z: 2.4, y: mix(-3.4, -1.0, up), s: 1.25, ry: -0.45, eye: 0.85, worry: -0.5, brow: 0.2}); splash(w, f, s, 1.6, 3.6, 1.1); }
    ripple(w, t * (1 + k), -1.6, 4.4, 1.0, 0, 2); ripple(w, t * (1 + k), 1.5, 3.9, 0.6 + k * 1.2, 2, 3);
    cam(w, [k * (1 - up) * Math.sin(f * 1.3) * 0.05, 2.7, 13.2], [0.1, 1.3, 1], 30, 3.0);
  }}><Pill f={f} at={s + 10} x={1440} y={300} text="Kaun Hai Ye?!" c="#fffdf6" fs={64} /></Stage3D>;
};
const Hippo: Vis = ({f, sc}) => {
  const a = at(sc, 'आलू', 1, 40), g = at(sc, 'घास', 1, 60), r = at(sc, 'ग़ुस्सा', 1, 80), rg = ss(f, r - 2, r + 5), al = ss(f, a - 6, a + 4) * (1 - ss(f, g - 8, g)), ch = f >= g - 8 && f < r - 2;
  return <Stage3D f={f} over={`radial-gradient(ellipse at center, transparent 45%, rgba(${mix(16, 190, rg)},8,${mix(24, 10, rg)},${mix(0.42, 0.6, rg)}))`} draw={(w, t) => {
    act(w.hippo, t, {x: mix(-1.7, 0, Math.max(rg, ch ? 1 : 0)), z: 0.8, s: 1.25 + rg * 0.12, ry: mix(0.5, 0.18, rg), eye: rg > 0.5 ? 0.9 : ch ? 0.5 : 1.0, worry: mix(0.35, -1, rg), brow: 0.4 * (1 - rg), m: rg > 0 ? rg * (0.9 + 0.1 * Math.sin(t * 30)) : ch ? 0.08 + 0.14 * chomp(t) : 0.02, pitch: -0.45 * rg, yaw: ch ? 0.12 * Math.sin(t * 7) : 0, roll: shk(f, r, 0.06, 24)});
    if (al > 0) { w.aloo.visible = true; w.aloo.position.set(3.0, Math.sin(al * Math.PI) * 0.25, 1.5); w.aloo.scale.set(1.75 * al, 1.45 * al, 1.45 * al); w.aloo.rotation.set(0, 0.25 + 0.12 * Math.sin(t * 3), 0.12 * Math.sin(t * 4)); }
    if (ch) { w.tuft.visible = true; w.tuft.position.copy(spot(w, w.hippo, [0.02, -0.32, 1.36])); w.tuft.scale.setScalar(1.25); w.tuft.rotation.z = Math.sin(t * 7) * 0.1; }
    if (rg > 0.4) sound(w, f, r, [0.3, 2.4, 3.2], 0.15, 2.0, '#ff7a3a');
    cam(w, [shk(f, r, 0.14, 26), 2.7, mix(12.6, 11.6, rg)], [0.3, 1.8, 0.6], 30, 2.0);
  }}>{f < g - 4 && <Pill f={f} at={a} x={1440} y={300} text="Aloo Jaisa!" c="#ffc23a" fs={70} />}<Pill f={f} at={r + 6} x={1470} y={860} text="Baap Re Baap!" c="#e0131f" fg="#fff" fs={78} /></Stage3D>;
};
const HippoKing: Vis = ({f, sc}) => {
  const c = at(sc, 'ताज', 1, 12), b = at(sc, 'भाई', 1, 50), k = ss(f, c - 4, c + 14);
  return <Stage3D f={f} draw={(w, t) => {
    wet(w); const h = Math.sin(clamp((f - c - 14) / 12) * Math.PI) * 0.18;
    act(w.hippo, t, {x: -2.0, y: -0.75 + h, z: 1.8, s: 1.25, ry: 0.42, pitch: -0.12 * k, eye: mix(0.9, 0.6, k), worry: -0.3, brow: 0.3, m: 0.06}); ripple(w, t, -1.5, 3.6, 1.7);
    act(w.cr[0], t, {x: 3.0 + 0.5 * ss(f, b + 6, b + 40), z: 3.0, y: -0.42, s: 1.0, ry: -0.6, eye: 1.1, worry: 0.9, brow: 0.8, m: f > b ? 0.35 * chomp(t) : 0.05, pitch: 0.1}); ripple(w, t, 2.5, 4.2, 0.9, 3, 2);
    const p = spot(w, w.cr[0], w.cr[0].crown), q = spot(w, w.hippo, w.hippo.crown); if (k <= 0) rigWear(w, w.cr[0]); else if (k < 1) toss(w, p, q, k, 0.75, 1.3, 1.2); else rigWear(w, w.hippo);
    cam(w, [0, 2.7, 13.0], [0.1, 1.55, 1], 30, 2.8);
  }}><Bubble f={f} a={b} x={1390} y={390} text="Bhai, tum hi rakho!" tail={60} fs={60} /></Stage3D>;
};
const Sun: Vis = ({f, sc}) => {
  const d = at(sc, 'धूप', 1, 20), p = at(sc, 'पानी', 1, 60), c = at(sc, 'ताज', 1, 80), go = ss(f, p - 26, p + 4), dn = ss(f, p - 4, p + 14), fall = ss(f, p - 20, p - 4), hot = ss(f, d - 10, d) * (1 - dn);
  return <Stage3D f={f} over={`radial-gradient(circle at 78% 13%, rgba(255,214,90,${0.95 * hot}) 0 5.5%, rgba(255,140,30,${0.5 * hot}) 7%, rgba(255,90,10,${0.16 * hot}) 26%, transparent 46%), radial-gradient(ellipse at center, transparent 55%, rgba(40,8,10,.42))`} draw={(w, t) => {
    wet(w); act(w.hippo, t, {x: mix(-0.6, -2.4, go), z: mix(-1.2, 3.0, go), y: -1.05 * dn, s: 1.1, ry: mix(0.35, 0.1, go), walk: go > 0 && go < 1 ? 0.55 : 0, ws: 13, eye: mix(0.55, 1.0, dn), worry: mix(1, 0.2, dn), brow: 0.7, m: hot * (0.25 + 0.15 * Math.sin(t * 12)), pitch: 0.12 * hot, roll: 0.05 * Math.sin(t * 5) * hot});
    if (hot > 0.2 && go < 0.5) { const q = spot(w, w.hippo, [0, 0.6, 0.6]); w.drops.slice(0, 10).forEach((o, i) => { const k = (t * 0.9 + i * 0.37) % 1, sd = i % 2 ? 1 : -1; o.visible = true; o.position.set(q.x + sd * (0.6 + k * 0.55), q.y + 0.25 + Math.sin(k * 3) * 0.3 - k * 1.2, q.z + 0.4); o.scale.set(0.07, 0.11, 0.07); }); } else splash(w, f, p, -2.4, 3.4, 1.2);
    const a = spot(w, w.hippo, w.hippo.crown); if (fall <= 0) rigWear(w, w.hippo); else if (fall < 1) toss(w, a, v3([1.6, 0.1, 0.35]), fall, 1.15, 0.8, 0.8); else ground(w, 1.6, 0.1 + Math.sin(clamp((f - c) / 14) * Math.PI) * 0.35, 0.35, 0.8);
    if (dn > 0.3) ripple(w, t, -2.4, 4.0, 1.5); cam(w, [0, 2.7, 13.2], [0.2, 1.75, 0], 30, 0.8);
  }}><Pill f={f} at={d} x={420} y={300} text="Uff, Garmi!" c="#ffc23a" fs={72} /></Stage3D>;
};
const Horn: Vis = ({f, sc}) => {
  const d = at(sc, 'डेढ़', 1, 30), l = at(sc, 'शेर', 1, 70), k = ss(f, d - 8, d + 4), bk = ss(f, l, l + 26);
  return <Stage3D f={f} draw={(w, t) => {
    act(w.rhino, t, {x: -2.0, z: 0.8, s: 1.18, ry: 0.95, pitch: -0.05, eye: 0.7, worry: -0.7, m: 0.04}); rigWear(w, w.rhino, 0.05); w.S.updateMatrixWorld(true);
    if (k > 0) { const p = w.rhino.head.localToWorld(v3([0, -0.02, 1.62])); w.ruler.visible = true; w.ruler.position.set(p.x + 0.45, p.y, p.z + 0.25); w.ruler.rotation.set(0, 0, 0.05); w.ruler.scale.set(1.6, 2.45 * k, 1.6); }
    run(w.A, t, {x: 3.9 + bk * 0.9, z: -0.4 - bk * 1.0, s: 1.05, ry: -0.7, eye: 1.15, big: 0.5, anger: -0.9, brow: 1, smile: -1, ear: 0.5 * bk}, bk > 0 && bk < 1 ? 0.35 : 0, 0, 9);
    cam(w, [0.2, 2.6, 12.8], [0.2, 2.05, 0.6], 30, 1.8);
  }}><Pill f={f} at={d} x={1130} y={890} text="1.5 Meter Tak!" c="#e0131f" fg="#fff" fs={76} /><Bubble f={f} a={l + 10} x={1540} y={450} text="Main chala!" tail={-10} fs={50} /></Stage3D>;
};
const Shadow: Vis = ({f, sc}) => {
  const s = at(sc, 'सूरज', 1, 70), e = at(sc, 'हाथी', 1, 100), dk = ss(f, s - 6, s + 10) * (1 - 0.35 * ss(f, s + 24, e - 6)) * (1 - 0.75 * ss(f, e - 4, e + 12)), up = ss(f, s - 10, e + 4), st = ss(f, s - 4, s + 6);
  return <Stage3D f={f} over={`linear-gradient(180deg, rgba(8,8,44,${0.72 * dk}), rgba(8,8,40,${0.5 * dk})), radial-gradient(ellipse at center, transparent 55%, rgba(16,8,24,.42))`} draw={(w, t) => {
    ele(w.E, t, {x: 0.2, z: mix(-13, -3.4, up), y: mix(-1.0, 0, up) + Math.abs(Math.sin(t * 5)) * 0.12 * (up < 1 && up > 0 ? 1 : 0), s: 1.42, eye: 0.7, worry: -0.9, fan: 0.75, m: f > e ? 0.5 : 0.05, lift: ss(f, e - 4, e + 6), tip: f > e - 4 ? [0.6, 0.9, 2.3] : undefined}); w.E.root.visible = up > 0;
    const a = (i: number) => (st > 0.4 ? scared(i, f) : {eye: 0.9}); act(w.hy[0], t, {x: -3.5, z: 1.6, s: 0.92, ry: 0.35, ...a(0)}); act(w.rhino, t, {x: 3.6, z: 1.2, s: 0.86, ry: -0.35, ...a(1)}); rigWear(w, w.rhino, 0.05); act(w.cr[0], t, {x: -1.4, z: 2.6, s: 0.7, ry: 0.2, ...a(2)}); act(w.hippo, t, {x: 5.4, z: -0.6, s: 0.8, ry: -0.5, ...a(3)}); sit(w.A, t, {x: -5.6, z: -0.8, s: 0.95, ry: 0.5, eye: 1.0 + 0.2 * st, big: st, anger: -st, brow: st, m: 0.5 * st, ear: 0.5 * st});
    dust(w, f, e, 0.2, -1, 0, 2); cam(w, [shk(f, e, 0.12, 24), 1.7, 14.6], [0, 2.95, 0], 32, 0.6);
  }} />;
};
const Weigh: Vis = ({f, sc}) => {
  const c = at(sc, 'चार', 1, 40), e = at(sc, 'आज', 1, 80), tilt = 0.17 * (1 - [0, 1, 2, 3, 4].reduce((q, i) => q + ss(f, c + i * 7, c + 5 + i * 7), 0) / 5);
  return <Stage3D f={f} draw={(w, t) => {
    w.saw.visible = true; w.saw.position.set(0, 0, 0); w.plank.rotation.z = tilt; const y = (x: number) => 1.1 + Math.sin(tilt) * x;
    ele(w.E, t, {x: -3.5, y: y(-3.5), z: -0.4, s: 0.68, ry: 0.42, eye: f > c + 30 ? 1.1 : 0.7, lx: 0.3, worry: -0.4, fan: 0.3, lift: 0.4, tip: [0.4, -0.6, 2.2]});
    w.cars.forEach((g, i) => { const k = clamp((f - c - i * 7 + 8) / 12), row = i < 2 ? 0 : i < 4 ? 1 : 2, x = [2.4, 4.4, 2.75, 4.1, 3.4][i]; g.visible = k > 0; g.position.set(x, y(x) + row * 0.98 + (1 - k * k) * 6, 0.1); g.rotation.set(0, i % 2 ? 0.08 : -0.06, tilt); g.scale.setScalar(1.05); });
    cam(w, [0, 2.8, 14.8], [0, 2.35, 0], 30, 0.6);
  }}><Pill f={f} at={at(sc, 'टन', 1, 10)} x={860} y={430} text="6 TON!" c="#e0131f" fg="#fff" fs={88} />{f > e && <Pill f={f} at={e} x={1330} y={890} text="Zameen Par Sabse Bada!" c="#ffc23a" fs={66} />}</Stage3D>;
};
const score = (f: number, a: number, n: number) => Math.round(n * ss(f, a - 24, a));
const Seventy: Vis = ({f, sc}) => {
  const a = at(sc, 'इकहत्तर', 1, 90), h = at(sc, 'हटना', 1, 105), k = ss(f, h - 8, h + 22), face = ss(f, 0, 20);
  return <Stage3D f={f} draw={(w, t) => {
    ele(w.E, t, {x: -3.0 + k * 0.7, z: -0.6, s: 0.86, ry: 1.0, yaw: -0.35, eye: 0.65, worry: -0.9, fan: 0.4 + 0.5 * k, m: 0.3 * k, lift: 0.5, tip: [0.2, -0.4, 2.3]});
    act(w.rhino, t, {x: 3.1 + k * 1.4, z: 0.4, s: 0.98, ry: mix(-0.95, -0.8, face), pitch: 0.18 * (1 - k), eye: mix(0.7, 1.15, k), worry: mix(-0.9, 0.9, k), brow: k, walk: k > 0 && k < 1 ? 0.4 : 0, ws: 11, m: 0.15 * k}); rigWear(w, w.rhino, 0.05);
    buzz(w.bee, t, [0.4, 3.75, 1.0], 0.45, 0); w.whistle.visible = true; dust(w, f, h, 3.4, 0.8, 1, 0.8); cam(w, [0, 2.5, 13.8], [0.1, 2.05, 0], 30, 1.0);
  }}>{f > a - 24 && <Big x={960} y={850} k={ss(f, a - 24, a - 16)} text={`${score(f, a, 71)} / 100`} fs={150} />}</Stage3D>;
};
const Mummy: Vis = ({f, sc}) => {
  const a = at(sc, 'चौरानवे', 1, 60), m = at(sc, 'मम्मी', 1, 110), k = ss(f, a - 6, a + 24);
  return <Stage3D f={f} draw={(w, t) => {
    ele(w.E, t, {x: -1.5, z: -0.8, s: 0.92, ry: 0.25, eye: f > m ? 0.6 : 0.72, worry: f > m ? -0.2 : -0.9, fan: 0.75, pitch: -0.05, y: Math.sin(clamp((f - m) / 12) * Math.PI) * 0.3}); w.bow.visible = true; w.bow.position.copy(spot(w, w.E, [0, 1.12, 0.35])); w.E.head.getWorldQuaternion(w.bow.quaternion); w.bow.scale.setScalar(1.35);
    ele(w.E2, t + 0.7, {x: -4.2, z: 1.0, s: 0.4, ry: 0.45, eye: 1.05, fan: 0.4 + 0.3 * Math.sin(t * 5), m: 0.3 * chomp(t), lift: 0.8, tip: [0.3, 0.3, 2.2]});
    act(w.rhino, t, {x: 3.4 + k * 1.4 + ss(f, a + 14, a + 60) * 6, z: 0.6 - k * 0.8, s: 0.92, ry: mix(-0.8, 0.9, k), ...scared(0, f), walk: f > a - 6 && f < a + 60 ? 0.7 : 0, ws: 15}); rigWear(w, w.rhino, 0.05); dust(w, f, a, 3.0, 0.8, 1.4);
    cam(w, [0, 2.5, 13.8], [0, 2.2, 0], 30, 0.6);
  }}>{f > a - 24 && f < m && <Big x={1380} y={850} k={ss(f, a - 24, a - 16)} text={`${score(f, a, 94)} / 100`} fs={140} />}<Pill f={f} at={m} x={1260} y={870} text="Mummy Hi Boss!" c="#e8265e" fg="#fff" fs={92} /></Stage3D>;
};
const Wait: Vis = ({f, sc}) => {
  const r = at(sc, 'रुको', 1, 60), y = at(sc, 'याद', 1, 70), k = ss(f, r - 2, r + 4), b = ss(f, y - 6, y + 14);
  return <Stage3D f={f} over={night(0.35 * k)} draw={(w, t) => {
    const T0 = f < r ? t : r / 30; ele(w.E, T0, {x: mix(0, 1.7, b), z: -1.2, s: 0.95, eye: k > 0.5 ? 1.0 : 0.55, lx: -0.3 * b, worry: k > 0.5 ? 0.2 : -0.3, fan: 0.3 + 0.2 * Math.sin(T0 * 4), y: Math.abs(Math.sin(T0 * 4)) * 0.18 * (1 - k), m: 0.35 * (1 - k), lift: 1 - k, tip: k < 0.5 ? [0.7, 0.9, 2.2] : undefined}); wear(w, w.E, ELE_C, 1.45);
    if (b > 0) { buzz(w.bee, t, [mix(-7, -2.3, b), mix(3.8, 2.4, b), 4.4], 1.35, 0.45, 0.25); w.whistle.visible = true; }
    cam(w, [shk(f, r, 0.1, 16), 2.7, 14.2], [0, 2.45, 0], 30, mix(0.4, 3.4, b));
  }}>{f >= r && <Big x={960} y={870} k={ss(f, r, r + 5) * (1 - ss(f, y + 6, y + 12))} text="RUKO!" fs={190} c="#ff4a3a" />}<Pill f={f} at={y + 16} x={720} y={880} text="Referee Bhinnu!" c="#ffc23a" fs={70} /></Stage3D>;
};
const BeeTrue: Vis = ({f, sc}) => {
  const b = at(sc, 'भाग', 1, 60), h = at(sc, 'छत्ते', 1, 110), k = ss(f, b - 14, b), sw = ss(f, h - 34, h - 14), go = clamp((f - b + 8) / 60);
  return <Stage3D f={f} draw={(w, t) => {
    if (sw < 0.5) { // the herd runs from the sound alone
      ele(w.E, t, {x: 0.4 + go * 10, z: -1.4, s: 0.86, ry: mix(-0.3, 1.25, k), eye: 1.2, big: k, worry: k, brow: k, m: 0.8 * k, fan: 0.8 * k, y: Math.abs(Math.sin(t * 9)) * 0.22 * k, lift: k, tip: k > 0.4 ? [0.4, 0.8, 2.2] : undefined}); ele(w.E2, t + 0.3, {x: 3.6 + go * 10, z: -4.6, s: 0.78, ry: mix(-0.4, 1.25, k), eye: 1.2, worry: k, brow: k, m: 0.7 * k, fan: 0.8 * k, y: Math.abs(Math.sin(t * 9 + 1)) * 0.22 * k});
      w.spk.visible = true; w.spk.position.set(-3.9, 0, 1.4); w.spk.rotation.y = 0.45; w.spk.scale.setScalar(1.15); sound(w, f, 6, [-3.6, 1.0, 2.1], 0.6, 1.6); dust(w, f, b, 1, -0.6, 2.4, 1.3);
    } else { w.fence.visible = w.corn.visible = true; w.fence.position.set(0, 0, 0.9); w.corn.position.set(0, 0, -0.6); farmer(w.man, t, -3.1, 2.2, 1.05, 0.35, 1); w.bees.forEach((q, i) => buzz(q, t, [-1.0 + i * 1.7 + Math.sin(t * 1.3 + i * 2) * 0.6, 1.5 + Math.cos(t * 1.7 + i) * 0.5, 2.0], 0.4, i % 2 ? -0.5 : 0.5, 0, i)); ele(w.E, t, {x: 2.8, z: -5.4, s: 0.85, ry: -0.35, eye: 1.0, worry: 0.8, brow: 0.6, lx: -0.2}); }
    cam(w, sw < 0.5 ? [0, 2.6, 14.2] : [0, 2.5, 12.8], sw < 0.5 ? [0.2, 2.15, 0] : [0, 1.85, 0.5], 30, 0.8);
  }}>{sw < 0.5 ? <Pill f={f} at={at(sc, 'आवाज़', 1, 40)} x={470} y={360} text="Sirf Awaaz!" c="#ffc23a" fs={72} /> : <Pill f={f} at={h} x={1250} y={880} text="Chhatton Ki Deewar!" c="#ffc23a" fs={70} />}</Stage3D>;
};
const Ground: Vis = ({f, sc}) => {
  const a = at(sc, 'आवाज़', 1, 70), k = ss(f, a - 6, a + 8);
  return <Stage3D f={f} over={night(0.45 + 0.55 * k)} draw={(w, t) => {
    ground(w, 0, 0.12, 3.6, 1.9, 0.22); w.crown.rotation.y = 0.5 + t * 0.12;
    act(w.hy[0], t, {x: -3.3, z: -1.0, s: 1.05, ry: 0.5, ly: -0.2, eye: 1.0, worry: 0.7, yaw: 0.4 * Math.sin(t * 1.5)}); act(w.hippo, t, {x: 3.6, z: -1.8, s: 1.0, ry: -0.45, ly: -0.2, eye: 1.0, worry: 0.7}); act(w.rhino, t, {x: -0.9, z: -3.8, s: 1.0, ry: 0.1, ly: -0.2, eye: 1.0, worry: 0.7}); run(w.A, t, {x: 1.2, z: -2.0, s: 1.0, ry: -0.1, ly: -0.2, eye: 1.0, anger: -0.7, brow: 0.7, smile: -1}, 0);
    if (f > a) sound(w, f, a, [0, 0.9, 3.0], 0, 2.6); cam(w, [0, 1.75, 12.0 - f * 0.006], [0, 1.45, 1], 30, 3.4);
  }}><Pill f={f} at={at(sc, 'उठाने', 1, 30)} x={1450} y={330} text="Koi Nahi Uthata!" c="#fffdf6" fs={60} />{f > a && <Big x={420} y={420} k={ss(f, a, a + 8) * (1 + 0.05 * Math.sin(f * 0.25))} text="?" fs={280} />}</Stage3D>;
};
const Speaker: Vis = ({f, sc}) => {
  const s = at(sc, 'स्पीकर', 1, 40), p = at(sc, 'बजाई', 1, 70), W4: [number, string, string, string][] = [[at(sc, 'शेर', 1, 60), 'Sher', '#ffc23a', '#2b1a10'], [at(sc, 'कुत्तों', 1, 80), 'Kutte', '#7ec8ff', '#10253a'], [at(sc, 'बंदूक', 1, 95), 'Banduk', '#ff6a4a', '#2b0f0a'], [at(sc, 'एक', 1, 115), '? ? ?', '#e0131f', '#fff']], sh = ss(f, s - 10, s + 2), run2 = ss(f, s + 4, p - 6);
  return <Stage3D f={f} draw={(w, t) => {
    w.spk.visible = sh > 0; w.spk.position.set(-1.6, -1.8 * (1 - sh), 1.7); w.spk.rotation.y = 0.12; w.spk.scale.setScalar(1.35 + (f > p ? Math.sin(f * 1.5) * 0.015 : 0)); w.cones.forEach((c) => c.scale.setScalar(1 + (f > p ? Math.sin(f * 1.9) * 0.06 : 0)));
    w.bush.visible = true; w.bush.position.set(-3.5, 0, 1.3); w.bush.scale.setScalar(1.45); w.shot.visible = true; w.shot.position.set(0.6, 0, 0.6); w.shot.rotation.y = 0.3; w.shot.scale.setScalar(1.25);
    farmer(w.man, t, mix(-0.2, -3.6, run2), mix(0.6, -0.1, run2), 1.15, mix(0.2, 0.35, run2), 0, 1 - run2); if (f > p) sound(w, f, p, [-1.5, 1.2, 2.4], 0.2, 1.7);
    cam(w, [-0.2, 2.4, 13.0], [0.35, 1.75, 0.8], 30, 2.0);
  }}>{W4.map(([a, x, c, fg], i) => <Pill key={i} f={f} at={a} x={1500} y={290 + i * 150} text={x} c={c} fg={fg} fs={i === 3 ? 92 : 72} />)}</Stage3D>;
};
const Smash: Vis = ({f, sc}) => {
  const h = at(sc, 'तोड़', 1, 80), g = at(sc, 'ग़ुस्सा', 1, 45), hit = f >= h, k = ss(f, h - 10, h), q = clamp((f - h) / 26), an = ss(f, g - 6, g + 4);
  return <Stage3D f={f} draw={(w, t) => {
    ele(w.E, t, {x: -1.9, z: -1.2, s: 0.98, ry: 0.42, eye: mix(0.9, 0.75, an), worry: mix(0, -1, an), fan: 0.8 * an, m: an * (0.5 + 0.2 * Math.sin(t * 20)), pitch: mix(-0.12 * an, 0.25, k), lift: mix(an, 0.5, k), tip: [mix(0.3, 1.0, k), mix(0.9, -1.5, k), mix(2.0, 2.6, k)], y: Math.sin(clamp((f - h + 12) / 14) * Math.PI) * 0.4});
    w.spk.visible = true; w.spk.position.set(1.5, 0, 1.6); w.spk.rotation.set(0, -0.2, hit ? 0.12 : 0); w.spk.scale.set(hit ? 1.7 : 1.3, hit ? 0.42 : 1.3, hit ? 1.6 : 1.3); if (!hit) sound(w, f, 4, [1.4, 1.1, 2.3], -0.2, 1.4);
    w.shot.visible = true; w.shot.position.set(3.7 + q * 1.3, Math.sin(q * Math.PI) * 1.6, 1.2); w.shot.rotation.set(0, -0.3, -q * 7.6); w.shot.scale.setScalar(1.3); if (q >= 1) { w.shot.position.y = 0.35; w.shot.rotation.z = -1.4; }
    if (hit) w.stars.forEach((s, i) => { const a = i * 1.257 + 0.6; s.visible = q < 1; s.position.set(1.8 + Math.cos(a) * q * 2.6, 1.0 + Math.sin(a) * q * 1.6 + q * 0.5, 2.4); s.rotation.set(0, t * 4, q * 5); s.scale.setScalar(0.2 * (1 - q * 0.5)); }); dust(w, f, h, 1.8, 2.2, 0, 1.2);
    cam(w, [shk(f, h, 0.2, 24), 2.6, 13.8], [0.2, 2.1, 0.2], 30, 1.4);
  }}>{hit && <Big x={1370} y={350} k={ss(f, h, h + 5)} text="DHADAAM!" fs={140} c="#ff5a3a" />}</Stage3D>;
};
const RunAll: Vis = ({f, sc}) => {
  const n = at(sc, 'अठारह', 1, 50), d = at(sc, 'डरे', 1, 80), g = ss(f, d - 6, d + 4), go = clamp((f - d) / 95), ws = 15;
  return <Stage3D f={f} draw={(w, t) => {
    w.spk.visible = true; w.spk.position.set(-4.7, 0, 1.6); w.spk.rotation.y = 0.5; w.spk.scale.setScalar(1.15); if (f > 6) sound(w, f, 6, [-4.3, 1.1, 2.3], 0.8, 1.5);
    const o = (i: number, x: number, z: number, sp: number) => ({x: x + go * sp, z, ry: mix(-0.35, 1.2, g), yaw: -0.5 * g, walk: g * 0.75, ws, ph: i * 1.7, ...(f > n - 10 || g > 0 ? scared(i, f) : {eye: 0.95})});
    act(w.giraffe, t, {...o(0, 1.7, -2.4, 2.6), s: 0.92}); act(w.zebra, t, {...o(1, -1.6, 0.6, 3.2), s: 1.05}); act(w.leo, t, {...o(2, 1.2, 1.9, 2.6), s: 1.05}); act(w.rhino, t, {...o(3, 4.0, -0.6, 2.4), s: 0.85}); if (g > 0) trail(w, t, 1 + go * 3, 0.4);
    cam(w, [0, 2.6, 14.4], [0, 2.3, 0], 30, 0.8);
  }}><Big x={480} y={360} k={ss(f, n, n + 6)} text="18 / 19" fs={150} /></Stage3D>;
};
const Verdict: Vis = ({f, sc}) => {
  const i = at(sc, 'इंसान', 1, 50), h = at(sc, 'हाथी', 1, 80), a = ss(f, i - 8, i + 4), b = ss(f, h - 8, h + 4);
  return <Stage3D f={f} draw={(w, t) => {
    buzz(w.bee, t, [0, 3.05, 2.2], 1.0, 0); w.whistle.visible = true; ground(w, 0, 0.12, 2.4, 1.35, 0.1); w.crown.rotation.y = t * 0.5;
    if (a > 0) farmer(w.man, t, -3.5, 1.2, 1.5, 0.3, 1 - b); w.man.root.position.y -= 3.6 * (1 - a);
    if (b > 0) ele(w.E, t, {x: 3.5, z: -1.4, y: -5 * (1 - b), s: 0.88, ry: -0.4, eye: 0.7, worry: -0.3, fan: 0.4, m: 0.4, lift: 1, tip: [-0.4, 1.0, 2.1]});
    cam(w, [0, 2.6, 13.4], [0, 2.1, 0.4], 30, 1.8);
  }}><Pill f={f} at={i} x={440} y={890} text="Darr Ka Raja" c="#e0131f" fg="#fff" fs={76} /><Pill f={f} at={h} x={1440} y={890} text="Taaqat Ka Raja" c="#8fb4ff" fs={76} /></Stage3D>;
};
const StyleKing: Vis = ({f, sc}) => {
  const m = at(sc, 'मशहूर', 1, 50), s = at(sc, 'स्टाइल', 1, 75), wake = f >= m - 8, k = ss(f, s - 8, s);
  return <Stage3D f={f} over={wake && Math.floor((f - m) / 7) % 3 === 0 && f < s - 8 ? 'radial-gradient(circle at 18% 40%, rgba(255,240,200,.5), transparent 22%), radial-gradient(circle at 84% 34%, rgba(255,240,200,.5), transparent 20%)' : undefined} draw={(w, t) => {
    if (!wake) run(w.A, t, {x: 0, z: 1.4, s: 1.35, ry: 0.6, eye: 0, pitch: 0.3 + Math.sin(t * 1.6) * 0.03, roll: 0.14, m: 0.12 + 0.1 * Math.sin(t * 1.6)}, 0, 1);
    else { sit(w.A, t, {x: 0, z: 1.2, s: 1.36, ry: 0.1 + 0.25 * Math.sin(t * 2) * (1 - k), roll: 0.07 * Math.sin(t * 3.2), pitch: -0.12, eye: 0.85, anger: 0.25, smile: 1, puff: 0.5 + 0.3 * Math.sin(t * 5), swing: 0.08 * Math.sin(t * 5), shades: k, y: Math.sin(clamp((f - m + 8) / 12) * Math.PI) * 0.5});
      [[-3.7, 1.0, 0.7], [3.7, 1.0, -0.7]].forEach(([x, z, ry], i) => act(w.hy[i], t, {x, z, ry, s: 1.0, eye: 1.1, worry: 0.4, brow: 0.8, m: 0.5 * chomp(t + i), y: Math.abs(Math.sin(t * 6 + i)) * 0.2, ph: i}));
      if (f >= s) w.stars.forEach((q, i) => { const a = i * 1.257 + t * 0.8; q.visible = true; q.position.set(Math.cos(a) * 2.5, 2.7 + Math.sin(a) * 1.3, 1.0 + Math.sin(a * 2) * 0.3); q.rotation.y = t * 3; q.scale.setScalar(0.17); }); }
    cam(w, [0, 2.6, 12.6], [0, 2.1, 0.8], 30, 2.2);
  }}><Pill f={f} at={m} x={960} y={890} text="Sabse Mashhoor!" c="#ffc23a" fs={80} /></Stage3D>;
};
/** 1280x720 thumbnail */
export const JungleThumb: React.FC<{top?: string; big?: string}> = ({top = 'Jungle Ka', big = 'ASLI RAJA?'}) => (
  <AbsoluteFill style={{overflow: 'hidden'}}><div style={{width: W, height: H, transform: 'scale(0.6667)', transformOrigin: '0 0', position: 'absolute'}}>
    <Stage3D f={20} draw={(w, t) => {
      sit(w.A, t, {x: 1.35, z: 3.0, s: 1.3, ry: -0.08, eye: 1.2, big: 1, lx: 0.3, ly: 0.12, anger: -1, brow: 1, m: 0.55, ear: 0.6, puff: 0.5}); wear(w, w.A, LION_C, 1.15);
      ele(w.E, t, {x: 4.3, z: -2.2, s: 1.12, ry: -0.42, eye: 0.7, worry: -1, fan: 0.6, m: 0.5, lift: 0.7, tip: [-0.9, 0.2, 2.2]}); act(w.hy[0], t, {x: 4.0, z: 2.9, s: 1.0, ry: -0.6, eye: 0.85, worry: -0.9, m: 0.8}); act(w.hippo, t, {x: -2.7, z: 0.4, s: 1.2, ry: 0.5, eye: 0.85, worry: -1, m: 0.7, pitch: -0.25});
      buzz(w.bee, t, [-0.35, 2.5, 3.6], 0.42, 0.5); cam(w, [0, 2.7, 13.0], [0, 2.35, 1], 30, 3.0);
    }} />
    <Big x={400} y={130} k={1} text={top} fs={120} c="#ffffff" /><Big x={540} y={300} k={1} text={big} fs={178} />
  </div></AbsoluteFill>
);
export const JUNGLE_VISUALS: Record<string, Vis> = {jr_hook: Hook, jr_enemies: Enemies, jr_bee: Bee, jr_sleep: Sleep, jr_hyena: Hyenas, jr_gang: Gang, jr_wake: Wake, jr_drink: Drink, jr_croc: Croc, jr_back: Back, jr_teeth: Teeth, jr_walk: Walk, jr_five: Five, jr_rhino: RhinoIn, jr_blind: Blind, jr_where: Where, jr_liongo: LionGo, jr_beewin: BeeWin, jr_human: Human, jr_end: End,
  jr_tease: Tease, jr_boss: Boss, jr_whostole: WhoStole, jr_nojungle: NoJungle, jr_bite: Bite, jr_weakjaw: WeakJaw, jr_rumble: Rumble, jr_hippo: Hippo, jr_hippoking: HippoKing, jr_sun: Sun, jr_horn: Horn, jr_shadow: Shadow,
  jr_elephant: Weigh, jr_seventyone: Seventy, jr_mummy: Mummy, jr_wait: Wait, jr_beetrue: BeeTrue, jr_ground: Ground, jr_speaker: Speaker, jr_smash: Smash, jr_run: RunAll, jr_verdict: Verdict, jr_style: StyleKing};

/** "who wears the crown now" badge, bottom-left; changes on the scene's last "ताज" */
export const CrownBadge: React.FC<{route: string[]; stop: number; prev: number; f: number; sc: any}> = ({route, stop, prev, f, sc}) => {
  const n = sc.words.filter((x: [string]) => x[0].includes('ताज')).length, own = ({jr_beewin: 'भागा', jr_rhino: 'गैंडा'} as Record<string, string>)[sc.visual], a = prev === stop ? -99 : own ? at(sc, own, 1) : n ? at(sc, 'ताज', n) : 12, now = f >= a, k = now && prev !== stop ? 1 + 0.22 * Math.sin(clamp((f - a) / 12) * Math.PI) : 1;
  return (
    <div style={{position: 'absolute', left: 96, bottom: 130, display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(27,26,43,.86)', border: '3px solid rgba(255,210,58,.45)', borderRadius: 24, padding: '10px 28px 10px 20px', transform: `scale(${k})`, transformOrigin: '0% 100%', boxShadow: '0 10px 28px rgba(0,0,0,.45)'}}>
      <svg width="58" height="46" viewBox="0 0 58 46"><path d="M5 40 L2 10 L16 24 L29 4 L42 24 L56 10 L53 40 Z" fill="#ffc21f" stroke="#7a4300" strokeWidth="3" strokeLinejoin="round" /></svg>
      <span style={{fontFamily: BALOO, fontWeight: 800, fontSize: 40, lineHeight: 1.2, color: '#fff', whiteSpace: 'nowrap'}}>{route[now ? stop : prev]}</span>
    </div>
  );
};
void interpolate; void farmer; void C;
