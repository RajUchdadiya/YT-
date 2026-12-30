import React from 'react';
import {AbsoluteFill, Easing, interpolate} from 'remotion';
import type {LongThumbProps, LongVisualProps} from './Long';
import {TITLE_FONT} from '../parts/Text';
import {at} from './SeaBase';
import {Cam, Rings, shk, talk, wd} from './HaveliProps';
import {HAVELI_A} from './HaveliMoreA';
import {HAVELI_B} from './HaveliMoreB';
import {Cel, FarTrees, Fireflies, Foliage, Ground, House, LINE, Moon, NearLeaves, NightSky, Person, DAWN_LEAF, RIM, uid} from '../parts/GaonArt';
import {ARCH, Attic, BareTree, Bone, Bricks, Chappal, Chick, Glow, Hall, Haveli, Lantern, Man, Owl, OwlFace, OwlOver, RatSkull, RunDog, Straw, Wing} from './HaveliArt';

// Scenes of haveli_chudail_hi. Eight stills first (2026-12-30), one per section; the other 52 follow after the owner's yes.
type V = React.FC<LongVisualProps>;
const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) => interpolate(f, a, b, {...cl, ...(e ? {easing: e} : {})});
const S: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill><svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute'}}>{children}</svg></AbsoluteFill>;
const DaySky: React.FC<{hz: number; dawn?: boolean}> = ({hz, dawn}) => {
  const u = uid();
  return <g><defs><linearGradient id={u} x1="0" y1="0" x2="0" y2="1">{(dawn ? ['#5b7fd0', '#f0a5a8', '#ffd08a', '#fff0b8'] : ['#3f9fe8', '#7cc6f4', '#c4e8f6', '#fdf3cf']).map((c, i) => <stop key={i} offset={i * 0.3} stopColor={c} />)}</linearGradient></defs><rect width={1920} height={hz + 60} fill={`url(#${u})`} />
    {[[300, 200, 1.3], [1050, 130, 1], [1600, 260, 1.5]].map(([x, y, s], i) => <path key={i} transform={`translate(${x} ${y}) scale(${s})`} d="M-160,20 C-150,-14 -110,-18 -92,-26 C-70,-66 0,-66 26,-34 C60,-54 104,-34 112,-6 C146,-8 164,4 168,20Z" fill="#fff" opacity={dawn ? 0.55 : 0.85} />)}
    <FarTrees hz={hz} w={1920} c={dawn ? ['#e8ae7c', '#b9885c', '#6f7a48'] : ['#a8d6b0', '#6fb07a', '#3f8a58']} /></g>;
};

// 1. the face in the window
const Hook: V = ({f, sc}) => { const c = wd(sc, 'चीख', 1, 0.3), w = wd(sc, 'खिड़की', 1, 0.5), b = wd(sc, 'शरीर', 1, 0.8), on = f >= c && f < c + 44, hop = (n: number) => (on ? Math.abs(Math.sin((f - c) * 0.35 + n)) * 26 * (1 - (f - c) / 44) : 0), up = f >= b ? 1 : 0; return (
  <S><g transform={`translate(${shk(f, c, 22, 44)} ${shk(f, c + 1, 12, 44)})`}><Cam f={f} keys={[[0, 960, 540, 1], [w - 8, 960, 540, 1.03], [w + 30, 1250, 300, 2.3], [b - 4, 1250, 300, 2.5], [b + 14, 960, 540, 1], [b + 120, 960, 540, 1.05]]}><NightSky f={f} w={1920} hz={800} moon={[640, 270, 150]} /><Ground y={815} w={1920} h={1080} /><BareTree x={150} y={860} s={1.12} />
    <Haveli x={1250} y={872} s={1.06}><Glow x={0} y={-540} r={220} c="#cfe6ff" o={0.6} /><g transform={`translate(0 ${-556 + Math.sin(f * 0.08) * 4}) scale(.98) rotate(${Math.sin(f * 0.05) * 5})`}><OwlFace ghost /></g></Haveli>
    {on && <Rings x={1250} y={300} f={f} r={900} n={5} c="#dff4ff" />}<Glow x={470} y={860} r={420} o={0.45} />
    <Person who="gopu" x={250} y={1022 - hop(0)} s={0.68} f={f} talk={on || up ? 0.9 : 0} turn={0.75} pitch={0.8} feel="scared" look={[0.7, -0.7]} L={[-84, -330]} Rr={[72, -326]} lr={-8} rr={12} lean={-5} />
    <Person who="dadi" x={420} y={1032 - hop(1)} s={0.72} f={f} talk={on || up ? 0.7 : 0} turn={0.7} pitch={0.7} feel="scared" look={[0.7, -0.7]} L={[-130, -250]} lh="fist" lr={-150} Rr={[170, -330]} rh="fist" rr={20} hold={<Lantern x={176} y={-326} s={1.1} f={f} />} />
    <Person who="chutki" x={650} y={1036 - hop(2)} s={0.66} f={f} turn={0.7} pitch={0.8} feel="wow" look={[0.7, -0.8]} Rr={[128, -350]} rh="point" rr={30} L={[-96, -160]} />
    <Fireflies f={f} n={12} box={[60, 640, 1800, 380]} /><NearLeaves f={f} W={1920} H={1080} /></Cam></g></S>); };
// 2. the headman: "tomorrow morning every window gets bricked up"
const Mukhiya: V = ({f, sc}) => (
  <S><DaySky hz={690} /><Ground y={700} w={1920} h={1080} c={['#e8c67e', '#d3a35c', '#9c6a3e']} grass={['#3f7a3a', '#5f9a3c', '#8fc24a', '#d8ec7a']} light="#fff0c0" />
    <House x={250} y={800} s={1.05} night={false} /><House x={1660} y={800} s={1.1} night={false} />
    <Foliage k="dt" tones={['#2f6a34', '#4c8f3a', '#7ab843', '#d8ec7a']} list={[[960, 420, 210, 150], [840, 500, 150, 110], [1090, 500, 160, 110]]} /><Cel d="M920,790 C940,700 930,620 936,560 H996 C1000,640 994,700 1020,790Z" base="#a8734a" shade="#6b4230" />
    {/* brick cart */}
    <g transform="translate(1390 960)"><Bricks x={0} y={-104} rows={[7, 7, 6, 5]} /><Cel d="M-250,-106 H230 L214,-70 H-234Z" base="#b57a45" shade="#6f4326" rim="#ffe6a8" /><path d="M-250,-92 L-380,-60" stroke={LINE} strokeWidth={22} strokeLinecap="round" /><path d="M-250,-92 L-380,-60" stroke="#b57a45" strokeWidth={13} strokeLinecap="round" />
      {[-130, 120].map(a => <g key={a}><circle cx={a} cy={-52} r={62} fill="none" stroke={LINE} strokeWidth={26} /><circle cx={a} cy={-52} r={62} fill="none" stroke="#8a5632" strokeWidth={15} /><path d={[0, 45, 90, 135].map(d => { const c = Math.cos(d * Math.PI / 180) * 56, s = Math.sin(d * Math.PI / 180) * 56; return `M${a - c},${-52 - s} L${a + c},${-52 + s}`; }).join('')} stroke="#8a5632" strokeWidth={9} /><circle cx={a} cy={-52} r={13} fill="#d9a441" stroke={LINE} strokeWidth={5} /></g>)}</g>
    <Man x={1750} y={1010} s={0.76} f={f} turn={-0.5} feel="happy" stache="thin" cap="#f4f0f6" wear={['#7fa8d8', '#4a6ea6']} L={[-110, -330]} lh="fist" hold={<g transform="translate(-110 -340)"><path d="M0,0 V-34" stroke={LINE} strokeWidth={17} strokeLinecap="round" /><path d="M0,0 V-34" stroke="#b57a45" strokeWidth={9} strokeLinecap="round" /><Cel d="M-26,-34 H26 L0,-104Z" base="#dfe6f2" shade="#8d96b8" lw={4.5} rw={7} /></g>} />
    <Man x={1010} y={1022} s={0.88} f={f} turn={-0.45} feel="cross" talk={talk(sc, f)} stache="big" turban={['#ff8a2e', '#c2481e']} L={[-190, -440]} lh="point" lr={-46} Rr={[92, -236]} rh="fist" rr={-90} />
    <Person who="dadi" x={330} y={1020} s={0.76} f={f} turn={0.5} feel="scared" look={[0.7, 0]} L={[-60, -410]} Rr={[64, -410]} lr={20} rr={-20} /><Person who="gopu" x={140} y={1030} s={0.68} f={f} turn={0.6} feel="wow" look={[0.7, 0]} /><Person who="chutki" x={560} y={1036} s={0.68} f={f} turn={0.6} feel="cross" look={[0.7, -0.2]} L={[-70, -190]} Rr={[70, -190]} lh="fist" rh="fist" lr={90} rr={-90} /></S>
);
// 3. the floor covered with tiny bones
const Bones: V = ({f}) => (
  <S><Hall f={0} lit={0.72} /><Glow x={960} y={900} r={760} o={0.6} />
    <ellipse cx={960} cy={960} rx={720} ry={120} fill="#ffd98a" opacity={0.28} />
    {([[420, 930, 1, 20], [560, 1010, 1.2, -30], [700, 900, 0.8, 60], [820, 1040, 1.2, 10], [1010, 1050, 1.25, -18], [1190, 1000, 1.1, 40], [1330, 930, 0.95, -50], [1450, 1030, 1.2, 15], [1090, 905, 0.8, -70], [300, 1030, 1.15, -8], [1580, 960, 1, 66], [930, 880, 0.75, 24]] as number[][]).map(([x, y, s, r], i) => <Bone key={i} x={x} y={y} s={s} r={r} />)}
    {([[660, 985, 1.15, -8], [1230, 1040, 1.2, 6], [1420, 960, 1, -14], [390, 990, 1.05, 10]] as number[][]).map(([x, y, s, r], i) => <RatSkull key={i} x={x} y={y} s={s} r={r} />)}
    <Person who="dadi" x={960} y={930} s={0.94} f={f} turn={-0.1} pitch={-0.9} feel="scared" look={[0, 0.8]} L={[-120, -350]} lr={-20} Rr={[150, -230]} rh="fist" rr={170} hold={<Lantern x={156} y={-222} s={1.25} f={f} />} />
    <Person who="gopu" x={560} y={950} s={0.86} f={f} turn={0.3} pitch={-0.7} feel="scared" look={[0.4, 0.8]} L={[-80, -350]} Rr={[80, -350]} lr={8} rr={-8} lean={-5} />
    <Person who="chutki" x={1350} y={950} s={0.84} f={f} turn={-0.3} pitch={0.1} feel="wow" look={[-0.8, -0.2]} L={[-120, -350]} lh="fist" lr={0} hold={<Bone x={-122} y={-386} s={0.95} r={74} />} /></S>
);
// 4. something big and white passes overhead without a sound
const Fly: V = ({f, dur}) => {
  const k = ip(f, [0, dur], [-120, 120]);
  return (
    <S><Hall f={0} lit={0.62} /><Glow x={960} y={880} r={620} o={0.55} /><Glow x={960 + k} y={330} r={720} c="#dbe8ff" o={0.55} />
      <OwlOver x={960 + k} y={312} s={1.04} r={-7} />
      <Person who="gopu" x={620} y={1000} s={0.8} f={f} turn={0.4} pitch={1} feel="scared" look={[0.3, -0.9]} L={[-120, -400]} Rr={[92, -420]} lr={-24} rr={16} lean={-7} />
      <Person who="dadi" x={960} y={1010} s={0.82} f={f} turn={0} pitch={0.9} feel="scared" look={[0, -0.9]} talk={0.7} L={[-140, -470]} lr={-20} Rr={[156, -290]} rh="fist" rr={170} hold={<Lantern x={162} y={-284} s={1.2} f={f} />} />
      <Person who="chutki" x={1290} y={1004} s={0.78} f={f} turn={-0.5} pitch={1} feel="wow" look={[-0.3, -0.9]} L={[-124, -410]} lh="point" lr={-10} /></S>
  );
};
// 5. the door opens: ten eyes
const Open: V = ({f, sc}) => {
  const o = ip(f, [2, 14], [0.2, 1], Easing.out(Easing.back(1.4))), e = at(sc, 'दस') ?? 40, k = ip(f, [e - 6, e + 3], [0.15, 1]);
  const eyes: [number, number, number][] = [[1130, 800, 1], [1330, 740, 1.12], [1500, 470, 1.9], [1660, 760, 1.12], [1810, 830, 1]];
  return (
    <S><Attic /><rect width={1920} height={1080} fill="#050822" opacity={0.62} />
      {/* lit landing on the left */}
      <path d="M0,0 H700 V1080 H0Z" fill="#6a4a7a" /><path d="M0,800 H700 V1080 H0Z" fill="#7c4c4c" stroke={LINE} strokeWidth={6} /><Glow x={330} y={620} r={620} o={0.7} />
      <path d="M700,840 L1300,1080 H640Z" fill="#ffcf7a" opacity={0.32} />
      <Cel d="M680,0 H740 V1080 H680Z" base="#a8743f" shade="#5e3a34" rim="#ffe0a0" /><g transform={`translate(740 0) skewY(${10 * o}) scale(${0.18 + 0.32 * (1 - o)} 1)`}><Cel d="M0,60 H420 V960 H0Z" base="#8a5442" shade="#4e2c38" rim="#ffe0a0"><path d="M60,130 H360 V460 H60Z M60,530 H360 V880 H60Z" fill="none" stroke="#4e2c38" strokeWidth={16} /></Cel></g>
      {eyes.map(([x, y, s], i) => { const b = (f + i * 23) % 90 > 85 ? 0.1 : 1; return <g key={i} opacity={k}><Glow x={x} y={y} r={190 * s} c="#ffe27a" o={0.4} />{[-1, 1].map(d => <g key={d} transform={`translate(${x + d * 38 * s} ${y}) rotate(${d * 14}) scale(${s} ${s * b})`}><ellipse rx={21} ry={27} fill="#fff3a0" stroke="#ffb52e" strokeWidth={6} /><ellipse rx={8} ry={14} fill="#1c1020" /></g>)}</g>; })}
      <Person who="gopu" x={150} y={1000} s={0.78} f={f} turn={0.8} feel="scared" look={[0.9, 0]} L={[-70, -350]} Rr={[74, -350]} lr={8} rr={-8} /><Person who="chutki" x={335} y={1020} s={0.78} f={f} turn={0.8} feel="wow" look={[0.9, -0.1]} />
      <Person who="dadi" x={530} y={1030} s={0.86} f={f} turn={0.75} feel="scared" look={[0.9, 0]} L={[-146, -330]} lh="fist" lr={-30} Rr={[128, -370]} rh="fist" rr={10} lean={3} hold={<Lantern x={134} y={-364} s={1.05} f={f} />} /></S>
  );
};
// 6. the "witch": a barn owl mother and four chicks
const Reveal: V = ({f, sc}) => { const a = wd(sc, 'चार', 1, 0.25), m = wd(sc, 'पंख', 1, 0.45), u = wd(sc, 'सफ़ेद', 1, 0.65), sp = ip(f, [m - 4, m + 12], [0, 1], Easing.out(Easing.back(1.6))); return (
  <S><Cam f={f} keys={[[0, 960, 540, 1], [a - 14, 960, 540, 1.03], [a + 12, 1355, 757, 1.7], [m - 10, 1355, 757, 1.72], [m + 10, 960, 540, 1], [u + 200, 1000, 540, 1.07]]}><Attic warm={1} />
    <path d={ARCH(1050, 620, 330, 470)} fill="#d8a878" stroke={LINE} strokeWidth={6} /><path d={ARCH(1050, 600, 280, 420)} fill="#2f5fb0" stroke={LINE} strokeWidth={6} /><Moon x={1050} y={370} r={62} /><path d="M910,600 V500 L940,530 L956,480 L980,590 L1010,600Z M1190,600 V470 L1166,520 L1150,600Z" fill="#a9c8f0" opacity={0.7} stroke={LINE} strokeWidth={4} />
    <Glow x={1330} y={640} r={820} o={0.55} /><Straw x={1330} y={930} w={500} h={74} />
    <Owl x={1290} y={910} s={1.02} f={f} spread={sp} look={[-0.6, 0.2]} />
    <Chick x={990} y={960} s={0.86} f={f} look={[-0.6, 0]} open={0.5} tilt={-6} /><Chick x={1200} y={1000} s={0.94} f={f + 9} look={[-0.6, -0.2]} /><Chick x={1430} y={1004} s={0.9} f={f + 20} happy /><Chick x={1650} y={966} s={0.8} f={f + 31} look={[-0.6, 0]} open={0.7} tilt={8} />
    <Person who="gopu" x={150} y={1004} s={0.8} f={f} turn={0.7} feel="wow" look={[0.8, 0]} L={[-60, -330]} Rr={[70, -330]} lr={8} rr={-8} /><Person who="dadi" x={400} y={1012} s={0.86} f={f} turn={0.65} feel="wow" look={[0.8, 0]} L={[-130, -260]} lh="fist" lr={-160} Rr={[150, -350]} rh="fist" hold={<Lantern x={156} y={-344} s={1.05} f={f} />} /><Person who="chutki" x={690} y={1022} s={0.78} f={f} turn={0.6} feel="happy" L={[-84, -350]} Rr={[92, -350]} lr={-6} rr={10} /></Cam></S>); };
// 7. Dadi plays the witch herself, the owl behind her
const Ghost: V = ({f, sc}) => {
  const m = wd(sc, 'मैं', 1, 0.2), n = wd(sc, 'नहीं', 1, 0.5), c = wd(sc, 'चप्पल', 1, 0.9), run = Math.sin(f * (f > c ? 0.9 : 0.6)) * (f > c ? 1.6 : 0.6);
  return (
    <S><Cam f={f} keys={[[0, 960, 540, 1], [m - 8, 960, 540, 1.03], [m + 14, 960, 300, 1.75], [n - 6, 960, 300, 1.8], [n + 14, 960, 540, 1], [n + 260, 960, 540, 1.05]]}><DaySky hz={760} dawn /><Ground y={790} w={1920} h={1080} c={['#d8c25a', '#a59a48', '#4f6334']} grass={DAWN_LEAF} light="#fff2a8" />
      <Haveli x={960} y={1036} s={1.2} day>
        <g transform="translate(0 -600)">{([-1, 1] as const).map(d => <g key={d} transform={`translate(${d * 24} 40)`}><Wing d={d} under r={-20 + Math.sin(f * 0.3) * 5} s={0.6} /></g>)}</g>
        <g transform="translate(96 -628) rotate(12) scale(.42)"><Cel d="M0,-84 C76,-86 134,-40 132,30 C130,104 70,156 0,160 C-70,156 -130,104 -132,30 C-134,-40 -76,-86 0,-84Z" base="#eab868" shade="#a8692e" /><OwlFace open={1} /></g>
        <Person who="dadi" pale x={0} y={-442} s={0.42} f={f} feel="scared" talk={talk(sc, f)} L={[-210, -480]} Rr={[210, -480]} lr={-34} rr={34} />
      </Haveli>
      <Bricks x={960} y={1050} rows={[5, 4, 2]} s={0.9} />
      <Man x={1330} y={1030 - Math.abs(run) * 16} s={0.78} f={f} turn={0.6} feel="scared" look={[-0.8, -0.6]} stache="big" turban={['#ff8a2e', '#c2481e']} L={[-150, -500]} Rr={[150, -500]} lr={-24} rr={24} lean={10} />
      <Man x={560} y={1036 - Math.abs(run) * 12} s={0.74} f={f} turn={-0.6} feel="scared" look={[0.8, -0.6]} stache="thin" cap="#f4f0f6" wear={['#7fa8d8', '#4a6ea6']} L={[-150, -480]} Rr={[150, -480]} lr={-24} rr={24} lean={-10} />
      <RunDog x={1640} y={1030} s={0.9} f={0} /><RunDog x={270} y={1040} s={0.86} f={0} flip c={['#8d8496', '#574f66']} /></Cam></S>
  );
};
// 8. night roof: somebody with a long tail walks in one slipper
const End: V = ({f, sc}) => {
  const st = Math.sin(f * 0.2), a = wd(sc, 'कोई', 1, 0.2), b = wd(sc, 'कमेंट', 1, 0.45);
  return (
    <S><Cam f={f} keys={[[0, 960, 540, 1], [a - 6, 960, 540, 1.03], [a + 16, 1401, 620, 1.85], [b - 6, 1401, 620, 1.87], [b + 14, 960, 540, 1], [b + 300, 960, 540, 1.04]]}><NightSky f={f} w={1920} hz={800} moon={[1230, 400, 280]} />
      <House x={210} y={890} s={0.62} /><House x={1780} y={900} s={0.66} />
      {/* parapet roof */}
      <Cel d="M-20,776 H1940 V850 H-20Z" base="#c0876e" shade="#6e4460" rw={12} /><path d="M-20,850 H1940 V1100 H-20Z" fill="#5a3d66" stroke={LINE} strokeWidth={6} /><path d={Array.from({length: 26}, (_, i) => `M${20 + i * 76},806 l22,-14 l22,14 l-22,14Z`).join('')} fill="#ffe0b0" opacity={0.7} /><path d="M0,904 H1920 M0,986 H1920" stroke="#432c54" strokeWidth={6} />
      {/* the visitor: long body, longer tail, burning eyes, one red slipper on a front paw */}
      <g transform={`translate(${1230 + st * 5} 776)`} strokeLinejoin="round" strokeLinecap="round">
        <path d={`M-176,-116 C-300,-120 -360,-230 -300,-318 C-270,-360 -210,-350 -204,-306`} stroke={RIM} strokeWidth={50} fill="none" /><path d="M-176,-116 C-300,-120 -360,-230 -300,-318 C-270,-360 -210,-350 -204,-306" stroke="#1d1838" strokeWidth={42} fill="none" />
        {[-150, -96, 96].map((a, i) => <path key={a} d={`M${a},-90 L${a + (i - 1) * 8 + st * 6},-8 h26`} stroke="#1d1838" strokeWidth={32} fill="none" />)}
        <g transform="translate(196 -14) rotate(96) scale(.9)"><Chappal x={0} y={0} /></g><path d="M140,-96 L176,-30" stroke="#1d1838" strokeWidth={32} />
        <Cel d="M-196,-132 C-170,-190 60,-196 140,-172 C176,-150 176,-84 130,-70 C40,-56 -120,-56 -180,-74 C-204,-90 -206,-112 -196,-132Z" base="#241d45" shade="#120e26" rw={16} />
        <Cel d="M112,-160 L122,-226 L156,-206 C176,-212 196,-208 210,-198 L240,-212 L238,-160 C262,-136 270,-116 256,-104 C226,-84 150,-84 124,-106 C106,-122 104,-144 112,-160Z" base="#241d45" shade="#120e26" rw={14} />
        <Glow x={184} y={-146} r={110} c="#ffe27a" o={0.6} />{[158, 214].map((a, i) => <ellipse key={a} cx={a} cy={-148} rx={13} ry={10} fill="#fff06a" transform={`rotate(${i ? -14 : 14} ${a} -148)`} />)}
      </g>
      <Glow x={440} y={900} r={420} o={0.4} />
      <Person who="gopu" x={250} y={1036} s={0.7} f={f} turn={0.7} pitch={0.3} feel="scared" look={[0.9, -0.4]} L={[-70, -350]} Rr={[74, -350]} lr={8} rr={-8} /><Person who="dadi" x={450} y={1044} s={0.78} f={f} turn={0.7} pitch={0.3} feel="cross" look={[0.9, -0.4]} Rr={[196, -430]} rh="point" rr={62} L={[-120, -260]} lh="fist" lr={-160} /><Person who="chutki" x={650} y={1040} s={0.68} f={f} turn={0.7} pitch={0.4} feel="wow" look={[0.9, -0.5]} L={[-70, -190]} Rr={[74, -340]} />
      <Fireflies f={f} n={8} box={[60, 500, 1800, 300]} /></Cam></S>
  );
};
export const HAVELI_VISUALS: Record<string, V> = {...HAVELI_A, ...HAVELI_B, hv_hook: Hook, hv_mukhiya: Mukhiya, hv_bones: Bones, hv_fly: Fly, hv_open: Open, hv_reveal: Reveal, hv_dadi_ghost: Ghost, hv_end: End};

// thumbnail: the white face big in the window, ringed; the two bravest people below it
export const HaveliThumb: React.FC<LongThumbProps> = ({top = '', big = ''}) => (
  <AbsoluteFill><svg width={1280} height={720} viewBox="0 0 1920 1080"><NightSky f={0} w={1920} hz={800} moon={[330, 420, 190]} /><Ground y={860} w={1920} h={1080} />
    <Haveli x={1440} y={1500} s={1.62}><Glow x={0} y={-550} r={260} c="#e6f2ff" o={0.9} /><g transform="translate(0 -566) scale(1.08) rotate(-5)"><OwlFace ghost /></g></Haveli>
    <circle cx={1440} cy={600} r={262} fill="none" stroke={LINE} strokeWidth={34} /><circle cx={1440} cy={600} r={262} fill="none" stroke="#ff2f3f" strokeWidth={20} />
    <Glow x={560} y={850} r={560} o={0.7} />
    <Person who="gopu" x={250} y={1140} s={1.16} f={0} blink={0} turn={0.6} pitch={0.4} feel="scared" talk={1} look={[0.8, -0.6]} L={[-140, -420]} Rr={[128, -420]} lr={-20} rr={20} />
    <Person who="dadi" x={680} y={1150} s={1.26} f={0} blink={0} turn={0.6} pitch={0.4} feel="scared" talk={0.9} look={[0.8, -0.6]} L={[-130, -260]} lh="fist" lr={-160} Rr={[176, -380]} rh="fist" rr={20} hold={<Lantern x={182} y={-376} s={1.25} f={0} />} />
    {[[top, 170, 104, '#fff'], [big, 318, 158, '#ffe23d']].map(([t, y, z, c]: any) => <text key={t} x={60} y={y} fontFamily={TITLE_FONT} fontWeight={800} fontSize={z} fill={c} stroke="#1a0c24" strokeWidth={z * 0.19} strokeLinejoin="round" style={{paintOrder: 'stroke fill'}}>{t}</text>)}</svg></AbsoluteFill>
);
