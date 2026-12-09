import React from 'react';
import {AbsoluteFill, interpolate, random, Easing} from 'remotion';
import {FONT, TITLE_FONT, CREAM, GOLD, TEAL} from './Text';
import {BigNumber} from './FalconScenes';
import {Scene} from '../types';

// Ganges river dolphin (Platanista gangetica, "susu"/"soons"): nearly blind (no eye lens), hunts by
// echolocation in muddy water, surfaces to breathe every 30-120 s. India's national aquatic animal.
// Split view: sky + river bank above the surface line, murky water below. Original flat-vector art.
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080, H = 1920, SURF = 1040;

const SKY: Record<string, [string, string, string]> = {
  sunrise: ['#0e1440', '#3e2a6a', '#ffa86a'],
  day:     ['#0b2456', '#24609a', '#a8d4e4'],
  sunset:  ['#1a0c38', '#5a2458', '#ff925a'],
};
const MURK = {top: '#7a8a5a', mid: '#4f5e3a', bot: '#252e1c'};

// ---------------------------------------------------------------- backdrop
export const River: React.FC<{t: number; mood: string; surf?: number; sun?: [number, number] | null; murk?: number; boat?: boolean}> =
  ({t, mood, surf = SURF, sun = [780, 820], murk = 0.35, boat = false}) => {
  const [c0, c1, c2] = SKY[mood] || SKY.sunrise;
  const u = React.useId().replace(/:/g, '');
  const bank = surf - 20;
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <linearGradient id={`s${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c0} /><stop offset="0.62" stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient>
        <linearGradient id={`m${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={MURK.top} /><stop offset="0.4" stopColor={MURK.mid} /><stop offset="1" stopColor={MURK.bot} /></linearGradient>
        <radialGradient id={`g${u}`}><stop offset="0" stopColor="#fff3c8" stopOpacity={0.9} /><stop offset="1" stopColor={c2} stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={surf} fill={`url(#s${u})`} />
      {sun && <>
        <circle cx={sun[0]} cy={sun[1]} r={360} fill={`url(#g${u})`} />
        <circle cx={sun[0]} cy={sun[1]} r={85} fill="#fff1c4" />
      </>}
      {/* far bank: trees, a small temple, a ghat */}
      <path d={`M0,${bank} L0,${bank - 70} C120,${bank - 120} 200,${bank - 60} 300,${bank - 100} C420,${bank - 140} 520,${bank - 70} 640,${bank - 90} L1080,${bank - 80} L1080,${bank} Z`} fill="#2f3b2a" opacity={0.85} />
      {surf > 900 && <g fill="#3a2a24" opacity={0.9}>
        <rect x={700} y={bank - 150} width={70} height={150} />
        <polygon points={`690,${bank - 150} 735,${bank - 250} 780,${bank - 150}`} />
        <rect x={732} y={bank - 285} width={6} height={40} />
        <polygon points={`738,${bank - 285} 768,${bank - 275} 738,${bank - 265}`} fill="#ff8a3a" />
        {[0, 1, 2, 3].map(i => <rect key={i} x={600 + i * 15} y={bank - 40 + i * 10} width={360 - i * 30} height={10} />)}
      </g>}
      <rect y={surf} width={W} height={H - surf} fill={`url(#m${u})`} />
      {/* light shafts + floating silt */}
      {[0, 1, 2].map(i => (
        <polygon key={i} points={`${200 + i * 300 + Math.sin(t * 0.02 + i) * 30},${surf} ${290 + i * 300},${surf} ${360 + i * 300},${surf + 600} ${230 + i * 300},${surf + 600}`} fill="#e8f0c0" opacity={0.07} />
      ))}
      {Array.from({length: 50}).map((_, i) => (
        <circle key={i} cx={(random(`sx${i}`) * W + t * 0.4 * random(`sv${i}`)) % W} cy={surf + 20 + random(`sy${i}`) * (H - surf)} r={1.5 + random(`sr${i}`) * 3.5} fill="#c8c08a" opacity={murk} />
      ))}
      {/* surface line with little waves and a sun glint */}
      <path d={Array.from({length: 28}).map((_, i) => `${i ? 'L' : 'M'}${i * 40},${surf + Math.sin(t * 0.12 + i * 0.9) * 5}`).join(' ')} stroke="#e8f4e0" strokeWidth={5} fill="none" opacity={0.7} />
      {sun && [0, 1, 2, 3].map(i => <rect key={i} x={sun[0] - 110 + i * 20 + Math.sin(t * 0.1 + i) * 14} y={surf + 6 + i * 12} width={220 - i * 40} height={5} rx={3} fill="#fff4d0" opacity={0.6 - i * 0.12} />)}
      {boat && (
        <g transform={`translate(${200 + Math.sin(t * 0.02) * 20} ${surf - 6})`}>
          <path d="M-110,0 Q0,40 110,0 L95,-18 L-95,-18 Z" fill="#4a2e1a" />
          <circle cx={-30} cy={-58} r={14} fill="#2a1a14" /><rect x={-44} y={-46} width={28} height={30} rx={8} fill="#2a1a14" />
          <circle cx={30} cy={-54} r={12} fill="#2a1a14" /><rect x={18} y={-44} width={24} height={26} rx={8} fill="#2a1a14" />
        </g>
      )}
    </svg>
  );
};

// ---------------------------------------------------------------- the dolphin
// Side view facing right. Long thin toothy beak, round melon, tiny eye, low hump, broad flippers.
export const Dolphin: React.FC<{x: number; y: number; s?: number; t: number; rot?: number; flip?: boolean; swim?: number; eye?: boolean}> =
  ({x, y, s = 1, t, rot = 0, flip, swim = 1, eye = true}) => {
  const tail = Math.sin(t * 0.22 * swim) * 14;
  const top = '#7e7470', body = '#968b86', belly = '#e0bcb2';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
      <g transform={`rotate(${tail} -220 8)`}>
        <path d="M-230,0 C-260,-4 -280,0 -300,6 L-300,14 C-280,16 -260,18 -230,20 Z" fill={top} />
        <path d="M-292,10 C-320,-30 -350,-48 -372,-44 C-356,-20 -340,0 -320,10 C-340,22 -356,42 -372,62 C-350,64 -320,48 -292,14 Z" fill={top} />
      </g>
      <path d="M-235,0 C-180,-52 -40,-76 60,-72 C120,-68 160,-54 186,-34 C200,-22 206,-8 202,4 L334,2 C344,4 344,14 334,16 L202,24 C150,46 40,62 -60,52 C-150,42 -200,26 -235,14 Z" fill={body} />
      <path d="M-200,20 C-120,40 -20,52 80,46 C140,40 180,30 202,24 C150,46 40,62 -60,52 C-140,44 -180,32 -200,20 Z" fill={belly} />
      <path d="M-120,-46 C-40,-66 60,-70 140,-58" stroke="#ffffff" strokeWidth={8} fill="none" opacity={0.18} strokeLinecap="round" />
      <path d="M-80,-60 L-50,-82 L-20,-66 Z" fill={top} />
      <path d="M70,34 C60,70 30,100 0,108 C20,80 36,54 40,34 Z" fill={top} />
      {Array.from({length: 11}).map((_, i) => (
        <polygon key={i} points={`${212 + i * 11},16 ${217 + i * 11},24 ${222 + i * 11},16`} fill="#fff8ee" />
      ))}
      <path d="M204,8 L330,8" stroke="#5e5550" strokeWidth={2.5} opacity={0.6} />
      {eye && <circle cx={176} cy={-12} r={3.2} fill="#2a2220" />}
      <path d="M150,-58 C168,-48 182,-38 190,-26" stroke="#5e5550" strokeWidth={3} fill="none" opacity={0.35} />
    </g>
  );
};

const Fish: React.FC<{x: number; y: number; s?: number; t: number; c?: string; flip?: boolean; op?: number}> = ({x, y, s = 1, t, c = '#c9c2a0', flip, op = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} opacity={op}>
    <polygon points={`-40,0 -66,${-20 + Math.sin(t * 0.4) * 5} -66,${20 + Math.sin(t * 0.4) * 5}`} fill={c} />
    <ellipse rx={46} ry={20} fill={c} />
    <circle cx={26} cy={-5} r={4} fill="#222" />
  </g>
);

const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; op?: number; font?: string}> = ({x, y, text, size = 42, color = CREAM, op = 1, font = FONT}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} textAnchor="middle" fontFamily={font} opacity={op}
    style={{paintOrder: 'stroke', stroke: 'rgba(20,24,10,0.75)', strokeWidth: 8}}>{text}</text>
);

const Splash: React.FC<{x: number; y: number; f: number; at: number; s?: number}> = ({x, y, f, at, s = 1}) => {
  const d = f - at;
  if (d < 0 || d > 40) return null;
  return (
    <g>
      {Array.from({length: 22}).map((_, i) => {
        const a = Math.PI * (0.1 + 0.8 * random(`sa${i}`));
        const v = (8 + random(`sv${i}`) * 10) * s;
        const px = x + Math.cos(a) * v * d * (random(`sd${i}`) > 0.5 ? 1 : -1);
        const py = y - Math.sin(a) * v * d + 0.55 * d * d;
        return py < y + 10 ? <circle key={i} cx={px} cy={py} r={(5 + random(`sr${i}`) * 8) * s} fill="#eef6ff" opacity={Math.max(0, 1 - d / 40)} /> : null;
      })}
      {[0, 8].map((o, i) => {
        const r = (d - o) * 14 * s;
        return r > 0 ? <ellipse key={`r${i}`} cx={x} cy={y + 6} rx={r * 1.6} ry={r * 0.25} fill="none" stroke="#eef6ff" strokeWidth={5} opacity={Math.max(0, 0.8 - d / 40)} /> : null;
      })}
    </g>
  );
};

// ---------------------------------------------------------------- scenes
// 1. Hook: a big dolphin bursts out of the Ganga at sunrise, right from frame 0.
export const GHook: React.FC<V> = ({f, dur, sc}) => {
  const p = interpolate(f, [0, Math.min(dur, 75)], [0.32, 1.05], {...clamp, easing: Easing.inOut(Easing.sin)});
  const x = 260 + p * 520;
  const y = SURF + 120 - Math.sin(p * Math.PI) * 330;
  const rot = -38 + p * 76;
  return (
    <AbsoluteFill>
      <River t={f} mood={sc.mood} sun={[540, 860]} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Splash x={330} y={SURF} f={f} at={0} s={1.3} />
        <Dolphin x={x} y={y} s={1.15} t={f} rot={rot} swim={2} />
        <Splash x={840} y={SURF} f={f} at={52} s={1.1} />
      </svg>
    </AbsoluteFill>
  );
};

// 2. No lens: a close-up of the head, a lens circle on the tiny eye, light and dark only.
export const GEye: React.FC<V> = ({f, sc}) => {
  const k = interpolate(f, [10, 30], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.6))});
  const hx = 140, hy = 1260, s = 2.1;
  const ex = hx + 176 * s, ey = hy - 12 * s;
  const blink = 0.5 + 0.5 * Math.sin(f * 0.12);
  return (
    <AbsoluteFill>
      <River t={f} mood={sc.mood} sun={[860, 780]} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Dolphin x={hx} y={hy} s={s} t={f} swim={0.4} />
        <g transform={`translate(${ex + 200} ${ey - 200}) scale(${k})`}>
          <line x1={-200} y1={200} x2={-60} y2={60} stroke={CREAM} strokeWidth={5} />
          <circle r={120} fill="#1a1a14" stroke={GOLD} strokeWidth={8} />
          <circle r={70} fill={`rgba(255,240,200,${0.15 + 0.5 * blink})`} style={{filter: 'blur(14px)'}} />
          <path d="M-60,-60 L60,60 M60,-60 L-60,60" stroke="#ff5a4a" strokeWidth={14} strokeLinecap="round" opacity={0.9} />
        </g>
        <Label x={ex + 200} y={ey - 10} text="लेंस नहीं" size={44} color="#ffb4a8" op={k} />
      </svg>
    </AbsoluteFill>
  );
};

// 3. Murky water: you can hardly see; fish fade in and out of the silt.
export const GMurk: React.FC<V> = ({f, sc}) => (
  <AbsoluteFill>
    <River t={f} mood={sc.mood} surf={760} sun={null} murk={0.7} />
    <svg width={W} height={H} style={{position: 'absolute'}}>
      {[0, 1, 2, 3].map(i => (
        <Fish key={i} x={(f * (1.5 + i * 0.3) + i * 280) % 1250 - 100} y={1000 + i * 90} s={0.8} t={f + i * 9} op={0.12 + 0.18 * Math.abs(Math.sin(f * 0.05 + i))} />
      ))}
      <rect y={760} width={W} height={H - 760} fill="#3a4428" opacity={0.45} />
      <Dolphin x={interpolate(f, [0, 120], [380, 560], clamp)} y={1170} s={0.85} t={f} swim={1.2} />
      {[0, 1, 2].map(i => (
        <Label key={i} x={620 + i * 90} y={1000 - i * 50 + Math.sin(f * 0.1 + i) * 8} text="?" size={80 - i * 10} color={GOLD} font={TITLE_FONT} op={interpolate(f, [8 + i * 8, 16 + i * 8], [0, 1], clamp)} />
      ))}
    </svg>
  </AbsoluteFill>
);

// 4. Echolocation: click arcs go out from the melon, hit a fish, the echo comes back and the fish lights up.
export const GEcho: React.FC<V> = ({f, sc}) => {
  const dx = 250, dy = 1180, s = 0.75;
  const mx = dx + 190 * s, my = dy - 30 * s;
  const fx = 820, fy = 1150;
  const found = interpolate(f, [55, 70], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <River t={f} mood={sc.mood} surf={760} sun={null} murk={0.6} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <rect y={760} width={W} height={H - 760} fill="#3a4428" opacity={0.35} />
        {Array.from({length: 5}).map((_, i) => {
          const d = (f - i * 6) % 60;
          const r = d * 9;
          return d > 0 ? <path key={i} d={`M${mx + r * 0.95},${my - r * 0.45} A${r},${r} 0 0 1 ${mx + r * 0.95},${my + r * 0.45}`} stroke={TEAL} strokeWidth={7} fill="none" opacity={Math.max(0, 1 - r / 560)} /> : null;
        })}
        {Array.from({length: 3}).map((_, i) => {
          const d = (f - 40 - i * 7) % 60;
          const r = d * 9;
          return d > 0 && f > 40 ? <path key={`e${i}`} d={`M${fx - r * 0.95},${fy - r * 0.45} A${r},${r} 0 0 0 ${fx - r * 0.95},${fy + r * 0.45}`} stroke={GOLD} strokeWidth={6} fill="none" opacity={Math.max(0, 0.9 - r / 560)} /> : null;
        })}
        <Dolphin x={dx} y={dy} s={s} t={f} swim={1} />
        <circle cx={fx} cy={fy} r={90} fill="#ffe08a" opacity={found * 0.35} style={{filter: 'blur(16px)'}} />
        <Fish x={fx} y={fy} s={0.9} t={f} flip c={found > 0.5 ? '#ffd86a' : '#c9c2a0'} op={0.25 + 0.75 * found} />
        <Label x={420} y={1000} text="क्लिक! क्लिक!" size={46} color={TEAL} op={interpolate(f, [4, 12], [0, 1], clamp)} />
        <Label x={760} y={1300} text="गूँज" size={46} color={GOLD} op={interpolate(f, [45, 55], [0, 1], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

// 5. Breathing: the dolphin rises, the blowhole puffs at the surface, a timer ring fills.
export const GBreath: React.FC<V> = ({f, dur, sc}) => {
  const p = interpolate(f, [0, dur * 0.5], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const y = SURF + 330 - p * 300;
  const puff = interpolate(f, [dur * 0.5, dur * 0.6, dur * 0.95], [0, 1, 0], clamp);
  const ring = interpolate(f, [0, dur * 0.9], [0, 1], clamp);
  const r = 70, c = 2 * Math.PI * r;
  return (
    <AbsoluteFill>
      <River t={f} mood={sc.mood} sun={[860, 760]} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Dolphin x={500} y={y} s={0.95} t={f} rot={-10 + p * 10} swim={1.3} />
        {puff > 0 && [0, 1, 2, 3, 4].map(i => (
          <circle key={i} cx={530 + (i - 2) * 22} cy={SURF - 30 - puff * (60 + i * 18)} r={20 + puff * 14} fill="#ffffff" opacity={puff * 0.7} />
        ))}
        <g transform="translate(800 1240)">
          <circle r={r} fill="rgba(10,20,10,0.7)" stroke="#ffffff33" strokeWidth={10} />
          <circle r={r} fill="none" stroke={TEAL} strokeWidth={10} strokeDasharray={`${c * ring} ${c}`} transform="rotate(-90)" strokeLinecap="round" />
        </g>
        <Label x={800} y={1255} text="साँस" size={36} />
      </svg>
    </AbsoluteFill>
  );
};

// 6. The name: at the surface the breath goes "susu", a comic bubble pops.
export const GName: React.FC<V> = ({f, sc}) => {
  const pop = interpolate(f, [12, 22], [0, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  const puff = 0.5 + 0.5 * Math.sin(f * 0.15);
  return (
    <AbsoluteFill>
      <River t={f} mood={sc.mood} sun={[860, 800]} boat />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Dolphin x={560} y={SURF + 20} s={1.0} t={f} rot={-6} swim={0.6} />
        {[0, 1, 2].map(i => <circle key={i} cx={590 + (i - 1) * 24} cy={SURF - 50 - puff * 30 - i * 12} r={24} fill="#ffffff" opacity={0.55} />)}
        <g transform={`translate(700 850) scale(${pop})`}>
          <path d="M-170,-90 L170,-90 Q200,-90 200,-60 L200,40 Q200,70 170,70 L-60,70 L-110,120 L-100,70 L-170,70 Q-200,70 -200,40 L-200,-60 Q-200,-90 -170,-90 Z" fill="#fff8e8" stroke="#3a2a1a" strokeWidth={6} />
          <text x={0} y={22} fontSize={84} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill="#c2481a">सुसु!</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// 7. National aquatic animal + the first count: a medal, dolphins filling the river, counter.
export const GCount: React.FC<V> = ({f, dur, sc, fps}) => (
  <AbsoluteFill>
    <River t={f} mood={sc.mood} sun={null} />
    <svg width={W} height={H} style={{position: 'absolute'}}>
      {Array.from({length: 14}).map((_, i) => {
        const appear = (i / 14) * dur * 0.65;
        const k = interpolate(f, [appear, appear + 8], [0, 1], clamp);
        const x = 120 + (i % 7) * 140 + (Math.floor(i / 7) % 2) * 60;
        const y = 1160 + Math.floor(i / 7) * 150 + Math.sin(f * 0.08 + i) * 8;
        return k > 0 ? <g key={i} opacity={k}><Dolphin x={x} y={y} s={0.22 * k} t={f + i * 5} flip={i % 2 === 1} swim={1.4} /></g> : null;
      })}
    </svg>
    <BigNumber f={f} dur={dur} fps={fps} to={sc.counter?.to ?? 6327} label={sc.counter?.label ?? ''} top={720} plus={false} />
  </AbsoluteFill>
);

// 8. Outro: people in a boat watch a dolphin surface at sunset.
export const GOutro: React.FC<V> = ({f, sc}) => {
  const p = ((f % 90) / 90);
  const y = SURF + 60 - Math.sin(p * Math.PI) * 80;
  return (
    <AbsoluteFill>
      <River t={f} mood={sc.mood} sun={[700, 820]} boat />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Dolphin x={460 + p * 260} y={y} s={0.7} t={f} rot={-25 + p * 50} swim={1.5} />
        <rect y={SURF + 4} width={W} height={H - SURF} fill="#4f5e3a" opacity={0.55} />
      </svg>
    </AbsoluteFill>
  );
};

export const DOLPHIN_VISUALS: Record<string, React.FC<V>> = {
  g_hook: GHook, g_eye: GEye, g_murk: GMurk, g_echo: GEcho, g_breath: GBreath,
  g_name: GName, g_count: GCount, g_outro: GOutro,
};
