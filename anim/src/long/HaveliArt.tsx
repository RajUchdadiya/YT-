import React from 'react';
import {random} from 'remotion';
import {Cel, HeadP, LINE, Limb, leaves, NIGHT_LEAF, Person, PersonP, Pt, RIM, uid} from '../parts/GaonArt';

// Art for "Purani Haveli Ki Safed Chudail" (haveli_chudail_hi, long episode 1, 2026-12-30), on top of the Gaon kit.
// Barn owl facts shown: white heart-shaped face, black eyes, golden back, white downy chicks, nests in old buildings.
const R = (k: string) => random(k);
const T = (x: number, y: number, s = 1, r = 0, fx = 1) => `translate(${x} ${y}) rotate(${r}) scale(${s * fx} ${s})`;
export const Glow: React.FC<{x: number; y: number; r: number; c?: string; o?: number}> = ({x, y, r, c = '#ffc65a', o = 0.6}) => {
  const u = uid();
  return <g><defs><radialGradient id={u}><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset="0.45" stopColor={c} stopOpacity={o * 0.4} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient></defs><circle cx={x} cy={y} r={r} fill={`url(#${u})`} /></g>;
};
export const Lantern: React.FC<{x: number; y: number; s?: number; on?: boolean; f?: number}> = ({x, y, s = 1, on = true, f = 0}) => (
  <g transform={T(x, y, s, Math.sin(f * 0.1) * 3)} strokeLinejoin="round" strokeLinecap="round">
    {on && <Glow x={0} y={62} r={230 + Math.sin(f * 0.6) * 8} o={0.75} />}
    <path d="M-30,34 C-34,-8 34,-8 30,34" stroke={LINE} strokeWidth={6} fill="none" />
    <path d="M-24,36 H24 L30,86 H-30Z" fill={on ? '#fff0a0' : '#51608a'} stroke={LINE} strokeWidth={5} opacity={0.96} />
    {on && <path d={`M0,82 C-15,76 -13,60 ${Math.sin(f * 0.7) * 3},46 C13,60 15,76 0,82Z`} fill="#ff8a1e" />}
    <path d="M-10,38 L-13,84 M10,38 L13,84" stroke="#7a4a1e" strokeWidth={4} />
    <Cel d="M-28,20 H28 L22,38 H-22Z" base="#c98a3a" shade="#7a4a1e" lw={4.5} rw={7} dx={6} /><Cel d="M-36,86 H36 L30,106 H-30Z" base="#c98a3a" shade="#7a4a1e" lw={4.5} rw={7} dx={6} />
  </g>
);
export const Chappal: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => (
  <g transform={T(x, y, s, r)}><Cel d="M-22,-64 C0,-78 28,-66 28,-34 C28,-8 20,6 22,34 C22,62 -20,64 -24,36 C-26,8 -34,-40 -22,-64Z" base="#e8344a" shade="#98203c" lw={4.5} rw={8} dx={6} /><path d="M2,-50 L-20,-4 M2,-50 L22,-6" stroke={LINE} strokeWidth={15} strokeLinecap="round" /><path d="M2,-50 L-20,-4 M2,-50 L22,-6" stroke="#ffcf3f" strokeWidth={8} strokeLinecap="round" /></g>
);

// ---------- barn owl ----------
const HEART = 'M0,-26 C22,-70 98,-64 108,14 C112,86 52,134 0,146 C-52,134 -112,86 -108,14 C-98,-64 -22,-70 0,-26Z';
// the face alone, about 220 wide, origin = between the eyes (also the "ghost" in the window)
export const OwlFace: React.FC<{look?: Pt; blink?: number; open?: number; happy?: boolean; ghost?: boolean}> = ({look = [0, 0], blink = 0, open = 0, happy, ghost}) => {
  const u = uid();
  // ghost: how the villagers see it from below at night. No beak, hollow eyes, the lower half lost in the dark
  if (ghost) return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs><linearGradient id={u} x1="0.3" y1="0" x2="0.6" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="0.5" stopColor="#dfe8ff" /><stop offset="0.82" stopColor="#8d9fd8" stopOpacity={0.75} /><stop offset="1" stopColor="#3a4488" stopOpacity={0} /></linearGradient></defs>
      <path d="M0,-52 C24,-80 86,-74 98,-6 C106,60 66,122 34,160 C16,178 -16,178 -34,160 C-66,122 -106,60 -98,-6 C-86,-74 -24,-80 0,-52Z" fill={`url(#${u})`} />
      {[-1, 1].map(d => <g key={d} transform={`translate(${d * 44} 14) rotate(${d * 20})`}><ellipse rx={33} ry={43} fill="#6f80bd" opacity={0.6} /><ellipse rx={25} ry={36} fill="#070414" /><circle cx={look[0] * 5} cy={-2} r={4.5} fill="#ffe27a" /></g>)}
      <path d="M-7,62 C-9,86 -5,100 0,104 C5,100 9,86 7,62" fill="#7484c0" opacity={0.6} /><path d="M-20,126 Q0,112 20,126 Q12,152 0,152 Q-12,152 -20,126Z" fill="#070414" opacity={0.75} />
    </g>
  );
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs><radialGradient id={u} cx="0.5" cy="0.42" r="0.62"><stop offset="0" stopColor="#ffffff" /><stop offset="0.7" stopColor="#fdf3e2" /><stop offset="1" stopColor={ghost ? '#c3d3f2' : '#ecc995'} /></radialGradient></defs>
      <path d={HEART} fill={`url(#${u})`} stroke={ghost ? '#8fa6d8' : '#a8672e'} strokeWidth={7} />
      <path d={Array.from({length: 26}, (_, i) => { const a = -0.35 + i * 0.147, c = Math.cos(a), s = Math.sin(a); return `M${c * 86},${34 + s * 84} L${c * 97},${36 + s * 96}`; }).join('')} stroke={ghost ? '#a9bbe4' : '#d9a765'} strokeWidth={4} opacity={0.7} />
      <path d="M-9,-22 C-16,20 -16,48 0,74 C16,48 16,20 9,-22Z" fill={ghost ? '#d6e0f6' : '#f3dcb8'} />
      {[-1, 1].map(d => blink > 0.6 || happy ? <path key={d} d={`M${d * 47 - 25},${happy ? 12 : 6} q25,${happy ? -28 : 20} 50,0`} stroke="#1c1020" strokeWidth={8} fill="none" /> : <g key={d} transform={`translate(${d * 47} 6) rotate(${d * 16})`}>
        <ellipse rx={25} ry={31} fill={ghost ? '#5c6fa6' : '#c99a70'} opacity={0.55} /><ellipse rx={20} ry={26} fill="#160c18" /><circle cx={7 + look[0] * 5} cy={-10 + look[1] * 5} r={7} fill="#fff" /><circle cx={-6} cy={10} r={3.4} fill="#fff" opacity={0.8} /></g>)}
      {open > 0.2 ? <path d={`M-13,58 Q0,46 13,58 L9,${74 + open * 22} Q0,${88 + open * 26} -9,${74 + open * 22}Z`} fill="#b3394a" stroke={LINE} strokeWidth={4} /> : null}
      <path d="M-13,60 C-12,42 12,42 13,60 L0,92Z" fill="#f3b8a4" stroke={LINE} strokeWidth={4.5} transform={open > 0.2 ? 'translate(0 -8) scale(1 .8)' : ''} />
    </g>
  );
};
// one feathered wing from the shoulder at 0,0 going to the right; about 600 long. fold 0..1 lowers it
export const Wing: React.FC<{d?: 1 | -1; under?: boolean; r?: number; s?: number}> = ({d = 1, under, r = 0, s = 1}) => {
  const c = under ? ['#ffffff', '#cfd6ee', '#e4e8f8'] : ['#f0c27e', '#b07434', '#e0a650'];
  const F = Array.from({length: 13}, (_, i) => { const t = i / 12, x = 30 + 390 * t, y = -24 - 96 * Math.sin(t * 2.3), a = 96 - 92 * Math.pow(t, 1.35), l = 176 + 74 * t; return {x, y, a, l}; });
  return (
    <g transform={`scale(${d} 1) rotate(${r}) scale(${s})`} strokeLinejoin="round">
      {F.map((q, i) => <g key={i} transform={`translate(${q.x} ${q.y}) rotate(${q.a})`}><path d={`M0,-24 C${q.l * 0.5},-34 ${q.l},-28 ${q.l},0 C${q.l},26 ${q.l * 0.5},28 0,24Z`} fill={i % 2 ? c[0] : c[2]} stroke={LINE} strokeWidth={4.5} /><path d={[0.45, 0.65, 0.84].map(k => `M${q.l * k},-24 q12,24 0,46`).join('')} stroke={c[1]} strokeWidth={7} fill="none" opacity={under ? 0.6 : 0.75} /><path d={`M6,0 H${q.l * 0.9}`} stroke={c[1]} strokeWidth={3} opacity={0.6} /></g>)}
      <Cel d="M-20,-40 C60,-96 170,-160 260,-160 C350,-158 440,-120 468,-74 C430,-50 380,-44 340,-30 C300,10 230,0 190,24 C140,52 70,30 -10,60Z" base={c[0]} shade={c[1]} rw={12}>
        <path d={Array.from({length: 16}, (_, i) => `M${30 + (i % 8) * 50},${-30 - Math.sin((i % 8) / 3) * 56 + Math.floor(i / 8) * 38} q12,16 26,2`).join('')} stroke={c[1]} strokeWidth={5} fill="none" /></Cel>
    </g>
  );
};
export type OwlP = {x: number; y: number; s?: number; f?: number; spread?: number; look?: Pt; blink?: number; open?: number; tilt?: number; happy?: boolean};
// mother, front view, about 440 high, origin between the feet. spread 1 = wings held wide in front of the chicks
export const Owl: React.FC<OwlP> = ({x, y, s = 1, f = 0, spread = 0, look, blink, open, tilt = 0, happy}) => {
  const br = Math.sin(f * 0.1) * 2;
  return (
    <g transform={T(x, y, s)} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={0} cy={4} rx={110} ry={16} fill="#0a1024" opacity={0.4} />
      {spread > 0.1 && ([-1, 1] as const).map(d => <g key={d} transform={`translate(${d * 82} -262)`}><Wing d={d} under r={-26 + 30 * (1 - spread) + Math.sin(f * 0.16) * 3} s={0.8} /></g>)}
      {[-1, 1].map(d => <g key={d}><path d={`M${d * 36},-40 V-8`} stroke={LINE} strokeWidth={26} /><path d={`M${d * 36},-40 V-8`} stroke="#fff4e2" strokeWidth={17} /><path d={`M${d * 36},-6 l${-d * 20},8 M${d * 36},-6 v12 M${d * 36},-6 l${d * 20},8`} stroke={LINE} strokeWidth={10} /><path d={`M${d * 36},-6 l${-d * 20},8 M${d * 36},-6 v12 M${d * 36},-6 l${d * 20},8`} stroke="#d9b7a8" strokeWidth={5} /></g>)}
      <Cel d="M0,-330 C92,-330 124,-250 118,-168 C112,-84 66,-30 0,-30 C-66,-30 -112,-84 -118,-168 C-124,-250 -92,-330 0,-330Z" base="#fffaf0" shade="#d8c4ae" rw={12}>
        {Array.from({length: 24}, (_, i) => <path key={i} d={`M${-78 + (i % 6) * 31 + (Math.floor(i / 6) % 2) * 14},${-220 + Math.floor(i / 6) * 42} l6,7 l-6,7 l-6,-7Z`} fill="#a87444" opacity={0.7} />)}
      </Cel>
      {spread <= 0.1 && ([-1, 1] as const).map(d => <Cel key={d} d={`M${d * 66},-300 C${d * 140},-290 ${d * 150},-180 ${d * 136},-104 C${d * 126},-56 ${d * 108},-24 ${d * 92},-10 C${d * 78},-60 ${d * 88},-160 ${d * 60},-240Z`} base="#eab868" shade="#a8692e" rw={10} dx={d * 6}><path d={`M${d * 96},-250 q${d * 14},16 ${d * 26},2 M${d * 100},-200 q${d * 14},16 ${d * 26},2 M${d * 100},-150 q${d * 14},16 ${d * 26},2 M${d * 98},-100 q${d * 12},16 ${d * 24},2`} stroke="#8a8494" strokeWidth={7} fill="none" /></Cel>)}
      <g transform={`translate(0 ${-368 + br}) rotate(${tilt})`}>
        <Cel d="M0,-84 C76,-86 134,-40 132,30 C130,104 70,156 0,160 C-70,156 -130,104 -132,30 C-134,-40 -76,-86 0,-84Z" base="#eab868" shade="#a8692e" rw={12}><path d="M-60,-60 l6,10 M-20,-72 l4,11 M24,-72 l-3,11 M64,-58 l-7,10 M-94,-30 l9,8 M96,-28 l-9,8" stroke="#8a8494" strokeWidth={8} /></Cel>
        <OwlFace look={look} blink={blink} open={open} happy={happy} /></g>
    </g>
  );
};
const fluff = (rx: number, ry: number, cy: number, n: number, amp: number) => Array.from({length: n * 2}, (_, i) => { const a = i / n * Math.PI, k = i % 2 ? 1 : 1 - amp; return `${i ? 'L' : 'M'}${(Math.cos(a) * rx * k).toFixed(1)},${(cy + Math.sin(a) * ry * k).toFixed(1)}`; }).join('') + 'Z';
// chick: a ball of white down, about 260 high
export const Chick: React.FC<OwlP> = ({x, y, s = 1, f = 0, look, blink, open = 0, tilt = 0, happy}) => (
  <g transform={T(x, y - Math.abs(Math.sin(f * 0.18)) * 4, s)} strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx={0} cy={2} rx={92} ry={13} fill="#0a1024" opacity={0.35} />
    {[-1, 1].map(d => <path key={d} d={`M${d * 30},-12 l${-d * 14},14 M${d * 30},-12 v16 M${d * 30},-12 l${d * 14},14`} stroke="#c79c90" strokeWidth={8} />)}
    <Cel d={fluff(96, 86, -88, 22, 0.1)} base="#fffdf6" shade="#d6cade" rw={10} lw={4.5}>{Array.from({length: 12}, (_, i) => <path key={i} d={`M${-56 + (i % 4) * 36},${-90 + Math.floor(i / 4) * 28} q8,10 16,0`} stroke="#d6cade" strokeWidth={5} fill="none" />)}</Cel>
    {([-1, 1] as const).map(d => <Cel key={d} d={`M${d * 72},-128 C${d * 116},-116 ${d * 122},-70 ${d * 104},-44 L${d * 92},-56 L${d * 84},-40 L${d * 74},-62Z`} base="#fff9ec" shade="#d6cade" rw={7} lw={4} />)}
    <g transform={`translate(0 -192) rotate(${tilt})`}><Cel d={fluff(92, 84, 8, 22, 0.09)} base="#fffdf6" shade="#d6cade" rw={10} lw={4.5} /><g transform="translate(0 -14) scale(.7)"><OwlFace look={look} blink={blink} open={open} happy={happy} /></g></g>
  </g>
);
// owl gliding overhead, seen from below and behind: no face, only a big white shape
export const OwlOver: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => (
  <g transform={T(x, y, s, r)} strokeLinejoin="round">
    {[-2, -1, 0, 1, 2].map(i => <path key={i} transform={`translate(0 90) rotate(${-i * 13})`} d="M-24,0 C-32,80 -26,150 0,154 C26,150 32,80 24,0Z" fill={i % 2 ? '#e4e8f8' : '#fff'} stroke={LINE} strokeWidth={4.5} />)}
    {([-1, 1] as const).map(d => <g key={d} transform={`translate(${d * 44} -10)`}><Wing d={d} under r={-6} s={1.12} /></g>)}
    <Cel d="M0,-128 C58,-120 80,-40 70,30 C62,90 34,130 0,136 C-34,130 -62,90 -70,30 C-80,-40 -58,-120 0,-128Z" base="#ffffff" shade="#cfd6ee" rw={14}><path d="M-34,-40 q8,10 16,0 M10,-50 q8,10 16,0 M-14,0 q8,10 16,0 M22,14 q8,10 16,0 M-40,34 q8,10 16,0" stroke="#aeb6d8" strokeWidth={5} fill="none" /></Cel>
  </g>
);

// ---------- the haveli from outside: about 1240 wide, 800 high, origin bottom centre ----------
export const ARCH = (x: number, y: number, w: number, h: number) => `M${x - w / 2},${y} V${y - h * 0.62} C${x - w / 2},${y - h * 0.86} ${x - w * 0.2},${y - h * 0.86} ${x},${y - h} C${x + w * 0.2},${y - h * 0.86} ${x + w / 2},${y - h * 0.86} ${x + w / 2},${y - h * 0.62} V${y}Z`;
export const Haveli: React.FC<{x: number; y: number; s?: number; day?: boolean; dark?: string; children?: React.ReactNode}> = ({x, y, s = 1, day, children}) => {
  const u = uid(), C = day ? {a: '#f3cf98', b: '#c98a62', c: '#a8694e', d: '#fff0c4', hole: '#4a2c44', rim: '#fff3c0'} : {a: '#8f8fc9', b: '#4e4a88', c: '#383566', d: '#b8c4ee', hole: '#141433', rim: RIM};
  const Block: React.FC<{d: string; children?: React.ReactNode}> = p => <Cel d={p.d} base={`url(#w${u})`} shade={C.b} rim={C.rim} rw={16} dx={16} dy={-6}>{p.children}</Cel>;
  const crack = (k: string, n: number, X: number, Y: number, w: number, h: number) => <path d={Array.from({length: n}, (_, i) => { const a = X + R(`${k}a${i}`) * w, b = Y + R(`${k}b${i}`) * h; return `M${a},${b} l${10 + R(`${k}c${i}`) * 14},12 l-8,14 l14,12`; }).join('')} stroke={C.c} strokeWidth={4} fill="none" opacity={0.7} />;
  const bricks = (k: string, n: number, X: number, Y: number, w: number, h: number) => <g fill={day ? '#c9714e' : '#5e4a86'} opacity={0.75}>{Array.from({length: n}, (_, i) => { const a = X + R(`${k}x${i}`) * w, b = Y + R(`${k}y${i}`) * h; return <path key={i} d={`M${a},${b} h38 v15 h-38Z M${a + 18},${b + 18} h38 v15 h-38Z M${a - 20},${b + 18} h34 v15 h-34Z`} />; })}</g>;
  const win = (X: number, Y: number, w: number, h: number, k = 0) => <g key={`${X}${Y}`}><path d={ARCH(X, Y, w + 26, h + 24)} fill={C.d} stroke={LINE} strokeWidth={5} opacity={0.95} /><path d={ARCH(X, Y, w, h)} fill={C.hole} stroke={LINE} strokeWidth={5} />{k === 1 && <path d={`M${X - w / 2},${Y - h * 0.3} L${X + w / 2},${Y - h * 0.52} M${X - w / 2},${Y - h * 0.62} L${X + w / 2},${Y - h * 0.24}`} stroke={LINE} strokeWidth={20} />}{k === 1 && <path d={`M${X - w / 2},${Y - h * 0.3} L${X + w / 2},${Y - h * 0.52} M${X - w / 2},${Y - h * 0.62} L${X + w / 2},${Y - h * 0.24}`} stroke={day ? '#a06a42' : '#6a5590'} strokeWidth={12} />}<path d={`M${X - w / 2 - 26},${Y} h${w + 52} v16 h${-w - 52}Z`} fill={C.a} stroke={LINE} strokeWidth={5} /></g>;
  const chhatri = (X: number, Y: number, k: number) => <g transform={T(X, Y, k)}><path d="M-70,0 V-90 H-54 V0Z M54,0 V-90 H70 V0Z M-14,0 V-90 H8 V0Z" fill={C.a} stroke={LINE} strokeWidth={5} /><Block d="M-92,-90 C-100,-150 -50,-190 0,-222 C50,-190 100,-150 92,-90Z"><path d="M-46,-94 C-50,-140 -24,-180 0,-216 M46,-94 C50,-140 24,-180 0,-216 M0,-94 V-216" stroke={C.b} strokeWidth={6} fill="none" /></Block><path d="M-104,-90 h208 v16 h-208Z" fill={C.d} stroke={LINE} strokeWidth={5} /><path d="M0,-222 V-262" stroke={LINE} strokeWidth={9} /><circle cx={0} cy={-246} r={9} fill={C.d} stroke={LINE} strokeWidth={4} /></g>;
  const cornice = (X: number, Y: number, w: number) => <g><path d={`M${X},${Y} h${w} v22 h${-w}Z`} fill={C.d} stroke={LINE} strokeWidth={5} /><path d={Array.from({length: Math.floor(w / 34)}, (_, i) => `M${X + 6 + i * 34},${Y + 22} q14,24 28,0`).join('')} fill={C.a} stroke={LINE} strokeWidth={3.5} /></g>;
  return (
    <g transform={T(x, y, s)} strokeLinejoin="round" strokeLinecap="round">
      <defs><linearGradient id={`w${u}`} x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor={day ? '#d9a070' : '#5f5c9e'} /><stop offset="1" stopColor={C.a} /></linearGradient></defs>
      <ellipse cx={0} cy={6} rx={680} ry={30} fill="#08102a" opacity={0.4} />
      {chhatri(-330, -716, 0.92)}
      <Block d="M-400,-400 V-716 H140 L160,-690 L190,-712 L214,-668 L246,-694 L262,-640 L300,-656 L318,-600 L356,-612 L370,-540 L400,-530 V-400Z">{crack('q1', 10, -380, -690, 740, 240)}{bricks('b1', 7, -340, -680, 640, 230)}</Block>
      {cornice(-416, -724, 540)}
      <Block d="M-560,0 V-400 H560 V0Z">{crack('q2', 14, -540, -370, 1060, 330)}{bricks('b2', 11, -500, -360, 980, 320)}<path d="M-560,0 V-54 H560 V0Z" fill={C.c} opacity={0.6} /></Block>
      {cornice(-580, -412, 1160)}
      {[-470, 470].map(q => win(q, -110, 88, 186, q > 0 ? 1 : 0))}{[-300, 300].map(q => win(q, -110, 104, 206, q < 0 ? 1 : 0))}
      {/* main door */}
      <path d={ARCH(0, 0, 300, 366)} fill={C.d} stroke={LINE} strokeWidth={6} /><path d={ARCH(0, 0, 252, 326)} fill={C.a} stroke={LINE} strokeWidth={5} /><path d={ARCH(0, 0, 208, 284)} fill={day ? '#8a5234' : '#43305e'} stroke={LINE} strokeWidth={6} />
      <path d="M0,0 V-278 M-78,-20 V-176 H-22 V-20Z M22,-20 V-176 H78 V-20Z" fill="none" stroke={LINE} strokeWidth={6} /><path d={[-60, -40, 42, 62].map(a => [-40, -80, -120, -156].map(b => `M${a},${b} v.1`).join('')).join('')} stroke="#ffcf6a" strokeWidth={10} /><circle cx={-12} cy={-110} r={9} fill="none" stroke="#ffcf6a" strokeWidth={5} /><circle cx={12} cy={-110} r={9} fill="none" stroke="#ffcf6a" strokeWidth={5} />
      {win(-296, -470, 92, 170)}{win(296, -450, 84, 130, 1)}
      {/* the big broken window upstairs */}
      <path d={ARCH(0, -440, 300, 270)} fill={C.d} stroke={LINE} strokeWidth={6} /><path d={ARCH(0, -440, 256, 240)} fill={C.hole} stroke={LINE} strokeWidth={6} />
      {children}
      <path d="M-128,-440 V-520 L-104,-496 L-86,-540 L-70,-470 L-40,-456 L-30,-440Z M128,-440 V-500 L106,-478 L92,-452 L70,-440Z" fill={day ? '#d6ecf4' : '#7f9adf'} opacity={0.6} stroke={LINE} strokeWidth={4} />
      <path d="M-180,-440 H180 V-416 H-180Z" fill={C.d} stroke={LINE} strokeWidth={6} /><path d={Array.from({length: 11}, (_, i) => `M${-160 + i * 32},-416 v26`).join('')} stroke={LINE} strokeWidth={9} />
      {/* creeper */}
      {[NIGHT_LEAF[0], day ? '#5f8a2c' : NIGHT_LEAF[1], day ? '#8fb93a' : NIGHT_LEAF[2]].map((c, i) => <g key={i} fill={c}><path d={leaves(`v${i}`, 500 - i * 4, -330 - i * 8, 96, 170, 90 - i * 24, 34)} /><path d={leaves(`w${i}`, -545 + i * 5, -200 - i * 8, 60, 220, 80 - i * 22, 32)} /><path d={leaves(`y${i}`, 400, -520 - i * 5, 60, 80, 40 - i * 10, 28)} /></g>)}
    </g>
  );
};
export const BareTree: React.FC<{x: number; y: number; s?: number; flip?: boolean}> = ({x, y, s = 1, flip}) => (
  <g transform={T(x, y, s, 0, flip ? -1 : 1)}><Cel d="M-44,0 C-20,-120 -40,-240 -60,-330 C-90,-400 -170,-420 -230,-470 L-222,-484 C-160,-450 -110,-440 -76,-410 C-90,-480 -130,-540 -130,-600 L-116,-602 C-100,-540 -60,-500 -40,-430 C-10,-500 10,-560 60,-640 L74,-632 C40,-560 30,-500 16,-440 C60,-480 120,-490 170,-540 L180,-528 C140,-470 70,-440 24,-370 C20,-260 20,-120 56,0 C30,-14 10,-6 0,4 C-14,-10 -30,-10 -44,0Z" base="#5a4a82" shade="#2a2350" rw={14}><path d="M-10,-20 C0,-140 -16,-260 -20,-380 M14,-40 C10,-160 6,-240 4,-340" stroke="#2a2350" strokeWidth={7} fill="none" /></Cel></g>
);

// ---------- rooms ----------
export const Hall: React.FC<{f: number; lit?: number}> = React.memo(({lit = 1}) => {
  const u = uid();
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs><linearGradient id={`a${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1d2766" /><stop offset="1" stopColor="#3f5aa6" /></linearGradient><linearGradient id={`b${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a4488" /><stop offset="1" stopColor="#171c4a" /></linearGradient>
        <linearGradient id={`c${u}`} x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#cfeaff" stopOpacity={0.55} /><stop offset="1" stopColor="#cfeaff" stopOpacity={0} /></linearGradient></defs>
      <rect width={1920} height={790} fill={`url(#a${u})`} />
      <path d={Array.from({length: 24}, (_, i) => `M${40 + i * 82},0 V640`).join('')} stroke="#2c3d86" strokeWidth={26} opacity={0.45} />
      <path d={Array.from({length: 96}, (_, i) => { const a = 40 + (i % 24) * 82, b = 90 + Math.floor(i / 24) * 150 + (i % 2) * 70; return `M${a},${b - 20} q14,18 0,38 q-14,-20 0,-38`; }).join('')} fill="#6f8ad6" opacity={0.35} />
      {[[250, 180, 120, 90], [1060, 420, 100, 70], [1500, 150, 130, 100]].map(([a, b, c, d], i) => <path key={i} d={`M${a - c},${b} l${c * 0.5},${-d} l${c * 0.7},${d * 0.2} l${c * 0.6},${d * 0.9} l${-c * 0.4},${d * 0.8} l${-c * 0.9},${-d * 0.1}Z`} fill="#8a6f8e" opacity={0.6} stroke="#26305f" strokeWidth={4} />)}
      <path d="M0,640 H1920 V790 H0Z" fill="#2c2f70" stroke={LINE} strokeWidth={5} /><path d={Array.from({length: 13}, (_, i) => `M${20 + i * 150},664 h120 v104 h-120Z`).join('')} fill="#363c86" stroke="#1c2156" strokeWidth={5} />
      {/* window with moonlight */}
      <path d={ARCH(300, 560, 250, 440)} fill="#a79bd0" stroke={LINE} strokeWidth={6} /><path d={ARCH(300, 540, 206, 390)} fill="#7fbdf0" stroke={LINE} strokeWidth={6} /><circle cx={330} cy={300} r={54} fill="#fff8d8" /><path d="M300,150 V540 M197,400 H403 M197,290 H403" stroke={LINE} strokeWidth={9} />
      <path d="M200,540 L406,540 L900,1080 L420,1080Z" fill={`url(#c${u})`} />
      {/* portrait of the old king */}
      <g transform="translate(800 330)"><Cel d="M-120,-160 H120 V170 H-120Z" base="#d9a441" shade="#8a5a24" rw={12} /><path d="M-94,-134 H94 V144 H-94Z" fill="#3c2a52" stroke={LINE} strokeWidth={5} /><path d="M-80,144 C-76,70 -40,50 0,50 C40,50 76,70 80,144Z" fill="#a3324a" stroke={LINE} strokeWidth={5} /><ellipse cx={0} cy={6} rx={48} ry={56} fill="#c98f6c" stroke={LINE} strokeWidth={5} /><path d="M-56,-26 C-60,-86 60,-86 56,-26 C30,-44 -30,-44 -56,-26Z" fill="#e8b23a" stroke={LINE} strokeWidth={5} /><circle cx={0} cy={-52} r={9} fill="#e0344a" stroke={LINE} strokeWidth={4} /><path d="M-44,34 C-20,16 -8,26 0,30 C8,26 20,16 44,34 C30,44 10,42 0,36 C-10,42 -30,44 -44,34Z" fill="#241428" />{[-20, 20].map(a => <g key={a}><ellipse cx={a} cy={-2} rx={12} ry={9} fill="#fff" /><circle cx={a - 4} cy={0} r={5} fill="#160810" /></g>)}</g>
      {/* stairs to the closed room */}
      {Array.from({length: 8}, (_, i) => <path key={i} d={`M${1240 + i * 62},${790 - i * 46} V${744 - i * 46} H1920 V${790 - i * 46}Z`} fill={i % 2 ? '#5b4a8c' : '#6a589c'} stroke={LINE} strokeWidth={5} />)}
      <path d="M1210,700 L1690,340 H1920" stroke={LINE} strokeWidth={26} fill="none" /><path d="M1210,700 L1690,340 H1920" stroke="#a8743f" strokeWidth={16} fill="none" /><path d={Array.from({length: 8}, (_, i) => `M${1262 + i * 62},${662 - i * 46.5} V${744 - i * 46}`).join('')} stroke={LINE} strokeWidth={11} />
      <path d={ARCH(1800, 422, 170, 320)} fill="#a79bd0" stroke={LINE} strokeWidth={6} /><path d={ARCH(1800, 422, 130, 286)} fill="#5e3a34" stroke={LINE} strokeWidth={6} /><path d="M1735,416 H1865" stroke="#bfe6ff" strokeWidth={8} opacity={0.9} />
      {/* floor */}
      <path d="M0,790 H1920 V1080 H0Z" fill={`url(#b${u})`} stroke={LINE} strokeWidth={6} /><path d={Array.from({length: 21}, (_, i) => `M${960 + (i - 10) * 110},790 L${960 + (i - 10) * 250},1080`).join('') + 'M0,846 H1920 M0,924 H1920 M0,1016 H1920'} stroke="#12163e" strokeWidth={5} opacity={0.7} />
      {/* cobwebs + chandelier */}
      {[[0, 0, 1], [1920, 0, -1]].map(([a, b, d], i) => <g key={i} transform={`translate(${a} ${b}) scale(${d} 1)`} stroke="#c9d6ff" strokeWidth={3} fill="none" opacity={0.5}><path d="M0,0 L230,30 M0,0 L190,120 M0,0 L110,200 M0,0 L20,230 M160,20 Q140,60 134,86 Q100,110 78,142 Q46,150 14,160 M90,12 Q80,36 76,48 Q58,62 44,80 Q26,86 8,90" /></g>)}
      <g transform="translate(1110 0)"><path d="M0,0 V120" stroke={LINE} strokeWidth={9} /><path d="M-110,150 Q0,230 110,150 M-60,140 Q0,190 60,140 M0,120 V200" stroke={LINE} strokeWidth={13} fill="none" /><path d="M-110,150 Q0,230 110,150 M-60,140 Q0,190 60,140 M0,120 V200" stroke="#d9a441" strokeWidth={6} fill="none" />{[-110, -60, 60, 110].map(a => <path key={a} d={`M${a - 9},${Math.abs(a) > 90 ? 150 : 140} v-32 h18 v32Z`} fill="#efe6d8" stroke={LINE} strokeWidth={4} />)}</g>
      {lit < 1 && <rect width={1920} height={1080} fill="#070b28" opacity={1 - lit} />}
    </g>
  );
});
export const Attic: React.FC<{warm?: number}> = React.memo(({warm = 0}) => {
  const u = uid();
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs><linearGradient id={`a${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={warm ? '#5b3f78' : '#141b4c'} /><stop offset="1" stopColor={warm ? '#c07a62' : '#26356f'} /></linearGradient><linearGradient id={`b${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={warm ? '#9a5c4c' : '#232a5e'} /><stop offset="1" stopColor={warm ? '#4e2c48' : '#0e1233'} /></linearGradient></defs>
      <rect width={1920} height={800} fill={`url(#a${u})`} />
      <g fill={warm ? '#d8886a' : '#3a4684'} opacity={0.5}>{Array.from({length: 22}, (_, i) => { const a = R(`ax${i}`) * 1850, b = 120 + R(`ay${i}`) * 600; return <path key={i} d={`M${a},${b} h62 v24 h-62Z M${a + 32},${b + 29} h62 v24 h-62Z M${a - 34},${b + 29} h58 v24 h-58Z`} />; })}</g>
      {[180, 760, 1340, 1840].map(a => <Cel key={a} d={`M${a - 24},0 H${a + 24} V800 H${a - 24}Z`} base={warm ? '#8a5442' : '#3a3568'} shade={warm ? '#5a3040' : '#1c1b44'} rim={warm ? '#ffe0a0' : RIM} rw={9} />)}
      <Cel d="M0,46 H1920 V104 H0Z" base={warm ? '#8a5442' : '#3a3568'} shade={warm ? '#5a3040' : '#1c1b44'} rim={warm ? '#ffe0a0' : RIM} rw={9} />
      <path d="M0,800 H1920 V1080 H0Z" fill={`url(#b${u})`} stroke={LINE} strokeWidth={6} /><path d={Array.from({length: 21}, (_, i) => `M${960 + (i - 10) * 110},800 L${960 + (i - 10) * 250},1080`).join('') + 'M0,858 H1920 M0,940 H1920 M0,1030 H1920'} stroke="#1c1232" strokeWidth={5} opacity={0.55} />
    </g>
  );
});
export const Straw: React.FC<{x: number; y: number; w: number; h: number; k?: string}> = ({x, y, w, h, k = 's'}) => (
  <g strokeLinecap="round"><ellipse cx={x} cy={y} rx={w} ry={h} fill="#8a5a24" stroke={LINE} strokeWidth={5} />
    {['#a8702e', '#d9a441', '#f5d070'].map((c, j) => <path key={c} d={Array.from({length: 70}, (_, i) => { const a = R(`${k}${j}a${i}`) * Math.PI * 2, r = 0.5 + R(`${k}${j}r${i}`) * 0.6, X = x + Math.cos(a) * w * r, Y = y + Math.sin(a) * h * r - j * 5, t = a + 1.2 + R(`${k}${j}t${i}`); return `M${X.toFixed(0)},${Y.toFixed(0)} l${(Math.cos(t) * 52).toFixed(0)},${(Math.sin(t) * 16).toFixed(0)}`; }).join('')} stroke={c} strokeWidth={6} />)}</g>
);
export const Bone: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => <g transform={T(x, y, s, r)}><Cel d="M-26,-6 C-40,-20 -52,-4 -42,0 C-54,6 -38,20 -26,7 H26 C38,20 54,6 42,0 C52,-4 40,-20 26,-6Z" base="#fffdf0" shade="#c3b8d4" lw={4} rw={6} dx={4} dy={-4} /></g>;
export const RatSkull: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => <g transform={T(x, y, s, r)}><Cel d="M-40,4 C-44,-26 -14,-36 8,-28 C24,-22 44,-10 54,2 C56,10 46,14 38,13 L34,24 L28,14 C10,20 -30,22 -40,4Z" base="#fffdf0" shade="#c3b8d4" lw={4} rw={6} dx={4} dy={-4} /><ellipse cx={-2} cy={-8} rx={9} ry={8} fill="#33284f" /><circle cx={42} cy={0} r={3.5} fill="#33284f" /></g>;

// ---------- villagers ----------
type ManP = Omit<PersonP, 'who' | 'over'> & {turban?: [string, string]; stache?: 'big' | 'thin'; cap?: string};
export const Man: React.FC<ManP> = ({turban, stache, cap, ...p}) => {
  const fx = (p.turn || 0) * 24, fy = -(p.pitch || 0) * 15;
  const over = <g strokeLinejoin="round" strokeLinecap="round">
    {stache === 'big' && <Cel d={`M${fx * 1.2},${52 + fy} C${fx - 20},${40 + fy} ${fx - 52},${50 + fy} ${fx - 82},${26 + fy} C${fx - 78},${66 + fy} ${fx - 30},${78 + fy} ${fx * 1.2},${64 + fy} C${fx + 30},${78 + fy} ${fx + 78},${66 + fy} ${fx + 82},${26 + fy} C${fx + 52},${50 + fy} ${fx + 20},${40 + fy} ${fx * 1.2},${52 + fy}Z`} base="#f4f0f6" shade="#a89cb8" lw={4.5} rw={6} />}
    {stache === 'thin' && <path d={`M${fx - 32},${60 + fy} Q${fx - 10},${48 + fy} ${fx * 1.2},${55 + fy} Q${fx + 14},${48 + fy} ${fx + 34},${60 + fy}`} stroke="#241428" strokeWidth={10} fill="none" />}
    {turban && <><Cel d="M-106,-34 C-124,-100 -84,-158 -6,-160 C78,-160 124,-104 106,-34 C70,-66 -66,-66 -106,-34Z" base={turban[0]} shade={turban[1]}><path d="M-100,-60 C-50,-110 40,-130 96,-104 M-96,-100 C-40,-140 30,-150 80,-134 M-104,-40 C-60,-84 50,-96 106,-64" stroke={turban[1]} strokeWidth={9} fill="none" /></Cel><Cel d="M92,-64 C130,-50 138,0 126,50 L98,40 C108,0 100,-30 84,-50Z" base={turban[0]} shade={turban[1]} lw={4.5} /></>}
    {cap && <Cel d="M-90,-62 C-84,-130 84,-130 90,-62 C50,-82 -50,-82 -90,-62Z" base={cap} shade="#9a93b0" />}
  </g>;
  return <Person {...p} who="man" over={over as HeadP['over']} />;
};
export const Bricks: React.FC<{x: number; y: number; rows: number[]; s?: number}> = ({x, y, rows, s = 1}) => <g transform={T(x, y, s)}>{rows.map((n, r) => Array.from({length: n}, (_, i) => <Cel key={`${r}${i}`} d={`M${-n * 29 + i * 58},${-r * 28} v-26 h56 v26Z`} base={['#d9603f', '#c95238', '#e57450'][(r * 3 + i) % 3]} shade="#8c3230" rim="#ffd9a0" lw={4} rw={6} dx={4} dy={-4} />))}</g>;
export const RunDog: React.FC<{x: number; y: number; s?: number; f?: number; c?: [string, string]; flip?: boolean}> = ({x, y, s = 1, f = 0, c = ['#d99a55', '#94592f'], flip}) => {
  const k = Math.sin(f * 0.9);
  return (
    <g transform={T(x, y - Math.abs(k) * 12, s, 0, flip ? -1 : 1)} strokeLinejoin="round" strokeLinecap="round">
      <path d="M-104,-92 C-150,-110 -160,-150 -140,-170" stroke={LINE} strokeWidth={27} fill="none" /><path d="M-104,-92 C-150,-110 -160,-150 -140,-170" stroke={c[0]} strokeWidth={18} fill="none" />
      {([[-76, -1], [-60, 1], [58, 1], [76, -1]] as [number, number][]).map(([a, q], i) => <Limb key={i} p={[[a, -60], [a + q * k * 30, -36], [a + q * (30 + k * 26), -4]]} w={20} base={c[0]} shade={c[1]} />)}
      <Cel d="M-112,-92 C-104,-130 60,-134 96,-116 C112,-90 96,-50 70,-46 C20,-38 -60,-36 -96,-50 C-114,-60 -118,-78 -112,-92Z" base={c[0]} shade={c[1]} />
      <Cel d="M66,-118 C64,-172 118,-188 146,-162 C168,-156 190,-142 188,-124 C182,-108 150,-104 128,-98 C100,-88 70,-92 66,-118Z" base={c[0]} shade={c[1]} /><Cel d="M86,-166 C60,-176 40,-150 46,-120 C62,-112 88,-130 100,-158Z" base={c[1]} shade="#5e3524" lw={4.5} />
      <circle cx={186} cy={-134} r={9} fill={LINE} /><circle cx={136} cy={-144} r={13} fill="#fff" stroke={LINE} strokeWidth={3} /><circle cx={140} cy={-143} r={6} fill="#160810" /><path d="M176,-112 C160,-100 150,-84 160,-70 C174,-74 180,-92 180,-108Z" fill="#ff7a86" stroke={LINE} strokeWidth={4} />
    </g>
  );
};
