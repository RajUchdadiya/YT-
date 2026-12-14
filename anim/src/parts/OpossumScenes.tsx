import React from 'react';
import {AbsoluteFill, interpolate, random, spring, Easing} from 'remotion';
import {FONT, TITLE_FONT, CREAM, GOLD, TEAL} from './Text';
import {Scene} from '../types';

// The opossum tick myth (hybrid video, English). Real opossum photos (no free video exists) and real
// rattlesnake footage; the 2009 lab cage, the 32 stomachs, the venom-grabbing blood protein, playing dead
// and the opossum-vs-rattlesnake face-off are original flat-vector animation. Labels inside x 170-910, y 190-1370.
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080, H = 1920;
const RED = '#ff4a3d', GREEN = '#7be05a', VENOM = '#9be03a';
const uid = () => React.useId().replace(/:/g, '');

const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; op?: number; font?: string}> = ({x, y, text, size = 44, color = CREAM, op = 1, font = FONT}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} textAnchor="middle" fontFamily={font} opacity={op}
    style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.8)', strokeWidth: 9}}>{text}</text>
);

// a tick, centre (0,0), ~40 px
const Tick: React.FC<{x: number; y: number; s?: number; t: number; rot?: number; op?: number}> = ({x, y, s = 1, t, rot = 0, op = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={op}>
    {[-1, 1].map(side => [0, 1, 2, 3].map(k => (
      <path key={`${side}${k}`} d={`M${side * 8},${-6 + k * 6} L${side * (22 + Math.sin(t * 0.6 + k) * 3)},${-14 + k * 10}`} stroke="#3a2210" strokeWidth={3} strokeLinecap="round" />
    )))}
    <ellipse cy={4} rx={14} ry={18} fill="#6a3a1a" />
    <ellipse cy={-2} rx={9} ry={9} fill="#2a1408" />
    <ellipse cy={-18} rx={5} ry={6} fill="#2a1408" />
  </g>
);

// ---------------------------------------------------------------- the Virginia opossum, side view facing right, feet at (0,0)
export const Opossum: React.FC<{t: number; s?: number; x?: number; y?: number; flip?: boolean; hiss?: number; dead?: number; walk?: number}> =
  ({t, s = 1, x = 0, y = 0, flip, hiss = 0, dead = 0, walk = 0}) => {
  const id = uid();
  const breathe = dead > 0.5 ? 0 : Math.sin(t * 0.1) * 3;
  const st = Math.sin(t * 0.35) * 14 * walk;
  const roll = dead * 160;   // flops over onto its side/back
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <defs>
        <radialGradient id={`ob${id}`} cx="0.45" cy="0.3" r="0.8"><stop offset="0" stopColor="#d8d4cc" /><stop offset="0.6" stopColor="#9a958c" /><stop offset="1" stopColor="#5e5a54" /></radialGradient>
      </defs>
      <g transform={`translate(0 ${-dead * 40}) rotate(${roll} 0 -110)`}>
        {/* naked pink tail */}
        <path d={`M-150,-110 C-260,-90 ${-320 + st},-10 -380,-40 C-420,-60 -400,-110 -360,-100`} stroke="#e6a9a4" strokeWidth={18} fill="none" strokeLinecap="round" />
        <path d="M-150,-110 C-200,-104 -230,-90 -260,-70" stroke="#2a2622" strokeWidth={20} fill="none" strokeLinecap="round" />
        {/* legs: black stockings, pink feet */}
        {[[-110, st], [-60, -st], [60, -st], [110, st]].map(([lx, sw], i) => (
          <g key={i}>
            <path d={`M${lx},-90 L${lx + sw},-12`} stroke="#1c1a18" strokeWidth={26} strokeLinecap="round" />
            <ellipse cx={lx + sw + 10} cy={-6} rx={20} ry={9} fill="#f0c0b8" />
          </g>
        ))}
        {/* body */}
        <ellipse cx={0} cy={-140 + breathe} rx={170} ry={92} fill={`url(#ob${id})`} />
        {Array.from({length: 16}).map((_, i) => (
          <path key={i} d={`M${-150 + i * 18},${-210 + Math.abs(i - 8) * 4} l${6},${-14}`} stroke="#eeeae2" strokeWidth={3} opacity={0.7} />
        ))}
        <path d="M-150,-200 C-60,-240 80,-238 150,-196" stroke="#fff3d8" strokeWidth={6} fill="none" opacity={0.6} strokeLinecap="round" />
        {/* head: white face, long pink snout, black ears */}
        <g transform={`translate(150 ${-160 + breathe})`}>
          <ellipse cx={-10} cy={-70} rx={30} ry={36} fill="#151312" transform="rotate(-20 -10 -70)" />
          <ellipse cx={-8} cy={-70} rx={16} ry={20} fill="#e3a0a0" transform="rotate(-20 -8 -70)" opacity={0.7} />
          <path d="M-50,-30 C-30,-70 40,-66 80,-30 C120,-12 150,0 160,14 C150,28 120,30 80,28 C30,40 -40,30 -50,-30 Z" fill="#f4f1ea" />
          <ellipse cx={162} cy={14} rx={12} ry={10} fill="#e88a94" />
          {/* mouth: closed line or hiss with 50 teeth */}
          {hiss > 0.1
            ? <g>
                <path d={`M40,20 L150,18 L140,${30 + 40 * hiss} L40,${30 + 20 * hiss} Z`} fill="#7a1e28" />
                {Array.from({length: 9}).map((_, k) => <polygon key={k} points={`${50 + k * 11},20 ${55 + k * 11},32 ${60 + k * 11},20`} fill="#fff" />)}
                {Array.from({length: 8}).map((_, k) => <polygon key={k} points={`${55 + k * 11},${30 + 22 * hiss} ${60 + k * 11},${18 + 22 * hiss} ${65 + k * 11},${30 + 22 * hiss}`} fill="#fff" />)}
              </g>
            : <path d="M40,22 C80,30 120,28 150,20" stroke="#7a6a64" strokeWidth={4} fill="none" />}
          {dead > 0.6
            ? <g><path d="M48,-26 l22,22 M70,-26 l-22,22" stroke="#111" strokeWidth={7} strokeLinecap="round" />
                <path d="M120,28 C124,52 138,60 146,46 C150,38 144,30 136,28 Z" fill="#ff7a8a" /></g>
            : <g><circle cx={60} cy={-16} r={11} fill="#111" /><circle cx={64} cy={-20} r={4} fill="#fff" /></g>}
          {Array.from({length: 4}).map((_, k) => <path key={k} d={`M${120 + k * 6},10 l${30 + k * 4},${-8 + k * 8}`} stroke="#bbb" strokeWidth={2} />)}
        </g>
      </g>
    </g>
  );
};

// a coiled rattlesnake, centre of the coil at (0,0), head up and facing left
const Rattler: React.FC<{t: number; s?: number; strike?: number}> = ({t, s = 1, strike = 0}) => {
  const rattle = Math.sin(t * 2.4) * 6;
  return (
    <g transform={`scale(${s})`}>
      <ellipse cy={60} rx={190} ry={60} fill="#8a6a3a" />
      <ellipse cy={20} rx={160} ry={52} fill="#a8844a" />
      <ellipse cy={-16} rx={120} ry={44} fill="#8a6a3a" />
      {Array.from({length: 14}).map((_, i) => <path key={i} d={`M${-170 + i * 26},${50 - Math.abs(i - 7) * 2} l12,-14 l12,14 l-12,14 Z`} fill="#4a3418" opacity={0.85} />)}
      {/* rattle */}
      <g transform={`translate(${170 + rattle} 40) rotate(${rattle * 2})`}>
        {[0, 1, 2, 3].map(k => <ellipse key={k} cx={k * 16} rx={12} ry={16 - k * 2} fill="#d8c090" stroke="#8a7044" strokeWidth={3} />)}
      </g>
      {/* neck + head */}
      <path d={`M-40,-40 C-60,-120 ${-40 - strike * 120},-190 ${-90 - strike * 200},${-200 + strike * 40}`} stroke="#a8844a" strokeWidth={46} fill="none" strokeLinecap="round" />
      <g transform={`translate(${-110 - strike * 200} ${-205 + strike * 40})`}>
        <path d="M60,-30 C20,-50 -50,-40 -70,0 C-50,30 20,40 60,24 Z" fill="#9a7a42" />
        <circle cx={-20} cy={-12} r={8} fill="#f0d040" /><rect x={-22} y={-20} width={4} height={16} fill="#111" />
        <path d="M-70,6 L-104,2 M-104,2 l-12,-8 M-104,2 l-12,8" stroke="#d03040" strokeWidth={4} strokeLinecap="round" opacity={Math.sin(t * 0.6) > 0 ? 1 : 0} />
      </g>
    </g>
  );
};

// sunny woodland floor: sky, misty trunks, ferns, leaf litter
const Woods: React.FC<{t: number; ground?: number}> = ({t, ground = 1260}) => {
  const id = uid();
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <linearGradient id={`ws${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4f8fc0" /><stop offset="0.5" stopColor="#a9d6c8" /><stop offset="1" stopColor="#f3e3b0" /></linearGradient>
        <linearGradient id={`wg${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9a7a3a" /><stop offset="1" stopColor="#5a3e1c" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#ws${id})`} />
      {[0, 1, 2, 3].map(i => <polygon key={i} points={`${700 + i * 60},300 ${120 + i * 240},${H} ${230 + i * 240},${H}`} fill="#fff4c8" opacity={0.1 + 0.04 * Math.sin(t * 0.04 + i)} />)}
      {[[90, 90, 0.35], [300, 60, 0.45], [620, 80, 0.4], [930, 100, 0.35]].map(([x, w, o], i) => <rect key={i} x={x - w / 2} y={300} width={w} height={ground} fill="#4a5a48" opacity={o} />)}
      {[[200, 150], [860, 190]].map(([x, w], i) => (
        <g key={i}><rect x={x - w / 2} y={200} width={w} height={ground} fill="#5a3e26" /><rect x={x - w / 2} y={200} width={14} height={ground} fill="#ffd9a0" opacity={0.35} /></g>
      ))}
      <rect y={ground} width={W} height={H - ground} fill={`url(#wg${id})`} />
      {Array.from({length: 40}).map((_, i) => (
        <ellipse key={i} cx={random(`lx${i}`) * W} cy={ground + 10 + random(`ly${i}`) * 300} rx={14} ry={7} transform={`rotate(${random(`lr${i}`) * 180} ${random(`lx${i}`) * W} ${ground + 10 + random(`ly${i}`) * 300})`}
          fill={['#c8642a', '#e0a040', '#8a4a20'][i % 3]} opacity={0.85} />
      ))}
      {[60, 980].map((x, i) => Array.from({length: 7}).map((_, k) => (
        <path key={`${i}${k}`} d={`M${x},${ground + 40} Q${x + (k - 3) * 40},${ground - 160} ${x + (k - 3) * 70 + Math.sin(t * 0.05 + k) * 6},${ground - 220 + Math.abs(k - 3) * 30}`} stroke="#3f8a3a" strokeWidth={14} fill="none" strokeLinecap="round" />
      )))}
    </svg>
  );
};

// ---------------------------------------------------------------- 1. hook overlay on the real opossum: ticks crawl in, MYTH stamp
export const OpMyth: React.FC<V> = ({f, fps}) => {
  const stamp = spring({frame: f - 26, fps, config: {damping: 10, mass: 0.6}});
  const ticks = Array.from({length: 14}).map((_, i) => {
    const side = i % 2 ? 1 : -1;
    const y0 = 700 + random(`ty${i}`) * 700;
    const x = side < 0 ? -40 + f * (4 + random(`tv${i}`) * 3) : W + 40 - f * (4 + random(`tv${i}`) * 3);
    return {x: side < 0 ? Math.min(x, 300) : Math.max(x, 780), y: y0, rot: side < 0 ? 90 : -90};
  });
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {ticks.map((k, i) => <Tick key={i} x={k.x} y={k.y} s={1.6} t={f + i * 3} rot={k.rot} op={f > 26 ? Math.max(0, 1 - (f - 26) / 10) : 1} />)}
        {f > 24 && (
          <g transform={`translate(560 790) rotate(-12) scale(${2.2 - 1.2 * stamp})`} opacity={Math.min(1, stamp * 1.5)}>
            <rect x={-230} y={-90} width={460} height={180} rx={24} fill="rgba(0,0,0,0.25)" stroke={RED} strokeWidth={16} />
            <text y={50} textAnchor="middle" fontSize={140} fontWeight={800} fontFamily={TITLE_FONT} fill={RED} letterSpacing={10}>MYTH</text>
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2. where the number came from: a 2009 lab cage, then it went viral
export const OpLab: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const viral = interpolate(p, [0.52, 0.6], [0, 1], clamp);
  const phones = Math.floor(interpolate(p, [0.55, 0.95], [1, 9], clamp));
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #2c5a78 0%, #4f86a8 55%, #8ab8d0 100%)'}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {Array.from({length: 12}).map((_, i) => <line key={i} x1={i * 100} y1={600} x2={i * 100} y2={1260} stroke="#6f9cbc" strokeWidth={3} />)}
        <rect x={0} y={1260} width={W} height={H - 1260} fill="#2a4458" />
        {viral < 1 && (
          <g opacity={1 - viral}>
            {/* cage on a lab bench */}
            <rect x={140} y={1180} width={800} height={30} rx={8} fill="#5a6a78" />
            <rect x={210} y={760} width={660} height={420} rx={20} fill="rgba(255,255,255,0.12)" stroke="#d8e4ec" strokeWidth={8} />
            {Array.from({length: 13}).map((_, i) => <line key={i} x1={240 + i * 50} y1={766} x2={240 + i * 50} y2={1176} stroke="#d8e4ec" strokeWidth={5} opacity={0.8} />)}
            <Opossum t={f} x={560} y={1150} s={1.05} />
            {/* ticks drop onto a tray below the mesh, and a counter adds them up */}
            {Array.from({length: 10}).map((_, i) => {
              const tt = (f * 3 + i * 23) % 90;
              return <Tick key={i} x={300 + (i * 61) % 480} y={1000 + tt * 2} s={0.7} t={f} op={tt < 80 ? 1 : 0} />;
            })}
            <Label x={540} y={700} text="LAB TEST, 2009" size={56} color={GOLD} font={TITLE_FONT} />
          </g>
        )}
        {viral > 0 && (
          <g opacity={viral}>
            {Array.from({length: phones}).map((_, i) => {
              const col = i % 3, row = Math.floor(i / 3);
              const sp = spring({frame: f - dur * 0.55 - i * 3, fps, config: {damping: 11}});
              return (
                <g key={i} transform={`translate(${290 + col * 250} ${770 + row * 230}) scale(${sp})`}>
                  <rect x={-90} y={-100} width={180} height={200} rx={22} fill="#1c2230" stroke="#3a4560" strokeWidth={5} />
                  <rect x={-74} y={-80} width={148} height={130} rx={10} fill="#f6efe0" />
                  <text y={-10} textAnchor="middle" fontSize={40} fontWeight={800} fontFamily={TITLE_FONT} fill={RED}>5,000</text>
                  <text y={30} textAnchor="middle" fontSize={26} fontWeight={800} fontFamily={FONT} fill="#1c2230">TICKS!</text>
                  <path d="M-30,72 C-30,62 -16,58 -10,68 C-4,58 10,62 10,72 C10,82 -10,92 -10,92 C-10,92 -30,82 -30,72 Z" fill={RED} />
                  <path d="M30,64 L56,76 L30,88 Z" fill={TEAL} />
                </g>
              );
            })}
            <Label x={540} y={1300} text="WENT VIRAL" size={60} color={GOLD} font={TITLE_FONT} />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. 2021: 32 wild opossum stomachs checked, zero ticks
export const OpStomach: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const shown = Math.floor(interpolate(p, [0.03, 0.4], [0, 32], clamp));
  const scan = interpolate(p, [0.4, 0.72], [0, 1], clamp);
  const zero = spring({frame: f - dur * 0.72, fps, config: {damping: 8}});
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #2a4a6a 0%, #13233a 75%)'}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {Array.from({length: 32}).map((_, i) => {
          const col = i % 8, row = Math.floor(i / 8);
          const x = 222 + col * 91, y = 720 + row * 120;
          const checked = scan * 32 > i;
          return i < shown ? (
            <g key={i} transform={`translate(${x} ${y})`} opacity={p > 0.72 ? 0.35 : 1}>
              <path d="M-18,-30 C-30,-30 -36,-10 -30,6 C-24,26 10,34 28,20 C40,10 36,-10 22,-8 C10,-6 6,-14 4,-24 C2,-34 -8,-34 -18,-30 Z" fill="#e88a8a" stroke="#fff" strokeWidth={3} />
              {checked && <path d="M-14,2 L-4,12 L16,-10" stroke={GREEN} strokeWidth={7} fill="none" strokeLinecap="round" />}
            </g>
          ) : null;
        })}
        {scan > 0 && scan < 1 && (
          <g transform={`translate(${222 + (Math.floor(scan * 32) % 8) * 91} ${720 + Math.floor(scan * 32 / 8) * 120})`}>
            <circle r={58} fill="rgba(160,220,255,0.25)" stroke={CREAM} strokeWidth={8} />
            <path d="M40,40 L90,90" stroke={CREAM} strokeWidth={16} strokeLinecap="round" />
          </g>
        )}
        {p < 0.72 && <Label x={540} y={1290} text={`${shown} STOMACHS`} size={60} color={CREAM} font={TITLE_FONT} />}
        {p >= 0.72 && (
          <g transform={`translate(540 980) scale(${zero})`}>
            <text y={60} textAnchor="middle" fontSize={260} fontWeight={800} fontFamily={TITLE_FONT} fill={GOLD}
              style={{filter: 'drop-shadow(0 0 30px rgba(245,185,66,0.8))'}}>0</text>
            <Label x={0} y={170} text="TICKS FOUND" size={64} color={CREAM} font={TITLE_FONT} />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. overlay on the real rattlesnake: venom drops bounce off a shield
export const OpShield: React.FC<V> = ({f, fps}) => {
  const sh = spring({frame: f - 10, fps, config: {damping: 12}});
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(540 1050) scale(${sh})`}>
          <path d="M0,-200 C80,-170 150,-160 170,-150 C170,0 120,120 0,200 C-120,120 -170,0 -170,-150 C-150,-160 -80,-170 0,-200 Z"
            fill="rgba(94,224,200,0.18)" stroke={TEAL} strokeWidth={12} style={{filter: `drop-shadow(0 0 ${20 + 10 * Math.sin(f * 0.3)}px ${TEAL})`}} />
          <path d="M-60,0 L-14,46 L70,-50" stroke={TEAL} strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {Array.from({length: 6}).map((_, i) => {
          const tt = (f * 1.4 + i * 14) % 60;
          const a = -0.6 + i * 0.25;
          const d = tt < 30 ? 520 - tt * 11 : 190 + (tt - 30) * 12;
          return <ellipse key={i} cx={540 + Math.cos(a + (tt > 30 ? 0.5 : 0)) * d * (i % 2 ? 1 : -1)} cy={1050 - Math.sin(a) * d * 0.4 - 200 + i * 60} rx={16} ry={22} fill={VENOM} opacity={0.9} style={{filter: `drop-shadow(0 0 10px ${VENOM})`}} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. inside the blood: a protein grabs the venom; antivenom research
export const OpBlood: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const grab = interpolate(p, [0.2, 0.5], [0, 1], clamp);
  const lab = interpolate(p, [0.6, 0.7], [0, 1], clamp);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #8a1a22 0%, #3a060c 80%)'}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {/* the vessel walls */}
        <path d="M0,660 C300,620 780,700 1080,640 L1080,560 L0,560 Z" fill="#5a0a14" />
        <path d="M0,1340 C300,1380 780,1300 1080,1360 L1080,1500 L0,1500 Z" fill="#5a0a14" />
        {Array.from({length: 16}).map((_, i) => {
          const x = ((random(`bx${i}`) * 1300 + f * (5 + random(`bv${i}`) * 3)) % 1300) - 110;
          const y = 720 + random(`by${i}`) * 580;
          return <g key={i} transform={`translate(${x} ${y}) rotate(${f + i * 20})`} opacity={1 - lab * 0.7}><ellipse rx={44} ry={30} fill="#d8303c" /><ellipse rx={22} ry={12} fill="#a01826" /></g>;
        })}
        {lab < 1 && [0, 1, 2].map(i => {
          const vx = 260 + i * 280, vy = 860 + (i % 2) * 260;
          const caught = grab > i / 3 + 0.1;
          const k = Math.min(1, Math.max(0, (grab - i / 3) * 3));
          return (
            <g key={i} opacity={1 - lab}>
              {/* spiky venom molecule: green, then grey and shrunk once caught */}
              <g transform={`translate(${vx} ${vy}) rotate(${f * 2}) scale(${1 - 0.4 * k})`}>
                {Array.from({length: 8}).map((_, s) => <polygon key={s} points="-10,0 0,-56 10,0" transform={`rotate(${s * 45})`} fill={caught ? '#e8e8e8' : VENOM} />)}
                <circle r={30} fill={caught ? '#b8b8b8' : '#5aa020'} />
              </g>
              {/* the gold protein closes in like a claw */}
              <g transform={`translate(${vx - 150 + 90 * k} ${vy})`}>
                <path d={`M0,0 L60,${-40 + 20 * k} M0,0 L60,${40 - 20 * k}`} stroke={GOLD} strokeWidth={18} strokeLinecap="round" />
                <path d="M0,0 L-60,0" stroke={GOLD} strokeWidth={18} strokeLinecap="round" />
                <circle r={16} fill={GOLD} style={{filter: 'drop-shadow(0 0 12px #f5b942)'}} />
              </g>
            </g>
          );
        })}
        {lab < 0.5 && <Label x={540} y={1290} text={grab > 0.5 ? 'VENOM SHUT DOWN' : 'BLOOD PROTEIN'} size={54} color={grab > 0.5 ? GREEN : GOLD} font={TITLE_FONT} />}
        {lab > 0 && (
          <g opacity={lab} transform={`translate(540 1000) scale(${0.8 + 0.2 * lab})`}>
            <rect x={-70} y={-220} width={140} height={360} rx={70} fill="rgba(255,255,255,0.2)" stroke={CREAM} strokeWidth={10} />
            <rect x={-56} y={-20} width={112} height={146} rx={56} fill={GOLD} opacity={0.85} style={{filter: 'drop-shadow(0 0 30px #f5b942)'}} />
            <rect x={-90} y={-250} width={180} height={40} rx={14} fill={CREAM} />
            <Label x={0} y={260} text="ANTIVENOM?" size={64} color={GOLD} font={TITLE_FONT} />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. playing possum: a fox shows up, it flops over for hours
export const OpDead: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const fox = interpolate(p, [0.05, 0.3], [1300, 820], {...clamp, easing: Easing.out(Easing.quad)});
  const flop = interpolate(p, [0.3, 0.42], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.6))});
  const clock = interpolate(p, [0.5, 1], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Woods t={f} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Opossum t={f} x={380} y={1300} s={1.05} dead={flop} hiss={p < 0.3 ? Math.abs(Math.sin(f * 0.3)) : 0} />
        {/* a red fox sniffing from the right */}
        <g transform={`translate(${fox} 1300)`}>
          <path d="M120,-120 C200,-140 260,-60 230,-40 C200,-30 170,-80 120,-90 Z" fill="#d8682a" />
          <path d="M230,-40 C250,-30 262,-50 250,-62" fill="#f4efe6" />
          <ellipse cx={40} cy={-120} rx={110} ry={60} fill="#d8682a" />
          {[-30, 10, 70, 110].map(x => <rect key={x} x={x} y={-80} width={20} height={80} rx={8} fill="#2a1a12" />)}
          <g transform="translate(-60 -170)">
            <polygon points="-10,-50 10,-100 30,-46" fill="#b84e1c" /><polygon points="30,-50 60,-96 66,-40" fill="#b84e1c" />
            <path d="M-80,10 C-40,-30 40,-50 70,-20 C80,10 40,40 0,40 C-40,40 -70,30 -80,10 Z" fill="#d8682a" />
            <path d="M-80,10 C-50,20 -20,34 0,40 C-30,44 -70,30 -80,10 Z" fill="#f4efe6" />
            <circle cx={-84} cy={10} r={9} fill="#111" /><circle cx={-10} cy={-6} r={8} fill="#111" />
          </g>
        </g>
        {flop > 0.6 && [0, 1, 2].map(i => (
          <path key={i} d={`M${300 + i * 70},${1120 - ((f * 2 + i * 30) % 90)} q16,-20 0,-40 q-16,-20 0,-40`} stroke={GREEN} strokeWidth={7} fill="none" opacity={0.7} />
        ))}
        {clock > 0 && (
          <g transform="translate(720 760)" opacity={Math.min(1, clock * 4)}>
            <circle r={110} fill={CREAM} stroke="#2a2a2a" strokeWidth={12} />
            <line x1={0} y1={0} x2={0} y2={-80} stroke="#2a2a2a" strokeWidth={10} strokeLinecap="round" transform={`rotate(${clock * 1440})`} />
            <line x1={0} y1={0} x2={50} y2={0} stroke={RED} strokeWidth={12} strokeLinecap="round" transform={`rotate(${clock * 120 - 90})`} />
            <circle r={12} fill="#2a2a2a" />
            <Label x={0} y={180} text="FOR HOURS" size={58} color={GOLD} font={TITLE_FONT} />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7. outro: opossum vs rattlesnake
export const OpVersus: React.FC<V> = ({f, fps}) => {
  const inL = spring({frame: f - 2, fps, config: {damping: 12}});
  const inR = spring({frame: f - 8, fps, config: {damping: 12}});
  const vs = spring({frame: f - 14, fps, config: {damping: 8}});
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <polygon points={`0,0 620,0 460,${H} 0,${H}`} fill="#3a4a5a" />
        <polygon points={`620,0 ${W},0 ${W},${H} 460,${H}`} fill="#6a4a1a" />
        <polygon points={`600,0 640,0 480,${H} 440,${H}`} fill={CREAM} />
        <g transform={`translate(${(1 - inL) * -600} 0)`}><Opossum t={f} x={250} y={1210} s={0.82} hiss={Math.abs(Math.sin(f * 0.15))} /></g>
        <g transform={`translate(${(1 - inR) * 600} 0) translate(800 1110)`}><Rattler t={f} s={1.0} /></g>
        <Label x={320} y={1300} text="OPOSSUM" size={56} color={TEAL} font={TITLE_FONT} op={inL} />
        <Label x={780} y={1300} text="RATTLER" size={56} color={GOLD} font={TITLE_FONT} op={inR} />
        <g transform={`translate(545 820) scale(${vs})`}>
          <circle r={86} fill="#141414" stroke={CREAM} strokeWidth={8} />
          <text y={30} fontSize={86} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill={CREAM}>VS</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const OPOSSUM_VISUALS: Record<string, React.FC<V>> = {
  op_myth: OpMyth, op_lab: OpLab, op_stomach: OpStomach, op_shield: OpShield, op_blood: OpBlood, op_dead: OpDead, op_versus: OpVersus,
};
