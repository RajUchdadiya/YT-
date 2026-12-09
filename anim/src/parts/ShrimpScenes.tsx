import React from 'react';
import {AbsoluteFill, interpolate, random, Easing} from 'remotion';
import {FONT, TITLE_FONT, CREAM, GOLD, TEAL} from './Text';
import {BigNumber} from './FalconScenes';
import {Scene} from '../types';

// Pistol / snapping shrimp (Alpheidae): a giant claw snaps shut, the water jet makes a cavitation bubble
// that collapses with a flash (~4,700 °C) and a ~210 dB bang. Original flat-vector art drawn here.
// Labels stay inside the phone safe zone (x 170-910, y 190-1490).
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080, H = 1920, FLOOR = 1340;

const WATER: Record<string, [string, string, string]> = {
  reef: ['#06314f', '#0f78a8', '#3cc4cc'],
  deep: ['#04122a', '#0a2a55', '#12487a'],
};

// ---------------------------------------------------------------- backdrop: bright coral reef
const Coral: React.FC<{x: number; y: number; s: number; c: string; t: number}> = ({x, y, s, c, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(t * 0.03 + x) * 2})`} stroke={c} strokeWidth={22} strokeLinecap="round" fill="none">
    <path d="M0,0 L0,-120 M0,-70 L-50,-140 M0,-90 L45,-170 M-50,-140 L-70,-190 M45,-170 L80,-210 M45,-170 L30,-230" />
  </g>
);
export const Reef: React.FC<{t: number; mood: string; floor?: boolean}> = ({t, mood, floor = true}) => {
  const [c0, c1, c2] = WATER[mood] || WATER.reef;
  const u = React.useId().replace(/:/g, '');
  const deep = mood === 'deep';
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <linearGradient id={`w${u}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c0} /><stop offset="0.45" stopColor={c1} /><stop offset="1" stopColor={c2} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#w${u})`} />
      {[0, 1, 2, 3, 4].map(i => {
        const x = 80 + i * 230 + Math.sin(t * 0.02 + i) * 40;
        return <polygon key={i} points={`${x},0 ${x + 90},0 ${x + 260},${FLOOR} ${x + 120},${FLOOR}`} fill="#ffffff" opacity={deep ? 0.04 : 0.1} />;
      })}
      {Array.from({length: 40}).map((_, i) => (
        <circle key={i} cx={(random(`pk${i}`) * W + t * 0.3) % W} cy={(((random(`py${i}`) * H - t * (0.4 + random(`pv${i}`))) % H) + H) % H}
          r={1.5 + random(`pr${i}`) * 3} fill="#e8fff8" opacity={0.35} />
      ))}
      {floor && <>
        <path d={`M0,${FLOOR} C200,${FLOOR - 30} 400,${FLOOR + 20} 600,${FLOOR - 10} C800,${FLOOR - 40} 950,${FLOOR + 10} 1080,${FLOOR - 20} L1080,${H} L0,${H} Z`} fill={deep ? '#3a4a5a' : '#f0d898'} />
        {!deep && <>
          <Coral x={110} y={FLOOR + 10} s={1.0} c="#ff6f91" t={t} />
          <Coral x={990} y={FLOOR} s={1.2} c="#ff9a4a" t={t} />
          <Coral x={860} y={FLOOR + 20} s={0.7} c="#b06cff" t={t} />
          <ellipse cx={250} cy={FLOOR + 10} rx={80} ry={50} fill="#e8a24a" />
          <path d="M190,1340 q20,-30 40,0 t40,0 t40,0" stroke="#c07a2a" strokeWidth={6} fill="none" />
          {[0, 1, 2, 3].map(i => (
            <path key={i} d={`M${560 + i * 40},${FLOOR} q${Math.sin(t * 0.05 + i) * 30},-90 ${Math.sin(t * 0.05 + i + 1) * 20},-190`} stroke="#3bbf7a" strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.85} />
          ))}
        </>}
      </>}
      {Array.from({length: 14}).map((_, i) => {
        const y = FLOOR - ((t * (2 + random(`by${i}`) * 2) + random(`bo${i}`) * 1300) % 1300);
        return <circle key={`b${i}`} cx={random(`bx${i}`) * W + Math.sin(t * 0.1 + i) * 10} cy={y} r={4 + random(`br${i}`) * 9} fill="none" stroke="#e8fff8" strokeWidth={2.5} opacity={0.5} />;
      })}
    </svg>
  );
};

// ---------------------------------------------------------------- the shrimp
// Side view facing right. open: 0 = claw shut, 1 = cocked open.
export const Shrimp: React.FC<{x: number; y: number; s?: number; t: number; open?: number; flip?: boolean; color?: string}> = ({x, y, s = 1, t, open = 0, flip, color = '#f2763a'}) => {
  const light = '#ffc79a', claw = '#ff5638', tip = '#ffe6cf';
  const ant = Math.sin(t * 0.12) * 18;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d={`M118,-22 Q230,${-90 + ant} 360,${-70 + ant}`} stroke={color} strokeWidth={4} fill="none" />
      <path d={`M116,-16 Q240,${-40 - ant} 380,${-20 - ant}`} stroke={color} strokeWidth={3} fill="none" />
      {[0, 1, 2, 3, 4].map(i => (
        <path key={i} d={`M${-10 + i * 24},26 l${-6 + Math.sin(t * 0.3 + i) * 5},34`} stroke={color} strokeWidth={6} strokeLinecap="round" />
      ))}
      <polygon points="-170,-4 -222,-40 -236,0 -222,40" fill={color} />
      <polygon points="-170,-4 -222,-40 -236,0" fill={light} opacity={0.35} />
      {[0, 1, 2, 3, 4].map(i => (
        <ellipse key={`s${i}`} cx={-150 + i * 30} cy={6 - i * 3} rx={24} ry={30 - i * 1} fill={i % 2 ? color : '#e86a30'} />
      ))}
      <path d="M-150,-18 C-100,-30 -40,-34 -20,-30" stroke={light} strokeWidth={6} fill="none" opacity={0.55} strokeLinecap="round" />
      <path d="M-34,-32 C20,-54 92,-48 122,-22 C134,-6 122,20 100,28 L-34,30 Z" fill={color} />
      <path d="M-20,-36 C30,-50 80,-46 110,-28" stroke={light} strokeWidth={7} fill="none" opacity={0.6} strokeLinecap="round" />
      <circle cx={104} cy={-20} r={10} fill="#111" />
      <circle cx={107} cy={-23} r={3.2} fill="#fff" />
      <path d="M96,14 C120,24 140,30 160,32" stroke={claw} strokeWidth={20} strokeLinecap="round" />
      <ellipse cx={222} cy={22} rx={74} ry={44} fill={claw} />
      <ellipse cx={206} cy={8} rx={46} ry={16} fill="#ff8a6a" opacity={0.6} />
      <path d="M282,30 C310,34 336,40 352,50 C330,56 304,54 282,50 Z" fill={tip} />
      <g transform={`rotate(${-open * 48} 280 6)`}>
        <path d="M276,-4 C306,-26 338,-14 352,16 C330,12 300,12 280,16 Z" fill={claw} />
        <path d="M318,-12 C336,-6 348,4 352,16 C340,10 326,8 314,8 Z" fill={tip} />
      </g>
      <path d="M100,30 C110,38 124,44 136,44" stroke={claw} strokeWidth={7} strokeLinecap="round" />
    </g>
  );
};
const TIP = (x: number, y: number, s: number, flip?: boolean): [number, number] => [x + (flip ? -1 : 1) * 356 * s, y + 18 * s];

// claw cocked open before `at`, slams shut over 2 frames, then slowly re-cocks
const clawOpen = (f: number, at: number) => (f < at - 14 ? interpolate(f, [0, 10], [0.3, 1], clamp) : f < at ? 1 : f < at + 2 ? 1 - (f - at) / 2 : interpolate(f, [at + 30, at + 60], [0, 1], clamp));

// jet + bubble + flash + shock rings for one snap at frame `at`
const Blast: React.FC<{x: number; y: number; f: number; at: number; s?: number; dir?: 1 | -1; flash?: number}> = ({x, y, f, at, s = 1, dir = 1, flash = 1}) => {
  const d = f - at;
  if (d < 0 || d > 50) return null;
  const jet = interpolate(d, [0, 5], [0, 300 * s], clamp);
  const bx = x + dir * Math.min(jet, 160 * s);
  const br = d < 8 ? interpolate(d, [0, 7], [8, 46], clamp) * s : interpolate(d, [8, 11], [46, 0], clamp) * s;
  const fl = interpolate(d, [10, 12, 22], [0, 1, 0], clamp) * flash;
  return (
    <g>
      {d < 12 && [0, -14, 14].map((o, i) => (
        <line key={i} x1={x} y1={y + o * s} x2={x + dir * jet} y2={y + o * 1.6 * s} stroke="#ffffff" strokeWidth={(i ? 5 : 9) * s} strokeLinecap="round" opacity={0.75 - d * 0.05} />
      ))}
      {br > 0 && <circle cx={bx} cy={y} r={br} fill="rgba(220,250,255,0.25)" stroke="#ffffff" strokeWidth={5 * s} />}
      {fl > 0 && <>
        <circle cx={bx} cy={y} r={320 * s} fill="#fff6c8" opacity={fl * 0.45} style={{filter: 'blur(30px)'}} />
        <circle cx={bx} cy={y} r={70 * s} fill="#ffffff" opacity={fl} />
        {Array.from({length: 12}).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <line key={i} x1={bx + Math.cos(a) * 60 * s} y1={y + Math.sin(a) * 60 * s} x2={bx + Math.cos(a) * 190 * s} y2={y + Math.sin(a) * 190 * s} stroke="#fff2a8" strokeWidth={8 * s} strokeLinecap="round" opacity={fl} />;
        })}
      </>}
      {[0, 7, 14].map((o, i) => {
        const r = (d - 10 - o) * 26 * s;
        return r > 0 ? <circle key={`r${i}`} cx={bx} cy={y} r={r} fill="none" stroke="#ffffff" strokeWidth={6 * s} opacity={Math.max(0, 0.7 - r / (700 * s))} /> : null;
      })}
    </g>
  );
};

const Fish: React.FC<{x: number; y: number; s?: number; t: number; c?: string; spin?: number; flip?: boolean}> = ({x, y, s = 1, t, c = '#ffd23a', spin = 0, flip}) => (
  <g transform={`translate(${x} ${y}) rotate(${spin}) scale(${flip ? -s : s} ${s})`}>
    <polygon points={`-50,0 -86,${-30 + Math.sin(t * 0.4) * 6} -86,${30 + Math.sin(t * 0.4) * 6}`} fill={c} />
    <ellipse cx={0} cy={0} rx={58} ry={36} fill={c} />
    <path d="M-10,-34 Q10,-56 30,-30" fill={c} />
    <path d="M-20,-30 L-20,30 M0,-35 L0,35" stroke="#1a6aa0" strokeWidth={9} opacity={0.75} />
    <circle cx={32} cy={-8} r={9} fill="#fff" /><circle cx={34} cy={-8} r={5} fill="#111" />
  </g>
);

const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; op?: number; font?: string}> = ({x, y, text, size = 44, color = CREAM, op = 1, font = FONT}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} textAnchor="middle" fontFamily={font} opacity={op}
    style={{paintOrder: 'stroke', stroke: 'rgba(0,30,50,0.75)', strokeWidth: 8}}>{text}</text>
);

// ---------------------------------------------------------------- scenes
// 1. Hook: a huge shrimp right in front of us fires twice: flash, bubble, shock rings.
export const PHook: React.FC<V> = ({f, sc}) => {
  const x = 40, y = 1110, s = 2.25;
  const at1 = 10, at2 = 58;
  const open = f < at2 - 14 ? clawOpen(f, at1) : clawOpen(f, at2);
  const [tx, ty] = TIP(x, y, s);
  const kick = (f - at1 >= 0 && f - at1 < 6) || (f - at2 >= 0 && f - at2 < 6) ? -10 : 0;
  return (
    <AbsoluteFill>
      <Reef t={f} mood={sc.mood} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Shrimp x={x + kick} y={y} s={s} t={f} open={open} />
        <Blast x={tx} y={ty} f={f} at={at1} s={1.0} dir={1} />
        <Blast x={tx} y={ty} f={f} at={at2} s={1.0} dir={1} />
      </svg>
    </AbsoluteFill>
  );
};

// 2. Meet it: a shrimp beside a human finger for scale.
export const PIntro: React.FC<V> = ({f, sc}) => {
  const fx = interpolate(f, [0, 30], [1180, 640], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill>
      <Reef t={f} mood={sc.mood} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Shrimp x={330} y={1170} s={0.55} t={f} open={0.4 + 0.3 * Math.sin(f * 0.1)} />
        <g transform={`translate(${fx} 1150)`}>
          <rect x={0} y={-58} width={620} height={116} rx={58} fill="#e9b48a" />
          <rect x={0} y={-58} width={620} height={30} rx={15} fill="#f5c9a3" opacity={0.7} />
          <path d="M14,-40 C40,-44 70,-40 84,-30 L84,30 C70,40 40,44 14,40 Z" fill="#f7d8c4" stroke="#d29a78" strokeWidth={3} />
          <path d="M160,-40 q8,40 0,80 M240,-46 q10,46 0,92" stroke="#c98d68" strokeWidth={4} fill="none" opacity={0.7} />
        </g>
        <Label x={330} y={1300} text="SHRIMP" size={40} />
        <Label x={750} y={1300} text="YOUR FINGER" size={36} op={interpolate(f, [25, 35], [0, 1], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

// 3. The giant claw: brackets compare claw and body.
export const PClaw: React.FC<V> = ({f, sc}) => {
  const x = 380, y = 1160, s = 1.05;
  const k = interpolate(f, [8, 30], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const bL = x - 236 * s, bR = x + 128 * s, cL = x + 150 * s, cR = x + 352 * s;
  const glow = 0.5 + 0.5 * Math.sin(f * 0.2);
  return (
    <AbsoluteFill>
      <Reef t={f} mood={sc.mood} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <ellipse cx={x + 222 * s} cy={y + 22 * s} rx={110 * s} ry={74 * s} fill="#fff4a0" opacity={0.25 * glow} style={{filter: 'blur(14px)'}} />
        <Shrimp x={x} y={y} s={s} t={f} open={0.6 + 0.2 * Math.sin(f * 0.08)} />
        <g opacity={k}>
          <path d={`M${bL},1010 L${bL},990 L${bR},990 L${bR},1010`} stroke={CREAM} strokeWidth={6} fill="none" />
          <path d={`M${cL},1010 L${cL},990 L${cR},990 L${cR},1010`} stroke={GOLD} strokeWidth={7} fill="none" />
        </g>
        <Label x={(Math.max(bL, 200) + bR) / 2 + 10} y={970} text="BODY" size={42} op={k} />
        <Label x={Math.min((cL + cR) / 2, 820)} y={970} text="CLAW" size={46} color={GOLD} op={k} />
      </svg>
    </AbsoluteFill>
  );
};

// 4. The snap in slow motion: claw slams, a water jet shoots right.
export const PSnap: React.FC<V> = ({f, dur, sc}) => {
  const x = 300, y = 1150, s = 0.95;
  const at = Math.round(dur * 0.3);
  const [tx, ty] = TIP(x, y, s);
  const d = f - at;
  return (
    <AbsoluteFill>
      <Reef t={f} mood={sc.mood} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Shrimp x={x} y={y} s={s} t={f} open={clawOpen(f, at)} />
        {d >= 0 && Array.from({length: 7}).map((_, i) => {
          const len = interpolate(d, [0, 8], [0, 1], clamp);
          const yy = ty - 60 + i * 20;
          return <line key={i} x1={tx + 10} y1={yy} x2={tx + 10 + len * (360 - Math.abs(i - 3) * 50)} y2={yy} stroke="#ffffff" strokeWidth={i === 3 ? 12 : 5} strokeLinecap="round" opacity={0.8 - Math.abs(i - 3) * 0.12} />;
        })}
        <Label x={720} y={ty - 110} text="60 MPH" size={64} color={GOLD} font={TITLE_FONT} op={interpolate(d, [4, 10], [0, 1], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

// 5. The bubble: it collapses again and again with a flash; next to it the sun.
export const PHeat: React.FC<V> = ({f, dur, sc, fps}) => {
  const cyc = f % 40;
  return (
    <AbsoluteFill>
      <Reef t={f} mood={sc.mood} floor={false} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Shrimp x={150} y={1090} s={0.45} t={f} open={cyc < 6 ? 0 : 1} />
        <Blast x={310} y={1098} f={cyc} at={0} s={0.9} />
        <circle cx={740} cy={1100} r={150} fill="#ffb02a" opacity={0.3} style={{filter: 'blur(26px)'}} />
        <circle cx={740} cy={1100} r={100} fill="#ffcf4a" />
        <circle cx={740} cy={1100} r={70} fill="#fff1a8" />
        <Label x={530} y={1125} text="≈" size={90} color={CREAM} />
        <Label x={330} y={1300} text="BUBBLE" size={38} />
        <Label x={740} y={1300} text="SUN'S SURFACE" size={34} />
      </svg>
      <BigNumber f={f} dur={dur} fps={fps} to={sc.counter?.to ?? 8000} label={sc.counter?.label ?? ''} top={720} locale="en-US" suffix="°F" />
    </AbsoluteFill>
  );
};

// 6. The bang: shock rings knock a small fish dizzy (no injury shown).
export const PBang: React.FC<V> = ({f, dur, sc}) => {
  const x = 230, y = 1180, s = 0.75;
  const at = 8;
  const [tx, ty] = TIP(x, y, s);
  const hit = interpolate(f, [at + 14, at + 30], [0, 1], clamp);
  const spin = hit * 540 + (f > at + 30 ? (f - at - 30) * 3 : 0);
  const bang = interpolate(f - at, [8, 12, 40, 50], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill>
      <Reef t={f} mood={sc.mood} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Shrimp x={x} y={y} s={s} t={f} open={clawOpen(f, at)} />
        <Blast x={tx} y={ty} f={f} at={at} s={1.1} />
        <Fish x={760 + hit * 40} y={1120 - hit * 30 + Math.sin(f * 0.1) * 8} s={1.0} t={f} spin={spin} flip />
        {hit > 0.9 && [0, 1, 2].map(i => {
          const a = f * 0.15 + (i * Math.PI * 2) / 3;
          return <text key={i} x={800 + Math.cos(a) * 80} y={1020 + Math.sin(a) * 20} fontSize={40} textAnchor="middle" fill={GOLD}>★</text>;
        })}
        <g transform={`translate(560 980) rotate(-8) scale(${0.6 + bang * 0.4})`} opacity={bang}>
          <polygon points="0,-120 40,-60 110,-90 80,-20 150,10 70,40 90,110 20,70 -30,130 -40,60 -120,80 -70,10 -140,-40 -60,-50 -70,-120 -10,-70" fill="#ffd23a" stroke="#ff6a3a" strokeWidth={8} />
          <text x={0} y={22} fontSize={68} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill="#c2281a">BANG!</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// 7. Sonar: a submarine's pings get scrambled by a crackling seabed full of shrimp.
export const PSonar: React.FC<V> = ({f, sc}) => (
  <AbsoluteFill>
    <Reef t={f} mood={sc.mood} />
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <g transform={`translate(${540 + Math.sin(f * 0.02) * 30} 860)`}>
        <ellipse cx={0} cy={0} rx={250} ry={62} fill="#2c3a48" />
        <rect x={-50} y={-110} width={110} height={70} rx={20} fill="#2c3a48" />
        <rect x={0} y={-150} width={12} height={46} fill="#2c3a48" />
        <polygon points="-250,0 -310,-50 -310,50" fill="#24303c" />
        {[-150, -70, 10, 90, 170].map(x => <circle key={x} cx={x} cy={-6} r={12} fill="#8fd8ff" opacity={0.7} />)}
      </g>
      {[0, 1, 2, 3].map(i => {
        const r = ((f * 4 + i * 90) % 360) + 60;
        const jag = Array.from({length: 25}).map((_, k) => {
          const a = Math.PI * (0.15 + 0.7 * (k / 24));
          const noise = r > 250 ? (random(`j${i}${k}${Math.floor(f / 3)}`) - 0.5) * 40 : 0;
          return `${540 + Math.cos(a) * (r + noise)},${900 + Math.sin(a) * (r + noise) * 0.8}`;
        }).join(' ');
        return <polyline key={i} points={jag} fill="none" stroke="#5effa8" strokeWidth={5} opacity={Math.max(0, 0.8 - r / 500)} />;
      })}
      {Array.from({length: 60}).map((_, i) => {
        const on = random(`c${i}${Math.floor(f / 2)}`) > 0.75;
        const x = random(`cx${i}`) * W, y = FLOOR + 10 + random(`cy${i}`) * 140;
        return on ? <g key={i}><circle cx={x} cy={y} r={10} fill="#ffffff" opacity={0.9} /><circle cx={x} cy={y} r={26} fill="#fff6c8" opacity={0.35} /></g> : null;
      })}
      {Array.from({length: 9}).map((_, i) => (
        <Shrimp key={`s${i}`} x={60 + i * 120} y={FLOOR + 40 + (i % 2) * 50} s={0.16} t={f + i * 5} open={(f + i * 7) % 20 < 3 ? 0 : 1} flip={i % 2 === 1} />
      ))}
    </svg>
  </AbsoluteFill>
);

// 8. Outro: the shrimp at its burrow with its goby buddy on guard.
export const POutro: React.FC<V> = ({f, sc}) => (
  <AbsoluteFill>
    <Reef t={f} mood={sc.mood} />
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <ellipse cx={540} cy={1300} rx={150} ry={50} fill="#5a4320" />
      <ellipse cx={540} cy={1296} rx={110} ry={34} fill="#2a1e0e" />
      <Shrimp x={430} y={1240} s={0.62} t={f} open={0.5 + 0.4 * Math.sin(f * 0.07)} />
      <Fish x={720} y={1150 + Math.sin(f * 0.06) * 10} s={0.8} t={f} c="#9ad0ff" flip />
    </svg>
  </AbsoluteFill>
);

export const SHRIMP_VISUALS: Record<string, React.FC<V>> = {
  p_hook: PHook, p_intro: PIntro, p_claw: PClaw, p_snap: PSnap, p_heat: PHeat,
  p_bang: PBang, p_sonar: PSonar, p_outro: POutro,
};
