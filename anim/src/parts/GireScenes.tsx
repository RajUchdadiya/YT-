import React from 'react';
import {Easing} from 'remotion';
import {Scene} from '../types';
import {ip, lerp} from './ElephantRig';
import {Svg} from './ZombieScenes';
import {Human, INK, Txt, Dust} from './RaccoonRig';
import {Cat} from './KuttaScenes';
import {Gecko} from './ChhipkaliScenes';
import {at, back, out3, shake, Cam, Tag, Bang, Bubble} from './DadiUlluScenes';

// "Chhipkali Sharir Par Gire To Kya Hota Hai?" (chhipkali_gire_hi, Hindi channel, 2026-12-25). Home myth, searched.
// Facts: tiny hairs (setae) on the toe pads hold a gecko to the ceiling; wet surfaces or wet toes and a lunge at an insect
// can break the grip; falling geckos swing the tail to turn right side up in mid-air (Jusufi et al. 2008, PNAS;
// UC Berkeley; National Geographic; Stark et al. 2012). The myth itself is only asked, never judged.
type V = {f: number; dur: number; sc: Scene; fps: number};
const io = Easing.inOut(Easing.quad), drop = Easing.in(Easing.quad);

// Mummy: long dark hair, bindi, orange kurta, teal apron (the 'clerk' rig)
type HP = Omit<React.ComponentProps<typeof Human>, 'kind'>;
const Mummy: React.FC<HP> = p => <Human kind="clerk" hairC="#2a1a22" shirtC="#ff6a3d" bindi {...p} />;

// ---------- the kitchen, side view: ceiling strip on top, wall, tiles, floor ----------
const Rasoi: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <g>
    <rect width={1080} height={1920} fill="#ffd36a" /><path d={Array.from({length: 10}).map((_, i) => `M${i * 120 + 40},640 V1360`).join(' ')} stroke="#ffc552" strokeWidth={26} />
    <rect width={1080} height={620} fill="#fff3d6" /><rect y={620} width={1080} height={22} fill="#f0d8a8" /><path d="M0,620 H1080 M0,642 H1080" stroke={INK} strokeWidth={7} />
    <rect x={390} y={656} width={300} height={30} rx={15} fill="#fff" stroke={INK} strokeWidth={6} />
    <rect x={60} y={900} width={330} height={24} rx={6} fill="#a8642c" stroke={INK} strokeWidth={6} />
    {[[110, 96, '#c9d2e0', '#e0303f'], [200, 120, '#ffb03a', '#2fa05a'], [296, 84, '#c9d2e0', '#3f7fff']].map(([x, h, c, l], i) => <g key={i} stroke={INK} strokeWidth={6}><rect x={(x as number) - 36} y={900 - (h as number)} width={72} height={h as number} rx={14} fill={c as string} /><rect x={(x as number) - 40} y={888 - (h as number)} width={80} height={22} rx={8} fill={l as string} /></g>)}
    <rect x={720} y={700} width={270} height={260} rx={14} fill="#8fd8ff" stroke={INK} strokeWidth={10} /><circle cx={920} cy={770} r={36} fill="#ffe86a" /><path d="M720,830 H990 M855,700 V960" stroke={INK} strokeWidth={9} />
    <rect y={1360} width={1080} height={280} fill="#fff0c8" />{[0, 1, 2].map(r => <path key={`r${r}`} d={`M0,${1360 + r * 94} H1080`} stroke="#ecd9a8" strokeWidth={6} />)}{Array.from({length: 9}).map((_, i) => <path key={`c${i}`} d={`M${i * 135},1360 V1640`} stroke="#ecd9a8" strokeWidth={6} />)}
    <rect y={1640} width={1080} height={280} fill="#d99a62" /><path d="M0,1640 H1080" stroke={INK} strokeWidth={8} />{[0, 1].map(r => <path key={`p${r}`} d={`M0,${1730 + r * 100} H1080`} stroke="#c4844c" strokeWidth={6} />)}
    {children}
  </g>
);

// ---------- the ceiling, seen from below (looking up): plaster, a fan, a tube light, the wall edge at the bottom ----------
const Chhat: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => (
  <g>
    <rect width={1080} height={1920} fill="#fff4dc" />
    {[[160, 640, 220], [700, 1500, 160], [260, 1180, 120], [880, 1120, 140]].map(([x, y, w], i) => <path key={i} d={`M${x},${y} q${w / 2},-14 ${w},0`} stroke="#f0e0bc" strokeWidth={8} fill="none" strokeLinecap="round" />)}
    <path d="M0,1700 L1080,1700 L1080,1920 L0,1920 Z" fill="#ffd36a" /><path d="M0,1700 H1080" stroke={INK} strokeWidth={8} />
    <g transform="translate(800 700)"><circle r={240} fill="#e8dcc0" opacity={0.5} /><g transform={`rotate(${f * 14})`}>{[0, 120, 240].map(a => <path key={a} d="M-26,-30 C-40,-120 -30,-200 0,-210 C30,-200 40,-120 26,-30 Z" transform={`rotate(${a})`} fill="#c89a6a" stroke={INK} strokeWidth={6} />)}</g><circle r={46} fill="#8a5a3a" stroke={INK} strokeWidth={7} /></g>
    <g transform="translate(240 1560) rotate(-8)"><rect x={-170} y={-18} width={340} height={36} rx={18} fill="#fff" stroke={INK} strokeWidth={6} /></g>
    {children}
  </g>
);

// a mosquito, about 120 across
const Machhar: React.FC<{x: number; y: number; s: number; f: number; r?: number}> = ({x, y, s, f, r = 0}) => {
  const fl = 0.4 + Math.abs(Math.sin(f * 2.2)) * 0.6;
  return <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} stroke={INK} strokeLinecap="round" strokeLinejoin="round">
    {[-1, 1].map(d => <ellipse key={d} cx={d * 44} cy={-30} rx={44} ry={20 * fl} transform={`rotate(${d * -30} ${d * 44} -30)`} fill="#d9f3ff" fillOpacity={0.85} strokeWidth={4} />)}
    {[-1, 1].map(d => [0, 1, 2].map(i => <path key={`${d}${i}`} d={`M${d * 8},${i * 14} l${d * 50},${20 + i * 10} l${d * 10},${30}`} fill="none" strokeWidth={4} />))}
    <ellipse cx={0} cy={30} rx={14} ry={44} fill="#6a6a86" strokeWidth={5} />{[14, 34, 54].map(yy => <path key={yy} d={`M-12,${yy} h24`} stroke="#fff" strokeWidth={4} opacity={0.7} />)}
    <circle cx={0} cy={-18} r={18} fill="#6a6a86" strokeWidth={5} /><circle cx={-7} cy={-22} r={5} fill="#fff" strokeWidth={0} /><path d="M0,-36 L0,-80" strokeWidth={4} />
  </g>;
};

// 1 (hook): the lizard is already falling at 0.0 s and lands on Mummy's head; "Shubh? Ashubh?" pop up
const GrHook: React.FC<V> = ({f, sc}) => {
  const L = 9, p = ip(f, [0, L], [0, 1], drop), landed = f >= L, sh = at(sc, 'शुभ', 1, 40), ash = at(sc, 'अशुभ', 1, 58);
  const lx = 560, ly = lerp(690, 905, p), r = landed ? 80 + Math.sin((f - L) * 0.6) * 10 * Math.max(0, 1 - (f - L) / 20) : lerp(210, 80, p), jit = landed ? Math.sin(f * 2.1) * 6 : 0;
  const up = ip(f, [L, L + 5], [0, 1], back);
  return <Svg><Rasoi><Cam z={1.02 + 0.03 * Math.min(1, f / 75)} cy={1200} x={shake(f, L, 14)}>
    <Mummy x={540 + jit} y={1800} s={1.0} f={f} mood="scared" mouth="shock" look={[0.1, -1]} lh={[lerp(-170, -250, up), lerp(-420, -830, up)]} rh={[lerp(170, 250, up), lerp(-420, -830, up)]} lb={40} rb={-40} />
    {!landed && [-40, 0, 40].map(d => <path key={d} d={`M${lx + d * 1.3},${ly - 250} V${ly - 130}`} stroke="#fff" strokeWidth={12} strokeLinecap="round" opacity={0.9} />)}
    <Gecko x={lx + jit} y={ly} s={0.72} f={f} r={r} mood={landed ? 'happy' : 'scared'} sw={Math.sin(f * 0.8)} />
    <Bang x={840} y={1060} k={ip(f, [L, L + 5], [0, 1], back)} s={0.9} text="!!" />
    <Tag x={330} y={740} k={ip(f, [sh - 3, sh + 4], [0, 1], back)} text="Shubh?" c="#2fa05a" />
    <Tag x={740} y={740} k={ip(f, [ash - 3, ash + 4], [0, 1], back)} text="Ashubh?" c="#e0303f" />
  </Cam></Rasoi></Svg>;
};

// the big old book: closed cover -> open pages
const Kitab: React.FC<{x: number; y: number; s: number; open: number; children?: React.ReactNode}> = ({x, y, s, open, children}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={8} strokeLinejoin="round">
    {open < 0.5 ? <g transform={`scale(${1 - open * 1.6} 1)`}><rect x={-170} y={-200} width={340} height={400} rx={16} fill="#b8322e" /><rect x={-130} y={-160} width={260} height={320} rx={10} fill="none" stroke="#ffd23d" strokeWidth={8} /><circle r={50} fill="none" stroke="#ffd23d" strokeWidth={8} /></g>
      : <g transform={`scale(${(open - 0.5) * 2} 1)`}><path d="M0,-190 C-120,-220 -260,-210 -360,-180 L-360,200 C-260,170 -120,170 0,200 Z" fill="#fff6dc" /><path d="M0,-190 C120,-220 260,-210 360,-180 L360,200 C260,170 120,170 0,200 Z" fill="#fff6dc" /><path d="M-370,210 C-260,184 -120,184 0,214 C120,184 260,184 370,210" fill="none" stroke="#b8322e" strokeWidth={14} />{children}</g>}
  </g>
);
// a page drawing: a little person with a lizard on the head or the foot
const Fig: React.FC<{x: number; y: number; lz: 'head' | 'foot'; hot: number; f: number}> = ({x, y, lz, hot, f}) => (
  <g transform={`translate(${x} ${y})`}>
    {hot > 0 && <circle cx={0} cy={-120} r={150 + Math.sin(f * 0.5) * 6} fill="#ffe23d" opacity={0.55 * Math.min(1, hot)} stroke="none" />}
    <g stroke="#6b3a2a" strokeWidth={9} fill="none" strokeLinecap="round"><circle cx={0} cy={-210} r={38} fill="#ffe3cb" /><path d="M0,-172 V-60 M0,-140 L-60,-90 M0,-140 L60,-90 M0,-60 L-44,10 M0,-60 L44,10" /></g>
    <Gecko x={lz === 'head' ? 0 : 66} y={lz === 'head' ? -262 : 4} s={0.17} f={f} r={90} />
  </g>
);

// 2: Dadi walks in with the thick book and opens it; then the pages: "Sir... kuch", "Pair... kuch aur!"
const GrBook: React.FC<V> = ({f, sc}) => {
  const kh = at(sc, 'खोली', 1, 14), sir = at(sc, 'सिर', 1, 45), pair = at(sc, 'पैर', 1, 75), aur = at(sc, 'और', 1, 100);
  if (f < sir - 4) {
    const w = ip(f, [0, 14], [0, 1], out3), op = ip(f, [kh, kh + 10], [0, 1], io), dx = lerp(-260, 0, w);
    return <Svg><Rasoi><Cam z={1.03} cy={1300}>
      <Mummy x={820} y={1760} s={0.7} f={f} mood="scared" mouth="flat" look={[-0.4, -1]} lh={[-160, -330]} rh={[160, -330]} />
      <Gecko x={830} y={1128} s={0.42} f={f} r={80 + Math.sin(f * 0.2) * 6} mood="soft" sw={Math.sin(f * 0.3) * 0.6} />
      <g transform={`translate(${dx} ${Math.abs(Math.sin(w * Math.PI * 3)) * -14})`}>
        <Human x={300} y={1760} s={0.74} f={f} kind="dadi" mood="soft" mouth="flat" look={[0.4, 0.8]} lh={[-200, -280]} rh={[290, -280]} lb={-30} rb={30} />
        <Kitab x={330} y={1440} s={0.62} open={op} />
      </g>
    </Cam></Rasoi></Svg>;
  }
  const hs = ip(f, [sir - 4, sir + 4], [0, 1], back), hp = ip(f, [pair - 3, pair + 4], [0, 1], back), ka = ip(f, [aur - 3, aur + 5], [0, 1], back);
  return <Svg><Rasoi><Cam z={1 + 0.03 * ip(f, [sir, sir + 90], [0, 1])} cy={1100}>
    <rect width={1080} height={1920} fill="#fff3d6" opacity={0.6} />
    <Kitab x={540} y={1070} s={1.05} open={1}>
      <Fig x={-180} y={110} lz="head" hot={f < pair - 3 ? hs : 0} f={f} />
      <Fig x={180} y={110} lz="foot" hot={hp} f={f} />
      <g transform={`translate(-180 160) scale(${hs})`}><Txt x={0} y={0} s={60} fill="#b8322e">Sir</Txt></g>
      <g transform={`translate(180 160) scale(${hp})`}><Txt x={0} y={0} s={60} fill="#b8322e">Pair</Txt></g>
    </Kitab>
    <Tag x={340} y={720} k={hs} text="Kuch..." c="#3f7fff" />
    <Tag x={700} y={720} k={ka} text="Kuch Aur!" c="#e8457b" />
    <Human x={210} y={1830} s={0.46} f={f} kind="dadi" mood="soft" mouth={f > aur ? 'smile' : 'flat'} look={[0.6, -0.6]} rh={[180, -560 + Math.sin(f * 0.4) * 10]} rb={20} />
    <Mummy x={870} y={1830} s={0.46} f={f} mood="scared" mouth="flat" look={[-0.4, -1]} lh={[-150, -340]} rh={[150, -340]} />
    <Gecko x={876} y={1424} s={0.28} f={f} r={80} mood="happy" />
  </Cam></Rasoi></Svg>;
};

// 3 (re-hook): looking up: the lizard on the ceiling, a big question mark
const GrWhy: React.FC<V> = ({f, sc}) => {
  const as = at(sc, 'असली', 1, 8), ky = at(sc, 'क्यों', 1, 60), q = ip(f, [ky - 4, ky + 5], [0, 1], back), z = 1 + 0.06 * ip(f, [as, as + 12], [0, 1], out3);
  return <Svg><Chhat f={f}><Cam z={z} cy={1150}>
    <Gecko x={500} y={1160} s={1.15} f={f} r={200} belly mood="soft" look={[0.2, 0.9]} sw={Math.sin(f * 0.25) * 0.5} />
    <Bang x={830} y={1360} k={q} s={1.5} c="#3f7fff" text="?" />
    <Bang x={210} y={900} k={ip(f, [ky, ky + 6], [0, 1], back)} s={0.9} c="#e8457b" text="?" />
  </Cam></Chhat></Svg>;
};

// 4: a magnifier on the toe pad: ridges, then countless tiny hairs, then "Chipak!"
const GrToes: React.FC<V> = ({f, sc}) => {
  const ba = at(sc, 'बाल', 1, 40), ch = at(sc, 'चिपका', 1, 85), lens = ip(f, [2, 12], [0, 1], back), hair = ip(f, [ba - 6, ba + 14], [0, 1], out3), cp = ip(f, [ch - 3, ch + 5], [0, 1], back);
  const toes = [-56, -28, 0, 28, 56];
  return <Svg><Chhat f={f}><Cam z={1.02} cy={1150}>
    <Gecko x={330} y={1390} s={0.95} f={f} r={-15} belly mood="soft" look={[0.6, -0.4]} />
    <path d="M512,1152 L432,1232" stroke={INK} strokeWidth={34} strokeLinecap="round" opacity={lens} /><path d="M512,1152 L432,1232" stroke="#8a5a3a" strokeWidth={20} strokeLinecap="round" opacity={lens} />
    <Bubble x={680} y={980} r={230} k={lens} tail={[-200, 240]} id="grlens">
      <rect x={-240} y={-240} width={480} height={480} fill="#fff4dc" />
      <g transform="translate(0 150)">
        <ellipse cx={0} cy={40} rx={110} ry={80} fill="#eef0c4" stroke={INK} strokeWidth={7} />
        {toes.map((a, i) => <g key={i} transform={`rotate(${a})`}>
          <rect x={-34} y={-300} width={68} height={280} rx={34} fill="#eef0c4" stroke={INK} strokeWidth={7} />
          {[0, 1, 2, 3, 4].map(j => <g key={j}><path d={`M-26,${-270 + j * 48} q26,14 52,0`} stroke="#b9bf86" strokeWidth={6} fill="none" />
            {hair > 0 && Array.from({length: 7}).map((_, k) => <path key={k} d={`M${-22 + k * 7.3},${-266 + j * 48 + Math.abs(k - 3) * 1.5} l${-2 + (k % 2) * 4},${-14 * hair}`} stroke="#6a7a3a" strokeWidth={3} />)}</g>)}
        </g>)}
      </g>
    </Bubble>
    <Tag x={680} y={1290} k={cp} text="Chipak!" c="#3f7fff" />
  </Cam></Chhat></Svg>;
};

// 5: wet ceiling -> the feet skid; then a mosquito, the lizard lunges, the grip breaks and it falls towards us
const GrSlip: React.FC<V> = ({f, sc}) => {
  const ge = at(sc, 'गीली', 1, 14), ki = at(sc, 'कीड़े', 1, 50), jh = at(sc, 'झपट', 1, 62), ch = at(sc, 'छूट', 1, 82);
  if (f < ki - 2) {
    const wet = ip(f, [ge - 8, ge + 6], [0, 1], out3), dy = ip(f, [ge - 14, ge - 2], [0, 1], drop), sk = f > ge + 4 ? Math.sin(f * 1.6) * 16 : 0;
    return <Svg><Chhat f={f}><Cam z={1.03} cy={1200}>
      <ellipse cx={540} cy={1220} rx={290 * wet} ry={190 * wet} fill="#7fd0ff" opacity={0.75} />{wet > 0.5 && <path d="M400,1130 q60,-30 120,-10 M600,1300 q50,-20 100,0" stroke="#fff" strokeWidth={14} strokeLinecap="round" fill="none" />}
      {dy < 1 && <path d={`M0,-60 C20,-20 40,10 40,30 C40,56 20,70 0,70 C-20,70 -40,56 -40,30 C-40,10 -20,-20 0,-60 Z`} transform={`translate(540 ${lerp(1720, 1240, dy)}) scale(${lerp(2.4, 1, dy)})`} fill="#5ab8ff" stroke={INK} strokeWidth={6} />}
      <Gecko x={540 + sk} y={1200} s={1.05} f={f} r={180 + sk * 0.6} belly mood={f > ge ? 'scared' : 'soft'} look={[0, 0.8]} sw={sk / 16} />
      {f > ge + 4 && [-1, 1].map(d => <path key={d} d={`M${540 + d * 170},1080 q${d * 30},40 0,80 M${540 + d * 190},1260 q${d * 30},40 0,80`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />)}
    </Cam></Chhat></Svg>;
  }
  const lu = ip(f, [jh - 2, jh + 6], [0, 1], out3), fa = ip(f, [ch, ch + 22], [0, 1], drop), gone = f >= ch;
  const gx = lerp(lerp(420, 620, lu), 520, fa), gy = lerp(lerp(1300, 1060, lu), 1420, fa), gs = lerp(1.0, 1.9, fa), gr = lerp(210, 30, lu) + fa * 260;
  return <Svg><Chhat f={f}><Cam z={1.02} cy={1200} x={shake(f, ch, 18)}>
    <Machhar x={gone ? 780 + (f - ch) * 9 : 790 + Math.sin(f * 0.3) * 40} y={gone ? 860 - (f - ch) * 12 : 880 + Math.cos(f * 0.24) * 30} s={1.1} f={f} r={Math.sin(f * 0.4) * 14} />
    {gone && <Bang x={600} y={760} k={ip(f, [ch, ch + 5], [0, 1], back)} s={0.8} c="#ff3b4e" text="Aaa!" />}
    <Gecko x={gx} y={gy} s={gs} f={f} r={gr} belly mood={gone ? 'scared' : 'angry'} look={[0.5, -0.6]} sw={Math.sin(f * 0.9)} />
  </Cam></Chhat></Svg>;
};

// 6: side view, slow motion: belly-up in the air, the tail swings, it rolls over and lands on its feet; like a cat
const GrTwist: React.FC<V> = ({f, sc}) => {
  const gh = at(sc, 'घुमा', 1, 40), si = at(sc, 'सीधी', 1, 75), bi = at(sc, 'बिल्ली', 1, 100);
  const p = ip(f, [0, si + 4], [0, 1], io), roll = ip(f, [gh - 4, si], [0, 1], io), sy = -Math.cos(roll * Math.PI), landed = f >= si + 4;
  const x = lerp(520, 720, p), y = lerp(760, 1650, p), cat = ip(f, [bi - 4, bi + 4], [0, 1], back), cy = lerp(-10, 70, ip(f, [bi, bi + 16], [0, 1], drop)), cr = lerp(180, 0, ip(f, [bi, bi + 14], [0, 1], io));
  return <Svg><Rasoi><Cam z={1.02} cy={1300} x={shake(f, si + 4, 12)}>
    {!landed && [-60, 0, 60].map(d => <path key={d} d={`M${x + d},${y - 260} V${y - 140}`} stroke="#fff" strokeWidth={12} strokeLinecap="round" opacity={0.85} />)}
    {roll > 0.05 && roll < 0.95 && <path d={`M${x - 250},${y - 60} A120,120 0 0 0 ${x - 250},${y + 80}`} stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" />}
    <g transform={`translate(${x} ${y}) scale(1 ${Math.max(0.12, Math.abs(sy))})`}>
      <Gecko x={0} y={0} s={1.0} f={f} r={90} belly={sy < 0} mood={landed ? 'happy' : 'scared'} look={[0.8, 0]} sw={roll > 0 && roll < 1 ? Math.sin(roll * Math.PI * 2) * 1.4 : Math.sin(f * 0.3) * 0.3} />
    </g>
    <Dust x={x} y={1680} k={(f - si - 4) / 16} s={0.5} />
    <Tag x={330} y={1150} k={f < si ? ip(f, [4, 12], [0, 1], back) : 0} text="Ulta!" c="#e8457b" />
    <Tag x={500} y={1500} k={landed ? ip(f, [si + 4, si + 10], [0, 1], back) : 0} text="Seedha!" c="#2fa05a" />
    <Bubble x={250} y={1400} r={130} k={cat} tail={[200, 180]} id="grcat">
      <rect x={-140} y={-140} width={280} height={280} fill="#cfe9ff" /><g transform={`translate(0 ${cy}) rotate(${cr} 0 -72)`}><Cat x={0} y={0} s={0.36} f={f} /></g>
    </Bubble>
  </Cam></Rasoi></Svg>;
};

// 7 (share line, loops into the hook): Mummy on a stool screaming at the lizard on the wall, then she asks
const GrSend: React.FC<V> = ({f, sc}) => {
  const da = at(sc, 'डर', 1, 40), pu = at(sc, 'पूछ', 1, 70), asking = f >= pu - 2, jit = !asking && f > da - 4 ? Math.sin(f * 2.3) * 7 : 0;
  return <Svg><Rasoi><Cam z={1.02 + 0.03 * Math.min(1, f / 90)} cy={1300}>
    <g stroke={INK} strokeWidth={8} strokeLinejoin="round"><rect x={520} y={1580} width={280} height={34} rx={10} fill="#a8642c" /><path d="M550,1614 L530,1770 M770,1614 L790,1770 M560,1700 H760" fill="none" strokeWidth={14} stroke="#7a4420" /></g>
    <Mummy x={660 + jit} y={1584} s={0.7} f={f} mood={asking ? 'soft' : 'scared'} mouth={asking ? 'flat' : 'shock'} look={asking ? [0, -1] : [-1, 0.2]} lh={asking ? [-150, -330] : [-170, -650]} rh={asking ? [200, -760] : [170, -650]} rb={asking ? -10 : -24} />
    <Gecko x={250} y={1160} s={0.72} f={f} r={-20} mood="happy" walk={f * 0.25} look={[0.8, -0.2]} />
    {!asking && f > da - 4 && <g transform={`translate(660 ${830}) scale(${ip(f, [da - 4, da + 3], [0, 1], back)})`}><Txt x={0} y={0} s={96} fill="#fff" line={INK} lw={0.16}>Aaaa!</Txt></g>}
    <Bang x={850} y={900} k={ip(f, [pu - 2, pu + 6], [0, 1], back)} s={0.8} c="#e8457b" text="?" />
  </Cam></Rasoi></Svg>;
};

export const GIRE_VISUALS: Record<string, React.FC<V>> = {gr_hook: GrHook, gr_book: GrBook, gr_why: GrWhy, gr_toes: GrToes, gr_slip: GrSlip, gr_twist: GrTwist, gr_send: GrSend};
