import React from 'react';
import {AbsoluteFill, interpolate, random, spring, Easing} from 'remotion';
import {FONT, TITLE_FONT, CREAM, GOLD, TEAL} from './Text';
import {Scene} from '../types';

// Crows never forget a face (hybrid video, English). Real crow footage for the hook, the screaming crow and
// the flock; the caveman-mask experiment, the parents teaching chicks, the decade-long grudge and the
// crow-vs-dog face-off are original flat-vector animation. Labels stay inside x 170-910, y 190-1370.
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080, H = 1920;
const RED = '#ff4a3d', GREEN = '#5fd36a';
const uid = () => React.useId().replace(/:/g, '');

const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; op?: number; font?: string}> = ({x, y, text, size = 44, color = CREAM, op = 1, font = FONT}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} textAnchor="middle" fontFamily={font} opacity={op}
    style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.8)', strokeWidth: 9}}>{text}</text>
);

// ---------------------------------------------------------------- the crow, side view facing right, feet at (0,0), ~330 px tall
export const Crow: React.FC<{t: number; caw?: number; angry?: number; flip?: boolean; s?: number; x?: number; y?: number; chick?: boolean; band?: boolean; phase?: number}> =
  ({t, caw = 0, angry = 0, flip, s = 1, x = 0, y = 0, chick, band, phase = 0}) => {
  const id = uid();
  const breathe = Math.sin(t * 0.09 + phase) * 3;
  const bob = Math.sin(t * 0.05 + phase) * 4;
  const blink = (t + phase * 40) % 110 < 4;
  const fluff = chick ? 1.18 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <defs>
        <linearGradient id={`cb${id}`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#3d4a6b" /><stop offset="0.45" stopColor="#181b24" /><stop offset="1" stopColor="#0b0c10" />
        </linearGradient>
        <radialGradient id={`ch${id}`} cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#465276" /><stop offset="0.6" stopColor="#15171f" /><stop offset="1" stopColor="#0b0c10" /></radialGradient>
      </defs>
      {/* legs */}
      <path d="M-14,-74 L-20,0 M14,-74 L18,0" stroke="#2a2a30" strokeWidth={9} strokeLinecap="round" />
      <path d="M-44,0 L6,0 M-6,0 L-30,-8 M-2,0 L28,6 M-8,2 L44,2" stroke="#2a2a30" strokeWidth={7} strokeLinecap="round" />
      {band && <rect x={6} y={-50} width={22} height={16} rx={4} fill={GOLD} />}
      {/* tail */}
      <path d={`M-90,${-110 + breathe} L-250,${-40 + bob * 0.4} L-235,${-18 + bob * 0.4} L-205,-30 L-215,-6 L-80,${-80 + breathe} Z`} fill="#0e1015" />
      {/* body */}
      <g transform={`translate(0 ${breathe}) scale(${fluff})`}>
        <ellipse cx={-14} cy={-138} rx={128} ry={78} transform="rotate(-18 -14 -138)" fill={`url(#cb${id})`} />
        {/* folded wing with feather tips */}
        <path d="M-120,-150 C-60,-205 40,-190 70,-140 C40,-100 -40,-84 -150,-82 L-190,-70 L-160,-96 L-205,-92 L-160,-112 Z" fill="#11131a" />
        <path d="M-100,-150 C-40,-188 30,-176 56,-142" stroke="#5a6a92" strokeWidth={5} fill="none" opacity={0.7} />
        {[0, 1, 2, 3].map(i => <path key={i} d={`M${-40 + i * 26},-128 Q${-60 + i * 26},-110 ${-90 + i * 26},-100`} stroke="#3a4766" strokeWidth={3} fill="none" opacity={0.6} />)}
        {/* rim light along the back */}
        <path d="M-120,-170 C-60,-215 30,-218 70,-196" stroke="#ffd9a0" strokeWidth={6} fill="none" opacity={0.55} strokeLinecap="round" />
      </g>
      {/* head + neck */}
      <g transform={`translate(${bob * 0.5} ${bob + breathe})`}>
        <path d="M20,-170 C30,-230 70,-262 110,-258 C150,-254 160,-220 150,-196 C140,-170 90,-150 40,-130 Z" fill={`url(#ch${id})`} />
        <circle cx={100} cy={-214} r={chick ? 64 : 54} fill={`url(#ch${id})`} />
        <path d="M60,-262 C90,-276 130,-272 150,-248" stroke="#ffd9a0" strokeWidth={5} fill="none" opacity={0.55} strokeLinecap="round" />
        {/* beak: upper fixed, lower opens with caw */}
        <path d={chick ? 'M140,-222 L196,-206 L140,-196 Z' : 'M138,-232 C175,-232 220,-222 246,-204 C210,-204 170,-206 140,-204 Z'} fill="#1c1d22" />
        <g transform={`rotate(${caw * 26} 142 -204)`}>
          <path d={chick ? 'M140,-198 L188,-200 L140,-186 Z' : 'M140,-204 C180,-204 215,-202 238,-198 C205,-188 170,-184 142,-188 Z'} fill={chick ? '#f0c040' : '#2a2b31'} />
        </g>
        {chick && <path d="M136,-224 L146,-204 L136,-186" stroke="#f0c040" strokeWidth={8} fill="none" strokeLinecap="round" />}
        <path d="M150,-228 C190,-230 225,-218 242,-206" stroke="#6b7088" strokeWidth={3} fill="none" opacity={0.6} />
        {/* eye */}
        {blink
          ? <path d="M96,-228 Q110,-220 124,-228" stroke="#000" strokeWidth={5} fill="none" />
          : <g>
              {angry > 0 && <circle cx={110} cy={-228} r={26} fill={RED} opacity={0.35 * angry} style={{filter: 'blur(6px)'}} />}
              <circle cx={110} cy={-228} r={chick ? 15 : 12} fill={angry > 0.5 ? '#3a0c08' : '#1a120c'} stroke="#3a3f55" strokeWidth={3} />
              <circle cx={114} cy={-232} r={4} fill="#fff" />
            </g>}
        {angry > 0 && <path d="M86,-252 L134,-238" stroke="#000" strokeWidth={9} strokeLinecap="round" opacity={angry} />}
      </g>
    </g>
  );
};

// a crow in flight, centre at (0,0), facing right
const FlyCrow: React.FC<{x: number; y: number; s?: number; t: number; phase?: number; flip?: boolean; op?: number}> = ({x, y, s = 1, t, phase = 0, flip, op = 1}) => {
  const fl = Math.sin(t * 0.5 + phase);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} opacity={op}>
      <path d={`M-20,0 L-110,${-90 * fl} L-90,${-70 * fl + 6} L-120,${-60 * fl + 4} L-80,${-40 * fl + 6} L-30,12 Z`} fill="#101218" />
      <ellipse cx={0} cy={6} rx={70} ry={22} fill="#15171f" />
      <path d="M-60,6 L-110,24 L-104,0 Z" fill="#101218" />
      <circle cx={62} cy={-2} r={20} fill="#15171f" />
      <path d="M78,-8 L112,2 L78,8 Z" fill="#26272d" />
      <path d={`M-10,4 L-70,${70 * fl + 20} L-40,${50 * fl + 18} L10,14 Z`} fill="#0c0d12" />
    </g>
  );
};

// ---------------------------------------------------------------- the caveman mask (face at (0,0), ~300 px wide)
const CavemanFace: React.FC<{t: number; s?: number; glow?: number}> = ({t, s = 1, glow = 0}) => (
  <g transform={`scale(${s})`}>
    {glow > 0 && <circle r={190} fill={RED} opacity={0.35 * glow} style={{filter: 'blur(20px)'}} />}
    {/* wild hair */}
    {Array.from({length: 16}).map((_, i) => {
      const a = (i / 16) * Math.PI * 2;
      return <polygon key={i} points={`${Math.cos(a - 0.25) * 120},${Math.sin(a - 0.25) * 130} ${Math.cos(a) * (175 + (i % 3) * 14)},${Math.sin(a) * (180 + (i % 2) * 18)} ${Math.cos(a + 0.25) * 120},${Math.sin(a + 0.25) * 130}`} fill="#3b2414" />;
    })}
    <ellipse rx={130} ry={150} fill="#3b2414" />
    <ellipse cy={14} rx={104} ry={126} fill="#c98a55" />
    {/* heavy brow, deep eyes */}
    <path d="M-92,-34 C-60,-70 -20,-60 0,-44 C20,-60 60,-70 92,-34 C60,-44 20,-30 0,-30 C-20,-30 -60,-44 -92,-34 Z" fill="#2c1a0e" />
    <ellipse cx={-42} cy={-14} rx={22} ry={14} fill="#2a160c" /><ellipse cx={42} cy={-14} rx={22} ry={14} fill="#2a160c" />
    <circle cx={-40} cy={-14} r={6} fill="#f3e6c8" /><circle cx={44} cy={-14} r={6} fill="#f3e6c8" />
    {/* big nose + toothy grin */}
    <path d="M-10,-14 C-26,30 -44,46 -24,56 C-10,62 10,62 24,56 C44,46 26,30 10,-14 Z" fill="#b0703f" />
    <path d="M-62,80 C-30,104 30,104 62,80 C40,124 -40,124 -62,80 Z" fill="#4a1a10" />
    {[-40, -20, 0, 20].map(xx => <rect key={xx} x={xx} y={86} width={16} height={16} rx={3} fill="#efe4c4" />)}
    <path d="M-94,60 C-80,120 -40,150 0,152 C40,150 80,120 94,60 C80,150 40,170 0,172 C-40,170 -80,150 -94,60 Z" fill="#3b2414" />
  </g>
);
// the neutral control mask: smooth, calm, pale
const PlainFace: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <ellipse rx={110} ry={140} fill="#e8d9c2" />
    <path d="M-110,-20 C-110,-120 -50,-150 0,-150 C60,-150 110,-120 110,-20 C80,-90 -80,-90 -110,-20 Z" fill="#9a8a78" />
    <path d="M-58,-10 L-22,-10 M22,-10 L58,-10" stroke="#3a3530" strokeWidth={9} strokeLinecap="round" />
    <path d="M0,0 L-8,40 L10,42" stroke="#b9a68c" strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M-34,78 Q0,96 34,78" stroke="#7a5a4a" strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>
);

// the scientist in the mask, feet at (0,0), facing right, holding a net pole; net swing 0..1
const MaskPerson: React.FC<{t: number; walk?: number; net?: number; s?: number}> = ({t, walk = 0, net = 0, s = 1}) => {
  const st = Math.sin(t * 0.3) * 18 * walk;
  const a = interpolate(net, [0, 1], [-60, 30]);
  return (
    <g transform={`scale(${s})`}>
      <path d={`M-20,-300 L${-30 - st},0 M20,-300 L${30 + st},0`} stroke="#2c3e66" strokeWidth={44} strokeLinecap="round" />
      <path d={`M${-60 - st},4 L${-10 - st},4 M${10 + st},4 L${62 + st},4`} stroke="#1a1a1a" strokeWidth={24} strokeLinecap="round" />
      <path d="M-70,-560 C-80,-460 -70,-360 -56,-290 L60,-290 C74,-360 84,-460 72,-560 C40,-590 -40,-590 -70,-560 Z" fill="#3d8b6a" />
      <path d="M-70,-560 C-40,-585 40,-585 72,-560" stroke="#ffe0a8" strokeWidth={6} fill="none" opacity={0.6} />
      {/* arm + net pole */}
      <g transform={`translate(30 -500) rotate(${a})`}>
        <path d="M0,0 L120,30" stroke="#3d8b6a" strokeWidth={36} strokeLinecap="round" />
        <circle cx={128} cy={32} r={20} fill="#c98a55" />
        <path d="M110,30 L420,40" stroke="#8a6a3a" strokeWidth={12} strokeLinecap="round" />
        <ellipse cx={470} cy={40} rx={56} ry={80} fill="rgba(255,255,255,0.12)" stroke="#e8e0cc" strokeWidth={6} />
        {[-50, -25, 0, 25, 50].map(k => <path key={k} d={`M${470 + k},-35 L${470 + k * 0.6},115`} stroke="#e8e0cc" strokeWidth={2} opacity={0.6} />)}
      </g>
      <g transform="translate(0 -660)"><CavemanFace t={t} s={0.62} /></g>
    </g>
  );
};

// bright university campus: sky, sun, far brick halls, mid trees, lawn
const Campus: React.FC<{t: number; ground?: number}> = ({t, ground = 1250}) => {
  const id = uid();
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <linearGradient id={`sk${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3f86c9" /><stop offset="0.55" stopColor="#8cc8ef" /><stop offset="1" stopColor="#e6f4ff" /></linearGradient>
        <radialGradient id={`sn${id}`}><stop offset="0" stopColor="#fff8dc" /><stop offset="0.3" stopColor="#ffe6a0" stopOpacity={0.9} /><stop offset="1" stopColor="#ffe6a0" stopOpacity={0} /></radialGradient>
        <linearGradient id={`lw${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6fbf4f" /><stop offset="1" stopColor="#2f7a34" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#sk${id})`} />
      <circle cx={830} cy={640} r={260} fill={`url(#sn${id})`} />
      {[0, 1, 2].map(i => <polygon key={i} points={`830,640 ${200 + i * 260},${H} ${330 + i * 260},${H}`} fill="#fff6d0" opacity={0.08 + 0.03 * Math.sin(t * 0.04 + i)} />)}
      {/* far brick halls */}
      {[[40, 860, 300], [360, 820, 260], [640, 880, 420]].map(([x, y, w], i) => (
        <g key={i} opacity={0.9}>
          <rect x={x} y={y} width={w} height={ground - y} fill="#b0644c" />
          <polygon points={`${x - 10},${y} ${x + w / 2},${y - 70} ${x + w + 10},${y}`} fill="#7a4a3c" />
          {Array.from({length: Math.floor(w / 60)}).map((_, k) => [0, 1, 2].map(r => <rect key={`${k}${r}`} x={x + 20 + k * 60} y={y + 30 + r * 90} width={30} height={54} rx={14} fill="#f3e2b8" opacity={0.75} />))}
        </g>
      ))}
      {/* mid trees */}
      {[[100, 1080, 150], [330, 1110, 120], [760, 1090, 170], [990, 1100, 130]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(t * 0.03 + i) * 1.2})`}>
          <rect x={-14} y={0} width={28} height={ground - y} fill="#5a3a22" />
          <circle cy={-r * 0.4} r={r} fill="#2f7a3a" /><circle cx={-r * 0.5} cy={-r * 0.1} r={r * 0.7} fill="#3a8c42" /><circle cx={r * 0.5} cy={-r * 0.2} r={r * 0.7} fill="#46a04c" />
          <path d={`M${-r * 0.6},${-r * 1.1} C${-r * 0.2},${-r * 1.45} ${r * 0.4},${-r * 1.4} ${r * 0.8},${-r * 0.9}`} stroke="#ffe6a0" strokeWidth={8} fill="none" opacity={0.5} />
        </g>
      ))}
      <rect y={ground} width={W} height={H - ground} fill={`url(#lw${id})`} />
      <path d={`M380,${H} L520,${ground} L600,${ground} L800,${H} Z`} fill="#d8c9a4" opacity={0.85} />
    </svg>
  );
};

// ---------------------------------------------------------------- 1. hook overlay: face-recognition lock on the real crow
export const CrScan: React.FC<V> = ({f, dur}) => {
  const lock = interpolate(f, [0, 16], [1.6, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const pulse = 0.5 + 0.5 * Math.sin(f * 0.35);
  const sweep = (f * 22) % 900;
  const [cx, cy, bw, bh] = [CR_HEAD.x, CR_HEAD.y, 300 * lock, 300 * lock];
  const corner = (sx: number, sy: number) => `M${cx + sx * bw / 2},${cy + sy * (bh / 2 - 60)} L${cx + sx * bw / 2},${cy + sy * bh / 2} L${cx + sx * (bw / 2 - 60)},${cy + sy * bh / 2}`;
  const locked = f > 16;
  const col = locked ? RED : '#ffffff';
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(circle at ${cx / 10.8}% ${cy / 19.2}%, rgba(0,0,0,0) 22%, rgba(80,0,0,${locked ? 0.22 : 0}) 70%)`}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => (
          <path key={i} d={corner(sx, sy)} stroke={col} strokeWidth={10} fill="none" strokeLinecap="round" style={{filter: `drop-shadow(0 0 ${8 + 10 * pulse}px ${col})`}} />
        ))}
        {/* scan line over the face */}
        {!locked || f < 40 ? <rect x={cx - bw / 2} y={cy - bh / 2 + (sweep % bh)} width={bw} height={6} fill="#ffffff" opacity={0.7} /> : null}
        {/* data ticks */}
        {Array.from({length: 10}).map((_, i) => (
          <rect key={i} x={cx + bw / 2 + 24} y={cy - bh / 2 + i * 30} width={20 + random(`d${i}${Math.floor(f / 4)}`) * 80} height={10} rx={4} fill={col} opacity={locked ? 0.75 : 0.4} />
        ))}
        {locked && <Label x={cx} y={cy + bh / 2 + 70} text="FACE SAVED" size={46} color={RED} font={TITLE_FONT} op={interpolate(f, [16, 22], [0, 1], clamp)} />}
      </svg>
    </AbsoluteFill>
  );
};
// where the crow's head sits in the cropped hook clip (tuned on a still)
export const CR_HEAD = {x: 540, y: 860};

// ---------------------------------------------------------------- 2. the mask test: catch seven crows, band them, let them go
export const CrMask: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const walkIn = interpolate(p, [0, 0.3], [-260, 300], {...clamp, easing: Easing.out(Easing.quad)});
  const swing = interpolate(p, [0.3, 0.42], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const caught = Math.floor(interpolate(p, [0.36, 0.62], [0, 7], clamp));
  const freed = interpolate(p, [0.7, 1], [0, 1], clamp);
  const CROWS: [number, number, number][] = [[640, 1250, 0.5], [740, 1230, 0.44], [840, 1260, 0.48], [930, 1240, 0.42], [690, 1310, 0.46], [800, 1320, 0.44], [910, 1320, 0.48]];
  return (
    <AbsoluteFill>
      <Campus t={f} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {freed === 0 && CROWS.map(([x, y, s], i) => <Crow key={i} t={f} x={x} y={y} s={s} phase={i} caw={i < caught ? 0.8 * Math.abs(Math.sin(f * 0.4 + i)) : 0} />)}
        {freed > 0 && CROWS.map(([x, y, s], i) => (
          <FlyCrow key={i} x={x + freed * (200 + i * 40)} y={y - freed * (700 + i * 60)} s={s * 1.4} t={f} phase={i} />
        ))}
        <g transform={`translate(${walkIn} 1320)`}><MaskPerson t={f} walk={p < 0.3 ? 1 : 0} net={swing} s={0.95} /></g>
        {/* seven crow tokens fill in */}
        {Array.from({length: 7}).map((_, i) => (
          <g key={i} transform={`translate(${260 + i * 93} 800)`} opacity={i < caught ? 1 : 0.25}>
            <circle r={36} fill={i < caught ? GOLD : '#000'} stroke={CREAM} strokeWidth={4} />
            <path d="M-20,8 C-10,-14 12,-16 22,-4 L32,0 L20,6 C10,16 -10,18 -20,8 Z" fill="#111" />
          </g>
        ))}
        {freed > 0.1 && <Label x={540} y={1360} text="TAGGED + SET FREE" size={46} color={GOLD} font={TITLE_FONT} op={interpolate(freed, [0.1, 0.25], [0, 1], clamp)} />}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. overlay on the real cawing crow: alarm waves + CAW!
export const CrCaw: React.FC<V> = ({f}) => {
  const rings = [0, 1, 2, 3];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0) 45%, rgba(120,0,0,${0.25 + 0.12 * Math.sin(f * 0.5)}) 100%)`}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {rings.map(i => {
          const r = ((f * 9 + i * 120) % 480);
          return <circle key={i} cx={CR_CAW.x} cy={CR_CAW.y} r={r} fill="none" stroke={RED} strokeWidth={10} opacity={Math.max(0, 1 - r / 480) * 0.8} />;
        })}
        {[[300, 760, -12, 6], [760, 820, 10, 20], [330, 1260, -6, 34], [780, 1200, 8, 48]].map(([x, y, r, at], i) => {
          const sp = spring({frame: f - at, fps: 30, config: {damping: 9}});
          return f > at ? (
            <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${sp})`}>
              <Label x={0} y={0} text="CAW!" size={84} color={i % 2 ? GOLD : CREAM} font={TITLE_FONT} />
            </g>
          ) : null;
        })}
      </svg>
    </AbsoluteFill>
  );
};
export const CR_CAW = {x: 400, y: 820};

// ---------------------------------------------------------------- 4. overlay on the real flock: alarm spreads crow to crow
export const CrFlock: React.FC<V> = ({f, dur}) => {
  const pts: [number, number][] = [[335, 800], [640, 790], [820, 980], [560, 1060], [300, 1140], [700, 1220], [860, 1300], [420, 1300]];
  const shown = interpolate(f, [0, dur * 0.7], [0, pts.length], clamp);
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {pts.map(([x, y], i) => {
          if (i >= shown) return null;
          const k = Math.min(1, shown - i);
          const [px, py] = i ? pts[i - 1] : [x, y];
          return (
            <g key={i}>
              {i > 0 && <line x1={px} y1={py} x2={px + (x - px) * k} y2={py + (y - py) * k} stroke={RED} strokeWidth={6} strokeDasharray="18 14" opacity={0.85} />}
              <circle cx={x} cy={y} r={30 + 20 * Math.sin(f * 0.3 + i)} fill="none" stroke={RED} strokeWidth={7} opacity={0.9 * k} />
              <circle cx={x} cy={y} r={12} fill={RED} opacity={k} style={{filter: `drop-shadow(0 0 12px ${RED})`}} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. parents teach the chicks: the grudge is passed down
export const CrTeach: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const parentCaw = p > 0.15 && p < 0.55 ? Math.abs(Math.sin(f * 0.45)) : 0;
  const chickCaw = p > 0.55 ? Math.abs(Math.sin(f * 0.5)) : 0;
  const maskIn = interpolate(p, [0.05, 0.2], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Campus t={f} ground={1340} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {/* the masked figure far off on the path */}
        <g transform={`translate(830 ${1000}) scale(${0.9 * maskIn})`} opacity={maskIn}><CavemanFace t={f} s={0.5} glow={p > 0.15 ? 1 : 0} /></g>
        {/* big branch + nest */}
        <path d="M-40,1180 C200,1150 420,1170 700,1130 L700,1160 C420,1200 200,1190 -40,1220 Z" fill="#5a3a22" />
        <path d="M-40,1180 C200,1150 420,1170 700,1130" stroke="#ffd9a0" strokeWidth={5} fill="none" opacity={0.5} />
        <path d="M150,1170 C160,1110 420,1110 430,1170 C390,1210 190,1210 150,1170 Z" fill="#6e4a2a" />
        {Array.from({length: 12}).map((_, i) => <path key={i} d={`M${160 + i * 22},${1150 + (i % 3) * 10} L${200 + i * 20},${1190 - (i % 2) * 14}`} stroke="#8a6238" strokeWidth={5} />)}
        <Crow t={f} x={230} y={1150} s={0.5} chick caw={chickCaw} angry={p > 0.55 ? 1 : 0} />
        <Crow t={f} x={350} y={1150} s={0.44} chick caw={chickCaw * 0.9} phase={2} angry={p > 0.55 ? 1 : 0} />
        <Crow t={f} x={560} y={1150} s={0.95} caw={parentCaw} angry={1} phase={1} />
        {p > 0.55 && <Label x={300} y={880} text="LEARNED!" size={60} color={GOLD} font={TITLE_FONT} op={interpolate(p, [0.55, 0.62], [0, 1], clamp)} />}
        {parentCaw > 0 && [0, 1, 2].map(i => {
          const r = (f * 8 + i * 60) % 180;
          return <path key={i} d={`M${790 - r * 0.2},${930 - r * 0.6} Q${800 + r * 0.4},${940} ${790 - r * 0.2},${950 + r * 0.6}`} transform={`translate(${-r * 0.4} 0)`} stroke={CREAM} strokeWidth={6} fill="none" opacity={1 - r / 180} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. over ten years later: still scolding; the other mask ignored
export const CrYears: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const year = Math.round(interpolate(p, [0.02, 0.4], [0, 10], {...clamp, easing: Easing.out(Easing.cubic)}));
  const split = interpolate(p, [0.42, 0.55], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const pop = spring({frame: f - dur * 0.4, fps, config: {damping: 9}});
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #24305a 0%, #3f5a96 55%, #6f8fc8 100%)'}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {Array.from({length: 18}).map((_, i) => (
          <circle key={i} cx={random(`yx${i}`) * W} cy={(random(`yy${i}`) * H + f * (1 + random(`ys${i}`))) % H} r={3 + random(`yr${i}`) * 4} fill="#fff" opacity={0.25} />
        ))}
        {split < 0.05 && (
          <g>
            {/* calendar flipping */}
            <rect x={340} y={720} width={400} height={420} rx={30} fill="#f6efe0" />
            <rect x={340} y={720} width={400} height={110} rx={30} fill={RED} />
            {[400, 680].map(x => <rect key={x} x={x - 12} y={690} width={24} height={70} rx={10} fill="#333" />)}
            <text x={540} y={1050} textAnchor="middle" fontSize={200} fontWeight={800} fontFamily={TITLE_FONT} fill="#1d2236">{year}{year >= 10 ? '+' : ''}</text>
            <Label x={540} y={1230} text="YEARS LATER" size={62} color={GOLD} font={TITLE_FONT} />
          </g>
        )}
        {split > 0 && (
          <g opacity={split}>
            <rect x={0} y={0} width={540} height={H} fill="#5a1410" opacity={0.55} />
            <rect x={540} y={0} width={540} height={H} fill="#0f3a24" opacity={0.45} />
            <rect x={532} y={0} width={16} height={H} fill={CREAM} opacity={0.8} />
            <g transform={`translate(350 960) scale(${0.9 + 0.1 * pop})`}><CavemanFace t={f} s={0.62} glow={1} /></g>
            {[0, 1, 2, 3].map(i => {
              const a = f * 0.06 + i * Math.PI / 2;
              return <FlyCrow key={i} x={350 + Math.cos(a) * 200} y={960 + Math.sin(a) * 150} s={0.6} t={f} phase={i} flip={Math.sin(a) > 0} />;
            })}
            <g transform="translate(740 960)"><PlainFace s={0.62} /></g>
            <Crow t={f} x={760} y={1240} s={0.42} phase={3} />
            <Label x={350} y={1290} text="SCOLDED" size={54} color={RED} font={TITLE_FONT} />
            <Label x={740} y={1290} text="IGNORED" size={54} color={GREEN} font={TITLE_FONT} />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

// a friendly pet dog, sitting, facing left, feet at (0,0)
const PetDog: React.FC<{t: number; s?: number}> = ({t, s = 1}) => {
  const wag = Math.sin(t * 0.5) * 14;
  const pant = Math.abs(Math.sin(t * 0.25)) * 6;
  return (
    <g transform={`scale(${s})`}>
      <path d={`M90,-40 C150,-50 170,${-110 + wag} 160,${-150 + wag}`} stroke="#c98a3a" strokeWidth={26} fill="none" strokeLinecap="round" />
      <ellipse cx={30} cy={-110} rx={110} ry={120} fill="#d99a48" />
      <ellipse cx={-10} cy={-90} rx={60} ry={90} fill="#f2d2a0" />
      <rect x={-60} y={-60} width={40} height={60} rx={18} fill="#d99a48" /><rect x={0} y={-60} width={40} height={60} rx={18} fill="#d99a48" />
      <g transform="translate(-40 -270)">
        <ellipse cx={70} cy={-10} rx={40} ry={80} fill="#a8692a" transform="rotate(18 70 -10)" />
        <ellipse rx={100} ry={92} fill="#d99a48" />
        <ellipse cx={-60} cy={30} rx={70} ry={50} fill="#f2d2a0" />
        <ellipse cx={-118} cy={14} rx={22} ry={17} fill="#2a1a10" />
        <circle cx={-30} cy={-24} r={13} fill="#2a1a10" /><circle cx={-26} cy={-28} r={4} fill="#fff" />
        <path d={`M-100,58 Q-70,${80 + pant} -40,58`} fill="#e86a7a" />
        <path d="M-110,46 Q-75,64 -40,50" stroke="#2a1a10" strokeWidth={5} fill="none" />
        <path d="M-60,-90 C-10,-104 50,-96 84,-62" stroke="#ffe0a8" strokeWidth={6} fill="none" opacity={0.6} />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- 7. outro: crow vs dog, brain bars
export const CrVersus: React.FC<V> = ({f, fps}) => {
  const inL = spring({frame: f - 2, fps, config: {damping: 12}});
  const inR = spring({frame: f - 8, fps, config: {damping: 12}});
  const vs = spring({frame: f - 14, fps, config: {damping: 8}});
  const bar = interpolate(f, [18, 50], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <polygon points={`0,0 620,0 460,${H} 0,${H}`} fill="#2a2f52" />
        <polygon points={`620,0 ${W},0 ${W},${H} 460,${H}`} fill="#8a4a1e" />
        <polygon points={`600,0 640,0 480,${H} 440,${H}`} fill={CREAM} />
        <g transform={`translate(${(1 - inL) * -600} 0)`}><Crow t={f} x={310} y={1200} s={0.95} caw={Math.abs(Math.sin(f * 0.2)) * 0.6} /></g>
        <g transform={`translate(${(1 - inR) * 600} 0) translate(800 1200)`}><PetDog t={f} s={0.95} /></g>
        <Label x={320} y={1290} text="CROW" size={60} color={TEAL} font={TITLE_FONT} op={inL} />
        <Label x={790} y={1290} text="DOG" size={60} color={GOLD} font={TITLE_FONT} op={inR} />
        {[[200, TEAL], [660, GOLD]].map(([x, c], i) => (
          <g key={i}>
            <rect x={x as number} y={1320} width={220} height={22} rx={11} fill="rgba(0,0,0,0.45)" />
            <rect x={x as number} y={1320} width={220 * bar * (0.92 - i * 0.04)} height={22} rx={11} fill={c as string} />
          </g>
        ))}
        <g transform={`translate(545 820) scale(${vs})`}>
          <circle r={86} fill="#141414" stroke={CREAM} strokeWidth={8} />
          <text y={30} fontSize={86} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill={CREAM}>VS</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const CROW_VISUALS: Record<string, React.FC<V>> = {
  cr_scan: CrScan, cr_mask: CrMask, cr_caw: CrCaw, cr_flock: CrFlock, cr_teach: CrTeach, cr_years: CrYears, cr_versus: CrVersus,
};
