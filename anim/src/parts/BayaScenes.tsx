import React from 'react';
import {AbsoluteFill, interpolate, random, Easing} from 'remotion';
import {FONT, TITLE_FONT, CREAM, GOLD} from './Text';
import {Scene} from '../types';

// Baya weaver (Ploceus philippinus): the male tears grass strips and weaves a hanging nest with his
// beak, displays from the half-built "helmet" nest, the female goes inside to inspect it and may
// reject it (he then builds another). Mud blobs inside the nest: folk belief says he sticks fireflies
// in them for light; a suggested real reason is stability in strong wind. Original flat-vector art.
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080, H = 1920, BR = 790;

const SKY: Record<string, [string, string, string]> = {
  day:    ['#0c3266', '#2e86c8', '#bfe8f2'],
  warm:   ['#2a1a4a', '#b8584a', '#ffc070'],
  dusk:   ['#0a0f2e', '#263a6a', '#5a5a8a'],
};

// ---------------------------------------------------------------- backdrop: sky, fields, a pond, the branch
const Backdrop: React.FC<{t: number; mood: string; sun?: [number, number] | null; branch?: boolean; wind?: number}> =
  ({t, mood, sun = [840, 860], branch = true, wind = 0}) => {
  const c = SKY[mood] || SKY.day;
  const u = React.useId().replace(/:/g, '');
  const night = mood === 'dusk';
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <linearGradient id={`s${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset="0.55" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></linearGradient>
        <radialGradient id={`g${u}`}><stop offset="0" stopColor="#fff6d0" stopOpacity={0.8} /><stop offset="1" stopColor={c[2]} stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#s${u})`} />
      {night && Array.from({length: 40}).map((_, i) => <circle key={i} cx={random(`st${i}`) * W} cy={random(`sy${i}`) * 900} r={1.5 + random(`sr${i}`) * 2} fill="#fff" opacity={0.4 + 0.4 * Math.sin(t * 0.1 + i)} />)}
      {sun && <><circle cx={sun[0]} cy={sun[1]} r={300} fill={`url(#g${u})`} /><circle cx={sun[0]} cy={sun[1]} r={70} fill={night ? '#f4f0d8' : '#fff3c8'} /></>}
      {/* rice fields and a pond */}
      <path d="M0,1420 C200,1390 400,1410 600,1395 C800,1380 950,1400 1080,1390 L1080,1920 L0,1920 Z" fill={night ? '#1a2a1a' : '#5a9a3a'} />
      {Array.from({length: 7}).map((_, i) => <path key={i} d={`M0,${1470 + i * 60} L1080,${1450 + i * 64}`} stroke={night ? '#24361f' : '#7ab84a'} strokeWidth={10} opacity={0.6} />)}
      <ellipse cx={540} cy={1640} rx={420} ry={110} fill={night ? '#1a2a44' : '#4aa0c0'} />
      <ellipse cx={540} cy={1630} rx={300} ry={60} fill="#ffffff" opacity={night ? 0.05 : 0.15} />
      {branch && (
        <g transform={`rotate(${Math.sin(t * 0.06) * wind} 1080 ${BR})`}>
          <path d={`M1100,${BR - 40} C900,${BR - 20} 600,${BR + 10} 300,${BR - 10} C200,${BR - 16} 100,${BR - 40} -20,${BR - 70}`} stroke={night ? '#2a1a10' : '#5a3a1e'} strokeWidth={34} fill="none" strokeLinecap="round" />
          <path d={`M700,${BR} C740,${BR - 60} 800,${BR - 90} 860,${BR - 100}`} stroke={night ? '#2a1a10' : '#5a3a1e'} strokeWidth={16} fill="none" />
          {Array.from({length: 22}).map((_, i) => {
            const x = 40 + i * 48, y = BR - 30 - Math.sin(i) * 14;
            return <ellipse key={i} cx={x} cy={y - 20} rx={26} ry={9} transform={`rotate(${-30 + (i % 3) * 30} ${x} ${y - 20})`} fill={night ? '#1e3020' : (i % 2 ? '#4f8a34' : '#3d7428')} />;
          })}
        </g>
      )}
    </svg>
  );
};

// ---------------------------------------------------------------- the bird, side view facing right
export const Baya: React.FC<{x: number; y: number; s?: number; t: number; male?: boolean; flap?: number; rot?: number; flip?: boolean; strip?: boolean; sad?: number}> =
  ({x, y, s = 1, t, male = true, flap = 0, rot = 0, flip, strip, sad = 0}) => {
  const wing = flap ? Math.sin(t * flap) * 50 : 0;
  const body = male ? '#8a6436' : '#a07c4c';
  const breast = male ? '#f2c41a' : '#e2c890';
  const crown = male ? '#ffd21e' : '#9a7444';
  const beak = male ? '#2a2420' : '#c8a060';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
      <path d="M-56,0 L-120,-14 L-124,22 L-56,18 Z" fill="#5a3e20" />
      <ellipse cx={0} cy={0} rx={64} ry={46} fill={body} />
      <path d="M10,-30 C50,-30 62,0 50,30 C30,46 0,46 -10,40 C10,20 10,-10 10,-30 Z" fill={breast} />
      {[0, 1, 2, 3].map(i => <path key={i} d={`M${-40 + i * 16},-30 l-10,40`} stroke="#4a321a" strokeWidth={6} opacity={0.5} />)}
      <g transform={`rotate(${-wing} -10 -16)`}>
        <path d="M-10,-16 C-50,-40 -100,-30 -110,0 C-80,10 -40,6 -10,6 Z" fill="#6a4a26" />
        {[0, 1, 2].map(i => <path key={i} d={`M${-30 - i * 22},-20 l-6,26`} stroke="#f0d8a0" strokeWidth={4} opacity={0.6} />)}
      </g>
      <g transform={`rotate(${sad * 24} 40 -30)`}>
        <circle cx={52} cy={-40} r={34} fill={breast} />
        <path d="M30,-70 C50,-82 76,-76 84,-56 C70,-60 46,-62 30,-56 Z" fill={crown} />
        {male && <path d="M58,-44 C70,-50 84,-46 88,-34 C80,-22 64,-22 58,-30 Z" fill="#3a2a1a" />}
        <circle cx={66} cy={-44} r={6} fill="#111" /><circle cx={68} cy={-46} r={2} fill="#fff" />
        <path d="M82,-48 L124,-36 L82,-22 Z" fill={beak} />
        {strip && <path d={`M118,-36 C150,-20 170,10 ${190 + Math.sin(t * 0.3) * 10},40`} stroke="#b8c460" strokeWidth={7} fill="none" strokeLinecap="round" />}
      </g>
      <path d="M-6,42 L-12,66 M12,42 L16,66" stroke="#c89060" strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};

// ---------------------------------------------------------------- the nest: hangs from (x, y); build 0..1, tube 0..1
const Nest: React.FC<{x: number; y: number; s?: number; build?: number; tube?: number; cut?: boolean; mud?: number; glow?: number; t?: number; swing?: number}> =
  ({x, y, s = 1, build = 1, tube = 1, cut, mud = 0, glow = 0, t = 0, swing = 0}) => {
  const strands = 46;
  const shown = Math.round(strands * build);
  const outline = 'M-14,0 C-30,60 -60,120 -96,190 C-130,260 -110,330 -50,350 C0,362 60,356 96,320 C130,280 120,220 80,160 C50,110 24,60 14,0 Z';
  return (
    <g transform={`translate(${x} ${y}) rotate(${swing}) scale(${s})`}>
      <line x1={0} y1={-60} x2={0} y2={6} stroke="#b8a050" strokeWidth={10} />
      {build > 0.2 && <path d={outline} fill={cut ? '#5a4420' : '#c8b060'} opacity={Math.min(1, (build - 0.2) * 2)} />}
      {Array.from({length: shown}).map((_, i) => {
        const a = random(`na${i}`) * 2 - 1;
        const y0 = random(`ny${i}`) * 330;
        const wd = y0 < 60 ? 16 : y0 < 180 ? 16 + (y0 - 60) * 0.7 : 100;
        return <path key={i} d={`M${a * wd},${y0} q${-a * 50},${30} ${-a * wd * 1.4},${40 + random(`nl${i}`) * 30}`} stroke={i % 3 ? '#a89040' : '#dcc878'} strokeWidth={4} fill="none" />;
      })}
      {cut && <ellipse cx={0} cy={250} rx={70} ry={66} fill="#2a1c0c" />}
      {cut && mud > 0 && [[-40, 230], [36, 220], [-10, 290], [44, 280]].map(([mx, my], i) => (
        <g key={i} opacity={mud}>
          <ellipse cx={mx} cy={my} rx={16} ry={12} fill="#6a4a2a" />
          {glow > 0 && <>
            <circle cx={mx} cy={my - 6} r={24} fill="#d8ff6a" opacity={glow * (0.35 + 0.25 * Math.sin(t * 0.3 + i))} style={{filter: 'blur(6px)'}} />
            <circle cx={mx} cy={my - 6} r={6} fill="#f4ffb0" opacity={glow} />
          </>}
        </g>
      ))}
      {tube > 0 && (
        <path d={`M40,330 C50,${330 + 120 * tube} 46,${330 + 220 * tube} 40,${330 + 290 * tube} L-6,${330 + 290 * tube} C-4,${330 + 220 * tube} 0,${330 + 120 * tube} -10,340 Z`} fill="#b8a050" />
      )}
      <path d="M-40,250 a40,30 0 0 0 80,0" fill="none" stroke="#6a5420" strokeWidth={4} opacity={0.5} />
    </g>
  );
};

const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; op?: number; font?: string}> = ({x, y, text, size = 44, color = CREAM, op = 1, font = FONT}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} textAnchor="middle" fontFamily={font} opacity={op}
    style={{paintOrder: 'stroke', stroke: 'rgba(20,14,6,0.8)', strokeWidth: 9}}>{text}</text>
);

const Stamp: React.FC<{x: number; y: number; k: number; ok?: boolean}> = ({x, y, k, ok}) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <circle r={78} fill={ok ? '#2fbf6a' : '#e8402e'} stroke="#ffffff" strokeWidth={8} />
    {ok ? <path d="M-36,2 L-10,30 L38,-28" stroke="#fff" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        : <path d="M-30,-30 L30,30 M30,-30 L-30,30" stroke="#fff" strokeWidth={16} strokeLinecap="round" />}
  </g>
);

const Notes: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <g>{[0, 1, 2].map(i => {
    const d = (t * 1.5 + i * 30) % 90;
    return <text key={i} x={x + i * 40 + Math.sin(d * 0.1) * 16} y={y - d * 2} fontSize={56} fill={GOLD} opacity={1 - d / 90} fontFamily={FONT}>♪</text>;
  })}</g>
);

// ---------------------------------------------------------------- scenes
// 1. Hook: a big male hangs on his half-built nest, the female peeks in and says no: red X.
export const ByHook: React.FC<V> = ({f, dur, sc}) => {
  const fx = interpolate(f, [0, dur * 0.25], [1250, 720], {...clamp, easing: Easing.out(Easing.cubic)});
  const peek = interpolate(f, [dur * 0.25, dur * 0.4, dur * 0.5], [0, 1, 0], clamp);
  const no = interpolate(f, [dur * 0.5, dur * 0.5 + 8], [0, 1], {...clamp, easing: Easing.out(Easing.back(2.2))});
  const nest = {x: 560, y: BR + 10, s: 1.75};
  return (
    <AbsoluteFill>
      <Backdrop t={f} mood={sc.mood} sun={[860, 900]} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Nest x={nest.x} y={nest.y} s={nest.s} build={0.75} tube={0} />
        <Baya x={300} y={1260 + Math.sin(f * 0.4) * 6} s={1.9} t={f} flap={no > 0.5 ? 0 : 0.9} rot={-18} sad={no} />
        <Baya x={fx - peek * 80} y={1130 + peek * 40} s={1.5} t={f} male={false} flip rot={peek * -20} flap={fx > 760 ? 0.8 : 0} />
        <Stamp x={790} y={980} k={no} />
        <Label x={790} y={1120} text="ना!" size={74} color="#ffd6cc" font={TITLE_FONT} op={no} />
      </svg>
    </AbsoluteFill>
  );
};

// 2. Weaving: beat 1 the male tears a strip from a grass blade; beat 2 the nest grows strand by strand.
export const ByWeave: React.FC<V> = ({f, dur, sc}) => {
  const b1 = f < dur * 0.4;
  const tear = interpolate(f, [6, dur * 0.35], [0, 1], clamp);
  const build = interpolate(f, [dur * 0.4, dur], [0.1, 0.7], clamp);
  return (
    <AbsoluteFill>
      <Backdrop t={f} mood={sc.mood} branch={!b1} sun={[860, 900]} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {b1 ? (
          <g>
            {Array.from({length: 9}).map((_, i) => (
              <path key={i} d={`M${200 + i * 80},1500 C${210 + i * 80},1200 ${180 + i * 80 + (i % 2) * 40},1000 ${230 + i * 80},${760 + (i % 3) * 40}`} stroke={i % 2 ? '#6ab03a' : '#4e9a2c'} strokeWidth={22} fill="none" strokeLinecap="round" />
            ))}
            <path d={`M600,${1000 - tear * 60} C640,${1060 - tear * 40} 660,${1160} ${640 + tear * 30},${1260}`} stroke="#c8d46a" strokeWidth={9} fill="none" />
            <Baya x={520 - tear * 30} y={980 - tear * 40} s={1.6} t={f} rot={20 - tear * 25} strip={tear > 0.4} />
            <Label x={540} y={1440} text="घास की पट्टी" size={50} color={GOLD} op={interpolate(f, [10, 18], [0, 1], clamp)} />
          </g>
        ) : (
          <g>
            <Nest x={560} y={BR + 10} s={1.6} build={build} tube={0} />
            <Baya x={560 + Math.sin(f * 0.15) * 170} y={1130 + Math.cos(f * 0.15) * 60} s={1.2} t={f} rot={Math.sin(f * 0.15) * 30} flip={Math.cos(f * 0.15) < 0} strip flap={0.6} />
            <Label x={330} y={1440} text="सिर्फ़ चोंच से" size={50} color={GOLD} />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

// 3. The show: hanging under his helmet nest, the male flaps and sings; females land to watch.
export const ByShow: React.FC<V> = ({f, dur, sc}) => {
  const come = interpolate(f, [dur * 0.3, dur * 0.6], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill>
      <Backdrop t={f} mood={sc.mood} sun={[220, 900]} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Nest x={420} y={BR + 10} s={1.6} build={0.75} tube={0} />
        
        <Baya x={430} y={1380} s={1.4} t={f} flap={1.6} rot={-150} flip />
        <Notes x={560} y={1280} t={f} />
        {[0, 1].map(i => (
          <Baya key={i} x={1200 - come * (420 - i * 150)} y={1080 + i * 150 + Math.sin(f * 0.2 + i) * 12} s={0.9} t={f + i * 6} male={false} flip flap={1} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// 4. Inspection: cut-away nest, the female inside checks every corner (tick, tick, X); he starts a new nest.
export const ByInspect: React.FC<V> = ({f, dur, sc}) => {
  const marks = [dur * 0.15, dur * 0.3, dur * 0.45];
  const k = (at: number) => interpolate(f, [at, at + 8], [0, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  const newN = interpolate(f, [dur * 0.6, dur], [0.05, 0.55], clamp);
  return (
    <AbsoluteFill>
      <Backdrop t={f} mood={sc.mood} sun={null} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Nest x={380} y={BR + 10} s={1.55} build={0.85} tube={0} cut />
        <Baya x={380 + Math.sin(f * 0.12) * 40} y={BR + 10 + 250 * 1.55 + Math.cos(f * 0.1) * 14} s={0.8} t={f} male={false} rot={Math.sin(f * 0.12) * 20} />
        <Stamp x={720} y={1000} k={k(marks[0]) * 0.6} ok />
        <Stamp x={720} y={1120} k={k(marks[1]) * 0.6} ok />
        <Stamp x={720} y={1240} k={k(marks[2]) * 0.6} />
        {f > dur * 0.6 && (
          <g>
            <Nest x={790} y={BR + 10} s={0.9} build={newN} tube={0} />
            <Label x={760} y={1400} text="नया घर!" size={54} color={GOLD} font={TITLE_FONT} />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

// 5. The myth: at dusk, a cut-away nest with mud blobs, fireflies stuck in them glowing, a big "?".
export const ByMyth: React.FC<V> = ({f, dur, sc}) => {
  const glow = interpolate(f, [dur * 0.2, dur * 0.4], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Backdrop t={f} mood={sc.mood} sun={[860, 860]} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {Array.from({length: 12}).map((_, i) => (
          <circle key={i} cx={(random(`fx${i}`) * W + Math.sin(f * 0.05 + i) * 40)} cy={800 + random(`fy${i}`) * 600 + Math.cos(f * 0.07 + i) * 30} r={6} fill="#e8ff8a" opacity={0.5 + 0.5 * Math.sin(f * 0.25 + i * 2)} style={{filter: 'drop-shadow(0 0 10px #d8ff6a)'}} />
        ))}
        <Nest x={540} y={BR + 10} s={1.6} build={1} tube={0.25} cut mud={1} glow={glow} t={f} />
        <Label x={540} y={1470} text="जुगनू की लाइट?" size={56} color="#e8ff9a" op={glow} />
        <Label x={830} y={1060} text="?" size={140} color={GOLD} font={TITLE_FONT} op={interpolate(f, [dur * 0.5, dur * 0.6], [0, 1], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

// 6. The likely truth: a windy day, nests swing; the mud blobs sit low like a weight and steady them.
export const ByWind: React.FC<V> = ({f, dur, sc}) => {
  const calm = interpolate(f, [dur * 0.45, dur * 0.85], [1, 0.35], clamp);
  const sw = Math.sin(f * 0.18) * 18 * calm;
  return (
    <AbsoluteFill>
      <Backdrop t={f} mood={sc.mood} wind={3} sun={[860, 900]} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {Array.from({length: 8}).map((_, i) => {
          const x = ((f * 22 + i * 190) % 1400) - 200;
          return <path key={i} d={`M${x},${760 + i * 80} q60,-16 120,0 t120,0`} stroke="#ffffff" strokeWidth={6} fill="none" opacity={0.5} strokeLinecap="round" />;
        })}
        <Nest x={300} y={BR + 10} s={1.1} build={1} tube={1} swing={sw * 0.8} />
        <Nest x={680} y={BR + 10} s={1.45} build={1} tube={0.3} cut mud={1} swing={sw} />
        <Label x={640} y={1470} text="कीचड़ = वज़न" size={52} color={GOLD} op={interpolate(f, [dur * 0.4, dur * 0.5], [0, 1], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

// 7. Outro: who builds better? The baya's woven nest vs a human's brick house.
export const ByOutro: React.FC<V> = ({f, sc}) => {
  const vs = 1 + Math.sin(f * 0.15) * 0.06;
  return (
    <AbsoluteFill>
      <Backdrop t={f} mood={sc.mood} sun={null} branch={false} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <rect x={540} width={540} height={H} fill="#1a1a2a" opacity={0.25} />
        <path d="M60,800 C200,790 380,800 500,790" stroke="#5a3a1e" strokeWidth={24} strokeLinecap="round" />
        <Nest x={290} y={800} s={1.0} build={1} tube={0.8} swing={Math.sin(f * 0.06) * 3} />
        <Baya x={330} y={1240} s={0.8} t={f} rot={-10} />
        <g transform="translate(790 1150)">
          <rect x={-150} y={-120} width={300} height={240} fill="#b8542e" />
          {Array.from({length: 8}).map((_, i) => <line key={i} x1={-150} y1={-120 + i * 30} x2={150} y2={-120 + i * 30} stroke="#8a3a1e" strokeWidth={3} />)}
          <polygon points="-180,-120 0,-260 180,-120" fill="#6a2a1a" />
          <rect x={-40} y={20} width={80} height={100} fill="#4a2a14" />
          <rect x={-120} y={-80} width={60} height={60} fill="#ffe08a" />
          <rect x={60} y={-80} width={60} height={60} fill="#ffe08a" />
        </g>
        <g transform={`translate(540 980) scale(${vs})`}>
          <circle r={74} fill="#16120c" stroke={GOLD} strokeWidth={8} />
          <text x={0} y={22} fontSize={64} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill={GOLD}>VS</text>
        </g>
        <Label x={320} y={1420} text="बया" size={56} color={CREAM} />
        <Label x={790} y={1420} text="इंसान" size={56} color={CREAM} />
      </svg>
    </AbsoluteFill>
  );
};

export const BAYA_VISUALS: Record<string, React.FC<V>> = {
  by_hook: ByHook, by_weave: ByWeave, by_show: ByShow, by_inspect: ByInspect,
  by_myth: ByMyth, by_wind: ByWind, by_outro: ByOutro,
};
