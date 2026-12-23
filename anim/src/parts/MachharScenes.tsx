import React from 'react';
import {Easing, random} from 'remotion';
import {Scene} from '../types';
import {Eye, ip, lerp, Mood, P} from './ElephantRig';
import {Svg} from './ZombieScenes';
import {Human, INK, Rays, Star, Txt, Zzz} from './RaccoonRig';

// "Machhar Kisko Zyada Kaatta Hai?" (machhar_kaatna_hi, Hindi channel, 2026-12-23). Home topic, searched question.
// Facts kept soft: only females bite (blood protein for eggs); they find people by exhaled CO2, body heat and skin odour
// (Smithsonian, ASU Ask a Biologist, Houston Methodist); a Japanese study found more landings on type O ("ek study mein").
// Whole characters in frame, natural proportions, idle motion everywhere (owner, 2026-12-22). Hinglish on screen.
type V = {f: number; dur: number; sc: Scene; fps: number};
const at = (sc: Scene, w: string, n = 1, fallback = 40) => { const h = sc.words.filter(x => x[0].includes(w))[n - 1]; return h ? Math.max(0, Math.round((h[1] - sc.start + (sc.start > 0 ? 0.25 : 0)) * 30)) : fallback; };
const back = Easing.out(Easing.back(1.8)), out3 = Easing.out(Easing.cubic), io = Easing.inOut(Easing.quad);
const shake = (f: number, t: number, a = 16, d = 12) => f >= t && f < t + d ? Math.sin((f - t) * 2.5) * a * (1 - (f - t) / d) : 0;
const Cam: React.FC<{x?: number; y?: number; z?: number; cx?: number; cy?: number; children: React.ReactNode}> = ({x = 0, y = 0, z = 1, cx = 540, cy = 1100, children}) => <g transform={`translate(${cx + x} ${cy + y}) scale(${z}) translate(${-cx} ${-cy})`}>{children}</g>;

// ---------- mosquito, side view facing left, about 300 wide ----------
type MqProps = {x: number; y: number; s: number; f: number; flip?: boolean; female?: boolean; mood?: Mood | 'happy'; r?: number; drink?: boolean; fork?: boolean; flower?: boolean; full?: number};
export const Mosquito: React.FC<MqProps> = ({x, y, s, f, flip, female = true, mood = 'sly', r = 0, drink, fork, flower, full = 0}) => {
  const wing = Math.sin(f * 2.2) * 26, bob = Math.sin(f * 0.25 + x) * 6;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${flip ? -s : s} ${s}) rotate(${r})`} stroke={INK} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
      {[[-20, 40, -90, 120], [10, 44, 0, 130], [40, 40, 110, 116]].map(([a, b, c, d], i) => <path key={i} d={`M${a},${b} Q${(a + c) / 2},${b + 50} ${c},${d}`} fill="none" strokeWidth={5} />)}
      <g transform={`rotate(${-20 + wing} 20 -10)`}><ellipse cx={60} cy={-70} rx={34} ry={78} transform="rotate(30 60 -70)" fill="#dff6ff" fillOpacity={0.8} strokeWidth={5} /></g>
      <path d={`M40,0 C80,-10 150,-${16 + full * 20} 190,${0 + full * 4} C150,${24 + full * 26} 80,${22 + full * 14} 40,20 Z`} fill={full > 0.3 ? '#e0445a' : '#5a5a72'} />
      {[80, 110, 140].map(xx => <path key={xx} d={`M${xx},-${8 + full * 10} q6,16 0,${30 + full * 16}`} fill="none" stroke="#c9c9de" strokeWidth={5} />)}
      <ellipse cx={20} cy={8} rx={34} ry={28} fill="#6a6a84" />
      <g transform={`rotate(${-12 - wing * 0.6} 30 -6)`}><ellipse cx={20} cy={-56} rx={24} ry={58} transform="rotate(-18 20 -56)" fill="#e8f8ff" fillOpacity={0.85} strokeWidth={5} /></g>
      <circle cx={-30} cy={0} r={34} fill="#7a7a96" />
      <path d={drink ? 'M-58,12 L-150,60' : 'M-60,8 L-150,22'} fill="none" strokeWidth={7} />
      {([-1] as const).map(d => mood === 'happy' ? <path key={d} d="M-50,-10 q12,-16 24,0" fill="none" strokeWidth={6} /> : <Eye key={d} x={-38} y={-6} r={17} side={-1} mood={mood as Mood} look={[-0.6, 0]} iris="#d02a2a" lid="#7a7a96" line={INK} />)}
      <path d="M-26,-30 q-10,-30 -30,-40 M-14,-30 q0,-34 -16,-48" fill="none" strokeWidth={5} />
      {female && <g><path d="M-6,-38 l-26,-18 l4,28 Z M-6,-38 l22,-22 l2,30 Z" fill="#ff4f9a" strokeWidth={4} /><circle cx={-6} cy={-38} r={7} fill="#ff4f9a" strokeWidth={4} /><path d="M-54,-24 l-8,-8 M-48,-28 l-4,-10" strokeWidth={4} /></g>}
      {flower && <g transform="translate(-160 30)"><path d="M0,0 L0,70" stroke="#2fa05a" strokeWidth={8} />{[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx={0} cy={-22} rx={14} ry={24} transform={`rotate(${a})`} fill="#ffd23d" strokeWidth={4} />)}<circle r={14} fill="#ff8a3a" strokeWidth={4} /></g>}
      {fork && <g><path d="M-100,-40 L-100,40 M-112,-40 V-14 Q-100,-4 -88,-14 V-40 M-100,-40 V-14" fill="none" strokeWidth={6} /><path d="M60,-30 L60,50 M60,-30 Q86,-6 60,14" fill="#e8eef8" strokeWidth={6} /></g>}
    </g>
  );
};
const Swarm: React.FC<{f: number; cx: number; cy: number; n: number; rx?: number; ry?: number; s?: number; speed?: number}> = ({f, cx, cy, n, rx = 160, ry = 110, s = 0.36, speed = 1}) => <g>{Array.from({length: n}).map((_, i) => { const a = f * 0.09 * speed + i * 2.4, rr = 0.55 + 0.45 * random(`sw${i}`); const x = cx + Math.cos(a) * rx * rr, y = cy + Math.sin(a * 1.3) * ry * rr; return <Mosquito key={i} x={x} y={y} s={s} f={f + i * 5} flip={Math.sin(a) < 0} female mood="sly" />; })}</g>;

// ---------- the bedroom (bright night) with two brothers asleep ----------
const Kid: React.FC<{x: number; y: number; s: number; f: number; hair?: string; mood?: 'sleep' | 'itchy' | 'happy' | 'shock'; bumps?: number}> = ({x, y, s, f, hair = '#22161e', mood = 'sleep', bumps = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round">
    <path d="M0,-150 C96,-150 146,-88 142,10 C138,96 78,140 0,140 C-78,140 -138,96 -142,10 C-146,-88 -96,-150 0,-150 Z" fill="#d99a6c" />
    {[-1, 1].map(d => <circle key={d} cx={d * 140} cy={18} r={30} fill="#d99a6c" />)}
    <path d="M-152,20 C-186,-130 -100,-206 4,-200 C110,-206 186,-126 152,20 C146,-40 120,-78 70,-104 C20,-70 -70,-64 -112,-78 C-138,-56 -148,-20 -152,20 Z" fill={hair} />
    {mood === 'sleep' || mood === 'happy' ? [-1, 1].map(d => <path key={d} d={`M${d * 56 - 30},4 q30,${mood === 'happy' ? -30 : 22} 60,0`} fill="none" strokeWidth={10} />)
      : [-1, 1].map(d => <Eye key={d} x={d * 56} y={0} r={36} side={d as 1 | -1} mood={mood === 'shock' ? 'scared' : 'angry'} look={[0, -0.6]} iris="#5a3218" lid="#d99a6c" line={INK} />)}
    {mood === 'itchy' && [-1, 1].map(d => <path key={d} d={`M${d * 24},-50 L${d * 94},-36`} strokeWidth={10} />)}
    <path d="M-10,36 Q0,52 14,38" fill="none" strokeWidth={7} />
    {mood === 'sleep' && <ellipse cx={0} cy={86} rx={14} ry={10} fill="#7c1f2e" />}{mood === 'happy' && <path d="M-34,76 Q0,104 34,76" fill="none" strokeWidth={9} />}
    {(mood === 'itchy' || mood === 'shock') && <path d={`M-40,${90 + Math.sin(f * 0.8) * 4} Q-20,74 0,90 T40,90`} fill="none" strokeWidth={9} />}
    {[[-90, 30], [70, -60], [100, 60], [-40, -110], [20, 96], [-110, -40], [60, 10]].slice(0, Math.ceil(bumps * 7)).map(([bx, by], i) => <g key={i}><circle cx={bx} cy={by} r={18} fill="#ff5a6a" strokeWidth={4} /><circle cx={bx - 5} cy={by - 5} r={5} fill="#ffb0b8" stroke="none" /></g>)}
  </g>
);
const Bedroom: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => (
  <g>
    <rect width={1080} height={1920} fill="#6a5ad8" /><path d={Array.from({length: 12}).map((_, i) => `M${i * 96},0 V1300`).join(' ')} stroke="#7a6ae6" strokeWidth={14} />
    <rect x={640} y={690} width={330} height={330} rx={12} fill="#2a2080" stroke={INK} strokeWidth={12} /><circle cx={860} cy={780} r={56} fill="#fff4b0" /><path d="M640,855 H970 M805,690 V1020" stroke={INK} strokeWidth={10} />
    {Array.from({length: 6}).map((_, i) => <circle key={i} cx={680 + (i * 53) % 260} cy={720 + (i * 71) % 260} r={4} fill="#fff" opacity={0.5 + 0.5 * Math.sin(f * 0.1 + i)} />)}
    <g transform="translate(150 980)" stroke={INK} strokeWidth={8}><rect x={-40} y={0} width={80} height={330} fill="#a8642c" /><path d="M-90,0 L90,0 L60,-120 L-60,-120 Z" fill="#ffd86b" /><path d="M-70,0 L-200,330 L200,330 L70,0 Z" fill="#fff3a0" opacity={0.18} stroke="none" /></g>
    <rect y={1300} width={1080} height={620} fill="#c9773a" /><path d="M0,1300 H1080" stroke={INK} strokeWidth={8} />
    {children}
  </g>
);
// the bed seen from its foot: pillows, two heads, one blanket. heads at x 370 and 710, y ~1130
const Bed: React.FC<{f: number; a?: React.ReactNode; b?: React.ReactNode}> = ({f, a, b}) => {
  const br = Math.sin(f * 0.1) * 6;
  return <g stroke={INK} strokeWidth={9} strokeLinejoin="round">
    <rect x={150} y={950} width={780} height={110} rx={30} fill="#a8642c" />
    <rect x={180} y={1040} width={720} height={330} rx={24} fill="#fff" />
    {[370, 710].map(x => <rect key={x} x={x - 150} y={1050} width={300} height={140} rx={60} fill="#f4f0ff" />)}
    {a}{b}
    <path d={`M170,${1230 + br} Q370,${1180 + br} 540,${1210} Q710,${1180 - br} 910,${1230 - br} L930,1440 L150,1440 Z`} fill="#ff8ab8" />
    <path d={`M200,${1290} q60,-20 120,0 M420,1300 q60,-20 120,0 M640,1290 q60,-20 120,0`} fill="none" stroke="#ff5a9a" strokeWidth={10} />
    <rect x={130} y={1430} width={820} height={70} rx={20} fill="#a8642c" />
  </g>;
};

// 1: one brother covered in mosquitoes, the other none; itch; 10 vs 0
const McHook: React.FC<V> = ({f, sc}) => {
  const si = at(sc, 'सिर्फ़', 1, 69) - 3, kyu = at(sc, 'क्यों', 1, 113) - 4, itch = f > si, bump = ip(f, [si, si + 24], [0.3, 1]);
  if (f < kyu) return <Svg><Bedroom f={f}><Cam z={1 + 0.06 * ip(f, [0, kyu], [0, 1], io)} cx={420} cy={1150} x={shake(f, si, 6)}>
    <Bed f={f} a={<g transform={`translate(${itch ? Math.sin(f * 1.4) * 6 : 0} 0)`}><Kid x={370} y={1120} s={0.62} f={f} mood={itch ? 'itchy' : 'sleep'} bumps={bump} /></g>} b={<Kid x={710} y={1120} s={0.62} f={f} hair="#3a2418" mood="happy" />} />
    <Swarm f={f} cx={370} cy={1030} n={8} rx={190} ry={140} s={0.44} speed={itch ? 1.6 : 1} />
    <Zzz x={760} y={980} f={f} s={0.7} />
    {itch && <g transform={`translate(${280 + Math.sin(f * 1.6) * 20} 1180) rotate(${Math.sin(f * 1.6) * 20})`} stroke={INK} strokeWidth={7}><circle r={34} fill="#d99a6c" /><path d="M-14,-28 v-16 M2,-32 v-18 M18,-26 v-14" /></g>}
  </Cam></Bedroom></Svg>;
  const q = f - kyu, k = ip(q, [0, 8], [0, 1], back);
  return <Svg><Rays f={f * 1.5} a="#ff7a3a" b="#ffb03a" cy={1150} /><Cam x={shake(q, 0, 12)} cy={1150}>
    {[[300, '#e0453f', '10', 1], [780, '#22b36a', '0', 0]].map(([x, c, n, bad], i) => <g key={i} transform={`translate(${x} 1100) scale(${k})`}><rect x={-210} y={-300} width={420} height={560} rx={40} fill={c as string} stroke={INK} strokeWidth={12} />
      <Kid x={0} y={-60} s={0.78} f={f} hair={i ? '#3a2418' : '#22161e'} mood={bad ? 'itchy' : 'happy'} bumps={bad ? 1 : 0} />{bad ? <Swarm f={f} cx={0} cy={-80} n={6} rx={150} ry={110} s={0.28} speed={1.4} /> : null}
      <Txt x={0} y={210} s={120} fill="#fff" line={INK} lw={0.14}>{n as string}</Txt></g>)}
    <g transform={`translate(540 ${760 + Math.sin(f * 0.4) * 8}) scale(${k})`}><Txt x={0} y={0} s={190} fill="#ffe23d" line={INK} lw={0.12}>?</Txt></g>
  </Cam></Svg>;
};

// 2: male sips flower juice, female wants blood for her eggs
const Garden: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => <g><rect width={1080} height={1920} fill="#7fd6ff" /><circle cx={880} cy={760} r={90} fill="#ffe86a" stroke="#ffb02e" strokeWidth={9} />{[[160, 280], [700, 200]].map(([cx, cy], i) => <g key={i} fill="#fff" transform={`translate(${cx + f * 0.6} ${cy})`}><ellipse rx={120} ry={30} /><circle cx={-30} cy={-20} r={40} /><circle cx={30} cy={-30} r={50} /></g>)}<path d="M0,1280 Q540,1220 1080,1280 V1920 H0 Z" fill="#6fd060" stroke={INK} strokeWidth={8} />{children}</g>;
const Egg: React.FC<{x: number; y: number; k: number; i: number; f: number}> = ({x, y, k, i, f}) => k <= 0.01 ? null : <g transform={`translate(${x} ${y + Math.sin(f * 0.3 + i) * 4}) scale(${k})`} stroke={INK} strokeWidth={5}><ellipse rx={22} ry={30} fill="#fff8e0" /><circle cx={-7} cy={-4} r={4} fill={INK} stroke="none" /><circle cx={7} cy={-4} r={4} fill={INK} stroke="none" /><path d="M-6,8 Q0,14 6,8" fill="none" strokeWidth={4} /></g>;
const McFemale: React.FC<V> = ({f, sc}) => {
  const ma = at(sc, 'मादा', 1, 54), an = at(sc, 'अंडों', 1, 87), kh = at(sc, 'खून', 1, 99), fe = ip(f, [ma - 4, ma + 6], [0, 1], back);
  return <Svg><Garden f={f}><Cam z={1.02} cy={1150}>
    <g transform="translate(260 1290)" stroke={INK} strokeWidth={8}><path d="M0,0 C-10,-120 10,-200 0,-300" fill="none" stroke="#2fa05a" strokeWidth={16} />{[0, 60, 120, 180, 240, 300].map(a => <ellipse key={a} cx={0} cy={-340} rx={36} ry={60} transform={`rotate(${a} 0 -300)`} fill="#ff8ad0" />)}<circle cx={0} cy={-300} r={36} fill="#ffd23d" /></g>
    <Mosquito x={380} y={1010 + Math.sin(f * 0.2) * 10} s={0.62} f={f} female={false} mood="happy" drink flower={false} r={-10} />
    <g transform="translate(330 1500)"><rect x={-150} y={-56} width={300} height={100} rx={26} fill="#fff" stroke={INK} strokeWidth={8} /><Txt x={0} y={20} s={52} fill="#2fa05a">Male: Ras</Txt></g>
    {fe > 0.01 && <g transform={`translate(${lerp(1200, 790, fe)} 1060)`}><Mosquito x={0} y={0} s={0.78} f={f} female mood={f > kh ? 'angry' : 'sly'} drink={f > kh} />
      {[0, 1, 2, 3, 4].map(i => <Egg key={i} x={-40 + (i % 3) * 44 + (i > 2 ? 22 : 0)} y={150 + (i > 2 ? 44 : 0)} k={ip(f, [an - 2 + i * 2, an + 6 + i * 2], [0, 1], back)} i={i} f={f} />)}</g>}
    {fe > 0.01 && <g transform={`translate(760 1500) scale(${fe})`}><rect x={-200} y={-56} width={400} height={100} rx={26} fill="#fff" stroke={INK} strokeWidth={8} /><Txt x={0} y={20} s={52} fill="#e0303f">Female: Khoon</Txt></g>}
    {f > kh - 2 && <g transform={`translate(640 ${1000 - Math.abs(Math.sin((f - kh) * 0.3)) * 20}) scale(${ip(f, [kh - 2, kh + 6], [0, 1], back)})`}><path d="M0,-60 C30,-20 44,10 44,30 C44,56 24,72 0,72 C-24,72 -44,56 -44,30 C-44,10 -30,-20 0,-60 Z" fill="#e0303f" stroke={INK} strokeWidth={8} /><ellipse cx={-14} cy={28} rx={8} ry={14} fill="#ff9aa8" /></g>}
  </Cam></Garden></Svg>;
};

// 3: CO2 puffs drift out of the sleeper; the mosquito far away sniffs, then zooms in along the trail
const McBreath: React.FC<V> = ({f, sc}) => {
  const dh = at(sc, 'ढूँढ', 1, 76), go = ip(f, [dh - 14, dh], [0, 1], Easing.in(Easing.quad)), mx = lerp(960, 470, go), my = lerp(820, 1090, go);
  return <Svg><Bedroom f={f}><Cam z={1.02} cy={1150} x={shake(f, dh, 10)}>
    <Bed f={f} a={<Kid x={370} y={1120} s={0.62} f={f} mood="sleep" />} />
    {Array.from({length: 6}).map((_, i) => { const p = ((f * 0.02 + i / 6) % 1); return <g key={i} transform={`translate(${430 + p * 520} ${1080 - p * 280 + Math.sin(p * 9 + i) * 20}) scale(${0.6 + p * 0.7})`} opacity={1 - p * 0.6}><ellipse rx={56} ry={36} fill="#dff4ff" stroke="#9ad4f0" strokeWidth={5} /><Txt x={0} y={14} s={36} fill="#4a8ab8">CO2</Txt></g>; })}
    {go < 0.05 && [0, 1, 2].map(i => { const p = ((f * 0.05 + i / 3) % 1); return <circle key={i} cx={960} cy={820} r={30 + p * 110} fill="none" stroke="#fff27a" strokeWidth={8} opacity={1 - p} />; })}
    <Mosquito x={mx} y={my} s={0.6} f={f} female mood={go > 0.5 ? 'angry' : 'sly'} r={-go * 10} />
    {go > 0.05 && go < 1 && [0, 1, 2].map(i => <path key={i} d={`M${mx + 80 + i * 40},${my - 20 + i * 16} h${70 + i * 20}`} stroke="#fff" strokeWidth={10} strokeLinecap="round" />)}
    <Star x={470} y={1060} k={(f - dh) / 14} s={0.45} />
  </Cam></Bedroom></Svg>;
};

// 4: thermal view: the sweaty, warm brother glows red; the mosquito ties a napkin, menu says his name
const McHeat: React.FC<V> = ({f, sc}) => {
  const pa = at(sc, 'पसीना', 1, 36), ga = at(sc, 'गरम', 1, 66), di = at(sc, 'डिश', 1, 117), hot = ip(f, [ga - 4, ga + 8], [0, 1]), menu = ip(f, [di - 6, di + 4], [0, 1], back);
  return <Svg><rect width={1080} height={1920} fill="#1a2a6a" /><Cam z={1.02} cy={1150}>
    <g opacity={hot}><circle cx={330} cy={1060} r={300} fill="#ff4a1a" opacity={0.35} /><circle cx={330} cy={1060} r={200} fill="#ffb02e" opacity={0.4} /></g><circle cx={760} cy={1060} r={260} fill="#3a7aff" opacity={0.35 * hot} />
    <Human x={330} y={1420} s={0.72} f={f} kind="boy" shirtC="#ff8a3a" mood="soft" mouth="flat" look={[0.4, 0]} lh={[-150, -300]} rh={[150, -300]} />
    <Human x={760} y={1420} s={0.72} f={f} kind="boy" shirtC="#3aa0ff" mood="happy" mouth="smile" lh={[-150, -300]} rh={[150, -300]} />
    {f > pa && Array.from({length: 5}).map((_, i) => { const p = ((f - pa) * 0.04 + i / 5) % 1; return <path key={i} d="M0,-20 Q14,4 0,14 Q-14,4 0,-20 Z" transform={`translate(${250 + i * 40} ${860 + p * 120}) scale(1.4)`} fill="#8fdcff" stroke="#3b87c0" strokeWidth={4} opacity={1 - p} />; })}
    <g transform={`translate(330 ${700 + Math.sin(f * 0.2) * 6}) scale(${hot})`}><rect x={-130} y={-50} width={260} height={90} rx={24} fill="#ff4a1a" stroke={INK} strokeWidth={8} /><Txt x={0} y={18} s={52}>Garam!</Txt></g>
    <g transform={`translate(760 ${700 + Math.sin(f * 0.2 + 1) * 6}) scale(${hot})`}><rect x={-130} y={-50} width={260} height={90} rx={24} fill="#3a7aff" stroke={INK} strokeWidth={8} /><Txt x={0} y={18} s={52}>Thanda</Txt></g>
    <Mosquito x={lerp(900, 480, ip(f, [0, di], [0, 1], io))} y={lerp(1180, 1010, ip(f, [0, di], [0, 1], io))} s={0.58} f={f} female mood="happy" fork={f > di - 10} />
    {menu > 0.01 && <g transform={`translate(560 1520) scale(${menu})`}><rect x={-230} y={-70} width={460} height={130} rx={24} fill="#fff8e0" stroke={INK} strokeWidth={9} /><Txt x={0} y={22} s={60} fill="#e0303f">Aaj Ka Special</Txt></g>}
  </Cam></Svg>;
};

// 5: blood bags A, B, O: mosquitoes crowd the O bag; a crown pops on it
const Bag: React.FC<{x: number; t: string; f: number; hot: boolean; k: number}> = ({x, t, f, hot, k}) => <g transform={`translate(${x} ${1220 + (hot ? Math.sin(f * 0.4) * 6 : 0)}) scale(${k})`} stroke={INK} strokeWidth={9} strokeLinejoin="round"><path d="M-90,-170 H90 Q110,-170 110,-150 V120 Q110,170 60,170 H-60 Q-110,170 -110,120 V-150 Q-110,-170 -90,-170 Z" fill="#fff" /><path d="M-100,-40 H100 V120 Q100,160 60,160 H-60 Q-100,160 -100,120 Z" fill="#e0303f" stroke="none" /><path d="M0,-170 V-240" strokeWidth={14} /><circle cx={0} cy={-250} r={16} fill="#fff" /><circle cx={0} cy={40} r={64} fill="#fff" /><Txt x={0} y={68} s={80} fill="#e0303f">{t}</Txt></g>;
const McBlood: React.FC<V> = ({f, sc}) => {
  const bl = at(sc, 'ब्लड', 1, 37), cu = at(sc, 'चुना', 1, 108), ks = [0, 1, 2].map(i => ip(f, [bl - 12 + i * 5, bl - 2 + i * 5], [0, 1], back)), crowd = ip(f, [bl + 10, cu], [0, 1], io), cr = ip(f, [cu - 4, cu + 6], [0, 1], back);
  return <Svg><Rays f={f} a="#7b2fd0" b="#9a4bea" cy={1200} /><Cam z={1.02} cy={1200}>
    <Bag x={250} t="A" f={f} hot={false} k={ks[0]} /><Bag x={540} t="B" f={f} hot={false} k={ks[1]} /><Bag x={830} t="O" f={f} hot k={ks[2]} />
    {Array.from({length: 7}).map((_, i) => { const a = f * 0.1 + i * 0.9, sx = 250 + (i % 2) * 290, sy = 820 + i * 40; return <Mosquito key={i} x={lerp(sx, 830 + Math.cos(a) * 150, crowd)} y={lerp(sy, 1180 + Math.sin(a * 1.3) * 160, crowd)} s={0.3} f={f + i * 4} female flip={Math.cos(a) > 0} mood="happy" />; })}
    {cr > 0.01 && <g transform={`translate(830 ${930 + Math.sin(f * 0.3) * 6}) scale(${cr})`}><path d="M-70,30 L-80,-50 L-36,-10 L0,-70 L36,-10 L80,-50 L70,30 Z" fill="#ffd23d" stroke={INK} strokeWidth={8} strokeLinejoin="round" /></g>}
    <g transform="translate(540 1570)"><rect x={-190} y={-56} width={380} height={100} rx={26} fill="#fff" stroke={INK} strokeWidth={8} /><Txt x={0} y={20} s={56} fill="#7b2fd0">Ek Study</Txt></g>
  </Cam></Svg>;
};

// 6: send it to that friend: the phone, then the itchy friend reading it while a mosquito laughs
const McSend: React.FC<V> = ({f, sc}) => {
  const se = at(sc, 'भेजो', 1, 35), sent = ip(f, [se - 4, se + 6], [0, 1], back), k = ip(f, [0, 10], [0.6, 1], back), cut = se + 34;
  if (f < cut) return <Svg><Rays f={f} a="#22b36a" b="#4ad48a" /><g transform={`translate(540 1180) scale(${k}) rotate(${Math.sin(f * 0.1) * 2})`} stroke={INK} strokeWidth={12} strokeLinejoin="round">
    <rect x={-300} y={-500} width={600} height={1000} rx={70} fill="#1b1a2b" /><rect x={-262} y={-440} width={524} height={880} rx={30} fill="#f2ede4" strokeWidth={0} />
    <rect x={-262} y={-440} width={524} height={130} rx={30} fill="#1f8f6a" strokeWidth={0} /><circle cx={-180} cy={-376} r={42} fill="#ff8a3a" strokeWidth={6} /><Txt x={0} y={-352} s={62}>Bunty</Txt>
    <g transform={`translate(${lerp(0, 70, sent)} ${lerp(200, 40, sent)}) scale(${0.4 + 0.6 * sent})`} opacity={Math.min(1, sent * 1.5)}><rect x={-200} y={-170} width={380} height={330} rx={26} fill="#d6f5c8" strokeWidth={6} /><rect x={-178} y={-150} width={336} height={220} rx={14} fill="#6a5ad8" strokeWidth={5} /><g transform="translate(-10 -40) scale(0.9)"><Mosquito x={0} y={0} s={0.5} f={f} female mood="happy" /></g><path d="M-30,-60 L50,-10 L-30,40 Z" fill="#fff" strokeWidth={6} /><path d="M90,120 l14,14 l26,-30 M110,120 l14,14 l26,-30" fill="none" stroke="#3f7fff" strokeWidth={8} /></g>
  </g></Svg>;
  const q = f - cut;
  return <Svg><Bedroom f={f}><Cam z={1 + 0.04 * ip(q, [0, 40], [0, 1])} cy={1250}>
    <Human x={460} y={1440} s={0.86} f={f} kind="boy" shirtC="#ff8a3a" mood="angry" mouth="flat" bumps={1} look={[0.4, -0.2]} tilt={Math.sin(q * 0.8) * 4} lh={[-150 + Math.sin(q * 1.4) * 30, -560]} lb={60} rh={[110, -520]} rb={-60} held={<g transform="translate(150 -560) rotate(-8)"><rect x={-44} y={-80} width={88} height={160} rx={14} fill="#1b1a2b" stroke={INK} strokeWidth={6} /><rect x={-34} y={-66} width={68} height={130} rx={6} fill="#6a5ad8" /></g>} />
    <Mosquito x={800} y={980 + Math.sin(f * 0.3) * 20} s={0.6} f={f} female mood="happy" />
    {[0, 1, 2].map(i => <g key={i} transform={`translate(${720 + i * 90} ${830 - ((q * 3 + i * 30) % 90)})`}><Txt x={0} y={0} s={56} fill="#fff" line={INK}>Ha</Txt></g>)}
  </Cam></Bedroom></Svg>;
};
export const MACHHAR_VISUALS: Record<string, React.FC<V>> = {mc_hook: McHook, mc_female: McFemale, mc_breath: McBreath, mc_heat: McHeat, mc_blood: McBlood, mc_send: McSend};
