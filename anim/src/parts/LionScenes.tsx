import React from 'react';
import {AbsoluteFill, interpolate, random, spring, Easing} from 'remotion';
import {FONT, CREAM, GOLD} from './Text';
import {BigNumber} from './FalconScenes';
import {Scene} from '../types';

// "Scarface Sher Ki Kahani" (Hindi channel, 2026-12-16, SHORTS PLAYBOOK: 22-30 s, loop ending, share line aimed at a
// specific person: "apne bhai ko bhejo"). Topic people already search for by name ("scarface sher ki kahani").
// Facts (Kenyan press: Nation, The Standard; EcoWatch; A-Z Animals): Scarface, Masai Mara's most famous lion, named
// for the scar over his RIGHT eye from a fight with rival males (~2011-12); one of four brothers (Scarface, Sikio,
// Hunter, Morani, the "Four Musketeers") who held their prides for close to ten years; survived a Maasai herder's
// spear; died of natural causes on 11 June 2021, aged ~14. No gore: fights are dust + claw streaks, never wounds.
// Original flat-vector art: golden Mara savanna (sky / far hills / acacias / grass), a big front-facing lion rig
// with a pale scar through the right brow. Labels stay inside the safe zone (x 170-910, y 190-1490), Hinglish.
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080, H = 1920;
const SCAR = '#f6c7b8';

const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; op?: number}> = ({x, y, text, size = 50, color = CREAM, op = 1}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} textAnchor="middle" fontFamily={FONT} opacity={op}
    style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.8)', strokeWidth: 10}}>{text}</text>
);
const Frame: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>{children}</svg>
);

// ---------------------------------------------------------------- Masai Mara savanna (late = sunset)
const Acacia: React.FC<{x: number; y: number; s: number; c: string}> = ({x, y, s, c}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}>
    <path d="M-8,0 L-4,-150 L-60,-210 L-52,-218 L0,-168 L46,-224 L56,-216 L8,-150 L10,0 Z" />
    <ellipse cx={-10} cy={-236} rx={170} ry={34} />
    <ellipse cx={60} cy={-252} rx={110} ry={26} />
  </g>
);
const Savanna: React.FC<{t: number; late?: number; ground?: number; sunX?: number}> = ({t, late = 0, ground = 1300, sunX = 780}) => {
  const u = React.useId().replace(/:/g, '');
  const L = late > 0.5;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id={`ss${u}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={L ? '#3a2a6a' : '#2f8fe8'} /><stop offset="0.5" stopColor={L ? '#e8664a' : '#9fd8f4'} />
            <stop offset="1" stopColor={L ? '#ffc46a' : '#ffe9b0'} />
          </linearGradient>
          <radialGradient id={`sg${u}`}><stop offset="0" stopColor="#fffbe8" /><stop offset="0.35" stopColor="#ffe08a" stopOpacity="0.7" /><stop offset="1" stopColor="#ffb84a" stopOpacity="0" /></radialGradient>
          <linearGradient id={`sm${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={L ? '#d8963a' : '#f0c25a'} /><stop offset="1" stopColor={L ? '#8a5420' : '#c98a2e'} /></linearGradient>
        </defs>
        <rect width={W} height={ground} fill={`url(#ss${u})`} />
        <circle cx={sunX} cy={ground - (L ? 140 : 520)} r={480} fill={`url(#sg${u})`} />
        <circle cx={sunX} cy={ground - (L ? 140 : 520)} r={L ? 120 : 90} fill={L ? '#ffd27a' : '#fffaf0'} />
        {!L && [0, 1].map(i => {
          const x = ((i * 620 + t * (0.4 + i * 0.2)) % 1500) - 250;
          return <g key={i} opacity={0.85}><ellipse cx={x} cy={300 + i * 170} rx={150} ry={30} fill="#fff" /><ellipse cx={x + 70} cy={282 + i * 170} rx={84} ry={34} fill="#fff" /></g>;
        })}
        {/* far escarpment */}
        <path d={`M-40,${ground - 120} C200,${ground - 190} 380,${ground - 150} 560,${ground - 200} C740,${ground - 250} 900,${ground - 170} 1120,${ground - 190} L1120,${ground} L-40,${ground} Z`}
          fill={L ? '#7a4a6a' : '#86a9b8'} opacity={0.9} />
        {[[120, ground - 30, 0.55], [430, ground - 20, 0.4], [930, ground - 26, 0.6]].map(([x, y, s], i) => (
          <Acacia key={i} x={x} y={y} s={s} c={L ? '#3a2030' : '#4a6a3a'} />
        ))}
        <rect y={ground - 4} width={W} height={H - ground + 4} fill={`url(#sm${u})`} />
        {Array.from({length: 46}).map((_, i) => {
          const x = random(`lg${i}`) * W, y = ground + 20 + random(`lh${i}`) * (H - ground);
          const h = 18 + (y - ground) * 0.07, sw = Math.sin(t * 0.08 + i) * 4;
          return <path key={i} d={`M${x - 8},${y} Q${x + sw},${y - h} ${x + sw * 1.5},${y - h * 1.3} M${x + 8},${y} Q${x + 10 + sw},${y - h * 0.8} ${x + 18 + sw},${y - h}`}
            stroke={i % 3 ? (L ? '#a8682a' : '#c8902e') : (L ? '#e0a050' : '#ffd77a')} strokeWidth={5} fill="none" strokeLinecap="round" />;
        })}
        {/* drifting dust motes */}
        {Array.from({length: 18}).map((_, i) => {
          const x = (random(`dx${i}`) * W + t * (0.7 + random(`dv${i}`))) % W;
          const y = 700 + random(`dy${i}`) * 900 + Math.sin(t * 0.05 + i) * 18;
          return <circle key={i} cx={x} cy={y} r={3 + random(`dr${i}`) * 4} fill="#fff4c8" opacity={0.25 + 0.35 * Math.abs(Math.sin(t * 0.06 + i))} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// tall dry grass in front of the lions
const FrontGrass: React.FC<{t: number; y0?: number; h?: number; n?: number; seed?: string; late?: number}> = ({t, y0 = H, h = 220, n = 54, seed = 'fg', late = 0}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const x = -40 + (i / n) * (W + 80) + random(`${seed}x${i}`) * 20;
      const hh = h * (0.5 + random(`${seed}h${i}`) * 0.6);
      const sw = Math.sin(t * 0.07 + i * 0.7) * 14;
      const c = late > 0.5 ? ['#7a4a1e', '#94602a', '#b07a36'][i % 3] : ['#b8822a', '#d8a440', '#f0c868', '#a07024'][i % 4];
      return <path key={i} d={`M${x - 10},${y0} Q${x + sw * 0.5},${y0 - hh * 0.6} ${x + sw},${y0 - hh} Q${x + 4 + sw * 0.4},${y0 - hh * 0.5} ${x + 10},${y0} Z`} fill={c} />;
    })}
  </g>
);

// ---------------------------------------------------------------- lion, front view, seated, paws at (0,0), ~640 px tall at s=1
type LP = {
  x: number; y: number; s?: number; t: number; phase?: number;
  scar?: number;      // 0..1 the scar over the RIGHT eye (viewer's left) draws on
  roar?: number;      // 0..1 open mouth
  mane?: string;      // mane colour (each brother differs)
  sleep?: number;     // 0..1 eyes close, head lowers (old age, peaceful)
  sil?: string;       // single colour silhouette
  ear?: boolean;      // torn ear notch (Sikio)
  grey?: number;      // 0..1 old: greyer muzzle
};
export const Lion: React.FC<LP> = ({x, y, s = 1, t, phase = 0, scar = 0, roar = 0, mane = '#7a3e14', sleep = 0, sil, ear = false, grey = 0}) => {
  const u = React.useId().replace(/:/g, '');
  const FUR = sil || '#e0a650', FUR_L = sil || '#f6c878', FUR_D = sil || '#b87a34', MUZ = sil || (grey > 0.5 ? '#efe6da' : '#fbe7c4');
  const M = sil || mane;
  const breathe = Math.sin(t * 0.09 + phase) * 5;
  const blink = sleep > 0.6 || (Math.floor((t + 40 + phase * 31) / 4) % 26) === 0;
  const headY = -470 + sleep * 40 + breathe * 0.3;
  const spikes = (r: number, n: number, jag: number, seed: string) => {
    let d = '';
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const rr = r + (i % 2 ? jag : -jag * 0.2) + random(`${seed}${i}`) * jag * 0.6 + Math.sin(t * 0.05 + i) * 3;
      d += `${i ? 'L' : 'M'}${Math.cos(a) * rr},${Math.sin(a) * rr * 1.08} `;
    }
    return d + 'Z';
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <radialGradient id={`mn${u}`} cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor={sil || '#c9782c'} /><stop offset="0.7" stopColor={M} /><stop offset="1" stopColor={sil || '#4a220a'} />
        </radialGradient>
        <linearGradient id={`bd${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={FUR_L} /><stop offset="1" stopColor={FUR} /></linearGradient>
      </defs>
      <ellipse cx={0} cy={6} rx={230} ry={26} fill="#000" opacity={sil ? 0 : 0.18} />
      {/* haunches behind */}
      <ellipse cx={-150} cy={-110} rx={110} ry={120} fill={FUR_D} />
      <ellipse cx={150} cy={-110} rx={110} ry={120} fill={FUR_D} />
      {/* chest */}
      <path d={`M-140,-20 C-170,-200 -130,${-360 - breathe} 0,${-370 - breathe} C130,${-360 - breathe} 170,-200 140,-20 Z`} fill={`url(#bd${u})`} />
      {/* front legs + paws */}
      {[-62, 62].map((lx, i) => (
        <g key={i}>
          <path d={`M${lx - 42},-280 C${lx - 46},-160 ${lx - 44},-80 ${lx - 46},-24 L${lx + 46},-24 C${lx + 44},-80 ${lx + 46},-160 ${lx + 40},-280 Z`} fill={FUR} />
          <ellipse cx={lx} cy={-22} rx={58} ry={28} fill={FUR_L} />
          {!sil && [-24, 0, 24].map(k => <path key={k} d={`M${lx + k},-30 l0,14`} stroke={FUR_D} strokeWidth={4} strokeLinecap="round" />)}
        </g>
      ))}
      {/* mane (two layers, behind the head) */}
      <g transform={`translate(0 ${headY + 30})`}>
        <path d={spikes(250, 44, 34, 'm1')} fill={`url(#mn${u})`} />
        <path d={spikes(205, 36, 26, 'm2')} fill={sil || mane} opacity={sil ? 1 : 0.85} />
      </g>
      {/* rim light on the mane */}
      {!sil && <path d={`M-200,${headY - 120} C-120,${headY - 250} 120,${headY - 250} 200,${headY - 120}`} stroke="#ffd98a" strokeWidth={7} fill="none" opacity={0.55} />}
      {/* head */}
      <g transform={`translate(0 ${headY})`}>
        {/* ears */}
        <g>
          <ellipse cx={-118} cy={-112} rx={42} ry={38} fill={FUR_D} />
          <ellipse cx={-118} cy={-108} rx={22} ry={20} fill={sil || '#6a3a1a'} />
          <ellipse cx={118} cy={-112} rx={42} ry={38} fill={FUR_D} />
          <ellipse cx={118} cy={-108} rx={22} ry={20} fill={sil || '#6a3a1a'} />
          {ear && <path d="M140,-150 l-18,24 l22,4 Z" fill={sil || mane} />}
        </g>
        {/* face */}
        <path d="M-130,-40 C-140,-130 -70,-170 0,-170 C70,-170 140,-130 130,-40 C124,40 80,110 0,118 C-80,110 -124,40 -130,-40 Z" fill={FUR} />
        <path d="M-118,-90 C-90,-150 -40,-164 0,-164 C40,-164 90,-150 118,-90" stroke={FUR_L} strokeWidth={10} fill="none" opacity={sil ? 0 : 0.9} />
        {/* nose bridge */}
        <path d="M-34,-60 C-30,-10 -36,20 -44,40 L44,40 C36,20 30,-10 34,-60 Z" fill={FUR_L} />
        {/* brows */}
        {!sil && <>
          <path d="M-96,-78 C-74,-94 -46,-94 -28,-80" stroke="#7a4a1e" strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d="M96,-78 C74,-94 46,-94 28,-80" stroke="#7a4a1e" strokeWidth={7} fill="none" strokeLinecap="round" />
        </>}
        {/* eyes: the scarred RIGHT eye (viewer's left) sits a little narrower */}
        {!sil && [[-62, 1], [62, 0]].map(([ex, hurt]) => (
          <g key={ex} transform={`translate(${ex} -52)`}>
            {blink ? <path d="M-24,0 Q0,10 24,0" stroke="#3a1e0a" strokeWidth={6} fill="none" strokeLinecap="round" />
              : <>
                <ellipse rx={24} ry={hurt ? 13 * (1 - scar * 0.25) : 16} fill="#f2b62a" stroke="#3a1e0a" strokeWidth={5} />
                <circle cx={2} r={8} fill="#120a04" /><circle cx={-2} cy={-4} r={3.5} fill="#fff" />
              </>}
          </g>
        ))}
        {/* muzzle + nose + mouth */}
        <ellipse cx={-34} cy={58} rx={46} ry={36} fill={MUZ} />
        <ellipse cx={34} cy={58} rx={46} ry={36} fill={MUZ} />
        {!sil && [[-44, 52], [-30, 66], [-50, 70], [44, 52], [30, 66], [50, 70]].map(([dx, dy], i) => <circle key={i} cx={dx} cy={dy} r={3.2} fill="#8a5a30" />)}
        <path d="M-30,26 C-30,10 30,10 30,26 C30,40 10,48 0,52 C-10,48 -30,40 -30,26 Z" fill={sil || '#5a2a1a'} />
        {roar > 0.05 && !sil && <g>
          <path d={`M-52,84 C-40,${96 + roar * 70} 40,${96 + roar * 70} 52,84 C30,92 -30,92 -52,84 Z`} fill="#5a1414" />
          <path d={`M-36,88 l6,${18 * roar} l6,${-18 * roar} Z M24,88 l6,${18 * roar} l6,${-18 * roar} Z`} fill="#fffdf4" />
        </g>}
        {roar <= 0.05 && !sil && <path d="M0,52 L0,70 M0,70 C-14,84 -30,82 -40,74 M0,70 C14,84 30,82 40,74" stroke="#5a2a1a" strokeWidth={5} fill="none" strokeLinecap="round" />}
        <ellipse cx={0} cy={108} rx={44} ry={20} fill={MUZ} opacity={sil ? 1 : 0.9} />
        {/* whiskers */}
        {!sil && [-1, 1].map(sd => [0, 1, 2].map(k => (
          <path key={`${sd}${k}`} d={`M${sd * 70},${58 + k * 10} l${sd * (90 - k * 10)},${-12 + k * 14}`} stroke="#fffdf4" strokeWidth={3} opacity={0.8} />
        )))}
        {/* THE SCAR: pale, raised line from the forehead through the right brow down over the cheek (viewer's left) */}
        {scar > 0 && !sil && (() => {
          const d = 'M-30,-138 C-48,-104 -60,-80 -70,-52 C-80,-24 -88,4 -96,30';
          const len = 200;
          return <g>
            <path d={d} stroke="#7a3a2a" strokeWidth={20} fill="none" strokeLinecap="round" strokeDasharray={`${len * scar} ${len * 2}`} opacity={0.45} />
            <path d={d} stroke={SCAR} strokeWidth={12} fill="none" strokeLinecap="round" strokeDasharray={`${len * scar} ${len * 2}`} />
            {[[-40, -116], [-58, -84], [-74, -40], [-88, 0]].map(([sx, sy], i) => scar > (i + 1) / 5 && (
              <path key={i} d={`M${sx - 14},${sy - 6} l28,12`} stroke={SCAR} strokeWidth={5} strokeLinecap="round" />
            ))}
          </g>;
        })()}
        {/* sleepy old lion: soft smile line */}
        {sleep > 0.6 && !sil && <path d="M-60,-40 Q-62,-30 -64,-20" stroke="none" />}
      </g>
    </g>
  );
};

// gold pulse ring that points at the scar
const ScarRing: React.FC<{cx: number; cy: number; f: number; op?: number; r?: number}> = ({cx, cy, f, op = 1, r = 96}) => (
  <g opacity={op}>
    <circle cx={cx} cy={cy} r={interpolate(Math.sin(f * 0.22), [-1, 1], [r * 0.9, r * 1.06])} fill="none" stroke={GOLD} strokeWidth={8} />
    <circle cx={cx} cy={cy} r={r * 1.25 + ((f * 2) % 40)} fill="none" stroke={GOLD} strokeWidth={4} opacity={1 - ((f * 2) % 40) / 40} />
  </g>
);

// ---------------------------------------------------------------- 1. HOOK: a huge lion, deep scar over the right eye, gold ring on it
const SfHook: React.FC<V> = ({f}) => {
  const S = 1.75, X = 540, Y = 1860;
  // scar centre in screen space: head at (0, -470), scar mid ~(-66, -60) local to the head
  const cx = X + -66 * S, cy = Y + (-470 - 60) * S;
  return (
    <AbsoluteFill>
      <Savanna t={f + 20} ground={1250} sunX={820} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, rgba(255,214,120,0.35) 0%, rgba(0,0,0,0) 60%)', mixBlendMode: 'screen'}} />
      <Frame>
        <Lion x={X} y={Y} s={S} t={f} scar={1} />
        <ScarRing cx={cx} cy={cy} f={f} r={110} />
        <FrontGrass t={f} h={150} n={48} seed="hk" />
      </Frame>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2. a fight in the dust: rival silhouette, three claw streaks, the scar appears
const SfFight: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const lunge = interpolate(p, [0.05, 0.3], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const slash = interpolate(p, [0.3, 0.42], [0, 1], clamp);
  const scar = interpolate(p, [0.45, 0.75], [0, 1], clamp);
  const shake = p > 0.3 && p < 0.5 ? Math.sin(f * 2.1) * 10 : 0;
  return (
    <AbsoluteFill>
      <Savanna t={f + 300} ground={1250} sunX={300} />
      <AbsoluteFill style={{background: `rgba(120,70,20,${0.25 + 0.2 * slash * (1 - scar)})`}} />
      <Frame>
        {/* dust clouds */}
        {Array.from({length: 9}).map((_, i) => (
          <circle key={i} cx={200 + i * 90 + Math.sin(f * 0.1 + i) * 20} cy={1500 - (i % 3) * 60} r={110 + (i % 4) * 30 + lunge * 20} fill="#e8c890" opacity={0.35 * lunge} />
        ))}
        {/* rival, dark silhouette, lunging from the right */}
        <Lion x={930 - lunge * 120} y={1620} s={0.95} t={f} phase={4} roar={1} sil="#3a2414" />
        <g transform={`translate(${shake} 0)`}>
          <Lion x={400} y={1800} s={1.3} t={f} roar={interpolate(p, [0, 0.3, 0.5], [0.3, 1, 0.4], clamp)} scar={scar} />
        </g>
        {/* claw streaks (white light, no blood) */}
        {slash > 0 && slash < 1 && [0, 1, 2].map(i => (
          <path key={i} d={`M${330 + i * 40},${1000 - i * 10} l${-120 * slash},${220 * slash}`} stroke="#fffdf4" strokeWidth={14 - i * 2} strokeLinecap="round" opacity={1 - slash * 0.6} />
        ))}
        <Label x={540} y={760} text="Daayi Aankh" size={60} color={GOLD} op={interpolate(p, [0.55, 0.7], [0, 1], clamp)} />
      </Frame>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. RE-HOOK: the three brothers step in beside him, names pop
const BROS: {name: string; mane: string; ear?: boolean}[] = [
  {name: 'Sikio', mane: '#8a4a1a', ear: true}, {name: 'Scarface', mane: '#5a2a0c'}, {name: 'Hunter', mane: '#a0602a'}, {name: 'Morani', mane: '#6a3410'},
];
const SfBrothers: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const come = (i: number) => spring({frame: f - 3 - i * 5, fps, config: {damping: 12}});
  const pos = [[260, 1560, 0.62], [540, 1700, 0.86], [820, 1560, 0.62], [540, 1420, 0.5]];
  const order = [3, 0, 2, 1]; // draw the far one first, Scarface last (front)
  return (
    <AbsoluteFill>
      <Savanna t={f + 600} ground={1180} sunX={540} />
      <Frame>
        {order.map(i => {
          const b = BROS[i], k = i === 1 ? 1 : come(i);
          const [x, y, s] = pos[i];
          return <g key={b.name} opacity={k} transform={`translate(0 ${(1 - k) * 120})`}>
            <Lion x={x} y={y} s={s} t={f} phase={i * 2} mane={b.mane} ear={b.ear} scar={i === 1 ? 1 : 0} />
          </g>;
        })}
        <FrontGrass t={f} h={120} n={46} seed="br" />
        {[['Sikio', 260, 1050], ['Hunter', 820, 1050], ['Morani', 540, 960]].map(([n, x, y], i) => (
          <Label key={n as string} x={x as number} y={y as number} text={n as string} size={46} color={CREAM} op={come([0, 2, 3][i])} />
        ))}
        <Label x={540} y={1460} text="Scarface" size={56} color={GOLD} />
        <Label x={540} y={760} text="4 Bhai, Ek Toli" size={58} color={GOLD} op={interpolate(p, [0.45, 0.6], [0, 1], clamp)} />
      </Frame>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. ten years of rule: the four on a ridge at golden hour, counter 10
const SfRule: React.FC<V> = ({f, dur, fps, sc}) => (
  <AbsoluteFill>
    <Savanna t={f + 900} late={1} ground={1360} sunX={540} />
    <Frame>
      {/* ridge */}
      <path d="M-40,1560 C200,1470 420,1440 540,1440 C680,1440 880,1480 1120,1560 L1120,1920 L-40,1920 Z" fill="#5a3418" />
      {[[190, 1530, 0.4], [415, 1470, 0.42], [665, 1470, 0.42], [890, 1530, 0.4]].map(([x, y, s], i) => (
        <Lion key={i} x={x} y={y} s={s} t={f} phase={i * 3} sil="#2a160a" />
      ))}
      <FrontGrass t={f} h={110} n={40} seed="ru" late={1} />
    </Frame>
    <BigNumber f={f} dur={dur} fps={fps} to={sc.counter?.to ?? 10} label={sc.counter?.label ?? ''} top={640} plus={false} />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 5. the spear: a herder's spear falls short and breaks; the lion stands; then he rests at sunset, 14 years
const SfSpear: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const fly = interpolate(p, [0.02, 0.22], [0, 1], {...clamp, easing: Easing.out(Easing.quad)});
  const broke = p > 0.22;
  const toRest = interpolate(p, [0.5, 0.62], [0, 1], clamp);
  const sleep = interpolate(p, [0.62, 0.8], [0, 1], clamp);
  const badge = spring({frame: f - Math.round(dur * 0.66), fps, config: {damping: 10}});
  const sx = interpolate(fly, [0, 1], [1100, 700]), sy = interpolate(fly, [0, 1], [900, 1500]);
  return (
    <AbsoluteFill>
      <Savanna t={f + 1200} late={toRest} ground={1260} sunX={toRest > 0.5 ? 540 : 820} />
      <Frame>
        <Lion x={460} y={1840} s={1.25 - toRest * 0.05} t={f} scar={1} grey={toRest} sleep={sleep} />
        {toRest < 0.5 && <g opacity={1 - toRest * 2}>
          {!broke
            ? <g transform={`translate(${sx} ${sy}) rotate(-58)`}><rect x={-230} y={-6} width={430} height={12} rx={6} fill="#6a4a2a" /><path d="M200,-14 L250,0 L200,14 Z" fill="#c8ccd4" /></g>
            : <g>
              <g transform="translate(700 1560) rotate(-12)"><rect x={-180} y={-6} width={190} height={12} rx={6} fill="#6a4a2a" /></g>
              <g transform="translate(860 1590) rotate(20)"><rect x={-40} y={-6} width={150} height={12} rx={6} fill="#6a4a2a" /><path d="M110,-14 L160,0 L110,14 Z" fill="#c8ccd4" /></g>
              <Label x={720} y={1020} text="Bhaale Se Bhi Bacha" size={50} color={GOLD} op={interpolate(p, [0.24, 0.32], [0, 1], clamp)} />
            </g>}
        </g>}
        {/* stars come out as he rests */}
        {Array.from({length: 16}).map((_, i) => (
          <circle key={i} cx={120 + random(`st${i}`) * 840} cy={260 + random(`sy${i}`) * 420} r={3 + random(`sr${i}`) * 3} fill="#fff6d8" opacity={sleep * (0.5 + 0.5 * Math.sin(f * 0.2 + i))} />
        ))}
        <g transform={`translate(540 860) scale(${badge})`} opacity={badge}>
          <circle r={130} fill="rgba(20,10,4,0.6)" stroke={GOLD} strokeWidth={8} />
          <text y={30} fontSize={110} fontWeight={800} textAnchor="middle" fontFamily={FONT} fill={GOLD}>14</text>
        </g>
        <Label x={540} y={1060} text="Saal, Sukoon Se" size={50} color={CREAM} op={badge} />
        <FrontGrass t={f} h={130} n={46} seed="sp" late={toRest} />
      </Frame>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. END (loop): Scarface big again like the hook, three brothers faint behind him
const SfEnd: React.FC<V> = ({f, dur}) => {
  const z = interpolate(f, [0, dur], [1.6, 1.75], clamp);
  return (
    <AbsoluteFill>
      <Savanna t={f + 20} ground={1250} sunX={820} />
      <Frame>
        {[[230, 1330, 0.5, '#8a4a1a'], [850, 1330, 0.5, '#a0602a'], [540, 1250, 0.42, '#6a3410']].map(([x, y, s, m], i) => (
          <g key={i} opacity={0.75}><Lion x={x as number} y={y as number} s={s as number} t={f} phase={i * 2} mane={m as string} /></g>
        ))}
        <Lion x={540} y={1860} s={z} t={f} scar={1} />
        <FrontGrass t={f} h={150} n={48} seed="en" />
      </Frame>
    </AbsoluteFill>
  );
};

export const LION_VISUALS: Record<string, React.FC<V>> = {
  sf_hook: SfHook, sf_fight: SfFight, sf_brothers: SfBrothers, sf_rule: SfRule, sf_spear: SfSpear, sf_end: SfEnd,
};
