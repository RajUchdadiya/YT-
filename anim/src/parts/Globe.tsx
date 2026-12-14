import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring} from 'remotion';
import {Scene} from '../types';
import {CREAM, GOLD, SAFE_W, TITLE_FONT, fitSize} from './Text';

// "Where in the world": a 3D globe turns to the story's place, zooms in through its gold ring and drops a pin.
// The recurring map anchor idea from the reference Short (2026-12-10); three visual beats in one scene
// (turn -> zoom -> pin), so the picture keeps changing every ~1.5 s.
// Topic scene: "visual": "globe", "map": {"lat": 26.1, "lon": 94.5, "label": "Nagaland, India", "zoom": 3.2}
// Continents are low-poly [lon, lat] outlines (flat-vector style, not survey accuracy).
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const D = Math.PI / 180;

const LAND: [number, number][][] = [
  // North America
  [[-168, 66], [-162, 70], [-156, 71], [-140, 70], [-128, 70], [-115, 68], [-95, 72], [-85, 70], [-80, 63], [-90, 58], [-82, 52], [-78, 57], [-77, 62], [-70, 60], [-64, 60], [-56, 52], [-60, 47], [-66, 44], [-70, 42], [-74, 40], [-76, 35], [-81, 31], [-80, 25], [-82, 27], [-84, 30], [-90, 29], [-94, 29], [-97, 26], [-97, 21], [-94, 18], [-90, 21], [-87, 21], [-88, 16], [-83, 15], [-83, 10], [-80, 8], [-78, 8], [-83, 8], [-86, 11], [-92, 14], [-96, 16], [-105, 20], [-106, 23], [-109, 26], [-112, 29], [-114, 31.5], [-113, 29], [-110, 23.5], [-112, 25], [-115, 28], [-117, 32], [-121, 35], [-124, 40], [-124, 46], [-123, 49], [-130, 55], [-136, 58], [-145, 60], [-152, 59], [-158, 57], [-165, 55], [-160, 59], [-165, 62], [-166, 64]],
  // Greenland
  [[-73, 78], [-60, 82], [-30, 83], [-20, 80], [-20, 72], [-25, 69], [-40, 65], [-43, 60], [-50, 64], [-55, 70], [-60, 76]],
  // South America
  [[-77, 8], [-72, 12], [-63, 11], [-60, 8], [-52, 5], [-50, 0], [-44, -2], [-35, -5], [-35, -9], [-39, -15], [-41, -22], [-48, -26], [-53, -34], [-58, -38], [-62, -40], [-65, -45], [-68, -50], [-69, -55], [-73, -53], [-75, -45], [-73, -37], [-71, -30], [-70, -18], [-76, -14], [-81, -6], [-80, -1], [-78, 2]],
  // Eurasia
  [[-9, 43], [-9, 37], [-6, 36], [-2, 37], [0, 39], [3, 42], [7, 43], [10, 44], [12, 42], [16, 38], [17, 39], [18, 40], [14, 42], [12, 45], [14, 45], [19, 42], [22, 38], [24, 38], [23, 40], [26, 40], [28, 41], [26, 37], [30, 36], [36, 36], [35, 33], [34, 31], [35, 28], [39, 22], [43, 13], [45, 13], [52, 16], [58, 21], [59, 23], [56, 26], [52, 24], [50, 26], [48, 30], [50, 30], [56, 27], [58, 25], [62, 25], [67, 25], [70, 21], [73, 17], [74, 13], [77, 8], [80, 10], [80, 15], [83, 18], [87, 21], [90, 22], [92, 21], [94, 16], [98, 16], [98, 8], [100, 3], [103, 1], [104, 2], [103, 5], [101, 7], [100, 13], [103, 11], [105, 9], [107, 11], [109, 12], [108, 16], [106, 19], [108, 21], [111, 21], [115, 22], [120, 24], [122, 30], [121, 32], [120, 35], [122, 37], [119, 38], [121, 40], [125, 40], [126, 37], [126, 35], [129, 35], [129, 38], [128, 40], [130, 42], [133, 43], [138, 46], [141, 49], [140, 53], [137, 54], [142, 59], [155, 59], [156, 51], [160, 54], [163, 57], [160, 61], [170, 60], [178, 63], [180, 65], [180, 69], [170, 70], [160, 70], [150, 72], [140, 72], [130, 72], [120, 73], [113, 74], [105, 77], [95, 76], [80, 73], [70, 73], [60, 69], [50, 68], [44, 66], [40, 68], [33, 70], [25, 71], [16, 69], [10, 63], [5, 62], [5, 58], [8, 58], [11, 59], [10, 57], [8, 55], [9, 54], [5, 53], [3, 51], [2, 51], [-2, 49], [-5, 48], [-1, 46], [-2, 44]],
  // Africa
  [[-17, 21], [-16, 28], [-10, 30], [-6, 36], [0, 36], [10, 37], [11, 33], [20, 31], [25, 32], [32, 31], [34, 28], [37, 22], [39, 15], [43, 12], [51, 12], [51, 10], [48, 5], [42, -1], [40, -5], [39, -10], [41, -15], [35, -24], [33, -26], [32, -29], [28, -33], [20, -35], [18, -33], [18, -28], [15, -27], [12, -18], [14, -10], [12, -6], [9, -1], [10, 4], [6, 4], [2, 6], [-4, 5], [-8, 4], [-13, 8], [-16, 12], [-17, 15]],
  [[44, -25], [47, -25], [50, -15], [49, -12], [44, -17]], // Madagascar
  [[-5, 50], [1, 51], [2, 53], [0, 54], [-2, 56], [-2, 58], [-5, 58], [-6, 56], [-5, 54], [-3, 54], [-5, 52]], // Great Britain
  [[-10, 52], [-6, 52], [-6, 55], [-8, 55], [-10, 54]], // Ireland
  [[-24, 65], [-18, 66], [-14, 65], [-19, 63], [-23, 64]], // Iceland
  [[80, 10], [82, 8], [81, 6], [80, 7]], // Sri Lanka
  [[130, 31], [131, 34], [135, 34], [140, 35], [141, 38], [142, 40], [140, 41], [139, 38], [137, 37], [133, 35], [130, 33]], // Japan
  [[140, 42], [145, 43], [143, 45], [141, 45]], // Hokkaido
  [[120, 18], [122, 18], [124, 13], [126, 8], [125, 6], [122, 7], [123, 10], [121, 13]], // Philippines
  [[109, 1], [110, -2], [114, -4], [117, -1], [119, 1], [117, 5], [116, 7], [113, 3]], // Borneo
  [[95, 5], [98, 4], [104, -2], [106, -6], [102, -4], [96, 2]], // Sumatra
  [[105, -6], [109, -7], [114, -7], [114, -8], [106, -7]], // Java
  [[131, -1], [135, -3], [138, -2], [144, -4], [148, -8], [146, -9], [141, -9], [138, -8], [135, -4], [132, -3]], // New Guinea
  [[114, -22], [114, -27], [115, -34], [118, -35], [124, -34], [129, -32], [134, -32], [138, -35], [140, -38], [146, -39], [150, -37], [153, -31], [153, -25], [149, -21], [146, -19], [145, -15], [142, -11], [141, -17], [136, -12], [132, -11], [129, -15], [125, -14], [122, -18], [118, -20]], // Australia
  [[145, -41], [148, -41], [147, -43]], // Tasmania
  [[172, -34], [175, -37], [178, -38], [175, -41], [173, -41], [174, -39]], // New Zealand N
  [[172, -41], [174, -42], [171, -44], [169, -46], [167, -46], [168, -44]], // New Zealand S
  [[-85, 22], [-80, 23], [-74, 20], [-78, 20]], // Cuba
];

// Densify each edge (max 2 degrees) so the outlines bend with the sphere.
const DENSE = LAND.map(poly => poly.flatMap(([a, b], i) => {
  const [c, d] = poly[(i + 1) % poly.length];
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(c - a), Math.abs(d - b)) / 2));
  return Array.from({length: n}, (_, k) => [a + (c - a) * k / n, b + (d - b) * k / n] as [number, number]);
}));

// Orthographic view coordinates: x right, y up, z towards the viewer (z < 0 = far side).
const view = (lon: number, lat: number, lon0: number, lat0: number) => {
  const l = (lon - lon0) * D, p = lat * D, p0 = lat0 * D;
  return [Math.cos(p) * Math.sin(l), Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l),
    Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l)];
};

// Polygon clipped to the visible hemisphere: hidden runs are replaced by an arc along the globe's rim.
const landPath = (poly: [number, number][], lon0: number, lat0: number, R: number, cx: number, cy: number) => {
  const v = poly.map(([lo, la]) => view(lo, la, lon0, lat0));
  const first = v.findIndex(q => q[2] >= 0);
  if (first < 0) return '';
  const pts: [number, number][] = [];
  let exit = 0;
  const rim = (a: number[], b: number[]) => { // point where edge a->b crosses the rim
    const t = a[2] / (a[2] - b[2]);
    const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, n = Math.hypot(x, y) || 1;
    return Math.atan2(y / n, x / n);
  };
  for (let k = 0; k <= v.length; k++) {
    const i = (first + k) % v.length, a = v[(first + k - 1 + v.length) % v.length], b = v[i];
    if (k > 0 && a[2] >= 0 && b[2] < 0) exit = rim(a, b);
    if (k > 0 && a[2] < 0 && b[2] >= 0) {
      const enter = rim(a, b);
      let d = enter - exit;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      for (let s = 0; s <= 12; s++) { const ang = exit + d * s / 12; pts.push([Math.cos(ang), Math.sin(ang)]); }
    }
    if (b[2] >= 0 && k < v.length) pts.push([b[0], b[1]]);
  }
  return 'M' + pts.map(([x, y]) => `${(cx + R * x).toFixed(1)},${(cy - R * y).toFixed(1)}`).join('L') + 'Z';
};

const lineView = (pts: [number, number][], lon0: number, lat0: number, R: number, cx: number, cy: number) => {
  let d = '', pen = false;
  for (const [lo, la] of pts) {
    const [x, y, z] = view(lo, la, lon0, lat0);
    if (z < 0) { pen = false; continue; }
    d += `${pen ? 'L' : 'M'}${(cx + R * x).toFixed(1)},${(cy - R * y).toFixed(1)}`;
    pen = true;
  }
  return d;
};
const GRID: [number, number][][] = [
  ...[-60, -30, 0, 30, 60].map(la => Array.from({length: 73}, (_, i) => [-180 + i * 5, la] as [number, number])),
  ...Array.from({length: 12}, (_, k) => Array.from({length: 37}, (_, i) => [-180 + k * 30, -90 + i * 5] as [number, number])),
];

export const Globe: React.FC<V> = ({f, dur, sc, fps}) => {
  const m = sc.map || {lat: 20, lon: 78};
  const p = f / Math.max(1, dur);
  const ease = Easing.inOut(Easing.cubic);
  const turn = interpolate(p, [0, 0.45], [0, 1], {...clamp, easing: ease});
  const lon0 = m.lon - 75 * (1 - turn), lat0 = m.lat * turn;
  const zoom = interpolate(p, [0.36, 0.78], [1, m.zoom ?? 3.2], {...clamp, easing: ease});
  const cx = 540, cy = 1010, R0 = 340, R = R0 * zoom;
  const pinAt = Math.round(dur * 0.56);
  const drop = spring({frame: f - pinAt, fps, config: {damping: 9, mass: 0.6}});
  const labelOp = interpolate(f, [pinAt + 6, pinAt + 16], [0, 1], clamp);
  const lsize = m.label ? fitSize(m.label, 54, SAFE_W - 90, '800', 30) : 54;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 52%, #263a5e 0%, #121a33 45%, #070914 100%)'}}>
      <svg width={1080} height={1920}>
        <defs>
          <radialGradient id="ocean" cx="0.42" cy="0.38" r="0.75">
            <stop offset="0" stopColor="#3f88b5" />
            <stop offset="0.65" stopColor="#1d4e78" />
            <stop offset="1" stopColor="#0f2c4a" />
          </radialGradient>
          <radialGradient id="shade" cx="0.35" cy="0.3" r="0.85">
            <stop offset="0.55" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.45} />
          </radialGradient>
          <clipPath id="disc"><circle cx={cx} cy={cy} r={R} /></clipPath>
        </defs>
        {/* atmosphere glow + gold medallion ring (it grows past the screen as we zoom in) */}
        <circle cx={cx} cy={cy} r={R + 40} fill="#7fd3ff" opacity={0.14} />
        <circle cx={cx} cy={cy} r={R + 22} fill="none" stroke="#c9983c" strokeWidth={6 * Math.sqrt(zoom)} opacity={0.9} />
        <circle cx={cx} cy={cy} r={R + 40} fill="none" stroke="#c9983c" strokeWidth={2 * Math.sqrt(zoom)} opacity={0.7} />
        <g transform={`rotate(${f * 0.15} ${cx} ${cy})`} opacity={0.75}>
          {Array.from({length: 72}).map((_, i) => {
            const a = i * 5 * D, r1 = R + 26, r2 = R + (i % 6 ? 34 : 40);
            return <line key={i} x1={cx + Math.cos(a) * r1} y1={cy + Math.sin(a) * r1} x2={cx + Math.cos(a) * r2} y2={cy + Math.sin(a) * r2} stroke="#e8c272" strokeWidth={i % 6 ? 2 : 4} />;
          })}
        </g>
        <circle cx={cx} cy={cy} r={R} fill="url(#ocean)" />
        <g clipPath="url(#disc)">
          {GRID.map((g, i) => <path key={`g${i}`} d={lineView(g, lon0, lat0, R, cx, cy)} stroke="#9fd0f0" strokeWidth={1.5} fill="none" opacity={0.22} />)}
          {DENSE.map((poly, i) => <path key={i} d={landPath(poly, lon0, lat0, R, cx, cy)} fill="#d9c592" stroke="#fff0c4" strokeWidth={2.5} strokeLinejoin="round" />)}
          <circle cx={cx} cy={cy} r={R} fill="url(#shade)" />
        </g>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="#bfe6ff" strokeWidth={3} opacity={0.55} />
        {/* pin on the place (the place sits at the centre once the globe has turned) */}
        {f >= pinAt && (
          <g>
            {[0, 1].map(k => {
              const q = ((f - pinAt) / fps * 0.9 + k * 0.5) % 1;
              return <circle key={k} cx={cx} cy={cy} r={20 + q * 110} fill="none" stroke={GOLD} strokeWidth={5} opacity={(1 - q) * 0.8} />;
            })}
            <g transform={`translate(${cx} ${cy - 260 * (1 - drop)}) scale(${0.6 + 0.4 * drop})`}>
              <ellipse cx={0} cy={4} rx={20} ry={7} fill="#000" opacity={0.35} />
              <path d="M0,0 C-10,-26 -38,-44 -38,-78 A38,38 0 1 1 38,-78 C38,-44 10,-26 0,0 Z" fill={GOLD} stroke="#3a1d0b" strokeWidth={5} />
              <circle cx={0} cy={-78} r={14} fill={CREAM} />
            </g>
          </g>
        )}
      </svg>
      {/* zoomed in, the land sits behind the title: a dark band keeps the title readable (like Footage.tsx) */}
      <AbsoluteFill style={{opacity: interpolate(zoom, [1, 1.8], [0, 1], clamp),
        background: 'linear-gradient(180deg, rgba(5,8,20,0.8) 0%, rgba(5,8,20,0.7) 25%, rgba(5,8,20,0.45) 36%, rgba(0,0,0,0) 48%)'}} />
      {m.label && (
        <AbsoluteFill style={{top: cy + 70, height: 'auto', alignItems: 'center', opacity: labelOp}}>
          <div style={{
            background: 'rgba(22,11,4,0.86)', border: '3px solid #c9983c', borderRadius: 18, padding: '2px 26px 4px',
            fontFamily: TITLE_FONT, fontWeight: 800, fontSize: lsize, lineHeight: 1.6, color: CREAM, whiteSpace: 'nowrap',
            maxWidth: SAFE_W, transform: `translateY(${(1 - labelOp) * 20}px)`, boxShadow: '0 8px 20px rgba(0,0,0,0.6)',
          }}>{m.label}</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
