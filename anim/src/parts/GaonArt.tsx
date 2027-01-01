import React from 'react';
import {random} from 'remotion';

// "Gaon" storybook look (2026-12-30): lit 2D art for the Dadi + Gopu + Chutki animal mysteries (Shorts and long episodes).
// Differences from the flat bright look: thin coloured outlines, a shaded side and a moonlit edge on every shape (Cel),
// layered hair, detailed eyes, and full backgrounds (sky, far trees, tiled mud house, leaf-by-leaf tree, foreground leaves).
// Original characters: Gopu = teal zigzag sweater + red muffler, Chutki = two hair buns + mustard frock, Dadi = maroon saree + round glasses.
export type Pt = [number, number];
export const LINE = '#2a1830', RIM = '#a9dcff';
export const uid = () => React.useId().replace(/:/g, '');
const T = (x: number, y: number, s = 1, r = 0) => `translate(${x} ${y}) rotate(${r}) scale(${s})`;
const R = (k: string) => random(k);

// ---------- one lit shape: shade on the side away from the light, base colour, inner details, light edge, outline ----------
export const Cel: React.FC<{d: string; base: string; shade: string; rim?: string; line?: string; lw?: number; dx?: number; dy?: number; rw?: number; children?: React.ReactNode}> =
  ({d, base, shade, rim = RIM, line = LINE, lw = 5, dx = 12, dy = -8, rw = 13, children}) => {
    const u = uid(), l = dx >= 0;
    return (
      <g strokeLinejoin="round" strokeLinecap="round">
        <defs><clipPath id={`c${u}`}><path d={d} /></clipPath>
          <linearGradient id={`r${u}`} x1={l ? 1 : 0} y1={0} x2={l ? 0.4 : 0.6} y2={0.55}><stop offset="0" stopColor={rim} stopOpacity={0.95} /><stop offset="0.55" stopColor={rim} stopOpacity={0.4} /><stop offset="1" stopColor={rim} stopOpacity={0} /></linearGradient></defs>
        <path d={d} fill={shade} />
        <g clipPath={`url(#c${u})`}><path d={d} fill={base} transform={`translate(${dx} ${dy})`} />{children}{rim !== 'none' && <path d={d} fill="none" stroke={`url(#r${u})`} strokeWidth={rw} />}</g>
        <path d={d} fill="none" stroke={line} strokeWidth={lw} />
      </g>
    );
  };

// ---------- leaves: many small leaf shapes merged into one path per tone ----------
const leaf = (x: number, y: number, l: number, a: number) => {
  const c = Math.cos(a), s = Math.sin(a), p = (u: number, v: number) => `${(x + u * c - v * s).toFixed(1)},${(y + u * s + v * c).toFixed(1)}`;
  return `M${p(0, 0)} Q${p(l * 0.45, -l * 0.34)} ${p(l, 0)} Q${p(l * 0.45, l * 0.34)} ${p(0, 0)}Z`;
};
export const leaves = (k: string, cx: number, cy: number, rx: number, ry: number, n: number, l: number, edge = 0) => Array.from({length: n}, (_, i) => {
  const a = R(`${k}a${i}`) * Math.PI * 2, r = edge + (1 - edge) * Math.sqrt(R(`${k}r${i}`)), x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
  return leaf(x, y, l * (0.7 + R(`${k}l${i}`) * 0.6), Math.atan2(y - cy + ry * 0.5, x - cx) + (R(`${k}t${i}`) - 0.5) * 1.5);
}).join('');
export type Tones = [string, string, string, string];
export const NIGHT_LEAF: Tones = ['#0d3340', '#17574f', '#2b8a5e', '#7fd08a'], DAWN_LEAF: Tones = ['#3f5a24', '#5f8a2c', '#8fb93a', '#e6e36a'];
export const Foliage: React.FC<{k: string; list: [number, number, number, number][]; tones?: Tones; l?: number; dens?: number}> = React.memo(({k, list, tones = NIGHT_LEAF, l = 46, dens = 1}) => (
  <g>
    {list.map(([x, y, rx, ry], i) => <g key={`d${i}`}><ellipse cx={x} cy={y} rx={rx * 0.93} ry={ry * 0.93} fill={tones[0]} /><path d={leaves(`${k}d${i}`, x, y, rx, ry, Math.round(rx * ry / 420 * dens), l, 0.7)} fill={tones[0]} /></g>)}
    {list.map(([x, y, rx, ry], i) => <g key={`m${i}`}>
      <path d={leaves(`${k}m${i}`, x + rx * 0.05, y - ry * 0.08, rx * 0.92, ry * 0.88, Math.round(rx * ry / 330 * dens), l * 0.95)} fill={tones[1]} />
      <path d={leaves(`${k}h${i}`, x + rx * 0.2, y - ry * 0.26, rx * 0.72, ry * 0.62, Math.round(rx * ry / 560 * dens), l * 0.86)} fill={tones[2]} />
      <path d={leaves(`${k}t${i}`, x + rx * 0.36, y - ry * 0.5, rx * 0.5, ry * 0.36, Math.round(rx * ry / 1900 * dens), l * 0.72)} fill={tones[3]} />
    </g>)}
  </g>
));
export const Guava: React.FC<{x: number; y: number; s?: number; r?: number; bite?: boolean}> = ({x, y, s = 1, r = 0, bite}) => (
  <g transform={T(x, y, s, r)}>
    <Cel d={bite ? 'M-6,-30 C-34,-26 -40,2 -32,20 C-24,38 18,40 32,18 C36,10 36,2 34,-4 C24,2 12,-4 14,-14 C4,-14 -4,-22 -6,-30Z' : 'M0,-32 C26,-34 40,-8 35,12 C30,34 -28,36 -35,12 C-40,-8 -26,-34 0,-32Z'} base="#c9e05a" shade="#7fa638" lw={4} rw={9} dx={7} dy={-6}>
      <ellipse cx={12} cy={-10} rx={8} ry={5} fill="#f8ffd0" opacity={0.9} transform="rotate(30 12 -10)" /></Cel>
    {bite && <path d="M-6,-30 C-4,-22 4,-14 14,-14 C12,-4 24,2 34,-4 C24,14 -8,2 -6,-30Z" fill="#ff9aa2" stroke={LINE} strokeWidth={3.5} />}
    <path d="M-7,34 l3,7 l4,-6 l5,6 l3,-7" fill="#4c6a24" stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
  </g>
);

// ---------- backgrounds ----------
export const Moon: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => {
  const u = uid();
  return (
    <g>
      <defs><radialGradient id={`g${u}`}><stop offset="0" stopColor="#fdf6d2" stopOpacity={0.75} /><stop offset="0.3" stopColor="#bfe3ff" stopOpacity={0.35} /><stop offset="1" stopColor="#8cc8ff" stopOpacity={0} /></radialGradient>
        <radialGradient id={`m${u}`} cx="0.6" cy="0.35" r="0.8"><stop offset="0" stopColor="#fffdf0" /><stop offset="0.7" stopColor="#fbeebc" /><stop offset="1" stopColor="#e6cf90" /></radialGradient></defs>
      <circle cx={x} cy={y} r={r * 3.6} fill={`url(#g${u})`} /><circle cx={x} cy={y} r={r} fill={`url(#m${u})`} />
      {[[-0.35, -0.2, 0.2], [0.15, 0.3, 0.26], [-0.2, 0.5, 0.12], [0.4, -0.35, 0.13], [-0.55, 0.2, 0.1]].map(([a, b, c], i) => <ellipse key={i} cx={x + a * r} cy={y + b * r} rx={c * r} ry={c * r * 0.86} fill="#dcc588" opacity={0.42} />)}
    </g>
  );
};
export const NightSky: React.FC<{f: number; moon?: [number, number, number]; hz?: number; w?: number}> = ({f, moon, hz = 1330, w = 1080}) => {
  const u = uid();
  return (
    <g>
      <defs><linearGradient id={`s${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#101a56" /><stop offset="0.35" stopColor="#1d3f96" /><stop offset="0.62" stopColor="#2f79bd" /><stop offset="0.72" stopColor="#7fc0cf" /><stop offset="1" stopColor="#7fc0cf" /></linearGradient></defs>
      <rect width={1920} height={w > 1080 ? hz * 1.42 : 1920} fill={`url(#s${u})`} />
      {Array.from({length: Math.round(w / 12)}, (_, i) => <circle key={i} cx={R(`sx${i}`) * w} cy={R(`sy${i}`) * Math.min(1000, hz * 0.85)} r={1.4 + R(`sr${i}`) * 2.6} fill="#fff" opacity={0.35 + 0.55 * Math.abs(Math.sin(f * 0.04 + i * 1.9))} />)}
      {moon && <Moon x={moon[0]} y={moon[1]} r={moon[2]} />}
      {(w > 1080 ? [[260, 420, 1.1], [980, 300, 0.9], [1560, 470, 1.3]] : [[160, 820, 1.1], [900, 960, 0.9], [560, 1060, 1.3]]).map(([x, y, s], i) => <g key={i} transform={T(x + f * 0.12, y, s)} opacity={0.4}><path d="M-220,20 C-180,-20 -120,-14 -96,-26 C-60,-62 10,-56 34,-28 C70,-46 120,-30 130,-6 C170,-12 210,4 220,20 Z" fill="#b7dcf2" /></g>)}
      <FarTrees hz={hz} w={w} />
    </g>
  );
};
export const FarTrees: React.FC<{hz: number; w?: number; c?: [string, string, string]}> = React.memo(({hz, w = 1080, c = ['#4f94b4', '#2f6d8e', '#1f5066']}) => (
  <g>{c.map((col, k) => <g key={k} fill={col}>
    {Array.from({length: Math.ceil(w / 84)}, (_, i) => { const x = i * 92 - 20 + R(`fx${k}${i}`) * 50, h = (170 - k * 32) * (0.55 + R(`fh${k}${i}`) * 0.7), y = hz + k * 22; return <g key={i}><path d={leaves(`ft${k}${i}`, x, y - h * 0.55, 66 + h * 0.18, h * 0.55, 46, 26, 0.55)} /><ellipse cx={x} cy={y - h * 0.5} rx={60 + h * 0.15} ry={h * 0.5} /></g>; })}
    <rect x={-40} y={hz + k * 22 - 30} width={2000} height={90} /></g>)}
  </g>
));
export const Ground: React.FC<{y: number; w?: number; h?: number; c?: [string, string, string]; grass?: Tones; light?: string}> = React.memo(({y, w = 1080, h = 1900, c = ['#4f9a86', '#2c6d6a', '#143a4a'], grass = NIGHT_LEAF, light = '#bdeee0'}) => {
  const u = uid();
  const blades = (k: string, n: number, y0: number, y1: number, h: number) => Array.from({length: n}, (_, i) => { const x = R(`${k}x${i}`) * (w + 40) - 20, q = y0 + R(`${k}y${i}`) * (y1 - y0), g = h * (0.6 + R(`${k}h${i}`)) * (0.6 + 0.7 * (q - y0) / (y1 - y0 + 1)); return [-0.5, 0, 0.5].map(b => `M${(x + b * 16 - 4).toFixed(0)},${q.toFixed(0)} Q${(x + b * 22).toFixed(0)},${(q - g * 0.6).toFixed(0)} ${(x + b * 46).toFixed(0)},${(q - g).toFixed(0)} Q${(x + b * 28 + 5).toFixed(0)},${(q - g * 0.5).toFixed(0)} ${(x + b * 16 + 5).toFixed(0)},${q.toFixed(0)}Z`).join(''); }).join('');
  return (
    <g>
      <defs><linearGradient id={`g${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset="0.4" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></linearGradient>
        <radialGradient id={`l${u}`}><stop offset="0" stopColor={light} stopOpacity={0.6} /><stop offset="1" stopColor={light} stopOpacity={0} /></radialGradient></defs>
      <path d={`M-20,${y + 14} C240,${y - 16} 420,${y + 20} 640,${y} C820,${y - 14} 960,${y + 12} 1960,${y} V1960 H-20Z`} fill={`url(#g${u})`} />
      <ellipse cx={w * 0.574} cy={y + (h - y) * 0.45} rx={w * 0.52} ry={(h - y) * 0.31} fill={`url(#l${u})`} />
      <path d={blades('g1', Math.round(w / 18), y + 6, y + 60, 26)} fill={grass[2]} opacity={0.8} /><path d={blades('g2', Math.round(w / 18), y + 90 * (h > 1500 ? 1 : 0.5), h, 46)} fill={grass[1]} opacity={0.75} /><path d={blades('g3', Math.round(w / 41), y + 160 * (h > 1500 ? 1 : 0.5), h, 50)} fill={grass[2]} opacity={0.7} />
      {Array.from({length: 16}, (_, i) => <ellipse key={i} cx={R(`px${i}`) * w} cy={y + 60 + R(`py${i}`) * (h - 40 - y)} rx={8 + R(`pr${i}`) * 14} ry={5 + R(`pr${i}`) * 7} fill={light} opacity={0.3} />)}
    </g>
  );
});
// mud house with a tiled roof, painted border and warm light inside; about 520 wide, origin bottom centre
export const House: React.FC<{x: number; y: number; s?: number; night?: boolean}> = React.memo(({x, y, s = 1, night = true}) => {
  const u = uid(), tile = night ? ['#a4483c', '#8c3a3c', '#bb5a42', '#7a3240'] : ['#d9693c', '#c65832', '#e87f49', '#b44c30'];
  const glow = '#ffd36a';
  return (
    <g transform={T(x, y, s)} strokeLinejoin="round">
      <defs><linearGradient id={`w${u}`} x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stopColor={night ? '#a8674e' : '#e0a066'} /><stop offset="1" stopColor={night ? '#d79a6a' : '#f6c98c'} /></linearGradient>
        <radialGradient id={`h${u}`}><stop offset="0" stopColor={glow} stopOpacity={0.8} /><stop offset="1" stopColor="#ff9c3a" stopOpacity={0} /></radialGradient></defs>
      <path d="M-230,0 V-250 H230 V0Z" fill={`url(#w${u})`} stroke={LINE} strokeWidth={5} />
      <path d="M-230,-250 H230 V-205 Q0,-190 -230,-205Z" fill="#4a2440" opacity={0.45} />
      <path d="M-230,0 V-40 H230 V0Z" fill="#7c3f38" opacity={0.75} />
      <path d={Array.from({length: 22}, (_, i) => `M${-222 + i * 21},-46 l10,-16 l10,16`).join('')} fill="none" stroke="#fff3dc" strokeWidth={4} opacity={0.85} />
      <path d={Array.from({length: 9}, (_, i) => `M${-200 + R(`k${i}`) * 400},${-190 + R(`q${i}`) * 110} l14,8 l8,-4`).join('')} fill="none" stroke="#6e3a34" strokeWidth={3} opacity={0.5} />
      {/* door */}
      <path d="M-40,0 V-150 Q10,-182 60,-150 V0Z" fill={glow} stroke={LINE} strokeWidth={6} /><path d="M-40,0 V-150 Q-20,-164 -4,-167 V0Z" fill="#6d3a2a" stroke={LINE} strokeWidth={5} /><path d="M-32,-20 V-140 M-18,-14 V-150" stroke="#4a2420" strokeWidth={4} />
      {/* window */}
      <rect x={-184} y={-168} width={96} height={80} fill={glow} stroke={LINE} strokeWidth={6} /><path d="M-160,-168 V-88 M-136,-168 V-88 M-112,-168 V-88 M-184,-128 H-88" stroke="#6d3a2a" strokeWidth={6} />
      <circle cx={-136} cy={-128} r={130} fill={`url(#h${u})`} opacity={0.7} /><circle cx={24} cy={-70} r={170} fill={`url(#h${u})`} opacity={0.6} />
      {/* roof: rows of half-round tiles */}
      <path d="M-290,-226 L-190,-400 H190 L290,-226Z" fill={tile[3]} stroke={LINE} strokeWidth={6} />
      {Array.from({length: 6}, (_, r) => { const t = r / 6, yy = -392 + r * 29, hw = 186 + t * 100, n = 15 + r; return Array.from({length: n}, (_, i) => { const w = hw * 2 / n, xx = -hw + i * w; return <path key={`${r}-${i}`} d={`M${xx},${yy} V${yy + 22} Q${xx + w / 2},${yy + 44} ${xx + w},${yy + 22} V${yy}Z`} fill={tile[Math.floor(R(`t${r}${i}`) * 3)]} stroke="#4a1e30" strokeWidth={2.4} />; }); })}
      <path d="M196,-396 L286,-236" stroke={night ? RIM : '#fff0b0'} strokeWidth={6} opacity={0.8} /><path d="M-196,-402 H196" stroke={night ? '#d98a78' : '#ffc28a'} strokeWidth={14} strokeLinecap="round" />
    </g>
  );
});
export const Matka: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={T(x, y, s)}><ellipse cx={0} cy={0} rx={62} ry={12} fill="#0a1c30" opacity={0.4} />
    <Cel d="M-30,-104 C-26,-92 -62,-84 -62,-46 C-62,-12 -36,0 0,0 C36,0 62,-12 62,-46 C62,-84 26,-92 30,-104Z" base="#d5703f" shade="#8f3f34"><path d="M-62,-54 q15,14 31,0 t31,0 t31,0 t31,0" stroke="#fff0d0" strokeWidth={5} fill="none" /></Cel>
    <ellipse cx={0} cy={-104} rx={36} ry={9} fill="#5e2628" stroke={LINE} strokeWidth={5} /></g>
);
// big blurred dark leaves close to the camera: frame the picture and give depth
export const NearLeaves: React.FC<{f: number; c?: string; top?: boolean; W?: number; H?: number}> = ({f, c = '#0a2338', top, W = 1080, H = 1920}) => {
  const w = Math.sin(f * 0.05) * 8;
  const fan = (x: number, y: number, r: number, k: string) => <path key={k} d={Array.from({length: 7}, (_, i) => leaf(x, y, r * (0.8 + R(`${k}${i}`) * 0.5), (-160 + i * 23) * Math.PI / 180)).join('')} />;
  return <g fill={c} style={{filter: 'blur(5px)'}} opacity={0.93}><g transform={`translate(${w} 0)`}>{fan(-10, H + 40, 240, 'n1')}{fan(W + 10, H + 50, 250, 'n2')}{fan(190, H + 65, 150, 'n3')}{fan(W - 200, H + 70, 160, 'n4')}</g>
    {top && <g transform={`translate(${-w} 0) scale(1 -1)`}>{fan(-20, 40, 260, 'n5')}{fan(1100, 40, 280, 'n6')}</g>}</g>;
};
export const Fireflies: React.FC<{f: number; n?: number; box?: [number, number, number, number]}> = ({f, n = 16, box: [X, Y, BW, BH] = [0, 1000, 1080, 780]}) => (
  <g>{Array.from({length: n}, (_, i) => { const x = X + R(`ax${i}`) * BW + Math.sin(f * 0.03 + i) * 36, y = Y + R(`ay${i}`) * BH + Math.cos(f * 0.04 + i * 2) * 26, o = 0.4 + 0.6 * Math.abs(Math.sin(f * 0.07 + i * 1.3)); return <g key={i} opacity={o}><circle cx={x} cy={y} r={15} fill="#eaff7a" opacity={0.22} /><circle cx={x} cy={y} r={4.5} fill="#fbffc4" /></g>; })}</g>
);

// ---------- people ----------
export type Feel = 'scared' | 'brave' | 'happy' | 'wow' | 'cross';
export type Hand = 'open' | 'fist' | 'point';
const SKIN = {base: '#f0b483', shade: '#c67a5c', deep: '#a4553f'};
const SK = SKIN;
const Eye2: React.FC<{x: number; y: number; d: 1 | -1; kx: number; feel: Feel; look: Pt; blink: number; iris: string}> = ({x, y, d, kx, feel, look, blink, iris}) => {
  const u = uid(), big = feel === 'scared' || feel === 'wow', sh = 'M-25,4 C-25,-22 -8,-34 4,-33 C20,-32 27,-14 25,6 C23,24 10,32 -2,31 C-16,30 -25,20 -25,4Z', ir = feel === 'scared' ? 0.74 : 1;
  if (feel === 'happy' || blink > 0.6) return <path transform={`translate(${x} ${y}) scale(${kx} 1)`} d={feel === 'happy' ? 'M-25,10 Q0,-26 25,10' : 'M-25,2 Q0,18 25,2'} fill="none" stroke={LINE} strokeWidth={8} strokeLinecap="round" />;
  return (
    <g transform={`translate(${x} ${y}) scale(${d * kx * (big ? 1.08 : 1)} ${big ? 1.1 : 0.96})`}>
      <defs><clipPath id={`e${u}`}><path d={sh} /></clipPath><linearGradient id={`i${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#25101a" /><stop offset="0.5" stopColor={iris} /><stop offset="1" stopColor="#f0a45c" /></linearGradient></defs>
      <path d={sh} fill="#fffdf8" />
      <g clipPath={`url(#e${u})`}>
        <g transform={`translate(${d * look[0] * 9} ${look[1] * 10})`}><ellipse rx={17 * ir} ry={21 * ir} fill={`url(#i${u})`} stroke="#25101a" strokeWidth={3} /><ellipse cy={-1} rx={8 * ir} ry={10 * ir} fill="#160810" /><ellipse cx={d * 6} cy={-9} rx={6.5} ry={7.5} fill="#fff" /><circle cx={-d * 6} cy={9} r={3.4} fill="#fff" opacity={0.85} /></g>
        <path d="M-30,-40 H30 V-14 Q0,-32 -30,-6Z" fill="#7a4a6a" opacity={0.32} />
      </g>
      <path d="M-29,4 C-28,-30 -9,-43 5,-41 C24,-39 34,-20 35,-6 L29,-9 C25,-23 16,-32 3,-32 C-10,-32 -21,-22 -23,-2Z" fill={LINE} /><path d="M-18,28 Q0,37 17,25" fill="none" stroke={SK.deep} strokeWidth={3} strokeLinecap="round" />
    </g>
  );
};
export type HeadP = {who: 'gopu' | 'chutki' | 'dadi' | 'man'; over?: React.ReactNode; pale?: boolean; turn?: number; pitch?: number; tilt?: number; feel?: Feel; look?: Pt; blink?: number; talk?: number; f?: number};
// head: origin = face centre, face about 190 wide. turn -1..1 (left/right), pitch -1..1 (up)
export const Head: React.FC<HeadP> = ({who, over, pale, turn = 0, pitch = 0, tilt = 0, feel = 'wow', look = [0, 0], blink: bk, talk = 0, f = 0}) => {
  const blink = bk ?? ((f + {gopu: 40, chutki: 70, dadi: 52, man: 88}[who]) % 104 < 4 ? 1 : 0);
  const u = uid(), old = who === 'dadi', man = who === 'man', SK = pale ? {base: '#f4f1fa', shade: '#b9aed0', deep: '#7d6c98'} : SKIN, fx = turn * 24, fy = -pitch * 15, sway = Math.sin(f * 0.09) * 2;
  const face = old || man ? 'M-92,-24 C-94,-112 94,-112 92,-24 C94,22 84,58 52,86 C26,106 -26,106 -52,86 C-84,58 -94,22 -92,-24Z' : `M-93,-20 C-94,-112 94,-112 93,-20 C94,26 74,60 ${40 + fx * 0.4},88 C${20 + fx * 0.5},101 ${-20 + fx * 0.5},101 ${-40 + fx * 0.4},88 C-74,60 -94,26 -93,-20Z`;
  const H = old ? {b: '#e6e2ee', s: '#a39ab8', h: '#ffffff', l: '#5d4d72'} : {b: '#3a2740', s: '#1f1328', h: '#7d86c4', l: '#170c1c'};
  const gopuHair = 'M-106,16 C-120,-30 -118,-78 -88,-110 L-104,-128 C-78,-128 -62,-130 -44,-136 L-42,-160 C-16,-144 18,-150 42,-138 L70,-150 C74,-134 86,-120 98,-100 L122,-96 C114,-70 120,-28 106,16 L95,-6 C94,-24 88,-38 80,-48 C78,-34 72,-22 64,-14 C62,-32 52,-46 42,-54 C40,-36 30,-20 16,-10 C16,-30 6,-46 -6,-54 C-10,-36 -20,-20 -34,-12 C-34,-30 -42,-42 -52,-50 C-56,-34 -66,-20 -78,-14 C-80,-24 -86,-30 -92,-30 C-94,-14 -98,0 -106,16Z';
  const chutHair = 'M-104,34 C-122,-20 -118,-78 -84,-110 C-50,-138 50,-138 84,-110 C118,-78 122,-20 104,34 C100,40 92,34 90,20 C92,-6 88,-26 80,-40 L70,-30 C66,-40 62,-46 58,-50 L46,-32 C40,-42 34,-48 28,-52 L12,-32 C6,-42 0,-48 -6,-52 L-22,-32 C-28,-42 -34,-48 -40,-50 L-54,-30 C-58,-38 -64,-44 -70,-46 C-86,-28 -92,-4 -90,20 C-92,34 -100,40 -104,34Z';
  const dadiHair = 'M-98,-6 C-112,-70 -78,-122 0,-122 C78,-122 112,-70 98,-6 C92,-34 70,-66 6,-88 L0,-98 L-6,-88 C-70,-66 -92,-34 -98,-6Z';
  const manHair = 'M-98,10 C-118,-70 -80,-126 0,-126 C80,-126 118,-70 98,10 L88,-22 C84,-58 60,-74 0,-76 C-60,-74 -84,-58 -88,-22Z';
  const hair = man ? manHair : who === 'gopu' ? gopuHair : who === 'chutki' ? chutHair : dadiHair, hs = `translate(${-turn * 5} ${-fy * 0.3})`;
  const eyeK = (d: number) => 1 - Math.max(0, d * turn) * 0.24, ex = (d: number) => d * 43 + fx, ey = 8 + fy, brow = {scared: [-16, 10], brave: [8, -6], happy: [-8, 0], wow: [-14, 2], cross: [12, -8]}[feel];
  const o = Math.max(talk, 0);
  return (
    <g transform={`rotate(${tilt})`} strokeLinecap="round" strokeLinejoin="round">
      {who === 'chutki' && [-1, 1].map(d => <g key={d} transform={`translate(${d * 82 - turn * 8} ${-112 + sway * d})`}>
        <Cel d="M-44,4 C-50,-26 -24,-50 2,-46 C32,-46 50,-20 44,8 C38,38 -36,40 -44,4Z" base={H.b} shade={H.s} line={H.l} rw={11}><path d="M-24,20 C-34,-10 -10,-32 12,-26 M-6,26 C-18,0 4,-18 22,-12 M10,28 C2,12 14,-2 28,2" stroke={H.h} strokeWidth={4} fill="none" opacity={0.7} /></Cel>
        <path d={`M${-d * 34},22 q${d * 26},22 ${d * 58},2`} stroke={LINE} strokeWidth={20} fill="none" /><path d={`M${-d * 34},22 q${d * 26},22 ${d * 58},2`} stroke="#ffb52e" strokeWidth={12} fill="none" /></g>)}
      {who === 'chutki' && <path d="M-104,20 C-116,66 -98,96 -80,100 L80,100 C98,96 116,66 104,20Z" fill={H.s} stroke={H.l} strokeWidth={5} />}
      {who === 'gopu' && <path d="M-104,0 C-108,50 -92,70 -78,78 L78,78 C92,70 108,50 104,0Z" fill={H.s} stroke={H.l} strokeWidth={5} />}
      {/* ears */}
      {!old && [-1, 1].map(d => <g key={d} transform={`translate(${d * 94 - turn * 14} ${22 + fy * -0.4}) scale(${d * (1 - Math.max(0, d * turn) * 0.7)} 1)`}><Cel d="M-10,-22 C10,-36 28,-18 22,4 C18,24 2,32 -10,22Z" base={SK.base} shade={SK.shade} lw={4.5} rw={8} dx={d * 6} dy={-4} /><path d="M2,-12 q12,4 6,20" stroke={SK.deep} strokeWidth={3.5} fill="none" /></g>)}
      <defs><clipPath id={`f${u}`}><path d={face} /></clipPath><radialGradient id={`b${u}`}><stop offset="0" stopColor="#ff6f5e" stopOpacity={0.6} /><stop offset="1" stopColor="#ff6f5e" stopOpacity={0} /></radialGradient></defs>
      <Cel d={face} base={SK.base} shade={SK.shade} dx={10} dy={-9} rw={12}>
        <path d={hair} transform={`translate(${-turn * 5 - 3} ${16 - fy * 0.3})`} fill={SK.shade} opacity={0.65} />
        {[-1, 1].map(d => <ellipse key={d} cx={ex(d) + d * 16} cy={48 + fy} rx={27} ry={18} fill={`url(#b${u})`} />)}
      </Cel>
      {old && <g stroke={SK.deep} strokeWidth={3.4} fill="none" opacity={0.75}><path d={`M${fx - 40},${-50 + fy} q40,-9 80,0 M${fx - 30},${-62 + fy} q30,-7 60,0 M${fx - 44},${52 + fy} q-12,14 -6,26 M${fx + 44},${52 + fy} q12,14 6,26 M${fx - 76},${20 + fy} l-10,6 M${fx + 76},${20 + fy} l10,6`} /></g>}
      {([-1, 1] as const).map(d => <Eye2 key={d} x={ex(d)} y={ey} d={d} kx={eyeK(d) * (old || man ? 0.82 : 1)} feel={feel} look={look} blink={blink} iris={who === 'chutki' ? '#7a4526' : '#5f3420'} />)}
      {[-1, 1].map(d => <path key={d} d={`M${ex(d) - d * 22 * eyeK(d)},${ey - 44 + brow[0]} Q${ex(d) + d * 4},${ey - 58 + (brow[0] + brow[1]) / 2} ${ex(d) + d * 28 * eyeK(d)},${ey - 42 + brow[1]}`} stroke={old ? '#8b81a0' : '#2a1626'} strokeWidth={old ? 8 : 9} fill="none" />)}
      {/* nose */}
      <path d={old ? `M${fx * 1.35 - 11},${36 + fy} q-7,14 6,16 q12,4 18,-3 q7,-6 0,-13` : `M${fx * 1.4 - 6},${40 + fy} q7,7 14,0`} stroke={SK.deep} strokeWidth={4.5} fill="none" /><ellipse cx={fx * 1.4 + 5} cy={32 + fy} rx={5} ry={4} fill="#ffe2c0" opacity={0.9} />
      {/* mouth */}
      <g transform={`translate(${fx * 1.15} ${68 + fy})`}>
        {o > 0.2 || feel === 'scared' || feel === 'wow' ? (() => { const w = feel === 'wow' ? 13 : 23, h = (feel === 'scared' ? 15 : 13) + o * 12; return <g><path d={`M${-w},-4 Q0,${-10} ${w},-4 Q${w * 0.9},${h} 0,${h} Q${-w * 0.9},${h} ${-w},-4Z`} fill="#6e1c2c" stroke={LINE} strokeWidth={4.5} /><path d={`M${-w * 0.72},-4 Q0,-8 ${w * 0.72},-4 L${w * 0.6},2 H${-w * 0.6}Z`} fill="#fff" /><ellipse cx={0} cy={h - 4} rx={w * 0.55} ry={5} fill="#f0707a" /></g>; })()
          : feel === 'happy' ? <path d="M-30,-8 Q0,-2 30,-8 Q22,22 0,22 Q-22,22 -30,-8Z" fill="#6e1c2c" stroke={LINE} strokeWidth={4.5} /> : feel === 'brave' ? <path d="M-18,0 Q4,12 24,-6" fill="none" stroke={LINE} strokeWidth={5} /> : <path d="M-20,8 Q0,-8 20,8" fill="none" stroke={LINE} strokeWidth={5} />}
      </g>
      {feel === 'scared' && <path d="M-74,-34 q-14,24 0,30 q14,-6 0,-30Z" transform={`translate(${turn * 10} ${f % 40 * 0.4})`} fill="#c8efff" stroke="#4a90c0" strokeWidth={3} />}
      <g transform={hs}><Cel d={hair} base={H.b} shade={H.s} line={H.l} rw={16} dx={8} dy={-10}>
        {!old && <path d="M-92,-70 L-74,-52 L-66,-78 L-44,-60 L-32,-88 L-8,-64 L6,-92 L28,-66 L44,-88 L62,-58 L74,-76 L92,-48 C98,-84 66,-112 0,-114 C-66,-112 -96,-96 -92,-70Z" fill={H.h} opacity={0.5} />}
        {old ? <path d="M-10,-104 C-60,-92 -84,-60 -92,-24 M-4,-112 C-70,-104 -96,-70 -100,-34 M10,-104 C60,-92 84,-60 92,-24 M4,-112 C70,-104 96,-70 100,-34" stroke={H.s} strokeWidth={4} fill="none" /> : <path d="M-60,-120 C-80,-96 -86,-70 -84,-44 M-24,-130 C-44,-104 -52,-80 -50,-58 M10,-130 C0,-110 -6,-86 -6,-62 M40,-126 C44,-104 46,-84 44,-62 M70,-112 C82,-92 84,-74 82,-56" stroke={H.l} strokeWidth={4} fill="none" opacity={0.8} />}
      </Cel></g>
      {old && <g><circle cx={fx * 1.1} cy={-34 + fy} r={7} fill="#e0202e" />
        {[-1, 1].map(d => <g key={d}><ellipse cx={ex(d)} cy={ey + 2} rx={39 * eyeK(d)} ry={40} fill="#cfeaff" fillOpacity={0.16} stroke="#7a4a1e" strokeWidth={6.5} /><path d={`M${ex(d) - 22},${ey - 18} q10,-14 24,-14`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.9} /></g>)}
        <path d={`M${ex(-1) + 38},${ey - 2} Q${fx},${ey - 14} ${ex(1) - 38 * eyeK(1)},${ey - 2} M${ex(-1) - 38},${ey - 6} L-94,-2 M${ex(1) + 38 * eyeK(1)},${ey - 6} L94,-2`} stroke="#7a4a1e" strokeWidth={6} fill="none" /></g>}
      {over}
    </g>
  );
};
// arm or leg: a thick bent line with outline, shaded side and light edge
export const Limb: React.FC<{p: [Pt, Pt, Pt]; w: number; base: string; shade: string}> = ({p: [a, b, c], w, base, shade}) => {
  const d = `M${a} Q${b} ${c}`;
  return <g fill="none" strokeLinecap="round"><path d={d} stroke={LINE} strokeWidth={w + 9} /><path d={d} stroke={base} strokeWidth={w} /><path d={d} stroke={shade} strokeWidth={w * 0.4} transform={`translate(${-w * 0.25} ${w * 0.17})`} /><path d={d} stroke={RIM} strokeWidth={4} transform={`translate(${w * 0.36} ${-w * 0.22})`} opacity={0.75} /></g>;
};
export const HandG: React.FC<{x: number; y: number; r?: number; kind?: Hand; s?: number}> = ({x, y, r = 0, kind = 'open', s = 1}) => {
  const fin: Pt[] = kind === 'open' ? [[-17, -36], [-6, -43], [7, -42], [18, -34]] : kind === 'point' ? [[-10, -50]] : [];
  return (
    <g transform={T(x, y, s, r)} strokeLinecap="round">
      <path d={fin.map(([a, b]) => `M${a * 0.55},-10 L${a},${b}`).join('')} stroke={LINE} strokeWidth={18} /><path d="M14,-2 L30,-14" stroke={LINE} strokeWidth={18} /><circle r={20} fill={LINE} />
      <path d={fin.map(([a, b]) => `M${a * 0.55},-10 L${a},${b}`).join('')} stroke={SK.base} strokeWidth={10.5} /><path d="M12,-2 L30,-14" stroke={SK.base} strokeWidth={10.5} /><circle r={16.5} fill={SK.base} /><path d="M-14,4 a16,16 0 0 0 22,10" stroke={SK.shade} strokeWidth={5} fill="none" />
      {kind !== 'open' && <path d="M-6,-14 q3,8 0,12 M4,-14 q3,8 0,12" stroke={SK.deep} strokeWidth={3} fill="none" />}
    </g>
  );
};
export type PersonP = HeadP & {x: number; y: number; s?: number; lean?: number; L?: Pt; Rr?: Pt; lh?: Hand; rh?: Hand; lr?: number; rr?: number; hold?: React.ReactNode; wear?: [string, string]; step?: number; back?: React.ReactNode; air?: boolean};
// full body, about 560 high (dadi 600); origin between the feet. L / Rr = hand positions (left / right on screen)
export const Person: React.FC<PersonP> = ({x, y, s = 1, lean = 0, L = [-104, -150], Rr = [104, -150], lh = 'open', rh = 'open', lr = 180, rr = 180, hold, wear, step = 0, back, air, ...h}) => {
  const f = h.f || 0, br = Math.sin(f * 0.13) * 2.5, w = h.who, old = w === 'dadi', man = w === 'man', SK = h.pale ? {base: '#f4f1fa', shade: '#b9aed0', deep: '#7d6c98'} : SKIN;
  const C = {gopu: ['#1fa39a', '#0f6670'], chutki: ['#4f7fe0', '#2f4b9e'], dadi: ['#a31f4a', '#651338'], man: ['#f4ead2', '#b9a58e']}[w].map((c, i) => wear?.[i] || c), sh = old || man ? 72 : 58, sy = old || man ? -318 : -276, aw = old || man ? 46 : 42;
  const arm = (d: 1 | -1, to: Pt): [Pt, Pt, Pt] => { const a: Pt = [d * sh, sy + 12]; return [a, [(a[0] + to[0]) / 2 + d * 34, (a[1] + to[1]) / 2 + 26], to]; };
  const hy = old || man ? -440 : -396;
  return (
    <g transform={T(x, y, s)} strokeLinejoin="round" strokeLinecap="round">
      {!air && <ellipse cx={0} cy={2} rx={old ? 150 : 120} ry={20} fill="#08182c" opacity={0.45} />}
      <g transform={`rotate(${lean})`}>{back}
        {old && h.pale && <Cel d="M-60,-590 L-110,-560 L-150,-580 L-140,-500 L-184,-470 L-146,-420 L-176,-350 L-130,-330 L-140,-250 L-80,-290 H80 L140,-250 L130,-330 L176,-350 L146,-420 L184,-470 L140,-500 L150,-580 L110,-560 L60,-590 L20,-566 L-20,-600Z" base="#cfc8dc" shade="#8f84aa"><path d="M-110,-540 C-140,-460 -130,-380 -120,-300 M110,-540 C140,-460 130,-380 120,-300 M-130,-480 L-150,-380 M130,-480 L150,-380" stroke="#fff" strokeWidth={6} fill="none" opacity={0.8} /></Cel>}
        {old && !h.pale && <Cel d="M-122,-452 C-132,-566 -66,-592 0,-592 C66,-592 132,-566 122,-452 C122,-380 104,-330 92,-300 L-92,-300 C-104,-330 -122,-380 -122,-452Z" base={C[0]} shade={C[1]} />}
        {/* legs / skirt */}
        {w === 'gopu' && [-1, 1].map(d => <g key={d} transform={`rotate(${d * step * 20} ${d * 28} -140)`}><Limb p={[[d * 28, -140], [d * 33, -80], [d * 34, -34]]} w={44} base="#7b5a44" shade="#4e3535" /><Cel d={`M${d * 34 - 30},-4 C${d * 34 - 34},-34 ${d * 34 + 24},-40 ${d * 34 + 34},-14 L${d * 34 + 34},0 H${d * 34 - 30}Z`} base="#f2f0ea" shade="#a9a3bb" lw={4.5} rw={8}><path d={`M${d * 34 - 32},-7 h70`} stroke="#d83a3a" strokeWidth={7} /></Cel></g>)}
        {w === 'chutki' && [-1, 1].map(d => <g key={d} transform={`rotate(${d * step * 20} ${d * 26} -120)`}><Limb p={[[d * 26, -120], [d * 28, -70], [d * 28, -28]]} w={32} base={SK.base} shade={SK.shade} /><path d={`M${d * 28 - 17},-46 h34 v22 h-34Z`} fill="#fff" stroke={LINE} strokeWidth={4} /><Cel d={`M${d * 28 - 26},-2 C${d * 28 - 32},-32 ${d * 28 + 28},-34 ${d * 28 + 32},-10 V0 H${d * 28 - 26}Z`} base="#c8324a" shade="#7e1c3a" lw={4.5} rw={8} /></g>)}
        {w === 'chutki' && <Cel d="M-50,-200 C-70,-150 -92,-110 -98,-84 Q0,-58 98,-84 C92,-110 70,-150 50,-200Z" base="#ffbe3d" shade="#cf7a28"><path d="M-30,-190 L-52,-76 M0,-190 V-68 M30,-190 L52,-76" stroke="#cf7a28" strokeWidth={6} /><path d="M-96,-98 Q0,-72 96,-98" stroke="#fff3d0" strokeWidth={8} fill="none" /></Cel>}
        {old && <>{[-1, 1].map(d => <path key={d} transform={`translate(${d * step * 22} ${-Math.max(0, d * step) * 14})`} d={`M${d * 34 - 24},0 q0,-20 24,-20 q26,0 26,20Z`} fill={SK.base} stroke={LINE} strokeWidth={4.5} />)}
          <Cel d="M-78,-236 C-104,-150 -118,-60 -122,-12 Q0,10 122,-12 C118,-60 104,-150 78,-236Z" base={C[0]} shade={C[1]}>
            <path d="M-122,-34 Q0,-12 122,-34 V20 H-122Z" fill="#f3b63a" /><path d={Array.from({length: 17}, (_, i) => `M${-114 + i * 14.4},-16 l7,-9 l7,9`).join('')} stroke="#8c1f2c" strokeWidth={3.4} fill="none" />
            <path d="M-10,-230 L-34,-30 M14,-230 L6,-24 M36,-226 L46,-28 M-50,-220 L-84,-40" stroke={C[1]} strokeWidth={6} fill="none" /></Cel></>}
        {man && <>{[-1, 1].map(d => <g key={d} transform={`rotate(${d * step * 20} ${d * 34} -150)`}><Limb p={[[d * 34, -150], [d * 38, -80], [d * 36, -26]]} w={44} base="#fbf6ea" shade="#bdb0c4" /><path d={`M${d * 36 - 28},2 C${d * 36 - 30},-24 ${d * 36 + 26},-26 ${d * 36 + 32},-6 V2Z`} fill="#8a4a2a" stroke={LINE} strokeWidth={4.5} /></g>)}
          <Cel d="M-80,-236 C-96,-170 -104,-120 -106,-86 Q0,-64 106,-86 C104,-120 96,-170 80,-236Z" base={C[0]} shade={C[1]}><path d="M-20,-230 L-30,-72 M30,-230 L42,-74" stroke={C[1]} strokeWidth={6} /></Cel></>}
        {/* torso */}
        <g transform={`translate(0 ${-br * 0.4})`}>
          <path d={`M-22,${sy - 34} H22 V${sy + 10} H-22Z`} fill={SK.shade} stroke={LINE} strokeWidth={5} />
          {man ? <Cel d="M-80,-336 C-40,-354 40,-354 80,-336 C96,-318 94,-266 86,-218 Q0,-200 -86,-218 C-94,-266 -96,-318 -80,-336Z" base={C[0]} shade={C[1]}><path d="M0,-350 V-250" stroke={C[1]} strokeWidth={6} /><path d="M0,-320 v1 M0,-290 v1 M0,-262 v1" stroke="#c98a2a" strokeWidth={10} /></Cel> : !old ? <Cel d="M-58,-292 C-32,-306 32,-306 58,-292 C74,-280 74,-190 66,-134 Q0,-116 -66,-134 C-74,-190 -74,-280 -58,-292Z" base={C[0]} shade={C[1]}>
            {w === 'gopu' ? <><path d="M-80,-216 l16,-18 l16,18 l16,-18 l16,18 l16,-18 l16,18 l16,-18 l16,18 l16,-18 l16,18" stroke="#fff0cf" strokeWidth={10} fill="none" /><path d="M-80,-192 l16,-18 l16,18 l16,-18 l16,18 l16,-18 l16,18 l16,-18 l16,18 l16,-18 l16,18" stroke="#ff8f3a" strokeWidth={7} fill="none" /><path d="M-74,-144 Q0,-126 74,-144" stroke={C[1]} strokeWidth={12} fill="none" /></>
              : <><path d="M-26,-310 L-10,-120 H10 L26,-310Z" fill="#ffbe3d" /><path d="M-26,-310 L-10,-120 M26,-310 L10,-120" stroke={LINE} strokeWidth={4} /><path d="M-74,-142 Q0,-124 74,-142" stroke={C[1]} strokeWidth={8} fill="none" /></>}
          </Cel> : <Cel d="M-78,-338 C-40,-356 40,-356 78,-338 C94,-318 90,-266 84,-222 Q0,-204 -84,-222 C-90,-266 -94,-318 -78,-338Z" base="#f3b63a" shade="#b86f26"><path d="M-90,-346 L70,-210 L-10,-196 L-100,-250Z" fill={C[0]} /><path d="M-70,-352 L92,-214" stroke="#ffe08a" strokeWidth={13} /><path d="M-90,-300 L10,-206 M-92,-270 L-30,-206" stroke={C[1]} strokeWidth={5} /></Cel>}
          {/* arms behind the head, in front of the body */}
          {([[-1, L, lh, lr], [1, Rr, rh, rr]] as [1 | -1, Pt, Hand, number][]).map(([d, to, k, ro]) => <g key={d}><Limb p={arm(d, to)} w={aw} base={old ? '#f3b63a' : C[0]} shade={old ? '#b86f26' : C[1]} />{old && <circle cx={to[0]} cy={to[1]} r={20} fill="#e0202e" stroke="#ffd35a" strokeWidth={6} />}<HandG x={to[0]} y={to[1]} r={ro} kind={k} s={old ? 1.05 : 1} /></g>)}
          {hold}
          <g transform={`translate(0 ${hy - br})`}><Head {...h} /></g>
          {w === 'gopu' && <><Cel d="M-60,-314 C-30,-290 34,-290 62,-314 C74,-300 72,-280 58,-272 C26,-254 -30,-254 -58,-272 C-72,-282 -74,-300 -60,-314Z" base="#e8434a" shade="#a01f3c" rw={9} /><Cel d="M24,-272 C38,-250 44,-224 40,-196 L10,-200 C14,-226 10,-250 0,-266Z" base="#e8434a" shade="#a01f3c" lw={4.5} rw={8}><path d="M8,-216 L44,-212" stroke="#ffd9a0" strokeWidth={7} /></Cel></>}
          {old && !h.pale && <path d="M-96,-520 C-124,-470 -122,-400 -100,-336 M96,-520 C124,-470 122,-400 100,-336" fill="none" stroke="#f3b63a" strokeWidth={11} />}
        </g>
      </g>
    </g>
  );
};
export const Torch: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
  <g transform={T(x, y, 1, r)}><Cel d="M-13,34 V-34 L-24,-56 V-74 H24 V-56 L13,-34 V34 Q0,42 -13,34Z" base="#d6dce8" shade="#7b84a6" lw={4.5} rw={8}><path d="M-14,-6 h28 M-14,4 h28 M-14,14 h28" stroke="#59608a" strokeWidth={4} /></Cel><ellipse cx={0} cy={-74} rx={24} ry={8} fill="#fff8c8" stroke={LINE} strokeWidth={4} /></g>
);
