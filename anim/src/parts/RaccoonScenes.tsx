import React from 'react';
import {Easing} from 'remotion';
import {Scene} from '../types';
import {ip, lerp, P} from './ElephantRig';
import {Svg} from './ZombieScenes';
import {Bathroom, Bottle, Broken, Dog, Dust, Human, INK, Puddle, Raccoon, RacFlat, RacHead, Rays, Row, Shards, Star, Store, Toilet, Txt, Zzz} from './RaccoonRig';

// "Drunk Burglar!" (drunk_raccoon_en, English channel, 2026-12-21). True story: Ashland, Virginia, 29 Nov 2025
// (AP / NBC News, USA Today). The karate studio and the DMV are what the officer SUSPECTS, so the voice says "suspect".
// No brand names on bottles or snacks, no real person drawn. Actions land on the spoken word through at().
type V = {f: number; dur: number; sc: Scene; fps: number};
const at = (sc: Scene, w: string, n = 1, fallback = 40) => { const h = sc.words.filter(x => x[0].toLowerCase().includes(w))[n - 1]; return h ? Math.round((h[1] - sc.start + (sc.start > 0 ? 0.25 : 0)) * 30) : fallback; };
const back = Easing.out(Easing.back(1.8)), out3 = Easing.out(Easing.cubic), in2 = Easing.in(Easing.quad), io = Easing.inOut(Easing.quad);
const shake = (f: number, t: number, a = 16, d = 12) => f >= t && f < t + d ? Math.sin((f - t) * 2.5) * a * (1 - (f - t) / d) : 0;
const Cam: React.FC<{x?: number; y?: number; z?: number; cx?: number; cy?: number; children: React.ReactNode}> = ({x = 0, y = 0, z = 1, cx = 540, cy = 1100, children}) => <g transform={`translate(${cx + x} ${cy + y}) scale(${z}) translate(${-cx} ${-cy})`}>{children}</g>;

// 1: passed out by the toilet -> the drinking -> the fall that puts him there
const BathShot: React.FC<{f: number; sy?: number}> = ({f, sy = 1}) => <g><Bathroom /><Toilet x={800} y={1272} s={0.86} /><Puddle x={210} y={1412} w={170} /><RacFlat x={528} y={1352} s={1.02} f={f} sy={sy} /></g>;
const HookArt: React.FC<{f: number; a: number; b: number; out: number}> = ({f, a, b, out}) => {
  if (f < a) return <Cam z={1 + 0.05 * (f / a)} cy={1200}><BathShot f={f} /><Zzz x={250} y={1010} f={f + 26} s={1.15} /></Cam>;
  if (f < b) {
    const q = f - a, k = ip(q, [0, 7], [0.72, 1], back), g = Math.sin(q * 0.85);
    return <><Store f={f} miss={[4, 5, 6, 7]} /><Cam z={k} cy={1370}><ellipse cx={530} cy={1376} rx={270} ry={30} fill="#1a0f45" opacity={0.4} />
      <Raccoon x={520} y={1370} s={1.08} f={f} sq={0.025 * g} mood="happy" mouth="o" cheeks={1} tilt={-13} lh={[-176, -196]} lb={40} rh={[166, -392]} rb={-64} held={<><Bottle x={-196} y={-232} r={-12} s={1.05} c="#3fae6a" level={0.35} /><Bottle x={148 + g * 4} y={-392 - g * 5} r={250 + g * 4} s={1.12} c="#e08a2a" level={0.5} /></>} />
      {[0, 1, 2].map(i => { const p = ((q * 0.06 + i / 3) % 1); return <circle key={i} cx={300 - i * 46 - p * 30} cy={900 - p * 190} r={14 + i * 7} fill="#fff" stroke={INK} strokeWidth={6} opacity={Math.sin(p * Math.PI)} />; })}</Cam></>;
  }
  const land = out + 3, q = f - land;
  if (q < 0) {
    const p = ip(f, [b, land], [0, 1]), sway = Math.sin(p * 9) * 9, fall = ip(f, [land - 7, land], [0, 1], in2);
    return <><Bathroom /><Toilet x={800} y={1272} s={0.86} /><ellipse cx={440} cy={1376} rx={250} ry={28} fill="#1b2a55" opacity={0.3} />
      <Raccoon x={440 + sway * 3} y={1370} s={1.04} f={f} r={sway - 26 * fall} mood="spiral" mouth="tongue" cheeks={1} tilt={-sway} lh={[-190, -250 + sway * 3]} rh={[184, -240 - sway * 3]} held={<Bottle x={-206} y={-290} r={-24 + sway} level={0.2} />} />
      {[0, 1, 2].map(i => <g key={i} transform={`translate(${440 + sway * 6 + Math.cos(f * 0.24 + i * 2.1) * 200} ${716 + Math.sin(f * 0.24 + i * 2.1) * 40})`}><path d="M0,-28 L8,-8 L28,-6 L12,8 L18,28 L0,16 L-18,28 L-12,8 L-28,-6 L-8,-8 Z" fill="#ffe23d" stroke={INK} strokeWidth={6} strokeLinejoin="round" /></g>)}</>;
  }
  return <Cam x={shake(f, land, 22, 14)} y={shake(f, land, -18, 14)} z={1.06 - 0.06 * ip(q, [0, 14], [0, 1], out3)} cy={1200}><BathShot f={f} sy={ip(q, [0, 3, 8, 13], [0.62, 1.14, 0.95, 1])} /><Dust x={500} y={1380} k={(q + 1) / 18} s={1.2} /><Star x={250} y={1130} k={(q + 1) / 13} s={1.05} /></Cam>;
};
const RcHook: React.FC<V> = ({f, sc}) => <Svg><HookArt f={f} a={at(sc, 'liquor', 1, 37) - 4} b={at(sc, 'passed', 1, 73) - 5} out={at(sc, 'out', 1, 83)} /></Svg>;

// 2: rewind, the closed shop, then the ceiling
const Outside: React.FC<{f: number; q: number; closed: number}> = ({f, q, closed}) => {
  const k = ip(f, [closed - 2, closed + 6], [0, 1], back), x = ip(q, [0, 56], [180, 560], io), swing = Math.sin((f - closed) * 0.5) * 9 * ip(f, [closed, closed + 26], [1, 0]);
  return <g>
    <defs><linearGradient id="rcsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#24209a" /><stop offset="0.6" stopColor="#7a3fe0" /><stop offset="1" stopColor="#ff8fb0" /></linearGradient></defs>
    <rect width={1080} height={1920} fill="url(#rcsky)" /><circle cx={820} cy={800} r={330} fill="#fff3a0" opacity={0.18} /><circle cx={820} cy={800} r={168} fill="#fff2a8" /><circle cx={760} cy={760} r={28} fill="#f0d878" /><circle cx={880} cy={850} r={36} fill="#f0d878" />
    {Array.from({length: 20}).map((_, i) => <circle key={i} cx={(i * 383) % 1080} cy={60 + (i * 217) % 780} r={3 + (i % 3) * 2} fill="#fff" opacity={0.5 + 0.5 * Math.sin(f * 0.1 + i)} />)}
    <Raccoon x={x} y={972} s={0.46} f={f} mood="sly" mouth="smug" walk={q * 0.5} look={[0.8, 0.2]} lh={[30, -170]} rh={[176, -200]} lb={-30} />
    <rect x={40} y={990} width={1000} height={400} fill="#e2694c" stroke={INK} strokeWidth={9} />
    {[0, 1, 2, 3, 4, 5, 6, 7].map(r => <path key={r} d={`M44,${1032 + r * 46} H1036 ${Array.from({length: 9}).map((_, i) => `M${100 + i * 116 + (r % 2) * 58},${986 + r * 46} v46`).join(' ')}`} stroke="#b84a34" strokeWidth={6} />)}
    <rect x={20} y={966} width={1040} height={34} rx={8} fill="#ffd9a0" stroke={INK} strokeWidth={8} />
    <rect x={250} y={1012} width={580} height={116} rx={22} fill="#2a1450" stroke={INK} strokeWidth={9} /><Txt x={540} y={1102} s={96} fill={f % 34 < 3 ? '#a04a80' : '#ff7ac8'} line="#7a1f6a" lw={0.1}>LIQUOR</Txt>
    <rect x={110} y={1156} width={440} height={210} fill="#5a3bb0" stroke={INK} strokeWidth={9} /><clipPath id="rcwin"><rect x={114} y={1160} width={432} height={202} /></clipPath><g clipPath="url(#rcwin)"><Row y={1346} seed={9} x0={130} x1={540} s={0.9} /></g><path d="M150,1160 L250,1160 L170,1362 L114,1362 V1240 Z" fill="#fff" opacity={0.22} />
    <rect x={622} y={1150} width={270} height={242} fill="#3f2a86" stroke={INK} strokeWidth={9} /><circle cx={654} cy={1300} r={12} fill="#ffd23d" stroke={INK} strokeWidth={5} />
    <g transform={`translate(757 1168) rotate(${swing}) scale(${0.8 + 0.28 * k})`}><path d="M0,0 L-66,54 M0,0 L66,54" stroke={INK} strokeWidth={6} /><rect x={-122} y={52} width={244} height={96} rx={16} fill="#ff3b4e" stroke="#fff" strokeWidth={9} /><Txt x={0} y={121} s={56}>CLOSED</Txt></g>
    <rect y={1390} width={1080} height={540} fill="#5a4a9a" /><rect y={1390} width={1080} height={30} fill="#a596e0" stroke={INK} strokeWidth={6} /><path d="M-40,1700 H140 M260,1700 H440 M560,1700 H740 M860,1700 H1040" stroke="#ffe23d" strokeWidth={22} />
  </g>;
};
const RcNight: React.FC<V> = ({f, sc}) => {
  const n = at(sc, 'night', 1, 32) - 3, then = at(sc, 'then', 1, 85) - 3, br = at(sc, 'breaks', 1, 107), closed = at(sc, 'closed', 1, 66);
  if (f < n) {
    const j = (f * 37) % 11 - 5;
    return <Svg><g transform={`translate(${j * 3 - 22} -40) scale(1.042)`} style={{filter: 'saturate(0.7) hue-rotate(12deg)'}}><HookArt f={ip(f, [0, n], [100, 2])} a={33} b={68} out={83} /></g>
      {[0, 1, 2, 3].map(i => <rect key={i} x={0} y={((i * 520 - f * 74) % 2000 + 2000) % 2000} width={1080} height={i % 2 ? 26 : 60} fill="#fff" opacity={0.34} />)}{Array.from({length: 48}).map((_, i) => <rect key={i} y={i * 40} width={1080} height={9} fill="#0f0a3a" opacity={0.18} />)}
      <g transform="translate(540 330) scale(0.9)"><rect x={-250} y={-96} width={500} height={192} rx={44} fill="#1b1a2b" opacity={0.82} /><path d="M-190,0 L-120,-54 V54 Z M-116,0 L-46,-54 V54 Z" fill="#ffe23d" opacity={f % 10 < 7 ? 1 : 0.3} /><Txt x={88} y={38} s={110}>REW</Txt></g></Svg>;
  }
  if (f < then) return <Svg><Cam z={1 + 0.05 * ip(f, [n, then], [0, 1])} cy={1180}><Outside f={f} q={f - n} closed={closed} /></Cam></Svg>;
  const q = f - br, land = 8, h = q - land, y = q < 0 ? 0 : ip(q, [0, land], [830, 1370], in2), pre = ip(f, [then + 4, br], [0, 1]);
  return <Svg><Cam x={shake(f, br, 14) + shake(f, br + land, 22)} y={shake(f, br + land, -18)} z={1.045} cy={1100}><Store f={f} ceil hole={ip(q, [0, 4], [0, 1], back)} rock={h >= 0 ? shake(f, br + land, 9, 16) : 0} />
    {q < 0 && <g transform={`translate(540 ${775 + Math.abs(Math.sin(f * 1.6)) * 14 * pre})`}><path d="M-200,-60 L210,-60 L190,66 L-180,66 Z" fill="#a593f2" stroke={INK} strokeWidth={8} /><path d="M-60,-58 L-20,-8 L-52,22 L10,64 M-20,-8 L70,-22 L110,40" fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" /></g>}
    {q < 0 && [0, 1, 2, 3, 4].map(i => { const p = ((f * 0.07 + i * 0.23) % 1); return <circle key={i} cx={420 + i * 62} cy={860 + p * 380} r={9 - p * 4} fill="#e6dcff" opacity={(1 - p) * pre} />; })}
    {q >= 0 && <><clipPath id="rcceil"><rect y={h > 0 ? 0 : 775} width={1080} height={2000} /></clipPath><ellipse cx={540} cy={1380} rx={260 * ip(q, [0, land], [0.4, 1])} ry={30} fill="#1a0f45" opacity={0.4} />
      <g clipPath="url(#rcceil)"><Raccoon x={540} y={y} s={0.98} f={f} r={h < 0 ? Math.sin(q) * 8 : 0} sq={h < 0 ? -0.1 : ip(h, [0, 2, 6, 11], [0.36, 0.2, -0.07, 0])} mood={h < 13 ? 'scared' : 'sly'} mouth={h < 13 ? 'yell' : 'grin'} look={h < 13 ? [0, 0] : [0.9, 0.3]} lh={h < 4 ? [-200, -420] : [-150, -120]} rh={h < 4 ? [200, -420] : [150, -120]} lb={h < 4 ? -40 : 34} rb={h < 4 ? 40 : -34}
        hat={h > 2 ? <path d="M-96,-150 L70,-186 L108,-128 L-64,-92 Z" fill="#a593f2" stroke={INK} strokeWidth={8} strokeLinejoin="round" /> : null} /></g>
      {[[-300, -1], [-190, 1], [230, -1], [330, 1], [120, 1]].map(([dx, d], i) => { const t = ip(q, [0, land + i % 3], [0, 1], in2); return <path key={i} d="M-60,-24 L46,-34 L62,20 L-40,32 Z" transform={`translate(${540 + dx * (0.5 + 0.55 * t)} ${lerp(800, 1384 + (i % 2) * 30, t)}) rotate(${t * 200 * d + i * 20})`} fill="#a593f2" stroke={INK} strokeWidth={7} strokeLinejoin="round" />; })}
      <Dust x={540} y={1390} k={(h + 1) / 20} s={1.4} /></>}
  </Cam></Svg>;
};

// 3: tiptoe to the bottom shelf, two bottles, three smashes
const RcSmash: React.FC<V> = ({f, sc}) => {
  const sh = at(sc, 'bottom', 1, 29), c = at(sc, 'scotch', 1, 52), w = at(sc, 'whisky', 1, 70), s = [1, 2, 3].map(i => at(sc, 'smash', i, 72 + i * 15));
  if (f < c - 5) {
    const x = ip(f, [0, sh + 6], [210, 350], io), g = ip(f, [sh - 2, sh + 8], [0, 1], back), mv = f < sh + 6;
    return <Svg><Cam z={1 + 0.05 * ip(f, [0, c], [0, 1])} cx={700} cy={1200}><Store f={f} dx={ip(f, [0, sh + 6], [0, 150], io)} miss={[6, 7, 8, 9]} />
      <g opacity={Math.min(1, g)} transform={`translate(790 1190) rotate(${f * 1.2})`}>{Array.from({length: 10}).map((_, i) => <path key={i} d="M0,0 L-46,-330 L46,-330 Z" transform={`rotate(${i * 36})`} fill="#ffe23d" opacity={0.42} />)}</g>
      <rect x={596} y={1290} width={400} height={26} fill="#e29a4c" stroke={INK} strokeWidth={7} />
      {['#e08a2a', '#c9542a', '#f0c23a'].map((col, i) => <Bottle key={i} x={672 + i * 122} y={1196 - Math.abs(Math.sin(f * 0.3 + i)) * 12 * g} s={1.06 + 0.08 * g} c={col} />)}
      <ellipse cx={x} cy={1378} rx={230} ry={28} fill="#1a0f45" opacity={0.4} />
      <Raccoon x={x} y={1372} s={0.94} f={f} mood={mv ? 'sly' : 'soft'} mouth={mv ? 'smug' : 'laugh'} look={[1, 0.5]} walk={mv ? f * 0.42 : undefined} tilt={mv ? 0 : 8} lh={mv ? [10, -196] : [40, -190 + Math.sin(f * 0.9) * 14]} rh={mv ? [150, -224] : [96, -200 - Math.sin(f * 0.9) * 14]} lb={-40} rb={-30} />
    </Cam></Svg>;
  }
  if (f < s[0] - 5) {
    const a = ip(f, [c - 3, c + 5], [0, 1], back), b = ip(f, [w - 3, w + 5], [0, 1], back), hop = Math.abs(Math.sin((f - c) * 0.35)) * 12;
    return <Svg><Rays f={f * 1.8} a={f < w - 2 ? '#e0453f' : '#1f8fe0'} b={f < w - 2 ? '#ff7a4a' : '#4ab8ff'} /><Cam z={1 + shake(f, c, 0.03) + shake(f, w, 0.03)} cy={1370}><ellipse cx={540} cy={1376} rx={270} ry={30} fill="#1a0f45" opacity={0.4} />
      <Raccoon x={540} y={1370 - hop} s={1.06} f={f} mood="soft" mouth="laugh" cheeks={0.5} look={f < w - 2 ? [-0.9, -0.3] : [0.9, -0.3]} tilt={f < w - 2 ? -7 : 7} lh={[lerp(-120, -196, a), lerp(-110, -260, a)]} rh={[lerp(120, 196, b), lerp(-110, -260, b)]} lb={40} rb={-40}
        held={<>{a > 0.05 && <Bottle x={-214} y={-376} r={-12} s={1.28 * a} c="#c9742a" label="SCOTCH" />}{b > 0.05 && <Bottle x={214} y={-376} r={12} s={1.28 * b} c="#e09a2a" label="WHISKY" />}</>} /></Cam></Svg>;
  }
  const n = s.filter(t => f >= t).length, wob = Math.sin(f * 0.45), pos: P[] = [[240, 1330], [850, 1330], [540, 1360]], puddle = ip(f, [s[0], s[0] + 6, s[2], s[2] + 14], [0, 190, 300, 460], out3);
  return <Svg><Cam x={s.reduce((v, t) => v + shake(f, t, 20, 10), 0)} y={s.reduce((v, t) => v + shake(f, t, -14, 10), 0)} z={1.03}><Store f={f} miss={n > 2 ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : n > 1 ? [1, 2, 4, 5, 6, 7, 9, 10] : [4, 5, 6, 7]} rock={s.reduce((v, t) => v + shake(f, t, 7, 12), 0)} />
    {puddle > 0 && <Puddle x={540} y={1410} w={puddle} />}
    <ellipse cx={540} cy={1366} rx={220} ry={26} fill="#1a0f45" opacity={0.35} />
    <Raccoon x={540 + wob * 14} y={1356 - (n > 2 ? Math.abs(Math.sin((f - s[2]) * 0.4)) * 60 : Math.abs(wob) * 16)} s={1} f={f} r={wob * 4} mood={n > 2 ? 'spiral' : 'angry'} mouth={n > 2 ? 'tongue' : 'yell'} cheeks={1} walk={n > 2 ? undefined : f * 0.5} lh={n < 1 ? [-190, -420] : [-190, -250 - wob * 60]} rh={n < 2 ? [190, -420] : [190, -250 + wob * 60]} lb={-30} rb={30}
      held={<>{n < 1 && <Bottle x={-206} y={-478} r={-20} s={1.1} c="#c9742a" />}{n < 2 && <Bottle x={206} y={-478} r={20} s={1.1} c="#e09a2a" />}</>} />
    {n >= 1 && <Broken x={236} y={1408} r={-8} s={1.1} />}{n >= 2 && <Broken x={850} y={1408} r={10} s={1.1} />}
    {s.map((t, i) => <Shards key={i} x={pos[i][0]} y={pos[i][1]} k={(f - t + 1) / 22} s={i === 2 ? 1.5 : 1.15} seed={i} c={['#c9742a', '#e09a2a', '#3fae6a'][i]} />)}
  </Cam></Svg>;
};

// 4: the morning after: the shop worker, the missing burglar, the bathroom door
const RcMorning: React.FC<V> = ({f, sc}) => {
  const g = at(sc, 'gone', 1, 74), cut = at(sc, 'until', 1, 92) - 3, op = at(sc, 'opens', 1, 113), door = at(sc, 'door', 1, 128);
  if (f < cut) {
    const k = ip(f, [g - 4, g + 5], [0, 1], back), look = f < g - 6 ? ip(Math.sin(f * 0.16), [-0.4, 0.4], [-1, 1]) : 0.9;
    return <Svg><Cam z={1.03 + 0.03 * ip(f, [0, cut], [0, 1])} cx={400} cy={1200}><Store f={f} day miss={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]} />
      <Puddle x={560} y={1416} w={470} /><Broken x={150} y={1420} r={-10} s={1.1} /><Broken x={640} y={1398} r={14} s={0.95} c="#3fae6a" /><Broken x={960} y={1420} r={6} s={1.1} /><g transform="translate(0 0)"><Bottle x={800} y={1430} r={84} s={0.95} level={0.1} /></g>
      <Human x={330} y={1372} s={0.77} f={f} kind="clerk" mood="scared" mouth="shock" look={[look, 0.5]} tilt={look * 4} lh={[-128, -640]} rh={[128, -640]} lb={70} rb={-70} />
      {k > 0 && <g transform={`translate(790 1310) scale(${k})`}><g fill="#fff" fillOpacity={0.35} stroke={INK} strokeWidth={11} strokeDasharray="34 24" strokeLinecap="round" strokeLinejoin="round"><path d="M-140,0 C-170,-170 -120,-250 -100,-270 C-190,-320 -190,-430 -130,-460 C-140,-540 -60,-540 -50,-490 H50 C60,-540 140,-540 130,-460 C190,-430 190,-320 100,-270 C120,-250 170,-170 140,0 Z" /></g><Txt x={0} y={-190 + Math.sin(f * 0.3) * 8} s={230} fill="#ffe23d" line={INK} lw={0.14}>?</Txt></g>}
    </Cam></Svg>;
  }
  const o = ip(f, [op - 2, op + 12], [0, 1], io), dark = ip(f, [op, door + 2], [0.8, 0]), wow = f >= door + 3;
  return <Svg><Cam z={1 + 0.05 * ip(f, [cut, door + 26], [0, 1])} cx={500} cy={1240} x={shake(f, door + 3, 8)}><Bathroom roll={false}>
      <rect x={64} y={690} width={410} height={562} fill={INK} /><rect x={82} y={708} width={374} height={536} fill="#ffe9a8" />
      {o > 0.05 && <><clipPath id="rcdoor"><rect x={82} y={690} width={374} height={556} /></clipPath><g clipPath="url(#rcdoor)"><Human x={lerp(120, 275, ip(f, [op + 4, op + 14], [0, 1], out3))} y={1290} s={0.66} f={f} kind="clerk" mood="scared" mouth={wow ? 'shock' : 'flat'} look={[0.7, 0.9]} tilt={5} lh={wow ? [-126, -630] : [-160, -300]} rh={wow ? [126, -630] : [150, -330]} lb={wow ? 70 : 24} rb={wow ? -70 : -24} /></g></>}
      <g transform={`translate(82 0) scale(${1 - o * 0.86} 1)`}><rect x={0} y={708} width={374} height={536} fill="#ff9a4a" stroke={INK} strokeWidth={8} /><rect x={48} y={752} width={278} height={180} rx={10} fill="none" stroke="#c9641f" strokeWidth={12} /><rect x={48} y={980} width={278} height={210} rx={10} fill="none" stroke="#c9641f" strokeWidth={12} /><circle cx={330} cy={960} r={18} fill="#ffe23d" stroke={INK} strokeWidth={6} /></g>
    </Bathroom>
    <Toilet x={830} y={1272} s={0.84} />
    {o > 0 && <path d={`M82,1246 L456,1246 L${lerp(456, 980, o)},1920 L${lerp(82, -40, o)},1920 Z`} fill="#fff2a8" opacity={0.4 * o} />}
    <Puddle x={230} y={1416} w={170} /><RacFlat x={560} y={1356} s={0.96} f={f} />
    {dark > 0 && <rect x={-60} y={-60} width={1200} height={2060} fill="#170c4e" opacity={dark} />}
    <Zzz x={520} y={1000} f={f} s={1.05} />
  </Cam></Svg>;
};

// 5: sleeping it off next to a very confused dog, then free
const RcKennel: React.FC<V> = ({f, sc}) => {
  const ken = at(sc, 'kennel', 1, 44), cut = at(sc, 'then', 1, 59) - 3, free = at(sc, 'free', 1, 84);
  if (f < cut) {
    const d = ip(f, [ken - 7, ken], [0, 1], in2), bars = (x: number, y: number) => <g transform={`translate(${x} ${y})`}>{Array.from({length: 6}).map((_, i) => <g key={i}><path d={`M${i * 88 + 22},0 V640`} stroke={INK} strokeWidth={24} /><path d={`M${i * 88 + 22},0 V640`} stroke="#c9d3ea" strokeWidth={12} /></g>)}</g>;
    return <Svg><Cam y={shake(f, ken, 14)} cy={1100}><rect width={1080} height={1920} fill="#ffb56b" /><path d={Array.from({length: 9}).map((_, i) => `M0,${640 + i * 86} H1080`).join(' ')} stroke="#f09a4a" strokeWidth={8} /><rect y={1330} width={1080} height={600} fill="#7a6ad0" /><path d="M0,1330 H1080" stroke={INK} strokeWidth={8} />
      <rect x={36} y={690} width={510} height={680} rx={14} fill="#4f5fa8" stroke={INK} strokeWidth={10} /><rect x={566} y={690} width={478} height={680} rx={14} fill="#4f8f8a" stroke={INK} strokeWidth={10} />
      <ellipse cx={292} cy={1326} rx={236} ry={54} fill="#ff6b8a" stroke={INK} strokeWidth={9} /><ellipse cx={292} cy={1308} rx={196} ry={36} fill="#ffd0da" />
      <Raccoon x={292} y={1322} s={0.8} f={f * 0.6} seat mood="closed" mouth="tongue" cheeks={0.8} tilt={16 + Math.sin(f * 0.1) * 5} r={-3} lh={[-70, -90]} rh={[60, -80]} lb={20} rb={-20} hat={<g transform="translate(-10 -150) rotate(-8)"><path d="M-84,20 C-96,-50 -40,-74 0,-78 C40,-74 96,-50 84,20 Q0,44 -84,20 Z" fill="#6fd0ff" stroke={INK} strokeWidth={8} /><rect x={-26} y={-104} width={52} height={32} rx={8} fill="#fff" stroke={INK} strokeWidth={8} /><path d="M-52,-14 q14,-30 42,-34" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" /></g>} />
      <Dog x={800} y={1350} s={0.92} f={f} look={[-1, 0.1]} tilt={-8 + Math.sin(f * 0.12) * 4} />
      <Zzz x={380} y={880} f={f} s={0.8} />
      <clipPath id="rccage"><rect x={36} y={690} width={510} height={680} /></clipPath><g clipPath="url(#rccage)">{bars(36, 720 - 680 * (1 - d))}</g>{bars(566, 720)}
      <rect x={36} y={690} width={510} height={680} rx={14} fill="none" stroke={INK} strokeWidth={14} /><rect x={566} y={690} width={478} height={680} rx={14} fill="none" stroke={INK} strokeWidth={14} />
    </Cam></Svg>;
  }
  const q = f - cut, sun = 1 + 0.05 * Math.sin(f * 0.2), x = ip(q, [0, 50], [590, 670]), sh = ip(f, [free - 7, free + 1], [0, 1], back);
  return <Svg><defs><linearGradient id="rcday" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2aa4f4" /><stop offset="1" stopColor="#d6f4ff" /></linearGradient></defs><rect width={1080} height={1920} fill="url(#rcday)" />
    <g transform={`translate(880 740) scale(${sun}) rotate(${f})`}>{Array.from({length: 12}).map((_, i) => <path key={i} d="M-16,-116 L0,-170 L16,-116 Z" transform={`rotate(${i * 30})`} fill="#ffd23d" />)}<circle r={96} fill="#ffe86a" stroke="#ffb02e" strokeWidth={9} /></g>
    {[[180, 260], [700, 180], [90, 760]].map(([cx, cy], i) => <g key={i} fill="#fff" transform={`translate(${cx + f * 0.8} ${cy})`}><ellipse rx={130} ry={32} /><circle cx={-34} cy={-22} r={44} /><circle cx={34} cy={-34} r={56} /></g>)}
    <path d="M0,1180 C220,1080 420,1130 620,1100 C820,1070 960,1120 1080,1090 V1500 H0 Z" fill="#4fb85a" />{[[90, 1130], [980, 1110], [820, 1120]].map(([cx, cy], i) => <g key={i} stroke={INK} strokeWidth={7}><rect x={cx - 14} y={cy - 40} width={28} height={110} fill="#a8642c" /><circle cx={cx} cy={cy - 120} r={96} fill={i % 2 ? '#2f9e5a' : '#38b46a'} /></g>)}
    <rect y={1240} width={1080} height={700} fill="#7ed660" /><path d="M250,1240 L700,1240 L1000,1920 L-60,1920 Z" fill="#ffe2a8" stroke="#d9ab62" strokeWidth={7} />
    <Human x={190} y={1300} s={0.64} f={f} kind="officer" mood="happy" mouth="smile" lh={[-150, -300]} rh={[190, -640 + Math.sin(f * 0.5) * 30]} rb={40} tilt={4} />
    {[0, 1].map(i => <g key={i} transform={`translate(${880 + i * 90 + Math.sin(f * 0.1 + i) * 40} ${960 + i * 70 + Math.cos(f * 0.13 + i) * 30})`} fill={i ? '#ff7ac8' : '#ffb02e'} stroke={INK} strokeWidth={5}><ellipse cx={-17} rx={22 * Math.abs(Math.sin(f * 0.5 + i))} ry={26} /><ellipse cx={17} rx={22 * Math.abs(Math.sin(f * 0.5 + i))} ry={26} /></g>)}
    <ellipse cx={x} cy={1384} rx={230} ry={28} fill="#1d4a22" opacity={0.35} />
    <Raccoon x={x} y={1378} s={0.92} f={f} walk={q * 0.42} r={Math.sin(q * 0.42) * 4} mood="sly" mouth="smug" shades={sh > 0.02} tilt={Math.sin(q * 0.42) * 5} lh={[-150, -150 + Math.sin(q * 0.42) * 36]} rh={sh > 0.02 ? [176, -330] : [150, -150]} rb={-46} />
  </Svg>;
};

// 6: the case board, then the karate studio and the DMV
const Photo: React.FC<{x: number; y: number; r: number; k: number; n: string; f: number; hot?: boolean; children: React.ReactNode}> = ({x, y, r, k, n, f, hot, children}) => k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${r + (hot ? Math.sin(f * 0.6) * 2 : 0)}) scale(${0.86 * lerp(1.7, 1, Math.min(1, k)) * (hot ? 1.1 : 1)})`} opacity={Math.min(1, k * 2)}><rect x={-128} y={-150} width={256} height={310} rx={8} fill="#fff" stroke={INK} strokeWidth={8} /><rect x={-106} y={-128} width={212} height={206} fill="#ffb56b" />{children}<Txt x={0} y={142} s={66} fill={hot ? '#e0303f' : INK}>{n}</Txt><circle cy={-146} r={17} fill="#ff3b4e" stroke={INK} strokeWidth={6} /></g>
);
const Chips: React.FC<{x: number; y: number; r?: number; s?: number}> = ({x, y, r = 0, s = 1}) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} stroke={INK} strokeWidth={8} strokeLinejoin="round"><path d="M-84,-110 L-66,-96 L-44,-112 L-22,-96 L0,-112 L22,-96 L44,-112 L66,-96 L84,-110 L78,0 L90,110 H-90 L-78,0 Z" fill="#ff4a4a" /><path d="M-80,-30 Q0,-64 80,-30 L82,44 Q0,8 -82,44 Z" fill="#ffe23d" /><Txt x={0} y={22} s={50} fill={INK}>CHIPS</Txt></g>;
const RcThree: React.FC<V> = ({f, sc}) => {
  const b = at(sc, 'break', 1, 47), t = at(sc, 'three', 1, 65), kc = at(sc, 'also', 1, 83) - 3, hit = at(sc, 'karate', 1, 120) + 2, d = at(sc, 'and', 1, 149) - 3, ate = at(sc, 'ate', 2, 190), sn = at(sc, 'snacks', 1, 197);
  if (f < kc) {
    const k = [ip(f, [b - 22, b - 14], [0, 1], out3), ip(f, [b - 9, b - 1], [0, 1], out3), ip(f, [t - 6, t], [0, 1], in2)], z = ip(f, [t - 2, t + 8], [0, 1], out3);
    return <Svg><Cam z={1 + 0.07 * z} cx={720} cy={1160} x={shake(f, t, 20)} y={shake(f, t, -14)}><rect width={1080} height={1920} fill="#3d6fc0" /><rect y={1380} width={1080} height={560} fill="#2c4f92" />
      <rect x={60} y={676} width={960} height={680} rx={16} fill="#d99a5a" stroke="#7a4420" strokeWidth={24} />{Array.from({length: 30}).map((_, i) => <circle key={i} cx={100 + (i * 331) % 880} cy={716 + (i * 197) % 600} r={6} fill="#b87a3c" />)}
      <path d={`M530,740 L${lerp(530, 848, k[1])},${lerp(740, 746, k[1])}`} stroke="#ff3b4e" strokeWidth={9} /><path d={`M848,746 L${lerp(848, 712, k[2])},${lerp(746, 1050, k[2])}`} stroke="#ff3b4e" strokeWidth={9} opacity={k[1] >= 1 ? 1 : 0} />
      <Photo x={530} y={862} r={-6} k={k[0]} n="#1" f={f}><Txt x={0} y={24} s={150} line={INK}>?</Txt></Photo><Photo x={838} y={870} r={5} k={k[1]} n="#2" f={f}><Txt x={0} y={24} s={150} line={INK}>?</Txt></Photo>
      <Photo x={712} y={1186} r={-2} k={k[2]} n="#3" f={f} hot={f >= t}><g transform="translate(0 -20) scale(0.44)"><RacHead f={f} mood={f >= t ? 'x' : 'sly'} mouth="tongue" cheeks={1} /></g></Photo>
      <Human x={225} y={1392} s={0.76} f={f} kind="officer" mood={f >= t ? 'scared' : 'sly'} mouth={f >= t ? 'shock' : 'flat'} look={[0.9, f >= t ? 0.4 : -0.2]} tilt={4} lh={[-140, -290]} rh={[176, -430]} rb={-30} held={<path d="M160,-420 L330,-520" stroke="#ffe9b0" strokeWidth={16} strokeLinecap="round" />} />
      <Star x={540} y={1290} k={(f - t + 1) / 14} s={0.6} />
    </Cam></Svg>;
  }
  if (f < d) {
    const q = f - kc, wind = ip(f, [hit - 14, hit - 4, hit + 4], [0, 1, 0], io), go = ip(f, [hit - 4, hit, hit + 14, hit + 24], [0, 1, 1, 0]), sp = ip(f, [hit, hit + 14], [0, 1], out3), kick = go;
    return <Svg><Cam x={shake(f, hit, 24, 14)} y={shake(f, hit, -12, 14)} z={1.02 + 0.05 * go} cx={620} cy={1150}>
      {f >= hit && f < hit + 4 ? <Rays f={f} a="#ffb02e" b="#ffe23d" /> : <><rect width={1080} height={1300} fill="#ffe2b0" />{[0, 1, 2, 3].map(i => <g key={i}><rect x={20 + i * 266} y={700} width={246} height={560} fill="#fffaf0" stroke="#8a4a24" strokeWidth={13} /><path d={`M${20 + i * 266},${886} h246 M${20 + i * 266},${1072} h246 M${143 + i * 266},700 V1260`} stroke="#c98a54" strokeWidth={8} /></g>)}
        <rect y={1250} width={1080} height={700} fill="#5fc27a" /><path d="M0,1250 H1080 M0,1420 H1080 M0,1660 H1080 M360,1250 L240,1920 M720,1250 L840,1920" stroke="#2f8f58" strokeWidth={9} /></>}
      <rect x={588} y={712} width={316} height={100} rx={18} fill="#e0303f" stroke={INK} strokeWidth={9} /><Txt x={746} y={786} s={68}>KARATE</Txt>
      <g stroke={INK} strokeWidth={8} strokeLinejoin="round"><rect x={808} y={1180} width={44} height={196} fill="#8a4a24" /><rect x={948} y={1180} width={44} height={196} fill="#8a4a24" />
        {[0, 1, 2].map(i => sp <= 0 ? <rect key={i} x={786} y={1050 + i * 44} width={230} height={38} fill="#ffc06a" /> : <g key={i} transform={`translate(0 ${Math.sin(sp * Math.PI) * -(150 - i * 30) + sp * (290 - i * 24)})`} ><path d="M786,1050 H890 L872,1070 L900,1088 H786 Z" transform={`rotate(${-sp * (60 + i * 30)} 840 1070) translate(${-sp * 40} 0)`} fill="#ffc06a" /><path d="M898,1050 H1016 V1088 H908 L884,1070 Z" transform={`rotate(${sp * (50 + i * 26)} 950 1070) translate(${sp * 20} 0)`} fill="#ffc06a" /></g>)}</g>
      <ellipse cx={440} cy={1378} rx={230} ry={28} fill="#1d4a22" opacity={0.35} />
      <Raccoon x={lerp(400, 508, go) - 16 * wind * (1 - go)} y={1372 - 60 * Math.sin(Math.PI * ip(f, [hit - 5, hit + 9], [0, 1]))} s={0.96} f={f} r={go * -13 + wind * (1 - go) * -7} belt band="#ff3b4e" mood={f < hit - 14 ? 'closed' : f > hit + 16 ? 'sly' : 'angry'} mouth={f < hit - 14 ? 'flat' : f > hit + 16 ? 'grin' : 'yell'} kick={kick > 0.6 ? kick : 0} look={[0.9, 0]}
        lh={f < hit - 14 ? [-20, -200] : [-190, -270]} rh={f < hit - 14 ? [30, -200] : [lerp(110, 176, go), lerp(-200, -330, go)]} lb={f < hit - 14 ? 70 : 30} rb={f < hit - 14 ? -70 : -30} />
      <Star x={820} y={1060} k={(f - hit + 1) / 14} s={1.1} />
      {q < 8 && <rect width={1080} height={1920} fill="#fff" opacity={0.5 * (1 - q / 8)} />}
    </Cam></Svg>;
  }
  const q = f - d, bite = Math.max(0, Math.sin((f - ate) * 0.5)) * (f >= ate - 2 ? 1 : 0), eat = f >= ate - 2;
  const hx = lerp(150, 60, bite), hy = lerp(-150, -300, bite);
  return <Svg><Cam z={1.02 + 0.05 * ip(f, [ate, sn + 20], [0, 1])} cy={1100}><rect width={1080} height={1920} fill="#9fd8c8" /><path d="M0,900 H1080" stroke="#7fbfae" strokeWidth={10} />
    <rect x={190} y={680} width={330} height={150} rx={20} fill="#1f4fa8" stroke={INK} strokeWidth={9} /><Txt x={355} y={796} s={118}>DMV</Txt>
    <rect x={546} y={672} width={350} height={164} rx={18} fill="#1b1a2b" stroke={INK} strokeWidth={9} /><Txt x={721} y={724} s={38} fill="#cfd6ea">NOW SERVING</Txt><Txt x={721} y={814} s={90} fill="#ff5a4a">{f < ate ? '047' : '048'}</Txt>
    <Human x={830} y={1486} s={0.7} f={f} kind="clerk" alt mood="scared" mouth={eat ? 'shock' : 'flat'} look={[-0.9, 0.2]} tilt={-4} lh={[-150, -380]} rh={[150, -380]} />
    <rect x={-20} y={1290} width={1120} height={52} rx={12} fill="#ffd9a0" stroke={INK} strokeWidth={9} /><rect x={-20} y={1342} width={1120} height={700} fill="#d98a4a" stroke={INK} strokeWidth={8} /><path d="M270,1346 V1920 M540,1346 V1920 M810,1346 V1920" stroke="#a8602a" strokeWidth={9} />
    <Raccoon x={350} y={1308} s={0.76} f={f} seat mood={eat ? 'happy' : 'sly'} mouth={eat ? (bite > 0.7 ? 'o' : 'chew') : 'smug'} cheeks={eat ? 1 : 0} look={[0.6, 0.3]} tilt={Math.sin(f * 0.25) * 4} lh={[-124, -84]} rh={[hx, hy]} lb={30} rb={-50} sq={eat ? 0.015 * Math.sin(f) : 0}
      held={<><Chips x={-30} y={-104} s={0.86} r={-4} />{bite < 0.75 && <path d="M-26,8 Q0,-34 28,4 Q4,24 -26,8 Z" transform={`translate(${hx + 6} ${hy - 32}) rotate(${bite * 60})`} fill="#ffd23d" stroke={INK} strokeWidth={6} />}</>} />
    {eat && Array.from({length: 9}).map((_, i) => { const p = ((q * 0.07 + i * 0.37) % 1); return <path key={i} d="M-9,0 L0,-10 L10,2 L0,10 Z" transform={`translate(${356 + (i - 4) * 30 * (0.5 + p)} ${1090 + p * 200}) rotate(${p * 300})`} fill="#ffd23d" stroke={INK} strokeWidth={4} opacity={1 - p * 0.5} />; })}
    <g transform="translate(600 1276)" stroke={INK} strokeWidth={7}><path d="M-52,10 Q-50,-44 0,-46 Q50,-44 52,10 Z" fill="#ffd23d" /><rect x={-9} y={-62} width={18} height={18} rx={5} fill="#c9d3ea" /></g>
    <path d="M690,1280 l64,-14 l12,30 l-62,10 Z M150,1282 l50,-16 l14,24 l-48,14 Z" fill="#ff8f6b" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  </Cam></Svg>;
};

// 7: the verdict
const RcCourt: React.FC<V> = ({f, sc}) => {
  const g = at(sc, 'guilty', 1, 14), n = at(sc, 'guilty', 2, 44), nn = at(sc, 'not', 1, 41), on = f >= nn - 2 ? 2 : f >= g - 2 ? 1 : 0;
  const Sign: React.FC<{x: number; c: string; hot: boolean; a: string; b?: string; r: number; t: number}> = ({x, c, hot, a, b, r, t}) => <g transform={`translate(${x} 1230) rotate(${r + shake(f, t, 4)}) scale(${(hot ? 1.1 + Math.sin(f * 0.5) * 0.015 : 0.92) * ip(f, [0, 9], [0, 1], back)})`}><rect x={-168} y={-104} width={336} height={208} rx={36} fill={c} stroke={hot ? '#ffe23d' : INK} strokeWidth={hot ? 17 : 11} />{b ? <><Txt x={0} y={-14} s={78} line={INK}>{a}</Txt><Txt x={0} y={66} s={78} line={INK}>{b}</Txt></> : <Txt x={0} y={30} s={86} line={INK}>{a}</Txt>}</g>;
  return <Svg><Cam x={shake(f, g, 9)} y={shake(f, g, 8) + shake(f, n, 8)} z={1.02}><rect width={1080} height={1920} fill="#b0623a" />{[0, 1, 2, 3].map(i => <rect key={i} x={24 + i * 264} y={680} width={240} height={440} rx={10} fill="#c97a4a" stroke="#8a4526" strokeWidth={12} />)}
    <circle cx={540} cy={850} r={300} fill="#ffe9a0" opacity={0.4} />
    <Raccoon x={540} y={1330} s={1.02} f={f} mood={on === 1 ? 'scared' : 'soft'} mouth={on === 1 ? 'sad' : 'smug'} look={on === 1 ? [-0.8, 0.5] : on === 2 ? [0.6, -0.2] : [0, -0.2]} cheeks={0.5} tilt={on === 2 ? 9 : on === 1 ? -6 : 0} ear={on === 1 ? 18 : 0} lh={[-60, -236]} rh={[60, -236]} lb={60} rb={-60} />
    <rect x={-20} y={1106} width={1120} height={46} rx={10} fill="#8a4526" stroke={INK} strokeWidth={9} /><rect x={-20} y={1152} width={1120} height={780} fill="#9c4f2c" stroke={INK} strokeWidth={8} /><path d="M0,1500 H1080" stroke="#6b3218" strokeWidth={10} />
    <Sign x={350} c="#ff3b4e" hot={on === 1} a="GUILTY" r={-3} t={g} /><Sign x={730} c="#22b36a" hot={on === 2} a="NOT" b="GUILTY" r={3} t={n} />
    <g transform={`translate(540 ${1590 + Math.sin(f * 0.35) * 14})`}><path d="M-34,-60 H34 V0 H78 L0,84 L-78,0 H-34 Z" fill="#ffe23d" stroke={INK} strokeWidth={12} strokeLinejoin="round" /></g>
  </Cam></Svg>;
};
export const RACCOON_VISUALS: Record<string, React.FC<V>> = {rc_hook: RcHook, rc_night: RcNight, rc_smash: RcSmash, rc_morning: RcMorning, rc_kennel: RcKennel, rc_three: RcThree, rc_court: RcCourt};
