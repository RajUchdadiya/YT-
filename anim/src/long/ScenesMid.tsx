import React from 'react';
import {Easing, interpolate, random, spring} from 'remotion';
import {Eye, lerp} from '../parts/ElephantRig';
import {INK, Txt} from '../parts/RaccoonRig';
import {TITLE_FONT} from '../parts/Text';
import type {LongVisualProps} from './Long';
import {
  W, H, Stage, Ocean, Peelu, Bubbles, MarineSnow, Glow, Seafloor,
  Angler, Jelly, SmallFish, InfoPill, Magnifier, Football, LockIcon, HeartIcon, useBlink, at,
} from './SeaBase';

const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

// Reusable Sperm Whale cartoon rig (distinct square head!)
export const SpermWhale: React.FC<{x: number; y: number; s?: number; f: number; rot?: number; flip?: boolean; sil?: boolean}> = ({
  x, y, s = 1, f, rot = 0, flip = false, sil = false,
}) => {
  const wag = Math.sin(f * 0.08) * 18;
  const fill = sil ? '#152542' : '#4a5c78';
  const hi = sil ? '#223a63' : '#6f84a3';
  const jaw = sil ? '#0e192e' : '#35455e';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`} stroke={INK} strokeWidth={10} strokeLinejoin="round">
      <path d={`M440,-6 L595,${-105 + wag} L565,0 L595,${105 + wag} L440,22 Z`} fill={jaw} />
      <path d="M-380,-120 C-140,-145 210,-120 455,-12 L455,28 C250,96 20,108 -195,96 L-365,60 Z" fill={fill} />
      <path d="M-330,-96 Q-100,-120 220,-84" fill="none" stroke={hi} strokeWidth={16} opacity={0.45} />
      {/* Iconic square nose front */}
      <path d="M-380,-120 L-415,-98 L-415,52 L-365,60 Z" fill={fill} />
      {/* Narrow lower jaw */}
      <path d="M-390,62 L-150,76 L-170,112 L-378,92 Z" fill={jaw} />
      {/* Tiny lower teeth */}
      {[-345, -305, -265, -225].map(tx => <path key={tx} d={`M${tx},72 l8,-16 l8,16`} fill="#fff" strokeWidth={3} />)}
      {/* Flipper */}
      <path d="M-125,58 Q-80,145 -8,118 Q-45,76 -75,58 Z" fill={jaw} />
      {!sil && <Eye x={-215} y={10} r={22} side={-1} mood="soft" iris="#1b1a2b" lid={fill} line={INK} />}
    </g>
  );
};

// Reusable Giant Squid cartoon rig (long red mantle, huge eye!)
export const GiantSquid: React.FC<{x: number; y: number; s?: number; f: number; rot?: number; eyeScale?: number; flip?: boolean}> = ({
  x, y, s = 1, f, rot = 0, eyeScale = 1, flip = false,
}) => {
  const sw = Math.sin(f * 0.08) * 18;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`} stroke={INK} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
      {/* 2 extra-long feeding tentacles */}
      <path d={`M-110,45 C-280,${120 + sw} -420,${40 - sw} -545,${95 + sw}`} fill="none" stroke="#c9384e" strokeWidth={24} />
      <path d={`M-110,60 C-275,${-20 - sw} -415,${140 + sw} -530,${-10 - sw}`} fill="none" stroke="#d9455c" strokeWidth={24} />
      {/* Shorter arms */}
      {[-45, -20, 5, 30, 55].map((dy, i) => (
        <path key={i} d={`M-110,${dy} Q-235,${dy + Math.sin(f * 0.1 + i) * 28} -340,${dy * 1.45}`} fill="none" stroke="#e04f62" strokeWidth={22} />
      ))}
      {/* Long torpedo mantle */}
      <path d="M-125,0 C-115,-105 240,-100 470,0 C240,100 -115,105 -125,0 Z" fill="#e04f62" />
      <path d="M350,-48 L515,-105 L490,0 L515,105 L350,48 Z" fill="#b82e43" />
      <path d="M-75,-52 Q160,-80 390,-22" fill="none" stroke="#ff9aa6" strokeWidth={14} opacity={0.42} />
      {/* HUGE eye */}
      <Eye x={-72} y={-8} r={54 * eyeScale} side={-1} mood="scared" iris="#ffd23a" lid="#e04f62" line={INK} />
    </g>
  );
};

// =========================================================================
// SECTION 3: ANDHERE KI LADAI (1000 m) (6 scenes)
// =========================================================================

// Re-hook scene ("in: light"): last blue fades to black, only Peelu's headlight remains!
export const LightGone: React.FC<LongVisualProps> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  const fade = interpolate(p, [0, 0.55], [0, 1], cl);
  return (
    <Stage>
      <Ocean depth={lerp(650, 1450, fade)} f={f} id="lg" />
      <rect width={W} height={H} fill="#020612" opacity={fade * 0.72} />
      <Peelu x={500} y={540} s={1.08} f={f} light lightLen={1280} lightOp={0.32} />
      <InfoPill x={960} y={885} text="Yahin Se Kahani Palatti Hai!" color="#7dffe6" size={44} />
    </Stage>
  );
};

export const SpermWhaleDive: React.FC<LongVisualProps> = ({f, dur}) => {
  const p = f / Math.max(1, dur);
  return (
    <Stage>
      <Ocean depth={1050} f={f} id="swd" />
      <SpermWhale x={1150 - p * 190} y={240 + p * 340} s={1.32} f={f} rot={-32} sil />
      <Bubbles x={960} y={480} f={f} n={14} spread={280} rise={260} />
      <Peelu x={335} y={660} s={0.78} f={f} tilt={-14} light lightLen={1100} lightOp={0.28} />
      {/* 1 Ghanta+ timer badge */}
      <g transform="translate(1420 265)">
        <rect x={-165} y={-88} width={330} height={176} rx={30} fill={INK} opacity={0.9} stroke="#7dffe6" strokeWidth={6} />
        <circle cx={-92} cy={0} r={42} fill="#172c4d" stroke="#7dffe6" strokeWidth={6} />
        <line x1={-92} y1={0} x2={-92} y2={-26} stroke="#ffd23a" strokeWidth={6} strokeLinecap="round" />
        <line x1={-92} y1={0} x2={-72} y2={6} stroke="#ffd23a" strokeWidth={6} strokeLinecap="round" />
        <Txt x={54} y={-8} s={46} fill="#ffd23a">1 Hr+</Txt>
        <Txt x={54} y={42} s={32} fill="#dff6ff">Saans</Txt>
      </g>
    </Stage>
  );
};

export const SonarClick: React.FC<LongVisualProps> = ({f, sc, fps}) => {
  const c1 = at(sc, 'क्लिक', 1, fps) ?? 20;
  const c2 = at(sc, 'क्लिक', 2, fps) ?? Math.round(fps * 3.5);
  const pulse = (t0: number) => {
    const dt = f - t0;
    if (dt < 0 || dt > 55) return null;
    return dt / 55;
  };
  const rings = [pulse(c1), pulse(c1 + 12), pulse(c2), pulse((f % 60 === 0 ? f : f - (f % 60)))].filter((v): v is number => v !== null);
  return (
    <Stage>
      <Ocean depth={1150} f={f} id="sc" />
      <SpermWhale x={580} y={535} s={1.08} f={f} flip />
      {/* Concentric sonar rings shooting forward from whale's forehead */}
      {rings.map((q, i) => (
        <path
          key={i}
          d={`M${1020 + q * 540},${510 - 90 - q * 240} A${120 + q * 240},${120 + q * 240} 0 0 1 ${1020 + q * 540},${510 + 90 + q * 240}`}
          fill="none"
          stroke="#7dffe6"
          strokeWidth={12 * (1 - q * 0.5)}
          strokeLinecap="round"
          opacity={1 - q}
        />
      ))}
      <InfoPill x={1350} y={320} text="CLICK!  CLICK!" color="#7dffe6" size={44} />
    </Stage>
  );
};

export const GiantSquidScene: React.FC<LongVisualProps> = ({f, dur}) => {
  const showBall = f >= dur * 0.3;
  const bk = interpolate(f, [dur * 0.3, dur * 0.45], [0, 1], {...cl, easing: Easing.out(Easing.back(1.3))});
  return (
    <Stage>
      <Ocean depth={1200} f={f} id="gs" />
      <GiantSquid x={1060} y={540} s={1.26} f={f} eyeScale={1.25} />
      {showBall && (
        <g transform={`translate(540 300) scale(${bk})`}>
          <Football x={0} y={0} r={80} />
          <line x1={76} y1={28} x2={370} y2={185} stroke="#ffd23a" strokeWidth={8} strokeDasharray="14 10" />
          <InfoPill x={0} y={130} text="Aankh = Football!" color="#ffd23a" size={36} />
        </g>
      )}
    </Stage>
  );
};

export const WhaleVsSquid: React.FC<LongVisualProps> = ({f}) => {
  const sway = Math.sin(f * 0.05) * 14;
  return (
    <Stage>
      <Ocean depth={1350} f={f} id="wvs" />
      {/* Swirling dramatic showdown (both rivals framed clearly, zero gore!) */}
      <g transform="translate(960 540)">
        <circle r={345} fill="#1b3a66" opacity={0.28} />
        <g transform={`rotate(${sway * 0.6})`}>
          <SpermWhale x={-295} y={-20 + sway} s={0.82} f={f} rot={10} flip sil={false} />
          <GiantSquid x={295} y={30 - sway} s={0.78} f={f} rot={-12} />
        </g>
        <Bubbles x={0} y={200} f={f} n={24} spread={480} rise={440} scale={1.15} />
      </g>
      <InfoPill x={960} y={900} text="Kisi Ne Dekha Nahi!" color="#ffd23a" size={44} />
    </Stage>
  );
};

export const SuckerScars: React.FC<LongVisualProps> = ({f}) => {
  const mx = 960 + Math.sin(f * 0.04) * 55;
  const my = 520 + Math.cos(f * 0.05) * 24;
  return (
    <Stage>
      <Ocean depth={1200} f={f} id="ss" />
      {/* Close-up cartoon whale skin */}
      <rect x={160} y={240} width={1420} height={600} rx={90} fill="#465873" stroke={INK} strokeWidth={12} />
      <path d="M260,340 Q860,290 1480,350" fill="none" stroke="#6f84a3" strokeWidth={24} strokeLinecap="round" opacity={0.4} />
      {/* Clean round sucker ring marks (not gory!) */}
      {[
        [620, 460, 42],
        [740, 520, 36],
        [860, 480, 48],
        [990, 560, 40],
        [1110, 490, 38],
      ].map(([cx, cy, r], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="#d9e4f5" strokeWidth={10} opacity={0.85} />
          <circle cx={cx} cy={cy} r={r * 0.52} fill="none" stroke="#a6bad6" strokeWidth={5} strokeDasharray="10 8" opacity={0.65} />
        </g>
      ))}
      <Magnifier x={mx} y={my} r={145} rot={38} />
      <InfoPill x={870} y={910} text="Squid Ke Sucker Nishaan" color="#7dffe6" size={42} />
    </Stage>
  );
};

// =========================================================================
// SECTION 4: MIDNIGHT ZONE (1000-4000 m) (7 scenes)
// =========================================================================

// Pitch black: Peelu's headlight switches OFF on word "बंद"!
export const MidnightDark: React.FC<LongVisualProps> = ({f, dur, sc}) => {
  const offAt = at(sc, 'बंद') ?? Math.round(dur * 0.55);
  const isOff = f >= offAt;
  return (
    <Stage bg="#02050f">
      <Ocean depth={1800} f={f} id="md" />
      <rect width={W} height={H} fill="#01030a" opacity={isOff ? 0.92 : 0.25} />
      <Peelu x={960} y={530} s={1.15} f={f} light={!isOff} lightLen={1100} lightOp={isOff ? 0 : 0.34} />
      <InfoPill x={960} y={880} text={isOff ? 'LIGHT: OFF!' : 'LIGHT: ON'} color={isOff ? '#ff6b6b' : '#ffd23a'} size={46} />
    </Stage>
  );
};

// Key showcase still: bioluminescence everywhere! Glowing jellyfish, glowing dots, siphonophore chain, "3/4" badge.
export const GlowShow: React.FC<LongVisualProps> = ({f}) => {
  const pulse = 0.8 + 0.2 * Math.sin(f * 0.09);
  return (
    <Stage bg="#020612">
      <rect width={W} height={H} fill="#020614" />
      {/* Bioluminescent background dots */}
      {Array.from({length: 75}).map((_, i) => {
        const cx = random(`gsx${i}`) * W;
        const cy = (random(`gsy${i}`) * H + f * (0.2 + random(`gss${i}`) * 0.4)) % H;
        const c = ['#7dffe6', '#5ee0ff', '#ff6fd8', '#a08cff'][i % 4];
        const r = 3 + random(`gsr${i}`) * 7;
        return (
          <g key={i} opacity={(0.45 + 0.5 * Math.sin(f * 0.08 + i)) * pulse}>
            <circle cx={cx} cy={cy} r={r * 3} fill={c} opacity={0.14} />
            <circle cx={cx} cy={cy} r={r} fill={c} />
          </g>
        );
      })}
      {/* Glowing siphonophore chain drifting diagonally */}
      {Array.from({length: 12}).map((_, i) => {
        const sx = 240 + i * 74;
        const sy = 360 + Math.sin(f * 0.05 + i * 0.55) * 48 + i * 32;
        return (
          <g key={i}>
            <Glow x={sx} y={sy} r={52} c="#5ee0ff" op={0.75} />
            <ellipse cx={sx} cy={sy} rx={24} ry={16} fill="#c8f8ff" stroke="#5ee0ff" strokeWidth={4} />
          </g>
        );
      })}
      {/* Glowing jellyfish */}
      <Jelly x={1350} y={355} s={1.12} f={f} c="#ff6fd8" seed={1} />
      <Jelly x={1565} y={485} s={0.72} f={f} c="#7dffe6" seed={3} />
      <Jelly x={390} y={690} s={0.85} f={f} c="#8fa8ff" seed={5} />
      {/* Tiny Peelu watching with light OFF */}
      <Peelu x={760} y={695} s={0.58} f={f} light={false} />
      {/* Big "3/4" badge */}
      <g transform="translate(960 285)">
        <rect x={-165} y={-88} width={330} height={176} rx={36} fill={INK} opacity={0.9} stroke="#7dffe6" strokeWidth={6} />
        <Txt x={0} y={14} s={94} fill="#ffd23a">3/4</Txt>
        <Txt x={0} y={66} s={32} fill="#7dffe6">Khud Chamakte!</Txt>
      </g>
    </Stage>
  );
};

// Key showcase still: Anglerfish lure attracts a small fish -> SNAP!
export const AnglerLure: React.FC<LongVisualProps> = ({f, dur, sc}) => {
  const snapAt = at(sc, 'झटके') ?? Math.round(dur * 0.72);
  const approach = interpolate(f, [0, snapAt - 4], [0, 1], cl);
  const jawOpen = f < snapAt ? interpolate(f, [snapAt - 22, snapAt], [0.2, 1], cl) : interpolate(f, [snapAt, snapAt + 6, snapAt + 20], [1, 0, 0.2], cl);
  const fishVisible = f < snapAt + 2;
  const fx = lerp(310, 815, approach);
  const fy = 455 + Math.sin(f * 0.12) * 14;
  return (
    <Stage>
      <Ocean depth={2100} f={f} id="al" />
      <Peelu x={265} y={760} s={0.62} f={f} tilt={-16} light lightLen={1180} lightOp={0.22} />
      <Angler x={1150} y={625} s={1.18} f={f} jawOpen={jawOpen} lureGlow={1} mood={f >= snapAt ? 'sly' : 'sly'} />
      {fishVisible && <SmallFish x={fx} y={fy} s={0.92} f={f} c="#ff944d" stripe="#fff" flip seed={2} />}
      {f >= snapAt && f < snapAt + 22 && (
        <InfoPill x={845} y={405} text="SNAP!" color="#ffd23a" size={58} />
      )}
    </Stage>
  );
};

export const AnglerTeeth: React.FC<LongVisualProps> = ({f}) => {
  const chomp = Math.sin(f * 0.12) * 8;
  return (
    <Stage>
      <Ocean depth={2100} f={f} id="at" />
      {/* Big dramatic close-up of inward-pointing teeth */}
      <g transform="translate(960 545)" stroke={INK} strokeWidth={10} strokeLinejoin="round">
        <ellipse cx={0} cy={0} rx={520} ry={305} fill="#4c3d68" />
        <ellipse cx={0} cy={0} rx={420} ry={225} fill="#1f1533" />
        {/* Upper inward teeth */}
        {[-280, -170, -60, 50, 160, 270].map((tx, i) => (
          <path key={`u${i}`} d={`M${tx - 32},${-210 + chomp} L${tx + 22},${-45 + chomp} L${tx + 38},${-205 + chomp} Z`} fill="#fffdf6" strokeWidth={7} />
        ))}
        {/* Lower inward teeth */}
        {[-260, -150, -40, 70, 180, 290].map((tx, i) => (
          <path key={`l${i}`} d={`M${tx - 32},${210 - chomp} L${tx + 22},${45 - chomp} L${tx + 38},${205 - chomp} Z`} fill="#fffdf6" strokeWidth={7} />
        ))}
        {/* Arrows showing inward direction */}
        <path d="M-210,0 L-50,0 M-85,-32 L-45,0 L-85,32" fill="none" stroke="#ffd23a" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M210,0 L50,0 M85,-32 L45,0 L85,32" fill="none" stroke="#ffd23a" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <InfoPill x={960} y={915} text="Sirf Andar Jaane Ka Raasta!" color="#ffd23a" size={42} />
    </Stage>
  );
};

// Magnifier finds the tiny male stuck to the female's belly!
export const AnglerMale: React.FC<LongVisualProps> = ({f, dur, sc}) => {
  const findAt = at(sc, 'पति') ?? Math.round(dur * 0.58);
  const k = interpolate(f, [Math.max(0, findAt - 22), findAt + 8], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const mx = lerp(680, 1265, k);
  const my = lerp(380, 738, k);
  return (
    <Stage>
      <Ocean depth={2100} f={f} id="am" />
      <Angler x={1150} y={540} s={1.22} f={f} fusedMale />
      <Peelu x={290} y={520} s={0.62} f={f} light lightLen={1100} lightOp={0.22} />
      <Magnifier x={mx} y={my} r={108} rot={-35} />
      {f >= findAt && <InfoPill x={1265} y={885} text="Ye Chhota = Pati!" color="#ff8fb1" size={40} />}
    </Stage>
  );
};

// Comedy beat: tiny male fused with heart + "Hamesha" + Lock icon!
export const AnglerFused: React.FC<LongVisualProps> = ({f, dur}) => {
  const lockBeat = f >= dur * 0.48;
  const lk = interpolate(f, [dur * 0.48, dur * 0.6], [0, 1], {...cl, easing: Easing.out(Easing.back(1.3))});
  const beat = 1 + Math.sin(f * 0.2) * 0.08;
  return (
    <Stage>
      <Ocean depth={2100} f={f} id="af" />
      <Angler x={900} y={555} s={1.28} f={f} fusedMale mood="soft" />
      <g transform={`translate(1060 400) scale(${beat})`}>
        <HeartIcon x={0} y={0} s={1.25} />
      </g>
      {lockBeat && (
        <g transform={`translate(1390 615) scale(${lk})`}>
          <LockIcon x={0} y={0} s={1.2} />
          <InfoPill x={0} y={135} text="Hamesha!" color="#ffd23a" size={44} />
        </g>
      )}
    </Stage>
  );
};

export const GulperEel: React.FC<LongVisualProps> = ({f, dur, sc}) => {
  const openAt = at(sc, 'थैला') ?? Math.round(dur * 0.4);
  const openK = interpolate(f, [0, openAt + 12], [0.25, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
  const sw = Math.sin(f * 0.08) * 26;
  return (
    <Stage>
      <Ocean depth={2100} f={f} id="ge" />
      <g transform="translate(880 540)" stroke={INK} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round">
        {/* Long thin whip tail */}
        <path d={`M90,0 C280,${-70 + sw} 490,${110 - sw} 740,${-40 + sw}`} fill="none" stroke="#475982" strokeWidth={28} />
        <Glow x={740} y={-40 + sw} r={55} c="#ff6fd8" />
        <circle cx={740} cy={-40 + sw} r={14} fill="#ffd6f5" strokeWidth={4} />
        {/* Huge balloon-bag mouth */}
        <path
          d={`M120,-35 C-60,${-190 * openK - 40} -380,${-170 * openK - 40} -465,0 C-380,${240 * openK + 40} -60,${260 * openK + 40} 120,35 Z`}
          fill="#3d4d73"
          stroke="#6b80b3"
          strokeWidth={10}
        />
        <path d={`M-450,0 Q-200,${-100 * openK} 95,-20 Q-200,${210 * openK} -450,0 Z`} fill="#6b2350" strokeWidth={7} />
        <Eye x={-350} y={-95 * openK - 18} r={24} side={-1} mood="scared" iris="#ffd23a" lid="#3d4d73" line={INK} />
      </g>
      <InfoPill x={960} y={915} text="Muh > Poora Sharir!" color="#7dffe6" size={44} />
    </Stage>
  );
};
