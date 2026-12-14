import React from 'react';
import {AbsoluteFill, interpolate, random, spring, Easing} from 'remotion';
import {FONT, TITLE_FONT, CREAM, GOLD, TEAL} from './Text';
import {Frog} from './FrogScenes';
import {Scene} from '../types';

// Alligator in the ice (hybrid video, English). Real footage for the hook, the frozen marsh and the thaw;
// the frozen-swamp count, the "danger snorkel" cut-away, the slowing heart and the winter face-off are
// original flat-vector animation. Labels stay inside the phone safe zone (x 170-910, y 190-1370 above the caption box).
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080, H = 1920;
const ICE = '#dff1fb', ICE_D = '#a9d3ea', WATER = '#1d5a7a', WATER_D = '#0b2a40';

const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; op?: number; font?: string}> = ({x, y, text, size = 44, color = CREAM, op = 1, font = FONT}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} textAnchor="middle" fontFamily={font} opacity={op}
    style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.75)', strokeWidth: 8}}>{text}</text>
);

// ---------------------------------------------------------------- the alligator, side view, snout tip at (0,0), body to the left
const Gator: React.FC<{t: number; jaw?: number; sleep?: boolean; tint?: number}> = ({t, jaw = 0, sleep, tint = 0}) => {
  const mixc = (a: string, b: string) => tint > 0.5 ? b : a;
  const body = mixc('#4a5a30', '#5f7a86'), dark = mixc('#2f3a1e', '#3d5664'), belly = mixc('#d6cc94', '#cfe2ea');
  const sway = Math.sin(t * 0.06) * 6;
  return (
    <g>
      {/* tail */}
      <path d={`M-560,-10 C-700,${-20 + sway} -840,${10 + sway} -980,${30 + sway * 1.6} C-840,${48 + sway} -700,46 -560,40 Z`} fill={body} />
      {Array.from({length: 7}).map((_, i) => <polygon key={i} points={`${-600 - i * 52},${-12 + sway * i / 7} ${-578 - i * 52},${-38 + sway * i / 7} ${-556 - i * 52},${-12 + sway * i / 7}`} fill={dark} />)}
      {/* legs */}
      <path d="M-480,40 L-500,110 L-450,114 L-440,46 Z" fill={dark} />
      <path d="M-250,40 L-235,108 L-190,110 L-200,44 Z" fill={dark} />
      {/* body */}
      <path d="M-600,-14 C-520,-70 -280,-78 -160,-46 C-120,-36 -100,-20 -90,0 L-90,30 C-200,62 -460,66 -600,40 Z" fill={body} />
      <path d="M-580,34 C-450,58 -240,56 -110,28 L-100,40 C-240,74 -460,74 -590,46 Z" fill={belly} />
      {Array.from({length: 8}).map((_, i) => <polygon key={i} points={`${-560 + i * 52},-50 ${-540 + i * 52},-76 ${-520 + i * 52},-52`} fill={dark} />)}
      {/* head: long rounded snout */}
      <path d="M-170,-40 C-120,-62 -40,-50 -6,-26 C6,-16 6,-2 -6,2 L-170,10 Z" fill={body} />
      <g transform={`rotate(${jaw * 12} -160 6)`}>
        <path d="M-170,6 L-8,4 C2,8 0,18 -10,22 C-60,30 -130,30 -170,26 Z" fill={mixc('#5a6a3a', '#6e8a96')} />
        {jaw > 0.1 && Array.from({length: 8}).map((_, i) => <polygon key={i} points={`${-150 + i * 18},8 ${-144 + i * 18},-4 ${-138 + i * 18},8`} fill="#f4f0e0" />)}
      </g>
      {/* nostril bump at the tip + eye bump */}
      <ellipse cx={-16} cy={-30} rx={16} ry={10} fill={dark} />
      <circle cx={-14} cy={-33} r={4} fill="#111" />
      <ellipse cx={-120} cy={-58} rx={26} ry={18} fill={body} />
      {sleep
        ? <path d="M-136,-60 Q-120,-50 -104,-60" stroke="#111" strokeWidth={5} fill="none" strokeLinecap="round" />
        : <><circle cx={-118} cy={-60} r={10} fill="#e8c43a" /><rect x={-120} y={-68} width={4} height={16} rx={2} fill="#111" /></>}
      <path d="M-40,8 C-80,14 -120,14 -160,10" stroke="#1c2410" strokeWidth={4} fill="none" opacity={0.6} />
    </g>
  );
};

// A frost crystal (six arms with side branches)
const Crystal: React.FC<{x: number; y: number; r: number; op?: number; rot?: number}> = ({x, y, r, op = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={op}>
    {[0, 60, 120, 180, 240, 300].map(a => (
      <g key={a} transform={`rotate(${a})`}>
        <line x1={0} y1={0} x2={0} y2={-r} stroke="#f2fbff" strokeWidth={Math.max(2, r * 0.07)} strokeLinecap="round" />
        <line x1={0} y1={-r * 0.55} x2={-r * 0.22} y2={-r * 0.75} stroke="#f2fbff" strokeWidth={Math.max(2, r * 0.05)} strokeLinecap="round" />
        <line x1={0} y1={-r * 0.55} x2={r * 0.22} y2={-r * 0.75} stroke="#f2fbff" strokeWidth={Math.max(2, r * 0.05)} strokeLinecap="round" />
      </g>
    ))}
  </g>
);

// ---------------------------------------------------------------- 1. hook overlay: frost creeps over the real footage
export const AlFrost: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const g = interpolate(f, [0, dur * 0.8], [0.25, 1], {...clamp, easing: Easing.out(Easing.quad)});
  const crack = interpolate(p, [0.55, 0.7], [0, 1], clamp);
  const edge = Array.from({length: 26}).map((_, i) => {
    const side = i % 4;
    const u = random(`fu${i}`), d = random(`fd${i}`) * 150;
    const x = side === 0 || side === 2 ? u * W : side === 1 ? W - d : d;
    const y = side === 0 ? d : side === 2 ? H - d : 200 + u * 1600;
    return {x, y, r: (40 + random(`fr${i}`) * 70) * g, rot: random(`fo${i}`) * 60};
  });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 52%, rgba(160,215,245,0) ${62 - g * 22}%, rgba(190,230,250,${0.35 + 0.35 * g}) 100%)`}} />
      <AbsoluteFill style={{background: `rgba(120,190,230,${0.12 * g})`, mixBlendMode: 'screen'}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {edge.map((c, i) => <Crystal key={i} x={c.x} y={c.y} r={c.r} rot={c.rot} op={0.85} />)}
        {crack > 0 && (
          <path d={`M120,${1180} L${120 + 180 * crack},${1150 + 30 * crack} L${120 + 300 * crack},${1200} L${120 + 470 * crack},${1160} L${120 + 640 * crack},${1210} L${120 + 840 * crack},${1170}`}
            stroke="#f2fbff" strokeWidth={6} fill="none" opacity={0.85} strokeLinecap="round" />
        )}
        {Array.from({length: 14}).map((_, i) => (
          <circle key={i} cx={170 + random(`sx${i}`) * 740} cy={620 + random(`sy${i}`) * 700} r={4 + random(`sr${i}`) * 4} fill="#ffffff"
            opacity={Math.max(0, Math.sin(f * 0.15 + i * 1.9)) * g} style={{filter: 'drop-shadow(0 0 8px #ffffff)'}} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2. the frozen swamp from above: 18 snouts poke through
const SNOUTS: [number, number, number][] = [
  [300, 760, 20], [520, 720, -10], [760, 780, 30], [240, 900, -25], [430, 880, 10], [650, 920, -35], [850, 900, 15],
  [330, 1040, 40], [540, 1010, -5], [760, 1060, 25], [220, 1180, 5], [420, 1160, -30], [620, 1190, 20], [840, 1200, -15],
  [320, 1300, 15], [520, 1300, -20], [720, 1310, 35], [900, 1050, -40],
];
const Snout: React.FC<{x: number; y: number; rot: number; s: number}> = ({x, y, rot, s}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {/* the breathing hole in the ice, the snout tip and the two eye bumps */}
    <ellipse cx={0} rx={104} ry={60} fill="#2d6f92" opacity={0.75} />
    <ellipse cx={0} rx={104} ry={60} fill="none" stroke="#ffffff" strokeWidth={4} opacity={0.8} />
    {/* broad, rounded U-shaped alligator snout: tip on the right, eyes at the back */}
    <path d="M-74,-34 L30,-28 C62,-27 80,-16 80,0 C80,16 62,27 30,28 L-74,34 Z" fill="#33421f" />
    <path d="M-74,-34 L30,-28 C62,-27 80,-16 80,0" stroke="#5a6e3c" strokeWidth={5} fill="none" />
    {[[-10, -12], [10, 10], [-30, 8], [20, -14], [-40, -16], [40, 4]].map(([a, b], k) => <circle key={k} cx={a} cy={b} r={4} fill="#26321a" />)}
    <ellipse cx={66} cy={-7} rx={6} ry={5} fill="#0c0c0c" /><ellipse cx={66} cy={7} rx={6} ry={5} fill="#0c0c0c" />
    <ellipse cx={-62} cy={-30} rx={17} ry={13} fill="#3f5228" stroke="#1e2812" strokeWidth={3} /><ellipse cx={-62} cy={30} rx={17} ry={13} fill="#3f5228" stroke="#1e2812" strokeWidth={3} />
    <circle cx={-58} cy={-31} r={6} fill="#e8c43a" /><circle cx={-58} cy={31} r={6} fill="#e8c43a" />
    <rect x={-59} y={-36} width={3} height={10} fill="#111" /><rect x={-59} y={26} width={3} height={10} fill="#111" />
  </g>
);
export const AlPond: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const shown = Math.floor(interpolate(p, [0.08, 0.62], [0, 18], clamp));
  const zoom = interpolate(p, [0.7, 0.9], [1, 1.7], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const [zx, zy] = [540, 1010];
  // the ice (and its zoom) is clipped below the title area
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="alsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5d8fb8" /><stop offset="1" stopColor="#c6e2f2" /></linearGradient>
          <radialGradient id="alice" cx="0.5" cy="0.5" r="0.7"><stop offset="0" stopColor="#eaf6fc" /><stop offset="1" stopColor="#b6d9ec" /></radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#alsky)" />
        <clipPath id="alpclip"><rect x={0} y={660} width={W} height={H - 660} /></clipPath>
        <g clipPath="url(#alpclip)"><g transform={`translate(${zx} ${zy}) scale(${zoom}) translate(${-zx} ${-zy})`}>
          <rect x={-200} y={640} width={W + 400} height={1400} fill="url(#alice)" />
          {/* bare cypress trunks and knees poking through the ice */}
          {[[140, 690], [960, 720], [120, 1240], [980, 1320], [600, 1420]].map(([x, y], i) => (
            <g key={i}><ellipse cx={x} cy={y} rx={46} ry={20} fill="#8fa9b8" /><rect x={x - 22} y={y - 260} width={44} height={260} fill="#5a4636" /><ellipse cx={x} cy={y} rx={30} ry={12} fill="#4a3a2c" /></g>
          ))}
          {Array.from({length: 9}).map((_, i) => {
            const x = 160 + random(`ck${i}`) * 760, y = 700 + random(`cy${i}`) * 650;
            return <path key={i} d={`M${x},${y} l${40 + random(`c1${i}`) * 60},${-20 + random(`c2${i}`) * 40} l${30 + random(`c3${i}`) * 50},${-30 + random(`c4${i}`) * 60}`} stroke="#ffffff" strokeWidth={4} fill="none" opacity={0.7} />;
          })}
          {SNOUTS.slice(0, shown).map(([x, y, r], i) => {
            const pop = Math.min(1, (p - (0.08 + i * 0.03)) / 0.03);
            return <Snout key={i} x={x} y={y} rot={r} s={0.45 + 0.3 * Math.max(0, Math.min(1, pop)) + (pop < 1 ? 0.15 * Math.sin(pop * Math.PI) : 0)} />;
          })}
          {/* breath puffs on the zoomed snout */}
          {zoom > 1.4 && [0, 1, 2].map(k => {
            const q = ((f * 0.03 + k * 0.33) % 1);
            return <circle key={k} cx={590 + q * 40} cy={1000 - q * 60} r={6 + q * 14} fill="#ffffff" opacity={0.6 * (1 - q)} />;
          })}
        </g></g>
        <g opacity={interpolate(p, [0.66, 0.72], [1, 0], clamp)}>
          <rect x={300} y={1200} width={480} height={150} rx={28} fill="rgba(10,30,48,0.82)" stroke={TEAL} strokeWidth={4} />
          <text x={540} y={1288} fill={GOLD} fontSize={78} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT}>{shown}</text>
          <text x={540} y={1332} fill={CREAM} fontSize={30} fontWeight={800} textAnchor="middle" fontFamily={FONT}>GATORS IN THE ICE</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. the danger snorkel, cut-away
export const AlSnorkel: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const surf = 880;
  const rise = interpolate(p, [0, 0.3], [1, 0], {...clamp, easing: Easing.out(Easing.cubic)});
  const ice = interpolate(p, [0.32, 0.6], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const tipX = 620, tipY = surf - 6 + rise * 260;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="snsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4d7fae" /><stop offset="1" stopColor="#bfdcee" /></linearGradient>
          <linearGradient id="snw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={WATER} /><stop offset="1" stopColor={WATER_D} /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#snsky)" />
        <path d={`M0,${surf} L0,${surf - 90} C220,${surf - 150} 420,${surf - 70} 620,${surf - 110} C820,${surf - 150} 960,${surf - 80} 1080,${surf - 100} L1080,${surf} Z`} fill="#e9f4fa" />
        <rect y={surf} width={W} height={H - surf} fill="url(#snw)" />
        <path d={`M0,1500 C300,1460 700,1520 1080,1470 L1080,${H} L0,${H} Z`} fill="#2a2418" />
        {/* the gator hangs head-up, tail down */}
        <g transform={`translate(${tipX} ${tipY}) rotate(-38) scale(0.95)`}><Gator t={f} sleep={ice > 0.8} /></g>
        {/* ice sheet grows in from both sides and stops at the snout */}
        {ice > 0 && <>
          <rect x={0} y={surf - 16} width={(tipX - 40) * ice} height={40} fill={ICE} stroke={ICE_D} strokeWidth={3} />
          <rect x={W - (W - tipX - 40) * ice} y={surf - 16} width={(W - tipX - 40) * ice} height={40} fill={ICE} stroke={ICE_D} strokeWidth={3} />
          {Array.from({length: 8}).map((_, i) => <line key={i} x1={60 + i * 130} y1={surf - 10} x2={90 + i * 130} y2={surf + 18} stroke="#ffffff" strokeWidth={3} opacity={ice} />)}
        </>}
        {/* breath puffs above the nostrils */}
        {p > 0.62 && [0, 1, 2].map(k => {
          const q = ((f * 0.025 + k * 0.33) % 1);
          return <circle key={k} cx={tipX + 6 + q * 30} cy={surf - 40 - q * 90} r={8 + q * 18} fill="#ffffff" opacity={0.7 * (1 - q)} />;
        })}
        {p > 0.62 && <>
          <path d={`M${tipX + 210},${surf - 150} Q${tipX + 120},${surf - 140} ${tipX + 40},${surf - 50}`} stroke={GOLD} strokeWidth={6} fill="none" markerEnd="" />
          <polygon points={`${tipX + 40},${surf - 50} ${tipX + 46},${surf - 82} ${tipX + 70},${surf - 62}`} fill={GOLD} />
        </>}
        <Label x={700} y={surf - 170} text="NOSE OUT = AIR" size={46} color={GOLD} op={interpolate(p, [0.62, 0.7], [0, 1], clamp)} />
        <Label x={330} y={surf + 90} text="ICE" size={48} color="#ffffff" op={interpolate(p, [0.45, 0.55], [0, 1], clamp)} />
        <Label x={540} y={1340} text="BODY UNDER THE WATER" size={42} color={CREAM} op={interpolate(p, [0.7, 0.8], [0, 1], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. the heart slows to a few beats a minute
const Heart: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0,40 C-70,-10 -80,-70 -40,-80 C-15,-86 0,-66 0,-52 C0,-66 15,-86 40,-80 C80,-70 70,-10 0,40 Z" fill="#e0413a" />
    <ellipse cx={-30} cy={-56} rx={12} ry={8} fill="#ffffff" opacity={0.45} />
  </g>
);
export const AlHeart: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const slow = interpolate(p, [0.2, 0.6], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const period = 14 + slow * 110;               // frames between beats
  const sweep = f * 9;
  const bx = 190, bw = 700, by = 880;
  // the ECG trace: spikes spaced by the current beat period, drawn across the monitor
  const pts: string[] = [];
  for (let x = 0; x <= bw; x += 4) {
    const fx = (sweep - (bw - x)) / 9;          // frame this sample was drawn
    const per = 14 + interpolate(fx / Math.max(1, dur), [0.2, 0.6], [0, 1], clamp) * 110;
    const ph = ((fx % per) + per) % per;
    const y = ph < 2 ? -18 * ph : ph < 4 ? -110 + 60 * (ph - 2) : ph < 6 ? 30 - 15 * (ph - 4) : 0;
    pts.push(`${bx + x},${by + y}`);
  }
  const ph = f % period;
  const beat = ph < 5 ? 1 + 0.18 * Math.sin((ph / 5) * Math.PI) : 1;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><linearGradient id="hbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#123a5a" /><stop offset="1" stopColor="#06182a" /></linearGradient></defs>
        <rect width={W} height={H} fill="url(#hbg)" />
        {/* the monitor */}
        <rect x={bx - 30} y={690} width={bw + 60} height={340} rx={30} fill="#06120c" stroke="#2a6a5a" strokeWidth={6} />
        {Array.from({length: 8}).map((_, i) => <line key={i} x1={bx + i * 100} y1={710} x2={bx + i * 100} y2={1010} stroke="#123a2a" strokeWidth={2} />)}
        <polyline points={pts.join(' ')} stroke="#5ef0a0" strokeWidth={6} fill="none" strokeLinejoin="round" style={{filter: 'drop-shadow(0 0 8px #5ef0a0)'}} />
        <Heart x={540} y={1170} s={1.3 * beat} />
        <text x={540} y={1330} fill={slow > 0.5 ? TEAL : CREAM} fontSize={58} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT}
          style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.75)', strokeWidth: 8}}>{slow > 0.9 ? 'JUST A FEW BEATS / MIN' : 'HEART RATE'}</text>
        {/* frost creeping in on the monitor corners as it cools */}
        {[[200, 700], [880, 700], [200, 1020], [880, 1020]].map(([x, y], i) => <Crystal key={i} x={x} y={y} r={20 + 50 * slow} op={slow} rot={i * 15} />)}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. overlay on the frozen marsh footage: cut-away below the ice
export const AlUnder: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const up = interpolate(p, [0.3, 0.45], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  if (up <= 0) return null;
  const top = 1360 - up * 440;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><linearGradient id="unw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={WATER} stopOpacity={0.95} /><stop offset="1" stopColor={WATER_D} stopOpacity={0.98} /></linearGradient></defs>
        <rect x={0} y={top} width={W} height={H - top} fill="url(#unw)" />
        <rect x={0} y={top - 30} width={W} height={34} fill={ICE} stroke={ICE_D} strokeWidth={3} />
        <g transform={`translate(${720} ${top + 240}) scale(0.62)`}><Gator t={f} sleep tint={0} /></g>
        {[0, 1, 2, 3].map(k => {
          const q = ((f * 0.012 + k * 0.25) % 1);
          return <circle key={k} cx={300 + k * 140 + Math.sin(f * 0.05 + k) * 10} cy={top + 420 - q * 360} r={6 + k * 2} fill="#bfe6fa" opacity={0.6 * (1 - q)} />;
        })}
        <Label x={540} y={top - 50} text="ICE ON TOP" size={44} color="#ffffff" op={up} />
        <Label x={540} y={top + 110} text="LIQUID WATER BELOW" size={44} color={TEAL} op={up} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7. who wins winter? alligator vs wood frog
export const AlVersus: React.FC<V> = ({f, fps}) => {
  const inL = spring({frame: f - 2, fps, config: {damping: 12}});
  const inR = spring({frame: f - 8, fps, config: {damping: 12}});
  const vs = spring({frame: f - 14, fps, config: {damping: 8}});
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <polygon points={`0,0 620,0 460,${H} 0,${H}`} fill="#1c5a78" />
        <polygon points={`620,0 ${W},0 ${W},${H} 460,${H}`} fill="#5a3a7a" />
        <polygon points={`600,0 640,0 480,${H} 440,${H}`} fill="#e9f4fa" />
        {Array.from({length: 22}).map((_, i) => (
          <circle key={i} cx={random(`vx${i}`) * W} cy={((f * (2 + random(`vs${i}`) * 2) + random(`vy${i}`) * H) % H)} r={4 + random(`vr${i}`) * 5} fill="#ffffff" opacity={0.7} />
        ))}
        <g transform={`translate(${(1 - inL) * -600} 0)`}>
          <rect x={60} y={1040} width={480} height={36} fill={ICE} stroke={ICE_D} strokeWidth={3} />
          <g transform="translate(470 1050) rotate(-24) scale(0.72)"><Gator t={f} /></g>
        </g>
        <g transform={`translate(${(1 - inR) * 600} 0)`}><Frog uid="alv" x={780} y={1110} s={1.15} t={f} frozen={0.75} /></g>
        <Label x={330} y={1290} text="ALLIGATOR" size={52} color={TEAL} font={TITLE_FONT} op={inL} />
        <Label x={770} y={1290} text="WOOD FROG" size={52} color={GOLD} font={TITLE_FONT} op={inR} />
        <g transform={`translate(545 900) scale(${vs})`}>
          <circle r={86} fill="#141414" stroke={CREAM} strokeWidth={8} />
          <text y={30} fontSize={86} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill={CREAM}>VS</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const ALLIGATOR_VISUALS: Record<string, React.FC<V>> = {
  al_frost: AlFrost, al_pond: AlPond, al_snorkel: AlSnorkel, al_heart: AlHeart, al_under: AlUnder, al_versus: AlVersus,
};
