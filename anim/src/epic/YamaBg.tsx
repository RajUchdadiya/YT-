import React from 'react';
import {random} from 'remotion';

// Backdrops + effects for the "Swarg, Narak aur Yamlok" long video (2026-12-15). Original flat-vector art.
const W = 1920, HZ = 600, GROUND = 930, INK = '#1d0f07';
type G = [number, string][];
const lin = (id: string, stops: G, x2 = 0, y2 = 1) => (
  <linearGradient id={id} x1={0} y1={0} x2={x2} y2={y2}>{stops.map(([o, c], i) => <stop key={i} offset={o} stopColor={c} />)}</linearGradient>
);
const ridge = (seed: string, base: number, amp: number, n = 9) => {
  let d = `M-100,1080 L-100,${base}`;
  for (let i = 0; i <= n; i++) {
    const x = -100 + (i * 2120) / n;
    d += ` L${x - 2120 / n / 2},${base - amp * (0.4 + random(`${seed}a${i}`) * 0.9)} L${x},${base - amp * 0.2 * random(`${seed}b${i}`)}`;
  }
  return d + ' L2020,1080 Z';
};
const Stars: React.FC<{t: number; n?: number; seed?: string; maxY?: number}> = ({t, n = 90, seed = 'st', maxY = 560}) => (
  <g>{Array.from({length: n}).map((_, i) => (
    <circle key={i} cx={random(`${seed}x${i}`) * W} cy={random(`${seed}y${i}`) * maxY} r={0.8 + random(`${seed}r${i}`) * 2.2}
      fill="#fff" opacity={0.35 + 0.6 * Math.abs(Math.sin(t * (0.6 + random(`${seed}s${i}`)) + i))} />
  ))}</g>
);
export const Flame: React.FC<{x: number; y: number; s?: number; t: number; c?: string[]}> = ({x, y, s = 1, t, c = ['#ff6a1a', '#ffb347', '#fff1a0']}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cy={-30} rx={70} ry={60} fill={c[1]} opacity={0.16 + 0.05 * Math.sin(t * 7 + x)} />
    {c.map((col, i) => {
      const h = 90 - i * 24, w = 34 - i * 9, sw = Math.sin(t * 8 + i + x) * (6 - i);
      return <path key={i} d={`M${-w},0 Q${-w - 4},${-h * 0.5} ${sw},${-h} Q${w + 4},${-h * 0.5} ${w},0 Z`} fill={col} />;
    })}
  </g>
);

// Yamlok: crimson-violet sky, black peaks, the fortress of Yampuri with glowing windows and gate.
const SKY: Record<string, [string, string, string]> = {
  dusk: ['#12061a', '#3a0f2a', '#8a2a1e'], night: ['#06040e', '#1a0a26', '#4a1a2a'], storm: ['#0e0408', '#3a0a10', '#a8301a'], dawn: ['#2a1a4a', '#8a4a6a', '#f0a070'],
};
export const Yamlok: React.FC<{mood?: string; t: number; pan: number; id: string}> = ({mood, t, pan, id}) => {
  const [a, b, c] = SKY[mood || 'dusk'] || SKY.dusk;
  const glow = mood === 'dawn' ? '#ffd27a' : '#ff8a3a';
  return (
    <svg width={W} height={1080} style={{position: 'absolute'}}>
      <defs>{lin(`yl${id}`, [[0, a], [0.55, b], [1, c]])}{lin(`yg${id}`, [[0, '#1e1218'], [1, '#0a0608']])}</defs>
      <rect width={W} height={1080} fill={`url(#yl${id})`} />
      {mood !== 'dawn' && <Stars t={t} n={50} seed={`ys${id}`} maxY={380} />}
      <circle cx={1450 + pan * 0.1} cy={250} r={120} fill={mood === 'dawn' ? '#fff1c2' : '#c8482a'} opacity={mood === 'dawn' ? 0.9 : 0.55} />
      <circle cx={1450 + pan * 0.1} cy={250} r={220} fill={glow} opacity={0.12} />
      {mood === 'storm' && Math.sin(t * 2.7) > 0.9 && <path d="M500,0 L540,150 L505,160 L570,360" stroke="#ffd0c0" strokeWidth={6} fill="none" />}
      <g transform={`translate(${pan * 0.2} 0)`}><path d={ridge(`yr1${id}`, 520, 260)} fill="#1a0a18" opacity={0.95} /></g>
      {/* fortress of Yampuri */}
      <g transform={`translate(${pan * 0.4} 0)`}>
        <rect x={560} y={330} width={800} height={260} fill="#120810" />
        {[560, 760, 960, 1160, 1360].map((x, i) => (
          <g key={i}>
            <rect x={x - 40} y={250 - (i === 2 ? 90 : 0)} width={80} height={340 + (i === 2 ? 90 : 0)} fill="#160a14" />
            <path d={`M${x - 52},${250 - (i === 2 ? 90 : 0)} L${x},${170 - (i === 2 ? 110 : 0)} L${x + 52},${250 - (i === 2 ? 90 : 0)} Z`} fill="#1c0c18" />
            {[0, 1, 2].map(k => <rect key={k} x={x - 8} y={300 + k * 70 - (i === 2 ? 60 : 0)} width={16} height={26} rx={8} fill={glow} opacity={0.5 + 0.35 * Math.sin(t * 2 + i + k)} />)}
          </g>
        ))}
        {Array.from({length: 20}).map((_, i) => <rect key={i} x={570 + i * 40} y={316} width={22} height={18} fill="#120810" />)}
        <path d="M900,590 L900,470 Q960,410 1020,470 L1020,590 Z" fill={glow} opacity={0.75} />
        <ellipse cx={960} cy={520} rx={160} ry={120} fill={glow} opacity={0.15} />
      </g>
      <g transform={`translate(${pan * 0.6} 0)`}><path d={ridge(`yr2${id}`, 640, 90, 7)} fill="#140a12" /></g>
      <rect y={HZ + 40} width={W} height={1080 - HZ - 40} fill={`url(#yg${id})`} />
      <path d={`M840,1080 L940,${HZ + 40} L980,${HZ + 40} L1080,1080 Z`} fill={glow} opacity={0.12} />
      {Array.from({length: 8}).map((_, i) => {
        const x = 100 + i * 250 + random(`yb${i}`) * 80;
        return <path key={i} d={`M${x},${GROUND + 40} L${x + 20},${GROUND - 30 - random(`yh${i}`) * 40} L${x + 50},${GROUND + 40} Z`} fill="#0a0508" />;
      })}
    </svg>
  );
};

// Yamraj's court: dark hall, pillars with gold capitals, braziers, red carpet, violet aura behind the throne.
export const YamCourt: React.FC<{t: number; pan: number; id: string}> = ({t, pan, id}) => (
  <svg width={W} height={1080} style={{position: 'absolute'}}>
    <defs>{lin(`yc${id}`, [[0, '#0c0408'], [0.6, '#2a0a14'], [1, '#3a1018']])}{lin(`yf${id}`, [[0, '#2a1016'], [1, '#0e0608']])}
      <radialGradient id={`ya${id}`}><stop offset="0" stopColor="#9a5adf" stopOpacity={0.55} /><stop offset="1" stopColor="#9a5adf" stopOpacity={0} /></radialGradient></defs>
    <rect width={W} height={1080} fill={`url(#yc${id})`} />
    <g transform={`translate(${pan * 0.3} 0)`}>
      <path d="M660,700 L660,250 Q960,40 1260,250 L1260,700 Z" fill="#1a0810" stroke="#c9952f" strokeWidth={8} />
      <ellipse cx={960} cy={420} rx={420} ry={360} fill={`url(#ya${id})`} opacity={0.8 + 0.2 * Math.sin(t * 1.5)} />
      {[[960, 200]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r={46} fill="#c9952f" stroke={INK} strokeWidth={4} /><circle cx={x} cy={y} r={22} fill="#8e1e22" /></g>)}
    </g>
    <g transform={`translate(${pan * 0.5} 0)`}>
      {[120, 380, 1540, 1800].map((x, i) => (
        <g key={i}>
          <rect x={x - 50} y={80} width={100} height={720} fill="#2a0e16" stroke="#120408" strokeWidth={4} />
          <rect x={x - 36} y={80} width={14} height={720} fill="#3a1620" />
          <rect x={x - 66} y={60} width={132} height={44} rx={8} fill="#c9952f" stroke={INK} strokeWidth={4} />
          <rect x={x - 66} y={780} width={132} height={40} rx={8} fill="#a8761f" stroke={INK} strokeWidth={4} />
          <line x1={x} y1={104} x2={x} y2={220} stroke="#6a4a2a" strokeWidth={3} />
          <g transform={`translate(${x} ${240})`}>
            <path d="M-26,-14 L26,-14 L18,14 L-18,14 Z" fill="#c9952f" stroke={INK} strokeWidth={3} />
            <Flame x={0} y={-12} s={0.35} t={t + i} />
          </g>
        </g>
      ))}
    </g>
    <rect y={800} width={W} height={280} fill={`url(#yf${id})`} />
    {Array.from({length: 13}).map((_, i) => <line key={i} x1={960 + (i - 6) * 70} y1={800} x2={960 + (i - 6) * 330} y2={1080} stroke="#3a1820" strokeWidth={3} />)}
    {[840, 900, 980].map(y => <line key={y} x1={0} y1={y} x2={W} y2={y} stroke="#3a1820" strokeWidth={2} />)}
    <path d="M880,800 L1040,800 L1200,1080 L720,1080 Z" fill="#8e1e22" />
    <path d="M880,800 L1040,800 L1200,1080 L720,1080 Z" fill="none" stroke="#c9952f" strokeWidth={6} />
    {[260, 1660].map((x, i) => (
      <g key={x} transform={`translate(${x + pan * 0.6} 960)`}>
        <path d="M-70,0 L70,0 L44,-70 L-44,-70 Z" fill="#7a5a2a" stroke={INK} strokeWidth={4} />
        <rect x={-10} y={0} width={20} height={100} fill="#5a3a1a" />
        <Flame x={0} y={-66} s={1.1} t={t + i * 3} />
      </g>
    ))}
  </svg>
);

// Narak: a deep cavern, lava river glowing at the horizon, rock spires and smoke. No gore.
export const Narak: React.FC<{t: number; pan: number; id: string}> = ({t, pan, id}) => (
  <svg width={W} height={1080} style={{position: 'absolute'}}>
    <defs>{lin(`nk${id}`, [[0, '#080204'], [0.55, '#3a0a06'], [1, '#8a2a0a']])}{lin(`nl${id}`, [[0, '#ffcf5a'], [1, '#e8401a']])}</defs>
    <rect width={W} height={1080} fill={`url(#nk${id})`} />
    {Array.from({length: 6}).map((_, i) => {
      const x = ((random(`nsm${i}`) * 2400 + t * 20) % 2400) - 240;
      return <ellipse key={i} cx={x} cy={180 + i * 50} rx={320} ry={60} fill="#1a0806" opacity={0.5} />;
    })}
    <g transform={`translate(${pan * 0.2} 0)`}><path d={ridge(`nr1${id}`, 560, 300, 11)} fill="#1e0806" /></g>
    <rect y={HZ - 10} width={W} height={70} fill={`url(#nl${id})`} />
    {Array.from({length: 22}).map((_, i) => {
      const x = ((random(`nw${i}`) * 2300 + t * 60) % 2300) - 180, y = HZ + (i % 4) * 14;
      return <line key={i} x1={x} y1={y} x2={x + 90} y2={y} stroke="#fff1a0" strokeWidth={3} opacity={0.6} strokeLinecap="round" />;
    })}
    <rect y={HZ - 40} width={W} height={140} fill="#ff6a1a" opacity={0.12 + 0.04 * Math.sin(t * 3)} />
    <g transform={`translate(${pan * 0.5} 0)`}>
      {Array.from({length: 7}).map((_, i) => {
        const x = 80 + i * 300 + random(`nsp${i}`) * 60, h = 260 + random(`nsh${i}`) * 220;
        return <g key={i}><path d={`M${x - 70},${HZ + 70} L${x - 10},${HZ + 70 - h} L${x + 20},${HZ + 70 - h * 0.75} L${x + 70},${HZ + 70} Z`} fill="#160604" />
          <path d={`M${x + 20},${HZ + 70 - h * 0.75} L${x + 70},${HZ + 70} L${x + 40},${HZ + 70} Z`} fill="#ff6a1a" opacity={0.25} /></g>;
      })}
    </g>
    <rect y={HZ + 60} width={W} height={1080 - HZ - 60} fill="#1a0806" />
    <path d={ridge(`nr3${id}`, 760, 60, 8)} fill="#240a06" />
    {[220, 1700].map((x, i) => <Flame key={x} x={x + pan * 0.7} y={900} s={1.4} t={t + i * 2} />)}
  </svg>
);

// Cosmos: the soul's road of light through a starry void (mood "gold" = warm golden version).
export const Cosmos: React.FC<{mood?: string; t: number; pan: number; id: string}> = ({mood, t, pan, id}) => {
  const gold = mood === 'gold';
  return (
    <svg width={W} height={1080} style={{position: 'absolute'}}>
      <defs>
        {lin(`cs${id}`, gold ? [[0, '#1e1004'], [0.55, '#7a4a12'], [1, '#f0c060']] : [[0, '#03041a'], [0.55, '#151040'], [1, '#3a2a6a']])}
        {lin(`cp${id}`, [[0, gold ? '#fff6d0' : '#e8f0ff'], [1, gold ? '#ffd27a' : '#8aa8ff']])}
        <radialGradient id={`cn${id}`}><stop offset="0" stopColor={gold ? '#ffd27a' : '#9a5adf'} stopOpacity={0.5} /><stop offset="1" stopColor={gold ? '#ffd27a' : '#9a5adf'} stopOpacity={0} /></radialGradient>
        <radialGradient id={`cm${id}`}><stop offset="0" stopColor={gold ? '#fff1c0' : '#3ad0d0'} stopOpacity={0.35} /><stop offset="1" stopColor="#3ad0d0" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={1080} fill={`url(#cs${id})`} />
      <Stars t={t} n={gold ? 50 : 140} seed={`cs${id}`} maxY={1000} />
      <g transform={`translate(${pan * 0.15} 0)`}>
        <ellipse cx={500} cy={260} rx={520} ry={220} fill={`url(#cn${id})`} transform="rotate(-18 500 260)" />
        <ellipse cx={1450} cy={330} rx={460} ry={200} fill={`url(#cm${id})`} transform="rotate(14 1450 330)" />
      </g>
      <circle cx={960} cy={HZ} r={16} fill={gold ? '#fff6d0' : '#eaf2ff'} opacity={0.9} />
      <circle cx={960} cy={HZ} r={70 + 6 * Math.sin(t * 2)} fill={gold ? '#ffd27a' : '#9fb4ff'} opacity={0.14} />
      <path d={`M560,1080 L950,${HZ} L970,${HZ} L1360,1080 Z`} fill={`url(#cp${id})`} opacity={0.32} />
      <path d={`M760,1080 L955,${HZ} L965,${HZ} L1160,1080 Z`} fill={`url(#cp${id})`} opacity={0.35} />
      {Array.from({length: 10}).map((_, i) => {
        const k = ((t * 0.25 + i / 10) % 1), y = HZ + Math.pow(k, 2) * (1080 - HZ), hw = 10 + k * 400;
        return <line key={i} x1={960 - hw} y1={y} x2={960 + hw} y2={y} stroke="#fff" strokeWidth={1 + k * 3} opacity={0.18 * k} />;
      })}
      {Array.from({length: 8}).map((_, i) => {
        const x = ((random(`cc${i}`) * 2400 + t * (8 + i * 2)) % 2400) - 240 + pan * 0.6, y = 980 + (i % 3) * 40;
        return <ellipse key={i} cx={x} cy={y} rx={300} ry={50} fill={gold ? '#fff0d0' : '#c8d0ff'} opacity={0.14} />;
      })}
    </svg>
  );
};

// Effects for this video, called from Effects() in Backdrops.tsx.
export const yamaFx = (fx: string[], t: number, front: boolean, cast: any[]): React.ReactNode[] => {
  const out: React.ReactNode[] = [];
  const has = (k: string) => fx.includes(k);
  if (front) {
    if (has('mist')) for (let i = 0; i < 9; i++) {
      const x = ((random(`mi${i}`) * 2600 + t * (25 + i * 6)) % 2600) - 340, y = 860 + random(`miy${i}`) * 200;
      out.push(<ellipse key={`mi${i}`} cx={x} cy={y} rx={360} ry={70} fill="#c8b8e8" opacity={0.13} />);
    }
    if (has('call') && cast.length) {
      const c = cast[0], x = c.x * W + 90, y = GROUND - 440 * (c.s || 1);
      for (let i = 0; i < 3; i++) {
        const k = ((t * 0.6 + i / 3) % 1);
        out.push(<path key={`ca${i}`} d={`M${x + k * 520},${y - 90 - k * 60} Q${x + 60 + k * 560},${y} ${x + k * 520},${y + 90 + k * 60}`} stroke="#dff0ff" strokeWidth={6}
          fill="none" opacity={0.7 * (1 - k) * (k < 0.75 ? 1 : (1 - k) * 4)} strokeLinecap="round" />);
      }
    }
    if (has('diyas')) for (let i = 0; i < 11; i++) {
      const x = ((random(`dy${i}`) * 2200 + t * (14 + i % 3 * 6)) % 2200) - 140, y = HZ + 60 + (i % 4) * 26 + Math.sin(t * 2 + i) * 3;
      out.push(<g key={`dy${i}`} transform={`translate(${x} ${y}) scale(${0.6 + (i % 4) * 0.12})`}>
        <circle cy={-14} r={36} fill="#ffb347" opacity={0.25 + 0.08 * Math.sin(t * 6 + i)} />
        <path d="M-24,0 Q0,18 24,0 Z" fill="#c4622a" stroke={INK} strokeWidth={2} />
        <path d={`M-5,-1 Q-4,-20 ${1.5 * Math.sin(t * 9 + i)},-30 Q5,-20 5,-1 Z`} fill="#ffd54f" />
      </g>);
    }
    if (has('orbs')) {
      const c = cast[0] || {x: 0.5, s: 1}, cx = c.x * W, cy = GROUND - 260 * (c.s || 1);
      for (let i = 0; i < 7; i++) {
        const a = t * 0.6 + (i / 7) * Math.PI * 2, r = 230 + 40 * Math.sin(t + i);
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.55 - 40;
        out.push(<g key={`ob${i}`}><circle cx={x} cy={y} r={40} fill="#ffd27a" opacity={0.2} /><circle cx={x} cy={y} r={14 + 3 * Math.sin(t * 3 + i)} fill="#fff1b0" /></g>);
      }
    }
    if (has('notes')) for (let i = 0; i < 12; i++) {
      const k = ((t * 0.25 + random(`no${i}`)) % 1), x = 1450 + random(`nx${i}`) * 400 - k * 500 + Math.sin(t * 2 + i) * 30, y = 700 - k * 600;
      out.push(<g key={`no${i}`} transform={`translate(${x} ${y})`} opacity={Math.sin(Math.PI * k)}>
        <ellipse cx={0} cy={0} rx={13} ry={10} fill="#fff4c8" transform="rotate(-20)" /><rect x={10} y={-48} width={5} height={48} fill="#fff4c8" />
        {i % 2 ? <path d="M15,-48 Q34,-40 30,-22" stroke="#fff4c8" strokeWidth={5} fill="none" /> : null}
      </g>);
    }
  }
  return out;
};
