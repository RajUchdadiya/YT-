import React from 'react';
import {AbsoluteFill, interpolate, random, spring, Easing} from 'remotion';
import {FONT, TITLE_FONT, CREAM, GOLD, TEAL} from './Text';
import {Scene} from '../types';

// Chhipkali myth vs truth (Hindi channel, 2026-12-14, loop-test Short).
// Myth: a house gecko falling into food turns it into poison. Truth: house geckos are neither venomous nor poisonous
// to eat; the real risk is germs (Salmonella) they can carry, so the food still goes in the bin, and many hospital
// cases after "lizard in food" are panic and disgust rather than poisoning (The Hindu / Mongabay India / J. Env. Sci. Eng.).
// Original flat-vector art: a bright Indian kitchen (window light, tiled wall, steel utensils, wooden counter) and a
// big-eyed house gecko seen from the top. The last scene ends with the gecko slipping off the wall, so the loop runs
// straight back into the hook (gecko falling into the dal). Labels stay inside the phone safe zone; text is Hinglish.
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080, H = 1920;
const SKIN = '#efd5b6', SKIN_D = '#c8a585', SPOT = '#a8805e', RED = '#e8402e', GREEN = '#2fbf8a';

const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; op?: number; font?: string}> = ({x, y, text, size = 46, color = CREAM, op = 1, font = FONT}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} textAnchor="middle" fontFamily={font} opacity={op}
    style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.8)', strokeWidth: 9}}>{text}</text>
);

// ---------------------------------------------------------------- bright Indian kitchen (window light / tiled wall / shelf / counter)
const Kitchen: React.FC<{t: number; counter?: number; dim?: number}> = ({t, counter = 1500, dim = 0}) => {
  const u = React.useId().replace(/:/g, '');
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id={`kw${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff8a3c" /><stop offset="1" stopColor="#e8582a" /></linearGradient>
          <linearGradient id={`ks${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4fb4f0" /><stop offset="1" stopColor="#bfe8ff" /></linearGradient>
          <linearGradient id={`kc${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c27a3e" /><stop offset="1" stopColor="#7a4420" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill={`url(#kw${u})`} />
        {/* window with sky, sun and a neem branch */}
        <g transform="translate(20 -150)"><rect x={600} y={170} width={400} height={400} rx={16} fill={`url(#ks${u})`} stroke="#6a3a1c" strokeWidth={22} />
        <circle cx={900} cy={280} r={70} fill="#fff6d0" />
        <path d={`M600,520 C700,${470 + Math.sin(t * 0.05) * 8} 800,500 900,${450 + Math.sin(t * 0.05 + 1) * 8}`} stroke="#4a7a2a" strokeWidth={10} fill="none" />
        {Array.from({length: 8}).map((_, i) => <ellipse key={i} cx={640 + i * 40} cy={500 - i * 6 + Math.sin(t * 0.06 + i) * 5} rx={24} ry={10} fill={i % 2 ? '#5fa83a' : '#4a8a2c'} transform={`rotate(${-30 + i * 9} ${640 + i * 40} ${500 - i * 6})`} />)}
        <path d="M800,170 L800,570 M600,370 L1000,370" stroke="#6a3a1c" strokeWidth={12} /></g>
        {/* light beam from the window */}
        <path d="M620,420 L1020,420 L820,1500 L260,1500 Z" fill="#fff4c0" opacity={0.2 + Math.sin(t * 0.03) * 0.03} />
        {/* shelf with steel pots */}
        <g transform="translate(0 260)"><rect x={40} y={640} width={500} height={22} rx={6} fill="#6a3a1c" />
        {[[120, 70], [250, 56], [380, 82], [480, 46]].map(([x, r], i) => (
          <g key={i}>
            <path d={`M${x - r},${640 - r * 1.3} L${x + r},${640 - r * 1.3} L${x + r * 0.86},640 L${x - r * 0.86},640 Z`} fill={i % 2 ? '#b9c4cc' : '#d4dde3'} />
            <ellipse cx={x} cy={640 - r * 1.3} rx={r} ry={r * 0.24} fill="#eef3f6" />
            <rect x={x - r * 0.7} y={640 - r * 1.1} width={r * 0.25} height={r} fill="#fff" opacity={0.5} />
          </g>
        ))}</g>
        {/* tiles */}
        {Array.from({length: 6}).map((_, r) => Array.from({length: 10}).map((_, c) => (
          <rect key={`${r}-${c}`} x={c * 120 - 30} y={counter - 560 + r * 100} width={116} height={96} rx={6} fill={(r + c) % 2 ? '#3cc6cf' : '#22a9b8'} />
        )))}
        {/* counter */}
        <rect x={0} y={counter} width={W} height={H - counter} fill={`url(#kc${u})`} />
        <rect x={0} y={counter} width={W} height={18} fill="#e0a060" />
      </svg>
      {dim > 0 && <AbsoluteFill style={{background: '#000', opacity: dim}} />}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- the gecko, top view, head up, centred on the body
// wig: body wiggle 0..1. scared: eyes wide + mouth open. splay: legs spread wide (falling). blink: auto.
export const Gecko: React.FC<{t: number; wig?: number; scared?: number; splay?: number; wave?: number}> = ({t, wig = 0.4, scared = 0, splay = 0, wave = 0}) => {
  const s = Math.sin(t * 0.18) * 10 * wig;
  const blink = ((t + 11) % 88) < 4 && scared < 0.5;
  const leg = (x: number, y: number, side: 1 | -1, front: boolean, ph: number) => {
    const a = (front ? -35 : 35) * side + Math.sin(t * 0.2 + ph) * 8 * wig + splay * (front ? -25 : 25) * side;
    const lift = wave > 0 && front && side === 1 ? -70 * wave * (0.6 + 0.4 * Math.sin(t * 0.5)) : 0;
    return (
      <g transform={`translate(${x} ${y}) rotate(${a + lift})`}>
        <path d={`M0,-12 L${side * 90},-14 L${side * 92},14 L0,12 Z`} fill={SKIN_D} />
        <g transform={`translate(${side * 96} 0) rotate(${front ? -50 * side : 50 * side})`}>
          <path d={`M0,-10 L${side * 60},-8 L${side * 60},8 L0,10 Z`} fill={SKIN} />
          {[-40, -20, 0, 20, 40].map((d, i) => (
            <g key={i} transform={`translate(${side * 60} 0) rotate(${d * side - (front ? 40 : -40) * side})`}>
              <path d={`M0,0 L${side * 34},0`} stroke={SKIN} strokeWidth={8} strokeLinecap="round" />
              <circle cx={side * 38} cy={0} r={9} fill="#f7e2c8" stroke={SKIN_D} strokeWidth={3} />
            </g>
          ))}
        </g>
      </g>
    );
  };
  return (
    <g>
      {/* soft shadow on the wall */}
      <ellipse cx={14} cy={30} rx={110} ry={250} fill="#000" opacity={0.08} />
      {/* tail */}
      <path d={`M-40,110 C-40,220 ${-30 + s * 2},320 ${s * 4},460 C${10 + s * 4},470 ${14 + s * 2},330 40,110 Z`} fill={SKIN} />
      {[180, 240, 300, 360].map((y, i) => <path key={i} d={`M${-30 + i * 6 + s * (i / 3)},${y} q${30 - i * 6},10 ${60 - i * 14},0`} stroke={SPOT} strokeWidth={6} fill="none" opacity={0.6} strokeLinecap="round" />)}
      {leg(-50, 90, -1, false, 0)}{leg(50, 90, 1, false, Math.PI)}
      {leg(-50, -80, -1, true, Math.PI)}{leg(50, -80, 1, true, 0)}
      {/* body */}
      <ellipse cx={0} cy={0} rx={74} ry={150} fill={SKIN} />
      <ellipse cx={-22} cy={-10} rx={22} ry={110} fill="#fff4e4" opacity={0.6} />
      {[[-30, -60], [28, -30], [-24, 30], [30, 70], [-6, 100], [10, -100]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={10} ry={7} fill={SPOT} opacity={0.75} />)}
      {/* head */}
      <g transform={`translate(0 -190) rotate(${s * 0.4})`}>
        <ellipse cx={0} cy={0} rx={66} ry={74} fill={SKIN} />
        <ellipse cx={0} cy={-40} rx={46} ry={30} fill={SKIN} />
        {[-1, 1].map(side => (
          <g key={side} transform={`translate(${side * 56} -14)`}>
            <circle r={30 + scared * 6} fill="#fff" stroke={SKIN_D} strokeWidth={5} />
            {blink ? <path d="M-20,0 Q0,10 20,0" stroke="#3a2a1a" strokeWidth={6} fill="none" />
              : <><circle r={20 + scared * 4} fill="#c79a3a" /><ellipse rx={7 - scared * 3} ry={18} fill="#1a1008" /><circle cx={-6} cy={-8} r={6} fill="#fff" /></>}
          </g>
        ))}
        {scared > 0.3 ? <ellipse cx={0} cy={-58} rx={18 * scared} ry={12 * scared} fill="#7a2a2a" />
          : <path d="M-26,-60 Q0,-70 26,-60" stroke={SPOT} strokeWidth={5} fill="none" strokeLinecap="round" />}
      </g>
    </g>
  );
};

// steel katori of dal (centre of the rim at 0,0)
const Katori: React.FC<{t: number; splash?: number}> = ({t, splash = 0}) => (
  <g>
    <ellipse cx={0} cy={150} rx={280} ry={30} fill="#000" opacity={0.18} />
    <path d="M-250,0 C-240,120 -150,160 0,160 C150,160 240,120 250,0 Z" fill="#c4cdd4" />
    <path d="M-200,30 C-180,110 -120,140 -60,146" stroke="#fff" strokeWidth={14} fill="none" opacity={0.55} strokeLinecap="round" />
    <ellipse cx={0} cy={0} rx={250} ry={64} fill="#e8eef2" />
    <ellipse cx={0} cy={6} rx={222} ry={50} fill="#f2b32e" />
    {Array.from({length: 6}).map((_, i) => <circle key={i} cx={-140 + i * 56} cy={6 + Math.sin(t * 0.1 + i) * 6} r={8} fill="#c8781a" opacity={0.6} />)}
    {/* dal splash ring + drops */}
    {splash > 0 && splash < 1 && <g opacity={1 - splash}>
      <ellipse cx={0} cy={0} rx={120 + splash * 260} ry={30 + splash * 60} fill="none" stroke="#f6c24a" strokeWidth={16} />
      {Array.from({length: 10}).map((_, i) => {
        const a = (i / 10) * Math.PI * 2, d = 100 + splash * 260;
        return <circle key={i} cx={Math.cos(a) * d} cy={-Math.abs(Math.sin(a)) * d * 1.2 + splash * splash * 300} r={16} fill="#f2b32e" />;
      })}
    </g>}
  </g>
);

// cartoon face (myth bubbles / sick / scared)
const Face: React.FC<{mood: 'sick' | 'scared' | 'calm'; r?: number; t: number}> = ({mood, r = 150, t}) => {
  const fill = mood === 'sick' ? '#b8d86a' : '#ffd34d';
  const shake = mood === 'scared' ? Math.sin(t * 2.4) * 6 : 0;
  return (
    <g transform={`translate(${shake} 0)`}>
      <circle r={r} fill={fill} stroke="#fff" strokeWidth={8} />
      {mood === 'calm' ? <>
        <path d={`M${-r * 0.42},${-r * 0.15} q${r * 0.14},${-r * 0.14} ${r * 0.28},0 M${r * 0.14},${-r * 0.15} q${r * 0.14},${-r * 0.14} ${r * 0.28},0`} stroke="#3a2a10" strokeWidth={10} fill="none" strokeLinecap="round" />
        <path d={`M${-r * 0.4},${r * 0.25} Q0,${r * 0.6} ${r * 0.4},${r * 0.25}`} stroke="#3a2a10" strokeWidth={12} fill="none" strokeLinecap="round" />
      </> : <>
        <circle cx={-r * 0.32} cy={-r * 0.15} r={r * (mood === 'scared' ? 0.16 : 0.08)} fill="#fff" stroke="#3a2a10" strokeWidth={6} />
        <circle cx={r * 0.32} cy={-r * 0.15} r={r * (mood === 'scared' ? 0.16 : 0.08)} fill="#fff" stroke="#3a2a10" strokeWidth={6} />
        <circle cx={-r * 0.32} cy={-r * 0.15} r={r * 0.06} fill="#3a2a10" /><circle cx={r * 0.32} cy={-r * 0.15} r={r * 0.06} fill="#3a2a10" />
        {mood === 'scared' ? <ellipse cx={0} cy={r * 0.4} rx={r * 0.2} ry={r * 0.26} fill="#7a2a2a" />
          : <path d={`M${-r * 0.4},${r * 0.45} q${r * 0.2},${-r * 0.2} ${r * 0.4},0 q${r * 0.2},${r * 0.2} ${r * 0.4},0`} stroke="#3a5a10" strokeWidth={12} fill="none" strokeLinecap="round" />}
        {mood === 'scared' && <path d={`M${r * 0.7},${-r * 0.6} q10,30 0,50 q-10,-20 0,-50 Z`} fill="#7ac8ff" />}
      </>}
    </g>
  );
};

// ---------------------------------------------------------------- 1. hook: a big gecko drops straight into a katori of dal, SPLASH
export const CkHook: React.FC<V> = ({f, fps}) => {
  const FALL = 30;
  const fall = interpolate(f, [0, FALL], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const splash = interpolate(f, [FALL, FALL + 26], [0, 1], clamp);
  const peek = spring({frame: f - FALL, fps, config: {damping: 8}});
  // starts lower (head below the title, never hidden behind it), then after the splash the view pushes in on the
  // katori so the peeking gecko stays big instead of shrinking to a small figure (2026-12-14 hook fix)
  const gy = 990 + fall * 250;
  const spin = interpolate(f, [0, FALL], [-16, 8], clamp);
  const zoom = interpolate(f, [FALL, FALL + 36], [1, 1.45], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: '50% 76%'}}>
      <Kitchen t={f} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform="translate(540 1470) scale(1.2)"><Katori t={f} splash={splash} /></g>
        {f < FALL + 1 ? (
          <g transform={`translate(540 ${gy}) rotate(${spin}) scale(${1.3 - fall * 0.3})`}><Gecko t={f} wig={1} scared={1} splay={1} /></g>
        ) : (
          /* after the splash: only the head and eyes peek over the rim */
          <g transform="translate(540 1470)">
            <clipPath id="ckrim"><rect x={-400} y={-900} width={800} height={908} /></clipPath>
            <g clipPath="url(#ckrim)"><g transform={`translate(0 ${120 - peek * 70}) scale(1.0)`}><Gecko t={f} wig={0.6} scared={1} /></g></g>
          </g>
        )}
        {/* motion streaks while falling */}
        {f < FALL && [-90, 0, 90].map((dx, i) => <path key={i} d={`M${540 + dx},${gy - 330} l0,-160`} stroke="#fff" strokeWidth={10} opacity={0.6} strokeLinecap="round" />)}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2. the myth: "Zehar Hai!", "Mat Khao!" bubbles pop around the dal; a poison stamp
export const CkMyth: React.FC<V> = ({f, dur, fps}) => {
  const b = (i: number) => spring({frame: f - 2 - i * Math.round(dur * 0.18), fps, config: {damping: 9}});
  const stamp = spring({frame: f - Math.round(dur * 0.62), fps, config: {damping: 8}});
  const bubble = (x: number, y: number, text: string, k: number, tail: 1 | -1) => (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={k}>
      <rect x={-190} y={-62} width={380} height={112} rx={56} fill="#fffdf4" stroke="#3a2a10" strokeWidth={6} />
      <path d={`M${tail * 60},46 l${tail * 50},60 l${-tail * 10},-62 Z`} fill="#fffdf4" stroke="#3a2a10" strokeWidth={6} strokeLinejoin="round" />
      <text y={16} fontSize={52} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill={RED}>{text}</text>
    </g>
  );
  return (
    <AbsoluteFill>
      <Kitchen t={f + 200} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform="translate(540 1480) scale(0.9)"><Katori t={f} /></g>
        <g transform="translate(860 1080) rotate(-150) scale(0.42)"><Gecko t={f} wig={0.3} /></g>
        {bubble(380, 760, 'Zehar Hai!', b(0), 1)}
        {bubble(640, 980, 'Mat Khao!', b(1), -1)}
        {bubble(400, 1190, 'Phenk Do!', b(2), 1)}
        {/* poison stamp over the bowl */}
        <g transform={`translate(560 1420) rotate(-12) scale(${0.4 + stamp * 0.6})`} opacity={stamp}>
          <rect x={-200} y={-60} width={400} height={120} rx={14} fill="none" stroke={RED} strokeWidth={12} />
          <text y={22} fontSize={66} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill={RED}>ZEHAR?</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. the truth: gecko close-up on the wall, "Zehar: 0", MYTH stamp
export const CkTruth: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const zero = spring({frame: f - 6, fps, config: {damping: 10}});
  const stamp = spring({frame: f - Math.round(dur * 0.45), fps, config: {damping: 7}});
  return (
    <AbsoluteFill>
      <Kitchen t={f + 400} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(380 ${1180 + Math.sin(f * 0.05) * 6}) rotate(-8) scale(1.05)`}><Gecko t={f} wig={0.5} /></g>
        <g transform={`translate(740 960) scale(${zero})`} opacity={zero}>
          <circle r={150} fill="#141414" stroke={GOLD} strokeWidth={8} />
          <text y={-30} fontSize={44} fontWeight={800} textAnchor="middle" fontFamily={FONT} fill={CREAM}>Zehar</text>
          <text y={86} fontSize={150} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill={GREEN}>0</text>
        </g>
        <g transform={`translate(700 1330) rotate(-14) scale(${0.3 + stamp * 0.7})`} opacity={stamp}>
          <rect x={-170} y={-62} width={340} height={124} rx={14} fill="rgba(255,255,255,0.85)" stroke={RED} strokeWidth={12} />
          <text y={24} fontSize={76} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill={RED}>MYTH</text>
        </g>
        <Label x={540} y={1470} text="Na Zehreeli, Na Zehar" size={50} color={CREAM} op={interpolate(p, [0.6, 0.72], [0, 1], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. re-hook: a sick green face, question marks bounce
export const CkWhy: React.FC<V> = ({f, fps}) => {
  const face = spring({frame: f - 2, fps, config: {damping: 9}});
  const q = (i: number) => spring({frame: f - 8 - i * 6, fps, config: {damping: 6}});
  return (
    <AbsoluteFill>
      <Kitchen t={f + 600} dim={0.35} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(540 ${1000 + Math.sin(f * 0.15) * 10}) scale(${face * 1.4})`}><Face mood="sick" t={f} /></g>
        {[[260, 720, 130], [820, 700, 150], [300, 1340, 110], [800, 1320, 120]].map(([x, y, s], i) => (
          <text key={i} x={x} y={y + Math.sin(f * 0.14 + i) * 14} fontSize={s} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT}
            fill={i % 2 ? GOLD : CREAM} transform={`translate(${x} ${y}) scale(${q(i)}) translate(${-x} ${-y})`}
            style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.7)', strokeWidth: 10}}>?</text>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. real reason: magnifier on the gecko's toes shows germs; then the dal goes in the bin (tick), "Ghabrao Mat"
export const CkGerms: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const lens = spring({frame: f - 4, fps, config: {damping: 11}});
  const beat2 = p > 0.5;
  const tip = interpolate(p, [0.5, 0.75], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const tick = spring({frame: f - Math.round(dur * 0.78), fps, config: {damping: 9}});
  return (
    <AbsoluteFill>
      <Kitchen t={f + 800} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {!beat2 ? <g>
          <g transform="translate(360 1200) rotate(20) scale(0.9)"><Gecko t={f} wig={0.4} /></g>
          {/* magnifier over a front foot with cute germs */}
          <g transform={`translate(700 860) scale(${lens})`} opacity={lens}>
            <circle r={190} fill="#eaf8f4" stroke="#fffdf4" strokeWidth={16} />
            <path d="M134,134 L250,250" stroke="#5a3a1c" strokeWidth={36} strokeLinecap="round" />
            {Array.from({length: 7}).map((_, i) => {
              const x = -110 + random(`gx${i}`) * 220, y = -110 + random(`gy${i}`) * 220;
              return <g key={i} transform={`translate(${x + Math.sin(f * 0.2 + i) * 8} ${y + Math.cos(f * 0.2 + i) * 8})`}>
                <circle r={26} fill={i % 2 ? '#7ad06a' : '#a080e0'} />
                {Array.from({length: 6}).map((__, k) => <path key={k} d={`M0,0 L${Math.cos(k) * 38},${Math.sin(k) * 38}`} stroke={i % 2 ? '#7ad06a' : '#a080e0'} strokeWidth={5} />)}
                <circle cx={-7} cy={-4} r={5} fill="#fff" /><circle cx={7} cy={-4} r={5} fill="#fff" />
                <circle cx={-7} cy={-4} r={2.5} fill="#000" /><circle cx={7} cy={-4} r={2.5} fill="#000" />
              </g>;
            })}
          </g>
          <Label x={700} y={1130} text="Bacteria" size={60} color={GOLD} font={TITLE_FONT} op={lens} />
        </g> : <g>
          {/* bin + katori tipping into it */}
          <g transform="translate(720 1500)">
            <path d="M-150,-220 L150,-220 L120,0 L-120,0 Z" fill="#3a8a5a" />
            <rect x={-170} y={-250} width={340} height={40} rx={10} fill="#2f6e48" />
            {[-70, 0, 70].map(x => <path key={x} d={`M${x},-180 L${x * 0.85},-30`} stroke="#2a5a3a" strokeWidth={12} strokeLinecap="round" />)}
          </g>
          <g transform={`translate(${380 + tip * 240} ${1300 - tip * 120}) rotate(${tip * 110}) scale(0.55)`}><Katori t={f} /></g>
          <g transform={`translate(540 860) scale(${tick})`} opacity={tick}>
            <circle r={110} fill={GREEN} stroke="#fff" strokeWidth={8} />
            <path d="M-46,0 L-14,34 L50,-36" stroke="#fff" strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <Label x={540} y={1080} text="Khaana Phenko, Ghabrao Mat" size={48} color={CREAM} op={tick} />
        </g>}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. fear meter: scared face, "Darr" bar fills to the top
export const CkDarr: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const fill = interpolate(p, [0.05, 0.6], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const face = spring({frame: f - 2, fps, config: {damping: 10}});
  return (
    <AbsoluteFill>
      <Kitchen t={f + 1000} dim={0.3} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(420 1000) scale(${face * 1.3})`}><Face mood="scared" t={f} /></g>
        {/* meter */}
        <g transform="translate(790 1000)">
          <rect x={-60} y={-340} width={120} height={680} rx={60} fill="#141414" stroke="#fff" strokeWidth={8} />
          <rect x={-44} y={324 - 648 * fill} width={88} height={648 * fill} rx={44} fill={fill > 0.75 ? RED : '#f2a12e'} />
          <text y={410} fontSize={54} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill={CREAM}
            style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.8)', strokeWidth: 9}}>Darr</text>
        </g>
        <Label x={420} y={1320} text="Darr = Ulti" size={66} color={GOLD} font={TITLE_FONT} op={interpolate(p, [0.55, 0.68], [0, 1], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7. share: gecko on the wall waves, share arrow "Dost Ko Bhejo".
// Last ~25%: the gecko loses grip and slips down, so the loop drops it straight into the hook's dal.
export const CkShare: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const icon = spring({frame: f - 4, fps, config: {damping: 9}});
  const slip = interpolate(p, [0.75, 1], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  return (
    <AbsoluteFill>
      <Kitchen t={f + 1200} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform="translate(540 1600) scale(0.8)"><Katori t={f} /></g>
        <g transform={`translate(${330 + slip * 210} ${900 + slip * 260}) rotate(${-10 + slip * 30}) scale(${0.9 + slip * 0.35})`}>
          <Gecko t={f} wig={slip > 0 ? 1 : 0.4} wave={slip > 0 ? 0 : 1} scared={slip} splay={slip} />
        </g>
        <g transform={`translate(700 ${780 + Math.sin(f * 0.12) * 10}) scale(${icon})`} opacity={1 - slip}>
          <circle r={110} fill={TEAL} stroke="#fff" strokeWidth={8} />
          <path d="M-42,36 C-42,-8 -8,-30 30,-30 L30,-58 L76,-12 L30,32 L30,6 C0,6 -24,16 -42,36 Z" fill="#fff" />
        </g>
        <Label x={700} y={970} text="Dost Ko Bhejo" size={54} color={GOLD} font={TITLE_FONT} op={icon * (1 - slip)} />
      </svg>
    </AbsoluteFill>
  );
};

export const GECKO_VISUALS: Record<string, React.FC<V>> = {
  ck_hook: CkHook, ck_myth: CkMyth, ck_truth: CkTruth, ck_why: CkWhy, ck_germs: CkGerms, ck_darr: CkDarr, ck_share: CkShare,
};
