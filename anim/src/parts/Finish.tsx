import React from 'react';
import {AbsoluteFill, Img, interpolate, random, staticFile} from 'remotion';
import {noise2D} from '@remotion/noise';

// Cinematic finish over every scene, learned from a premium reference Short (2026-12-10):
// warm drifting light leaks, soft light rays from above and a static paper texture.
// The hook second stays exactly as crisp and colourful as before: leaks and rays only fade in after 0.6 s.
// Turn off per topic with "style": {"finish": false}.
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

export const Finish: React.FC<{frame: number; fps: number}> = ({frame, fps}) => {
  const s = frame / fps;
  const ramp = interpolate(s, [0.6, 1.8], [0, 1], clamp);
  const lx = 300 + noise2D('lx', s * 0.07, 0) * 260, ly = 560 + noise2D('ly', 0, s * 0.07) * 220;
  const rx = 820 + noise2D('rx', s * 0.05, 3) * 160, ry = 1450 + noise2D('ry', 3, s * 0.05) * 160;
  return (
    <>
      {ramp > 0 && (
        <AbsoluteFill style={{
          mixBlendMode: 'screen', opacity: 0.2 * ramp,
          background: `radial-gradient(circle at ${lx}px ${ly}px, rgba(255,200,130,0.95) 0%, rgba(255,150,90,0.4) 20%, rgba(0,0,0,0) 46%),`
            + ` radial-gradient(circle at ${rx}px ${ry}px, rgba(255,130,160,0.6) 0%, rgba(0,0,0,0) 36%)`,
        }} />
      )}
      {ramp > 0 && <Rays s={s} op={ramp} />}
      <AbsoluteFill style={{mixBlendMode: 'overlay', opacity: 0.42}}>
        <Img src={staticFile('fx/paper.png')} style={{width: '100%', height: '100%'}} />
      </AbsoluteFill>
    </>
  );
};

// Soft beams falling from the top-left, slowly breathing.
const Rays: React.FC<{s: number; op: number}> = ({s, op}) => (
  <AbsoluteFill style={{mixBlendMode: 'screen', opacity: op * (0.1 + 0.04 * Math.sin(s * 0.9)), filter: 'blur(26px)'}}>
    <svg width={1080} height={1920}>
      <defs>
        <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff1cf" stopOpacity={1} />
          <stop offset="1" stopColor="#fff1cf" stopOpacity={0} />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3, 4].map(i => {
        const w = 70 + random(`rw${i}`) * 110;
        const a = -38 + i * 9 + Math.sin(s * 0.35 + i) * 2;
        return <rect key={i} x={-w / 2} y={0} width={w} height={2300} fill="url(#ray)"
          transform={`translate(${-60 + i * 40} -120) rotate(${a})`} opacity={0.55 + 0.45 * random(`ro${i}`)} />;
      })}
    </svg>
  </AbsoluteFill>
);

// Out-of-focus foreground silhouettes that move faster than the camera: depth (parallax) for any scene.
// Opt-in per scene: "fg": "grass" | "leaves" | "reeds" | "rocks". Kept out of the text area (titles,
// labels, caption box) so the locked safe zone stays clear.
export const Foreground: React.FC<{kind: string; f: number; len: number; color?: string}> = ({kind, f, len, color = '#0a0603'}) => {
  const p = f / Math.max(1, len);
  const dx = 40 - 80 * p; // parallax: about 3x the camera's own drift
  const sway = (i: number) => Math.sin(f * 0.06 + i) * 6;
  const parts: React.ReactNode[] = [];
  if (kind === 'grass') {
    for (let i = 0; i < 46; i++) {
      const x = -60 + i * 27 + random(`gx${i}`) * 20, h = 120 + random(`gh${i}`) * 170;
      parts.push(<path key={i} d={`M${x - 9},1940 Q${x + sway(i)},${1940 - h * 0.6} ${x + 14 + sway(i) * 1.6},${1930 - h} Q${x + 6},${1940 - h * 0.5} ${x + 10},1940 Z`} />);
    }
  } else if (kind === 'reeds') {
    for (let i = 0; i < 14; i++) {
      const side = i % 2, x = side ? 1110 - random(`rx${i}`) * 150 : -30 + random(`rx${i}`) * 150;
      const top = 1050 + random(`rt${i}`) * 350;
      parts.push(<path key={i} d={`M${x - 7},1940 Q${x + sway(i)},${(top + 1940) / 2} ${x + sway(i) * 2},${top} L${x + 7 + sway(i) * 2},${top + 10} Q${x + 8},${(top + 1940) / 2} ${x + 8},1940 Z`} />);
      parts.push(<ellipse key={`h${i}`} cx={x + sway(i) * 2} cy={top + 30} rx={11} ry={44} />);
    }
  } else if (kind === 'leaves') {
    [[-20, -30, 1], [1100, -50, -1]].forEach(([bx, by, dir], k) => {
      parts.push(<path key={`b${k}`} d={`M${bx},${by} Q${bx + dir * 140},${by + 150} ${bx + dir * 260},${by + 210}`} stroke={color} strokeWidth={16} fill="none" />);
      for (let i = 0; i < 9; i++) {
        const t = i / 8, x = bx + dir * (40 + t * 230), y = by + 60 + t * 170 + random(`ly${k}${i}`) * 60;
        parts.push(<ellipse key={`l${k}${i}`} cx={x} cy={y} rx={70} ry={26} transform={`rotate(${dir * (30 + random(`la${k}${i}`) * 50) + sway(i) * 0.6} ${x} ${y})`} />);
      }
    });
  } else if (kind === 'rocks') {
    parts.push(<path key="r1" d="M-40,1940 L-40,1700 Q40,1640 140,1690 Q230,1660 300,1760 Q360,1820 380,1940 Z" />);
    parts.push(<path key="r2" d="M1120,1940 L1120,1660 Q1030,1620 960,1680 Q870,1700 830,1800 Q800,1870 790,1940 Z" />);
  }
  if (!parts.length) return null;
  return (
    <AbsoluteFill style={{transform: `translateX(${kind === 'leaves' ? -dx * 0.5 : dx}px) scale(1.06)`, filter: 'blur(5px)', opacity: 0.92}}>
      <svg width={1080} height={1920} style={{overflow: 'visible'}} fill={color}>{parts}</svg>
    </AbsoluteFill>
  );
};
