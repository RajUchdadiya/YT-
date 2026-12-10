import React from 'react';
import {AbsoluteFill, interpolate, random, spring, Easing} from 'remotion';
import {FONT, TITLE_FONT, CREAM, GOLD, TEAL} from './Text';
import {BigNumber} from './FalconScenes';
import {Scene} from '../types';

// Bald eagle (hybrid video): real footage scenes get a transparent overlay from here (counters, shading);
// the DDT explainer and the eagle-vs-turkey face-off are fully animated. Original flat-vector art.
// Labels stay inside the phone safe zone (x 170-910, y 190-1490).
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080, H = 1920;

const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; op?: number; font?: string}> = ({x, y, text, size = 44, color = CREAM, op = 1, font = FONT}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} textAnchor="middle" fontFamily={font} opacity={op}
    style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.75)', strokeWidth: 8}}>{text}</text>
);

// ---------------------------------------------------------------- overlays on real footage
// Footage only (the Footage layer and its title shading come from Story.tsx).
export const EShade: React.FC<V> = () => null;

// A dark band behind the big count-up number so it reads on any picture.
const CountOverlay: React.FC<V> = ({f, dur, sc, fps}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,0.55) 40%, rgba(0,0,0,0.55) 56%, rgba(0,0,0,0) 64%)'}} />
    <BigNumber f={f} dur={dur} fps={fps} to={sc.counter?.to ?? 0} label={sc.counter?.label ?? ''} top={740} plus={false} locale="en-US" />
  </AbsoluteFill>
);
export const ECountLow = CountOverlay;
export const ECountHigh: React.FC<V> = (p) => <CountOverlay {...p} sc={{...p.sc, counter: {to: p.sc.counter?.to ?? 316700, label: p.sc.counter?.label ?? ''}}} />;

// ---------------------------------------------------------------- animated: how DDT broke the eggs
const Fish: React.FC<{x: number; y: number; s?: number; t: number; tox?: number; flip?: boolean}> = ({x, y, s = 1, t, tox = 0, flip}) => {
  const c = tox > 0.5 ? '#9ad84a' : '#c8d6e0';
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <polygon points={`-42,0 -70,${-22 + Math.sin(t * 0.4) * 6} -70,${22 + Math.sin(t * 0.4) * 6}`} fill={c} />
      <ellipse rx={50} ry={22} fill={c} />
      <circle cx={28} cy={-5} r={5} fill="#222" />
      {tox > 0.5 && <circle r={34} fill="#9ad84a" opacity={0.25} />}
    </g>
  );
};
const VectorEagle: React.FC<{x: number; y: number; s?: number; t: number; rot?: number; wing?: number}> = ({x, y, s = 1, t, rot = 0, wing}) => {
  const w = wing ?? Math.sin(t * 0.35);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <g transform={`scale(1 ${0.2 + 0.8 * w})`}><path d="M-20,-10 C-80,-120 -200,-150 -300,-130 C-220,-100 -150,-60 -80,0 Z" fill="#3a2418" /></g>
      <path d="M-120,0 C-60,-30 60,-34 120,-10 C110,14 40,30 -60,26 C-100,22 -120,14 -120,0 Z" fill="#4a2e1e" />
      <polygon points="-120,-6 -200,-26 -196,24 -120,14" fill="#ffffff" />
      <circle cx={128} cy={-14} r={30} fill="#ffffff" />
      <path d="M150,-22 L188,-10 Q192,4 176,6 L152,0 Z" fill="#f5c22a" />
      <circle cx={136} cy={-20} r={5} fill="#222" />
      <path d="M40,24 L60,52 M70,22 L90,50" stroke="#f5c22a" strokeWidth={9} strokeLinecap="round" />
      <g transform={`scale(1 ${0.2 + 0.8 * w})`}><path d="M20,-14 C-20,-140 -120,-190 -230,-190 C-160,-150 -100,-90 -40,-6 Z" fill="#5a3a26" /></g>
    </g>
  );
};
export const EDdt: React.FC<V> = ({f, dur}) => {
  const p = f / dur;
  const beat = p < 0.36 ? 0 : p < 0.6 ? 1 : 2;
  const surf = 1060;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="dsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1d4a86" /><stop offset="0.5" stopColor="#4f94cc" /><stop offset="1" stopColor="#bfe2f0" /></linearGradient>
          <linearGradient id="dwat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2f86a8" /><stop offset="1" stopColor="#0d3550" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#dsky)" />
        <path d={`M0,${surf} L0,${surf - 120} C200,${surf - 200} 380,${surf - 90} 560,${surf - 150} C760,${surf - 210} 900,${surf - 110} 1080,${surf - 140} L1080,${surf} Z`} fill="#2f6a40" />
        {beat < 2 && <>
          <rect y={surf} width={W} height={H - surf} fill="url(#dwat)" />
          {[0, 1, 2, 3].map(i => <Fish key={i} x={(f * (2 + i * 0.4) + i * 300) % 1250 - 80} y={1200 + i * 70} s={0.8} t={f + i * 7} tox={beat === 0 ? interpolate(p, [0.12 + i * 0.04, 0.2 + i * 0.04], [0, 1], clamp) : 1} />)}
        </>}
        {beat === 0 && Array.from({length: 18}).map((_, i) => {
          const y = ((f * 9 + random(`dy${i}`) * 700) % 760) + 380;
          return y < surf + 40 ? <g key={i}><path d={`M${170 + random(`dx${i}`) * 740},${y} q-10,18 0,26 q10,-8 0,-26`} fill="#9ad84a" /></g> : null;
        })}
        {beat === 0 && <Label x={540} y={820} text="DDT" size={110} color="#b6f05a" font={TITLE_FONT} op={interpolate(p, [0.03, 0.08], [0, 1], clamp)} />}
        {beat === 1 && (() => {
          const k = (p - 0.36) / 0.24;
          const x = interpolate(k, [0, 1], [-150, 1150]);
          const y = surf - 60 + Math.sin(k * Math.PI) * 120;
          return <>
            <VectorEagle x={x} y={y} s={1.1} t={f} rot={interpolate(k, [0, 0.5, 1], [20, 0, -20])} />
            {k > 0.5 && <g transform={`translate(${x + 60} ${y + 70})`}><Fish x={0} y={0} s={0.7} t={f} tox={1} /></g>}
          </>;
        })()}
        {beat === 2 && (() => {
          const k = (p - 0.6) / 0.4;
          const crack = interpolate(k, [0.15, 0.7], [0, 1], clamp);
          const split = interpolate(k, [0.7, 0.85], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
          return <>
            <rect y={surf} width={W} height={H - surf} fill="#6a4a2a" />
            <ellipse cx={540} cy={1240} rx={330} ry={90} fill="#5a3a1e" />
            {Array.from({length: 24}).map((_, i) => <path key={i} d={`M${240 + i * 25},${1200 + (i % 3) * 20} q${40},-${30 + (i % 4) * 10} ${90},0`} stroke="#8a6232" strokeWidth={9} fill="none" />)}
            <g transform={`translate(${540 - split * 60} 1080) rotate(${-split * 20})`}>
              <path d="M0,-170 C-110,-170 -130,40 -120,80 C-100,150 -30,170 0,170 L0,-170 Z" fill="#f4f0e6" />
            </g>
            <g transform={`translate(${540 + split * 60} 1080) rotate(${split * 20})`}>
              <path d="M0,-170 C110,-170 130,40 120,80 C100,150 30,170 0,170 L0,-170 Z" fill="#e8e2d4" />
            </g>
            <path d={`M540,${910} L520,${910 + 90 * crack} L565,${910 + 170 * crack} L525,${910 + 260 * crack} L550,${910 + 340 * crack}`} stroke="#5a4a3a" strokeWidth={7} fill="none" opacity={crack > 0 && split < 0.1 ? 1 : 0} />
            <Label x={540} y={1440} text="SHELL TOO THIN" size={52} color="#ffb4a8" op={interpolate(k, [0.3, 0.45], [0, 1], clamp)} />
          </>;
        })()}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- animated: eagle vs turkey face-off
const EagleHead: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 0.08) * 6}) scale(${s})`}>
    <path d="M-120,200 C-130,80 -90,20 -40,0 L60,0 C110,30 130,110 120,200 Z" fill="#4a2e1e" />
    <path d="M-80,30 C-90,-60 -40,-120 30,-120 C90,-120 120,-70 120,-20 C120,20 90,40 60,50 C20,60 -50,60 -80,30 Z" fill="#ffffff" />
    <path d="M90,-40 C150,-40 180,-10 170,30 C160,50 140,50 130,30 C120,10 100,0 90,0 Z" fill="#f5c22a" />
    <circle cx={60} cy={-50} r={12} fill="#6a4a12" /><circle cx={62} cy={-52} r={6} fill="#111" />
    <path d="M30,-74 L84,-64" stroke="#d8d0c0" strokeWidth={7} strokeLinecap="round" />
  </g>
);
const Turkey: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 0.09 + 1) * 6}) scale(${s})`}>
    {Array.from({length: 9}).map((_, i) => {
      const a = Math.PI * (1.05 + i * 0.1);
      return <g key={i} transform={`rotate(${(a * 180) / Math.PI + 90})`}>
        <path d="M-26,0 C-34,-120 -20,-200 0,-220 C20,-200 34,-120 26,0 Z" fill={i % 2 ? '#8a5a2a' : '#6a3e1a'} />
        <path d="M-22,-170 C-14,-200 14,-200 22,-170" stroke="#e8d0a0" strokeWidth={10} fill="none" />
      </g>;
    })}
    <ellipse cx={0} cy={40} rx={110} ry={120} fill="#3e2a1a" />
    <path d="M-60,-10 C-40,-60 -20,-100 10,-130" stroke="#3e2a1a" strokeWidth={50} strokeLinecap="round" fill="none" />
    <circle cx={20} cy={-150} r={38} fill="#8fb4e0" />
    <path d="M40,-140 L74,-130 L44,-120 Z" fill="#e8c27a" />
    <path d="M52,-122 C70,-100 66,-70 50,-60 C40,-80 40,-100 52,-122 Z" fill="#d8322a" />
    <circle cx={28} cy={-158} r={6} fill="#111" />
  </g>
);
export const EVersus: React.FC<V> = ({f, fps}) => {
  const inL = spring({frame: f - 2, fps, config: {damping: 12}});
  const inR = spring({frame: f - 8, fps, config: {damping: 12}});
  const vs = spring({frame: f - 14, fps, config: {damping: 8}});
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <polygon points={`0,0 620,0 460,${H} 0,${H}`} fill="#1f4a8a" />
        <polygon points={`620,0 ${W},0 ${W},${H} 460,${H}`} fill="#b8582a" />
        <polygon points={`600,0 640,0 480,${H} 440,${H}`} fill="#f6e9cc" />
        <g transform={`translate(${(1 - inL) * -500} 0)`}><EagleHead x={330} y={990} s={1.2} t={f} /></g>
        <g transform={`translate(${(1 - inR) * 500} 0)`}><Turkey x={760} y={1080} s={1.0} t={f} /></g>
        <Label x={330} y={1345} text="EAGLE" size={58} color={TEAL} font={TITLE_FONT} op={inL} />
        <Label x={760} y={1345} text="TURKEY" size={58} color={GOLD} font={TITLE_FONT} op={inR} />
        <g transform={`translate(545 880) scale(${vs})`}>
          <circle r={86} fill="#141414" stroke={CREAM} strokeWidth={8} />
          <text y={30} fontSize={86} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill={CREAM}>VS</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const EAGLE_VISUALS: Record<string, React.FC<V>> = {
  e_shade: EShade, e_count_low: ECountLow, e_count_high: ECountHigh, e_ddt: EDdt, e_versus: EVersus,
};
