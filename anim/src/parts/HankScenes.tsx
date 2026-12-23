import React from 'react';
import {Easing, random} from 'remotion';
import {Scene} from '../types';
import {Eye, ip, lerp, Mood, P} from './ElephantRig';
import {Svg} from './ZombieScenes';
import {Dust, Human, INK, Limb, Rays, Star, Txt} from './RaccoonRig';

// "Hank the Tank" (hank_tank_en, English channel, 2026-12-22). True story, South Lake Tahoe, California:
// a ~500 lb black bear nicknamed Hank the Tank was blamed for dozens of break-ins; DNA (CDFW, Feb 2022) showed at least
// three bears; in Aug 2023 bear 64F, the one linked to 21 homes, was caught: a female with three cubs. She went to a
// Colorado sanctuary and was renamed Henrietta (cubs went to a California wildlife rescue). No real person drawn.
// English caption box sits at y 1385-1470 and the title at y 450-640: faces stay between y 680 and 1370.
type V = {f: number; dur: number; sc: Scene; fps: number};
const at = (sc: Scene, w: string, n = 1, fallback = 40) => { const h = sc.words.filter(x => x[0].toLowerCase().includes(w))[n - 1]; return h ? Math.round((h[1] - sc.start + (sc.start > 0 ? 0.25 : 0)) * 30) : fallback; };
const back = Easing.out(Easing.back(1.8)), out3 = Easing.out(Easing.cubic), in2 = Easing.in(Easing.quad), io = Easing.inOut(Easing.quad);
const shake = (f: number, t: number, a = 16, d = 12) => f >= t && f < t + d ? Math.sin((f - t) * 2.5) * a * (1 - (f - t) / d) : 0;
const Cam: React.FC<{x?: number; y?: number; z?: number; cx?: number; cy?: number; children: React.ReactNode}> = ({x = 0, y = 0, z = 1, cx = 540, cy = 1100, children}) => <g transform={`translate(${cx + x} ${cy + y}) scale(${z}) translate(${-cx} ${-cy})`}>{children}</g>;
const useId = () => React.useId().replace(/:/g, '');

// ---------- bear rig (front view) ----------
type Fur = {c: string; l: string; d: string; m: string};
export const BLACK: Fur = {c: '#3d2d35', l: '#6e5864', d: '#22161d', m: '#e3ad72'};
const CINN: Fur = {c: '#9a5a34', l: '#c98a56', d: '#64361e', m: '#f4cc92'};
const BROWN: Fur = {c: '#5a3a2a', l: '#8a6248', d: '#2f1c12', m: '#e0aa70'};
type BMood = Mood | 'happy' | 'closed';
type BMouth = 'smile' | 'flat' | 'chew' | 'o' | 'grin' | 'yell' | 'tongue';
type HeadP = {f: number; fur?: Fur; mood?: BMood; mouth?: BMouth; look?: P; girl?: number; blink?: number; cheeks?: number; ear?: number};
export const BearHead: React.FC<HeadP> = ({f, fur = BLACK, mood = 'soft', mouth = 'smile', look = [0, 0], girl = 0, blink = 0, cheeks = 0, ear = 0}) => {
  const u = useId(), c = Math.sin(f * 0.9);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs><radialGradient id={`h${u}`} cx="0.42" cy="0.25" r="0.85"><stop offset="0" stopColor={fur.l} /><stop offset="0.6" stopColor={fur.c} /><stop offset="1" stopColor={fur.d} /></radialGradient></defs>
      {([-1, 1] as const).map(d => <g key={d} transform={`rotate(${d * ear} ${d * 120} -100)`}><circle cx={d * 130} cy={-114} r={58} fill={fur.c} stroke={INK} strokeWidth={8} /><circle cx={d * 130} cy={-110} r={30} fill="#b9837a" /></g>)}
      <path d="M0,-170 C112,-172 184,-100 180,0 C178,94 106,152 0,152 C-106,152 -178,94 -180,0 C-184,-100 -112,-172 0,-170 Z" fill={`url(#h${u})`} stroke={INK} strokeWidth={8} />
      <path d="M-120,-120 Q-60,-160 10,-156" stroke="#fff" strokeWidth={10} opacity={0.18} fill="none" />
      {cheeks > 0 && [-1, 1].map(d => <ellipse key={d} cx={d * 122} cy={46} rx={32} ry={19} fill="#ff7f9a" opacity={0.8 * cheeks} />)}
      <ellipse cx={0} cy={60} rx={98} ry={76} fill={fur.m} stroke={INK} strokeWidth={7} />
      {(mood === 'happy' || mood === 'closed') ? [-1, 1].map(d => <path key={d} d={mood === 'happy' ? `M${d * 66 - 28},-30 q28,-38 56,0` : `M${d * 66 - 28},-40 q28,28 56,0`} fill="none" stroke="#fff3dc" strokeWidth={12} />)
        : ([-1, 1] as const).map(d => <Eye key={d} x={d * 66} y={-40} r={31} side={d} mood={mood} look={look} blink={blink} iris="#8a5320" lid={fur.c} line="#0e0a0e" />)}
      {girl > 0 && <g opacity={Math.min(1, girl)}>{[-1, 1].map(d => <path key={d} d={`M${d * 90},-62 l${d * 20},-12 M${d * 97},-48 l${d * 22},-4 M${d * 80},-72 l${d * 12},-18`} stroke={INK} strokeWidth={7} />)}</g>}
      {(mood === 'angry' || mood === 'scared') && [-1, 1].map(d => <path key={d} d={mood === 'angry' ? `M${d * 30},-82 L${d * 104},-100` : `M${d * 36},-96 Q${d * 70},-118 ${d * 108},-94`} fill="none" stroke={fur.m} strokeWidth={11} />)}
      <path d="M-38,18 Q0,2 38,18 Q32,52 0,56 Q-32,52 -38,18 Z" fill="#17101a" /><ellipse cx={-12} cy={20} rx={12} ry={6} fill="#fff" opacity={0.7} />
      <path d="M0,56 V72" stroke={INK} strokeWidth={8} />
      {mouth === 'smile' && <path d="M-44,80 Q0,110 44,80" fill="none" stroke={INK} strokeWidth={9} />}
      {mouth === 'flat' && <path d="M-32,92 H32" fill="none" stroke={INK} strokeWidth={9} />}
      {mouth === 'chew' && <path d={`M-44,${86 + c * 6} Q0,${104 + c * 12} 46,${84 - c * 6}`} fill="none" stroke={INK} strokeWidth={10} />}
      {mouth === 'o' && <ellipse cy={100} rx={22} ry={24} fill="#7c1f2e" stroke={INK} strokeWidth={8} />}
      {(mouth === 'grin' || mouth === 'yell' || mouth === 'tongue') && <g><path d={mouth === 'yell' ? 'M-48,76 Q0,88 48,76 Q46,140 0,142 Q-46,140 -48,76 Z' : 'M-62,74 Q0,92 62,74 Q50,130 0,132 Q-50,130 -62,74 Z'} fill="#7c1f2e" stroke={INK} strokeWidth={8} /><path d="M-44,80 L-34,100 L-24,84 M24,84 L34,100 L44,80" fill="#fff" stroke="#fff" strokeWidth={3} />
        {mouth === 'tongue' ? <path d={`M-4,104 C-8,150 0,${168 + c * 4} 26,${168 + c * 4} C52,168 50,128 40,100 Z`} fill="#ff8296" stroke={INK} strokeWidth={7} /> : <ellipse cy={118} rx={24} ry={10} fill="#f27c88" />}</g>}
      {girl > 0 && <g transform={`translate(112 -150) rotate(18) scale(${girl})`} stroke={INK} strokeWidth={7}><path d="M0,0 C-40,-60 -110,-50 -96,0 C-110,50 -40,60 0,0 Z" fill="#ff5fa2" /><path d="M0,0 C40,-60 110,-50 96,0 C110,50 40,60 0,0 Z" fill="#ff5fa2" /><circle r={22} fill="#ff8fc0" /><path d="M-70,-14 q14,-14 30,-10 M70,-14 q-14,-14 -30,-10" stroke="#fff" strokeWidth={7} fill="none" opacity={0.7} /></g>}
    </g>
  );
};
const Paw: React.FC<{p: P; fur: Fur}> = ({p, fur}) => <g transform={`translate(${p[0]} ${p[1]})`}><circle r={44} fill={fur.d} stroke={INK} strokeWidth={8} />{[-20, 0, 20].map(x => <path key={x} d={`M${x},-38 l${x / 6},-18`} stroke="#f3ead8" strokeWidth={8} strokeLinecap="round" />)}</g>;
type BearP = HeadP & {x: number; y: number; s: number; r?: number; tilt?: number; lh?: P; rh?: P; lb?: number; rb?: number; walk?: number; sq?: number; held?: React.ReactNode; seat?: boolean; flip?: boolean};
// standing, about 690 high and 420 wide, origin between the feet
export const Bear: React.FC<BearP> = ({x, y, s, r = 0, tilt = 0, lh = [-150, -170], rh = [150, -170], lb = 30, rb = -30, walk, sq = 0, held, seat, flip, ...h}) => {
  const u = useId(), fur = h.fur ?? BLACK, w = Math.sin(h.f * 0.11), st = walk === undefined ? 0 : Math.sin(walk), bob = walk === undefined ? 0 : Math.abs(Math.cos(walk)) * 12;
  const leg = (d: 1 | -1) => {
    if (seat) return <g key={d}><ellipse cx={d * 124} cy={-44} rx={64} ry={60} fill={fur.c} stroke={INK} strokeWidth={8} /><ellipse cx={d * 124} cy={-32} rx={30} ry={24} fill="#b9837a" />{[-1, 0, 1].map(i => <circle key={i} cx={d * 124 + i * 26} cy={-74 + Math.abs(i) * 8} r={10} fill="#b9837a" />)}</g>;
    const lift = walk === undefined ? 0 : Math.max(0, d * st) * 40;
    return <g key={d} transform={`translate(${st * d * 8} ${-lift})`}><path d={`M${d * 30},-160 L${d * 36},-30 L${d * 138},-30 L${d * 152},-170 Z`} fill={fur.c} stroke={INK} strokeWidth={8} /><path d={`M${d * 22},0 Q${d * 18},-54 ${d * 86},-54 Q${d * 158},-54 ${d * 158},0 Z`} fill={fur.d} stroke={INK} strokeWidth={8} />{[0, 1, 2].map(i => <path key={i} d={`M${d * (52 + i * 38)},-2 v14`} stroke="#f3ead8" strokeWidth={7} strokeLinecap="round" />)}</g>;
  };
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${(flip ? -s : s) * (1 + sq * 0.5)} ${s * (1 - sq)})`} strokeLinejoin="round">
      <defs><radialGradient id={`b${u}`} cx="0.4" cy="0.2" r="0.9"><stop offset="0" stopColor={fur.l} /><stop offset="0.55" stopColor={fur.c} /><stop offset="1" stopColor={fur.d} /></radialGradient></defs>
      {leg(-1)}{leg(1)}
      <g transform={`translate(0 ${-bob})`}>
        <path d={seat ? 'M-176,-40 C-204,-240 -124,-360 0,-360 C124,-360 204,-240 176,-40 Q0,0 -176,-40 Z' : 'M-174,-70 C-204,-270 -124,-390 0,-390 C124,-390 204,-270 174,-70 Q0,-30 -174,-70 Z'} fill={`url(#b${u})`} stroke={INK} strokeWidth={8} />
        <path d={seat ? 'M-104,-50 C-118,-190 -66,-280 0,-280 C66,-280 118,-190 104,-50 Q0,-24 -104,-50 Z' : 'M-104,-80 C-118,-220 -66,-310 0,-310 C66,-310 118,-220 104,-80 Q0,-56 -104,-80 Z'} fill={fur.l} opacity={0.5} />
        <Limb a={[-132, seat ? -300 : -330]} b={lh} bend={lb} w={78} c={fur.c} /><Limb a={[132, seat ? -300 : -330]} b={rh} bend={rb} w={78} c={fur.c} />
        <g transform={`translate(0 ${(seat ? -450 : -480) + w * 3}) rotate(${tilt + w * 1.2})`}><BearHead {...h} fur={fur} /></g>
        {held}<Paw p={lh} fur={fur} /><Paw p={rh} fur={fur} />
      </g>
    </g>
  );
};
// cub, about 490 high at s = 1 (use ~0.55), big head
const Cub: React.FC<{x: number; y: number; s: number; f: number; fur?: Fur; mood?: BMood; mouth?: BMouth; look?: P; hop?: number; arms?: number}> = ({x, y, s, f, fur = BLACK, mood = 'soft', mouth = 'smile', look = [0, 0], hop = 0, arms = 0}) => {
  const w = Math.sin(f * 0.14);
  return (
    <g transform={`translate(${x} ${y - hop}) scale(${s})`} strokeLinejoin="round">
      {[-1, 1].map(d => <ellipse key={d} cx={d * 70} cy={-30} rx={58} ry={40} fill={fur.d} stroke={INK} strokeWidth={9} />)}
      <path d="M-118,-30 C-140,-180 -76,-250 0,-250 C76,-250 140,-180 118,-30 Q0,0 -118,-30 Z" fill={fur.c} stroke={INK} strokeWidth={9} />
      <path d="M-60,-40 C-70,-140 -36,-196 0,-196 C36,-196 70,-140 60,-40 Q0,-24 -60,-40 Z" fill={fur.l} opacity={0.5} />
      <Limb a={[-90, -190]} b={[lerp(-120, -170, arms), lerp(-90, -300, arms)]} bend={20} w={58} c={fur.c} /><Limb a={[90, -190]} b={[lerp(120, 170, arms), lerp(-90, -300, arms)]} bend={-20} w={58} c={fur.c} />
      {[-1, 1].map(d => <circle key={d} cx={d * lerp(120, 170, arms)} cy={lerp(-90, -300, arms)} r={34} fill={fur.d} stroke={INK} strokeWidth={8} />)}
      <g transform={`translate(0 ${-340 + w * 3}) scale(0.92)`}><BearHead f={f} fur={fur} mood={mood} mouth={mouth} look={look} cheeks={1} /></g>
    </g>
  );
};

// ---------- props ----------
const Pizza: React.FC<{x: number; y: number; r?: number; s?: number; bite?: boolean}> = ({x, y, r = 0, s = 1, bite}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} stroke={INK} strokeWidth={7} strokeLinejoin="round">
    <path d={bite ? 'M-20,-50 Q-6,-30 14,-44 L60,-160 Q0,-186 -60,-160 Z' : 'M0,0 L60,-160 Q0,-186 -60,-160 Z'} fill="#ffd45a" />
    <path d="M-60,-160 Q0,-186 60,-160 L54,-144 Q0,-168 -54,-144 Z" fill="#d98a3a" />
    {[[-20, -126], [18, -110], [-4, -78]].map(([px, py], i) => (!bite || py < -60) && <circle key={i} cx={px} cy={py} r={14} fill="#e0403a" strokeWidth={5} />)}
  </g>
);
const Cake: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} stroke={INK} strokeWidth={7} strokeLinejoin="round">
    <rect x={-80} y={-60} width={160} height={60} rx={10} fill="#ff8fb8" /><rect x={-80} y={-110} width={160} height={54} rx={10} fill="#fff1dc" />
    <path d="M-80,-100 q20,26 40,0 q20,26 40,0 q20,26 40,0 q20,26 40,0" fill="#ff5f95" /><circle cx={0} cy={-128} r={18} fill="#e0303f" /><path d="M0,-146 q6,-18 20,-22" fill="none" strokeWidth={6} />
  </g>
);
const Drum: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} stroke={INK} strokeWidth={7}><path d="M-10,10 L40,60" strokeWidth={22} stroke={INK} /><path d="M-10,10 L40,60" strokeWidth={10} stroke="#fff3dc" /><circle cx={46} cy={66} r={14} fill="#fff3dc" /><ellipse cx={-30} cy={-14} rx={52} ry={40} fill="#d9822e" transform="rotate(40 -30 -14)" /></g>;
const Milk: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={6} strokeLinejoin="round"><path d="M-36,0 V-110 L-20,-140 H20 L36,-110 V0 Z" fill="#fff" /><path d="M-36,-110 H36" /><rect x={-26} y={-86} width={52} height={40} fill="#4ab8ff" strokeWidth={4} /></g>;
const Melon: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={6}><path d="M-70,-10 A70,70 0 0 0 70,-10 Z" fill="#ff5f6a" /><path d="M-70,-10 A70,70 0 0 0 70,-10" fill="none" stroke="#3fae6a" strokeWidth={14} />{[-30, 0, 30].map(px => <ellipse key={px} cx={px} cy={14} rx={5} ry={8} fill={INK} stroke="none" />)}</g>;

// fridge: origin bottom centre, 340 wide, 780 high
const Fridge: React.FC<{x: number; y: number; s?: number; open?: number; empty?: boolean; f: number}> = ({x, y, s = 1, open = 1, empty, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round">
    {open > 0 && <path d="M-150,-740 L-150,-20 L-620,140 L-620,-900 Z" fill="#f4fff2" opacity={0.22 * open * (0.9 + 0.1 * Math.sin(f * 0.3))} />}
    <rect x={-170} y={-780} width={340} height={780} rx={30} fill="#8fd3ff" stroke={INK} strokeWidth={9} />
    <rect x={-148} y={-758} width={296} height={736} rx={16} fill={open > 0 ? '#f2fdff' : '#8fd3ff'} stroke={INK} strokeWidth={6} />
    {[-560, -380, -200].map(sy => <rect key={sy} x={-148} y={sy} width={296} height={16} fill="#bfe8fb" stroke={INK} strokeWidth={5} />)}
    {!empty && <g><Milk x={-90} y={-560} s={0.95} /><Melon x={40} y={-578} s={0.9} /><Cake x={-50} y={-382} s={0.7} /><Drum x={80} y={-430} s={0.8} r={-10} /><circle cx={-80} cy={-236} r={26} fill="#fff3dc" stroke={INK} strokeWidth={5} /><circle cx={-30} cy={-236} r={26} fill="#fff3dc" stroke={INK} strokeWidth={5} /><rect x={30} y={-310} width={90} height={108} rx={14} fill="#ff9a3a" stroke={INK} strokeWidth={6} /></g>}
    {empty && <g>{[[-60, -566], [50, -568], [-20, -388], [80, -206]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={6} fill="#d9a65a" />)}<path d="M20,-760 V-700" stroke={INK} strokeWidth={4} /><circle cx={20} cy={-690} r={16} fill={f % 40 < 3 ? '#9aa' : '#fff7b0'} stroke={INK} strokeWidth={4} /></g>}
    <path d={`M170,-780 L${170 + 120 * open},-730 L${170 + 120 * open},-50 L170,0 Z`} fill="#bfe6ff" stroke={INK} strokeWidth={8} />
    {open > 0.3 && [-600, -420, -240].map(sy => <path key={sy} d={`M178,${sy} L${166 + 120 * open},${sy + 10}`} stroke="#5aa8d8" strokeWidth={14} />)}
    {open < 0.3 && <rect x={120} y={-560} width={22} height={200} rx={10} fill="#e6f6ff" stroke={INK} strokeWidth={6} />}
  </g>
);
const Kitchen: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => {
  const u = useId();
  return <g>
    <defs><linearGradient id={`k${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffc54a" /><stop offset="1" stopColor="#ffe9a6" /></linearGradient></defs>
    <rect width={1080} height={1320} fill={`url(#k${u})`} />
    <rect x={70} y={680} width={330} height={280} rx={14} fill="#7fd6ff" stroke={INK} strokeWidth={10} /><path d="M235,680 V960 M70,820 H400" stroke={INK} strokeWidth={8} /><circle cx={330} cy={740} r={34} fill="#fff6b0" opacity={0.9} />
    <path d="M60,676 h350 v-30 q-175,40 -350,0 Z" fill="#ff5f6a" stroke={INK} strokeWidth={7} />
    <rect x={-20} y={1030} width={600} height={130} fill="#7fdcc8" /><path d={Array.from({length: 8}).map((_, i) => `M${i * 80},1030 V1160`).join(' ') + ' M-20,1095 H580'} stroke="#fff" strokeWidth={6} opacity={0.7} />
    <rect x={-20} y={1150} width={600} height={34} rx={8} fill="#fff1dc" stroke={INK} strokeWidth={8} /><rect x={-20} y={1184} width={600} height={140} fill="#e2694c" stroke={INK} strokeWidth={8} /><path d="M180,1184 V1324 M380,1184 V1324" stroke={INK} strokeWidth={7} />
    <rect y={1318} width={1080} height={620} fill="#fff3e0" /><path d="M0,1318 H1080" stroke={INK} strokeWidth={8} />
    {[0, 1, 2, 3].map(r => Array.from({length: 12}).map((_, i) => (i + r) % 2 ? null : <path key={`${r}${i}`} d={(() => { const y0 = 1318 + [0, 80, 190, 340][r], y1 = 1318 + [80, 190, 340, 620][r], p = (n: number, yy: number) => 540 + (n - 6) * (110 + (yy - 1318) * 0.3); return `M${p(i, y0)},${y0} L${p(i + 1, y0)},${y0} L${p(i + 1, y1)},${y1} L${p(i, y1)},${y1} Z`; })()} fill="#ffab7a" opacity={0.75} />))}
    {children}
    {f < 0 && null}
  </g>;
};
const Crumbs: React.FC<{f: number; x: number; y: number}> = ({f, x, y}) => <g>{Array.from({length: 7}).map((_, i) => { const p = ((f * 0.045 + i / 7) % 1); return <path key={i} d="M-8,0 L0,-9 L9,2 L0,9 Z" transform={`translate(${x + (i - 3) * 22 + Math.sin(i * 3) * 20} ${y + p * 260}) rotate(${p * 400})`} fill="#ffd45a" stroke={INK} strokeWidth={4} opacity={1 - p} />; })}</g>;

// frame 0: the bear raiding a kitchen fridge (also the last shot, so the loop is seamless)
const RaidShot: React.FC<{f: number; z?: number}> = ({f, z = 1}) => {
  const g = Math.sin(f * 0.5);
  return <Cam z={z} cy={1240}><Kitchen f={f}><Fridge x={800} y={1330} f={f} /></Kitchen>
    <ellipse cx={430} cy={1378} rx={300} ry={34} fill="#5a2a14" opacity={0.25} />
    <Bear x={430} y={1372} s={1.2} f={f} mood="happy" mouth="chew" cheeks={1} tilt={-6 + g * 1.5} lh={[-176, -250]} lb={30} rh={[222, -360 + g * 6]} rb={-40}
      held={<><Cake x={-182} y={-268} s={1.05} r={-6} /><Pizza x={64} y={-372 + g * 4} r={90} s={1.0} bite /></>} />
    <Crumbs f={f} x={440} y={830} />
  </Cam>;
};

// ---------- 1: hook ----------
const Cabin: React.FC<{x: number; y: number; s: number; hit: number; c: string}> = ({x, y, s, hit, c}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round">
    <rect x={-56} y={-70} width={112} height={70} fill={c} stroke={INK} strokeWidth={7} /><path d="M-72,-66 L0,-130 L72,-66 Z" fill="#3a6fd0" stroke={INK} strokeWidth={7} /><rect x={-16} y={-44} width={32} height={44} fill="#5a2f1c" stroke={INK} strokeWidth={5} />
    {hit > 0 && <g transform={`translate(0 -54) scale(${ip(hit, [0, 0.5, 1], [1.8, 0.9, 1])}) rotate(-14)`} fill="#e0303f" stroke="#fff" strokeWidth={5}><ellipse cx={0} cy={14} rx={30} ry={24} />{[-30, -11, 11, 30].map((px, i) => <ellipse key={i} cx={px} cy={-22 + Math.abs(px) * 0.25} rx={11} ry={14} />)}</g>}
  </g>
);
const HkHook: React.FC<V> = ({f, sc}) => {
  const tw = at(sc, 'twenty', 1, 42) - 3, ev = at(sc, 'everyone', 1, 80) - 3, wr = at(sc, 'wrong', 1, 104);
  if (f < tw) return <Svg><RaidShot f={f} z={1 + 0.04 * (f / Math.max(1, tw))} /></Svg>;
  if (f < ev) {
    const q = f - tw, cols = ['#ffb04a', '#ff8a6a', '#ffd26a', '#ff9ac0', '#c9e86a'];
    const n = Math.min(21, Math.floor(q * 21 / Math.max(6, ev - tw - 6)) + 1);
    return <Svg><rect width={1080} height={1920} fill="#5ac0ff" /><rect y={1320} width={1080} height={620} fill="#5fc27a" /><path d="M0,1320 H1080" stroke={INK} strokeWidth={8} />
      <Cam z={1 + 0.04 * ip(q, [0, 40], [0, 1])} cy={1000}>
        {Array.from({length: 21}).map((_, i) => { const cx = 245 + (i % 7) * 98, cy = 810 + Math.floor(i / 7) * 190, k = ip(q, [i * 0.6, i * 0.6 + 5], [0, 1], back); return <g key={i} opacity={Math.min(1, k * 2)}><Cabin x={cx} y={cy} s={0.72 * k} hit={i < n ? ip(q, [i * (ev - tw - 6) / 21, i * (ev - tw - 6) / 21 + 4], [0, 1]) : 0} c={cols[i % 5]} /></g>; })}
        <g transform={`translate(540 1300) scale(${ip(q, [0, 6], [0.4, 1], back)})`}><rect x={-230} y={-80} width={460} height={130} rx={28} fill="#e0303f" stroke={INK} strokeWidth={9} /><Txt x={0} y={22} s={92}>{`${n} HOME${n > 1 ? 'S' : ''}`}</Txt></g>
      </Cam></Svg>;
  }
  const q = f - ev, mark = ip(f, [wr - 3, wr + 5], [0, 1], back);
  return <Svg><Cam x={shake(f, wr, 14)} z={1.02 + 0.04 * ip(q, [0, 40], [0, 1])} cy={1200}><rect width={1080} height={1920} fill="#cfd6ea" />
    {[0, 1, 2, 3, 4, 5].map(i => <g key={i}><path d={`M0,${740 + i * 110} H1080`} stroke="#8b92a8" strokeWidth={6} /><Txt x={110} y={730 + i * 110} s={40} fill="#5a6180">{`${8 - i} FT`}</Txt></g>)}
    <rect y={1330} width={1080} height={620} fill="#8b92a8" /><path d="M0,1330 H1080" stroke={INK} strokeWidth={8} />
    <Bear x={540} y={1372} s={1.12} f={f} mood="sly" mouth="smile" look={[0, 0.1]} tilt={-4} lh={[-160, -268]} rh={[160, -268]} lb={50} rb={-50}
      held={<g transform="translate(0 -340)"><rect x={-170} y={-70} width={340} height={130} rx={12} fill="#1b1a2b" stroke={INK} strokeWidth={8} /><Txt x={0} y={20} s={58} fill="#fff">SUSPECT</Txt></g>} />
    {mark > 0 && <g transform={`translate(800 820) scale(${mark}) rotate(${10 + Math.sin(f * 0.3) * 4})`}><Txt x={0} y={80} s={300} fill="#ffe23d" line={INK} lw={0.12}>?</Txt></g>}
  </Cam></Svg>;
};

// ---------- 2: Lake Tahoe, doors, fridges, the name ----------
const Pine: React.FC<{x: number; y: number; s: number; c?: string}> = ({x, y, s, c = '#2f9e5a'}) => <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={7} strokeLinejoin="round"><rect x={-14} y={-40} width={28} height={50} fill="#8a4a24" /><path d="M0,-300 L70,-170 L40,-170 L100,-40 L-100,-40 L-40,-170 L-70,-170 Z" fill={c} /></g>;
const Tahoe: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => <g>
  <defs><linearGradient id="hksky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2aa4f4" /><stop offset="1" stopColor="#d6f4ff" /></linearGradient></defs>
  <rect width={1080} height={1920} fill="url(#hksky)" />
  {[[200, 260], [760, 200]].map(([cx, cy], i) => <g key={i} fill="#fff" transform={`translate(${cx + f * 0.6} ${cy})`}><ellipse rx={130} ry={32} /><circle cx={-34} cy={-22} r={44} /><circle cx={34} cy={-34} r={56} /></g>)}
  <path d="M-40,1060 L180,760 L330,920 L520,700 L720,940 L880,780 L1120,1060 Z" fill="#7d8fd8" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
  <path d="M180,760 L230,830 L200,820 L160,850 L130,828 Z M520,700 L580,780 L540,770 L500,800 L470,772 Z M880,780 L930,840 L900,834 L860,860 L840,836 Z" fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  <rect y={1040} width={1080} height={300} fill="#2f8fe0" /><path d="M0,1040 H1080" stroke={INK} strokeWidth={7} />
  {[0, 1, 2, 3, 4].map(i => <path key={i} d={`M${(i * 260 + f * 2) % 1200 - 100},${1090 + i * 46} q30,-12 60,0 q30,12 60,0`} stroke="#bfe8ff" strokeWidth={8} fill="none" strokeLinecap="round" />)}
  <path d="M0,1300 Q540,1260 1080,1300 V1920 H0 Z" fill="#7ed660" stroke={INK} strokeWidth={7} />
  {[[70, 1320, 1.1], [1010, 1320, 1.15], [150, 1080, 0.55], [950, 1080, 0.6], [880, 1070, 0.45]].map(([px, py, ps], i) => <Pine key={i} x={px} y={py} s={ps} c={i % 2 ? '#2f9e5a' : '#38b46a'} />)}
  {children}
</g>;
const HkTahoe: React.FC<V> = ({f, sc}) => {
  const dr = at(sc, 'doors', 1, 30) - 3, sm = at(sc, 'smashed', 1, 40), fr = at(sc, 'fridges', 1, 56) - 3, nm = at(sc, 'named', 1, 82) - 3, hk = at(sc, 'hank', 1, 92);
  if (f < dr) return <Svg><Cam z={1 + 0.05 * ip(f, [0, dr], [0, 1])} cy={1150}><Tahoe f={f}>
    <Cabin x={330} y={1290} s={1.2} hit={0} c="#ffb04a" /><Cabin x={760} y={1290} s={1.1} hit={0} c="#ff8a6a" />
    <g transform={`translate(540 1200) rotate(${Math.sin(f * 0.2) * 2}) scale(${ip(f, [0, 8], [0.6, 1], back)})`}><rect x={-14} y={0} width={28} height={140} fill="#8a4a24" stroke={INK} strokeWidth={7} /><rect x={-270} y={-100} width={540} height={120} rx={16} fill="#c97a3a" stroke={INK} strokeWidth={9} /><Txt x={0} y={-12} s={80} fill="#fff1cf" line={INK} lw={0.12}>LAKE TAHOE</Txt></g>
  </Tahoe></Cam></Svg>;
  if (f < fr) {
    const q = f - sm, k = ip(q, [0, 16], [0, 1], out3), step = ip(q, [2, 18], [0, 1], out3);
    return <Svg><Cam x={shake(f, sm, 22, 14)} y={shake(f, sm, -14, 14)} z={1.03} cy={1150}><rect width={1080} height={1920} fill="#5ac0ff" />
      <rect x={20} y={640} width={1040} height={700} fill="#c97a4a" stroke={INK} strokeWidth={9} />{Array.from({length: 9}).map((_, i) => <path key={i} d={`M24,${700 + i * 72} H1056`} stroke="#9a5530" strokeWidth={8} />)}
      <path d="M-20,660 L540,420 L1100,660 Z" fill="#3a6fd0" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <rect x={350} y={800} width={380} height={540} fill="#2a1a22" stroke={INK} strokeWidth={10} />
      {q >= 0 && <Bear x={540} y={1372 + 0 * step} s={lerp(0.72, 0.84, step)} f={f} mood="sly" mouth="grin" look={[0, 0.2]} lh={[-200, -300]} rh={[200, -300]} lb={-30} rb={30} walk={q * 0.4} />}
      <g transform={q < 0 ? 'translate(0 0)' : `translate(${-420 * k} ${-200 * k + 520 * k * k}) rotate(${-70 * k} 540 1070)`}><rect x={360} y={810} width={360} height={526} fill="#a8642c" stroke={INK} strokeWidth={9} /><rect x={400} y={850} width={280} height={190} rx={8} fill="none" stroke="#7a4420" strokeWidth={12} /><rect x={400} y={1080} width={280} height={210} rx={8} fill="none" stroke="#7a4420" strokeWidth={12} /><circle cx={680} cy={1070} r={18} fill="#ffd23d" stroke={INK} strokeWidth={6} /></g>
      <rect y={1340} width={1080} height={600} fill="#7ed660" /><path d="M0,1340 H1080" stroke={INK} strokeWidth={8} />
      <Dust x={540} y={1360} k={(q + 1) / 20} s={1.3} /><Star x={300} y={900} k={(q + 1) / 13} s={0.8} />
    </Cam></Svg>;
  }
  if (f < nm) {
    const q = f - fr, sw = Math.sin(q * 0.25) * 0.08;
    return <Svg><Cam z={1.02 + 0.04 * ip(q, [0, 30], [0, 1])} cy={1100}><Kitchen f={f}><Fridge x={540} y={1400} s={0.88} f={f} empty open={0.9 + sw} /></Kitchen>
      {[0, 1, 2].map(i => <path key={i} d="M-14,0 L0,-12 L14,0 L0,12 Z" transform={`translate(${380 + i * 150} ${1400 + (i % 2) * 20})`} fill="#ffd45a" stroke={INK} strokeWidth={4} />)}
    </Cam></Svg>;
  }
  const q = f - nm, k = ip(f, [hk - 4, hk + 5], [0, 1], back);
  return <Svg><Cam x={shake(f, hk + 2, 14)} y={shake(f, hk + 2, -10)} z={1.02} cy={1050}><rect width={1080} height={1920} fill="#b86a34" />{Array.from({length: 8}).map((_, i) => <path key={i} d={`M${i * 140 + 60},0 V1920`} stroke="#8a4a24" strokeWidth={10} />)}
    <g opacity={ip(q, [0, 4], [0, 1])}><g transform={`translate(540 1000) rotate(-2) scale(${lerp(1.5, 1, ip(q, [0, 7], [0, 1], back))}) translate(-540 -1000)`}>
      <rect x={230} y={650} width={620} height={710} rx={8} fill="#fff1cf" stroke={INK} strokeWidth={9} /><circle cx={540} cy={664} r={16} fill="#e0303f" stroke={INK} strokeWidth={6} />
      <Txt x={540} y={790} s={116} fill="#e0303f" line={INK} lw={0.08}>WANTED</Txt>
      <rect x={330} y={826} width={420} height={330} fill="#ffd39a" stroke={INK} strokeWidth={8} />
      <g transform="translate(540 1004) scale(0.82)"><BearHead f={f} mood="sly" mouth="grin" look={[0, 0.1]} /></g>
      {k > 0 && <g transform={`translate(540 1290) scale(${k})`}><Txt x={0} y={0} s={68} fill={INK}>HANK THE TANK</Txt></g>}
    </g></g>
  </Cam></Svg>;
};

// ---------- 3: the DNA: not one bear, three ----------
const Helix: React.FC<{f: number; x: number; y: number; h: number}> = ({f, x, y, h}) => <g>{Array.from({length: 14}).map((_, i) => { const t = i / 13, a = f * 0.18 + i * 0.7, dx = Math.sin(a) * 90, yy = y - h / 2 + t * h; return <g key={i}><path d={`M${x - dx},${yy} L${x + dx},${yy}`} stroke="#fff" strokeWidth={8} opacity={0.6} /><circle cx={x - dx} cy={yy} r={18} fill="#ff5fa2" stroke={INK} strokeWidth={5} /><circle cx={x + dx} cy={yy} r={18} fill="#ffe23d" stroke={INK} strokeWidth={5} /></g>; })}</g>;
const Lineup: React.FC<{children: React.ReactNode}> = ({children}) => <g><rect width={1080} height={1920} fill="#cfd6ea" />
  {[0, 1, 2, 3, 4, 5].map(i => <g key={i}><path d={`M0,${740 + i * 110} H1080`} stroke="#8b92a8" strokeWidth={6} /></g>)}
  <rect y={1330} width={1080} height={620} fill="#8b92a8" /><path d="M0,1330 H1080" stroke={INK} strokeWidth={8} />{children}</g>;
const Plate: React.FC<{n: string; k?: number}> = ({n, k = 1}) => <g transform={`translate(0 -290) scale(${k})`}><rect x={-80} y={-56} width={160} height={110} rx={12} fill="#1b1a2b" stroke={INK} strokeWidth={8} /><Txt x={0} y={30} s={84} fill="#fff">{n}</Txt></g>;
const HkDna: React.FC<V> = ({f, sc}) => {
  const bk = at(sc, 'back', 1, 30), nt = at(sc, 'not', 1, 44) - 3, th = at(sc, 'three', 1, 70);
  if (f < nt) {
    const p = ip(f, [bk - 4, bk + 4], [0, 1], back);
    return <Svg><Cam z={1 + 0.05 * ip(f, [0, nt], [0, 1])} cy={1150}><rect width={1080} height={1920} fill="#7fd6e8" /><rect y={1330} width={1080} height={620} fill="#4f8fb0" /><path d="M0,1330 H1080" stroke={INK} strokeWidth={8} />
      <rect x={560} y={680} width={400} height={560} rx={24} fill="#1b1a2b" stroke={INK} strokeWidth={10} /><Helix f={f} x={760} y={930} h={380} /><Txt x={760} y={1200} s={66} fill="#7fffb0">DNA</Txt>
      <Human x={300} y={1372} s={0.72} f={f} kind="officer" mood={f < bk ? 'soft' : 'scared'} mouth={f < bk ? 'flat' : 'shock'} look={[0, 0.4]} lh={[-120, -360]} rh={[120, -360]} lb={60} rb={-60}
        held={p > 0 ? <g transform={`translate(0 -440) scale(${p})`}><rect x={-150} y={-120} width={300} height={200} rx={8} fill="#fff" stroke={INK} strokeWidth={8} /><path d="M-110,-70 H110 M-110,-30 H110 M-110,10 H40" stroke="#8b92a8" strokeWidth={12} /></g> : null} />
    </Cam></Svg>;
  }
  if (f < th - 2) return <Svg><Cam z={1.03 + 0.03 * ip(f, [nt, th], [0, 1])} cy={1200}><Lineup><Bear x={540} y={1372} s={0.86} f={f} mood="sly" mouth="smile" lh={[-70, -240]} rh={[70, -240]} lb={50} rb={-50} held={<Plate n="1" />} /></Lineup></Cam></Svg>;
  const q = f - th + 2, a = ip(q, [0, 7], [0, 1], back), b = ip(q, [3, 10], [0, 1], back);
  return <Svg><Cam x={shake(f, th, 18)} y={shake(f, th, -12)} z={1.02} cy={1200}><Lineup>
    {a > 0.02 && <Bear x={265} y={1372} s={0.56 * a} f={f + 20} fur={CINN} mood="angry" mouth="grin" lh={[-70, -240]} rh={[70, -240]} lb={50} rb={-50} held={<Plate n="2" />} />}
    {b > 0.02 && <Bear x={815} y={1372} s={0.56 * b} f={f + 40} fur={BROWN} mood="sly" mouth="tongue" lh={[-70, -240]} rh={[70, -240]} lb={50} rb={-50} held={<Plate n="3" />} />}
    <Bear x={540} y={1372} s={lerp(0.86, 0.6, ip(q, [0, 6], [0, 1], out3))} f={f} mood="scared" mouth="o" lh={[-70, -240]} rh={[70, -240]} lb={50} rb={-50} held={<Plate n="1" />} />
    <Star x={540} y={800} k={(q + 1) / 14} s={0.8} />
  </Lineup></Cam></Svg>;
};

// ---------- 4: caught, surprise: Hank is a girl ----------
const HkGirl: React.FC<V> = ({f, sc}) => {
  const cg = at(sc, 'caught', 1, 30), sp = at(sc, 'surprise', 1, 62) - 3, gl = at(sc, 'girl', 1, 92);
  if (f < sp) {
    const shut = ip(f, [cg - 3, cg + 1], [0, 1], in2), peek = Math.sin(f * 0.2) * 6;
    return <Svg><Cam x={shake(f, cg + 1, 16)} y={shake(f, cg + 1, -10)} z={1 + 0.04 * ip(f, [0, sp], [0, 1])} cy={1150}><Tahoe f={f}>
      <g transform="translate(0 40)">
        <rect x={230} y={880} width={620} height={360} rx={160} fill="#ff9a2e" stroke={INK} strokeWidth={10} />{[340, 450, 560, 670].map(x => <path key={x} d={`M${x},884 V1236`} stroke="#d96a14" strokeWidth={14} />)}
        <circle cx={330} cy={1060} r={120} fill="#2a1a22" stroke={INK} strokeWidth={9} />
        <g transform={`translate(${330 + peek} 1080) scale(0.5)`}><BearHead f={f} mood={f < cg ? 'sly' : 'scared'} mouth={f < cg ? 'chew' : 'o'} look={[0.4, 0.3]} /></g>
        <clipPath id="hkgate"><circle cx={330} cy={1060} r={120} /></clipPath>
        <g clipPath="url(#hkgate)"><g transform={`translate(0 ${lerp(-260, 0, shut)})`}>{[-80, -40, 0, 40, 80].map(dx => <g key={dx}><path d={`M${330 + dx},930 V1190`} stroke={INK} strokeWidth={22} /><path d={`M${330 + dx},930 V1190`} stroke="#c9d3ea" strokeWidth={10} /></g>)}</g></g>
        <circle cx={330} cy={1060} r={120} fill="none" stroke={INK} strokeWidth={12} />
        {[380, 720].map(x => <g key={x}><circle cx={x} cy={1270} r={64} fill="#2a2433" stroke={INK} strokeWidth={9} /><circle cx={x} cy={1270} r={24} fill="#c9d3ea" stroke={INK} strokeWidth={6} /></g>)}
        <path d="M850,1200 L960,1240" stroke={INK} strokeWidth={22} strokeLinecap="round" />
      </g>
      <Star x={330} y={1100} k={(f - cg) / 12} s={0.6} />
    </Tahoe></Cam></Svg>;
  }
  const q = f - sp, girl = ip(f, [gl - 2, gl + 7], [0, 1], back), pink = f >= gl - 2;
  return <Svg><Rays f={f * 1.5} a={pink ? '#ff7ab8' : '#ffb02e'} b={pink ? '#ffb0d6' : '#ffe23d'} />
    <Cam x={shake(f, gl, 12)} z={1.02 + 0.03 * ip(q, [0, 40], [0, 1])} cy={1300}>
      {Array.from({length: 22}).map((_, i) => { const p = ((q * 0.025 + random(`cf${i}`)) % 1); return <rect key={i} x={60 + random(`cx${i}`) * 960 + Math.sin(q * 0.1 + i) * 30} y={620 + p * 900} width={22} height={34} rx={4} transform={`rotate(${q * 8 + i * 40} ${60 + random(`cx${i}`) * 960} ${620 + p * 900})`} fill={['#ffe23d', '#4ab8ff', '#3fae6a', '#e0303f', '#fff'][i % 5]} stroke={INK} strokeWidth={3} opacity={Math.sin(p * Math.PI)} />; })}
      <ellipse cx={540} cy={1380} rx={290} ry={32} fill="#5a1a3a" opacity={0.3} />
      <Bear x={540} y={1372} s={1.08} f={f} girl={girl} mood={pink ? 'happy' : 'scared'} mouth={pink ? 'grin' : 'o'} cheeks={pink ? 1 : 0} tilt={pink ? 8 : 0} ear={pink ? 0 : 10}
        lh={pink ? [-110, -260] : [-210, -470]} rh={pink ? [110, -260] : [210, -470]} lb={pink ? 60 : -30} rb={pink ? -60 : 30} />
      {pink && [[230, 860], [860, 900], [190, 1150], [890, 1180]].map(([hx, hy], i) => { const s = 0.7 + 0.25 * Math.sin(f * 0.3 + i); return <path key={i} d="M0,30 C-60,-10 -40,-60 0,-36 C40,-60 60,-10 0,30 Z" transform={`translate(${hx} ${hy - Math.sin(f * 0.15 + i) * 16}) scale(${s * girl})`} fill="#ff3b7a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />; })}
    </Cam></Svg>;
};

// ---------- 5: a mom with three hungry cubs ----------
const Meadow: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => <g>
  <defs><linearGradient id="hkmd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3ab0f8" /><stop offset="1" stopColor="#dff6ff" /></linearGradient></defs>
  <rect width={1080} height={1920} fill="url(#hkmd)" />
  <path d="M0,1080 C240,960 420,1030 620,990 C820,950 960,1010 1080,980 V1400 H0 Z" fill="#5ac46a" stroke={INK} strokeWidth={7} />
  {[[90, 1060, 0.7], [990, 1030, 0.75], [880, 1010, 0.55], [200, 1040, 0.5]].map(([px, py, ps], i) => <Pine key={i} x={px} y={py} s={ps} c={i % 2 ? '#2f9e5a' : '#38b46a'} />)}
  <rect y={1250} width={1080} height={700} fill="#86dc66" /><path d="M0,1250 H1080" stroke={INK} strokeWidth={7} />
  {Array.from({length: 12}).map((_, i) => <g key={i} transform={`translate(${(i * 97 + 40) % 1080} ${1500 + (i * 53) % 300})`}><circle r={14} fill={['#ffe23d', '#ff7ab8', '#fff'][i % 3]} stroke={INK} strokeWidth={4} /></g>)}
  {children}
</g>;
const HkCubs: React.FC<V> = ({f, sc}) => {
  const th = at(sc, 'three', 1, 20), hu = at(sc, 'hungry', 1, 32);
  const c = [ip(f, [th - 6, th], [0, 1], back), ip(f, [th - 1, th + 5], [0, 1], back), ip(f, [th + 4, th + 10], [0, 1], back)], hungry = f >= hu - 1;
  const hop = (i: number) => hungry ? Math.abs(Math.sin(f * 0.45 + i * 1.3)) * 30 : 0;
  return <Svg><Cam z={1.02 + 0.04 * ip(f, [0, 60], [0, 1])} cy={1250}><Meadow f={f}>
    <ellipse cx={540} cy={1378} rx={260} ry={30} fill="#1d4a22" opacity={0.3} />
    <Bear x={540} y={1372} s={0.92} f={f} girl={1} mood={hungry ? 'scared' : 'happy'} mouth={hungry ? 'o' : 'smile'} cheeks={1} look={[0, 0.8]} tilt={hungry ? -6 : 4} lh={[-150, -170]} rh={[150, -170]} />
    {c[0] > 0.02 && <Cub x={245} y={1380} s={0.55 * c[0]} f={f} mood={hungry ? 'scared' : 'happy'} mouth={hungry ? 'yell' : 'smile'} hop={hop(0)} arms={hungry ? 1 : 0} look={[0.5, -0.4]} />}
    {c[1] > 0.02 && <Cub x={835} y={1380} s={0.55 * c[1]} f={f + 9} fur={BROWN} mood={hungry ? 'scared' : 'happy'} mouth={hungry ? 'yell' : 'smile'} hop={hop(1)} arms={hungry ? 1 : 0} look={[-0.5, -0.4]} />}
    {c[2] > 0.02 && <Cub x={540} y={1400} s={0.5 * c[2]} f={f + 17} mood={hungry ? 'scared' : 'happy'} mouth={hungry ? 'tongue' : 'smile'} hop={hop(2)} arms={hungry ? 1 : 0} look={[0, -0.6]} />}
    {hungry && [245, 835, 540].map((x, i) => <g key={i} opacity={0.5 + 0.5 * Math.sin(f * 0.5 + i)}><path d={`M${x - 70},${1150 - i * 0} q14,-14 28,0 q14,14 28,0 q14,-14 28,0 q14,14 28,0`} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" transform={`translate(0 ${i === 2 ? 60 : 0})`} /></g>)}
  </Meadow></Cam></Svg>;
};

// ---------- 6: Colorado sanctuary, Henrietta ----------
const HkColorado: React.FC<V> = ({f, sc}) => {
  const he = at(sc, 'henrietta', 1, 50) - 3;
  if (f < he) {
    const k = ip(f, [0, he], [0, 1], io);
    return <Svg><Cam z={1 + 0.04 * k} cy={1200}><Meadow f={f}>
      <ellipse cx={820} cy={1330} rx={180} ry={40} fill="#4ab8ff" stroke={INK} strokeWidth={6} />
      <Bear x={540} y={lerp(1290, 1372, k)} s={lerp(0.45, 0.8, k)} f={f} walk={f * 0.42} girl={1} mood="happy" mouth="grin" cheeks={1} lh={[-150, -180]} rh={[150, -180]} />
      <g stroke={INK} strokeWidth={9} strokeLinejoin="round"><rect x={180} y={760} width={60} height={620} fill="#a8642c" /><rect x={840} y={760} width={60} height={620} fill="#a8642c" /><rect x={150} y={700} width={780} height={130} rx={18} fill="#c97a3a" /></g>
      <Txt x={540} y={792} s={84} fill="#fff1cf" line={INK} lw={0.12}>SANCTUARY</Txt>
    </Meadow></Cam></Svg>;
  }
  const q = f - he, k = ip(q, [0, 8], [0, 1], back), sw = Math.sin(q * 0.25) * 6 * ip(q, [0, 30], [1, 0.3]);
  return <Svg><Cam z={1.03} cy={1200}><Meadow f={f}>
    <ellipse cx={540} cy={1380} rx={280} ry={30} fill="#1d4a22" opacity={0.3} />
    <Bear x={540} y={1372} s={0.86} f={f} seat girl={1} mood="happy" mouth="smile" cheeks={1} tilt={Math.sin(f * 0.1) * 5} lh={[-130, -140]} rh={[110, -330]} rb={-40}
      held={<g transform="translate(110 -380)">{[[-14, -6], [12, -14], [4, 12], [-20, 18]].map(([bx, by], i) => <circle key={i} cx={bx} cy={by} r={15} fill="#6a3ae0" stroke={INK} strokeWidth={4} />)}</g>} />
    <g transform={`translate(540 700) rotate(${sw}) scale(${k})`}><path d="M-160,0 L-120,-50 M160,0 L120,-50" stroke={INK} strokeWidth={8} /><rect x={-260} y={0} width={520} height={130} rx={20} fill="#c97a3a" stroke={INK} strokeWidth={9} /><Txt x={0} y={94} s={84} fill="#fff1cf" line={INK} lw={0.12}>HENRIETTA</Txt></g>
    {[[260, 920], [820, 960], [300, 1180], [800, 1200]].map(([sx, sy], i) => { const t = ((f * 0.03 + i * 0.25) % 1); return <path key={i} d="M0,-26 L7,-7 L26,0 L7,7 L0,26 L-7,7 L-26,0 L-7,-7 Z" transform={`translate(${sx} ${sy}) scale(${Math.sin(t * Math.PI) * k})`} fill="#fff6a0" stroke={INK} strokeWidth={4} />; })}
  </Meadow></Cam></Svg>;
};

// ---------- 7: share line, then back into the kitchen raid (loop) ----------
const HkShare: React.FC<V> = ({f, sc}) => {
  const an = at(sc, 'anything', 1, 40) - 3, ju = at(sc, 'just', 1, 75) - 3;
  if (f < an) return <Svg><Cam z={1 + 0.04 * ip(f, [0, an], [0, 1])} cy={1250}><Meadow f={f}>
    <Bear x={540} y={1372} s={0.9} f={f} girl={1} mood="happy" mouth="smile" cheeks={1} lh={[-190, -150]} rh={[190, -150]} lb={-40} rb={40} />
    <Cub x={300} y={1390} s={0.5} f={f} mood="happy" look={[0.6, -0.4]} /><Cub x={780} y={1390} s={0.5} f={f + 9} fur={BROWN} mood="happy" look={[-0.6, -0.4]} /><Cub x={540} y={1410} s={0.46} f={f + 17} mood="happy" />
    <path d="M0,40 C-90,-20 -60,-90 0,-54 C60,-90 90,-20 0,40 Z" transform={`translate(540 760) scale(${ip(f, [4, 12], [0, 1], back) * (1 + 0.06 * Math.sin(f * 0.4))})`} fill="#ff3b7a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
  </Meadow></Cam></Svg>;
  if (f < ju) {
    const q = f - an, x = ip(q, [0, ju - an], [330, 560]);
    return <Svg><Cam z={1.02} cy={1250}><Meadow f={f}>
      <Cub x={790} y={1390} s={0.5} f={f} mood="happy" mouth="grin" hop={Math.abs(Math.sin(f * 0.4)) * 30} arms={1} look={[-0.6, -0.3]} /><Cub x={900} y={1300} s={0.36} f={f + 9} fur={BROWN} mood="happy" mouth="grin" hop={Math.abs(Math.sin(f * 0.4 + 1)) * 24} arms={1} look={[-0.6, -0.3]} />
      <g transform={`translate(${x - 90} 1370) rotate(-8)`}><Fridge x={0} y={0} s={0.62} f={f} open={0} /></g>
      <Bear x={x + 120} y={1372} s={0.78} f={f} girl={1} mood="angry" mouth="yell" walk={q * 0.4} tilt={-6} r={-6} lh={[-220, -330]} rh={[-200, -200]} lb={-20} rb={-20} />
      {[0, 1, 2].map(i => <circle key={i} cx={x + 380 + i * 40} cy={900 - i * 30} r={10 + i * 4} fill="#bfeaff" stroke={INK} strokeWidth={4} opacity={0.5 + 0.5 * Math.sin(f * 0.3 + i)} />)}
    </Meadow></Cam></Svg>;
  }
  return <Svg><RaidShot f={f - ju} /></Svg>;
};

export const HANK_VISUALS: Record<string, React.FC<V>> = {hk_hook: HkHook, hk_tahoe: HkTahoe, hk_dna: HkDna, hk_girl: HkGirl, hk_cubs: HkCubs, hk_colorado: HkColorado, hk_share: HkShare};
