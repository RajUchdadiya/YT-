import React from 'react';
import {AbsoluteFill, interpolate, random, spring, Easing} from 'remotion';
import {FONT, TITLE_FONT, CREAM, GOLD, TEAL} from './Text';
import {BigNumber} from './FalconScenes';
import {Scene} from '../types';

// Camel hump myth vs truth (Hindi channel, 2026-12-11): the hump holds fat, not water; the real trick is in
// the blood (oval red cells that swell without bursting), so a thirsty camel can drink ~100+ litres in 13 minutes.
// Original flat-vector art, Thar desert with depth (sky + sun / far dunes + fort / mid dunes + khejri / near sand),
// rim light on the camel, idle motion (chewing, blinking, tail swish, heat shimmer, blowing sand).
// All labels stay inside the phone safe zone (x 170-910, y 190-1490). On-screen text is Hinglish (owner 2026-12-11).
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080, H = 1920;
const FUR = '#d9a45b', FUR_D = '#b07a3a', FUR_L = '#f3cf8e', HOOF = '#6b4a2a', DARK = '#5a3a1c';
const FAT = '#ffd84a', FAT_D = '#e8a92a', WATER = '#3fb2f0', WATER_D = '#1c7cc4', BLOOD = '#c8283a';

const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; op?: number; font?: string}> = ({x, y, text, size = 46, color = CREAM, op = 1, font = FONT}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} textAnchor="middle" fontFamily={font} opacity={op}
    style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.8)', strokeWidth: 9}}>{text}</text>
);

// ---------------------------------------------------------------- Thar desert backdrop (4 layers), ground line at GROUND
const GROUND = 1660;
const Khejri: React.FC<{x: number; y: number; s: number; c: string; t: number}> = ({x, y, s, c, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0,0 C-6,-70 4,-120 -4,-180 M-2,-130 C-40,-170 -70,-180 -90,-220 M0,-150 C30,-190 60,-200 80,-240" stroke={c} strokeWidth={16} fill="none" strokeLinecap="round" />
    {[[-90, -235, 70], [80, -255, 74], [-5, -230, 86], [-40, -275, 60], [40, -290, 56]].map(([cx, cy, r], i) => (
      <ellipse key={i} cx={cx + Math.sin(t * 0.04 + i) * 3} cy={cy} rx={r} ry={r * 0.5} fill={c} />
    ))}
  </g>
);
export const Thar: React.FC<{t: number; late?: number; sunX?: number; sunY?: number; shake?: number}> = ({t, late = 0, sunX = 820, sunY = 560, shake = 0}) => {
  const u = React.useId().replace(/:/g, '');
  const L = late;
  const mix = (a: string, b: string) => (L > 0.5 ? b : a);
  return (
    <AbsoluteFill style={{transform: shake ? `translate(${Math.sin(t * 2.1) * shake}px, ${Math.cos(t * 1.7) * shake * 0.6}px)` : undefined}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id={`ts${u}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={mix('#1f8fe0', '#3b4f9a')} /><stop offset="0.38" stopColor={mix('#7fd0f6', '#f39a6a')} />
            <stop offset="0.6" stopColor={mix('#fff1c4', '#ffd08a')} /><stop offset="1" stopColor="#ffe6a8" />
          </linearGradient>
          <radialGradient id={`tg${u}`}><stop offset="0" stopColor="#fffdf0" stopOpacity="1" /><stop offset="0.3" stopColor="#fff1b8" stopOpacity="0.7" /><stop offset="1" stopColor="#ffe08a" stopOpacity="0" /></radialGradient>
          <linearGradient id={`td${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6c16a" /><stop offset="1" stopColor="#d88a3a" /></linearGradient>
          <linearGradient id={`tn${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd486" /><stop offset="1" stopColor="#c9782e" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill={`url(#ts${u})`} />
        <circle cx={sunX} cy={sunY} r={520} fill={`url(#tg${u})`} />
        <circle cx={sunX} cy={sunY} r={100} fill="#fffaf0" />
        {[0, 1].map(i => {
          const x = ((i * 600 + t * (0.5 + i * 0.2)) % 1500) - 250;
          return <g key={i} opacity={0.8}><ellipse cx={x} cy={360 + i * 170} rx={160} ry={34} fill="#fff" /><ellipse cx={x + 80} cy={340 + i * 170} rx={90} ry={36} fill="#fff" /></g>;
        })}
        {/* far dunes + a desert fort on the skyline */}
        <path d="M-40,1210 C140,1150 300,1170 460,1140 C620,1110 820,1170 1120,1130 L1120,1300 L-40,1300 Z" fill="#e8b878" opacity={0.85} />
        <g transform="translate(150 1150)" fill="#c99058" opacity={0.9}>
          <rect x={0} y={-70} width={190} height={70} />
          {[0, 40, 80, 120, 160].map(x => <rect key={x} x={x} y={-88} width={22} height={20} />)}
          <rect x={60} y={-130} width={50} height={60} /><rect x={150} y={-110} width={36} height={40} />
          <circle cx={85} cy={-136} r={22} />
        </g>
        {/* mid dunes with lit ridges */}
        <path d="M-40,1330 C180,1220 380,1250 560,1300 C740,1350 900,1230 1120,1260 L1120,1500 L-40,1500 Z" fill={`url(#td${u})`} />
        <path d="M-40,1330 C180,1220 380,1250 560,1300 C740,1350 900,1230 1120,1260" stroke="#fff0c0" strokeWidth={6} fill="none" opacity={0.8} />
        <path d="M560,1300 C620,1360 700,1380 760,1460 L560,1460 Z" fill="#b8702e" opacity={0.25} />
        <Khejri x={880} y={1320} s={0.9} c="#6e7a34" t={t} />
        <Khejri x={90} y={1360} s={0.6} c="#7c8640" t={t + 40} />
        {/* near sand */}
        <path d={`M-40,1480 C260,1420 520,1470 760,1450 C900,1440 1020,1460 1120,1450 L1120,${H} L-40,${H} Z`} fill={`url(#tn${u})`} />
        {Array.from({length: 14}).map((_, i) => {
          const y = 1520 + i * 30;
          return <path key={i} d={`M${-20 + (i % 3) * 30},${y} C200,${y - 14} 420,${y + 10} 640,${y - 4} C820,${y - 16} 960,${y + 6} 1100,${y - 6}`} stroke="#b8702e" strokeWidth={3} fill="none" opacity={0.25} />;
        })}
        {/* heat shimmer near the horizon */}
        {Array.from({length: 6}).map((_, i) => (
          <path key={i} d={`M${i * 190 - 40},${1200 + (i % 2) * 18} q30,${Math.sin(t * 0.2 + i) * 8} 60,0 t60,0`} stroke="#fff6dc" strokeWidth={3} fill="none" opacity={0.35} />
        ))}
        {/* blowing sand */}
        {Array.from({length: 26}).map((_, i) => {
          const x = (random(`sx${i}`) * W + t * (2 + random(`sv${i}`) * 3)) % W;
          const y = 1300 + random(`sy${i}`) * 560 + Math.sin(t * 0.06 + i) * 12;
          return <ellipse key={i} cx={x} cy={y} rx={5 + random(`sr${i}`) * 8} ry={2} fill="#fff1c8" opacity={0.35 + 0.35 * Math.abs(Math.sin(t * 0.07 + i))} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- the dromedary, side view (ground at y=0, facing right)
// hump: 1 full, 0 empty. flop: 0 upright, 1 sagged over to one side. down: head lowered to drink.
// tank: hump drawn as a glass water tank (the myth). xray: hump shown as a cut-away full of fat.
type CamelProps = {t: number; hump?: number; flop?: number; down?: number; walk?: number; tank?: number; xray?: number; chew?: number; worried?: number};
export const Camel: React.FC<CamelProps> = ({t, hump = 1, flop = 0, down = 0, walk = 0, tank = 0, xray = 0, chew = 1, worried = 0}) => {
  const u = React.useId().replace(/:/g, '');
  const breathe = Math.sin(t * 0.09) * 4;
  const blink = ((t + 17) % 88) < 4;
  const legRot = (ph: number) => Math.sin(t * 0.22 + ph) * 16 * walk;
  const knee = (ph: number) => Math.max(0, Math.sin(t * 0.22 + ph)) * 22 * walk;
  const jaw = chew * (0.5 + 0.5 * Math.sin(t * 0.45));
  // hump outline: peak drifts left and drops as it sags
  const ph = 0.25 + 0.75 * hump;
  const px = -30 - 150 * flop, py = -560 - 240 * ph + flop * 50;
  const c1x = -200 - 110 * flop, c1y = py + 40 * flop, c2x = 120 - 60 * flop, c2y = py + 60 * flop;
  const humpD = `M-200,-540 Q${c1x},${c1y} ${px},${py} Q${c2x},${c2y} 150,-540 Z`;
  const tail = Math.sin(t * 0.12) * 14;
  const leg = (x: number, phase: number, back = false, far = false) => (
    <g transform={`translate(${x} -420) rotate(${legRot(phase)})`} opacity={far ? 1 : 1}>
      <path d={back ? 'M-48,0 C-46,90 -20,150 -14,200 L14,200 C26,140 44,80 46,0 Z' : 'M-30,0 C-28,80 -18,150 -14,200 L14,200 C18,140 28,80 30,0 Z'} fill={far ? FUR_D : FUR} />
      <g transform={`translate(0 200) rotate(${-knee(phase)})`}>
        <ellipse cx={0} cy={0} rx={22} ry={20} fill={far ? FUR_D : FUR} />
        <path d="M-14,0 L-12,196 L12,196 L14,0 Z" fill={far ? FUR_D : FUR} />
        <path d="M-30,196 C-30,182 30,182 32,196 L34,220 L-32,220 Z" fill={HOOF} />
      </g>
    </g>
  );
  return (
    <g transform={`translate(0 ${-0})`}>
      <defs>
        <clipPath id={`hc${u}`}><path d={humpD} /></clipPath>
        <linearGradient id={`hb${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={FUR_L} /><stop offset="1" stopColor={FUR} /></linearGradient>
      </defs>
      <ellipse cx={20} cy={24} rx={360} ry={30} fill="#7a4a1c" opacity={0.25} />
      {/* far legs */}
      {leg(-170, Math.PI, true, true)}
      {leg(170, 0, false, true)}
      {/* tail */}
      <path d={`M-270,-500 C-300,-450 ${-300 + tail},-380 ${-292 + tail},-330`} stroke={FUR_D} strokeWidth={14} fill="none" strokeLinecap="round" />
      <ellipse cx={-292 + tail} cy={-318} rx={14} ry={26} fill={DARK} />
      {/* body */}
      <path d={`M-290,-480 C-300,${-570 - breathe} -150,${-585 - breathe} 20,-580 C170,-578 270,-560 290,-500 C300,-440 250,-400 160,-396 L-200,-400 C-270,-404 -292,-440 -290,-480 Z`} fill={`url(#hb${u})`} />
      <path d="M-200,-404 C-80,-390 80,-390 170,-398" stroke={FUR_D} strokeWidth={10} fill="none" opacity={0.6} />
      {/* hump: fur, glass tank (myth) or x-ray (fat) */}
      <path d={humpD} fill={`url(#hb${u})`} />
      {tank > 0.01 && <g opacity={tank}>
        <path d={humpD} fill="#bfe9ff" opacity={0.55} />
        <g clipPath={`url(#hc${u})`}>
          <path d={`M-260,${py + 70 + Math.sin(t * 0.2) * 10} C-150,${py + 50 + Math.sin(t * 0.2 + 1) * 16} -40,${py + 90} 60,${py + 66 + Math.sin(t * 0.2 + 2) * 14} C120,${py + 56} 180,${py + 80} 220,${py + 70} L220,-500 L-260,-500 Z`} fill={WATER} opacity={0.85} />
          {Array.from({length: 7}).map((_, i) => {
            const k = ((t * 1.4 + i * 17) % 60) / 60;
            return <circle key={i} cx={-150 + i * 42} cy={-560 - k * 140} r={6 + (i % 3) * 3} fill="#e6f7ff" opacity={0.7 * (1 - k)} />;
          })}
        </g>
        <path d={humpD} fill="none" stroke="#e9fbff" strokeWidth={8} />
        <path d={`M-150,${py + 60} C-140,${py + 20} -100,${py + 4} -60,${py + 2}`} stroke="#ffffff" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.85} />
        {/* the tap */}
        <g transform="translate(150 -560)">
          <rect x={-6} y={-16} width={48} height={24} rx={6} fill="#9aa6b0" stroke="#fff" strokeWidth={3} />
          <rect x={30} y={-4} width={16} height={34} rx={4} fill="#9aa6b0" />
          <rect x={10} y={-34} width={10} height={20} fill="#c94a3a" />
        </g>
      </g>}
      {xray > 0.01 && <g opacity={xray}>
        <path d={humpD} fill="#18324a" opacity={0.75} />
        <g clipPath={`url(#hc${u})`}>
          {Array.from({length: 16}).map((_, i) => {
            const cx = -180 + random(`fx${i}`) * 320, cy = -560 - random(`fy${i}`) * 240 * ph;
            const r = 30 + random(`fr${i}`) * 34 + Math.sin(t * 0.1 + i) * 3;
            return <g key={i}><circle cx={cx} cy={cy} r={r} fill={FAT} stroke={FAT_D} strokeWidth={5} /><circle cx={cx - r * 0.3} cy={cy - r * 0.3} r={r * 0.25} fill="#fff6c8" /></g>;
          })}
        </g>
        <path d={humpD} fill="none" stroke="#7ff0ff" strokeWidth={6} />
      </g>}
      {/* rim light along the back */}
      <path d={`M-200,-540 Q${c1x},${c1y} ${px},${py} Q${c2x},${c2y} 150,-540`} stroke="#fff2c2" strokeWidth={7} fill="none" opacity={tank > 0.5 || xray > 0.5 ? 0 : 0.85} />
      {/* near legs */}
      {leg(-210, 0, true)}
      {leg(210, Math.PI)}
      {/* neck + head (lowered by `down`) */}
      <g transform={`rotate(${down * 62} 240 -470)`}>
        <path d="M200,-520 C300,-500 330,-560 350,-700 C356,-740 300,-760 290,-720 C270,-610 250,-570 190,-560 Z" fill={FUR} />
        <path d="M200,-470 C300,-470 360,-560 372,-690" stroke={FUR} strokeWidth={70} fill="none" strokeLinecap="round" />
        <path d="M232,-456 C320,-470 372,-560 392,-690" stroke={FUR_D} strokeWidth={10} fill="none" opacity={0.5} />
        <path d="M300,-740 C310,-640 290,-560 220,-540" stroke="#fff2c2" strokeWidth={6} fill="none" opacity={0.8} />
        <g transform="translate(360 -760)">
          {/* ear */}
          <path d="M-40,-30 C-56,-66 -30,-74 -16,-44 Z" fill={FUR_D} />
          {/* head */}
          <path d="M-60,-10 C-56,-60 20,-70 80,-46 C130,-28 156,0 150,30 C144,52 120,58 96,54 L-30,40 C-56,30 -62,10 -60,-10 Z" fill={FUR} />
          <path d="M-56,-24 C-20,-62 50,-62 100,-40" stroke="#fff2c2" strokeWidth={6} fill="none" opacity={0.85} />
          {/* droopy lower lip chews */}
          <path d={`M60,${44 + jaw * 6} C90,${66 + jaw * 12} 140,${62 + jaw * 10} 146,${40 + jaw * 4} C120,${52 + jaw * 4} 90,${50} 60,44 Z`} fill={FUR_D} />
          <path d="M120,36 C134,40 146,36 150,30" stroke={DARK} strokeWidth={4} fill="none" />
          <ellipse cx={136} cy={6} rx={9} ry={5} fill={DARK} transform="rotate(-20 136 6)" />
          {/* sleepy eye with heavy lid and long lashes */}
          <g transform="translate(20 -18)">
            {blink ? <path d="M-22,0 Q0,10 22,0" stroke={DARK} strokeWidth={6} fill="none" strokeLinecap="round" />
              : <><ellipse rx={20} ry={15} fill="#fff" /><circle cx={4} cy={2} r={10} fill="#2a1a0e" /><circle cx={0} cy={-2} r={4} fill="#fff" />
                <path d={`M-24,${-2 - worried * 6} C-10,${-18 + worried * 4} 10,-18 24,${-4 + worried * 8}`} fill={FUR_D} stroke={DARK} strokeWidth={4} /></>}
            {[-14, -4, 6, 16].map((x, i) => <path key={i} d={`M${x},-10 l${-4 + i * 3},-16`} stroke={DARK} strokeWidth={4} strokeLinecap="round" />)}
            {worried > 0.05 && <path d={`M-30,${-40} l40,${10 * worried}`} stroke={DARK} strokeWidth={7} strokeLinecap="round" opacity={worried} />}
          </g>
        </g>
      </g>
    </g>
  );
};

// a simple water-drop icon
const Drop: React.FC<{x: number; y: number; s?: number; op?: number; color?: string}> = ({x, y, s = 1, op = 1, color = WATER}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    <path d="M0,-90 C30,-40 60,-6 60,30 C60,66 32,90 0,90 C-32,90 -60,66 -60,30 C-60,-6 -30,-40 0,-90 Z" fill={color} stroke="#fff" strokeWidth={7} />
    <path d="M-28,20 C-30,0 -20,-16 -10,-26" stroke="#e6f7ff" strokeWidth={10} fill="none" strokeLinecap="round" />
  </g>
);

// ---------------------------------------------------------------- 1. hook: a huge camel strides in, chewing; the water drop over its hump gets a red cross
export const CmHook: React.FC<V> = ({f, fps}) => {
  const pop = spring({frame: f - 2, fps, config: {damping: 9}});
  const cross = spring({frame: f - 14, fps, config: {damping: 8, mass: 0.7}});
  const shake = f > 14 && f < 26 ? 7 : 0;
  return (
    <AbsoluteFill>
      <Thar t={f + 60} sunX={250} sunY={700} shake={shake} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 30% 40%, rgba(255,200,90,0.45) 0%, rgba(0,0,0,0) 55%)', mixBlendMode: 'screen'}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(${400 + Math.sin(f * 0.11) * 8} ${1840}) scale(1.35)`}>
          <Camel t={f} walk={1} chew={1} />
        </g>
        {/* the "water" drop above the hump, crossed out */}
        <g transform={`translate(360 900) scale(${pop})`}>
          <circle r={130} fill="rgba(255,255,255,0.35)" />
          <Drop x={0} y={0} s={1.05} />
          <g transform={`scale(${cross}) rotate(${(1 - cross) * -40})`}>
            <path d="M-110,-110 L110,110 M110,-110 L-110,110" stroke="#e8282c" strokeWidth={34} strokeLinecap="round" style={{filter: 'drop-shadow(0 6px 0 rgba(0,0,0,0.35))'}} />
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2. the myth: hump drawn as a sloshing water tank... then a red MYTH stamp
export const CmTank: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const stampAt = Math.round(dur * 0.55);
  const stamp = spring({frame: f - stampAt, fps, config: {damping: 9, mass: 0.6}});
  const shake = f > stampAt && f < stampAt + 12 ? 10 : 0;
  const q = interpolate(p, [0.05, 0.2], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Thar t={f + 200} sunX={860} sunY={520} shake={shake} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(470 1780) scale(1.25)`}>
          <Camel t={f} tank={1} chew={0.5} />
        </g>
        {/* thought bubbles: "people think..." */}
        {[0, 1, 2].map(i => (
          <text key={i} x={240 + i * 130} y={780 - (i % 2) * 40 + Math.sin(f * 0.1 + i) * 10} fontSize={90} fontWeight={800} fontFamily={TITLE_FONT} fill={CREAM} opacity={q * (1 - stamp)}
            style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.7)', strokeWidth: 9}}>?</text>
        ))}
        {/* MYTH stamp slams over it */}
        <g transform={`translate(540 1080) rotate(-12) scale(${2.4 - 1.4 * stamp})`} opacity={stamp}>
          <rect x={-230} y={-90} width={460} height={180} rx={24} fill="rgba(232,40,44,0.18)" stroke="#e8282c" strokeWidth={16} />
          <text y={42} fontSize={124} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill="#e8282c" letterSpacing={8}>MYTH</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. the truth: an x-ray scan reveals fat; food icons fly into the "stock"
const Grass: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-24, -8, 8, 24].map((dx, i) => <path key={i} d={`M${dx * 0.4},30 Q${dx},-10 ${dx * 1.6},-46`} stroke={i % 2 ? '#6fbf3a' : '#4f9a2a'} strokeWidth={12} fill="none" strokeLinecap="round" />)}
  </g>
);
const DateFruit: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse rx={22} ry={34} fill="#7a3a14" /><ellipse cx={-7} cy={-12} rx={6} ry={12} fill="#b8642a" />
  </g>
);
export const CmFat: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const scan = interpolate(p, [0.05, 0.45], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const feed = interpolate(p, [0.5, 0.95], [0, 1], clamp);
  // camel local -> screen: translate(560 1760) scale(1.15)
  const sx = (x: number) => 560 + x * 1.15, sy = (y: number) => 1760 + y * 1.15;
  const scanX = sx(-240) + scan * (sx(200) - sx(-240));
  return (
    <AbsoluteFill>
      <Thar t={f + 400} sunX={250} sunY={560} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform="translate(560 1760) scale(1.15)">
          <Camel t={f} xray={scan} chew={0.6} />
        </g>
        {/* scanner beam */}
        {scan > 0.01 && scan < 0.99 && <g>
          <rect x={scanX - 6} y={sy(-860)} width={12} height={sy(-380) - sy(-860)} fill="#7ff0ff" style={{filter: 'drop-shadow(0 0 18px #7ff0ff)'}} />
          <rect x={scanX - 80} y={sy(-860)} width={80} height={sy(-380) - sy(-860)} fill="#7ff0ff" opacity={0.15} />
        </g>}
        {/* food flies into the hump */}
        {Array.from({length: 6}).map((_, i) => {
          const k = interpolate(feed, [i * 0.12, i * 0.12 + 0.35], [0, 1], clamp);
          if (k <= 0 || k >= 1) return null;
          const x0 = i % 2 ? 1000 : 80, y0 = 1000 + i * 40;
          const x = interpolate(k, [0, 1], [x0, sx(-40)]), y = interpolate(k, [0, 1], [y0, sy(-640)]) - Math.sin(k * Math.PI) * 160;
          return i % 2 ? <DateFruit key={i} x={x} y={y} s={1.2 * (1 - k * 0.5)} /> : <Grass key={i} x={x} y={y} s={1.2 * (1 - k * 0.5)} />;
        })}
        <Label x={sx(-40)} y={sy(-930)} text="Charbi" size={76} color={FAT} font={TITLE_FONT} op={interpolate(scan, [0.6, 0.9], [0, 1], clamp)} />
        <Label x={540} y={1440} text="Khaane Ka Stock" size={56} color={CREAM} op={interpolate(feed, [0.1, 0.3], [0, 1], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. no food: the fat meter drains and the hump flops over (funny)
export const CmFlop: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const drain = interpolate(p, [0.08, 0.6], [1, 0.5], {...clamp, easing: Easing.inOut(Easing.quad)});
  const flop = spring({frame: f - Math.round(dur * 0.55), fps, config: {damping: 6, mass: 0.9}});
  const label = spring({frame: f - Math.round(dur * 0.62), fps, config: {damping: 8}});
  return (
    <AbsoluteFill>
      <Thar t={f + 700} sunX={540} sunY={520} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 27%, rgba(255,120,40,0.35) 0%, rgba(0,0,0,0) 50%)', mixBlendMode: 'screen'}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform="translate(520 1790) scale(1.25)">
          <Camel t={f} hump={drain} flop={flop} chew={0.2} worried={flop} />
        </g>
        {/* empty bowl: no food */}
        <g transform="translate(900 1720)">
          <path d="M-90,-30 L90,-30 C80,30 40,50 0,50 C-40,50 -80,30 -90,-30 Z" fill="#8a5a34" stroke="#fff" strokeWidth={5} />
          <ellipse cy={-30} rx={90} ry={16} fill="#5a3a1c" />
        </g>
        {/* fat meter */}
        <g transform="translate(540 760)">
          <Label x={0} y={-40} text="Charbi" size={50} color={FAT} />
          <rect x={-260} y={0} width={520} height={56} rx={28} fill="rgba(0,0,0,0.55)" stroke="#fff" strokeWidth={5} />
          <rect x={-252} y={8} width={504 * Math.max(0.06, (drain - 0.5) * 2)} height={40} rx={20} fill={drain < 0.65 ? '#e8402e' : FAT} />
        </g>
        {/* sweat drop + "latak gaya" */}
        {flop > 0.1 && <Drop x={760} y={980 + (f % 30)} s={0.3} op={flop} />}
        <g transform={`translate(540 1000) scale(${label})`}>
          <Label x={0} y={0} text="Latak Gaya!" size={72} color={GOLD} font={TITLE_FONT} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- red blood cells (round disc vs camel oval)
const Cell: React.FC<{x: number; y: number; rx: number; ry: number; rot?: number; op?: number}> = ({x, y, rx, ry, rot = 0, op = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={op}>
    <ellipse rx={rx} ry={ry} fill={BLOOD} stroke="#ff8a8a" strokeWidth={Math.max(3, rx * 0.08)} />
    <ellipse rx={rx * 0.55} ry={ry * 0.5} fill="#9a1a2a" opacity={0.7} />
    <ellipse cx={-rx * 0.35} cy={-ry * 0.4} rx={rx * 0.2} ry={ry * 0.12} fill="#fff" opacity={0.4} />
  </g>
);

// ---------------------------------------------------------------- 5. re-hook: magnifier on the neck, then dive into a blood vessel
export const CmBlood: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const lens = interpolate(p, [0.05, 0.3], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const dive = interpolate(p, [0.32, 0.5], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const inside = interpolate(p, [0.45, 0.55], [0, 1], clamp);
  const zx = 760, zy = 1040; // the neck on screen
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: 1 - inside, transform: `scale(${1 + dive * 7})`, transformOrigin: `${zx}px ${zy}px`}}>
        <Thar t={f + 900} late={1} sunX={300} sunY={760} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <g transform="translate(470 1760) scale(1.2)"><Camel t={f} chew={0.4} /></g>
          <g transform={`translate(${zx} ${zy}) scale(${lens})`}>
            <circle r={150} fill="rgba(200,40,58,0.35)" stroke="#fff" strokeWidth={14} />
            {Array.from({length: 6}).map((_, i) => <Cell key={i} x={-80 + ((i * 50 + f * 3) % 180)} y={-60 + (i % 3) * 55} rx={30} ry={18} rot={10} />)}
            <path d="M106,106 L210,210" stroke="#5a3a1c" strokeWidth={30} strokeLinecap="round" />
          </g>
        </svg>
      </AbsoluteFill>
      {/* inside the vessel: a river of oval cells */}
      <AbsoluteFill style={{opacity: inside}}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #ff6a6a 0%, #b81c34 45%, #4a0610 100%)'}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          {/* vessel walls */}
          <path d={`M-20,560 C300,${520 + Math.sin(f * 0.08) * 20} 700,${600 - Math.sin(f * 0.08) * 20} 1100,540`} stroke="#ff9aa0" strokeWidth={30} fill="none" opacity={0.5} />
          <path d={`M-20,1520 C300,${1560 + Math.sin(f * 0.08) * 20} 700,${1480 - Math.sin(f * 0.08) * 20} 1100,1540`} stroke="#ff9aa0" strokeWidth={30} fill="none" opacity={0.5} />
          {Array.from({length: 26}).map((_, i) => {
            const sp = 4 + random(`v${i}`) * 5;
            const x = ((random(`cx${i}`) * 1400 + f * sp) % 1400) - 160;
            const y = 640 + random(`cy${i}`) * 820 + Math.sin(f * 0.07 + i) * 16;
            const s = 0.7 + random(`cs${i}`) * 0.8;
            return <Cell key={i} x={x} y={y} rx={62 * s} ry={34 * s} rot={-15 + random(`cr${i}`) * 30 + Math.sin(f * 0.05 + i) * 10} />;
          })}
          {/* sparkles: "magic" */}
          {Array.from({length: 10}).map((_, i) => {
            const k = ((f + i * 9) % 40) / 40;
            const x = 200 + random(`gx${i}`) * 680, y = 700 + random(`gy${i}`) * 700;
            return <path key={i} d={`M${x},${y - 24 * (1 - k)} L${x + 6},${y} L${x},${y + 24 * (1 - k)} L${x - 6},${y} Z M${x - 24 * (1 - k)},${y} L${x},${y + 6} L${x + 24 * (1 - k)},${y} L${x},${y - 6} Z`} fill="#fff6c0" opacity={inside * (1 - k)} />;
          })}
          <Label x={540} y={1040} text="Khoon" size={90} color={CREAM} font={TITLE_FONT} op={interpolate(p, [0.6, 0.72], [0, 1], clamp)} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. round cell bursts, the camel's oval cell swells and holds
export const CmCells: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const fill = interpolate(p, [0.12, 0.62], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const burstAt = 0.5;
  const burst = interpolate(p, [burstAt, burstAt + 0.08], [0, 1], clamp);
  const good = spring({frame: f - Math.round(dur * 0.66), fps, config: {damping: 8}});
  const lx = 330, rx = 750, cy = 1020;
  const roundS = 1 + 0.55 * interpolate(fill, [0, 0.8], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #e0485a 0%, #8a1426 55%, #2e040c 100%)'}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <line x1={540} y1={640} x2={540} y2={1480} stroke="#fff" strokeWidth={4} strokeDasharray="14 14" opacity={0.45} />
        {/* water drops flow into both cells */}
        {Array.from({length: 10}).map((_, i) => {
          const k = ((f * 1.6 + i * 12) % 60) / 60;
          const side = i % 2 ? rx : lx;
          if (side === lx && burst > 0.5) return null;
          return <Drop key={i} x={side + (i % 3 - 1) * 40} y={interpolate(k, [0, 1], [640, cy - 40])} s={0.22} op={(1 - k) * (fill < 0.98 ? 1 : 0)} />;
        })}
        {/* left: an ordinary round cell swells and pops */}
        {burst < 0.5 ? <Cell x={lx} y={cy} rx={110 * roundS} ry={110 * roundS} op={1 - burst} /> : null}
        {burst > 0 && <g opacity={1 - interpolate(p, [burstAt + 0.08, burstAt + 0.3], [0, 1], clamp)}>
          {Array.from({length: 12}).map((_, i) => {
            const a = i * 0.524, d = 60 + burst * 200;
            return <circle key={i} cx={lx + Math.cos(a) * d} cy={cy + Math.sin(a) * d} r={18 - burst * 6} fill={BLOOD} stroke="#ff8a8a" strokeWidth={4} />;
          })}
          <text x={lx} y={cy + 30} fontSize={96} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill={CREAM} style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.7)', strokeWidth: 10}}>POP!</text>
        </g>}
        {/* right: the camel's oval cell swells a lot and holds */}
        <g transform={`translate(${rx} ${cy}) scale(${1 + fill * 0.55 + good * 0.06 * Math.sin(f * 0.3)}) translate(${-rx} ${-cy})`}>
          <Cell x={rx} y={cy} rx={95} ry={58} />
        </g>
        {good > 0.05 && <g transform={`translate(${rx} ${cy - 210}) scale(${good})`}>
          <circle r={48} fill="#2fbf8a" stroke="#fff" strokeWidth={6} />
          <path d="M-22,0 L-6,18 L24,-16" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>}
        <Label x={lx} y={1400} text="Aam Cell" size={50} color={CREAM} />
        <Label x={rx} y={1400} text="Oont Ka Cell" size={50} color={TEAL} font={TITLE_FONT} />
        <Label x={rx} y={1462} text="Phoola, Phata Nahi" size={36} color="#9ff0c8" op={good} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7. payoff: drinking at a village trough, litres counter + stopwatch
export const CmDrink: React.FC<V> = ({f, dur, fps, sc}) => {
  const p = f / Math.max(1, dur);
  const level = interpolate(p, [0.05, 0.75], [1, 0.12], clamp);
  const hand = interpolate(p, [0.05, 0.75], [0, 330], clamp);
  return (
    <AbsoluteFill>
      <Thar t={f + 1100} sunX={880} sunY={600} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {/* stone trough */}
        <rect x={90} y={1430} width={60} height={300} fill="#9a7450" /><rect x={340} y={1430} width={60} height={300} fill="#9a7450" />
        <path d="M40,1740 L450,1740 L430,1700 L60,1700 Z" fill="#8a6440" />
        <g transform="translate(245 1550)">
          <path d="M-190,-120 L190,-120 L170,0 L-170,0 Z" fill="#b48a62" stroke="#7a5a3a" strokeWidth={6} />
          <rect x={-170} y={-120 + (1 - level) * 90} width={340} height={Math.max(4, level * 90)} fill={WATER} />
          <path d={`M-170,${-120 + (1 - level) * 90} q40,${Math.sin(f * 0.3) * 6} 85,0 t85,0 t85,0 t85,0`} stroke="#e6f7ff" strokeWidth={4} fill="none" />
          <rect x={-200} y={-136} width={400} height={22} rx={8} fill="#c8a078" />
        </g>
        {/* the camel, facing left, head down in the trough, gulping */}
        <g transform={`translate(880 1790) scale(-1.05 1.05)`}>
          <Camel t={f} down={1} chew={0} hump={1} />
        </g>
        {/* gulp rings */}
        {[0, 1, 2].map(i => {
          const k = ((f + i * 10) % 30) / 30;
          return <ellipse key={i} cx={245} cy={1450 + (1 - level) * 90} rx={30 + k * 90} ry={8 + k * 16} fill="none" stroke="#e6f7ff" strokeWidth={4} opacity={1 - k} />;
        })}
        {/* stopwatch */}
        <g transform="translate(270 1130)">
          <circle r={70} fill="rgba(10,10,20,0.6)" stroke={CREAM} strokeWidth={8} />
          <rect x={-12} y={-94} width={24} height={20} rx={6} fill={CREAM} />
          <line x1={0} y1={0} x2={Math.sin(hand * Math.PI / 180) * 52} y2={-Math.cos(hand * Math.PI / 180) * 52} stroke={GOLD} strokeWidth={8} strokeLinecap="round" />
          <circle r={8} fill={GOLD} />
        </g>
      </svg>
      <BigNumber f={f} dur={dur} fps={fps} to={sc.counter?.to ?? 100} label={sc.counter?.label ?? ''} top={620} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 8. outro: sunset silhouette, "Paani ya Charbi?" two big choices
export const CmOutro: React.FC<V> = ({f, fps}) => {
  const a = spring({frame: f - 4, fps, config: {damping: 10}});
  const b = spring({frame: f - 10, fps, config: {damping: 10}});
  const vs = spring({frame: f - 16, fps, config: {damping: 7}});
  const bob = (ph: number) => Math.sin(f * 0.12 + ph) * 10;
  return (
    <AbsoluteFill>
      <Thar t={f + 1300} late={1} sunX={540} sunY={1150} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {/* a caravan of silhouettes walking the dune ridge */}
        {[0, 1, 2].map(i => (
          <g key={i} transform={`translate(${((f * 1.2 + i * 300) % 1500) - 200} 1330) scale(0.32)`} opacity={0.85}>
            <g style={{filter: 'brightness(0.25)'}}><Camel t={f + i * 20} walk={1} chew={0} /></g>
          </g>
        ))}
        {/* choice A: water */}
        <g transform={`translate(${330} ${880 + bob(0)}) scale(${a})`}>
          <circle r={150} fill="rgba(28,124,196,0.85)" stroke="#fff" strokeWidth={8} />
          <Drop x={0} y={-10} s={0.9} />
        </g>
        <Label x={330} y={1110} text="Paani" size={64} color={CREAM} font={TITLE_FONT} op={a} />
        {/* choice B: fat */}
        <g transform={`translate(${750} ${880 + bob(1.5)}) scale(${b})`}>
          <circle r={150} fill="rgba(232,169,42,0.9)" stroke="#fff" strokeWidth={8} />
          {[[-40, -30, 50], [40, -20, 44], [0, 40, 56], [-50, 50, 30], [55, 55, 28]].map(([x, y, r], i) => (
            <g key={i}><circle cx={x} cy={y} r={r} fill={FAT} stroke={FAT_D} strokeWidth={5} /><circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.25} fill="#fff6c8" /></g>
          ))}
        </g>
        <Label x={750} y={1110} text="Charbi" size={64} color={CREAM} font={TITLE_FONT} op={b} />
        <g transform={`translate(540 880) scale(${vs})`}>
          <circle r={70} fill="#141414" stroke={GOLD} strokeWidth={7} />
          <text y={22} fontSize={60} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill={GOLD}>YA</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const CAMEL_VISUALS: Record<string, React.FC<V>> = {
  cm_hook: CmHook, cm_tank: CmTank, cm_fat: CmFat, cm_flop: CmFlop, cm_blood: CmBlood, cm_cells: CmCells, cm_drink: CmDrink, cm_outro: CmOutro,
};
