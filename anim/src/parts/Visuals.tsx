import React from 'react';
import {AbsoluteFill, interpolate, random, spring, Easing} from 'remotion';
import {Animal, Kind} from './Animal';
import {Sky, Acacia, Particles, Dust, MOODS, HORIZON} from './Scenery';
import {FONT, TITLE_FONT, CREAM, GOLD, TEAL} from './Text';
import {Scene} from '../types';
import {PENGUIN_VISUALS} from './PenguinScenes';
import {DOG_VISUALS} from './DogScenes';
import {BUTTERFLY_VISUALS} from './ButterflyScenes';
import {OCTOPUS_VISUALS} from './OctopusScenes';
import {FROG_VISUALS} from './FrogScenes';
import {FALCON_VISUALS} from './FalconScenes';
import {SHRIMP_VISUALS} from './ShrimpScenes';
import {EAGLE_VISUALS} from './EagleScenes';
import {PURPLE_FROG_VISUALS} from './PurpleFrogScenes';
import {ALLIGATOR_VISUALS} from './AlligatorScenes';
import {HORNBILL_VISUALS} from './HornbillScenes';
import {BADGER_VISUALS} from './BadgerScenes';
import {CROW_VISUALS} from './CrowScenes';
import {OPOSSUM_VISUALS} from './OpossumScenes';
import {CAMEL_VISUALS} from './CamelScenes';
import {TIGER_VISUALS} from './TigerScenes';
import {BEAR_VISUALS} from './BearScenes';
import {GECKO_VISUALS} from './GeckoScenes';
import {OWL_VISUALS} from './OwlScenes';
import {NAAGIN_VISUALS} from './NaaginScenes';
import {EMPEROR_VISUALS} from './EmperorScenes';
import {LION_VISUALS} from './LionScenes';
import {MACHLI_VISUALS} from './MachliScenes';
import {CHINTU_VISUALS} from './ChintuScenes';
import {CHINTU2_VISUALS} from './Chintu2Scenes';
import {CHINTU3_VISUALS} from './Chintu3Scenes';
import {ZOMBIE_VISUALS} from './ZombieAnim';
import {RACCOON_VISUALS} from './RaccoonScenes';
import {KUTTA_VISUALS} from './KuttaScenes';
import {ZUBAAN_VISUALS} from './ZubaanScenes';
import {MACHHAR_VISUALS} from './MachharScenes';
import {CHHIPKALI_VISUALS} from './ChhipkaliScenes';
import {INKY_VISUALS} from './InkyScenes';
import {BUSDOG_VISUALS} from './BusDogScenes';
import {CHRISTIAN_VISUALS} from './ChristianScenes';
import {HANK_VISUALS} from './HankScenes';
import {DADIULLU_VISUALS} from './DadiUlluScenes';
import {ULLUSHUBH_VISUALS} from './UlluShubhScenes';
import {GIRE_VISUALS} from './GireScenes';
import {MURGI_VISUALS} from './MurgiScenes';
import {BOWER_VISUALS} from './BowerScenes';
import {MAKDI_VISUALS} from './MakdiScenes';
import {ULTA_VISUALS} from './UltaScenes';
import {MAALI_VISUALS} from './UltaMaali';
import {MENDHAK_VISUALS} from './MendhakScenes';
import {BICHHU_VISUALS} from './BichhuScenes';
import {CHHACHHUNDAR_VISUALS} from './ChhachhundarScenes';
import {Globe} from './Globe';

type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

// A herd crossing the plain in depth rows (far rows are dark silhouettes).
const Herd: React.FC<{t: number; mood: string; rows?: number[]; speed?: number; zebras?: boolean; dir?: 1 | -1}> = ({t, mood, rows = [0, 1, 2, 3], speed = 1, zebras = true, dir = 1}) => {
  const m = MOODS[mood];
  const R = [
    {y: HORIZON + 15, s: 0.26, n: 16, sil: m.tree},
    {y: HORIZON + 70, s: 0.4, n: 11, sil: m.hill},
    {y: HORIZON + 160, s: 0.62, n: 7, sil: undefined},
    {y: HORIZON + 300, s: 0.95, n: 4, sil: undefined},
  ];
  return (
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      {rows.map(ri => {
        const r = R[ri];
        const gap = 1300 / r.n;
        return Array.from({length: r.n}).map((_, i) => {
          const jitter = random(`h${ri}${i}`);
          const x0 = i * gap + jitter * gap * 0.5;
          const x = ((((x0 + t * 2.2 * speed * r.s * 1.6) % 1300) + 1300) % 1300) - 110;
          const kind: Kind = zebras && random(`z${ri}${i}`) < 0.2 ? 'zebra' : 'wbeest';
          return <Animal key={`${ri}-${i}`} uid={`h${ri}${i}`} kind={kind} x={dir === 1 ? x : 1080 - x} flip={dir === -1}
            y={r.y + jitter * 14 * r.s} s={r.s * (0.9 + jitter * 0.2)} t={t} walk={1} phase={jitter * 6} sil={r.sil} />;
        });
      })}
    </svg>
  );
};

const Trees: React.FC<{mood: string; list?: [number, number, number][]}> = ({mood, list = [[140, HORIZON + 8, 0.9], [930, HORIZON + 4, 0.7]]}) => (
  <svg width={1080} height={1920} style={{position: 'absolute'}}>
    {list.map(([x, y, s], i) => <Acacia key={i} x={x} y={y} s={s} color={MOODS[mood].tree} />)}
  </svg>
);

export const Hook: React.FC<V> = ({f, sc}) => {
  const shake = f < 14 ? Math.sin(f * 2.3) * (14 - f) * 1.4 : 0;
  return (
    <AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.6}px)`}}>
      <Sky mood={sc.mood} t={f} sun={{x: 540, y: 1150, r: 135}} />
      <Trees mood={sc.mood} />
      <Dust t={f} y={HORIZON + 40} color="#c77a3c" op={0.3} />
      <Herd t={f + 200} mood={sc.mood} speed={1.3} />
      <Dust t={f * 1.4} y={HORIZON + 330} color="#a8622c" op={0.28} />
    </AbsoluteFill>
  );
};

export const Intro: React.FC<V> = ({f, sc}) => (
  <AbsoluteFill>
    <Sky mood={sc.mood} t={f} sun={{x: 820, y: 1060, r: 95}} />
    <Trees mood={sc.mood} list={[[180, HORIZON + 10, 1.1]]} />
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <Animal uid="iz" kind="zebra" x={interpolate(f, [0, 200], [1180, 600])} y={HORIZON + 90} s={1.0} flip t={f} walk={0.8} />
      <Animal uid="iw" kind="wbeest" x={420} y={HORIZON + 225} s={2.0} t={f} walk={0} />
    </svg>
  </AbsoluteFill>
);

export const Rain: React.FC<V> = ({f, sc}) => {
  const grow = interpolate(f, [5, 70], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill>
      <Sky mood={sc.mood} t={f} sun={null} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* rain streaks */}
        {Array.from({length: 90}).map((_, i) => {
          const x = random(`rx${i}`) * 1200 - 60;
          const y = ((random(`ry${i}`) * 1300 + f * 26) % 1300) + 600;
          return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 46} stroke="#bfe0dc" strokeWidth={3} opacity={0.35} strokeLinecap="round" />;
        })}
        {/* storm clouds */}
        {[[200, 760, 1.2], [620, 700, 1.5], [960, 790, 1.1], [420, 860, 1.0]].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x + Math.sin(f * 0.02 + i) * 20} ${y}) scale(${s})`} fill="#26332f" opacity={0.95}>
            <circle cx={-70} cy={10} r={60} /><circle cx={0} cy={-20} r={85} /><circle cx={80} cy={5} r={65} /><rect x={-130} y={10} width={270} height={60} rx={30} />
          </g>
        ))}
        {/* fresh grass growing */}
        {Array.from({length: 70}).map((_, i) => {
          const x = (i / 70) * 1100 + random(`gx${i}`) * 14;
          const y = HORIZON + 40 + random(`gy${i}`) * 520;
          const h = (30 + random(`gh${i}`) * 50) * grow * (0.4 + (y - HORIZON) / 600);
          const sway = Math.sin(f * 0.08 + i) * 6;
          return <path key={i} d={`M${x - 6},${y} Q${x + sway},${y - h * 0.6} ${x + sway * 1.6},${y - h} Q${x + 4},${y - h * 0.4} ${x + 6},${y} Z`} fill={i % 3 ? '#5f9a3e' : '#86bd4f'} />;
        })}
      </svg>
      <Herd t={f} mood={sc.mood} rows={[0, 1, 2]} speed={0.9} />
    </AbsoluteFill>
  );
};

export const MapScene: React.FC<V> = ({f, dur, sc}) => {
  const p = interpolate(f, [12, dur - 15], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const cx = 540, cy = 1130, rx = 210, ry = 255;
  const pts: string[] = [];
  const steps = Math.max(2, Math.round(160 * p));
  for (let i = 0; i <= steps; i++) {
    const th = Math.PI / 2 + (i / 160) * Math.PI * 2;
    pts.push(`${cx + rx * Math.cos(th)},${cy + ry * Math.sin(th)}`);
  }
  const th = Math.PI / 2 + p * Math.PI * 2;
  const hx = cx + rx * Math.cos(th), hy = cy + ry * Math.sin(th);
  const goingLeft = Math.sin(th) > 0;
  const label = (x: number, y: number, txt: string, col = CREAM, size = 40, op = 1) => (
    <text x={x} y={y} fill={col} fontSize={size} fontWeight={700} textAnchor="middle" fontFamily={FONT} opacity={op}
      style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.6)', strokeWidth: 6}}>{txt}</text>
  );
  const op = (a: number) => interpolate(f, [a, a + 10], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Sky mood={sc.mood} t={f} sun={null} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g transform="translate(540 1130) scale(0.84) translate(-540 -1120)">
        <rect x={70} y={690} width={940} height={860} rx={36} fill="#24170c" stroke="#c9983c" strokeWidth={5} opacity={0.95} />
        {/* Lake Victoria */}
        <path d="M70,1000 C150,960 230,1010 220,1090 C210,1170 120,1200 70,1180 Z" fill="#2b5a78" opacity={0.9} />
        {label(150, 1100, 'झील', '#bfe3f5', 30)}
        {/* Kenya / Tanzania border */}
        <path d="M200,985 L1010,1035" stroke="#e8c27a" strokeWidth={4} strokeDasharray="16 12" opacity={0.7} />
        {label(870, 830, 'केन्या', CREAM, 48, op(4))}
        {label(840, 1440, 'तंज़ानिया', CREAM, 48, op(8))}
        {label(cx, 930, 'मसाई मारा', '#e8c27a', 34, op(30))}
        {label(cx, 1290, 'सेरेनगेटी', '#e8c27a', 34, op(14))}
        <polyline points={pts.join(' ')} fill="none" stroke={GOLD} strokeWidth={10} strokeDasharray="26 16" strokeLinecap="round"
          style={{filter: 'drop-shadow(0 0 10px rgba(245,185,66,0.7))'}} />
        <circle cx={cx} cy={cy + ry} r={14} fill={TEAL} />
        <Animal uid="mapw" x={hx} y={hy + 14} s={0.42} t={f} walk={1.4} flip={goingLeft} />
        {label(cx, cy + 25, '800 किमी', TEAL, 64, interpolate(p, [0.75, 0.95], [0, 1], clamp))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const Counter: React.FC<V> = ({f, dur, sc, fps}) => {
  const to = sc.counter?.to ?? 1000;
  const p = interpolate(f, [8, dur - 25], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const n = Math.round(to * p);
  const done = p >= 0.999;
  const pop = spring({frame: f - (dur - 25), fps, config: {damping: 8}});
  const calves = 22;
  return (
    <AbsoluteFill>
      <Sky mood={sc.mood} t={f} sun={{x: 860, y: 1060, r: 80}} />
      <Trees mood={sc.mood} list={[[120, HORIZON + 6, 0.8]]} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {Array.from({length: calves}).map((_, i) => {
          const appear = (i / calves) * (dur - 30) + 6;
          const k = spring({frame: f - appear, fps, config: {damping: 10}});
          if (k <= 0.01) return null;
          const x = 60 + random(`cx${i}`) * 960;
          const y = HORIZON + 60 + random(`cy${i}`) * 300;
          return <g key={i} transform={`translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`}>
            <Animal uid={`c${i}`} kind="calf" x={x} y={y} s={0.35 + (y - HORIZON) / 1400} t={f} flip={random(`cf${i}`) > 0.5} />
          </g>;
        })}
      </svg>
      <AbsoluteFill style={{top: 800, height: 'auto', alignItems: 'center', fontFamily: FONT}}>
        <div style={{fontFamily: TITLE_FONT, lineHeight: 1.3, fontSize: 200, fontWeight: 800, color: done ? GOLD : CREAM, transform: `scale(${1 + (done ? pop * 0.12 : 0)})`,
          textShadow: done ? '0 0 40px rgba(245,185,66,0.8), 0 8px 0 rgba(0,0,0,0.5)' : '0 8px 0 rgba(0,0,0,0.5)', fontVariantNumeric: 'tabular-nums'}}>
          {n.toLocaleString('en-IN')}
        </div>
        <div style={{fontSize: 52, fontWeight: 700, color: CREAM, marginTop: -10, textShadow: '0 3px 8px #000'}}>{sc.counter?.label}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Calf: React.FC<V> = ({f, dur, sc}) => {
  const stand = interpolate(f, [dur * 0.3, dur * 0.72], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  return (
    <AbsoluteFill>
      <Sky mood={sc.mood} t={f} sun={{x: 760, y: 1000, r: 90}} />
      <Trees mood={sc.mood} list={[[930, HORIZON + 6, 0.9]]} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <ellipse cx={540} cy={HORIZON + 222} rx={500} ry={34} fill="#000" opacity={0.22} />
        <Animal uid="mom" kind="wbeest" x={270} y={HORIZON + 215} s={1.6} t={f} walk={0} />
        <Animal uid="baby" kind="calf" x={830} y={HORIZON + 225} s={1.4} t={f} walk={0} stand={stand} flip />
      </svg>
    </AbsoluteFill>
  );
};

export const Outro: React.FC<V> = ({f, sc}) => (
  <AbsoluteFill>
    <Sky mood={sc.mood} t={f} sun={{x: 540, y: 1130, r: 170}} />
    <Trees mood={sc.mood} list={[[110, HORIZON + 8, 1.0], [980, HORIZON + 6, 0.8]]} />
    <Herd t={f + 90} mood={sc.mood} rows={[0, 1, 2]} speed={0.8} />
  </AbsoluteFill>
);

export const VISUALS: Record<string, React.FC<V>> = {...CHHACHHUNDAR_VISUALS, ...MENDHAK_VISUALS, ...BICHHU_VISUALS, ...ULTA_VISUALS, ...MAALI_VISUALS, ...PENGUIN_VISUALS, ...DOG_VISUALS, ...BUTTERFLY_VISUALS, ...OCTOPUS_VISUALS, ...FROG_VISUALS, ...FALCON_VISUALS, ...SHRIMP_VISUALS, ...EAGLE_VISUALS, ...PURPLE_FROG_VISUALS, ...ALLIGATOR_VISUALS, ...HORNBILL_VISUALS, ...BADGER_VISUALS, ...CROW_VISUALS, ...OPOSSUM_VISUALS, ...CAMEL_VISUALS, ...TIGER_VISUALS, ...BEAR_VISUALS, ...GECKO_VISUALS, ...OWL_VISUALS, ...NAAGIN_VISUALS, ...EMPEROR_VISUALS, ...LION_VISUALS, ...MACHLI_VISUALS, ...CHINTU_VISUALS, ...CHINTU2_VISUALS, ...CHINTU3_VISUALS, ...ZOMBIE_VISUALS, ...RACCOON_VISUALS, ...KUTTA_VISUALS, ...ZUBAAN_VISUALS, ...MACHHAR_VISUALS, ...CHHIPKALI_VISUALS, ...INKY_VISUALS, ...BUSDOG_VISUALS, ...CHRISTIAN_VISUALS, ...HANK_VISUALS, ...DADIULLU_VISUALS, ...ULLUSHUBH_VISUALS, ...GIRE_VISUALS, ...MURGI_VISUALS, ...BOWER_VISUALS, ...MAKDI_VISUALS, hook: Hook, intro: Intro, rain: Rain, map: MapScene, globe: Globe, counter: Counter, calf: Calf, outro: Outro};
