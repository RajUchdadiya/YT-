import React from 'react';
import {AbsoluteFill, interpolate, random, spring, Easing} from 'remotion';
import {Placed, Portrait, Warrior, WheelProp, LOOKS, Pose, GROUND} from './Warrior';
import {Backdrop, Effects, W, Fire, ArmyRow} from './Backdrops';
import {TITLE_FONT, FONT, fitSize, textWidth} from '../parts/Text';

export type SetProps = {sc: any; t: number; dur: number; f: number; fps: number; ranks: Record<string, [string, string, number[]]>; honours: [string, string, string][]};
const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const CREAM = '#fbefd5', GOLDC = '#f5b942';

// Gold gradient display text. Generous line-height + padding so Hindi matras are never clipped.
export const GoldText: React.FC<{text: string; size: number; style?: React.CSSProperties; color?: string}> = ({text, size, style, color}) => (
  <div style={{
    fontFamily: TITLE_FONT, fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', lineHeight: 1.55, padding: '0.3em 0.25em 0.2em', margin: '-0.3em 0 -0.2em',
    background: color ? undefined : 'linear-gradient(180deg, #fff3c4 0%, #ffd25a 45%, #e0901c 100%)', color: color || 'transparent',
    WebkitBackgroundClip: color ? undefined : 'text', backgroundClip: color ? undefined : 'text',
    filter: 'drop-shadow(0 4px 0 rgba(60,20,0,0.9)) drop-shadow(0 0 18px rgba(0,0,0,0.6))', ...style,
  }}>{text}</div>
);
const Body: React.FC<{text: string; size: number; color?: string; style?: React.CSSProperties}> = ({text, size, color = CREAM, style}) => (
  <div style={{fontFamily: FONT, fontSize: size, fontWeight: 700, color, whiteSpace: 'nowrap', lineHeight: 1.5, textShadow: '0 3px 10px rgba(0,0,0,0.9)', ...style}}>{text}</div>
);

// Dark red stage with a slowly turning golden mandala: the backdrop of cards and reveals.
export const Void: React.FC<{t: number; hue?: string; cx?: number}> = ({t, hue = '#5a1408', cx = 960}) => (
  <AbsoluteFill>
    <svg width={W} height={1080}>
      <defs>
        <radialGradient id="vd" cx={cx / W} cy="0.5" r="0.75"><stop offset="0" stopColor={hue} /><stop offset="0.6" stopColor="#1a0704" /><stop offset="1" stopColor="#080302" /></radialGradient>
      </defs>
      <rect width={W} height={1080} fill="url(#vd)" />
      <g transform={`translate(${cx} 540) rotate(${t * 6})`} opacity={0.22} stroke="#f5b942" fill="none">
        {[220, 330, 440, 560].map((r, i) => <circle key={r} r={r} strokeWidth={i % 2 ? 2 : 4} strokeDasharray={i % 2 ? '4 14' : undefined} />)}
        {Array.from({length: 24}).map((_, i) => <path key={i} d="M0,-440 Q30,-380 0,-330 Q-30,-380 0,-440 Z" transform={`rotate(${i * 15})`} strokeWidth={2} />)}
      </g>
      {Array.from({length: 30}).map((_, i) => {
        const k = (t * (20 + random(`v${i}`) * 30) + random(`vo${i}`) * 1080) % 1080;
        return <circle key={i} cx={random(`vx${i}`) * W} cy={1080 - k} r={2 + random(`vr${i}`) * 2} fill="#ffb347" opacity={0.6 * (1 - k / 1080)} />;
      })}
    </svg>
  </AbsoluteFill>
);

const Scene: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={W} height={1080} style={{position: 'absolute'}}>{children}</svg>;

const SIGNATURE: Record<string, [Pose, string?]> = {
  arjun: ['draw', 'shoot'], karna: ['draw', 'shoot'], bhishma: ['draw', 'shoot'], drona: ['draw', 'shoot'], abhimanyu: ['draw', 'shoot'],
  bhim: ['raise', 'swing'], duryodhan: ['raise', 'swing'], satyaki: ['raise', 'swing'], ghatotkach: ['roar'], ashwatthama: ['curse'],
};

// ---------- RANK reveal: "नंबर 10" slams in, the warrior appears in a spotlight ----------
const Rank: React.FC<SetProps> = ({sc, t, f, fps}) => {
  const rank = sc.rank as number;
  const k = spring({frame: f, fps, config: {damping: 10, mass: 0.6}});
  const nameK = interpolate(t, [0.5, 1.0], [0, 1], cl);
  const [pose, anim] = SIGNATURE[sc.who] || ['stand'];
  const heroIn = interpolate(t, [0.15, 0.8], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const one = rank === 1;
  return (
    <AbsoluteFill>
      <Void t={t} cx={1300} hue={one ? '#7a4a08' : '#5a1408'} />
      <Scene>
        <ellipse cx={1300} cy={GROUND} rx={360} ry={50} fill="#ffcf7a" opacity={0.25} />
        <path d={`M1300,-50 L1040,${GROUND} L1560,${GROUND} Z`} fill="#ffe3a8" opacity={0.12} />
        <g opacity={heroIn} transform={`translate(${(1 - heroIn) * 120} 0)`}>
          <Placed who={sc.who} x={1300 / W} s={sc.who === 'ghatotkach' ? 1.15 : 1.45} pose={pose} anim={anim} t={t} y={GROUND + 60} />
        </g>
      </Scene>
      <AbsoluteFill style={{left: 120, top: 100, width: 820, alignItems: 'flex-start'}}>
        <Body text="नंबर" size={70} color={GOLDC} style={{opacity: k, marginLeft: 20}} />
        <div style={{transform: `scale(${2.2 - 1.2 * k})`, transformOrigin: 'left center', marginTop: -40}}>
          <GoldText text={String(rank)} size={one ? 400 : 360} />
        </div>
        <div style={{opacity: nameK, transform: `translateY(${(1 - nameK) * 30}px)`, marginTop: -30}}>
          <GoldText text={sc.name} size={fitSize(sc.name, 130, 760)} color={CREAM} />
          {sc.alt && <Body text={sc.alt} size={fitSize(sc.alt, 54, 760, '700', 30)} color={GOLDC} style={{marginTop: 6}} />}
        </div>
      </AbsoluteFill>
      {t < 0.5 && <AbsoluteFill style={{background: '#fff1c8', opacity: 0.7 * (1 - t / 0.5)}} />}
    </AbsoluteFill>
  );
};

// ---------- VERDICT card: portrait + 5 stat bars ----------
export const CRIT = ['अस्त्र ज्ञान', 'प्रसिद्ध जीत', 'अकेले जीत', 'रण-नीति', 'धर्म'];
const Verdict: React.FC<SetProps> = ({sc, t, ranks}) => {
  const [who, name, stats] = ranks[String(sc.rank)];
  const inK = interpolate(t, [0, 0.6], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill>
      <Void t={t} cx={520} />
      <AbsoluteFill style={{opacity: inK}}>
        <div style={{position: 'absolute', left: 170, top: 210, width: 560, height: 560, borderRadius: '50%', overflow: 'hidden',
          border: '10px solid #f5b942', boxShadow: '0 0 60px rgba(245,185,66,0.5)', background: 'radial-gradient(circle, #8a3a14, #2a0c04)'}}>
          <div style={{position: 'absolute', left: 0, top: 40}}><Portrait who={who} size={560} t={t} /></div>
        </div>
        <div style={{position: 'absolute', left: 330, top: 700, width: 240, height: 120, borderRadius: 24, background: '#2a0c04', border: '6px solid #f5b942', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <GoldText text={`#${sc.rank}`} size={84} />
        </div>
        <div style={{position: 'absolute', left: 860, top: 150}}>
          <GoldText text={name} size={fitSize(name, 120, 900)} />
        </div>
        {CRIT.map((c, i) => {
          const p = interpolate(t, [0.6 + i * 0.35, 1.4 + i * 0.35], [0, stats[i] / 10], {...cl, easing: Easing.out(Easing.cubic)});
          return (
            <div key={c} style={{position: 'absolute', left: 870, top: 370 + i * 112, width: 900, height: 90, display: 'flex', alignItems: 'center'}}>
              <Body text={c} size={46} style={{width: 280}} />
              <div style={{width: 520, height: 34, borderRadius: 17, background: 'rgba(255,255,255,0.12)', border: '3px solid rgba(245,185,66,0.6)', overflow: 'hidden'}}>
                <div style={{width: `${p * 100}%`, height: '100%', borderRadius: 17, background: 'linear-gradient(90deg,#e0901c,#ffd25a,#fff3c4)', boxShadow: '0 0 18px #ffb347'}} />
              </div>
              <Body text={`${Math.round(p * 10)}`} size={46} color={GOLDC} style={{marginLeft: 26}} />
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- the 5 criteria, each pops in when it is said ----------
const CritIcon: React.FC<{i: number; t: number}> = ({i, t}) => {
  const s = '#ffd25a';
  return (
    <svg width={200} height={200} viewBox="-100 -100 200 200">
      <circle r={92} fill="#2a0c04" stroke={s} strokeWidth={6} />
      {i === 0 && <g><path d="M-30,-60 Q40,0 -30,60" stroke={s} strokeWidth={8} fill="none" /><line x1={-30} y1={-60} x2={-30} y2={60} stroke="#fff" strokeWidth={2} />
        <line x1={-50} y1={0} x2={50} y2={0} stroke={s} strokeWidth={6} /><path d="M50,-10 L72,0 L50,10 Z" fill="#7ef0ff" /><circle cx={60} cy={0} r={18 + 4 * Math.sin(t * 6)} fill="#7ef0ff" opacity={0.35} /></g>}
      {i === 1 && <g fill={s}><path d="M-40,-50 L40,-50 L32,0 Q0,30 -32,0 Z" /><rect x={-8} y={18} width={16} height={26} /><rect x={-34} y={44} width={68} height={14} rx={4} /><path d="M-40,-44 Q-72,-40 -60,-10 Q-48,4 -34,-4" stroke={s} strokeWidth={6} fill="none" /><path d="M40,-44 Q72,-40 60,-10 Q48,4 34,-4" stroke={s} strokeWidth={6} fill="none" /></g>}
      {i === 2 && <g><circle cx={-30} cy={-20} r={18} fill={s} /><rect x={-44} y={0} width={28} height={50} rx={10} fill={s} />
        {[[30, -40], [55, -10], [30, 20], [60, 40], [20, 55]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r={10} fill="#a85a3a" />)}</g>}
      {i === 3 && <g stroke={s} strokeWidth={4} fill="none">{[-40, 0, 40].map(x => <line key={x} x1={x} y1={-60} x2={x} y2={60} opacity={0.5} />)}{[-40, 0, 40].map(y => <line key={`y${y}`} x1={-60} y1={y} x2={60} y2={y} opacity={0.5} />)}
        <path d="M-50,40 Q-10,40 0,0 Q10,-40 50,-40" strokeWidth={7} /><path d="M38,-52 L56,-40 L38,-28" strokeWidth={7} /></g>}
      {i === 4 && <g transform={`rotate(${t * 30})`}><circle r={54} stroke={s} strokeWidth={8} fill="none" /><circle r={12} fill={s} />{Array.from({length: 8}).map((_, k) => <line key={k} x1={0} y1={0} x2={0} y2={-54} stroke={s} strokeWidth={6} transform={`rotate(${k * 45})`} />)}</g>}
    </svg>
  );
};
const Criteria: React.FC<SetProps> = ({sc, t, fps}) => {
  const marks: number[] = sc.marks?.length ? sc.marks : [0.5, 1.5, 2.5, 3.5, 4.5];
  return (
    <AbsoluteFill>
      <Void t={t} />
      <AbsoluteFill style={{top: 120, height: 'auto', alignItems: 'center'}}><GoldText text="रैंकिंग के 5 पैमाने" size={96} /></AbsoluteFill>
      {CRIT.map((c, i) => {
        const k = spring({frame: Math.round((t - marks[i] + 0.1) * fps), fps, config: {damping: 12}});
        return (
          <div key={c} style={{position: 'absolute', left: 110 + i * 350, top: 400, width: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, k), transform: `translateY(${(1 - k) * 80}px) scale(${0.6 + 0.4 * k})`}}>
            <CritIcon i={i} t={t} />
            <Body text={c} size={fitSize(c, 50, 290, '700', 30)} style={{marginTop: 24}} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Comment: React.FC<SetProps> = ({t}) => {
  const k = interpolate(t, [0, 0.6], [0, 1], cl);
  const dots = Math.floor(t * 3) % 4;
  return (
    <AbsoluteFill>
      <Void t={t} />
      <Scene>
        <g transform={`translate(960 470) scale(${0.7 + 0.3 * k})`} opacity={k}>
          <path d="M-420,-200 Q-420,-250 -370,-250 L370,-250 Q420,-250 420,-200 L420,120 Q420,170 370,170 L-120,170 L-240,280 L-220,170 L-370,170 Q-420,170 -420,120 Z" fill="#fbefd5" stroke="#f5b942" strokeWidth={10} />
          {[0, 1, 2].map(i => <circle key={i} cx={-60 + i * 60} cy={60} r={18} fill={i < dots ? '#8a2a10' : '#d8c4a0'} />)}
        </g>
      </Scene>
      <AbsoluteFill style={{top: 300, height: 'auto', alignItems: 'center', opacity: k}}><GoldText text="आपकी राय?" size={130} color="#5a1408" style={{filter: 'none'}} /></AbsoluteFill>
      <AbsoluteFill style={{top: 820, height: 'auto', alignItems: 'center', opacity: k}}><Body text="कमेंट में ज़रूर लिखिए" size={60} /></AbsoluteFill>
    </AbsoluteFill>
  );
};

const Countdown: React.FC<SetProps> = ({sc, t, f, fps}) => {
  const k = spring({frame: f, fps, config: {damping: 9, mass: 0.7}});
  return (
    <AbsoluteFill>
      <Void t={t} />
      <Scene>
        <g transform={`translate(960 560) rotate(${t * 60})`}>
          <circle r={330} fill="none" stroke="#f5b942" strokeWidth={8} strokeDasharray="60 30" opacity={0.7} />
          <circle r={380} fill="none" stroke="#f5b942" strokeWidth={3} opacity={0.4} />
        </g>
      </Scene>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <Body text="शुरू करते हैं" size={64} color={GOLDC} style={{marginTop: -60}} />
        <div style={{transform: `scale(${2 - k})`}}><GoldText text={String(sc.n)} size={380} /></div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- opening: title card over a stormy battlefield ----------
const Title: React.FC<SetProps> = ({t, f, fps}) => {
  const k = spring({frame: f, fps, config: {damping: 12, mass: 0.8}});
  const k2 = interpolate(t, [0.8, 1.4], [0, 1], cl);
  return (
    <AbsoluteFill>
      <Backdrop bg="field" mood="storm" t={t} pan={0} army id="title" />
      <Scene>
        <Placed who="arjun" x={0.16} s={1.25} pose="draw" t={t} sil="#140804" />
        <Placed who="karna" x={0.84} s={1.25} pose="draw" t={t} flip sil="#140804" />
      </Scene>
      <Effects fx={['embers', 'dust']} t={t} dur={9} front />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.55), rgba(0,0,0,0) 60%)'}}>
        <div style={{transform: `scale(${1.6 - 0.6 * k})`, opacity: Math.min(1, k * 1.5), display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <Body text="महाभारत के" size={80} color={CREAM} />
          <GoldText text="10 महायोद्धा" size={190} />
        </div>
        <Body text="कौन कितने नंबर पर?" size={64} color={GOLDC} style={{opacity: k2, marginTop: 10}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- ten dark silhouettes and a big question mark ----------
const LINE = ['satyaki', 'ghatotkach', 'abhimanyu', 'duryodhan', 'ashwatthama', 'bhim', 'drona', 'bhishma', 'karna', 'arjun'];
const Lineup: React.FC<SetProps> = ({t}) => {
  const sweep = 960 + Math.sin(t * 0.9) * 700;
  return (
    <AbsoluteFill>
      <Backdrop bg="field" mood="dusk" t={t} pan={0} id="line" />
      <Scene>
        <path d={`M${sweep},-40 L${sweep - 220},1080 L${sweep + 220},1080 Z`} fill="#ffe3a8" opacity={0.14} />
        {LINE.map((w, i) => <Placed key={w} who={w} x={0.07 + i * 0.096} s={0.62} pose="stand" t={t} seed={i} sil={Math.abs(sweep - (0.07 + i * 0.096) * W) < 140 ? '#3a1a0c' : '#120604'} />)}
      </Scene>
      <AbsoluteFill style={{top: 60, height: 'auto', alignItems: 'center'}}>
        <div style={{transform: `scale(${1 + 0.06 * Math.sin(t * 4)})`}}><GoldText text="?" size={300} /></div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- ranking board: ranks >= upto are revealed ----------
const Board: React.FC<SetProps> = ({sc, t, ranks, fps}) => {
  const upto = sc.upto ?? 11;
  return (
    <AbsoluteFill>
      <Void t={t} />
      <AbsoluteFill style={{top: 40, height: 'auto', alignItems: 'center'}}><GoldText text="महाभारत के 10 महायोद्धा" size={78} /></AbsoluteFill>
      {Array.from({length: 10}).map((_, i) => {
        const r = i + 1, col = i < 5 ? 0 : 1, row = i % 5;
        const [who, name] = ranks[String(r)];
        const shown = r >= upto;
        const k = spring({frame: Math.round((t - 0.25 - (10 - r) * 0.18) * fps), fps, config: {damping: 14}});
        const top = r === 1 && !shown;
        return (
          <div key={r} style={{position: 'absolute', left: 170 + col * 820, top: 190 + row * 168, width: 760, height: 140, borderRadius: 26, display: 'flex', alignItems: 'center',
            background: r === 1 ? 'linear-gradient(90deg,#7a4a08,#3a1a04)' : 'rgba(40,12,4,0.85)', border: `4px solid ${r === 1 ? '#ffd25a' : 'rgba(245,185,66,0.55)'}`,
            opacity: Math.min(1, k), transform: `translateX(${(1 - k) * (col ? 120 : -120)}px)`, boxShadow: top ? `0 0 ${30 + 20 * Math.sin(t * 5)}px #ffb347` : undefined}}>
            <div style={{width: 130, textAlign: 'center'}}><GoldText text={`${r}`} size={84} /></div>
            <div style={{width: 130, height: 130, borderRadius: '50%', overflow: 'hidden', background: '#5a2008', border: '3px solid #f5b942'}}>
              <div style={{marginTop: 8}}><Portrait who={who} size={130} t={t} sil={shown ? undefined : '#160604'} /></div>
            </div>
            <Body text={shown ? name : '?'} size={shown ? fitSize(name, 64, 440, '700', 36) : 70} color={shown ? CREAM : GOLDC} style={{marginLeft: 36}} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- chakravyuh seen from above; a glowing hero fights his way in ----------
const Chakravyuh: React.FC<SetProps> = ({sc, t, dur}) => {
  const build = !!sc.build;
  const rings = 7;
  const p = interpolate(t, [0.6, dur - 0.6], [0, 1], cl);
  const hero = build ? null : sc.who;
  // hero path: spiral from the outside to the centre
  const ang = -Math.PI / 2 + p * Math.PI * 3.2, rad = 470 - p * 400;
  const hx = 960 + Math.cos(ang) * rad * 1.15, hy = 560 + Math.sin(ang) * rad * 0.62;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #6a4a2a, #2a1a0c 70%)'}} />
      <Scene>
        <g transform="translate(960 560) scale(1.15 0.62)">
          {Array.from({length: rings}).map((_, r) => {
            const R = 80 + r * 66, n = 14 + r * 7;
            const vis = build ? interpolate(t, [0.4 + r * 0.5, 0.9 + r * 0.5], [0, 1], cl) : 1;
            return (
              <g key={r} transform={`rotate(${(r % 2 ? -1 : 1) * t * (10 - r)})`} opacity={vis}>
                <circle r={R} fill="none" stroke="#f5b942" strokeWidth={2} opacity={0.35} />
                {Array.from({length: n}).map((_, i) => {
                  const a = (i / n) * Math.PI * 2;
                  if (i === 0) return null; // the single gap in each ring
                  return <g key={i} transform={`translate(${Math.cos(a) * R} ${Math.sin(a) * R})`}>
                    <circle r={9} fill={r % 2 ? '#8a1e1e' : '#3a3a5a'} stroke="#140804" strokeWidth={2} />
                    <line x1={0} y1={0} x2={Math.cos(a) * 16} y2={Math.sin(a) * 16} stroke="#d8d8d8" strokeWidth={2} />
                  </g>;
                })}
              </g>
            );
          })}
          <circle r={40} fill="#f5b942" opacity={0.6 + 0.3 * Math.sin(t * 4)} />
        </g>
        {hero && <g>
          <circle cx={hx} cy={hy} r={60 + 10 * Math.sin(t * 8)} fill="#7ef0ff" opacity={0.25} />
          <circle cx={hx} cy={hy} r={20} fill="#fff" stroke="#7ef0ff" strokeWidth={6} />
          {Array.from({length: 6}).map((_, i) => {
            const k = ((t * 2 + i / 6) % 1);
            return <circle key={i} cx={hx + Math.cos(i) * 60 * k} cy={hy + Math.sin(i * 2) * 40 * k} r={6 * (1 - k)} fill="#ffd54f" />;
          })}
        </g>}
      </Scene>
      <AbsoluteFill style={{top: 40, height: 'auto', alignItems: 'center'}}><GoldText text="चक्रव्यूह" size={96} /></AbsoluteFill>
      <div style={{position: 'absolute', right: 60, top: 560, width: 330, height: 330, borderRadius: '50%', overflow: 'hidden', border: '8px solid #f5b942', background: 'radial-gradient(circle,#8a3a14,#2a0c04)'}}>
        <div style={{marginTop: 30}}><Portrait who={sc.who} size={330} t={t} /></div>
      </div>
      {hero && <div style={{position: 'absolute', right: 60, top: 900, width: 330, textAlign: 'center'}}><Body text={sc.name} size={52} color={GOLDC} /></div>}
    </AbsoluteFill>
  );
};

// ---------- a hero surrounded by named warriors who appear one by one ----------
const SPOTS: [number, number][] = [[0.13, 0.78], [0.86, 0.78], [0.27, 0.7], [0.73, 0.7], [0.07, 0.62], [0.93, 0.62], [0.5, 0.55]];
const Surround: React.FC<SetProps> = ({sc, t}) => {
  const marks: number[] = sc.marks || [];
  const foes: [string, string][] = sc.foes || [];
  return (
    <AbsoluteFill>
      <Backdrop bg="field" mood="dusk" t={t} pan={0} army id="sur" />
      <Scene>
        {foes.map(([w], i) => {
          const [x, s] = SPOTS[i % SPOTS.length];
          const k = interpolate(t, [marks[i] ?? i, (marks[i] ?? i) + 0.4], [0, 1], cl);
          return <g key={w} opacity={k}><Placed who={w} x={x} s={s} pose={i % 2 ? 'raise' : 'draw'} t={t} flip={x > 0.5} seed={i} y={GROUND - (1 - s) * 260} /></g>;
        })}
        <circle cx={960} cy={620} r={260} fill="#7ef0ff" opacity={0.08 + 0.04 * Math.sin(t * 3)} />
        <Placed who={sc.who} x={0.5} s={1.05} pose="draw" anim="shoot" t={t} />
      </Scene>
      {foes.map(([w, n], i) => {
        const [x, s] = SPOTS[i % SPOTS.length];
        const k = interpolate(t, [marks[i] ?? i, (marks[i] ?? i) + 0.3], [0, 1], cl);
        const y = GROUND - (1 - s) * 260 - 560 * s;
        return <div key={n} style={{position: 'absolute', left: x * W - 160, top: y - 70, width: 320, textAlign: 'center', opacity: k}}>
          <span style={{background: 'rgba(40,10,4,0.85)', border: '3px solid #f5b942', borderRadius: 16, padding: '2px 18px', fontFamily: FONT, fontWeight: 700, fontSize: 36, color: CREAM, lineHeight: 1.6}}>{n}</span>
        </div>;
      })}
      <Effects fx={['dust']} t={t} dur={10} front />
    </AbsoluteFill>
  );
};

// ---------- tally: hero + the names he defeated ----------
const Tally: React.FC<SetProps> = ({sc, t}) => {
  const marks: number[] = sc.marks || [];
  const names: string[] = sc.names || [];
  const [pose, anim] = SIGNATURE[sc.who] || ['stand'];
  return (
    <AbsoluteFill>
      <Void t={t} cx={500} />
      <Scene><Placed who={sc.who} x={0.26} s={1.35} pose={pose} anim={anim} t={t} y={GROUND + 60} /></Scene>
      {names.map((n, i) => {
        const at = marks[i] ?? 0.5 + i;
        const k = interpolate(t, [at, at + 0.35], [0, 1], {...cl, easing: Easing.out(Easing.back(1.6))});
        const stamp = interpolate(t, [at + 0.35, at + 0.6], [2, 1], cl);
        return (
          <div key={n} style={{position: 'absolute', left: 900, top: 160 + i * 200, width: 860, height: 160, borderRadius: 26, background: 'rgba(40,12,4,0.88)', border: '4px solid rgba(245,185,66,0.7)',
            display: 'flex', alignItems: 'center', opacity: k, transform: `translateX(${(1 - k) * 200}px)`}}>
            <GoldText text={n} size={fitSize(n, 84, 520)} color={CREAM} style={{marginLeft: 40}} />
            <div style={{position: 'absolute', right: 40, transform: `rotate(-12deg) scale(${stamp})`, opacity: t > at + 0.35 ? 1 : 0, border: '5px solid #e53935', borderRadius: 14, padding: '0 18px'}}>
              <Body text="पराजित" size={46} color="#ff5a4a" style={{textShadow: 'none'}} />
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- a divine weapon charges up and fires ----------
const Astra: React.FC<SetProps> = ({sc, t, dur}) => {
  const col = sc.color || '#7ef0ff';
  const fire = dur * 0.45;
  const charge = interpolate(t, [0.2, fire], [0, 1], cl);
  const beam = interpolate(t, [fire, fire + 0.35], [0, 1], cl);
  const fade = interpolate(t, [fire + 0.4, dur], [1, 0.35], cl);
  const shake = t > fire && t < fire + 0.6 ? Math.sin(t * 90) * 10 * (1 - (t - fire) / 0.6) : 0;
  const hx = 0.24 * W + 175 * 1.15 * 0.95, hy = GROUND - (246 + 140 + 8) * 1.15 * 0.95;
  const big = sc.big ? 1.5 : 1;
  return (
    <AbsoluteFill style={{transform: `translate(${shake}px, ${-shake * 0.5}px)`}}>
      <Backdrop bg="field" mood={sc.big ? 'storm' : 'night'} t={t} pan={0} id={`as${sc.name}`} />
      <Scene>
        <Placed who={sc.who} x={0.24} s={1.15} pose="draw" t={t} />
        <circle cx={hx} cy={hy} r={(30 + 120 * charge) * big} fill={col} opacity={0.25 * charge * fade} />
        <circle cx={hx} cy={hy} r={(10 + 40 * charge) * big} fill="#fff" opacity={0.85 * charge * (t < fire + 0.2 ? 1 : fade)} />
        {Array.from({length: 10}).map((_, i) => {
          const a = (i / 10) * Math.PI * 2 + t * 3, r = 160 * (1 - ((t * 1.4 + i / 10) % 1)) * big;
          return t < fire ? <circle key={i} cx={hx + Math.cos(a) * r} cy={hy + Math.sin(a) * r} r={5} fill={col} opacity={charge} /> : null;
        })}
        {beam > 0 && <g opacity={fade}>
          <rect x={hx} y={hy - 50 * big} width={(W - hx + 40) * beam} height={100 * big} fill={col} opacity={0.35} rx={50} />
          <rect x={hx} y={hy - 16 * big} width={(W - hx + 40) * beam} height={32 * big} fill="#fff" rx={16} />
        </g>}
      </Scene>
      {beam > 0 && <AbsoluteFill style={{background: col, mixBlendMode: 'screen', opacity: 0.45 * (1 - beam * 0.6) * fade}} />}
      <AbsoluteFill style={{top: 60, height: 'auto', alignItems: 'center'}}>
        <GoldText text={sc.name} size={fitSize(sc.name, 120, 1500)} style={{opacity: interpolate(t, [0.3, 0.9], [0, 1], cl)}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- Karna hurls the Vasavi shakti at the giant Ghatotkach (no gore: he fades in light) ----------
const Shakti: React.FC<SetProps> = ({sc, t, dur}) => {
  const throwAt = dur * 0.38, hit = throwAt + 0.7;
  const pose: Pose = t < throwAt ? 'raise' : 'hurl';
  const sp = interpolate(t, [throwAt, hit], [0, 1], {...cl, easing: Easing.in(Easing.quad)});
  const sx = 0.22 * W + 100, sy = 420, ex = 0.74 * W, ey = 360;
  const x = sx + (ex - sx) * sp, y = sy + (ey - sy) * sp - Math.sin(sp * Math.PI) * 90;
  const after = interpolate(t, [hit, hit + 1.2], [0, 1], cl);
  return (
    <AbsoluteFill>
      <Backdrop bg="field" mood="night" t={t} pan={0} army id="sk" />
      <Scene>
        <g opacity={1 - after * 0.85} transform={`translate(0 ${after * 60})`}><Placed who="ghatotkach" x={0.74} s={1.25} pose="roar" t={t} flip /></g>
        <Placed who="karna" x={0.22} s={1.1} pose={pose} t={t} />
        {t < throwAt && <g>
          <circle cx={0.22 * W + 30} cy={260} r={50 + 10 * Math.sin(t * 9)} fill="#ffe27a" opacity={0.4} />
        </g>}
        {sp > 0 && sp < 1 && <g>
          <line x1={x - 260} y1={y + 30} x2={x} y2={y} stroke="#ffe27a" strokeWidth={22} opacity={0.35} strokeLinecap="round" />
          <g transform={`translate(${x} ${y}) rotate(${-6 + sp * 12})`}>
            <rect x={-150} y={-5} width={160} height={10} fill="#fff4c8" />
            <path d="M10,-16 L60,0 L10,16 Z" fill="#fff" />
            <circle cx={30} cy={0} r={40} fill="#ffe27a" opacity={0.5} />
          </g>
        </g>}
      </Scene>
      {t > hit && <AbsoluteFill style={{background: 'radial-gradient(circle at 74% 40%, #fff6d0, rgba(255,200,90,0.6) 30%, rgba(0,0,0,0) 70%)', opacity: Math.max(0, 1 - (t - hit) / 1.4)}} />}
      <Effects fx={['embers']} t={t} dur={dur} front />
    </AbsoluteFill>
  );
};

// ---------- side-view war chariot with galloping horses ----------
const Horse: React.FC<{x: number; t: number; i: number}> = ({x, t, i}) => {
  const g = t * 9 + i * 1.3, leg = (k: number) => Math.sin(g + k) * 28;
  return (
    <g transform={`translate(${x} ${GROUND - 205 + Math.abs(Math.sin(g)) * -10}) scale(1.35)`}>
      {[0, 1.5, 3, 4.5].map((k, j) => <line key={j} x1={-60 + (j % 2) * 30 + (j > 1 ? 70 : 0)} y1={20} x2={-60 + (j % 2) * 30 + (j > 1 ? 70 : 0) + leg(k)} y2={150} stroke="#1d0f07" strokeWidth={16} strokeLinecap="round" />)}
      {[0, 1.5, 3, 4.5].map((k, j) => <line key={`b${j}`} x1={-60 + (j % 2) * 30 + (j > 1 ? 70 : 0)} y1={20} x2={-60 + (j % 2) * 30 + (j > 1 ? 70 : 0) + leg(k)} y2={150} stroke="#f2ece0" strokeWidth={10} strokeLinecap="round" />)}
      <ellipse cx={0} cy={0} rx={100} ry={50} fill="#f2ece0" stroke="#1d0f07" strokeWidth={4} />
      <path d="M70,-20 Q110,-100 150,-90 L170,-60 Q130,-60 110,0 Z" fill="#f2ece0" stroke="#1d0f07" strokeWidth={4} />
      <path d={`M80,-40 Q100,-110 130,-96`} stroke="#c9952f" strokeWidth={10} fill="none" />
      <path d={`M-98,-10 Q-150,${10 + Math.sin(g) * 20} -170,40`} stroke="#d8cfc0" strokeWidth={14} fill="none" strokeLinecap="round" />
      <circle cx={150} cy={-78} r={4} fill="#1d0f07" />
      <rect x={-40} y={-50} width={80} height={14} fill="#c62828" />
    </g>
  );
};
const Chariot: React.FC<SetProps> = ({sc, t, dur}) => {
  const who = sc.who, driver = sc.driver || 'soldier';
  const cx = 720;
  return (
    <AbsoluteFill>
      <Backdrop bg="field" mood={who === 'arjun' ? 'dawn' : 'dusk'} t={t} pan={-t * 80} army id={`ch${who}`} />
      <Effects fx={[...(sc.fx || []), ...(sc.glow ? ['divine'] : [])]} t={t} dur={dur} front={false} />
      <Scene>
        {/* ground scrolling */}
        {Array.from({length: 12}).map((_, i) => {
          const x = ((i * 200 - t * 600) % 2400 + 2400) % 2400 - 200;
          return <line key={i} x1={x} y1={GROUND + 40} x2={x + 90} y2={GROUND + 40} stroke="#2a180c" strokeWidth={5} opacity={0.5} />;
        })}
        {[1230, 1500].map((x, i) => <Horse key={i} x={x} t={t} i={i} />)}
        <line x1={cx + 180} y1={GROUND - 170} x2={1180} y2={GROUND - 160} stroke="#5a3a1e" strokeWidth={12} />
        {/* the chariot */}
        <g>
          <line x1={cx - 140} y1={GROUND - 560} x2={cx - 140} y2={GROUND - 200} stroke="#5a3a1e" strokeWidth={12} />
          {who === 'arjun' ? (
            <g transform={`translate(${cx - 140} ${GROUND - 560})`}>
              <path d={`M0,0 Q70,${Math.sin(t * 5) * 14} 150,0 L150,90 Q70,${90 + Math.sin(t * 5) * 14} 0,90 Z`} fill="#e65100" stroke="#1d0f07" strokeWidth={4} />
              {/* Hanuman ji on the flag: a simple monkey-face emblem */}
              <circle cx={75} cy={45} r={30} fill="#ffb74d" stroke="#5a2a0a" strokeWidth={3} />
              <ellipse cx={75} cy={56} rx={18} ry={13} fill="#ffe0b2" />
              <circle cx={65} cy={40} r={4} fill="#1d0f07" /><circle cx={85} cy={40} r={4} fill="#1d0f07" />
              <path d="M60,16 L75,4 L90,16 Z" fill="#f2b636" />
            </g>
          ) : <path d={`M${cx - 140},${GROUND - 560} q60,${Math.sin(t * 5) * 10} 120,0 l0,60 q-60,${Math.sin(t * 5) * 10} -120,0 Z`} fill="#8e1e22" stroke="#1d0f07" strokeWidth={3} />}
          <Placed who={who} x={(cx - 40) / W} y={GROUND - 210} s={0.92} pose="draw" anim="shoot" t={t} />
          <Placed who={driver} x={(cx + 120) / W} y={GROUND - 190} s={0.7} pose="kneel" t={t} />
          <path d={`M${cx - 200},${GROUND - 300} L${cx + 200},${GROUND - 300} L${cx + 170},${GROUND - 190} L${cx - 180},${GROUND - 190} Z`} fill="#c9952f" stroke="#1d0f07" strokeWidth={5} />
          <path d={`M${cx - 170},${GROUND - 270} L${cx + 170},${GROUND - 270}`} stroke="#7a4a10" strokeWidth={6} />
          {[-120, -40, 40, 120].map(dx => <circle key={dx} cx={cx + dx} cy={GROUND - 245} r={14} fill="#e53935" stroke="#1d0f07" strokeWidth={3} />)}
          <WheelProp x={cx - 60} y={GROUND - 110} r={110} t={t} spin />
        </g>
      </Scene>
      <Effects fx={['dust']} t={t} dur={dur} front />
    </AbsoluteFill>
  );
};

// ---------- Bhishma on the bed of arrows ----------
const ArrowBed: React.FC<SetProps> = ({t}) => (
  <AbsoluteFill>
    <Backdrop bg="field" mood="sunset" t={t} pan={0} id="ab" />
    <Effects fx={['divine']} t={t} dur={10} front={false} />
    <Scene>
      {Array.from({length: 26}).map((_, i) => {
        const x = 640 + i * 26, lean = -14 + random(`ab${i}`) * 28;
        return <g key={i} transform={`translate(${x} ${GROUND}) rotate(${lean})`}>
          <line x1={0} y1={0} x2={0} y2={-250} stroke="#3a2614" strokeWidth={5} />
          <path d="M-8,-250 L0,-232 L8,-250 L0,-262 Z" fill="#c62828" />
        </g>;
      })}
      <g transform={`translate(${1000} ${GROUND - 262}) rotate(-90)`}>
        <Warrior who="bhishma" pose="stand" t={t * 0.3} expr="calm" />
      </g>
      <Placed who="arjun" x={0.18} s={0.8} pose="kneel" t={t} expr="sad" sil="#2a1208" />
      <Placed who="yudhishthir" x={0.82} s={0.8} pose="kneel" t={t} flip expr="sad" sil="#2a1208" />
    </Scene>
  </AbsoluteFill>
);

// ---------- Karna gives away his golden armour and earrings ----------
const Kavach: React.FC<SetProps> = ({t, dur}) => {
  const p = interpolate(t, [dur * 0.15, dur * 0.7], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
  const look = p > 0.15 ? {...LOOKS.karna, armour: undefined, glowArmour: false, kundal: false} : undefined;
  const x = 0.36 * W + (0.66 * W - 0.36 * W) * p, y = 520 - Math.sin(p * Math.PI) * 180;
  return (
    <AbsoluteFill>
      <Backdrop bg="river" mood="dawn" t={t} pan={0} id="kv" />
      <Scene>
        <Placed who="karna" x={0.36} s={1.1} pose="bless" t={t} look={look} />
        <Placed who="indra" x={0.68} s={1.05} pose="bless" t={t} flip />
        {p > 0.05 && p < 0.98 && <g transform={`translate(${x} ${y})`}>
          <circle r={110} fill="#ffe27a" opacity={0.35} />
          <path d="M-50,-60 L50,-60 Q62,0 36,60 L-36,60 Q-62,0 -50,-60 Z" fill="#ffd24a" stroke="#fff4c8" strokeWidth={5} />
          <circle cx={-80} cy={-40} r={16} fill="#ffe066" stroke="#fff" strokeWidth={3} />
          <circle cx={80} cy={-40} r={16} fill="#ffe066" stroke="#fff" strokeWidth={3} />
        </g>}
      </Scene>
      <Effects fx={['embers']} t={t} dur={dur} front />
    </AbsoluteFill>
  );
};

// ---------- Jayadrath: sun sinking, Arjun's last arrow ----------
const Sunset: React.FC<SetProps> = ({t, dur}) => {
  const p = t / dur;
  const sunY = 300 + p * 330;
  const shot = dur * 0.68;
  const ap = interpolate(t, [shot, shot + 0.5], [0, 1], cl);
  return (
    <AbsoluteFill>
      <svg width={W} height={1080} style={{position: 'absolute'}}>
        <defs><linearGradient id="ss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1f1030" /><stop offset="0.6" stopColor={p > 0.7 ? '#8a2a1a' : '#e0602a'} /><stop offset="1" stopColor="#ffb050" /></linearGradient></defs>
        <rect width={W} height={1080} fill="url(#ss)" />
        <circle cx={1180} cy={sunY} r={600} fill="#ffb050" opacity={0.25} />
        <circle cx={1180} cy={sunY} r={170} fill="#ffdf7a" />
        <rect y={620} width={W} height={460} fill="#3a1e10" />
        <ArmyRow t={t} y={640} color="#2a140a" scale={0.9} />
      </svg>
      <Scene>
        <Placed who="arjun" x={0.26} s={1.1} pose="draw" t={t} anim={t < shot ? undefined : undefined} />
        <g opacity={1 - ap * 0.8}><Placed who="jayadrath" x={0.8} s={1} pose={ap >= 1 ? 'kneel' : 'stand'} t={t} flip /></g>
        {ap > 0 && ap < 1 && <g transform={`translate(${0.3 * W + ap * 0.45 * W} 470)`}>
          <line x1={-300} y1={0} x2={0} y2={0} stroke="#fff4c8" strokeWidth={10} opacity={0.5} />
          <path d="M0,-10 L30,0 L0,10 Z" fill="#fff" />
        </g>}
      </Scene>
      <AbsoluteFill style={{top: 60, height: 'auto', alignItems: 'center'}}><Body text="सूरज डूबने से पहले" size={64} color={GOLDC} /></AbsoluteFill>
      <Effects fx={['dust', 'embers']} t={t} dur={dur} front />
    </AbsoluteFill>
  );
};

// ---------- split-screen face-off ----------
const VS: React.FC<SetProps> = ({sc, t, f, fps}) => {
  const k = spring({frame: f - 6, fps, config: {damping: 9}});
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(110deg, #0d3b66 0%, #1a5f8a 48%, #8a2a0a 52%, #d2601a 100%)'}} />
      <Scene>
        <path d="M1000,0 L920,1080" stroke="#fff4c8" strokeWidth={10 + 4 * Math.sin(t * 8)} />
        <Placed who={sc.l} x={0.24} s={1.25} pose="draw" anim="shoot" t={t} />
        <Placed who={sc.r} x={0.76} s={1.25} pose="draw" anim="shoot" t={t + 0.9} flip />
      </Scene>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{transform: `scale(${2.5 - 1.5 * k})`, opacity: Math.min(1, k)}}><GoldText text="VS" size={220} /></div>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 260, top: 960}}><GoldText text={LOOKNAME[sc.l]} size={72} color={CREAM} /></div>
      <div style={{position: 'absolute', right: 260, top: 960}}><GoldText text={LOOKNAME[sc.r]} size={72} color={CREAM} /></div>
      <Effects fx={['embers']} t={t} dur={10} front />
    </AbsoluteFill>
  );
};
const LOOKNAME: Record<string, string> = {arjun: 'अर्जुन', karna: 'कर्ण', bhishma: 'भीष्म'};

// ---------- Virat war: Arjun alone against six maharathis ----------
const OneVsMany: React.FC<SetProps> = ({sc, t, dur}) => {
  const marks: number[] = sc.marks || [];
  const foes: [string, string][] = sc.foes || [];
  const end = marks[foes.length] ?? dur * 0.85;
  const wave = interpolate(t, [end - 0.3, end + 0.8], [0, 1], cl);
  return (
    <AbsoluteFill>
      <Backdrop bg="field" mood="day" t={t} pan={0} army id="ovm" />
      <Scene>
        {foes.map(([w], i) => {
          const at = marks[i] ?? i;
          const k = interpolate(t, [at, at + 0.4], [0, 1], cl);
          const row = i % 2, x = 0.46 + Math.floor(i / 2) * 0.17 + row * 0.08, s = row ? 0.72 : 0.85;
          return <g key={w} opacity={k}><Placed who={w} x={x} s={s} pose={wave >= 0.6 ? 'kneel' : 'raise'} t={t} flip seed={i} y={GROUND - row * 110} expr={wave >= 0.6 ? 'sad' : 'angry'} /></g>;
        })}
        <Placed who="arjun" x={0.18} s={1.15} pose="draw" anim="shoot" t={t} />
        {wave > 0 && wave < 1 && <circle cx={0.25 * W} cy={540} r={wave * 1800} fill="none" stroke="#fff1c0" strokeWidth={60 * (1 - wave)} opacity={1 - wave} />}
      </Scene>
      {foes.map(([w, n], i) => {
        const at = marks[i] ?? i;
        const k = interpolate(t, [at, at + 0.3], [0, 1], cl);
        const row = i % 2, x = 0.46 + Math.floor(i / 2) * 0.17 + row * 0.08;
        return <div key={n} style={{position: 'absolute', left: x * W - 130, top: row ? 300 : 120, width: 260, textAlign: 'center', opacity: k}}>
          <span style={{background: 'rgba(40,10,4,0.85)', border: '3px solid #f5b942', borderRadius: 14, padding: '2px 16px', fontFamily: FONT, fontWeight: 700, fontSize: 34, color: CREAM, lineHeight: 1.6}}>{n}</span>
        </div>;
      })}
      <AbsoluteFill style={{top: 30, left: 80, height: 'auto'}}><GoldText text="अकेला अर्जुन" size={70} /></AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- lamps going out: a gentle way to tell who died that night ----------
const Lamps: React.FC<SetProps> = ({sc, t}) => {
  const names: string[] = sc.names || [];
  const marks: number[] = sc.marks || [];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 70%, #2a1424, #06040a 70%)'}} />
      <Scene>
        {names.map((_, i) => {
          const at = marks[i] ?? i, x = 960 + (i - (names.length - 1) / 2) * 520;
          const lit = interpolate(t, [at, at + 0.3], [0, 1], cl) * interpolate(t, [at + 1.6, at + 2.8], [1, 0.3], cl);
          return <g key={i} transform={`translate(${x} 640)`}>
            <circle cx={0} cy={-60} r={180} fill="#ffb347" opacity={0.22 * lit} />
            <path d="M-70,0 Q0,60 70,0 Q60,30 0,36 Q-60,30 -70,0 Z" fill="#a0522d" stroke="#3a1a0a" strokeWidth={4} />
            <path d={`M0,-6 Q-16,-30 0,${-6 - 80 * lit - 6 * Math.sin(t * 9)} Q16,-30 0,-6 Z`} fill="#ffd54f" opacity={Math.max(0.1, lit)} />
            {lit < 0.3 && <path d={`M0,-10 q-20,-60 10,-120`} stroke="#9a9aa8" strokeWidth={4} fill="none" opacity={0.3} />}
          </g>;
        })}
      </Scene>
      {names.map((n, i) => {
        const at = marks[i] ?? i, x = 960 + (i - (names.length - 1) / 2) * 520;
        return <div key={n} style={{position: 'absolute', left: x - 240, top: 760, width: 480, textAlign: 'center', opacity: interpolate(t, [at, at + 0.4], [0, 1], cl)}}>
          <Body text={n} size={fitSize(n, 54, 470, '700', 30)} />
        </div>;
      })}
    </AbsoluteFill>
  );
};

// ---------- learning the chakravyuh before birth ----------
const Womb: React.FC<SetProps> = ({t, dur}) => {
  const noExit = interpolate(t, [dur * 0.55, dur * 0.7], [0, 1], cl);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, #5a1a4a, #12040e 70%)'}} />
      <Scene>
        <g transform="translate(960 540)">
          {Array.from({length: 6}).map((_, r) => <circle key={r} r={120 + r * 60} fill="none" stroke="#f5b942" strokeWidth={3} strokeDasharray={`${300 + r * 60} 60`} transform={`rotate(${(r % 2 ? -1 : 1) * t * 20 + r * 30})`} opacity={0.6} />)}
          <circle r={190} fill="#ffb3a0" opacity={0.18 + 0.05 * Math.sin(t * 2)} />
          <circle r={110} fill="#f4c2a8" opacity={0.85} />
          <g transform={`rotate(${Math.sin(t) * 4})`}>
            <circle cx={-10} cy={-34} r={34} fill="#e8a880" />
            <path d="M-20,0 Q-70,40 -20,70 Q40,90 40,30 Q30,-10 -20,0 Z" fill="#e8a880" />
          </g>
          <circle r={460} fill="none" stroke="#ff4a3a" strokeWidth={10} strokeDasharray="40 30" opacity={noExit * (0.6 + 0.3 * Math.sin(t * 6))} />
        </g>
      </Scene>
      <AbsoluteFill style={{top: 50, height: 'auto', alignItems: 'center', opacity: noExit}}><Body text="अंदर जाना आता था, बाहर निकलना नहीं" size={56} color="#ffb3a0" /></AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- honourable mentions ----------
const Honour: React.FC<SetProps> = ({sc, t, honours}) => {
  const focus = sc.focus ?? -1;
  return (
    <AbsoluteFill>
      <Void t={t} />
      <AbsoluteFill style={{top: 40, height: 'auto', alignItems: 'center'}}><GoldText text="ये भी याद रखने लायक़" size={84} /></AbsoluteFill>
      {honours.map(([who, name, tag], i) => {
        const on = focus === -1 || focus === i;
        const k = focus === -1 ? interpolate(t, [0.3 + i * 0.4, 0.8 + i * 0.4], [0, 1], cl) : 1;
        const s = focus === i ? 1.1 : 1;
        return (
          <div key={who} style={{position: 'absolute', left: 120 + i * 430, top: 230, width: 390, height: 700, borderRadius: 30, background: 'rgba(40,12,4,0.9)',
            border: `5px solid ${focus === i ? '#ffd25a' : 'rgba(245,185,66,0.5)'}`, opacity: k * (on ? 1 : 0.35), transform: `scale(${s})`,
            boxShadow: focus === i ? '0 0 50px rgba(255,180,70,0.6)' : undefined, display: 'flex', flexDirection: 'column', alignItems: 'center', overflow: 'hidden'}}>
            <div style={{marginTop: 30, width: 330, height: 330, borderRadius: '50%', overflow: 'hidden', background: 'radial-gradient(circle,#8a3a14,#2a0c04)', border: '4px solid #f5b942'}}>
              <div style={{marginTop: 20}}><Portrait who={who} size={330} t={t} /></div>
            </div>
            <GoldText text={name} size={fitSize(name, 72, 360)} style={{marginTop: 40}} />
            <Body text={tag} size={fitSize(tag, 42, 350, '700', 28)} color={CREAM} style={{marginTop: 10}} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Poll: React.FC<SetProps> = ({t}) => {
  const who = [['arjun', 'अर्जुन'], ['karna', 'कर्ण'], ['bhishma', 'भीष्म']];
  return (
    <AbsoluteFill>
      <Void t={t} />
      <AbsoluteFill style={{top: 40, height: 'auto', alignItems: 'center'}}><GoldText text="आपका नंबर 1 कौन?" size={100} /></AbsoluteFill>
      {who.map(([w, n], i) => {
        const v = 0.5 + 0.35 * Math.sin(t * 1.3 + i * 2);
        return (
          <div key={w} style={{position: 'absolute', left: 230 + i * 520, top: 240, width: 420, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <div style={{width: 380, height: 380, borderRadius: '50%', overflow: 'hidden', border: '8px solid #f5b942', background: 'radial-gradient(circle,#8a3a14,#2a0c04)'}}>
              <div style={{marginTop: 26}}><Portrait who={w} size={380} t={t} /></div>
            </div>
            <GoldText text={n} size={80} color={CREAM} style={{marginTop: 20}} />
            <div style={{width: 380, height: 30, borderRadius: 15, background: 'rgba(255,255,255,0.12)', marginTop: 20, overflow: 'hidden'}}>
              <div style={{width: `${v * 100}%`, height: '100%', background: 'linear-gradient(90deg,#e0901c,#ffd25a)'}} />
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Outro: React.FC<SetProps> = ({t, dur}) => {
  const jai = interpolate(t, [dur - 2.6, dur - 2.0], [0, 1], cl);
  const btn = (i: number) => interpolate(t, [dur * 0.25 + i * 0.6, dur * 0.25 + i * 0.6 + 0.4], [0, 1], cl);
  return (
    <AbsoluteFill>
      <Backdrop bg="heaven" t={t} pan={0} id="out" />
      <Effects fx={['divine']} t={t} dur={dur} front={false} />
      <Scene><Placed who="krishna" x={0.73} s={1.2} pose="bless" t={t} flip /></Scene>
      <div style={{position: 'absolute', left: 120, top: 160, opacity: 1 - jai}}>
        <GoldText text="कमेंट में लिखिए:" size={74} color="#5a1408" style={{filter: 'none'}} />
        <GoldText text="आपका टॉप 3" size={130} />
        {['लाइक', 'शेयर', 'सब्सक्राइब'].map((b, i) => (
          <div key={b} style={{marginTop: 26, opacity: btn(i), transform: `translateX(${(1 - btn(i)) * -80}px)`, display: 'inline-block', marginRight: 24,
            background: i === 2 ? '#c62828' : '#5a1408', borderRadius: 18, padding: '6px 34px', border: '4px solid #f5b942'}}>
            <Body text={b} size={50} style={{textShadow: 'none'}} />
          </div>
        ))}
      </div>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: jai, background: `rgba(30,8,2,${0.55 * jai})`}}>
        <GoldText text="जय श्री कृष्ण" size={170} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const SETS: Record<string, React.FC<SetProps>> = {
  rank: Rank, verdict: Verdict, criteria: Criteria, comment: Comment, countdown: Countdown, title: Title, lineup: Lineup, board: Board,
  chakravyuh: Chakravyuh, surround: Surround, tally: Tally, astra: Astra, shakti: Shakti, chariot: Chariot, arrowbed: ArrowBed,
  kavach: Kavach, sunset: Sunset, vs: VS, onevsmany: OneVsMany, lamps: Lamps, womb: Womb, honour: Honour, poll: Poll, outro: Outro,
};
export {Fire};
