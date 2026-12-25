import React from 'react';
import {Scene} from '../types';
import {ip, lerp, P} from './ElephantRig';
import {Svg} from './ZombieScenes';
import {Human, INK, Rays, Txt, Dust, Zzz} from './RaccoonRig';
import {Ullu, Mouse, at, talk, back, out3, shake, Cam, useId, dMouth, Bang, Stamp, Tag, Board, chalk} from './DadiUlluScenes';

// "Dadi vs Professor Ullu", episode 2: "Ullu Dekhna Shubh Hai Ya Ashubh?" (ullu_shubh_hi, Hindi channel, 2026-12-26).
// Picks up where episode 1 ended (Dadi made the daytime owl the new apshakun): Dadi chases Ullu off the courtyard wall with a broom.
// Fact (soft, "sakta hai"): a barn owl family can remove ~3,500 rodents a year (study range 1.8k-7.6k), so farmers in many
// places put up owl boxes. Owls sleep by day because they hunt at night. Comedy, no moral; no prey is ever shown being eaten.
type V = {f: number; dur: number; sc: Scene; fps: number};

// ---------- props ----------
// phool jhaadu held at its handle; a = 0 points the bristles straight up, positive turns clockwise
const Jhaadu: React.FC<{p: P; a: number}> = ({p, a}) => (
  <g transform={`translate(${p[0]} ${p[1]}) rotate(${a})`} stroke={INK} strokeLinecap="round" strokeLinejoin="round">
    <path d="M-20,-96 Q-120,-270 -170,-470 Q0,-510 170,-470 Q120,-270 20,-96 Z" fill="#e8c46a" strokeWidth={8} />
    {[-110, -55, 0, 55, 110].map(x => <path key={x} d={`M${x * 0.12},-110 Q${x * 0.7},-280 ${x * 1.2},-470`} stroke="#c99a3a" strokeWidth={6} fill="none" />)}
    <path d="M-18,70 L-22,-100 L22,-100 L18,70 Z" fill="#c9773a" strokeWidth={8} />
    {[-70, -20, 30].map(y => <path key={y} d={`M-24,${y} H24`} stroke="#e8457b" strokeWidth={12} />)}
  </g>
);
// both of Dadi's hands on the handle: right hand at p, left hand 80 lower along the handle
const grip = (p: P, a: number): {rh: P; lh: P} => { const r = (a * Math.PI) / 180; return {rh: p, lh: [p[0] - Math.sin(r) * 80, p[1] + Math.cos(r) * 80]}; };
const Bori: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#e9d6a8'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={7} strokeLinejoin="round">
    <path d="M-110,0 C-130,-120 -100,-200 -60,-220 L60,-220 C100,-200 130,-120 110,0 Z" fill={c} />
    <path d="M-60,-220 L-40,-260 L0,-244 L40,-260 L60,-220" fill={c} /><path d="M-56,-222 Q0,-206 56,-222" stroke="#b0844a" strokeWidth={10} fill="none" />
    <path d="M-60,-120 h120 M-50,-80 h100" stroke="#3f9b5a" strokeWidth={8} />
  </g>
);
const Feather: React.FC<{x: number; y: number; r: number; k: number}> = ({x, y, r, k}) => k <= 0 || k >= 1 ? null : (
  <g transform={`translate(${x} ${y + k * 160}) rotate(${r + Math.sin(k * 10) * 30})`} opacity={1 - k * 0.6}><path d="M0,-40 Q22,-10 0,40 Q-22,-10 0,-40 Z" fill="#c9884a" stroke={INK} strokeWidth={5} /><path d="M0,-34 V36" stroke="#7a4a22" strokeWidth={4} /></g>
);
// a mouse leaving town with its bundle on a stick
const Potli: React.FC<{x: number; y: number; s: number; f: number; c?: string}> = ({x, y, s, f, c = '#e8384f'}) => (
  <g><Mouse x={x} y={y} s={s} f={f} />
    <g transform={`translate(${x} ${y - Math.abs(Math.sin(f * 1.2)) * 12}) scale(${s})`} stroke={INK} strokeWidth={6} strokeLinecap="round">
      <path d="M30,-70 L-50,-150" stroke="#8a5a2a" strokeWidth={8} /><circle cx={-58} cy={-158} r={34} fill={c} /><circle cx={-68} cy={-168} r={6} fill="#fff" stroke="none" /><circle cx={-48} cy={-148} r={6} fill="#fff" stroke="none" />
    </g></g>
);
const Moon: React.FC<{x: number; y: number}> = ({x, y}) => <g><circle cx={x} cy={y} r={150} fill="#fff6c0" opacity={0.18} /><circle cx={x} cy={y} r={70} fill="#fff4c0" stroke="#e8d890" strokeWidth={6} /><circle cx={x - 20} cy={y - 14} r={12} fill="#e8d890" /></g>;

// ---------- Dadi's courtyard: house wall with the GODAAM door on the left, the low wall (munder) on the right where Ullu sits ----------
const Aangan: React.FC<{f: number; night?: boolean; door?: number; dx?: number; children?: React.ReactNode}> = ({f, night, door = 0, dx = 0, children}) => {
  const u = useId(), wall = night ? '#4a4a8a' : '#ffd49a', wall2 = night ? '#3a3a72' : '#f2b870', floor = night ? '#3f3a66' : '#e8c48a';
  return (
    <g>
      <defs><linearGradient id={`s${u}`} x1="0" y1="0" x2="0" y2="1">{night ? <><stop offset="0" stopColor="#141a4a" /><stop offset="1" stopColor="#2e3a8a" /></> : <><stop offset="0" stopColor="#3fb0f2" /><stop offset="0.7" stopColor="#9fe0ff" /><stop offset="1" stopColor="#e6f8ff" /></>}</linearGradient></defs>
      <rect x={-300} y={-300} width={1680} height={2520} fill={`url(#s${u})`} />
      {night ? <>{Array.from({length: 22}).map((_, i) => <circle key={i} cx={(i * 397) % 1080} cy={200 + (i * 173) % 560} r={3 + (i % 3) * 2} fill="#fff" opacity={0.5 + 0.4 * Math.sin(f * 0.1 + i)} />)}<Moon x={870} y={640} /></>
        : <><circle cx={880 + dx * 0.2} cy={640} r={200} fill="#fff6b0" opacity={0.5} /><circle cx={880 + dx * 0.2} cy={640} r={80} fill="#ffe24a" stroke="#f0b020" strokeWidth={8} />
          {[[170, 640, 0.9], [560, 590, 0.7]].map(([cx, cy, k], i) => <g key={i} transform={`translate(${cx + dx * 0.3 + Math.sin(f * 0.01 + i) * 20} ${cy}) scale(${k})`} fill="#fff"><circle r={50} /><circle cx={60} cy={10} r={40} /><circle cx={-60} cy={14} r={36} /><rect x={-96} y={10} width={196} height={40} rx={20} /></g>)}</>}
      <g transform={`translate(${dx * 0.6} 0)`} stroke={INK} strokeWidth={7}>
        {/* neem tree behind the house */}
        <path d="M980,800 Q990,700 960,620" stroke="#6e421c" strokeWidth={30} fill="none" />
        {[[900, 600, 120], [1020, 640, 110], [960, 520, 100]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={night ? '#1f4a3a' : '#4fb65a'} />)}
        <rect x={-300} y={800} width={1100} height={580} fill={wall} />
        <rect x={-310} y={780} width={1120} height={34} fill={wall2} />
        <rect x={500} y={880} width={150} height={150} rx={10} fill={night ? '#ffe27a' : '#bfeaff'} /><path d="M575,880 V1030 M500,955 H650" />
        {/* godaam door */}
        <rect x={150} y={1010} width={290} height={370} fill={night ? '#151430' : '#3a2a22'} />
        <g transform={`translate(150 0) scale(${lerp(1, 0.12, door)} 1)`}><rect x={0} y={1010} width={290} height={370} fill="#a8642c" /><path d="M145,1010 V1380 M20,1100 H270 M20,1290 H270" stroke="#7a4a22" strokeWidth={8} /><circle cx={250} cy={1200} r={12} fill="#ffc83d" /></g>
        <rect x={180} y={930} width={230} height={64} rx={12} fill="#fff1cf" />
        <Txt x={295} y={976} s={44} fill="#a8642c">Godaam</Txt>
      </g>
      <rect x={-300} y={1370} width={1680} height={900} fill={floor} /><path d={Array.from({length: 9}).map((_, i) => `M${-300 + i * 200},1380 L${-500 + i * 260},1920`).join(' ')} stroke={night ? '#35305a' : '#d4ac72'} strokeWidth={6} />
      <rect x={-300} y={1366} width={1680} height={18} fill={night ? '#2a2650' : '#c49a62'} stroke={INK} strokeWidth={6} />
      {/* munder (low courtyard wall) */}
      <g transform={`translate(${dx} 0)`} stroke={INK} strokeWidth={7}><rect x={700} y={1180} width={430} height={200} fill={night ? '#5a5a96' : '#efd8b2'} /><path d="M700,1250 H1130 M700,1315 H1130 M780,1180 V1250 M900,1250 V1315 M1010,1180 V1250 M840,1315 V1380 M980,1315 V1380" stroke={night ? '#47477e' : '#c9ac80'} strokeWidth={5} /><rect x={686} y={1164} width={460} height={24} fill={night ? '#6a6aa8' : '#d8bc90'} /></g>
      {children}
    </g>
  );
};
const Classroom: React.FC = () => <g><rect width={1080} height={1920} fill="#ffcf8a" /><path d={Array.from({length: 12}).map((_, i) => `M${i * 96},0 V1400`).join(' ')} stroke="#ffbf6e" strokeWidth={12} /><rect y={1400} width={1080} height={600} fill="#c9773a" /></g>;
const Crossed: React.FC<{x: number; y: number; k: number; c: number; text: string; s?: number}> = ({x, y, k, c, text, s = 1.3}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><Tag x={0} y={0} k={k} text={text} c="#e8457b" />{c > 0 && <path d={`M${-(text.length * 19 + 40) * c},-50 L${(text.length * 19 + 40) * c},22 M${(text.length * 19 + 40) * c},-50 L${-(text.length * 19 + 40) * c},22`} stroke="#ff3b4e" strokeWidth={16} strokeLinecap="round" />}</g>
);

// 1 (Dadi): "Bhaag ullu!" Dadi swings the broom at Ullu on the courtyard wall, feathers fly, Ullu ducks with his glasses slipping
export const UsHook: React.FC<V> = ({f, sc}) => {
  const o = talk(sc, f), sw = (1 - Math.cos(f * 0.32)) / 2, a = 55 + 45 * sw, hit = sw > 0.9, g = grip([240, -760], a);
  return <Svg><Cam z={1.05 - 0.04 * Math.min(1, f / 60)} cy={1300} x={hit ? Math.sin(f * 3) * 4 : 0}><Aangan f={f}>
    <Ullu x={870} y={1172} s={0.72} f={f} mood="scared" look={[-0.8, 0.2]} drop={0.7} tilt={-6 - sw * 10} lw={90 + sw * 40} rw={100 + sw * 40} hop={sw * 100} />
    {[0, 1, 2, 3].map(i => <Feather key={i} x={760 + i * 70} y={900 + (i % 2) * 60} r={i * 50} k={((f + i * 9) % 36) / 36} />)}
    <Human x={360} y={1520} s={0.76} f={f} kind="dadi" mood="angry" mouth={o > 0 ? dMouth(o) : 'shock'} look={[0.8, -0.6]} tilt={6 + sw * 3} rh={g.rh} lh={[-190, -330]} rb={-10} lb={60} held={<Jhaadu p={g.rh} a={a} />} />
    <Bang x={250} y={800} k={ip(f, [0, 5], [0.6, 1], back)} s={0.7} />
  </Aangan></Cam></Svg>;
};

// 2 (Ullu): "Galat, Dadi! Ullu apshakun nahi, kisan ka dost hai!" GALAT stamp; Apshakun crossed out; "Kisan Ka Dost" tag with wheat
export const UsGalat: React.FC<V> = ({f, sc, dur}) => {
  const ga = at(sc, 'गलत', 1, 4), ap = at(sc, 'अपशकुन', 1, Math.round(dur * 0.4)), ki = at(sc, 'किसान', 1, Math.round(dur * 0.7)), o = talk(sc, f);
  const st = ip(f, [ga, ga + 8], [0, 1], back) * (1 - ip(f, [ap - 6, ap], [0, 1])), cr = ip(f, [ap + 6, ap + 14], [0, 1], back), dost = ip(f, [ki - 4, ki + 6], [0, 1], back);
  return <Svg><Cam z={ip(f, [0, 12], [0.9, 1], out3)} cy={1250}><Aangan f={f} dx={-120}>
    <Human x={220} y={1600} s={0.6} f={f} kind="dadi" mood="soft" mouth="shock" look={[1, -0.4]} tilt={-4} rh={[200, -360]} lh={[150, -300]} held={<Jhaadu p={[200, -360]} a={150} />} />
    <Ullu x={780} y={1176} s={0.96} f={f} talk={o} mood="sly" look={[-0.4, 0.3]} rw={ip(f, [ga - 4, ga + 4], [0, 110], back)} lw={10 + Math.sin(f * 0.2) * 4} tilt={-4 + Math.sin(f * 0.15) * 3} hop={Math.max(0, Math.sin(ip(f, [0, 10], [0, Math.PI]))) * 40} />
    <Stamp x={470} y={740} k={st} text="GALAT!" />
    {f >= ap - 6 && f < ki - 4 && <Crossed x={470} y={730} k={ip(f, [ap - 6, ap + 2], [0, 1], back)} c={cr} text="Apshakun" />}
    {dost > 0 && <g transform={`translate(470 720) scale(${1.1 * dost})`}><Tag x={0} y={0} k={1} text="Kisan Ka Dost" c="#22a35a" />
      {[-1, 1].map(d => <g key={d} transform={`translate(${d * 330} -20) rotate(${d * 12})`} stroke="#c99a3a" strokeWidth={6} fill="#ffd25a"><path d="M0,60 V-50" fill="none" />{[-40, -14, 12].map(y => <g key={y}><ellipse cx={-12} cy={y} rx={10} ry={18} transform={`rotate(-30 -12 ${y})`} /><ellipse cx={12} cy={y} rx={10} ry={18} transform={`rotate(30 12 ${y})`} /></g>)}</g>)}</g>}
  </Aangan></Cam></Svg>;
};

// 3 (Dadi): "Dost? Tu to din bhar sota rehta hai, aalsi!" Ullu snores on the wall in the sun; Dadi tickles him with the broom; he jolts awake on "aalsi"
export const UsSota: React.FC<V> = ({f, sc, dur}) => {
  const al = at(sc, 'आलसी', 1, Math.round(dur * 0.8)), so = at(sc, 'सोता', 1, Math.round(dur * 0.45)), o = talk(sc, f), awake = f >= al, poke = Math.sin(f * 0.5) * 14 * ip(f, [so - 10, so], [0, 1]);
  return <Svg><Cam z={1.02 + 0.03 * f / 120} x={shake(f, al, 12)} cx={700} cy={1250}><Aangan f={f}>
    <Ullu x={870} y={1172 + (awake ? 0 : 6)} s={0.7} f={f} mood={awake ? 'scared' : 'closed'} look={[-0.9, 0.3]} tilt={awake ? -10 : 10} drop={awake ? 0.5 : 0.9} hop={awake ? ip(f, [al, al + 4, al + 10], [0, 70, 0]) : 0} lw={awake ? 120 : 0} rw={awake ? 120 : 0} />
    {!awake && <Zzz x={940} y={860} f={f} s={0.6} />}
    {awake && <Bang x={1000} y={800} k={ip(f, [al, al + 5], [0, 1], back)} s={0.7} />}
    <Human x={290} y={1540} s={0.78} f={f} kind="dadi" mood="sly" mouth={o > 0 ? dMouth(o) : 'flat'} look={[1, -0.4]} tilt={-5} rh={[260 + poke, -430]} lh={[180 + poke, -420]} rb={20} held={<Jhaadu p={[260 + poke, -430]} a={82} />} />
    <Tag x={460} y={860} k={ip(f, [al - 4, al + 4], [0, 1], back)} text="Aalsi!" c="#e8457b" />
  </Aangan></Cam></Svg>;
};

// 4 (Ullu): "Kyunki meri night shift hai, Dadi! Raat ko main chuhe pakadta hoon." Night falls; Ullu's eyes glow; mice sneak to the sacks; Ullu swoops and they scatter
export const UsShift: React.FC<V> = ({f, sc, dur}) => {
  const ch = at(sc, 'चूहे', 1, Math.round(dur * 0.55)), pk = at(sc, 'पकड़', 1, Math.round(dur * 0.78)), o = talk(sc, f);
  const fly = ip(f, [pk - 8, pk + 16], [0, 1]), ux = lerp(870, 260, fly), uy = 1172 + Math.sin(fly * Math.PI) * 260, flap = Math.sin(f * 1.2) * 50, run = ip(f, [ch - 10, pk], [0, 1]), flee = ip(f, [pk + 2, pk + 24], [0, 1]);
  return <Svg><Cam z={1.03} x={shake(f, pk + 8, 10)} cy={1260}><Aangan f={f} night door={1}>
    {[200, 300, 400].map((bx, i) => <Bori key={bx} x={bx} y={1380} s={0.62 - i * 0.03} c="#c9b88a" />)}
    {[0, 1, 2].map(i => { const mx = flee > 0 ? lerp(lerp(1100, 470, run) + i * 120, 1300 + i * 140, flee) : lerp(1100, 470, run) + i * 120; return <Mouse key={i} x={mx} y={1640 + i * 50} s={0.8} f={f + i * 7} flip={flee <= 0} />; })}
    <Ullu x={ux} y={uy} s={0.7} f={f} talk={fly > 0 ? 0 : o} mood={fly > 0 ? 'angry' : 'sly'} look={fly > 0 ? [-1, 0.6] : [-0.5, 0.4]} lw={fly > 0 ? 100 + flap : 20} rw={fly > 0 ? 100 + flap : 60 + Math.sin(f * 0.3) * 20} tilt={fly > 0 ? -18 : -4} />
    {fly <= 0 && [-1, 1].map(d => <circle key={d} cx={870 + d * 46} cy={1172 - 245} r={60} fill="#ffd23d" opacity={0.18 + 0.08 * Math.sin(f * 0.3)} />)}
    <Tag x={470} y={860} k={ip(f, [4, 12], [0, 1], back)} text="Raat Ki Duty" c="#3f7fff" />
    {flee > 0 && flee < 1 && <Dust x={lerp(470, 1200, flee)} y={1650} k={(f % 12) / 12} s={0.4} />}
  </Aangan></Cam></Svg>;
};

// 5 (Ullu): "Ek ullu parivar, ek saal mein, teen hazaar se zyada chuhe kha sakta hai!" blackboard: owl family, "1 Saal", the number rolls up to 3000+
const ChalkOwl: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => <g transform={`translate(${x} ${y}) scale(${s})`} {...chalk}><path d="M0,-60 C44,-60 60,-24 58,10 C56,46 30,60 0,60 C-30,60 -56,46 -58,10 C-60,-24 -44,-60 0,-60 Z" /><circle cx={-22} cy={-14} r={16} /><circle cx={22} cy={-14} r={16} /><path d="M-30,-56 L-44,-84 L-14,-60 M30,-56 L44,-84 L14,-60 M-8,6 L0,18 L8,6" /></g>;
const ChalkMouse: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => k <= 0 ? null : <g transform={`translate(${x} ${y}) scale(${0.42 * Math.min(1, k)})`} {...chalk} strokeWidth={14}><path d="M-60,0 C-60,-40 30,-50 60,-16 C70,-4 60,8 40,10 C10,14 -60,20 -60,0 Z" /><circle cx={24} cy={-36} r={14} /><path d="M-60,0 Q-100,0 -110,-30" /></g>;
export const UsCount: React.FC<V> = ({f, sc, dur}) => {
  const sa = at(sc, 'साल', 1, Math.round(dur * 0.3)), te = at(sc, 'तीन', 1, Math.round(dur * 0.5)), ch = at(sc, 'चूहे', 1, Math.round(dur * 0.75)), o = talk(sc, f);
  const fam = ip(f, [2, 10], [0, 1], back), yr = ip(f, [sa - 3, sa + 5], [0, 1], back), n = Math.round(ip(f, [te - 2, ch], [0, 3000], out3)), big = ip(f, [ch - 2, ch + 6], [0, 1], back);
  return <Svg><Cam z={ip(f, [0, 10], [0.88, 1], back)} cy={1200}><Classroom />
    <Board x={540} y={700} w={700} h={460}>
      <g transform={`scale(${fam})`}><ChalkOwl x={-250} y={90} s={1} /><ChalkOwl x={-120} y={90} s={1} />{[-20, 50, 120].map(x => <ChalkOwl key={x} x={x} y={110} s={0.6} />)}</g>
      {yr > 0 && <g transform={`translate(250 100) scale(${yr})`}><Txt x={0} y={20} s={64} fill="#fffdf2">1 Saal</Txt></g>}
      {f >= te - 2 && <Txt x={0} y={330} s={lerp(130, 150, big)} fill="#ffe23d" line={INK} lw={0.08}>{n >= 3000 ? '3000+' : String(n)}</Txt>}
      {Array.from({length: 12}).map((_, i) => <ChalkMouse key={i} x={-300 + (i % 6) * 120} y={i < 6 ? 200 : 410} k={ip(f, [te + i * 2, te + i * 2 + 6], [0, 1], back)} />)}
    </Board>
    <Ullu x={800} y={1620} s={0.84} f={f} talk={o} cap chalk mood={big > 0.5 ? 'happy' : 'sly'} look={[-0.6, -0.5]} rw={60 + Math.sin(f * 0.25) * 30} lw={10} tilt={6} />
    <Human x={250} y={1640} s={0.62} f={f} kind="dadi" mood={big > 0.5 ? 'scared' : 'soft'} mouth={big > 0.5 ? 'shock' : 'flat'} look={[0.4, -0.6]} lh={[-150, -300]} rh={big > 0.5 ? [100, -640] : [150, -300]} rb={-50} />
  </Cam></Svg>;
};

// 6 (Dadi): "Achha? Isiliye mere godaam mein ek bhi chuha nahi bacha?" Dadi opens the godaam: sacks full, the last mice leave town with their bundles
export const UsGodaam: React.FC<V> = ({f, sc, dur}) => {
  const go = at(sc, 'गोदाम', 1, Math.round(dur * 0.4)), ek = at(sc, 'एक', 1, Math.round(dur * 0.6)), o = talk(sc, f), door = ip(f, [go - 8, go + 4], [0, 1], out3), run = ip(f, [ek - 6, ek + 70], [0, 1]);
  return <Svg><Cam z={1.04 + 0.04 * ip(f, [go, go + 30], [0, 1])} cx={360} cy={1300}><Aangan f={f} door={door}>
    {door > 0.2 && <g>{[210, 300, 390].map((bx, i) => <Bori key={bx} x={bx} y={1384} s={0.6 - i * 0.03} />)}{[255, 345].map(bx => <Bori key={bx} x={bx} y={1270} s={0.5} />)}</g>}
    {run > 0 && [0, 1].map(i => <Potli key={i} x={lerp(380, 1250, Math.max(0, run - i * 0.15))} y={1620 + i * 70} s={0.85} f={f + i * 5} c={i ? '#3f7fff' : '#e8384f'} />)}
    <Human x={620} y={1560} s={0.8} f={f} kind="dadi" mood={door > 0.5 ? 'scared' : 'sly'} mouth={o > 0 ? dMouth(o) : 'shock'} look={door > 0.5 ? [-0.8, 0.2] : [-0.6, 0]} tilt={door > 0.5 ? -6 : 0} lh={[-260, -560]} lb={-30} rh={[150, -300]} />
    <Ullu x={950} y={1172} s={0.5} f={f} mood="happy" tilt={6} />
    <Tag x={420} y={800} k={ip(f, [ek - 2, ek + 6], [0, 1], back)} text="0 Chuhe" c="#e8457b" />
  </Aangan></Cam></Svg>;
};

// 7 (Ullu): "Haan Dadi! Poora anaaj bach gaya, aur mera pet bhi full!" (then the like call) Ullu lounges on a sack, patting a round belly
export const UsPet: React.FC<V> = ({f, sc, dur}) => {
  const pe = at(sc, 'पेट', 1, Math.round(dur * 0.4)), o = talk(sc, f), burp = ip(f, [pe + 6, pe + 12], [0, 1], back) * (1 - ip(f, [pe + 30, pe + 38], [0, 1])), pat = Math.max(0, Math.sin(f * 0.5)) * 30;
  return <Svg><Rays f={f} a="#ffb84a" b="#ffd27a" /><Cam z={ip(f, [0, 10], [0.86, 1], back)} cy={1400}>
    <rect y={1600} width={1080} height={400} fill="#c9773a" />
    {[220, 860].map(bx => <Bori key={bx} x={bx} y={1720} s={0.9} />)}
    <Bori x={540} y={1760} s={1.3} />
    <g transform={`translate(540 1500) rotate(${-8 + Math.sin(f * 0.1) * 2})`}>
      <ellipse cx={0} cy={-150} rx={150} ry={130} fill="#f4dcae" stroke={INK} strokeWidth={8} />
      <Ullu x={0} y={0} s={0.9} f={f} talk={o} mood="happy" lw={-30 + pat} rw={-30 + pat} tilt={-4} />
      <ellipse cx={0} cy={-120} rx={124} ry={104} fill="#f4dcae" stroke={INK} strokeWidth={7} /><path d="M-40,-110 q40,30 80,0" stroke="#c99a5e" strokeWidth={6} fill="none" />
    </g>
    {burp > 0 && <g transform={`translate(800 ${1060 - burp * 30}) scale(${burp}) rotate(8)`}><Txt x={0} y={0} s={96} fill="#fff" line={INK} lw={0.18}>Burrp!</Txt></g>}
  </Cam></Svg>;
};

// 8 (Dadi): "Theek hai, tu yahin reh. Par raat ko hoo-hoo kiya, to ye jhaadu taiyaar hai!" Dadi shakes the broom; Ullu gulps
export const UsTwist: React.FC<V> = ({f, sc, dur}) => {
  const hu = at(sc, 'हू', 1, Math.round(dur * 0.5)), jh = at(sc, 'झाड़ू', 1, Math.round(dur * 0.8)), o = talk(sc, f), up = ip(f, [jh - 6, jh + 4], [0, 1], back), wob = Math.sin(f * 0.8) * 10 * up;
  const a = lerp(150, 70 + wob, up), g = grip(up > 0.3 ? [lerp(200, 220, up), lerp(-360, -820, up)] : [200, -360], a);
  return <Svg><Cam z={1.02 + 0.1 * up} cx={lerp(540, 600, up)} cy={1240} x={shake(f, jh, 10)}><Aangan f={f}>
    <Ullu x={870} y={1172} s={0.66} f={f} mood={f > jh ? 'scared' : 'soft'} look={[-1, 0.3]} drop={ip(f, [jh, jh + 6], [0, 0.8])} tilt={f > jh ? -10 : 0} />
    {f > jh + 4 && <path d={`M985,${940 + (f - jh) * 1.5} q16,26 0,40 q-16,-14 0,-40 Z`} fill="#7fd0ff" stroke={INK} strokeWidth={5} />}
    <Human x={360} y={1520} s={0.76} f={f} kind="dadi" mood={up > 0.3 ? 'angry' : 'soft'} mouth={o > 0 ? dMouth(o) : 'flat'} look={[1, -0.4]} tilt={up > 0.3 ? 5 : 0} rh={g.rh} lh={[-190, -330]} rb={-10} lb={60} held={<Jhaadu p={g.rh} a={a} />} />
    {f < jh - 6 && <Crossed x={470} y={860} k={ip(f, [hu - 4, hu + 4], [0, 1], back)} c={ip(f, [hu + 6, hu + 14], [0, 1], back)} text="Hoo-Hoo" />}
    <Stamp x={450} y={790} k={ip(f, [jh, jh + 8], [0, 1], back)} text="TAIYAAR!" r={-6} s={0.66} />
  </Aangan></Cam></Svg>;
};

// 9 (Ullu): "Arre Dadi! Ye video apni dadi ko bhejo, jo aaj bhi ullu dekhkar kehti hain," facepalm, phone, then back to the hook (loop into "Bhaag ullu!")
export const UsSend: React.FC<V> = ({f, sc, dur}) => {
  const bh = at(sc, 'भेजो', 1, 50), o = talk(sc, f), sent = ip(f, [bh - 4, bh + 6], [0, 1], back), cut = Math.min(bh + 24, Math.round(dur - 26));
  if (f < bh - 14) return <Svg><Rays f={f} a="#ff9a3c" b="#ffb86a" /><Cam z={ip(f, [0, 10], [0.86, 1], back)} cy={1300}>
    <Ullu x={540} y={1560} s={1.3} f={f} talk={o} mood="closed" lw={-20} rw={ip(f, [0, 8], [0, 150], back)} tilt={Math.sin(f * 0.2) * 4} />
  </Cam></Svg>;
  if (f < cut) return <Svg><Rays f={f} a="#22b36a" b="#4ad48a" /><g transform={`translate(540 1140) scale(${ip(f, [bh - 14, bh - 6], [0.6, 1], back)}) rotate(${Math.sin(f * 0.1) * 2})`} stroke={INK} strokeWidth={12} strokeLinejoin="round">
    <rect x={-290} y={-470} width={580} height={940} rx={70} fill="#1b1a2b" /><rect x={-252} y={-410} width={504} height={820} rx={30} fill="#f2ede4" strokeWidth={0} />
    <rect x={-252} y={-410} width={504} height={130} rx={30} fill="#1f8f6a" strokeWidth={0} /><circle cx={-170} cy={-346} r={42} fill="#e8457b" strokeWidth={6} /><Txt x={20} y={-322} s={62}>Dadi</Txt>
    <g transform={`translate(${lerp(0, 60, sent)} ${lerp(200, 40, sent)}) scale(${0.4 + 0.6 * sent})`} opacity={Math.min(1, sent * 1.5)}><rect x={-200} y={-170} width={380} height={330} rx={26} fill="#d6f5c8" strokeWidth={6} /><rect x={-178} y={-150} width={336} height={220} rx={14} fill="#3fb0f2" strokeWidth={5} />
      <g transform="translate(-70 60) scale(0.2)"><Human x={0} y={0} s={1} f={f} kind="dadi" mood="angry" mouth="shock" rh={[250, -880]} lh={[230, -800]} held={<Jhaadu p={[250, -880]} a={60} />} /></g><g transform="translate(80 50) scale(0.22)"><Ullu x={0} y={0} s={1} f={f} mood="scared" lw={100} rw={100} /></g>
      <path d="M90,120 l14,14 l26,-30 M110,120 l14,14 l26,-30" fill="none" stroke="#3f7fff" strokeWidth={8} /></g>
  </g></Svg>;
  // loop: back in the courtyard, Ullu dozing on the wall, Dadi spots him and lifts the broom (flows into "Bhaag ullu!")
  const q = f - cut, lift = ip(q, [4, 20], [0, 1], out3), a = lerp(150, 55, lift), g = grip([200, lerp(-360, -780, lift)], a);
  return <Svg><Cam z={1.05} cy={1300}><Aangan f={f}>
    <Ullu x={870} y={1172} s={0.72} f={f} mood={q > 12 ? 'scared' : 'closed'} tilt={8} drop={q > 12 ? 0.5 : 0} />
    <Human x={360} y={1520} s={0.76} f={f} kind="dadi" mood="angry" mouth="shock" look={[0.8, -0.6]} tilt={4} rh={g.rh} lh={[-190, -330]} rb={-10} lb={60} held={<Jhaadu p={g.rh} a={a} />} />
  </Aangan></Cam></Svg>;
};

export const ULLUSHUBH_VISUALS: Record<string, React.FC<V>> = {us_hook: UsHook, us_galat: UsGalat, us_sota: UsSota, us_shift: UsShift, us_count: UsCount, us_godaam: UsGodaam, us_pet: UsPet, us_twist: UsTwist, us_send: UsSend};
