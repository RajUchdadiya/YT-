import React from 'react';

// Detailed monarch butterfly, seen from above, centred on its body.
// Orange gradient wings, black veins, black border with white dots, flapping by squashing each side.
type P = {
  x: number; y: number; s?: number; t: number;
  flap?: number;      // flap speed (0 = resting with wings open)
  phase?: number; rot?: number; tilt?: number;  // tilt squashes vertically = perspective
  glow?: boolean; uid: string; simple?: boolean;  // simple = tiny far-away butterfly
};

const VEINS_F = ['M6,-8 Q50,-42 96,-68', 'M6,-6 Q58,-32 100,-44', 'M6,-4 Q52,-16 84,-16', 'M30,-26 Q46,-12 62,-6'];
const VEINS_H = ['M6,4 Q42,20 74,40', 'M6,6 Q34,40 44,74', 'M6,8 Q20,40 20,62', 'M30,20 Q52,46 60,66'];
const DOTS = [[98, -64], [102, -54], [97, -44], [88, -76], [76, -80], [74, 50], [64, 66], [48, 76], [32, 72], [80, 36]];

const Wing: React.FC<{uid: string; simple?: boolean}> = ({uid, simple}) => (
  <g>
    <path d="M4,-10 C30,-62 92,-84 104,-72 C112,-58 98,-18 60,-4 C40,2 14,2 4,-2 Z" fill={`url(#mwf-${uid})`} stroke="#120a06" strokeWidth={simple ? 10 : 7} strokeLinejoin="round" />
    <path d="M4,0 C40,4 82,18 80,50 C76,78 40,84 20,64 C10,52 4,26 4,6 Z" fill={`url(#mwh-${uid})`} stroke="#120a06" strokeWidth={simple ? 10 : 8} strokeLinejoin="round" />
    {!simple && (
      <>
        <path d="M70,-78 C94,-86 112,-72 102,-54 C98,-44 86,-42 78,-50 C72,-58 66,-70 70,-78 Z" fill="#120a06" />
        <g stroke="#120a06" strokeWidth={2.6} fill="none" strokeLinecap="round">
          {[...VEINS_F, ...VEINS_H].map((d, i) => <path key={i} d={d} />)}
        </g>
        {DOTS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i < 5 ? 3.2 : 2.6} fill="#fffdf2" />)}
        <circle cx={86} cy={-60} r={4} fill="#ffcf73" />
        <circle cx={92} cy={-70} r={3} fill="#ffe2a8" />
      </>
    )}
  </g>
);

export const Monarch: React.FC<P> = ({x, y, s = 1, t, flap = 1, phase = 0, rot = 0, tilt = 1, glow, uid, simple}) => {
  const c = flap ? Math.cos(t * 0.55 * flap + phase) : 1;
  const k = 0.18 + 0.82 * (0.5 + 0.5 * c);           // 1 = fully open
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s} ${s * tilt})`}>
      <defs>
        <radialGradient id={`mwf-${uid}`} cx="0.1" cy="0.6" r="1.1">
          <stop offset="0" stopColor="#b8430a" /><stop offset="0.35" stopColor="#f07a12" /><stop offset="0.8" stopColor="#ffa53a" />
        </radialGradient>
        <radialGradient id={`mwh-${uid}`} cx="0.05" cy="0.1" r="1.1">
          <stop offset="0" stopColor="#a63c08" /><stop offset="0.4" stopColor="#ee7410" /><stop offset="0.9" stopColor="#ff9c2e" />
        </radialGradient>
      </defs>
      {glow && <circle r={150} fill="url(#bglow)" />}
      <g transform={`scale(${k} 1)`}><Wing uid={uid} simple={simple} /></g>
      <g transform={`scale(${-k} 1)`}><Wing uid={uid} simple={simple} /></g>
      {/* body */}
      <ellipse cx={0} cy={4} rx={6} ry={36} fill="#140c08" />
      <circle cx={0} cy={-36} r={8} fill="#140c08" />
      {!simple && (
        <>
          {[-24, -10, 6, 20].map((yy, i) => <circle key={i} cx={i % 2 ? 2 : -2} cy={yy} r={1.8} fill="#f4efe4" />)}
          <path d="M-3,-42 Q-12,-70 -20,-84" stroke="#140c08" strokeWidth={2.4} fill="none" />
          <path d="M3,-42 Q12,-70 20,-84" stroke="#140c08" strokeWidth={2.4} fill="none" />
          <circle cx={-20} cy={-85} r={3.4} fill="#140c08" /><circle cx={20} cy={-85} r={3.4} fill="#140c08" />
        </>
      )}
    </g>
  );
};

export const ButterflyDefs: React.FC = () => (
  <defs>
    <radialGradient id="bglow">
      <stop offset="0" stopColor="#ffd28a" stopOpacity={0.55} />
      <stop offset="1" stopColor="#ffd28a" stopOpacity={0} />
    </radialGradient>
  </defs>
);
