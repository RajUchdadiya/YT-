import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, spring} from 'remotion';
import {Eye, ip, lerp} from '../parts/ElephantRig';
import {INK, Txt} from '../parts/RaccoonRig';
import {TITLE_FONT} from '../parts/Text';
import type {LongVisualProps} from './Long';
import {
  W, H, Stage, Ocean, Peelu, Bubbles, MarineSnow, Glow, Seafloor,
  SmallFish, CartoonBus, InfoPill, useBlink, at,
} from './SeaBase';

const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

// =========================================================================
// SECTION 0: HOOK (5 scenes)
// =========================================================================

// FRAME 0 HOOK: Bright sky, cutaway ocean, huge V-shaped trench, giant Mount Everest dropping right above it!
export const EverestDrop: React.FC<LongVisualProps> = ({f, dur, fps}) => {
  const dropP = interpolate(f, [Math.round(0.4 * fps), Math.round(dur * 0.85)], [0, 1], {...cl, easing: Easing.in(Easing.quad)});
  const evY = 478 + dropP * 250;
  const splashOp = interpolate(f, [Math.round(dur * 0.65), Math.round(dur * 0.82)], [0, 1], cl);
  return (
    <Stage>
      <defs>
        <linearGradient id="sky_hd" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2ca6ff" />
          <stop offset="1" stopColor="#bdf2ff" />
        </linearGradient>
        <linearGradient id="sea_hd" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#26b8ff" />
          <stop offset="0.32" stopColor="#0f6ebd" />
          <stop offset="0.68" stopColor="#072c59" />
          <stop offset="1" stopColor="#030a1c" />
        </linearGradient>
      </defs>
      {/* Bright sky */}
      <rect width={W} height={470} fill="url(#sky_hd)" />
      {/* Sun & fluffy clouds */}
      <circle cx={1590} cy={180} r={86} fill="#fff3a8" opacity={0.95} />
      <circle cx={1590} cy={180} r={126} fill="#fff3a8" opacity={0.22} />
      {[[250, 200, 1], [590, 270, 0.72], [1340, 250, 0.8]].map(([cx, cy, s], i) => (
        <g key={i} transform={`translate(${cx + Math.sin(f * 0.015 + i) * 18} ${cy}) scale(${s})`} fill="#ffffff" opacity={0.92}>
          <ellipse cx={0} cy={0} rx={78} ry={34} />
          <ellipse cx={-48} cy={10} rx={48} ry={28} />
          <ellipse cx={50} cy={12} rx={52} ry={26} />
        </g>
      ))}
      {/* Cutaway ocean */}
      <rect y={455} width={W} height={635} fill="url(#sea_hd)" />
      {/* Surface foam wave line */}
      <path d="M0,458 Q160,440 320,458 T640,458 T960,458 T1280,458 T1600,458 T1920,458" fill="none" stroke="#e8fbff" strokeWidth={10} />
      {/* Deep V-shaped Mariana Trench rock walls (clearly visible at frame 0, with ocean strip above cliffs!) */}
      <path
        d="M0,618 L430,625 L575,688 L715,850 L855,1035 L1065,1035 L1205,850 L1345,688 L1490,625 L1920,618 L1920,1090 L0,1090 Z"
        fill="#2c374b"
        stroke={INK}
        strokeWidth={10}
        strokeLinejoin="round"
      />
      <path d="M430,625 L575,688 L715,850 L855,1035 L735,1035 L580,840 L480,715 Z" fill="#1b2333" opacity={0.7} />
      <path d="M1490,625 L1345,688 L1205,850 L1065,1035 L1185,1035 L1340,840 L1440,715 Z" fill="#1b2333" opacity={0.7} />
      {/* Dark trench bottom glow */}
      <path d="M780,1035 Q960,1065 1140,1035 L1140,1080 L780,1080 Z" fill="#030a1c" />
      {/* Peelu floating cleanly in bright blue water on the left */}
      <Peelu x={285} y={536} s={0.44} f={f} light={false} bubbles />
      {/* Downward motion arrows beside Everest */}
      {[0, 1].map(side => {
        const ax = side ? 1310 : 610;
        const ay = 365 + (f * 2.2) % 85;
        return (
          <path
            key={side}
            d={`M${ax},${ay - 40} L${ax},${ay + 30} M${ax - 22},${ay + 8} L${ax},${ay + 34} L${ax + 22},${ay + 8}`}
            fill="none"
            stroke="#ffd23a"
            strokeWidth={12}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.95}
          />
        );
      })}
      {/* HUGE jagged Mount Everest (clear below top pill at frame 0!) */}
      <g transform={`translate(960 ${evY})`} stroke={INK} strokeWidth={10} strokeLinejoin="round">
        {/* Side shoulder ridges */}
        <path d="M-315,135 L-185,-58 L-85,15 L-20,135 Z" fill="#6b778a" />
        <path d="M25,135 L105,5 L205,-48 L325,135 Z" fill="#596578" />
        {/* Main Everest massif */}
        <path d="M-265,135 L-145,-65 L-72,-125 L0,-265 L68,-148 L138,-92 L275,135 Z" fill="#7c899e" />
        <path d="M0,-265 L68,-148 L138,-92 L275,135 L42,135 L14,-85 Z" fill="#546073" />
        {/* Crisp jagged snow cap */}
        <path
          d="M0,-265 L-72,-125 L-42,-104 L-18,-132 L14,-96 L48,-126 L68,-148 Z"
          fill="#ffffff"
        />
        <path d="M0,-265 L68,-148 L48,-126 L14,-96 Z" fill="#d9edff" stroke="none" />
        {/* Left & right mini snow shoulders */}
        <path d="M-185,-58 L-214,-14 L-188,-24 L-168,-8 L-152,-32 Z" fill="#ffffff" strokeWidth={6} />
        <path d="M205,-48 L182,-12 L206,-20 L226,-6 L236,-22 Z" fill="#e6f3ff" strokeWidth={6} />
        {/* Subtle rock crease lines */}
        <path d="M-145,-65 L-100,45 M138,-92 L108,35 M-20,-100 L-45,95" fill="none" stroke={INK} strokeWidth={5} opacity={0.35} strokeLinecap="round" />
      </g>
      {/* Water splash when Everest starts plunging */}
      {splashOp > 0.05 && (
        <g opacity={splashOp} stroke="#e9fcff" strokeWidth={8} fill="#b8f2ff">
          <path d="M640,460 Q580,350 530,390 Q610,430 670,465 Z" />
          <path d="M1280,460 Q1340,350 1390,390 Q1310,430 1250,465 Z" />
        </g>
      )}
      <InfoPill x={960} y={910} text="Mariana Trench" color="#7dffe6" size={34} />
    </Stage>
  );
};

// Everest sitting completely submerged inside the trench with a clear "2 Km" arrow above its peak
export const EverestSunk: React.FC<LongVisualProps> = ({f, fps}) => {
  const arrowK = interpolate(f, [Math.round(0.4 * fps), Math.round(1.1 * fps)], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  return (
    <Stage>
      <defs>
        <linearGradient id="sky_es" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2ca0f0" />
          <stop offset="1" stopColor="#9ee5ff" />
        </linearGradient>
        <linearGradient id="sea_es" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#26b8ff" />
          <stop offset="0.32" stopColor="#0f66b5" />
          <stop offset="0.72" stopColor="#06224a" />
          <stop offset="1" stopColor="#030a1c" />
        </linearGradient>
      </defs>
      <rect width={W} height={275} fill="url(#sky_es)" />
      <rect y={270} width={W} height={820} fill="url(#sea_es)" />
      <path d="M0,272 Q160,256 320,272 T640,272 T960,272 T1280,272 T1600,272 T1920,272" fill="none" stroke="#e8fbff" strokeWidth={10} />
      {/* Light rays */}
      <g opacity={0.18}>
        {[240, 620, 1080, 1460].map((x, i) => (
          <polygon key={i} points={`${x - 40},270 ${x + 50},270 ${x + 170},640 ${x - 70},640`} fill="#dff8ff" />
        ))}
      </g>
      {/* Trench walls */}
      <path
        d="M0,410 L420,425 L560,520 L680,760 L820,1040 L1100,1040 L1240,760 L1360,520 L1500,425 L1920,410 L1920,1090 L0,1090 Z"
        fill="#242e40"
        stroke={INK}
        strokeWidth={10}
      />
      {/* Submerged Mount Everest inside the trench */}
      <g transform="translate(960 800) scale(1.04)" stroke={INK} strokeWidth={9} strokeLinejoin="round">
        <path d="M-290,230 L-110,-105 L0,-255 L115,-95 L295,230 Z" fill="#4f647d" />
        <path d="M0,-255 L115,-95 L295,230 L35,230 L0,-110 Z" fill="#3a4c63" />
        <path d="M0,-255 L-72,-158 L-40,-130 L-16,-156 L18,-122 L52,-152 L82,-130 L115,-95 L56,-182 Z" fill="#a8d8f0" />
      </g>
      {/* Subtle bubbles rising from the submerged peak */}
      <Bubbles x={960} y={530} f={f} n={14} spread={220} rise={250} scale={0.9} />
      {/* Double-headed measurement arrow from peak (y=535) to surface (y=276) */}
      <g opacity={arrowK}>
        <line x1={960} y1={528} x2={960} y2={284} stroke="#ffd23a" strokeWidth={12} strokeLinecap="round" />
        <path d="M936,314 L960,282 L984,314" fill="none" stroke="#ffd23a" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M936,496 L960,528 L984,496" fill="none" stroke="#ffd23a" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        <line x1={875} y1={535} x2={1045} y2={535} stroke="#ffffff" strokeWidth={6} strokeDasharray="12 10" />
        <InfoPill x={1155} y={406} text="2 Km Paani!" color="#ffd23a" size={44} />
      </g>
      <InfoPill x={960} y={905} text="Mount Everest: 8,849 m" color="#a8e6ff" size={32} />
      <Peelu x={315} y={365} s={0.44} f={f} light lightLen={560} lightOp={0.18} />
    </Stage>
  );
};

// 16:9 Globe pointing to the Mariana Trench (lat 11.35, lon 142.2)
const LAND_16: [number, number][][] = [
  [[-168, 66], [-140, 70], [-115, 68], [-85, 70], [-60, 60], [-56, 52], [-74, 40], [-81, 25], [-97, 21], [-83, 8], [-92, 14], [-110, 24], [-124, 40], [-145, 60], [-166, 64]],
  [[-77, 8], [-60, 8], [-35, -5], [-41, -22], [-62, -40], [-73, -53], [-76, -14], [-80, 2]],
  [[-9, 43], [12, 42], [28, 41], [36, 36], [45, 13], [59, 23], [70, 21], [77, 8], [87, 21], [98, 16], [103, 1], [108, 16], [120, 24], [126, 35], [141, 49], [160, 61], [178, 63], [160, 70], [113, 74], [70, 73], [33, 70], [5, 62], [-2, 49]],
  [[-17, 21], [11, 33], [32, 31], [51, 12], [41, -15], [20, -35], [12, -6], [-8, 4], [-17, 15]],
  [[130, 31], [135, 34], [142, 40], [139, 38], [130, 33]],
  [[140, 42], [145, 43], [143, 45], [141, 45]],
  [[120, 18], [124, 13], [126, 8], [122, 7], [121, 13]],
  [[109, 1], [114, -4], [119, 1], [116, 7], [113, 3]],
  [[95, 5], [104, -2], [106, -6], [96, 2]],
  [[131, -1], [141, -3], [148, -8], [138, -8], [132, -3]],
  [[114, -22], [118, -35], [140, -38], [153, -25], [142, -11], [129, -15], [118, -20]],
  [[172, -34], [178, -38], [173, -41]],
  [[172, -41], [171, -44], [168, -44]],
];
const D_RAD = Math.PI / 180;
const DENSE_16 = LAND_16.map(poly => poly.flatMap(([a, b], i) => {
  const [c, d] = poly[(i + 1) % poly.length];
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(c - a), Math.abs(d - b)) / 3));
  return Array.from({length: n}, (_, k) => [a + (c - a) * k / n, b + (d - b) * k / n] as [number, number]);
}));
const viewG = (lon: number, lat: number, lon0: number, lat0: number) => {
  const l = (lon - lon0) * D_RAD, p = lat * D_RAD, p0 = lat0 * D_RAD;
  return [
    Math.cos(p) * Math.sin(l),
    Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l),
    Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l),
  ];
};
const landPathG = (poly: [number, number][], lon0: number, lat0: number, R: number, cx: number, cy: number) => {
  const v = poly.map(([lo, la]) => viewG(lo, la, lon0, lat0));
  const first = v.findIndex(q => q[2] >= 0);
  if (first < 0) return '';
  const pts: [number, number][] = [];
  let exit = 0;
  const rim = (a: number[], b: number[]) => {
    const t = a[2] / (a[2] - b[2]);
    const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
    return Math.atan2(y, x);
  };
  for (let k = 0; k <= v.length; k++) {
    const i = (first + k) % v.length, a = v[(first + k - 1 + v.length) % v.length], b = v[i];
    if (k > 0 && a[2] >= 0 && b[2] < 0) exit = rim(a, b);
    if (k > 0 && a[2] < 0 && b[2] >= 0) {
      const enter = rim(a, b);
      let d = enter - exit;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      for (let s = 0; s <= 10; s++) {
        const ang = exit + d * s / 10;
        pts.push([Math.cos(ang), Math.sin(ang)]);
      }
    }
    if (b[2] >= 0 && k < v.length) pts.push([b[0], b[1]]);
  }
  return 'M' + pts.map(([x, y]) => `${(cx + R * x).toFixed(1)},${(cy - R * y).toFixed(1)}`).join('L') + 'Z';
};

export const GlobeTrench: React.FC<LongVisualProps> = ({f, dur, fps, sc}) => {
  const m = sc.map || {lat: 11.35, lon: 142.2, label: 'Mariana Trench'};
  const p = f / Math.max(1, dur);
  const turn = interpolate(p, [0, 0.48], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
  const lon0 = m.lon - 68 * (1 - turn);
  const lat0 = m.lat * turn;
  const zoom = interpolate(p, [0.42, 0.85], [1, 1.55], {...cl, easing: Easing.inOut(Easing.cubic)});
  const cx = W / 2, cy = 570, R = 325 * zoom;
  const pinAt = Math.round(dur * 0.5);
  const drop = spring({frame: f - pinAt, fps, config: {damping: 9, mass: 0.6}});
  const [px, py, pz] = viewG(m.lon, m.lat, lon0, lat0);
  const pinX = cx + R * px, pinY = cy - R * py;
  return (
    <Stage bg="radial-gradient(ellipse at 50% 52%, #1d3963 0%, #0d1a33 50%, #040914 100%)">
      <defs>
        <radialGradient id="g_oc" cx="0.4" cy="0.35" r="0.78">
          <stop offset="0" stopColor="#2f90d4" />
          <stop offset="0.65" stopColor="#134e85" />
          <stop offset="1" stopColor="#092442" />
        </radialGradient>
        <clipPath id="g_clip"><circle cx={cx} cy={cy} r={R} /></clipPath>
      </defs>
      {/* Stars */}
      {Array.from({length: 65}).map((_, i) => (
        <circle key={i} cx={random(`stx${i}`) * W} cy={random(`sty${i}`) * H} r={1.2 + random(`str${i}`) * 2.5} fill="#dff2ff" opacity={0.35 + 0.5 * Math.abs(Math.sin(f * 0.03 + i))} />
      ))}
      <circle cx={cx} cy={cy} r={R + 46} fill="#5ee0ff" opacity={0.14} />
      <circle cx={cx} cy={cy} r={R + 24} fill="none" stroke="#ffd23a" strokeWidth={6} opacity={0.85} />
      <circle cx={cx} cy={cy} r={R} fill="url(#g_oc)" stroke="#bfe6ff" strokeWidth={4} />
      <g clipPath="url(#g_clip)">
        {DENSE_16.map((poly, i) => (
          <path key={i} d={landPathG(poly, lon0, lat0, R, cx, cy)} fill="#d9c68a" stroke="#fff3cf" strokeWidth={2.5} strokeLinejoin="round" />
        ))}
        {/* Dark crescent marking Mariana Trench east of Philippines */}
        {pz > 0 && <path d={`M${pinX - 8},${pinY + 34} Q${pinX + 18},${pinY} ${pinX + 4},${pinY - 38}`} fill="none" stroke="#030a1c" strokeWidth={12} strokeLinecap="round" opacity={0.8} />}
      </g>
      {f >= pinAt && pz > 0 && (
        <g>
          {[0, 1].map(k => {
            const q = ((f - pinAt) / fps * 0.85 + k * 0.5) % 1;
            return <circle key={k} cx={pinX} cy={pinY} r={18 + q * 115} fill="none" stroke="#ffd23a" strokeWidth={5} opacity={(1 - q) * 0.85} />;
          })}
          <g transform={`translate(${pinX} ${pinY - 220 * (1 - drop)})`}>
            <path d="M0,0 C-10,-28 -40,-48 -40,-82 A40,40 0 1 1 40,-82 C40,-48 10,-28 0,0 Z" fill="#ff5454" stroke={INK} strokeWidth={7} />
            <circle cx={0} cy={-82} r={15} fill="#ffffff" />
          </g>
        </g>
      )}
      {f >= pinAt + 8 && (
        <InfoPill x={pinX + 250} y={pinY - 60} text="Pacific Ocean: 10,935 m" color="#ffd23a" size={34} />
      )}
    </Stage>
  );
};

export const SubIntro: React.FC<LongVisualProps> = ({f, fps}) => {
  const enter = spring({frame: f, fps, config: {damping: 12, mass: 0.7}});
  return (
    <Stage>
      <Ocean depth={25} f={f} id="si" />
      <rect y={0} width={W} height={150} fill="#72d2ff" opacity={0.45} />
      <path d="M0,150 Q180,130 360,150 T720,150 T1080,150 T1440,150 T1800,150 T2160,150" fill="none" stroke="#eefcff" strokeWidth={10} opacity={0.7} />
      {/* Playful school of fish in background */}
      {[0, 1, 2, 3, 4].map(i => (
        <SmallFish key={i} x={((f * 2.2 + i * 260) % (W + 300)) - 150} y={320 + (i % 3) * 145} s={0.55 + (i % 2) * 0.15} f={f} c={['#ff9e42', '#ff6f91', '#7dffe6'][i % 3]} flip seed={i} />
      ))}
      <Bubbles x={960} y={760} f={f} n={16} spread={600} rise={520} scale={1.1} />
      <g transform={`translate(${960} ${575}) scale(${0.65 + 0.35 * enter}) translate(${-960} ${-575})`}>
        <Peelu x={960} y={575} s={1.55} f={f} light lightLen={820} lightOp={0.14} />
      </g>
      <InfoPill x={960} y={890} text="Hamari Pandubbi: Peelu" color="#ffd23a" size={44} />
    </Stage>
  );
};

export const TeaserDark: React.FC<LongVisualProps> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const eyePulse = 0.65 + 0.35 * Math.sin(f * 0.14);
  return (
    <Stage>
      <defs>
        <linearGradient id="td_bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f5394" />
          <stop offset="0.38" stopColor="#072145" />
          <stop offset="1" stopColor="#020612" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#td_bg)" />
      <MarineSnow f={f} n={60} op={0.35} />
      <Peelu x={960} y={285 + p * 60} s={0.95} f={f} tilt={58} light lightLen={860} lightOp={0.22} lightAngle={28} />
      {/* Mysterious pair of glowing eyes far below (never reveal what it is!) */}
      <g transform={`translate(1060 855)`} opacity={eyePulse}>
        <Glow x={-36} y={0} r={54} c="#7dffe6" />
        <Glow x={36} y={0} r={54} c="#7dffe6" />
        <circle cx={-36} cy={0} r={14} fill="#e6fff9" />
        <circle cx={36} cy={0} r={14} fill="#e6fff9" />
      </g>
      <InfoPill x={960} y={895} text="???" color="#7dffe6" size={50} />
    </Stage>
  );
};

// =========================================================================
// SECTION 1: DHOOP WALA SAMUNDAR (0-200 m) (5 scenes)
// =========================================================================

export const DiveSplash: React.FC<LongVisualProps> = ({f, dur, fps}) => {
  const drop = interpolate(f, [0, Math.round(dur * 0.65)], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const sy = 210 + drop * 390;
  const splashK = interpolate(f, [Math.round(0.15 * fps), Math.round(0.75 * fps)], [0, 1], cl);
  return (
    <Stage>
      <rect width={W} height={310} fill="#5ec6ff" />
      <circle cx={1620} cy={145} r={80} fill="#fff2a6" />
      <Ocean depth={20} f={f} id="ds" />
      <rect width={W} height={310} fill="#5ec6ff" />
      <circle cx={1620} cy={145} r={80} fill="#fff2a6" />
      <path d="M0,310 Q180,290 360,310 T720,310 T1080,310 T1440,310 T1800,310 T1920,310" fill="none" stroke="#ffffff" strokeWidth={12} />
      <Bubbles x={960} y={sy} f={f} n={22} spread={440} rise={340} scale={1.15} />
      <Peelu x={940} y={sy} s={1.15} f={f} tilt={26 - drop * 22} light={false} />
      {splashK < 1 && (
        <g opacity={1 - splashK} fill="#e8fbff" stroke="#5ec6ff" strokeWidth={5}>
          {[-260, -170, -80, 90, 180, 270].map((dx, i) => (
            <ellipse key={i} cx={960 + dx * (0.6 + splashK)} cy={295 - Math.sin(splashK * Math.PI) * (90 + (i % 2) * 55)} rx={32} ry={48} />
          ))}
        </g>
      )}
    </Stage>
  );
};

export const ReefLife: React.FC<LongVisualProps> = ({f}) => {
  const blink = useBlink(f, 120);
  return (
    <Stage>
      <Ocean depth={30} f={f} id="rl" />
      <Seafloor y={840} fill="#e6c484" ridge="#2e8ba8" stroke={INK} />
      {/* Colourful cartoon corals */}
      {[
        {x: 190, c: '#ff6f91', s: 1.15},
        {x: 340, c: '#ffb347', s: 0.9},
        {x: 1410, c: '#ff5d73', s: 1.25},
        {x: 1580, c: '#b388ff', s: 0.95},
      ].map((cr, i) => (
        <g key={i} transform={`translate(${cr.x} 900) scale(${cr.s})`} stroke={INK} strokeWidth={8} strokeLinejoin="round">
          <path d="M-24,0 C-30,-90 -90,-110 -78,-170 C-58,-176 -38,-120 -26,-92 L-16,-195 C4,-204 20,-180 16,-95 C38,-115 62,-162 84,-154 C96,-110 38,-82 26,0 Z" fill={cr.c} />
        </g>
      ))}
      {/* Seaweed */}
      {[500, 560, 1210, 1270].map((sx, i) => {
        const sw = Math.sin(f * 0.07 + i) * 24;
        return <path key={i} d={`M${sx},915 Q${sx + sw},790 ${sx - sw * 0.5},695`} fill="none" stroke="#2ecc71" strokeWidth={24} strokeLinecap="round" />;
      })}
      {/* 2 friendly dolphins */}
      {[0, 1].map(i => (
        <g key={i} transform={`translate(${440 + i * 250 + Math.sin(f * 0.04 + i) * 35} ${330 + i * 95 + Math.cos(f * 0.05 + i) * 20}) scale(${0.85 - i * 0.12})`} stroke={INK} strokeWidth={8} strokeLinejoin="round">
          <path d="M-190,10 Q-250,-38 -275,-60 L-240,12 L-275,78 Q-235,55 -190,26 Z" fill="#63b3ed" />
          <path d="M-20,-52 Q-55,-118 -96,-92 Q-56,-42 -66,-36 Z" fill="#63b3ed" />
          <path d="M-200,15 C-140,-75 40,-78 155,-12 C195,8 212,24 195,38 C172,48 135,42 125,38 C55,70 -130,68 -200,15 Z" fill="#73c2fb" />
          <path d="M-110,44 Q40,68 152,32 Q90,12 -110,44 Z" fill="#eaf8ff" stroke="none" />
          <Eye x={112} y={-8} r={22} side={1} mood="soft" blink={blink} iris="#1b1a2b" lid="#73c2fb" line={INK} />
        </g>
      ))}
      {/* Cute sea turtle */}
      <g transform={`translate(${1240 + Math.sin(f * 0.03) * 40} ${575 + Math.cos(f * 0.04) * 18})`} stroke={INK} strokeWidth={8} strokeLinejoin="round">
        <path d="M-110,20 Q-175,65 -140,95 Q-75,70 -50,30 Z" fill="#68b86a" />
        <path d="M40,20 Q115,92 162,78 Q145,25 78,10 Z" fill="#68b86a" />
        <path d="M-120,-8 C-110,-98 92,-102 122,-4 C132,38 -116,42 -120,-8 Z" fill="#2e7d4f" />
        <ellipse cx={-25} cy={-38} rx={42} ry={24} fill="#52a86f" strokeWidth={5} />
        <ellipse cx={52} cy={-34} rx={36} ry={22} fill="#52a86f" strokeWidth={5} />
        <ellipse cx={-168} cy={-10} rx={52} ry={38} fill="#72c774" />
        <Eye x={-182} y={-18} r={18} side={-1} mood="soft" blink={blink} iris="#1b1a2b" lid="#72c774" line={INK} />
      </g>
      {/* Colourful reef fish */}
      {[
        [290, 560, '#ff8c42', '#fff'],
        [430, 680, '#ffd23a', '#ff5b4d'],
        [820, 650, '#ff6fd8', '#fff'],
        [980, 740, '#4be8d2', '#1b1a2b'],
        [1520, 420, '#ff5b4d', '#ffd23a'],
      ].map(([fx, fy, c, st], i) => (
        <SmallFish key={i} x={Number(fx) + Math.sin(f * 0.05 + i) * 30} y={Number(fy) + Math.cos(f * 0.06 + i) * 14} s={0.8} f={f} c={String(c)} stripe={String(st)} flip={i % 2 === 0} seed={i} />
      ))}
      <Peelu x={280} y={295} s={0.5} f={f} light={false} />
    </Stage>
  );
};

// Huge blue whale, beat 2 lines up 3 cartoon buses underneath for scale!
export const BlueWhale: React.FC<LongVisualProps> = ({f, dur}) => {
  const showBus = f >= dur * 0.42;
  const busK = interpolate(f, [dur * 0.42, dur * 0.56], [0, 1], {...cl, easing: Easing.out(Easing.back(1.2))});
  const tailWag = Math.sin(f * 0.08) * 18;
  return (
    <Stage>
      <Ocean depth={80} f={f} id="bw" />
      {/* Huge blue whale */}
      <g transform={`translate(${960 + Math.sin(f * 0.025) * 28} ${showBus ? 405 : 535}) scale(${showBus ? 0.98 : 1.15})`} stroke={INK} strokeWidth={10} strokeLinejoin="round">
        {/* Tail fluke */}
        <path d={`M590,10 L760,${-95 + tailWag} L735,10 L760,${115 + tailWag} Z`} fill="#2d74b8" />
        {/* Main sleek body */}
        <path
          d="M-670,30 C-660,-105 -420,-165 -60,-155 C260,-145 480,-80 610,-8 L610,36 C470,92 220,145 -80,148 C-420,152 -655,112 -670,30 Z"
          fill="#3586cc"
        />
        {/* Pleated light-blue belly */}
        <path d="M-635,62 C-470,136 -180,146 60,118 C-120,76 -360,62 -635,62 Z" fill="#a8e2ff" stroke="none" />
        {[-520, -450, -380, -310, -240, -170].map(bx => (
          <path key={bx} d={`M${bx},82 Q${bx + 120},102 ${bx + 220},112`} fill="none" stroke="#3b7eb8" strokeWidth={5} opacity={0.5} />
        ))}
        {/* Dorsal ridge */}
        <path d="M350,-92 Q395,-145 435,-76 Z" fill="#2d74b8" />
        {/* Pectoral fin */}
        <path d="M-210,72 Q-120,175 -20,140 Q-80,90 -130,68 Z" fill="#2d74b8" />
        {/* Smile + Eye */}
        <path d="M-662,46 Q-520,66 -390,44" fill="none" stroke={INK} strokeWidth={8} />
        <Eye x={-480} y={4} r={26} side={-1} mood="soft" iris="#1b1a2b" lid="#3586cc" line={INK} />
        {/* Water spout bubbles */}
        <Bubbles x={-440} y={-120} f={f} n={8} spread={60} rise={150} scale={0.7} />
      </g>
      {/* Beat 2: 3 cartoon buses lined up below for scale */}
      {showBus && (
        <g opacity={busK} transform={`translate(0 ${(1 - busK) * 80})`}>
          <CartoonBus x={450} y={765} s={1.08} c="#ff5b4d" />
          <CartoonBus x={830} y={765} s={1.08} c="#ffb82e" />
          <CartoonBus x={1210} y={765} s={1.08} c="#3ecf8e" />
          <line x1={275} y1={852} x2={1390} y2={852} stroke="#ffd23a" strokeWidth={8} strokeDasharray="18 12" />
          <InfoPill x={830} y={910} text="= 3 Bus Lambi!" color="#ffd23a" size={44} />
        </g>
      )}
    </Stage>
  );
};

// Rainbow strip where red, then orange, then yellow fade to grey as depth increases
export const ColorsFade: React.FC<LongVisualProps> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const bands = [
    {name: 'LAAL', hex: '#ff3b3b', fadeAt: 0.14},
    {name: 'NARANGI', hex: '#ff8c2e', fadeAt: 0.34},
    {name: 'PEELA', hex: '#ffd93b', fadeAt: 0.56},
    {name: 'HARA', hex: '#38d36f', fadeAt: 1.5},
    {name: 'NEELA', hex: '#3aa4ff', fadeAt: 1.6},
  ];
  return (
    <Stage>
      <Ocean depth={lerp(20, 170, p)} f={f} id="cf" />
      <Peelu x={290} y={320 + p * 360} s={0.75} f={f} light={false} />
      <g transform="translate(560 270)">
        {bands.map((b, i) => {
          const grey = interpolate(p, [b.fadeAt, b.fadeAt + 0.14], [0, 1], cl);
          const y = i * 116;
          return (
            <g key={b.name} transform={`translate(0 ${y})`}>
              <rect x={0} y={0} width={920} height={92} rx={24} fill="#5c667a" stroke={INK} strokeWidth={8} />
              <rect x={0} y={0} width={920} height={92} rx={24} fill={b.hex} opacity={1 - grey} stroke={INK} strokeWidth={8} />
              <text x={54} y={62} fontFamily={TITLE_FONT} fontWeight={800} fontSize={44} fill={grey > 0.55 ? '#d0d7e6' : '#ffffff'} stroke={INK} strokeWidth={6} paintOrder="stroke">
                {b.name}
              </text>
              {grey > 0.65 && (
                <text x={860} y={62} textAnchor="end" fontFamily={TITLE_FONT} fontWeight={800} fontSize={36} fill="#ffd23a">
                  GAYAB!
                </text>
              )}
            </g>
          );
        })}
      </g>
    </Stage>
  );
};

// Beat 1: Red fish looks dark grey/almost invisible in blue water; Beat 2: Peelu's light hits it and it glows red!
export const RedFishDark: React.FC<LongVisualProps> = ({f, dur}) => {
  const lightOn = f >= dur * 0.45;
  const lk = interpolate(f, [dur * 0.45, dur * 0.56], [0, 1], cl);
  const fx = 1140 + Math.sin(f * 0.06) * 24;
  const fy = 540 + Math.cos(f * 0.07) * 14;
  return (
    <Stage>
      <Ocean depth={200} f={f} id="rfd" />
      <Peelu x={430} y={530} s={0.98} f={f} light={lightOn} lightLen={1100} lightOp={0.28 * lk} />
      {/* Fish in dark blue water (nearly invisible silhouette) */}
      <g opacity={1 - lk * 0.95}>
        <SmallFish x={fx} y={fy} s={3.1} f={f} c="#133d6b" seed={3} />
      </g>
      {/* Same fish revealed bright red under Peelu's headlight */}
      <g opacity={lk}>
        <Glow x={fx} y={fy} r={220} c="#ff5959" op={0.45 * lk} />
        <SmallFish x={fx} y={fy} s={3.1} f={f} c="#ff3d3d" stripe="#ffd23a" seed={3} />
      </g>
      <InfoPill
        x={fx}
        y={820}
        text={lightOn ? 'Light Padi = Laal!' : 'Bina Light = Gayab!'}
        color={lightOn ? '#ff6b6b' : '#a8dfff'}
        size={44}
      />
    </Stage>
  );
};

// =========================================================================
// SECTION 2: TWILIGHT ZONE (200-1000 m) (7 scenes)
// =========================================================================

export const TwilightEnter: React.FC<LongVisualProps> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  return (
    <Stage>
      <Ocean depth={lerp(200, 380, p)} f={f} rays id="te" />
      <g opacity={0.14}>
        {[400, 960, 1450].map((x, i) => (
          <polygon key={i} points={`${x - 60},0 ${x + 60},0 ${x + 190},540 ${x - 190},540`} fill="#8cd6ff" />
        ))}
      </g>
      <Peelu x={520 + p * 560} y={400 + p * 230} s={1.08} f={f} tilt={16} light lightLen={920} lightOp={0.22} />
      <InfoPill x={960} y={880} text="Dhoop Khatam, Shaam Shuru" color="#7dffe6" size={42} />
    </Stage>
  );
};

export const Lanternfish: React.FC<LongVisualProps> = ({f}) => {
  const school = Array.from({length: 11}).map((_, i) => ({
    x: 340 + (i % 4) * 320 + Math.sin(f * 0.04 + i) * 32 + (Math.floor(i / 4) % 2) * 140,
    y: 300 + Math.floor(i / 4) * 205 + Math.cos(f * 0.05 + i * 1.3) * 24,
    s: 0.95 + (i % 3) * 0.14,
  }));
  return (
    <Stage>
      <Ocean depth={400} f={f} id="lf" />
      <Peelu x={245} y={535} s={0.62} f={f} light lightLen={1200} lightOp={0.14} />
      {school.map((lf, i) => (
        <g key={i} transform={`translate(${lf.x} ${lf.y}) scale(${lf.s})`}>
          <Glow x={0} y={16} r={75} c="#5ee0ff" op={0.55 + 0.3 * Math.sin(f * 0.15 + i)} />
          <g stroke={INK} strokeWidth={6} strokeLinejoin="round">
            <path d="M58,0 L98,-32 L86,0 L98,32 Z" fill="#2e6796" />
            <ellipse cx={0} cy={0} rx={68} ry={34} fill="#397cb3" />
            <circle cx={-34} cy={-8} r={13} fill="#ffffff" strokeWidth={4} />
            <circle cx={-37} cy={-8} r={6} fill={INK} stroke="none" />
          </g>
          {/* Glowing dots along belly */}
          {[-26, -6, 14, 34].map((dx, j) => (
            <circle key={j} cx={dx} cy={17} r={5.5} fill="#c8fff4" />
          ))}
        </g>
      ))}
    </Stage>
  );
};

// Beat 1: Moon icon, millions of tiny dots rising; Beat 2: Sun icon, they sink back down!
export const NightMigration: React.FC<LongVisualProps> = ({f, dur}) => {
  const isNight = f < dur * 0.52;
  const p = isNight ? f / (dur * 0.52) : (f - dur * 0.52) / (dur * 0.48);
  return (
    <Stage>
      <defs>
        <linearGradient id="nm_bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={isNight ? '#1b2d5e' : '#35a9ff'} />
          <stop offset="0.3" stopColor={isNight ? '#0c4178' : '#1b8ce0'} />
          <stop offset="1" stopColor="#04132e" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#nm_bg)" />
      {/* Surface line */}
      <line x1={0} y1={260} x2={W} y2={260} stroke="#c8f2ff" strokeWidth={8} />
      {/* Moon or Sun */}
      {isNight ? (
        <g transform="translate(260 155)">
          <circle r={66} fill="#fff3b0" />
          <circle cx={26} cy={-16} r={58} fill="#1b2d5e" />
        </g>
      ) : (
        <g transform="translate(260 155)">
          <circle r={68} fill="#ffd23a" />
          <circle r={96} fill="#ffd23a" opacity={0.25} />
        </g>
      )}
      {/* Rising/sinking glowing swarm */}
      {Array.from({length: 90}).map((_, i) => {
        const x = 140 + random(`nmx${i}`) * 1500;
        const base = 310 + random(`nmy${i}`) * 680;
        const shift = isNight ? -p * 260 : p * 260;
        const y = 300 + ((base - 300 + shift + 680) % 680);
        return <circle key={i} cx={x} cy={y} r={4 + random(`nmr${i}`) * 6} fill={isNight ? '#7dffe6' : '#85c6ff'} opacity={0.78} />;
      })}
      {/* Big arrow showing direction */}
      <g transform="translate(1480 560)">
        <path
          d={isNight ? 'M0,150 L0,-140 M-58,-75 L0,-145 L58,-75' : 'M0,-140 L0,150 M-58,85 L0,155 L58,85'}
          fill="none"
          stroke="#ffd23a"
          strokeWidth={22}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <InfoPill x={960} y={902} text={isNight ? 'Raat: Upar Khaane!' : 'Subah: Wapas Neeche!'} color="#ffd23a" size={44} />
    </Stage>
  );
};

// Barreleye fish with transparent dome head; front "eye" dots labelled "Naak!"
export const Barreleye: React.FC<LongVisualProps> = ({f, fps}) => {
  const blink = useBlink(f, 120);
  const labelOp = interpolate(f, [Math.round(0.6 * fps), Math.round(1.1 * fps)], [0, 1], cl);
  const bob = Math.sin(f * 0.05) * 10;
  return (
    <Stage>
      <Ocean depth={650} f={f} id="be" />
      <g transform={`translate(930 ${560 + bob})`} stroke={INK} strokeWidth={10} strokeLinejoin="round">
        {/* Tail & fins */}
        <path d="M295,12 L440,-105 L410,12 L440,125 Z" fill="#2e3f63" />
        <path d="M40,96 Q125,210 190,135 Q125,85 88,80 Z" fill="#3a4e78" />
        {/* Body */}
        <path d="M-320,38 C-310,-125 -100,-165 110,-145 C245,-132 320,-62 320,18 C320,112 200,156 40,158 C-145,160 -325,125 -320,38 Z" fill="#384d75" />
        {/* Transparent glass dome forehead */}
        <path d="M-312,18 C-328,-168 -140,-255 30,-205 C62,-120 20,-10 -65,24 C-170,56 -265,52 -312,18 Z" fill="#a8f4ff" fillOpacity={0.28} stroke="#d4fbff" strokeWidth={8} />
        {/* Two bright green barrel eyes INSIDE the dome */}
        <ellipse cx={-188} cy={-86} rx={36} ry={46} fill="#50f26b" stroke={INK} strokeWidth={6} />
        <ellipse cx={-112} cy={-90} rx={36} ry={46} fill="#50f26b" stroke={INK} strokeWidth={6} />
        <ellipse cx={-188} cy={-112} rx={16} ry={14} fill="#143b1e" stroke="none" />
        <ellipse cx={-112} cy={-116} rx={16} ry={14} fill="#143b1e" stroke="none" />
        {/* Dome highlight */}
        <path d="M-255,-95 Q-190,-185 -75,-180" fill="none" stroke="#ffffff" strokeWidth={12} strokeLinecap="round" opacity={0.55} />
        {/* Two tiny "eye-like" dots on the front — actually NOSTRILS! */}
        <circle cx={-282} cy={52} r={14} fill="#121826" strokeWidth={4} />
        <circle cx={-236} cy={56} r={14} fill="#121826" strokeWidth={4} />
        <path d="M-318,90 Q-268,112 -220,92" fill="none" strokeWidth={8} strokeLinecap="round" />
      </g>
      {/* Arrow pointing to front nostril dots */}
      <g opacity={labelOp}>
        <path d="M460,720 L620,625" stroke="#ffd23a" strokeWidth={12} strokeLinecap="round" />
        <path d="M582,616 L628,620 L608,660" fill="none" stroke="#ffd23a" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        <InfoPill x={355} y={760} text="Ye Naak Hai!" color="#ffd23a" size={44} />
      </g>
      <Peelu x={1650} y={340} s={0.44} f={f} flip light={false} />
      {blink > 10 && <g />}
    </Stage>
  );
};

// Zoomed into transparent dome showing green barrel eyes rotating UP toward prey shadow above
export const BarreleyeEyes: React.FC<LongVisualProps> = ({f, dur}) => {
  const rot = interpolate(f, [dur * 0.12, dur * 0.65], [0, -78], {...cl, easing: Easing.inOut(Easing.cubic)});
  return (
    <Stage>
      <Ocean depth={650} f={f} id="bee" />
      {/* Shadow of small jellyfish food floating above */}
      <g transform={`translate(960 ${245 + Math.sin(f * 0.06) * 14})`} opacity={0.85}>
        <Glow x={0} y={0} r={120} c="#7dffe6" op={0.5} />
        <path d="M-80,10 C-80,-78 80,-78 80,10 Z" fill="#b8fff4" stroke="#fff" strokeWidth={5} />
        <path d="M-40,12 L-48,70 M0,12 L6,82 M40,12 L48,68" stroke="#b8fff4" strokeWidth={6} strokeLinecap="round" />
      </g>
      {/* Sight lines upward */}
      <g stroke="#7dff96" strokeWidth={6} strokeDasharray="16 14" opacity={0.6}>
        <line x1={840} y1={560} x2={915} y2={295} />
        <line x1={1080} y1={560} x2={1005} y2={295} />
      </g>
      {/* Huge transparent dome close-up */}
      <g transform="translate(960 660)">
        <ellipse cx={0} cy={0} rx={440} ry={290} fill="#9bf2ff" fillOpacity={0.22} stroke="#d9fcff" strokeWidth={12} />
        {[-125, 125].map((ex, i) => (
          <g key={i} transform={`translate(${ex} -15) rotate(${rot})`}>
            <ellipse cx={0} cy={0} rx={78} ry={98} fill="#44e86a" stroke={INK} strokeWidth={10} />
            <ellipse cx={0} cy={-44} rx={44} ry={28} fill="#c8ff4a" stroke="#184a22" strokeWidth={6} />
            <circle cx={0} cy={-46} r={18} fill="#0c2612" />
            <circle cx={-16} cy={-56} r={8} fill="#ffffff" />
          </g>
        ))}
        <path d="M-310,-140 Q-160,-250 110,-230" fill="none" stroke="#fff" strokeWidth={16} strokeLinecap="round" opacity={0.5} />
      </g>
      <InfoPill x={960} y={902} text="Upar Ghoomne Wali Aankhein" color="#7dff96" size={40} />
    </Stage>
  );
};

// Vampire squid with blue eyes; beat 2 pulls webbing up over body like a cloak!
export const VampireSquid: React.FC<LongVisualProps> = ({f, dur, sc}) => {
  const cloakWord = at(sc, 'ढक');
  const cloakStart = cloakWord !== null ? cloakWord : Math.round(dur * 0.52);
  const cloakK = interpolate(f, [cloakStart, cloakStart + 24], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
  const bob = Math.sin(f * 0.06) * 12;
  const blink = useBlink(f, 120);
  return (
    <Stage>
      <Ocean depth={800} f={f} id="vs" />
      <g transform={`translate(960 ${545 + bob})`} stroke={INK} strokeWidth={10} strokeLinejoin="round">
        {/* Little ear fins */}
        <path d="M-95,-170 Q-210,-225 -195,-125 Q-145,-110 -105,-115 Z" fill="#8f243b" />
        <path d="M95,-170 Q210,-225 195,-125 Q145,-110 105,-115 Z" fill="#8f243b" />
        {/* Head/mantle */}
        <path d="M-125,0 C-130,-220 130,-220 125,0 Z" fill="#9e2a42" />
        {/* Big glowing blue eyes */}
        <Eye x={-52} y={-72} r={42} side={-1} mood="soft" blink={blink} iris="#4dc3ff" lid="#9e2a42" line={INK} />
        <Eye x={52} y={-72} r={42} side={1} mood="soft" blink={blink} iris="#4dc3ff" lid="#9e2a42" line={INK} />
        {/* Webbed arms (rotate upward into a cloak on beat 2!) */}
        <path
          d={`M-130,${-10} C${lerp(-280, -240, cloakK)},${lerp(130, -240, cloakK)} ${lerp(-220, -100, cloakK)},${lerp(280, -305, cloakK)} ${lerp(-140, 0, cloakK)},${lerp(220, -275, cloakK)} C${lerp(-40, 100, cloakK)},${lerp(300, -305, cloakK)} ${lerp(140, 240, cloakK)},${lerp(220, -240, cloakK)} ${lerp(280, 130, cloakK)},${lerp(130, -10, cloakK)} L130,-10 Z`}
          fill="#6e192d"
        />
        {/* Fleshy soft spikes inside cloak (pineapple look) */}
        {cloakK > 0.3 && [-85, -35, 35, 85].map((sx, i) => (
          <path key={i} d={`M${sx},${-210 + Math.abs(i - 1.5) * 20} l-12,-28 l24,0 Z`} fill="#ffd29d" strokeWidth={5} opacity={cloakK} />
        ))}
      </g>
      <Peelu x={280} y={530} s={0.62} f={f} light lightLen={850} lightOp={0.18} />
      <InfoPill x={960} y={915} text={cloakK > 0.4 ? 'Defense: Labaada Cloak!' : 'Na Vampire, Na Squid!'} color="#ff9eb5" size={42} />
    </Stage>
  );
};

// Falling marine snow flakes caught by vampire squid's thin filament
export const MarineSnowScene: React.FC<LongVisualProps> = ({f}) => {
  const bob = Math.sin(f * 0.05) * 10;
  return (
    <Stage>
      <Ocean depth={800} f={f} snowN={95} id="msn" />
      <MarineSnow f={f} n={90} op={0.85} speed={1.2} color="#ffffff" />
      {/* Thin sticky filament rising up */}
      <path d={`M960,${480 + bob} C880,340 1050,240 940,120`} fill="none" stroke="#fff3cf" strokeWidth={5} strokeLinecap="round" opacity={0.9} />
      {[0, 1, 2, 3].map(i => (
        <circle key={i} cx={940 + Math.sin(i * 2.1) * 32} cy={175 + i * 70 + bob * 0.3} r={10 + (i % 2) * 5} fill="#ffffff" stroke="#b8e8ff" strokeWidth={3} />
      ))}
      <g transform={`translate(960 ${635 + bob}) scale(0.88)`} stroke={INK} strokeWidth={10} strokeLinejoin="round">
        <path d="M-95,-170 Q-210,-225 -195,-125 Q-145,-110 -105,-115 Z" fill="#8f243b" />
        <path d="M95,-170 Q210,-225 195,-125 Q145,-110 105,-115 Z" fill="#8f243b" />
        <path d="M-125,0 C-130,-220 130,-220 125,0 Z" fill="#9e2a42" />
        <path d="M-130,-10 Q-220,160 -110,200 Q0,140 110,200 Q220,160 130,-10 Z" fill="#6e192d" />
        <Eye x={-52} y={-72} r={38} side={-1} mood="soft" iris="#4dc3ff" lid="#9e2a42" line={INK} />
        <Eye x={52} y={-72} r={38} side={1} mood="soft" iris="#4dc3ff" lid="#9e2a42" line={INK} />
      </g>
      <InfoPill x={960} y={902} text="Marine Snow = Khaana!" color="#ffffff" size={42} />
    </Stage>
  );
};
