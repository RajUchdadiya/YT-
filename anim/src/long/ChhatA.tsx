import React from 'react';
import {Cel, Fireflies, LINE, NearLeaves, NightSky, Person} from '../parts/GaonArt';
import {Chappal, Glow, Lantern, Man} from './HaveliArt';
import {bl, Bubble, Cam, Dust, HomeIn, ip, Laddoo, Lathi, Mouse, Pop, pop, Puff, Rays, Rings, S, Shade, shk, Sleeper, talk, V, Village, wd, Word} from './HaveliProps';
import {Balti, Bare, Chhat, Joota, Mashaal, Slip, Visitor} from './ChhatArt';
import {Bhaap, Bhoot1, Bistar, Chhed, Chulha, Dabba, DUD, Gali, HAL, Jod, Kaat, KIS, LOG, Mehek, MUK, NAI, Paudha, Walk} from './ChhatProps';

// chhat_kaun_hi, sections 1 (Ek Aankh) and 2 (Gyarah Chappal)
export const E = (sc: any) => Math.round(sc.dur * 30);           // last frame of the scene
export const say = (sc: any, f: number, t: number) => (f >= t ? talk(sc, f) : 0);
const BLU: [string, string] = ['#4f7fe0', '#2f4b9e'], TEAL: [string, string] = ['#1fa39a', '#0f6670'];

// 1.2 Dadi sits up: "that one is MINE"
const Meri: V = ({f, sc}) => { const t = talk(sc, f); return (
  <S><Cam f={f} keys={[[0, 930, 560, 1], [E(sc), 930, 600, 1.1]]}><HomeIn /><Sleeper x={1560} y={960} s={0.86} who="chutki" c={BLU} f={f} awake={1} look={[-0.8, -0.5]} /><Sleeper x={300} y={960} s={0.86} who="gopu" c={TEAL} f={f} awake={1} look={[0.8, -0.5]} />
    <Bistar x={900} y={1010} s={1.12} f={f} who="dadi" feel="cross" pitch={0.35} look={[0.2, -0.9]} talk={t} L={[-120, -270]} lh="fist" lr={-150} Rr={[150, -560 - shk(f, 8, 16)]} rh="point" rr={8} /></Cam></S>); };

// 1.3 cutaway: steps over the roof stop above Dadi's head
const Kadam: V = ({f, sc}) => { const stop = wd(sc, 'रुक', 1, 0.6), x = ip(f, [0, stop], [1840, 1040]), w = f < stop ? f : stop, n = [1, 2].flatMap(i => [[wd(sc, 'छप', i, 0.2 * i), 'CHHAP'], [wd(sc, 'टप', i, 0.2 * i + 0.1), 'TAP']] as [number, string][]); return (
  <S><Cam f={f} keys={[[0, 1100, 480, 1.1], [stop - 4, 980, 540, 1.1], [stop + 20, 990, 530, 1.18], [E(sc), 990, 530, 1.2]]}>
    <Kaat f={f} dust={x} up={<g transform={`translate(${x} 396) scale(-1 1)`}><Visitor x={0} y={0} s={0.82} f={w} /></g>}>
      <Sleeper x={330} y={1030} s={0.8} who="gopu" c={TEAL} f={f} awake={1} look={[0.7, -0.9]} /><Sleeper x={1610} y={1030} s={0.8} who="chutki" c={BLU} f={f} awake={1} look={[-0.5, -0.9]} /><Sleeper x={1100} y={1040} s={0.98} who="dadi" c={['#c8405a', '#7a2140']} f={f} awake={1} look={[0, -1]} feel={f > stop ? 'scared' : 'wow'} /></Kaat>
    {n.map(([t, w2], i) => f > t && f < t + 26 ? <Pop key={i} f={f} t={t} x={x - 60 + (i % 2) * 120} y={600 - (i % 2) * 40}><Word x={0} y={0} t={w2} size={i % 2 ? 78 : 92} c={i % 2 ? '#a9e2ff' : '#ff8a7a'} r={i % 2 ? 6 : -6} /></Pop> : null)}</Cam></S>); };

// 1.4 a tile slides, an eye looks in
const Sarka: V = ({f, sc}) => { const a = wd(sc, 'सरका', 1, 0.4), b = wd(sc, 'आँख', 1, 0.75), k = ip(f, [a - 34, a - 18, a - 4, a + 10], [0, 0.35, 0.4, 1]), e = ip(f, [b - 8, b + 2], [0, 1]); return (
  <S dx={shk(f, a - 30, 6, 20)}><Cam f={f} keys={[[0, 960, 540, 1], [a, 960, 500, 1.12], [b, 940, 470, 1.35], [E(sc), 940, 470, 1.75]]}><Chhed k={k} f={f} eye={e} look={[Math.sin((f - b) * 0.07) * 0.9, 0.5]} blink={f > b + 50 && f < b + 55 ? 1 : 0} /><Dust f={f} n={30} />{k > 0.05 && k < 1 && Array.from({length: 10}, (_, i) => <circle key={i} cx={860 + i * 34} cy={620 + ((f * 13 + i * 71) % 440)} r={5 + (i % 3) * 3} fill="#d9a07a" />)}</Cam></S>); };

// 1.5 Gopu <-> eye <-> thud
const Behosh: V = ({f, sc}) => { const a = wd(sc, 'आँख', 2, 0.25) - 3, b = wd(sc, 'दोनों', 1, 0.45) - 3, c = wd(sc, 'धड़ाम', 1, 0.6) - 3, d = wd(sc, 'नहीं', 1, 0.75) - 3; const G = (z: number, x = 960) => <Person who="gopu" x={x} y={1000 + z * 90} s={1.25 + z * 0.35} f={f} blink={0} feel="scared" pitch={0.4} look={[0, -0.9]} L={[-84, -350]} Rr={[84, -350]} lr={8} rr={-8} />;
  if (f < a) return <S><Cam f={f} keys={[[0, 960, 620, 1.1], [a, 960, 600, 1.35]]}><HomeIn />{G(0)}</Cam></S>;
  if (f < b || f >= d) return <S><Cam f={f} keys={f < b ? [[a, 940, 470, 1.2], [b, 940, 470, 1.5]] : [[d, 940, 470, 1.5], [E(sc), 940, 480, 1.25]]}><Chhed k={1} f={f} look={[0, f < b ? 0.7 : 0.2]} blink={f >= d && [22, 34, 70].some(q => f - d > q && f - d < q + 5) ? 1 : 0} /></Cam></S>;
  if (f < c) return <S><svg width={956} height={1080} viewBox="480 0 956 1080"><HomeIn />{G(0)}</svg><svg x={964} width={956} height={1080} viewBox="462 0 956 1080"><Chhed k={1} f={f} look={[-0.6, 0.4]} /></svg><path d="M960,0 V1080" stroke="#ffe23d" strokeWidth={14} /></S>;
  const k = ip(f, [c, c + 7], [0, 1]); return <S dy={shk(f, c + 6, 26, 16)}><Cam f={f} keys={[[c, 960, 540, 1.05], [d, 960, 640, 1.12]]}><HomeIn /><g transform={`translate(${960 + k * 330} ${980 - k * 90}) rotate(${-86 * k})`}><Person who="gopu" x={0} y={0} s={1.2} f={0} air blink={1} feel="wow" L={[-150, -330]} Rr={[150, -330]} lr={-60} rr={60} /></g><Puff x={960} y={970} k={(f - c - 5) / 20} s={1.2} />{k === 1 && <g transform={`translate(740 640)`}>{[0, 1, 2, 3].map(i => { const q = f * 0.12 + i * 1.57; return <g key={i} transform={`translate(${Math.cos(q) * 150} ${Math.sin(q) * 40}) scale(1.2)`}><path d="M0,-24 L7,-8 L24,-7 L11,4 L15,21 L0,12 L-15,21 L-11,4 L-24,-7 L-7,-8Z" fill="#ffe23d" stroke={LINE} strokeWidth={5} strokeLinejoin="round" /></g>; })}</g>}{f > c + 4 && <Pop f={f} t={c + 4} x={1290} y={420}><Word x={0} y={0} t="DHADAAM!" size={140} r={-7} /></Pop>}</Cam></S>; };

// 1.6 the smell of hot rice, and a cold stove
const Mehekta: V = ({f, sc}) => { const a = wd(sc, 'चूल्हा', 1, 0.62) - 4, b = wd(sc, 'पूरे', 1, 0.35);
  if (f < a) return <S><Cam f={f} keys={[[0, 960, 560, 1.12], [b - 6, 960, 560, 1.16], [b + 14, 960, 540, 1], [a, 960, 540, 1.05]]}><HomeIn /><Mehek f={f} d="M-40,300 C260,120 420,520 700,360 C900,240 980,420 1010,560 C1060,720 1380,300 1960,420" o={ip(f, [4, 24], [0, 1])} />
    <Person who="dadi" x={420} y={1020} s={1} f={f} blink={bl(f)} feel="wow" turn={0.4} pitch={0.3} look={[0.6, -0.4]} L={[-120, -230]} Rr={[110, -350]} /><Person who="chutki" x={1010} y={1030} s={1.12} f={f} feel="happy" pitch={0.8 + Math.sin(f * 0.5) * 0.15} turn={-0.2} talk={f < b ? talk(sc, f) : 0} L={[-120, -300]} Rr={[120, -300]} lr={-30} rr={30} />
    <g transform={`translate(1500 1010) rotate(8)`}><Person who="gopu" x={0} y={0} s={1} f={f} feel="wow" turn={-0.5} pitch={0.4} look={[-0.6, -0.4]} L={[-60, -330]} Rr={[100, -170]} lr={20} /></g></Cam></S>;
  return <S><Cam f={f} keys={[[a, 960, 600, 1.12], [E(sc), 960, 690, 1.45]]}><rect width={1920} height={800} fill="#7a4d5c" /><path d={Array.from({length: 30}, (_, i) => `M${-20 + i * 68},760 l16,-24 l16,24`).join('')} stroke="#ffe8c8" strokeWidth={6} fill="none" opacity={0.7} /><path d="M0,800 H1920 V1080 H0Z" fill="#5a3a50" stroke={LINE} strokeWidth={6} /><path d="M300,330 H760" stroke={LINE} strokeWidth={24} /><path d="M300,330 H760" stroke="#a8704e" strokeWidth={14} /><Dabba x={400} y={320} s={0.9} /><Dabba x={560} y={320} s={0.7} /><Mehek f={f} d="M-40,260 C400,60 700,420 1100,240 C1400,120 1600,300 1960,180" o={0.6} />
    <Chulha x={960} y={930} s={1.55} pot /><g transform={`translate(0 ${Math.sin(f * 0.1) * 3})`}><Mouse x={970} y={565} s={1.05} f={f * 0.2} nap /></g>{[0, 1, 2].map(i => { const p = (f * 0.012 + i / 3) % 1; return <g key={i} opacity={1 - p}><Word x={1100 + p * 60} y={500 - p * 170} t="z" size={46 + p * 44} c="#fff" /></g>; })}</Cam></S>; };

// 1.7 Dadi hides yesterday's rotis from the ghost
const Roti: V = ({f, sc}) => { const a = wd(sc, 'भूख', 1, 0.45), b = wd(sc, 'रोटी', 1, 0.8), t = talk(sc, f); const k = ip(f, [b - 26, b - 8], [0, 1]); return (
  <S><Cam f={f} keys={[[0, 960, 560, 1.2], [a, 960, 540, 1.04], [b - 26, 960, 540, 1.04], [b, 960, 600, 1.4], [E(sc), 960, 600, 1.45]]}><HomeIn /><Person who="gopu" x={470} y={1010} s={0.98} f={f} feel="scared" turn={0.6} look={[0.8, f < b - 20 ? -0.4 : 0.2]} L={[-74, -350]} Rr={[74, -350]} lr={8} rr={-8} /><Person who="chutki" x={1440} y={1020} s={0.98} f={f} feel={f > b ? 'happy' : 'wow'} turn={-0.6} look={[-0.8, 0]} />
    <Person who="dadi" x={960} y={1030} s={1.14} f={f} feel={f > b - 10 ? 'scared' : 'wow'} pitch={f < b - 26 ? 0.4 : 0} look={[k ? Math.sin(f * 0.2) : 0.2, f < b - 26 ? -0.8 : 0]} talk={t} L={f < b - 26 ? [-150, -400] : [-66 - 60 * (1 - k), -250]} lr={-20} Rr={f < b - 26 ? [150, -400] : [66 + 60 * (1 - k), -250]} rr={20} hold={k > 0 ? <Dabba x={0} y={-170 + (1 - k) * -40} s={1.1 * Math.min(1, k * 2)} /> : undefined} />
    {f > b && <Pop f={f} t={b} x={1400} y={345}><Word x={0} y={0} t="Meri Hai!" size={84} r={6} /></Pop>}</Cam></S>); };

// 1.8 two shadows on the roof; torches wake up in the village
const DoChor: V = ({f, sc}) => { const a = wd(sc, 'दो', 1, 0.35), b = wd(sc, 'पूरा', 1, 0.75), x1 = 620 + Math.min(f, a) * 0.5, k = ip(f, [a - 8, a + 14], [2300, 1330]); return (
  <S><Cam f={f} keys={[[0, 700, 560, 1.35], [a - 10, 760, 560, 1.35], [a + 16, 960, 540, 1], [b, 960, 540, 1], [E(sc), 960, 620, 1.18]]}>
    <Chhat f={f} top={620} moon={[1000, 330, 250]}><Visitor x={x1} y={620} s={1.02} f={f} />
      <Walk x={k} y={620} s={1.06} f={f} kind="chhaya" flip still={f > a + 14} look={[0, 0]} /><path d="M0,694 H1920 V1080 H0Z" fill="#101a3c" opacity={0.55} />
      {[180, 420, 690, 930, 1200, 1460, 1730].map((x, i) => { const q = pop(f, b + i * 6); return q > 0 ? <g key={x} transform={`translate(${x} ${980 + (i % 2) * 40}) scale(${q})`}><Mashaal x={0} y={0} s={0.8} f={f + i * 9} r={(i % 3 - 1) * 6} /></g> : null; })}</Chhat></Cam></S>); };

// ---------- section 2 ----------
// 2.1 the headman: turban ... bucket
const Subah: V = ({f, sc}) => { const a = wd(sc, 'मुखिया', 1, 0.35), b = wd(sc, 'बाल्टी', 1, 0.9), z = shk(f, b, 12); return (
  <S dy={z}><Cam f={f} keys={[[0, 960, 540, 1.05], [a - 8, 1230, 420, 1.7], [a + 24, 1240, 420, 1.8], [b - 4, 1200, 860, 2], [b + 22, 1200, 860, 2.05], [E(sc) + 12, 960, 540, 1.1]]}><Village hz={640} houses={[[330, 930, 1.75]]} />
    <Person who="dadi" x={490} y={1000} s={1} f={f} feel="wow" turn={0.6} look={[0.9, f > b - 6 ? 0.8 : 0]} L={[-110, -200]} Rr={[92, -340]} rr={-8} /><Man x={1180} y={1010} s={1.12} f={f} feel="cross" turn={-0.5} look={[-0.8, 0]} {...MUK} L={[-120, -170]} Rr={[120, -170]} lh="fist" rh="fist" /><Balti x={1180 + 48} y={1026} s={0.94} /></Cam></S>); };
// 2.2 "don't laugh"
const HasnaMat: V = ({f, sc}) => { const a = wd(sc, 'जूता', 1, 0.45), b = wd(sc, 'चीज़', 1, 0.85), t = talk(sc, f), st = f > b ? Math.abs(Math.sin((f - b) * 0.35)) * 40 : 0; return (
  <S dy={f > b ? shk(f, b, 10, 10) : 0}><Cam f={f} keys={[[0, 1435, 460, 1.55], [a - 8, 1435, 470, 1.58], [a + 12, 960, 540, 1.05], [b, 1000, 600, 1.15], [E(sc), 1060, 620, 1.14]]}><Village hz={640} houses={[[330, 860, 1.35], [1750, 800, 1]]} />
    <Person who="gopu" x={330} y={1010} s={0.96} f={f} feel="happy" turn={0.6} L={[40, -330]} Rr={[70, -320]} lr={30} rr={-20} /><Person who="dadi" x={640} y={1020} s={1} f={f} feel={f > a ? 'happy' : 'wow'} turn={0.6} look={[0.8, 0.6]} L={[-110, -200]} Rr={[40, -365]} rr={-30} />
    <Man x={1180} y={1016} s={1.12} f={f} feel="cross" turn={-0.4} look={[-0.7, 0]} talk={t} {...MUK} L={[-150, -330]} lh="point" lr={-20} Rr={[118, -180]} rh="fist" /><g transform={`translate(0 ${-st})`}><Balti x={1230} y={1032} s={0.94} r={f > b ? Math.sin((f - b) * 0.35) * 7 : 0} /></g>
    {f > a && <Bubble x={1590} y={330} rx={220} ry={170} to={[1330, 480]}><Joota x={1590} y={330} s={1.7} /><g stroke="#e8343e" strokeWidth={22} strokeLinecap="round" opacity={ip(f, [a + 14, a + 20], [0, 1])}><path d="M1490,240 L1690,420 M1690,240 L1490,420" /></g></Bubble>}
    {f > b && <Pop f={f} t={b} x={1450} y={800}><Word x={0} y={0} t="KHAN! KHAN!" size={86} r={8} c="#a9e2ff" /></Pop>}</Cam></S>); };
// 2.4 only the left feet
const Baayin: V = ({f, sc}) => { const a = wd(sc, 'नज़र', 1, 0.35), b = wd(sc, 'बाईं', 1, 0.75), Y = 900, s = 0.92, X = [330, 650, 970, 1290, 1610]; return (
  <S><Cam f={f} keys={[[0, 960, 540, 1.02], [a, 960, 560, 1.05], [a + 22, 500, 830, 2], [b - 6, 1430, 830, 2], [b + 18, 960, 540, 1.02], [E(sc), 960, 540, 1]]}><Village hz={600} houses={[[250, 760, 1.1], [1660, 760, 1.1]]} />
    {LOG.map((w, i) => <g key={i}><Man x={X[i]} y={Y} s={s} f={f + i * 23} feel={i % 2 ? 'scared' : 'wow'} look={[0, 0.8]} pitch={-0.3} {...w} L={[-100, -170]} Rr={[100, -170]} />{i === 1 ? <Balti x={X[i] + 38} y={Y + 12} s={0.76} /> : <Bare x={X[i]} y={Y} s={s} />}
      {f > b && <g transform={`translate(${X[i] + 38} ${Y + 100 + Math.sin(f * 0.25 + i) * 10}) scale(${pop(f, b + i * 4)})`}><path d="M0,-66 L44,-8 H18 V50 H-18 V-8 H-44Z" fill="#ffe23d" stroke={LINE} strokeWidth={8} strokeLinejoin="round" /></g>}</g>)}
    <Person who="chutki" x={820} y={1075} s={0.72} f={f} feel="wow" turn={Math.sin(f * 0.04) * 0.6} pitch={-0.4} look={[Math.sin(f * 0.04), 0.5]} lean={8} talk={say(sc, f, b - 20)} L={[-60, -150]} Rr={[150, -250]} rh="point" rr={50} /></Cam></S>); };
// 2.5 Dadi's idea of the ghost
const EkPair: V = ({f, sc}) => { const a = wd(sc, 'भूत', 1, 0.5), t = talk(sc, f); return (
  <S><Cam f={f} keys={[[0, 520, 560, 1.4], [a - 8, 540, 560, 1.4], [a + 10, 960, 540, 1], [E(sc), 960, 540, 1.05]]}><Rays x={1300} y={520} f={f} a="#4a3a9a" b="#5d4cb8" /><Person who="dadi" x={470} y={1050} s={1.24} f={f} feel="scared" turn={0.4} look={[0.8, -0.1]} talk={t} L={[-150, -430]} Rr={[150, -430]} lr={-30} rr={30} />{f > a - 6 && <Pop f={f} t={a - 6} x={1300} y={960} s={1.3}><Bhoot1 x={0} y={0} s={1.02} f={f} /></Pop>}</Cam></S>); };
// 2.6 the whole village asks Dadi
const Binti: V = ({f, sc}) => { const a = wd(sc, 'दादी', 1, 0.2), b = wd(sc, 'पकड़ो', 1, 0.9), t = say(sc, f, a - 4); return (
  <S><Cam f={f} keys={[[0, 960, 560, 1.1], [a + 40, 960, 550, 1.08], [b - 30, 960, 540, 1], [E(sc), 960, 540, 1.04]]}><Village hz={640} houses={[[190, 850, 1.3], [1780, 780, 0.95]]} />
    {[[1500, DUD], [1740, KIS], [1270, NAI]].map(([x, w]: any, i) => <g key={i}><Man x={x} y={950 + i * 14} s={0.86} f={f + i * 31} feel="scared" turn={-0.5} look={[-0.8, 0]} {...w} L={[-24, -250]} Rr={[24, -250]} /><Jod x={x} y={950 + i * 14 - 226} s={0.95} /></g>)}
    <Man x={960} y={1030} s={1.06} f={f} feel="scared" turn={-0.5} look={[-0.8, 0]} talk={t} {...HAL} L={[-24, -250]} Rr={[24, -250]} /><Jod x={960} y={1030 - 272} s={1.15} />
    <Person who="dadi" x={440} y={1030} s={1.1} f={f} feel="wow" turn={0.6} look={[0.8, 0]} L={[-110, -200]} Rr={[70, -340]} rr={-8} /></Cam></S>); };
// 2.7 "double laddoos"
const Double: V = ({f, sc}) => { const a = wd(sc, 'कान', 1, 0.5), b = wd(sc, 'लड्डू', 1, 0.75), c = wd(sc, 'डबल', 1, 0.8); return (
  <S><Cam f={f} keys={[[0, 960, 560, 1.1], [a, 860, 480, 1.45], [b, 820, 420, 1.6], [c + 10, 960, 520, 1.1], [E(sc), 960, 520, 1.15]]}><Rays x={820} y={480} f={f} a="#f3a24e" b="#ffc97e" />
    <Person who="dadi" x={800} y={1050} s={1.3} f={f} blink={0} feel={f < a ? 'cross' : f < b ? 'wow' : 'happy'} turn={0.1} look={[0.6, 0]} talk={f < a ? 0.4 : 0} L={f < a ? [-150, -380] : [-90, -330]} lr={f < a ? -20 : 10} Rr={f < a ? [110, -200] : [100, -330]} />
    {f > b && [-1, 1].map(d => <Laddoo key={d} x={800 + d * 57 + 3} y={1050 - 562 + 11} r={38} />)}
    <Man x={1190} y={1056} s={1.24} f={f} feel={f < a ? 'wow' : 'happy'} turn={-0.9} look={[-0.9, 0]} lean={f < a ? 0 : -9} talk={say(sc, f, a)} {...HAL} L={[-150, -420]} lr={-30} Rr={[120, -190]} />
    {f > b && [[1520, 300], [1690, 420], [1500, 500], [1700, 230]].slice(0, f > c ? 4 : 2).map(([x, y], i) => <Pop key={i} f={f} t={i > 1 ? c : b} x={x} y={y}><Laddoo x={0} y={0} r={74} /></Pop>)}{f > c && <Pop f={f} t={c} x={1600} y={690}><Word x={0} y={0} t="x2" size={150} /></Pop>}</Cam></S>); };
// 2.8 hero Dadi
const Hero: V = ({f, sc}) => { const a = wd(sc, 'पकड़', 1, 0.75), t = talk(sc, f), up = ip(f, [a - 14, a - 4, a + 2], [0, -90, 0]); return (
  <S dy={shk(f, a + 2, 24, 16)}><Cam f={f} keys={[[0, 960, 560, 1.2], [a - 6, 960, 560, 1.15], [a + 6, 960, 540, 1], [E(sc), 960, 520, 1.12]]}><Rays x={960} y={520} f={f * 2} a="#d8433f" b="#f2694a" /><Person who="dadi" x={960} y={1050} s={1.42} f={f} feel="brave" talk={t} look={[0, 0]} L={[-116, -230]} lh="fist" lr={-150} Rr={[190, -300 + up * 0.7]} rh="fist" rr={10} hold={<Lathi x={190} y={-150 + up} l={560} />} />{f > a && <Puff x={1230} y={1030} k={(f - a - 2) / 18} s={0.8} />}{f > a && <Pop f={f} t={a} x={440} y={420}><Word x={0} y={0} t="THAK!" size={150} r={-9} /></Pop>}</Cam></S>); };
// 2.9 seven young plants nobody planted
export const SAAT: [number, number, number][] = [[250, 900, 1.25], [560, 960, 1.05], [820, 880, 1.3], [1120, 980, 1.1], [1330, 860, 1.2], [1580, 950, 1.1], [1760, 850, 1.05]];
const Paudhe: V = ({f, sc}) => { const a = wd(sc, 'सात', 1, 0.45), b = wd(sc, 'दादी', 1, 0.7); return (
  <S><Cam f={f} keys={[[0, 960, 480, 1.35], [a - 8, 960, 500, 1.25], [a + 10, 960, 540, 1], [b, 960, 540, 1], [E(sc), 960, 540, 1.05]]}><Village hz={620} houses={[[960, 720, 1.25]]} />
    {SAAT.map(([x, y, s], i) => <Paudha key={i} x={x} y={y} s={s} f={f} k={1} />)}<Person who="chutki" x={960} y={800} s={0.72} f={f} feel="wow" look={[Math.sin(f * 0.05) * 0.9, 0.6]} pitch={-0.2} turn={Math.sin(f * 0.05) * 0.5} L={[-60, -170]} Rr={[50, -308]} rh="point" rr={-30} />
    {f > a && SAAT.map(([x, y, s], i) => <Pop key={i} f={f} t={a + i * 5} x={x} y={y - 178 * s}><circle r={40} fill="#ffe23d" stroke={LINE} strokeWidth={7} /><Word x={0} y={18} t={`${i + 1}`} size={52} c="#fff" /></Pop>)}</Cam></S>); };

export const CHHAT_A: Record<string, V> = {ck_1_2: Meri, ck_1_3: Kadam, ck_1_4: Sarka, ck_1_5: Behosh, ck_1_6: Mehekta, ck_1_7: Roti, ck_1_8: DoChor, ck_2_1: Subah, ck_2_2: HasnaMat, ck_2_4: Baayin, ck_2_5: EkPair, ck_2_6: Binti, ck_2_7: Double, ck_2_8: Hero, ck_2_9: Paudhe};
