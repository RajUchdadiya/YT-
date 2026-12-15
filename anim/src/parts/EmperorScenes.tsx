import React from 'react';
import {AbsoluteFill, interpolate, Easing} from 'remotion';
import {FONT, CREAM, GOLD} from './Text';
import {Scene} from '../types';

// "Papa penguin 4 mahine bhookha" (Hindi channel, 2026-12-15, SHORTS PLAYBOOK format: 22-30 s, loop ending,
// share line aimed at a specific person: "apne papa ko bhejo").
// Facts: the emperor penguin male keeps the single egg on his feet under a belly fold for ~65 days of the Antarctic
// winter while the female feeds at sea; counting courtship he fasts close to four months and loses about half his
// weight; huddles of thousands cut heat loss by up to half, birds take turns in the warm middle; winter nights near
// -50 C with storm winds; a chick that hatches before the mother returns gets a milky secretion from the father's
// gullet (Australian Antarctic Division, Animal Diversity Web, Audubon / Gilbert et al. huddling).
// Original flat-vector art: bright polar sunrise, ice cliffs, a big front-facing emperor penguin rig.
// Labels stay inside the phone safe zone (x 170-910, y 190-1490); on-screen text is Hinglish.
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080, H = 1920;
const BACK = '#1b2433', HEADC = '#10161f', BELLY = '#f4f6f9', YEL = '#f7b733', RED = '#e8402e';

const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; op?: number}> = ({x, y, text, size = 50, color = CREAM, op = 1}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} textAnchor="middle" fontFamily={FONT} opacity={op}
    style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.8)', strokeWidth: 10}}>{text}</text>
);

// ---------------------------------------------------------------- polar background: sky / sun / ice cliffs / ice plain
const Polar: React.FC<{t: number; storm?: number; ground?: number}> = ({t, storm = 0, ground = 1180}) => {
  const u = React.useId().replace(/:/g, '');
  const mix = (a: string, b: string) => (storm > 0.5 ? b : a);
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id={`ps${u}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={mix('#1f6fe0', '#33506e')} />
            <stop offset="0.55" stopColor={mix('#ff8a5c', '#7d93a8')} />
            <stop offset="1" stopColor={mix('#ffc25e', '#a9bccb')} />
          </linearGradient>
          <linearGradient id={`pi${u}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={mix('#bfe4ff', '#c9d8e4')} /><stop offset="1" stopColor={mix('#6fb4ea', '#93aabd')} />
          </linearGradient>
          <radialGradient id={`psun${u}`}><stop offset="0" stopColor="#fff6d0" /><stop offset="0.4" stopColor="#ffd27a" stopOpacity="0.75" /><stop offset="1" stopColor="#ffb35a" stopOpacity="0" /></radialGradient>
        </defs>
        <rect width={W} height={ground} fill={`url(#ps${u})`} />
        {storm < 0.5 && <>
          <circle cx={300} cy={ground - 120} r={320} fill={`url(#psun${u})`} />
          <circle cx={300} cy={ground - 120} r={90} fill="#fff2c4" />
        </>}
        {/* far ice cliffs */}
        <path d={`M0,${ground - 130} L120,${ground - 200} L210,${ground - 170} L330,${ground - 250} L470,${ground - 190} L600,${ground - 230} L760,${ground - 160} L900,${ground - 220} L1080,${ground - 150} L1080,${ground} L0,${ground} Z`}
          fill={mix('#9fd0f5', '#8ea4b6')} />
        <path d={`M0,${ground - 60} L180,${ground - 100} L380,${ground - 70} L620,${ground - 110} L840,${ground - 70} L1080,${ground - 95} L1080,${ground} L0,${ground} Z`}
          fill={mix('#78b6e8', '#7b93a7')} />
        <rect y={ground} width={W} height={H - ground} fill={`url(#pi${u})`} />
        {[0, 1, 2, 3].map(i => (
          <path key={i} d={`M${-100 + i * 320},${ground + 140 + i * 130} q160,-30 330,0`} stroke="#ffffff" strokeOpacity={0.55} strokeWidth={6} fill="none"
            transform={`translate(${(t * 0.3) % 40} 0)`} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// blowing snow: light flakes (calm) or long diagonal streaks (storm)
const Snow: React.FC<{t: number; storm?: number; n?: number}> = ({t, storm = 0, n = 70}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    {Array.from({length: n}).map((_, i) => {
      const sp = 6 + (i % 7) * 2 + storm * 18;
      const x = ((i * 157 + t * sp * 1.6) % (W + 200)) - 100;
      const y = ((i * 263 + t * sp * 0.7) % (H + 100)) - 50;
      return storm > 0.5
        ? <line key={i} x1={x} y1={y} x2={x - 70} y2={y - 26} stroke="#fff" strokeOpacity={0.55} strokeWidth={4} strokeLinecap="round" />
        : <circle key={i} cx={x} cy={y} r={3 + (i % 4)} fill="#fff" opacity={0.8} />;
    })}
  </svg>
);

// ---------------------------------------------------------------- emperor penguin, front view, feet at (0,0), ~470 px tall at s=1
type EP = {
  x: number; y: number; s?: number; t: number; phase?: number;
  egg?: number;      // 0..1 how much of the egg shows under the belly fold
  chick?: number;    // 0..1 chick on the feet
  thin?: number;     // 1 = normal, smaller = thinner (lost weight)
  bow?: number;      // 0..1 head bends down (feeding)
  sil?: string;      // single colour (far huddle rows)
  lean?: number;     // degrees
};
const Emperor: React.FC<EP> = ({x, y, s = 1, t, phase = 0, egg = 0, chick = 0, thin = 1, bow = 0, sil, lean = 0}) => {
  const u = React.useId().replace(/:/g, '');
  const breathe = 1 + Math.sin(t * 0.09 + phase) * 0.012;
  const sway = Math.sin(t * 0.05 + phase) * 1.6 + lean;
  const blink = (Math.floor((t + phase * 37) / 5) % 31) === 0;
  const k = sil || BACK, hd = sil || HEADC, wb = sil || BELLY;
  const bw = 118 * thin;
  const headY = -400 + bow * 60, headX = bow * 18;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <linearGradient id={`ch${u}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sil || '#ffd36b'} /><stop offset="1" stopColor={wb} />
        </linearGradient>
        <linearGradient id={`ear${u}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sil || '#ff9f1c'} /><stop offset="1" stopColor={sil || '#ffe39a'} />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={4} rx={130} ry={20} fill="#000" opacity={sil ? 0 : 0.16} />
      <g transform={`rotate(${sway} 0 0)`}>
        {/* feet */}
        <ellipse cx={-46} cy={-8} rx={36} ry={12} fill={sil || '#2b2f36'} />
        <ellipse cx={46} cy={-8} rx={36} ry={12} fill={sil || '#2b2f36'} />
        <g transform={`scale(${breathe} 1)`}>
          {/* body + flippers */}
          <ellipse cx={0} cy={-190} rx={bw} ry={192} fill={k} />
          <path d={`M${-bw + 6},-300 Q${-bw - 40},-180 ${-bw + 4},-70 Q${-bw + 26},-170 ${-bw + 30},-290 Z`} fill={k}
            transform={`rotate(${Math.sin(t * 0.07 + phase) * 3} ${-bw} -300)`} />
          <path d={`M${bw - 6},-300 Q${bw + 40},-180 ${bw - 4},-70 Q${bw - 26},-170 ${bw - 30},-290 Z`} fill={k}
            transform={`rotate(${-Math.sin(t * 0.07 + phase) * 3} ${bw} -300)`} />
          {/* white belly + golden chest */}
          <ellipse cx={0} cy={-170} rx={bw * 0.8} ry={166} fill={wb} />
          <ellipse cx={0} cy={-292} rx={bw * 0.6} ry={58} fill={`url(#ch${u})`} opacity={sil ? 1 : 0.95} />
        </g>
        {/* egg / chick on the feet, under the belly fold */}
        {egg > 0 && !sil && (
          <g opacity={egg}>
            <ellipse cx={0} cy={-46} rx={40} ry={48} fill="#ffd98a" stroke="#b8862e" strokeWidth={5} />
            <ellipse cx={-12} cy={-62} rx={10} ry={14} fill="#fff" opacity={0.8} />
          </g>
        )}
        {chick > 0 && !sil && (
          <g opacity={chick} transform={`translate(0 ${(1 - chick) * 20})`}>
            <ellipse cx={0} cy={-58} rx={52} ry={58} fill="#aab3bc" />
            <ellipse cx={0} cy={-50} rx={38} ry={40} fill="#c3cad1" />
            <circle cx={0} cy={-132} r={36} fill="#14181f" />
            <ellipse cx={-14} cy={-126} rx={16} ry={20} fill="#fff" />
            <ellipse cx={14} cy={-126} rx={16} ry={20} fill="#fff" />
            <circle cx={-12} cy={-128} r={5} fill="#111" /><circle cx={12} cy={-128} r={5} fill="#111" />
            <path d="M-6,-112 L0,-98 L6,-112 Z" fill="#222" />
          </g>
        )}
        {/* belly fold over the egg */}
        {(egg > 0 || chick > 0) && !sil && (
          <path d={`M${-62 * thin},-96 Q0,${-60 - (chick > 0 ? 40 : 0)} ${62 * thin},-96 Q0,-118 ${-62 * thin},-96 Z`} fill={BELLY} stroke="#d5dbe3" strokeWidth={3} />
        )}
        {/* head */}
        <g transform={`translate(${headX} ${headY - -400})`}>
          <circle cx={0} cy={-400} r={70} fill={hd} />
          <ellipse cx={-62} cy={-366} rx={18} ry={38} fill={`url(#ear${u})`} transform="rotate(14 -62 -366)" />
          <ellipse cx={62} cy={-366} rx={18} ry={38} fill={`url(#ear${u})`} transform="rotate(-14 62 -366)" />
          {!sil && (blink
            ? <><line x1={-38} y1={-408} x2={-18} y2={-408} stroke="#56606e" strokeWidth={5} strokeLinecap="round" /><line x1={18} y1={-408} x2={38} y2={-408} stroke="#56606e" strokeWidth={5} strokeLinecap="round" /></>
            : <>
                <circle cx={-28} cy={-408} r={12} fill="#3a4454" /><circle cx={28} cy={-408} r={12} fill="#3a4454" />
                <circle cx={-28} cy={-408} r={7} fill="#05070a" /><circle cx={28} cy={-408} r={7} fill="#05070a" />
                <circle cx={-25} cy={-411} r={3} fill="#fff" /><circle cx={31} cy={-411} r={3} fill="#fff" />
              </>)}
          <path d="M-13,-388 L0,-326 L13,-388 Z" fill={sil || '#1a1c22'} />
          <path d="M-9,-372 L0,-334 L9,-372 Z" fill={sil || '#ff8f5a'} />
        </g>
      </g>
    </g>
  );
};

// crossed-out fish: "nothing to eat"
const NoFish: React.FC<{x: number; y: number; s: number; op: number}> = ({x, y, s, op}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    <circle r={78} fill="rgba(10,14,22,0.55)" stroke="#fff" strokeWidth={6} />
    <path d="M-48,0 Q-10,-34 30,0 Q-10,34 -48,0 Z" fill="#7fc8ff" />
    <path d="M30,0 L56,-22 L56,22 Z" fill="#7fc8ff" />
    <circle cx={-28} cy={-6} r={5} fill="#123" />
    <line x1={-54} y1={54} x2={54} y2={-54} stroke={RED} strokeWidth={14} strokeLinecap="round" />
  </g>
);

const Frame: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>{children}</svg>
);

// 1. HOOK: a big papa penguin with the egg on his feet, the "no food" sign beside him, sunrise behind
const EmHook: React.FC<V> = ({f}) => {
  const pop = interpolate(f, [0, 10], [0.85, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  return (
    <AbsoluteFill>
      <Polar t={f} />
      <Snow t={f} n={45} />
      <Frame>
        <Emperor x={540} y={1530} s={1.72} t={f} egg={1} />
        <NoFish x={805} y={880} s={pop * 1.05} op={1} />
        <circle cx={540} cy={1451} r={interpolate(Math.sin(f * 0.2), [-1, 1], [86, 100])} fill="none" stroke={GOLD} strokeWidth={7} opacity={0.9} />
      </Frame>
    </AbsoluteFill>
  );
};

// 2. Mummy passes the egg to papa and walks off to the sea
const EmHandoff: React.FC<V> = ({f, dur}) => {
  const roll = interpolate(f, [dur * 0.12, dur * 0.45], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const leave = interpolate(f, [dur * 0.5, dur], [0, 1], clamp);
  const eggX = 330 + roll * 420, eggY = 1430 - Math.sin(roll * Math.PI) * 120;
  return (
    <AbsoluteFill>
      <Polar t={f} />
      <Snow t={f} n={35} />
      <Frame>
        <Emperor x={330 - leave * 260} y={1480 - leave * 160} s={1.05 - leave * 0.45} t={f} phase={2} lean={-leave * 6} />
        <Emperor x={750} y={1480} s={1.12} t={f} egg={roll >= 1 ? 1 : 0} />
        {roll < 1 && <ellipse cx={eggX} cy={eggY} rx={42} ry={50} fill="#ffd98a" stroke="#b8862e" strokeWidth={5} />}
        <Label x={Math.max(250, 330 - leave * 260)} y={860 + leave * 160} text="Mummy" op={1 - leave * 0.8} />
        <Label x={750} y={860} text="Papa" color={GOLD} />
      </Frame>
    </AbsoluteFill>
  );
};

// 3. The storm: dark sky, snow streaks, papa hunched over the egg, thermometer -50
const EmStorm: React.FC<V> = ({f, dur}) => {
  const drop = interpolate(f, [5, dur * 0.6], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill>
      <Polar t={f} storm={1} />
      <Frame>
        <Emperor x={470} y={1520} s={1.5} t={f} egg={1} lean={-5 + Math.sin(f * 0.6) * 1.5} />
        <g transform="translate(800 760)">
          <rect x={-34} y={0} width={68} height={460} rx={34} fill="#f4f6f9" stroke="#1b2433" strokeWidth={6} />
          <rect x={-16} y={40 + drop * 300} width={32} height={400 - drop * 300} rx={16} fill="#4aa8ff" />
          <circle cx={0} cy={470} r={56} fill="#4aa8ff" stroke="#1b2433" strokeWidth={6} />
        </g>
        <Label x={790} y={720} text={`${Math.round(-drop * 50)}°C`} size={72} color="#bfe4ff" />
      </Frame>
      <Snow t={f} storm={1} n={90} />
    </AbsoluteFill>
  );
};

// 4. RE-HOOK: the huddle, thousands of papas rotating; arrows show the turns into the warm middle
const EmHuddle: React.FC<V> = ({f, dur}) => {
  const rot = f / dur;
  const ring = (n: number, r: number, ry: number, s: number, off: number, sil?: string) =>
    Array.from({length: n}).map((_, i) => {
      const a = (i / n) * Math.PI * 2 + rot * 1.2 + off;
      return {x: 540 + Math.cos(a) * r, y: 1210 + Math.sin(a) * ry, s, a, sil};
    });
  const birds = [...ring(12, 330, 100, 0.6, 0, '#2a3446'), ...ring(8, 210, 66, 0.66, 0.3, '#232c3c'), ...ring(5, 100, 32, 0.72, 0.6), {x: 540, y: 1215, s: 0.76, a: 0}]
    .sort((p, q) => p.y - q.y);
  const glow = interpolate(f, [0, 20], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Polar t={f} storm={1} />
      <Frame>
        <ellipse cx={540} cy={1150} rx={240} ry={120} fill="#ffb35a" opacity={0.35 * glow} />
        {birds.map((b, i) => (
          <Emperor key={i} x={b.x} y={b.y + 120} s={b.s} t={f} phase={i} sil={'sil' in b ? (b as {sil?: string}).sil : undefined} />
        ))}
        <path d="M250,760 A300,90 0 0 1 830,760" fill="none" stroke={GOLD} strokeWidth={10} strokeLinecap="round" opacity={glow} />
        <path d="M830,760 l-34,-30 M830,760 l-44,8" stroke={GOLD} strokeWidth={10} strokeLinecap="round" opacity={glow} />
        <Label x={540} y={700} text="Baari-Baari Garmi" color={GOLD} size={56} op={glow} />
      </Frame>
      <Snow t={f} storm={1} n={70} />
    </AbsoluteFill>
  );
};

// 5. The chick hatches; papa's weight bar drops to about half and papa gets visibly thinner
const EmHatch: React.FC<V> = ({f, dur}) => {
  const crack = interpolate(f, [5, dur * 0.35], [0, 1], clamp);
  const out = interpolate(f, [dur * 0.35, dur * 0.5], [0, 1], clamp);
  const w = interpolate(f, [dur * 0.4, dur * 0.9], [1, 0.5], {...clamp, easing: Easing.inOut(Easing.cubic)});
  return (
    <AbsoluteFill>
      <Polar t={f} />
      <Snow t={f} n={30} />
      <Frame>
        <Emperor x={540} y={1530} s={1.55} t={f} egg={1 - out} chick={out} thin={0.72 + w * 0.28} />
        {crack > 0 && out < 1 && (
          <path d={`M512,1460 l14,-18 l12,16 l14,-20 l12,18 l12,-14`} stroke="#6b5a3a" strokeWidth={5} fill="none" opacity={crack * (1 - out)} />
        )}
        <g transform="translate(240 720)">
          <rect x={0} y={0} width={600} height={64} rx={32} fill="rgba(10,14,22,0.6)" stroke="#fff" strokeWidth={4} />
          <rect x={8} y={8} width={584 * w} height={48} rx={24} fill={w > 0.7 ? '#4cd08a' : '#ff9f43'} />
        </g>
        <Label x={540} y={690} text={w < 0.6 ? 'Papa Ka Wazan: Aadha' : 'Papa Ka Wazan'} size={52} />
      </Frame>
    </AbsoluteFill>
  );
};

// 6. Mummy is late: papa bows and feeds the chick from his throat; mummy appears far away at the end
const EmFeed: React.FC<V> = ({f, dur}) => {
  const b = (Math.sin(f * 0.18) + 1) / 2;
  const back = interpolate(f, [dur * 0.55, dur], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Polar t={f} />
      <Snow t={f} n={30} />
      <Frame>
        <Emperor x={170 + back * 60} y={1180} s={0.3 + back * 0.12} t={f} phase={3} />
        <Emperor x={560} y={1520} s={1.5} t={f} chick={1} thin={0.76} bow={0.6 + b * 0.4} />
        {[0, 1, 2].map(i => (
          <circle key={i} cx={575 + i * 10} cy={1300 + ((f * 3 + i * 20) % 60)} r={9} fill="#fff4d0" opacity={0.85} />
        ))}
        <Label x={560} y={790} text="Gale Se Khana" color={GOLD} size={58} />
        <Label x={250} y={1060} text="Mummy" size={40} op={back} />
      </Frame>
    </AbsoluteFill>
  );
};

// 7. END (loop): papa with the egg again, big and warm, like the hook, so the loop runs straight back in
const EmEnd: React.FC<V> = ({f, dur}) => {
  const z = interpolate(f, [0, dur], [1.55, 1.7], clamp);
  return (
    <AbsoluteFill>
      <Polar t={f} />
      <Snow t={f} n={45} />
      <Frame>
        <Emperor x={540} y={1530} s={z} t={f} egg={1} />
        <path d="M790,860 c-30,-44 -100,-10 -60,40 l60,56 l60,-56 c40,-50 -30,-84 -60,-40 Z" fill={RED}
          transform={`translate(0 ${Math.sin(f * 0.15) * 8})`} />
      </Frame>
    </AbsoluteFill>
  );
};

export const EMPEROR_VISUALS: Record<string, React.FC<V>> = {
  em_hook: EmHook, em_handoff: EmHandoff, em_storm: EmStorm, em_huddle: EmHuddle, em_hatch: EmHatch, em_feed: EmFeed, em_end: EmEnd,
};
