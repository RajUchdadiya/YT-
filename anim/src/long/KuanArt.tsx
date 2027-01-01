import React from 'react';
import {random} from 'remotion';
import {Cel, LINE, Person, PersonP, Pt, RIM} from '../parts/GaonArt';
import {Glow} from './HaveliArt';
import {Kuan} from './ChhatArt';

// Art for "Kuen Ka Bhoot Laddoo Kyun Maangta Hai?" (kuan_kaun_hi, gaon long video 2, 2027-01-01), on top of the Gaon kit.
// Hill myna facts shown: glossy black with a purple sheen, orange bill with a yellow tip, bare yellow skin from the eye to the nape, white wing patch, yellow legs.
const R = (k: string) => random(k);
const T = (x: number, y: number, s = 1, r = 0, fx = 1) => `translate(${x} ${y}) rotate(${r}) scale(${s * fx} ${s})`;
const MB = {b: '#3b3268', s: '#15102c', h: '#7c6fe0', g: '#3fb9a4'};

// ---------- pahadi maina, side view facing right, about 340 high, origin = feet ----------
// open = beak 0..1, wing 0 = folded .. 1 = stretched up (shows the straight-cut long feathers), feel: shy (shaking, small) | bold
export type MainaP = {x: number; y: number; s?: number; f?: number; flip?: boolean; open?: number; wing?: number; blink?: number; look?: Pt; feel?: 'shy' | 'bold' | 'calm'; tilt?: number; cut?: boolean; beak?: React.ReactNode; legs?: boolean};
export const Maina: React.FC<MainaP> = ({x, y, s = 1, f = 0, flip, open = 0, wing = 0, blink = 0, look = [0.3, 0], feel = 'calm', tilt = 0, cut = true, beak, legs = true}) => {
  const j = feel === 'shy' ? Math.sin(f * 1.7) * 3 : 0, br = Math.sin(f * 0.14) * 2.5, big = feel === 'shy' ? 1.12 : 1;
  const q = Array.from({length: 7}, (_, i) => i);
  return <g transform={T(x + j, y, s, 0, flip ? -1 : 1)} strokeLinejoin="round" strokeLinecap="round">
    {legs && <><ellipse cx={0} cy={4} rx={120} ry={13} fill="#0a1024" opacity={0.35} /><path d="M-8,-56 L-14,-6 M34,-52 L38,-6 M-14,-4 h34 M-14,-4 l-20,2 M38,-4 h34 M38,-4 l-20,2" stroke={LINE} strokeWidth={19} /><path d="M-8,-56 L-14,-6 M34,-52 L38,-6 M-14,-4 h34 M-14,-4 l-20,2 M38,-4 h34 M38,-4 l-20,2" stroke="#ffc02e" strokeWidth={10} /></>}
    <Cel d="M-70,-120 L-226,-52 C-232,-38 -224,-24 -210,-20 L-52,-52Z" base={MB.b} shade={MB.s} rim={MB.h} rw={12}><path d="M-210,-38 L-74,-84" stroke={MB.h} strokeWidth={5} opacity={0.6} /></Cel>
    <Cel d={`M30,${-250 - br} C92,-246 128,-190 120,-126 C112,-66 62,-36 6,-36 C-56,-36 -98,-70 -98,-112 C-90,-180 -40,-240 30,${-250 - br}Z`} base={MB.b} shade={MB.s} rim={MB.h} rw={18}><path d="M62,-196 q20,14 24,40 M72,-150 q18,16 12,46 M44,-112 q20,14 14,40 M30,-168 q20,14 18,36" stroke={MB.h} strokeWidth={6} fill="none" opacity={0.55} /><path d="M92,-210 C118,-170 116,-110 88,-76" stroke={MB.g} strokeWidth={12} fill="none" opacity={0.35} /></Cel>
    {wing < 0.05 ? <Cel d="M-22,-196 C34,-188 60,-138 34,-96 C2,-58 -84,-58 -158,-64 C-128,-106 -82,-184 -22,-196Z" base="#2c2552" shade={MB.s} rim={MB.h} rw={13}><path d="M-120,-70 C-70,-76 -10,-84 22,-118 M-100,-98 C-60,-98 -16,-106 12,-138" stroke={MB.h} strokeWidth={5} fill="none" opacity={0.5} /><path d="M-96,-52 L-62,-92 L-18,-92 L-50,-52Z" fill="#fdfbff" /></Cel>
      : <g transform={`translate(-10 -176) rotate(${24 - wing * 46 + Math.sin(f * 0.9) * (feel === 'bold' ? 8 : 0)}) scale(${0.7 + wing * 0.5})`}>
        {/* long feathers: cut straight across */}
        {q.map(i => { const a = -62 + i * 15, l = cut ? 150 : 236 - i * 8; return <g key={i} transform={`rotate(${a})`}><Cel d={cut ? `M-16,-40 L-20,${-l} L20,${-l - 6} L16,-40Z` : `M-16,-40 C-26,${-l * 0.6} -18,${-l} 0,${-l - 14} C18,${-l} 26,${-l * 0.6} 16,-40Z`} base="#2c2552" shade={MB.s} rim={MB.h} lw={4.5} rw={8} dx={6}>{<path d={`M-24,-96 h48 v34 h-48Z`} fill="#fdfbff" />}</Cel><path d={`M0,-46 V${-l + 4}`} stroke="#8f86d8" strokeWidth={4} /></g>; })}
        <Cel d="M-64,-10 C-70,-66 -34,-96 6,-96 C50,-96 76,-60 66,-10 C40,30 -40,30 -64,-10Z" base={MB.b} shade={MB.s} rim={MB.h} rw={12} /></g>}
    <g transform={`translate(54 ${-262 - br}) rotate(${tilt})`}>
      {/* lower beak swings open */}
      <g transform={`rotate(${open * 24} 60 16)`}><Cel d="M54,8 C92,8 124,14 140,26 C112,40 78,40 54,30Z" base="#f08a24" shade="#b4521c" rim="#ffe08a" lw={4.5} rw={7} /></g>
      {open > 0.15 && <path d={`M58,12 L124,${14 + open * 20} L70,${24 + open * 8}Z`} fill="#8a2438" />}
      <Cel d="M0,-88 C52,-90 88,-54 88,-8 C88,44 48,72 2,72 C-48,72 -82,40 -82,-8 C-82,-54 -48,-86 0,-88Z" base={MB.b} shade={MB.s} rim={MB.h} rw={16}><path d="M-44,-62 C-10,-84 34,-78 58,-50" stroke={MB.h} strokeWidth={9} fill="none" opacity={0.6} /><path d="M-60,34 C-30,62 20,66 50,48" stroke={MB.g} strokeWidth={9} fill="none" opacity={0.4} /></Cel>
      <Cel d="M62,-26 C106,-36 148,-10 166,20 C136,10 96,10 58,16 C50,0 52,-16 62,-26Z" base="#ff9a2e" shade="#c85e1e" rim="#fff0b0" lw={5} rw={8}><path d="M132,-20 L170,-10 L176,30 L138,20Z" fill="#ffd94a" /></Cel><path d="M84,-8 l12,2" stroke={LINE} strokeWidth={5} />
      {/* bare yellow skin: a patch under the eye and a flap at the nape */}
      <Cel d="M14,30 C34,24 54,26 58,36 C52,54 26,60 10,50 C4,44 6,34 14,30Z" base="#ffd23a" shade="#d8921e" rim="#fff6b0" lw={4.5} rw={6} />
      <Cel d="M-8,26 C-36,10 -62,0 -84,8 C-104,18 -104,44 -88,52 C-72,56 -66,42 -56,38 C-38,36 -20,40 -8,38Z" base="#ffd23a" shade="#d8921e" rim="#fff6b0" lw={4.5} rw={7} />
      {blink > 0.6 ? <path d="M4,-12 q24,20 48,0" stroke="#ffe9b8" strokeWidth={8} fill="none" /> : <g transform={`translate(28 -12) scale(${big})`}><ellipse rx={29} ry={30} fill="#fffdf6" stroke={LINE} strokeWidth={5} /><ellipse cx={look[0] * 8} cy={look[1] * 8} rx={20} ry={22} fill="#6e3a1e" /><ellipse cx={look[0] * 9} cy={look[1] * 9} rx={12} ry={14} fill="#160810" /><circle cx={7 + look[0] * 6} cy={-9 + look[1] * 6} r={7} fill="#fff" /><circle cx={-7 + look[0] * 6} cy={9} r={3.5} fill="#fff" opacity={0.9} />{feel === 'bold' && <path d="M-32,-30 L26,-20" stroke={LINE} strokeWidth={11} />}</g>}
      {beak && <g transform="translate(140 24)">{beak}</g>}</g></g>;
};
// two eyes in the dark mouth of the well, about 110 wide
export const Aankhein: React.FC<{x: number; y: number; s?: number; blink?: number; look?: Pt}> = ({x, y, s = 1, blink = 0, look = [0, 0]}) => <g transform={T(x, y, s)}><Glow x={0} y={0} r={190} c="#ffe27a" o={0.5} />{blink > 0.6 ? null : [-1, 1].map(d => <g key={d} transform={`translate(${d * 38} 0)`}><ellipse rx={25} ry={23} fill="#fff06a" /><ellipse cx={look[0] * 8} cy={look[1] * 7} rx={10} ry={15} fill="#160810" /><circle cx={4 + look[0] * 7} cy={-8} r={6} fill="#fff" /></g>)}</g>;

// ---------- the well with its wooden frame (front: drawn over the stones, e.g. a garland) ----------
export const KuanSet: React.FC<{x: number; y: number; s?: number; back?: React.ReactNode; children?: React.ReactNode; rope?: boolean}> = ({x, y, s = 1, back, children, rope = true}) => { const P = 'M-392,60 V-480 M392,60 V-480', B = 'M-450,-462 H450'; return <g transform={T(x, y, s)} strokeLinecap="round" strokeLinejoin="round">{back}
  <path d={P} stroke={LINE} strokeWidth={44} /><path d={P} stroke="#8a5a44" strokeWidth={31} /><path d="M-400,40 V-470 M384,40 V-470" stroke="#c48a66" strokeWidth={6} opacity={0.7} /><path d={B} stroke={LINE} strokeWidth={42} /><path d={B} stroke="#a8704e" strokeWidth={29} /><path d="M-440,-470 H440" stroke="#e0a87c" strokeWidth={6} opacity={0.7} />
  <circle cx={0} cy={-418} r={42} fill="#5e4a58" stroke={LINE} strokeWidth={7} /><circle cx={0} cy={-418} r={15} fill="#a8704e" stroke={LINE} strokeWidth={5} />{rope && <path d="M38,-420 C44,-360 30,-310 40,-262 l-14,24 M40,-262 l2,30 M40,-262 l17,22" stroke="#e0c08a" strokeWidth={9} fill="none" />}
  <Kuan x={0} y={0}>{children}</Kuan></g>; };
// peepal tree trunk and crown come from Foliage in the scenes

// ---------- bald mukhiya ----------
const SK = {b: '#f0b483', s: '#c67a5c'};
export const ganja = (f = 0) => <g strokeLinecap="round" strokeLinejoin="round"><path d="M-100,14 C-122,-72 -82,-130 0,-130 C82,-130 122,-72 100,14 L90,-18 C60,-58 -60,-58 -90,-18Z" fill={SK.b} /><path d="M-94,-30 C-96,-90 -56,-120 -8,-122" stroke={SK.s} strokeWidth={13} fill="none" opacity={0.65} /><path d="M-101,10 C-122,-72 -82,-130 0,-130 C82,-130 122,-72 101,10" stroke={LINE} strokeWidth={5} fill="none" /><ellipse cx={40} cy={-92} rx={30} ry={15} transform="rotate(28 40 -92)" fill="#fff" opacity={0.95} /><circle cx={74} cy={-60} r={7} fill="#fff" opacity={0.9} />
  {[0, 45, 90, 135].map(a => <path key={a} transform={`translate(52 -112) rotate(${a + f * 1.5})`} d="M0,-46 L6,0 L0,46 L-6,0Z" fill="#fffbe0" />)}
  <Cel d="M0,54 C-20,42 -52,52 -84,28 C-80,68 -30,80 0,66 C30,80 80,68 84,28 C52,52 20,42 0,54Z" base="#f4f0f6" shade="#a89cb8" lw={4.5} rw={6} /></g>;
export const Wig: React.FC<{x?: number; y?: number; s?: number; r?: number}> = ({x = 0, y = 0, s = 1, r = 0}) => <g transform={T(x, y, s, r)}><Cel d="M-86,40 C-116,-10 -80,-74 0,-76 C80,-74 116,-10 86,40 L66,16 L52,46 L30,14 L10,48 L-12,14 L-34,46 L-52,14 L-70,46Z" base="#4a3040" shade="#22121e" rw={11}><path d="M-60,-20 C-40,-54 -10,-60 10,-58 M-30,0 C-10,-30 20,-36 44,-30 M30,6 C44,-12 60,-14 72,-8" stroke="#8a6a86" strokeWidth={6} fill="none" /></Cel></g>;

// ---------- the man in dark glasses (bird smuggler) ----------
// slip 0..1 = glasses sliding down the nose
export const Thag: React.FC<Omit<PersonP, 'who' | 'over'> & {slip?: number; mask?: boolean}> = ({slip = 0, mask, ...p}) => {
  const fx = (p.turn || 0) * 24, fy = -(p.pitch || 0) * 15, g = slip * 46;
  const over = <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M-92,-50 C-70,-116 40,-124 88,-60 C50,-84 -30,-96 -92,-50Z" fill="#6a5a86" opacity={0.7} />
    <path d={`M${fx - 46},${58 + fy} C${fx - 30},${46 + fy} ${fx - 10},${46 + fy} ${fx},${54 + fy} C${fx + 10},${46 + fy} ${fx + 30},${46 + fy} ${fx + 46},${58 + fy} q10,-4 12,-14`} stroke="#1a0f1e" strokeWidth={9} fill="none" />
    <g transform={`translate(${fx} ${fy + g}) rotate(${slip * 9})`}>{[-1, 1].map(d => <g key={d}><Cel d={`M${d * 8},-16 H${d * 82} C${d * 86},18 ${d * 70},40 ${d * 46},40 C${d * 20},40 ${d * 6},20 ${d * 8},-16Z`} base="#2a2438" shade="#0c0814" rim="#9fb4ff" lw={6} rw={9} /><path d={`M${d * 46 - 20},-4 l16,0 M${d * 46 - 24},10 l8,0`} stroke="#fff" strokeWidth={6} opacity={0.75} /></g>)}<path d="M-12,-10 H12 M-82,-12 L-98,-16 M82,-12 L98,-16" stroke={LINE} strokeWidth={10} /></g></g>;
  const X = p.x, Y = p.y, s = p.s || 1;
  return <g><Person {...p} who="man" wear={['#5a5478', '#2e2848']} over={over} /><g transform={T(X, Y, s, p.lean || 0)} strokeLinejoin="round" strokeLinecap="round"><Cel d={mask ? 'M-84,-392 C-40,-360 40,-360 84,-392 C98,-356 92,-322 70,-310 C30,-292 -30,-292 -70,-310 C-92,-322 -98,-356 -84,-392Z' : 'M-72,-358 C-34,-334 36,-334 72,-358 C88,-340 86,-316 66,-306 C30,-286 -32,-286 -66,-306 C-86,-316 -88,-340 -72,-358Z'} base="#7a2f86" shade="#45184e" rw={9}><path d="M-60,-322 C-20,-302 24,-302 64,-324" stroke="#b46ac0" strokeWidth={6} fill="none" /></Cel><Cel d="M26,-306 C44,-270 48,-230 42,-192 L6,-196 C12,-232 8,-268 -6,-300Z" base="#7a2f86" shade="#45184e" lw={4.5} rw={8}><path d="M2,-214 L46,-210" stroke="#ffcf5a" strokeWidth={8} /></Cel></g></g>;
};

// ---------- cages and jeep ----------
// dome cage about 180 wide, 230 high; cloth 0 = none, 1 = fully covered
export const Pinjra: React.FC<{x: number; y: number; s?: number; cloth?: number; f?: number; inside?: React.ReactNode}> = ({x, y, s = 1, cloth = 0, f = 0, inside}) => { const w = Math.sin(f * 0.11 + x) * 6; return <g transform={T(x, y, s)} strokeLinejoin="round" strokeLinecap="round"><path d="M-84,0 V-120 C-84,-200 84,-200 84,-120 V0Z" fill="#2a2036" opacity={0.55} />{inside}
  <path d="M-84,0 V-120 C-84,-200 84,-200 84,-120 V0 M-56,0 V-158 M-28,0 V-174 M0,0 V-180 M28,0 V-174 M56,0 V-158 M-84,-70 H84" stroke={LINE} strokeWidth={11} fill="none" /><path d="M-84,0 V-120 C-84,-200 84,-200 84,-120 V0 M-56,0 V-158 M-28,0 V-174 M0,0 V-180 M28,0 V-174 M56,0 V-158 M-84,-70 H84" stroke="#e0b45a" strokeWidth={5} fill="none" /><path d="M-96,0 H96" stroke={LINE} strokeWidth={24} /><path d="M-94,0 H94" stroke="#b5803f" strokeWidth={14} /><circle cx={0} cy={-194} r={15} fill="none" stroke={LINE} strokeWidth={10} /><circle cx={0} cy={-194} r={15} fill="none" stroke="#e0b45a" strokeWidth={5} />
  {cloth > 0 && <Cel d={`M-4,-188 C60,-190 98,-150 100,-110 L${104 + w},${-110 + cloth * 112} L${70 + w},${-122 + cloth * 112} L${40 + w},${-100 + cloth * 112} L${4 + w},${-124 + cloth * 112} L${-30 + w},${-100 + cloth * 112} L${-66 + w},${-122 + cloth * 112} L${-104 + w},${-108 + cloth * 112} L-100,-110 C-98,-150 -60,-190 -4,-188Z`} base="#332c44" shade="#14101f" rim="#8f9ae0" rw={9}><path d="M-52,-170 L-66,-30 M0,-184 L-2,-20 M52,-170 L66,-30" stroke="#0e0a18" strokeWidth={7} opacity={0.8} /></Cel>}</g>; };
// open jeep seen from the side, bonnet to the right; cargo = things standing on the load bed (y = 0 is the bed). about 1000 wide
export const Jeep: React.FC<{x: number; y: number; s?: number; f?: number; flip?: boolean; cargo?: React.ReactNode}> = ({x, y, s = 1, flip, cargo}) => <g transform={T(x, y, s, 0, flip ? -1 : 1)} strokeLinejoin="round" strokeLinecap="round"><ellipse cx={0} cy={6} rx={540} ry={34} fill="#1a1020" opacity={0.4} />
  <path d="M-470,-250 V-560 H120 L150,-250" stroke={LINE} strokeWidth={24} fill="none" /><path d="M-470,-250 V-560 H120 L150,-250" stroke="#6a7288" strokeWidth={13} fill="none" /><g transform="translate(0 -232)">{cargo}</g>
  <Cel d="M-492,-584 H134 C142,-566 140,-548 130,-536 C60,-548 0,-530 -60,-542 C-130,-528 -200,-548 -270,-534 C-340,-548 -420,-530 -494,-540Z" base="#7c6a4a" shade="#483a30" rw={11} />
  <path d="M110,-250 L150,-470 L176,-470 L214,-250Z" fill="#bfe0f4" opacity={0.6} stroke={LINE} strokeWidth={9} />
  <Cel d="M-500,-244 H210 L240,-268 C340,-274 430,-262 484,-236 C506,-200 506,-140 496,-92 H-500Z" base="#5d7a4a" shade="#2f4434" rw={16}><path d="M-480,-176 H490" stroke="#3b5440" strokeWidth={8} /><path d="M60,-238 V-96 M-90,-238 V-96" stroke="#2f4434" strokeWidth={8} /><path d="M330,-250 v60 M360,-250 v60 M390,-250 v60" stroke="#2f4434" strokeWidth={9} /><path d="M-470,-130 q60,-26 120,0 t130,0" stroke="#a8824e" strokeWidth={12} opacity={0.6} fill="none" /></Cel>
  <circle cx={484} cy={-190} r={27} fill="#fff3b0" stroke={LINE} strokeWidth={7} /><path d="M470,-92 H540" stroke={LINE} strokeWidth={30} /><path d="M472,-92 H538" stroke="#98a2b8" strokeWidth={17} />
  {[-310, 320].map(a => <g key={a} transform={`translate(${a} -78)`}><path d="M-118,0 C-118,-130 118,-130 118,0Z" fill="#1d1526" /><circle r={88} fill="#2c2634" stroke={LINE} strokeWidth={8} /><circle r={46} fill="#a9b0c2" stroke={LINE} strokeWidth={7} /><circle r={13} fill="#4e5468" />{[0, 60, 120, 180, 240, 300].map(q => <circle key={q} cx={Math.cos(q * Math.PI / 180) * 29} cy={Math.sin(q * Math.PI / 180) * 29} r={5} fill="#4e5468" />)}</g>)}</g>;

// ---------- mustard field ----------
// rows of yellow flowers; y = far edge, gap = [x, halfWidth] of the lane something has pushed through
export const Sarson: React.FC<{y: number; h?: number; f: number; gap?: (v: number) => [number, number]; rows?: [number, number]; night?: boolean}> = ({y, h = 1080, f, gap, rows = [0, 11], night = true}) => <g strokeLinecap="round">{Array.from({length: rows[1] - rows[0]}, (_, q) => { const r = q + rows[0], v = r / 10, Y = y + (h + 70 - y) * v * v * 0.86 + v * 40, k = 0.34 + v * 1.15, n = Math.ceil(1980 / (54 * k)), g = gap ? gap(v) : null, sway = Math.sin(f * 0.05 + r * 0.7) * 7 * k;
  const P: [number, number, number][] = []; for (let i = 0; i < n; i++) { const X = -30 + i * 54 * k + (R(`sx${r}-${i}`) - 0.5) * 30 * k, e = g ? Math.abs(X - g[0]) / g[1] : 9; if (e < 1) continue; P.push([X + (e < 1.7 && g ? Math.sign(X - g[0]) * (1.7 - e) * 46 * k : 0), (R(`sy${r}-${i}`) - 0.5) * 40 * k + (e < 1.7 ? (1.7 - e) * 50 * k : 0), R(`sz${r}-${i}`)]); }
  const c = night ? [['#14403c', '#1c5a48'], ['#b98f22', '#e8bd32', '#fff08a']] : [['#2f6a3a', '#4a8f44'], ['#e0a81e', '#ffd53a', '#fff6a0']];
  return <g key={r}><path d={`M-40,${Y + 30 * k} H1960 V1140 H-40Z`} fill={c[0][0]} opacity={g ? 0 : 1} /><path d={P.map(([X, d]) => `M${X.toFixed(0)},${(Y + 150 * k).toFixed(0)} L${(X + sway).toFixed(0)},${(Y + d).toFixed(0)}`).join('')} stroke={c[0][1]} strokeWidth={7 * k} /><path d={P.map(([X, d, z]) => `M${X.toFixed(0)},${(Y + d + 70 * k).toFixed(0)} q${(z > 0.5 ? 34 : -34) * k},${-22 * k} ${(z > 0.5 ? 46 : -46) * k},${8 * k}`).join('')} stroke={c[0][1]} strokeWidth={13 * k} fill="none" />
    {c[1].map((col, j) => <path key={j} d={P.map(([X, d, z], i) => [[-13, 4], [12, 2], [0, -14], [-7, 18], [9, 17]].filter((_, m) => (m + i) % 3 === j).map(([a, b]) => `M${(X + sway + a * k).toFixed(0)},${(Y + d + b * k - z * 8).toFixed(0)}v.1`).join('')).join('')} stroke={col} strokeWidth={(j === 2 ? 15 : 21) * k} />)}</g>; })}</g>;
export {RIM};
