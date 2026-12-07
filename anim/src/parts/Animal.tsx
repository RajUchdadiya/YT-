import React from 'react';

// Flat-vector four-legged animal, drawn facing right with its feet at (0,0).
// The legs are separate parts on hip joints ("puppet" style), so walking / standing up is pure maths.
export type Kind = 'wbeest' | 'zebra' | 'calf';

const PAL = {
  wbeest: {body: '#5d6472', dark: '#2a2e37', belly: '#6e7584', horn: '#e9dcbd', muzzle: '#23262d'},
  zebra: {body: '#f1ebdd', dark: '#1c1c22', belly: '#f1ebdd', horn: '#f1ebdd', muzzle: '#2b2b30'},
  calf: {body: '#b08a5a', dark: '#6b4e2e', belly: '#c9a676', horn: '#b08a5a', muzzle: '#5a3f22'},
};

type P = {
  kind?: Kind; x: number; y: number; s?: number; flip?: boolean;
  t: number;          // frame
  walk?: number;      // 0 = standing still, 1 = normal walk
  phase?: number;
  stand?: number;     // 0 = lying down, 1 = standing (calf getting up)
  sil?: string;       // single silhouette colour (far away animals)
  uid?: string;
};

export const Animal: React.FC<P> = ({kind = 'wbeest', x, y, s = 1, flip, t, walk = 0, phase = 0, stand = 1, sil, uid = 'a'}) => {
  const c = sil ? {body: sil, dark: sil, belly: sil, horn: sil, muzzle: sil} : PAL[kind];
  const calf = kind === 'calf';
  const zebra = kind === 'zebra';
  const cyc = t * 0.22 * (walk || 0) + phase;
  const L = 82 * (0.18 + 0.82 * stand);              // leg length
  const hip = -L;
  const drop = 82 - L;                               // body sinks when lying
  const bob = walk ? -Math.abs(Math.sin(cyc)) * 4 : Math.sin(t * 0.07 + phase) * 1.5; // breathing
  const wob = stand > 0.15 && stand < 1 ? Math.sin(t * 0.9) * 5 * (1 - stand) : 0;
  const nod = Math.sin(t * 0.05 + phase) * (walk ? 4 : 6);
  const tail = Math.sin(t * 0.15 + phase) * 14;
  const legs = [
    {x: 54, p: 0, near: false}, {x: -44, p: Math.PI, near: false},
    {x: 66, p: Math.PI, near: true}, {x: -32, p: 0, near: true},
  ];
  const leg = (l: typeof legs[0], i: number) => {
    const a = walk ? Math.sin(cyc + l.p) * 24 : (stand < 1 ? (1 - stand) * (l.x > 0 ? -50 : 50) : 0);
    return (
      <g key={i} transform={`rotate(${a} ${l.x} ${hip})`}>
        <rect x={l.x - 6} y={hip - 4} width={12} height={L + 4} rx={6} fill={l.near ? c.dark : c.muzzle} />
        <rect x={l.x - 7} y={-9} width={14} height={9} rx={3} fill={c.muzzle} />
      </g>
    );
  };
  const clip = `clip-${uid}`;
  const bodyShapes = (
    <>
      <ellipse cx={-28} cy={-98} rx={58} ry={calf ? 30 : 33} />
      <ellipse cx={28} cy={calf ? -104 : -112} rx={56} ry={calf ? 34 : 42} />
    </>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <g transform={`translate(0 ${drop}) rotate(${wob} 0 0)`}>
        {legs.filter(l => !l.near).map(leg)}
        <g transform={`translate(0 ${bob})`}>
          {/* tail */}
          <path d={`M-82,-108 Q-102,-90 ${-100 + tail * 0.4},-64`} stroke={c.dark} strokeWidth={5} fill="none" strokeLinecap="round" />
          <ellipse cx={-100 + tail * 0.4} cy={-60} rx={6} ry={11} fill={c.dark} />
          {/* body */}
          <g fill={c.body}>{bodyShapes}</g>
          {!sil && <ellipse cx={0} cy={-80} rx={62} ry={10} fill={c.belly} opacity={0.35} />}
          {zebra && !sil && (
            <>
              <defs><clipPath id={clip}>{bodyShapes}</clipPath></defs>
              <g clipPath={`url(#${clip})`} fill={c.dark}>
                {[-80, -60, -40, -20, 0, 20, 40, 60, 80].map((sx, i) => (
                  <path key={i} d={`M${sx},-160 q10,40 -2,80 l10,0 q12,-40 0,-80z`} />
                ))}
              </g>
            </>
          )}
          {/* neck + head (nods) */}
          <g transform={`rotate(${nod} 60 -120)`}>
            <path d="M40,-140 L72,-150 L104,-112 L96,-86 L60,-92 Z" fill={c.body} />
            {!calf && <path d="M38,-150 L50,-160 L58,-150 L68,-160 L76,-148 L86,-152 L98,-126" stroke={c.dark} strokeWidth={9} fill="none" strokeLinejoin="round" strokeLinecap="round" />}
            {!calf && !zebra && <path d="M66,-94 L76,-62 L90,-90 Z" fill={c.dark} />}
            <g transform={`rotate(-32 106 -100)`}>
              <ellipse cx={106} cy={-100} rx={calf ? 24 : 18} ry={calf ? 34 : 38} fill={c.body} />
              <ellipse cx={106} cy={calf ? -72 : -68} rx={calf ? 16 : 15} ry={12} fill={c.muzzle} />
            </g>
            {/* ears */}
            <ellipse cx={88} cy={-128} rx={calf ? 14 : 11} ry={calf ? 7 : 5} transform="rotate(-30 88 -128)" fill={c.dark} />
            {!calf && !zebra && (
              <g stroke={c.horn} strokeWidth={7} fill="none" strokeLinecap="round">
                <path d="M96,-128 C86,-150 72,-140 76,-126" />
                <path d="M102,-130 C110,-154 128,-148 122,-132" />
              </g>
            )}
            {!sil && (
              <>
                <circle cx={104} cy={-112} r={calf ? 8 : 7} fill="#fff8e8" />
                <circle cx={106} cy={-112} r={calf ? 4.5 : 3.8} fill="#141414" />
              </>
            )}
          </g>
        </g>
        {legs.filter(l => l.near).map(leg)}
      </g>
    </g>
  );
};

const shade = (col: string, sil?: string) => (sil ? sil : col + 'cc');
