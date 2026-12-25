import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, spring} from 'remotion';
import {lerp} from '../parts/ElephantRig';
import {INK, Txt} from '../parts/RaccoonRig';
import {TITLE_FONT} from '../parts/Text';
import type {LongThumbProps, LongVisualProps} from './Long';
import {W, H, Stage, at, Bubbles, Glow, InfoPill, Peelu} from './SeaBase';
import {Anaconda, Ant, Boto, Branch, Bush, Canoe, Firefly, Fungus, JaguarHead, JungleWall, Leaf, Murky, River, Riverbed, SkyGrad, Sloth, TreeRow, humpPts, smooth} from './JungleBase';
import {Bar, Bolt, CaimanPeek, Eel, Fish, Frog, Harpy, Howler, JaguarSwim, PeeluX} from './JungleRigs';

type P = [number, number];
type V = React.FC<LongVisualProps>;
const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const k01 = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
// frame of a spoken word, or a fraction of the scene if words are missing (stills)
const wf = (hit: number | null, frac: number, dur: number) => hit ?? Math.round(dur * frac);
const pop = (f: number, a: number, fps: number) => (f < a ? 0 : spring({frame: f - a, fps, config: {damping: 11, mass: 0.6}}));

const Clip: React.FC<{x?: number; y?: number; w?: number; h?: number; children: React.ReactNode}> = ({x = 0, y = 0, w = W, h = H, children}) => {
  const id = 'c' + React.useId().replace(/:/g, '');
  return (
    <g>
      <defs><clipPath id={id}><rect x={x} y={y} width={w} height={h} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>{children}</g>
    </g>
  );
};
const TopCanopy: React.FC<{y?: number; c?: string; hi?: string}> = ({y = 160, c = '#1f6a30', hi = '#3f9a4b'}) => (
  <g>
    <rect width={W} height={y} fill={c} />
    {Array.from({length: 14}).map((_, i) => {
      const x = (i / 13) * (W + 100) - 50, r = 90 + random(`tc${i}`) * 50;
      return <g key={i}><circle cx={x} cy={y - 10 + random(`tcy${i}`) * 40} r={r} fill={c} /><circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.4} fill={hi} opacity={0.5} /></g>;
    })}
  </g>
);
const DaySky: React.FC = () => <SkyGrad top="#4fb8ff" bot="#c8f0ff" />;
const Sun: React.FC<{x?: number; y?: number; r?: number}> = ({x = 1560, y = 200, r = 80}) => (
  <g>
    <circle cx={x} cy={y} r={r * 2} fill="#fff6c0" opacity={0.25} />
    <circle cx={x} cy={y} r={r} fill="#ffe46a" stroke="#ffb92e" strokeWidth={8} />
  </g>
);
const Cloud: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#ffffff'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}>
    <circle cx={-60} cy={10} r={50} /><circle cx={0} cy={-15} r={65} /><circle cx={70} cy={8} r={48} />
    <rect x={-110} y={10} width={230} height={48} rx={24} />
  </g>
);
const Cross: React.FC<{x: number; y: number; s?: number; k?: number}> = ({x, y, s = 1, k = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s * k})`} opacity={Math.min(1, k)}>
    <circle r={70} fill="#fff" stroke="#e8322f" strokeWidth={14} />
    <path d="M-40,-40 L40,40 M40,-40 L-40,40" stroke="#e8322f" strokeWidth={18} strokeLinecap="round" />
  </g>
);
const Tick: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={60} fill="#3fcf6a" stroke={INK} strokeWidth={8} />
    <path d="M-28,2 L-6,26 L32,-22" stroke="#fff" strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
const Arrow: React.FC<{a: P; b: P; c?: string; w?: number}> = ({a, b, c = '#ffd23a', w = 12}) => {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = w * 3;
  return (
    <g strokeLinecap="round">
      <path d={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} stroke={INK} strokeWidth={w + 10} />
      <path d={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} stroke={c} strokeWidth={w} />
      <path d={`M${b[0] + Math.cos(ang) * h * 0.6},${b[1] + Math.sin(ang) * h * 0.6} L${b[0] + Math.cos(ang + 2.4) * h},${b[1] + Math.sin(ang + 2.4) * h} L${b[0] + Math.cos(ang - 2.4) * h},${b[1] + Math.sin(ang - 2.4) * h} Z`} fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};
// Water surface overlay: hides the parts of a body below y (river colour, slightly see-through)
const WaterOver: React.FC<{y: number; f: number; op?: number}> = ({y, f, op = 0.86}) => (
  <g opacity={op}>
    <River y={y} f={f} ripples={10} />
  </g>
);
const DarkFloor: React.FC<{f: number; light?: number}> = ({f, light = 1}) => (
  <g>
    <SkyGrad top="#173a22" bot="#0b1a10" />
    {[160, 560, 1080, 1500].map((x, i) => (
      <g key={i}>
        <rect x={x - 60 - i * 5} y={-20} width={120 + i * 10} height={980} fill={['#3b2a1a', '#2e2114', '#3b2a1a', '#2a1d12'][i]} stroke={INK} strokeWidth={6} />
        <path d={`M${x - 60},${800} C${x - 120},${880} ${x - 200},${920} ${x - 230},${960} L${x + 230},${960} C${x + 200},${920} ${x + 120},${880} ${x + 60},${800} Z`} fill="#33241a" stroke={INK} strokeWidth={6} />
      </g>
    ))}
    <g opacity={0.22 * light}>
      {[380, 880, 1320].map((x, i) => (
        <polygon key={i} points={`${x - 16},-20 ${x + 16},-20 ${x + 90 + i * 10},1000 ${x + 30},1000`} fill="#f8ffbf" />
      ))}
    </g>
    <path d="M-20,940 C400,900 900,960 1940,920 L1940,1100 L-20,1100 Z" fill="#4a3320" stroke={INK} strokeWidth={6} />
    {Array.from({length: 40}).map((_, i) => (
      <ellipse key={i} cx={random(`lt${i}`) * W} cy={950 + random(`lty${i}`) * 110} rx={18} ry={7} fill={['#7a4f22', '#9a6a2e', '#5e7a2a'][i % 3]} transform={`rotate(${random(`ltr${i}`) * 180} ${random(`lt${i}`) * W} ${950 + random(`lty${i}`) * 110})`} />
    ))}
    {f < 0 && null}
  </g>
);
const CanopyBg: React.FC<{f: number}> = ({f}) => (
  <g>
    <SkyGrad top="#5cc4ff" bot="#d8f6ff" />
    <Sun x={1600} y={170} r={70} />
    <Cloud x={420} y={180} s={0.9} />
    <TreeRow y={900} c="#4aa65a" hi="#7fcf73" seed="cp1" r={150} n={12} />
    <TreeRow y={1040} c="#2e8040" hi="#4fae55" seed="cp2" r={140} n={12} />
    {f < 0 && null}
  </g>
);
const NightBg: React.FC<{f: number; moon?: boolean}> = ({f, moon = true}) => (
  <g>
    <SkyGrad top="#0c1638" bot="#203a66" />
    {Array.from({length: 50}).map((_, i) => (
      <circle key={i} cx={random(`st${i}`) * W} cy={random(`sty${i}`) * 420} r={1.5 + random(`str${i}`) * 2.5} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(f * 0.04 + i))} />
    ))}
    {moon && <g><circle cx={1500} cy={210} r={150} fill="#fff9d0" opacity={0.12} /><circle cx={1500} cy={210} r={78} fill="#fff4c2" /><circle cx={1530} cy={190} r={16} fill="#e9dca0" /></g>}
    <JungleWall y={720} night />
  </g>
);

// =================== HOOK ===================
export const AmzHook: V = ({f, dur, fps, sc}) => {
  const wl = 700;
  const pts = humpPts(150, 1180, wl + 10, 130, f, [1330, 330], 2.2, 34);
  const pul = wf(at(sc, 'पुल'), 0.7, dur);
  return (
    <Stage>
      <DaySky />
      <Sun x={300} y={170} r={70} />
      <JungleWall y={wl - 10} />
      <River y={wl} f={f} />
      <Anaconda pts={pts} w={118} f={f} headS={1.25} look={[-0.2, 0.3]} />
      <WaterOver y={wl + 40} f={f} op={0.78} />
      <Canoe x={560} y={900} s={0.8} f={f} />
      {f > pul && <g transform={`translate(1500 560) scale(${pop(f, pul, fps)})`}>
        <rect x={-150} y={-28} width={300} height={34} rx={8} fill="#a0703c" stroke={INK} strokeWidth={6} />
        {[-110, 0, 110].map(x => <rect key={x} x={x - 12} y={6} width={24} height={70} fill="#7d5426" stroke={INK} strokeWidth={5} />)}
        <Cross x={0} y={-10} s={1.1} />
      </g>}
    </Stage>
  );
};

// South America shape (rough) used by the globe and the size map
const SA = 'M-40,-210 C10,-230 90,-200 120,-150 C170,-140 200,-90 190,-40 C220,0 190,50 150,80 C120,120 90,150 60,200 C40,250 20,290 -10,320 C-20,280 -10,230 -30,180 C-60,120 -90,80 -110,20 C-130,-40 -120,-110 -90,-160 C-80,-190 -60,-205 -40,-210 Z';
const AMZ = 'M-90,-140 C-40,-170 60,-160 130,-120 C170,-90 170,-40 140,-10 C90,20 30,30 -30,20 C-80,10 -110,-30 -115,-80 C-118,-110 -110,-130 -90,-140 Z';

export const AmzGlobe: V = ({f, dur, fps}) => {
  const z = k01(f, 0, dur * 0.6);
  const s = lerp(1, 1.5, z);
  const pin = pop(f, Math.round(dur * 0.45), fps);
  return (
    <Stage>
      <SkyGrad top="#061331" bot="#0d2a5c" />
      {Array.from({length: 70}).map((_, i) => <circle key={i} cx={random(`gx${i}`) * W} cy={random(`gy${i}`) * H} r={1 + random(`gr${i}`) * 2.4} fill="#fff" opacity={0.6} />)}
      <g transform={`translate(960 560) scale(${s})`}>
        <circle r={370} fill="#7fd0ff" opacity={0.15} />
        <circle r={330} fill="#1f7fd0" stroke={INK} strokeWidth={8} />
        <path d="M-330,0 A330,120 0 0 0 330,0" stroke="#5cb4ff" strokeWidth={4} fill="none" opacity={0.5} />
        <g transform={`translate(${30 - f * 0.15} 10)`}>
          <path d={SA} fill="#4cb85c" stroke={INK} strokeWidth={7} />
          <path d={AMZ} fill="#1f8a3a" opacity={0.9} />
          <path d="M-100,-60 C-40,-80 40,-60 140,-80" stroke="#c08a48" strokeWidth={7} fill="none" />
        </g>
        <path d="M-260,-170 C-220,-250 -120,-300 -20,-310" stroke="#fff" strokeWidth={14} fill="none" opacity={0.25} />
        {pin > 0 && <g transform={`translate(${20 - f * 0.15} ${-60}) scale(${pin / s})`}>
          <circle r={70} fill="none" stroke="#ffd23a" strokeWidth={8} />
          <path d="M0,0 C-30,-40 -30,-80 0,-90 C30,-80 30,-40 0,0 Z" fill="#e8322f" stroke={INK} strokeWidth={6} />
          <circle cy={-60} r={12} fill="#fff" />
        </g>}
      </g>
      <InfoPill x={960} y={960 - 20} text="Dakshin America" size={44} />
    </Stage>
  );
};

const INDIA = 'M-30,-150 C10,-160 60,-140 70,-110 C110,-100 130,-80 120,-50 C140,-40 150,-20 120,-10 C90,20 60,60 40,110 C25,150 10,170 0,180 C-15,150 -30,110 -50,70 C-70,40 -110,20 -120,-10 C-100,-40 -80,-60 -70,-90 C-60,-120 -50,-140 -30,-150 Z';
export const AmzSize: V = ({f, dur, fps, sc}) => {
  const b2 = wf(at(sc, 'दसवाँ'), 0.62, dur);
  const g = k01(f, 0, fps * 0.8);
  const two = b2 > f;
  return (
    <Stage>
      <SkyGrad top="#ffe9b0" bot="#ffc77a" />
      {two ? (
        <g>
          <g transform={`translate(560 560) scale(${1.3 * g})`}>
            <path d={INDIA} fill="#ff9a3c" stroke={INK} strokeWidth={6} />
          </g>
          <Txt x={560} y={860} s={64} fill="#fff" line={INK}>India</Txt>
          <g transform={`translate(1220 540) scale(${2.3 * k01(f, fps * 0.5, fps * 1.4)})`}>
            <path d={AMZ} fill="#2f9a48" stroke={INK} strokeWidth={4} />
          </g>
          <Txt x={1220} y={860} s={64} fill="#fff" line={INK}>Amazon</Txt>
          <Txt x={890} y={560} s={110} fill="#ffd23a" line={INK}>{k01(f, fps * 1.2, fps * 1.8) > 0.5 ? 'x2' : ''}</Txt>
        </g>
      ) : (
        <g>
          {Array.from({length: 10}).map((_, i) => {
            const x = 420 + (i % 5) * 270, y = 420 + Math.floor(i / 5) * 280;
            const hi = i === 6;
            const k = pop(f, b2 + i * 3, fps);
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${k * (hi ? 1.25 : 1)})`}>
                <circle r={100} fill={hi ? '#2f9a48' : '#ffffff'} stroke={INK} strokeWidth={8} opacity={hi ? 1 : 0.7} />
                {i % 3 === 0 && <Leaf x={0} y={70} s={0.45} c={hi ? '#bff07a' : '#8fc77a'} />}
                {i % 3 === 1 && <path d="M-50,10 C-40,-40 40,-40 50,10 L60,30 L-60,30 Z" fill={hi ? '#bff07a' : '#c7a27a'} stroke={INK} strokeWidth={5} />}
                {i % 3 === 2 && <ellipse rx={56} ry={30} fill={hi ? '#bff07a' : '#8fb0d8'} stroke={INK} strokeWidth={5} />}
              </g>
            );
          })}
          <Txt x={960} y={980 - 40} s={70} fill="#2f9a48" line="#fff">Har 10 Mein Se 1</Txt>
        </g>
      )}
    </Stage>
  );
};

export const AmzPeeluArrive: V = ({f, dur, fps}) => {
  const x = interpolate(f, [0, fps * 1.8], [-400, 820], {...cl, easing: Easing.out(Easing.back(1.2))});
  return (
    <Stage>
      <DaySky />
      <Cloud x={500} y={200} s={0.8} />
      <Sun x={1500} y={190} />
      <JungleWall y={620} />
      <River y={630} f={f} />
      <Peelu x={x} y={680} s={0.95} f={f} light={false} />
      <WaterOver y={720} f={f} op={0.55} />
      {[0, 1, 2].map(i => <path key={i} d={`M${x - 280 - i * 60},${730 + i * 12} q-60,-12 -120,0`} stroke="#fff" strokeWidth={8} opacity={0.6} fill="none" strokeLinecap="round" />)}
      <InfoPill x={960} y={930 - 30} text="Peelu" size={56} />
      {dur < 0 && null}
    </Stage>
  );
};

export const AmzTeaser: V = ({f, dur, fps, sc}) => {
  const a = wf(at(sc, 'पानी'), 0.25, dur), b = wf(at(sc, 'ज़मीन'), 0.4, dur);
  const q = pop(f, wf(at(sc, 'आखिर'), 0.6, dur), fps);
  return (
    <Stage>
      <SkyGrad top="#ffb36a" bot="#ffe3a8" />
      <Sun x={960} y={300} r={60} />
      <JungleWall y={650} />
      <rect x={0} y={650} width={960} height={430} fill="#b07a3c" />
      <rect x={960} y={650} width={960} height={430} fill="#5a3f22" />
      <path d="M960,650 L960,1080" stroke={INK} strokeWidth={8} />
      <Txt x={480} y={760} s={60} fill="#fff" line={INK}>Paani</Txt>
      <Txt x={1240} y={760} s={60} fill="#fff" line={INK}>Zameen</Txt>
      <Cross x={480} y={870} k={pop(f, a, fps)} />
      <Cross x={1240} y={870} k={pop(f, b, fps)} />
      <g transform={`translate(960 330) scale(${q})`}>
        <circle r={150} fill="#ffd23a" opacity={0.25} />
        <Txt x={0} y={60} s={200} fill="#ffd23a" line={INK}>?</Txt>
      </g>
      <Cloud x={300} y={220} s={0.7} /><Cloud x={1650} y={260} s={0.6} />
    </Stage>
  );
};

// =================== NADI ===================
export const AmzRiverWide: V = ({f, dur, fps, sc}) => {
  const b = wf(at(sc, 'सात'), 0.45, dur);
  const show = f >= b;
  const k = k01(f, b, b + fps * 1.2);
  return (
    <Stage>
      <SkyGrad top="#2f8a3e" bot="#1f6a30" />
      {Array.from({length: 60}).map((_, i) => <circle key={i} cx={random(`rw${i}`) * W} cy={random(`rwy${i}`) * H} r={40 + random(`rwr${i}`) * 50} fill={i % 2 ? '#3fa04e' : '#28803a'} />)}
      <path d="M-50,300 C300,200 500,600 900,520 C1300,440 1400,820 1980,760" stroke={INK} strokeWidth={250} fill="none" opacity={show ? 0.3 : 1} />
      <path d="M-50,300 C300,200 500,600 900,520 C1300,440 1400,820 1980,760" stroke="#c08a48" strokeWidth={234} fill="none" opacity={show ? 0.3 : 1} />
      {!show && <Canoe x={700 + f} y={480} s={0.3} f={f} />}
      {show && (
        <g>
          <rect x={150} y={200} width={1620} height={680} rx={40} fill="#000" opacity={0.45} />
          <Bar x={260} y={330} w={1100} max={1200} k={k} c="#c08a48" label="Amazon" val="" />
          {Array.from({length: 7}).map((_, i) => {
            const ws = [260, 200, 160, 150, 130, 110, 90];
            const x0 = 260 + ws.slice(0, i).reduce((s, v) => s + v, 0);
            return <rect key={i} x={x0} y={560} width={ws[i] * k01(f, b + i * 4, b + i * 4 + fps * 0.6)} height={70} fill={['#5cb4ff', '#4aa0f0', '#3f8ae0', '#5cc4d8', '#7fb0ff', '#4f90c8', '#6fa8e8'][i]} stroke={INK} strokeWidth={5} />;
          })}
          <Txt x={760} y={530} s={42} fill="#fff" line={INK}>Agli 7 Nadiyan Milkar</Txt>
          <Txt x={960} y={760} s={46} fill="#ffd23a" line={INK}>Ganga-Brahmaputra Bhi Inmein</Txt>
        </g>
      )}
    </Stage>
  );
};

export const AmzOceanShare: V = ({f, dur, fps}) => {
  return (
    <Stage>
      <SkyGrad top="#7fd8ff" bot="#e0f8ff" />
      <path d="M-20,620 L1940,620 L1940,1100 L-20,1100 Z" fill="#1f7fd0" />
      <path d="M-20,620 C300,560 500,680 760,640 C900,620 960,700 980,1100 L-20,1100 Z" fill="#3a9a48" stroke={INK} strokeWidth={6} />
      <path d="M200,500 C500,560 700,600 860,700 C920,760 1000,800 1120,820" stroke="#c08a48" strokeWidth={90} fill="none" />
      <ellipse cx={1240} cy={830} rx={220} ry={60} fill="#c08a48" opacity={0.6} />
      {Array.from({length: 5}).map((_, i) => {
        const k = pop(f, Math.round(fps * 0.4 + i * 6), fps);
        const hi = i === 2;
        const x = 600 + i * 180;
        return (
          <g key={i} transform={`translate(${x} 300) scale(${k * (hi ? 1.3 : 1)})`}>
            <path d="M0,-80 C40,-30 60,0 60,30 C60,70 30,90 0,90 C-30,90 -60,70 -60,30 C-60,0 -40,-30 0,-80 Z" fill={hi ? '#c08a48' : '#5cb4ff'} stroke={INK} strokeWidth={7} />
          </g>
        );
      })}
      <Txt x={960} y={510} s={58} fill="#fff" line={INK}>5 Mein Se 1 Boond Amazon Ki</Txt>
      {dur < 0 && null}
    </Stage>
  );
};

export const AmzNoBridge: V = ({f, dur, fps, sc}) => {
  const up = wf(at(sc, 'बारिश'), 0.6, dur);
  const rise = k01(f, up, up + fps * 2.5);
  const wl = 700 - rise * 150;
  return (
    <Stage>
      <DaySky />
      <Cloud x={400} y={180} s={0.9} c={rise > 0.1 ? '#d6dde8' : '#fff'} />
      <Cloud x={1200} y={150} s={1.1} c={rise > 0.1 ? '#c8d0dc' : '#fff'} />
      {rise > 0.05 && Array.from({length: 40}).map((_, i) => {
        const x = random(`rn${i}`) * W, y = ((random(`rny${i}`) * 700 + f * 18) % 700) + 150;
        return <path key={i} d={`M${x},${y} l-8,30`} stroke="#bfe6ff" strokeWidth={4} opacity={0.7 * rise} />;
      })}
      <JungleWall y={620} />
      <River y={wl} f={f} />
      <Canoe x={600 + Math.sin(f * 0.02) * 80} y={wl + 80} s={0.9} f={f} />
      <Canoe x={1200 - Math.sin(f * 0.02) * 60} y={wl + 170} s={0.7} f={f + 20} />
      <g transform="translate(1700 470)">
        <rect x={-20} y={0} width={40} height={460} fill="#fff" stroke={INK} strokeWidth={6} />
        {[0, 1, 2, 3].map(i => <path key={i} d={`M-20,${100 + i * 100} L-50,${100 + i * 100}`} stroke={INK} strokeWidth={5} />)}
      </g>
      {rise > 0.2 && <InfoPill x={1450} y={430} text="9 Meter+" size={48} />}
      <Cross x={960} y={420} k={pop(f, Math.round(fps * 0.3), fps)} s={0.9} />
      <Txt x={960} y={300} s={52} fill="#fff" line={INK}>Pul</Txt>
    </Stage>
  );
};

export const AmzFloodForest: V = ({f, dur}) => (
  <Stage>
    <rect width={W} height={420} fill="#7fd0ff" />
    <TreeRow y={400} c="#3f9a55" hi="#67bd6a" seed="ff2" r={130} n={12} />
    <Clip y={420} h={660}><Murky f={f} /></Clip>
    {[250, 700, 1150, 1600].map((x, i) => <rect key={i} x={x - 40} y={380} width={80} height={720} fill="#3b2a1a" stroke={INK} strokeWidth={6} />)}
    <rect y={415} width={W} height={14} fill="#f1d6a2" opacity={0.7} />
    {Array.from({length: 6}).map((_, i) => (
      <Fish key={i} x={((f * (2 + i * 0.4) + i * 380) % (W + 300)) - 150} y={560 + (i % 3) * 140} s={0.55} f={f} kind={i % 2 ? 'tambaqui' : 'piranha'} seed={i} />
    ))}
    {dur < 0 && null}
  </Stage>
);

export const AmzFruitFish: V = ({f, dur, fps, sc}) => {
  const fall = wf(at(sc, 'फल'), 0.15, dur);
  const fy = interpolate(f, [fall, fall + fps * 0.6], [120, 430], cl);
  const eat = f > fall + fps * 1.2;
  const seeds = k01(f, wf(at(sc, 'बीज'), 0.5, dur), wf(at(sc, 'बीज'), 0.5, dur) + fps * 2);
  return (
    <Stage>
      <rect width={W} height={430} fill="#7fd0ff" />
      <TreeRow y={440} c="#3f9a55" hi="#67bd6a" seed="fr0" r={100} n={14} />
      <Branch x1={-20} y1={110} x2={900} y2={90} w={40} />
      <Leaf x={400} y={110} s={0.6} rot={160} /><Leaf x={700} y={100} s={0.5} rot={200} />
      <Clip y={430} h={650}><Murky f={f} /></Clip>
      <rect y={428} width={W} height={10} fill="#f1d6a2" />
      {!eat && <circle cx={760} cy={fy} r={34} fill="#ff8a2a" stroke={INK} strokeWidth={6} />}
      <Fish x={interpolate(f, [0, fall + fps * 1.1], [300, 700], cl)} y={560} s={1.3} f={f} kind="tambaqui" mouth={eat ? 'shut' : 'o'} />
      {seeds > 0 && [0, 1, 2].map(i => {
        const x = lerp(820, 1300 + i * 200, seeds), y = lerp(600, 900, seeds);
        return (
          <g key={i}>
            <ellipse cx={x} cy={y} rx={12} ry={8} fill="#4a3320" stroke={INK} strokeWidth={3} />
            {seeds > 0.9 && <path d={`M${x},${y} q0,-60 20,-80 M${x},${y - 50} q-30,-10 -40,-30`} stroke="#5fbf4a" strokeWidth={8} fill="none" />}
          </g>
        );
      })}
      <path d="M-20,960 C500,930 1200,980 1940,950 L1940,1100 L-20,1100 Z" fill="#5a4421" />
    </Stage>
  );
};

// =================== PAANI KE ANDAR ===================
export const AmzDive: V = ({f, dur, fps}) => {
  const d = k01(f, 0, fps * 1.5);
  const ghost = k01(f, dur * 0.55, dur * 0.9);
  return (
    <Stage>
      <Murky f={f} />
      <Peelu x={lerp(500, 760, d)} y={lerp(260, 520, d)} s={0.85} f={f} tilt={lerp(28, 0, d)} light lightOp={0.22} lightLen={900} />
      <g opacity={0.25 + ghost * 0.35}>
        <ellipse cx={1480} cy={600} rx={240} ry={90} fill="#ff9fbf" />
        <ellipse cx={1480} cy={600} rx={320} ry={140} fill="#ff9fbf" opacity={0.3} />
      </g>
      {ghost > 0.3 && <Txt x={1480} y={420} s={120} fill="#ffd23a" line={INK}>?</Txt>}
      <Riverbed />
    </Stage>
  );
};

export const AmzPinkDolphin: V = ({f, dur, fps, sc}) => {
  const grey = wf(at(sc, 'स्लेटी'), 0.45, dur);
  const k = pop(f, grey, fps);
  return (
    <Stage>
      <Murky f={f} />
      <Riverbed />
      <Boto x={880} y={470} s={1.15} f={f} />
      <g transform={`translate(${520} ${760}) scale(${0.55 * k})`}>
        <Boto x={0} y={0} f={f + 30} c="#9aa3ad" belly="#d6dbe0" />
      </g>
      {k > 0.5 && <g>
        <Arrow a={[720, 760]} b={[1050, 760]} c="#ff8fb6" />
        <InfoPill x={520} y={630} text="Paida Hote: Grey" color="#d6dbe0" size={36} />
        <InfoPill x={1250} y={760} text="Bade Hokar: Pink" color="#ff8fb6" size={36} />
      </g>}
    </Stage>
  );
};

export const AmzDolphinLegend: V = ({f, dur, fps, sc}) => {
  const hat = k01(f, wf(at(sc, 'टोपी'), 0.7, dur), wf(at(sc, 'टोपी'), 0.7, dur) + fps * 0.6);
  return (
    <Stage>
      <NightBg f={f} />
      <River y={760} f={f} c1="#3a3550" c2="#1c1a2c" />
      <path d="M0,240 Q480,330 960,250 T1920,250" stroke="#2b2a3a" strokeWidth={4} fill="none" />
      {Array.from({length: 14}).map((_, i) => {
        const x = 60 + i * 140, y = 270 + Math.sin(i * 0.9) * 30;
        return <g key={i}><circle cx={x} cy={y} r={30} fill={['#ffcf4a', '#ff7a6a', '#7affc8'][i % 3]} opacity={0.25} /><circle cx={x} cy={y} r={13} fill={['#ffcf4a', '#ff7a6a', '#7affc8'][i % 3]} /></g>;
      })}
      <Boto x={900} y={700} s={1.05} f={f} tilt={-14} hat={hat} />
      {Array.from({length: 10}).map((_, i) => {
        const a = (i / 10) * Math.PI * 2 + f * 0.04;
        return <path key={i} d={`M${1100 + Math.cos(a) * 280},${560 + Math.sin(a) * 160} l8,-8 l8,8 l-8,8 Z`} fill="#fff7c8" opacity={0.7} />;
      })}
      <InfoPill x={500} y={420} text="Kehte Hain..." color="#ffd23a" size={48} />
    </Stage>
  );
};

export const AmzPiranhaMyth: V = ({f, dur, fps}) => {
  const shake = Math.sin(f * 1.1) * 6;
  return (
    <Stage>
      <rect width={W} height={H} fill="#1a1020" />
      <rect x={260} y={180} width={1400} height={720} rx={20} fill="#3a0f18" stroke="#f2e6c8" strokeWidth={14} />
      {Array.from({length: 12}).map((_, i) => <rect key={i} x={290 + i * 115} y={200} width={60} height={26} rx={6} fill="#f2e6c8" />)}
      {Array.from({length: 12}).map((_, i) => <rect key={`b${i}`} x={290 + i * 115} y={852} width={60} height={26} rx={6} fill="#f2e6c8" />)}
      <g transform={`translate(${960 + shake} 560)`}>
        <Fish x={0} y={0} s={2.3} f={f} kind="piranha" mood="angry" mouth="open" />
      </g>
      <Txt x={420} y={330} s={56} fill="#ff4a4a" line="#000">FILM</Txt>
      {dur < 0 && fps < 0 && null}
    </Stage>
  );
};

export const AmzPiranhaTruth: V = ({f, dur, fps}) => {
  const tr = Math.sin(f * 0.9) * 3;
  const shadow = k01(f, dur * 0.3, dur * 0.7);
  return (
    <Stage>
      <Murky f={f} />
      <Riverbed />
      <g opacity={0.35 * shadow}>
        <path d={`M${lerp(2100, 1450, shadow)},300 c-200,-40 -400,-20 -520,40 c140,40 360,60 520,20 Z`} fill="#140e06" />
      </g>
      {Array.from({length: 9}).map((_, i) => {
        const x = 560 + (i % 3) * 190 + random(`pt${i}`) * 40, y = 420 + Math.floor(i / 3) * 150;
        return <g key={i} transform={`translate(${tr * (i % 2 ? 1 : -1)} 0)`}><Fish x={x} y={y} s={0.8} f={f} kind="piranha" mood="scared" seed={i} /></g>;
      })}
      {[0, 1, 2].map(i => <path key={i} d={`M${1080 + i * 30},${380 - i * 20} q10,-30 0,-50`} stroke="#9fd8ff" strokeWidth={8} fill="none" />)}
      {fps < 0 && null}
    </Stage>
  );
};

export const AmzElectricEel: V = ({f, dur, fps, sc}) => {
  const z = wf(at(sc, 'झटका'), 0.4, dur);
  const zap = f > z ? 0.6 + 0.4 * Math.abs(Math.sin(f * 0.6)) : 0;
  const pts: P[] = Array.from({length: 22}, (_, i) => [200 + i * 62, 560 + Math.sin(i * 0.45 + f * 0.08) * 80]);
  const v = wf(at(sc, 'आठ'), 0.55, dur);
  return (
    <Stage>
      <Murky f={f} dark={0.6} />
      <Riverbed />
      <Eel pts={pts} w={80} f={f} zap={zap} />
      {f > v && <g transform={`translate(1500 300) scale(${pop(f, v, fps)})`}>
        <rect x={-200} y={-90} width={400} height={180} rx={30} fill={INK} stroke="#ffd23a" strokeWidth={8} />
        <Txt x={0} y={30} s={92} fill="#ffd23a">860 V</Txt>
      </g>}
      {f > v + fps * 1.5 && <g transform={`translate(420 280) scale(${pop(f, v + fps * 1.5, fps)})`}>
        <rect x={-130} y={-110} width={260} height={220} rx={30} fill="#f4f4f4" stroke={INK} strokeWidth={8} />
        <circle cx={-40} cy={-20} r={16} fill={INK} /><circle cx={40} cy={-20} r={16} fill={INK} /><circle cx={0} cy={50} r={16} fill={INK} />
        <Txt x={0} y={180} s={48} fill="#fff" line={INK}>230 V x 4</Txt>
      </g>}
      {zap > 0 && <Bolt x={960} y={300} s={1.2} />}
    </Stage>
  );
};

export const AmzArapaima: V = ({f, dur, fps, sc}) => {
  const b = wf(at(sc, 'साँस'), 0.45, dur);
  const up = k01(f, b - fps * 1, b + fps * 0.3);
  const y = lerp(640, 360, up);
  return (
    <Stage>
      <rect width={W} height={300} fill="#8fd8ff" />
      <TreeRow y={300} c="#3f9a55" hi="#67bd6a" seed="ar" r={100} n={14} />
      <Clip y={300} h={780}><Murky f={f} /></Clip>
      <rect y={296} width={W} height={12} fill="#f1d6a2" />
      <Riverbed />
      <Fish x={920} y={y} s={1.5} f={f} kind="arapaima" tilt={-up * 18} mouth={up > 0.7 ? 'o' : 'shut'} />
      {up > 0.8 && <Bubbles x={1560} y={330} f={f} n={8} spread={60} rise={90} />}
      {up > 0.8 && [0, 1].map(i => { const r = ((f * 3 + i * 40) % 90) + 20; return <ellipse key={i} cx={1560} cy={300} rx={r * 2} ry={r * 0.3} fill="none" stroke="#fff" strokeWidth={5} opacity={1 - r / 110} />; })}
      <InfoPill x={500} y={420} text="3 Meter Tak" size={44} />
      {f > b + fps && <InfoPill x={1300} y={880} text="Har 5-15 Min Hawa" size={44} />}
    </Stage>
  );
};

// =================== ANACONDA ===================
export const AmzAnacondaLurk: V = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  return (
    <Stage>
      <SkyGrad top="#9fd0c0" bot="#e8f4d8" />
      <JungleWall y={520} />
      <River y={530} f={f} c1="#8a7a4a" c2="#4a4224" />
      {Array.from({length: 12}).map((_, i) => <ellipse key={i} cx={200 + i * 150} cy={560 + (i % 3) * 10} rx={60} ry={14} fill="#3f8a3a" stroke={INK} strokeWidth={4} />)}
      <g transform={`translate(960 720) scale(${1 + p * 0.25})`}>
        {[0, 1, 2].map(i => { const r = ((f * 1.5 + i * 50) % 150) + 40; return <ellipse key={i} cx={0} cy={10} rx={r * 2.2} ry={r * 0.4} fill="none" stroke="#f1d6a2" strokeWidth={5} opacity={0.6 * (1 - r / 190)} />; })}
        <ellipse cx={0} cy={6} rx={160} ry={26} fill="#5d8f2c" stroke={INK} strokeWidth={7} />
        {[-60, 60].map(x => <g key={x}><ellipse cx={x} cy={-12} rx={34} ry={26} fill="#5d8f2c" stroke={INK} strokeWidth={6} /><circle cx={x} cy={-14} r={18} fill="#f2b632" /><rect x={x - 3} y={-28} width={6} height={28} rx={3} fill={INK} /></g>)}
        <ellipse cx={150} cy={-4} rx={9} ry={6} fill={INK} />
        <ellipse cx={180} cy={-2} rx={9} ry={6} fill={INK} />
      </g>
    </Stage>
  );
};

export const AmzAnacondaReveal: V = ({f, dur, fps, sc}) => {
  const r = k01(f, 0, fps * 1.2);
  const pts = humpPts(-100, 700, 820, 60, f, [1050, lerp(800, 470, r)], 1.5, 26);
  const tip = wf(at(sc, 'आँखें'), 0.4, dur);
  return (
    <Stage>
      <DaySky />
      <JungleWall y={640} />
      <River y={650} f={f} />
      <Anaconda pts={pts} w={140} f={f} headS={1.35} />
      <WaterOver y={830} f={f} op={0.75} />
      {f > tip && <g opacity={k01(f, tip, tip + 10)}>
        <Arrow a={[860, 280]} b={[1110, 330]} />
        <InfoPill x={740} y={270} text="Aankh" size={44} />
        <Arrow a={[1560, 260]} b={[1340, 360]} />
        <InfoPill x={1580} y={220} text="Naak" size={44} />
      </g>}
    </Stage>
  );
};

export const AmzAnacondaWeight: V = ({f, dur, fps, sc}) => {
  const w = wf(at(sc, 'वज़न'), 0.45, dur);
  const k = k01(f, w, w + fps * 1.5);
  const py: P[] = Array.from({length: 26}, (_, i) => [140 + i * 66, 330 + Math.sin(i * 0.6 + f * 0.05) * 22]);
  const coil: P[] = Array.from({length: 30}, (_, i) => { const a = i * 0.42; const r = 220 - i * 5; return [960 + Math.cos(a) * r, 720 + Math.sin(a) * r * 0.42 - i * 3]; });
  return (
    <Stage>
      <SkyGrad top="#ffe2a8" bot="#ffc070" />
      <g opacity={0.9}>
        <path d={smooth(py)} stroke={INK} strokeWidth={56} fill="none" strokeLinecap="round" />
        <path d={smooth(py)} stroke="#c9a24a" strokeWidth={42} fill="none" strokeLinecap="round" strokeDasharray="30 22" />
        <path d={smooth(py)} stroke="#7a5a26" strokeWidth={14} fill="none" strokeLinecap="round" />
      </g>
      <InfoPill x={960} y={230} text="Lambai: Python Aage" color="#ffd23a" size={40} />
      <rect x={640} y={880} width={640} height={60} rx={14} fill="#8a8f9c" stroke={INK} strokeWidth={7} />
      <rect x={900} y={940} width={120} height={20} fill="#6a6f7c" />
      <Anaconda pts={coil} w={92} f={f} />
      <g transform="translate(960 990)">
        <rect x={-150} y={-30} width={300} height={46} rx={10} fill={INK} />
        <Txt x={0} y={4} s={40} fill="#7dffb0">{`${Math.round(lerp(0, 100, k))} kg`}</Txt>
      </g>
    </Stage>
  );
};

export const AmzAnacondaFemale: V = ({f, dur, fps, sc}) => {
  const big: P[] = humpPts(100, 1100, 760, 90, f, [1250, 420], 1.6, 30);
  const small: P[] = humpPts(1050, 1300, 930, 18, f, [1400, 860], 1.2, 20);
  const c = pop(f, wf(at(sc, 'बीवी'), 0.2, dur), fps);
  return (
    <Stage>
      <SkyGrad top="#ffd3e1" bot="#fff0f4" />
      <path d="M-20,700 C500,660 1300,720 1940,680 L1940,1100 L-20,1100 Z" fill="#7fbf5a" stroke={INK} strokeWidth={6} />
      <Anaconda pts={big} w={130} f={f} headS={1.2} />
      <Anaconda pts={small} w={44} f={f + 30} headS={1} look={[-0.6, -0.4]} />
      <g transform={`translate(1270 230) scale(${c})`}>
        <path d="M-70,40 L-80,-30 L-40,0 L0,-50 L40,0 L80,-30 L70,40 Z" fill="#ffd23a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      </g>
      <InfoPill x={600} y={300} text="Maada" color="#ff8fb6" size={50} />
      <InfoPill x={1300} y={760} text="Nar" color="#7fd0ff" size={40} />
    </Stage>
  );
};

export const AmzAnacondaMyth: V = ({f, dur, fps, sc}) => {
  const b = wf(at(sc, 'असल'), 0.35, dur);
  const real = f > b;
  const coil: P[] = Array.from({length: 30}, (_, i) => { const a = i * 0.4 + 1; const r = 260 - i * 6; return [700 + Math.cos(a) * r, 650 + Math.sin(a) * r * 0.45]; });
  return (
    <Stage>
      {!real ? (
        <g>
          <rect width={W} height={H} fill="#2a0f14" />
          <rect x={560} y={130} width={800} height={820} rx={16} fill="#6a1420" stroke="#f2e6c8" strokeWidth={12} />
          <Anaconda pts={humpPts(620, 1100, 820, 70, f, [1000, 420], 1.2, 24)} w={110} f={f} mouth="open" headS={1.3} />
          <Txt x={960} y={260} s={70} fill="#ffd23a" line="#000">MONSTER?</Txt>
        </g>
      ) : (
        <g>
          <DaySky />
          <JungleWall y={560} />
          <River y={570} f={f} />
          <Anaconda pts={coil} w={100} f={f} />
          <g transform={`translate(1350 380) scale(${pop(f, b, fps)})`}>
            <circle r={90} fill="#fff" stroke={INK} strokeWidth={7} />
            <path d="M0,-50 C30,-10 44,14 44,34 C44,60 22,72 0,72 C-22,72 -44,60 -44,34 C-44,14 -30,-10 0,-50 Z" fill="#7a3fd0" stroke={INK} strokeWidth={6} transform="translate(0 -10)" />
            <path d="M-60,-60 L60,60" stroke="#e8322f" strokeWidth={16} strokeLinecap="round" />
          </g>
          <InfoPill x={1350} y={530} text="Zehar Nahi" size={44} />
          {f > b + fps * 2 && <g>
            <Fish x={1020} y={820} s={0.6} f={f} kind="tambaqui" />
            <path d="M1260,800 q40,-40 80,0 q-40,30 -80,0" fill="#e8e0d0" stroke={INK} strokeWidth={6} />
            <Txt x={1150} y={960 - 20} s={42} fill="#fff" line={INK}>Machhli, Pakshi...</Txt>
          </g>}
        </g>
      )}
    </Stage>
  );
};

// =================== JUNGLE KI ZAMEEN ===================
export const AmzPeeluWheels: V = ({f, fps}) => {
  const out = k01(f, fps * 0.3, fps * 1.2);
  return (
    <Stage>
      <DarkFloor f={f} />
      <PeeluX x={lerp(760, 980, k01(f, fps * 1.2, fps * 6))} y={700} s={0.8} f={f} mode="wheels" out={out} light />
      <InfoPill x={960} y={220} text="Pahiye Bahar!" size={46} />
    </Stage>
  );
};

export const AmzDarkFloor: V = ({f, dur, fps, sc}) => {
  const b = wf(at(sc, 'दो'), 0.5, dur);
  return (
    <Stage>
      <DarkFloor f={f} light={1.4} />
      <TopCanopy y={150} />
      <g transform="translate(400 120)"><circle r={60} fill="#ffe46a" stroke="#ffb92e" strokeWidth={6} /><Txt x={110} y={18} s={50} fill="#fff" line={INK}>100%</Txt></g>
      {f > b && <g transform={`translate(960 640) scale(${pop(f, b, fps)})`}>
        <circle r={130} fill="#f8ffbf" opacity={0.2} />
        <Txt x={0} y={40} s={130} fill="#ffd23a" line={INK}>2%</Txt>
      </g>}
      <PeeluX x={1300} y={860} s={0.5} f={f} mode="wheels" light />
    </Stage>
  );
};

const antLine = (f: number, n: number, y: number, speed = 2.2, s = 0.9, flip = false) =>
  Array.from({length: n}).map((_, i) => {
    const x = ((f * speed + i * (W / n)) % (W + 200)) - 100;
    return <Ant key={i} x={flip ? W - x : x} y={y + Math.sin(i) * 4} s={s} f={f + i * 7} flip={flip} leaf={['#5fbf4a', '#7fd05a', '#4aa83a'][i % 3]} />;
  });

export const AmzLeafcutter: V = ({f, dur, fps, sc}) => {
  const no = wf(at(sc, 'खाती'), 0.7, dur);
  return (
    <Stage>
      <DarkFloor f={f} />
      <Branch x1={-40} y1={720} x2={1960} y2={700} w={70} />
      {antLine(f, 9, 680, 2.4, 1.4)}
      {f > no && <g transform={`translate(1350 330) scale(${pop(f, no, fps)})`}>
        <circle r={90} fill="#fff" stroke={INK} strokeWidth={8} />
        <Leaf x={0} y={60} s={0.4} />
        <path d="M-60,-60 L60,60" stroke="#e8322f" strokeWidth={16} strokeLinecap="round" />
        <Txt x={0} y={170} s={44} fill="#fff" line={INK}>Khaana Nahi</Txt>
      </g>}
    </Stage>
  );
};

export const AmzAntFarm: V = ({f, dur, fps, sc}) => {
  const hat = f > wf(at(sc, 'किसान'), 0.6, dur);
  return (
    <Stage>
      <rect width={W} height={170} fill="#2e8040" />
      <rect y={150} width={W} height={940} fill="#6b4524" />
      {Array.from({length: 50}).map((_, i) => <circle key={i} cx={random(`so${i}`) * W} cy={200 + random(`soy${i}`) * 860} r={4 + random(`sor${i}`) * 8} fill="#5a3a1e" />)}
      <path d="M300,150 C320,260 260,330 330,420" stroke="#3a2412" strokeWidth={60} fill="none" strokeLinecap="round" />
      <ellipse cx={960} cy={620} rx={560} ry={300} fill="#3a2412" stroke={INK} strokeWidth={8} />
      <path d="M330,420 C420,500 480,540 560,560" stroke="#3a2412" strokeWidth={60} fill="none" />
      <Fungus x={960} y={720} s={1.5} f={f} />
      <Ant x={560 + ((f * 1.5) % 240)} y={820} s={1.1} f={f} hat={hat} />
      <Ant x={1340 - ((f * 1.2) % 200)} y={830} s={1.1} f={f + 20} flip hat={hat} leaf={null} />
      <Ant x={900} y={440} s={1.0} f={f + 40} hat={hat} />
      {hat && <InfoPill x={960} y={260} text="Cheenti Kisaan!" size={50} />}
      {!hat && <InfoPill x={960} y={260} text="Fungus Ka Khet" color="#efe9d6" size={46} />}
      {fps < 0 && null}
    </Stage>
  );
};

export const AmzAntCity: V = ({f, dur, fps}) => {
  const n = Math.round(lerp(0, 80, k01(f, fps * 0.5, dur * 0.8)));
  return (
    <Stage>
      <rect width={W} height={300} fill="#2e8040" />
      <path d="M560,300 C700,180 1220,180 1360,300 Z" fill="#8a5a2e" stroke={INK} strokeWidth={7} />
      <rect y={300} width={W} height={780} fill="#6b4524" />
      {Array.from({length: 14}).map((_, i) => {
        const x = 260 + (i % 7) * 230, y = 470 + Math.floor(i / 7) * 280;
        return <g key={i}><ellipse cx={x} cy={y} rx={95} ry={55} fill="#3a2412" stroke={INK} strokeWidth={5} /><ellipse cx={x} cy={y + 18} rx={60} ry={24} fill="#efe9d6" /></g>;
      })}
      {Array.from({length: 13}).map((_, i) => <path key={i} d={`M${260 + (i % 6) * 230},${470 + Math.floor(i / 6) * 280} L${490 + (i % 6) * 230},${470 + Math.floor(i / 6) * 280}`} stroke="#3a2412" strokeWidth={22} />)}
      {Array.from({length: 60}).map((_, i) => <circle key={i} cx={((random(`ac${i}`) * W + f * (i % 2 ? 1.5 : -1.5)) % W + W) % W} cy={470 + (i % 2) * 280 + Math.sin(i) * 10} r={6} fill="#a5472a" />)}
      <g transform="translate(960 230)">
        <rect x={-230} y={-60} width={460} height={110} rx={55} fill={INK} stroke="#ffd23a" strokeWidth={6} />
        <Txt x={0} y={22} s={64} fill="#ffd23a">{`${n} Lakh`}</Txt>
      </g>
    </Stage>
  );
};

export const AmzBulletAnt: V = ({f, dur, fps}) => {
  const pulse = 0.5 + 0.5 * Math.sin(f * 0.2);
  return (
    <Stage>
      <DarkFloor f={f} />
      <circle cx={960} cy={600} r={380} fill="#ff3a3a" opacity={0.12 + pulse * 0.08} />
      <Branch x1={300} y1={760} x2={1620} y2={740} w={60} />
      <Ant x={960} y={700} s={4.2} f={f} walk={false} c="#2a1a14" leaf={null} />
      <g transform="translate(1480 330)">
        {[0, 1, 2, 3].map(i => <rect key={i} x={-40 + i * 50} y={60 - i * 40} width={40} height={40 + i * 40} rx={8} fill={i < 3 || pulse > 0.4 ? ['#ffd23a', '#ff9a3c', '#ff6a3c', '#e8322f'][i] : '#555'} stroke={INK} strokeWidth={5} />)}
        <Txt x={60} y={180} s={40} fill="#fff" line={INK}>Dard: Top</Txt>
      </g>
      {dur < 0 && fps < 0 && null}
    </Stage>
  );
};

export const AmzBulletPain: V = ({f, dur, fps}) => {
  const hand = f * 2.4;
  return (
    <Stage>
      <SkyGrad top="#3a1020" bot="#1a0810" />
      <g transform="translate(620 520)">
        <circle r={260} fill="#fff7e8" stroke={INK} strokeWidth={12} />
        {Array.from({length: 12}).map((_, i) => <path key={i} d={`M0,-230 L0,-200`} stroke={INK} strokeWidth={8} transform={`rotate(${i * 30})`} />)}
        <path d="M0,0 L0,-170" stroke={INK} strokeWidth={14} strokeLinecap="round" transform={`rotate(${hand})`} />
        <path d="M0,0 L0,-110" stroke="#e8322f" strokeWidth={16} strokeLinecap="round" transform={`rotate(${hand / 12})`} />
        <circle r={16} fill={INK} />
      </g>
      <Txt x={620} y={880} s={70} fill="#ffd23a" line={INK}>12-24 Ghante</Txt>
      <g transform="translate(1340 520)">
        <rect x={-160} y={-40} width={260} height={80} rx={40} fill="#c9a24a" stroke={INK} strokeWidth={8} />
        <path d="M100,-40 C180,-40 200,40 100,40 Z" fill="#e8c35a" stroke={INK} strokeWidth={8} />
        {[0, 1, 2].map(i => <path key={i} d={`M${-200 - i * 50},${-30 + i * 30} L${-290 - i * 50},${-30 + i * 30}`} stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.7} />)}
      </g>
      <Txt x={1340} y={700} s={56} fill="#fff" line={INK}>Goli Jaisa!</Txt>
      {dur < 0 && fps < 0 && null}
    </Stage>
  );
};

// =================== PEDON KI CHOTI ===================
export const AmzPeeluPropeller: V = ({f, dur, fps}) => {
  const up = k01(f, fps * 0.6, dur * 0.85);
  return (
    <Stage>
      <SkyGrad top={up > 0.5 ? '#5cc4ff' : '#2e6a3a'} bot={up > 0.5 ? '#d8f6ff' : '#173a22'} />
      <g transform={`translate(0 ${up * 900})`}>
        <TreeRow y={-120} c="#4aa65a" hi="#7fcf73" seed="pp1" r={160} n={10} />
        <TreeRow y={60} c="#2e8040" hi="#4fae55" seed="pp2" r={150} n={10} />
      </g>
      <Sun x={1560} y={lerp(-200, 180, up)} r={70} />
      <PeeluX x={960} y={lerp(860, 520, up)} s={0.8} f={f} mode="rotor" out={k01(f, 0, fps * 0.6)} />
      {Array.from({length: 8}).map((_, i) => <Leaf key={i} x={200 + i * 230} y={((f * 6 + i * 140) % 1200)} s={0.25} rot={f * 3 + i * 40} />)}
    </Stage>
  );
};

export const AmzSloth: V = ({f, dur}) => {
  const alg = k01(f, dur * 0.35, dur * 0.9);
  return (
    <Stage>
      <CanopyBg f={f} />
      <Branch x1={-40} y1={260} x2={1960} y2={240} w={60} />
      <Leaf x={300} y={250} s={0.7} rot={190} /><Leaf x={1600} y={240} s={0.8} rot={170} />
      <Sloth x={960} y={262} s={1.25} f={f} algae={alg} />
      {alg > 0.4 && <InfoPill x={1440} y={640} text="Baalon Mein Kaai" color="#9be07c" size={42} />}
    </Stage>
  );
};

export const AmzSlothPoop: V = ({f, dur, fps, sc}) => {
  const t = wf(at(sc, 'टॉयलेट'), 0.55, dur);
  const down = k01(f, 0, t);
  const back = k01(f, t + fps * 1.5, dur);
  const y = lerp(lerp(140, 520, down), 140, back);
  return (
    <Stage>
      <CanopyBg f={f} />
      <rect x={880} y={-20} width={130} height={1120} fill="#6a4a2a" stroke={INK} strokeWidth={7} />
      <path d="M-20,960 C500,930 1300,980 1940,940 L1940,1100 L-20,1100 Z" fill="#4a3320" />
      <g transform={`translate(0 ${y - 262})`}><Sloth x={945} y={262} s={0.7} f={f} algae={0.6} mouth={f > t && f < t + fps * 1.5 ? 'o' : 'smile'} /></g>
      <g transform="translate(400 300)">
        <rect x={-130} y={-120} width={260} height={240} rx={20} fill="#fff" stroke={INK} strokeWidth={8} />
        <rect x={-130} y={-120} width={260} height={70} rx={20} fill="#e8322f" />
        <Txt x={0} y={-70} s={40} fill="#fff">Hafta</Txt>
        <Txt x={0} y={70} s={100} fill={INK}>1x</Txt>
      </g>
      {f > t && <InfoPill x={1300} y={640} text="WC Time!" size={44} />}
    </Stage>
  );
};

export const AmzHowler: V = ({f, dur, fps, sc}) => {
  const h = wf(at(sc, 'आवाज़'), 0.15, dur);
  const howl = f > h ? 0.6 + 0.4 * Math.abs(Math.sin(f * 0.15)) : 0;
  const km = wf(at(sc, 'पाँच'), 0.7, dur);
  return (
    <Stage>
      <CanopyBg f={f} />
      <Branch x1={-40} y1={720} x2={1100} y2={700} w={60} />
      <Howler x={560} y={560} s={1.35} f={f} howl={howl} />
      {f > km && <g transform={`translate(1350 450) scale(${pop(f, km, fps)})`}>
        <Arrow a={[-250, 0]} b={[250, 0]} />
        <Txt x={0} y={-50} s={90} fill="#ffd23a" line={INK}>5 KM</Txt>
      </g>}
    </Stage>
  );
};

export const AmzHarpy: V = ({f, dur, fps, sc}) => {
  const sw = k01(f, 0, fps * 1.4);
  const n = wf(at(sc, 'नाखून'), 0.6, dur);
  return (
    <Stage>
      <SkyGrad top="#4fa8ff" bot="#bfe8ff" />
      <Cloud x={300} y={200} /><Cloud x={1500} y={160} s={0.8} />
      <TreeRow y={900} c="#2e8040" hi="#4fae55" seed="hp" r={150} n={12} />
      <Harpy x={lerp(1600, 1080, sw)} y={lerp(260, 470, sw)} s={0.95} f={f} />
      {f > n && <g transform={`translate(340 620) scale(${pop(f, n, fps)})`}>
        <rect x={-210} y={-120} width={420} height={260} rx={30} fill={INK} opacity={0.85} />
        <path d="M-120,40 Q-90,-60 -40,-80" stroke="#f2c94c" strokeWidth={22} fill="none" strokeLinecap="round" />
        <path d="M40,40 Q70,-60 120,-80" stroke="#6a4a2a" strokeWidth={22} fill="none" strokeLinecap="round" />
        <Txt x={0} y={110} s={38} fill="#fff">Harpy = Bhalu</Txt>
      </g>}
    </Stage>
  );
};

export const AmzPoisonFrog: V = ({f, dur, fps, sc}) => {
  const warn = wf(at(sc, 'चेतावनी'), 0.4, dur);
  const k = pop(f, warn, fps);
  return (
    <Stage>
      <SkyGrad top="#2e8a3e" bot="#145a24" />
      {Array.from({length: 7}).map((_, i) => <Leaf key={i} x={150 + i * 280} y={1150} s={2.2} rot={(i - 3) * 8} c={i % 2 ? '#3fa04e' : '#2f8a3e'} />)}
      <Frog x={500} y={640} s={1.25} f={f} c="#2a7bff" spots="#0b1a3a" />
      <Frog x={1000} y={560} s={1.0} f={f + 30} c="#ffd21a" spots="#141414" />
      <Frog x={1380} y={700} s={0.95} f={f + 60} c="#ff3b2a" spots="#1a3aff" flip />
      {[500, 1000, 1380].map((x, i) => (
        <g key={i} transform={`translate(${x} ${[420, 360, 520][i]}) scale(${k})`}>
          <path d="M0,-60 L60,50 L-60,50 Z" fill="#ffd23a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <Txt x={0} y={40} s={70} fill={INK}>!</Txt>
        </g>
      ))}
    </Stage>
  );
};

// =================== JUNGLE KI RAAT ===================
export const AmzNight: V = ({f}) => (
  <Stage>
    <NightBg f={f} />
    <rect y={720} width={W} height={360} fill="#0b1630" />
    <Firefly f={f} n={34} y0={350} y1={950} />
    {[[300, 820], [700, 900], [1150, 830], [1600, 920], [900, 760]].map(([x, y], i) => {
      const on = Math.sin(f * 0.06 + i * 1.4) > -0.3 ? 1 : 0.1;
      return <g key={i} opacity={on}>{[-14, 14].map(d => <g key={d}><circle cx={x + d} cy={y} r={14} fill="#c8ff6a" opacity={0.3} /><circle cx={x + d} cy={y} r={6} fill="#efffc0" /></g>)}</g>;
    })}
    <Bush x={200} y={1100} s={1.2} c="#0f2a1e" f={f} seed="n1" />
    <Bush x={1720} y={1100} s={1.2} c="#0f2a1e" f={f} seed="n2" />
  </Stage>
);

export const AmzGlassFrog: V = ({f, dur, fps, sc}) => {
  const b = wf(at(sc, 'दिल'), 0.7, dur);
  const zoom = k01(f, b - fps * 0.5, b + fps * 0.5);
  return (
    <Stage>
      <SkyGrad top="#0c1f3a" bot="#123a3a" />
      <Firefly f={f} n={14} />
      <g transform={`translate(960 520) scale(${1 + zoom * 0.35}) translate(-960 -520)`}>
        <path d="M300,700 C600,580 1300,580 1620,700 C1300,790 600,790 300,700 Z" fill="#3fbf5a" stroke={INK} strokeWidth={8} />
        <path d="M320,700 L1600,702" stroke="#8be07a" strokeWidth={8} />
        <Frog x={960} y={480} s={1.8} f={f} c="#9fe8a0" glass beat={f > b ? 1 : 0} />
      </g>
      {f > b && <InfoPill x={1360} y={300} text="Dil Dikhta Hai!" color="#ff8fa0" size={42} />}
      <InfoPill x={520} y={300} text="Kaanch Jaisa Pet" color="#bfffd0" size={40} />
    </Stage>
  );
};

export const AmzJaguarEyes: V = ({f, dur, fps, sc}) => {
  const j = wf(at(sc, 'जगुआर'), 0.6, dur);
  const rev = k01(f, j - fps * 0.3, j + fps * 0.6);
  const blink = (f % 90) < 5;
  return (
    <Stage>
      <NightBg f={f} moon />
      <rect y={720} width={W} height={360} fill="#0b1630" />
      <g opacity={rev}><JaguarHead x={960} y={600} s={1.25} f={f} glow={1 - rev * 0.6} look={[0, 0.2]} /></g>
      {rev < 1 && !blink && [-106, 106].map(d => (
        <g key={d} opacity={1 - rev}>
          <circle cx={960 + d} cy={525} r={70} fill="#ffd84a" opacity={0.2} />
          <circle cx={960 + d} cy={525} r={34} fill="#ffe27a" />
          <ellipse cx={960 + d} cy={525} rx={10} ry={26} fill="#2a1d14" />
        </g>
      ))}
      <Bush x={560} y={1120} s={1.8} c="#13341f" f={f} seed="j1" />
      <Bush x={1380} y={1120} s={1.8} c="#13341f" f={f} seed="j2" />
      <Bush x={960} y={1200} s={1.6} c="#0f2a1a" f={f} seed="j3" />
    </Stage>
  );
};

export const AmzJaguarBite: V = ({f, dur, fps, sc}) => {
  const c = wf(at(sc, 'कवच'), 0.75, dur);
  const crack = k01(f, c, c + fps * 0.3);
  const bars = k01(f, fps * 0.8, fps * 2.4);
  return (
    <Stage>
      <SkyGrad top="#ffc45a" bot="#ff8a3a" />
      <JaguarHead x={480} y={560} s={1.1} f={f} mouth={f > c - 10 ? 'open' : 'snarl'} mood="angry" />
      <g transform="translate(1340 330)">
        <Bar x={-300} y={-60} w={560} max={600} k={bars} c="#eaa53a" label="Jaguar" val="No.1" h={56} />
        <Bar x={-300} y={110} w={420} max={600} k={bars} c="#d9b26a" label="Sher" val="" h={56} />
        <Bar x={-300} y={280} w={400} max={600} k={bars} c="#ff9a3c" label="Baagh" val="" h={56} />
      </g>
      {f > c && <g transform="translate(1260 860)">
        <ellipse rx={150} ry={80} fill="#7a8a3a" stroke={INK} strokeWidth={8} />
        <path d="M-80,-40 L80,40 M-40,-60 L-10,0 M60,-50 L30,10" stroke={INK} strokeWidth={6} opacity={0.5} />
        <path d={`M-20,-80 L10,-20 L-14,10 L20,80`} stroke="#fff" strokeWidth={10 * crack} fill="none" />
      </g>}
    </Stage>
  );
};

export const AmzJaguarSwim: V = ({f, dur, fps}) => {
  const x = lerp(350, 1200, f / Math.max(1, dur));
  return (
    <Stage>
      <DaySky />
      <JungleWall y={560} />
      <River y={570} f={f} />
      <JaguarSwim x={x} y={760} s={1.1} f={f} />
      <CaimanPeek x={1650} y={900} s={0.7} f={f} />
      <InfoPill x={600} y={300} text="Paani Pasand Billi" size={44} />
      {fps < 0 && null}
    </Stage>
  );
};

// =================== SABSE BADA RAAZ ===================
const Steam: React.FC<{f: number; k: number; y?: number}> = ({f, k, y = 640}) => (
  <g opacity={k}>
    {Array.from({length: 16}).map((_, i) => {
      const x = 80 + i * 118;
      const p = ((f * 0.01 + i * 0.13) % 1);
      return <path key={i} d={`M${x},${y} c-30,-60 30,-100 0,-160 c-30,-60 30,-100 0,-160`} stroke="#ffffff" strokeWidth={18} fill="none" opacity={0.5 * Math.sin(p * Math.PI)} strokeLinecap="round" transform={`translate(0 ${-p * 120})`} />;
    })}
  </g>
);

export const AmzTreesBreathe: V = ({f, dur, fps}) => {
  const k = k01(f, dur * 0.4, dur * 0.8);
  return (
    <Stage>
      <SkyGrad top="#ffb37a" bot="#ffe9c0" />
      <Sun x={960} y={lerp(700, 420, k01(f, 0, dur))} r={90} />
      <TreeRow y={700} c="#3f9a55" hi="#67bd6a" seed="tb1" r={130} n={14} />
      <TreeRow y={860} c="#22703a" hi="#3f9a4b" seed="tb2" r={120} n={14} />
      <Steam f={f} k={k} y={660} />
      {fps < 0 && null}
    </Stage>
  );
};

const CloudRiver: React.FC<{f: number; k: number}> = ({f, k}) => (
  <g opacity={k}>
    <path d={`M-100,400 C300,300 600,420 960,330 C1300,250 1600,330 2020,260`} stroke="#ffffff" strokeWidth={170} fill="none" strokeLinecap="round" opacity={0.85} />
    <path d={`M-100,400 C300,300 600,420 960,330 C1300,250 1600,330 2020,260`} stroke="#bfe6ff" strokeWidth={110} fill="none" strokeLinecap="round" />
    <path d={`M-100,400 C300,300 600,420 960,330 C1300,250 1600,330 2020,260`} stroke="#ffffff" strokeWidth={14} fill="none" strokeDasharray="60 80" strokeDashoffset={-f * 6} />
  </g>
);

export const AmzFlyingRiver: V = ({f, dur, fps}) => {
  const k = k01(f, 0, fps * 1.5);
  return (
    <Stage>
      <SkyGrad top="#4fa8ff" bot="#d8f4ff" />
      <TreeRow y={800} c="#3f9a55" hi="#67bd6a" seed="fr1" r={130} n={14} />
      <TreeRow y={940} c="#22703a" hi="#3f9a4b" seed="fr2" r={120} n={14} />
      <Steam f={f} k={0.6} y={760} />
      <CloudRiver f={f} k={k} />
      <Arrow a={[1500, 560]} b={[1800, 470]} c="#fff" />
      <InfoPill x={760} y={560} text="Udti Nadi" color="#bfe6ff" size={52} />
      {dur < 0 && null}
    </Stage>
  );
};

export const AmzFlyingVsRiver: V = ({f, dur, fps}) => {
  const k = k01(f, fps * 0.5, fps * 2.5);
  return (
    <Stage>
      <SkyGrad top="#1f6ac8" bot="#7fc4ff" />
      <g transform="translate(560 560)">
        <rect x={-150} y={300 - 520 * k} width={300} height={520 * k} rx={30} fill="#ffffff" stroke={INK} strokeWidth={8} />
        <Cloud x={0} y={300 - 520 * k - 40} s={0.9} />
        <Txt x={0} y={380} s={46} fill="#fff" line={INK}>Aasmaan Ki Nadi</Txt>
      </g>
      <g transform="translate(1360 560)">
        <rect x={-150} y={300 - 440 * k} width={300} height={440 * k} rx={30} fill="#c08a48" stroke={INK} strokeWidth={8} />
        <Txt x={0} y={380} s={46} fill="#fff" line={INK}>Amazon Nadi</Txt>
      </g>
      {k > 0.9 && <Txt x={960} y={230} s={58} fill="#ffd23a" line={INK}>~2000 Crore Ton / Din</Txt>}
    </Stage>
  );
};

export const AmzRainSelf: V = ({f, dur, fps}) => {
  const a = f * 1.2;
  return (
    <Stage>
      <SkyGrad top="#6fc0ff" bot="#e0f6ff" />
      <TreeRow y={860} c="#3f9a55" hi="#67bd6a" seed="rs" r={130} n={14} />
      <Cloud x={960} y={300} s={1.4} c="#e8eef8" />
      {Array.from({length: 24}).map((_, i) => {
        const x = 780 + random(`rs${i}`) * 360, y = ((random(`rsy${i}`) * 400 + f * 14) % 400) + 380;
        return <path key={i} d={`M${x},${y} l-6,26`} stroke="#4fa8ff" strokeWidth={6} strokeLinecap="round" />;
      })}
      <g transform={`translate(960 560) rotate(${a})`} opacity={0.9}>
        <path d="M-420,0 A420,260 0 0 1 300,-182" stroke="#ffd23a" strokeWidth={16} fill="none" strokeDasharray="40 30" />
        <path d="M420,0 A420,260 0 0 1 -300,182" stroke="#ffd23a" strokeWidth={16} fill="none" strokeDasharray="40 30" />
      </g>
      <InfoPill x={380} y={560} text="Ped" color="#9be07c" size={46} />
      <InfoPill x={1540} y={560} text="Baadal" color="#ffffff" size={46} />
      {dur < 0 && fps < 0 && null}
    </Stage>
  );
};

export const AmzQuestion: V = ({f, dur, fps, sc}) => {
  const a = pop(f, wf(at(sc, 'नदी', 2), 0.75, dur), fps), b = pop(f, wf(at(sc, 'पेड़', 2), 0.85, dur), fps);
  return (
    <Stage>
      <rect width={960} height={H} fill="#8fd8ff" />
      <rect x={0} y={560} width={960} height={520} fill="#c08a48" />
      <Anaconda pts={humpPts(80, 560, 700, 50, f, [700, 470], 1.2, 22)} w={70} f={f} />
      <WaterOver y={720} f={f} op={0.5} />
      <Clip x={960} w={960}>
        <rect x={960} width={960} height={H} fill="#173a22" />
        <TreeRow y={300} c="#2e8040" hi="#4fae55" seed="q" r={120} n={16} />
      </Clip>
      <g transform="translate(960 0)">
        <rect x={-10} y={0} width={20} height={H} fill={INK} />
      </g>
      <JaguarHead x={1440} y={640} s={0.7} f={f} glow={0.6} />
      <Peelu x={960} y={900} s={0.5} f={f} light={false} />
      <g transform={`translate(480 300) scale(${0.8 + a * 0.3})`}><Txt x={0} y={30} s={110} fill="#ffd23a" line={INK}>Nadi?</Txt></g>
      <g transform={`translate(1440 300) scale(${0.8 + b * 0.3})`}><Txt x={0} y={30} s={110} fill="#ffd23a" line={INK}>Ped?</Txt></g>
    </Stage>
  );
};

export const AmzOutro: V = ({f, dur, fps}) => {
  const go = k01(f, dur * 0.5, dur);
  return (
    <Stage>
      <SkyGrad top="#ff9a5a" bot="#ffd9a0" />
      <Sun x={1400} y={520} r={110} />
      <JungleWall y={640} />
      <River y={650} f={f} c1="#d89a5a" c2="#8a5a2e" />
      <Peelu x={lerp(800, 1300, go)} y={720} s={lerp(0.9, 0.5, go)} f={f} light={false} />
      <WaterOver y={760} f={f} op={0.5} />
      <g transform="translate(560 330)">
        <rect x={-260} y={-60} width={520} height={120} rx={60} fill="#e8322f" stroke={INK} strokeWidth={8} />
        <Txt x={0} y={22} s={60} fill="#fff">Subscribe</Txt>
      </g>
      {fps < 0 && null}
    </Stage>
  );
};

// =================== THUMBNAIL (1280x720): one huge subject, open jaws, tiny Peelu fleeing ===================
export const AmazonThumb: React.FC<LongThumbProps> = ({top = 'Amazon Jungle Ka', big = 'RAHASYA'}) => {
  const G = '#4f9a2a', GD = '#2f6a18', GL = '#9fdc4a', SP = '#1d3a0c';
  return (
    <AbsoluteFill style={{background: '#ffb347'}}>
      <svg width={1280} height={720} viewBox="0 0 1280 720" style={{display: 'block'}}>
        <defs>
          <linearGradient id="tsky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffd36a" /><stop offset="0.55" stopColor="#ffa94a" /><stop offset="1" stopColor="#ff8a3a" />
          </linearGradient>
          <radialGradient id="tsun" cx="0.82" cy="0.12" r="0.6">
            <stop offset="0" stopColor="#fffbe0" stopOpacity="1" /><stop offset="0.35" stopColor="#fff2b0" stopOpacity="0.55" /><stop offset="1" stopColor="#fff2b0" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="triver" gradientUnits="userSpaceOnUse" x1="0" y1="590" x2="0" y2="720">
            <stop offset="0" stopColor="#d9a060" /><stop offset="1" stopColor="#8a5426" />
          </linearGradient>
          <linearGradient id="tmouth" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ff7a9a" /><stop offset="1" stopColor="#8a1834" />
          </linearGradient>
          <radialGradient id="tvig" cx="0.55" cy="0.5" r="0.75">
            <stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#2a0f00" stopOpacity="0.55" />
          </radialGradient>
        </defs>
        <rect width={1280} height={720} fill="url(#tsky)" />
        <rect width={1280} height={720} fill="url(#tsun)" />
        <g opacity={0.25}>
          {[0, 1, 2, 3, 4].map(i => <polygon key={i} points={`1050,60 ${-200 + i * 260},720 ${-120 + i * 260},720`} fill="#fff6d0" />)}
        </g>
        {/* jungle layers */}
        {[[470, '#6fb860', 60], [520, '#3f8f45', 75], [560, '#24683a', 85]].map(([y, c, r], k) => (
          <g key={k}>
            <rect x={0} y={y as number} width={1280} height={200} fill={c as string} />
            {Array.from({length: 13}).map((_, i) => (
              <circle key={i} cx={i * 105 - 20 + (k % 2) * 50} cy={(y as number) - 10 + ((i * 37 + k * 13) % 30)} r={(r as number) + ((i * 29) % 30)} fill={c as string} />
            ))}
          </g>
        ))}
        {/* river */}
        <rect x={0} y={590} width={1280} height={130} fill="url(#triver)" />
        {[620, 650, 690].map((y, i) => <path key={i} d={`M${80 + i * 140},${y} q60,-10 120,0 M${600 + i * 120},${y + 8} q60,-10 120,0`} stroke="#ffe2b0" strokeWidth={5} fill="none" opacity={0.6} strokeLinecap="round" />)}
        {/* back coil rising out of the water */}
        <path d="M330,640 C360,520 520,520 560,640" stroke={INK} strokeWidth={96} fill="none" strokeLinecap="round" />
        <path d="M330,640 C360,520 520,520 560,640" stroke={G} strokeWidth={80} fill="none" strokeLinecap="round" />
        <path d="M350,600 C380,540 500,540 535,600" stroke={GL} strokeWidth={18} fill="none" strokeLinecap="round" opacity={0.7} />
        {[[380, 565], [445, 548], [510, 566]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={18} ry={12} fill={SP} />)}
        <rect x={300} y={630} width={300} height={90} fill="url(#triver)" />
        {/* neck: thick body coming from the bottom right */}
        <path d="M1300,760 C1260,560 1180,420 1040,330" stroke={INK} strokeWidth={250} fill="none" strokeLinecap="round" />
        <path d="M1300,760 C1260,560 1180,420 1040,330" stroke={G} strokeWidth={226} fill="none" strokeLinecap="round" />
        <path d="M1240,640 C1220,520 1150,430 1050,370" stroke="#e8d36a" strokeWidth={60} fill="none" strokeLinecap="round" opacity={0.9} />
        <path d="M1330,620 C1290,480 1220,380 1090,290" stroke={GL} strokeWidth={34} fill="none" strokeLinecap="round" opacity={0.6} />
        {[[1180, 360, 34], [1240, 450, 38], [1120, 300, 26], [1270, 560, 40], [1150, 420, 22]].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.7} fill={SP} transform={`rotate(-35 ${x} ${y})`} />
        ))}
        {/* splash where the neck leaves the water */}
        {[[1060, 600], [1110, 570], [1180, 585], [1240, 560], [1010, 620], [1150, 545]].map(([x, y], i) => (
          <path key={i} d={`M${x},${y} q-12,-30 0,-52 q12,22 0,52`} fill="#fff4dc" opacity={0.85} />
        ))}
        <ellipse cx={1150} cy={605} rx={170} ry={22} fill="#fff4dc" opacity={0.55} />
        {/* LOWER JAW */}
        <path d="M1060,360 C1000,440 850,520 640,520 C600,520 590,495 625,482 C780,450 920,410 1010,350 Z" fill={G} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <path d="M1030,400 C930,460 800,500 660,505" stroke="#e8d36a" strokeWidth={14} fill="none" opacity={0.85} />
        {/* mouth inside */}
        <path d="M600,300 C760,320 920,330 1040,345 C930,420 790,470 640,482 C610,420 600,350 600,300 Z" fill="url(#tmouth)" />
        <path d="M680,420 C760,410 860,390 960,360" stroke="#5a0c20" strokeWidth={10} fill="none" opacity={0.5} />
        {/* forked tongue out towards Peelu */}
        <path d="M760,420 C640,430 520,470 420,470" stroke="#e8243c" strokeWidth={20} fill="none" strokeLinecap="round" />
        <path d="M425,470 L370,440 M425,470 L372,500" stroke="#e8243c" strokeWidth={16} strokeLinecap="round" />
        {/* teeth */}
        {[640, 690, 740, 790, 840, 890, 940].map((x, i) => <path key={`u${i}`} d={`M${x},${306 + i * 5} l12,30 l12,-28 Z`} fill="#fffdf2" stroke={INK} strokeWidth={4} strokeLinejoin="round" />)}
        {[670, 720, 770, 820, 870, 920].map((x, i) => <path key={`l${i}`} d={`M${x},${478 - i * 12} l12,-26 l12,24 Z`} fill="#fffdf2" stroke={INK} strokeWidth={4} strokeLinejoin="round" />)}
        {/* UPPER JAW / head */}
        <path d="M1080,330 C1060,210 960,130 820,140 C700,148 610,190 565,240 C548,262 560,300 600,300 C760,318 920,330 1060,350 Z" fill={G} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <path d="M600,250 C680,180 820,150 960,175" stroke={GL} strokeWidth={22} fill="none" strokeLinecap="round" opacity={0.75} />
        {/* orange + black stripe behind the eye */}
        <path d="M920,230 C980,250 1030,280 1070,320" stroke={INK} strokeWidth={30} fill="none" strokeLinecap="round" />
        <path d="M920,230 C980,250 1030,280 1070,320" stroke="#ff9a1a" strokeWidth={15} fill="none" strokeLinecap="round" />
        {[[760, 190, 26], [840, 172, 22], [700, 222, 18], [990, 200, 22], [1010, 300, 20]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.65} fill={SP} />)}
        {/* nostril */}
        <ellipse cx={612} cy={238} rx={14} ry={9} fill={INK} transform="rotate(-25 612 238)" />
        {/* glowing eye with slit pupil + angry brow */}
        <circle cx={880} cy={200} r={78} fill="#fff27a" opacity={0.25} />
        <ellipse cx={880} cy={205} rx={46} ry={42} fill="#ffd21a" stroke={INK} strokeWidth={9} />
        <ellipse cx={872} cy={208} rx={10} ry={34} fill={INK} />
        <circle cx={892} cy={190} r={9} fill="#fff" />
        <path d="M820,170 C860,150 910,160 940,188 L930,176 C900,140 850,140 815,160 Z" fill={GD} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        {/* tiny Peelu fleeing, with splash + speed lines + alarm */}
        <g transform="translate(205 585) rotate(-8)">
          {[0, 1, 2].map(i => <path key={i} d={`M${150 + i * 10},${-40 + i * 40} l90,0`} stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.85} />)}
        </g>
        <Peelu x={205} y={585} s={0.5} f={6} light={false} flip tilt={8} />
        {[[120, 640], [160, 625], [270, 640]].map(([x, y], i) => <path key={i} d={`M${x},${y} q-10,-26 0,-44 q10,18 0,44`} fill="#fff4dc" />)}
        <g transform="translate(330 470) rotate(12)">
          <circle r={38} fill="#ff2a2a" stroke={INK} strokeWidth={7} />
          <text y={22} textAnchor="middle" fontFamily={TITLE_FONT} fontWeight={800} fontSize={62} fill="#fff">!</text>
        </g>
        <rect width={1280} height={720} fill="url(#tvig)" />
      </svg>
      <div style={{position: 'absolute', top: 30, left: 40, display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>
        <div style={{fontFamily: TITLE_FONT, fontWeight: 800, fontSize: 50, color: '#ffffff', lineHeight: 1.05, WebkitTextStroke: '8px #1b1a2b', paintOrder: 'stroke fill'}}>{top}</div>
        <div style={{fontFamily: TITLE_FONT, fontWeight: 800, fontSize: 122, color: '#ffe23a', lineHeight: 0.98, marginTop: 2, textShadow: '0 9px 0 #1b1a2b, 0 14px 30px rgba(0,0,0,0.5)', WebkitTextStroke: '12px #1b1a2b', paintOrder: 'stroke fill'}}>{big}</div>
      </div>
    </AbsoluteFill>
  );
};

export const AMAZON_VISUALS: Record<string, V> = {
  amz_hook: AmzHook, amz_globe: AmzGlobe, amz_size: AmzSize, amz_peelu_arrive: AmzPeeluArrive, amz_teaser: AmzTeaser,
  amz_river_wide: AmzRiverWide, amz_ocean_share: AmzOceanShare, amz_no_bridge: AmzNoBridge, amz_flood_forest: AmzFloodForest, amz_fruit_fish: AmzFruitFish,
  amz_dive: AmzDive, amz_pink_dolphin: AmzPinkDolphin, amz_dolphin_legend: AmzDolphinLegend, amz_piranha_myth: AmzPiranhaMyth, amz_piranha_truth: AmzPiranhaTruth, amz_electric_eel: AmzElectricEel, amz_arapaima: AmzArapaima,
  amz_anaconda_lurk: AmzAnacondaLurk, amz_anaconda_reveal: AmzAnacondaReveal, amz_anaconda_weight: AmzAnacondaWeight, amz_anaconda_female: AmzAnacondaFemale, amz_anaconda_myth: AmzAnacondaMyth,
  amz_peelu_wheels: AmzPeeluWheels, amz_dark_floor: AmzDarkFloor, amz_leafcutter: AmzLeafcutter, amz_ant_farm: AmzAntFarm, amz_ant_city: AmzAntCity, amz_bullet_ant: AmzBulletAnt, amz_bullet_pain: AmzBulletPain,
  amz_peelu_propeller: AmzPeeluPropeller, amz_sloth: AmzSloth, amz_sloth_poop: AmzSlothPoop, amz_howler: AmzHowler, amz_harpy: AmzHarpy, amz_poison_frog: AmzPoisonFrog,
  amz_night: AmzNight, amz_glass_frog: AmzGlassFrog, amz_jaguar_eyes: AmzJaguarEyes, amz_jaguar_bite: AmzJaguarBite, amz_jaguar_swim: AmzJaguarSwim,
  amz_trees_breathe: AmzTreesBreathe, amz_flying_river: AmzFlyingRiver, amz_flying_vs_river: AmzFlyingVsRiver, amz_rain_self: AmzRainSelf, amz_question: AmzQuestion, amz_outro: AmzOutro,
};
// Unused imports kept referenced for tree-shaking safety
void Glow;
