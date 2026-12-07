import React from 'react';
import {AbsoluteFill, interpolate, random, Easing} from 'remotion';
import {Penguin, PenguinDefs} from './Penguin';
import {Sky, Sea, HORIZON} from './Scenery';
import {FONT, TITLE_FONT, TEAL, GOLD, CREAM} from './Text';
import {Scene} from '../types';

type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

// many penguins on the ice near the sea, all heading left (to the water)
const Colony: React.FC<{t: number; n?: number; x0?: number; x1?: number; walk?: number}> = ({t, n = 26, x0 = 30, x1 = 560, walk = 0.6}) => (
  <>
    {Array.from({length: n}).map((_, i) => ({i, y: HORIZON + 40 + random(`py${i}`) * 210}))
      .sort((a, b) => a.y - b.y)
      .map(({i, y}) => {
        const s = 0.35 + ((y - HORIZON) / 250) * 0.55;
        const x = x0 + random(`px${i}`) * (x1 - x0) - t * 0.5 * walk * s;
        return <Penguin key={i} x={x} y={y} s={s} dir={-1} t={t} walk={walk} phase={random(`pp${i}`) * 6} />;
      })}
  </>
);

const Footprints: React.FC<{x0: number; x1: number; y0: number; y1: number; s0?: number; s1?: number}> = ({x0, x1, y0, y1, s0 = 1, s1 = 1}) => {
  const n = Math.max(0, Math.floor(Math.hypot(x1 - x0, y1 - y0) / 26));
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const k = i / Math.max(1, n);
        const s = s0 + (s1 - s0) * k;
        return <ellipse key={i} cx={x0 + (x1 - x0) * k} cy={y0 + (y1 - y0) * k + (i % 2 ? 6 : -6) * s} rx={7 * s} ry={3.5 * s} fill="#7f9cb3" opacity={0.55} />;
      })}
    </>
  );
};

export const PHook: React.FC<V> = ({f, sc}) => {
  const shake = f < 14 ? Math.sin(f * 2.3) * (14 - f) * 1.3 : 0;
  const lx = interpolate(f, [0, 200], [620, 820]);
  return (
    <AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.6}px)`}}>
      <Sky mood={sc.mood} t={f} sun={{x: 860, y: 990, r: 70}} />
      <Sea t={f} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <PenguinDefs />
        <Colony t={f} />
        <Footprints x0={560} x1={lx - 30} y0={HORIZON + 210} y1={HORIZON + 210} />
        <Penguin x={lx} y={HORIZON + 210} s={1.35} dir={1} t={f} walk={1} glow />
      </svg>
    </AbsoluteFill>
  );
};

export const PIntro: React.FC<V> = ({f, sc}) => (
  <AbsoluteFill>
    <Sky mood={sc.mood} t={f} sun={{x: 880, y: 1000, r: 60}} />
    <Sea t={f} w={560} fish />
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <Penguin x={660} y={HORIZON + 220} s={3.0} dir={-1} t={f} walk={0} />
    </svg>
  </AbsoluteFill>
);

export const PTrek: React.FC<V> = ({f, dur, sc}) => {
  const px = interpolate(f, [0, dur], [170, 330]);
  const dash = interpolate(f, [10, 45], [0, 1], clamp);
  const mx = 760, my = HORIZON + 20, py = HORIZON + 200;
  return (
    <AbsoluteFill>
      <Sky mood={sc.mood} t={f} sun={{x: 640, y: 830, r: 55}} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Footprints x0={0} x1={px - 25} y0={py} y1={py} s0={0.8} s1={0.8} />
        <line x1={px + 40} y1={py - 40} x2={px + 40 + (mx - px - 40) * dash} y2={py - 40 + (my - py + 40) * dash}
          stroke={GOLD} strokeWidth={6} strokeDasharray="18 14" strokeLinecap="round" style={{filter: 'drop-shadow(0 0 8px rgba(245,185,66,0.8))'}} />
        <circle cx={mx} cy={my} r={12 * dash} fill={GOLD} />
        <text x={(px + mx) / 2 + 70} y={(py + my) / 2 - 10} fill={GOLD} fontSize={60} fontWeight={800} fontFamily={FONT} textAnchor="middle"
          opacity={interpolate(f, [35, 50], [0, 1], clamp)} style={{paintOrder: 'stroke', stroke: 'rgba(10,20,35,0.85)', strokeWidth: 10}}>70 किमी</text>
        <Penguin x={px} y={py} s={0.85} dir={1} t={f} walk={1} />
      </svg>
    </AbsoluteFill>
  );
};

export const PTurn: React.FC<V> = ({f, dur, sc}) => {
  const tTurn = dur * 0.38;
  const dir = interpolate(f, [tTurn, tTurn + 9], [-1, 1], clamp);
  const x = f < tTurn ? 460 - f * 0.4 : interpolate(f, [tTurn + 9, dur], [460 - tTurn * 0.4, 820], clamp);
  const arrow = interpolate(f, [tTurn + 6, tTurn + 20], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Sky mood={sc.mood} t={f} sun={{x: 900, y: 960, r: 60}} />
      <Sea t={f} w={300} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <PenguinDefs />
        <Colony t={f} n={14} x0={20} x1={300} walk={0.3} />
        <path d={`M560,${HORIZON + 120} Q760,${HORIZON + 40} 940,${HORIZON + 110}`} stroke={TEAL} strokeWidth={8} fill="none" strokeLinecap="round"
          strokeDasharray={600} strokeDashoffset={600 * (1 - arrow)} opacity={0.85} />
        <path d={`M915,${HORIZON + 85} L945,${HORIZON + 112} L908,${HORIZON + 125}`} stroke={TEAL} strokeWidth={8} fill="none" strokeLinecap="round" opacity={arrow} />
        <Penguin x={x} y={HORIZON + 215} s={1.5} dir={dir} t={f} walk={Math.abs(dir) > 0.9 ? 1 : 0} glow />
      </svg>
    </AbsoluteFill>
  );
};

const Aurora: React.FC<{t: number}> = ({t}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', filter: 'blur(14px)', mixBlendMode: 'screen'}}>
    {[0, 1, 2, 3].map(i => {
      const y = 620 + i * 70;
      const d = Array.from({length: 13}).map((_, k) => {
        const x = k * 90 - 20;
        const yy = y + Math.sin(k * 0.8 + t * 0.03 + i) * 60;
        return `${k ? 'L' : 'M'}${x},${yy}`;
      }).join(' ');
      return <path key={i} d={`${d} L1100,${y + 260} L-20,${y + 260} Z`} fill={i % 2 ? '#3fe0a6' : '#2bb5c8'} opacity={0.16 + 0.06 * Math.sin(t * 0.05 + i)} />;
    })}
  </svg>
);

export const PMystery: React.FC<V> = ({f, sc}) => (
  <AbsoluteFill>
    <Sky mood={sc.mood} t={f} sun={null} />
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      {Array.from({length: 60}).map((_, i) => (
        <circle key={i} cx={random(`sx${i}`) * 1080} cy={random(`sy${i}`) * 1000} r={1 + random(`sr${i}`) * 2}
          fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin(f * 0.05 + i))} />
      ))}
    </svg>
    <Aurora t={f} />
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <PenguinDefs />
      <Penguin x={540} y={HORIZON + 220} s={2.4} dir={1} t={f} walk={0} glow />
      {[[330, 990, 0], [760, 930, 12], [600, 830, 24]].map(([x, y, d], i) => {
        const o = interpolate(f, [d + 5, d + 20], [0, 1], clamp);
        return <text key={i} x={x} y={y + Math.sin(f * 0.07 + i) * 14} fontSize={110 - i * 15} fontWeight={800} fontFamily={TITLE_FONT} fill={TEAL}
          textAnchor="middle" opacity={o} style={{filter: 'drop-shadow(0 0 16px rgba(94,224,200,0.9))'}}>?</text>;
      })}
    </svg>
  </AbsoluteFill>
);

const Heart: React.FC<{x: number; y: number; s: number; c: string; o: number}> = ({x, y, s, c, o}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill={c}
    d="M0,12 C-18,-2 -26,-14 -14,-24 C-6,-30 0,-24 0,-18 C0,-24 6,-30 14,-24 C26,-14 18,-2 0,12 Z" />
);

export const PViral: React.FC<V> = ({f, sc}) => (
  <AbsoluteFill>
    <Sky mood={sc.mood} t={f} sun={{x: 540, y: 1040, r: 90}} />
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      {Array.from({length: 26}).map((_, i) => {
        const start = random(`hs${i}`) * 100;
        const p = (f - start) / 90;
        if (p < 0 || p > 1) return null;
        const x = 80 + random(`hx${i}`) * 920 + Math.sin(p * 6 + i) * 30;
        const y = 1500 - p * 900;
        return <Heart key={i} x={x} y={y} s={1.2 + random(`hz${i}`) * 1.6} c={i % 3 ? '#ff5d7a' : GOLD} o={Math.sin(p * Math.PI) * 0.9} />;
      })}
      <Penguin x={540} y={HORIZON + 220} s={2.2} dir={1} t={f} walk={1} />
    </svg>
    <AbsoluteFill style={{top: 975, height: 'auto', alignItems: 'center'}}>
      <div style={{fontFamily: FONT, fontSize: 44, fontWeight: 800, color: '#fff', background: '#e8344e', borderRadius: 12, padding: '6px 22px',
        opacity: interpolate(f, [10, 20], [0, 1], clamp), transform: `scale(${interpolate(f, [10, 20], [0.6, 1], clamp)})`}}>▲ ट्रेंडिंग</div>
    </AbsoluteFill>
  </AbsoluteFill>
);

export const POutro: React.FC<V> = ({f, dur, sc}) => {
  const k = interpolate(f, [0, dur], [0, 1], {easing: Easing.out(Easing.quad)});
  const s = 1.6 - 1.2 * k, x = 420 + 220 * k, y = HORIZON + 215 - 175 * k;
  return (
    <AbsoluteFill>
      <Sky mood={sc.mood} t={f} sun={{x: 640, y: 1000, r: 110}} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Footprints x0={150} x1={x - 40 * s} y0={HORIZON + 260} y1={y} s0={1.6} s1={s} />
        <Penguin x={x} y={y} s={s} dir={1} t={f} walk={1} />
      </svg>
    </AbsoluteFill>
  );
};

export const PENGUIN_VISUALS: Record<string, React.FC<V>> = {
  p_hook: PHook, p_intro: PIntro, p_trek: PTrek, p_turn: PTurn, p_mystery: PMystery, p_viral: PViral, p_outro: POutro,
};
