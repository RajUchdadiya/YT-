import React from 'react';
import {AbsoluteFill, interpolate, spring, Easing} from 'remotion';
import {FONT, TITLE_FONT, CREAM, GOLD} from './Text';
import {Scene} from '../types';

// Owl head-turn myth Short (English, hybrid): real owl footage underneath, these small diagrams on top.
// Everything stays inside the phone safe zone (x 170..910) and between the title band and the caption box.
type V = {f: number; dur: number; sc: Scene; fps: number};
const W = 1080, H = 1920;
const RED = '#ff4a3d';
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; op?: number; font?: string}> =
  ({x, y, text, size = 44, color = CREAM, op = 1, font = FONT}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} textAnchor="middle" fontFamily={font} opacity={op}
    style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.85)', strokeWidth: 10}}>{text}</text>
);

// point on a circle, angle in degrees measured clockwise from 12 o'clock
const pt = (cx: number, cy: number, r: number, deg: number) => {
  const a = (deg - 90) * Math.PI / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};
const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const [x0, y0] = pt(cx, cy, r, a0), [x1, y1] = pt(cx, cy, r, a1);
  return `M${x0},${y0} A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1},${y1}`;
};

// ---------------------------------------------------------------- 2. the 270° dial: gold sweep, then the missing quarter marked "NOT 360"
export const OwArc: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const pop = spring({frame: f, fps, config: {damping: 14}});
  const sweep = interpolate(p, [0.08, 0.55], [0.5, 270], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const miss = interpolate(p, [0.6, 0.7], [0, 1], clamp);
  const [cx, cy, r] = [540, 930, 210];
  const [hx, hy] = pt(cx, cy, r, sweep);
  return (
    <AbsoluteFill style={{transform: `scale(${0.7 + 0.3 * pop})`, opacity: pop}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <circle cx={cx} cy={cy} r={r + 70} fill="rgba(0,0,0,0.5)" />
        <circle cx={cx} cy={cy} r={r} stroke="rgba(255,255,255,0.18)" strokeWidth={34} fill="none" />
        <path d={arc(cx, cy, r, 0, sweep)} stroke={GOLD} strokeWidth={34} strokeLinecap="round" fill="none"
          style={{filter: `drop-shadow(0 0 14px ${GOLD})`}} />
        <circle cx={hx} cy={hy} r={26} fill="#fff" />
        <text x={cx} y={cy + 40} fill="#fff" fontSize={124} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT}
          style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.6)', strokeWidth: 8}}>{Math.round(sweep)}°</text>
        {/* the quarter owls can't reach */}
        <path d={arc(cx, cy, r, 272, 358)} stroke={RED} strokeWidth={34} strokeDasharray="22 18" fill="none" opacity={miss} />
        <g opacity={miss} transform={`translate(${pt(cx, cy, r + 4, 315).join(',')}) scale(${0.6 + 0.4 * miss})`}>
          <circle r={44} fill={RED} />
          <path d="M-18,-18 L18,18 M18,-18 L-18,18" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
        </g>
        <Label x={cx} y={cy + r + 130} text="NOT 360°" size={58} color={RED} font={TITLE_FONT} op={miss} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. your eye rolls, the owl's tube eye is locked
export const OwEyes: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const pop = spring({frame: f - 4, fps, config: {damping: 14}});
  const look = Math.sin(f * 0.16) * 30;                       // our pupil darts left and right
  const tryMove = Math.sin(f * 0.5) * interpolate(p, [0.35, 0.5, 0.62], [0, 6, 0], clamp);  // the owl eye only shakes
  const lock = spring({frame: f - dur * 0.5, fps, config: {damping: 9}});
  const [y0, h] = [960, 380];
  return (
    <AbsoluteFill style={{opacity: pop, transform: `translateY(${(1 - pop) * 80}px)`}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <rect x={190} y={y0} width={700} height={h} rx={36} fill="rgba(10,10,14,0.72)" stroke="rgba(245,185,66,0.7)" strokeWidth={4} />
        <line x1={540} y1={y0 + 40} x2={540} y2={y0 + h - 40} stroke="rgba(255,255,255,0.2)" strokeWidth={3} />
        {/* left: a round human eyeball, pupil moving freely */}
        <g transform={`translate(365, ${y0 + 160})`}>
          <circle r={92} fill="#f4f1ea" />
          <circle cx={look} r={40} fill="#4a7bd0" />
          <circle cx={look} r={20} fill="#111" />
          <path d="M-128,0 l22,-16 l0,32 z M128,0 l-22,-16 l0,32 z" fill={GOLD} />
        </g>
        <Label x={365} y={y0 + h - 34} text="YOUR EYE" size={42} />
        {/* right: the owl's tube-shaped eye, fixed in the skull */}
        <g transform={`translate(${715 + tryMove}, ${y0 + 160})`}>
          <path d="M-62,-96 Q0,-118 62,-96 L44,70 Q0,96 -44,70 Z" fill="#e8b04a" stroke="#7a5418" strokeWidth={6} />
          <ellipse cy={-92} rx={62} ry={20} fill="#ff8a1e" />
          <ellipse cy={-92} rx={30} ry={11} fill="#111" />
          <g transform={`translate(0, 30) scale(${lock})`} opacity={lock}>
            <rect x={-34} y={-8} width={68} height={54} rx={10} fill={RED} />
            <path d="M-20,-8 v-18 a20,20 0 0 1 40,0 v18" stroke={RED} strokeWidth={10} fill="none" />
          </g>
        </g>
        <Label x={715} y={y0 + h - 34} text="OWL EYE" size={42} color={GOLD} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. neck bones: owl 14 vs you 7, filling in one by one
export const OwBones: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const pop = spring({frame: f, fps, config: {damping: 14}});
  const owl = interpolate(p, [0.05, 0.45], [0, 14], clamp);
  const you = interpolate(p, [0.3, 0.55], [0, 7], clamp);
  const [y0, h] = [960, 340];
  const Row: React.FC<{y: number; n: number; shown: number; color: string; label: string}> = ({y, n, shown, color, label}) => (
    <g>
      <text x={230} y={y + 22} fill={color} fontSize={46} fontWeight={800} fontFamily={TITLE_FONT}
        style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.85)', strokeWidth: 8}}>{label} {Math.round(shown)}</text>
      {Array.from({length: n}).map((_, i) => {
        const s = interpolate(shown - i, [0, 1], [0, 1], clamp);
        return <rect key={i} x={430 + i * 32} y={y - 22 + (1 - s) * 20} width={26} height={56} rx={10}
          fill={color} opacity={s} style={{filter: `drop-shadow(0 0 6px ${color})`}} />;
      })}
    </g>
  );
  return (
    <AbsoluteFill style={{opacity: pop, transform: `scale(${0.85 + 0.15 * pop})`}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <rect x={190} y={y0} width={700} height={h} rx={36} fill="rgba(10,10,14,0.72)" stroke="rgba(245,185,66,0.7)" strokeWidth={4} />
        <Label x={540} y={y0 + 76} text="NECK BONES" size={46} color={CREAM} font={TITLE_FONT} />
        <Row y={y0 + 160} n={14} shown={owl} color={GOLD} label="OWL" />
        <Row y={y0 + 260} n={7} shown={you} color="#9ad0ff" label="YOU" />
      </svg>
    </AbsoluteFill>
  );
};

export const OWL_VISUALS: Record<string, React.FC<V>> = {
  ow_arc: OwArc, ow_eyes: OwEyes, ow_bones: OwBones,
};
