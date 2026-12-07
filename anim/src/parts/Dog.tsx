import React from 'react';

// Flat-vector African wild dog (painted wolf), side view facing right, feet at (0,0).
// Marks: big round ears, patchy black/tan/cream coat, dark muzzle, white tail tip. Optional GPS collar.
type P = {
  x: number; y: number; s?: number; flip?: boolean; t: number;
  run?: number;      // 0 = standing, 1 = running
  phase?: number; collar?: boolean; sil?: string; uid: string;
};

const TAN = '#c08d4c', DARK = '#2b2219', CREAM = '#eadcbc', LEG = '#a87a40';

export const Dog: React.FC<P> = ({x, y, s = 1, flip, t, run = 0, phase = 0, collar, sil, uid}) => {
  const c = (col: string) => sil || col;
  const cyc = t * 0.42 * run + phase;
  const bob = run ? -Math.abs(Math.sin(cyc)) * 7 : Math.sin(t * 0.08 + phase) * 1.2;
  const stretch = run ? Math.sin(cyc) * 4 : 0;
  const ear = Math.sin(t * 0.09 + phase) * 4;
  const tail = run ? -18 + Math.sin(cyc) * 8 : Math.sin(t * 0.12 + phase) * 10;
  const legs = [
    {x: 48, p: 0, near: false}, {x: -40, p: Math.PI * 0.9, near: false},
    {x: 60, p: Math.PI * 0.35, near: true}, {x: -28, p: Math.PI * 1.25, near: true},
  ];
  const leg = (l: typeof legs[0], i: number) => {
    const a = run ? Math.sin(cyc + l.p) * 34 : 0;
    return (
      <g key={i} transform={`rotate(${a} ${l.x} -92)`}>
        <rect x={l.x - 5} y={-96} width={10} height={96} rx={5} fill={c(l.near ? LEG : '#7d5a2e')} />
        <rect x={l.x - 5} y={-40} width={10} height={14} rx={4} fill={c(CREAM)} opacity={l.near ? 1 : 0.6} />
        <ellipse cx={l.x + 3} cy={-3} rx={8} ry={4} fill={c(DARK)} />
      </g>
    );
  };
  const clip = `dogclip-${uid}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {legs.filter(l => !l.near).map(leg)}
      <g transform={`translate(0 ${bob})`}>
        {/* tail with white tip */}
        <g transform={`rotate(${tail} -58 -112)`}>
          <path d="M-58,-112 Q-84,-104 -96,-80" stroke={c(TAN)} strokeWidth={10} fill="none" strokeLinecap="round" />
          <circle cx={-97} cy={-77} r={8} fill={c('#f8f4ea')} />
        </g>
        {/* body + coat patches */}
        <ellipse cx={stretch * 0.5} cy={-106} rx={64 + stretch} ry={25} fill={c(TAN)} />
        {!sil && (
          <>
            <defs><clipPath id={clip}><ellipse cx={stretch * 0.5} cy={-106} rx={64 + stretch} ry={25} /></clipPath></defs>
            <g clipPath={`url(#${clip})`}>
              <ellipse cx={-30} cy={-118} rx={22} ry={13} fill={DARK} />
              <ellipse cx={10} cy={-96} rx={18} ry={10} fill={DARK} />
              <ellipse cx={-6} cy={-124} rx={14} ry={8} fill={CREAM} />
              <ellipse cx={34} cy={-118} rx={16} ry={9} fill={DARK} />
              <ellipse cx={-48} cy={-96} rx={14} ry={9} fill={CREAM} />
              <ellipse cx={46} cy={-94} rx={12} ry={7} fill={CREAM} />
            </g>
          </>
        )}
        {/* neck */}
        <path d="M36,-124 L74,-150 L96,-126 L62,-96 Z" fill={c(TAN)} />
        {!sil && <path d="M48,-118 L70,-136 L76,-124 Z" fill={DARK} opacity={0.85} />}
        {collar && (
          <g>
            <path d="M62,-148 L80,-124" stroke={c('#d8432f')} strokeWidth={10} strokeLinecap="round" />
            <rect x={70} y={-128} width={14} height={11} rx={3} fill={c('#2a2a2a')} />
            {!sil && <circle cx={77} cy={-122} r={2.5} fill={Math.floor(t / 8) % 2 ? '#5ef07a' : '#1f6a2c'} />}
          </g>
        )}
        {/* head */}
        <g transform={`rotate(${run ? 6 : Math.sin(t * 0.05 + phase) * 4} 80 -136)`}>
          {/* ears: the big round wild-dog ears */}
          <g transform={`rotate(${-12 + ear} 86 -152)`}>
            <ellipse cx={86} cy={-170} rx={13} ry={21} fill={c(DARK)} />
            {!sil && <ellipse cx={87} cy={-168} rx={7} ry={13} fill="#6b4a2a" />}
          </g>
          <ellipse cx={92} cy={-138} rx={23} ry={18} fill={c(TAN)} />
          <g transform={`rotate(${6 - ear} 100 -152)`}>
            <ellipse cx={102} cy={-170} rx={13} ry={21} fill={c(DARK)} />
            {!sil && <ellipse cx={103} cy={-168} rx={7} ry={13} fill="#6b4a2a" />}
          </g>
          <path d="M86,-156 L94,-156 L98,-136 L90,-136 Z" fill={c(DARK)} />
          <ellipse cx={116} cy={-131} rx={18} ry={10} fill={c(DARK)} />
          <circle cx={132} cy={-133} r={5} fill={c('#0d0b09')} />
          {!sil && (
            <>
              <circle cx={100} cy={-143} r={5} fill="#fff6e2" />
              <circle cx={101.5} cy={-143} r={2.8} fill="#141010" />
            </>
          )}
        </g>
      </g>
      {legs.filter(l => l.near).map(leg)}
    </g>
  );
};
