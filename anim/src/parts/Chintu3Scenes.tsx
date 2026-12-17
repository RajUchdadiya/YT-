import React from 'react';
import {AbsoluteFill, interpolate, random, spring, Easing} from 'remotion';
import {TITLE_FONT, GOLD} from './Text';
import {Chintu, Frame, Txt, Forest, FgGrass, Holo, LevelUp, Orbs, Burst, HpBar, CYAN} from './ChintuScenes';
import {Scene} from '../types';

// "Reborn As A Kamzor Chooha", Episode 3 (Hindi channel, 2026-12-17). Enemy: an electric eel (real: up to 860 V,
// de Santana et al. 2019; leaps out of the water to shock a threat, Catania PNAS 2016). Chintu's arm is still broken
// (Ep 2). First shock: frizzed fur, soot, HP 3%. The water is death and the eel even jumps. Chintu uses Ep 2's power
// (Deewar Pe Chalna), runs up the cliff and hangs under a ledge; the eel's leap misses and it lands on dry sand. It
// wriggles back into the river unharmed. Power 3: 860 Volt Bijli. Cartoon damage only: soot, frizz, HP bar.
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const RED = '#ff4a3a', ZAP = '#fff36a', ZAP2 = '#9ff6ff';
const EEL = '#3d4a3a', EEL_D = '#263026', EEL_BELLY = '#e8a23e', EEL_RIM = '#b9e7a0';
const WATER_Y = 1250;

// ---------------------------------------------------------------- river bank: cliff + ledge on the left, sand, river right
const River: React.FC<{t: number; ledge?: boolean; glowWater?: number}> = ({t, ledge = true, glowWater = 0}) => (
  <g>
    {/* cliff */}
    <path d="M0,620 L150,600 C210,640 230,900 250,1100 L270,1400 L0,1400 Z" fill="#6e5844" />
    <path d="M150,600 C210,640 230,900 250,1100 L270,1400" stroke="#ffd79a" strokeWidth={9} fill="none" opacity={0.55} />
    {[[60, 760], [120, 980], [70, 1180], [180, 860]].map(([x, y], i) => <path key={i} d={`M${x},${y} l40,30 l-20,40`} stroke="#4d3c2c" strokeWidth={6} fill="none" />)}
    {/* overhang ledge */}
    {ledge && <g>
      <path d="M0,640 L430,660 C470,672 470,720 430,740 L180,770 L0,760 Z" fill="#7d6650" />
      <path d="M0,640 L430,660 C470,672 470,700 456,712" stroke="#ffd79a" strokeWidth={8} fill="none" opacity={0.65} />
      <path d="M40,760 L180,770 L430,740" stroke="#3e2f22" strokeWidth={8} fill="none" opacity={0.6} />
      {[90, 200, 320].map((x, i) => <path key={i} d={`M${x},${752 - i * 6} C${x + 8},${800} ${x - 6},${830} ${x + 4},${860 + i * 20}`} stroke="#3e6a20" strokeWidth={7} fill="none" />)}
    </g>}
    {/* sand bank sloping into the river */}
    <path d={`M0,1395 L520,1395 C600,1380 640,${WATER_Y + 40} 700,${WATER_Y + 10} L1080,${WATER_Y + 10} L1080,1920 L0,1920 Z`} fill="#d9b97e" />
    {/* river */}
    <path d={`M560,${WATER_Y} C620,${WATER_Y + 60} 600,1500 520,1920 L1080,1920 L1080,${WATER_Y} Z`} fill="#1f5f6e" />
    <path d={`M560,${WATER_Y} L1080,${WATER_Y}`} stroke="#bff3ff" strokeWidth={6} opacity={0.6} />
    {Array.from({length: 7}).map((_, i) => {
      const y = WATER_Y + 40 + i * 70, x = 640 + ((t * (2 + i % 3) + i * 90) % 380);
      return <path key={i} d={`M${x},${y} q30,-10 60,0`} stroke="#8fe3f2" strokeWidth={5} fill="none" opacity={0.45} />;
    })}
    {glowWater > 0 && <rect x={560} y={WATER_Y} width={520} height={700} fill={ZAP2} opacity={0.18 * glowWater * (0.6 + 0.4 * Math.sin(t * 1.9))} />}
  </g>
);

// zig-zag lightning bolt between two points, re-jittered every 2 frames
const Bolt: React.FC<{x1: number; y1: number; x2: number; y2: number; f: number; seed: string; w?: number; c?: string}> = ({x1, y1, x2, y2, f, seed, w = 10, c = ZAP}) => {
  const k = Math.floor(f / 2), n = 7;
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
  const pts = Array.from({length: n + 1}).map((_, i) => {
    const s = i / n, j = (i === 0 || i === n) ? 0 : (random(`${seed}${k}${i}`) - 0.5) * len * 0.22;
    return `${x1 + dx * s + nx * j},${y1 + dy * s + ny * j}`;
  });
  const d = `M${pts.join(' L')}`;
  return <g><path d={d} stroke={c} strokeWidth={w * 2.6} fill="none" opacity={0.3} strokeLinejoin="round" /><path d={d} stroke="#fff" strokeWidth={w} fill="none" strokeLinejoin="round" strokeLinecap="round" /></g>;
};

// eel body points from tail (0) to head (1): along a direction with a travelling side wave
type P = [number, number];
const curve = (x0: number, y0: number, len: number, ang: number, wave: number, t: number, bend = 0): P[] =>
  Array.from({length: 34}).map((_, i) => {
    const s = i / 33, a = ang + bend * (s - 0.5);
    const ux = Math.cos(a), uy = Math.sin(a);
    const side = Math.sin(s * Math.PI * 2.2 - t * 0.25) * wave * (1 - s * 0.6);
    return [x0 + ux * len * s - uy * side, y0 + uy * len * s + ux * side];
  });

// ELECTRIC EEL drawn along pts (tail -> head). charge: blue glow + crackles; open: mouth; dazed: stars.
const Eel: React.FC<{pts: P[]; t: number; charge?: number; open?: number; dazed?: number; r?: number; clip?: number}> = ({pts: all, t, charge = 0, open = 0, dazed = 0, r = 58, clip = 99999}) => {
  const pts = all.filter(([, y]) => y < clip);
  if (pts.length < 4) return null;
  const n = pts.length, [hx, hy] = pts[n - 1], [px, py] = pts[n - 3];
  const ang = Math.atan2(hy - py, hx - px) * 180 / Math.PI;
  const flip = Math.abs(ang) > 90 ? -1 : 1;
  const rad = (i: number) => r * (0.32 + 0.68 * Math.min(1, (i / (n - 1)) * 1.6));
  return (
    <g>
      {charge > 0 && pts.map(([x, y], i) => i % 3 === 0 && <circle key={`g${i}`} cx={x} cy={y} r={rad(i) * 2.1} fill={ZAP2} opacity={0.12 * charge} />)}
      {/* fin along the underside */}
      {pts.map(([x, y], i) => i > 3 && i < n - 4 && <circle key={`f${i}`} cx={x} cy={y + rad(i) * 0.75 + Math.sin(t * 0.8 + i) * 6} r={rad(i) * 0.42} fill="#6d5a3a" />)}
      {pts.map(([x, y], i) => <circle key={`b${i}`} cx={x} cy={y} r={rad(i)} fill={EEL} />)}
      {pts.map(([x, y], i) => i > 2 && <circle key={`y${i}`} cx={x} cy={y + rad(i) * 0.45} r={rad(i) * 0.55} fill={EEL_BELLY} opacity={0.85} />)}
      {pts.map(([x, y], i) => i % 2 === 0 && <circle key={`r${i}`} cx={x - rad(i) * 0.35} cy={y - rad(i) * 0.55} r={rad(i) * 0.22} fill={EEL_RIM} opacity={0.5} />)}
      {/* head */}
      <g transform={`translate(${hx} ${hy}) rotate(${ang}) scale(1 ${flip})`}>
        <ellipse cx={30} cy={0} rx={r * 1.45} ry={r * 1.05} fill={EEL} />
        <ellipse cx={34} cy={r * 0.45} rx={r * 1.2} ry={r * 0.5} fill={EEL_BELLY} />
        <path d={`M${r * 1.3},${-r * 0.3} C${r * 1.5},${-r * 0.7} ${r * 0.3},${-r * 1.1} ${-r * 0.4},${-r * 0.8}`} stroke={EEL_RIM} strokeWidth={6} fill="none" opacity={0.7} />
        <path d={`M${r * 1.55},${r * 0.15} L${r * 0.4},${r * (0.25 + open * 0.5)}`} stroke={EEL_D} strokeWidth={8} strokeLinecap="round" />
        {open > 0.1 && <path d={`M${r * 1.5},${r * 0.12} L${r * 0.5},${r * 0.2} L${r * 0.5},${r * (0.25 + open * 0.5)} Z`} fill="#5a1a1a" />}
        <circle cx={r * 0.95} cy={-r * 0.32} r={r * 0.24} fill="#f2e86a" stroke={EEL_D} strokeWidth={4} />
        <circle cx={r * 1.0} cy={-r * 0.32} r={r * 0.12} fill="#111" />
        <path d={`M${r * 0.6},${-r * 0.62} L${r * 1.25},${-r * 0.48}`} stroke={EEL_D} strokeWidth={9} strokeLinecap="round" />
      </g>
      {charge > 0 && [0, 1, 2, 3, 4].map(i => {
        const a = pts[(i * 7 + 4) % n], b = pts[(i * 7 + 8) % n];
        const off = (random(`eo${i}${Math.floor(t / 2)}`) - 0.5) * 140;
        return (Math.floor(t / 2) + i) % 3 !== 0 && <Bolt key={`z${i}`} x1={a[0]} y1={a[1]} x2={b[0] + off} y2={b[1] - Math.abs(off)} f={t} seed={`ec${i}`} w={5 * charge} c={i % 2 ? ZAP : ZAP2} />;
      })}
      {dazed > 0 && [0, 1, 2].map(i => {
        const aa = t * 0.2 + i * 2.1;
        return <path key={`d${i}`} d="M0,-14 L4,-4 L14,-4 L6,3 L9,13 L0,7 L-9,13 L-6,3 L-14,-4 L-4,-4 Z" transform={`translate(${hx + Math.cos(aa) * 110} ${hy - 120 + Math.sin(aa) * 26}) scale(2)`} fill={GOLD} opacity={dazed} />;
      })}
    </g>
  );
};
// splash ring + drops where something breaks the water
const Splash: React.FC<{x: number; k: number}> = ({x, k}) => k <= 0 || k >= 1 ? null : (
  <g opacity={1 - k}>
    <ellipse cx={x} cy={WATER_Y + 10} rx={80 + k * 160} ry={20 + k * 30} fill="none" stroke="#dff8ff" strokeWidth={8} />
    {Array.from({length: 10}).map((_, i) => {
      const a = Math.PI * (0.1 + 0.8 * (i / 9));
      return <circle key={i} cx={x - Math.cos(a) * 200 * k} cy={WATER_Y - Math.sin(a) * 260 * k + 260 * k * k} r={14} fill="#dff8ff" />;
    })}
  </g>
);
const Tag: React.FC<{x: number; y: number; w: number; text: string; c?: string; size?: number}> = ({x, y, w, text, c = RED, size = 44}) => (
  <g>
    <rect x={x - w / 2} y={y - 50} width={w} height={70} rx={14} fill="rgba(30,0,0,0.78)" stroke={c} strokeWidth={5} />
    <Txt x={x} y={y} text={text} size={size} color={c} font={TITLE_FONT} stroke="#200000" sw={8} />
  </g>
);
const BoltIcon: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M10,-46 L-24,6 L-2,6 L-12,46 L26,-8 L4,-8 Z" fill={ZAP} stroke="#5a3a00" strokeWidth={5} strokeLinejoin="round" />
);

// ================================================================ SCENES
// 1. HOOK: a huge electric eel rears out of the river crackling with lightning; hurt Chintu (sling, plaster) on the sand.
const Ep3Hook: React.FC<V> = ({f}) => {
  const pts = curve(900, WATER_Y + 90, 700, -Math.PI / 2 - 0.12, 46, f, -0.75);
  return (
    <AbsoluteFill>
      <Forest t={f + 60} mood="gold" />
      <Frame>
        <River t={f} ledge={false} glowWater={1} />
        <Eel pts={pts} t={f} charge={1} r={66} open={0.5 + 0.4 * Math.abs(Math.sin(f * 0.3))} />
        {(Math.floor(f / 3) % 2) === 0 && <Bolt x1={pts[33][0] - 40} y1={pts[33][1] + 40} x2={470} y2={1240} f={f} seed="hk" w={8} />}
        <g transform="translate(300 1435) scale(1.1)"><Chintu t={f} expr="scared" sling bandage sweat={1} shake={0.3} /></g>
        <HpBar x={295} y={880} w={240} v={0.1} label="HP 10%" />
      </Frame>
      <FgGrass t={f} />
    </AbsoluteFill>
  );
};

// 2. ZAP: a bolt hits Chintu: white flashes, skeleton-free cartoon shock (frizz + soot), HP 10% -> 3%.
const Ep3Zap: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const hit = p > 0.18 && p < 0.55;
  const after = interpolate(p, [0.3, 0.55], [0, 1], clamp);
  const hp = interpolate(p, [0.2, 0.5], [0.1, 0.03], clamp);
  const flash = hit && (f % 4 < 2) ? 0.55 : 0;
  const pts = curve(860, WATER_Y + 80, 600, -Math.PI / 2 - 0.25, 40, f, -0.8);
  const sh = hit ? 12 : 0;
  return (
    <AbsoluteFill style={{transform: `translate(${Math.sin(f * 3) * sh}px, ${Math.cos(f * 2.7) * sh}px)`}}>
      <Forest t={f + 120} mood="gold" />
      <Frame>
        <River t={f} ledge={false} glowWater={1} />
        <Eel pts={pts} t={f} charge={1} open={hit ? 0.9 : 0.4} />
        {hit && [0, 1, 2].map(i => <Bolt key={i} x1={pts[33][0] - 50} y1={pts[33][1] + 30} x2={330 + (i - 1) * 50} y2={1150 + i * 60} f={f + i} seed={`zp${i}`} w={9} c={i === 1 ? ZAP2 : ZAP} />)}
        <g transform="translate(330 1435) scale(1.25)"><Chintu t={f} expr={p < 0.18 ? 'scared' : 'ouch'} sling bandage frizz={after} soot={after} shake={hit ? 1.4 : after * 0.3} /></g>
        {hit && <Txt x={620} y={1060} text="ZZZAP!" size={104} color={ZAP} font={TITLE_FONT} stroke="#3a2a00" sw={14} />}
        <HpBar x={200} y={700} w={680} v={hp} label={`Chintu HP ${Math.round(hp * 100)}%`} />
        {p > 0.55 && (Math.floor(f / 4) % 2 === 0) && <rect x={196} y={696} width={688} height={42} rx={21} fill="none" stroke={RED} strokeWidth={6} />}
      </Frame>
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
      <FgGrass t={f} />
    </AbsoluteFill>
  );
};

// 3. IT JUMPS: the eel leaps out of the river in an arc and dives back; fact card (real behaviour).
const Ep3LeapFact: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const j = interpolate(p, [0.05, 0.6], [-0.1, 1.45], clamp);
  const arc = (q: number): P => [980 - q * 420, WATER_Y + 80 - Math.sin(Math.max(0, Math.min(1, q)) * Math.PI) * 380 + Math.max(0, q - 1) * 300 - Math.min(0, q) * 300];
  const pts: P[] = Array.from({length: 34}).map((_, i) => arc(j - (1 - i / 33) * 0.55));
  return (
    <AbsoluteFill>
      <Forest t={f + 180} mood="gold" />
      <Frame>
        <River t={f} glowWater={0.6} />
        <Splash x={940} k={interpolate(p, [0.05, 0.3], [0, 1], clamp)} />
        <Splash x={600} k={interpolate(p, [0.55, 0.85], [0, 1], clamp)} />
        <Eel pts={pts} t={f} charge={0.8} open={0.6} r={50} clip={WATER_Y + 20} />
        <g transform="translate(330 1435) scale(1.15)"><Chintu t={f} expr="scared" sling bandage frizz={1} soot={0.5} sweat={1} /></g>
        <Holo x={190} y={620} w={700} h={210} f={f} at={Math.round(dur * 0.2)} color={GOLD}>
          <Txt x={350} y={64} text="Asli Jungle Ka Sach" size={50} color={GOLD} font={TITLE_FONT} stroke="#2a1a00" sw={8} />
          <Txt x={350} y={126} text="Electric Eel Paani Se" size={48} color="#fff" stroke="#2a1a00" sw={6} />
          <Txt x={350} y={182} text="Uchhal Kar Jhatka Deti Hai" size={46} color={CYAN} stroke="#002a3a" sw={6} />
        </Holo>
      </Frame>
      <FgGrass t={f} />
    </AbsoluteFill>
  );
};

// 4. WALL RUN: Chintu uses Ep 2's power, sprints up the cliff on glowing paws and hangs upside down under the ledge.
const Ep3Climb: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const up = interpolate(p, [0.05, 0.55], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const hang = p > 0.6;
  const pts = curve(1000, WATER_Y + 120, 380, -Math.PI / 2 - 0.4, 30, f, -0.6);
  return (
    <AbsoluteFill>
      <Forest t={f + 240} mood="gold" />
      <Frame>
        <River t={f} glowWater={0.6} />
        <Eel pts={pts} t={f} charge={0.7} open={0.3} r={48} />
        {!hang && <g transform={`translate(${250 - up * 20} ${1300 - up * 480}) rotate(90) scale(0.9)`}>
          <Chintu t={f * 3} expr="brave" sling bandage frizz={1} soot={0.4} glow={0.8} gc={GOLD} />
        </g>}
        {!hang && Array.from({length: 5}).map((_, i) => <circle key={i} cx={238} cy={1300 - up * 480 + 60 + i * 80} r={16 - i * 2} fill={GOLD} opacity={0.6 - i * 0.1} />)}
        {hang && <g transform={`translate(330 772) rotate(180) scale(0.85)`}>
          <Chintu t={f} expr="brave" sling bandage frizz={1} soot={0.4} glow={0.6} gc={GOLD} eyes={0.5} />
        </g>}
        {hang && [250, 410].map((x, i) => <circle key={i} cx={x} cy={765} r={22} fill={GOLD} opacity={0.5 + 0.3 * Math.sin(f * 0.4 + i)} />)}
        {p > 0.62 && <Txt x={680} y={940} text="Pakdo To Jaanu!" size={60} color="#fff" font={TITLE_FONT} stroke="#2a1a00" sw={10} />}
      </Frame>
      <FgGrass t={f} />
    </AbsoluteFill>
  );
};

// 5. MISS: the eel leaps at the ledge, misses (Chintu hangs out of reach) and flops onto the dry sand: dazed.
const Ep3Miss: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const j = interpolate(p, [0.0, 0.42], [0, 1], {...clamp, easing: Easing.out(Easing.quad)});
  const land = interpolate(p, [0.42, 0.55], [0, 1], clamp);
  let pts: P[];
  if (land <= 0) {
    const hx = 900 - j * 420, hy = WATER_Y - Math.sin(j * Math.PI * 0.62) * 420;
    pts = curve(hx + 380, hy + 260 - j * 150, 480, Math.PI + 0.55 - j * 0.9, 34, f, 0.3);
  } else {
    pts = curve(820, 1370, 520, Math.PI + 0.06, 24 + 20 * Math.sin(f * 0.6), f, 0.15);
  }
  return (
    <AbsoluteFill style={{transform: `translateY(${land > 0 && land < 1 ? Math.sin(f * 4) * 12 : 0}px)`}}>
      <Forest t={f + 300} mood="gold" />
      <Frame>
        <River t={f} />
        <Splash x={880} k={interpolate(p, [0, 0.3], [0, 1], clamp)} />
        <g transform="translate(330 772) rotate(180) scale(0.85)"><Chintu t={f} expr={land > 0 ? 'happy' : 'scared'} sling bandage frizz={1} soot={0.4} glow={0.4} gc={GOLD} /></g>
        <Eel pts={pts} t={f} charge={land > 0 ? 0.15 : 0.9} open={land > 0 ? 0.2 : 0.9} dazed={land} r={50} />
        {land > 0 && Array.from({length: 10}).map((_, i) => (
          <circle key={i} cx={480 + (random(`sd${i}`) - 0.5) * 420 * land} cy={1400 - random(`sv${i}`) * 110 * land} r={18 + random(`sw${i}`) * 18} fill="#ecd6a0" opacity={0.7 * (1 - land * 0.6)} />
        ))}
        {p > 0.3 && p < 0.48 && <Txt x={680} y={960} text="MISS!" size={100} color="#ffffff" font={TITLE_FONT} stroke="#3a0a00" sw={14} />}
        {land > 0 && <Tag x={680} y={960} w={440} text="Ret Pe Phasi!" c={GOLD} size={46} />}
      </Frame>
      <FgGrass t={f} />
    </AbsoluteFill>
  );
};

// 6. LEVEL UP: the eel wriggles back into the river unharmed; orbs flow into Chintu, he crackles: 860 Volt Bijli.
const Ep3Level: React.FC<V> = ({f, dur, fps}) => {
  const lvl = Math.round(dur * 0.2);
  const back = interpolate(f / Math.max(1, dur), [0.05, 0.6], [0, 1], clamp);
  const pts = curve(560 + back * 420, 1360 - back * 40, 480, Math.PI + 0.1, 30, f * 2, 0.1);
  return (
    <AbsoluteFill>
      <Forest t={f + 360} mood="gold" />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 30% 62%, rgba(180,240,255,0.4) 0%, rgba(0,0,0,0) 55%)', mixBlendMode: 'screen'}} />
      <Frame>
        <River t={f} ledge={false} />
        {back < 1 && <Eel pts={pts} t={f} r={46} />}
        <Splash x={820} k={interpolate(back, [0.6, 1], [0, 1], clamp)} />
        <Orbs f={f} at={4} x1={760} y1={1300} x2={330} y2={1180} n={16} c={ZAP2} />
        <g transform="translate(330 1440) scale(1.1)"><Chintu t={f} expr="brave" glow={1} gc={ZAP2} eyes={1} sling bandage frizz={0.6} spark={interpolate(f, [lvl, lvl + 10], [0, 1], clamp)} /></g>
        <LevelUp f={f} at={lvl} y={680} fps={fps} />
        <Holo x={195} y={760} w={690} h={160} f={f} at={lvl + 12} color={GOLD}>
          <Txt x={345} y={58} text="NEW POWER UNLOCKED" size={48} color={GOLD} font={TITLE_FONT} stroke="#2a1a00" sw={8} />
          <BoltIcon x={140} y={112} />
          <Txt x={380} y={130} text="860 Volt Bijli" size={58} color="#fff" stroke="#2a1a00" sw={6} />
        </Holo>
      </Frame>
      <FgGrass t={f} />
    </AbsoluteFill>
  );
};

// 7. NEXT: dusk; broken arm but sparks in the good paw; the next enemy shimmers in and out (a chameleon, "???"). Loops.
const Chameleon: React.FC<{f: number}> = ({f}) => {
  const vis = 0.25 + 0.75 * Math.abs(Math.sin(f * 0.09));
  return (
    <g opacity={vis}>
      <path d="M-120,10 C-120,-60 -30,-90 40,-70 C90,-56 120,-20 116,16 C80,40 -80,46 -120,10 Z" fill="#3fae5a" stroke={CYAN} strokeWidth={4} />
      <path d="M-100,-40 L-60,-84 L-20,-66 L20,-90 L50,-66" stroke="#2a7a3a" strokeWidth={8} fill="none" />
      <path d="M116,16 C160,0 170,-50 140,-60 C118,-66 110,-40 128,-34" stroke="#3fae5a" strokeWidth={14} fill="none" strokeLinecap="round" />
      <circle cx={-82} cy={-14} r={22} fill="#8ae07a" stroke="#1e5a2a" strokeWidth={5} />
      <circle cx={-86} cy={-14} r={8} fill="#111" />
      <path d="M-60,40 L-70,76 M30,40 L36,76" stroke="#2a7a3a" strokeWidth={12} strokeLinecap="round" />
    </g>
  );
};
const Ep3Next: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  return (
    <AbsoluteFill>
      <Forest t={f + 420} mood="dusk" />
      <Frame>
        <River t={f} ledge={false} />
        <g transform="translate(330 1440) scale(1.25)"><Chintu t={f} expr={p < 0.35 ? 'ouch' : 'brave'} sling bandage frizz={0.5} spark={1} eyes={p < 0.35 ? 0 : 0.8} gc={ZAP2} glow={0.4} /></g>
        <Tag x={700} y={1170} w={360} text="HAATH: TOOTA" c={RED} />
        <Tag x={700} y={1260} w={360} text="BIJLI: ON" c={ZAP} />
        <Holo x={190} y={630} w={700} h={230} f={f} at={Math.round(dur * 0.35)}>
          <Txt x={350} y={64} text="AGLA LEVEL" size={56} color={CYAN} font={TITLE_FONT} stroke="#002a3a" sw={10} />
          <g transform="translate(190 150) scale(0.75)"><Chameleon f={f} /></g>
          <Txt x={500} y={140} text="Gaayab" size={48} color="#fff" stroke="#002a3a" sw={6} />
          <Txt x={500} y={196} text="Hone Wala ???" size={44} color={CYAN} stroke="#002a3a" sw={6} />
        </Holo>
      </Frame>
      <FgGrass t={f} />
    </AbsoluteFill>
  );
};

export const CHINTU3_VISUALS: Record<string, React.FC<V>> = {
  c3_hook: Ep3Hook, c3_zap: Ep3Zap, c3_leapfact: Ep3LeapFact, c3_climb: Ep3Climb, c3_miss: Ep3Miss, c3_level: Ep3Level, c3_next: Ep3Next,
};
