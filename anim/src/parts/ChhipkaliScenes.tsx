import React from 'react';
import {Easing} from 'remotion';
import {Scene} from '../types';
import {Eye, ip, lerp, Mood, P} from './ElephantRig';
import {Svg} from './ZombieScenes';
import {Human, INK, Rays, Star, Txt, Dust} from './RaccoonRig';
import {Cat} from './KuttaScenes';

// "Chhipkali Ki Kati Poonchh Kyun Naachti Hai?" (chhipkali_poonchh_hi, Hindi channel, 2026-12-23). Home topic, searched.
// Facts: lizards drop the tail at a built-in fracture plane; the tail can keep twitching up to ~half an hour to hold the
// predator's attention; a new, usually shorter tail (cartilage, not bone) grows back in weeks to months
// (WSU Ask Dr. Universe, National Geographic, Discover). Whole characters in frame, natural proportions, idle motion.
type V = {f: number; dur: number; sc: Scene; fps: number};
const at = (sc: Scene, w: string, n = 1, fallback = 40) => { const h = sc.words.filter(x => x[0].includes(w))[n - 1]; return h ? Math.max(0, Math.round((h[1] - sc.start + (sc.start > 0 ? 0.25 : 0)) * 30)) : fallback; };
const back = Easing.out(Easing.back(1.8)), out3 = Easing.out(Easing.cubic), io = Easing.inOut(Easing.quad);
const shake = (f: number, t: number, a = 16, d = 12) => f >= t && f < t + d ? Math.sin((f - t) * 2.5) * a * (1 - (f - t) / d) : 0;
const Cam: React.FC<{x?: number; y?: number; z?: number; cx?: number; cy?: number; children: React.ReactNode}> = ({x = 0, y = 0, z = 1, cx = 540, cy = 1100, children}) => <g transform={`translate(${cx + x} ${cy + y}) scale(${z}) translate(${-cx} ${-cy})`}>{children}</g>;
const SKIN = '#c9d48a', SKIN_C = SKIN, SKIN_LO = '#9aa860', NEW = '#8f8a6a';

// ---------- house lizard, seen from above, facing up; about 420 long with the tail ----------
type GProps = {x: number; y: number; s: number; f: number; r?: number; tail?: number; newTail?: number; mood?: Mood | 'happy'; walk?: number; look?: P; stub?: boolean; belly?: boolean; sw?: number};
// belly: seen from below (pale, no spots); sw: tail swing -1..1 (added for chhipkali_gire_hi)
export const Gecko: React.FC<GProps> = ({x, y, s, f, r = 0, tail = 1, newTail = 0, mood = 'soft', walk, look = [0, -0.6], stub, belly, sw}) => {
  const SKIN = belly ? '#eef0c4' : SKIN_C, w = sw !== undefined ? sw : walk === undefined ? 0 : Math.sin(walk), br = Math.sin(f * 0.15) * 3;
  const leg = (sx: number, sy: number, d: 1 | -1, ph: number) => { const k = walk === undefined ? 0 : Math.sin(walk + ph) * 22; return <g><path d={`M${d * 30},${sy} Q${d * 80},${sy - 10 + k} ${d * 92},${sy - 50 + k}`} fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" /><path d={`M${d * 30},${sy} Q${d * 80},${sy - 10 + k} ${d * 92},${sy - 50 + k}`} fill="none" stroke={SKIN} strokeWidth={18} strokeLinecap="round" />{[-1, 0, 1].map(i => <circle key={i} cx={d * 92 + i * 16} cy={sy - 62 + k - Math.abs(i) * 4} r={9} fill={SKIN} stroke={INK} strokeWidth={4} />)}</g>; };
  const tl = (len: number, c: string) => <g><path d={`M0,70 C${10 + w * 20},${70 + len * 0.4} ${-30 - w * 30},${70 + len * 0.7} ${w * 20},${70 + len}`} fill="none" stroke={INK} strokeWidth={38} strokeLinecap="round" /><path d={`M0,70 C${10 + w * 20},${70 + len * 0.4} ${-30 - w * 30},${70 + len * 0.7} ${w * 20},${70 + len}`} fill="none" stroke={c} strokeWidth={24} strokeLinecap="round" /></g>;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r + w * 4}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
      {tail > 0.02 && tl(220 * tail, SKIN)}
      {newTail > 0.02 && tl(220 * 0.7 * newTail, NEW)}
      {leg(0, 40, -1, 0)}{leg(0, 40, 1, Math.PI)}{leg(0, -40, -1, Math.PI)}{leg(0, -40, 1, 0)}
      <path d={`M0,-70 C44,-70 52,-20 48,${20 + br} C44,60 24,84 0,86 C-24,84 -44,60 -48,${20 + br} C-52,-20 -44,-70 0,-70 Z`} fill={SKIN} stroke={INK} strokeWidth={7} />
      {!belly && [[-14, -20], [16, 4], [-10, 34], [12, 52]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={7} fill={SKIN_LO} />)}
      {stub && <ellipse cx={0} cy={84} rx={14} ry={8} fill="#e8a8a0" stroke={INK} strokeWidth={5} />}
      <path d="M0,-150 C36,-150 58,-120 56,-92 C54,-70 32,-60 0,-60 C-32,-60 -54,-70 -56,-92 C-58,-120 -36,-150 0,-150 Z" fill={SKIN} stroke={INK} strokeWidth={7} />
      {([-1, 1] as const).map(d => mood === 'happy' ? <path key={d} d={`M${d * 40 - 14},-104 q14,-16 28,0`} fill="none" stroke={INK} strokeWidth={6} /> : <Eye key={d} x={d * 40} y={-104} r={20} side={d} mood={mood as Mood} look={look} iris="#c08a1a" lid={SKIN} line={INK} />)}
      <path d={mood === 'scared' ? 'M-14,-72 Q0,-80 14,-72' : 'M-20,-76 Q0,-64 20,-76'} fill="none" stroke={INK} strokeWidth={5} />
    </g>
  );
};
// the dropped tail, wriggling on its own
const Tail: React.FC<{x: number; y: number; s: number; f: number; k?: number; r?: number; c?: string}> = ({x, y, s, f, k = 1, r = 0, c = SKIN}) => {
  const a = Math.sin(f * 0.9) * 50 * k, b = Math.sin(f * 0.9 + 1.4) * 40 * k, hop = Math.abs(Math.sin(f * 0.45)) * 24 * k;
  const d = `M0,-110 C${a},-60 ${-a},-20 ${b},20 C${-b},60 ${a * 0.6},90 ${-b * 0.4},120`;
  return <g transform={`translate(${x} ${y - hop}) rotate(${r + Math.sin(f * 0.3) * 10 * k}) scale(${s})`} strokeLinecap="round">
    <path d={d} fill="none" stroke={INK} strokeWidth={42} /><path d={d} fill="none" stroke={c} strokeWidth={28} /><ellipse cx={0} cy={-112} rx={16} ry={9} fill="#e8a8a0" stroke={INK} strokeWidth={5} />
    {k > 0.3 && [-1, 1].map(dd => <path key={dd} d={`M${dd * 60},-40 q${dd * 20},20 0,40 M${dd * 80},0 q${dd * 20},20 0,40`} fill="none" stroke="#fff" strokeWidth={8} opacity={0.8} />)}
  </g>;
};

// ---------- the room: a pale wall with a window and the floor ----------
const Room: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => (
  <g>
    <rect width={1080} height={1920} fill="#ffcf5a" /><path d={Array.from({length: 10}).map((_, i) => `M${i * 120 + 40},0 V1350`).join(' ')} stroke="#ffbf3a" strokeWidth={30} />
    <rect x={650} y={700} width={330} height={300} rx={12} fill="#7fd0ff" stroke={INK} strokeWidth={12} /><circle cx={880} cy={780} r={44} fill="#ffe86a" /><path d="M650,850 H980 M815,700 V1000" stroke={INK} strokeWidth={10} />
    <rect x={80} y={760} width={180} height={140} rx={10} fill="#ff9a7a" stroke={INK} strokeWidth={8} /><path d="M100,860 L150,800 L190,840 L230,790" fill="none" stroke="#fff" strokeWidth={8} />
    <rect y={1350} width={1080} height={600} fill="#b99af0" /><path d="M0,1350 H1080" stroke={INK} strokeWidth={8} />
    {[0, 1, 2, 3].map(r => <path key={r} d={`M0,${1420 + r * 130} H1080`} stroke="#a07ee0" strokeWidth={6} />)}{[0, 1, 2, 3, 4].map(i => <path key={i} d={`M${i * 270 - 60},1350 L${i * 270 - 160},1920`} stroke="#a07ee0" strokeWidth={6} />)}
    {children}
  </g>
);

// 1: the cut tail dances on the floor, the lizard runs up the wall, the boy freaks out
const CpHook: React.FC<V> = ({f, sc}) => {
  const na = at(sc, 'नाच', 1, 55) - 3, bh = at(sc, 'भूत', 1, 85) - 3, ch = at(sc, 'चाल', 1, 115);
  if (f < na) return <Svg><Room f={f}><Cam z={1 + 0.04 * f / na} cy={1250}>
    <Gecko x={lerp(760, 790, f / na)} y={lerp(1060, 990, f / na)} s={0.9} f={f} r={20} tail={0} stub walk={f * 0.9} mood="scared" look={[0.4, -0.8]} />
    <Human x={200} y={1620} s={0.7} f={f} kind="boy" mood="scared" mouth="shock" look={[0.9, 0.6]} lh={[-120, -600]} rh={[120, -600]} lb={60} rb={-60} />
    <Tail x={610} y={1560} s={1.7} f={f} k={1} r={-70} />
  </Cam></Room></Svg>;
  if (f < bh) {
    const q = f - na, k = ip(q, [0, 7], [0.8, 1], back);
    return <Svg><Rays f={f * 2} a="#ff5a9a" b="#ff9ad0" cy={1250} /><Cam z={k} cy={1250}>
      {[0, 1, 2].map(i => { const p = ((q * 0.05 + i / 3) % 1); return <g key={i} transform={`translate(${380 + i * 160} ${1000 - p * 260})`} opacity={Math.sin(p * Math.PI)}><path d="M0,0 V-60 L36,-72 V-12" fill="none" stroke="#fff" strokeWidth={9} /><ellipse cx={-10} cy={0} rx={16} ry={12} fill="#fff" /><ellipse cx={26} cy={-12} rx={16} ry={12} fill="#fff" /></g>; })}
      <Tail x={540} y={1300} s={1.6} f={f * 1.2} k={1.2} r={-80} />
    </Cam></Svg>;
  }
  const q = f - bh, k = ip(q, [0, 7], [0, 1], back), c = ip(f, [ch - 3, ch + 5], [0, 1], back);
  return <Svg><Room f={f}><Cam z={1.04} cy={1250}>
    <Tail x={560} y={1560} s={1.5} f={f} k={1} r={-70} />
    <g transform={`translate(540 1000) scale(${k})`}><path d="M-90,90 C-110,-60 -60,-130 0,-130 C60,-130 110,-60 90,90 L60,60 L30,90 L0,60 L-30,90 L-60,60 Z" fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" /><circle cx={-30} cy={-40} r={14} fill={INK} /><circle cx={30} cy={-40} r={14} fill={INK} /><path d="M-150,-150 L150,150 M150,-150 L-150,150" stroke="#e0303f" strokeWidth={30} strokeLinecap="round" opacity={k} /></g>
    {c > 0.01 && <g transform={`translate(540 1250) scale(${c})`}><rect x={-200} y={-66} width={400} height={120} rx={30} fill="#ffe23d" stroke={INK} strokeWidth={10} /><Txt x={0} y={26} s={80} fill={INK}>Chaal!</Txt></g>}
  </Cam></Room></Svg>;
};

// 2: the cat pounces on the tail, pop: the lizard drops it and runs
const CpDrop: React.FC<V> = ({f, sc}) => {
  const jh = at(sc, 'झपट्टा', 1, 26), cd = at(sc, 'छोड़', 1, 89), p = ip(f, [jh - 6, jh + 6], [0, 1], io), dropped = f >= cd, run = ip(f, [cd, cd + 20], [0, 1], out3);
  return <Svg><Room f={f}><Cam z={1.02} cy={1250} x={shake(f, cd, 14)}>
    <Gecko x={lerp(600, 840, run)} y={lerp(1560, 1150, run)} s={1.05} f={f} r={dropped ? 30 : -90} tail={dropped ? 0 : 1} stub={dropped} mood={f > jh ? 'scared' : 'soft'} walk={dropped ? f * 1.3 : undefined} look={[0.6, -0.6]} />
    {dropped && <Tail x={440} y={1640} s={1.05} f={f} k={1} r={-90} />}
    <g transform={`translate(${lerp(170, 330, p)} ${lerp(1640, 1600, p) - Math.sin(p * Math.PI) * 160}) rotate(${-20 * p})`}><Cat x={0} y={0} s={0.95} f={f} wave={p} /></g>
    <Star x={470} y={1540} k={(f - cd) / 14} s={0.5} />
    {dropped && <g transform={`translate(620 ${1330}) scale(${ip(f, [cd, cd + 6], [0, 1], back)})`}><Txt x={0} y={0} s={110} fill="#fff" line={INK} lw={0.14}>POP!</Txt></g>}
  </Cam></Room></Svg>;
};

// 3: the cat chases the dancing tail round and round; the lizard slips out through the window
const CpTrick: React.FC<V> = ({f, sc}) => {
  const fu = at(sc, 'फुर्र', 1, 74), a = f * 0.16, tx = 540 + Math.cos(a) * 200, ty = 1560 + Math.sin(a) * 60, gone = ip(f, [fu - 12, fu + 4], [0, 1], io);
  return <Svg><Room f={f}><Cam z={1.02} cy={1250}>
    <Tail x={tx} y={ty + 40} s={1.05} f={f} k={1} r={-90} />
    <g transform={`translate(${540 + Math.cos(a - 1.2) * 230} ${1580 + Math.sin(a - 1.2) * 70})`}><Cat x={0} y={0} s={0.85} f={f} wave={Math.abs(Math.sin(f * 0.4))} /></g>
    {[0, 1, 2].map(i => <path key={i} d="M0,-14 L4,-4 L14,-3 L6,4 L9,14 L0,8 L-9,14 L-6,4 L-14,-3 L-4,-4 Z" transform={`translate(${540 + Math.cos(a * 2 + i * 2) * 150} ${1250 + Math.sin(a * 2 + i * 2) * 40}) scale(2.4)`} fill="#ffe23d" stroke={INK} strokeWidth={2} />)}
    <Gecko x={lerp(690, 880, gone)} y={lerp(1120, 760, gone)} s={0.85} f={f} r={30} tail={0} stub mood="happy" walk={f * 1.2} />
    {gone > 0.6 && <g transform={`translate(760 ${640})`}><Txt x={0} y={0} s={90} fill="#fff" line={INK} lw={0.14}>Furr!</Txt></g>}
  </Cam></Room></Svg>;
};

// 4: the tail keeps twitching; the clock runs to 30 minutes; the cat gets bored and dozes
const CpClock: React.FC<V> = ({f, sc}) => {
  const ad = at(sc, 'आधे', 1, 36), sw = ip(f, [ad - 4, ad + 60], [0, 1], io), k = 1 - 0.6 * ip(f, [ad + 40, ad + 120], [0, 1]);
  return <Svg><Room f={f}><Cam z={1.02} cy={1250}>
    <g transform="translate(540 850)" stroke={INK} strokeWidth={12}><circle r={190} fill="#fff" />{Array.from({length: 12}).map((_, i) => <path key={i} d="M0,-160 V-140" transform={`rotate(${i * 30})`} strokeWidth={8} />)}
      <path d={`M0,0 A0,0 0 0 1 0,0`} /><path d={`M0,0 L0,-170 A170,170 0 ${sw > 0.5 ? 1 : 0} 1 ${Math.sin(sw * Math.PI) * 170},${-Math.cos(sw * Math.PI) * 170} Z`} fill="#ffb03a" stroke="none" opacity={0.7} />
      <path d={`M0,0 L${Math.sin(sw * Math.PI) * 150},${-Math.cos(sw * Math.PI) * 150}`} strokeWidth={12} strokeLinecap="round" /><circle r={14} fill={INK} /></g>
    <g transform="translate(540 1110)"><rect x={-160} y={-56} width={320} height={100} rx={26} fill="#fff" stroke={INK} strokeWidth={8} /><Txt x={0} y={20} s={64} fill="#e0303f">30 Min</Txt></g>
    <Tail x={380} y={1620} s={1.2} f={f} k={k} r={-80} />
    <g transform="translate(790 1660)"><Cat x={0} y={0} s={0.85} f={f} /></g>
    {f > ad + 50 && [0, 1, 2].map(i => { const p = ((f * 0.02 + i / 3) % 1); return <g key={i} transform={`translate(${880 + p * 80} ${1240 - p * 160})`} opacity={Math.sin(p * Math.PI)}><Txt x={0} y={0} s={60} fill="#fff" line={INK}>Z</Txt></g>; })}
  </Cam></Room></Svg>;
};

// 5: on the wall, a new, shorter, darker tail grows back; a ruler compares it
const CpGrow: React.FC<V> = ({f, sc}) => {
  const na = at(sc, 'नई', 1, 33), ch = at(sc, 'छोटी', 1, 84), g = ip(f, [na - 6, na + 30], [0, 1], out3), rk = ip(f, [ch - 4, ch + 6], [0, 1], back);
  return <Svg><Room f={f}><Cam z={1.02} cy={1250}>
    <Gecko x={540} y={1120} s={1.05} f={f} tail={0} newTail={g} mood={g > 0.8 ? 'happy' : 'soft'} look={[0, 0.8]} />
    {g > 0.05 && g < 1 && [0, 1, 2, 3].map(i => <path key={i} d="M0,-16 L4,-4 L16,0 L4,4 L0,16 L-4,4 L-16,0 L-4,-4 Z" transform={`translate(${540 + (i % 2 ? 70 : -70)} ${1280 + i * 40}) rotate(${f * 6}) scale(2)`} fill="#fff27a" />)}
    {rk > 0.01 && <g transform={`translate(760 1340) scale(${rk})`}><rect x={-50} y={-200} width={100} height={400} rx={12} fill="#ffd23d" stroke={INK} strokeWidth={8} />{Array.from({length: 9}).map((_, i) => <path key={i} d={`M-50,${-160 + i * 40} h${i % 2 ? 30 : 50}`} stroke={INK} strokeWidth={6} />)}</g>}
    {rk > 0.01 && <g transform={`translate(540 1650) scale(${rk})`}><rect x={-230} y={-60} width={460} height={110} rx={28} fill="#fff" stroke={INK} strokeWidth={8} /><Txt x={0} y={22} s={64} fill="#2fa05a">Thodi Chhoti</Txt></g>}
  </Cam></Room></Svg>;
};

// 6: the question as two pictures: scream or film it
const Panel: React.FC<{y: number; k: number; c: string; hot: boolean; t: string; f: number; children: React.ReactNode}> = ({y, k, c, hot, t, f, children}) => (
  <g transform={`translate(540 ${y}) scale(${k * (hot ? 1.03 + Math.sin(f * 0.5) * 0.012 : 0.97)})`}><rect x={-450} y={-190} width={900} height={380} rx={46} fill={c} stroke={hot ? '#ffe23d' : INK} strokeWidth={16} />{children}
    <Txt x={180} y={30} s={72} fill="#fff" line={INK} lw={0.2}>{t}</Txt></g>
);
const CpAsk: React.FC<V> = ({f, sc}) => {
  const a = at(sc, 'चीखोगे', 1, 45), b = at(sc, 'वीडियो', 1, 70), ka = ip(f, [0, 10], [0, 1], back), kb = ip(f, [5, 15], [0, 1], back), on = f >= b - 3 ? 2 : f >= a - 3 ? 1 : 0;
  return <Svg><Room f={f}>
    <Panel f={f} y={840} k={ka} c="#ff5a4a" hot={on === 1} t="CHEEKHOGE?"><g transform={`translate(-260 ${170 + Math.sin(f * 1.2) * 4})`}><Human x={0} y={0} s={0.4} f={f} kind="boy" mood="scared" mouth="shock" lh={[-170, -600]} rh={[170, -600]} lb={50} rb={-50} /></g><g transform="translate(-130 120) scale(0.35)"><Tail x={0} y={0} s={1} f={f} k={1} r={-80} /></g></Panel>
    <Panel f={f} y={1260} k={kb} c="#1f8fe0" hot={on === 2} t="VIDEO?"><g transform="translate(-260 170)"><Human x={0} y={0} s={0.4} f={f} kind="boy" shirtC="#2fa05a" mood="happy" mouth="smile" lh={[-60, -520]} rh={[60, -520]} held={<g transform="translate(0 -560)"><rect x={-60} y={-90} width={120} height={180} rx={16} fill="#1b1a2b" stroke={INK} strokeWidth={8} /><circle cx={0} cy={-50} r={14} fill="#ff3b4e" opacity={f % 20 < 10 ? 1 : 0.3} /></g>} /></g></Panel>
    <g transform={`translate(540 ${1590 + Math.sin(f * 0.35) * 14})`}><path d="M-34,-60 H34 V0 H78 L0,84 L-78,0 H-34 Z" fill="#ffe23d" stroke={INK} strokeWidth={12} strokeLinejoin="round" /></g>
  </Room></Svg>;
};
export const CHHIPKALI_VISUALS: Record<string, React.FC<V>> = {cp_hook: CpHook, cp_drop: CpDrop, cp_trick: CpTrick, cp_clock: CpClock, cp_grow: CpGrow, cp_ask: CpAsk};
