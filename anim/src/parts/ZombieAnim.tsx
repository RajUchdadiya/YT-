import React from 'react';
import {Easing, random} from 'remotion';
import {Scene} from '../types';
import {TITLE_FONT} from './Text';
import {ip, lerp, P} from './ElephantRig';
import {FAR, LEGS, Leg, loc, Mushroom, Night, Roach, Shadow, Svg, Wasp, WL} from './ZombieScenes';

// "Zombie Cockroach", animated (zombie_cockroach_hi, 2026-12-21). Every action is tied to the spoken word through at():
// the sting lands on "डंक", the kick on "लात". Characters stay whole inside the frame; entrances and exits are the
// only moments somebody crosses the edge.
type V = {f: number; dur: number; sc: Scene; fps: number};
const XF2 = 0.25; // a scene's sequence starts this long before its first word (Story.tsx, XF / 2); scene 1 starts at 0
const at = (sc: Scene, w: string, n = 1, fallback = 40) => { const h = sc.words.filter(x => x[0].includes(w))[n - 1]; return h ? Math.round((h[1] - sc.start + (sc.start > 0 ? XF2 : 0)) * 30) : fallback; };
const back = Easing.out(Easing.back(1.8)), out3 = Easing.out(Easing.cubic), in2 = Easing.in(Easing.quad), io = Easing.inOut(Easing.quad);
const shake = (f: number, t: number, a = 16, d = 12) => f >= t && f < t + d ? Math.sin((f - t) * 2.5) * a * (1 - (f - t) / d) : 0;
const Cam: React.FC<{x?: number; y?: number; z?: number; cx?: number; cy?: number; children: React.ReactNode}> = ({x = 0, y = 0, z = 1, cx = 540, cy = 1200, children}) => <g transform={`translate(${cx + x} ${cy + y}) scale(${z}) translate(${-cx} ${-cy})`}>{children}</g>;

const Star: React.FC<{x: number; y: number; k: number; s?: number}> = ({x, y, k, s = 1}) => k <= 0 || k >= 1 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s * ip(k, [0, 0.25, 1], [0.3, 1.25, 1.05])}) rotate(${k * 30})`} opacity={ip(k, [0.65, 1], [1, 0])}>
    <path d="M0,-150 L34,-54 L132,-82 L68,-4 L138,74 L36,52 L0,150 L-36,52 L-138,74 L-68,-4 L-132,-82 L-34,-54 Z" fill="#ffe23d" stroke="#d5341f" strokeWidth={14} strokeLinejoin="round" /><circle r={40} fill="#fff" /></g>
);
const Puff: React.FC<{x: number; y: number; k: number; s?: number}> = ({x, y, k, s = 1}) => k <= 0 || k >= 1 ? null : (
  <g opacity={1 - k}>{[-3, -2, -1, 0, 1, 2, 3].map(i => <circle key={i} cx={x + i * 34 * s * (0.6 + k)} cy={y - (3 - Math.abs(i)) * 14 * s * k} r={s * (20 + 22 * k)} fill={i % 2 ? '#e8ffd0' : '#c5eeb0'} />)}</g>
);
const Rays: React.FC<{f: number; a: string; b: string}> = ({f, a, b}) => <g><rect width={1080} height={1920} fill={a} /><g transform={`translate(540 1180) rotate(${f * 0.5})`}>{Array.from({length: 12}).map((_, i) => <path key={i} d="M0,0 L-210,-1600 L210,-1600 Z" transform={`rotate(${i * 30})`} fill={b} />)}</g></g>;
const Snail: React.FC<{x: number; y: number; s: number; f: number; wow?: boolean}> = ({x, y, s, f, wow}) => {
  const q = Math.sin(f * 0.25) * 8;
  return <g transform={`translate(${x} ${y}) scale(${s})`} stroke="#4a2a5a" strokeWidth={8} strokeLinejoin="round" strokeLinecap="round">
    <path d={`M${-150 - q},0 Q-60,-34 40,-30 Q70,-90 110,-96 Q160,-92 150,-40 Q146,0 ${110 + q},0 Z`} fill="#ffd9a0" />
    <circle cx={-30} cy={-92} r={82} fill="#ff8ab8" /><path d="M-30,-92 q22,-20 30,6 q2,36 -34,36 q-50,-6 -44,-56 q14,-52 66,-44" fill="none" />
    {[100, 142].map((ex, i) => <g key={i}><path d={`M${ex},-90 L${ex + 6},-146`} fill="none" /><circle cx={ex + 6} cy={-158} r={wow ? 25 : 20} fill="#fff" /><circle cx={ex + 6 + (wow ? -6 : 6)} cy={-160} r={9} fill="#2a1636" stroke="none" /></g>)}
    {wow ? <ellipse cx={126} cy={-46} rx={9} ry={12} fill="#7c1f2e" /> : <path d="M108,-52 Q126,-36 142,-54" fill="none" />}</g>;
};
const Remote: React.FC<{x: number; y: number; r: number; press: number}> = ({x, y, r, press}) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`} stroke="#14121f" strokeWidth={8} strokeLinejoin="round"><path d="M-22,-88 L-40,-160" strokeLinecap="round" /><circle cx={-41} cy={-168} r={13} fill={press > 0.3 ? '#fff27a' : '#ff5a5a'} />
    <rect x={-48} y={-92} width={96} height={184} rx={22} fill="#3c3a57" /><circle cx={0} cy={-46} r={27 - press * 4} fill={press > 0.3 ? '#ff9a8a' : '#ff3b3b'} /><path d="M-22,14 h44 M-22,44 h44" stroke="#8ff0c8" strokeWidth={12} strokeLinecap="round" /></g>
);
const Waves: React.FC<{x: number; y: number; r: number; f: number}> = ({x, y, r, f}) => <g transform={`translate(${x} ${y}) rotate(${r})`} fill="none" stroke="#fff27a" strokeWidth={12} strokeLinecap="round">{[0, 1, 2].map(i => { const p = ((f * 0.055 + i / 3) % 1), q = 30 + p * 170; return <path key={i} d={`M${-q * 0.6},${-q * 0.8} A${q},${q} 0 0 1 ${q * 0.6},${-q * 0.8}`} opacity={Math.sin(p * Math.PI)} />; })}</g>;

// 1: the wasp drags the zombie by its antenna in tugs, then shows the "remote"
const ZaHook: React.FC<V> = ({f, sc}) => {
  const cut = at(sc, 'रिमोट', 1, 80) - 5, zom = at(sc, 'ज़ॉम्बी', 1, 60) - 3;
  if (f >= zom && f < cut) {
    const q = f - zom, k = ip(q, [0, 7], [0.55, 1], back), st = Math.floor(q / 9) % 2 ? 1 : -1;
    return <Svg><Rays f={f * 1.6} a="#2f9e3f" b="#7fdc3c" /><Cam z={k + 0.03 * ip(q, [7, 50], [0, 1])} cy={1300} x={shake(q, 3, 16)}>
      <ellipse cx={500} cy={1506} rx={400} ry={36} fill="#0d4a22" opacity={0.5} />
      <Roach x={511} y={1500} s={1.16} f={f * 1.5} r={st * 1.6} zombie mouth="dead" walk={q * 0.35} headTilt={Math.sin(q * 0.35) * 9} ants={[[[190, -470], [70 + Math.sin(f * 0.3) * 30, -500]], [[340, -470], [400, -430 + Math.sin(f * 0.33) * 24]]]} />
    </Cam></Svg>;
  }
  if (f < cut) {
    const p = (f % 22) / 22, yk = ip(p, [0, 0.22, 1], [0, 1, 0], io), gx = 14 * yk;
    const R = {x: 380 + 16 * yk, y: 1500 - 5 * yk, s: 0.86, r: -9 + 2 * yk}, A = {x: 795 + 14 * yk, y: 1140, s: 0.84, r: 6 + 6 * yk}, g: P = [602 + gx, 1040 - 6 * yk], g2: P = [640 + gx, 1072 - 6 * yk];
    return <Svg><Night f={f} dx={f * 3.4} hill="M0,1520 Q480,1470 660,1230 Q780,1120 1080,1130 V1920 H0 Z" moon={[330, 900]} />
      <Shadow x={390} y={1490} w={270} r={-9} />
      <Roach {...R} f={f} zombie mouth="dead" walk={f * 0.42} headTilt={8 + Math.sin(f * 0.2) * 5 + yk * 6} ants={[[[60, -400 + Math.sin(f * 0.2) * 20], [120 + Math.sin(f * 0.23) * 26, -500]], [loc([730 - 60 * yk, 1150 - 30 * yk], R.x, R.y, R.s, R.r), loc([g[0] - 32, g[1] - 30], R.x, R.y, R.s, R.r)]]} />
      <Wasp {...A} f={f} flip mouth="laugh" walk={f * 0.42} look={[0.7, 0.6]} hand={loc(g, A.x, A.y, A.s, A.r, true)} hand2={loc(g2, A.x, A.y, A.s, A.r, true)} />
      {[g, g2].map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={19} fill="#0fb58c" stroke={WL} strokeWidth={7} />)}
    </Svg>;
  }
  const q = f - cut, n = Math.floor(q / 20), c = (q % 20) / 20, press = ip(c, [0, 0.12, 0.35], [0, 1, 0]), A = {x: 700, y: 1500, s: 1.18}, h: P = [500, 1330];
  const hop = ip(c, [0.1, 0.35, 0.6], [0, 1, 0], io), x = ip(q, [0, 9], [90, 0], back), th = `M548,1366 L${lerp(530, 514, press)},${lerp(1318, 1300, press)}`;
  return <Svg><Night f={f} moon={[760, 880]} hill="M0,1130 Q260,1090 560,1180 Q700,1400 1080,1400 V1920 H0 Z" />
    <Shadow x={300} y={1150} w={200 - hop * 40} />
    <Roach x={305} y={1150 - 44 * hop} s={0.6} f={f} r={hop * (n % 2 ? 7 : -7)} zombie flip={n % 2 === 1} mouth="dead" walk={q * 0.9} headTilt={Math.sin(q * 0.5) * 10} ants={[[[200, -400], [120, -430 - 40 * hop]], [[340, -400], [400, -390 - 50 * hop]]]} />
    <g transform={`translate(${x} 0)`}><Shadow x={690} y={1506} w={220} />
      <Wasp {...A} f={f} flip mouth="laugh" r={Math.sin(q * 0.3) * 2} look={[0.5, -0.5]} hand={loc([560, 1390], A.x, A.y, A.s, 0, true)} hand2={[40, -20]} />
      <Remote x={h[0]} y={h[1]} r={-14} press={press} /><circle cx={536} cy={1376} r={27} fill="#0fb58c" stroke={WL} strokeWidth={8} /><path d={th} stroke={WL} strokeWidth={30} strokeLinecap="round" /><path d={th} stroke="#0fb58c" strokeWidth={17} strokeLinecap="round" /></g>
    <Waves x={436} y={1170} r={-18} f={q} />
  </Svg>;
};

// 2: the cool cockroach struts, the small wasp lands behind it; then the wasp and its plan
const ZaSmall: React.FC<V> = ({f, sc}) => {
  const land = at(sc, 'छोटी', 1, 26), cut = at(sc, 'प्लान', 1, 60) - 5;
  if (f < cut) {
    const k = ip(f, [land - 18, land], [0, 1], out3), x = ip(f, [0, land], [425, 455]), bop = Math.abs(Math.sin(f * 0.26)) * 10, sq = shake(f, land, 5, 14);
    return <Svg><Night f={f} moon={[700, 900]} /><g transform={`translate(880 1440) scale(1 ${1 + sq * 0.01})`}><Mushroom x={0} y={0} s={1.9} /></g>
      <Shadow x={x - 25} y={1500} w={310} />
      <Wasp x={lerp(1230, 845, k)} y={lerp(720, 1072, k) - Math.sin(k * Math.PI) * 60} s={0.62} f={f} flip fly={f < land} r={(1 - k) * -14} mood="sly" look={[0.7, 0.6]} hand={[150, -10]} />
      <Roach x={x} y={1500 - bop} s={0.98} f={f} shades walk={f < land ? f * 0.45 : undefined} headTilt={Math.sin(f * 0.26) * 6} ants={[[[230, -470], [50 + Math.sin(f * 0.2) * 24, -500]], [[290, -430], [190 + Math.sin(f * 0.2 + 1) * 24, -550]]]} />
    </Svg>;
  }
  const q = f - cut, k = ip(q, [0, 10], [0.7, 1], back), rub = Math.sin(q * 0.8) * 13, b = ip(q, [8, 18], [0, 1], back);
  return <Svg><Rays f={f} a="#7b2fd0" b="#9a4bea" />
    <Cam z={k} cy={1490}><ellipse cx={560} cy={1500} rx={330} ry={34} fill="#3a1170" opacity={0.6} />
      <Wasp x={590} y={1500 + shake(q, 0, 8)} s={1.5} f={f} mouth="laugh" r={Math.sin(q * 0.5) * 2} look={[Math.sin(q * 0.12) * 0.7, 0.5]} hand={[176 + rub, -120 - rub * 0.4]} hand2={[172 - rub, -96 + rub * 0.4]} /></Cam>
    <g transform={`translate(330 800) scale(${b}) translate(-330 -800)`}><g fill="#fff" stroke="#2a1636" strokeWidth={9}><circle cx={596} cy={948} r={15} /><circle cx={548} cy={908} r={23} /><ellipse cx={345} cy={790} rx={218} ry={134} /></g>
      <Roach x={330} y={862} s={0.44} f={f} zombie mouth="dead" ants={[[[200, -360], [130, -390]], [[330, -360], [400, -330]]]} /></g>
  </Svg>;
};

// 3: first sting = front legs go numb; second sting = brain
const LIMP = (f: number): Leg[] => [[[110, -90], [186, -58 + Math.sin(f * 0.9) * 5], [262, -14]], LEGS[1], LEGS[2]];
const BRAIN = 'M-120,20 C-150,-40 -100,-90 -62,-80 C-40,-120 20,-120 36,-92 C80,-110 130,-60 116,-20 C140,30 96,76 54,66 C30,96 -30,92 -46,70 C-90,84 -128,56 -120,20 Z';
const ZaSting: React.FC<V> = ({f, sc}) => {
  const d1 = at(sc, 'डंक', 1, 22), d2 = at(sc, 'डंक', 2, 62), num = at(sc, 'सुन्न', 1, 44);
  const k = ip(f, [d1 - 12, d1], [0, 1], in2), hit = f >= d1, z = ip(f, [d2 + 14, d2 + 24], [0, 1]), limp = ip(f, [d1 + 4, d1 + 14], [0, 1]);
  const th = Math.max(ip(f, [d1 - 3, d1, d1 + 8], [0, 1, 0]), ip(f, [d2 - 3, d2, d2 + 12], [0, 1, 0])), so = f - d1;
  const Rr = {x: 435, y: 1500, s: 1, r: 3.5 * limp + shake(f, d2, 3)};
  const wx = lerp(790, 410, k) + (hit ? 0 : Math.sin(f * 0.5) * 12), wy = lerp(900, 1322, k) + (hit ? limp * 14 : Math.cos(f * 0.7) * 12);
  const ants: [P, P][] = [[[190, -360 + Math.sin(f * 0.8) * 14], [60, -420 + Math.sin(f * 0.7) * 26]], [[400, -330], [460, -210 + Math.sin(f * 0.75) * 22]]];
  const inset = ip(f, [d2 - 9, d2 - 1], [0, 1], back), stab = ip(f, [d2 - 1, d2 + 2], [0, 1], in2), green = ip(f, [d2 + 2, d2 + 30], [0, 190], out3);
  return <Svg><Cam x={shake(f, d1, 18) + shake(f, d2, 20)} y={shake(f, d1, -12)} z={1.02 + 0.04 * ip(f, [d1, d1 + 5, d1 + 24], [0, 1, 0])}><Night f={f} moon={[330, 860]} />
    <Shadow x={415} y={1500} w={330} />
    {z < 1 && <Roach {...Rr} f={f} mood={hit ? 'scared' : 'soft'} mouth={hit ? 'shock' : 'smile'} legs={hit ? LIMP(f) : LEGS} headTilt={hit ? -4 + limp * 10 : Math.sin(f * 0.26) * 5} look={[0.1, -0.8]} ants={ants}
      shadesAt={so < 0 ? [0, 0, 0] : so < 26 ? [so * 9, -so * 26 + so * so * 1.25, so * 17] : undefined} />}
    {z > 0 && <g opacity={z}><Roach {...Rr} f={f} zombie mouth="dead" legs={LIMP(0)} headTilt={6} ants={ants} /></g>}
    <Star x={560} y={1290} k={(f - d1) / 12} s={0.9} />
    <Wasp x={wx} y={wy} s={0.86} f={f} fly flip sting={k > 0.3} thrust={th} r={(1 - k) * -10 + th * -5} mood="angry" mouth={hit ? 'laugh' : 'grin'} hand={[120, -20]} hand2={[60, -20]} />
    {f > num - 3 && f < d2 - 4 && [0, 1, 2].map(i => <path key={i} d="M0,0 l16,-20 l12,18 l16,-20" transform={`translate(${640 + i * 62} ${1548 + (i % 2) * 22}) scale(${ip(f, [num - 3 + i * 3, num + 4 + i * 3], [0, 1.3], back)})`} fill="none" stroke="#fff27a" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />)}
    <g transform={`translate(764 1190) scale(${inset}) translate(-764 -1190)`}><path d="M764,1190 L700,1280 L830,1180 Z" fill="#fff" stroke="#2a1636" strokeWidth={8} strokeLinejoin="round" />
      <g transform="translate(796 1010)"><circle r={196} fill="#fff" stroke="#2a1636" strokeWidth={14} /><circle r={176} fill="#ffe0ea" /><clipPath id="zbrain"><path d={BRAIN} /></clipPath>
        <g transform={`scale(${1 + shake(f, d2, 0.12, 16) + Math.sin(f * 0.35) * 0.02})`}><path d={BRAIN} fill="#ff8fb0" stroke="#8c2350" strokeWidth={9} />
          <circle cx={-4} cy={-24} r={green} fill="#8cf04a" opacity={0.85} clipPath="url(#zbrain)" />
          <path d="M0,-98 Q-20,-50 6,-14 T0,78 M-88,-30 q30,-22 48,8 M-84,30 q34,-14 46,14 M44,-56 q34,-6 34,26 M40,24 q32,-16 52,6" fill="none" stroke="#8c2350" strokeWidth={8} strokeLinecap="round" /></g>
        <path d="M-134,-134 L0,-24 L-104,-152 Z" transform={`translate(${(1 - stab) * -34} ${(1 - stab) * -30})`} fill="#0fb58c" stroke={WL} strokeWidth={8} strokeLinejoin="round" /></g></g>
  </Cam></Svg>;
};

// 4: free to go, but it just stands there; even a snail gets away
const ZaFree: React.FC<V> = ({f, dur, sc}) => {
  const w = at(sc, 'चल', 1, 20), stop = w + 20, run = at(sc, 'भागता', 1, 60), x = ip(f, [0, stop], [340, 412]), go = ip(f, [run - 6, run], [0, 1]), dots = f < stop ? 0 : Math.floor((f - stop) / 7) % 4;
  const pul = 1 + 0.06 * Math.max(0, Math.sin(f * 0.42)) * go, b = ip(f, [stop - 4, stop + 5], [0, 1], back), sn = ip(f, [run - 34, dur], [-150, 830]);
  return <Svg><Night f={f} moon={[360, 880]} />
    <g transform={`translate(768 1420) rotate(${Math.sin(f * 0.5) * 3 * go})`}><rect x={-18} y={-420} width={36} height={430} fill="#a8642c" stroke="#4a2410" strokeWidth={8} /><g transform={`translate(0 -480) scale(${pul}) translate(0 480)`}><path d="M-190,-570 H110 L190,-480 L110,-390 H-190 Z" fill="#ffd23d" stroke="#4a2410" strokeWidth={10} strokeLinejoin="round" /><text x={-28} y={-448} textAnchor="middle" fontFamily={TITLE_FONT} fontWeight={800} fontSize={78} fill="#2a1636">BHAAG!</text></g></g>
    <Shadow x={x - 8} y={1530} w={300} />
    <Roach x={x} y={1530} s={0.92} f={f} zombie mouth="dead" walk={f < stop ? f * 0.36 : undefined} headTilt={10 + Math.sin(f * 0.13) * 8} ants={[[[190, -460], [40 + Math.sin(f * 0.12) * 20, -380]], [[380, -440], [440, -270 + Math.sin(f * 0.15) * 16]]]} />
    <g transform={`translate(560 1130) scale(${b}) translate(-560 -1130)`}><g fill="#fff" stroke="#2a1636" strokeWidth={8}><circle cx={560} cy={1120} r={15} /><circle cx={510} cy={1070} r={25} /><ellipse cx={350} cy={920} rx={180} ry={112} /></g>
      {[0, 1, 2].map(i => <circle key={i} cx={290 + i * 60} cy={922} r={i < dots ? 17 : 7} fill="#2a1636" />)}</g>
    <Snail x={sn} y={1690} s={0.95} f={f} wow={f > run - 8 && f < run + 20} />
  </Svg>;
};

// 5: walkies, by the antenna
const ZaLeash: React.FC<V> = ({f, dur, sc}) => {
  const dog = at(sc, 'कुत्ते', 1, 50), k = ip(f, [dog - 3, dog + 6], [0, 1], back), bob = Math.abs(Math.sin(f * 0.42)) * 9, R = {x: 330, y: 1500 - bob, s: 0.78}, A = {x: 848, y: 1500 - Math.abs(Math.cos(f * 0.42)) * 8, s: 0.82}, g: P = [A.x + 84, A.y - 128];
  const sign = 1560 - (f - (dur - 112)) * 9;
  return <Svg><Night f={f} dx={200 + f * 9} moon={[560, 880]} />
    <g transform={`translate(${sign} 1420)`}><rect x={-15} y={-330} width={30} height={340} fill="#a8642c" stroke="#4a2410" strokeWidth={8} /><rect x={-170} y={-460} width={340} height={140} rx={16} fill="#ffd23d" stroke="#4a2410" strokeWidth={10} /><text x={0} y={-364} textAnchor="middle" fontFamily={TITLE_FONT} fontWeight={800} fontSize={70} fill="#2a1636">Mera Bil</text></g>
    <Shadow x={325} y={1506} w={260} /><Shadow x={840} y={1506} w={150} />
    <Roach {...R} f={f} zombie mouth="dead" walk={f * 0.42} dog={k} headTilt={4 + Math.sin(f * 0.42) * 5} ants={[[[180, -420], [80 + Math.sin(f * 0.3) * 24, -400]], [loc([690, 1120 + Math.sin(f * 0.42) * 26], R.x, R.y, R.s), loc(g, R.x, R.y, R.s)]]} />
    {k > 0 && [0, 1].map(i => <path key={i} d="M0,0 q-22,-22 -6,-48" transform={`translate(${78 + i * 26} ${1360 - i * 22}) rotate(${-30 + Math.sin(f * 0.9) * 26})`} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={Math.min(1, k)} />)}
    <Wasp {...A} f={f} walk={f * 0.42} mood="sly" mouth="grin" look={[ip(Math.sin(f * 0.07), [-1, 1], [-0.9, 0.5]), 0.2]} hand={[84, -128]} hand2={[70, -112]} />
    <circle cx={g[0]} cy={g[1]} r={20} fill="#0fb58c" stroke={WL} strokeWidth={7} />
  </Svg>;
};

// 6: egg on the leg, door shut, lunch is served
const HOLE = 'M560,955 C570,1080 500,1090 300,1130 C90,1160 80,1300 90,1450 C110,1640 340,1660 560,1650 C840,1650 990,1600 990,1420 C990,1240 900,1160 780,1120 C720,1090 730,1040 740,955 Z';
const ZaBurrow: React.FC<V> = ({f, sc}) => {
  const egg = at(sc, 'अंडा', 1, 18), door = at(sc, 'दरवाज़ा', 1, 50), eat = at(sc, 'यही', 1, 85);
  const e = ip(f, [egg - 2, egg + 7], [0, 1], back), s1 = ip(f, [egg + 12, egg + 20], [0, 1], in2), s2 = ip(f, [egg + 17, egg + 25], [0, 1], in2), D = ip(f, [door - 7, door + 2], [0, 1], in2), dark = ip(f, [door, door + 10], [0, 0.34]), c = ip(f, [eat, eat + 9], [0, 1], back);
  const wob = Math.sin(f * 0.3) * (3 + c * 5), done = f > door + 4, push = ip(f, [door - 16, door - 6, door + 6], [0, 1, 0]), e1 = Math.min(1, e);
  return <Svg><Cam y={shake(f, door + 2, 18)} z={1.02 + 0.03 * ip(f, [eat, eat + 40], [0, 1])} cy={1300}><Night f={f} hill="M0,960 Q540,930 1080,960 V1920 H0 Z" moon={[330, 860]} />
    <path d="M0,1010 Q540,985 1080,1010 V2000 H0 Z" fill="#8a5130" />
    {Array.from({length: 34}).map((_, i) => <ellipse key={i} cx={random(`p${i}`) * 1080} cy={1060 + random(`q${i}`) * 840} rx={14 + random(`z${i}`) * 26} ry={10 + random(`z${i}`) * 14} fill="#a56a42" />)}
    <path d={HOLE} fill="#3b1c3f" stroke="#5a2f1c" strokeWidth={14} strokeLinejoin="round" />
    {D < 1 && <path d="M570,960 L730,960 L830,1600 L470,1600 Z" fill="#ffe9a0" opacity={0.28 * (1 - D)} />}
    <Shadow x={510} y={1590} w={320} />
    <Roach x={530} y={1590} s={0.98} f={f} zombie mouth="dead" headTilt={6 + Math.sin(f * 0.1) * 5} egg={e} ants={[[[230, -390], [130, -400 + Math.sin(f * 0.13) * 12]], [[330, -400], [410, -300 + Math.sin(f * 0.13) * 14]]]} />
    <path d={HOLE} fill="#12041c" opacity={dark} />
    <Wasp x={812 - push * 16} y={955} s={0.7} f={f} flip r={done ? Math.sin(f * 0.4) * 3 : push * -8} mood="sly" mouth={done ? 'laugh' : 'grin'} look={[0.5, 0.8]} hand={done ? [150 + Math.sin(f * 0.9) * 12, -120] : [170, -70 - 40 * (1 - D)]} hand2={done ? [146 - Math.sin(f * 0.9) * 12, -96] : [130, -60]} />
    <g stroke="#3d3a52" strokeWidth={8}>{D > 0 && <ellipse cx={lerp(615, 646, D)} cy={lerp(660, 912, D)} rx={96} ry={58} transform={`rotate(${(1 - D) * 40} 646 912)`} fill="#b9b6cf" />}
      {s1 > 0 && <ellipse cx={574} cy={lerp(760, 1000, s1)} rx={36} ry={28} fill="#9d9ab8" />}{s2 > 0 && <ellipse cx={720} cy={lerp(760, 1004, s2)} rx={36} ry={28} fill="#9d9ab8" />}</g>
    <Puff x={646} y={960} k={(f - door - 2) / 18} s={1.3} />
    {e > 0 && <g><path d={`M392,1250 L${lerp(392, 690, e1)},${lerp(1250, 1500, e1)}`} stroke="#fff" strokeWidth={8} strokeDasharray="18 14" strokeLinecap="round" />
      <g transform={`translate(310 1190) scale(${e * (1 + 0.12 * c)})`}><circle r={128} fill="#ffd23d" stroke="#fff" strokeWidth={12} />
        <g transform={`rotate(${wob} 0 10)`}><path d="M0,-96 C38,-96 54,-36 46,-10 C38,20 -38,20 -46,-10 C-54,-36 -38,-96 0,-96 Z" fill="#fffef0" stroke="#7a7350" strokeWidth={8} />
          {c > 0 && <g transform={`translate(0 -40) scale(${c})`}><circle cx={-15} r={11} fill="#2a1636" /><circle cx={17} r={11} fill="#2a1636" /><circle cx={-12} cy={-4} r={4} fill="#fff" /><circle cx={20} cy={-4} r={4} fill="#fff" /><path d="M-14,20 Q2,36 18,20 Z" fill="#c0304a" stroke="#2a1636" strokeWidth={4} /></g>}</g>
        {c > 0 && <g transform={`scale(${c})`} stroke="#2a1636" strokeWidth={8} strokeLinecap="round" fill="none"><path d="M-82,14 L-82,-34 M-98,-68 V-46 Q-98,-32 -82,-32 Q-66,-32 -66,-46 V-68 M-82,-68 V-40" transform={`rotate(${Math.sin(f * 0.5) * 10} -82 0)`} /><path d="M82,14 V-20 M82,-20 V-72 Q104,-50 96,-20 Z" fill="#e8f1ff" transform={`rotate(${-Math.sin(f * 0.5) * 10} 82 0)`} /></g>}
        <text y={74} textAnchor="middle" fontFamily={TITLE_FONT} fontWeight={800} fontSize={c > 0.5 ? 54 : 62} fill="#2a1636">{c > 0.5 ? 'Yummy!' : 'Anda!'}</text></g></g>}
  </Cam></Svg>;
};

// 7: the twist: some cockroaches kick back
const mix = (a: P, b: P, t: number): P => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const ZaKick: React.FC<V> = ({f, sc}) => {
  const k0 = at(sc, 'लात', 1, 56), rec = ip(f, [k0 + 9, k0 + 17], [0, 1], io), cock = ip(f, [k0 - 16, k0 - 4], [0, 1], io) * (1 - rec), big = ip(f, [k0 - 3, k0], [0, 1]) * (1 - rec), q = f - k0;
  const ap = ip(f, [4, k0 - 6], [0, 1], io), h0 = at(sc, 'हार', 1, 36), lunge = ip(f, [h0 - 7, h0, h0 + 14], [0, 1, 0], io), hop = Math.sin(Math.PI * ip(f, [h0 - 4, h0 + 12], [0, 1])), fly = ip(q, [2, 22], [0, 1], Easing.out(Easing.quad)), r = 14 * Math.max(big, cock * 0.5);
  const K: Leg = [mix(LEGS[2][0], [-130, -100], cock), mix(mix(LEGS[2][1], [-150, -190], cock), [-230, -170], big), mix(mix(LEGS[2][2], [-90, -110], cock), [-330, -330], big)];
  const wx = q < 0 ? lerp(230, 330, ap) + lunge * 110 + Math.sin(f * 0.4) * 10 : lerp(330, 200, fly), wy = q < 0 ? lerp(860, 1010, ap) + lunge * 130 + Math.cos(f * 0.5) * 14 : lerp(1010, 700, fly), ws = q < 0 ? 0.68 : 0.68 * (1 - fly * 0.96);
  const sh = q > 13 ? ip(q, [13, 21], [0, 1], in2) : 0;
  return <Svg><Cam x={shake(f, k0, 24, 16)} y={shake(f, k0, -14, 16)} z={1.02 + 0.05 * ip(q, [0, 3, 20], [0, 1, 0])}>
    {q >= 0 && q < 5 ? <Rays f={f} a="#ffb02e" b="#ffe23d" /> : <Night f={f} moon={[720, 880]} />}
    <Shadow x={620} y={1506} w={290 - hop * 60} />
    <Roach x={605 + hop * 22} y={1496 - hop * 74} s={0.92} f={f} r={r} mood={q > 12 ? 'soft' : cock > 0 || f > h0 + 8 ? 'angry' : f > h0 - 8 ? 'scared' : 'sly'} mouth={q >= -2 && q < 13 ? 'yell' : f > h0 - 6 && f < h0 + 8 ? 'shock' : 'smile'} look={[-0.9, -0.4]} headTilt={cock > 0 ? -6 * cock : Math.sin(f * 0.2) * 5}
      legs={[LEGS[0], LEGS[1], K]} far={FAR} shadesAt={sh > 0 ? [0, lerp(-420, 0, sh), (1 - sh) * -50] : undefined} ants={[[[240, -440], [90, -500 + Math.sin(f * 0.3) * 16]], [[320, -420], [340, -350 + Math.sin(f * 0.3) * 12]]]} />
    {ws > 0.05 && <Wasp x={wx} y={wy} s={ws} f={f} fly r={q < 0 ? 6 : -32 - q * 26} dizzy={q >= 0} mood="angry" mouth={q >= 0 ? 'shock' : 'laugh'} hand={q < 0 ? [190, -90 + Math.sin(f * 0.6) * 20] : [190, -190]} hand2={q < 0 ? [150, -40] : [150, -60]} />}
    {q > 18 && <path d="M0,-70 Q6,-6 70,0 Q6,6 0,70 Q-6,6 -70,0 Q-6,-6 0,-70 Z" transform={`translate(200 700) rotate(${q * 4}) scale(${ip(q, [18, 23, 32], [0, 1.3, 0])})`} fill="#fff" />}
    <Star x={378} y={1165} k={q < 0 ? 0 : (q + 1) / 16} s={1.05} />
  </Cam></Svg>;
};

// 8: the question, as two pictures
const Panel: React.FC<{y: number; k: number; c: string; hot: boolean; t: string; f: number; children: React.ReactNode}> = ({y, k, c, hot, t, f, children}) => (
  <g transform={`translate(540 ${y}) scale(${k * (hot ? 1.03 + Math.sin(f * 0.5) * 0.012 : 0.97)})`}><rect x={-450} y={-190} width={900} height={380} rx={46} fill={c} stroke={hot ? '#ffe23d' : '#2a1636'} strokeWidth={16} />{children}
    <text x={214} y={32} textAnchor="middle" fontFamily={TITLE_FONT} fontWeight={800} fontSize={84} fill="#fff" stroke="#2a1636" strokeWidth={18} paintOrder="stroke" strokeLinejoin="round">{t}</text></g>
);
const ZaAsk: React.FC<V> = ({f, sc}) => {
  const a = at(sc, 'लात', 1, 22), b = at(sc, 'भागते', 1, 48), ka = ip(f, [0, 10], [0, 1], back), kb = ip(f, [5, 15], [0, 1], back), on = f >= b - 3 ? 2 : f >= a - 3 ? 1 : 0, kick = Math.max(0, Math.sin(f * 0.42));
  return <Svg><Night f={f} moon={[540, 900]} />
    <Panel f={f} y={840} k={ka} c="#ff5a4a" hot={on === 1} t="LAAT!"><Roach x={-222} y={146} s={0.53} f={f} r={9 * kick} mood="angry" mouth="yell" look={[-0.8, -0.3]} legs={[LEGS[0], LEGS[1], [[-130, -100], [lerp(-160, -230, kick), lerp(-190, -170, kick)], [lerp(-120, -330, kick), lerp(-100, -300, kick)]]]} ants={[[[230, -380], [120, -440]], [[320, -380], [390, -330]]]} /></Panel>
    <Panel f={f} y={1260} k={kb} c="#1f8fe0" hot={on === 2} t="BHAAG!"><g opacity={0.8}>{[0, 1, 2].map(i => <path key={i} d={`M${-400 + ((f * 9 + i * 40) % 60)},${-20 + i * 56} h${-20 - i * 8}`} stroke="#fff" strokeWidth={12} strokeLinecap="round" />)}</g>
      <Roach x={-214} y={146 - Math.abs(Math.sin(f * 0.9)) * 16} s={0.53} f={f} mood="scared" mouth="shock" walk={f * 1.1} look={[-0.6, 0]} headTilt={Math.sin(f * 0.9) * 6} ants={[[[160, -360], [40, -330]], [[230, -400], [100, -400]]]} /></Panel>
    <g transform={`translate(540 ${1590 + Math.sin(f * 0.35) * 14})`}><path d="M-34,-60 H34 V0 H78 L0,84 L-78,0 H-34 Z" fill="#ffe23d" stroke="#2a1636" strokeWidth={12} strokeLinejoin="round" /></g>
  </Svg>;
};
export const ZOMBIE_VISUALS: Record<string, React.FC<V>> = {
  zb_hook: ZaHook, zb_small: ZaSmall, zb_sting: ZaSting, zb_free: ZaFree, zb_leash: ZaLeash, zb_burrow: ZaBurrow, zb_kick: ZaKick, zb_ask: ZaAsk,
};
