import React from 'react';
import {AbsoluteFill, interpolate, random, spring, Easing} from 'remotion';
import {FONT, TITLE_FONT, CREAM, GOLD, TEAL} from './Text';
import {Scene} from '../types';

// Alaska wood frog (Rana sylvatica / Lithobates sylvaticus): freezes in winter, thaws in spring.
// All art is original flat vector drawn here. Visual action stays between y 760 and 1480
// (narration is at the top, the title card at ~450-700, the caption box from 1500).
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080, H = 1920;
const GROUND = 1360;

const mix = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, k))).toString(16).padStart(2, '0')).join('');
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------------------------------------------------------------- backgrounds
type Season = 'fall' | 'winter' | 'night' | 'thaw' | 'spring' | 'dusk';
const SKY: Record<Season, [string, string, string]> = {
  fall:   ['#1c1030', '#7a3a2a', '#e8954a'],
  winter: ['#0c1a33', '#2c4f78', '#9cc3dc'],
  night:  ['#02050f', '#08183a', '#123a56'],
  thaw:   ['#1a2244', '#6a5a8c', '#f0b48a'],
  spring: ['#163a4a', '#3f7f7a', '#c9e2a0'],
  dusk:   ['#140c2a', '#5a2a52', '#f08a4a'],
};
const TREE: Record<Season, [string, string]> = {
  fall: ['#2a1420', '#170a12'], winter: ['#1d3550', '#10203a'], night: ['#061024', '#030812'],
  thaw: ['#2a2a48', '#15162c'], spring: ['#1f4a3a', '#10291f'], dusk: ['#2a1430', '#14081a'],
};

const Spruce: React.FC<{x: number; y: number; s: number; color: string; snow?: boolean}> = ({x, y, s, color, snow}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-6} y={-20} width={12} height={24} fill={color} />
    {[0, 1, 2, 3, 4].map(i => {
      const w = 90 - i * 15, yy = -20 - i * 50;
      return (
        <g key={i}>
          <polygon points={`${-w},${yy} ${w},${yy} 0,${yy - 90}`} fill={color} />
          {snow && <polygon points={`${-w * 0.7},${yy - 18} ${w * 0.7},${yy - 18} ${w * 0.35},${yy - 50} 0,${yy - 70} ${-w * 0.4},${yy - 44}`} fill="#e6f1f8" opacity={0.55} />}
        </g>
      );
    })}
  </g>
);

const Aurora: React.FC<{t: number; op?: number}> = ({t, op = 1}) => (
  <g style={{filter: 'blur(22px)', mixBlendMode: 'screen'}} opacity={op}>
    {[0, 1, 2].map(i => {
      const pts = Array.from({length: 12}).map((_, k) => {
        const x = -100 + k * 120;
        const y = 300 + i * 120 + Math.sin(k * 0.7 + t * 0.03 + i * 2) * 90;
        return `${x},${y}`;
      });
      const col = ['#5ef0a8', '#4ad6c8', '#b07cf0'][i];
      return <polyline key={i} points={pts.join(' ')} fill="none" stroke={col} strokeWidth={110 - i * 25} opacity={0.42 - i * 0.08} strokeLinecap="round" />;
    })}
  </g>
);

const Snowfall: React.FC<{t: number; n?: number; op?: number}> = ({t, n = 70, op = 1}) => (
  <g opacity={op}>
    {Array.from({length: n}).map((_, i) => {
      const x = (random(`sx${i}`) * W + Math.sin(t * 0.03 + i) * 30) % W;
      const y = (random(`sy${i}`) * H + t * (1.2 + random(`ss${i}`) * 1.6)) % H;
      return <circle key={i} cx={x} cy={y} r={2 + random(`sr${i}`) * 4} fill="#fff" opacity={0.35 + random(`so${i}`) * 0.45} />;
    })}
  </g>
);

export const Forest: React.FC<{t: number; season: Season; ground?: 'leaves' | 'snow' | 'grass'; snowDepth?: number; aurora?: number; sun?: boolean}> =
  ({t, season, ground = 'leaves', snowDepth = 0, aurora = 0, sun = false}) => {
  const [c0, c1, c2] = SKY[season];
  const [far, near] = TREE[season];
  const snowy = season === 'winter' || season === 'night';
  return (
    <AbsoluteFill>
      <svg width={W} height={H}>
        <defs>
          <linearGradient id={`fsky${season}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={c0} /><stop offset="0.5" stopColor={c1} /><stop offset="0.72" stopColor={c2} />
          </linearGradient>
          <radialGradient id={`fsun${season}`}>
            <stop offset="0" stopColor="#fff3c8" stopOpacity={0.9} /><stop offset="0.3" stopColor={c2} stopOpacity={0.5} /><stop offset="1" stopColor={c2} stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill={`url(#fsky${season})`} />
        {season === 'night' && Array.from({length: 60}).map((_, i) => (
          <circle key={i} cx={random(`st${i}`) * W} cy={random(`sty${i}`) * 900} r={1 + random(`str${i}`) * 2.2} fill="#fff"
            opacity={0.3 + 0.5 * Math.abs(Math.sin(t * 0.05 + i))} />
        ))}
        {aurora > 0 && <Aurora t={t} op={aurora} />}
        {sun && <circle cx={760} cy={1080} r={420} fill={`url(#fsun${season})`} opacity={0.9 + 0.1 * Math.sin(t * 0.06)} />}
        {sun && <circle cx={760} cy={1080} r={70} fill="#fff1c2" opacity={0.9} />}
        {/* far ridge + spruce rows */}
        <path d={`M0,1120 C200,1060 380,1100 540,1070 C720,1040 900,1090 1080,1050 L1080,${GROUND} L0,${GROUND} Z`} fill={far} opacity={0.7} />
        {Array.from({length: 14}).map((_, i) => (
          <Spruce key={i} x={i * 82 + random(`fx${i}`) * 40} y={1150 + random(`fy${i}`) * 30} s={0.55 + random(`fs${i}`) * 0.25} color={far} snow={snowy} />
        ))}
        {[[60, 1330, 1.25], [1010, 1320, 1.1], [190, 1350, 0.85], [880, 1345, 0.8]].map(([x, y, s], i) => (
          <Spruce key={i} x={x} y={y} s={s} color={near} snow={snowy} />
        ))}
        {/* ground */}
        {ground === 'snow' && (
          <>
            <path d={`M0,${GROUND - 20} C260,${GROUND - 50} 640,${GROUND - 10} 1080,${GROUND - 40} L1080,${H} L0,${H} Z`} fill="#dbe9f2" />
            <path d={`M0,${GROUND - 20} C260,${GROUND - 50} 640,${GROUND - 10} 1080,${GROUND - 40}`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.8} />
          </>
        )}
        {ground !== 'snow' && (
          <path d={`M0,${GROUND - 10} C300,${GROUND - 40} 700,${GROUND} 1080,${GROUND - 30} L1080,${H} L0,${H} Z`}
            fill={ground === 'grass' ? (season === 'dusk' ? '#2e3a1c' : '#3f6a2a') : '#5a3418'} />
        )}
        {ground === 'leaves' && Array.from({length: 70}).map((_, i) => (
          <Leaf key={i} x={random(`lx${i}`) * W} y={GROUND - 20 + random(`ly${i}`) * 520} r={random(`lr${i}`) * 360}
            s={0.6 + random(`ls${i}`) * 0.6} col={['#c8642a', '#e0a13a', '#9a3f1c', '#b88a3a'][i % 4]} />
        ))}
        {ground === 'grass' && Array.from({length: 80}).map((_, i) => {
          const x = random(`gx${i}`) * W, y = GROUND - 10 + random(`gy${i}`) * 520;
          const h = 26 + random(`gh${i}`) * 40, sw = Math.sin(t * 0.07 + i) * 6;
          return <path key={i} d={`M${x - 5},${y} Q${x + sw},${y - h * 0.6} ${x + sw * 1.5},${y - h} Q${x + 3},${y - h * 0.4} ${x + 5},${y} Z`}
            fill={i % 3 ? '#5f9a3e' : '#8cc455'} opacity={season === 'dusk' ? 0.6 : 1} />;
        })}
        {snowDepth > 0 && ground !== 'snow' && (
          <path d={`M0,${GROUND - 10 - snowDepth} C300,${GROUND - 40 - snowDepth} 700,${GROUND - snowDepth} 1080,${GROUND - 30 - snowDepth} L1080,${H} L0,${H} Z`}
            fill="#dbe9f2" opacity={0.95} />
        )}
      </svg>
    </AbsoluteFill>
  );
};

const Leaf: React.FC<{x: number; y: number; r: number; s: number; col: string}> = ({x, y, r, s, col}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M0,-22 C14,-14 16,8 0,22 C-16,8 -14,-14 0,-22 Z" fill={col} />
    <line x1={0} y1={-20} x2={0} y2={20} stroke="#00000044" strokeWidth={2} />
  </g>
);

// ---------------------------------------------------------------- the frog
// Side view facing right; (x, y) = ground point under the belly.
// frozen 0..1 tints to ice; hop 0..1 stretches the hind legs; heart 0..1 shows a glowing heart.
type FP = {x: number; y: number; s?: number; t: number; frozen?: number; hop?: number; flip?: boolean; heart?: number; uid: string; rot?: number; croak?: number; glow?: boolean};

export const Frog: React.FC<FP> = ({x, y, s = 1, t, frozen = 0, hop = 0, flip, heart = 0, uid, rot = 0, croak = 0, glow}) => {
  const fz = Math.max(0, Math.min(1, frozen));
  const base = mix('#b07a42', '#cfe4f0', fz);
  const dark = mix('#6e4520', '#7fa3bb', fz);
  const light = mix('#dcae6e', '#f2fbff', fz);
  const belly = mix('#f0e2c2', '#f4fbff', fz);
  const mask = mix('#3a2212', '#6d8ea6', fz);
  const alive = fz < 0.5;
  const breathe = alive && hop === 0 ? Math.sin(t * 0.25) * 3 : 0;
  // hind leg joints: folded (sitting) -> extended (jumping)
  const J = (a: [number, number], b: [number, number]): [number, number] => [lerp(a[0], b[0], hop), lerp(a[1], b[1], hop)];
  const hip = J([-85, -52], [-90, -60]);
  const knee = J([-2, -26], [-170, -30]);
  const ankle = J([-112, -8], [-250, 0]);
  const toe = J([-18, -2], [-330, 10]);
  const shoulder: [number, number] = [96, -52];
  const hand = J([112, -2], [170, -10]);
  const blink = alive && Math.floor(t / 4 + x) % 37 === 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${rot})`}>
      <defs>
        <radialGradient id={`fb${uid}`} cx="0.45" cy="0.25" r="0.8">
          <stop offset="0" stopColor={light} /><stop offset="0.6" stopColor={base} /><stop offset="1" stopColor={dark} />
        </radialGradient>
        <radialGradient id={`fg${uid}`}>
          <stop offset="0" stopColor={fz > 0.5 ? '#bfefff' : '#ffe9b0'} stopOpacity={0.5} /><stop offset="1" stopColor="#bfefff" stopOpacity={0} />
        </radialGradient>
      </defs>
      {glow && <ellipse cx={0} cy={-80} rx={300} ry={220} fill={`url(#fg${uid})`} />}
      <ellipse cx={-10} cy={4} rx={170} ry={16} fill="#000" opacity={hop > 0.3 ? 0 : 0.25} />
      {/* hind leg */}
      <g stroke={dark} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={`M${hip[0]},${hip[1]} L${knee[0]},${knee[1]}`} strokeWidth={62} />
        <path d={`M${knee[0]},${knee[1]} L${ankle[0]},${ankle[1]}`} strokeWidth={38} />
        <path d={`M${ankle[0]},${ankle[1]} L${toe[0]},${toe[1]}`} strokeWidth={20} />
      </g>
      <g stroke={base} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={`M${hip[0]},${hip[1]} L${knee[0]},${knee[1]}`} strokeWidth={50} />
        <path d={`M${knee[0]},${knee[1]} L${ankle[0]},${ankle[1]}`} strokeWidth={28} />
      </g>
      {/* leg bands */}
      {[0.35, 0.65].map(k => (
        <circle key={k} cx={lerp(hip[0], knee[0], k)} cy={lerp(hip[1], knee[1], k)} r={9} fill={mask} opacity={0.55} />
      ))}
      {/* body */}
      <g transform={`translate(0 ${-breathe * 0.3})`}>
        <path d="M-135,-12 C-150,-75 -90,-138 -5,-146 C60,-152 112,-134 142,-104 C168,-80 172,-52 152,-38 C122,-18 60,-4 -135,-12 Z" fill={`url(#fb${uid})`} />
        <ellipse cx={30} cy={-30 + breathe * 0.2} rx={110} ry={26} fill={belly} opacity={0.85} />
        {/* throat / vocal sacs */}
        {croak > 0 && <ellipse cx={150} cy={-40} rx={30 + croak * 26} ry={20 + croak * 22} fill={mix('#e6d2a8', '#f4ecd8', croak)} opacity={0.9} />}
        {/* dorsolateral ridge */}
        <path d="M-120,-70 C-70,-120 20,-132 90,-118" stroke={light} strokeWidth={6} fill="none" opacity={0.8} strokeLinecap="round" />
        {/* back spots */}
        {[[-60, -100], [-20, -118], [-90, -60], [10, -90]].map(([sx, sy], i) => <ellipse key={i} cx={sx} cy={sy} rx={11} ry={7} fill={dark} opacity={0.5} />)}
        {/* robber's mask through the eye */}
        <path d="M168,-76 C150,-96 110,-108 70,-100 C46,-96 36,-82 44,-70 C70,-74 120,-74 160,-64 Z" fill={mask} />
        <circle cx={66} cy={-84} r={13} fill={mix('#5a3a1e', '#8fb0c4', fz)} />
        {/* mouth */}
        <path d="M168,-56 C140,-50 110,-52 84,-60" stroke={dark} strokeWidth={4} fill="none" strokeLinecap="round" />
        {/* eye */}
        <circle cx={110} cy={-118} r={27} fill={base} />
        {blink || fz > 0.6
          ? <path d="M90,-118 Q110,-108 130,-118" stroke={dark} strokeWidth={6} fill="none" strokeLinecap="round" />
          : <>
              <circle cx={112} cy={-120} r={19} fill={mix('#d9a83a', '#dfeef6', fz)} />
              <ellipse cx={113} cy={-120} rx={11} ry={7} fill="#140c06" />
              <circle cx={106} cy={-126} r={4.5} fill="#fff" opacity={0.9} />
            </>}
      </g>
      {/* front leg */}
      <g stroke={dark} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={`M${shoulder[0]},${shoulder[1]} L${hand[0]},${hand[1]}`} strokeWidth={22} />
        <path d={`M${hand[0]},${hand[1]} l18,4 M${hand[0]},${hand[1]} l10,10 M${hand[0]},${hand[1]} l-4,10`} strokeWidth={8} />
      </g>
      {/* frost sparkles */}
      {fz > 0.15 && Array.from({length: 14}).map((_, i) => {
        const fx = -130 + random(`fr${uid}${i}`) * 290, fy = -140 + random(`fry${uid}${i}`) * 130;
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.1 + i));
        return <path key={i} d={`M${fx - 8},${fy} L${fx + 8},${fy} M${fx},${fy - 8} L${fx},${fy + 8}`} stroke="#fff" strokeWidth={3} opacity={fz * tw} />;
      })}
      {/* heart */}
      {heart > 0 && (
        <g transform={`translate(20 -80) scale(${0.9 + 0.25 * heart})`} opacity={Math.min(1, heart * 1.4)}>
          <circle r={46} fill="#ff4a5e" opacity={0.25 * heart} />
          <path d="M0,16 C-26,-4 -24,-26 -10,-26 C-3,-26 0,-20 0,-16 C0,-20 3,-26 10,-26 C24,-26 26,-4 0,16 Z" fill="#ff4a5e" />
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------- helpers
const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; op?: number; anchor?: 'middle' | 'start' | 'end'}> = ({x, y, text, size = 44, color = CREAM, op = 1, anchor = 'middle'}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} fontFamily={FONT} textAnchor={anchor} opacity={op}
    style={{paintOrder: 'stroke', stroke: 'rgba(4,10,20,0.85)', strokeWidth: 10}}>{text}</text>
);

// Heart monitor strip: flat line, optional beats from `beatFrom` (frames).
const Monitor: React.FC<{t: number; y: number; beats?: boolean; beatFrom?: number; label?: string; color?: string}> = ({t, y, beats = false, beatFrom = 0, label, color = '#5ee0c8'}) => {
  const x0 = 140, x1 = 940, span = x1 - x0;
  const pts: string[] = [];
  const head = (t * 9) % span;
  for (let i = 0; i <= 200; i++) {
    const x = x0 + (i / 200) * span;
    const age = (head - (x - x0) + span) % span;       // frames since the sweep passed this x
    const tx = t - age / 9;
    let v = 0;
    if (beats && tx > beatFrom) {
      const ph = ((tx - beatFrom) % 22) / 22;
      v = ph < 0.06 ? -ph * 900 : ph < 0.12 ? (ph - 0.12) * 900 * 1.6 : ph < 0.16 ? (0.16 - ph) * 300 : 0;
    }
    pts.push(`${x.toFixed(1)},${(y + v).toFixed(1)}`);
  }
  return (
    <g>
      <rect x={110} y={y - 75} width={860} height={130} rx={22} fill="#04121a" opacity={0.78} stroke={color} strokeOpacity={0.4} strokeWidth={3} />
      <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" style={{filter: `drop-shadow(0 0 8px ${color})`}} />
      <circle cx={x0 + head} cy={y} r={9} fill="#fff" />
      {label && <Label x={185} y={y - 40} text={label} size={32} color={color} anchor="start" />}
    </g>
  );
};

// Six-armed frost crystal
const Crystal: React.FC<{x: number; y: number; r: number; op?: number; rot?: number}> = ({x, y, r, op = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} stroke="#eaf8ff" strokeLinecap="round" opacity={op}>
    {[0, 60, 120].map(a => (
      <g key={a} transform={`rotate(${a})`}>
        <line x1={-r} y1={0} x2={r} y2={0} strokeWidth={Math.max(2, r * 0.12)} />
        {[-0.55, 0.55].map(k => (
          <g key={k}>
            <line x1={r * k} y1={0} x2={r * k + Math.sign(k) * r * 0.25} y2={-r * 0.25} strokeWidth={Math.max(1.5, r * 0.07)} />
            <line x1={r * k} y1={0} x2={r * k + Math.sign(k) * r * 0.25} y2={r * 0.25} strokeWidth={Math.max(1.5, r * 0.07)} />
          </g>
        ))}
      </g>
    ))}
  </g>
);

const IceBlock: React.FC<{x: number; y: number; w: number; h: number; op?: number; crack?: number}> = ({x, y, w, h, op = 1, crack = 0}) => (
  <g opacity={op}>
    <rect x={x - w / 2} y={y - h} width={w} height={h} rx={40} fill="#bfe6f7" opacity={0.28} stroke="#eaf8ff" strokeWidth={6} />
    <path d={`M${x - w / 2 + 40},${y - h + 30} L${x - w / 2 + 140},${y - h + 30}`} stroke="#fff" strokeWidth={14} strokeLinecap="round" opacity={0.6} />
    <path d={`M${x - w / 2 + 34},${y - h + 70} L${x - w / 2 + 34},${y - h + 200}`} stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.45} />
    {crack > 0 && (
      <path d={`M${x + 40},${y - h} L${x + 10},${y - h + 90 * crack} L${x + 60},${y - h + 160 * crack} L${x + 20},${y - h + 260 * crack}`}
        stroke="#fff" strokeWidth={5} fill="none" opacity={crack} />
    )}
  </g>
);

// ---------------------------------------------------------------- scenes
export const FHook: React.FC<V> = ({f, dur}) => {
  const shake = f < 14 ? Math.sin(f * 2.3) * (14 - f) * 1.3 : 0;
  const crack = interpolate(f, [dur * 0.7, dur * 0.85], [0, 1], clamp);
  return (
    <AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.6}px)`}}>
      <Forest t={f} season="night" ground="snow" aurora={1} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Snowfall t={f} />
        <IceBlock x={540} y={1290} w={600} h={420} crack={crack} />
        <Frog uid="hk" x={560} y={1220} s={1.35} t={f} frozen={1} glow />
        <Monitor t={f} y={1395} beats beatFrom={dur * 0.8} label="HEARTBEAT" />
      </svg>
    </AbsoluteFill>
  );
};

export const FFall: React.FC<V> = ({f, dur}) => {
  // two hops in from the left, then the frog settles and leaves pile over it
  const hops = [[0, 18, -160, 220], [20, 38, 220, 540]];
  let fx = 540, fy = GROUND - 10, hp = 0, rot = 0;
  for (const [a, b, xa, xb] of hops) {
    if (f >= a && f <= b) {
      const k = (f - a) / (b - a);
      fx = lerp(xa, xb, k); fy = GROUND - 10 - Math.sin(k * Math.PI) * 170;
      hp = Math.sin(k * Math.PI); rot = lerp(-18, 14, k);
    } else if (f < a) { fx = xa; }
  }
  const cover = interpolate(f, [dur * 0.45, dur * 0.95], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Forest t={f} season="fall" ground="leaves" sun />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Frog uid="fl" x={fx} y={fy} s={0.95} t={f} hop={hp} rot={rot} />
        {/* falling leaves; later ones settle on the frog */}
        {Array.from({length: 28}).map((_, i) => {
          const settle = i < 14;
          const start = random(`fa${i}`) * dur * 0.7;
          const k = interpolate(f, [start, start + 40], [0, 1], clamp);
          const tx = settle ? 400 + random(`fx${i}`) * 300 : random(`fx${i}`) * W;
          const ty = settle ? GROUND - 30 - random(`fy${i}`) * 110 * cover : GROUND + random(`fy${i}`) * 300;
          const x = tx + Math.sin(f * 0.1 + i) * 40 * (1 - k);
          const y = lerp(600, ty, k);
          if (k <= 0) return null;
          return <Leaf key={i} x={x} y={y} r={f * 3 * (1 - k) + i * 40} s={1.1} col={['#d8702c', '#eab040', '#a84a1c'][i % 3]} />;
        })}
        <g opacity={cover}>
          {Array.from({length: 30}).map((_, i) => (
            <Leaf key={i} x={400 + random(`cv${i}`) * 300} y={GROUND - 20 - random(`cvy${i}`) * 120} r={random(`cvr${i}`) * 360} s={1.2}
              col={['#c8642a', '#e0a13a', '#9a3f1c', '#b88a3a'][i % 4]} />
          ))}
        </g>
        <Label x={540} y={830} text="ALASKA" size={64} color={GOLD} op={interpolate(f, [6, 16], [0, 1], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

export const FFreeze: React.FC<V> = ({f, dur}) => {
  const fz = interpolate(f, [8, dur * 0.85], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const pct = Math.round(66 * fz);
  return (
    <AbsoluteFill>
      <Forest t={f} season="winter" ground="snow" />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Snowfall t={f} n={50} />
        {/* cut-away of the leaf litter under the snow */}
        <rect x={110} y={880} width={660} height={540} rx={36} fill="#24160c" stroke="#eaf8ff" strokeWidth={5} opacity={0.95} />
        {Array.from({length: 40}).map((_, i) => (
          <Leaf key={i} x={140 + random(`cl${i}`) * 600} y={900 + random(`cly${i}`) * 500} r={random(`clr${i}`) * 360} s={0.9}
            col={['#6a3a1a', '#8a5a2a', '#4a2a12'][i % 3]} />
        ))}
        <rect x={110} y={880} width={660} height={60} rx={30} fill="#eaf4fa" />
        <Frog uid="fz" x={450} y={1280} s={1.05} t={f} frozen={fz} />
        {Array.from({length: 16}).map((_, i) => {
          const appear = (i / 16) * dur * 0.8;
          const g = interpolate(f, [appear, appear + 14], [0, 1], clamp);
          return <Crystal key={i} x={150 + random(`cr${i}`) * 520} y={960 + random(`cry${i}`) * 430} r={18 + random(`crr${i}`) * 26} op={g} rot={i * 17} />;
        })}
        {/* ice meter */}
        <rect x={770} y={900} width={110} height={500} rx={55} fill="#04121a" opacity={0.8} stroke="#eaf8ff" strokeWidth={4} />
        <rect x={785} y={1385 - 470 * fz * 0.66} width={80} height={470 * fz * 0.66} rx={40} fill="#bfe6f7" />
        <line x1={768} y1={1385 - 470 * 0.66} x2={882} y2={1385 - 470 * 0.66} stroke={GOLD} strokeWidth={4} strokeDasharray="10 8" />
        <Label x={825} y={870} text={`${pct}%`} size={52} color="#bfe6f7" />
        <Label x={825} y={1450} text="ICE" size={38} color={CREAM} />
      </svg>
    </AbsoluteFill>
  );
};

export const FStill: React.FC<V> = ({f, dur, sc, fps}) => {
  const to = sc.counter?.to ?? 193;
  const p = interpolate(f, [6, dur - 22], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const n = Math.max(1, Math.round(to * p));
  const done = p >= 0.999;
  const pop = spring({frame: f - (dur - 22), fps, config: {damping: 8}});
  return (
    <AbsoluteFill>
      <Forest t={f} season="night" ground="snow" aurora={0.8} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Snowfall t={f} n={60} />
        <IceBlock x={540} y={1290} w={420} h={230} />
        <Frog uid="st" x={555} y={1250} s={0.75} t={f} frozen={1} />
        <Monitor t={f} y={1395} label="0 BPM" color="#ff7a86" />
      </svg>
      <AbsoluteFill style={{top: 700, height: 'auto', alignItems: 'center', fontFamily: FONT}}>
        <div style={{fontFamily: TITLE_FONT, lineHeight: 1.3, fontSize: 190, fontWeight: 800, color: done ? GOLD : CREAM,
          transform: `scale(${1 + (done ? pop * 0.12 : 0)})`, fontVariantNumeric: 'tabular-nums',
          textShadow: done ? '0 0 40px rgba(245,185,66,0.8), 0 8px 0 rgba(0,0,0,0.5)' : '0 8px 0 rgba(0,0,0,0.5)'}}>{n}</div>
        <div style={{fontSize: 52, fontWeight: 800, color: CREAM, marginTop: -16, letterSpacing: 4, textShadow: '0 3px 8px #000'}}>{sc.counter?.label ?? 'DAYS'}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const FSugar: React.FC<V> = ({f, dur}) => {
  const flow = interpolate(f, [6, dur * 0.8], [0, 1], clamp);
  // liver in the frog's body (frog drawn at s=2 around 540,1330)
  const lx = 560, ly = 1255;
  return (
    <AbsoluteFill>
      <Forest t={f} season="winter" ground="snow" />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <circle cx={540} cy={1150} r={430} fill="#04121a" opacity={0.55} />
        <Frog uid="sg" x={520} y={1360} s={2} t={f} frozen={0.55} />
        {/* liver */}
        <ellipse cx={lx} cy={ly} rx={70} ry={42} fill="#c0563a" opacity={0.9} />
        <ellipse cx={lx} cy={ly} rx={110 + Math.sin(f * 0.3) * 8} ry={80} fill={GOLD} opacity={0.18 + 0.12 * flow} />
        {/* sugar grains streaming out into the body */}
        {Array.from({length: 60}).map((_, i) => {
          const a = random(`sa${i}`) * Math.PI * 2;
          const ph = ((f * (0.6 + random(`sp${i}`) * 0.6) + random(`so${i}`) * 80) % 80) / 80;
          if (random(`sv${i}`) > flow) return null;
          const d = ph * 260;
          const x = lx + Math.cos(a) * d * 1.3, y = ly + Math.sin(a) * d * 0.55;
          return <rect key={i} x={x - 7} y={y - 7} width={14} height={14} rx={3} fill="#fffaf0" opacity={(1 - ph) * 0.95}
            transform={`rotate(${i * 23 + f * 4} ${x} ${y})`} style={{filter: 'drop-shadow(0 0 6px #ffe7a0)'}} />;
        })}
        <Label x={540} y={1015} text="SUGAR = ANTIFREEZE" size={54} color={GOLD} op={interpolate(f, [dur * 0.3, dur * 0.42], [0, 1], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

export const FCells: React.FC<V> = ({f, dur}) => {
  const ice = interpolate(f, [6, dur * 0.8], [0, 1], clamp);
  const cells: [number, number, number][] = [[400, 980, 95], [640, 960, 85], [520, 1150, 100], [330, 1230, 80], [740, 1180, 90], [560, 1350, 70]];
  return (
    <AbsoluteFill style={{backgroundColor: '#061420'}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <clipPath id="lens"><circle cx={540} cy={1160} r={300} /></clipPath>
          <radialGradient id="cellg" cx="0.4" cy="0.35" r="0.8">
            <stop offset="0" stopColor="#ffd6c4" /><stop offset="1" stopColor="#d07a6a" />
          </radialGradient>
        </defs>
        <circle cx={540} cy={1160} r={325} fill="#0c2a3a" />
        <g clipPath="url(#lens)"><g transform="translate(540 1160) scale(0.72) translate(-540 -1160)">
          <rect x={150} y={770} width={780} height={780} fill="#123448" />
          {/* ice in the spaces between cells */}
          {Array.from({length: 26}).map((_, i) => {
            const x = 170 + random(`ix${i}`) * 740, y = 790 + random(`iy${i}`) * 740;
            const inside = cells.some(([cx, cy, r]) => Math.hypot(x - cx, y - cy) < r + 20);
            if (inside) return null;
            const g = interpolate(ice, [i / 30, i / 30 + 0.25], [0, 1], clamp);
            return <Crystal key={i} x={x} y={y} r={30 * g} op={g} rot={i * 13} />;
          })}
          {cells.map(([cx, cy, r], i) => (
            <g key={i} transform={`translate(${cx} ${cy}) scale(${1 + Math.sin(f * 0.1 + i) * 0.02})`}>
              <circle r={r} fill="url(#cellg)" stroke="#ffe8dc" strokeWidth={5} />
              <circle cx={r * 0.15} cy={-r * 0.1} r={r * 0.3} fill="#8a3a4a" opacity={0.8} />
              {Array.from({length: 6}).map((_, k) => (
                <rect key={k} x={Math.cos(k + i) * r * 0.55 - 5} y={Math.sin(k * 2 + i) * r * 0.55 - 5} width={10} height={10} rx={2}
                  fill="#fffaf0" opacity={0.85} transform={`rotate(${k * 30 + f * 3} ${Math.cos(k + i) * r * 0.55} ${Math.sin(k * 2 + i) * r * 0.55})`} />
              ))}
            </g>
          ))}
        </g>
        </g>
        <circle cx={540} cy={1160} r={310} fill="none" stroke="#c9d6de" strokeWidth={22} />
        <circle cx={540} cy={1160} r={322} fill="none" stroke="#5a6a74" strokeWidth={6} />
        <g opacity={interpolate(f, [dur * 0.45, dur * 0.58], [0, 1], clamp)}>
          <Label x={360} y={815} text="ICE: OUTSIDE" size={36} color="#bfe6f7" />
          <Label x={720} y={815} text="CELLS: SAFE ✓" size={36} color={TEAL} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const FThaw: React.FC<V> = ({f, dur}) => {
  const thaw = interpolate(f, [6, dur * 0.75], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const beat = thaw > 0.25 ? 0.6 + 0.4 * Math.abs(Math.sin(f * 0.28)) : thaw * 2;
  return (
    <AbsoluteFill>
      <Forest t={f} season="thaw" ground="leaves" snowDepth={interpolate(thaw, [0, 1], [90, 0])} sun />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          {/* the thawed frog shows through a circle that grows out from the heart: inside-out */}
          <clipPath id="thawclip"><circle cx={560} cy={1160} r={thaw * 420} /></clipPath>
        </defs>
        {/* drips */}
        {Array.from({length: 14}).map((_, i) => {
          const x = 80 + random(`dx${i}`) * 920, ph = ((f + random(`dp${i}`) * 40) % 40) / 40;
          return <ellipse key={i} cx={x} cy={1200 + ph * 140} rx={5} ry={9} fill="#bfe6f7" opacity={(1 - ph) * 0.7 * (1 - thaw * 0.5)} />;
        })}
        <Frog uid="tw0" x={540} y={1290} s={1.25} t={f} frozen={1} />
        <g clipPath="url(#thawclip)"><Frog uid="tw1" x={540} y={1290} s={1.25} t={f} frozen={0} heart={beat} /></g>
        <Monitor t={f} y={1395} beats beatFrom={dur * 0.2} label="HEARTBEAT" />
      </svg>
    </AbsoluteFill>
  );
};

export const FHop: React.FC<V> = ({f, dur}) => {
  const period = 20;
  const i = Math.floor(f / period), k = (f % period) / period;
  const stepX = 150;
  const x = -60 + (i + Math.min(1, k * 1.3)) * stepX;
  const air = Math.min(1, k * 1.3);
  const y = GROUND - 20 - Math.sin(air * Math.PI) * 190;
  const hp = air < 1 ? Math.sin(air * Math.PI) : 0;
  return (
    <AbsoluteFill>
      <Forest t={f} season="spring" ground="grass" sun />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {/* pond */}
        <ellipse cx={860} cy={1420} rx={300} ry={90} fill="#2f6f8a" />
        <ellipse cx={860} cy={1410} rx={260} ry={64} fill="#4a9ab4" opacity={0.6} />
        {[0, 1, 2].map(r => {
          const ph = ((f + r * 15) % 45) / 45;
          return <ellipse key={r} cx={880} cy={1415} rx={40 + ph * 160} ry={12 + ph * 46} fill="none" stroke="#dff4ff" strokeWidth={4} opacity={(1 - ph) * 0.7} />;
        })}
        {[[760, 1400], [990, 1430]].map(([px, py], j) => (
          <ellipse key={j} cx={px} cy={py} rx={46} ry={14} fill="#4f9a3a" />
        ))}
        <Frog uid="hp" x={Math.min(x, 1200)} y={y} s={0.85} t={f} hop={hp} rot={hp ? lerp(-20, 16, air) : 0} />
        <Label x={340} y={1320} text="SPRING!" size={56} color={GOLD} op={interpolate(f, [4, 14], [0, 1], clamp) * interpolate(f, [dur - 10, dur], [1, 0.6], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

export const FOutro: React.FC<V> = ({f}) => {
  const croak = Math.max(0, Math.sin(f * 0.18)) ** 2;
  return (
    <AbsoluteFill>
      <Forest t={f} season="dusk" ground="grass" sun />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <ellipse cx={540} cy={1430} rx={560} ry={130} fill="#3a2a4a" />
        <ellipse cx={540} cy={1420} rx={500} ry={96} fill="#f08a4a" opacity={0.25} />
        {/* log */}
        <rect x={260} y={1270} width={560} height={84} rx={42} fill="#5a3a22" />
        <ellipse cx={820} cy={1312} rx={30} ry={42} fill="#a8774a" /><ellipse cx={820} cy={1312} rx={14} ry={22} fill="#7a5232" />
        <Frog uid="ot" x={520} y={1278} s={1.05} t={f} croak={croak} glow />
        {/* fireflies */}
        {Array.from({length: 16}).map((_, i) => (
          <circle key={i} cx={random(`ffx${i}`) * W + Math.sin(f * 0.04 + i) * 40} cy={850 + random(`ffy${i}`) * 450 + Math.cos(f * 0.05 + i) * 30}
            r={5} fill="#fff2a0" opacity={0.3 + 0.7 * Math.abs(Math.sin(f * 0.09 + i * 1.7))} style={{filter: 'drop-shadow(0 0 8px #fff2a0)'}} />
        ))}
        {croak > 0.6 && <Label x={760} y={1140} text="quack!" size={46} color={CREAM} op={croak} />}
      </svg>
    </AbsoluteFill>
  );
};

export const FROG_VISUALS: Record<string, React.FC<V>> = {
  f_hook: FHook, f_fall: FFall, f_freeze: FFreeze, f_still: FStill, f_sugar: FSugar,
  f_cells: FCells, f_thaw: FThaw, f_hop: FHop, f_outro: FOutro,
};
