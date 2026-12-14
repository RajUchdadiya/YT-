import React from 'react';
import {AbsoluteFill, interpolate, random, spring, Easing} from 'remotion';
import {FONT, TITLE_FONT, CREAM, GOLD, TEAL} from './Text';
import {Jungle, Tiger, TallGrass} from './TigerScenes';
import {Scene} from '../types';

// Sloth bear mother vs two tigers (Hindi channel, 2026-12-14, first loop-test Short).
// True story (Ranthambore): a sloth bear mother with cubs on her back charged a pair of tigers and made them back off
// within about two minutes. Sloth bears are the bears that regularly carry their cubs on their back for months; tigers
// sometimes prey on sloth bears. Original flat-vector art: shaggy black bear with the cream chest "V", pale muzzle,
// long white claws, two cubs riding on her back; reuses the sal-forest backdrop and the tiger from TigerScenes.
// Labels stay inside the phone safe zone (x 170-910, y 190-1490); on-screen text is Hinglish.
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080, H = 1920;
const CUB = '#4a3c40', CUB_E = '#c9a884', FUR = '#1f1b22', FUR_L = '#3b3442', FUR_D = '#120f14', MUZ = '#dcc6a4', MUZ_D = '#b49a78', CLAW = '#f4ecdc', RIM = '#ffcf86';

const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; op?: number; font?: string}> = ({x, y, text, size = 46, color = CREAM, op = 1, font = FONT}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} textAnchor="middle" fontFamily={font} opacity={op}
    style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.8)', strokeWidth: 9}}>{text}</text>
);

// shaggy blob: an ellipse whose outline is broken into tufts (seeded, fur sways a little with t)
const shag = (cx: number, cy: number, rx: number, ry: number, n: number, seed: string, amp: number, t = 0) => {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2;
    const out = i % 2 === 0;
    const k = out ? 1 + amp * (0.6 + random(`${seed}${i}`) * 0.8) : 1 - amp * 0.2;
    const sway = out ? Math.sin(t * 0.1 + i) * amp * 6 : 0;
    pts.push(`${(cx + Math.cos(a) * rx * k + sway).toFixed(1)},${(cy + Math.sin(a) * ry * k).toFixed(1)}`);
  }
  return `M${pts.join(' L')} Z`;
};

// ---------------------------------------------------------------- cub (faces right, sits at 0,0)
const Cub: React.FC<{t: number; ph: number; flat?: number}> = ({t, ph, flat = 0}) => {
  const blink = ((t + ph * 30) % 90) < 4;
  const bob = Math.sin(t * 0.2 + ph) * 4;
  return (
    <g transform={`translate(0 ${bob}) scale(1 ${1 - flat * 0.3})`}>
      <path d={shag(0, -40, 74, 46, 14, `cb${ph}`, 0.16, t)} fill={CUB} stroke={CUB_E} strokeWidth={5} />
      <path d="M-60,-70 Q0,-100 60,-74" stroke={RIM} strokeWidth={5} fill="none" opacity={0.7} />
      <g transform={`translate(70 ${-62 + flat * 20})`}>
        <circle cx={-16} cy={-34} r={13} fill={CUB} stroke={CUB_E} strokeWidth={4} /><circle cx={16} cy={-36} r={13} fill={CUB} stroke={CUB_E} strokeWidth={4} />
        <path d={shag(0, 0, 40, 36, 10, `ch${ph}`, 0.14, t)} fill={CUB} stroke={CUB_E} strokeWidth={4} />
        <path d="M12,-6 C34,-10 52,0 54,12 C54,24 40,28 28,26 L8,20 Z" fill={MUZ} />
        <ellipse cx={52} cy={10} rx={8} ry={6} fill="#0a0808" />
        {blink ? <path d="M-2,-12 l12,0" stroke="#fff" strokeWidth={3} /> : <><circle cx={4} cy={-12} r={7} fill="#0a0808" /><circle cx={6} cy={-14} r={2.5} fill="#fff" /></>}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- the mother sloth bear, side view facing right, ground y=0
// walk: leg swing 0..1. stand: 0 on all fours .. 1 up on hind legs (body pivots at the hip). roar: 0..1 open mouth.
// cubs: how many ride on her back. flat: cubs press down (charging).
type BearProps = {t: number; walk?: number; stand?: number; roar?: number; cubs?: number; flat?: number; speed?: number};
export const SlothBear: React.FC<BearProps> = ({t, walk = 0, stand = 0, roar = 0, cubs = 2, flat = 0, speed = 0.22}) => {
  const breathe = Math.sin(t * 0.09) * 5;
  const blink = ((t + 17) % 84) < 4;
  const rot = (ph: number) => Math.sin(t * speed + ph) * 18 * walk;
  const leg = (x: number, ph: number, far: boolean, front: boolean) => (
    <g transform={`translate(${x} -210) rotate(${rot(ph) + (front ? stand * 30 : 0)})`}>
      <path d={shag(0, 60, 62, 90, 9, `lg${x}`, 0.12, t)} fill={far ? FUR_D : FUR} />
      <path d="M-46,60 C-50,130 -40,180 -38,210 L40,210 C42,180 50,130 46,60 Z" fill={far ? FUR_D : FUR} />
      <ellipse cx={6} cy={210} rx={52} ry={18} fill={far ? FUR_D : FUR_L} />
      {[0, 1, 2].map(i => (
        <path key={i} d={`M${30 + i * 4},${200 + i * 6} c30,-4 52,6 60,${22 + i * 2}`} stroke={CLAW} strokeWidth={8 - i} fill="none" strokeLinecap="round" opacity={far ? 0.6 : 1} />
      ))}
    </g>
  );
  const up = -stand * 50;
  return (
    <g>
      <ellipse cx={30} cy={14} rx={360} ry={28} fill="#2a2a10" opacity={0.28} />
      {leg(-190, Math.PI, true, false)}
      {leg(-120, 0, false, false)}
      <g transform={`rotate(${up} -170 -200)`}>
        {leg(150, 0, true, true)}
        {/* body + shoulder mane */}
        <path d={shag(-10, -300 - breathe * 0.5, 280, 150 + breathe * 0.3, 22, 'bd', 0.12, t)} fill={FUR} />
        <path d={shag(170, -350, 150, 150, 14, 'mn', 0.16, t)} fill={FUR} />
        <path d={`M-260,-370 Q-40,${-470 - breathe} 200,-470`} stroke={RIM} strokeWidth={7} fill="none" opacity={0.75} strokeLinecap="round" />
        <path d="M-220,-330 Q-40,-400 120,-390" stroke={FUR_L} strokeWidth={22} fill="none" opacity={0.6} strokeLinecap="round" />
        {/* cream chest "V" (shows when she stands up) */}
        <path d="M190,-200 L250,-140 L310,-210" stroke="#efe2c4" strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.5 + stand * 0.5} />
        {leg(220, Math.PI, false, true)}
        {/* cubs riding on her back */}
        {cubs > 0 && <g transform={`translate(-150 ${-420 + flat * 14}) scale(1.25)`}><Cub t={t} ph={0} flat={flat} /></g>}
        {cubs > 1 && <g transform={`translate(-10 ${-436 + flat * 14}) scale(1.25)`}><Cub t={t} ph={2.1} flat={flat} /></g>}
        {/* head */}
        <g transform={`translate(330 -350) rotate(${stand * 40 - roar * 10})`}>
          <path d={shag(0, 0, 100, 92, 14, 'hd', 0.16, t)} fill={FUR} />
          <circle cx={-46} cy={-86} r={30} fill={FUR} /><circle cx={30} cy={-94} r={30} fill={FUR} />
          <path d="M-70,-70 Q0,-112 60,-92" stroke={RIM} strokeWidth={6} fill="none" opacity={0.7} />
          {/* long pale muzzle; the lower jaw swings open for the roar */}
          {roar > 0.05 && <path d={`M40,20 L178,22 L168,${40 + roar * 70} C130,${70 + roar * 60} 80,${60 + roar * 30} 40,20 Z`} fill="#6a1a20" />}
          {roar > 0.05 && <path d={`M150,24 l8,${18 * roar} l8,${-18 * roar} Z M110,24 l7,${16 * roar} l7,${-16 * roar} Z`} fill="#fffdf4" />}
          <g transform={`rotate(${roar * 24} 40 30)`}>
            <path d="M40,24 C90,50 150,54 172,34 C160,56 100,64 40,44 Z" fill={MUZ_D} />
          </g>
          <path d="M30,-30 C90,-50 160,-34 186,-6 C196,10 186,26 166,26 L40,30 C14,24 6,-16 30,-30 Z" fill={MUZ} />
          <ellipse cx={184} cy={-4} rx={18} ry={14} fill="#0a0808" />
          <ellipse cx={178} cy={-10} rx={5} ry={3} fill="#fff" opacity={0.6} />
          <g transform="translate(30 -36)">
            {blink ? <path d="M-12,0 Q0,6 12,0" stroke={MUZ} strokeWidth={4} fill="none" /> : <><circle r={10} fill="#0a0808" /><circle cx={3} cy={-3} r={3.5} fill="#fff" /></>}
          </g>
        </g>
      </g>
    </g>
  );
};

const Dust: React.FC<{f: number; x: number; y: number; n?: number; seed: string; op?: number}> = ({f, x, y, n = 10, seed, op = 1}) => (
  <g opacity={op}>
    {Array.from({length: n}).map((_, i) => {
      const age = (f * 1.4 + random(`${seed}a${i}`) * 40) % 40;
      return <circle key={i} cx={x - age * (3 + random(`${seed}v${i}`) * 4)} cy={y - age * 1.6 - random(`${seed}y${i}`) * 30}
        r={14 + age * 1.4} fill="#e8d2a8" opacity={Math.max(0, 0.55 - age / 60)} />;
    })}
  </g>
);

// ---------------------------------------------------------------- 1. hook: huge mother bear up on her hind legs, roaring, two cubs on her back; two tigers ahead
export const SbHook: React.FC<V> = ({f, fps}) => {
  const roar = interpolate(f, [0, 4, 30, 42], [1, 1, 1, 0.25], clamp);
  const st = interpolate(f, [0, 10], [0.85, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  const tg = spring({frame: f - 2, fps, config: {damping: 14}});
  return (
    <AbsoluteFill>
      <Jungle t={f + 60} sunX={820} sunY={640} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 35% 55%, rgba(255,210,120,0.5) 0%, rgba(0,0,0,0) 55%)', mixBlendMode: 'screen'}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {/* two tigers on the right, facing her */}
        <g transform={`translate(${1250 - tg * 90} 1640) scale(-0.62 0.62)`}><Tiger t={f + 20} seed="rani" roar={roar * 0.6} /></g>
        <g transform={`translate(${1330 - tg * 110} 1820) scale(-0.78 0.78)`}><Tiger t={f} seed="raja" roar={roar * 0.8} /></g>
        <g transform={`translate(${470 + Math.sin(f * 0.6) * 4 * roar} 1840) scale(1.22)`}>
          <SlothBear t={f} stand={st} roar={roar} cubs={2} />
        </g>
        <Dust f={f} x={560} y={1800} seed="hk" />
        <TallGrass t={f} h={120} n={46} seed="sh" />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2. close follow: she walks, the cubs ride on her back ("Mahinon Tak Sawaari")
export const SbBack: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const ring = spring({frame: f - Math.round(dur * 0.35), fps, config: {damping: 11}});
  return (
    <AbsoluteFill>
      <Jungle t={f * 3 + 300} sunX={300} sunY={560} lake />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(${470 + Math.sin(f * 0.05) * 10} 1800) scale(1.12)`}>
          <SlothBear t={f} walk={1} cubs={2} />
        </g>
        {/* a dashed ring around the cubs */}
        <g opacity={ring}>
          <ellipse cx={420} cy={1270} rx={230 * ring} ry={110 * ring} fill="none" stroke={GOLD} strokeWidth={8} strokeDasharray="22 16" />
        </g>
        <Label x={540} y={1060} text="Mahinon Tak Sawaari" size={58} color={GOLD} font={TITLE_FONT} op={interpolate(p, [0.35, 0.5], [0, 1], clamp)} />
        <TallGrass t={f * 2} h={110} n={44} seed="bk" />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. re-hook: two tigers stalk out of the grass, eyes on the cubs
export const SbHunt: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const creep = interpolate(p, [0, 1], [0, 1], {...clamp, easing: Easing.out(Easing.quad)});
  const red = interpolate(p, [0.3, 0.7], [0, 0.35], clamp);
  return (
    <AbsoluteFill>
      <Jungle t={f + 900} sunX={760} sunY={600} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform="translate(250 1560) scale(0.62)"><SlothBear t={f} cubs={2} /></g>
        <g transform={`translate(${1240 - creep * 260} 1700) scale(-0.72 0.72)`}><Tiger t={f} walk={0.6} seed="raja" /></g>
        <g transform={`translate(${1360 - creep * 200} 1860) scale(-0.86 0.86)`}><Tiger t={f + 30} walk={0.6} seed="rani" /></g>
        <TallGrass t={f} h={320} n={70} seed="ht" />
        <Label x={540} y={1060} text="Tiger = Shikaari" size={60} color={CREAM} font={TITLE_FONT} op={interpolate(p, [0.2, 0.35], [0, 1], clamp)} />
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 40%, rgba(150,10,10,1) 100%)', opacity: red}} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. she charges (cubs pressed flat), then rears up roaring
export const SbCharge: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const run = interpolate(p, [0, 0.5], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const stand = interpolate(p, [0.5, 0.62], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.6))});
  const roar = interpolate(p, [0.52, 0.6, 1], [0, 1, 1], clamp);
  const shake = p > 0.5 ? Math.sin(f * 2.1) * 8 * (1 - p) : Math.sin(f * 1.7) * 4;
  return (
    <AbsoluteFill>
      <Jungle t={f * 4 + 1200} sunX={500} sunY={600} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(${shake} 0)`}>
          {/* speed lines while charging */}
          {p < 0.52 && Array.from({length: 9}).map((_, i) => {
            const y = 1180 + i * 60, x = ((f * 40 + i * 170) % 1300) - 200;
            return <path key={i} d={`M${x},${y} l-160,0`} stroke="#fff" strokeWidth={7} opacity={0.5} strokeLinecap="round" />;
          })}
          <g transform={`translate(${120 + run * 260} 1820) scale(1.15)`}>
            <SlothBear t={f} walk={p < 0.5 ? 1 : 0} speed={0.55} cubs={2} flat={p < 0.5 ? 1 : 0.4} stand={stand} roar={roar} />
          </g>
          <Dust f={f} x={260 + run * 260} y={1800} n={12} seed="ch" op={p < 0.6 ? 1 : 0.5} />
        </g>
        <TallGrass t={f} h={100} n={40} seed="cg" />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. payoff: the tigers turn and leave; a 2-minute clock fills; "Ranthambore" tag
export const SbWin: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const leave = interpolate(p, [0.05, 1], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const clock = interpolate(p, [0.05, 0.6], [0, 1], clamp);
  const pin = spring({frame: f - 8, fps, config: {damping: 10}});
  const R = 110, C = 2 * Math.PI * R;
  return (
    <AbsoluteFill>
      <Jungle t={f + 1500} sunX={300} sunY={620} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(${720 + leave * 500} 1640) scale(0.6)`}><Tiger t={f} walk={1} seed="rani" /></g>
        <g transform={`translate(${830 + leave * 560} 1790) scale(0.72)`}><Tiger t={f + 15} walk={1} seed="raja" /></g>
        <g transform="translate(360 1830) scale(0.95)"><SlothBear t={f} stand={1} roar={interpolate(p, [0, 0.3], [0.7, 0], clamp)} cubs={2} /></g>
        <TallGrass t={f} h={110} n={44} seed="wn" />
        {/* stopwatch */}
        <g transform="translate(700 700)">
          <circle r={R + 18} fill="#141414" stroke={GOLD} strokeWidth={8} />
          <circle r={R} fill="none" stroke="#3a3a3a" strokeWidth={22} />
          <circle r={R} fill="none" stroke={TEAL} strokeWidth={22} strokeDasharray={`${C * clock} ${C}`} transform="rotate(-90)" strokeLinecap="round" />
          <text y={24} fontSize={74} fontWeight={800} textAnchor="middle" fontFamily={TITLE_FONT} fill={CREAM}>{`${Math.floor(clock * 2)}:${String(Math.floor((clock * 120) % 60)).padStart(2, '0')}`}</text>
          <rect x={-22} y={-R - 50} width={44} height={26} rx={6} fill={GOLD} />
        </g>
        <g transform={`translate(700 910) scale(${pin})`} opacity={pin}>
          <rect x={-180} y={-46} width={360} height={84} rx={42} fill="rgba(20,20,20,0.85)" stroke={GOLD} strokeWidth={5} />
          <text y={16} fontSize={44} fontWeight={800} textAnchor="middle" fontFamily={FONT} fill={CREAM}>Ranthambore</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. share: warm sunset, mother hugs her cubs; share arrow "Maa Ko Bhejo".
// Last ~20%: she rises and starts to roar again, so the loop runs straight back into the hook.
export const SbShare: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const icon = spring({frame: f - 4, fps, config: {damping: 9}});
  const rise = interpolate(p, [0.8, 1], [0, 0.85], {...clamp, easing: Easing.in(Easing.quad)});
  const roar = interpolate(p, [0.86, 1], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Jungle t={f + 1800} late={1} sunX={540} sunY={1150} lake />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {Array.from({length: 7}).map((_, i) => {
          const y = 1300 - ((f * 2 + i * 70) % 500), x = 300 + random(`ht${i}`) * 300 + Math.sin(f * 0.1 + i) * 20;
          return <path key={i} transform={`translate(${x} ${y}) scale(${0.8 + random(`hs${i}`) * 0.6})`} d="M0,10 C-30,-14 -20,-40 0,-24 C20,-40 30,-14 0,10 Z" fill="#ff6a7a" opacity={0.75 * (1 - rise)} />;
        })}
        <g transform="translate(400 1830) scale(1.0)"><SlothBear t={f} stand={rise} roar={roar} cubs={2} /></g>
        <TallGrass t={f} h={110} n={44} seed="sr" dark />
        {/* generic share arrow (no brand) */}
        <g transform={`translate(740 ${880 + Math.sin(f * 0.12) * 10}) scale(${icon * (1 - rise * 0.6)})`} opacity={1 - rise}>
          <circle r={120} fill={TEAL} stroke="#fff" strokeWidth={8} />
          <path d="M-46,40 C-46,-10 -10,-34 34,-34 L34,-64 L84,-14 L34,36 L34,6 C0,6 -26,16 -46,40 Z" fill="#fff" />
        </g>
        <Label x={740} y={1080} text="Maa Ko Bhejo" size={58} color={GOLD} font={TITLE_FONT} op={icon * (1 - rise)} />
      </svg>
    </AbsoluteFill>
  );
};

export const BEAR_VISUALS: Record<string, React.FC<V>> = {
  sb_hook: SbHook, sb_back: SbBack, sb_hunt: SbHunt, sb_charge: SbCharge, sb_win: SbWin, sb_share: SbShare,
};
