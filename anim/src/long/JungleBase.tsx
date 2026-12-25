import React from 'react';
import {random} from 'remotion';
import {Eye, lerp} from '../parts/ElephantRig';
import {INK} from '../parts/RaccoonRig';
import {W, H} from './SeaBase';

// Shared art for "Amazon Jungle Ka Rahasya" (16:9 long video): backgrounds + animal rigs.
type P = [number, number];
const uid = () => React.useId().replace(/:/g, '');

// ---------- smooth path through points (Catmull-Rom -> cubic Bezier) ----------
export const smooth = (pts: P[]): string => {
  if (pts.length < 2) return '';
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1: P = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: P = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
};

// ---------- backgrounds ----------
export const SkyGrad: React.FC<{top: string; bot: string; h?: number}> = ({top, bot, h = H}) => {
  const u = uid();
  return (
    <g>
      <defs>
        <linearGradient id={`sk${u}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bot} />
        </linearGradient>
      </defs>
      <rect width={W} height={h} fill={`url(#sk${u})`} />
    </g>
  );
};

// A row of round tree crowns (one depth layer of the jungle wall).
export const TreeRow: React.FC<{y: number; c: string; hi?: string; seed: string; r?: number; n?: number; stroke?: boolean; trunks?: string}> = ({
  y, c, hi, seed, r = 110, n = 16, stroke = false, trunks,
}) => (
  <g>
    {trunks && Array.from({length: 5}).map((_, i) => {
      const x = (i + 0.3 + random(`${seed}tx${i}`) * 0.5) * (W / 5);
      return <rect key={`t${i}`} x={x - 14} y={y - r * 0.3} width={28} height={H} fill={trunks} />;
    })}
    <rect x={-20} y={y} width={W + 40} height={H - y + 20} fill={c} />
    {Array.from({length: n}).map((_, i) => {
      const x = (i / (n - 1)) * (W + 160) - 80 + (random(`${seed}x${i}`) - 0.5) * 60;
      const rr = r * (0.7 + random(`${seed}r${i}`) * 0.6);
      const yy = y - rr * (0.25 + random(`${seed}y${i}`) * 0.55);
      return (
        <g key={i}>
          <circle cx={x} cy={yy} r={rr} fill={c} stroke={stroke ? INK : 'none'} strokeWidth={stroke ? 7 : 0} />
          {hi && <circle cx={x - rr * 0.28} cy={yy - rr * 0.3} r={rr * 0.45} fill={hi} opacity={0.55} />}
        </g>
      );
    })}
    {stroke && <rect x={-20} y={y} width={W + 40} height={H - y + 20} fill={c} />}
  </g>
);

// Bright day jungle wall behind a river (3 layers + one tall emergent tree).
export const JungleWall: React.FC<{y?: number; night?: boolean}> = ({y = 560, night = false}) => {
  const L = night
    ? [['#1d2f52', undefined], ['#16264a', undefined], ['#0f1c38', undefined]]
    : [['#7fc8a0', '#a8e2bf'], ['#3f9a55', '#67bd6a'], ['#22703a', '#3f9a4b']];
  return (
    <g>
      <TreeRow y={y - 150} c={L[0][0] as string} hi={L[0][1]} seed="jw0" r={95} n={18} />
      <g>
        <rect x={1380} y={y - 420} width={34} height={420} fill={night ? '#0f1c38' : '#5b4a2e'} />
        <circle cx={1397} cy={y - 430} r={120} fill={L[1][0] as string} />
        <circle cx={1330} cy={y - 390} r={80} fill={L[1][0] as string} />
        <circle cx={1470} cy={y - 395} r={85} fill={L[1][0] as string} />
        {!night && <circle cx={1360} cy={y - 470} r={55} fill={L[1][1]} opacity={0.6} />}
      </g>
      <TreeRow y={y - 60} c={L[1][0] as string} hi={L[1][1]} seed="jw1" r={120} n={14} />
      <TreeRow y={y} c={L[2][0] as string} hi={L[2][1]} seed="jw2" r={105} n={15} />
    </g>
  );
};

// Brown Amazon river surface from y to the bottom, with moving ripple lines.
export const River: React.FC<{y: number; f: number; c1?: string; c2?: string; ripples?: number}> = ({y, f, c1 = '#c08a48', c2 = '#7d5426', ripples = 14}) => {
  const u = uid();
  return (
    <g>
      <defs>
        <linearGradient id={`rv${u}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </linearGradient>
      </defs>
      <rect x={-20} y={y} width={W + 40} height={H - y + 40} fill={`url(#rv${u})`} />
      <rect x={-20} y={y} width={W + 40} height={26} fill="#2f6b3a" opacity={0.28} />
      {Array.from({length: ripples}).map((_, i) => {
        const ry = y + 30 + (i / ripples) * (H - y) + random(`rpy${i}`) * 20;
        const len = 80 + random(`rpl${i}`) * 160;
        const rx = ((random(`rpx${i}`) * (W + 400) + f * (0.6 + (i % 3) * 0.3)) % (W + 400)) - 200;
        return <path key={i} d={`M${rx},${ry} q${len / 2},-10 ${len},0`} stroke="#f1d6a2" strokeWidth={5} fill="none" opacity={0.45} strokeLinecap="round" />;
      })}
    </g>
  );
};

// Murky brown underwater (Amazon "white water"): gradient, faint rays, floating silt.
export const Murky: React.FC<{f: number; dark?: number}> = ({f, dark = 0}) => {
  const u = uid();
  const t = lerp(0, 1, dark);
  return (
    <g>
      <defs>
        <linearGradient id={`mk${u}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t > 0.5 ? '#6e5a2c' : '#b39352'} />
          <stop offset="0.55" stopColor={t > 0.5 ? '#3f3218' : '#7c6331'} />
          <stop offset="1" stopColor={t > 0.5 ? '#211a0c' : '#4a3a1b'} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#mk${u})`} />
      <g opacity={0.16}>
        {[0, 1, 2, 3, 4].map(i => {
          const x = 220 + i * 380 + Math.sin(f * 0.012 + i) * 30;
          return <polygon key={i} points={`${x - 50},-20 ${x + 50},-20 ${x + 210},${H} ${x - 10},${H}`} fill="#fff1c4" />;
        })}
      </g>
      {Array.from({length: 70}).map((_, i) => {
        const x0 = random(`slx${i}`) * W, y0 = random(`sly${i}`) * H;
        const x = (x0 + f * (0.4 + random(`sls${i}`) * 0.7)) % W;
        const y = y0 + Math.sin(f * 0.02 + i) * 10;
        return <circle key={i} cx={x} cy={y} r={1.5 + random(`slr${i}`) * 3} fill="#f0dca4" opacity={0.35} />;
      })}
    </g>
  );
};

export const Riverbed: React.FC<{y?: number}> = ({y = 930}) => (
  <g>
    <path d={`M-40,${y} C300,${y - 40} 700,${y + 30} 1100,${y - 10} C1450,${y - 45} 1700,${y + 20} 1960,${y - 5} L1960,1120 L-40,1120 Z`} fill="#5a4421" stroke={INK} strokeWidth={7} />
    {/* sunken branch */}
    <path d={`M180,${y + 10} L420,${y - 60} L470,${y - 120} M420,${y - 60} L520,${y - 70}`} stroke="#3a2a14" strokeWidth={22} strokeLinecap="round" fill="none" />
    {[300, 820, 1240, 1680].map((x, i) => (
      <ellipse key={i} cx={x} cy={y + 30 + (i % 2) * 18} rx={60 + i * 8} ry={20} fill="#47351a" />
    ))}
  </g>
);

// Big jungle leaf (pointing up at rotation 0), used for foreground frames.
export const Leaf: React.FC<{x: number; y: number; s?: number; rot?: number; c?: string; vein?: string}> = ({x, y, s = 1, rot = 0, c = '#2f8a3e', vein = '#7cc96a'}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0,0 C-70,-60 -80,-190 0,-280 C80,-190 70,-60 0,0 Z" fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M0,-10 L0,-262" stroke={vein} strokeWidth={5} />
    {[-60, -120, -180].map(v => (
      <g key={v}>
        <path d={`M0,${v} L-40,${v - 40}`} stroke={vein} strokeWidth={3.5} />
        <path d={`M0,${v} L40,${v - 40}`} stroke={vein} strokeWidth={3.5} />
      </g>
    ))}
  </g>
);

// Thick horizontal branch with moss.
export const Branch: React.FC<{x1: number; y1: number; x2: number; y2: number; w?: number}> = ({x1, y1, x2, y2, w = 46}) => (
  <g strokeLinecap="round">
    <path d={`M${x1},${y1} Q${(x1 + x2) / 2},${(y1 + y2) / 2 - 30} ${x2},${y2}`} stroke={INK} strokeWidth={w + 14} fill="none" />
    <path d={`M${x1},${y1} Q${(x1 + x2) / 2},${(y1 + y2) / 2 - 30} ${x2},${y2}`} stroke="#7a5532" strokeWidth={w} fill="none" />
    <path d={`M${x1},${y1 - w * 0.25} Q${(x1 + x2) / 2},${(y1 + y2) / 2 - 30 - w * 0.25} ${x2},${y2 - w * 0.25}`} stroke="#98b84a" strokeWidth={w * 0.28} fill="none" opacity={0.8} strokeDasharray="60 40" />
  </g>
);

// ---------- ANACONDA ----------
// Body follows pts (tail first, head last). Spots and an orange eye-stripe like a real green anaconda.
export const Anaconda: React.FC<{pts: P[]; w?: number; f: number; tongue?: boolean; blink?: number; mouth?: 'shut' | 'smile' | 'open'; look?: P; headS?: number}> = ({
  pts, w = 90, f, tongue = true, blink = 0, mouth = 'smile', look = [0.4, 0], headS = 1,
}) => {
  const n = pts.length;
  const chunks: [P[], number][] = [];
  const cuts = [0, Math.round(n * 0.12), Math.round(n * 0.26), Math.round(n * 0.42), n - 1];
  const widths = [0.35, 0.6, 0.85, 1];
  for (let k = 0; k < 4; k++) chunks.push([pts.slice(cuts[k], cuts[k + 1] + 1), widths[k]]);
  const [hx, hy] = pts[n - 1];
  const [px, py] = pts[n - 2];
  const ang = Math.atan2(hy - py, hx - px);
  const left = Math.cos(ang) < 0;
  const deg = (ang * 180) / Math.PI;
  const headT = left ? `translate(${hx} ${hy}) scale(${-headS} ${headS}) rotate(${180 - deg})` : `translate(${hx} ${hy}) scale(${headS}) rotate(${deg})`;
  const flick = tongue && (f % 70) < 16 ? Math.sin(((f % 70) / 16) * Math.PI) : 0;
  const hw = w * 1.05;
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {chunks.map(([c, k], i) => <path key={`o${i}`} d={smooth(c)} stroke={INK} strokeWidth={w * k + 16} fill="none" />)}
      {chunks.map(([c, k], i) => <path key={`b${i}`} d={smooth(c)} stroke="#5d8f2c" strokeWidth={w * k} fill="none" />)}
      {chunks.map(([c, k], i) => <path key={`h${i}`} d={smooth(c)} stroke="#8dc04a" strokeWidth={w * k * 0.34} fill="none" transform={`translate(0 ${-w * k * 0.18})`} />)}
      {pts.map(([x, y], i) => {
        if (i % 2 || i < 2 || i > n - 3) return null;
        const [nx, ny] = pts[i + 1];
        const a = Math.atan2(ny - y, nx - x);
        const k = i < cuts[1] ? 0.35 : i < cuts[2] ? 0.6 : i < cuts[3] ? 0.85 : 1;
        const side = (i / 2) % 2 ? 1 : -1;
        const ox = -Math.sin(a) * w * k * 0.2 * side, oy = Math.cos(a) * w * k * 0.2 * side;
        return <ellipse key={`s${i}`} cx={x + ox} cy={y + oy} rx={w * k * 0.2} ry={w * k * 0.14} fill="#26380f" transform={`rotate(${(a * 180) / Math.PI} ${x + ox} ${y + oy})`} />;
      })}
      <g transform={headT}>
        {flick > 0.01 && (
          <path d={`M${hw * 1.35},${hw * 0.12} l${hw * 0.5 * flick},0 l${hw * 0.16},${-hw * 0.1} M${hw * 1.35 + hw * 0.5 * flick},${hw * 0.12} l${hw * 0.16},${hw * 0.1}`} stroke="#e8324a" strokeWidth={9} fill="none" />
        )}
        {(() => {
          const front = `C${hw * 0.3},${-hw * 0.78} ${hw * 1.1},${-hw * 0.62} ${hw * 1.45},${-hw * 0.22} C${hw * 1.6},${-hw * 0.02} ${hw * 1.5},${hw * 0.22} ${hw * 1.3},${hw * 0.3} C${hw * 0.8},${hw * 0.52} ${hw * 0.2},${hw * 0.55} ${-hw * 0.4},${hw * 0.48}`;
          return (
            <g>
              <path d={`M${-hw * 0.4},${-hw * 0.5} ${front} C${-hw * 0.75},${hw * 0.3} ${-hw * 0.75},${-hw * 0.32} ${-hw * 0.4},${-hw * 0.5} Z`} fill="#5d8f2c" />
              <path d={`M${-hw * 0.55},${-hw * 0.46} L${-hw * 0.4},${-hw * 0.5} ${front} L${-hw * 0.55},${hw * 0.44}`} fill="none" stroke={INK} strokeWidth={8} />
            </g>
          );
        })()}
        <path d={`M${-hw * 0.3},${hw * 0.3} C${hw * 0.3},${hw * 0.44} ${hw * 0.9},${hw * 0.4} ${hw * 1.3},${hw * 0.26}`} fill="none" stroke="#e6d36a" strokeWidth={hw * 0.12} opacity={0.85} />
        {/* orange + black stripe from the eye backwards */}
        <path d={`M${hw * 0.55},${-hw * 0.3} C${hw * 0.2},${-hw * 0.22} ${-hw * 0.1},${-hw * 0.1} ${-hw * 0.38},${-hw * 0.02}`} stroke={INK} strokeWidth={hw * 0.16} fill="none" />
        <path d={`M${hw * 0.55},${-hw * 0.3} C${hw * 0.2},${-hw * 0.22} ${-hw * 0.1},${-hw * 0.1} ${-hw * 0.38},${-hw * 0.02}`} stroke="#f39a2a" strokeWidth={hw * 0.08} fill="none" />
        <ellipse cx={hw * 0.2} cy={-hw * 0.4} rx={hw * 0.16} ry={hw * 0.09} fill="#26380f" />
        <ellipse cx={-hw * 0.12} cy={-hw * 0.3} rx={hw * 0.13} ry={hw * 0.08} fill="#26380f" />
        {/* eye on TOP of the head */}
        <Eye x={hw * 0.78} y={-hw * 0.48} r={hw * 0.2} side={1} mood="sly" blink={blink} look={look} iris="#f2b632" lid="#5d8f2c" line={INK} />
        {/* nostril on top of snout */}
        <ellipse cx={hw * 1.32} cy={-hw * 0.24} rx={hw * 0.07} ry={hw * 0.045} fill={INK} />
        {mouth === 'smile' && <path d={`M${hw * 1.42},${hw * 0.08} C${hw * 1.1},${hw * 0.2} ${hw * 0.75},${hw * 0.18} ${hw * 0.55},${hw * 0.05}`} fill="none" stroke={INK} strokeWidth={7} />}
        {mouth === 'shut' && <path d={`M${hw * 1.42},${hw * 0.1} L${hw * 0.6},${hw * 0.12}`} fill="none" stroke={INK} strokeWidth={7} />}
        {mouth === 'open' && <path d={`M${hw * 1.45},${hw * 0.04} C${hw * 1.1},${hw * 0.42} ${hw * 0.7},${hw * 0.4} ${hw * 0.55},${hw * 0.08} Z`} fill="#8a2236" stroke={INK} strokeWidth={7} />}
      </g>
    </g>
  );
};

// Points of an anaconda humping through water around the line y (amplitude a), tail at x0, head lifted at the end.
export const humpPts = (x0: number, x1: number, y: number, a: number, f: number, head: P, humps = 2.5, n = 34): P[] => {
  const pts: P[] = [];
  const body = n - 6;
  for (let i = 0; i <= body; i++) {
    const t = i / body;
    pts.push([lerp(x0, x1, t), y - Math.sin(t * Math.PI * 2 * humps + f * 0.05) * a * (0.5 + 0.5 * t)]);
  }
  const [lx, ly] = pts[pts.length - 1];
  for (let i = 1; i <= 5; i++) {
    const t = i / 5;
    const e = 1 - Math.pow(1 - t, 2);
    pts.push([lerp(lx, head[0], t), lerp(ly, head[1], e) + Math.sin(f * 0.06) * 6 * t]);
  }
  return pts;
};

// ---------- PINK RIVER DOLPHIN (boto), side view facing right, ~720 units long ----------
export const Boto: React.FC<{x: number; y: number; s?: number; f: number; c?: string; belly?: string; flip?: boolean; tilt?: number; hat?: number; smile?: boolean}> = ({
  x, y, s = 1, f, c = '#ff8fb6', belly = '#ffd3e1', flip = false, tilt = 0, hat = 0, smile = true,
}) => {
  const sw = Math.sin(f * 0.12) * 8;
  const blink = (f % 120) < 6 ? 0.9 : 0;
  return (
    <g transform={`translate(${x} ${y + Math.sin(f * 0.07) * 10}) scale(${flip ? -s : s} ${s}) rotate(${tilt})`} strokeLinejoin="round" strokeLinecap="round">
      {/* tail flukes */}
      <g transform={`rotate(${sw} -300 0)`}>
        <path d="M-290,-4 C-330,-20 -370,-70 -400,-80 C-385,-30 -385,30 -400,80 C-370,70 -330,20 -290,4 Z" fill={c} stroke={INK} strokeWidth={8} />
      </g>
      {/* body */}
      <path d="M-300,0 C-260,-55 -130,-100 30,-100 C100,-100 140,-128 200,-128 C258,-128 292,-96 290,-62 L430,-40 C452,-36 455,-18 432,-14 L286,-6 C262,48 140,92 0,92 C-150,92 -250,48 -300,0 Z" fill={c} stroke={INK} strokeWidth={8} />
      <path d="M-240,30 C-120,80 120,82 270,8 L286,-6 C262,48 140,92 0,92 C-120,92 -200,62 -240,30 Z" fill={belly} />
      {/* low dorsal ridge */}
      <path d="M-120,-84 C-80,-112 -30,-112 10,-99" fill={c} stroke={INK} strokeWidth={7} />
      {/* melon highlight */}
      <ellipse cx={200} cy={-104} rx={52} ry={14} fill="#fff" opacity={0.35} />
      {/* big paddle flipper */}
      <path d={`M40,60 C10,110 0,160 40,${180 + sw} C80,150 100,100 100,62 Z`} fill={c} stroke={INK} strokeWidth={7} />
      {/* eye */}
      <circle cx={232} cy={-56} r={blink ? 2 : 13} fill={INK} />
      {!blink && <circle cx={227} cy={-61} r={4.5} fill="#fff" />}
      {smile && <path d="M300,-16 C270,-2 248,-4 232,-18" fill="none" stroke={INK} strokeWidth={6} />}
      {hat > 0.01 && (
        <g transform={`translate(205 ${-120 - (1 - hat) * 160}) rotate(-8)`} opacity={hat}>
          <ellipse cx={0} cy={0} rx={120} ry={22} fill="#f6f1e4" stroke={INK} strokeWidth={7} />
          <path d="M-66,0 C-66,-90 66,-90 66,0 Z" fill="#f6f1e4" stroke={INK} strokeWidth={7} />
          <rect x={-66} y={-26} width={132} height={18} fill="#d64b4b" stroke={INK} strokeWidth={5} />
        </g>
      )}
    </g>
  );
};

// ---------- LEAFCUTTER ANT (side view facing right, ~110 units) ----------
export const Ant: React.FC<{x: number; y: number; s?: number; f: number; leaf?: string | null; flip?: boolean; walk?: boolean; c?: string; hat?: boolean; face?: boolean}> = ({
  x, y, s = 1, f, leaf = '#5fbf4a', flip = false, walk = true, c = '#a5472a', hat = false, face = true,
}) => {
  const ph = walk ? f * 0.45 : 0;
  const legs = [-1, 0, 1].map(k => {
    const sw = Math.sin(ph + k * 2.1) * 10;
    const bx = 4 + k * 12;
    return `M${bx},6 L${bx + k * 16 + sw},22 L${bx + k * 22 + sw * 1.4},44`;
  });
  const bob = walk ? Math.abs(Math.sin(ph)) * 3 : 0;
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${flip ? -s : s} ${s})`} strokeLinecap="round" strokeLinejoin="round">
      {legs.map((d, i) => <path key={i} d={d} stroke={INK} strokeWidth={6} fill="none" />)}
      <ellipse cx={-40} cy={0} rx={30} ry={22} fill={c} stroke={INK} strokeWidth={5} />
      <ellipse cx={-48} cy={-7} rx={12} ry={6} fill="#fff" opacity={0.3} />
      <ellipse cx={-10} cy={4} rx={8} ry={6} fill={c} stroke={INK} strokeWidth={4} />
      <ellipse cx={10} cy={0} rx={20} ry={12} fill={c} stroke={INK} strokeWidth={5} />
      <path d="M2,-10 L-4,-20 M16,-10 L20,-20" stroke={INK} strokeWidth={4} />
      <circle cx={44} cy={-6} r={22} fill={c} stroke={INK} strokeWidth={5} />
      <path d="M52,-26 L60,-50 L80,-56 M40,-27 L44,-52 L62,-62" stroke={INK} strokeWidth={4} fill="none" />
      {face && <circle cx={52} cy={-10} r={6} fill={INK} />}
      {face && <circle cx={50} cy={-12} r={2} fill="#fff" />}
      <path d="M62,4 L74,10 L66,14" stroke={INK} strokeWidth={5} fill="none" />
      {hat && (
        <g transform="translate(40 -28)">
          <ellipse cx={0} cy={0} rx={34} ry={8} fill="#e8c35a" stroke={INK} strokeWidth={4} />
          <path d="M-18,0 C-18,-26 18,-26 18,0 Z" fill="#e8c35a" stroke={INK} strokeWidth={4} />
          <path d="M-18,-6 L18,-6" stroke="#b5452a" strokeWidth={5} />
        </g>
      )}
      {leaf && (
        <g transform={`translate(70 8) rotate(${-12 + Math.sin(ph * 0.5) * 4})`}>
          <path d="M0,0 L-6,-50 C-30,-80 -10,-130 30,-140 C80,-120 90,-70 60,-40 Z" fill={leaf} stroke={INK} strokeWidth={5} />
          <path d="M0,-4 L30,-110" stroke="#9be07c" strokeWidth={3.5} />
        </g>
      )}
    </g>
  );
};

// White spongy fungus garden (what the leafcutters farm).
export const Fungus: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-230,60 C-250,-20 -200,-90 -120,-100 C-80,-150 20,-160 70,-110 C150,-130 230,-70 220,10 C240,40 220,70 180,70 L-200,70 Z" fill="#efe9d6" stroke={INK} strokeWidth={7} />
    {Array.from({length: 26}).map((_, i) => {
      const a = random(`fg${i}`) * Math.PI, r = 40 + random(`fgr${i}`) * 140;
      const cx = Math.cos(a) * r * 1.3, cy = -Math.sin(a) * r * 0.55 + 10;
      return <circle key={i} cx={cx} cy={cy} r={10 + random(`fgs${i}`) * 14 + Math.sin(f * 0.05 + i) * 1.5} fill="#fbf8ee" stroke="#cfc6a8" strokeWidth={3} />;
    })}
    {[[-150, 0], [-40, -40], [90, -20], [160, 30]].map(([px, py], i) => (
      <path key={i} d={`M${px},${py} l18,-30 l20,16 l-10,26 Z`} fill="#6fbf4f" opacity={0.75} />
    ))}
  </g>
);

// ---------- THREE-TOED SLOTH (hangs below a branch at hook point x,y) ----------
export const Sloth: React.FC<{x: number; y: number; s?: number; f: number; algae?: number; mouth?: 'smile' | 'o' | 'chew'; look?: P; sleepy?: number}> = ({
  x, y, s = 1, f, algae = 0.5, mouth = 'smile', look = [0, 0.2], sleepy = 0,
}) => {
  const sway = Math.sin(f * 0.03) * 3;
  const fur = '#a88d6a', furD = '#86704f', face = '#efdcb8';
  const blink = (f % 150) < 10 ? 1 : sleepy;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${sway})`} strokeLinejoin="round" strokeLinecap="round">
      {/* arms up to the branch */}
      {[-1, 1].map(k => (
        <g key={k}>
          <path d={`M${k * 70},120 C${k * 95},60 ${k * 110},20 ${k * 120},-6`} stroke={INK} strokeWidth={64} fill="none" />
          <path d={`M${k * 70},120 C${k * 95},60 ${k * 110},20 ${k * 120},-6`} stroke={fur} strokeWidth={50} fill="none" />
          {[-16, 0, 16].map(c => (
            <path key={c} d={`M${k * 120 + c},-2 C${k * 120 + c},-40 ${k * 120 + c + k * 26},-46 ${k * 120 + c + k * 30},-26`} stroke="#3b2e22" strokeWidth={9} fill="none" />
          ))}
        </g>
      ))}
      {/* body */}
      <ellipse cx={0} cy={260} rx={150} ry={175} fill={fur} stroke={INK} strokeWidth={8} />
      {Array.from({length: 14}).map((_, i) => {
        const a = random(`sl${i}`) * Math.PI * 2, r = random(`slr${i}`) * 120;
        return <path key={i} d={`M${Math.cos(a) * r},${260 + Math.sin(a) * r * 1.1} q8,22 0,40`} stroke={furD} strokeWidth={7} fill="none" />;
      })}
      {algae > 0.01 && [[-80, 230, 46], [70, 300, 54], [-30, 360, 40], [90, 200, 32], [-110, 330, 30]].map(([ax, ay, ar], i) => (
        <ellipse key={i} cx={ax} cy={ay} rx={ar} ry={ar * 0.7} fill="#7fae3f" opacity={0.7 * algae} />
      ))}
      {/* head */}
      <circle cx={0} cy={110} r={100} fill={fur} stroke={INK} strokeWidth={8} />
      <ellipse cx={0} cy={124} rx={78} ry={66} fill={face} />
      {/* dark eye masks */}
      <path d="M-70,100 C-56,84 -20,92 -16,112 C-20,130 -54,130 -70,100 Z" fill="#4a3725" />
      <path d="M70,100 C56,84 20,92 16,112 C20,130 54,130 70,100 Z" fill="#4a3725" />
      <circle cx={-38 + look[0] * 6} cy={110 + look[1] * 6} r={10} fill={INK} />
      <circle cx={38 + look[0] * 6} cy={110 + look[1] * 6} r={10} fill={INK} />
      <circle cx={-41} cy={106} r={3.5} fill="#fff" />
      <circle cx={35} cy={106} r={3.5} fill="#fff" />
      {blink > 0.01 && <g opacity={1}>
        <path d={`M-58,${98} Q-38,${98 + 22 * blink - 10} -18,98 L-18,${98 + 26 * blink} Q-38,${98 + 30 * blink} -58,${98 + 26 * blink} Z`} fill="#4a3725" />
        <path d={`M18,${98} Q38,${98 + 22 * blink - 10} 58,98 L58,${98 + 26 * blink} Q38,${98 + 30 * blink} 18,${98 + 26 * blink} Z`} fill="#4a3725" />
      </g>}
      <ellipse cx={0} cy={140} rx={16} ry={11} fill="#3b2e22" />
      {mouth === 'smile' && <path d="M-30,160 Q0,184 30,160" fill="none" stroke={INK} strokeWidth={6} />}
      {mouth === 'o' && <ellipse cx={0} cy={170} rx={12} ry={14} fill="#6b2a2a" stroke={INK} strokeWidth={5} />}
      {mouth === 'chew' && <path d={`M-22,${164 + Math.sin(f * 0.3) * 3} Q0,174 22,${164 - Math.sin(f * 0.3) * 3}`} fill="none" stroke={INK} strokeWidth={6} />}
      {/* legs dangling */}
      {[-1, 1].map(k => (
        <g key={`l${k}`}>
          <path d={`M${k * 80},380 C${k * 100},440 ${k * 96},470 ${k * 90},${500 + Math.sin(f * 0.04 + k) * 6}`} stroke={INK} strokeWidth={58} fill="none" />
          <path d={`M${k * 80},380 C${k * 100},440 ${k * 96},470 ${k * 90},${500 + Math.sin(f * 0.04 + k) * 6}`} stroke={fur} strokeWidth={44} fill="none" />
        </g>
      ))}
    </g>
  );
};

// ---------- JAGUAR head, front view (about 460 wide) ----------
export const JaguarHead: React.FC<{x: number; y: number; s?: number; f: number; glow?: number; mouth?: 'shut' | 'snarl' | 'open'; look?: P; mood?: 'sly' | 'angry' | 'soft'}> = ({
  x, y, s = 1, f, glow = 0, mouth = 'shut', look = [0, 0], mood = 'sly',
}) => {
  const fur = '#eaa53a', furL = '#f9d79a', spot = '#2a1d14';
  const blink = (f % 140) < 6 ? 0.9 : 0;
  const ear = Math.sin(f * 0.05) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
      {[-1, 1].map(k => (
        <g key={k} transform={`rotate(${k * ear} ${k * 160} -170)`}>
          <circle cx={k * 165} cy={-170} r={62} fill={fur} stroke={INK} strokeWidth={8} />
          <circle cx={k * 165} cy={-165} r={36} fill="#3a2a1e" />
          <circle cx={k * 160} cy={-162} r={20} fill={furL} opacity={0.6} />
        </g>
      ))}
      <path d="M-230,-40 C-240,-170 -120,-230 0,-230 C120,-230 240,-170 230,-40 C228,70 150,180 0,190 C-150,180 -228,70 -230,-40 Z" fill={fur} stroke={INK} strokeWidth={9} />
      {/* forehead spots + cheek rosettes */}
      {[[-60, -170, 13], [0, -185, 15], [60, -170, 13], [-30, -140, 10], [30, -140, 10], [0, -120, 9], [-120, -130, 14], [120, -130, 14]].map(([sx, sy, r], i) => (
        <circle key={i} cx={sx} cy={sy} r={r} fill={spot} />
      ))}
      {[[-185, -10], [185, -10], [-170, 60], [170, 60]].map(([sx, sy], i) => (
        <g key={`r${i}`}>
          <circle cx={sx} cy={sy} r={24} fill="none" stroke={spot} strokeWidth={9} strokeDasharray="22 10" />
          <circle cx={sx} cy={sy} r={6} fill={spot} />
        </g>
      ))}
      {/* muzzle */}
      <path d="M-120,70 C-130,10 -60,-10 0,-10 C60,-10 130,10 120,70 C110,140 50,170 0,170 C-50,170 -110,140 -120,70 Z" fill={furL} />
      {/* eyes */}
      {glow > 0.01 && [-1, 1].map(k => (
        <g key={`g${k}`} opacity={glow}>
          <circle cx={k * 85} cy={-60} r={95} fill="#ffd84a" opacity={0.12} />
          <circle cx={k * 85} cy={-60} r={62} fill="#ffe27a" opacity={0.22} />
        </g>
      ))}
      <Eye x={-85} y={-60} r={44} side={-1} mood={mood} blink={blink} look={look} iris={glow > 0.5 ? '#ffe04a' : '#e8b62a'} lid={fur} line={INK} />
      <Eye x={85} y={-60} r={44} side={1} mood={mood} blink={blink} look={look} iris={glow > 0.5 ? '#ffe04a' : '#e8b62a'} lid={fur} line={INK} />
      {/* nose + mouth */}
      <path d="M-34,20 L34,20 L0,58 Z" fill="#b8645a" stroke={INK} strokeWidth={7} />
      <path d="M0,58 L0,84" stroke={INK} strokeWidth={7} />
      {mouth === 'shut' && <path d="M-56,96 Q-28,118 0,86 Q28,118 56,96" fill="none" stroke={INK} strokeWidth={7} />}
      {(mouth === 'snarl' || mouth === 'open') && (
        <g>
          <path d={`M-70,92 Q0,${mouth === 'open' ? 200 : 150} 70,92 Q0,76 -70,92 Z`} fill="#7a1f2c" stroke={INK} strokeWidth={7} />
          <path d="M-52,94 L-42,124 L-32,96 Z M52,94 L42,124 L32,96 Z" fill="#fffdf2" stroke={INK} strokeWidth={4} />
        </g>
      )}
      {/* whisker dots + whiskers */}
      {[-1, 1].map(k => (
        <g key={`w${k}`} stroke="#fffdf2" strokeWidth={4} opacity={0.9}>
          <path d={`M${k * 60},80 L${k * 210},60`} />
          <path d={`M${k * 62},96 L${k * 215},100`} />
          <path d={`M${k * 60},112 L${k * 200},138`} />
        </g>
      ))}
    </g>
  );
};

// Bush clump for foregrounds (dark leaves fan).
export const Bush: React.FC<{x: number; y: number; s?: number; c?: string; f?: number; seed?: string}> = ({x, y, s = 1, c = '#1f5a2e', f = 0, seed = 'b'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({length: 9}).map((_, i) => (
      <Leaf key={i} x={(i - 4) * 46} y={0} s={0.85 + random(`${seed}${i}`) * 0.5} rot={(i - 4) * 14 + Math.sin(f * 0.03 + i) * 3} c={c} vein="#3f8a4a" />
    ))}
  </g>
);

// Canoe (wooden), for scale next to the anaconda.
export const Canoe: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => (
  <g transform={`translate(${x} ${y + Math.sin(f * 0.08) * 4}) scale(${s})`} strokeLinejoin="round">
    <path d="M-170,-20 Q0,-6 170,-20 Q140,30 0,34 Q-140,30 -170,-20 Z" fill="#8a5a2e" stroke={INK} strokeWidth={7} />
    <path d="M-150,-14 Q0,0 150,-14" stroke="#b77d45" strokeWidth={8} fill="none" />
    <path d="M40,-20 L120,-110" stroke="#5b3a1e" strokeWidth={9} strokeLinecap="round" />
    <ellipse cx={128} cy={-120} rx={14} ry={26} fill="#5b3a1e" transform="rotate(40 128 -120)" />
  </g>
);

export const Firefly: React.FC<{f: number; n?: number; y0?: number; y1?: number}> = ({f, n = 26, y0 = 200, y1 = 900}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const x = (random(`ffx${i}`) * W + Math.sin(f * 0.02 + i) * 40 + W) % W;
      const y = lerp(y0, y1, random(`ffy${i}`)) + Math.cos(f * 0.025 + i * 2) * 26;
      const on = 0.3 + 0.7 * Math.max(0, Math.sin(f * 0.08 + i * 1.7));
      return (
        <g key={i} opacity={on}>
          <circle cx={x} cy={y} r={14} fill="#dfff7a" opacity={0.25} />
          <circle cx={x} cy={y} r={4.5} fill="#f4ffb8" />
        </g>
      );
    })}
  </g>
);
