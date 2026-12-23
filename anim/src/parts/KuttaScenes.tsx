import React from 'react';
import {Easing} from 'remotion';
import {Scene} from '../types';
import {Eye, ip, lerp, Mood, P} from './ElephantRig';
import {Svg} from './ZombieScenes';
import {Human, INK, Limb, Rays, Star, Txt} from './RaccoonRig';

// "Kutta Raat Ko Kyu Rota Hai?" (kutta_rota_hi, Hindi channel, 2026-12-22). Home myth vs truth, share line to dadi/mummy.
// Facts kept soft: dogs hear high sounds we cannot (PetMD), sirens sound like another dog's call, lonely dogs howl (AKC),
// dogs see better than us in dim light (AKC, Univ. of Wisconsin). Ghosts are neither confirmed nor mocked ("kehte hain").
// All on-screen text is Hinglish; no caption box on the Hindi channel.
type V = {f: number; dur: number; sc: Scene; fps: number};
const at = (sc: Scene, w: string, n = 1, fallback = 40) => { const h = sc.words.filter(x => x[0].includes(w))[n - 1]; return h ? Math.round((h[1] - sc.start + (sc.start > 0 ? 0.25 : 0)) * 30) : fallback; };
const back = Easing.out(Easing.back(1.8)), out3 = Easing.out(Easing.cubic), io = Easing.inOut(Easing.quad);
const shake = (f: number, t: number, a = 16, d = 12) => f >= t && f < t + d ? Math.sin((f - t) * 2.5) * a * (1 - (f - t) / d) : 0;
const Cam: React.FC<{x?: number; y?: number; z?: number; cx?: number; cy?: number; children: React.ReactNode}> = ({x = 0, y = 0, z = 1, cx = 540, cy = 1200, children}) => <g transform={`translate(${cx + x} ${cy + y}) scale(${z}) translate(${-cx} ${-cy})`}>{children}</g>;
const useId = () => React.useId().replace(/:/g, '');

// ---------- desi dog, sitting, front view, about 640 high ----------
type Coat = {base: string; hi: string; lo: string; cream: string};
const BROWN: Coat = {base: '#d98a3d', hi: '#f2b36a', lo: '#a85f22', cream: '#fff0d6'};
const BLACK: Coat = {base: '#4a4458', hi: '#6e6782', lo: '#2c2838', cream: '#f4ecdf'};
const WHITE: Coat = {base: '#f1e6d6', hi: '#fffaf0', lo: '#c9b49a', cream: '#ffffff'};
type DMood = Mood | 'happy' | 'closed' | 'glow';
type DogProps = {x: number; y: number; s: number; f: number; coat?: Coat; howl?: number; mood?: DMood; mouth?: 'smile' | 'o' | 'growl' | 'pant' | 'flat'; look?: P; tilt?: number; ear?: number; wag?: number; flip?: boolean; hop?: number; spot?: boolean; floppy?: boolean};
export const Dog: React.FC<DogProps> = ({x, y, s, f, coat = BROWN, howl = 0, mood = 'soft', mouth = 'smile', look = [0, 0], tilt = 0, ear = 0, wag = 0.3, flip, hop = 0, spot = true, floppy}) => {
  const u = useId(), k = coat, br = Math.sin(f * 0.12), tw = Math.sin(f * wag) * 26, hy = -430 - 34 * howl + br * 3;
  const eyesShut = mood === 'closed' || howl > 0.5;
  return (
    <g transform={`translate(${x} ${y - hop}) scale(${flip ? -s : s} ${s})`} stroke={INK} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round">
      <defs><radialGradient id={`c${u}`} cx="0.42" cy="0.22" r="0.9"><stop offset="0" stopColor={k.hi} /><stop offset="0.55" stopColor={k.base} /><stop offset="1" stopColor={k.lo} /></radialGradient></defs>
      <ellipse cx={0} cy={6} rx={200} ry={26} fill="#1b1240" opacity={0.3} stroke="none" />
      <path d={`M100,-50 Q220,-60 ${230 + tw},-190`} fill="none" stroke={INK} strokeWidth={50} /><path d={`M100,-50 Q220,-60 ${230 + tw},-190`} fill="none" stroke={k.base} strokeWidth={34} />
      <path d="M-136,-10 C-166,-210 -92,-312 0,-312 C92,-312 166,-210 136,-10 Z" fill={`url(#c${u})`} />
      <path d="M-62,-14 C-76,-156 -44,-246 0,-246 C44,-246 76,-156 62,-14 Z" fill={k.cream} stroke="none" />
      {[-1, 1].map(d => <g key={d}><path d={`M${d * 24},-160 V-24 Q${d * 22},0 ${d * 54},0 Q${d * 92},0 ${d * 88},-30 L${d * 84},-170`} fill={`url(#c${u})`} /><path d={`M${d * 36},-6 v-14 M${d * 56},-4 v-16 M${d * 76},-8 v-12`} strokeWidth={5} /></g>)}
      <path d="M-92,-280 Q0,-246 92,-280 L90,-250 Q0,-216 -90,-250 Z" fill="#e8384f" /><circle cy={-222} r={17} fill="#ffd23d" strokeWidth={6} />
      <g transform={`translate(0 ${hy}) rotate(${tilt}) scale(1 ${1 - 0.06 * howl})`}>
        {floppy ? ([-1, 1] as const).map(d => <path key={d} d={`M${d * 70},-130 C${d * 160},${-150 + ear * 30} ${d * 196},-40 ${d * 168},${50 - ear * 20} C${d * 140},84 ${d * 108},30 ${d * 104},-40 Z`} transform={`rotate(${d * Math.sin(f * 0.2 + d) * 4} ${d * 80} -120)`} fill={k.lo} />) : ([-1, 1] as const).map(d => <g key={d} transform={`rotate(${d * (8 + ear * 14 + Math.sin(f * 0.2 + d) * 2)} ${d * 80} -90)`}><path d={`M${d * 44},-112 L${d * 110},-250 L${d * 150},-70 Z`} fill={`url(#c${u})`} /><path d={`M${d * 70},-112 L${d * 108},-206 L${d * 130},-92 Z`} fill="#f2a0a0" stroke="none" /></g>)}
        <path d="M0,-150 C96,-154 146,-90 142,0 C140,74 88,126 0,126 C-88,126 -140,74 -142,0 C-146,-90 -96,-154 0,-150 Z" fill={`url(#c${u})`} />
        {spot && <path d="M-142,-10 C-150,-80 -110,-130 -56,-130 C-40,-90 -44,-30 -60,10 C-90,20 -120,12 -142,-10 Z" fill={k.lo} stroke="none" opacity={0.7} />}
        <path d="M0,-30 C60,-30 96,20 92,62 C88,104 50,124 0,124 C-50,124 -88,104 -92,62 C-96,20 -60,-30 0,-30 Z" fill={k.cream} />
        {mood === 'glow' && [-1, 1].map(d => <circle key={d} cx={d * 56} cy={-36} r={60} fill="#fff27a" opacity={0.45} stroke="none" />)}
        {eyesShut ? [-1, 1].map(d => <path key={d} d={`M${d * 56 - 28},-32 q28,${mood === 'happy' && !howl ? -34 : 24} 56,0`} fill="none" strokeWidth={11} />)
          : mood === 'happy' ? [-1, 1].map(d => <path key={d} d={`M${d * 56 - 28},-26 q28,-36 56,0`} fill="none" strokeWidth={11} />)
          : ([-1, 1] as const).map(d => <Eye key={d} x={d * 56} y={-36} r={33} side={d} mood={mood === 'glow' ? 'soft' : mood as Mood} look={look} iris={mood === 'glow' ? '#ffd21e' : '#6b3a1c'} lid={k.base} line={INK} />)}
        {[-1, 1].map(d => <path key={`b${d}`} d={mood === 'angry' ? `M${d * 24},-86 L${d * 92},-74` : mood === 'scared' ? `M${d * 24},-82 Q${d * 56},-104 ${d * 90},-80` : `M${d * 26},-80 Q${d * 56},-94 ${d * 88},-80`} fill="none" strokeWidth={10} />)}
        {mouth === 'o' && <ellipse cx={0} cy={86 + 8 * howl} rx={24 + 6 * howl} ry={24 + 16 * howl} fill="#7c1f2e" />}
        {mouth === 'growl' && <g><path d="M-48,80 Q0,64 48,80 Q40,104 0,104 Q-40,104 -48,80 Z" fill="#7c1f2e" /><path d="M-38,80 L-30,96 L-22,78 M22,78 L30,96 L38,80" fill="#fff" strokeWidth={3} /></g>}
        {mouth === 'pant' && <g><path d="M-44,74 Q0,90 44,74 Q36,110 0,110 Q-36,110 -44,74 Z" fill="#7c1f2e" /><path d={`M-18,94 Q-20,${144 + Math.sin(f * 0.6) * 6} 2,${146 + Math.sin(f * 0.6) * 6} Q24,144 20,94 Z`} fill="#ff8296" /></g>}
        {mouth === 'smile' && <path d="M0,50 V66 M-38,72 Q-18,90 0,72 Q18,90 38,72" fill="none" strokeWidth={9} />}
        {mouth === 'flat' && <path d="M0,50 V66 M-30,80 Q0,70 30,80" fill="none" strokeWidth={9} />}
        <ellipse cy={32} rx={34} ry={24} fill="#1d1722" /><ellipse cx={-10} cy={24} rx={10} ry={6} fill="#fff" stroke="none" opacity={0.7} />
      </g>
    </g>
  );
};
export const Cat: React.FC<{x: number; y: number; s: number; f: number; glow?: number; wave?: number}> = ({x, y, s, f, glow = 0, wave = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round">
    <path d={`M70,-20 Q170,-30 ${150 + Math.sin(f * 0.2) * 20},-170`} fill="none" stroke={INK} strokeWidth={40} /><path d={`M70,-20 Q170,-30 ${150 + Math.sin(f * 0.2) * 20},-170`} fill="none" stroke="#ff9a3c" strokeWidth={26} />
    <path d="M-100,0 C-120,-150 -70,-220 0,-220 C70,-220 120,-150 100,0 Z" fill="#ff9a3c" /><path d="M-40,-4 C-50,-110 -26,-170 0,-170 C26,-170 50,-110 40,-4 Z" fill="#fff4e0" stroke="none" />
    <Limb a={[60, -150]} b={[100 + 40 * wave, -170 - 140 * wave]} w={30} c="#ff9a3c" />
    <g transform="translate(0 -300)"><path d="M-104,-40 L-96,-150 L-30,-96 M104,-40 L96,-150 L30,-96" fill="#ff9a3c" /><path d="M0,-110 C80,-110 116,-60 112,0 C108,64 60,98 0,98 C-60,98 -108,64 -112,0 C-116,-60 -80,-110 0,-110 Z" fill="#ff9a3c" />
      <path d="M-20,-108 l10,40 M20,-108 l-10,40 M0,-110 v44" stroke="#c96a1c" strokeWidth={9} />
      {[-1, 1].map(d => <g key={d}><ellipse cx={d * 42} cy={-8} rx={26} ry={30} fill={glow > 0.5 ? '#d8ff5a' : '#fff'} /><ellipse cx={d * 42} cy={-6} rx={7} ry={22} fill={INK} stroke="none" />{glow > 0 && <circle cx={d * 42} cy={-8} r={46} fill="#d8ff5a" opacity={0.4 * glow} stroke="none" />}</g>)}
      <path d="M-10,30 L10,30 L0,42 Z" fill="#ff7a9a" strokeWidth={5} /><path d="M0,42 Q-14,58 -26,48 M0,42 Q14,58 26,48 M-50,34 h-50 M-50,46 l-46,12 M50,34 h50 M50,46 l46,12" fill="none" strokeWidth={5} /></g>
    <circle cx={100 + 40 * wave} cy={-170 - 140 * wave} r={24} fill="#ff9a3c" />
  </g>
);

// ---------- sets ----------
// bright purple night lane (the hook must stay bright and colourful)
const Gali: React.FC<{f: number; lamp?: boolean; dark?: number; children?: React.ReactNode}> = ({f, lamp = true, dark = 0, children}) => {
  const u = useId();
  return (
    <g>
      <defs><linearGradient id={`s${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2c2494" /><stop offset="0.55" stopColor="#8a4ad8" /><stop offset="1" stopColor="#ff8f9a" /></linearGradient>
        <radialGradient id={`m${u}`}><stop offset="0" stopColor="#fff6b0" stopOpacity={0.9} /><stop offset="1" stopColor="#fff6b0" stopOpacity={0} /></radialGradient></defs>
      <rect width={1080} height={1920} fill={`url(#s${u})`} />
      {Array.from({length: 22}).map((_, i) => <circle key={i} cx={(i * 367) % 1080} cy={40 + (i * 211) % 600} r={3 + (i % 3) * 2} fill="#fff" opacity={0.45 + 0.5 * Math.sin(f * 0.1 + i)} />)}
      <circle cx={760} cy={790} r={360} fill={`url(#m${u})`} /><circle cx={760} cy={790} r={150} fill="#fff4b0" /><circle cx={712} cy={760} r={26} fill="#eedb84" /><circle cx={806} cy={830} r={32} fill="#eedb84" />
      {[[-40, 960, 300, '#5b3aa8'], [250, 1040, 260, '#6d46c0'], [520, 1000, 280, '#5332a0'], [810, 980, 310, '#6a44bc']].map(([x0, top, w, c], i) => <g key={i}><rect x={x0 as number} y={top as number} width={w as number} height={600} fill={c as string} stroke={INK} strokeWidth={7} /><path d={`M${(x0 as number) - 14},${top} H${(x0 as number) + (w as number) + 14}`} stroke={INK} strokeWidth={16} />
        {[0, 1].map(r => [0.28, 0.72].map(q => <rect key={`${r}${q}`} x={(x0 as number) + (w as number) * q - 34} y={(top as number) + 60 + r * 150} width={68} height={86} rx={8} fill={(i + r) % 2 && q > 0.5 ? '#3a2470' : '#ffd86b'} stroke={INK} strokeWidth={6} />))}</g>)}
      <rect y={1380} width={1080} height={600} fill="#4a3a86" /><rect y={1380} width={1080} height={26} fill="#8c7ad0" stroke={INK} strokeWidth={6} />
      {lamp && <g><path d="M940,1390 V900 Q940,860 900,860 H860" fill="none" stroke={INK} strokeWidth={24} /><path d="M940,1390 V900 Q940,860 900,860 H860" fill="none" stroke="#3f3a5a" strokeWidth={12} /><path d="M820,880 L900,880 L880,850 L840,850 Z" fill="#ffe86a" stroke={INK} strokeWidth={6} /><path d="M830,882 L890,882 L1040,1400 L640,1400 Z" fill="#fff3a0" opacity={0.22} /></g>}
      {children}
      {dark > 0 && <rect width={1080} height={1920} fill="#120a3a" opacity={dark} />}
    </g>
  );
};
const AUU: React.FC<{x: number; y: number; f: number; k?: number; s?: number}> = ({x, y, f, k = 1, s = 1}) => k <= 0 ? null : <g transform={`translate(${x} ${y}) scale(${s * Math.min(1, k)}) rotate(-8)`}>{[0, 1, 2].map(i => { const p = ((f * 0.03 + i / 3) % 1); return <path key={i} d={`M${-60 - p * 90},${-p * 150} q${60 + p * 90},${-60 - p * 40} ${120 + p * 180},0`} fill="none" stroke="#fff27a" strokeWidth={12} strokeLinecap="round" opacity={Math.sin(p * Math.PI)} />; })}<g transform={`translate(0 ${-150 + Math.sin(f * 0.3) * 6})`}><Txt x={0} y={0} s={88} fill="#fff" line={INK}>Auuuu!</Txt></g></g>;
const Room: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => (
  <g><rect width={1080} height={1920} fill="#ffcf8a" /><path d={Array.from({length: 12}).map((_, i) => `M${i * 96},0 V1400`).join(' ')} stroke="#ffbf6e" strokeWidth={12} />
    <rect x={600} y={690} width={400} height={440} fill="#3a2894" stroke={INK} strokeWidth={14} /><circle cx={880} cy={790} r={56} fill="#fff4b0" /><path d="M600,910 H1000 M800,690 V1130" stroke={INK} strokeWidth={12} />
    <path d={`M580,672 Q640,${900 + Math.sin(f * 0.1) * 10} 610,1150 L560,1150 L560,672 Z M1020,672 Q960,${900 + Math.sin(f * 0.1 + 1) * 10} 990,1150 L1040,1150 L1040,672 Z`} fill="#ff5a7a" stroke={INK} strokeWidth={8} />
    <rect y={1400} width={1080} height={600} fill="#c9773a" /><path d="M0,1400 H1080" stroke={INK} strokeWidth={8} />{children}</g>
);

const Peek: React.FC<{f: number; x?: number; y?: number}> = ({f, x = 60, y = 1010}) => { const sh = Math.sin(f * 1.7) * 3; return <g><rect x={x - 10} y={y - 10} width={280} height={230} rx={12} fill={INK} /><clipPath id={`pk${x}`}><rect x={x} y={y} width={260} height={210} /></clipPath><rect x={x} y={y} width={260} height={210} fill="#ffe2a0" /><g clipPath={`url(#pk${x})`}><g transform={`translate(${sh} 0)`}><Human x={x + 80} y={y + 360} s={0.4} f={f} kind="dadi" mood="scared" mouth="shock" look={[0.9, 0.3]} lh={[-120, -520]} rh={[130, -560]} lb={60} rb={-60} /></g><g transform={`translate(${-sh} 0)`}><Human x={x + 190} y={y + 380} s={0.36} f={f} kind="boy" mood="scared" mouth="shock" look={[0.9, 0.3]} lh={[-110, -600]} rh={[110, -600]} lb={60} rb={-60} /></g></g><path d={`M${x + 130},${y} V${y + 210}`} stroke={INK} strokeWidth={10} /><path d={`M${x - 16},${y + 214} H${x + 276}`} stroke={INK} strokeWidth={18} strokeLinecap="round" /></g>; };

// 1: the howl, the scared family, the dark corner
const KtHook: React.FC<V> = ({f, sc}) => {
  const a = at(sc, 'कहते', 1, 32) - 3, b = at(sc, 'भूत', 1, 57) - 4;
  if (f < a) return <Svg><Cam z={1 + 0.04 * f / a} cy={1300}><Gali f={f}><Peek f={f} /><Dog x={600} y={1430} s={1.02} f={f} howl={1} mouth="o" ear={0.6} tilt={-4} /><AUU x={330} y={950} f={f} k={1} s={0.8} /></Gali></Cam></Svg>;
  if (f < b) {
    const q = f - a, k = ip(q, [0, 7], [0.75, 1], back), sh = Math.sin(f * 1.7) * 6;
    return <Svg><Cam z={k} cy={1250}><rect x={-400} y={-400} width={1880} height={2720} fill="#5b3aa8" /><path d={Array.from({length: 24}).map((_, i) => `M-400,${640 + i * 76} H1480`).join(' ')} stroke="#4c2f94" strokeWidth={8} />
      <rect x={150} y={690} width={780} height={760} rx={20} fill="#ffcf6b" stroke={INK} strokeWidth={18} />
      <clipPath id="ktwin"><rect x={160} y={700} width={760} height={740} /></clipPath><g clipPath="url(#ktwin)"><rect x={160} y={700} width={760} height={740} fill="#ffe2a0" />
        <g transform={`translate(${sh} 0)`}><Human x={400} y={1960} s={1.05} f={f} kind="dadi" mood="scared" mouth="shock" look={[0.8, 0.3]} lh={[-120, -520]} rh={[130, -560]} lb={60} rb={-60} /></g>
        <g transform={`translate(${-sh} 0)`}><Human x={730} y={2000} s={0.92} f={f} kind="boy" mood="scared" mouth="shock" look={[-0.4, 0.3]} lh={[-110, -600]} rh={[110, -600]} lb={60} rb={-60} /></g></g>
      <path d="M540,700 V1440 M160,1070 H920" stroke={INK} strokeWidth={16} /><path d="M140,1450 H940" stroke={INK} strokeWidth={30} strokeLinecap="round" /></Cam></Svg>;
  }
  const q = f - b, z = ip(q, [0, 8], [0, 1], out3), qm = ip(q, [4, 12], [0, 1], back);
  return <Svg><Cam x={shake(f, b + 2, 12)} z={1.02 + 0.05 * z} cx={400} cy={1200}><Gali f={f} lamp={false}>
    <path d="M0,1000 L300,1060 L300,1400 L0,1400 Z" fill="#160c40" /><ellipse cx={160} cy={1260} rx={190} ry={170} fill="#0d0630" />
    {qm > 0 && <g transform={`translate(160 1250) scale(${qm})`}><circle cx={-34} cy={0} r={13} fill="#d8ff5a" /><circle cx={34} cy={0} r={13} fill="#d8ff5a" /><circle cx={-34} cy={0} r={30} fill="#d8ff5a" opacity={0.3} /><circle cx={34} cy={0} r={30} fill="#d8ff5a" opacity={0.3} /><Txt x={0} y={-60 + Math.sin(f * 0.3) * 8} s={130} fill="#ffe23d" line={INK} lw={0.14}>?</Txt></g>}
    <Dog x={690} y={1420} s={1.02} f={f} mood="angry" mouth="growl" look={[-1, 0.2]} ear={1} tilt={-6} />
  </Gali></Cam></Svg>;
};

// 2: dadi: "ashubh hai!", the boy hides under the blanket
const KtDadi: React.FC<V> = ({f, dur}) => {
  const p = ip(f, [6, 14], [0, 1], back), hide = ip(f, [dur * 0.5, dur * 0.5 + 8], [0, 1], io), sh = Math.sin(f * 1.6) * 5 * hide;
  return <Svg><Cam z={1.02} cy={1300}><Room f={f}>
    <g stroke={INK} strokeWidth={9}><rect x={540} y={1200} width={480} height={230} rx={20} fill="#8a5ae0" /><rect x={520} y={1150} width={60} height={300} rx={14} fill="#a8642c" />
      <path d={`M600,${1210 - 120 * hide} Q780,${1120 - 140 * hide + sh} 990,${1200 - 110 * hide} L1000,1310 L590,1310 Z`} fill="#ff9ac0" /></g>
    <clipPath id="ktbed"><rect x={500} y={0} width={580} height={1250} /></clipPath>{hide < 0.95 && <g clipPath="url(#ktbed)"><g transform={`translate(0 ${170 * hide})`}><Human x={800} y={1690} s={0.86} f={f} kind="boy" mood="scared" mouth="shock" look={[-0.8, 0]} tilt={6} lh={[-120, -560]} rh={[120, -560]} lb={60} rb={-60} /></g></g>}
    <g transform={`translate(800 ${1210 - 120 * hide + sh})`}><path d="M-200,0 Q-10,-90 190,-10 L200,110 L-210,110 Z" fill="#ff9ac0" stroke={INK} strokeWidth={9} /><path d="M-120,30 q30,-20 60,0 M30,20 q30,-20 60,0" stroke="#ff6aa0" strokeWidth={10} fill="none" />{hide > 0.6 && [-1, 1].map(d => <circle key={d} cx={-40 + d * 26} cy={-44} r={13} fill="#fff" stroke={INK} strokeWidth={5} />)}</g>
    <Human x={300} y={1470} s={0.84} f={f} kind="dadi" mood="angry" mouth="shock" look={[0.9, 0]} tilt={-5} lh={[-150, -330]} rh={[lerp(150, 250, p), lerp(-330, -720, p)]} rb={-50} />
    {p > 0 && <g transform={`translate(420 ${640 + 0}) scale(${p})`}><path d="M-6,0 L18,-60 L42,0 Z" fill="none" /></g>}
  </Room></Cam></Svg>;
};

// 3: the re-hook: the dog turns to us and winks
const KtTruth: React.FC<V> = ({f}) => {
  const k = ip(f, [0, 9], [0.6, 1], back), wink = f > 22 && f < 34;
  return <Svg><Rays f={f * 1.5} a="#1f8fe0" b="#4ab8ff" cy={1200} /><Cam z={k} cy={1400}>
    <Dog x={540} y={1460} s={1.22} f={f} mood={wink ? 'happy' : 'sly'} mouth="smile" look={[0, 0.2]} ear={0.8} tilt={6} wag={0.6} />
    {wink && <g transform="translate(700 950)"><path d="M0,-40 L10,-10 L42,-8 L16,10 L26,42 L0,24 L-26,42 L-16,10 L-42,-8 L-10,-10 Z" fill="#fff27a" stroke={INK} strokeWidth={6} strokeLinejoin="round" /></g>}
  </Cam></Svg>;
};

// 4: ears up: a far siren, another dog's call; the boy hears nothing
const Ambulance: React.FC<{x: number; y: number; s: number; f: number}> = ({x, y, s, f}) => <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={8} strokeLinejoin="round"><rect x={-120} y={-110} width={240} height={110} rx={18} fill="#fff" /><path d="M120,-80 L170,-80 L190,-40 V0 H120 Z" fill="#fff" /><path d="M-20,-80 h40 v-14 h20 v14 M-10,-60 h-10 v-20 h-14" fill="none" /><path d="M-26,-74 h52 M0,-100 v52" stroke="#ff3b4e" strokeWidth={16} /><circle cx={-70} cy={4} r={24} fill="#3f3a5a" /><circle cx={130} cy={4} r={24} fill="#3f3a5a" /><rect x={-30} y={-134} width={60} height={24} rx={8} fill={f % 10 < 5 ? '#ff3b4e' : '#3f7fff'} /><circle cy={-122} r={70} fill={f % 10 < 5 ? '#ff3b4e' : '#3f7fff'} opacity={0.35} stroke="none" /></g>;
const Waves: React.FC<{a: P; b: P; f: number; c?: string}> = ({a, b, f, c = '#fff27a'}) => { const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, L = Math.hypot(b[0] - a[0], b[1] - a[1]); return <g transform={`translate(${a[0]} ${a[1]}) rotate(${ang})`}>{[0, 1, 2, 3].map(i => { const p = ((f * 0.04 + i / 4) % 1); return <path key={i} d={`M${p * L},-40 q24,40 0,80`} fill="none" stroke={c} strokeWidth={11} strokeLinecap="round" opacity={Math.sin(p * Math.PI)} />; })}</g>; };
const KtEar: React.FC<V> = ({f, sc}) => {
  const su = at(sc, 'सुन', 1, 30), si = at(sc, 'सायरन', 1, 115), pu = at(sc, 'पुकार', 1, 150), e = ip(f, [su - 3, su + 5], [0, 1], back), am = ip(f, [si - 10, si], [0, 1], out3), fd = ip(f, [pu - 10, pu - 2], [0, 1], back), howl = ip(f, [pu + 6, pu + 12], [0, 1]);
  return <Svg><Cam z={1.02 + 0.03 * f / 170} cy={1300}><Gali f={f} lamp={false}>
    <path d="M520,1060 Q800,960 1100,1000 V1400 H520 Z" fill="#3c2c7c" />
    {am > 0 && fd < 1 && <g opacity={am * (1 - fd)}><Ambulance x={lerp(1200, 860, am)} y={1000} s={0.5} f={f} /></g>}
    {fd > 0 && <g transform={`translate(${f < si ? 0 : 0} 0)`}><Dog x={860} y={1030} s={0.36 * fd} f={f} coat={BLACK} howl={1} mouth="o" /><AUU x={820} y={800} f={f} s={0.5} k={fd} /></g>}
    {am > 0 && f < pu && <Waves a={[840, 1000]} b={[600, 1050]} f={f} />}
    {fd > 0 && <Waves a={[790, 940]} b={[640, 1000]} f={f} c="#9ff0ff" />}
    <Human x={210} y={1500} s={0.66} f={f} kind="boy" mood="soft" mouth="flat" look={[0.6, 0]} lh={[-180, -560]} rh={[150, -300]} lb={50} />
    {e > 0 && <g transform={`translate(210 ${860 + Math.sin(f * 0.3) * 6}) scale(${e})`}><Txt x={0} y={0} s={110} fill="#fff" line={INK} lw={0.14}>?</Txt></g>}
    <Dog x={540} y={1460} s={1.0} f={f} mood={f > si ? 'scared' : 'soft'} mouth={howl > 0.5 ? 'o' : 'flat'} howl={howl} ear={e} look={f < pu ? [0.9, -0.4] : [-0.9, -0.5]} tilt={howl > 0.5 ? 0 : f < pu ? 8 : -8} />
    {e > 0 && [-1, 1].map(d => <g key={d} transform={`translate(${540 + d * 110} ${940 - 30 * e})`}><circle r={60 * e + Math.sin(f * 0.4) * 6} fill="none" stroke="#fff27a" strokeWidth={8} opacity={0.7} /></g>)}
    {howl > 0 && <AUU x={560} y={840} f={f} s={0.75} k={howl} />}
  </Gali></Cam></Svg>;
};

// 5: dog vision lights the corner: not a ghost, a cat
const KtCat: React.FC<V> = ({f, sc}) => {
  const ey = at(sc, 'आँखें', 1, 45), bi = at(sc, 'बिल्ली', 1, 150) - 3, g = ip(f, [ey - 3, ey + 6], [0, 1]), r = ip(f, [bi - 30, bi], [0, 1], io), rev = ip(f, [bi, bi + 8], [0, 1], back), wave = f > bi + 6 ? Math.max(0, Math.sin((f - bi) * 0.4)) : 0;
  return <Svg><Cam z={1.02 + 0.06 * r} cx={330} cy={1220} x={shake(f, bi, 10)}><Gali f={f} lamp={false}>
    <path d="M0,980 L460,1060 L460,1400 L0,1400 Z" fill="#1a1050" /><rect x={90} y={1150} width={250} height={250} fill="#2a1a6a" stroke={INK} strokeWidth={8} />
    <clipPath id="ktvis"><circle cx={290} cy={1240} r={lerp(0, 270, r)} /></clipPath>
    <g opacity={1 - r * 0.85}><circle cx={230} cy={1230} r={14} fill="#d8ff5a" /><circle cx={290} cy={1230} r={14} fill="#d8ff5a" /></g>
    {r > 0 && <g clipPath="url(#ktvis)"><rect width={1080} height={1920} fill="#7fd0ff" opacity={0.55} /><path d="M0,980 L460,1060 L460,1400 L0,1400 Z" fill="#8a7ae0" /><rect x={90} y={1150} width={250} height={250} fill="#c9a878" stroke={INK} strokeWidth={8} /><Cat x={240} y={1400} s={0.9 + 0.1 * rev} f={f} glow={1 - rev} wave={wave} /><path d="M300,1390 l60,-10 l40,20 l-40,20 l-60,-10 Z" fill="#7fc6ee" stroke={INK} strokeWidth={6} /></g>}
    {r > 0 && <circle cx={290} cy={1240} r={lerp(0, 270, r)} fill="none" stroke="#fff27a" strokeWidth={14} />}
    <Dog x={760} y={1460} s={0.98} f={f} mood={g > 0.5 ? 'glow' : 'soft'} mouth={rev > 0.5 ? 'pant' : 'flat'} look={[-1, 0.3]} ear={1} tilt={rev > 0.5 ? 10 : -6} wag={rev > 0.5 ? 0.8 : 0.2} />
    {g > 0 && f < bi + 4 && [0, 1].map(i => <path key={i} d={`M${700 + i * 80},${980} L${300 + i * 30},${1180 + i * 60}`} stroke="#fff27a" strokeWidth={10} strokeDasharray="20 18" opacity={0.6 * g} />)}
    <Star x={470} y={1050} k={(f - bi) / 14} s={0.42} />
  </Gali></Cam></Svg>;
};

// 6: lonely under the lamp, then friends run in
const KtFriends: React.FC<V> = ({f, sc, dur}) => {
  const bu = at(sc, 'बुला', 1, 60) - 4, k = ip(f, [bu, bu + 14], [0, 1], out3), happy = f > bu + 8;
  return <Svg><Cam z={1.02} cy={1300}><Gali f={f}>
    <Dog x={lerp(-260, 250, k)} y={1440} s={0.78} f={f} coat={BLACK} hop={Math.abs(Math.sin(f * 0.6)) * 40 * (1 - k * 0.8)} mood="happy" mouth="pant" wag={1} spot={false} />
    <Dog x={lerp(1340, 830, k)} y={1440} s={0.74} f={f + 9} coat={WHITE} hop={Math.abs(Math.sin(f * 0.6 + 1)) * 40 * (1 - k * 0.8)} mood="happy" mouth="pant" wag={1} flip />
    <Dog x={540} y={1460} s={0.96} f={f} mood={happy ? 'happy' : 'soft'} mouth={happy ? 'pant' : 'flat'} look={happy ? [0, 0] : [0, 0.5]} tilt={happy ? 0 : 10} ear={happy ? 0.8 : -0.4} wag={happy ? 1 : 0.1} hop={happy ? Math.abs(Math.sin(f * 0.5)) * 24 : 0} />
    {!happy && <g transform={`translate(700 ${880 + Math.sin(f * 0.1) * 5})`}><path d="M0,-30 Q-26,-60 -40,-30 Q-50,0 0,40 Q50,0 40,-30 Q26,-60 0,-30 Z" fill="#c9c4e8" stroke={INK} strokeWidth={7} /><path d="M0,-30 L-8,0 L8,10 L0,40" stroke={INK} strokeWidth={6} fill="none" /></g>}
    {happy && [0, 1, 2].map(i => <path key={i} d="M0,-30 Q-26,-60 -40,-30 Q-50,0 0,40 Q50,0 40,-30 Q26,-60 0,-30 Z" transform={`translate(${400 + i * 140} ${900 - ((f - bu) * 4 + i * 40) % 160}) scale(0.8)`} fill="#ff5a8a" stroke={INK} strokeWidth={7} />)}
  </Gali></Cam></Svg>;
};

// 7: share to dadi: the phone, the sent video, dadi laughing with the dog
const KtSend: React.FC<V> = ({f, sc}) => {
  const se = at(sc, 'भेजो', 1, 55), sent = ip(f, [se - 4, se + 6], [0, 1], back), k = ip(f, [0, 10], [0.6, 1], back), cut = se + 40;
  if (f < cut) return <Svg><Rays f={f} a="#22b36a" b="#4ad48a" /><g transform={`translate(540 1180) scale(${k}) rotate(${Math.sin(f * 0.1) * 2})`} stroke={INK} strokeWidth={12} strokeLinejoin="round">
    <rect x={-300} y={-500} width={600} height={1000} rx={70} fill="#1b1a2b" /><rect x={-262} y={-440} width={524} height={880} rx={30} fill="#f2ede4" strokeWidth={0} />
    <rect x={-262} y={-440} width={524} height={130} rx={30} fill="#1f8f6a" strokeWidth={0} /><circle cx={-180} cy={-376} r={42} fill="#e8457b" strokeWidth={6} /><Txt x={20} y={-352} s={62}>Dadi</Txt><path d="M110,-396 q14,-18 28,0 q14,-18 28,0 q0,22 -28,40 q-28,-18 -28,-40 Z" fill="#ff5a7a" strokeWidth={5} />
    <g transform={`translate(${lerp(0, 70, sent)} ${lerp(200, 40, sent)}) scale(${0.4 + 0.6 * sent})`} opacity={Math.min(1, sent * 1.5)}><rect x={-200} y={-170} width={380} height={330} rx={26} fill="#d6f5c8" strokeWidth={6} /><rect x={-178} y={-150} width={336} height={220} rx={14} fill="#5b3aa8" strokeWidth={5} /><g transform="translate(-10 50) scale(0.32)"><Dog x={0} y={0} s={1} f={f} howl={1} mouth="o" /></g><path d="M-40,-60 L40,-10 L-40,40 Z" fill="#fff" strokeWidth={6} /><path d="M90,120 l14,14 l26,-30 M110,120 l14,14 l26,-30" fill="none" stroke="#3f7fff" strokeWidth={8} /></g>
    {sent > 0.05 && sent < 1 && <path d={`M${-160 + 300 * sent},${300 - 260 * sent} l60,-20 l-20,60`} stroke="#ff5a7a" strokeWidth={14} fill="none" />}
  </g></Svg>;
  const q = f - cut, lol = Math.sin(q * 0.7) * 6;
  return <Svg><Cam z={1 + 0.04 * ip(q, [0, 40], [0, 1])} cy={1300}><Room f={f}>
    <Human x={360} y={1480 + Math.abs(lol)} s={0.84} f={f} kind="dadi" mood="happy" mouth="smile" tilt={lol * 0.6} lh={[-140, -300]} rh={[110, -520]} rb={-60} held={<g transform="translate(150 -560) rotate(-8)"><rect x={-44} y={-80} width={88} height={160} rx={14} fill="#1b1a2b" stroke={INK} strokeWidth={6} /><rect x={-34} y={-66} width={68} height={130} rx={6} fill="#5b3aa8" /></g>} />
    <Dog x={780} y={1500} s={0.82} f={f} mood="happy" mouth="pant" wag={1} tilt={-8} hop={Math.abs(Math.sin(q * 0.5)) * 20} />
    {[0, 1, 2].map(i => <g key={i} transform={`translate(${600 + i * 100} ${960 - ((q * 3 + i * 30) % 90)})`} opacity={0.9}><Txt x={0} y={0} s={60} fill="#fff" line={INK}>{'Ha'}</Txt></g>)}
  </Room></Cam></Svg>;
};
export const KUTTA_VISUALS: Record<string, React.FC<V>> = {kt_hook: KtHook, kt_dadi: KtDadi, kt_truth: KtTruth, kt_ear: KtEar, kt_cat: KtCat, kt_friends: KtFriends, kt_send: KtSend};
