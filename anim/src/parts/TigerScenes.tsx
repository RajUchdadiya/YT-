import React from 'react';
import {AbsoluteFill, interpolate, random, spring, Easing} from 'remotion';
import {FONT, TITLE_FONT, CREAM, GOLD, TEAL} from './Text';
import {BigNumber} from './FalconScenes';
import {Scene} from '../types';

// Tiger stripes (Hindi channel, 2026-12-11): the stripes are on the skin too (shaved tigers still show them), every
// tiger's pattern is unique like a fingerprint (India's camera traps identify tigers by it), and the open loop:
// why is an orange animal hidden in a green forest? Deer are dichromats, so to them orange looks about as green as grass.
// Original flat-vector art: Indian sal forest with depth (sky + sun / far hills / mid sal trees + lake / meadow / tall
// grass in front), rim light on the tiger, idle motion (breathing, blinking, tail swish, swaying grass, pollen).
// All labels stay inside the phone safe zone (x 170-910, y 190-1490). On-screen text is Hinglish (owner 2026-12-11).
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080, H = 1920;
const STRIPE = '#1c120e', SKIN = '#ead6cb', SKIN_S = '#4f4048', DEER = '#b86a2e', DEER_D = '#8a4a1e', DEER_B = '#f4e8d2';

const hex = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mixC = (a: string, b: string, k: number) => {
  const A = hex(a), B = hex(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, k))).toString(16).padStart(2, '0')).join('');
};

const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; op?: number; font?: string}> = ({x, y, text, size = 46, color = CREAM, op = 1, font = FONT}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} textAnchor="middle" fontFamily={font} opacity={op}
    style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.8)', strokeWidth: 9}}>{text}</text>
);

// ---------------------------------------------------------------- Indian sal forest backdrop (4 layers)
const Sal: React.FC<{x: number; y: number; s: number; c: string; c2: string; trunk: string; t: number}> = ({x, y, s, c, c2, trunk, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-14,0 L-10,-260 L10,-260 L16,0 Z" fill={trunk} />
    <path d="M0,-180 L-50,-240 M2,-210 L46,-262" stroke={trunk} strokeWidth={9} strokeLinecap="round" />
    {[[-60, -280, 70], [55, -300, 74], [0, -340, 86], [-30, -400, 62], [40, -410, 58]].map(([cx, cy, r], i) => (
      <circle key={i} cx={cx + Math.sin(t * 0.03 + i) * 3} cy={cy} r={r} fill={i % 2 ? c2 : c} />
    ))}
  </g>
);
export const Jungle: React.FC<{t: number; late?: number; sunX?: number; sunY?: number; lake?: boolean}> = ({t, late = 0, sunX = 820, sunY = 560, lake = false}) => {
  const u = React.useId().replace(/:/g, '');
  const L = late > 0.5;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id={`js${u}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={L ? '#40408c' : '#1f8fe0'} /><stop offset="0.4" stopColor={L ? '#f08a5c' : '#8fd6f6'} />
            <stop offset="0.65" stopColor={L ? '#ffcf86' : '#fff2c8'} /><stop offset="1" stopColor={L ? '#ffd9a0' : '#fff6dc'} />
          </linearGradient>
          <radialGradient id={`jg${u}`}><stop offset="0" stopColor="#fffdf0" /><stop offset="0.3" stopColor="#fff1b8" stopOpacity="0.7" /><stop offset="1" stopColor="#ffe08a" stopOpacity="0" /></radialGradient>
          <linearGradient id={`jm${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={L ? '#c4a34a' : '#b6d454'} /><stop offset="1" stopColor={L ? '#7a6a2a' : '#5f962c'} /></linearGradient>
        </defs>
        <rect width={W} height={H} fill={`url(#js${u})`} />
        <circle cx={sunX} cy={sunY} r={520} fill={`url(#jg${u})`} />
        <circle cx={sunX} cy={sunY} r={96} fill="#fffaf0" />
        {[0, 1].map(i => {
          const x = ((i * 640 + t * (0.5 + i * 0.25)) % 1500) - 250;
          return <g key={i} opacity={0.85}><ellipse cx={x} cy={330 + i * 190} rx={150} ry={32} fill="#fff" /><ellipse cx={x + 70} cy={310 + i * 190} rx={86} ry={36} fill="#fff" /></g>;
        })}
        {/* far hills (Aravalli-like ridges) */}
        <path d="M-40,1190 C120,1080 260,1120 380,1060 C500,1000 640,1110 780,1070 C900,1036 1000,1090 1120,1060 L1120,1320 L-40,1320 Z" fill={L ? '#8a6a8a' : '#7fb3b0'} opacity={0.85} />
        {Array.from({length: 9}).map((_, i) => (
          <Sal key={i} x={i * 130 - 20} y={1250 + (i % 2) * 14} s={0.42} c={L ? '#6a5a5a' : '#5e9a7e'} c2={L ? '#7a6660' : '#6eaa8a'} trunk={L ? '#5a4848' : '#4f7a68'} t={t + i * 9} />
        ))}
        {/* lake */}
        {lake && <g>
          <path d="M-40,1330 C200,1300 600,1310 1120,1320 L1120,1400 L-40,1400 Z" fill={L ? '#f4a070' : '#5cc0e8'} />
          {Array.from({length: 6}).map((_, i) => (
            <path key={i} d={`M${(i * 210 + t * 1.2) % 1200 - 60},${1350 + (i % 3) * 14} l80,0`} stroke="#fff" strokeWidth={4} opacity={0.6} strokeLinecap="round" />
          ))}
        </g>}
        {/* mid sal trees */}
        {[[60, 1390, 1.1], [290, 1370, 0.85], [840, 1380, 1.0], [1030, 1400, 1.2]].map(([x, y, s], i) => (
          <Sal key={i} x={x} y={y} s={s} c={L ? '#4a5a2a' : '#3f8a3a'} c2={L ? '#5a6a30' : '#57a845'} trunk="#4a2e1a" t={t + i * 13} />
        ))}
        {/* meadow */}
        <path d={`M-40,1390 C260,1360 560,1400 820,1380 C960,1370 1040,1390 1120,1385 L1120,${H} L-40,${H} Z`} fill={`url(#jm${u})`} />
        {Array.from({length: 40}).map((_, i) => {
          const x = random(`gx${i}`) * W, y = 1410 + random(`gy${i}`) * 500;
          const h = 20 + (y - 1400) * 0.08, sw = Math.sin(t * 0.08 + i) * 4;
          return <path key={i} d={`M${x - 8},${y} Q${x + sw},${y - h} ${x + sw * 1.5},${y - h * 1.3} M${x + 8},${y} Q${x + 10 + sw},${y - h * 0.8} ${x + 18 + sw},${y - h}`} stroke={i % 3 ? '#4f8a26' : '#8fbf3a'} strokeWidth={5} fill="none" strokeLinecap="round" />;
        })}
        {/* drifting pollen */}
        {Array.from({length: 22}).map((_, i) => {
          const x = (random(`px${i}`) * W + t * (0.8 + random(`pv${i}`))) % W;
          const y = 900 + random(`py${i}`) * 800 + Math.sin(t * 0.05 + i) * 20;
          return <circle key={i} cx={x} cy={y} r={3 + random(`pr${i}`) * 4} fill="#fff6c0" opacity={0.3 + 0.4 * Math.abs(Math.sin(t * 0.06 + i))} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// tall grass in front of the animals (drawn in the same svg, after them)
export const TallGrass: React.FC<{t: number; y0?: number; h?: number; n?: number; x0?: number; x1?: number; seed?: string; dark?: boolean}> = ({t, y0 = H, h = 260, n = 60, x0 = -40, x1 = W + 40, seed = 'tg', dark = false}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const x = x0 + (i / n) * (x1 - x0) + random(`${seed}x${i}`) * 20;
      const hh = h * (0.55 + random(`${seed}h${i}`) * 0.6);
      const sw = Math.sin(t * 0.07 + i * 0.7) * 14;
      const c = dark ? ['#2f5a1a', '#3c6e22', '#4a7a26'][i % 3] : ['#4f8f2a', '#6fae3a', '#a6c94a', '#c8b84a'][i % 4];
      return <path key={i} d={`M${x - 10},${y0} Q${x + sw * 0.5},${y0 - hh * 0.6} ${x + sw},${y0 - hh} Q${x + 4 + sw * 0.4},${y0 - hh * 0.5} ${x + 10},${y0} Z`} fill={c} />;
    })}
  </g>
);

// ---------------------------------------------------------------- stripes (seeded: every tiger has its own pattern)
const stripeSet = (seed: string) => {
  const top = Array.from({length: 15}).map((_, i) => ({
    x: -300 + i * 36 + random(`${seed}x${i}`) * 14, len: 90 + random(`${seed}l${i}`) * 120,
    dx: (random(`${seed}d${i}`) - 0.5) * 50, w: 8 + random(`${seed}w${i}`) * 9, fork: random(`${seed}f${i}`) > 0.6,
  }));
  const bot = Array.from({length: 10}).map((_, i) => ({
    x: -250 + i * 50 + random(`${seed}bx${i}`) * 20, len: 50 + random(`${seed}bl${i}`) * 70, dx: (random(`${seed}bd${i}`) - 0.5) * 40, w: 7 + random(`${seed}bw${i}`) * 6,
  }));
  return {top, bot};
};
const wedge = (x: number, y: number, len: number, dx: number, w: number, dir: 1 | -1) =>
  `M${x - w},${y} Q${x + dx * 0.5 - w * 0.3},${y + dir * len * 0.5} ${x + dx},${y + dir * len} Q${x + dx * 0.5 + w * 0.3},${y + dir * len * 0.5} ${x + w},${y} Z`;
const Stripes: React.FC<{seed: string; color: string}> = ({seed, color}) => {
  const S = stripeSet(seed);
  return (
    <g fill={color}>
      {S.top.map((s, i) => <g key={i}>
        <path d={wedge(s.x, -466, s.len, s.dx, s.w, 1)} />
        {s.fork && <path d={wedge(s.x + s.dx * 0.6, -466 + s.len * 0.55, s.len * 0.45, s.dx + 26, s.w * 0.6, 1)} />}
      </g>)}
      {S.bot.map((s, i) => <path key={`b${i}`} d={wedge(s.x, -232, s.len, s.dx, s.w, -1)} />)}
      {/* neck + shoulder */}
      {[0, 1, 2, 3].map(i => <path key={`n${i}`} d={`M${220 + i * 34},${-520 + i * 10} C${250 + i * 34},${-470 + i * 8} ${250 + i * 30},${-420} ${236 + i * 30},${-370}`} stroke={color} strokeWidth={13 - i} fill="none" strokeLinecap="round" />)}
    </g>
  );
};

// a flat patch of striped fur (for the fingerprint cards)
const StripeCard: React.FC<{x: number; y: number; seed: string; w?: number; h?: number; fur?: string}> = ({x, y, seed, w = 220, h = 300, fur = '#f08a24'}) => {
  const u = React.useId().replace(/:/g, '');
  return (
    <g transform={`translate(${x} ${y})`}>
      <clipPath id={`sc${u}`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={26} /></clipPath>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={26} fill={fur} />
      <g clipPath={`url(#sc${u})`}>
        <g transform={`translate(0 ${-h / 2 + 4}) scale(${w / 300} ${h / 230}) translate(60 466)`}><Stripes seed={seed} color={STRIPE} /></g>
      </g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={26} fill="none" stroke="#fff" strokeWidth={8} />
    </g>
  );
};

// ---------------------------------------------------------------- the tiger, side view (ground at y=0, facing right)
// walk: leg swing. skinR/skinC: circular "fur removed" window (local coords). skinX: fur removed left of this x.
// dv: deer vision 0..1 (orange fur turns grass green). roar: 0..1 open mouth.
// dip: 0..1 lowers and tilts the head forward (Machli biting the crocodile's neck, 2026-12-16); 0 = unchanged.
type TigerProps = {t: number; walk?: number; seed?: string; skinR?: number; skinC?: [number, number]; skinX?: number; dv?: number; roar?: number; dip?: number; fish?: boolean; fierce?: boolean; bite?: boolean};
export const Tiger: React.FC<TigerProps> = ({t, walk = 0, seed = 'raja', skinR = 0, skinC = [-60, -340], skinX, dv = 0, roar = 0, dip = 0, fish = false, fierce = false, bite = false}) => {
  const u = React.useId().replace(/:/g, '');
  const FUR = mixC('#f08a24', '#5e9a38', dv), FUR_L = mixC('#ffb45a', '#86bf4e', dv), FUR_D = mixC('#c9661a', '#4a7e2c', dv);
  const BELLY = mixC('#fff3e0', '#d4e4a8', dv);
  const breathe = Math.sin(t * 0.09) * 4;
  const blink = ((t + 23) % 96) < 4;
  const rot = (ph: number) => Math.sin(t * 0.2 + ph) * 14 * walk;
  const sw = Math.sin(t * 0.1) * 22;
  const body = `M-330,-330 C-345,${-425 - breathe} -250,${-455 - breathe} -130,-445 C-10,-436 110,-458 230,-448 C320,-440 350,-380 336,-318 C324,-268 270,-238 190,-236 L-230,-236 C-300,-240 -326,-280 -330,-330 Z`;
  const ny = dip * 200, nx = dip * 70;
  const neck = `M170,-446 C250,-470 ${300 + nx * 0.5},${-520 + ny * 0.6} ${330 + nx},${-560 + ny} L${430 + nx},${-470 + ny} C${420 + nx * 0.6},${-380 + ny * 0.5} 360,-280 280,-246 L200,-240 Z`;
  const leg = (x: number, ph: number, back: boolean, far: boolean) => (
    <g transform={`translate(${x} -330) rotate(${rot(ph)})`}>
      <path d={back ? 'M-62,-20 C-70,110 -40,220 -30,318 L34,318 C40,220 60,110 56,-20 Z' : 'M-44,-10 C-46,120 -34,230 -30,318 L32,318 C36,230 44,120 44,-10 Z'} fill={far ? FUR_D : FUR} />
      {[70, 130, 190].map((y, i) => <path key={i} d={`M${-40 + i * 4},${y} q24,${12} ${44 - i * 6},${-4}`} stroke={STRIPE} strokeWidth={9} fill="none" strokeLinecap="round" opacity={far ? 0.6 : 1} />)}
      <ellipse cx={10} cy={318} rx={46} ry={18} fill={far ? mixC('#e8d8c0', '#b8c890', dv) : BELLY} />
    </g>
  );
  return (
    <g>
      <defs>
        <clipPath id={`tb${u}`}><path d={body} /><path d={neck} /></clipPath>
        <clipPath id={`tk${u}`}>{skinX !== undefined ? <rect x={-400} y={-700} width={skinX + 400} height={800} /> : <circle cx={skinC[0]} cy={skinC[1]} r={Math.max(0.1, skinR)} />}</clipPath>
        <linearGradient id={`tf${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={FUR_L} /><stop offset="0.7" stopColor={FUR} /></linearGradient>
      </defs>
      <ellipse cx={40} cy={14} rx={400} ry={28} fill="#2a3a10" opacity={0.25} />
      {leg(-260, Math.PI, true, true)}
      {leg(200, 0, false, true)}
      {/* tail */}
      <path d={`M-322,-392 C-420,-380 -450,-270 ${-424 + sw},-180 C${-412 + sw},-130 ${-384 + sw},-118 ${-362 + sw},-136`} stroke={FUR} strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d={`M-322,-392 C-420,-380 -450,-270 ${-424 + sw},-180 C${-412 + sw},-130 ${-384 + sw},-118 ${-362 + sw},-136`} stroke={STRIPE} strokeWidth={30} fill="none" strokeDasharray="14 38" />
      <circle cx={-364 + sw} cy={-136} r={17} fill={STRIPE} />
      {/* body + neck with stripes */}
      <path d={body} fill={`url(#tf${u})`} />
      <path d={neck} fill={FUR} />
      <g clipPath={`url(#tb${u})`}>
        <path d="M-300,-250 C-120,-222 100,-222 280,-250 L300,-200 L-300,-200 Z" fill={BELLY} />
        <Stripes seed={seed} color={STRIPE} />
        {/* skin window: same stripes, pale skin, follicle stipple */}
        {(skinR > 0.5 || skinX !== undefined) && <g clipPath={`url(#tk${u})`}>
          <rect x={-400} y={-700} width={900} height={800} fill={SKIN} />
          {Array.from({length: 120}).map((_, i) => <circle key={i} cx={-340 + random(`fo${i}`) * 680} cy={-470 + random(`fp${i}`) * 240} r={2.5} fill="#b89a90" opacity={0.6} />)}
          <Stripes seed={seed} color={SKIN_S} />
        </g>}
      </g>
      <path d={`M-326,-350 C-330,${-425 - breathe} -250,${-455 - breathe} -130,-445 C-10,-436 110,-458 230,-448`} stroke="#fff2c2" strokeWidth={7} fill="none" opacity={0.8} />
      {leg(-200, 0, true, false)}
      {leg(250, Math.PI, false, false)}
      {/* head */}
      <g transform={`translate(${380 + nx} ${-520 + ny}) rotate(${-4 - roar * 8 + dip * 30})`}>
        <circle cx={-44} cy={-98} r={34} fill={FUR_D} stroke={STRIPE} strokeWidth={6} />
        <circle cx={26} cy={-110} r={36} fill={FUR} stroke={STRIPE} strokeWidth={7} />
        <circle cx={26} cy={-106} r={18} fill={BELLY} />
        <path d="M-110,-10 C-115,-90 -40,-130 40,-120 C120,-110 170,-60 172,0 C174,50 140,90 80,100 L-40,96 C-90,86 -108,50 -110,-10 Z" fill={FUR} />
        <path d="M-104,-40 C-90,-100 -20,-128 40,-120 C100,-114 150,-80 166,-30" stroke="#fff2c2" strokeWidth={6} fill="none" opacity={0.85} />
        {/* cheek ruff */}
        <path d="M-96,20 C-90,90 -30,128 40,120 L20,104 L34,92 C-10,84 -50,60 -66,20 Z" fill={BELLY} />
        {/* face stripes */}
        {['M-20,-114 C-10,-86 -20,-66 -10,-50', 'M12,-118 C20,-92 12,-74 22,-60', 'M-64,-86 C-44,-74 -44,-56 -34,-44', 'M-100,0 C-70,6 -50,0 -30,12', 'M-96,34 C-70,40 -56,34 -36,46', 'M100,-64 C116,-50 130,-48 146,-50'].map((d, i) => (
          <path key={i} d={d} stroke={STRIPE} strokeWidth={i < 3 ? 10 : 9} fill="none" strokeLinecap="round" />
        ))}
        {/* bite: jaws clamped on a croc's neck (green band between them), long fangs sunk in, snarl wrinkles */}
        {bite && <g>
          <path d="M50,40 C90,28 150,30 196,44 L200,112 C150,124 90,120 50,108 Z" fill="#5a1414" />
          <path d="M20,58 C80,50 160,56 250,70 L250,116 C160,104 80,100 20,104 Z" fill="#6f7d48" stroke="#2c361a" strokeWidth={5} />
          {[50, 90, 130, 170, 210].map((x, i) => <path key={i} d={`M${x},${56 + i * 2} l12,-14 l12,${14 + 1}`} fill="#4a5730" />)}
          <path d="M28,92 C90,96 160,100 246,106" stroke="#ddd29a" strokeWidth={8} fill="none" opacity={0.8} />
          <path d="M60,108 C100,140 160,140 196,110 C170,126 100,128 60,108 Z" fill="#fff2c2" />
          {[[110, 114], [172, 112]].map(([x, y], i) => <path key={i} d={`M${x - 9},${y} L${x + 9},${y} L${x},${y - 30} Z`} fill="#fffdf4" stroke={STRIPE} strokeWidth={3} />)}
        </g>}
        {/* jaw (opens for the roar) */}
        {roar > 0.05 && <path d={`M66,56 L170,50 L166,${62 + roar * 40} C140,${84 + roar * 34} 92,${84 + roar * 22} 66,56 Z`} fill="#6a1a1a" />}
        {roar > 0.05 && <path d={`M138,54 l8,${18 * roar} l8,${-18 * roar} Z M96,58 l7,${16 * roar} l7,${-16 * roar} Z`} fill="#fffdf4" />}
        <g transform={`rotate(${roar * 26} 70 66)`}>
          <path d="M60,70 C90,104 150,100 170,66 C150,82 100,86 60,70 Z" fill={BELLY} />
        </g>
        <ellipse cx={118} cy={36} rx={62} ry={38} fill={BELLY} />
        <path d="M160,8 C178,6 184,22 172,32 L158,34 C148,26 148,12 160,8 Z" fill="#d27a6e" stroke={STRIPE} strokeWidth={3} />
        <path d="M120,50 C140,60 160,52 166,40" stroke={STRIPE} strokeWidth={4} fill="none" />
        {[[-6, 0], [6, 10], [16, 22]].map(([dy, dx], i) => <path key={i} d={`M150,${46 + dy} l${110 + dx},${dy * 2 - 8}`} stroke="#fffdf4" strokeWidth={3} opacity={0.85} />)}
        {bite && <g>
          {[[96, 62], [150, 64]].map(([x, y], i) => <path key={i} d={`M${x - 12},${y} L${x + 12},${y} L${x + 2},${y + 54} Z`} fill="#fffdf4" stroke={STRIPE} strokeWidth={4} />)}
          {[0, 1, 2].map(i => <path key={i} d={`M${104 + i * 16},${-8 + i * 3} q10,-10 20,0`} stroke={STRIPE} strokeWidth={5} fill="none" strokeLinecap="round" />)}
        </g>}
        {/* Machli's fish-shaped cheek mark (her name: machhli = fish), with a gold glow */}
        {fish && <g transform="translate(-40 40) rotate(-10)">
          <ellipse rx={44} ry={22} fill="none" stroke="#ffd86a" strokeWidth={10} opacity={0.5 + 0.4 * Math.sin(t * 0.2)} />
          <path d="M-30,0 C-14,-18 14,-18 26,0 C14,18 -14,18 -30,0 Z M26,0 L44,-14 L40,0 L44,14 Z" fill={STRIPE} />
        </g>}
        {/* white brow patch + amber eye */}
        <ellipse cx={58} cy={-56} rx={28} ry={12} fill={BELLY} />
        <g transform="translate(62 -28)">
          {fierce ? <><ellipse rx={21} ry={13} fill="#ffb020" stroke={STRIPE} strokeWidth={5} /><ellipse cx={6} rx={4} ry={11} fill="#140a04" /><circle cx={2} cy={-5} r={3} fill="#fff" />
            <path d="M-30,-30 L30,-8 L30,-2 L-30,-20 Z" fill={STRIPE} /></>
          : blink ? <path d="M-22,0 Q0,10 22,0" stroke={STRIPE} strokeWidth={6} fill="none" strokeLinecap="round" />
            : <><ellipse rx={21} ry={15} fill="#f4c430" stroke={STRIPE} strokeWidth={5} /><circle cx={5} r={8} fill="#140a04" /><circle cx={1} cy={-4} r={4} fill="#fff" /></>}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- chital (spotted deer), side view facing left, ground y=0
const Chital: React.FC<{t: number; graze?: number; walk?: number}> = ({t, graze = 0, walk = 0}) => {
  const blink = ((t + 41) % 80) < 4;
  const r = (ph: number) => Math.sin(t * 0.25 + ph) * 16 * walk;
  const leg = (x: number, ph: number, c: string) => (
    <g transform={`translate(${x} -140) rotate(${r(ph)})`}>
      <path d="M-12,0 L-8,136 L8,136 L12,0 Z" fill={c} /><rect x={-10} y={130} width={20} height={12} fill="#2a1a10" />
    </g>
  );
  return (
    <g>
      <ellipse cx={0} cy={8} rx={150} ry={14} fill="#2a3a10" opacity={0.25} />
      {leg(-80, Math.PI, DEER_D)}{leg(60, 0, DEER_D)}
      <ellipse cx={0} cy={-180} rx={130} ry={64} fill={DEER} />
      <path d="M-110,-150 C-40,-118 60,-118 120,-150 C110,-126 60,-116 0,-116 C-60,-116 -100,-126 -110,-150 Z" fill={DEER_B} />
      {Array.from({length: 16}).map((_, i) => <circle key={i} cx={-100 + (i % 8) * 28 + (i > 7 ? 14 : 0)} cy={-215 + (i > 7 ? 28 : 0) + Math.sin(i) * 6} r={7} fill="#fff6e6" />)}
      <path d="M120,-200 C140,-210 150,-196 140,-180" stroke={DEER_B} strokeWidth={14} fill="none" strokeLinecap="round" />
      {leg(-110, 0, DEER)}{leg(90, Math.PI, DEER)}
      <g transform={`rotate(${-graze * 62} -90 -200)`}>
        <path d="M-70,-220 C-100,-260 -120,-300 -130,-330 L-170,-310 C-150,-270 -130,-220 -110,-180 Z" fill={DEER} />
        <g transform="translate(-160 -330)">
          <path d="M20,-10 C0,-40 -40,-20 -70,10 C-80,24 -70,34 -56,32 L20,20 Z" fill={DEER} />
          <ellipse cx={-70} cy={22} rx={8} ry={6} fill="#1a0e08" />
          <ellipse cx={24} cy={-20} rx={12} ry={24} fill={DEER_D} transform="rotate(30 24 -20)" />
          {blink ? <path d="M-14,-4 l14,0" stroke="#1a0e08" strokeWidth={4} /> : <circle cx={-8} cy={-4} r={6} fill="#1a0e08" />}
          <path d="M6,-26 C0,-70 -20,-100 -10,-140 M2,-70 L-30,-96 M-6,-104 L-34,-120 M14,-26 C24,-70 40,-96 34,-130 M26,-80 L54,-100" stroke="#ead8b4" strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- 1. hook: a huge tiger roars mid-stride; a lens on its flank shows striped skin
export const TgHook: React.FC<V> = ({f, fps}) => {
  const lens = spring({frame: f - 3, fps, config: {damping: 10}});
  const roar = interpolate(f, [0, 6, 22, 34], [0, 1, 1, 0], clamp);
  const S = 1.15, X = 400, Y = 1790;
  const lx = X + -60 * S, ly = Y + -340 * S, r = 150 * lens;
  return (
    <AbsoluteFill>
      <Jungle t={f + 40} sunX={250} sunY={700} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 30% 40%, rgba(255,210,100,0.45) 0%, rgba(0,0,0,0) 55%)', mixBlendMode: 'screen'}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(${X + Math.sin(f * 0.1) * 8} ${Y}) scale(${S})`}>
          <Tiger t={f} walk={0.8} skinR={130 * lens} roar={roar} />
        </g>
        {/* magnifying glass over the flank */}
        <g opacity={lens}>
          <circle cx={lx} cy={ly} r={r} fill="none" stroke="#fffdf4" strokeWidth={14} style={{filter: 'drop-shadow(0 6px 0 rgba(0,0,0,0.35))'}} />
          <path d={`M${lx + r * 0.72},${ly + r * 0.72} L${lx + r * 1.25},${ly + r * 1.25}`} stroke="#5a3a1c" strokeWidth={30} strokeLinecap="round" />
          <path d={`M${lx - r * 0.6},${ly - r * 0.3} A${r * 0.7},${r * 0.7} 0 0 1 ${lx - r * 0.2},${ly - r * 0.65}`} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.8} />
        </g>
        <TallGrass t={f} h={120} n={46} seed="hk" />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2. a vet's trimmer sweeps along the flank: same stripes underneath
export const TgSkin: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const sx = interpolate(p, [0.08, 0.7], [-340, 240], {...clamp, easing: Easing.inOut(Easing.quad)});
  const S = 1.05, X = 440, Y = 1780;
  const tx = X + sx * S, ty = Y - 340 * S;
  return (
    <AbsoluteFill>
      <Jungle t={f + 300} sunX={860} sunY={520} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(${X} ${Y}) scale(${S})`}>
          <Tiger t={f} seed="raja" skinX={sx} />
        </g>
        {/* trimmer */}
        {p > 0.05 && p < 0.76 && <g transform={`translate(${tx} ${ty + Math.sin(f * 1.3) * 3}) rotate(-10)`}>
          <rect x={-30} y={-170} width={60} height={150} rx={22} fill="#3a4a5a" stroke="#fff" strokeWidth={5} />
          <rect x={-40} y={-24} width={80} height={30} rx={6} fill="#c8d4dc" stroke="#fff" strokeWidth={4} />
          {Array.from({length: 8}).map((_, i) => <circle key={i} cx={-50 + random(`h${i}${Math.floor(f / 3)}`) * 30} cy={10 + random(`v${i}${Math.floor(f / 3)}`) * 60} r={5} fill="#f08a24" opacity={0.8} />)}
        </g>}
        <Label x={370} y={1000} text="Chamdi" size={64} color={CREAM} font={TITLE_FONT} op={interpolate(p, [0.25, 0.4], [0, 1], clamp)} />
        <Label x={720} y={1000} text="Baal" size={64} color={GOLD} font={TITLE_FONT} op={interpolate(p, [0.05, 0.15, 0.7, 0.8], [0, 1, 1, 0], clamp)} />
        <Label x={540} y={1110} text="Wahi Dhaariyaan!" size={56} color={TEAL} op={interpolate(p, [0.72, 0.85], [0, 1], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. three tigers, three patterns... then a fingerprint
export const TgPrint: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const card = (i: number) => spring({frame: f - 3 - i * 6, fps, config: {damping: 11}});
  const away = interpolate(p, [0.48, 0.6], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const fp = spring({frame: f - Math.round(dur * 0.55), fps, config: {damping: 12}});
  const draw = interpolate(p, [0.5, 0.72], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Jungle t={f + 500} sunX={540} sunY={560} />
      <AbsoluteFill style={{background: 'rgba(20,30,10,0.35)'}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {['raja', 'rani', 'bholu'].map((s, i) => {
          const k = card(i);
          const x = 300 + i * 240 + (i - 1) * away * 700, y = 1060 + (1 - k) * 500 + Math.sin(f * 0.08 + i) * 8;
          return <g key={s} opacity={k * (1 - away)} transform={`rotate(${(i - 1) * 4} ${x} ${y})`}>
            <StripeCard x={x} y={y} seed={s} w={200} h={290} />
            <Label x={x} y={y + 210} text={`Tiger ${i + 1}`} size={44} color={CREAM} />
          </g>;
        })}
        {/* fingerprint built from the stripes of tiger 1 */}
        <g transform={`translate(540 1040) scale(${fp})`} opacity={fp}>
          <circle r={260} fill="#f08a24" stroke="#fff" strokeWidth={10} />
          {Array.from({length: 9}).map((_, i) => {
            const rx = 40 + i * 24, ry = 60 + i * 26, len = Math.PI * (rx + ry) * 0.85;
            return <ellipse key={i} rx={rx} ry={ry} fill="none" stroke={STRIPE} strokeWidth={11} strokeLinecap="round"
              strokeDasharray={`${len * draw} ${len * 2}`} transform={`rotate(${-20 + i * 8})`} />;
          })}
        </g>
        <Label x={540} y={1400} text="Fingerprint Jaisi" size={66} color={GOLD} font={TITLE_FONT} op={interpolate(p, [0.55, 0.68], [0, 1], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. camera trap: a tiger walks past, FLASH, its photo is matched, counter
export const TgCamera: React.FC<V> = ({f, dur, fps, sc}) => {
  const p = f / Math.max(1, dur);
  const flashF = Math.round(dur * 0.3);
  const flash = interpolate(f, [flashF, flashF + 2, flashF + 10], [0, 1, 0], clamp);
  const photo = spring({frame: f - flashF - 4, fps, config: {damping: 10}});
  const tx = interpolate(p, [0, 0.55], [1250, 640], clamp);
  return (
    <AbsoluteFill>
      <Jungle t={f + 800} sunX={800} sunY={600} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {/* tree with the camera trap */}
        <path d="M100,1820 L120,1100 L190,1100 L200,1820 Z" fill="#5a3820" />
        <rect x={150} y={1260} width={130} height={150} rx={18} fill="#4a5a3a" stroke="#2a3220" strokeWidth={6} />
        <circle cx={215} cy={1320} r={34} fill="#1a1a1a" stroke="#888" strokeWidth={6} />
        <circle cx={205} cy={1310} r={9} fill="#9fd" opacity={0.7} />
        <rect x={180} y={1372} width={70} height={18} rx={6} fill={flash > 0.1 ? '#fff' : '#ddd'} />
        <circle cx={262} cy={1278} r={8} fill={Math.floor(f / 8) % 2 ? '#ff3030' : '#6a1010'} />
        <g transform={`translate(${tx} 1790) scale(-0.8 0.8)`}>
          <Tiger t={f} walk={p < 0.55 ? 1 : 0.2} seed="rani" />
        </g>
        <TallGrass t={f} h={110} n={40} seed="cm" />
        {/* the photo card with a match tick */}
        <g transform={`translate(560 860) rotate(${-6 + (1 - photo) * 30}) scale(${photo})`} opacity={photo}>
          <rect x={-200} y={-150} width={400} height={300} rx={14} fill="#fffdf4" />
          <StripeCard x={0} y={-16} seed="rani" w={360} h={230} />
          <g transform={`translate(160 110) scale(${interpolate(p, [0.55, 0.65], [0, 1], clamp)})`}>
            <circle r={40} fill="#2fbf8a" stroke="#fff" strokeWidth={6} />
            <path d="M-18,0 L-5,15 L20,-14" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      </svg>
      {f > flashF && <BigNumber f={f - flashF} dur={dur - flashF} fps={fps} to={sc.counter?.to ?? 3080} label={sc.counter?.label ?? ''} top={1060} />}
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. re-hook: bright green forest, a blazing orange tiger... how does it hide?
export const TgTwist: React.FC<V> = ({f, dur, fps}) => {
  const q = (i: number) => spring({frame: f - 8 - i * 7, fps, config: {damping: 7}});
  const p = f / Math.max(1, dur);
  return (
    <AbsoluteFill>
      <Jungle t={f + 1100} sunX={300} sunY={600} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform="translate(860 1520) scale(0.7)"><Chital t={f} graze={p < 0.6 ? 1 : 0} /></g>
        <g transform={`translate(${290 + p * 30} 1820) scale(0.95)`}><Tiger t={f} walk={0.5} seed="bholu" /></g>
        <TallGrass t={f} h={340} n={70} seed="tw" />
        {[[250, 900, 120], [540, 820, 160], [800, 960, 110]].map(([x, y, s], i) => (
          <text key={i} x={x} y={y + Math.sin(f * 0.12 + i) * 12} fontSize={s} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill={i === 1 ? GOLD : CREAM}
            transform={`translate(${x} ${y}) scale(${q(i)}) translate(${-x} ${-y})`} style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.7)', strokeWidth: 10}}>?</text>
        ))}
        <Label x={540} y={1130} text="Hara Jungle, Narangi Tiger" size={50} color={CREAM} op={interpolate(p, [0.3, 0.45], [0, 1], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. the deer's eye: orange and green swatches look the same to it
export const TgEye: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const sw = (i: number) => spring({frame: f - 4 - i * 5, fps, config: {damping: 10}});
  const turn = interpolate(p, [0.4, 0.65], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const eq = spring({frame: f - Math.round(dur * 0.66), fps, config: {damping: 8}});
  const blink = ((f + 30) % 70) < 4;
  return (
    <AbsoluteFill>
      <Jungle t={f + 1300} sunX={820} sunY={560} />
      <AbsoluteFill style={{background: 'rgba(16,28,10,0.3)'}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {/* swatches */}
        <g transform={`translate(330 840) scale(${sw(0)})`}><circle r={120} fill={mixC('#f08a24', '#6a9e3a', turn)} stroke="#fff" strokeWidth={9} /></g>
        <g transform={`translate(750 840) scale(${sw(1)})`}><circle r={120} fill="#5e9a38" stroke="#fff" strokeWidth={9} /></g>
        <Label x={330} y={1030} text={turn > 0.5 ? 'Hara?' : 'Narangi'} size={56} color={CREAM} op={sw(0)} />
        <Label x={750} y={1030} text="Hara" size={56} color={CREAM} op={sw(1)} />
        <g transform={`translate(540 850) scale(${eq})`}>
          <circle r={60} fill="#141414" stroke={GOLD} strokeWidth={6} />
          <text y={26} fontSize={80} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill={GOLD}>=</text>
        </g>
        {/* big chital head looking up at them */}
        <g transform="translate(330 1560) scale(1.5)">
          <path d="M-200,420 C-170,240 -150,60 -120,-40 L40,40 C10,160 -40,300 -60,420 Z" fill={DEER} />
          {Array.from({length: 7}).map((_, i) => <circle key={i} cx={-130 + (i % 3) * 30} cy={60 + i * 40} r={8} fill="#fff6e6" />)}
          <path d="M-120,-40 C-110,-120 0,-150 80,-120 C160,-90 230,-40 250,10 C260,40 240,60 210,60 L40,70 C-40,80 -110,50 -120,-40 Z" fill={DEER} />
          <path d="M150,40 C190,62 230,60 250,10 C256,40 240,60 210,60 Z" fill={DEER_B} />
          <ellipse cx={243} cy={16} rx={14} ry={10} fill="#1a0e08" />
          <ellipse cx={-70} cy={-150} rx={26} ry={60} fill={DEER_D} transform="rotate(-30 -70 -150)" />
          <ellipse cx={-70} cy={-150} rx={14} ry={40} fill="#e8b8a0" transform="rotate(-30 -70 -150)" />
          <path d="M-20,-130 C-30,-200 -10,-250 -30,-320 M-24,-220 L-70,-262 M-28,-280 L-64,-310 M20,-128 C40,-200 70,-240 60,-300 M48,-220 L96,-248" stroke="#ead8b4" strokeWidth={12} fill="none" strokeLinecap="round" />
          <g transform="translate(70 -60)">
            <ellipse rx={36} ry={26} fill="#fff6e6" />
            {blink ? <path d="M-30,0 Q0,12 30,0" stroke="#1a0e08" strokeWidth={6} fill="none" /> : <><ellipse rx={28} ry={21} fill="#2a1408" /><circle cx={-8} cy={-8} r={8} fill="#fff" /></>}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7. payoff: split screen, "Aapko" (orange) vs "Hiran Ko" (green, vanishes in the grass)
const Panel: React.FC<{y: number; h: number; f: number; dv: number; label: string; color: string}> = ({y, h, f, dv, label, color}) => {
  const u = React.useId().replace(/:/g, '');
  return (
    <g>
      <clipPath id={`pn${u}`}><rect x={40} y={y} width={1000} height={h} rx={30} /></clipPath>
      <g clipPath={`url(#pn${u})`}>
        <rect x={40} y={y} width={1000} height={h} fill="#7fbf4a" />
        <rect x={40} y={y} width={1000} height={h * 0.3} fill="#a8dcf0" />
        {[120, 360, 700, 960].map((x, i) => <g key={i} transform={`translate(${x} ${y + h * 0.42}) scale(0.5)`}><Sal x={0} y={0} s={1} c="#3f8a3a" c2="#57a845" trunk="#4a2e1a" t={f + i * 7} /></g>)}
        <g transform={`translate(${520 + Math.sin(f * 0.04) * 20} ${y + h - 30}) scale(0.62)`}><Tiger t={f} walk={0.5} seed="raja" dv={dv} /></g>
        <TallGrass t={f} y0={y + h} h={h * 0.32} n={60} seed={`p${y}`} x0={40} x1={1040} dark={dv > 0.5} />
      </g>
      <rect x={40} y={y} width={1000} height={h} rx={30} fill="none" stroke="#fff" strokeWidth={8} />
      <Label x={540} y={y + 74} text={label} size={56} color={color} font={TITLE_FONT} />
    </g>
  );
};
export const TgGreen: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const dv = interpolate(p, [0.15, 0.5], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(#1f5a2a, #0e2a14)'}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Panel y={650} h={520} f={f} dv={0} label="Aapko Dikhta" color={GOLD} />
        <Panel y={1200} h={560} f={f + 30} dv={dv} label="Hiran Ko Dikhta" color={TEAL} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 8. outro: sunset at the lake, "Haan ya Naa?"
export const TgOutro: React.FC<V> = ({f, fps}) => {
  const a = spring({frame: f - 4, fps, config: {damping: 10}});
  const b = spring({frame: f - 10, fps, config: {damping: 10}});
  const vs = spring({frame: f - 16, fps, config: {damping: 7}});
  const bob = (ph: number) => Math.sin(f * 0.12 + ph) * 10;
  return (
    <AbsoluteFill>
      <Jungle t={f + 1600} late={1} sunX={540} sunY={1180} lake />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform="translate(880 1470) scale(0.5)"><Chital t={f} graze={1} /></g>
        <g transform={`translate(${300 + f * 0.25} 1800) scale(0.9)`}><Tiger t={f} walk={0.6} seed="raja" /></g>
        <TallGrass t={f} h={110} n={40} seed="ot" dark />
        <g transform={`translate(330 ${880 + bob(0)}) scale(${a})`}>
          <circle r={150} fill="rgba(47,191,138,0.9)" stroke="#fff" strokeWidth={8} />
          <path d="M-60,0 L-18,44 L66,-48" stroke="#fff" strokeWidth={26} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <Label x={330} y={1110} text="Haan" size={64} color={CREAM} font={TITLE_FONT} op={a} />
        <g transform={`translate(750 ${880 + bob(1.5)}) scale(${b})`}>
          <circle r={150} fill="rgba(232,64,46,0.9)" stroke="#fff" strokeWidth={8} />
          <path d="M-50,-50 L50,50 M50,-50 L-50,50" stroke="#fff" strokeWidth={26} strokeLinecap="round" />
        </g>
        <Label x={750} y={1110} text="Naa" size={64} color={CREAM} font={TITLE_FONT} op={b} />
        <g transform={`translate(540 880) scale(${vs})`}>
          <circle r={70} fill="#141414" stroke={GOLD} strokeWidth={7} />
          <text y={22} fontSize={60} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill={GOLD}>YA</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const TIGER_VISUALS: Record<string, React.FC<V>> = {
  tg_hook: TgHook, tg_skin: TgSkin, tg_print: TgPrint, tg_camera: TgCamera, tg_twist: TgTwist, tg_eye: TgEye, tg_green: TgGreen, tg_outro: TgOutro,
};
