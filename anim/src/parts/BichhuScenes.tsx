import React from 'react';
import {Easing, random} from 'remotion';
import {Scene} from '../types';
import {ip} from './ElephantRig';
import {at, shake, Cam, talk} from './DadiUlluScenes';
import {Svg} from './ZombieScenes';
import {Rays, Txt} from './RaccoonRig';
import {Cel, LINE, Matka, Person, Pt, uid} from './GaonArt';
import {Balti, Slip} from '../long/ChhatArt';
import {Baitha, DUD, Man} from '../long/ChhatProps';

// "Bichhu Ka Zehar Kitne Rupaye Litre Hai?" (bichhu_karodpati_hi, Hindi channel, 2026-12-31). Searched question.
// Facts: deathstalker venom is often called the dearest liquid, an ESTIMATE of about $39 million a gallon (about Rs 96 crore a litre at 93.6);
// one scorpion gives at most about 2 mg at a time, so a litre needs about 5 lakh rounds (once a day = 1,369 years). It is a yellow desert species.
type V = {f: number; dur: number; sc: Scene; fps: number};
const io = Easing.inOut(Easing.quad), out = Easing.out(Easing.back(1.7)), R = (k: string) => random(k), mix = (a: number, b: number, q: number) => a + (b - a) * q;
const SUN = '#fff0b8', GOLD = '#ffd23d', GOLDS = '#c8861f', ZE = '#c9ff4a';
type Feel = 'sly' | 'happy' | 'scared' | 'cross' | 'sad';
const COL = {lal: ['#ee5a34', '#a32c30', '#ffb37e', '#5c1626'], peela: ['#ffd04a', '#c9831f', '#fff3ae', '#7e451c']} as const;

// ---------- the scorpion: front view, tail curling over the head. Origin = floor, middle. About 800 wide and 900 high ----------
const UP: Pt[] = [[78, -330], [178, -424], [250, -546], [252, -682], [176, -790], [62, -838], [-52, -806], [-104, -690]];
const LOW: Pt[] = [[-50, -370], [-122, -460], [-214, -514], [-316, -506], [-394, -440], [-434, -346], [-448, -244], [-450, -140]];
const tailPts = (f: number, low: number, wag: number): Pt[] => UP.map((p, i) => { const q = LOW[i], s = Math.sin(f * 0.09 + i * 0.45) * i * 2.4 * (1 - low * 0.7) + wag * i * i * 1.6; return [mix(p[0], q[0], low) + s, mix(p[1], q[1], low) + Math.abs(s) * 0.12]; });
/** price tag on a string; origin = where the string is tied */
const Daam: React.FC<{t: string; f: number; r?: number; s?: number}> = ({t, f, r = 0, s = 1}) => {
  const w = t.length * 29 + 74;
  return <g transform={`rotate(${r + Math.sin(f * 0.13) * 5}) scale(${s})`} strokeLinejoin="round"><path d="M0,0 V56" stroke={LINE} strokeWidth={7} /><path d={`M${-w / 2},62 L${-w / 2 + 26},38 H${w / 2 - 26} L${w / 2},62 V136 H${-w / 2}Z`} fill="#fffbe6" stroke={LINE} strokeWidth={8} /><circle cy={58} r={9} fill={LINE} /><Txt x={0} y={120} s={58} fill="#e0303f">{t}</Txt></g>;
};
type BP = {x: number; y: number; s?: number; f: number; c?: keyof typeof COL; feel?: Feel; look?: Pt; glass?: number; chain?: boolean; open?: number; lift?: [number, number]; low?: number; wag?: number; drop?: number; tag?: string; tagR?: number; cow?: boolean; beard?: number; sweat?: boolean; walk?: number; r?: number};
const Bichhu: React.FC<BP> = ({x, y, s = 1, f, c = 'lal', feel = 'sly', look = [0, 0], glass = -1, chain, open = 0.4, lift = [0, 0], low = 0, wag = 0, drop = 0, tag, tagR = 0, cow, beard = 0, sweat, walk = 0, r = 0}) => {
  const [b, sh, li, dk] = COL[c], u = uid(), P = tailPts(f, low, wag), br = Math.sin(f * 0.13) * 4, bl = f % 92 > 87, tip = P[7], bulb = P[6], prev = P[5], rad = [86, 82, 77, 72, 66, 59], jit = feel === 'scared' ? Math.sin(f * 2) * 2.4 : 0;
  const a = Math.atan2(tip[1] - bulb[1], tip[0] - bulb[0]) * 180 / Math.PI - 90;
  const leg = (d: number, i: number) => { const w = Math.sin(walk + i * 1.7 + (d > 0 ? 1.6 : 0)) * (walk ? 22 : 0), K: Pt[] = [[286, -318], [312, -248], [270, -186], [204, -140]], F: Pt[] = [[400, -84], [398, -34], [326, 0], [226, 14]], p = `M${d * 110},${-168 + br} L${d * K[i][0]},${K[i][1] + br} L${d * F[i][0] + w},${F[i][1] - Math.max(0, w)}`; return <g key={`${d}${i}`} fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={p} stroke={LINE} strokeWidth={38} /><path d={p} stroke={i < 2 ? sh : b} strokeWidth={27} /><path d={p} stroke={li} strokeWidth={6} opacity={0.6} transform="translate(-3 -6)" /></g>; };
  const eyeR = feel === 'scared' ? 44 : 39;
  const TP: Pt[] = [low > 0.5 ? [10, -290] : [24, -250], ...P.slice(0, 7)], tube = 'M' + TP.map(q => `${q[0].toFixed(1)},${(q[1] + br).toFixed(1)}`).join(' L');
  const tailG = <g>
    <path d={tube} stroke={LINE} strokeWidth={112} fill="none" /><path d={tube} stroke={sh} strokeWidth={97} fill="none" />
    {rad.map((q, i) => { const p = P[i], o = i ? P[i - 1] : TP[0], t = Math.atan2(p[1] - o[1], p[0] - o[0]) * 180 / Math.PI + 90; return <g key={i} transform={`translate(${p[0]} ${p[1] + br}) rotate(${t})`}><Cel d={`M${-q * 0.76},${q * 0.98} C${-q * 1.14},${q * 0.3} ${-q * 1.04},${-q * 0.8} ${-q * 0.6},${-q * 0.92} H${q * 0.6} C${q * 1.04},${-q * 0.8} ${q * 1.14},${q * 0.3} ${q * 0.76},${q * 0.98}Z`} base={b} shade={sh} rim={SUN} lw={7} rw={11} dx={8} dy={-6}><path d={`M${-q},${q * 0.52} Q0,${q * 0.86} ${q},${q * 0.52}`} stroke={sh} strokeWidth={11} fill="none" /><ellipse cx={-q * 0.24} cy={-q * 0.26} rx={q * 0.2} ry={q * 0.3} fill={li} opacity={0.75} /></Cel></g>; })}
      <g transform={`translate(${bulb[0]} ${bulb[1] + br}) rotate(${a})`}><path d="M-26,42 Q-22,112 14,140 Q30,92 32,40Z" fill={dk} stroke={LINE} strokeWidth={7} /><Cel d="M-42,-60 C-78,-22 -68,46 -18,62 H22 C70,46 78,-22 42,-60Z" base={dk} shade="#2c0b18" rim={SUN} lw={7} rw={10}><ellipse cx={-16} cy={-12} rx={10} ry={18} fill="#fff" opacity={0.45} /></Cel></g>
      {drop > 0 && <g transform={`translate(${tip[0]} ${tip[1] + br + 14})`}><circle cy={22} r={120} fill={`url(#d${u})`} opacity={0.75 + 0.25 * Math.sin(f * 0.25)} /><path transform={`scale(${drop})`} d="M0,-22 C24,14 34,30 34,46 A34,34 0 0 1 -34,46 C-34,30 -24,14 0,-22Z" fill={ZE} stroke={LINE} strokeWidth={6} /><ellipse cx={-11 * drop} cy={38 * drop} rx={7 * drop} ry={13 * drop} fill="#fff" /></g>}
  </g>;
  return (
    <g transform={`translate(${x + jit} ${y}) rotate(${r}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
      <defs><radialGradient id={`d${u}`}><stop offset="0" stopColor="#f8ffb0" stopOpacity={0.95} /><stop offset="0.35" stopColor={ZE} stopOpacity={0.5} /><stop offset="1" stopColor={ZE} stopOpacity={0} /></radialGradient></defs>
      <ellipse cy={10} rx={400} ry={40} fill="#3a1830" opacity={0.28} />
      {low < 0.5 && tailG}
      {/* back, legs */}
      {[-1, 1].map(d => [0, 1].map(i => leg(d, i)))}
      <g transform={`translate(0 ${br})`}><Cel d="M0,-392 C126,-394 206,-318 202,-226 C200,-140 118,-96 0,-96 C-118,-96 -200,-140 -202,-226 C-206,-318 -126,-394 0,-392Z" base={b} shade={sh} rim={SUN} lw={8} rw={16}><path d="M-190,-290 Q0,-370 190,-290 M-206,-240 Q0,-322 206,-240" stroke={sh} strokeWidth={13} fill="none" /><path d="M-120,-346 Q-40,-376 30,-372" stroke={li} strokeWidth={12} fill="none" opacity={0.8} />{cow && <path d="M-150,-330 q40,-50 84,-12 q26,38 -22,54 q-70,16 -62,-42Z M70,-350 q60,-14 72,34 q4,40 -44,30 q-52,-18 -28,-64Z" fill="#5a2c34" />}</Cel></g>
      {[-1, 1].map(d => [2, 3].map(i => leg(d, i)))}
      {/* head */}
      <g transform={`translate(0 ${br * 1.3})`}>
        {cow && [-1, 1].map(d => <Cel key={d} d={`M${d * 72},-262 C${d * 90},-330 ${d * 150},-330 ${d * 158},-392 C${d * 190},-320 ${d * 164},-250 ${d * 112},-236Z`} base="#fff4d8" shade="#c9a87a" rim={SUN} lw={6} rw={8} />)}
        <Cel d="M0,-282 C98,-286 160,-240 164,-168 C168,-92 108,-44 0,-44 C-108,-44 -168,-92 -164,-168 C-160,-240 -98,-286 0,-282Z" base={b} shade={sh} rim={SUN} lw={8} rw={15}><path d="M-104,-258 Q-40,-276 24,-272" stroke={li} strokeWidth={12} fill="none" opacity={0.85} />{[-1, 1].map(d => <ellipse key={d} cx={d * 116} cy={-108} rx={28} ry={17} fill="#ff9a86" opacity={0.75} />)}</Cel>
        {[-1, 1].map(d => <circle key={d} cx={d * 128} cy={-206} r={10} fill={LINE} />)}
        {[-1, 1].map(d => bl && feel !== 'scared' || feel === 'happy' ? <path key={d} d={`M${d * 54 - 30},-166 q30,${feel === 'happy' ? -36 : 18} 60,0`} stroke={LINE} strokeWidth={11} fill="none" /> : <g key={d} transform={`translate(${d * 54} -172)`}><ellipse rx={eyeR} ry={eyeR + 4} fill="#fff" stroke={LINE} strokeWidth={7} /><circle cx={look[0] * 14} cy={look[1] * 14} r={feel === 'scared' ? 15 : 22} fill="#1d0c18" /><circle cx={look[0] * 14 + 7} cy={look[1] * 14 - 8} r={7} fill="#fff" />
          {(feel === 'sly' || feel === 'sad') && <path d={feel === 'sly' ? `M${-eyeR - 5},-6 A${eyeR + 4},${eyeR + 6} 0 0 1 ${eyeR + 5},-6Z` : `M${-eyeR - 5},${d < 0 ? 6 : -20} A${eyeR + 4},${eyeR + 6} 0 0 1 ${eyeR + 5},${d < 0 ? -20 : 6}Z`} fill={sh} stroke={LINE} strokeWidth={7} />}
          {feel === 'cross' && <path d={`M${-d * 48},-22 L${d * 46},-52`} stroke={LINE} strokeWidth={15} />}</g>)}
        {feel === 'happy' ? <path d="M-44,-116 Q0,-104 44,-116 Q34,-66 0,-66 Q-34,-66 -44,-116Z" fill="#6e1c2c" stroke={LINE} strokeWidth={7} /> : feel === 'scared' ? <ellipse cy={-92} rx={18} ry={22} fill="#6e1c2c" stroke={LINE} strokeWidth={7} /> : feel === 'sad' ? <path d="M-28,-82 Q0,-108 28,-82" stroke={LINE} strokeWidth={10} fill="none" /> : <path d="M-34,-102 Q8,-72 46,-114" stroke={LINE} strokeWidth={10} fill="none" />}
        {glass >= 0 && <g transform={`translate(0 ${mix(-420, 0, glass)}) rotate(${(1 - glass) * -30} 0 -170)`}><path d="M-112,-206 H112" stroke="#17131f" strokeWidth={20} />{[-1, 1].map(d => <g key={d}><path d={`M${d * 8},-212 H${d * 112} L${d * 102},-150 Q${d * 58},-112 ${d * 18},-150Z`} fill="#17131f" stroke={GOLD} strokeWidth={6} /><path d={`M${d * 58 - 26},-196 l24,0 l-20,38Z`} fill="#9fdcff" opacity={0.8} /></g>)}</g>}
        {beard > 0 && <Cel d={`M-62,-92 C-70,${mix(-80, -10, beard)} -34,${mix(-70, 60, beard)} 0,${mix(-60, 96, beard)} C34,${mix(-70, 60, beard)} 70,${mix(-80, -10, beard)} 62,-92 Q0,-60 -62,-92Z`} base="#f7f5fb" shade="#b8b0c8" rim={SUN} lw={6} rw={8} />}
        {sweat && <path d="M-146,-262 q-18,32 0,42 q18,-10 0,-42Z" transform={`translate(0 ${(f % 34) * 0.7})`} fill="#c8efff" stroke="#3f8fc4" strokeWidth={5} />}
        {chain && <g>{Array.from({length: 13}, (_, i) => { const q = i / 12, X = mix(-128, 128, q), Y = -78 + Math.sin(q * Math.PI) * 66; return <circle key={i} cx={X} cy={Y} r={14} fill={GOLD} stroke={LINE} strokeWidth={5} />; })}<circle cy={20} r={39} fill={GOLD} stroke={LINE} strokeWidth={7} /><circle cy={20} r={28} fill="none" stroke={GOLDS} strokeWidth={4} /><Txt x={0} y={37} s={48} fill="#8a4a10">₹</Txt></g>}
        {cow && <g><path d="M-124,-70 Q0,10 124,-70" stroke={LINE} strokeWidth={24} fill="none" /><path d="M-124,-70 Q0,10 124,-70" stroke="#3f7fff" strokeWidth={13} fill="none" /><g transform={`rotate(${Math.sin(f * 0.3) * 12} 0 -30)`}><path d="M-34,28 C-34,-20 -22,-34 0,-34 C22,-34 34,-20 34,28Z" fill={GOLD} stroke={LINE} strokeWidth={7} /><circle cy={34} r={10} fill={LINE} /></g></g>}
      </g>
      {/* claws */}
      {([-1, 1] as const).map((d, i) => { const l = lift[i], ex = d * 282, ey = -196 - l * 0.4 + br, wx = d * (302 - l * 0.12), wy = -300 - l + br, p = `M${d * 128},${-150 + br} Q${d * 210},${-120 + br} ${ex},${ey} L${wx},${wy}`; return <g key={d}><path d={p} stroke={LINE} strokeWidth={62} fill="none" /><path d={p} stroke={b} strokeWidth={48} fill="none" /><path d={p} stroke={li} strokeWidth={8} fill="none" opacity={0.6} transform="translate(-6 -10)" />
        <g transform={`translate(${wx} ${wy}) scale(${d} 1) rotate(${Math.sin(f * 0.11 + i) * 4 - 6})`}><g transform={`rotate(${-open * 34} -22 -52)`}><Cel d="M-34,-40 C-82,-76 -84,-158 -30,-206 C-36,-160 -22,-130 -4,-104 C-6,-76 -16,-50 -34,-40Z" base={sh} shade={dk} rim={SUN} lw={7} rw={9} /></g><Cel d="M34,24 C82,-8 96,-76 70,-134 C56,-176 28,-202 0,-216 C16,-168 14,-134 -8,-108 C-40,-98 -58,-66 -52,-28 C-48,8 -10,36 34,24Z" base={b} shade={sh} rim={SUN} lw={7} rw={12}><ellipse cx={18} cy={-54} rx={15} ry={30} fill={li} opacity={0.75} /></Cel></g></g>; })}
      {low >= 0.5 && tailG}
      {tag && <g transform={`translate(${tip[0]} ${tip[1] + br + (drop ? 74 : 30)})`}><Daam t={tag} f={f} r={tagR} /></g>}
    </g>
  );
};

// ---------- props and places ----------
const Coin: React.FC<{x: number; y: number; r: number; sp?: number}> = ({x, y, r, sp = 1}) => <g transform={`translate(${x} ${y}) scale(${Math.max(0.15, Math.abs(sp))} 1)`}><circle r={r} fill={GOLD} stroke={LINE} strokeWidth={7} /><circle r={r * 0.72} fill="none" stroke={GOLDS} strokeWidth={5} /><Txt x={0} y={r * 0.4} s={r * 1.15} fill="#8a4a10">₹</Txt></g>;
const Note: React.FC<{x: number; y: number; r?: number; s?: number; c?: number}> = ({x, y, r = 0, s = 1, c = 0}) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><rect x={-92} y={-48} width={184} height={96} rx={8} fill={['#ff9fd0', '#a8e06a', '#8fd0ff'][c % 3]} stroke={LINE} strokeWidth={7} /><rect x={-76} y={-33} width={152} height={66} rx={5} fill="none" stroke="#fff" strokeWidth={5} opacity={0.8} /><circle r={26} fill="#fff" opacity={0.85} /><Txt x={0} y={16} s={44} fill="#4a2a50">₹</Txt></g>;
const Burst: React.FC<{f: number; t: number; x: number; y: number; n?: number}> = ({f, t, x, y, n = 12}) => f < t || f > t + 34 ? null : <g>{Array.from({length: n}, (_, i) => { const q = f - t, a = -Math.PI * (0.08 + 0.84 * (i + 0.5) / n), v = 17 + R(`cv${i}`) * 11; return <Coin key={i} x={x + Math.cos(a) * v * q} y={y + Math.sin(a) * v * q + q * q * 0.95} r={26 + R(`cr${i}`) * 14} sp={Math.cos(q * 0.45 + i)} />; })}</g>;
/** sunny courtyard: blue lime-washed wall, white painted border, marigold garland, clay floor */
const Aangan: React.FC<{f: number; night?: number; shed?: boolean; children?: React.ReactNode}> = ({f, night = 0, shed, children}) => {
  const u = uid(), y = 1370;
  return <g>
    <defs><linearGradient id={`w${u}`} x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stopColor={shed ? '#ffb45e' : '#2f8df0'} /><stop offset="1" stopColor={shed ? '#ffdf9e' : '#8fd6ff'} /></linearGradient><linearGradient id={`f${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd79a" /><stop offset="1" stopColor="#e09a58" /></linearGradient></defs>
    <rect width={1080} height={1920} fill={`url(#w${u})`} />
    {Array.from({length: 16}, (_, i) => <path key={i} d={`M${R(`cx${i}`) * 1080},${620 + R(`cy${i}`) * 560} l26,14 l16,-8`} stroke="#fff" strokeWidth={6} opacity={0.3} fill="none" />)}
    <path d="M0,0 L620,0 L160,1370 H0Z" fill="#fff" opacity={0.1} />
    {shed ? <g><rect y={560} width={1080} height={44} fill="#8a4f2e" stroke={LINE} strokeWidth={7} />{[120, 960].map(x => <rect key={x} x={x - 26} y={600} width={52} height={790} fill="#a8623a" stroke={LINE} strokeWidth={7} />)}{Array.from({length: 40}, (_, i) => <path key={i} d={`M${i * 28 - 10},604 l${R(`h${i}`) * 26 - 13},${44 + R(`hh${i}`) * 50}`} stroke={i % 2 ? '#ffd76a' : '#e0a83a'} strokeWidth={11} strokeLinecap="round" />)}</g>
      : <g><path d={`M-20,610 Q270,${730 + Math.sin(f * 0.05) * 6} 540,630 T1100,610`} stroke="none" fill="none" />{Array.from({length: 25}, (_, i) => { const q = i / 24, X = q * 1080, Y = q < 0.5 ? 612 + Math.sin(q * 2 * Math.PI) * 62 + q * 34 : 630 - Math.sin((q - 0.5) * 2 * Math.PI) * -52 - (q - 0.5) * 34; return <circle key={i} cx={X} cy={Y} r={23} fill={i % 2 ? '#ffb01f' : '#ff7a1f'} stroke={LINE} strokeWidth={5} />; })}</g>}
    <rect y={y - 74} width={1080} height={80} fill={shed ? '#c96a44' : '#1b5fc0'} /><path d={Array.from({length: 19}, (_, i) => `M${i * 60 - 10},${y - 18} l30,-40 l30,40`).join('')} stroke="#fff" strokeWidth={8} fill="none" />
    <path d={`M0,${y} H1080 V1920 H0Z`} fill={`url(#f${u})`} /><path d={`M0,${y} H1080`} stroke={LINE} strokeWidth={8} />
    {Array.from({length: 14}, (_, i) => <ellipse key={i} cx={R(`px${i}`) * 1080} cy={1410 + R(`py${i}`) * 490} rx={20 + R(`pr${i}`) * 34} ry={8 + R(`pr${i}`) * 8} fill="#b8703a" opacity={0.35} />)}
    {shed && Array.from({length: 34}, (_, i) => <path key={i} d={`M${R(`sx${i}`) * 1080},${1400 + R(`sy${i}`) * 500} l${30 + R(`sz${i}`) * 40},${R(`sw${i}`) * 24 - 12}`} stroke="#ffe07a" strokeWidth={8} strokeLinecap="round" />)}
    {night > 0 && <rect width={1080} height={1920} fill="#141f66" opacity={night * 0.62} />}{children}</g>;
};
const Chacha: React.FC<React.ComponentProps<typeof Man>> = p => <Man {...DUD} {...p} />;
/** big word that pops in */
export const Big: React.FC<{x?: number; y: number; k: number; t: string; s?: number; c?: string; r?: number}> = ({x = 540, y, k, t, s = 120, c = '#fff', r = -3}) => k <= 0.01 ? null : <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}><Txt x={0} y={0} s={s} fill={c} line={LINE} lw={0.2}>{t}</Txt></g>;
export const Chip: React.FC<{x: number; y: number; k: number; t: string; c?: string}> = ({x, y, k, t, c = '#e0303f'}) => k <= 0.01 ? null : <g transform={`translate(${x} ${y}) scale(${k})`}><rect x={-t.length * 15.5 - 32} y={-46} width={t.length * 31 + 64} height={78} rx={39} fill={c} stroke={LINE} strokeWidth={7} /><Txt x={0} y={12} s={52}>{t}</Txt></g>;
export const pop = (f: number, t: number, d = 9) => ip(f, [t, t + d], [0, 1], out);

// Dadi with the raised slipper: shared by the hook and the loop, so the last frame flows into the first. up 0 = slipper low, 1 = raised; hit = swing down
const DadiMaar: React.FC<{f: number; up: number; hit?: number; feel?: any; tk?: number}> = ({f, up, hit = 0, feel = 'cross', tk = 0}) => {
  const hx = mix(150, 122, up) + hit * 70, hy = mix(-240, -560, up) + hit * 190, r = mix(120, 28, up) + hit * 62;
  return <Person who="dadi" x={262} y={1620} s={1.04} f={f} turn={0.6} pitch={-0.35} feel={feel} look={[0.8, 0.7]} talk={tk} L={[-118, -262]} lh="fist" lr={150} Rr={[hx, hy]} rh="fist" rr={r - 20} hold={<g transform={`translate(${hx + 14} ${hy - 62}) rotate(${r} -14 62)`}><Slip x={0} y={-24} s={2.1} c={['#ff4f8b', '#a81f5a', '#ffe23d']} /></g>} />;
};

// 1 hook: Dadi's slipper is up; the scorpion has a glowing golden drop with a price tag on its sting
const Hook: React.FC<V> = ({f, sc}) => {
  const m = at(sc, 'मारो', 1, 26), k = at(sc, 'करोड़पति', 1, 58), hit = ip(f, [m - 7, m - 1, m + 3, m + 14], [0, 1, 0.82, 0]), g = ip(f, [k - 4, k + 5], [0, 1], Easing.in(Easing.quad)), z = ip(f, [k - 8, k + 6], [0, 1], io);
  return <Svg><Aangan f={f}><Cam x={shake(f, 0, 8) + shake(f, m, 16)} z={1 + 0.055 * z + f * 0.0003} cx={560} cy={1500}>
    <Matka x={960} y={1440} s={1.2} />
    <DadiMaar f={f} up={1 + Math.sin(f * 0.35) * 0.03} hit={hit} feel={f >= k ? 'wow' : 'cross'} />
    <Burst f={f} t={k + 3} x={640} y={1450} />
    <Bichhu x={664} y={1756} s={0.9} f={f} feel={f < k - 4 ? 'scared' : 'sly'} look={[-0.8, -0.8]} sweat={f < k - 4} chain drop={1.25} tag="₹ ? Crore" glass={f < k - 4 ? -1 : g} open={0.6} lift={[mix(110, 40, g), mix(110, 40, g)]} wag={hit * -0.5} />

  </Cam></Aangan></Svg>;
};
// 2: a litre bottle fills, the price rolls up
const Bottle: React.FC<{x: number; y: number; s: number; k: number; f: number}> = ({x, y, s, k, f}) => { const u = uid(), d = 'M-52,-420 H52 V-352 C52,-318 112,-300 112,-240 V-24 C112,0 96,12 74,12 H-74 C-96,12 -112,0 -112,-24 V-240 C-112,-300 -52,-318 -52,-352Z', t = mix(20, -300, k); return <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round"><defs><clipPath id={u}><path d={d} /></clipPath></defs><path d={d} fill="#e6f8ff" opacity={0.85} /><g clipPath={`url(#${u})`}><path d={`M-130,${t} q32,${Math.sin(f * 0.3) * 16 - 8} 65,0 t65,0 t65,0 t65,0 V40 H-130Z`} fill={ZE} />{[0, 1, 2, 3].map(i => <circle key={i} cx={-70 + i * 44} cy={mix(10, t, ((f * 0.03 + i * 0.27) % 1))} r={9} fill="#fff" opacity={0.7} />)}</g><path d={d} fill="none" stroke={LINE} strokeWidth={10} /><path d="M-82,-226 V-60" stroke="#fff" strokeWidth={14} strokeLinecap="round" opacity={0.9} /><rect x={-92} y={-178} width={184} height={92} rx={12} fill="#fff" stroke={LINE} strokeWidth={7} /><Txt x={0} y={-112} s={62} fill="#e0303f">1 Litre</Txt></g>; };
const Daamdar: React.FC<V> = ({f, sc}) => {
  const l = at(sc, 'लीटर', 1, 20), z = at(sc, 'ज़हर', 1, 34), n = at(sc, 'सौ', 1, 62), v = Math.round(ip(f, [z + 4, n + 4], [0, 100], io)), fall = f > n;
  return <Svg><Rays f={f} a="#8a2be0" b="#a94bf5" cy={1300} /><Cam x={shake(f, n + 3, 14)} cy={1400} z={1 + f * 0.0005}>
    {fall && Array.from({length: 16}, (_, i) => <Note key={i} x={70 + R(`nx${i}`) * 940 + Math.sin(f * 0.1 + i) * 30} y={-140 + ((f - n) * (15 + R(`nv${i}`) * 9) + R(`ny${i}`) * -700)} r={Math.sin(f * 0.12 + i * 2) * 40} s={0.72} c={i} />)}
    {[[180, 1770, -8], [360, 1800, 5], [560, 1790, -4], [760, 1805, 7], [930, 1770, -6], [270, 1722, 10], [470, 1735, -9], [690, 1730, 4], [860, 1716, -3]].map(([X, Y, r], i) => <Note key={i} x={X} y={Y} r={r} s={1.2} c={i} />)}
    <Bichhu x={650} y={1690} s={0.8} f={f} glass={1} chain feel="sly" open={0.5 + 0.4 * Math.sin(f * 0.4)} lift={[60, 90 + Math.sin(f * 0.3) * 30]} drop={0.8 + 0.3 * ((f * 0.05) % 1)} />
    <Bottle x={236} y={1660} s={1.05 * pop(f, l - 6)} k={ip(f, [z - 4, n], [0, 1], io)} f={f} />
    <Big y={780} k={f < z ? 0 : Math.min(1, pop(f, z)) * (1 + 0.16 * Math.max(0, Math.sin(Math.PI * ip(f, [n, n + 10], [0, 1]))))} t={`₹${v} Crore`} s={128} c="#ffe23d" />
  </Cam></Svg>;
};
// 3: uncle grabs a bucket, then milks the scorpion like a cow
const Dudh: React.FC<V> = ({f, sc}) => {
  const b = at(sc, 'बाल्टी', 1, 18), g = at(sc, 'गाय', 1, 60) - 5, d = at(sc, 'दुहने', 1, 86), q = ip(f, [b - 2, g], [0, 1]);
  if (f < g) { const run = f >= b, X = mix(300, 560, q); return <Svg><Aangan f={f}><Cam cy={1300} z={1.03}>
    <Bichhu x={820} y={1560} s={0.42} f={f} chain feel="scared" look={[-1, -0.3]} drop={1} walk={run ? f * 0.8 : 0} lift={[70, 70]} />
    <Chacha x={X} y={1790} s={1.22} f={f} turn={0.5} feel={run ? 'happy' : 'wow'} look={[0.8, 0.2]} step={run ? Math.sin(f * 0.7) : 0} lean={run ? 8 : 0} L={run ? [-150, -330] : [-90, -240]} Rr={[128, run ? -400 : -200]} rh="fist" rr={0} hold={<Balti x={132} y={run ? -300 : -92} s={1.05} r={run ? Math.sin(f * 0.7) * 12 : 0} />} />
    {[0, 1, 2].map(i => <Coin key={i} x={X - 120 + i * 120} y={1060 - Math.abs(Math.sin(f * 0.16 + i)) * 40 - (i === 1 ? 60 : 0)} r={40 * pop(f, i * 3)} sp={Math.cos(f * 0.15 + i)} />)}
  </Cam></Aangan></Svg>; }
  const pull = Math.sin(f * 0.75), k = ip(f, [g, g + 9], [0.9, 1], out);
  return <Svg><Aangan f={f} shed><Cam cy={1500} z={k + (f - g) * 0.0006} x={shake(f, g, 10)}>
    <Bichhu x={690} y={1720} s={0.84} f={f} cow low={1} feel={f < d ? 'sad' : 'cross'} look={[-0.9, 0.1]} lift={[-150, 60]} drop={0.5 + 0.35 * ((f * 0.08) % 1)} open={0.3} />
    <Balti x={302} y={1812} s={1.05} />
    <Baitha x={196} y={1716} s={0.92} f={f} w={DUD} p={{turn: 0.6, pitch: -0.3, feel: 'happy', look: [0.7, 0.6], L: [98, -352 + pull * 13], Rr: [156, -330 - pull * 13], lh: 'fist', rh: 'fist', lr: 60, rr: -40}} />
    <Big x={540} y={800} k={pop(f, d - 2)} t="Chhurr! Chhurr!" s={88} c="#fff" r={-5} />
  </Cam></Aangan></Svg>;
};
// 4: from inside the bucket: one tiny drop. Then the scales: a pinch of salt is heavier
const Boond: React.FC<V> = ({f, sc}) => {
  const n = at(sc, 'कितना', 1, 34), c = at(sc, 'चुटकी', 1, 54) - 5, u = uid();
  if (f < c) { const z = ip(f, [0, n], [1, 1.08], io); return <Svg><rect width={1080} height={1920} fill="#33415f" /><defs><clipPath id={u}><circle cx={540} cy={1060} r={400} /></clipPath></defs>
    <Cam z={z} cy={1200}>{[620, 560, 500, 440].map((r, i) => <circle key={r} cx={540} cy={1060 + i * -4} r={r + 20} fill={['#4a5b80', '#5d7099', '#7388b2', '#8ea2c8'][i]} stroke={LINE} strokeWidth={5} />)}
      <g clipPath={`url(#${u})`}><rect width={1080} height={1920} fill="#79ccff" /><circle cx={240} cy={820} r={90} fill="#fff3a8" /><g transform={`translate(540 ${ip(f, [2, 12], [1700, 1330], out)}) scale(1.35)`}><Chacha x={0} y={360} s={1} f={f} air pitch={-0.6} feel={f < n ? 'happy' : 'wow'} look={[0, 0.9]} tilt={Math.sin(f * 0.1) * 5} L={[-150, -330]} Rr={[150, -330]} /></g></g><circle cx={540} cy={1060} r={400} fill="none" stroke="#cfdcf2" strokeWidth={24} /><circle cx={540} cy={1060} r={413} fill="none" stroke={LINE} strokeWidth={7} />
      <circle cx={540} cy={1650} r={130 + Math.sin(f * 0.2) * 12} fill={ZE} opacity={0.22} /><path transform={`translate(540 1650) scale(${1 + 0.1 * Math.sin(f * 0.3)})`} d="M0,-30 C26,8 36,24 36,38 A36,36 0 0 1 -36,38 C-36,24 -26,8 0,-30Z" fill={ZE} stroke={LINE} strokeWidth={7} /><ellipse cx={528} cy={1680} rx={7} ry={12} fill="#fff" />
      <Chip x={540} y={1450} k={pop(f, n)} t="Bas Itna Sa?" /></Cam></Svg>; }
  const q = f - c, th = ip(q, [6, 20], [0, 1], out) * -13 + Math.sin(q * 0.16) * 1.2, a = th * Math.PI / 180, W = 236, L: Pt = [540 - Math.cos(a) * W, 890 - Math.sin(a) * W], P2: Pt = [540 + Math.cos(a) * W, 890 + Math.sin(a) * W];
  const pan = ([X, Y]: Pt, ch: React.ReactNode) => <g transform={`translate(${X} ${Y})`}><path d="M0,0 L-128,268 M0,0 L128,268" stroke={LINE} strokeWidth={8} />{ch}<path d="M-150,262 H150 C142,330 80,352 0,352 C-80,352 -142,330 -150,262Z" fill={GOLD} stroke={LINE} strokeWidth={9} strokeLinejoin="round" /><path d="M-116,292 Q0,330 60,322" stroke="#fff3b0" strokeWidth={12} fill="none" strokeLinecap="round" /></g>;
  return <Svg><Rays f={f} a="#0f9f97" b="#25c2b2" cy={1200} /><Cam cy={1200} z={1 + q * 0.0005}>
    <path d="M540,880 V1640 M380,1650 H700" stroke={LINE} strokeWidth={46} strokeLinecap="round" /><path d="M540,880 V1640 M380,1650 H700" stroke="#c97a3a" strokeWidth={28} strokeLinecap="round" />
    <path d={`M${L} L${P2}`} stroke={LINE} strokeWidth={40} strokeLinecap="round" /><path d={`M${L} L${P2}`} stroke={GOLD} strokeWidth={23} strokeLinecap="round" /><circle cx={540} cy={890} r={34} fill="#e0303f" stroke={LINE} strokeWidth={9} />
    {pan(L, <g><path d="M-104,264 C-70,190 -30,150 0,146 C36,150 74,196 104,264Z" fill="#fff" stroke={LINE} strokeWidth={8} strokeLinejoin="round" />{Array.from({length: 12}, (_, i) => <circle key={i} cx={-60 + R(`na${i}`) * 120} cy={214 + R(`nb${i}`) * 40} r={5} fill="#b9d4e6" />)}</g>)}
    {pan(P2, <g><circle cy={234} r={62} fill={ZE} opacity={0.35} /><path d="M0,204 C14,224 20,234 20,242 A20,20 0 0 1 -20,242 C-20,234 -14,224 0,204Z" fill={ZE} stroke={LINE} strokeWidth={6} /></g>)}
    <Chip x={432} y={L[1] + 430} k={pop(q, 5)} t="Chutki Namak" c="#3f7fff" /><Chip x={682} y={P2[1] + 430} k={pop(q, 14)} t="Zehar 2 mg" />
    <Bichhu x={540} y={1830} s={0.4} f={f} feel="sad" look={[0.6, -0.9]} lift={[30, 30]} />
  </Cam></Svg>;
};
// 5: five lakh rounds; days fly by and everybody grows a beard down to the floor
const Saal: React.FC<V> = ({f, sc}) => {
  const p = at(sc, 'पाँच', 1, 34), r = at(sc, 'रोज़', 1, 74), t = at(sc, 'तेरह', 1, 112), e = sc.dur * 30, n = Math.round(ip(f, [p - 6, p + 20], [0, 500000], io) / 1000) * 1000, k = ip(f, [r, t + 14], [0, 1], io), spin = f > r && f < t + 14, day = spin ? (1 - Math.cos((f - r) * 0.55)) / 2 : 0, pull = Math.sin(f * (f < r ? 1.1 : 0.35));
  const bd = mix(-226, 40, k), web = ip(f, [t, t + 14], [0, 1]);
  return <Svg><Aangan f={f} shed night={day}><Cam cy={1500} z={1 + f / e * 0.05} x={shake(f, t, 12)}>
    {spin && f < t - 3 && <circle cx={mix(120, 960, ((f - r) * 0.0875 / 1) % 1)} cy={880 - Math.sin((((f - r) * 0.0875) % 1) * Math.PI) * 120} r={62} fill={day > 0.5 ? '#f4f0ff' : '#fff04a'} stroke={LINE} strokeWidth={7} />}
    <Bichhu x={690} y={1720} s={0.84} f={f} cow low={1} feel={k > 0.6 ? 'sad' : f < r ? 'cross' : 'sad'} look={[-0.7, 0.4]} beard={k} lift={[-150, k > 0.6 ? 0 : 40]} drop={0.5 + 0.35 * ((f * 0.08) % 1)} open={0.3} />
    <Balti x={302} y={1812} s={1.05} />
    <Baitha x={196} y={1716} s={0.92} f={f} w={DUD} p={{turn: 0.6, pitch: -0.3, feel: f < r ? 'happy' : k > 0.7 ? 'scared' : 'wow', look: [0.7, 0.6], L: [98, -352 + pull * 13], Rr: [156, -330 - pull * 13], lh: 'fist', rh: 'fist', lr: 60, rr: -40}}
      front={k > 0.02 ? <Cel d={`M-52,-236 C-66,${mix(-220, -100, k)} -50,${bd - 40} 6,${bd} C54,${bd - 40} 84,${mix(-220, -110, k)} 74,-236 Q14,-206 -52,-236Z`} base="#f7f5fb" shade="#b8b0c8" rim={SUN} lw={6} rw={9}><path d={`M-16,-216 Q-20,${mix(-215, -110, k)} 0,${bd - 26} M34,-216 Q42,${mix(-215, -110, k)} 18,${bd - 26}`} stroke="#b8b0c8" strokeWidth={7} fill="none" /></Cel> : null} />
    {web > 0 && <g stroke="#fff" strokeWidth={6} fill="none" opacity={web * 0.9}><path d="M0,610 L300,610 M0,610 L250,760 M0,610 L110,880 M0,610 L0,920 M90,610 Q96,652 74,654 Q60,690 32,696 Q20,720 0,716 M190,610 Q196,700 158,704 Q120,780 68,794 Q40,830 0,820" /><path d="M1080,610 L800,610 M1080,610 L850,750 M1080,610 L980,860 M980,610 Q972,670 998,676 Q1010,720 1050,718 L1080,730" /></g>}
    <Big y={790} k={f < p - 6 || f >= r + 6 ? 0 : pop(f, p - 6)} t={`${n.toLocaleString('en-IN')} Baar!`} s={98} c="#ffe23d" />
    <Big y={800} k={pop(f, t)} t="1300 Saal!" s={136} c="#ff5a5a" />
  </Cam></Aangan></Svg>;
};
// 6: the rich one lives in the desert; uncle has the wrong scorpion
const Jhatka: React.FC<V> = ({f, sc}) => {
  const a = at(sc, 'झटका', 1, 14), d = at(sc, 'वो', 1, 40) - 5, k = at(sc, 'करोड़ों', 1, 46), g = at(sc, 'चाचा', 1, 104) - 5, u = uid();
  if (f < d) return <Svg><Rays f={f} a="#d92f45" b="#f2506a" cy={1350} /><Cam cy={1350} x={shake(f, a, 16)} z={1 + ip(f, [a - 4, a + 6], [0, 0.12], out)}><Bichhu x={540} y={1690} s={1.02} f={f} chain glass={1} feel="sly" lift={[30, 30]} open={0.2} drop={1} />
    <Big x={300} y={900} k={pop(f, a)} t="!!" s={200} c="#ffe23d" r={-14} /></Cam></Svg>;
  if (f < g) { const q = f - d; return <Svg><defs><linearGradient id={u} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1fa6ff" /><stop offset="0.6" stopColor="#c4efff" /></linearGradient></defs><rect width={1080} height={1920} fill={`url(#${u})`} /><Cam cy={1400} z={1 + q * 0.0007} x={-q * 0.15}>
    <circle cx={210} cy={820} r={190} fill="#fff6b0" opacity={0.5} /><circle cx={210} cy={820} r={118} fill="#ffe23d" stroke="#ff9d1f" strokeWidth={10} />
    <path d="M-40,1330 Q220,1130 520,1290 T1140,1220 V1960 H-40Z" fill="#ffb95a" stroke={LINE} strokeWidth={7} /><path d="M-40,1330 Q220,1130 360,1200 Q260,1300 300,1420 Q80,1400 -40,1450Z" fill="#ffd383" />
    <path d="M-40,1480 Q420,1370 1140,1470 V1960 H-40Z" fill="#f5963c" stroke={LINE} strokeWidth={7} /><path d="M40,1620 q70,-22 140,0 t140,0 M700,1830 q70,-22 140,0 t140,0 M120,1860 q60,-20 120,0" stroke="#cf7226" strokeWidth={9} fill="none" strokeLinecap="round" />
    <g transform="translate(900 1420)" stroke={LINE} strokeWidth={8} strokeLinejoin="round"><path d="M-30,40 V-170 Q0,-210 30,-170 V40Z M-30,-60 H-84 V-140 Q-66,-160 -48,-140 V-96 H-30 M30,-30 H84 V-110 Q66,-130 48,-110 V-66 H30" fill="#4fae5a" /></g>
    <Bichhu x={520} y={1740} s={0.94} f={f} c="peela" glass={1} chain feel="sly" lift={[20, 100 + Math.sin(f * 0.25) * 26]} open={0.5} drop={1.3} />
    {q > 4 && [0, 1, 2, 3, 4].map(i => { const z = ((f * 0.045 + i * 0.2) % 1); return <path key={i} transform={`translate(${[270, 470, 640, 800, 380][i]} ${[1100, 960, 1180, 1300, 1330][i]}) scale(${Math.sin(z * Math.PI) * 1.2})`} d="M0,-34 L9,-9 L34,0 L9,9 L0,34 L-9,9 L-34,0 L-9,-9Z" fill="#fff" />; })}
    <Chip x={540} y={772} k={pop(f, k)} t="Asli Karodpati!" c="#2fa05a" />
  </Cam></Svg>; }
  const q = f - g, o = at(sc, 'और', 2, g + 22), fl = Math.max(0, f - o), kt = ip(fl, [0, 5], [0, 1]);
  return <Svg><Aangan f={f}><Cam cy={1450} z={1 + q * 0.0006} x={shake(f, o + 12, 10)}>
    <Chacha x={226} y={1690} s={1.1} f={f} turn={0.55} pitch={-0.2} feel={f < o ? 'wow' : 'scared'} look={[0.8, 0.5]} L={f < o ? [-104, -200] : [-92, -430]} Rr={f < o ? [104, -200] : [92, -430]} lr={f < o ? 180 : 10} rr={f < o ? 180 : -10} />
    <Balti x={360} y={1806} s={1.05} />
    <Bichhu x={690} y={1770} s={0.8} f={f} chain={false} feel={f < o ? 'scared' : 'happy'} look={[-0.8, -0.2]} sweat={f < o} lift={[mix(20, 150, kt) + (kt ? Math.sin(f * 0.4) * 10 : 0), mix(20, 150, kt)]} open={0.7} drop={f < o ? 0.9 : 0} />
    <g transform={`translate(${605 - fl * 5} ${1290 + 30 + fl * fl * 2.1}) rotate(${fl * -9})`} opacity={fl > 14 ? 0 : 1}><Daam t="₹ ? Crore" f={f} s={0.8} /></g>{fl > 14 && <g transform="translate(470 1722) rotate(-14)"><Daam t="₹ ? Crore" f={0} s={0.8} /></g>}
    <Chip x={540} y={830} k={pop(f, o + 3)} t="Main Wo Nahi Hoon!" />
  </Cam></Aangan></Svg>;
};
// 7: Dadi wants her slipper; the scorpion quickly sticks the tag back on -> loops into the hook
const Loop: React.FC<V> = ({f, sc}) => {
  const c = at(sc, 'चप्पल', 1, 34), l = at(sc, 'लाओ', 1, 22), up = ip(f, [l - 4, l + 9], [0, 1], out), st = Math.max(l + 7, c - 5), on = f >= st;
  return <Svg><Aangan f={f}><Cam z={1} cy={1500} x={shake(f, st, 6)}>
    <Matka x={960} y={1440} s={1.2} />
    <DadiMaar f={f} up={up} tk={talk(sc, f)} />
    <Bichhu x={664} y={1756} s={0.9} f={f} feel="scared" look={[-0.8, -0.8]} sweat chain={on} drop={1.25 * ip(f, [st - 4, st + 3], [0, 1], out)} tag={on ? '₹ ? Crore' : undefined} tagR={ip(f, [st, st + 11], [50, 0], out)} open={0.6} lift={[f < l ? 20 : 110 + (on ? 0 : ip(f, [st - 7, st], [0, 120])), 110]} />
    <Balti x={930} y={1822} s={0.9} />
  </Cam></Aangan></Svg>;
};
export const BICHHU_VISUALS: Record<string, React.FC<V>> = {bk_hook: Hook, bk_daam: Daamdar, bk_dudh: Dudh, bk_boond: Boond, bk_saal: Saal, bk_jhatka: Jhatka, bk_loop: Loop};
