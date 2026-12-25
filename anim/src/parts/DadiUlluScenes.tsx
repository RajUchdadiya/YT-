import React from 'react';
import {Easing} from 'remotion';
import {Scene} from '../types';
import {Eye, ip, lerp, Mood, P} from './ElephantRig';
import {Svg} from './ZombieScenes';
import {Human, INK, Rays, Txt, Dust, Zzz} from './RaccoonRig';

// "Dadi vs Professor Ullu", episode 1: "Billi Rasta Kaate To Kya Hota Hai?" (billi_rasta_hi, Hindi channel, 2026-12-23).
// First CHARACTER episode: two voices in one take (Dadi = Gacrux, Ullu = Algenib), scene "who" says who speaks;
// the speaker's mouth / beak moves only while their words are spoken. Comedy, no moral.
// Myth origin kept soft ("kehte hain"): one popular explanation is that at night, cats' shining eyes startled the bullocks
// pulling carts, so travellers stopped. Black cats are just going about their business (here: a mouse).
type V = {f: number; dur: number; sc: Scene; fps: number};
export const OFF = (sc: Scene) => (sc.start > 0 ? 0.25 : 0);
export const at = (sc: Scene, w: string, n = 1, fallback = 40) => { const h = sc.words.filter(x => x[0].includes(w))[n - 1]; return h ? Math.max(0, Math.round((h[1] - sc.start + OFF(sc)) * 30)) : fallback; };
// mouth open on this frame? (only while a word of this scene is being spoken; flaps ~5 times a second)
export const talk = (sc: Scene, f: number) => { const t = sc.start + f / 30 - OFF(sc); const w = sc.words.find(x => t >= x[1] - 0.02 && t <= x[2] + 0.02); return w ? (Math.floor(f / 3) % 2 === 0 ? 1 : 0.35) : 0; };
export const back = Easing.out(Easing.back(1.8)), out3 = Easing.out(Easing.cubic);
export const shake = (f: number, t: number, a = 16, d = 12) => f >= t && f < t + d ? Math.sin((f - t) * 2.5) * a * (1 - (f - t) / d) : 0;
export const Cam: React.FC<{x?: number; y?: number; z?: number; cx?: number; cy?: number; children: React.ReactNode}> = ({x = 0, y = 0, z = 1, cx = 540, cy = 1200, children}) => <g transform={`translate(${cx + x} ${cy + y}) scale(${z}) translate(${-cx} ${-cy})`}>{children}</g>;
export const useId = () => React.useId().replace(/:/g, '');
export const dMouth = (o: number): 'shock' | 'flat' | 'smile' => (o > 0.6 ? 'shock' : 'flat');

// ---------- Professor Ullu: front view, round glasses, about 480 high, origin between the feet ----------
type UProps = {x: number; y: number; s: number; f: number; talk?: number; mood?: Mood | 'closed' | 'happy'; look?: P; lw?: number; rw?: number; cap?: boolean;
  tilt?: number; drop?: number; sleepy?: number; hop?: number; flip?: boolean; chalk?: boolean};
export const Ullu: React.FC<UProps> = ({x, y, s, f, talk: o = 0, mood = 'soft', look = [0, 0], lw = 0, rw = 0, cap, tilt = 0, drop = 0, sleepy = 0, hop = 0, flip, chalk}) => {
  const u = useId(), br = Math.sin(f * 0.12) * 4, eyeSh = mood === 'closed' || mood === 'happy';
  const wing = (d: 1 | -1, a: number) => (
    <g transform={`rotate(${-d * a} ${d * 120} -250)`}>
      <path d={`M${d * 112},-280 C${d * 196},-250 ${d * 214},-130 ${d * 176},-40 C${d * 160},-20 ${d * 136},-34 ${d * 132},-60 C${d * 118},-120 ${d * 104},-200 ${d * 112},-280 Z`} fill={`url(#w${u})`} stroke={INK} strokeWidth={8} />
      <path d={`M${d * 150},-200 q${d * 20},40 ${d * 14},90 M${d * 132},-160 q${d * 14},40 ${d * 10},80`} stroke="#5a3418" strokeWidth={6} fill="none" />
      {chalk && d === 1 && <rect x={150} y={-58} width={56} height={20} rx={8} transform="rotate(-30 178 -48)" fill="#fffdf2" stroke={INK} strokeWidth={5} />}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y - hop}) scale(${flip ? -s : s} ${s})`} strokeLinejoin="round" strokeLinecap="round">
      <defs><radialGradient id={`b${u}`} cx="0.42" cy="0.25" r="0.85"><stop offset="0" stopColor="#d49a5c" /><stop offset="0.6" stopColor="#a8703a" /><stop offset="1" stopColor="#7a4a22" /></radialGradient>
        <linearGradient id={`w${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9a6432" /><stop offset="1" stopColor="#6e421c" /></linearGradient></defs>
      <ellipse cx={0} cy={6} rx={150} ry={22} fill="#20183a" opacity={0.28} />
      {[-1, 1].map(d => <g key={`ft${d}`}><path d={`M${d * 50},-14 l${-d * 28},14 M${d * 50},-14 l0,16 M${d * 50},-14 l${d * 28},14`} stroke="#f0a020" strokeWidth={14} /><path d={`M${d * 50},-40 V-14`} stroke="#f0a020" strokeWidth={16} /></g>)}
      <g transform={`translate(0 ${br * 0.4}) rotate(${tilt} 0 -200)`}>
        <path d="M0,-470 C120,-470 176,-380 172,-250 C168,-120 120,-30 0,-30 C-120,-30 -168,-120 -172,-250 C-176,-380 -120,-470 0,-470 Z" fill={`url(#b${u})`} stroke={INK} strokeWidth={8} />
        <path d="M0,-250 C76,-250 112,-180 108,-120 C104,-66 62,-40 0,-40 C-62,-40 -104,-66 -108,-120 C-112,-180 -76,-250 0,-250 Z" fill="#f4dcae" />
        {[[-46, -190], [0, -200], [46, -190], [-60, -140], [-14, -150], [32, -150], [66, -140], [-36, -96], [10, -100], [54, -96]].map(([a, b], i) => <path key={i} d={`M${a - 12},${b} q12,12 24,0`} stroke="#b27a42" strokeWidth={6} fill="none" />)}
        {/* ear tufts */}
        {[-1, 1].map(d => <path key={`t${d}`} d={`M${d * 70},-440 L${d * 150},${-540 + Math.sin(f * 0.15 + d) * 6} L${d * 140},-420 Z`} fill="#7a4a22" stroke={INK} strokeWidth={8} />)}
        {/* facial disc */}
        {[-1, 1].map(d => <circle key={`fd${d}`} cx={d * 66} cy={-350} r={78} fill="#f6e6c2" stroke="#c99a5e" strokeWidth={5} />)}
        {eyeSh ? [-1, 1].map(d => <path key={`e${d}`} d={mood === 'happy' ? `M${d * 66 - 34},-340 q34,-40 68,0` : `M${d * 66 - 34},-350 q34,26 68,0`} fill="none" stroke={INK} strokeWidth={12} />)
          : ([-1, 1] as const).map(d => <Eye key={`e${d}`} x={d * 66} y={-350} r={50} side={d} mood={mood as Mood} look={look} blink={sleepy} iris="#ffb21e" lid="#e8cf9e" line={INK} />)}
        {/* brows */}
        {[-1, 1].map(d => <path key={`br${d}`} d={mood === 'angry' ? `M${d * 20},-414 L${d * 120},-440` : mood === 'scared' ? `M${d * 20},-440 Q${d * 70},-470 ${d * 124},-440` : `M${d * 22},-430 Q${d * 70},-452 ${d * 122},-430`} fill="none" stroke="#5a3418" strokeWidth={13} />)}
        {/* glasses (slide down when shocked) */}
        <g transform={`translate(0 ${drop * 46})`} fill="none" stroke={INK}>
          {[-1, 1].map(d => <circle key={`g${d}`} cx={d * 66} cy={-350} r={66} strokeWidth={13} fill="#ffffff" fillOpacity={0.12} />)}
          <path d="M-4,-360 Q0,-374 4,-360" strokeWidth={11} /><path d="M-132,-360 L-166,-376 M132,-360 L166,-376" strokeWidth={10} />
          {[-1, 1].map(d => <path key={`gl${d}`} d={`M${d * 66 - 36},-386 q14,-14 30,-16`} stroke="#fff" strokeWidth={8} opacity={0.8} />)}
        </g>
        {/* beak: lower part drops while talking */}
        <path d={`M-20,-282 Q0,${-262 + o * 50} 20,-282 L16,${-262 + o * 48} Q0,${-246 + o * 62} -16,${-262 + o * 48} Z`} fill="#c97a12" stroke={INK} strokeWidth={6} />
        {o > 0.4 && <path d={`M-14,-280 Q0,${-250 + o * 46} 14,-280 Z`} fill="#7c1f2e" stroke="none" />}
        <path d="M-26,-310 L26,-310 L0,-266 Z" fill="#ffb02a" stroke={INK} strokeWidth={7} />
        {cap && <g transform="translate(0 -470)"><path d="M-150,-30 L0,-84 L150,-30 L0,24 Z" fill="#2a2440" stroke={INK} strokeWidth={8} /><path d="M-86,0 V40 Q0,70 86,40 V0" fill="#2a2440" stroke={INK} strokeWidth={8} /><path d={`M0,-30 L120,-20 L${126 + Math.sin(f * 0.2) * 6},60`} stroke="#ffc83d" strokeWidth={8} fill="none" /><circle cx={126 + Math.sin(f * 0.2) * 6} cy={66} r={12} fill="#ffc83d" stroke={INK} strokeWidth={4} /></g>}
        {wing(-1, lw)}{wing(1, rw)}
      </g>
    </g>
  );
};

// ---------- black cat, side view, facing right, about 330 high and 430 long; origin under the body ----------
type CProps = {x: number; y: number; s: number; f: number; walk?: number; flip?: boolean; look?: P; mood?: Mood | 'happy'; mouse?: boolean; run?: boolean};
export const BlackCat: React.FC<CProps> = ({x, y, s, f, walk, flip, look = [0.3, 0.2], mood = 'soft', mouse, run}) => {
  const u = useId(), ph = walk ?? 0, moving = walk !== undefined, bob = moving ? Math.abs(Math.sin(ph)) * (run ? 16 : 6) : 0, tw = Math.sin(f * 0.18) * 14;
  const leg = (lx: number, p: number, front: boolean) => { const sw = moving ? Math.sin(ph + p) * (run ? 46 : 26) : 0, lift = moving ? Math.max(0, Math.cos(ph + p)) * (run ? 26 : 12) : 0;
    return <g><path d={`M${lx},-90 Q${lx + sw * 0.4},-50 ${lx + sw},${-10 - lift}`} stroke={INK} strokeWidth={42} fill="none" /><path d={`M${lx},-90 Q${lx + sw * 0.4},-50 ${lx + sw},${-10 - lift}`} stroke={front ? '#3a3352' : '#2a2440'} strokeWidth={28} fill="none" /><ellipse cx={lx + sw + 6} cy={-8 - lift} rx={22} ry={12} fill="#3a3352" stroke={INK} strokeWidth={6} /></g>; };
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} strokeLinejoin="round" strokeLinecap="round">
      <defs><radialGradient id={`c${u}`} cx="0.45" cy="0.2" r="0.9"><stop offset="0" stopColor="#5a5078" /><stop offset="0.55" stopColor="#2e2844" /><stop offset="1" stopColor="#1a1628" /></radialGradient></defs>
      <ellipse cx={0} cy={4} rx={190} ry={18} fill="#20183a" opacity={0.3} />
      {leg(-100, Math.PI, false)}{leg(80, 0, false)}
      <g transform={`translate(0 ${-bob})`}>
        <path d={`M-150,-130 C-210,-170 -230,-260 ${-200 + tw},-330 C${-190 + tw},-356 ${-160 + tw},-350 ${-168 + tw},-326 C${-196 + tw},-260 -180,-190 -130,-150`} fill="#2e2844" stroke={INK} strokeWidth={8} />
        <path d="M-170,-110 C-170,-180 -90,-200 0,-196 C90,-200 160,-176 160,-110 C160,-60 100,-46 0,-50 C-100,-46 -170,-60 -170,-110 Z" fill={`url(#c${u})`} stroke={INK} strokeWidth={8} />
        <path d="M-90,-176 Q0,-190 90,-176" stroke="#6a6090" strokeWidth={8} fill="none" opacity={0.7} />
        <g transform={`translate(${170} ${-210 + Math.sin(f * 0.1) * 3})`}>
          {[-1, 1].map(d => <path key={d} d={`M${d * 30 - 26},-60 L${d * 58},-122 L${d * 66},-46 Z`} fill="#2e2844" stroke={INK} strokeWidth={8} />)}
          {[-1, 1].map(d => <path key={`i${d}`} d={`M${d * 44},-70 L${d * 56},-104 L${d * 58},-62 Z`} fill="#ff8fb0" />)}
          <path d="M0,-82 C62,-82 92,-44 90,0 C88,46 52,74 0,74 C-52,74 -88,46 -90,0 C-92,-44 -62,-82 0,-82 Z" fill={`url(#c${u})`} stroke={INK} strokeWidth={8} />
          {mood === 'happy' ? [-1, 1].map(d => <path key={`e${d}`} d={`M${d * 36 - 18},-8 q18,-22 36,0`} fill="none" stroke="#c9f25a" strokeWidth={9} />)
            : [-1, 1].map(d => <g key={`e${d}`}><ellipse cx={d * 36} cy={-10} rx={24} ry={mood === 'sly' ? 16 : 26} fill="#c9f25a" stroke={INK} strokeWidth={6} /><ellipse cx={d * 36 + look[0] * 8} cy={-10 + look[1] * 6} rx={6} ry={mood === 'sly' ? 12 : 20} fill="#140d10" /><circle cx={d * 36 - 8} cy={-20} r={6} fill="#fff" /></g>)}
          <path d="M-9,20 L9,20 L0,30 Z" fill="#ff7a9a" stroke={INK} strokeWidth={4} />
          <path d="M0,30 Q-12,44 -24,36 M0,30 Q12,44 24,36 M-40,22 h-56 M-40,32 l-52,14 M40,22 h56 M40,32 l52,14" fill="none" stroke="#9a92b8" strokeWidth={4} />
          {mouse && <g transform="translate(10 52) rotate(10)"><path d="M0,0 C30,-26 80,-20 92,6 C80,26 30,26 0,0 Z" fill="#b8b2c4" stroke={INK} strokeWidth={5} /><circle cx={70} cy={-14} r={12} fill="#ffb0c4" stroke={INK} strokeWidth={4} /><path d="M0,0 q-30,10 -40,40" stroke="#ffb0c4" strokeWidth={5} fill="none" /></g>}
        </g>
      </g>
      {leg(-60, 0, true)}{leg(120, Math.PI, true)}
    </g>
  );
};
export const Mouse: React.FC<{x: number; y: number; s: number; f: number; flip?: boolean}> = ({x, y, s, f, flip}) => {
  const ph = f * 1.2;
  return <g transform={`translate(${x} ${y - Math.abs(Math.sin(ph)) * 12}) scale(${flip ? -s : s} ${s})`} stroke={INK} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
    <path d={`M-70,-40 Q-140,-30 -160,${-70 + Math.sin(f * 0.6) * 14}`} stroke="#ffb0c4" strokeWidth={7} fill="none" />
    {[-30, 30].map((lx, i) => <path key={i} d={`M${lx},-24 l${Math.sin(ph + i * 3) * 18},24`} strokeWidth={9} />)}
    <path d="M-80,-40 C-80,-90 30,-100 70,-60 C90,-44 90,-30 70,-22 C30,-10 -80,-6 -80,-40 Z" fill="#b8b2c4" />
    <circle cx={30} cy={-84} r={24} fill="#c8c2d4" /><circle cx={30} cy={-84} r={12} fill="#ffb0c4" stroke="none" />
    <circle cx={60} cy={-60} r={8} fill={INK} /><circle cx={63} cy={-63} r={3} fill="#fff" stroke="none" /><circle cx={90} cy={-38} r={8} fill="#ff7a9a" />
  </g>;
};

// ---------- bullock cart at night (for the "zamane" explanation), side view facing right ----------
const Bull: React.FC<{x: number; y: number; s: number; f: number; rear?: number; scared?: boolean}> = ({x, y, s, f, rear = 0, scared}) => {
  const st = Math.sin(f * 0.3) * (rear > 0.1 ? 0 : 10);
  return <g transform={`translate(${x} ${y}) scale(${s}) rotate(${-16 * rear} -120 0)`} stroke={INK} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round">
    {[[-120, 0], [-70, 2], [90, 1], [130, 3]].map(([lx, p], i) => <path key={i} d={`M${lx},-110 L${lx + (p % 2 ? st : -st) + (i > 1 ? -40 * rear : 0)},${i > 1 ? -12 - 60 * rear : -12}`} stroke="#d9d2c4" strokeWidth={34} />)}
    <path d="M-170,-150 C-180,-230 -60,-250 40,-240 C110,-260 170,-240 180,-170 C190,-110 150,-90 60,-96 C-40,-90 -170,-80 -170,-150 Z" fill="#efe8da" />
    <path d="M40,-240 Q80,-300 130,-250" fill="#efe8da" />
    <path d={`M-170,-160 Q-210,-140 -206,${-90 + Math.sin(f * 0.2) * 8}`} stroke="#efe8da" strokeWidth={14} fill="none" />
    <g transform="translate(220 -190)"><path d="M-50,-40 C-10,-60 40,-50 56,-10 C66,20 50,54 10,56 C-30,58 -60,30 -60,0 Z" fill="#efe8da" />
      <path d="M-30,-44 Q-50,-100 -10,-110 M20,-50 Q30,-104 70,-96" stroke="#f4d77a" strokeWidth={14} fill="none" />
      <ellipse cx={34} cy={36} rx={26} ry={18} fill="#e8b0a8" strokeWidth={5} />
      <circle cx={6} cy={-8} r={scared ? 16 : 10} fill="#fff" strokeWidth={5} /><circle cx={8} cy={-8} r={scared ? 5 : 6} fill={INK} stroke="none" /></g>
  </g>;
};
const Cart: React.FC<{x: number; y: number; s: number; f: number; roll?: number}> = ({x, y, s, f, roll = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={8} strokeLinejoin="round">
    <path d="M100,-150 L360,-170" stroke="#8a5a2a" strokeWidth={16} />
    <path d="M-200,-260 L120,-260 L100,-140 L-180,-140 Z" fill="#b5793a" /><path d="M-200,-260 Q-40,-360 120,-260" fill="#e0b060" />
    <g transform={`translate(-50 -90) rotate(${roll})`}><circle r={92} fill="none" stroke="#6e421c" strokeWidth={18} />{[0, 45, 90, 135].map(a => <path key={a} d="M-86,0 H86" transform={`rotate(${a})`} stroke="#6e421c" strokeWidth={10} />)}<circle r={16} fill="#6e421c" /></g>
    <g transform={`translate(110 -250) rotate(${Math.sin(f * 0.2) * 8})`}><path d="M0,0 V40" strokeWidth={5} /><rect x={-18} y={40} width={36} height={46} rx={8} fill="#ffe27a" /><circle cy={64} r={60} fill="#ffe27a" opacity={0.25} stroke="none" /></g>
  </g>
);

// ---------- sets ----------
export const Gali: React.FC<{f: number; dx?: number; wall?: boolean; children?: React.ReactNode}> = ({f, dx = 0, wall = true, children}) => {
  const u = useId();
  return (
    <g>
      <defs><linearGradient id={`s${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3fb0f2" /><stop offset="0.6" stopColor="#9fe0ff" /><stop offset="1" stopColor="#e6f8ff" /></linearGradient>
        <radialGradient id={`g${u}`}><stop offset="0" stopColor="#fff6b0" stopOpacity={0.9} /><stop offset="1" stopColor="#fff6b0" stopOpacity={0} /></radialGradient></defs>
      <rect x={-300} y={-300} width={1680} height={2520} fill={`url(#s${u})`} />
      <circle cx={860 + dx * 0.2} cy={760} r={230} fill={`url(#g${u})`} /><circle cx={860 + dx * 0.2} cy={760} r={86} fill="#ffe24a" stroke="#f0b020" strokeWidth={8} />
      {[[160, 720, 1], [620, 670, 0.8]].map(([cx, cy, k], i) => <g key={i} transform={`translate(${cx + dx * 0.3 + Math.sin(f * 0.01 + i) * 20} ${cy}) scale(${k})`} fill="#fff"><circle r={50} /><circle cx={60} cy={10} r={40} /><circle cx={-60} cy={14} r={36} /><rect x={-96} y={10} width={196} height={40} rx={20} /></g>)}
      <g transform={`translate(${dx * 0.6} 0)`}>
        {[[-60, 900, 300, '#ff9f5a'], [230, 960, 260, '#ffd25a'], [480, 920, 280, '#7fd0a0'], [750, 880, 330, '#ff7fa8']].map(([x0, top, w, c], i) => <g key={i} stroke={INK} strokeWidth={7}>
          <rect x={x0 as number} y={top as number} width={w as number} height={1360 - (top as number)} fill={c as string} /><path d={`M${(x0 as number) - 14},${top} H${(x0 as number) + (w as number) + 14}`} strokeWidth={18} />
          {[0.28, 0.72].map(q => <rect key={q} x={(x0 as number) + (w as number) * q - 36} y={(top as number) + 60} width={72} height={88} rx={10} fill="#bfeaff" />)}
          <rect x={(x0 as number) + (w as number) / 2 - 50} y={1200} width={100} height={160} rx={10} fill="#8a5a3a" /></g>)}
      </g>
      <rect x={-300} y={1350} width={1680} height={900} fill="#d8c3a0" /><rect x={-300} y={1350} width={1680} height={22} fill="#b8a07a" stroke={INK} strokeWidth={6} />
      <path d="M-300,1700 H1380" stroke="#c9b28c" strokeWidth={10} strokeDasharray="60 50" />
      {wall && <g transform={`translate(${dx} 0)`} stroke={INK} strokeWidth={7}><rect x={730} y={1180} width={400} height={180} fill="#efd8b2" /><path d="M730,1240 H1130 M730,1300 H1130 M800,1180 V1240 M900,1240 V1300 M1000,1180 V1240 M860,1300 V1360 M980,1300 V1360" stroke="#c9ac80" strokeWidth={5} /><rect x={716} y={1164} width={430} height={24} fill="#d8bc90" /></g>}
      {children}
    </g>
  );
};
// the cat's path: a red dashed line ("rasta kaat diya")
const Trail: React.FC<{x0: number; x1: number; y: number; k?: number}> = ({x0, x1, y, k = 1}) => k <= 0 ? null : <path d={`M${x0},${y} H${lerp(x0, x1, Math.min(1, k))}`} stroke="#ff3b4e" strokeWidth={14} strokeDasharray="34 26" strokeLinecap="round" opacity={0.85} />;
export const Bang: React.FC<{x: number; y: number; k: number; s?: number; c?: string; text?: string}> = ({x, y, k, s = 1, c = '#ff3b4e', text = '!'}) => k <= 0 ? null : <g transform={`translate(${x} ${y}) scale(${s * Math.min(1, k)}) rotate(${Math.sin(k * 8) * 6})`}><Txt x={0} y={0} s={130} fill={c} line={INK} lw={0.14}>{text}</Txt></g>;
export const Stamp: React.FC<{x: number; y: number; k: number; text: string; c?: string; r?: number; s?: number}> = ({x, y, k, text, c = '#ff3b4e', r = -10, s = 1}) => k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s * lerp(1.6, 1, Math.min(1, k))})`} opacity={Math.min(1, k * 2)}>
    <rect x={-text.length * 34 - 30} y={-80} width={text.length * 68 + 60} height={120} rx={20} fill="#fff" stroke={c} strokeWidth={14} />
    <Txt x={0} y={14} s={96} fill={c}>{text}</Txt>
  </g>
);
export const Tag: React.FC<{x: number; y: number; k: number; text: string; c?: string}> = ({x, y, k, text, c = '#3f7fff'}) => k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${Math.min(1, k)})`}><rect x={-text.length * 19 - 26} y={-50} width={text.length * 38 + 52} height={72} rx={36} fill={c} stroke={INK} strokeWidth={7} /><Txt x={0} y={4} s={52} fill="#fff">{text}</Txt></g>
);
export const Board: React.FC<{x: number; y: number; w: number; h: number; children?: React.ReactNode}> = ({x, y, w, h, children}) => (
  <g transform={`translate(${x} ${y})`}><rect x={-w / 2 - 20} y={-20} width={w + 40} height={h + 40} rx={16} fill="#a8642c" stroke={INK} strokeWidth={9} /><rect x={-w / 2} y={0} width={w} height={h} rx={8} fill="#2f5a46" stroke={INK} strokeWidth={6} />
    <path d={`M${-w / 2 + 30},${h - 30} q60,-10 120,0`} stroke="#fff" strokeWidth={5} opacity={0.2} fill="none" />{children}</g>
);
export const chalk = {stroke: '#fffdf2', strokeWidth: 10, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
export const Bubble: React.FC<{x: number; y: number; r: number; k: number; tail: P; children?: React.ReactNode; id: string}> = ({x, y, r, k, tail, children, id}) => k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${Math.min(1, k)})`}>
    <clipPath id={id}><circle r={r} /></clipPath>
    {[0.35, 0.6].map((q, i) => <circle key={i} cx={tail[0] * q} cy={tail[1] * q} r={22 - i * 8} fill="#fff" stroke={INK} strokeWidth={6} />)}
    <circle r={r + 12} fill="#fff" stroke={INK} strokeWidth={9} /><g clipPath={`url(#${id})`}>{children}</g>
  </g>
);

// 1 (Dadi): RUKO! Dadi's arm stops Bittu, the black cat walks across in front of them, Ullu asleep on the wall
const DuHook: React.FC<V> = ({f, sc}) => {
  const ka = at(sc, 'काट', 1, 30), o = talk(sc, f), cx = lerp(300, 820, f / 70), wake = ip(f, [ka + 4, ka + 10], [1, 0]);
  return <Svg><Cam z={1.04 - 0.03 * Math.min(1, f / 60)} cy={1300}><Gali f={f}>
    <Ullu x={890} y={1170} s={0.58} f={f} mood={wake > 0.5 ? 'closed' : 'sly'} look={[-0.8, 0.4]} sleepy={0} tilt={wake > 0.5 ? 8 : 0} />
    {wake > 0.5 && <Zzz x={950} y={880} f={f} s={0.55} />}
    <Human x={540} y={1450} s={0.56} f={f} kind="boy" mood="scared" mouth="shock" look={[0.2, 0.5]} lh={[-150, -300]} rh={[150, -300]} tilt={-4} />
    <Human x={270} y={1440} s={0.7} f={f} kind="dadi" mood="angry" mouth={o > 0 ? dMouth(o) : 'shock'} look={[0.6, 0.7]} tilt={4} lh={[-170, -820]} lb={30} rh={[350, -300]} rb={10} />
    <Trail x0={-40} x1={cx - 120} y={1575} />
    <BlackCat x={cx} y={1590} s={0.78} f={f} walk={f * 0.32} look={[0.6, 0.4]} />
    <Bang x={110} y={900} k={ip(f, [0, 5], [0.6, 1], back)} s={0.8} />
  </Gali></Cam></Svg>;
};

// 2 (Ullu): GALAT, DADI! Ullu wakes, pushes up his glasses; the cat looks back: "who are you?"
const DuGalat: React.FC<V> = ({f, sc, dur}) => {
  const ga = at(sc, 'गलत', 1, 4), ko = at(sc, 'कौन', 1, 60), o = talk(sc, f), st = ip(f, [ga, ga + 8], [0, 1], back), q = ip(f, [ko - 4, ko + 6], [0, 1], back), z = ip(f, [0, 12], [0.9, 1], out3);
  return <Svg><Cam z={z} cy={1250}><Gali f={f} dx={-120}>
    <BlackCat x={250} y={1560} s={0.62} f={f} look={[1, -0.3]} mood={q > 0.5 ? 'sly' : 'soft'} />
    {q > 0 && <g transform={`translate(360 ${1290 + Math.sin(f * 0.3) * 6}) scale(${q})`}><Txt x={0} y={0} s={130} fill="#ffe23d" line={INK} lw={0.14}>?</Txt></g>}
    <Ullu x={760} y={1190} s={1.0} f={f} talk={o} mood="sly" look={[-0.4, 0.3]} rw={ip(f, [ga - 4, ga + 4], [0, 110], back)} lw={10 + Math.sin(f * 0.2) * 4} tilt={-4 + Math.sin(f * 0.15) * 3} hop={Math.max(0, Math.sin(ip(f, [0, 10], [0, Math.PI]))) * 40} />
    <Stamp x={430} y={830} k={st} text="GALAT!" />
  </Gali></Cam></Svg>;
};

// 3 (Dadi): "Chup kar Ullu! Humare zamane mein..." finger wag + sepia memory bubble of a whole road frozen for a cat
const DuZamana: React.FC<V> = ({f, sc}) => {
  const za = at(sc, 'ज़माने', 1, 40), o = talk(sc, f), b = ip(f, [za - 6, za + 6], [0, 1], back), wag = Math.sin(f * 0.7) * 50;
  return <Svg><Cam z={1.02 + 0.03 * f / 150} cx={360} cy={1300}><Gali f={f} dx={160} wall={false}>
    <Human x={330} y={1560} s={0.96} f={f} kind="dadi" mood="angry" mouth={dMouth(o)} look={[0.5, 0]} tilt={-3} lh={[-150, -300]} rh={[230 + wag * 0.3, -760 + Math.abs(wag) * 0.2]} rb={-20} />
    <Tag x={330} y={1640} k={ip(f, [6, 14], [0, 1], back)} text="Dadi" c="#e8457b" />
    <Bubble x={790} y={940} r={230} k={b} tail={[-300, 240]} id="duzam">
      <rect x={-260} y={-260} width={520} height={520} fill="#f2d9a8" /><rect x={-260} y={60} width={520} height={200} fill="#d9b880" />
      {[-150, -50, 60, 160].map((hx, i) => <g key={i} transform={`translate(${hx} 80) scale(0.22)`}><Human x={0} y={0} s={1} f={0} kind={i % 2 ? 'boy' : 'clerk'} mood="scared" mouth="shock" lh={[-170, -760]} rh={[170, -760]} shirtC={['#b88a5a', '#a07a4a', '#c49a62', '#9a7046'][i]} /></g>)}
      <g transform={`translate(${lerp(-200, 120, (f % 90) / 90)} 170) scale(0.36)`}><BlackCat x={0} y={0} s={1} f={f} walk={f * 0.3} /></g>
      <Txt x={0} y={-150} s={64} fill="#8a5a2a">1950</Txt>
      <rect x={-260} y={-260} width={520} height={520} fill="#a8742c" opacity={0.18} />
    </Bubble>
  </Gali></Cam></Svg>;
};

// 4 (Ullu): the night road: a bullock cart, two shining eyes in the bush, the bull gets scared, the cart stops
const DuRaat: React.FC<V> = ({f, sc, dur}) => {
  const an = at(sc, 'अँधेरे', 1, Math.round(dur * 0.35)), da = at(sc, 'डर', 1, Math.round(dur * 0.7)), ru = at(sc, 'रुक', 1, Math.round(dur * 0.85)), o = talk(sc, f);
  if (f < an - 2) {
    const k = ip(f, [0, 10], [0.85, 1], back);
    return <Svg><Cam z={k} cy={1200}><rect width={1080} height={1920} fill="#ffcf8a" /><path d={Array.from({length: 12}).map((_, i) => `M${i * 96},0 V1400`).join(' ')} stroke="#ffbf6e" strokeWidth={12} /><rect y={1400} width={1080} height={600} fill="#c9773a" />
      <Board x={360} y={760} w={520} h={400}><g transform="translate(10 320) scale(0.5)" {...chalk}><path d="M-200,-260 L120,-260 L100,-140 L-180,-140 Z" /><circle cx={-50} cy={-90} r={92} /><path d="M100,-150 L300,-170" /><path d="M200,-240 C260,-260 360,-250 380,-180 C390,-120 300,-100 220,-110 Z" /></g><Txt x={0} y={80} s={60} fill="#fffdf2">Pehle...</Txt></Board>
      <Ullu x={840} y={1440} s={0.92} f={f} talk={o} cap chalk mood="soft" look={[-0.8, 0]} rw={50 + Math.sin(f * 0.3) * 20} lw={8} tilt={-5} /></Cam></Svg>;
  }
  const q = f - an, cartX = lerp(-120, 260, ip(f, [an, da], [0, 1], out3)), rear = ip(f, [da - 2, da + 6], [0, 1], back) * (1 - ip(f, [ru + 20, ru + 30], [0, 0.4])), eyes = ip(q, [4, 10], [0, 1]);
  return <Svg><Cam z={1.02 + 0.04 * ip(q, [0, 60], [0, 1])} x={shake(f, da, 12)} cy={1300}>
    <rect width={1080} height={1920} fill="#1d2a6a" /><rect width={1080} height={1100} fill="#2a2c86" />
    {Array.from({length: 26}).map((_, i) => <circle key={i} cx={(i * 397) % 1080} cy={300 + (i * 173) % 700} r={3 + (i % 3) * 2} fill="#fff" opacity={0.5 + 0.4 * Math.sin(f * 0.1 + i)} />)}
    <circle cx={200} cy={820} r={70} fill="#fff4c0" /><path d="M0,1180 Q300,1100 600,1160 T1080,1140 V1920 H0 Z" fill="#2e4a3a" /><rect y={1400} width={1080} height={520} fill="#5a4a6a" />
    <g transform="translate(860 1380)"><ellipse cx={0} cy={-90} rx={230} ry={140} fill="#1f3a2a" stroke={INK} strokeWidth={8} /><ellipse cx={-120} cy={-150} rx={120} ry={90} fill="#26483a" stroke={INK} strokeWidth={8} />
      {eyes > 0 && [-1, 1].map(d => <g key={d}><circle cx={-60 + d * 36} cy={-120} r={18 * eyes} fill="#d8ff5a" /><circle cx={-60 + d * 36} cy={-120} r={44 * eyes} fill="#d8ff5a" opacity={0.3} /></g>)}</g>
    <Cart x={cartX} y={1500} s={0.9} f={f} roll={f < da ? f * 4 : da * 4} />
    <Bull x={cartX + 390} y={1500} s={0.9} f={f} rear={rear} scared={f > da} />
    <Bang x={cartX + 600} y={1120} k={ip(f, [da, da + 5], [0, 1], back)} s={0.9} c="#ffe23d" />
    <Stamp x={540} y={830} k={ip(f, [ru - 2, ru + 6], [0, 1], back)} text="STOP!" c="#ff3b4e" r={-6} s={0.9} />
  </Cam></Svg>;
};

// 5 (Ullu): back in the lane: the cat was just chasing a mouse
const DuChuha: React.FC<V> = ({f, sc, dur}) => {
  const ap = at(sc, 'अपशकुन', 1, 25), ch = at(sc, 'चूहे', 1, 60), o = talk(sc, f), run = ip(f, [ch - 26, ch + 34], [0, 1]), cross = ip(f, [ap, ap + 8], [0, 1], back);
  return <Svg><Cam z={1.02} cy={1300}><Gali f={f}>
    <Human x={200} y={1430} s={0.6} f={f} kind="dadi" mood="soft" mouth="flat" look={[run > 0.5 ? 1 : 0.4, 0.5]} tilt={4} lh={[-150, -300]} rh={[150, -300]} />
    <Ullu x={880} y={1170} s={0.66} f={f} talk={o} mood="sly" look={[-0.7, 0.4]} rw={70 + Math.sin(f * 0.3) * 20} tilt={-5} />
    <g transform={`translate(430 860) scale(1.4)`}><Tag x={0} y={0} k={ip(f, [ap - 6, ap + 2], [0, 1], back)} text="Apshakun" c="#e8457b" />{cross > 0 && <path d={`M${-170 * cross},-44 L${170 * cross},16 M${170 * cross},-44 L${-170 * cross},16`} stroke="#ff3b4e" strokeWidth={18} strokeLinecap="round" />}</g>
    <Mouse x={lerp(-120, 1200, run)} y={1600} s={1.0} f={f} />
    <BlackCat x={lerp(-480, 900, run)} y={1610} s={0.74} f={f} walk={f * 0.6} run look={[1, 0.2]} />
    {run > 0.2 && run < 0.9 && <Dust x={lerp(-480, 900, run) - 220} y={1590} k={(f % 12) / 12} s={0.4} />}
  </Gali></Cam></Svg>;
};

// 6 (Dadi): "Achha? To ye dekh!" the cat walks back the other way with the mouse: DOUBLE apshakun
const DuDouble: React.FC<V> = ({f, sc, dur}) => {
  const de = at(sc, 'देख', 1, 16), do2 = at(sc, 'दोबारा', 1, 34), db = at(sc, 'डबल', 1, 70), o = talk(sc, f), cx = lerp(1150, 180, ip(f, [de, do2 + 30], [0, 1])), x2 = ip(f, [db - 4, db + 6], [0, 1], back);
  return <Svg><Cam z={1.03 + 0.04 * ip(f, [db, db + 20], [0, 1], out3)} x={shake(f, db, 14)} cy={1300}><Gali f={f}>
    <Human x={330} y={1440} s={0.74} f={f} kind="dadi" mood={f < do2 ? 'sly' : 'scared'} mouth={dMouth(o)} look={[0.9, 0.6]} tilt={f < do2 ? -4 : 6} lh={f < do2 ? [-150, -300] : [-120, -690]} rh={f < do2 ? [380, -520] : [120, -690]} lb={f < do2 ? 24 : 60} rb={f < do2 ? 0 : -60} />
    <Ullu x={890} y={1170} s={0.58} f={f} mood={f > do2 ? 'scared' : 'soft'} look={[-1, 0.5]} drop={ip(f, [do2, do2 + 6], [0, 0.6])} />
    <Trail x0={1120} x1={cx + 120} y={1575} />
    <BlackCat x={cx} y={1590} s={0.78} f={f} walk={f * 0.32} flip mouse mood="happy" />
    {x2 > 0 && <g transform={`translate(560 900) scale(${x2}) rotate(-8)`}><circle r={150} fill="#ff3b4e" stroke={INK} strokeWidth={10} /><Txt x={0} y={44} s={150} fill="#fff">x2</Txt></g>}
    <Bang x={150} y={960} k={ip(f, [do2, do2 + 5], [0, 1], back)} s={0.8} />
  </Gali></Cam></Svg>;
};

// 7 (Ullu): "Do baar kaata, to cut cancel!" the blackboard sum: one arrow right, one arrow left = 0
const DuCancel: React.FC<V> = ({f, sc, dur}) => {
  const ca = at(sc, 'कैंसिल', 1, Math.round(dur * 0.7)), o = talk(sc, f), a1 = ip(f, [4, 14], [0, 1], out3), a2 = ip(f, [14, 24], [0, 1], out3), z0 = ip(f, [ca - 8, ca], [0, 1], back), ok = ip(f, [ca, ca + 8], [0, 1], back);
  return <Svg><Cam z={ip(f, [0, 10], [0.88, 1], back)} cy={1200}><rect width={1080} height={1920} fill="#ffcf8a" /><path d={Array.from({length: 12}).map((_, i) => `M${i * 96},0 V1400`).join(' ')} stroke="#ffbf6e" strokeWidth={12} /><rect y={1400} width={1080} height={600} fill="#c9773a" />
    <Board x={540} y={720} w={660} h={380}>
      <g {...chalk}><path d={`M-260,90 H${lerp(-260, 180, a1)}`} />{a1 > 0.95 && <path d="M150,60 L190,90 L150,120" />}
        <path d={`M240,210 H${lerp(240, -200, a2)}`} />{a2 > 0.95 && <path d="M-170,180 L-210,210 L-170,240" />}</g>
      {z0 > 0 && <g transform={`scale(${z0})`}><Txt x={0} y={340} s={110} fill="#ffe23d">= 0</Txt></g>}
    </Board>
    <Ullu x={760} y={1580} s={0.86} f={f} talk={o} cap chalk mood={f > ca ? 'happy' : 'sly'} look={[-0.6, -0.3]} rw={ip(f, [ca - 4, ca + 4], [40, 120], back)} lw={10} tilt={6} />
    <Human x={260} y={1580} s={0.62} f={f} kind="boy" mood={f > ca ? 'happy' : 'soft'} mouth={f > ca ? 'smile' : 'flat'} look={[0.5, -0.5]} tilt={f > ca ? Math.sin(f * 0.6) * 5 : 0} lh={[-150, -300]} rh={[150, -300]} />
    <Stamp x={540} y={1240} k={ok} text="CANCEL!" c="#22a35a" r={-8} s={0.8} />
  </Cam></Svg>;
};

// 8 (Dadi): "Theek hai, chalo... RUKO! Din mein ullu dikh gaya!" she points at Ullu: the biggest apshakun
const DuTwist: React.FC<V> = ({f, sc, dur}) => {
  const ru = at(sc, 'रुको', 1, 26), ul = at(sc, 'उल्लू', 1, 50), ap = at(sc, 'अपशकुन', 1, 80), o = talk(sc, f);
  const walk = ip(f, [4, ru], [0, 1]), stop = f >= ru, pt = ip(f, [ul - 4, ul + 3], [0, 1], back), zoom = ip(f, [ap - 2, ap + 8], [0, 1], out3);
  return <Svg><Cam z={1.02 + 0.3 * zoom} cx={lerp(540, 860, zoom)} cy={lerp(1300, 1060, zoom)} x={shake(f, ru, 10)}><Gali f={f}>
    <Human x={lerp(300, 380, walk)} y={1440 - (stop ? 0 : Math.abs(Math.sin(f * 0.4)) * 10)} s={0.72} f={f} kind="dadi" mood={stop ? 'angry' : 'soft'} mouth={stop ? dMouth(o) : (o > 0.6 ? 'shock' : 'smile')} look={[1, -0.3]} tilt={stop ? -6 : 0} lh={[-150, -300]} rh={stop ? [lerp(150, 470, pt), lerp(-300, -620, pt)] : [150, -300]} rb={stop ? 0 : -24} />
    <Ullu x={890} y={1170} s={0.62} f={f} mood={f > ul ? 'scared' : 'happy'} look={[-1, 0.3]} drop={ip(f, [ul, ul + 6], [0, 1])} tilt={f > ul ? -10 : 0} />
    {f > ul && <path d={`M1000,${930 + (f - ul) * 1.5} q16,26 0,40 q-16,-14 0,-40 Z`} fill="#7fd0ff" stroke={INK} strokeWidth={5} />}
    <Bang x={170} y={920} k={ip(f, [ru, ru + 5], [0, 1], back)} s={0.8} />
    <Stamp x={540} y={830} k={ip(f, [ap, ap + 8], [0, 1], back)} text="APSHAKUN!" r={-6} s={0.66} />
  </Gali></Cam></Svg>;
};

// 9 (Ullu): "Arre Dadi!" facepalm, then send it to your dadi; the last beat sets up the hook again (loop)
const DuSend: React.FC<V> = ({f, sc, dur}) => {
  const bh = at(sc, 'भेजो', 1, 50), o = talk(sc, f), sent = ip(f, [bh - 4, bh + 6], [0, 1], back), cut = Math.min(bh + 24, Math.round(dur - 26));
  if (f < bh - 14) return <Svg><Rays f={f} a="#ff9a3c" b="#ffb86a" /><Cam z={ip(f, [0, 10], [0.86, 1], back)} cy={1300}>
    <Ullu x={540} y={1560} s={1.3} f={f} talk={o} mood="closed" lw={-20} rw={ip(f, [0, 8], [0, 150], back)} tilt={Math.sin(f * 0.2) * 4} />
  </Cam></Svg>;
  if (f < cut) return <Svg><Rays f={f} a="#22b36a" b="#4ad48a" /><g transform={`translate(540 1140) scale(${ip(f, [bh - 14, bh - 6], [0.6, 1], back)}) rotate(${Math.sin(f * 0.1) * 2})`} stroke={INK} strokeWidth={12} strokeLinejoin="round">
    <rect x={-290} y={-470} width={580} height={940} rx={70} fill="#1b1a2b" /><rect x={-252} y={-410} width={504} height={820} rx={30} fill="#f2ede4" strokeWidth={0} />
    <rect x={-252} y={-410} width={504} height={130} rx={30} fill="#1f8f6a" strokeWidth={0} /><circle cx={-170} cy={-346} r={42} fill="#e8457b" strokeWidth={6} /><Txt x={20} y={-322} s={62}>Dadi</Txt>
    <g transform={`translate(${lerp(0, 60, sent)} ${lerp(200, 40, sent)}) scale(${0.4 + 0.6 * sent})`} opacity={Math.min(1, sent * 1.5)}><rect x={-200} y={-170} width={380} height={330} rx={26} fill="#d6f5c8" strokeWidth={6} /><rect x={-178} y={-150} width={336} height={220} rx={14} fill="#3fb0f2" strokeWidth={5} />
      <g transform="translate(-60 60) scale(0.2)"><Human x={0} y={0} s={1} f={f} kind="dadi" mood="angry" mouth="shock" lh={[-170, -820]} rh={[350, -440]} /></g><g transform="translate(60 60) scale(0.26)"><BlackCat x={0} y={0} s={1} f={f} /></g>
      <path d="M90,120 l14,14 l26,-30 M110,120 l14,14 l26,-30" fill="none" stroke="#3f7fff" strokeWidth={8} /></g>
  </g></Svg>;
  // loop: back to the lane, the cat starts to walk in, Dadi's arm goes up (flows into "Ruko!")
  const q = f - cut, cx = lerp(-200, 300, ip(q, [0, 26], [0, 1]));
  return <Svg><Cam z={1.04} cy={1300}><Gali f={f}>
    <Ullu x={890} y={1170} s={0.58} f={f} mood="closed" tilt={8} />
    <Human x={540} y={1450} s={0.56} f={f} kind="boy" mood="soft" mouth="flat" look={[-0.4, 0.5]} lh={[-150, -300]} rh={[150, -300]} />
    <Human x={270} y={1440} s={0.7} f={f} kind="dadi" mood="scared" mouth="shock" look={[-0.3, 0.7]} tilt={4} lh={[-150, lerp(-300, -820, ip(q, [6, 18], [0, 1]))]} lb={30} rh={[lerp(150, 350, ip(q, [6, 18], [0, 1])), -300]} rb={10} />
    <BlackCat x={cx} y={1590} s={0.78} f={f} walk={f * 0.32} look={[0.6, 0.4]} />
  </Gali></Cam></Svg>;
};

export const DADIULLU_VISUALS: Record<string, React.FC<V>> = {du_hook: DuHook, du_galat: DuGalat, du_zamana: DuZamana, du_raat: DuRaat, du_chuha: DuChuha, du_double: DuDouble, du_cancel: DuCancel, du_twist: DuTwist, du_send: DuSend};
