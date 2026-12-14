import React from 'react';
import {AbsoluteFill, interpolate, spring, useVideoConfig} from 'remotion';
import {loadFont as loadBaloo} from '@remotion/google-fonts/Baloo2';
import {loadFont as loadMukta} from '@remotion/google-fonts/Mukta';
import {measureText} from '@remotion/layout-utils';
import {Word} from '../types';

// Google Fonts (Hindi + English). Titles: Baloo 2 = rounded, bold, friendly (no sharp edges).
// Body (narration, captions, labels): Mukta = clean and very readable on phones. Both have Latin for the English channel.
const titleFont = loadBaloo('normal', {weights: ['600', '700', '800'], subsets: ['devanagari', 'latin']}).fontFamily;
const bodyFont = loadMukta('normal', {weights: ['500', '600', '700', '800'], subsets: ['devanagari', 'latin']}).fontFamily;
export const FONT = `${bodyFont}, 'Nirmala UI', sans-serif`;
export const TITLE_FONT = `${titleFont}, ${bodyFont}, 'Nirmala UI', sans-serif`;

export const CREAM = '#f6e9cc';
export const GOLD = '#f5b942';
export const TEAL = '#5ee0c8';

// Phone safe zone. Tall phones (20:9) zoom a Short to fill the screen and cut ~110 px off each side,
// and YouTube's own buttons sit on the right and its title/channel bar at the bottom.
// All on-screen text stays inside x = SAFE_X .. 1080 - SAFE_X and above SAFE_BOTTOM. Never widen this.
// LOCKED: owner approved this layout on a phone (2026-12-08). Do not change these numbers unless the owner asks.
export const SAFE_X = 170;
export const SAFE_W = 1080 - 2 * SAFE_X; // 740
export const SAFE_TOP = 190;
export const SAFE_BOTTOM = 1490; // caption box bottom edge

const clean = (w: string) => w.replace(/[।,?!.]/g, '');

// Width of a text in px (real font metrics), so nothing on screen is ever cut at the edges.
export const textWidth = (text: string, fontSize: number, fontWeight = '700', family = bodyFont) =>
  measureText({text, fontFamily: family, fontSize, fontWeight}).width;

// Largest font size (<= max) at which `text` fits in `width` on one line.
export const fitSize = (text: string, max: number, width: number, fontWeight = '800', min = 40, family = titleFont) => {
  const w = textWidth(text, max, fontWeight, family);
  return Math.max(min, Math.min(max, Math.floor(max * width / Math.max(1, w))));
};

// Font size so that a paragraph wraps into at most `lines` lines inside `width`.
const paragraphSize = (words: string[], max: number, width: number, lines: number, min = 38) => {
  for (let fs = max; fs > min; fs -= 2) {
    let n = 1, cur = 0;
    const gap = fs * 0.3;
    for (const w of words) {
      const ww = textWidth(w, fs) + gap;
      if (cur + ww > width && cur > 0) { n++; cur = ww; } else cur += ww;
    }
    if (n <= lines) return fs;
  }
  return min;
};

// Teal gradient title text. background-clip:text only paints inside the element's box, and Hindi
// vowel signs (ि ी ं ँ ॅ) and descenders (ु ू ृ) reach outside the line box -> they get cut flat.
// Generous line-height + vertical padding keeps every glyph inside the painted box. Never remove this.
export const gradientTitle = (fontSize: number): React.CSSProperties => ({
  fontFamily: TITLE_FONT, fontSize, fontWeight: 800, whiteSpace: 'nowrap', lineHeight: 1.6, wordSpacing: '0.14em',
  padding: '0.32em 0.3em 0.22em', margin: '-0.32em 0 -0.22em',
  background: 'linear-gradient(180deg, #a6f5e4 0%, #5ee0c8 55%, #2fae98 100%)',
  WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
});

// Big teal scene name + small cream subtitle; scales in with a soft spring.
// instant (the hook scene): fully visible from frame 0 and slams in, so a scroller sees it at once.
export const TitleCard: React.FC<{title: string; sub?: string; f: number; y?: number; size?: number; instant?: boolean}> = ({title, sub, f, y = 450, size = 120, instant}) => {
  const {fps} = useVideoConfig();
  const k = instant ? spring({frame: f, fps, config: {damping: 11, mass: 0.4}}) : spring({frame: f - 4, fps, config: {damping: 14, mass: 0.7}});
  const op = instant ? 1 : interpolate(f, [4, 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const tSize = fitSize(title, size, SAFE_W - 90);
  const sSize = sub ? fitSize(sub, 44, SAFE_W - 20, '600', 28, bodyFont) : 44;
  return (
    <AbsoluteFill style={{top: y, height: 'auto', alignItems: 'center', fontFamily: FONT, opacity: op}}>
      <div style={{
        ...gradientTitle(tSize), transform: `scale(${instant ? 0.85 + 0.15 * k : 0.7 + 0.3 * k})`,
        // dark halo (was a teal glow): teal on a blue sky was hard to read; size/position unchanged (locked)
        filter: 'drop-shadow(0 0 3px rgba(0,0,0,0.85)) drop-shadow(0 0 16px rgba(0,0,0,0.45)) drop-shadow(0 6px 0 rgba(0,0,0,0.55))',
      }}>{title}</div>
      {sub && (
        <div style={{
          marginTop: 2, fontSize: sSize, fontWeight: 600, whiteSpace: 'nowrap', color: CREAM, letterSpacing: 1,
          opacity: instant ? 0.92 : interpolate(f, [12, 24], [0, 0.92], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
          textShadow: '0 3px 8px rgba(0,0,0,0.8)',
        }}>{sub}</div>
      )}
    </AbsoluteFill>
  );
};

// Narration at the top, typed word by word in sync with the voice. Key words in gold/teal.
export const Typewriter: React.FC<{words: Word[]; time: number; highlight?: string[]; fadeOut?: number}> = ({words, time, highlight = [], fadeOut = 1}) => {
  const hl = new Set(highlight.map(clean));
  const fs = paragraphSize(words.map(w => w[0]), 46, SAFE_W - 20, 3, 30);
  return (
    <AbsoluteFill style={{top: SAFE_TOP, height: 'auto', padding: `0 ${SAFE_X}px`, fontFamily: FONT, opacity: fadeOut}}>
      <div style={{fontSize: fs, fontWeight: 700, lineHeight: 1.45, textAlign: 'center', color: CREAM, textShadow: '0 3px 10px rgba(0,0,0,0.9)'}}>
        {words.map(([w, a], i) => {
          const o = interpolate(time, [a - 0.05, a + 0.12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          const key = hl.has(clean(w));
          return (
            <span key={i} style={{opacity: o, color: key ? (i % 2 ? TEAL : GOLD) : CREAM, display: 'inline-block',
              transform: `translateY(${(1 - o) * 14}px)`, marginRight: fs * 0.3}}>{w}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// Karaoke caption box near the bottom: 3-4 words, current word lit in gold.
export const CaptionBox: React.FC<{words: Word[]; time: number}> = ({words, time}) => {
  if (!words.length) return null;
  let cur = words.findIndex(([, a, b]) => time >= a && time < b + 0.25);
  if (cur < 0) {
    if (time < words[0][1] - 0.1 || time > words[words.length - 1][2] + 0.6) return null;
    cur = Math.max(0, words.findIndex(([, a]) => a > time) - 1);
  }
  const N = 4;
  const start = Math.floor(cur / N) * N;
  const chunk = words.slice(start, start + N);
  const capFs = Math.min(44, Math.floor(44 * (SAFE_W - 80) / Math.max(1, textWidth(chunk.map(c => c[0]).join(' '), 44) + 14 * chunk.length)));
  return (
    <AbsoluteFill style={{top: SAFE_BOTTOM - 105, height: 'auto', alignItems: 'center', fontFamily: FONT}}>
      <div style={{
        background: 'rgba(22,11,4,0.86)', border: '3px solid #c9983c', borderRadius: 20,
        padding: '10px 30px 14px', fontSize: capFs, fontWeight: 700, color: CREAM, whiteSpace: 'nowrap',
        boxShadow: '0 0 24px rgba(201,152,60,0.35), 0 8px 20px rgba(0,0,0,0.6)', maxWidth: SAFE_W, textAlign: 'center',
      }}>
        {chunk.map(([w], i) => (
          <span key={i} style={{color: start + i === cur ? GOLD : CREAM, marginRight: i < chunk.length - 1 ? 14 : 0}}>{w}</span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
