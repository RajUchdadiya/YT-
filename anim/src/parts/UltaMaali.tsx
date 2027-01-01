import React from 'react';
import {AbsoluteFill, Easing} from 'remotion';
import {Scene} from '../types';
import {ip} from './ElephantRig';
import {at, talk, shake, Cam} from './DadiUlluScenes';
import {Svg} from './ZombieScenes';
import {Big, Chip, pop} from './BichhuScenes';
import {Bat, DadiSc, Face, Tree, Yard} from './UltaScenes';
import {Cel, DAWN_LEAF, FarTrees, Fireflies, Foliage, Ground, Guava, House, LINE, Matka, NearLeaves, NightSky, Person, Pt, Torch, uid} from './GaonArt';

// chamgadar_hi (2027-01-01): remake of ulta_bhoot_hi with the makdi opening. A stone is about to hit the "ghost"; it is a fruit bat, and a gardener.
// Seeds: Indian flying fox is a seed disperser (Lahore study), mahua seeds up to 7 km from the tree (Mongabay India).
type V = {f: number; dur: number; sc: Scene; fps: number};
const io = Easing.inOut(Easing.quad), out = Easing.out(Easing.back(1.5)), mix = (a: number, b: number, k: number) => a + (b - a) * k;
const Stone: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><Cel d="M-44,10 C-48,-20 -22,-42 8,-40 C36,-38 50,-14 44,12 C38,34 8,38 -14,36 C-32,34 -42,26 -44,10Z" base="#d3d8e8" shade="#7f86a6" rw={10}><path d="M-18,-20 q16,-12 32,-4" stroke="#ffffff" strokeWidth={7} fill="none" /></Cel></g>;
// Gopu ready to throw: the hand with the stone is behind his head, the other hand aims. k 0 = pulled back, 1 = swinging forward
const Thrower: React.FC<{x: number; y: number; s: number; f: number; k: number; feel?: 'cross' | 'scared' | 'wow'; has?: number}> = ({x, y, s, f, k, feel = 'cross', has = 1}) => {
  const L: Pt = [mix(-164, -70, k), mix(-396, -500, k)];
  return <Person who="gopu" x={x} y={y} s={s} f={f} turn={0.65} pitch={0.8} tilt={-5} feel={feel} look={[0.5, -0.8]} L={L} lh="fist" lr={-20} Rr={[120, -318]} rh="open" rr={34} lean={mix(-9, 3, k)} hold={has > 0.02 ? <Stone x={L[0] - 10} y={L[1] - 40} s={1.25 * has} /> : undefined} />;
};

// 1. "Ruko!": the stone is already in the air over his head
const Hook: React.FC<V> = ({f, sc}) => {
  const m = at(sc, 'मत', 1, 24), c = at(sc, 'कंबल', 1, 54), k = ip(f, [m - 9, m - 3, m, m + 10], [0, 0.85, 0.85, 0], io), z = ip(f, [c - 8, c + 6], [0, 1], io);
  return <Svg><Cam z={1 + 0.05 * z + f * 0.0003} cx={540} cy={1250} x={shake(f, 0, 8) + shake(f, m - 3, 14)}>
    <Yard f={f} moon={[540, 960, 262]} house={[185, 1400, 0.72]} />
    <Bat x={540} y={672} s={1.14} f={f} dark swing={Math.sin(f * 0.16) * 2 + shake(f, c, 7, 26)} glow={0.75 + 0.25 * Math.sin(f * 0.25)} look={[-0.6, -0.5]} />
    <Thrower x={330} y={1800} s={0.94} f={f} k={k} feel={f < m ? 'cross' : 'scared'} />
    <Person who="chutki" x={778} y={1815} s={0.9} f={f} turn={-0.7} pitch={0.5} tilt={4} feel="scared" look={[-0.8, -0.3]} L={[-150, -300]} lr={-50} Rr={[96, -360]} rr={10} lean={f >= m - 4 ? -5 : 2} />
    <Fireflies f={f} n={10} /></Cam><NearLeaves f={f} /></Svg>;
};
// 2. Dadi; slow push towards her and the thing behind her, a jump when the eaten guava hits her
const Bhoot: React.FC<V> = (p) => { const sc = p.sc, r0 = at(sc, 'रोज़', 1, 50), hk = at(sc, 'खा', 1, 95), k = ip(p.f, [r0 - 4, r0 + 10], [0, 1], io); return <AbsoluteFill style={{transform: `translateX(${shake(p.f, hk, 14)}px) scale(${1 + 0.1 * k})`, transformOrigin: '50% 55%'}}><DadiSc {...p} /></AbsoluteFill>; };
// 3. torch, the blanket opens, and then a close look: these are wings
const Open: React.FC<V> = ({f, sc}) => {
  const a = at(sc, 'टॉर्च', 1, 12), b = at(sc, 'खुल', 1, 50), p = at(sc, 'पर', 1, 75), w = at(sc, 'पंख', 1, 110), fl = f > w - 3 ? Math.sin((f - w) * 0.5) * 0.14 : Math.sin(f * 0.2) * 0.03, k = ip(f, [b - 5, b + 8], [0, 1], out) + (f > b + 8 ? fl : 0), on = f >= a, z = ip(f, [p - 4, p + 9], [0, 1], io), u = uid();
  if (f >= p) return <Svg><Cam z={1 + (f - p) * 0.0009} cx={540} cy={1000} x={shake(f, w, 10)}><NightSky f={f} moon={[540, 980, 330]} /><Ground y={1380} /><Tree f={f} />
    <defs><linearGradient id={u} gradientUnits="userSpaceOnUse" x1={540} y1={1920} x2={540} y2={700}><stop offset="0" stopColor="#fff6b8" stopOpacity={0.75} /><stop offset="0.6" stopColor="#ffe98a" stopOpacity={0.35} /><stop offset="1" stopColor="#ffe98a" stopOpacity={0.05} /></linearGradient></defs><path d="M470,1940 L40,700 Q540,560 1040,700 L610,1940Z" fill={`url(#${u})`} />
    <Bat x={540} y={674} s={0.86} f={f} open={k} lit look={[Math.sin(f * 0.15) * 0.7, -0.3]} glow={0} fruit cute blink={f > w + 6 && f < w + 11 ? 1 : 0} /><Fireflies f={f} n={8} />
    </Cam><Chip x={540} y={1400} k={pop(f, w)} t="Ye To Pankh Hain!" /><NearLeaves f={f} /></Svg>;
  return <Svg><Cam x={shake(f, b, 14)} z={1 + 0.05 * z + f * 0.0002} cx={540} cy={1000}><Yard f={f} moon={[880, 1010, 90]} house={[190, 1410, 0.7]} />
    <defs><linearGradient id={u} gradientUnits="userSpaceOnUse" x1={376} y1={1404} x2={540} y2={760}><stop offset="0" stopColor="#fff6b8" stopOpacity={0.85} /><stop offset="0.6" stopColor="#ffe98a" stopOpacity={0.4} /><stop offset="1" stopColor="#ffe98a" stopOpacity={0.12} /></linearGradient></defs>
    {on && <path d="M356,1400 L60,660 Q540,560 1020,720 L396,1408Z" fill={`url(#${u})`} />}
    <Bat x={540} y={676} s={0.9} f={f} open={k} swing={on && k < 0.1 ? Math.sin(f * 0.9) * 2.2 : 0} lit={on} look={[0, -0.3]} glow={k > 0.5 ? 0.25 : 0.8} dark={k <= 0.5} fruit={k > 0.5} cute={k > 0.9} />
    <Person who="gopu" x={300} y={1770} s={0.86} f={f} turn={0.5} pitch={1} feel={f < p ? 'scared' : 'wow'} look={[0.4, -0.9]} Rr={[118, -398]} rh="fist" rr={16} L={[-120, -330]} lr={-22} lean={-6} hold={<g transform="translate(118 -398)"><Torch x={4} y={-6} r={14} /></g>} />
    <Person who="chutki" x={770} y={1770} s={0.84} f={f + 9} turn={-0.5} pitch={1} feel="wow" look={[-0.3, -0.9]} L={f < w ? [-96, -350] : [-124, -372]} Rr={[96, -350]} lh={f < w ? 'open' : 'point'} lr={-14} rr={14} />
    </Cam><Chip x={540} y={1316} k={pop(f, w)} t="Ye To Pankh Hain!" /><NearLeaves f={f} /></Svg>;
};
// 5. hat on -> flight with a km counter -> new trees in the morning
const Jhaari: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => <g transform={`translate(${x} ${y}) rotate(${r})`}><path d="M-52,-46 C-130,-70 -130,46 -56,40" stroke={LINE} strokeWidth={22} fill="none" /><path d="M-52,-46 C-130,-70 -130,46 -56,40" stroke="#3fa0e8" strokeWidth={11} fill="none" /><Cel d="M44,18 L128,-46 L146,-26 L52,56Z" base="#4fb4f5" shade="#1f6bb0" rw={8} /><Cel d="M118,-70 L166,-22 L150,-8 L104,-54Z" base="#8fd4ff" shade="#1f6bb0" rw={8} /><Cel d="M-60,-64 H52 L64,66 H-70Z" base="#4fb4f5" shade="#1f6bb0" rw={16}><path d="M-64,-30 H60 M-68,36 H64" stroke="#1f6bb0" strokeWidth={7} /></Cel></g>;
const Sapling: React.FC<{x: number; y: number; k: number; s: number; i: number}> = ({x, y, k, s, i}) => k <= 0.01 ? null : <g transform={`translate(${x} ${y}) scale(${s * k})`}><ellipse cx={0} cy={4} rx={90} ry={16} fill="#1e3a18" opacity={0.35} /><Cel d="M-22,4 C-14,-60 -18,-120 -12,-210 H14 C18,-120 14,-60 26,4Z" base="#a8734a" shade="#6b4230" rw={9} /><Foliage k={`sp${i}`} tones={DAWN_LEAF} l={36} dens={0.9} list={[[0, -280, 140, 110]]} /><Guava x={-62} y={-216} s={0.8} /><Guava x={58} y={-236} s={0.8} /></g>;
const Maali: React.FC<V> = (p) => {
  const {f, sc} = p, u = uid(), m = at(sc, 'माली', 1, 40), e = at(sc, 'फल', 1, 62) - 4, n = at(sc, 'सात', 1, 105), g = at(sc, 'फिर', 1, 165) - 3, t = at(sc, 'नए', 1, 176);
  const pour = ip(f, [m + 6, m + 14], [0, 1]), gr = ip(f, [m + 12, m + 30], [0.15, 1], out);
  if (f < e) return <Face {...p} day hat={m - 4}>
    <g transform="translate(884 1660)"><Cel d="M-62,-70 H62 L46,20 H-46Z" base="#d9703a" shade="#8f3f22" rw={12} /><path d="M-70,-84 H70 V-58 H-70Z" fill="#f08a4c" stroke={LINE} strokeWidth={6} strokeLinejoin="round" />{f >= m + 4 && <g transform={`translate(0 -84) scale(${gr})`}><path d="M0,0 C4,-40 -4,-70 0,-104" stroke="#3f8a34" strokeWidth={13} fill="none" strokeLinecap="round" /><Cel d="M0,-96 C-60,-150 -84,-90 -2,-66Z" base="#7fd04a" shade="#3f8a34" rw={6} /><Cel d="M0,-96 C60,-156 88,-92 2,-62Z" base="#9be25c" shade="#3f8a34" rw={6} /></g>}</g>
    {f >= m + 2 && <><Jhaari x={716} y={1430} r={mix(-10, 26, pour)} />{pour > 0.9 && [0, 1, 2, 3, 4].map(i => <path key={i} transform={`translate(${860 + i * 11} ${1440 + ((f * 13 + i * 31) % 120)})`} d="M0,-14 C9,0 9,12 0,12 C-9,12 -9,0 0,-14Z" fill="#6fd0ff" stroke={LINE} strokeWidth={3} />)}</>}
    <Chip x={540} y={700} k={f < m + 1 ? pop(f, at(sc, 'चोर', 1, 24)) : 0} t="Chor?" />
    <Chip x={540} y={700} k={pop(f, m + 3)} t="Ye To Maali Hai!" c="#2fa05a" />
  </Face>;
  const q = f - e, day = ip(f, [g - 2, g + 8], [0, 1]), km = Math.round(ip(f, [n - 16, n + 8], [0, 7], io)), sx = ip(f, [e, g], [0, 1900]), bx = ip(f, [e, e + 14, g - 4, g + 26], [320, 520, 540, 840], io), by = ip(f, [e, e + 14, g, g + 26], [1230, 1340, 1340, 1130], io) + Math.sin(f * 0.34) * 22;
  return <Svg><defs><linearGradient id={u} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3f8fe0" /><stop offset="0.45" stopColor="#9fdcff" /><stop offset="0.72" stopColor="#fff0b8" /></linearGradient></defs>
    {day < 1 && <g><NightSky f={f} moon={[780, 950, 130]} /><Ground y={1400} />{[300, 1120, 1940, 2760].map((x, i) => <House key={i} x={x - sx * 0.55} y={1450} s={0.66} />)}{[640, 1500, 2360].map((x, i) => <g key={`t${i}`} transform={`translate(${x - sx} 1650) scale(0.85)`}><Cel d="M-22,4 C-14,-60 -18,-120 -12,-210 H14 C18,-120 14,-60 26,4Z" base="#7a5a78" shade="#38284e" rw={9} /><Foliage k={`nt${i}`} l={40} list={[[0, -270, 150, 110]]} /></g>)}</g>}
    {day > 0 && <g opacity={day}><rect width={1080} height={1920} fill={`url(#${u})`} /><circle cx={230} cy={980} r={110} fill="#fff3b0" stroke="#ffcf4a" strokeWidth={9} /><FarTrees hz={1400} c={['#9fcf9a', '#6fae78', '#4f8f5a']} /><Ground y={1420} c={['#a8d85a', '#6fae40', '#3f7a34']} grass={DAWN_LEAF} light="#fff2a8" /></g>}
    {day > 0 && ([[190, 1560, 0.95], [890, 1580, 1], [380, 1690, 1.15], [700, 1720, 1.2]] as number[][]).map(([x, y, s], i) => <Sapling key={i} i={i} x={x} y={y} s={s} k={ip(f, [t + i * 4, t + i * 4 + 11], [0, 1], out)} />)}
    {f > n - 16 && f < g + 6 && Array.from({length: 9}, (_, i) => { const a = f - (n - 16 + i * 5); return a < 0 || a > 24 ? null : <ellipse key={i} cx={bx - 10 - a * 7} cy={by - 90 + a * a * 0.95} rx={19} ry={13} fill="#ffe9a8" stroke={LINE} strokeWidth={4} transform={`rotate(${a * 20} ${bx - 10 - a * 7} ${by - 90 + a * a * 0.95})`} />; })}
    <g transform={`translate(${bx} ${by}) rotate(${176 + Math.sin(f * 0.17) * 3}) scale(${ip(f, [g, g + 26], [1, 0.5])})`}><Bat x={0} y={0} s={0.74} f={f} open={0.84 + 0.16 * Math.sin(f * 0.75)} lit cute hat fruit={q < 22} look={[0.3, 0.2]} /></g>
    <Big y={800} k={f < n - 16 || f > g + 2 ? 0 : pop(f, n - 16)} t={`${km} Km Door!`} s={128} c="#ffe23d" />
    <Big y={800} k={pop(f, t)} t="Naye Ped!" s={128} c="#ffffff" />
    <NearLeaves f={f} c={day > 0.5 ? '#3f5a24' : undefined} /></Svg>;
};
// 6. Dadi looks at her own tree, the gardener hangs there with his hat on
const Ped: React.FC<V> = ({f, sc}) => {
  const u = uid(), d = at(sc, 'दादी', 1, 20), l = at(sc, 'लगाया', 1, 55), w = f > l ? 1 : 0;
  return <Svg><Cam z={1 + f * 0.0006} cy={1150}><defs><linearGradient id={u} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a78c8" /><stop offset="0.3" stopColor="#f3a5a0" /><stop offset="0.55" stopColor="#ffd08a" /><stop offset="0.72" stopColor="#fff0b8" /></linearGradient></defs>
    <rect width={1080} height={1920} fill={`url(#${u})`} /><FarTrees hz={1330} c={['#e8ae7c', '#b9885c', '#6f7a48']} /><Ground y={1350} c={['#d8c25a', '#8fa040', '#3f6334']} grass={DAWN_LEAF} light="#fff2a8" /><House x={215} y={1410} s={0.72} night={false} />
    <Tree f={f} tones={DAWN_LEAF} day />
    <Bat x={610} y={674} s={0.92} f={f} cute hat look={[w ? 0.5 : -0.5, -0.5]} blink={w && (f - l) % 16 < 8 ? 1 : 0} swing={w * Math.sin((f - l) * 0.4) * 6} />
    <Person who="dadi" x={322} y={1805} s={1.02} f={f} turn={f < d ? 0.2 : 0.55} pitch={f < d ? 0 : 0.7} feel="wow" look={[0.7, -0.7]} L={[-70, -420]} lr={20} Rr={f < d ? [96, -200] : [176, -420]} rh={f < d ? 'open' : 'point'} rr={f < d ? 170 : 30} />
    <Person who="chutki" x={775} y={1815 - Math.abs(Math.sin(f * 0.25)) * 26 * w} s={0.82} f={f + 8} turn={-0.4} pitch={0.8} feel="happy" look={[-0.3, -0.9]} L={[-92, -350]} Rr={[92, -350]} lr={-12} rr={12} />
    </Cam><NearLeaves f={f} c="#3f5a24" /></Svg>;
};
// 7. "...doosre ped par ye kaun latka hai?" -> Gopu picks up the stone again -> hook
const Loop: React.FC<V> = ({f, sc}) => {
  const d = at(sc, 'दूसरे', 1, 30), c = at(sc, 'कौन', 1, 58), t = Math.max(0, f - d), has = ip(f, [c - 6, c + 2], [0, 1], out);
  return <Svg><Cam z={1 + 0.05 * ip(f, [d - 4, d + 8], [0, 1], io)} cy={1000} x={shake(f, d, 10)}><Yard f={f} moon={[540, 960, 262]} house={[185, 1400, 0.72]} /><Matka x={930} y={1500} s={0.9} />
    <Bat x={540} y={672} s={1.14} f={f} dark glow={f < d ? 0.3 : 1} swing={f < d ? 0 : Math.sin(t * 0.32) * 7 * Math.exp(-t * 0.03)} look={[-0.6, -0.5]} />
    <Person who="dadi" x={800} y={1815} s={0.98} f={f} turn={-0.55} pitch={0.35} feel={f < d ? 'cross' : 'scared'} look={[-0.7, -0.5]} talk={talk(sc, f)} L={f < d ? [-90, -240] : [-170, -470]} lh={f < d ? 'fist' : 'point'} lr={f < d ? 90 : -34} Rr={[100, -230]} rh="fist" rr={-90} />
    {has > 0.02 ? <Thrower x={330} y={1800} s={0.94} f={f} k={0} has={has} /> : <Person who="gopu" x={330} y={1800} s={0.94} f={f} turn={0.5} pitch={f < d ? 0 : 0.8} feel={f < d ? 'happy' : 'scared'} look={[0.5, f < d ? 0 : -0.8]} L={[-104, -160]} Rr={[104, -170]} />}
    <Fireflies f={f} n={10} /></Cam><NearLeaves f={f} /></Svg>;
};
export const MAALI_VISUALS: Record<string, React.FC<V>> = {um_hook: Hook, um_dadi: Bhoot, um_open: Open, um_face: Face, um_maali: Maali, um_ped: Ped, um_loop: Loop};
