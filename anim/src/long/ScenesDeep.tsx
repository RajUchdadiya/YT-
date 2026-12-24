import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, spring} from 'remotion';
import {Eye, lerp} from '../parts/ElephantRig';
import {INK, Txt} from '../parts/RaccoonRig';
import {TITLE_FONT} from '../parts/Text';
import type {LongThumbProps, LongVisualProps} from './Long';
import {
  W, H, Stage, Ocean, Peelu, Bubbles, MarineSnow, Glow, Seafloor,
  Angler, HandIcon, InfoPill, useBlink, at,
} from './SeaBase';

const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

// Cute pink Dumbo octopus flapping its ear-like fins!
export const DumboOctopus: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => {
  const flap = Math.sin(f * 0.14) * 26;
  const hover = Math.sin(f * 0.06) * 22;
  const blink = useBlink(f, 105);
  return (
    <g transform={`translate(${x} ${y + hover}) scale(${s})`} stroke={INK} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round">
      {/* Ear-like fins */}
      <g transform={`translate(-155 -105) rotate(${-18 - flap})`}>
        <ellipse cx={-76} cy={0} rx={96} ry={46} fill="#ffb8d1" />
        <ellipse cx={-68} cy={4} rx={58} ry={22} fill="#ff8fb8" stroke="none" opacity={0.65} />
      </g>
      <g transform={`translate(155 -105) rotate(${18 + flap})`}>
        <ellipse cx={76} cy={0} rx={96} ry={46} fill="#ffb8d1" />
        <ellipse cx={68} cy={4} rx={58} ry={22} fill="#ff8fb8" stroke="none" opacity={0.65} />
      </g>
      {/* Cute webbed umbrella bell body */}
      <path
        d="M-190,115 C-225,-120 -135,-235 0,-235 C135,-235 225,-120 190,115 Q135,172 95,122 Q48,175 0,126 Q-48,175 -95,122 Q-135,172 -190,115 Z"
        fill="#ff9ec2"
      />
      <path d="M-110,-155 Q-20,-212 95,-152" fill="none" stroke="#ffd8e7" strokeWidth={18} strokeLinecap="round" opacity={0.6} />
      {/* Rosy cheeks */}
      <ellipse cx={-105} cy={32} rx={30} ry={16} fill="#ff6699" stroke="none" opacity={0.45} />
      <ellipse cx={105} cy={32} rx={30} ry={16} fill="#ff6699" stroke="none" opacity={0.45} />
      {/* Cute eyes */}
      <Eye x={-64} y={-28} r={36} side={-1} mood="soft" blink={blink} iris="#2b1e3d" lid="#ff9ec2" line={INK} />
      <Eye x={64} y={-28} r={36} side={1} mood="soft" blink={blink} iris="#2b1e3d" lid="#ff9ec2" line={INK} />
      <path d="M-24,42 Q0,66 24,42" fill="none" strokeWidth={8} />
    </g>
  );
};

// =========================================================================
// SECTION 5: ABYSS (4000-6000 m) (5 scenes)
// =========================================================================

export const AbyssFloor: React.FC<LongVisualProps> = ({f}) => (
  <Stage>
    <Ocean depth={4000} f={f} id="af" />
    <Seafloor y={840} fill="#1f3454" ridge="#2d4870" />
    <Peelu x={470} y={605} s={0.95} f={f} light lightLen={1100} lightOp={0.28} />
    {/* Fridge icon + thermometer "< 4°C" */}
    <g transform="translate(1150 510)" stroke={INK} strokeWidth={10} strokeLinejoin="round">
      <rect x={-120} y={-190} width={240} height={380} rx={28} fill="#d8f2ff" />
      <line x1={-120} y1={-40} x2={120} y2={-40} />
      <line x1={74} y1={-140} x2={74} y2={-80} strokeWidth={14} strokeLinecap="round" />
      <line x1={74} y1={10} x2={74} y2={95} strokeWidth={14} strokeLinecap="round" />
      <Txt x={0} y={245} s={50} fill="#7dffe6">&lt; 4°C</Txt>
    </g>
    {/* Thermometer */}
    <g transform="translate(1410 515)" stroke={INK} strokeWidth={8}>
      <rect x={-22} y={-165} width={44} height={260} rx={22} fill="#eaf8ff" />
      <circle cx={0} cy={120} r={46} fill="#3aa8ff" />
      <rect x={-10} y={-40} width={20} height={140} rx={10} fill="#3aa8ff" stroke="none" />
    </g>
  </Stage>
);

// Key showcase still: Cute Dumbo octopus!
export const DumboScene: React.FC<LongVisualProps> = ({f}) => (
  <Stage>
    <Ocean depth={4500} f={f} id="dm" />
    <Seafloor y={920} fill="#14233b" ridge="#1d3252" />
    <Glow x={980} y={535} r={340} c="#ff9ec2" op={0.28} />
    <Peelu x={360} y={535} s={0.78} f={f} light lightLen={1100} lightOp={0.28} />
    <DumboOctopus x={1060} y={525} s={1.25} f={f} />
    <InfoPill x={1060} y={885} text="Haathi Jaise Kaan!" color="#ffb8d1" size={42} />
  </Stage>
);

export const DumboRecord: React.FC<LongVisualProps> = ({f}) => (
  <Stage>
    <Ocean depth={4500} f={f} id="dmr" />
    <Seafloor y={910} fill="#14233b" ridge="#1d3252" />
    <DumboOctopus x={780} y={535} s={1.15} f={f} />
    {/* Depth signpost */}
    <g transform="translate(1320 580)" stroke={INK} strokeWidth={10} strokeLinejoin="round">
      <rect x={-14} y={0} width={28} height={340} fill="#6b523e" />
      <rect x={-185} y={-110} width={370} height={138} rx={24} fill="#ffd23a" />
      <Txt x={0} y={-40} s={56} fill={INK}>~7,000 m</Txt>
      <Txt x={0} y={10} s={32} fill="#3a2915">Sabse Gehra!</Txt>
    </g>
  </Stage>
);

// Clean white cartoon whale skeleton covered in colourful little critters ("ek chhota sa shehar")
export const WhaleFall: React.FC<LongVisualProps> = ({f}) => (
  <Stage>
    <Ocean depth={4800} f={f} id="wf" />
    <Seafloor y={840} fill="#182a45" ridge="#223859" />
    <Peelu x={295} y={405} s={0.62} f={f} tilt={24} light lightLen={1150} lightOp={0.22} />
    {/* Clean white cartoon whale skeleton (zero gore!) */}
    <g transform="translate(960 765)" stroke={INK} strokeWidth={8} strokeLinejoin="round">
      {/* Spine */}
      <path d="M-470,15 Q0,-105 490,25" fill="none" stroke="#f2f6ff" strokeWidth={34} strokeLinecap="round" />
      {/* Ribcage */}
      {[-140, -60, 20, 100, 180, 260].map((rx, i) => (
        <path key={i} d={`M${rx},${-38 + Math.abs(i - 2.5) * 6} Q${rx - 22},60 ${rx + 10},118`} fill="none" stroke="#ffffff" strokeWidth={24} strokeLinecap="round" />
      ))}
      {/* Friendly clean skull */}
      <path d="M-545,45 C-520,-95 -280,-105 -180,-30 L-190,65 Q-370,105 -545,45 Z" fill="#f5f8ff" />
      <circle cx={-340} cy={-2} r={24} fill="#182a45" strokeWidth={5} />
    </g>
    {/* Colourful little creatures partying around the whale fall */}
    {[[680, 795, '#ff7b54'], [880, 710, '#7dffe6'], [1040, 815, '#ffd23a'], [1220, 760, '#ff6fd8'], [1340, 835, '#8fa8ff']].map(([cx, cy, c], i) => (
      <g key={i} transform={`translate(${cx} ${Number(cy) + Math.sin(f * 0.1 + i) * 5})`}>
        <ellipse rx={24} ry={16} fill={String(c)} stroke={INK} strokeWidth={5} />
        <circle cx={-8} cy={-5} r={4} fill={INK} />
        <circle cx={8} cy={-5} r={4} fill={INK} />
      </g>
    ))}
    <InfoPill x={960} y={295} text="Chhota Sa Shehar!" color="#7dffe6" size={44} />
  </Stage>
);

// Round pink sea pigs walking on tiny tube legs
export const SeaPig: React.FC<LongVisualProps> = ({f}) => {
  const walk = (i: number) => Math.sin(f * 0.18 + i * 2) * 10;
  return (
    <Stage>
      <Ocean depth={5000} f={f} id="sp" />
      <Seafloor y={840} fill="#1f3454" ridge="#2d4870" />
      {[0, 1, 2].map(i => (
        <g key={i} transform={`translate(${540 + i * 390 + (f * 0.8) % 90} ${790 - (i === 1 ? 30 : 0)}) scale(${i === 1 ? 1.15 : 0.88})`} stroke={INK} strokeWidth={9} strokeLinejoin="round">
          {/* Little walking tube legs */}
          {[-80, -35, 10, 55, 95].map((lx, j) => (
            <path key={j} d={`M${lx},35 L${lx + (j % 2 ? walk(j) : -walk(j))},86`} stroke="#ff9ec2" strokeWidth={20} strokeLinecap="round" />
          ))}
          {/* Round chubby pink body */}
          <ellipse cx={0} cy={0} rx={138} ry={78} fill="#ffb8d1" />
          {/* Cute antennae */}
          <path d="M-98,-48 Q-128,-102 -152,-82" fill="none" stroke="#ff9ec2" strokeWidth={18} strokeLinecap="round" />
          <path d="M-66,-60 Q-84,-118 -108,-102" fill="none" stroke="#ff9ec2" strokeWidth={16} strokeLinecap="round" />
          <Eye x={-78} y={-8} r={18} side={-1} mood="soft" iris={INK} lid="#ffb8d1" line={INK} />
          <ellipse cx={-105} cy={18} rx={18} ry={10} fill="#ff6699" stroke="none" opacity={0.4} />
        </g>
      ))}
      <InfoPill x={960} y={325} text="Samundar Ka Suar!" color="#ffb8d1" size={44} />
    </Stage>
  );
};

// =========================================================================
// SECTION 6: HADAL ZONE (6000-11000 m) (5 scenes)
// =========================================================================

export const TrenchEdge: React.FC<LongVisualProps> = ({f}) => (
  <Stage>
    <Ocean depth={6000} f={f} id="te2" />
    {/* Abyss cliff dropping into pitch-black canyon */}
    <path d="M-40,620 L820,620 L920,680 L1020,1090 L-40,1090 Z" fill="#23314a" stroke={INK} strokeWidth={10} />
    <path d="M1680,680 L1960,640 L1960,1090 L1580,1090 Z" fill="#172033" stroke={INK} strokeWidth={10} />
    {/* Peelu peeking nervously over the cliff */}
    <Peelu x={765} y={480} s={0.9} f={f} tilt={32} light lightLen={960} lightOp={0.28} lightAngle={28} />
    {/* Signpost */}
    <g transform="translate(460 510)" stroke={INK} strokeWidth={9} strokeLinejoin="round">
      <rect x={-12} y={0} width={24} height={130} fill="#6b523e" />
      <rect x={-180} y={-92} width={360} height={106} rx={22} fill="#ff6f91" />
      <Txt x={0} y={-24} s={48} fill="#ffffff">PAATAL LOK!</Txt>
    </g>
  </Stage>
);

export const Snailfish: React.FC<LongVisualProps> = ({f}) => {
  const sw = Math.sin(f * 0.1) * 26;
  return (
    <Stage>
      <Ocean depth={8336} f={f} id="sf" />
      <Peelu x={315} y={530} s={0.68} f={f} light lightLen={1180} lightOp={0.26} />
      {/* Pale pink tadpole-shaped snailfish */}
      <g transform={`translate(1050 ${535 + Math.sin(f * 0.06) * 14})`} stroke={INK} strokeWidth={9} strokeLinejoin="round">
        <path d={`M110,0 C240,${-55 + sw} 360,${55 - sw} 495,${sw}`} fill="none" stroke="#ffd8e8" strokeWidth={52} strokeLinecap="round" opacity={0.85} />
        <ellipse cx={-30} cy={0} rx={195} ry={125} fill="#ffd8e8" fillOpacity={0.86} />
        <path d="M-125,40 Q-55,155 45,98 Z" fill="#ffc2dc" fillOpacity={0.7} />
        <Eye x={-125} y={-26} r={26} side={-1} mood="soft" iris="#1b1a2b" lid="#ffd8e8" line={INK} />
        <path d="M-212,24 Q-175,42 -142,22" fill="none" strokeWidth={6} strokeLinecap="round" />
      </g>
      <g transform="translate(1050 285)">
        <rect x={-185} y={-54} width={370} height={108} rx={30} fill={INK} opacity={0.9} stroke="#ffd23a" strokeWidth={5} />
        <Txt x={0} y={14} s={50} fill="#ffd23a">8,336 m Record!</Txt>
      </g>
    </Stage>
  );
};

// Beat 1: wobbly jelly body; Beat 2: air balloon squashed flat while snailfish (no air bag) stays happy!
export const SnailfishBody: React.FC<LongVisualProps> = ({f, dur}) => {
  const showTest = f >= dur * 0.42;
  const sq = showTest ? interpolate(f, [dur * 0.42, dur * 0.7], [1, 0.28], cl) : 1;
  const wob = Math.sin(f * 0.16) * 0.05;
  return (
    <Stage>
      <Ocean depth={8336} f={f} id="sfb" />
      {/* Snailfish (no air bladder -> stays fine!) */}
      <g transform={`translate(${showTest ? 610 : 960} 535) scale(${1 + wob} ${1 - wob})`} stroke={INK} strokeWidth={9} strokeLinejoin="round">
        <path d="M110,0 Q260,-30 370,12" fill="none" stroke="#ffd8e8" strokeWidth={46} strokeLinecap="round" opacity={0.85} />
        <ellipse cx={-25} cy={0} rx={180} ry={115} fill="#ffd8e8" fillOpacity={0.85} />
        <Eye x={-110} y={-24} r={26} side={-1} mood="soft" iris="#1b1a2b" lid="#ffd8e8" line={INK} />
        <InfoPill x={0} y={190} text="Hawa Nahi = OK!" color="#5ef28d" size={38} />
      </g>
      {showTest && (
        <g transform="translate(1310 535)">
          {/* Air balloon squashed flat by downward pressure arrows */}
          <g transform={`scale(${1.2 - sq * 0.2} ${sq})`}>
            <ellipse cx={0} cy={0} rx={135} ry={135} fill="#ff5454" stroke={INK} strokeWidth={9} />
            <Txt x={0} y={14} s={42} fill="#fff">HAWA</Txt>
          </g>
          <path d="M0,-250 L0,-145 M-28,-175 L0,-140 L28,-175" fill="none" stroke="#ffd23a" strokeWidth={12} strokeLinecap="round" />
          <path d="M0,250 L0,145 M-28,175 L0,140 L28,175" fill="none" stroke="#ffd23a" strokeWidth={12} strokeLinecap="round" />
          <InfoPill x={0} y={295} text="Pichak Gaya!" color="#ff6b6b" size={38} />
        </g>
      )}
    </Stage>
  );
};

// Big white foam (thermocol) cup goes down on a line and shrinks tiny -> "1000x" pressure badge
export const PressureScene: React.FC<LongVisualProps> = ({f, dur, sc}) => {
  const crunchAt = at(sc, 'सिकुड़') ?? Math.round(dur * 0.45);
  const k = interpolate(f, [Math.max(0, crunchAt - 20), crunchAt + 12], [0, 1], cl);
  const cupS = lerp(1.65, 0.48, k);
  return (
    <Stage>
      <Ocean depth={9000} f={f} id="pr" />
      {/* Before (left) big cup */}
      <g transform="translate(560 545) scale(1.65)" stroke={INK} strokeWidth={7} strokeLinejoin="round">
        <path d="M-56,-76 L56,-76 L40,78 L-40,78 Z" fill="#ffffff" />
        <ellipse cx={0} cy={-76} rx={56} ry={14} fill="#eaf4ff" />
      </g>
      <Txt x={560} y={760} s={40} fill="#a8e6ff">Surface (1x)</Txt>
      {/* Arrow */}
      <path d="M760,545 L1030,545 M995,508 L1038,545 L995,582" fill="none" stroke="#ffd23a" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
      {/* After (right) shrunk cup */}
      <g transform={`translate(1260 545) scale(${cupS})`} stroke={INK} strokeWidth={10} strokeLinejoin="round">
        <path d="M-56,-76 L56,-76 L40,78 L-40,78 Z" fill="#ffffff" />
        <ellipse cx={0} cy={-76} rx={56} ry={14} fill="#eaf4ff" />
      </g>
      <g transform="translate(1260 760)">
        <rect x={-170} y={-50} width={340} height={100} rx={28} fill="#ff5454" stroke={INK} strokeWidth={7} />
        <Txt x={0} y={16} s={48} fill="#ffd23a">1000x Dabaav!</Txt>
      </g>
    </Stage>
  );
};

// Beat 1: many small amphipods on mud; Beat 2: one giant one next to a 1-foot ruler!
export const AmphipodScene: React.FC<LongVisualProps> = ({f, dur}) => {
  const showGiant = f >= dur * 0.45;
  const k = interpolate(f, [dur * 0.45, dur * 0.58], [0, 1], {...cl, easing: Easing.out(Easing.back(1.2))});
  const Pod: React.FC<{x: number; y: number; s: number; flip?: boolean}> = ({x, y, s, flip}) => (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} stroke={INK} strokeWidth={8} strokeLinejoin="round">
      {[-80, -35, 10, 55].map((lx, i) => <path key={i} d={`M${lx},28 L${lx - 20},76`} stroke="#ffd2b0" strokeWidth={12} strokeLinecap="round" />)}
      <path d="M-125,0 C-105,-78 95,-78 145,12 Q45,58 -125,22 Z" fill="#ffe1c4" />
      <path d="M-120,-8 L-180,-38 M-115,4 L-175,18" fill="none" stroke="#ffe1c4" strokeWidth={7} strokeLinecap="round" />
      <circle cx={-82} cy={-14} r={11} fill={INK} stroke="none" />
    </g>
  );
  return (
    <Stage>
      <Ocean depth={10500} f={f} id="amp" />
      <Seafloor y={840} fill="#142238" ridge="#1e314f" />
      {!showGiant ? (
        <>
          {[[420, 795, 0.72, false], [740, 815, 0.65, true], [1080, 790, 0.78, false], [1390, 825, 0.62, true]].map(([x, y, s, fl], i) => (
            <Pod key={i} x={Number(x) + Math.sin(f * 0.08 + i) * 14} y={Number(y)} s={Number(s)} flip={Boolean(fl)} />
          ))}
          <InfoPill x={960} y={325} text="Chhote Amphipods" color="#ffe1c4" size={44} />
        </>
      ) : (
        <g transform={`translate(0 ${(1 - k) * 70})`} opacity={k}>
          <Pod x={960} y={540} s={2.35} />
          {/* 1-foot ruler */}
          <g transform="translate(560 765)" stroke={INK} strokeWidth={8} strokeLinejoin="round">
            <rect x={0} y={0} width={800} height={68} rx={12} fill="#ffd23a" />
            {Array.from({length: 13}).map((_, i) => (
              <line key={i} x1={40 + i * 60} y1={0} x2={40 + i * 60} y2={i % 3 === 0 ? 34 : 20} stroke={INK} strokeWidth={5} />
            ))}
            <Txt x={400} y={118} s={46} fill="#ffd23a">~1 Foot Lamba!</Txt>
          </g>
        </g>
      )}
    </Stage>
  );
};

// =========================================================================
// SECTION 7: SABSE NEECHE (10,935 m) (6 scenes)
// =========================================================================

export const BottomScene: React.FC<LongVisualProps> = ({f, dur, sc}) => {
  const landAt = at(sc, 'पहुँच') ?? Math.round(dur * 0.55);
  const p = interpolate(f, [0, landAt], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const dustK = interpolate(f, [landAt, landAt + 35], [0, 1], cl);
  return (
    <Stage>
      <Ocean depth={10935} f={f} id="bt" />
      <Seafloor y={810} fill="#142238" ridge="#1e314f" />
      {dustK > 0 && dustK < 1 && (
        <g opacity={1 - dustK}>
          {[-240, -140, 140, 240].map((dx, i) => (
            <circle key={i} cx={960 + dx * (0.6 + dustK)} cy={820 - dustK * 40} r={34 + dustK * 60} fill="#5c7294" />
          ))}
        </g>
      )}
      <Peelu x={960} y={420 + p * 275} s={1.08} f={f} light lightLen={980} lightOp={0.28} />
      <InfoPill x={960} y={915} text="Hum Pahunch Gaye!" color="#ffd23a" size={44} />
    </Stage>
  );
};

export const Trieste1960: React.FC<LongVisualProps> = ({f, dur, sc}) => {
  const crackAt = at(sc, 'दरार') ?? Math.round(dur * 0.52);
  const cracked = f >= crackAt;
  const shake = cracked && f < crackAt + 20 ? Math.sin(f * 2.5) * 14 : 0;
  return (
    <Stage>
      <Ocean depth={10935} f={f} id="tr" />
      <Seafloor y={860} fill="#142238" ridge="#1e314f" />
      {/* Old grey bathyscaphe Trieste */}
      <g transform={`translate(${960 + shake} 540)`} stroke={INK} strokeWidth={10} strokeLinejoin="round">
        {/* Big top buoyancy tank */}
        <rect x={-390} y={-210} width={780} height={190} rx={88} fill="#8a96a8" />
        <rect x={-330} y={-190} width={660} height={36} rx={18} fill="#b6c2d4" stroke="none" opacity={0.55} />
        <rect x={-60} y={-280} width={120} height={80} rx={18} fill="#6b778a" />
        {/* Round steel crew sphere underneath */}
        <circle cx={0} cy={90} r={120} fill="#a0aec2" />
        {/* Window with two tiny smiling explorers inside */}
        <circle cx={0} cy={90} r={66} fill="#3fb8e8" />
        <circle cx={-22} cy={88} r={18} fill="#f4be96" strokeWidth={5} />
        <circle cx={22} cy={88} r={18} fill="#e0a67c" strokeWidth={5} />
        {/* Crack on the window! */}
        {cracked && (
          <path d="M-42,48 L-8,82 L-22,110 L18,96 L46,132 M-8,82 L28,58" fill="none" stroke="#ffffff" strokeWidth={7} strokeLinecap="round" />
        )}
      </g>
      <InfoPill x={960} y={248} text="20 Min Neeche!" color="#ffd23a" size={42} />
      {cracked && <InfoPill x={960} y={880} text="Khidki Mein Daraar!" color="#ff6b6b" size={44} />}
    </Stage>
  );
};

// PAYOFF STILL: Xenophyophore revealed by Peelu's headlight — lumpy sponge-like blob + hand icon + "Sirf 1 Cell!"
export const XenoReveal: React.FC<LongVisualProps> = ({f, fps}) => {
  const pulse = 0.8 + 0.2 * Math.sin(f * 0.08);
  const pop = spring({frame: f - Math.round(0.2 * fps), fps, config: {damping: 11, mass: 0.7}});
  return (
    <Stage>
      <Ocean depth={10641} f={f} id="xr" />
      <Seafloor y={840} fill="#142238" ridge="#1e314f" />
      <Peelu x={365} y={485} s={0.85} f={f} tilt={16} light lightLen={1250} lightOp={0.34} lightAngle={8} />
      {/* Warm golden-cyan glow illuminating the payoff organism */}
      <Glow x={1080} y={635} r={340} c="#ffe18a" op={0.32 * pulse} />
      {/* Lumpy, ruffled sponge-like Xenophyophore blob */}
      <g transform={`translate(1080 680) scale(${0.85 + 0.15 * pop})`}>
        <ellipse cx={0} cy={148} rx={235} ry={28} fill="#0a1426" opacity={0.65} />
        <g stroke={INK} strokeWidth={10} strokeLinejoin="round">
          <path
            d="M-215,120 C-270,50 -255,-75 -175,-125 C-145,-195 -75,-225 -10,-195 C45,-238 125,-215 155,-145 C235,-110 265,-10 220,95 C195,165 -185,175 -215,120 Z"
            fill="#cfa066"
          />
          {/* Soft ruffled organic lobes & folds */}
          <path d="M-168,20 C-145,-55 -55,-85 8,-25 C65,-95 160,-65 182,18" fill="none" stroke="#f0c892" strokeWidth={36} strokeLinecap="round" opacity={0.78} />
          <path d="M-125,85 C-80,15 -5,35 35,88 C85,20 148,45 165,98" fill="none" stroke="#b07c45" strokeWidth={28} strokeLinecap="round" opacity={0.7} />
          <path d="M-105,-95 C-45,-155 45,-150 98,-95" fill="none" stroke="#f6d9ab" strokeWidth={28} strokeLinecap="round" opacity={0.75} />
          {[[-115, -35, 16], [-32, -88, 18], [62, -62, 15], [128, -5, 17], [-68, 48, 14], [18, 22, 20], [105, 62, 15], [-145, 58, 13]].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill="#7d532b" stroke="#9e6d3c" strokeWidth={4} opacity={0.8} />
          ))}
          <circle cx={-12} cy={-24} r={11} fill="#fff7c8" stroke="none" opacity={pulse} />
        </g>
      </g>
      {/* Hand icon beside it for palm-size scale */}
      <g transform={`translate(1485 655) scale(${pop})`}>
        <HandIcon x={0} y={0} s={0.95} rot={-12} />
        <InfoPill x={0} y={165} text="Hatheli Jitna!" color="#ffe18a" size={34} />
      </g>
      {/* Payoff badge */}
      <InfoPill x={1080} y={325} text="Sirf 1 Cell!" color="#ffd23a" size={56} />
    </Stage>
  );
};

// Split comparison: Moon with 12 tiny footprints vs Ocean seafloor < 30% mapped
export const MoonVsSea: React.FC<LongVisualProps> = ({f}) => (
  <Stage>
    <rect width={W / 2} height={H} fill="#14192e" />
    <rect x={W / 2} width={W / 2} height={H} fill="#072242" />
    <line x1={W / 2} y1={0} x2={W / 2} y2={H} stroke="#ffd23a" strokeWidth={8} />
    {/* LEFT: Moon */}
    <g transform="translate(480 480)">
      <circle r={235} fill="#cfd6e6" stroke={INK} strokeWidth={12} />
      <circle cx={-75} cy={-65} r={44} fill="#b2bacf" />
      <circle cx={85} cy={35} r={58} fill="#b2bacf" />
      <circle cx={-35} cy={95} r={34} fill="#b2bacf" />
      {/* 12 tiny footprints */}
      {Array.from({length: 12}).map((_, i) => (
        <ellipse key={i} cx={-140 + i * 26} cy={18 - (i % 2) * 20} rx={7} ry={12} fill="#4f586e" />
      ))}
      <Txt x={0} y={310} s={54} fill="#ffd23a">Chaand: 12 Log</Txt>
    </g>
    {/* RIGHT: Seafloor map (~28.7% lit, rest dark) */}
    <g transform="translate(1440 480)">
      <circle r={235} fill="#0b182e" stroke={INK} strokeWidth={12} />
      <path d="M0,0 L0,-235 A235,235 0 0 1 228,55 Z" fill="#2fb6ff" stroke={INK} strokeWidth={6} />
      <Txt x={68} y={-58} s={48} fill="#ffffff">&lt;30%</Txt>
      <Txt x={0} y={310} s={54} fill="#5ee0ff">Samundar: 70%+ Dark</Txt>
    </g>
  </Stage>
);

// Ending comment question: Peelu in the middle, two big buttons "200 m" vs "11,000 m"
export const QuestionScene: React.FC<LongVisualProps> = ({f}) => {
  const p = 1 + Math.sin(f * 0.08) * 0.03;
  return (
    <Stage>
      <Ocean depth={1200} f={f} id="qs" />
      <Peelu x={960} y={395} s={1.08} f={f} light={false} />
      <g transform={`translate(560 740) scale(${p})`} stroke={INK} strokeWidth={10} strokeLinejoin="round">
        <rect x={-255} y={-95} width={510} height={190} rx={38} fill="#2fb6ff" />
        <Txt x={0} y={10} s={76} fill="#ffffff">200 m</Txt>
        <Txt x={0} y={64} s={32} fill="#fff3b0">Dhoop Wala</Txt>
      </g>
      <g transform={`translate(1360 740) scale(${p})`} stroke={INK} strokeWidth={10} strokeLinejoin="round">
        <rect x={-255} y={-95} width={510} height={190} rx={38} fill="#ff6f91" />
        <Txt x={0} y={10} s={72} fill="#ffffff">11,000 m</Txt>
        <Txt x={0} y={64} s={32} fill="#fff3b0">Challenger Deep</Txt>
      </g>
    </Stage>
  );
};

// Outro: Peelu pops back to the sunny surface on the LEFT HALF (right half kept empty for YouTube end-screen cards!)
export const OutroSurface: React.FC<LongVisualProps> = ({f}) => (
  <Stage>
    <rect width={W} height={340} fill="#52c1ff" />
    <circle cx={420} cy={175} r={82} fill="#fff3a6" />
    <Ocean depth={15} f={f} id="os" />
    <rect width={W} height={340} fill="#52c1ff" />
    <circle cx={420} cy={175} r={82} fill="#fff3a6" />
    <path d="M0,340 Q240,316 480,340 T960,340 T1440,340 T1920,340" fill="none" stroke="#ffffff" strokeWidth={12} />
    <Bubbles x={520} y={640} f={f} n={16} spread={360} rise={340} />
    <Peelu x={520} y={565} s={1.2} f={f} light={false} />
    <InfoPill x={520} y={845} text="Jaanwar Ke Raaz" color="#ffd23a" size={44} />
    {/* Right half intentionally calm blue water for YouTube end-screen cards */}
  </Stage>
);

// =========================================================================
// CUSTOM 1280x720 THUMBNAIL: Peelu small left, headlight hitting HUGE anglerfish right, red ring on lure!
// =========================================================================
export const LongThumbArt: React.FC<LongThumbProps> = ({
  top = 'Samundar Ki Gehraai',
  big = '11 KM NEECHE',
}) => (
  <AbsoluteFill style={{background: '#020614'}}>
    <svg width={1280} height={720} viewBox="0 0 1280 720" style={{display: 'block'}}>
      <defs>
        <linearGradient id="th_bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0f4c85" />
          <stop offset="0.45" stopColor="#06193a" />
          <stop offset="1" stopColor="#020512" />
        </linearGradient>
      </defs>
      <rect width={1280} height={720} fill="url(#th_bg)" />
      {/* Subtle underwater snow */}
      {Array.from({length: 42}).map((_, i) => (
        <circle key={i} cx={random(`thx${i}`) * 1280} cy={random(`thy${i}`) * 720} r={1.5 + random(`thr${i}`) * 3} fill="#a8e8ff" opacity={0.35} />
      ))}
      {/* Small Peelu on the left shooting bright headlight cone right into anglerfish jaws */}
      <Peelu x={225} y={515} s={0.56} f={12} tilt={-11} light lightLen={980} lightOp={0.38} lightAngle={-2} bubbles />
      {/* HUGE Anglerfish face on the right (clear gap from top-left title!) */}
      <Angler x={995} y={465} s={1.16} f={12} jawOpen={0.48} lureGlow={1.18} mood="sly" />
      {/* Bright RED ring circling the glowing lure (exact world coordinates!) */}
      <circle cx={760} cy={180} r={66} fill="none" stroke="#ff2a2a" strokeWidth={11} />
      <circle cx={760} cy={180} r={72} fill="none" stroke="#ffffff" strokeWidth={3} opacity={0.75} />
    </svg>
    {/* Huge readable top-left text (must read tiny on a phone!) */}
    <div style={{position: 'absolute', top: 42, left: 42, display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>
      <div
        style={{
          fontFamily: TITLE_FONT,
          fontWeight: 700,
          fontSize: 42,
          color: '#ffffff',
          lineHeight: 1.05,
          textShadow: '0 4px 12px rgba(0,0,0,0.9)',
          WebkitTextStroke: '2px #1b1a2b',
          paintOrder: 'stroke fill',
        }}
      >
        {top}
      </div>
      <div
        style={{
          fontFamily: TITLE_FONT,
          fontWeight: 800,
          fontSize: 88,
          color: '#ffd23a',
          lineHeight: 0.98,
          marginTop: 4,
          textShadow: '0 8px 0 #1b1a2b, 0 12px 26px rgba(0,0,0,0.8)',
          WebkitTextStroke: '5px #1b1a2b',
          paintOrder: 'stroke fill',
        }}
      >
        {big}
      </div>
    </div>
  </AbsoluteFill>
);
