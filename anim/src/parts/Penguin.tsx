import React from 'react';

// Flat-vector Adélie penguin, side view facing right, feet at (0,0), ~150 px tall at s=1.
// Adélie marks: black head and back, white front, white ring around the eye.
type P = {
  x: number; y: number; s?: number;
  dir?: number;       // 1 = facing right, -1 = facing left, in between = turning
  t: number; walk?: number; phase?: number;
  sil?: string; glow?: boolean;
};

export const Penguin: React.FC<P> = ({x, y, s = 1, dir = 1, t, walk = 0, phase = 0, sil, glow}) => {
  const cyc = t * 0.3 * walk + phase;
  const waddle = walk ? Math.sin(cyc) * 7 : Math.sin(t * 0.06 + phase) * 1.5;
  const hop = walk ? -Math.abs(Math.sin(cyc)) * 4 : 0;
  const flap = walk ? Math.sin(cyc) * 10 : Math.sin(t * 0.05 + phase) * 3;
  const blink = (Math.floor((t + phase * 40) / 6) % 28) === 0;
  const K = sil || '#141820', W = sil || '#f4f7fb', BEAK = sil || '#262022', BASE = sil || '#c0503c', FEET = sil || '#e59a94';
  const lf = walk ? Math.max(0, Math.sin(cyc)) * 6 : 0, rf = walk ? Math.max(0, -Math.sin(cyc)) * 6 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
      {glow && <ellipse cx={0} cy={-70} rx={95} ry={110} fill="url(#pglow)" />}
      <ellipse cx={0} cy={2} rx={34} ry={7} fill="#000" opacity={sil ? 0 : 0.18} />
      <ellipse cx={-8} cy={-2 - lf} rx={14} ry={6} fill={FEET} />
      <ellipse cx={12} cy={-2 - rf} rx={14} ry={6} fill={FEET} />
      <g transform={`translate(0 ${hop}) rotate(${waddle} 0 -10)`}>
        <path d="M-30,-30 L-46,-12 L-24,-18 Z" fill={K} />
        <ellipse cx={0} cy={-64} rx={38} ry={58} fill={K} />
        <ellipse cx={12} cy={-58} rx={27} ry={50} fill={W} />
        <g transform={`rotate(${12 + flap} -8 -92)`}>
          <ellipse cx={-10} cy={-68} rx={10} ry={34} fill={K} />
        </g>
        <circle cx={6} cy={-124} r={27} fill={K} />
        <path d="M28,-128 L50,-121 L28,-113 Z" fill={BEAK} />
        <path d="M28,-125 L36,-121 L28,-116 Z" fill={BASE} />
        {!sil && (blink
          ? <line x1={11} y1={-128} x2={25} y2={-128} stroke={W} strokeWidth={4} strokeLinecap="round" />
          : <>
              <circle cx={18} cy={-128} r={8} fill={W} />
              <circle cx={19.5} cy={-128} r={3.6} fill="#0a0a0a" />
            </>)}
      </g>
    </g>
  );
};

export const PenguinDefs: React.FC = () => (
  <defs>
    <radialGradient id="pglow">
      <stop offset="0" stopColor="#fff3c4" stopOpacity={0.55} />
      <stop offset="1" stopColor="#fff3c4" stopOpacity={0} />
    </radialGradient>
  </defs>
);
