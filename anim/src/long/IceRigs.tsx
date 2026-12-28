import React from 'react';
import {random} from 'remotion';
import {lerp} from '../parts/ElephantRig';
import {INK} from '../parts/RaccoonRig';
import {W, H} from './SeaBase';
import {SkyGrad} from './JungleBase';
import {tube, shade} from './DinoRigs';

// Shared art for "Ice Age Ke Daitya" (16:9 long video, sequel to the dinosaur video).
// Every rig faces RIGHT, origin = ground point under the body; outline pass first, fill pass on top.
export type P = [number, number];
type Shape = {d?: string; e?: [number, number, number, number, number?]; c: string};
export const Sil: React.FC<{shapes: Shape[]; sw?: number}> = ({shapes, sw = 9}) => {
  const el = (s: Shape, i: number, out: boolean) => {
    const common = out ? {fill: INK, stroke: INK, strokeWidth: sw * 2} : {fill: s.c};
    if (s.e) {
      const [cx, cy, rx, ry, rot = 0] = s.e;
      return <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} transform={`rotate(${rot} ${cx} ${cy})`} {...common} />;
    }
    return <path key={i} d={s.d} strokeLinejoin="round" {...common} />;
  };
  return <g>{shapes.map((s, i) => el(s, i, true))}{shapes.map((s, i) => el(s, i, false))}</g>;
};
// zig-zag fur hem from (x0,y) to (x1,y), teeth of height h
const hem = (x0: number, x1: number, y: number, h: number, n: number) => {
  let d = `M${x0},${y - h}`;
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); d += ` L${x + (x1 - x0) / n / 2},${y + (i % 2 ? h * 0.6 : h)} L${x + (x1 - x0) / n},${y - h * 0.2}`; }
  return d + ` L${x1},${y - h} Z`;
};
const Eye: React.FC<{x: number; y: number; r?: number; f: number; seed?: number; shock?: boolean}> = ({x, y, r = 15, f, seed = 60, shock}) => (
  (f + seed) % 130 < 4 ? <path d={`M${x - r},${y} q${r},${r * 0.6} ${r * 2},0`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" /> :
    <g><circle cx={x} cy={y} r={r * (shock ? 1.25 : 1)} fill="#fff" stroke={INK} strokeWidth={5} /><circle cx={x + r * 0.25} cy={y} r={r * (shock ? 0.4 : 0.55)} fill={INK} /><circle cx={x + r * 0.4} cy={y - r * 0.3} r={r * 0.2} fill="#fff" /></g>
);

// =================== WOOLLY MAMMOTH (s=1: ~650 wide, ~520 tall) ===================
export const Mammoth: React.FC<{x: number; y: number; s?: number; f: number; flip?: boolean; walk?: number; c?: string; snow?: boolean; baby?: boolean; trunk?: number; tusk?: number; glow?: boolean; shock?: boolean; sweat?: boolean}> =
  ({x, y, s = 1, f, flip, walk = 0, c = '#8a5632', snow, baby, trunk = 0, tusk = 1, glow, shock, sweat}) => {
  const st = Math.sin(walk * 0.25) * 14, br = Math.sin(f * 0.07) * 4;
  const c2 = shade(c, 0.78), tl = baby ? 0.35 : tusk;
  const tr: [P, P, P, P] = trunk > 0 ? [[300, -300], [380, -320], [430, -420 * trunk - 200], [420 + 40 * trunk, -480 * trunk - 140]] : [[300, -300], [340, -230], [330 + Math.sin(f * 0.06) * 10, -130], [350 + Math.sin(f * 0.06) * 16, -50]];
  const tk = (o: number) => `M${292 + o},-262 C${360 + o},${-170} ${lerp(380, 500, tl) + o},${lerp(-150, -170, tl)} ${lerp(380, 560, tl) + o},${lerp(-200, -300, tl)} C${lerp(390, 540, tl) + o},${lerp(-200, -280, tl)} ${lerp(360, 470, tl) + o},${-200} ${300 + o},-236 Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={20} cy={6} rx={300} ry={18} fill="#20183a" opacity={0.2} />
      {glow && <ellipse cx={30} cy={-260} rx={380} ry={300} fill="#ffe88a" opacity={0.35} />}
      {/* far tusk + far legs */}
      <path d={tk(-30)} fill={shade('#f3e6c4', 0.85)} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <Sil shapes={[
        {d: `M${-150 - st},-180 L${-160 - st},0 L${-90 - st},0 L${-80 - st},-180 Z`, c: c2},
        {d: `M${120 + st},-180 L${110 + st},0 L${180 + st},0 L${190 + st},-180 Z`, c: c2},
      ]} />
      {/* tail */}
      <path d="M-235,-300 C-270,-260 -276,-220 -266,-190" stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" /><path d="M-235,-300 C-270,-260 -276,-220 -266,-190" stroke={c} strokeWidth={10} fill="none" strokeLinecap="round" />
      <Sil shapes={[
        {d: `M${-200 + st},-190 L${-210 + st},0 L${-130 + st},0 L${-120 + st},-190 Z`, c},
        {d: `M${70 - st},-190 L${60 - st},0 L${140 - st},0 L${150 - st},-190 Z`, c},
        {e: [0, -290 + br, 245, 160, -6], c},
        {e: [100, -380 + br, 150, 95, -10], c},
        {e: [230, -350 + br, 110, 112, 0], c},
        {e: [215, -440 + br, 72, 50, 0], c},
      ]} />
      {/* shaggy fur: hem under the belly + strands */}
      <path d={hem(-230, 210, -160 + br, 26, 9)} fill={c2} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {[-170, -100, -30, 40, 110].map((fx, i) => <path key={i} d={`M${fx},${-330 + br} q12,40 -4,90`} stroke={c2} strokeWidth={8} fill="none" strokeLinecap="round" />)}
      {[-170 + st, 100 - st].map((lx, i) => [0, 1, 2].map(j => <ellipse key={`n${i}${j}`} cx={lx + j * 22} cy={-8} rx={9} ry={7} fill="#efe6cf" stroke={INK} strokeWidth={3} />))}
      {snow && <path d={`M-200,${-392 + br} Q-120,${-452 + br} 0,${-458 + br} Q100,${-482 + br} 210,${-478 + br} Q260,${-470 + br} 240,${-452 + br} Q200,${-446 + br} 180,${-430 + br} Q150,${-446 + br} 100,${-440 + br} Q70,${-424 + br} 40,${-436 + br} Q-60,${-430 + br} -110,${-404 + br} Q-150,${-396 + br} -200,${-392 + br} Z`} fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
      {/* head drawn again on top (own outline), then the trunk */}
      <Sil sw={7} shapes={[{e: [230, -350 + br, 110, 112, 0], c}, {e: [215, -440 + br, 72, 50, 0], c}]} />
      <Sil sw={7} shapes={[{d: tube(tr, 70, 30), c}]} />
      {[0, 1, 2, 3].map(i => { const q = 0.35 + i * 0.15; const pt = [lerp(tr[0][0], tr[3][0], q), lerp(tr[0][1], tr[3][1], q)]; return <path key={'tr' + i} d={`M${pt[0] - 22},${pt[1]} q22,8 44,0`} stroke={c2} strokeWidth={5} fill="none" />; })}
      {/* small ear, eye, near tusk */}
      <ellipse cx={170} cy={-330 + br} rx={34} ry={46} fill={c2} stroke={INK} strokeWidth={6} />
      <Eye x={262} y={-372 + br} r={baby ? 17 : 14} f={f} shock={shock} />
      <path d={tk(0)} fill="#f6ecd2" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {sweat && <path d={`M300,${-430 + (f % 20)} q-12,20 0,34 q12,-14 0,-34`} fill="#8ad8ff" stroke={INK} strokeWidth={3} />}
    </g>
  );
};

// =================== SABERTOOTH CAT (s=1: ~560 wide, ~330 tall) ===================
export const Smilodon: React.FC<{x: number; y: number; s?: number; f: number; flip?: boolean; gape?: number; crouch?: number; walk?: number; leap?: number; mood?: 'sly' | 'angry' | 'soft'}> =
  ({x, y, s = 1, f, flip, gape = 0.1, crouch = 0, walk = 0, leap = 0, mood = 'sly'}) => {
  const c = '#d9a35a', c2 = '#b8823e', belly = '#f2d9a8';
  const st = Math.sin(walk * 0.3) * 16, dy = crouch * 50, br = Math.sin(f * 0.1) * 3;
  const ja = gape * 100; // lower jaw opens up to ~100 deg in the drawing (120 in life)
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${-leap * 14})`}>
      <ellipse cx={0} cy={6} rx={240} ry={14} fill="#20183a" opacity={0.2} />
      <Sil shapes={[
        {d: `M${-150 - st},${-140 + dy} L${-160 - st},0 L${-110 - st},0 L${-100 - st},${-140 + dy} Z`, c: c2},
        {d: `M${110 + st},${-150 + dy} L${100 + st - leap * 60},${-leap * 40} L${160 + st - leap * 60},${-leap * 40} L${160 + st},${-150 + dy} Z`, c: c2},
        {d: `M-200,${-200 + dy} C-230,-210 -246,-190 -240,${-170 + dy}`, c},
        {d: `M${-190 + st},${-150 + dy} L${-200 + st},0 L${-140 + st},0 L${-130 + st},${-150 + dy} Z`, c},
        {d: `M${60 - st},${-160 + dy} L${40 - st + leap * 120},${-leap * 70} L${120 - st + leap * 120},${-leap * 70} L${130 - st},${-170 + dy} Z`, c},
        {e: [-10, -200 + dy + br, 200, 92, -4], c},
        {e: [110, -230 + dy + br, 110, 100, -10], c},
        {e: [220, -270 + dy, 82, 70, 0], c},
      ]} />
      <ellipse cx={-10} cy={-160 + dy + br} rx={150} ry={40} fill={belly} />
      {[-120, -60, 0].map(sx => <ellipse key={sx} cx={sx} cy={-240 + dy + br} rx={14} ry={9} fill={c2} />)}
      {/* bob tail */}
      <path d={`M-205,${-230 + dy} q-36,-6 -40,20`} stroke={INK} strokeWidth={24} fill="none" strokeLinecap="round" /><path d={`M-205,${-230 + dy} q-36,-6 -40,20`} stroke={c} strokeWidth={12} fill="none" strokeLinecap="round" />
      {/* head details */}
      <g transform={`translate(0 ${dy})`}>
        <path d="M180,-332 l18,-42 l22,38 Z" fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <g transform={`rotate(${ja} 236 -248)`}><path d="M200,-250 C230,-226 270,-222 290,-236 C292,-220 260,-200 214,-208 Z" fill={belly} stroke={INK} strokeWidth={6} strokeLinejoin="round" /></g>
        <path d="M220,-306 C260,-306 296,-290 304,-262 C300,-248 260,-246 220,-250 Z" fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <circle cx={300} cy={-278} r={9} fill={INK} />
        {/* the two sabres */}
        <path d="M262,-252 C266,-210 262,-176 250,-150 C248,-180 248,-214 250,-252 Z" fill="#fffaf0" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M244,-252 C246,-216 242,-186 234,-166 C232,-190 232,-220 234,-252 Z" fill={shade('#fffaf0', 0.88)} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <circle cx={248} cy={-292} r={14} fill="#ffcc33" stroke={INK} strokeWidth={5} /><ellipse cx={252} cy={-292} rx={4} ry={10} fill={INK} />
        {mood !== 'soft' && <path d={mood === 'angry' ? 'M228,-312 L268,-300' : 'M230,-306 L268,-306'} stroke={INK} strokeWidth={8} strokeLinecap="round" />}
      </g>
    </g>
  );
};

// =================== GIANT GROUND SLOTH, standing (s=1: ~380 wide, ~640 tall) ===================
export const GroundSloth: React.FC<{x: number; y: number; s?: number; f: number; flip?: boolean; reach?: number; chew?: number}> = ({x, y, s = 1, f, flip, reach = 0, chew = 0}) => {
  const c = '#8a6a4a', c2 = '#6e5236', br = Math.sin(f * 0.06) * 4;
  const arm: [P, P, P, P] = [[60, -440], [140, -440 - reach * 120], [170, -520 - reach * 160], [160, -560 - reach * 200]];
  const hand = arm[3];
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={6} rx={200} ry={16} fill="#20183a" opacity={0.2} />
      <Sil shapes={[
        {d: tube([[-90, -120], [-200, -80], [-250, -20], [-300, 0]], 110, 40), c: c2},
        {d: 'M-110,-160 L-130,0 L-30,0 L-20,-160 Z M30,-160 L40,0 L130,0 L110,-160 Z', c: c2},
        {d: 'M-150,-150 C-190,-320 -120,-520 0,-540 C110,-540 170,-360 140,-150 C120,-90 -120,-90 -150,-150 Z', c},
        {e: [40, -600 + br, 70, 56, -10], c},
        {d: 'M70,-620 C120,-612 150,-596 146,-578 C130,-566 100,-568 80,-576 Z', c: '#b8946a'},
        {d: tube(arm, 64, 44), c},
        {d: tube([[-60, -430], [-110, -380], [-130, -300], [-110, -240]], 60, 44), c: c2},
      ]} />
      {[0, 1, 2].map(i => <path key={i} d={`M${hand[0] - 10 + i * 14},${hand[1] - 10} q${20 + i * 4},-10 ${36},-50`} stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" />)}
      {[0, 1, 2].map(i => <path key={'c' + i} d={`M${hand[0] - 10 + i * 14},${hand[1] - 10} q${20 + i * 4},-10 ${36},-50`} stroke="#efe6cf" strokeWidth={5} fill="none" strokeLinecap="round" />)}
      {[-110, -50, 10, 70].map((fx, i) => <path key={i} d={`M${fx},-420 q10,50 -4,110`} stroke={c2} strokeWidth={8} fill="none" strokeLinecap="round" />)}
      <ellipse cx={-20} cy={-300} rx={90} ry={120} fill="#a88660" opacity={0.5} />
      <circle cx={60} cy={-614 + br} r={10} fill={INK} /><circle cx={63} cy={-617 + br} r={3} fill="#fff" />
      <path d={`M120,${-586 + br + chew * 6} q14,6 24,0`} stroke={INK} strokeWidth={5} fill="none" />
    </g>
  );
};

// modern three-toed sloth hanging upside down under a branch (origin = branch point)
export const TinySloth: React.FC<{x: number; y: number; s?: number; f: number; sleep?: boolean}> = ({x, y, s = 1, f, sleep = true}) => {
  const sw = Math.sin(f * 0.04) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${sw})`}>
      <Sil shapes={[
        {d: 'M-70,0 C-80,40 -70,70 -60,90 M70,0 C80,40 70,70 60,90', c: '#a58a6a'},
        {d: tube([[-60, 4], [-70, 40], [-66, 70], [-56, 96]], 26, 30), c: '#a58a6a'},
        {d: tube([[60, 4], [70, 40], [66, 70], [56, 96]], 26, 30), c: '#a58a6a'},
        {e: [0, 120, 90, 60, 0], c: '#a58a6a'},
        {e: [100, 150, 46, 42, 0], c: '#a58a6a'},
      ]} />
      <ellipse cx={104} cy={152} rx={34} ry={26} fill="#f0e2c4" stroke={INK} strokeWidth={4} />
      <path d="M84,146 q10,-6 18,0 M108,146 q10,-6 18,0" stroke="#4a3a2a" strokeWidth={8} fill="none" strokeLinecap="round" />
      {sleep ? <path d="M88,148 q8,4 14,0 M112,148 q8,4 14,0" stroke={INK} strokeWidth={4} fill="none" /> : <g><circle cx={95} cy={147} r={5} fill={INK} /><circle cx={119} cy={147} r={5} fill={INK} /></g>}
      <path d="M98,166 q8,6 16,0" stroke={INK} strokeWidth={4} fill="none" />
    </g>
  );
};

// =================== GLYPTODON (s=1: ~520 wide, ~300 tall) ===================
export const Glypto: React.FC<{x: number; y: number; s?: number; f: number; flip?: boolean; walk?: number; empty?: boolean}> = ({x, y, s = 1, f, flip, walk = 0, empty}) => {
  const st = Math.sin(walk * 0.3) * 10, hb = Math.sin(f * 0.05) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={6} rx={260} ry={16} fill="#20183a" opacity={0.2} />
      {!empty && <Sil shapes={[
        {d: `M${-150 + st},-40 L${-160 + st},0 L${-100 + st},0 Z M${110 - st},-40 L${100 - st},0 L${160 - st},0 Z`, c: '#8a6a44'},
        {d: tube([[-200, -70], [-260, -60], [-300, -40], [-330, -30]], 54, 30), c: '#9a7a4a'},
        {e: [-340, -30, 34, 30, 0], c: '#9a7a4a'},
        {e: [240 + hb * 0.3, -90 + hb * 0.5, 60, 44, 0], c: '#9a7a4a'},
      ]} />}
      {!empty && [0, 1, 2, 3, 4, 5].map(i => { const a = (i / 6) * Math.PI * 2; return <path key={i} d={`M${-340 + Math.cos(a) * 30},${-30 + Math.sin(a) * 26} l${Math.cos(a) * 18},${Math.sin(a) * 18}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />; })}
      <path d="M-230,-30 C-240,-280 230,-280 220,-30 Z" fill="#b8894a" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      {Array.from({length: 4}).map((_, r) => Array.from({length: 7 - r}).map((__, i) => {
        const hx = -180 + i * 60 + r * 30, hy = -60 - r * 50;
        return <path key={`${r}${i}`} d={`M${hx - 24},${hy} l12,-20 h24 l12,20 l-12,20 h-24 Z`} fill="#a87a3e" stroke={INK} strokeWidth={4} />;
      }))}
      <path d="M-230,-30 H220" stroke={INK} strokeWidth={9} />
      {empty && <rect x={-230} y={-34} width={450} height={14} fill="#2a1e12" opacity={0.6} />}
      {!empty && <g><path d="M206,-130 C230,-150 270,-146 284,-124 Z" fill="#a87a3e" stroke={INK} strokeWidth={5} /><circle cx={262} cy={-96 + hb * 0.5} r={8} fill={INK} /></g>}
    </g>
  );
};

// =================== WOOLLY RHINO (s=1: ~600 wide, ~380 tall) ===================
export const WoollyRhino: React.FC<{x: number; y: number; s?: number; f: number; flip?: boolean; walk?: number; snow?: boolean}> = ({x, y, s = 1, f, flip, walk = 0, snow}) => {
  const c = '#7a5a3a', c2 = shade(c, 0.78), st = Math.sin(walk * 0.3) * 14, br = Math.sin(f * 0.08) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={6} rx={280} ry={16} fill="#20183a" opacity={0.2} />
      <Sil shapes={[
        {d: `M${-140 - st},-140 L${-150 - st},0 L${-90 - st},0 L${-80 - st},-140 Z M${100 + st},-140 L${90 + st},0 L${150 + st},0 L${160 + st},-140 Z`, c: c2},
        {d: `M${-190 + st},-150 L${-200 + st},0 L${-130 + st},0 L${-120 + st},-150 Z M${50 - st},-150 L${40 - st},0 L${110 - st},0 L${120 - st},-150 Z`, c},
        {e: [0, -230 + br, 230, 120, 0], c},
        {e: [80, -300 + br, 120, 70, -10], c},
        {d: 'M170,-270 C230,-280 300,-240 320,-170 C326,-140 300,-128 270,-134 L180,-160 Z', c},
      ]} />
      <path d={hem(-220, 200, -130 + br, 22, 9)} fill={c2} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* horns: a long front horn sweeping forward, a small rear horn */}
      <path d="M268,-196 C300,-260 350,-320 410,-360 C380,-300 340,-230 306,-176 Z" fill="#e8dcc0" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M226,-232 C236,-262 250,-282 268,-296 C262,-270 256,-246 250,-226 Z" fill="#e8dcc0" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M200,-300 l10,-30 l16,26 Z" fill={c} stroke={INK} strokeWidth={5} />
      <circle cx={236} cy={-214} r={8} fill={INK} />
      {snow && <g fill="#fff" stroke={INK} strokeWidth={4}><ellipse cx={-40} cy={-345 + br} rx={110} ry={18} /><ellipse cx={80} cy={-366 + br} rx={60} ry={14} /></g>}
    </g>
  );
};

// =================== BISON (prey, s=1: ~560 wide) ===================
export const Bison: React.FC<{x: number; y: number; s?: number; f: number; flip?: boolean; walk?: number; scared?: boolean}> = ({x, y, s = 1, f, flip, walk = 0, scared}) => {
  const c = '#5a3a24', st = Math.sin(walk * 0.3) * 14;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={6} rx={250} ry={14} fill="#20183a" opacity={0.2} />
      <Sil shapes={[
        {d: `M${-150 - st},-130 L${-150 - st},0 L${-100 - st},0 L${-96 - st},-130 Z M${90 + st},-130 L${90 + st},0 L${140 + st},0 L${136 + st},-130 Z`, c: shade(c, 0.8)},
        {d: `M${-190 + st},-130 L${-190 + st},0 L${-140 + st},0 L${-136 + st},-130 Z M${40 - st},-130 L${40 - st},0 L${90 - st},0 L${86 - st},-130 Z`, c},
        {e: [-40, -190, 180, 90, 0], c},
        {e: [90, -240, 130, 110, -10], c: shade(c, 0.85)},
        {e: [210, -190, 70, 64, 0], c},
      ]} />
      <path d="M220,-246 C250,-280 280,-280 290,-262" stroke="#efe6cf" strokeWidth={14} fill="none" strokeLinecap="round" />
      <circle cx={238} cy={-206} r={scared ? 13 : 9} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={241} cy={-206} r={5} fill={INK} />
    </g>
  );
};

// fluffy long-haired lab mouse ("woolly mouse")
export const WoollyMouse: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => {
  const tw = Math.sin(f * 0.5) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-90,-20 C-150,-10 -180,10 -210,0" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" /><path d="M-90,-20 C-150,-10 -180,10 -210,0" stroke="#f0a8b0" strokeWidth={6} fill="none" strokeLinecap="round" />
      {Array.from({length: 22}).map((_, i) => { const a = Math.PI + (i / 21) * Math.PI; return <ellipse key={i} cx={Math.cos(a) * 100} cy={-60 + Math.sin(a) * 70} rx={34} ry={22} transform={`rotate(${(a * 180) / Math.PI + 90} ${Math.cos(a) * 100} ${-60 + Math.sin(a) * 70})`} fill="#c89a5a" stroke={INK} strokeWidth={4} />; })}
      <ellipse cx={0} cy={-60} rx={110} ry={70} fill="#d8aa6a" />
      {[-60, -20, 20, 60].map(fx => <path key={fx} d={`M${fx},-110 q14,30 -4,70`} stroke="#b0844a" strokeWidth={6} fill="none" strokeLinecap="round" />)}
      <circle cx={110} cy={-70} r={46} fill="#e0b47a" stroke={INK} strokeWidth={6} />
      <circle cx={92} cy={-118} r={26} fill="#f0b0b8" stroke={INK} strokeWidth={5} />
      <circle cx={128} cy={-80} r={8} fill={INK} /><circle cx={130} cy={-83} r={3} fill="#fff" />
      <circle cx={156 + tw} cy={-66} r={8} fill="#e86a7a" stroke={INK} strokeWidth={3} />
    </g>
  );
};

// =================== props ===================
export const Pyramid: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round">
    <path d="M0,-420 L-420,0 L420,0 Z" fill="#f2c46a" stroke={INK} strokeWidth={10} />
    <path d="M0,-420 L120,0 L420,0 Z" fill="#d9a24a" stroke={INK} strokeWidth={8} />
    {[1, 2, 3, 4, 5, 6].map(i => <path key={i} d={`M${-i * 60},${-420 + i * 60} H${i * 60}`} stroke="#c8903a" strokeWidth={5} />)}
  </g>
);
export const Spear: React.FC<{x: number; y: number; rot?: number; len?: number}> = ({x, y, rot = -60, len = 300}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d={`M0,0 H${len}`} stroke={INK} strokeWidth={14} strokeLinecap="round" /><path d={`M0,0 H${len}`} stroke="#a0703c" strokeWidth={7} strokeLinecap="round" />
    <path d={`M${len},-14 L${len + 50},0 L${len},14 Z`} fill="#9aa0a8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);
export const Snowflakes: React.FC<{f: number; n?: number; seed?: string}> = ({f, n = 40, seed = 'sf'}) => (
  <g>{Array.from({length: n}).map((_, i) => {
    const x0 = random(`${seed}x${i}`) * W, sp = 1 + random(`${seed}s${i}`) * 2, r = 3 + random(`${seed}r${i}`) * 5;
    return <circle key={i} cx={(x0 + Math.sin(f * 0.03 + i) * 30) % W} cy={(random(`${seed}y${i}`) * H + f * sp) % H} r={r} fill="#fff" opacity={0.85} />;
  })}</g>
);

// =================== backgrounds ===================
export type IceTone = 'snow' | 'steppe' | 'melt' | 'night' | 'warm' | 'desert';
const IT: Record<IceTone, {top: string; bot: string; far: string; mid: string; ground: string; gr2: string}> = {
  snow: {top: '#8fd0ff', bot: '#eaf8ff', far: '#cfe6f6', mid: '#b4d4ea', ground: '#f4faff', gr2: '#d6e8f6'},
  steppe: {top: '#8fd0ff', bot: '#f0f8ff', far: '#d4e8f4', mid: '#b8cfa0', ground: '#e8e2b0', gr2: '#cfc68a'},
  melt: {top: '#79c4ff', bot: '#e8f8e8', far: '#bcdcc8', mid: '#8fc08a', ground: '#9ac06a', gr2: '#7aa64e'},
  night: {top: '#14204a', bot: '#3a4a7a', far: '#2a3a66', mid: '#24345a', ground: '#a8b8d8', gr2: '#8898b8'},
  warm: {top: '#59c2ff', bot: '#e8f8ff', far: '#9ac8a0', mid: '#6aae6a', ground: '#b8c46a', gr2: '#98a44e'},
  desert: {top: '#ffb85a', bot: '#ffe9b0', far: '#f2cf8a', mid: '#eebd6a', ground: '#f2cc7a', gr2: '#ddb05a'},
};
export const IceLand: React.FC<{f: number; tone?: IceTone; gy?: number; snowing?: boolean; peaks?: boolean; grass?: boolean; seed?: string; sunX?: number}> =
  ({f, tone = 'snow', gy = 860, snowing, peaks = true, grass, seed = 'i', sunX = 1580}) => {
  const t = IT[tone];
  return (
    <g>
      <SkyGrad top={t.top} bot={t.bot} />
      {tone !== 'night' ? <g><circle cx={sunX} cy={180} r={140} fill="#fff6c0" opacity={0.35} /><circle cx={sunX} cy={180} r={70} fill={tone === 'desert' ? '#fff0a0' : '#ffe86a'} stroke="#ffb92e" strokeWidth={7} /></g>
        : Array.from({length: 50}).map((_, i) => <circle key={i} cx={random(`n${seed}${i}`) * W} cy={random(`ny${seed}${i}`) * 420} r={1.5 + random(`nr${i}`) * 2} fill="#fff" opacity={0.7} />)}
      {tone !== 'night' && tone !== 'desert' && [[380, 170, 0.9], [1050, 120, 0.7]].map(([cx, cy, cs], i) => (
        <g key={i} transform={`translate(${cx + Math.sin(f * 0.004 + i) * 20} ${cy}) scale(${cs})`} fill="#fff" opacity={0.92}>
          <circle cx={-60} cy={10} r={50} /><circle cx={0} cy={-15} r={65} /><circle cx={70} cy={8} r={48} /><rect x={-110} y={10} width={230} height={48} rx={24} />
        </g>
      ))}
      {peaks && tone !== 'desert' && [[200, 1.0], [620, 1.3], [1100, 0.9], [1560, 1.2], [1900, 0.9]].map(([px, ps], i) => (
        <g key={i}>
          <path d={`M${px - 320 * ps},${gy - 140} L${px},${gy - 140 - 330 * ps} L${px + 320 * ps},${gy - 140} Z`} fill={t.far} stroke={shade(t.far, 0.85)} strokeWidth={5} />
          {(tone === 'snow' || tone === 'steppe' || tone === 'night') && <path d={`M${px - 100 * ps},${gy - 140 - 230 * ps} L${px},${gy - 140 - 330 * ps} L${px + 100 * ps},${gy - 140 - 230 * ps} L${px + 50 * ps},${gy - 140 - 250 * ps} L${px},${gy - 140 - 220 * ps} L${px - 50 * ps},${gy - 140 - 250 * ps} Z`} fill="#fff" />}
        </g>
      ))}
      {tone === 'desert' && <path d={`M-20,${gy - 60} C300,${gy - 160} 700,${gy - 120} 1000,${gy - 90} C1300,${gy - 60} 1600,${gy - 170} 1940,${gy - 100} L1940,${H} L-20,${H} Z`} fill={t.far} />}
      <path d={`M-20,${gy - 70} C300,${gy - 150} 600,${gy - 80} 900,${gy - 110} C1200,${gy - 140} 1500,${gy - 70} 1940,${gy - 120} L1940,${H} L-20,${H} Z`} fill={t.mid} />
      <path d={`M-20,${gy} C400,${gy - 30} 900,${gy + 20} 1940,${gy - 10} L1940,${H} L-20,${H} Z`} fill={t.ground} />
      <path d={`M-20,${gy + 110} C500,${gy + 80} 1200,${gy + 130} 1940,${gy + 100} L1940,${H} L-20,${H} Z`} fill={t.gr2} />
      {(grass || tone === 'steppe' || tone === 'melt' || tone === 'warm') && Array.from({length: 26}).map((_, i) => {
        const gx = random(`gg${seed}${i}`) * W, gyy = gy + 20 + random(`ggy${seed}${i}`) * 190;
        return <path key={i} d={`M${gx},${gyy} l-10,-30 M${gx},${gyy} l2,-38 M${gx},${gyy} l12,-28`} stroke={tone === 'steppe' ? '#a8a050' : '#5f9a3a'} strokeWidth={5} strokeLinecap="round" />;
      })}
      {(tone === 'snow' || tone === 'night') && Array.from({length: 14}).map((_, i) => <ellipse key={i} cx={random(`sd${seed}${i}`) * W} cy={gy + 40 + random(`sdy${seed}${i}`) * 170} rx={30 + random(`sdr${i}`) * 40} ry={8} fill={t.gr2} opacity={0.8} />)}
      {snowing && <Snowflakes f={f} seed={seed} />}
    </g>
  );
};
