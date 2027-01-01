import React from 'react';
import {Easing, random} from 'remotion';
import {Scene} from '../types';
import {ip} from './ElephantRig';
import {at, talk, shake, Cam} from './DadiUlluScenes';
import {Svg, Roach} from './ZombieScenes';
import {Rays} from './RaccoonRig';
import {Big, Chip, pop} from './BichhuScenes';
import {Cel, HandG, LINE, Limb, Matka, Moon, Person, Pt, uid} from './GaonArt';
import {Glow, Lantern} from '../long/HaveliArt';
import {Mouse} from '../long/HaveliProps';
import {BilliSit, Chulha, Dabba, Walk} from '../long/ChhatProps';

// "Chhachhundar Ghar Mein Aane Se Kya Hota Hai?" (chhachhundar_hi, Hindi channel, 2027-01-01). Searched home question.
// Facts: Asian house shrew (Suncus murinus) is no rodent; the young walk in a line, each holding the fur of the one in front with its teeth;
// it eats mostly insects such as cockroaches; musk gland and an ear-piercing shriek keep predators and house cats away; "money shrew" in China (jingling sound).
type V = {f: number; dur: number; sc: Scene; fps: number};
type Feel = 'calm' | 'scared' | 'happy' | 'cross' | 'scream' | 'bite' | 'full';
const io = Easing.inOut(Easing.quad), out = Easing.out(Easing.back(1.5)), R = (k: string) => random(k), rad = Math.PI / 180;
const MA = ['#9d95c0', '#5f5684', '#d3cdea'], BA = ['#c9c0e4', '#8a80b2', '#f0ebff'], PK = '#f7a3ab', PKS = '#c65f7a';

// ---------- the shrew: side view, faces right, origin on the floor. Snout tip (352,-100), rump (-258,-100), about 250 high ----------
type CP = {x: number; y: number; s?: number; f: number; baby?: boolean; feel?: Feel; look?: Pt; flip?: boolean; r?: number; run?: number; i?: number; shades?: boolean; coin?: boolean; long?: boolean; night?: boolean; children?: React.ReactNode};
export const Chh: React.FC<CP> = ({x, y, s = 1, f, baby, feel = 'calm', look = [0, 0], flip, r = 0, run = 0.5, i = 0, shades, coin, long, night, children}) => {
  const c = baby ? BA : MA, g = f * run + i * 1.9, up = run ? Math.abs(Math.sin(g)) * (baby ? 16 : 9) : Math.sin(f * 0.13 + i) * 3, E = baby ? 1.28 : 1, bl = (f + i * 23 + 11) % 96 > 92, tw = Math.sin(f * 0.16 + i) * 14, sniff = Math.sin(f * 0.7 + i) * 3, jaw = feel === 'scream' ? 1 : feel === 'bite' ? 0.34 : 0, wide = feel === 'scared' || feel === 'scream';
  const leg = (a: number, p: number, far = false) => { const q = run ? Math.sin(g + p) * 34 : 0, l = run ? Math.max(0, Math.cos(g + p)) * 20 : 0, d = `M${a},-84 Q${a + q * 0.2 - 8},-46 ${a + q},${-16 - l}`; return <g key={`${a}${far}`}><path d={d} stroke={LINE} strokeWidth={51} fill="none" /><path d={d} stroke={far ? c[1] : c[0]} strokeWidth={39} fill="none" /><path d={`M${a + q - 18},${1 - l} C${a + q - 24},${-30 - l} ${a + q + 20},${-32 - l} ${a + q + 44},${-10 - l} Q${a + q + 50},${3 - l} ${a + q + 32},${3 - l}Z`} fill={far ? PKS : PK} stroke={LINE} strokeWidth={6} /></g>; };
  const eye = (ex: number, ey: number, q: number) => bl && !wide || feel === 'happy' || feel === 'full' ? <path key={ex} d={`M${ex - q},${ey + 2} q${q},${feel === 'happy' || feel === 'full' ? -q * 1.2 : q * 0.6} ${q * 2},0`} stroke={LINE} strokeWidth={9} fill="none" /> : <g key={ex} transform={`translate(${ex} ${ey})`}>{night && <circle r={q * 1.9} fill="#fff6a0" opacity={0.28} />}<ellipse rx={q * (wide ? 1.12 : 1)} ry={q * (wide ? 1.25 : 1.08)} fill={night ? '#fff6b0' : '#fff'} stroke={LINE} strokeWidth={6} /><circle cx={look[0] * q * 0.42} cy={look[1] * q * 0.42} r={q * (wide ? 0.46 : 0.66)} fill="#1d0c18" /><circle cx={look[0] * q * 0.42 + q * 0.22} cy={look[1] * q * 0.42 - q * 0.26} r={q * 0.23} fill="#fff" /></g>;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${flip ? -s : s} ${s})`} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={20} cy={4} rx={290} ry={20} fill="#2a1030" opacity={0.3} />
      {long ? <><path d={`M-214,-118 C-300,-120 -350,${-66 + tw} -${baby ? 400 : 468},${-96 + tw * 2} C-370,${-40 + tw} -300,-52 -214,-62Z`} fill={PK} stroke={LINE} strokeWidth={7} /><path d={[0, 1, 2, 3, 4].map(k => `M${-262 - k * 34},${-98 + k * 4 + tw * 0.2 * k} l-12,-22`).join('')} stroke={PKS} strokeWidth={5} fill="none" /></> : <><path d={`M-196,-176 C-262,-190 ${-318+tw*0.4},-216 ${-300+tw},-326 C${-336+tw*0.5},-250 -330,-120 -226,-72Z`} fill={PK} stroke={LINE} strokeWidth={7} /><path d={[0, 1, 2].map(k => `M${-290-k*10},${-150-k*40} l-20,-6`).join('')} stroke={PKS} strokeWidth={5} fill="none" /></>}
      {leg(-120, 0, true)}{leg(104, Math.PI, true)}
      <g transform={`translate(0 ${-up})`}>
        <g transform="translate(150 -214)"><Cel d="M-36,20 C-54,-34 -20,-66 12,-58 C44,-50 46,-8 26,20Z" base={c[1]} shade={c[1]} rim="none" lw={7} /></g>
        {jaw > 0 && <path d={`M196,-74 C226,-60 ${250 - jaw * 10},${-50 + jaw * 62} ${292 - jaw * 24},${-52 + jaw * 66} C${318 - jaw * 20},${-60 + jaw * 50} 322,-84 318,-94Z`} fill="#7c1f35" stroke={LINE} strokeWidth={7} />}
        {feel === 'scream' && <ellipse cx={258} cy={-16} rx={24} ry={15} fill="#f27a8a" />}
        <Cel d={`M-262,-98 C-272,-196 -168,-242 -40,-236 C36,-234 92,-242 146,-226 C214,-206 272,-152 340,-122 C366,-112 366,-86 342,-82 C292,-74 250,-66 200,-58 C120,${feel === 'full' ? -6 : -32} -140,-22 -212,-38 C-246,-46 -260,-66 -262,-98Z`} base={c[0]} shade={c[1]} rim="#ffffff" lw={8} rw={17}>
          <path d="M-210,-30 C-120,-74 100,-84 250,-62 L250,20 H-210Z" fill={c[2]} opacity={0.8} />
          <path d="M-196,-190 l-22,14 M-150,-210 l-24,16 M-96,-214 l-24,18 M-40,-216 l-24,18 M16,-214 l-22,18 M-170,-150 l-24,14 M-112,-160 l-24,16 M-54,-164 l-24,16 M0,-160 l-22,16 M-200,-116 l-22,10 M-140,-112 l-22,12 M-80,-116 l-22,12" stroke={c[1]} strokeWidth={8} fill="none" opacity={0.75} />
          <ellipse cx={170} cy={-92} rx={30} ry={17} fill="#ff8fa6" opacity={0.65} /></Cel>
        {feel === 'bite' && <path d="M300,-82 l7,20 l9,-20 M322,-84 l7,18 l8,-18" fill="#fff" stroke={LINE} strokeWidth={5} />}{feel === 'scream' && <path d="M238,-64 l10,22 l12,-22 M276,-70 l9,20 l11,-22" fill="#fff" stroke={LINE} strokeWidth={5} />}
        <g transform="translate(78 -212)"><Cel d="M-44,26 C-70,-34 -34,-80 8,-72 C50,-64 56,-8 30,28Z" base={c[0]} shade={c[1]} rim="#ffffff" lw={7} rw={9}><path d="M-22,24 C-42,-20 -18,-52 8,-46 C34,-40 34,-4 16,26Z" fill={PK} /></Cel></g>
        {eye(246, -158, 20 * E)}{eye(176, -152, 29 * E)}
        {feel === 'cross' && <path d="M140,-200 L204,-178 M226,-180 L268,-194" stroke={LINE} strokeWidth={12} />}{wide && <path d="M140,-202 q30,-20 60,-10 M232,-196 q20,-10 36,2" stroke={LINE} strokeWidth={9} fill="none" />}
        {shades && <g><path d="M140,-184 H222 L214,-136 Q180,-118 148,-136Z M228,-182 H282 L274,-142 Q252,-130 232,-144Z" fill="#1b1230" stroke={LINE} strokeWidth={7} /><path d="M218,-174 h14 M140,-176 L96,-186" stroke={LINE} strokeWidth={10} /><path d="M156,-172 l18,26 M240,-172 l12,20" stroke="#8fd4ff" strokeWidth={8} /></g>}
        <g transform={`translate(${352 + sniff} ${-102 + sniff * 0.6})`}><ellipse rx={25} ry={21} fill={PK} stroke={LINE} strokeWidth={7} /><circle cx={10} cy={-1} r={5} fill="#7c1f35" /><ellipse cx={-7} cy={-9} rx={7} ry={4} fill="#fff" opacity={0.8} /></g>
        {(feel === 'calm' || feel === 'happy' || feel === 'cross') && <path d={feel === 'cross' ? 'M316,-78 Q280,-82 246,-58' : 'M318,-78 Q272,-44 232,-70'} stroke={LINE} strokeWidth={7} fill="none" />}{feel === 'full' && <><path d="M308,-80 q-22,14 -46,10" stroke={LINE} strokeWidth={7} fill="none" /><Cel d="M176,-84 C180,-122 262,-122 262,-82 C260,-40 180,-38 176,-84Z" base={c[0]} shade={c[1]} rim="#fff" lw={6} rw={9} /></>}{feel === 'scared' && <ellipse cx={278} cy={-66} rx={12} ry={11} fill="#7c1f35" stroke={LINE} strokeWidth={5} />}
        <path d={`M300,-96 L276,${-136 + sniff} M292,-92 L250,${-112 + sniff} M312,-84 L300,${-44 - sniff}`} stroke="#fff" strokeWidth={4} opacity={0.9} />
        {children}
      </g>
      {leg(-168, Math.PI)}{leg(68, 0)}
      {coin && <g transform={`translate(0 ${-up})`}><path d="M128,-66 Q186,10 238,-66" stroke={LINE} strokeWidth={19} fill="none" /><path d="M128,-66 Q186,10 238,-66" stroke="#ffd23d" strokeWidth={10} fill="none" /><g transform="translate(184 -6)"><Coin s={0.72} /></g></g>}
    </g>
  );
};
const Coin: React.FC<{x?: number; y?: number; s?: number; r?: number; k?: number}> = ({x = 0, y = 0, s = 1, r = 0, k = 1}) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s * k} ${s})`}><circle r={46} fill="#ffd23d" stroke={LINE} strokeWidth={8} /><circle r={33} fill="none" stroke="#c8861f" strokeWidth={6} /><rect x={-13} y={-13} width={26} height={26} fill="#a8641a" stroke={LINE} strokeWidth={4} /><path d="M-26,-26 q10,-10 22,-10" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" /></g>;
type Car = {s: number; flip?: boolean; r?: number; gap?: Pt};
/** places of the babies: each snout sits on the rump fur of the one in front */
const chain = (h: {x: number; y: number; s: number; flip?: boolean}, L: Car[]) => { let rx = h.x + (h.flip ? 252 : -252) * h.s, ry = h.y - 78 * h.s; return L.map(({s, flip, r = 0, gap = [0, 0]}) => { const C = Math.cos(r * rad), S = Math.sin(r * rad), m = flip ? -1 : 1, tr = (a: number, b: number): Pt => [a * m * s * C - b * s * S, a * m * s * S + b * s * C], n = tr(330, -92), x = rx - n[0] + gap[0], y = ry - n[1] + gap[1], q = tr(-246, -86); rx = x + q[0]; ry = y + q[1]; return {x, y, s, flip, r}; }); };
const Kids: React.FC<{h: {x: number; y: number; s: number; flip?: boolean}; L: Car[]; f: number; run?: number; feel?: Feel | ((i: number) => Feel); look?: Pt; night?: boolean; skip?: number}> = ({h, L, f, run = 0.5, feel = 'bite', look = [0, -0.3], night, skip}) => <g>{chain(h, L).map((c, i) => i === skip ? null : <Chh key={i} {...c} f={f} baby i={i + 1} run={run} feel={typeof feel === 'function' ? feel(i) : feel} look={look} night={night} />)}</g>;
const ROW = (s: number, n = 4): Car[] => Array.from({length: n}, () => ({s}));
const TURN: Car[] = [{s: 0.47}, {s: 0.45, flip: true, r: -50, gap: [2, -22]}, {s: 0.42, flip: true, r: -6}, {s: 0.4, flip: true}];

// ---------- broom (phool jhaadu), a = 0: bristles hang straight down; origin = the gripping hand ----------
const Jhaadu: React.FC<{x: number; y: number; r?: number; s?: number}> = ({x, y, r = 0, s = 1}) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
  <path d="M0,-150 V120" stroke={LINE} strokeWidth={50} /><path d="M0,-150 V120" stroke="#e0433f" strokeWidth={36} /><path d="M8,-146 V110" stroke="#ff9a86" strokeWidth={8} />
  <Cel d="M-30,110 C-60,190 -150,330 -170,470 Q-90,440 -66,500 Q-30,452 4,506 Q40,452 76,498 Q104,442 172,466 C150,330 60,190 30,110Z" base="#f2cf6a" shade="#b97f2c" rim="#fff3c0" lw={9} rw={15}><path d={Array.from({length: 13}, (_, i) => `M${-18 + i * 3},130 Q${(-130 + i * 21) * 0.5},300 ${-150 + i * 25},500`).join('')} stroke="#a86a24" strokeWidth={6} fill="none" opacity={0.75} /></Cel>
  <path d="M-34,124 H34 M-44,158 H44" stroke={LINE} strokeWidth={26} /><path d="M-34,124 H34 M-44,158 H44" stroke="#2fa0a0" strokeWidth={14} /></g>;
/** Dadi's arm from the upper right corner with the broom, seen by the viewer */
const Haath: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 0}) => <g><path d={`M1180,${y - 250} L${x + 60},${y - 14}`} stroke={LINE} strokeWidth={148} strokeLinecap="round" /><path d={`M1180,${y - 250} L${x + 60},${y - 14}`} stroke="#f0b483" strokeWidth={128} strokeLinecap="round" /><path d={`M1200,${y - 262} L${x + 250},${y - 86}`} stroke={LINE} strokeWidth={192} /><path d={`M1200,${y - 262} L${x + 250},${y - 86}`} stroke="#a31f4a" strokeWidth={172} /><path d={`M${x + 214},${y - 158} L${x + 272},${y + 10}`} stroke="#f3b63a" strokeWidth={28} /><path d={`M${x + 128},${y - 104} l34,102 M${x + 160},${y - 118} l34,104`} stroke={LINE} strokeWidth={28} strokeLinecap="round" /><path d={`M${x + 128},${y - 104} l34,102`} stroke="#ffd35a" strokeWidth={16} strokeLinecap="round" /><path d={`M${x + 160},${y - 118} l34,104`} stroke="#3fc46a" strokeWidth={16} strokeLinecap="round" />
  <Jhaadu x={x} y={y} r={r} /><g strokeLinecap="round">{[-48, -14, 20, 52].map(q => <g key={q}><path d={`M${x - 34},${y + q} h72`} stroke={LINE} strokeWidth={44} /><path d={`M${x - 34},${y + q} h72`} stroke="#f0b483" strokeWidth={30} /></g>)}</g></g>;

// ---------- room: lit mud wall with a painted border, shelf, window, lantern, tiled floor ----------
const Kamra: React.FC<{f: number; y?: number; kitchen?: boolean; dark?: number; sx?: number; win?: number; children?: React.ReactNode}> = ({f, y = 1190, kitchen, dark = 0, sx = 0, win = 190, children}) => {
  const u = uid(), H = 1920 - y, rows = [0, 0.1, 0.24, 0.43, 0.68, 1].map(q => y + q * H), X = (c: number, yy: number) => 540 + (c - 5) * 230 * (0.6 + (yy - y) / H * 0.9), sh = ((sx % 460) + 460) % 460;
  return <g strokeLinejoin="round" strokeLinecap="round"><defs><linearGradient id={`w${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d9743f" /><stop offset="0.5" stopColor="#f7a95c" /><stop offset="1" stopColor="#ffc879" /></linearGradient><linearGradient id={`f${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a8483e" /><stop offset="1" stopColor="#d9744a" /></linearGradient></defs>
    <rect width={1080} height={y} fill={`url(#w${u})`} /><path d={Array.from({length: 9}, (_, i) => `M${60 + R(`ca${i}`) * 940},${520 + R(`cb${i}`) * 520} l22,12 l-8,16 l20,14`).join('')} stroke="#b8603a" strokeWidth={5} fill="none" opacity={0.6} />
    <rect y={y - 128} width={1080} height={128} fill="#8f3238" /><path d={`M0,${y - 128} H1080`} stroke="#fff3dc" strokeWidth={8} /><path d={Array.from({length: 16}, (_, i) => `M${i * 72 - 20},${y - 28} l36,-66 l36,66`).join('')} stroke="#fff3dc" strokeWidth={7} fill="none" /><path d={Array.from({length: 16}, (_, i) => `M${i * 72 + 16},${y - 34} v1`).join('')} stroke="#ffd23d" strokeWidth={16} />
    {win > 0 && <g transform={`translate(${win} 800)`}><path d="M-120,130 V-90 Q0,-190 120,-90 V130Z" fill="#7c3f38" stroke={LINE} strokeWidth={8} /><path d="M-92,104 V-76 Q0,-156 92,-76 V104Z" fill="#27489e" stroke={LINE} strokeWidth={6} /><Moon x={26} y={-26} r={34} /><path d="M-30,-116 V104 M36,-116 V104 M-92,10 H92" stroke="#5a2c2c" strokeWidth={12} /><path d="M-140,134 H140" stroke={LINE} strokeWidth={34} /><path d="M-140,134 H140" stroke="#c98a50" strokeWidth={20} /></g>}
    {kitchen && <g><path d="M420,830 H1040" stroke={LINE} strokeWidth={36} /><path d="M420,830 H1040" stroke="#a8643a" strokeWidth={22} /><Dabba x={520} y={814} s={1.1} /><Dabba x={690} y={814} s={1.1} /><Matka x={870} y={814} s={1.2} /></g>}
    <rect y={y} width={1080} height={H} fill={`url(#f${u})`} /><path d={rows.slice(1, -1).map(q => `M0,${q} H1080`).join('') + Array.from({length: 14}, (_, i) => `M${X(i - 1, y) - sh * 0.6},${y} L${X(i - 1, 1920) - sh * 1.5},1920`).join('')} stroke="#8a3338" strokeWidth={6} opacity={0.65} /><path d={`M0,${y} H1080`} stroke={LINE} strokeWidth={9} /><ellipse cx={540} cy={y + H * 0.5} rx={520} ry={H * 0.36} fill="#ffd28a" opacity={0.3} />
    {dark > 0 && <rect width={1080} height={1920} fill="#171040" opacity={dark * 0.58} />}{children}</g>;
};
const Lalten: React.FC<{f: number; on?: boolean}> = ({f, on = true}) => <g><path d="M945,0 V610" stroke={LINE} strokeWidth={9} /><Lantern x={945} y={600} s={1.15} f={f} on={on} /></g>;
const Puff: React.FC<{x: number; y: number; f: number}> = ({x, y, f}) => <g>{[0, 1, 2, 3].map(i => { const p = (f * 0.035 + i / 4) % 1; return <circle key={i} cx={x - p * 130} cy={y - p * 170} r={18 + p * 40} fill="#fff" stroke={LINE} strokeWidth={5 * (1 - p)} opacity={1 - p} />; })}</g>;

// 1. the broom is already over them; then we look along the train
const Hook: React.FC<V> = ({f, sc}) => {
  const m = at(sc, 'मत', 1, 30), p = at(sc, 'पीछे', 1, 54), k = ip(f, [m - 9, m - 1, m + 6, m + 16], [0, 1, 1, 0.25], io), z = ip(f, [p - 5, p + 7], [0, 1], io), h = {x: 668, y: 1690, s: 0.88}, L: Pt = [0.3, -0.9];
  return <Svg><Kamra f={f}><Cam z={1 + 0.09 * z + f * 0.0003} cx={560} cy={1540} x={shake(f, 0, 9) + shake(f, m - 1, 15)}>
    <Kids h={h} L={TURN} f={f} run={0.22} look={z > 0.5 ? [0, 0] : L} feel="bite" /><Chh {...h} f={f} run={0.2} feel="scared" look={L} />
    <g><Haath x={690} y={790 + k * 92 + Math.sin(f * 0.22) * 9 - z * 1250} r={24 - k * 20 + Math.sin(f * 0.22) * 2} /></g>
  </Cam></Kamra></Svg>;
};
// 2. Dadi up on the charpai, the train goes by below her
const DadiTrain: React.FC<V> = ({f, sc}) => {
  const e = at(sc, 'एक', 1, 20), t = at(sc, 'रेलगाड़ी', 1, 64), h = {x: 800 + Math.sin(f * 0.03) * 8, y: 1745, s: 0.5}, j = Math.abs(Math.sin(f * 0.5)) * 14;
  return <Svg><Kamra f={f} win={170} sx={f * 9}><Lalten f={f} />
    <Cam z={1 + 0.06 * ip(f, [t - 5, t + 6], [0, 1], io)} cy={1500} x={shake(f, t, 12)}>
      <g><path d="M330,1500 V1400 M750,1500 V1400" stroke={LINE} strokeWidth={50} /><path d="M330,1500 V1400 M750,1500 V1400" stroke="#a8643a" strokeWidth={36} /><Cel d="M290,1352 H790 V1404 H290Z" base="#d9904a" shade="#8f5228" lw={7} /></g>
      <Person who="dadi" x={540} y={1352 - j} s={1.02} f={f} feel="scared" turn={0.15} pitch={-0.5} look={[0.1, 1]} talk={talk(sc, f)} L={f < e ? [-90, -430] : [-150, -270]} lr={f < e ? -10 : -60} lh="open" Rr={f < e ? [90, -430] : [170, -200]} rh={f < e ? 'open' : 'point'} rr={f < e ? 10 : 150} step={Math.sin(f * 0.5) * 0.5} />
      <Kids h={h} L={ROW(0.255)} f={f} run={0.75} /><Chh {...h} f={f} run={0.7} feel="happy">{f > t && <g transform={`translate(-60 -226) scale(${pop(f, t)})`}><Cel d="M-34,6 V-70 H-50 V-104 H50 V-70 H34 V6Z" base="#e0433f" shade="#8f2038" lw={9} rw={10} /></g>}</Chh>{f > t + 4 && <Puff x={h.x - 34} y={h.y - 210} f={f} />}
    </Cam><Chip x={540} y={1466} k={pop(f, t + 2)} t="Chhuk Chhuk!" c="#2f6fe0" /></Kamra></Svg>;
};
// 3. mouse or shrew -> the bite -> lights out, the last one gets lost and grabs on again
const Train: React.FC<V> = ({f, sc}) => {
  const c = at(sc, 'छछूंदर', 1, 34), a = at(sc, 'हर', 1, 60) - 3, d = at(sc, 'दाँत', 1, 96), n = at(sc, 'ताकि', 1, 120) - 2, o = at(sc, 'अँधेरे', 1, 130), kho = at(sc, 'खो', 1, 155);
  if (f < a) return <Svg><Rays f={f} a="#3f8fd8" b="#6fb4ee" cy={1200} /><Cam x={shake(f, c, 12)}>
    <g transform={`translate(0 ${-ip(f, [c - 4, c + 6], [0, 20], io)})`}><rect x={150} y={600} width={780} height={350} rx={48} fill="#fff6dc" stroke={LINE} strokeWidth={9} /><Mouse x={520} y={890} s={2.6} f={f * 0.5} /></g><Chip x={540} y={998} k={1} t="Chuha" c="#7a7290" />{f >= 6 && <path d="M330,660 L750,900 M750,660 L330,900" stroke="#e0303f" strokeWidth={30} strokeLinecap="round" strokeDasharray="500" strokeDashoffset={ip(f, [6, 16], [500, 0])} />}
    {f < c - 1 && <g><rect x={110} y={1120} width={860} height={410} rx={48} fill="#2a2a68" stroke={LINE} strokeWidth={9} /><Big x={540} y={1400 + Math.sin(f * 0.25) * 10} k={1} t="?" s={270} c="#ffe23d" r={Math.sin(f * 0.2) * 8} /></g>}
    <g transform={`translate(540 1420) scale(${pop(f, c - 2)}) translate(-540 -1420)`}><rect x={110} y={1120} width={860} height={410} rx={48} fill="#fff6dc" stroke={LINE} strokeWidth={9} /><Chh long x={560} y={1480} s={0.92} f={f} run={0} feel="happy" look={[0.5, 0]} /></g><Chip x={540} y={1124} k={pop(f, c + 1)} t="Chhachhundar!" c="#2fa05a" />
  </Cam></Svg>;
  if (f < n) { const b = f >= d - 2, q = ip(f, [a, d - 6, d, d + 5], [70, 46, 0, 0], io), h = {x: 722, y: 1500, s: 0.7}, k = chain(h, [{s: 0.7}])[0]; return <Svg><Kamra f={f} win={0} sx={f * 5}><Lalten f={f} /><Cam z={1 + 0.1 * ip(f, [d - 6, d + 5], [0, 1], io)} cx={520} cy={1400} x={shake(f, d, 12)}>
    <Chh {...h} f={f} baby i={2} run={0.34} feel={b ? 'scared' : 'happy'} look={[-0.9, 0.1]} /><Chh {...k} x={k.x - q} f={f} baby i={4} run={0.34} feel={b ? 'bite' : 'scream'} look={[0.8, 0.2]} />
    {b && <g transform="translate(530 1444)" stroke="#fff" strokeWidth={13} strokeLinecap="round" opacity={ip(f, [d, d + 16], [1, 0])}><path d="M-10,-70 v-54 M-62,-58 l-34,-44 M46,-60 l34,-44" /></g>}
  </Cam><Chip x={540} y={1180} k={pop(f, d + 1)} t="Daant Se Pakda!" /></Kamra></Svg>; }
  const dk = ip(f, [o - 3, o + 4], [0, 1]), gap = ip(f, [o + 6, kho - 2, kho + 9, kho + 17], [0, 1, 1, 0], io), h = {x: 800 + gap * 26, y: 1560, s: 0.5}, L = ROW(0.255), last = chain({...h, x: 800}, L)[3], off = -gap * 22, lost = f > o + 8 && f < kho + 16;
  return <Svg><Kamra f={f} dark={dk} sx={f * 6} win={190}><Lalten f={f} on={dk < 0.5} /><Cam z={1.03} cy={1500}>
    <Kids h={h} L={L} f={f} run={0.6} night={dk > 0.5} look={[0.6, 0]} skip={3} /><Chh {...last} x={last.x + off} f={f} baby i={4} run={lost ? 1.1 : 0.6} feel={lost ? 'scream' : 'bite'} look={[0.8, -0.1]} night={dk > 0.5} /><Chh {...h} f={f} run={0.55} feel="calm" look={[0.6, 0]} night={dk > 0.5} />
  </Cam><Chip x={405} y={1330} k={f < kho + 17 ? pop(f, kho - 6) : 0} t="Ruko Mummy!" c="#2f6fe0" /></Kamra></Svg>;
};
// 4. cat jumps in -> the scream -> the stink -> the cat runs, holding its nose
const BilliScene: React.FC<V> = ({f, sc}) => {
  const j = at(sc, 'झपटी', 1, 20), c = at(sc, 'चीखी', 1, 58), b = at(sc, 'बदबू', 1, 82), g = at(sc, 'भागी', 1, 120), a = at(sc, 'पर', 1, 32);
  if (f < a) { const p = ip(f, [j - 8, j + 9], [0, 1], Easing.out(Easing.quad)), h = {x: 800, y: 1700, s: 0.5}; return <Svg><Kamra f={f} win={190}><Lalten f={f} /><Cam x={shake(f, j + 7, 16)} z={1 + 0.05 * p} cy={1500}>
    <g transform={`rotate(${p > 0 && p < 1 ? -14 + p * 26 : 0} ${370 + p * 150} ${1115 + p * 150})`}><Walk x={370 + p * 150} y={1215 + p * 150 - Math.sin(p * Math.PI) * 130} s={1.02} f={f} kind="billi" sp={p > 0 && p < 1 ? 0.9 : 0} look={[0.7, 0.9]} /></g>
    <Kids h={h} L={ROW(0.255)} f={f} run={0.3} look={[-0.2, -1]} feel={p > 0.3 ? 'scared' : 'bite'} /><Chh {...h} f={f} run={0.3} feel="scared" look={[-0.9, -0.9]} />{p > 0.5 && <Big x={500} y={985} k={pop(f, j + 5)} t="Miaaoo!" s={104} c="#ffffff" />}
  </Cam></Kamra></Svg>; }
  const scr = f >= c - 2 && f < b, st = ip(f, [b - 2, b + 22], [0, 1], Easing.out(Easing.quad)), fl = f >= g - 6, rx = ip(f, [g - 6, g + 24], [0, 1100], Easing.in(Easing.quad));
  return <Svg><Rays f={f} a={f < b ? '#e8503f' : '#7fb83a'} b={f < b ? '#ff8a4a' : '#a8d85a'} cy={1350} /><Cam x={scr ? Math.sin(f * 2.4) * 7 : shake(f, b, 12)} z={1.01} cy={1400}>
    <rect y={1610} width={1200} x={-60} height={400} fill="#b8543f" /><path d="M-60,1610 H1140" stroke={LINE} strokeWidth={9} />
    {scr && <g fill="none" stroke="#fff" strokeLinecap="round">{[0, 1, 2].map(i => { const p = (f * 0.07 + i / 3) % 1; return <path key={i} d={`M${570 + p * 230},${1420 - 60 - p * 150} q${60 + p * 60},${60 + p * 150} 0,${120 + p * 300}`} strokeWidth={24 * (1 - p) + 6} opacity={1 - p * 0.8} />; })}</g>}
    {st > 0 && <g>{Array.from({length: 17}, (_, i) => { const q = R(`q${i}`), w = Math.sin(f * 0.1 + i) * 16, x = 120 + st * (i * 54) + w, y = 1560 - (R(`p${i}`) * 420) * st; return <circle key={i} cx={x} cy={y} r={(48 + q * 62) * st} fill={i % 2 ? '#6fa02a' : '#8fc23a'} stroke="#3f6a1a" strokeWidth={6} opacity={0.85} />; })}{[0, 1, 2].map(i => <path key={i} d={`M${230 + i * 190},${1250 - i * 40} q34,-34 0,-70 q-34,-34 0,-70`} stroke="#e8ffb0" strokeWidth={14} fill="none" strokeLinecap="round" opacity={st * 0.9} transform={`translate(0 ${Math.sin(f * 0.15 + i) * 14})`} />)}</g>}
    {!fl ? <g transform={`rotate(${scr ? 9 : 2} 830 1700)`}><BilliSit x={826} y={1700} s={1.12} f={f} flip look={[0.8, 0.3]} open={f > c ? 0.58 : 0} blink={f > c ? 1 : 0} tilt={scr ? -12 : 0} />{f >= at(sc, 'नाक', 1, 108) - 3 && <Panja x={826} y={1700} s={1.12} />}</g> : <g transform={`translate(${rx} 0)`}><Walk x={800} y={1700} s={0.84} f={f} kind="billi" sp={1.1} /><path d="M905,1640 Q1000,1690 1000,1592" stroke={LINE} strokeWidth={42} fill="none" strokeLinecap="round" /><path d="M905,1640 Q1000,1690 1000,1592" stroke="#f0954a" strokeWidth={31} fill="none" strokeLinecap="round" /></g>}
    <Chh x={330} y={1760} s={0.84} f={f} run={0} feel={scr ? 'scream' : f < c ? 'cross' : 'happy'} look={[0.8, -0.5]} r={scr ? -7 : 0} />
    <Big x={540} y={1000} k={scr ? pop(f, c) : 0} t="CHEEEEE!" s={150} c="#ffe23d" /><Big x={540} y={1000} k={f >= b ? pop(f, b + 2) : 0} t="Badbuuu!" s={150} c="#e8ff9a" />
  </Cam></Svg>;
};
// cat's paw pressed on its nose (drawn over a flipped BilliSit at x, y, s)
const Panja: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => <g transform={`translate(${x} ${y}) scale(${-s} ${s})`} strokeLinecap="round" strokeLinejoin="round"><path d="M60,-130 Q120,-170 22,-214" stroke={LINE} strokeWidth={52} fill="none" /><path d="M60,-130 Q120,-170 22,-214" stroke="#f0954a" strokeWidth={40} fill="none" /><Cel d="M-30,-222 C-34,-256 40,-258 40,-220 C40,-188 -28,-188 -30,-222Z" base="#fff4e2" shade="#d8b89a" lw={6} rw={8}><path d="M-8,-250 v22 M14,-250 v22" stroke={LINE} strokeWidth={4} /></Cel></g>;
// 5. kitchen chase; who it is after shows only on the word
const Rasoi: React.FC<V> = ({f, sc}) => {
  const m = at(sc, 'मोटे', 1, 60) - 2, k = at(sc, 'कॉकरोच', 1, 84), e = k + 7, seen = f >= m, near = ip(f, [m + 6, e], [0, 1], io), ate = f >= e;
  return <Svg><Kamra f={f} kitchen win={0} sx={ate ? 0 : f * 13}><Chulha x={200} y={1196} s={0.95} lit f={f} />
    <Cam z={1 + 0.07 * ip(f, [m - 3, m + 6], [0, 1], io)} cx={560} cy={1500} x={shake(f, m, 12) + shake(f, e, 14)}>
      {!ate && <g transform={`translate(${805 - near * 50} ${1650 - Math.abs(Math.sin(f * 0.6)) * 22})`}>{seen ? <Roach x={0} y={0} s={0.5} f={f} walk={f * 1.1} mood="scared" mouth="yell" look={[-0.9, 0]} /> : <g><ellipse cx={0} cy={-70} rx={150} ry={92} fill="#2a1636" stroke={LINE} strokeWidth={8} /><text x={0} y={-22} textAnchor="middle" fontFamily="Baloo 2" fontWeight={800} fontSize={140} fill="#ffe23d">?</text></g>}</g>}
      <Chh x={ate ? 520 : 330 + near * 60} y={1660} s={ate ? 1.1 : 0.82} f={f} run={ate ? 0 : 0.95} feel={ate ? 'full' : 'happy'} look={[1, 0]}>{ate && <path d={`M330,-82 q50,${-10 + Math.sin(f * 0.9) * 12} 84,-46 M326,-74 q50,${24 + Math.sin(f * 0.9) * 12} 92,12`} stroke="#8a3a12" strokeWidth={13} fill="none" />}</Chh>
    </Cam><Big x={660} y={1050} k={ate ? pop(f, e) : 0} t="Kurrr!" s={150} c="#ffe23d" /></Kamra></Svg>;
};
// 6. coins at every step -> China
const Paisa: React.FC<V> = ({f, sc}) => {
  const s0 = at(sc, 'सिक्कों', 1, 16), c = at(sc, 'चीन', 1, 62) - 3, p = at(sc, 'पैसे', 1, 90), u = uid();
  if (f < c) { const h = {x: 775, y: 1690, s: 0.57}; return <Svg><Kamra f={f} win={190} sx={f * 7}><Lalten f={f} /><Cam cy={1500} z={1 + f * 0.0006}>
    {f > s0 - 4 && Array.from({length: 9}, (_, i) => { const a = (f - s0 + 4 - i * 5); if (a < 0) return null; const q = a % 36, b = Math.floor(a / 36), x = 790 - ((i * 97 + b * 53) % 560); return <Coin key={i} x={x - q * 3} y={1690 - Math.sin(q / 36 * Math.PI) * (250 + (i % 3) * 90)} s={0.9} r={q * 12} k={Math.abs(Math.cos(q * 0.25)) * 0.8 + 0.2} />; })}
    <Kids h={h} L={ROW(0.3, 3)} f={f} run={0.5} look={[0, -1]} /><Chh {...h} f={f} run={0.5} feel="happy" />
  </Cam><Big x={540} y={1080} k={pop(f, at(sc, 'खनखन', 1, 30))} t="Khan! Khan!" s={140} c="#ffe23d" /></Kamra></Svg>; }
  return <Svg><defs><linearGradient id={u} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a81830" /><stop offset="0.6" stopColor="#f0503a" /><stop offset="1" stopColor="#ffb04a" /></linearGradient></defs><rect width={1080} height={1920} fill={`url(#${u})`} /><circle cx={540} cy={1080} r={330} fill="#ffd25a" opacity={0.85} />
    <g fill="#7c1430" stroke={LINE} strokeWidth={7} strokeLinejoin="round">{[0, 1, 2].map(i => <g key={i} transform={`translate(540 ${1410 - i * 190}) scale(${1 - i * 0.2})`}><path d="M-130,0 V-120 H130 V0Z" fill="#c8283a" /><path d="M-250,-110 C-190,-130 -160,-160 -130,-200 H130 C160,-160 190,-130 250,-110 C200,-96 -200,-96 -250,-110Z" /><path d="M-40,0 V-80 H40 V0Z" fill="#ffe08a" /></g>)}<path d="M-20,1430 Q540,1360 1100,1430 V1920 H-20Z" fill="#8f2038" /></g>
    {[[180, 640], [900, 640], [110, 960], [970, 960]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(f * 0.1 + i) * 6})`} strokeLinejoin="round"><path d="M0,-190 V-70" stroke="#ffd25a" strokeWidth={7} /><Glow x={0} y={0} r={150} o={0.6} /><Cel d="M-34,-70 H34 C86,-40 86,40 34,70 H-34 C-86,40 -86,-40 -34,-70Z" base="#ff4a3a" shade="#b01830" rim="#ffe08a" lw={7} rw={10}><path d="M-26,-70 Q-50,0 -26,70 M26,-70 Q50,0 26,70 M0,-70 V70" stroke="#b01830" strokeWidth={6} fill="none" /></Cel><path d="M-34,-74 H34 M-34,74 H34" stroke="#ffd25a" strokeWidth={15} /><path d="M0,80 V130 M-14,80 V118 M14,80 V118" stroke="#ffd25a" strokeWidth={7} /></g>)}
    {f > p - 4 && Array.from({length: 18}, (_, i) => { const q = (f - p + 4) * 15 - i * 46; return q < 0 ? null : <Coin key={i} x={70 + R(`cx${i}`) * 940} y={480 + (q % 1300)} s={0.7 + R(`cs${i}`) * 0.5} r={q * 0.4} k={Math.abs(Math.cos(q * 0.012 + i)) * 0.8 + 0.2} />; })}
    <Cam x={shake(f, p, 14)} z={1 + 0.05 * ip(f, [p - 4, p + 6], [0, 1], io)} cy={1500}><Chh x={515} y={1730} s={1.18} f={f} run={f < p ? 0.3 : 0} feel="happy" coin shades={f > p - 2} /></Cam>
    <Chip x={540} y={1030} k={f > p - 3 ? 0 : pop(f, c + 2)} t="China" c="#e0303f" /><Big x={540} y={1060} k={pop(f, p + 1)} t="Paise Wali!" s={158} c="#ffe23d" />
  </Svg>;
};
// 7. Dadi welcomes it in; then the next broom comes from above -> hook
const Loop: React.FC<V> = ({f, sc}) => {
  const a = at(sc, 'अरे', 1, 20), n = at(sc, 'आने', 1, 30), s = at(sc, 'सब', 1, 62), k = at(sc, 'ख़बरदार', 1, 76), hand = ip(f, [s - 2, k + 4], [0, 1], io), h = {x: 310 + ip(f, [n - 4, n + 30], [1150, 0], Easing.out(Easing.quad)), y: 1735, s: 0.56, flip: true}, warn = f >= k - 4;
  return <Svg><Kamra f={f} win={0}><g transform="translate(300 1190)"><path d="M-170,0 V-560 H170 V0Z" fill="#7c3f38" stroke={LINE} strokeWidth={9} /><path d="M-134,0 V-524 H134 V0Z" fill="#1d2f78" stroke={LINE} strokeWidth={7} /><Moon x={40} y={-400} r={42} /></g>
    <Cam x={shake(f, k, 14)} z={1 + 0.04 * ip(f, [s, k], [0, 1], io)} cy={1400}>
    <Person who="dadi" x={360 - 30 * hand} y={1500} s={1.06} f={f} feel={f < a ? 'wow' : warn ? 'cross' : 'happy'} turn={warn ? 0.6 : 0.25} pitch={warn ? 0.4 : -0.3} look={warn ? [0.8, -0.6] : [0.3, 0.8]} talk={talk(sc, f)} L={f < a ? [-86, -410] : f < s ? [-180, -300] : [-110, -240]} lr={f < a ? -10 : f < s ? -60 : 100} lh={warn ? 'fist' : 'open'} Rr={f < a ? [86, -410] : f < s ? [180 + Math.sin(f * 0.5) * 20, -250] : [205, -440]} rh={warn ? 'point' : 'open'} rr={f < a ? 10 : f < s ? 60 : 34} />
    <Kids h={h} L={ROW(0.29, 3).map(q => ({...q, flip: true}))} f={f} run={f < n + 36 ? 0.6 : 0.2} look={warn ? [-0.3, -1] : [0.2, -0.3]} /><Chh {...h} f={f} run={f < n + 36 ? 0.6 : 0.2} feel={warn ? 'scared' : 'happy'} coin look={warn ? [-0.4, -1] : [0.3, 0]} />
    </Cam>{hand > 0 && <Haath x={858} y={250 + hand * 540 + Math.sin(f * 0.22) * 9} r={8} />}</Kamra></Svg>;
};
export const CHHACHHUNDAR_VISUALS: Record<string, React.FC<V>> = {cc_hook: Hook, cc_dadi: DadiTrain, cc_train: Train, cc_billi: BilliScene, cc_rasoi: Rasoi, cc_paisa: Paisa, cc_loop: Loop};
