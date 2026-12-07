import React from 'react';
import {AbsoluteFill, interpolate, random, Easing} from 'remotion';
import {Dog} from './Dog';
import {Sky, Acacia, Dust, MOODS, HORIZON} from './Scenery';
import {FONT, TITLE_FONT, TEAL, GOLD, CREAM} from './Text';
import {Scene} from '../types';

type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

// the three brothers, running or standing, staggered
const Trio: React.FC<{t: number; x: number; y: number; s: number; run: number; collar?: boolean; gap?: number}> = ({t, x, y, s, run, collar = true, gap = 150}) => (
  <>
    {[2, 1, 0].map(i => (
      <Dog key={i} uid={`b${i}`} x={x - i * gap * s} y={y - i * 26 * s} s={s * (1 - i * 0.08)} t={t} run={run} phase={i * 1.7} collar={collar} />
    ))}
  </>
);

// scrolling acacias give a feeling of speed
const MovingTrees: React.FC<{t: number; mood: string; speed: number}> = ({t, mood, speed}) => (
  <svg width={1080} height={1920} style={{position: 'absolute'}}>
    {[0, 1, 2].map(i => {
      const x = ((((i * 520 + 300 - t * speed) % 1560) + 1560) % 1560) - 240;
      return <Acacia key={i} x={x} y={HORIZON + 8} s={0.75 + 0.25 * (i % 2)} color={MOODS[mood].tree} />;
    })}
  </svg>
);

export const WHook: React.FC<V> = ({f, sc}) => {
  const shake = f < 12 ? Math.sin(f * 2.3) * (12 - f) * 1.2 : 0;
  return (
    <AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.5}px)`}}>
      <Sky mood={sc.mood} t={f} sun={{x: 540, y: 1120, r: 130}} />
      <MovingTrees t={f} mood={sc.mood} speed={9} />
      <Dust t={f * 2} y={HORIZON + 230} color="#b06a32" op={0.3} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Trio t={f} x={720} y={HORIZON + 210} s={1.2} run={1} />
      </svg>
    </AbsoluteFill>
  );
};

export const WIntro: React.FC<V> = ({f, sc}) => (
  <AbsoluteFill>
    <Sky mood={sc.mood} t={f} sun={{x: 860, y: 1050, r: 85}} />
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <Acacia x={150} y={HORIZON + 8} s={1.0} color={MOODS[sc.mood].tree} />
      <Dog uid="i2" x={210} y={HORIZON + 120} s={1.2} t={f} phase={2} collar />
      <Dog uid="i1" x={920} y={HORIZON + 130} s={1.35} t={f} phase={4} flip collar />
      <Dog uid="i0" x={420} y={HORIZON + 225} s={1.75} t={f} collar />
    </svg>
  </AbsoluteFill>
);

export const WLeave: React.FC<V> = ({f, dur, sc}) => {
  const x = interpolate(f, [0, dur], [500, 980], {easing: Easing.in(Easing.quad)});
  return (
    <AbsoluteFill>
      <Sky mood={sc.mood} t={f} sun={{x: 900, y: 1040, r: 75}} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Acacia x={170} y={HORIZON + 8} s={1.1} color={MOODS[sc.mood].tree} />
        {/* the old pack stays behind, resting under the tree */}
        {[0, 1, 2, 3].map(i => (
          <Dog key={i} uid={`p${i}`} x={60 + i * 95} y={HORIZON + 60 + (i % 2) * 40} s={0.6} t={f} phase={i} sil={MOODS[sc.mood].hill} flip={i % 2 === 1} />
        ))}
        <Trio t={f} x={x} y={HORIZON + 215} s={0.95} run={0.55} />
      </svg>
    </AbsoluteFill>
  );
};

// river -> road -> town lights scroll past while the brothers keep running
export const WCross: React.FC<V> = ({f, sc}) => {
  const off = f * 12;
  const seg = (x0: number) => x0 - off;
  const G = HORIZON;
  return (
    <AbsoluteFill>
      <Sky mood={sc.mood} t={f} sun={{x: 820, y: 1080, r: 70}} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* town skyline with lit windows */}
        <g transform={`translate(${seg(1500)} 0)`}>
          {Array.from({length: 12}).map((_, i) => {
            const h = 90 + random(`bh${i}`) * 170, w = 70 + random(`bw${i}`) * 50, x = i * 85;
            return <g key={i}>
              <rect x={x} y={G - h} width={w} height={h} fill="#1b1220" />
              {Array.from({length: 6}).map((__, k) => (
                <rect key={k} x={x + 12 + (k % 2) * 28} y={G - h + 18 + Math.floor(k / 2) * 36} width={14} height={16}
                  fill="#ffd27a" opacity={random(`wl${i}${k}`) > 0.4 ? 0.9 : 0.15} />
              ))}
            </g>;
          })}
        </g>
        {/* river */}
        <g transform={`translate(${seg(-150)} 0)`}>
          <path d={`M0,${G} C120,${G + 200} 260,${G + 300} 380,${G + 700} L700,${G + 700} C580,${G + 300} 440,${G + 200} 300,${G} Z`} fill="#24557a" />
          {[0, 1, 2, 3].map(i => <path key={i} d={`M${120 + i * 50},${G + 120 + i * 110} q30,-10 60,0 t60,0`} stroke="#7fb6da" strokeWidth={4} fill="none" opacity={0.6} />)}
        </g>
        {/* road */}
        <g transform={`translate(${seg(900)} 0)`}>
          <path d={`M180,${G} L300,${G} L520,${G + 700} L160,${G + 700} Z`} fill="#3a3436" />
          {[0, 1, 2, 3, 4].map(i => <rect key={i} x={238 + i * 30} y={G + 40 + i * 130} width={14 + i * 3} height={60 + i * 10} fill="#e8d27a" />)}
        </g>
        <Trio t={f} x={700} y={G + 215} s={1.05} run={1} />
      </svg>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* GPS ping above the lead dog (drawn on top of the town) */}
        {[0, 1, 2].map(i => {
          const p = ((f + i * 12) % 36) / 36;
          return <circle key={i} cx={700 + 120} cy={G - 30} r={20 + p * 90} fill="none" stroke="#5ef07a" strokeWidth={4} opacity={(1 - p) * 0.8} />;
        })}
        <text x={820} y={G - 140} fontFamily={FONT} fontSize={48} fontWeight={800} fill="#5ef07a" textAnchor="middle"
          style={{paintOrder: 'stroke', stroke: '#0b1a10', strokeWidth: 8}}>GPS</text>
      </svg>
    </AbsoluteFill>
  );
};

// zig-zag route drawn on a map while a km counter climbs to the total
const ROUTE: [number, number][] = [[230, 1330], [330, 1250], [300, 1120], [420, 980], [520, 930], [470, 1060], [600, 1150], [720, 1080], [820, 1160], [860, 1000]];
export const WRoute: React.FC<V> = ({f, dur, sc}) => {
  const p = interpolate(f, [8, dur - 22], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const lens = ROUTE.slice(1).map((q, i) => Math.hypot(q[0] - ROUTE[i][0], q[1] - ROUTE[i][1]));
  const L = lens.reduce((a, b) => a + b, 0);
  let left = p * L; const pts = [ROUTE[0]]; let head = ROUTE[0];
  for (let i = 0; i < lens.length && left > 0; i++) {
    const k = Math.min(1, left / lens[i]);
    head = [ROUTE[i][0] + (ROUTE[i + 1][0] - ROUTE[i][0]) * k, ROUTE[i][1] + (ROUTE[i + 1][1] - ROUTE[i][1]) * k];
    pts.push(head); left -= lens[i];
  }
  const km = Math.round((sc.counter?.to ?? 4126) * p);
  const done = p >= 0.999;
  return (
    <AbsoluteFill>
      <Sky mood={sc.mood} t={f} sun={null} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <rect x={110} y={860} width={860} height={590} rx={30} fill="#24170c" stroke="#c9983c" strokeWidth={5} opacity={0.95} />
        <path d="M680,880 C720,1000 760,1100 900,1430" stroke="#2f6a92" strokeWidth={10} fill="none" opacity={0.7} />
        <polyline points={pts.map(q => q.join(',')).join(' ')} fill="none" stroke={GOLD} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round"
          style={{filter: 'drop-shadow(0 0 10px rgba(245,185,66,0.7))'}} />
        <circle cx={ROUTE[0][0]} cy={ROUTE[0][1]} r={13} fill={TEAL} />
        <circle cx={head[0]} cy={head[1]} r={16} fill="#5ef07a" opacity={0.9} />
        <text x={ROUTE[0][0] + 10} y={ROUTE[0][1] + 60} fill={CREAM} fontFamily={FONT} fontSize={36} fontWeight={700} textAnchor="middle">काफुए</text>
        <text x={860} y={960} fill={CREAM} fontFamily={FONT} fontSize={36} fontWeight={700} textAnchor="middle" opacity={done ? 1 : 0.35}>लुआंगवा</text>
      </svg>
      <AbsoluteFill style={{top: 740, height: 'auto', alignItems: 'center', fontFamily: FONT}}>
        <div style={{fontFamily: TITLE_FONT, lineHeight: 1.3, fontSize: 92, fontWeight: 800, color: done ? GOLD : CREAM, fontVariantNumeric: 'tabular-nums',
          textShadow: done ? '0 0 30px rgba(245,185,66,0.8), 0 6px 0 #000' : '0 6px 0 #000'}}>{km.toLocaleString('en-IN')} किमी</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const WHome: React.FC<V> = ({f, dur, sc}) => {
  const x = interpolate(f, [0, dur * 0.6], [120, 640], {...clamp, easing: Easing.out(Easing.cubic)});
  const run = interpolate(f, [dur * 0.45, dur * 0.62], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <Sky mood={sc.mood} t={f} sun={{x: 560, y: 1080, r: 150}} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* Luangwa river winding through the valley */}
        <path d={`M640,${HORIZON} C560,${HORIZON + 120} 900,${HORIZON + 200} 760,${HORIZON + 400} L1080,${HORIZON + 420} L1080,${HORIZON + 380} C1000,${HORIZON + 220} 700,${HORIZON + 120} 700,${HORIZON} Z`} fill="#3b6f8f" opacity={0.75} />
        <Acacia x={930} y={HORIZON + 8} s={0.9} color={MOODS[sc.mood].tree} />
        <Acacia x={90} y={HORIZON + 6} s={0.7} color={MOODS[sc.mood].tree} />
        <Trio t={f} x={x} y={HORIZON + 215} s={1.0} run={run} />
      </svg>
    </AbsoluteFill>
  );
};

export const WOutro: React.FC<V> = ({f, sc}) => (
  <AbsoluteFill>
    <Sky mood={sc.mood} t={f} sun={{x: 540, y: 1140, r: 175}} />
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <path d={`M0,${HORIZON + 60} C300,${HORIZON - 40} 700,${HORIZON - 30} 1080,${HORIZON + 80} L1080,1920 L0,1920 Z`} fill={MOODS[sc.mood].tree} />
      {[0, 1, 2].map(i => (
        <Dog key={i} uid={`o${i}`} x={380 + i * 150} y={HORIZON + 10 - (i === 1 ? 16 : 0)} s={0.95} t={f} phase={i * 2} sil={MOODS[sc.mood].tree} flip={i === 2} />
      ))}
    </svg>
  </AbsoluteFill>
);

export const DOG_VISUALS: Record<string, React.FC<V>> = {
  w_hook: WHook, w_intro: WIntro, w_leave: WLeave, w_cross: WCross, w_route: WRoute, w_home: WHome, w_outro: WOutro,
};
