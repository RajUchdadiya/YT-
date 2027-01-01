import React from 'react';
import {Easing} from 'remotion';
import {Scene} from '../types';
import {ip} from './ElephantRig';
import {at, talk, shake, Cam} from './DadiUlluScenes';
import {Svg} from './ZombieScenes';
import {Cel, Foliage, Fireflies, Ground, Guava, House, LINE, Matka, Moon, NearLeaves, NightSky, FarTrees, Person, Pt, RIM, Torch, uid, DAWN_LEAF} from './GaonArt';

// "Ped Par Ulta Latka Bhoot" (ulta_bhoot_hi, Hindi channel, 2026-12-30): first Short with Dadi, Gopu and Chutki in the "Gaon" look.
// The ghost is an Indian flying fox (Pteropus medius): fox-like face, eats fruit and nectar (never blood), sleeps hanging upside down.
type V = {f: number; dur: number; sc: Scene; fps: number};
const io = Easing.inOut(Easing.quad), out = Easing.out(Easing.back(1.5));

// ---------- bat head, upright, about 190 wide, origin = face centre ----------
export const BatHead: React.FC<{hat?: boolean; glow?: number; look?: Pt; blink?: number; fruit?: boolean; cute?: boolean; dark?: boolean; f?: number}> = ({hat, dark, glow = 0, look = [0, 0], blink = 0, fruit, cute, f = 0}) => {
  const u = uid(), tw = Math.sin(f * 0.2) > 0.94 ? 8 : 0;
  // dark = only a black shape with burning eyes: keeps the "ghost" a mystery until the torch scene
  if (dark) return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs><radialGradient id={`g${u}`}><stop offset="0" stopColor="#fff27a" stopOpacity={0.95} /><stop offset="0.35" stopColor="#ffb52e" stopOpacity={0.45} /><stop offset="1" stopColor="#ff8a1e" stopOpacity={0} /></radialGradient></defs>
      {[-1, 1].map(d => <Cel key={d} d={`M${d * 34},-66 C${d * 30},-120 ${d * 56},-156 ${d * 76},-152 C${d * 98},-140 ${d * 98},-90 ${d * 78},-48Z`} base="#33264e" shade="#1a1230" rw={10} />)}
      <Cel d="M0,-100 C22,-104 60,-90 78,-62 L92,-58 L90,-36 L104,-24 L92,-10 L100,8 L84,14 L86,32 L64,36 C50,50 46,66 36,82 C24,98 -24,98 -36,82 C-46,66 -50,50 -64,36 L-86,32 L-84,14 L-100,8 L-92,-10 L-104,-24 L-90,-36 L-92,-58 L-78,-62 C-60,-90 -22,-104 0,-100Z" base="#2f2348" shade="#18102c" rw={14} />
      {[-1, 1].map(d => <g key={d} transform={`translate(${d * 47} -14)`}><circle r={110} fill={`url(#g${u})`} opacity={glow} /><path d={`M${-d * 32},2 Q${d * 2},-34 ${d * 34},-22 Q${d * 32},24 0,24 Q${-d * 22},22 ${-d * 32},2Z`} fill="#fff06a" stroke="#ff9a1e" strokeWidth={5} /><ellipse cx={look[0] * 6} cy={-2 + look[1] * 6} rx={6} ry={16} fill="#1c0c18" /></g>)}
    </g>
  );
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs><radialGradient id={`f${u}`} cx="0.55" cy="0.3" r="0.8"><stop offset="0" stopColor="#f0a04c" /><stop offset="0.55" stopColor="#c86a2c" /><stop offset="1" stopColor="#8a3d22" /></radialGradient>
        <radialGradient id={`i${u}`} cx="0.5" cy="0.65" r="0.65"><stop offset="0" stopColor="#ffe45c" /><stop offset="0.6" stopColor="#f59a1e" /><stop offset="1" stopColor="#8a3a10" /></radialGradient>
        <radialGradient id={`g${u}`}><stop offset="0" stopColor="#ffee70" stopOpacity={0.85} /><stop offset="0.45" stopColor="#ffb52e" stopOpacity={0.3} /><stop offset="1" stopColor="#ff9a1e" stopOpacity={0} /></radialGradient></defs>
      {[-1, 1].map(d => <g key={d} transform={`rotate(${d * (14 + tw)} ${d * 50} -70)`}><Cel d={`M${d * 34},-66 C${d * 30},-120 ${d * 56},-156 ${d * 76},-152 C${d * 98},-140 ${d * 98},-90 ${d * 78},-48Z`} base="#5c3040" shade="#331a2c" rw={9}><path d={`M${d * 48},-70 C${d * 46},-108 ${d * 62},-134 ${d * 74},-134 C${d * 84},-124 ${d * 82},-90 ${d * 70},-62Z`} fill="#b5646a" opacity={0.8} /></Cel></g>)}
      <Cel d="M0,-100 C22,-104 60,-90 78,-62 L92,-58 L90,-36 L104,-24 L92,-10 L100,8 L84,14 L86,32 L64,36 C50,50 46,66 36,82 C24,98 -24,98 -36,82 C-46,66 -50,50 -64,36 L-86,32 L-84,14 L-100,8 L-92,-10 L-104,-24 L-90,-36 L-92,-58 L-78,-62 C-60,-90 -22,-104 0,-100Z" base={`url(#f${u})`} shade="#7a3420">
        <path d="M-88,-40 C-70,-46 -30,-30 -22,8 C-30,30 -60,34 -92,14Z M88,-40 C70,-46 30,-30 22,8 C30,30 60,34 92,14Z" fill="#6e3020" opacity={0.6} />
        <path d="M0,-34 C26,-20 38,28 38,60 C34,92 -34,92 -38,60 C-38,28 -26,-20 0,-34Z" fill="#f2c187" /><path d="M0,-34 C10,-20 14,10 14,34 H-14 C-14,10 -10,-20 0,-34Z" fill="#ffe0b0" opacity={0.7} />
        <path d="M-30,-86 l6,16 M-8,-92 l3,18 M16,-90 l-2,17 M38,-80 l-7,15 M-54,-72 l8,13 M58,-66 l-9,12" stroke="#ffc878" strokeWidth={5} opacity={0.8} />
      </Cel>
      {[-1, 1].map(d => <g key={d} transform={`translate(${d * 47} -14)`}>
        {glow > 0 && <circle r={96} fill={`url(#g${u})`} opacity={glow} />}
        {blink > 0.6 ? <path d="M-26,2 Q0,20 26,2" stroke={LINE} strokeWidth={8} fill="none" /> : <>
          <circle r={31} fill="#25101a" /><circle r={26} fill={`url(#i${u})`} /><ellipse cx={look[0] * 8} cy={look[1] * 8} rx={cute ? 15 : 8} ry={cute ? 17 : 17} fill="#160810" /><circle cx={10} cy={-11} r={8} fill="#fff" /><circle cx={-9} cy={10} r={4} fill="#fff" opacity={0.8} />
          {!cute && <path d={`M${-d * 34},-10 L${d * 32},-34`} stroke="#4c2018" strokeWidth={13} />}</>}
      </g>)}
      {fruit && <Guava x={2} y={96} s={1.5} r={-12} bite />}
      <path d="M-20,40 C-18,26 18,26 20,40 C20,54 8,60 0,60 C-8,60 -20,54 -20,40Z" fill="#2c1420" stroke={LINE} strokeWidth={4} /><path d="M-9,36 q8,-6 16,0" stroke="#8d6078" strokeWidth={5} fill="none" /><path d="M-9,48 l4,3 M9,48 l-4,3" stroke="#000" strokeWidth={5} />
      <path d={fruit ? 'M0,60 V68 M-30,70 Q-16,62 0,68 Q16,62 30,70' : 'M0,60 V70 M-26,68 Q-12,82 0,70 Q12,82 26,68'} stroke={LINE} strokeWidth={5} fill="none" />
      {!cute && !fruit && <path d="M-15,75 l4,13 l5,-11 M15,75 l-4,13 l-5,-11" fill="#fff" stroke={LINE} strokeWidth={2.5} />}
      {hat && <Hat />}
    </g>
  );
};
// gardener's straw hat with a red band (head coordinates)
const Hat = () => <g><Cel d="M-66,-88 C-70,-176 70,-176 66,-88 Q0,-66 -66,-88Z" base="#ffd873" shade="#c98a34" rw={10}><path d="M-80,-104 Q0,-80 80,-104 V-76 Q0,-54 -80,-76Z" fill="#e0303f" /></Cel><Cel d="M-136,-70 C-120,-98 -70,-92 0,-84 C70,-92 120,-98 136,-70 C100,-48 50,-52 0,-52 C-50,-52 -100,-48 -136,-70Z" base="#ffe08a" shade="#c98a34" rw={9}><path d="M-110,-72 Q0,-60 110,-72" stroke="#c98a34" strokeWidth={4} fill="none" /></Cel></g>;
const Feet = () => <g stroke={LINE} strokeLinecap="round" fill="none">{[-1, 1].map(d => <g key={d}><path d={`M${d * 24},60 L${d * 22},4`} strokeWidth={22} /><path d={`M${d * 24},60 L${d * 22},4`} stroke="#5d3b48" strokeWidth={13} /><path d={`M${d * 22 - 16},10 q-3,-28 9,-34 M${d * 22},8 q-3,-30 9,-36 M${d * 22 + 16},10 q-3,-28 9,-34`} strokeWidth={7} /></g>)}</g>;
// hanging bat, origin = feet on the branch, about 560 long. open 0 = wrapped in the wings like a blanket, 1 = wings spread (about 1000 wide)
export const Bat: React.FC<{x: number; y: number; s?: number; f?: number; open?: number; glow?: number; look?: Pt; blink?: number; fruit?: boolean; cute?: boolean; hat?: boolean; dark?: boolean; swing?: number; lit?: boolean}> = ({x, y, s = 1, f = 0, open = 0, swing = 0, lit, ...h}) => {
  const u = uid(), k = open, L = (a: number, b: number) => a + (b - a) * k;
  const wing = (d: 1 | -1) => {
    const p = (ax: number, ay: number, bx: number, by: number) => `${d * L(ax, bx)},${L(ay, by)}`;
    // wrist, then the finger tips, then back to the ankle; between tips the skin curves inwards
    const wr = p(150, 250, 232, 210), t = [p(120, 70, 508, 66), p(150, 130, 500, 268), p(150, 210, 404, 418), p(130, 330, 262, 500)], an = p(20, 380, 40, 396);
    const q = [p(140, 100, 430, 180), p(156, 170, 408, 320), p(148, 280, 312, 420), p(70, 380, 140, 410)];
    const D = `M${d * 24},56 C${p(84, 60, 80, 120)} ${p(140, 120, 170, 190)} ${wr} L${t[0]} Q${q[0]} ${t[1]} Q${q[1]} ${t[2]} Q${q[2]} ${t[3]} Q${q[3]} ${an} L${d * 10},300Z`;
    return (
      <g key={d}><Cel d={D} base={`url(#w${u})`} shade={lit ? '#4a1d33' : '#1c1230'} rw={12} dx={d * 6}>
        {t.map((q2, i) => <path key={i} d={`M${wr} L${q2}`} stroke={lit ? '#ffc07a' : '#5b4a7c'} strokeWidth={9} opacity={0.85} />)}
        {lit && t.slice(0, 3).map((q2, i) => <path key={`v${i}`} d={`M${wr} L${q[i]}`} stroke="#7c2c33" strokeWidth={3.5} opacity={0.6} />)}
      </Cel><path d={`M${wr} l${d * 14},-34 q${d * 14},-8 ${d * 18},6`} stroke={LINE} strokeWidth={9} fill="none" strokeLinecap="round" /></g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${swing + Math.sin(f * 0.07) * 1.6})`}>
      <defs><radialGradient id={`w${u}`} gradientUnits="userSpaceOnUse" cx={0} cy={260} r={L(280, 520)}><stop offset="0" stopColor={lit ? '#f0894a' : '#463a68'} /><stop offset="0.6" stopColor={lit ? '#a84440' : '#33284f'} /><stop offset="1" stopColor={lit ? '#5e2540' : '#271c40'} /></radialGradient>
        <linearGradient id={`b${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a2a34" /><stop offset="0.55" stopColor="#7c3f2c" /><stop offset="1" stopColor="#e08a3e" /></linearGradient></defs>
      {k > 0.25 && [-1, 1].map(d => wing(d as 1 | -1))}
      <Feet />
      {k > 0.25 && <Cel d="M-44,50 C-84,120 -96,240 -88,330 L-104,352 L-84,366 L-92,392 L-66,396 C-40,430 40,430 66,396 L92,392 L84,366 L104,352 L88,330 C96,240 84,120 44,50Z" base={`url(#b${u})`} shade="#4c2230"><path d={Array.from({length: 18}, (_, i) => `M${-60 + (i % 6) * 24},${130 + Math.floor(i / 6) * 80 + (i % 2) * 24} q6,16 -2,28`).join('')} stroke="#f2b068" strokeWidth={5} fill="none" opacity={0.55} /></Cel>}
      {k <= 0.25 && <g>
        <path d="M-96,372 L-118,398 L-92,402 L-98,430 L-66,424 C-40,450 40,450 66,424 L98,430 L92,402 L118,398 L96,372Z" fill={h.dark ? '#2f2348' : '#c86a2c'} stroke={LINE} strokeWidth={6} strokeLinejoin="round" />
        <Cel d="M-34,44 C-92,60 -128,160 -146,270 C-152,320 -140,366 -118,396 C-84,420 -40,404 -8,376 C30,410 88,420 120,394 C142,366 152,320 146,270 C128,160 92,60 34,44Z" base={`url(#w${u})`} shade="#150d28" rw={18}>
          <path d="M-30,60 C-60,170 -80,290 -92,404 M-22,60 C-30,180 -30,300 -40,396 M46,60 C80,170 108,280 120,392 M34,60 C62,190 76,300 74,406" stroke="#6b5a94" strokeWidth={6} fill="none" opacity={0.75} />
          <path d="M30,46 C10,160 -10,280 -8,380" stroke="#150d28" strokeWidth={12} fill="none" /><path d="M38,50 C20,160 2,280 4,378" stroke="#7f6fae" strokeWidth={4} fill="none" opacity={0.8} /></Cel>
        {[-1, 1].map(d => <path key={d} d={`M${d * 128},372 q${d * 18},22 ${d * 2},36`} stroke={LINE} strokeWidth={10} fill="none" strokeLinecap="round" />)}</g>}
      <g transform="translate(0 474) rotate(180)"><BatHead f={f} {...h} /></g>
    </g>
  );
};

// guava tree from the right side; its big branch runs across the picture at y ~ 640
export const Tree: React.FC<{f: number; tones?: typeof DAWN_LEAF; day?: boolean; dx?: number}> = ({f, tones, day, dx = 0}) => {
  const w = Math.sin(f * 0.05) * 3, b = day ? '#a8734a' : '#7a5a78', s = day ? '#6b4230' : '#38284e';
  return (
    <g transform={`translate(${dx} 0)`}>
      <Foliage k="bk" tones={tones} list={[[250, 330, 270, 190], [620, 260, 320, 200], [960, 380, 230, 220]]} dens={0.8} />
      <Cel d="M920,1560 C948,1400 950,1200 926,1010 C912,880 890,790 820,730 C660,664 380,676 90,700 L84,672 C380,632 640,606 800,650 C850,600 860,520 862,470 L930,470 C934,540 932,600 926,640 C980,600 1040,560 1120,540 L1130,610 C1060,640 1010,690 1006,790 C1000,1000 1030,1300 1096,1570 C1040,1540 1010,1580 980,1600 C960,1570 940,1580 920,1560Z" base={b} shade={s} rw={20}>
        <path d="M960,1500 C980,1300 976,1100 958,920 M1004,1480 C1010,1300 1000,1100 984,940 M930,860 C900,780 870,740 820,700 M700,660 C560,650 400,660 240,676 M890,630 C896,590 896,540 894,500" stroke={s} strokeWidth={9} fill="none" opacity={0.8} />
        <path d="M985,1180 q22,-26 34,4 q-8,34 -34,-4Z" fill={s} /></Cel>
      <g transform={`rotate(${w * 0.3} 500 300)`}><Foliage k="fr" tones={tones} list={[[120, 560, 180, 120], [400, 470, 200, 130], [760, 500, 210, 130], [1010, 560, 160, 130]]} />
        {([[150, 700, 1], [300, 640, 0.9], [812, 690, 1.05], [940, 720, 0.9], [60, 640, 0.8]] as [number, number, number][]).map(([x, y, q], i) => <g key={i}><path d={`M${x},${y - 34 * q} v-34`} stroke={LINE} strokeWidth={5} /><Guava x={x} y={y + w} s={q} /></g>)}</g>
    </g>
  );
};
export const Yard: React.FC<{f: number; tree?: boolean; moon?: [number, number, number]; house?: [number, number, number] | null}> = ({f, tree = true, moon = [700, 960, 120], house = [215, 1395, 0.78]}) => (
  <g><NightSky f={f} moon={moon} /><Ground y={1350} />{house && <House x={house[0]} y={house[1]} s={house[2]} />}{tree && <Tree f={f} />}</g>
);

// 1. the hook: the upside-down shape hangs between the two frozen children
const Hook: React.FC<V> = ({f}) => (
  <Svg><Cam z={1 + f * 0.0004} cy={1000}>
    <Yard f={f} moon={[530, 930, 175]} house={[185, 1400, 0.72]} />
    <Bat x={530} y={672} s={1.12} f={f} dark glow={0.75 + 0.25 * Math.sin(f * 0.25)} look={[0, -0.4]} />
    <Person who="gopu" x={300} y={1800} s={0.94} f={f} turn={0.7} pitch={0.9} tilt={-5} feel="scared" look={[0.5, -0.8]} L={[-96, -330]} Rr={[70, -318]} lr={-10} rr={14} lean={-4 + shake(f, 4, 1.5, 60)} />
    <Person who="chutki" x={752} y={1815} s={0.92} f={f} turn={-0.7} pitch={0.9} tilt={5} feel="wow" look={[-0.5, -0.8]} L={[-128, -330]} Rr={[100, -170]} lh="point" lr={-20} lean={3} />
    <Fireflies f={f} n={10} /></Cam><NearLeaves f={f} /></Svg>
);
// 2. Dadi: "Bhoot hai, bhoot! Roz raat mere amrood kha jaata hai!"
export const DadiSc: React.FC<V> = ({f, sc}) => {
  const j = Math.abs(Math.sin(f * 0.3)) * talk(sc, f) * 10, hit = at(sc, 'खा', 1, 95), t = f - hit, p = ip(f, [hit - 11, hit], [0, 1], Easing.in(Easing.quad)), q = ip(t, [0, 17], [0, 1]);
  const gx = t < 0 ? 640 - 125 * p : 515 + 225 * q, gy = t < 0 ? 985 + 125 * p : 1110 - 520 * q + 1190 * q * q, duck = t >= 0 && t < 10 ? Math.sin(Math.PI * t / 10) * 26 : 0;
  return (
    <Svg><Yard f={f} moon={[250, 900, 120]} house={[230, 1400, 0.8]} />
      <Bat x={640} y={664} s={0.62} f={f + 20} swing={Math.sin(f * 0.12) * 5} dark glow={0.8} look={[-0.4, -0.5]} />
      <Matka x={150} y={1500} s={1.1} /><Matka x={262} y={1536} s={0.8} />
      <Person who="dadi" x={500} y={1790 - j + duck} s={1.12} f={f} turn={-0.25} feel="scared" look={[0.2, 0.1]} talk={talk(sc, f)} Rr={[176, -500]} rh="point" rr={14} L={[-150, -330]} lh="open" lr={-34} lean={-3} />
      {([[770, 1700, 1.2, 40], [880, 1750, 1.35, -30], [230, 1790, 1.25, 120], [820, 1800, 1, 200]] as number[][]).map(([x, y, s, r], i) => <g key={i}><ellipse cx={x} cy={y + 34 * s} rx={42 * s} ry={9} fill="#08182c" opacity={0.4} /><Guava x={x} y={y} s={s} r={r} bite /></g>)}
      {f >= hit - 11 && <Guava x={gx} y={gy} s={1.05} r={f * 17 * (q < 1 ? 1 : 0) + (q < 1 ? 0 : 60)} bite />}
      <Fireflies f={f} n={8} /><NearLeaves f={f} /></Svg>
  );
};
// 3. the torch beam hits it and the blanket opens
const Open: React.FC<V> = ({f, sc}) => {
  const a = at(sc, 'टॉर्च', 1, 12), b = at(sc, 'खोल', 1, 50), k = ip(f, [b - 8, b + 5], [0, 1], out), on = f >= a ? 1 : 0, u = uid();
  return (
    <Svg><Cam x={shake(f, b, 14)}><Yard f={f} moon={[880, 1010, 90]} house={[190, 1410, 0.7]} />
      <defs><linearGradient id={u} gradientUnits="userSpaceOnUse" x1={376} y1={1404} x2={540} y2={760}><stop offset="0" stopColor="#fff6b8" stopOpacity={0.85} /><stop offset="0.6" stopColor="#ffe98a" stopOpacity={0.4} /><stop offset="1" stopColor="#ffe98a" stopOpacity={0.12} /></linearGradient></defs>
      {on > 0 && <path d="M356,1400 L60,660 Q540,560 1020,720 L396,1408Z" fill={`url(#${u})`} />}
      <Bat x={540} y={676} s={0.98} f={f} open={k} swing={on > 0 && k < 0.1 ? Math.sin(f * 0.9) * 2.2 : 0} lit={on > 0} look={[0, -0.3]} glow={k > 0.5 ? 0.25 : 0.8} dark={k <= 0.5} fruit={k > 0.5} cute={k > 0.9} />
      <Person who="gopu" x={300} y={1830} s={0.9} f={f} turn={0.5} pitch={1} feel="scared" look={[0.4, -0.9]} Rr={[118, -398]} rh="fist" rr={16} L={[-120, -330]} lr={-22} lean={-6} hold={<g transform="translate(118 -398)"><Torch x={4} y={-6} r={14} /></g>} />
      <Person who="chutki" x={760} y={1830} s={0.88} f={f + 9} turn={-0.5} pitch={1} feel="wow" look={[-0.3, -0.9]} L={[-96, -350]} Rr={[96, -350]} lr={-14} rr={14} />
      </Cam><NearLeaves f={f} /></Svg>
  );
};
// 4. close-up, picture turned over: a fox-like face with Dadi's guava
export const Face: React.FC<V & {day?: boolean; hat?: number; children?: React.ReactNode}> = ({f, sc, day, hat = 9999, children}) => {
  const u = uid(), hd = ip(f, [hat, hat + 7], [-420, 0], Easing.in(Easing.quad)), sq = f >= hat + 7 ? Math.sin(ip(f, [hat + 7, hat + 17], [0, Math.PI])) * 16 : 0;
  const w0 = at(sc, 'पंख', 1, 36), l0 = at(sc, 'लोमड़ी', 1, 80), g0 = at(sc, 'अमरूद', 1, 140), fl = Math.sin(ip(f, [w0 - 4, w0 + 22], [0, 1]) * Math.PI * 4) * 9, tl = ip(f, [l0 - 4, l0 + 8], [0, 1], out) * 13 - ip(f, [g0 - 10, g0], [0, 1], io) * 20, lk = f < l0 ? 0 : f < g0 - 10 ? 0.7 : -0.5;
  const k = ip(f, [0, 12], [0.92, 1], out), ch = Math.sin(f * 0.5) * 3 * ip(f, [at(sc, 'अमरूद', 1, 60) - 4, at(sc, 'अमरूद', 1, 60)], [0, 1]);
  return (
    <Svg>{day ? <><defs><linearGradient id={u} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3f8fe0" /><stop offset="0.5" stopColor="#9fdcff" /><stop offset="1" stopColor="#fff0b8" /></linearGradient></defs><rect width={1080} height={1920} fill={`url(#${u})`} /><circle cx={540} cy={1000} r={350} fill="#fff3b0" opacity={0.75} /></> : <NightSky f={f} moon={[540, 1000, 350]} hz={2300} />}
      <Foliage k="fc" tones={day ? DAWN_LEAF : undefined} list={[[60, 380, 230, 180], [1020, 360, 240, 190], [530, 170, 420, 170]]} l={58} dens={0.8} />
      <Foliage k="fd" tones={day ? DAWN_LEAF : undefined} list={[[40, 1760, 260, 200], [1050, 1770, 270, 210], [540, 1860, 420, 170]]} l={58} dens={0.8} />
      <Cel d="M-40,1660 C260,1630 700,1690 1120,1640 V1730 C700,1770 300,1710 -40,1746Z" base="#7a5a78" shade="#38284e" rw={20}><path d="M40,1690 C300,1670 620,1720 1040,1684 M200,1716 C400,1706 600,1736 800,1722" stroke="#38284e" strokeWidth={8} fill="none" opacity={0.8} /></Cel>
      <g transform={`translate(540 ${1090 + ch}) scale(${k + f * 0.0004})`}>
        {[-1, 1].map(d => <g key={d} transform={`rotate(${d * (fl - Math.abs(fl) * 0.2)} ${d * 60} 300)`}><Cel d={`M${d * 60},180 C${d * 180},60 ${d * 270},-60 ${d * 310},-250 C${d * 380},-190 ${d * 420},-60 ${d * 430},60 C${d * 390},70 ${d * 380},130 ${d * 400},230 C${d * 330},220 ${d * 300},290 ${d * 300},390 C${d * 220},350 ${d * 160},420 ${d * 60},560 L${d * 10},500Z`} base="#5b4080" shade="#2b1d48" rw={18} dx={d * 10}><path d={`M${d * 310},-250 L${d * 110},260 M${d * 310},-250 L${d * 400},230 M${d * 310},-250 L${d * 300},390`} stroke="#8f74bd" strokeWidth={11} opacity={0.75} /></Cel></g>)}
        <Cel d="M-150,120 L-190,170 L-158,190 L-196,250 L-160,262 L-186,330 L-150,340 C-144,440 -100,520 -66,556 H66 C100,520 144,440 150,340 L186,330 L160,262 L196,250 L158,190 L190,170 L150,120Z" base="#e08a3e" shade="#8a4326" rw={18}><path d={Array.from({length: 20}, (_, i) => `M${-110 + (i % 5) * 54},${230 + Math.floor(i / 5) * 78 + (i % 2) * 26} q8,24 -3,42`).join('')} stroke="#ffc878" strokeWidth={8} fill="none" opacity={0.6} /></Cel>
        <g transform="translate(0 610) scale(1.9 -1.9)"><Feet /></g>
        {f >= g0 && Array.from({length: 7}, (_, i) => { const t = f - g0, a = -2.7 + i * 0.36; return <circle key={i} cx={Math.cos(a) * t * 15} cy={200 + Math.sin(a) * t * 13 + t * t * 0.9} r={9 - (i % 3) * 2} fill={i % 2 ? '#ff9aa2' : '#c9e05a'} stroke={LINE} strokeWidth={3} opacity={ip(t, [10, 20], [1, 0])} />; })}
        <g transform={`rotate(${tl} 0 120) scale(2.05)`}><g transform={`translate(0 ${sq * 0.6})`}><BatHead f={f} cute fruit={!day} look={[lk, 0.25]} blink={f % 70 > 64 || sq > 8 ? 1 : 0} />{f >= hat && <g transform={`translate(0 ${hd})`}><Hat /></g>}</g></g>
      </g>{children}<NearLeaves f={f} top c={day ? '#3f5a24' : undefined} /></Svg>
  );
};
// 5. dawn: a whole family asleep upside down
const Sleep: React.FC<V> = ({f, sc}) => {
  const u = uid(), eat = f >= at(sc, 'फल', 1, 50), up = at(sc, 'उल्टा', 1, 85), h = ip(f, [up, up + 12], [0, 1], out), jy = Math.sin(Math.PI * ip(f, [up, up + 12], [0, 1])) * 60;
  return (
    <Svg><Cam z={1 + f * 0.0003} cy={1100}><defs><linearGradient id={u} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a78c8" /><stop offset="0.3" stopColor="#f3a5a0" /><stop offset="0.55" stopColor="#ffd08a" /><stop offset="0.72" stopColor="#fff0b8" /></linearGradient></defs>
      <rect width={1080} height={1920} fill={`url(#${u})`} /><Moon x={520} y={1220} r={120} /><FarTrees hz={1330} c={['#e8ae7c', '#b9885c', '#6f7a48']} />
      <Ground y={1350} c={['#d8c25a', '#8fa040', '#3f6334']} grass={DAWN_LEAF} light="#fff2a8" /><House x={230} y={1410} s={0.8} night={false} />
      <Tree f={f} tones={DAWN_LEAF} day />
      <Bat x={185} y={694} s={0.74} f={f} blink={1} cute /><Bat x={495} y={674} s={0.95} f={f + 30} blink={eat && f < up ? 0 : 1} fruit={eat} cute look={[0, -0.2]} /><Bat x={800} y={694} s={0.7} f={f + 60} blink={1} cute />
      <g transform={`translate(0 ${-jy}) rotate(${-180 * h} 330 1590)`}><Person who="gopu" x={330} y={1810} s={0.78} f={f} turn={0.4} pitch={h > 0.5 ? 0 : 1} feel="happy" L={[-104 + 14 * h, -160 - 372 * h]} Rr={[84 + 6 * h, -350 - 182 * h]} lr={180 - 180 * h} rr={10} step={0.5 * h * Math.sin(f * 0.25)} /></g><Person who="chutki" x={640} y={1815} s={0.76} f={f + 8} turn={-0.4} pitch={1} feel="wow" look={[-0.2, -0.9]} L={[-110, -390]} lh="point" lr={-10} />
      </Cam><NearLeaves f={f} c="#3f5a24" /></Svg>
  );
};
// 6. "Achha? To phir doosre ped par" -> a second, bigger shape with glowing eyes
const Loop: React.FC<V> = ({f, sc}) => {
  const d = at(sc, 'दूसरे', 1, 40), t = Math.max(0, f - d), sw = f < d ? 0 : Math.sin(t * 0.32) * 13 * Math.exp(-t * 0.035), hop = Math.sin(Math.PI * ip(f, [d, d + 10], [0, 1])) * 34;
  return (
  <Svg><g transform="translate(1080 0) scale(-1 1)"><Yard f={f} moon={[500, 900, 150]} house={[170, 1400, 0.72]} /></g>
    <Bat x={580} y={672} s={0.86} f={f} dark glow={f < d ? 0.45 : 1} swing={sw} look={[-0.3, -0.5]} />
    <Person who="dadi" x={300} y={1800} s={1} f={f} turn={0.55} pitch={0.4} feel="cross" look={[0.7, -0.4]} talk={talk(sc, f)} Rr={[190, -470]} rh="point" rr={40} L={[-84, -236]} lh="fist" lr={90} />
    <Person who="gopu" x={625} y={1815 - hop} s={0.8} f={f} turn={-0.2} pitch={0.8} feel="scared" look={[0, -0.9]} L={[-78, -350]} Rr={[78, -350]} lr={10} rr={-10} />
    <Person who="chutki" x={855} y={1820 - hop * 0.8} s={0.8} f={f + 6} turn={-0.6} pitch={0.8} feel="brave" look={[-0.5, -0.8]} L={[-60, -190]} Rr={[60, -190]} lh="fist" rh="fist" />
    <Fireflies f={f} n={10} /><NearLeaves f={f} /></Svg>
  );
};
export const ULTA_VISUALS: Record<string, React.FC<V>> = {ub_hook: Hook, ub_dadi: DadiSc, ub_open: Open, ub_face: Face, ub_sleep: Sleep, ub_loop: Loop};
