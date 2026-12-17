import React from 'react';
import {random} from 'remotion';
import {noise2D} from '@remotion/noise';
import {Yamlok, YamCourt, Narak, Cosmos, yamaFx} from './YamaBg';

// 1920x1080 painted backgrounds (layered, with parallax) and effects for the long 16:9 videos.
export const W = 1920, HZ = 600; // horizon line

type Sky = {top: string; mid: string; low: string; sun?: string; sunY?: number; sunX?: number; sunR?: number; moon?: boolean; hill: string; hill2: string; ground: string; ground2: string; stars?: boolean};
export const SKIES: Record<string, Sky> = {
  day: {top: '#4f86c6', mid: '#9cc3df', low: '#f6d59a', sun: '#fff4c4', sunX: 1500, sunY: 170, sunR: 70, hill: '#9a8a74', hill2: '#7a6a52', ground: '#b98d55', ground2: '#7a5a34'},
  dusk: {top: '#2b1a3d', mid: '#a4463a', low: '#ffb35a', sun: '#ffd27a', sunX: 1380, sunY: 470, sunR: 110, hill: '#5a2c2a', hill2: '#3e1f1c', ground: '#8a5a34', ground2: '#3e2614'},
  sunset: {top: '#261433', mid: '#c4462a', low: '#ffa040', sun: '#ffe08a', sunX: 960, sunY: 520, sunR: 190, hill: '#4a2020', hill2: '#2e1414', ground: '#6a3f22', ground2: '#2a180c'},
  night: {top: '#050818', mid: '#13204a', low: '#2a3f6e', sun: '#eef2ff', sunX: 1520, sunY: 180, sunR: 56, moon: true, hill: '#141c38', hill2: '#0c1228', ground: '#1e2238', ground2: '#0c0e1a', stars: true},
  dawn: {top: '#38508a', mid: '#e8a08a', low: '#ffe2a6', sun: '#fff1c2', sunX: 520, sunY: 520, sunR: 120, hill: '#8a6a7a', hill2: '#5e4658', ground: '#b48a62', ground2: '#6e4e36'},
  storm: {top: '#170f14', mid: '#4a1c16', low: '#b8481e', sun: '#ff9a4a', sunX: 760, sunY: 540, sunR: 90, hill: '#2e1512', hill2: '#1c0c0a', ground: '#4e3020', ground2: '#1e120a'},
};

const grad = (id: string, stops: [number, string][], vertical = true) => (
  <linearGradient id={id} x1="0" y1="0" x2={vertical ? 0 : 1} y2={vertical ? 1 : 0}>
    {stops.map(([o, c], i) => <stop key={i} offset={o} stopColor={c} />)}
  </linearGradient>
);

const hillPath = (seed: string, base: number, amp: number, n = 9) => {
  let d = `M-100,${base + 200} L-100,${base}`;
  for (let i = 0; i <= n; i++) {
    const x = -100 + (i * 2120) / n;
    const y = base - amp * (0.4 + 0.6 * random(`${seed}${i}`));
    d += ` Q${x - 1060 / n},${y - amp * 0.3} ${x},${y}`;
  }
  return d + ` L2020,${base + 200} Z`;
};

const SkyLayer: React.FC<{s: Sky; t: number; id: string}> = ({s, t, id}) => (
  <g>
    <defs>
      {grad(`sky${id}`, [[0, s.top], [0.55, s.mid], [1, s.low]])}
      <radialGradient id={`sg${id}`}><stop offset="0" stopColor={s.sun} stopOpacity={0.9} /><stop offset="0.3" stopColor={s.low} stopOpacity={0.4} /><stop offset="1" stopColor={s.low} stopOpacity={0} /></radialGradient>
    </defs>
    <rect width={W} height={HZ + 40} fill={`url(#sky${id})`} />
    {s.stars && Array.from({length: 90}).map((_, i) => (
      <circle key={i} cx={random(`sx${i}`) * W} cy={random(`sy${i}`) * 460} r={1 + random(`sr${i}`) * 1.8} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 1.5 + i))} />
    ))}
    {s.sun && <g>
      <circle cx={s.sunX} cy={s.sunY} r={(s.sunR || 80) * 4} fill={`url(#sg${id})`} />
      <circle cx={s.sunX} cy={s.sunY} r={s.sunR} fill={s.sun} opacity={0.95} />
      {s.moon && <circle cx={(s.sunX || 0) + 20} cy={(s.sunY || 0) - 10} r={(s.sunR || 50) * 0.85} fill={s.top} opacity={0.0} />}
    </g>}
    {/* drifting clouds */}
    {Array.from({length: 6}).map((_, i) => {
      const x = ((random(`cx${i}`) * 2400 + t * (8 + i * 3)) % 2400) - 240;
      const y = 80 + random(`cy${i}`) * 300;
      return <g key={i} opacity={s.stars ? 0.18 : 0.35} fill={s.stars ? '#8090c0' : '#fff6e8'}>
        <ellipse cx={x} cy={y} rx={160 + i * 14} ry={26} /><ellipse cx={x + 60} cy={y - 18} rx={90} ry={26} />
      </g>;
    })}
  </g>
);

// Rows of distant soldiers, spears and waving flags on the horizon.
export const ArmyRow: React.FC<{t: number; y: number; color: string; scale?: number; seed?: string; flagColors?: string[]}> = ({t, y, color, scale = 1, seed = 'a', flagColors = ['#c62828', '#f9a825', '#1565c0']}) => {
  const items: React.ReactNode[] = [];
  const n = Math.round(80 / scale);
  for (let i = 0; i < n; i++) {
    const x = -40 + i * (2000 / n) + random(`${seed}x${i}`) * 14;
    const h = (34 + random(`${seed}h${i}`) * 10) * scale;
    items.push(<g key={i}>
      <rect x={x - 5 * scale} y={y - h} width={10 * scale} height={h} rx={4 * scale} fill={color} />
      <circle cx={x} cy={y - h - 5 * scale} r={6 * scale} fill={color} />
      {i % 3 === 0 && <line x1={x + 6 * scale} y1={y - h * 0.4} x2={x + 6 * scale} y2={y - h * 2.1} stroke={color} strokeWidth={2.5 * scale} />}
    </g>);
    if (i % 9 === 4) {
      const fx = x + 8 * scale, fy = y - h * 2.6, w = Math.sin(t * 4 + i) * 6 * scale;
      items.push(<g key={`f${i}`}>
        <line x1={fx} y1={y - h} x2={fx} y2={fy - 4} stroke={color} strokeWidth={3 * scale} />
        <path d={`M${fx},${fy} q${20 * scale},${w} ${40 * scale},0 l0,${22 * scale} q${-20 * scale},${w} ${-40 * scale},0 Z`} fill={flagColors[i % flagColors.length]} opacity={0.9} />
      </g>);
    }
    if (i % 23 === 11) { // war elephant
      items.push(<g key={`e${i}`} transform={`translate(${x} ${y}) scale(${scale})`} fill={color}>
        <ellipse cx={0} cy={-40} rx={46} ry={30} /><rect x={-36} y={-24} width={14} height={24} /><rect x={20} y={-24} width={14} height={24} />
        <path d="M40,-52 Q66,-40 58,0 L50,0 Q54,-30 34,-40 Z" /><rect x={-20} y={-90} width={40} height={24} rx={4} />
      </g>);
    }
  }
  return <g>{items}</g>;
};

const Ground: React.FC<{s: Sky; id: string; t: number; arrows?: boolean}> = ({s, id, t, arrows = true}) => (
  <g>
    <defs>{grad(`gr${id}`, [[0, s.ground], [1, s.ground2]])}</defs>
    <rect y={HZ} width={W} height={1080 - HZ} fill={`url(#gr${id})`} />
    {Array.from({length: 40}).map((_, i) => {
      const y = HZ + 20 + Math.pow(random(`gy${i}`), 1.6) * 460;
      const x = random(`gx${i}`) * W, w = 30 + (y - HZ) * 0.3;
      return <ellipse key={i} cx={x} cy={y} rx={w} ry={2 + (y - HZ) * 0.012} fill={s.ground2} opacity={0.35} />;
    })}
    {arrows && Array.from({length: 14}).map((_, i) => {
      const y = HZ + 120 + random(`ay${i}`) * 340, x = random(`ax${i}`) * W, k = 0.5 + (y - HZ) / 500;
      return <g key={`a${i}`} transform={`translate(${x} ${y}) rotate(${-30 + random(`ar${i}`) * 60}) scale(${k})`} opacity={0.7}>
        <line x1={0} y1={0} x2={0} y2={-46} stroke="#3a2614" strokeWidth={3} /><path d="M-5,-46 L0,-56 L5,-46 Z" fill="#f0e0c0" />
      </g>;
    })}
  </g>
);

const Trees: React.FC<{y: number; color: string; n: number; seed: string; h: number; t: number}> = ({y, color, n, seed, h, t}) => (
  <g fill={color}>
    {Array.from({length: n}).map((_, i) => {
      const x = -60 + i * (2040 / n) + random(`${seed}${i}`) * 60, hh = h * (0.7 + 0.5 * random(`${seed}h${i}`));
      const sw = Math.sin(t * 0.8 + i) * 4;
      return <g key={i}>
        <rect x={x - 9} y={y - hh} width={18} height={hh} />
        <ellipse cx={x + sw} cy={y - hh} rx={hh * 0.38} ry={hh * 0.3} />
        <ellipse cx={x - hh * 0.2 + sw} cy={y - hh * 0.8} rx={hh * 0.28} ry={hh * 0.22} />
        <ellipse cx={x + hh * 0.22 + sw} cy={y - hh * 0.85} rx={hh * 0.26} ry={hh * 0.2} />
      </g>;
    })}
  </g>
);

export const Backdrop: React.FC<{bg: string; mood?: string; t: number; pan: number; army?: boolean; id: string}> = ({bg, mood, t, pan, army, id}) => {
  const s = SKIES[mood || (bg === 'camp' ? 'night' : bg === 'kailash' ? 'night' : 'dusk')] || SKIES.dusk;
  const far = `translate(${pan * 0.25} 0)`, mid = `translate(${pan * 0.5} 0)`;
  if (bg === 'yamlok') return <Yamlok mood={mood} t={t} pan={pan} id={id} />;
  if (bg === 'yamcourt') return <YamCourt t={t} pan={pan} id={id} />;
  if (bg === 'narak') return <Narak t={t} pan={pan} id={id} />;
  if (bg === 'cosmos') return <Cosmos mood={mood} t={t} pan={pan} id={id} />;
  if (bg === 'palace') return <Palace t={t} pan={pan} />;
  if (bg === 'heaven') return <Heaven t={t} pan={pan} id={id} storm={mood === 'storm'} />;
  if (bg === 'city' || bg === 'kashi' || bg === 'shmashan' || bg === 'garden') return <Town bg={bg} s={s} t={t} pan={pan} id={id} />;
  return (
    <svg width={W} height={1080} style={{position: 'absolute'}}>
      <SkyLayer s={bg === 'kailash' ? {...SKIES.night, mid: '#24407a', low: '#7aa2d4', sunX: 1600, sunY: 140} : s} t={t} id={id} />
      <g transform={far}>
        {bg === 'kailash' ? (
          <g>
            <path d="M560,620 L900,150 L1000,230 L1080,130 L1460,620 Z" fill="#c8d8ee" />
            <path d="M900,150 L960,260 L1000,230 L1080,130 L1110,250 L1180,300 L1040,320 L960,300 L880,280 Z" fill="#ffffff" />
            <path d="M560,620 L900,150 L880,620 Z" fill="#8aa2c8" opacity={0.6} />
            <path d={hillPath('k', 640, 140)} fill="#3a4c74" />
          </g>
        ) : <path d={hillPath(`h${bg}`, HZ + 10, 110)} fill={s.hill} />}
      </g>
      <g transform={mid}>
        {bg !== 'kailash' && <path d={hillPath(`m${bg}`, HZ + 30, 60, 6)} fill={s.hill2} />}
        {(bg === 'forest' || bg === 'ashram') && <Trees y={HZ + 60} color={s.hill2} n={14} seed="tf" h={300} t={t} />}
        {army && <ArmyRow t={t} y={HZ + 32} color={s.hill2} scale={0.8} />}
        {army && <ArmyRow t={t} y={HZ + 60} color={darkMix(s.hill2)} scale={1.1} seed="b" />}
      </g>
      {bg === 'river' ? (
        <g>
          <Ground s={s} id={id} t={t} arrows={false} />
          <rect y={HZ + 30} width={W} height={150} fill={s.mid} opacity={0.75} />
          {Array.from({length: 26}).map((_, i) => {
            const y = HZ + 44 + (i % 6) * 22, x = ((random(`w${i}`) * 2200 + t * 40) % 2200) - 140;
            return <line key={i} x1={x} y1={y} x2={x + 80 + (i % 3) * 30} y2={y} stroke={s.low} strokeWidth={3} opacity={0.6} strokeLinecap="round" />;
          })}
        </g>
      ) : bg === 'kailash' ? (
        <g><rect y={HZ + 30} width={W} height={500} fill="#2c3550" /><path d={hillPath('kr', 760, 60, 5)} fill="#3d4868" /></g>
      ) : <Ground s={s} id={id} t={t} arrows={bg === 'field'} />}
      {bg === 'camp' && <Camp t={t} />}
      {bg === 'ashram' && <Hut />}
      {bg === 'forest' && <g transform={`translate(${pan * 0.9} 0)`} fill="#0c0805">
        {/* framing trees at the edges only */}
        <rect x={40} y={0} width={46} height={1080} /><ellipse cx={60} cy={40} rx={260} ry={150} /><ellipse cx={-40} cy={170} rx={180} ry={110} />
        <rect x={1830} y={0} width={46} height={1080} /><ellipse cx={1860} cy={30} rx={260} ry={150} /><ellipse cx={1960} cy={180} rx={180} ry={110} />
      </g>}
    </svg>
  );
};
const darkMix = (c: string) => c;

// ---------- Raja Harishchandra (2026-12-15): Ayodhya, Kashi ghats, the cremation ghat, a garden ----------
const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
};
const Shikhara: React.FC<{x: number; y: number; h: number; c: string; flag?: string; t: number}> = ({x, y, h, c, flag, t}) => (
  <g>
    <path d={`M${x - h * 0.32},${y} L${x - h * 0.26},${y - h * 0.55} Q${x - h * 0.16},${y - h * 0.92} ${x},${y - h} Q${x + h * 0.16},${y - h * 0.92} ${x + h * 0.26},${y - h * 0.55} L${x + h * 0.32},${y} Z`} fill={c} />
    {[0.25, 0.45, 0.65].map(k => <line key={k} x1={x - h * 0.28 * (1 - k * 0.5)} y1={y - h * k} x2={x + h * 0.28 * (1 - k * 0.5)} y2={y - h * k} stroke="#000" strokeOpacity={0.18} strokeWidth={4} />)}
    <circle cx={x} cy={y - h - 8} r={h * 0.05} fill="#e0a030" />
    <line x1={x} y1={y - h - 10} x2={x} y2={y - h - 70} stroke="#2a1a0a" strokeWidth={3} />
    {flag && <path d={`M${x},${y - h - 70} q30,${6 + 4 * Math.sin(t * 4 + x)} 52,14 q-22,6 -52,16 Z`} fill={flag} />}
  </g>
);
export const Pyre: React.FC<{x: number; y: number; s?: number; t: number; lit?: boolean}> = ({x, y, s = 1, t, lit = true}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {lit && <ellipse cx={0} cy={-80} rx={240} ry={170} fill="#ff7a2a" opacity={0.16 + 0.05 * Math.sin(t * 6 + x)} />}
    {[0, 1, 2, 3].map(i => <rect key={i} x={-130 + (i % 2) * 14} y={-22 - i * 20} width={260} height={20} rx={8} fill={i % 2 ? '#5a3418' : '#6e4220'} stroke="#1a0c04" strokeWidth={3} />)}
    {lit && <g transform="translate(0 -96)"><Fire x={-50} y={0} s={0.75} t={t + x} /><Fire x={40} y={6} s={0.9} t={t + x + 1} /></g>}
    {lit && Array.from({length: 4}).map((_, i) => {
      const k = ((t * 0.25 + i / 4) % 1);
      return <circle key={i} cx={Math.sin(t + i) * 30 + k * 60} cy={-200 - k * 420} r={40 + k * 90} fill="#6a6470" opacity={0.22 * (1 - k)} />;
    })}
  </g>
);
const Flower: React.FC<{x: number; y: number; c: string; r?: number}> = ({x, y, c, r = 12}) => (
  <g>{[0, 72, 144, 216, 288].map(a => <circle key={a} cx={x + Math.cos(a * Math.PI / 180) * r * 0.9} cy={y + Math.sin(a * Math.PI / 180) * r * 0.9} r={r * 0.7} fill={c} />)}<circle cx={x} cy={y} r={r * 0.45} fill="#ffe082" /></g>
);
const Town: React.FC<{bg: string; s: Sky; t: number; pan: number; id: string}> = ({bg, s, t, pan, id}) => {
  const far = `translate(${pan * 0.25} 0)`, mid = `translate(${pan * 0.5} 0)`, near = `translate(${pan * 0.8} 0)`;
  const night = !!s.stars;
  const bld = shade(s.hill2, night ? 0.9 : 0.75), bld2 = shade(s.hill, 0.85);
  return (
    <svg width={W} height={1080} style={{position: 'absolute'}}>
      <SkyLayer s={s} t={t} id={id} />
      <g transform={far}><path d={hillPath(`h${bg}`, HZ + 10, 80)} fill={s.hill} opacity={0.8} /></g>
      {bg === 'city' && <g transform={mid}>
        {/* Ayodhya: palace domes, towers and flags behind the city wall */}
        {[[300, 260], [620, 330], [960, 420], [1300, 330], [1620, 260]].map(([x, h], i) => <g key={i}>
          <rect x={x - h * 0.28} y={HZ + 40 - h * 0.6} width={h * 0.56} height={h * 0.6} fill={bld2} />
          <path d={`M${x - h * 0.3},${HZ + 40 - h * 0.6} Q${x},${HZ + 40 - h * 1.15} ${x + h * 0.3},${HZ + 40 - h * 0.6} Z`} fill={i === 2 ? '#d9a441' : bld2} />
          <line x1={x} y1={HZ + 40 - h * 1.05} x2={x} y2={HZ + 40 - h * 1.25} stroke="#2a1a0a" strokeWidth={3} />
          <path d={`M${x},${HZ + 40 - h * 1.25} q34,${6 + 4 * Math.sin(t * 4 + i)} 56,14 q-22,6 -56,16 Z`} fill="#e8742a" />
          {[0.3, 0.6].map(k => <rect key={k} x={x - 14} y={HZ + 40 - h * k - 30} width={28} height={40} rx={14} fill={night ? '#ffcf6a' : '#3a2010'} opacity={0.8} />)}
        </g>)}
        <rect x={-100} y={HZ + 20} width={2120} height={70} fill={bld} />
        {Array.from({length: 40}).map((_, i) => <rect key={i} x={-100 + i * 54} y={HZ + 4} width={30} height={20} fill={bld} />)}
      </g>}
      {(bg === 'kashi' || bg === 'shmashan') && <g transform={mid}>
        {/* far bank / ghat temples */}
        {bg === 'kashi' ? <g>
          {Array.from({length: 9}).map((_, i) => {
            const x = 80 + i * 230, h = 170 + random(`kt${i}`) * 170;
            return <g key={i}>
              <rect x={x - 90} y={HZ + 60 - h * 0.55} width={180} height={h * 0.55 + 20} fill={i % 2 ? bld : bld2} />
              {Array.from({length: 3}).map((_, j) => <rect key={j} x={x - 70 + j * 50} y={HZ + 60 - h * 0.45} width={26} height={36} rx={13} fill={night ? '#ffcf6a' : '#2a160a'} opacity={0.7} />)}
              {i % 2 === 0 && <Shikhara x={x} y={HZ + 60 - h * 0.55} h={h * 0.7} c={i % 4 ? '#c9952f' : bld2} flag="#e8742a" t={t} />}
            </g>;
          })}
        </g> : <g>
          <path d={hillPath('sb', HZ + 20, 40, 7)} fill={shade(s.hill2, 0.8)} />
          {[260, 1480].map((x, i) => <Shikhara key={i} x={x} y={HZ + 30} h={170 + i * 40} c={shade(s.hill2, 0.7)} t={t} />)}
        </g>}
      </g>}
      {bg === 'garden' && <g transform={mid}>
        <path d={hillPath('gh', HZ + 40, 50, 6)} fill={s.hill2} />
        <Trees y={HZ + 70} color={shade(s.hill2, 0.8)} n={12} seed="gt" h={280} t={t} />
        <g transform="translate(1420 0)"><path d="M-160,760 L-160,620 L160,620 L160,760 Z" fill="#9a7444" stroke="#2a1a0c" strokeWidth={4} />
          <path d="M-200,630 Q0,480 200,630 Z" fill="#c4a060" stroke="#2a1a0c" strokeWidth={4} /><rect x={-36} y={660} width={72} height={100} fill="#2a1a0c" /></g>
      </g>}
      {/* ground */}
      {bg === 'shmashan' || bg === 'kashi' ? <g>
        <rect y={HZ + 60} width={W} height={150} fill={s.mid} opacity={0.85} />
        {Array.from({length: 26}).map((_, i) => {
          const y = HZ + 70 + (i % 6) * 22, x = ((random(`sw${i}`) * 2200 + t * 30) % 2200) - 140;
          return <line key={i} x1={x} y1={y} x2={x + 70 + (i % 3) * 30} y2={y} stroke={s.sun || s.low} strokeWidth={3} opacity={0.45} strokeLinecap="round" />;
        })}
        {night && s.sun && <ellipse cx={(s.sunX || 1500) + pan * 0.25} cy={HZ + 130} rx={60} ry={70} fill={s.sun} opacity={0.18} />}
        <g transform={near}>
          {/* ghat steps */}
          {Array.from({length: 7}).map((_, i) => <rect key={i} x={-200} y={HZ + 190 + i * 44} width={2320} height={46} fill={shade(s.ground, 1 - i * 0.07)} stroke={shade(s.ground2, 0.8)} strokeWidth={2} />)}
          <rect x={-200} y={HZ + 190 + 7 * 44} width={2320} height={300} fill={shade(s.ground2, 1)} />
        </g>
      </g> : <g transform={near}>
        <rect y={HZ + 60} width={W} height={500} fill={s.ground} />
        <path d={hillPath(`g${bg}`, 820, 30, 8)} fill={s.ground2} opacity={0.5} />
        {bg === 'city' && <path d={`M700,1080 L920,${HZ + 60} L1000,${HZ + 60} L1220,1080 Z`} fill={shade(s.ground, 1.12)} />}
        {bg === 'garden' && Array.from({length: 16}).map((_, i) => {
          const x = 40 + i * 125 + random(`gb${i}`) * 40, y = 760 + (i % 3) * 30;
          if (x > 700 && x < 1200 && y > 780) return null;
          return <g key={i}><ellipse cx={x} cy={y} rx={90} ry={50} fill={shade(s.hill2, 1.25)} />
            {[0, 1, 2, 3, 4].map(j => <Flower key={j} x={x - 60 + j * 30} y={y - 20 + (j % 2) * 20} c={['#ff8a2a', '#ffc107', '#e91e63', '#ffffff', '#ff5252'][(i + j) % 5]} r={11} />)}</g>;
        })}
      </g>}
      {bg === 'shmashan' && <g transform={near}>
        <Pyre x={160} y={HZ + 240} s={0.55} t={t} />
        <Pyre x={1760} y={HZ + 300} s={0.8} t={t} />
      </g>}
    </svg>
  );
};

const Camp: React.FC<{t: number}> = ({t}) => (
  <g>
    {Array.from({length: 7}).map((_, i) => {
      const x = 80 + i * 290, y = 700 + (i % 2) * 40, w = 170, h = 150;
      return <g key={i}>
        <path d={`M${x - w / 2},${y} L${x},${y - h} L${x + w / 2},${y} Z`} fill={i % 2 ? '#4a3a5a' : '#5a3a2a'} stroke="#140c08" strokeWidth={3} />
        <path d={`M${x - 20},${y} L${x},${y - 70} L${x + 20},${y} Z`} fill="#ffb347" opacity={0.6 + 0.3 * Math.sin(t * 9 + i)} />
        <line x1={x} y1={y - h} x2={x} y2={y - h - 40} stroke="#140c08" strokeWidth={3} />
        <path d={`M${x},${y - h - 40} l26,8 l-26,8 Z`} fill="#c62828" />
      </g>;
    })}
    {[400, 1180, 1650].map((x, i) => <Fire key={i} x={x} y={900} s={0.8} t={t + i} />)}
  </g>
);
const Hut = () => (
  <g>
    <path d="M1380,760 L1380,640 L1640,640 L1640,760 Z" fill="#7a5a34" stroke="#2a1a0c" strokeWidth={4} />
    <path d="M1340,650 Q1510,520 1680,650 Z" fill="#c4a060" stroke="#2a1a0c" strokeWidth={4} />
    <rect x={1480} y={680} width={60} height={80} fill="#2a1a0c" />
  </g>
);

export const Fire: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={-40} rx={140} ry={100} fill="#ff8a2a" opacity={0.18 + 0.06 * Math.sin(t * 7)} />
    {[0, 1, 2, 3].map(i => {
      const h = 90 + 30 * Math.sin(t * 8 + i * 1.7), w = 40 - i * 7;
      return <path key={i} d={`M${-w},0 Q${-w * 0.6},${-h * 0.6} ${Math.sin(t * 6 + i) * 10},${-h} Q${w * 0.6},${-h * 0.6} ${w},0 Z`} fill={['#c62828', '#ef6c00', '#ffa726', '#ffe082'][i]} />;
    })}
  </g>
);

const Palace: React.FC<{t: number; pan: number}> = ({t, pan}) => (
  <svg width={W} height={1080} style={{position: 'absolute'}}>
    <defs>
      {grad('pw', [[0, '#3a1a10'], [1, '#7a3a1a']])}
      {grad('pf', [[0, '#8a5a2a'], [1, '#3a200e']])}
      <radialGradient id="pl"><stop offset="0" stopColor="#ffd27a" stopOpacity={0.6} /><stop offset="1" stopColor="#ffd27a" stopOpacity={0} /></radialGradient>
    </defs>
    <rect width={W} height={1080} fill="url(#pw)" />
    <g transform={`translate(${pan * 0.3} 0)`}>
      {Array.from({length: 7}).map((_, i) => {
        const x = -80 + i * 320;
        return <g key={i}>
          <path d={`M${x + 40},700 L${x + 40},300 Q${x + 160},150 ${x + 280},300 L${x + 280},700 Z`} fill="#24100a" />
          <path d={`M${x + 70},700 L${x + 70},320 Q${x + 160},200 ${x + 250},320 L${x + 250},700 Z`} fill="#e08a3a" opacity={0.25} />
        </g>;
      })}
    </g>
    <rect y={700} width={W} height={380} fill="url(#pf)" />
    {Array.from({length: 12}).map((_, i) => <line key={i} x1={960 + (i - 6) * 60} y1={700} x2={960 + (i - 6) * 360} y2={1080} stroke="#2a160a" strokeWidth={2} opacity={0.5} />)}
    {[760, 820, 900, 1000].map((y, i) => <line key={`h${i}`} x1={0} y1={y} x2={W} y2={y} stroke="#2a160a" strokeWidth={2} opacity={0.4} />)}
    <g transform={`translate(${pan * 0.7} 0)`}>
      {[120, 560, 1360, 1800].map((x, i) => <g key={i}>
        <rect x={x - 46} y={0} width={92} height={1000} fill="#5a2a14" stroke="#1a0a04" strokeWidth={4} />
        <rect x={x - 60} y={960} width={120} height={50} fill="#c9952f" />
        <rect x={x - 60} y={120} width={120} height={30} fill="#c9952f" />
        <line x1={x - 20} y1={150} x2={x - 20} y2={960} stroke="#7a3a1a" strokeWidth={8} />
      </g>)}
      {[340, 960, 1580].map((x, i) => <g key={`l${i}`}>
        <line x1={x} y1={0} x2={x} y2={210} stroke="#c9952f" strokeWidth={3} />
        <circle cx={x} cy={240} r={170} fill="url(#pl)" opacity={0.8 + 0.2 * Math.sin(t * 5 + i)} />
        <path d={`M${x - 26},210 L${x + 26},210 L${x + 14},250 L${x - 14},250 Z`} fill="#f2b636" />
        <ellipse cx={x} cy={204 - 6 * Math.abs(Math.sin(t * 7 + i))} rx={7} ry={14} fill="#ffe08a" />
      </g>)}
    </g>
  </svg>
);

const Heaven: React.FC<{t: number; pan: number; id: string; storm?: boolean}> = ({t, pan, id, storm}) => (
  <svg width={W} height={1080} style={{position: 'absolute'}}>
    <defs>{grad(`hv${id}`, storm ? [[0, '#120a24'], [0.6, '#3a1a4a'], [1, '#8a3a5a']] : [[0, '#f6c66a'], [0.5, '#ffdca0'], [1, '#fff3da']])}</defs>
    <rect width={W} height={1080} fill={`url(#hv${id})`} />
    <g transform={`translate(${pan * 0.25} 0)`} fill={storm ? '#1a0e24' : '#e9b860'} opacity={storm ? 0.9 : 0.55}>
      <rect x={760} y={260} width={400} height={300} /><path d="M740,260 Q960,60 1180,260 Z" />
      <rect x={560} y={360} width={160} height={200} /><path d="M550,360 Q640,250 730,360 Z" />
      <rect x={1200} y={360} width={160} height={200} /><path d="M1190,360 Q1280,250 1370,360 Z" />
      <rect x={950} y={20} width={20} height={70} />
    </g>
    {storm && [0, 1].map(i => {
      const on = Math.sin(t * 3.1 + i * 2) > 0.93;
      return on ? <path key={i} d={`M${600 + i * 700},0 L${640 + i * 700},160 L${610 + i * 700},170 L${670 + i * 700},360`} stroke="#e8e0ff" strokeWidth={6} fill="none" /> : null;
    })}
    {Array.from({length: 14}).map((_, i) => {
      const x = ((random(`hc${i}`) * 2400 + t * (10 + i)) % 2400) - 240 + pan * 0.6, y = 600 + (i % 4) * 110;
      return <g key={i} fill={storm ? '#2a1a3a' : '#fffaf0'} opacity={0.95}>
        <ellipse cx={x} cy={y} rx={260} ry={60} /><ellipse cx={x + 120} cy={y - 40} rx={150} ry={60} /><ellipse cx={x - 110} cy={y - 26} rx={120} ry={46} />
      </g>;
    })}
  </svg>
);

// ---------- effects ----------
const Arrow: React.FC<{x: number; y: number; a: number; s?: number; c?: string}> = ({x, y, a, s = 1, c = '#3a2614'}) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <line x1={-60} y1={0} x2={40} y2={0} stroke={c} strokeWidth={4} />
    <path d="M40,-7 L62,0 L40,7 Z" fill="#e8e0d0" stroke="#1d0f07" strokeWidth={1.5} />
    <path d="M-60,0 L-74,-9 L-52,0 L-74,9 Z" fill="#c62828" />
    <line x1={-200} y1={0} x2={-70} y2={0} stroke="#fff4d0" strokeWidth={2} opacity={0.35} />
  </g>
);

export const Effects: React.FC<{fx: string[]; t: number; dur: number; cast?: any[]; front: boolean}> = ({fx, t, dur, cast = [], front}) => {
  const out: React.ReactNode[] = [];
  const has = (k: string) => fx.includes(k);
  if (!front) {
    if (has('arrows') || has('arrows_both')) {
      for (let i = 0; i < 26; i++) {
        const sp = 0.9 + random(`as${i}`) * 0.6, off = random(`ao${i}`) * 3;
        const k = ((t * sp + off) % 2.4) / 2.4;
        const dir = has('arrows_both') && i % 2 ? -1 : 1;
        const x = dir > 0 ? -200 + k * 2300 : 2100 - k * 2300;
        const y = 120 + random(`ay${i}`) * 340 + Math.sin(k * Math.PI) * -60 + k * 120;
        out.push(<Arrow key={`a${i}`} x={x} y={y} a={dir > 0 ? 8 + k * 20 : 172 - k * 20} s={0.6 + random(`az${i}`) * 0.5} />);
      }
    }
    if (has('divine')) {
      out.push(<g key="div" opacity={0.55}>
        {Array.from({length: 12}).map((_, i) => (
          <path key={i} d="M960,-100 L900,1200 L1020,1200 Z" fill="#fff1c0" opacity={0.18} transform={`rotate(${-50 + i * 9 + Math.sin(t * 0.5 + i) * 2} 960 -100)`} />
        ))}
      </g>);
    }
    if (has('target')) {
      out.push(<g key="tg" transform="translate(1560 600)">
        <rect x={-6} y={0} width={12} height={330} fill="#5a3a1e" />
        {[90, 70, 50, 30, 12].map((r, i) => <circle key={r} cx={0} cy={0} r={r} fill={i % 2 ? '#fff4dc' : '#c62828'} stroke="#1d0f07" strokeWidth={3} />)}
        {[0, 1, 2].map(i => ((t + i * 0.6) % 1.8) > 1.15 ? <Arrow key={i} x={-50 + i * 6} y={-8 + i * 10} a={0} s={0.8} /> : null)}
      </g>);
    }
    if (has('magic')) {
      out.push(<defs key="mgd">{['#b061e0', '#4fd06a'].map((c, i) => <radialGradient key={i} id={`mg${i}`}><stop offset="0" stopColor={c} stopOpacity={0.45} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient>)}</defs>);
      for (let i = 0; i < 10; i++) {
        const x = 960 + noise2D(`mx${i}`, t * 0.15, 0) * 900, y = 500 + noise2D(`my${i}`, 0, t * 0.15) * 380;
        out.push(<circle key={`m${i}`} cx={x} cy={y} r={170 + 50 * Math.sin(t + i)} fill={`url(#mg${i % 2})`} />);
      }
    }
    if (has('rocks')) {
      for (let i = 0; i < 9; i++) {
        const k = ((t * 0.5 + random(`ro${i}`) * 2) % 1.4) / 1.4;
        const x = 200 + random(`rx${i}`) * 1600 - k * 200, y = -100 + k * 1000;
        out.push(<g key={`r${i}`}>
          <line x1={x + 60} y1={y - 140} x2={x} y2={y} stroke="#ff8a2a" strokeWidth={14} opacity={0.35} strokeLinecap="round" />
          <circle cx={x} cy={y} r={16 + random(`rr${i}`) * 14} fill="#4a2a1a" stroke="#ff9a3a" strokeWidth={4} />
        </g>);
      }
    }
    if (has('glory')) {
      out.push(<g key="gl">
        <defs><radialGradient id="glg" cx="0.5" cy="0"><stop offset="0" stopColor="#fff6d0" stopOpacity={0.95} /><stop offset="0.5" stopColor="#ffd27a" stopOpacity={0.35} /><stop offset="1" stopColor="#ffb347" stopOpacity={0} /></radialGradient></defs>
        <rect width={W} height={1080} fill="url(#glg)" opacity={Math.min(1, t / 0.8)} />
        {Array.from({length: 14}).map((_, i) => (
          <path key={i} d="M960,-120 L910,1200 L1010,1200 Z" fill="#fff4c8" opacity={0.2 * Math.min(1, t / 0.8)} transform={`rotate(${-60 + i * 9.2 + Math.sin(t * 0.6 + i) * 2} 960 -120)`} />
        ))}
      </g>);
    }
    if (has('fire')) {
      [180, 720, 1300, 1780].forEach((x, i) => out.push(<Fire key={`f${i}`} x={x} y={760 + (i % 2) * 30} s={0.7} t={t + i} />));
    }
  } else {
    if (has('arrows_r')) {
      for (let i = 0; i < 8; i++) {
        const k = ((t * 1.1 + random(`ar${i}`) * 2) % 1.2) / 1.2;
        out.push(<Arrow key={`ar${i}`} x={-200 + k * 2300} y={380 + random(`ary${i}`) * 300} a={2} s={0.9} />);
      }
    }
    if (has('clash') && cast.length >= 2) {
      const x = ((cast[0].x + cast[1].x) / 2) * W, k = (t % 1.6) / 1.6;
      const on = k > 0.3 && k < 0.5, p = (k - 0.3) / 0.2;
      if (on) out.push(<g key="cl" transform={`translate(${x} 560)`}>
        <circle r={40 + 120 * p} fill="#fff2b0" opacity={0.6 * (1 - p)} />
        {Array.from({length: 12}).map((_, i) => <line key={i} x1={0} y1={0} x2={0} y2={-30 - 110 * p} stroke="#ffd54f" strokeWidth={5} transform={`rotate(${i * 30})`} opacity={1 - p} />)}
      </g>);
    }
    if (has('dust')) {
      for (let i = 0; i < 7; i++) {
        const x = ((random(`dx${i}`) * 2400 + t * (30 + i * 8)) % 2400) - 240, y = 900 + random(`dy${i}`) * 140;
        out.push(<ellipse key={`d${i}`} cx={x} cy={y} rx={260} ry={70} fill="#d8b48a" opacity={0.16} />);
      }
    }
    if (has('embers') || has('fire')) {
      for (let i = 0; i < 40; i++) {
        const sp = 40 + random(`es${i}`) * 80, k = (t * sp + random(`eo${i}`) * 1100) % 1100;
        out.push(<circle key={`e${i}`} cx={random(`ex${i}`) * W + Math.sin(t + i) * 30} cy={1080 - k} r={2 + random(`er${i}`) * 3} fill="#ffb347" opacity={0.8 * (1 - k / 1100)} />);
      }
    }
    if (has('petals') || has('glory')) {
      const gold = has('glory');
      for (let i = 0; i < (gold ? 34 : 26); i++) {
        const k = (t * (60 + random(`pp${i}`) * 50) + random(`po${i}`) * 1200) % 1200;
        const x = random(`px${i}`) * W + Math.sin(t * 1.3 + i) * 50;
        out.push(gold ? <circle key={`pt${i}`} cx={x} cy={k - 60} r={2 + random(`pr${i}`) * 4} fill="#fff1b0" opacity={0.85 * Math.sin(Math.PI * k / 1200)} />
          : <ellipse key={`pt${i}`} cx={x} cy={k - 60} rx={9} ry={5} fill={['#ff8a2a', '#ffc107', '#e91e63'][i % 3]} transform={`rotate(${t * 90 + i * 40} ${x} ${k - 60})`} opacity={0.9} />);
      }
    }
    if (has('flash')) {
      const o = Math.max(0, 1 - t / 0.5);
      if (o > 0) out.push(<rect key="fl" width={W} height={1080} fill="#fff4d6" opacity={0.75 * o} />);
    }
    if (has('fadeout')) {
      const o = Math.max(0, Math.min(1, (t - (dur - 1.6)) / 1.2));
      if (o > 0) out.push(<rect key="fo" width={W} height={1080} fill="#000" opacity={0.85 * o} />);
    }
  }
  out.push(...yamaFx(fx, t, front, cast));
  if (!out.length) return null;
  return <svg width={W} height={1080} style={{position: 'absolute'}}>{out}</svg>;
};
