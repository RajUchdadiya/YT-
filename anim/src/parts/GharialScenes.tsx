import React from 'react';
import {AbsoluteFill, interpolate, random, Easing} from 'remotion';
import {FONT, TITLE_FONT, CREAM, GOLD} from './Text';
import {BigNumber} from './FalconScenes';
import {Scene} from '../types';

// Gharial (Gavialis gangeticus), Chambal river: a male photographed carrying 100+ hatchlings on his
// back (Chambal, 2017); the thin fish-catching snout cannot carry young in the mouth like a mugger;
// adult males grow a pot-shaped "ghara" on the snout tip that buzzes; ~80% of wild gharials live in
// the Chambal. Bright river with ochre ravines and sandbanks. Original flat-vector art.
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080, H = 1920, SURF = 1180;

const SKY: Record<string, {sky: [string, string, string]; water: [string, string, string]; hill: [string, string]}> = {
  day:     {sky: ['#0b3168', '#2c80c4', '#c4e8f4'], water: ['#3f9296', '#20636a', '#0e3338'], hill: ['#b57c48', '#8a5832']},
  sunrise: {sky: ['#16194a', '#64478a', '#ffb070'], water: ['#7c8a80', '#3d5e62', '#16303a'], hill: ['#9a6444', '#6e4030']},
  sunset:  {sky: ['#1a0d38', '#74305e', '#ff9a58'], water: ['#8c6c64', '#4a4052', '#1a1e2e'], hill: ['#7a4438', '#52302c']},
};
const pal = (mood: string) => SKY[mood] || SKY.day;

// ---------------------------------------------------------------- side-view backdrop
const Chambal: React.FC<{t: number; mood: string; surf?: number; sun?: [number, number] | null; sand?: number}> =
  ({t, mood, surf = SURF, sun = [820, 760], sand = 0}) => {
  const p = pal(mood);
  const u = React.useId().replace(/:/g, '');
  const b = surf - 8;
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <linearGradient id={`s${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p.sky[0]} /><stop offset="0.6" stopColor={p.sky[1]} /><stop offset="1" stopColor={p.sky[2]} /></linearGradient>
        <linearGradient id={`w${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p.water[0]} /><stop offset="0.45" stopColor={p.water[1]} /><stop offset="1" stopColor={p.water[2]} /></linearGradient>
        <radialGradient id={`g${u}`}><stop offset="0" stopColor="#fff6d0" stopOpacity={0.85} /><stop offset="1" stopColor={p.sky[2]} stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={surf} fill={`url(#s${u})`} />
      {sun && <><circle cx={sun[0]} cy={sun[1]} r={320} fill={`url(#g${u})`} /><circle cx={sun[0]} cy={sun[1]} r={78} fill="#fff3cc" /></>}
      {/* Chambal ravines: flat-topped, eroded ochre hills */}
      <path d={`M0,${b - 60} L0,${b - 190} L70,${b - 200} L110,${b - 150} L170,${b - 240} L260,${b - 245} L300,${b - 170} L350,${b - 160} L400,${b - 230} L500,${b - 225} L540,${b - 140} L620,${b - 150} L660,${b - 210} L760,${b - 215} L800,${b - 150} L880,${b - 140} L930,${b - 200} L1080,${b - 210} L1080,${b - 60} Z`} fill={p.hill[0]} />
      {[120, 330, 520, 700, 900].map((x, i) => <path key={i} d={`M${x},${b - 60} L${x + 30},${b - 170 + (i % 2) * 30} L${x + 60},${b - 60} Z`} fill={p.hill[1]} opacity={0.7} />)}
      <path d={`M0,${b - 60} L1080,${b - 60} L1080,${b + 4} L0,${b + 4} Z`} fill="#e6cf96" />
      <path d={`M0,${b - 60} L1080,${b - 60}`} stroke="#c8ab70" strokeWidth={6} />
      <rect y={surf} width={W} height={H - surf} fill={`url(#w${u})`} />
      {Array.from({length: 12}).map((_, i) => (
        <rect key={i} x={((random(`wx${i}`) * 1300 + t * (0.6 + random(`wv${i}`))) % 1300) - 150} y={surf + 30 + random(`wy${i}`) * (H - surf - 80)} width={90 + random(`ww${i}`) * 120} height={5} rx={3} fill="#e8fbff" opacity={0.18} />
      ))}
      <path d={Array.from({length: 28}).map((_, i) => `${i ? 'L' : 'M'}${i * 40},${surf + Math.sin(t * 0.12 + i * 0.9) * 5}`).join(' ')} stroke="#f0fbff" strokeWidth={5} fill="none" opacity={0.75} />
      {sun && [0, 1, 2].map(i => <rect key={i} x={sun[0] - 100 + i * 22 + Math.sin(t * 0.1 + i) * 14} y={surf + 10 + i * 14} width={200 - i * 44} height={5} rx={3} fill="#fff6d6" opacity={0.6 - i * 0.15} />)}
      {sand > 0 && (
        <g>
          <path d={`M0,${surf - 40} C${sand * 0.5},${surf - 70} ${sand * 0.85},${surf - 40} ${sand},${surf + 30} C${sand * 0.8},${surf + 70} ${sand * 0.4},${surf + 80} 0,${surf + 80} Z`} fill="#ecd59c" />
          <path d={`M0,${surf - 40} C${sand * 0.5},${surf - 70} ${sand * 0.85},${surf - 40} ${sand},${surf + 30}`} stroke="#fff0c4" strokeWidth={6} fill="none" opacity={0.7} />
        </g>
      )}
    </svg>
  );
};

// Tinted water drawn over the lower part of animals, so they look half-submerged.
const WaterOver: React.FC<{mood: string; surf?: number; op?: number}> = ({mood, surf = SURF, op = 0.62}) => (
  <rect y={surf + 4} width={W} height={H - surf} fill={pal(mood).water[1]} opacity={op} />
);

// ---------------------------------------------------------------- the gharial, side view facing right
// Origin ~ middle of the back at the waterline. Length about 1090 at s=1 (tail -560 .. snout +530).
const COL = {
  adult: {top: '#4f5d36', body: '#77884f', belly: '#d8d29a', band: '#3c4828'},
  baby:  {top: '#7a5c30', body: '#c8a868', belly: '#f2e4b8', band: '#5a4020'},
  female: {top: '#5a6440', body: '#86935e', belly: '#dcd6a2', band: '#444e30'},
};
export const Gharial: React.FC<{x: number; y: number; s?: number; t: number; rot?: number; flip?: boolean; ghara?: number; kind?: keyof typeof COL; jaw?: number; children?: React.ReactNode}> =
  ({x, y, s = 1, t, rot = 0, flip, ghara = 0, kind = 'adult', jaw = 0, children}) => {
  const c = COL[kind];
  const sway = Math.sin(t * 0.12) * 6;
  const detail = s >= 0.25;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
      {/* tail with crest */}
      <g transform={`rotate(${sway} -215 0)`}>
        <path d="M-210,-34 C-320,-30 -450,-14 -565,-2 C-450,12 -320,30 -210,34 Z" fill={c.body} />
        {detail && [0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M${-250 - i * 50},${-30 + i * 4} l0,${60 - i * 8}`} stroke={c.band} strokeWidth={14 - i} opacity={0.55} />)}
        {Array.from({length: 9}).map((_, i) => <polygon key={i} points={`${-232 - i * 36},${-31 + i * 3} ${-246 - i * 36},${-54 + i * 4} ${-260 - i * 36},${-29 + i * 3}`} fill={c.top} />)}
      </g>
      {/* legs */}
      <path d="M-150,30 C-170,70 -190,90 -215,96 L-180,98 C-160,86 -140,64 -128,36 Z" fill={c.top} />
      <path d="M120,30 C130,64 150,84 176,90 L140,96 C120,82 106,60 100,34 Z" fill={c.top} />
      {/* body */}
      <path d="M-222,-14 C-205,-72 -90,-90 40,-82 C110,-78 160,-64 196,-48 L196,30 C150,46 60,58 -40,56 C-140,54 -200,40 -222,22 Z" fill={c.body} />
      <path d="M-210,24 C-120,48 40,58 196,30 L196,40 C120,58 0,66 -90,58 C-160,52 -200,40 -210,24 Z" fill={c.belly} />
      {detail && Array.from({length: 8}).map((_, i) => <ellipse key={i} cx={-170 + i * 44} cy={-76 + Math.abs(i - 4) * 2} rx={14} ry={8} fill={c.top} />)}
      {detail && Array.from({length: 7}).map((_, i) => <ellipse key={`b${i}`} cx={-150 + i * 44} cy={-56} rx={10} ry={6} fill={c.top} opacity={0.6} />)}
      {/* head + long thin snout */}
      <path d="M190,-50 C215,-54 240,-44 258,-26 L505,-16 C520,-16 534,-8 534,2 C534,10 522,14 508,12 L258,10 C232,18 210,24 190,30 Z" fill={c.body} />
      <g transform={`rotate(${jaw * 14} 250 2)`}>
        <path d="M250,2 L505,6 C520,8 528,14 520,20 L250,26 C226,26 206,28 190,30 L196,6 Z" fill={c.belly} />
        {Array.from({length: 20}).map((_, i) => <polygon key={i} points={`${266 + i * 12},4 ${270 + i * 12},${-6} ${274 + i * 12},4`} fill="#fffbea" />)}
      </g>
      {Array.from({length: 20}).map((_, i) => <polygon key={`u${i}`} points={`${260 + i * 12},${-2} ${264 + i * 12},${9} ${268 + i * 12},${-2}`} fill="#fffbea" />)}
      <path d="M258,-2 L506,-2" stroke={c.band} strokeWidth={3} opacity={0.6} />
      <ellipse cx={212} cy={-56} rx={22} ry={16} fill={c.top} />
      <circle cx={216} cy={-60} r={9} fill="#f4d24a" />
      <ellipse cx={217} cy={-60} rx={2.5} ry={7} fill="#1a1a10" />
      {/* ghara: the pot-shaped bulb on an adult male's snout tip */}
      {ghara > 0 && (
        <g transform={`translate(508 -14) scale(${ghara})`}>
          <ellipse cx={0} cy={-10} rx={34} ry={26} fill={c.top} />
          <ellipse cx={-8} cy={-20} rx={12} ry={7} fill="#ffffff" opacity={0.18} />
        </g>
      )}
      {children}
    </g>
  );
};

// Babies sitting on a parent's back/head, in the parent's local coordinates.
const BabyLoad: React.FC<{t: number; n?: number; show?: number; seed?: string; bs?: number; x0?: number}> = ({t, n = 46, show = 1, seed = 'bb', bs = 0.1, x0 = -250}) => {
  const sp = 310 * bs;
  const slots = Array.from({length: n}).map((_, i) => {
    const row = i % 3, col = Math.floor(i / 3);
    return {
      x: x0 + col * sp + random(`${seed}x${i}`) * 14 + row * 10,
      y: (x0 + col * sp < 190 ? -86 : x0 + col * sp < 260 ? -58 : -24) - row * 160 * bs + random(`${seed}y${i}`) * 8,
      r: (random(`${seed}r${i}`) - 0.5) * 34,
      fl: random(`${seed}f${i}`) > 0.6,
    };
  });
  const shown = Math.round(n * show);
  return (
    <g>
      {slots.slice(0, shown).map((b, i) => (
        <Gharial key={i} x={b.x} y={b.y + Math.sin(t * 0.2 + i) * 2} s={bs} t={t + i * 7} rot={b.r} flip={b.fl} kind="baby" />
      ))}
    </g>
  );
};

// ---------------------------------------------------------------- top view (for the croc vs gharial comparison)
const TopCroc: React.FC<{x: number; y: number; s?: number; t: number; kind: 'gharial' | 'mugger' | 'baby'; rot?: number; children?: React.ReactNode}> =
  ({x, y, s = 1, t, kind, rot = 0, children}) => {
  const g = kind !== 'mugger';
  const top = kind === 'mugger' ? '#4e4c36' : kind === 'baby' ? '#7a6840' : '#55653a';
  const body = kind === 'mugger' ? '#6e6a4a' : kind === 'baby' ? '#a08c5a' : '#7c8d52';
  const sw = Math.sin(t * 0.1) * 40;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d={`M-48,410 C-40,600 -10,${780} ${sw},1000 C${10},780 40,600 48,410 Z`} fill={body} />
      {[0, 1, 2, 3, 4].map(i => <rect key={i} x={-26 + i * 2} y={470 + i * 90} width={52 - i * 5} height={12} rx={6} fill={top} />)}
      {[[-1, 40, -1], [1, 40, -1], [-1, 330, 1], [1, 330, 1]].map(([sd, ly, dir], i) => (
        <path key={i} d={`M${sd * 80},${ly} Q${sd * 150},${ly + dir * 20 + Math.sin(t * 0.15 + i) * 8} ${sd * 175},${ly + dir * 70}`} stroke={top} strokeWidth={30} strokeLinecap="round" fill="none" />
      ))}
      <path d="M-82,0 C-135,60 -140,220 -102,360 C-72,420 -40,440 0,446 C40,440 72,420 102,360 C140,220 135,60 82,0 Z" fill={body} />
      {Array.from({length: 6}).map((_, i) => <rect key={`d${i}`} x={-50} y={50 + i * 60} width={100} height={18} rx={9} fill={top} />)}
      {g ? (
        <>
          <path d="M-76,4 C-82,-40 -62,-72 -24,-92 L-18,-420 C-30,-440 -34,-472 0,-480 C34,-472 30,-440 18,-420 L24,-92 C62,-72 82,-40 76,4 Z" fill={body} />
          {Array.from({length: 16}).map((_, i) => (
            <g key={i}><line x1={-18} y1={-110 - i * 19} x2={-32} y2={-104 - i * 19} stroke="#fffbea" strokeWidth={5} /><line x1={18} y1={-110 - i * 19} x2={32} y2={-104 - i * 19} stroke="#fffbea" strokeWidth={5} /></g>
          ))}
          <circle cx={-9} cy={-462} r={5} fill="#1a1a10" /><circle cx={9} cy={-462} r={5} fill="#1a1a10" />
        </>
      ) : (
        <>
          <path d="M-84,4 C-94,-60 -86,-150 -74,-230 C-62,-292 -30,-314 0,-316 C30,-314 62,-292 74,-230 C86,-150 94,-60 84,4 Z" fill={body} />
          {Array.from({length: 9}).map((_, i) => (
            <g key={i}><line x1={-80 + i * 0.5} y1={-60 - i * 26} x2={-94} y2={-54 - i * 26} stroke="#fffbea" strokeWidth={6} /><line x1={80 - i * 0.5} y1={-60 - i * 26} x2={94} y2={-54 - i * 26} stroke="#fffbea" strokeWidth={6} /></g>
          ))}
          <circle cx={-12} cy={-294} r={6} fill="#1a1a10" /><circle cx={12} cy={-294} r={6} fill="#1a1a10" />
        </>
      )}
      {[-1, 1].map(sd => (
        <g key={sd}><ellipse cx={sd * 44} cy={-36} rx={22} ry={18} fill={top} /><circle cx={sd * 46} cy={-38} r={10} fill="#f4d24a" /><ellipse cx={sd * 46} cy={-38} rx={2.5} ry={8} fill="#1a1a10" /></g>
      ))}
      {children}
    </g>
  );
};

// Top-down river surface.
const WaterTop: React.FC<{t: number; tint?: string}> = ({t, tint = '#1e6a72'}) => {
  const u = React.useId().replace(/:/g, '');
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs><linearGradient id={`t${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b2c40" /><stop offset="0.32" stopColor={tint} /><stop offset="1" stopColor="#2f8f8a" /></linearGradient></defs>
      <rect width={W} height={H} fill={`url(#t${u})`} />
      {Array.from({length: 18}).map((_, i) => {
        const r = ((t * 1.2 + random(`rr${i}`) * 200) % 200);
        return <ellipse key={i} cx={random(`rx${i}`) * W} cy={600 + random(`ry${i}`) * 1250} rx={r * 1.4} ry={r * 0.5} fill="none" stroke="#dff8f4" strokeWidth={4} opacity={0.25 * (1 - r / 200)} />;
      })}
    </svg>
  );
};

const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; op?: number; font?: string}> = ({x, y, text, size = 44, color = CREAM, op = 1, font = FONT}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} textAnchor="middle" fontFamily={font} opacity={op}
    style={{paintOrder: 'stroke', stroke: 'rgba(16,20,10,0.8)', strokeWidth: 9}}>{text}</text>
);

const Fish: React.FC<{x: number; y: number; s?: number; t: number; c?: string; flip?: boolean; rot?: number}> = ({x, y, s = 1, t, c = '#d8dcc0', flip, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
    <polygon points={`-40,0 -66,${-20 + Math.sin(t * 0.4) * 5} -66,${20 + Math.sin(t * 0.4) * 5}`} fill={c} />
    <ellipse rx={46} ry={18} fill={c} />
    <circle cx={26} cy={-5} r={4} fill="#222" />
  </g>
);

const Pot: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={30} rx={110} ry={100} fill="#c0602e" />
    <rect x={-50} y={-82} width={100} height={40} fill="#a84e22" />
    <ellipse cx={0} cy={-84} rx={66} ry={16} fill="#d87a42" />
    <ellipse cx={0} cy={-84} rx={44} ry={9} fill="#5a2a12" />
    <path d="M-100,20 C-60,40 60,40 100,20" stroke="#f0c06a" strokeWidth={8} fill="none" />
    <ellipse cx={-50} cy={-10} rx={22} ry={40} fill="#ffffff" opacity={0.15} />
  </g>
);

const Ripples: React.FC<{x: number; y: number; t: number; n?: number; w?: number}> = ({x, y, t, n = 3, w = 1}) => (
  <g>{Array.from({length: n}).map((_, i) => {
    const r = ((t * 2 + i * 30) % 90);
    return <ellipse key={i} cx={x} cy={y} rx={r * 3 * w} ry={r * 0.4} fill="none" stroke="#effcff" strokeWidth={4} opacity={0.7 * (1 - r / 90)} />;
  })}</g>
);

// ---------------------------------------------------------------- scenes
// 1. Hook: a huge male gharial glides across the bright Chambal with 100 babies riding on him.
export const GhHook: React.FC<V> = ({f, dur, sc}) => {
  const x = interpolate(f, [0, dur], [-90, -40], clamp);
  const surf = 1090;
  return (
    <AbsoluteFill>
      <Chambal t={f} mood={sc.mood} sun={[880, 600]} surf={surf} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Ripples x={x + 1060} y={surf + 6} t={f} w={1.3} />
        <Gharial x={x} y={surf + 4 + Math.sin(f * 0.08) * 5} s={2.0} t={f} ghara={1}>
          <BabyLoad t={f} n={42} bs={0.12} x0={-160} />
        </Gharial>
        <WaterOver mood={sc.mood} surf={surf} />
        {[0, 1, 2, 3].map(i => (
          <Gharial key={i} x={((f * 2.2 + i * 300) % 1300) - 120} y={surf + 140 + i * 90} s={0.2} t={f + i * 5} kind="baby" />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// 2. Myth vs truth: from above, a broad-snouted mugger gets a red X, then the thin-snouted gharial a tick.
export const GhNotCroc: React.FC<V> = ({f, dur}) => {
  const half = dur * 0.42;
  const mIn = interpolate(f, [0, 10], [400, 0], {...clamp, easing: Easing.out(Easing.cubic)});
  const xk = interpolate(f, [half - 18, half - 8], [0, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  const swap = interpolate(f, [half, half + 14], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const tick = interpolate(f, [half + 16, half + 26], [0, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  return (
    <AbsoluteFill>
      <WaterTop t={f} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(${-swap * 1100} 0)`}>
          <TopCroc x={540} y={1140 + mIn} s={1.05} t={f} kind="mugger" />
          <Label x={540} y={760} text="मगरमच्छ?" size={60} color={CREAM} />
          <g transform={`translate(540 1000) scale(${xk})`}>
            <path d="M-170,-170 L170,170 M170,-170 L-170,170" stroke="#ff4a3a" strokeWidth={36} strokeLinecap="round" />
          </g>
        </g>
        <g transform={`translate(${(1 - swap) * 1100} 0)`}>
          <TopCroc x={540} y={1240} s={0.95} t={f} kind="gharial" />
          <g transform={`translate(800 900) scale(${tick})`}>
            <circle r={70} fill="#2fbf6a" />
            <path d="M-34,2 L-8,30 L38,-28" stroke="#ffffff" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
          <Label x={330} y={920} text="घड़ियाल" size={58} color={GOLD} font={TITLE_FONT} op={tick} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// 3. Thin snout = fish trap: underwater, a sideways snap catches a fish from a passing school.
export const GhFish: React.FC<V> = ({f, dur, sc}) => {
  const surf = 700;
  const at = dur * 0.45;
  const snap = interpolate(f, [at - 6, at, at + 10], [0, -16, 0], clamp);
  const caught = f >= at;
  return (
    <AbsoluteFill>
      <Chambal t={f} mood={sc.mood} surf={surf} sun={null} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <rect y={surf} width={W} height={H - surf} fill="#0c3a40" opacity={0.25} />
        {Array.from({length: 7}).map((_, i) => {
          const fx = 1150 - ((f * 4 + i * 70) % 1400);
          const fy = 1020 + (i % 3) * 50 + Math.sin(f * 0.1 + i) * 10;
          if (caught && i === 3) return null;
          return <Fish key={i} x={fx} y={fy} s={0.55} t={f + i * 4} flip />;
        })}
        <Gharial x={260} y={1130} s={0.95} t={f} rot={snap} jaw={caught ? 0.25 : 0.6 * interpolate(f, [at - 20, at - 6], [0, 1], clamp)}>
          {caught && <Fish x={430} y={8} s={0.7} t={f} c="#f0d070" rot={70} />}
        </Gharial>
        {[0, 1, 2, 3, 4].map(i => (
          <circle key={i} cx={680 + i * 30} cy={1000 - ((f * 3 + i * 40) % 300)} r={6 + i} fill="#e8fbff" opacity={0.35} />
        ))}
        <Label x={720} y={900} text="झटाक!" size={70} color={GOLD} font={TITLE_FONT} op={interpolate(f, [at, at + 4, at + 30, at + 40], [0, 1, 1, 0], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

// 4. Re-hook: close-up of the snout tip; the ghara grows, then a clay pot appears beside it.
export const GhGhara: React.FC<V> = ({f, dur, sc}) => {
  const grow = interpolate(f, [6, dur * 0.45], [0, 1.25], {...clamp, easing: Easing.out(Easing.back(1.4))});
  const pot = interpolate(f, [dur * 0.5, dur * 0.5 + 12], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.8))});
  const s = 1.7;
  const gx = -60 + 508 * s, gy = 1200 - 34 * s;
  return (
    <AbsoluteFill>
      <Chambal t={f} mood={sc.mood} sun={[300, 760]} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Gharial x={-60} y={1200} s={s} t={f} ghara={grow} />
        <WaterOver mood={sc.mood} />
        <circle cx={gx} cy={gy} r={120} fill="none" stroke={GOLD} strokeWidth={8} opacity={interpolate(f, [10, 20], [0, 1], clamp)} strokeDasharray="22 14" />
        <g opacity={pot}>
          <Pot x={540} y={1000} s={0.8 * pot} />
          <path d={`M640,1010 Q${gx - 40},990 ${gx - 60},${gy - 70}`} stroke={CREAM} strokeWidth={6} fill="none" strokeDasharray="14 12" />
          <Label x={540} y={870} text="घड़ा" size={60} color={GOLD} font={TITLE_FONT} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// 5. The buzz: sound rings pulse out of the ghara, females surface and come closer; then the name.
export const GhBuzz: React.FC<V> = ({f, dur, sc}) => {
  const gx = 120 + 508 * 1.0, gy = SURF - 30;
  const fem = interpolate(f, [dur * 0.25, dur * 0.55], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const name = interpolate(f, [dur * 0.62, dur * 0.62 + 12], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.8))});
  return (
    <AbsoluteFill>
      <Chambal t={f} mood={sc.mood} sun={[860, 740]} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {Array.from({length: 4}).map((_, i) => {
          const d = (f - i * 9) % 36;
          const r = d * 9;
          return d > 0 ? <circle key={i} cx={gx} cy={gy - 10} r={r} fill="none" stroke={GOLD} strokeWidth={8} opacity={Math.max(0, 1 - r / 324)} /> : null;
        })}
        <Gharial x={120} y={SURF + 20 + Math.sin(f * 1.4) * 2} s={1.0} t={f} ghara={1} />
        {[0, 1].map(i => (
          <g key={i} opacity={fem}>
            <Gharial x={1180 - fem * (320 - i * 60)} y={SURF + 20 + i * 90} s={0.55} t={f + i * 11} flip kind="female" />
          </g>
        ))}
        <WaterOver mood={sc.mood} />
        {[0, 1].map(i => <Label key={i} x={820 - i * 60} y={SURF - 30 - i * 40 - fem * 30} text="♥" size={54} color="#ff7a8a" op={fem * (0.5 + 0.5 * Math.sin(f * 0.2 + i))} />)}
        <g transform={`translate(540 860) scale(${name})`}>
          <rect x={-330} y={-90} width={660} height={150} rx={30} fill="#fff6e0" stroke="#3a2a1a" strokeWidth={6} />
          <text x={0} y={18} fontSize={72} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill="#b0461a">घड़ा → घड़ियाल</text>
        </g>
        <Label x={gx - 130} y={gy - 150} text="भ्र्र्र्र…" size={50} color={GOLD} op={interpolate(f, [4, 10], [0, 1], clamp) * (1 - name)} />
      </svg>
    </AbsoluteFill>
  );
};

// 6. Payoff: the snout is too thin to carry young, so the babies climb from the sandbank onto dad's back.
export const GhBack: React.FC<V> = ({f, dur, sc}) => {
  const n = 30;
  const s = 0.9, px = 470, py = SURF - 4;
  const go = interpolate(f, [dur * 0.78, dur], [0, 90], clamp);
  return (
    <AbsoluteFill>
      <Chambal t={f} mood={sc.mood} sun={[860, 740]} sand={420} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Gharial x={px + go} y={py} s={s} t={f} ghara={1}>
          {Array.from({length: n}).map((_, i) => {
            const row = i % 3, col = Math.floor(i / 3);
            const tx = -250 + col * 46 + row * 14, ty = -88 - row * 20;
            const start = (i / n) * dur * 0.6;
            const k = interpolate(f, [start, start + 14], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
            if (k <= 0) return null;
            const sx = (60 + (i % 6) * 55 - px) / s, sy = -40 / s;
            const hop = Math.sin(k * Math.PI) * 60;
            return <Gharial key={i} x={sx + (tx - sx) * k} y={sy + (ty - sy) * k - hop} s={0.14} t={f + i * 5} rot={(random(`k${i}`) - 0.5) * 30} kind="baby" />;
          })}
        </Gharial>
        {Array.from({length: 6}).map((_, i) => {
          const left = n - Math.floor(interpolate(f, [0, dur * 0.6], [0, n], clamp));
          return i < Math.ceil(left / 5) ? <Gharial key={`w${i}`} x={60 + i * 55} y={SURF - 34 + (i % 2) * 8} s={0.14} t={f + i * 9} kind="baby" /> : null;
        })}
        <WaterOver mood={sc.mood} />
      </svg>
    </AbsoluteFill>
  );
};

// 7. 80% of all wild gharials live in the Chambal: 10 icons, 8 glow gold, and a counter.
export const GhCount: React.FC<V> = ({f, dur, sc, fps}) => (
  <AbsoluteFill>
    <Chambal t={f} mood={sc.mood} sun={null} />
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <WaterOver mood={sc.mood} op={0.2} />
      {Array.from({length: 10}).map((_, i) => {
        const on = i < 8 && f > 6 + i * (dur * 0.6 / 8);
        const x = 270 + (i % 5) * 135, y = 1230 + Math.floor(i / 5) * 140;
        const k = interpolate(f, [i * 3, i * 3 + 8], [0, 1], clamp);
        return (
          <g key={i} opacity={k}>
            {on && <ellipse cx={x} cy={y + 6} rx={64} ry={22} fill={GOLD} opacity={0.45} style={{filter: 'blur(8px)'}} />}
            <g opacity={on ? 1 : 0.4}><Gharial x={x - 6} y={y} s={0.115} t={f + i * 6} kind={on ? 'adult' : 'baby'} /></g>
          </g>
        );
      })}
      <Label x={540} y={1450} text="10 में से 8: चंबल" size={44} color={GOLD} op={interpolate(f, [dur * 0.6, dur * 0.7], [0, 1], clamp)} />
    </svg>
    <BigNumber f={f} dur={dur} fps={fps} to={sc.counter?.to ?? 80} label={sc.counter?.label ?? ''} top={700} plus={false} suffix="%" />
  </AbsoluteFill>
);

// 8. Outro: who is the better parent? Gharial dad with babies on his head vs mugger mum with a baby in her jaws.
export const GhOutro: React.FC<V> = ({f}) => {
  const vs = 1 + Math.sin(f * 0.15) * 0.06;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <rect width={540} height={H} fill="#1d6a6e" />
        <rect x={540} width={540} height={H} fill="#7a5a2e" />
        <rect width={W} height={600} fill="#0b1e2a" opacity={0.65} />
        <TopCroc x={300} y={1080} s={0.55} t={f} kind="gharial">
          {Array.from({length: 9}).map((_, i) => (
            <TopCroc key={i} x={(i % 3 - 1) * 70} y={0 + Math.floor(i / 3) * 130} s={0.22} t={f + i * 7} kind="baby" rot={(random(`o${i}`) - 0.5) * 50} />
          ))}
        </TopCroc>
        <TopCroc x={780} y={1080} s={0.6} t={f} kind="mugger">
          <TopCroc x={110} y={-200} s={0.22} t={f} kind="baby" rot={70} />
        </TopCroc>
        <g transform={`translate(540 980) scale(${vs})`}>
          <circle r={74} fill="#16120c" stroke={GOLD} strokeWidth={8} />
          <text x={0} y={22} fontSize={64} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill={GOLD}>VS</text>
        </g>
        <Label x={330} y={1420} text="पापा घड़ियाल" size={48} color={CREAM} />
        <Label x={750} y={1420} text="मम्मी मगर" size={48} color={CREAM} />
      </svg>
    </AbsoluteFill>
  );
};

export const GHARIAL_VISUALS: Record<string, React.FC<V>> = {
  gh_hook: GhHook, gh_notcroc: GhNotCroc, gh_fish: GhFish, gh_ghara: GhGhara, gh_buzz: GhBuzz,
  gh_back: GhBack, gh_count: GhCount, gh_outro: GhOutro,
};
