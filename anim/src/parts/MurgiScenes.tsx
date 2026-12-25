import React from 'react';
import {Easing} from 'remotion';
import {Scene} from '../types';
import {ip, lerp} from './ElephantRig';
import {Svg} from './ZombieScenes';
import {INK, Txt} from './RaccoonRig';
import {at, back, out3, shake, Cam, Tag, Bang, Bubble, useId} from './DadiUlluScenes';
import {Theropod, Rooster, Stego, Sauropod, Pigeon, Ostrich, Croc, Lizard, Bone, Asteroid} from '../long/DinoRigs';

// "Kya Murgi Dinosaur Hai?" (murgi_dino_hi, Hindi channel, 2026-12-25). Searched question; feeds the dinosaur long video.
// Facts: birds descend from theropod dinosaurs and are counted as living dinosaurs (Natural History Museum London);
// T. rex collagen fragments matched chicken and ostrich more closely than alligator or lizard (Asara 2007, Organ 2008,
// Science; Harvard Gazette); chickens and theropods share scaly feet with three forward toes and claws (The Conversation).
// The hen is a distant cousin of T. rex, not its grandchild: the script says "rishtedaar".
type V = {f: number; dur: number; sc: Scene; fps: number};
const io = Easing.inOut(Easing.quad);

// a dark see-through copy of any drawing (the dinosaur shadow on the wall)
const Shade: React.FC<{op?: number; children: React.ReactNode}> = ({op = 0.5, children}) => {
  const id = 'md' + useId();
  return <g><defs><filter id={id}><feColorMatrix type="matrix" values={`0 0 0 0 0.16  0 0 0 0 0.08  0 0 0 0 0.26  0 0 0 ${op} 0`} /></filter></defs><g filter={`url(#${id})`}>{children}</g></g>;
};

// ---------- a bright desi courtyard: sky, sun, whitewashed wall, mud ground, a matka ----------
const Aangan: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => (
  <g>
    <rect width={1080} height={700} fill="#9ee0ff" /><circle cx={880} cy={300} r={74} fill="#ffe86a" /><circle cx={880} cy={300} r={110} fill="#fff6b0" opacity={0.4} />
    {[[180, 240], [560, 180]].map(([x, y], i) => <g key={i} transform={`translate(${x + Math.sin(f * 0.01 + i) * 10} ${y})`} fill="#fff"><ellipse rx={90} ry={30} /><ellipse cx={-50} cy={-14} rx={50} ry={30} /><ellipse cx={40} cy={-22} rx={56} ry={36} /></g>)}
    <rect y={640} width={1080} height={890} fill="#ffe3b8" /><rect y={620} width={1080} height={40} fill="#e89a6a" stroke={INK} strokeWidth={7} />
    {[[90, 760], [310, 900], [820, 780], [640, 1060], [150, 1200], [930, 1280]].map(([x, y], i) => <rect key={i} x={x} y={y} width={110} height={44} rx={8} fill="#f6d2a2" />)}
    <rect y={1520} width={1080} height={400} fill="#d9a066" /><path d="M0,1520 H1080" stroke={INK} strokeWidth={8} />
    {Array.from({length: 14}).map((_, i) => <ellipse key={i} cx={(i * 263) % 1080} cy={1580 + (i * 97) % 300} rx={18} ry={6} fill="#c48a52" />)}
    <g transform="translate(950 1560)" stroke={INK} strokeWidth={7}><path d="M-70,0 C-110,-60 -100,-150 -40,-170 L40,-170 C100,-150 110,-60 70,0 Z" fill="#c8643a" /><rect x={-46} y={-196} width={92} height={30} rx={10} fill="#b4562e" /><path d="M-80,-90 H80" stroke="#ffd2a0" strokeWidth={10} /></g>
    {children}
  </g>
);

// a foot seen from the side: shank with scale rings, three toes forward, one back, claws
const Foot: React.FC<{c: string; claw: string; thick: number; glint?: number}> = ({c, claw, thick, glint = 0}) => {
  const t = thick;
  return <g stroke={INK} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
    <path d={`M${-30 * t},-170 L${30 * t},-170 L${26 * t},20 L${-26 * t},20 Z`} fill={c} />
    {[-130, -90, -50, -10].map(y => <path key={y} d={`M${-28 * t},${y} q${28 * t},14 ${56 * t},0`} fill="none" strokeWidth={5} />)}
    {[[130, 50], [100, 76], [60, 90]].map(([x, y], i) => <g key={i}><path d={`M0,10 Q${x * 0.5},${y * 0.4} ${x},${y}`} fill="none" stroke={INK} strokeWidth={34 * t + 10} /><path d={`M0,10 Q${x * 0.5},${y * 0.4} ${x},${y}`} fill="none" stroke={c} strokeWidth={34 * t} />
      <path d={`M${x - 6},${y - 14 * t} L${x + 30 + 10 * t},${y + 4} L${x - 4},${y + 14 * t} Z`} fill={claw} />{glint > 0 && <path d={`M${x + 6},${y - 4} l14,2`} stroke="#fff" strokeWidth={5} opacity={glint} />}</g>)}
    <path d={`M0,10 Q-40,24 -70,40`} fill="none" stroke={INK} strokeWidth={30 * t + 10} /><path d={`M0,10 Q-40,24 -70,40`} fill="none" stroke={c} strokeWidth={30 * t} /><path d={`M-66,${30} L-100,46 L-66,52 Z`} fill={claw} />
  </g>;
};

// 1 (hook): a hen in the courtyard; on the wall behind her, her shadow is a T. rex
const MdHook: React.FC<V> = ({f, sc}) => {
  const di = at(sc, 'डायनासोर', 1, 40), jaw = f < di ? 0.3 : 0.3 + 0.55 * ip(f, [di, di + 6], [0, 1], back);
  return <Svg><Aangan f={f}><Cam z={1.02 + 0.04 * Math.min(1, f / 60)} cy={1300} x={shake(f, di, 12)}>
    <Shade><Theropod x={560} y={1510} s={0.9} f={f} jaw={jaw} mood="angry" look={[0.5, 0]} /></Shade>
    <Rooster x={300} y={1660} s={1.2} f={f} hen look={[0.6, 0.2]} crow={0.15} />
    <Bang x={880} y={1000} k={ip(f, [di, di + 6], [0, 1], back)} s={0.8} c="#ff3b4e" text="!!" />
  </Cam></Aangan></Svg>;
};

// 2: the hen clucks "kud kud"; the shadow answers ROAR; the hen turns round and jumps
const MdRoar: React.FC<V> = ({f, sc}) => {
  const ku = at(sc, 'कुड़', 1, 12), ro = at(sc, 'रॉर', 1, 70), cl = f >= ku && f < ro ? Math.abs(Math.sin((f - ku) * 0.5)) : 0, r = ip(f, [ro - 2, ro + 6], [0, 1], back), roared = f >= ro - 2;
  const hop = roared ? Math.max(0, Math.sin(ip(f, [ro, ro + 12], [0, Math.PI]))) * 120 : 0;
  return <Svg><Aangan f={f}><Cam z={1.03 + 0.05 * r} cy={1350} x={shake(f, ro, 20, 16)}>
    <Shade op={0.5 + 0.12 * r}><Theropod x={580} y={1510} s={0.9 + 0.06 * r} f={f} jaw={roared ? 0.95 : 0.1} mood="angry" look={[0.5, 0]} /></Shade>
    <Rooster x={300} y={1660 - hop} s={1.2} f={f} hen flip={roared} crow={roared ? 0.6 : cl} look={roared ? [0.9, -0.2] : [0.6, 0.2]} />
    <Tag x={340} y={1000} k={f < ro - 2 ? ip(f, [ku - 2, ku + 5], [0, 1], back) : 0} text="Kud Kud!" c="#2fa05a" />
    {roared && <g transform={`translate(640 ${880}) scale(${r}) rotate(${Math.sin(f * 0.9) * 4})`}><Txt x={0} y={0} s={150} fill="#ff3b4e" line={INK} lw={0.14}>ROAR!</Txt></g>}
    {roared && [0, 1, 2, 3].map(i => { const p = ip(f, [ro, ro + 30], [0, 1]); return <ellipse key={i} cx={330 + (i - 1.5) * 90 * p * 2} cy={1300 - p * 200 + i * 20} rx={24} ry={10} transform={`rotate(${i * 50 + f * 6} ${330 + (i - 1.5) * 180 * p} ${1300 - p * 200})`} fill="#fff4e0" stroke={INK} strokeWidth={4} opacity={1 - p} />; })}
  </Cam></Aangan></Svg>;
};

// 3: lab test: protein from a T. rex bone compared with a crocodile, a lizard and a hen; the hen's bar wins
const Row: React.FC<{y: number; k: number; fill: number; win?: boolean; f: number; children: React.ReactNode}> = ({y, k, fill, win, f, children}) => (
  <g transform={`translate(0 ${y})`} opacity={k}>
    <rect x={130} y={-100} width={820} height={190} rx={36} fill={win && fill > 0.95 ? '#fff6b0' : '#ffffff'} stroke={win && fill > 0.95 ? '#2fa05a' : INK} strokeWidth={win && fill > 0.95 ? 14 : 8} />
    <g>{children}</g>
    <rect x={490} y={-26} width={360} height={52} rx={26} fill="#e6e0f2" stroke={INK} strokeWidth={6} />
    <rect x={493} y={-23} width={Math.max(0, 354 * fill)} height={46} rx={23} fill={win ? '#2fa05a' : '#ffb03a'} />
    {win && fill > 0.95 && <g transform={`translate(880 0) scale(${1 + Math.sin(f * 0.4) * 0.05})`}><circle r={42} fill="#2fa05a" stroke={INK} strokeWidth={6} /><path d="M-18,0 L-4,14 L20,-14" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" /></g>}
  </g>
);
const MdBone: React.FC<V> = ({f, sc}) => {
  const ha = at(sc, 'हड्डी', 1, 20), me = at(sc, 'मेल', 1, 60), mu = at(sc, 'मुर्गी', 1, 80);
  const b = ip(f, [0, 10], [0, 1], back), drip = ip(f, [ha, ha + 14], [0, 1]), rows = ip(f, [me - 14, me - 4], [0, 1]);
  return <Svg><Cam z={1.02} cy={1200}>
    <rect width={1080} height={1920} fill="#cfeeff" /><rect y={1540} width={1080} height={380} fill="#9ad0ee" /><path d="M0,1540 H1080" stroke={INK} strokeWidth={8} />
    <g transform={`translate(340 820) scale(${b})`}><Bone x={0} y={0} len={400} rot={-12} w={62} /></g>
    <Tag x={340} y={690} k={b} text="T-Rex" c="#5fae4e" />
    <g transform="translate(740 820) scale(1.3)" stroke={INK} strokeWidth={7}><rect x={-34} y={-110} width={68} height={210} rx={30} fill="#ffffff" fillOpacity={0.7} /><rect x={-28} y={100 - 180 * drip} width={56} height={180 * drip} rx={24} fill="#ff6f8f" stroke="none" /><rect x={-44} y={-122} width={88} height={24} rx={8} fill="#c9d2e0" /></g>
    {drip > 0 && drip < 1 && <circle cx={lerp(460, 740, drip)} cy={lerp(780, 700, drip) - Math.sin(drip * Math.PI) * 120} r={14} fill="#ff6f8f" stroke={INK} strokeWidth={4} />}
    <Row y={1060} k={rows} fill={0.4 * ip(f, [me - 4, me + 12], [0, 1], out3)} f={f}><Croc x={360} y={50} s={0.24} f={f} /></Row>
    <Row y={1270} k={rows} fill={0.3 * ip(f, [me - 2, me + 14], [0, 1], out3)} f={f}><Lizard x={370} y={40} s={0.36} f={f} /></Row>
    <Row y={1480} k={rows} fill={ip(f, [mu - 6, mu + 8], [0, 1], out3)} win f={f}><Rooster x={320} y={80} s={0.5} f={f} hen /></Row>
  </Cam></Svg>;
};

// 4: the hen walks into a giant three-toed footprint; then the two feet side by side: same scales, same three claws
const MdFeet: React.FC<V> = ({f, sc}) => {
  const va = at(sc, 'वही', 1, 30), kh = at(sc, 'खाल', 1, 50), pa = at(sc, 'पंजे', 1, 80), re = at(sc, 'रेक्स', 1, 100);
  if (f < va - 2) {
    const w = ip(f, [0, va - 6], [0, 1], out3);
    return <Svg><Aangan f={f}><Cam z={1.04} cy={1500}>
      <g transform="translate(560 1680) scale(1 0.36)"><path d="M0,120 C-90,120 -120,40 -110,-30 L-330,-330 C-350,-370 -300,-400 -270,-370 L-60,-140 L-30,-470 C-28,-510 28,-510 30,-470 L60,-140 L270,-370 C300,-400 350,-370 330,-330 L110,-30 C120,40 90,120 0,120 Z" fill="#9a6232" opacity={0.75} /></g>
      {[0, 1, 2].map(i => <g key={i} transform={`translate(${150 + i * 90} ${1810 - i * 30}) scale(0.12 0.045)`} opacity={w > i * 0.3 ? 0.8 : 0}><path d="M0,120 C-90,120 -120,40 -110,-30 L-330,-330 C-350,-370 -300,-400 -270,-370 L-60,-140 L-30,-470 C-28,-510 28,-510 30,-470 L60,-140 L270,-370 C300,-400 350,-370 330,-330 L110,-30 C120,40 90,120 0,120 Z" fill="#9a6232" /></g>)}
      <Rooster x={lerp(300, 560, w)} y={lerp(1760, 1690, w)} s={0.95} f={f} hen walk={w < 1 ? 1 : 0} look={[0.6, 0.4]} />
    </Cam></Aangan></Svg>;
  }
  const k = ip(f, [va - 2, va + 8], [0, 1], back), sc2 = ip(f, [kh - 3, kh + 6], [0, 1]) * (1 - ip(f, [kh + 20, kh + 30], [0, 1])), gl = Math.max(0, Math.sin(ip(f, [pa - 2, pa + 16], [0, Math.PI]))), lab = ip(f, [re - 4, re + 4], [0, 1], back);
  return <Svg><Aangan f={f}><Cam z={1.02} cy={1300}>
    <rect width={1080} height={1920} fill="#fff3d6" opacity={0.55} />
    <Bubble x={300} y={1300} r={190} k={k} tail={[0, 0]} id="mdft"><rect x={-200} y={-200} width={400} height={400} fill="#dff3c8" /><g transform="translate(-40 20) scale(1.0)"><Foot c="#5fae4e" claw="#2b2433" thick={1.5} glint={gl} /></g>{sc2 > 0 && [[-40, -60], [-40, -20], [-40, 20]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={34} fill="none" stroke="#ffe23d" strokeWidth={8} opacity={sc2} />)}</Bubble>
    <Bubble x={780} y={1300} r={190} k={k} tail={[0, 0]} id="mdfh"><rect x={-200} y={-200} width={400} height={400} fill="#fff0c8" /><g transform="translate(-40 20) scale(1.0)"><Foot c="#f0a020" claw="#8b92a8" thick={0.8} glint={gl} /></g>{sc2 > 0 && [[-40, -60], [-40, -20], [-40, 20]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={26} fill="none" stroke="#ff3b4e" strokeWidth={8} opacity={sc2} />)}</Bubble>
    <g transform={`translate(540 1350) scale(${k})`}><Txt x={0} y={0} s={140} fill="#fff" line={INK} lw={0.16}>=</Txt></g>
    <Tag x={300} y={1060} k={lab} text="T-Rex" c="#5fae4e" />
    <Tag x={780} y={1060} k={lab} text="Murgi" c="#f0a020" />
  </Cam></Aangan></Svg>;
};

// 5: the family tree: most dinosaur branches end at the asteroid (X), one branch carries on and becomes birds
const MdTree: React.FC<V> = ({f, sc}) => {
  const kh = at(sc, 'ख़त्म', 1, 20), sh = at(sc, 'शाखा', 1, 50), ch = at(sc, 'चिड़िया', 1, 85);
  const ast = ip(f, [kh - 14, kh + 4], [0, 1], io), xk = ip(f, [kh + 2, kh + 8], [0, 1], back), gold = ip(f, [sh - 4, sh + 10], [0, 1]), birds = ip(f, [ch - 6, ch + 6], [0, 1], back);
  const br = (d: string, c: string, w: number) => <g fill="none" strokeLinecap="round"><path d={d} stroke={INK} strokeWidth={w + 14} /><path d={d} stroke={c} strokeWidth={w} /></g>;
  const X = (x: number, y: number) => xk > 0 && <path d={`M${x - 60},${y - 60} L${x + 60},${y + 60} M${x + 60},${y - 60} L${x - 60},${y + 60}`} stroke="#ff3b4e" strokeWidth={22 * Math.min(1, xk)} strokeLinecap="round" />;
  return <Svg><Cam z={1.02} cy={1200}>
    <rect width={1080} height={1920} fill="#dff4ff" /><rect y={1700} width={1080} height={220} fill="#9ad66a" /><path d="M0,1700 H1080" stroke={INK} strokeWidth={8} />
    {br('M540,1720 C540,1600 530,1500 540,1380', '#a8642c', 60)}
    {br('M540,1420 C440,1380 300,1380 220,1300', '#a8642c', 34)}
    {br('M540,1420 C640,1380 780,1380 860,1300', '#a8642c', 34)}
    {br('M540,1400 C540,1200 540,1050 540,900', gold > 0 ? '#ffc83d' : '#a8642c', 40)}
    {br('M540,960 C460,920 380,900 330,860', gold > 0 ? '#ffc83d' : '#a8642c', 24)}{br('M540,960 C620,920 700,900 760,860', gold > 0 ? '#ffc83d' : '#a8642c', 24)}
    {gold > 0 && <path d="M540,1400 C540,1200 540,1050 540,900" stroke="#fff6b0" strokeWidth={16} fill="none" opacity={0.6 * gold} strokeLinecap="round" />}
    <Theropod x={260} y={1300} s={0.27} f={f} jaw={0.2} />{X(230, 1220)}
    <Sauropod x={820} y={1300} s={0.26} f={f} />{X(860, 1200)}
    <Stego x={400} y={1660} s={0.26} f={f} />{X(420, 1590)}
    {ast < 1 && ast > 0 && <Asteroid x={lerp(1100, 560, ast)} y={lerp(700, 1300, ast)} r={70} f={f} />}
    <g transform={`translate(330 860) scale(${birds})`}><Pigeon x={0} y={0} s={0.55} f={f} /></g>
    <g transform={`translate(540 900) scale(${birds})`}><Rooster x={0} y={0} s={0.6} f={f} hen /></g>
    <g transform={`translate(770 860) scale(${birds})`}><Ostrich x={0} y={0} s={0.3} f={f} /></g>
    <Tag x={540} y={1120} k={ip(f, [sh - 2, sh + 6], [0, 1], back)} text="Bach Gaye!" c="#2fa05a" />
  </Cam></Svg>;
};

// 6 (two-option question, loops into the hook): "Murgi?" or "Dinosaur?"; on "sach" back to the hen and her T. rex shadow
const Panel: React.FC<{y: number; k: number; c: string; hot: boolean; t: string; f: number; children: React.ReactNode}> = ({y, k, c, hot, t, f, children}) => (
  <g transform={`translate(540 ${y}) scale(${k * (hot ? 1.03 + Math.sin(f * 0.5) * 0.012 : 0.97)})`}><rect x={-450} y={-190} width={900} height={380} rx={46} fill={c} stroke={hot ? '#ffe23d' : INK} strokeWidth={16} />{children}
    <Txt x={180} y={26} s={64} fill="#fff" line={INK} lw={0.2}>{t}</Txt></g>
);
const MdAsk: React.FC<V> = ({f, sc}) => {
  const a = at(sc, 'मुर्गी', 1, 30), b = at(sc, 'डायनासोर', 1, 55), sa = at(sc, 'सच', 1, 80), ka = ip(f, [0, 10], [0, 1], back), kb = ip(f, [5, 15], [0, 1], back), on = f >= b - 3 ? 2 : f >= a - 3 ? 1 : 0;
  if (f >= sa - 2) return <Svg><Aangan f={f}><Cam z={1.06} cy={1300}>
    <Shade><Theropod x={560} y={1510} s={0.9} f={f} jaw={0.3} mood="angry" look={[0.5, 0]} /></Shade>
    <Rooster x={300} y={1660} s={1.2} f={f} hen look={[0.6, 0.2]} crow={0.15} />
  </Cam></Aangan></Svg>;
  return <Svg><Aangan f={f}>
    <rect width={1080} height={1920} fill="#fff3d6" opacity={0.5} />
    <Panel f={f} y={840} k={ka} c="#ff9a3c" hot={on === 1} t="MURGI?"><Rooster x={-250} y={160} s={0.62} f={f} hen look={[0.6, 0.2]} /></Panel>
    <Panel f={f} y={1260} k={kb} c="#3f9a5a" hot={on === 2} t="DINOSAUR?"><Theropod x={-230} y={170} s={0.34} f={f} jaw={on === 2 ? 0.7 : 0.2} mood="angry" /></Panel>
  </Aangan></Svg>;
};

export const MURGI_VISUALS: Record<string, React.FC<V>> = {md_hook: MdHook, md_roar: MdRoar, md_bone: MdBone, md_feet: MdFeet, md_tree: MdTree, md_ask: MdAsk};
