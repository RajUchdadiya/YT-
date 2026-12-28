import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, spring} from 'remotion';
import {lerp} from '../parts/ElephantRig';
import {Human, INK, Txt} from '../parts/RaccoonRig';
import {TITLE_FONT} from '../parts/Text';
import type {LongThumbProps, LongVisualProps} from './Long';
import {W, H, Stage, at, InfoPill, Magnifier} from './SeaBase';
import {SkyGrad, smooth} from './JungleBase';
import {Theropod, ElephantSide, Shrew, Asteroid, PeeluTM, Dust, Bone, DogSide, Pigeon} from './DinoRigs';
import {Mammoth, Smilodon, GroundSloth, TinySloth, Glypto, WoollyRhino, Bison, WoollyMouse, Pyramid, Spear, Snowflakes, IceLand} from './IceRigs';

// "Ice Age Ke Daitya" (ice_age_hi): 16:9 long video, Peelu's time machine goes to the Ice Age.
// Facts (web-checked 2026-12-25, sources in the topic): last woolly mammoths on Wrangel Island until ~4,000 years
// ago, after the Giza pyramids; Lyuba, a ~40,000-year-old baby mammoth found in 2007 in Siberia; Smilodon canines
// ~18 cm, gape ~120 deg vs ~65 for a lion; Megatherium ~4 t; Glyptodon car-sized; Palaeoloxodon namadicus
// (Narmada) maybe 20+ t, from one partial femur; Colossal's woolly mice (2025). All on-screen text Hinglish.
type V = React.FC<LongVisualProps>;
type P = [number, number];
const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const k01 = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
const wf = (hit: number | null, frac: number, dur: number) => hit ?? Math.round(dur * frac);
const pop = (f: number, a: number, fps: number) => (f < a ? 0 : spring({frame: f - a, fps, config: {damping: 11, mass: 0.6}}));
const shake = (f: number, hit: number, amp = 14, len = 14) => (f >= hit && f < hit + len ? Math.sin((f - hit) * 2.3) * amp * (1 - (f - hit) / len) : 0);
const uid = () => React.useId().replace(/:/g, '');

// ---------- small shared pieces ----------
const Cross: React.FC<{x: number; y: number; s?: number; k?: number}> = ({x, y, s = 1, k = 1}) => (k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s * Math.min(1.2, k)})`}><circle r={70} fill="#fff" stroke="#e8322f" strokeWidth={14} /><path d="M-40,-40 L40,40 M40,-40 L-40,40" stroke="#e8322f" strokeWidth={18} strokeLinecap="round" /></g>
));
const Tick: React.FC<{x: number; y: number; s?: number; k?: number}> = ({x, y, s = 1, k = 1}) => (k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s * Math.min(1.2, k)})`}><circle r={60} fill="#3fcf6a" stroke={INK} strokeWidth={8} /><path d="M-28,2 L-6,26 L32,-22" stroke="#fff" strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
));
const Arrow: React.FC<{a: P; b: P; c?: string; w?: number; k?: number}> = ({a, b, c = '#ffd23a', w = 12, k = 1}) => {
  if (k <= 0) return null;
  const e: P = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const an = Math.atan2(b[1] - a[1], b[0] - a[0]), h = w * 3;
  return <g strokeLinecap="round">
    <path d={`M${a[0]},${a[1]} L${e[0]},${e[1]}`} stroke={INK} strokeWidth={w + 10} /><path d={`M${a[0]},${a[1]} L${e[0]},${e[1]}`} stroke={c} strokeWidth={w} />
    <path d={`M${e[0] + Math.cos(an) * h * 0.6},${e[1] + Math.sin(an) * h * 0.6} L${e[0] + Math.cos(an + 2.4) * h},${e[1] + Math.sin(an + 2.4) * h} L${e[0] + Math.cos(an - 2.4) * h},${e[1] + Math.sin(an - 2.4) * h} Z`} fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  </g>;
};
// vertical measuring bar with a label
const Ruler: React.FC<{x: number; y0: number; y1: number; k: number; text: string; horiz?: boolean}> = ({x, y0, y1, k, text, horiz}) => {
  if (k <= 0) return null;
  const e = lerp(y0, y1, k);
  const d = horiz ? `M${y0},${x} H${e}` : `M${x},${y0} V${e}`;
  return <g>
    <path d={d} stroke={INK} strokeWidth={16} strokeLinecap="round" /><path d={d} stroke="#ffd23a" strokeWidth={8} strokeLinecap="round" />
    {horiz ? <path d={`M${y0},${x - 24} v48 M${e},${x - 24} v48`} stroke={INK} strokeWidth={8} /> : <path d={`M${x - 24},${y0} h48 M${x - 24},${e} h48`} stroke={INK} strokeWidth={8} />}
    {k > 0.9 && (horiz ? <InfoPill x={(y0 + y1) / 2} y={x - 70} text={text} size={46} /> : <InfoPill x={x} y={(y0 + y1) / 2} text={text} size={46} />)}
  </g>;
};
const Clip: React.FC<{circle?: [number, number, number]; rect?: [number, number, number, number]; children: React.ReactNode}> = ({circle, rect, children}) => {
  const id = 'icl' + uid();
  return <g><defs><clipPath id={id}>{circle ? <circle cx={circle[0]} cy={circle[1]} r={circle[2]} /> : <rect x={rect![0]} y={rect![1]} width={rect![2]} height={rect![3]} />}</clipPath></defs><g clipPath={`url(#${id})`}>{children}</g></g>;
};
const Think: React.FC<{x: number; y: number; w?: number; h?: number; k?: number; children?: React.ReactNode; tail?: P}> = ({x, y, w = 380, h = 260, k = 1, children, tail = [-1, 1]}) => (k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${Math.min(1, k)})`}>
    {[0, 1, 2].map(i => <circle key={i} cx={tail[0] * (w / 2 + 20 + i * 34)} cy={tail[1] * (h / 2 + 10 + i * 30)} r={26 - i * 7} fill="#fff" stroke={INK} strokeWidth={6} />)}
    <ellipse rx={w / 2} ry={h / 2} fill="#fff" stroke={INK} strokeWidth={8} />
    {children}
  </g>
));
const Paper: React.FC<{c1?: string; c2?: string}> = ({c1 = '#eaf6ff', c2 = '#cfe8ff'}) => <SkyGrad top={c1} bot={c2} />;
const blob = (seed: string, r: number, n = 9): string => {
  const pts: P[] = [];
  for (let i = 0; i < n + 3; i++) { const a = ((i % n) / n) * Math.PI * 2, rr = r * (0.7 + random(`${seed}${i % n}`) * 0.5); pts.push([Math.cos(a) * rr, Math.sin(a) * rr * 0.85]); }
  return smooth(pts.slice(0, n + 1)) + ' Z';
};
const INDIA = 'M-30,-150 C10,-160 60,-140 70,-110 C110,-100 130,-80 120,-50 C140,-40 150,-20 120,-10 C90,20 60,60 40,110 C25,150 10,170 0,180 C-15,150 -30,110 -50,70 C-70,40 -110,20 -120,-10 C-100,-40 -80,-60 -70,-90 C-60,-120 -50,-140 -30,-150 Z';
const Bubble: React.FC<{x: number; y: number; w?: number; text: string; k: number; c?: string; tail?: number}> = ({x, y, w = 360, text, k, c = INK, tail = -1}) => (k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${Math.min(1, k)})`}>
    <rect x={-w / 2} y={-60} width={w} height={120} rx={34} fill="#fff" stroke={INK} strokeWidth={8} />
    <path d={`M${tail * 60},58 L${tail * 100},110 L${tail * 10},58 Z`} fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <rect x={-w / 2 + 6} y={40} width={w - 12} height={14} fill="#fff" />
    <Txt x={0} y={20} s={54} fill={c}>{text}</Txt>
  </g>
));
// a scientist (lab coat) and fur-clad Ice Age people
const Sci: React.FC<{x: number; y: number; s?: number; f: number; look?: P; mood?: 'soft' | 'happy' | 'sly'}> = ({x, y, s = 0.5, f, look = [0.6, 0], mood = 'soft'}) => <Human x={x} y={y} s={s} f={f} kind="clerk" shirtC="#f4f8ff" mood={mood as any} mouth="smile" look={look} />;
const Caver: React.FC<{x: number; y: number; s?: number; f: number; alt?: boolean; look?: P; spear?: boolean; mood?: string}> = ({x, y, s = 0.5, f, alt, look = [0.6, 0], spear, mood = 'soft'}) => (
  <g>
    <Human x={x} y={y} s={s} f={f} kind="clerk" alt={alt} shirtC={alt ? '#a0703c' : '#8a5a34'} hairC="#3a2416" mood={mood as any} mouth="smile" look={look} rh={[170, -420]} rb={-60} />
    {spear && <Spear x={x + 70 * s / 0.5} y={y - 300 * s / 0.5} rot={-70} len={420 * s / 0.5} />}
  </g>
);

// =================== HOOK ===================
// FRAME 0: a hairy mammoth walks past an Egyptian pyramid in the desert sun, snow still on its back
export const IceHook: V = ({f, dur, fps, sc}) => {
  const mm = wf(at(sc, 'मैमथ'), 0.85, dur);
  const sh = shake(f, mm, 12, 14);
  return (
    <Stage>
      <g transform={`translate(${sh} 0)`}>
        <IceLand f={f} tone="desert" gy={860} />
        <Pyramid x={1500} y={880} s={1.15} />
        <Pyramid x={1060} y={880} s={0.55} />
        <Mammoth x={640 + f * 0.4} y={950} s={1.05} f={f} walk={f} sweat trunk={f > mm ? Math.min(1, (f - mm) / 8) : 0} />
        <Dust x={560 + f * 0.4} y={950} k={((f % 40) / 40)} s={0.6} />
        {f > mm && <g transform={`translate(1020 260) scale(${pop(f, mm, fps)})`}><Txt x={0} y={0} s={120} fill="#ffd23a" line={INK}>MAMMOTH!</Txt></g>}
      </g>
    </Stage>
  );
};

// a test tube glows, a little mammoth silhouette inside; "?"
export const IceBack: V = ({f, dur, fps, sc}) => {
  const v = wf(at(sc, 'वैज्ञानिक'), 0.5, dur), b = wf(at(sc, 'वापस'), 0.7, dur);
  const g = 0.5 + 0.5 * Math.sin(f * 0.15);
  return (
    <Stage>
      <Paper c1="#e8f4ff" c2="#bcd8f0" />
      <rect y={760} width={W} height={320} fill="#9ab0c8" /><path d="M0,760 H1920" stroke={INK} strokeWidth={8} />
      <g transform="translate(960 520)">
        <circle r={260} fill="#7dffe6" opacity={0.15 + 0.15 * g} />
        <rect x={-90} y={-300} width={180} height={520} rx={90} fill="#dff8ff" stroke={INK} strokeWidth={10} />
        <rect x={-80} y={-60} width={160} height={270} rx={80} fill="#7dffe6" opacity={0.7} />
        <g transform={`scale(${pop(f, b, fps) * 0.24})`}><Mammoth x={-20} y={600} s={1} f={f} baby /></g>
        <rect x={-110} y={-330} width={220} height={50} rx={14} fill="#c8d4e0" stroke={INK} strokeWidth={8} />
      </g>
      <g transform={`translate(400 1060) scale(${pop(f, v, fps)}) translate(-400 -1060)`}><Sci x={400} y={1060} s={0.55} f={f} /></g>
      {f > b && <g transform={`translate(1360 330) scale(${pop(f, b + 6, fps)})`}><Txt x={0} y={0} s={170} fill="#ffd23a" line={INK}>?</Txt></g>}
    </Stage>
  );
};

// Peelu's time machine lands in the snow, the kid shivers
export const IcePeelu: V = ({f, dur, fps, sc}) => {
  const ice = wf(at(sc, 'बर्फ़'), 0.6, dur);
  const land = k01(f, 0, 30);
  return (
    <Stage>
      <IceLand f={f} tone="snow" snowing />
      <g opacity={1 - k01(f, ice - 20, ice)}><Theropod x={1500} y={900} s={0.45} f={f} jaw={0.4} /></g>
      <PeeluTM x={860} y={lerp(560, 860, land)} s={0.8} f={f} warp={1 - land} tilt={Math.sin(f * 0.3) * 2 * (f > ice ? 1 : 0)} />
      <Dust x={860} y={880} k={(f - 26) / 30} s={1.2} />
      {f > ice && <g transform={`translate(1300 360) scale(${pop(f, ice, fps)})`}><InfoPill x={0} y={0} text="Ice Age!" size={74} /></g>}
      {f > ice && [0, 1, 2].map(i => <path key={i} d={`M${1000 + i * 24},${600 - ((f - ice + i * 8) % 30)} q8,-10 0,-20 q-8,-10 0,-20`} stroke="#bfe8ff" strokeWidth={6} fill="none" opacity={0.8} />)}
    </Stage>
  );
};

// the route: 5 stops light up one by one
const RouteIcon: React.FC<{i: number; f: number}> = ({i, f}) => {
  if (i === 0) return <Mammoth x={-20} y={60} s={0.2} f={f} />;
  if (i === 1) return <Smilodon x={-20} y={52} s={0.24} f={f} gape={0.5} />;
  if (i === 2) return <GroundSloth x={0} y={76} s={0.22} f={f} />;
  if (i === 3) return <path d={INDIA} transform="scale(0.55)" fill="#ff9a3c" stroke={INK} strokeWidth={10} />;
  return <g><circle r={78} fill="#2f8fe0" stroke={INK} strokeWidth={6} /><path d={blob('w1', 34)} transform="translate(-24 -16)" fill="#4cb85c" /><path d={blob('w2', 26)} transform="translate(30 26)" fill="#4cb85c" /></g>;
};
export const IceRoute: V = ({f, dur, fps, sc}) => {
  const xs = [250, 600, 960, 1320, 1670], ys = [640, 480, 640, 480, 640];
  const raw = [at(sc, 'मैमथ'), at(sc, 'तलवार'), at(sc, 'अजीब'), at(sc, 'भारत'), at(sc, 'आज')];
  const hits = raw.map((h, i) => wf(h, 0.2 + i * 0.15, dur));
  const names = ['Mammoth', 'Sabertooth', 'Ajeeb Daitya', 'Bharat', 'Aaj Ki Duniya'];
  const lastOn = hits.filter(h => f >= h).length;
  const px = lastOn ? xs[lastOn - 1] : 100, py = lastOn ? ys[lastOn - 1] - 170 : 560;
  const path = `M100,700 C${xs.map((x, i) => `${x - 120},${ys[i] + 60} ${x},${ys[i]}`).join(' S')}`;
  return (
    <Stage>
      <Paper c1="#dff4ff" c2="#f4fbff" />
      <path d={path} stroke="#a8c8e0" strokeWidth={60} fill="none" strokeLinecap="round" />
      <path d={path} stroke="#fff" strokeWidth={8} strokeDasharray="30 30" fill="none" />
      {xs.map((x, i) => (
        <g key={i} transform={`translate(${x} ${ys[i]}) scale(${pop(f, hits[i], fps)})`}>
          <circle r={112} fill="#fff" stroke={INK} strokeWidth={8} /><circle r={112} fill="none" stroke="#7dd0ff" strokeWidth={6} opacity={0.8} />
          <RouteIcon i={i} f={f} />
          <InfoPill x={0} y={170} text={names[i]} size={34} />
        </g>
      ))}
      <PeeluTM x={px} y={py} s={0.28} f={f} />
    </Stage>
  );
};

// =================== BARF KI DUNIYA ===================
const Tunnel: React.FC<{f: number}> = ({f}) => (
  <g>
    <rect width={W} height={H} fill="#10204a" />
    {Array.from({length: 9}).map((_, i) => { const t = (f * 0.012 + i / 9) % 1, r = 60 + t * t * 1500; return <ellipse key={i} cx={960} cy={560} rx={r} ry={r * 0.6} fill="none" stroke={['#7dffe6', '#bfe8ff', '#ffd23a', '#7aa8ff'][i % 4]} strokeWidth={6 + t * 40} opacity={0.15 + 0.5 * (1 - t)} />; })}
  </g>
);
export const IceClock: V = ({f, dur, fps, sc}) => {
  const di = wf(at(sc, 'छह'), 0.35, dur), bi = wf(at(sc, 'बीस'), 0.75, dur);
  const spin = f < bi ? f * 22 : bi * 22 + (1 - Math.exp(-(f - bi) / 10)) * 120;
  return (
    <Stage>
      <Tunnel f={f} />
      <g transform="translate(560 520)">
        <circle r={270} fill="#bfe8ff" opacity={0.15} />
        <circle r={240} fill="#fffaf0" stroke={INK} strokeWidth={12} />
        {Array.from({length: 12}).map((_, i) => { const a = (i * Math.PI) / 6; return <line key={i} x1={Math.cos(a) * 180} y1={Math.sin(a) * 180} x2={Math.cos(a) * 205} y2={Math.sin(a) * 205} stroke={INK} strokeWidth={i % 3 ? 6 : 12} strokeLinecap="round" />; })}
        <g transform={`rotate(${spin})`}><line x1={0} y1={0} x2={0} y2={-170} stroke="#e8322f" strokeWidth={12} strokeLinecap="round" /></g>
        <g transform={`rotate(${spin / 12})`}><line x1={0} y1={0} x2={0} y2={-110} stroke={INK} strokeWidth={18} strokeLinecap="round" /></g>
        <circle r={18} fill={INK} />
      </g>
      <g transform="translate(1340 400)">
        {f > di && <g transform={`scale(${pop(f, di, fps)})`}><InfoPill x={0} y={0} text="Dinosaur: 6.6 Crore Saal Pehle" size={44} /></g>}
        {f > bi && <g transform={`translate(0 200) scale(${pop(f, bi, fps)})`}><InfoPill x={0} y={0} text="Ab: 20,000 Saal Pehle" size={58} color="#7dffe6" /></g>}
      </g>
      <PeeluTM x={1340} y={900} s={0.38} f={f} warp={0.8} />
    </Stage>
  );
};

// a shrew pops out of its burrow, then the little mammals grow into giants
export const IceShrew: V = ({f, dur, fps, sc}) => {
  const g = wf(at(sc, 'धीरे'), 0.55, dur);
  const k = k01(f, g, g + 50);
  return (
    <Stage>
      <IceLand f={f} tone="warm" peaks={false} />
      <ellipse cx={420} cy={900} rx={120} ry={34} fill="#3a2a1a" />
      <g opacity={1 - k}><Shrew x={400} y={lerp(960, 900, k01(f, 4, 20))} s={1.4} f={f} /></g>
      <g transform={`translate(1000 920) scale(${lerp(0.15, 1, k)})`} opacity={k}><Mammoth x={0} y={0} s={0.9} f={f} /></g>
      <g transform={`translate(1560 920) scale(${lerp(0.15, 1, k)})`} opacity={k}><GroundSloth x={0} y={0} s={0.85} f={f} /></g>
      <Arrow a={[540, 760]} b={[820, 640]} k={k01(f, g, g + 20)} />
      {k > 0.95 && <InfoPill x={1250} y={300} text="Pahaad Jaise Daitya!" size={58} />}
    </Stage>
  );
};

// a 3 km ice wall, tiny Peelu at its foot, a height arrow
export const IceSheet: V = ({f, dur, fps, sc}) => {
  const t = wf(at(sc, 'तीन'), 0.7, dur);
  return (
    <Stage>
      <SkyGrad top="#8fd0ff" bot="#eaf8ff" />
      <path d="M-20,140 C300,120 500,170 800,140 C1100,110 1400,170 1940,130 L1940,880 L-20,880 Z" fill="#dff2ff" stroke={INK} strokeWidth={8} />
      {[0, 1, 2, 3, 4].map(i => <path key={i} d={`M-20,${260 + i * 130} C400,${240 + i * 130} 1200,${280 + i * 130} 1940,${250 + i * 130}`} stroke="#b6daf2" strokeWidth={8} fill="none" />)}
      {[300, 700, 1150, 1550].map((cx, i) => <path key={i} d={`M${cx},140 l-20,${180 + i * 30} l40,0 Z`} fill="#b6daf2" />)}
      <rect y={880} width={W} height={200} fill="#f4faff" /><path d="M0,880 H1920" stroke={INK} strokeWidth={8} />
      <PeeluTM x={760} y={900} s={0.22} f={f} />
      <Ruler x={1700} y0={880} y1={150} k={k01(f, t, t + 24)} text="3 KM" />
      <Snowflakes f={f} n={30} />
    </Stage>
  );
};

// side cut of the sea: the water level drops ~120 m, a beach appears
export const IceSea: V = ({f, dur, fps, sc}) => {
  const n = wf(at(sc, 'नीचे'), 0.75, dur);
  const lv = lerp(380, 640, k01(f, n - 30, n + 10));
  return (
    <Stage>
      <SkyGrad top="#8fd0ff" bot="#eaf8ff" />
      <path d={`M-20,${lv} H1940 V1080 H-20 Z`} fill="#2f8fe0" />
      {[0, 1, 2].map(i => <path key={i} d={`M-20,${lv + 10 + i * 30} q60,-14 120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0`} stroke="#7fc8ff" strokeWidth={5} fill="none" opacity={0.6} transform={`translate(${Math.sin(f * 0.04 + i) * 20} 0)`} />)}
      <path d="M-20,300 C200,320 420,420 620,560 C760,660 900,760 1080,860 L1080,1080 L-20,1080 Z" fill="#d8c48a" stroke={INK} strokeWidth={8} />
      <path d="M-20,300 C200,320 420,420 620,560" stroke="#fff" strokeWidth={14} fill="none" />
      <path d="M1500,380 H1800" stroke={INK} strokeWidth={6} strokeDasharray="20 14" />
      <InfoPill x={1650} y={330} text="Aaj Ka Samundar" size={38} />
      <Ruler x={1650} y0={380} y1={lv} k={k01(f, n - 30, n + 10)} text="120 M Neeche" />
      <Mammoth x={760} y={lerp(660, 690, 0)} s={0.32} f={f} walk={f} />
    </Stage>
  );
};

// map: Asia and America joined by a land strip; animals and people walk across
export const IceBridge: V = ({f, dur, fps, sc}) => {
  const r = wf(at(sc, 'रास्ता'), 0.4, dur), wk = wf(at(sc, 'पैदल'), 0.7, dur);
  const k = k01(f, r - 10, r + 20), mv = k01(f, wk - 30, wk + 60);
  return (
    <Stage>
      <rect width={W} height={H} fill="#2f8fe0" />
      {Array.from({length: 14}).map((_, i) => <path key={i} d={`M${random(`wx${i}`) * W},${random(`wy${i}`) * H} q30,-14 60,0 q30,14 60,0`} stroke="#7fc8ff" strokeWidth={6} fill="none" opacity={0.6} />)}
      <path d="M-40,120 C200,80 520,140 700,260 C760,320 760,460 700,560 C600,700 400,820 -40,900 Z" fill="#e8f4ff" stroke={INK} strokeWidth={8} />
      <path d="M1960,160 C1700,120 1400,180 1220,280 C1160,340 1160,480 1220,580 C1320,720 1520,840 1960,920 Z" fill="#e8f4ff" stroke={INK} strokeWidth={8} />
      <path d={`M700,${400 - 70 * k} C860,${380 - 70 * k} 1060,${380 - 70 * k} 1220,${400 - 70 * k} L1220,${400 + 70 * k} C1060,${420 + 70 * k} 860,${420 + 70 * k} 700,${400 + 70 * k} Z`} fill="#d8c48a" stroke={INK} strokeWidth={k > 0.05 ? 8 : 0} />
      <InfoPill x={300} y={980} text="Asia" size={50} /><InfoPill x={1620} y={980} text="America" size={50} />
      <g transform={`translate(${lerp(640, 1280, mv)} 430)`}><Mammoth x={0} y={0} s={0.16} f={f} walk={f} /></g>
      <g transform={`translate(${lerp(560, 1200, mv)} 470)`}><Caver x={0} y={0} s={0.13} f={f} /></g>
      <g transform={`translate(${lerp(500, 1140, mv)} 470)`}><Caver x={0} y={0} s={0.12} f={f} alt /></g>
    </Stage>
  );
};

// =================== MAMMOTH ===================
export const IceHerd: V = ({f}) => (
  <Stage>
    <IceLand f={f} tone="steppe" snowing />
    <Mammoth x={1500} y={820} s={0.55} f={f} walk={f * 0.6} c="#7a4a2a" />
    <Mammoth x={420} y={900} s={0.8} f={f} walk={f * 0.6} snow />
    <Mammoth x={1050} y={990} s={0.95} f={f} walk={f * 0.6} c="#93603a" />
    <Mammoth x={760} y={1000} s={0.45} f={f} walk={f * 0.6} baby c="#a06a40" />
  </Stage>
);

// mammoth vs modern elephant outline vs a man: 3 m, 6 ton
export const IceSize: V = ({f, dur, fps, sc}) => {
  const m = wf(at(sc, 'मीटर'), 0.5, dur), tn = wf(at(sc, 'टन'), 0.85, dur);
  return (
    <Stage>
      <IceLand f={f} tone="steppe" peaks={false} />
      <g opacity={0.4}><ElephantSide x={1300} y={900} s={1.0} f={f} c="#b8c4d4" /></g>
      <InfoPill x={1350} y={430} text="Aaj Ka Haathi" size={36} />
      <Mammoth x={700} y={920} s={1.0} f={f} />
      <Human x={1700} y={920} s={0.36} f={f} kind="boy" mood="happy" look={[-0.6, 0]} />
      <Ruler x={300} y0={920} y1={420} k={k01(f, m - 10, m + 14)} text="3 M" />
      {f > tn && <g transform={`translate(760 230) scale(${pop(f, tn, fps)})`}><InfoPill x={0} y={0} text="6 TON" size={70} /></g>}
    </Stage>
  );
};

// the tusks: a small car rolls under them; ruler 4 M
export const IceTusks: V = ({f, dur, fps, sc}) => {
  const c = wf(at(sc, 'कार'), 0.75, dur), m = wf(at(sc, 'चार'), 0.45, dur);
  const cx = lerp(2100, 1240, k01(f, c - 30, c));
  return (
    <Stage>
      <IceLand f={f} tone="snow" peaks={false} gy={900} />
      <Mammoth x={560} y={1010} s={1.45} f={f} />
      <g transform={`translate(${cx} 960)`}>
        <rect x={-180} y={-90} width={360} height={90} rx={30} fill="#ff5b4d" stroke={INK} strokeWidth={8} />
        <path d="M-110,-90 L-70,-160 H70 L120,-90 Z" fill="#ff5b4d" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d="M-80,-96 L-54,-146 H-6 V-96 Z M10,-96 V-146 H60 L94,-96 Z" fill="#b7ebff" stroke={INK} strokeWidth={6} />
        <circle cx={-100} cy={0} r={34} fill="#2a2d3d" stroke={INK} strokeWidth={6} /><circle cx={100} cy={0} r={34} fill="#2a2d3d" stroke={INK} strokeWidth={6} />
      </g>
      <Ruler x={520} y0={980} y1={1390} k={k01(f, m - 6, m + 20)} text="4 M Daant" horiz />
    </Stage>
  );
};

// x-ray cutaway: fur, fat layer, small ear vs a big elephant ear
export const IceCoat: V = ({f, dur, fps, sc}) => {
  const b = wf(at(sc, 'बाल'), 0.4, dur), ch = wf(at(sc, 'चर्बी'), 0.55, dur), ka = wf(at(sc, 'कान'), 0.75, dur);
  return (
    <Stage>
      <IceLand f={f} tone="snow" snowing peaks={false} />
      <Mammoth x={640} y={930} s={1.05} f={f} />
      <Clip circle={[560, 600, 150]}>
        <rect x={400} y={440} width={320} height={320} fill="#8a5632" />
        {Array.from({length: 12}).map((_, i) => <path key={i} d={`M${410 + i * 28},440 q14,80 -6,160`} stroke="#5a3a1e" strokeWidth={10} fill="none" strokeLinecap="round" />)}
        <rect x={400} y={620} width={320} height={60} fill="#fff1b0" opacity={k01(f, ch, ch + 12)} />
        <rect x={400} y={680} width={320} height={90} fill="#e86a6a" opacity={k01(f, ch, ch + 12)} />
      </Clip>
      <circle cx={560} cy={600} r={150} fill="none" stroke="#ffd23a" strokeWidth={12} /><circle cx={560} cy={600} r={158} fill="none" stroke={INK} strokeWidth={6} />
      {f > b && <g transform={`translate(260 470) scale(${pop(f, b, fps)})`}><InfoPill x={0} y={0} text="Mote Baal" size={42} /></g>}
      {f > ch && <g transform={`translate(260 690) scale(${pop(f, ch, fps)})`}><InfoPill x={0} y={0} text="Charbi" size={42} color="#fff1b0" /></g>}
      {f > ka && <g>
        <Arrow a={[1080, 300]} b={[880, 520]} k={k01(f, ka, ka + 12)} />
        <g transform={`translate(1400 430) scale(${pop(f, ka + 6, fps)})`}>
          <path d="M-40,-180 C-200,-200 -230,80 -60,160 C40,190 80,-160 -40,-180 Z" fill="#b8c4d4" stroke={INK} strokeWidth={8} />
          <Cross x={-60} y={0} s={0.8} k={1} />
          <InfoPill x={-60} y={240} text="Bade Kaan = Thand!" size={36} />
        </g>
        <InfoPill x={1100} y={240} text="Chhote Kaan" size={42} />
      </g>}
    </Stage>
  );
};

// it sweeps snow with its tusks, grass shows
export const IceSnow: V = ({f, dur, fps, sc}) => {
  const h = wf(at(sc, 'हटाता'), 0.4, dur), g = wf(at(sc, 'घास'), 0.75, dur);
  const sw = f > h ? Math.sin((f - h) * 0.2) * 12 : 0;
  const clear = k01(f, h, g);
  return (
    <Stage>
      <IceLand f={f} tone="snow" peaks />
      <g transform={`rotate(${sw} 900 900)`}><Mammoth x={700} y={940} s={1.0} f={f} trunk={0} /></g>
      <ellipse cx={1240} cy={960} rx={220 * clear} ry={50 * clear} fill="#8fbf5a" stroke={INK} strokeWidth={clear > 0.05 ? 6 : 0} />
      {clear > 0.5 && Array.from({length: 9}).map((_, i) => <path key={i} d={`M${1100 + i * 32},960 l-6,-34 M${1100 + i * 32},960 l8,-30`} stroke="#4f8a2a" strokeWidth={6} strokeLinecap="round" />)}
      {f > h && f < g + 20 && Array.from({length: 10}).map((_, i) => { const t = ((f - h) * 0.05 + i / 10) % 1; return <circle key={i} cx={1240 + Math.cos(i) * 260 * t} cy={940 - Math.sin(t * Math.PI) * 140} r={14} fill="#fff" stroke={INK} strokeWidth={3} />; })}
      {f > g && <g transform={`translate(1240 700) scale(${pop(f, g, fps)})`}><InfoPill x={0} y={0} text="Ghaas Mili!" size={50} /></g>}
    </Stage>
  );
};

// a reindeer herder finds a baby mammoth sleeping in the ice: Lyuba, 40,000 years
export const IceLyuba: V = ({f, dur, fps, sc}) => {
  const m = wf(at(sc, 'मिला'), 0.3, dur), c = wf(at(sc, 'चालीस'), 0.5, dur), l = wf(at(sc, 'ल्यूबा'), 0.9, dur);
  return (
    <Stage>
      <IceLand f={f} tone="snow" snowing />
      <path d="M760,980 C760,840 1280,840 1280,980 Z" fill="#cfeaff" stroke={INK} strokeWidth={8} opacity={0.9} />
      <g opacity={0.85}><Mammoth x={1000} y={970} s={0.42} f={30} baby c="#9a6a44" /></g>
      <path d="M760,980 C760,840 1280,840 1280,980 Z" fill="#dff4ff" opacity={0.45} />
      <path d="M840,900 l60,-30 M1150,880 l50,20" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
      <Caver x={480} y={1000} s={0.5} f={f} look={[0.8, 0.3]} mood={f > m ? 'happy' : 'soft'} />
      {f > m && <g transform={`translate(560 300) scale(${pop(f, m, fps)})`}><Txt x={0} y={0} s={120} fill="#ffd23a" line={INK}>!</Txt></g>}
      {f > c && <g transform={`translate(1020 260) scale(${pop(f, c, fps)})`}><InfoPill x={0} y={0} text="40,000 Saal Purana" size={50} /></g>}
      {f > l && <g transform={`translate(1500 520) scale(${pop(f, l, fps)})`}>
        <rect x={-150} y={-60} width={300} height={110} rx={20} fill="#fff6dc" stroke={INK} strokeWidth={8} />
        <circle cx={-110} cy={-10} r={12} fill={INK} /><Txt x={20} y={18} s={64} fill="#e8457b">Lyuba</Txt>
      </g>}
    </Stage>
  );
};

// =================== SABERTOOTH ===================
const Bushes: React.FC<{f: number; y?: number; x?: number; shake?: number}> = ({f, y = 900, x = 1250, shake: s = 0}) => (
  <g transform={`translate(${x + Math.sin(f * 0.9) * s} ${y})`}>{[-220, -80, 80, 220].map((bx, i) => <circle key={i} cx={bx} cy={-60 - (i % 2) * 40} r={130} fill={i % 2 ? '#5a9a4a' : '#6aae5a'} stroke={INK} strokeWidth={8} />)}</g>
);
export const IceSaber: V = ({f, dur, fps, sc}) => {
  const j = wf(at(sc, 'झाड़ियों'), 0.3, dur), s = wf(at(sc, 'सेबरटूथ'), 0.6, dur);
  const out = k01(f, s - 4, s + 10);
  return (
    <Stage>
      <IceLand f={f} tone="steppe" peaks />
      <g transform={`translate(0 ${lerp(160, 0, out)})`}><Smilodon x={1260} y={900} s={1.1} f={f} gape={f > s ? 0.55 : 0.05} mood="sly" /></g>
      <Bushes f={f} y={1000} shake={f > j && f < s ? 6 : 0} />
      <PeeluTM x={420} y={900} s={0.45} f={f} tilt={f > s ? -6 : 0} />
      {f > s && <g transform={`translate(1260 330) scale(${pop(f, s, fps)})`}><InfoPill x={0} y={0} text="Talwar Jaise Daant!" size={56} /></g>}
    </Stage>
  );
};

// magnifier on the fangs, a pencil beside them, 18 CM
export const IceFangs: V = ({f, dur, fps, sc}) => {
  const p = wf(at(sc, 'पेंसिल'), 0.4, dur), cm = wf(at(sc, 'सेंटीमीटर'), 0.85, dur);
  return (
    <Stage>
      <Paper c1="#fff1cf" c2="#ffd9a0" />
      <g transform="translate(-200 220)"><Smilodon x={700} y={860} s={2.1} f={f} gape={0.55} /></g>
      <g transform={`translate(${lerp(2100, 1460, k01(f, p - 20, p))} 620) rotate(90)`}>
        <rect x={-170} y={-22} width={300} height={44} fill="#ffd23a" stroke={INK} strokeWidth={6} />
        <path d="M130,-22 L190,0 L130,22 Z" fill="#f4d4a0" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d="M172,-7 L190,0 L172,7 Z" fill={INK} />
        <rect x={-200} y={-22} width={34} height={44} fill="#ff8aa0" stroke={INK} strokeWidth={6} />
      </g>
      {f > cm && <g transform={`translate(1460 220) scale(${pop(f, cm, fps)})`}><InfoPill x={0} y={0} text="18 CM" size={70} /></g>}
    </Stage>
  );
};

// protractor arcs: sabertooth 120 deg vs lion ~65 deg
const Lion: React.FC<{x: number; y: number; s?: number; open?: number}> = ({x, y, s = 1, open = 0.3}) => (
  <g transform={`translate(${x} ${y - 260}) scale(${s})`}>
    {Array.from({length: 16}).map((_, i) => { const a = (i / 16) * Math.PI * 2; return <circle key={i} cx={Math.cos(a) * 150} cy={Math.sin(a) * 150} r={60} fill="#b8641e" stroke={INK} strokeWidth={7} />; })}
    <circle r={150} fill="#c8782a" />
    <ellipse cx={0} cy={10} rx={120} ry={126} fill="#e8b060" stroke={INK} strokeWidth={8} />
    <path d="M-100,-100 l-20,-50 l60,24 Z M100,-100 l20,-50 l-60,24 Z" fill="#e8b060" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={-46} cy={-30} r={14} fill={INK} /><circle cx={46} cy={-30} r={14} fill={INK} />
    <path d="M-24,20 L24,20 L0,42 Z" fill="#7a3a2a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <ellipse cx={0} cy={80} rx={46} ry={14 + open * 50} fill="#7a2030" stroke={INK} strokeWidth={6} />
    <path d={`M-30,${74 - open * 40} l8,16 l8,-16 M14,${74 - open * 40} l8,16 l8,-16`} fill="#fff" stroke={INK} strokeWidth={3} />
  </g>
);
export const IceGape: V = ({f, dur, fps, sc}) => {
  const dg = wf(at(sc, 'डिग्री'), 0.45, dur), sh = wf(at(sc, 'शेर'), 0.75, dur);
  const g = k01(f, dg - 20, dg);
  return (
    <Stage>
      <Paper c1="#fff6dc" c2="#ffe2a8" />
      <path d="M960,120 V960" stroke={INK} strokeWidth={6} strokeDasharray="20 16" />
      <Smilodon x={380} y={860} s={1.3} f={f} gape={g} />
      <path d={`M${380 + 236 * 1.3},${860 - 248 * 1.3} m80,0 a80,80 0 0,1 ${-80 + 80 * Math.cos((g * 120 * Math.PI) / 180)},${80 * Math.sin((g * 120 * Math.PI) / 180)}`} stroke="#e8322f" strokeWidth={10} fill="none" />
      {g > 0.9 && <InfoPill x={500} y={230} text="120°" size={80} />}
      <Lion x={1400} y={900} s={1.4} open={f > sh ? 0.55 : 0.2} />
      {f > sh && <g transform={`translate(1450 230) scale(${pop(f, sh, fps)})`}><InfoPill x={0} y={0} text="Sher: Sirf Aadha" size={52} /></g>}
    </Stage>
  );
};

// sabertooth next to a tiger, red X on the Tiger label; a family branch ends
const TigerHead: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={150} fill="#ff9a3c" stroke={INK} strokeWidth={8} />
    {[-90, -40, 40, 90].map(sx => <path key={sx} d={`M${sx},-140 q${sx > 0 ? -16 : 16},50 0,90`} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />)}
    <path d="M-110,-110 l-20,-70 l70,34 Z M110,-110 l20,-70 l-70,34 Z" fill="#ff9a3c" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <ellipse cx={0} cy={50} rx={86} ry={60} fill="#fff6dc" stroke={INK} strokeWidth={6} />
    <circle cx={-50} cy={-30} r={14} fill={INK} /><circle cx={50} cy={-30} r={14} fill={INK} /><path d="M-20,30 L20,30 L0,50 Z" fill="#e85a7a" stroke={INK} strokeWidth={5} />
  </g>
);
export const IceNotTiger: V = ({f, dur, fps, sc}) => {
  const n = wf(at(sc, 'नहीं'), 0.45, dur), p = wf(at(sc, 'परिवार'), 0.7, dur), kh = wf(at(sc, 'खत्म'), 0.9, dur);
  return (
    <Stage>
      <Paper c1="#fff6dc" c2="#ffe2a8" />
      <Smilodon x={360} y={820} s={1.15} f={f} gape={0.2} />
      <TigerHead x={1450} y={460} s={1.05} />
      <InfoPill x={1450} y={720} text="Tiger" size={56} />
      <Cross x={1450} y={720} s={1.0} k={pop(f, n, fps)} />
      {f > p && <g>
        <path d="M600,1000 C700,900 800,900 900,960" stroke="#8a5a3a" strokeWidth={26} fill="none" strokeLinecap="round" />
        <path d="M900,960 C1000,1010 1100,1010 1200,960 C1300,900 1400,900 1500,960" stroke="#8a5a3a" strokeWidth={26} fill="none" strokeLinecap="round" opacity={k01(f, p, p + 20)} />
        <InfoPill x={1500} y={1010} text="Aaj Ki Billiyaan" size={34} />
        <InfoPill x={420} y={1010} text="Alag Parivaar" size={34} />
        <Cross x={600} y={990} s={0.6} k={pop(f, kh, fps)} />
      </g>}
    </Stage>
  );
};

// it waits behind a rock, then pounces on a bison: dust cloud, cut before contact
export const IceHunt: V = ({f, dur, fps, sc}) => {
  const ch = wf(at(sc, 'छुपकर'), 0.3, dur), db = wf(at(sc, 'दबोच'), 0.8, dur);
  const leap = k01(f, db - 14, db);
  return (
    <Stage>
      <IceLand f={f} tone="steppe" />
      <Bison x={1350} y={940} s={0.95} f={f} walk={f < db ? f * 0.3 : 0} scared={f > db - 10} />
      <g transform={`translate(${lerp(0, 600, leap)} ${-Math.sin(leap * Math.PI) * 200})`}>
        <Smilodon x={520} y={950} s={0.95} f={f} crouch={f < db - 14 ? 1 : 0} leap={leap} gape={leap > 0.3 ? 0.6 : 0.1} mood="angry" />
      </g>
      <path d="M260,960 C240,800 360,700 520,720 C640,730 700,840 690,960 Z" fill="#9aa0a8" stroke={INK} strokeWidth={8} opacity={1 - leap} />
      {f > db && <g>
        {Array.from({length: 9}).map((_, i) => <circle key={i} cx={1260 + Math.cos(i) * 180 * k01(f, db, db + 12)} cy={820 + Math.sin(i * 1.7) * 120 * k01(f, db, db + 12)} r={110} fill="#e8d8b0" stroke={INK} strokeWidth={6} />)}
        <Txt x={1260} y={840} s={110} fill="#ffd23a" line={INK}>DHAPP!</Txt>
      </g>}
      {f > ch && f < db - 14 && <InfoPill x={500} y={600} text="Intezaar..." size={44} />}
    </Stage>
  );
};

// black bubbling tar, a mammoth leg stuck; museum case "Hazaaron Haddiyan"
export const IceTar: V = ({f, dur, fps, sc}) => {
  const h = wf(at(sc, 'हड्डियाँ'), 0.6, dur);
  return (
    <Stage>
      <IceLand f={f} tone="warm" peaks={false} />
      <ellipse cx={760} cy={930} rx={520} ry={110} fill="#1a1622" stroke={INK} strokeWidth={8} />
      {Array.from({length: 7}).map((_, i) => { const t = ((f * 0.03 + i / 7) % 1); return <circle key={i} cx={420 + i * 110} cy={930 - t * 30} r={10 + t * 14} fill="none" stroke="#4a4458" strokeWidth={5} opacity={1 - t} />; })}
      <g transform="translate(0 0)"><Bison x={760} y={990} s={0.7} f={0} scared /></g>
      <ellipse cx={760} cy={960} rx={300} ry={60} fill="#1a1622" />
      {f > h && <g transform={`translate(1400 470) scale(${pop(f, h, fps)})`}>
        <rect x={-260} y={-260} width={520} height={460} rx={20} fill="#e8f6ff" stroke={INK} strokeWidth={10} />
        <path d="M-260,120 H260" stroke={INK} strokeWidth={8} />
        <Bone x={-120} y={-150} len={150} rot={20} /><Bone x={60} y={-120} len={170} rot={-30} /><Bone x={-60} y={10} len={160} rot={70} /><Bone x={130} y={30} len={120} rot={10} />
        <InfoPill x={0} y={180} text="Hazaaron Haddiyan" size={38} />
      </g>}
    </Stage>
  );
};

// =================== AJEEB DAITYA ===================
const Tree: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-40,0 C-30,-200 -50,-400 -20,-560 L30,-560 C50,-400 40,-200 50,0 Z" fill="#8a5a3a" stroke={INK} strokeWidth={8} />
    {[[-140, -620, 150], [80, -680, 170], [0, -560, 140], [180, -560, 120], [-200, -520, 110]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 ? '#4f9a3a' : '#5fae4a'} stroke={INK} strokeWidth={8} />)}
  </g>
);
export const IceSloth: V = ({f, dur, fps, sc}) => {
  const s = wf(at(sc, 'स्लॉथ'), 0.85, dur);
  return (
    <Stage>
      <IceLand f={f} tone="warm" peaks={false} />
      <Tree x={1300} y={930} s={1.25} />
      <GroundSloth x={1080} y={940} s={1.15} f={f} reach={0.6 + 0.4 * Math.sin(f * 0.05)} chew={Math.abs(Math.sin(f * 0.3))} />
      <PeeluTM x={420} y={930} s={0.4} f={f} />
      {f > s && <g transform={`translate(560 280) scale(${pop(f, s, fps)})`}><InfoPill x={0} y={0} text="Daitya Sloth!" size={64} /></g>}
    </Stage>
  );
};

// split: tiny modern sloth asleep upside down vs the giant one; 4 TON
export const IceSlothNow: V = ({f, dur, fps, sc}) => {
  const so = wf(at(sc, 'सोता'), 0.4, dur), t = wf(at(sc, 'टन'), 0.9, dur);
  return (
    <Stage>
      <rect width={960} height={H} fill="#bfe8c0" /><rect x={960} width={960} height={H} fill="#ffe8b0" />
      <path d="M960,0 V1080" stroke={INK} strokeWidth={10} />
      <path d="M80,300 C300,280 600,320 880,290" stroke="#8a5a3a" strokeWidth={30} fill="none" strokeLinecap="round" />
      <TinySloth x={480} y={300} s={1.6} f={f} />
      {f > so && <g>{[0, 1, 2].map(i => <Txt key={i} x={760 + i * 50} y={520 - i * 60 - ((f * 1.5) % 30)} s={50 + i * 14} fill="#5a6aa8">z</Txt>)}</g>}
      <InfoPill x={480} y={980} text="Aaj Ka Sloth" size={44} />
      <rect x={960} y={900} width={960} height={180} fill="#c9a45a" />
      <GroundSloth x={1440} y={930} s={1.25} f={f} />
      {f > t && <g transform={`translate(1440 160) scale(${pop(f, t, fps)})`}><InfoPill x={0} y={0} text="4 TON!" size={70} /></g>}
    </Stage>
  );
};

// Glyptodon walks in beside a car outline of the same size
export const IceGlypto: V = ({f, dur, fps, sc}) => {
  const g = wf(at(sc, 'ग्लिप्टोडॉन'), 0.5, dur), k = wf(at(sc, 'कवच'), 0.9, dur);
  return (
    <Stage>
      <IceLand f={f} tone="warm" peaks={false} />
      <g opacity={0.45}>
        <rect x={1060} y={760} width={560} height={150} rx={40} fill="none" stroke={INK} strokeWidth={8} strokeDasharray="24 16" />
        <path d="M1160,760 L1230,650 H1450 L1530,760" fill="none" stroke={INK} strokeWidth={8} strokeDasharray="24 16" />
        <circle cx={1180} cy={910} r={50} fill="none" stroke={INK} strokeWidth={8} /><circle cx={1500} cy={910} r={50} fill="none" stroke={INK} strokeWidth={8} />
      </g>
      <Glypto x={lerp(2200, 1340, k01(f, 0, g))} y={960} s={1.25} f={f} walk={f < g ? f : 0} />
      <GroundSloth x={380} y={950} s={0.7} f={f} />
      {f > g && <g transform={`translate(1340 330) scale(${pop(f, g, fps)})`}><InfoPill x={0} y={0} text="Glyptodon: Car Jitna!" size={54} /></g>}
      {f > k && <Arrow a={[1000, 520]} b={[1200, 700]} k={k01(f, k, k + 10)} />}
      {f > k && <InfoPill x={900} y={480} text="Pathhar Jaisa Kavach" size={40} />}
    </Stage>
  );
};

// two Ice Age people sit under an empty Glyptodon shell in the rain
export const IceShelter: V = ({f, dur, fps, sc}) => {
  const kh = wf(at(sc, 'कहते'), 0.1, dur);
  return (
    <Stage>
      <IceLand f={f} tone="warm" peaks={false} />
      <rect width={W} height={H} fill="#2a3a5a" opacity={0.25} />
      {Array.from({length: 60}).map((_, i) => { const x0 = random(`rx${i}`) * W, y0 = ((random(`ry${i}`) * H + f * 22) % H); return <path key={i} d={`M${x0},${y0} l-10,40`} stroke="#bfe0ff" strokeWidth={4} opacity={0.7} />; })}
      <Caver x={830} y={990} s={0.42} f={f} look={[0.3, -0.4]} mood="happy" />
      <Caver x={1110} y={990} s={0.4} f={f} alt look={[-0.3, -0.4]} />
      <g transform="translate(970 700)"><Glypto x={0} y={0} s={1.25} f={f} empty /></g>
      <g transform={`translate(970 200) scale(${pop(f, kh, fps)})`}><InfoPill x={0} y={0} text="Kehte Hain..." size={56} /></g>
    </Stage>
  );
};

// woolly rhino charges through the snow; horn ruler 1 M
export const IceRhino: V = ({f, dur, fps, sc}) => {
  const g = wf(at(sc, 'गैंडा'), 0.45, dur), m = wf(at(sc, 'मीटर'), 0.85, dur);
  return (
    <Stage>
      <IceLand f={f} tone="snow" snowing />
      <WoollyRhino x={lerp(500, 900, k01(f, 0, dur))} y={950} s={1.25} f={f} walk={f * 1.4} snow />
      <Dust x={lerp(380, 780, k01(f, 0, dur))} y={950} k={(f % 24) / 24} s={0.8} />
      {f > g && <g transform={`translate(780 220) scale(${pop(f, g, fps)})`}><InfoPill x={0} y={0} text="Baalon Wala Gainda" size={58} /></g>}
      {f > m && <g transform={`translate(${lerp(500, 900, k01(f, 0, dur)) + 470} 440) scale(${pop(f, m, fps)})`}><InfoPill x={0} y={0} text="1 M Seeng" size={46} /></g>}
    </Stage>
  );
};

// =================== BHARAT ===================
const SeaBg: React.FC<{f: number}> = ({f}) => (
  <g><SkyGrad top="#2f8fe0" bot="#1a6ab8" />{Array.from({length: 14}).map((_, i) => <path key={i} d={`M${random(`wx${i}`) * W},${random(`wy${i}`) * H} q30,-14 60,0 q30,14 60,0`} stroke="#7fc8ff" strokeWidth={6} fill="none" opacity={0.6} transform={`translate(${Math.sin(f * 0.03 + i) * 10} 0)`} />)}</g>
);
export const IceIndia: V = ({f, dur, fps, sc}) => {
  const n = wf(at(sc, 'नहीं'), 0.45, dur), b = wf(at(sc, 'बड़ा'), 0.9, dur);
  const mx = lerp(260, 560, k01(f, 0, n)), back = k01(f, n + 4, n + 30);
  return (
    <Stage>
      <SeaBg f={f} />
      <g transform="translate(960 560) scale(2.4)"><path d={INDIA} fill="#8ad06a" stroke={INK} strokeWidth={4} /></g>
      <g transform="translate(1600 220)"><circle r={110} fill="#fff6c0" opacity={0.4} /><circle r={70} fill="#ffe86a" stroke="#ffb92e" strokeWidth={8} /></g>
      <g transform={`translate(${mx - back * 260} 560)`}><Mammoth x={0} y={0} s={0.3} f={f} walk={f} sweat flip={back > 0} /></g>
      {f > n && <Cross x={560} y={300} s={0.8} k={pop(f, n, fps)} />}
      {f > b && <g transform={`translate(470 680) scale(${pop(f, b, fps)})`}><InfoPill x={0} y={0} text="Kuch Aur Bhi Bada!" size={52} /></g>}
    </Stage>
  );
};

// Narmada river bank, the giant elephant walks in
const River: React.FC<{f: number; y: number}> = ({f, y}) => (
  <g><path d={`M-20,${y} C500,${y - 40} 1200,${y + 30} 1940,${y - 10} L1940,${y + 120} C1200,${y + 150} 500,${y + 90} -20,${y + 120} Z`} fill="#3aa0e0" stroke={INK} strokeWidth={6} />
    {[0, 1, 2].map(i => <path key={i} d={`M${100 + i * 600 + ((f * 2) % 200)},${y + 50} q40,-12 80,0`} stroke="#bfe8ff" strokeWidth={6} fill="none" />)}</g>
);
export const IceNarmada: V = ({f, dur, fps, sc}) => {
  const h = wf(at(sc, 'हाथी'), 0.35, dur), nm = wf(at(sc, 'नर्मदा', 2), 0.85, dur);
  return (
    <Stage>
      <IceLand f={f} tone="warm" peaks={false} gy={820} />
      <River f={f} y={960} />
      <ElephantSide x={lerp(-200, 760, k01(f, 0, h + 20))} y={900} s={1.55} f={f} c="#8a96a8" />
      <path d={`M${lerp(-200, 760, k01(f, 0, h + 20)) + 300},${900 - 260} C${lerp(-200, 760, k01(f, 0, h + 20)) + 420},${900 - 200} ${lerp(-200, 760, k01(f, 0, h + 20)) + 500},${900 - 260} ${lerp(-200, 760, k01(f, 0, h + 20)) + 520},${900 - 330}`} stroke={INK} strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d={`M${lerp(-200, 760, k01(f, 0, h + 20)) + 300},${900 - 260} C${lerp(-200, 760, k01(f, 0, h + 20)) + 420},${900 - 200} ${lerp(-200, 760, k01(f, 0, h + 20)) + 500},${900 - 260} ${lerp(-200, 760, k01(f, 0, h + 20)) + 520},${900 - 330}`} stroke="#f6ecd2" strokeWidth={18} fill="none" strokeLinecap="round" />
      <Human x={1420} y={950} s={0.3} f={f} kind="boy" mood="happy" look={[-0.6, -0.3]} />
      {f > nm && <g transform={`translate(1300 230) scale(${pop(f, nm, fps)})`}><InfoPill x={0} y={0} text="Narmada Ka Haathi" size={60} /></g>}
    </Stage>
  );
};

// a balance: 1 Narmada elephant = 3-4 elephants; "20 TON?"
export const IceScale: V = ({f, dur, fps, sc}) => {
  const t = wf(at(sc, 'टन'), 0.25, dur), ch = wf(at(sc, 'चार'), 0.45, dur), sb = wf(at(sc, 'सबसे'), 0.85, dur);
  const n = f > ch ? 4 : f > t ? 2 : 0;
  return (
    <Stage>
      <Paper c1="#fff6dc" c2="#ffe2a8" />
      <path d="M960,900 V360 M600,360 H1320" stroke={INK} strokeWidth={22} strokeLinecap="round" /><path d="M960,900 V360 M600,360 H1320" stroke="#c8a060" strokeWidth={10} strokeLinecap="round" />
      <path d="M860,960 L960,880 L1060,960 Z" fill="#c8a060" stroke={INK} strokeWidth={8} />
      <path d="M380,640 H820 M1100,640 H1540" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <path d="M600,360 L420,640 M600,360 L780,640 M1320,360 L1140,640 M1320,360 L1500,640" stroke={INK} strokeWidth={5} />
      <ElephantSide x={560} y={630} s={0.62} f={f} c="#8a96a8" />
      {Array.from({length: n}).map((_, i) => <ElephantSide key={i} x={1180 + (i % 2) * 190} y={630 - Math.floor(i / 2) * 150} s={0.26} f={f} />)}
      {f > t && <g transform={`translate(600 200) scale(${pop(f, t, fps)})`}><InfoPill x={0} y={0} text="20 TON?" size={66} /></g>}
      {f > sb && <g transform={`translate(1320 200) scale(${pop(f, sb, fps)})`}><InfoPill x={0} y={0} text="Sabse Bada?" size={54} color="#7dffe6" /></g>}
    </Stage>
  );
};

// one broken thigh bone under a magnifier; "Sirf Ek Haddi" + "?"
export const IceBone: V = ({f, dur, fps, sc}) => {
  const hd = wf(at(sc, 'हड्डी'), 0.45, dur), pk = wf(at(sc, 'पक्का'), 0.8, dur);
  return (
    <Stage>
      <Paper c1="#efe2c4" c2="#d8c49a" />
      <g transform="translate(900 560) rotate(-12)">
        <Bone x={0} y={0} len={720} w={110} c="#efe2c0" />
        <path d="M200,-60 l30,40 l-26,30 l34,40" stroke={INK} strokeWidth={10} fill="none" />
        <rect x={250} y={-120} width={200} height={240} fill="#d8c49a" />
      </g>
      <g transform={`translate(${lerp(1500, 1180, k01(f, 0, 30))} 500)`}><Magnifier x={0} y={0} r={140} rot={40} /></g>
      {f > hd && <g transform={`translate(700 220) scale(${pop(f, hd, fps)})`}><InfoPill x={0} y={0} text="Sirf Ek Haddi" size={60} /></g>}
      {f > pk && <g transform={`translate(1560 260) scale(${pop(f, pk, fps)})`}><Txt x={0} y={0} s={190} fill="#ffd23a" line={INK}>?</Txt></g>}
    </Stage>
  );
};

// fossil dig on the river bank: labels Narmada, Godavari
export const IceValley: V = ({f, dur, fps, sc}) => {
  const g = wf(at(sc, 'गोदावरी'), 0.25, dur), d = wf(at(sc, 'देश'), 0.85, dur);
  return (
    <Stage>
      <SeaBg f={f} />
      <g transform="translate(620 560) scale(2.4)"><path d={INDIA} fill="#ff9a3c" stroke={INK} strokeWidth={4} /></g>
      <path d="M380,520 C480,540 560,520 660,560" stroke="#2f8fe0" strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d="M560,640 C620,680 700,700 800,700" stroke="#2f8fe0" strokeWidth={14} fill="none" strokeLinecap="round" />
      <InfoPill x={380} y={460} text="Narmada" size={38} />
      {f > g && <InfoPill x={900} y={760} text="Godavari" size={38} />}
      <g transform="translate(1400 600)">
        <rect x={-340} y={-200} width={680} height={380} rx={30} fill="#d8b07a" stroke={INK} strokeWidth={8} />
        <path d="M-340,-60 H340" stroke="#b8905a" strokeWidth={10} />
        <Bone x={-100} y={60} len={300} w={60} rot={10} /><Bone x={150} y={20} len={180} w={46} rot={-30} />
        <path d="M200,-200 L260,-330 M260,-330 l40,10" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      </g>
      {f > d && <g transform={`translate(1400 300) scale(${pop(f, d, fps)})`}><InfoPill x={0} y={0} text="Hamare Hi Desh Mein!" size={52} /></g>}
    </Stage>
  );
};

// =================== KAISE KHATAM HUE ===================
export const IceMelt: V = ({f, dur, fps, sc}) => {
  const g = wf(at(sc, 'गर्म'), 0.45, dur), p = wf(at(sc, 'पिघलने'), 0.8, dur);
  const k = k01(f, g, p + 30);
  return (
    <Stage>
      <IceLand f={f} tone="snow" />
      <g opacity={k}><IceLand f={f} tone="melt" /></g>
      <g transform={`translate(1580 180) scale(${1 + k * 0.8})`}><circle r={70} fill="#ffcc33" stroke="#ff9a2e" strokeWidth={8} /></g>
      <Mammoth x={800} y={930} s={0.95} f={f} sweat={k > 0.4} />
      {f > p && Array.from({length: 6}).map((_, i) => <path key={i} d={`M${300 + i * 260},${860 + ((f * 3 + i * 40) % 120)} q-10,16 0,28 q10,-12 0,-28`} fill="#8ad8ff" stroke={INK} strokeWidth={3} />)}
      {f > g && <g transform={`translate(560 220) scale(${pop(f, g, fps)})`}><InfoPill x={0} y={0} text="12,000 Saal Pehle" size={54} /></g>}
    </Stage>
  );
};

// grassland turns into forest and swamp; the mammoth finds nothing to eat
export const IceGrass: V = ({f, dur, fps, sc}) => {
  const j = wf(at(sc, 'जंगल'), 0.45, dur), kh = wf(at(sc, 'खाना'), 0.85, dur);
  const k = k01(f, j - 10, j + 30);
  return (
    <Stage>
      <IceLand f={f} tone="steppe" peaks={false} />
      <g opacity={k}>
        <IceLand f={f} tone="melt" peaks={false} />
        {[200, 500, 1450, 1750].map((tx, i) => <Tree key={i} x={tx} y={880} s={0.8 + (i % 2) * 0.2} />)}
        <ellipse cx={960} cy={980} rx={420} ry={60} fill="#5a7a4a" stroke={INK} strokeWidth={6} />
      </g>
      <Mammoth x={900} y={940} s={0.9} f={f} />
      {f > kh && <Think x={1300} y={360} w={360} h={220} k={pop(f, kh, fps)}><path d="M-60,30 l-6,-40 M0,30 l4,-46 M60,30 l8,-40" stroke="#5f9a3a" strokeWidth={10} strokeLinecap="round" /><Cross x={0} y={0} s={0.9} k={1} /></Think>}
    </Stage>
  );
};

// people in furs with spears walking over a hill (no hunting shown)
export const IceHumans: V = ({f, dur, fps, sc}) => {
  const b = wf(at(sc, 'भाले'), 0.55, dur);
  const mv = k01(f, 0, dur);
  return (
    <Stage>
      <IceLand f={f} tone="steppe" />
      <path d="M-20,760 C400,640 900,640 1400,760 L1400,1100 L-20,1100 Z" fill="#cfc68a" stroke={INK} strokeWidth={6} />
      {[0, 1, 2].map(i => <g key={i} transform={`translate(${lerp(160, 520, mv) + i * 190} ${700 - i * 8})`}><Caver x={0} y={0} s={0.34} f={f + i * 20} alt={i === 1} spear={f > b - 10} /></g>)}
      <Mammoth x={1650} y={930} s={0.6} f={f} shock={f > b} />
      {f > b && <g transform={`translate(1650 380) scale(${pop(f, b, fps)})`}><Txt x={0} y={0} s={120} fill="#ffd23a" line={INK}>!</Txt></g>}
    </Stage>
  );
};

// two easels: Garmi vs Insaan; gavel on "dono", both light up
const Easel: React.FC<{x: number; y: number; children: React.ReactNode; glow?: number}> = ({x, y, children, glow = 0}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-120,180 L-60,-160 M120,180 L60,-160 M0,180 L0,-160" stroke="#8a5a3a" strokeWidth={14} strokeLinecap="round" />
    {glow > 0 && <rect x={-200} y={-190} width={400} height={330} rx={26} fill="#ffd23a" opacity={0.5 * glow} />}
    <rect x={-180} y={-170} width={360} height={290} rx={18} fill="#fffaf0" stroke={INK} strokeWidth={8} />
    {children}
  </g>
);
export const IceDebate: V = ({f, dur, fps, sc}) => {
  const d = wf(at(sc, 'दोनों'), 0.9, dur), bh = wf(at(sc, 'बहस'), 0.6, dur);
  return (
    <Stage>
      <rect width={W} height={H} fill="#e8f2fa" /><rect y={880} width={W} height={200} fill="#b8c8d8" /><path d="M0,880 H1920" stroke={INK} strokeWidth={6} />
      <Easel x={360} y={520} glow={f > d ? 1 : 0}><circle cx={0} cy={-30} r={80} fill="#ffcc33" stroke="#ff9a2e" strokeWidth={8} /><InfoPill x={0} y={90} text="Garmi" size={40} /></Easel>
      <Easel x={1560} y={520} glow={f > d ? 1 : 0}><g transform="translate(0 50)"><Caver x={0} y={0} s={0.22} f={f} spear /></g><InfoPill x={0} y={90} text="Insaan" size={40} /></Easel>
      <Sci x={760} y={1000} s={0.5} f={f} look={[-0.6, 0]} mood={f > bh && f < d ? 'sly' : 'soft'} />
      <Sci x={1160} y={1000} s={0.5} f={f} look={[0.6, 0]} />
      {f > d && <g transform={`translate(960 300) scale(${pop(f, d, fps)})`}><InfoPill x={0} y={0} text="Shayad Dono!" size={62} /></g>}
    </Stage>
  );
};

// a small snowy island alone in the sea, a few mammoths on it
export const IceIsland: V = ({f, dur, fps, sc}) => {
  const ins = wf(at(sc, 'इंसान'), 0.5, dur), hz = wf(at(sc, 'हज़ारों'), 0.85, dur);
  return (
    <Stage>
      <SeaBg f={f} />
      <ellipse cx={960} cy={680} rx={620} ry={200} fill="#f4faff" stroke={INK} strokeWidth={10} />
      <ellipse cx={960} cy={650} rx={520} ry={140} fill="#e0eef8" />
      <Mammoth x={760} y={720} s={0.5} f={f} walk={f * 0.4} snow />
      <Mammoth x={1150} y={700} s={0.42} f={f} flip />
      <Mammoth x={980} y={760} s={0.26} f={f} baby />
      {f > ins && <g transform={`translate(260 340) scale(${pop(f, ins, fps)})`}><Caver x={0} y={260} s={0.3} f={f} /><Cross x={0} y={60} s={0.7} k={1} /></g>}
      {f > hz && <g transform={`translate(1500 260) scale(${pop(f, hz, fps)})`}><InfoPill x={0} y={0} text="Hazaaron Saal Aur!" size={50} /></g>}
    </Stage>
  );
};

// CALLBACK to the hook: the island mammoth + the pyramids, a timeline "4,000 Saal Pehle"
export const IcePyramid: V = ({f, dur, fps, sc}) => {
  const ch = wf(at(sc, 'चार'), 0.45, dur), py = wf(at(sc, 'पिरामिड'), 0.85, dur);
  return (
    <Stage>
      <rect width={960} height={H} fill="#bfe4ff" /><rect x={960} width={960} height={H} fill="#ffd98a" />
      <rect y={820} width={960} height={260} fill="#f4faff" /><rect x={960} y={820} width={960} height={260} fill="#f2cc7a" />
      <path d="M960,0 V1080" stroke={INK} strokeWidth={10} />
      <Mammoth x={440} y={900} s={0.75} f={f} snow />
      <Pyramid x={1440} y={840} s={0.85} />
      <InfoPill x={440} y={180} text="Aakhri Mammoth" size={50} />
      {f > py && <InfoPill x={1440} y={180} text="Misr Ke Pyramid" size={50} />}
      {f > ch && <g transform={`translate(960 1000) scale(${pop(f, ch, fps)})`}><InfoPill x={0} y={0} text="Dono Ek Saath: 4,000 Saal Pehle" size={44} color="#7dffe6" /></g>}
    </Stage>
  );
};

// =================== AAJ KI DUNIYA ===================
const HOUSES: [number, number, number, string][] = [[-20, 380, 560, '#f2c46a'], [360, 320, 470, '#7fc8b8'], [680, 420, 610, '#f29a8a'], [1100, 340, 500, '#a8b8f0'], [1440, 500, 580, '#f6dca0']];
const Gali: React.FC<{f: number; gy?: number}> = ({f, gy = 880}) => (
  <g>
    <SkyGrad top="#7cc8ff" bot="#e0f4ff" />
    {HOUSES.map(([x, w, h, c], i) => (
      <g key={i}>
        <rect x={x} y={gy - h} width={w} height={h} fill={c} stroke={INK} strokeWidth={8} />
        {[0, 1].map(r => [0, 1].map(cc => <rect key={`${r}${cc}`} x={x + w * (0.18 + cc * 0.44)} y={gy - h + 70 + r * 190} width={w * 0.2} height={110} rx={12} fill="#4a5a8a" stroke={INK} strokeWidth={6} />))}
        <rect x={x + w * 0.4} y={gy - 170} width={w * 0.22} height={170} rx={8} fill="#8a5a3a" stroke={INK} strokeWidth={6} />
      </g>
    ))}
    {[0, 1].map(i => <path key={i} d={`M-20,${260 + i * 40} Q960,${340 + i * 50 + Math.sin(f * 0.03 + i) * 4} 1940,${250 + i * 40}`} stroke="#2a2433" strokeWidth={5} fill="none" />)}
    <rect x={0} y={gy} width={W} height={H - gy} fill="#c9b89a" />
  </g>
);
export const IceToday: V = ({f, dur, fps, sc}) => {
  const g = wf(at(sc, 'गायब'), 0.85, dur);
  const land = k01(f, 0, 30);
  return (
    <Stage>
      <Gali f={f} />
      <PeeluTM x={960} y={lerp(600, 900, land)} s={0.6} f={f} warp={1 - land} />
      <DogSide x={1500} y={960} s={0.5} f={f} flip />
      <Pigeon x={420} y={330} s={0.8} f={f} />
      {f > g && <Think x={1360} y={380} w={400} h={240} k={pop(f, g, fps)}><g transform="scale(0.28)"><Mammoth x={-40} y={300} s={1} f={f} /></g><Txt x={140} y={30} s={110} fill="#e8322f" line={INK}>?</Txt></Think>}
    </Stage>
  );
};

export const IceCousins: V = ({f, dur, fps, sc}) => {
  const h = wf(at(sc, 'एशियाई'), 0.35, dur), sl = wf(at(sc, 'आर्माडिलो'), 0.8, dur);
  return (
    <Stage>
      <IceLand f={f} tone="warm" peaks={false} />
      <g opacity={0.35}><Mammoth x={560} y={920} s={1.0} f={f} /></g>
      <g transform={`translate(560 920) scale(${pop(f, h, fps)})`}><ElephantSide x={-20} y={0} s={0.75} f={f} c="#9aa6b8" /></g>
      {f > h && <InfoPill x={560} y={250} text="Mammoth Ka Rishtedaar" size={44} />}
      {f > sl && <g>
        <TinySloth x={1350} y={360} s={0.9} f={f} />
        <path d="M1200,360 H1500" stroke="#8a5a3a" strokeWidth={20} strokeLinecap="round" />
        <g transform="translate(1200 930)"><Glypto x={0} y={0} s={0.4} f={f} /></g>
        <InfoPill x={1250} y={620} text="Chhote Rishtedaar" size={40} />
      </g>}
    </Stage>
  );
};

export const IceMouse: V = ({f, dur, fps, sc}) => {
  const c = wf(at(sc, 'कंपनी'), 0.4, dur), ch = wf(at(sc, 'चूहे'), 0.85, dur);
  return (
    <Stage>
      <Paper c1="#eef6ff" c2="#cfe2f4" />
      <rect y={760} width={W} height={320} fill="#9ab0c8" /><path d="M0,760 H1920" stroke={INK} strokeWidth={8} />
      <g transform="translate(1100 560)">
        <rect x={-300} y={-300} width={600} height={500} rx={30} fill="#e8f8ff" stroke={INK} strokeWidth={10} opacity={0.9} />
        <g transform={`scale(${pop(f, ch, fps)})`}><WoollyMouse x={-20} y={180} s={1.5} f={f} /></g>
      </g>
      <Sci x={420} y={1060} s={0.55} f={f} mood={f > ch ? 'happy' : 'soft'} />
      {f > c && <g transform={`translate(560 300) scale(${pop(f, c, fps)})`}><InfoPill x={0} y={0} text="Mammoth Ke Jeen" size={50} /></g>}
      {f > ch && <InfoPill x={1100} y={860} text="Baalon Wala Chooha!" size={46} />}
    </Stage>
  );
};

export const IceLab: V = ({f, dur, fps, sc}) => {
  const b = wf(at(sc, 'बच्चा'), 0.35, dur), s = wf(at(sc, 'सालों'), 0.6, dur), p = wf(at(sc, 'पक्का'), 0.9, dur);
  return (
    <Stage>
      <IceLand f={f} tone="warm" peaks={false} />
      <ElephantSide x={700} y={920} s={1.1} f={f} c="#9aa6b8" />
      {f > b && <g transform={`translate(1260 930) scale(${pop(f, b, fps)})`}><g opacity={0.55}><Mammoth x={0} y={0} s={0.42} f={f} baby /></g><Txt x={60} y={-260} s={130} fill="#ffd23a" line={INK}>?</Txt></g>}
      {f > s && <g transform={`translate(1500 300) scale(${pop(f, s, fps)})`}>
        <rect x={-150} y={-120} width={300} height={240} rx={20} fill="#fff" stroke={INK} strokeWidth={8} />
        <rect x={-150} y={-120} width={300} height={70} rx={20} fill="#e8322f" stroke={INK} strokeWidth={8} />
        <Txt x={0} y={60} s={56} fill={INK}>Kuch Saal?</Txt>
      </g>}
      {f > p && <g transform={`translate(480 230) scale(${pop(f, p, fps)})`}><InfoPill x={0} y={0} text="Abhi Pakka Nahi" size={50} /></g>}
    </Stage>
  );
};

export const IceEnd: V = ({f, dur, fps, sc}) => {
  const cm = wf(at(sc, 'कमेंट'), 0.85, dur), hn = wf(at(sc, 'हाँ'), 0.6, dur);
  return (
    <Stage>
      <IceLand f={f} tone="steppe" />
      <Mammoth x={560} y={930} s={0.95} f={f} trunk={f > hn ? 0.8 : 0} />
      <PeeluTM x={1660} y={930} s={0.4} f={f} />
      <g transform={`translate(1200 330) scale(${pop(f, hn, fps)})`}>
        <rect x={-230} y={-80} width={210} height={150} rx={30} fill="#3fcf6a" stroke={INK} strokeWidth={8} /><Txt x={-125} y={20} s={66} fill="#fff" line={INK}>HAAN</Txt>
        <rect x={20} y={-80} width={210} height={150} rx={30} fill="#e8322f" stroke={INK} strokeWidth={8} /><Txt x={125} y={20} s={66} fill="#fff" line={INK}>NA</Txt>
      </g>
      {f > cm && <g transform={`translate(1200 620) scale(${pop(f, cm, fps)})`}><Bubble x={0} y={0} w={420} text="Comment!" k={1} /></g>}
    </Stage>
  );
};

// =================== THUMBNAIL (1280x720) ===================
export const IceThumb: React.FC<LongThumbProps> = ({top = 'Pyramid Ke Zamane Mein', big = 'MAMMOTH?'}) => (
  <AbsoluteFill style={{background: '#ffb85a'}}>
    <svg width={1280} height={720} viewBox="0 0 1280 720" style={{display: 'block'}}>
      <defs><linearGradient id="its" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fd0ff" /><stop offset="0.55" stopColor="#ffe2a0" /><stop offset="1" stopColor="#ffb85a" /></linearGradient></defs>
      <rect width={1280} height={720} fill="url(#its)" />
      <g transform="scale(0.6667)">
        <path d="M-20,860 C400,820 1200,880 1940,840 L1940,1100 L-20,1100 Z" fill="#f2cc7a" />
        <Pyramid x={600} y={880} s={0.85} />
        <Mammoth x={1150} y={1040} s={1.2} f={30} />
        <PeeluTM x={230} y={900} s={0.5} f={12} tilt={-12} />
        <g transform="translate(560 1100)"><Smilodon x={0} y={0} s={0.62} f={20} gape={0.6} /></g>
      </g>
      <circle cx={880} cy={450} r={200} fill="none" stroke="#e8322f" strokeWidth={14} />
      <text x={40} y={110} fontFamily={TITLE_FONT} fontWeight={800} fontSize={64} fill="#fff" stroke={INK} strokeWidth={14} paintOrder="stroke" strokeLinejoin="round">{top}</text>
      <text x={40} y={240} fontFamily={TITLE_FONT} fontWeight={800} fontSize={132} fill="#ffd23a" stroke={INK} strokeWidth={22} paintOrder="stroke" strokeLinejoin="round">{big}</text>
    </svg>
  </AbsoluteFill>
);

export const ICE_VISUALS: Record<string, V> = {
  ice_hook: IceHook, ice_back: IceBack, ice_peelu: IcePeelu, ice_route: IceRoute,
  ice_clock: IceClock, ice_shrew: IceShrew, ice_sheet: IceSheet, ice_sea: IceSea, ice_bridge: IceBridge,
  ice_herd: IceHerd, ice_size: IceSize, ice_tusks: IceTusks, ice_coat: IceCoat, ice_snow: IceSnow, ice_lyuba: IceLyuba,
  ice_saber: IceSaber, ice_fangs: IceFangs, ice_gape: IceGape, ice_nottiger: IceNotTiger, ice_hunt: IceHunt, ice_tar: IceTar,
  ice_sloth: IceSloth, ice_slothnow: IceSlothNow, ice_glypto: IceGlypto, ice_shelter: IceShelter, ice_rhino: IceRhino,
  ice_india: IceIndia, ice_narmada: IceNarmada, ice_scale: IceScale, ice_bone: IceBone, ice_valley: IceValley,
  ice_melt: IceMelt, ice_grass: IceGrass, ice_humans: IceHumans, ice_debate: IceDebate, ice_island: IceIsland, ice_pyramid: IcePyramid,
  ice_today: IceToday, ice_cousins: IceCousins, ice_mouse: IceMouse, ice_lab: IceLab, ice_end: IceEnd,
};
void Asteroid; void H;
