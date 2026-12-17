import React from 'react';
import {AbsoluteFill, interpolate, random, spring, Easing} from 'remotion';
import {FONT, TITLE_FONT, CREAM, GOLD} from './Text';
import {Cobra} from './BadgerScenes';
import {Scene} from '../types';

// "Reborn As A Kamzor Chooha" series, Episode 1 (Hindi channel, 2026-12-17, owner's idea: an animal is reborn with a
// game "system"; every animal it beats gives it that animal's REAL power). Chintu, the weakest mouse, is killed by a
// cobra, reborn, and beats a scorpion: power 1 = "Zeher Kavach", from the real grasshopper mouse, which barely feels
// bark-scorpion venom (Rowe et al., Science 2013). Final boss of the series: the cobra.
// Style (owner: "effects and animation must be good so viewers stay"): emotional storybook + game HUD. Big expressive
// faces, close staging, golden-hour forest floor with depth, cyan hologram panels, gold LEVEL UP bursts, energy orbs.
// No blood, no death on screen: the cobra's strike cuts to white and Chintu dissolves into light; the scorpion is
// flipped and dizzy, not hurt. Labels stay inside the safe zone (x 170-910, y 190-1490) and clear of the title (~y 380-520).
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080, H = 1920;
export const CYAN = '#5ff2ff', CYAN_D = '#1aa6c4';
const FUR = '#a89482', FUR_D = '#7a6656', BELLY = '#efe2cf', PINK = '#f2a0a8', PINK_D = '#d77a86';
const SC = '#3b1712', SC_D = '#220b08', SC_RIM = '#e0603a';

export const Frame: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>{children}</svg>
);
export const Txt: React.FC<{x: number; y: number; text: string; size?: number; color?: string; op?: number; font?: string; stroke?: string; sw?: number; anchor?: 'middle' | 'start' | 'end'}> = ({x, y, text, size = 52, color = CREAM, op = 1, font = FONT, stroke = 'rgba(0,0,0,0.85)', sw = 10, anchor = 'middle'}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} textAnchor={anchor} fontFamily={font} opacity={op}
    style={{paintOrder: 'stroke', stroke, strokeWidth: sw}}>{text}</text>
);

// ---------------------------------------------------------------- forest floor: far trees, light rays, big rim-lit trunks,
// mossy ground, mushrooms, blurred foreground grass. mood: gold (day story) / dusk / dark (flashback, purple).
export const Forest: React.FC<{t: number; mood?: 'gold' | 'dusk' | 'dark'; ground?: number}> = ({t, mood = 'gold', ground = 1395}) => {
  const P = {
    gold: {sky: ['#ffe9a8', '#f6b860', '#c9783a'], far: '#9c6a3c', mid: '#6e4526', trunk: '#3e2414', rim: '#ffd27a', g1: '#7a8a34', g2: '#4f5e20', ray: 'rgba(255,236,170,0.32)'},
    dusk: {sky: ['#ffb27a', '#c45e6a', '#4a2a52'], far: '#6a3a52', mid: '#452440', trunk: '#25142a', rim: '#ff9a6a', g1: '#4e4a3a', g2: '#2e2a24', ray: 'rgba(255,170,120,0.25)'},
    dark: {sky: ['#3a2a6a', '#1e1640', '#0c0a1e'], far: '#2a2050', mid: '#1a1436', trunk: '#0e0a1e', rim: '#8a7aff', g1: '#22203a', g2: '#14121e', ray: 'rgba(150,130,255,0.18)'},
  }[mood];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${P.sky[0]} 0%, ${P.sky[1]} 45%, ${P.sky[2]} 75%)`}} />
      <Frame>
        <defs>
          <linearGradient id={`cfg_${mood}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={P.g1} /><stop offset="1" stopColor={P.g2} /></linearGradient>
          <filter id="cblur"><feGaussianBlur stdDeviation="10" /></filter>
          <filter id="cblur2"><feGaussianBlur stdDeviation="4" /></filter>
        </defs>
        {/* far tree line */}
        {Array.from({length: 9}).map((_, i) => {
          const x = i * 135 - 20, h = 520 + random(`ft${i}`) * 260;
          return <g key={i} opacity={0.75}>
            <rect x={x + 40} y={ground - h} width={34} height={h} fill={P.far} />
            <ellipse cx={x + 57} cy={ground - h} rx={110} ry={90} fill={P.far} />
            <ellipse cx={x + 10} cy={ground - h + 70} rx={80} ry={60} fill={P.far} />
          </g>;
        })}
        {/* light rays */}
        {[0, 1, 2, 3].map(i => (
          <path key={i} d={`M${560 + i * 120},-50 L${700 + i * 150},-50 L${380 + i * 210 + Math.sin(t * 0.03 + i) * 30},${ground} L${180 + i * 200 + Math.sin(t * 0.03 + i) * 30},${ground} Z`}
            fill={P.ray} opacity={0.6 + 0.4 * Math.sin(t * 0.05 + i * 2)} filter="url(#cblur)" />
        ))}
        {/* mid bushes */}
        {Array.from({length: 7}).map((_, i) => <ellipse key={i} cx={i * 180 - 30} cy={ground - 30} rx={150} ry={110 + random(`mb${i}`) * 40} fill={P.mid} />)}
        {/* big trunks, rim-lit, framing the stage */}
        {[[-40, 230, 1], [930, 260, -1]].map(([x, w, sd], i) => (
          <g key={i}>
            <path d={`M${x},-20 L${x + w},-20 L${x + w - 20 * sd},${ground + 40} C${x + w + 60},${ground + 60} ${x - 60},${ground + 60} ${x + 20 * sd},${ground + 40} Z`} fill={P.trunk} />
            <path d={`M${sd > 0 ? x + w - 8 : x + 8},-20 L${sd > 0 ? x + w - 26 : x + 26},${ground + 30}`} stroke={P.rim} strokeWidth={10} opacity={0.7} />
            {[300, 620, 940].map(y => <path key={y} d={`M${x + 30},${y} q${w / 2 - 30},26 ${w - 60},0`} stroke="#000" strokeWidth={6} fill="none" opacity={0.25} />)}
          </g>
        ))}
        {/* ground */}
        <path d={`M-20,${ground - 20} C300,${ground - 50} 700,${ground - 10} 1100,${ground - 40} L1100,${H} L-20,${H} Z`} fill={`url(#cfg_${mood})`} />
        <path d={`M-20,${ground - 20} C300,${ground - 50} 700,${ground - 10} 1100,${ground - 40}`} stroke={P.rim} strokeWidth={6} fill="none" opacity={0.5} />
        {/* leaves on the ground */}
        {Array.from({length: 26}).map((_, i) => {
          const x = random(`lf${i}`) * 1080, y = ground + 10 + random(`ly${i}`) * 500, r = random(`lr${i}`) * 360;
          return <ellipse key={i} cx={x} cy={y} rx={26} ry={11} transform={`rotate(${r} ${x} ${y})`} fill={i % 3 ? '#a8642a' : '#c98a3a'} opacity={mood === 'dark' ? 0.25 : 0.7} />;
        })}
        {/* mushrooms */}
        {[[150, ground + 20, 1], [905, ground + 10, 0.8]].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
            <rect x={-12} y={-70} width={24} height={70} rx={10} fill="#f3e6cc" />
            <path d="M-60,-62 C-58,-120 58,-120 60,-62 Z" fill={mood === 'dark' ? '#5a3a8a' : '#d8452e'} />
            {[[-28, -86], [8, -100], [32, -76]].map(([cx, cy], k) => <circle key={k} cx={cx} cy={cy} r={8} fill="#fff4dc" />)}
          </g>
        ))}
        {/* floating dust motes */}
        {Array.from({length: 22}).map((_, i) => {
          const x = (random(`dx${i}`) * 1080 + t * (0.6 + random(`dv${i}`))) % 1080;
          const y = 300 + random(`dy${i}`) * 1000 + Math.sin(t * 0.05 + i) * 20;
          return <circle key={i} cx={x} cy={y} r={2 + random(`dr${i}`) * 4} fill={mood === 'dark' ? '#b8a8ff' : '#fff2c0'} opacity={0.5 + 0.4 * Math.sin(t * 0.1 + i)} />;
        })}
      </Frame>
    </AbsoluteFill>
  );
};
// blurred foreground grass (depth), drawn last
export const FgGrass: React.FC<{t: number; dark?: boolean}> = ({t, dark}) => (
  <Frame>
    <defs><filter id="fgb"><feGaussianBlur stdDeviation="7" /></filter></defs>
    <g filter="url(#fgb)">
      {Array.from({length: 18}).map((_, i) => {
        const x = i * 64 - 20, h = 180 + random(`gg${i}`) * 160, sw = Math.sin(t * 0.06 + i) * 14;
        return <path key={i} d={`M${x},${H} C${x + 10},${H - h / 2} ${x + sw + 20},${H - h} ${x + sw + 30},${H - h - 20} C${x + 30},${H - h / 2} ${x + 40},${H - 60} ${x + 50},${H} Z`}
          fill={dark ? '#0e0c18' : i % 2 ? '#3a4a14' : '#4e6020'} />;
      })}
    </g>
  </Frame>
);

// ---------------------------------------------------------------- CHINTU, the mouse: front 3/4 view, origin between the feet,
// ~420 px tall at s=1. expr: brave | scared | happy | ouch. glow: aura 0..1 (color). eyes: power glow in the eyes.
type Expr = 'brave' | 'scared' | 'happy' | 'ouch';
export const Chintu: React.FC<{t: number; expr?: Expr; glow?: number; gc?: string; eyes?: number; fist?: number; shake?: number; shield?: number; sling?: boolean; bandage?: boolean; sweat?: number; frizz?: number; soot?: number; spark?: number}> = ({t, expr = 'brave', glow = 0, gc = CYAN, eyes = 0, fist = 0, shake = 0, shield = 0, sling = false, bandage = false, sweat = 0, frizz = 0, soot = 0, spark = 0}) => {
  const br = Math.sin(t * 0.12) * 4;
  const blink = expr !== 'ouch' && ((t + 13) % 70) < 4;
  const tr = shake ? Math.sin(t * 2.3) * 6 * shake : 0;
  const brow = {brave: [-34, -60], scared: [-66, -46], happy: [-58, -58], ouch: [-38, -56]}[expr];
  return (
    <g transform={`translate(${tr} 0)`}>
      <defs>
        <radialGradient id={`caura${gc.slice(1)}`}><stop offset="0" stopColor={gc} stopOpacity={0.75} /><stop offset="0.55" stopColor={gc} stopOpacity={0.25} /><stop offset="1" stopColor={gc} stopOpacity={0} /></radialGradient>
        <radialGradient id="cbody" cx="0.4" cy="0.35"><stop offset="0" stopColor="#c4b2a0" /><stop offset="1" stopColor={FUR} /></radialGradient>
      </defs>
      {glow > 0 && <ellipse cx={0} cy={-220} rx={300 + 20 * Math.sin(t * 0.2)} ry={330} fill={`url(#caura${gc.slice(1)})`} opacity={glow} />}
      <ellipse cx={0} cy={4} rx={130} ry={20} fill="#000" opacity={0.3} />
      {/* tail */}
      <path d={`M-60,-40 C-200,-20 -250,-160 ${-200 - Math.sin(t * 0.1) * 30},-260 C-180,-300 -230,-330 ${-260 - Math.sin(t * 0.1 + 1) * 20},-340`} stroke={PINK_D} strokeWidth={16} fill="none" strokeLinecap="round" />
      {/* feet */}
      <ellipse cx={-52} cy={-8} rx={44} ry={18} fill={PINK} /><ellipse cx={52} cy={-8} rx={44} ry={18} fill={PINK} />
      {/* body */}
      <path d={`M-100,-40 C-120,-150 -80,${-230 - br} 0,${-232 - br} C80,${-230 - br} 120,-150 100,-40 C80,-6 -80,-6 -100,-40 Z`} fill="url(#cbody)" />
      <path d={`M-56,-40 C-66,-120 -40,-180 0,-182 C40,-180 66,-120 56,-40 C40,-20 -40,-20 -56,-40 Z`} fill={BELLY} />
      {/* arms: fists up when fist>0 */}
      {[-1, 1].map(sd => sling && sd === 1 ? (
        // Episode 2: right arm broken, bent across the belly in a white sling, bandaged (cartoon, no blood)
        <g key={sd} transform={`translate(0 ${-br})`}>
          <path d="M70,-170 C86,-130 70,-112 30,-108 L-36,-106 C-50,-106 -50,-88 -36,-88 L36,-90 C90,-94 104,-130 92,-172 Z" fill={FUR_D} />
          <rect x={-10} y={-112} width={44} height={26} rx={8} fill="#fbf4e6" stroke="#d8cbb4" strokeWidth={3} />
          {[0, 1, 2].map(k => <line key={k} x1={-4 + k * 13} y1={-110} x2={-4 + k * 13} y2={-88} stroke="#d8cbb4" strokeWidth={3} />)}
          <circle cx={-44} cy={-97} r={16} fill={PINK} />
          <path d="M80,-214 L-70,-110 L-58,-74 L86,-80 Z" fill="#ffffff" opacity={0.92} stroke="#dcd3c4" strokeWidth={4} />
        </g>
      ) : (
        <g key={sd} transform={`translate(${sd * 78} ${-150 - br}) rotate(${sd * (30 - fist * 110)})`}>
          <path d="M-14,0 C-16,40 -10,70 0,84 C10,70 16,40 14,0 Z" fill={FUR_D} />
          <circle cx={0} cy={88} r={18} fill={PINK} />
        </g>
      ))}
      {/* head */}
      <g transform={`translate(0 ${-300 - br}) rotate(${Math.sin(t * 0.05) * 3})`}>
        {/* Episode 3: fur standing on end after the electric shock */}
        {frizz > 0 && <path d={Array.from({length: 13}).map((_, i) => {
          const a = Math.PI * (1.08 + i * 0.07), r1 = 112, r2 = 112 + (40 + (i % 3) * 22) * frizz;
          const a2 = a + 0.035;
          return `M${Math.cos(a - 0.03) * r1},${Math.sin(a - 0.03) * r1 - 10} L${Math.cos(a2) * r2},${Math.sin(a2) * r2 - 10} L${Math.cos(a + 0.06) * r1},${Math.sin(a + 0.06) * r1 - 10} Z`;
        }).join(' ')} fill={FUR_D} />}
        {[-1, 1].map(sd => (
          <g key={sd} transform={`translate(${sd * 104} -92) rotate(${sd * (12 + Math.sin(t * 0.08 + sd) * 4)})`}>
            <circle r={78} fill={FUR} /><circle r={52} fill={PINK} opacity={0.9} />
          </g>
        ))}
        <ellipse cx={0} cy={0} rx={130} ry={118} fill="url(#cbody)" />
        <path d="M-118,-30 C-100,-100 100,-100 118,-30" stroke="#d8c6b2" strokeWidth={6} fill="none" opacity={0.8} />
        {/* muzzle */}
        <ellipse cx={0} cy={50} rx={74} ry={50} fill={BELLY} />
        {/* eyes */}
        {[-1, 1].map(sd => (
          <g key={sd} transform={`translate(${sd * 50} -12)`}>
            {blink ? <path d="M-28,4 Q0,16 28,4" stroke="#2a1a12" strokeWidth={7} fill="none" strokeLinecap="round" />
              : expr === 'ouch' ? <path d="M-24,-14 L20,4 M-24,10 L20,-6" transform={`scale(${sd} 1)`} stroke="#2a1a12" strokeWidth={8} strokeLinecap="round" />
                : <>
                  <ellipse rx={30} ry={36} fill="#fff" />
                  <ellipse cx={sd * 3} cy={4} rx={20} ry={25} fill={eyes > 0.1 ? CYAN_D : '#2a1a12'} />
                  <ellipse cx={sd * 3} cy={4} rx={11} ry={14} fill={eyes > 0.1 ? CYAN : '#000'} />
                  <circle cx={sd * 3 - 8} cy={-8} r={8} fill="#fff" /><circle cx={sd * 3 + 7} cy={12} r={4} fill="#fff" opacity={0.8} />
                  {eyes > 0.1 && <ellipse rx={44} ry={48} fill={CYAN} opacity={0.35 * eyes} />}
                </>}
            {/* brow: inner end (toward the nose) / outer end heights per expression */}
            <path d={`M${-sd * 26},${brow[0]} L${sd * 32},${brow[1]}`} stroke="#5a4636" strokeWidth={10} strokeLinecap="round" />
          </g>
        ))}
        {/* nose, mouth, whiskers */}
        <ellipse cx={0} cy={30} rx={18} ry={13} fill={PINK_D} />
        {expr === 'happy' ? <path d="M-34,58 Q0,92 34,58" stroke="#2a1a12" strokeWidth={6} fill="#8a3a3a" />
          : expr === 'scared' ? <ellipse cx={0} cy={70} rx={16} ry={20} fill="#5a1a1a" />
            : expr === 'ouch' ? <path d="M-30,72 L-15,62 L0,74 L15,62 L30,72" stroke="#2a1a12" strokeWidth={6} fill="none" />
              : <><path d="M-30,64 Q0,76 30,64" stroke="#2a1a12" strokeWidth={6} fill="none" /><path d="M-10,68 l4,12 l4,-11 M2,68 l4,12 l4,-11" fill="#fff" /></>}
        {[-1, 1].map(sd => [0, 1, 2].map(k => (
          <path key={`${sd}${k}`} d={`M${sd * 50},${40 + k * 10} l${sd * 110},${-20 + k * 18}`} stroke="#fff" strokeWidth={3} opacity={0.85} />
        )))}
        {/* blush */}
        {[-1, 1].map(sd => <ellipse key={sd} cx={sd * 84} cy={40} rx={20} ry={11} fill={PINK} opacity={0.5} />)}
        {soot > 0 && <g opacity={soot}>
          <ellipse cx={0} cy={10} rx={124} ry={110} fill="#3a3430" opacity={0.45} />
          {[[-60, -150], [0, -175], [60, -150]].map(([sx, sy], i) => <circle key={i} cx={sx + Math.sin(t * 0.1 + i) * 10} cy={sy - ((t * 1.5 + i * 20) % 60)} r={22} fill="#7a7470" opacity={0.5} />)}
        </g>}
        {/* plaster on the forehead (Episode 2 damage) */}
        {bandage && <g transform="translate(-62 -78) rotate(-24)">
          <rect x={-46} y={-13} width={92} height={26} rx={12} fill="#f3d9a8" stroke="#c9a874" strokeWidth={3} />
          <rect x={-13} y={-40} width={26} height={80} rx={12} fill="#f3d9a8" stroke="#c9a874" strokeWidth={3} />
          <rect x={-12} y={-11} width={24} height={22} rx={4} fill="#e8c890" />
        </g>}
        {/* sweat drop */}
        {sweat > 0 && <path d={`M128,${-70 + ((t * 2) % 40)} C116,${-44 + ((t * 2) % 40)} 116,${-28 + ((t * 2) % 40)} 128,${-24 + ((t * 2) % 40)} C140,${-28 + ((t * 2) % 40)} 140,${-44 + ((t * 2) % 40)} 128,${-70 + ((t * 2) % 40)} Z`} fill="#9fe0ff" stroke="#3a8ac0" strokeWidth={3} opacity={sweat} />}
      </g>
      {/* Episode 3: electric sparks crackling around the body (Bijli power) */}
      {spark > 0 && Array.from({length: 6}).map((_, i) => {
        const a = (i / 6) * Math.PI * 2 + Math.floor(t / 2) * 1.3, r = 170;
        const x1 = Math.cos(a) * r, y1 = -230 + Math.sin(a) * r * 1.3, x2 = Math.cos(a + 0.5) * (r + 40), y2 = -230 + Math.sin(a + 0.5) * (r + 40) * 1.3;
        const mx = (x1 + x2) / 2 + (Math.sin(t * 3 + i) * 30), my = (y1 + y2) / 2 + Math.cos(t * 2.7 + i) * 30;
        return <path key={i} d={`M${x1},${y1} L${mx},${my} L${x2},${y2}`} stroke={i % 2 ? '#fff36a' : '#9ff6ff'} strokeWidth={7} fill="none" strokeLinecap="round" opacity={spark * (0.6 + 0.4 * Math.sin(t * 1.7 + i))} />;
      })}
      {/* Zeher Kavach shield: hex bubble */}
      {shield > 0 && <g opacity={shield}>
        <ellipse cx={0} cy={-230} rx={230} ry={290} fill={GOLD} opacity={0.12} stroke={GOLD} strokeWidth={8} />
        {Array.from({length: 14}).map((_, i) => {
          const a = (i / 14) * Math.PI * 2 + t * 0.02, x = Math.cos(a) * 190, y = -230 + Math.sin(a) * 250;
          return <path key={i} d={`M${x},${y - 24} l21,12 l0,24 l-21,12 l-21,-12 l0,-24 Z`} fill="none" stroke="#ffe9a0" strokeWidth={4} opacity={0.6 + 0.4 * Math.sin(t * 0.2 + i)} />;
        })}
      </g>}
    </g>
  );
};

// ---------------------------------------------------------------- SCORPION, three-quarter side view facing LEFT, origin on
// the ground under the body. strike 0..1 swings the stinger forward-down; pinch 0..1 opens the claws; flip 0..1 knocks
// it over (dizzy stars), not hurt.
export const Scorpion: React.FC<{t: number; strike?: number; pinch?: number; flip?: number; dazed?: number}> = ({t, strike = 0, pinch = 0.5, flip = 0, dazed = 0}) => {
  const walk = Math.sin(t * 0.3);
  // tail: 5 segments from the body's rear (x 150) arching up and over to the left
  const segs: [number, number][] = [];
  let x = 150, y = -60, a = -1.25;
  for (let i = 0; i < 6; i++) {
    segs.push([x, y]);
    const len = 78 - i * 4;
    x += Math.cos(a) * len; y += Math.sin(a) * len;
    a -= 0.42 + strike * 0.22 + Math.sin(t * 0.12) * 0.03;
  }
  const tip = segs[segs.length - 1];
  return (
    <g transform={`rotate(${flip * 160} 0 -60)`}>
      <ellipse cx={0} cy={6} rx={260} ry={26} fill="#000" opacity={0.3 * (1 - flip)} />
      {/* legs */}
      {[0, 1, 2, 3].map(i => [-1, 1].map(sd => {
        const lx = -60 + i * 55, ph = walk * (i % 2 ? 1 : -1) * 10;
        return <path key={`${i}${sd}`} d={`M${lx},-50 Q${lx - 30 + ph},${sd > 0 ? -110 : -90} ${lx - 50 + ph},${sd > 0 ? 0 : -10}`} stroke={sd > 0 ? SC : SC_D} strokeWidth={14} fill="none" strokeLinecap="round" />;
      }))}
      {/* body */}
      <ellipse cx={40} cy={-74} rx={118} ry={64} fill={SC} />
      {[-20, 30, 80].map(sx => <path key={sx} d={`M${sx},-126 Q${sx + 10},-70 ${sx},-14`} stroke={SC_D} strokeWidth={6} fill="none" />)}
      <path d="M-110,-110 C-40,-134 80,-134 170,-104" stroke={SC_RIM} strokeWidth={7} fill="none" opacity={0.8} />
      {/* head + eyes */}
      <ellipse cx={-90} cy={-78} rx={58} ry={48} fill={SC} />
      {[-108, -82].map(ex => <circle key={ex} cx={ex} cy={-104} r={8} fill="#ff3a2a" opacity={0.8 + 0.2 * Math.sin(t * 0.3)} />)}
      {dazed > 0 && [0, 1, 2].map(i => {
        const aa = t * 0.2 + i * 2.1;
        return <path key={i} d="M0,-14 L4,-4 L14,-4 L6,3 L9,13 L0,7 L-9,13 L-6,3 L-14,-4 L-4,-4 Z" transform={`translate(${-120 + Math.cos(aa) * 70} ${-150 + Math.sin(aa) * 20}) scale(1.6)`} fill={GOLD} opacity={dazed} />;
      })}
      {/* pincers: raised and open, threatening (arms rise from the head to big claws up front) */}
      {[[-1, -10, 0.85], [1, 14, 1]].map(([sd, dy, k], i) => (
        <g key={i} transform={`translate(-110 ${-80 + dy}) scale(${k})`}>
          <path d={`M0,0 Q-40,-70 -70,${-120 - sd * 10}`} stroke={i ? SC : SC_D} strokeWidth={26} fill="none" strokeLinecap="round" />
          <g transform={`translate(-76 ${-128 - sd * 10}) rotate(${-55 + Math.sin(t * 0.3 + i) * 6}) scale(1.2)`}>
            <path d={`M0,0 C-40,-30 -90,-40 -110,${-20 - pinch * 30} C-80,-10 -40,-6 0,0 Z`} fill={SC} stroke={SC_RIM} strokeWidth={4} />
            <path d={`M0,0 C-40,30 -90,30 -110,${14 + pinch * 30} C-80,8 -40,6 0,0 Z`} fill={SC} stroke={SC_RIM} strokeWidth={4} />
            <ellipse cx={4} cy={0} rx={26} ry={20} fill={SC} stroke={SC_RIM} strokeWidth={4} />
          </g>
        </g>
      ))}
      {/* tail segments */}
      {segs.map(([sx, sy], i) => i < segs.length - 1 && (
        <g key={i}>
          <line x1={sx} y1={sy} x2={segs[i + 1][0]} y2={segs[i + 1][1]} stroke={SC} strokeWidth={50 - i * 5} strokeLinecap="round" />
          <circle cx={segs[i + 1][0]} cy={segs[i + 1][1]} r={(50 - i * 5) / 2} fill="none" stroke={SC_RIM} strokeWidth={3} opacity={0.5} />
        </g>
      ))}
      {/* stinger bulb + barb */}
      <g transform={`translate(${tip[0]} ${tip[1]}) rotate(${(a * 180) / Math.PI + 90})`}>
        <ellipse rx={30} ry={38} fill={SC_RIM} />
        <ellipse rx={20} ry={28} fill="#ff8a4a" opacity={0.5 + 0.5 * Math.sin(t * 0.4)} />
        <path d="M-10,30 Q0,80 4,96 Q10,70 12,30 Z" fill="#ffe6c0" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- HUD: hologram panel (cyan glass, corner brackets, scan line)
export const Holo: React.FC<{x: number; y: number; w: number; h: number; f: number; at?: number; children?: React.ReactNode; color?: string}> = ({x, y, w, h, f, at = 0, children, color = CYAN}) => {
  const k = interpolate(f - at, [0, 8], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.6))});
  if (k <= 0) return null;
  const scan = ((f - at) * 9) % h;
  const flick = (f - at) < 10 && (f - at) % 3 === 0 ? 0.6 : 1;
  return (
    <g transform={`translate(${x + w / 2} ${y + h / 2}) scale(${k} ${0.2 + 0.8 * k}) translate(${-w / 2} ${-h / 2})`} opacity={flick}>
      <rect x={-6} y={-6} width={w + 12} height={h + 12} rx={26} fill={color} opacity={0.18} />
      <rect width={w} height={h} rx={22} fill="rgba(6,24,40,0.78)" stroke={color} strokeWidth={5} />
      <rect x={10} y={scan} width={w - 20} height={6} fill={color} opacity={0.25} />
      {[[0, 0, 1, 1], [w, 0, -1, 1], [0, h, 1, -1], [w, h, -1, -1]].map(([cx, cy, sx, sy], i) => (
        <path key={i} d={`M${cx + sx * 4},${cy + sy * 44} L${cx + sx * 4},${cy + sy * 4} L${cx + sx * 44},${cy + sy * 4}`} stroke="#fff" strokeWidth={6} fill="none" />
      ))}
      {children}
    </g>
  );
};
// big gold "LEVEL UP!" burst with rays
export const LevelUp: React.FC<{f: number; at: number; y: number; fps: number}> = ({f, at, y, fps}) => {
  const s = spring({frame: f - at, fps, config: {damping: 8, mass: 0.6}});
  if (f < at) return null;
  return (
    <g transform={`translate(540 ${y}) scale(${s})`}>
      {Array.from({length: 16}).map((_, i) => (
        <path key={i} d="M-16,0 L0,-330 L16,0 Z" transform={`rotate(${i * 22.5 + (f - at) * 1.2})`} fill={GOLD} opacity={0.22} />
      ))}
      <circle r={150} fill="#fff6c8" opacity={0.25} />
      <Txt x={0} y={34} text="LEVEL UP!" size={118} color="#ffd84a" font={TITLE_FONT} stroke="#5a2a00" sw={16} />
    </g>
  );
};
// golden energy orbs flowing from (x1,y1) into (x2,y2)
export const Orbs: React.FC<{f: number; at: number; x1: number; y1: number; x2: number; y2: number; n?: number; c?: string}> = ({f, at, x1, y1, x2, y2, n = 14, c = GOLD}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const p = ((f - at) / 22 - i / n);
      if (p < 0 || p > 1) return null;
      const e = Easing.inOut(Easing.cubic)(p);
      const mx = (x1 + x2) / 2 + (random(`ob${i}`) - 0.5) * 300, my = Math.min(y1, y2) - 180 - random(`oy${i}`) * 160;
      const x = (1 - e) * (1 - e) * x1 + 2 * (1 - e) * e * mx + e * e * x2, y = (1 - e) * (1 - e) * y1 + 2 * (1 - e) * e * my + e * e * y2;
      return <g key={i}><circle cx={x} cy={y} r={26} fill={c} opacity={0.25} /><circle cx={x} cy={y} r={11} fill="#fff7d0" /></g>;
    })}
  </g>
);
export const Burst: React.FC<{x: number; y: number; k: number; c?: string}> = ({x, y, k, c = '#fff'}) => k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${0.5 + k})`} opacity={1 - k * 0.7}>
    {Array.from({length: 10}).map((_, i) => <path key={i} d="M-10,-30 L0,-130 L10,-30 Z" transform={`rotate(${i * 36})`} fill={c} />)}
    <circle r={40} fill={c} />
  </g>
);
export const ShieldIcon: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0,-44 L38,-30 C38,10 24,34 0,46 C-24,34 -38,10 -38,-30 Z" fill={GOLD} stroke="#5a2a00" strokeWidth={5} />
    <path d="M0,-30 L24,-20 C24,6 16,22 0,32 Z" fill="#fff3b0" opacity={0.7} />
  </g>
);
export const HpBar: React.FC<{x: number; y: number; w: number; v: number; label: string; c?: string}> = ({x, y, w, v, label, c = '#5be37a'}) => (
  <g>
    <Txt x={x} y={y - 12} text={label} size={40} anchor="start" color="#fff" />
    <rect x={x} y={y} width={w} height={34} rx={17} fill="rgba(0,0,0,0.65)" stroke="#fff" strokeWidth={4} />
    <rect x={x + 5} y={y + 5} width={Math.max(0, (w - 10) * v)} height={24} rx={12} fill={v < 0.35 ? '#ff4a3a' : c} />
  </g>
);

// ================================================================ SCENES
// 1. HOOK: a tiny glowing mouse squares up to a giant scorpion, a "REBORN" game screen over it. Frame 0 shows all of it.
const CrHook: React.FC<V> = ({f, fps}) => {
  const pinch = 0.5 + 0.5 * Math.sin(f * 0.35);
  return (
    <AbsoluteFill>
      <Forest t={f + 40} mood="gold" />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 32% 62%, rgba(95,242,255,0.35) 0%, rgba(0,0,0,0) 45%)', mixBlendMode: 'screen'}} />
      <Frame>
        <g transform="translate(355 1435) scale(1.4)"><Chintu t={f} expr="brave" glow={0.9} eyes={1} fist={1} /></g>
        <g transform="translate(800 1405) scale(1.4)"><Scorpion t={f} pinch={pinch} strike={0.15 + 0.1 * Math.sin(f * 0.2)} /></g>
        <Holo x={525} y={665} w={365} h={160} f={f + 30}>
          <Txt x={182} y={74} text="REBORN" size={72} color={CYAN} font={TITLE_FONT} stroke="#002a3a" sw={10} />
          <Txt x={182} y={130} text="Level 1  •  Chintu" size={40} color="#fff" stroke="#002a3a" sw={6} />
        </Holo>
        {/* sparkles around Chintu */}
        {Array.from({length: 10}).map((_, i) => {
          const aa = f * 0.08 + i * 0.63, r = 230 + 30 * Math.sin(f * 0.1 + i);
          return <circle key={i} cx={330 + Math.cos(aa) * r * 1.1} cy={1105 + Math.sin(aa) * r * 1.3} r={5 + (i % 3) * 2} fill="#e8fdff" opacity={0.8} />;
        })}
      </Frame>
      <FgGrass t={f} />
    </AbsoluteFill>
  );
};

// 2. FLASHBACK: the cobra towers over a trembling Chintu, strikes: white-out, Chintu dissolves into light.
const CrDeath: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const lunge = interpolate(p, [0.55, 0.68], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const white = interpolate(p, [0.64, 0.7, 0.85], [0, 1, 0.15], clamp);
  const dissolve = interpolate(p, [0.7, 1], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Forest t={f + 200} mood="dark" />
      <Frame>
        <g transform={`translate(${720 - lunge * 140} 1425) scale(${1.45 + lunge * 0.3})`}><Cobra t={f} lean={-lunge * 0.9} rise={interpolate(p, [0, 0.4], [0.75, 1], clamp)} /></g>
        {dissolve < 1 && <g transform="translate(290 1435) scale(1.0)" opacity={1 - dissolve}><Chintu t={f} expr="scared" shake={1} /></g>}
        {dissolve > 0 && Array.from({length: 40}).map((_, i) => {
          const x = 300 + (random(`d${i}`) - 0.5) * 260 + (random(`e${i}`) - 0.5) * 300 * dissolve;
          const y = 1200 - random(`f${i}`) * 400 - dissolve * 500 * random(`g${i}`);
          return <circle key={i} cx={x} cy={y} r={4 + random(`h${i}`) * 8} fill="#d8f8ff" opacity={1 - dissolve * 0.8} />;
        })}
      </Frame>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.6) 100%)'}} />
      <AbsoluteFill style={{background: '#fff', opacity: white}} />
    </AbsoluteFill>
  );
};

// 3. SYSTEM: in a starry void, light gathers into Chintu; HUD "SYSTEM ACTIVATED" + the rule.
const CrSystem: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const form = interpolate(p, [0, 0.35], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, #12406a 0%, #071a34 45%, #020814 100%)'}}>
      <Frame>
        {Array.from({length: 60}).map((_, i) => (
          <circle key={i} cx={random(`s${i}`) * 1080} cy={random(`t${i}`) * 1920} r={1 + random(`u${i}`) * 3} fill="#bff6ff" opacity={0.3 + 0.5 * Math.abs(Math.sin(f * 0.05 + i))} />
        ))}
        {/* rotating magic circle under Chintu */}
        <g transform={`translate(540 1425) scale(1 0.32) rotate(${f * 1.5})`} opacity={form}>
          <circle r={330} fill="none" stroke={CYAN} strokeWidth={10} />
          <circle r={270} fill="none" stroke={CYAN} strokeWidth={4} strokeDasharray="30 18" />
          {Array.from({length: 6}).map((_, i) => <path key={i} d="M0,-330 L286,165 L-286,165 Z" transform={`rotate(${i * 60})`} fill="none" stroke={CYAN} strokeWidth={3} opacity={0.6} />)}
        </g>
        {/* light streams converging */}
        {form < 1 && Array.from({length: 24}).map((_, i) => {
          const aa = (i / 24) * Math.PI * 2, r = 700 * (1 - form);
          return <circle key={i} cx={540 + Math.cos(aa) * r} cy={1200 + Math.sin(aa) * r} r={10} fill="#e8fdff" />;
        })}
        <g transform={`translate(540 1435) scale(${1.3 * form})`} opacity={form}><Chintu t={f} expr="brave" glow={1} eyes={1} /></g>
        <Holo x={190} y={630} w={700} h={230} f={f} at={Math.round(dur * 0.3)}>
          <Txt x={350} y={66} text="SYSTEM ACTIVATED" size={60} color={CYAN} font={TITLE_FONT} stroke="#002a3a" sw={10} />
          <Txt x={350} y={134} text="Jise Haraoge," size={52} color="#fff" stroke="#002a3a" sw={6} />
          <Txt x={350} y={194} text="Uski Power Tumhari" size={52} color={GOLD} stroke="#002a3a" sw={6} />
        </Holo>
      </Frame>
    </AbsoluteFill>
  );
};

// 4. FIRST ENEMY: the scorpion strikes, impact on Chintu, his HP bar drops... and stops.
const CrSting: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const strike = interpolate(p, [0.25, 0.42, 0.6], [0, 1, 0.3], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const hit = interpolate(p, [0.4, 0.55], [0, 1], clamp);
  const hp = interpolate(p, [0.42, 0.6], [1, 0.82], clamp);
  const shake = p > 0.4 && p < 0.55 ? 10 : 0;
  return (
    <AbsoluteFill style={{transform: `translate(${Math.sin(f * 3) * shake}px, ${Math.cos(f * 2.7) * shake}px)`}}>
      <Forest t={f + 90} mood="gold" />
      <Frame>
        <g transform="translate(320 1430) scale(1.3)"><Chintu t={f} expr={hit > 0 && p < 0.7 ? 'ouch' : 'brave'} glow={0.5} /></g>
        <g transform="translate(800 1410) scale(1.4)"><Scorpion t={f} strike={strike} pinch={0.8} /></g>
        <Burst x={430} y={1085} k={hit < 1 ? hit : 0} c="#ffe0a0" />
        {hit > 0 && p < 0.8 && <Txt x={640} y={955 - hit * 60} text="DANK!" size={80} color="#ff5a3a" font={TITLE_FONT} stroke="#3a0a00" sw={12} op={1 - hit * 0.3} />}
        <HpBar x={200} y={670} w={680} v={hp} label="Chintu HP" />
      </Frame>
      <FgGrass t={f} />
    </AbsoluteFill>
  );
};

// 5. TWIST: no pain at all. "DAMAGE 0", confused scorpion, and the real-world fact card (grasshopper mouse).
const CrImmune: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const zero = spring({frame: f - 4, fps, config: {damping: 9}});
  const card = Math.round(dur * 0.4);
  return (
    <AbsoluteFill>
      <Forest t={f + 140} mood="gold" />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 35% 62%, rgba(245,185,66,0.4) 0%, rgba(0,0,0,0) 45%)', mixBlendMode: 'screen'}} />
      <Frame>
        <Txt x={800} y={985 + Math.sin(f * 0.2) * 8} text="?" size={130} color="#fff" font={TITLE_FONT} />
        <g transform="translate(320 1430) scale(1.3)"><Chintu t={f} expr="happy" glow={0.7} gc={GOLD} shield={interpolate(p, [0, 0.2], [0, 0.8], clamp)} /></g>
        <g transform="translate(810 1410) scale(1.35)"><Scorpion t={f} pinch={0.2} /></g>
        <g transform={`translate(640 885) scale(${zero})`}>
          <Txt x={0} y={0} text="DAMAGE: 0" size={76} color="#ffe36a" font={TITLE_FONT} stroke="#3a2000" sw={12} />
        </g>
        <Holo x={200} y={620} w={680} h={200} f={f} at={card} color={GOLD}>
          <Txt x={340} y={64} text="Asli Jungle Ka Sach" size={50} color={GOLD} font={TITLE_FONT} stroke="#2a1a00" sw={8} />
          <Txt x={340} y={124} text="Grasshopper Mouse par" size={46} color="#fff" stroke="#2a1a00" sw={6} />
          <Txt x={340} y={176} text="Bichhoo Ka Zeher Bekaar" size={46} color="#fff" stroke="#2a1a00" sw={6} />
        </Holo>
      </Frame>
      <FgGrass t={f} />
    </AbsoluteFill>
  );
};

// 6. LEVEL UP: Chintu flips the scorpion (dazed), gold orbs pour into him, LEVEL UP + NEW POWER UNLOCKED: Zeher Kavach.
const CrLevel: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const flip = interpolate(p, [0.0, 0.18], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const lvl = Math.round(dur * 0.22);
  return (
    <AbsoluteFill>
      <Forest t={f + 260} mood="gold" />
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 40% 60%, rgba(255,220,120,${0.25 + 0.25 * Math.min(1, p * 3)}) 0%, rgba(0,0,0,0) 55%)`, mixBlendMode: 'screen'}} />
      <Frame>
        <g transform={`translate(${790 + flip * 20} ${1355 - flip * 60}) scale(1.15)`}><Scorpion t={f} flip={flip} dazed={flip} /></g>
        <Orbs f={f} at={6} x1={800} y1={1235} x2={320} y2={1155} n={16} />
        <g transform="translate(320 1435) scale(1.1)"><Chintu t={f} expr="brave" glow={1} gc={GOLD} eyes={1} fist={1} shield={interpolate(p, [0.3, 0.5], [0, 1], clamp)} /></g>
        <LevelUp f={f} at={lvl} y={660} fps={fps} />
        <Holo x={195} y={735} w={690} h={160} f={f} at={lvl + 12} color={GOLD}>
          <Txt x={345} y={58} text="NEW POWER UNLOCKED" size={48} color={GOLD} font={TITLE_FONT} stroke="#2a1a00" sw={8} />
          <ShieldIcon x={190} y={112} s={0.8} />
          <Txt x={375} y={130} text="Zeher Kavach" size={58} color="#fff" stroke="#2a1a00" sw={6} />
        </Holo>
      </Frame>
      <FgGrass t={f} />
    </AbsoluteFill>
  );
};

// 7. NEXT: dusk; "AGLA LEVEL: GECKO" locked card, then the cobra's glowing eyes fill the dark: "FINAL BOSS". Loops to the hook.
const CrNext: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const boss = interpolate(p, [0.45, 0.65], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Forest t={f + 330} mood="dusk" />
      <AbsoluteFill style={{background: `rgba(6,2,14,${0.55 * boss})`}} />
      <Frame>
        <g transform="translate(300 1435) scale(1.25)"><Chintu t={f} expr="brave" glow={0.6} eyes={0.6} shield={0.35} /></g>
        {boss < 0.5 && <Holo x={190} y={630} w={700} h={200} f={f} at={2}>
          <Txt x={350} y={66} text="AGLA LEVEL" size={56} color={CYAN} font={TITLE_FONT} stroke="#002a3a" sw={10} />
          {/* gecko silhouette + lock */}
          <g transform="translate(220 140) scale(0.9)">
            <path d="M-80,0 C-60,-16 40,-16 70,-4 C90,4 110,0 130,-10 C110,8 90,14 70,10 C40,18 -60,16 -80,0 Z" fill="#0e3a4a" stroke={CYAN} strokeWidth={4} />
            {[[-50, -10, -70, -40], [-50, 10, -70, 40], [30, -10, 50, -40], [30, 10, 50, 40]].map(([a, b, c, d], i) => <path key={i} d={`M${a},${b} L${c},${d}`} stroke={CYAN} strokeWidth={8} strokeLinecap="round" />)}
          </g>
          <Txt x={470} y={160} text="Gecko ???" size={54} color="#fff" stroke="#002a3a" sw={6} />
        </Holo>}
        {boss > 0 && <g opacity={boss}>
          {[-1, 1].map(sd => (
            <g key={sd} transform={`translate(${740 + sd * 105} ${1010}) rotate(${sd * -14})`}>
              <ellipse rx={70} ry={34} fill="#ffd23a" opacity={0.25 + 0.15 * Math.sin(f * 0.3)} />
              <ellipse rx={46} ry={22} fill="#ffcc22" />
              <ellipse rx={9} ry={20} fill="#120600" />
            </g>
          ))}
          <Txt x={540} y={730} text="FINAL BOSS: COBRA" size={66} color="#ff5a3a" font={TITLE_FONT} stroke="#2a0000" sw={12} />
        </g>}
      </Frame>
      <FgGrass t={f} dark={boss > 0.5} />
    </AbsoluteFill>
  );
};

export const CHINTU_VISUALS: Record<string, React.FC<V>> = {
  cr_hook: CrHook, cr_death: CrDeath, cr_system: CrSystem, cr_sting: CrSting, cr_immune: CrImmune, cr_level: CrLevel, cr_next: CrNext,
};
