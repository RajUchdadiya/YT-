import React from 'react';
import {Easing, random} from 'remotion';
import {Scene} from '../types';
import {Eye, ip, lerp, Mood, P, tube} from './ElephantRig';
import {Svg} from './ZombieScenes';
import {Human, INK, Rays, Star, Txt, Dust} from './RaccoonRig';

// "The Octopus That Escaped Its Aquarium" (inky_escape_en, English channel, 2026-12-23). True story, 2016: Inky slipped
// through a gap left after cleaning at New Zealand's National Aquarium in Napier, crossed the floor at night and slid
// down a ~50 m, ~15 cm drainpipe into the sea (NPR, National Geographic, NZ Herald). English caption box sits at
// y 1385-1470: characters stay between the title and the box. Whole characters in frame, natural proportions.
type V = {f: number; dur: number; sc: Scene; fps: number};
const at = (sc: Scene, w: string, n = 1, fallback = 40) => { const h = sc.words.filter(x => x[0].toLowerCase().includes(w))[n - 1]; return h ? Math.max(0, Math.round((h[1] - sc.start + (sc.start > 0 ? 0.25 : 0)) * 30)) : fallback; };
const back = Easing.out(Easing.back(1.8)), out3 = Easing.out(Easing.cubic), io = Easing.inOut(Easing.quad), in2 = Easing.in(Easing.quad);
const shake = (f: number, t: number, a = 16, d = 12) => f >= t && f < t + d ? Math.sin((f - t) * 2.5) * a * (1 - (f - t) / d) : 0;
const Cam: React.FC<{x?: number; y?: number; z?: number; cx?: number; cy?: number; children: React.ReactNode}> = ({x = 0, y = 0, z = 1, cx = 540, cy = 1050, children}) => <g transform={`translate(${cx + x} ${cy + y}) scale(${z}) translate(${-cx} ${-cy})`}>{children}</g>;
const useId = () => React.useId().replace(/:/g, '');
const O = {hi: '#ffb08f', base: '#ff7254', lo: '#d6443c', suck: '#ffe0d2', line: '#5a1a24'};

// ---------- octopus, front view; origin = where the arms meet; about 520 tall with the arms down ----------
type OProps = {x: number; y: number; s: number; f: number; spread?: number; squeeze?: number; sneak?: number; wave?: number; hush?: number; mood?: Mood | 'happy'; mouth?: 'smile' | 'o' | 'grin' | 'tongue'; look?: P; r?: number; cap?: boolean};
export const Octopus: React.FC<OProps> = ({x, y, s, f, spread = 0.6, squeeze = 0, sneak, wave = 0, hush = 0, mood = 'sly', mouth = 'smile', look = [0, 0], r = 0, cap}) => {
  const u = useId(), br = Math.sin(f * 0.1) * 6, bl = (f % 96) > 90 ? 1 : 0;
  const arm = (i: number) => {
    const side = i < 4 ? -1 : 1, k = i < 4 ? 3 - i : i - 4;              // k 0 = inner, 3 = outer
    const a = side * (0.18 + k * 0.32) * (0.4 + 0.6 * spread), L = 300 - k * 22;
    const sw = Math.sin(f * 0.12 + i * 1.3) * 18, lift = sneak === undefined ? 0 : Math.max(0, Math.sin(sneak + i * 0.8)) * 60;
    const special = (i === 7 && wave > 0) ? wave : 0, sh = (i === 3 && hush > 0) ? hush : 0;
    let p: P[] = [[side * (20 + k * 18), 0], [Math.sin(a) * L * 0.45 + sw * 0.3, L * 0.35 - lift * 0.4], [Math.sin(a) * L * 0.95 + sw, L * 0.7 - lift], [Math.sin(a) * L * 1.15 + side * 40 + sw * 1.4, L * 0.95 - lift - 30]];
    if (special) p = p.map((q, j) => [lerp(q[0], [side * 40, 170, 220, 190 + Math.sin(f * 0.5) * 30][j], special), lerp(q[1], [0, -60, -220, -330][j], special)] as P);
    if (sh) p = p.map((q, j) => [lerp(q[0], [-20, -60, -40, 10][j], sh), lerp(q[1], [0, -90, -170, -215][j], sh)] as P);
    const T = tube(p, 34 - k * 2, 8, 22);
    return <g key={i}><path d={T.d} fill={i % 2 ? `url(#d${u})` : `url(#b${u})`} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {T.rings.filter((_, j) => j % 2 === 0).map((rg, j) => <circle key={j} cx={rg[0][0] * 0.5 + rg[2][0] * 0.5} cy={rg[0][1] * 0.5 + rg[2][1] * 0.5} r={Math.max(4, 11 - j * 1.4)} fill={O.suck} stroke={O.line} strokeWidth={3} />)}</g>;
  };
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s * (1 - squeeze * 0.55)} ${s * (1 + squeeze * 0.35)})`}>
      <defs><radialGradient id={`b${u}`} cx="0.4" cy="0.3" r="0.9"><stop offset="0" stopColor={O.hi} /><stop offset="0.55" stopColor={O.base} /><stop offset="1" stopColor={O.lo} /></radialGradient>
        <linearGradient id={`d${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={O.base} /><stop offset="1" stopColor={O.lo} /></linearGradient></defs>
      {[1, 6, 2, 5].map(arm)}{[0, 7, 3, 4].map(arm)}
      <g transform={`translate(0 ${br})`}>
        <path d="M0,-380 C120,-380 170,-290 166,-200 C162,-110 110,-40 0,-30 C-110,-40 -162,-110 -166,-200 C-170,-290 -120,-380 0,-380 Z" fill={`url(#b${u})`} stroke={INK} strokeWidth={8} />
        {[[-70, -300, 16], [60, -320, 12], [90, -250, 10], [-100, -230, 9]].map(([cx, cy, rr], i) => <circle key={i} cx={cx} cy={cy} r={rr} fill={O.lo} opacity={0.6} />)}
        <ellipse cx={-60} cy={-330} rx={30} ry={18} fill="#fff" opacity={0.35} transform="rotate(-30 -60 -330)" />
        {([-1, 1] as const).map(d => mood === 'happy' ? <path key={d} d={`M${d * 62 - 30},-128 q30,-36 60,0`} fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" /> : <Eye key={d} x={d * 62} y={-132} r={40} side={d} mood={mood as Mood} look={look} blink={bl} iris="#2a2a3a" lid={O.base} line={INK} />)}
        {mouth === 'smile' && <path d="M-26,-62 Q0,-44 26,-62" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />}
        {mouth === 'grin' && <path d="M-34,-66 Q0,-36 34,-66 Q20,-48 0,-46 Q-20,-48 -34,-66 Z" fill="#7c1f2e" stroke={INK} strokeWidth={6} />}
        {mouth === 'o' && <ellipse cx={0} cy={-56} rx={14} ry={16} fill="#7c1f2e" stroke={INK} strokeWidth={6} />}
        {mouth === 'tongue' && <g><path d="M-26,-64 Q0,-50 26,-64" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" /><path d="M-10,-58 Q-12,-26 4,-24 Q20,-26 14,-58 Z" fill="#ff8296" stroke={INK} strokeWidth={5} /></g>}
        {cap && <g transform="translate(0 -372)" stroke={INK} strokeWidth={7} strokeLinejoin="round"><path d="M-130,0 L0,-50 L130,0 L0,50 Z" fill="#2a2a3a" /><path d="M-70,24 V70 Q0,96 70,70 V24" fill="#2a2a3a" /><path d="M110,8 V80" stroke="#ffd23d" strokeWidth={8} /><circle cx={110} cy={86} r={12} fill="#ffd23d" /></g>}
      </g>
    </g>
  );
};

// ---------- sets ----------
// aquarium hall at night (bright blue-violet, moon window); tank on a stand; floor
const Hall: React.FC<{f: number; day?: boolean; floor?: number; children?: React.ReactNode}> = ({f, day, floor = 1380, children}) => (
  <g>
    <rect width={1080} height={1920} fill={day ? '#8fd8ff' : '#4a4ac8'} /><path d={Array.from({length: 9}).map((_, i) => `M${i * 135},0 V${floor}`).join(' ')} stroke={day ? '#7fcaf0' : '#5656d6'} strokeWidth={16} />
    <rect x={760} y={190} width={240} height={300} rx={14} fill={day ? '#fff3b0' : '#1e1a6a'} stroke={INK} strokeWidth={10} />{day ? <circle cx={880} cy={290} r={50} fill="#ffd23d" /> : <circle cx={880} cy={290} r={46} fill="#fff4b0" />}<path d="M760,340 H1000 M880,190 V490" stroke={INK} strokeWidth={8} />
    <rect y={floor} width={1080} height={640} fill={day ? '#d9c7a8' : '#6a5aa8'} /><path d={`M0,${floor} H1080`} stroke={INK} strokeWidth={8} />
    {[0, 1, 2, 3].map(i => <path key={i} d={`M0,${floor + 70 + i * 140} H1080`} stroke={day ? '#c4b08e' : '#5a4a98'} strokeWidth={6} />)}
    {children}
  </g>
);
const Tank: React.FC<{f: number; x?: number; y?: number; w?: number; h?: number; lid?: number; empty?: boolean; children?: React.ReactNode}> = ({f, x = 540, y = 1380, w = 700, h = 520, lid = 0, empty, children}) => {
  const u = useId(), L = x - w / 2, T = y - 160 - h;
  return <g>
    <rect x={L + 40} y={y - 160} width={w - 80} height={160} fill="#8a5a3a" stroke={INK} strokeWidth={9} /><rect x={L + 70} y={y - 140} width={w - 140} height={110} rx={10} fill="#a8724a" stroke={INK} strokeWidth={6} />
    <clipPath id={`t${u}`}><rect x={L} y={T} width={w} height={h} /></clipPath>
    <rect x={L} y={T} width={w} height={h} fill="#7fdcf0" />
    <g clipPath={`url(#t${u})`}><rect x={L} y={T} width={w} height={60} fill="#bff0ff" opacity={0.6} /><path d={`M${L},${T + 60} ${Array.from({length: 12}).map((_, i) => `Q${L + i * w / 12 + w / 24},${T + 50 + Math.sin(f * 0.1 + i) * 6} ${L + (i + 1) * w / 12},${T + 60}`).join(' ')}`} fill="none" stroke="#fff" strokeWidth={5} opacity={0.8} />
      <path d={`M${L},${T + h} L${L},${T + h - 70} Q${L + w * 0.3},${T + h - 110} ${L + w * 0.55},${T + h - 80} Q${L + w * 0.8},${T + h - 60} ${L + w},${T + h - 90} L${L + w},${T + h} Z`} fill="#f0d08a" />
      {[0.18, 0.75].map((q, i) => <path key={i} d={`M${L + w * q},${T + h - 70} q${20 + Math.sin(f * 0.08 + i) * 20},-90 0,-180 q${-20 - Math.sin(f * 0.08 + i) * 20},-90 0,-170`} fill="none" stroke="#2fb06a" strokeWidth={20} strokeLinecap="round" />)}
      {Array.from({length: 6}).map((_, i) => { const p = ((f * 0.01 + random(`b${i}`)) % 1); return <circle key={i} cx={L + 60 + random(`x${i}`) * (w - 120)} cy={T + h - p * h} r={6 + random(`r${i}`) * 8} fill="#fff" fillOpacity={0.4} stroke="#fff" strokeWidth={3} />; })}
      {children}</g>
    <rect x={L} y={T} width={w} height={h} fill="none" stroke={INK} strokeWidth={12} /><path d={`M${L + 40},${T + 40} L${L + 110},${T + 40} L${L + 40},${T + 200} Z`} fill="#fff" opacity={0.3} />
    <g transform={`translate(${L - 14} ${T - 34}) rotate(${-lid * 9} ${w + 28} 34)`}><rect x={0} y={0} width={w + 28} height={34} rx={10} fill="#3a3a5a" stroke={INK} strokeWidth={8} /></g>
  </g>;
};

// 1: night: the octopus pours himself over the rim of his tank; "shh"
const IkHook: React.FC<V> = ({f, sc}) => {
  const nb = at(sc, 'nobody', 1, 90) - 3, hush = ip(f, [nb - 4, nb + 8], [0, 1], back);
  const climb = ip(f, [0, nb], [0, 1], io);
  return <Svg><Hall f={f} floor={1600}><Cam z={1 + 0.04 * f / (nb + 40)} cy={1150}>
    <Tank f={f} y={1600} lid={1} />
    <Octopus x={lerp(470, 510, climb)} y={lerp(960, 930, climb)} s={0.72} f={f} spread={0.9} mood={hush > 0.5 ? 'happy' : 'sly'} mouth="grin" look={[0.6, 0.3]} hush={hush} r={-6} />
    {hush > 0.3 && <g transform={`translate(800 ${800 + Math.sin(f * 0.3) * 6}) scale(${hush})`}><rect x={-120} y={-60} width={240} height={110} rx={30} fill="#fff" stroke={INK} strokeWidth={8} /><Txt x={0} y={22} s={70} fill="#4a4ac8">Shhh!</Txt></g>}
  </Cam></Hall></Svg>;
};

// 2: daytime: Inky in his tank, waving at visitors; name plate
const IkMeet: React.FC<V> = ({f, sc}) => {
  const ik = at(sc, 'inky', 1, 12), k = ip(f, [ik - 3, ik + 6], [0, 1], back);
  return <Svg><Hall f={f} day><Cam z={1.02} cy={1050}>
    <Tank f={f}><Octopus x={540} y={1090} s={0.56} f={f} spread={0.8} mood="happy" mouth="smile" wave={Math.abs(Math.sin(f * 0.15))} /></Tank>
    {k > 0.01 && <g transform={`translate(540 1300) scale(${k})`}><rect x={-160} y={-48} width={320} height={86} rx={18} fill="#ffe23d" stroke={INK} strokeWidth={8} /><Txt x={0} y={18} s={56} fill={INK}>INKY</Txt></g>}
    
  </Cam></Hall></Svg>;
};

// 3: a keeper finishes cleaning and walks off; the lid stays slightly open; the gap glows
const IkGap: React.FC<V> = ({f, sc}) => {
  const op = at(sc, 'open', 1, 100), ti = at(sc, 'tiny', 1, 132), walk = ip(f, [op - 30, op + 10], [0, 1], io), g = ip(f, [ti - 4, ti + 6], [0, 1], back);
  const zoom = ip(f, [ti - 10, ti + 10], [0, 1], io);
  return <Svg><Hall f={f}><Cam z={1 + 0.5 * zoom} cx={lerp(540, 300, zoom)} cy={lerp(1050, 720, zoom)}>
    <Tank f={f} lid={0.4}><Octopus x={560} y={1090} s={0.54} f={f} spread={0.6} mood="sly" mouth="smile" look={[-0.8, -0.8]} /></Tank>
    <Human x={lerp(330, -200, walk)} y={1380} s={0.7} f={f} kind="clerk" alt shirtC="#2fa0b0" mood="happy" mouth="smile" look={[-0.8, 0]} lh={[-150, -300]} rh={[150, -300]} held={<g transform="translate(150 -300)"><path d="M0,0 V-200" stroke="#a8642c" strokeWidth={14} strokeLinecap="round" /><rect x={-30} y={-260} width={60} height={70} rx={10} fill="#3fae6a" stroke={INK} strokeWidth={6} /></g>} />
    {g > 0.01 && <g><circle cx={205} cy={676} r={70 * g} fill="#fff27a" opacity={0.45} /><path d="M185,668 h40" stroke="#fff" strokeWidth={10} strokeLinecap="round" /></g>}
  </Cam>
    {g > 0.01 && <g transform={`translate(540 1300) scale(${g})`}><rect x={-200} y={-56} width={400} height={100} rx={26} fill="#fff" stroke={INK} strokeWidth={8} /><Txt x={0} y={20} s={56} fill="#e0303f">A Tiny Gap</Txt></g>}
  </Hall></Svg>;
};

// 4: no bones: an x-ray card, then he squeezes through the gap like toothpaste
const IkSqueeze: React.FC<V> = ({f, sc}) => {
  const bo = at(sc, 'bones', 1, 58), sq = at(sc, 'squeezed', 1, 105), th = at(sc, 'through', 1, 145);
  if (f < sq - 6) {
    const k = ip(f, [bo - 6, bo + 4], [0, 1], back);
    return <Svg><Rays f={f} a="#2a8ae0" b="#4ab0ff" cy={1050} /><Cam z={1.02} cy={1050}>
      <Octopus x={540} y={900} s={0.82} f={f} spread={1} mood="happy" mouth="grin" />
      {k > 0.01 && <g transform={`translate(540 1250) scale(${k})`}><rect x={-230} y={-60} width={460} height={110} rx={28} fill="#fff" stroke={INK} strokeWidth={9} /><Txt x={0} y={22} s={64} fill="#e0303f">0 Bones!</Txt></g>}
    </Cam></Svg>;
  }
  const p = ip(f, [sq - 6, th + 4], [0, 1], io), pop = f > th + 4, ox = lerp(250, 265, p), oy = lerp(1000, 700, p), sqz = pop ? 0 : Math.sin(p * Math.PI) * 0.9;
  const oct = <Octopus x={ox} y={oy} s={0.46} f={f} squeeze={sqz} spread={0.3} mood={pop ? 'happy' : 'scared'} mouth={pop ? 'grin' : 'o'} look={[0, -1]} r={pop ? -10 : 0} />;
  return <Svg><Hall f={f}><Cam z={1.3} cx={-311} cy={-114} x={shake(f, th + 4, 10)}>
    <Tank f={f} lid={0.4} />
    <clipPath id="ikin"><rect x={190} y={700} width={700} height={520} /></clipPath><clipPath id="ikout"><rect x={0} y={0} width={1080} height={pop ? 2000 : 668} /></clipPath>
    {!pop && <g clipPath="url(#ikin)">{oct}</g>}<g clipPath="url(#ikout)">{oct}</g>
    <Star x={260} y={660} k={(f - th - 4) / 14} s={0.4} />
  </Cam></Hall></Svg>;
};

// 5: tiptoeing across the dark floor on eight arms, a wet trail behind, to the drain
const IkFloor: React.FC<V> = ({f, sc}) => {
  const dr = at(sc, 'drain', 1, 120), p = ip(f, [0, dr], [0, 1], io), x = lerp(200, 760, p);
  return <Svg><Hall f={f} floor={1300}><Cam z={1.02} cy={1050}>
    <Tank f={f} x={170} y={1300} w={420} h={420} lid={0.4} />
    {Array.from({length: 10}).map((_, i) => { const tx = 200 + i * 60; return tx < x - 40 ? <ellipse key={i} cx={tx} cy={1330 + (i % 2) * 14} rx={22} ry={8} fill="#9ad8f0" opacity={0.8} /> : null; })}
    <g transform="translate(830 1330)"><ellipse rx={90} ry={26} fill="#3a3a5a" stroke={INK} strokeWidth={8} />{[-50, -25, 0, 25, 50].map(dx => <path key={dx} d={`M${dx},-20 V20`} stroke="#8a8ab0" strokeWidth={6} />)}</g>
    <Octopus x={x} y={1100} s={0.5} f={f} spread={1} sneak={f * 0.5} mood="sly" mouth="smile" look={[1, 0.6]} />
    <path d={`M${x + 90},${1000} l40,-20 M${x + 100},${1030} l46,0`} stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
  </Cam></Hall></Svg>;
};

// 6: cutaway: the pipe winds down to the sea; Inky slides like a water-slide; "50 m"; splash into the ocean
const IkPipe: React.FC<V> = ({f, sc}) => {
  const fi = at(sc, 'fifty', 1, 80), oc = at(sc, 'ocean', 1, 180), p = ip(f, [30, oc], [0, 1], in2), splash = ip(f, [oc, oc + 14], [0, 1], out3);
  const path = 'M160,640 C160,900 900,800 900,1000 C900,1200 180,1100 180,1300 C180,1420 600,1360 820,1400';
  const pts: P[] = [[160, 640], [520, 820], [900, 1000], [540, 1170], [180, 1300], [500, 1380], [820, 1400]];
  const seg = Math.min(pts.length - 2, Math.floor(p * (pts.length - 1))), t = p * (pts.length - 1) - seg, pos: P = [lerp(pts[seg][0], pts[seg + 1][0], t), lerp(pts[seg][1], pts[seg + 1][1], t)];
  const k = ip(f, [fi - 4, fi + 6], [0, 1], back);
  return <Svg><rect width={1080} height={1920} fill="#7a5a3a" />{Array.from({length: 30}).map((_, i) => <ellipse key={i} cx={random(`s${i}`) * 1080} cy={600 + random(`t${i}`) * 900} rx={20 + random(`u${i}`) * 30} ry={10 + random(`u${i}`) * 12} fill="#8e6a48" />)}
    <rect width={1080} height={560} fill="#4a4ac8" /><path d="M0,560 H1080" stroke={INK} strokeWidth={8} />
    <path d="M760,1330 Q900,1300 1080,1320 V1500 H760 Z" fill="#2fa0e0" stroke={INK} strokeWidth={7} />
    <path d={path} fill="none" stroke={INK} strokeWidth={84} strokeLinecap="round" /><path d={path} fill="none" stroke="#b8c0d0" strokeWidth={66} strokeLinecap="round" /><path d={path} fill="none" stroke="#e8eef8" strokeWidth={20} strokeLinecap="round" opacity={0.6} />
    {splash < 0.01 && <Octopus x={pos[0]} y={pos[1] + 50} s={0.3} f={f} spread={0.2} mood="happy" mouth="grin" r={p * 720} />}
    {splash > 0.01 && <g><Dust x={860} y={1380} k={splash} s={0.6} /><Octopus x={900} y={1360 - 60 * splash} s={0.3} f={f} spread={1} mood="happy" mouth="grin" wave={1} /></g>}
    {k > 0.01 && <g transform={`translate(540 1220) scale(${k})`}><rect x={-150} y={-56} width={300} height={100} rx={26} fill="#fff" stroke={INK} strokeWidth={8} /><Txt x={0} y={20} s={64} fill="#e0303f">50 m</Txt></g>}
    {p > 0.1 && splash < 0.5 && <g transform={`translate(${pos[0] + 120} ${pos[1] - 80})`}><Txt x={0} y={0} s={56} fill="#fff" line={INK}>Wheee!</Txt></g>}
    {splash > 0.4 && <g transform="translate(560 720)"><rect x={-180} y={-56} width={360} height={100} rx={26} fill="#2fa0e0" stroke={INK} strokeWidth={8} /><Txt x={0} y={20} s={60} fill="#fff">OCEAN!</Txt></g>}
  </Svg>;
};

// 7: morning: the keeper with a coffee finds the empty tank and a wet trail
const IkMorning: React.FC<V> = ({f, sc}) => {
  const em = at(sc, 'empty', 1, 56), tr = at(sc, 'trail', 1, 100), shock = f > em - 2;
  return <Svg><Hall f={f} day><Cam z={1.02} cy={1050} x={shake(f, em, 8)}>
    <Tank f={f} x={640} w={600} h={500} lid={0.4} empty />
    {Array.from({length: 9}).map((_, i) => <ellipse key={i} cx={340 + i * 80} cy={1340 + (i % 2) * 14} rx={24} ry={9} fill="#7fc8e8" opacity={f > tr - 4 ? 0.9 : 0.5} />)}
    <Human x={230} y={1380} s={0.72} f={f} kind="clerk" alt shirtC="#2fa0b0" mood={shock ? 'scared' : 'happy'} mouth={shock ? 'shock' : 'smile'} look={[0.9, 0.2]} lh={shock ? [-120, -620] : [-150, -300]} rh={[150, -420]} lb={shock ? 60 : 24} held={<g transform={`translate(150 ${shock ? -380 : -420}) rotate(${shock ? 50 : 0})`}><path d="M-34,-50 L34,-50 L26,40 L-26,40 Z" fill="#fff" stroke={INK} strokeWidth={6} /><path d="M34,-30 q26,10 0,40" fill="none" stroke={INK} strokeWidth={6} /></g>} />
    {shock && <g transform={`translate(640 ${1020 + Math.sin(f * 0.3) * 8})`}><Txt x={0} y={0} s={190} fill="#ffe23d" line={INK} lw={0.12}>?</Txt></g>}
  </Cam></Hall></Svg>;
};

// 8: the question as two pictures
const Panel: React.FC<{y: number; k: number; c: string; hot: boolean; t: string; f: number; children: React.ReactNode}> = ({y, k, c, hot, t, f, children}) => (
  <g transform={`translate(540 ${y}) scale(${k * (hot ? 1.03 + Math.sin(f * 0.5) * 0.012 : 0.97)})`}><rect x={-450} y={-190} width={900} height={380} rx={46} fill={c} stroke={hot ? '#ffe23d' : INK} strokeWidth={16} />{children}
    <Txt x={190} y={30} s={80} fill="#fff" line={INK} lw={0.2}>{t}</Txt></g>
);
const IkAsk: React.FC<V> = ({f, sc}) => {
  const a = at(sc, 'genius', 1, 60), b = at(sc, 'rude', 1, 100), ka = ip(f, [0, 10], [0, 1], back), kb = ip(f, [5, 15], [0, 1], back), on = f >= b - 3 ? 2 : f >= a - 3 ? 1 : 0;
  return <Svg><Hall f={f}>
    <Panel f={f} y={780} k={ka} c="#7b2fd0" hot={on === 1} t="GENIUS?"><g transform="translate(-240 110) scale(0.34)"><Octopus x={0} y={0} s={1} f={f} spread={0.8} mood="happy" mouth="grin" cap /></g></Panel>
    <Panel f={f} y={1180} k={kb} c="#ff5a4a" hot={on === 2} t="RUDE?"><g transform="translate(-240 110) scale(0.34)"><Octopus x={0} y={0} s={1} f={f} spread={0.8} mood="sly" mouth="tongue" wave={1} /></g></Panel>
  </Hall></Svg>;
};
export const INKY_VISUALS: Record<string, React.FC<V>> = {ik_hook: IkHook, ik_meet: IkMeet, ik_gap: IkGap, ik_squeeze: IkSqueeze, ik_floor: IkFloor, ik_pipe: IkPipe, ik_morning: IkMorning, ik_ask: IkAsk};
