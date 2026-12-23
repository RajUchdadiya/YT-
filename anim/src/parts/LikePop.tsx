import React from 'react';
import {AbsoluteFill, Easing, interpolate} from 'remotion';
import {TITLE_FONT, fitSize, SAFE_W} from './Text';

// Like call-to-action (owner 2026-12-23: "video me kuch add kro jisse user ko ham bta ske ki like kro").
// Topic scene: "like": "@word" or {"at": "@word", "text": "Hasi Aayi? Like Karo!"}. On that word a big thumbs-up
// button pops in at the centre, a finger taps it, it turns blue with a burst, then it shrinks away (~2.3 s).
// Kept inside the phone safe zone (x 170-910) and between the title (y < 650) and the bottom UI: text at y 680, button at y 1010.
const c = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const back = Easing.out(Easing.back(1.8));
const INK = '#1b1a2b';

const Thumb: React.FC<{fill: string}> = ({fill}) => (
  <g stroke={INK} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round">
    <rect x={-96} y={-10} width={50} height={120} rx={12} fill={fill} />
    <path d="M-34,-6 L8,-80 Q20,-108 44,-96 Q62,-84 52,-52 L40,-16 H90 Q116,-16 112,12 L98,92 Q92,112 70,112 H-34 Z" fill={fill} />
  </g>
);

export const LikePop: React.FC<{f: number; at: number; fps: number; text?: string}> = ({f, at, fps, text = 'Pasand Aaya? Like Karo!'}) => {
  const t = f - at;
  if (t < -2 || t > 2.4 * fps) return null;
  const pop = interpolate(t, [0, 8], [0, 1], {...c, easing: back});
  const tap = Math.round(0.55 * fps); // finger taps here
  const press = interpolate(t, [tap - 3, tap, tap + 4], [1, 0.86, 1], c);
  const liked = t >= tap;
  const out = interpolate(t, [2.0 * fps, 2.4 * fps], [1, 0], {...c, easing: Easing.in(Easing.cubic)});
  const s = pop * out * press;
  const finger = interpolate(t, [6, tap], [0, 1], {...c, easing: Easing.inOut(Easing.cubic)});
  const burst = interpolate(t, [tap, tap + 14], [0, 1], {...c, easing: Easing.out(Easing.cubic)});
  const size = fitSize(text, 74, SAFE_W);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
        <g transform={`translate(540 1010) scale(${s})`}>
          {liked && burst < 1 && Array.from({length: 10}).map((_, i) => {
            const a = (i / 10) * Math.PI * 2, r = 150 + 120 * burst;
            return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={18 * (1 - burst)} fill={i % 2 ? '#ffe23d' : '#ff5a7a'} />;
          })}
          <circle r={160} fill={liked ? '#3f7fff' : '#ffffff'} stroke={INK} strokeWidth={12} />
          <g transform="translate(-6 -10) scale(1.15)"><Thumb fill={liked ? '#ffffff' : '#ff3d55'} /></g>
          {/* tapping finger comes in from the lower right */}
          {t < tap + 12 && <g transform={`translate(${170 - 90 * finger} ${260 - 150 * finger}) rotate(-25)`} opacity={t < tap + 6 ? 1 : interpolate(t, [tap + 6, tap + 12], [1, 0], c)}>
            <path d="M-26,0 V-110 Q-26,-136 0,-136 Q26,-136 26,-110 V-20 Q60,-30 78,0 Q96,30 80,90 Q62,140 0,140 Q-50,140 -60,90 L-74,30 Q-80,0 -50,-4 Z" fill="#f2c6a0" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          </g>}
        </g>
      </svg>
      <div style={{position: 'absolute', left: 170, width: 740, top: 680, textAlign: 'center', fontFamily: TITLE_FONT, fontWeight: 800,
        fontSize: size, lineHeight: 1.35, color: '#ffe23d', paddingTop: 10, paddingBottom: 10,
        WebkitTextStroke: '10px #1b1a2b', paintOrder: 'stroke fill', transform: `scale(${pop * out})`, opacity: out}}>{text}</div>
    </AbsoluteFill>
  );
};
