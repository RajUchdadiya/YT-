import React from 'react';
import {AbsoluteFill, interpolate, spring, Easing, random} from 'remotion';
import {Placed, Portrait, GROUND, Pose} from './Warrior';
import {Backdrop, Effects, W} from './Backdrops';
import {GoldText, Void, SetProps} from './Sets';
import {Crown, Chest, PalaceIcon, Throne} from './Harish';
import {Flame} from './YamaBg';
import {FONT, fitSize} from '../parts/Text';

// Set pieces for the "Swarg, Narak aur Yamlok" long video (2026-12-15). Original flat-vector art, nothing gory.
const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const CREAM = '#fbefd5', GOLDC = '#f5b942', INK = '#1d0f07', SOUL = '#e2f2ff';
const ease = Easing.out(Easing.cubic);
const io = Easing.inOut(Easing.cubic);
const Scene: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={W} height={1080} style={{position: 'absolute'}}>{children}</svg>;
const Body: React.FC<{text: string; size: number; color?: string; style?: React.CSSProperties}> = ({text, size, color = CREAM, style}) => (
  <div style={{fontFamily: FONT, fontSize: size, fontWeight: 700, color, whiteSpace: 'nowrap', lineHeight: 1.5, textShadow: '0 3px 10px rgba(0,0,0,0.9)', ...style}}>{text}</div>
);
const Top: React.FC<{children: React.ReactNode; top?: number; op?: number}> = ({children, top = 50, op = 1}) => (
  <AbsoluteFill style={{top, height: 'auto', alignItems: 'center', opacity: op}}>{children}</AbsoluteFill>
);
const Bottom: React.FC<{children: React.ReactNode; bottom?: number; op?: number}> = ({children, bottom = 60, op = 1}) => (
  <div style={{position: 'absolute', left: 0, width: W, bottom, display: 'flex', justifyContent: 'center', opacity: op}}>{children}</div>
);
const Dark: React.FC<{k?: number}> = ({k = 0.55}) => <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,${k * 0.3}), rgba(0,0,0,${k}))`}} />;
const Blur: React.FC<{bg: string; mood?: string; t: number; id: string; px?: number}> = ({bg, mood, t, id, px = 6}) => (
  <div style={{position: 'absolute', inset: 0, filter: `blur(${px}px)`}}><Backdrop bg={bg} mood={mood} t={t} pan={0} id={id} /></div>
);
const pop = (f: number, fps: number, at: number) => spring({frame: f - Math.round(at * fps), fps, config: {damping: 11, mass: 0.7}});
const mk = (sc: any, i: number, dur: number, n: number) => (sc.marks || [])[i] ?? (dur * (i + 1)) / (n + 1);

export const GhostRim: React.FC = () => (
  <defs>{[['grim', '#5a8fd0'], ['grimD', '#ff5a3a']].map(([id, c]) => (
    <filter key={id} id={id} x="-20%" y="-20%" width="140%" height="140%">
      <feMorphology operator="dilate" radius={4} in="SourceAlpha" result="d" /><feFlood floodColor={c} floodOpacity={0.85} /><feComposite in2="d" operator="in" result="r" />
      <feMerge><feMergeNode in="r" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>))}</defs>
);
// A soul: the person's figure as glowing light (dark = a sinful soul, smoky red).
export const Ghost: React.FC<{who?: string; x: number; y?: number; s?: number; pose?: Pose; t: number; dark?: boolean; op?: number; anim?: string; flip?: boolean; expr?: any}> =
  ({who = 'vriddh', x, y = GROUND, s = 1, pose = 'stand', t, dark, op = 0.8, anim, flip, expr}) => (
    <g opacity={op}>
      <GhostRim />
      <ellipse cx={x * W} cy={y - 250 * s} rx={210 * s} ry={330 * s} fill={dark ? '#c0281e' : '#bfe0ff'} opacity={(dark ? 0.2 : 0.28) + 0.05 * Math.sin(t * 2.5)} />
      <g transform={`translate(0 ${Math.sin(t * 1.8) * 8 - 10})`}>
        <g filter={`url(#${dark ? 'grimD' : 'grim'})`}><Placed who={who} x={x} s={s} pose={pose} t={t} sil={dark ? '#4a3a58' : SOUL} y={y} anim={anim} flip={flip} expr={expr} /></g>
      </g>
    </g>
  );
const Orb: React.FC<{x: number; y: number; r?: number; t: number; c?: string}> = ({x, y, r = 26, t, c = '#eaf6ff'}) => (
  <g><circle cx={x} cy={y} r={r * 3.2} fill={c} opacity={0.16} /><circle cx={x} cy={y} r={r * 1.8} fill={c} opacity={0.3} /><circle cx={x} cy={y} r={r + 2 * Math.sin(t * 5)} fill="#fff" /></g>
);

// ---------- props used on stages (exported for Epic.tsx) ----------
export const Bed: React.FC<{x: number; t: number; who?: string}> = ({x, t, who = 'vriddh'}) => (
  <g>
    <rect x={x - 300} y={GROUND - 128} width={600} height={34} rx={8} fill="#8a5a2a" stroke={INK} strokeWidth={4} />
    {[-280, 260].map(dx => <rect key={dx} x={x + dx} y={GROUND - 100} width={22} height={100} fill="#6a4220" stroke={INK} strokeWidth={3} />)}
    {Array.from({length: 9}).map((_, i) => <line key={i} x1={x - 290 + i * 72} y1={GROUND - 124} x2={x - 254 + i * 72} y2={GROUND - 98} stroke="#c9a46a" strokeWidth={3} />)}
    <rect x={x - 296} y={GROUND - 150} width={592} height={26} rx={12} fill="#f4efe2" stroke="#b9a98a" strokeWidth={3} />
    <ellipse cx={x - 250} cy={GROUND - 158} rx={60} ry={24} fill="#fbf6ea" stroke="#b9a98a" strokeWidth={3} />
    <Placed who={who} x={(x + 210) / W} s={0.92} pose="down" t={t} y={GROUND - 128} />
    <path d={`M${x - 120},${GROUND - 190} Q${x + 60},${GROUND - 214} ${x + 250},${GROUND - 170} L${x + 260},${GROUND - 140} L${x - 130},${GROUND - 140} Z`} fill="#f4efe2" stroke="#b9a98a" strokeWidth={3} />
  </g>
);
export const Vimana: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 1.4) * 14})`}>
    <ellipse cy={20} rx={360} ry={140} fill="#ffe08a" opacity={0.2} />
    {[-1, 1].map(d => <path key={d} d={`M${d * 120},10 Q${d * 320},${-60 + 10 * Math.sin(t * 3)} ${d * 380},30 Q${d * 260},20 ${d * 140},40 Z`} fill="#fff4d6" stroke="#d9a441" strokeWidth={4} />)}
    <path d="M-200,20 L200,20 L160,80 L-160,80 Z" fill="#d9a441" stroke={INK} strokeWidth={5} />
    <rect x={-150} y={-60} width={300} height={80} fill="#f2b636" stroke={INK} strokeWidth={4} />
    {[-110, -55, 0, 55, 110].map(cx => <rect key={cx} x={cx - 10} y={-54} width={20} height={70} rx={10} fill="#8e1e22" />)}
    <path d="M-120,-60 Q0,-190 120,-60 Z" fill="#f2b636" stroke={INK} strokeWidth={4} />
    <line x1={0} y1={-170} x2={0} y2={-220} stroke={INK} strokeWidth={4} /><path d="M0,-220 l36,9 l-36,10 Z" fill="#e8742a" />
  </g>
);
export const Desk: React.FC<{x: number; t: number}> = ({x, t}) => (
  <g transform={`translate(${x + 230} ${GROUND})`}>
    <rect x={-110} y={-110} width={220} height={26} rx={6} fill="#a8761f" stroke={INK} strokeWidth={4} />
    {[-96, 80].map(dx => <rect key={dx} x={dx} y={-86} width={16} height={86} fill="#7a4a18" stroke={INK} strokeWidth={3} />)}
    <rect x={-80} y={-140} width={100} height={30} rx={4} fill="#f6e3b4" stroke={INK} strokeWidth={3} />
    <path d="M50,-110 L50,-134 Q62,-150 74,-134 L74,-110 Z" fill="#3a2a4a" stroke={INK} strokeWidth={3} />
    <line x1={62} y1={-140} x2={92} y2={-200} stroke="#f4efe2" strokeWidth={4} />
    <circle cx={-30} cy={-170} r={50} fill="#ffe08a" opacity={0.12 + 0.04 * Math.sin(t * 3)} />
  </g>
);
const Cow: React.FC<{x: number; y: number; s?: number; t: number; glow?: boolean}> = ({x, y, s = 1, t, glow}) => {
  const st = Math.sin(t * 4) * 8;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {glow && <ellipse cx={0} cy={-120} rx={260} ry={170} fill="#fff1c0" opacity={0.25 + 0.05 * Math.sin(t * 3)} />}
      {[[-90, st], [-60, -st], [70, -st], [100, st]].map(([lx, k], i) => <path key={i} d={`M${lx},-90 L${lx + k * 0.6},0`} stroke="#e8e0d0" strokeWidth={20} strokeLinecap="round" />)}
      <path d="M-130,-120 Q-190,-120 -184,-40" stroke="#e8e0d0" strokeWidth={8} fill="none" /><ellipse cx={-184} cy={-36} rx={10} ry={16} fill="#5a4a3a" />
      <ellipse cx={0} cy={-130} rx={145} ry={66} fill="#f6f1e6" stroke={INK} strokeWidth={4} />
      <path d="M40,-190 Q70,-230 100,-186 Z" fill="#f6f1e6" stroke={INK} strokeWidth={4} />
      <ellipse cx={-40} cy={-120} rx={36} ry={22} fill="#d8c8a8" opacity={0.7} />
      <g transform="translate(150 -170) rotate(20)">
        <ellipse rx={44} ry={32} fill="#f6f1e6" stroke={INK} strokeWidth={4} />
        <ellipse cx={34} cy={10} rx={20} ry={16} fill="#e8b8a8" stroke={INK} strokeWidth={3} />
        <path d="M-10,-28 Q-20,-60 6,-70 M14,-28 Q20,-58 42,-60" stroke="#c9a46a" strokeWidth={8} fill="none" strokeLinecap="round" />
        <circle cx={4} cy={-6} r={5} fill={INK} />
        <path d="M-40,-10 Q-60,-20 -62,0 Q-50,6 -38,2 Z" fill="#e8dcc8" stroke={INK} strokeWidth={3} />
      </g>
      <path d="M126,-150 Q150,-100 140,-80" stroke="#f2b636" strokeWidth={6} fill="none" />
    </g>
  );
};
const Diya: React.FC<{x: number; y: number; s?: number; t: number; on?: number}> = ({x, y, s = 1, t, on = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {on > 0 && <circle cy={-34} r={70} fill="#ffb347" opacity={(0.25 + 0.08 * Math.sin(t * 7 + x)) * on} />}
    <path d="M-44,0 Q0,40 44,0 Q30,-10 0,-10 Q-30,-10 -44,0 Z" fill="#c4622a" stroke={INK} strokeWidth={4} />
    {on > 0 && <g transform={`scale(${on})`}><path d={`M-10,-6 Q-8,-40 ${3 * Math.sin(t * 9 + x)},-62 Q10,-40 10,-6 Z`} fill="#ffd54f" /><path d="M-4,-8 Q-3,-26 0,-34 Q3,-26 4,-8 Z" fill="#fff6d0" /></g>}
  </g>
);

// ---------- icon library (drawn around 0,0 in a ~220 px box) ----------
const Icon: React.FC<{k: string; t: number}> = ({k, t}) => {
  const g = (c: React.ReactNode) => <g>{c}</g>;
  switch (k) {
    case 'swarg': return g(<>
      <circle cy={-20} r={100} fill="#ffe08a" opacity={0.3} />
      <path d="M-50,10 L-50,-50 Q0,-120 50,-50 L50,10 Z" fill="#f2b636" stroke={INK} strokeWidth={4} />
      <rect x={-14} y={-30} width={28} height={40} rx={14} fill="#8e1e22" />
      {[-60, 0, 60].map((cx, i) => <ellipse key={i} cx={cx} cy={30} rx={70} ry={28} fill="#fffaf0" stroke="#e0c890" strokeWidth={3} />)}
    </>);
    case 'narak': case 'flame': return g(<><circle cy={-30} r={100} fill="#ff5a1a" opacity={0.2} /><Flame x={0} y={50} s={1.6} t={t} /></>);
    case 'yamlok': return g(<>
      <circle cy={-30} r={100} fill="#9a5adf" opacity={0.25} />
      <path d="M-80,60 L-80,-50 L-40,-90 L0,-60 L40,-90 L80,-50 L80,60 Z" fill="#1c0c18" stroke="#c9952f" strokeWidth={5} />
      <path d="M-30,60 L-30,0 Q0,-40 30,0 L30,60 Z" fill="#ff8a3a" opacity={0.85} />
    </>);
    case 'cycle': return g(<>
      <circle r={70} fill="none" stroke="#f2b636" strokeWidth={14} strokeDasharray="160 60" transform={`rotate(${t * 40})`} />
      <g transform={`rotate(${t * 40})`}><path d="M70,-30 L96,6 L48,6 Z" fill="#f2b636" /><path d="M-70,30 L-96,-6 L-48,-6 Z" fill="#f2b636" transform="rotate(0)" /></g>
      <circle r={22} fill="#fff6d0" />
    </>);
    case 'soul': return g(<><circle cy={-10} r={90} fill="#bfe0ff" opacity={0.3} /><g transform="translate(0 90) scale(0.42)"><Placed who="vriddh" x={0} s={1} t={t} sil={SOUL} y={0} /></g></>);
    case 'pind': return g(<><ellipse cy={30} rx={100} ry={30} fill="#3f8a3a" stroke={INK} strokeWidth={4} />
      {[-50, 0, 50, -25, 25].map((cx, i) => <circle key={i} cx={cx} cy={i < 3 ? 6 : -30} r={26} fill="#f4efe2" stroke="#b9a98a" strokeWidth={3} />)}</>);
    case 'kalash': return g(<>
      <path d="M-50,-40 Q-80,20 -40,60 L40,60 Q80,20 50,-40 Z" fill="#c9952f" stroke={INK} strokeWidth={4} />
      <rect x={-36} y={-60} width={72} height={22} rx={8} fill="#d9a441" stroke={INK} strokeWidth={4} />
      {[0, 1, 2].map(i => <path key={i} d={`M${-30 + i * 30},-60 Q${-40 + i * 30},-110 ${-20 + i * 30},-120`} stroke="#3f8a3a" strokeWidth={10} fill="none" strokeLinecap="round" />)}
    </>);
    case 'tarpan': return g(<>
      <path d="M-70,0 Q-60,40 0,44 Q60,40 70,0 Q40,16 0,16 Q-40,16 -70,0 Z" fill="#d6a47a" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3].map(i => { const k = ((t * 1.2 + i / 4) % 1); return <circle key={i} cx={4} cy={40 + k * 70} r={8} fill="#9fd8ff" opacity={1 - k} />; })}
      <path d="M-30,-60 Q0,-20 30,-60" stroke="#9fd8ff" strokeWidth={8} fill="none" />
    </>);
    case 'mask': return g(<><path d="M-80,-40 Q0,-90 80,-40 Q80,50 0,80 Q-80,50 -80,-40 Z" fill="#e8e0d0" stroke={INK} strokeWidth={5} />
      <path d="M-50,-10 Q-30,-26 -14,-10 Q-30,4 -50,-10 Z M14,-10 Q30,-26 50,-10 Q30,4 14,-10 Z" fill={INK} /><path d="M-30,40 Q0,20 30,40" stroke={INK} strokeWidth={5} fill="none" />
      <path d="M40,-60 L20,0 L36,20" stroke="#8e1e22" strokeWidth={4} fill="none" /></>);
    case 'dice': return g(<><rect x={-70} y={-70} width={110} height={110} rx={16} fill="#f4efe2" stroke={INK} strokeWidth={5} transform="rotate(-12)" />
      <rect x={0} y={-20} width={90} height={90} rx={14} fill="#e8dcc0" stroke={INK} strokeWidth={5} transform="rotate(14)" />
      {[[-40, -40], [0, 0], [-40, 0], [0, -40]].map(([cx, cy], i) => <circle key={i} cx={cx - 4} cy={cy + 4} r={9} fill="#8e1e22" transform="rotate(-12)" />)}
      {[[30, 10], [56, 40]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={9} fill={INK} transform="rotate(14)" />)}</>);
    case 'coins': return g(<><circle cy={-10} r={90} fill="#ffd54f" opacity={0.2} />
      {[0, 1, 2, 3, 4].map(i => <ellipse key={i} cx={-30} cy={50 - i * 18} rx={46} ry={16} fill="#f2b636" stroke={INK} strokeWidth={3} />)}
      {[0, 1, 2].map(i => <ellipse key={i} cx={40} cy={50 - i * 18} rx={46} ry={16} fill="#e0a02a" stroke={INK} strokeWidth={3} />)}</>);
    case 'fist': return g(<><path d="M-60,-30 Q-60,-70 -30,-70 L40,-70 Q70,-70 70,-40 L70,30 Q70,60 40,60 L-30,60 Q-60,60 -60,30 Z" fill="#b47e52" stroke={INK} strokeWidth={5} />
      {[-30, 0, 30].map(x => <line key={x} x1={x + 10} y1={-70} x2={x + 10} y2={-20} stroke={INK} strokeWidth={4} />)}
      <path d="M-60,0 Q-90,0 -90,-30" stroke={INK} strokeWidth={5} fill="none" />
      {[0, 1, 2].map(i => <line key={i} x1={80} y1={-40 + i * 30} x2={110} y2={-50 + i * 34} stroke="#ff6b5a" strokeWidth={6} strokeLinecap="round" />)}</>);
    case 'old': return g(<><g transform="translate(-10 90) scale(0.38)"><Placed who="vriddh" x={0} s={1} t={t} y={0} pose="kneel" /></g>
      <line x1={60} y1={-40} x2={70} y2={90} stroke="#6a4220" strokeWidth={8} strokeLinecap="round" /></>);
    case 'bowl': return g(<><path d="M-90,-10 Q-80,70 0,74 Q80,70 90,-10 Z" fill="#a0703a" stroke={INK} strokeWidth={5} /><ellipse cy={-10} rx={90} ry={22} fill="#5a3a1a" stroke={INK} strokeWidth={5} />
      <path d="M50,-80 Q70,-60 50,-40 Q30,-60 50,-80 Z" fill="#9fd8ff" stroke={INK} strokeWidth={3} /></>);
    case 'tear': return g(<path d="M0,-90 Q60,0 40,40 Q0,90 -40,40 Q-60,0 0,-90 Z" fill="#9fd8ff" stroke={INK} strokeWidth={5} />);
    case 'n1': case 'n2': case 'q': return g(<><circle r={86} fill={k === 'q' ? '#ffd25a' : '#5a1408'} stroke={GOLDC} strokeWidth={6} opacity={k === 'q' ? 0.95 : 1} />
      <text y={k === 'q' ? 40 : 38} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={k === 'q' ? 130 : 110} fill={k === 'q' ? '#3a1004' : '#ffd25a'}>{k === 'n1' ? '१' : k === 'n2' ? '२' : '?'}</text></>);
    case 'hourglass': return g(<><rect x={-70} y={-96} width={140} height={16} rx={6} fill="#a8761f" /><rect x={-70} y={80} width={140} height={16} rx={6} fill="#a8761f" />
      <path d="M-56,-80 L56,-80 L8,0 L56,80 L-56,80 L-8,0 Z" fill="#fff6e0" fillOpacity={0.4} stroke={INK} strokeWidth={4} />
      <path d={`M${-40 + 20 * ((t * 0.3) % 1)},-64 L${40 - 20 * ((t * 0.3) % 1)},-64 L4,-6 L-4,-6 Z`} fill="#f2b636" />
      <path d={`M-50,76 L50,76 L${10 + 30 * ((t * 0.3) % 1)},${60 - 40 * ((t * 0.3) % 1)} L${-10 - 30 * ((t * 0.3) % 1)},${60 - 40 * ((t * 0.3) % 1)} Z`} fill="#f2b636" /></>);
    case 'eye': return g(<><path d="M-100,0 Q0,-80 100,0 Q0,80 -100,0 Z" fill="#fff6e0" stroke={INK} strokeWidth={5} /><circle r={36} fill="#5a3a8a" /><circle r={16} fill={INK} />
      <circle cx={-10} cy={-10} r={7} fill="#fff" />{Array.from({length: 7}).map((_, i) => <line key={i} x1={0} y1={-70} x2={0} y2={-100} stroke="#ffd25a" strokeWidth={5} transform={`rotate(${-60 + i * 20})`} />)}</>);
    case 'diya': return g(<Diya x={0} y={50} s={1.6} t={t} />);
    case 'crown': return g(<Crown x={0} y={40} s={1.15} glow={1} />);
    case 'family': return g(<>{[[-56, 10, 0.9], [56, 10, 0.85], [0, 40, 0.7]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y})`}>
      <circle cy={-50 * s} r={30 * s} fill="#d6a47a" stroke={INK} strokeWidth={3} /><path d={`M${-44 * s},${30 * s} Q0,${-40 * s} ${44 * s},${30 * s} Z`} fill={['#c62828', '#2f7a8a', '#f2b636'][i]} stroke={INK} strokeWidth={3} /></g>)}</>);
    case 'hands': return g(<><circle cy={-20} r={90} fill="#ffd27a" opacity={0.2} />
      <path d="M-90,20 Q-60,-30 -10,-20 L-10,40 Q-60,60 -90,20 Z" fill="#d6a47a" stroke={INK} strokeWidth={4} />
      <path d="M90,20 Q60,-30 10,-20 L10,40 Q60,60 90,20 Z" fill="#c08a5e" stroke={INK} strokeWidth={4} />
      <circle cy={-50} r={24} fill="#ff8a2a" stroke={INK} strokeWidth={3} /></>);
    case 'sun': return g(<><circle r={56} fill="#ffd25a" stroke="#fff3c4" strokeWidth={6} />{Array.from({length: 12}).map((_, i) => <line key={i} x1={0} y1={-70} x2={0} y2={-100} stroke="#ffd25a" strokeWidth={8} strokeLinecap="round" transform={`rotate(${i * 30 + t * 12})`} />)}</>);
    case 'lotus': return g(<><circle cy={-10} r={90} fill="#ffc0d8" opacity={0.25} />
      {[-60, -30, 0, 30, 60].map((a, i) => <path key={i} d="M0,40 Q-34,-20 0,-80 Q34,-20 0,40 Z" fill={i % 2 ? '#f48fb1' : '#f8bbd0'} stroke={INK} strokeWidth={3} transform={`rotate(${a} 0 40)`} />)}
      <ellipse cy={44} rx={90} ry={16} fill="#3f8a3a" stroke={INK} strokeWidth={3} /></>);
    case 'heart': return g(<><circle r={90} fill="#ff6b8a" opacity={0.2} /><path d="M0,70 Q-100,0 -70,-50 Q-36,-90 0,-44 Q36,-90 70,-50 Q100,0 0,70 Z" fill="#e53950" stroke={INK} strokeWidth={5} transform={`scale(${1 + 0.05 * Math.sin(t * 6)})`} /></>);
    case 'scale': return g(<><rect x={-6} y={-70} width={12} height={150} fill="#c9952f" /><rect x={-100} y={-80} width={200} height={10} rx={5} fill="#d9a441" />
      {[-90, 90].map(x => <g key={x}><line x1={x} y1={-75} x2={x - 30} y2={0} stroke="#d9a441" strokeWidth={3} /><line x1={x} y1={-75} x2={x + 30} y2={0} stroke="#d9a441" strokeWidth={3} />
        <path d={`M${x - 40},0 Q${x},30 ${x + 40},0 Z`} fill="#d9a441" stroke={INK} strokeWidth={3} /></g>)}<rect x={-50} y={76} width={100} height={16} rx={6} fill="#a8761f" /></>);
    case 'road': return g(<><path d="M-90,90 L-14,-80 L14,-80 L90,90 Z" fill="#c9a46a" stroke={INK} strokeWidth={4} /><path d="M0,80 L0,60 M0,40 L0,20 M0,0 L0,-16 M0,-36 L0,-48" stroke="#fff6d0" strokeWidth={6} />
      <circle cy={-96} r={20} fill="#ffd25a" /><circle cy={-96} r={44} fill="#ffd25a" opacity={0.25} /></>);
    default: return g(<circle r={60} fill="#ffd25a" />);
  }
};
const BigIcon: React.FC<{k: string; t: number; s?: number}> = ({k, t, s = 1}) => (
  <svg width={260 * s} height={260 * s} viewBox="-130 -130 260 260" style={{overflow: 'visible'}}><Icon k={k} t={t} /></svg>
);

// ---------- HOOK: a lamp in the dark; it goes out and a small light rises ----------
const YDiya: React.FC<SetProps> = ({sc, t, dur}) => {
  const out = !!sc.out;
  const fade = out ? interpolate(t, [dur * 0.25, dur * 0.45], [1, 0], cl) : 1;
  const rise = out ? interpolate(t, [dur * 0.42, dur * 0.95], [0, 1], {...cl, easing: io}) : 0;
  const k = interpolate(t, [0.1, 0.7], [0, 1], {...cl, easing: ease});
  return (
    <AbsoluteFill>
      <Void t={t} hue={out ? '#1a1430' : '#4a1a08'} />
      <Scene>
        <Diya x={960} y={820} s={3} t={t} on={fade} />
        {out && fade < 1 && Array.from({length: 3}).map((_, i) => (
          <path key={i} d={`M${960 + i * 6},${690 - rise * 40} Q${930 + 40 * Math.sin(t * 2 + i)},${560 - rise * 100} ${970 + 30 * Math.sin(t * 1.5 + i)},${430 - rise * 120}`}
            stroke="#c8c0d8" strokeWidth={10 - i * 2} fill="none" opacity={0.35 * (1 - fade) * (1 - rise * 0.6)} strokeLinecap="round" />
        ))}
        {rise > 0 && <Orb x={960 + Math.sin(rise * 7) * 40} y={660 - rise * 520} r={18 + 10 * rise} t={t} />}
      </Scene>
      {sc.text && <Top top={150} op={k}><GoldText text={sc.text} size={150} style={{transform: `scale(${1.25 - 0.25 * k})`}} /></Top>}
      {out && <Top top={140} op={interpolate(t, [dur * 0.5, dur * 0.65], [0, 1], cl)}><GoldText text="हम कहाँ जाते हैं?" size={120} /></Top>}
    </AbsoluteFill>
  );
};

// ---------- body at rest, the soul rises out of it ----------
const Room: React.FC<{t: number; dim?: number}> = ({t, dim = 0}) => (
  <AbsoluteFill>
    <svg width={W} height={1080} style={{position: 'absolute'}}>
      <defs><linearGradient id="rmw" x1={0} y1={0} x2={0} y2={1}><stop offset="0" stopColor="#3a2418" /><stop offset="1" stopColor="#1e120a" /></linearGradient></defs>
      <rect width={W} height={1080} fill="url(#rmw)" />
      <rect x={1380} y={160} width={300} height={360} rx={150} fill="#0c1430" stroke="#5a3a22" strokeWidth={16} />
      <circle cx={1530} cy={300} r={46} fill="#eef2ff" opacity={0.85} />
      {[1455, 1530, 1605].map(x => <line key={x} x1={x} y1={170} x2={x} y2={515} stroke="#5a3a22" strokeWidth={8} />)}
      <rect y={GROUND - 20} width={W} height={1080 - GROUND + 20} fill="#2a1a10" />
      <Diya x={280} y={GROUND + 40} s={1.4} t={t} on={1 - dim * 0.7} />
    </svg>
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 40% 50%, rgba(255,170,80,${0.12 * (1 - dim)}), rgba(0,0,0,${0.35 + 0.35 * dim}))`}} />
  </AbsoluteFill>
);
const YSoulRise: React.FC<SetProps> = ({sc, t, dur}) => {
  const dark = !!sc.dark, bed = !!sc.bed;
  const p = interpolate(t, [dur * 0.18, dur * 0.8], [0, 1], {...cl, easing: io});
  const shake = dark ? Math.sin(t * 30) * 6 * (1 - p) : 0;
  const k = interpolate(t, [0.2, 0.8], [0, 1], cl);
  return (
    <AbsoluteFill>
      {bed ? <Room t={t} dim={dark ? 0.6 : 0.3} /> : <><Void t={t} hue="#2a1a40" /></>}
      <Scene>
        {bed ? <Bed x={960} t={t} /> : <g>
          <rect x={620} y={GROUND - 30} width={680} height={30} rx={10} fill="#f4efe2" />
          <Placed who="vriddh" x={0.58} s={0.92} pose="down" t={t} y={GROUND - 30} />
          <Diya x={1400} y={GROUND} s={1.2} t={t} />
        </g>}
        <g transform={`translate(${shake} 0)`}>
          <Ghost x={0.5} y={GROUND - 120 - 170 * p} s={0.8} t={t} dark={dark} op={0.15 + 0.7 * p} pose={dark ? 'stand' : 'namaste'} expr={dark ? 'sad' : undefined} />
        </g>
      </Scene>
      {dark ? <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, rgba(120,10,10,${0.25 * p}), rgba(0,0,0,${0.3 * p}))`}} />
        : <Effects fx={['glory']} t={t * p} dur={dur} front />}
      {sc.text && <Top top={60} op={k}><GoldText text={sc.text} size={fitSize(sc.text, 100, 1500)} /></Top>}
    </AbsoluteFill>
  );
};

// ---------- split screen: two worlds ----------
const Panel: React.FC<{kind: string; t: number; left: boolean}> = ({kind, t, left}) => (
  <div style={{position: 'absolute', left: left ? 0 : 960, top: 0, width: 960, height: 1080, overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: -480, top: 0, width: 1920, height: 1080}}>
      {kind === 'swarg' && <><Backdrop bg="heaven" t={t} pan={0} id="ps1" /><Effects fx={['glory']} t={t} dur={9} front={false} />
        <Scene><Ghost x={0.5} s={1.05} t={t} pose="namaste" /></Scene><Effects fx={['petals']} t={t} dur={9} front /></>}
      {kind === 'narak' && <><Backdrop bg="narak" t={t} pan={0} id="ps2" /><Scene><Ghost x={0.5} s={1.05} t={t} dark pose="kneel" expr="sad" /></Scene><Effects fx={['embers']} t={t} dur={9} front /></>}
      {kind === 'kind' && <><Backdrop bg="city" mood="day" t={t} pan={0} id="ps3" /><Scene>
        <Placed who="beta" x={0.4} s={1.05} pose="bless" item="pouch" t={t} /><Placed who="vriddh" x={0.6} s={1.0} pose="namaste" flip t={t} /></Scene>
        <Effects fx={['petals']} t={t} dur={9} front /></>}
      {kind === 'cruel' && <><Backdrop bg="field" mood="storm" t={t} pan={0} id="ps4" /><Scene>
        <Placed who="praja2" x={0.5} s={1.05} pose="curse" expr="angry" t={t} /></Scene>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0), rgba(40,0,0,0.5))'}} /></>}
    </div>
  </div>
);
const YSplit: React.FC<SetProps> = ({sc, t}) => {
  const k = interpolate(t, [0, 0.7], [0, 1], {...cl, easing: ease});
  const r = interpolate(t, [0.6, 1.3], [0, 1], {...cl, easing: ease});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <div style={{opacity: k}}><Panel kind={sc.left} t={t} left /></div>
      <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 0 0 ${960 + (1 - r) * 960}px)`}}><Panel kind={sc.right} t={t} left={false} /></div>
      <div style={{position: 'absolute', left: 952, top: 0, width: 16, height: 1080, background: 'linear-gradient(180deg,#fff3c4,#e0901c)', boxShadow: '0 0 30px #ffb347'}} />
      <div style={{position: 'absolute', left: 0, top: 50, width: 960, display: 'flex', justifyContent: 'center', opacity: k}}><GoldText text={sc.lt} size={fitSize(sc.lt, 86, 820)} /></div>
      <div style={{position: 'absolute', left: 960, top: 50, width: 960, display: 'flex', justifyContent: 'center', opacity: r}}><GoldText text={sc.rt} size={fitSize(sc.rt, 86, 820)} color="#ffd8cc" /></div>
    </AbsoluteFill>
  );
};

// ---------- title card ----------
const YTitle: React.FC<SetProps> = ({t, f, fps, dur}) => {
  const k = spring({frame: f, fps, config: {damping: 12, mass: 0.8}});
  const k2 = interpolate(t, [0.9, 1.5], [0, 1], cl);
  return (
    <AbsoluteFill>
      <Backdrop bg="cosmos" t={t} pan={0} id="yt" />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 12% 10%, rgba(255,210,120,0.45), rgba(0,0,0,0) 45%), radial-gradient(ellipse at 90% 95%, rgba(220,50,20,0.45), rgba(0,0,0,0) 45%)'}} />
      <Scene>
        <Ghost x={0.5} y={GROUND + 60} s={0.75} t={t} anim="walk" op={0.7} />
        <Flame x={1780} y={1060} s={1.6} t={t} /><Flame x={1640} y={1080} s={1.1} t={t + 2} />
        <g transform="translate(220 170)"><Icon k="swarg" t={t} /></g>
      </Scene>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0.6), rgba(0,0,0,0) 55%)'}}>
        <div style={{transform: `scale(${1.6 - 0.6 * k})`, opacity: Math.min(1, k * 1.5), display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: -120}}>
          <GoldText text="स्वर्ग, नरक और यमलोक" size={150} />
        </div>
        <Body text="मृत्यु के बाद आत्मा की यात्रा" size={66} style={{opacity: k2, marginTop: 4}} />
      </AbsoluteFill>
      <Effects fx={['embers']} t={t} dur={dur} front />
    </AbsoluteFill>
  );
};

// ---------- cards that pop in on spoken words ----------
const YCards: React.FC<SetProps> = ({sc, t, f, fps, dur}) => {
  const items: [string, string][] = sc.items || [];
  const n = items.length, who: string | undefined = sc.who;
  const cw = n > 3 ? 290 : 330, gap = n > 3 ? 34 : 50;
  const span = n * cw + (n - 1) * gap, cx0 = (who ? 1220 : 960) - span / 2;
  const dark = !!sc.dark, goes = !!sc.goes;
  const nm = (sc.marks || []).length;
  const goAt = goes ? mk(sc, n - 1, dur, n) : 999;
  return (
    <AbsoluteFill>
      {sc.bg ? <><Blur bg={sc.bg} mood={sc.mood} t={t} id="yc" />{sc.bg === 'heaven' ? <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(90,40,0,0.25), rgba(70,30,0,0.6))'}} /> : <Dark k={0.5} />}</> : <Void t={t} hue={dark ? '#4a0a08' : '#4a2a08'} cx={who ? 1220 : 960} />}
      {who && <div style={{position: 'absolute', left: 70, top: 240, width: 560, height: 560, borderRadius: '50%', overflow: 'hidden', border: `8px solid ${GOLDC}`,
        background: 'radial-gradient(circle, #6a3a7a, #1a0a20)', boxShadow: '0 0 70px rgba(255,180,70,0.3)'}}>
        <div style={{marginTop: 30}}><Portrait who={who} size={560} t={t} /></div></div>}
      {items.map(([icon, name], i) => {
        const at = nm ? mk(sc, Math.min(i, nm - 1), dur, n) + (i >= nm ? 0.3 * (i - nm + 1) : 0) : (dur * 0.7 * i) / n + 0.2;
        if (t < at - 0.05) return null;
        const k = pop(f, fps, at);
        const last = i === n - 1;
        const fall = goes && !last ? interpolate(t, [goAt - 0.6 + i * 0.12, goAt + 0.3 + i * 0.12], [0, 1], {...cl, easing: Easing.in(Easing.quad)}) : 0;
        const center = goes && last ? interpolate(t, [goAt + 0.3, goAt + 1.1], [0, 1], {...cl, easing: io}) : 0;
        const x = cx0 + i * (cw + gap), xc = 960 - cw / 2;
        const hl = sc.hl === i || (goes && last);
        const strike = sc.strike ? interpolate(t, [at + 0.5, at + 0.8], [0, 1], cl) : 0;
        return (
          <div key={i} style={{position: 'absolute', left: x + (xc - x) * center, top: 250, width: cw, height: 470, borderRadius: 28,
            background: dark ? 'linear-gradient(180deg, rgba(60,6,6,0.95), rgba(20,2,2,0.95))' : 'linear-gradient(180deg, rgba(70,20,6,0.94), rgba(30,8,2,0.94))',
            border: `6px solid ${dark ? '#c0392b' : GOLDC}`, boxShadow: hl ? `0 0 ${60 + 20 * Math.sin(t * 4)}px rgba(255,210,90,0.75)` : '0 10px 40px rgba(0,0,0,0.6)',
            transform: `translateY(${fall * 800}px) rotate(${fall * (i % 2 ? 22 : -18)}deg) scale(${k * (1 + 0.15 * center)})`, opacity: 1 - fall,
            filter: fall > 0 ? `grayscale(${Math.min(1, fall * 3)})` : undefined, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <div style={{marginTop: 20, position: 'relative'}}>
              <BigIcon k={icon} t={t} s={(cw - 40) / 260} />
              {strike > 0 && <svg width={cw - 40} height={cw - 40} style={{position: 'absolute', left: 0, top: 0}}>
                <line x1={20} y1={20} x2={20 + (cw - 80) * strike} y2={20 + (cw - 80) * strike} stroke="#ffd25a" strokeWidth={14} strokeLinecap="round" />
                <line x1={cw - 60} y1={20} x2={cw - 60 - (cw - 80) * strike} y2={20 + (cw - 80) * strike} stroke="#ffd25a" strokeWidth={14} strokeLinecap="round" /></svg>}
            </div>
            <GoldText text={name} size={fitSize(name, 64, cw - 30)} style={{marginTop: 4}} color={dark ? '#ffd8cc' : undefined} />
          </div>
        );
      })}
      {goes && <Top top={800} op={interpolate(t, [goAt + 0.8, goAt + 1.3], [0, 1], cl)}><Body text="साथ जाते हैं केवल कर्म" size={64} color="#ffe08a" /></Top>}
    </AbsoluteFill>
  );
};

// ---------- the secret: a closed casket (open = light pours out) ----------
const YSecret: React.FC<SetProps> = ({sc, t, dur}) => {
  const open = sc.open ? interpolate(t, [dur * 0.3, dur * 0.6], [0, 1], {...cl, easing: io}) : 0;
  const k = interpolate(t, [0.2, 0.8], [0, 1], cl);
  return (
    <AbsoluteFill>
      <Void t={t} hue="#3a1a4a" />
      <Scene>
        <g transform="translate(960 780)">
          {open > 0 && Array.from({length: 9}).map((_, i) => <path key={i} d="M0,-140 L-60,-900 L60,-900 Z" fill="#fff4c8" opacity={0.16 * open} transform={`rotate(${-40 + i * 10} 0 -140)`} />)}
          <ellipse cy={-100} rx={340} ry={220} fill="#ffd27a" opacity={0.12 + 0.2 * open + 0.04 * Math.sin(t * 3)} />
          <rect x={-240} y={-160} width={480} height={200} rx={20} fill="#5a2a10" stroke={INK} strokeWidth={6} />
          <rect x={-240} y={-100} width={480} height={20} fill="#d9a441" />
          {[-180, 0, 180].map(x => <rect key={x} x={x - 12} y={-160} width={24} height={200} fill="#c9952f" />)}
          <g transform={`translate(-240 -160) rotate(${-open * 28})`} opacity={1 - 0.7 * open}>
            <path d="M0,0 Q240,-120 480,0 Z" fill="#6a3416" stroke={INK} strokeWidth={6} />
            <path d="M20,-6 Q240,-100 460,-6" stroke="#d9a441" strokeWidth={10} fill="none" />
          </g>
          {open < 0.5 && <g opacity={1 - open * 2}><rect x={-34} y={-150} width={68} height={60} rx={10} fill="#f2b636" stroke={INK} strokeWidth={4} /><circle cy={-124} r={10} fill={INK} /></g>}
          <line x1={-230} y1={-160} x2={230} y2={-160} stroke="#ffe08a" strokeWidth={4 + 6 * (0.5 + 0.5 * Math.sin(t * 4))} opacity={open > 0 ? 0 : 0.8} />
        </g>
        {!sc.open && <text x={960} y={420} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={240} fill="#ffd25a" opacity={0.85 * k} transform={`translate(0 ${Math.sin(t * 2) * 10})`}>?</text>}
      </Scene>
      {sc.text && <Top top={70} op={k}><GoldText text={sc.text} size={130} /></Top>}
    </AbsoluteFill>
  );
};

// ---------- the important note ----------
const YNote: React.FC<SetProps> = ({sc, t, dur}) => {
  const lines: string[] = sc.lines || [];
  const k = interpolate(t, [0, 0.6], [0, 1], {...cl, easing: ease});
  return (
    <AbsoluteFill>
      <Void t={t} hue="#4a2a08" />
      <div style={{position: 'absolute', left: 260, top: 200, width: 1400, height: 680, borderRadius: 36, background: 'linear-gradient(180deg, #f6e3b4, #e8c98a)',
        border: '10px solid #b9791c', boxShadow: '0 20px 80px rgba(0,0,0,0.6)', transform: `scale(${0.9 + 0.1 * k})`, opacity: k, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <svg width={200} height={170} viewBox="-100 -150 200 170" style={{overflow: 'visible'}}><Diya x={0} y={0} s={1.7} t={t} /></svg>
        <GoldText text="एक ज़रूरी बात" size={96} color="#7a2a08" />
        {lines.map((l, i) => (
          <Body key={i} text={l} size={fitSize(l, 66, 1250)} color="#3a1a08" style={{textShadow: 'none', opacity: interpolate(t, [0.6 + i * dur * 0.3, 1.1 + i * dur * 0.3], [0, 1], cl)}} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- one big idea: icon + gold words ----------
const YBig: React.FC<SetProps> = ({sc, t, f, fps}) => {
  const k = spring({frame: f - 4, fps, config: {damping: 13}});
  const text: string = sc.text || '';
  return (
    <AbsoluteFill>
      {sc.bg ? <><Blur bg={sc.bg} t={t} id="yb" px={8} /><AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(90,40,0,0.35), rgba(60,24,0,0.7))'}} /></> : <Void t={t} hue={sc.hue || '#2a1a4a'} />}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        {sc.icon && <div style={{transform: `scale(${0.6 + 0.4 * k}) translateY(${Math.sin(t * 1.5) * 6}px)`, opacity: Math.min(1, k * 1.5), marginBottom: 10}}><BigIcon k={sc.icon} t={t} s={1.35} /></div>}
        <div style={{transform: `scale(${1.3 - 0.3 * k})`, opacity: Math.min(1, k * 1.4)}}><GoldText text={text} size={fitSize(text, 150, 1600)} /></div>
        {sc.sub && <Body text={sc.sub} size={fitSize(sc.sub, 66, 1400)} style={{opacity: interpolate(t, [0.8, 1.3], [0, 1], cl), marginTop: 6}} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- old body -> soul -> new body ----------
const YClothes: React.FC<SetProps> = ({t, dur}) => {
  const p = t / dur;
  const leave = interpolate(p, [0.2, 0.62], [0, 1], {...cl, easing: io});
  const born = interpolate(p, [0.58, 0.72], [0, 1], cl);
  const ox = 0.24 * W, nx = 0.76 * W;
  const sx = ox + (nx - ox) * leave, sy = GROUND - 330 - Math.sin(leave * Math.PI) * 300;
  const k = interpolate(t, [0.3, 0.9], [0, 1], cl);
  return (
    <AbsoluteFill>
      <Backdrop bg="cosmos" t={t} pan={0} id="ycl" />
      <Scene>
        <g opacity={1 - 0.65 * leave} style={{filter: `grayscale(${leave})`}}><Placed who="vriddh" x={0.24} s={1.1} pose="stand" expr="sad" t={t} /></g>
        <g opacity={0.25 + 0.75 * born}><Placed who="beta" x={0.76} s={1.1} pose={born > 0.5 ? 'bless' : 'stand'} flip t={t} look={undefined} /></g>
        {born > 0 && <circle cx={nx} cy={GROUND - 260} r={260 * born} fill="#fff4c8" opacity={0.35 * (1 - born)} />}
        {leave > 0.02 && leave < 0.99 && <Orb x={sx} y={sy} r={22} t={t} />}
        <path d={`M${ox + 60},${GROUND - 420} Q960,${GROUND - 820} ${nx - 60},${GROUND - 420}`} stroke="#eaf6ff" strokeWidth={4} fill="none" strokeDasharray="14 14" opacity={0.35} />
      </Scene>
      <div style={{position: 'absolute', left: 0.24 * W - 300, top: 70, width: 600, display: 'flex', justifyContent: 'center', opacity: k}}><GoldText text="पुराना शरीर" size={80} color="#cfc6b8" /></div>
      <div style={{position: 'absolute', left: 0.76 * W - 300, top: 70, width: 600, display: 'flex', justifyContent: 'center', opacity: born}}><GoldText text="नया शरीर" size={80} /></div>
      <Top top={470} op={interpolate(p, [0.3, 0.4], [0, 1], cl) * (1 - born)}><Body text="आत्मा" size={64} color="#dff0ff" /></Top>
    </AbsoluteFill>
  );
};

// ---------- weapons, fire and water cannot touch the soul ----------
const YElements: React.FC<SetProps> = ({sc, t, dur}) => {
  const m = [0, 1, 2].map(i => mk(sc, i, dur, 3));
  const sw = interpolate(t, [m[0], m[0] + 0.8], [0, 1], cl);
  const fire = interpolate(t, [m[1] - 0.1, m[1] + 0.4], [0, 1], cl) * interpolate(t, [m[2] - 0.2, m[2] + 0.2], [1, 0.25], cl);
  const wave = interpolate(t, [m[2], m[2] + 1.4], [0, 1], cl);
  const chips: [string, number][] = [['शस्त्र', m[0]], ['आग', m[1]], ['जल', m[2]]];
  return (
    <AbsoluteFill>
      <Void t={t} hue="#1a2a4a" />
      <Scene>
        <Ghost x={0.5} s={1.15} t={t} pose="dhyan" />
        {sw > 0 && sw < 1 && <g transform={`translate(960 ${GROUND - 330}) rotate(${-70 + 140 * sw})`}>
          <rect x={-10} y={-430} width={20} height={360} fill="#d8dde8" stroke={INK} strokeWidth={3} /><rect x={-40} y={-70} width={80} height={16} fill="#c9952f" /><rect x={-8} y={-56} width={16} height={60} fill="#5a3a1a" />
          <path d="M-10,-430 L0,-470 L10,-430 Z" fill="#d8dde8" /></g>}
        {sw > 0.4 && sw < 1 && <circle cx={960} cy={GROUND - 330} r={120 * sw} fill="#fff" opacity={0.3 * (1 - sw)} />}
        {fire > 0 && [-200, -90, 0, 90, 200].map((dx, i) => <Flame key={i} x={960 + dx} y={GROUND + 20} s={(1.2 + (i % 2) * 0.4) * fire} t={t + i} />)}
        {wave > 0 && wave < 1 && <path d={`M${-200 + wave * 2600 - 1400},1080 L${-200 + wave * 2600 - 1400},${GROUND - 380} Q${wave * 2600 - 1200},${GROUND - 560} ${wave * 2600 - 1000},${GROUND - 380} Q${wave * 2600 - 700},${GROUND - 240} ${wave * 2600 - 400},${GROUND - 330} L${wave * 2600 - 400},1080 Z`}
          fill="#3a8ad0" opacity={0.55} />}
      </Scene>
      <div style={{position: 'absolute', left: 0, top: 60, width: W, display: 'flex', justifyContent: 'center', gap: 60}}>
        {chips.map(([w, at]) => (
          <div key={w} style={{opacity: interpolate(t, [at - 0.1, at + 0.3], [0, 1], cl), background: 'rgba(40,10,4,0.85)', border: `4px solid ${GOLDC}`, borderRadius: 24, padding: '0 36px 6px',
            display: 'flex', alignItems: 'center', gap: 16}}>
            <GoldText text={w} size={70} /><Body text="✗" size={60} color="#ff6b5a" />
          </div>
        ))}
      </div>
      <Bottom bottom={50} op={interpolate(t, [dur - 1.4, dur - 0.9], [0, 1], cl)}><GoldText text="आत्मा अछूती रहती है" size={76} /></Bottom>
    </AbsoluteFill>
  );
};

// ---------- a doorway of light ----------
const YDoor: React.FC<SetProps> = ({t, dur}) => {
  const p = t / dur;
  const open = interpolate(p, [0.1, 0.4], [0, 1], {...cl, easing: io});
  const walk = interpolate(p, [0.3, 0.95], [0, 1], {...cl, easing: io});
  return (
    <AbsoluteFill>
      <Backdrop bg="cosmos" t={t} pan={0} id="ydr" />
      <Scene>
        <g transform="translate(960 930)">
          <rect x={-210} y={-640} width={420} height={640} fill="#fff6d8" opacity={open} />
          <ellipse cy={-320} rx={420 * open} ry={500} fill="#fff4c8" opacity={0.25 * open} />
          <rect x={-210} y={-640} width={210 * (1 - open)} height={640} fill="#4a2a18" stroke={INK} strokeWidth={5} />
          <rect x={210 - 210 * (1 - open)} y={-640} width={210 * (1 - open)} height={640} fill="#4a2a18" stroke={INK} strokeWidth={5} />
          <path d="M-260,0 L-260,-650 Q0,-860 260,-650 L260,0 L210,0 L210,-640 Q0,-800 -210,-640 L-210,0 Z" fill="#8a5a2a" stroke={INK} strokeWidth={6} />
          <path d="M-240,-660 Q0,-840 240,-660" stroke="#d9a441" strokeWidth={10} fill="none" />
        </g>
        <Ghost x={0.18 + 0.32 * walk} s={0.95 - 0.25 * walk} y={GROUND - 20 * walk} t={t} anim={walk > 0 && walk < 1 ? 'walk' : undefined} op={0.85 * (1 - interpolate(walk, [0.85, 1], [0, 1], cl))} />
      </Scene>
      <Top top={50} op={interpolate(t, [0.3, 0.8], [0, 1], cl)}><GoldText text="मृत्यु: एक पड़ाव, एक द्वार" size={96} /></Top>
    </AbsoluteFill>
  );
};

// ---------- roads: fork / shady (good) / scorching (bad) / rebirth vs moksha ----------
const YRoads: React.FC<SetProps> = ({sc, t, dur}) => {
  const mode = sc.mode || 'fork';
  const p = t / dur;
  if (mode === 'good' || mode === 'bad') {
    const good = mode === 'good';
    return (
      <AbsoluteFill>
        {good ? <Backdrop bg="forest" mood="day" t={t} pan={0} id="yrg" /> : <svg width={W} height={1080} style={{position: 'absolute'}}>
          <defs><linearGradient id="yrb" x1={0} y1={0} x2={0} y2={1}><stop offset="0" stopColor="#ffb347" /><stop offset="0.6" stopColor="#ffe0a0" /><stop offset="1" stopColor="#c8742a" /></linearGradient></defs>
          <rect width={W} height={1080} fill="url(#yrb)" />
          <circle cx={960} cy={200} r={150} fill="#fffbe0" /><circle cx={960} cy={200} r={260 + 10 * Math.sin(t * 3)} fill="#fff4c0" opacity={0.35} />
          <rect y={600} width={W} height={480} fill="#b8763a" />
          {Array.from({length: 18}).map((_, i) => <path key={i} d={`M${random(`ck${i}`) * W},${640 + random(`cy${i}`) * 420} l${30 + random(`cl${i}`) * 60},${-10 + random(`cm${i}`) * 30} l${20},${30}`} stroke="#7a4a1a" strokeWidth={3} fill="none" />)}
          {Array.from({length: 9}).map((_, i) => { const x = 80 + i * 230, y = 700 + (i % 3) * 110; return <g key={i} transform={`translate(${x} ${y})`} stroke="#4a2a10" strokeWidth={5} fill="none">
            <path d="M0,0 L-30,-60 M0,0 L10,-80 M0,0 L40,-50 M-15,-30 L-40,-34 M5,-40 L24,-56 M25,-30 L44,-20" /></g>; })}
          {Array.from({length: 6}).map((_, i) => <path key={i} d={`M${i * 340 + ((t * 30) % 340)},${560 + 6 * Math.sin(t * 4 + i)} q40,-10 80,0 t80,0`} stroke="#fff6d0" strokeWidth={3} fill="none" opacity={0.4} />)}
        </svg>}
        <Scene>
          {good && <g><path d={`M760,1080 L930,${600} L990,${600} L1160,1080 Z`} fill="#d8b47a" opacity={0.7} />
            <g transform="translate(1340 930)"><path d="M-40,0 Q-60,-70 -20,-100 L20,-100 Q60,-70 40,0 Z" fill="#b5651d" stroke={INK} strokeWidth={4} /><ellipse cy={-100} rx={24} ry={8} fill="#7a4a1a" /></g></g>}
          <Ghost x={0.38 + 0.12 * p} s={1} t={t} dark={!good} anim="walk" expr={good ? undefined : 'sad'} />
          {good && <rect width={W} height={1080} fill="#2a5a1a" opacity={0.12} />}
        </Scene>
        {good ? <Effects fx={['petals']} t={t} dur={dur} front /> : <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 20%, rgba(255,255,220,0.25), rgba(120,40,0,0.25))'}} />}
        <Top top={50} op={interpolate(t, [0.4, 0.9], [0, 1], cl)}>
          <div style={{background: 'rgba(30,10,2,0.7)', borderRadius: 26, padding: '0 40px 6px'}}><GoldText text={good ? 'छाया • जल • सुखद मार्ग' : 'तपती धूप • काँटे • कष्ट'} size={84} color={good ? undefined : '#ffd8cc'} /></div>
        </Top>
      </AbsoluteFill>
    );
  }
  const moksha = mode === 'moksha';
  const m0 = mk(sc, 0, dur, 2), m1 = mk(sc, 1, dur, 2);
  const lk = moksha ? interpolate(t, [m0 - 0.1, m0 + 0.5], [0, 1], cl) : interpolate(t, [dur * 0.4, dur * 0.6], [0, 1], cl);
  const rk = moksha ? interpolate(t, [m1 - 0.1, m1 + 0.5], [0, 1], cl) : lk;
  return (
    <AbsoluteFill>
      <Backdrop bg="cosmos" t={t} pan={0} id="yrf" />
      <AbsoluteFill style={{background: moksha ? 'radial-gradient(ellipse at 76% 18%, rgba(255,240,190,0.55), rgba(0,0,0,0) 40%)'
        : 'radial-gradient(ellipse at 22% 25%, rgba(255,210,120,0.45), rgba(0,0,0,0) 40%), radial-gradient(ellipse at 78% 25%, rgba(220,40,20,0.45), rgba(0,0,0,0) 40%)'}} />
      <Scene>
        <path d="M860,1080 L940,820 L980,820 L1060,1080 Z" fill="#e8f0ff" opacity={0.35} />
        <path d={`M940,820 Q700,600 ${moksha ? 520 : 420},${moksha ? 470 : 300}`} stroke={moksha ? '#ffd27a' : '#ffd27a'} strokeWidth={60} fill="none" opacity={0.35 * lk + 0.1} strokeLinecap="round" />
        <path d={`M980,820 Q1220,600 1500,${moksha ? 200 : 300}`} stroke={moksha ? '#fff6d0' : '#e2402a'} strokeWidth={60} fill="none" opacity={0.35 * rk + 0.1} strokeLinecap="round" />
        {moksha ? <g>
          <g transform="translate(500 400)" opacity={lk}><circle r={130} fill="none" stroke="#f2b636" strokeWidth={14} strokeDasharray="200 60" transform={`rotate(${t * 50})`} /></g>
          <g transform="translate(1520 190)" opacity={rk}><circle r={90} fill="#fff6d0" /><circle r={180 + 12 * Math.sin(t * 2)} fill="#fff4c8" opacity={0.3} /></g>
        </g> : <g>
          <g transform="translate(400 280)" opacity={lk}><Icon k="swarg" t={t} /></g>
          <g transform="translate(1520 300)" opacity={rk}><Icon k="narak" t={t} /></g>
        </g>}
        <Ghost x={0.5} s={0.8} y={GROUND + 40} t={t} />
      </Scene>
      {moksha && <>
        <div style={{position: 'absolute', left: 300, top: 560, width: 400, display: 'flex', justifyContent: 'center', opacity: lk}}><GoldText text="पुनर्जन्म" size={86} /></div>
        <div style={{position: 'absolute', left: 1320, top: 340, width: 400, display: 'flex', justifyContent: 'center', opacity: rk}}><GoldText text="मोक्ष" size={110} /></div>
      </>}
      {!moksha && <Top top={60} op={interpolate(t, [0.3, 0.8], [0, 1], cl)}><GoldText text="हर आत्मा की यात्रा अलग" size={90} /></Top>}
    </AbsoluteFill>
  );
};

// ---------- the scales of karma (or: king and pauper weigh the same) ----------
const YScale: React.FC<SetProps> = ({sc, t, dur}) => {
  const eq = sc.mode === 'equal';
  const m = [0, 1, 2].map(i => mk(sc, i, dur, eq ? 2 : 3));
  const tiltT = eq ? Math.sin(t * 1.2) * 1.2 * interpolate(t, [0, 1.2], [1, 0.2], cl)
    : interpolate(t, [m[0], m[0] + 0.6, m[1], m[1] + 0.6], [0, -12, -12, 12], {...cl, easing: io}) + Math.sin(t * 1.6) * 0.8;
  const arm = 440, cx = 960, cy = 340, a = (tiltT * Math.PI) / 180;
  const L: [number, number] = [cx - arm * Math.cos(a), cy + arm * Math.sin(a)];
  const R: [number, number] = [cx + arm * Math.cos(a), cy - arm * Math.sin(a)];
  const pan = (x: number, y: number, kids: React.ReactNode) => (
    <g><line x1={x} y1={y} x2={x - 120} y2={y + 220} stroke={GOLDC} strokeWidth={4} /><line x1={x} y1={y} x2={x + 120} y2={y + 220} stroke={GOLDC} strokeWidth={4} />
      <path d={`M${x - 150},${y + 220} Q${x},${y + 300} ${x + 150},${y + 220} Z`} fill="#d9a441" stroke={INK} strokeWidth={4} />
      <g transform={`translate(${x} ${y + 222})`}>{kids}</g></g>
  );
  const lt = eq ? 'राजा' : 'शांत और सुखद', rt = eq ? 'रंक' : 'कठिन और पीड़ादायक';
  const lo = interpolate(t, [m[0] - 0.1, m[0] + 0.4], [0, 1], cl), ro = interpolate(t, [m[1] - 0.1, m[1] + 0.4], [0, 1], cl);
  const fin = eq ? interpolate(t, [m[1] + 0.8, m[1] + 1.3], [0, 1], cl) : interpolate(t, [m[2] - 0.1, m[2] + 0.4], [0, 1], cl);
  return (
    <AbsoluteFill>
      <Void t={t} hue={eq ? '#3a1a4a' : '#4a2a08'} />
      <Scene>
        <rect x={cx - 14} y={cy} width={28} height={600} fill="#b9791c" stroke={INK} strokeWidth={4} />
        <path d={`M${cx - 160},960 L${cx + 160},960 L${cx + 110},900 L${cx - 110},900 Z`} fill="#b9791c" stroke={INK} strokeWidth={4} />
        <line x1={L[0]} y1={L[1]} x2={R[0]} y2={R[1]} stroke="#d9a441" strokeWidth={18} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={26} fill="#f2b636" stroke={INK} strokeWidth={4} />
        {pan(L[0], L[1], eq ? <g transform="scale(0.6)"><Placed who="harish" x={0} s={1} t={t} y={0} /></g>
          : <g>{[0, 1, 2, 3, 4].map(i => <Orb key={i} x={-70 + i * 35} y={-20 - (i % 2) * 26} r={12} t={t + i} c="#ffe08a" />)}</g>)}
        {pan(R[0], R[1], eq ? <g transform="scale(0.6)"><Placed who="harish_van" x={0} s={1} t={t} y={0} flip /></g>
          : <g>{[0, 1, 2, 3, 4].map(i => <circle key={i} cx={-70 + i * 35} cy={-22 - (i % 2) * 26} r={22} fill="#3a2430" stroke="#120810" strokeWidth={3} />)}</g>)}
      </Scene>
      <div style={{position: 'absolute', left: L[0] - 300, top: L[1] + 320, width: 600, display: 'flex', justifyContent: 'center', opacity: lo}}><GoldText text={lt} size={fitSize(lt, 70, 560)} /></div>
      <div style={{position: 'absolute', left: R[0] - 300, top: R[1] + 320, width: 600, display: 'flex', justifyContent: 'center', opacity: ro}}><GoldText text={rt} size={fitSize(rt, 70, 560)} color={eq ? undefined : '#ffd8cc'} /></div>
      <Top top={40} op={fin}><GoldText text={eq ? 'सबके लिए एक समान न्याय' : 'तय करते हैं कर्म'} size={96} /></Top>
    </AbsoluteFill>
  );
};

// ---------- the whole life flashes past (memories circle the dying man) ----------
const MEM: [string, string][] = [['pota', '#7a4a1a'], ['beta', '#2a4a6a'], ['vriddha', '#5a2a4a'], ['praja3', '#2a5a3a'], ['praja2', '#5a3a1a'], ['vriddh', '#3a3a5a']];
const YReel: React.FC<SetProps> = ({sc, t, f, fps, dur}) => {
  const karma = sc.mode === 'karma';
  const m0 = mk(sc, 0, dur, 2), m1 = mk(sc, 1, dur, 2);
  const good = ['hands', 'lotus', 'diya'], bad = ['mask', 'fist', 'dice'];
  return (
    <AbsoluteFill>
      <Room t={t} dim={0.3} />
      <Scene><g transform="translate(0 120)"><Bed x={960} t={t} /></g></Scene>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 30%, rgba(255,230,180,0.18), rgba(0,0,0,0) 60%)'}} />
      {Array.from({length: 6}).map((_, i) => {
        const a = t * 0.35 + (i / 6) * Math.PI * 2;
        const x = 960 + Math.cos(a) * 640, y = 330 + Math.sin(a) * 170, z = 0.75 + 0.25 * (1 + Math.sin(a)) / 2;
        const isGood = i % 2 === 0, at = karma ? (isGood ? m0 : m1) : i * 0.35;
        const k = pop(f, fps, at);
        if (t < at - 0.05) return null;
        const border = karma ? (isGood ? '#ffd25a' : '#c0392b') : '#e8dcc0';
        return (
          <div key={i} style={{position: 'absolute', left: x - 130, top: y - 100, width: 260, height: 200, borderRadius: 18, overflow: 'hidden', border: `6px solid ${border}`,
            background: karma ? (isGood ? 'radial-gradient(circle,#8a6a1a,#3a2a08)' : 'radial-gradient(circle,#5a0a0a,#1a0202)') : `radial-gradient(circle, ${MEM[i][1]}, #120a06)`,
            transform: `scale(${z * k})`, zIndex: Math.round(z * 10), filter: karma ? undefined : 'sepia(0.5)', boxShadow: karma && isGood ? '0 0 40px rgba(255,210,90,0.6)' : '0 8px 30px rgba(0,0,0,0.6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            {karma ? <BigIcon k={isGood ? good[i / 2] : bad[(i - 1) / 2]} t={t} s={0.75} /> : <div style={{marginTop: 50}}><Portrait who={MEM[i][0]} size={230} t={t} /></div>}
          </div>
        );
      })}
      {karma ? <>
        <div style={{position: 'absolute', left: 120, top: 880, opacity: interpolate(t, [m0, m0 + 0.4], [0, 1], cl)}}><GoldText text="अच्छे कर्म" size={84} /></div>
        <div style={{position: 'absolute', right: 120, top: 880, opacity: interpolate(t, [m1, m1 + 0.4], [0, 1], cl)}}><GoldText text="बुरे कर्म" size={84} color="#ff8a7a" /></div>
      </> : <Bottom bottom={40} op={interpolate(t, [dur * 0.5, dur * 0.6], [0, 1], cl)}><GoldText text="पूरा जीवन आँखों के सामने" size={80} /></Bottom>}
    </AbsoluteFill>
  );
};

// ---------- the last breaths: the room dims ----------
const YBed: React.FC<SetProps> = ({t, dur}) => {
  const dim = interpolate(t, [0, dur], [0.1, 0.75], cl);
  const br = 0.5 + 0.5 * Math.sin(t * (2.4 - 1.4 * (t / dur)));
  return (
    <AbsoluteFill>
      <Room t={t} dim={dim} />
      <Scene>
        <Bed x={960} t={t} />
        <Placed who="beta" x={0.2} s={1.0} pose="kneel" expr="sad" t={t} />
        <Placed who="vriddha" x={0.82} s={1.0} pose="sit" expr="sad" flip t={t} />
        <ellipse cx={760} cy={GROUND - 200} rx={60 + 20 * br} ry={22} fill="#e8eef8" opacity={0.12 * br * (1 - dim * 0.6)} />
      </Scene>
      <Top top={60} op={interpolate(t, [0.5, 1], [0, 1], cl)}><Body text="अंग शिथिल... साँस भारी" size={70} color="#e8dcc8" /></Top>
    </AbsoluteFill>
  );
};

// ---------- a lotus opens, its fragrance becomes a soul ----------
const YFlower: React.FC<SetProps> = ({t, dur}) => {
  const p = t / dur;
  const open = interpolate(p, [0, 0.3], [0.2, 1], {...cl, easing: ease});
  const rise = interpolate(p, [0.25, 0.85], [0, 1], {...cl, easing: io});
  return (
    <AbsoluteFill>
      <Void t={t} hue="#5a3a10" />
      <Effects fx={['divine']} t={t} dur={dur} front={false} />
      <Scene>
        <g transform="translate(960 900)">
          <ellipse cy={30} rx={300} ry={40} fill="#2a6a3a" opacity={0.8} />
          {[-80, -55, -30, -8, 8, 30, 55, 80].map((a, i) => (
            <path key={i} d="M0,0 Q-60,-90 0,-220 Q60,-90 0,0 Z" fill={i % 2 ? '#f48fb1' : '#f8bbd0'} stroke={INK} strokeWidth={3} transform={`rotate(${a * open})`} />
          ))}
          <circle cy={-40} r={34} fill="#ffd25a" />
        </g>
        {Array.from({length: 5}).map((_, i) => (
          <path key={i} d={`M${960 + (i - 2) * 20},780 C${900 + i * 30 + 80 * Math.sin(t + i)},${600} ${1020 - i * 30 + 80 * Math.cos(t + i)},${450} ${960 + 20 * Math.sin(t * 1.3 + i)},${780 - 520 * rise}`}
            stroke="#ffe7a0" strokeWidth={8 - i} fill="none" opacity={0.45 * rise * (1 - rise * 0.4)} strokeLinecap="round" />
        ))}
        <Ghost x={0.5} y={560 - 40 * rise} s={0.62} t={t} op={rise * 0.85} pose="namaste" />
      </Scene>
      <Effects fx={['glory']} t={t} dur={dur} front />
      <Top top={60} op={interpolate(t, [0.5, 1], [0, 1], cl)}><GoldText text="जैसे फूल से सुगंध" size={100} /></Top>
    </AbsoluteFill>
  );
};

// ---------- the subtle body: memories, impressions, fruits of karma (grow = it gains strength) ----------
const YSukshma: React.FC<SetProps> = ({sc, t, f, fps, dur}) => {
  const grow = !!sc.grow;
  const labels: [string, string][] = [['स्मृतियाँ', '#9fd8ff'], ['संस्कार', '#ffd25a'], ['कर्मों के फल', '#ff9a7a']];
  const g = grow ? interpolate(t, [dur * 0.15, dur * 0.85], [0.2, 1], {...cl, easing: io}) : 1;
  return (
    <AbsoluteFill>
      <Backdrop bg="cosmos" t={t} pan={0} id="ysk" />
      <Scene>
        {grow && [0, 1, 2].map(i => { const k = ((t * 0.5 + i / 3) % 1); return <circle key={i} cx={960} cy={GROUND - 300} r={150 + k * 400} fill="none" stroke="#ffe7a0" strokeWidth={6} opacity={0.4 * (1 - k) * g} />; })}
        <Ghost x={0.5} s={1.2} t={t} op={grow ? 0.25 + 0.65 * g : 0.85} pose="namaste" />
        {grow && <g>{Array.from({length: 6}).map((_, i) => { const k = ((t * 0.4 + i / 6) % 1); return <circle key={i} cx={760 + i * 80} cy={1080 - k * 600} r={12} fill="#ffe7a0" opacity={Math.sin(Math.PI * k) * 0.8} />; })}</g>}
      </Scene>
      {!grow && labels.map(([l, c], i) => {
        const at = mk(sc, i, dur, 3);
        if (t < at - 0.05) return null;
        const k = pop(f, fps, at);
        const pos = [[330, 330], [1590, 330], [960, 150]][i];
        return <div key={i} style={{position: 'absolute', left: pos[0] - 260, top: pos[1] - 100, width: 520, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${k})`}}>
          <svg width={120} height={120}><circle cx={60} cy={60} r={50} fill={c} opacity={0.3} /><circle cx={60} cy={60} r={30 + 3 * Math.sin(t * 4 + i)} fill={c} /></svg>
          <GoldText text={l} size={72} />
        </div>;
      })}
      {grow && <>
        <div style={{position: 'absolute', left: 460, top: 950, width: 1000, height: 46, borderRadius: 23, border: `4px solid ${GOLDC}`, background: 'rgba(0,0,0,0.4)'}}>
          <div style={{width: `${g * 100}%`, height: '100%', borderRadius: 20, background: 'linear-gradient(90deg,#e0901c,#ffe08a)'}} /></div>
        <Top top={50}><GoldText text="नया सूक्ष्म शरीर, यात्रा का बल" size={86} /></Top>
      </>}
      {!grow && <Bottom bottom={40} op={interpolate(t, [0.3, 0.8], [0, 1], cl)}><Body text="सूक्ष्म शरीर" size={66} color="#dff0ff" /></Bottom>}
    </AbsoluteFill>
  );
};

// ---------- thirteen lamps for thirteen days ----------
const YCount: React.FC<SetProps> = ({t, dur}) => {
  const n = Math.min(13, Math.floor(interpolate(t, [0.3, dur * 0.85], [0, 13], cl)) + (t > 0.3 ? 1 : 0));
  return (
    <AbsoluteFill>
      <Blur bg="garden" mood="night" t={t} id="ycn" px={5} />
      <Dark k={0.55} />
      <Scene>
        {Array.from({length: 13}).map((_, i) => {
          const a = Math.PI * (0.08 + 0.84 * (i / 12)), x = 960 - Math.cos(a) * 780, y = 1010 - Math.sin(a) * 200;
          return <g key={i}><Diya x={x} y={y} s={1.05} t={t} on={i < n ? 1 : 0} />
            <text x={x} y={y + 60} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={34} fill={i < n ? '#ffe08a' : '#6a5a4a'}>{i + 1}</text></g>;
        })}
      </Scene>
      <AbsoluteFill style={{alignItems: 'center', top: 150, height: 'auto'}}>
        <GoldText text={`${n}`} size={260} />
        <GoldText text="दिन" size={110} style={{marginTop: -40}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- the long road to Yamlok on an old map ----------
const PATH = 'M200,900 C420,880 380,700 600,690 S900,800 1000,620 S1200,420 1420,470 S1620,300 1720,200';
const YJourney: React.FC<SetProps> = ({sc, t, f, fps, dur}) => {
  const stops = !!sc.stops;
  const p = interpolate(t, [0.3, dur - 0.3], [stops ? 0.2 : 0, stops ? 0.8 : 0.55], {...cl, easing: io});
  const months = Math.min(12, Math.max(1, Math.round(p * 14)));
  const pts: [number, number][] = [[200, 900], [380, 760], [600, 690], [820, 760], [1000, 620], [1200, 470], [1420, 470], [1600, 320], [1720, 200]];
  const at = (q: number): [number, number] => { const s = q * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(s)), k = s - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; };
  const [sx, sy] = at(p);
  const STOPS: [string, string, number][] = [['city', 'नगर', 0.25], ['forest', 'जंगल', 0.5], ['rocks', 'पड़ाव', 0.75]];
  return (
    <AbsoluteFill>
      <Void t={t} hue="#3a2a10" />
      <div style={{position: 'absolute', left: 110, top: 90, width: 1700, height: 900, borderRadius: 30, background: 'linear-gradient(180deg,#e8cf98,#d4b070)', border: '10px solid #8a5a2a', boxShadow: '0 20px 80px rgba(0,0,0,0.6)'}} />
      <Scene>
        <path d={PATH} stroke="#7a4a1a" strokeWidth={10} fill="none" strokeDasharray="26 18" />
        <g transform="translate(200 900)"><rect x={-50} y={-60} width={100} height={60} fill="#b5803a" stroke={INK} strokeWidth={4} /><path d="M-62,-60 L0,-110 L62,-60 Z" fill="#8e1e22" stroke={INK} strokeWidth={4} /></g>
        <g transform="translate(1720 230) scale(0.8)"><Icon k="yamlok" t={t} /></g>
        {stops && STOPS.map(([k, , q], i) => {
          const a = mk(sc, i, dur, 3); if (t < a - 0.05) return null;
          const [x, y] = at(q); const s = pop(f, fps, a);
          return <g key={k} transform={`translate(${x} ${y - 70}) scale(${s})`}>
            {k === 'city' && <g>{[-50, 0, 50].map((dx, j) => <g key={j}><rect x={dx - 22} y={-50 - j * 10} width={44} height={50 + j * 10} fill="#b5803a" stroke={INK} strokeWidth={3} /><path d={`M${dx - 28},${-50 - j * 10} L${dx},${-80 - j * 10} L${dx + 28},${-50 - j * 10} Z`} fill="#8e1e22" stroke={INK} strokeWidth={3} /></g>)}</g>}
            {k === 'forest' && <g>{[-50, 0, 50].map((dx, j) => <g key={j}><rect x={dx - 6} y={-30} width={12} height={30} fill="#5a3a1a" /><path d={`M${dx - 40},-30 L${dx},${-120 + j * 10} L${dx + 40},-30 Z`} fill="#2f6a2a" stroke={INK} strokeWidth={3} /></g>)}</g>}
            {k === 'rocks' && <g><path d="M-80,0 L-40,-90 L0,-40 L40,-110 L90,0 Z" fill="#7a6a5a" stroke={INK} strokeWidth={4} /></g>}
          </g>;
        })}
        <Orb x={sx} y={sy} r={18} t={t} />
      </Scene>
      {stops && STOPS.map(([k, l, q], i) => { const a = mk(sc, i, dur, 3); const [x, y] = at(q);
        return <div key={k} style={{position: 'absolute', left: x - 150, top: y + 4, width: 300, display: 'flex', justifyContent: 'center', opacity: interpolate(t, [a, a + 0.3], [0, 1], cl)}}>
          <Body text={l} size={56} color="#3a1a08" style={{textShadow: 'none'}} /></div>; })}
      <div style={{position: 'absolute', left: 200, top: 140, display: 'flex', alignItems: 'center', gap: 20, background: 'rgba(60,20,4,0.9)', borderRadius: 24, padding: '0 34px 6px', border: `4px solid ${GOLDC}`}}>
        <GoldText text={stops ? 'नगर • जंगल • पड़ाव' : 'लगभग 1 वर्ष'} size={70} />
        {!stops && <Body text={`(${months} माह)`} size={50} />}
      </div>
    </AbsoluteFill>
  );
};

// ---------- the river Vaitarni ----------
const River: React.FC<{t: number; rough: number; id: string}> = ({t, rough, id}) => (
  <svg width={W} height={1080} style={{position: 'absolute'}}>
    <defs><linearGradient id={`rv${id}`} x1={0} y1={0} x2={0} y2={1}><stop offset="0" stopColor="#2a1630" /><stop offset="1" stopColor="#120a1a" /></linearGradient></defs>
    <rect y={520} width={W} height={420} fill={`url(#rv${id})`} />
    {Array.from({length: 7}).map((_, r) => {
      const y = 560 + r * 58, amp = 8 + rough * (14 + r * 4), sp = 1 + rough;
      let d = `M-40,${y}`;
      for (let x = -40; x <= W + 40; x += 60) d += ` Q${x + 30},${y - amp * Math.sin(t * sp * 2 + x * 0.01 + r)} ${x + 60},${y}`;
      return <path key={r} d={d} stroke={r % 2 ? '#5a3a6a' : '#7a5a8a'} strokeWidth={4 + rough * 3} fill="none" opacity={0.6} />;
    })}
    {rough > 0.4 && Array.from({length: 14}).map((_, i) => {
      const x = ((random(`fm${i}`) * 2200 + t * 140) % 2200) - 140, y = 560 + random(`fy${i}`) * 360;
      return <ellipse key={i} cx={x} cy={y} rx={40} ry={8} fill="#d8c8e8" opacity={0.35} />;
    })}
    <path d={`M0,940 L0,900 Q480,880 960,910 T1920,900 L1920,1080 L0,1080 Z`} fill="#1e1218" />
    <path d={`M0,520 L0,490 Q480,470 960,500 T1920,480 L1920,520 Z`} fill="#1a0e16" />
  </svg>
);
const YVaitarni: React.FC<SetProps> = ({sc, t, f, fps, dur}) => {
  const mode = sc.mode || 'reveal';
  const rough = mode === 'storm' ? 1 : mode === 'alone' ? 0.9 : mode === 'help' ? 0.35 : 0.5;
  const p = t / dur;
  const k = interpolate(t, [0.3, 1], [0, 1], cl);
  return (
    <AbsoluteFill>
      <Backdrop bg="yamlok" mood={mode === 'help' ? 'dawn' : mode === 'storm' ? 'storm' : 'night'} t={t} pan={0} id="yva" />
      <River t={t} rough={rough} id={mode} />
      <Scene>
        {mode === 'reveal' && <Ghost x={0.5} y={GROUND + 60} s={0.9} t={t} />}
        {mode === 'storm' && Math.sin(t * 3.3) > 0.85 && <rect width={W} height={1080} fill="#e8d8ff" opacity={0.15} />}
        {mode === 'help' && (() => { const x = 300 + 1100 * interpolate(p, [0.05, 0.95], [0, 1], cl); return <g>
          <Cow x={x} y={760 + Math.sin(t * 2) * 6} s={1.0} t={t} glow />
          <Ghost x={(x - 250) / W} y={800} s={0.75} t={t} pose="namaste" />
        </g>; })()}
        {mode === 'alone' && <g transform={`translate(0 ${Math.sin(t * 2.6) * 18})`}><Ghost x={0.5} y={820} s={0.85} t={t} dark expr="sad" pose="raise" /></g>}
        {(mode === 'storm' || mode === 'alone') && <rect y={700} width={W} height={240} fill="#120a1a" opacity={0.35} />}
      </Scene>
      <Effects fx={['mist']} t={t} dur={dur} front />
      {mode === 'reveal' && <Top top={90} op={k}><GoldText text={sc.text || 'वैतरणी'} size={190} style={{transform: `scale(${1.2 - 0.2 * k})`}} /></Top>}
      {mode === 'storm' && <Top top={60} op={k}><GoldText text="सबसे कठिन पड़ाव" size={96} color="#e8d8ff" /></Top>}
      {mode === 'help' && <div style={{position: 'absolute', left: 0, top: 60, width: W, display: 'flex', justifyContent: 'center', gap: 50}}>
        {['दान', 'सेवा', 'गोसेवा'].map((w, i) => { const a = mk(sc, i, dur, 3); return t < a - 0.05 ? <div key={w} style={{width: 0}} /> :
          <div key={w} style={{transform: `scale(${pop(f, fps, a)})`, background: 'rgba(60,20,4,0.88)', border: `4px solid ${GOLDC}`, borderRadius: 24, padding: '0 36px 6px'}}><GoldText text={w} size={74} /></div>; })}
      </div>}
      {mode === 'alone' && <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0), rgba(20,0,10,0.6))'}} />}
    </AbsoluteFill>
  );
};

// ---------- Yampuri: four gates / two gates open / the many naraks ----------
const Gate: React.FC<{x: number; y: number; s?: number; open: number; c: string; t: number}> = ({x, y, s = 1, open, c, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cy={-170} rx={220} ry={260} fill={c} opacity={0.12 + 0.25 * open + 0.03 * Math.sin(t * 3 + x)} />
    <path d="M-130,0 L-130,-260 Q0,-400 130,-260 L130,0 Z" fill={c} opacity={0.35 + 0.6 * open} />
    <rect x={-130} y={-300} width={130 * (1 - open)} height={300} fill="#2a1418" stroke={INK} strokeWidth={4} />
    <rect x={130 - 130 * (1 - open)} y={-300} width={130 * (1 - open)} height={300} fill="#2a1418" stroke={INK} strokeWidth={4} />
    <path d="M-170,0 L-170,-270 Q0,-450 170,-270 L170,0 L130,0 L130,-260 Q0,-400 -130,-260 L-130,0 Z" fill="#3a1a22" stroke="#c9952f" strokeWidth={6} />
  </g>
);
const YGates: React.FC<SetProps> = ({sc, t, dur}) => {
  const mode = sc.mode || 'four';
  if (mode === 'many') {
    const cols = ['#ff5a1a', '#e8401a', '#c0281e', '#ff8a2a', '#9a3adf', '#d8461a'];
    return (
      <AbsoluteFill>
        <Backdrop bg="narak" t={t} pan={0} id="ygm" />
        <Dark k={0.4} />
        <Scene>{Array.from({length: 12}).map((_, i) => {
          const r = Math.floor(i / 6), c = i % 6, on = interpolate(t, [0.2 + i * 0.18, 0.5 + i * 0.18], [0, 1], cl);
          return <g key={i} opacity={on}><Gate x={260 + c * 280} y={520 + r * 380} s={0.62 - r * 0.0} open={0.6} c={cols[(i * 5) % 6]} t={t} /></g>;
        })}</Scene>
        <Top top={40}><GoldText text="अनेक नरक, हर पाप का अलग दंड" size={84} color="#ffd8cc" /></Top>
      </AbsoluteFill>
    );
  }
  const two = mode === 'two';
  const m0 = mk(sc, 0, dur, 2), m1 = mk(sc, 1, dur, 2);
  const o1 = two ? interpolate(t, [m0, m0 + 0.9], [0, 1], {...cl, easing: io}) : 0;
  const o2 = two ? interpolate(t, [m1, m1 + 0.9], [0, 1], {...cl, easing: io}) : 0;
  return (
    <AbsoluteFill>
      <Backdrop bg="yamlok" mood="dusk" t={t} pan={0} id="ygt" />
      <Dark k={0.35} />
      <Scene>
        <rect x={60} y={360} width={1800} height={580} fill="#160a14" stroke="#2a1420" strokeWidth={6} />
        {Array.from({length: 36}).map((_, i) => <rect key={i} x={66 + i * 50} y={330} width={30} height={34} fill="#160a14" />)}
        {[300, 740, 1180, 1620].map((x, i) => {
          const glowI = !two ? interpolate(t, [0.3 + i * 0.4, 0.7 + i * 0.4], [0, 1], cl) : 0;
          const open = two ? (i === 1 ? o1 : i === 2 ? o2 : 0) : glowI * 0.15;
          const c = two ? (i === 1 ? '#ffe08a' : i === 2 ? '#e2402a' : '#5a3a6a') : '#ff9a4a';
          return <g key={x} opacity={two && (i === 0 || i === 3) ? 0.6 : 1}><Gate x={x} y={GROUND} s={1} open={open} c={c} t={t} /></g>;
        })}
        {two && o1 > 0.3 && <Ghost x={740 / W} y={GROUND} s={0.7} t={t} pose="namaste" op={0.85} />}
        {two && o2 > 0.3 && <Ghost x={1180 / W} y={GROUND} s={0.7} t={t} dark expr="sad" op={0.85} />}
      </Scene>
      {two && <Effects fx={['petals']} t={Math.max(0, t - m0)} dur={dur} front />}
      {!two && <Top top={50} op={interpolate(t, [0.4, 0.9], [0, 1], cl)}><GoldText text={sc.text || 'यमपुरी'} size={100} /></Top>}
      {two && <>
        <div style={{position: 'absolute', left: 740 - 260, top: 120, width: 520, display: 'flex', justifyContent: 'center', opacity: o1}}><GoldText text="स्वागत" size={84} /></div>
        <div style={{position: 'absolute', left: 1180 - 260, top: 120, width: 520, display: 'flex', justifyContent: 'center', opacity: o2}}><GoldText text="दंड" size={84} color="#ff9a8a" /></div>
      </>}
    </AbsoluteFill>
  );
};

// ---------- Chitragupt's ledger ----------
const YLedger: React.FC<SetProps> = ({sc, t, f, fps, dur}) => {
  const tags: [string, string][] = [['विचार', 'cloud'], ['वचन', 'speech'], ['कर्म', 'hand']];
  return (
    <AbsoluteFill>
      <Blur bg="yamcourt" t={t} id="yld" px={8} />
      <Dark k={0.5} />
      <Scene>
        <g transform="translate(960 640)">
          <ellipse cy={0} rx={700} ry={360} fill="#ffe08a" opacity={0.1 + 0.04 * Math.sin(t * 3)} />
          <path d="M0,-280 L-560,-320 L-560,260 L0,300 Z" fill="#f6e3b4" stroke={INK} strokeWidth={6} />
          <path d="M0,-280 L560,-320 L560,260 L0,300 Z" fill="#fbecc6" stroke={INK} strokeWidth={6} />
          <path d="M-580,-330 L-580,280 L0,320 L580,280 L580,-330" fill="none" stroke="#8e1e22" strokeWidth={14} />
          {Array.from({length: 12}).map((_, i) => {
            const side = i < 6 ? -1 : 1, row = i % 6, w = interpolate(t, [0.2 + i * (dur / 14), 0.7 + i * (dur / 14)], [0, 1], cl);
            const y = -220 + row * 80, x0 = side < 0 ? -510 : 50;
            return <line key={i} x1={x0} y1={y + (side < 0 ? -row * 3 : row * -3) + 20} x2={x0 + 440 * w} y2={y + 20} stroke="#7a4a1a" strokeWidth={6} strokeLinecap="round" />;
          })}
        </g>
      </Scene>
      <div style={{position: 'absolute', left: 0, top: 60, width: W, display: 'flex', justifyContent: 'center', gap: 70}}>
        {tags.map(([w], i) => { const a = mk(sc, i, dur, 3); return t < a - 0.05 ? <div key={w} style={{width: 0}} /> :
          <div key={w} style={{transform: `scale(${pop(f, fps, a)})`, background: 'rgba(60,20,4,0.9)', border: `4px solid ${GOLDC}`, borderRadius: 24, padding: '0 40px 6px'}}><GoldText text={`हर ${w}`} size={74} /></div>; })}
      </div>
      <Bottom bottom={40} op={interpolate(t, [dur - 1.5, dur - 1], [0, 1], cl)}><GoldText text="सब कुछ बही में दर्ज" size={80} /></Bottom>
    </AbsoluteFill>
  );
};

// ---------- what you give comes back ----------
const YBoomerang: React.FC<SetProps> = ({t, dur}) => {
  const p = interpolate(t, [dur * 0.12, dur * 0.72], [0, 1], {...cl, easing: io});
  const ang = p * Math.PI * 2;
  const x = 700 + Math.sin(ang) * 640 * (p < 1 ? 1 : 0) + p * 0, y = 520 - Math.sin(ang / 2) * 260 + 0 * p;
  const hit = interpolate(t, [dur * 0.72, dur * 0.8], [0, 1], cl);
  const k = interpolate(t, [dur * 0.72, dur * 0.85], [0, 1], cl);
  return (
    <AbsoluteFill>
      <Void t={t} hue="#4a0a10" />
      <Scene>
        <Placed who="praja2" x={0.3} s={1.15} pose={hit > 0.5 ? 'kneel' : p < 0.1 ? 'hurl' : 'point'} expr={hit > 0.5 ? 'sad' : 'angry'} t={t} />
        <Placed who="vriddh" x={0.72} s={1.05} pose="stand" expr="sad" flip t={t} op={0.6} />
        {p > 0 && p < 1 && <g><circle cx={x} cy={y} r={60} fill="#ff3a2a" opacity={0.25} /><circle cx={x} cy={y} r={30} fill="#c0281e" stroke="#ff8a7a" strokeWidth={4} />
          {Array.from({length: 8}).map((_, i) => <line key={i} x1={x} y1={y} x2={x + Math.cos(i * 0.8 + t * 6) * 46} y2={y + Math.sin(i * 0.8 + t * 6) * 46} stroke="#ff8a7a" strokeWidth={4} />)}</g>}
        <path d="M700,520 C1340,520 1340,260 700,260 C300,260 400,520 700,520" stroke="#ff8a7a" strokeWidth={4} strokeDasharray="12 14" fill="none" opacity={0.25} />
        {hit > 0 && hit < 1 && <circle cx={0.3 * W} cy={GROUND - 330} r={240 * hit} fill="#ff6a4a" opacity={0.5 * (1 - hit)} />}
      </Scene>
      <Top top={60} op={k}><GoldText text="जैसा किया, वैसा पाया" size={110} /></Top>
    </AbsoluteFill>
  );
};

// ---------- purification: a dark soul made bright in the fire, then a new birth ----------
const YPurify: React.FC<SetProps> = ({t, dur}) => {
  const p = t / dur;
  const clean = interpolate(p, [0.15, 0.5], [0, 1], {...cl, easing: io});
  const rise = interpolate(p, [0.55, 0.9], [0, 1], {...cl, easing: io});
  return (
    <AbsoluteFill>
      <Void t={t} hue={clean < 0.5 ? '#4a0a08' : '#5a4a10'} />
      <Scene>
        {[-280, -140, 0, 140, 280].map((dx, i) => <Flame key={i} x={960 + dx} y={980} s={(1.6 + (i % 2) * 0.5) * (1 - rise * 0.8)} t={t + i} c={clean > 0.5 ? ['#ffb347', '#ffe08a', '#fff8d0'] : undefined} />)}
        <g opacity={1 - clean}><Ghost x={0.5} y={GROUND - 40 - 300 * rise} s={0.95} t={t} dark pose="dhyan" /></g>
        <g opacity={clean}><Ghost x={0.5} y={GROUND - 40 - 300 * rise} s={0.95} t={t} pose="dhyan" /></g>
        {clean > 0.2 && clean < 1 && <circle cx={960} cy={GROUND - 340} r={400 * clean} fill="#fff4c8" opacity={0.3 * (1 - clean)} />}
      </Scene>
      <Top top={50} op={interpolate(p, [0.1, 0.2], [0, 1], cl) * (1 - interpolate(p, [0.55, 0.62], [0, 1], cl))}><GoldText text="शुद्धिकरण" size={130} /></Top>
      <Top top={50} op={interpolate(p, [0.62, 0.7], [0, 1], cl)}><GoldText text="फिर जन्म, नया अवसर" size={110} /></Top>
    </AbsoluteFill>
  );
};

// ---------- the wish-fulfilling tree ----------
const YKalpa: React.FC<SetProps> = ({t, dur}) => (
  <AbsoluteFill>
    <Backdrop bg="heaven" t={t} pan={0} id="ykp" />
    <Effects fx={['glory']} t={t} dur={dur} front={false} />
    <Scene>
      <g transform="translate(960 930)">
        <path d="M-60,0 Q-40,-200 -20,-330 L20,-330 Q40,-200 60,0 Z" fill="#8a5a2a" stroke={INK} strokeWidth={5} />
        <path d="M-20,-300 Q-200,-380 -300,-330 M20,-300 Q200,-400 320,-340 M0,-330 Q-30,-480 -10,-560" stroke="#8a5a2a" strokeWidth={22} fill="none" strokeLinecap="round" />
        {Array.from({length: 26}).map((_, i) => {
          const a = (i / 26) * Math.PI * 2, r = 220 + 130 * random(`kr${i}`);
          return <ellipse key={i} cx={Math.cos(a) * r * 1.4} cy={-470 + Math.sin(a) * r * 0.75} rx={110} ry={70} fill={i % 3 ? '#4fae5a' : '#6ccf6a'} stroke="#2a6a2a" strokeWidth={3} />;
        })}
        {Array.from({length: 18}).map((_, i) => {
          const a = (i / 18) * Math.PI * 2, r = 120 + 200 * random(`kg${i}`), x = Math.cos(a) * r * 1.4, y = -470 + Math.sin(a) * r * 0.7;
          return <g key={i}><circle cx={x} cy={y} r={30} fill="#fff1b0" opacity={0.3 + 0.2 * Math.sin(t * 3 + i)} /><circle cx={x} cy={y} r={14} fill={['#ffd25a', '#ff6b8a', '#6ad0ff'][i % 3]} stroke="#fff" strokeWidth={3} /></g>;
        })}
        {Array.from({length: 6}).map((_, i) => { const k = ((t * 0.35 + i / 6) % 1); return <circle key={i} cx={-300 + i * 120 + Math.sin(t + i) * 20} cy={-360 + k * 330} r={12} fill="#fff6d0" opacity={Math.sin(Math.PI * k)} />; })}
      </g>
      <Ghost x={0.22} s={0.9} t={t} pose="raise" />
      <Ghost who="vriddha" x={0.8} s={0.85} t={t} pose="namaste" flip />
    </Scene>
    <Effects fx={['glory']} t={t} dur={dur} front />
    <Top top={40} op={interpolate(t, [0.3, 0.8], [0, 1], cl)}><div style={{background: 'rgba(80,40,4,0.55)', borderRadius: 30, padding: '0 40px'}}><GoldText text="कल्पवृक्ष" size={120} /></div></Top>
  </AbsoluteFill>
);

// ---------- the store of merit runs out; the soul returns to earth ----------
const YPunya: React.FC<SetProps> = ({sc, t, dur}) => {
  const fall = !!sc.fall;
  const p = t / dur;
  const lvl = fall ? interpolate(p, [0, 0.3], [0.25, 0], cl) : interpolate(p, [0, 1], [0.95, 0.45], cl);
  const drop = fall ? interpolate(p, [0.3, 0.9], [0, 1], {...cl, easing: Easing.in(Easing.quad)}) : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: 1 - drop}}><Backdrop bg="heaven" t={t} pan={0} id="ypn" /></AbsoluteFill>
      {drop > 0 && <AbsoluteFill style={{opacity: drop}}><Backdrop bg="city" mood="dawn" t={t} pan={0} id="ypn2" /></AbsoluteFill>}
      <Scene>
        {!fall && <g><Ghost x={0.62} s={1.0} t={t} pose="sit" /><Effects fx={[]} t={t} dur={dur} front /></g>}
        {fall && <Ghost x={0.6} y={GROUND - 200 + drop * 260} s={1 - 0.6 * drop} t={t} pose="raise" op={0.85 - 0.3 * drop} />}
        {fall && drop > 0.85 && <circle cx={0.6 * W} cy={GROUND + 40} r={200 * (drop - 0.85) / 0.15} fill="#fff4c8" opacity={0.5} />}
      </Scene>
      {!fall && <Effects fx={['petals']} t={t} dur={dur} front />}
      <div style={{position: 'absolute', left: 230, top: 200, width: 150, height: 640, borderRadius: 75, border: `6px solid ${GOLDC}`, background: 'rgba(30,10,2,0.6)', overflow: 'hidden', opacity: 1 - drop}}>
        <div style={{position: 'absolute', bottom: 0, width: '100%', height: `${lvl * 100}%`, background: 'linear-gradient(0deg,#e0901c,#ffe08a)'}} />
      </div>
      <div style={{position: 'absolute', left: 205, top: 860, width: 200, display: 'flex', justifyContent: 'center', opacity: 1 - drop}}><GoldText text="पुण्य" size={70} /></div>
      {fall && <Top top={60} op={interpolate(p, [0.4, 0.5], [0, 1], cl)}><GoldText text="फिर से धरती पर जन्म" size={100} /></Top>}
    </AbsoluteFill>
  );
};

// ---------- Nachiketa waits three days at Yama's door ----------
const YWait: React.FC<SetProps> = ({t, dur}) => {
  const cyc = (t / dur) * 3;
  const day = 0.5 + 0.5 * Math.sin(cyc * Math.PI * 2 - Math.PI / 2);
  const ang = (cyc % 1) * Math.PI;
  const d = Math.min(3, Math.floor(cyc) + 1);
  return (
    <AbsoluteFill>
      <Backdrop bg="yamlok" mood="night" t={t} pan={0} id="yw1" />
      <AbsoluteFill style={{opacity: day}}><Backdrop bg="yamlok" mood="dawn" t={t} pan={0} id="yw2" /></AbsoluteFill>
      <Scene>
        <circle cx={960 - Math.cos(ang) * 820} cy={520 - Math.sin(ang) * 380} r={56} fill={day > 0.5 ? '#fff1c2' : '#eef2ff'} opacity={0.9} />
        <Placed who="nachiketa" x={0.5} s={0.78} pose="dhyan" t={t} />
      </Scene>
      <div style={{position: 'absolute', right: 120, top: 70, display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'rgba(30,10,30,0.75)', border: `5px solid ${GOLDC}`, borderRadius: 30, padding: '6px 46px 14px'}}>
        <GoldText text={`दिन ${d}`} size={96} />
        <Body text="बिना अन्न-जल" size={48} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- Yama offers wealth, kingdom and pleasure; the boy refuses ----------
const YOffer: React.FC<SetProps> = ({sc, t, f, fps, dur}) => {
  const refuse = !!sc.refuse;
  const back = refuse ? interpolate(t, [dur * 0.15, dur * 0.7], [0, 1], {...cl, easing: io}) : 0;
  const glow = refuse ? interpolate(t, [dur * 0.4, dur * 0.8], [0, 1], cl) : 0;
  const offers: [string, string][] = [['chest', 'धन'], ['crown', 'राज्य'], ['palace', 'सुख']];
  return (
    <AbsoluteFill>
      <Backdrop bg="yamlok" mood="dawn" t={t} pan={0} id="yof" />
      <Scene>
        <Placed who="yamraj" x={0.78} s={1.15} pose="bless" flip t={t} />
        {glow > 0 && <circle cx={0.24 * W} cy={GROUND - 220} r={200 + 20 * Math.sin(t * 3)} fill="#fff1c0" opacity={0.3 * glow} />}
        <Placed who="nachiketa" x={0.24} s={0.8} pose={refuse ? 'namaste' : 'stand'} t={t} />
        {offers.map(([k], i) => {
          const at = refuse ? 0 : mk(sc, i, dur, 3);
          if (t < at - 0.05) return null;
          const s = refuse ? 1 : pop(f, fps, at);
          const x = 1260 - i * 260 + back * (220 + i * 120), y = 460 + (i % 2) * 90 + Math.sin(t * 2 + i) * 10;
          return <g key={k} opacity={1 - back} transform={`translate(${x} ${y}) scale(${s})`}>
            <circle r={110} fill="#ffe08a" opacity={0.2} />
            {k === 'chest' && <Chest x={0} y={40} s={1.3} t={t} />}
            {k === 'crown' && <Crown x={0} y={40} s={1.1} glow={1} />}
            {k === 'palace' && <PalaceIcon x={0} y={60} s={1.1} />}
          </g>;
        })}
      </Scene>
      {offers.map(([k, l], i) => {
        const at = refuse ? 0 : mk(sc, i, dur, 3);
        const x = 1260 - i * 260 + back * (220 + i * 120), y = 460 + (i % 2) * 90;
        return <div key={k} style={{position: 'absolute', left: x - 120, top: y + 80, width: 240, display: 'flex', justifyContent: 'center', opacity: interpolate(t, [at, at + 0.3], [0, 1], cl) * (1 - back)}}><GoldText text={l} size={60} /></div>;
      })}
      {refuse && <Top top={60} op={glow}><GoldText text="नचिकेता अडिग रहा" size={100} /></Top>}
    </AbsoluteFill>
  );
};

// ---------- Satyavan's life returns ----------
const YRevive: React.FC<SetProps> = ({t, dur}) => {
  const p = t / dur;
  const fly = interpolate(p, [0.2, 0.5], [0, 1], {...cl, easing: io});
  const up = interpolate(p, [0.5, 0.62], [0, 1], cl);
  const hx = 0.78 * W - 20, hy = GROUND - 430, tx = 0.5 * W - 160, ty = GROUND - 60;
  return (
    <AbsoluteFill>
      <Backdrop bg="forest" mood={up > 0.5 ? 'dawn' : 'dusk'} t={t} pan={0} id="yrv" />
      <Effects fx={up > 0 ? ['divine'] : []} t={t} dur={dur} front={false} />
      <Scene>
        <g opacity={1 - up}><Placed who="satyavan" x={0.5} s={1} pose="down" t={t} /></g>
        {up > 0 && <g opacity={up}><Placed who="satyavan" x={0.5} s={1} pose="kneel" t={t} flip /></g>}
        <Placed who="savitri" x={0.3} s={1.02} pose={up > 0.5 ? 'hug' : 'kneel'} t={t} expr={up > 0.5 ? undefined : 'sad'} />
        <Placed who="yamraj" x={0.78} s={1.12} pose="bless" flip t={t} op={1 - 0.4 * up} />
        {fly > 0 && fly < 1 && <Orb x={hx + (tx - hx) * fly} y={hy + (ty - hy) * fly - Math.sin(fly * Math.PI) * 160} r={20} t={t} />}
        {up > 0 && up < 1 && <circle cx={tx + 100} cy={ty - 100} r={300 * up} fill="#fff4c8" opacity={0.5 * (1 - up)} />}
      </Scene>
      <Effects fx={up > 0 ? ['petals'] : []} t={t} dur={dur} front />
      <Top top={60} op={interpolate(p, [0.62, 0.72], [0, 1], cl)}><GoldText text="प्राण लौट आए" size={110} /></Top>
    </AbsoluteFill>
  );
};

// ---------- the wheel of births (default: 84 lakh / human: the rare birth / free: leaving the wheel) ----------
const Creature: React.FC<{k: number}> = ({k}) => {
  const c = '#f6e8c8';
  switch (k) {
    case 0: return <g fill={c}><ellipse rx={46} ry={22} /><path d="M40,0 L74,-22 L74,22 Z" /><circle cx={-24} cy={-4} r={4} fill={INK} /></g>; // fish
    case 1: return <g fill={c}><ellipse rx={36} ry={22} /><circle cx={-34} cy={-14} r={16} /><path d="M-48,-14 L-64,-8 L-48,-6 Z" fill="#e0a02a" /><path d={'M0,-10 Q30,-60 60,-30 Q30,-20 10,0 Z'} /></g>; // bird
    case 2: return <g fill={c}><ellipse rx={60} ry={30} /><circle cx={58} cy={-26} r={20} />{[-40, -14, 20, 44].map(x => <rect key={x} x={x} y={18} width={10} height={36} />)}</g>; // cow
    case 3: return <g fill={c}><rect x={-8} y={-10} width={16} height={60} /><circle cy={-40} r={48} /></g>; // tree
    case 4: return <g fill={c}><ellipse rx={6} ry={30} /><ellipse cx={-30} cy={-14} rx={30} ry={22} /><ellipse cx={30} cy={-14} rx={30} ry={22} /><ellipse cx={-22} cy={20} rx={20} ry={14} /><ellipse cx={22} cy={20} rx={20} ry={14} /></g>; // butterfly
    case 5: return <g fill={c}><ellipse rx={70} ry={44} /><circle cx={-66} cy={-20} r={34} /><path d="M-96,-10 Q-110,40 -90,60" stroke={c} strokeWidth={14} fill="none" />{[-40, 30].map(x => <rect key={x} x={x} y={30} width={20} height={36} />)}</g>; // elephant
    case 6: return <g fill={c}><path d="M-70,10 Q-40,-30 0,0 Q40,30 70,-10" stroke={c} strokeWidth={16} fill="none" strokeLinecap="round" /><circle cx={72} cy={-12} r={12} /></g>; // snake
    default: return <g transform="translate(0 70) scale(0.32)"><Placed who="beta" x={0} s={1} t={0} y={0} pose="namaste" /></g>; // human
  }
};
const YWheel: React.FC<SetProps> = ({sc, t, f, fps, dur}) => {
  const mode = sc.mode || 'count';
  const human = mode === 'human', free = mode === 'free';
  const spin = human ? t * 4 * Math.max(0, 1 - t / 1.5) : t * (free ? 30 : 22);
  const hk = human ? interpolate(t, [1.0, 1.8], [0, 1], cl) : 0;
  const rise = free ? interpolate(t, [dur * 0.25, dur * 0.7], [0, 1], {...cl, easing: io}) : 0;
  const count = Math.round(interpolate(t, [0.3, dur * 0.8], [0, 8400000], {...cl, easing: ease}));
  const tags = ['सोचना', 'चुनना', 'बदलना'];
  const cx = 960, cy = human ? 560 : 600;
  return (
    <AbsoluteFill>
      <Backdrop bg="cosmos" mood={free ? 'gold' : undefined} t={t} pan={0} id="ywh" />
      <Scene>
        <g transform={`translate(${cx} ${cy}) rotate(${human ? spin * 10 - (spin * 10) % 45 * hk : spin})`} opacity={1 - 0.4 * rise}>
          <circle r={330} fill="none" stroke="#c9952f" strokeWidth={22} />
          <circle r={330} fill="#2a1a08" opacity={0.5} />
          <circle r={70} fill="#c9952f" stroke={INK} strokeWidth={5} />
          {Array.from({length: 8}).map((_, i) => <g key={i} transform={`rotate(${i * 45})`}>
            <line x1={0} y1={70} x2={0} y2={320} stroke="#c9952f" strokeWidth={10} />
            <g transform={`rotate(22.5) translate(0 -215) rotate(${-(human ? spin * 10 - (spin * 10) % 45 * hk : spin) - i * 45 - 22.5})`} opacity={human && i !== 7 ? 1 - 0.6 * hk : 1}>
              {human && i === 7 && <circle r={90} fill="#ffe08a" opacity={0.4 * hk} />}<g transform={`scale(${human && i === 7 ? 1 + 0.5 * hk : 1})`}><Creature k={i} /></g></g>
          </g>)}
        </g>
        {free && rise > 0 && <g><Orb x={cx} y={cy - rise * 520} r={20 + 10 * rise} t={t} c="#fff6d0" />
          <circle cx={cx} cy={60} r={150} fill="#fff6d0" opacity={0.3 * rise} /></g>}
      </Scene>
      {mode === 'count' && <Top top={30}><div style={{display: 'flex', alignItems: 'baseline', gap: 20, background: 'rgba(20,10,40,0.75)', borderRadius: 30, padding: '0 40px 6px'}}>
        <GoldText text={count.toLocaleString('en-IN')} size={100} /><GoldText text="योनियाँ" size={70} /></div></Top>}
      {human && <><Top top={30} op={hk}><GoldText text="मनुष्य जन्म: सबसे दुर्लभ" size={92} /></Top>
        <div style={{position: 'absolute', left: 0, bottom: 40, width: W, display: 'flex', justifyContent: 'center', gap: 50}}>
          {tags.map((w, i) => { const a = mk(sc, i, dur, 3); return t < a - 0.05 ? <div key={w} style={{width: 0}} /> :
            <div key={w} style={{transform: `scale(${pop(f, fps, a)})`, background: 'rgba(60,20,4,0.9)', border: `4px solid ${GOLDC}`, borderRadius: 24, padding: '0 36px 6px'}}><GoldText text={w} size={66} /></div>; })}
        </div></>}
      {free && <Top top={40} op={interpolate(t, [mk(sc, 0, dur, 1) - 0.1, mk(sc, 0, dur, 1) + 0.4], [0, 1], cl)}><GoldText text="मोक्ष" size={180} /></Top>}
    </AbsoluteFill>
  );
};

// ---------- chains of attachment and sin break ----------
const YChains: React.FC<SetProps> = ({t, dur}) => {
  const brk = interpolate(t, [dur * 0.6, dur * 0.7], [0, 1], cl);
  const chain = (x1: number, y1: number, x2: number, y2: number, c: string, side: number) => {
    const n = 9;
    return Array.from({length: n}).map((_, i) => {
      const k = i / (n - 1), x = x1 + (x2 - x1) * k, y = y1 + (y2 - y1) * k + Math.sin(k * Math.PI) * 40;
      const fly = brk * (1 + i * 0.2);
      return <ellipse key={i} cx={x + side * fly * 300 * (0.5 + random(`cf${i}${side}`))} cy={y + fly * 400 * random(`cg${i}${side}`)} rx={28} ry={16} fill="none" stroke={c} strokeWidth={10}
        transform={`rotate(${i % 2 ? 90 : 0} ${x} ${y})`} opacity={1 - brk * 0.9} />;
    });
  };
  return (
    <AbsoluteFill>
      <Backdrop bg="cosmos" t={t} pan={0} id="ych" />
      <Scene>
        {chain(120, 300, 880, 560, '#f2b636', -1)}
        {chain(1800, 300, 1040, 560, '#4a3a52', 1)}
        <Ghost x={0.5} s={1.1} t={t} pose={brk > 0.5 ? 'raise' : 'stand'} op={0.7 + 0.25 * brk} />
        {brk > 0 && brk < 1 && <circle cx={960} cy={560} r={500 * brk} fill="#fff4c8" opacity={0.5 * (1 - brk)} />}
      </Scene>
      <div style={{position: 'absolute', left: 100, top: 120, opacity: 1 - brk}}><GoldText text="पुण्य का मोह" size={70} /></div>
      <div style={{position: 'absolute', right: 100, top: 120, opacity: 1 - brk}}><GoldText text="पाप का बंधन" size={70} color="#d8c8e8" /></div>
      <Top top={60} op={brk}><GoldText text="सब बंधनों से मुक्त" size={100} /></Top>
    </AbsoluteFill>
  );
};

// ---------- the drop of light merges with the ocean of light ----------
const YMerge: React.FC<SetProps> = ({sc, t, dur}) => {
  const rise = interpolate(t, [0.2, dur * 0.45], [0, 1], {...cl, easing: io});
  const calm = interpolate(t, [mk(sc, 0, dur, 1) - 0.2, mk(sc, 0, dur, 1) + 0.6], [0, 1], cl);
  const mid = interpolate(t, [dur * 0.45, dur * 0.55], [0, 1], cl) * (1 - calm);
  return (
    <AbsoluteFill>
      <Backdrop bg="cosmos" mood="gold" t={t} pan={0} id="ymg" />
      <Scene>
        <circle cx={960} cy={330} r={180} fill="#fff6d0" /><circle cx={960} cy={330} r={300 + 20 * Math.sin(t * 1.5)} fill="#fff4c8" opacity={0.3} />
        {Array.from({length: 16}).map((_, i) => <line key={i} x1={960} y1={330} x2={960} y2={-200} stroke="#fff4c8" strokeWidth={10} opacity={0.18} transform={`rotate(${i * 22.5 + t * 4} 960 330)`} />)}
        {rise < 1 && <Orb x={960} y={940 - 610 * rise} r={18} t={t} />}
        {rise >= 1 && [0, 1, 2].map(i => { const k = ((t * 0.5 + i / 3) % 1); return <circle key={i} cx={960} cy={330} r={180 + k * 500} fill="none" stroke="#fff6d0" strokeWidth={6} opacity={0.5 * (1 - k)} />; })}
      </Scene>
      <Top top={620} op={interpolate(t, [dur * 0.3, dur * 0.4], [0, 1], cl) * (1 - mid) * (1 - calm)}><GoldText text="आत्मा, परमात्मा में विलीन" size={92} /></Top>
      <Top top={620} op={mid}><GoldText text="न सुख, न दुख" size={110} /></Top>
      <Top top={620} op={calm}><GoldText text="केवल शांति" size={140} /></Top>
    </AbsoluteFill>
  );
};

// ---------- as you sow, so shall you reap ----------
const YSeed: React.FC<SetProps> = ({t, dur}) => {
  const p = t / dur;
  const drop = interpolate(p, [0.02, 0.18], [0, 1], {...cl, easing: Easing.in(Easing.quad)});
  const grow = interpolate(p, [0.2, 0.8], [0, 1], {...cl, easing: io});
  const fruit = interpolate(p, [0.7, 0.85], [0, 1], cl);
  return (
    <AbsoluteFill>
      <Backdrop bg="field" mood="day" t={t} pan={0} id="ysd" />
      <Scene>
        <rect y={GROUND - 10} width={W} height={160} fill="#6a4220" />
        {drop < 1 && <circle cx={960} cy={420 + 500 * drop} r={14} fill="#8a5a2a" stroke={INK} strokeWidth={3} />}
        <g transform={`translate(960 ${GROUND - 10}) scale(${grow})`}>
          <path d="M-30,0 Q-20,-200 -10,-330 L10,-330 Q20,-200 30,0 Z" fill="#8a5a2a" stroke={INK} strokeWidth={4} />
          {Array.from({length: 16}).map((_, i) => { const a = (i / 16) * Math.PI * 2; return <ellipse key={i} cx={Math.cos(a) * 220} cy={-430 + Math.sin(a) * 130} rx={110} ry={70} fill={i % 2 ? '#4fae5a' : '#3f9a4a'} stroke="#2a6a2a" strokeWidth={3} />; })}
          {Array.from({length: 10}).map((_, i) => { const a = (i / 10) * Math.PI * 2 + 0.3; return <circle key={i} cx={Math.cos(a) * 170} cy={-420 + Math.sin(a) * 100} r={20 * fruit} fill="#ff8a2a" stroke={INK} strokeWidth={3} />; })}
        </g>
        <Placed who="beta" x={0.3} s={1.0} pose={grow > 0.8 ? 'bless' : 'kneel'} t={t} />
      </Scene>
      <Top top={40} op={interpolate(t, [0.3, 0.8], [0, 1], cl)}><div style={{background: 'rgba(40,16,4,0.65)', borderRadius: 26, padding: '0 40px 6px'}}><GoldText text="जो बोते हैं, वही काटते हैं" size={92} /></div></Top>
    </AbsoluteFill>
  );
};

// ---------- heaven and hell live in the mind ----------
const YMind: React.FC<SetProps> = ({t, dur}) => {
  const k = interpolate(t, [0.3, 1.2], [0, 1], {...cl, easing: ease});
  const k2 = interpolate(t, [dur * 0.5, dur * 0.6], [0, 1], cl);
  const head = 'M760,1000 L760,860 Q600,820 640,720 L600,660 L650,620 Q560,300 900,220 Q1240,170 1320,460 Q1380,700 1180,820 L1180,1000 Z';
  return (
    <AbsoluteFill>
      <Void t={t} hue="#2a1a3a" />
      <Scene>
        <defs><clipPath id="ymh"><path d={head} /></clipPath>
          <linearGradient id="ymgd" x1={0} y1={0} x2={1} y2={0}><stop offset="0" stopColor="#ffe08a" /><stop offset="0.5" stopColor="#ffd27a" /><stop offset="0.5" stopColor="#c0281e" /><stop offset="1" stopColor="#4a0a08" /></linearGradient></defs>
        <path d={head} fill="#1a1020" stroke="#c9952f" strokeWidth={8} />
        <g clipPath="url(#ymh)" opacity={k}>
          <rect x={560} y={150} width={860} height={900} fill="url(#ymgd)" />
          {[0, 1, 2].map(i => <ellipse key={i} cx={760 + i * 60} cy={420 + i * 50} rx={90} ry={34} fill="#fffaf0" opacity={0.85} />)}
          {[0, 1, 2].map(i => <Flame key={i} x={1120 + i * 70} y={640 + (i % 2) * 40} s={0.9} t={t + i} />)}
          <path d={`M970,${640 + 4 * Math.sin(t * 5)} Q900,560 930,520 Q960,500 970,540 Q980,500 1010,520 Q1040,560 970,${640 + 4 * Math.sin(t * 5)} Z`} fill="#e53950" stroke={INK} strokeWidth={4} />
        </g>
      </Scene>
      <div style={{position: 'absolute', left: 120, top: 300, opacity: k}}><GoldText text="स्वर्ग" size={100} /></div>
      <div style={{position: 'absolute', right: 120, top: 300, opacity: k}}><GoldText text="नरक" size={100} color="#ff8a7a" /></div>
      <Top top={40} op={k2}><GoldText text="हमारे मन और कर्मों में" size={96} /></Top>
    </AbsoluteFill>
  );
};

// ---------- ending: the soul walks the road of light ----------
const YEnd: React.FC<SetProps> = ({sc, t, dur}) => {
  const lines = ['आत्मा अमर है', 'यात्रा लंबी है', 'उसे सुंदर बनाना हमारे हाथ में'];
  const out = interpolate(t, [dur - 1.0, dur], [0, 1], cl);
  return (
    <AbsoluteFill>
      <Backdrop bg="cosmos" mood="gold" t={t} pan={0} id="yen" />
      <Effects fx={['divine']} t={t} dur={dur} front={false} />
      <Scene><Ghost x={0.5} y={GROUND + 30 - 120 * (t / dur)} s={0.9 - 0.4 * (t / dur)} t={t} anim="walk" op={0.85} /></Scene>
      <Effects fx={['glory']} t={t} dur={dur} front />
      <AbsoluteFill style={{alignItems: 'center', top: 80, height: 'auto', background: 'radial-gradient(ellipse at 50% 20%, rgba(40,20,2,0.55), rgba(40,10,2,0) 60%)'}}>
        {lines.map((l, i) => { const a = mk(sc, i, dur, 3);
          return <GoldText key={i} text={l} size={i === 0 ? 120 : 80} style={{opacity: interpolate(t, [a - 0.1, a + 0.5], [0, 1], cl), marginTop: i ? 4 : 0}} />; })}
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#000', opacity: out * 0.9}} />
    </AbsoluteFill>
  );
};

export const YSETS: Record<string, React.FC<SetProps>> = {
  ydiya: YDiya, ysoulrise: YSoulRise, ysplit: YSplit, yatitle: YTitle, ycards: YCards, ysecret: YSecret, ynote: YNote, ybig: YBig,
  yclothes: YClothes, yelements: YElements, ydoor: YDoor, yroads: YRoads, yscale: YScale, yreel: YReel, ybed: YBed, yflower: YFlower,
  ysukshma: YSukshma, ycount: YCount, yjourney: YJourney, yvaitarni: YVaitarni, ygates: YGates, yledger: YLedger, yboomerang: YBoomerang,
  ypurify: YPurify, ykalpa: YKalpa, ypunya: YPunya, ywait: YWait, yoffer: YOffer, yrevive: YRevive, ywheel: YWheel, ychains: YChains,
  ymerge: YMerge, yseed: YSeed, ymind: YMind, yend: YEnd,
};
