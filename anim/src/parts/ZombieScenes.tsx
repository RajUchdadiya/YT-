import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {TITLE_FONT} from './Text';
import {Eye, Mood, P} from './ElephantRig';
import {BrightTitle} from './ElephantScenes';

// "Zombie Cockroach" (Hindi channel, 2026-12-21): spooky comedy, no moral, no gore. Real behaviour: the emerald
// cockroach wasp (Ampulex compressa) stings a cockroach in the thorax, then the brain; it can still walk but won't
// start by itself. The wasp leads it by an antenna "like a dog on a leash" to a burrow, lays an egg on its leg and
// closes the hole. Cockroaches that kick with their spiny hind legs often get away (Catania 2018).
// Every character stays fully inside x 60..1020 in every shot.
const W = 1080, H = 1920;
const useId = () => React.useId().replace(/:/g, '');
export const RL = '#3a1408', WL = '#06302c';

// world point -> local point of a rig placed at (x, y) with rotation r and scale s
export const loc = (p: P, x: number, y: number, s: number, r = 0, flip = false): P => {
  const a = -r * Math.PI / 180, dx = p[0] - x, dy = p[1] - y;
  const lx = (dx * Math.cos(a) - dy * Math.sin(a)) / s, ly = (dx * Math.sin(a) + dy * Math.cos(a)) / s;
  return [flip ? -lx : lx, ly];
};
const ZEye: React.FC<{x: number; y: number; r: number; f: number; dir?: number}> = ({x, y, r, f, dir = 1}) => {
  let d = ''; for (let i = 0; i <= 60; i++) { const t = i / 60, a = t * Math.PI * 5, q = t * r * 0.8; d += `${i ? 'L' : 'M'}${(Math.cos(a) * q).toFixed(1)},${(Math.sin(a) * q).toFixed(1)} `; }
  return <g transform={`translate(${x} ${y})`}><circle r={r} fill="#e9ff9a" stroke={RL} strokeWidth={8} /><path d={d} transform={`rotate(${f * 5 * dir}) scale(${dir} 1)`} fill="none" stroke="#3f9a1f" strokeWidth={r * 0.17} strokeLinecap="round" /></g>;
};

export type Leg = [P, P, P]; // hip, knee, foot
export const LEGS: Leg[] = [[[110, -90], [190, -100], [226, 0]], [[-10, -80], [30, -40], [70, 0]], [[-120, -84], [-200, -120], [-262, 0]]];
export const FAR: Leg[] = [[[70, -90], [130, -80], [140, -16]], [[-50, -80], [-60, -40], [-40, -16]], [[-150, -90], [-160, -70], [-196, -16]]];
type RoachProps = {x: number; y: number; s: number; f: number; r?: number; flip?: boolean; zombie?: boolean; mood?: Mood; look?: P; mouth?: 'smile' | 'shock' | 'dead' | 'yell';
  ants?: [P, P][]; legs?: Leg[]; headTilt?: number; egg?: boolean | number; shades?: boolean; walk?: number; shadesAt?: [number, number, number]; dog?: number; far?: Leg[]};
// American cockroach, side view with the face turned to us, facing right. About 640 wide, 330 high without antennae.
export const Roach: React.FC<RoachProps> = ({x, y, s, f, r = 0, flip, zombie, mood = 'soft', look = [0, 0], mouth = 'smile', ants, legs = LEGS, headTilt = 0, egg, shades, walk, shadesAt, dog = 0, far = FAR}) => {
  const step = (l: Leg, ph: number): Leg => walk === undefined ? l : [l[0], [l[1][0] + Math.cos(ph) * 14, l[1][1] - Math.max(0, Math.sin(ph)) * 16], [l[2][0] + Math.cos(ph) * 28, l[2][1] - Math.max(0, Math.sin(ph)) * 30]];
  const u = useId(), b = Math.sin(f * 0.1) * 3, c = zombie ? ['#c9a05a', '#8d6a2c', '#5a4518'] : ['#e58a3c', '#b04f1a', '#6e2a0c'];
  const A = ants ?? [[[260, -470], [70, -520]], [[330, -470], [420, -400]]] as [P, P][];
  const leg = (l: Leg, i: number, far: boolean) => { const [h, k, t] = l, d = `M${h} L${k} L${t}`, col = far ? c[2] : c[1]; return (
    <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke={RL} strokeWidth={36} /><path d={d} stroke={col} strokeWidth={23} />
      {[0.3, 0.55, 0.8].map(q => { const px = k[0] + (t[0] - k[0]) * q, py = k[1] + (t[1] - k[1]) * q; return <path key={q} d={`M${px},${py} l${i === 0 ? 24 : -24},-7`} stroke={RL} strokeWidth={7} />; })}
      <path d={`M${t} l${i === 2 ? -20 : 22},-2`} stroke={RL} strokeWidth={14} /></g>); };
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${flip ? -s : s} ${s})`}>
      <defs>
        <radialGradient id={`w${u}`} cx="0.5" cy="0.12" r="0.95"><stop offset="0" stopColor={c[0]} /><stop offset="0.55" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></radialGradient>
        <radialGradient id={`h${u}`} cx="0.42" cy="0.25" r="0.85"><stop offset="0" stopColor={zombie ? '#d9e08a' : '#f3a65c'} /><stop offset="0.6" stopColor={zombie ? '#a0a94a' : '#c4642a'} /><stop offset="1" stopColor={zombie ? '#5f6d24' : '#833612'} /></radialGradient>
      </defs>
      {far.map((l, i) => leg(step(l, (walk ?? 0) + (i % 2 ? 0 : Math.PI)), i, true))}
      <g transform={`translate(0 ${b})`}>
        <path d="M-300,-120 l-58,-26 M-296,-98 l-60,2" stroke={RL} strokeWidth={14} strokeLinecap="round" />
        <path d="M-300,-112 C-250,-40 60,-24 170,-84 L150,-170 L-280,-160 Z" fill="#d79a5a" stroke={RL} strokeWidth={8} strokeLinejoin="round" />
        {[-210, -140, -70, 0, 70].map(q => <path key={q} d={`M${q},-120 q-12,34 2,64`} stroke={RL} strokeWidth={6} opacity={0.55} fill="none" />)}
        <path d="M-330,-112 C-300,-230 -110,-292 60,-272 C130,-262 168,-210 160,-130 C40,-88 -200,-80 -330,-112 Z" fill={`url(#w${u})`} stroke={RL} strokeWidth={9} strokeLinejoin="round" />
        <path d="M130,-240 C-20,-220 -190,-170 -318,-116 M90,-268 C-40,-262 -170,-222 -260,-170 M140,-190 C20,-160 -110,-122 -220,-104" fill="none" stroke={RL} strokeWidth={6} opacity={0.5} />
        <path d="M60,-262 C-40,-262 -120,-242 -180,-214" fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" opacity={0.4} />
      </g>
      {legs.map((l, i) => leg(step(l, (walk ?? 0) + (i % 2 ? Math.PI : 0)), i, false))}
      {egg && <ellipse cx={0} cy={0} rx={19} ry={36} transform={`translate(176 -74) rotate(-12) scale(${Number(egg)})`} fill="#fffef0" stroke="#7a7350" strokeWidth={6} />}
      <path d="M84,-284 C180,-318 250,-250 236,-130 C226,-82 150,-70 104,-104 C60,-150 52,-250 84,-284 Z" fill={zombie ? '#d8c98a' : '#f0c27a'} stroke={RL} strokeWidth={9} />
      <path d="M124,-246 C170,-262 190,-216 170,-196 C190,-168 176,-126 138,-130 C108,-150 126,-184 128,-196 C106,-214 106,-238 124,-246 Z" fill={c[2]} opacity={0.75} />
      <g transform={`translate(262 ${-196 + b}) rotate(${headTilt})`}>
        {A.map(([m, t], i) => { const q = (p: P): P => { const a = -headTilt * Math.PI / 180, dx = p[0] - 262, dy = p[1] + 196; return [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)]; }; const d = `M${i ? 34 : -28},-92 Q${q(m)} ${q(t)}`; return <g key={i} fill="none" strokeLinecap="round"><path d={d} stroke={RL} strokeWidth={17} /><path d={d} stroke={zombie ? '#a0a94a' : '#c4642a'} strokeWidth={6} /></g>; })}
        <path d="M0,-110 C76,-112 116,-62 110,0 C104,60 62,104 0,108 C-62,104 -104,60 -110,0 C-116,-62 -76,-112 0,-110 Z" fill={`url(#h${u})`} stroke={RL} strokeWidth={9} />
        {zombie ? <><ZEye x={-44} y={-22} r={45} f={f} /><ZEye x={50} y={-18} r={36} f={f} dir={-1} /></>
          : ([-1, 1] as const).map(d => <Eye key={d} x={d * 48} y={-20} r={42} side={d} mood={mood} look={look} iris="#7a3a10" lid="#d9803e" line={RL} />)}
        {(shades || shadesAt) && <g transform={shadesAt ? `translate(${shadesAt[0]} ${shadesAt[1]}) rotate(${shadesAt[2]})` : undefined} fill="#15171f" stroke="#15171f" strokeWidth={8} strokeLinejoin="round">{[-1, 1].map(d => <path key={d} d={`M${d * 8},-42 L${d * 96},-50 Q${d * 98},14 ${d * 54},16 Q${d * 12},14 ${d * 8},-42 Z`} />)}<path d="M-80,-32 l26,-3 M24,-34 l26,-3" stroke="#fff" opacity={0.7} strokeLinecap="round" /></g>}
        {dog > 0 && [-1, 1].map(d => <path key={d} d="M0,0 C40,-30 86,-10 84,50 C84,110 44,130 26,96 C14,66 12,40 0,0 Z" transform={`translate(${d * 70} -84) scale(${d * dog} ${dog}) rotate(${Math.sin(f * 0.4) * 10})`} fill="#7a4a22" stroke={RL} strokeWidth={9} strokeLinejoin="round" />)}
        {mouth === 'smile' && <path d="M-38,48 Q8,78 48,38" fill="none" stroke={RL} strokeWidth={10} strokeLinecap="round" />}
        {mouth === 'dead' && <g><path d="M-40,50 Q0,36 42,52 Q34,82 0,80 Q-34,82 -40,50 Z" fill="#4a1d10" stroke={RL} strokeWidth={8} /><path d="M14,70 Q20,120 34,122 Q46,116 36,64 Z" fill="#a9ef6a" stroke="#4d8a20" strokeWidth={5} /></g>}
        {mouth === 'shock' && <ellipse cx={2} cy={62} rx={24} ry={28} fill="#5a1414" stroke={RL} strokeWidth={8} />}
        {mouth === 'yell' && <g><path d="M-46,38 Q0,48 50,34 Q44,92 2,92 Q-40,90 -46,38 Z" fill="#7c1f2e" stroke={RL} strokeWidth={8} strokeLinejoin="round" /><path d="M-36,44 Q0,52 40,41 L36,56 Q0,64 -32,58 Z" fill="#fff" /></g>}
      </g>
    </g>
  );
};

type WaspProps = {x: number; y: number; s: number; f: number; r?: number; flip?: boolean; mood?: Mood; look?: P; mouth?: 'grin' | 'laugh' | 'shock'; hand?: P; hand2?: P; sting?: boolean; fly?: boolean; dizzy?: boolean; walk?: number; thrust?: number};
// emerald jewel wasp, facing right, about 430 wide, 330 high; hand / hand2 = local points for the two front feet
export const Wasp: React.FC<WaspProps> = ({walk, thrust = 0, x, y, s, f, r = 0, flip, mood = 'sly', look = [0, 0], mouth = 'grin', hand = [180, -40], hand2 = [110, 0], sting, fly, dizzy}) => {
  const u = useId(), flap = fly ? Math.sin(f * 2.2) * 10 : Math.sin(f * 0.15) * 2, g = `url(#g${u})`;
  const ft = (o: number): P => walk === undefined ? [0, 0] : [Math.cos(walk + o) * 24, Math.max(0, Math.sin(walk + o)) * 24];
  const limb = (d: string, c: string, w = 17) => <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke={WL} strokeWidth={w + 11} /><path d={d} stroke={c} strokeWidth={w} /></g>;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${flip ? -s : s} ${s})`}>
      <defs><radialGradient id={`g${u}`} cx="0.4" cy="0.2" r="0.9"><stop offset="0" stopColor="#b6ffd9" /><stop offset="0.35" stopColor="#1fe08f" /><stop offset="0.75" stopColor="#069a86" /><stop offset="1" stopColor="#0b4f86" /></radialGradient></defs>
      {limb(`M30,-140 Q70,-90 ${hand2}`, '#0fb58c')}
      {limb(fly ? 'M-20,-130 L-60,-70 L-30,-30' : `M-20,-130 L-70,${-90 - ft(0)[1]} L${-50 + ft(0)[0]},${-ft(0)[1]}`, '#ff6a3a')}
      <g transform={`rotate(${flap} 0 -200)`} stroke={WL} strokeWidth={6} strokeLinejoin="round"><path d="M-6,-200 C-90,-380 -230,-390 -250,-330 C-256,-280 -120,-210 -6,-190 Z" fill="#d6f6ff" opacity={0.85} /><path d="M-10,-190 C-120,-290 -250,-270 -258,-226 C-250,-180 -120,-170 -10,-180 Z" fill="#fff0c9" opacity={0.85} /><path d="M-20,-206 C-100,-300 -170,-330 -226,-334 M-30,-190 C-120,-230 -180,-236 -230,-226" fill="none" strokeWidth={4} opacity={0.6} /></g>
      <path d="M-46,-160 Q-70,-172 -90,-160" stroke={WL} strokeWidth={22} fill="none" strokeLinecap="round" />
      <g transform={sting ? `rotate(${-38 - thrust * 16} -80 -160)` : undefined}><path d="M-80,-176 C-130,-212 -210,-170 -236,-84 C-190,-88 -110,-100 -78,-146 Z" fill={g} stroke={WL} strokeWidth={8} strokeLinejoin="round" /><path d="M-118,-186 Q-104,-150 -118,-116 M-160,-174 Q-144,-134 -160,-100 M-198,-144 Q-184,-120 -196,-94" fill="none" stroke={WL} strokeWidth={6} opacity={0.7} /><path d="M-230,-94 L-262,-34 L-216,-88 Z" fill="#fff" stroke={WL} strokeWidth={6} strokeLinejoin="round" /></g>
      <ellipse cx={6} cy={-168} rx={70} ry={56} fill={g} stroke={WL} strokeWidth={8} /><path d="M-30,-196 Q0,-214 34,-200" stroke="#fff" strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.7} />
      {limb(fly ? 'M10,-126 L20,-66 L60,-40' : `M8,-126 L-6,${-70 - ft(Math.PI)[1]} L${30 + ft(Math.PI)[0]},${-ft(Math.PI)[1]}`, '#ff6a3a')}{limb(`M48,-150 Q96,-130 ${hand}`, '#0fb58c')}
      <g transform="translate(104 -240)">
        <path d="M-20,-66 Q-20,-140 -70,-150 M24,-68 Q46,-136 96,-132" fill="none" stroke={WL} strokeWidth={11} strokeLinecap="round" />
        <path d="M0,-78 C58,-80 88,-40 84,4 C78,50 40,76 0,76 C-40,76 -78,50 -84,4 C-88,-40 -58,-80 0,-78 Z" fill={g} stroke={WL} strokeWidth={8} />
        {dizzy ? [-1, 1].map(d => <path key={d} d={`M${d * 38 - 20},-32 l40,36 m0,-36 l-40,36`} stroke={WL} strokeWidth={12} strokeLinecap="round" />)
          : ([-1, 1] as const).map(d => <Eye key={d} x={d * 38} y={-12} r={33} side={d} mood={mood} look={look} iris="#c01f4a" lid="#12b884" line={WL} />)}
        {mouth === 'grin' && <path d="M-30,38 Q12,60 42,28" fill="none" stroke={WL} strokeWidth={9} strokeLinecap="round" />}
        {mouth === 'laugh' && <path d="M-36,30 Q0,40 40,26 Q34,64 2,64 Q-30,64 -36,30 Z" fill="#7c1f2e" stroke={WL} strokeWidth={7} strokeLinejoin="round" />}
        {mouth === 'shock' && <ellipse cx={2} cy={44} rx={17} ry={16} fill="#7c1f2e" stroke={WL} strokeWidth={7} />}
      </g>
    </g>
  );
};

const Blade: React.FC<{x: number; y: number; h: number; lean: number; c: string; f: number; w?: number}> = ({x, y, h, lean, c, f, w = 34}) => {
  const t = x + lean + Math.sin(f * 0.04 + x) * 8; return <path d={`M${x - w},${y} Q${x - w * 0.6 + lean * 0.2},${y - h * 0.6} ${t},${y - h} Q${x + w + lean * 0.3},${y - h * 0.55} ${x + w},${y} Z`} fill={c} />;
};
// insect-size world at a spooky, bright purple-orange dusk
export const Night: React.FC<{f: number; hill?: string; moon?: P; dx?: number}> = ({f, dx = 0, hill = 'M0,1400 Q540,1360 1080,1390 V1920 H0 Z', moon = [540, 860]}) => {
  const u = useId(), wrap = (x: number, k: number) => ((((x - dx * k + 200) % 1480) + 1480) % 1480) - 200;
  return (
    <g>
      <defs><linearGradient id={`s${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a2fc4" /><stop offset="0.4" stopColor="#b04be0" /><stop offset="0.75" stopColor="#ff8f6b" /></linearGradient>
        <radialGradient id={`m${u}`}><stop offset="0" stopColor="#fff3a0" stopOpacity={0.95} /><stop offset="0.45" stopColor="#ffd86b" stopOpacity={0.5} /><stop offset="1" stopColor="#ffd86b" stopOpacity={0} /></radialGradient>
        <linearGradient id={`g${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fdc5a" /><stop offset="0.16" stopColor="#4fae4a" /><stop offset="1" stopColor="#1f6e58" /></linearGradient></defs>
      <rect width={W} height={H} fill={`url(#s${u})`} />
      {Array.from({length: 22}).map((_, i) => <circle key={i} cx={random(`a${i}`) * W} cy={random(`b${i}`) * 620} r={3 + random(`c${i}`) * 5} fill="#fff" opacity={0.5 + 0.4 * Math.sin(f * 0.08 + i)} />)}
      <circle cx={moon[0]} cy={moon[1]} r={560} fill={`url(#m${u})`} /><circle cx={moon[0]} cy={moon[1]} r={270} fill="#fff2a8" /><g fill="#f0d878"><circle cx={moon[0] - 120} cy={moon[1] - 90} r={44} /><circle cx={moon[0] + 130} cy={moon[1] - 130} r={28} /><circle cx={moon[0] + 90} cy={moon[1] + 70} r={52} /></g>
      {[[20, 860, 90], [120, 620, -50], [215, 460, 60], [890, 480, -50], [975, 700, 40], [1065, 900, -90]].map(([x, h, l]) => <Blade key={x} x={wrap(x, 0.35)} y={1460} h={h} lean={l} c="#6a38b5" f={f} w={42} />)}
      {[[70, 420, -40], [165, 300, 50], [930, 330, -40], [1030, 460, 40]].map(([x, h, l]) => <Blade key={x} x={wrap(x, 0.6)} y={1470} h={h} lean={l} c="#3c9a58" f={f} />)}
      <path d={hill.replace('V1920', 'V1980')} transform="translate(-11 0) scale(1.02 1)" fill={`url(#g${u})`} stroke="#1c5a3a" strokeWidth={7} />
      {Array.from({length: 9}).map((_, i) => { const a = f * 0.02 + i * 2.1, x = wrap(random(`fx${i}`) * 1300, 0.45) + Math.sin(a) * 40, y = 960 + random(`fy${i}`) * 420 + Math.cos(a * 1.3) * 30; return <g key={`ff${i}`} opacity={0.55 + 0.45 * Math.sin(f * 0.16 + i * 2)}><circle cx={x} cy={y} r={20} fill="#d8ff7a" opacity={0.35} /><circle cx={x} cy={y} r={7} fill="#f4ffc8" /></g>; })}
      {Array.from({length: 16}).map((_, i) => <ellipse key={i} cx={wrap(random(`x${i}`) * 1480 - 200, 1)} cy={1600 + random(`y${i}`) * 300} rx={20 + random(`r${i}`) * 40} ry={10 + random(`r${i}`) * 14} fill="#2f8a52" opacity={0.7} />)}
    </g>
  );
};
export const Mushroom: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => <g transform={`translate(${x} ${y}) scale(${s})`} stroke="#4a1238" strokeWidth={7}><path d="M-24,0 Q-14,-60 -22,-110 H22 Q14,-60 26,0 Z" fill="#ffeed6" /><path d="M-100,-100 Q-90,-200 0,-204 Q90,-200 100,-100 Q0,-76 -100,-100 Z" fill="#ff4f7b" /><g fill="#fff" stroke="none"><circle cx={-40} cy={-142} r={16} /><circle cx={22} cy={-164} r={20} /><circle cx={60} cy={-122} r={12} /></g></g>;
export const Shadow: React.FC<{x: number; y: number; w: number; r?: number}> = ({x, y, w, r = 0}) => <ellipse cx={x} cy={y} rx={w} ry={24} transform={`rotate(${r} ${x} ${y})`} fill="#0d3a2c" opacity={0.35} />;
export const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill><svg width={W} height={H} style={{position: 'absolute'}}>{children}</svg></AbsoluteFill>;

type S = React.FC<{f: number}>;
export const ZbHook: S = ({f}) => {
  const R = {x: 372, y: 1500, s: 0.88, r: -9}, V = {x: 795, y: 1140, s: 0.84}, grip: P = [602, 1040];
  return <Svg><Night f={f} hill="M0,1520 Q480,1470 660,1230 Q780,1120 1080,1130 V1920 H0 Z" moon={[330, 900]} />
    <Shadow x={390} y={1490} w={300} r={-9} />
    
    <Roach {...R} f={f} zombie mouth="dead" headTilt={8} ants={[[[60, -400], [120, -500]], [loc([730, 1150], R.x, R.y, R.s, R.r), loc([570, 1010], R.x, R.y, R.s, R.r)]]} />
    <Wasp {...V} f={f} flip r={6} mouth="laugh" look={[0.7, 0.6]} hand={loc(grip, V.x, V.y, V.s, 6, true)} hand2={loc([640, 1072], V.x, V.y, V.s, 6, true)} />
    {[grip, [640, 1072] as P].map(g => <circle key={g[0]} cx={g[0]} cy={g[1]} r={19} fill="#0fb58c" stroke={WL} strokeWidth={7} />)}
  </Svg>;
};
export const ZbSmall: S = ({f}) => (
  <Svg><Night f={f} moon={[700, 900]} /><Mushroom x={880} y={1440} s={1.9} />
    <Shadow x={400} y={1500} w={330} />
    <Wasp x={845} y={1072} s={0.62} f={f} flip mood="sly" look={[0.7, 0.6]} hand={[150, -10]} />
    <Roach x={435} y={1500} s={1} f={f} shades mouth="smile" ants={[[[230, -470], [50, -500]], [[290, -430], [190, -560]]]} />
  </Svg>
);
export const ZbSting: S = ({f}) => (
  <Svg><Night f={f} moon={[330, 860]} />
    <Shadow x={400} y={1500} w={330} />
    <Roach x={435} y={1500} s={1} f={f} mood="scared" mouth="shock" headTilt={-4} look={[0.2, -0.8]} ants={[[[190, -360], [60, -420]], [[400, -330], [470, -210]]]} />
    <Wasp x={400} y={1330} s={0.86} f={f} fly flip sting mood="angry" mouth="grin" hand={[120, -20]} hand2={[60, -20]} />
    <path d="M764,1190 L700,1280 L830,1180 Z" fill="#fff" stroke="#2a1636" strokeWidth={8} strokeLinejoin="round" />
    <g transform="translate(796 1010)"><circle r={196} fill="#fff" stroke="#2a1636" strokeWidth={14} /><circle r={176} fill="#ffe0ea" />
      <path d="M-120,20 C-150,-40 -100,-90 -62,-80 C-40,-120 20,-120 36,-92 C80,-110 130,-60 116,-20 C140,30 96,76 54,66 C30,96 -30,92 -46,70 C-90,84 -128,56 -120,20 Z" fill="#ff8fb0" stroke="#8c2350" strokeWidth={9} />
      <path d="M0,-98 Q-20,-50 6,-14 T0,78 M-88,-30 q30,-22 48,8 M-84,30 q34,-14 46,14 M44,-56 q34,-6 34,26 M40,24 q32,-16 52,6" fill="none" stroke="#8c2350" strokeWidth={8} strokeLinecap="round" />
      <circle cx={-4} cy={-24} r={46} fill="#8cf04a" opacity={0.8} /><path d="M-134,-134 L0,-24 L-104,-152 Z" fill="#0fb58c" stroke={WL} strokeWidth={8} strokeLinejoin="round" /></g>
  </Svg>
);
export const ZbFree: S = ({f}) => (
  <Svg><Night f={f} moon={[360, 880]} />
    <g transform="translate(800 1420)"><rect x={-18} y={-420} width={36} height={430} fill="#a8642c" stroke="#4a2410" strokeWidth={8} /><path d="M-190,-570 H120 L200,-480 L120,-390 H-190 Z" fill="#ffd23d" stroke="#4a2410" strokeWidth={10} strokeLinejoin="round" /><text x={-22} y={-448} textAnchor="middle" fontFamily={TITLE_FONT} fontWeight={800} fontSize={78} fill="#2a1636">BHAAG!</text></g>
    <Shadow x={400} y={1530} w={320} />
    <Roach x={408} y={1530} s={0.93} f={f} zombie mouth="dead" headTilt={12} ants={[[[190, -460], [40, -380]], [[380, -440], [440, -270]]]} />
    <g fill="#fff" stroke="#2a1636" strokeWidth={8}><circle cx={560} cy={1120} r={15} /><circle cx={510} cy={1070} r={25} /><ellipse cx={350} cy={920} rx={180} ry={112} /></g>
    <text x={350} y={946} textAnchor="middle" fontFamily={TITLE_FONT} fontWeight={800} fontSize={76} fill="#2a1636">. . .</text>
  </Svg>
);
export const ZbBurrow: S = ({f}) => (
  <Svg><Night f={f} hill="M0,960 Q540,930 1080,960 V1920 H0 Z" moon={[330, 860]} />
    <path d="M0,1010 Q540,985 1080,1010 V1920 H0 Z" fill="#8a5130" />
    {Array.from({length: 34}).map((_, i) => <ellipse key={i} cx={random(`p${i}`) * W} cy={1060 + random(`q${i}`) * 840} rx={14 + random(`z${i}`) * 26} ry={10 + random(`z${i}`) * 14} fill="#a56a42" />)}
    <path d="M560,955 C570,1080 500,1090 300,1130 C90,1160 80,1300 90,1450 C110,1640 340,1660 560,1650 C840,1650 990,1600 990,1420 C990,1240 900,1160 780,1120 C720,1090 730,1040 740,955 Z" fill="#3b1c3f" stroke="#5a2f1c" strokeWidth={14} strokeLinejoin="round" />
    <Shadow x={510} y={1590} w={320} />
    <Roach x={530} y={1590} s={0.98} f={f} zombie mouth="dead" headTilt={6} egg ants={[[[230, -390], [130, -400]], [[330, -400], [410, -300]]]} />
    <Wasp x={812} y={955} s={0.7} f={f} flip mood="sly" mouth="laugh" look={[0.5, 0.8]} hand={[170, -70]} hand2={[130, -60]} />
    <g stroke="#3d3a52" strokeWidth={8}><ellipse cx={646} cy={912} rx={96} ry={58} fill="#b9b6cf" /><ellipse cx={574} cy={1000} rx={36} ry={28} fill="#9d9ab8" /><ellipse cx={720} cy={1004} rx={36} ry={28} fill="#9d9ab8" /></g>
    <path d="M392,1250 L690,1500" stroke="#fff" strokeWidth={8} strokeDasharray="18 14" strokeLinecap="round" />
    <g transform="translate(310 1190)"><circle r={128} fill="#ffd23d" stroke="#fff" strokeWidth={12} /><path d="M0,-96 C38,-96 54,-36 46,-10 C38,20 -38,20 -46,-10 C-54,-36 -38,-96 0,-96 Z" fill="#fffef0" stroke="#7a7350" strokeWidth={8} /><path d="M-20,-60 q6,-14 16,-18" stroke="#d8d2b0" strokeWidth={7} strokeLinecap="round" fill="none" /><text y={74} textAnchor="middle" fontFamily={TITLE_FONT} fontWeight={800} fontSize={62} fill="#2a1636">Anda!</text></g>
  </Svg>
);
export const ZbKick: S = ({f}) => (
  <Svg><Night f={f} moon={[720, 880]} />
    <Shadow x={620} y={1530} w={300} />
    <Roach x={605} y={1500} s={0.92} f={f} r={14} mood="angry" mouth="yell" look={[-0.8, -0.4]} ants={[[[240, -440], [90, -500]], [[320, -420], [340, -350]]]}
      legs={[LEGS[0], LEGS[1], [[-130, -100], [-230, -170], [-330, -330]]]} />
    <Wasp x={345} y={985} s={0.72} f={f} r={-32} fly dizzy mouth="shock" hand={[190, -190]} hand2={[150, -60]} />
    <g transform="translate(385 1165)"><path d="M0,-92 L22,-34 L82,-50 L42,-2 L84,46 L22,32 L0,92 L-22,32 L-84,46 L-42,-2 L-82,-50 L-22,-34 Z" fill="#ffe23d" stroke="#d5341f" strokeWidth={11} strokeLinejoin="round" /></g>
  </Svg>
);

export const ZSHOTS: [string, S][] = [['Zombie Cockroach!', ZbHook], ['Size Mein Chhoti', ZbSmall], ['Seedha Dimaag Mein!', ZbSting], ['Bhaagta Hi Nahi!', ZbFree], ['Zinda Qaid!', ZbBurrow], ['Laat Maar Di!', ZbKick]];
export const ZombieStill: React.FC<{i: number}> = ({i}) => { const [t, C] = ZSHOTS[i]; return <><C f={24} /><BrightTitle text={t} f={60} /></>; };
