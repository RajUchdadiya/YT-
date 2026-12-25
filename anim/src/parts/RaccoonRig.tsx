import React from 'react';
import {random} from 'remotion';
import {TITLE_FONT} from './Text';
import {Eye, ip, Mood, P} from './ElephantRig';

// Raccoon, people, bottles and sets for drunk_raccoon_en (2026-12-21). Bright acted cartoon look, front views.
// English videos have a caption box at y 1385-1470: feet stand on y ~1370, faces stay between the title and the box.
export const INK = '#1b1a2b', DARK = '#2c2e40', GREY = '#8b92a8';
const useId = () => React.useId().replace(/:/g, '');

export const Limb: React.FC<{a: P; b: P; bend?: number; w: number; c: string; line?: string}> = ({a, b, bend = 0, w, c, line = INK}) => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
  const d = `M${a} Q${mx - dy / l * bend},${my + dx / l * bend} ${b}`;
  return <g fill="none" strokeLinecap="round"><path d={d} stroke={line} strokeWidth={w + 14} /><path d={d} stroke={c} strokeWidth={w} /></g>;
};
export const Txt: React.FC<{x: number; y: number; s: number; fill?: string; line?: string; lw?: number; children: React.ReactNode}> = ({x, y, s, fill = '#fff', line, lw = 0.2, children}) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={TITLE_FONT} fontWeight={800} fontSize={s} fill={fill} stroke={line} strokeWidth={line ? s * lw : 0} paintOrder="stroke" strokeLinejoin="round">{children}</text>
);

// ---------- raccoon ----------
export type RMood = Mood | 'happy' | 'closed' | 'x' | 'spiral';
export type RMouth = 'smug' | 'grin' | 'laugh' | 'o' | 'tongue' | 'flat' | 'chew' | 'yell' | 'sad';
const spiral = (() => { let d = 'M0,0'; for (let i = 1; i < 44; i++) { const a = i * 0.36, r = i * 0.76; d += ` L${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`; } return d; })();
export type HeadProps = {f: number; mood?: RMood; mouth?: RMouth; look?: P; shades?: boolean; band?: string; blink?: number; ear?: number; cheeks?: number};
export const RacHead: React.FC<HeadProps> = ({f, mood = 'sly', mouth = 'smug', look = [0, 0], shades, band, blink = 0, ear = 0, cheeks = 0}) => {
  const u = useId(), dead = mood === 'x' || mood === 'closed' || mood === 'happy' || mood === 'spiral';
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs><radialGradient id={`h${u}`} cx="0.42" cy="0.2" r="0.85"><stop offset="0" stopColor="#c3c9da" /><stop offset="0.55" stopColor={GREY} /><stop offset="1" stopColor="#626981" /></radialGradient>
        <linearGradient id={`w${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#dfe3f0" /></linearGradient></defs>
      {([-1, 1] as const).map(d => <g key={d} transform={`rotate(${d * ear} ${d * 100} -90)`}><path d={`M${d * 62},-128 C${d * 72},-214 ${d * 160},-226 ${d * 178},-168 C${d * 190},-120 ${d * 172},-84 ${d * 148},-62 Z`} fill="#f4f6fc" stroke={INK} strokeWidth={8} /><path d={`M${d * 88},-130 C${d * 96},-184 ${d * 146},-192 ${d * 154},-156 C${d * 160},-126 ${d * 150},-102 ${d * 136},-84 Z`} fill="#4a4e66" /></g>)}
      <path d="M0,-158 C88,-164 160,-118 178,-40 C190,-4 232,28 226,50 C200,60 176,82 150,104 C112,142 60,154 0,154 C-60,154 -112,142 -150,104 C-176,82 -200,60 -226,50 C-232,28 -190,-4 -178,-40 C-160,-118 -88,-164 0,-158 Z" fill={`url(#h${u})`} stroke={INK} strokeWidth={8} />
      <path d="M0,-56 C48,-112 140,-102 168,-32 C180,0 212,24 212,44 C186,56 168,74 142,96 C106,134 58,144 0,144 C-58,144 -106,134 -142,96 C-168,74 -186,56 -212,44 C-212,24 -180,0 -168,-32 C-140,-102 -48,-112 0,-56 Z" fill={`url(#w${u})`} />
      <path d="M0,-152 C24,-120 20,-60 22,-20 L-22,-20 C-20,-60 -24,-120 0,-152 Z" fill="#4a4e66" />
      {[-1, 1].map(d => <path key={d} d={`M${d * 12},-26 C${d * 34},-82 ${d * 122},-76 ${d * 148},-22 C${d * 164},10 ${d * 192},26 ${d * 196},42 C${d * 158},66 ${d * 106},60 ${d * 68},38 C${d * 38},22 ${d * 18},6 ${d * 12},-26 Z`} fill={DARK} />)}
      {cheeks > 0 && [-1, 1].map(d => <ellipse key={d} cx={d * 112} cy={78} rx={34} ry={20} fill="#ff7f9a" opacity={0.75 * cheeks} />)}
      {!dead && ([-1, 1] as const).map(d => <Eye key={d} x={d * 76} y={-14} r={39} side={d} mood={mood as Mood} look={look} blink={blink} iris="#e08a1e" lid="#3f425a" line="#0e0e18" />)}
      {mood === 'closed' && [-1, 1].map(d => <path key={d} d={`M${d * 76 - 34},-10 q34,30 68,0`} fill="none" stroke="#fff" strokeWidth={12} />)}
      {mood === 'happy' && [-1, 1].map(d => <path key={d} d={`M${d * 76 - 34},2 q34,-46 68,0`} fill="none" stroke="#fff" strokeWidth={13} />)}
      {mood === 'x' && [-1, 1].map(d => <path key={d} d={`M${d * 76 - 26},-38 l52,48 m0,-48 l-52,48`} fill="none" stroke="#fff" strokeWidth={14} />)}
      {mood === 'spiral' && [-1, 1].map(d => <g key={d} transform={`translate(${d * 76} -14) rotate(${d * f * 9})`}><circle r={38} fill="#fff" stroke="#0e0e18" strokeWidth={6} /><path d={spiral} fill="none" stroke={INK} strokeWidth={7} /></g>)}
      {!dead && !shades && [-1, 1].map(d => <path key={d} d={mood === 'scared' || mood === 'soft' ? `M${d * 34},-88 Q${d * 74},-112 ${d * 120},-84` : `M${d * 26},-66 Q${d * 74},-104 ${d * 130},-88`} fill="none" stroke={INK} strokeWidth={12} />)}
      {shades && <g fill="#11121c" stroke="#11121c" strokeWidth={8}>{[-1, 1].map(d => <path key={d} d={`M${d * 10},-46 L${d * 150},-54 Q${d * 152},34 ${d * 84},36 Q${d * 20},34 ${d * 10},-46 Z`} />)}<path d="M-20,-44 H20" /><path d="M-124,-30 l34,-4 M40,-32 l34,-4" stroke="#fff" opacity={0.7} /></g>}
      {band && <g><path d="M-172,-66 Q0,-132 172,-66 L178,-36 Q0,-104 -178,-36 Z" fill={band} stroke={INK} strokeWidth={7} /><path d={`M170,-54 l${60 + Math.sin(f * 0.3) * 10},-20 l-8,34 Z M170,-48 l${48 + Math.sin(f * 0.3 + 1) * 10},26 l-30,14 Z`} fill={band} stroke={INK} strokeWidth={7} /></g>}
      {mouth === 'smug' && <path d="M0,62 V78 M-48,82 Q8,112 62,68" fill="none" stroke={INK} strokeWidth={10} />}
      {mouth === 'flat' && <path d="M0,62 V80 M-40,96 Q0,82 40,96" fill="none" stroke={INK} strokeWidth={10} />}
      {mouth === 'sad' && <path d="M0,62 V76 M-34,104 Q-16,84 0,96 T34,102" fill="none" stroke={INK} strokeWidth={10} />}
      {mouth === 'o' && <ellipse cy={98} rx={20} ry={22} fill="#7c1f2e" stroke={INK} strokeWidth={8} />}
      {mouth === 'chew' && <path d={`M0,62 V80 M-40,${92 + Math.sin(f * 0.9) * 7} Q0,${108 + Math.sin(f * 0.9) * 12} 44,${88 - Math.sin(f * 0.9) * 7}`} fill="none" stroke={INK} strokeWidth={11} />}
      {(mouth === 'grin' || mouth === 'laugh' || mouth === 'yell') && <g><path d={mouth === 'yell' ? 'M-58,70 Q0,84 58,70 Q56,146 0,146 Q-56,146 -58,70 Z' : 'M-72,64 Q0,86 72,64 Q58,132 0,134 Q-58,132 -72,64 Z'} fill="#7c1f2e" stroke={INK} strokeWidth={9} /><path d="M-52,73 L-38,98 L-26,79 M26,79 L38,98 L52,73" fill="#fff" stroke="#fff" strokeWidth={3} /><ellipse cx={0} cy={118} rx={28} ry={12} fill="#f27c88" /></g>}
      {mouth === 'tongue' && <g><path d="M-50,74 Q0,96 54,70 Q44,116 4,116 Q-38,116 -50,74 Z" fill="#7c1f2e" stroke={INK} strokeWidth={9} /><path d={`M6,96 C2,150 10,${176 + Math.sin(f * 0.2) * 5} 38,${176 + Math.sin(f * 0.2) * 5} C64,176 62,130 50,90 Z`} fill="#ff8296" stroke={INK} strokeWidth={8} /><path d="M32,110 Q32,136 36,152" stroke="#d4506a" strokeWidth={6} fill="none" /></g>}
      <path d="M-30,28 Q0,16 30,28 Q26,60 0,64 Q-26,60 -30,28 Z" fill="#17151f" /><ellipse cx={-9} cy={34} rx={10} ry={6} fill="#fff" opacity={0.75} />
      {[-1, 1].map(d => <path key={d} d={`M${d * 58},66 h${d * 6} M${d * 74},80 h${d * 6}`} stroke="#a9aec2" strokeWidth={8} />)}
    </g>
  );
};
const Tail: React.FC<{d: string; w?: number}> = ({d, w = 70}) => <g fill="none" strokeLinecap="round"><path d={d} stroke={INK} strokeWidth={w + 16} /><path d={d} stroke="#a7aec2" strokeWidth={w} /><path d={d} stroke={DARK} strokeWidth={w} strokeDasharray="34 44" strokeDashoffset={-30} strokeLinecap="butt" /></g>;
const Paw: React.FC<{p: P}> = ({p}) => <g transform={`translate(${p[0]} ${p[1]})`}><circle r={33} fill={DARK} stroke={INK} strokeWidth={7} /><path d="M-13,-26 v15 M3,-29 v17 M18,-23 v14" stroke="#666b86" strokeWidth={5} strokeLinecap="round" /></g>;

type RacProps = HeadProps & {x: number; y: number; s: number; r?: number; tilt?: number; lh?: P; rh?: P; lb?: number; rb?: number; walk?: number; sq?: number; flip?: boolean;
  held?: React.ReactNode; belt?: boolean; kick?: number; seat?: boolean; hat?: React.ReactNode};
// upright, about 640 high and 460 wide, origin between the feet
export const Raccoon: React.FC<RacProps> = ({x, y, s, r = 0, tilt = 0, lh = [-128, -110], rh = [128, -110], lb = 34, rb = -34, walk, sq = 0, flip, held, belt, kick = 0, seat, hat, ...h}) => {
  const u = useId(), f = h.f, w = Math.sin(f * 0.13), st = walk === undefined ? 0 : Math.sin(walk), bob = walk === undefined ? 0 : Math.abs(Math.cos(walk)) * 14;
  const foot = (d: 1 | -1) => {
    const lift = walk === undefined ? 0 : Math.max(0, d * st) * 44, k = d === 1 ? kick : 0;
    if (seat) return <g key={d}><ellipse cx={d * 112} cy={-34} rx={46} ry={52} fill={DARK} stroke={INK} strokeWidth={8} /><ellipse cx={d * 112} cy={-24} rx={20} ry={18} fill="#8a6f80" />{[-1, 0, 1].map(i => <circle key={i} cx={d * 112 + i * 22} cy={-58 + Math.abs(i) * 6} r={8} fill="#8a6f80" />)}</g>;
    return k > 0 ? <g key={d}><Limb a={[60, -80]} b={[60 + 190 * k, -80 - 150 * k]} w={62} c={GREY} /><ellipse cx={74 + 210 * k} cy={-92 - 164 * k} rx={40} ry={56} transform={`rotate(38 ${74 + 210 * k} ${-92 - 164 * k})`} fill={DARK} stroke={INK} strokeWidth={8} /></g>
      : <g key={d} transform={`translate(${st * d * 10} ${-lift})`}><path d={`M${d * 26},-110 L${d * 30},-24 L${d * 104},-24 L${d * 116},-120 Z`} fill={GREY} stroke={INK} strokeWidth={8} /><path d={`M${d * 14},0 Q${d * 10},-46 ${d * 62},-46 Q${d * 122},-46 ${d * 124},0 Z`} fill={DARK} stroke={INK} strokeWidth={8} /></g>;
  };
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${(flip ? -s : s) * (1 + sq * 0.5)} ${s * (1 - sq)})`} strokeLinejoin="round">
      <defs><radialGradient id={`b${u}`} cx="0.4" cy="0.2" r="0.9"><stop offset="0" stopColor="#b9c0d3" /><stop offset="0.55" stopColor={GREY} /><stop offset="1" stopColor="#5f667e" /></radialGradient></defs>
      <g transform={`translate(0 ${-bob})`}><Tail d={`M70,-70 C190,-20 250,-70 ${236 + w * 10},-180 C${232 + w * 14},-240 ${256 + w * 18},-280 ${250 + w * 24},-318`} /></g>
      {foot(-1)}{foot(1)}
      <g transform={`translate(0 ${-bob})`}>
        <path d="M-128,-40 C-156,-200 -92,-312 0,-312 C92,-312 156,-200 128,-40 Q0,-6 -128,-40 Z" fill={`url(#b${u})`} stroke={INK} strokeWidth={8} />
        <path d="M-76,-40 C-92,-160 -54,-246 0,-246 C54,-246 92,-160 76,-40 Q0,-20 -76,-40 Z" fill="#e6e9f3" />
        {belt && <g fill="#15141f" stroke={INK} strokeWidth={6}><path d="M-134,-128 Q0,-100 134,-128 L136,-90 Q0,-62 -136,-90 Z" /><path d={`M-8,-100 l${-34 + w * 6},92 l34,6 l14,-96 l${26 + w * 6},92 l34,-10 l-46,-92 Z`} /></g>}
        <Limb a={[-104, -248]} b={lh} bend={lb} w={48} c={GREY} /><Limb a={[104, -248]} b={rh} bend={rb} w={48} c={GREY} />
        <g transform={`translate(0 ${-408 + w * 3}) rotate(${tilt + w * 1.2})`}><RacHead {...h} />{hat}</g>
        {held}<Paw p={lh} /><Paw p={rh} />
      </g>
    </g>
  );
};
// passed out flat on the belly, chin on the floor, seen from the front (like the famous real photo). About 960 wide, 330 high.
export const RacFlat: React.FC<{x: number; y: number; s: number; f: number; sy?: number; mood?: RMood; mouth?: RMouth; paper?: boolean; bottle?: boolean; tilt?: number}> = ({x, y, s, f, sy = 1, mood = 'x', mouth = 'tongue', paper = true, bottle = true, tilt = 7}) => {
  const u = useId(), b = Math.sin(f * 0.14), br = 1 + 0.045 * b, bub = 0.62 + 0.42 * b;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (1 + (1 - sy) * 0.4)} ${s * sy})`} strokeLinejoin="round">
      <defs><radialGradient id={`b${u}`} cx="0.45" cy="0.15" r="0.95"><stop offset="0" stopColor="#b9c0d3" /><stop offset="0.55" stopColor={GREY} /><stop offset="1" stopColor="#5a6079" /></radialGradient></defs>
      <ellipse cx={0} cy={6} rx={440} ry={34} fill="#1b2a55" opacity={0.28} />
      <Tail d="M130,-150 C220,-230 320,-200 338,-120 C348,-70 368,-52 392,-46" w={64} />
      {[-1, 1].map(d => <g key={d}><ellipse cx={d * 236} cy={-52} rx={50} ry={46} fill={DARK} stroke={INK} strokeWidth={8} /><ellipse cx={d * 238} cy={-44} rx={20} ry={16} fill="#8a6f80" />{[-1, 0, 1].map(i => <circle key={i} cx={d * 238 + i * 22} cy={-72 + Math.abs(i) * 6} r={8} fill="#8a6f80" />)}</g>)}
      <g transform={`scale(${2 - br} ${br})`}><path d="M-214,-8 C-236,-190 -120,-268 0,-268 C120,-268 236,-190 214,-8 Z" fill={`url(#b${u})`} stroke={INK} strokeWidth={8} />
        {paper && <path d="M96,-262 C130,-200 130,-90 150,-4 L236,-4 C226,-120 214,-190 160,-240 Z" fill="#fff" stroke="#a8b4d6" strokeWidth={6} />}</g>
      {bottle && <Bottle x={-352} y={-46} r={-97} s={0.98} c="#e08a2a" level={0.25} />}
      <Limb a={[-150, -76]} b={[-296, -34]} bend={-20} w={54} c={GREY} /><Limb a={[150, -76]} b={[286, -30]} bend={20} w={54} c={GREY} />
      <Paw p={[-306, -34]} /><Paw p={[298, -30]} />
      <g transform={`translate(-14 ${-146 - b * 5}) rotate(${tilt})`}><RacHead f={f} mood={mood} mouth={mouth} cheeks={1} ear={6 + b * 2} />{bub > 0.05 && <g transform={`translate(24 44) scale(${bub})`}><circle cx={34} cy={18} r={44} fill="#bfeaff" fillOpacity={0.8} stroke={INK} strokeWidth={6} /><path d="M14,4 q8,-16 24,-16" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" /></g>}</g>
    </g>
  );
};

// ---------- people ----------
type HuProps = {x: number; y: number; s: number; f: number; kind: 'clerk' | 'officer' | 'dadi' | 'boy'; mood?: Mood | 'happy'; mouth?: 'smile' | 'shock' | 'flat'; lh?: P; rh?: P; lb?: number; rb?: number; look?: P; tilt?: number; held?: React.ReactNode; alt?: boolean; shirtC?: string; bumps?: number; hairC?: string; bindi?: boolean};
export const Human: React.FC<HuProps> = ({x, y, s, f, kind, mood = 'soft', mouth = 'smile', lh = [-160, -300], rh = [160, -300], lb = 24, rb = -24, look = [0, 0], tilt = 0, held, alt, shirtC, bumps = 0, hairC, bindi}) => {
  const u = useId(), cop = kind === 'officer', dadi = kind === 'dadi', boy = kind === 'boy', w = Math.sin(f * 0.09), skin = cop ? '#c98a5c' : dadi ? '#e8b48c' : boy ? '#d99a6c' : alt ? '#e0a87c' : '#ffcfa8', lo = cop ? '#9a603a' : '#e8a377', shirt = shirtC || (cop ? '#8fa05a' : dadi ? '#e8457b' : boy ? '#3f9bff' : '#fff1cf'), hair = hairC || (cop ? '#2a1a22' : dadi ? '#ececf4' : boy ? '#22161e' : alt ? '#4a3a9a' : '#d9502e'), pants = cop ? '#4f5a34' : '#3d5aa8';
  const hand = (p: P) => <circle cx={p[0]} cy={p[1]} r={34} fill={skin} stroke={INK} strokeWidth={7} />;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
      <defs><radialGradient id={`k${u}`} cx="0.42" cy="0.3" r="0.8"><stop offset="0" stopColor={cop ? '#e2a97c' : alt ? '#f6cba6' : '#ffe3cb'} /><stop offset="0.65" stopColor={skin} /><stop offset="1" stopColor={lo} /></radialGradient></defs>
      <ellipse cx={0} cy={4} rx={190} ry={26} fill="#20183a" opacity={0.28} />
      {dadi ? <g><path d={`M-130,-270 Q-150,-120 ${-176 + w * 4},-12 Q0,10 ${176 + w * 4},-12 Q150,-120 130,-270 Z`} fill={shirt} stroke={INK} strokeWidth={8} /><path d={`M${-172 + w * 4},-30 Q0,-8 ${172 + w * 4},-30 L${176 + w * 4},-12 Q0,10 ${-176 + w * 4},-12 Z`} fill="#ffc83d" stroke={INK} strokeWidth={6} /><path d="M-40,-250 Q-50,-130 -60,-30 M40,-250 Q46,-130 54,-30" stroke="#c42f62" strokeWidth={7} fill="none" /><path d="M-70,-2 q30,-14 60,0 M10,-2 q30,-14 60,0" fill="#6b3a2a" stroke={INK} strokeWidth={6} /></g>
        : [-1, 1].map(d => <g key={d}><path d={`M${d * 10},-260 L${d * 22},-30 L${d * 106},-30 L${d * 122},-280 Z`} fill={pants} stroke={INK} strokeWidth={8} /><path d={`M${d * 16},-36 L${d * 114},-36 Q${d * 148},0 ${d * 98},0 L${d * 16},0 Z`} fill={cop ? '#2b2433' : '#fff'} stroke={INK} strokeWidth={7} /></g>)}
      {kind === 'clerk' && <path d="M-130,-640 C-250,-560 -196,-400 -140,-390 L140,-390 C196,-400 250,-560 130,-640 Z" fill={hair} stroke={INK} strokeWidth={8} />}
      <path d="M-128,-244 L-138,-470 Q-128,-556 0,-562 Q128,-556 138,-470 L128,-244 Q0,-222 -128,-244 Z" fill={shirt} stroke={INK} strokeWidth={8} />
      {cop ? <g><path d="M0,-556 V-244" stroke={INK} strokeWidth={6} opacity={0.6} /><path d="M-134,-280 Q0,-256 134,-280 L130,-244 Q0,-222 -130,-244 Z" fill="#2b2433" stroke={INK} strokeWidth={6} /><path d="M54,-470 l12,24 l26,3 l-19,18 l5,26 l-24,-13 l-24,13 l5,-26 l-19,-18 l26,-3 Z" fill="#ffd23d" stroke={INK} strokeWidth={5} /></g>
        : dadi ? <path d="M-128,-300 L120,-540 L138,-470 L-124,-250 Z" fill="#ffc83d" stroke={INK} strokeWidth={6} /> : boy ? <path d="M-60,-420 h120" stroke="#fff" strokeWidth={14} opacity={0.5} /> : <g><path d="M-86,-250 L-92,-440 L-54,-458 L-54,-552 M86,-250 L92,-440 L54,-458 L54,-552" fill="none" stroke={INK} strokeWidth={8} /><path d="M-86,-160 L-92,-440 Q0,-420 92,-440 L86,-160 Q0,-140 -86,-160 Z" fill={alt ? '#3f7fe0' : '#22b39a'} stroke={INK} strokeWidth={8} /><path d="M-44,-310 Q0,-296 44,-310 L38,-226 Q0,-216 -38,-226 Z" fill={alt ? '#2f62b8' : '#17907c'} stroke={INK} strokeWidth={5} /></g>}
      <g transform={`translate(0 ${-690 + w * 3}) rotate(${tilt})`}>
        <rect x={-34} y={100} width={68} height={56} fill={skin} stroke={INK} strokeWidth={7} />
        {[-1, 1].map(d => <circle key={d} cx={d * 140} cy={18} r={30} fill={skin} stroke={INK} strokeWidth={7} />)}
        <path d="M0,-150 C96,-150 146,-88 142,10 C138,96 78,140 0,140 C-78,140 -138,96 -142,10 C-146,-88 -96,-150 0,-150 Z" fill={`url(#k${u})`} stroke={INK} strokeWidth={8} />
        {cop ? <g><path d="M-146,-6 Q-156,-70 -120,-96 L120,-96 Q156,-70 146,-6 Q132,-50 104,-64 H-104 Q-132,-50 -146,-6 Z" fill={hair} stroke={INK} strokeWidth={6} /><path d="M-150,-86 C-190,-190 -90,-226 0,-226 C90,-226 190,-190 150,-86 Z" fill="#6f7f42" stroke={INK} strokeWidth={8} /><path d="M-168,-84 Q0,-128 168,-84 Q120,-46 0,-52 Q-120,-46 -168,-84 Z" fill="#3c4526" stroke={INK} strokeWidth={8} /><path d="M0,-196 l10,20 l22,2 l-16,16 l4,22 l-20,-11 l-20,11 l4,-22 l-16,-16 l22,-2 Z" fill="#ffd23d" stroke={INK} strokeWidth={5} /></g>
          : <path d="M-152,20 C-186,-130 -100,-206 4,-200 C110,-206 186,-126 152,20 C146,-40 120,-78 70,-104 C20,-70 -70,-64 -112,-78 C-138,-56 -148,-20 -152,20 Z" fill={hair} stroke={INK} strokeWidth={8} />}
        {dadi && <g><circle cy={-196} r={62} fill={hair} stroke={INK} strokeWidth={8} /><path d="M-40,-200 q40,-30 80,0" stroke="#c9c9d8" strokeWidth={6} fill="none" /></g>}
        {([-1, 1] as const).map(d => mood === 'happy' ? <path key={d} d={`M${d * 58 - 32},4 q32,-40 64,0`} fill="none" stroke={INK} strokeWidth={12} /> : <Eye key={d} x={d * 58} y={0} r={38} side={d} mood={mood} look={look} iris={cop ? '#5a3218' : '#2f8f6a'} lid={skin} line={INK} />)}
        {[-1, 1].map(d => <path key={d} d={mood === 'scared' ? `M${d * 28},-66 Q${d * 60},-92 ${d * 98},-66` : `M${d * 26},-54 Q${d * 60},-72 ${d * 98},-54`} fill="none" stroke={hair} strokeWidth={13} />)}
        <path d="M-10,36 Q0,54 14,38" fill="none" stroke={INK} strokeWidth={8} />
        {dadi && <g fill="none" stroke="#6b3a2a" strokeWidth={8}>{[-1, 1].map(d => <circle key={d} cx={d * 58} cy={0} r={46} />)}<path d="M-12,-4 q12,-10 24,0" /></g>}
        {(dadi || bindi) && <circle cy={-64} r={11} fill="#e0203a" stroke={INK} strokeWidth={3} />}
        {bumps > 0 && [[-90, 30], [70, -60], [100, 60], [-40, -100], [20, 90], [-110, -40]].slice(0, Math.ceil(bumps * 6)).map(([bx, by], i) => <g key={`bp${i}`}><circle cx={bx} cy={by} r={17} fill="#ff5a6a" stroke={INK} strokeWidth={4} /><circle cx={bx - 5} cy={by - 5} r={5} fill="#ffb0b8" stroke="none" /></g>)}
        {!cop && [-1, 1].map(d => <ellipse key={d} cx={d * 88} cy={54} rx={24} ry={14} fill="#ff8f7a" opacity={0.55} />)}
        {mouth === 'smile' && <path d="M-46,76 Q0,92 46,76 Q36,118 0,118 Q-36,118 -46,76 Z" fill="#fff" stroke={INK} strokeWidth={7} />}
        {mouth === 'flat' && <path d="M-34,94 Q0,84 34,94" fill="none" stroke={INK} strokeWidth={10} />}
        {mouth === 'shock' && <ellipse cy={96} rx={30} ry={30} fill="#7c1f2e" stroke={INK} strokeWidth={8} />}
      </g>
      <Limb a={[-118, -484]} b={lh} bend={lb} w={56} c={shirt} /><Limb a={[118, -484]} b={rh} bend={rb} w={56} c={shirt} />
      {held}{hand(lh)}{hand(rh)}
    </g>
  );
};
// the puzzled neighbour in the kennel, sitting, about 560 high
export const Dog: React.FC<{x: number; y: number; s: number; f: number; look?: P; tilt?: number}> = ({x, y, s, f, look = [0, 0], tilt = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round">
    <path d={`M110,-60 Q210,-80 ${220 + Math.sin(f * 0.5) * 20},-170`} fill="none" stroke={INK} strokeWidth={50} /><path d={`M110,-60 Q210,-80 ${220 + Math.sin(f * 0.5) * 20},-170`} fill="none" stroke="#e0963c" strokeWidth={34} />
    <path d="M-130,-10 C-160,-200 -90,-300 0,-300 C90,-300 160,-200 130,-10 Z" fill="#e0963c" /><path d="M-60,-10 C-74,-150 -44,-240 0,-240 C44,-240 74,-150 60,-10 Z" fill="#fff3dc" stroke="none" />
    {[-1, 1].map(d => <path key={d} d={`M${d * 22},-150 V-20 Q${d * 20},0 ${d * 50},0 Q${d * 88},0 ${d * 84},-30 L${d * 80},-160`} fill="#fff3dc" />)}
    <path d="M-86,-270 Q0,-236 86,-270 L84,-240 Q0,-206 -84,-240 Z" fill="#e8384f" /><circle cy={-214} r={18} fill="#ffd23d" strokeWidth={6} />
    <g transform={`translate(0 -400) rotate(${tilt})`}>
      <path d="M0,-140 C90,-144 134,-80 130,0 C128,70 80,120 0,120 C-80,120 -128,70 -130,0 C-134,-80 -90,-144 0,-140 Z" fill="#e0963c" />
      <path d="M0,-138 C24,-100 22,-40 60,10 C80,60 50,112 0,112 C-50,112 -80,60 -60,10 C-22,-40 -24,-100 0,-138 Z" fill="#fff3dc" stroke="none" />
      {[-1, 1].map(d => <path key={d} d={`M${d * 84},-112 C${d * 170},-130 ${d * 196},-20 ${d * 168},60 C${d * 140},84 ${d * 112},30 ${d * 112},-30 Z`} fill="#8a4a1e" />)}
      {([-1, 1] as const).map(d => <Eye key={d} x={d * 54} y={-18} r={30} side={d} mood="scared" look={look} iris="#6b3a1c" lid="#e0963c" line={INK} />)}
      <ellipse cy={38} rx={28} ry={20} fill={INK} /><path d="M0,58 V74 M-26,86 Q0,76 26,86" fill="none" strokeWidth={9} /></g>
  </g>
);

// ---------- props ----------
export const Bottle: React.FC<{x: number; y: number; r?: number; s?: number; c?: string; level?: number; label?: string}> = ({x, y, r = 0, s = 1, c = '#e08a2a', level = 0.75, label}) => {
  const u = useId();
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} strokeLinejoin="round">
      <clipPath id={`c${u}`}><path d="M-16,-108 V-62 Q-46,-46 -46,-14 V78 Q-46,90 -34,90 H34 Q46,90 46,78 V-14 Q46,-46 16,-62 V-108 Z" /></clipPath>
      <g clipPath={`url(#c${u})`}><rect x={-60} y={-120} width={120} height={220} fill="#d9f1ef" /><rect x={-60} y={90 - 180 * level} width={120} height={200} fill={c} /><rect x={-34} y={-60} width={14} height={150} fill="#fff" opacity={0.5} /></g>
      <path d="M-16,-108 V-62 Q-46,-46 -46,-14 V78 Q-46,90 -34,90 H34 Q46,90 46,78 V-14 Q46,-46 16,-62 V-108 Z" fill="none" stroke={INK} strokeWidth={7} />
      <rect x={-20} y={-122} width={40} height={24} rx={6} fill="#a8642c" stroke={INK} strokeWidth={6} /><rect x={-45} y={-14} width={90} height={68} fill="#fff3d4" stroke={INK} strokeWidth={5} />
      {label ? <Txt x={0} y={30} s={22} fill={INK}>{label}</Txt> : <path d="M0,0 l6,13 l14,2 l-10,10 l3,14 l-13,-7 l-13,7 l3,-14 l-10,-10 l14,-2 Z" fill="#d5432f" />}
    </g>
  );
};
const COL = ['#e08a2a', '#3fae6a', '#4a86e0', '#e0506a', '#f0c23a', '#9a5ae0'];
export const Mini: React.FC<{x: number; y: number; c: string; s?: number; k?: number}> = ({x, y, c, s = 1, k = 0}) => <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={5} strokeLinejoin="round">{k % 3 === 1 ? <path d="M-34,0 V-70 Q-34,-88 -14,-94 V-124 H14 V-94 Q34,-88 34,-70 V0 Z" fill={c} /> : <path d="M-26,0 V-92 Q-26,-110 -10,-118 V-156 H10 V-118 Q26,-110 26,-92 V0 Z" fill={c} />}<rect x={k % 3 === 1 ? -34 : -26} y={-62} width={k % 3 === 1 ? 68 : 52} height={34} fill="#fff3d4" strokeWidth={4} /><path d="M-14,-80 V-68" stroke="#fff" strokeWidth={7} opacity={0.7} strokeLinecap="round" /></g>;
export const Row: React.FC<{y: number; seed: number; x0?: number; x1?: number; s?: number; miss?: number[]; rock?: number}> = ({y, seed, x0 = 40, x1 = 1040, s = 1, miss = [], rock = 0}) => {
  const n = Math.floor((x1 - x0) / (84 * s));
  return <g>{Array.from({length: n}).map((_, i) => miss.includes(i) ? null : <g key={i} transform={`rotate(${rock * Math.sin(i * 2.3)} ${x0 + (i + 0.5) * 84 * s} ${y})`}><Mini x={x0 + (i + 0.5) * 84 * s} y={y} s={s} k={Math.floor(random(`k${seed}${i}`) * 9)} c={COL[Math.floor(random(`c${seed}${i}`) * COL.length)]} /></g>)}
    <rect x={x0 - 40} y={y} width={x1 - x0 + 80} height={26} fill="#e29a4c" stroke={INK} strokeWidth={7} /><rect x={x0 - 40} y={y + 26} width={x1 - x0 + 80} height={16} fill="#3a1f5c" opacity={0.35} /></g>;
};
export const Shards: React.FC<{x: number; y: number; k: number; s?: number; c?: string; seed?: number}> = ({x, y, k, s = 1, c = '#e08a2a', seed = 0}) => k <= 0 || k >= 1 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {k < 0.35 && <path d="M0,-170 L36,-62 L150,-96 L78,-8 L160,80 L44,56 L0,170 L-44,56 L-160,80 L-78,-8 L-150,-96 L-36,-62 Z" transform={`scale(${ip(k, [0, 0.12, 0.35], [0.4, 1.25, 1])}) rotate(${seed * 25})`} fill="#fff" stroke="#ffd23d" strokeWidth={16} strokeLinejoin="round" />}
    {Array.from({length: 18}).map((_, i) => { const a = -Math.PI * (0.06 + 0.88 * random(`a${seed}${i}`)), v = 240 + 330 * random(`v${seed}${i}`), px = Math.cos(a) * v * k * 1.3, py = Math.sin(a) * v * k * 1.9 + 620 * k * k, g = i % 3 === 0;
      return <g key={i} transform={`translate(${px} ${Math.min(py, 40)}) rotate(${k * 700 * (random(`r${i}`) - 0.5)}) scale(${1 - k * 0.35})`}>{g ? <path d="M0,-22 Q18,6 0,18 Q-18,6 0,-22 Z" fill={c} stroke={INK} strokeWidth={5} /> : <path d={i % 2 ? 'M-20,16 L4,-26 L22,12 Z' : 'M-16,-18 L20,-10 L6,22 Z'} fill="#d3f4ec" stroke={INK} strokeWidth={5} strokeLinejoin="round" />}</g>; })}
  </g>
);
export const Broken: React.FC<{x: number; y: number; r?: number; s?: number; c?: string}> = ({x, y, r = 0, s = 1, c = '#e08a2a'}) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} stroke={INK} strokeWidth={7} strokeLinejoin="round"><path d="M-46,0 V-60 L-26,-44 L-10,-82 L10,-40 L28,-70 L46,-36 V0 Z" fill="#d3f4ec" /><path d="M-42,-4 V-26 H42 V-4 Z" fill={c} stroke="none" /></g>;
export const Puddle: React.FC<{x: number; y: number; w: number; c?: string}> = ({x, y, w, c = '#f0a83a'}) => <g transform={`translate(${x} ${y}) scale(${w / 400})`}><path d="M-400,0 C-390,-44 -260,-30 -200,-48 C-90,-66 20,-40 130,-54 C260,-62 400,-38 398,4 C392,46 270,34 190,50 C70,66 -60,40 -160,52 C-290,62 -404,44 -400,0 Z" fill={c} stroke="#a8641a" strokeWidth={7} /><path d="M-270,-14 Q-180,-32 -90,-22 M90,10 Q170,-4 250,6" stroke="#fff" strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.75} /></g>;
export const Star: React.FC<{x: number; y: number; k: number; s?: number}> = ({x, y, k, s = 1}) => k <= 0 || k >= 1 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s * ip(k, [0, 0.25, 1], [0.3, 1.25, 1.05])}) rotate(${k * 30})`} opacity={ip(k, [0.65, 1], [1, 0])}><path d="M0,-150 L34,-54 L132,-82 L68,-4 L138,74 L36,52 L0,150 L-36,52 L-138,74 L-68,-4 L-132,-82 L-34,-54 Z" fill="#ffe23d" stroke="#d5341f" strokeWidth={14} strokeLinejoin="round" /><circle r={40} fill="#fff" /></g>
);
export const Dust: React.FC<{x: number; y: number; k: number; s?: number}> = ({x, y, k, s = 1}) => k <= 0 || k >= 1 ? null : <g opacity={1 - k}>{[-4, -3, -2, -1, 0, 1, 2, 3, 4].map(i => <circle key={i} cx={x + i * 62 * s * (0.6 + k)} cy={y - (4 - Math.abs(i)) * 12 * s * k} r={s * (26 + 34 * k)} fill={i % 2 ? '#fff' : '#e6dcf5'} />)}</g>;
export const Zzz: React.FC<{x: number; y: number; f: number; s?: number}> = ({x, y, f, s = 1}) => <g>{[0, 1, 2].map(i => { const p = ((f * 0.018 + i / 3) % 1); return <g key={i} opacity={Math.sin(p * Math.PI)} transform={`translate(${x + p * 130 * s + Math.sin(p * 9) * 14} ${y - p * 230 * s}) rotate(${-14 + p * 26}) scale(${s * (0.6 + p * 0.8)})`}><Txt x={0} y={0} s={96} fill="#fff" line={INK}>Z</Txt></g>; })}</g>;
export const Toilet: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={9} strokeLinejoin="round">
    <rect x={-150} y={-620} width={300} height={220} rx={26} fill="#fff" /><rect x={-164} y={-648} width={328} height={48} rx={18} fill="#f1f4ff" /><path d="M-116,-560 h52" stroke="#9fb0d8" strokeWidth={20} strokeLinecap="round" /><path d="M96,-600 V-420" stroke="#ccd6f0" strokeWidth={24} />
    <path d="M-128,-300 C-150,-500 -90,-560 0,-560 C90,-560 150,-500 128,-300 Z" fill="#e8edfb" /><path d="M-92,-310 C-108,-460 -64,-512 0,-512 C64,-512 108,-460 92,-310 Z" fill="#fff" stroke="#c4cfec" />
    <path d="M-160,-280 C-150,-120 -96,-110 -90,0 H90 C96,-110 150,-120 160,-280 Z" fill="#fff" /><path d="M70,-200 C64,-120 44,-90 44,-10" stroke="#ccd6f0" strokeWidth={22} fill="none" strokeLinecap="round" />
    <ellipse cy={-284} rx={172} ry={52} fill="#f1f4ff" /><ellipse cy={-280} rx={122} ry={30} fill="#7fc6ee" />
  </g>
);

// ---------- sets ----------
export const Bathroom: React.FC<{dark?: number; roll?: boolean; children?: React.ReactNode}> = ({dark = 0, roll = true, children}) => {
  const u = useId();
  return (
    <g>
      <defs><linearGradient id={`t${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3fc6cf" /><stop offset="1" stopColor="#a6f0e2" /></linearGradient></defs>
      <rect width={1080} height={1240} fill={`url(#t${u})`} />
      <path d={Array.from({length: 10}).map((_, i) => `M${i * 135 - 60},0 V1240`).join(' ') + Array.from({length: 11}).map((_, i) => ` M0,${i * 122} H1080`).join('')} stroke="#fff" strokeWidth={7} opacity={0.55} />
      {[[75, 732], [345, 976], [885, 122], [615, 732], [210, 244]].map(([x, y], i) => <rect key={i} x={x + 4} y={y + 4} width={127} height={114} fill="#fff" opacity={0.25} />)}
      <rect y={1200} width={1080} height={44} fill="#ff8f6b" stroke={INK} strokeWidth={7} />
      <rect y={1244} width={1080} height={700} fill="#f7f3ff" />
      {[0, 1, 2, 3, 4].map(r => { const y0 = 1244 + [0, 70, 170, 310, 490][r], y1 = 1244 + [70, 170, 310, 490, 720][r]; return Array.from({length: 14}).map((_, i) => (i + r) % 2 ? null : <path key={`${r}${i}`} d={(() => { const p = (n: number, y: number) => 540 + (n - 7) * (120 + (y - 1244) * 0.32); return `M${p(i, y0)},${y0} L${p(i + 1, y0)},${y0} L${p(i + 1, y1)},${y1} L${p(i, y1)},${y1} Z`; })()} fill="#8f7fe0" opacity={0.85} />); })}
      {roll && <g stroke={INK} strokeWidth={7}><path d="M930,900 h70" strokeWidth={16} /><rect x={900} y={866} width={104} height={86} rx={16} fill="#fff" /><path d="M904,920 V1160 l24,-14 l24,16 l24,-14 l22,12 V920 Z" fill="#fff" /><path d="M1000,868 q22,40 0,82" fill="#e3e8f6" /></g>}
      {children}
      {dark > 0 && <rect width={1080} height={1920} fill="#1a0f52" opacity={dark} />}
    </g>
  );
};
export const Store: React.FC<{f: number; day?: boolean; miss?: number[]; ceil?: boolean; hole?: number; rock?: number; dx?: number}> = ({f, day, miss = [], ceil, hole = 0, rock = 0, dx = 0}) => {
  const u = useId();
  return (
    <g>
      <defs><linearGradient id={`w${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={day ? '#ffcf6b' : '#4a2fa8'} /><stop offset="1" stopColor={day ? '#ffe9b0' : '#a45ad8'} /></linearGradient>
        <linearGradient id={`f${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={day ? '#d98a52' : '#8a4fae'} /><stop offset="1" stopColor={day ? '#a85c38' : '#4f2f86'} /></linearGradient></defs>
      <rect width={1080} height={1400} fill={`url(#w${u})`} />
      <g transform={`translate(${-dx} 0)`}><rect x={-20} y={704} width={1400} height={600} fill={day ? '#b86a34' : '#5a3390'} stroke={INK} strokeWidth={8} /><Row y={892} seed={1} x1={1340} rock={rock} /><Row y={1082} seed={2} x1={1340} rock={rock} /><Row y={1272} seed={3} x1={1340} miss={miss} rock={rock} /></g>
      <rect y={1300} width={1080} height={640} fill={`url(#f${u})`} /><path d="M0,1300 H1080" stroke={INK} strokeWidth={8} />
      <path d="M540,1300 L540,1920 M330,1300 L140,1920 M750,1300 L940,1920 M120,1300 L-260,1920 M960,1300 L1340,1920" stroke={INK} strokeWidth={5} opacity={0.22} />
      {ceil && <g transform="translate(0 215)"><path d="M0,-240 H1080 V700 H0 Z" fill={day ? '#fff2d0' : '#8d7ae0'} /><path d="M0,-120 H1080 M0,120 H1080 M0,330 H1080 M0,480 H1080 M0,640 H1080 M540,-240 V700 M222,-240 L330,700 M858,-240 L750,700 M-118,-240 L110,700 M1198,-240 L970,700" stroke="#5b46b8" strokeWidth={8} opacity={0.7} /><rect y={690} width={1080} height={22} fill="#ffb03a" stroke={INK} strokeWidth={7} />
        {hole > 0 && <g transform={`translate(540 560) scale(${hole}) translate(-540 -560)`}><path d="M330,506 L420,488 L470,508 L560,484 L640,506 L752,494 L758,560 L742,620 L640,636 L560,618 L470,640 L390,620 L322,628 L340,570 Z" fill="#170b38" stroke={INK} strokeWidth={9} strokeLinejoin="round" /><circle cx={430} cy={560} r={5} fill="#fff" /><circle cx={620} cy={540} r={6} fill="#fff" /><circle cx={690} cy={586} r={4} fill="#fff" /></g>}</g>}
      {!day && <path d={`M${700 + Math.sin(f * 0.02) * 10},700 L900,700 L620,1920 L160,1920 Z`} fill="#b9a8ff" opacity={0.16} />}
      {day && <path d="M760,0 L1080,0 L760,1920 L240,1920 Z" fill="#fff" opacity={0.2} />}
    </g>
  );
};
export const Rays: React.FC<{f: number; a: string; b: string; cy?: number}> = ({f, a, b, cy = 1050}) => <g><rect width={1080} height={1920} fill={a} /><g transform={`translate(540 ${cy}) rotate(${f * 0.6})`}>{Array.from({length: 12}).map((_, i) => <path key={i} d="M0,0 L-210,-1600 L210,-1600 Z" transform={`rotate(${i * 30})`} fill={b} />)}</g></g>;
