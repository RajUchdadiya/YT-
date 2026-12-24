import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {Eye, lerp} from '../parts/ElephantRig';
import {INK, Txt} from '../parts/RaccoonRig';
import {TITLE_FONT} from '../parts/Text';
import type {LongScene} from './Long';

export const W = 1920;
export const H = 1080;

// Spoken-word frame lookup (same convention as Shorts scenes so hinglish_check ignores lookup tokens).
export const at = (sc: LongScene, word: string, nth = 1, fps = 30): number | null => {
  const hits = (sc.words || []).filter(([w]) => w.includes(word));
  if (hits.length < nth) return null;
  return Math.max(0, Math.round((hits[nth - 1][1] - sc.start) * fps));
};

export const useBlink = (f: number, period = 110, offset = 0) => {
  const m = (f + offset) % period;
  if (m < 4) return m / 4;
  if (m < 8) return 1 - (m - 4) / 4;
  return 0;
};

// Depth color interpolation matching plan section 4 stops:
// 0 m #2fb6ff -> 200 m #1478c8 -> 1000 m #0b3a66 -> 2000 m #06193a -> 4000 m #040f26 -> 6000 m+ #030a1c
const STOPS: [number, [number, number, number]][] = [
  [0, [47, 182, 255]],
  [200, [20, 120, 200]],
  [1000, [11, 58, 102]],
  [2000, [6, 25, 58]],
  [4000, [4, 15, 38]],
  [6000, [3, 10, 28]],
  [12000, [2, 7, 20]],
];

const rgb = (c: [number, number, number]) => `rgb(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])})`;

export const depthColor = (d: number): string => {
  const x = Math.max(0, Math.min(12000, d));
  for (let i = 0; i < STOPS.length - 1; i++) {
    const [d0, c0] = STOPS[i];
    const [d1, c1] = STOPS[i + 1];
    if (x <= d1) {
      const t = (x - d0) / (d1 - d0);
      return rgb([lerp(c0[0], c1[0], t), lerp(c0[1], c1[1], t), lerp(c0[2], c1[2], t)]);
    }
  }
  return rgb(STOPS[STOPS.length - 1][1]);
};

export const Stage: React.FC<{children: React.ReactNode; bg?: string}> = ({children, bg}) => (
  <AbsoluteFill style={{background: bg}}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{display: 'block'}}>
      {children}
    </svg>
  </AbsoluteFill>
);

// Shared ocean backdrop driven by depth, with light rays above 200 m and marine snow below 200 m.
export const Ocean: React.FC<{depth: number; f: number; topOff?: number; botOff?: number; snowN?: number; rays?: boolean; id?: string}> = ({
  depth,
  f,
  topOff = -120,
  botOff = 450,
  snowN = 55,
  rays,
  id = 'oc',
}) => {
  const u = React.useId().replace(/:/g, '') + id;
  const top = depthColor(depth + topOff);
  const mid = depthColor(depth);
  const bot = depthColor(depth + botOff);
  const showRays = rays ?? depth < 230;
  const rayOp = Math.max(0, Math.min(0.28, (1 - depth / 260) * 0.28));
  const showSnow = depth >= 180;
  return (
    <g>
      <defs>
        <linearGradient id={`g${u}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="0.52" stopColor={mid} />
          <stop offset="1" stopColor={bot} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#g${u})`} />
      {showRays && rayOp > 0.01 && (
        <g opacity={rayOp}>
          {[0, 1, 2, 3, 4, 5].map(i => {
            const x = 140 + i * 310 + Math.sin(f * 0.012 + i) * 35;
            const w = 120 + (i % 2) * 55;
            return (
              <polygon
                key={i}
                points={`${x - w * 0.35},-40 ${x + w * 0.35},-40 ${x + w * 1.45},${H + 40} ${x - w * 0.2},${H + 40}`}
                fill="#dff8ff"
              />
            );
          })}
        </g>
      )}
      {showSnow && <MarineSnow f={f} n={snowN} op={depth > 1500 ? 0.45 : 0.32} />}
    </g>
  );
};

export const MarineSnow: React.FC<{f: number; n?: number; op?: number; speed?: number; color?: string}> = ({
  f,
  n = 55,
  op = 0.4,
  speed = 0.55,
  color = '#b9eeff',
}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const x0 = random(`msx${i}`) * W;
      const y0 = random(`msy${i}`) * H;
      const r = 1.4 + random(`msr${i}`) * 3.2;
      const sp = speed * (0.5 + random(`msp${i}`) * 1.1);
      const y = (y0 + f * sp) % (H + 20) - 10;
      const x = (x0 + Math.sin(f * 0.015 + i * 1.7) * 18 + W) % W;
      return <circle key={i} cx={x} cy={y} r={r} fill={color} opacity={op * (0.45 + random(`mso${i}`) * 0.55)} />;
    })}
  </g>
);

export const Bubbles: React.FC<{x: number; y: number; f: number; n?: number; spread?: number; rise?: number; scale?: number}> = ({
  x,
  y,
  f,
  n = 10,
  spread = 80,
  rise = 240,
  scale = 1,
}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const p = ((f * 0.018 + i / n + random(`bo${i}`) * 0.3) % 1);
      const bx = x + (random(`bx${i}`) - 0.5) * spread + Math.sin(p * 10 + i) * 12;
      const by = y - p * rise;
      const r = (5 + random(`br${i}`) * 11) * scale * (0.6 + 0.5 * p);
      return (
        <g key={i} opacity={Math.sin(p * Math.PI) * 0.85}>
          <circle cx={bx} cy={by} r={r} fill="#b8f2ff" fillOpacity={0.28} stroke="#e9fbff" strokeWidth={2.5} />
          <circle cx={bx - r * 0.3} cy={by - r * 0.3} r={r * 0.25} fill="#ffffff" opacity={0.8} />
        </g>
      );
    })}
  </g>
);

export const Glow: React.FC<{x: number; y: number; r: number; c: string; op?: number}> = ({x, y, r, c, op = 1}) => (
  <g opacity={op}>
    <circle cx={x} cy={y} r={r} fill={c} opacity={0.13} />
    <circle cx={x} cy={y} r={r * 0.62} fill={c} opacity={0.22} />
    <circle cx={x} cy={y} r={r * 0.32} fill={c} opacity={0.38} />
  </g>
);

export const Seafloor: React.FC<{y?: number; fill?: string; ridge?: string; stroke?: string}> = ({
  y = 910,
  fill = '#0d1b33',
  ridge = '#172c4d',
  stroke = INK,
}) => (
  <g>
    <path
      d={`M-40,${y + 20} C260,${y - 46} 620,${y + 38} 960,${y - 18} C1310,${y - 68} 1620,${y + 28} 1960,${y - 10} L1960,1120 L-40,1120 Z`}
      fill={ridge}
    />
    <path
      d={`M-40,${y + 62} C300,${y + 18} 690,${y + 84} 1060,${y + 30} C1410,${y - 12} 1700,${y + 72} 1960,${y + 36} L1960,1120 L-40,1120 Z`}
      fill={fill}
      stroke={stroke}
      strokeWidth={7}
    />
  </g>
);

// Peelu: yellow submarine mascot (3 round windows, periscope, tail fin, soft rounded headlight cone).
export const Peelu: React.FC<{
  x: number;
  y: number;
  s?: number;
  f: number;
  tilt?: number;
  flip?: boolean;
  light?: boolean;
  lightLen?: number;
  lightOp?: number;
  lightAngle?: number;
  bubbles?: boolean;
}> = ({
  x,
  y,
  s = 1,
  f,
  tilt = 0,
  flip = false,
  light = true,
  lightLen = 1150,
  lightOp = 0.24,
  lightAngle = 0,
  bubbles = true,
}) => {
  const u = React.useId().replace(/:/g, '');
  const bob = Math.sin(f * 0.065) * 8;
  const propWave = Math.sin(f * 0.5) * 14;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${flip ? -s : s} ${s}) rotate(${tilt})`}>
      {bubbles && <Bubbles x={-305} y={8} f={f} n={6} spread={36} rise={150} scale={0.65} />}
      {light && lightOp > 0.01 && (
        <g transform={`translate(236 0) rotate(${lightAngle})`}>
          <defs>
            <linearGradient id={`beam${u}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff7c8" stopOpacity={lightOp * 1.45} />
              <stop offset="0.35" stopColor="#e8f9c8" stopOpacity={lightOp * 0.85} />
              <stop offset="0.78" stopColor="#b5f0ff" stopOpacity={lightOp * 0.28} />
              <stop offset="1" stopColor="#b5f0ff" stopOpacity={0} />
            </linearGradient>
            <radialGradient id={`end${u}`} cx="0.65" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#e9f9d4" stopOpacity={lightOp * 0.45} />
              <stop offset="1" stopColor="#b5f0ff" stopOpacity={0} />
            </radialGradient>
          </defs>
          {/* Soft rounded headlight cone (no hard triangle edge) */}
          <path
            d={`M0,-24 L${lightLen * 0.88},${-lightLen * 0.25} Q${lightLen * 1.04},0 ${lightLen * 0.88},${lightLen * 0.25} L0,24 Z`}
            fill={`url(#beam${u})`}
          />
          <ellipse cx={lightLen * 0.55} cy={0} rx={lightLen * 0.48} ry={lightLen * 0.22} fill={`url(#end${u})`} />
        </g>
      )}
      <g stroke={INK} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
        {/* Tail fin & propeller */}
        <path d="M-248,0 L-328,-74 L-328,74 Z" fill="#e0a21c" />
        <ellipse cx={-338} cy={-26 + propWave * 0.6} rx={12} ry={34} fill="#b87d14" strokeWidth={6} />
        <ellipse cx={-338} cy={26 - propWave * 0.6} rx={12} ry={34} fill="#b87d14" strokeWidth={6} />
        {/* Conning tower & periscope */}
        <path d="M-8,-188 L-8,-258 L46,-258 L46,-244" fill="none" strokeWidth={11} />
        <rect x={42} y={-266} width={16} height={24} rx={6} fill="#3fb8e8" strokeWidth={6} />
        <rect x={-74} y={-194} width={144} height={86} rx={24} fill="#ffc928" />
        <rect x={-64} y={-184} width={124} height={22} rx={10} fill="#ffe878" stroke="none" opacity={0.75} />
        {/* Main hull */}
        <ellipse cx={0} cy={0} rx={244} ry={132} fill="#ffc928" />
        <path d="M-196,-58 Q0,-124 196,-58" fill="none" stroke="#fff09a" strokeWidth={16} opacity={0.55} />
        <path d="M-202,42 Q0,118 202,42" fill="none" stroke="#e0a21c" strokeWidth={18} />
        {/* Bottom tiny rudder */}
        <path d="M-28,128 L-64,158 L44,158 L28,128 Z" fill="#e0a21c" strokeWidth={7} />
        {/* 3 round windows */}
        {[-118, 0, 118].map(cx => (
          <g key={cx}>
            <circle cx={cx} cy={-8} r={45} fill="#2687b8" />
            <circle cx={cx} cy={-8} r={37} fill="#44c3f2" stroke="none" />
            <circle cx={cx - 12} cy={-21} r={12} fill="#ffffff" stroke="none" opacity={0.9} />
            <circle cx={cx + 12} cy={9} r={5} fill="#ffffff" stroke="none" opacity={0.65} />
          </g>
        ))}
        {/* Headlight bulb */}
        {light && <circle cx={238} cy={0} r={34} fill="#fff7b8" opacity={0.35} stroke="none" />}
        <circle cx={236} cy={0} r={25} fill={light ? '#fffbe6' : '#6f7f94'} />
      </g>
    </g>
  );
};

// Anglerfish with lure stalk attached properly to the TOP-FRONT of its head (curling over the mouth).
export const Angler: React.FC<{
  x: number;
  y: number;
  s?: number;
  f: number;
  flip?: boolean;
  jawOpen?: number;
  lureGlow?: number;
  mood?: 'sly' | 'angry' | 'scared' | 'soft';
  fusedMale?: boolean;
}> = ({x, y, s = 1, f, flip = false, jawOpen = 0, lureGlow = 1, mood = 'sly', fusedMale = false}) => {
  const bob = Math.sin(f * 0.055) * 9;
  const lureSway = Math.sin(f * 0.09) * 14;
  const finFlap = Math.sin(f * 0.14) * 14;
  const blink = useBlink(f, 130, 20);
  const lx = -215 + lureSway;
  const ly = -255 + Math.cos(f * 0.09) * 10;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${flip ? -s : s} ${s})`}>
      {/* Lure glow behind stalk bulb */}
      {lureGlow > 0.02 && <Glow x={lx} y={ly} r={135 * lureGlow} c="#7dffe6" op={lureGlow} />}
      <g stroke={INK} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
        {/* Tail fin */}
        <path d={`M196,-28 L338,${-126 + finFlap} L310,0 L338,${126 - finFlap} L196,38 Z`} fill="#3b2f52" />
        {/* Dorsal fin */}
        <path d="M55,-176 Q110,-245 162,-142 Z" fill="#3b2f52" />
        {/* Main bulbous body */}
        <path
          d="M-236,8 C-238,-154 -116,-212 36,-194 C168,-178 232,-88 224,10 C216,118 118,186 -18,186 C-152,186 -232,126 -236,8 Z"
          fill="#4c3d68"
        />
        <path d="M-170,-116 Q-35,-188 128,-132" fill="none" stroke="#756199" strokeWidth={18} opacity={0.42} />
        {/* Optional tiny fused male on belly */}
        {fusedMale && (
          <g transform="translate(88 158) rotate(18) scale(0.42)">
            <path d="M40,-10 L120,-42 L112,0 L120,42 L40,12 Z" fill="#8292c4" />
            <ellipse cx={-12} cy={0} rx={68} ry={40} fill="#9aa8d9" />
            <Eye x={-36} y={-8} r={20} side={-1} mood="soft" blink={blink} iris="#ffdf5a" lid="#9aa8d9" line={INK} />
            <path d="M-76,12 Q-56,22 -42,10" fill="none" strokeWidth={6} />
          </g>
        )}
        {/* Open mouth interior */}
        <path
          d={`M-238,${26 - jawOpen * 16} Q-122,${-8 - jawOpen * 26} -40,${56 + jawOpen * 6} Q-112,${124 + jawOpen * 42} -232,${92 + jawOpen * 44} Z`}
          fill="#221736"
        />
        {/* Lower jaw */}
        <path
          d={`M-236,${54 + jawOpen * 32} C-192,${126 + jawOpen * 42} -96,${144 + jawOpen * 30} -28,${92 + jawOpen * 14}`}
          fill="#4c3d68"
        />
        {/* Inward-pointing sharp cartoon teeth */}
        {[-216, -180, -144, -108].map((tx, i) => (
          <path
            key={`ut${i}`}
            d={`M${tx},${34 - jawOpen * 10 + i * 7} l14,${40 + i * 2} l14,-36`}
            fill="#fffdf6"
            strokeWidth={5}
          />
        ))}
        {[-206, -168, -130, -92].map((tx, i) => (
          <path
            key={`lt${i}`}
            d={`M${tx},${78 + jawOpen * 30 + i * 4} l14,-38 l12,40`}
            fill="#fffdf6"
            strokeWidth={5}
          />
        ))}
        {/* Side fin */}
        <g transform={`translate(36 50) rotate(${finFlap * 1.1})`}>
          <path d="M0,0 Q66,-18 76,34 Q42,68 -6,40 Z" fill="#3b2f52" />
        </g>
        {/* Lure stalk attached to the FRONT-TOP of the forehead (above the eye/mouth!) */}
        <path
          d={`M-118,-178 C-148,-315 -225,-342 ${lx},${ly}`}
          fill="none"
          stroke="#6b588c"
          strokeWidth={13}
        />
        <circle cx={lx} cy={ly} r={24} fill={lureGlow > 0.2 ? '#d6fff7' : '#637a78'} strokeWidth={7} />
      </g>
      <Eye x={-100} y={-68} r={48} side={1} mood={mood} blink={blink} look={[-0.5, 0.1]} iris="#ffd23a" lid="#4c3d68" line={INK} />
    </g>
  );
};

export const Jelly: React.FC<{x: number; y: number; s?: number; f: number; c?: string; glow?: boolean; seed?: number}> = ({
  x,
  y,
  s = 1,
  f,
  c = '#ff6fd8',
  glow = true,
  seed = 0,
}) => {
  const pulse = Math.sin(f * 0.08 + seed);
  const bob = Math.sin(f * 0.045 + seed) * 18;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s * (1 + pulse * 0.06)} ${s * (1 - pulse * 0.06)})`}>
      {glow && <Glow x={0} y={-10} r={160} c={c} op={0.95} />}
      {[-62, -28, 8, 44].map((tx, i) => {
        const sw = Math.sin(f * 0.09 + i * 0.9 + seed) * 20;
        return (
          <path
            key={i}
            d={`M${tx},6 C${tx - 24 + sw},76 ${tx + 26 - sw},136 ${tx + sw * 0.6},${198 + (i % 2) * 22}`}
            stroke={c}
            strokeWidth={7}
            strokeLinecap="round"
            fill="none"
            opacity={0.85}
          />
        );
      })}
      <path
        d="M-92,0 C-92,-124 92,-124 92,0 Q62,-12 46,12 Q22,-10 0,12 Q-22,-10 -46,12 Q-62,-12 -92,0 Z"
        fill={c}
        fillOpacity={0.78}
        stroke="#ffffff"
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <path d="M-54,-48 Q-30,-84 12,-78" fill="none" stroke="#ffffff" strokeWidth={8} strokeLinecap="round" opacity={0.55} />
      <circle cx={-34} cy={-38} r={11} fill="#fff" opacity={0.9} />
      <circle cx={20} cy={-38} r={11} fill="#fff" opacity={0.9} />
      <circle cx={-34} cy={-38} r={5} fill={INK} />
      <circle cx={20} cy={-38} r={5} fill={INK} />
    </g>
  );
};

export const SmallFish: React.FC<{
  x: number;
  y: number;
  s?: number;
  f: number;
  c?: string;
  stripe?: string;
  flip?: boolean;
  seed?: number;
}> = ({x, y, s = 1, f, c = '#ff8c42', stripe, flip = false, seed = 0}) => {
  const wag = Math.sin(f * 0.25 + seed) * 10;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} stroke={INK} strokeWidth={6} strokeLinejoin="round">
      <path d={`M52,0 L94,${-32 + wag} L84,0 L94,${32 + wag} Z`} fill={c} />
      <ellipse cx={0} cy={0} rx={58} ry={34} fill={c} />
      {stripe && <path d="M-8,-32 Q-18,0 -8,32 L14,32 Q4,0 14,-32 Z" fill={stripe} stroke="none" />}
      <path d="M-6,-32 Q12,-58 32,-26 Z" fill={c} />
      <circle cx={-28} cy={-8} r={11} fill="#ffffff" strokeWidth={4} />
      <circle cx={-31} cy={-8} r={5.5} fill={INK} stroke="none" />
      <path d="M-50,8 Q-36,16 -28,10" fill="none" strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};

export const InfoPill: React.FC<{x: number; y: number; text: string; color?: string; bg?: string; size?: number}> = ({
  x,
  y,
  text,
  color = '#ffd23a',
  bg = INK,
  size = 44,
}) => {
  const w = Math.max(180, text.length * size * 0.58 + 56);
  const h = size * 1.65;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={bg} opacity={0.9} stroke={color} strokeWidth={4} />
      <text x={0} y={size * 0.34} textAnchor="middle" fontFamily={TITLE_FONT} fontWeight={800} fontSize={size} fill={color}>
        {text}
      </text>
    </g>
  );
};

export const Magnifier: React.FC<{x: number; y: number; r?: number; rot?: number}> = ({x, y, r = 90, rot = 35}) => (
  <g transform={`translate(${x} ${y})`}>
    <g transform={`rotate(${rot})`}>
      <rect x={r - 8} y={-16} width={r * 1.05} height={32} rx={12} fill="#8a5a3a" stroke={INK} strokeWidth={8} />
    </g>
    <circle r={r} fill="#c8f4ff" fillOpacity={0.14} stroke="#ffd23a" strokeWidth={12} />
    <circle r={r + 7} fill="none" stroke={INK} strokeWidth={6} />
    <path d={`M${-r * 0.58},${-r * 0.35} A${r * 0.72},${r * 0.72} 0 0 1 ${-r * 0.15},${-r * 0.68}`} fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
  </g>
);

export const CartoonBus: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#ff5b4d'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={7} strokeLinejoin="round">
    <rect x={-160} y={-78} width={320} height={116} rx={22} fill={c} />
    <rect x={-152} y={-2} width={304} height={18} fill="#ffd23a" stroke="none" />
    {[-124, -64, -4, 56].map(wx => (
      <rect key={wx} x={wx} y={-58} width={48} height={44} rx={8} fill="#b7ebff" />
    ))}
    <rect x={114} y={-58} width={38} height={54} rx={8} fill="#b7ebff" />
    <circle cx={-98} cy={40} r={26} fill="#2a2d3d" />
    <circle cx={-98} cy={40} r={11} fill="#d0d8e8" strokeWidth={4} />
    <circle cx={96} cy={40} r={26} fill="#2a2d3d" />
    <circle cx={96} cy={40} r={11} fill="#d0d8e8" strokeWidth={4} />
  </g>
);

export const Football: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 72}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#ffffff" stroke={INK} strokeWidth={8} />
    <polygon points={`0,${-r * 0.36} ${r * 0.34},${-r * 0.11} ${r * 0.21},${r * 0.29} ${-r * 0.21},${r * 0.29} ${-r * 0.34},${-r * 0.11}`} fill={INK} />
    {[0, 1, 2, 3, 4].map(i => {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      const x1 = Math.cos(a) * r * 0.34, y1 = Math.sin(a) * r * 0.34;
      const x2 = Math.cos(a) * r * 0.85, y2 = Math.sin(a) * r * 0.85;
      return (
        <g key={i}>
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={6} />
          <circle cx={Math.cos(a) * r * 0.92} cy={Math.sin(a) * r * 0.92} r={r * 0.2} fill={INK} />
        </g>
      );
    })}
    <circle r={r} fill="none" stroke={INK} strokeWidth={8} />
  </g>
);

export const LockIcon: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={8} strokeLinejoin="round">
    <path d="M-36,-10 V-52 A36,36 0 0 1 36,-52 V-10" fill="none" stroke="#ffd23a" strokeWidth={18} />
    <path d="M-36,-10 V-52 A36,36 0 0 1 36,-52 V-10" fill="none" stroke={INK} strokeWidth={24} opacity={0.25} />
    <rect x={-56} y={-14} width={112} height={96} rx={18} fill="#ffd23a" />
    <circle cx={0} cy={26} r={14} fill={INK} stroke="none" />
    <path d="M-7,30 L7,30 L10,58 L-10,58 Z" fill={INK} stroke="none" />
  </g>
);

export const HeartIcon: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#ff5a8a'}) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M0,38 C-56,-2 -66,-52 -28,-62 C-8,-68 0,-46 0,-36 C0,-46 8,-68 28,-62 C66,-52 56,-2 0,38 Z"
    fill={c}
    stroke={INK}
    strokeWidth={7}
    strokeLinejoin="round"
  />
);

export const HandIcon: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} stroke={INK} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round">
    <path
      d="M-66,90 L-76,20 C-98,10 -122,-18 -114,-44 C-106,-62 -82,-54 -68,-26 L-64,-120 C-64,-146 -30,-146 -30,-120 L-26,-52 L-22,-154 C-22,-182 14,-182 14,-154 L14,-54 L22,-142 C24,-168 58,-166 56,-140 L48,-46 L66,-108 C72,-130 102,-122 96,-98 L68,26 C64,76 34,116 -2,116 C-38,116 -60,108 -66,90 Z"
      fill="#f4be96"
    />
    <path d="M-40,36 Q0,18 36,36" fill="none" stroke="#cf9066" strokeWidth={6} opacity={0.65} />
  </g>
);

export const TxtL = Txt;
