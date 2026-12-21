import React from 'react';
import {AbsoluteFill, Audio, random, spring, staticFile, useCurrentFrame, Easing} from 'remotion';
import {TITLE_FONT, SAFE_W, fitSize} from './Text';
import {AUNT1, AUNT2, BabyAsleep, Elephant, Mood, Tiger, TigerBack, ip, lerp} from './ElephantRig';

// "Haathi Ka Jhund" test (Hindi channel, 2026-12-21): the new bright, acted look. Characters fill the frame, have
// expressions and speak; the camera cuts between close-up and wide; no vignette, no dark edges.
// Facts: adults ring sleeping calves (filmed in Bonai forest, Odisha; DNA India: "Z++ security"); a threatened herd
// forms a defensive circle with the calves inside (elephant factsheets).
const W = 1080, H = 1920;
const useId = () => React.useId().replace(/:/g, '');

const Tree: React.FC<{x: number; y: number; s: number; c: string[]; f: number}> = ({x, y, s, c, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-26,0 L-16,-330 L16,-330 L28,0 Z" fill={c[2]} />
    <g transform={`rotate(${Math.sin(f * 0.03 + x) * 1.2})`}>
      <circle cx={-96} cy={-390} r={116} fill={c[1]} /><circle cx={104} cy={-400} r={122} fill={c[1]} /><circle cx={0} cy={-500} r={150} fill={c[1]} />
      <circle cx={-60} cy={-450} r={92} fill={c[0]} /><circle cx={50} cy={-540} r={94} fill={c[0]} /><circle cx={96} cy={-430} r={70} fill={c[0]} />
    </g>
  </g>
);
// sunny forest clearing
export const Forest: React.FC<{f: number; ground?: number; dx?: number}> = ({f, ground = 1190, dx = 0}) => {
  const u = useId();
  return (
    <g>
      <defs>
        <linearGradient id={`s${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3fb2f5" /><stop offset="0.6" stopColor="#a5e2fb" /><stop offset="1" stopColor="#f3fbdc" /></linearGradient>
        <linearGradient id={`g${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b5e35a" /><stop offset="0.4" stopColor="#7ecb45" /><stop offset="1" stopColor="#4aa53b" /></linearGradient>
        <radialGradient id={`q${u}`}><stop offset="0" stopColor="#fffde8" /><stop offset="0.18" stopColor="#fffbe0" stopOpacity="0.95" /><stop offset="0.45" stopColor="#fffbe8" stopOpacity="0.4" /><stop offset="1" stopColor="#ffffff" stopOpacity="0" /></radialGradient>
      </defs>
      <rect x={-200} y={-200} width={W + 400} height={ground + 260} fill={`url(#s${u})`} />
      <circle cx={830 + dx * 0.1} cy={250} r={430} fill={`url(#q${u})`} />
      {[0, 1, 2].map(i => { const x = ((i * 520 + f * (0.5 + i * 0.15)) % 1600) - 260; return <g key={i} fill="#fff" opacity={0.95}><ellipse cx={x} cy={190 + i * 130} rx={150} ry={36} /><circle cx={x - 40} cy={168 + i * 130} r={48} /><circle cx={x + 36} cy={156 + i * 130} r={62} /></g>; })}
      <path d={`M-200,${ground - 190} C60,${ground - 400} 280,${ground - 270} 470,${ground - 330} C700,${ground - 430} 900,${ground - 250} 1280,${ground - 330} L1280,${ground + 20} L-200,${ground + 20} Z`} fill="#8fd3b0" transform={`translate(${dx * 0.2} 0)`} />
      <g transform={`translate(${dx * 0.4} 0)`}>{[-60, 110, 270, 430, 610, 780, 950, 1130].map((x, i) => <Tree key={i} x={x} y={ground + 10} s={0.74 + (i % 3) * 0.12} f={f} c={i % 2 ? ['#7fd06c', '#5cb85c', '#8a6a4a'] : ['#99da66', '#6fc25a', '#93704c']} />)}</g>
      <path d={`M-200,${ground} Q300,${ground - 46} 620,${ground - 8} T1300,${ground - 16} L1300,2200 L-200,2200 Z`} fill={`url(#g${u})`} />
      {Array.from({length: 60}).map((_, i) => {
        const d = random(`d${i}`), x = -100 + random(`x${i}`) * 1280 + dx * (0.5 + d * 0.5), y = ground + 40 + d * d * 700, h = 16 + d * 34, w = Math.sin(f * 0.07 + i) * 5;
        return i % 6 === 0 ? <g key={i}><circle cx={x} cy={y} r={7 + d * 8} fill={i % 12 ? '#fff' : '#ffd84a'} /><circle cx={x} cy={y} r={3 + d * 3} fill={i % 12 ? '#ffc93a' : '#fff'} /></g>
          : <path key={i} d={`M${x - 11},${y} Q${x - 9},${y - h * 0.6} ${x - 14 + w},${y - h} M${x},${y} L${x + w},${y - h * 1.25} M${x + 11},${y} Q${x + 9},${y - h * 0.6} ${x + 16 + w},${y - h}`} stroke="#3f9636" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.75} />;
      })}
    </g>
  );
};
// sharp, bright grass blades close to the lens
const FrontGrass: React.FC<{f: number; dx?: number; y?: number}> = ({f, dx = 0, y = 1960}) => (
  <g transform={`translate(${dx} 0)`}>{Array.from({length: 54}).map((_, i) => {
    const x = -180 + i * 27, h = 120 + random(`fg${i}`) * 170, w = Math.sin(f * 0.08 + i * 0.7) * 12;
    return <path key={i} d={`M${x - 17},${y} Q${x - 6},${y - h * 0.6} ${x + w + (random(`fb${i}`) - 0.5) * 70},${y - h} Q${x + 14},${y - h * 0.5} ${x + 19},${y} Z`} fill={['#2f8f3a', '#46a83c', '#66c042'][i % 3]} />;
  })}</g>
);
const Dust: React.FC<{x: number; y: number; k: number; s?: number}> = ({x, y, k, s = 1}) => k <= 0 || k >= 1 ? null : (
  <g opacity={(1 - k) * 0.95}>{Array.from({length: 9}).map((_, i) => {
    const a = Math.PI + (i / 8) * Math.PI, d = s * (60 + 210 * Math.pow(k, 0.5));
    return <circle key={i} cx={x + Math.cos(a) * d * 1.25} cy={y + Math.sin(a) * d * 0.42} r={s * (34 + 34 * k + (i % 3) * 10)} fill={i % 2 ? '#fff1cf' : '#f0d9a2'} />;
  })}</g>
);
const Burst: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => k <= 0 || k >= 1 ? null : (
  <g opacity={1 - k}>{Array.from({length: 14}).map((_, i) => {
    const a = i / 14 * Math.PI * 2, r0 = 330 + 260 * k, r1 = r0 + 130 + (i % 2) * 90;
    return <path key={i} d={`M${x + Math.cos(a) * r0},${y + Math.sin(a) * r0} L${x + Math.cos(a) * r1},${y + Math.sin(a) * r1}`} stroke="#fff" strokeWidth={16} strokeLinecap="round" />;
  })}</g>
);

// Same place and size as the locked TitleCard, sunny yellow with a thick dark outline (teal is weak on a blue sky).
export const BrightTitle: React.FC<{text: string; f: number}> = ({text, f}) => {
  const k = spring({frame: f, fps: 30, config: {damping: 11, mass: 0.4}}), fs = fitSize(text, 120, SAFE_W - 90);
  return (
    <AbsoluteFill style={{top: 450, height: 'auto', alignItems: 'center'}}>
      <div style={{fontFamily: TITLE_FONT, fontSize: fs, fontWeight: 800, lineHeight: 1.6, whiteSpace: 'nowrap', wordSpacing: '0.14em', color: '#ffe23d',
        WebkitTextStroke: `${Math.round(fs * 0.17)}px #2a1636`, paintOrder: 'stroke fill', transform: `scale(${0.85 + 0.15 * k})`, filter: 'drop-shadow(0 7px 0 rgba(42,22,54,0.55))'}}>{text}</div>
    </AbsoluteFill>
  );
};
const Svg: React.FC<{children: React.ReactNode; t?: string}> = ({children, t}) => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#a5e2fb'}}><svg width={W} height={H} style={{position: 'absolute', transform: t, transformOrigin: '50% 60%'}}>{children}</svg></AbsoluteFill>
);
const blinkAt = (f: number, at: number[]) => Math.max(0, ...at.map(a => ip(f, [a - 2, a, a + 1, a + 4], [0, 1, 1, 0])));

// Shot 1: the tiger creeps up behind the sleeping baby
export const ShotTiger: React.FC<{f: number}> = ({f}) => {
  const k = ip(f, [0, 80], [0, 1], Easing.inOut(Easing.quad)), st = Math.sin(f * 0.24) * 34;
  return (
    <Svg t={`scale(${1.02 + 0.1 * k})`}>
      <Forest f={f} dx={-20 * k} />
      <Tiger x={620 - 40 * k} y={1350 + 60 * k} s={0.94 + 0.12 * k} f={f} look={[-0.7, 0.9]} step={st} blink={blinkAt(f, [44])} />
      <BabyAsleep x={530} y={1580} s={1.12} f={f} />
      <FrontGrass f={f} dx={30 * k} />
    </Svg>
  );
};
// Shot 2: the mother slams in between, baby at her feet
export const ShotMother: React.FC<{f: number; shout?: number}> = ({f, shout = 1}) => {
  const c = ip(f, [0, 7], [0, 1], Easing.in(Easing.quad)), hit = Math.max(0, f - 7), sh = hit < 14 && f >= 7 ? Math.sin(hit * 2.6) * 18 * (1 - hit / 14) : 0;
  const talk = shout * (0.45 + 0.55 * Math.abs(Math.sin(f * 0.42)));
  return (
    <Svg t={`translate(${sh}px,${-sh}px) scale(${1.02 + ip(f, [7, 60], [0, 0.09])})`}>
      <Forest f={f} />
      <Burst x={540} y={940} k={(f - 7) / 14} />
      <Elephant x={540} y={1540 - 150 * (1 - c)} s={0.8 + 0.08 * c} f={f} mood="angry" trunk="up" trunkK={ip(f, [4, 14], [0, 1], Easing.out(Easing.back(1.4)))} ears={1} mouth={f > 7 ? talk : 0.2} legL={130 * (1 - c)} lash look={[0, 0.25]} />
      <Dust x={400} y={1500} k={(f - 6) / 20} s={1.25} /><Dust x={690} y={1530} k={(f - 6) / 20} s={1.25} />
      <BabyAsleep x={545} y={1690} s={0.84} f={f} />
      <FrontGrass f={f} />
    </Svg>
  );
};
// Shot 3: the aunties close the ring; soft = the calm ending
export const ShotHerd: React.FC<{f: number; from?: number; soft?: number; tiger?: boolean}> = ({f, from = 0, soft = 0, tiger}) => {
  const a = ip(f, [from, from + 9], [0, 1], Easing.out(Easing.cubic)), b = ip(f, [from + 7, from + 16], [0, 1], Easing.out(Easing.cubic));
  const q = Math.max(0, f - from - 16), sh = q > 0 && q < 12 ? Math.sin(q * 2.6) * 12 * (1 - q / 12) : 0, m: Mood = soft ? 'soft' : 'angry';
  return (
    <Svg t={`translate(${sh}px,${sh}px) scale(${1.02 + ip(f, [from, from + 100], [0, 0.07])})`}>
      <Forest f={f} />
      <Elephant x={lerp(-420, 196, a)} y={1420} s={0.77} f={f} skin={AUNT1} seed={2} mood={m} ears={0.7 - 0.6 * soft} trunk="curl" trunkK={1 - soft * 0.6} look={soft ? [0.8, 0.9] : [0.1, 0.3]} blink={blinkAt(f, [58])} lean={2} />
      <Elephant x={lerp(1500, 884, b)} y={1420} s={0.77} f={f} skin={AUNT2} seed={4} flip mood={m} ears={0.7 - 0.6 * soft} trunk="curl" trunkK={1 - soft * 0.6} look={soft ? [0.8, 0.9] : [0.1, 0.3]} blink={blinkAt(f, [44])} lean={2} />
      <Elephant x={540} y={1520} s={0.86} f={f} mood={m} ears={0.8 - 0.7 * soft} lash look={soft ? [0, 1] : [0, 0.3]} blink={blinkAt(f, [30, 82])} />
      <Dust x={220} y={1400} k={(f - from - 5) / 18} /><Dust x={860} y={1400} k={(f - from - 12) / 18} />
      <BabyAsleep x={545} y={1690} s={0.84} f={f} />
      {soft > 0 && [0, 1, 2].map(i => { const p = ((f * 0.012 + i / 3) % 1); return <path key={i} d="M0,18 C-46,-18 -26,-54 0,-28 C26,-54 46,-18 0,18 Z" fill="#ff5d7a" stroke="#fff" strokeWidth={5} opacity={Math.sin(p * Math.PI)} transform={`translate(${720 + i * 46 + Math.sin(p * 8) * 18} ${1420 - p * 260}) scale(${1.1 + i * 0.2})`} />; })}
      <FrontGrass f={f} />
      {tiger && <TigerBack f={f} x={880} />}
    </Svg>
  );
};
// Shot 4: the tiger loses its nerve
export const ShotScared: React.FC<{f: number}> = ({f}) => {
  const k = ip(f, [14, 34], [0, 1], Easing.in(Easing.quad));
  return (
    <Svg t={`scale(${1.12 - 0.05 * ip(f, [0, 30], [0, 1])})`}>
      <Forest f={f} dx={40} />
      <path d="M-200,1200 L-200,2200 L1300,2200 L1300,1260 C1000,1200 900,1420 640,1400 C380,1380 260,1170 -200,1200 Z" fill="#2c6b3a" opacity={0.45} />
      <Tiger x={540} y={1560 + 420 * k} s={1.42 - 0.12 * k} f={f} mood="scared" look={[0, -0.9]} lift={-10} blink={blinkAt(f, [9])} />
      <FrontGrass f={f} />
    </Svg>
  );
};

// a hard cut to a close-up inside a shot, so the picture changes every ~2 s
const Closeup: React.FC<{on: boolean; k: number; at: string; children: React.ReactNode}> = ({on, k, at, children}) => (
  <AbsoluteFill style={{transform: on ? `scale(${k})` : undefined, transformOrigin: at, overflow: 'hidden'}}>{children}</AbsoluteFill>
);

// the moving test + the 3 opening pictures (still A / B / C)
export type ElTestProps = {cuts: number[]; total: number; voice?: string; shout?: [number, number]; still?: string};
export const ElephantTest: React.FC<ElTestProps> = ({cuts, voice, shout = [0, 9], still}) => {
  const frame = useCurrentFrame(), [c1, c2, c3, c4] = cuts.map(c => Math.round(c * 30));
  if (still === 'A') return <><ShotTiger f={62} /><BrightTitle text="Bachcha Akela Hai?" f={60} /></>;
  if (still === 'B') return <><ShotMother f={22} /><BrightTitle text="Door Hato!" f={60} /></>;
  if (still === 'C') return <><ShotHerd f={70} tiger /><BrightTitle text="Z++ Security!" f={60} /></>;
  const t = frame / 30, talking = t >= shout[0] && t <= shout[1] ? 1 : 0.1;
  return (
    <AbsoluteFill>
      {frame < c1 && <><Closeup on={frame >= c1 * 0.52} k={1.5} at="54% 52%"><ShotTiger f={frame} /></Closeup>{frame < c1 * 0.52 && <BrightTitle text="Bachcha Akela Hai?" f={frame} />}</>}
      {frame >= c1 && frame < c2 && <Closeup on={frame - c1 >= (c2 - c1) * 0.5} k={1.6} at="50% 44%"><ShotMother f={frame - c1} shout={talking} /></Closeup>}
      {frame >= c2 && frame < c3 && <ShotHerd f={frame - c2} />}
      {frame >= c3 && frame < c4 && <ShotScared f={frame - c3} />}
      {frame >= c4 && <><ShotHerd f={frame - c4 + 30} from={-40} soft={1} /><BrightTitle text="Z++ Security!" f={frame - c4} /></>}
      {voice && <Audio src={staticFile(voice)} />}
    </AbsoluteFill>
  );
};
