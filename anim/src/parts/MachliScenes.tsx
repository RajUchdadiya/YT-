import React from 'react';
import {AbsoluteFill, interpolate, random, spring, Easing} from 'remotion';
import {FONT, TITLE_FONT, CREAM, GOLD} from './Text';
import {BigNumber} from './FalconScenes';
import {Tiger} from './TigerScenes';
import {Scene} from '../types';

// "Machli Tigress Ki Kahani" (Hindi channel, 2026-12-16). Machli (T-16), Ranthambore's most famous tigress, killed a
// 12-14 ft mugger crocodile at Rajbagh lake in 2003 and lost two canine teeth in the fight (Wikipedia, NatGeo, Quint);
// she raised 11 cubs in 5 litters. "Her cubs were there" is told as legend ("kehte hain"), owner's story-first order.
// Frame-0 goal (gate 1): a tigress biting a huge crocodile's neck in a bright lake, croc jaws open, tail whipping up,
// two cubs watching from a rock, all inside the hook's 1.3x punch-in window (x 125-955, y 222-1698) at 0.0 s.
// No blood or wounds: the fight is splash, jaws and motion. Labels stay inside the safe zone (x 170-910, y 190-1490).
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080, H = 1920;
const C_TOP = '#6f7d48', C_DARK = '#4a5730', C_BELLY = '#ddd29a', C_LINE = '#2c361a';
const STONE = '#d6ae80', STONE_D = '#a97f58', STONE_L = '#f1d2a6';

const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; op?: number; font?: string}> = ({x, y, text, size = 52, color = CREAM, op = 1, font = FONT}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} textAnchor="middle" fontFamily={font} opacity={op}
    style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.8)', strokeWidth: 10}}>{text}</text>
);
const Frame: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>{children}</svg>
);

// ---------------------------------------------------------------- Rajbagh lake, Ranthambore: sky / Aravalli ridges / ruined
// palace + chhatris and banyans on the far bank (with reflections) / lake. late: 0 morning .. 1 sunset.
const Chhatri: React.FC<{x: number; y: number; s: number; c: string; d: string}> = ({x, y, s, c, d}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-70} y={-20} width={140} height={20} fill={d} />
    {[-55, -18, 18, 55].map(px => <rect key={px} x={px - 7} y={-120} width={14} height={100} fill={c} />)}
    <rect x={-80} y={-138} width={160} height={20} fill={d} />
    <path d="M-62,-138 C-62,-210 62,-210 62,-138 Z" fill={c} />
    <path d="M-4,-206 L0,-236 L4,-206 Z" fill={d} />
  </g>
);
const Palace: React.FC<{x: number; y: number; s: number; late: number}> = ({x, y, s, late}) => {
  const c = late > 0.5 ? '#b8826a' : STONE, d = late > 0.5 ? '#8a5a4a' : STONE_D, l = late > 0.5 ? '#e0a888' : STONE_L;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* long arcaded wall */}
      <rect x={-300} y={-150} width={600} height={150} fill={c} />
      <rect x={-300} y={-162} width={600} height={14} fill={d} />
      {Array.from({length: 8}).map((_, i) => <path key={i} d={`M${-270 + i * 72},0 L${-270 + i * 72},-80 C${-270 + i * 72},-118 ${-222 + i * 72},-118 ${-222 + i * 72},-80 L${-222 + i * 72},0 Z`} fill={d} opacity={0.85} />)}
      {/* ruined tower (broken top) */}
      <path d="M170,-150 L170,-330 L200,-350 L215,-330 L245,-360 L270,-338 L270,-150 Z" fill={c} />
      {[0, 1, 2].map(i => <rect key={i} x={205} y={-300 + i * 50} width={30} height={30} fill={d} />)}
      <path d="M-300,-150 L-300,-162 L300,-162" stroke={l} strokeWidth={4} fill="none" opacity={0.8} />
      <Chhatri x={-200} y={-162} s={0.8} c={c} d={d} />
      <Chhatri x={40} y={-162} s={0.95} c={c} d={d} />
    </g>
  );
};
const Banyan: React.FC<{x: number; y: number; s: number; c: string; c2: string; t: number}> = ({x, y, s, c, c2, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-60, -20, 30, 70].map((px, i) => <path key={i} d={`M${px},0 L${px + 6},-150`} stroke="#5a3e28" strokeWidth={i === 1 ? 30 : 10} />)}
    {[[-110, -190, 90], [0, -230, 120], [110, -190, 95], [-50, -290, 80], [60, -300, 85]].map(([cx, cy, r], i) => (
      <circle key={i} cx={cx + Math.sin(t * 0.03 + i) * 3} cy={cy} r={r} fill={i % 2 ? c2 : c} />
    ))}
  </g>
);
export const Rajbagh: React.FC<{t: number; late?: number; horizon?: number; ps?: number; px?: number}> = ({t, late = 0, horizon = 860, ps = 0.9, px = 430}) => {
  const u = React.useId().replace(/:/g, '');
  const L = late > 0.5, hz = horizon;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id={`rs${u}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={L ? '#4a3c8c' : '#2a9be6'} /><stop offset="0.55" stopColor={L ? '#f2866a' : '#9fdcf8'} /><stop offset="1" stopColor={L ? '#ffd08c' : '#fff4d2'} />
          </linearGradient>
          <linearGradient id={`rl${u}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={L ? '#f4a878' : '#8fd8f2'} /><stop offset="0.35" stopColor={L ? '#c0687a' : '#4fb2de'} /><stop offset="1" stopColor={L ? '#4a2c5a' : '#1f6f9e'} />
          </linearGradient>
          <radialGradient id={`rg${u}`}><stop offset="0" stopColor="#fffdf0" /><stop offset="0.3" stopColor="#fff1b8" stopOpacity="0.7" /><stop offset="1" stopColor="#ffe08a" stopOpacity="0" /></radialGradient>
        </defs>
        <rect width={W} height={hz + 4} fill={`url(#rs${u})`} />
        <circle cx={L ? 540 : 860} cy={L ? hz - 120 : 420} r={460} fill={`url(#rg${u})`} />
        <circle cx={L ? 540 : 860} cy={L ? hz - 120 : 420} r={84} fill="#fffaf0" />
        {[0, 1].map(i => {
          const x = ((i * 620 + t * (0.45 + i * 0.2)) % 1500) - 250;
          return <g key={i} opacity={0.85}><ellipse cx={x} cy={300 + i * 170} rx={140} ry={30} fill="#fff" /><ellipse cx={x + 64} cy={282 + i * 170} rx={80} ry={34} fill="#fff" /></g>;
        })}
        {/* Aravalli ridges + Ranthambore fort wall on the far hill */}
        <path d={`M-40,${hz - 170} C140,${hz - 300} 300,${hz - 230} 430,${hz - 290} C560,${hz - 350} 720,${hz - 240} 860,${hz - 280} C960,${hz - 310} 1040,${hz - 250} 1120,${hz - 270} L1120,${hz} L-40,${hz} Z`} fill={L ? '#7a5a86' : '#86b7b0'} opacity={0.9} />
        <path d={`M610,${hz - 300} l0,-26 l20,0 l0,12 l20,0 l0,-12 l20,0 l0,12 l20,0 l0,-12 l20,0 l0,12 l20,0 l0,-12 l20,0 l0,40 Z`} fill={L ? '#6a4a76' : '#73a29a'} />
        <path d={`M-40,${hz - 90} C200,${hz - 150} 420,${hz - 110} 640,${hz - 140} C820,${hz - 160} 980,${hz - 120} 1120,${hz - 130} L1120,${hz} L-40,${hz} Z`} fill={L ? '#5e4a60' : '#5f9a72'} />
        <Banyan x={70} y={hz} s={0.7} c={L ? '#4a4a30' : '#3f7a3a'} c2={L ? '#5a5a36' : '#55963f'} t={t} />
        <Banyan x={960} y={hz} s={0.8} c={L ? '#4a4a30' : '#3f7a3a'} c2={L ? '#5a5a36' : '#55963f'} t={t + 20} />
        <Palace x={px} y={hz} s={ps} late={late} />
        {/* lake + reflection of the palace */}
        <rect y={hz} width={W} height={H - hz} fill={`url(#rl${u})`} />
        <g opacity={0.28} transform={`translate(0 ${2 * hz}) scale(1 -1)`}><Palace x={px} y={hz} s={ps} late={late} /></g>
        {Array.from({length: 14}).map((_, i) => {
          const y = hz + 30 + i * 60 + (i * i) * 2, len = 60 + (i % 4) * 40;
          return <path key={i} d={`M${((i * 197 + t * (0.8 + i * 0.05)) % 1300) - 120},${y} l${len},0`} stroke="#fff" strokeWidth={3 + i * 0.3} opacity={0.35} strokeLinecap="round" />;
        })}
        {/* sun glitter */}
        {Array.from({length: 18}).map((_, i) => (
          <circle key={i} cx={(L ? 540 : 860) + (random(`gl${i}`) - 0.5) * 300} cy={hz + 40 + random(`gy${i}`) * 260} r={3 + random(`gr${i}`) * 4} fill="#fffbe0" opacity={0.3 + 0.6 * Math.abs(Math.sin(t * 0.15 + i))} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// water surface in front of the animals (legs and the croc's body sink behind it)
const WaterFront: React.FC<{y: number; t: number; late?: number}> = ({y, t, late = 0}) => (
  <g>
    <path d={`M-40,${y} ${Array.from({length: 12}).map((_, i) => `Q${i * 100 + 50},${y - 14 + Math.sin(t * 0.2 + i) * 8} ${i * 100 + 100},${y}`).join(' ')} L1120,${H} L-40,${H} Z`}
      fill={late > 0.5 ? 'rgba(150,80,110,0.82)' : 'rgba(40,140,190,0.82)'} />
    <path d={`M-40,${y} ${Array.from({length: 12}).map((_, i) => `Q${i * 100 + 50},${y - 14 + Math.sin(t * 0.2 + i) * 8} ${i * 100 + 100},${y}`).join(' ')}`}
      stroke="#e8fbff" strokeWidth={6} fill="none" opacity={0.85} />
    {Array.from({length: 8}).map((_, i) => (
      <path key={i} d={`M${((i * 151 + t * 1.4) % 1240) - 80},${y + 50 + i * 46} l${70 + (i % 3) * 30},0`} stroke="#fff" strokeWidth={4} opacity={0.4} strokeLinecap="round" />
    ))}
  </g>
);

// splash: droplets thrown up and falling back around (x, y), looping
const Splash: React.FC<{x: number; y: number; t: number; n?: number; r?: number; seed: string; op?: number}> = ({x, y, t, n = 22, r = 220, seed, op = 1}) => (
  <g opacity={op}>
    {Array.from({length: n}).map((_, i) => {
      const per = 20 + random(`${seed}p${i}`) * 14, ph = ((t + random(`${seed}o${i}`) * per) % per) / per;
      const a = -Math.PI * (0.1 + 0.8 * random(`${seed}a${i}`)), v = r * (0.5 + random(`${seed}v${i}`) * 0.7);
      const dx = Math.cos(a) * v * ph, dy = Math.sin(a) * v * ph + 260 * ph * ph;
      const s = (4 + random(`${seed}s${i}`) * 10) * (1 - ph * 0.5);
      return <ellipse key={i} cx={x + dx} cy={y + dy} rx={s} ry={s * 1.4} fill="#f2fcff" opacity={0.9 * (1 - ph)} />;
    })}
    <ellipse cx={x} cy={y + 10} rx={r * 0.7} ry={30} fill="#ffffff" opacity={0.45} />
  </g>
);

// ---------------------------------------------------------------- mugger crocodile, side view facing LEFT.
// Origin = the neck (where the tigress bites). jaw 0..1 opens the mouth. part: 'body' (head + body) or 'tail'.
// lash -1..1 swings the tail up. lurk: only eyes + snout ridge above the water line y=0.
const tailPts = (lash: number) => {
  const a = lash * 1.0, p0 = [540, -10], c = [760, -10 - lash * 160], e = [540 + 470 * Math.cos(a), -10 - 470 * Math.sin(a)];
  const pts: {x: number; y: number; nx: number; ny: number; w: number}[] = [];
  for (let i = 0; i <= 24; i++) {
    const k = i / 24, m = 1 - k;
    const x = m * m * p0[0] + 2 * m * k * c[0] + k * k * e[0], y = m * m * p0[1] + 2 * m * k * c[1] + k * k * e[1];
    const dx = 2 * m * (c[0] - p0[0]) + 2 * k * (e[0] - c[0]), dy = 2 * m * (c[1] - p0[1]) + 2 * k * (e[1] - c[1]);
    const l = Math.hypot(dx, dy) || 1;
    pts.push({x, y, nx: -dy / l, ny: dx / l, w: 66 * (1 - k) + 5});
  }
  return pts;
};
export const Croc: React.FC<{t: number; jaw?: number; lash?: number; part?: 'body' | 'tail'}> = ({t, jaw = 0, lash = 0, part = 'body'}) => {
  const blink = ((t + 17) % 90) < 4;
  if (part === 'tail') {
    const P = tailPts(lash);
    const top = P.map(p => `${p.x - p.nx * p.w},${p.y - p.ny * p.w}`), bot = P.map(p => `${p.x + p.nx * p.w},${p.y + p.ny * p.w}`).reverse();
    return (
      <g>
        <path d={`M${top.join(' L')} L${bot.join(' L')} Z`} fill={C_TOP} stroke={C_LINE} strokeWidth={5} />
        <path d={`M${bot.slice(0, 20).join(' L')}`} stroke={C_BELLY} strokeWidth={10} fill="none" opacity={0.7} />
        {P.filter((_, i) => i % 2 === 0 && i < 22).map((p, i) => (
          <path key={i} d={`M${p.x - p.nx * p.w - 10},${p.y - p.ny * p.w} l${10 - p.nx * 26},${-p.ny * 26} l${10 + p.nx * 4},${p.ny * 4} Z`} fill={C_DARK} />
        ))}
        {P.filter((_, i) => i % 3 === 1 && i < 20).map((p, i) => <path key={`b${i}`} d={`M${p.x - p.nx * p.w * 0.6},${p.y - p.ny * p.w * 0.6} L${p.x + p.nx * p.w * 0.5},${p.y + p.ny * p.w * 0.5}`} stroke={C_DARK} strokeWidth={6} opacity={0.7} />)}
      </g>
    );
  }
  const up = -16 * jaw, dn = 24 * jaw;
  const scuteY = (x: number) => -96 - 18 * Math.sin(Math.PI * x / 560);
  return (
    <g>
      {/* far legs */}
      <path d="M90,30 C70,80 40,110 10,124 L60,130 C90,100 120,70 130,40 Z" fill={C_DARK} />
      <path d="M470,30 C460,80 440,110 410,124 L460,130 C490,100 510,70 510,40 Z" fill={C_DARK} />
      {/* body */}
      <path d="M10,-90 C120,-124 400,-124 560,-74 L560,44 C400,74 120,72 10,46 Z" fill={C_TOP} stroke={C_LINE} strokeWidth={6} />
      <path d="M20,30 C140,58 400,60 550,32 L560,44 C400,74 120,72 10,46 Z" fill={C_BELLY} />
      {Array.from({length: 7}).map((_, i) => <path key={i} d={`M${60 + i * 70},-70 l0,60`} stroke={C_DARK} strokeWidth={8} opacity={0.5} strokeLinecap="round" />)}
      {Array.from({length: 15}).map((_, i) => {
        const x = 40 + i * 35, y = scuteY(x);
        return <path key={i} d={`M${x - 12},${y + 8} L${x},${y - 16} L${x + 12},${y + 8} Z`} fill={C_DARK} />;
      })}
      {/* near legs */}
      <path d="M60,30 C40,90 0,120 -40,130 L20,140 C70,110 100,70 110,40 Z" fill={C_TOP} stroke={C_LINE} strokeWidth={5} />
      <path d="M440,30 C420,90 380,120 340,130 L400,140 C450,110 480,70 490,40 Z" fill={C_TOP} stroke={C_LINE} strokeWidth={5} />
      {/* head: mouth interior, lower jaw, upper jaw */}
      <path d={`M10,-10 L-330,${-30 + up * 6} L-330,${10 + dn * 6} Z`} fill="#8a3434" opacity={jaw > 0.05 ? 1 : 0} />
      <g transform={`rotate(${-dn} 0 0)`}>
        <path d="M20,10 L-326,-2 C-344,8 -334,22 -300,26 C-200,38 -80,42 20,36 Z" fill={C_TOP} stroke={C_LINE} strokeWidth={5} />
        <path d="M-300,26 C-200,38 -80,42 20,36 L20,28 C-80,34 -200,30 -300,18 Z" fill={C_BELLY} />
        {Array.from({length: 9}).map((_, i) => <path key={i} d={`M${-305 + i * 32},2 l8,-18 l8,18 Z`} fill="#fffbe8" />)}
      </g>
      <g transform={`rotate(${-up} 0 0)`}>
        <path d="M20,-92 C-60,-110 -190,-96 -300,-66 C-340,-58 -356,-36 -342,-16 L-20,-4 L20,6 Z" fill={C_TOP} stroke={C_LINE} strokeWidth={6} />
        {Array.from({length: 9}).map((_, i) => <path key={i} d={`M${-312 + i * 32},-12 l8,18 l8,-18 Z`} fill="#fffbe8" />)}
        <circle cx={-322} cy={-62} r={14} fill={C_TOP} stroke={C_LINE} strokeWidth={4} />
        <circle cx={-326} cy={-66} r={4} fill={C_LINE} />
        {/* eye bump */}
        <ellipse cx={-56} cy={-106} rx={34} ry={24} fill={C_TOP} stroke={C_LINE} strokeWidth={5} />
        {blink ? <path d="M-76,-108 l40,0" stroke={C_LINE} strokeWidth={5} />
          : <><ellipse cx={-56} cy={-108} rx={20} ry={14} fill="#f2c230" /><ellipse cx={-56} cy={-108} rx={4} ry={12} fill="#1a1a0a" /></>}
        <path d="M-260,-70 C-180,-88 -100,-96 -20,-92" stroke="#a8b878" strokeWidth={5} fill="none" opacity={0.8} />
      </g>
    </g>
  );
};
// only the eyes and snout tip above the water, with a V-shaped wake (lurking croc, facing right)
const Lurk: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-60,4 L-420,-50 M-60,4 L-420,58" stroke="#e8fbff" strokeWidth={6} opacity={0.6} fill="none" strokeLinecap="round" />
    <path d="M-120,4 C-90,-22 120,-22 200,-6 C220,0 220,6 200,8 Z" fill={C_DARK} />
    <ellipse cx={180} cy={-8} rx={16} ry={10} fill={C_TOP} />
    {[-40, 30].map((ex, i) => <g key={i}>
      <ellipse cx={ex} cy={-18} rx={26} ry={18} fill={C_TOP} stroke={C_LINE} strokeWidth={4} />
      <ellipse cx={ex} cy={-20} rx={14} ry={10} fill="#f2c230" /><ellipse cx={ex} cy={-20} rx={3} ry={9} fill="#1a1a0a" />
    </g>)}
    <path d={`M-140,8 l360,0`} stroke="#e8fbff" strokeWidth={5} opacity={0.7} />
    {[0, 1, 2].map(i => <ellipse key={i} cx={40} cy={10} rx={120 + ((t * 3 + i * 40) % 120)} ry={14 + ((t * 0.5 + i * 6) % 20)} fill="none" stroke="#e8fbff" strokeWidth={3} opacity={0.5 * (1 - ((t * 3 + i * 40) % 120) / 120)} />)}
  </g>
);

// ---------------------------------------------------------------- tiger cub, side view facing right, sits on y=0
const TCub: React.FC<{t: number; ph?: number; look?: number}> = ({t, ph = 0, look = 0}) => {
  const bob = Math.sin(t * 0.22 + ph) * 5, blink = ((t + ph * 37) % 84) < 4;
  return (
    <g transform={`translate(0 ${bob})`}>
      <path d={`M-70,-40 C-110,-40 -120,-90 ${-96 + Math.sin(t * 0.2 + ph) * 10},-110`} stroke="#f08a24" strokeWidth={14} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={-46} rx={74} ry={48} fill="#f08a24" />
      <ellipse cx={4} cy={-22} rx={58} ry={20} fill="#fff3e0" />
      {[-40, -14, 12, 38].map((x, i) => <path key={i} d={`M${x},-92 q8,22 -2,40`} stroke="#1c120e" strokeWidth={9} fill="none" strokeLinecap="round" />)}
      {[-40, 30].map((x, i) => <ellipse key={i} cx={x} cy={0} rx={22} ry={12} fill="#fff3e0" />)}
      <g transform={`translate(66 -92) rotate(${look * -14})`}>
        <circle cx={-22} cy={-36} r={16} fill="#f08a24" stroke="#1c120e" strokeWidth={4} />
        <circle cx={20} cy={-38} r={16} fill="#f08a24" stroke="#1c120e" strokeWidth={4} />
        <circle r={46} fill="#f08a24" />
        <ellipse cx={20} cy={18} rx={30} ry={20} fill="#fff3e0" />
        {['M-30,-34 q6,14 0,26', 'M-6,-44 q6,14 0,22', 'M-44,0 q14,4 22,-2'].map((d, i) => <path key={i} d={d} stroke="#1c120e" strokeWidth={6} fill="none" strokeLinecap="round" />)}
        <path d="M40,8 C50,8 52,18 44,22 L36,20 Z" fill="#d27a6e" />
        {blink ? <path d="M6,-10 l18,0" stroke="#1c120e" strokeWidth={4} />
          : <><circle cx={16} cy={-10} r={11} fill="#1c120e" /><circle cx={19} cy={-14} r={4} fill="#fff" /></>}
      </g>
    </g>
  );
};
const Rock: React.FC<{x: number; y: number; w: number; late?: number}> = ({x, y, w, late = 0}) => (
  <g>
    <path d={`M${x - w / 2},${y + 40} C${x - w / 2 + 20},${y - 30} ${x - w / 4},${y - 50} ${x},${y - 46} C${x + w / 4},${y - 50} ${x + w / 2 - 10},${y - 30} ${x + w / 2},${y + 40} Z`} fill={late > 0.5 ? '#8a6a6a' : '#b49a78'} />
    <path d={`M${x - w / 2 + 30},${y - 10} C${x - w / 4},${y - 40} ${x + w / 4},${y - 40} ${x + w / 2 - 30},${y - 14}`} stroke={late > 0.5 ? '#c09a90' : '#e8d4b0'} strokeWidth={6} fill="none" opacity={0.8} />
  </g>
);

// ---------------------------------------------------------------- 1. HOOK: Machli's jaws on the croc's neck, croc jaws open, tail lashing, cubs watching
// tigress faces left (mirrored); her mouth lands at screen (450, 1170) where the croc's neck is.
const McHook: React.FC<V> = ({f}) => {
  const S = 1.3, X = 1144 + Math.sin(f * 0.35) * 8, Y = 1333;
  const jaw = 0.55 + 0.45 * Math.abs(Math.sin(f * 0.28));
  const rot = 20 + Math.sin(f * 0.33) * 6;
  const lash = 0.55 + 0.4 * Math.sin(f * 0.27);
  return (
    <AbsoluteFill>
      <Rajbagh t={f + 30} horizon={760} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 45% 55%, rgba(255,220,130,0.35) 0%, rgba(0,0,0,0) 60%)', mixBlendMode: 'screen'}} />
      <Frame>
        {/* cubs watching from a rock on the left */}
        <Rock x={300} y={830} w={400} />
        <g transform="translate(220 800) scale(0.95)"><TCub t={f} ph={0} look={1} /></g>
        <g transform="translate(390 815) scale(0.85)"><TCub t={f} ph={2} look={1} /></g>
        {/* croc head + body (raised, thrashing) */}
        <g transform={`translate(470 1085) rotate(${rot}) scale(0.92)`}><Croc t={f} jaw={jaw} /></g>
        <Splash x={460} y={1180} t={f} n={26} r={260} seed="h1" />
        {/* Machli, head down on the neck */}
        <g transform={`translate(${X} ${Y}) scale(${-S} ${S})`}><Tiger t={f} seed="machli" dip={0.95 + 0.05 * Math.sin(f * 0.35)} fierce bite /></g>
        <WaterFront y={1210} t={f} />
        {/* croc tail bursting out of the water in front, whipping up */}
        <g transform={`translate(${640 - 540 * 0.92} ${1240 + 10 * 0.92}) scale(0.92)`}><Croc t={f} part="tail" lash={lash} /></g>
        <Splash x={700} y={1230} t={f + 7} n={18} r={200} seed="h2" />
      </Frame>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2. Machli on the palace steps, gold crown, the fish mark on her cheek
const McQueen: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const crown = spring({frame: f - 6, fps, config: {damping: 9}});
  const S = 1.05, X = 470, Y = 1640;
  return (
    <AbsoluteFill>
      <Rajbagh t={f + 200} horizon={1080} ps={1.25} px={560} />
      <Frame>
        {/* stone steps into the lake */}
        {[0, 1, 2, 3].map(i => <rect key={i} x={-40} y={1560 + i * 50} width={1160} height={50} fill={i % 2 ? STONE_D : STONE} />)}
        <g transform={`translate(${X} ${Y}) scale(${S})`}><Tiger t={f} seed="machli" fish /></g>
        <g transform={`translate(${X + 380 * S + 20} ${Y - 700 * S + (1 - crown) * -80}) scale(${crown})`} opacity={crown}>
          <path d="M-70,30 L-80,-40 L-40,0 L0,-60 L40,0 L80,-40 L70,30 Z" fill={GOLD} stroke="#fff4c8" strokeWidth={5} />
          {[-40, 0, 40].map(x => <circle key={x} cx={x} cy={8} r={8} fill="#e8402e" />)}
        </g>
        <Label x={540} y={760} text="T-16 'Machli'" size={60} color={GOLD} font={TITLE_FONT} op={interpolate(p, [0.15, 0.3], [0, 1], clamp)} />
      </Frame>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. the cubs play on the shore... a croc glides toward them
const McCubs: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const lx = interpolate(p, [0, 1], [120, 380], {...clamp, easing: Easing.inOut(Easing.quad)});
  const dark = interpolate(p, [0.2, 0.9], [0, 0.32], clamp);
  return (
    <AbsoluteFill>
      <Rajbagh t={f + 400} horizon={820} />
      <Frame>
        {/* sandy shore on the right */}
        <path d="M470,1300 C600,1210 850,1190 1120,1200 L1120,1500 C900,1530 680,1480 470,1300 Z" fill="#e4c896" />
        <path d="M470,1300 C600,1210 850,1190 1120,1200" stroke="#fff2d0" strokeWidth={8} fill="none" />
        <g transform={`translate(700 ${1300 + Math.abs(Math.sin(f * 0.25)) * -30}) scale(1.05)`}><TCub t={f} ph={1} /></g>
        <g transform="translate(880 1330) scale(-1.1 1.1)"><TCub t={f} ph={3} /></g>
        <Lurk x={lx} y={1330} t={f} s={1.5} />
        <rect width={W} height={H} fill="#200a0a" opacity={dark} />
        <Label x={420} y={1180} text="!" size={140} color="#ff5a3c" font={TITLE_FONT} op={interpolate(p, [0.5, 0.6], [0, 1], clamp) * (0.6 + 0.4 * Math.sin(f * 0.5))} />
      </Frame>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. RE-HOOK: Machli leaps into the water... the fight is won, two canines break
const Fang: React.FC<{x: number; y: number; s: number; crack: number; fall: number; dir: number}> = ({x, y, s, crack, fall, dir}) => (
  <g transform={`translate(${x + fall * dir * 60} ${y + fall * 420}) rotate(${fall * dir * 70}) scale(${s})`} opacity={1 - fall * 0.8}>
    <path d="M-50,-110 C-50,-40 -30,40 0,120 C30,40 50,-40 50,-110 Z" fill="#fffbec" stroke="#c8b890" strokeWidth={6} />
    <path d="M-30,-100 C-28,-50 -18,0 -4,60" stroke="#fff" strokeWidth={8} fill="none" opacity={0.9} />
    {crack > 0 && <path d={`M-48,-20 L-14,-6 L-26,14 L10,26 L${-4 + 54 * crack},${36 + 10 * crack}`} stroke="#3a2a1a" strokeWidth={6} fill="none" strokeLinejoin="round" />}
  </g>
);
const McLeap: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const lp = interpolate(p, [0, 0.38], [0, 1], clamp);
  const tx = interpolate(lp, [0, 1], [1250, 640], {easing: Easing.out(Easing.quad)}), ty = 1380 - Math.sin(lp * Math.PI) * 420;
  const beat2 = interpolate(p, [0.42, 0.52], [0, 1], clamp);
  const ring = spring({frame: f - Math.round(dur * 0.44), fps, config: {damping: 10}});
  const crack = interpolate(p, [0.6, 0.68], [0, 1], clamp), fall = interpolate(p, [0.72, 0.9], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  return (
    <AbsoluteFill>
      <Rajbagh t={f + 600} horizon={860} />
      <Frame>
        <g opacity={1 - beat2}>
          <g transform={`translate(330 1250) rotate(${24 + Math.sin(f * 0.4) * 5}) scale(0.85)`}><Croc t={f} jaw={0.8} /></g>
          <g transform={`translate(${tx} ${ty}) rotate(${-18 + lp * 30}) scale(-1.05 1.05)`}><Tiger t={f} seed="machli" walk={1} roar={0.8} fierce /></g>
          <WaterFront y={1330} t={f} />
          <Splash x={tx - 300} y={1330} t={f} n={30} r={320} seed="lp" op={interpolate(lp, [0.7, 1], [0, 1], clamp)} />
        </g>
        <g opacity={beat2}>
          <rect width={W} height={H} fill="#1a0c06" opacity={0.55} />
          <circle cx={540} cy={1000} r={260 * ring} fill="rgba(20,10,4,0.6)" stroke={GOLD} strokeWidth={10} />
          <g transform={`scale(${ring})`} style={{transformOrigin: '540px 1000px'}}>
            <Fang x={460} y={980} s={1} crack={crack} fall={fall} dir={-1} />
            <Fang x={620} y={980} s={1} crack={crack} fall={fall} dir={1} />
          </g>
          <Label x={540} y={1380} text="2 Daant Toote" size={64} color={GOLD} font={TITLE_FONT} op={interpolate(p, [0.66, 0.74], [0, 1], clamp)} />
        </g>
      </Frame>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. 11 cubs pop up one by one at sunset, counter 11
const McEleven: React.FC<V> = ({f, dur, fps, sc}) => {
  const pos: [number, number, number][] = [];
  [[4, 1180, 0.6], [4, 1310, 0.68], [3, 1450, 0.76]].forEach(([n, y, s]) => {
    for (let i = 0; i < n; i++) pos.push([540 + (i - (n - 1) / 2) * (n === 3 ? 230 : 200), y, s]);
  });
  return (
    <AbsoluteFill>
      <Rajbagh t={f + 800} late={1} horizon={1100} ps={0.8} />
      <Frame>
        <Rock x={540} y={1560} w={1100} late={1} />
        {pos.map(([x, y, s], i) => {
          const k = spring({frame: f - 4 - i * 3, fps, config: {damping: 11}});
          return <g key={i} transform={`translate(${x - 30} ${y + (1 - k) * 60}) scale(${s * k})`} opacity={k}><TCub t={f} ph={i} /></g>;
        })}
      </Frame>
      <BigNumber f={f} dur={dur} fps={fps} to={sc.counter?.to ?? 11} label={sc.counter?.label ?? ''} top={560} plus={false} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. END (loop): Machli guards her two cubs in the shallows; croc eyes far behind
const McEnd: React.FC<V> = ({f, dur}) => {
  const z = interpolate(f, [0, dur], [1, 1.06], clamp);
  return (
    <AbsoluteFill style={{transform: `scale(${z})`}}>
      <Rajbagh t={f + 30} horizon={860} />
      <Frame>
        <Lurk x={260} y={1010} t={f} s={0.5} />
        <g transform="translate(420 1450) scale(1.0)"><Tiger t={f} seed="machli" /></g>
        <WaterFront y={1380} t={f} />
        <g transform="translate(190 1410) scale(1.0)"><TCub t={f} ph={1} look={0.5} /></g>
        <g transform="translate(350 1430) scale(0.9)"><TCub t={f} ph={4} look={0.5} /></g>
      </Frame>
    </AbsoluteFill>
  );
};

export const MACHLI_VISUALS: Record<string, React.FC<V>> = {
  mc_hook: McHook, mc_queen: McQueen, mc_cubs: McCubs, mc_leap: McLeap, mc_eleven: McEleven, mc_end: McEnd,
};
