import React from 'react';
import {Easing, random} from 'remotion';
import {Scene} from '../types';
import {Eye, ip, lerp, Mood, P} from './ElephantRig';
import {Svg} from './ZombieScenes';
import {Human, INK, Rays, Star, Txt, Dust} from './RaccoonRig';

// "Zubaan Chor!" (zubaan_keeda_hi, Hindi channel, 2026-12-22): the tongue-eating louse (Cymothoa exigua) enters through
// the gills, grips the tongue, the tongue withers and the louse sits in its place, working as the tongue (Wikipedia,
// PBS NOVA, Discover Wildlife). Cartoon only, no blood. All on-screen text is Hinglish.
type V = {f: number; dur: number; sc: Scene; fps: number};
const at = (sc: Scene, w: string, n = 1, fallback = 40) => { const h = sc.words.filter(x => x[0].includes(w))[n - 1]; return h ? Math.max(0, Math.round((h[1] - sc.start + (sc.start > 0 ? 0.25 : 0)) * 30)) : fallback; };
const back = Easing.out(Easing.back(1.8)), out3 = Easing.out(Easing.cubic), io = Easing.inOut(Easing.quad), in2 = Easing.in(Easing.quad);
const shake = (f: number, t: number, a = 16, d = 12) => f >= t && f < t + d ? Math.sin((f - t) * 2.5) * a * (1 - (f - t) / d) : 0;
const Cam: React.FC<{x?: number; y?: number; z?: number; cx?: number; cy?: number; children: React.ReactNode}> = ({x = 0, y = 0, z = 1, cx = 540, cy = 1100, children}) => <g transform={`translate(${cx + x} ${cy + y}) scale(${z}) translate(${-cx} ${-cy})`}>{children}</g>;
const useId = () => React.useId().replace(/:/g, '');
const RED = {hi: '#ff9a8c', base: '#f0605a', lo: '#b8323a', belly: '#ffd9c8'};

// ---------- the louse (top view isopod), about 300 long ----------
type LouseProps = {x: number; y: number; s: number; f: number; r?: number; mood?: Mood | 'happy'; mouth?: 'grin' | 'laugh' | 'o' | 'flat'; look?: P; wave?: number; crown?: boolean; walk?: number};
export const Louse: React.FC<LouseProps> = ({x, y, s, f, r = 0, mood = 'sly', mouth = 'grin', look = [0, 0], wave = 0, crown, walk = 0}) => {
  const u = useId(), segs = [0, 1, 2, 3, 4, 5, 6];
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} stroke={INK} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
      <defs><radialGradient id={`l${u}`} cx="0.4" cy="0.3" r="0.9"><stop offset="0" stopColor="#fff4dc" /><stop offset="0.6" stopColor="#e8cfa4" /><stop offset="1" stopColor="#b8946a" /></radialGradient></defs>
      {segs.map(i => { const yy = -40 + i * 30, sw = Math.sin(f * 0.5 + i + walk) * 10; return <g key={i}>{[-1, 1].map(d => <path key={d} d={`M${d * 70},${yy} q${d * 40},${-10 + sw} ${d * 56},${18 + sw} l${-d * 10},10`} fill="none" strokeWidth={9} />)}</g>; })}
      <path d={`M-62,-90 q-70,${-30 - wave * 60} -40,${-80 - wave * 90}`} fill="none" strokeWidth={11} transform={wave ? `rotate(${Math.sin(f * 0.6) * 12 * wave} -62 -90)` : undefined} />
      <path d="M0,-110 C70,-110 96,-40 92,40 C88,130 50,190 0,196 C-50,190 -88,130 -92,40 C-96,-40 -70,-110 0,-110 Z" fill={`url(#l${u})`} />
      {segs.map(i => <path key={i} d={`M${-86 + i * 2},${-20 + i * 30} Q0,${-6 + i * 30} ${86 - i * 2},${-20 + i * 30}`} fill="none" stroke="#9a7650" strokeWidth={5} />)}
      <path d="M0,-110 C52,-112 74,-80 70,-50 Q0,-30 -70,-50 C-74,-80 -52,-112 0,-110 Z" fill="#f6e2bc" />
      {([-1, 1] as const).map(d => mood === 'happy' ? <path key={d} d={`M${d * 30 - 18},-76 q18,-22 36,0`} fill="none" strokeWidth={8} /> : <Eye key={d} x={d * 30} y={-78} r={20} side={d} mood={mood as Mood} look={look} iris="#2a1a10" lid="#e8cfa4" line={INK} />)}
      {mouth === 'grin' && <path d="M-22,-50 Q2,-36 24,-54" fill="none" strokeWidth={6} />}
      {mouth === 'laugh' && <path d="M-24,-54 Q0,-48 24,-54 Q20,-32 0,-32 Q-20,-32 -24,-54 Z" fill="#7c1f2e" strokeWidth={5} />}
      {mouth === 'o' && <ellipse cy={-44} rx={9} ry={10} fill="#7c1f2e" strokeWidth={5} />}
      {mouth === 'flat' && <path d="M-16,-46 h32" strokeWidth={6} />}
      <path d="M-30,-110 q-24,-34 -50,-30 M30,-110 q24,-34 50,-30" fill="none" strokeWidth={6} />
      {crown && <path d="M-44,-120 L-50,-176 L-24,-146 L0,-186 L24,-146 L50,-176 L44,-120 Z" fill="#ffd23d" strokeWidth={6} />}
    </g>
  );
};
const Tongue: React.FC<{x: number; y: number; s: number; f: number; k?: number; sq?: number}> = ({x, y, s, f, k = 1, sq = 0}) => k <= 0.02 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s * k * (1 + sq * 0.3)} ${s * k * (1 - sq * 0.35)})`} stroke={INK} strokeWidth={7}>
    <path d={`M-120,60 C-130,-40 -70,-110 0,-110 C70,-110 130,-40 120,60 Q0,${90 + Math.sin(f * 0.2) * 4} -120,60 Z`} fill={k < 0.6 ? '#d98aa0' : '#ff8fa8'} /><path d="M0,-90 Q-6,-20 0,50" stroke="#d4506a" strokeWidth={6} fill="none" />
    {[[-50, -40], [40, -50], [-60, 20], [55, 10], [0, -70]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={7} fill="#ffb8c8" stroke="none" />)}
  </g>
);

// ---------- fish, front view, mouth open; inner = drawn inside the mouth ----------
type FishProps = {x: number; y: number; s: number; f: number; open?: number; mood?: Mood | 'happy'; look?: P; inner?: React.ReactNode; tilt?: number; cheek?: number};
const FishFront: React.FC<FishProps> = ({x, y, s, f, open = 1, mood = 'scared', look = [0, 0], inner, tilt = 0, cheek = 0}) => {
  const u = useId(), fl = Math.sin(f * 0.35) * 20, mh = 60 + 150 * open, br = Math.sin(f * 0.12) * 6, bob = Math.sin(f * 0.09) * 16, sway = Math.sin(f * 0.07) * 3;
  const bl = (f % 84) > 78 ? 1 : 0, tl = Math.sin(f * 0.3) * 16;
  return (
    <g transform={`translate(${x} ${y + bob * s}) rotate(${tilt + sway}) scale(${s})`} stroke={INK} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
      <defs><radialGradient id={`b${u}`} cx="0.45" cy="0.3" r="0.8"><stop offset="0" stopColor={RED.hi} /><stop offset="0.55" stopColor={RED.base} /><stop offset="1" stopColor={RED.lo} /></radialGradient><clipPath id={`m${u}`}><ellipse cx={0} cy={110} rx={170} ry={mh} /></clipPath></defs>
      <path d={`M200,-200 L${380 + tl},${-330 + tl} Q${420 + tl},-200 ${360 + tl},${-120 + tl} Z`} fill="#ffb03a" /><path d="M-90,-300 C-80,-380 -30,-400 0,-372 C30,-400 80,-380 90,-300 Z" fill="#ffb03a" /><path d="M-40,-310 q10,-40 0,-60 M40,-310 q-10,-40 0,-60" fill="none" stroke="#d98a1a" strokeWidth={6} />
      {[-1, 1].map(d => <path key={d} d={`M${d * 280},40 C${d * 400},${-40 + fl * d} ${d * 450},${80 + fl * d} ${d * 410},${170 + fl} C${d * 360},${150} ${d * 320},120 ${d * 280},110 Z`} fill="#ffb03a" />)}
      <path d={`M0,-320 C190,-320 330,-170 330,${10 + br} C330,220 200,330 0,330 C-200,330 -330,220 -330,${10 + br} C-330,-170 -190,-320 0,-320 Z`} fill={`url(#b${u})`} />
      <path d="M-200,200 C-120,300 120,300 200,200 C150,270 -150,270 -200,200 Z" fill={RED.belly} stroke="none" opacity={0.8} />
      {[0, 1, 2].map(i => <path key={i} d={`M${-120 + i * 120},-250 q20,30 0,60`} fill="none" stroke={RED.lo} strokeWidth={6} opacity={0.6} />)}
      {([-1, 1] as const).map(d => <g key={d}><ellipse cx={d * 200} cy={-90} rx={96} ry={100} fill="#fff" />{mood === 'happy' ? <path d={`M${d * 200 - 50},-80 q50,-56 100,0`} fill="none" strokeWidth={13} /> : <Eye x={d * 200} y={-90} r={78} side={d} mood={mood as Mood} look={look} blink={bl} iris="#2a6ad0" lid={RED.base} line={INK} />}</g>)}
      {cheek > 0 && [-1, 1].map(d => <ellipse key={d} cx={d * 250} cy={60} rx={40} ry={22} fill="#ff4a7a" opacity={0.5 * cheek} stroke="none" />)}
      <ellipse cx={0} cy={110} rx={196} ry={mh + 26} fill="#ff7a6a" />
      <ellipse cx={0} cy={110} rx={170} ry={mh} fill="#6a1030" />
      <g clipPath={`url(#m${u})`}><ellipse cx={0} cy={110 + mh * 0.5} rx={150} ry={mh * 0.7} fill="#9a1f3e" stroke="none" />{inner}</g>
      <ellipse cx={0} cy={110} rx={170} ry={mh} fill="none" />
    </g>
  );
};
// fish, side view facing left, about 900 long; gill = gill cover lift 0..1
const FishSide: React.FC<{x: number; y: number; s: number; f: number; gill?: number; mood?: Mood; look?: P; children?: React.ReactNode}> = ({x, y, s, f, gill = 0, mood = 'soft', look = [-0.6, 0], children}) => {
  const u = useId(), tw = Math.sin(f * 0.3) * 18;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
      <defs><linearGradient id={`s${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={RED.lo} /><stop offset="0.45" stopColor={RED.base} /><stop offset="1" stopColor={RED.belly} /></linearGradient></defs>
      <path d={`M330,0 L${470 + tw * 0.4},${-150 + tw} L${440 + tw * 0.4},0 L${470 + tw * 0.4},${150 + tw} Z`} fill="#ffb03a" />
      <path d="M-200,-150 L-120,-280 L-60,-170 L20,-300 L80,-170 L160,-260 L220,-140 Z" fill="#ffb03a" /><path d="M-60,150 L0,250 L80,150 Z M140,140 L200,230 L240,130 Z" fill="#ffb03a" />
      <path d="M-420,0 C-380,-140 -200,-200 0,-190 C200,-180 340,-100 360,0 C340,100 200,180 0,190 C-200,200 -380,140 -420,0 Z" fill={`url(#s${u})`} />
      {Array.from({length: 10}).map((_, i) => <path key={i} d={`M${-100 + i * 40},${-60 + (i % 2) * 40} q16,14 0,28`} fill="none" stroke={RED.lo} strokeWidth={5} opacity={0.5} />)}
      <path d="M-430,-10 L-470,-40 L-470,30 L-420,20 Z" fill="#ff7a6a" />
      <g transform={`rotate(${-gill * 18} -230 -120)`}><path d="M-230,-120 C-170,-60 -170,60 -230,120" fill="none" strokeWidth={10} /><path d="M-230,-120 C-170,-60 -170,60 -230,120 C-260,60 -260,-60 -230,-120 Z" fill={RED.base} /></g>
      {gill > 0.05 && <path d="M-228,-100 C-206,-40 -206,40 -228,100" stroke="#6a1030" strokeWidth={14 * gill} />}
      {children}
      <path d={`M-150,30 C-80,${40 + Math.sin(f * 0.3) * 10} -40,90 -110,120`} fill="#ffb03a" />
      <circle cx={-320} cy={-50} r={52} fill="#fff" /><Eye x={-320} y={-50} r={44} side={-1} mood={mood} look={look} iris="#2a6ad0" lid={RED.base} line={INK} />
    </g>
  );
};

const Tiny: React.FC<{x: number; y: number; s: number; f: number; c: string; flip?: boolean}> = ({x, y, s, f, c, flip}) => <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} stroke={INK} strokeWidth={6} strokeLinejoin="round"><path d={`M40,0 L${80 + Math.sin(f * 0.6) * 8},-30 L${80 + Math.sin(f * 0.6) * 8},30 Z`} fill={c} /><ellipse rx={50} ry={28} fill={c} /><circle cx={-26} cy={-6} r={9} fill="#fff" strokeWidth={4} /><circle cx={-28} cy={-6} r={4} fill={INK} stroke="none" /></g>;
const School: React.FC<{f: number; y?: number; dir?: 1 | -1; speed?: number; scare?: number}> = ({f, y = 820, dir = 1, speed = 3, scare = 0}) => <g>{[0, 1, 2, 3, 4].map(i => { const c = ['#ffd23d', '#7fe0ff', '#ffd23d', '#b4f06a', '#ff9ad0'][i], x = (((i * 260 + f * (speed + scare * 14) * dir) % 1500) + 1500) % 1500 - 210; return <Tiny key={i} x={x} y={y + (i % 3) * 70 + Math.sin(f * 0.1 + i) * 14} s={0.7} f={f + i * 3} c={c} flip={dir > 0} />; })}</g>;

// ---------- the sea ----------
const Sea: React.FC<{f: number; dx?: number; children?: React.ReactNode}> = ({f, dx = 0, children}) => {
  const u = useId(), wrap = (v: number) => ((((v - dx) % 1400) + 1400) % 1400) - 160;
  return (
    <g>
      <defs><linearGradient id={`w${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2fd0f0" /><stop offset="0.55" stopColor="#1f9fe0" /><stop offset="1" stopColor="#2a6fd0" /></linearGradient></defs>
      <rect width={1080} height={1920} fill={`url(#w${u})`} />
      <g opacity={0.25}>{[0, 1, 2, 3, 4].map(i => <path key={i} d={`M${120 + i * 220 + Math.sin(f * 0.02 + i) * 30},0 L${40 + i * 220},1920 L${200 + i * 220},1920 Z`} fill="#fff" />)}</g>
      {[[90, '#ff7ac8', 300], [300, '#ffb03a', 220], [800, '#9a5ae0', 280], [1000, '#ff7ac8', 200]].map(([x0, c, h], i) => <g key={i} transform={`translate(${wrap(x0 as number)} 1600)`}><path d={`M0,0 C-20,-${h} 40,-${h} 30,-${(h as number) * 0.6} M0,0 C40,-${(h as number) * 0.8} 90,-${(h as number) * 0.7} 70,-${(h as number) * 0.4} M0,0 C-60,-${(h as number) * 0.7} -90,-${(h as number) * 0.5} -60,-${(h as number) * 0.3}`} fill="none" stroke={c as string} strokeWidth={30} strokeLinecap="round" /></g>)}
      {[200, 520, 700, 960].map((x0, i) => <path key={i} d={`M${wrap(x0)},1640 q${30 + Math.sin(f * 0.08 + i) * 30},-120 0,-240 q${-30 - Math.sin(f * 0.08 + i) * 30},-120 0,-240`} fill="none" stroke="#2fb06a" strokeWidth={26} strokeLinecap="round" />)}
      <path d="M0,1600 Q540,1560 1080,1600 V1920 H0 Z" fill="#f0d08a" /><path d="M0,1600 Q540,1560 1080,1600" stroke={INK} strokeWidth={7} fill="none" />
      {Array.from({length: 14}).map((_, i) => { const p = ((f * 0.008 + random(`b${i}`)) % 1); return <circle key={i} cx={random(`x${i}`) * 1080 + Math.sin(f * 0.1 + i) * 10} cy={1700 - p * 1500} r={6 + random(`r${i}`) * 12} fill="#fff" fillOpacity={0.35} stroke="#fff" strokeWidth={3} />; })}
      {children}
    </g>
  );
};

// 1: front fish, mouth wide: the louse is already in there at frame 0
const ZkHook: React.FC<V> = ({f, sc}) => {
  const z1 = at(sc, 'ज़ुबान', 1, 53) - 4, kd = at(sc, 'कीड़ा', 1, 84) - 3;
  if (f < z1) return <Svg><Sea f={f}><School f={f} y={760} speed={2.5} /><Cam z={1 + 0.05 * f / z1} cy={1200}><FishFront x={540} y={1190} s={0.92} f={f} open={1} mood="scared" look={[0, 0.7]} inner={<Louse x={0} y={150} s={0.78} f={f} mood="sly" mouth="grin" look={[0, -0.5]} wave={1} />} /></Cam></Sea></Svg>;
  if (f < kd) {
    const q = f - z1, k = ip(q, [0, 8], [0.8, 1], back);
    return <Svg><Rays f={f * 1.4} a="#e0453f" b="#ff7a4a" cy={1150} /><Cam z={k} cy={1150}><FishFront x={540} y={1110} s={1.18} f={f} open={1} mood="scared" look={[0.2, 0.6]} inner={<g><Tongue x={0} y={120} s={0.75} f={f} k={0.0} /><Louse x={0} y={150} s={0.62} f={f} mood="soft" mouth="o" look={[0.6, -0.3]} /></g>} />
      <g transform="translate(540 1590)"><rect x={-330} y={-70} width={660} height={130} rx={30} fill="#fff" stroke={INK} strokeWidth={9} /><Txt x={0} y={30} s={78} fill="#e0303f">Zubaan Kahan?</Txt></g></Cam></Svg>;
  }
  const q = f - kd, k = ip(q, [0, 7], [0.7, 1], back);
  return <Svg><Rays f={f * 1.6} a="#3fae4a" b="#7fdc3c" cy={1200} /><Cam z={k} cy={1250} x={shake(q, 2, 18)}><Louse x={540} y={1240} s={2.2} f={f} mood="sly" mouth="laugh" look={[0, 0.3]} wave={1} /></Cam></Svg>;
};

// 2: side view: the baby louse sneaks along and slips in under the gill cover
const ZkGill: React.FC<V> = ({f, sc, dur}) => {
  const ch = at(sc, 'छोटा', 1, 20), gh = at(sc, 'घुसता', 1, 98), mag = ip(f, [ch - 3, ch + 6], [0, 1], back) * ip(f, [ch + 40, ch + 48], [1, 0]);
  const p = ip(f, [ch + 30, gh], [0, 1], io), lx = lerp(980, -245, p), ly = lerp(1300, 1150, p) + Math.sin(f * 0.4) * 14, gill = ip(f, [gh - 16, gh - 6, gh + 8, gh + 16], [0, 1, 1, 0]), inside = f > gh + 2;
  return <Svg><Sea f={f} dx={f * 4}><School f={f} y={700} dir={-1} speed={4} /><Cam z={1.02} cy={1150}>
    <FishSide x={600 + Math.sin(f * 0.05) * 20} y={1160 + Math.sin(f * 0.09) * 14} s={0.78} f={f} gill={gill} mood={inside ? 'scared' : 'soft'} look={inside ? [0, 0] : [0.9, 0.2]} />
    {!inside && <Louse x={600 + (lx - 620) * 0.78} y={ly + 10} s={0.36} f={f} r={-90 + Math.sin(f * 0.2) * 6} mood="sly" mouth="grin" walk={f * 0.6} />}
    {inside && f < gh + 20 && <Dust x={420} y={1160} k={(f - gh) / 18} s={0.5} />}
    {mag > 0.02 && <g transform={`translate(800 860) scale(${mag})`}><circle r={150} fill="#bff2ff" stroke={INK} strokeWidth={12} /><path d="M100,110 L190,210" stroke={INK} strokeWidth={30} strokeLinecap="round" /><Louse x={0} y={10} s={0.7} f={f} mood="sly" mouth="grin" r={-20} /></g>}
  </Cam></Sea></Svg>;
};

// 3: inside view: the louse grabs the tongue
const ZkGrab: React.FC<V> = ({f, sc}) => {
  const jk = at(sc, 'जकड़', 1, 42), k = ip(f, [0, jk], [0, 1], io), sq = ip(f, [jk - 2, jk + 4], [0, 1], back);
  return <Svg><Sea f={f}><Cam z={1.04} cy={1100} x={shake(f, jk, 16)} y={shake(f, jk, -10)}>
    <FishFront x={540} y={1190} s={1.0} f={f} tilt={shake(f, jk, 9, 24)} open={1} mood={f > jk ? 'scared' : 'soft'} look={[0, 0.8]} inner={<g><Tongue x={0} y={170} s={0.9} f={f} k={1} sq={sq * 0.4} /><Louse x={0} y={lerp(330, 150, k)} s={0.5} f={f} mood={f > jk ? 'angry' : 'sly'} mouth={f > jk ? 'laugh' : 'grin'} look={[0, -0.6]} walk={f < jk ? f * 0.7 : 0} /></g>} />
    <Star x={700} y={1330} k={(f - jk) / 14} s={0.45} />{f > jk && [-1, 1].map(d => <g key={d} transform={`translate(${540 + d * 330} ${820 - Math.abs(Math.sin((f - jk) * 0.3)) * 20}) rotate(${d * 14})`}><Txt x={0} y={0} s={110} fill="#fff" line={INK}>!</Txt></g>)}<School f={f} y={760} speed={3} scare={f > jk ? 1 : 0} />
  </Cam></Sea></Svg>;
};

// 4: the tongue withers, a clock ticks, poof
const ZkGone: React.FC<V> = ({f, sc}) => {
  const ga = at(sc, 'गायब', 1, 75), k = ip(f, [6, ga], [1, 0.25], in2), poof = f >= ga, sad = f > ga + 6;
  return <Svg><Sea f={f}><Cam z={1.02 + 0.16 * ip(f, [0, ga], [0, 1], io) - 0.1 * ip(f, [ga, ga + 20], [0, 1], io)} cy={1330}>
    <FishFront x={540} y={1190} s={1.0} f={f} open={1} mood={sad ? 'scared' : 'soft'} look={[0, 0.8]} inner={<g>{!poof && <Tongue x={0} y={170} s={0.9} f={f} k={k} />}<Louse x={0} y={poof ? 170 : 150} s={0.5} f={f} mood={poof ? 'happy' : 'sly'} mouth={poof ? 'laugh' : 'grin'} look={[0, -0.6]} /></g>} />
    <Dust x={540} y={1360} k={(f - ga) / 18} s={0.45} />
    <g transform={`translate(890 ${1610 + Math.sin(f * 0.2) * 6})`}><circle r={90} fill="#fff" stroke={INK} strokeWidth={10} /><path d={`M0,0 L${Math.sin(f * 0.25) * 60},${-Math.cos(f * 0.25) * 60}`} stroke={INK} strokeWidth={10} strokeLinecap="round" /><path d={`M0,0 L${Math.sin(f * 0.02) * 40},${-Math.cos(f * 0.02) * 40}`} stroke="#e0303f" strokeWidth={10} strokeLinecap="round" /><circle r={10} fill={INK} /></g>
  </Cam></Sea></Svg>;
};

// 5: the louse is the tongue now (crown); a shrimp swims in, gulp, crunch
const Shrimp: React.FC<{x: number; y: number; s: number; f: number}> = ({x, y, s, f}) => <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round"><path d="M-60,0 C-60,-50 40,-60 70,-10 C80,20 50,40 30,30 C10,20 -20,40 -40,30 Z" fill="#ff9a7a" />{[0, 1, 2].map(i => <path key={i} d={`M${-30 + i * 30},${-40 + i * 4} q6,20 -4,40`} fill="none" />)}<path d={`M-60,0 q-40,-10 -60,${-30 + Math.sin(f * 0.5) * 10} M-60,0 q-50,10 -70,${Math.sin(f * 0.5 + 1) * 10}`} fill="none" /><circle cx={50} cy={-16} r={7} fill={INK} /></g>;
const ZkTongue: React.FC<V> = ({f, sc}) => {
  const bn = at(sc, 'बनकर', 1, 70), kh = at(sc, 'खाना', 1, 140), cut = at(sc, 'मछली', 1, 110) - 4;
  if (f < cut) {
    const k = ip(f, [bn - 4, bn + 5], [0, 1], back);
    return <Svg><Rays f={f} a="#7b2fd0" b="#9a4bea" cy={1150} /><Cam z={1.02 + 0.04 * k} cy={1100}><FishFront x={540} y={1190} s={1.0} f={f} open={1} mood="soft" look={[0, 0.8]} inner={<Louse x={0} y={lerp(180, 150, k)} s={0.5 + 0.06 * k} f={f} mood="happy" mouth="laugh" crown={k > 0.3} wave={k} />} />
      {k > 0 && <g transform={`translate(540 1640) scale(${k})`}><rect x={-300} y={-70} width={600} height={130} rx={30} fill="#fff" stroke={INK} strokeWidth={9} /><Txt x={0} y={30} s={78} fill="#7b2fd0">Keeda = Zubaan</Txt></g>}</Cam></Svg>;
  }
  const q = f - cut, chase = ip(q, [0, kh - cut], [0, 1], io), fx = lerp(330, 560, chase), sx = lerp(1150, fx + 20, ip(q, [0, kh - cut], [0, 1], out3)), eaten = f > kh + 2, open = eaten ? 0.25 + 0.75 * Math.max(0, Math.sin((f - kh) * 0.5)) : 1;
  return <Svg><Sea f={f}><Cam z={1.02} cy={1150}>
    <FishFront x={eaten ? 560 : fx} y={1190} s={0.98} f={f} tilt={eaten ? 0 : 6} open={open} mood={eaten ? 'happy' : 'soft'} cheek={eaten ? 1 : 0} look={[0.8, 0.3]} inner={<Louse x={0} y={150} s={0.62} f={f} mood="happy" mouth="laugh" crown />} />
    {!eaten && <Shrimp x={sx} y={1330 + Math.sin(f * 0.3) * 20} s={1.0} f={f} />}
    {eaten && Array.from({length: 6}).map((_, i) => { const p = ((f - kh) * 0.04 + i / 6) % 1; return <circle key={i} cx={540 + (i - 2.5) * 50} cy={1150 - p * 300} r={10 + i % 3 * 4} fill="#fff" fillOpacity={0.4} stroke="#fff" strokeWidth={3} opacity={1 - p} />; })}
    {eaten && <g transform={`translate(840 ${760 + Math.sin(f * 0.3) * 8})`}><rect x={-160} y={-62} width={320} height={110} rx={30} fill="#fff" stroke={INK} strokeWidth={9} /><Txt x={0} y={24} s={70} fill="#e0303f">Yummy!</Txt></g>}
  </Cam></Sea></Svg>;
};

// 6: the question, as two pictures
const Panel: React.FC<{y: number; k: number; c: string; hot: boolean; t: string; f: number; children: React.ReactNode}> = ({y, k, c, hot, t, f, children}) => (
  <g transform={`translate(540 ${y}) scale(${k * (hot ? 1.03 + Math.sin(f * 0.5) * 0.012 : 0.97)})`}><rect x={-450} y={-190} width={900} height={380} rx={46} fill={c} stroke={hot ? '#ffe23d' : INK} strokeWidth={16} />{children}
    <Txt x={180} y={30} s={76} fill="#fff" line={INK} lw={0.2}>{t}</Txt></g>
);
const ZkAsk: React.FC<V> = ({f, sc}) => {
  const a = at(sc, 'खाओगे', 1, 80), b = at(sc, 'भागोगे', 1, 115), ka = ip(f, [0, 10], [0, 1], back), kb = ip(f, [5, 15], [0, 1], back), on = f >= b - 3 ? 2 : f >= a - 3 ? 1 : 0, run = Math.sin(f * 0.6);
  return <Svg><Sea f={f}>
    <Panel f={f} y={840} k={ka} c="#ff8a3a" hot={on === 1} t="KHAOGE?"><g transform="translate(-230 40)" stroke={INK} strokeWidth={8}><ellipse rx={190} ry={70} fill="#fff" /><ellipse rx={150} ry={50} fill="#eef4ff" /><g transform="translate(0 -20) scale(0.32)"><FishSide x={0} y={0} s={1} f={0} /></g></g></Panel>
    <Panel f={f} y={1260} k={kb} c="#1f8fe0" hot={on === 2} t="BHAGOGE?"><g transform={`translate(-230 ${170 - Math.abs(run) * 14})`}><Human x={0} y={0} s={0.42} f={f} kind="boy" mood="scared" mouth="shock" look={[-0.8, 0]} lh={[-190, -560 + run * 60]} rh={[190, -560 - run * 60]} lb={40} rb={-40} /></g>{[0, 1, 2].map(i => <path key={i} d={`M${-400 + ((f * 9 + i * 40) % 60)},${-60 + i * 50} h${-30 - i * 8}`} stroke="#fff" strokeWidth={12} strokeLinecap="round" />)}</Panel>
    <g transform={`translate(540 ${1590 + Math.sin(f * 0.35) * 14})`}><path d="M-34,-60 H34 V0 H78 L0,84 L-78,0 H-34 Z" fill="#ffe23d" stroke={INK} strokeWidth={12} strokeLinejoin="round" /></g>
  </Sea></Svg>;
};
export const ZUBAAN_VISUALS: Record<string, React.FC<V>> = {zk_hook: ZkHook, zk_gill: ZkGill, zk_grab: ZkGrab, zk_gone: ZkGone, zk_tongue: ZkTongue, zk_ask: ZkAsk};
