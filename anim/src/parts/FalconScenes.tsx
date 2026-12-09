import React from 'react';
import {AbsoluteFill, interpolate, random, spring, Easing} from 'remotion';
import {noise2D} from '@remotion/noise';
import {FONT, TITLE_FONT, CREAM, GOLD, TEAL, SAFE_W, fitSize} from './Text';
import {Scene} from '../types';

// Amur falcon (Falco amurensis): breeds in Russia/China, stops over in Nagaland (Doyang reservoir,
// Pangti village), crosses the Arabian Sea nonstop to Africa. Original flat-vector art drawn here.
// Hook rule: big, bright, moving from frame 0. Labels stay inside the phone safe zone (x 170-910).
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080, H = 1920;

// ---------------------------------------------------------------- colours
const SKY: Record<string, [string, string, string]> = {
  sunset: ['#3a1d5c', '#d9507a', '#ffb35a'],
  golden: ['#3d7ab8', '#f2a65e', '#ffe4a6'],
  dark:   ['#160f20', '#43243a', '#8a4636'],
  dawn:   ['#35558f', '#e98c7c', '#ffd89c'],
  sea:    ['#0e2a4a', '#1c5a86', '#3e8fb8'],
  space:  ['#070a26', '#2a2066', '#e0785a'],
};
const HILL: Record<string, [string, string, string]> = {
  sunset: ['#9a4f80', '#62305f', '#36193e'],
  golden: ['#86b070', '#4f8a52', '#2c5c36'],
  dark:   ['#3e2532', '#26161f', '#140b12'],
  dawn:   ['#9a8eaa', '#5d7f6c', '#30523e'],
};
const BIRD = {back: '#56616c', belly: '#6f7b87', dark: '#38414b', wing: '#4a5560', tip: '#272d35', under: '#dfe3e8', rufous: '#c8572c', orange: '#ff9a3c', beak: '#ffb04a'};

const sky = (m: string) => SKY[m] || SKY.sunset;
const hill = (m: string) => HILL[m] || HILL.sunset;

// ---------------------------------------------------------------- backdrop: Naga hills + Doyang reservoir
const ridge = (base: number, amp: number, fr: number, ph: number) => {
  const pts: string[] = [];
  for (let x = -40; x <= W + 40; x += 30) {
    const y = base - amp * (0.55 + 0.3 * Math.sin(x * fr + ph) + 0.15 * Math.sin(x * fr * 2.7 + ph * 1.9));
    pts.push(`${x},${y.toFixed(1)}`);
  }
  return `M-40,${H} L${pts.join(' L')} L${W + 40},${H} Z`;
};

export const Backdrop: React.FC<{t: number; mood: string; sun?: {x: number; y: number; r: number} | null; water?: boolean; clouds?: boolean}> =
  ({t, mood, sun = {x: 540, y: 1150, r: 110}, water = true, clouds = true}) => {
  const [c0, c1, c2] = sky(mood);
  const [h0, h1, h2] = hill(mood);
  const u = React.useId().replace(/:/g, '');
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <linearGradient id={`s${u}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c0} /><stop offset="0.42" stopColor={c1} /><stop offset="0.64" stopColor={c2} />
        </linearGradient>
        <radialGradient id={`g${u}`}>
          <stop offset="0" stopColor="#fff4d0" stopOpacity={0.95} /><stop offset="0.3" stopColor={c2} stopOpacity={0.55} /><stop offset="1" stopColor={c2} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`w${u}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c2} stopOpacity={0.9} /><stop offset="1" stopColor={c1} stopOpacity={0.9} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#s${u})`} />
      {sun && <>
        <circle cx={sun.x} cy={sun.y} r={sun.r * 4.5} fill={`url(#g${u})`} opacity={0.9 + 0.1 * Math.sin(t * 0.07)} />
        <circle cx={sun.x} cy={sun.y} r={sun.r} fill="#fff1c4" />
      </>}
      {clouds && [0, 1, 2, 3].map(i => {
        const x = ((i * 330 + t * (0.4 + i * 0.15)) % 1500) - 250, y = 300 + i * 150;
        return <rect key={i} x={x} y={y} width={300 + i * 60} height={22 - i * 3} rx={12} fill="#fff3e6" opacity={0.16} />;
      })}
      <path d={ridge(1150, 230, 0.006, 1.2)} fill={h0} />
      <path d={ridge(1250, 170, 0.009, 3.1)} fill={h1} />
      {water && <>
        <rect x={0} y={1262} width={W} height={90} fill={`url(#w${u})`} />
        {[0, 1, 2, 3, 4].map(i => (
          <rect key={i} x={(sun ? sun.x : 540) - 120 + i * 14 + Math.sin(t * 0.1 + i) * 18} y={1272 + i * 15} width={240 - i * 30} height={5} rx={3} fill="#fff4d0" opacity={0.55 - i * 0.08} />
        ))}
      </>}
      <path d={ridge(1420, 110, 0.011, 5.4)} fill={h2} />
    </svg>
  );
};

// ---------------------------------------------------------------- birds
// Big detailed male Amur falcon in flight, side view facing right. Flaps by squashing the wings.
export const Falcon: React.FC<{x: number; y: number; s?: number; t: number; flap?: number; phase?: number; flip?: boolean; rot?: number}> =
  ({x, y, s = 1, t, flap = 1, phase = 0, flip, rot = 0}) => {
  const a = Math.sin(t * 0.32 * flap + phase);
  const near = 0.15 + 0.85 * a;                          // 1 = wing up, negative = wing down (underside shows)
  const far = 0.15 + 0.85 * Math.sin(t * 0.32 * flap + phase - 0.35);
  const wing = 'M25,0 C22,-80 -8,-170 -92,-252 C-70,-182 -60,-122 -56,-62 C-52,-30 -42,-10 -36,0 Z';
  const tips = 'M-40,-150 C-55,-185 -70,-215 -92,-252 C-78,-205 -66,-175 -60,-140 Z';
  const under = 'M15,-4 C10,-50 -6,-100 -36,-140 C-36,-90 -38,-40 -30,-4 Z';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
      <g transform={`translate(26 -24) scale(0.9 ${far})`}><path d={wing} fill={BIRD.dark} /></g>
      <polygon points="-70,-8 -172,-24 -178,12 -70,12" fill={BIRD.dark} />
      <polygon points="-150,-21 -172,-24 -178,12 -156,10" fill={BIRD.tip} />
      <path d="M-82,0 C-60,-32 40,-40 82,-24 C102,-16 106,6 86,14 C40,30 -50,27 -82,0 Z" fill={BIRD.back} />
      <path d="M-74,6 C-40,24 40,26 86,12 C70,22 0,32 -60,20 Z" fill={BIRD.belly} />
      <ellipse cx={-52} cy={14} rx={24} ry={10} fill={BIRD.rufous} />
      <path d="M8,22 L-22,30" stroke={BIRD.orange} strokeWidth={7} strokeLinecap="round" />
      <circle cx={88} cy={-15} r={27} fill={BIRD.dark} />
      <path d="M106,-24 L127,-15 Q132,-6 121,-3 L107,-8 Z" fill={BIRD.beak} />
      <path d="M121,-12 Q131,-8 121,-3 Z" fill={BIRD.tip} />
      <circle cx={97} cy={-21} r={9} fill={BIRD.orange} />
      <circle cx={98} cy={-21} r={5} fill="#120c08" />
      <circle cx={100} cy={-23} r={1.8} fill="#fff" />
      <g transform={`translate(8 -20) scale(1 ${near})`}>
        <path d={wing} fill={near < 0 ? '#8a96a2' : BIRD.wing} />
        {near < 0 && <path d={under} fill={BIRD.under} opacity={0.9} />}
        <path d={tips} fill={BIRD.tip} />
      </g>
    </g>
  );
};

// Perched male, facing right; head turns a little.
export const PerchedFalcon: React.FC<{x: number; y: number; s?: number; t: number; look?: number; flip?: boolean}> = ({x, y, s = 1, t, look = 0, flip}) => {
  const head = Math.sin(t * 0.05) * 6 + look;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <polygon points="-12,40 -34,175 2,178 16,40" fill={BIRD.dark} />
      <polygon points="-30,150 -34,175 2,178 0,152" fill={BIRD.tip} />
      <ellipse cx={0} cy={0} rx={46} ry={82} fill={BIRD.back} />
      <path d="M10,-60 C40,-30 46,30 22,70 C34,20 30,-20 10,-60 Z" fill={BIRD.belly} />
      <path d="M-30,-50 C-56,10 -46,90 -22,160 C2,100 12,10 -8,-52 Z" fill={BIRD.wing} />
      <path d="M-36,90 C-34,120 -28,140 -22,160 C-14,130 -12,110 -14,90 Z" fill={BIRD.tip} />
      <ellipse cx={12} cy={62} rx={28} ry={24} fill={BIRD.rufous} />
      <path d="M4,82 L4,112 M20,82 L20,112" stroke={BIRD.orange} strokeWidth={8} strokeLinecap="round" />
      <path d="M-6,114 L30,114" stroke={BIRD.orange} strokeWidth={7} strokeLinecap="round" />
      <g transform={`rotate(${head} 4 -78)`}>
        <circle cx={4} cy={-82} r={38} fill={BIRD.dark} />
        <path d="M36,-92 L60,-82 Q65,-72 52,-70 L36,-74 Z" fill={BIRD.beak} />
        <path d="M52,-79 Q63,-75 52,-70 Z" fill={BIRD.tip} />
        <circle cx={18} cy={-88} r={11} fill={BIRD.orange} />
        <circle cx={19} cy={-88} r={6} fill="#120c08" />
        <circle cx={21} cy={-90} r={2} fill="#fff" />
      </g>
    </g>
  );
};

// A swirling cloud of distant falcons (simple flapping "m" shapes).
const Flock: React.FC<{t: number; n: number; cx: number; cy: number; rx: number; ry: number; color: string; size?: number; speed?: number; seed?: string; op?: number}> =
  ({t, n, cx, cy, rx, ry, color, size = 1, speed = 1, seed = 'f', op = 1}) => (
  <g opacity={op}>
    {Array.from({length: n}).map((_, i) => {
      const r = 0.25 + 0.75 * Math.sqrt(random(`${seed}r${i}`));
      const ang = random(`${seed}a${i}`) * Math.PI * 2 + t * 0.012 * speed * (0.6 + random(`${seed}v${i}`) * 0.8);
      const x = cx + Math.cos(ang) * rx * r + noise2D(seed + 'x', i, t * 0.006) * 70;
      const y = cy + Math.sin(ang) * ry * r + noise2D(seed + 'y', i, t * 0.006) * 50;
      const depth = 0.65 + 0.35 * Math.sin(ang);
      const k = size * depth * (0.7 + random(`${seed}s${i}`) * 0.6);
      const w = Math.sin(t * 0.55 + i * 1.7);
      return (
        <path key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(2)})`}
          d={`M-16,${(-9 * w).toFixed(1)} Q-8,${(-3 * w).toFixed(1)} 0,2 Q8,${(-3 * w).toFixed(1)} 16,${(-9 * w).toFixed(1)}`}
          stroke={color} strokeWidth={4} fill="none" strokeLinecap="round" />
      );
    })}
  </g>
);

const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; op?: number; anchor?: 'middle' | 'start' | 'end'}> =
  ({x, y, text, size = 40, color = CREAM, op = 1, anchor = 'middle'}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={700} textAnchor={anchor} fontFamily={FONT} opacity={op}
    style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.65)', strokeWidth: 7}}>{text}</text>
);

// Count-up number (gold when done) with a label under it. Shared by other scene files.
export const BigNumber: React.FC<{f: number; dur: number; fps: number; to: number; label: string; top?: number; plus?: boolean; locale?: string; suffix?: string}> =
  ({f, dur, fps, to, label, top = 700, plus = true, locale = 'en-IN', suffix = ''}) => {
  const p = interpolate(f, [6, dur * 0.7], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const done = p >= 0.999;
  const txt = Math.round(to * p).toLocaleString(locale) + (done && plus ? '+' : '') + suffix;
  const pop = spring({frame: f - dur * 0.7, fps, config: {damping: 8}});
  const fs = fitSize(Math.round(to).toLocaleString(locale) + '+' + suffix, 180, SAFE_W - 40);
  return (
    <AbsoluteFill style={{top, height: 'auto', alignItems: 'center', fontFamily: FONT}}>
      <div style={{fontFamily: TITLE_FONT, lineHeight: 1.3, fontSize: fs, fontWeight: 800, color: done ? GOLD : CREAM,
        transform: `scale(${1 + (done ? pop * 0.08 : 0)})`, fontVariantNumeric: 'tabular-nums',
        textShadow: done ? '0 0 40px rgba(245,185,66,0.8), 0 8px 0 rgba(0,0,0,0.5)' : '0 8px 0 rgba(0,0,0,0.5)'}}>{txt}</div>
      <div style={{fontSize: fitSize(label, 50, SAFE_W - 40, '700', 30, FONT), fontWeight: 700, color: CREAM, marginTop: -14, textShadow: '0 3px 8px #000'}}>{label}</div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- scenes
// 1. Hook: a sky full of falcons at sunset, one huge falcon flying right at us.
export const AHook: React.FC<V> = ({f, sc}) => (
  <AbsoluteFill>
    <Backdrop t={f} mood={sc.mood} sun={{x: 540, y: 1130, r: 120}} />
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <Flock t={f + 300} n={170} cx={540} cy={900} rx={620} ry={330} color="#3a1a34" size={0.8} seed="h1" />
      <Flock t={f + 100} n={110} cx={560} cy={1010} rx={520} ry={240} color="#24101f" size={1.3} speed={1.4} seed="h2" />
      {[0, 1, 2].map(i => (
        <Falcon key={i} x={((f * (5 + i) + i * 420) % 1500) - 200} y={780 + i * 170 + Math.sin(f * 0.06 + i) * 20} s={0.38 + i * 0.06} t={f + i * 9} flap={1.4} />
      ))}
      <Falcon x={540 + Math.sin(f * 0.04) * 30} y={1120 + Math.sin(f * 0.09) * 18} s={1.9} t={f} flap={1.1} rot={-4 + Math.sin(f * 0.05) * 3} />
    </svg>
  </AbsoluteFill>
);

// 2. Meet the Amur falcon: big perched male on a branch, more arriving.
export const AIntro: React.FC<V> = ({f, sc}) => (
  <AbsoluteFill>
    <Backdrop t={f} mood={sc.mood} sun={{x: 820, y: 1040, r: 90}} />
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <Flock t={f} n={60} cx={300} cy={860} rx={260} ry={110} color="#5a4a52" size={0.7} seed="i1" />
      <path d="M-20,1300 C200,1270 520,1290 1100,1240" stroke="#4a2e1a" strokeWidth={26} fill="none" strokeLinecap="round" />
      <path d="M760,1262 C820,1220 860,1200 930,1190" stroke="#4a2e1a" strokeWidth={12} fill="none" strokeLinecap="round" />
      <PerchedFalcon x={540} y={1120} s={1.45} t={f} />
      <Falcon x={interpolate(f, [0, 90], [1180, 820], clamp)} y={interpolate(f, [0, 90], [760, 900], clamp)} s={0.55} t={f} flap={1.6} flip />
    </svg>
  </AbsoluteFill>
);

// 3. 2012: nets across a dim sky, a counter of hunted birds. No bird is shown hurt.
export const A2012: React.FC<V> = ({f, dur, sc, fps}) => {
  const sway = Math.sin(f * 0.05) * 6;
  const mesh: React.ReactNode[] = [];
  for (let i = 0; i <= 12; i++) {
    const x = 120 + i * 70;
    mesh.push(<path key={`v${i}`} d={`M${x},${1000 + sway} Q${x + 8},${1180} ${x},${1330}`} stroke="#d8c8b0" strokeWidth={2} opacity={0.35} fill="none" />);
  }
  for (let j = 0; j <= 8; j++) {
    const y = 1000 + j * 41;
    mesh.push(<path key={`h${j}`} d={`M120,${y + sway} Q540,${y + 40 + sway} 960,${y + sway}`} stroke="#d8c8b0" strokeWidth={2} opacity={0.35} fill="none" />);
  }
  return (
    <AbsoluteFill>
      <Backdrop t={f} mood={sc.mood} sun={{x: 540, y: 1180, r: 70}} clouds={false} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Flock t={f} n={40} cx={540} cy={1060} rx={460} ry={120} color="#1a0e14" size={0.8} seed="d1" op={0.8} />
        <rect x={108} y={960} width={14} height={420} fill="#2a1a12" />
        <rect x={958} y={960} width={14} height={420} fill="#2a1a12" />
        {mesh}
      </svg>
      <BigNumber f={f} dur={dur} fps={fps} to={sc.counter?.to ?? 100000} label={sc.counter?.label ?? ''} top={720} />
    </AbsoluteFill>
  );
};

// 4. Hunters become protectors: nets come down at dawn, villagers wave, falcons fly free.
const Hut: React.FC<{x: number; y: number; s?: number; c: string}> = ({x, y, s = 1, c}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-70} y={-80} width={140} height={80} fill={c} />
    <polygon points="-95,-70 0,-190 95,-70" fill="#7a5a2e" />
    <polygon points="-95,-70 0,-190 0,-70" fill="#000" opacity={0.15} />
    <path d="M-30,-215 L0,-185 L30,-215" stroke="#e8dcc0" strokeWidth={8} fill="none" strokeLinecap="round" />
    <rect x={-18} y={-50} width={36} height={50} fill="#2a1a0e" />
  </g>
);
const Person: React.FC<{x: number; y: number; s?: number; t: number; ph?: number; c?: string}> = ({x, y, s = 1, t, ph = 0, c = '#2a1a1f'}) => {
  const arm = -60 + Math.sin(t * 0.25 + ph) * 25;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}>
      <circle cx={0} cy={-118} r={18} />
      <path d="M-20,-96 L20,-96 L26,-30 L-26,-30 Z" />
      <rect x={-18} y={-32} width={14} height={32} /><rect x={4} y={-32} width={14} height={32} />
      <g transform={`rotate(${arm} 16 -90)`}><rect x={14} y={-92} width={11} height={52} rx={5} /></g>
      <g transform={`rotate(${-arm} -16 -90)`}><rect x={-25} y={-92} width={11} height={52} rx={5} /></g>
    </g>
  );
};
export const AVillage: React.FC<V> = ({f, dur, sc}) => {
  const drop = interpolate(f, [8, dur * 0.55], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  return (
    <AbsoluteFill>
      <Backdrop t={f} mood={sc.mood} sun={{x: 760, y: 1120, r: 100}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Flock t={f} n={90} cx={560} cy={870} rx={480} ry={160} color="#3c3046" size={0.9} speed={1.6} seed="v1" />
        <g opacity={1 - drop} transform={`translate(0 ${drop * 260})`}>
          {Array.from({length: 9}).map((_, i) => <path key={i} d={`M220,${960 + i * 34} Q540,${990 + i * 34} 860,${960 + i * 34}`} stroke="#e8dcc0" strokeWidth={2} opacity={0.4} fill="none" />)}
          {Array.from({length: 10}).map((_, i) => <line key={`v${i}`} x1={220 + i * 71} y1={960} x2={220 + i * 71} y2={1240} stroke="#e8dcc0" strokeWidth={2} opacity={0.4} />)}
        </g>
        <Hut x={200} y={1400} s={0.9} c="#5a3f2a" />
        <Hut x={900} y={1395} s={0.8} c="#523a26" />
        <Person x={420} y={1400} s={1.1} t={f} />
        <Person x={540} y={1405} s={0.9} t={f} ph={1.4} c="#33202a" />
        <Person x={660} y={1400} s={1.05} t={f} ph={2.6} />
        {[0, 1].map(i => <Falcon key={i} x={interpolate(f, [0, dur], [300 + i * 200, 900 + i * 200])} y={1000 - i * 120 - f * 0.6} s={0.5 - i * 0.08} t={f + i * 7} flap={1.5} rot={-10} />)}
        <rect x={322} y={1180} width={10} height={140} fill="#5a3a1e" />
        <rect x={232} y={1130} width={190} height={66} rx={10} fill="#8a5a2c" stroke="#e8c27a" strokeWidth={4} />
        <Label x={327} y={1176} text="पांगटी" size={40} color="#fff1c4" />
      </svg>
    </AbsoluteFill>
  );
};

// 5. Termite feast: winged termites rise from a mound, falcons swoop through them.
export const ATermites: React.FC<V> = ({f, dur, sc}) => (
  <AbsoluteFill>
    <Backdrop t={f} mood={sc.mood} sun={{x: 300, y: 980, r: 90}} water={false} />
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <path d="M160,1420 C200,1300 230,1200 270,1150 C300,1130 320,1140 340,1170 C380,1230 410,1330 440,1420 Z" fill="#9a6a3a" />
      <path d="M250,1170 C260,1230 255,1330 240,1420 L200,1420 C220,1320 235,1230 250,1170 Z" fill="#000" opacity={0.15} />
      {Array.from({length: 70}).map((_, i) => {
        const life = ((f * (1.2 + random(`tl${i}`)) + random(`to${i}`) * 400) % 400) / 400;
        const x = 300 + (random(`tx${i}`) - 0.3) * 900 * life + Math.sin(f * 0.2 + i) * 14;
        const y = 1170 - life * 520;
        const w = Math.abs(Math.sin(f * 0.9 + i));
        return (
          <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} opacity={Math.sin(life * Math.PI)}>
            <ellipse rx={13} ry={4 + w * 4} cy={-4} fill="#fff8e6" opacity={0.75} />
            <ellipse rx={6} ry={3} fill="#5a3a1e" />
          </g>
        );
      })}
      {[0, 1, 2].map(i => {
        const p = ((f + i * 35) % 105) / 105;
        const x = interpolate(p, [0, 1], [i % 2 ? 1100 : -60, i % 2 ? -60 : 1100]);
        const y = 820 + i * 110 + Math.sin(p * Math.PI) * 180;
        return <Falcon key={i} x={x} y={y} s={0.75 - i * 0.12} t={f * 1.2 + i * 5} flap={1.6} flip={i % 2 === 1} rot={(i % 2 ? -1 : 1) * Math.cos(p * Math.PI) * 18} />;
      })}
    </svg>
  </AbsoluteFill>
);

// 6. Map: Nagaland -> across India -> nonstop over the Arabian Sea -> Somalia, with a day counter.
const ROUTE: [number, number][] = [[930, 820], [800, 880], [680, 930], [600, 990], [480, 1060], [370, 1110], [300, 1140]];
const along = (p: number) => {
  const segs = ROUTE.length - 1, s = Math.min(segs - 1e-6, p * segs), i = Math.floor(s), k = s - i;
  return [ROUTE[i][0] + (ROUTE[i + 1][0] - ROUTE[i][0]) * k, ROUTE[i][1] + (ROUTE[i + 1][1] - ROUTE[i][1]) * k] as [number, number];
};
export const ASea: React.FC<V> = ({f, dur}) => {
  const p = interpolate(f, [6, dur - 12], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const pts = Array.from({length: 61}).map((_, i) => along(Math.min(p, i / 60)));
  const [bx, by] = along(p);
  const seaP = interpolate(p, [0.43, 1], [0, 1], clamp);
  const day = Math.max(1, Math.min(4, Math.ceil(seaP * 4)));
  return (
    <AbsoluteFill>
      <Backdrop t={f} mood="sea" sun={null} water={false} clouds={false} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <rect x={60} y={720} width={960} height={640} rx={36} fill="#1d6a9c" stroke="#e8c27a" strokeWidth={5} />
        {[0, 1, 2, 3, 4, 5].map(i => (
          <path key={i} d={`M${120 + (i % 2) * 60},${900 + i * 70} q30,-10 60,0 t60,0 t60,0`} stroke="#8fd0f0" strokeWidth={3} fill="none" opacity={0.35 + 0.15 * Math.sin(f * 0.1 + i)} />
        ))}
        <path d="M560,722 L1018,722 L1018,930 L930,960 L870,1060 L805,1190 L770,1178 L720,1050 L670,965 L615,935 L590,880 L555,860 Z" fill="#e0bd7c" stroke="#8a6a3a" strokeWidth={4} />
        <path d="M62,722 L420,722 L470,815 L400,880 L300,930 L200,905 L62,860 Z" fill="#d7b06e" stroke="#8a6a3a" strokeWidth={4} />
        <path d="M62,985 L230,990 L335,1050 L265,1150 L205,1260 L150,1358 L62,1358 Z" fill="#d7b06e" stroke="#8a6a3a" strokeWidth={4} />
        <polyline points={pts.map(q => q.join(',')).join(' ')} fill="none" stroke={GOLD} strokeWidth={9} strokeDasharray="22 14" strokeLinecap="round"
          style={{filter: 'drop-shadow(0 0 10px rgba(245,185,66,0.8))'}} />
        <circle cx={930} cy={820} r={13} fill={TEAL} />
        <Label x={790} y={785} text="नागालैंड" size={32} color={TEAL} />
        <Label x={760} y={1010} text="भारत" size={46} />
        <Label x={520} y={1230} text="अरब सागर" size={44} color="#d8f2ff" />
        <Label x={200} y={1120} text="सोमालिया" size={34} anchor="start" op={interpolate(p, [0.85, 0.97], [0, 1], clamp)} color={GOLD} />
        <Falcon x={bx} y={by - 10} s={0.36} t={f} flap={1.8} flip />
        <rect x={400} y={1278} width={280} height={66} rx={33} fill="rgba(10,20,40,0.85)" stroke={TEAL} strokeWidth={3} opacity={seaP > 0 ? 1 : 0} />
        <Label x={540} y={1324} text={`दिन ${day} / 4`} size={40} color={TEAL} op={seaP > 0 ? 1 : 0} />
      </svg>
    </AbsoluteFill>
  );
};

// 7. The whole journey: a glowing arc over the curve of the Earth, km counter.
export const ATotal: React.FC<V> = ({f, dur, sc, fps}) => {
  const p = ((f * 0.006) % 1);
  const ax = (q: number) => 110 + q * 860, ay = (q: number) => 1215 - Math.sin(q * Math.PI) * 300;
  return (
    <AbsoluteFill>
      <Backdrop t={f} mood="space" sun={null} water={false} clouds={false} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <radialGradient id="earth" cx="0.5" cy="0.1" r="0.6">
            <stop offset="0" stopColor="#4fb0e0" /><stop offset="1" stopColor="#123a6a" />
          </radialGradient>
        </defs>
        {Array.from({length: 80}).map((_, i) => (
          <circle key={i} cx={random(`st${i}`) * W} cy={random(`sy${i}`) * 1100} r={1 + random(`sr${i}`) * 2.4} fill="#fff" opacity={0.3 + 0.6 * Math.abs(Math.sin(f * 0.05 + i))} />
        ))}
        <circle cx={540} cy={2450} r={1300} fill="#6fc6f0" opacity={0.25} style={{filter: 'blur(20px)'}} />
        <circle cx={540} cy={2450} r={1260} fill="url(#earth)" />
        {[[260, 1260, 160, 50], [700, 1240, 220, 60], [480, 1380, 260, 70], [900, 1420, 140, 50]].map(([x, y, rx, ry], i) => (
          <ellipse key={i} cx={x + Math.sin(f * 0.01 + i) * 8} cy={y} rx={rx} ry={ry} fill="#5fa45a" opacity={0.9} />
        ))}
        <path d={`M${ax(0)},${ay(0)} Q540,${1215 - 600} ${ax(1)},${ay(1)}`} stroke={GOLD} strokeWidth={8} strokeDasharray="20 14" fill="none"
          style={{filter: 'drop-shadow(0 0 12px rgba(245,185,66,0.9))'}} strokeDashoffset={-f * 2} />
        <Label x={250} y={1280} text="रूस" size={38} />
        <Label x={810} y={1290} text="अफ़्रीका" size={38} />
        {[0, 0.06, 0.12].map((d, i) => {
          const q = (p + d) % 1;
          const x = (1 - q) * (1 - q) * ax(0) + 2 * (1 - q) * q * 540 + q * q * ax(1);
          const y = (1 - q) * (1 - q) * ay(0) + 2 * (1 - q) * q * (1215 - 600) + q * q * ay(1);
          return <Falcon key={i} x={x} y={y} s={0.32 - i * 0.05} t={f + i * 6} flap={1.8} rot={(q - 0.5) * 60} />;
        })}
      </svg>
      <BigNumber f={f} dur={dur} fps={fps} to={sc.counter?.to ?? 20000} label={sc.counter?.label ?? ''} top={720} />
    </AbsoluteFill>
  );
};

// 8. Outro: the flock swirls over the reservoir at sunset, one falcon watches from a branch.
export const AOutro: React.FC<V> = ({f, sc}) => (
  <AbsoluteFill>
    <Backdrop t={f} mood={sc.mood} sun={{x: 420, y: 1140, r: 110}} />
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <Flock t={f + 500} n={200} cx={500} cy={930} rx={560} ry={250} color="#2c1430" size={0.9} speed={1.2} seed="o1" />
      <path d="M1100,1330 C960,1310 820,1320 700,1345" stroke="#2a160e" strokeWidth={22} fill="none" strokeLinecap="round" />
      <PerchedFalcon x={800} y={1210} s={1.05} t={f} look={-8} flip />
    </svg>
  </AbsoluteFill>
);

export const FALCON_VISUALS: Record<string, React.FC<V>> = {
  a_hook: AHook, a_intro: AIntro, a_2012: A2012, a_village: AVillage, a_termites: ATermites,
  a_sea: ASea, a_total: ATotal, a_outro: AOutro,
};
