import React from 'react';
import {random} from 'remotion';
import {Eye, lerp} from '../parts/ElephantRig';
import {INK} from '../parts/RaccoonRig';
import {Peelu} from './SeaBase';
import {smooth} from './JungleBase';
import {FONT, TITLE_FONT} from '../parts/Text';

type P = [number, number];

// ---------- generic river fish (side view, facing right) ----------
// kind: piranha (deep body, red belly, teeth), tambaqui (round dark), arapaima (long, red tail)
export const Fish: React.FC<{x: number; y: number; s?: number; f: number; kind?: 'piranha' | 'tambaqui' | 'arapaima'; flip?: boolean; mood?: 'soft' | 'angry' | 'scared' | 'sly'; mouth?: 'open' | 'shut' | 'o'; tilt?: number; seed?: number}> = ({
  x, y, s = 1, f, kind = 'piranha', flip = false, mood = 'soft', mouth = 'shut', tilt = 0, seed = 0,
}) => {
  const L = kind === 'arapaima' ? 420 : 150;
  const Hh = kind === 'arapaima' ? 70 : kind === 'piranha' ? 105 : 110;
  const top = kind === 'piranha' ? '#8a97a6' : kind === 'tambaqui' ? '#4e5560' : '#56604c';
  const bel = kind === 'piranha' ? '#ff5a3c' : kind === 'tambaqui' ? '#2f343c' : '#c0a77a';
  const tail = kind === 'arapaima' ? '#d8432e' : kind === 'piranha' ? '#5d6775' : '#3a3f47';
  const sw = Math.sin(f * 0.25 + seed) * 10;
  const blink = (f + seed * 17) % 130 < 5 ? 0.9 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${tilt})`} strokeLinejoin="round" strokeLinecap="round">
      <g transform={`rotate(${sw} ${-L} 0)`}>
        <path d={`M${-L + 10},0 L${-L - 70},${-Hh * 0.7} Q${-L - 50},0 ${-L - 70},${Hh * 0.7} Z`} fill={tail} stroke={INK} strokeWidth={7} />
      </g>
      <path d={`M${-L},0 C${-L * 0.6},${-Hh * 1.05} ${L * 0.5},${-Hh * 1.1} ${L},${-Hh * 0.1} C${L * 0.5},${Hh * 1.05} ${-L * 0.6},${Hh * 0.95} ${-L},0 Z`} fill={top} stroke={INK} strokeWidth={8} />
      <path d={`M${-L * 0.8},${Hh * 0.2} C${-L * 0.3},${Hh * 0.9} ${L * 0.5},${Hh * 0.85} ${L * 0.92},${Hh * 0.05} C${L * 0.5},${Hh * 0.55} ${-L * 0.3},${Hh * 0.55} ${-L * 0.8},${Hh * 0.2} Z`} fill={bel} />
      {kind === 'arapaima' && Array.from({length: 8}).map((_, i) => (
        <path key={i} d={`M${-L * 0.9 + i * 50},${-Hh * 0.3} q14,14 0,28`} stroke="#c9452f" strokeWidth={6} fill="none" opacity={0.3 + i * 0.07} />
      ))}
      {kind === 'piranha' && Array.from({length: 12}).map((_, i) => (
        <circle key={i} cx={-L * 0.5 + random(`pz${i}`) * L} cy={-Hh * 0.6 + random(`pzy${i}`) * Hh * 0.6} r={4} fill="#c7d0db" opacity={0.7} />
      ))}
      <path d={`M${-L * 0.1},${-Hh * 0.95} C${0},${-Hh * 1.5} ${L * 0.25},${-Hh * 1.4} ${L * 0.3},${-Hh * 0.9}`} fill={tail} stroke={INK} strokeWidth={6} />
      <path d={`M${-L * 0.05},${Hh * 0.2} C${-L * 0.25},${Hh * 0.6} ${-L * 0.3},${Hh * 0.7} ${-L * 0.2},${Hh * 0.35}`} fill={tail} stroke={INK} strokeWidth={5} />
      <Eye x={L * 0.62} y={-Hh * 0.32} r={kind === 'arapaima' ? 20 : 22} side={1} mood={mood} blink={blink} look={[0.3, 0]} iris={kind === 'piranha' ? '#e33b2e' : '#d9b23a'} lid={top} line={INK} />
      {kind === 'piranha' && (
        <g>
          <path d={`M${L * 0.98},${-Hh * 0.05} L${L * 0.55},${Hh * 0.18} L${L * 0.95},${Hh * 0.32}`} fill={mouth === 'open' ? '#6b1a22' : 'none'} stroke={INK} strokeWidth={6} />
          {[0, 1, 2, 3].map(i => (
            <path key={i} d={`M${L * (0.6 + i * 0.09)},${Hh * 0.19 + (mouth === 'open' ? 6 : 0)} l8,-16 l8,16 Z`} fill="#fffdf2" stroke={INK} strokeWidth={3} />
          ))}
        </g>
      )}
      {kind !== 'piranha' && mouth === 'o' && <ellipse cx={L * 0.98} cy={0} rx={12} ry={16} fill="#3a1a20" stroke={INK} strokeWidth={5} />}
      {kind !== 'piranha' && mouth !== 'o' && <path d={`M${L * 0.99},${-Hh * 0.02} Q${L * 0.85},${Hh * 0.12} ${L * 0.75},${Hh * 0.05}`} fill="none" stroke={INK} strokeWidth={6} />}
    </g>
  );
};

// ---------- electric eel (long tube along pts, head last) ----------
export const Eel: React.FC<{pts: P[]; w?: number; f: number; zap?: number}> = ({pts, w = 70, f, zap = 0}) => {
  const n = pts.length;
  const [hx, hy] = pts[n - 1], [px, py] = pts[n - 2];
  const deg = (Math.atan2(hy - py, hx - px) * 180) / Math.PI;
  const left = Math.cos((deg * Math.PI) / 180) < 0;
  const headT = left ? `translate(${hx} ${hy}) scale(-1 1) rotate(${180 - deg})` : `translate(${hx} ${hy}) rotate(${deg})`;
  const d = smooth(pts);
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {zap > 0.01 && <path d={d} stroke="#9ff3ff" strokeWidth={w + 60} fill="none" opacity={0.25 * zap} />}
      <path d={d} stroke={INK} strokeWidth={w + 16} fill="none" />
      <path d={d} stroke="#4a4f3a" strokeWidth={w} fill="none" />
      <path d={d} stroke="#e2b34a" strokeWidth={w * 0.3} fill="none" transform={`translate(0 ${w * 0.26})`} />
      <path d={d} stroke="#6a7152" strokeWidth={w * 0.25} fill="none" transform={`translate(0 ${-w * 0.2})`} />
      <g transform={headT}>
        <path d={`M${-w * 0.3},${-w * 0.55} C${w * 0.5},${-w * 0.7} ${w * 1.1},${-w * 0.4} ${w * 1.2},0 C${w * 1.1},${w * 0.45} ${w * 0.5},${w * 0.65} ${-w * 0.3},${w * 0.55} Z`} fill="#4a4f3a" stroke={INK} strokeWidth={7} />
        <Eye x={w * 0.6} y={-w * 0.18} r={w * 0.16} side={1} mood="sly" look={[0.4, 0]} iris="#9ff3ff" lid="#4a4f3a" line={INK} />
        <path d={`M${w * 1.15},${w * 0.12} Q${w * 0.9},${w * 0.3} ${w * 0.6},${w * 0.2}`} fill="none" stroke={INK} strokeWidth={6} />
      </g>
      {zap > 0.01 && pts.filter((_, i) => i % 4 === 2).map(([x, y], i) => {
        const j = Math.sin(f * 1.3 + i * 2) * 14;
        return (
          <path key={i} d={`M${x},${y - w * 0.6} l${18 + j},-40 l-24,8 l26,-52`} stroke="#fff36a" strokeWidth={7} fill="none" opacity={zap} />
        );
      })}
    </g>
  );
};

export const Bolt: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#ffd23a'}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M10,-80 L-40,10 L-4,10 L-20,80 L40,-14 L4,-14 Z" fill={c} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
);

// ---------- howler monkey (sitting, front view, ~ 360 tall) ----------
export const Howler: React.FC<{x: number; y: number; s?: number; f: number; howl?: number}> = ({x, y, s = 1, f, howl = 0}) => {
  const fur = '#8a3e1f', furD = '#5e2612', face = '#2b1a14';
  const jaw = 8 + howl * 46;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
      <path d={`M60,120 C200,140 230,40 190,-40 C170,-80 210,-110 230,-80`} stroke={INK} strokeWidth={34} fill="none" />
      <path d={`M60,120 C200,140 230,40 190,-40 C170,-80 210,-110 230,-80`} stroke={fur} strokeWidth={22} fill="none" />
      <ellipse cx={0} cy={80} rx={110} ry={120} fill={fur} stroke={INK} strokeWidth={8} />
      {[-1, 1].map(k => (
        <path key={k} d={`M${k * 90},40 C${k * 130},100 ${k * 110},160 ${k * 60},170`} stroke={INK} strokeWidth={44} fill="none" />
      ))}
      {[-1, 1].map(k => (
        <path key={`a${k}`} d={`M${k * 90},40 C${k * 130},100 ${k * 110},160 ${k * 60},170`} stroke={fur} strokeWidth={30} fill="none" />
      ))}
      {/* head with beard */}
      <ellipse cx={0} cy={-70} rx={92} ry={96} fill={fur} stroke={INK} strokeWidth={8} />
      <path d="M-70,-20 C-70,60 -30,90 0,96 C30,90 70,60 70,-20 Z" fill={furD} stroke={INK} strokeWidth={6} />
      <ellipse cx={0} cy={-62} rx={60} ry={62} fill={face} />
      <Eye x={-26} y={-88} r={17} side={-1} mood="soft" look={[0, 0]} iris="#c7802e" lid={face} line="#000" />
      <Eye x={26} y={-88} r={17} side={1} mood="soft" look={[0, 0]} iris="#c7802e" lid={face} line="#000" />
      <ellipse cx={-8} cy={-58} rx={5} ry={4} fill="#000" />
      <ellipse cx={8} cy={-58} rx={5} ry={4} fill="#000" />
      <ellipse cx={0} cy={-30 + jaw * 0.3} rx={18 + howl * 14} ry={jaw * 0.55} fill="#5a0f18" stroke="#000" strokeWidth={5} />
      {howl > 0.05 && [1, 2, 3].map(i => {
        const r = ((f * 4 + i * 60) % 180) + 60;
        return <path key={i} d={`M${-r * 0.5},${-30 - r * 0.8} A${r},${r} 0 0 1 ${r * 0.5},${-30 - r * 0.8}`} stroke="#fff7c8" strokeWidth={8} fill="none" opacity={howl * (1 - r / 260)} />;
      })}
    </g>
  );
};

// ---------- harpy eagle (front-ish, wings spread k 0..1) ----------
export const Harpy: React.FC<{x: number; y: number; s?: number; f: number; spread?: number; talons?: boolean}> = ({x, y, s = 1, f, spread = 1, talons = true}) => {
  const flap = Math.sin(f * 0.18) * 12 * spread;
  const grey = '#8f949c', dark = '#2f3238', white = '#f2f1ec';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
      {[-1, 1].map(k => (
        <g key={k} transform={`rotate(${k * (-flap)} ${k * 60} -40)`}>
          <path d={`M${k * 50},-60 C${k * 220},${-180 * spread - 20} ${k * 420},${-120 * spread} ${k * 480},${-40 * spread + 20} C${k * 400},${-10} ${k * 330},20 ${k * 260},10 C${k * 200},40 ${k * 120},40 ${k * 60},20 Z`} fill={dark} stroke={INK} strokeWidth={8} />
          {[0, 1, 2, 3].map(i => (
            <path key={i} d={`M${k * (260 + i * 50)},${0 - i * 14 * spread} l${k * 30},${30}`} stroke={grey} strokeWidth={10} />
          ))}
        </g>
      ))}
      <ellipse cx={0} cy={30} rx={92} ry={130} fill={white} stroke={INK} strokeWidth={8} />
      <path d="M-88,-30 Q0,10 88,-30 L84,0 Q0,40 -84,0 Z" fill={dark} />
      {/* head with crest */}
      <path d="M-40,-150 L-80,-215 L-30,-180 L0,-235 L30,-180 L80,-215 L40,-150 Z" fill={dark} stroke={INK} strokeWidth={6} />
      <circle cx={0} cy={-110} r={78} fill={grey} stroke={INK} strokeWidth={8} />
      <path d="M-70,-120 Q-40,-160 -10,-130 M70,-120 Q40,-160 10,-130" stroke={dark} strokeWidth={14} fill="none" />
      <Eye x={-34} y={-112} r={18} side={-1} mood="angry" look={[0, 0.2]} iris="#4a3420" lid={grey} line={INK} />
      <Eye x={34} y={-112} r={18} side={1} mood="angry" look={[0, 0.2]} iris="#4a3420" lid={grey} line={INK} />
      <path d="M-20,-86 Q0,-100 20,-86 L8,-50 Q0,-40 -8,-50 Z" fill={dark} stroke={INK} strokeWidth={6} />
      {talons && [-1, 1].map(k => (
        <g key={`t${k}`} transform={`translate(${k * 44} 160)`}>
          <rect x={-16} y={-10} width={32} height={50} rx={12} fill="#f2c94c" stroke={INK} strokeWidth={6} />
          {[-1, 0, 1].map(c => (
            <path key={c} d={`M${c * 16},36 Q${c * 30},70 ${c * 22 + 6},96`} stroke={INK} strokeWidth={10} fill="none" />
          ))}
        </g>
      ))}
    </g>
  );
};

// ---------- frog (side-front sitting). glass = see-through belly with heart ----------
export const Frog: React.FC<{x: number; y: number; s?: number; f: number; c?: string; spots?: string; glass?: boolean; beat?: number; flip?: boolean}> = ({
  x, y, s = 1, f, c = '#2a7bff', spots = '#0b1a3a', glass = false, beat = 0, flip = false,
}) => {
  const breathe = 1 + Math.sin(f * 0.15) * 0.03;
  const hb = 1 + 0.18 * Math.max(0, Math.sin(f * 0.5)) * (beat > 0 ? 1 : 0.4);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} strokeLinejoin="round" strokeLinecap="round">
      <path d="M-90,60 C-150,50 -170,90 -120,96 L-60,90" fill={c} stroke={INK} strokeWidth={7} />
      <path d="M90,60 C150,50 170,90 120,96 L60,90" fill={c} stroke={INK} strokeWidth={7} />
      <g transform={`scale(${breathe})`}>
        <path d="M-110,60 C-120,-30 -60,-80 0,-80 C60,-80 120,-30 110,60 C80,96 -80,96 -110,60 Z" fill={c} stroke={INK} strokeWidth={8} opacity={glass ? 0.92 : 1} />
        {glass && (
          <g>
            <ellipse cx={0} cy={30} rx={70} ry={48} fill="#e9fff3" opacity={0.55} stroke="#ffffff" strokeWidth={4} />
            <path d="M-40,46 C-20,64 20,64 40,46" stroke="#b9d8c4" strokeWidth={8} fill="none" />
            <g transform={`translate(0 18) scale(${hb})`}>
              <path d="M0,16 C-30,-6 -24,-30 -10,-30 C-4,-30 0,-24 0,-20 C0,-24 4,-30 10,-30 C24,-30 30,-6 0,16 Z" fill="#ff3d5a" stroke={INK} strokeWidth={4} />
            </g>
            <ellipse cx={34} cy={40} rx={14} ry={10} fill="#c9a67a" opacity={0.8} />
          </g>
        )}
        {!glass && [[-60, -20, 18], [40, -40, 14], [10, 20, 20], [-30, 40, 12], [70, 20, 13]].map(([sx, sy, r], i) => (
          <ellipse key={i} cx={sx} cy={sy} rx={r} ry={r * 0.8} fill={spots} />
        ))}
      </g>
      {[-1, 1].map(k => (
        <g key={k}>
          <circle cx={k * 46} cy={-74} r={30} fill={c} stroke={INK} strokeWidth={7} />
          <Eye x={k * 46} y={-76} r={21} side={k as 1 | -1} mood="soft" look={[0, 0]} iris={glass ? '#e8d24a' : '#1a1a1a'} lid={c} line={INK} />
        </g>
      ))}
      <path d="M-50,-20 Q0,6 50,-20" stroke={INK} strokeWidth={6} fill="none" />
      {[-1, 1].map(k => (
        <path key={`l${k}`} d={`M${k * 60},70 L${k * 70},104 M${k * 70},104 l${-k * 14},10 M${k * 70},104 l${k * 4},14 M${k * 70},104 l${k * 18},8`} stroke={INK} strokeWidth={7} fill="none" />
      ))}
    </g>
  );
};

// ---------- jaguar swimming (head + back above the water line at y) ----------
export const JaguarSwim: React.FC<{x: number; y: number; s?: number; f: number; flip?: boolean}> = ({x, y, s = 1, f, flip = false}) => {
  const fur = '#eaa53a', spot = '#2a1d14';
  const bob = Math.sin(f * 0.12) * 5;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${flip ? -s : s} ${s})`} strokeLinejoin="round" strokeLinecap="round">
      <path d="M-330,0 C-300,-60 -120,-80 40,-60 L80,0 Z" fill={fur} stroke={INK} strokeWidth={8} />
      {[-280, -210, -140, -70, 0].map((sx, i) => (
        <g key={i}>
          <circle cx={sx} cy={-40 + (i % 2) * 8} r={16} fill="none" stroke={spot} strokeWidth={7} strokeDasharray="14 8" />
          <circle cx={sx} cy={-40 + (i % 2) * 8} r={4} fill={spot} />
        </g>
      ))}
      <g transform="translate(150 -60)">
        <circle cx={-40} cy={-80} r={30} fill={fur} stroke={INK} strokeWidth={7} />
        <circle cx={-40} cy={-78} r={16} fill="#3a2a1e" />
        <path d="M-110,10 C-120,-90 -40,-120 30,-110 C100,-100 150,-60 140,0 C130,50 -100,60 -110,10 Z" fill={fur} stroke={INK} strokeWidth={8} />
        {[[-50, -80], [-10, -95], [-70, -45], [20, -70]].map(([sx, sy], i) => <circle key={i} cx={sx} cy={sy} r={8} fill={spot} />)}
        <path d="M60,-20 C110,-20 150,-10 140,20 C110,40 70,34 50,20 Z" fill="#f9d79a" />
        <Eye x={40} y={-62} r={22} side={1} mood="sly" look={[0.4, 0]} iris="#e8b62a" lid={fur} line={INK} />
        <path d="M118,-16 L144,-12 L134,6 Z" fill="#b8645a" stroke={INK} strokeWidth={5} />
        <path d="M134,16 Q110,26 90,18" stroke={INK} strokeWidth={6} fill="none" />
      </g>
      {/* water line ripples around it */}
      {[0, 1, 2].map(i => {
        const r = ((f * 2 + i * 50) % 150) + 30;
        return <ellipse key={i} cx={-60} cy={6} rx={260 + r} ry={18 + r * 0.12} fill="none" stroke="#f1d6a2" strokeWidth={5} opacity={0.5 * (1 - r / 180)} />;
      })}
    </g>
  );
};

// Caiman eyes + snout bumps poking out of water (no attack shown).
export const CaimanPeek: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => (
  <g transform={`translate(${x} ${y + Math.sin(f * 0.09) * 3}) scale(${s})`}>
    <path d="M-120,0 C-110,-26 -70,-30 -50,-14 C-30,-28 -10,-26 0,-10 L170,-6 C190,-6 200,0 190,6 L-120,6 Z" fill="#5c6b3a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <circle cx={-82} cy={-22} r={14} fill="#e8c43a" stroke={INK} strokeWidth={5} />
    <rect x={-85} y={-34} width={6} height={24} rx={3} fill={INK} />
    <circle cx={-26} cy={-20} r={14} fill="#e8c43a" stroke={INK} strokeWidth={5} />
    <rect x={-29} y={-32} width={6} height={24} rx={3} fill={INK} />
    <circle cx={175} cy={-8} r={5} fill={INK} />
  </g>
);

// Peelu with mode: 'boat' (on the river), 'wheels' (on the ground), 'rotor' (flying)
export const PeeluX: React.FC<{x: number; y: number; s?: number; f: number; mode?: 'boat' | 'wheels' | 'rotor'; out?: number; light?: boolean; flip?: boolean; tilt?: number}> = ({
  x, y, s = 1, f, mode = 'boat', out = 1, light = false, flip = false, tilt = 0,
}) => {
  const k = Math.max(0, Math.min(1, out));
  const spin = f * 0.9;
  return (
    <g>
      {mode === 'wheels' && (
        <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
          {[-150, 0, 150].map(wx => (
            <g key={wx} transform={`translate(${wx} ${100 + 60 * k})`}>
              <rect x={-10} y={-70 * k} width={20} height={70 * k} fill="#6f7f94" stroke={INK} strokeWidth={5} />
              <g transform={`rotate(${f * 6})`}>
                <circle r={54 * k} fill="#2b2b38" stroke={INK} strokeWidth={8} />
                <circle r={22 * k} fill="#c9ced8" />
                <path d={`M0,${-50 * k} L0,${50 * k} M${-50 * k},0 L${50 * k},0`} stroke="#6f7f94" strokeWidth={6} />
              </g>
            </g>
          ))}
        </g>
      )}
      <Peelu x={x} y={y} s={s} f={f} flip={flip} tilt={tilt} light={light} lightOp={0.18} lightLen={700} bubbles={mode !== 'wheels' && mode !== 'rotor'} />
      {mode === 'rotor' && (
        <g transform={`translate(${x + (flip ? -1 : 1) * 25 * s} ${y - 270 * s + Math.sin(f * 0.065) * 8}) scale(${s})`}>
          <rect x={-8} y={-60 * k} width={16} height={60 * k} fill="#6f7f94" stroke={INK} strokeWidth={5} />
          <g transform={`translate(0 ${-60 * k}) scale(${Math.cos(spin)} 1)`}>
            <rect x={-260 * k} y={-10} width={520 * k} height={20} rx={10} fill="#e0a21c" stroke={INK} strokeWidth={6} />
          </g>
          <ellipse cx={0} cy={-60 * k} rx={270 * k} ry={22 * k} fill="#fff" opacity={0.12} />
          <circle cx={0} cy={-60 * k} r={14} fill="#ffc928" stroke={INK} strokeWidth={5} />
        </g>
      )}
    </g>
  );
};

// Simple horizontal bar with label + value (labels in Hinglish/English letters only).
export const Bar: React.FC<{x: number; y: number; w: number; max: number; k: number; c: string; label: string; val: string; h?: number}> = ({x, y, w, max, k, c, label, val, h = 70}) => {
  const ww = Math.max(4, (w / max) * max * k);
  return (
    <g>
      <text x={x} y={y - 16} fontFamily={FONT} fontWeight={800} fontSize={38} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">{label}</text>
      <rect x={x} y={y} width={max} height={h} rx={h / 2} fill="#000" opacity={0.25} />
      <rect x={x} y={y} width={lerp(0, w, k)} height={h} rx={h / 2} fill={c} stroke={INK} strokeWidth={6} />
      {k > 0.6 && <text x={x + lerp(0, w, k) + 20} y={y + h * 0.72} fontFamily={TITLE_FONT} fontWeight={800} fontSize={46} fill="#ffd23a" stroke={INK} strokeWidth={9} paintOrder="stroke" opacity={(k - 0.6) / 0.4}>{val}</text>}
      {ww < 0 && null}
    </g>
  );
};
