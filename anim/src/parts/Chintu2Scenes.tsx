import React from 'react';
import {AbsoluteFill, interpolate, random, spring, Easing} from 'remotion';
import {TITLE_FONT, GOLD} from './Text';
import {Chintu, Frame, Txt, Forest, FgGrass, Holo, LevelUp, Orbs, Burst, HpBar, CYAN} from './ChintuScenes';
import {Scene} from '../types';

// "Reborn As A Kamzor Chooha", Episode 2 (Hindi channel, 2026-12-17). Owner's brief: a harder fight, Chintu gets hurt
// (one arm broken), suspense to the end, a sudden turn. Enemy: a tokay gecko (real: bites hard and holds on). Ep 1's
// Zeher Kavach is useless (no venom). Chintu falls to 5% HP, then remembers the real weakness: wet gecko feet lose
// their grip (Stark et al., Univ. of Akron, 2012-13). He splashes dew on the wall, the gecko slides off. Power 2:
// "Deewar Pe Chalna". The arm stays broken for the Ep 3 teaser. Cartoon damage only: sling, plaster, HP bar; no blood.
type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const GK = '#6f88bf', GK_D = '#4a5f92', GK_SPOT = '#ff8a3a', GK_RIM = '#bcd2ff';
const RED = '#ff4a3a';

// ---------------------------------------------------------------- old stone wall (the "deewar") on the right half
const Wall: React.FC<{t: number; wet?: number; x0?: number}> = ({t, wet = 0, x0 = 560}) => (
  <g>
    <path d={`M${x0},260 L1090,230 L1090,1420 L${x0 - 10},1420 Z`} fill="#8c7a64" />
    {Array.from({length: 16}).map((_, r) => Array.from({length: 4}).map((_, c) => {
      const off = r % 2 ? 70 : 0, x = x0 + c * 140 - off, y = 270 + r * 72;
      return <rect key={`${r}${c}`} x={Math.max(x0, x) + 4} y={y} width={132} height={64} rx={10}
        fill={(r + c) % 3 === 0 ? '#a08c72' : (r + c) % 3 === 1 ? '#96826a' : '#ab977c'} />;
    }))}
    <path d={`M${x0},260 L${x0 - 10},1420`} stroke="#ffd79a" strokeWidth={10} opacity={0.6} />
    {[[640, 520, 90], [900, 860, 120], [700, 1180, 100], [980, 400, 80]].map(([x, y, r], i) => (
      <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.45} fill="#5d7a2a" opacity={0.7} />
    ))}
    <path d="M760,300 L790,380 L770,440 L810,520" stroke="#4d3e2e" strokeWidth={5} fill="none" />
    {/* hanging vine */}
    <path d={`M1040,230 C${1000 + Math.sin(t * 0.04) * 10},500 ${1060 + Math.sin(t * 0.04) * 10},800 1020,1100`} stroke="#3e6a20" strokeWidth={10} fill="none" />
    {[380, 560, 760, 950].map((y, i) => <ellipse key={i} cx={1030 + (i % 2 ? -26 : 22)} cy={y} rx={30} ry={14} transform={`rotate(${i % 2 ? 30 : -30} ${1030} ${y})`} fill="#5d8a2a" />)}
    {/* wet shine after the splash */}
    {wet > 0 && Array.from({length: 9}).map((_, i) => (
      <path key={i} d={`M${640 + i * 45},${620 + (i % 3) * 60} l6,${160 + (i % 4) * 50}`} stroke="#d8f4ff" strokeWidth={8} strokeLinecap="round" opacity={0.7 * wet} />
    ))}
  </g>
);

// ---------------------------------------------------------------- TOKAY GECKO, top-down view, head toward -y, origin at
// the body centre, ~760 px long. open: mouth; walk: leg cycle; slip: legs flail + drops fly off the toes; dazed: stars.
export const Gecko: React.FC<{t: number; open?: number; walk?: number; slip?: number; dazed?: number}> = ({t, open = 0, walk = 0, slip = 0, dazed = 0}) => {
  const ph = Math.sin(t * 0.45) * walk;
  const flail = slip ? Math.sin(t * 1.4) * 30 * slip : 0;
  const leg = (x: number, y: number, sd: number, fwd: number, k: number) => {
    const a = sd * (fwd > 0 ? -40 : 40) + fwd * ph * 22 + flail * (k % 2 ? 1 : -1);
    return (
      <g transform={`translate(${x} ${y}) rotate(${a})`}>
        <path d={`M0,0 L${sd * 110},${fwd * -30} L${sd * 150},${fwd * -70}`} stroke={GK_D} strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {[-2, -1, 0, 1, 2].map(i => {
          const ta = (i * 22 - 90 * fwd) * Math.PI / 180;
          const tx = sd * 150 + Math.cos(ta) * 40 * sd, ty = fwd * -70 + Math.sin(ta) * 40;
          return <g key={i}><line x1={sd * 150} y1={fwd * -70} x2={tx} y2={ty} stroke={GK_D} strokeWidth={10} strokeLinecap="round" /><circle cx={tx} cy={ty} r={11} fill={GK} stroke={GK_D} strokeWidth={3} /></g>;
        })}
        {slip > 0.2 && [0, 1, 2].map(i => <circle key={i} cx={sd * (170 + i * 18)} cy={fwd * -70 + 20 + i * 24 + ((t * 6) % 30)} r={7} fill="#cdefff" opacity={slip} />)}
      </g>
    );
  };
  return (
    <g>
      {/* tail */}
      <path d={`M0,200 C${40 + flail},320 ${-60 + Math.sin(t * 0.1) * 40},420 ${30 + Math.sin(t * 0.1) * 50},560`} stroke={GK} strokeWidth={64} fill="none" strokeLinecap="round" />
      {[260, 330, 400, 470].map((y, i) => <circle key={i} cx={(i % 2 ? -14 : 16) + Math.sin(t * 0.1) * (i * 8)} cy={y} r={11} fill={GK_SPOT} />)}
      {leg(-60, -120, -1, 1, 0)}{leg(60, -120, 1, 1, 1)}{leg(-60, 140, -1, -1, 1)}{leg(60, 140, 1, -1, 0)}
      {/* body */}
      <ellipse cx={0} cy={10} rx={110} ry={220} fill={GK} />
      <path d="M-96,-120 C-110,0 -100,140 -60,210" stroke={GK_RIM} strokeWidth={8} fill="none" opacity={0.7} />
      {Array.from({length: 16}).map((_, i) => <circle key={i} cx={(random(`gs${i}`) - 0.5) * 170} cy={-160 + random(`gy${i}`) * 340} r={10 + random(`gr${i}`) * 8} fill={GK_SPOT} />)}
      {/* head */}
      <g transform="translate(0 -240)">
        <path d="M-96,40 C-110,-40 -70,-130 0,-140 C70,-130 110,-40 96,40 C70,70 -70,70 -96,40 Z" fill={GK} />
        {open > 0.05 && <g>
          <path d={`M-74,-90 C-50,${-150 - open * 40} 50,${-150 - open * 40} 74,-90 C40,-110 -40,-110 -74,-90 Z`} fill="#7a1a24" />
          {Array.from({length: 9}).map((_, i) => <path key={i} d={`M${-60 + i * 15},-104 l6,${-12 - open * 6} l6,${12 + open * 6} Z`} fill="#fff" />)}
        </g>}
        {[-1, 1].map(sd => (
          <g key={sd} transform={`translate(${sd * 82} -40)`}>
            <circle r={40} fill="#e8e05a" stroke={GK_D} strokeWidth={6} />
            <ellipse rx={7} ry={30} fill="#141008" />
            <circle cx={-10} cy={-14} r={7} fill="#fff" />
            <path d={`M${-sd * 34},-44 L${sd * 30},-30`} stroke={GK_D} strokeWidth={12} strokeLinecap="round" />
          </g>
        ))}
        {[-24, 0, 24].map(x => <circle key={x} cx={x} cy={-20} r={9} fill={GK_SPOT} />)}
      </g>
      {dazed > 0 && [0, 1, 2].map(i => {
        const aa = t * 0.2 + i * 2.1;
        return <path key={i} d="M0,-14 L4,-4 L14,-4 L6,3 L9,13 L0,7 L-9,13 L-6,3 L-14,-4 L-4,-4 Z" transform={`translate(${Math.cos(aa) * 120} ${-330 + Math.sin(aa) * 30}) scale(2)`} fill={GOLD} opacity={dazed} />;
      })}
    </g>
  );
};

// big leaf with dew drops (tilt: 0 level .. 1 tipped by Chintu's kick)
const DewLeaf: React.FC<{x: number; y: number; tilt?: number; t: number}> = ({x, y, tilt = 0, t}) => (
  <g transform={`translate(${x} ${y}) rotate(${-10 - tilt * 40})`}>
    <path d="M0,0 C30,-40 80,-60 120,-50" stroke="#4e7a1e" strokeWidth={10} fill="none" />
    <path d="M100,-50 C160,-140 320,-150 400,-70 C320,-10 170,0 100,-50 Z" fill="#6aa22a" stroke="#3e6a14" strokeWidth={5} />
    <path d="M110,-50 C200,-80 300,-86 396,-70" stroke="#a6d45a" strokeWidth={5} fill="none" />
    {tilt < 0.3 && [[180, -84], [240, -96], [300, -90], [350, -76], [270, -66]].map(([cx, cy], i) => (
      <g key={i}><circle cx={cx} cy={cy} r={15} fill="#cdefff" opacity={0.9} /><circle cx={cx - 5} cy={cy - 5} r={5} fill="#fff" /></g>
    ))}
  </g>
);
const Banner: React.FC<{y: number; text: string; f: number; c?: string}> = ({y, text, f, c = RED}) => (
  <g opacity={(Math.floor(f / 4) % 2) ? 1 : 0.55}>
    <rect x={190} y={y - 58} width={700} height={84} rx={16} fill="rgba(60,0,0,0.75)" stroke={c} strokeWidth={6} />
    <Txt x={540} y={y} text={text} size={56} color={c} font={TITLE_FONT} stroke="#200000" sw={10} />
  </g>
);

// ================================================================ SCENES
// 1. HOOK: hurt Chintu (arm in a sling, plaster, sweat, red 10% HP) faces a huge tokay gecko upside down on the wall.
const Ep2Hook: React.FC<V> = ({f}) => (
  <AbsoluteFill>
    <Forest t={f + 60} mood="gold" />
    <Frame>
      <Wall t={f} />
      <g transform={`translate(${790 + Math.sin(f * 0.2) * 6} 930) rotate(165) scale(0.95)`}><Gecko t={f} open={0.6 + 0.4 * Math.abs(Math.sin(f * 0.25))} walk={0.3} /></g>
      <g transform="translate(330 1435) scale(1.3)"><Chintu t={f} expr="brave" sling bandage sweat={1} shake={0.25} /></g>
      <HpBar x={300} y={790} w={480} v={0.1} label="Chintu HP 10%" />
      {(Math.floor(f / 5) % 2) === 0 && <rect x={296} y={786} width={488} height={42} rx={21} fill="none" stroke={RED} strokeWidth={6} />}
    </Frame>
    <FgGrass t={f} />
  </AbsoluteFill>
);

// 2. THE BITE: the gecko lunges and clamps Chintu's arm. CRACK. HP 100 -> 10. "ZEHER KAVACH: BEKAAR".
const Ep2Bite: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const lunge = interpolate(p, [0.15, 0.4], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const crack = interpolate(p, [0.4, 0.55], [0, 1], clamp);
  const hp = interpolate(p, [0.4, 0.62], [1, 0.1], clamp);
  const broken = p > 0.45;
  const shake = p > 0.4 && p < 0.58 ? 12 : 0;
  return (
    <AbsoluteFill style={{transform: `translate(${Math.sin(f * 3) * shake}px, ${Math.cos(f * 2.6) * shake}px)`}}>
      <Forest t={f + 120} mood="gold" />
      <AbsoluteFill style={{background: `rgba(255,40,20,${0.25 * crack * (1 - crack * 0.5)})`}} />
      <Frame>
        <Wall t={f} />
        <g transform="translate(320 1435) scale(1.3)"><Chintu t={f} expr={broken ? 'ouch' : 'scared'} sling={broken} bandage={broken} shake={broken ? 1 : 0} /></g>
        <g transform={`translate(${800 - lunge * 290} ${900 + lunge * 270}) rotate(${165 + lunge * 60}) scale(0.95)`}><Gecko t={f} open={lunge > 0.9 ? 0.2 : 0.9} walk={1} /></g>
        <Burst x={420} y={1160} k={crack < 1 ? crack : 0} c="#ffffff" />
        {crack > 0 && p < 0.85 && <Txt x={560} y={1010 - crack * 40} text="CRACK!" size={96} color="#fff2a0" font={TITLE_FONT} stroke="#4a0a00" sw={14} />}
        <HpBar x={200} y={700} w={680} v={hp} label="Chintu HP" />
        {p > 0.6 && <g>
          <rect x={190} y={770} width={700} height={84} rx={16} fill="rgba(40,0,0,0.78)" stroke={RED} strokeWidth={5} />
          <Txt x={540} y={827} text="ZEHER KAVACH: BEKAAR" size={50} color={RED} font={TITLE_FONT} stroke="#200000" sw={8} />
        </g>}
      </Frame>
      <FgGrass t={f} />
    </AbsoluteFill>
  );
};

// 3. THE FALL: the gecko races up the wall; Chintu tumbles off the rock, lands hard; WARNING, HP 5%.
const Ep2Fall: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const up = interpolate(p, [0, 0.6], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const fall = interpolate(p, [0.2, 0.5], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const land = interpolate(p, [0.5, 0.6], [0, 1], clamp);
  return (
    <AbsoluteFill style={{transform: `translateY(${land > 0 && land < 1 ? Math.sin(f * 4) * 10 : 0}px)`}}>
      <Forest t={f + 180} mood="gold" />
      <AbsoluteFill style={{background: `rgba(120,0,0,${0.18 * land})`}} />
      <Frame>
        <Wall t={f} />
        <g transform={`translate(840 ${1200 - up * 200}) rotate(${5 + Math.sin(f * 0.6) * 4}) scale(0.85)`}><Gecko t={f} walk={1} /></g>
        {/* rock Chintu falls from */}
        <path d="M130,1290 C140,1180 400,1170 430,1290 Z" fill="#7d6a58" />
        <g transform={`translate(${290 + fall * 40} ${1200 + fall * 240}) rotate(${fall * 75}) scale(1.15)`}><Chintu t={f} expr={land > 0 ? 'ouch' : 'scared'} sling bandage sweat={1} /></g>
        {land > 0 && Array.from({length: 10}).map((_, i) => (
          <circle key={i} cx={330 + (random(`du${i}`) - 0.5) * 300 * land} cy={1430 - random(`dv${i}`) * 120 * land} r={20 + random(`dw${i}`) * 20} fill="#d8c09a" opacity={0.6 * (1 - land * 0.6)} />
        ))}
        <HpBar x={200} y={700} w={680} v={land > 0 ? 0.05 : 0.1} label="Chintu HP" />
        {p > 0.55 && <Banner y={845} text="WARNING: HP 5%" f={f} />}
      </Frame>
      <FgGrass t={f} />
    </AbsoluteFill>
  );
};

// 4. SUDDEN IDEA: flash; close-up, Chintu's eyes light up; fact card: wet gecko feet lose their grip.
const Ep2Idea: React.FC<V> = ({f, dur, fps}) => {
  const p = f / Math.max(1, dur);
  const flash = interpolate(f, [0, 3, 10], [0.9, 0.6, 0], clamp);
  const pop = spring({frame: f - 2, fps, config: {damping: 10}});
  return (
    <AbsoluteFill>
      <Forest t={f + 240} mood="gold" />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 70%, rgba(255,240,170,0.55) 0%, rgba(0,0,0,0) 55%)', mixBlendMode: 'screen'}} />
      <Frame>
        {/* speed rays behind the close-up */}
        {Array.from({length: 18}).map((_, i) => <path key={i} d="M-12,0 L0,-900 L12,0 Z" transform={`translate(540 1420) rotate(${i * 20 + f * 0.6})`} fill="#fff6c8" opacity={0.18} />)}
        <g transform={`translate(540 ${1780}) scale(${1.9 + 0.1 * pop})`}><Chintu t={f} expr="brave" eyes={1} sling bandage /></g>
        {/* the "!" */}
        <g transform={`translate(830 1000) scale(${pop})`}><Txt x={0} y={0} text="!" size={170} color="#ffe36a" font={TITLE_FONT} stroke="#4a2a00" sw={14} /></g>
        <Holo x={190} y={630} w={700} h={210} f={f} at={Math.round(dur * 0.25)} color={GOLD}>
          <Txt x={350} y={64} text="Asli Jungle Ka Sach" size={50} color={GOLD} font={TITLE_FONT} stroke="#2a1a00" sw={8} />
          <Txt x={350} y={126} text="Gecko Ke Pair Geele Hon" size={48} color="#fff" stroke="#2a1a00" sw={6} />
          <Txt x={350} y={182} text="To Pakad Khatam" size={48} color={CYAN} stroke="#002a3a" sw={6} />
        </Holo>
      </Frame>
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
    </AbsoluteFill>
  );
};

// 5. SPLASH: Chintu kicks the dew leaf, drops arc onto the wall, the gecko slips, slides and crashes: DHADAAM.
const Ep2Splash: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const kick = interpolate(p, [0.05, 0.15], [0, 1], clamp);
  const drops = interpolate(p, [0.12, 0.38], [0, 1], clamp);
  const slide = interpolate(p, [0.38, 0.72], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const boom = interpolate(p, [0.72, 0.85], [0, 1], clamp);
  return (
    <AbsoluteFill style={{transform: `translateY(${boom > 0 && boom < 1 ? Math.sin(f * 4) * 14 : 0}px)`}}>
      <Forest t={f + 300} mood="gold" />
      <Frame>
        <Wall t={f} wet={drops} />
        <g transform={`translate(${800 + Math.sin(f * 0.9) * 20 * slide} ${780 + slide * 520}) rotate(${170 + slide * 40 + Math.sin(f * 0.8) * 10 * slide}) scale(0.9)`}>
          <Gecko t={f} slip={slide > 0 ? 1 : drops} open={slide * 0.8} dazed={boom} />
        </g>
        {drops > 0 && drops < 1 && Array.from({length: 18}).map((_, i) => {
          const e = Math.min(1, drops * 1.2 - (i % 6) * 0.03);
          if (e <= 0) return null;
          const x0 = 640, y0 = 1200, x1 = 650 + (i % 6) * 55, y1 = 650 + Math.floor(i / 6) * 110;
          const x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e - Math.sin(e * Math.PI) * 260;
          return <g key={i}><circle cx={x} cy={y} r={14} fill="#cdefff" /><circle cx={x - 4} cy={y - 4} r={4} fill="#fff" /></g>;
        })}
        <g transform="translate(280 1435) scale(1.25)"><Chintu t={f} expr="brave" sling bandage eyes={0.6} /></g>
        <DewLeaf x={420} y={1330} tilt={kick} t={f} />
        {slide > 0.1 && boom === 0 && <Txt x={600} y={980} text="PHISLA!" size={84} color="#cdefff" font={TITLE_FONT} stroke="#002a3a" sw={12} />}
        <Burst x={820} y={1320} k={boom < 1 ? boom : 0} c="#ffe0a0" />
        {boom > 0 && <Txt x={640} y={1060 - boom * 30} text="DHADAAM!" size={100} color="#ffd84a" font={TITLE_FONT} stroke="#4a1a00" sw={14} />}
      </Frame>
      <FgGrass t={f} />
    </AbsoluteFill>
  );
};

// 6. LEVEL UP: dazed gecko, gold orbs into Chintu (arm still in a sling), LEVEL UP + NEW POWER: Deewar Pe Chalna.
const PawIcon: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={10} rx={22} ry={18} fill={GOLD} stroke="#5a2a00" strokeWidth={4} />
    {[[-24, -16], [-8, -26], [8, -26], [24, -16]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={9} fill={GOLD} stroke="#5a2a00" strokeWidth={3} />)}
  </g>
);
const Ep2Level: React.FC<V> = ({f, dur, fps}) => {
  const lvl = Math.round(dur * 0.2);
  return (
    <AbsoluteFill>
      <Forest t={f + 360} mood="gold" />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 35% 62%, rgba(255,220,120,0.4) 0%, rgba(0,0,0,0) 55%)', mixBlendMode: 'screen'}} />
      <Frame>
        <Wall t={f} wet={0.6} />
        <g transform="translate(820 1330) rotate(100) scale(0.8)"><Gecko t={f} dazed={1} /></g>
        <Orbs f={f} at={4} x1={820} y1={1250} x2={320} y2={1150} n={16} />
        <g transform="translate(320 1440) scale(1.1)"><Chintu t={f} expr="brave" glow={1} gc={GOLD} eyes={1} sling bandage /></g>
        <LevelUp f={f} at={lvl} y={680} fps={fps} />
        <Holo x={195} y={760} w={690} h={160} f={f} at={lvl + 12} color={GOLD}>
          <Txt x={345} y={58} text="NEW POWER UNLOCKED" size={48} color={GOLD} font={TITLE_FONT} stroke="#2a1a00" sw={8} />
          <PawIcon x={150} y={118} />
          <Txt x={380} y={130} text="Deewar Pe Chalna" size={56} color="#fff" stroke="#2a1a00" sw={6} />
        </Holo>
      </Frame>
      <FgGrass t={f} />
    </AbsoluteFill>
  );
};

// 7. NEXT: dusk; Chintu looks at his broken arm ("HAATH: TOOTA"), then the next target: the electric eel. Loops to the hook.
const Ep2Next: React.FC<V> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const zap = (Math.floor(f / 3) % 4) === 0;
  return (
    <AbsoluteFill>
      <Forest t={f + 420} mood="dusk" />
      <Frame>
        <g transform="translate(330 1440) scale(1.25)"><Chintu t={f} expr={p < 0.4 ? 'scared' : 'brave'} sling bandage sweat={p < 0.4 ? 1 : 0} eyes={p < 0.4 ? 0 : 0.7} /></g>
        <g>
          <rect x={470} y={1120} width={330} height={70} rx={14} fill="rgba(60,0,0,0.75)" stroke={RED} strokeWidth={5} />
          <Txt x={635} y={1170} text="HAATH: TOOTA" size={44} color={RED} font={TITLE_FONT} stroke="#200000" sw={8} />
        </g>
        <Holo x={190} y={630} w={700} h={210} f={f} at={Math.round(dur * 0.35)}>
          <Txt x={350} y={64} text="AGLA LEVEL" size={56} color={CYAN} font={TITLE_FONT} stroke="#002a3a" sw={10} />
          <g transform="translate(200 146)">
            <path d="M-120,0 C-80,-30 -20,30 30,0 C70,-24 110,10 130,-6 C110,20 70,26 30,16 C-20,40 -80,-14 -120,0 Z" fill="#0e3a4a" stroke={CYAN} strokeWidth={4} />
            {zap && <path d="M-40,-40 L-20,-10 L-34,-8 L-10,30" stroke="#fff36a" strokeWidth={6} fill="none" />}
          </g>
          <Txt x={490} y={160} text="Bijli Machhli" size={48} color="#fff" stroke="#002a3a" sw={6} />
        </Holo>
      </Frame>
      <FgGrass t={f} />
    </AbsoluteFill>
  );
};

export const CHINTU2_VISUALS: Record<string, React.FC<V>> = {
  c2_hook: Ep2Hook, c2_bite: Ep2Bite, c2_fall: Ep2Fall, c2_idea: Ep2Idea, c2_splash: Ep2Splash, c2_level: Ep2Level, c2_next: Ep2Next,
};
