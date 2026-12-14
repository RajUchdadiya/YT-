import React from 'react';
import {AbsoluteFill, interpolate, random, spring, Easing} from 'remotion';
import {FONT, TITLE_FONT, CREAM, GOLD, TEAL} from './Text';
import {Scene} from '../types';

// Honey badger (bijju) vs cobra (Hindi channel, 2026-12-11). A versus story with no gore: strikes, dodges,
// a knock-out and a comeback, and the "lock and key" reason the venom fails. Original flat-vector art with
// depth (sky + sun / far hills / acacias / ground / swaying foreground grass), rim light from the sun, idle motion.
// All labels stay inside the phone safe zone (x 170-910, y 190-1490). On-screen text is Hinglish (owner 2026-12-11).
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080, H = 1920;
const FUR = '#141313', SILVER = '#dfe4e6', SILVER_D = '#9ea7ac', CLAW = '#efe2c0';
const SNAKE = '#a07a36', SNAKE_D = '#6e5222', THROAT = '#ecd696';

const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; op?: number; font?: string}> = ({x, y, text, size = 46, color = CREAM, op = 1, font = FONT}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} textAnchor="middle" fontFamily={font} opacity={op}
    style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.8)', strokeWidth: 9}}>{text}</text>
);

// ---------------------------------------------------------------- bright savanna backdrop (4 layers)
const Acacia: React.FC<{x: number; y: number; s: number; c: string}> = ({x, y, s, c}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-6,0 L-10,-150 L-60,-210 M-8,-150 L40,-220 M-9,-110 L-40,-150" stroke={c} strokeWidth={14} fill="none" strokeLinecap="round" />
    <ellipse cx={-10} cy={-230} rx={150} ry={36} fill={c} />
    <ellipse cx={30} cy={-250} rx={90} ry={24} fill={c} />
  </g>
);
export const Savanna: React.FC<{t: number; sunX?: number; sunY?: number; late?: number; shake?: number}> = ({t, sunX = 760, sunY = 1060, late = 0, shake = 0}) => {
  const u = React.useId().replace(/:/g, '');
  const top = late > 0.5 ? '#3d6fa8' : '#2f97d6', mid = late > 0.5 ? '#f2b56a' : '#a8dcf2', low = late > 0.5 ? '#ff9a4a' : '#ffd98a';
  return (
    <AbsoluteFill style={{transform: shake ? `translate(${Math.sin(t * 2.1) * shake}px, ${Math.cos(t * 1.7) * shake * 0.6}px)` : undefined}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id={`sv${u}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={top} /><stop offset="0.42" stopColor={mid} /><stop offset="0.64" stopColor={low} /><stop offset="0.66" stopColor="#e7a85a" /><stop offset="1" stopColor="#a8642a" />
          </linearGradient>
          <radialGradient id={`sg${u}`}><stop offset="0" stopColor="#fffbe8" stopOpacity="1" /><stop offset="0.3" stopColor="#ffe9a8" stopOpacity="0.7" /><stop offset="1" stopColor="#ffd070" stopOpacity="0" /></radialGradient>
        </defs>
        <rect width={W} height={H} fill={`url(#sv${u})`} />
        <circle cx={sunX} cy={sunY} r={460} fill={`url(#sg${u})`} />
        <circle cx={sunX} cy={sunY} r={95} fill="#fffaf0" />
        {/* soft clouds drifting */}
        {[0, 1, 2].map(i => {
          const x = ((i * 420 + t * (0.4 + i * 0.15)) % 1500) - 200;
          return <g key={i} opacity={0.75}><ellipse cx={x} cy={420 + i * 120} rx={150} ry={34} fill="#ffffff" /><ellipse cx={x + 70} cy={400 + i * 120} rx={90} ry={34} fill="#ffffff" /></g>;
        })}
        {/* far hills */}
        <path d="M-40,1250 C160,1170 320,1210 500,1180 C700,1150 860,1220 1120,1170 L1120,1280 L-40,1280 Z" fill="#c98a52" opacity={0.7} />
        {/* mid: acacias */}
        <Acacia x={170} y={1262} s={1.1} c="#5c3a1e" />
        <Acacia x={930} y={1268} s={0.8} c="#6a4524" />
        <Acacia x={620} y={1258} s={0.5} c="#7a5230" />
        {/* ground with grass tufts */}
        <rect y={1260} width={W} height={H - 1260} fill="#d39a54" />
        <path d="M0,1260 L1080,1260 L1080,1330 C800,1300 300,1320 0,1300 Z" fill="#e8b46a" />
        {Array.from({length: 26}).map((_, i) => {
          const x = random(`gx${i}`) * W, y = 1320 + random(`gy${i}`) * 560;
          const sw = Math.sin(t * 0.08 + i) * 4;
          return <path key={i} d={`M${x},${y} l${-10 + sw},-36 M${x},${y} l${sw},-46 M${x},${y} l${10 + sw},-34`} stroke="#9a6430" strokeWidth={5} strokeLinecap="round" />;
        })}
        {/* drifting dust */}
        {Array.from({length: 18}).map((_, i) => {
          const x = (random(`dx${i}`) * W + t * (0.8 + random(`dv${i}`))) % W;
          const y = 900 + random(`dy${i}`) * 800 + Math.sin(t * 0.05 + i) * 16;
          return <circle key={i} cx={x} cy={y} r={2 + random(`dr${i}`) * 3} fill="#fff1c8" opacity={0.3 + 0.4 * Math.abs(Math.sin(t * 0.07 + i))} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};
// foreground grass silhouettes (nearest layer, sways)
const FrontGrass: React.FC<{t: number}> = ({t}) => (
  <g>
    {Array.from({length: 34}).map((_, i) => {
      const x = i * 34 - 20, h = 90 + random(`fg${i}`) * 140, sw = Math.sin(t * 0.06 + i * 0.7) * 14;
      return <path key={i} d={`M${x},1930 Q${x + sw * 0.5},${1930 - h * 0.6} ${x + sw},${1930 - h}`} stroke="#3a2410" strokeWidth={12} fill="none" strokeLinecap="round" />;
    })}
  </g>
);

// ---------------------------------------------------------------- the honey badger, side view (ground at y=0, facing right)
// look: 0 = facing forward, 1 = head whipped round to face backwards. jaw: mouth open. sleep: eyes shut.
export const BadgerSide: React.FC<{t: number; jaw?: number; look?: number; sleep?: boolean; scruff?: number; walk?: number}> = ({t, jaw = 0, look = 0, sleep, scruff = 0, walk = 0}) => {
  const breathe = Math.sin(t * 0.1) * 3;
  const leg = (ph: number) => Math.sin(t * 0.35 + ph) * 16 * walk;
  const headSX = interpolate(look, [0, 0.5, 1], [1, 0.15, -1]);
  const headX = interpolate(look, [0, 1], [0, -380]);
  return (
    <g>
      {/* legs + claws */}
      {[[-190, 0], [-120, 2], [150, 1], [210, 3]].map(([x, ph], i) => (
        <g key={i} transform={`translate(${x + leg(ph)} 0)`}>
          <path d="M-26,-90 L-30,-6 L30,-6 L28,-90 Z" fill={i % 2 ? '#0c0b0b' : FUR} />
          {[-18, -4, 10].map(c => <path key={c} d={`M${c + 14},-6 q16,4 22,-6`} stroke={CLAW} strokeWidth={6} fill="none" strokeLinecap="round" />)}
        </g>
      ))}
      {/* tail */}
      <path d="M-250,-120 C-300,-140 -330,-120 -326,-92 C-300,-104 -276,-104 -246,-92 Z" fill={FUR} />
      {/* body */}
      <path d={`M-262,-70 C-258,${-170 - breathe} -110,${-210 - breathe} 60,-204 C170,-200 240,-160 266,-110 L266,-60 C160,-30 -120,-30 -252,-50 Z`} fill={FUR} />
      {/* silver-white mantle (the skin gets pulled up at the scruff when grabbed) */}
      <path d={`M-262,-70 C-258,${-170 - breathe} -110,${-210 - breathe} 60,-204 C170,-200 240,-160 266,-110 L268,-86 C200,-122 120,-140 40,-140 C-80,-140 -200,-112 -262,-58 Z`} fill={SILVER} />
      <path d={`M-262,-70 C-258,${-170 - breathe} -110,${-210 - breathe} 60,-204 C170,-200 240,-160 266,-110`} stroke="#ffffff" strokeWidth={6} fill="none" opacity={0.9} />
      <path d="M-240,-90 C-170,-150 -60,-170 40,-170 C130,-170 200,-150 262,-112" stroke={SILVER_D} strokeWidth={9} fill="none" opacity={0.55} />
      {scruff > 0.01 && <path d={`M-170,-196 C-120,${-200 - scruff * 60} -90,${-206 - scruff * 70} -60,${-208 - scruff * 70} C-30,${-206 - scruff * 70} 0,${-200 - scruff * 60} 30,-204 Z`} fill={SILVER} stroke="#ffffff" strokeWidth={4} />}
      {/* head (flips round when it turns back to bite) */}
      <g transform={`translate(${250 + headX} -120) scale(${headSX} 1)`}>
        <path d="M-20,-60 C40,-84 110,-62 142,-16 C154,4 146,26 124,32 L0,46 C-20,20 -30,-30 -20,-60 Z" fill={FUR} />
        <path d="M-24,-66 C40,-92 100,-76 130,-40 C90,-50 40,-50 -4,-30 Z" fill={SILVER} />
        <ellipse cx={22} cy={-58} rx={16} ry={12} fill={FUR} stroke={SILVER_D} strokeWidth={3} />
        {sleep ? <path d="M60,-22 Q74,-14 88,-22" stroke={SILVER_D} strokeWidth={5} fill="none" strokeLinecap="round" />
          : <><circle cx={76} cy={-20} r={10} fill="#2a2a2a" stroke="#ffd98a" strokeWidth={2} /><circle cx={73} cy={-23} r={3.5} fill="#fff" /></>}
        <ellipse cx={146} cy={2} rx={14} ry={11} fill="#050505" />
        <g transform={`rotate(${jaw * 22} 40 32)`}>
          <path d="M40,28 L132,22 C136,34 124,44 110,46 L44,50 Z" fill={FUR} />
          {jaw > 0.1 && [60, 78, 96, 114].map(x => <polygon key={x} points={`${x},25 ${x + 6},10 ${x + 12},25`} fill="#f7f2e4" />)}
        </g>
        {jaw > 0.1 && <path d="M48,30 L126,24 L122,30 L52,40 Z" fill="#7a2a32" opacity={jaw} />}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- badger face, front view (the hook close-up)
export const BadgerFace: React.FC<{t: number; snarl?: number}> = ({t, snarl = 1}) => {
  const bl = ((t + 30) % 95) < 4;
  const m = 0.35 + 0.65 * snarl;
  const u = React.useId().replace(/:/g, '');
  return (
    <g>
      <defs><linearGradient id={`cap${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#eef1f2" /><stop offset="1" stopColor="#a9b2b7" /></linearGradient></defs>
      {/* neck/shoulders */}
      <path d="M-330,420 C-320,180 -200,120 0,120 C200,120 320,180 330,420 Z" fill={FUR} />
      {/* head */}
      <ellipse cx={0} cy={0} rx={270} ry={225} fill={FUR} />
      {/* small ears */}
      <ellipse cx={-238} cy={-96} rx={42} ry={30} fill={SILVER_D} /><ellipse cx={238} cy={-96} rx={42} ry={30} fill={SILVER_D} />
      {/* the silver-grey mantle covers the whole crown, with a furry edge just above the eyes */}
      <path d={`M-272,-40 C-300,-330 300,-330 272,-40 ${Array.from({length: 13}).map((_, i) => {
        const x = 272 - (i + 1) * (544 / 13), y = -64 - Math.sin(((i + 1) / 13) * Math.PI) * 18;
        return `L${x + 21},${y + 14} L${x},${y}`;
      }).join(' ')} Z`} fill={`url(#cap${u})`} />
      {Array.from({length: 22}).map((_, i) => {
        const a = -2.6 + (i / 21) * 2.2, r = 150 + (i % 3) * 40;
        return <path key={i} d={`M${Math.cos(a) * r},${-40 + Math.sin(a) * r * 0.9} l${Math.cos(a) * 26},${Math.sin(a) * 22}`} stroke="#8f989d" strokeWidth={5} strokeLinecap="round" opacity={0.55} />;
      })}
      <path d="M-272,-40 C-300,-330 300,-330 272,-40" stroke="#ffffff" strokeWidth={8} fill="none" />
      <path d="M-190,-150 C-110,-212 110,-212 190,-150" stroke={SILVER_D} strokeWidth={16} fill="none" opacity={0.5} />
      {/* rim light from the sun behind */}
      <path d="M266,-80 C282,10 266,110 196,170" stroke="#ffcf6a" strokeWidth={12} fill="none" opacity={0.9} />
      {/* small fierce eyes under angry brows (inner ends low) */}
      {[-1, 1].map(sd => (
        <g key={sd} transform={`translate(${sd * 92} -12)`}>
          {bl ? <path d="M-22,0 Q0,8 22,0" stroke="#555" strokeWidth={6} fill="none" />
            : <><ellipse rx={24} ry={17} fill="#3a1a0e" stroke="#ffb347" strokeWidth={4} /><circle cx={sd * -4} r={9} fill="#0a0a0a" /><circle cx={-7} cy={-6} r={5} fill="#fff" /></>}
          <path d={`M${-sd * 40},-14 L${sd * 46},-44`} stroke="#0a0a0a" strokeWidth={16} strokeLinecap="round" />
        </g>
      ))}
      {/* muzzle, nose, snarling mouth */}
      <ellipse cx={0} cy={95} rx={150} ry={112} fill="#1c1918" />
      <path d="M-60,30 C-40,10 40,10 60,30" stroke="#2e2a29" strokeWidth={10} fill="none" />
      <path d={`M-118,${110} C-80,${110 + 70 * m} 80,${110 + 70 * m} 118,110 C80,${120 + 20 * m} -80,${120 + 20 * m} -118,110 Z`} fill="#6e2430" />
      {[-80, -40, 0, 40, 80].map((x, i) => <polygon key={i} points={`${x - 12},${112} ${x},${112 + 24 * m} ${x + 12},${112}`} fill="#f7f2e4" />)}
      <polygon points={`-96,112 -84,${112 + 48 * m} -72,112`} fill="#fffaf0" />
      <polygon points={`72,112 84,${112 + 48 * m} 96,112`} fill="#fffaf0" />
      <ellipse cx={0} cy={44} rx={56} ry={36} fill="#060606" />
      <ellipse cx={-16} cy={34} rx={14} ry={8} fill="#ffffff" opacity={0.35} />
      <path d="M0,80 L0,108" stroke="#060606" strokeWidth={8} />
    </g>
  );
};

// ---------------------------------------------------------------- cobra, front view, hood spread (origin on the ground)
export const Cobra: React.FC<{t: number; hood?: number; lean?: number; rise?: number; recoil?: number}> = ({t, hood = 1, lean = 0, rise = 1, recoil = 0}) => {
  const sway = Math.sin(t * 0.09) * 18;
  const top = -720 * rise;
  const hx = sway + lean * 160 - recoil * 120;
  const tongue = (t % 24) < 10;
  return (
    <g>
      {/* coils on the ground */}
      <ellipse cx={0} cy={-20} rx={210} ry={56} fill={SNAKE_D} />
      <ellipse cx={0} cy={-40} rx={180} ry={46} fill={SNAKE} />
      <ellipse cx={-20} cy={-70} rx={130} ry={36} fill={SNAKE_D} />
      {/* rising neck */}
      <path d={`M0,-60 C${-60 + sway * 0.4},${top * 0.3} ${hx * 0.6 + 40},${top * 0.62} ${hx},${top + 250}`} stroke={SNAKE} strokeWidth={84} fill="none" strokeLinecap="round" />
      <path d={`M0,-60 C${-60 + sway * 0.4},${top * 0.3} ${hx * 0.6 + 40},${top * 0.62} ${hx},${top + 250}`} stroke={THROAT} strokeWidth={28} fill="none" strokeLinecap="round" opacity={0.75} />
      {/* hood */}
      <g transform={`translate(${hx} ${top}) scale(${0.45 + 0.55 * hood} 1)`}>
        <path d="M0,-10 C130,-10 196,90 186,230 C176,330 90,380 0,392 C-90,380 -176,330 -186,230 C-196,90 -130,-10 0,-10 Z" fill={SNAKE_D} />
        <path d="M0,6 C116,6 174,96 166,226 C158,318 82,362 0,374 C-82,362 -158,318 -166,226 C-174,96 -116,6 0,6 Z" fill={SNAKE} />
        {Array.from({length: 18}).map((_, i) => <path key={i} d={`M${-150 + (i % 6) * 60},${60 + Math.floor(i / 6) * 90} q15,12 30,0`} stroke={SNAKE_D} strokeWidth={4} fill="none" opacity={0.6} />)}
        <path d="M0,-10 C130,-10 196,90 186,230" stroke="#ffe3a0" strokeWidth={8} fill="none" opacity={0.8} />
        <path d="M0,40 C60,60 70,200 50,330 L-50,330 C-70,200 -60,60 0,40 Z" fill={THROAT} />
        {[150, 230].map(y => <path key={y} d={`M-64,${y} C-30,${y + 20} 30,${y + 20} 64,${y}`} stroke={SNAKE_D} strokeWidth={18} fill="none" />)}
      </g>
      {/* head */}
      <g transform={`translate(${hx} ${top - 26})`}>
        <path d="M-80,10 C-84,-50 -40,-70 0,-70 C40,-70 84,-50 80,10 C70,46 30,62 0,62 C-30,62 -70,46 -80,10 Z" fill={SNAKE} />
        <path d="M-60,-40 C-30,-62 30,-62 60,-40" stroke="#d8b060" strokeWidth={8} fill="none" />
        {[-1, 1].map(sd => (
          <g key={sd} transform={`translate(${sd * 38} -2)`}>
            <ellipse rx={16} ry={13} fill="#f2c230" stroke="#3a2a0a" strokeWidth={3} />
            <ellipse rx={3.5} ry={11} fill="#0a0a0a" />
            <path d={`M${-sd * 20},-8 L${sd * 22},-26`} stroke="#3a2a0a" strokeWidth={8} strokeLinecap="round" />
          </g>
        ))}
        <path d="M-40,40 Q0,52 40,40" stroke="#3a2a0a" strokeWidth={5} fill="none" />
        {tongue && <path d="M0,48 L0,92 L-12,108 M0,92 L12,108" stroke="#d8322a" strokeWidth={6} fill="none" strokeLinecap="round" />}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- 1. hook: snarling badger face-to-face with a rising cobra
export const BdHook: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const strike = interpolate(p, [0.45, 0.6, 0.75], [0, 1, 0.2], clamp);
  const dodge = interpolate(p, [0.5, 0.62], [0, 1], clamp);
  const snarl = 0.7 + 0.3 * Math.abs(Math.sin(f * 0.25));
  return (
    <AbsoluteFill>
      <Savanna t={f + 100} sunX={760} sunY={900} shake={strike > 0.8 ? 8 : 0} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 70% 48%, rgba(255,150,40,0.55) 0%, rgba(255,120,30,0.18) 35%, rgba(0,0,0,0) 60%)', mixBlendMode: 'screen'}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {/* cobra rears up behind, hood spread, and strikes */}
        <g transform={`translate(${770 - strike * 90} ${1560}) scale(1.1)`}>
          <Cobra t={f} lean={-strike} rise={interpolate(p, [0, 0.25], [0.85, 1], clamp)} />
        </g>
        {/* speed lines of the strike */}
        {strike > 0.2 && [0, 1, 2, 3].map(i => (
          <line key={i} x1={760 + i * 30} y1={900 + i * 40} x2={600 + i * 30} y2={980 + i * 40} stroke="#ffffff" strokeWidth={8} opacity={strike * 0.7} strokeLinecap="round" />
        ))}
        {/* badger face, huge, in front */}
        <g transform={`translate(${380 - dodge * 40} ${1420}) rotate(${-dodge * 6}) scale(1.3)`}>
          <BadgerFace t={f} snarl={snarl} />
        </g>
        <FrontGrass t={f} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. Guinness: "the most fearless animal"
export const BdNidar: React.FC<V> = ({f, dur, fps}) => {
  const medal = spring({frame: f - 8, fps, config: {damping: 9, mass: 0.8}});
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, #2b6f9a 0%, #143a5c 55%, #081a2c 100%)'}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {/* rotating stage rays */}
        <g transform={`rotate(${f * 0.4} 540 1150)`} opacity={0.35}>
          {Array.from({length: 14}).map((_, i) => <polygon key={i} points={`540,1150 ${540 + Math.cos(i * 0.449) * 1400},${1150 + Math.sin(i * 0.449) * 1400} ${540 + Math.cos(i * 0.449 + 0.16) * 1400},${1150 + Math.sin(i * 0.449 + 0.16) * 1400}`} fill="#ffe7a0" />)}
        </g>
        {/* spotlight + rock */}
        <ellipse cx={540} cy={1500} rx={380} ry={70} fill="#ffe7a0" opacity={0.25} />
        <path d="M200,1520 C220,1420 360,1380 540,1384 C720,1380 860,1420 880,1520 Z" fill="#5a4a3a" />
        <path d="M240,1470 C320,1410 460,1398 540,1400" stroke="#8a7458" strokeWidth={10} fill="none" />
        <g transform="translate(560 1400) scale(1.05)"><BadgerSide t={f} jaw={0.2 + 0.2 * Math.sin(f * 0.2)} /></g>
        {/* confetti sparks */}
        {Array.from({length: 26}).map((_, i) => {
          const k = ((f * 1.2 + i * 13) % 90) / 90;
          return <rect key={i} x={200 + random(`cx${i}`) * 680} y={620 + k * 800} width={14} height={8} fill={i % 3 ? GOLD : TEAL} transform={`rotate(${f * 6 + i * 40} ${200 + random(`cx${i}`) * 680} ${620 + k * 800})`} opacity={medal * (1 - k)} />;
        })}
        {/* the gold medal slams in */}
        <g transform={`translate(540 ${880}) scale(${medal}) rotate(${(1 - medal) * -30})`}>
          <polygon points="-70,-190 -20,-190 0,-60 -40,-60" fill="#d8322a" />
          <polygon points="70,-190 20,-190 0,-60 40,-60" fill="#2a6ad8" />
          <circle r={118} fill="#c9922a" />
          <circle r={100} fill="#f5c542" stroke="#fff1b0" strokeWidth={6} />
          <text y={-6} fontSize={64} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill="#7a4a10">No.1</text>
          <text y={48} fontSize={34} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill="#7a4a10">NIDAR</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. loose skin: the cobra grabs the scruff, the badger turns inside its skin
export const BdSkin: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const grab = interpolate(p, [0.08, 0.28], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const turn = interpolate(p, [0.42, 0.6], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const recoil = interpolate(p, [0.58, 0.72], [0, 1], clamp);
  const scruff = grab * (1 - recoil);
  return (
    <AbsoluteFill>
      <Savanna t={f + 300} sunX={300} sunY={1000} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {/* cobra strikes from the left and bites the loose skin */}
        <g transform={`translate(${220 - recoil * 120} 1560) scale(0.85)`}>
          <Cobra t={f} lean={grab * 1.2 - recoil * 1.6} recoil={recoil} />
        </g>
        <g transform="translate(620 1520)">
          <BadgerSide t={f} scruff={scruff} look={turn} jaw={turn > 0.6 ? 0.8 : 0} />
          {/* dashed "loose skin" outline that slides */}
          <path d={`M-286,-80 C-282,-196 -110,-${236 + scruff * 100} -60,-${238 + scruff * 110} C30,-236 200,-220 292,-126`} stroke={GOLD} strokeWidth={6} strokeDasharray="20 14" fill="none" opacity={interpolate(p, [0.15, 0.3], [0, 1], clamp)} />
        </g>
        {turn > 0.5 && <g opacity={interpolate(turn, [0.5, 0.8], [0, 1], clamp)}>
          {[0, 1, 2].map(i => <path key={i} d={`M${360 - i * 30},${1240 - i * 30} l-40,-40`} stroke="#ffffff" strokeWidth={8} strokeLinecap="round" />)}
          <Label x={540} y={1080} text="Palatvaar!" size={70} color={GOLD} font={TITLE_FONT} />
        </g>}
        <Label x={660} y={1110} text="Dheeli Khaal" size={50} color={CREAM} op={interpolate(p, [0.18, 0.3], [0, 1], clamp) * (1 - interpolate(turn, [0.3, 0.5], [0, 1], clamp))} />
        <FrontGrass t={f} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. re-hook: knocked out by the venom... and back up
export const BdKnock: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const upAt = Math.round(dur * 0.6);
  const up = spring({frame: f - upAt, fps, config: {damping: 8}});
  const hand = interpolate(p, [0, 0.6], [0, 330], clamp);
  const shakeX = f > upAt && f < upAt + 18 ? Math.sin(f * 2.4) * 16 : 0;
  return (
    <AbsoluteFill>
      <Savanna t={f + 500} late={p > 0.5 ? 1 : 0} sunX={820} sunY={1080} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {/* lying on its side, then springs back onto its feet */}
        <g transform={`translate(${560 + shakeX} ${1520 + (1 - up) * 70}) rotate(${(1 - up) * 7} 250 -60) scale(1.15 ${1.15 * (0.86 + 0.14 * up)})`}>
          <BadgerSide t={f} sleep={up < 0.3} />
        </g>
        {/* Zzz while knocked out */}
        {up < 0.2 && [0, 1, 2].map(i => {
          const k = ((f + i * 14) % 42) / 42;
          return <text key={i} x={520 + k * 90 + i * 10} y={1180 - k * 200} fontSize={50 + i * 12} fontWeight={800} fontFamily={TITLE_FONT} fill={CREAM} opacity={1 - k}
            style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.7)', strokeWidth: 7}}>Z</text>;
        })}
        {/* stopwatch: time passes */}
        <g transform="translate(760 820)" opacity={1 - up * 0.6}>
          <circle r={86} fill="rgba(10,10,20,0.6)" stroke={CREAM} strokeWidth={8} />
          <rect x={-14} y={-112} width={28} height={22} rx={6} fill={CREAM} />
          <line x1={0} y1={0} x2={Math.sin(hand * Math.PI / 180) * 64} y2={-Math.cos(hand * Math.PI / 180) * 64} stroke={GOLD} strokeWidth={8} strokeLinecap="round" />
          <circle r={9} fill={GOLD} />
        </g>
        {/* wake-up burst */}
        {up > 0.05 && <g transform={`translate(560 1080) scale(${up})`}>
          {Array.from({length: 10}).map((_, i) => <line key={i} x1={Math.cos(i * 0.628) * 90} y1={Math.sin(i * 0.628) * 90} x2={Math.cos(i * 0.628) * 150} y2={Math.sin(i * 0.628) * 150} stroke={GOLD} strokeWidth={10} strokeLinecap="round" />)}
          <text y={34} fontSize={110} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill={GOLD} style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.7)', strokeWidth: 10}}>!</text>
        </g>}
        <Label x={360} y={860} text="Behosh" size={54} color={CREAM} op={1 - up} />
        <Label x={540} y={1470} text="Phir Khada!" size={60} color={GOLD} font={TITLE_FONT} op={up} />
        <FrontGrass t={f} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. payoff: lock and key, the venom no longer fits
const Lock: React.FC<{x: number; y: number; changed?: boolean; state: number; color: string}> = ({x, y, changed, state, color}) => (
  <g transform={`translate(${x} ${y})`}>
    {/* cell membrane */}
    <rect x={-170} y={40} width={340} height={60} rx={30} fill="#3a5f86" />
    <rect x={-170} y={40} width={340} height={18} rx={9} fill="#6c97c4" />
    {/* the receptor ("lock") */}
    <path d={changed
      ? 'M-80,60 L-80,-60 C-80,-120 80,-120 80,-60 L80,60 Z M-20,-40 C-20,-70 20,-70 20,-40 L34,0 L10,0 L10,30 L-10,30 L-10,0 L-34,0 Z'
      : 'M-80,60 L-80,-60 C-80,-120 80,-120 80,-60 L80,60 Z M-22,-40 C-22,-70 22,-70 22,-40 L12,0 L12,30 L-12,30 L-12,0 Z'}
      fill={color} fillRule="evenodd" stroke="#ffffff" strokeWidth={5} />
    {changed && <rect x={-36} y={-12} width={72} height={16} rx={8} fill="#5ee0c8" />}
    {state > 0 && <circle r={150} fill={color} opacity={0.18 * state} />}
  </g>
);
const VenomKey: React.FC<{x: number; y: number; rot?: number; op?: number}> = ({x, y, rot = 0, op = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={op}>
    <circle cy={-70} r={38} fill="#7be05a" stroke="#ffffff" strokeWidth={5} style={{filter: 'drop-shadow(0 0 14px #7be05a)'}} />
    <path d="M-14,-84 L-6,-56 L2,-84 M6,-84 L14,-56 L22,-84" stroke="#1a4a10" strokeWidth={5} fill="none" transform="translate(-4 0)" />
    <rect x={-10} y={-36} width={20} height={72} fill="#7be05a" stroke="#ffffff" strokeWidth={4} />
    <rect x={10} y={10} width={18} height={12} fill="#7be05a" />
  </g>
);
export const BdLock: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const fly = interpolate(p, [0.1, 0.45], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const hit = interpolate(p, [0.45, 0.55], [0, 1], clamp);
  const bounce = interpolate(p, [0.5, 0.8], [0, 1], {...clamp, easing: Easing.out(Easing.quad)});
  const yL = interpolate(fly, [0, 1], [560, 1110]), yR = interpolate(fly, [0, 1], [560, 1110]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #1d4a6e 0%, #0d2440 60%, #050d1a 100%)'}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {/* microscope bokeh */}
        {Array.from({length: 16}).map((_, i) => (
          <circle key={i} cx={random(`bx${i}`) * W} cy={600 + random(`by${i}`) * 1200 + Math.sin(f * 0.04 + i) * 20} r={30 + random(`br${i}`) * 70} fill="#5ec8e0" opacity={0.06 + 0.05 * random(`bo${i}`)} />
        ))}
        <line x1={540} y1={680} x2={540} y2={1500} stroke="#ffffff" strokeWidth={4} strokeDasharray="14 14" opacity={0.4} />
        {/* left: other animals, the key fits and the alarm goes red */}
        <Lock x={350} y={1180} state={hit} color={hit > 0.5 ? '#e8402e' : '#7a8fa8'} />
        <VenomKey x={350} y={yL} op={1} />
        {/* right: the honey badger, the lock is changed, the key bounces off */}
        <Lock x={730} y={1180} changed state={hit} color={hit > 0.5 ? '#2fbf8a' : '#7a8fa8'} />
        <VenomKey x={730 + bounce * 120} y={yR - bounce * 260} rot={bounce * 120} op={1 - bounce * 0.3} />
        {hit > 0.3 && <g opacity={hit * (1 - bounce * 0.7)}>
          {Array.from({length: 8}).map((_, i) => <line key={i} x1={730 + Math.cos(i * 0.785) * 40} y1={1060 + Math.sin(i * 0.785) * 40} x2={730 + Math.cos(i * 0.785) * 90} y2={1060 + Math.sin(i * 0.785) * 90} stroke="#fff6a0" strokeWidth={8} strokeLinecap="round" />)}
        </g>}
        <Label x={350} y={1400} text="Doosre Jaanwar" size={40} color={CREAM} />
        <Label x={730} y={1400} text="Bijju" size={56} color={TEAL} font={TITLE_FONT} />
        <g opacity={hit}>
          <circle cx={300} cy={1480 - 20} r={0} />
          <Label x={350} y={1465} text="Zehar Chipka" size={40} color="#ff8a70" />
          <Label x={730} y={1465} text="Zehar Fail!" size={44} color="#7be0a0" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7. outro: bijju or cobra? (diagonal split with power bars)
export const BdOutro: React.FC<V> = ({f, fps}) => {
  const inL = spring({frame: f - 2, fps, config: {damping: 12}});
  const inR = spring({frame: f - 8, fps, config: {damping: 12}});
  const vs = spring({frame: f - 14, fps, config: {damping: 7}});
  const bar = interpolate(f, [16, 50], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="bdoL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a5a6a" /><stop offset="1" stopColor="#141c26" /></linearGradient>
          <linearGradient id="bdoR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d8a040" /><stop offset="1" stopColor="#5a3410" /></linearGradient>
        </defs>
        <polygon points={`0,0 640,0 440,${H} 0,${H}`} fill="url(#bdoL)" />
        <polygon points={`640,0 ${W},0 ${W},${H} 440,${H}`} fill="url(#bdoR)" />
        {/* lightning split */}
        <path d={`M640,0 L560,700 L620,720 L520,1200 L580,1210 L440,${H}`} stroke="#fff6c8" strokeWidth={14} fill="none" strokeLinejoin="round" style={{filter: 'drop-shadow(0 0 16px #fff2a0)'}} />
        <g transform={`translate(${(1 - inL) * -500} 0)`}>
          <g transform="translate(290 1140) scale(0.55)"><BadgerFace t={f} snarl={0.6 + 0.4 * Math.abs(Math.sin(f * 0.2))} /></g>
          <Label x={290} y={1380} text="Bijju" size={64} color={CREAM} font={TITLE_FONT} />
          <rect x={190} y={1420} width={200} height={26} rx={13} fill="rgba(0,0,0,0.5)" />
          <rect x={190} y={1420} width={200 * bar} height={26} rx={13} fill={TEAL} />
        </g>
        <g transform={`translate(${(1 - inR) * 500} 0)`}>
          <g transform="translate(790 1330) scale(0.62)"><Cobra t={f} /></g>
          <Label x={790} y={1380} text="Cobra" size={64} color={CREAM} font={TITLE_FONT} />
          <rect x={690} y={1420} width={200} height={26} rx={13} fill="rgba(0,0,0,0.5)" />
          <rect x={690} y={1420} width={200 * bar} height={26} rx={13} fill="#7be05a" />
        </g>
        <g transform={`translate(540 860) scale(${vs})`}>
          <circle r={86} fill="#141414" stroke={GOLD} strokeWidth={8} />
          <text y={30} fontSize={86} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill={GOLD}>VS</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const BADGER_VISUALS: Record<string, React.FC<V>> = {
  bd_hook: BdHook, bd_nidar: BdNidar, bd_skin: BdSkin, bd_knock: BdKnock, bd_lock: BdLock, bd_outro: BdOutro,
};
