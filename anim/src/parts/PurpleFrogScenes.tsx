import React from 'react';
import {AbsoluteFill, interpolate, random, Easing} from 'remotion';
import {FONT, TITLE_FONT, CREAM, GOLD} from './Text';
import {Scene} from '../types';

// Purple frog (Nasikabatrachus sahyadrensis), Western Ghats: lives underground almost all year,
// digs with a hard pointed snout and eats termites, surfaces for about two weeks in the monsoon to
// breed in rain-fed water, and its closest living relatives (Sooglossidae) live only in the
// Seychelles: the lineages split when the land broke apart, tens of millions of years ago.
// Cross-section view (sky, forest, soil), original flat-vector art.
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080, H = 1920;

const SKY: Record<string, [string, string, string]> = {
  day:  ['#0c3a5e', '#2f8ab0', '#bfe8d8'],
  rain: ['#141c2a', '#3a4a5e', '#7a8a8e'],
  warm: ['#2a1640', '#9a4a5a', '#ffb070'],
};

// ---------------------------------------------------------------- backdrop: Western Ghats hills over a soil cross-section
const Ground: React.FC<{t: number; mood: string; surf?: number; sun?: [number, number] | null; rain?: number}> =
  ({t, mood, surf = 900, sun = [820, 520], rain = 0}) => {
  const c = SKY[mood] || SKY.day;
  const u = React.useId().replace(/:/g, '');
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <linearGradient id={`s${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset="0.6" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></linearGradient>
        <linearGradient id={`d${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9a5a30" /><stop offset="0.4" stopColor="#7a4424" /><stop offset="1" stopColor="#3e2214" /></linearGradient>
        <radialGradient id={`g${u}`}><stop offset="0" stopColor="#fff6d0" stopOpacity={0.8} /><stop offset="1" stopColor={c[2]} stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={surf} fill={`url(#s${u})`} />
      {sun && <><circle cx={sun[0]} cy={sun[1]} r={280} fill={`url(#g${u})`} /><circle cx={sun[0]} cy={sun[1]} r={66} fill="#fff3c8" /></>}
      {/* misty green hills of the Western Ghats */}
      <path d={`M0,${surf - 160} C150,${surf - 300} 300,${surf - 320} 420,${surf - 220} C540,${surf - 340} 700,${surf - 360} 820,${surf - 240} C920,${surf - 300} 1000,${surf - 280} 1080,${surf - 230} L1080,${surf} L0,${surf} Z`} fill={rain ? '#2e4a3a' : '#3f8a52'} />
      <path d={`M0,${surf - 80} C200,${surf - 150} 400,${surf - 120} 560,${surf - 90} C760,${surf - 160} 900,${surf - 120} 1080,${surf - 100} L1080,${surf} L0,${surf} Z`} fill={rain ? '#25402e' : '#2f7040'} />
      {Array.from({length: 14}).map((_, i) => {
        const x = 30 + i * 78, h = 60 + random(`tr${i}`) * 60;
        return <g key={i}><rect x={x - 5} y={surf - h} width={10} height={h} fill="#3a2a1a" /><circle cx={x} cy={surf - h} r={30 + random(`tc${i}`) * 14} fill={rain ? '#1e3a28' : '#2a6a34'} /></g>;
      })}
      <rect y={surf} width={W} height={H - surf} fill={`url(#d${u})`} />
      <rect y={surf - 6} width={W} height={18} fill={rain ? '#3a5a2a' : '#5aa03a'} />
      {Array.from({length: 40}).map((_, i) => (
        <ellipse key={i} cx={random(`px${i}`) * W} cy={surf + 40 + random(`py${i}`) * (H - surf - 40)} rx={6 + random(`pr${i}`) * 14} ry={4 + random(`pr${i}`) * 8} fill="#5a3218" opacity={0.6} />
      ))}
      {[0, 1, 2].map(i => (
        <path key={i} d={`M${150 + i * 360},${surf + 10} C${130 + i * 360},${surf + 120} ${190 + i * 360},${surf + 200} ${160 + i * 360},${surf + 320}`} stroke="#c89a6a" strokeWidth={6} fill="none" opacity={0.5} />
      ))}
      {rain > 0 && Array.from({length: 70}).map((_, i) => {
        const x = random(`rx${i}`) * 1200, y = ((t * 38 + random(`ry${i}`) * H) % (surf + 40));
        return <line key={i} x1={x} y1={y} x2={x - 14} y2={y + 46} stroke="#cfe6ff" strokeWidth={3} opacity={0.5 * rain} />;
      })}
    </svg>
  );
};

// ---------------------------------------------------------------- the frog, side view facing right
export const PurpleFrog: React.FC<{x: number; y: number; s?: number; t: number; rot?: number; flip?: boolean; tongue?: number; dig?: number}> =
  ({x, y, s = 1, t, rot = 0, flip, tongue = 0, dig = 0}) => {
  const breathe = 1 + Math.sin(t * 0.1) * 0.025;
  const kick = Math.sin(t * 0.5) * 18 * dig;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
      <g transform={`rotate(${kick} -110 60)`}>
        <path d="M-90,40 C-160,40 -190,80 -170,110 C-140,120 -90,110 -60,90 Z" fill="#4e3468" />
        <path d="M-170,110 L-205,128 L-150,126 Z" fill="#c8b0d8" />
      </g>
      <g transform={`scale(${breathe})`}>
        <ellipse cx={0} cy={0} rx={160} ry={112} fill="#6a4a8c" />
        <path d="M-150,30 C-100,100 60,118 140,50 C120,96 60,116 0,116 C-80,116 -130,80 -150,30 Z" fill="#a08cb8" />
        <ellipse cx={-30} cy={-60} rx={90} ry={28} fill="#ffffff" opacity={0.1} />
        {Array.from({length: 7}).map((_, i) => <circle key={i} cx={-100 + i * 32} cy={-40 + (i % 2) * 30} r={5} fill="#4e3468" opacity={0.6} />)}
      </g>
      <path d="M120,-50 C170,-40 210,-10 236,24 C220,36 190,40 150,40 C140,10 130,-20 120,-50 Z" fill="#7a5a9c" />
      <ellipse cx={238} cy={26} rx={13} ry={11} fill="#e8dcf0" />
      <circle cx={150} cy={-28} r={7} fill="#1a1020" /><circle cx={152} cy={-30} r={2} fill="#fff" />
      <path d="M100,70 C110,100 130,110 150,112 L120,118 C100,110 90,96 86,76 Z" fill="#4e3468" />
      {tongue > 0 && <path d={`M224,34 L${224 + tongue * 200},${34 + tongue * 40}`} stroke="#f08aa8" strokeWidth={9} strokeLinecap="round" />}
      {tongue > 0 && <circle cx={224 + tongue * 200} cy={34 + tongue * 40} r={10} fill="#f08aa8" />}
    </g>
  );
};

const Termite: React.FC<{x: number; y: number; s?: number; t: number; flip?: boolean}> = ({x, y, s = 1, t, flip}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <ellipse cx={-22} cy={0} rx={18} ry={10} fill="#f0e0c0" />
    <ellipse cx={0} cy={0} rx={10} ry={8} fill="#f4e6c8" />
    <circle cx={16} cy={-1} r={9} fill="#c87a3a" />
    {[-1, 1].map(sd => [0, 1, 2].map(i => <line key={`${sd}${i}`} x1={-6 + i * 8} y1={0} x2={-10 + i * 8 + Math.sin(t * 0.6 + i) * 3} y2={sd * 14} stroke="#a0805a" strokeWidth={2} />))}
  </g>
);

const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; op?: number; font?: string}> = ({x, y, text, size = 44, color = CREAM, op = 1, font = FONT}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} textAnchor="middle" fontFamily={font} opacity={op}
    style={{paintOrder: 'stroke', stroke: 'rgba(20,10,20,0.85)', strokeWidth: 9}}>{text}</text>
);

const Burrow: React.FC<{x: number; y: number; rx: number; ry: number}> = ({x, y, rx, ry}) => (
  <g><ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#2a160c" /><ellipse cx={x} cy={y - ry * 0.2} rx={rx * 0.9} ry={ry * 0.7} fill="#3a2010" /></g>
);

const Dirt: React.FC<{x: number; y: number; t: number; n?: number}> = ({x, y, t, n = 14}) => (
  <g>{Array.from({length: n}).map((_, i) => {
    const d = (t * 2 + i * 9) % 40;
    const a = -Math.PI * (0.2 + 0.6 * random(`da${i}`));
    return <circle key={i} cx={x + Math.cos(a) * d * 5} cy={y + Math.sin(a) * d * 4 + d * d * 0.12} r={6 + random(`dr${i}`) * 7} fill="#a8683a" opacity={1 - d / 40} />;
  })}</g>
);

// India's outline (simplified) and the land-mass shapes for the map scenes.
const INDIA = 'M120,0 L260,10 L330,60 L400,80 L380,140 L300,170 L290,230 L250,300 L220,380 L190,460 L170,520 L140,450 L110,360 L80,280 L40,230 L0,200 L30,160 L70,120 L90,60 Z';

// ---------------------------------------------------------------- scenes
// 1. Hook: soil cross-section, a big purple frog digging in its burrow under the bright forest.
export const PfHook: React.FC<V> = ({f, sc}) => (
  <AbsoluteFill>
    <Ground t={f} mood={sc.mood} surf={820} sun={null} />
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <Burrow x={540} y={1230} rx={430} ry={250} />
      <PurpleFrog x={500} y={1230 + Math.sin(f * 0.3) * 6} s={1.85} t={f} dig={1} rot={8} />
      <Dirt x={930} y={1300} t={f} />
      <path d="M540,820 L540,960" stroke="#2a160c" strokeWidth={30} strokeDasharray="20 22" opacity={0.5} />
    </svg>
  </AbsoluteFill>
);

// 2. The look: sitting on the forest floor, labels point at the bloated body and the pig-like snout.
export const PfBody: React.FC<V> = ({f, dur, sc}) => {
  const a = interpolate(f, [8, 18], [0, 1], clamp);
  const b = interpolate(f, [dur * 0.45, dur * 0.45 + 10], [0, 1], clamp);
  const zoom = interpolate(f, [0, dur], [1.5, 1.75], clamp);
  return (
    <AbsoluteFill>
      <Ground t={f} mood={sc.mood} surf={1330} sun={[820, 700]} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {Array.from({length: 18}).map((_, i) => <ellipse key={i} cx={random(`lf${i}`) * W} cy={1320 + random(`lg${i}`) * 30} rx={34} ry={12} fill={i % 2 ? '#8a5a2a' : '#6a8a2a'} transform={`rotate(${random(`lr${i}`) * 60 - 30} ${random(`lf${i}`) * W} 1330)`} />)}
        <PurpleFrog x={470} y={1200} s={zoom} t={f} />
        <g opacity={a}>
          <path d="M330,900 L400,1060" stroke={CREAM} strokeWidth={6} />
          <Label x={330} y={880} text="फूला शरीर" size={52} color={CREAM} />
        </g>
        <g opacity={b}>
          <path d={`M760,920 L${470 + 238 * zoom - 10},${1200 + 20 * zoom}`} stroke={GOLD} strokeWidth={6} />
          <Label x={730} y={900} text="नुकीली नाक" size={52} color={GOLD} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// 3. Digging and eating: snout-first through the soil, then the tongue flicks into a termite tunnel.
export const PfDig: React.FC<V> = ({f, dur, sc}) => {
  const p = interpolate(f, [0, dur * 0.5], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const at = dur * 0.6;
  const tongue = interpolate(f, [at, at + 5, at + 12], [0, 1, 0], clamp);
  const eaten = f > at + 5;
  return (
    <AbsoluteFill>
      <Ground t={f} mood={sc.mood} surf={700} sun={null} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <path d="M600,1180 C700,1150 820,1200 1100,1170" stroke="#2a160c" strokeWidth={70} fill="none" strokeLinecap="round" />
        {[0, 1, 2, 3].map(i => (eaten && i === 0) ? null : (
          <Termite key={i} x={760 + i * 90 + Math.sin(f * 0.1 + i) * 10} y={1175 + (i % 2) * 8} s={1.3} t={f + i * 5} />
        ))}
        <Burrow x={250 + p * 120} y={1180} rx={260} ry={150} />
        <PurpleFrog x={230 + p * 120} y={1180} s={1.1} t={f} dig={1 - p * 0.5} rot={10 - p * 10} tongue={tongue * 1.25} />
        <Dirt x={500 + p * 120} y={1150} t={f} n={10} />
        <Label x={820} y={1080} text="दीमक" size={56} color={GOLD} op={interpolate(f, [dur * 0.3, dur * 0.4], [0, 1], clamp)} />
        <Label x={500} y={1420} text="गप!" size={70} color="#ffb0c8" font={TITLE_FONT} op={interpolate(f, [at + 4, at + 8, at + 30], [0, 1, 0], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

// 4. Monsoon: rain pours, the frog pushes up out of the ground; a 12-month strip with a tiny gold slice.
export const PfRain: React.FC<V> = ({f, dur, sc}) => {
  const up = interpolate(f, [dur * 0.15, dur * 0.45], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.3))});
  const bar = interpolate(f, [dur * 0.5, dur * 0.6], [0, 1], clamp);
  const surf = 1150;
  return (
    <AbsoluteFill>
      <Ground t={f} mood={sc.mood} surf={surf} sun={null} rain={1} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {[[300, 1160], [760, 1170]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={150} ry={22} fill="#7a9aaa" opacity={0.6} />)}
        <PurpleFrog x={560} y={surf + 140 - up * 210} s={1.2} t={f} rot={-18 + up * 14} />
        
        <g opacity={bar} transform="translate(190 1330)">
          {Array.from({length: 12}).map((_, i) => (
            <rect key={i} x={i * 58} y={0} width={52} height={60} rx={8} fill={i === 5 ? '#3a2a40' : '#3a2a40'} stroke="#ffffff33" strokeWidth={3} />
          ))}
          <rect x={5 * 58} y={0} width={26} height={60} rx={6} fill={GOLD} />
          <text x={5 * 58 + 13} y={-18} fontSize={48} fontWeight={800} textAnchor="middle" fontFamily={FONT} fill={GOLD}
            style={{paintOrder: 'stroke', stroke: 'rgba(20,10,20,0.85)', strokeWidth: 9}}>2 हफ्ते</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// 5. Eggs: beside a rain-fed stream the eggs appear in the water, then the frog sinks back underground.
export const PfEggs: React.FC<V> = ({f, dur, sc}) => {
  const eggs = interpolate(f, [dur * 0.1, dur * 0.45], [0, 1], clamp);
  const down = interpolate(f, [dur * 0.55, dur * 0.9], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const surf = 1100;
  return (
    <AbsoluteFill>
      <Ground t={f} mood={sc.mood} surf={surf} sun={[820, 700]} rain={0.4} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <path d={`M560,${surf - 4} C700,${surf - 20} 900,${surf - 10} 1100,${surf - 16} L1100,${surf + 90} C900,${surf + 110} 700,${surf + 100} 560,${surf + 60} Z`} fill="#4a8ab0" />
        {Array.from({length: 30}).map((_, i) => {
          const k = interpolate(eggs, [i / 30, Math.min(1, i / 30 + 0.1)], [0, 1], clamp);
          return k > 0 ? <g key={i}><circle cx={700 + (i % 10) * 30} cy={surf + 30 + Math.floor(i / 10) * 22} r={11 * k} fill="#f4f0e0" /><circle cx={700 + (i % 10) * 30} cy={surf + 30 + Math.floor(i / 10) * 22} r={4 * k} fill="#2a2a2a" /></g> : null;
        })}
        <PurpleFrog x={400} y={surf - 70 + down * 330} s={1.0} t={f} rot={down * 25} dig={down} />
        
        <Label x={820} y={980} text="अंडे" size={56} color={CREAM} op={interpolate(eggs, [0.2, 0.4], [0, 1], clamp) * (1 - down)} />
        <g opacity={down}>
          <path d="M240,1260 L240,1420 M200,1380 L240,1420 L280,1380" stroke={GOLD} strokeWidth={10} fill="none" strokeLinecap="round" />
          <Label x={420} y={1440} text="वापस नीचे" size={52} color={GOLD} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// 6. Map: India's Western Ghats and the Seychelles across the ocean, a dashed line joins two frogs.
export const PfMap: React.FC<V> = ({f, dur}) => {
  const line = interpolate(f, [dur * 0.2, dur * 0.6], [0, 1], clamp);
  const sey = interpolate(f, [dur * 0.55, dur * 0.65], [0, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><linearGradient id="pfo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#081e3a" /><stop offset="0.4" stopColor="#0e4a7a" /><stop offset="1" stopColor="#1a6a9a" /></linearGradient></defs>
        <rect width={W} height={H} fill="url(#pfo)" />
        {Array.from({length: 14}).map((_, i) => <path key={i} d={`M${(random(`wx${i}`) * W + f) % W},${700 + random(`wy${i}`) * 1000} q20,-10 40,0 t40,0`} stroke="#9ad0f0" strokeWidth={3} fill="none" opacity={0.3} />)}
        <g transform="translate(540 770)">
          <path d={INDIA} fill="#5a9a4a" stroke="#d8f0c0" strokeWidth={5} />
          <path d="M90,290 L120,380 L160,470" stroke="#2f6a2a" strokeWidth={18} strokeLinecap="round" />
        </g>
        <PurpleFrog x={660} y={1150} s={0.3} t={f} />
        <Label x={790} y={920} text="भारत" size={52} />
        <path d={`M610,1180 Q440,1220 ${610 - 330 * line},${1180 + 220 * line}`} stroke={GOLD} strokeWidth={7} fill="none" strokeDasharray="18 14" />
        <g opacity={sey} transform={`translate(260 1430) scale(${sey})`}>
          {[[-40, 0], [0, -20], [30, 10], [60, -6]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={14 + (i % 2) * 6} fill="#e8d8a0" stroke="#5a9a4a" strokeWidth={5} />)}
          <g transform="translate(10 -90) scale(0.22)"><PurpleFrog x={0} y={0} s={1} t={f} /></g>
        </g>
        <Label x={440} y={1470} text="सेशेल्स" size={52} color={GOLD} op={sey} />
        <Label x={370} y={1150} text="हज़ारों किमी दूर" size={44} op={sey} />
      </svg>
    </AbsoluteFill>
  );
};

// 7. Deep time: two land pieces joined, then they drift apart, one frog family on each.
export const PfDrift: React.FC<V> = ({f, dur}) => {
  const p = interpolate(f, [dur * 0.2, dur * 0.85], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <rect width={W} height={H} fill="#0c3a64" />
        <rect width={W} height={560} fill="#06142a" opacity={0.6} />
        <g transform={`translate(${470 + p * 230} ${980 - p * 120}) rotate(${p * 12})`}>
          <path d="M-150,-160 L120,-190 L170,-40 L120,140 L-60,190 L-170,40 Z" fill="#5a9a4a" stroke="#d8f0c0" strokeWidth={5} />
          <g transform="scale(0.4)"><PurpleFrog x={0} y={0} s={1} t={f} /></g>
        </g>
        <g transform={`translate(${330 - p * 90} ${1180 + p * 160})`}>
          <path d="M-60,-80 L80,-60 L90,40 L10,90 L-80,40 Z" fill="#c8b070" stroke="#f0e0b0" strokeWidth={5} />
          <g transform="scale(0.26)"><PurpleFrog x={0} y={0} s={1} t={f} flip /></g>
        </g>
        <Label x={620} y={1460} text="करोड़ों साल पहले" size={50} color={GOLD} op={interpolate(f, [4, 14], [0, 1], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

// 8. Outro: the frog peeks out of the ground; two answer buttons.
export const PfOutro: React.FC<V> = ({f, sc}) => {
  const bob = Math.sin(f * 0.12) * 10;
  return (
    <AbsoluteFill>
      <Ground t={f} mood={sc.mood} surf={1100} sun={[800, 760]} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <PurpleFrog x={540} y={1150 + bob} s={1.3} t={f} rot={-12} />
        <rect y={1180} width={W} height={H - 1180} fill="#7a4424" />
        <rect y={1170} width={W} height={18} fill="#5aa03a" />
        {[['हाँ', '#2fbf6a', 360], ['ना', '#e8402e', 720]].map(([t, c, x], i) => (
          <g key={i} transform={`translate(${x} 1340) scale(${1 + Math.sin(f * 0.15 + i * 3) * 0.05})`}>
            <rect x={-130} y={-60} width={260} height={110} rx={55} fill={c as string} stroke="#fff" strokeWidth={6} />
            <text x={0} y={18} fontSize={60} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill="#fff">{t}</text>
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

export const PURPLE_FROG_VISUALS: Record<string, React.FC<V>> = {
  pf_hook: PfHook, pf_body: PfBody, pf_dig: PfDig, pf_rain: PfRain, pf_eggs: PfEggs,
  pf_map: PfMap, pf_drift: PfDrift, pf_outro: PfOutro,
};
