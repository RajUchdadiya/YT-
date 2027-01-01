import React from 'react';
import {random} from 'remotion';
import {Cel, House, LINE, NightSky, Pt, RIM} from '../parts/GaonArt';
import {ARCH, Chappal, Glow} from './HaveliArt';

// Art for "Raat Ko Chhat Par Kaun Chalta Hai?" (chhat_kaun_hi, gaon episode 2, 2026-12-31), on top of the Gaon kit.
// Palm civet facts shown: grey-brown coat with rows of dark spots, dark mask with pale patches, long plain dark tail, walks on the whole sole.
const R = (k: string) => random(k);
const T = (x: number, y: number, s = 1, r = 0, fx = 1) => `translate(${x} ${y}) rotate(${r}) scale(${s * fx} ${s})`;
const FUR = {b: '#b3a08c', s: '#6f5d60', d: '#3a2c3a', p: '#efe3cc'};

// ---------- palm civet (kabar bijju) ----------
// face about 250 wide, origin between the eyes
export const CivetHead: React.FC<{look?: Pt; blink?: number; open?: number; baby?: boolean; feel?: 'soft' | 'guard'; f?: number}> = ({look = [0, 0], blink = 0, open = 0, baby, feel = 'soft', f = 0}) => {
  const e = baby ? 1.22 : 1, tw = Math.sin(f * 0.17) * 3;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {([-1, 1] as const).map(d => <g key={d} transform={`translate(${d * 92} -78) rotate(${d * (24 + tw)})`}><Cel d="M-36,26 C-44,-20 -22,-50 2,-50 C28,-50 44,-18 36,26Z" base={FUR.s} shade={FUR.d} lw={4.5} rw={9} dx={d * 6} /><path d="M-18,22 C-22,-10 -10,-30 2,-30 C16,-30 24,-8 18,22Z" fill="#e2a79a" stroke={LINE} strokeWidth={3} /></g>)}
      <Cel d="M0,-100 C76,-100 126,-58 128,-4 C128,42 84,62 56,92 C38,120 -38,120 -56,92 C-84,62 -128,42 -128,-4 C-126,-58 -76,-100 0,-100Z" base={FUR.b} shade={FUR.s} rw={12}>
        <path d="M-120,-34 C-84,-78 -34,-62 0,-34 C34,-62 84,-78 120,-34 L118,-8 C80,-34 34,-20 0,-6 C-34,-20 -80,-34 -118,-8Z" fill={FUR.p} />
        <path d="M0,-104 C16,-74 14,-40 0,-8 C-14,-40 -16,-74 0,-104Z" fill={FUR.d} opacity={0.8} />
        <path d="M-122,2 C-100,-30 -44,-26 -14,2 L0,30 L14,2 C44,-26 100,-30 122,2 C110,36 74,42 48,56 C40,92 26,122 0,122 C-26,122 -40,92 -48,56 C-74,42 -110,36 -122,2Z" fill={FUR.d} />
        {[-1, 1].map(d => <ellipse key={d} cx={d * 66} cy={43} rx={25} ry={11} transform={`rotate(${-d * 24} ${d * 66} 43)`} fill={FUR.p} />)}
        <ellipse cx={0} cy={72} rx={36} ry={27} fill="#8d7a78" /><path d="M-5,12 H5 L9,50 H-9Z" fill="#8d7a78" opacity={0.7} />
      </Cel>
      {[-1, 1].map(d => blink > 0.6 ? <path key={d} d={`M${d * 52 - 24},6 q24,20 48,0`} stroke="#ffe9b8" strokeWidth={7} fill="none" /> : <g key={d} transform={`translate(${d * 52} 4) scale(${e})`}>
        <ellipse rx={27} ry={feel === 'guard' ? 25 : 28} fill="#1a0f18" /><ellipse rx={23} ry={feel === 'guard' ? 21 : 24} fill="#ffc23d" /><ellipse cy={6} rx={17} ry={14} fill="#ffe58a" /><ellipse cx={look[0] * 7} cy={look[1] * 6} rx={11} ry={15} fill="#160810" /><circle cx={7 + look[0] * 6} cy={-8 + look[1] * 5} r={6.5} fill="#fff" /><circle cx={-6 + look[0] * 5} cy={8} r={3} fill="#fff" opacity={0.85} />
        {feel === 'guard' && <path d={`M${-d * 30},-18 L${d * 26},-32`} stroke={FUR.p} strokeWidth={8} />}</g>)}
      <path d="M-17,58 C-18,46 18,46 17,58 C14,70 6,76 0,77 C-6,76 -14,70 -17,58Z" fill="#f0a39c" stroke={LINE} strokeWidth={4} /><ellipse cx={5} cy={55} rx={5} ry={3} fill="#fff" opacity={0.8} />
      {open > 0.2 ? <path d={`M-20,88 Q0,80 20,88 Q18,${98 + open * 18} 0,${100 + open * 20} Q-18,${98 + open * 18} -20,88Z`} fill="#8a2438" stroke={LINE} strokeWidth={4} /> : <path d="M0,77 V86 M0,86 Q-12,98 -24,88 M0,86 Q12,98 24,88" stroke={LINE} strokeWidth={4.5} fill="none" />}
      <path d="M-40,72 L-122,60 M-40,80 L-118,88 M40,72 L122,60 M40,80 L118,88" stroke="#fff" strokeWidth={3} opacity={0.75} />
    </g>
  );
};
export type CivP = {x: number; y: number; s?: number; f?: number; look?: Pt; blink?: number; open?: number; tilt?: number; flip?: boolean; feel?: 'soft' | 'guard'};
// mother, sitting up in front view, about 520 high; tail curls round to the right
export const Civet: React.FC<CivP> = ({x, y, s = 1, f = 0, look, blink, open, tilt = 0, flip, feel = 'guard'}) => {
  const br = Math.sin(f * 0.1) * 2.5, tl = Math.sin(f * 0.07) * 14, tail = `M96,-46 C230,-10 350,-40 372,-150 C388,-236 ${330 + tl},-300 ${262 + tl},-286`;
  return (
    <g transform={T(x, y, s, 0, flip ? -1 : 1)} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={60} cy={4} rx={250} ry={22} fill="#0a1024" opacity={0.4} />
      <path d={tail} stroke={LINE} strokeWidth={66} fill="none" /><path d={tail} stroke={FUR.d} strokeWidth={56} fill="none" /><path d={tail} stroke="#6b5668" strokeWidth={16} fill="none" transform="translate(10 -12)" opacity={0.8} />
      <Cel d="M0,-330 C72,-330 112,-270 132,-190 C158,-120 160,-50 140,-14 Q70,6 0,6 Q-70,6 -140,-14 C-160,-50 -158,-120 -132,-190 C-112,-270 -72,-330 0,-330Z" base={FUR.b} shade={FUR.s} rw={14}>
        <path d="M0,-320 C44,-300 58,-220 54,-130 C48,-60 26,-20 0,-10 C-26,-20 -48,-60 -54,-130 C-58,-220 -44,-300 0,-320Z" fill="#dccbb2" />
        {[-1, 1].map(d => [[84, -220, 13], [104, -176, 14], [92, -130, 12], [122, -120, 12], [108, -76, 14], [130, -56, 11]].map(([a, b, r], i) => <ellipse key={`${d}${i}`} cx={d * a} cy={b} rx={r} ry={r * 0.8} fill={FUR.d} opacity={0.82} />))}
      </Cel>
      {([-1, 1] as const).map(d => <g key={d}><path d={`M${d * 44},-190 C${d * 58},-120 ${d * 52},-60 ${d * 50},-20`} stroke={LINE} strokeWidth={57} fill="none" /><path d={`M${d * 44},-190 C${d * 58},-120 ${d * 52},-60 ${d * 50},-20`} stroke={FUR.d} strokeWidth={48} fill="none" /><path d={`M${d * 44 + 12},-180 C${d * 58 + 12},-120 ${d * 52 + 12},-60 ${d * 50 + 12},-30`} stroke="#6b5668" strokeWidth={9} fill="none" />
        <Cel d={`M${d * 50 - 42},6 C${d * 50 - 48},-26 ${d * 50 + 44},-28 ${d * 50 + 44},6Z`} base="#54414f" shade={FUR.d} lw={4.5} rw={7} /><path d={[-22, -7, 8, 23].map(a => `M${d * 50 + a},4 v-12`).join('')} stroke={LINE} strokeWidth={4} /></g>)}
      <g transform={`translate(0 ${-392 + br}) rotate(${tilt})`}><CivetHead look={look} blink={blink} open={open} feel={feel} f={f} /></g>
    </g>
  );
};
// kitten: big head, small round body, about 260 high
export const CivetBaby: React.FC<CivP> = ({x, y, s = 1, f = 0, look, blink, open, tilt = 0, flip}) => {
  const tl = Math.sin(f * 0.13) * 12, tail = `M44,-24 C110,-6 152,-34 150,-84 C148,-116 ${120 + tl},-126 ${104 + tl},-112`;
  return (
    <g transform={T(x, y - Math.abs(Math.sin(f * 0.16)) * 3, s, 0, flip ? -1 : 1)} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={14} cy={3} rx={100} ry={13} fill="#0a1024" opacity={0.35} />
      <path d={tail} stroke={LINE} strokeWidth={34} fill="none" /><path d={tail} stroke={FUR.d} strokeWidth={26} fill="none" />
      <Cel d="M0,-122 C48,-122 74,-70 72,-18 Q36,4 0,4 Q-36,4 -72,-18 C-74,-70 -48,-122 0,-122Z" base={FUR.b} shade={FUR.s} rw={9} lw={4.5}><path d="M0,-116 C26,-90 28,-40 0,0 C-28,-40 -26,-90 0,-116Z" fill="#dccbb2" />{[-1, 1].map(d => <g key={d} fill={FUR.d} opacity={0.8}><ellipse cx={d * 46} cy={-72} rx={8} ry={6} /><ellipse cx={d * 56} cy={-42} rx={8} ry={6} /></g>)}</Cel>
      {[-1, 1].map(d => <Cel key={d} d={`M${d * 26 - 22},4 C${d * 26 - 24},-34 ${d * 26 + 22},-36 ${d * 26 + 24},4Z`} base="#54414f" shade={FUR.d} lw={4} rw={6} />)}
      <g transform={`translate(0 -172) rotate(${tilt}) scale(.7)`}><CivetHead look={look} blink={blink} open={open} baby f={f} /></g>
    </g>
  );
};

// ---------- the shoe thief ----------
// cat asleep in a ball, about 440 wide, dusted with flour
export const Billi: React.FC<{x: number; y: number; s?: number; f?: number; flour?: boolean}> = ({x, y, s = 1, f = 0, flour = true}) => {
  const br = Math.sin(f * 0.09) * 5, O = '#f0954a', D = '#b85a2c';
  return (
    <g transform={T(x, y, s)} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={0} cy={2} rx={236} ry={22} fill="#2a1420" opacity={0.4} />
      <Cel d={`M-150,-6 C-214,-60 -170,-${168 + br} -20,-${186 + br} C140,-${192 + br} 226,-120 214,-54 C206,-4 120,6 0,6 C-70,6 -120,4 -150,-6Z`} base={O} shade={D} rw={16}>
        <path d="M-10,-196 C-2,-160 -8,-140 -18,-120 M50,-192 C62,-156 58,-134 50,-114 M112,-176 C126,-146 124,-122 116,-104 M166,-142 C176,-118 176,-100 168,-86" stroke={D} strokeWidth={17} fill="none" />
        {flour && <g fill="#fffaf0"><path d="M-40,-206 C40,-216 150,-196 196,-136 C170,-150 150,-132 128,-146 C104,-126 80,-150 56,-136 C34,-120 14,-146 -10,-134 C-30,-130 -44,-160 -40,-206Z" opacity={0.93} />{Array.from({length: 22}, (_, i) => <circle key={i} cx={-60 + R(`bf${i}`) * 250} cy={-120 + R(`bg${i}`) * 100} r={3 + R(`bh${i}`) * 7} opacity={0.85} />)}</g>}
      </Cel>
      <path d="M204,-44 C206,16 90,34 -40,20" stroke={LINE} strokeWidth={50} fill="none" /><path d="M204,-44 C206,16 90,34 -40,20" stroke={O} strokeWidth={41} fill="none" /><path d="M150,8 l-8,26 M96,18 l-6,24 M40,18 l-4,24" stroke={D} strokeWidth={13} /><circle cx={-40} cy={20} r={21} fill={flour ? '#fffaf0' : D} />
      <g transform={`translate(-128 ${-82 - br * 0.6}) rotate(-7)`}>
        {([-1, 1] as const).map(d => <Cel key={d} d={`M${d * 22},-62 L${d * 80},-124 L${d * 92},-34Z`} base={O} shade={D} lw={5} rw={8} dx={d * 5}><path d={`M${d * 46},-62 L${d * 74},-98 L${d * 78},-46Z`} fill="#f7b7a4" /></Cel>)}
        <Cel d="M0,-82 C64,-84 104,-46 104,0 C104,48 58,74 0,74 C-58,74 -104,48 -104,0 C-104,-46 -64,-84 0,-82Z" base={O} shade={D} rw={13}><path d="M-22,-86 L-14,-44 M0,-88 V-40 M22,-86 L14,-44" stroke={D} strokeWidth={11} /><ellipse cx={0} cy={44} rx={50} ry={32} fill="#fff4e2" />{flour && <path d="M-60,-88 C-30,-60 30,-60 60,-88 C40,-110 -40,-110 -60,-88Z" fill="#fffaf0" />}</Cel>
        <path d="M-64,0 q22,20 44,0 M20,0 q22,20 44,0" stroke={LINE} strokeWidth={8} fill="none" /><path d="M-10,24 H10 L0,36Z" fill="#f07a8a" stroke={LINE} strokeWidth={4} /><path d="M0,36 Q-4,52 -22,48 M0,36 Q4,52 22,48" stroke={LINE} strokeWidth={5} fill="none" /><path d="M-54,30 L-128,20 M-54,40 L-124,50 M54,30 L128,20 M54,40 L124,50" stroke="#fff" strokeWidth={3.5} />
      </g>
    </g>
  );
};
// a slipper in any colour (top view), and a gent's shoe (side view)
export const Slip: React.FC<{x: number; y: number; s?: number; r?: number; c: [string, string, string]}> = ({x, y, s = 1, r = 0, c}) => <g transform={T(x, y, s, r)}><Cel d="M-22,-64 C0,-78 28,-66 28,-34 C28,-8 20,6 22,34 C22,62 -20,64 -24,36 C-26,8 -34,-40 -22,-64Z" base={c[0]} shade={c[1]} lw={4.5} rw={8} dx={6} /><path d="M2,-50 L-20,-4 M2,-50 L22,-6" stroke={LINE} strokeWidth={15} strokeLinecap="round" /><path d="M2,-50 L-20,-4 M2,-50 L22,-6" stroke={c[2]} strokeWidth={8} strokeLinecap="round" /></g>;
export const Joota: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => <g transform={T(x, y, s, r)}><Cel d="M-58,40 V-34 C-40,-44 -16,-42 -8,-28 C10,-2 52,-6 66,16 C72,28 70,40 66,40Z" base="#7a4426" shade="#44221c" lw={5} rw={8} /><path d="M-60,42 H70" stroke={LINE} strokeWidth={13} strokeLinecap="round" /><path d="M-6,-14 l18,-10 M6,-2 l18,-10" stroke="#ffe0a0" strokeWidth={5} strokeLinecap="round" /></g>;

// ---------- props ----------
export const Balti: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => <g transform={T(x, y, s, r)} strokeLinejoin="round" strokeLinecap="round"><path d="M-60,-104 C-86,-52 -40,-34 -10,-40" stroke={LINE} strokeWidth={9} fill="none" /><Cel d="M-62,-108 H62 L46,6 H-46Z" base="#b9c8de" shade="#66789c" rw={12}><path d="M-60,-84 H60 M-52,-22 H52" stroke="#8496b8" strokeWidth={7} /></Cel><ellipse cx={0} cy={-108} rx={62} ry={14} fill="#46557a" stroke={LINE} strokeWidth={5} /></g>;
// bare foot drawn over the shoe of a Man standing at x, y, s (his left foot, right on screen)
export const Bare: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => <g transform={T(x, y, s)}><path d="M8,6 C4,-34 66,-36 74,-4 L74,6Z" fill="#f0b483" stroke={LINE} strokeWidth={5} strokeLinejoin="round" /><path d="M54,4 v-13 M42,4 v-13 M30,4 v-12" stroke="#a4553f" strokeWidth={4} strokeLinecap="round" /></g>;
export const Kudal: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => <g transform={T(x, y, s, r)} strokeLinecap="round" strokeLinejoin="round"><path d="M0,150 V-140" stroke={LINE} strokeWidth={25} /><path d="M0,150 V-140" stroke="#b57a45" strokeWidth={16} /><Cel d="M-20,-160 H26 C76,-150 104,-112 112,-64 C74,-84 44,-108 -20,-116Z" base="#c8d2e4" shade="#6c7898" lw={5} rw={9} /></g>;
export const Mashaal: React.FC<{x: number; y: number; s?: number; r?: number; f?: number}> = ({x, y, s = 1, r = 0, f = 0}) => { const k = Math.sin(f * 0.6) * 6; return <g transform={T(x, y, s, r)} strokeLinecap="round" strokeLinejoin="round"><Glow x={0} y={-150} r={190} o={0.6} /><path d="M0,130 V-90" stroke={LINE} strokeWidth={25} /><path d="M0,130 V-90" stroke="#9a6238" strokeWidth={16} /><path d={`M0,-90 C-52,-104 -46,-160 ${-14 + k},-216 C${-8 + k},-186 12,-190 ${20 - k},-234 C44,-190 56,-108 0,-90Z`} fill="#ff8a1e" stroke={LINE} strokeWidth={5} /><path d={`M0,-94 C-26,-108 -18,-142 ${k * 0.6},-172 C24,-142 26,-106 0,-94Z`} fill="#ffe66a" /><path d="M-20,-92 H20 V-64 H-20Z" fill="#d8c7a8" stroke={LINE} strokeWidth={5} /></g>; };
export const Thali: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => <g transform={T(x, y, s, r)}><ellipse rx={92} ry={27} cy={6} fill={LINE} /><ellipse rx={88} ry={24} fill="#e4ebf6" stroke={LINE} strokeWidth={5} /><ellipse rx={64} ry={15} fill="#a9b7d0" /><path d="M-76,-6 Q-30,-22 10,-20" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /></g>;
// prints pressed into flour: round cat paws, and tiny soles like a barefoot child (palm civets put the whole sole down)
export const PawPrint: React.FC<{x: number; y: number; s?: number; r?: number; c?: string}> = ({x, y, s = 1, r = 0, c = '#7d74ad'}) => <g transform={`${T(x, y, s, 0)} scale(1 .62) rotate(${r})`} fill={c}><path d="M0,-8 C24,-8 34,16 26,30 C16,40 -16,40 -26,30 C-34,16 -24,-8 0,-8Z" /><ellipse cx={-30} cy={-16} rx={11} ry={14} /><ellipse cx={-11} cy={-32} rx={11} ry={15} /><ellipse cx={11} cy={-32} rx={11} ry={15} /><ellipse cx={30} cy={-16} rx={11} ry={14} /></g>;
export const SolePrint: React.FC<{x: number; y: number; s?: number; r?: number; m?: boolean; c?: string}> = ({x, y, s = 1, r = 0, m, c = '#6a5fa3'}) => <g transform={`${T(x, y, s, 0)} scale(1 .62) rotate(${r}) scale(${m ? -1 : 1} 1)`} fill={c}><path d="M-34,-30 C-30,-58 32,-62 38,-30 C42,-2 20,12 22,44 C24,82 -18,86 -22,50 C-24,20 -38,0 -34,-30Z" />{[[-30, -72, 14], [-6, -84, 12], [15, -83, 11], [33, -73, 10], [47, -57, 9]].map(([a, b, q], i) => <ellipse key={i} cx={a} cy={b} rx={q} ry={q * 1.25} />)}</g>;

// ---------- sets ----------
// Dadi's flat roof at night, as in the last scene of episode 1; top = parapet height on screen
export const Chhat: React.FC<{f: number; top?: number; moon?: [number, number, number]; flour?: [number, number, number, number]; houses?: boolean; children?: React.ReactNode}> = ({f, top = 776, moon = [1230, 400, 280], flour, houses = true, children}) => <g><NightSky f={f} w={1920} hz={top + 24} moon={moon} />{houses && <><House x={210} y={top + 114} s={0.62} /><House x={1780} y={top + 124} s={0.66} /></>}
  <Cel d={`M-20,${top} H1940 V${top + 74} H-20Z`} base="#c0876e" shade="#6e4460" rw={12} /><path d={`M-20,${top + 74} H1940 V1100 H-20Z`} fill="#5a3d66" stroke={LINE} strokeWidth={6} /><path d={Array.from({length: 26}, (_, i) => `M${20 + i * 76},${top + 30} l22,-14 l22,14 l-22,14Z`).join('')} fill="#ffe0b0" opacity={0.7} /><path d={`M0,${top + 128} H1920 M0,${top + 210} H1920 M0,${top + 310} H1920`} stroke="#432c54" strokeWidth={6} />
  {flour && <g><path d={Array.from({length: 40}, (_, i) => { const a = i / 40 * Math.PI * 2, k = 1 + (R(`fl${i}`) - 0.5) * 0.1; return `${i ? 'L' : 'M'}${(flour[0] + Math.cos(a) * flour[2] * k).toFixed(0)},${(flour[1] + Math.sin(a) * flour[3] * k).toFixed(0)}`; }).join('') + 'Z'} fill="#e9e6f8" stroke="#b5add6" strokeWidth={7} strokeLinejoin="round" />{Array.from({length: 46}, (_, i) => <ellipse key={i} cx={flour[0] + (R(`fa${i}`) - 0.5) * flour[2] * 2.3} cy={flour[1] + (R(`fb${i}`) - 0.5) * flour[3] * 2.3} rx={6 + R(`fc${i}`) * 14} ry={3 + R(`fc${i}`) * 6} fill="#fffdf6" opacity={0.8} />)}</g>}
  {children}</g>;
// the night visitor as a shadow, exactly as at the end of episode 1 (origin: under the body, on the parapet)
export const Visitor: React.FC<{x: number; y: number; s?: number; f?: number; slipper?: boolean}> = ({x, y, s = 1, f = 0, slipper = true}) => { const st = Math.sin(f * 0.2), tail = `M-176,-116 C-300,-120 -360,-230 ${-300 + st * 12},-318 C-270,-360 -210,-350 -204,-306`; return <g transform={T(x, y, s)} strokeLinejoin="round" strokeLinecap="round">
  <path d={tail} stroke={RIM} strokeWidth={50} fill="none" /><path d={tail} stroke="#1d1838" strokeWidth={42} fill="none" />
  {[-150, -96, 96].map((a, i) => <path key={a} d={`M${a},-90 L${a + (i - 1) * 8 + st * 6},-8 h26`} stroke="#1d1838" strokeWidth={32} fill="none" />)}
  {slipper && <g transform="translate(196 -14) rotate(96) scale(1.05)"><Chappal x={0} y={0} /></g>}<path d="M140,-96 L176,-30" stroke="#1d1838" strokeWidth={32} />
  <Cel d="M-196,-132 C-170,-190 60,-196 140,-172 C176,-150 176,-84 130,-70 C40,-56 -120,-56 -180,-74 C-204,-90 -206,-112 -196,-132Z" base="#241d45" shade="#120e26" rw={16} />
  <Cel d="M112,-160 L122,-226 L156,-206 C176,-212 196,-208 210,-198 L240,-212 L238,-160 C262,-136 270,-116 256,-104 C226,-84 150,-84 124,-106 C106,-122 104,-144 112,-160Z" base="#241d45" shade="#120e26" rw={14} />
  <Glow x={184} y={-146} r={110} c="#ffe27a" o={0.6} />{[158, 214].map((a, i) => <ellipse key={a} cx={a} cy={-148} rx={13} ry={10} fill="#fff06a" transform={`rotate(${i ? -14 : 14} ${a} -148)`} />)}</g>; };
// low store room: mud wall, beams, pots; moon = little window with moonlight
export const Kothri: React.FC<{win?: number; children?: React.ReactNode}> = ({win = 1660, children}) => <g strokeLinejoin="round" strokeLinecap="round"><rect width={1920} height={800} fill="#8c5158" /><g fill="#a8665f" opacity={0.6}>{Array.from({length: 26}, (_, i) => { const a = R(`kx${i}`) * 1850, b = 150 + R(`ky${i}`) * 580; return <path key={i} d={`M${a},${b} h58 v22 h-58Z M${a + 30},${b + 27} h58 v22 h-58Z`} />; })}</g>
  <path d={Array.from({length: 7}, (_, i) => `M${80 + i * 300},${260 + (i % 2) * 130} l26,18 l-12,20 l24,22`).join('')} stroke="#5c3044" strokeWidth={5} fill="none" opacity={0.7} />
  <path d={ARCH(win, 520, 210, 300)} fill="#d8a878" stroke={LINE} strokeWidth={6} /><path d={ARCH(win, 504, 168, 256)} fill="#2f5fb0" stroke={LINE} strokeWidth={6} /><circle cx={win + 20} cy={370} r={38} fill="#fff6d0" /><path d={`M${win},250 V504 M${win - 84},410 H${win + 84}`} stroke={LINE} strokeWidth={8} />
  <Cel d="M-20,-10 H1940 V84 H-20Z" base="#8a5442" shade="#4e2c38" /><path d={Array.from({length: 10}, (_, i) => `M${90 + i * 200},84 v26`).join('')} stroke={LINE} strokeWidth={54} /><path d={Array.from({length: 10}, (_, i) => `M${90 + i * 200},84 v26`).join('')} stroke="#6f4238" strokeWidth={44} />
  <path d="M0,800 H1920 V1080 H0Z" fill="#6a3f52" stroke={LINE} strokeWidth={6} /><path d="M0,868 H1920 M0,956 H1920 M0,1050 H1920" stroke="#53304a" strokeWidth={6} />{children}</g>;
// heap of straw with a rounded top
export const Bhoosa: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => <g strokeLinecap="round"><path d={`M${x - w},${y} C${x - w * 0.9},${y - h * 0.7} ${x - w * 0.5},${y - h} ${x},${y - h} C${x + w * 0.5},${y - h} ${x + w * 0.9},${y - h * 0.7} ${x + w},${y}Z`} fill="#b57a2c" stroke={LINE} strokeWidth={6} />{['#8f5c22', '#d9a441', '#f5d070'].map((c, j) => <path key={c} d={Array.from({length: 150}, (_, i) => { const u = (R(`h${j}u${i}`) - 0.5) * 1.86, top = Math.sqrt(Math.max(0, 1 - u * u)) * h * 0.95, v = R(`h${j}v${i}`) * top, a = (R(`h${j}a${i}`) - 0.5) * 2; return `M${(x + u * w).toFixed(0)},${(y - v).toFixed(0)} l${(Math.cos(a) * 46).toFixed(0)},${(Math.sin(a) * 26).toFixed(0)}`; }).join('')} stroke={c} strokeWidth={6} />)}</g>;
// old dry well seen a little from above; the mouth is an ellipse at x, y
export const Kuan: React.FC<{x: number; y: number; s?: number; children?: React.ReactNode}> = ({x, y, s = 1, children}) => <g transform={T(x, y, s)} strokeLinejoin="round" strokeLinecap="round"><ellipse cx={0} cy={250} rx={430} ry={62} fill="#061024" opacity={0.45} />
  <Cel d="M-360,0 C-360,120 -350,200 -340,240 C-200,300 200,300 340,240 C350,200 360,120 360,0Z" base="#9a90bc" shade="#4d4676" rw={16}>{[0, 1, 2].map(r => Array.from({length: 9}, (_, i) => <path key={`${r}${i}`} d={`M${-400 + i * 92 + (r % 2) * 46},${66 + r * 66 + Math.sin((i + (r % 2) * 0.5) / 8 * Math.PI) * 44} h84 v56 h-84Z`} fill={(i + r) % 3 ? '#857aac' : '#aaa0c8'} stroke="#4d4676" strokeWidth={6} />))}</Cel>
  <ellipse rx={372} ry={112} fill="#c2b9dc" stroke={LINE} strokeWidth={7} /><path d={Array.from({length: 18}, (_, i) => { const a = i / 18 * Math.PI * 2; return `M${Math.cos(a) * 300},${Math.sin(a) * 84} L${Math.cos(a) * 368},${Math.sin(a) * 110}`; }).join('')} stroke="#6c628f" strokeWidth={6} /><ellipse rx={298} ry={82} fill="#0b0a22" stroke={LINE} strokeWidth={7} />{children}</g>;
