import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {TITLE_FONT, FONT} from './Text';
import {Eye, Mood, P, tube} from './ElephantRig';
import {BrightTitle} from './ElephantScenes';

// "Phone Ki Firauti" (Hindi channel, 2026-12-21): comedy, no moral. Real behaviour: Vrindavan's rhesus monkeys snatch
// phones and glasses and drop them for a mango drink (Free Press Journal, NPR 2025); Bali's Uluwatu macaques ask for
// better food for more valuable items (Leca et al. 2021). Set in a lane, not a temple. The carton carries no brand.
// Every character stays fully inside x 60..1020 in every shot (owner, 2026-12-21).
const W = 1080, H = 1920;
const useId = () => React.useId().replace(/:/g, '');
type Face = Mood | 'happy' | 'squint';

const Limb: React.FC<{a: P; b: P; bend?: number; w: number; c: string; line: string}> = ({a, b, bend = 0, w, c, line}) => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
  const d = `M${a} Q${mx - dy / l * bend},${my + dx / l * bend} ${b}`;
  return <g fill="none" strokeLinecap="round"><path d={d} stroke={line} strokeWidth={w + 14} /><path d={d} stroke={c} strokeWidth={w} /></g>;
};
const Phone: React.FC<{x: number; y: number; r?: number; s?: number}> = ({x, y, r = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-46} y={-84} width={92} height={168} rx={16} fill="#1d2030" stroke="#0c0d16" strokeWidth={7} />
    <rect x={-36} y={-72} width={72} height={144} rx={8} fill="#5fd4ff" /><path d="M-36,30 L6,-72 L36,-72 L-36,72 Z" fill="#fff" opacity={0.35} />
  </g>
);
const Banana: React.FC<{x: number; y: number; r?: number; s?: number}> = ({x, y, r = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M-86,-30 C-60,40 40,60 92,-20 C96,-30 84,-36 78,-28 C40,14 -30,6 -62,-44 C-70,-52 -90,-44 -86,-30 Z" fill="#ffd93b" stroke="#7a5200" strokeWidth={7} strokeLinejoin="round" />
    <path d="M-66,-24 C-34,24 36,30 74,-14" fill="none" stroke="#d9a514" strokeWidth={6} /><rect x={-92} y={-52} width={20} height={20} rx={5} fill="#6b4a12" />
  </g>
);
const Juice: React.FC<{x: number; y: number; r?: number; s?: number}> = ({x, y, r = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M14,-70 L26,-128 L52,-140" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" /><path d="M14,-70 L26,-128 L52,-140" fill="none" stroke="#ff5a5a" strokeWidth={12} strokeDasharray="10 12" />
    <path d="M-46,-66 L-34,-84 L34,-84 L46,-66 L46,78 L-46,78 Z" fill="#ffb21e" stroke="#7a3d00" strokeWidth={7} strokeLinejoin="round" /><path d="M-46,-66 L46,-66" stroke="#7a3d00" strokeWidth={5} />
    <path d="M-20,20 C-34,-14 -6,-40 16,-30 C40,-18 34,34 4,42 C-8,44 -16,34 -20,20 Z" fill="#ff7a1a" stroke="#7a3d00" strokeWidth={5} /><path d="M14,-32 Q30,-52 42,-38 Q30,-26 14,-32 Z" fill="#4fb043" />
  </g>
);
const Glasses: React.FC<{y?: number; w?: number; r?: number; dark?: boolean}> = ({y = 0, w = 58, r = 46, dark}) => (
  <g transform={`translate(0 ${y})`} fill={dark ? '#15171f' : 'rgba(190,235,255,0.35)'} stroke="#15171f" strokeWidth={9}>
    {dark ? [-1, 1].map(d => <path key={d} d={`M${d * 10},-26 L${d * 118},-34 Q${d * 122},36 ${d * 66},38 Q${d * 16},36 ${d * 10},-26 Z`} />) : [-1, 1].map(d => <circle key={d} cx={d * w} cy={0} r={r} />)}
    <path d={`M${-w + r},-6 Q0,-18 ${w - r},-6`} fill="none" />{dark && <path d="M-96,-14 L-60,-18 M34,-16 L70,-20" stroke="#fff" strokeWidth={7} opacity={0.6} />}
  </g>
);

// rhesus monkey, front view, sitting; about 620 high, 460 wide. hands = local hand positions
type MkProps = {x: number; y: number; s: number; f: number; mood?: Face; mouth?: 'smug' | 'open' | 'laugh' | 'sip' | 'flat'; lh?: P; rh?: P; lb?: number; rb?: number;
  look?: P; tone?: number; glasses?: 'dark' | 'clear'; tilt?: number; held?: React.ReactNode; tail?: 1 | -1; flip?: boolean};
export const Monkey: React.FC<MkProps> = ({x, y, s, f, mood = 'sly', mouth = 'smug', lh = [-130, -40], rh = [130, -40], lb = 40, rb = -40, look = [0, 0], tone = 0, glasses, tilt = 0, held, tail = 1, flip}) => {
  const u = useId(), L = '#4b2c14', fur = tone ? '#a9835a' : '#c68a4a', hi = tone ? '#cdaa80' : '#e9b673', lo = tone ? '#7d5d3c' : '#96602a', skin = tone ? '#f2a48e' : '#f8b79a';
  const w = Math.sin(f * 0.1), T = tube([[tail * 90, -60], [tail * 260, -20], [tail * 250, -330 + w * 14], [tail * 180, -400 + w * 20]], 22, 15);
  const hand = (p: P, key: string) => <g key={key}><circle cx={p[0]} cy={p[1]} r={37} fill={skin} stroke={L} strokeWidth={7} /><path d={`M${p[0] - 14},${p[1] - 30} v18 M${p[0] + 3},${p[1] - 34} v20 M${p[0] + 19},${p[1] - 28} v17`} stroke={L} strokeWidth={5} strokeLinecap="round" /></g>;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <defs>
        <radialGradient id={`f${u}`} cx="0.42" cy="0.25" r="0.85"><stop offset="0" stopColor={hi} /><stop offset="0.55" stopColor={fur} /><stop offset="1" stopColor={lo} /></radialGradient>
        <radialGradient id={`k${u}`} cx="0.45" cy="0.3" r="0.8"><stop offset="0" stopColor="#ffd9c4" /><stop offset="0.7" stopColor={skin} /><stop offset="1" stopColor="#dd7f68" /></radialGradient>
      </defs>
      <path d={T.d} fill={fur} stroke={L} strokeWidth={7} />
      <path d="M-128,-20 C-156,-210 -90,-340 0,-340 C90,-340 156,-210 128,-20 Z" fill={`url(#f${u})`} stroke={L} strokeWidth={8} />
      <path d="M-70,-20 C-88,-160 -52,-262 0,-262 C52,-262 88,-160 70,-20 Z" fill="#f8dfba" />
      {([-1, 1] as const).map(d => <g key={d}><path d={`M${d * 60},-90 C${d * 190},-150 ${d * 230},-40 ${d * 168},-14 L${d * 60},-10 Z`} fill={`url(#f${u})`} stroke={L} strokeWidth={8} strokeLinejoin="round" /><ellipse cx={d * 112} cy={-10} rx={68} ry={28} fill={skin} stroke={L} strokeWidth={7} />{[0, 1, 2].map(i => <path key={i} d={`M${d * (128 + i * 18)},-26 v14`} stroke={L} strokeWidth={5} strokeLinecap="round" />)}</g>)}
      <Limb a={[-98, -270]} b={lh} bend={lb} w={50} c={fur} line={L} /><Limb a={[98, -270]} b={rh} bend={rb} w={50} c={fur} line={L} />
      <g transform={`translate(0 ${-430 + w * 3}) rotate(${tilt + w * 1.4})`}>
        {([-1, 1] as const).map(d => <g key={d}><circle cx={d * 158} cy={4} r={52} fill={fur} stroke={L} strokeWidth={8} /><circle cx={d * 160} cy={6} r={30} fill={skin} /></g>)}
        <path d="M0,-172 C104,-176 170,-104 166,0 C164,96 96,148 0,148 C-96,148 -164,96 -166,0 C-170,-104 -104,-176 0,-172 Z" fill={`url(#f${u})`} stroke={L} strokeWidth={8} />
        <path d="M-46,-168 Q-26,-214 -4,-172 Q8,-222 26,-172 Q48,-206 56,-160" fill={fur} stroke={L} strokeWidth={7} strokeLinejoin="round" />
        <path d="M0,-70 C30,-116 126,-104 126,-22 C126,18 108,40 104,72 C96,122 50,138 0,138 C-50,138 -96,122 -104,72 C-108,40 -126,18 -126,-22 C-126,-104 -30,-116 0,-70 Z" fill={`url(#k${u})`} stroke={L} strokeWidth={5} />
        {glasses === 'dark' ? <Glasses y={-18} dark /> : ([-1, 1] as const).map(d => mood === 'happy' ? <path key={d} d={`M${d * 58 - 36},-14 q36,-44 72,0`} fill="none" stroke={L} strokeWidth={13} strokeLinecap="round" />
          : <Eye key={d} x={d * 58} y={-20} r={41} side={d} mood={mood === 'squint' ? 'sly' : mood} look={look} iris="#b8641c" lid={skin} line={L} />)}
        {glasses === 'clear' && <Glasses y={-20} />}
        {!glasses && mood !== 'happy' && [-1, 1].map(d => <path key={d} d={mood === 'scared' ? `M${d * 26},-84 Q${d * 62},-104 ${d * 98},-78` : `M${d * 18},-66 Q${d * 60},-104 ${d * 108},-90`} fill="none" stroke={L} strokeWidth={13} strokeLinecap="round" />)}
        <path d="M-15,38 q8,-9 12,2 M15,38 q-8,-9 -12,2" fill="none" stroke={L} strokeWidth={8} strokeLinecap="round" />
        {mouth === 'smug' && <path d="M-52,78 Q10,108 62,58" fill="none" stroke={L} strokeWidth={11} strokeLinecap="round" />}
        {mouth === 'flat' && <path d="M-44,92 Q0,72 44,92" fill="none" stroke={L} strokeWidth={11} strokeLinecap="round" />}
        {mouth === 'sip' && <circle cx={6} cy={84} r={17} fill="#8c2330" stroke={L} strokeWidth={8} />}
        {(mouth === 'open' || mouth === 'laugh') && <g><path d={mouth === 'laugh' ? 'M-72,58 Q0,74 72,58 Q62,132 0,132 Q-62,132 -72,58 Z' : 'M-48,64 Q0,76 48,64 Q42,122 0,122 Q-42,122 -48,64 Z'} fill="#8c2330" stroke={L} strokeWidth={8} strokeLinejoin="round" /><path d="M-40,68 Q0,78 40,68 L36,82 Q0,90 -36,82 Z" fill="#fff" /><ellipse cx={0} cy={114} rx={28} ry={12} fill="#f27c88" /></g>}
      </g>
      {held}{hand(lh, 'l')}{hand(rh, 'r')}
    </g>
  );
};

// the unlucky man, front view, about 880 high
type MnProps = {x: number; y: number; s: number; f: number; mood?: Face; mouth?: 'cry' | 'smile' | 'shock' | 'wail'; lh?: P; rh?: P; lb?: number; rb?: number; look?: P; glasses?: boolean; tears?: boolean; tilt?: number; held?: React.ReactNode; namaste?: boolean};
export const Man: React.FC<MnProps> = ({x, y, s, f, mood = 'soft', mouth = 'smile', lh = [-150, -330], rh = [150, -330], lb = 30, rb = -30, look = [0, 0], glasses = true, tears, tilt = 0, held, namaste}) => {
  const u = useId(), L = '#3a2230', skin = '#e0a070', shirt = '#ff6b57', w = Math.sin(f * 0.09);
  const hand = (p: P, key: string) => <g key={key}><circle cx={p[0]} cy={p[1]} r={34} fill={skin} stroke={L} strokeWidth={7} /></g>;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <radialGradient id={`k${u}`} cx="0.42" cy="0.3" r="0.8"><stop offset="0" stopColor="#f3c094" /><stop offset="0.6" stopColor={skin} /><stop offset="1" stopColor="#b9764a" /></radialGradient>
        <linearGradient id={`t${u}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff8a74" /><stop offset="0.6" stopColor={shirt} /><stop offset="1" stopColor="#d4432f" /></linearGradient>
      </defs>
      <ellipse cx={0} cy={4} rx={190} ry={28} fill="#5a3a1a" opacity={0.3} />
      {[-1, 1].map(d => <g key={d}><path d={`M${d * 10},-260 L${d * 24},-30 L${d * 108},-30 L${d * 124},-280 Z`} fill="#3f63b8" stroke={L} strokeWidth={8} strokeLinejoin="round" /><path d={`M${d * 18},-34 L${d * 116},-34 Q${d * 150},0 ${d * 100},0 L${d * 18},0 Z`} fill="#fff" stroke={L} strokeWidth={7} strokeLinejoin="round" /></g>)}
      <path d="M-132,-244 L-142,-470 Q-132,-560 0,-566 Q132,-560 142,-470 L132,-244 Q0,-222 -132,-244 Z" fill={`url(#t${u})`} stroke={L} strokeWidth={8} strokeLinejoin="round" />
      <path d="M0,-560 L0,-236 M-40,-562 L0,-510 L40,-562" fill="none" stroke={L} strokeWidth={6} opacity={0.6} />
      <g transform={`translate(0 ${-690 + w * 3}) rotate(${tilt})`}>
        <rect x={-36} y={100} width={72} height={60} fill={skin} stroke={L} strokeWidth={7} />
        {[-1, 1].map(d => <circle key={d} cx={d * 140} cy={18} r={32} fill={skin} stroke={L} strokeWidth={7} />)}
        <path d="M0,-150 C96,-150 146,-88 142,10 C138,96 78,140 0,140 C-78,140 -138,96 -142,10 C-146,-88 -96,-150 0,-150 Z" fill={`url(#k${u})`} stroke={L} strokeWidth={8} />
        <path d="M-150,-10 C-172,-150 -92,-206 10,-196 C110,-206 168,-130 150,-10 C140,-50 122,-76 98,-92 C54,-66 -46,-62 -92,-96 C-122,-76 -142,-44 -150,-10 Z" fill="#2a1a22" stroke={L} strokeWidth={6} strokeLinejoin="round" />
        <path d="M-70,-160 Q-10,-184 50,-168" fill="none" stroke="#7a5a6c" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
        {([-1, 1] as const).map(d => mood === 'happy' ? <path key={d} d={`M${d * 58 - 32},2 q32,-40 64,0`} fill="none" stroke={L} strokeWidth={12} strokeLinecap="round" />
          : mood === 'squint' ? <path key={d} d={`M${d * 28},-8 L${d * 92},-2 M${d * 34},10 L${d * 88},6`} stroke={L} strokeWidth={10} strokeLinecap="round" />
            : <Eye key={d} x={d * 58} y={-2} r={38} side={d} mood={mood} look={look} iris="#6b3a1c" lid={skin} line={L} />)}
        {[-1, 1].map(d => <path key={`b${d}`} d={mouth === 'smile' ? `M${d * 28},-58 Q${d * 60},-76 ${d * 98},-58` : `M${d * 24},-76 Q${d * 62},-72 ${d * 100},-48`} fill="none" stroke="#2a1a22" strokeWidth={14} strokeLinecap="round" />)}
        {glasses && <Glasses y={-2} />}
        <path d="M-10,34 Q0,52 14,36" fill="none" stroke={L} strokeWidth={8} strokeLinecap="round" />
        <path d="M-52,70 Q-24,44 0,60 Q24,44 52,70 Q24,76 0,70 Q-24,76 -52,70 Z" fill="#2a1a22" />
        {mouth === 'smile' && <path d="M-44,82 Q0,98 44,82 Q34,120 0,120 Q-34,120 -44,82 Z" fill="#fff" stroke={L} strokeWidth={7} strokeLinejoin="round" />}
        {mouth === 'cry' && <path d="M-36,106 Q-18,86 0,100 T36,106" fill="none" stroke={L} strokeWidth={10} strokeLinecap="round" />}
        {(mouth === 'shock' || mouth === 'wail') && <ellipse cx={0} cy={104} rx={mouth === 'wail' ? 40 : 24} ry={26} fill="#7c1f2e" stroke={L} strokeWidth={8} />}
        {tears && [-1, 1].map(d => [0, 1].map(i => { const p = ((f * 0.03 + i * 0.5 + (d + 1) * 0.12) % 1); return <path key={`${d}${i}`} d="M0,-24 Q20,8 0,18 Q-20,8 0,-24 Z" transform={`translate(${d * (72 + p * 26)} ${46 + p * 90}) scale(1.2)`} fill="#8fdcff" stroke="#3b87c0" strokeWidth={4} opacity={1 - p * 0.6} />; }))}
      </g>
      <Limb a={[-122, -486]} b={lh} bend={lb} w={56} c={shirt} line={L} /><Limb a={[122, -486]} b={rh} bend={rb} w={56} c={shirt} line={L} />
      {held}
      {namaste ? <g transform={`translate(${(lh[0] + rh[0]) / 2} ${lh[1]})`}>{[-1, 1].map(d => <path key={d} d={`M0,-78 Q${d * 34},-70 ${d * 34},10 Q${d * 30},40 0,40 Z`} fill={skin} stroke={L} strokeWidth={7} strokeLinejoin="round" />)}</g> : <>{hand(lh, 'l')}{hand(rh, 'r')}</>}
    </g>
  );
};

// a sunny old-town lane with a yellow wall (wall top = y of `wall`)
const Lane: React.FC<{f: number; wall?: number; wx?: [number, number]}> = ({f, wall = 1130, wx = [-60, 1140]}) => {
  const u = useId();
  const House: React.FC<{x: number; w: number; top: number; c: string; d: string}> = ({x, w, top, c, d}) => (
    <g><rect x={x} y={top} width={w} height={1400 - top} fill={c} /><rect x={x - 12} y={top - 22} width={w + 24} height={30} rx={6} fill={d} />
      {[0, 1].map(r => [0.27, 0.73].map(q => { const cx = x + w * q, cy = top + 90 + r * 250; return <g key={`${r}${q}`}><path d={`M${cx - 42},${cy + 130} V${cy + 30} Q${cx - 42},${cy - 24} ${cx},${cy - 34} Q${cx + 42},${cy - 24} ${cx + 42},${cy + 30} V${cy + 130} Z`} fill={d} /><path d={`M${cx - 28},${cy + 126} V${cy + 36} Q${cx - 26},${cy - 2} ${cx},${cy - 10} Q${cx + 26},${cy - 2} ${cx + 28},${cy + 36} V${cy + 126} Z`} fill="#4f7fa8" /><rect x={cx - 52} y={cy + 126} width={104} height={14} rx={4} fill={d} /></g>; }))}</g>
  );
  return (
    <g>
      <defs><linearGradient id={`s${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#36aef6" /><stop offset="1" stopColor="#d9f3ff" /></linearGradient>
        <linearGradient id={`w${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd86b" /><stop offset="1" stopColor="#f0a93a" /></linearGradient></defs>
      <rect width={W} height={H} fill={`url(#s${u})`} />
      {[0, 1].map(i => { const x = ((i * 640 + f * 0.6) % 1500) - 200; return <g key={i} fill="#fff"><ellipse cx={x} cy={180 + i * 130} rx={150} ry={34} /><circle cx={x - 36} cy={160 + i * 130} r={46} /><circle cx={x + 36} cy={148 + i * 130} r={60} /></g>; })}
      <House x={-40} w={330} top={640} c="#ffb3a0" d="#d96f5f" /><House x={300} w={420} top={760} c="#bfe6c4" d="#6fae86" /><House x={740} w={380} top={600} c="#c9c4f5" d="#8279cf" />
      <path d={`M-20,${600} Q540,${690} 1100,${560}`} fill="none" stroke="#7a4a3a" strokeWidth={4} />
      {Array.from({length: 13}).map((_, i) => { const t = (i + 0.5) / 13, x = -20 + t * 1120, y = 600 + (t < 1 ? 4 * t * (1 - t) * 55 : 0) - t * 40; return <path key={i} d={`M${x - 26},${y} L${x + 26},${y - 3} L${x + Math.sin(f * 0.1 + i) * 5},${y + 52} Z`} fill={['#ff5d5d', '#ffd23d', '#38b77d', '#ff8f2e'][i % 4]} />; })}
      <rect y={1390} width={W} height={H} fill="#e9c896" />
      {Array.from({length: 40}).map((_, i) => <ellipse key={i} cx={random(`sx${i}`) * W} cy={1430 + random(`sy${i}`) * 480} rx={24 + random(`sr${i}`) * 34} ry={8 + random(`sr${i}`) * 9} fill="#d3ab74" opacity={0.7} />)}
      <g><rect x={wx[0]} y={wall} width={wx[1] - wx[0]} height={1410 - wall} fill={`url(#w${u})`} stroke="#9a5a18" strokeWidth={7} /><rect x={wx[0] - 14} y={wall - 10} width={wx[1] - wx[0] + 28} height={42} rx={10} fill="#ffe9a6" stroke="#9a5a18" strokeWidth={7} />
        {wall < 1300 && Array.from({length: 9}).map((_, i) => <path key={i} d={`M${wx[0] + 60 + i * 130},${wall + 90 + (i % 3) * 50} h70 v28 h-70 Z`} fill="#e79a3c" opacity={0.45} />)}</g>
    </g>
  );
};
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill><svg width={W} height={H} style={{position: 'absolute'}}>{children}</svg></AbsoluteFill>;
// speech bubble; tail points at (tx, ty). All text stays inside the safe zone.
const Bubble: React.FC<{x: number; y: number; lines: string[]; tx: number; ty: number; size?: number}> = ({x, y, lines, tx, ty, size = 54}) => {
  const w = Math.max(...lines.map(l => l.length)) * size * 0.53 + 64, h = lines.length * size * 1.16 + 44, up = ty < y;
  return (
    <g><path d={`M${x - 34},${up ? y - h / 2 + 8 : y + h / 2 - 8} L${tx},${ty} L${x + 34},${up ? y - h / 2 + 8 : y + h / 2 - 8} Z`} fill="#fff" stroke="#2a1636" strokeWidth={8} strokeLinejoin="round" />
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={34} fill="#fff" stroke="#2a1636" strokeWidth={8} /><path d={`M${x - 28},${up ? y - h / 2 + 5 : y + h / 2 - 5} h56`} stroke="#fff" strokeWidth={12} />
      {lines.map((l, i) => <text key={i} x={x} y={y - h / 2 + 22 + size * (0.92 + i * 1.16)} textAnchor="middle" fontFamily={TITLE_FONT} fontWeight={800} fontSize={size} fill="#2a1636">{l}</text>)}</g>
  );
};

export const MkHook: React.FC<{f: number}> = ({f}) => (
  <Svg><Lane f={f} />
    <Monkey x={360} y={1140} s={0.84} f={f} mood="sly" mouth="open" lh={[-170, -240]} lb={60} rh={[196, -470]} rb={-50} look={[0.6, 0.6]} tail={-1} held={<Phone x={210} y={-540} r={14} />} />
    <Man x={750} y={1770} s={0.86} f={f} mood="soft" mouth="cry" tears look={[-0.8, -0.9]} namaste lh={[-30, -400]} rh={[30, -400]} lb={-70} rb={70} tilt={-7} />
  </Svg>
);
export const MkSnatch: React.FC<{f: number}> = ({f}) => (
  <Svg><Lane f={f} />
    <Monkey x={770} y={1140} s={0.8} f={f} mood="sly" mouth="smug" lh={[-110, -150]} rh={[60, -120]} look={[-0.9, 0.5]} tail={1} tilt={-8} />
    <Man x={400} y={1770} s={1.05} f={f} mood="happy" mouth="smile" lh={[-190, -400]} lb={50} rh={[250, -660]} rb={-60} held={<Phone x={262} y={-724} r={8} />} tilt={5} />
    <Limb a={[694, 1000]} b={[704, 990]} w={44} c="#c68a4a" line="#4b2c14" /><circle cx={708} cy={968} r={32} fill="#f8b79a" stroke="#4b2c14" strokeWidth={7} />
  </Svg>
);
export const MkBanana: React.FC<{f: number}> = ({f}) => (
  <Svg><Lane f={f} />
    <Monkey x={340} y={1140} s={0.8} f={f} mood="angry" mouth="open" lh={[80, -190]} lb={70} rh={[214, -330]} rb={-60} look={[0.6, 0.5]} tail={-1} />
    <Man x={750} y={1770} s={0.86} f={f} mood="scared" mouth="shock" lh={[-170, -640]} lb={60} rh={[176, -610]} rb={-60} tilt={9} />
    <Banana x={742} y={985} r={-24} s={1.15} /><g stroke="#fff" strokeWidth={13} strokeLinecap="round"><path d="M620,960 l-48,-30 M680,900 l-22,-52 M806,900 l26,-50 M868,966 l50,-22" /></g>
  </Svg>
);
export const MkRates: React.FC<{f: number}> = ({f}) => (
  <Svg><Lane f={f} wall={1400} />
    <g transform="translate(540 940) rotate(-1.5)"><path d="M-240,220 L-290,520 M240,220 L290,520" stroke="#6b3f1a" strokeWidth={26} strokeLinecap="round" /><rect x={-366} y={-310} width={732} height={600} rx={26} fill="#1f6b4a" stroke="#8a5424" strokeWidth={26} />
      <text x={0} y={-212} textAnchor="middle" fontFamily={TITLE_FONT} fontWeight={800} fontSize={72} fill="#ffe23d">RATE LIST</text><path d="M-300,-184 H300" stroke="#fff" strokeWidth={5} strokeDasharray="16 12" />
      {[['Chappal', '1 Biscuit'], ['Chashma', '2 Kele'], ['Mobile', 'FROOTI!']].map(([a, b], i) => <g key={a} fontFamily={FONT} fontWeight={800} fontSize={58} fill="#fff"><text x={-306} y={-98 + i * 108}>{a}</text><text x={-20} y={-98 + i * 108} fill="#a5e8c4">=</text><text x={50} y={-98 + i * 108} fill={i === 2 ? '#ffb21e' : '#fff'}>{b}</text></g>)}</g>
    <Monkey x={300} y={1690} s={0.86} f={f} glasses="dark" mouth="smug" lh={[-120, -120]} rh={[190, -330]} rb={-50} tail={-1} held={<path d="M176,-300 L330,-590" stroke="#8a5424" strokeWidth={16} strokeLinecap="round" />} />
    <Juice x={790} y={1540} s={1.5} r={8} />
  </Svg>
);
export const MkDeal: React.FC<{f: number}> = ({f}) => (
  <Svg><Lane f={f} />
    <Monkey x={340} y={1140} s={0.8} f={f} mood="happy" mouth="sip" lh={[-64, -250]} lb={60} rh={[76, -230]} rb={-60} tail={-1} held={<Juice x={-24} y={-216} s={1.05} r={-8} />} />
    <Man x={740} y={1770} s={0.88} f={f} mood="happy" mouth="smile" tears lh={[-46, -430]} rh={[56, -400]} lb={-70} rb={70} tilt={-6} held={<Phone x={4} y={-440} r={-10} s={1.1} />} />
  </Svg>
);
export const MkTwist: React.FC<{f: number}> = ({f}) => (
  <Svg><Lane f={f} />
    <Monkey x={300} y={1140} s={0.78} f={f} mood="happy" mouth="laugh" lh={[-60, -150]} rh={[170, -300]} rb={-50} tail={-1} />
    <Monkey x={775} y={1140} s={0.86} f={f} tone={1} mood="sly" mouth="open" glasses="clear" lh={[-150, -230]} lb={50} rh={[176, -420]} rb={-50} look={[-0.3, 0.6]} tail={1} />
    <Man x={470} y={1790} s={0.84} f={f} mood="squint" mouth="wail" glasses={false} lh={[-216, -470]} lb={50} rh={[216, -470]} rb={-50} held={<Phone x={222} y={-520} r={12} />} />
  </Svg>
);

export const SHOTS: [string, React.FC<{f: number}>][] = [['Phone Ki Firauti!', MkHook], ['Nazar Hati...', MkSnatch], ['Sirf Kela?!', MkBanana], ['Bandar Ka Dhanda', MkRates], ['Deal Pakki!', MkDeal], ['Ab Chashma!', MkTwist]];
export const MonkeyStill: React.FC<{i: number}> = ({i}) => { const [t, S] = SHOTS[i]; return <><S f={24} /><BrightTitle text={t} f={60} /></>; };
