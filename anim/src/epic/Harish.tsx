import React from 'react';
import {AbsoluteFill, interpolate, spring, Easing} from 'remotion';
import {Placed, Portrait, GROUND, LOOKS} from './Warrior';
import {Backdrop, Effects, W, Fire, Pyre} from './Backdrops';
import {GoldText, Void, SetProps} from './Sets';
import {FONT, fitSize} from '../parts/Text';

// Set pieces for the Raja Harishchandra long video (2026-12-15). Original flat-vector art.
const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const CREAM = '#fbefd5', GOLDC = '#f5b942', INK = '#1d0f07';
const ease = Easing.out(Easing.cubic);
const Scene: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={W} height={1080} style={{position: 'absolute'}}>{children}</svg>;
const Body: React.FC<{text: string; size: number; color?: string; style?: React.CSSProperties}> = ({text, size, color = CREAM, style}) => (
  <div style={{fontFamily: FONT, fontSize: size, fontWeight: 700, color, whiteSpace: 'nowrap', lineHeight: 1.5, textShadow: '0 3px 10px rgba(0,0,0,0.9)', ...style}}>{text}</div>
);
const Top: React.FC<{children: React.ReactNode; top?: number; op?: number}> = ({children, top = 50, op = 1}) => (
  <AbsoluteFill style={{top, height: 'auto', alignItems: 'center', opacity: op}}>{children}</AbsoluteFill>
);
const Dark: React.FC<{k?: number}> = ({k = 0.55}) => <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,${k * 0.3}), rgba(0,0,0,${k}))`}} />;

// ---------- props ----------
export const Crown: React.FC<{x: number; y: number; s?: number; glow?: number}> = ({x, y, s = 1, glow = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {glow > 0 && <circle cy={-30} r={110} fill="#ffe08a" opacity={0.3 * glow} />}
    <path d="M-60,0 L-70,-62 L-36,-32 L0,-80 L36,-32 L70,-62 L60,0 Z" fill="#f2b636" stroke={INK} strokeWidth={4} />
    <rect x={-62} y={-6} width={124} height={22} rx={6} fill="#d99a20" stroke={INK} strokeWidth={4} />
    {[-36, 0, 36].map(cx => <circle key={cx} cx={cx} cy={5} r={7} fill="#c62828" />)}
    <circle cx={0} cy={-80} r={9} fill="#2d7fe8" stroke={INK} strokeWidth={2} />
  </g>
);
export const Throne: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={-260} rx={260} ry={260} fill="#ffd27a" opacity={0.15} />
    <path d="M-150,0 L-150,-420 Q0,-560 150,-420 L150,0 Z" fill="#b9791c" stroke={INK} strokeWidth={5} />
    <path d="M-110,-40 L-110,-390 Q0,-490 110,-390 L110,-40 Z" fill="#8e1e22" stroke={INK} strokeWidth={3} />
    <circle cx={0} cy={-420} r={26} fill="#f2b636" stroke={INK} strokeWidth={3} />
    <rect x={-190} y={-160} width={380} height={60} rx={14} fill="#d9a441" stroke={INK} strokeWidth={4} />
    <rect x={-170} y={-100} width={340} height={100} fill="#7a4a18" stroke={INK} strokeWidth={4} />
  </g>
);
export const CityGate: React.FC<{t: number}> = () => (
  <g>
    <rect x={1500} y={300} width={120} height={640} fill="#6a3a1c" stroke={INK} strokeWidth={5} />
    <rect x={1880} y={300} width={120} height={640} fill="#6a3a1c" stroke={INK} strokeWidth={5} />
    <path d="M1480,320 Q1750,120 2020,320 L2020,360 L1480,360 Z" fill="#8a4a20" stroke={INK} strokeWidth={5} />
    <path d="M1600,360 Q1750,250 1900,360" fill="none" stroke="#d9a441" strokeWidth={8} />
    <circle cx={1750} cy={230} r={22} fill="#f2b636" stroke={INK} strokeWidth={3} />
  </g>
);
export const Chest: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cy={-60} r={90} fill="#ffd54f" opacity={0.2 + 0.08 * Math.sin(t * 4)} />
    {Array.from({length: 7}).map((_, i) => <circle key={i} cx={-48 + i * 16} cy={-56 - (i % 2) * 10} r={13} fill="#f2b636" stroke={INK} strokeWidth={2} />)}
    <rect x={-70} y={-50} width={140} height={70} rx={8} fill="#8a4a1c" stroke={INK} strokeWidth={4} />
    <rect x={-70} y={-50} width={140} height={16} fill="#d9a441" stroke={INK} strokeWidth={3} />
    <rect x={-12} y={-36} width={24} height={26} rx={4} fill="#f2b636" stroke={INK} strokeWidth={3} />
  </g>
);
export const PalaceIcon: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-80} y={-70} width={160} height={70} fill="#e8c27a" stroke={INK} strokeWidth={4} />
    <path d="M-50,-70 Q0,-150 50,-70 Z" fill="#d9a441" stroke={INK} strokeWidth={4} />
    <path d="M-100,-50 Q-80,-100 -60,-50 Z M60,-50 Q80,-100 100,-50 Z" fill="#d9a441" stroke={INK} strokeWidth={3} />
    <rect x={-100} y={-50} width={40} height={50} fill="#e8c27a" stroke={INK} strokeWidth={3} /><rect x={60} y={-50} width={40} height={50} fill="#e8c27a" stroke={INK} strokeWidth={3} />
    <rect x={-16} y={-40} width={32} height={40} rx={16} fill="#5a2a10" />
    <line x1={0} y1={-130} x2={0} y2={-160} stroke={INK} strokeWidth={3} /><path d="M0,-160 l26,7 l-26,8 Z" fill="#e8742a" />
  </g>
);

// ---------- HOOK cards: what the king had (marks pop them in) / what he lost (they fall away, the ghat takes over) ----------
const ITEMS: [string, string][] = [['crown', 'राज्य'], ['palace', 'महल'], ['chest', 'ख़ज़ाना'], ['shaivya', 'पत्नी'], ['rohit', 'बेटा']];
const Items: React.FC<SetProps> = ({sc, t, f, fps, dur}) => {
  const m: number[] = sc.marks || [];
  const lose = !!sc.lose;
  // lose: राज्य -> crown + chest, महल -> palace, परिवार -> wife + son; श्मशान -> the scene turns to the ghat
  const fallAt = (i: number) => (i <= 0 || i === 2 ? m[0] : i === 1 ? m[1] : m[2]) ?? dur * 0.3;
  const ghat = lose ? interpolate(t, [(m[3] ?? dur * 0.75) - 0.2, (m[3] ?? dur * 0.75) + 0.6], [0, 1], cl) : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: 1 - ghat}}>
        <Backdrop bg="palace" t={t} pan={0} id="it" />
        <Dark k={0.5} />
        <Scene><Placed who="harish" x={0.15} s={1.3} pose="bless" t={t} y={GROUND + 60} /></Scene>
      </AbsoluteFill>
      {ghat > 0 && <AbsoluteFill style={{opacity: ghat}}>
        <Backdrop bg="shmashan" mood="night" t={t} pan={0} id="it2" />
        <Scene><Placed who="harish_dom" x={0.15} s={1.3} pose="stand" expr="sad" t={t} y={GROUND + 60} /></Scene>
        <Effects fx={['embers']} t={t} dur={dur} front />
      </AbsoluteFill>}
      {ITEMS.map(([icon, name], i) => {
        const at = lose ? 0 : (m[i] ?? (i + 1) * dur / 6);
        const pop = lose ? 1 : spring({frame: f - Math.round(at * fps), fps, config: {damping: 11, mass: 0.7}});
        const fa = lose ? fallAt(i) : 999;
        const fall = interpolate(t, [fa, fa + 0.9], [0, 1], {...cl, easing: Easing.in(Easing.quad)});
        const cx = 560 + i * 270, cy = 470;
        if (t < at - 0.05) return null;
        return (
          <div key={icon} style={{position: 'absolute', left: cx - 120, top: cy - 190, width: 240, height: 360, borderRadius: 26,
            background: 'linear-gradient(180deg, rgba(70,20,6,0.94), rgba(30,8,2,0.94))', border: `5px solid ${GOLDC}`,
            boxShadow: '0 10px 40px rgba(0,0,0,0.6)', transform: `translateY(${fall * 700}px) rotate(${fall * (i % 2 ? 24 : -20)}deg) scale(${pop})`,
            opacity: (1 - fall) * (1 - ghat * 0.3), filter: fall > 0 ? `grayscale(${Math.min(1, fall * 3)})` : undefined, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <svg width={240} height={240} viewBox="-120 -170 240 240">
              {icon === 'crown' && <Crown x={0} y={-30} s={1.2} glow={1} />}
              {icon === 'palace' && <PalaceIcon x={0} y={20} s={1.05} />}
              {icon === 'chest' && <Chest x={0} y={20} s={1.15} t={t} />}
            </svg>
            {(icon === 'shaivya' || icon === 'rohit') && <div style={{position: 'absolute', top: 18, width: 204, height: 204, borderRadius: '50%', overflow: 'hidden', background: 'radial-gradient(circle,#8a3a14,#2a0c04)', border: `3px solid ${GOLDC}`}}>
              <Portrait who={icon} size={204} t={t} /></div>}
            <GoldText text={name} size={fitSize(name, 64, 210)} style={{marginTop: 6}} />
          </div>
        );
      })}
      {lose && ghat > 0 && <Top top={70} op={ghat}><GoldText text="श्मशान का सेवक" size={96} /></Top>}
    </AbsoluteFill>
  );
};

// ---------- balance: truth outweighs everything else ----------
const Scales: React.FC<SetProps> = ({sc, t, dur}) => {
  const tilt = interpolate(t, [0.4, 1.8], [0, 13], {...cl, easing: Easing.out(Easing.back(1.6))}) + Math.sin(t * 1.6) * 0.8;
  const arm = 420, cx = 960, cy = 360;
  const a = (tilt * Math.PI) / 180;
  const L: [number, number] = [cx - arm * Math.cos(a), cy + arm * Math.sin(a)];
  const R: [number, number] = [cx + arm * Math.cos(a), cy - arm * Math.sin(a)];
  const pan = (x: number, y: number, kids: React.ReactNode) => (
    <g>
      <line x1={x} y1={y} x2={x - 120} y2={y + 220} stroke={GOLDC} strokeWidth={4} /><line x1={x} y1={y} x2={x + 120} y2={y + 220} stroke={GOLDC} strokeWidth={4} />
      <path d={`M${x - 150},${y + 220} Q${x},${y + 300} ${x + 150},${y + 220} Z`} fill="#d9a441" stroke={INK} strokeWidth={4} />
      <g transform={`translate(${x} ${y + 222})`}>{kids}</g>
    </g>
  );
  const txt = interpolate(t, [1.2, 1.8], [0, 1], cl);
  return (
    <AbsoluteFill>
      <Void t={t} hue={sc.final ? '#6a3a08' : '#5a1408'} />
      <Scene>
        <rect x={cx - 14} y={cy} width={28} height={600} fill="#b9791c" stroke={INK} strokeWidth={4} />
        <path d={`M${cx - 160},960 L${cx + 160},960 L${cx + 110},900 L${cx - 110},900 Z`} fill="#b9791c" stroke={INK} strokeWidth={4} />
        <line x1={L[0]} y1={L[1]} x2={R[0]} y2={R[1]} stroke="#d9a441" strokeWidth={18} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={26} fill="#f2b636" stroke={INK} strokeWidth={4} />
        {pan(L[0], L[1], <g>
          <circle cy={-60} r={110 + 8 * Math.sin(t * 3)} fill="#ffe08a" opacity={0.35} />
          <circle cy={-60} r={62} fill="#ffd25a" stroke="#fff3c4" strokeWidth={6} />
          {Array.from({length: 12}).map((_, i) => <line key={i} x1={0} y1={-60} x2={0} y2={-150} stroke="#ffd25a" strokeWidth={5} transform={`rotate(${i * 30 + t * 10} 0 -60)`} opacity={0.7} />)}
        </g>)}
        {pan(R[0], R[1], <g><Crown x={-50} y={-8} s={0.7} /><Chest x={52} y={0} s={0.6} t={t} /></g>)}
      </Scene>
      <div style={{position: 'absolute', left: L[0] - 200, top: L[1] + 300, width: 400, display: 'flex', justifyContent: 'center', opacity: txt}}><GoldText text="सत्य" size={110} /></div>
      <div style={{position: 'absolute', left: R[0] - 260, top: R[1] + 300, width: 520, display: 'flex', justifyContent: 'center', opacity: txt}}><Body text="राज्य • महल • परिवार" size={46} /></div>
      {sc.final && <Top top={40} op={txt}><GoldText text="सब कुछ खोया, पर सत्य नहीं" size={84} /></Top>}
    </AbsoluteFill>
  );
};

// ---------- title card ----------
const HTitle: React.FC<SetProps> = ({t, f, fps, dur}) => {
  const k = spring({frame: f, fps, config: {damping: 12, mass: 0.8}});
  const k2 = interpolate(t, [0.9, 1.5], [0, 1], cl);
  return (
    <AbsoluteFill>
      <Backdrop bg="shmashan" mood="night" t={t} pan={0} id="ht" />
      <Scene>
        <Placed who="harish_dom" x={0.8} s={1.5} pose="stand" t={t} flip sil="#0a0604" y={GROUND + 140} />
        <Crown x={200} y={880 + Math.sin(t * 1.5) * 12} s={1.3} glow={1} />
      </Scene>
      <Effects fx={['embers']} t={t} dur={dur} front />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.6), rgba(0,0,0,0) 60%)'}}>
        <div style={{transform: `scale(${1.6 - 0.6 * k})`, opacity: Math.min(1, k * 1.5), display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <Body text="सत्य की सबसे कठिन परीक्षा" size={64} color={GOLDC} />
          <GoldText text="राजा हरिश्चंद्र" size={190} />
        </div>
        <Body text="सत्य के लिए सब कुछ क्यों त्यागा?" size={58} style={{opacity: k2, marginTop: 6}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- a big word next to a portrait ----------
const Word: React.FC<SetProps> = ({sc, t, f, fps}) => {
  const k = spring({frame: f - 6, fps, config: {damping: 13}});
  const text: string = sc.text || '';
  return (
    <AbsoluteFill>
      <Void t={t} hue={sc.hue || '#5a1408'} cx={460} />
      <div style={{position: 'absolute', left: 110, top: 190, width: 700, height: 700, borderRadius: '50%', overflow: 'hidden', border: `8px solid ${GOLDC}`,
        background: 'radial-gradient(circle, #a8501c, #2a0c04)', boxShadow: '0 0 80px rgba(255,180,70,0.35)', transform: `scale(${1.04 + 0.03 * Math.sin(t * 0.8)})`}}>
        <div style={{marginTop: 40}}><Portrait who={sc.who || 'harish'} size={700} t={t} pose={sc.pose} expr={sc.expr} /></div>
      </div>
      <div style={{position: 'absolute', left: 860, top: 0, width: 1000, height: 1080, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}}>
        <div style={{transform: `scale(${1.4 - 0.4 * k})`, opacity: Math.min(1, k * 1.4)}}><GoldText text={text} size={fitSize(text, text.length > 8 ? 110 : 220, 960)} /></div>
        {sc.sub && <Body text={sc.sub} size={fitSize(sc.sub, 54, 940, '700', 30)} style={{opacity: interpolate(t, [0.8, 1.3], [0, 1], cl), marginTop: 10}} />}
      </div>
    </AbsoluteFill>
  );
};

// ---------- the crown comes off; the family leaves in plain clothes ----------
const CrownOff: React.FC<SetProps> = ({t, dur}) => {
  const p = t / dur;
  const fly = interpolate(p, [0.18, 0.42], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
  const plain = interpolate(p, [0.5, 0.6], [0, 1], cl);
  const go = interpolate(p, [0.62, 1], [0, 1], cl);
  const s = 1.15, hx = 0.62 * W, hy = GROUND - 470 * s * 0.95;
  const tx = 0.3 * W, ty = GROUND - 120;
  const cx = hx + (tx - hx) * fly, cy = hy + (ty - hy) * fly - Math.sin(fly * Math.PI) * 160;
  return (
    <AbsoluteFill>
      <Backdrop bg="palace" t={t} pan={0} id="co" />
      <Scene>
        <Placed who="vishwamitra" x={0.16} s={1.05} pose="bless" t={t} />
        <rect x={tx - 90} y={GROUND - 100} width={180} height={100} rx={10} fill="#8e1e22" stroke={INK} strokeWidth={4} />
        <rect x={tx - 110} y={GROUND - 112} width={220} height={22} rx={8} fill="#d9a441" stroke={INK} strokeWidth={3} />
        <g opacity={1 - plain}><Placed who="harish" x={0.62} s={s} pose={fly < 0.05 ? 'crown' : 'namaste'} t={t} flip look={{...LOOKS.harish, crown: 'none'}} /></g>
        {plain > 0 && <g opacity={plain}>
          <Placed who="harish_van" x={0.62 + go * 0.4} s={s} pose="stand" anim={go > 0 ? 'walk' : undefined} t={t} />
          <Placed who="shaivya_van" x={0.5 + go * 0.4} s={1.05} anim={go > 0 ? 'walk' : undefined} t={t} />
          <Placed who="rohit_van" x={0.42 + go * 0.4} s={0.6} anim={go > 0 ? 'walk' : undefined} t={t} />
        </g>}
        <Crown x={cx} y={cy} s={0.95} glow={fly > 0 && fly < 1 ? 1 : 0.4} />
      </Scene>
      <Effects fx={['embers']} t={t} dur={dur} front />
    </AbsoluteFill>
  );
};

// ---------- split screen: then (gold, warm) | now ----------
const Panel: React.FC<{kind: string; t: number; left: boolean}> = ({kind, t, left}) => (
  <div style={{position: 'absolute', left: left ? 0 : 960, top: 0, width: 960, height: 1080, overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: -480, top: 0, width: 1920, height: 1080, filter: left ? 'sepia(0.35) saturate(1.2)' : 'saturate(0.85)'}}>
      {kind === 'throne' && <><Backdrop bg="palace" t={t} pan={0} id="pl1" /><Scene><Throne x={960} y={GROUND} /><Placed who="harish" x={0.5} s={1.1} pose="sit" t={t} /></Scene></>}
      {kind === 'palace' && <><Backdrop bg="palace" t={t} pan={0} id="pl2" /><Scene>
        <Placed who="praja" x={0.33} s={0.85} pose="raise" t={t} /><Placed who="harish" x={0.5} s={1.1} pose="bless" t={t} /><Placed who="praja3" x={0.66} s={0.8} pose="raise" flip t={t} /></Scene>
        <Effects fx={['petals']} t={t} dur={9} front /></>}
      {kind === 'wander' && <><Backdrop bg="kashi" mood="dusk" t={t} pan={0} id="pr1" /><Scene>
        <Placed who="harish_van" x={0.42} s={1.1} anim="walk" expr="sad" t={t % 6} />
        <g transform={`translate(${0.42 * W + Math.min(1, (t % 6) / 6) * 120} ${GROUND - 600 + Math.sin(t * 2) * 6})`}>
          <ellipse rx={130} ry={60} fill="#5a5048" stroke={INK} strokeWidth={4} /><ellipse rx={150} ry={80} fill="#ffb347" opacity={0.15} />
        </g></Scene>
        <div style={{position: 'absolute', left: 0.42 * W - 100 + Math.min(1, (t % 6) / 6) * 120, top: GROUND - 655, width: 200, textAlign: 'center'}}><Body text="वचन" size={50} color="#ffe08a" /></div></>}
      {kind === 'ghat' && <><Backdrop bg="shmashan" mood="night" t={t} pan={0} id="pr2" /><Scene>
        <Pyre x={700} y={GROUND} s={0.9} t={t} /><Placed who="harish_dom" x={0.58} s={1.1} pose="stand" expr="sad" flip t={t} /></Scene>
        <Effects fx={['embers']} t={t} dur={9} front /></>}
    </div>
  </div>
);
const ThenNow: React.FC<SetProps> = ({sc, t}) => {
  const k = interpolate(t, [0, 0.7], [0, 1], {...cl, easing: ease});
  const r = interpolate(t, [0.6, 1.3], [0, 1], {...cl, easing: ease});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <div style={{opacity: k}}><Panel kind={sc.left} t={t} left /></div>
      <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 0 0 ${960 + (1 - r) * 960}px)`}}><Panel kind={sc.right} t={t} left={false} /></div>
      <div style={{position: 'absolute', left: 952, top: 0, width: 16, height: 1080, background: 'linear-gradient(180deg,#fff3c4,#e0901c)', boxShadow: '0 0 30px #ffb347'}} />
      <div style={{position: 'absolute', left: 0, top: 60, width: 960, display: 'flex', justifyContent: 'center', opacity: k}}><GoldText text={sc.lt} size={fitSize(sc.lt, 90, 800)} /></div>
      <div style={{position: 'absolute', left: 960, top: 60, width: 960, display: 'flex', justifyContent: 'center', opacity: r}}><GoldText text={sc.rt} size={fitSize(sc.rt, 90, 800)} color="#e8eef8" /></div>
    </AbsoluteFill>
  );
};

// ---------- close-up on a face: tears / a heart that breaks ----------
const Face: React.FC<SetProps> = ({sc, t, dur}) => {
  const who: string = sc.who || 'harish_van';
  const night = who === 'harish_dom';
  const beat = sc.beat ? Math.pow(Math.max(0, Math.sin(t * 7.5)), 12) : 0;
  const shake = sc.beat ? Math.sin(t * 40) * 4 * interpolate(t, [dur * 0.5, dur * 0.6], [0, 1], cl) : 0;
  const z = 1 + 0.05 * (t / dur);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, filter: 'blur(7px)'}}><Backdrop bg={night ? 'shmashan' : 'kashi'} mood={night ? 'night' : 'dusk'} t={t} pan={0} id="fc" /></div>
      <Dark k={0.5} />
      <div style={{position: 'absolute', left: 960 - 520, top: 40, width: 1040, height: 1040, transform: `scale(${z}) translateX(${shake}px)`}}>
        <Portrait who={who} size={1040} t={t} expr="sad" />
      </div>
      {sc.tears && <Scene>
        {[0, 1].map(i => {
          const k = ((t * 0.55 + i * 0.5) % 1);
          return <path key={i} d="M0,-18 Q12,0 0,10 Q-12,0 0,-18 Z" fill="#bfe6ff" stroke="#ffffff" strokeWidth={2} opacity={0.9 * Math.sin(Math.PI * k)}
            transform={`translate(${1012 + i * 6} ${470 + k * 170}) scale(1.6)`} />;
        })}
      </Scene>}
      {sc.beat && <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 40%, rgba(160,10,10,${0.55 * beat}))`}} />}
    </AbsoluteFill>
  );
};

// ---------- the payment is still short ----------
const Dakshina: React.FC<SetProps> = ({t, dur}) => {
  const fill = interpolate(t, [0.2, 1.6], [0, 0.58], {...cl, easing: ease});
  const warn = interpolate(t, [1.6, 1.9], [0, 1], cl);
  return (
    <AbsoluteFill>
      <Void t={t} hue="#4a1a08" />
      <Scene>
        <g transform="translate(960 560)">
          <circle cy={-40} r={230} fill="#ffb347" opacity={0.1} />
          <path d="M-150,-60 Q-180,120 0,140 Q180,120 150,-60 Z" fill="#b5651d" stroke={INK} strokeWidth={5} />
          <rect x={-120} y={-100} width={240} height={46} rx={20} fill="#d9a441" stroke={INK} strokeWidth={5} />
          {Array.from({length: 6}).map((_, i) => {
            const k = ((t * 0.9 + i / 6) % 1);
            return t < 1.6 ? <ellipse key={i} cx={-40 + i * 16} cy={-460 + k * 380} rx={22} ry={9} fill="#f2b636" stroke={INK} strokeWidth={2} opacity={k < 0.95 ? 1 : 0} /> : null;
          })}
        </g>
        <rect x={460} y={800} width={1000} height={56} rx={28} fill="rgba(255,255,255,0.12)" stroke={GOLDC} strokeWidth={4} />
        <rect x={466} y={806} width={988 * fill} height={44} rx={22} fill="url(#dk)" />
        <defs><linearGradient id="dk"><stop offset="0" stopColor="#e0901c" /><stop offset="1" stopColor="#ffd25a" /></linearGradient></defs>
        <line x1={1454} y1={780} x2={1454} y2={876} stroke="#fff" strokeWidth={4} strokeDasharray="8 6" />
      </Scene>
      <Top top={60}><GoldText text="दक्षिणा" size={110} /></Top>
      <div style={{position: 'absolute', left: 0, top: 880, width: W, display: 'flex', justifyContent: 'center', opacity: warn}}>
        <Body text="अब भी अधूरी" size={64} color="#ff6b5a" style={{transform: `scale(${1 + 0.05 * Math.sin(t * 8)})`}} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- days pass at the ghat: sun and moon race across the sky ----------
const Days: React.FC<SetProps> = ({t, dur}) => {
  const cyc = (t / dur) * 2.2;
  const day = 0.5 + 0.5 * Math.sin(cyc * Math.PI * 2 - Math.PI / 2);
  const ang = (cyc % 1) * Math.PI;
  return (
    <AbsoluteFill>
      <Backdrop bg="shmashan" mood="night" t={t} pan={0} id="dy1" />
      <AbsoluteFill style={{opacity: day}}><Backdrop bg="shmashan" mood="day" t={t} pan={0} id="dy2" /></AbsoluteFill>
      <Scene>
        <circle cx={960 - Math.cos(ang) * 800} cy={560 - Math.sin(ang) * 420} r={60} fill={day > 0.5 ? '#fff1c2' : '#eef2ff'} opacity={0.9} />
        <Placed who="harish_dom" x={0.5} s={1.1} pose="stand" t={t} sil={day < 0.4 ? '#0a0810' : undefined} />
      </Scene>
    </AbsoluteFill>
  );
};

// ---------- the garden: picking flowers / grief ----------
const Basket: React.FC<{x: number; y: number; spill?: boolean}> = ({x, y, spill}) => (
  <g transform={`translate(${x} ${y}) rotate(${spill ? -70 : 0})`}>
    <path d="M-60,-40 L60,-40 L44,10 L-44,10 Z" fill="#b5803a" stroke={INK} strokeWidth={4} />
    <path d="M-50,-40 Q0,-110 50,-40" fill="none" stroke="#8a5a2a" strokeWidth={8} />
    {!spill && [-34, -12, 10, 32].map((cx, i) => <circle key={cx} cx={cx} cy={-46} r={14} fill={['#ff8a2a', '#ffc107', '#e91e63', '#ff8a2a'][i]} />)}
  </g>
);
const Garden: React.FC<SetProps> = ({sc, t, dur}) => {
  const grief = !!sc.grief;
  return (
    <AbsoluteFill>
      <Backdrop bg="garden" mood={grief ? 'dusk' : 'day'} t={t} pan={0} id="gd" />
      <Scene>
        {grief ? <g>
          <Placed who="rohit_van" x={0.6} s={0.62} pose="down" t={t} />
          <Basket x={1300} y={GROUND - 20} spill />
          {[0, 1, 2, 3, 4].map(i => <circle key={i} cx={1360 + i * 34} cy={GROUND - 4 + (i % 2) * 8} r={11} fill={['#ff8a2a', '#ffc107', '#e91e63'][i % 3]} />)}
          <Placed who="shaivya_van" x={0.36} s={1.1} pose="kneel" expr="sad" t={t} />
        </g> : <g>
          <Placed who="rohit_van" x={0.45} s={0.64} pose="kneel" t={t} />
          <Basket x={1060} y={GROUND - 4} />
          {Array.from({length: 4}).map((_, i) => {
            const k = ((t * 0.5 + i * 0.25) % 1);
            return <circle key={i} cx={1000 + Math.sin(k * 3) * 20} cy={GROUND - 120 + k * 60} r={10} fill={['#ff8a2a', '#ffc107', '#e91e63', '#fff'][i]} opacity={Math.sin(Math.PI * k)} />;
          })}
        </g>}
      </Scene>
      <Effects fx={grief ? ['fadeout'] : ['petals']} t={t} dur={dur} front />
      {grief && <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0), rgba(10,4,20,0.55))'}} />}
    </AbsoluteFill>
  );
};

// ---------- the snake: slides in, rears up, the light goes out ----------
const Snake: React.FC<SetProps> = ({t, dur}) => {
  const p = t / dur;
  const slide = interpolate(p, [0, 0.42], [0, 1], {...cl, easing: ease});
  const rear = interpolate(p, [0.4, 0.5], [0, 1], cl);
  const strike = interpolate(p, [0.5, 0.54], [0, 1], cl);
  const after = interpolate(p, [0.56, 0.68], [0, 1], cl);
  const hx = 1700 - 520 * slide - 60 * strike, hy = GROUND - 20 - rear * 150 + strike * 40;
  let body = `M${hx + 600},${GROUND - 6}`;
  for (let i = 12; i >= 0; i--) {
    const k = i / 12;
    const x = hx + k * 600, y = (k < 0.25 ? hy + (GROUND - 10 - hy) * (k / 0.25) : GROUND - 10) + Math.sin(k * 12 - t * 6) * 10 * (k > 0.25 ? 1 : 0);
    body += ` L${x},${y}`;
  }
  return (
    <AbsoluteFill>
      <Backdrop bg="garden" mood="day" t={t} pan={0} id="sn" />
      <Scene>
        {after < 1 && <g opacity={1 - after}>
          <Placed who="rohit_van" x={0.5} s={0.64} pose="kneel" t={t} />
          <Basket x={1150} y={GROUND - 4} />
        </g>}
        {after > 0 && <g opacity={after}>
          <Placed who="rohit_van" x={0.58} s={0.62} pose="down" t={t} />
          <Basket x={1250} y={GROUND - 20} spill />
        </g>}
        <g opacity={1 - after}>
          <path d={body} fill="none" stroke="#1d2a12" strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" />
          <path d={body} fill="none" stroke="#4a6a2a" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="18 14" />
          <g transform={`translate(${hx} ${hy})`}>
            <ellipse rx={30 + rear * 26} ry={40 + rear * 10} fill="#3a5220" stroke="#1d2a12" strokeWidth={4} />
            <ellipse cx={-14} cy={-8} rx={22} ry={14} fill="#4a6a2a" stroke="#1d2a12" strokeWidth={3} />
            <circle cx={-22} cy={-12} r={4} fill="#ffeb3b" />
            {Math.sin(t * 14) > 0 && <path d="M-36,-4 l-20,-4 m20,4 l-20,6" stroke="#c62828" strokeWidth={3} />}
          </g>
        </g>
      </Scene>
      <AbsoluteFill style={{background: `rgba(8,4,16,${0.55 * after})`}} />
      {strike > 0 && strike < 1 && <AbsoluteFill style={{background: '#fff', opacity: 0.35 * (1 - strike)}} />}
    </AbsoluteFill>
  );
};

// ---------- a mother carries her son through the night (silhouettes against the moon) ----------
const Carry: React.FC<SetProps> = ({t, dur}) => {
  const x = interpolate(t, [0, dur], [0.3, 0.52], cl);
  const bob = Math.abs(Math.sin(t * 2.2)) * 6;
  return (
    <AbsoluteFill>
      <Backdrop bg="field" mood="night" t={t} pan={0} id="cr" />
      <Scene>
        <circle cx={1060} cy={430} r={280} fill="#dfe6ff" opacity={0.92} />
        <circle cx={1060} cy={430} r={420} fill="#dfe6ff" opacity={0.1} />
        <g transform={`translate(0 ${-bob})`}>
          <Placed who="shaivya_van" x={x} s={1.25} pose="hug" t={t} sil="#0a0814" />
          <g transform={`translate(${x * W + 150} ${GROUND - 330}) rotate(-6)`}>
            <g transform="scale(0.62)"><g transform="rotate(-84) translate(0 0)"><Placed who="rohit_van" x={0} s={1} t={t} sil="#0a0814" y={0} /></g></g>
          </g>
        </g>
        <g transform="translate(1800 760)"><Fire x={0} y={0} s={0.5} t={t} /></g>
      </Scene>
      <Effects fx={['fadeout']} t={t} dur={dur} front />
    </AbsoluteFill>
  );
};

// ---------- revival: light falls on the pyre, the boy rises, the crown returns ----------
const Revive: React.FC<SetProps> = ({t, dur}) => {
  const p = t / dur;
  const up = interpolate(p, [0.32, 0.4], [0, 1], cl);
  const royal = interpolate(p, [0.62, 0.72], [0, 1], cl);
  return (
    <AbsoluteFill>
      <Backdrop bg="shmashan" mood="night" t={t} pan={0} id="rv" />
      <Effects fx={['glory']} t={t} dur={dur} front={false} />
      <Scene>
        <Pyre x={W * 0.5} y={GROUND - 10} s={1.05} t={t} lit={false} />
        {up < 1 && <g opacity={1 - up}><Placed who="rohit_van" x={0.56} s={0.62} pose="down" t={t} y={GROUND - 100} /></g>}
        {up > 0 && <g opacity={up}>
          <circle cx={W * 0.5} cy={GROUND - 300} r={220} fill="#fff6d0" opacity={0.3} />
          <Placed who={royal > 0.5 ? 'rohit' : 'rohit_van'} x={0.5} s={0.66} pose="raise" t={t} y={GROUND - 92} />
        </g>}
        <g opacity={1 - royal}>
          <Placed who="shaivya_van" x={0.28} s={1.05} pose={up > 0.5 ? 'hug' : 'kneel'} t={t} />
          <Placed who="harish_dom" x={0.74} s={1.1} pose={up > 0.5 ? 'namaste' : 'stand'} flip t={t} />
        </g>
        {royal > 0 && <g opacity={royal}>
          <Placed who="shaivya" x={0.28} s={1.05} pose="hug" t={t} />
          <Placed who="harish" x={0.74} s={1.1} pose="bless" flip t={t} />
        </g>}
        {royal > 0 && royal < 1 && <circle cx={0.74 * W} cy={GROUND - 480} r={140 * royal} fill="#fff4c8" opacity={0.6 * (1 - royal)} />}
      </Scene>
      <Effects fx={['glory']} t={t} dur={dur} front />
      {up > 0 && up < 1 && <AbsoluteFill style={{background: '#fff6d8', opacity: 0.6 * (1 - Math.abs(up - 0.5) * 2)}} />}
    </AbsoluteFill>
  );
};

// ---------- ending: the family restored in Ayodhya, "सत्यमेव जयते" ----------
const HEnd: React.FC<SetProps> = ({t, dur}) => {
  const k = interpolate(t, [dur * 0.35, dur * 0.35 + 0.8], [0, 1], {...cl, easing: ease});
  const out = interpolate(t, [dur - 1.0, dur], [0, 1], cl);
  return (
    <AbsoluteFill>
      <Backdrop bg="city" mood="dawn" t={t} pan={0} id="he" />
      <Effects fx={['divine']} t={t} dur={dur} front={false} />
      <Scene>
        <Placed who="shaivya" x={0.62} s={1.0} pose="namaste" t={t} flip />
        <Placed who="rohit" x={0.72} s={0.62} pose="namaste" t={t} flip />
        <Placed who="harish" x={0.82} s={1.12} pose="bless" t={t} flip />
      </Scene>
      <Effects fx={['petals']} t={t} dur={dur} front />
      <div style={{position: 'absolute', left: 60, top: 0, width: 1000, height: 1080, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', opacity: k,
        background: 'radial-gradient(ellipse at 50% 50%, rgba(40,10,2,0.55), rgba(40,10,2,0) 65%)'}}>
        <Body text="राजा हरिश्चंद्र" size={64} color={CREAM} />
        <GoldText text="सत्यमेव जयते" size={150} />
      </div>
      <AbsoluteFill style={{background: '#000', opacity: out * 0.9}} />
    </AbsoluteFill>
  );
};

export const HSETS: Record<string, React.FC<SetProps>> = {
  items: Items, scales: Scales, htitle: HTitle, word: Word, crownoff: CrownOff, thennow: ThenNow, face: Face, dakshina: Dakshina,
  days: Days, garden: Garden, snake: Snake, carry: Carry, revive: Revive, hend: HEnd,
};
