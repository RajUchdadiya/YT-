import React from 'react';
import {Cel, Fireflies, Ground, House, LINE, NearLeaves, NightSky, Person} from '../parts/GaonArt';
import {Glow, Lantern, Man, RunDog} from './HaveliArt';
import {bl, Cam, Dust, ip, S, shk, talk, V, Village, wd, Word} from './HaveliProps';
import {Balti, Bare, Bhoosa, Billi, Chhat, Civet, CivetBaby, Joota, Kothri, Kuan, Kudal, Mashaal, PawPrint, Slip, SolePrint, Thali, Visitor} from './ChhatArt';
import {CHHAT_A} from './ChhatA';
import {CHHAT_B} from './ChhatB';
import {CHHAT_C} from './ChhatC';
import {CHHAT_D} from './ChhatD';

// Scenes of "Raat Ko Chhat Par Kaun Chalta Hai?" (gaon episode 2). First the 8 approval stills, one per section.
const MUK = {turban: ['#ff8a2e', '#c2481e'] as [string, string], stache: 'big' as const};
const NAI = {cap: '#f4f0f6', stache: 'thin' as const, wear: ['#7fa8d8', '#4a6ea6'] as [string, string]};
const HAL = {cap: '#ffffff', stache: 'big' as const, wear: ['#f0b0c0', '#b06a88'] as [string, string]};
const DUD = {turban: ['#ffcf3f', '#c98a1e'] as [string, string], stache: 'thin' as const, wear: ['#c9e0a8', '#86a066'] as [string, string]};
const RED: [string, string, string] = ['#e8343e', '#8f1a3a', '#ffd35a'];

// 1. hook: the shadow in front of the moon, one red slipper shining
const Hook: V = ({f, sc}) => { const b = wd(sc, 'चप्पल', 1, 0.6), c = wd(sc, 'एक', 1, 0.95), st = Math.sin(f * 0.2) * 8; return (
  <S><Cam f={f} keys={[[0, 960, 540, 1], [b - 4, 960, 540, 1.05], [b + 12, 1260, 740, 1.7], [c + 6, 1260, 740, 1.75], [c + 24, 960, 540, 1.04]]}>
    <Chhat f={f} top={850} moon={[960, 480, 380]}>
      <Glow x={1258} y={836} r={230} c="#ff5a3a" o={0.75} /><Visitor x={950 + st} y={850} s={1.6} f={f} />
      <Fireflies f={f} n={9} box={[60, 560, 1800, 260]} /></Chhat><NearLeaves f={f} top W={1920} H={1080} /></Cam></S>); };

// 2. morning: a whole line of villagers with one bare foot each
const Can: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round"><path d="M-30,-104 C-30,-150 30,-150 30,-104" stroke={LINE} strokeWidth={9} fill="none" /><Cel d="M-24,-116 H24 V-92 C52,-84 54,-60 52,0 H-52 C-54,-60 -52,-84 -24,-92Z" base="#d3ddec" shade="#7c8cb0" lw={5} rw={10} /><path d="M-28,-118 H28" stroke={LINE} strokeWidth={13} strokeLinecap="round" /></g>;
const Line: V = ({f, sc}) => { const n = wd(sc, 'नाई', 1, 0.7), hop = Math.abs(Math.sin(f * 0.22)) * 46, y = 1000, s = 0.98; return (
  <S><Cam f={f} keys={[[0, 700, 600, 1.25], [n - 8, 1000, 590, 1.18], [n + 10, 960, 540, 1], [n + 400, 960, 540, 1.04]]}>
    <Village hz={640} houses={[[150, 850, 1.35], [1790, 800, 1.1]]} />
    <Person who="dadi" x={235} y={y - 20} s={0.94} f={f} turn={0.7} feel="wow" look={[0.9, 0.5]} L={[-120, -200]} Rr={[70, -330]} rr={-6} />
    <Man x={640} y={y} s={s} f={f} turn={-0.4} feel="cross" look={[-0.8, 0]} {...MUK} L={[-150, -230]} lr={-150} Rr={[110, -190]} rh="fist" />
    <Balti x={640 + 42 * s} y={y + 14} s={0.8} />
    <Man x={985} y={y} s={s * 0.97} f={f + 20} turn={-0.4} feel="scared" look={[-0.8, 0.5]} {...HAL} L={[-96, -330]} Rr={[96, -330]} lr={-10} rr={10} /><Bare x={985} y={y} s={s * 0.97} />
    <Man x={1320} y={y} s={s * 0.96} f={f + 45} turn={-0.4} feel="wow" look={[-0.8, 0.5]} {...DUD} L={[-104, -160]} Rr={[118, -165]} rh="fist" /><Bare x={1320} y={y} s={s * 0.96} /><Can x={1320 + 118 * 0.94} y={y - 40} s={0.95} />
    <ellipse cx={1660} cy={y + 4} rx={110 - hop * 0.6} ry={16} fill="#4a2a30" opacity={0.4} /><path d={`M1570,${y + 4} l-34,-20 M1562,${y + 26} l-42,0 M1750,${y + 4} l34,-20 M1758,${y + 26} l42,0`} stroke="#fff6dc" strokeWidth={9} strokeLinecap="round" />
    <Man x={1660} y={y - 26 - hop} s={s * 0.95} f={f + 70} air turn={-0.3} feel="scared" look={[-0.6, 0.6]} {...NAI} L={[-160, -400]} Rr={[160, -400]} lr={-40} rr={40} lean={5} /><Bare x={1663} y={y - 26 - hop} s={s * 0.95} />
  </Cam></S>); };

// 3. the string on Dadi's toe goes tight and pulls her through the flour
const Drag: V = ({f, sc}) => { const t = talk(sc, f), j = Math.sin(f * 0.9) * 6, slide = ip(f, [0, sc.dur * 30], [-40, 60]), X = 1230 + slide, Y = 868, kid = Math.sin(f * 0.5) * 3; return (
  <S><Cam f={f} keys={[[0, 960, 640, 1.12], [sc.dur * 30, 960, 540, 1]]}>
    <Chhat f={f} top={470} moon={[1480, 250, 130]} houses={false} flour={[960, 850, 860, 170]}>
      <path d={`M${X - 560},${Y - 70} C${X - 700},${Y - 40} 260,${Y - 30} 120,${Y + 10} L120,${Y + 90} C300,${Y + 110} ${X - 700},${Y + 90} ${X - 500},${Y + 60}Z`} fill="#6d4e7c" opacity={0.75} />
      {/* string to the far edge */}
      <path d={`M${X + 104},${Y - 80 + j} L1930,${640 + j}`} stroke={LINE} strokeWidth={13} /><path d={`M${X + 104},${Y - 80 + j} L1930,${640 + j}`} stroke="#ffd35a" strokeWidth={7} />
      <Person who="gopu" x={365} y={960} s={0.94} f={f} turn={0.7} feel="scared" look={[0.9, 0.3]} lean={-15 + kid} L={[104, -196]} Rr={[190, -196]} lh="fist" rh="fist" lr={70} rr={70} step={0.7} />
      <Person who="chutki" x={600} y={1036} s={0.94} f={f} turn={0.7} feel="cross" look={[0.9, 0.2]} lean={-13 - kid} L={[92, -196]} Rr={[176, -196]} lh="fist" rh="fist" lr={70} rr={70} step={0.7} />
      {/* her pallu, stretched */}
      <Cel d={`M${X - 400},${Y - 70 + j} C${X - 520},${Y - 120} ${X - 560},${Y - 30} 700,${842 + j} L480,${800} L472,${836} L694,${884 + j} C${X - 540},${Y + 40} ${X - 460},${Y + 60} ${X - 380},${Y + 30}Z`} base="#a31f4a" shade="#651338" rw={10}><path d={`M480,${806} L698,${848 + j}`} stroke="#f3b63a" strokeWidth={12} /></Cel>
      <g transform={`translate(${X} ${Y + j * 0.5}) rotate(-80) scale(1.02)`}><Person who="dadi" x={0} y={0} air f={f} turn={0.3} feel="scared" look={[0.8, 0.6]} talk={t} L={[-190, -420]} Rr={[196, -440]} lr={-50} rr={50} /></g>
      <g transform={`translate(${X + 4} ${Y - 26 + j * 0.5})`} strokeLinejoin="round" strokeLinecap="round"><Cel d="M-14,-26 C20,-34 52,-40 74,-74 C84,-90 108,-82 104,-60 C104,-20 92,18 60,28 C30,36 0,30 -14,26Z" base="#f0b483" shade="#c67a5c" lw={5} rw={8} /><path d="M104,-46 q14,4 6,16 M102,-26 q14,4 4,16 M96,-8 q12,6 0,14" stroke={LINE} strokeWidth={5} fill="#f0b483" /><path d="M72,-62 L106,-50" stroke={LINE} strokeWidth={15} /><path d="M72,-62 L106,-50" stroke="#ffd35a" strokeWidth={8} /></g>
      {Array.from({length: 13}, (_, i) => { const p = (f * 0.05 + i / 13) % 1; return <circle key={i} cx={X - 60 - p * 640 - (i % 3) * 30} cy={Y + 84 - (i % 4) * 22 - p * 30} r={(1 - p) * 40 + 10} fill="#fffdf6" opacity={0.9 - p * 0.7} />; })}
      <path d={`M1500,760 h150 M1560,960 h190 M1430,1020 h130`} stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.7} />
    </Chhat></Cam></S>); };

// 4. the treasure: twelve shoes on the straw, and the thief asleep in the middle
const SHOES: [number, number, number, [string, string, string] | 0][] = [[610, 880, -24, ['#3f8fe0', '#23508f', '#fff']], [590, 1010, 24, ['#ffbe3d', '#b8701e', '#7a2a4a']], [725, 955, 8, 0], [790, 880, -12, ['#4fb56a', '#256e48', '#ffe9a0']], [850, 1005, 34, ['#f07ab0', '#9a3a72', '#fff']], [960, 940, 4, RED], [1070, 1005, -30, ['#8a6ad8', '#4a368c', '#ffe08a']], [1140, 895, 14, ['#c8d2e4', '#6c7898', '#e8343e']], [1210, 990, 0, 0], [1290, 880, 34, ['#5fc8d0', '#2a7a88', '#fff']], [1340, 1005, -14, ['#ff8a3a', '#a8461e', '#fff']], [1430, 915, 12, ['#a86a3a', '#5e3426', '#ffe08a']]];
const Hoard: V = ({f, sc}) => { const b = wd(sc, 'बिल्ली', 1, 0.7), z = (f * 0.012) % 1; return (
  <S><Cam f={f} keys={[[0, 960, 540, 1], [b - 34, 960, 540, 1], [b - 14, 1030, 740, 1.82], [sc.dur * 30, 1030, 720, 1.9]]}>
    <Kothri win={1330}><Glow x={330} y={620} r={620} o={0.5} />
      <Bhoosa x={960} y={1050} w={800} h={420} /><Billi x={965} y={790} s={1.16} f={f} />
      {SHOES.map(([a, c, r, k], i) => k ? <Slip key={i} x={a} y={c} r={r} s={i === 5 ? 1.05 : 0.95} c={k} /> : <Joota key={i} x={a} y={c} r={r} s={0.95} />)}
      {[0, 1, 2].map(i => { const p = (z + i / 3) % 1; return <g key={i} opacity={1 - p * p}><Word x={740 - p * 70} y={590 - p * 190} t="Z" size={54 + p * 50} c="#fff" /></g>; })}
      <Person who="gopu" x={225} y={950} s={0.92} f={f} turn={0.7} feel="wow" look={[0.9, 0.2]} L={[-60, -340]} Rr={[84, -350]} lr={8} rr={-8} /><Person who="chutki" x={425} y={1040} s={0.86} f={f} turn={0.6} feel="happy" look={[0.9, 0]} L={[-70, -190]} Rr={[176, -300]} rh="point" rr={70} />
      <Person who="dadi" x={1690} y={1040} s={0.98} f={f} turn={-0.7} feel="wow" look={[-0.9, 0.2]} L={[-150, -290]} lh="fist" lr={-170} Rr={[90, -340]} rr={-6} hold={<Lantern x={-156} y={-282} s={1.15} f={f} />} />
      <Dust f={f} n={36} c="#fff2c8" /></Kothri></Cam></S>); };

// 5. two trails in the flour: round paws, and little soles with five toes
const Prints: V = ({f, sc}) => { const n = wd(sc, 'इंसान', 1, 0.4), sol: [number, number, number][] = [[1520, 990, 1.2], [1350, 920, 1.06], [1410, 846, 0.94], [1262, 800, 0.82], [1312, 748, 0.72], [1190, 716, 0.62]], cat: [number, number, number][] = [[330, 1010, 1.5], [500, 950, 1.34], [470, 868, 1.16], [640, 812, 1.04], [620, 752, 0.88], [760, 708, 0.76]]; return (
  <S><Cam f={f} keys={[[0, 800, 570, 1.15], [n - 14, 810, 570, 1.15], [n + 14, 1110, 570, 1.15], [sc.dur * 30 - 76, 1110, 570, 1.16], [sc.dur * 30 - 36, 960, 540, 1]]}>
    <Chhat f={f} top={330} moon={[1690, 180, 110]} houses={false} flour={[960, 850, 930, 250]}>
      <Glow x={960} y={760} r={760} c="#ffd27a" o={0.55} />
      <Person who="gopu" x={400} y={618} s={0.86} f={f} turn={0.4} pitch={-0.7} feel="scared" look={[0.5, 0.9]} L={[-70, -350]} Rr={[74, -350]} lr={8} rr={-8} />
      <Person who="chutki" x={1000} y={690} s={0.88} f={f} turn={0.3} pitch={-0.7} feel="wow" look={[0.5, 0.9]} lean={6} L={[-120, -190]} lh="fist" lr={-160} Rr={[136, -120]} rh="point" rr={140} hold={<Lantern x={-124} y={-182} s={1.1} f={f} />} />
      <Man x={1450} y={616} s={0.84} f={f} turn={-0.5} pitch={-0.6} feel="scared" look={[-0.5, 0.9]} {...NAI} L={[-86, -330]} Rr={[86, -330]} lr={-10} rr={10} />
      {cat.map(([a, c, k], i) => <PawPrint key={i} x={a} y={c} s={k} r={42} />)}{sol.map(([a, c, k], i) => <SolePrint key={i} x={a} y={c} s={k} r={-32} m={i % 2 === 1} />)}
    </Chhat></Cam></S>); };

// 6. the real "ghost": a palm civet mother and her three kittens
const Maa: V = ({f, sc}) => { const a = wd(sc, 'जानवर', 1, 0.45), b = wd(sc, 'पीछे', 1, 0.7), lit = ip(f, [6, 46], [0, 1]); return (
  <S><Cam f={f} keys={[[0, 960, 540, 1], [a - 10, 980, 540, 1.05], [b - 10, 980, 540, 1.06], [b + 14, 1180, 665, 1.3], [sc.dur * 30 - 60, 1180, 665, 1.33], [sc.dur * 30 - 30, 960, 540, 1]]}>
    <Kothri win={1640}><Glow x={420} y={600} r={900} o={0.55 + lit * 0.15} />
      <Bhoosa x={1010} y={1070} w={760} h={250} />
      <CivetBaby x={660} y={905} s={1.12} f={f} look={[-0.6, -0.1]} tilt={-7} flip /><CivetBaby x={1600} y={960} s={1.06} f={f + 30} look={[-0.8, 0]} tilt={6} />
      <Civet x={1000} y={930} s={1.28} f={f} look={[-0.7, 0]} tilt={-2} /><CivetBaby x={1185} y={985} s={1.08} f={f + 60} look={[-0.8, -0.2]} tilt={9} />
      <rect width={1920} height={1080} fill="#0a0a2c" opacity={(1 - lit) * 0.86} />
      <Person who="dadi" x={245} y={1040} s={0.98} f={f} turn={0.7} feel="wow" look={[0.9, 0]} L={[-104, -330]} lr={8} Rr={[150, -300]} rh="fist" rr={170} hold={<Lantern x={156} y={-292} s={1.2} f={f} />} />
      <Dust f={f} n={30} c="#fff2c8" /></Kothri></Cam></S>); };

// 7. "MUFT!": spades down, plates up
const Feast: V = ({f, sc}) => { const k = wd(sc, 'नीचे', 1, 0.3), sh = shk(f, k, 14, 16), drop = ip(f, [k - 8, k], [0, 1]), up = ip(f, [k + 6, k + 16], [0, 1]), M: [number, number, any, number][] = [[430, 0.88, HAL, 0], [695, 0.92, MUK, 20], [960, 0.88, DUD, 44], [1225, 0.9, NAI, 66], [1490, 0.9, {turban: ['#e8505a', '#96283c'], stache: 'big', wear: ['#f4ead2', '#b9a58e']}, 88]]; return (
  <S dy={sh}><Cam f={f} keys={[[0, 960, 540, 1.01], [k + 4, 960, 540, 1.03], [k + 26, 960, 540, 1], [k + 400, 960, 540, 1.04]]}>
    <NightSky f={f} w={1920} hz={620} moon={[1500, 210, 120]} /><Ground y={640} w={1920} h={1080} />
    {/* Dadi on her flat roof, arms wide */}
    <g><path d="M560,860 V390 H1360 V860Z" fill="#c98a62" stroke={LINE} strokeWidth={7} /><path d="M930,860 V560 Q990,520 1050,560 V860Z" fill="#ffd36a" stroke={LINE} strokeWidth={7} /><Person who="dadi" x={960} y={386} s={0.55} f={f} feel="happy" talk={0} L={[-240, -400]} Rr={[240, -400]} lr={-55} rr={55} /><Cel d="M530,336 H1390 V398 H530Z" base="#c0876e" shade="#6e4460" /><path d={Array.from({length: 11}, (_, i) => `M${552 + i * 76},366 l20,-13 l20,13 l-20,13Z`).join('')} fill="#ffe0b0" opacity={0.8} /></g>
    <Glow x={990} y={640} r={420} o={0.5} />
    {M.map(([x, s, w, o], i) => { const j = Math.sin(f * 0.3 + i) * 8, hy = -520 - j, q = up * -290 - 230; return <g key={i}><Man x={x} y={970} s={s} f={f + o} turn={(i - 2) * -0.15} pitch={0.3} feel="happy" {...w} L={[-92, q - j]} Rr={[92, q - j]} lr={-8} rr={8} />{up > 0 && <Thali x={x} y={970 + (hy - 36) * s} s={1.18 * up} />}</g>; })}
    {/* everything they came with, on the ground */}
    {[[330, 1022, -92], [610, 1030, -88], [900, 1022, -93], [1180, 1030, -88]].map(([x, y, r], i) => <Kudal key={i} x={x} y={y - (1 - drop) * 320} r={r + (1 - drop) * 80} s={0.66} />)}
    <Mashaal x={1470} y={1024 - (1 - drop) * 320} r={86} s={0.62} f={f} />
    <RunDog x={1735} y={985} s={0.82} f={0} flip /><Thali x={1613} y={855} s={0.6} r={-8} /><RunDog x={180} y={985} s={0.8} f={0} c={['#8d8496', '#574f66']} /><Thali x={298} y={857} s={0.6} r={8} />
  </Cam></S>); };

// 8. cliffhanger: the dry well, two small eyes and one black feather
const Pankh: React.FC<{x: number; y: number; r: number; s?: number}> = ({x, y, r, s = 1}) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><Glow x={0} y={0} r={150} c="#a9dcff" o={0.55} /><Cel d="M0,96 C-10,60 -44,30 -36,-30 C-30,-80 0,-110 14,-116 C40,-80 44,-10 30,30 C22,56 8,70 0,96Z" base="#3a3468" shade="#17132e" lw={5} rw={12} dx={8}><path d="M-44,8 L2,30 M-40,-26 L6,-2 M-26,-62 L10,-36 M40,-40 L10,-14 M40,-4 L6,22" stroke="#7f8ae0" strokeWidth={4} opacity={0.8} /></Cel><path d="M0,130 C-2,60 6,-40 14,-108" stroke="#cfe0ff" strokeWidth={6} fill="none" strokeLinecap="round" /></g>;
const Well: V = ({f, sc}) => { const a = wd(sc, 'जानवर', 1, 0.5), t = sc.dur * 30, u = ip(f, [a - 30, t], [0, 1]); return (
  <S><Cam f={f} keys={[[0, 960, 540, 1], [16, 960, 540, 1], [50, 1330, 640, 1.72], [a + 50, 1330, 630, 1.8], [t - 36, 960, 540, 1]]}>
    <NightSky f={f} w={1920} hz={690} moon={[1500, 270, 170]} /><House x={300} y={770} s={0.86} /><Ground y={700} w={1920} h={1080} />
    <path d="M850,700 V250 M1570,700 V250" stroke={LINE} strokeWidth={42} strokeLinecap="round" /><path d="M850,700 V250 M1570,700 V250" stroke="#8a5a44" strokeWidth={30} strokeLinecap="round" /><path d="M800,268 H1620" stroke={LINE} strokeWidth={40} strokeLinecap="round" /><path d="M800,268 H1620" stroke="#a8704e" strokeWidth={28} strokeLinecap="round" /><path d="M1370,280 C1364,330 1380,360 1370,410 l-14,22 M1370,410 l2,28 M1370,410 l16,20" stroke="#e0c08a" strokeWidth={9} strokeLinecap="round" fill="none" />
    <Kuan x={1210} y={765} s={0.96}><Glow x={-60} y={14} r={170} c="#ffe27a" o={0.45} />{bl(f, 20) ? null : [-1, 1].map(d => <g key={d}><ellipse cx={-60 + d * 34} cy={12} rx={21} ry={19} fill="#fff06a" /><ellipse cx={-60 + d * 34 - 4} cy={12} rx={9} ry={13} fill="#160810" /><circle cx={-60 + d * 34 + 3} cy={5} r={5} fill="#fff" /></g>)}</Kuan>
    <Pankh x={1230 + Math.sin(f * 0.07) * 46} y={600 - u * 90} r={Math.sin(f * 0.07) * 22 + 14} s={0.98} />
    <Glow x={470} y={800} r={420} o={0.4} />
    <Person who="gopu" x={190} y={1016} s={0.9} f={f} turn={0.7} feel="scared" look={[0.9, -0.2]} L={[-66, -350]} Rr={[74, -350]} lr={8} rr={-8} /><Person who="dadi" x={435} y={1030} s={0.98} f={f} turn={0.7} feel="wow" look={[0.9, -0.2]} L={[-120, -260]} lh="fist" lr={-160} Rr={[150, -290]} rh="fist" rr={170} hold={<Lantern x={156} y={-282} s={1.15} f={f} />} /><Person who="chutki" x={700} y={1034} s={0.86} f={f} turn={0.7} feel="wow" look={[0.9, -0.2]} L={[-70, -190]} Rr={[74, -340]} />
    <Fireflies f={f} n={10} box={[60, 460, 1800, 360]} /></Cam></S>); };

export const CHHAT_VISUALS: Record<string, V> = {...CHHAT_A, ...CHHAT_B, ...CHHAT_C, ...CHHAT_D, ck_1_1: Hook, ck_2_3: Line, ck_3_9: Drag, ck_4_4: Hoard, ck_5_3: Prints, ck_6_3: Maa, ck_7_7: Feast, ck_8_8: Well};
