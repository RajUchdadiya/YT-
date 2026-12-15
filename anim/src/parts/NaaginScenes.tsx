import React from 'react';
import {AbsoluteFill, interpolate, spring, Easing} from 'remotion';
import {FONT, TITLE_FONT, CREAM, GOLD} from './Text';
import {Scene} from '../types';
import {Cobra} from './BadgerScenes';

// "Naagin badla leti hai?" myth vs truth (Hindi channel, 2026-12-15 11 AM, loop-test Short).
// Myth (films/TV): kill a snake and its mate comes for revenge. Truth: snakes don't keep a face in memory, they "smell"
// with the tongue; they mostly live alone, not in pairs. Why a second snake can turn up: a female's scent stays on the
// ground and males follow such scent trails (NCRA-TIFR wildlife pages, Davidson College herp myths, Asianet 2026).
// Original flat-vector art: a bright Indian village (neem, mud hut, green field), a big cobra, a glowing scent trail.
// The last scene ends with the cobra rising and spreading its hood, so the loop runs straight into the hook.
// Labels stay inside the phone safe zone (x 170-910, y 190-1490); on-screen text is Hinglish.
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080, H = 1920;
const SNAKE = '#a07a36', SNAKE_D = '#6e5222', THROAT = '#ecd696';
const SNAKE2 = '#5a6a3a', SNAKE2_D = '#36401f';
const RED = '#e8402e', GREEN = '#2fbf8a', PINK = '#ff7ac8';

const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; op?: number; font?: string}> = ({x, y, text, size = 46, color = CREAM, op = 1, font = FONT}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} textAnchor="middle" fontFamily={font} opacity={op}
    style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.8)', strokeWidth: 9}}>{text}</text>
);

// ---------------------------------------------------------------- bright Indian village: sky / hills / neem / mud hut / green field / front grass
const Village: React.FC<{t: number; dim?: number; ground?: number}> = ({t, dim = 0, ground = 1250}) => {
  const u = React.useId().replace(/:/g, '');
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id={`vs${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2f95ea" /><stop offset="1" stopColor="#c4ecff" /></linearGradient>
          <linearGradient id={`vg${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7fd04a" /><stop offset="1" stopColor="#3a8a26" /></linearGradient>
          <radialGradient id={`vsun${u}`}><stop offset="0" stopColor="#fff8d0" /><stop offset="0.45" stopColor="#ffe27a" stopOpacity="0.8" /><stop offset="1" stopColor="#ffe27a" stopOpacity="0" /></radialGradient>
        </defs>
        <rect width={W} height={ground} fill={`url(#vs${u})`} />
        <circle cx={860} cy={360} r={230} fill={`url(#vsun${u})`} />
        <circle cx={860} cy={360} r={84} fill="#fff6c8" />
        {[[200, 330, 1], [640, 250, 0.8]].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${((x + t * 0.6 * (i + 1)) % 1400) - 160} ${y}) scale(${s})`} opacity={0.9}>
            <ellipse cx={0} cy={0} rx={120} ry={46} fill="#fff" /><ellipse cx={-70} cy={14} rx={80} ry={36} fill="#fff" /><ellipse cx={80} cy={16} rx={90} ry={34} fill="#fff" />
          </g>
        ))}
        {/* far hills */}
        <path d={`M0,${ground - 160} C200,${ground - 260} 360,${ground - 180} 520,${ground - 230} C700,${ground - 290} 880,${ground - 170} 1080,${ground - 240} L1080,${ground} L0,${ground} Z`} fill="#8cc6a0" />
        <path d={`M0,${ground - 90} C240,${ground - 150} 520,${ground - 80} 760,${ground - 130} C900,${ground - 160} 1000,${ground - 110} 1080,${ground - 120} L1080,${ground} L0,${ground} Z`} fill="#6fb06a" />
        {/* mud hut on the right */}
        <g transform={`translate(760 ${ground - 20})`}>
          <rect x={-150} y={-230} width={300} height={230} fill="#c98a52" />
          <rect x={-150} y={-230} width={300} height={30} fill="#b07440" />
          <path d="M-200,-220 L0,-380 L200,-220 Z" fill="#d9b45a" />
          {Array.from({length: 9}).map((_, i) => <path key={i} d={`M${-180 + i * 45},-226 L${-10 + i * 2},-370`} stroke="#b8923e" strokeWidth={5} />)}
          <rect x={-40} y={-140} width={80} height={140} rx={8} fill="#5a3418" />
          <circle cx={100} cy={-120} r={26} fill="#fff4d8" /><circle cx={100} cy={-120} r={14} fill="#e8402e" />
        </g>
        {/* neem tree on the left */}
        <g transform={`translate(150 ${ground - 10})`}>
          <path d="M-26,0 L-16,-300 L16,-300 L26,0 Z" fill="#6a4426" />
          <path d="M-6,-240 L-110,-360 M10,-260 L120,-380" stroke="#6a4426" strokeWidth={22} strokeLinecap="round" />
          {[[-120, -400, 120], [0, -470, 150], [120, -410, 120], [-40, -340, 110], [70, -330, 100]].map(([x, y, r], i) => (
            <circle key={i} cx={x + Math.sin(t * 0.04 + i) * 5} cy={y} r={r} fill={i % 2 ? '#3f8f2e' : '#4fa63a'} />
          ))}
        </g>
        {/* field */}
        <rect x={0} y={ground} width={W} height={H - ground} fill={`url(#vg${u})`} />
        {Array.from({length: 7}).map((_, r) => (
          <path key={r} d={`M-40,${ground + 40 + r * r * 14} L1120,${ground + 30 + r * r * 14}`} stroke="#9ee06a" strokeWidth={4 + r} opacity={0.4} />
        ))}
        {/* swaying front grass */}
        {Array.from({length: 30}).map((_, i) => {
          const x = i * 38 - 10, h = 120 + ((i * 37) % 90), sw = Math.sin(t * 0.08 + i * 0.7) * 16;
          return <path key={i} d={`M${x - 12},${H} Q${x + sw * 0.4},${H - h * 0.5} ${x + sw},${H - h} Q${x + 6},${H - h * 0.5} ${x + 12},${H} Z`} fill={i % 3 ? '#2f7a22' : '#3d9a2c'} />;
        })}
      </svg>
      {dim > 0 && <AbsoluteFill style={{background: '#000', opacity: dim}} />}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- top view of the ground (soil, grass tufts, pebbles)
const Ground: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <rect width={W} height={H} fill="#c79a5c" />
      {Array.from({length: 26}).map((_, i) => {
        const x = (i * 263) % W, y = (i * 419) % H;
        return <ellipse key={i} cx={x} cy={y} rx={60 + (i % 4) * 30} ry={30 + (i % 3) * 14} fill={i % 2 ? '#b8884c' : '#d4aa6a'} opacity={0.7} />;
      })}
      {Array.from({length: 16}).map((_, i) => {
        const x = (i * 331 + 90) % W, y = (i * 577 + 140) % H;
        return <g key={i} transform={`translate(${x} ${y})`}>
          {[-40, -15, 10, 35].map((a, k) => <path key={k} d={`M0,0 Q${a * 0.5 + Math.sin(t * 0.07 + i) * 4},-30 ${a},-60`} stroke={k % 2 ? '#4f9a2e' : '#6abf3a'} strokeWidth={9} fill="none" strokeLinecap="round" />)}
        </g>;
      })}
      {Array.from({length: 14}).map((_, i) => <ellipse key={i} cx={(i * 197 + 50) % W} cy={(i * 811 + 300) % H} rx={18} ry={12} fill="#9a8a78" stroke="#7a6a5a" strokeWidth={3} />)}
    </svg>
  </AbsoluteFill>
);

// ---------------------------------------------------------------- side-on slithering snake, head at (0,0) facing +x
const Slither: React.FC<{t: number; len?: number; w?: number; amp?: number; c?: string; d?: string; scared?: boolean}> = ({t, len = 520, w = 46, amp = 34, c = SNAKE, d = SNAKE_D}) => {
  const N = 40;
  const pts = Array.from({length: N}, (_, i) => {
    const x = -len * i / (N - 1);
    return [x, Math.sin(x / 90 + t * 0.3) * amp * Math.min(1, i / 6)];
  });
  const seg = (col: string, extra: number) => pts.slice(0, -1).map((p, i) => (
    <line key={i} x1={p[0]} y1={p[1]} x2={pts[i + 1][0]} y2={pts[i + 1][1]} stroke={col} strokeWidth={(w + extra) * (1 - (i / N) * 0.8)} strokeLinecap="round" />
  ));
  const tongue = (t % 20) < 8;
  return (
    <g>
      {seg(d, 10)}{seg(c, 0)}
      {pts.slice(2, -4).map((p, i) => i % 3 === 0 && <ellipse key={i} cx={p[0]} cy={p[1]} rx={9} ry={6} fill={d} opacity={0.6} />)}
      <ellipse cx={16} cy={0} rx={46} ry={30} fill={c} stroke={d} strokeWidth={5} />
      <circle cx={32} cy={-12} r={8} fill="#f2c230" /><ellipse cx={33} cy={-12} rx={2.5} ry={6} fill="#0a0a0a" />
      {tongue && <path d="M60,6 L96,8 L108,-2 M96,8 L108,18" stroke="#d8322a" strokeWidth={5} fill="none" strokeLinecap="round" />}
    </g>
  );
};

// ---------------------------------------------------------------- 1. hook: a huge cobra rears up in the village, hood wide, film-style burst
export const NbHook: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const rise = interpolate(f, [0, 12], [0.9, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  const hood = interpolate(f, [0, 10], [0.75, 1], clamp);
  const lunge = interpolate(p, [0.5, 0.62], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const shake = lunge > 0 && lunge < 1 ? Math.sin(f * 2.1) * 8 : 0;
  return (
    <AbsoluteFill>
      <Village t={f} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, rgba(255,80,40,0.55) 0%, rgba(255,150,40,0.2) 40%, rgba(0,0,0,0) 65%)', mixBlendMode: 'screen'}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {/* filmi rays behind the hood */}
        <g transform={`translate(540 1000) rotate(${f * 0.4})`} opacity={0.22}>
          {Array.from({length: 14}).map((_, i) => <path key={i} d="M0,0 L-60,-1100 L60,-1100 Z" fill="#ffd36a" transform={`rotate(${i * (360 / 14)})`} />)}
        </g>
        <g transform={`translate(${540 + shake} ${1930 + lunge * 50}) scale(${1.5 + lunge * 0.16})`}>
          <Cobra t={f} hood={hood} rise={rise} />
        </g>
        {lunge > 0 && lunge < 1 && [-1, 1].map(s => [0, 1, 2].map(i => (
          <line key={`${s}${i}`} x1={540 + s * (330 + i * 40)} y1={860 + i * 120} x2={540 + s * (460 + i * 50)} y2={800 + i * 130} stroke="#fff" strokeWidth={10} opacity={0.7} strokeLinecap="round" />
        )))}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2. close-up: a blurry face it can't remember, then the tongue "smelling" the air
export const NbTongue: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const beat2 = p > 0.48;
  const sway = Math.sin(f * 0.09) * 18;
  const hx = 540 + sway * 2;
  const face = spring({frame: f - 3, fps, config: {damping: 10}});
  const q = spring({frame: f - 10, fps, config: {damping: 6}});
  const flick = beat2 ? Math.abs(Math.sin(f * 0.5)) : 0;
  const lab = interpolate(p, [0.55, 0.65], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Village t={f + 300} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><filter id="nbblur"><feGaussianBlur stdDeviation={14} /></filter></defs>
        <g transform="translate(540 2492) scale(2)"><Cobra t={f} hood={1} /></g>
        {!beat2 ? <g transform={`translate(290 780) scale(${face * 0.9})`}>
          {/* a human face, so blurred the snake can't tell who it is */}
          <g filter="url(#nbblur)">
            <circle r={120} fill="#e8b48a" />
            <path d="M-120,-20 C-120,-120 120,-120 120,-20 C90,-90 -90,-90 -120,-20 Z" fill="#2a1a10" />
            <circle cx={-40} cy={0} r={14} fill="#2a1a10" /><circle cx={40} cy={0} r={14} fill="#2a1a10" />
            <path d="M-40,60 Q0,80 40,60" stroke="#8a3a2a" strokeWidth={10} fill="none" />
          </g>
          <text x={190} y={-60} fontSize={170} fontWeight={800} fontFamily={TITLE_FONT} fill={GOLD} textAnchor="middle"
            transform={`translate(190 -110) scale(${q}) translate(-190 110)`} style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.7)', strokeWidth: 10}}>?</text>
        </g> : <g>
          {/* big forked tongue + smell particles streaming in */}
          <path d={`M${hx},1096 L${hx},${1150 + flick * 70} L${hx - 26},${1186 + flick * 80} M${hx},${1150 + flick * 70} L${hx + 26},${1186 + flick * 80}`} stroke="#e8322a" strokeWidth={14} fill="none" strokeLinecap="round" />
          {Array.from({length: 16}).map((_, i) => {
            const k = ((f * 0.025 + i / 16) % 1);
            const sx = i % 2 ? 1000 : 80, sy = 1300 + (i % 5) * 40;
            const x = sx + (hx - sx) * k, y = sy + (1200 - sy) * k + Math.sin(k * 9 + i) * 30;
            return <circle key={i} cx={x} cy={y} r={14 - k * 6} fill={i % 3 ? '#9be8ff' : PINK} opacity={0.85 * (1 - k * 0.5)} />;
          })}
          <Label x={540} y={1440} text="Jeebh Se Soonghta Hai" size={52} color={GOLD} font={TITLE_FONT} op={lab} />
        </g>}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. "jodi" myth: two snakes with a heart, heart gets crossed, one slithers off alone
export const NbAlone: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const heart = spring({frame: f - 3, fps, config: {damping: 9}});
  const cross = spring({frame: f - Math.round(dur * 0.42), fps, config: {damping: 7}});
  const apart = interpolate(p, [0.45, 1], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const lab = interpolate(p, [0.55, 0.65], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Village t={f + 600} ground={1150} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(${700 + p * 80} ${1330 - apart * 30}) scale(1.4)`}><Slither t={f} /></g>
        <g transform={`translate(${640 - apart * 560} ${1580 + apart * 40}) scale(${-1.3} 1.3)`} opacity={1 - apart * 0.9}><Slither t={f + 40} c={SNAKE2} d={SNAKE2_D} /></g>
        <g transform={`translate(540 880) scale(${heart})`}>
          <path d="M0,70 C-150,-20 -120,-140 -40,-130 C-10,-126 0,-100 0,-90 C0,-100 10,-126 40,-130 C120,-140 150,-20 0,70 Z" fill={PINK} stroke="#fff" strokeWidth={8} />
          <g opacity={cross} transform={`scale(${0.5 + cross * 0.5})`}>
            <path d="M-150,-150 L150,150 M150,-150 L-150,150" stroke={RED} strokeWidth={30} strokeLinecap="round" />
          </g>
        </g>
        <Label x={540} y={1190} text="Zyadatar Akele" size={60} color={GOLD} font={TITLE_FONT} op={lab} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. re-hook: a glowing spot, the bush rustles, a SECOND cobra pops up
export const NbSecond: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const RISE = Math.round(dur * 0.38);
  const rustle = p < 0.38 ? Math.sin(f * 1.3) * 10 * interpolate(p, [0.1, 0.35], [0, 1], clamp) : 0;
  const rise = spring({frame: f - RISE, fps, config: {damping: 9}});
  const shake = f >= RISE && f < RISE + 8 ? Math.sin(f * 3) * 10 : 0;
  const ring = 0.6 + 0.4 * Math.sin(f * 0.25);
  return (
    <AbsoluteFill style={{transform: `translate(${shake}px, 0)`}}>
      <Village t={f + 900} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {/* the same spot, glowing */}
        <ellipse cx={540} cy={1430} rx={300} ry={70} fill="none" stroke={GOLD} strokeWidth={12} opacity={ring} />
        <ellipse cx={540} cy={1430} rx={300} ry={70} fill="#ffe27a" opacity={0.15 * ring} />
        {/* second cobra rising out of the bush */}
        {f >= RISE && <g transform={`translate(560 1540) scale(1.05)`}><Cobra t={f} hood={rise} rise={0.3 + rise * 0.7} /></g>}
        {/* bush in front */}
        <g transform={`translate(${540 + rustle} 1460)`}>
          {[[-220, -40, 120], [-90, -90, 140], [70, -80, 140], [210, -40, 120], [0, -10, 150]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? '#2f7a22' : '#3d9a2c'} />
          ))}
        </g>
        {f >= RISE && [[250, 900], [830, 920]].map(([x, y], i) => (
          <text key={i} x={x} y={y} fontSize={150} fontWeight={800} fontFamily={TITLE_FONT} fill={i ? GOLD : RED} textAnchor="middle"
            transform={`translate(${x} ${y}) scale(${rise}) rotate(${i ? 12 : -12}) translate(${-x} ${-y})`} style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.7)', strokeWidth: 10}}>!</text>
        ))}
        <Label x={540} y={1470} text="Wahi Jagah" size={52} color={CREAM} font={TITLE_FONT} op={interpolate(p, [0.05, 0.15], [0, 1], clamp) * (f >= RISE ? 1 - rise : 1)} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. top view: a glowing scent trail winds up the screen, a male follows it to the female
const trail = (u: number) => [540 + 230 * Math.sin(u * Math.PI * 2.4), 1780 - u * 1040];
export const NbTrail: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const head = interpolate(p, [0, 0.85], [0.12, 0.92], {...clamp, easing: Easing.inOut(Easing.sin)});
  const BODY = 0.2, N = 34;
  const body = Array.from({length: N}, (_, i) => trail(Math.max(0, head - BODY * i / (N - 1))));
  const [hx, hy] = body[0], [nx, ny] = trail(head + 0.01);
  const ang = Math.atan2(ny - hy, nx - hx) * 180 / Math.PI;
  const heart = spring({frame: f - Math.round(dur * 0.82), fps, config: {damping: 8}});
  const dots = Array.from({length: 60}, (_, i) => i / 59);
  return (
    <AbsoluteFill>
      <Ground t={f} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {/* scent trail: glowing dots */}
        {dots.map((u, i) => {
          const [x, y] = trail(u);
          const pulse = 0.6 + 0.4 * Math.sin(f * 0.2 - i * 0.5);
          return <g key={i}><circle cx={x} cy={y} r={26} fill={PINK} opacity={0.18 * pulse} /><circle cx={x} cy={y} r={10} fill="#ffd0ee" opacity={0.9 * pulse} /></g>;
        })}
        {/* female at the end, coiled, pink glow */}
        <g transform="translate(540 740)">
          <circle r={160} fill={PINK} opacity={0.18 + 0.08 * Math.sin(f * 0.15)} />
          {[110, 78, 46].map((r, i) => <circle key={i} r={r} fill="none" stroke={i % 2 ? SNAKE2 : '#6e7e46'} strokeWidth={36} />)}
          <ellipse cx={0} cy={0} rx={40} ry={30} fill="#6e7e46" stroke={SNAKE2_D} strokeWidth={5} />
          <circle cx={14} cy={-10} r={7} fill="#f2c230" />
        </g>
        {/* the male following the trail */}
        {body.slice(0, -1).map(([x, y], i) => (
          <line key={`o${i}`} x1={x} y1={y} x2={body[i + 1][0]} y2={body[i + 1][1]} stroke={SNAKE_D} strokeWidth={56 * (1 - (i / N) * 0.8)} strokeLinecap="round" />
        ))}
        {body.slice(0, -1).map(([x, y], i) => (
          <line key={`i${i}`} x1={x} y1={y} x2={body[i + 1][0]} y2={body[i + 1][1]} stroke={SNAKE} strokeWidth={44 * (1 - (i / N) * 0.8)} strokeLinecap="round" />
        ))}
        <g transform={`translate(${hx} ${hy}) rotate(${ang})`}>
          <ellipse cx={10} cy={0} rx={48} ry={32} fill={SNAKE} stroke={SNAKE_D} strokeWidth={5} />
          <circle cx={28} cy={-16} r={8} fill="#f2c230" /><circle cx={28} cy={16} r={8} fill="#f2c230" />
          {(f % 16) < 8 && <path d="M56,0 L96,0 L108,-12 M96,0 L108,12" stroke="#d8322a" strokeWidth={6} fill="none" strokeLinecap="round" />}
        </g>
        <g transform={`translate(720 620) scale(${heart})`} opacity={heart}>
          <path d="M0,40 C-80,-10 -64,-80 -22,-74 C-6,-72 0,-56 0,-50 C0,-56 6,-72 22,-74 C64,-80 80,-10 0,40 Z" fill={PINK} stroke="#fff" strokeWidth={6} />
        </g>
        <Label x={540} y={1470} text="Maada Ki Khushboo" size={50} color={CREAM} font={TITLE_FONT} op={interpolate(p, [0.1, 0.2], [0, 1], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. the film myth: a "BADLA" film frame gets a red cross; "Khushboo" wins
export const NbFilm: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const frame = spring({frame: f - 2, fps, config: {damping: 11}});
  const cross = spring({frame: f - Math.round(dur * 0.4), fps, config: {damping: 7}});
  const win = spring({frame: f - Math.round(dur * 0.58), fps, config: {damping: 9}});
  const flick = 0.85 + 0.15 * Math.sin(f * 1.7);
  return (
    <AbsoluteFill>
      <Village t={f + 1200} dim={0.4} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(540 960) scale(${frame * 0.88}) rotate(-4)`}>
          {/* film strip */}
          <rect x={-400} y={-380} width={800} height={720} rx={14} fill="#141414" />
          {Array.from({length: 9}).map((_, i) => <g key={i}><rect x={-382} y={-350 + i * 76} width={36} height={44} rx={6} fill="#f0e6d0" /><rect x={346} y={-350 + i * 76} width={36} height={44} rx={6} fill="#f0e6d0" /></g>)}
          <rect x={-320} y={-340} width={640} height={640} fill="#7a1414" opacity={flick} />
          <rect x={-320} y={-340} width={640} height={640} fill="url(#nbfilmglow)" />
          <defs><radialGradient id="nbfilmglow"><stop offset="0" stopColor="#ff8a3c" stopOpacity="0.8" /><stop offset="1" stopColor="#ff8a3c" stopOpacity="0" /></radialGradient></defs>
          <g transform="translate(0 300) scale(0.62)"><Cobra t={f} hood={1} /></g>
          <text y={-230} fontSize={110} fontWeight={800} fontFamily={TITLE_FONT} fill={GOLD} textAnchor="middle" style={{paintOrder: 'stroke', stroke: '#3a0a0a', strokeWidth: 12}}>BADLA!</text>
          <g opacity={cross} transform={`scale(${0.6 + cross * 0.4})`}>
            <path d="M-300,-320 L300,280 M300,-320 L-300,280" stroke={RED} strokeWidth={44} strokeLinecap="round" />
          </g>
        </g>
        <g transform={`translate(540 1410) scale(${win})`} opacity={win}>
          <rect x={-300} y={-70} width={600} height={130} rx={65} fill={GREEN} stroke="#fff" strokeWidth={8} />
          <path d="M-230,-4 L-200,26 L-150,-30" stroke="#fff" strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x={40} y={22} fontSize={64} fontWeight={800} fontFamily={TITLE_FONT} fill="#fff" textAnchor="middle">Khushboo</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7. two-option question "Badla ya Khushboo?". Last ~25%: the cobra rises
// big and spreads its hood, so the loop runs straight into the hook.
export const NbAsk: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const b1 = spring({frame: f - 3, fps, config: {damping: 9}});
  const b2 = spring({frame: f - 9, fps, config: {damping: 9}});
  const up = interpolate(p, [0.72, 1], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const pulse = (k: number) => 1 + 0.06 * Math.max(0, Math.sin(f * 0.25 + k * Math.PI));
  const btn = (x: number, text: string, col: string, s: number, k: number) => (
    <g transform={`translate(${x} 1180) scale(${s * pulse(k)})`} opacity={s * (1 - up)}>
      <rect x={-175} y={-80} width={350} height={150} rx={75} fill={col} stroke="#fff" strokeWidth={8} />
      <text y={22} fontSize={62} fontWeight={800} fontFamily={TITLE_FONT} fill="#fff" textAnchor="middle">{text}</text>
    </g>
  );
  return (
    <AbsoluteFill>
      <Village t={f + 1500} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(540 ${1900 - up * 120}) scale(${0.9 + up * 0.6})`}>
          <Cobra t={f} hood={0.5 + up * 0.5} rise={0.55 + up * 0.45} />
        </g>
        {btn(345, 'Badla', RED, b1, 0)}
        {btn(735, 'Khushboo', GREEN, b2, 1)}
        <text x={540} y={1050} fontSize={56} fontWeight={800} fontFamily={TITLE_FONT} fill={CREAM} textAnchor="middle" opacity={b2 * (1 - up)}
          style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.8)', strokeWidth: 9}}>ya</text>
        <Label x={540} y={1390} text="Comment Karo" size={54} color={GOLD} font={TITLE_FONT} op={b2 * (1 - up)} />
      </svg>
    </AbsoluteFill>
  );
};

export const NAAGIN_VISUALS: Record<string, React.FC<V>> = {
  nb_hook: NbHook, nb_tongue: NbTongue, nb_alone: NbAlone, nb_second: NbSecond, nb_trail: NbTrail, nb_film: NbFilm, nb_ask: NbAsk,
};
