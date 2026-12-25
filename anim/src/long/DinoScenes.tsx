import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, spring} from 'remotion';
import {lerp} from '../parts/ElephantRig';
import {Human, INK, Txt} from '../parts/RaccoonRig';
import type {LongThumbProps, LongVisualProps} from './Long';
import {W, H, Stage, at, InfoPill, CartoonBus, Magnifier} from './SeaBase';
import {SkyGrad, smooth} from './JungleBase';
import {TITLE_FONT} from '../parts/Text';
import {
  Theropod, Sauropod, Stego, Trike, Ptero, Lizard, Rooster, Pigeon, Ostrich, Turkey, ElephantSide, DogSide, Croc, Turtle, Shrew,
  Egg, Nest, Asteroid, Volcano, Cycad, Conifer, Prehist, PeeluTM, Dust, Bone, Skeleton, shade,
} from './DinoRigs';

type P = [number, number];
type V = React.FC<LongVisualProps>;
const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const k01 = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
// frame of a spoken word, or a fraction of the scene if words are missing (stills)
const wf = (hit: number | null, frac: number, dur: number) => hit ?? Math.round(dur * frac);
const pop = (f: number, a: number, fps: number) => (f < a ? 0 : spring({frame: f - a, fps, config: {damping: 11, mass: 0.6}}));
const shake = (f: number, hit: number, amp = 14, len = 14) => (f >= hit && f < hit + len ? Math.sin((f - hit) * 2.3) * amp * (1 - (f - hit) / len) : 0);
const uid = () => React.useId().replace(/:/g, '');

// ---------- small shared pieces ----------
const Cross: React.FC<{x: number; y: number; s?: number; k?: number}> = ({x, y, s = 1, k = 1}) => (
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s * k})`} opacity={Math.min(1, k)}>
      <circle r={70} fill="#fff" stroke="#e8322f" strokeWidth={14} />
      <path d="M-40,-40 L40,40 M40,-40 L-40,40" stroke="#e8322f" strokeWidth={18} strokeLinecap="round" />
    </g>
  )
);
const Tick: React.FC<{x: number; y: number; s?: number; k?: number}> = ({x, y, s = 1, k = 1}) => (
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s * k})`}>
      <circle r={60} fill="#3fcf6a" stroke={INK} strokeWidth={8} />
      <path d="M-28,2 L-6,26 L32,-22" stroke="#fff" strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
);
const Arrow: React.FC<{a: P; b: P; c?: string; w?: number; k?: number}> = ({a, b, c = '#ffd23a', w = 12, k = 1}) => {
  if (k <= 0) return null;
  const e: P = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const an = Math.atan2(b[1] - a[1], b[0] - a[0]), h = w * 3;
  return (
    <g strokeLinecap="round">
      <path d={`M${a[0]},${a[1]} L${e[0]},${e[1]}`} stroke={INK} strokeWidth={w + 10} />
      <path d={`M${a[0]},${a[1]} L${e[0]},${e[1]}`} stroke={c} strokeWidth={w} />
      <path d={`M${e[0] + Math.cos(an) * h * 0.6},${e[1] + Math.sin(an) * h * 0.6} L${e[0] + Math.cos(an + 2.4) * h},${e[1] + Math.sin(an + 2.4) * h} L${e[0] + Math.cos(an - 2.4) * h},${e[1] + Math.sin(an - 2.4) * h} Z`} fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};
// tinted silhouette of anything (wall shadows, film poster)
const Shadow: React.FC<{op?: number; c?: [number, number, number]; children: React.ReactNode}> = ({op = 0.4, c = [0.08, 0.04, 0.12], children}) => {
  const id = 'sh' + uid();
  return (
    <g>
      <defs><filter id={id}><feColorMatrix type="matrix" values={`0 0 0 0 ${c[0]}  0 0 0 0 ${c[1]}  0 0 0 0 ${c[2]}  0 0 0 ${op} 0`} /></filter></defs>
      <g filter={`url(#${id})`}>{children}</g>
    </g>
  );
};
const StoneF: React.FC<{k: number; children: React.ReactNode}> = ({k, children}) => {
  const id = 'st' + uid();
  const m = (a: number) => lerp(a, 1, 0);
  const g = (i: number, j: number) => lerp(i === j ? 1 : 0, [0.3, 0.55, 0.12][j] * 0.95, k);
  const vals = [0, 1, 2].map(i => `${g(i, 0)} ${g(i, 1)} ${g(i, 2)} 0 ${m(0.02 * k)}`).join('  ') + '  0 0 0 1 0';
  return (
    <g>
      <defs><filter id={id}><feColorMatrix type="matrix" values={vals} /></filter></defs>
      <g filter={`url(#${id})`}>{children}</g>
    </g>
  );
};
const Think: React.FC<{x: number; y: number; w?: number; h?: number; k?: number; children?: React.ReactNode; tail?: P}> = ({x, y, w = 380, h = 260, k = 1, children, tail = [-1, 1]}) => (
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      {[0, 1, 2].map(i => <circle key={i} cx={tail[0] * (w / 2 + 20 + i * 34)} cy={tail[1] * (h / 2 + 10 + i * 30)} r={26 - i * 7} fill="#fff" stroke={INK} strokeWidth={6} />)}
      <ellipse rx={w / 2} ry={h / 2} fill="#fff" stroke={INK} strokeWidth={8} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = (i / 8) * Math.PI * 2; return <circle key={`b${i}`} cx={Math.cos(a) * w * 0.44} cy={Math.sin(a) * h * 0.42} r={h * 0.2} fill="#fff" />; })}
      {children}
    </g>
  )
);
const Clip: React.FC<{id?: string; circle?: [number, number, number]; rect?: [number, number, number, number]; children: React.ReactNode}> = ({circle, rect, children}) => {
  const id = 'cl' + uid();
  return (
    <g>
      <defs><clipPath id={id}>{circle ? <circle cx={circle[0]} cy={circle[1]} r={circle[2]} /> : <rect x={rect![0]} y={rect![1]} width={rect![2]} height={rect![3]} />}</clipPath></defs>
      <g clipPath={`url(#${id})`}>{children}</g>
    </g>
  );
};
const Paper: React.FC<{c1?: string; c2?: string}> = ({c1 = '#fff1cf', c2 = '#ffd9a0'}) => <SkyGrad top={c1} bot={c2} />;
const Banana: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-130,-20 C-90,70 90,70 130,-30 C140,-50 120,-60 110,-40 C70,20 -70,20 -110,-30 C-120,-44 -136,-36 -130,-20 Z" fill="#ffd93a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-100,0 C-50,40 50,40 100,-6" stroke="#e8b020" strokeWidth={8} fill="none" />
    <path d="M110,-40 l18,-26" stroke="#6a4a2a" strokeWidth={12} strokeLinecap="round" />
  </g>
);
const blob = (seed: string, r: number, n = 9): string => {
  const pts: P[] = [];
  for (let i = 0; i < n + 3; i++) {
    const a = ((i % n) / n) * Math.PI * 2, rr = r * (0.7 + random(`${seed}${i % n}`) * 0.5);
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr * 0.85]);
  }
  return smooth(pts.slice(0, n + 1)) + ' Z';
};
const INDIA = 'M-30,-150 C10,-160 60,-140 70,-110 C110,-100 130,-80 120,-50 C140,-40 150,-20 120,-10 C90,20 60,60 40,110 C25,150 10,170 0,180 C-15,150 -30,110 -50,70 C-70,40 -110,20 -120,-10 C-100,-40 -80,-60 -70,-90 C-60,-120 -50,-140 -30,-150 Z';
const NAM = 'M-260,-200 C-180,-260 -40,-270 60,-230 C120,-210 150,-160 130,-110 C110,-70 60,-60 30,-20 C10,10 -10,30 -10,60 C20,70 50,60 70,80 C60,100 20,110 -10,100 C-40,90 -70,70 -90,40 C-120,0 -170,-40 -220,-80 C-260,-110 -290,-160 -260,-200 Z';
const SAM = 'M40,130 C90,120 150,150 170,200 C190,260 150,330 110,380 L60,380 C40,320 20,260 10,200 C0,170 10,140 40,130 Z';

// Indian street (16:9): row of houses, wires, road
const HOUSES: [number, number, number, string][] = [[-20, 380, 560, '#f2c46a'], [360, 320, 470, '#7fc8b8'], [680, 420, 610, '#f29a8a'], [1100, 340, 500, '#a8b8f0'], [1440, 500, 580, '#f6dca0']];
const Gali16: React.FC<{f: number; gy?: number}> = ({f, gy = 880}) => (
  <g>
    <SkyGrad top="#7cc8ff" bot="#e0f4ff" />
    {HOUSES.map(([x, w, h, c], i) => (
      <g key={i}>
        <rect x={x} y={gy - h} width={w} height={h} fill={c} stroke={INK} strokeWidth={8} />
        <rect x={x - 10} y={gy - h - 26} width={w + 20} height={30} fill={shade(c, 0.85)} stroke={INK} strokeWidth={7} />
        {[0, 1].map(r => [0, 1].map(cc => (
          <g key={`${r}${cc}`}>
            <rect x={x + w * (0.18 + cc * 0.44)} y={gy - h + 70 + r * 190} width={w * 0.2} height={110} rx={12} fill="#4a5a8a" stroke={INK} strokeWidth={6} />
            <rect x={x + w * (0.18 + cc * 0.44) - 14} y={gy - h + 70 + r * 190 + 100} width={w * 0.2 + 28} height={16} fill={shade(c, 0.75)} stroke={INK} strokeWidth={5} />
          </g>
        )))}
        <rect x={x + w * 0.4} y={gy - 170} width={w * 0.22} height={170} rx={8} fill="#8a5a3a" stroke={INK} strokeWidth={6} />
      </g>
    ))}
    {[0, 1].map(i => <path key={i} d={`M-20,${260 + i * 40} Q960,${340 + i * 50 + Math.sin(f * 0.03 + i) * 4} 1940,${250 + i * 40}`} stroke="#2a2433" strokeWidth={5} fill="none" />)}
    <rect x={0} y={gy} width={W} height={H - gy} fill="#c9b89a" />
    <rect x={0} y={gy} width={W} height={18} fill="#a8967a" />
    {Array.from({length: 10}).map((_, i) => <ellipse key={i} cx={random(`gl${i}`) * W} cy={gy + 60 + random(`gly${i}`) * 120} rx={20} ry={6} fill="#b0a080" />)}
  </g>
);

// =================== HOOK ===================
export const DinoHook: V = ({f, dur, fps, sc}) => {
  const ht = wf(at(sc, 'हाथी'), 0.62, dur);
  const snap = 14;
  const jaw = f < snap ? 0.85 : 0.06 + 0.32 * Math.max(0, Math.sin((f - snap) * 0.16));
  const sh = shake(f, snap, 16, 14);
  const drop = spring({frame: Math.max(0, f - ht), fps, config: {damping: 9, mass: 0.7}});
  const ey = f < ht ? -400 : lerp(-400, 470, drop);
  const land = shake(f, ht + 8, 10, 12);
  const broke = f >= snap;
  const fall = Math.max(0, f - snap);
  return (
    <Stage>
      <g transform={`translate(${sh + land} ${-Math.abs(sh) * 0.4})`}>
        <Prehist f={f} tone="jurassic" />
        <Theropod x={700} y={1010} s={1.05} f={f} jaw={jaw} mood="angry" look={[0.6, 0.2]} arm={-10} />
        {!broke && (
          <g transform="translate(1250 582) rotate(-4)">
            <rect x={-180} y={-34} width={360} height={68} rx={30} fill="#a0703c" stroke={INK} strokeWidth={8} />
            <ellipse cx={180} cy={0} rx={22} ry={34} fill="#e8c080" stroke={INK} strokeWidth={6} />
            <path d="M-140,-10 h120 M-60,12 h140" stroke="#7d5426" strokeWidth={6} />
          </g>
        )}
        {broke && (
          <g>
            <g transform={`translate(${1360 + fall * 3} ${582 + fall * fall * 0.6}) rotate(${-4 + fall * 3})`}>
              <rect x={-90} y={-34} width={180} height={68} rx={20} fill="#a0703c" stroke={INK} strokeWidth={8} />
              <ellipse cx={90} cy={0} rx={22} ry={34} fill="#e8c080" stroke={INK} strokeWidth={6} />
            </g>
            {Array.from({length: 12}).map((_, i) => {
              const a = -0.4 - random(`ch${i}`) * 2.4, v = 9 + random(`cv${i}`) * 10, t = fall;
              return t < 40 ? <rect key={i} x={1190 + Math.cos(a) * v * t} y={560 + Math.sin(a) * v * t + 0.5 * t * t} width={22} height={12} rx={4} fill="#e8c080" stroke={INK} strokeWidth={3} transform={`rotate(${t * 20 + i * 30} ${1190 + Math.cos(a) * v * t} ${560 + Math.sin(a) * v * t + 0.5 * t * t})`} /> : null;
            })}
            {fall < 10 && <g transform="translate(1200 520)" opacity={1 - fall / 10}>{Array.from({length: 8}).map((_, i) => { const a = (i / 8) * Math.PI * 2; return <path key={i} d={`M${Math.cos(a) * 60},${Math.sin(a) * 60} L${Math.cos(a) * (110 + fall * 8)},${Math.sin(a) * (110 + fall * 8)}`} stroke="#fff" strokeWidth={12} strokeLinecap="round" />; })}</g>}
          </g>
        )}
        {f >= ht && (
          <g>
            <ElephantSide x={1600} y={ey} s={0.6} f={f} />
            <g opacity={k01(f, ht + 10, ht + 20)}>
              <Arrow a={[1600, 500]} b={[1600, 610]} c="#ffd23a" w={16} />
              <InfoPill x={1600} y={660} text="Haathi Jitna Zor!" size={44} />
            </g>
          </g>
        )}
      </g>
    </Stage>
  );
};

export const DinoKin: V = ({f, dur, fps, sc}) => {
  const r = wf(at(sc, 'रिश्तेदार'), 0.3, dur);
  const g = wf(at(sc, 'गली'), 0.75, dur);
  const qb = Math.sin(f * 0.15) * 10;
  return (
    <Stage>
      <Gali16 f={f} />
      <Shadow op={0.34}><Theropod x={940} y={880} s={0.95} f={f} jaw={0.25 + 0.15 * Math.sin(f * 0.1)} walk={0.5} /></Shadow>
      <g transform="translate(1250 960)">
        <rect x={-120} y={-150} width={240} height={160} rx={10} fill="#b07a3c" stroke={INK} strokeWidth={8} />
        <path d="M-120,-100 h240 M-120,-50 h240" stroke="#7d5426" strokeWidth={6} />
        <g transform={`translate(0 ${-230 + qb})`}><circle r={70} fill="#ffd23a" opacity={0.3} /><Txt x={0} y={46} s={130} fill="#ffd23a" line={INK}>?</Txt></g>
      </g>
      <g transform={`translate(320 330) scale(${pop(f, r, fps)})`}>
        <circle r={140} fill="#fff6dc" stroke={INK} strokeWidth={10} />
        <Clip circle={[0, 0, 130]}><Theropod x={-185} y={274} s={0.55} f={f} jaw={0.2} /></Clip>
        <circle r={140} fill="none" stroke="#ffd23a" strokeWidth={10} />
        <InfoPill x={0} y={190} text="T-Rex" size={40} />
      </g>
      {f > r && <path d={`M460,360 C700,${400} 1000,500 1220,${lerp(560, 700, k01(f, g, g + 20))}`} stroke="#fff" strokeWidth={10} strokeDasharray="10 22" strokeLinecap="round" fill="none" opacity={k01(f, r + 6, r + 20)} />}
    </Stage>
  );
};

export const DinoRock: V = ({f, dur, fps, sc}) => {
  const rj = wf(at(sc, 'राज'), 0.25, dur);
  const pt = wf(at(sc, 'पत्थर'), 0.72, dur);
  const k = k01(f, pt - 10, pt + 30);
  const ax = lerp(-200, 980, k), ay = lerp(-150, 300, k);
  const up = f > pt ? [0, -1] as P : [0.4, 0] as P;
  return (
    <Stage>
      <Prehist f={f} tone="jurassic" />
      <Sauropod x={1380} y={900} s={0.55} f={f} head={f > pt ? [560, -1040] : [640, -900]} look={f > pt ? [-0.6, -0.8] : [0.3, 0.1]} mood={f > pt + 10 ? 'scared' : 'soft'} />
      <Theropod x={520} y={930} s={0.6} f={f} jaw={0.1} look={up} head={f > pt ? -14 : 0} mood={f > pt + 10 ? 'scared' : 'sly'} />
      {f > rj && (
        <g transform={`translate(${520 + 290 * 0.6} ${930 - 560 * 0.6 - 30}) scale(${pop(f, rj, fps) * 0.9})`}>
          <path d="M-60,0 L-70,-70 L-30,-36 L0,-90 L30,-36 L70,-70 L60,0 Z" fill="#ffd23a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          {[-40, 0, 40].map(cx => <circle key={cx} cx={cx} cy={-14} r={9} fill="#e8322f" stroke={INK} strokeWidth={3} />)}
        </g>
      )}
      {f > pt - 10 && <Asteroid x={ax} y={ay} r={70} f={f} rot={22} />}
      {f > pt + 12 && <Txt x={1420} y={300} s={120} fill="#ffd23a" line={INK}>!</Txt>}
    </Stage>
  );
};

const Tunnel: React.FC<{f: number}> = ({f}) => (
  <g>
    <rect width={W} height={H} fill="#1a0f3a" />
    {Array.from({length: 9}).map((_, i) => {
      const t = ((f * 0.012 + i / 9) % 1);
      const r = 60 + t * t * 1500;
      return <ellipse key={i} cx={960} cy={560} rx={r} ry={r * 0.6} fill="none" stroke={['#7dffe6', '#ffd23a', '#ff7ad9', '#7aa8ff'][i % 4]} strokeWidth={6 + t * 40} opacity={0.15 + 0.5 * (1 - t)} />;
    })}
    {Array.from({length: 40}).map((_, i) => {
      const a = random(`ta${i}`) * Math.PI * 2, t = ((f * 0.02 + random(`tt${i}`)) % 1);
      const r = 80 + t * t * 1100;
      return <line key={`l${i}`} x1={960 + Math.cos(a) * r} y1={560 + Math.sin(a) * r * 0.6} x2={960 + Math.cos(a) * (r + 40 + t * 120)} y2={560 + Math.sin(a) * (r + 40 + t * 120) * 0.6} stroke="#fff" strokeWidth={3 + t * 5} opacity={0.6 * t} />;
    })}
  </g>
);
const YEARS = ['Saal 2026', '1,000 Saal Pehle', '10 Lakh Saal Pehle', '1 Crore Saal Pehle', 'Karodon Saal Pehle'];
export const DinoPeelu: V = ({f, dur}) => {
  const k = Math.min(0.999, f / Math.max(1, dur * 0.85));
  return (
    <Stage>
      <Tunnel f={f} />
      <PeeluTM x={960} y={600} s={0.95} f={f} warp={1} tilt={Math.sin(f * 0.12) * 4} />
      <InfoPill x={960} y={930} text={YEARS[Math.floor(Math.pow(k, 1.4) * YEARS.length)]} size={50} />
    </Stage>
  );
};

const RouteIcon: React.FC<{i: number; f: number}> = ({i, f}) => {
  if (i === 0) return <Theropod x={-10} y={56} s={0.17} f={f} kind="early" />;
  if (i === 1) return <Sauropod x={20} y={70} s={0.13} f={f} head={[560, -880]} />;
  if (i === 2) return <Theropod x={-30} y={60} s={0.17} f={f} jaw={0.3} />;
  if (i === 3) return <path d={INDIA} transform="scale(0.55)" fill="#ff9a3c" stroke={INK} strokeWidth={10} />;
  return (
    <g>
      <circle r={78} fill="#2f8fe0" stroke={INK} strokeWidth={6} />
      <path d={blob('w1', 34)} transform="translate(-24 -16)" fill="#4cb85c" />
      <path d={blob('w2', 26)} transform="translate(30 26)" fill="#4cb85c" />
    </g>
  );
};
export const DinoRoute: V = ({f, dur, fps, sc}) => {
  const xs = [250, 600, 960, 1320, 1670], ys = [640, 480, 640, 480, 640];
  const raw = [at(sc, 'पहले'), at(sc, 'लंबी'), at(sc, 'टी-रेक्स'), at(sc, 'भारत'), at(sc, 'आज')];
  const hits = raw.map((h, i) => wf(h, 0.25 + i * 0.15, dur));
  const names = ['Pehle Dinosaur', 'Lambi Gardan', 'T-Rex', 'Bharat', 'Aaj Ki Duniya'];
  const lastOn = hits.filter(h => f >= h).length;
  const pk = Math.max(0, lastOn - 1) + (lastOn ? k01(f, hits[Math.max(0, lastOn - 1)], hits[Math.max(0, lastOn - 1)] + 12) : 0) * 0;
  const px = lastOn ? xs[Math.max(0, lastOn - 1)] : 100, py = lastOn ? ys[Math.max(0, lastOn - 1)] - 170 : 560;
  return (
    <Stage>
      <Paper c1="#c8f0ff" c2="#ffe9b0" />
      <path d={`M100,700 C${xs.map((x, i) => `${x - 120},${ys[i] + 60} ${x},${ys[i]}`).join(' S')}`} stroke="#c9a45a" strokeWidth={60} fill="none" strokeLinecap="round" />
      <path d={`M100,700 C${xs.map((x, i) => `${x - 120},${ys[i] + 60} ${x},${ys[i]}`).join(' S')}`} stroke="#fff6dc" strokeWidth={8} strokeDasharray="30 30" fill="none" />
      {xs.map((x, i) => {
        const k = pop(f, hits[i], fps);
        return (
          <g key={i} transform={`translate(${x} ${ys[i]}) scale(${k})`}>
            <circle r={112} fill="#fff" stroke={INK} strokeWidth={8} />
            <circle r={112} fill="none" stroke="#ffd23a" strokeWidth={6} opacity={0.8} />
            <RouteIcon i={i} f={f} />
            <InfoPill x={0} y={170} text={names[i]} size={34} />
          </g>
        );
      })}
      <PeeluTM x={px} y={py} s={0.28} f={f} />
      {pk < 0 && null}
    </Stage>
  );
};

// =================== PEHLE DINOSAUR ===================
const CONT: {seed: string; r: number; a: P; b: P; c: string}[] = [
  {seed: 'na', r: 90, a: [-170, -150], b: [-70, -80], c: '#4cb85c'},
  {seed: 'sa', r: 75, a: [-120, 120], b: [-50, 60], c: '#5cc46a'},
  {seed: 'af', r: 95, a: [60, 40], b: [30, 20], c: '#6ac85a'},
  {seed: 'eu', r: 110, a: [110, -150], b: [60, -90], c: '#4cb85c'},
  {seed: 'in', r: 45, a: [180, 60], b: [90, 40], c: '#8ad06a'},
  {seed: 'au', r: 55, a: [200, 170], b: [60, 110], c: '#5cc46a'},
];
export const DinoClock: V = ({f, dur, fps, sc}) => {
  const tk = wf(at(sc, 'तेईस'), 0.3, dur);
  const md = wf(at(sc, 'महाद्वीप'), 0.6, dur);
  const spin = f < tk ? f * 30 : tk * 30 + (1 - Math.exp(-(f - tk) / 12)) * 200;
  const jk = k01(f, md, md + 40);
  return (
    <Stage>
      <SkyGrad top="#0d1a46" bot="#26306a" />
      {Array.from({length: 60}).map((_, i) => <circle key={i} cx={random(`cs${i}`) * W} cy={random(`csy${i}`) * H} r={1 + random(`csr${i}`) * 2.4} fill="#fff" opacity={0.6} />)}
      <g transform="translate(500 500)">
        <circle r={270} fill="#ffd23a" opacity={0.15} />
        <circle r={240} fill="#fffaf0" stroke={INK} strokeWidth={12} />
        <circle r={210} fill="none" stroke="#ffd23a" strokeWidth={6} />
        {Array.from({length: 12}).map((_, i) => { const a = (i * Math.PI) / 6; return <line key={i} x1={Math.cos(a) * 180} y1={Math.sin(a) * 180} x2={Math.cos(a) * 205} y2={Math.sin(a) * 205} stroke={INK} strokeWidth={i % 3 ? 6 : 12} strokeLinecap="round" />; })}
        <g transform={`rotate(${-spin})`}><line x1={0} y1={0} x2={0} y2={-170} stroke="#e8322f" strokeWidth={12} strokeLinecap="round" /></g>
        <g transform={`rotate(${-spin / 12})`}><line x1={0} y1={0} x2={0} y2={-110} stroke={INK} strokeWidth={18} strokeLinecap="round" /></g>
        <circle r={18} fill={INK} />
      </g>
      <Txt x={500} y={880} s={84} fill="#ffd23a" line={INK}>{f > tk ? '-23 Crore' : ''}</Txt>
      <g transform="translate(1260 500)">
        <circle r={300} fill="#7fd0ff" opacity={0.15} />
        <circle r={280} fill="#2f8fe0" stroke={INK} strokeWidth={10} />
        <Clip circle={[0, 0, 276]}>
          {CONT.map((c, i) => <path key={i} d={blob(c.seed, c.r)} transform={`translate(${lerp(c.a[0], c.b[0], jk)} ${lerp(c.a[1], c.b[1], jk)})`} fill={c.c} stroke={INK} strokeWidth={6} />)}
        </Clip>
        <path d="M-200,-150 C-160,-220 -80,-260 0,-266" stroke="#fff" strokeWidth={14} fill="none" opacity={0.25} strokeLinecap="round" />
        {jk > 0.9 && <InfoPill x={0} y={350} text="Pangaea" size={44} />}
      </g>
    </Stage>
  );
};

export const DinoFirst: V = ({f, dur, fps, sc}) => {
  const no = wf(at(sc, 'नहीं'), 0.55, dur);
  const dog = wf(at(sc, 'कुत्ते'), 0.72, dur);
  const dx = lerp(1700, 1220, k01(f, dog, dog + 24));
  return (
    <Stage>
      <Prehist f={f} tone="triassic" />
      <Think x={480} y={320} w={420} h={280} k={f < no + 24 ? pop(f, 6, fps) * (f > no + 14 ? 1 - (f - no - 14) / 10 : 1) : 0} tail={[1, 1]}>
        <Theropod x={-40} y={110} s={0.3} f={f} jaw={0.5} mood="angry" />
        <Cross x={0} y={0} k={pop(f, no, fps)} />
      </Think>
      <Theropod x={760} y={900} s={0.62} f={f} kind="early" look={f > dog ? [0.7, 0.3] : [0.3, 0]} mood="soft" />
      {f > dog && <DogSide x={dx} y={900} s={1.05} f={f} flip />}
      {f > dog + 20 && <Txt x={995} y={560} s={100} fill="#ffd23a" line={INK}>=</Txt>}
    </Stage>
  );
};

const FrontLizard: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`} strokeLinecap="round" strokeLinejoin="round">
    {[-1, 1].map(d => <path key={d} d={`M${d * 110},20 L${d * 230},-30 L${d * 260},140`} stroke={INK} strokeWidth={54} fill="none" />)}
    {[-1, 1].map(d => <path key={`c${d}`} d={`M${d * 110},20 L${d * 230},-30 L${d * 260},140`} stroke="#6ab84a" strokeWidth={36} fill="none" />)}
    <ellipse rx={160} ry={86} fill="#7cc85a" stroke={INK} strokeWidth={9} />
    <circle cx={0} cy={-40} r={78} fill="#7cc85a" stroke={INK} strokeWidth={9} />
    {[-1, 1].map(d => <g key={`e${d}`}><circle cx={d * 30} cy={-56} r={18} fill="#fff" stroke={INK} strokeWidth={5} /><circle cx={d * 30} cy={-54} r={8} fill={INK} /></g>)}
    <path d="M-30,-6 Q0,8 30,-6" stroke={INK} strokeWidth={6} fill="none" />
  </g>
);
const FrontDino: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`} strokeLinecap="round" strokeLinejoin="round">
    {[-1, 1].map(d => <rect key={d} x={d * 62 - 34} y={40} width={68} height={250} rx={30} fill="#d1a24a" stroke={INK} strokeWidth={9} />)}
    <ellipse rx={130} ry={120} fill="#d1a24a" stroke={INK} strokeWidth={9} />
    <circle cx={0} cy={-160} r={80} fill="#d1a24a" stroke={INK} strokeWidth={9} />
    {[-1, 1].map(d => <g key={`e${d}`}><circle cx={d * 30} cy={-176} r={18} fill="#fff" stroke={INK} strokeWidth={5} /><circle cx={d * 30} cy={-174} r={8} fill={INK} /></g>)}
    <path d="M-34,-124 Q0,-106 34,-124" stroke={INK} strokeWidth={6} fill="none" />
    <ellipse cx={0} cy={30} rx={80} ry={60} fill="#f4e2a8" />
  </g>
);
export const DinoLegs: V = ({f, dur, fps, sc}) => {
  const fast = wf(at(sc, 'तेज़'), 0.75, dur);
  if (f >= fast) {
    const x = lerp(-300, 2200, (f - fast) / Math.max(1, dur - fast));
    return (
      <Stage>
        <Prehist f={f} tone="triassic" />
        {Array.from({length: 8}).map((_, i) => <path key={i} d={`M${x - 360 - i * 30},${640 + i * 30} h${-180 - i * 20}`} stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.7} />)}
        <Theropod x={x} y={900} s={0.6} f={f * 1.6} kind="early" walk={1.3} mood="sly" tilt={8} />
        <Dust x={x - 300} y={900} k={((f - fast) % 20) / 20} s={0.6} />
      </Stage>
    );
  }
  return (
    <Stage>
      <rect width={960} height={H} fill="#c8ecff" />
      <rect x={960} width={960} height={H} fill="#ffe9b0" />
      <path d="M960,0 V1080" stroke={INK} strokeWidth={8} />
      <FrontLizard x={480} y={620} />
      <FrontDino x={1300} y={470} />
      <path d="M180,800 H780" stroke="#8a6a3a" strokeWidth={10} />
      <path d="M1100,800 H1500" stroke="#8a6a3a" strokeWidth={10} />
      <Arrow a={[320, 520]} b={[200, 560]} c="#ff7a5a" w={10} k={k01(f, 10, 30)} />
      <Arrow a={[640, 520]} b={[760, 560]} c="#ff7a5a" w={10} k={k01(f, 10, 30)} />
      <Txt x={480} y={900} s={64} fill="#fff" line={INK}>Chhipkali</Txt>
      <Txt x={1300} y={900} s={64} fill="#fff" line={INK}>Dinosaur</Txt>
      <Tick x={1560} y={380} k={pop(f, Math.round(dur * 0.35), fps)} />
    </Stage>
  );
};

export const DinoLizard: V = ({f, dur, fps, sc}) => {
  const no = wf(at(sc, 'नहीं'), 0.8, dur);
  const nk = pop(f, no, fps);
  return (
    <Stage>
      <Prehist f={f} tone="triassic" volcano={false} />
      <Lizard x={560} y={900} s={0.95} f={f} />
      <Theropod x={1300} y={900} s={0.6} f={f} kind="early" flip look={[0.5, 0.2]} mood={f > no ? 'sly' : 'soft'} />
      <InfoPill x={560} y={640} text="Chhipkali" size={44} />
      <InfoPill x={1300} y={420} text="Dinosaur" size={44} />
      <g transform="translate(930 600)">
        <rect x={-70} y={-40} width={140} height={22} rx={8} fill="#fff" stroke={INK} strokeWidth={6} />
        <rect x={-70} y={18} width={140} height={22} rx={8} fill="#fff" stroke={INK} strokeWidth={6} />
        {f > no && <path d={`M${-50 * nk},${80 * nk} L${50 * nk},${-80 * nk}`} stroke="#e8322f" strokeWidth={22} strokeLinecap="round" />}
        {f <= no && <Txt x={0} y={-80} s={90} fill="#ffd23a" line={INK}>?</Txt>}
      </g>
    </Stage>
  );
};

export const DinoPtero: V = ({f, dur, fps, sc}) => {
  const no = wf(at(sc, 'नहीं'), 0.55, dur);
  const cb = wf(at(sc, 'चचेरे'), 0.8, dur);
  return (
    <Stage>
      <Prehist f={f} tone="jurassic" gy={960} />
      <Ptero x={300 + f * 1.2} y={260} s={0.45} f={f} phase={1} />
      <Ptero x={1500 - f * 0.8} y={330} s={0.4} f={f} phase={2.2} flip />
      <Ptero x={880} y={480} s={0.95} f={f} />
      <InfoPill x={900} y={260} text="Dinosaur?" size={46} />
      <Cross x={1110} y={250} s={0.7} k={pop(f, no, fps)} />
      {f > cb && <Theropod x={460} y={980} s={0.42} f={f} kind="early" look={[0.6, -0.8]} head={-20} />}
      {f > cb && <g transform={`translate(560 640) scale(${pop(f, cb, fps)})`}><InfoPill x={0} y={0} text="Chachere Bhai!" size={46} /></g>}
    </Stage>
  );
};

// =================== LAMBI GARDAN ===================
export const DinoDham: V = ({f, dur, fps, sc}) => {
  // stomp frames = the topic's measured stone sfx times (whisper squeezed the 3 words), else the spoken words
  const st = (sc.sfx || []).filter(x => x[1] === 'stone').map(x => Math.round(x[0] * fps));
  const hits = st.length === 3 ? st : [at(sc, 'धम', 1), at(sc, 'धम', 2), at(sc, 'धम', 3)].map((h, i) => wf(h, 0.62 + i * 0.12, dur));
  const xs = [1260, 1440, 1320];
  let cur = -1;
  hits.forEach((h, i) => { if (f >= h - 6) cur = i; });
  const sh = hits.reduce((a, h) => a + shake(f, h, 18, 14), 0);
  const leg = (i: number) => {
    const h = hits[i];
    const t = f - (h - 6);
    const y = t < 6 ? lerp(-900, 0, t / 6) : t < 30 ? 0 : lerp(0, -900, Math.min(1, (t - 30) / 10));
    return (
      <g transform={`translate(${xs[i]} ${980 + y})`}>
        <path d="M-120,-1100 L-112,-20 Q0,14 112,-20 L120,-1100 Z" fill="#6fae9c" stroke={INK} strokeWidth={10} />
        {[-60, 0, 60].map(tx => <ellipse key={tx} cx={tx} cy={-10} rx={24} ry={14} fill="#f6f0d6" stroke={INK} strokeWidth={4} />)}
      </g>
    );
  };
  return (
    <Stage>
      <g transform={`translate(${sh * 0.6} ${Math.abs(sh)})`}>
        <Prehist f={f} tone="jurassic" gy={900} />
        <ellipse cx={860} cy={990} rx={200} ry={40} fill="#5ab0e0" stroke={INK} strokeWidth={6} />
        {hits.map((h, i) => f > h ? [0, 1, 2].map(j => { const t = (f - h - j * 5) / 30; return t > 0 && t < 1 ? <ellipse key={`${i}${j}`} cx={860} cy={990} rx={40 + t * 170} ry={8 + t * 34} fill="none" stroke="#fff" strokeWidth={5} opacity={1 - t} /> : null; }) : null)}
        <PeeluTM x={520} y={760} s={0.55} f={f} tilt={sh * 0.5} />
        {cur >= 0 && leg(cur)}
        {hits.map((h, i) => <Dust key={i} x={xs[i]} y={980} k={(f - h) / 24} s={1.2} />)}
        {f > hits[0] && <Txt x={760} y={420} s={110} fill="#ffd23a" line={INK}>{f > hits[2] ? 'DHAM!' : f > hits[1] ? 'DHAM!' : 'DHAM!'}</Txt>}
      </g>
    </Stage>
  );
};

export const DinoGiant: V = ({f, dur, fps, sc}) => {
  const b = wf(at(sc, 'बारह'), 0.65, dur);
  return (
    <Stage>
      <Prehist f={f} tone="jurassic" gy={900} volcano={false} />
      <Sauropod x={1060} y={890} s={0.68} f={f} walk={0.4} />
      {Array.from({length: 12}).map((_, i) => {
        const k = pop(f, b + i * 3, fps);
        return k > 0 ? <g key={i} transform={`translate(${200 + (i % 6) * 125 + (i >= 6 ? 60 : 0)} ${i >= 6 ? 1060 : 975}) scale(${k})`}><ElephantSide x={0} y={0} s={0.22} f={f} /></g> : null;
      })}
      {f > b && <g transform={`translate(400 330) scale(${pop(f, b + 30, fps)})`}><InfoPill x={0} y={0} text="= 12 Haathi" size={56} /></g>}
    </Stage>
  );
};

export const DinoBus: V = ({f, dur, fps, sc}) => {
  const t = wf(at(sc, 'तीन'), 0.45, dur);
  return (
    <Stage>
      <Prehist f={f} tone="jurassic" gy={880} volcano={false} />
      <Sauropod x={1000} y={830} s={0.6} f={f} head={[620, -900]} />
      {[470, 820, 1170].map((x, i) => {
        const k = pop(f, t + i * 8, fps);
        return k > 0 ? (
          <g key={i} transform={`translate(${x} 960) scale(${k})`}>
            <CartoonBus x={0} y={0} s={1.05} c={['#ff5b4d', '#ffb21a', '#3f9bff'][i]} />
            <Txt x={0} y={-110} s={60} fill="#fff" line={INK}>{String(i + 1)}</Txt>
          </g>
        ) : null;
      })}
    </Stage>
  );
};

export const DinoGulp: V = ({f, dur, fps, sc}) => {
  const n = wf(at(sc, 'निगल'), 0.7, dur);
  const gulp = f > n ? Math.min(1.01, (f - n) / 40) : -1;
  const chew = f < n ? Math.abs(Math.sin(f * 0.3)) : 0;
  return (
    <Stage>
      <Prehist f={f} tone="jurassic" gy={900} volcano={false} plants={false} />
      <Conifer x={1380} y={920} s={1.25} c="#2f7a3a" />
      <Sauropod x={640} y={900} s={0.62} f={f} head={[1010, -1150]} chew={chew} gulp={gulp} />
      {Array.from({length: 6}).map((_, i) => { const t = ((f * 0.01 + i / 6) % 1); return <ellipse key={i} cx={1260 + Math.sin(t * 8 + i) * 60} cy={220 + t * 700} rx={16} ry={8} fill="#4fae55" stroke={INK} strokeWidth={3} transform={`rotate(${t * 400} ${1260 + Math.sin(t * 8 + i) * 60} ${220 + t * 700})`} />; })}
      {f > n && f < n + 40 && <Txt x={500} y={360} s={90} fill="#ffd23a" line={INK}>GULP!</Txt>}
    </Stage>
  );
};

export const DinoStego: V = ({f, dur, fps, sc}) => {
  const b = wf(at(sc, 'सुनिए'), 0.45, dur);
  if (f < b) {
    return (
      <Stage>
        <Prehist f={f} tone="jurassic" />
        <Stego x={1120} y={930} s={0.78} f={f} walk={0.6} />
        <PeeluTM x={330} y={720} s={0.42} f={f} />
      </Stage>
    );
  }
  const k1 = k01(f, b + 10, b + 40);
  const h2 = wf(at(sc, 'हमारे'), 0.8, dur);
  const k2 = k01(f, h2, h2 + 30);
  return (
    <Stage>
      <Paper />
      <path d="M200,560 H1700" stroke="#c9a45a" strokeWidth={14} strokeLinecap="round" />
      <rect x={250} y={540} width={750 * k1} height={40} rx={20} fill="#f08a3a" stroke={INK} strokeWidth={6} />
      <rect x={1000} y={540} width={620 * k2} height={40} rx={20} fill="#5ac46a" stroke={INK} strokeWidth={6} />
      {k1 > 0.6 && <Txt x={625} y={680} s={56} fill="#f08a3a" line={INK}>8 Crore Saal</Txt>}
      {k2 > 0.6 && <Txt x={1310} y={680} s={56} fill="#3fae55" line={INK}>6.6 Crore Saal</Txt>}
      <g transform={`translate(250 510) scale(${pop(f, b, fps)})`}><Stego x={0} y={0} s={0.24} f={f} /></g>
      <g transform={`translate(1000 510) scale(${pop(f, b + 8, fps)})`}><Theropod x={0} y={0} s={0.24} f={f} jaw={0.2} /></g>
      <g transform={`translate(1640 510) scale(${pop(f, h2, fps)})`}><Human x={0} y={0} s={0.22} f={f} kind="boy" mood="happy" /></g>
      <Txt x={250} y={300} s={44} fill="#fff" line={INK}>Stegosaurus</Txt>
      <Txt x={1000} y={300} s={44} fill="#fff" line={INK}>T-Rex</Txt>
      {f > h2 && <Txt x={1640} y={300} s={44} fill="#fff" line={INK}>Hum</Txt>}
    </Stage>
  );
};

// =================== T-REX ===================
export const DinoTrex: V = ({f, dur, fps, sc}) => {
  const s7 = wf(at(sc, 'सात'), 0.2, dur);
  const tr = wf(at(sc, 'टी-रेक्स'), 0.65, dur);
  const roar = f > tr ? 0.55 + 0.35 * Math.sin((f - tr) * 0.25) : 0.12;
  return (
    <Stage>
      <Prehist f={f} tone="day" />
      <PeeluTM x={430} y={770} s={0.48} f={f} tilt={f > tr ? -8 + Math.sin(f * 0.8) * 3 : 0} />
      <Theropod x={1320} y={960} s={1.0} f={f} flip jaw={roar} mood="angry" look={[0.6, 0.3]} />
      {f > tr && [0, 1, 2].map(i => { const t = ((f - tr) * 0.04 + i / 3) % 1; return <path key={i} d={`M${760 - t * 260},${420 - t * 120} Q${700 - t * 300},${520} ${760 - t * 260},${620 + t * 120}`} stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" opacity={1 - t} />; })}
      <g transform={`translate(440 310) scale(${pop(f, s7, fps)})`}><InfoPill x={0} y={0} text="7 Crore Saal Pehle" size={48} /></g>
    </Stage>
  );
};

export const DinoTeeth: V = ({f, dur, fps, sc}) => {
  const kb = wf(at(sc, 'काटने'), 0.5, dur);
  const two = f >= kb;
  const k1 = k01(f, kb + 8, kb + 30), k2 = k01(f, kb + 20, kb + 60);
  return (
    <Stage>
      <SkyGrad top="#59c2ff" bot="#dff6ff" />
      <path d="M-20,900 C500,860 1200,920 1940,880 L1940,1100 L-20,1100 Z" fill="#8ab04a" />
      <Theropod x={-50} y={1594} s={2.2} f={f} jaw={two ? 0.3 + 0.25 * Math.abs(Math.sin(f * 0.12)) : 0.55} mood="angry" look={[0.6, 0.1]} />
      {!two && (
        <g>
          <circle cx={770} cy={612} r={56} fill="none" stroke="#ffd23a" strokeWidth={10} />
          <Arrow a={[1000, 640]} b={[850, 625]} w={12} k={k01(f, 10, 25)} />
          <g transform={`scale(1) translate(0 0)`}><Banana x={1240} y={630} s={pop(f, Math.round(dur * 0.2), fps) * 1.2} rot={-10} /></g>
        </g>
      )}
      {two && (
        <g>
          <Txt x={1120} y={330} s={44} fill="#fff" line={INK}>Magarmachh</Txt>
          <rect x={1250} y={360} width={64 * k1} height={56} rx={28} fill="#4f8a3a" stroke={INK} strokeWidth={6} />
          {k1 > 0.8 && <Txt x={1360} y={404} s={44} fill="#ffd23a" line={INK}>1x</Txt>}
          <Txt x={1080} y={510} s={44} fill="#fff" line={INK}>T-Rex</Txt>
          <rect x={1120} y={540} width={640 * k2} height={56} rx={28} fill="#e8322f" stroke={INK} strokeWidth={6} />
          {k2 > 0.9 && <Txt x={1660} y={520} s={56} fill="#ffd23a" line={INK}>10x</Txt>}
        </g>
      )}
    </Stage>
  );
};

export const DinoArms: V = ({f, dur, fps, sc}) => {
  const mk = wf(at(sc, 'मुँह'), 0.65, dur);
  const arm = -28 + 26 * Math.sin(f * 0.18);
  const fx = 1475 + Math.cos(f * 0.2) * 50, fy = 420 + Math.sin(f * 0.33) * 30;
  return (
    <Stage>
      <Prehist f={f} tone="day" volcano={false} />
      <Theropod x={880} y={990} s={1.15} f={f} head={18} arm={arm} look={[0.2, 0.9]} mood="angry" />
      <g transform={`translate(${fx} ${fy})`}>
        <ellipse cx={-6} cy={-10} rx={14} ry={9} fill="#dff" opacity={0.8} transform={`rotate(${Math.sin(f * 2) * 30})`} />
        <circle r={12} fill={INK} />
      </g>
      {[0, 1].map(i => <path key={i} d={`M${1150 + i * 40},${330 + ((f * 2 + i * 20) % 40)} q-10,20 0,28 q10,-8 0,-28`} fill="#7ad0ff" stroke={INK} strokeWidth={4} />)}
      {f > mk && <g transform={`translate(1330 270) scale(${pop(f, mk, fps)})`}><Txt x={0} y={0} s={100} fill="#ffd23a" line={INK}>?!</Txt></g>}
      {f > mk && <path d="M1110,640 C1180,600 1240,560 1300,520" stroke="#fff" strokeWidth={8} strokeDasharray="10 16" fill="none" />}
    </Stage>
  );
};

export const DinoRoar: V = ({f, dur, fps, sc}) => {
  const g = wf(at(sc, 'गुटर'), 0.62, dur);
  const no = wf(at(sc, 'नहीं'), 0.3, dur);
  if (f < g) {
    return (
      <Stage>
        <Prehist f={f} tone="dusk" />
        <Theropod x={780} y={990} s={1.1} f={f} jaw={0.75 + 0.15 * Math.sin(f * 0.3)} mood="angry" />
        {[0, 1, 2].map(i => { const t = (f * 0.04 + i / 3) % 1; return <path key={i} d={`M${1310 + t * 260},${420 - t * 120} Q${1370 + t * 300},${520} ${1310 + t * 260},${620 + t * 120}`} stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" opacity={1 - t} />; })}
        <g transform="translate(340 300)">
          <rect x={-120} y={-60} width={240} height={150} rx={12} fill="#2a2433" stroke={INK} strokeWidth={6} />
          <path d="M-120,-60 L-90,-120 L130,-120 L120,-60 Z" fill="#fff" stroke={INK} strokeWidth={6} />
          {[-60, 0, 60].map(x => <path key={x} d={`M${x - 20},-118 L${x + 10},-62`} stroke={INK} strokeWidth={14} />)}
          <Txt x={0} y={40} s={50} fill="#fff">Filmi</Txt>
        </g>
        <Txt x={1500} y={330} s={90} fill="#ff7a5a" line={INK}>ROAR?</Txt>
        <Cross x={1500} y={460} s={0.9} k={pop(f, no, fps)} />
      </Stage>
    );
  }
  const puff = 0.55 + 0.45 * Math.abs(Math.sin((f - g) * 0.12));
  return (
    <Stage>
      <Prehist f={f} tone="dusk" />
      <Theropod x={780} y={990} s={1.1} f={f} jaw={0} puff={puff} mood="soft" look={[0.3, 0.2]} />
      <g transform="translate(1260 990)">
        <path d="M-150,0 C-140,-110 140,-120 160,0 Z" fill="#8a7a6a" stroke={INK} strokeWidth={8} />
        <Pigeon x={0} y={-90} s={1.2} f={f} puff={puff} />
      </g>
      <g transform={`translate(560 260) scale(${pop(f, g, fps)})`}>
        <ellipse rx={260} ry={90} fill="#fff" stroke={INK} strokeWidth={8} />
        <path d="M120,70 L190,150 L60,80 Z" fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <Txt x={0} y={24} s={64} fill="#7a4ad0">Gutar-Goon...</Txt>
      </g>
    </Stage>
  );
};

export const DinoRaptor: V = ({f, dur, fps, sc}) => {
  const a = wf(at(sc, 'असल'), 0.42, dur);
  if (f < a + 18) {
    return (
      <Stage>
        <SkyGrad top="#7a3a6a" bot="#e0705a" />
        {Array.from({length: 5}).map((_, i) => <polygon key={i} points={`960,1100 ${300 + i * 330},-20 ${360 + i * 330},-20`} fill="#fff" opacity={0.05} />)}
        <Shadow op={1} c={[0.06, 0.03, 0.08]}><Theropod x={900} y={1000} s={1.05} f={f} kind="early" jaw={0.6} mood="angry" /></Shadow>
        <circle cx={900 + 250 * 1.05 * 1 + 70 * 0.62 * 1.05} cy={1000 - 470 * 1.05 - 66 * 0.62 * 1.05} r={14} fill="#ff3a3a" />
        <Txt x={480} y={300} s={70} fill="#fff" line={INK}>Filmi Raptor</Txt>
        <Cross x={960} y={560} s={1.4} k={pop(f, a, fps)} />
      </Stage>
    );
  }
  return (
    <Stage>
      <Prehist f={f} tone="day" volcano={false} />
      <Theropod x={720} y={920} s={0.56} f={f} kind="raptor" look={[0.6, 0]} mood="sly" />
      <Turkey x={1250} y={920} s={1.3} />
      <InfoPill x={760} y={420} text="Asli Raptor" size={46} />
      <InfoPill x={1250} y={460} text="Turkey" size={46} />
      <Txt x={1000} y={760} s={110} fill="#ffd23a" line={INK}>=</Txt>
    </Stage>
  );
};

export const DinoTri: V = ({f, dur, fps, sc}) => {
  const so = wf(at(sc, 'सोच'), 0.8, dur);
  return (
    <Stage>
      <Prehist f={f} tone="day" />
      <Trike x={470} y={960} s={0.82} f={f} mood="angry" />
      <Theropod x={1420} y={960} s={0.8} f={f} flip jaw={0.15} look={[0.6, 0.3]} mood={f > so ? 'scared' : 'sly'} />
      <Think x={1420} y={240} w={220} h={160} k={pop(f, so, fps)} tail={[-1, 1]}>
        <Txt x={0} y={36} s={110} fill="#e8322f">?</Txt>
      </Think>
    </Stage>
  );
};

// =================== BHARAT ===================
const SeaBg: React.FC<{f: number}> = ({f}) => (
  <g>
    <SkyGrad top="#2f8fe0" bot="#1a6ab8" />
    {Array.from({length: 14}).map((_, i) => <path key={i} d={`M${random(`wx${i}`) * W},${random(`wy${i}`) * H} q30,-14 60,0 q30,14 60,0`} stroke="#7fc8ff" strokeWidth={6} fill="none" opacity={0.6} transform={`translate(${Math.sin(f * 0.03 + i) * 10} 0)`} />)}
  </g>
);
export const DinoIndia: V = ({f, dur, fps, sc}) => {
  const b = wf(at(sc, 'भारत'), 0.7, dur);
  return (
    <Stage>
      <SeaBg f={f} />
      <g transform="translate(900 590) scale(2.25)">
        <path d={INDIA} fill="#ff9a3c" stroke={INK} strokeWidth={4} />
        <path d={INDIA} fill="none" stroke="#ffd08a" strokeWidth={2} transform="scale(0.9)" />
      </g>
      <g transform={`translate(780 560) scale(${pop(f, b, fps)})`}><Theropod x={0} y={0} s={0.24} f={f} kind="raja" jaw={0.3} /></g>
      <g transform={`translate(990 620) scale(${pop(f, b + 8, fps)})`}><Sauropod x={0} y={0} s={0.17} f={f} head={[560, -880]} /></g>
      <g transform={`translate(900 840) scale(${pop(f, b + 16, fps)})`}><Nest x={0} y={0} s={0.3} n={5} /></g>
    </Stage>
  );
};

export const DinoDrift: V = ({f, dur}) => {
  const k = k01(f, dur * 0.1, dur * 0.95);
  const ix = lerp(900, 1010, k), iy = lerp(880, 470, k);
  return (
    <Stage>
      <SeaBg f={f} />
      <path d="M560,-20 C600,140 760,260 980,300 C1100,320 1180,280 1300,300 C1500,330 1700,280 1940,320 L1940,-20 Z" fill="#6ac85a" stroke={INK} strokeWidth={8} />
      <path d="M-20,180 C120,200 300,260 380,380 C440,480 420,640 360,760 C300,880 160,960 -20,980 Z" fill="#c9b45a" stroke={INK} strokeWidth={8} />
      <Txt x={1300} y={170} s={64} fill="#fff" line={INK}>Asia</Txt>
      <Txt x={170} y={600} s={60} fill="#fff" line={INK}>Africa</Txt>
      {[0, 1, 2].map(i => <path key={i} d={`M${ix - 80 + i * 80},${iy + 220 + i * 10} q-10,60 0,${120 + i * 20}`} stroke="#bfe8ff" strokeWidth={8} fill="none" opacity={0.7} strokeLinecap="round" />)}
      <g transform={`translate(${ix} ${iy}) scale(1.0)`}>
        <path d={INDIA} fill="#ff9a3c" stroke={INK} strokeWidth={8} />
        <Theropod x={-10} y={-20} s={0.09} f={f} kind="raja" />
      </g>
      <Arrow a={[ix + 200, iy + 60]} b={[ix + 200, iy - 120]} c="#ffd23a" w={14} />
      <InfoPill x={ix - 330} y={iy} text="Bharat" size={46} />
    </Stage>
  );
};

const River: React.FC<{y: number; f: number}> = ({y, f}) => (
  <g>
    <path d={`M-20,${y} C400,${y - 30} 1200,${y + 30} 1940,${y - 10} L1940,${y + 90} C1200,${y + 120} 400,${y + 60} -20,${y + 90} Z`} fill="#4aa8e0" stroke={INK} strokeWidth={6} />
    {Array.from({length: 8}).map((_, i) => <path key={i} d={`M${((i * 260 + f * 2) % 2100) - 100},${y + 40} q30,-10 60,0`} stroke="#bfe8ff" strokeWidth={6} fill="none" />)}
  </g>
);
export const DinoRaja: V = ({f, dur, fps, sc}) => {
  const nm = wf(at(sc, 'नर्मदा'), 0.15, dur);
  const sg = wf(at(sc, 'सींग'), 0.85, dur);
  return (
    <Stage>
      <Prehist f={f} tone="day" gy={820} />
      <River y={940} f={f} />
      <Theropod x={880} y={900} s={0.85} f={f} kind="raja" walk={0.5} mood="sly" look={[0.5, 0.1]} />
      {f > sg && <g><circle cx={1215} cy={383} r={64 * pop(f, sg, fps)} fill="none" stroke="#ffd23a" strokeWidth={12} /><Arrow a={[1420, 260]} b={[1280, 350]} k={k01(f, sg, sg + 12)} /></g>}
      <g transform={`translate(430 320) scale(${pop(f, nm, fps)})`}><InfoPill x={0} y={0} text="Narmada Ghaati" size={48} /></g>
    </Stage>
  );
};

export const DinoEggs: V = ({f, dur, fps, sc}) => {
  const hz = wf(at(sc, 'हज़ारों'), 0.55, dur);
  const pos: P[] = [[560, 760], [900, 720], [1240, 760], [420, 940], [780, 960], [1140, 960]];
  return (
    <Stage>
      <Prehist f={f} tone="triassic" gy={640} volcano={false} />
      <g transform="translate(270 640)">
        <rect x={-10} y={-10} width={20} height={200} fill="#8a5a3a" stroke={INK} strokeWidth={6} />
        <rect x={-150} y={-150} width={300} height={130} rx={14} fill="#fff6dc" stroke={INK} strokeWidth={8} />
        <Txt x={0} y={-95} s={44} fill="#c0612a">Raiyoli</Txt>
        <Txt x={0} y={-45} s={36} fill="#5a3a1a">Gujarat</Txt>
      </g>
      {pos.map(([x, y], i) => { const k = pop(f, 8 + i * 10, fps); return k > 0 ? <g key={i} transform={`translate(${x} ${y}) scale(${k * 0.5})`}><Nest x={0} y={0} n={6} seed={`e${i}`} /></g> : null; })}
      {f > hz && <g transform={`translate(1000 330) scale(${pop(f, hz, fps)})`}><InfoPill x={0} y={0} text="Hazaaron Ande!" size={56} /></g>}
    </Stage>
  );
};

export const DinoSnake: V = ({f, dur, fps, sc}) => {
  const sp = wf(at(sc, 'साँप'), 0.2, dur);
  const st = wf(at(sc, 'पत्थर'), 0.85, dur);
  const sk = k01(f, st, st + 30);
  const pts: P[] = [];
  for (let i = 0; i <= 34; i++) {
    const t = i / 34, a = 0.6 + t * Math.PI * 2.3, r = 210 - t * 50;
    pts.push([960 + Math.cos(a) * r, 690 + Math.sin(a) * r * 0.42]);
  }
  const [lx, ly] = pts[pts.length - 1];
  for (let i = 1; i <= 5; i++) { const t = i / 5; pts.push([lerp(lx, 1180, t), lerp(ly, 520, t * t) + Math.sin(f * 0.06) * 4 * t]); }
  const back = pts.filter(p => p[1] < 690), front = pts;
  return (
    <Stage>
      <StoneF k={sk}>
        <SkyGrad top="#e8b878" bot="#c8884a" />
        <path d="M-20,520 C400,480 1200,540 1940,500 L1940,1100 L-20,1100 Z" fill="#b07a44" />
        {Array.from({length: 20}).map((_, i) => <ellipse key={i} cx={random(`sn${i}`) * W} cy={560 + random(`sny${i}`) * 500} rx={30} ry={10} fill="#9a6a3a" />)}
        <Nest x={960} y={760} s={1.25} n={6} seed="snake" />
        <Egg x={960} y={640} r={78} />
        {back.length < 0 && null}
        <g opacity={k01(f, 0, 8)}><g transform="translate(0 0)"><SnakeLayer pts={front} f={f} /></g></g>
      </StoneF>
      {f > sp && <g transform={`translate(430 300) scale(${pop(f, sp, fps)})`}><InfoPill x={0} y={0} text="Sanajeh: 3.5 Meter" size={46} /></g>}
      {sk > 0.5 && <g transform={`translate(1460 330) scale(${pop(f, st + 10, fps)})`}><InfoPill x={0} y={0} text="Pathhar Ban Gaya!" size={46} /></g>}
    </Stage>
  );
};
const SnakeLayer: React.FC<{pts: P[]; f: number}> = ({pts, f}) => {
  const d = smooth(pts);
  const n = pts.length;
  const [hx, hy] = pts[n - 1], [px, py] = pts[n - 2];
  const a = (Math.atan2(hy - py, hx - px) * 180) / Math.PI;
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth={70} fill="none" />
      <path d={d} stroke="#8a7a3a" strokeWidth={54} fill="none" />
      <path d={d} stroke="#c8b45a" strokeWidth={18} fill="none" transform="translate(0 -10)" opacity={0.8} />
      {pts.filter((_, i) => i % 3 === 0).map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={12} ry={8} fill="#4a3a1a" />)}
      <g transform={`translate(${hx} ${hy}) rotate(${a})`}>
        <path d="M-30,-34 C20,-50 80,-36 96,-6 C100,10 80,30 40,34 C0,38 -30,30 -40,10 Z" fill="#8a7a3a" stroke={INK} strokeWidth={7} />
        <circle cx={40} cy={-14} r={11} fill="#ffe14a" stroke={INK} strokeWidth={4} />
        <circle cx={42} cy={-14} r={5} fill={INK} />
        <path d="M60,16 Q80,18 92,10" stroke={INK} strokeWidth={5} fill="none" />
        {(f % 70) < 14 && <path d="M96,4 l26,0 l10,-8 M122,4 l10,8" stroke="#e8324a" strokeWidth={5} fill="none" />}
      </g>
    </g>
  );
};

export const DinoLava: V = ({f, dur, fps, sc}) => {
  const m = wf(at(sc, 'महाराष्ट्र'), 0.55, dur);
  if (f < m) {
    return (
      <Stage>
        <Prehist f={f} tone="doom" volcano={false} plants={false} gy={880} />
        <Volcano x={460} y={860} s={1.0} f={f} c="#4a2a2a" />
        <Volcano x={1150} y={880} s={1.3} f={f + 40} c="#3a1e1e" />
        <Volcano x={1700} y={860} s={0.8} f={f + 80} c="#4a2a2a" />
        <path d="M1100,880 C1050,950 900,980 700,1080 L820,1080 C980,1000 1100,960 1180,890 Z" fill="#ff8a1a" stroke={INK} strokeWidth={6} />
      </Stage>
    );
  }
  return (
    <Stage>
      <SkyGrad top="#7cc8ff" bot="#e0f4ff" />
      {[[0, 520, 900, '#4a4450'], [700, 600, 900, '#3a3440'], [1200, 480, 760, '#4a4450']].map(([x, y, w, c], i) => (
        <g key={i}>
          {[0, 1, 2, 3].map(j => <path key={j} d={`M${(x as number) + j * 40},${(y as number) + j * 110} L${(x as number) + (w as number) - j * 40},${(y as number) + j * 110} L${(x as number) + (w as number) - j * 40 + 30},${(y as number) + j * 110 + 110} L${(x as number) + j * 40 - 30},${(y as number) + j * 110 + 110} Z`} fill={j % 2 ? shade(c as string, 1.15) : (c as string)} stroke={INK} strokeWidth={6} />)}
          <path d={`M${x},${y} L${(x as number) + (w as number)},${y} L${(x as number) + (w as number) - 10},${(y as number) + 24} L${(x as number) + 10},${(y as number) + 24} Z`} fill="#5ab04a" stroke={INK} strokeWidth={5} />
        </g>
      ))}
      <path d="M-20,960 C500,930 1300,980 1940,950 L1940,1100 L-20,1100 Z" fill="#7ab04a" />
      <g transform={`translate(700 300) scale(${pop(f, m, fps)})`}><InfoPill x={0} y={0} text="Maharashtra: Lava Ki Nishani" size={50} /></g>
    </Stage>
  );
};

// =================== AAKHRI DIN ===================
export const DinoSky: V = ({f, dur, fps, sc}) => {
  const ev = wf(at(sc, 'एवरेस्ट'), 0.85, dur);
  const k = f / Math.max(1, dur);
  return (
    <Stage>
      <Prehist f={f} tone="dusk" sunX={300} />
      <Asteroid x={lerp(1300, 1100, k)} y={lerp(160, 260, k)} r={lerp(36, 60, k)} f={f} rot={150} />
      <Sauropod x={1350} y={900} s={0.55} f={f} head={[440, -1000]} look={[-0.6, -0.8]} mood="scared" />
      <Theropod x={480} y={920} s={0.55} f={f} look={[0.8, -0.8]} head={-16} mood="scared" />
      {f > ev && (
        <g transform={`translate(480 380) scale(${pop(f, ev, fps)})`}>
          <rect x={-300} y={-190} width={600} height={360} rx={24} fill="#fff6dc" stroke={INK} strokeWidth={8} />
          <path d="M-260,140 L-130,-130 L-90,-70 L-60,-110 L60,140 Z" fill="#7a8aa0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M-160,-70 L-130,-130 L-90,-70 L-60,-110 L-40,-60 L-80,-40 L-110,-60 Z" fill="#fff" />
          <circle cx={170} cy={10} r={130} fill="#7a6a62" stroke={INK} strokeWidth={8} />
          <Txt x={-110} y={-140} s={36} fill={INK}>Everest</Txt>
          <Txt x={170} y={24} s={48} fill="#fff" line={INK}>10 KM</Txt>
        </g>
      )}
    </Stage>
  );
};

export const DinoImpact: V = ({f, dur, fps, sc}) => {
  const hit = wf(at(sc, 'गिरा'), 0.4, dur);
  const k = k01(f, 0, hit);
  const tgt: P = [960 - 10, 560 + 40];
  const ax = lerp(1750, tgt[0], k), ay = lerp(-80, tgt[1], k);
  const sh = shake(f, hit, 22, 24);
  const flash = f >= hit ? Math.max(0, 1 - (f - hit) / 14) : 0;
  return (
    <Stage>
      <g transform={`translate(${sh} ${sh * 0.5})`}>
        <SkyGrad top="#061331" bot="#0d2a5c" />
        {Array.from({length: 70}).map((_, i) => <circle key={i} cx={random(`ix${i}`) * W} cy={random(`iy${i}`) * H} r={1 + random(`ir${i}`) * 2.4} fill="#fff" opacity={0.6} />)}
        <g transform="translate(960 560)">
          <circle r={370} fill="#7fd0ff" opacity={0.15} />
          <circle r={340} fill="#1f7fd0" stroke={INK} strokeWidth={8} />
          <Clip circle={[0, 0, 336]}>
            <path d={NAM} fill="#5cb85c" stroke={INK} strokeWidth={6} transform="translate(-40 -40) scale(1.1)" />
            <path d={SAM} fill="#5cb85c" stroke={INK} strokeWidth={6} transform="translate(-40 -40) scale(1.1)" />
          </Clip>
        </g>
        {f < hit && <Asteroid x={ax} y={ay} r={40} f={f} rot={130} />}
        {f >= hit && [0, 1, 2].map(i => { const t = (f - hit - i * 6) / 40; return t > 0 && t < 1 ? <ellipse key={i} cx={tgt[0]} cy={tgt[1]} rx={30 + t * 380} ry={20 + t * 260} fill="none" stroke={['#fff', '#ffd23a', '#ff7a2a'][i]} strokeWidth={14 * (1 - t) + 4} opacity={1 - t} /> : null; })}
        {f >= hit && <circle cx={tgt[0]} cy={tgt[1]} r={40 + Math.min(60, (f - hit) * 3)} fill="#ffb21a" opacity={Math.max(0.3, 1 - (f - hit) / 60)} />}
        {f >= hit + 10 && <InfoPill x={tgt[0] + 280} y={tgt[1] + 230} text="Mexico" size={48} />}
      </g>
      {flash > 0 && <rect width={W} height={H} fill="#fff" opacity={flash} />}
    </Stage>
  );
};

export const DinoDark: V = ({f, dur, fps, sc}) => {
  const th = wf(at(sc, 'ठंड'), 0.75, dur);
  const tk = k01(f, th, th + 40);
  const shiver = f > th ? Math.sin(f * 2.4) * 4 : 0;
  return (
    <Stage>
      <Prehist f={f} tone="winter" volcano={false} plants={false} />
      <circle cx={1500} cy={200} r={70} fill="#e8e0c8" opacity={0.45} />
      {[[200, 880, 0.9], [620, 880, 0.7], [1650, 880, 0.8]].map(([x, y, s], i) => <g key={i} transform={`rotate(${8 + i * 4} ${x} ${y})`}><Cycad x={x} y={y} s={s} c="#8a7a40" f={0} /></g>)}
      <g transform={`translate(${shiver} 0)`}><Sauropod x={1050} y={900} s={0.55} f={f} head={[560, -760]} mood="scared" c="#7a9a90" /></g>
      {Array.from({length: 60}).map((_, i) => { const t = ((f * 0.006 + random(`sf${i}`)) % 1); return <circle key={i} cx={random(`sx${i}`) * W + Math.sin(f * 0.05 + i) * 20} cy={t * H} r={3 + random(`sr${i}`) * 4} fill="#fff" opacity={0.85} />; })}
      <rect width={W} height={H} fill="#6a6a6a" opacity={0.18} />
      <g transform="translate(300 460)">
        <rect x={-30} y={-220} width={60} height={360} rx={30} fill="#fff" stroke={INK} strokeWidth={8} />
        <rect x={-14} y={-200 + 300 * tk * 0.8} width={28} height={300 - 300 * tk * 0.8} rx={14} fill={tk > 0.5 ? '#3f9bff' : '#e8322f'} />
        <circle cx={0} cy={170} r={54} fill={tk > 0.5 ? '#3f9bff' : '#e8322f'} stroke={INK} strokeWidth={8} />
        {tk > 0.3 && <Arrow a={[90, -100]} b={[90, 100]} c="#3f9bff" w={14} k={tk} />}
      </g>
    </Stage>
  );
};

export const DinoGone: V = ({f, dur}) => {
  const k = f / Math.max(1, dur);
  const fade = (i: number) => 1 - k01(f, dur * (0.15 + i * 0.15), dur * (0.3 + i * 0.15));
  return (
    <Stage>
      <SkyGrad top="#2a1a3a" bot="#d9642a" />
      <circle cx={960} cy={lerp(700, 860, k)} r={140} fill="#ffb24a" opacity={0.9} />
      <path d="M-20,820 C400,760 900,800 1300,780 C1600,770 1800,800 1940,790 L1940,1100 L-20,1100 Z" fill="#1a1020" />
      <g opacity={fade(0)}><Shadow op={1} c={[0.1, 0.06, 0.12]}><Sauropod x={1380} y={800} s={0.42} f={0} head={[600, -900]} /></Shadow></g>
      <g opacity={fade(1)}><Shadow op={1} c={[0.1, 0.06, 0.12]}><Stego x={940} y={800} s={0.42} f={0} /></Shadow></g>
      <g opacity={fade(2)}><Shadow op={1} c={[0.1, 0.06, 0.12]}><Trike x={560} y={800} s={0.42} f={0} /></Shadow></g>
      <g opacity={fade(3)}><Shadow op={1} c={[0.1, 0.06, 0.12]}><Theropod x={260} y={800} s={0.5} f={0} /></Shadow></g>
    </Stage>
  );
};

const Easel: React.FC<{x: number; y: number; children: React.ReactNode; glow?: number}> = ({x, y, children, glow = 0}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-120,180 L-60,-160 M120,180 L60,-160 M0,180 L0,-160" stroke="#8a5a3a" strokeWidth={14} strokeLinecap="round" />
    {glow > 0 && <rect x={-200} y={-190} width={400} height={330} rx={26} fill="#ffd23a" opacity={0.5 * glow} />}
    <rect x={-180} y={-170} width={360} height={290} rx={18} fill="#fffaf0" stroke={INK} strokeWidth={8} />
    {children}
  </g>
);
export const DinoDebate: V = ({f, dur, fps, sc}) => {
  const d = wf(at(sc, 'दोनों'), 0.45, dur);
  const last = wf(at(sc, 'आखिरी'), 0.82, dur);
  return (
    <Stage>
      <rect width={W} height={H} fill="#f6e8c8" />
      <rect y={880} width={W} height={200} fill="#c8a878" />
      <path d="M0,880 H1920" stroke={INK} strokeWidth={6} />
      <Easel x={330} y={520} glow={f > last ? 1 : 0}><Asteroid x={20} y={-30} r={70} f={f} rot={150} /></Easel>
      <Easel x={1590} y={520}><Volcano x={0} y={100} s={0.5} f={f} /></Easel>
      <Human x={680} y={1000} s={0.55} f={f} kind="clerk" lh={[-300, -620]} lb={60} mood={f > d && f < last ? 'sly' : 'soft'} mouth="smile" look={[-0.6, 0]} />
      <Human x={1240} y={1000} s={0.55} f={f} kind="clerk" alt rh={[300, -620]} rb={-60} mood="soft" mouth={f > last ? 'flat' : 'smile'} look={[0.6, 0]} />
      {f > d && <g transform={`translate(960 330) scale(${pop(f, d, fps)})`}><InfoPill x={0} y={0} text="Ya Dono?" size={56} /></g>}
      <Tick x={500} y={300} k={pop(f, last, fps)} />
    </Stage>
  );
};

// =================== KAUN BACHA ===================
export const DinoSurvive: V = ({f, dur, fps, sc}) => {
  const hs = [wf(at(sc, 'मगरमच्छ'), 0.35, dur), wf(at(sc, 'कछुए'), 0.5, dur), wf(at(sc, 'चूहे'), 0.65, dur)];
  return (
    <Stage>
      <Prehist f={f} tone="day" volcano={false} />
      <path d="M-20,900 C200,880 500,920 700,910 L700,1100 L-20,1100 Z" fill="#4aa8e0" stroke={INK} strokeWidth={6} />
      <g transform={`translate(400 960) scale(${pop(f, hs[0], fps)})`}><Croc x={0} y={0} s={0.6} f={f} /></g>
      <g transform={`translate(980 940) scale(${pop(f, hs[1], fps)})`}><Turtle x={0} y={0} s={0.75} f={f} /></g>
      <ellipse cx={1330} cy={936} rx={90} ry={30} fill="#3a2a1a" />
      <g transform={`translate(1300 930) scale(${pop(f, hs[2], fps)})`}><Shrew x={0} y={0} s={1.0} f={f} /></g>
      {[['Magarmachh', 400, 700], ['Kachhua', 980, 700], ['Chhote Jeev', 1300, 720]].map(([t, x, y], i) => f > hs[i] ? <g key={i}><InfoPill x={x as number} y={y as number} text={t as string} size={40} /><Tick x={(x as number) + 10} y={(y as number) - 110} s={0.6} k={pop(f, hs[i] + 6, fps)} /></g> : null)}
    </Stage>
  );
};

export const DinoMammal: V = ({f, dur, fps, sc}) => {
  const b = wf(at(sc, 'बड़े'), 0.3, dur);
  const hm = wf(at(sc, 'हम'), 0.75, dur);
  return (
    <Stage>
      <Prehist f={f} tone="day" volcano={false} />
      <g transform={`translate(260 900) scale(${pop(f, b, fps)})`}><Shrew x={0} y={0} s={0.8} f={f} /></g>
      <g transform={`translate(560 900) scale(${pop(f, b + 10, fps)})`}><DogSide x={0} y={0} s={0.9} f={f} /></g>
      <g transform={`translate(1000 900) scale(${pop(f, b + 20, fps)})`}><ElephantSide x={0} y={0} s={0.85} f={f} /></g>
      <Arrow a={[200, 980]} b={[1340, 980]} c="#ffd23a" w={14} k={k01(f, b, b + 40)} />
      <g transform={`translate(1430 900) scale(${pop(f, hm, fps)})`}><Human x={0} y={0} s={0.4} f={f} kind="boy" mood="happy" /></g>
      {f > hm && <g transform={`translate(1430 420) scale(${pop(f, hm + 8, fps)})`}><Txt x={0} y={0} s={130} fill="#ffd23a" line={INK}>?</Txt></g>}
    </Stage>
  );
};

export const DinoFossil: V = ({f, dur, fps, sc}) => {
  const fo = wf(at(sc, 'फ़ॉसिल'), 0.8, dur);
  const k = k01(f, dur * 0.1, dur * 0.75);
  const layers = ['#c9a45a', '#b08a44', '#9a7040', '#c8a070', '#a07a50'];
  return (
    <Stage>
      <SkyGrad top="#7cc8ff" bot="#dff6ff" h={300} />
      {layers.map((c, i) => <path key={i} d={`M-20,${300 + i * 160} C500,${290 + i * 160 + 20} 1300,${310 + i * 160 - 20} 1940,${300 + i * 160} L1940,1100 L-20,1100 Z`} fill={c} stroke={INK} strokeWidth={4} />)}
      <path d="M-20,300 C500,290 1300,310 1940,300 L1940,330 L-20,330 Z" fill="#5ab04a" />
      <Skeleton x={940} y={900} s={0.55} c={k > 0.5 ? '#9a9088' : '#f4ecd6'} />
      <g transform={`translate(380 520) scale(${pop(f, 10, fps)})`}><InfoPill x={0} y={0} text={k > 0.5 ? 'Laakhon Saal Baad' : 'Hazaaron Saal...'} size={40} /></g>
      {f > fo && <g transform={`translate(1360 520) scale(${pop(f, fo, fps)})`}><InfoPill x={0} y={0} text="Haddi = Pathhar" size={52} /></g>}
    </Stage>
  );
};

export const DinoDig: V = ({f, dur, fps, sc}) => {
  const j = wf(at(sc, 'जोड़कर'), 0.5, dur);
  if (f < j) {
    const br = Math.sin(f * 0.4) * 30;
    return (
      <Stage>
        <SkyGrad top="#ffd08a" bot="#fff0c8" />
        <path d="M-20,640 C500,620 1300,660 1940,630 L1940,1100 L-20,1100 Z" fill="#c9a45a" stroke={INK} strokeWidth={6} />
        <ellipse cx={1100} cy={860} rx={460} ry={150} fill="#8a6a3a" stroke={INK} strokeWidth={8} />
        <Clip rect={[600, 700, 1000, 300]}>
          <Skeleton x={1000} y={1150} s={0.7} />
        </Clip>
        <Human x={470} y={1000} s={0.55} f={f} kind="clerk" rh={[340 + br, -260]} rb={-40} look={[0.6, 0.6]} mood="soft" />
        <g transform={`translate(${470 + (340 + br) * 0.55} ${1000 - 260 * 0.55}) rotate(30)`}>
          <rect x={-8} y={-10} width={110} height={22} rx={8} fill="#c0612a" stroke={INK} strokeWidth={5} />
          <rect x={100} y={-20} width={50} height={42} rx={6} fill="#f6d58a" stroke={INK} strokeWidth={5} />
        </g>
        {[0, 1, 2].map(i => { const t = ((f * 0.05 + i / 3) % 1); return <circle key={i} cx={720 + i * 30} cy={860 - t * 80} r={14 + t * 20} fill="#e8d8b0" opacity={1 - t} />; })}
      </Stage>
    );
  }
  const k = k01(f, j, j + 45);
  return (
    <Stage>
      <rect width={W} height={H} fill="#e8eef8" />
      <rect y={900} width={W} height={180} fill="#b8c0d0" />
      <rect x={560} y={880} width={800} height={40} rx={10} fill="#8a8aa0" stroke={INK} strokeWidth={6} />
      <Skeleton x={1000} y={880} s={0.75} k={k} />
      {[0, 1, 2, 3].map(i => { const t = Math.max(0, 1 - k * 1.4 - i * 0.1); return t > 0 ? <Bone key={i} x={300 + i * 120 + (1 - t) * 300} y={300 + i * 80} len={110} rot={i * 50 + f * 4} /> : null; })}
    </Stage>
  );
};

export const DinoPark: V = ({f, dur, fps, sc}) => {
  const ip = wf(at(sc, 'इंद्रोडा'), 0.3, dur);
  return (
    <Stage>
      <SkyGrad top="#7cc8ff" bot="#e0f4ff" />
      <path d="M-20,640 C400,610 1200,660 1940,620 L1940,1100 L-20,1100 Z" fill="#7ac85a" />
      <path d="M700,1100 C800,900 900,760 960,640 L1040,640 C1060,760 1160,900 1300,1100 Z" fill="#e8d8b0" />
      {[[120, 640], [300, 620], [1640, 630], [1820, 640]].map(([x, y], i) => <Conifer key={i} x={x} y={y} s={0.6} c="#3f9a4a" />)}
      <rect x={380} y={820} width={520} height={80} rx={10} fill="#b8b0a8" stroke={INK} strokeWidth={8} />
      <Theropod x={660} y={830} s={0.62} f={0} jaw={0.4} c="#a4aab4" />
      <g transform="translate(1330 860)">
        <rect x={-170} y={-200} width={340} height={210} rx={14} fill="#bfe8ff" opacity={0.6} stroke={INK} strokeWidth={8} />
        <rect x={-180} y={10} width={360} height={50} rx={8} fill="#8a5a3a" stroke={INK} strokeWidth={6} />
        {[-90, 0, 90].map(x => <Egg key={x} x={x} y={-40} r={48} />)}
      </g>
      <Human x={1010} y={1020} s={0.34} f={f} kind="boy" rh={[220, -640]} rb={-60} mood="happy" />
      <Human x={240} y={1020} s={0.36} f={f} kind="dadi" mood="happy" />
      <g transform={`translate(960 330) scale(${pop(f, ip, fps)})`}><InfoPill x={0} y={0} text="Indroda Park + Raiyoli, Gujarat" size={46} /></g>
    </Stage>
  );
};

// =================== SABSE BADA RAAZ ===================
const Curtains: React.FC<{open: number; f: number}> = ({open, f}) => {
  const w = lerp(980, 220, open);
  return (
    <g>
      {[-1, 1].map(d => (
        <g key={d}>
          <rect x={d < 0 ? 0 : W - w} y={0} width={w} height={H} fill="#b81e34" stroke={INK} strokeWidth={8} />
          {Array.from({length: 6}).map((_, i) => <path key={i} d={`M${d < 0 ? (i + 0.5) * (w / 6) : W - w + (i + 0.5) * (w / 6)},0 V${H}`} stroke="#8a1424" strokeWidth={14} opacity={0.7} />)}
        </g>
      ))}
      <rect x={0} y={0} width={W} height={90} fill="#8a1424" stroke={INK} strokeWidth={8} />
      {Array.from({length: 12}).map((_, i) => <path key={i} d={`M${i * 160},90 q80,${50 + Math.sin(f * 0.05 + i) * 4} 160,0`} fill="#8a1424" stroke={INK} strokeWidth={6} />)}
    </g>
  );
};
export const DinoSecret: V = ({f, dur, fps}) => (
  <Stage>
    <rect width={W} height={H} fill="#2a1a2a" />
    <ellipse cx={960} cy={1000} rx={520} ry={80} fill="#ffe9a0" opacity={0.35} />
    <Curtains open={0} f={f} />
    <Theropod x={420} y={1010} s={0.7} f={f} jaw={0.2} look={[0.7, 0]} mood="sly" arm={-30} />
    <g transform={`translate(1150 470) scale(${pop(f, 6, fps)})`}>
      <circle r={180} fill="#ffd23a" opacity={0.25} />
      <Txt x={0} y={90} s={280} fill="#ffd23a" line={INK}>?</Txt>
    </g>
    <InfoPill x={1150} y={800} text="Zinda Rishtedaar?" size={50} />
    {dur < 0 && null}
  </Stage>
);

export const DinoMurga: V = ({f, fps}) => {
  const op = k01(f, 0, 12);
  const crow = 0.5 + 0.5 * Math.sin(f * 0.25);
  return (
    <Stage>
      <rect width={W} height={H} fill="#8a6a9a" />
      <polygon points="760,0 1160,0 1500,1080 420,1080" fill="#fff3b0" opacity={0.18} />
      <Shadow op={0.55}><Theropod x={1000} y={980} s={1.05} f={f} jaw={crow * 0.6} /></Shadow>
      <ellipse cx={960} cy={1000} rx={360} ry={60} fill="#ffe9a0" opacity={0.4} />
      <rect x={760} y={960} width={400} height={80} rx={12} fill="#ffd23a" stroke={INK} strokeWidth={8} />
      <Rooster x={960} y={965} s={1.35} f={f} crow={crow} />
      {Array.from({length: 30}).map((_, i) => { const t = ((f * 0.012 + random(`cf${i}`)) % 1); return <rect key={i} x={random(`cx${i}`) * W} y={t * H} width={18} height={10} fill={['#ffd23a', '#ff5a8a', '#7dffe6', '#7aa8ff'][i % 4]} transform={`rotate(${f * 6 + i * 40} ${random(`cx${i}`) * W} ${t * H})`} />; })}
      <Curtains open={op} f={f} />
      {fps < 0 && null}
    </Stage>
  );
};

export const DinoProtein: V = ({f, dur, fps, sc}) => {
  const m = wf(at(sc, 'मुर्गी'), 0.55, dur);
  const o = wf(at(sc, 'शुतुरमुर्ग'), 0.75, dur);
  return (
    <Stage>
      <rect width={W} height={H} fill="#dff0ff" />
      <rect y={820} width={W} height={260} fill="#9ab0c8" />
      <rect x={0} y={800} width={W} height={30} fill="#c8d4e0" stroke={INK} strokeWidth={6} />
      <Bone x={380} y={620} len={300} rot={-12} w={50} />
      <Magnifier x={420} y={600} r={130} rot={40} />
      <g transform="translate(170 760)">
        <rect x={-30} y={-160} width={60} height={160} rx={28} fill="#fff" opacity={0.7} stroke={INK} strokeWidth={6} />
        <rect x={-24} y={-80} width={48} height={76} rx={22} fill="#7a4ad0" />
      </g>
      <Arrow a={[620, 500]} b={[760, 480]} w={14} k={k01(f, 10, 30)} />
      {[[960, m, 'Murgi'], [1320, o, 'Shuturmurg']].map(([x, h, t], i) => (
        <g key={i} transform={`translate(${x} 440) scale(${pop(f, (h as number) - 6, fps) * 0.95})`}>
          <rect x={-170} y={-200} width={340} height={400} rx={24} fill="#fff" stroke={INK} strokeWidth={8} />
          {i === 0 ? <Rooster x={-10} y={140} s={0.62} f={f} hen /> : <Ostrich x={-20} y={150} s={0.6} f={f} />}
          <InfoPill x={0} y={250} text={t as string} size={40} />
          <Tick x={130} y={-170} s={0.8} k={pop(f, (h as number) + 4, fps)} />
        </g>
      ))}
    </Stage>
  );
};

export const DinoBirds: V = ({f, dur, fps, sc}) => {
  const u = wf(at(sc, 'उड़'), 0.75, dur);
  const fk = f > u ? Math.min(1, (f - u) / 50) : 0;
  return (
    <Stage>
      <Prehist f={f} tone="day" volcano={false} />
      <Theropod x={330} y={900} s={0.46} f={f} jaw={0.2} />
      <Arrow a={[620, 700]} b={[720, 700]} w={14} k={k01(f, 10, 25)} />
      <Theropod x={960} y={900} s={0.5} f={f} kind="raptor" />
      <Arrow a={[1220, 700]} b={[1320, 700]} w={14} k={k01(f, 30, 45)} />
      <g transform={`translate(${lerp(1420, 1680, fk)} ${lerp(860, 260, fk)})`}>
        {fk > 0 ? (
          <g>
            {[-1, 1].map(d => <path key={d} d={`M0,-120 C${-60},${-200 - 60 * Math.sin(f * 0.6) * d} ${-160},${-180 - 80 * Math.sin(f * 0.6)} ${-200},${-120 - 100 * Math.sin(f * 0.6)}`} stroke={INK} strokeWidth={30} fill="none" strokeLinecap="round" />)}
            <path d={`M0,-120 C-60,-200 -160,-180 -200,${-120 - 100 * Math.sin(f * 0.6)}`} stroke="#9aa4b8" strokeWidth={18} fill="none" strokeLinecap="round" />
          </g>
        ) : null}
        <Pigeon x={0} y={0} s={1.1} f={f} />
      </g>
      <Txt x={330} y={420} s={44} fill="#fff" line={INK}>T-Rex</Txt>
      <Txt x={960} y={500} s={44} fill="#fff" line={INK}>Pankh Wale Dino</Txt>
      {f > 40 && <Txt x={1520} y={560} s={44} fill="#fff" line={INK}>Pakshi</Txt>}
    </Stage>
  );
};

export const DinoGali: V = ({f, dur, fps, sc}) => {
  const bg = wf(at(sc, 'बाँग'), 0.55, dur);
  const crow = f > bg ? 0.5 + 0.5 * Math.sin((f - bg) * 0.25) : 0;
  const puff = 0.5 + 0.5 * Math.abs(Math.sin(f * 0.1));
  return (
    <Stage>
      <Gali16 f={f} />
      <Shadow op={0.5}><Theropod x={1230} y={880} s={0.85} f={f} jaw={crow * 0.6} /></Shadow>
      <Shadow op={0.45}><Theropod x={470} y={410} s={0.34} f={f} kind="raptor" /></Shadow>
      <Pigeon x={500} y={410} s={1.0} f={f} puff={puff} />
      <Rooster x={1100} y={1000} s={0.85} f={f} crow={crow} />
      <g transform={`translate(330 220) scale(${pop(f, 10, fps)})`}>
        <ellipse rx={180} ry={56} fill="#fff" stroke={INK} strokeWidth={6} />
        <Txt x={0} y={16} s={44} fill="#7a4ad0">Gutar-Goon</Txt>
      </g>
      {f > bg && <g transform={`translate(1460 600) scale(${pop(f, bg, fps)})`}>
        <ellipse rx={200} ry={60} fill="#fff" stroke={INK} strokeWidth={6} />
        <Txt x={0} y={18} s={48} fill="#e8322f">Kukdoo Koo!</Txt>
      </g>}
    </Stage>
  );
};

export const DinoEnd: V = ({f, dur, fps, sc}) => {
  const cm = wf(at(sc, 'कमेंट'), 0.85, dur);
  return (
    <Stage>
      <rect width={960} height={H} fill="#8fd07a" />
      <rect x={960} width={960} height={H} fill="#8fc8ff" />
      <path d="M960,0 V1080" stroke={INK} strokeWidth={10} />
      <path d="M0,900 H1920 V1080 H0 Z" fill="#c9a45a" />
      <Theropod x={430} y={930} s={0.64} f={f} jaw={0.3 + 0.2 * Math.sin(f * 0.15)} mood="sly" />
      <Sauropod x={1440} y={920} s={0.5} f={f} flip head={[700, -920]} />
      <InfoPill x={430} y={260} text="1. T-Rex" size={54} />
      <InfoPill x={1460} y={260} text="2. Lambi Gardan" size={54} />
      <PeeluTM x={960} y={620} s={0.3} f={f} />
      <Txt x={960} y={470} s={110} fill="#ffd23a" line={INK}>?</Txt>
      {f > cm && (
        <g transform={`translate(960 830) scale(${pop(f, cm, fps)})`}>
          <rect x={-200} y={-60} width={400} height={120} rx={30} fill="#fff" stroke={INK} strokeWidth={8} />
          <path d="M-120,60 L-150,110 L-70,60 Z" fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <Txt x={0} y={20} s={52} fill={INK}>Comment!</Txt>
        </g>
      )}
    </Stage>
  );
};

// =================== THUMBNAIL (1280x720) ===================
export const DinoThumb: React.FC<LongThumbProps> = ({top = 'Dinosaur Kaise', big = 'KHATAM HUE?'}) => (
  <AbsoluteFill style={{background: '#ff9a4a'}}>
    <svg width={1280} height={720} viewBox="0 0 1280 720" style={{display: 'block'}}>
      <defs>
        <linearGradient id="dts" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffcf6a" /><stop offset="0.6" stopColor="#ff9a4a" /><stop offset="1" stopColor="#ff6a3a" /></linearGradient>
      </defs>
      <rect width={1280} height={720} fill="url(#dts)" />
      <g opacity={0.25}>{[0, 1, 2, 3, 4].map(i => <polygon key={i} points={`1160,40 ${-200 + i * 300},720 ${-110 + i * 300},720`} fill="#fff6d0" />)}</g>
      <g transform="scale(0.6667)">
        <Volcano x={480} y={900} s={0.9} f={20} c="#8a4a3a" />
        <path d="M-20,880 C400,840 1200,900 1940,860 L1940,1100 L-20,1100 Z" fill="#c07a3a" />
        <Asteroid x={1680} y={190} r={90} f={10} rot={150} />
        <Theropod x={1980} y={1540} s={1.9} f={30} flip jaw={0.8} mood="angry" look={[0.8, 0.4]} />
        <PeeluTM x={360} y={820} s={0.5} f={12} tilt={-12} />
        <Rooster x={860} y={1070} s={0.72} f={0} look={[0.4, -0.3]} />
        <Txt x={930} y={690} s={150} fill="#ffd23a" line={INK}>?</Txt>
      </g>
      <text x={40} y={120} fontFamily={TITLE_FONT} fontWeight={800} fontSize={70} fill="#fff" stroke={INK} strokeWidth={14} paintOrder="stroke" strokeLinejoin="round">{top}</text>
      <text x={40} y={250} fontFamily={TITLE_FONT} fontWeight={800} fontSize={132} fill="#ffd23a" stroke={INK} strokeWidth={22} paintOrder="stroke" strokeLinejoin="round">{big}</text>
    </svg>
  </AbsoluteFill>
);

export const DINO_VISUALS: Record<string, V> = {
  dino_hook: DinoHook, dino_kin: DinoKin, dino_rock: DinoRock, dino_peelu: DinoPeelu, dino_route: DinoRoute,
  dino_clock: DinoClock, dino_first: DinoFirst, dino_legs: DinoLegs, dino_lizard: DinoLizard, dino_ptero: DinoPtero,
  dino_dham: DinoDham, dino_giant: DinoGiant, dino_bus: DinoBus, dino_gulp: DinoGulp, dino_stego: DinoStego,
  dino_trex: DinoTrex, dino_teeth: DinoTeeth, dino_arms: DinoArms, dino_roar: DinoRoar, dino_raptor: DinoRaptor, dino_tri: DinoTri,
  dino_india: DinoIndia, dino_drift: DinoDrift, dino_raja: DinoRaja, dino_eggs: DinoEggs, dino_snake: DinoSnake, dino_lava: DinoLava,
  dino_sky: DinoSky, dino_impact: DinoImpact, dino_dark: DinoDark, dino_gone: DinoGone, dino_debate: DinoDebate,
  dino_survive: DinoSurvive, dino_mammal: DinoMammal, dino_fossil: DinoFossil, dino_dig: DinoDig, dino_park: DinoPark,
  dino_secret: DinoSecret, dino_murga: DinoMurga, dino_protein: DinoProtein, dino_birds: DinoBirds, dino_gali: DinoGali, dino_end: DinoEnd,
};
void H;
