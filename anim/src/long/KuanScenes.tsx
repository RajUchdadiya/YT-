import React from 'react';
import {Cel, Fireflies, Foliage, Ground, House, LINE, NearLeaves, NightSky, Person} from '../parts/GaonArt';
import {Glow, Lantern, Man} from './HaveliArt';
import {bl, Bubble, Cam, DAY_G, DaySky, Dust, Garland, ip, Laddoo, Lathi, pop, Rings, S, shk, talk, V, Village, wd, Word} from './HaveliProps';
import {Balti, Thali} from './ChhatArt';
import {Bhaap, DUD, HAL, Jod, KIS, MUK, NAI} from './ChhatProps';
import {Aankhein, ganja, Jeep, KuanSet, Maina, Pinjra, Sarson, Thag, Wig} from './KuanArt';
import {Ped} from './KuanKit';
import {KUAN_A} from './KuanA';
import {KUAN_B} from './KuanB';
import {KUAN_C} from './KuanC';
import {KUAN_D} from './KuanD';

// Scenes of "Kuen Ka Bhoot Laddoo Kyun Maangta Hai?" (gaon long video 2). First the 8 approval stills, one per chapter.

// 1. hook: the dry well talks at midnight and wants a laddoo
const Hook: V = ({f, sc}) => { const b = wd(sc, 'लड्डू', 1, 0.75), e = sc.dur * 30, q = 1 + Math.sin(f * 0.35) * 0.02; return (
  <S><Cam f={f} keys={[[0, 1060, 640, 1.16], [b - 16, 1080, 630, 1.32], [b + 10, 960, 540, 1], [e, 960, 540, 1.04]]}>
    <NightSky f={f} w={1920} hz={690} moon={[1080, 350, 270]} /><Ground y={700} w={1920} h={1080} /><Ped x={1740} y={800} s={1.05} k="kp1" />
    <House x={235} y={850} s={1.22} />
    <KuanSet x={1090} y={750} s={0.92}><Aankhein x={0} y={4} s={1.4} blink={bl(f, 50)} look={[-0.2, -0.3]} /></KuanSet>
    <Rings x={1090} y={740} f={f} r={300} c="#ffe9a8" n={3} o={0.55} />
    {f >= b - 6 && <g transform={`translate(1480 250) scale(${pop(f, b - 6) * q}) translate(-1480 -250)`}><Bubble x={1480} y={250} rx={235} ry={160} to={[1190, 690]}><Thali x={1440} y={318} s={1.5} />{[[-74, 0], [-26, 4], [24, 4], [70, 0], [-50, -42], [-2, -42], [46, -42], [-26, -84], [22, -84]].map(([a, b], i) => <Laddoo key={i} x={1440 + a} y={302 + b} r={28} />)}<Word x={1624} y={300} t="?" size={170} c="#ff5a6a" /></Bubble></g>}
    <Glow x={420} y={880} r={360} o={0.45} />
    <Person who="gopu" x={ip(f, [b - 14, b + 10], [-180, 290])} step={f < b + 10 && f > b - 16 ? Math.sin(f * 0.8) : 0} y={1000} s={0.94} f={f} turn={0.7} feel="scared" look={[0.9, -0.1]} L={[-70, -350]} Rr={[74, -350]} lr={8} rr={-8} /><Person who="dadi" x={535} y={1008} s={0.97} f={f} turn={0.7} feel="wow" look={[0.9, -0.1]} L={[-118, -260]} lh="fist" lr={-160} Rr={[150, -290]} rh="fist" rr={170} hold={<Lantern x={156} y={-282} s={1.15} f={f} />} />
    <Fireflies f={f} n={9} box={[60, 480, 1800, 320]} /></Cam><NearLeaves f={f} W={1920} H={1080} /></S>); };

// 2. the sweet-seller turns the haunted well into a shrine with an entry fee
const Baba: V = ({f, sc}) => { const a = wd(sc, 'माला', 1, 0.3), g = wd(sc, 'अगरबत्ती', 1, 0.45), b = wd(sc, 'बोर्ड', 1, 0.55), L: [number, number, any, number][] = [[1450, 0.76, KIS, 0], [1605, 0.8, DUD, 30], [1755, 0.84, NAI, 60]]; return (
  <S><Cam f={f} keys={[[0, 960, 540, 1], [a, 960, 560, 1.05], [b + 20, 960, 550, 1.03], [sc.dur * 30, 960, 540, 1]]}>
    <Village hz={600} houses={[[200, 760, 1.05], [1700, 720, 0.9]]} />
    <KuanSet x={975} y={700} s={0.9} rope={false} back={f >= b ? <g transform={`translate(0 -268) scale(${pop(f, b)})`}><path d="M-210,-190 V-110 M210,-190 V-110" stroke={LINE} strokeWidth={10} /><Cel d="M-330,-112 H330 V96 H-330Z" base="#c98a50" shade="#7a4a2a" rw={14}><path d="M-320,-44 H320 M-320,30 H320" stroke="#a86a3a" strokeWidth={7} /></Cel><Word x={0} y={-22} t="Kuen Wale Baba" size={78} /><Word x={0} y={64} t="Laddoo Lao, Jawab Pao" size={50} c="#fff" /></g> : undefined}><Aankhein x={0} y={6} s={0.8} blink={bl(f, 20)} look={[0, -0.4]} /></KuanSet>
    {f >= a && <g transform={`translate(0 ${(1 - pop(f, a)) * -60})`}><Garland x={975} y={740} w={612} n={17} f={f} /></g>}
    {f >= g && [760, 1190].map((x, i) => <g key={x}><path d={`M${x - 18},790 L${x - 30},690 M${x},790 V676 M${x + 18},790 L${x + 30},690`} stroke={LINE} strokeWidth={8} strokeLinecap="round" /><circle cx={x} cy={674} r={7} fill="#ff6a2a" /><Bhaap x={x} y={664} f={f + i * 30} s={0.5} /></g>)}
    {L.map(([x, s, w, o], i) => <g key={i}><Man x={x} y={905 + i * 52} s={s} f={f + o} turn={-0.6} feel={i === 1 ? 'scared' : 'wow'} look={[-0.9, 0]} {...w} L={[-38, -262]} Rr={[4, -262]} lh="fist" rh="fist" /><Jod x={x - 16 * s} y={905 + i * 52 - 268 * s} s={s * 1.15} /></g>)}
    <Man x={500} y={990} s={0.98} f={f} turn={0.45} feel="happy" {...HAL} L={[-150, -250]} lh="fist" lr={-150} Rr={[170, -250]} rr={90} talk={0} /><g transform="translate(690 734)"><Thali x={0} y={0} s={1.25} />{[[-62, -18], [-20, -14], [24, -14], [64, -18], [-40, -56], [2, -54], [44, -56], [-18, -92], [24, -92], [2, -126]].map(([x, y], i) => <Laddoo key={i} x={x} y={y} r={27} />)}</g>
    <Person who="dadi" x={232} y={1020} s={0.92} f={f} turn={0.7} feel="cross" look={[0.9, 0.2]} L={[-120, -200]} lh="fist" Rr={[128, -210]} rh="fist" />
  </Cam></S>); };

// 3. the laddoo war
const Yudh: V = ({f, sc}) => { const a = wd(sc, 'दूधवाले', 1, 0.35), t = f - a, sh = shk(f, a + 8, 10, 16); const fly: [number, number, number, number, number][] = [[560, 430, 44, -18, 0], [1030, 380, 44, 8, 1], [1470, 250, 46, -12, 2], [1015, 690, 40, 10, 3], [1435, 700, 44, -12, 4], [500, 210, 40, 10, 5]]; return (
  <S dy={sh}><Cam f={f} keys={[[0, 960, 560, 1.1], [a, 960, 540, 1], [sc.dur * 30, 960, 540, 1.05]]}>
    <Village hz={620} houses={[[960, 740, 0.85], [1760, 760, 1.05], [140, 760, 1.0]]} />
    <Man x={330} y={985} s={1.04} f={f} turn={0.5} feel="cross" look={[0.8, 0]} {...DUD} L={[-170, -420]} lh="fist" lr={-30} Rr={[150, -250]} rh="fist" rr={60} lean={-7} /><Laddoo x={153} y={535} r={40} />
    <Man x={800} y={940} s={0.98} f={f + 20} turn={-0.4} feel="scared" look={[-0.8, -0.3]} {...HAL} L={[-120, -470]} Rr={[150, -400]} lr={-20} rr={30} rh="fist" lean={8} step={0.5} />
    <Man x={1210} y={965} s={1.0} f={f + 50} turn={-0.4} feel="happy" {...NAI} L={[-130, -360]} Rr={[168, -430]} lr={-20} rr={26} rh="fist" lean={-5} /><Laddoo x={1385} y={514} r={40} />
    <Man x={1650} y={1000} s={1.04} f={f + 70} turn={-0.5} feel="scared" look={[-0.8, -0.4]} {...MUK} L={[-96, -520]} Rr={[96, -520]} lr={10} rr={-10} />
    {/* hit: a laddoo bounces off the sweet-seller's cap */}
    <g transform="translate(800 400)"><path d="M0,-70 L18,-24 L66,-34 L34,4 L70,40 L20,32 L0,78 L-20,32 L-70,40 L-34,4 L-66,-34 L-18,-24Z" fill="#ffe23d" stroke={LINE} strokeWidth={6} strokeLinejoin="round" /></g><Laddoo x={752} y={352} r={44} /><Word x={790} y={272} t="THAK!" size={96} r={-6} />
    {fly.map(([x, y, r, dx, i]) => { const p = ((t * 0.02 + i * 0.17) % 1) - 0.5, X = x + dx * p * 14, Y = y + p * p * 160; return <g key={i}><path d={`M${X - dx * 3.4},${Y + 10} L${X - dx * 1.6},${Y + 4} M${X - dx * 3},${Y - 20} L${X - dx * 1.6},${Y - 12}`} stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.85} /><Laddoo x={X} y={Y} r={r} /></g>; })}
    {[[540, 985], [1005, 1000], [1440, 990], [640, 1012]].map(([x, y], i) => <Laddoo key={i} x={x} y={y} r={26} />)}
  </Cam></S>); };

// 4. the stranger's jeep: empty cages under black cloth
const JeepS: V = ({f, sc}) => { const a = wd(sc, 'पिंजरे', 1, 0.45), c = wd(sc, 'कपड़ा', 1, 0.7), e = sc.dur * 30; return (
  <S><Cam f={f} keys={[[0, 960, 540, 1], [a - 10, 960, 540, 1], [a + 20, 660, 560, 1.45], [c + 30, 650, 560, 1.48], [e, 640, 560, 1.5]]}>
    <DaySky hz={590} dawn /><Ground y={600} w={1920} h={1080} c={['#e6a86a', '#c47e4e', '#7e4a3e']} grass={['#5f5a30', '#8a7a38', '#b89a48', '#f0cf7a']} light="#ffd9a0" /><House x={1770} y={720} s={0.72} night={false} />
    <KuanSet x={1560} y={745} s={0.46} rope={false} />
    <Thag x={1410} y={985} s={0.9} f={f} turn={0.5} feel="brave" mask L={[-110, -170]} lh="fist" Rr={[130, -250]} rh="fist" rr={60} /><g transform="translate(1530 752) rotate(14)">{[0, 1, 2].map(i => <path key={i} d={`M${-34 + i * 5},${-30 - i * 8} h74 v40 h-74Z`} fill={['#7fc08a', '#93d09c', '#a9dfb0'][i]} stroke={LINE} strokeWidth={5} />)}</g>
    <Man x={1712} y={990} s={0.88} f={f + 40} turn={-0.5} feel="happy" {...MUK} L={[-130, -250]} lr={-70} Rr={[110, -180]} />
    <Jeep x={800} y={1005} s={0.95} cargo={<>{[[-385, 1.0, 0.42], [-180, 1.06, 0.16], [20, 0.98, 1]].map(([x, s, k], i) => <Pinjra key={i} x={x} y={-8} s={s * 1.2} cloth={k} f={f} />)}</>} />
    <Person who="chutki" x={215} y={1018} s={0.94} f={f} turn={0.7} feel="wow" look={[0.9, -0.1]} L={[-80, -170]} Rr={[92, -330]} rr={10} />
    <Dust f={f} n={26} c="#ffe0b0" /></Cam></S>); };

// 5. who really ate the laddoos: Dadi behind the well, cheeks full
const gaal = (f: number) => <g strokeLinecap="round" strokeLinejoin="round">{[-1, 1].map(d => <g key={d}><ellipse cx={d * 66 + 8} cy={52} rx={38 + Math.sin(f * 0.5 + d) * 3} ry={33} fill="#f0b483" /><path d={`M${d * 96 + 8},${30} C${d * 116 + 8},52 ${d * 96 + 8},84 ${d * 58 + 8},84`} stroke={LINE} strokeWidth={5} fill="none" /><ellipse cx={d * 72 + 8} cy={54} rx={22} ry={15} fill="#ff6f5e" opacity={0.5} /></g>)}<path d="M-14,66 Q10,54 34,66 Q10,78 -14,66Z" fill="#6e1c2c" stroke={LINE} strokeWidth={4.5} />{[[-12, 84], [34, 80], [14, 92]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={6} fill="#ffc24a" />)}</g>;
const Chor: V = ({f, sc}) => { const b = wd(sc, 'लड्डू', 1, 0.85), e = sc.dur * 30; return (
  <S><Cam f={f} keys={[[0, 1170, 620, 1.58], [b - 24, 1170, 620, 1.63], [b + 4, 960, 540, 1], [e + 60, 960, 540, 1.03]]}>
    <NightSky f={f} w={1920} hz={640} moon={[1560, 220, 130]} /><Ground y={660} w={1920} h={1080} /><House x={230} y={760} s={0.95} />
    <Person who="gopu" x={470} y={905} s={0.84} f={f} turn={-0.5} feel="wow" look={[-0.8, -0.2]} L={[-96, -350]} lr={-20} Rr={[90, -350]} rr={20} talk={0.6} />
    <Bubble x={430} y={250} rx={190} ry={120} to={[470, 540]}><rect x={200} y={100} width={460} height={300} fill="#fff3cf" /><Laddoo x={385} y={264} r={58} /><Word x={510} y={296} t="?" size={130} c="#e8344a" /></Bubble>
    <KuanSet x={910} y={690} s={0.72} />
    <Glow x={1290} y={800} r={430} o={0.55} />
    <Person who="dadi" x={1290} y={1020} s={1.06} f={f} turn={-0.25} feel="wow" look={[-1, -0.1]} over={gaal(f)} L={[-150, -250]} lr={-120} lh="fist" Rr={[120, -360]} rh="fist" rr={0} /><Laddoo x={1417} y={612} r={40} />
    <g transform="translate(1106 840)"><Thali x={0} y={0} s={1.3} />{[[-52, -16], [-8, -14], [38, -14], [-30, -52], [14, -52]].map(([x, y], i) => <Laddoo key={i} x={x} y={y} r={27} />)}</g>
    <Lantern x={1620} y={890} s={1.4} f={f} /><Fireflies f={f} n={8} box={[60, 480, 1800, 260]} /></Cam></S>); };

// 6. the bucket comes up: bald mukhiya, and the "ghost" on the rim with his hair
const Ganja: V = ({f, sc}) => { const a = wd(sc, 'चाँद', 1, 0.3), b = wd(sc, 'चिड़िया', 1, 0.65), e = sc.dur * 30, sh = shk(f, 6, 16, 18); return (
  <S dy={sh}><Cam f={f} keys={[[0, 940, 560, 1.06], [a - 8, 724, 440, 1.5], [b - 16, 724, 440, 1.5], [b + 6, 1210, 490, 1.32], [e - 70, 1210, 500, 1.34], [e - 40, 960, 540, 1]]}>
    <DaySky hz={600} dawn /><Ground y={610} w={1920} h={1080} c={['#e6a86a', '#c47e4e', '#7e4a3e']} grass={['#5f5a30', '#8a7a38', '#b89a48', '#f0cf7a']} light="#ffd9a0" /><House x={170} y={740} s={0.85} night={false} /><House x={1780} y={730} s={0.8} night={false} />
    <KuanSet x={930} y={850} s={1.04} rope={false} />
    <defs><clipPath id="kkg"><rect x={0} y={0} width={1920} height={690} /></clipPath></defs>
    {/* rope, bucket and its passenger */}
    <path d="M912,425 L742,664 M948,425 L1118,664" stroke={LINE} strokeWidth={15} /><path d="M912,425 L742,664 M948,425 L1118,664" stroke="#e0c08a" strokeWidth={8} />
    <g clipPath="url(#kkg)"><Man x={868} y={985} s={1.1} f={f} air turn={0.35} feel="scared" look={[0.9, -0.2]} L={[-160, -400]} Rr={[92, -250]} lr={-30} rr={60} /><g transform={`translate(868 ${985 - 440 * 1.1 - Math.sin(f * 0.13) * 2.5}) scale(1.1)`}>{ganja(f)}</g></g>
    <g transform="translate(930 846) scale(1.08 1.04)"><Cel d="M-172,-170 H172 L128,40 H-128Z" base="#b9c8de" shade="#66789c" rw={16}><path d="M-164,-128 H164 M-142,-20 H142" stroke="#8496b8" strokeWidth={10} /></Cel><path d="M-178,-172 H178" stroke={LINE} strokeWidth={28} strokeLinecap="round" /><path d="M-176,-173 H176" stroke="#dbe5f4" strokeWidth={16} strokeLinecap="round" /></g>
    <Maina x={1092} y={658} s={0.86} f={f} feel="bold" look={[0.5, 0]} open={0} beak={<Wig x={44} y={34} s={0.86} r={8} />} />
    <Person who="dadi" x={320} y={1022} s={0.93} f={f} turn={0.7} feel="wow" look={[0.9, -0.5]} L={[-110, -420]} Rr={[110, -430]} lr={-16} rr={16} /><Person who="gopu" x={1490} y={1008} s={0.92} f={f} turn={-0.6} feel="happy" L={[-70, -230]} Rr={[70, -230]} lr={30} rr={-30} /><Person who="chutki" x={1720} y={1018} s={0.9} f={f} turn={-0.6} feel="wow" look={[-0.9, -0.5]} L={[-70, -350]} lr={6} Rr={[80, -340]} />
    <Dust f={f} n={30} c="#fff0d0" /></Cam></S>); };

// 7. the myna answers in the smuggler's own voice
const Pol: V = ({f, sc}) => { const p = wd(sc, 'पुलिस', 1, 0.5), t = talk(sc, f), e = sc.dur * 30, sl = ip(f, [4, p], [0.35, 1]); return (
  <S><Cam f={f} keys={[[0, 930, 640, 1.52], [p - 10, 930, 640, 1.58], [p + 14, 1170, 560, 1.28], [e - 64, 1170, 560, 1.28], [e - 36, 960, 540, 1]]}>
    <NightSky f={f} w={1920} hz={640} moon={[1660, 190, 110]} /><Ground y={650} w={1920} h={1080} /><House x={260} y={750} s={0.85} />
    <g transform={`translate(${ip(f, [p - 10, p + 10], [560, 0])} 0)`}><Man x={1535} y={905} s={0.78} f={f + 20} turn={-0.6} feel="cross" {...MUK} Rr={[90, -330]} rh="fist" rr={0} /><Man x={1728} y={935} s={0.78} f={f + 50} turn={-0.6} feel="cross" {...HAL} L={[-96, -350]} lh="fist" lr={0} /></g>
    <Glow x={760} y={640} r={720} o={0.5} />
    <Person who="chutki" x={545} y={1016} s={1.02} f={f} turn={0.5} feel="brave" look={[0.8, 0]} L={[-100, -190]} lh="fist" Rr={[246, -232]} rh="fist" rr={90} />
    <Maina x={800} y={766} s={1.0} f={f} feel="bold" open={Math.max(t, 0.55)} wing={0} look={[0.6, 0]} tilt={-4} />
    <Rings x={1066} y={522} f={f} r={260} c="#ff8a7a" n={3} o={0.9} />
    <Thag x={1235} y={1012} s={1.05} f={f} turn={-0.45} feel="scared" look={[-0.9, 0]} slip={sl} L={[-120, -440]} Rr={[140, -440]} lr={-16} rr={20} lean={6} />
    {[0, 1, 2].map(i => <path key={i} d={`M${1362 + i * 32},${480 + i * 46} q-15,25 0,31 q15,-6 0,-31Z`} fill="#c8efff" stroke="#4a90c0" strokeWidth={3} />)}
    <g transform={`translate(${ip(f, [p - 10, p + 10], [-520, 0])} 0)`}><Person who="dadi" x={220} y={1018} s={0.95} f={f} turn={0.7} feel="cross" look={[0.9, 0]} L={[-110, -200]} lh="fist" Rr={[140, -330]} rh="fist" rr={10} hold={<Lathi x={140} y={-330} r={18} l={420} />} />
    <Lantern x={392} y={915} s={1.2} f={f} /></g></Cam></S>); };

// 8. cliffhanger: something cries in the mustard field and comes closer
const Khet: V = ({f, sc}) => { const c = wd(sc, 'सरसों', 1, 0.8), e = sc.dur * 30, g = (v: number): [number, number] => [1130 - v * 330 + Math.sin(v * 5) * 90, 26 + v * 96]; return (
  <S><Cam f={f} keys={[[0, 960, 470, 1.14], [c - 20, 960, 500, 1.1], [c + 30, 960, 600, 1.16], [e + 60, 930, 650, 1.34]]}>
    <NightSky f={f} w={1920} hz={500} moon={[1420, 200, 130]} /><House x={360} y={560} s={0.62} /><Glow x={360} y={500} r={200} o={0.5} /><Ped x={1740} y={590} s={0.62} k="kp8" /><path d="M-20,520 H1940 V1100 H-20Z" fill="#123a36" />
    <path d={Array.from({length: 21}, (_, i) => { const v = i / 20, [x, w] = g(v), y = 540 + 610 * v * v * 0.86 + v * 40; return `${i ? 'L' : 'M'}${(x - w).toFixed(0)},${y.toFixed(0)}`; }).join('') + Array.from({length: 21}, (_, i) => { const v = 1 - i / 20, [x, w] = g(v), y = 540 + 610 * v * v * 0.86 + v * 40; return `L${(x + w).toFixed(0)},${y.toFixed(0)}`; }).join('') + 'Z'} fill="#0a1f28" />
    <Sarson y={540} f={f} gap={g} rows={[0, 7]} />
    {/* whatever it is: only two green eyes in a dark gap (no ears: it must not look like the cat) */}
    <g transform={`translate(${905 + Math.sin(f * 0.07) * 8} 838)`}><ellipse cx={0} cy={30} rx={150} ry={112} fill="#07131c" /><Glow x={0} y={0} r={200} c="#b8ff8a" o={0.3} />{bl(f, 30) ? null : [-1, 1].map(d => <g key={d}><ellipse cx={d * 42} cy={-4} rx={25} ry={21} fill="#d8ff7a" transform={`rotate(${d * 14} ${d * 42} -4)`} /><ellipse cx={d * 42} cy={-4} rx={8} ry={15} fill="#10240c" /><circle cx={d * 42 + 7} cy={-12} r={5} fill="#fff" /></g>)}</g>
    <Word x={1260} y={716} t="Uuaaaan!" size={104} c="#a9dcff" r={-7} />
    <Sarson y={540} f={f} gap={v => [905, v < 0.75 ? 96 : 0.01]} rows={[7, 11]} />
    <Fireflies f={f} n={8} box={[60, 440, 1800, 200]} /></Cam></S>); };

export const KUAN_VISUALS: Record<string, V> = {...KUAN_A, ...KUAN_B, ...KUAN_C, ...KUAN_D, kk_1_1: Hook, kk_2_5: Baba, kk_3_10: Yudh, kk_4_6: JeepS, kk_5_8: Chor, kk_6_7: Ganja, kk_7_13: Pol, kk_8_6: Khet};
