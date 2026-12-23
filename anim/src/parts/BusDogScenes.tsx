import React from 'react';
import {Easing, random} from 'remotion';
import {Scene} from '../types';
import {ip, lerp, P} from './ElephantRig';
import {Svg} from './ZombieScenes';
import {Human, INK, Rays, Star, Txt} from './RaccoonRig';
import {Dog} from './KuttaScenes';

// "The Dog Who Rides the Bus Alone" (bus_dog_en, English channel, 2026-12-23). True story, Seattle 2015: Eclipse first
// boarded the D Line bus alone when her owner paused at the stop, knew to take "the red one", got off at the Belltown
// dog park a few stops later, and rode solo again after that (NPR, CBC). English caption box at y 1385-1470: characters
// stay between the title and the box. Whole characters in frame, natural proportions, idle motion.
type V = {f: number; dur: number; sc: Scene; fps: number};
const at = (sc: Scene, w: string, n = 1, fallback = 40) => { const h = sc.words.filter(x => x[0].toLowerCase().includes(w))[n - 1]; return h ? Math.max(0, Math.round((h[1] - sc.start + (sc.start > 0 ? 0.25 : 0)) * 30)) : fallback; };
const back = Easing.out(Easing.back(1.8)), out3 = Easing.out(Easing.cubic), io = Easing.inOut(Easing.quad);
const Cam: React.FC<{x?: number; y?: number; z?: number; cx?: number; cy?: number; children: React.ReactNode}> = ({x = 0, y = 0, z = 1, cx = 540, cy = 1050, children}) => <g transform={`translate(${cx + x} ${cy + y}) scale(${z}) translate(${-cx} ${-cy})`}>{children}</g>;
const ECL = {base: '#3a3446', hi: '#5c546c', lo: '#221e2c', cream: '#4a4458'};
const Eclipse: React.FC<{x: number; y: number; s: number; f: number; mood?: 'soft' | 'happy' | 'sly' | 'scared'; mouth?: 'smile' | 'pant' | 'flat' | 'o'; look?: P; tilt?: number; hop?: number; wag?: number; glasses?: boolean}> = ({glasses, ...p}) => (
  <g><Dog {...p} coat={ECL} floppy spot={false} ear={0} wag={p.wag ?? 0.6} />
    {glasses && <g transform={`translate(${p.x} ${p.y - 430 * p.s - (p.hop || 0)}) scale(${p.s})`} fill="none" stroke={INK} strokeWidth={9}><circle cx={-56} cy={-36} r={42} fill="rgba(200,240,255,0.35)" /><circle cx={56} cy={-36} r={42} fill="rgba(200,240,255,0.35)" /><path d="M-14,-38 h28" /></g>}
  </g>
);

// ---------- sets ----------
const City: React.FC<{f: number; dx?: number; children?: React.ReactNode}> = ({f, dx = 0, children}) => {
  const wrap = (x: number, k: number) => ((((x - dx * k) % 1500) + 1500) % 1500) - 200;
  return <g>
    <rect width={1080} height={1920} fill="#8fd8ff" />{[[160, 260], [720, 200]].map(([cx, cy], i) => <g key={i} fill="#fff" transform={`translate(${wrap(cx + f * 0.5, 0.2)} ${cy})`}><ellipse rx={120} ry={30} /><circle cx={-30} cy={-20} r={40} /><circle cx={30} cy={-30} r={50} /></g>)}
    {[[60, 820, 160, '#7aa6d8'], [250, 700, 140, '#9ab8e0'], [430, 780, 170, '#7aa6d8'], [640, 650, 130, '#9ab8e0'], [810, 760, 180, '#7aa6d8'], [1010, 690, 150, '#9ab8e0'], [1200, 800, 160, '#7aa6d8']].map(([x, top, w, c], i) => <g key={i} transform={`translate(${wrap(x as number, 0.35)} 0)`}><rect x={0} y={top as number} width={w as number} height={1320 - (top as number)} fill={c as string} />{Array.from({length: 6}).map((_, r) => <rect key={r} x={20} y={(top as number) + 30 + r * 70} width={(w as number) - 40} height={30} fill="#d8ecff" opacity={0.6} />)}</g>)}
    <g transform={`translate(${wrap(560, 0.35)} 0)`} stroke={INK} strokeWidth={7}><path d="M-12,1320 L-30,760 L30,760 L12,1320 Z" fill="#e0e6ef" /><ellipse cx={0} cy={740} rx={110} ry={30} fill="#f0f4fa" /><path d="M-6,710 L0,600 L6,710 Z" fill="#e0e6ef" /></g>
    <rect y={1320} width={1080} height={70} fill="#c9ccd6" stroke={INK} strokeWidth={6} /><rect y={1390} width={1080} height={540} fill="#5a5e6e" />{[0, 1, 2, 3, 4].map(i => <rect key={i} x={wrap(i * 300, 1)} y={1620} width={140} height={20} fill="#ffe23d" />)}
    {children}
  </g>;
};
const Bus: React.FC<{x: number; y: number; s: number; f: number; door?: number; children?: React.ReactNode}> = ({x, y, s, f, door = 0, children}) => {
  const bob = Math.sin(f * 0.4) * 2;
  return <g transform={`translate(${x} ${y + bob}) scale(${s})`} stroke={INK} strokeWidth={9} strokeLinejoin="round">
    <rect x={-560} y={-520} width={1120} height={460} rx={60} fill="#e8333f" /><rect x={-560} y={-170} width={1120} height={40} fill="#b8202c" stroke="none" />
    {[-430, -230, 130, 330].map(wx => <rect key={wx} x={wx} y={-460} width={170} height={200} rx={20} fill="#bfe8ff" />)}
    <clipPath id="bdwin"><rect x={-30} y={-460} width={140} height={200} rx={16} /></clipPath>
    <rect x={-30} y={-460} width={140} height={200} rx={16} fill="#bfe8ff" />
    <g clipPath="url(#bdwin)">{children}</g>
    <rect x={-500} y={-130} width={150} height={0} />
    <g><rect x={-120 - 0} y={-470} width={110} height={410} fill="#2a2a3a" /><rect x={-120} y={-470} width={110 * (1 - door)} height={410} fill="#ffd0d4" stroke={INK} strokeWidth={6} /></g>
    <rect x={430} y={-500} width={110} height={70} rx={10} fill="#1b1a2b" /><Txt x={485} y={-448} s={52} fill="#ffe23d">D</Txt>
    {[-360, 360].map(wx => <g key={wx}><circle cx={wx} cy={-60} r={70} fill="#2a2a3a" /><circle cx={wx} cy={-60} r={30} fill="#9a9aae" /></g>)}
    <rect x={540} y={-260} width={30} height={60} rx={8} fill="#ffe86a" />
  </g>;
};
const Interior: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => <g>
  <rect width={1080} height={1920} fill="#ffe0a8" />
  {[0, 1].map(i => <g key={i}><rect x={80 + i * 520} y={640} width={400} height={300} rx={26} fill="#8fd8ff" stroke={INK} strokeWidth={10} />{[0, 1, 2].map(j => <rect key={j} x={((j * 220 - f * 8) % 900 + 900) % 900 - 100 + 80 + i * 520} y={760} width={90} height={180} fill="#7aa6d8" opacity={0.7} />)}</g>)}
  <path d="M0,600 H1080" stroke="#c9a86a" strokeWidth={16} /><path d="M0,560 H1080" stroke="#9a9aae" strokeWidth={10} />
  {[200, 460, 720, 980].map(x => <path key={x} d={`M${x},560 v60`} stroke="#9a9aae" strokeWidth={8} />)}
  <rect y={1300} width={1080} height={640} fill="#7a7e8e" /><path d="M0,1300 H1080" stroke={INK} strokeWidth={8} />
  {children}
</g>;
const Seat: React.FC<{x: number; y?: number}> = ({x, y = 1300}) => <g stroke={INK} strokeWidth={9} strokeLinejoin="round"><rect x={x - 150} y={y - 380} width={300} height={300} rx={30} fill="#3a6ad0" /><rect x={x - 170} y={y - 110} width={340} height={70} rx={20} fill="#2a5ab8" /><rect x={x - 20} y={y - 40} width={40} height={40} fill="#5a5e6e" /></g>;

// 1: alone on a bus seat, passengers amazed
const BdHook: React.FC<V> = ({f, sc}) => {
  const ow = at(sc, 'owner', 1, 103), le = at(sc, 'leash', 1, 128), q = ip(f, [ow - 4, ow + 6], [0, 1], back);
  return <Svg><Interior f={f}><Cam z={1 + 0.04 * f / 140} cy={1100}>
    <Seat x={540} /><Seat x={180} /><Seat x={900} />
    <Eclipse x={540} y={1190} s={0.62} f={f} mood="happy" mouth="pant" look={[0.6, 0]} tilt={6} />
    <Human x={180} y={1330} s={0.56} f={f} kind="clerk" alt mood="scared" mouth="shock" look={[1, 0]} lh={[-120, -560]} rh={[120, -560]} lb={60} rb={-60} />
    <Human x={900} y={1330} s={0.56} f={f} kind="boy" shirtC="#2fa05a" mood="happy" mouth="smile" look={[-1, 0]} lh={[-130, -300]} rh={[90, -520]} rb={-50} />
    {q > 0.01 && <g transform={`translate(540 ${760 + Math.sin(f * 0.3) * 6}) scale(${q})`}><rect x={-180} y={-56} width={360} height={100} rx={26} fill="#fff" stroke={INK} strokeWidth={8} /><Txt x={0} y={20} s={56} fill="#e0303f">{f > le - 3 ? 'No Leash!' : 'No Owner!'}</Txt></g>}
  </Cam></Interior></Svg>;
};

// 2: Eclipse on the sidewalk, Seattle behind, her name on a tag
const BdMeet: React.FC<V> = ({f, sc}) => {
  const ec = at(sc, 'eclipse', 1, 18), se = at(sc, 'seattle', 1, 60), k = ip(f, [ec - 3, ec + 6], [0, 1], back), ks = ip(f, [se - 3, se + 6], [0, 1], back);
  return <Svg><City f={f}><Cam z={1.02} cy={1050}>
    <Eclipse x={540} y={1360} s={0.82} f={f} mood="happy" mouth="pant" wag={1} />
    {k > 0.01 && <g transform={`translate(540 ${1300}) scale(${k})`}><rect x={-160} y={-48} width={320} height={86} rx={18} fill="#ffe23d" stroke={INK} strokeWidth={8} /><Txt x={0} y={18} s={56} fill={INK}>ECLIPSE</Txt></g>}
    {ks > 0.01 && <g transform={`translate(540 ${700}) scale(${ks})`}><rect x={-160} y={-50} width={320} height={90} rx={22} fill="#fff" stroke={INK} strokeWidth={8} /><Txt x={0} y={18} s={56} fill="#2a7ad0">Seattle</Txt></g>}
  </Cam></City></Svg>;
};

// 3: the owner pauses at the stop (looking at his phone); the red bus pulls in; Eclipse does not wait
const BdStop: React.FC<V> = ({f, sc}) => {
  const ca = at(sc, 'came', 1, 110), wa = at(sc, 'wait', 1, 175), arrive = ip(f, [ca - 30, ca], [0, 1], out3), door = ip(f, [ca + 4, ca + 14], [0, 1]);
  return <Svg><City f={f}><Cam z={1.02} cy={1050}>
    <Bus x={lerp(1700, 560, arrive)} y={1380} s={0.62} f={f} door={door} />
    <g stroke={INK} strokeWidth={8}><rect x={70} y={860} width={20} height={520} fill="#6a6e7e" /><rect x={30} y={820} width={110} height={80} rx={14} fill="#2a7ad0" /><Txt x={85} y={874} s={44} fill="#fff">BUS</Txt></g>
    <Human x={230} y={1390} s={0.66} f={f} kind="boy" shirtC="#6a6e8e" mood="soft" mouth="flat" look={[-0.4, 0.8]} rh={[60, -520]} rb={-40} lh={[-150, -300]} held={<g transform="translate(70 -560)"><rect x={-30} y={-50} width={60} height={100} rx={10} fill="#1b1a2b" stroke={INK} strokeWidth={5} /></g>} />
    <Eclipse x={480} y={1390} s={0.5} f={f} mood={f > wa - 6 ? 'sly' : 'soft'} mouth={f > wa - 6 ? 'smile' : 'pant'} look={[1, 0]} tilt={f > ca ? 8 : 0} />
  </Cam></City></Svg>;
};

// 4: she hops aboard; the owner turns too late; the bus is red
const BdBoard: React.FC<V> = ({f, sc}) => {
  const ho = at(sc, 'hopped', 1, 20), re = at(sc, 'red', 1, 135), hop = ip(f, [ho - 4, ho + 12], [0, 1], io), go = ip(f, [ho + 30, re - 6], [0, 1], Easing.in(Easing.quad)), g = ip(f, [re - 4, re + 6], [0, 1], back);
  const dx = Math.sin(hop * Math.PI) * 120;
  return <Svg><City f={f}><Cam z={1.02} cy={1050}>
    <Bus x={560 - go * 1300} y={1380} s={0.62} f={f} door={hop < 1 ? 1 : 1 - ip(f, [ho + 14, ho + 24], [0, 1])}>{hop >= 1 && <Eclipse x={45} y={-250} s={0.32} f={f} mood="happy" mouth="pant" />}</Bus>
    {hop < 1 && <Eclipse x={lerp(480, 520, hop)} y={1390 - dx} s={0.5} f={f} mood="happy" mouth="pant" look={[1, -0.4]} />}
    <Human x={230} y={1390} s={0.66} f={f} kind="boy" shirtC="#6a6e8e" mood={hop > 0.5 ? 'scared' : 'soft'} mouth={hop > 0.5 ? 'shock' : 'flat'} look={[1, 0]} lh={hop > 0.5 ? [-120, -620] : [-150, -300]} rh={[170, -400]} lb={hop > 0.5 ? 60 : 24} />
    {g > 0.01 && <g transform={`translate(560 ${760 + Math.sin(f * 0.3) * 6}) scale(${g})`}><rect x={-200} y={-60} width={400} height={110} rx={28} fill="#e8333f" stroke={INK} strokeWidth={9} /><Txt x={0} y={22} s={64} fill="#fff">The Red One!</Txt></g>}
  </Cam></City></Svg>;
};

// 5: the bus stops at the DOG PARK sign; she hops out into the green
const Park: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => <g>
  <rect width={1080} height={1920} fill="#8fd8ff" /><circle cx={880} cy={760} r={80} fill="#ffe86a" stroke="#ffb02e" strokeWidth={8} />
  {[[120, 1000], [330, 960], [760, 990], [980, 970]].map(([x, y], i) => <g key={i} stroke={INK} strokeWidth={7}><rect x={x - 14} y={y} width={28} height={330} fill="#a8642c" /><circle cx={x} cy={y - 60} r={110 + (i % 2) * 20} fill={i % 2 ? '#2f9e5a' : '#38b46a'} /></g>)}
  <rect y={1300} width={1080} height={640} fill="#6fd060" /><path d="M0,1300 H1080" stroke={INK} strokeWidth={8} />
  {children}
</g>;
const BdPark: React.FC<V> = ({f, sc}) => {
  const of = at(sc, 'off', 1, 60), pk = at(sc, 'park', 1, 100), arrive = ip(f, [0, of - 10], [0, 1], out3), out = ip(f, [of - 2, of + 14], [0, 1], io), sign = ip(f, [pk - 4, pk + 6], [0, 1], back);
  return <Svg><Park f={f}><Cam z={1.02} cy={1050}>
    <g stroke={INK} strokeWidth={8}><rect x={150} y={900} width={22} height={420} fill="#6a6e7e" /><rect x={40} y={800} width={250} height={120} rx={16} fill="#2fa05a" transform={`rotate(${(1 - sign) * -8} 160 860)`} /><Txt x={165} y={882} s={52} fill="#fff">DOG PARK</Txt></g>
    <Bus x={lerp(-700, 600, arrive)} y={1380} s={0.62} f={f} door={out > 0 ? 1 : 0}>{out <= 0 && <Eclipse x={45} y={-250} s={0.32} f={f} mood="happy" mouth="pant" />}</Bus>
    {out > 0 && <Eclipse x={lerp(530, 420, out)} y={1380 - Math.sin(out * Math.PI) * 130} s={0.52} f={f} mood="happy" mouth="pant" wag={1.2} look={[-0.6, 0]} />}
    {out >= 1 && [0, 1, 2].map(i => <path key={i} d="M0,-30 Q-26,-60 -40,-30 Q-50,0 0,40 Q50,0 40,-30 Q26,-60 0,-30 Z" transform={`translate(${340 + i * 90} ${980 - ((f - of) * 4 + i * 40) % 160}) scale(0.6)`} fill="#ff5a8a" stroke={INK} strokeWidth={7} />)}
  </Cam></Park></Svg>;
};

// 6: the owner arrives out of breath; she is already playing with a ball
const BdOwner: React.FC<V> = ({f, sc}) => {
  const fo = at(sc, 'found', 1, 30), run = ip(f, [0, fo], [0, 1], io), ball = Math.abs(Math.sin(f * 0.22));
  return <Svg><Park f={f}><Cam z={1.02} cy={1050}>
    <Human x={lerp(-150, 260, run)} y={1390} s={0.66} f={f} kind="boy" shirtC="#6a6e8e" mood={f > fo ? 'scared' : 'soft'} mouth={f > fo ? 'shock' : 'flat'} look={[1, 0.3]} tilt={f > fo ? 8 : 0} lh={f > fo ? [-80, -260] : [-160, -320 + Math.sin(f * 0.6) * 60]} rh={f > fo ? [80, -260] : [160, -320 - Math.sin(f * 0.6) * 60]} />
    {f > fo && [0, 1, 2].map(i => <path key={i} d="M0,-14 Q10,0 0,10 Q-10,0 0,-14 Z" transform={`translate(${300 + i * 26} ${880 + ((f * 3 + i * 20) % 60)}) scale(1.6)`} fill="#8fdcff" stroke="#3b87c0" strokeWidth={3} />)}
    <Eclipse x={720} y={1390 - ball * 50} s={0.55} f={f} mood="happy" mouth="pant" wag={1.4} look={[0.2, -0.8]} />
    <g transform={`translate(${720 + Math.sin(f * 0.11) * 60} ${940 - ball * 220})`} stroke={INK} strokeWidth={6}><circle r={34} fill="#d8ff3a" /><path d="M-30,-10 Q0,10 30,-10 M-30,10 Q0,-10 30,10" fill="none" stroke="#fff" strokeWidth={5} /></g>
  </Cam></Park></Svg>;
};

// 7: famous: passengers take selfies, hearts, a newspaper front page
const BdStar: React.FC<V> = ({f, sc}) => {
  const lv = at(sc, 'loved', 1, 120), paper = ip(f, [lv - 8, lv + 4], [0, 1], back);
  return <Svg><Interior f={f}><Cam z={1.02} cy={1100}>
    <Seat x={540} />
    <Eclipse x={540} y={1190} s={0.62} f={f} mood="happy" mouth="pant" glasses={false} />
    <Human x={180} y={1330} s={0.56} f={f} kind="clerk" alt mood="happy" mouth="smile" lh={[-60, -560]} rh={[120, -620]} held={<g transform="translate(120 -680)"><rect x={-34} y={-56} width={68} height={112} rx={10} fill="#1b1a2b" stroke={INK} strokeWidth={5} /></g>} />
    <Human x={900} y={1330} s={0.56} f={f} kind="boy" shirtC="#2fa05a" mood="happy" mouth="smile" lh={[-140, -620]} rh={[60, -560]} held={<g transform="translate(-140 -680)"><rect x={-34} y={-56} width={68} height={112} rx={10} fill="#1b1a2b" stroke={INK} strokeWidth={5} /></g>} />
    {f % 30 < 2 && <rect width={1080} height={1920} fill="#fff" opacity={0.22} />}
    {[0, 1, 2, 3].map(i => <path key={i} d="M0,-30 Q-26,-60 -40,-30 Q-50,0 0,40 Q50,0 40,-30 Q26,-60 0,-30 Z" transform={`translate(${380 + i * 110} ${900 - ((f * 3 + i * 30) % 140)}) scale(0.6)`} fill="#ff5a8a" stroke={INK} strokeWidth={7} />)}
  </Cam>
    {paper > 0.01 && <g transform={`translate(540 ${760}) scale(${paper}) rotate(-4)`}><rect x={-300} y={-110} width={600} height={210} rx={10} fill="#f4efe2" stroke={INK} strokeWidth={9} /><Txt x={0} y={-36} s={40} fill={INK}>SEATTLE NEWS</Txt><Txt x={0} y={44} s={64} fill="#e0303f">BUS DOG!</Txt></g>}
  </Interior></Svg>;
};

// 8: the question as two pictures
const Panel: React.FC<{y: number; k: number; c: string; hot: boolean; t: string; f: number; children: React.ReactNode}> = ({y, k, c, hot, t, f, children}) => (
  <g transform={`translate(540 ${y}) scale(${k * (hot ? 1.03 + Math.sin(f * 0.5) * 0.012 : 0.97)})`}><rect x={-450} y={-190} width={900} height={380} rx={46} fill={c} stroke={hot ? '#ffe23d' : INK} strokeWidth={16} />{children}
    <Txt x={180} y={30} s={70} fill="#fff" line={INK} lw={0.2}>{t}</Txt></g>
);
const BdAsk: React.FC<V> = ({f, sc}) => {
  const a = at(sc, 'smart', 1, 12), b = at(sc, 'impatient', 1, 60), ka = ip(f, [0, 10], [0, 1], back), kb = ip(f, [5, 15], [0, 1], back), on = f >= b - 3 ? 2 : f >= a - 3 ? 1 : 0;
  return <Svg><City f={f}>
    <Panel f={f} y={780} k={ka} c="#7b2fd0" hot={on === 1} t="SMART?"><Eclipse x={-250} y={170} s={0.36} f={f} mood="sly" mouth="smile" glasses /></Panel>
    <Panel f={f} y={1180} k={kb} c="#ff5a4a" hot={on === 2} t="IMPATIENT?"><Eclipse x={-260} y={170} s={0.36} f={f} mood="happy" mouth="pant" hop={Math.abs(Math.sin(f * 0.5)) * 30} /></Panel>
  </City></Svg>;
};
export const BUSDOG_VISUALS: Record<string, React.FC<V>> = {bd_hook: BdHook, bd_meet: BdMeet, bd_stop: BdStop, bd_board: BdBoard, bd_park: BdPark, bd_owner: BdOwner, bd_star: BdStar, bd_ask: BdAsk};
