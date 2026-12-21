import React from 'react';
import {AbsoluteFill, interpolate, spring, Easing} from 'remotion';
import {Sky, Acacia, Particles, HORIZON} from './Scenery';
import {Scene} from '../types';

type V = {f: number; dur: number; sc: Scene; fps: number};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

/** Scene 3: Lion cub raised in a cozy 1969 London flat, batting a yarn ball. */
export const ChristianFlat: React.FC<V> = ({f, dur, fps}) => {
  const breathe = Math.sin(f * 0.14) * 5;
  const tailWag = Math.sin(f * 0.22) * 16;
  const pawBat = Math.sin(f * 0.26) * 18;
  const ballX = 690 + Math.sin(f * 0.13) * 65;
  const ballRot = f * 7;
  const enter = spring({frame: f, fps, config: {damping: 14, stiffness: 90}});
  const camY = interpolate(f, [0, dur], [0, -14], clamp);

  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #2b1f18 0%, #4a3324 55%, #6b462b 100%)'}}>
      <svg width={1080} height={1920} style={{position: 'absolute', transform: `translateY(${camY}px)`}}>
        <defs>
          <linearGradient id="winSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#354b6e" />
            <stop offset="60%" stopColor="#c47d53" />
            <stop offset="100%" stopColor="#f3b664" />
          </linearGradient>
          <linearGradient id="sunBeam" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffd78a" stopOpacity={0.26} />
            <stop offset="100%" stopColor="#ffd78a" stopOpacity={0} />
          </linearGradient>
          <radialGradient id="rugGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#a84132" />
            <stop offset="100%" stopColor="#692218" />
          </radialGradient>
        </defs>

        {/* Window overlooking London skyline */}
        <rect x={230} y={320} width={620} height={540} rx={18} fill="url(#winSky)" stroke="#e6d2b5" strokeWidth={18} />
        {/* Big Ben + London rooftops silhouette */}
        <path d="M 240 850 L 240 740 L 320 740 L 320 700 L 410 700 L 410 760 L 490 760 L 490 610 L 510 560 L 530 610 L 530 760 L 630 760 L 630 710 L 740 710 L 740 750 L 840 750 L 840 850 Z" fill="#23293a" opacity={0.85} />
        <circle cx={510} cy={645} r={14} fill="#ffe49e" />
        {/* Window muntins */}
        <line x1={540} y1={320} x2={540} y2={860} stroke="#e6d2b5" strokeWidth={12} />
        <line x1={230} y1={590} x2={850} y2={590} stroke="#e6d2b5" strokeWidth={12} />

        {/* Warm sunlight beam into apartment */}
        <polygon points="240,860 840,860 990,1520 90,1520" fill="url(#sunBeam)" />

        {/* Floor & cozy rug */}
        <rect x={0} y={1140} width={1080} height={780} fill="#3c2618" />
        <ellipse cx={540} cy={1320} rx={420} ry={130} fill="url(#rugGrad)" stroke="#d9a45b" strokeWidth={8} />

        {/* Sofa silhouette on left */}
        <rect x={60} y={960} width={440} height={210} rx={36} fill="#5c3926" />
        <rect x={40} y={1040} width={90} height={150} rx={26} fill="#704630" />
        <rect x={430} y={1040} width={90} height={150} rx={26} fill="#704630" />

        {/* Playful Lion Cub */}
        <g transform={`translate(${interpolate(enter, [0, 1], [320, 460])}, ${1260 + breathe * 0.4})`}>
          {/* Shadow */}
          <ellipse cx={10} cy={95} rx={145} ry={28} fill="#000" opacity={0.35} />
          {/* Tail */}
          <path d={`M -110 10 Q -190 ${-40 + tailWag} -160 ${-110 + tailWag}`} fill="none" stroke="#d89b48" strokeWidth={16} strokeLinecap="round" />
          <circle cx={-160} cy={-110 + tailWag} r={16} fill="#6d431d" />
          {/* Body */}
          <ellipse cx={-15} cy={20} rx={108} ry={72} fill="#e0a44f" />
          <ellipse cx={-10} cy={45} rx={75} ry={40} fill="#f2ca85" />
          {/* Back legs */}
          <ellipse cx={-85} cy={72} rx={34} ry={24} fill="#c98b3a" />
          {/* Front batting paw */}
          <g transform={`translate(75, 40) rotate(${pawBat})`}>
            <rect x={-14} y={-8} width={68} height={30} rx={15} fill="#e0a44f" />
            <circle cx={52} cy={7} r={16} fill="#f2ca85" />
          </g>
          {/* Head */}
          <g transform={`translate(70, -55) rotate(${breathe * 0.5})`}>
            {/* Ears */}
            <circle cx={-48} cy={-55} r={24} fill="#c98b3a" />
            <circle cx={-48} cy={-55} r={13} fill="#5c3926" />
            <circle cx={48} cy={-55} r={24} fill="#c98b3a" />
            <circle cx={48} cy={-55} r={13} fill="#5c3926" />
            {/* Face */}
            <circle cx={0} cy={0} r={68} fill="#e5ab56" />
            <ellipse cx={0} cy={24} rx={38} ry={26} fill="#f6d89e" />
            {/* Eyes */}
            <circle cx={-24} cy={-10} r={10} fill="#1f140e" />
            <circle cx={-21} cy={-13} r={3.5} fill="#fff" />
            <circle cx={24} cy={-10} r={10} fill="#1f140e" />
            <circle cx={27} cy={-13} r={3.5} fill="#fff" />
            {/* Nose */}
            <polygon points="-11,10 11,10 0,24" fill="#5e3220" />
            <path d="M 0 24 Q -10 34 -18 28 M 0 24 Q 10 34 18 28" fill="none" stroke="#5e3220" strokeWidth={4} strokeLinecap="round" />
          </g>
        </g>

        {/* Yarn ball */}
        <g transform={`translate(${ballX}, 1340) rotate(${ballRot})`}>
          <circle cx={0} cy={0} r={32} fill="#d94436" />
          <path d="M -22 -12 Q 0 10 22 -12 M -26 6 Q 0 -14 26 6 M -10 -26 Q 10 0 -10 26" fill="none" stroke="#f58a7a" strokeWidth={3.5} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Scene 6: Christian leaping to hug John & Ace in golden Kenya savanna. */
export const ChristianReunion: React.FC<V> = ({f, dur, fps}) => {
  const leap = spring({frame: Math.max(0, f - 4), fps, config: {damping: 12, stiffness: 80}});
  const hugSway = Math.sin(f * 0.12) * 4;
  const heartPulse = 1 + Math.sin(f * 0.2) * 0.08;
  const lionX = interpolate(leap, [0, 1], [160, 465], clamp);
  const lionY = interpolate(leap, [0, 0.5, 1], [1280, 1080, 1140], clamp);

  return (
    <AbsoluteFill>
      <Sky mood="warm" t={f} sun={{x: 540, y: 820, r: 170}} />
      <Acacia mood="warm" list={[[140, HORIZON + 8, 1.0], [940, HORIZON + 8, 0.85]]} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* Savanna ground */}
        <rect x={0} y={HORIZON} width={1080} height={1920 - HORIZON} fill="#7a5828" />
        <ellipse cx={540} cy={1380} rx={480} ry={60} fill="#000" opacity={0.28} />

        {/* John & Ace standing together on right */}
        <g transform={`translate(650, ${1080 + hugSway * 0.3})`}>
          {/* Person 1 (back) */}
          <rect x={55} y={80} width={78} height={180} rx={24} fill="#3d5a6c" />
          <rect x={60} y={240} width={30} height={160} rx={12} fill="#2a3642" />
          <rect x={98} y={240} width={30} height={160} rx={12} fill="#2a3642" />
          <circle cx={94} cy={38} r={34} fill="#e8b896" />
          <path d="M 60 32 Q 94 -6 128 32" fill="#4a3121" />

          {/* Person 2 (front, receiving hug) */}
          <rect x={-30} y={90} width={86} height={185} rx={26} fill="#c48a47" />
          <rect x={-22} y={255} width={32} height={160} rx={12} fill="#3b2f26" />
          <rect x={16} y={255} width={32} height={160} rx={12} fill="#3b2f26" />
          <circle cx={13} cy={46} r={36} fill="#f0c4a0" />
          <path d="M -23 40 Q 13 -2 49 40" fill="#6b4428" />
          {/* Arms reaching to hug Christian */}
          <path d="M -20 130 Q -85 110 -100 75" fill="none" stroke="#c48a47" strokeWidth={24} strokeLinecap="round" />
        </g>

        {/* Christian the Lion rearing up in a joyful hug */}
        <g transform={`translate(${lionX}, ${lionY + hugSway})`}>
          {/* Hind legs on ground */}
          <path d="M -40 160 L -60 280 L -20 280 L 0 170 Z" fill="#c98b3a" />
          <path d="M 10 160 L 20 280 L 60 280 L 45 160 Z" fill="#b3772b" />
          {/* Torso */}
          <ellipse cx={15} cy={70} rx={72} ry={115} transform="rotate(24, 15, 70)" fill="#e0a44f" />
          {/* Mane */}
          <circle cx={75} cy={-45} r={88} fill="#7d481e" />
          <circle cx={82} cy={-50} r={74} fill="#9c5c28" />
          {/* Front paws wrapping around owners' shoulders */}
          <path d="M 65 -10 Q 145 -50 185 -15" fill="none" stroke="#e0a44f" strokeWidth={34} strokeLinecap="round" />
          <circle cx={185} cy={-15} r={20} fill="#f2ca85" />
          {/* Lion face nuzzling */}
          <circle cx={92} cy={-55} r={48} fill="#e5ab56" />
          <circle cx={88} cy={-105} r={16} fill="#c98b3a" />
          <ellipse cx={112} cy={-42} rx={24} ry={18} fill="#f6d89e" />
          <path d="M 86 -66 Q 98 -74 110 -66" fill="none" stroke="#2b170e" strokeWidth={5} strokeLinecap="round" />
          <polygon points="122,-50 134,-44 122,-36" fill="#5e3220" />
        </g>

        {/* Warm golden heart glow */}
        <g transform={`translate(565, 920) scale(${heartPulse * interpolate(leap, [0.4, 1], [0, 1], clamp)})`} opacity={0.9}>
          <path d="M 0 18 C -28 -8 -45 14 -20 40 L 0 58 L 20 40 C 45 14 28 -8 0 18 Z" fill="#ffd166" />
        </g>
      </svg>
      <Particles count={24} mood="warm" f={f} />
    </AbsoluteFill>
  );
};

export const CHRISTIAN_VISUALS: Record<string, React.FC<V>> = {
  christian_flat: ChristianFlat,
  christian_reunion: ChristianReunion,
};
