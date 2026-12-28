import React from 'react';
import {Easing, random} from 'remotion';
import {Scene} from '../types';
import {ip, lerp} from './ElephantRig';
import {Svg} from './ZombieScenes';
import {INK, Txt} from './RaccoonRig';
import {at, back, out3, shake, Cam, Tag, Bang, Bubble, useId} from './DadiUlluScenes';

// "Girlfriend Ne Neela Mahal Thukra Diya" (bower_mahal_hi, Hindi channel, 2026-12-28). Rishton wala drama test.
// Facts: the male satin bowerbird (Australia) builds a stick "bower" (two walls = an avenue) and decorates the
// ground in front with blue things, incl. plastic bottle tops, pens, straws, clothes pegs (Wikipedia, BirdLife
// Australia); males steal blue decorations from rival bowers, blue bottle tops are the favourite (Wojcik/Emu 2006);
// males paint the inner walls with chewed plant matter + saliva (AMNH); females visit several bowers before choosing
// one (Borgia). The neighbour "stealing back the same caps" is our dramatised twist (theft both ways is real).
type V = {f: number; dur: number; sc: Scene; fps: number};
type P = [number, number];
const io = Easing.inOut(Easing.quad);
const BLUE = '#2f6bff', BLUE2 = '#5aa8ff', BLUE3 = '#1d3fc4';

// ---------- background: a bright Australian forest floor ----------
const Forest: React.FC<{f: number; gy?: number; children?: React.ReactNode}> = ({f, gy = 1540, children}) => (
  <g>
    <rect width={1080} height={gy} fill="#aee8ff" />
    <circle cx={860} cy={300} r={80} fill="#fff27a" /><circle cx={860} cy={300} r={120} fill="#fffbc0" opacity={0.4} />
    {[[200, 250], [600, 200]].map(([x, y], i) => <g key={i} transform={`translate(${x + Math.sin(f * 0.01 + i) * 12} ${y})`} fill="#fff"><ellipse rx={90} ry={30} /><ellipse cx={-50} cy={-14} rx={50} ry={30} /><ellipse cx={40} cy={-22} rx={56} ry={36} /></g>)}
    {/* far eucalyptus trunks + canopy */}
    {[[90, 0.9], [330, 1.1], [760, 1], [1000, 0.85]].map(([x, k], i) => <g key={i}>
      <path d={`M${x - 26 * k},${gy} C${x - 20 * k},${gy - 500} ${x + 10},${gy - 800} ${x - 4},${gy - 1000} L${x + 22},${gy - 1000} C${x + 30},${gy - 800} ${x + 34 * k},${gy - 500} ${x + 30 * k},${gy} Z`} fill="#e9e0cf" stroke="#c9bca4" strokeWidth={5} />
      <ellipse cx={x} cy={gy - 1010} rx={170 * k} ry={90 * k} fill="#9fd27a" /><ellipse cx={x + 90} cy={gy - 960} rx={120 * k} ry={70 * k} fill="#8cc66a" />
    </g>)}
    {/* mid bushes */}
    {[60, 260, 520, 780, 1020].map((x, i) => <g key={i} fill={i % 2 ? '#5fb64e' : '#6cc25a'} stroke={INK} strokeWidth={6}>
      <circle cx={x} cy={gy - 40} r={90} /><circle cx={x + 70} cy={gy - 20} r={70} /><circle cx={x - 70} cy={gy - 10} r={66} />
    </g>)}
    {/* ground: leaf litter */}
    <rect y={gy} width={1080} height={1920 - gy} fill="#d8c48a" /><path d={`M0,${gy} H1080`} stroke={INK} strokeWidth={8} />
    {Array.from({length: 22}).map((_, i) => <ellipse key={i} cx={(i * 211) % 1080} cy={gy + 40 + (i * 89) % (1880 - gy)} rx={22} ry={7} fill={i % 3 ? '#c4ad6e' : '#b8955a'} transform={`rotate(${i * 37} ${(i * 211) % 1080} ${gy + 40 + (i * 89) % (1880 - gy)})`} />)}
    {children}
  </g>
);

// ---------- one blue treasure (about 60 px) ----------
type Kind = 'cap' | 'pen' | 'straw' | 'peg' | 'flower' | 'feather';
export const Item: React.FC<{k: Kind; x: number; y: number; r?: number; s?: number}> = ({k, x, y, r = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} stroke={INK} strokeWidth={5} strokeLinejoin="round">
    {k === 'cap' && <g><ellipse rx={30} ry={14} fill={BLUE3} /><rect x={-30} y={-16} width={60} height={16} fill={BLUE} /><ellipse cy={-16} rx={30} ry={13} fill={BLUE2} />{[-20, -8, 4, 16].map(v => <path key={v} d={`M${v},-4 v8`} strokeWidth={3} />)}</g>}
    {k === 'pen' && <g><rect x={-56} y={-9} width={96} height={18} rx={6} fill={BLUE} /><path d="M40,-9 L64,0 L40,9 Z" fill="#ffe3a0" /><rect x={-40} y={-15} width={40} height={6} rx={3} fill={BLUE3} /></g>}
    {k === 'straw' && <path d="M-50,8 L20,8 L44,-22" fill="none" stroke={BLUE2} strokeWidth={14} strokeLinecap="round" />}
    {k === 'peg' && <g><rect x={-46} y={-12} width={92} height={11} rx={5} fill={BLUE} /><rect x={-46} y={1} width={92} height={11} rx={5} fill={BLUE2} /><circle cx={6} cy={0} r={7} fill="#cfd6e6" /></g>}
    {k === 'flower' && <g>{[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx={0} cy={-18} rx={12} ry={18} fill={BLUE2} transform={`rotate(${a})`} />)}<circle r={10} fill="#ffe14a" /></g>}
    {k === 'feather' && <g><path d="M-48,10 C-20,-30 30,-30 52,-14 C24,-2 -10,10 -48,10 Z" fill={BLUE} /><path d="M-48,10 L40,-14" strokeWidth={3} /></g>}
  </g>
);
const KINDS: Kind[] = ['cap', 'pen', 'cap', 'straw', 'peg', 'flower', 'cap', 'feather', 'cap', 'pen', 'cap', 'flower'];
// where each treasure lies on the lawn in front of the bower (bower space, lawn y 10..90)
const SPOTS: P[] = [[-170, 40], [120, 70], [190, 30], [-80, 80], [40, 40], [-230, 70], [250, 70], [-150, 0], [-20, 90], [150, 0], [-260, 20], [300, 20]];

// ---------- the bower: two stick walls (an avenue) on a straw lawn; n treasures; paint 0..1 ----------
export const Bower: React.FC<{x: number; y: number; s?: number; n?: number; paint?: number; extra?: number; seed?: string}> = ({x, y, s = 1, n = 12, paint = 0, extra = 0, seed = 'b'}) => {
  const wall = (side: number) => Array.from({length: 13}).map((_, i) => {
    const bx = side * (36 + i * 7), tx = side * (10 + i * 9 + random(`${seed}${side}${i}`) * 20) - side * 40, th = 300 + random(`${seed}h${side}${i}`) * 50 - Math.abs(i - 6) * 12;
    const d = `M${bx},0 Q${bx + side * 10},${-th * 0.55} ${tx},${-th}`;
    return <g key={i}><path d={d} stroke={INK} strokeWidth={15} fill="none" strokeLinecap="round" /><path d={d} stroke={i % 2 ? '#b8834e' : '#a06c3a'} strokeWidth={9} fill="none" strokeLinecap="round" />
      {paint > 0 && i < 6 && <path d={`M${bx + side * 4},-40 Q${bx + side * 10},${-th * 0.45} ${lerp(bx, tx, 0.7)},${-th * 0.7}`} stroke="#5b3fd0" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.85} strokeDasharray={`${400 * paint} 999`} />}
    </g>;
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={45} rx={340} ry={62} fill="#efe0a6" stroke={INK} strokeWidth={7} />
      {[...Array(18)].map((_, i) => <path key={i} d={`M${-300 + i * 35},${30 + (i % 3) * 14} l22,-6`} stroke="#d4bd72" strokeWidth={5} />)}
      {wall(-1)}{wall(1)}
      {SPOTS.slice(0, Math.min(n, 12)).map(([px, py], i) => <Item key={i} k={KINDS[i]} x={px} y={py} r={(i * 47) % 60 - 30} s={0.9} />)}
      {Array.from({length: extra}).map((_, i) => <Item key={'e' + i} k="cap" x={-280 + (i * 73) % 560} y={-10 + (i * 41) % 110} r={i * 33} s={0.85} />)}
    </g>
  );
};

// ---------- the bowerbird: side view facing right, feet at (0,0), ~300 px tall at s=1 ----------
type Mood = 'proud' | 'shock' | 'sad' | 'sneaky' | 'happy';
export const Bird: React.FC<{x: number; y: number; s?: number; f: number; flip?: boolean; fem?: boolean; mood?: Mood; open?: number; puff?: number; hop?: number; hold?: Kind; glasses?: boolean; board?: boolean; walk?: number; tint?: string; tear?: number}> =
  ({x, y, s = 1, f, flip, fem, mood = 'proud', open = 0, puff = 0, hop = 0, hold, glasses, board, walk = 0, tint, tear = 0}) => {
  const id = 'bw' + useId();
  const br = Math.sin(f * 0.1) * 3, lift = -Math.abs(Math.sin(hop * Math.PI)) * 60;
  const st = Math.sin(walk * 0.5) * 16;
  const body = fem ? '#8fae54' : (tint || '#1e2a6e'), body2 = fem ? '#b9cf78' : '#3d58c8';
  const blink = (f + (fem ? 50 : 70)) % 120 < 4;
  const eyeY = mood === 'sad' ? -228 : -232;
  return (
    <g transform={`translate(${x} ${y + lift}) scale(${flip ? -s : s} ${s})`}>
      <defs><radialGradient id={id} cx="0.4" cy="0.3" r="0.8"><stop offset="0" stopColor={body2} /><stop offset="1" stopColor={body} /></radialGradient></defs>
      {/* legs */}
      <g stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none">
        <path d={`M-16,-70 L${-20 + st},0 M${-40 + st},0 L${4 + st},0`} /><path d={`M16,-70 L${18 - st},0 M${-6 - st},0 L${40 - st},0`} />
      </g>
      <g stroke="#e8d27a" strokeWidth={3} strokeLinecap="round" fill="none"><path d={`M-16,-70 L${-20 + st},0`} /><path d={`M16,-70 L${18 - st},0`} /></g>
      {/* tail */}
      <path d={`M-100,${-120 + br} L-230,-60 L-214,-34 L-80,${-86 + br} Z`} fill={fem ? '#7a8f44' : '#141c4e'} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* body */}
      <g transform={`translate(0 ${br}) scale(${1 + puff * 0.12})`}>
        <ellipse cx={-10} cy={-140} rx={120} ry={84} transform="rotate(-14 -10 -140)" fill={`url(#${id})`} stroke={INK} strokeWidth={7} />
        {fem && [0, 1, 2].map(r => [0, 1, 2, 3].map(c => <path key={`${r}${c}`} d={`M${20 + c * 22 - r * 8},${-150 + r * 26} q10,10 20,0`} stroke="#7a8f44" strokeWidth={4} fill="none" />))}
        <path d="M-120,-150 C-60,-200 30,-190 60,-140 C30,-104 -50,-90 -150,-88 L-180,-74 L-160,-102 Z" fill={fem ? '#a77a40' : '#16205a'} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {!fem && <path d="M-100,-162 C-50,-190 10,-186 40,-160" stroke="#7ea2ff" strokeWidth={6} fill="none" opacity={0.7} strokeLinecap="round" />}
      </g>
      {/* head */}
      <g transform={`translate(0 ${br + (mood === 'sad' ? 8 : 0)}) rotate(${mood === 'sad' ? 10 : mood === 'proud' ? -6 : 0} 90 -200)`}>
        <circle cx={92} cy={-214} r={62} fill={`url(#${id})`} stroke={INK} strokeWidth={7} />
        {!fem && <path d="M50,-262 C80,-282 120,-280 140,-256" stroke="#7ea2ff" strokeWidth={6} fill="none" opacity={0.7} strokeLinecap="round" />}
        {/* beak: pale, short; lower part opens */}
        <path d="M140,-226 C170,-226 196,-216 206,-204 C180,-202 160,-202 142,-200 Z" fill="#efe6a2" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <g transform={`rotate(${open * 28} 144 -200)`}><path d="M142,-200 C166,-200 188,-200 198,-198 C180,-188 160,-186 144,-188 Z" fill="#d9cf86" stroke={INK} strokeWidth={6} strokeLinejoin="round" /></g>
        {hold && <Item k={hold} x={208} y={-200} r={10} s={0.8} />}
        {/* eye: big violet iris */}
        {blink ? <path d={`M86,${eyeY} Q106,${eyeY + 10} 126,${eyeY}`} stroke={INK} strokeWidth={6} fill="none" /> : <g>
          <circle cx={106} cy={eyeY} r={mood === 'shock' ? 30 : 25} fill="#fff" stroke={INK} strokeWidth={5} />
          <circle cx={112} cy={eyeY + (mood === 'sad' ? 4 : 0)} r={mood === 'shock' ? 13 : 16} fill="#7b5cff" /><circle cx={114} cy={eyeY} r={mood === 'shock' ? 6 : 8} fill="#120c30" /><circle cx={118} cy={eyeY - 6} r={4} fill="#fff" />
          {mood === 'sneaky' && <path d={`M80,${eyeY - 8} L132,${eyeY - 2}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />}
          {mood === 'sad' && <path d={`M82,${eyeY - 26} L128,${eyeY - 36}`} stroke={INK} strokeWidth={7} strokeLinecap="round" />}
          {mood === 'happy' && <path d={`M86,${eyeY + 22} Q106,${eyeY + 10} 126,${eyeY + 22}`} stroke={INK} strokeWidth={5} fill="none" />}
        </g>}
        {glasses && <g fill="none" stroke={INK} strokeWidth={6}><circle cx={108} cy={eyeY} r={32} /><path d={`M76,${eyeY} L50,${eyeY - 8}`} /></g>}
        {tear > 0 && <path d={`M100,${eyeY + 30} q-10,${20 * tear} 0,${40 * tear} q10,-${20 * tear} 0,-${40 * tear}`} fill="#7fd0ff" stroke={INK} strokeWidth={3} />}
      </g>
      {board && <g transform="translate(70 -110) rotate(-8)"><rect x={-40} y={-56} width={80} height={104} rx={8} fill="#c88a48" stroke={INK} strokeWidth={6} /><rect x={-30} y={-44} width={60} height={84} fill="#fff" stroke={INK} strokeWidth={4} />{[-26, -6, 14].map(v => <path key={v} d={`M-20,${v} h40`} stroke="#9aa" strokeWidth={4} />)}<rect x={-14} y={-64} width={28} height={14} rx={4} fill="#999" stroke={INK} strokeWidth={4} /></g>}
    </g>
  );
};

// a big red cross mark
const Ex: React.FC<{x: number; y: number; k: number; s?: number}> = ({x, y, k, s = 1}) => k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s * Math.min(1, k)}) rotate(${Math.sin(k * 6) * 4})`}>
    <path d="M-150,-150 L150,150 M150,-150 L-150,150" stroke={INK} strokeWidth={84} strokeLinecap="round" />
    <path d="M-150,-150 L150,150 M150,-150 L-150,150" stroke="#ff3b4e" strokeWidth={60} strokeLinecap="round" />
  </g>
);
const Heart: React.FC<{x: number; y: number; s?: number; k?: number}> = ({x, y, s = 1, k = 1}) => k <= 0 ? null : (
  <path transform={`translate(${x} ${y}) scale(${s * Math.min(1, k)})`} d="M0,30 C-60,-10 -50,-60 -20,-60 C-5,-60 0,-48 0,-40 C0,-48 5,-60 20,-60 C50,-60 60,-10 0,30 Z" fill="#ff5a8a" stroke={INK} strokeWidth={6} />
);

// 1 (hook): FRAME 0 = the blue palace with a giant red X; the girlfriend walks off, the male gasps
const BwHook: React.FC<V> = ({f, sc}) => {
  const th = at(sc, 'ठुकरा', 1, 24);
  return <Svg><Forest f={f}><Cam z={1.02 + 0.03 * Math.min(1, f / 60)} cy={1500} x={shake(f, th, 10)}>
    <Bower x={560} y={1560} s={1.6} paint={1} />
    <Bird x={325} y={1720} s={1.25} f={f} mood="shock" open={0.8} />
    <Bird x={830} y={1730} s={1.05} f={f} fem mood="proud" walk={f * 0.4} />
    <Ex x={560} y={1220} k={1 + 0.06 * Math.sin(f * 0.3)} s={1.1} />
  </Cam></Forest></Svg>;
};

// 2: the male shows off with a blue bottle cap in his beak; tags Bowerbird + Australia
const BwWho: React.FC<V> = ({f, sc}) => {
  const bw = at(sc, 'बाउरबर्ड', 1, 12), mh = at(sc, 'महल', 1, 40);
  return <Svg><Forest f={f}><Cam z={1.0} cy={1500}>
    <Bower x={690} y={1560} s={1.4} paint={1} />
    <Bird x={345} y={1720} s={1.35} f={f} mood="proud" puff={0.5 + 0.5 * Math.sin(f * 0.2)} hold="cap" hop={ip(f, [mh, mh + 12], [0, 1])} />
    <Tag x={400} y={820} k={ip(f, [bw, bw + 6], [0, 1], back)} text="Bowerbird" />
    <Tag x={680} y={950} k={ip(f, [bw + 10, bw + 16], [0, 1], back)} text="Australia" c="#ff8a2a" />
  </Cam></Forest></Svg>;
};

// 3: blue treasures fly in one by one and land on the lawn; "Sab Neela!"
const BwBlue: React.FC<V> = ({f, sc, dur}) => {
  const hits = [at(sc, 'ढक्कन', 1, 20), at(sc, 'पेन', 1, 34), at(sc, 'स्ट्रॉ', 1, 46)];
  const ne = at(sc, 'नीला', 1, Math.round(dur * 0.8));
  const n = 3 + hits.filter(h => f >= h).length * 3;
  return <Svg><Forest f={f}><Cam z={1.0} cy={1500}>
    <Bower x={610} y={1560} s={1.5} n={n} paint={0} />
    {hits.map((h, i) => {
      const t = ip(f, [h - 10, h], [0, 1], out3);
      if (t <= 0 || t >= 1) return null;
      const [sx, sy] = [[120, 700], [960, 760], [140, 900]][i];
      return <Item key={i} k={(['cap', 'pen', 'straw'] as Kind[])[i]} x={lerp(sx, 610, t)} y={lerp(sy, 1600, t) - Math.sin(t * Math.PI) * 200} r={t * 360} s={1.4} />;
    })}
    <Bird x={250} y={1720} s={1.0} f={f} mood="happy" hop={hits.reduce((a, h) => a + ip(f, [h, h + 10], [0, 1]), 0) % 1} />
    <Bang x={560} y={960} k={ip(f, [ne, ne + 6], [0, 1], back)} s={0.75} c={BLUE} text="Sab Neela!" />
  </Cam></Forest></Svg>;
};

// 4 (re-hook): he tiptoes to the neighbour's bower, grabs a cap and runs back; "Chor!"
const BwSteal: React.FC<V> = ({f, sc, dur}) => {
  const ch = at(sc, 'चुरा', 1, Math.round(dur * 0.55));
  const go = ip(f, [0, ch], [0, 1], io), ret = ip(f, [ch + 4, ch + 18], [0, 1], io);
  const x = ret > 0 ? lerp(720, 250, ret) : lerp(240, 720, go);
  return <Svg><Forest f={f}><Cam z={1.0} cy={1500}>
    <Bower x={260} y={1560} s={0.85} n={6} seed="mine" />
    <Bower x={820} y={1560} s={0.85} n={12} paint={1} seed="nb" />
    <Bird x={x} y={1740} s={0.95} f={f} flip={ret > 0} mood="sneaky" walk={ret > 0 ? f * 1.6 : f * 0.6} hold={f >= ch ? 'cap' : undefined} hop={ret > 0 ? (f * 0.12) % 1 : 0} />
    <Tag x={540} y={950} k={ip(f, [ch, ch + 6], [0, 1], back)} text="Chor!" c="#ff3b4e" />
  </Cam></Forest></Svg>;
};

// 5: close-up, he dabs blue-purple paint onto the stick walls
const BwPaint: React.FC<V> = ({f, sc, dur}) => {
  const ra = at(sc, 'रंगता', 1, Math.round(dur * 0.6));
  const p = ip(f, [6, ra + 10], [0, 1]);
  const dab = Math.sin(f * 0.5) * 14;
  return <Svg><Forest f={f}><Cam z={1.0} cy={1500}>
    <Bower x={660} y={1700} s={2.2} paint={p} n={4} />
    <Bird x={330 + dab * 0.3} y={1780} s={1.3} f={f} mood="happy" open={0.2} />
    <circle cx={600 + dab} cy={1515} r={18} fill="#5b3fd0" stroke={INK} strokeWidth={4} />
    <Tag x={560} y={800} k={ip(f, [ra, ra + 6], [0, 1], back)} text="Painting!" c="#7b5cff" />
  </Cam></Forest></Svg>;
};

// 6: the girlfriend arrives with glasses and a clipboard; thought bubble: 3 palaces, only 1 wins
const BwCheck: React.FC<V> = ({f, sc, dur}) => {
  const id = useId(), ka = at(sc, 'कई', 1, Math.round(dur * 0.45)), ek = at(sc, 'एक', 1, Math.round(dur * 0.85));
  const inX = ip(f, [0, 24], [1000, 770], out3);
  return <Svg><Forest f={f}><Cam z={1.0} cy={1500}>
    <Bower x={420} y={1560} s={1.1} paint={1} />
    <Bird x={inX} y={1730} s={1.25} f={f} fem flip glasses board mood="proud" walk={f < 24 ? f : 0} />
    <Bird x={210} y={1740} s={0.75} f={f} mood="shock" open={0.3} />
    <Bubble x={600} y={880} r={230} k={ip(f, [ka - 4, ka + 4], [0, 1], back)} tail={[90, 330]} id={id}>
      <rect x={-240} y={-240} width={480} height={480} fill="#eaf6ff" />
      {[-140, 0, 140].map((bx, i) => <g key={i}>
        <Bower x={bx} y={40} s={0.2} n={12} paint={1} seed={`t${i}`} />
        <Txt x={bx} y={140} s={56} fill={INK}>{String(i + 1)}</Txt>
        {f >= ek && i !== 2 && <path d={`M${bx - 50},-40 l100,100 M${bx + 50},-40 l-100,100`} stroke="#ff3b4e" strokeWidth={16} strokeLinecap="round" />}
      </g>)}
    </Bubble>
    <Tag x={600} y={1190} k={ip(f, [ek, ek + 6], [0, 1], back)} text="Sirf Ek!" c="#ff3b4e" />
  </Cam></Forest></Svg>;
};

// 7 (twist): she picks the NEIGHBOUR's palace, full of HIS caps; the neighbour smirks
const BwTwist: React.FC<V> = ({f, sc, dur}) => {
  const tw = at(sc, 'ट्विस्ट', 1, 10), dh = at(sc, 'ढक्कन', 1, Math.round(dur * 0.4));
  return <Svg><Forest f={f}><Cam z={1.0} cy={1500} x={shake(f, tw, 10)}>
    <Bower x={720} y={1560} s={1.05} n={12} extra={12} paint={1} seed="nb" />
    <Bird x={870} y={1750} s={0.8} f={f} flip mood="sneaky" tint="#262a52" puff={0.6} />
    <Bird x={560} y={1750} s={0.85} f={f} fem mood="happy" />
    <Heart x={640} y={1440 - (f % 40)} s={1.2} k={ip(f, [tw, tw + 6], [0, 1])} />
    <Bird x={250} y={1740} s={0.95} f={f} mood="shock" open={0.9} />
    <Tag x={400} y={1120} k={ip(f, [dh, dh + 6], [0, 1], back)} text="Mere Dhakkan!" c={BLUE} />
  </Cam></Forest></Svg>;
};

// 8 (share line, loops into the hook): same set-up as the hook, without the X yet
const BwSend: React.FC<V> = ({f, sc}) => {
  const bh = at(sc, 'भेजो', 1, 20);
  return <Svg><Forest f={f}><Cam z={1.02} cy={1500}>
    <Bower x={560} y={1560} s={1.6} paint={1} />
    <Bird x={325} y={1720} s={1.25} f={f} mood="sad" tear={ip(f, [bh, bh + 20], [0, 1])} />
    <Bird x={lerp(740, 830, Math.min(1, f / 60))} y={1730} s={1.05} f={f} fem mood="proud" walk={f * 0.4} />
    <Tag x={540} y={950} k={ip(f, [bh, bh + 6], [0, 1], back)} text="Dost Ko Bhejo!" c="#ff8a2a" />
  </Cam></Forest></Svg>;
};

export const BOWER_VISUALS: Record<string, React.FC<V>> = {bw_hook: BwHook, bw_who: BwWho, bw_blue: BwBlue, bw_steal: BwSteal, bw_paint: BwPaint, bw_check: BwCheck, bw_twist: BwTwist, bw_send: BwSend};
