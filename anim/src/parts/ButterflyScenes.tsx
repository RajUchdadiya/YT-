import React from 'react';
import {AbsoluteFill, interpolate, random, Easing} from 'remotion';
import {Monarch, ButterflyDefs} from './Butterfly';
import {FONT, GOLD, TEAL, CREAM} from './Text';
import {Scene} from '../types';

type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080, H = 1920;

// ---------- scenery helpers (layered for depth) ----------
const Grad: React.FC<{id: string; stops: string[]}> = ({id, stops}) => (
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
    {stops.map((c, i) => <stop key={i} offset={i / (stops.length - 1)} stopColor={c} />)}
  </linearGradient>
);

const SkyBg: React.FC<{stops: string[]; sun?: [number, number, number]; sunCol?: string; t: number}> = ({stops, sun, sunCol = '#fff1c9', t}) => {
  const u = React.useId().replace(/:/g, '');
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <Grad id={`s${u}`} stops={stops} />
        <radialGradient id={`g${u}`}><stop offset="0" stopColor={sunCol} stopOpacity={0.9} /><stop offset="0.25" stopColor={sunCol} stopOpacity={0.35} /><stop offset="1" stopColor={sunCol} stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#s${u})`} />
      {sun && <>
        <circle cx={sun[0]} cy={sun[1]} r={sun[2] * 6} fill={`url(#g${u})`} opacity={0.9 + 0.1 * Math.sin(t * 0.06)} />
        <circle cx={sun[0]} cy={sun[1]} r={sun[2]} fill={sunCol} />
      </>}
    </svg>
  );
};

const Clouds: React.FC<{t: number; y: number; col: string; op?: number; speed?: number}> = ({t, y, col, op = 0.55, speed = 0.4}) => (
  <svg width={W} height={H} style={{position: 'absolute', filter: 'blur(3px)'}}>
    {[0, 1, 2, 3].map(i => {
      const x = ((i * 380 + t * speed * (1 + i * 0.2)) % 1500) - 250;
      const yy = y + (i % 2) * 90, s = 0.8 + (i % 3) * 0.3;
      return <g key={i} transform={`translate(${x} ${yy}) scale(${s})`} fill={col} opacity={op}>
        <ellipse cx={0} cy={0} rx={120} ry={34} /><ellipse cx={-50} cy={-22} rx={60} ry={36} /><ellipse cx={40} cy={-30} rx={70} ry={44} />
      </g>;
    })}
  </svg>
);

// mountain ridges, far ones paler (atmospheric perspective), with mist between them
const Ridges: React.FC<{base: number; cols: string[]; mist: string; t: number}> = ({base, cols, mist, t}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    {cols.map((c, i) => {
      const y0 = base + i * 110, amp = 150 - i * 25;
      const pts = Array.from({length: 13}).map((_, k) => {
        const x = k * 95 - 40;
        const yy = y0 - amp * (0.4 + 0.6 * Math.abs(Math.sin(k * 1.3 + i * 2.1))) ;
        return `${x},${yy}`;
      }).join(' ');
      return <g key={i}>
        <polygon points={`-40,${H} ${pts} ${W + 40},${H}`} fill={c} />
        <rect x={0} y={y0 - 40} width={W} height={120} fill={mist} opacity={0.18 + 0.05 * Math.sin(t * 0.03 + i)} style={{filter: 'blur(20px)'}} />
      </g>;
    })}
  </svg>
);

const GodRays: React.FC<{t: number; x?: number; col?: string}> = ({t, x = 900, col = '#ffe2a0'}) => (
  <svg width={W} height={H} style={{position: 'absolute', filter: 'blur(12px)', mixBlendMode: 'screen'}}>
    {[0, 1, 2, 3, 4].map(i => (
      <polygon key={i} points={`${x + i * 40},-50 ${x + 70 + i * 40},-50 ${x - 500 + i * 130},${H} ${x - 640 + i * 130},${H}`}
        fill={col} opacity={0.06 + 0.04 * Math.sin(t * 0.04 + i * 1.7)} />
    ))}
  </svg>
);

const Bokeh: React.FC<{t: number; cols: string[]; n?: number}> = ({t, cols, n = 18}) => (
  <svg width={W} height={H} style={{position: 'absolute', filter: 'blur(6px)'}}>
    {Array.from({length: n}).map((_, i) => {
      const x = random(`bx${i}`) * W, y = (random(`by${i}`) * H - t * (0.2 + random(`bs${i}`) * 0.5) + H) % H;
      return <circle key={i} cx={x + Math.sin(t * 0.02 + i) * 20} cy={y} r={14 + random(`br${i}`) * 40} fill={cols[i % cols.length]} opacity={0.18 + 0.12 * Math.sin(t * 0.05 + i)} />;
    })}
  </svg>
);

// a small flock of far-away butterflies drifting along a direction
const Flock: React.FC<{t: number; n: number; area: [number, number, number, number]; vx: number; vy: number; s?: number; seed: string}> = ({t, n, area, vx, vy, s = 0.18, seed}) => {
  const [x0, y0, w, h] = area;
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const x = x0 + ((((random(`${seed}x${i}`) * w + t * vx * (0.7 + random(`${seed}v${i}`) * 0.6)) % w) + w) % w);
        const y = y0 + ((((random(`${seed}y${i}`) * h + t * vy + Math.sin(t * 0.08 + i) * 12) % h) + h) % h);
        return <Monarch key={i} uid={`${seed}${i}`} simple x={x} y={y} s={s * (0.6 + random(`${seed}s${i}`) * 0.8)} t={t} phase={i * 1.3} flap={1.6}
          rot={Math.atan2(vy, vx) * 57 + 90} tilt={0.7} />;
      })}
    </>
  );
};

const FirTree: React.FC<{x: number; y: number; s: number; col: string; dark: string; clusters?: number; t: number; seed: string}> = ({x, y, s, col, dark, clusters = 0, t, seed}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-10} y={-40} width={20} height={60} fill={dark} />
    {[0, 1, 2, 3, 4, 5].map(i => {
      const yy = -40 - i * 62, w = 150 - i * 22;
      return <g key={i}>
        <path d={`M${-w},${yy} Q0,${yy - 40} ${w},${yy} L0,${yy - 110} Z`} fill={i % 2 ? col : dark} />
        {/* orange monarch clusters hanging on the branches */}
        {Array.from({length: Math.round(clusters * (6 - i) / 2)}).map((_, k) => {
          const px = (random(`${seed}${i}${k}`) - 0.5) * w * 1.6, py = yy - 18 - random(`${seed}q${i}${k}`) * 40;
          const open = 0.5 + 0.5 * Math.sin(t * 0.12 + k * 2 + i);
          return <g key={k} transform={`translate(${px} ${py})`}>
            <ellipse cx={-7 * open} cy={0} rx={4 + 5 * open} ry={9} fill={open > 0.4 ? '#f07a12' : '#8a6a4a'} />
            <ellipse cx={7 * open} cy={0} rx={4 + 5 * open} ry={9} fill={open > 0.4 ? '#ff9a2e' : '#7a5a3c'} />
          </g>;
        })}
      </g>;
    })}
  </g>
);

const Milkweed: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(t * 0.04) * 2})`}>
    <path d="M0,0 Q-10,-220 6,-420" stroke="#3f6b2e" strokeWidth={14} fill="none" />
    <path d="M-2,-160 Q-120,-200 -170,-130 Q-90,-120 -2,-150 Z" fill="#4d8a36" />
    <path d="M4,-250 Q120,-300 170,-230 Q90,-220 4,-240 Z" fill="#5a9a3e" />
    {Array.from({length: 26}).map((_, i) => {
      const a = (i / 26) * Math.PI * 2, r = 26 + (i % 3) * 22;
      return <g key={i} transform={`translate(${6 + Math.cos(a) * r} ${-440 + Math.sin(a) * r * 0.6})`}>
        {[0, 72, 144, 216, 288].map(d => <ellipse key={d} rx={5} ry={11} transform={`rotate(${d}) translate(0 -8)`} fill={i % 2 ? '#e88ab0' : '#f4a6c4'} />)}
        <circle r={4} fill="#fff2c0" />
      </g>;
    })}
  </g>
);

// ---------- scenes ----------
export const BHook: React.FC<V> = ({f}) => {
  const x = 540 + Math.sin(f * 0.03) * 60, y = 1150 + Math.sin(f * 0.05) * 40;
  return (
    <AbsoluteFill>
      <SkyBg t={f} stops={['#0c1a38', '#2e5584', '#e7935a', '#ffcf8a']} sun={[820, 1250, 70]} />
      <Clouds t={f} y={760} col="#ffd9b0" op={0.35} />
      <Ridges base={1520} cols={['#6a6f99', '#4c4f7a', '#2f2f52']} mist="#ffd2b0" t={f} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <ButterflyDefs />
        <Flock t={f} n={40} area={[-100, 700, 1300, 700]} vx={1.6} vy={-0.6} seed="hk" />
        <Monarch uid="hero" x={x} y={y} s={2.3} t={f} rot={-12 + Math.sin(f * 0.04) * 6} tilt={0.85} glow />
      </svg>
      <GodRays t={f} x={1000} />
    </AbsoluteFill>
  );
};

export const BIntro: React.FC<V> = ({f}) => (
  <AbsoluteFill>
    <SkyBg t={f} stops={['#16300f', '#2f5a24', '#6f9a3c', '#a9c25a']} />
    <Bokeh t={f} cols={['#f7e38a', '#ffffff', '#b8e07a', '#ffb05a']} n={22} />
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <ButterflyDefs />
      <Milkweed x={540} y={1960} s={1.9} t={f} />
      <Monarch uid="rest" x={552} y={1085} s={2.4} t={f} flap={0.28} tilt={0.92} rot={-8} />
    </svg>
    <GodRays t={f} x={950} col="#fff4c0" />
  </AbsoluteFill>
);

// stylised North America; routes from the north converge on the Mexican mountains
const NA = 'M190,760 C260,700 420,690 560,700 C700,690 840,720 900,780 C930,830 900,900 860,930 C840,980 860,1040 830,1080 C800,1120 760,1110 740,1160 C720,1200 700,1240 660,1250 C620,1260 600,1300 560,1340 C540,1380 520,1420 480,1430 C450,1420 440,1380 420,1340 C390,1290 330,1250 300,1190 C270,1130 230,1060 210,980 C190,900 160,820 190,760 Z';
export const BMap: React.FC<V> = ({f, dur}) => {
  const p = interpolate(f, [10, dur - 15], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const dest: [number, number] = [470, 1395];
  const starts: [number, number][] = [[300, 820], [480, 780], [660, 800], [800, 880]];
  const lab = (x: number, y: number, t: string, c = CREAM, fs = 38, o = 1) =>
    <text x={x} y={y} fill={c} fontSize={fs} fontWeight={700} fontFamily={FONT} textAnchor="middle" opacity={o} style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.6)', strokeWidth: 6}}>{t}</text>;
  return (
    <AbsoluteFill>
      <SkyBg t={f} stops={['#07101f', '#0f2038', '#16304d']} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <ButterflyDefs />
        <path d={NA} fill="#2c4a33" stroke="#c9983c" strokeWidth={4} />
        <path d="M250,1000 C450,990 700,1010 860,960" stroke="#c9983c" strokeWidth={2} strokeDasharray="10 10" opacity={0.6} fill="none" />
        <path d="M330,1200 C420,1180 560,1190 700,1170" stroke="#c9983c" strokeWidth={2} strokeDasharray="10 10" opacity={0.6} fill="none" />
        {lab(560, 880, 'कनाडा', CREAM, 40)}
        {lab(740, 1060, 'अमेरिका', CREAM, 40)}
        {lab(640, 1420, 'मैक्सिको', GOLD, 44)}
        {starts.map(([sx, sy], i) => {
          const q = Math.max(0, Math.min(1, p * 1.15 - i * 0.05));
          const cx = (sx + dest[0]) / 2 + (i - 1.5) * 60, cy = (sy + dest[1]) / 2;
          const path = `M${sx},${sy} Q${cx},${cy} ${dest[0]},${dest[1]}`;
          const bx = (1 - q) ** 2 * sx + 2 * (1 - q) * q * cx + q * q * dest[0];
          const by = (1 - q) ** 2 * sy + 2 * (1 - q) * q * cy + q * q * dest[1];
          return <g key={i}>
            <path d={path} stroke="#ff9a2e" strokeWidth={6} fill="none" strokeDasharray={1000} strokeDashoffset={1000 * (1 - q)} strokeLinecap="round" opacity={0.85} style={{filter: 'drop-shadow(0 0 8px rgba(255,154,46,0.8))'}} />
            {q > 0.02 && q < 0.99 && <Monarch uid={`m${i}`} simple x={bx} y={by} s={0.22} t={f} phase={i} flap={1.8} rot={Math.atan2(dest[1] - sy, dest[0] - sx) * 57 + 90} />}
          </g>;
        })}
        <circle cx={dest[0]} cy={dest[1]} r={16 + 6 * Math.sin(f * 0.15)} fill={GOLD} opacity={0.9} />
      </svg>
    </AbsoluteFill>
  );
};

export const BCompass: React.FC<V> = ({f}) => {
  const bx = 540 + Math.sin(f * 0.04) * 50, by = 1250;
  return (
    <AbsoluteFill>
      <SkyBg t={f} stops={['#123a6a', '#3d78b0', '#8fc3e6', '#d8eef8']} sun={[820, 820, 80]} />
      <Clouds t={f} y={1450} col="#ffffff" op={0.7} speed={1.4} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <ButterflyDefs />
        {/* sun direction line */}
        <line x1={820} y1={820} x2={bx} y2={by} stroke={GOLD} strokeWidth={5} strokeDasharray="14 12" opacity={0.85} />
        {/* compass rose */}
        <g transform={`translate(${bx} ${by}) rotate(${f * 0.6})`} opacity={0.45}>
          <circle r={260} fill="none" stroke="#ffffff" strokeWidth={3} />
          {[0, 90, 180, 270].map(a => <path key={a} d="M0,-250 L14,-200 L-14,-200 Z" fill="#ffffff" transform={`rotate(${a})`} />)}
        </g>
        {/* wind streaks */}
        {Array.from({length: 10}).map((_, i) => {
          const x = ((i * 140 + f * 14) % 1300) - 150, y = 1000 + (i * 97) % 600;
          return <path key={i} d={`M${x},${y} q60,-14 120,0 t120,0`} stroke="#ffffff" strokeWidth={4} fill="none" opacity={0.45} strokeLinecap="round" />;
        })}
        <Monarch uid="cmp" x={bx} y={by} s={1.8} t={f} rot={-35} tilt={0.8} glow />
      </svg>
    </AbsoluteFill>
  );
};

export const BForest: React.FC<V> = ({f, dur}) => {
  const fill = interpolate(f, [0, dur * 0.7], [0.3, 1], clamp);
  return (
    <AbsoluteFill>
      <SkyBg t={f} stops={['#0b1a24', '#1f4250', '#8aa59a', '#e9d49a']} sun={[760, 900, 60]} sunCol="#ffe9b8" />
      <Ridges base={1150} cols={['#5d7a7a', '#3d5a58', '#26403c']} mist="#e8eedf" t={f} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <ButterflyDefs />
        {[[120, 1500, 1.5], [400, 1430, 1.1], [700, 1470, 1.35], [960, 1520, 1.6], [260, 1700, 2.0], [820, 1760, 2.1]].map(([x, y, s], i) => (
          <FirTree key={i} seed={`ft${i}`} x={x} y={y} s={s} col="#1f4a34" dark="#153526" clusters={7 * fill} t={f} />
        ))}
        <Flock t={f} n={Math.round(70 * fill)} area={[-60, 650, 1200, 900]} vx={0.6} vy={-0.3} s={0.2} seed="fo" />
      </svg>
      <GodRays t={f} x={860} col="#fff0c0" />
    </AbsoluteFill>
  );
};

export const BGenerations: React.FC<V> = ({f, dur}) => {
  const N = 4;
  const lab = ['पीढ़ी 1', 'पीढ़ी 2', 'पीढ़ी 3', 'पीढ़ी 4'];
  return (
    <AbsoluteFill>
      <SkyBg t={f} stops={['#0c1730', '#26406a', '#7aa0c8', '#f2d29a']} />
      <Clouds t={f} y={900} col="#ffffff" op={0.25} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <ButterflyDefs />
        <path d="M220,1330 C320,1180 440,1180 470,1130 C560,1000 640,980 690,930 C780,860 860,820 900,760" stroke="#ffffff" strokeWidth={4} strokeDasharray="12 14" fill="none" opacity={0.5} />
        {Array.from({length: N}).map((_, i) => {
          const a = (i / N) * dur * 0.85, o = interpolate(f, [a, a + 10], [0, 1], clamp);
          const pts = [[220, 1330], [470, 1130], [690, 930], [900, 760]][i];
          const active = f >= a && (i === N - 1 || f < (i + 1) / N * dur * 0.85);
          return <g key={i} opacity={o}>
            <Monarch uid={`g${i}`} x={pts[0]} y={pts[1]} s={active ? 1.0 : 0.7} t={f} phase={i} rot={30} tilt={0.85} glow={active} />
            <text x={pts[0]} y={pts[1] + 110} fill={active ? GOLD : CREAM} fontSize={40} fontWeight={800} fontFamily={FONT} textAnchor="middle"
              style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.55)', strokeWidth: 6}}>{lab[i]}</text>
          </g>;
        })}
        <text x={900} y={660} fill={TEAL} fontSize={44} fontWeight={800} fontFamily={FONT} textAnchor="middle"
          opacity={interpolate(f, [dur * 0.8, dur * 0.9], [0, 1], clamp)}>उत्तर ↑</text>
      </svg>
    </AbsoluteFill>
  );
};

export const BNewGen: React.FC<V> = ({f, dur}) => {
  const k = interpolate(f, [0, dur], [0, 1], {easing: Easing.inOut(Easing.quad)});
  const x = 260 + 420 * k, y = 1500 - 520 * k;
  return (
    <AbsoluteFill>
      <SkyBg t={f} stops={['#140c2a', '#3c2a5c', '#c0705a', '#ffc27a']} sun={[760, 1060, 55]} />
      <Ridges base={1250} cols={['#6a4a6e', '#4a3352', '#2a1d33']} mist="#ffb08a" t={f} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <ButterflyDefs />
        {/* the far forest glowing orange with butterflies */}
        <ellipse cx={760} cy={1190} rx={190} ry={60} fill="#ff8a1e" opacity={0.35 + 0.15 * Math.sin(f * 0.1)} style={{filter: 'blur(22px)'}} />
        <Flock t={f} n={18} area={[620, 1100, 280, 120]} vx={0.4} vy={-0.2} s={0.12} seed="ng" />
        <Monarch uid="new" x={x} y={y} s={1.5} t={f} rot={40} tilt={0.85} glow />
      </svg>
      <GodRays t={f} x={900} col="#ffd0a0" />
    </AbsoluteFill>
  );
};

export const BOutro: React.FC<V> = ({f}) => (
  <AbsoluteFill>
    <SkyBg t={f} stops={['#170b28', '#5a2a5a', '#e0785a', '#ffc070']} sun={[540, 1250, 110]} />
    <Ridges base={1500} cols={['#5a3a5a', '#3a2540', '#1e1428']} mist="#ffb080" t={f} />
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <ButterflyDefs />
      {Array.from({length: 46}).map((_, i) => {
        const a = f * 0.02 + i * 0.6, r = 80 + i * 9;
        const x = 540 + Math.cos(a) * r, y = 1300 - i * 13 + Math.sin(a) * r * 0.35;
        return <Monarch key={i} uid={`o${i}`} simple={i > 6} x={x} y={y} s={0.15 + (46 - i) * 0.006} t={f} phase={i} flap={1.5} rot={a * 57} tilt={0.8} />;
      })}
    </svg>
    <GodRays t={f} x={700} col="#ffd8a8" />
  </AbsoluteFill>
);

export const BUTTERFLY_VISUALS: Record<string, React.FC<V>> = {
  b_hook: BHook, b_intro: BIntro, b_map: BMap, b_compass: BCompass, b_forest: BForest, b_gens: BGenerations, b_newgen: BNewGen, b_outro: BOutro,
};
