import React from 'react';
import {AbsoluteFill, interpolate, random, spring, Easing} from 'remotion';
import {FONT, TITLE_FONT, CREAM, GOLD, TEAL} from './Text';
import {Scene} from '../types';

// Deep-sea scenes for the octopus-mother story (Graneledone boreopacifica, MBARI 2007-2011).
// All art is original flat vector drawn here.
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080, H = 1920;

const mix = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, k))).toString(16).padStart(2, '0')).join('');
};

// ---------------------------------------------------------------- background
export const Deep: React.FC<{t: number; light?: number; rock?: boolean; walls?: boolean}> = ({t, light = 1, rock = true, walls = true}) => (
  <AbsoluteFill>
    <svg width={W} height={H}>
      <defs>
        <linearGradient id="dsea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d4660" />
          <stop offset="0.35" stopColor="#082c40" />
          <stop offset="0.75" stopColor="#041722" />
          <stop offset="1" stopColor="#020b12" />
        </linearGradient>
        <linearGradient id="dray" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9fe8ff" stopOpacity={0.5} />
          <stop offset="1" stopColor="#9fe8ff" stopOpacity={0} />
        </linearGradient>
        <linearGradient id="drock" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b4654" />
          <stop offset="1" stopColor="#0b1820" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#dsea)" />
      <g style={{filter: 'blur(18px)'}} opacity={0.55 * light}>
        {[[180, 0.16], [430, 0.1], [700, 0.14], [930, 0.09]].map(([x, w], i) => (
          <polygon key={i} points={`${x - 40},0 ${x + 40},0 ${x + 160 + i * 30},${1500} ${x - 120 + i * 20},${1500}`}
            fill="url(#dray)" opacity={0.5 + 0.5 * Math.sin(t * 0.04 + i * 1.7) * w * 5} />
        ))}
      </g>
      {walls && (
        <>
          <path d="M0,620 C90,700 60,860 130,980 C190,1090 120,1250 170,1400 L0,1400 Z" fill="#06151e" />
          <path d="M1080,560 C980,660 1010,820 950,940 C900,1060 960,1220 910,1400 L1080,1400 Z" fill="#06151e" />
        </>
      )}
      {rock && (
        <>
          <path d="M0,1330 C160,1270 330,1300 470,1285 C640,1265 820,1300 1080,1260 L1080,1920 L0,1920 Z" fill="url(#drock)" />
          <path d="M0,1330 C160,1270 330,1300 470,1285 C640,1265 820,1300 1080,1260" stroke="#4d7384" strokeWidth={4} fill="none" opacity={0.6} />
          {Array.from({length: 18}).map((_, i) => (
            <ellipse key={i} cx={random(`rk${i}`) * W} cy={1350 + random(`rky${i}`) * 520} rx={20 + random(`rkr${i}`) * 70}
              ry={8 + random(`rkq${i}`) * 20} fill="#0a1a22" opacity={0.6} />
          ))}
          {/* deep-sea corals and sponges */}
          {[[90, 1318, 1], [990, 1272, 0.8], [880, 1290, 0.6]].map(([x, y, s], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${s})`} stroke={i % 2 ? '#e7a0b8' : '#f1d9b0'} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.75}>
              <path d={`M0,0 Q${-10 + Math.sin(t * 0.03 + i) * 6},-60 -30,-110`} />
              <path d={`M0,0 Q${12 + Math.sin(t * 0.03 + i + 1) * 6},-70 26,-130`} />
              <path d="M-12,-55 Q-40,-70 -55,-95" /><path d="M14,-65 Q40,-80 50,-110" />
            </g>
          ))}
        </>
      )}
    </svg>
  </AbsoluteFill>
);

// ---------------------------------------------------------------- octopus
const armPath = (ox: number, oy: number, theta: number, L: number, w0: number, t: number, k: number, curl: number, wave: number) => {
  const N = 18, seg = L / N;
  const pts: [number, number, number][] = [];
  let x = ox, y = oy;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    pts.push([x, y, u]);
    const a = theta + curl * u * u + wave * Math.sin(t * 0.07 + k * 1.3 + u * 5) * u;
    x += Math.cos(a) * seg; y += Math.sin(a) * seg;
  }
  const left: [number, number][] = [], right: [number, number][] = [];
  pts.forEach(([px, py, u], i) => {
    const [qx, qy] = pts[Math.min(i + 1, N)], [rx, ry] = pts[Math.max(i - 1, 0)];
    let dx = qx - rx, dy = qy - ry; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const w = (w0 * (1 - u) + 2.5) / 2;
    left.push([px - dy * w, py + dx * w]); right.push([px + dy * w, py - dx * w]);
  });
  const all = [...left, ...right.reverse()];
  return {d: 'M' + all.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' L') + ' Z', pts};
};

type OP = {x: number; y: number; s?: number; t: number; pale?: number; pose?: 'brood' | 'swim'; glow?: boolean; uid: string; sil?: string; eyesClosed?: boolean};

// Facing the viewer: mantle on top, eyes, 8 arms. (x,y) = where the arms start.
export const Octopus: React.FC<OP> = ({x, y, s = 1, t, pale = 0, pose = 'brood', glow, uid, sil, eyesClosed}) => {
  const base = sil || mix('#b4527c', '#e7cdd8', pale);
  const dark = sil || mix('#7a2f55', '#bf9cab', pale);
  const light = sil || mix('#e48fb2', '#fbeef3', pale);
  const brood = pose === 'brood';
  const bob = brood ? Math.sin(t * 0.05) * 3 : Math.sin(t * 0.12) * 10;
  const pulse = brood ? 1 + Math.sin(t * 0.06) * 0.02 : 1 + Math.sin(t * 0.12) * 0.06;
  const blink = !sil && (eyesClosed || (Math.floor(t / 5 + x) % 41 === 0));
  const arms = Array.from({length: 8}).map((_, k) => {
    const c = k - 3.5;
    const theta = Math.PI / 2 + c * (brood ? 0.34 : 0.1);
    const curl = brood ? -c * 0.32 : c * 0.05;
    return {k, ...armPath(c * 15, 0, theta, brood ? 300 : 260, 36, t, k, curl, brood ? 0.18 : 0.6)};
  });
  const back = arms.filter(a => a.k % 2 === 1), front = arms.filter(a => a.k % 2 === 0);
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s})`}>
      <defs>
        <radialGradient id={`om${uid}`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor={light} /><stop offset="0.55" stopColor={base} /><stop offset="1" stopColor={dark} />
        </radialGradient>
        <radialGradient id={`og${uid}`}>
          <stop offset="0" stopColor="#ffe7f1" stopOpacity={0.45} /><stop offset="1" stopColor="#ffe7f1" stopOpacity={0} />
        </radialGradient>
      </defs>
      {glow && <ellipse cx={0} cy={0} rx={330} ry={360} fill={`url(#og${uid})`} />}
      {back.map(a => <path key={a.k} d={a.d} fill={dark} />)}
      <g transform={`translate(0 -20) scale(${pulse}) translate(0 20)`}>
        <path d="M-74,-10 C-118,-120 -86,-250 0,-256 C86,-250 118,-120 74,-10 Z" fill={`url(#om${uid})`} />
        {!sil && Array.from({length: 16}).map((_, i) => (
          <circle key={i} cx={(random(`wx${uid}${i}`) - 0.5) * 140} cy={-60 - random(`wy${uid}${i}`) * 170}
            r={3 + random(`wr${uid}${i}`) * 5} fill={light} opacity={0.55} />
        ))}
        <ellipse cx={0} cy={0} rx={84} ry={50} fill={base} />
      </g>
      {front.map(a => (
        <g key={a.k}>
          <path d={a.d} fill={base} />
          {!sil && a.pts.filter((_, i) => i > 2 && i < 16 && i % 2 === 0).map(([px, py, u], i) => (
            <circle key={i} cx={px} cy={py} r={(1 - u) * 6 + 2} fill={light} opacity={0.8} />
          ))}
        </g>
      ))}
      {/* eyes: octopuses have horizontal slit pupils */}
      {[-46, 46].map(ex => (
        <g key={ex}>
          <circle cx={ex} cy={-24} r={25} fill={base} />
          {sil ? null : blink
            ? <path d={`M${ex - 15},-24 Q${ex},-16 ${ex + 15},-24`} stroke={dark} strokeWidth={5} fill="none" strokeLinecap="round" />
            : <>
                <circle cx={ex} cy={-24} r={16} fill="#f6e7a8" />
                <rect x={ex - 11} y={-27} width={22} height={6} rx={3} fill="#120a0e" />
                <circle cx={ex - 5} cy={-30} r={3.5} fill="#fff" opacity={0.9} />
              </>}
        </g>
      ))}
    </g>
  );
};

// ---------------------------------------------------------------- eggs, babies, robot, crab
export const Eggs: React.FC<{cx: number; cy: number; n?: number; r?: number; appear?: number; hatched?: boolean; t: number}> = ({cx, cy, n = 46, r = 150, appear = 1, hatched, t}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      if (i / n > appear) return null;
      const a = random(`ea${i}`) * Math.PI * 2, d = Math.sqrt(random(`ed${i}`)) * r;
      const x = cx + Math.cos(a) * d * 1.25, y = cy + Math.sin(a) * d * 0.7;
      const rot = (random(`er${i}`) - 0.5) * 50 + Math.sin(t * 0.05 + i) * 3;
      return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
          <path d="M0,-26 C11,-20 13,4 0,14 C-13,4 -11,-20 0,-26 Z" fill={hatched ? 'none' : '#f3e6c4'} opacity={hatched ? 0.55 : 0.92}
            stroke={hatched ? '#e9dcc0' : '#b89d72'} strokeWidth={2} strokeDasharray={hatched ? '30 10' : undefined} />
          {!hatched && <><circle cx={0} cy={0} r={3.2} fill="#5a3a44" /><ellipse cx={-3} cy={-10} rx={2.5} ry={5} fill="#fff" opacity={0.7} /></>}
          <line x1={0} y1={-26} x2={0} y2={-34} stroke="#cdb78f" strokeWidth={2} opacity={0.7} />
        </g>
      );
    })}
  </g>
);

export const Babies: React.FC<{t: number; n?: number; y0?: number; spread?: number; x0?: number}> = ({t, n = 12, y0 = 1250, spread = 380, x0 = 540}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const sp = 1.6 + random(`bs${i}`) * 1.8;
      const y = y0 - ((t * sp + random(`bo${i}`) * 900) % 1000);
      const x = x0 + (random(`bx${i}`) - 0.5) * spread * 2 + Math.sin(t * 0.05 + i) * 30;
      const s = 0.12 + random(`bz${i}`) * 0.08;
      const op = interpolate(y, [y0 - 1000, y0 - 820, y0 - 80, y0], [0, 1, 1, 0], clamp);
      return <g key={i} opacity={op}><Octopus uid={`b${i}`} x={x} y={y} s={s} t={t + i * 13} pose="swim" pale={0.25} /></g>;
    })}
  </g>
);

export const LightCone: React.FC<{x: number; y: number; angle: number; len?: number; spread?: number; op?: number; uid: string}> = ({x, y, angle, len = 1000, spread = 0.32, op = 0.5, uid}) => {
  const a1 = angle - spread, a2 = angle + spread;
  return (
    <g style={{filter: 'blur(10px)', mixBlendMode: 'screen'}}>
      <defs>
        <radialGradient id={`lc${uid}`} cx={x} cy={y} r={len} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff8dc" stopOpacity={op} /><stop offset="1" stopColor="#bfefff" stopOpacity={0} />
        </radialGradient>
      </defs>
      <polygon points={`${x},${y} ${x + Math.cos(a1) * len},${y + Math.sin(a1) * len} ${x + Math.cos(a2) * len},${y + Math.sin(a2) * len}`} fill={`url(#lc${uid})`} />
    </g>
  );
};

// Remote-operated robot submarine, side view facing right. arm: 0..1 extension of the manipulator.
export const Rov: React.FC<{x: number; y: number; s?: number; t: number; flip?: boolean; arm?: number; crab?: boolean; tether?: boolean}> = ({x, y, s = 1, t, flip, arm = 0, crab, tether = true}) => {
  const wob = Math.sin(t * 0.09) * 4;
  const ax = 120 + arm * 190, ay = 70 + arm * 50;
  return (
    <g transform={`translate(${x} ${y + wob}) scale(${flip ? -s : s} ${s})`}>
      {tether && <path d={`M-40,-95 C-60,-400 ${-20 + Math.sin(t * 0.03) * 40},-700 -120,-1400`} stroke="#d8b23a" strokeWidth={5} fill="none" opacity={0.8} />}
      <rect x={-150} y={-95} width={300} height={70} rx={14} fill="#f2c230" />
      <rect x={-150} y={-30} width={300} height={95} rx={8} fill="#2d3740" />
      {[-110, -40, 30, 100].map(bx => <rect key={bx} x={bx} y={-28} width={14} height={90} fill="#46525c" />)}
      <rect x={-170} y={-70} width={34} height={46} rx={10} fill="#1b2228" />
      <circle cx={-153} cy={-47} r={9} fill="#3a4650" />
      <text x={-40} y={-48} fill="#2d2a1c" fontSize={30} fontWeight={800} fontFamily={FONT}>ROV</text>
      {/* manipulator arm */}
      <path d={`M120,40 L${(120 + ax) / 2 + 20},${(40 + ay) / 2 - 30} L${ax},${ay}`} stroke="#9aa6ae" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${ax},${ay} l22,-12 M${ax},${ay} l22,12`} stroke="#c8d2d8" strokeWidth={8} strokeLinecap="round" />
      {crab && <Crab x={ax + 40} y={ay + 4} s={0.55} t={t} />}
      {/* camera dome and lights */}
      <circle cx={150} cy={10} r={30} fill="#16232c" stroke="#7d8c96" strokeWidth={5} />
      <circle cx={158} cy={6} r={10} fill="#5ee0c8" opacity={0.8} />
      {[-62, 70].map(ly => <g key={ly}><circle cx={152} cy={ly} r={16} fill="#fffbe6" /><circle cx={152} cy={ly} r={34} fill="#fffbe6" opacity={0.25} /></g>)}
    </g>
  );
};

export const Crab: React.FC<{x: number; y: number; s?: number; t: number; walk?: number}> = ({x, y, s = 1, t, walk = 0}) => {
  const lg = Math.sin(t * 0.5) * 6 * walk;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-1, 1].map(side => [0, 1, 2].map(i => (
        <path key={`${side}${i}`} d={`M${side * 30},${4 + i * 8} q${side * 30},${-16 + (i % 2 ? lg : -lg)} ${side * 48},${18}`} stroke="#b8402a" strokeWidth={7} fill="none" strokeLinecap="round" />
      )))}
      {[-1, 1].map(side => (
        <g key={side}>
          <path d={`M${side * 34},-8 q${side * 24},-30 ${side * 44},-30`} stroke="#c94a30" strokeWidth={9} fill="none" strokeLinecap="round" />
          <ellipse cx={side * 82} cy={-42} rx={18} ry={13} fill="#d9542e" />
        </g>
      ))}
      <ellipse cx={0} cy={0} rx={46} ry={30} fill="#d9542e" />
      <ellipse cx={-10} cy={-10} rx={18} ry={8} fill="#ef7a52" opacity={0.7} />
      {[-12, 12].map(ex => <g key={ex}><line x1={ex} y1={-24} x2={ex} y2={-40} stroke="#b8402a" strokeWidth={5} /><circle cx={ex} cy={-42} r={6} fill="#111" /></g>)}
    </g>
  );
};

const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; op?: number; anchor?: 'middle' | 'start'}> = ({x, y, text, size = 44, color = CREAM, op = 1, anchor = 'middle'}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} fontFamily={FONT} textAnchor={anchor} opacity={op}
    style={{paintOrder: 'stroke', stroke: 'rgba(2,12,20,0.85)', strokeWidth: 10}}>{text}</text>
);

// ---------------------------------------------------------------- scenes
export const OHook: React.FC<V> = ({f}) => {
  const shake = f < 14 ? Math.sin(f * 2.3) * (14 - f) * 1.3 : 0;
  const sweep = -Math.PI * 0.72 + Math.sin(f * 0.03) * 0.12;
  return (
    <AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.6}px)`}}>
      <Deep t={f} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <LightCone uid="h" x={1150} y={1900} angle={sweep} len={1300} op={0.45} />
        <Eggs cx={540} cy={1180} t={f} n={50} r={140} />
        <Octopus uid="hk" x={540} y={1050} s={1.15} t={f} glow />
      </svg>
    </AbsoluteFill>
  );
};

export const ORov: React.FC<V> = ({f, dur}) => {
  const p = interpolate(f, [0, dur], [0, 1], {...clamp, easing: Easing.out(Easing.quad)});
  const depth = Math.round(1397 * interpolate(f, [0, dur * 0.85], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)}));
  const ry = 760 + p * 420;
  return (
    <AbsoluteFill>
      <Deep t={f} light={1 - p * 0.6} rock={p > 0.4} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <LightCone uid="r" x={640} y={ry + 60} angle={Math.PI * 0.42} len={900} op={0.4} />
        <Rov x={540} y={ry} s={1.05} t={f} />
        {/* depth gauge */}
        <line x1={70} y1={720} x2={70} y2={1420} stroke={TEAL} strokeWidth={4} opacity={0.6} />
        {[0, 500, 1000, 1500].map(d => (
          <g key={d}>
            <line x1={58} y1={720 + d * 0.466} x2={82} y2={720 + d * 0.466} stroke={TEAL} strokeWidth={4} opacity={0.7} />
            <Label x={94} y={732 + d * 0.466} text={`${d} m`} size={26} color={TEAL} anchor="start" op={0.75} />
          </g>
        ))}
        <circle cx={70} cy={720 + depth * 0.466} r={12} fill={GOLD} />
        <Label x={540} y={1640} text={`${depth.toLocaleString('en-US')} m deep`} size={64} color={GOLD} />
      </svg>
    </AbsoluteFill>
  );
};

export const OFound: React.FC<V> = ({f, dur, fps}) => {
  const reveal = interpolate(f, [0, 25], [0.15, 1], clamp);
  const eggs = interpolate(f, [15, dur * 0.8], [0, 1], clamp);
  const n = Math.round(160 * eggs);
  return (
    <AbsoluteFill>
      <Deep t={f} light={0.4} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <LightCone uid="f" x={980} y={640} angle={Math.PI * 0.68} len={1100} op={0.55 * reveal} spread={0.3} />
        <g opacity={reveal}>
          <Eggs cx={520} cy={1190} t={f} n={56} r={150} appear={eggs} />
          <Octopus uid="fd" x={520} y={1040} s={1.05} t={f} />
        </g>
        <Label x={540} y={1450} text={`${n} eggs`} size={58} color={GOLD} op={interpolate(f, [15, 25], [0, 1], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

export const OReturn: React.FC<V> = ({f, dur}) => {
  const visits = Math.max(1, Math.min(18, Math.ceil(interpolate(f, [0, dur * 0.9], [0.01, 18], clamp))));
  const cyc = (f % 22) / 22; // the robot darts in and out
  const rx = interpolate(cyc, [0, 0.45, 0.6, 1], [-260, 260, 260, -260]);
  const year = 2007 + interpolate(f, [0, dur * 0.9], [0, 4.4], clamp);
  return (
    <AbsoluteFill>
      <Deep t={f} light={0.6} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <LightCone uid="o" x={rx + 160} y={1000} angle={0.35} len={700} op={0.45 * Math.sin(cyc * Math.PI)} />
        <Eggs cx={760} cy={1200} t={f} n={36} r={95} />
        <Octopus uid="rt" x={760} y={1110} s={0.72} t={f} />
        <Rov x={rx} y={960} s={0.7} t={f} />
        <Label x={300} y={1420} text={`Visit ${visits}`} size={70} color={GOLD} />
        {/* timeline 2007 -> 2011 */}
        <line x1={140} y1={1720} x2={940} y2={1720} stroke={CREAM} strokeWidth={4} opacity={0.4} />
        <line x1={140} y1={1720} x2={140 + 800 * (year - 2007) / 4.4} y2={1720} stroke={TEAL} strokeWidth={8} strokeLinecap="round" />
        {[2007, 2008, 2009, 2010, 2011].map((y, i) => (
          <Label key={y} x={140 + i * 182} y={1790} text={`${y}`} size={34} color={year >= y ? TEAL : CREAM} op={year >= y ? 1 : 0.5} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

export const OSame: React.FC<V> = ({f, dur}) => {
  const years = [2007, 2008, 2009, 2010, 2011];
  const step = dur / years.length;
  const i = Math.min(years.length - 1, Math.floor(f / step));
  const local = f - i * step;
  const flash = interpolate(local, [0, 5], [0.8, 0], clamp);
  return (
    <AbsoluteFill>
      <Deep t={f} light={0.4} walls={false} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {/* camera photo frame */}
        <g transform={`translate(540 1120) scale(0.86) translate(-540 -1100) rotate(${(i % 2 ? 1 : -1) * 2} 540 1080)`}>
          <rect x={150} y={720} width={780} height={760} rx={18} fill="#f4ecd8" />
          <rect x={180} y={750} width={720} height={620} fill="#041722" />
          <svg x={180} y={750} width={720} height={620} viewBox="180 750 720 620">
            <rect x={180} y={750} width={720} height={620} fill="#06202d" />
            <path d="M180,1290 C330,1250 560,1270 900,1240 L900,1370 L180,1370 Z" fill="#20384a" />
            <LightCone uid={`s${i}`} x={900} y={760} angle={Math.PI * 0.7} len={800} op={0.5} />
            <Eggs cx={540} cy={1200} t={f} n={44} r={120} />
            <Octopus uid={`sm${i}`} x={540} y={1080} s={0.82} t={f} pale={i * 0.18} />
          </svg>
          <text x={540} y={1440} fill="#2a2016" fontSize={52} fontWeight={800} fontFamily={TITLE_FONT} textAnchor="middle">{years[i]}</text>
        </g>
        <rect width={W} height={H} fill="#fff" opacity={flash} />
      </svg>
    </AbsoluteFill>
  );
};

export const OCrab: React.FC<V> = ({f, dur}) => {
  const tDrop = dur * 0.62;
  const arm = interpolate(f, [8, dur * 0.45], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const dropped = f > tDrop;
  const cx = interpolate(f, [tDrop, dur], [480, 160], clamp);
  return (
    <AbsoluteFill>
      <Deep t={f} light={0.5} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <LightCone uid="c" x={250} y={1000} angle={0.25} len={800} op={0.5} />
        <Eggs cx={760} cy={1200} t={f} n={40} r={110} />
        <Octopus uid="cr" x={760} y={1090} s={0.85} t={f} eyesClosed={f > dur * 0.5} />
        <Rov x={190} y={930} s={0.8} t={f} arm={dropped ? 0.4 : arm} crab={!dropped} />
        {dropped && <Crab x={cx} y={1320} s={0.75} t={f} walk={1} />}
        <Label x={760} y={1460} text="Not hungry." size={52} color={CREAM} op={interpolate(f, [dur * 0.55, dur * 0.65], [0, 1], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

export const OHatch: React.FC<V> = ({f}) => (
  <AbsoluteFill>
    <Deep t={f} light={1.3} />
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <LightCone uid="ht" x={540} y={400} angle={Math.PI / 2} len={1300} spread={0.35} op={0.4} />
      <Eggs cx={540} cy={1230} t={f} n={50} r={150} hatched />
      <Babies t={f + 60} n={14} y0={1250} />
    </svg>
  </AbsoluteFill>
);

export const ORecord: React.FC<V> = ({f, dur, sc, fps}) => {
  const to = sc.counter?.to ?? 53;
  const p = interpolate(f, [6, dur - 22], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const n = Math.max(1, Math.round(to * p));
  const done = p >= 0.999;
  const pop = spring({frame: f - (dur - 22), fps, config: {damping: 8}});
  return (
    <AbsoluteFill>
      <Deep t={f} light={0.8} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Eggs cx={540} cy={1430} t={f} n={44} r={130} />
        <Octopus uid="rc" x={540} y={1300} s={0.9} t={f} pale={0.6} glow />
      </svg>
      <AbsoluteFill style={{top: 720, height: 'auto', alignItems: 'center', fontFamily: FONT}}>
        <div style={{fontFamily: TITLE_FONT, lineHeight: 1.3, fontSize: 210, fontWeight: 800, color: done ? GOLD : CREAM,
          transform: `scale(${1 + (done ? pop * 0.12 : 0)})`, fontVariantNumeric: 'tabular-nums',
          textShadow: done ? '0 0 40px rgba(245,185,66,0.8), 0 8px 0 rgba(0,0,0,0.5)' : '0 8px 0 rgba(0,0,0,0.5)'}}>{n}</div>
        <div style={{fontSize: 56, fontWeight: 800, color: CREAM, marginTop: -16, letterSpacing: 4, textShadow: '0 3px 8px #000'}}>{sc.counter?.label ?? 'MONTHS'}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const OOutro: React.FC<V> = ({f}) => (
  <AbsoluteFill>
    <Deep t={f} light={1.2} />
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <LightCone uid="ou" x={540} y={300} angle={Math.PI / 2} len={1400} spread={0.4} op={0.35} />
      <Babies t={f + 200} n={18} y0={1400} spread={420} />
      <Octopus uid="ob" x={540 + Math.sin(f * 0.02) * 40} y={1130 - f * 0.6} s={0.32} t={f} pose="swim" pale={0.25} glow />
    </svg>
  </AbsoluteFill>
);

export const OCTOPUS_VISUALS: Record<string, React.FC<V>> = {
  o_hook: OHook, o_rov: ORov, o_found: OFound, o_return: OReturn, o_same: OSame,
  o_crab: OCrab, o_hatch: OHatch, o_record: ORecord, o_outro: OOutro,
};
