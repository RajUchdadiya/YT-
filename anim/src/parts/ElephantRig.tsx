import React from 'react';
import {interpolate, random} from 'remotion';
import {TITLE_FONT} from './Text';

// Bright, acted character rigs (2026-12-21): front-view Elephant, BabyAsleep and Tiger with real expressions.
// Origin of every rig = on the ground, centre. Used by ElephantScenes.tsx; reusable in later videos.
// Female Asian elephants have no long tusks, twin-domed foreheads, small ears and pink freckles.
export const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
export const ip = (f: number, a: number[], b: number[], easing?: (n: number) => number) => interpolate(f, a, b, {...clamp, ...(easing ? {easing} : {})});
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export type P = [number, number];

// tapered tube along a bezier (trunks, tails) + wrinkle rings
const bez = (p: P[], t: number): P => {
  const u = 1 - t, c = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [p.reduce((s, q, i) => s + q[0] * c[i], 0), p.reduce((s, q, i) => s + q[1] * c[i], 0)];
};
export const tube = (p: P[], r0: number, r1: number, n = 26) => {
  const L: string[] = [], R: string[] = [], rings: [P, P, P][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = bez(p, Math.max(0, t - 0.01)), b = bez(p, Math.min(1, t + 0.01)), c = bez(p, t);
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d;
    const r = lerp(r0, r1, Math.pow(t, 0.8));
    L.push(`${(c[0] + nx * r).toFixed(1)},${(c[1] + ny * r).toFixed(1)}`);
    R.unshift(`${(c[0] - nx * r).toFixed(1)},${(c[1] - ny * r).toFixed(1)}`);
    if (i > 2 && i < n - 1 && i % 2 === 0) rings.push([[c[0] + nx * r * 0.86, c[1] + ny * r * 0.86], [c[0] + (b[0] - a[0]) / d * r * 0.3, c[1] + (b[1] - a[1]) / d * r * 0.3], [c[0] - nx * r * 0.86, c[1] - ny * r * 0.86]]);
  }
  return {d: `M${L.join(' L')} L${R.join(' L')} Z`, rings};
};

export type Skin = {hi: string; base: string; lo: string; line: string; pink: string};
export const MAA: Skin = {hi: '#c3c8dc', base: '#969dba', lo: '#666d90', line: '#3b4062', pink: '#e9a9a6'};
export const AUNT1: Skin = {hi: '#cbbfc8', base: '#a393a3', lo: '#746577', line: '#453b49', pink: '#eab0a4'};
export const AUNT2: Skin = {hi: '#b5c6cf', base: '#889daa', lo: '#5b707e', line: '#33454f', pink: '#e3a8a4'};
const BABY: Skin = {hi: '#dde1f0', base: '#b4bad4', lo: '#8389ac', line: '#4a5075', pink: '#f2b8b8'};

const useId = () => React.useId().replace(/:/g, '');
const SkinDefs: React.FC<{u: string; s: Skin}> = ({u, s}) => (
  <defs>
    <radialGradient id={`h${u}`} cx="0.42" cy="0.22" r="0.85"><stop offset="0" stopColor={s.hi} /><stop offset="0.5" stopColor={s.base} /><stop offset="1" stopColor={s.lo} /></radialGradient>
    <linearGradient id={`l${u}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={s.base} /><stop offset="0.35" stopColor={s.hi} /><stop offset="1" stopColor={s.lo} /></linearGradient>
    <linearGradient id={`d${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s.base} /><stop offset="1" stopColor={s.lo} /></linearGradient>
    <radialGradient id={`e${u}`} cx="0.5" cy="0.55" r="0.6"><stop offset="0" stopColor={s.pink} /><stop offset="0.65" stopColor={s.pink} stopOpacity="0.75" /><stop offset="1" stopColor={s.pink} stopOpacity="0" /></radialGradient>
  </defs>
);

export type Mood = 'soft' | 'angry' | 'scared' | 'sly';
export const Eye: React.FC<{x: number; y: number; r: number; side: 1 | -1; mood: Mood; blink?: number; look?: P; iris: string; lid: string; line: string}> = ({x, y, r, side, mood, blink = 0, look = [0, 0], iris, lid, line}) => {
  const u = useId();
  const ir = r * (mood === 'scared' ? 0.42 : 0.66), pr = ir * (mood === 'scared' ? 0.42 : 0.6);
  // upper lid = a slanted cover: angry slopes down to the nose, soft slightly down on the outside
  const open = {soft: 0.34, angry: 0.36, scared: -0.1, sly: 0.52}[mood], slant = {soft: -0.16, angry: 0.5, scared: -0.25, sly: 0.3}[mood];
  const cover = lerp(open, 2.1, blink) * r, inner = y - r + cover + slant * r * 0.7, outer = y - r + cover - slant * r * 0.7;
  const xi = x - side * r * 1.35, xo = x + side * r * 1.35, cx = x + look[0] * r * 0.34, cy = y + look[1] * r * 0.34;
  return (
    <g>
      <clipPath id={`c${u}`}><ellipse cx={x} cy={y} rx={r} ry={r * 1.06} /></clipPath>
      <ellipse cx={x} cy={y} rx={r} ry={r * 1.06} fill="#fffdf6" />
      <g clipPath={`url(#c${u})`}>
        <circle cx={cx} cy={cy + r * 0.06} r={ir} fill={iris} />
        <circle cx={cx} cy={cy + r * 0.06} r={pr} fill="#140d10" />
        <circle cx={cx - ir * 0.34} cy={cy - ir * 0.36} r={ir * 0.32} fill="#fff" />
        <circle cx={cx + ir * 0.34} cy={cy + ir * 0.42} r={ir * 0.15} fill="#fff" opacity={0.8} />
        <path d={`M${xi},${y - r * 2} L${xi},${inner} Q${x},${(inner + outer) / 2 - r * 0.12} ${xo},${outer} L${xo},${y - r * 2} Z`} fill={lid} />
        <path d={`M${xi},${inner} Q${x},${(inner + outer) / 2 - r * 0.12} ${xo},${outer}`} fill="none" stroke={line} strokeWidth={r * 0.2} />
      </g>
      <ellipse cx={x} cy={y} rx={r} ry={r * 1.06} fill="none" stroke={line} strokeWidth={r * 0.14} />
    </g>
  );
};

// adult elephant, front view, about 1000 units high
type ElProps = {x: number; y: number; s: number; f: number; skin?: Skin; mood?: Mood; trunk?: 'down' | 'up' | 'curl'; trunkK?: number;
  ears?: number; mouth?: number; legL?: number; look?: P; blink?: number; seed?: number; flip?: boolean; lean?: number; lash?: boolean};
export const Elephant: React.FC<ElProps> = ({x, y, s, f, skin = MAA, mood = 'soft', trunk = 'down', trunkK = 1, ears = 0, mouth = 0, legL = 0, look = [0, 0], blink = 0, seed = 0, flip, lean = 0, lash}) => {
  const u = useId(), k = skin, sw = Math.sin(f * 0.07 + seed), br = Math.sin(f * 0.09 + seed) * 5;
  const flap = (6 + 12 * ears) * Math.sin(f * (0.1 + 0.22 * ears) + seed) + 16 * ears;
  const down: P[] = [[0, -640], [6, -430], [-20 + sw * 34, -250], [46 + sw * 70, -128]];
  const up: P[] = [[0, -640], [120, -400], [366, -400], [300 + sw * 10, -830]];
  const curl: P[] = [[0, -640], [10, -380], [-150 + sw * 16, -220], [-206 + sw * 20, -392]];
  const to = trunk === 'up' ? up : trunk === 'curl' ? curl : down;
  const T = tube(down.map((p, i) => [lerp(p[0], to[i][0], trunkK), lerp(p[1], to[i][1], trunkK)] as P), 84, 36);
  const leg = (lx: number, w: number, top: number, lift: number, fill: string, back?: boolean) => (
    <g transform={`translate(0 ${-lift})`}>
      <path d={`M${lx - w / 2},${top} L${lx - w / 2 - 6},-42 Q${lx - w / 2 - 12},0 ${lx - w / 2 + 16},0 L${lx + w / 2 - 16},0 Q${lx + w / 2 + 12},0 ${lx + w / 2 + 6},-42 L${lx + w / 2},${top} Z`} fill={fill} stroke={k.line} strokeWidth={7} strokeLinejoin="round" />
      {!back && [-0.32, 0, 0.32].map(q => <path key={q} d={`M${lx + q * w - 19},-3 Q${lx + q * w - 19},-34 ${lx + q * w},-34 Q${lx + q * w + 19},-34 ${lx + q * w + 19},-3 Z`} fill="#f4e6d6" stroke={k.line} strokeWidth={4} />)}
      {!back && [0.42, 0.55, 0.68].map(q => <path key={q} d={`M${lx - w * 0.36},${top * (1 - q)} q${w * 0.36},16 ${w * 0.7},-2`} fill="none" stroke={k.line} strokeWidth={4} opacity={0.35} strokeLinecap="round" />)}
    </g>
  );
  const ear = (side: 1 | -1) => (
    <g transform={`translate(${side * 150} -800) rotate(${-side * flap}) scale(${side} 1)`}>
      <path d="M-30,-70 C40,-150 190,-150 246,-70 C286,-8 262,70 220,120 C196,160 170,232 128,238 C92,240 82,190 40,160 C6,136 -30,110 -40,60 Z" fill={`url(#d${u})`} stroke={k.line} strokeWidth={8} strokeLinejoin="round" />
      <path d="M10,-52 C60,-108 164,-106 206,-52 C234,-10 214,48 182,92 C160,124 146,176 122,184 C98,180 92,146 56,120 C24,98 6,60 10,-52 Z" fill={`url(#e${u})`} />
      <path d="M40,-20 C90,0 130,40 140,110 M70,-50 C130,-40 170,0 178,40" fill="none" stroke={k.line} strokeWidth={4} opacity={0.22} strokeLinecap="round" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${lean})`}>
      <SkinDefs u={u} s={k} />
      <ellipse cx={0} cy={6} rx={330} ry={40} fill="#1d4a22" opacity={0.35} />
      {leg(-205, 140, -380, 0, k.lo, true)}{leg(205, 140, -380, 0, k.lo, true)}
      {leg(-142, 172, -470, legL, `url(#l${u})`)}{leg(142, 172, -470, 0, `url(#l${u})`)}
      <path d={`M-296,${-520 + br} C-330,-840 -180,-930 0,-930 C180,-930 330,-840 296,${-520 + br} C286,-330 180,-286 0,-286 C-180,-286 -286,-330 -296,${-520 + br} Z`} fill={`url(#d${u})`} stroke={k.line} strokeWidth={8} />
      <g transform={`translate(0 ${br * 0.8}) rotate(${sw * 1.3} 0 -640)`}>
        {ear(-1)}{ear(1)}
        {/* the mouth opens behind the trunk */}
        <path d={`M-128,-622 Q-20,-560 92,-590 Q84,${-560 + 150 * mouth} -30,${-560 + 200 * mouth} Q-124,${-580 + 170 * mouth} -128,-622 Z`} fill="#7c1f2e" stroke={k.line} strokeWidth={8} />
        {mouth > 0.15 && <ellipse cx={-44} cy={-560 + 118 * mouth} rx={40} ry={34 * mouth} fill="#ee7d86" />}
        <path d="M0,-968 C40,-1020 150,-1010 182,-900 C210,-810 206,-700 160,-636 C130,-592 70,-580 0,-580 C-70,-580 -130,-592 -160,-636 C-206,-700 -210,-810 -182,-900 C-150,-1010 -40,-1020 0,-968 Z" fill={`url(#h${u})`} stroke={k.line} strokeWidth={8} strokeLinejoin="round" />
        <path d="M0,-962 Q8,-900 0,-850" fill="none" stroke={k.line} strokeWidth={5} opacity={0.3} strokeLinecap="round" />
        {[-30, -14, 4, 20].map((h, i) => <path key={i} d={`M${h * 2.4},-992 q${h * 0.5 + sw * 5},-26 ${h * 0.9 + sw * 9},-40`} fill="none" stroke={k.line} strokeWidth={5} strokeLinecap="round" opacity={0.7} />)}
        <path d={T.d} fill={`url(#l${u})`} stroke={k.line} strokeWidth={8} strokeLinejoin="round" />
        <path d="M-88,-668 Q-60,-740 0,-744 Q60,-740 88,-668 Q80,-600 0,-600 Q-80,-600 -88,-668 Z" fill={k.base} />
        {[-706, -676, -646].map((yy, i) => <path key={yy} d={`M${-56 - i * 6},${yy} Q0,${yy + 20} ${56 + i * 6},${yy}`} fill="none" stroke={k.line} strokeWidth={5} opacity={0.38} strokeLinecap="round" />)}
        {T.rings.map((r, i) => <path key={i} d={`M${r[0]} Q${r[1]} ${r[2]}`} fill="none" stroke={k.line} strokeWidth={5} opacity={0.36} strokeLinecap="round" />)}
        {Array.from({length: 16}).map((_, i) => <circle key={i} cx={(random(`fx${i}${seed}`) - 0.5) * 150} cy={-900 + random(`fy${i}${seed}`) * 220} r={4 + random(`fr${i}`) * 6} fill={k.pink} opacity={0.65} />)}
        {([-1, 1] as const).map(d => (
          <g key={d}>
            <ellipse cx={d * 112} cy={-752} rx={62} ry={60} fill={k.lo} opacity={0.4} />
            <Eye x={d * 112} y={-756} r={45} side={d} mood={mood} blink={blink} look={look} iris="#a5601f" lid={k.base} line={k.line} />
            {lash && [0, 1, 2].map(i => <path key={i} d={`M${d * (138 + i * 9)},${-792 + i * 13} l${d * 20},${-18 + i * 5}`} stroke={k.line} strokeWidth={6} strokeLinecap="round" />)}
            <path d={mood === 'angry' ? `M${d * 48},-790 Q${d * 100},-846 ${d * 176},-846` : `M${d * 62},-832 Q${d * 118},-862 ${d * 172},-822`} fill="none" stroke={k.line} strokeWidth={mood === 'angry' ? 17 : 11} strokeLinecap="round" />
          </g>
        ))}
        {mood === 'soft' && [-1, 1].map(d => <ellipse key={d} cx={d * 140} cy={-676} rx={30} ry={17} fill="#f08f95" opacity={0.45} />)}
        <path d="M-150,-930 Q-90,-1000 -40,-972" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" opacity={0.4} />
      </g>
    </g>
  );
};

// baby, asleep on its side, facing left
export const BabyAsleep: React.FC<{x: number; y: number; s: number; f: number; zzz?: boolean}> = ({x, y, s, f, zzz = true}) => {
  const u = useId(), k = BABY, b = Math.sin(f * 0.1), T = tube([[-262, -118], [-392, -96], [-372, 24], [-214, -20]], 46, 21);
  const foot = (fx: number, fy: number, rot: number) => (
    <g transform={`translate(${fx} ${fy}) rotate(${rot})`}>
      <path d="M-46,-60 Q-44,-112 0,-112 Q44,-112 46,-60 L50,10 Q46,34 0,34 Q-46,34 -50,10 Z" fill={`url(#l${u})`} stroke={k.line} strokeWidth={7} strokeLinejoin="round" />
      {[-26, 0, 26].map(q => <path key={q} d={`M${q - 12},31 Q${q - 12},8 ${q},8 Q${q + 12},8 ${q + 12},31 Z`} fill="#fbeee0" stroke={k.line} strokeWidth={3} />)}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <SkinDefs u={u} s={k} />
      <ellipse cx={0} cy={6} rx={390} ry={44} fill="#1d4a22" opacity={0.35} />
      <path d={`M296,-170 Q372,-130 ${352 + b * 5},-52`} fill="none" stroke={k.line} strokeWidth={17} strokeLinecap="round" />
      {foot(238, -46, 58)}
      <g transform={`translate(0 ${-b * 3}) scale(1 ${1 + b * 0.022})`}>
        <path d="M-160,-30 C-190,-250 -40,-330 110,-316 C270,-300 334,-190 316,-76 C308,-14 250,0 120,0 L-90,0 Z" fill={`url(#h${u})`} stroke={k.line} strokeWidth={8} strokeLinejoin="round" />
        <path d="M-60,-20 Q120,-70 290,-30 Q250,-4 120,-4 L-60,-4 Z" fill={k.lo} opacity={0.45} />
        <path d="M0,-296 Q110,-326 210,-276" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" opacity={0.5} />
      </g>
      {foot(70, -38, 74)}{foot(-20, -36, 84)}
      <g transform={`rotate(${b * 1.2} -100 -60)`}>
        <path d="M-150,-330 C-60,-352 6,-270 0,-170 C-4,-60 -70,-6 -160,-8 C-250,-10 -316,-60 -314,-150 C-312,-250 -240,-312 -150,-330 Z" fill={`url(#h${u})`} stroke={k.line} strokeWidth={8} />
        {[-34, -14, 6, 26].map((h, i) => <path key={i} d={`M${-160 + h},-326 q${h * 0.4},-30 ${h * 0.9 + b * 4},-46`} fill="none" stroke={k.line} strokeWidth={6} strokeLinecap="round" />)}
        <path d={T.d} fill={`url(#l${u})`} stroke={k.line} strokeWidth={7} strokeLinejoin="round" />
        <path d="M-300,-168 Q-250,-196 -226,-150 Q-222,-90 -270,-78 Q-312,-90 -300,-168 Z" fill={k.base} />
        {T.rings.map((r, i) => <path key={i} d={`M${r[0]} Q${r[1]} ${r[2]}`} fill="none" stroke={k.line} strokeWidth={4} opacity={0.32} strokeLinecap="round" />)}
        <path d="M-252,-172 Q-218,-140 -178,-168" fill="none" stroke={k.line} strokeWidth={10} strokeLinecap="round" />
        {[0, 1, 2].map(i => <path key={i} d={`M${-238 + i * 24},${-158 + (i % 2) * 6} l${-4 + i * 4},18`} stroke={k.line} strokeWidth={6} strokeLinecap="round" />)}
        <path d="M-252,-216 Q-216,-232 -186,-214" fill="none" stroke={k.line} strokeWidth={8} strokeLinecap="round" />
        <ellipse cx={-196} cy={-112} rx={34} ry={20} fill="#ff8f98" opacity={0.6} />
        <path d="M-236,-66 Q-206,-44 -178,-66" fill="none" stroke={k.line} strokeWidth={8} strokeLinecap="round" />
        <g transform={`rotate(${b * 4} -110 -250)`}>
          <path d="M-118,-256 C-40,-300 60,-262 66,-170 C70,-96 30,-40 -22,-26 C-60,-20 -76,-62 -106,-92 C-140,-130 -150,-220 -118,-256 Z" fill={`url(#d${u})`} stroke={k.line} strokeWidth={8} />
          <path d="M-96,-226 C-36,-258 36,-226 38,-164 C40,-110 14,-72 -20,-60 C-46,-60 -58,-92 -80,-112 C-108,-142 -116,-200 -96,-226 Z" fill={`url(#e${u})`} />
        </g>
      </g>
      {zzz && [0, 1, 2].map(i => {
        const p = ((f * 0.014 + i / 3) % 1);
        return <text key={i} x={-300 - p * 60 + Math.sin(p * 9) * 14} y={-330 - p * 190} fontSize={54 + p * 50} fontFamily={TITLE_FONT} fontWeight={800} fill="#fff" stroke="#3b4a86" strokeWidth={12} style={{paintOrder: 'stroke'}} opacity={Math.sin(p * Math.PI)}>Z</text>;
      })}
    </g>
  );
};

// tiger, front view, crouching, about 700 units high
const TL = '#4a2208';
export const Tiger: React.FC<{x: number; y: number; s: number; f: number; mood?: Mood; look?: P; blink?: number; lift?: number; step?: number}> = ({x, y, s, f, mood = 'sly', look = [0, 0], blink = 0, lift = 0, step = 0}) => {
  const u = useId(), scared = mood === 'scared', sh = scared ? Math.sin(f * 2.2) * 5 : 0, ts = Math.sin(f * 0.13);
  const tail = tube([[190, -330], [390, -400], [360 + ts * 40, -700], [470 + ts * 70, -690]], 36, 27);
  const st = (d: string, key: string) => <path key={key} d={d} fill={TL} />;
  const paw = (px: number, up: number) => (
    <g transform={`translate(${px} ${-up})`}>
      <path d="M-74,-200 Q-70,-290 0,-290 Q70,-290 74,-200 L82,-50 Q92,0 50,0 L-50,0 Q-92,0 -82,-50 Z" fill={`url(#b${u})`} stroke={TL} strokeWidth={8} strokeLinejoin="round" />
      {st('M-78,-190 Q-30,-168 -8,-184 Q-34,-150 -80,-160 Z', '1')}{st('M78,-150 Q30,-128 8,-144 Q34,-110 81,-120 Z', '2')}
      <path d="M-84,-46 Q-90,0 -50,0 L50,0 Q90,0 84,-46 Q0,-84 -84,-46 Z" fill="#fff4e2" stroke={TL} strokeWidth={6} />
      {[-26, 26].map(q => <path key={q} d={`M${q},-4 L${q},-34`} stroke={TL} strokeWidth={6} strokeLinecap="round" />)}
    </g>
  );
  return (
    <g transform={`translate(${x + sh} ${y}) scale(${s})`}>
      <defs>
        <radialGradient id={`o${u}`} cx="0.45" cy="0.25" r="0.85"><stop offset="0" stopColor="#ffc05a" /><stop offset="0.55" stopColor="#f7922a" /><stop offset="1" stopColor="#c95f12" /></radialGradient>
        <linearGradient id={`b${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ee8420" /><stop offset="1" stopColor="#ffb04a" /></linearGradient>
      </defs>
      <ellipse cx={0} cy={6} rx={330} ry={40} fill="#1d4a22" opacity={0.35} />
      <path d={tail.d} fill="#f28a24" stroke={TL} strokeWidth={8} />
      {tail.rings.filter((_, i) => i % 2 === 0).map((r, i) => <path key={i} d={`M${r[0]} Q${r[1]} ${r[2]}`} fill="none" stroke={TL} strokeWidth={18} />)}
      <path d="M-250,-20 C-310,-360 -190,-520 0,-520 C190,-520 310,-360 250,-20 Z" fill={`url(#o${u})`} stroke={TL} strokeWidth={8} />
      {[-1, 1].map(d => <g key={d} transform={`scale(${d} 1)`}>{st('M262,-330 Q190,-330 150,-380 Q196,-300 270,-286 Z', 'a')}{st('M276,-220 Q200,-220 160,-262 Q204,-184 274,-176 Z', 'b')}{st('M266,-112 Q210,-120 176,-150 Q206,-84 262,-70 Z', 'c')}</g>)}
      {paw(-128, step > 0 ? step : 0)}{paw(128, step < 0 ? -step : 0)}
      <g transform={`translate(0 ${-lift + Math.sin(f * 0.09) * 4}) rotate(${scared ? 0 : Math.sin(f * 0.06) * 2} 0 -420)`}>
        {([-1, 1] as const).map(d => (
          <g key={d} transform={`translate(${d * 158} -606) rotate(${d * (scared ? 46 : 12)}) scale(${d} 1)`}>
            <path d="M-64,34 C-72,-60 -20,-112 34,-98 C84,-84 92,-10 64,52 Z" fill="#f28a24" stroke={TL} strokeWidth={8} />
            <path d="M-32,22 C-38,-34 -8,-66 26,-58 C54,-48 56,-6 40,30 Z" fill="#ffd8c4" />
          </g>
        ))}
        <path d="M0,-660 C130,-664 226,-580 232,-450 C262,-420 254,-350 214,-318 C180,-236 90,-196 0,-196 C-90,-196 -180,-236 -214,-318 C-254,-350 -262,-420 -232,-450 C-226,-580 -130,-664 0,-660 Z" fill={`url(#o${u})`} stroke={TL} strokeWidth={9} />
        {[-1, 1].map(d => (
          <g key={d} transform={`scale(${d} 1)`}>
            <path d="M206,-330 C256,-350 244,-420 214,-400 C176,-380 130,-330 116,-262 C150,-262 186,-286 206,-330 Z" fill="#fff4e2" />
            {st('M232,-470 Q176,-470 142,-500 Q172,-430 238,-426 Z', 'a')}{st('M236,-384 Q190,-392 162,-410 Q184,-352 226,-342 Z', 'b')}
            {st('M66,-654 Q60,-590 28,-556 Q88,-586 106,-644 Z', 'c')}{st('M150,-618 Q136,-572 104,-556 Q160,-560 178,-592 Z', 'd')}
          </g>
        ))}
        {st('M-15,-660 Q-10,-590 0,-560 Q10,-590 15,-660 Z', 'm')}
        {([-1, 1] as const).map(d => (
          <g key={d}>
            <ellipse cx={d * 96} cy={-500} rx={66} ry={40} fill="#fff4e2" />
            <Eye x={d * 98} y={-452} r={scared ? 60 : 52} side={d} mood={mood} blink={blink} look={look} iris="#d7e04a" lid="#f28a24" line={TL} />
            <path d={scared ? `M${d * 46},-560 Q${d * 100},-582 ${d * 156},-530` : `M${d * 42},-486 Q${d * 90},-540 ${d * 168},-534`} fill="none" stroke={TL} strokeWidth={18} strokeLinecap="round" />
          </g>
        ))}
        <path d="M-92,-330 C-96,-392 -30,-398 0,-380 C30,-398 96,-392 92,-330 C92,-280 50,-258 0,-258 C-50,-258 -92,-280 -92,-330 Z" fill="#fff9ee" />
        {scared ? (
          <path d="M-62,-288 Q-40,-318 -20,-292 T20,-292 T62,-288 Q40,-256 0,-256 Q-40,-256 -62,-288 Z" fill="#6d1a22" stroke={TL} strokeWidth={8} strokeLinejoin="round" />
        ) : (
          <g>
            <path d="M-94,-332 Q0,-262 94,-332 Q80,-222 0,-218 Q-80,-222 -94,-332 Z" fill="#7a1b26" stroke={TL} strokeWidth={8} strokeLinejoin="round" />
            <path d="M-50,-250 Q0,-290 50,-250 Q24,-224 0,-224 Q-24,-224 -50,-250 Z" fill="#f07c86" />
            {[-1, 1].map(d => <path key={d} d={`M${d * 70},-318 L${d * 56},-262 L${d * 38},-303 Z`} fill="#fff" stroke={TL} strokeWidth={4} strokeLinejoin="round" />)}
          </g>
        )}
        <path d="M-40,-402 Q0,-420 40,-402 Q34,-362 0,-352 Q-34,-362 -40,-402 Z" fill="#e8747c" stroke={TL} strokeWidth={7} strokeLinejoin="round" />
        {[-1, 1].map(d => [0, 1, 2].map(i => <path key={`${d}${i}`} d={`M${d * 100},${-336 + i * 22} Q${d * 180},${-352 + i * 32} ${d * 262},${-350 + i * 44}`} fill="none" stroke="#fff" strokeWidth={5} opacity={0.9} strokeLinecap="round" />))}
        {scared && [0, 1].map(i => { const p = ((f * 0.05 + i * 0.5) % 1); return <path key={i} d="M0,-26 Q22,8 0,18 Q-22,8 0,-26 Z" transform={`translate(${i ? 214 : -222} ${-560 + p * 150}) scale(1.5)`} fill="#8fdcff" stroke="#3b87c0" strokeWidth={3} opacity={1 - p * 0.7} />; })}
      </g>
    </g>
  );
};
// the tiger's head from behind, close to the lens
export const TigerBack: React.FC<{f: number; x?: number}> = ({f, x = 250}) => (
  <g transform={`translate(${x + Math.sin(f * 1.8) * 3} 1960)`} stroke={TL} strokeWidth={9} strokeLinejoin="round">
    {[-1, 1].map(d => <g key={d} transform={`translate(${d * 150} -318) scale(${d} 1) rotate(20)`}><path d="M-70,50 C-78,-60 -20,-112 40,-96 C92,-80 98,0 66,60 Z" fill="#d9761a" /><ellipse cx={8} cy={-22} rx={26} ry={30} fill="#fff4e2" stroke="none" /></g>)}
    <path d="M-330,60 C-300,-90 -238,-130 -226,-190 C-214,-330 -110,-380 0,-380 C110,-380 214,-330 226,-190 C238,-130 300,-90 330,60 Z" fill="#f28a24" />
    {[0, 1, 2].map(i => <path key={i} d={`M${-150 + i * 14},${-300 + i * 84} Q0,${-262 + i * 84} ${150 - i * 14},${-300 + i * 84} Q0,${-216 + i * 84} ${-150 + i * 14},${-300 + i * 84} Z`} fill={TL} stroke="none" />)}
  </g>
);
