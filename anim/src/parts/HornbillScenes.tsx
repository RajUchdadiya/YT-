import React from 'react';
import {AbsoluteFill, interpolate, random, spring, Easing} from 'remotion';
import {FONT, TITLE_FONT, CREAM, GOLD, TEAL} from './Text';
import {Scene} from '../types';

// Great hornbill (Hindi channel, 2026-12-11): the mother who walls herself into a tree.
// Original flat-vector art with real depth: 4 layers (sky + god rays / far misty hills / mid canopy / near
// leaves), rim light on the trunk and the birds, idle motion (blink, breathing, swaying leaves, drifting motes).
// All labels stay inside the phone safe zone (x 170-910, y 190-1490). On-screen text is Hinglish (owner 2026-12-11).
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080, H = 1920;
const BEAK = '#f6d24a', BEAK_D = '#e39a2a', CASQUE = '#f7c932', CREAMY = '#f2e09a', INK = '#141416';
const BARK = '#5b3a22', BARK_D = '#3c2414', BARK_L = '#8a5a34', PLASTER = '#7b5a36', PLASTER_L = '#a07a4c';

const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; op?: number; font?: string}> = ({x, y, text, size = 46, color = CREAM, op = 1, font = FONT}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} textAnchor="middle" fontFamily={font} opacity={op}
    style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.78)', strokeWidth: 9}}>{text}</text>
);
const Pill: React.FC<{x: number; y: number; text: string; color: string; op?: number; s?: number}> = ({x, y, text, color, op = 1, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    <rect x={-150} y={-52} width={300} height={96} rx={48} fill={color} stroke="#fff" strokeWidth={6} />
    <text x={0} y={16} fontSize={52} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill="#fff">{text}</text>
  </g>
);

// ---------------------------------------------------------------- the rainforest: sky, rays, 3 depth layers, motes
const Blob: React.FC<{x: number; y: number; r: number; fill: string; seed: string; n?: number}> = ({x, y, r, fill, seed, n = 7}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const a = (i / n) * Math.PI * 2 + random(`${seed}a${i}`);
      const d = r * (0.35 + 0.45 * random(`${seed}d${i}`));
      return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d * 0.7} r={r * (0.45 + 0.3 * random(`${seed}r${i}`))} fill={fill} />;
    })}
    <circle cx={x} cy={y} r={r * 0.7} fill={fill} />
  </g>
);

export const Forest: React.FC<{t: number; warm?: number; dim?: number; sunX?: number; sunY?: number}> = ({t, warm = 0, dim = 0, sunX = 800, sunY = 470}) => {
  const sway = Math.sin(t * 0.04) * 6;
  const u = React.useId().replace(/:/g, '');
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id={`hbsky${u}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={warm > 0.5 ? '#3a6f8a' : '#2c8fa6'} />
            <stop offset="0.38" stopColor={warm > 0.5 ? '#f0b46a' : '#8fe0cf'} />
            <stop offset="0.62" stopColor={warm > 0.5 ? '#ffd79a' : '#fff0b4'} />
            <stop offset="1" stopColor="#2f7a4c" />
          </linearGradient>
          <radialGradient id={`hbsun${u}`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#fffbe6" stopOpacity="1" />
            <stop offset="0.25" stopColor="#fff0b0" stopOpacity="0.8" />
            <stop offset="1" stopColor="#fff0b0" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`hbray${u}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff6d0" stopOpacity="0.55" />
            <stop offset="1" stopColor="#fff6d0" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`hbfar${u}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8ccfb4" /><stop offset="1" stopColor="#5fae8e" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill={`url(#hbsky${u})`} />
        <circle cx={sunX} cy={sunY} r={420} fill={`url(#hbsun${u})`} opacity={0.9 + 0.1 * Math.sin(t * 0.07)} />
        <circle cx={sunX} cy={sunY} r={70} fill="#fffdf2" />
        {/* far layer: misty ridges of the hills */}
        <g transform={`translate(${-t * 0.15 % 40} 0)`}>
          <path d="M-60,1060 C120,930 260,990 400,940 C560,880 700,980 860,920 C980,880 1080,940 1160,920 L1160,1300 L-60,1300 Z" fill={`url(#hbfar${u})`} opacity={0.75} />
          {[80, 230, 380, 530, 690, 850, 1010].map((x, i) => <Blob key={i} x={x} y={1050 + (i % 2) * 30} r={70} fill="#6cb796" seed={`far${i}`} />)}
        </g>
        <rect y={1000} width={W} height={200} fill="#e8fff0" opacity={0.25} />
        {/* mid layer: canopy and tall trunks */}
        <g transform={`translate(${-t * 0.35 % 60} 0)`}>
          {[60, 300, 620, 900, 1120].map((x, i) => <rect key={i} x={x - 16} y={900} width={32} height={700} fill="#2e5b3c" />)}
          {[0, 180, 360, 540, 720, 900, 1080, 1240].map((x, i) => <Blob key={i} x={x} y={1150 + (i % 3) * 40} r={120} fill="#2f7d55" seed={`mid${i}`} />)}
        </g>
        {/* god rays from the sun through the canopy */}
        <g opacity={0.8 - dim * 0.5} style={{mixBlendMode: 'screen'}}>
          {[0, 1, 2, 3, 4].map(i => {
            const a = 0.75 + Math.sin(t * 0.05 + i * 1.7) * 0.25;
            const x0 = sunX - 60 + i * 30, w0 = 40 + i * 14;
            return <polygon key={i} points={`${x0},${sunY} ${x0 + w0},${sunY} ${x0 - 520 - i * 120 + w0 * 3},${H} ${x0 - 620 - i * 120},${H}`} fill={`url(#hbray${u})`} opacity={a * 0.55} />;
          })}
        </g>
        {/* ground: forest floor */}
        <path d="M0,1560 C240,1520 520,1580 760,1540 C900,1520 1000,1540 1080,1530 L1080,1920 L0,1920 Z" fill="#1f4a2e" />
        {/* near layer: big leaf clusters at the top corners (frames the shot) */}
        <g transform={`translate(${sway} 0)`}>
          <Blob x={-40} y={170} r={260} fill="#1b5236" seed="nl" n={9} />
          <Blob x={1120} y={120} r={240} fill="#1b5236" seed="nr" n={9} />
          <Blob x={-20} y={150} r={170} fill="#246a44" seed="nl2" />
          <Blob x={1100} y={110} r={160} fill="#246a44" seed="nr2" />
        </g>
        {/* drifting light motes */}
        {Array.from({length: 22}).map((_, i) => {
          const x = (random(`mx${i}`) * W + t * (0.6 + random(`mv${i}`))) % W;
          const y = 600 + random(`my${i}`) * 1100 + Math.sin(t * 0.05 + i) * 20;
          return <circle key={i} cx={x} cy={y} r={2.5 + random(`mr${i}`) * 3} fill="#fff6c8" opacity={0.35 + 0.4 * Math.abs(Math.sin(t * 0.06 + i))} />;
        })}
        {dim > 0 && <rect width={W} height={H} fill="#0b1a10" opacity={dim} />}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- the great hornbill
// Head: eye at (0,0), facing right; huge curved yellow beak with the casque ("helmet") on top.
export const HornbillHead: React.FC<{t: number; male?: boolean; open?: number; fig?: boolean; blink?: number; glow?: number; neck?: number}> = ({t, male, open = 0, fig, blink, glow = 0, neck = 1}) => {
  const bl = blink ?? (((t + 40) % 110) < 5 ? 1 : 0);
  const u = React.useId().replace(/:/g, '');
  return (
    <g>
      <defs>
        <linearGradient id={`cq${u}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ef9a2a" /><stop offset="0.55" stopColor={CASQUE} /><stop offset="1" stopColor="#fbe27a" /></linearGradient>
        <linearGradient id={`bk${u}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#f0b234" /><stop offset="1" stopColor="#fff0a8" /></linearGradient>
      </defs>
      {/* cream-yellow head and the curved, tapering neck */}
      {neck > 0 && <>
        <path d={`M-58,-4 C-96,${36 * neck} -112,${92 * neck} -124,${138 * neck} C-84,${160 * neck} -40,${158 * neck} -6,${150 * neck} C${14},${104 * neck} 34,${56 * neck} 42,4 Z`} fill={CREAMY} />
        <path d={`M-30,${40 * neck} C-40,${80 * neck} -60,${110 * neck} -80,${138 * neck}`} stroke="#d8c070" strokeWidth={6} fill="none" opacity={0.6} />
      </>}
      <ellipse cx={-10} cy={-8} rx={62} ry={58} fill={CREAMY} />
      <path d="M-66,-20 C-60,-60 -20,-74 20,-66" stroke="#fff6cf" strokeWidth={7} fill="none" opacity={0.9} />
      {/* black face patch + eye */}
      <ellipse cx={6} cy={2} rx={30} ry={22} fill={INK} />
      {bl ? <path d="M-6,2 Q6,8 18,2" stroke={CREAMY} strokeWidth={4} fill="none" />
        : <><circle cx={6} cy={2} r={10} fill={male ? '#e0412c' : '#f4f6f2'} /><circle cx={7} cy={2} r={5} fill="#0a0a0a" /><circle cx={4} cy={-1} r={2.2} fill="#fff" /></>}
      {/* the big curved beak (upper), then the casque "helmet" fused on top of it */}
      <path d="M22,-18 C92,-50 196,-44 270,44 C206,2 124,-6 30,8 Z" fill={`url(#bk${u})`} />
      <path d="M22,-18 C92,-50 196,-44 270,44" stroke="#fff6c0" strokeWidth={5} fill="none" />
      <path d="M12,-28 C22,-70 50,-88 92,-90 C130,-86 160,-88 184,-96 C198,-101 208,-108 216,-118 C224,-94 218,-58 198,-28 C150,-42 80,-46 22,-12 Z" fill={`url(#cq${u})`} />
      <path d="M22,-60 C40,-84 70,-90 92,-90 C130,-86 160,-88 184,-96 C198,-101 208,-108 216,-118" stroke="#fff3b0" strokeWidth={6} fill="none" opacity={0.9} />
      <path d="M216,-118 C224,-94 218,-58 198,-28" stroke={male ? INK : '#c87a1a'} strokeWidth={male ? 8 : 4} fill="none" />
      {male && <path d="M14,-30 C20,-56 34,-74 52,-84" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />}
      {glow > 0 && <path d="M12,-28 C22,-70 50,-88 92,-90 C130,-86 160,-88 184,-96 C198,-101 208,-108 216,-118 C224,-94 218,-58 198,-28 C150,-42 80,-46 22,-12 Z" fill="#fff6a0" opacity={glow * 0.5} style={{filter: 'blur(8px)'}} />}
      <g transform={`rotate(${open * 16} 30 12)`}>
        <path d="M30,8 C124,-2 206,16 270,44 C196,34 116,30 28,28 Z" fill={BEAK_D} />
      </g>
      <path d="M30,8 C124,-2 206,16 270,44" stroke="#7a4a10" strokeWidth={3} fill="none" opacity={0.6} />
      {fig && <g transform={`translate(${262 - open * 8} ${48 + open * 18})`}>
        <circle r={22} fill="#7a2a5a" /><circle cx={-6} cy={-7} r={6} fill="#c86a9e" /><rect x={-3} y={-30} width={6} height={10} fill="#4a6a2a" />
      </g>}
    </g>
  );
};

// Whole bird. Body centre at (0,0), facing right. flap = undefined -> perched; a number -> flying (wing angle phase).
export const Hornbill: React.FC<{x: number; y: number; s?: number; t: number; male?: boolean; flap?: number; flip?: boolean; open?: number; fig?: boolean; rim?: boolean; rot?: number}> =
  ({x, y, s = 1, t, male, flap, flip, open = 0, fig, rim = true, rot = 0}) => {
  const flying = flap !== undefined;
  const breathe = flying ? 0 : Math.sin(t * 0.09) * 3;
  // wing tilted back 35 degrees, mirrored up/down through the stroke (keeps the white trailing edge at the back)
  const beat = (lag: number) => (flying ? Math.cos(flap! - lag) : 0);
  const wy = (v: number) => (Math.abs(v) < 0.12 ? Math.sign(v || 1) * 0.12 : v);
  const Wing: React.FC<{far?: boolean}> = ({far}) => (
    <g transform={`translate(20 -30) rotate(-35) scale(1 ${wy(beat(far ? 0.5 : 0)) * (far ? 0.85 : 1)})`} opacity={far ? 0.8 : 1}>
      <path d="M-70,0 C-96,-140 -70,-270 -6,-372 C40,-340 86,-228 96,-122 C100,-60 86,-20 64,0 Z" fill={far ? '#0a0a0c' : INK} />
      <path d="M-70,0 C-96,-140 -70,-270 -6,-372 L18,-340 C-40,-250 -52,-140 -40,0 Z" fill="#f4f1e6" />
      <path d="M-46,-70 C-10,-92 50,-92 90,-70" stroke="#e8d470" strokeWidth={16} fill="none" />
      {[0, 1, 2, 3].map(i => <path key={i} d={`M${-10 + i * 18},${-350 + i * 26} l18,-26`} stroke={INK} strokeWidth={10} strokeLinecap="round" />)}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
      {flying && <Wing far />}
      {/* tail: white with a black band */}
      <path d={`M-120,0 L-390,${flying ? 0 : -24} C-410,${flying ? 30 : 6} -410,${flying ? 60 : 46} -390,${flying ? 80 : 70} L-120,48 Z`} fill="#f4f1e6" />
      <polygon points={`-280,${flying ? 4 : -14} -236,${flying ? 4 : -10} -236,${flying ? 70 : 62} -280,${flying ? 74 : 64}`} fill={INK} />
      {/* body */}
      <ellipse cx={0} cy={20 + breathe} rx={155} ry={86 + breathe} fill={INK} />
      {rim && <path d={`M-120,${-30 + breathe} C-40,${-74 + breathe} 80,${-70 + breathe} 140,${-20 + breathe}`} stroke="#ffd98a" strokeWidth={7} fill="none" opacity={0.75} />}
      {!flying && <>
        <path d="M-140,-16 C-60,-82 64,-72 116,-30 C76,44 -40,64 -176,44 Z" fill="#1d1d22" />
        <path d="M-170,34 C-64,60 40,46 96,12 L106,-4 C44,32 -60,44 -172,18 Z" fill="#f4f1e6" />
        <path d="M-116,-36 C-36,-76 46,-66 100,-36" stroke="#e8d470" strokeWidth={14} fill="none" />
        <path d="M10,98 l-12,22 M10,98 l10,24 M54,98 l-10,22 M54,98 l14,22" stroke="#6b6b6b" strokeWidth={8} strokeLinecap="round" />
      </>}
      {/* neck + head */}
      <g transform={`translate(${flying ? 205 : 150} ${flying ? -60 : -150 + breathe})`}><HornbillHead t={t} male={male} open={open} fig={fig} neck={flying ? 0.75 : 1} /></g>
      {flying && <Wing />}
    </g>
  );
};

// ---------------------------------------------------------------- tree trunk with the nest hole
// Hole centre (hx, hy). seal 0..1 closes the entrance with plaster from both sides down to a thin slit.
const slitW = (seal: number) => interpolate(seal, [0, 1], [190, 16], clamp);
const Trunk: React.FC<{x: number; w: number; hx: number; hy: number; seal: number; t: number; inside?: React.ReactNode; holeR?: number}> = ({x, w, hx, hy, seal, t, inside, holeR = 1}) => {
  const rx = 95 * holeR, ry = 125 * holeR, sw = slitW(seal) * holeR;
  const id = React.useId().replace(/:/g, '');
  return (
    <g>
      <defs>
        <linearGradient id={`tr${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={BARK_D} /><stop offset="0.55" stopColor={BARK} /><stop offset="0.9" stopColor={BARK_L} /><stop offset="1" stopColor="#ffcf8a" />
        </linearGradient>
        <clipPath id={`hole${id}`}><ellipse cx={hx} cy={hy} rx={rx} ry={ry} /></clipPath>
      </defs>
      <path d={`M${x},-40 L${x + w},-40 L${x + w + 30},1960 L${x - 40},1960 Z`} fill={`url(#tr${id})`} />
      {/* bark grooves, moss, a fern */}
      {Array.from({length: 9}).map((_, i) => (
        <path key={i} d={`M${x + 30 + i * (w / 9)},-40 C${x + 10 + i * (w / 9)},500 ${x + 50 + i * (w / 9)},1200 ${x + 20 + i * (w / 9)},1960`} stroke={BARK_D} strokeWidth={5} fill="none" opacity={0.5} />
      ))}
      {[[0.22, hy + 380], [0.7, hy - 420]].map(([k, y], i) => <ellipse key={i} cx={x + w * k} cy={y} rx={34} ry={20} fill={BARK_D} stroke={BARK_L} strokeWidth={4} opacity={0.8} />)}
      {[x + w * 0.12, x + w * 0.88].map((vx, i) => (
        <g key={i}>
          <path d={`M${vx},-40 C${vx + 40},300 ${vx - 30},700 ${vx + 10 + Math.sin(t * 0.05 + i) * 10},${1000 + i * 200}`} stroke="#3f7a32" strokeWidth={9} fill="none" />
          {Array.from({length: 8}).map((_, j) => {
            const yy = 80 + j * (110 + i * 20);
            return <ellipse key={j} cx={vx + (j % 2 ? 22 : -22) + Math.sin(yy * 0.01) * 20} cy={yy} rx={26} ry={12} fill={j % 2 ? '#5aa046' : '#3f7a32'} transform={`rotate(${j % 2 ? 30 : -30} ${vx} ${yy})`} />;
          })}
        </g>
      ))}
      {/* the hole */}
      <ellipse cx={hx} cy={hy} rx={rx + 22} ry={ry + 22} fill={BARK_D} />
      <ellipse cx={hx} cy={hy} rx={rx} ry={ry} fill="#140a05" />
      <g clipPath={`url(#hole${id})`}>
        {inside}
        {seal > 0 && <>
          <rect x={hx - rx - 5} y={hy - ry - 5} width={rx - sw / 2 + 5} height={ry * 2 + 10} fill={PLASTER} />
          <rect x={hx + sw / 2} y={hy - ry - 5} width={rx - sw / 2 + 5} height={ry * 2 + 10} fill={PLASTER} />
          {Array.from({length: 16}).map((_, i) => {
            const side = i % 2 ? 1 : -1;
            const px = hx + side * (sw / 2 + 10 + random(`pd${i}`) * (rx - sw / 2));
            return <circle key={i} cx={px} cy={hy - ry + random(`pe${i}`) * ry * 2} r={8 + random(`pf${i}`) * 10} fill={PLASTER_L} opacity={0.6} />;
          })}
          <rect x={hx - sw / 2 - 6} y={hy - ry} width={6} height={ry * 2} fill="#4a3018" opacity={0.7} />
          <rect x={hx + sw / 2} y={hy - ry} width={6} height={ry * 2} fill="#4a3018" opacity={0.7} />
        </>}
      </g>
      <ellipse cx={hx} cy={hy} rx={rx + 10} ry={ry + 10} fill="none" stroke={BARK_L} strokeWidth={8} opacity={0.6} />
    </g>
  );
};

// ---------------------------------------------------------------- 1. hook: the mother plasters herself in (big, bright)
export const HbHook: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const seal = interpolate(p, [0, 0.9], [0.2, 0.9], clamp);
  const dab = Math.max(0, Math.sin(f * 0.55)) * (p < 0.6 ? 1 : 0);
  const inn = interpolate(p, [0.6, 0.82], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)}); // she squeezes inside
  const hx = 360, hy = 1020;
  return (
    <AbsoluteFill>
      <Forest t={f + 60} sunX={860} sunY={430} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Trunk x={40} w={560} hx={hx} hy={hy} seal={seal} t={f} holeR={1.15}
          inside={<g opacity={inn}><circle cx={hx + 4} cy={hy - 30} r={14} fill="#f4f6f2" /><circle cx={hx + 5} cy={hy - 30} r={7} fill="#000" /></g>} />
        {/* a branch stub under the hole */}
        <path d="M520,1330 C640,1320 820,1340 1120,1300 L1120,1350 C820,1390 640,1370 520,1380 Z" fill={BARK} />
        <path d="M520,1330 C640,1320 820,1340 1120,1300" stroke={BARK_L} strokeWidth={6} fill="none" />
        {/* the mother: big, facing the hole, dabbing plaster onto its rim */}
        <g opacity={1 - inn} transform={`translate(${-inn * 260} ${-inn * 60})`}>
          <g transform={`translate(${760} ${1230 + dab * 8}) rotate(${-6 + dab * 7}) scale(${1.45 * (1 - inn * 0.35)})`}>
            <Hornbill x={0} y={0} s={1} t={f} flip />
          </g>
        </g>
        {/* plaster crumbs flying off the beak */}
        {Array.from({length: 10}).map((_, i) => {
          const k = ((f * 0.9 + i * 9) % 26) / 26;
          return <circle key={i} cx={hx + 80 - k * 60 + i * 5} cy={hy + 60 + k * k * 260} r={7} fill={PLASTER_L} opacity={(1 - k) * (1 - inn)} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2. who: a great hornbill flies across the hills
export const HbWho: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const x = interpolate(p, [0, 0.55], [1350, 660], {...clamp, easing: Easing.out(Easing.cubic)});
  const y = 1080 + Math.sin(f * 0.12) * 24;
  const tag = spring({frame: f - Math.round(dur * 0.45), fps, config: {damping: 13}});
  return (
    <AbsoluteFill>
      <Forest t={f + 200} sunX={260} sunY={520} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Hornbill x={x} y={y} s={1.25} t={f} flap={f * 0.32} flip rot={-4} />
        {/* the helmet callout */}
        <g opacity={tag}>
          <circle cx={x - 390} cy={y - 170} r={100 * tag} fill="none" stroke={GOLD} strokeWidth={7} strokeDasharray="18 12" transform={`rotate(${f * 2} ${x - 390} ${y - 170})`} />
          <line x1={x - 390} y1={y - 70} x2={x - 390} y2={1350} stroke={GOLD} strokeWidth={5} />
          <Label x={Math.max(390, x - 390)} y={1420} text="Peela Helmet" size={54} color={GOLD} font={TITLE_FONT} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. she climbs in and builds the wall (cut-away view)
const Cavity: React.FC<{f: number; children?: React.ReactNode; light?: number}> = ({f, children, light = 0.5}) => {
  const u = React.useId().replace(/:/g, '');
  return (
  <g>
    {/* cut-away of the trunk: inner wood rings around a cosy cavity */}
    <rect x={120} y={-40} width={840} height={2000} fill={BARK} />
    {Array.from({length: 6}).map((_, i) => <rect key={i} x={150 + i * 8} y={-40} width={780 - i * 16} height={2000} fill="none" stroke={BARK_L} strokeWidth={3} opacity={0.25} />)}
    <path d="M250,760 C250,640 330,600 470,600 C640,600 760,640 760,780 L760,1460 C760,1540 660,1560 500,1560 C340,1560 250,1540 250,1460 Z" fill="#2a160a" />
    <path d="M250,1400 C340,1450 660,1450 760,1400 L760,1460 C760,1540 660,1560 500,1560 C340,1560 250,1540 250,1460 Z" fill="#4a2c16" />
    <radialGradient id={`cavl${u}`} cx="0.85" cy="0.4" r="0.7"><stop offset="0" stopColor="#ffcf7a" stopOpacity={light} /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient>
    <rect x={250} y={600} width={510} height={960} fill={`url(#cavl${u})`} />
    {children}
  </g>
  );
};
export const HbSeal: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const enter = interpolate(p, [0, 0.35], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const seal = interpolate(p, [0.38, 0.95], [0, 1], clamp);
  const sw = interpolate(seal, [0, 1], [260, 24], clamp);
  const dab = Math.max(0, Math.sin(f * 0.6)) * (seal > 0 && seal < 1 ? 1 : 0);
  return (
    <AbsoluteFill>
      <Forest t={f + 400} dim={0.25} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Cavity f={f}>
          {/* the entrance on the right wall, being walled up */}
          <rect x={740} y={900} width={240} height={340} fill="#bfe8d0" />
          <rect x={740} y={900} width={240} height={(340 - sw) / 2} fill={PLASTER} />
          <rect x={740} y={900 + (340 + sw) / 2} width={240} height={(340 - sw) / 2} fill={PLASTER} />
          {Array.from({length: 14}).map((_, i) => (
            <circle key={i} cx={760 + random(`sx${i}`) * 200} cy={i % 2 ? 900 + random(`sy${i}`) * (340 - sw) / 2 : 900 + (340 + sw) / 2 + random(`sy${i}`) * (340 - sw) / 2} r={9 + random(`sr${i}`) * 9} fill={PLASTER_L} opacity={seal > 0.02 ? 0.7 : 0} />
          ))}
          {/* she walks in from the right and turns to the door */}
          <g transform={`translate(${interpolate(enter, [0, 1], [1150, 470])} ${1300 + Math.sin(f * 0.3) * (1 - enter) * 8})`}>
            <Hornbill x={0} y={0} s={0.95} t={f} rim={false} />
          </g>
          {seal > 0 && <g transform={`translate(${600 + dab * 20} ${1040 + dab * 6})`}>
            <circle r={16} fill={PLASTER_L} opacity={0.9} />
          </g>}
        </Cavity>
        <Label x={460} y={1440} text="Apni Beet Se Deewar" size={50} color={GOLD} op={interpolate(p, [0.45, 0.55], [0, 1], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. only a thin slit is left (extreme close-up)
export const HbSlit: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const zoom = interpolate(p, [0, 1], [1, 1.25], {...clamp, easing: Easing.out(Easing.quad)});
  const peek = interpolate(p, [0.2, 0.45], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #9a6a3e 0%, #5b3a22 55%, #2a1608 100%)'}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(540 1060) scale(${zoom}) translate(-540 -1060)`}>
          {/* plaster wall, lumpy */}
          <ellipse cx={540} cy={1060} rx={420} ry={520} fill={PLASTER} />
          {Array.from({length: 40}).map((_, i) => (
            <circle key={i} cx={180 + random(`wx${i}`) * 720} cy={600 + random(`wy${i}`) * 900} r={14 + random(`wr${i}`) * 22} fill={i % 3 ? PLASTER_L : '#5e4126'} opacity={0.55} />
          ))}
          <ellipse cx={540} cy={1060} rx={420} ry={520} fill="none" stroke={BARK_D} strokeWidth={40} />
          {/* the slit */}
          <rect x={524} y={760} width={32} height={600} rx={16} fill="#0a0503" />
          {/* her eye in the slit, and the beak tip poking out */}
          <g opacity={peek}>
            <circle cx={540} cy={930} r={13} fill="#f4f6f2" /><circle cx={541} cy={930} r={6.5} fill="#000" /><circle cx={537} cy={926} r={2.5} fill="#fff" />
            <path d={`M530,1040 L550,1040 L${546 + peek * 4},${1040 + 60 * peek} L534,${1040 + 60 * peek} Z`} fill={BEAK} />
          </g>
        </g>
        {/* measuring arrows */}
        <g opacity={interpolate(p, [0.35, 0.5], [0, 1], clamp)}>
          <path d="M430,1440 L510,1440 M650,1440 L570,1440" stroke={GOLD} strokeWidth={6} />
          <polygon points="510,1428 530,1440 510,1452" fill={GOLD} /><polygon points="570,1428 550,1440 570,1452" fill={GOLD} />
          <Label x={540} y={1360} text="Bas Itni Si" size={50} color={GOLD} font={TITLE_FONT} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. re-hook: inside, all her feathers fall out
const Feather: React.FC<{x: number; y: number; rot: number; s: number; white?: boolean}> = ({x, y, rot, s, white}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0,-70 C26,-40 26,30 0,70 C-26,30 -26,-40 0,-70 Z" fill={white ? '#f4f1e6' : '#1d1d22'} stroke={white ? '#cfc8b4' : '#3a3a44'} strokeWidth={3} />
    <line x1={0} y1={-70} x2={0} y2={86} stroke={white ? '#b8ae96' : '#55555f'} strokeWidth={4} />
  </g>
);
export const HbMoult: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const fall = interpolate(p, [0.05, 0.8], [0, 1], clamp);
  const ban = spring({frame: f - Math.round(dur * 0.55), fps, config: {damping: 10}});
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: '#1a0d05'}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Cavity f={f} light={0.9}>
          {/* a beam of light through the slit */}
          <polygon points="760,1020 760,1060 300,1500 260,1360" fill="#ffd98a" opacity={0.22 + 0.06 * Math.sin(f * 0.2)} />
          <rect x={748} y={900} width={20} height={340} fill="#ffe7b0" opacity={0.9} />
          <g transform={`translate(500 1330) scale(${1 - fall * 0.06})`}>
            <Hornbill x={0} y={0} s={0.95} t={f} rim={false} />
            {/* her wing looks thin and patchy as the feathers go */}
            <path d="M-140,-16 C-60,-82 64,-72 116,-30 C76,44 -40,64 -176,44 Z" fill="#4a2c16" opacity={fall * 0.55} />
          </g>
          {Array.from({length: 16}).map((_, i) => {
            const start = random(`fs${i}`) * 0.6;
            const k = Math.max(0, (fall - start) / (1 - start));
            const x = 300 + random(`fx${i}`) * 420 + Math.sin(f * 0.08 + i) * 40;
            const y = 1180 + k * 330 - (1 - k) * 60;
            return k > 0 && <Feather key={i} x={x} y={y} rot={random(`fr${i}`) * 180 + f * (i % 2 ? 1.5 : -1.5)} s={0.8} white={i % 3 === 0} />;
          })}
        </Cavity>
        {/* "no flying" badge */}
        <g transform={`translate(540 860) scale(${ban})`}>
          <circle r={110} fill="rgba(20,10,5,0.75)" stroke="#e8402e" strokeWidth={14} />
          <path d="M-60,20 C-30,-40 30,-60 70,-30 C30,-30 0,-10 -20,30 Z" fill={CREAM} />
          <line x1={-78} y1={-78} x2={78} y2={78} stroke="#e8402e" strokeWidth={16} strokeLinecap="round" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. papa's delivery: fruit after fruit, all day
export const HbPapa: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const cycle = 40; // frames per delivery
  const k = (f % cycle) / cycle;
  const n = Math.floor(f / cycle) + 1;
  // the male lands, leans in to the slit, and passes a fig, then hops back
  const lean = k < 0.5 ? interpolate(k, [0.15, 0.45], [0, 1], clamp) : interpolate(k, [0.6, 0.9], [1, 0], clamp);
  const hasFig = k < 0.5;
  const sunA = interpolate(p, [0, 1], [-0.9, 0.9]);
  const hx = 360, hy = 1080;
  return (
    <AbsoluteFill>
      <Forest t={f + 600} warm={p > 0.6 ? 1 : 0} sunX={540 + Math.sin(sunA) * 360} sunY={640 - Math.cos(sunA) * 120} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Trunk x={90} w={480} hx={hx} hy={hy} seal={1} t={f}
          inside={<g><circle cx={hx} cy={hy - 40} r={12} fill="#f4f6f2" /><circle cx={hx} cy={hy - 40} r={6} fill="#000" /></g>} />
        {/* her beak tip comes out to take the fig */}
        <path d={`M${hx - 8},${hy + 10} L${hx + 8},${hy + 10} L${hx + 4},${hy + 10 + 50 * lean} L${hx - 4},${hy + 10 + 50 * lean} Z`} fill={BEAK} />
        {/* papa (red eye) clinging to the bark beside the slit */}
        <g transform={`translate(${720 - lean * 70} ${1220 - lean * 20})`}>
          <Hornbill x={0} y={0} s={1.05} t={f} male flip open={hasFig ? 0 : 0.4} fig={hasFig} rot={-10 + lean * 6} />
        </g>
        {/* fruit counter */}
        <g transform="translate(800 880)">
          <circle r={64} fill="rgba(20,10,5,0.7)" stroke={GOLD} strokeWidth={6} />
          <circle cx={-14} cy={-6} r={26} fill="#7a2a5a" /><circle cx={-20} cy={-13} r={7} fill="#c86a9e" />
          <text x={34} y={22} fontSize={56} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill={CREAM}>{n}</text>
        </g>
        <Label x={490} y={1440} text="Subah Se Shaam Tak" size={50} color={GOLD} op={interpolate(p, [0.25, 0.4], [0, 1], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7. payoff: the wall keeps out the snake and the monkey
const Snake: React.FC<{t: number; head: [number, number]; back: number; len?: number}> = ({t, head, back, len = 520}) => {
  const [hx, hy] = head;
  const pts = Array.from({length: 14}).map((_, i) => {
    const u = i / 13;
    return `${hx - 30 * Math.sin(u * 9 - t * 0.2) * (1 - u * 0.3) - back * 40},${hy + u * len}`;
  });
  return (
    <g>
      <path d={`M${pts.join(' L')}`} stroke="#4f7a2a" strokeWidth={46} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${pts.join(' L')}`} stroke="#9cc45a" strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray="20 26" opacity={0.7} />
      <g transform={`translate(${hx - back * 40} ${hy}) rotate(${-90 + back * 30})`}>
        <ellipse cx={14} rx={42} ry={30} fill="#4f7a2a" />
        <circle cx={26} cy={-12} r={7} fill="#f5e06a" /><circle cx={28} cy={-12} r={3} fill="#111" />
        <path d={`M54,0 l${18 + Math.sin(t * 0.8) * 8},-6 M54,0 l${18 + Math.sin(t * 0.8) * 8},6`} stroke="#e8402e" strokeWidth={4} />
      </g>
    </g>
  );
};
const Monkey: React.FC<{x: number; y: number; reach: number; t: number}> = ({x, y, reach, t}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M40,120 C80,180 60,260 120,300" stroke="#7a5a3a" strokeWidth={16} fill="none" strokeLinecap="round" />
    <ellipse cx={0} cy={60} rx={80} ry={100} fill="#8a6a46" />
    <ellipse cx={0} cy={80} rx={46} ry={66} fill="#c4a37a" />
    <circle cx={-10} cy={-60} r={62} fill="#8a6a46" />
    <ellipse cx={-22} cy={-50} rx={40} ry={36} fill="#e8a998" />
    <circle cx={-36} cy={-62} r={7} fill="#1a1a1a" /><circle cx={-6} cy={-62} r={7} fill="#1a1a1a" />
    <path d="M-34,-34 Q-22,-26 -10,-34" stroke="#6a3a30" strokeWidth={4} fill="none" />
    {/* the reaching arm */}
    <g transform={`rotate(${-60 + reach * 25 + Math.sin(t * 0.3) * 4} -40 20)`}>
      <path d="M-40,20 L-210,20" stroke="#8a6a46" strokeWidth={30} strokeLinecap="round" />
      <circle cx={-218} cy={20} r={22} fill="#e8a998" />
    </g>
  </g>
);
export const HbWhy: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const climb = interpolate(p, [0, 0.45], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const bonk = interpolate(p, [0.45, 0.55], [0, 1], clamp);
  const shield = spring({frame: f - Math.round(dur * 0.45), fps, config: {damping: 9}});
  const hx = 540, hy = 1000;
  return (
    <AbsoluteFill>
      <Forest t={f + 800} warm={1} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <Trunk x={300} w={480} hx={hx} hy={hy} seal={1} t={f} />
        {/* the snake slides up the trunk, hits the wall and backs off */}
        <Snake t={f} head={[hx - 40, interpolate(climb, [0, 1], [1700, hy + 150])]} back={bonk} />
        {/* the monkey reaches for the slit from the branch */}
        <rect x={720} y={1180} width={360} height={40} rx={20} fill={BARK} />
        <Monkey x={900} y={1060} reach={climb - bonk * 0.8} t={f} />
        {/* shield glow on the wall */}
        <g opacity={shield}>
          <ellipse cx={hx} cy={hy} rx={150 * shield} ry={190 * shield} fill="none" stroke={TEAL} strokeWidth={10} opacity={0.9} />
          <ellipse cx={hx} cy={hy} rx={170 * shield} ry={210 * shield} fill={TEAL} opacity={0.12} />
          <circle cx={hx - 150} cy={hy + 230} r={44} fill="#e8402e" /><path d={`M${hx - 170},${hy + 210} l40,40 M${hx - 130},${hy + 210} l-40,40`} stroke="#fff" strokeWidth={9} strokeLinecap="round" />
          <circle cx={hx + 190} cy={hy - 160} r={44} fill="#e8402e" /><path d={`M${hx + 170},${hy - 180} l40,40 M${hx + 210},${hy - 180} l-40,40`} stroke="#fff" strokeWidth={9} strokeLinecap="round" />
        </g>
        <Label x={290} y={1460} text="Saanp" size={50} color={GOLD} op={shield} />
        <Label x={790} y={1460} text="Bandar" size={50} color={GOLD} op={shield} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 8. outro: maa or papa? (split face-off)
export const HbOutro: React.FC<V> = ({f, fps}) => {
  const inL = spring({frame: f - 2, fps, config: {damping: 12}});
  const inR = spring({frame: f - 8, fps, config: {damping: 12}});
  const vs = spring({frame: f - 14, fps, config: {damping: 8}});
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="hbLo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2d7a5a" /><stop offset="1" stopColor="#123826" /></linearGradient>
          <linearGradient id="hbRo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d88a3a" /><stop offset="1" stopColor="#5a2a10" /></linearGradient>
        </defs>
        <polygon points={`0,0 600,0 480,${H} 0,${H}`} fill="url(#hbLo)" />
        <polygon points={`600,0 ${W},0 ${W},${H} 480,${H}`} fill="url(#hbRo)" />
        <polygon points={`588,0 612,0 492,${H} 468,${H}`} fill={CREAM} />
        {/* left: maa in the walled hole */}
        <g transform={`translate(${(1 - inL) * -500} 0)`}>
          <ellipse cx={300} cy={1060} rx={150} ry={190} fill={PLASTER} />
          {Array.from({length: 10}).map((_, i) => <circle key={i} cx={190 + random(`ox${i}`) * 220} cy={900 + random(`oy${i}`) * 320} r={16} fill={PLASTER_L} opacity={0.6} />)}
          <rect x={290} y={940} width={22} height={240} rx={11} fill="#0a0503" />
          <circle cx={301} cy={1010} r={10} fill="#f4f6f2" /><circle cx={301} cy={1010} r={5} fill="#000" />
          <Label x={300} y={1340} text="Maa" size={64} color={CREAM} font={TITLE_FONT} />
        </g>
        {/* right: papa with a fig */}
        <g transform={`translate(${(1 - inR) * 500} 0)`}>
          <g transform="translate(730 1060) scale(0.8)"><HornbillHead t={f} male fig /></g>
          <Label x={780} y={1340} text="Papa" size={64} color={CREAM} font={TITLE_FONT} />
        </g>
        <g transform={`translate(540 860) scale(${vs})`}>
          <circle r={86} fill="#141414" stroke={CREAM} strokeWidth={8} />
          <text y={30} fontSize={86} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill={CREAM}>VS</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const HORNBILL_VISUALS: Record<string, React.FC<V>> = {
  hb_hook: HbHook, hb_who: HbWho, hb_seal: HbSeal, hb_slit: HbSlit, hb_moult: HbMoult, hb_papa: HbPapa, hb_why: HbWhy, hb_outro: HbOutro,
};
