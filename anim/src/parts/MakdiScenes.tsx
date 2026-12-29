import React from 'react';
import {Easing, random} from 'remotion';
import {Scene} from '../types';
import {Eye, ip, lerp, Mood, P} from './ElephantRig';
import {Svg, Roach} from './ZombieScenes';
import {Human, INK, Rays, Txt, Dust} from './RaccoonRig';
import {at, back, out3, shake, Cam, Tag, Bang, useId} from './DadiUlluScenes';

// "Kya Makdi Ko Maarna Chahiye?" (makdi_maa_hi, Hindi channel, 2026-12-29). Searched home question.
// Facts: wolf spider mothers (Lycosidae, also in India) carry the egg sac fixed to their spinnerets, tear it open when the
// young hatch, and the ~100 spiderlings ride on her back for days up to a few weeks. They hunt insects.
type V = {f: number; dur: number; sc: Scene; fps: number};
const io = Easing.inOut(Easing.quad), TAU = Math.PI * 2;

// ---------- one baby, about 60 across. open 0 = curled up (looks like a tuft of hair), 1 = wide awake ----------
const Baby: React.FC<{x: number; y: number; r?: number; i: number; f: number; look?: P; open?: number; smile?: boolean; rot?: number}> = ({x, y, r = 28, i, f, look = [0, 0], open = 1, smile, rot = 0}) => {
  const c = ['#ffd58a', '#ffc46a', '#ffe0a6', '#f7b35c'][Math.floor(random(`mk${i}`) * 4)], bl = (f + Math.floor(random(`bl${i}`) * 110)) % 110 < 4 ? 0.1 : 1, w = Math.sin(f * 0.35 + i * 1.7);
  return (
    <g transform={`translate(${x} ${y + w * 1.6}) rotate(${rot + w * 4}) scale(${r / 28})`} strokeLinecap="round">
      <path d={[-1, 1].map(d => [0, 1, 2].map(k => `M${d * 18},${-8 + k * 11} q${d * 14},${-12 + k * 2} ${d * 21},${4 + k * 7}`).join(' ')).join(' ')} stroke="#7a4518" strokeWidth={5} fill="none" />
      <circle r={26} fill={open < 0.5 ? '#c98a48' : c} stroke="#5a3010" strokeWidth={3.4} />
      {open < 0.5 ? <path d="M-14,-20 l-6,-16 M0,-24 l0,-18 M14,-20 l6,-16 M-10,-4 l-4,-14 M8,-2 l5,-14" stroke="#7a4518" strokeWidth={5} fill="none" />
        : <g transform={`scale(1 ${open * bl})`}>{[-1, 1].map(d => <g key={d}><circle cx={d * 10} cy={-4} r={10.5} fill="#fff" stroke="#5a3010" strokeWidth={2} /><circle cx={d * 10 + look[0] * 4} cy={-4 + look[1] * 4} r={6} fill={INK} /></g>)}</g>}
      {open >= 0.5 && (smile ? <path d="M-7,11 Q0,19 7,11" stroke={INK} strokeWidth={4} fill="none" /> : <ellipse cy={14} rx={3.6} ry={4.4} fill="#7c1f2e" />)}
    </g>
  );
};
/** a heap of babies in an ellipse; the lower ones are drawn in front */
const heap = (n: number, rx: number, ry: number) => Array.from({length: n}).map((_, i) => { const q = Math.sqrt((i + 0.5) / n), a = i * 2.39996; return {i, x: Math.cos(a) * q * rx, y: Math.sin(a) * q * ry}; }).sort((a, b) => a.y - b.y);
const H100 = heap(100, 300, 228), S70 = heap(70, 235, 136);

const LEG = '#9a5a28', LEG2 = '#d89a52', DARKB = '#6b3a18';
const SLeg: React.FC<{h: P; k: P; t: P; w?: number; far?: boolean}> = ({h, k, t, w = 30, far}) => {
  const d = `M${h} Q${(h[0] + k[0]) / 2},${Math.min(h[1], k[1]) - 6} ${k} L${t}`, m = (q: number): P => [lerp(k[0], t[0], q), lerp(k[1], t[1], q)];
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke={INK} strokeWidth={w + 15} /><path d={d} stroke={far ? DARKB : LEG} strokeWidth={w} />
    {!far && [[0.16, 0.3], [0.52, 0.68]].map(([a, b]) => <path key={a} d={`M${m(a)} L${m(b)}`} stroke={LEG2} strokeWidth={w - 2} strokeLinecap="butt" />)}
    {[0.25, 0.45, 0.7].map(q => <path key={q} d={`M${m(q)} l${t[0] > k[0] ? 26 : -26},-10`} stroke={INK} strokeWidth={6} />)}</g>;
};
const Face: React.FC<{f: number; mood: Mood | 'happy'; look: P; s?: number; mouth?: 'o' | 'smile' | 'flat'}> = ({f, mood, look, s = 1, mouth = 'o'}) => (
  <g transform={`scale(${s})`} strokeLinecap="round">
    {([-1, 1] as const).map(d => mood === 'happy' ? <path key={d} d={`M${d * 50 - 34},-14 q34,-44 68,0`} fill="none" stroke={INK} strokeWidth={12} /> : <Eye key={d} x={d * 50} y={-18} r={45} side={d} mood={mood} look={look} iris="#3a1d0c" lid="#a8672f" line={INK} />)}
    {[-1, 1].map(d => <g key={`t${d}`}><circle cx={d * 102} cy={-62} r={17} fill={INK} /><circle cx={d * 102 - 5} cy={-68} r={6} fill="#fff" /></g>)}
    {[-60, -22, 22, 60].map(x => <g key={x}><circle cx={x} cy={45} r={11} fill={INK} /><circle cx={x - 3} cy={41} r={4} fill="#fff" /></g>)}
    {mouth === 'o' ? <ellipse cy={82} rx={17} ry={19} fill="#7c1f2e" stroke={INK} strokeWidth={7} /> : mouth === 'smile' ? <path d="M-36,70 Q0,108 36,70" fill="none" stroke={INK} strokeWidth={10} /> : <path d="M-24,82 h48" stroke={INK} strokeWidth={10} />}
    {[-1, 1].map(d => <ellipse key={`c${d}`} cx={d * 104} cy={34} rx={20} ry={12} fill="#ff8f7a" opacity={0.7} />)}
    {mood === 'scared' && [-1, 1].map(d => <path key={`b${d}`} d={`M${d * 22},-86 Q${d * 56},-108 ${d * 92},-92`} fill="none" stroke={DARKB} strokeWidth={13} />)}
  </g>
);
const Fuzz: React.FC<{rx: number; ry: number; n: number; c?: string; from?: number; to?: number}> = ({rx, ry, n, c = INK, from = 0, to = 1}) => <path d={Array.from({length: n}).map((_, i) => { const a = lerp(from, to, i / n) * TAU, q = 1.1 + (i % 3) * 0.035; return `M${Math.cos(a) * rx},${Math.sin(a) * ry} L${Math.cos(a + 0.05) * rx * q},${Math.sin(a + 0.05) * ry * q}`; }).join(' ')} stroke={c} strokeWidth={6} strokeLinecap="round" fill="none" />;

// ---------- mother, front view. origin on the floor between the feet; about 1040 wide, 640 high ----------
type FP = {x: number; y: number; s: number; f: number; mood?: Mood | 'happy'; look?: P; blook?: P; up?: number; open?: number; mouth?: 'o' | 'smile' | 'flat'; babies?: boolean; duck?: number; bsmile?: boolean; pop?: (i: number) => number};
export const MakdiFront: React.FC<FP> = ({x, y, s, f, mood = 'soft', look = [0, 0], blook = look, up = 0, open = 1, mouth = 'o', babies = true, duck = 0, bsmile, pop}) => {
  const u = useId(), b = Math.sin(f * 0.13) * 4 + duck * 46, j = mood === 'scared' ? Math.sin(f * 1.9) * 2.5 : 0;
  const L = (d: number) => ({a: [[d * 70, -190 + b], [d * 330, -455 + b], [d * 505, -70]] as P[], c: [[d * 84, -180 + b], [d * 350, -385 + b], [d * 450, -14]] as P[], e: [[d * 92, -165 + b], [d * 290, -300 + b], [d * 330, 8]] as P[],
    g: [[d * 86, -140 + b], [d * lerp(205, 250, up), lerp(-235, -330, up) + b], [d * lerp(190, 205, up), lerp(16, -560, up) + Math.sin(f * 0.5 + d) * 8 * up]] as P[]});
  return (
    <g transform={`translate(${x + j} ${y}) scale(${s})`} strokeLinejoin="round">
      <defs><radialGradient id={`h${u}`} cx="0.45" cy="0.25" r="0.85"><stop offset="0" stopColor="#e0a05c" /><stop offset="0.6" stopColor="#b8742f" /><stop offset="1" stopColor="#84491a" /></radialGradient></defs>
      <ellipse cy={6} rx={480} ry={44} fill="#20183a" opacity={0.26} />
      {[-1, 1].map(d => { const l = L(d); return <g key={d}><SLeg h={l.a[0]} k={l.a[1]} t={l.a[2]} far /><SLeg h={l.c[0]} k={l.c[1]} t={l.c[2]} /></g>; })}
      <g transform={`translate(0 ${-330 + b})`}><ellipse rx={240} ry={190} fill="#84491a" stroke={INK} strokeWidth={9} /><Fuzz rx={236} ry={186} n={40} from={0.5} to={1} /></g>
      {babies && H100.map(p => { const k = pop ? pop(p.i) : open; return <Baby key={p.i} i={p.i} f={f} x={p.x} y={p.y - 395 + b} r={35} open={k} look={blook} smile={bsmile} rot={p.x * 0.05} />; })}
      {[-1, 1].map(d => { const l = L(d); return <SLeg key={`e${d}`} h={l.e[0]} k={l.e[1]} t={l.e[2]} />; })}
      <g transform={`translate(0 ${-170 + b})`}><Fuzz rx={150} ry={124} n={44} /><path d="M0,-126 C104,-128 158,-70 152,6 C148,84 88,124 0,124 C-88,124 -148,84 -152,6 C-158,-70 -104,-128 0,-126 Z" fill={`url(#h${u})`} stroke={INK} strokeWidth={9} /><path d="M-20,-122 Q0,-60 20,-122 Z" fill="#ffe0a6" />
        <g transform="translate(0 6)"><Face f={f} mood={mood} look={look} mouth={mouth} /></g></g>
      {[-1, 1].map(d => { const l = L(d); return <SLeg key={`g${d}`} h={l.g[0]} k={l.g[1]} t={l.g[2]} w={34} />; })}
    </g>
  );
};

// ---------- mother, side view, facing right; origin on the floor; x from about -400 to 390 ----------
type SP = {x: number; y: number; s: number; f: number; walk?: number; run?: boolean; mood?: Mood | 'happy'; look?: P; mouth?: 'o' | 'smile' | 'flat'; sac?: boolean; ride?: (i: number) => number; bounce?: number; flip?: boolean; blook?: P; r?: number};
export const MakdiSide: React.FC<SP> = ({x, y, s, f, walk, run, mood = 'soft', look = [0.4, 0], mouth = 'smile', sac, ride, bounce = 0, flip, blook = [0.5, -0.1], r = 0}) => {
  const u = useId(), b = walk === undefined ? Math.sin(f * 0.13) * 4 : -Math.abs(Math.sin(walk)) * (run ? 26 : 8), A = run ? 78 : 40;
  const leg = (h: P, k: P, t: P, ph: number, far: boolean, key: string) => { const c = walk === undefined ? 0 : Math.cos(walk + ph), z = walk === undefined ? 0 : Math.max(0, Math.sin(walk + ph)); return <SLeg key={key} h={[h[0], h[1] + b]} k={[k[0] + c * A * 0.4, k[1] + b - z * 18]} t={[t[0] + c * A, t[1] - z * (run ? 60 : 30)]} far={far} w={28} />; };
  const G: [P, P, P][] = [[[-20, -150], [-190, -270], [-320, 0]], [[20, -140], [-70, -270], [-140, 0]], [[70, -140], [60, -235], [40, 0]], [[150, -140], [330, -215], [390, 0]]];
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${flip ? -s : s} ${s})`} strokeLinejoin="round">
      <defs><radialGradient id={`b${u}`} cx="0.45" cy="0.2" r="0.9"><stop offset="0" stopColor="#d8954e" /><stop offset="0.6" stopColor="#a8652a" /><stop offset="1" stopColor="#744016" /></radialGradient>
        <radialGradient id={`s${u}`} cx="0.38" cy="0.3" r="0.8"><stop offset="0" stopColor="#ffffff" /><stop offset="0.65" stopColor="#dff2ff" /><stop offset="1" stopColor="#a9cdea" /></radialGradient></defs>
      <ellipse cx={-10} cy={6} rx={sac ? 480 : 390} ry={34} fill="#20183a" opacity={0.26} />
      {G.map((g, i) => leg([g[0][0] + 26, g[0][1] - 10], [g[1][0] + 46, g[1][1] - 26], [g[2][0] + 56, -26], i * Math.PI * 0.5 + Math.PI, true, `f${i}`))}
      <g transform={`translate(-150 ${-225 + b})`}><Fuzz rx={196} ry={132} n={46} /><ellipse rx={200} ry={135} fill={`url(#b${u})`} stroke={INK} strokeWidth={9} /><path d="M-150,-40 Q0,-110 150,-50 Q0,-60 -150,-40 Z" fill="#ffe0a6" opacity={0.9} /><path d="M-120,20 l30,20 M-50,34 l30,20 M30,34 l30,20" stroke={DARKB} strokeWidth={12} strokeLinecap="round" /></g>
      {sac && <g transform={`translate(${-440 + Math.sin(f * 0.2) * 3} ${-170 + b})`}><path d="M80,-30 L112,-44" stroke={INK} strokeWidth={26} strokeLinecap="round" /><circle r={106} fill={`url(#s${u})`} stroke={INK} strokeWidth={9} /><path d="M-102,14 Q0,50 102,14" fill="none" stroke="#7fa9c9" strokeWidth={8} strokeDasharray="18 12" />{[[-40, -40], [20, -60], [50, -10], [-10, -10]].map(([a, c], i) => <circle key={i} cx={a} cy={c} r={15} fill="#bcdcf2" />)}</g>}
      {ride && S70.map(p => { const k = ride(p.i); return k <= 0.02 ? null : <Baby key={p.i} i={p.i} f={f} x={-140 + p.x} y={-345 + p.y + b - Math.abs(Math.sin(f * 0.55 + p.i)) * bounce} r={35 * k} look={blook} smile rot={p.x * 0.08} />; })}
      {G.map((g, i) => leg(g[0], g[1], g[2], i * Math.PI * 0.5, false, `n${i}`))}
      <g transform={`translate(175 ${-245 + b})`}><Fuzz rx={134} ry={112} n={40} /><ellipse rx={142} ry={122} fill={`url(#b${u})`} stroke={INK} strokeWidth={9} /><g transform="translate(20 2)"><Face f={f} mood={mood} look={look} mouth={mouth} s={0.94} /></g></g>
    </g>
  );
};

// ---------- props and places ----------
/** blue hawai chappal in a hand; origin = middle of the sole, heel (hand) at the top right */
const Chappal: React.FC<{x: number; y: number; s: number; r?: number; sleeve?: string; hand?: boolean}> = ({x, y, s, r = 0, sleeve = '#ff5a8a', hand = true}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} stroke={INK} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
    {hand && <g><path d="M250,-6 L900,-150" stroke={INK} strokeWidth={128} /><path d="M250,-6 L900,-150" stroke="#d99a6c" strokeWidth={110} /><path d="M430,-46 L960,-164" stroke={INK} strokeWidth={172} /><path d="M430,-46 L960,-164" stroke={sleeve} strokeWidth={154} /></g>}
    <path d="M-300,26 C-316,-84 -190,-124 -60,-96 C40,-76 120,-90 210,-82 C300,-74 326,-14 306,40 C286,96 180,104 90,92 C-10,80 -60,104 -150,112 C-250,118 -292,92 -300,26 Z" transform="translate(4 24)" fill="#1f6fe0" />
    <path d="M-300,26 C-316,-84 -190,-124 -60,-96 C40,-76 120,-90 210,-82 C300,-74 326,-14 306,40 C286,96 180,104 90,92 C-10,80 -60,104 -150,112 C-250,118 -292,92 -300,26 Z" fill="#fffaf0" />
    {[-250, -205, 150, 200, 250].map(q => <path key={q} d={`M${q},-20 v50`} stroke="#d8cfb8" strokeWidth={8} />)}
    <path d="M-196,6 C-130,-30 -60,-96 50,-92 M-196,6 C-130,40 -60,96 50,92" fill="none" stroke={INK} strokeWidth={46} /><path d="M-196,6 C-130,-30 -60,-96 50,-92 M-196,6 C-130,40 -60,96 50,92" fill="none" stroke="#2f86ff" strokeWidth={29} /><circle cx={-198} cy={6} r={22} fill="#2f86ff" />
    {hand && <g fill="#e8b48c">{[-46, -8, 30, 66].map((q, i) => <rect key={q} x={188 + (i % 2) * 6} y={q - 22} width={104} height={40} rx={20} />)}</g>}
  </g>
);
/** a room corner near the floor: wall, skirting, chequered floor in perspective */
const Ghar: React.FC<{y?: number; children?: React.ReactNode}> = ({y = 1230, children}) => {
  const id = useId(), rows = [0, 0.09, 0.21, 0.37, 0.6, 1].map(q => y + 40 + q * (1920 - y - 40)), X = (c: number, yy: number) => 540 + (c - 4) * 190 * (0.62 + (yy - y) / (1920 - y) * 0.95);
  return <g>
    <defs><linearGradient id={`w${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#19b8b0" /><stop offset="1" stopColor="#7fe8d2" /></linearGradient></defs>
    <rect width={1080} height={y} fill={`url(#w${id})`} />{Array.from({length: 7}).map((_, i) => Array.from({length: 5}).map((__, k) => <path key={`${i}${k}`} d={`M${i * 180 + (k % 2) * 90},${330 + k * 190} m0,-22 l16,22 l-16,22 l-16,-22 Z`} fill="#fff" opacity={0.16} />))}
    <rect y={y - 24} width={1080} height={64} fill="#fff6e0" stroke={INK} strokeWidth={8} />
    <rect y={y + 40} width={1080} height={1920 - y} fill="#ffd9a0" />
    {rows.slice(0, -1).map((a, r) => Array.from({length: 9}).map((_, c) => (r + c) % 2 ? null : <path key={`${r}${c}`} d={`M${X(c - 0.5, a)},${a} L${X(c + 0.5, a)},${a} L${X(c + 0.5, rows[r + 1])},${rows[r + 1]} L${X(c - 0.5, rows[r + 1])},${rows[r + 1]} Z`} fill="#f08a4a" />))}
    <path d={`M0,${y + 40} H1080`} stroke={INK} strokeWidth={8} />
    {children}
  </g>;
};
/** garden at a spider's height: sky, big leaves and grass, soil. `sx` scrolls it sideways */
const Bageecha: React.FC<{sx?: number; y?: number; night?: number; children?: React.ReactNode}> = ({sx = 0, y = 1440, night = 0, children}) => {
  const wrap = (v: number, w: number) => ((v % w) + w) % w;
  return <g>
    <rect width={1080} height={1920} fill="#6fd0ff" /><rect width={1080} height={1920} fill="#2b3fa8" opacity={night} />{night > 0.05 && [[150, 640], [330, 780], [560, 660], [700, 860], [960, 640], [240, 930]].map(([a, b]) => <circle key={a} cx={a} cy={b} r={8} fill="#fff" opacity={night} />)}<circle cx={850} cy={800 + night * 420} r={100} fill="#ffe86a" stroke="#ffb02e" strokeWidth={9} opacity={1 - Math.min(1, night * 1.4)} />{night > 0.02 && <g transform={`translate(850 ${1220 - night * 420})`} opacity={night}><circle r={88} fill="#fff6cf" stroke="#d9cf9a" strokeWidth={8} /><circle cx={-26} cy={-18} r={18} fill="#e6dcae" /><circle cx={30} cy={26} r={13} fill="#e6dcae" /></g>}
    {[0, 1, 2].map(i => { const cx = wrap(200 + i * 460 - sx * 0.12, 1400) - 160; return <g key={i} fill="#fff" opacity={0.95 - night * 0.6}><circle cx={cx} cy={740 + (i % 2) * 90} r={56} /><circle cx={cx + 62} cy={752 + (i % 2) * 90} r={44} /><circle cx={cx - 58} cy={756 + (i % 2) * 90} r={40} /></g>; })}
    {Array.from({length: 7}).map((_, i) => { const cx = wrap(i * 230 - sx * 0.4, 1610) - 260; return <g key={i} transform={`translate(${cx} ${y + 10}) rotate(${(i % 3 - 1) * 9})`} stroke={INK} strokeWidth={8}><path d={`M0,0 C-110,-160 -90,-${330 + (i % 3) * 60} 0,-${470 + (i % 3) * 70} C90,-${330 + (i % 3) * 60} 110,-160 0,0 Z`} fill={i % 2 ? '#2fae5c' : '#43c46e'} /><path d={`M0,-20 V-${380 + (i % 3) * 60}`} stroke="#1f7f42" /></g>; })}
    <rect y={y} width={1080} height={1920 - y} fill="#b8713a" /><path d={`M0,${y} H1080`} stroke={INK} strokeWidth={9} />
    <rect y={y + 5} width={1080} height={34} fill="#8a4f24" opacity={0.5} />
    {Array.from({length: 9}).map((_, i) => { const cx = wrap(i * 170 - sx, 1530) - 200; return <ellipse key={i} cx={cx} cy={y + 130 + (i * 83) % 260} rx={34 + (i % 3) * 14} ry={18 + (i % 3) * 6} fill="#d89a60" stroke={INK} strokeWidth={7} />; })}
    {children}
  </g>;
};
const Grass: React.FC<{sx?: number; y?: number}> = ({sx = 0, y = 2010}) => <g>{Array.from({length: 13}).map((_, i) => { const cx = (((i * 110 - sx * 1.5) % 1430) + 1430) % 1430 - 170; return <path key={i} d={`M${cx},${y} q${10 + (i % 3) * 14},-150 ${(i % 2 ? 1 : -1) * 40},-${210 + (i % 4) * 34} q30,120 ${(i % 2 ? -1 : 1) * 6 + 44},${210 + (i % 4) * 34} Z`} fill="#1f9a4c" stroke={INK} strokeWidth={8} strokeLinejoin="round" />; })}</g>;

// 1 (hook): the slipper is already up; mother and a hundred babies stare at it
const MkHook: React.FC<V> = ({f, sc}) => {
  const m = at(sc, 'मारने', 1, 57), p = at(sc, 'पीठ', 1, 87), look = ip(f, [p - 7, p + 5], [0, 1], io), swat = ip(f, [m - 7, m, m + 5, m + 16], [0, 1, 0.92, 0]), sw = Math.sin(f * 0.22) * 16 + swat * 175, z = 1 + 0.62 * look;
  const L: P = [0.35, -0.95];
  return <Svg><Ghar><Cam z={z} cy={1330 - 60 * look} x={shake(f, 0, 12) + shake(f, m, 14)}>
    <ellipse cx={540} cy={1640} rx={430} ry={70} fill="#20183a" opacity={0.18} />
    <MakdiFront x={540} y={1640} s={0.84} f={f} mood="scared" look={L} blook={L} up={0.55 + Math.sin(f * 0.3) * 0.05 + swat * 0.3} duck={0.2 + swat * 0.9} />
    <Chappal x={600} y={790 + sw - look * 800} s={0.86} r={-12 + sw * 0.07} />
    {look < 0.1 && swat < 0.3 && [-1, 0, 1].map(d => <path key={d} d={`M${470 + d * 70},${940 + sw} l${d * 14},46`} stroke="#fff" strokeWidth={13} strokeLinecap="round" />)}
    <Bang x={255} y={1040} k={look > 0.1 ? 0 : ip(f, [0, 5], [0.7, 1], back)} s={0.9} text="!!" />
  </Cam></Ghar></Svg>;
};
// 2: "that is not hair": tufts all over her back, then a hundred pairs of eyes pop open
const MkBabies: React.FC<V> = ({f, sc}) => {
  const b = at(sc, 'सौ', 1, 34) - 4, pop = (i: number) => ip(f, [b + (i % 11) * 0.9, b + 5 + (i % 11) * 0.9], [0, 1], back), o = f >= b;
  return <Svg>{o ? <Rays f={f} a="#ff9a3a" b="#ffd23d" cy={1100} /> : <rect width={1080} height={1920} fill="#7fe8d2" />}<Cam x={shake(f, b, 14)} z={1 + 0.05 * ip(f, [0, b], [0, 1], io) + 0.03 * ip(f, [b, b + 60], [0, 1])} cy={1100}>
    <MakdiFront x={540} y={1690} s={0.94} f={f} mood={o ? 'happy' : 'soft'} mouth="smile" look={[0, -0.5]} blook={[0, 0.1]} pop={pop} bsmile />
    <Tag x={540} y={700} k={ip(f, [b + 5, b + 13], [0, 1], back)} text="100 Bachche!" c="#e0303f" />
  </Cam></Svg>;
};
// 3: the egg sac is fixed to her body; she drags it everywhere, then hugs it
const MkSac: React.FC<V> = ({f, sc}) => {
  const th = at(sc, 'थैली', 1, 50), ch = at(sc, 'छोड़', 1, 118), cp = at(sc, 'चिपका', 1, 110), zs = ip(f, [cp - 8, cp + 4], [0, 1], io), sx = f * 5, near = f >= ch - 8;
  if (near) { const q = f - ch + 8, k = ip(q, [0, 8], [0, 1], back); return <Svg><Rays f={f} a="#3f9bff" b="#7fd0ff" cy={1180} /><Cam cy={1200} z={1.02}>
    <MakdiFront x={540} y={1560} s={0.92} f={f} mood="angry" mouth="flat" look={[0.6 * Math.sin(f * 0.25), 0]} babies={false} up={0.42} />
    <g transform={`translate(540 ${1640 + Math.sin(f * 0.13) * 4}) scale(${1.3 * k})`}><circle r={106} fill="#eaf7ff" stroke={INK} strokeWidth={9} /><path d="M-102,14 Q0,50 102,14" fill="none" stroke="#7fa9c9" strokeWidth={8} strokeDasharray="18 12" />{[[-40, -40], [20, -60], [50, -10], [-10, -10]].map(([a, c], i) => <circle key={i} cx={a} cy={c} r={15} fill="#bcdcf2" />)}
      {[-1, 1].map(d => <SLeg key={d} h={[d * 215, -190]} k={[d * 175, -20]} t={[d * 40, 40 + d * 12]} w={27} />)}</g>
    <Tag x={540} y={860} k={k} text="Meri Hai!" c="#e0303f" /></Cam></Svg>; }
  return <Svg><Bageecha sx={sx}><Cam cx={lerp(540, 90, zs)} cy={lerp(1200, 1560, zs)} z={1.02 + 0.22 * zs}>
    <MakdiSide x={590} y={1610} s={0.93} f={f} walk={f * 0.24} sac look={[0.5, 0]} />
    <Tag x={430} y={1010} k={zs > 0.05 ? 0 : ip(f, [th - 3, th + 5], [0, 1], back)} text="Andon Ki Thaili" c="#3f7fff" />
    {f > th && zs < 0.05 && <path d="M262,1070 Q206,1170 190,1290" fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />}{f > th && zs < 0.05 && <path d="M158,1240 L188,1294 L232,1254" fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />}
  </Cam><Grass sx={sx} /></Bageecha></Svg>;
};
// 4: she tears the sac open and the babies climb up her leg onto her back
const MkHatch: React.FC<V> = ({f, sc}) => {
  const fa = at(sc, 'फाड़', 1, 45), cl = at(sc, 'सारे', 1, 65), pe = at(sc, 'पीठ', 1, 95), o = ip(f, [fa, fa + 8], [0, 1], out3), fu = at(sc, 'फूटते', 1, 20), zc = 1 - ip(f, [fa - 2, fa + 14], [0, 1], io), wob = f < fa ? Math.sin(f * 1.5) * ip(f, [fu - 8, fa], [2, 11]) : 0, hop = f < fa ? Math.abs(Math.sin(f * 0.55)) * ip(f, [fu - 4, fa], [0, 26]) : 0;
  const N = 26, path = (q: number): P => q < 0.45 ? [lerp(230, 420, q / 0.45), lerp(1560, 1400, q / 0.45)] : [lerp(420, 600, (q - 0.45) / 0.55), lerp(1400, 1235, (q - 0.45) / 0.55) - Math.sin((q - 0.45) / 0.55 * Math.PI) * 40];
  return <Svg><Bageecha y={1480}><Cam cx={lerp(540, 120, zc)} cy={lerp(1250, 1600, zc)} z={1.02 + 0.1 * zc} x={shake(f, fa, 14)}>
    <MakdiSide x={640} y={1640} s={0.84} f={f} mood="happy" flip={f < cl - 8} look={[-0.5, 0.2]} ride={i => ip(f, [cl + 6 + i * 0.7, cl + 12 + i * 0.7], [0, 1], back)} blook={[-0.4, 0.2]} />
    <g transform={`translate(215 ${1540 - hop}) rotate(${wob})`} stroke={INK} strokeWidth={9} strokeLinejoin="round">
      <path d="M-120,20 A120,120 0 0 0 120,20 L84,-6 L50,28 L14,-10 L-24,28 L-62,-8 L-92,26 Z" fill="#dff2ff" /><g transform={`translate(${-60 * o} ${-46 * o}) rotate(${-38 * o})`}><path d="M-120,20 A120,120 0 0 1 120,20 L84,-6 L50,28 L14,-10 L-24,28 L-62,-8 L-92,26 Z" fill="#fff" /></g></g>
    {o > 0 && [0, 1, 2, 3, 4, 5].map(i => <Baby key={i} i={i + 200} f={f} x={140 + i * 32} y={1552 - (i % 2) * 34 - o * 14} r={27} look={[0.7, -0.5]} smile />)}
    {Array.from({length: N}).map((_, i) => { const q = (f - cl + 10 - i * 2.6) / 34; if (q <= 0 || q >= 1) return null; const [px, py] = path(q); return <Baby key={`c${i}`} i={i + 300} f={f} x={px} y={py - Math.abs(Math.sin(f * 0.7 + i)) * 12} r={28} look={[0.6, -0.6]} smile />; })}
    <Tag x={600} y={860} k={ip(f, [pe - 4, pe + 5], [0, 1], back)} text="Chalo Upar!" c="#2fa05a" />
  </Cam><Grass /></Bageecha></Svg>;
};
// 5: the run: a hundred passengers bounce along
const MkRun: React.FC<V> = ({f, sc}) => {
  const bh = at(sc, 'भागे', 1, 66), go = ip(f, [bh - 10, bh], [0, 1]), run = f >= bh - 6, night = f < bh - 12 ? (1 - Math.cos(ip(f, [6, bh - 14], [0, 1]) * TAU * 2)) / 2 : 0, sx = f * 7 + Math.max(0, f - bh + 10) * 24;
  return <Svg><Bageecha sx={sx} night={night}><Cam cy={1250} z={1.02 + 0.04 * go} x={run ? Math.sin(f * 1.3) * 4 : 0}>
    {run && [0, 1, 2, 3, 4].map(i => { const q = ((f * 0.09 + i / 5) % 1); return <circle key={i} cx={250 - q * 330} cy={1600 - q * 90} r={26 + q * 52} fill="#f0d3a8" opacity={0.85 * (1 - q)} />; })}
    {run && [0, 1, 2, 3].map(i => { const lx = 1080 - ((f * 60 + i * 330) % 1500); return <path key={i} d={`M${lx},${930 + i * 130} h190`} stroke="#fff" strokeWidth={13} strokeLinecap="round" opacity={0.9} />; })}
    <MakdiSide x={530} y={1610} s={0.92} f={f} walk={run ? f * 0.85 : f * 0.26} run={run} mood={run ? 'scared' : 'soft'} mouth={run ? 'o' : 'smile'} ride={() => 1} bounce={run ? 46 : 8} r={run ? -4 : 0} blook={[0.7, -0.2]} />
    <Tag x={540} y={820} k={ip(f, [bh, bh + 8], [0, 1], back)} text="Mummy Express!" c="#e0303f" />
  </Cam><Grass sx={sx} /></Bageecha></Svg>;
};
// 6: she hunts the pests at home; then the slipper again: hit her or let her go?
const MkLoop: React.FC<V> = ({f, sc}) => {
  const ag = at(sc, 'अगली', 1, 62), ch = at(sc, 'चप्पल', 1, 84);
  if (f < ag - 5) { const q = ip(f, [0, ag], [0, 1]); return <Svg><Ghar><Cam cy={1250} z={1.02}>
    <Roach x={lerp(640, 860, q)} y={1560} s={0.4} f={f} mood="scared" mouth="shock" walk={f * 0.9} />
    <MakdiSide x={lerp(235, 385, q)} y={1640} s={0.66} f={f} walk={f * 0.7} run mood="angry" mouth="smile" ride={() => 1} bounce={26} look={[0.9, 0]} blook={[0.9, 0]} />
    <Tag x={540} y={860} k={ip(f, [4, 12], [0, 1], back)} text="Ghar Ki Chowkidar!" c="#2fa05a" />
  </Cam></Ghar></Svg>; }
  const q = f - ag + 5, up = ip(f, [ch - 6, ch + 4], [0, 1], back), e = Math.round(sc.dur * 30) - 9, dn = ip(f, [e, e + 9], [0, 1], Easing.in(Easing.quad)), jt = up * (1 - dn) * Math.sin(f * 0.9) * 8, h: P = [lerp(lerp(190, 300, up), 400, dn) + jt, lerp(lerp(-330, -760, up), -470, dn)];
  return <Svg><Ghar><Cam cy={1250} z={1 + 0.03 * ip(q, [0, 40], [0, 1])}>
    <Human x={300} y={1720} s={0.86} f={f} kind="boy" mood="soft" mouth="flat" look={[0.8, 0.9]} rh={h} rb={-20} lh={[-190, -300]} tilt={6}
      held={<Chappal x={h[0] + 34} y={h[1] - 54} s={0.52} r={118 + dn * 70} hand={false} />} />
    <MakdiFront x={775} y={1700} s={0.5} f={f} mood="scared" look={[-0.6, -0.9]} blook={[-0.6, -0.9]} up={0.7} duck={up * 0.4 + dn * 0.6} />
    <Tag x={330} y={735} k={ip(f, [ch + 2, ch + 9], [0, 1], back)} text="Maaroge?" c="#e0303f" />
    <Tag x={690} y={860} k={ip(f, [ch + 8, ch + 15], [0, 1], back)} text="Ya Chhodoge?" c="#2fa05a" />
  </Cam></Ghar></Svg>;
};
export const MAKDI_VISUALS: Record<string, React.FC<V>> = {mk_hook: MkHook, mk_babies: MkBabies, mk_sac: MkSac, mk_hatch: MkHatch, mk_run: MkRun, mk_loop: MkLoop};
