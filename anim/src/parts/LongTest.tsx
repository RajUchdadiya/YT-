import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {Eye, P} from './ElephantRig';
import {INK, Txt} from './RaccoonRig';
import {Elephant} from './ElephantRig';
import {Dog} from './KuttaScenes';
import {Monkey} from './MonkeyScenes';

// TEMPORARY feasibility test (2026-12-23): one 16:9 still per long-video idea. Not part of any video; delete after the owner decides.
const W = 1920, H = 1080;
const S: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill><svg width={W} height={H}>{children}</svg></AbsoluteFill>;
const Badge: React.FC<{x: number; y: number; t: string; c?: string}> = ({x, y, t, c = '#ffd23a'}) => (
  <g><rect x={x - t.length * 17 - 30} y={y - 52} width={t.length * 34 + 60} height={74} rx={37} fill={INK} opacity={0.85} /><Txt x={x} y={y} s={54} fill={c}>{t}</Txt></g>
);

// ---------------------------------------------------------------- 1. deep sea
const Sub: React.FC<{x: number; y: number; s: number; f: number}> = ({x, y, s, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={9} strokeLinejoin="round">
    <polygon points="200,-20 1400,-330 1400,330 200,20" fill="#fff6c8" opacity={0.16} stroke="none" />
    <polygon points="200,-12 1100,-200 1100,200 200,12" fill="#fff6c8" opacity={0.14} stroke="none" />
    <path d="M-260,0 L-330,-70 L-330,70 Z" fill="#e0a21c" />
    <ellipse cx={0} cy={0} rx={240} ry={130} fill="#ffc928" />
    <path d="M-200,40 Q0,120 200,40" fill="none" stroke="#e0a21c" strokeWidth={16} />
    <rect x={-70} y={-190} width={130} height={80} rx={20} fill="#ffc928" />
    <path d="M-10,-190 L-10,-250 L40,-250" fill="none" />
    {[-120, 0, 120].map(cx => <g key={cx}><circle cx={cx} cy={-10} r={44} fill="#3fb8e8" /><circle cx={cx - 12} cy={-22} r={12} fill="#fff" stroke="none" /></g>)}
    <circle cx={238} cy={0} r={26} fill="#fffbe6" />
  </g>
);
const Angler: React.FC<{x: number; y: number; s: number; f: number}> = ({x, y, s, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={-40} cy={-330} r={120} fill="#7dffe6" opacity={0.18} />
    <circle cx={-40} cy={-330} r={60} fill="#7dffe6" opacity={0.35} />
    <g stroke={INK} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
      <path d="M40,-170 C60,-300 0,-360 -40,-330" fill="none" stroke="#5b4a6e" strokeWidth={12} />
      <circle cx={-40} cy={-330} r={26} fill="#c8fff4" />
      <path d="M200,-30 L330,-120 L310,0 L330,120 L200,40 Z" fill="#3b2f52" />
      <path d="M-240,0 C-240,-160 -90,-200 40,-190 C170,-180 230,-80 220,10 C210,110 110,180 -20,180 C-160,180 -240,120 -240,0 Z" fill="#4c3d68" />
      <path d="M-240,30 C-190,90 -110,110 -40,90" fill="#2a2140" />
      {[-220, -185, -150, -115, -80].map((tx, i) => <path key={i} d={`M${tx},${40 + i * 8} l14,-48 l14,48`} fill="#fffdf6" strokeWidth={5} />)}
      {[-205, -170, -135, -100].map((tx, i) => <path key={i} d={`M${tx},${70 + i * 8} l14,40 l14,-40`} fill="#fffdf6" strokeWidth={5} />)}
      <path d="M40,40 Q90,90 60,130" fill="#3b2f52" />
    </g>
    <Eye x={-60} y={-60} r={48} side={1} mood="sly" look={[-0.6, -0.2]} iris="#ffd23a" lid="#4c3d68" line={INK} />
  </g>
);
const Jelly: React.FC<{x: number; y: number; s: number; f: number; c: string}> = ({x, y, s, f, c}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={150} fill={c} opacity={0.15} />
    <path d="M-90,0 C-90,-120 90,-120 90,0 Q60,-10 45,10 Q20,-8 0,10 Q-20,-8 -45,10 Q-60,-10 -90,0 Z" fill={c} opacity={0.75} stroke="#fff" strokeWidth={4} />
    {[-60, -25, 10, 45].map((tx, i) => <path key={i} d={`M${tx},8 C${tx - 20},70 ${tx + 25},120 ${tx},${190 + i * 10}`} stroke={c} strokeWidth={6} fill="none" opacity={0.8} />)}
    <circle cx={-30} cy={-55} r={10} fill="#fff" />
  </g>
);
const DeepSea: React.FC<{f: number}> = ({f}) => (
  <S>
    <defs><linearGradient id="lt_d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b3a66" /><stop offset="0.6" stopColor="#06193a" /><stop offset="1" stopColor="#030a1c" /></linearGradient></defs>
    <rect width={W} height={H} fill="url(#lt_d)" />
    {Array.from({length: 70}).map((_, i) => <circle key={i} cx={random(`p${i}`) * W} cy={random(`q${i}`) * H} r={1 + random(`r${i}`) * 3} fill="#9fe8ff" opacity={0.25 + random(`o${i}`) * 0.4} />)}
    <Jelly x={1560} y={260} s={0.9} f={f} c="#ff6fd8" />
    <Jelly x={1760} y={520} s={0.55} f={f} c="#7d8cff" />
    <Sub x={430} y={430} s={0.95} f={f} />
    <Angler x={1260} y={700} s={1.05} f={f} />
    <path d="M0,1000 C400,950 900,1010 1300,970 C1600,940 1800,990 1920,960 L1920,1080 L0,1080 Z" fill="#0a1426" />
    {/* depth meter */}
    <g><rect x={1690} y={790} width={190} height={250} rx={24} fill={INK} opacity={0.85} />
      <rect x={1722} y={815} width={18} height={200} rx={9} fill="#26344d" /><rect x={1722} y={815} width={18} height={140} rx={9} fill="#5ee0ff" />
      <Txt x={1820} y={905} s={44} fill="#fff">4000</Txt><Txt x={1820} y={955} s={36} fill="#5ee0ff">METER</Txt></g>
    <Badge x={960} y={120} t="Samundar Ki Gehraai Mein Kya Hai?" />
  </S>
);

// ---------------------------------------------------------------- 2. city after humans
const Building: React.FC<{x: number; w: number; h: number; c: string; seed: number}> = ({x, w, h, c, seed}) => (
  <g stroke={INK} strokeWidth={7} strokeLinejoin="round">
    <rect x={x} y={860 - h} width={w} height={h} fill={c} />
    {Array.from({length: Math.floor(h / 110)}).map((_, r) => Array.from({length: Math.floor(w / 90)}).map((_, k) => {
      const br = random(`w${seed}${r}${k}`) < 0.35;
      return <rect key={`${r}-${k}`} x={x + 24 + k * 90} y={860 - h + 30 + r * 110} width={50} height={64} fill={br ? '#2b2d3e' : '#9fd6e8'} />;
    }))}
    {/* vines */}
    {Array.from({length: 4}).map((_, i) => { const vx = x + 20 + random(`v${seed}${i}`) * (w - 40); return (
      <g key={i}><path d={`M${vx},${860 - h * (0.4 + random(`vh${seed}${i}`) * 0.6)} C${vx + 30},${860 - h * 0.4} ${vx - 30},${860 - h * 0.2} ${vx},860`} stroke="#2f8a3a" strokeWidth={14} fill="none" />
        {Array.from({length: 6}).map((_, j) => <ellipse key={j} cx={vx + (j % 2 ? 18 : -18)} cy={860 - (j + 1) * h * 0.08} rx={20} ry={12} fill="#4cc25a" strokeWidth={4} />)}</g>); })}
  </g>
);
const City: React.FC<{f: number}> = ({f}) => (
  <S>
    <defs><linearGradient id="lt_c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7fd3ff" /><stop offset="1" stopColor="#ffe7b0" /></linearGradient></defs>
    <rect width={W} height={H} fill="url(#lt_c)" />
    <circle cx={1650} cy={170} r={90} fill="#fff1a8" />
    <Building x={-20} w={380} h={620} c="#e8a07a" seed={1} />
    <Building x={400} w={300} h={470} c="#c9b8e8" seed={2} />
    <Building x={1220} w={320} h={560} c="#8fc6b0" seed={3} />
    <Building x={1580} w={360} h={680} c="#f0c27a" seed={4} />
    <rect y={860} width={W} height={220} fill="#7b7f8f" stroke={INK} strokeWidth={7} />
    <path d="M0,860 L1920,860" stroke={INK} strokeWidth={7} />
    {/* cracks with grass */}
    {[200, 640, 1100, 1500].map((cx, i) => <g key={i}><path d={`M${cx},900 l40,30 l-20,40 l50,40`} stroke={INK} strokeWidth={6} fill="none" />{[0, 1, 2, 3].map(j => <path key={j} d={`M${cx + j * 14},${905 + j * 20} l-10,-36 M${cx + j * 14},${905 + j * 20} l8,-40`} stroke="#3aa64a" strokeWidth={7} />)}</g>)}
    {/* big tree through the road */}
    <g stroke={INK} strokeWidth={8}><path d="M930,960 C920,800 960,700 940,560 L1010,560 C990,700 1040,800 1030,960 Z" fill="#8a5a3a" />
      {[[980, 470, 200], [860, 540, 140], [1110, 540, 150]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={i ? '#3fa64e' : '#4cc25a'} />)}</g>
    {/* rusty car */}
    <g transform="translate(330 900)" stroke={INK} strokeWidth={7}><path d="M-170,40 L-170,-20 L-110,-80 L90,-80 L150,-20 L170,-20 L170,40 Z" fill="#b86a3a" />
      <path d="M-95,-70 L-60,-28 L60,-28 L80,-70 Z" fill="#2b2d3e" /><circle cx={-100} cy={45} r={36} fill="#2b2d3e" /><circle cx={100} cy={45} r={36} fill="#2b2d3e" />
      {[-140, -40, 60].map(gx => <path key={gx} d={`M${gx},-80 l-8,-34 M${gx + 10},-80 l10,-30`} stroke="#3aa64a" strokeWidth={8} />)}</g>
    <Elephant x={1430} y={1010} s={0.42} f={f} />
    <g transform="translate(700 990) scale(0.48)"><Dog x={0} y={0} s={1} f={f} /></g>
    <g transform="translate(1060 1000) scale(0.36)"><Monkey x={0} y={0} s={1} f={f} /></g>
    <Badge x={960} y={110} t="100 Saal Baad..." />
  </S>
);

// ---------------------------------------------------------------- 3. coelacanth in the net
const Coela: React.FC<{x: number; y: number; s: number; r?: number}> = ({x, y, s, r = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} stroke={INK} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
    <path d="M330,0 L430,-90 Q410,0 430,90 Z" fill="#2f5a9a" />
    {[[-60, -150, -100, -230], [120, -130, 110, -220], [-60, 150, -110, 230], [120, 130, 120, 220]].map(([a, b, c, d], i) => <path key={i} d={`M${a},${b * 0.7} Q${c - 30},${d} ${c + 40},${d}`} fill="#3d6cb0" />)}
    <path d="M-330,0 C-330,-130 -150,-170 60,-160 C230,-150 340,-70 340,0 C340,70 230,150 60,160 C-150,170 -330,130 -330,0 Z" fill="#4a7fc8" />
    {Array.from({length: 14}).map((_, i) => <circle key={i} cx={-180 + random(`s${i}`) * 420} cy={-90 + random(`t${i}`) * 180} r={10 + random(`u${i}`) * 10} fill="#eaf4ff" strokeWidth={0} opacity={0.9} />)}
    <path d="M-330,20 Q-280,50 -230,30" fill="none" />
    <Eye x={-230} y={-40} r={40} side={-1} mood="scared" look={[0.4, -0.2]} iris="#ffd23a" lid="#4a7fc8" line={INK} />
  </g>
);
const Net: React.FC<{f: number}> = ({f}) => (
  <S>
    <defs><linearGradient id="lt_s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffb36b" /><stop offset="0.55" stopColor="#ffd88a" /><stop offset="0.56" stopColor="#1f8fb8" /><stop offset="1" stopColor="#0b4f7a" /></linearGradient></defs>
    <rect width={W} height={H} fill="url(#lt_s)" />
    <circle cx={1500} cy={520} r={130} fill="#fff1a8" />
    {/* boat */}
    <g stroke={INK} strokeWidth={9} strokeLinejoin="round"><path d="M80,560 L760,560 L680,690 L180,690 Z" fill="#c8673a" /><rect x={380} y={300} width={16} height={260} fill="#8a5a3a" />
      <path d="M396,310 L640,520 L396,520 Z" fill="#fff6e0" /></g>
    <g transform="translate(560 470) scale(0.62)" stroke={INK} strokeWidth={10}><circle cy={-200} r={70} fill="#c98a5c" /><path d="M-60,-130 L60,-130 L80,90 L-80,90 Z" fill="#3f9bff" />
      <path d="M50,-90 L260,40" strokeWidth={30} stroke="#c98a5c" /><circle cx={-24} cy={-206} r={10} fill={INK} /><circle cx={24} cy={-206} r={10} fill={INK} /><ellipse cx={0} cy={-168} rx={18} ry={22} fill={INK} /></g>
    {/* net */}
    <path d="M720,520 C900,560 1050,640 1130,760 C1000,860 820,860 700,800 Z" fill="#fff" opacity={0.15} stroke="#fff6e0" strokeWidth={6} />
    {Array.from({length: 9}).map((_, i) => <path key={i} d={`M${720 + i * 45},${540 + i * 25} L${700 + i * 55},${800 + i * 6}`} stroke="#fff6e0" strokeWidth={4} opacity={0.8} />)}
    <Coela x={930} y={720} s={0.82} r={-8} />
    <g transform="translate(1250 300)"><rect x={-190} y={-70} width={380} height={140} rx={30} fill={INK} opacity={0.85} /><Txt x={0} y={-6} s={64} fill="#ffd23a">6.6 Crore</Txt><Txt x={0} y={50} s={40} fill="#fff">Saal Purani!</Txt></g>
    <Badge x={960} y={110} t="Vilupt Janwar Jo Aaj Bhi Zinda Hain" />
  </S>
);

export const LongTest: React.FC<{i: number}> = ({i}) => [<DeepSea f={30} />, <City f={30} />, <Net f={30} />][i];
