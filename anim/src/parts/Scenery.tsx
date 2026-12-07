import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {noise2D} from '@remotion/noise';

export const HORIZON = 1250;

export type Mood = {top: string; mid: string; glow: string; hill: string; ground: string; groundTop: string; tree: string; sun: string; peaks?: boolean; snow?: string};
export const MOODS: Record<string, Mood> = {
  dusk:  {top: '#170904', mid: '#3a170a', glow: '#c2581d', hill: '#2a1207', ground: '#1c0d05', groundTop: '#3a1d0b', tree: '#150803', sun: '#ffb347'},
  day:   {top: '#2a1606', mid: '#6b3c10', glow: '#f0b040', hill: '#4a2a0e', ground: '#2e1a08', groundTop: '#5a3812', tree: '#24140a', sun: '#ffe08a'},
  rain:  {top: '#0b1212', mid: '#1a2826', glow: '#5c7c68', hill: '#172420', ground: '#101a12', groundTop: '#24361f', tree: '#0a120d', sun: '#cfe6d2'},
  night: {top: '#070914', mid: '#121a33', glow: '#33427a', hill: '#0e1428', ground: '#090c18', groundTop: '#151c36', tree: '#05070f', sun: '#e8ecff'},
  // Antarctica: jagged snowy peaks instead of round hills
  ice:        {top: '#06101f', mid: '#173a5c', glow: '#8cc4dc', hill: '#4d6e8c', ground: '#9fbccf', groundTop: '#dcebf3', tree: '#2a4560', sun: '#fff6dc', peaks: true, snow: '#eef6fb'},
  polar_night:{top: '#02040b', mid: '#081430', glow: '#1b4a5e', hill: '#1a2c44', ground: '#4a6178', groundTop: '#7f98ae', tree: '#0c1626', sun: '#e8ecff', peaks: true, snow: '#a9bfd2'},
  polar_dusk: {top: '#0d0818', mid: '#35204a', glow: '#e0866e', hill: '#4c3c66', ground: '#9a88a6', groundTop: '#e0cddb', tree: '#2a2040', sun: '#ffcf9e', peaks: true, snow: '#f3dfe6'},
};

export const Sky: React.FC<{mood: string; t: number; sun?: {x: number; y: number; r: number} | null}> = ({mood, t, sun}) => {
  const m = MOODS[mood] || MOODS.dusk;
  const u = React.useId().replace(/:/g, '');
  const s = sun === undefined ? {x: 760, y: 1120, r: 120} : sun;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <defs>
          <linearGradient id={`sky${u}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={m.top} />
            <stop offset="0.45" stopColor={m.mid} />
            <stop offset="0.66" stopColor={m.glow} />
          </linearGradient>
          <radialGradient id={`glow${u}`}>
            <stop offset="0" stopColor={m.sun} stopOpacity={0.75} />
            <stop offset="0.35" stopColor={m.glow} stopOpacity={0.35} />
            <stop offset="1" stopColor={m.glow} stopOpacity={0} />
          </radialGradient>
          <linearGradient id={`grd${u}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={m.groundTop} />
            <stop offset="1" stopColor={m.ground} />
          </linearGradient>
        </defs>
        <rect width={1080} height={1920} fill={`url(#sky${u})`} />
        {s && (
          <g>
            <circle cx={s.x} cy={s.y} r={s.r * 4.2} fill={`url(#glow${u})`} opacity={0.85 + 0.15 * Math.sin(t * 0.08)} />
            <g transform={`rotate(${t * 0.25} ${s.x} ${s.y})`} opacity={0.55}>
              {Array.from({length: 28}).map((_, i) => {
                const a = (i / 28) * Math.PI * 2;
                const len = s.r * (i % 2 ? 1.55 : 2.1);
                return <line key={i} x1={s.x + Math.cos(a) * s.r * 1.15} y1={s.y + Math.sin(a) * s.r * 1.15}
                  x2={s.x + Math.cos(a) * len} y2={s.y + Math.sin(a) * len} stroke={m.sun} strokeWidth={i % 2 ? 4 : 7} strokeLinecap="round" />;
              })}
            </g>
            <circle cx={s.x} cy={s.y} r={s.r} fill={m.sun} />
          </g>
        )}
        {m.peaks ? <Peaks m={m} /> : <path d={`M0,${HORIZON - 60} C180,${HORIZON - 170} 300,${HORIZON - 90} 430,${HORIZON - 130} C560,${HORIZON - 175} 700,${HORIZON - 70} 860,${HORIZON - 150} C960,${HORIZON - 190} 1030,${HORIZON - 120} 1080,${HORIZON - 110} L1080,${HORIZON} L0,${HORIZON} Z`} fill={m.hill} opacity={0.85} />}
        <rect y={HORIZON} width={1080} height={1920 - HORIZON} fill={`url(#grd${u})`} />
      </svg>
    </AbsoluteFill>
  );
};

const PEAKS: [number, number][] = [[-40, 0], [60, -230], [150, -120], [250, -390], [350, -200], [430, -280], [520, -140], [640, -470], [760, -230], [850, -330], [960, -170], [1040, -300], [1130, 0]];
const Peaks: React.FC<{m: Mood}> = ({m}) => {
  const H = HORIZON;
  const pts = PEAKS.map(([x, y]) => `${x},${H + y}`).join(' ');
  return (
    <g>
      <polygon points={`${pts} 1130,${H} -40,${H}`} fill={m.hill} />
      {/* shaded side of each peak */}
      {PEAKS.slice(1, -1).map(([x, y], i) => {
        const [nx, ny] = PEAKS[i + 2];
        return <polygon key={i} points={`${x},${H + y} ${nx},${H + ny} ${(x + nx) / 2},${H}`} fill="#000" opacity={0.18} />;
      })}
      {/* snow caps */}
      {PEAKS.slice(1, -1).map(([x, y], i) => {
        if (y > -200) return null;
        const [px, py] = PEAKS[i], [nx, ny] = PEAKS[i + 2];
        const k = 0.28;
        const l = [x + (px - x) * k, H + y + (py - y) * k], r = [x + (nx - x) * k, H + y + (ny - y) * k];
        return <polygon key={`s${i}`} points={`${x},${H + y} ${r[0]},${r[1]} ${(x + r[0]) / 2},${(H + y + r[1]) / 2 + 14} ${(x + l[0]) / 2},${(H + y + l[1]) / 2 + 10} ${l[0]},${l[1]}`} fill={m.snow} />;
      })}
    </g>
  );
};

// open sea at the ice edge (left part of the horizon)
export const Sea: React.FC<{t: number; w?: number; fish?: boolean}> = ({t, w = 430, fish}) => (
  <svg width={1080} height={1920} style={{position: 'absolute'}}>
    <path d={`M0,${HORIZON - 8} L${w},${HORIZON - 8} L${w + 40},${HORIZON + 30} L${w - 30},${HORIZON + 70} L0,${HORIZON + 90} Z`} fill="#0d2f4c" />
    {[0, 1, 2].map(i => (
      <path key={i} d={`M10,${HORIZON + 10 + i * 24} q40,${-8 + Math.sin(t * 0.08 + i) * 4} 80,0 t80,0 t80,0 t80,0 t80,0`} stroke="#5d9ac2" strokeWidth={3} fill="none" opacity={0.5} />
    ))}
    {fish && [0, 1, 2].map(i => {
      const p = ((t * 0.9 + i * 40) % 120) / 120;
      const x = 60 + i * 120 + p * 90, y = HORIZON + 40 - Math.sin(p * Math.PI) * 120;
      return p < 1 ? <g key={i} transform={`translate(${x} ${y}) rotate(${(p - 0.5) * 120})`} opacity={Math.sin(p * Math.PI)}>
        <ellipse rx={18} ry={7} fill="#b9d4e6" /><path d="M-16,0 L-28,-8 L-28,8 Z" fill="#b9d4e6" />
      </g> : null;
    })}
  </svg>
);

export const Acacia: React.FC<{x: number; y: number; s?: number; color: string}> = ({x, y, s = 1, color}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={color}>
    <path d="M-6,0 L-4,-120 L-40,-170 L-34,-174 L0,-136 L30,-182 L38,-178 L6,-118 L8,0 Z" />
    <ellipse cx={-10} cy={-182} rx={110} ry={22} />
    <ellipse cx={40} cy={-196} rx={80} ry={18} />
    <ellipse cx={-60} cy={-170} rx={60} ry={14} />
  </g>
);

export const Particles: React.FC<{t: number; n?: number; color?: string; snow?: boolean}> = ({t, n = 45, color = '#ffcf8a', snow}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <svg width={1080} height={1920}>
      {Array.from({length: n}).map((_, i) => {
        const x0 = random(`px${i}`) * 1080, y0 = random(`py${i}`) * 1920;
        const sp = 0.3 + random(`ps${i}`) * 0.9;
        const x = (x0 + noise2D('nx', i, t * 0.004) * 120 + t * 0.4 * sp) % 1080;
        const y = (((y0 + (snow ? 1.8 : -1.1) * t * sp) % 1920) + 1920) % 1920;
        const r = 1.5 + random(`pr${i}`) * 3.5;
        const a = 0.25 + 0.5 * Math.abs(Math.sin(t * 0.05 + i));
        return <circle key={i} cx={x} cy={y} r={r} fill={color} opacity={a} />;
      })}
    </svg>
  </AbsoluteFill>
);

export const Vignette: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.72) 100%)'}} />
);

// soft dust clouds kicked up by a herd
export const Dust: React.FC<{t: number; y: number; color: string; op?: number}> = ({t, y, color, op = 0.35}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', filter: 'blur(18px)'}}>
    {Array.from({length: 9}).map((_, i) => (
      <ellipse key={i} cx={((i * 160 + t * 1.6) % 1400) - 160} cy={y + Math.sin(i + t * 0.03) * 12}
        rx={170} ry={46} fill={color} opacity={op} />
    ))}
  </svg>
);
