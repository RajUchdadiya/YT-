import React from 'react';
import {AbsoluteFill, interpolate, random, spring, Easing} from 'remotion';
import {FONT, TITLE_FONT, CREAM, GOLD, TEAL} from './Text';
import {Scene} from '../types';

// Pronghorn (Antilocapra americana): America's fastest land animal (~55 mph sprint, ~45 mph held over
// ~1.2 mi, Byers 1997). "Ghosts of predators past": its speed may come from the extinct Ice Age
// "American cheetah" (Miracinonyx), whose teeth show it ate pronghorn; 2026 ancient DNA shows that cat
// was a puma relative, not a cheetah. Original flat-vector art. Visual action stays between y 700 and
// 1480; all labels stay inside the phone safe zone (x 170..910).
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080, H = 1920;
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
const mod = (a: number, n: number) => ((a % n) + n) % n;

// ---------------------------------------------------------------- palettes
type Pal = {sky: [string, string, string]; far: string; farDark: string; snow: string; mid: string; grass: [string, string]; sage: string; sun: string; cloud: string};
const PAL: Record<string, Pal> = {
  day:    {sky: ['#1c63c9', '#4fa3ec', '#d6efff'], far: '#6d86bb', farDark: '#566c9e', snow: '#f6faff', mid: '#9ab06a', grass: ['#ecc966', '#bf8a38'], sage: '#7c9a6e', sun: '#fff7cf', cloud: '#ffffff'},
  golden: {sky: ['#120f3c', '#7a3a6a', '#ff9a5a'], far: '#7d5784', farDark: '#62436c', snow: '#ffe3c6', mid: '#a5713f', grass: ['#f2b55a', '#a3602a'], sage: '#6c6646', sun: '#fff1b0', cloud: '#ffd6b0'},
  ice:    {sky: ['#3466a6', '#93c2e6', '#eef8ff'], far: '#8ca8c9', farDark: '#7090b4', snow: '#ffffff', mid: '#c6d6e2', grass: ['#e4edf2', '#a4b9c9'], sage: '#8597a6', sun: '#ffffff', cloud: '#ffffff'},
};

// Teton-like jagged range (x, height above the horizon), tiles every 1600 px
const RANGE: [number, number][] = [[0, 0], [110, -120], [210, -80], [320, -250], [390, -200], [470, -430], [530, -300], [600, -360], [690, -210], [790, -280], [900, -110], [1030, -210], [1170, -80], [1310, -180], [1460, -60], [1600, 0]];

export const Prairie: React.FC<{t: number; pal?: string; scroll?: number; horizon?: number; sun?: [number, number] | null; streaks?: number; road?: boolean; mammoths?: boolean; snowfall?: boolean}> =
  ({t, pal = 'day', scroll = 0, horizon = 1120, sun = [800, 860], streaks = 0, road = false, mammoths = false, snowfall = false}) => {
  const p = PAL[pal] || PAL.day;
  const u = React.useId().replace(/:/g, '');
  const HZ = horizon;
  const rangeOff = -mod(scroll * 0.04, 1600);
  const range = (dx: number) => {
    const pts = RANGE.map(([x, y]) => `${x + dx},${HZ + y}`).join(' ');
    return (
      <g key={dx}>
        <polygon points={`${pts} ${1600 + dx},${HZ + 10} ${dx},${HZ + 10}`} fill={p.far} />
        {RANGE.slice(1, -1).map(([x, y], i) => {
          const [nx, ny] = RANGE[i + 2];
          return <polygon key={i} points={`${x + dx},${HZ + y} ${nx + dx},${HZ + ny} ${(x + nx) / 2 + dx},${HZ}`} fill={p.farDark} opacity={0.55} />;
        })}
        {RANGE.slice(1, -1).map(([x, y], i) => {
          if (y > -190) return null;
          const [px, py] = RANGE[i], [nx, ny] = RANGE[i + 2];
          const k = pal === 'ice' ? 0.55 : 0.3;
          const l = [x + (px - x) * k, y + (py - y) * k], r = [x + (nx - x) * k, y + (ny - y) * k];
          return <polygon key={`s${i}`} points={`${x + dx},${HZ + y} ${r[0] + dx},${HZ + r[1]} ${(x + r[0]) / 2 + dx},${HZ + (y + r[1]) / 2 + 16} ${(x + l[0]) / 2 + dx},${HZ + (y + l[1]) / 2 + 8} ${l[0] + dx},${HZ + l[1]}`} fill={p.snow} />;
        })}
      </g>
    );
  };
  const hillOff = mod(scroll * 0.18, 540);
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <linearGradient id={`sk${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p.sky[0]} /><stop offset="0.66" stopColor={p.sky[1]} /><stop offset="1" stopColor={p.sky[2]} /></linearGradient>
        <linearGradient id={`gr${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p.grass[0]} /><stop offset="1" stopColor={p.grass[1]} /></linearGradient>
        <radialGradient id={`sg${u}`}><stop offset="0" stopColor={p.sun} stopOpacity={0.95} /><stop offset="1" stopColor={p.sky[2]} stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={HZ + 20} fill={`url(#sk${u})`} />
      {sun && <>
        <circle cx={sun[0]} cy={sun[1]} r={330} fill={`url(#sg${u})`} />
        <circle cx={sun[0]} cy={sun[1]} r={78} fill={p.sun} />
      </>}
      {/* soft drifting clouds */}
      {[[140, 800, 1.1], [620, 720, 1.4], [980, 860, 0.9], [380, 940, 0.8]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${mod(x - t * 0.6 - scroll * 0.01, 1400) - 160} ${y}) scale(${s})`} fill={p.cloud} opacity={0.75}>
          <ellipse cx={0} cy={0} rx={90} ry={26} /><ellipse cx={-40} cy={-16} rx={46} ry={30} /><ellipse cx={30} cy={-22} rx={54} ry={36} />
        </g>
      ))}
      {range(rangeOff)}{range(rangeOff + 1600)}
      {/* rolling foothills */}
      <path d={`M${-hillOff},${HZ} ${Array.from({length: 5}).map((_, i) => `q135,-60 270,0 q135,50 270,0`).join(' ')} L${1080 + 540},${HZ + 40} L${-hillOff},${HZ + 40} Z`} fill={p.mid} />
      {mammoths && [0, 1, 2].map(i => <Mammoth key={i} x={mod(200 + i * 330 - scroll * 0.25 + t * 0.6, 1300) - 110} y={HZ + 6 + i * 6} s={0.42 + i * 0.05} t={t + i * 20} color={p.farDark} />)}
      <rect y={HZ} width={W} height={H - HZ} fill={`url(#gr${u})`} />
      {road && <g>
        <rect y={HZ + 170} width={W} height={92} fill="#5d5a57" />
        <rect y={HZ + 170} width={W} height={8} fill="#8b8782" />
        <rect y={HZ + 254} width={W} height={8} fill="#3f3d3a" />
        {Array.from({length: 9}).map((_, i) => <rect key={i} x={mod(i * 150 - scroll, 1350) - 150} y={HZ + 212} width={80} height={8} rx={4} fill="#f2cc4a" />)}
      </g>}
      {/* sagebrush in depth rows (nearer rows pass faster) */}
      {Array.from({length: 26}).map((_, i) => {
        const d = random(`sb${i}`);
        const y = HZ + 20 + d * d * (H - HZ - 40);
        if (road && y > HZ + 150 && y < HZ + 280) return null;
        const k = 0.25 + d * 1.6;
        const x = mod(random(`sx${i}`) * 1500 - scroll * k, 1500) - 200;
        const s = 0.35 + d * 1.3;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
            <ellipse cx={0} cy={-14} rx={40} ry={20} fill={p.sage} />
            <ellipse cx={-22} cy={-24} rx={22} ry={16} fill={p.sage} />
            <ellipse cx={20} cy={-26} rx={24} ry={18} fill={p.sage} />
            <ellipse cx={8} cy={-34} rx={16} ry={9} fill="#ffffff" opacity={0.18} />
          </g>
        );
      })}
      {/* speed streaks */}
      {streaks > 0 && Array.from({length: 16}).map((_, i) => {
        const y = HZ + 40 + random(`st${i}`) * (H - HZ - 60);
        const x = mod(random(`stx${i}`) * 1600 - t * 70, 1600) - 300;
        return <rect key={i} x={x} y={y} width={180 + random(`sl${i}`) * 220} height={5} rx={3} fill="#ffffff" opacity={streaks * 0.45} />;
      })}
      {snowfall && Array.from({length: 70}).map((_, i) => {
        const x = mod(random(`fx${i}`) * 1200 - t * 3 - scroll * 0.3, 1200) - 60;
        const y = mod(random(`fy${i}`) * 1920 + t * (3 + random(`fv${i}`) * 3), 1920);
        return <circle key={i} cx={x} cy={y} r={2 + random(`fr${i}`) * 4} fill="#ffffff" opacity={0.75} />;
      })}
    </svg>
  );
};

const Mammoth: React.FC<{x: number; y: number; s: number; t: number; color: string}> = ({x, y, s, t, color}) => {
  const sw = Math.sin(t * 0.1) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${-s} ${s})`} fill={color}>
      <path d="M-120,-60 C-130,-150 -60,-200 10,-196 C70,-194 110,-160 116,-110 L120,-60 Z" />
      <circle cx={100} cy={-150} r={48} />
      <path d="M130,-140 C160,-100 150,-40 160,-10 L144,-6 C130,-40 132,-90 118,-120 Z" />
      <path d="M128,-112 C170,-110 186,-80 176,-56" stroke="#f3ead8" strokeWidth={9} fill="none" strokeLinecap="round" />
      {[-90, -50, 40, 80].map((lx, i) => <rect key={i} x={lx - 14} y={-70} width={28} height={70} rx={8} transform={`rotate(${i % 2 ? sw : -sw} ${lx} -70)`} />)}
    </g>
  );
};

// ---------------------------------------------------------------- legs
type Leg = {x: number; y: number; p: number; near: boolean; hind: boolean};
const LegG: React.FC<{l: Leg; cyc: number; run: number; amp: number; L1: number; L2: number; w1: number; w2: number; col: string; low: string; hoof: string; paw?: boolean}> =
  ({l, cyc, run, amp, L1, L2, w1, w2, col, low, hoof, paw}) => {
  const s = Math.sin(cyc + l.p);
  const fold = Math.max(0, Math.cos(cyc + l.p));
  const a1 = -run * s * amp + (l.hind ? -12 : 0);
  const a2 = l.hind ? 22 - run * fold * 55 : run * fold * 95;
  return (
    <g transform={`translate(${l.x} ${l.y}) rotate(${a1})`}>
      <path d={`M${-w1},-6 L${w1},-6 L${w2},${L1} L${-w2},${L1} Z`} fill={col} />
      <circle cx={0} cy={L1} r={w2} fill={col} />
      <g transform={`translate(0 ${L1}) rotate(${a2})`}>
        <path d={`M${-w2},0 L${w2},0 L${w2 * 0.75},${L2} L${-w2 * 0.75},${L2} Z`} fill={low} />
        {paw ? <ellipse cx={w2 * 0.5} cy={L2} rx={w2 * 1.35} ry={w2 * 0.7} fill={low} />
          : <path d={`M${-w2 * 0.9},${L2 - 2} L${w2 * 1.1},${L2 - 2} L${w2 * 1.4},${L2 + 9} L${-w2},${L2 + 9} Z`} fill={hoof} />}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- the pronghorn
// Side view facing right, hooves at (0,0). Tan back, white belly + rump, two white throat bands,
// black pronged horns, black nose and face stripe, very large eyes.
export const Pronghorn: React.FC<{x: number; y: number; s?: number; t: number; run?: number; flip?: boolean; sil?: string; phase?: number; uid: string; speed?: number}> =
  ({x, y, s = 1, t, run = 1, flip, sil, phase = 0, uid, speed = 0.55}) => {
  const c = (col: string) => sil || col;
  const TAN = '#c98640', TAN2 = '#9e6229', WHITE = '#f8f2e6', BLACK = '#1d1612';
  const cyc = t * speed + phase;
  const bob = run ? -Math.abs(Math.sin(cyc)) * 12 * run : Math.sin(t * 0.07 + phase) * 1.5;
  const pitch = run ? Math.sin(cyc) * 3 * run : 0;
  const neck = run ? 20 * run + Math.sin(cyc) * 3 : Math.sin(t * 0.05 + phase) * 3;
  const legs: Leg[] = [
    {x: 66, y: -150, p: 0, near: false, hind: false}, {x: -84, y: -156, p: Math.PI + 0.5, near: false, hind: true},
    {x: 84, y: -150, p: 0.75, near: true, hind: false}, {x: -66, y: -156, p: Math.PI + 1.25, near: true, hind: true},
  ];
  const leg = (l: Leg, i: number) => (
    <LegG key={i} l={l} cyc={cyc} run={run} amp={l.hind ? 40 : 46} L1={74} L2={78} w1={l.hind ? 20 : 14} w2={7}
      col={c(l.near ? TAN : TAN2)} low={c(l.near ? '#e9d6b6' : '#b89670')} hoof={c(BLACK)} />
  );
  const body = 'M-132,-178 C-134,-212 -80,-226 0,-224 C70,-222 108,-212 118,-186 C126,-160 112,-134 80,-130 L-80,-128 C-118,-130 -130,-150 -132,-178 Z';
  const neckD = 'M62,-214 C84,-262 108,-306 128,-338 L172,-322 C152,-286 136,-236 126,-168 Z';
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <g transform={`translate(0 ${bob})`}>{legs.filter(l => !l.near).map(leg)}</g>
      <g transform={`translate(0 ${bob}) rotate(${pitch} 0 -170)`}>
        <defs>
          <clipPath id={`pb${uid}`}><path d={body} /></clipPath>
          <clipPath id={`pn${uid}`}><path d={neckD} /></clipPath>
        </defs>
        <ellipse cx={-138} cy={-196} rx={9} ry={15} fill={c(WHITE)} />
        <path d={body} fill={c(TAN)} />
        {!sil && <g clipPath={`url(#pb${uid})`}>
          <path d="M-150,-214 C-60,-236 60,-236 140,-216 L140,-260 L-150,-260 Z" fill={TAN2} opacity={0.55} />
          <path d="M-160,-150 C-70,-162 40,-166 150,-152 L150,-100 L-160,-100 Z" fill={WHITE} />
          <circle cx={-128} cy={-178} r={40} fill={WHITE} />
          <path d="M-90,-176 C-40,-160 10,-164 40,-170" stroke="#ffffff" strokeWidth={6} fill="none" opacity={0.25} strokeLinecap="round" />
        </g>}
        <g transform={`rotate(${neck} 92 -200)`}>
          <path d={neckD} fill={c(TAN)} />
          {!sil && <g clipPath={`url(#pn${uid})`}>
            <path d="M50,-262 L190,-282 L190,-266 L50,-244 Z" fill={WHITE} />
            <path d="M50,-222 L190,-242 L190,-226 L50,-204 Z" fill={WHITE} />
            <path d="M60,-216 C82,-262 106,-304 126,-334" stroke={TAN2} strokeWidth={10} fill="none" />
          </g>}
          {/* ears + horns behind the head */}
          <path d="M130,-352 C112,-392 118,-410 126,-414 C140,-398 148,-372 144,-352 Z" fill={c(TAN)} />
          {!sil && <path d="M132,-360 C122,-388 124,-400 127,-404 C136,-392 140,-374 139,-360 Z" fill="#e9c9a0" />}
          <path d="M140,-362 C136,-396 138,-426 130,-446 C126,-456 118,-454 116,-446" stroke={c('#2a201a')} strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d="M138,-404 L156,-414" stroke={c('#2a201a')} strokeWidth={8} strokeLinecap="round" />
          <path d="M152,-364 C150,-398 152,-428 144,-450 C140,-460 132,-458 130,-450" stroke={c(BLACK)} strokeWidth={10} fill="none" strokeLinecap="round" />
          <path d="M151,-408 L172,-418" stroke={c(BLACK)} strokeWidth={9} strokeLinecap="round" />
          {/* head */}
          <path d="M122,-352 C138,-376 178,-374 194,-352 L232,-306 C240,-296 234,-282 222,-282 C204,-284 188,-290 174,-298 C148,-312 126,-330 122,-352 Z" fill={c(TAN)} />
          {!sil && <>
            <path d="M146,-318 C168,-302 196,-292 224,-284 C206,-280 184,-286 166,-296 C154,-304 148,-310 146,-318 Z" fill={WHITE} />
            <path d="M172,-350 L226,-302 L216,-292 L164,-340 Z" fill={BLACK} opacity={0.85} />
            <ellipse cx={227} cy={-293} rx={11} ry={10} fill={BLACK} />
            <circle cx={160} cy={-346} r={10} fill={BLACK} />
            <circle cx={163} cy={-350} r={3.4} fill="#ffffff" />
          </>}
        </g>
      </g>
      <g transform={`translate(0 ${bob})`}>{legs.filter(l => l.near).map(leg)}</g>
    </g>
  );
};

// ---------------------------------------------------------------- big cats and canids
type Kind = 'ice' | 'cheetah' | 'puma' | 'wolf' | 'coyote';
const KC: Record<Kind, {body: string; dark: string; belly: string}> = {
  ice:     {body: '#c99b5f', dark: '#9c7040', belly: '#efe0c2'},
  cheetah: {body: '#e8b752', dark: '#b8862e', belly: '#f7ecd2'},
  puma:    {body: '#b98a58', dark: '#8a6036', belly: '#efe2c8'},
  wolf:    {body: '#8f8c88', dark: '#5c5a58', belly: '#dcd8d0'},
  coyote:  {body: '#b58f62', dark: '#7a5c3c', belly: '#ebdfc6'},
};

// Side view facing right, paws at (0,0). ghost (0..1): a glowing see-through cyan spirit.
export const Runner: React.FC<{kind: Kind; x: number; y: number; s?: number; t: number; run?: number; flip?: boolean; ghost?: number; uid: string; phase?: number; speed?: number; droop?: number}> =
  ({kind, x, y, s = 1, t, run = 1, flip, ghost = 0, uid, phase = 0, speed = 0.5, droop = 0}) => {
  const k = KC[kind];
  const sil = ghost ? '#c6fbff' : undefined;
  const c = (col: string) => sil || col;
  const cat = kind === 'ice' || kind === 'cheetah' || kind === 'puma';
  const cyc = t * speed + phase;
  const bob = run ? -Math.abs(Math.sin(cyc)) * 14 * run : Math.sin(t * 0.18 + phase) * 3 * (droop ? 1.6 : 0.5);
  const stretch = 1 + (run ? Math.sin(cyc) * 0.06 * run : 0);
  const legs: Leg[] = [
    {x: 64, y: -142, p: 0, near: false, hind: false}, {x: -92, y: -150, p: Math.PI + 0.4, near: false, hind: true},
    {x: 80, y: -142, p: 0.55, near: true, hind: false}, {x: -74, y: -150, p: Math.PI + 1.0, near: true, hind: true},
  ];
  const leg = (l: Leg, i: number) => (
    <LegG key={i} l={l} cyc={cyc} run={run} amp={l.hind ? 44 : 52} L1={70} L2={74} w1={l.hind ? 24 : 16} w2={9}
      col={c(l.near ? k.body : k.dark)} low={c(l.near ? k.body : k.dark)} hoof={c(k.dark)} paw />
  );
  const body = kind === 'puma'
    ? 'M-128,-158 C-130,-192 -70,-204 0,-200 C64,-198 104,-192 118,-168 C126,-146 106,-124 70,-126 L-60,-122 C-106,-120 -128,-134 -128,-158 Z'
    : 'M-128,-160 C-128,-190 -70,-198 0,-196 C60,-196 100,-192 116,-170 C126,-150 104,-130 70,-132 L-60,-130 C-104,-126 -128,-138 -128,-160 Z';
  const tail = run
    ? `M-124,-166 C-170,-${174 - Math.sin(cyc) * 10} -214,-${160 + Math.sin(cyc + 1) * 14} -246,-${180 + Math.sin(cyc + 2) * 16}`
    : `M-124,-160 C-170,-150 -190,-${90 - droop * 10} -${200 + Math.sin(t * 0.06) * 8},-${60 - droop * 20}`;
  const headRot = run ? 6 : 4 + droop * 18 + Math.sin(t * 0.05 + phase) * 3;
  const wrap: React.CSSProperties = ghost ? {filter: 'drop-shadow(0 0 10px #ffffff) drop-shadow(0 0 22px #3fe6ff) drop-shadow(0 0 50px #1a9cff)'} : {};
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} style={wrap} opacity={ghost ? ghost : 1}>
      <g transform={`translate(0 ${bob})`}>{legs.filter(l => !l.near).map(leg)}</g>
      <g transform={`translate(0 ${bob}) scale(${stretch} 1)`}>
        <defs><clipPath id={`rb${uid}`}><path d={body} /></clipPath></defs>
        {cat ? <path d={tail} stroke={c(k.body)} strokeWidth={13} fill="none" strokeLinecap="round" />
          : <g transform={`rotate(${run ? -40 + Math.sin(cyc) * 6 : 20} -124 -164)`}><ellipse cx={-176} cy={-164} rx={60} ry={20} fill={c(k.body)} /><ellipse cx={-224} cy={-164} rx={16} ry={13} fill={c(kind === 'wolf' ? '#3a3836' : '#2e2218')} /></g>}
        {!ghost && kind === 'puma' && <circle cx={run ? -246 : -200} cy={run ? -180 : -60} r={9} fill="#2a1e14" />}
        <path d={body} fill={c(k.body)} />
        {!ghost && <g clipPath={`url(#rb${uid})`}>
          <path d="M-140,-198 C-60,-212 60,-212 130,-196 L130,-240 L-140,-240 Z" fill={k.dark} opacity={0.45} />
          <path d="M-150,-142 C-70,-150 40,-152 140,-144 L140,-100 L-150,-100 Z" fill={k.belly} />
          {kind === 'cheetah' && Array.from({length: 34}).map((_, i) => (
            <circle key={i} cx={-120 + random(`cs${i}`) * 236} cy={-196 + random(`cy${i}`) * 58} r={4 + random(`cr${i}`) * 3} fill="#2a1e10" />
          ))}
        </g>}
        {/* head */}
        <g transform={`rotate(${headRot} 104 -176)`}>
          <path d="M80,-194 C108,-208 132,-212 150,-206 L154,-170 C132,-162 112,-148 96,-132 Z" fill={c(k.body)} />
          {cat ? <>
            <path d="M144,-222 L150,-244 L162,-224 Z" fill={c(k.dark)} />
            <ellipse cx={162} cy={-200} rx={32} ry={26} fill={c(k.body)} />
            <path d="M166,-224 L176,-244 L184,-222 Z" fill={c(k.dark)} />
            <ellipse cx={188} cy={-188} rx={18} ry={14} fill={c(k.belly)} />
            <path d="M198,-200 L210,-198 L204,-190 Z" fill={c('#3a2418')} />
          </> : <>
            <path d="M146,-218 L152,-254 L168,-222 Z" fill={c(k.dark)} />
            <path d="M136,-206 C150,-228 176,-224 188,-208 L226,-196 C232,-192 230,-184 222,-182 L182,-176 C160,-172 140,-184 136,-206 Z" fill={c(k.body)} />
            <path d="M170,-182 L222,-184 C216,-178 200,-174 182,-174 Z" fill={c(k.belly)} />
            <ellipse cx={226} cy={-192} rx={7} ry={6} fill={c('#1e1814')} />
          </>}
          {!ghost && <>
            <circle cx={cat ? 172 : 170} cy={cat ? -206 : -206} r={5} fill="#2a1a0e" />
            <circle cx={cat ? 173.5 : 171.5} cy={-207.5} r={1.8} fill="#ffffff" />
            {kind === 'cheetah' && <path d="M168,-200 C172,-190 178,-182 190,-178" stroke="#1e1408" strokeWidth={4} fill="none" strokeLinecap="round" />}
          </>}
          {ghost > 0 && <circle cx={174} cy={-206} r={7} fill="#ffffff" style={{filter: 'drop-shadow(0 0 8px #ffffff)'}} />}
        </g>
      </g>
      <g transform={`translate(0 ${bob})`}>{legs.filter(l => l.near).map(leg)}</g>
    </g>
  );
};

// ---------------------------------------------------------------- small helpers
const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; op?: number; font?: string; sw?: number}> = ({x, y, text, size = 42, color = CREAM, op = 1, font = FONT, sw = 9}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} textAnchor="middle" fontFamily={font} opacity={op}
    style={{paintOrder: 'stroke', stroke: 'rgba(16,12,8,0.82)', strokeWidth: sw, strokeLinejoin: 'round'}}>{text}</text>
);

// dust kicked up behind a runner
const Kick: React.FC<{x: number; y: number; t: number; s?: number; color?: string}> = ({x, y, t, s = 1, color = '#f0dcb0'}) => (
  <g style={{filter: 'blur(3px)'}}>
    {Array.from({length: 12}).map((_, i) => {
      const age = mod(t * 1.2 + i * 5, 60);
      return <circle key={i} cx={x - age * 7 * s} cy={y - age * 1.1 * s - random(`k${i}`) * 20} r={(12 + age * 1.1) * s} fill={color} opacity={Math.max(0, 0.55 * (1 - age / 60))} />;
    })}
  </g>
);

// glowing spirit trail behind a ghost
const Wisps: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => (
  <g style={{filter: 'blur(10px)', mixBlendMode: 'screen'}}>
    {Array.from({length: 9}).map((_, i) => {
      const age = mod(t * 0.9 + i * 7, 63);
      return <ellipse key={i} cx={x - age * 9 * s} cy={y + Math.sin(age * 0.2 + i) * 24 * s} rx={(40 + age) * s} ry={(18 + age * 0.4) * s} fill="#7ff4ff" opacity={Math.max(0, 0.5 * (1 - age / 63))} />;
    })}
  </g>
);

const Truck: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => {
  const spin = t * 24;
  const wheel = (wx: number) => (
    <g transform={`translate(${wx} -30)`}>
      <circle r={34} fill="#1d1c1b" /><circle r={18} fill="#9a9894" />
      <g transform={`rotate(${spin})`}>{[0, 60, 120].map(a => <rect key={a} x={-2.5} y={-18} width={5} height={36} fill="#5b5956" transform={`rotate(${a})`} />)}</g>
    </g>
  );
  return (
    <g transform={`translate(${x} ${y + Math.sin(t * 0.9) * 1.5}) scale(${s})`}>
      <path d="M-210,-40 L-210,-108 L-10,-108 L-10,-40 Z" fill="#b8332a" />
      <path d="M-10,-40 L-10,-160 C-10,-170 0,-176 12,-176 L78,-176 C92,-176 100,-168 108,-156 L140,-112 C150,-110 168,-104 172,-92 L172,-40 Z" fill="#d1412f" />
      <path d="M8,-160 L74,-160 C84,-160 88,-156 94,-148 L118,-114 L8,-114 Z" fill="#a9dcf5" />
      <rect x={-210} y={-114} width={200} height={10} fill="#8e241d" />
      <rect x={150} y={-88} width={24} height={14} rx={3} fill="#ffe7a0" />
      <rect x={-216} y={-52} width={392} height={14} rx={6} fill="#5c5650" />
      {wheel(-140)}{wheel(100)}
    </g>
  );
};

// ---------------------------------------------------------------- scenes
// 1. Hook: a huge pronghorn at full gallop across a bright Wyoming prairie, a glowing ghost cat on its heels.
export const PrHook: React.FC<V> = ({f, sc}) => {
  const g = 0.86 + 0.1 * Math.sin(f * 0.45);
  return (
    <AbsoluteFill>
      <Prairie t={f} pal={sc.mood} scroll={f * 40} streaks={0.7} sun={[860, 860]} horizon={1110} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Wisps x={120} y={1080} t={f} s={1.4} />
        <Runner kind="ice" uid="hg" ghost={g} x={250 + Math.sin(f * 0.06) * 22} y={1250 - Math.abs(Math.sin(f * 0.25)) * 30} s={1.45} t={f} run={1} speed={0.5} />
        <Kick x={330} y={1380} t={f} s={1.3} />
        <Pronghorn uid="hp" x={500} y={1380} s={1.55} t={f} run={1} speed={0.55} />
      </svg>
    </AbsoluteFill>
  );
};

// 2. 55 mph: a speedometer swings to 55 while the pronghorn outpaces a pickup on a Wyoming highway.
export const PrSpeed: React.FC<V> = ({f, dur, sc}) => {
  const p = ease(f, 4, dur * 0.6);
  const v = 55 * p + (p > 0.98 ? Math.sin(f * 0.8) * 0.6 : 0);
  const ang = Math.PI + (v / 80) * Math.PI;
  const cx = 540, cy = 1000, r = 170;
  const ahead = ease(f, dur * 0.35, dur);
  return (
    <AbsoluteFill>
      <Prairie t={f} pal={sc.mood} scroll={f * 34} road horizon={1080} sun={[880, 820]} streaks={0.35} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Kick x={420 + ahead * 200} y={1215} t={f} s={0.8} />
        <Pronghorn uid="sp" x={560 + ahead * 220} y={1225} s={0.86} t={f} run={1} speed={0.6} />
        <Truck x={420 - ahead * 170} y={1345} s={1.0} t={f} />
        {/* gauge */}
        <path d={`M${cx - r},${cy} A${r},${r} 0 0 1 ${cx + r},${cy}`} fill="rgba(12,20,38,0.82)" stroke="#e8f1ff" strokeWidth={8} />
        <path d={`M${cx - r + 26},${cy} A${r - 26},${r - 26} 0 0 1 ${cx + (r - 26) * Math.cos(ang)},${cy + (r - 26) * Math.sin(ang)}`} fill="none" stroke={GOLD} strokeWidth={16} strokeLinecap="round" style={{filter: 'drop-shadow(0 0 10px rgba(245,185,66,0.8))'}} />
        {Array.from({length: 9}).map((_, i) => {
          const a = Math.PI + (i / 8) * Math.PI;
          return <line key={i} x1={cx + (r - 6) * Math.cos(a)} y1={cy + (r - 6) * Math.sin(a)} x2={cx + (r - 30) * Math.cos(a)} y2={cy + (r - 30) * Math.sin(a)} stroke="#e8f1ff" strokeWidth={i % 2 ? 3 : 6} />;
        })}
        <line x1={cx} y1={cy} x2={cx + (r - 40) * Math.cos(ang)} y2={cy + (r - 40) * Math.sin(ang)} stroke="#ff5a3c" strokeWidth={9} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={16} fill="#ff5a3c" />
        <Label x={cx} y={cy - 46} text={`${Math.round(v)}`} size={84} color={p > 0.98 ? GOLD : CREAM} font={TITLE_FONT} />
        <Label x={cx} y={cy + 52} text="MPH" size={40} color={CREAM} />
      </svg>
    </AbsoluteFill>
  );
};

// 3. 45 mph held for a mile: a progress bar to 1 MILE; a cheetah keeps up at first, then runs out of gas.
export const PrMile: React.FC<V> = ({f, dur, sc}) => {
  const p = interpolate(f, [0, dur], [0.05, 1], clamp);
  const slow = ease(f, dur * 0.22, dur * 0.55);
  const cheetahX = 470 - slow * 200;
  const tired = slow > 0.95;
  const x0 = 210, x1 = 870, bar = 820;
  return (
    <AbsoluteFill>
      <Prairie t={f} pal={sc.mood} scroll={f * 30} horizon={1110} streaks={0.3} sun={[200, 880]} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <rect x={x0} y={bar - 10} width={x1 - x0} height={20} rx={10} fill="rgba(12,20,38,0.6)" />
        <rect x={x0} y={bar - 10} width={(x1 - x0) * p} height={20} rx={10} fill={TEAL} style={{filter: 'drop-shadow(0 0 10px rgba(94,224,200,0.8))'}} />
        <Pronghorn uid="mi" x={x0 + (x1 - x0) * p - 10} y={bar - 16} s={0.2} t={f} run={1} sil="#ffffff" />
        <Label x={x0 + 10} y={bar + 66} text="0" size={40} />
        <Label x={812} y={bar + 66} text="1 MILE" size={40} color={GOLD} />
        <Label x={720} y={1010} text="45 MPH" size={54} color={TEAL} font={TITLE_FONT} />
        <Kick x={620} y={1335} t={f} s={0.9} />
        <Pronghorn uid="mp" x={720} y={1345} s={1.0} t={f} run={1} speed={0.6} />
        <Runner kind="cheetah" uid="mc" x={cheetahX} y={1395} s={0.95} t={f} run={1 - slow} speed={0.55} droop={tired ? 1 : 0} />
        {tired && [0, 1, 2].map(i => {
          const a = mod(f * 1.5 + i * 14, 42);
          return <circle key={i} cx={cheetahX + 205 + a * 1.5} cy={1215 - a * 1.2} r={8 + a * 0.5} fill="#ffffff" opacity={0.6 * (1 - a / 42)} />;
        })}
        <Label x={340} y={1060} text="OUT OF GAS" size={44} color={GOLD} op={interpolate(slow, [0.7, 1], [0, 1], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

// 4. Nothing alive in America can outrun it: a wolf and a coyote fall further and further behind. Then: why?
export const PrNobody: React.FC<V> = ({f, dur, sc, fps}) => {
  const back = ease(f, 0, dur * 0.8);
  const wolfX = 440 - back * 300, coyX = 250 - back * 260;
  const q = spring({frame: f - dur * 0.55, fps, config: {damping: 9}});
  const lop = interpolate(f, [dur * 0.35, dur * 0.55], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <Prairie t={f} pal={sc.mood} scroll={f * 36} horizon={1110} streaks={0.5} sun={[860, 840]} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Runner kind="coyote" uid="nc" x={coyX} y={1310} s={0.8} t={f} run={1} speed={0.6} phase={1} />
        <Runner kind="wolf" uid="nw" x={wolfX} y={1385} s={1.0} t={f} run={1} speed={0.55} />
        <Kick x={640} y={1360} t={f} s={1.0} />
        <Pronghorn uid="np" x={760} y={1370} s={1.05} t={f} run={1} speed={0.6} />
        <Label x={Math.max(270, wolfX + 60)} y={1110} text="WOLF" size={44} op={lop} />
        <Label x={Math.max(270, coyX + 60)} y={1030} text="COYOTE" size={40} op={lop} />
        {q > 0.01 && <Label x={540} y={1000} text="?" size={260 * q} color={GOLD} font={TITLE_FONT} sw={12} />}
      </svg>
    </AbsoluteFill>
  );
};

// 5. Imagine the Ice Age: mammoths on a frozen plain, a lean long-legged cat sprints after a pronghorn.
export const PrIceAge: React.FC<V> = ({f, dur, sc}) => {
  const gain = ease(f, 0, dur);
  const leap = interpolate(f, [dur * 0.55, dur * 0.85], [0, 1], clamp);
  const ly = Math.sin(leap * Math.PI) * 110;
  return (
    <AbsoluteFill>
      <Prairie t={f} pal="ice" scroll={f * 26} horizon={1120} mammoths snowfall sun={[820, 860]} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Kick x={640} y={1355} t={f} s={0.9} color="#ffffff" />
        <Pronghorn uid="ip" x={780} y={1360} s={0.92} t={f} run={1} speed={0.62} />
        <Kick x={150 + gain * 150} y={1395} t={f} s={0.9} color="#ffffff" />
        <Runner kind="ice" uid="ic" x={300 + gain * 150} y={1400 - ly} s={1.08} t={f} run={1} speed={0.58} />
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, rgba(255,255,255,0) 55%, rgba(200,230,255,0.45) 100%)'}} />
    </AbsoluteFill>
  );
};

const Skull: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-120,-10 C-130,-70 -70,-110 0,-108 C60,-106 100,-80 116,-40 L150,-20 C160,-10 156,8 140,10 L70,14 L-90,20 C-112,18 -120,8 -120,-10 Z" fill="#e8dcbf" />
    <ellipse cx={30} cy={-46} rx={30} ry={24} fill="#4a3a28" />
    <ellipse cx={-40} cy={-30} rx={34} ry={20} fill="#cbbd9c" />
    <path d="M-80,24 C-30,40 60,40 130,24 L120,44 C60,62 -30,62 -84,44 Z" fill="#d9cba8" />
    {[60, 84, 104].map((tx, i) => <polygon key={i} points={`${tx},12 ${tx + 12},12 ${tx + 6},${i === 0 ? 52 : 30}`} fill="#f6efdc" />)}
    {[40, 70, 96].map((tx, i) => <polygon key={`b${i}`} points={`${tx},40 ${tx + 12},40 ${tx + 6},${i === 0 ? 8 : 24}`} fill="#f6efdc" />)}
    <path d="M-60,-80 L-20,-60 M10,-96 L-6,-70" stroke="#b9aa86" strokeWidth={4} />
  </g>
);

// 6. Fossil teeth show it ate pronghorn ... then it vanished: the cat fades into a ghost.
export const PrTeeth: React.FC<V> = ({f, dur, sc, fps}) => {
  const m = dur * 0.5;
  const toB = interpolate(f, [m - 8, m + 8], [0, 1], clamp);
  const lens = ease(f, 6, m * 0.55);
  const tick = spring({frame: f - m * 0.6, fps, config: {damping: 10}});
  const fade = ease(f, m + 6, dur - 6);
  return (
    <AbsoluteFill>
      {toB < 1 && <AbsoluteFill style={{opacity: 1 - toB}}>
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <rect width={W} height={H} fill="#3a2a1c" />
          {['#5a4028', '#4a3420', '#6a4a2c', '#3e2c1a', '#56402a', '#2e2014'].map((col, i) => (
            <path key={i} d={`M0,${700 + i * 140} C300,${680 + i * 140} 700,${730 + i * 140} 1080,${700 + i * 140} L1080,1920 L0,1920 Z`} fill={col} />
          ))}
          {Array.from({length: 40}).map((_, i) => <ellipse key={i} cx={random(`pb${i}`) * W} cy={720 + random(`pc${i}`) * 800} rx={6 + random(`pr${i}`) * 14} ry={4 + random(`pr${i}`) * 8} fill="#7a6040" opacity={0.6} />)}
          <Skull x={500} y={1110} s={1.6} />
          {/* magnifier sweeps to the teeth */}
          <g transform={`translate(${interpolate(lens, [0, 1], [300, 660])} ${interpolate(lens, [0, 1], [960, 1150])})`}>
            <circle r={95} fill="rgba(200,240,255,0.18)" stroke="#f2e6c8" strokeWidth={12} />
            <line x1={68} y1={68} x2={140} y2={140} stroke="#f2e6c8" strokeWidth={22} strokeLinecap="round" />
          </g>
          {tick > 0.01 && <g transform={`translate(700 880) scale(${tick})`}>
            <circle r={110} fill="rgba(12,20,30,0.85)" stroke={GOLD} strokeWidth={6} style={{filter: 'drop-shadow(0 0 14px rgba(245,185,66,0.8))'}} />
            <Pronghorn uid="tp" x={-20} y={60} s={0.27} t={0} run={0} sil={GOLD} />
            <circle cx={70} cy={66} r={32} fill="#3cc46a" />
            <path d="M54,66 L66,78 L88,54" stroke="#ffffff" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>}
          <Label x={480} y={1340} text="FOSSIL TEETH" size={46} color={GOLD} />
        </svg>
      </AbsoluteFill>}
      {toB > 0 && <AbsoluteFill style={{opacity: toB}}>
        <Prairie t={f} pal="ice" scroll={0} horizon={1120} mammoths snowfall sun={[820, 860]} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <Runner kind="ice" uid="tc" x={480} y={1370} s={1.15} t={f} run={0} ghost={fade > 0.02 ? Math.max(0.12, 1 - fade * 0.88) : 0} />
          {fade > 0.02 && Array.from({length: 40}).map((_, i) => {
            const a = mod(f * 1.4 + i * 9, 70);
            const px = 280 + random(`dx${i}`) * 450 + Math.sin(a * 0.1 + i) * 20;
            const py = 1360 - random(`dy${i}`) * 260 - a * 5;
            return <circle key={i} cx={px} cy={py} r={3 + random(`dr${i}`) * 5} fill="#bff8ff" opacity={fade * (1 - a / 70)} style={{filter: 'drop-shadow(0 0 6px #5ff0ff)'}} />;
          })}
          <Label x={540} y={880} text="10,000+ YEARS AGO" size={54} color={CREAM} op={interpolate(f, [m + 4, m + 16], [0, 1], clamp)} font={TITLE_FONT} />
        </svg>
      </AbsoluteFill>}
    </AbsoluteFill>
  );
};

const Helix: React.FC<{t: number; x: number; y0: number; y1: number; op?: number}> = ({t, x, y0, y1, op = 0.5}) => {
  const n = 22;
  return (
    <g opacity={op}>
      {Array.from({length: n}).map((_, i) => {
        const y = y0 + (i / (n - 1)) * (y1 - y0);
        const a = i * 0.55 + t * 0.08;
        const dx = Math.sin(a) * 120, z = Math.cos(a);
        return (
          <g key={i}>
            <line x1={x - dx} y1={y} x2={x + dx} y2={y} stroke="#6fd8ff" strokeWidth={5} opacity={0.5} />
            <circle cx={x + dx} cy={y} r={13 + z * 4} fill={TEAL} />
            <circle cx={x - dx} cy={y} r={13 - z * 4} fill="#b48cff" />
          </g>
        );
      })}
    </g>
  );
};

// 7. Twist: DNA says the "American cheetah" was no cheetah at all: a cousin of the mountain lion.
export const PrDNA: React.FC<V> = ({f, dur, fps}) => {
  const xm = spring({frame: f - dur * 0.38, fps, config: {damping: 8, mass: 0.6}});
  const split = ease(f, dur * 0.55, dur * 0.75);
  const pumaIn = spring({frame: f - dur * 0.6, fps, config: {damping: 12}});
  const link = ease(f, dur * 0.72, dur * 0.88);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #1d3a6e 0%, #0b1530 60%, #050a18 100%)'}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {Array.from({length: 12}).map((_, i) => <line key={i} x1={0} y1={700 + i * 70} x2={W} y2={700 + i * 70} stroke="#3a6ab0" strokeWidth={1.5} opacity={0.25} />)}
        {Array.from({length: 16}).map((_, i) => <line key={`v${i}`} x1={i * 70} y1={700} x2={i * 70} y2={1500} stroke="#3a6ab0" strokeWidth={1.5} opacity={0.25} />)}
        <Helix t={f} x={540} y0={760} y1={1360} op={0.35 + 0.15 * (1 - split)} />
        <ellipse cx={540} cy={1282} rx={420} ry={26} fill="#000" opacity={0.35} />
        <Runner kind="ice" uid="dc" x={interpolate(split, [0, 1], [500, 330])} y={1270} s={interpolate(split, [0, 1], [1.0, 0.72])} t={f} run={0} />
        {pumaIn > 0.01 && <g opacity={Math.min(1, pumaIn)}>
          <Runner kind="puma" uid="dp" x={interpolate(pumaIn, [0, 1], [1000, 760])} y={1270} s={0.72} t={f} run={0} flip />
        </g>}
        <g opacity={1 - split}>
          <Label x={540} y={880} text="CHEETAH?" size={76} color={GOLD} font={TITLE_FONT} />
          {xm > 0.01 && <g transform={`translate(540 858) scale(${xm}) rotate(-8)`}>
            <line x1={-190} y1={-50} x2={190} y2={40} stroke="#ff3b30" strokeWidth={22} strokeLinecap="round" />
            <line x1={-190} y1={40} x2={190} y2={-50} stroke="#ff3b30" strokeWidth={22} strokeLinecap="round" />
          </g>}
        </g>
        {link > 0.01 && <g opacity={link}>
          <path d={`M330,1030 L330,990 L${330 + 430 * link},990 L${330 + 430 * link},1030`} stroke={GOLD} strokeWidth={8} fill="none" strokeLinecap="round" style={{filter: 'drop-shadow(0 0 10px rgba(245,185,66,0.8))'}} />
          <Label x={545} y={950} text="COUSINS" size={62} color={TEAL} font={TITLE_FONT} />
        </g>}
        <Label x={330} y={1340} text="ICE AGE CAT" size={38} op={split} />
        <Label x={750} y={1340} text="MOUNTAIN LION" size={38} op={Math.min(1, pumaIn)} />
      </svg>
    </AbsoluteFill>
  );
};

// 8. Payoff: the killer is long gone, but a giant ghost cat still runs across the golden sky behind the pronghorn.
export const PrGhost: React.FC<V> = ({f, sc}) => (
  <AbsoluteFill>
    <Prairie t={f} pal={sc.mood} scroll={f * 30} horizon={1140} sun={[540, 1100]} streaks={0.25} />
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <Wisps x={120} y={900} t={f} s={1.8} />
      <Runner kind="ice" uid="gg" ghost={0.78 + 0.1 * Math.sin(f * 0.3)} x={430} y={1215 + Math.sin(f * 0.07) * 16} s={2.0} t={f} run={1} speed={0.32} />
      <Kick x={500} y={1380} t={f} s={1.1} color="#ffd9a0" />
      <Pronghorn uid="gp" x={620} y={1390} s={1.22} t={f} run={1} speed={0.58} />
    </svg>
  </AbsoluteFill>
);

// 9. Versus: pronghorn vs cheetah over one mile, with power bars (top speed vs endurance).
export const PrVersus: React.FC<V> = ({f, dur, fps}) => {
  const vs = spring({frame: f - 4, fps, config: {damping: 8}});
  const fill = ease(f, dur * 0.12, dur * 0.55);
  const row = (y: number, label: string, a: number, b: number) => (
    <g>
      <Label x={540} y={y - 14} text={label} size={34} />
      <rect x={200} y={y} width={680} height={26} rx={13} fill="rgba(0,0,0,0.45)" />
      <rect x={530 - 330 * a * fill} y={y} width={330 * a * fill} height={26} rx={13} fill={TEAL} />
      <rect x={550} y={y} width={330 * b * fill} height={26} rx={13} fill={GOLD} />
      <rect x={536} y={y - 4} width={8} height={34} fill={CREAM} />
    </g>
  );
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="vl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d3a4a" /><stop offset="1" stopColor="#16705e" /></linearGradient>
          <linearGradient id="vr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a1d0d" /><stop offset="1" stopColor="#b8641e" /></linearGradient>
        </defs>
        <polygon points="0,0 620,0 460,1920 0,1920" fill="url(#vl)" />
        <polygon points="620,0 1080,0 1080,1920 460,1920" fill="url(#vr)" />
        <line x1={620} y1={0} x2={460} y2={1920} stroke="#fff2c8" strokeWidth={8} style={{filter: 'drop-shadow(0 0 16px #ffd27a)'}} />
        <ellipse cx={290} cy={1152} rx={150} ry={16} fill="#000" opacity={0.3} />
        <ellipse cx={800} cy={1152} rx={170} ry={16} fill="#000" opacity={0.3} />
        <Pronghorn uid="vp" x={270} y={1150} s={0.72} t={f} run={0} />
        <Runner kind="cheetah" uid="vc" x={810} y={1150} s={0.78} t={f} run={0} flip />
        <g transform={`translate(540 905) scale(${0.4 + 0.6 * vs})`}>
          <Label x={0} y={40} text="VS" size={112} color={GOLD} font={TITLE_FONT} sw={14} />
        </g>
        {row(1240, 'TOP SPEED', 0.82, 1.0)}
        {row(1325, 'ENDURANCE', 1.0, 0.3)}
      </svg>
    </AbsoluteFill>
  );
};

export const PRONGHORN_VISUALS: Record<string, React.FC<V>> = {
  pr_hook: PrHook, pr_speed: PrSpeed, pr_mile: PrMile, pr_nobody: PrNobody, pr_iceage: PrIceAge,
  pr_teeth: PrTeeth, pr_dna: PrDNA, pr_ghost: PrGhost, pr_versus: PrVersus,
};
