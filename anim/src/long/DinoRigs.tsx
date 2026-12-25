import React from 'react';
import {random} from 'remotion';
import {Eye, lerp} from '../parts/ElephantRig';
import {INK} from '../parts/RaccoonRig';
import {W, H} from './SeaBase';
import {SkyGrad} from './JungleBase';
import {PeeluX} from './JungleRigs';

// Shared art for "Dinosaur Kaise Khatam Hue" (16:9 long video): dinosaur rigs, props, backgrounds.
// Every rig faces RIGHT, origin = ground point under the body, drawn with an outline pass first
// (thick INK under every body part) and a fill pass on top, so overlapping parts read as one silhouette.
export type P = [number, number];
type Bez = [P, P, P, P];
const uid = () => React.useId().replace(/:/g, '');
const bez = (c: Bez, t: number): P => {
  const u = 1 - t;
  return [
    u * u * u * c[0][0] + 3 * u * u * t * c[1][0] + 3 * u * t * t * c[2][0] + t * t * t * c[3][0],
    u * u * u * c[0][1] + 3 * u * u * t * c[1][1] + 3 * u * t * t * c[2][1] + t * t * t * c[3][1],
  ];
};
// Filled tapering tube along a cubic bezier (necks, tails, snakes).
export const tube = (c: Bez, w0: number, w1: number, n = 26): string => {
  const L: P[] = [], R: P[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, p = bez(c, t), q = bez(c, Math.min(1, t + 0.01)), o = bez(c, Math.max(0, t - 0.01));
    const a = Math.atan2(q[1] - o[1], q[0] - o[0]), w = lerp(w0, w1, t) / 2;
    L.push([p[0] - Math.sin(a) * w, p[1] + Math.cos(a) * w]);
    R.push([p[0] + Math.sin(a) * w, p[1] - Math.cos(a) * w]);
  }
  const f = (p: P) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
  return `M${L.map(f).join(' L')} L${R.reverse().map(f).join(' L')} Z`;
};
export const bezAt = bez;
const ang = (c: Bez, t: number) => {
  const q = bez(c, Math.min(1, t + 0.01)), o = bez(c, Math.max(0, t - 0.01));
  return (Math.atan2(q[1] - o[1], q[0] - o[0]) * 180) / Math.PI;
};

// One silhouette = list of shapes drawn twice (outline under, fill on top).
type Shape = {d?: string; e?: [number, number, number, number, number?]; c: string; t?: string};
const Sil: React.FC<{shapes: Shape[]; sw?: number}> = ({shapes, sw = 9}) => {
  const el = (s: Shape, i: number, out: boolean) => {
    const common = out ? {fill: INK, stroke: INK, strokeWidth: sw * 2} : {fill: s.c};
    if (s.e) {
      const [cx, cy, rx, ry, rot = 0] = s.e;
      return <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} transform={`${s.t || ''} rotate(${rot} ${cx} ${cy})`} {...common} />;
    }
    return <path key={i} d={s.d} transform={s.t} strokeLinejoin="round" {...common} />;
  };
  return (
    <g>
      {shapes.map((s, i) => el(s, i, true))}
      {shapes.map((s, i) => el(s, i, false))}
    </g>
  );
};

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * k)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * k)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * k)));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
};
export {shade};

// =================== THEROPOD (T-rex / Rajasaurus / raptor / early dinosaur) ===================
export type ThKind = 'trex' | 'raja' | 'raptor' | 'early';
const TH: Record<ThKind, {c: string; belly: string; stripe: string; eye: string}> = {
  trex: {c: '#5fae4e', belly: '#e9dc8e', stripe: '#3d7f35', eye: '#ffb21e'},
  raja: {c: '#e07a34', belly: '#f6d79a', stripe: '#a8481c', eye: '#ffe14a'},
  raptor: {c: '#8a6a4a', belly: '#e8cfa6', stripe: '#5e4630', eye: '#ffcc33'},
  early: {c: '#d1a24a', belly: '#f4e2a8', stripe: '#9a6e26', eye: '#ffde5a'},
};
export const Theropod: React.FC<{
  x: number; y: number; s?: number; f: number; kind?: ThKind; flip?: boolean; jaw?: number; walk?: number;
  mood?: 'soft' | 'angry' | 'scared' | 'sly'; look?: P; arm?: number; tilt?: number; head?: number; blink?: number;
  puff?: number; c?: string; stone?: boolean;
}> = ({x, y, s = 1, f, kind = 'trex', flip, jaw = 0, walk = 0, mood = 'soft', look = [0.3, 0], arm = 0, tilt = 0, head = 0, blink = 0, puff = 0, c}) => {
  const k = TH[kind];
  const col = c || k.c, dark = shade(col, 0.78), belly = k.belly;
  const raptor = kind === 'raptor', slim = raptor || kind === 'early';
  const ph = f * 0.24 * (walk ? 1 : 0);
  const sw = Math.sin(ph) * 22 * walk;
  const bob = walk ? Math.abs(Math.sin(ph)) * -10 : Math.sin(f * 0.07) * 3;
  const wag = Math.sin(f * 0.06) * 14;
  const bl = blink || ((f + 37) % 120 < 5 ? 1 : 0);
  // body proportions (slim kinds: thinner body, longer legs/neck, smaller head)
  const bry = slim ? 92 : 128, brx = slim ? 200 : 232, hs = raptor ? 0.68 : kind === 'early' ? 0.62 : 1;
  const hip: P = [-20, -300], legL = slim ? 1.08 : 1;
  const leg = (front: boolean, a: number) => {
    const cc = front ? col : dark;
    return (
      <g transform={`rotate(${a} ${hip[0]} ${hip[1]}) translate(${front ? 0 : 36} 0)`}>
        <Sil shapes={[
          {e: [-10, -250, slim ? 66 : 86, slim ? 98 : 116, -8], c: cc},
          {d: tube([[0, -190], [10, -140], [30, -90 * legL], [44, -36]], slim ? 52 : 74, slim ? 36 : 48), c: cc},
          {d: `M10,-48 C40,-56 110,-34 132,-10 C140,0 130,6 120,6 L6,6 C-8,6 -10,-34 10,-48 Z`, c: cc},
        ]} />
        {[56, 88, 120].map(tx => <path key={tx} d={`M${tx},2 l14,4 l-14,6`} fill="#fff6dc" stroke={INK} strokeWidth={3} />)}
      </g>
    );
  };
  const tail: Bez = [[-150, -360], [-300, -390], [-470, -360 + wag * 0.4], [-650, -300 + wag]];
  const neck: Bez = [[120, -370], [180, -400], [210, -440], [250, -470]];
  const hx = 250, hy = -470;
  const th = (jaw * 34 * Math.PI) / 180;
  const jx = -40 + 290 * Math.cos(th) + 5 * Math.sin(th), jy = 15 + 290 * Math.sin(th) - 5 * Math.cos(th);
  const armLen = raptor ? 2.3 : 1;
  const sh: P = [160, -310];
  const Arm: React.FC<{far?: boolean}> = ({far}) => (
    <g transform={`rotate(${arm + (far ? -14 : 0)} ${sh[0]} ${sh[1]}) translate(${far ? -14 : 0} 0)`}>
      {raptor && [0, 1, 2, 3, 4].map(i => <path key={i} d={`M${sh[0] + 20 + i * 14},${sh[1] + 30 + i * 8} l-26,${70 + i * 6} l22,-8 Z`} fill={i % 2 ? '#c94f3a' : '#e8803a'} stroke={INK} strokeWidth={4} />)}
      <Sil sw={6} shapes={[
        {d: tube([[sh[0], sh[1]], [sh[0] + 20, sh[1] + 20], [sh[0] + 30 * armLen, sh[1] + 40], [sh[0] + 42 * armLen, sh[1] + 52]], 34, 24), c: far ? dark : col},
        {d: tube([[sh[0] + 42 * armLen, sh[1] + 52], [sh[0] + 52 * armLen, sh[1] + 48], [sh[0] + 62 * armLen, sh[1] + 44], [sh[0] + 74 * armLen, sh[1] + 40]], 24, 18), c: far ? dark : col},
      ]} />
      {[-1, 1].map(d => <path key={d} d={`M${sh[0] + 74 * armLen},${sh[1] + 40 + d * 6} l14,${d * 10 + 6}`} stroke="#fff6dc" strokeWidth={6} strokeLinecap="round" />)}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={6} rx={300} ry={34} fill="#20183a" opacity={0.25} />
      {leg(false, -sw)}
      <g transform={`translate(0 ${bob}) rotate(${tilt} 0 -330)`}>
        <Arm far />
        {raptor && [0, 1, 2, 3, 4, 5].map(i => {
          const p = bez(tail, 0.55 + i * 0.08);
          return <path key={i} d={`M${p[0]},${p[1]} l-40,-34 l-10,40 Z`} fill={i % 2 ? '#c94f3a' : '#e8803a'} stroke={INK} strokeWidth={4} transform={`rotate(${ang(tail, 0.55 + i * 0.08)} ${p[0]} ${p[1]})`} />;
        })}
        <Sil shapes={[
          {d: tube(tail, slim ? 150 : 200, 18), c: col},
          {e: [-20, -340, brx, bry, -10], c: col},
          {d: tube(neck, slim ? 100 : 150, slim ? 80 : 120), c: col},
        ]} />
        <path d={`M-200,-270 C-80,-200 80,-200 200,-280 C140,-240 40,-226 -60,-232 C-120,-236 -170,-248 -200,-270 Z`} fill={belly} opacity={0.85} />
        {[[-120, -440], [-40, -455], [40, -450], [-200, -420], [-300, -398]].map(([sx, sy], i) => (
          <path key={i} d={`M${sx},${sy + (slim ? 30 : 0)} q-14,40 -4,70`} stroke={k.stripe} strokeWidth={slim ? 14 : 20} fill="none" strokeLinecap="round" opacity={0.9} />
        ))}
        {raptor && [0, 1, 2, 3, 4, 5, 6].map(i => <path key={`f${i}`} d={`M${-150 + i * 46},${-420 + Math.abs(i - 3) * 4} l20,-30 l14,30`} fill="#e8803a" stroke={INK} strokeWidth={4} />)}
        {puff > 0.02 && <ellipse cx={210} cy={-370} rx={60 * puff} ry={70 * puff} fill="#ff9ab0" stroke={INK} strokeWidth={6} />}
        <g transform={`translate(${hx} ${hy}) scale(${hs}) rotate(${head})`}>
          {jaw > 0.04 && <path d={`M-45,15 L255,5 L${jx},${jy} Z`} fill="#8a1834" stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
          {jaw > 0.04 && <path d={`M10,22 C80,${30 + jaw * 40} 150,${30 + jaw * 50} 190,${26 + jaw * 60}`} stroke="#ff6f8f" strokeWidth={22} fill="none" strokeLinecap="round" />}
          <g transform={`rotate(${jaw * 34} -40 15)`}>
            <Sil shapes={[{d: 'M-50,8 L250,8 C244,48 150,74 30,70 C-30,66 -64,40 -50,8 Z', c: col}]} />
            <path d="M-30,48 C40,64 140,60 220,36" stroke={belly} strokeWidth={14} fill="none" opacity={0.8} strokeLinecap="round" />
            {[30, 70, 110, 150, 190, 226].map((tx, i) => <path key={i} d={`M${tx},10 l10,${-(14 + (i % 2) * 6)} l10,${14 + (i % 2) * 6} Z`} fill="#fffdf2" stroke={INK} strokeWidth={3} strokeLinejoin="round" />)}
          </g>
          <Sil shapes={[{d: 'M-70,-40 C-60,-130 60,-136 170,-100 C232,-80 262,-52 264,-20 L264,12 L-44,20 C-84,10 -88,-20 -70,-40 Z', c: col}]} />
          {kind === 'raja' && <path d="M90,-118 C100,-160 140,-160 150,-112 Z" fill="#f3c34a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
          {raptor && [0, 1, 2, 3].map(i => <path key={i} d={`M${-60 + i * 24},${-96 + i * 6} l-30,-50 l40,24 Z`} fill={i % 2 ? '#c94f3a' : '#e8803a'} stroke={INK} strokeWidth={4} />)}
          {[20, 60, 100, 140, 180, 220].map((tx, i) => <path key={i} d={`M${tx},10 l10,${14 + (i % 2) * 6} l10,${-(14 + (i % 2) * 6)} Z`} fill="#fffdf2" stroke={INK} strokeWidth={3} strokeLinejoin="round" />)}
          <path d="M-30,-104 C40,-122 130,-112 200,-84" stroke={shade(col, 1.18)} strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.8} />
          <ellipse cx={240} cy={-50} rx={11} ry={7} fill={INK} transform="rotate(-20 240 -50)" />
          <Eye x={70} y={-66} r={30} side={-1} mood={mood} blink={bl} look={look} iris={k.eye} lid={col} line={INK} />
          {mood !== 'soft' && <path d={mood === 'scared' ? 'M30,-112 Q70,-124 108,-104' : 'M30,-116 Q76,-110 112,-88'} stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" />}
        </g>
        <Arm />
      </g>
      {leg(true, sw)}
    </g>
  );
};

// =================== SAUROPOD (long neck) ===================
export const Sauropod: React.FC<{x: number; y: number; s?: number; f: number; flip?: boolean; head?: P; walk?: number; chew?: number; gulp?: number; mood?: 'soft' | 'scared' | 'sly' | 'angry'; c?: string; look?: P}> = ({
  x, y, s = 1, f, flip, head = [640, -1000], walk = 0, chew = 0, gulp = -1, mood = 'soft', c = '#6fae9c', look = [0.3, 0.1],
}) => {
  const dark = shade(c, 0.78), belly = '#d6ebb8';
  const ph = f * 0.12 * (walk ? 1 : 0), sw = Math.sin(ph) * 10 * walk;
  const wag = Math.sin(f * 0.045) * 30;
  const nb = Math.sin(f * 0.05) * 14;
  const hx = head[0], hy = head[1] + nb;
  const neck: Bez = [[230, -470], [400, -560], [hx - 90, hy + 260], [hx, hy]];
  const tail: Bez = [[-300, -470], [-560, -470], [-780, -360 + wag * 0.4], [-1080, -260 + wag]];
  const legs = (far: boolean) => [[-240, far], [200, far]].map(([lx], i) => (
    <g key={i} transform={`rotate(${(i ? 1 : -1) * (far ? -sw : sw)} ${(lx as number) + (far ? 50 : 0)} -340)`}>
      <Sil shapes={[{d: `M${(lx as number) + (far ? 50 : 0) - 58},-380 L${(lx as number) + (far ? 50 : 0) - 54},-10 Q${(lx as number) + (far ? 50 : 0)},8 ${(lx as number) + (far ? 50 : 0) + 58},-10 L${(lx as number) + (far ? 50 : 0) + 62},-380 Z`, c: far ? dark : c}]} />
      {[-30, 0, 30].map(tx => <ellipse key={tx} cx={(lx as number) + (far ? 50 : 0) + tx} cy={-6} rx={12} ry={8} fill="#f6f0d6" stroke={INK} strokeWidth={3} />)}
    </g>
  ));
  const hp = bez(neck, 1), ha = ang(neck, 0.97);
  const g = gulp >= 0 && gulp <= 1 ? bez(neck, 1 - gulp) : null;
  const bl = (f + 53) % 130 < 5 ? 1 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={-60} cy={8} rx={520} ry={40} fill="#20183a" opacity={0.25} />
      {legs(true)}
      <Sil shapes={[
        {d: tube(tail, 220, 14), c},
        {d: tube(neck, 200, 74), c},
        {e: [-30, -470, 370, 210, -3], c},
        ...(g ? [{e: [g[0], g[1], 62, 54, 0] as [number, number, number, number, number], c}] : []),
      ]} />
      <path d="M-330,-360 C-160,-270 160,-270 300,-380 C200,-320 40,-300 -100,-310 C-220,-318 -290,-334 -330,-360 Z" fill={belly} opacity={0.85} />
      {[[-200, -580, 36], [-60, -620, 44], [90, -600, 34], [-300, -520, 26], [210, -540, 26]].map(([sx, sy, r], i) => <ellipse key={i} cx={sx} cy={sy} rx={r} ry={r * 0.7} fill={dark} opacity={0.7} />)}
      {[0.25, 0.45, 0.65].map((t, i) => { const p = bez(neck, t); return <ellipse key={i} cx={p[0]} cy={p[1]} rx={24 - i * 4} ry={16 - i * 3} fill={dark} opacity={0.6} />; })}
      <g transform={`translate(${hp[0]} ${hp[1]}) rotate(${ha * 0.25})`}>
        <Sil shapes={[{d: 'M-60,-30 C-40,-80 60,-80 110,-46 C150,-20 150,22 120,34 C60,52 -30,50 -60,30 C-80,14 -78,-10 -60,-30 Z', c}]} />
        <path d={`M40,${22 + chew * 8} Q90,${34 + chew * 10} 132,${18 + chew * 6}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
        <ellipse cx={120} cy={-28} rx={8} ry={5} fill={INK} />
        <Eye x={30} y={-26} r={22} side={-1} mood={mood} blink={bl} look={look} iris="#6a3a1a" lid={c} line={INK} />
        <ellipse cx={-6} cy={14} rx={18} ry={10} fill="#ff8f7a" opacity={0.5} />
      </g>
      {legs(false)}
    </g>
  );
};

// =================== STEGOSAURUS ===================
export const Stego: React.FC<{x: number; y: number; s?: number; f: number; flip?: boolean; walk?: number; c?: string}> = ({x, y, s = 1, f, flip, walk = 0, c = '#a9b84a'}) => {
  const dark = shade(c, 0.78), ph = f * 0.16 * (walk ? 1 : 0), sw = Math.sin(ph) * 12 * walk;
  const wag = Math.sin(f * 0.05) * 20;
  const tail: Bez = [[-260, -300], [-420, -330], [-560, -300 + wag * 0.4], [-700, -250 + wag]];
  const neck: Bez = [[250, -270], [320, -260], [370, -220], [420, -190]];
  const plate: [number, number, number][] = [[-330, -340, 60], [-230, -420, 90], [-120, -470, 110], [0, -480, 118], [120, -460, 104], [220, -400, 80], [300, -330, 56]];
  const leg = (lx: number, h: number, far: boolean, a: number) => (
    <g transform={`rotate(${a} ${lx} -250)`}>
      <Sil shapes={[{d: `M${lx - 46},-280 L${lx - 42},-8 Q${lx},6 ${lx + 46},-8 L${lx + 50},${-280 + (300 - h)} Z`, c: far ? dark : c}]} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={-80} cy={8} rx={420} ry={34} fill="#20183a" opacity={0.25} />
      {leg(-150, 300, true, -sw)}{leg(220, 240, true, sw)}
      {plate.map(([px, py, h], i) => (
        <path key={i} d={`M${px - h * 0.42},${py + h * 0.55} L${px - h * 0.3},${py - h * 0.25} L${px},${py - h * 0.62} L${px + h * 0.3},${py - h * 0.25} L${px + h * 0.42},${py + h * 0.55} Z`} fill={i % 2 ? '#e86a3a' : '#f08a3a'} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      ))}
      <Sil shapes={[
        {d: tube(tail, 180, 30), c},
        {d: 'M-320,-220 C-300,-470 260,-480 330,-240 C220,-160 -200,-150 -320,-220 Z', c},
        {d: tube(neck, 110, 80), c},
        {e: [440, -186, 64, 42, 14], c},
      ]} />
      {[[0.84, 45], [0.89, 70], [0.94, 95], [0.98, 120]].map(([t, a2], i) => {
        const p = bez(tail, t), a0 = ang(tail, t);
        return <g key={`sp${i}`} transform={`translate(${p[0]} ${p[1]}) rotate(${a0 + a2})`}>
          <path d="M-14,0 L0,-100 L14,0 Z" fill="#f4ecd0" stroke={INK} strokeWidth={6} strokeLinejoin="round" transform="rotate(90)" />
        </g>;
      })}
      <path d="M-260,-200 C-100,-150 120,-150 280,-210 C160,-176 -100,-172 -260,-200 Z" fill="#e2e8a0" opacity={0.8} />
      <Eye x={452} y={-198} r={14} side={-1} mood="soft" look={[0.3, 0]} iris="#5a3218" lid={c} line={INK} />
      <path d="M470,-168 Q490,-162 500,-172" stroke={INK} strokeWidth={5} fill="none" />
      {leg(-200, 300, false, sw)}{leg(170, 240, false, -sw)}
    </g>
  );
};

// =================== TRICERATOPS ===================
export const Trike: React.FC<{x: number; y: number; s?: number; f: number; flip?: boolean; mood?: 'soft' | 'angry' | 'sly' | 'scared'; walk?: number}> = ({x, y, s = 1, f, flip, mood = 'soft', walk = 0}) => {
  const c = '#5f8fd0', dark = shade(c, 0.78), frill = '#f2b33a';
  const ph = f * 0.16 * (walk ? 1 : 0), sw = Math.sin(ph) * 12 * walk;
  const leg = (lx: number, far: boolean, a: number) => (
    <g transform={`rotate(${a} ${lx} -220)`}><Sil shapes={[{d: `M${lx - 50},-250 L${lx - 46},-8 Q${lx},6 ${lx + 50},-8 L${lx + 54},-250 Z`, c: far ? dark : c}]} /></g>
  );
  const bob = Math.sin(f * 0.06) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={8} rx={380} ry={34} fill="#20183a" opacity={0.25} />
      {leg(-170, true, -sw)}{leg(170, true, sw)}
      <Sil shapes={[
        {d: tube([[-250, -300], [-380, -300], [-470, -250], [-560, -200]], 150, 20), c},
        {e: [0, -320, 320, 170, -4], c},
      ]} />
      <path d="M-260,-220 C-100,-160 120,-160 280,-230 C160,-190 -100,-186 -260,-220 Z" fill="#c8dcf4" opacity={0.8} />
      {[[-160, -420], [-40, -450], [80, -440], [-250, -380]].map(([sx, sy], i) => <ellipse key={i} cx={sx} cy={sy} rx={34} ry={22} fill={dark} opacity={0.6} />)}
      <g transform={`translate(330 ${-330 + bob})`}>
        <Sil shapes={[{d: 'M-60,40 C-140,-40 -110,-250 40,-280 C110,-292 150,-200 120,-120 C110,-60 60,0 -60,40 Z', c: frill}]} />
        {Array.from({length: 9}).map((_, i) => { const a = -2.2 + i * 0.32; return <circle key={i} cx={20 + Math.cos(a) * 150} cy={-120 + Math.sin(a) * 150} r={14} fill="#fff1c8" stroke={INK} strokeWidth={4} />; })}
        <Sil shapes={[{d: 'M-20,-100 C60,-140 150,-110 200,-40 C220,-10 210,20 180,30 L60,60 C10,60 -40,20 -40,-30 C-40,-60 -34,-84 -20,-100 Z', c}]} />
        <Sil sw={6} shapes={[
          {d: 'M190,0 C230,10 250,30 240,60 C220,60 190,44 176,30 Z', c: '#6a5a4a'},
          {d: 'M140,-70 C150,-120 170,-140 186,-150 C186,-120 176,-90 164,-64 Z', c: '#fff6dc'},
          {d: 'M60,-110 C100,-200 170,-250 250,-280 C210,-220 150,-160 96,-96 Z', c: '#fff6dc'},
          {d: 'M10,-110 C30,-190 80,-240 140,-270 C110,-210 70,-160 44,-104 Z', c: '#f4ecd0'},
        ]} />
        <Eye x={86} y={-56} r={20} side={-1} mood={mood} look={[0.3, 0]} iris="#5a3218" lid={c} line={INK} />
        <path d="M120,24 Q150,34 176,22" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
      {leg(-210, false, sw)}{leg(130, false, -sw)}
    </g>
  );
};

// =================== PTEROSAUR (flying) ===================
export const Ptero: React.FC<{x: number; y: number; s?: number; f: number; flip?: boolean; phase?: number; c?: string}> = ({x, y, s = 1, f, flip, phase = 0, c = '#d9644a'}) => {
  const fl = Math.sin(f * 0.22 + phase);
  const tipY = -150 * fl, midY = -60 * fl;
  const wing = (far: boolean) => (
    <path d={`M-30,-10 C-120,${midY - 40} -260,${tipY - 30} -330,${tipY} C-250,${tipY + 50} -140,${midY + 60} -40,30 Z`} fill={far ? shade(c, 0.72) : '#f2a37a'} stroke={INK} strokeWidth={7} strokeLinejoin="round" transform={far ? `translate(40 -10) scale(-0.9 0.9)` : ''} />
  );
  return (
    <g transform={`translate(${x} ${y + fl * 10}) scale(${flip ? -s : s} ${s})`}>
      <g transform="scale(-1 1)">{wing(true)}</g>
      <Sil shapes={[
        {e: [0, 0, 90, 38, -6], c},
        {d: 'M70,-24 C110,-56 170,-60 200,-40 L330,-10 L200,6 C150,10 100,8 70,-24 Z', c},
        {d: 'M120,-50 C90,-110 40,-130 -20,-130 C40,-100 80,-70 100,-40 Z', c: '#ffd23a'},
      ]} />
      <Eye x={150} y={-30} r={14} side={-1} mood="soft" look={[0.4, 0]} iris="#2a1a10" lid={c} line={INK} />
      {wing(false)}
      <path d="M-40,30 l-20,40 M0,34 l-10,40" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};

// =================== small animals ===================
export const Lizard: React.FC<{x: number; y: number; s?: number; f: number; flip?: boolean; c?: string}> = ({x, y, s = 1, f, flip, c = '#7cc85a'}) => {
  const w = Math.sin(f * 0.3) * 14;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={6} rx={220} ry={18} fill="#20183a" opacity={0.25} />
      {[[-80, 1], [90, -1]].map(([lx, d], i) => <path key={i} d={`M${lx},-50 L${(lx as number) - 40 + (d as number) * w},-80 L${(lx as number) - 60 + (d as number) * w},0`} stroke={INK} strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
      {[[-80, 1], [90, -1]].map(([lx, d], i) => <path key={`c${i}`} d={`M${lx},-50 L${(lx as number) - 40 + (d as number) * w},-80 L${(lx as number) - 60 + (d as number) * w},0`} stroke={shade(c, 0.8)} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
      <Sil shapes={[
        {d: tube([[-120, -50], [-240, -60], [-330, -30], [-420, -10 + w]], 70, 10), c},
        {e: [0, -54, 140, 46, 0], c},
        {d: 'M110,-80 C160,-100 230,-86 260,-60 C270,-44 250,-30 230,-28 L120,-28 Z', c},
      ]} />
      {[-60, 0, 60].map(sx => <circle key={sx} cx={sx} cy={-70} r={10} fill={shade(c, 0.7)} />)}
      <Eye x={200} y={-66} r={16} side={-1} mood="soft" look={[0.3, 0]} iris="#d9a21a" lid={c} line={INK} />
      {[[-60, 1], [110, -1]].map(([lx, d], i) => <path key={`n${i}`} d={`M${lx},-40 L${(lx as number) + 40 - (d as number) * w},-80 L${(lx as number) + 70 - (d as number) * w},0`} stroke={INK} strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
      {[[-60, 1], [110, -1]].map(([lx, d], i) => <path key={`m${i}`} d={`M${lx},-40 L${(lx as number) + 40 - (d as number) * w},-80 L${(lx as number) + 70 - (d as number) * w},0`} stroke={c} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
    </g>
  );
};

export const Rooster: React.FC<{x: number; y: number; s?: number; f: number; flip?: boolean; crow?: number; walk?: number; hen?: boolean; look?: P}> = ({x, y, s = 1, f, flip, crow = 0, walk = 0, hen, look = [0.3, 0]}) => {
  const ph = f * 0.3 * (walk ? 1 : 0), sw = Math.sin(ph) * 18 * walk;
  const bob = walk ? Math.abs(Math.sin(ph)) * -8 : Math.sin(f * 0.1) * 2;
  const body = hen ? '#e9c48a' : '#f3e6cf', wing = hen ? '#c98a4a' : '#c0612a';
  const ha = -crow * 30;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={6} rx={140} ry={16} fill="#20183a" opacity={0.25} />
      {[-sw, sw].map((a, i) => (
        <g key={i} transform={`rotate(${a} ${-10 + i * 30} -120)`}>
          <path d={`M${-10 + i * 30},-120 L${-14 + i * 30},-10 M${-14 + i * 30},-10 l-30,10 M${-14 + i * 30},-10 l34,8 M${-14 + i * 30},-10 l4,12`} stroke="#f0a020" strokeWidth={12} strokeLinecap="round" fill="none" />
        </g>
      ))}
      <g transform={`translate(0 ${bob})`}>
        {!hen && [0, 1, 2, 3].map(i => <path key={i} d={`M-90,-200 C${-170 - i * 20},${-330 + i * 30} ${-240 - i * 6},${-260 + i * 34} ${-200 + i * 10},${-170 + i * 14}`} stroke={INK} strokeWidth={36 - i * 4} fill="none" strokeLinecap="round" />)}
        {!hen && [0, 1, 2, 3].map(i => <path key={`t${i}`} d={`M-90,-200 C${-170 - i * 20},${-330 + i * 30} ${-240 - i * 6},${-260 + i * 34} ${-200 + i * 10},${-170 + i * 14}`} stroke={['#1f4a3a', '#2f7a4a', '#174a7a', '#1f3a2a'][i]} strokeWidth={22 - i * 4} fill="none" strokeLinecap="round" />)}
        <Sil shapes={[
          {d: 'M-130,-200 C-150,-120 -80,-90 0,-96 C70,-100 110,-140 104,-200 C100,-240 40,-250 -20,-240 C-80,-236 -126,-232 -130,-200 Z', c: body},
          {d: tube([[50, -200], [70, -250], [80, -290], [84, -320]], 90, 70), c: body},
        ]} />
        <path d="M-90,-190 C-60,-130 10,-130 40,-170 C10,-190 -50,-200 -90,-190 Z" fill={wing} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <g transform={`translate(84 -340) rotate(${ha})`}>
          <Sil shapes={[{e: [0, 0, 50, 46, 0], c: body}]} />
          <path d={`M30,-46 c-6,-40 14,-50 22,-30 c4,-30 26,-30 26,0 c10,-24 30,-14 20,14 Z`} fill="#e8322f" stroke={INK} strokeWidth={6} strokeLinejoin="round" transform={hen ? 'scale(0.6) translate(20 -10)' : ''} />
          <path d={`M44,-6 L${92},${4 - crow * 10} L44,${10} Z`} fill="#f6b21a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {crow > 0.05 && <path d={`M44,12 L${88},${22 + crow * 26} L44,${22} Z`} fill="#f6b21a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
          <path d="M40,24 c10,26 -10,40 -20,26 c-6,-12 6,-22 20,-26 Z" fill="#e8322f" stroke={INK} strokeWidth={5} />
          <Eye x={14} y={-12} r={14} side={-1} mood="soft" look={look} iris="#e07a10" lid={body} line={INK} />
        </g>
      </g>
    </g>
  );
};

export const Pigeon: React.FC<{x: number; y: number; s?: number; f: number; flip?: boolean; puff?: number}> = ({x, y, s = 1, f, flip, puff = 0}) => {
  const bob = Math.sin(f * 0.25) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M-10,-40 L-14,0 M24,-40 L22,0" stroke="#e86a7a" strokeWidth={10} strokeLinecap="round" />
      <Sil shapes={[
        {d: 'M-120,-90 C-110,-140 -20,-150 40,-130 C80,-110 80,-60 40,-44 C-20,-30 -100,-40 -140,-70 Z', c: '#9aa4b8'},
        {e: [56 + bob * 0.3, -150, 36 + puff * 14, 40 + puff * 14, 0], c: '#7f8aa2'},
        {e: [74 + bob, -194, 30, 28, 0], c: '#9aa4b8'},
      ]} />
      <ellipse cx={56} cy={-140} rx={30 + puff * 12} ry={26 + puff * 10} fill="#7fd0a0" opacity={0.55} />
      <ellipse cx={46} cy={-128} rx={22 + puff * 10} ry={18 + puff * 8} fill="#c07ad0" opacity={0.5} />
      <path d="M-100,-90 C-60,-70 0,-70 30,-96" stroke="#6a748a" strokeWidth={8} fill="none" />
      <path d="M-70,-80 l-10,10 M-40,-76 l-10,10" stroke={INK} strokeWidth={6} />
      <path d={`M${100 + bob},-196 l24,6 l-24,6 Z`} fill="#3a3a48" stroke={INK} strokeWidth={4} />
      <circle cx={84 + bob} cy={-202} r={6} fill="#ff7a1a" stroke={INK} strokeWidth={3} />
    </g>
  );
};

export const Ostrich: React.FC<{x: number; y: number; s?: number; f: number; flip?: boolean}> = ({x, y, s = 1, f, flip}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M-30,-180 L-40,0 M30,-180 L40,0" stroke="#e8a088" strokeWidth={16} strokeLinecap="round" />
    <Sil shapes={[
      {e: [0, -230, 120, 80, 0], c: '#3a2e30'},
      {d: tube([[80, -260], [100, -360], [90, -440], [110, -520 + Math.sin(f * 0.08) * 6]], 30, 24), c: '#f0b0a0'},
      {e: [120, -530, 30, 22, 0], c: '#f0b0a0'},
    ]} />
    <path d="M-110,-220 C-150,-250 -160,-200 -120,-180" fill="#fff" stroke={INK} strokeWidth={5} />
    <path d="M146,-534 l30,8 l-30,6 Z" fill="#e8a060" stroke={INK} strokeWidth={4} />
    <circle cx={128} cy={-538} r={7} fill={INK} />
  </g>
);

export const Turkey: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({length: 7}).map((_, i) => { const a = -2.6 + i * 0.36; return <ellipse key={i} cx={-40 + Math.cos(a) * 110} cy={-150 + Math.sin(a) * 110} rx={34} ry={70} transform={`rotate(${(a * 180) / Math.PI + 90} ${-40 + Math.cos(a) * 110} ${-150 + Math.sin(a) * 110})`} fill={i % 2 ? '#8a5a2a' : '#b07a3a'} stroke={INK} strokeWidth={5} />; })}
    <path d="M-20,-60 L-24,0 M20,-60 L24,0" stroke="#e8a060" strokeWidth={10} strokeLinecap="round" />
    <Sil shapes={[{e: [0, -110, 80, 66, 0], c: '#6a4a2a'}, {d: tube([[40, -150], [60, -190], [70, -220], [70, -240]], 34, 30), c: '#6a4a2a'}]} />
    <circle cx={74} cy={-246} r={26} fill="#a8c0e8" stroke={INK} strokeWidth={5} />
    <path d="M94,-246 l22,6 l-22,6 Z" fill="#e8a060" stroke={INK} strokeWidth={3} />
    <path d="M84,-230 c10,20 -6,40 -14,30" fill="#e8322f" stroke={INK} strokeWidth={4} />
    <circle cx={78} cy={-252} r={5} fill={INK} />
  </g>
);

export const ElephantSide: React.FC<{x: number; y: number; s?: number; f?: number; c?: string}> = ({x, y, s = 1, f = 0, c = '#9aa6b8'}) => {
  const sw = Math.sin(f * 0.08) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Sil shapes={[
        {d: 'M-150,-160 L-150,0 L-90,0 L-90,-120 Z', c: shade(c, 0.85)},
        {d: 'M90,-160 L90,0 L150,0 L150,-120 Z', c: shade(c, 0.85)},
        {e: [0, -230, 200, 130, 0], c},
        {d: 'M-190,-120 L-190,0 L-120,0 L-120,-120 Z', c},
        {d: 'M60,-120 L60,0 L130,0 L130,-120 Z', c},
        {e: [190, -290, 100, 90, 0], c},
        {d: tube([[260, -260], [310, -200], [300 + sw, -110], [270 + sw, -40]], 64, 34), c},
      ]} />
      <path d="M150,-350 C80,-360 70,-210 140,-200 C190,-200 200,-330 150,-350 Z" fill={shade(c, 0.85)} stroke={INK} strokeWidth={7} />
      <circle cx={236} cy={-310} r={10} fill={INK} />
      <path d="M-200,-250 q-30,40 -10,90" stroke={INK} strokeWidth={8} fill="none" />
    </g>
  );
};

export const DogSide: React.FC<{x: number; y: number; s?: number; f: number; flip?: boolean}> = ({x, y, s = 1, f, flip}) => {
  const wag = Math.sin(f * 0.5) * 16;
  const c = '#c98a4a';
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={6} rx={140} ry={14} fill="#20183a" opacity={0.25} />
      <Sil shapes={[
        {d: tube([[-110, -150], [-150, -180], [-170, -210 + wag], [-180, -240 + wag]], 26, 12), c},
        {d: 'M-120,-150 L-120,0 L-90,0 L-86,-120 Z M-70,-140 L-70,0 L-40,0 L-40,-130 Z M60,-140 L60,0 L90,0 L90,-130 Z M100,-150 L104,0 L134,0 L130,-120 Z', c},
        {e: [0, -150, 140, 56, 0], c},
        {e: [130, -230, 62, 56, 0], c},
        {d: 'M150,-230 C200,-230 230,-210 226,-190 C220,-170 180,-170 150,-180 Z', c: '#e0aa70'},
      ]} />
      <path d="M100,-280 C60,-260 70,-180 110,-190 C120,-220 120,-260 100,-280 Z" fill="#8a5a2a" stroke={INK} strokeWidth={6} />
      <circle cx={226} cy={-202} r={12} fill={INK} />
      <circle cx={150} cy={-244} r={10} fill={INK} /><circle cx={153} cy={-248} r={3} fill="#fff" />
      <path d="M190,-176 q10,30 26,24" stroke="#e85a7a" strokeWidth={12} fill="none" strokeLinecap="round" />
    </g>
  );
};

export const Croc: React.FC<{x: number; y: number; s?: number; f: number; flip?: boolean}> = ({x, y, s = 1, f, flip}) => {
  const c = '#4f8a3a', w = Math.sin(f * 0.08) * 12;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={6} rx={380} ry={20} fill="#20183a" opacity={0.25} />
      <Sil shapes={[
        {d: tube([[-160, -60], [-320, -70], [-440, -40 + w * 0.5], [-560, -20 + w]], 90, 10), c},
        {e: [0, -64, 200, 56, 0], c},
        {d: 'M170,-100 C240,-110 380,-80 420,-50 C430,-36 420,-24 400,-22 L170,-26 Z', c},
        {d: 'M-120,-30 L-150,0 L-90,0 Z M120,-30 L150,0 L90,0 Z', c},
      ]} />
      {[-300, -220, -140, -60, 20, 100].map(sx => <path key={sx} d={`M${sx},-112 l16,-22 l16,22`} fill={shade(c, 0.75)} stroke={INK} strokeWidth={4} />)}
      {[220, 260, 300, 340, 380].map(tx => <path key={tx} d={`M${tx},-28 l8,12 l8,-12`} fill="#fff" stroke={INK} strokeWidth={3} />)}
      <circle cx={230} cy={-110} r={18} fill="#ffd23a" stroke={INK} strokeWidth={5} /><circle cx={234} cy={-110} r={7} fill={INK} />
    </g>
  );
};

export const Turtle: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={170} ry={14} fill="#20183a" opacity={0.25} />
    <Sil shapes={[
      {d: 'M-110,-20 L-130,0 L-80,0 Z M80,-20 L130,0 L100,0 Z', c: '#9ac06a'},
      {e: [150 + Math.sin(f * 0.05) * 6, -60, 50, 36, 0], c: '#9ac06a'},
      {d: 'M-150,-20 C-150,-170 150,-170 150,-20 Z', c: '#6a8a3a'},
    ]} />
    {[[-60, -80], [0, -110], [60, -80], [-90, -40], [90, -40], [0, -50]].map(([hx, hy], i) => <path key={i} d={`M${hx - 26},${hy} l13,-22 h26 l13,22 l-13,22 h-26 Z`} fill="#8aa84a" stroke={INK} strokeWidth={4} />)}
    <circle cx={170 + Math.sin(f * 0.05) * 6} cy={-70} r={7} fill={INK} />
  </g>
);

// tiny early mammal (shrew-like)
export const Shrew: React.FC<{x: number; y: number; s?: number; f: number; flip?: boolean; c?: string}> = ({x, y, s = 1, f, flip, c = '#a07a5a'}) => {
  const tw = Math.sin(f * 0.6) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M-70,-30 C-130,-30 -170,-10 -200,10" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d="M-70,-30 C-130,-30 -170,-10 -200,10" stroke="#e8a0a0" strokeWidth={6} fill="none" strokeLinecap="round" />
      <Sil shapes={[{d: `M-90,-20 C-100,-90 20,-110 70,-70 C100,-50 130,-40 ${150 + tw},-30 C120,-14 80,0 30,0 L-60,0 C-90,0 -90,-10 -90,-20 Z`, c}]} />
      <circle cx={30} cy={-80} r={22} fill="#e8b0a0" stroke={INK} strokeWidth={5} />
      <circle cx={70} cy={-58} r={9} fill={INK} /><circle cx={73} cy={-61} r={3} fill="#fff" />
      <circle cx={150 + tw} cy={-30} r={8} fill="#e86a7a" stroke={INK} strokeWidth={3} />
      <path d="M-40,0 l-6,10 M40,0 l6,10" stroke={INK} strokeWidth={6} />
    </g>
  );
};

// =================== props ===================
export const Egg: React.FC<{x: number; y: number; r?: number; c?: string; crack?: number}> = ({x, y, r = 46, c = '#efe6cf', crack = 0}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={0} rx={r} ry={r * 0.96} fill={c} stroke={INK} strokeWidth={6} />
    <ellipse cx={-r * 0.3} cy={-r * 0.35} rx={r * 0.25} ry={r * 0.15} fill="#fff" opacity={0.6} />
    {[[-0.3, 0.2], [0.35, -0.1], [0.1, 0.45], [-0.45, -0.2]].map(([a, b], i) => <circle key={i} cx={a * r} cy={b * r} r={r * 0.07} fill={shade(c, 0.8)} />)}
    {crack > 0 && <path d={`M${-r * 0.6},${-r * 0.1} l${r * 0.25},${r * 0.2} l${r * 0.2},${-r * 0.25} l${r * 0.25},${r * 0.25} l${r * 0.25},${-r * 0.2}`} stroke={INK} strokeWidth={5} fill="none" opacity={crack} />}
  </g>
);
export const Nest: React.FC<{x: number; y: number; s?: number; n?: number; seed?: string; stone?: boolean}> = ({x, y, s = 1, n = 7, seed = 'n', stone}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={10} rx={260} ry={70} fill={stone ? '#7a7270' : '#8a5a2a'} stroke={INK} strokeWidth={8} />
    <ellipse cx={0} cy={-6} rx={220} ry={46} fill={stone ? '#5a5350' : '#5a3a1a'} />
    {Array.from({length: n}).map((_, i) => {
      const a = (i / n) * Math.PI * 2 + random(`${seed}${i}`) * 0.4;
      return <Egg key={i} x={Math.cos(a) * 130 * (i === n - 1 ? 0 : 1)} y={-30 + Math.sin(a) * 26 * (i === n - 1 ? 0 : 1)} r={44} c={stone ? '#b8b0a8' : '#efe6cf'} />;
    })}
    <path d="M-260,10 C-200,60 200,60 260,10 L250,40 C180,90 -180,90 -250,40 Z" fill={stone ? '#6a6360' : '#7a4a20'} stroke={INK} strokeWidth={8} />
  </g>
);

export const Asteroid: React.FC<{x: number; y: number; r?: number; f: number; trail?: number; rot?: number}> = ({x, y, r = 80, f, trail = 1, rot = 35}) => (
  <g transform={`translate(${x} ${y})`}>
    <g transform={`rotate(${rot})`} opacity={trail}>
      <path d={`M0,${-r} C${-r * 3},${-r * 1.3} ${-r * 6},${-r * 0.6} ${-r * 8},0 C${-r * 6},${r * 0.6} ${-r * 3},${r * 1.3} 0,${r} Z`} fill="#ff8a2a" opacity={0.55} />
      <path d={`M0,${-r * 0.7} C${-r * 2},${-r * 0.9} ${-r * 4},${-r * 0.4} ${-r * 5.5},0 C${-r * 4},${r * 0.4} ${-r * 2},${r * 0.9} 0,${r * 0.7} Z`} fill="#ffd23a" opacity={0.8} />
    </g>
    <circle r={r * 1.4} fill="#ffcf6a" opacity={0.25} />
    <g transform={`rotate(${f * 2})`}>
      <path d={`M${-r},0 C${-r},${-r * 0.7} ${-r * 0.5},${-r} 0,${-r} C${r * 0.7},${-r * 1.05} ${r},${-r * 0.4} ${r},${r * 0.1} C${r},${r * 0.7} ${r * 0.4},${r} ${-r * 0.1},${r} C${-r * 0.7},${r} ${-r},${r * 0.6} ${-r},0 Z`} fill="#7a6a62" stroke={INK} strokeWidth={8} />
      <circle cx={-r * 0.3} cy={-r * 0.3} r={r * 0.22} fill="#5a4c46" />
      <circle cx={r * 0.4} cy={r * 0.2} r={r * 0.16} fill="#5a4c46" />
      <circle cx={-r * 0.2} cy={r * 0.5} r={r * 0.12} fill="#5a4c46" />
    </g>
  </g>
);

export const Volcano: React.FC<{x: number; y: number; s?: number; f: number; erupt?: number; c?: string}> = ({x, y, s = 1, f, erupt = 1, c = '#5a3a3a'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {erupt > 0 && Array.from({length: 6}).map((_, i) => {
      const t = ((f * 0.012 + i / 6) % 1);
      return <circle key={i} cx={Math.sin(i * 2.1) * 40 * t} cy={-300 - t * 380} r={50 + t * 90} fill="#6a5a5a" opacity={(1 - t) * 0.7 * erupt} />;
    })}
    <path d="M-340,0 L-80,-290 L80,-290 L340,0 Z" fill={c} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-80,-290 L80,-290 L60,-260 L-60,-260 Z" fill="#ff6a1a" opacity={erupt} />
    {erupt > 0 && <path d={`M-30,-280 C-60,-200 -110,-160 -130,-60 L-100,-60 C-80,-150 -30,-210 0,-270 Z M20,-280 C60,-210 90,-150 120,-40 L150,-40 C120,-150 80,-220 40,-280 Z`} fill="#ff8a1a" stroke={INK} strokeWidth={5} opacity={erupt} />}
    {erupt > 0 && Array.from({length: 8}).map((_, i) => {
      const t = ((f * 0.03 + i / 8) % 1);
      return <circle key={`l${i}`} cx={(i % 2 ? 1 : -1) * (30 + i * 12) * t} cy={-300 - Math.sin(t * Math.PI) * 220} r={14} fill="#ffb21a" stroke={INK} strokeWidth={3} opacity={erupt} />;
    })}
  </g>
);

export const Fern: React.FC<{x: number; y: number; s?: number; c?: string; f?: number; flip?: boolean}> = ({x, y, s = 1, c = '#3f8f45', f = 0, flip}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${Math.sin(f * 0.04 + x) * 2})`}>
    {[-60, -30, 0, 30, 60].map((a, i) => (
      <g key={i} transform={`rotate(${a})`}>
        <path d="M0,0 C10,-80 0,-160 -10,-220" stroke={shade(c, 0.7)} strokeWidth={8} fill="none" />
        {Array.from({length: 7}).map((_, j) => <ellipse key={j} cx={-4 + (j % 2 ? 18 : -18)} cy={-40 - j * 26} rx={22 - j * 2} ry={9} fill={c} transform={`rotate(${j % 2 ? -30 : 30} ${-4 + (j % 2 ? 18 : -18)} ${-40 - j * 26})`} />)}
      </g>
    ))}
  </g>
);
export const Cycad: React.FC<{x: number; y: number; s?: number; c?: string; f?: number}> = ({x, y, s = 1, c = '#2f8a3e', f = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-30,0 C-36,-120 -20,-240 0,-330 C20,-240 36,-120 30,0 Z" fill="#8a5a2a" stroke={INK} strokeWidth={7} />
    {[0, 1, 2, 3, 4, 5].map(i => <path key={i} d="M0,-330 q50,-30 70,-40" stroke={INK} strokeWidth={4} opacity={0} />)}
    {[-150, -110, -70, -30, 10, 50, 90].map((a, i) => (
      <path key={i} d={`M0,-330 C${Math.cos((a * Math.PI) / 180) * 120},${-330 + Math.sin((a * Math.PI) / 180) * 120} ${Math.cos((a * Math.PI) / 180) * 220},${-330 + Math.sin((a * Math.PI) / 180) * 160 + 60} ${Math.cos((a * Math.PI) / 180) * 260},${-330 + Math.sin((a * Math.PI) / 180) * 180 + 120 + Math.sin(f * 0.05 + i) * 6}`}
        stroke={i % 2 ? c : shade(c, 1.2)} strokeWidth={34} fill="none" strokeLinecap="round" />
    ))}
  </g>
);
export const Conifer: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#2f6a3a'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-18} y={-120} width={36} height={120} fill="#6a4a2a" stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3].map(i => <path key={i} d={`M${-150 + i * 30},${-100 - i * 110} L0,${-260 - i * 110} L${150 - i * 30},${-100 - i * 110} Z`} fill={i % 2 ? c : shade(c, 1.15)} stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}
  </g>
);

export type Tone = 'day' | 'triassic' | 'jurassic' | 'dusk' | 'doom' | 'winter' | 'night';
const TONES: Record<Tone, {top: string; bot: string; hill: string; hill2: string; ground: string; gr2: string; plant: string; sun?: string}> = {
  day: {top: '#59c2ff', bot: '#dff6ff', hill: '#8fc0a0', hill2: '#5fa070', ground: '#c9a45a', gr2: '#b08a44', plant: '#3f8f45', sun: '#ffe46a'},
  triassic: {top: '#ffb86a', bot: '#ffe8b8', hill: '#d9935a', hill2: '#c07a44', ground: '#e0b070', gr2: '#c8964e', plant: '#6a9a3a', sun: '#fff0a0'},
  jurassic: {top: '#4fb8ff', bot: '#c8f0ff', hill: '#6fae7a', hill2: '#3f8f55', ground: '#8ab04a', gr2: '#6a9a3a', plant: '#2f8a3e', sun: '#ffe46a'},
  dusk: {top: '#ff8a5a', bot: '#ffd08a', hill: '#b0606a', hill2: '#7a4a5a', ground: '#a0704a', gr2: '#80583a', plant: '#4a6a3a', sun: '#fff0b0'},
  doom: {top: '#4a1a1a', bot: '#d9542a', hill: '#5a2a2a', hill2: '#3a1a1a', ground: '#4a2a1a', gr2: '#3a1e12', plant: '#3a3a1a'},
  winter: {top: '#6a7080', bot: '#b0b4bc', hill: '#80848c', hill2: '#60646c', ground: '#8a8478', gr2: '#706a60', plant: '#6a6a40'},
  night: {top: '#0c1638', bot: '#2a3a66', hill: '#22305a', hill2: '#1a2448', ground: '#2a2a3a', gr2: '#1e1e2c', plant: '#1f3a2a'},
};
// Prehistoric landscape: sky, sun, far volcano, two hill layers, ground with plants.
export const Prehist: React.FC<{f: number; tone?: Tone; gy?: number; volcano?: boolean; plants?: boolean; seed?: string; sunX?: number}> = ({f, tone = 'day', gy = 860, volcano = true, plants = true, seed = 'p', sunX = 1580}) => {
  const t = TONES[tone];
  return (
    <g>
      <SkyGrad top={t.top} bot={t.bot} />
      {t.sun && <g><circle cx={sunX} cy={190} r={150} fill="#fff6c0" opacity={0.3} /><circle cx={sunX} cy={190} r={76} fill={t.sun} stroke="#ffb92e" strokeWidth={8} /></g>}
      {(tone === 'day' || tone === 'jurassic' || tone === 'triassic') && [[380, 170, 0.9], [1050, 120, 0.7]].map(([cx, cy, cs], i) => (
        <g key={i} transform={`translate(${(cx as number) + Math.sin(f * 0.004 + i) * 20} ${cy}) scale(${cs})`} fill="#fff" opacity={0.92}>
          <circle cx={-60} cy={10} r={50} /><circle cx={0} cy={-15} r={65} /><circle cx={70} cy={8} r={48} /><rect x={-110} y={10} width={230} height={48} rx={24} />
        </g>
      ))}
      {tone === 'night' && Array.from({length: 50}).map((_, i) => <circle key={i} cx={random(`s${seed}${i}`) * W} cy={random(`sy${seed}${i}`) * 420} r={1.5 + random(`sr${i}`) * 2} fill="#fff" opacity={0.7} />)}
      {volcano && <Volcano x={1280} y={gy - 170} s={0.8} f={f} erupt={tone === 'doom' ? 1 : 0.5} c={t.hill2} />}
      <path d={`M-20,${gy - 170} C200,${gy - 300} 420,${gy - 260} 640,${gy - 200} C860,${gy - 140} 1000,${gy - 290} 1300,${gy - 230} C1550,${gy - 180} 1750,${gy - 280} 1940,${gy - 220} L1940,${H} L-20,${H} Z`} fill={t.hill} />
      <path d={`M-20,${gy - 70} C300,${gy - 150} 600,${gy - 80} 900,${gy - 110} C1200,${gy - 140} 1500,${gy - 70} 1940,${gy - 120} L1940,${H} L-20,${H} Z`} fill={t.hill2} />
      {plants && [[120, gy - 60, 0.8], [560, gy - 70, 0.6], [1460, gy - 80, 0.7], [1820, gy - 60, 0.85]].map(([px, py, ps], i) => (
        i % 2 ? <Conifer key={i} x={px as number} y={py as number} s={(ps as number) * 0.8} c={shade(t.plant, 0.85)} /> : <Cycad key={i} x={px as number} y={py as number} s={ps as number} c={t.plant} f={f} />
      ))}
      <path d={`M-20,${gy} C400,${gy - 30} 900,${gy + 20} 1940,${gy - 10} L1940,${H} L-20,${H} Z`} fill={t.ground} />
      <path d={`M-20,${gy + 110} C500,${gy + 80} 1200,${gy + 130} 1940,${gy + 100} L1940,${H} L-20,${H} Z`} fill={t.gr2} />
      {Array.from({length: 18}).map((_, i) => <ellipse key={i} cx={random(`g${seed}${i}`) * W} cy={gy + 30 + random(`gy${seed}${i}`) * 180} rx={14 + random(`gr${seed}${i}`) * 20} ry={7} fill={t.gr2} opacity={0.8} />)}
    </g>
  );
};

// Peelu in time-machine mode: wheels out, a clock on the tower, glowing time rings while warping.
export const PeeluTM: React.FC<{x: number; y: number; s?: number; f: number; warp?: number; flip?: boolean; spin?: number; tilt?: number}> = ({x, y, s = 1, f, warp = 0, flip, spin = -1, tilt = 0}) => {
  const bob = Math.sin(f * 0.065) * 8;
  const hand = f * 6 * spin * (1 + warp * 3);
  return (
    <g>
      {warp > 0.02 && (
        <g transform={`translate(${x} ${y}) scale(${s})`} opacity={warp}>
          {[0, 1, 2].map(i => (
            <ellipse key={i} cx={0} cy={-20} rx={360 + i * 70 + Math.sin(f * 0.2 + i) * 14} ry={190 + i * 40} fill="none" stroke={['#7dffe6', '#ffd23a', '#ff7ad9'][i]} strokeWidth={14 - i * 3}
              strokeDasharray="60 40" strokeDashoffset={f * (8 + i * 4) * (i % 2 ? -1 : 1)} opacity={0.85} />
          ))}
          {Array.from({length: 14}).map((_, i) => {
            const a = i * 0.45 + f * 0.08;
            return <path key={`sp${i}`} d="M0,-14 L4,-4 L14,0 L4,4 L0,14 L-4,4 L-14,0 L-4,-4 Z" fill="#fff6b0" transform={`translate(${Math.cos(a) * 430} ${-20 + Math.sin(a) * 240}) scale(${0.8 + Math.sin(f * 0.3 + i) * 0.4})`} />;
          })}
        </g>
      )}
      <PeeluX x={x} y={y} s={s} f={f} mode="wheels" out={1} flip={flip} tilt={tilt} />
      <g transform={`translate(${x} ${y + bob}) scale(${flip ? -s : s} ${s}) rotate(${tilt})`}>
        <path d="M-40,-266 L-40,-330" stroke={INK} strokeWidth={8} />
        <circle cx={-40} cy={-338} r={14} fill={(f % 30) < 15 ? '#ff5a5a' : '#ffd23a'} stroke={INK} strokeWidth={5} />
        <circle cx={0} cy={-150} r={52} fill="#fffaf0" stroke={INK} strokeWidth={8} />
        {Array.from({length: 12}).map((_, i) => { const a = (i * Math.PI) / 6; return <line key={i} x1={Math.cos(a) * 40} y1={-150 + Math.sin(a) * 40} x2={Math.cos(a) * 46} y2={-150 + Math.sin(a) * 46} stroke={INK} strokeWidth={4} />; })}
        <line x1={0} y1={-150} x2={Math.cos((hand * Math.PI) / 180) * 36} y2={-150 + Math.sin((hand * Math.PI) / 180) * 36} stroke="#e8322f" strokeWidth={7} strokeLinecap="round" />
        <line x1={0} y1={-150} x2={Math.cos((hand / 12 * Math.PI) / 180) * 24} y2={-150 + Math.sin((hand / 12 * Math.PI) / 180) * 24} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <circle cx={0} cy={-150} r={7} fill={INK} />
      </g>
    </g>
  );
};

// Ground crack / dust puff for stomps
export const Dust: React.FC<{x: number; y: number; k: number; s?: number}> = ({x, y, k, s = 1}) => (
  k <= 0 || k >= 1 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - k}>
      {[-1, 1].map(d => [0, 1, 2].map(i => <circle key={`${d}${i}`} cx={d * (60 + i * 50) * (0.5 + k)} cy={-20 - i * 14 * k} r={(40 - i * 8) * (0.6 + k)} fill="#e8d8b0" />))}
    </g>
  )
);

export const Bone: React.FC<{x: number; y: number; len?: number; rot?: number; c?: string; w?: number}> = ({x, y, len = 160, rot = 0, c = '#f4ecd6', w = 26}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    {[-1, 1].map(d => [-1, 1].map(e => <circle key={`${d}${e}`} cx={(d * len) / 2} cy={e * w * 0.45} r={w * 0.6} fill={c} stroke={INK} strokeWidth={6} />))}
    <rect x={-len / 2} y={-w / 2} width={len} height={w} fill={c} stroke={INK} strokeWidth={6} />
    {[-1, 1].map(d => [-1, 1].map(e => <circle key={`f${d}${e}`} cx={(d * len) / 2} cy={e * w * 0.45} r={w * 0.6 - 3} fill={c} />))}
    <rect x={-len / 2 + 4} y={-w / 2 + 3} width={len - 8} height={w - 6} fill={c} />
  </g>
);

// Side-view T-rex skeleton (fossil): skull + spine + ribs + leg bones.
export const Skeleton: React.FC<{x: number; y: number; s?: number; k?: number; c?: string}> = ({x, y, s = 1, k = 1, c = '#f4ecd6'}) => {
  const spine: Bez = [[-560, -300], [-300, -400], [0, -380], [220, -440]];
  const n = 18, show = Math.round(n * k);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round">
      {Array.from({length: show}).map((_, i) => { const p = bez(spine, i / (n - 1)); return <circle key={i} cx={p[0]} cy={p[1]} r={24 - Math.abs(i - 11) * 0.9} fill={c} stroke={INK} strokeWidth={6} />; })}
      {k > 0.4 && [-180, -130, -80, -30, 20, 70, 120].map((rx, i) => <path key={i} d={`M${rx},-395 C${rx + 30},-330 ${rx + 20},-270 ${rx - 10},-230`} stroke={INK} strokeWidth={20} fill="none" strokeLinecap="round" />)}
      {k > 0.4 && [-180, -130, -80, -30, 20, 70, 120].map((rx, i) => <path key={`r${i}`} d={`M${rx},-395 C${rx + 30},-330 ${rx + 20},-270 ${rx - 10},-230`} stroke={c} strokeWidth={10} fill="none" strokeLinecap="round" />)}
      {k > 0.6 && <g><Bone x={-40} y={-230} len={180} rot={80} c={c} /><Bone x={-10} y={-80} len={150} rot={100} c={c} /><Bone x={40} y={-230} len={180} rot={76} c={c} /><Bone x={66} y={-80} len={150} rot={96} c={c} /></g>}
      {k > 0.8 && (
        <g transform="translate(250 -460)">
          <path d="M-70,-40 C-60,-130 60,-136 170,-100 C232,-80 262,-52 264,-20 L264,12 L-44,20 C-84,10 -88,-20 -70,-40 Z" fill={c} stroke={INK} strokeWidth={8} />
          <path d="M-50,30 L250,30 C244,60 150,84 30,80 C-30,76 -64,56 -50,30 Z" fill={c} stroke={INK} strokeWidth={8} />
          <ellipse cx={60} cy={-60} rx={34} ry={30} fill={INK} />
          <ellipse cx={170} cy={-50} rx={30} ry={18} fill={INK} opacity={0.8} />
          {[30, 70, 110, 150, 190, 226].map((tx, i) => <path key={i} d={`M${tx},14 l10,16 l10,-16 Z`} fill="#fff" stroke={INK} strokeWidth={3} />)}
        </g>
      )}
    </g>
  );
};
void lerp;
