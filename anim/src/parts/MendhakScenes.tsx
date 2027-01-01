import React from 'react';
import {Easing, random} from 'remotion';
import {Scene} from '../types';
import {ip} from './ElephantRig';
import {at, shake, Cam} from './DadiUlluScenes';
import {Svg} from './ZombieScenes';
import {TITLE_FONT} from './Text';
import {Cel, Limb, LINE, leaves, Pt, uid} from './GaonArt';

// "Is Mendhak Ki Peeth Mein Kya Hai?" (mendhak_peeth_hi, Hindi channel, 2026-12-31): the Surinam toad (Pipa pipa) in the lit "Gaon" style, under water.
// Facts: the male presses 60-100 eggs onto the female's back, her skin grows over them, and after about 3-4 months fully formed
// toadlets (no free tadpoles) climb out. Star-shaped finger tips. Drawn as cosy pockets with cute faces, never as raw holes.
type V = {f: number; dur: number; sc: Scene; fps: number};
const io = Easing.inOut(Easing.quad), out = Easing.out(Easing.back(1.6)), R = (k: string) => random(k);
const S = {b: '#d9954e', s: '#8a4c38', l: '#ffd596', d: '#6a3630'}, PA = {b: '#6fa86a', s: '#33604e', l: '#d9efaa', d: '#28483e'};
const KID = [['#cdf05c', '#7fae32'], ['#a9e45e', '#5c9a3a'], ['#ffe465', '#cf9a2c'], ['#8fe08a', '#459a5c']];

// ---------- babies ----------
type Mo = 'smile' | 'o' | 'sleep';
/** face only, about 74 wide, origin = middle of the face */
const KidFace: React.FC<{i: number; f: number; look?: Pt; m?: Mo}> = ({i, f, look = [0, 0], m = 'smile'}) => {
  const [b, s] = KID[Math.floor(R(`mc${i}`) * 4)], bl = m === 'sleep' || (f + Math.floor(R(`mb${i}`) * 100)) % 100 < 4;
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M-36,6 C-38,-12 -32,-20 -30,-24 C-30,-46 -4,-46 -3,-27 H3 C4,-46 30,-46 30,-24 C32,-20 38,-12 36,6 C34,28 14,33 0,33 C-14,33 -34,28 -36,6Z" fill={s} stroke={LINE} strokeWidth={4} />
      <path d="M-30,2 C-32,-12 -26,-20 -25,-25 C-24,-40 -7,-40 -6,-24 H8 C9,-41 28,-40 27,-24 C30,-16 34,-8 32,4 C30,20 14,25 2,25 C-14,25 -28,18 -30,2Z" fill={b} />
      {[-1, 1].map(d => bl ? <path key={d} d={`M${d * 16 - 9},-24 q9,8 18,0`} stroke={LINE} strokeWidth={4} fill="none" /> : <g key={d}><circle cx={d * 16} cy={-25} r={12} fill="#fff" stroke={LINE} strokeWidth={2.5} /><circle cx={d * 16 + look[0] * 4} cy={-25 + look[1] * 4} r={7.4} fill="#1c0c18" /><circle cx={d * 16 + look[0] * 4 + 2.6} cy={-28 + look[1] * 4} r={2.6} fill="#fff" /></g>)}
      <ellipse cx={-23} cy={3} rx={6} ry={4} fill="#ff8f6e" opacity={0.75} /><ellipse cx={23} cy={3} rx={6} ry={4} fill="#ff8f6e" opacity={0.75} />
      {m === 'o' ? <ellipse cy={9} rx={6} ry={7} fill="#7c1f2e" stroke={LINE} strokeWidth={3} /> : <path d="M-13,3 Q0,17 13,3" stroke={LINE} strokeWidth={4} fill="none" />}
    </g>
  );
};
/** a pocket in the skin, r about 40. k 0 = only a dark pocket, 0.5 = eyes peep over the edge, 1 = head and hands out */
const Pocket: React.FC<{x: number; y: number; s?: number; i: number; f: number; k: number; look?: Pt; m?: Mo; clip: string; c?: typeof S}> = ({x, y, s = 1, i, f, k, look, m, clip, c = S}) => k <= 0.05 ? (
  // empty or grown over: a soft closed fold, never a row of dark holes
  <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse cy={3} rx={34} ry={25} fill={c.s} opacity={0.45} /><ellipse cy={-1} rx={32} ry={23} fill={c.b} /><ellipse cx={6} cy={-8} rx={17} ry={8} fill={c.l} opacity={0.6} /><path d="M-20,4 Q0,17 20,4" stroke={c.d} strokeWidth={5} fill="none" strokeLinecap="round" /></g>
) : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cy={2} rx={43} ry={36} fill={c.s} /><ellipse cy={-3} rx={41} ry={33} fill={c.l} opacity={0.8} /><ellipse rx={36} ry={28} fill="#4a2036" stroke={LINE} strokeWidth={3.5} />
    {<g clipPath={`url(#${clip})`}><g transform={`translate(${Math.sin(f * 0.21 + i * 1.9) * 2.4} ${50 - 58 * k + Math.sin(f * 0.27 + i) * 2.4}) rotate(${Math.sin(f * 0.13 + i * 2.3) * 6})`}><KidFace i={i} f={f} look={look} m={m} /></g></g>}
    <path d="M-38,3 C-34,34 34,34 38,3 C36,42 -36,42 -38,3Z" fill={c.b} stroke={LINE} strokeWidth={3} />
    {k > 0.72 && [-1, 1].map(d => <path key={d} d={`M${d * 24},27 v-9 M${d * 31},25 v-9 M${d * 17},28 v-9`} stroke={LINE} strokeWidth={8} strokeLinecap="round" />)}{k > 0.72 && [-1, 1].map(d => <path key={`h${d}`} d={`M${d * 24},27 v-9 M${d * 31},25 v-9 M${d * 17},28 v-9`} stroke={KID[Math.floor(R(`mc${i}`) * 4)][0]} strokeWidth={4.5} strokeLinecap="round" />)}
  </g>
);
const PClip: React.FC<{id: string}> = ({id}) => <clipPath id={id}><path d="M-60,-90 H60 V0 H36 A36,28 0 0 1 -36,0 H-60Z" /></clipPath>;
/** a whole tiny toad, about 110 wide, origin = body centre. kick 0..1 = legs stretched */
const Kid: React.FC<{x: number; y: number; s?: number; r?: number; i: number; f: number; kick?: number; look?: Pt; m?: Mo; flip?: boolean}> = ({x, y, s = 1, r = 0, i, f, kick = 0, look, m, flip}) => {
  const [b, sh] = KID[Math.floor(R(`mc${i}`) * 4)], L = (a: number, c: number) => a + (c - a) * kick;
  const limb = (d: string, w: number) => <><path d={d} stroke={LINE} strokeWidth={w + 7} /><path d={d} stroke={b} strokeWidth={w} /></>;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${flip ? -s : s} ${s})`} strokeLinecap="round" strokeLinejoin="round" fill="none">
      {[-1, 1].map(d => <g key={d}>{limb(`M${d * 24},30 Q${d * L(62, 44)},${L(24, 60)} ${d * L(46, 34)},${L(58, 98)} M${d * L(46, 34)},${L(58, 98)} l${d * 16},8 M${d * L(46, 34)},${L(58, 98)} l${d * 3},13`, 11)}{limb(`M${d * 26},14 Q${d * L(48, 62)},${L(30, 4)} ${d * L(46, 78)},${L(46, -22)}`, 9)}</g>)}
      <path d="M0,-6 C34,-6 40,20 34,38 C26,56 -26,56 -34,38 C-40,20 -34,-6 0,-6Z" fill={sh} stroke={LINE} strokeWidth={4.5} /><path d="M0,0 C26,0 32,18 27,33 C20,47 -20,47 -27,33 C-32,18 -26,0 0,0Z" fill={b} /><ellipse cy={30} rx={17} ry={13} fill="#fffbd6" opacity={0.8} />
      <g transform="translate(0 -12) scale(1.12)"><KidFace i={i} f={f} look={look} m={m} /></g>
    </g>
  );
};

// ---------- mother ----------
type Feel = 'worry' | 'happy' | 'wow' | 'tired' | 'wink';
const BigEye: React.FC<{x: number; y: number; r: number; d: 1 | -1; feel: Feel; look: Pt; blink: boolean; c: typeof S}> = ({x, y, r, d, feel, look, blink, c}) => {
  const u = uid(), shut = blink || feel === 'happy' || (feel === 'wink' && d === 1), k = r / 50;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} strokeLinecap="round">
      <defs><clipPath id={`e${u}`}><circle r={48} /></clipPath><radialGradient id={`i${u}`} cx="0.5" cy="0.65" r="0.6"><stop offset="0" stopColor="#ffe97a" /><stop offset="0.65" stopColor="#f5a623" /><stop offset="1" stopColor="#a3501a" /></radialGradient></defs>
      <Cel d="M-66,10 C-70,-44 -36,-68 0,-68 C36,-68 70,-44 66,10 C62,54 -62,54 -66,10Z" base={c.b} shade={c.s} rw={12} />
      {shut ? <path d={feel === 'happy' ? 'M-36,8 Q0,-40 36,8' : 'M-36,-4 Q0,26 36,-4'} stroke={LINE} strokeWidth={10} fill="none" /> : <>
        <circle r={49} fill={LINE} /><g clipPath={`url(#e${u})`}><circle r={45} fill="#fffdf2" /><g transform={`translate(${look[0] * 12} ${look[1] * 12})`}><circle r={feel === 'wow' ? 29 : 34} fill={`url(#i${u})`} stroke="#6b3214" strokeWidth={3} /><ellipse rx={feel === 'wow' ? 15 : 23} ry={feel === 'wow' ? 13 : 19} fill="#160810" /><circle cx={11} cy={-13} r={9} fill="#fff" /><circle cx={-10} cy={11} r={4.5} fill="#fff" opacity={0.85} /></g>
          {(feel === 'worry' || feel === 'tired') && <path d={feel === 'tired' ? 'M-60,-60 H60 V-6 Q0,4 -60,-6Z' : `M-60,-60 H60 V${d === 1 ? -14 : -34} L-60,${d === 1 ? -34 : -14}Z`} fill={c.s} stroke={LINE} strokeWidth={6} />}</g></>}
    </g>
  );
};
/** hand or foot: fingers with the little stars of the real animal */
const Star: React.FC<{x: number; y: number; r: number; s?: number; web?: boolean; c: typeof S}> = ({x, y, r, s = 1, web, c}) => {
  const A = web ? [-46, -16, 16, 46] : [-54, -20, 16, 50], L = web ? 78 : 62, P = A.map(a => [Math.sin(a * Math.PI / 180) * L, -Math.cos(a * Math.PI / 180) * L] as Pt), D = P.map(p => `M0,0 L${p}`).join('');
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} strokeLinecap="round" strokeLinejoin="round">
      {web && <path d={`M0,8 L${P[0]} Q${P[0][0] * 0.55 + P[1][0] * 0.45},${P[1][1] * 0.7} ${P[1]} Q0,${P[1][1] * 0.76} ${P[2]} Q${P[3][0] * 0.55 + P[2][0] * 0.45},${P[2][1] * 0.7} ${P[3]}Z`} fill={c.s} stroke={LINE} strokeWidth={5} />}
      <path d={D} stroke={LINE} strokeWidth={23} /><path d={D} stroke={c.b} strokeWidth={13} />
      {!web && P.map((p, i) => <path key={i} d={[0, 1, 2, 3, 4].map(q => { const a = (A[i] + (q - 2) * 42) * Math.PI / 180; return `M${p} l${Math.sin(a) * 15},${-Math.cos(a) * 15}`; }).join('')} stroke={LINE} strokeWidth={12} />)}{!web && P.map((p, i) => <path key={`l${i}`} d={[0, 1, 2, 3, 4].map(q => { const a = (A[i] + (q - 2) * 42) * Math.PI / 180; return `M${p} l${Math.sin(a) * 15},${-Math.cos(a) * 15}`; }).join('')} stroke={c.l} strokeWidth={6} />)}
      <circle r={19} fill={c.b} stroke={LINE} strokeWidth={5} /><circle r={15} fill={c.b} />
    </g>
  );
};
const grid = (rx: number, ry: number, w: number, h: number) => { const o: {i: number; x: number; y: number}[] = []; let i = 0; for (let j = -9; j <= 9; j++) for (let q = -9; q <= 9; q++) { const x = (q + (j & 1 ? 0.5 : 0)) * w, y = j * h; if ((x / rx) ** 2 + (y / ry) ** 2 < 1) o.push({i: i++, x, y}); } return o; };
const BACK = grid(368, 268, 86, 72);
const warts = (k: string, n: number, rx: number, ry: number, cx: number, cy: number) => Array.from({length: n}, (_, i) => { const a = R(`${k}a${i}`) * 6.28, q = 0.35 + 0.6 * R(`${k}q${i}`); return <g key={`${k}${i}`}><ellipse cx={cx + Math.cos(a) * rx * q} cy={cy + Math.sin(a) * ry * q} rx={9 + R(`${k}r${i}`) * 9} ry={7 + R(`${k}r${i}`) * 6} fill={i % 3 ? '#7a4232' : '#ffe0a4'} opacity={i % 3 ? 0.4 : 0.55} /></g>; });
/** front view; origin on the floor under the chin. about 1040 wide, 760 high. kid(i) = how far baby i is out, -1 = no pocket; egg(i) = egg size */
type TF = {x: number; y: number; s?: number; f: number; feel?: Feel; look?: Pt; klook?: Pt; km?: Mo; kid?: (i: number, p: Pt) => number; egg?: (i: number) => number; mouth?: 'flat' | 'smile' | 'o' | 'big'; papa?: boolean; arms?: [Pt, Pt]; tilt?: number; legs?: boolean; sweat?: boolean};
export const Toad: React.FC<TF> = ({x, y, s = 1, f, feel = 'worry', look = [0, 0], klook = [0, 0], km = 'smile', kid, egg, mouth = 'flat', papa, arms, tilt = 0, legs = true, sweat}) => {
  const u = uid(), c = papa ? PA : S, br = Math.sin(f * 0.12) * 5, bl = f % 96 > 91, A = arms || [[-372, -34], [372, -34]];
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
      <defs><PClip id={`p${u}`} /><radialGradient id={`b${u}`} cx="0.62" cy="0.22" r="0.85"><stop offset="0" stopColor={papa ? '#a5d884' : '#f7bd6c'} /><stop offset="0.55" stopColor={c.b} /><stop offset="1" stopColor={papa ? '#4d8257' : '#ad6640'} /></radialGradient></defs>
      {legs && !papa && <ellipse cy={8} rx={500} ry={40} fill="#06263a" opacity={0.4} />}
      {legs && [-1, 1].map(d => <g key={d}><Limb p={[[d * 300, -250], [d * 560, -330], [d * 440, -40]]} w={78} base={c.b} shade={c.s} /><Star x={d * 440} y={-32} r={d * 100} web c={c} s={0.95} /></g>)}
      <Cel d={`M0,${-762 - br} C250,${-770 - br} 440,-610 446,-420 C452,-220 300,-90 0,-90 C-300,-90 -452,-220 -446,-420 C-440,-610 -250,${-770 - br} 0,${-762 - br}Z`} base={`url(#b${u})`} shade={c.s} rw={26} dx={18} dy={-14} lw={7}>{warts('w', 34, 440, 320, 0, -430)}</Cel>
      <g transform={`translate(0 ${-br})`}>
        {kid && BACK.map(p => { const k = kid(p.i, [p.x, p.y]); return k < 0 ? null : <Pocket key={p.i} i={p.i} f={f} x={p.x} y={p.y - 440} s={1 - 0.12 * Math.abs(p.x) / 368} k={k} look={klook} m={km} clip={`p${u}`} c={c} />; })}
        {egg && BACK.map(p => { const k = egg(p.i); return k <= 0 ? null : <g key={p.i} transform={`translate(${p.x} ${p.y - 440}) scale(${k})`}><circle r={35} fill="#e0a02c" stroke={LINE} strokeWidth={4} /><circle cx={3} cy={-3} r={29} fill="#ffe27a" /><circle cx={2} cy={4} r={11} fill="#6e4a20" /><ellipse cx={11} cy={-15} rx={9} ry={6} fill="#fff" /></g>; })}
      </g>
      {/* head: a wide flat triangle */}
      <Cel d="M0,-322 C140,-326 250,-262 292,-168 C322,-98 214,-14 0,-14 C-214,-14 -322,-98 -292,-168 C-250,-262 -140,-326 0,-322Z" base={`url(#b${u})`} shade={c.s} rw={20} lw={7}>
        <path d="M-300,-108 Q0,-22 300,-108 V20 H-300Z" fill={c.l} opacity={0.85} /><path d="M-300,-108 Q0,-22 300,-108" fill="none" stroke={c.s} strokeWidth={5} opacity={0.5} />{warts('h', 14, 260, 90, 0, -210)}
        {[-1, 1].map(d => <ellipse key={d} cx={d * 200} cy={-128} rx={40} ry={24} fill="#ff7a5e" opacity={0.55} />)}
      </Cel>
      <path d="M-26,-232 q-8,-12 4,-16 M26,-232 q8,-12 -4,-16" stroke={LINE} strokeWidth={9} fill="none" />
      {mouth === 'smile' ? <path d="M-176,-132 Q0,-44 176,-132 M-190,-142 l18,14 M190,-142 l-18,14" stroke={LINE} strokeWidth={10} fill="none" /> : mouth === 'flat' ? <path d="M-150,-104 Q-80,-124 0,-106 Q80,-88 150,-112" stroke={LINE} strokeWidth={10} fill="none" />
        : <path d={mouth === 'big' ? 'M-150,-148 Q0,-122 150,-148 Q130,-38 0,-38 Q-130,-38 -150,-148Z' : 'M-58,-132 Q0,-152 58,-132 Q66,-50 0,-48 Q-66,-50 -58,-132Z'} fill="#7c1f2e" stroke={LINE} strokeWidth={9} />}
      {papa && <path d="M0,-170 C-34,-200 -110,-190 -140,-150 C-100,-160 -50,-140 0,-152 C50,-140 100,-160 140,-150 C110,-190 34,-200 0,-170Z" fill="#3a2430" stroke={LINE} strokeWidth={6} />}
      {([-1, 1] as const).map(d => <BigEye key={d} x={d * 172} y={-300} r={62} d={d} feel={feel} look={look} blink={bl} c={c} />)}
      {(sweat || feel === 'worry') && <path d="M-268,-330 q-24,40 0,50 q24,-10 0,-50Z" transform={`translate(0 ${(f % 40) * 0.8})`} fill="#c8efff" stroke="#4a90c0" strokeWidth={5} />}
      {([-1, 1] as const).map((d, i) => <g key={d}><Limb p={[[d * 262, -150], [(d * 300 + A[i][0]) / 2 + d * 70, (A[i][1] - 150) / 2 - 10], A[i]]} w={62} base={c.b} shade={c.s} /><Star x={A[i][0]} y={A[i][1]} r={arms ? d * 20 : d * 150} c={c} /></g>)}
    </g>
  );
};
/** seen from above, swimming towards the top; origin = middle of the back. about 860 wide, 1000 long */
const ToadTop: React.FC<{x: number; y: number; s?: number; r?: number; f: number; kick: number; kid: (i: number) => number; look?: Pt}> = ({x, y, s = 1, r = 0, f, kick, kid, look = [0, -0.6]}) => {
  const u = uid(), L = (a: number, b: number) => a + (b - a) * kick;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
      <defs><PClip id={`p${u}`} /><radialGradient id={`b${u}`} cx="0.6" cy="0.35" r="0.75"><stop offset="0" stopColor="#f7bd6c" /><stop offset="0.6" stopColor={S.b} /><stop offset="1" stopColor="#ad6640" /></radialGradient></defs>
      {[-1, 1].map(d => <g key={d}><Limb p={[[d * 190, 240], [d * L(440, 300), L(250, 400)], [d * L(330, 210), L(430, 560)]]} w={80} base={S.b} shade={S.s} /><Star x={d * L(330, 210)} y={L(430, 560)} r={d * L(130, 170)} web c={S} s={1.15} /><Limb p={[[d * 210, -150], [d * 340, L(-160, -250)], [d * L(360, 300), L(-280, -390)]]} w={56} base={S.b} shade={S.s} /><Star x={d * L(360, 300)} y={L(-280, -390)} r={d * 14} c={S} s={0.95} /></g>)}
      <Cel d="M0,-440 C70,-432 150,-350 196,-236 C370,-150 372,190 206,312 C110,376 -110,376 -206,312 C-372,190 -370,-150 -196,-236 C-150,-350 -70,-432 0,-440Z" base={`url(#b${u})`} shade={S.s} rw={24} lw={7} dx={16} dy={-12}>{warts('t', 30, 300, 330, 0, 40)}<path d="M-14,-420 q-4,-8 4,-12 M14,-420 q4,-8 -4,-12" stroke={LINE} strokeWidth={7} fill="none" /></Cel>
      {BACK.filter(p => Math.abs(p.x) < 262 && ((p.x / 285) ** 2 + (p.y / 250) ** 2) < 1).map(p => <Pocket key={p.i} i={p.i} f={f} x={p.x} y={p.y + 50} s={0.98} k={kid(p.i)} look={look} clip={`p${u}`} />)}
      {([-1, 1] as const).map(d => <BigEye key={d} x={d * 96} y={-300} r={46} d={d} feel="tired" look={look} blink={f % 80 > 75} c={S} />)}
    </g>
  );
};

// ---------- under water ----------
const Bubbles: React.FC<{f: number; n?: number; k?: string; box?: [number, number, number, number]}> = ({f, n = 16, k = 'bu', box: [X, Y, W, H] = [40, 700, 1000, 1150]}) => <g>{Array.from({length: n}, (_, i) => { const r = 7 + R(`${k}r${i}`) * 17, p = (R(`${k}p${i}`) + f * (0.0028 + R(`${k}v${i}`) * 0.003)) % 1, x = X + R(`${k}x${i}`) * W + Math.sin(f * 0.06 + i) * 16, y = Y + H * (1 - p); return <g key={i} opacity={Math.min(1, p * 8, (1 - p) * 6)}><circle cx={x} cy={y} r={r} fill="#dffaff" fillOpacity={0.22} stroke="#e8fcff" strokeWidth={3.5} /><circle cx={x + r * 0.35} cy={y - r * 0.38} r={r * 0.22} fill="#fff" /></g>; })}</g>;
const Weed: React.FC<{x: number; y: number; h: number; f: number; c: string; hi: string; k: number}> = ({x, y, h, f, c, hi, k}) => {
  const n = Math.round(h / 62), P = Array.from({length: n + 1}, (_, i) => [x + Math.sin(f * 0.045 + k + i * 0.5) * i * 5, y - i * 62] as Pt);
  return <g><path d={'M' + P.map(p => p.join(',')).join(' L')} stroke={c} strokeWidth={13} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    {P.slice(1).map(([a, b], i) => <g key={i} transform={`translate(${a} ${b})`}>{[-1, 1].map(d => <g key={d}><path d={`M0,0 C${d * 26},-50 ${d * 70},-56 ${d * 96},-38 C${d * 78},-6 ${d * 34},10 0,0Z`} fill={c} stroke={LINE} strokeWidth={3} strokeOpacity={0.45} /><path d={`M${d * 8},-6 Q${d * 44},-42 ${d * 86},-38`} stroke={hi} strokeWidth={5} fill="none" opacity={0.75} /></g>)}</g>)}</g>;
};
const TONE = {day: ['#8ff0e2', '#2fb6c9', '#1575a8', '#0d3f78'], deep: ['#63d6d8', '#1f8fbd', '#1b559c', '#1a2c70'], dawn: ['#fff0a6', '#6fd9b8', '#1f9dae', '#12598a']};
const Pond: React.FC<{f: number; t?: keyof typeof TONE; floor?: number; weeds?: boolean; children?: React.ReactNode}> = ({f, t = 'day', floor = 1500, weeds = true, children}) => {
  const u = uid(), c = TONE[t];
  return (
    <g>
      <defs><linearGradient id={`w${u}`} x1="0" y1="0" x2="0" y2="1">{c.map((q, i) => <stop key={i} offset={[0, 0.3, 0.66, 1][i]} stopColor={q} />)}</linearGradient><linearGradient id={`r${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffbd0" stopOpacity={0.55} /><stop offset="1" stopColor="#fffbd0" stopOpacity={0} /></linearGradient>
        <linearGradient id={`s${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8cf8a" /><stop offset="0.35" stopColor="#b48f62" /><stop offset="1" stopColor="#4a3d5c" /></linearGradient><radialGradient id={`g${u}`}><stop offset="0" stopColor="#fff6c0" stopOpacity={0.55} /><stop offset="1" stopColor="#fff6c0" stopOpacity={0} /></radialGradient></defs>
      <rect width={1080} height={1920} fill={`url(#w${u})`} />
      {[[80, 300, -40, 260], [330, 460, 250, 620], [560, 760, 620, 1010], [880, 1010, 1040, 1420]].map(([a, b, d, e], i) => <path key={i} d={`M${a},-10 H${b} L${e},1500 H${d}Z`} fill={`url(#r${u})`} opacity={0.5 + 0.4 * Math.sin(f * 0.04 + i * 1.7)} />)}
      {/* lily pads on the surface, seen from below */}
      {[[60, 40, 190], [420, -10, 230], [830, 36, 210], [1070, 120, 130], [250, 150, 90]].map(([x, y, r], i) => <g key={i} transform={`translate(${x + Math.sin(f * 0.03 + i) * 6} ${y})`}><path d={`M${r * 0.1},${r * 0.1} C${20},${220} ${-30 + i * 14},${330} ${-10 + i * 9},${420 + i * 50}`} stroke="#2c7f5a" strokeWidth={8} fill="none" opacity={0.6} /><ellipse rx={r} ry={r * 0.36} fill="#1d6b50" /><ellipse cx={-6} cy={-7} rx={r * 0.93} ry={r * 0.29} fill="#46b06a" /><path d={[-0.7, -0.35, 0, 0.35, 0.7].map(q => `M0,-6 L${q * r * 0.9},${(1 - q * q) * r * 0.24}`).join('')} stroke="#8fe08a" strokeWidth={5} opacity={0.6} /></g>)}
      {/* far plants */}
      <path d={leaves('pf1', 60, floor - 130, 230, 230, 60, 120, 0.1) + leaves('pf2', 1010, floor - 150, 240, 260, 64, 120, 0.1)} fill={c[2]} opacity={0.65} /><path d={leaves('pf3', 520, floor - 50, 420, 110, 60, 90, 0.1)} fill={c[2]} opacity={0.4} />
      <path d={`M-20,${floor + 10} C220,${floor - 34} 460,${floor + 26} 700,${floor - 8} C860,${floor - 26} 980,${floor + 12} 1100,${floor - 6} V1940 H-20Z`} fill={`url(#s${u})`} stroke={LINE} strokeOpacity={0.35} strokeWidth={5} />
      <ellipse cx={560} cy={floor + 170} rx={560} ry={130} fill={`url(#g${u})`} />
      {Array.from({length: 26}, (_, i) => { const y = floor + 40 + R(`sy${i}`) * 360, q = 0.6 + (y - floor) / 300; return <g key={i} transform={`translate(${R(`sx${i}`) * 1080} ${y}) scale(${q})`}><ellipse rx={20 + R(`sr${i}`) * 16} ry={11 + R(`sr${i}`) * 7} cy={4} fill="#3a2d50" opacity={0.6} /><ellipse rx={20 + R(`sr${i}`) * 16} ry={11 + R(`sr${i}`) * 7} fill={['#c9b48e', '#9d8fa8', '#e2c787'][i % 3]} /><ellipse cx={5} cy={-4} rx={9} ry={4} fill="#fff" opacity={0.5} /></g>; })}
      {weeds && <><Weed x={44} y={floor + 60} h={560} f={f} c="#2f9d63" hi="#b6f08a" k={0} /><Weed x={150} y={floor + 20} h={330} f={f} c="#23806a" hi="#8fe0a0" k={2} /><Weed x={1040} y={floor + 70} h={620} f={f} c="#2f9d63" hi="#b6f08a" k={1} /><Weed x={940} y={floor + 16} h={300} f={f} c="#23806a" hi="#8fe0a0" k={3} /></>}
      {children}
    </g>
  );
};
const Near: React.FC<{f: number}> = ({f}) => <g fill="#07304e" opacity={0.9} style={{filter: 'blur(5px)'}} transform={`translate(${Math.sin(f * 0.05) * 8} 0)`}><path d={leaves('nr1', -30, 1945, 170, 80, 14, 170, 0.2) + leaves('nr2', 1110, 1945, 170, 80, 14, 170, 0.2)} /></g>;

// 1 hook: a worried mother, and something moves in every pocket of her back
const Hook: React.FC<V> = ({f, sc}) => {
  const h = at(sc, 'हिल', 1, 34), a = ip(f, [h - 4, h + 6], [0, 1], io);
  return <Svg><Cam x={shake(f, h, 8, 20)} z={1 + f * 0.0005} cy={1300}><Pond f={f} floor={1480}><Toad x={540} y={1735} s={0.98} f={f} feel="wow" sweat look={[0.1, -0.9]} mouth="flat" km="o" klook={[Math.sin(f * 0.09) * 0.8, 0.2]} kid={i => 0.52 + (0.1 + 0.22 * a) * Math.sin(f * 0.3 + i * 2.1)} /></Pond><Bubbles f={f} /></Cam><Near f={f} /></Svg>;
};
// 2 not spots, babies: all heads pop out
const Pop: React.FC<V> = ({f, sc}) => {
  const b = at(sc, 'बच्चे', 1, 30) - 4, n = at(sc, 'सौ', 1, 80) - 4, d2 = at(sc, 'खाल', 1, 130) - 4, dk = ip(f, [d2, d2 + 8], [0, 1], io) - ip(f, [d2 + 20, d2 + 28], [0, 1], out);
  return <Svg><Cam x={shake(f, b, 14)} cy={1300}><Pond f={f} t="dawn" floor={1480}><circle cx={540} cy={1240} r={620} fill="#fff6b0" opacity={0.25 * ip(f, [b, b + 6], [0, 1])} /><Toad x={540} y={1735} s={0.98} f={f} feel={f > d2 && f < d2 + 26 ? 'wow' : f > b ? 'happy' : 'wow'} look={[0, -0.8]} mouth="smile" km="smile" klook={[0, 0.2]} kid={(i, p) => { const d = b + (Math.hypot(p[0], p[1]) / 380) * 9; const w = f > n && f < d2 ? Math.max(0, Math.sin((f - n) * 0.3 - (p[0] + 368) * 0.0075)) * 0.34 : 0; return 0.46 + 0.58 * ip(f, [d, d + 7], [0, 1], out) * (1 - 0.95 * dk) + w; }} /></Pond><Bubbles f={f} k="b2" n={22} /></Cam><Near f={f} /></Svg>;
};
// 3 papa sticks the eggs on her back
const Papa: React.FC<V> = ({f, sc}) => {
  const p = at(sc, 'पापा', 1, 50), g = at(sc, 'चिपका', 1, 90), n = ip(f, [p - 6, g + 14], [6, BACK.length]), sw = Math.sin(f * 0.16) * 12;
  return <Svg><Pond f={f} t="day" floor={1500}><Toad x={540} y={1770} s={0.8} f={f} feel="wow" look={[0, -1]} mouth="smile" egg={i => ip(n, [i, i + 1.5], [0, 1], out)} />
    {[0, 1, 2].map(i => { const q = ((f * 0.045 + i / 3) % 1), x = 350 + i * 190; return <g key={i} transform={`translate(${x + sw} ${1050 + q * 170}) scale(0.95)`} opacity={Math.min(1, (1 - q) * 5)}><circle r={33} fill="#e0a02c" stroke={LINE} strokeWidth={4} /><circle cx={3} cy={-3} r={27} fill="#ffe27a" /><circle cx={2} cy={4} r={10} fill="#6e4a20" /><ellipse cx={10} cy={-14} rx={8} ry={5} fill="#fff" /></g>; })}
    <Toad x={540 + sw} y={1010 + Math.sin(f * 0.1) * 10} s={0.5} f={f + 30} papa feel="happy" mouth="smile" legs arms={[[-330, 20], [330, 20]]} /></Pond><Bubbles f={f} k="b3" /><Near f={f} /></Svg>;
};
// 4 the skin closes: a bubble shows the rooms inside
const Rooms: React.FC<V> = ({f, sc}) => {
  const u = uid(), h = at(sc, 'हर', 1, 60), e = at(sc, 'खाल', 1, 26) - 8, z0 = ip(f, [h - 8, h + 6], [0, 1], io), cv = (y: number) => ip(f, [e + (y + 268) * 0.045, e + 9 + (y + 268) * 0.045], [0, 1], io), k = ip(f, [h + 1, h + 12], [0, 1], out), z = Math.max(k, f < 4 ? 0 : 0.001), c = [[-250, -170], [0, -170], [250, -170], [-250, 40], [0, 40], [250, 40], [-125, 236], [125, 236]] as Pt[];
  return <Svg><Pond f={f} t="deep" floor={1560}><Toad x={540} y={1735 + 65 * z0} s={0.96 - 0.46 * z0} f={f} feel={f < h - 6 ? 'wow' : 'happy'} look={[Math.sin(f * 0.12) * 0.6, -0.9]} mouth="smile" kid={(_, p) => cv(p[1]) > 0.55 ? 0 : -1} egg={i => { const c0 = cv(BACK[i].y); return c0 > 0.55 ? 0 : 1 - c0 * 0.5; }} />
    <g opacity={k > 0 ? 1 : 0}><path d="M560,1470 L430,1330 L690,1330Z" fill="#fff8e4" stroke={LINE} strokeWidth={8} strokeLinejoin="round" /><g transform={`translate(540 1000) scale(${z})`}>
      <defs><clipPath id={`c${u}`}><circle r={392} /></clipPath><radialGradient id={`g${u}`}><stop offset="0" stopColor="#ffb277" /><stop offset="1" stopColor="#b8544c" /></radialGradient><radialGradient id={`l${u}`} cx="0.5" cy="0.3" r="0.8"><stop offset="0" stopColor="#ffe9a8" /><stop offset="1" stopColor="#e07a4e" /></radialGradient></defs>
      <circle r={420} fill={LINE} /><circle r={412} fill="#fff8e4" /><g clipPath={`url(#c${u})`}><rect x={-400} y={-400} width={800} height={800} fill={`url(#g${u})`} />
        <path d="M-400,-400 H400 V-318 Q320,-286 240,-314 T80,-314 T-80,-314 T-240,-314 T-400,-314Z" fill={S.b} stroke={LINE} strokeWidth={8} /><path d="M-400,-372 Q0,-340 400,-372" stroke={S.l} strokeWidth={14} fill="none" opacity={0.8} />
        {c.map(([x, y], i) => <g key={i} transform={`translate(${x * 0.9} ${y * 0.93 + 6}) scale(${0.9 * ip(f, [h + 7 + i * 3, h + 15 + i * 3], [0, 1], out)})`}><path d="M-104,-50 Q-104,-96 0,-96 Q104,-96 104,-50 V56 Q104,96 0,96 Q-104,96 -104,56Z" fill={`url(#l${u})`} stroke="#7c2f3c" strokeWidth={10} />
          <circle cy={-78} r={20} fill="#fff8e4" stroke={LINE} strokeWidth={4} /><text y={-68} textAnchor="middle" fontSize={30} fontWeight={800} fontFamily={TITLE_FONT} fill={LINE}>{i + 1}</text>
          <g transform={i === 4 ? 'translate(0 22) rotate(180) scale(1.25)' : `translate(0 ${20 + Math.sin(f * 0.1 + i) * 3}) scale(1.25)`}><KidFace i={i * 3 + 1} f={f + i * 13} m={i % 3 === 0 ? 'sleep' : i === 5 ? 'o' : 'smile'} look={[i % 2 ? 0.6 : -0.6, 0]} /></g>
          {i % 3 === 0 && <><path d="M-96,40 Q0,14 96,40 V60 Q96,92 0,92 Q-96,92 -96,60Z" fill={['#5fb6ff', '#ff7aa8', '#8f7bff'][(i / 3) % 3]} stroke={LINE} strokeWidth={5} /><path d="M-94,54 Q0,28 94,54" stroke="#fff" strokeWidth={8} fill="none" /><g transform={`translate(${56 + Math.sin(f * 0.1) * 4} ${-34 - (f % 40) * 0.5})`} fill="none" stroke="#fff" strokeWidth={6} strokeLinejoin="round"><path d="M0,0 h16 l-16,18 h16" /><path d="M20,-26 h12 l-12,14 h12" strokeWidth={5} /></g></>}</g>)}</g></g></g></Pond><Bubbles f={f} k="b4" n={9} /><Near f={f} /></Svg>;
};
// 5 months of swimming with everybody on board
const Swim: React.FC<V> = ({f}) => {
  const c = Math.sin(f * 0.2), k = (c + 1) / 2, y = 1270 - k * 34;
  return <Svg><Pond f={f} t="deep" floor={1720} weeds={false}><Weed x={40} y={1790} h={620} f={f} c="#2f9d63" hi="#b6f08a" k={0} /><Weed x={1046} y={1790} h={500} f={f} c="#2f9d63" hi="#b6f08a" k={1} />
    <ToadTop x={540} y={y} s={0.98} r={Math.sin(f * 0.07) * 4} f={f} kick={k} kid={i => 0.62 + 0.4 * Math.sin(f * 0.09 + i * 1.7)} look={[Math.sin(f * 0.08) * 0.7, -0.5]} /></Pond><Bubbles f={f} k="b5" n={20} /><Near f={f} /></Svg>;
};
// 6 everybody jumps out
const JUMP = BACK.filter(p => p.y < 60).map((p, i) => ({...p, a: Math.atan2(p.y - 330, p.x * 1.5), v: 0.62 + 0.38 * R(`jv${i}`), w: R(`jw${i}`)}));
const Out: React.FC<V> = ({f, sc}) => {
  const b = at(sc, 'सारे', 1, 34) - 3, b2 = at(sc, 'कूद', 1, 98) - 6;
  return <Svg><Cam x={shake(f, b, 14)} cy={1300}><Pond f={f} t="dawn" floor={1500}><Toad x={540} y={1770} s={0.76} f={f} feel="wow" look={[0, -1]} mouth="big" kid={i => (JUMP.some(j => j.i === i && j.i % 2 === 0) ? 1 - ip(f, [b, b + 5], [0, 1]) : JUMP.some(j => j.i === i) ? 0.95 - ip(f, [b2, b2 + 5], [0, 0.95]) : 0.95)} km="o" />
    {JUMP.filter(j => j.i % 2 === 1).map((p, n) => { const t = ip(f, [b2 + p.w * 9, b2 + 34 + p.w * 9], [0, 1], Easing.in(Easing.quad)), X = 540 + p.x * 0.76, Y = 1435 + p.y * 0.76, a = -2.75 + (n * 7 % 17) * 0.146; return t <= 0 || t >= 1 ? null : <Kid key={`o${p.i}`} i={p.i} f={f} x={X + Math.cos(a) * 1150 * t} y={Y + Math.sin(a) * 1650 * t - 40 * Math.sin(Math.PI * t)} s={0.55 + 0.75 * t} r={a * 57.3 + 90} kick={(Math.sin(f * 0.6 + n * 2) + 1) / 2} />; })}
    {JUMP.filter(j => j.i % 2 === 0).map((p, n) => { const t = ip(f, [b + p.w * 10, b + 26 + p.w * 10], [0, 1], Easing.out(Easing.cubic)), X = 540 + p.x * 0.76, Y = 1435 + p.y * 0.76, tx = 540 + (((n * 5) % 7) - 3) * 132, ty = 800 + (n % 4) * 118 + (n % 3) * 16; return t <= 0 ? null : <Kid key={p.i} i={p.i} f={f} x={X + (tx - X) * t} y={Y + (ty - Y) * t - Math.sin(Math.PI * t) * 60 + Math.sin(f * 0.12 + n) * 8 * t} s={0.55 + 0.42 * t} r={(p.w - 0.5) * 70 + Math.sin(f * 0.1 + n) * 8} kick={(Math.sin(f * 0.3 + n * 2) + 1) / 2} />; })}</Pond><Bubbles f={f} k="b6" n={26} /></Cam><Near f={f} /></Svg>;
};
// 7 "not convinced? look again": the family looks at the viewer, one last baby peeps out and leads back to the hook
const Again: React.FC<V> = ({f, sc}) => {
  const d = at(sc, 'दोबारा', 1, 80), y0 = at(sc, 'यकीन', 1, 55) - 4, q = ip(f, [y0, y0 + 8], [0, 1], out), k = ip(f, [d - 4, d + 6], [0, 1], out);
  return <Svg><Pond f={f} floor={1500}><Toad x={540} y={1735} s={0.92} f={f} feel={f > d - 6 ? 'wink' : f > y0 ? 'wow' : 'happy'} mouth="smile" tilt={5 * q * (1 - k)} look={[0, 0]} kid={(i, p) => Math.abs(p[0]) < 50 && p[1] < -60 && p[1] > -120 ? k * 1.05 : 0.52 * k * (0.8 + 0.2 * Math.sin(f * 0.3 + i * 2.1))} km="smile" />
    {[[150, 1650, 1.25, 3], [930, 1660, 1.3, 8], [260, 1790, 1.35, 12], [830, 1800, 1.3, 17]].map(([x, y, s, i]) => <Kid key={i} x={x} y={y - Math.abs(Math.sin(f * 0.15 + i)) * 62} kick={Math.abs(Math.sin(f * 0.15 + i))} s={s} i={i} f={f} look={[x < 540 ? 0.5 : -0.5, -0.5]} />)}</Pond><Bubbles f={f} k="b7" /><Near f={f} /></Svg>;
};
export const MENDHAK_VISUALS: Record<string, React.FC<V>> = {mp_hook: Hook, mp_pop: Pop, mp_papa: Papa, mp_rooms: Rooms, mp_swim: Swim, mp_out: Out, mp_again: Again};
