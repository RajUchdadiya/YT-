import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT, TITLE_FONT, fitSize} from '../parts/Text';
import {INK} from '../parts/RaccoonRig';
import {ALL_LONG_VISUALS, LongThumbArt} from './SeaScenes';
import {AMAZON_VISUALS, AmazonThumb} from './AmazonScenes';
import {DINO_VISUALS, DinoThumb} from './DinoScenes';
import {ICE_VISUALS, IceThumb} from './IceScenes';
import {HAVELI_VISUALS, HaveliThumb} from './HaveliScenes';
import {CHHAT_VISUALS} from './ChhatScenes';
import {KUAN_VISUALS} from './KuanScenes';

// 16:9 long cartoon video composition (1920x1080, 30 fps).
// Persistent overlays (label pill at top centre, depth meter on the right) are drawn by the composition,
// outside the scene camera transform, so they stay sharp and strictly inside the 16:9 safe area.
export const LW = 1920;
export const LH = 1080;
export const LSAFE_X = 96;
export const LSAFE_TOP = 60;
export const LSAFE_BOTTOM = 130; // keep clear for YouTube player controls / progress bar

export const MAX_DEPTH = 10935;
const XF = 0.5; // crossfade duration in seconds
const HIDE_METER_VISUALS = new Set(['globe_trench', 'question', 'outro_surface', 'moon_vs_sea']);
const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

export type LongScene = {
  mute?: boolean; who?: string; hold?: number;
  start: number;
  dur: number;
  words: [string, number, number][];
  visual: string;
  label?: string;
  labelAt?: number;   // seconds into the scene (topic: "label_at": "@word"), so a label never tells the reveal early
  depth?: number;
  prevDepth?: number;
  meter?: boolean;
  in?: 'fade' | 'light' | 'cut';
  cam?: 'push' | 'pull' | 'left' | 'right';
  map?: {lat: number; lon: number; label?: string; zoom?: number};
  sec?: string;
  sfx?: [number, string, number?][];
  [k: string]: any;
};

export type LongProps = {
  total: number;
  voice: string;
  music?: string;
  musicVol?: number;
  scenes: LongScene[];
  chapters?: {time: string; start: number; name: string}[];
  title: string;
  route?: string[];
};

export type LongThumbProps = {
  visual?: string;
  top?: string;
  big?: string;
  note?: string;
};

export type LongVisualProps = {
  f: number;
  dur: number;
  fps: number;
  sc: LongScene;
};

export const LONG_VISUALS: Record<string, React.FC<LongVisualProps>> = {...ALL_LONG_VISUALS, ...AMAZON_VISUALS, ...DINO_VISUALS, ...ICE_VISUALS, ...HAVELI_VISUALS, ...CHHAT_VISUALS, ...KUAN_VISUALS};

// Placeholder shown until scene art is registered in LONG_VISUALS.
const PlaceholderVisual: React.FC<LongVisualProps> = ({sc}) => (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, #0b3a66 0%, #030a1c 100%)', alignItems: 'center', justifyContent: 'center'}}>
    <div style={{fontFamily: TITLE_FONT, fontWeight: 800, fontSize: 64, color: '#7dffe6'}}>{sc.visual}</div>
    <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 34, color: '#dbeeff', marginTop: 12}}>
      depth: {sc.depth ?? 0} m  |  {sc.sec ?? ''}
    </div>
  </AbsoluteFill>
);

// scenes marked "mute" (a silent flight) play without music; 0.25 s fades at both ends
const musicGate = (scenes: LongScene[], t: number) => scenes.reduce((g, s) => s.mute ? Math.min(g, Math.max(0, Math.min(1, Math.max(s.start - t, t - s.start - s.dur) / 0.25))) : g, 1);

export const Long: React.FC<LongProps> = ({scenes, voice, music, musicVol = 0.16, total, route}) => {
  const {fps} = useVideoConfig();
  const N = scenes.length;
  return (
    <AbsoluteFill style={{backgroundColor: '#030a1c'}}>
      {scenes.map((s, i) => {
        const a = Math.max(0, s.start - (i ? XF / 2 : 0));
        const b = i < N - 1 ? Math.min(total, s.start + s.dur + XF / 2) : total;
        const from = Math.round(a * fps);
        const len = Math.max(1, Math.round(b * fps) - from);
        const showMeter = s.meter !== false && !HIDE_METER_VISUALS.has(s.visual) && typeof s.depth === 'number';
        return (
          <Sequence key={i} from={from} durationInFrames={len}>
            <LongSceneView i={i} n={N} s={s} len={len} fps={fps} showMeter={showMeter} route={route} />
          </Sequence>
        );
      })}
      {voice && <Audio src={staticFile(voice)} />}
      {music && <Audio src={staticFile(music)} volume={f => musicVol * musicGate(scenes, f / fps)} />}
      {scenes.flatMap((s, i) =>
        (s.sfx || []).map(([at, name, vol], j) => (
          <Sequence key={`x${i}-${j}`} from={Math.max(0, Math.round((s.start + at) * fps))} durationInFrames={Math.round(2.5 * fps)}>
            <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol ?? (name === 'impact' ? 0.42 : 0.34)} />
          </Sequence>
        )),
      )}
    </AbsoluteFill>
  );
};

const CAM_CYCLE: ('push' | 'left' | 'pull' | 'right')[] = ['push', 'left', 'pull', 'right'];

const camTransform = (i: number, f: number, len: number, move?: LongScene['cam']) => {
  const p = f / Math.max(1, len);
  const m = move || (i === 0 ? 'push' : CAM_CYCLE[i % CAM_CYCLE.length]);
  // Gentle 6-7% slow camera drift so characters and safe-zone elements stay cleanly framed.
  switch (m) {
    case 'pull':
      return `scale(${1.07 - 0.06 * p}) translateY(${-6 * (1 - p)}px)`;
    case 'left':
      return `scale(1.045) translateX(${18 - 36 * p}px)`;
    case 'right':
      return `scale(1.045) translateX(${-18 + 36 * p}px)`;
    case 'push':
    default:
      return `scale(${1.01 + 0.06 * p}) translateY(${-6 * p}px)`;
  }
};

const LongSceneView: React.FC<{
  i: number;
  n: number;
  s: LongScene;
  len: number;
  fps: number;
  showMeter: boolean;
  route?: string[];
}> = ({i, n, s, len, fps, showMeter, route}) => {
  const f = useCurrentFrame();
  const xf = XF * fps;
  const kin = i === 0 ? 'cut' : s.in || 'fade';
  const op =
    i === 0 || kin === 'cut'
      ? 1
      : interpolate(f, [0, xf], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const flash = kin === 'light' ? Math.sin(Math.PI * Math.min(1, f / (xf * 1.45))) : 0;
  const Vis = LONG_VISUALS[s.visual] || PlaceholderVisual;

  // Depth number counts smoothly from previous scene's depth to this scene's depth in ~1 s.
  const prevD = typeof s.prevDepth === 'number' ? s.prevDepth : s.depth ?? 0;
  const curD = s.depth ?? 0;
  const depthProg = interpolate(f, [0, fps], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const dispDepth = Math.round(prevD + (curD - prevD) * depthProg);

  return (
    <AbsoluteFill style={{opacity: op}}>
      <AbsoluteFill style={{transform: camTransform(i, f, len, s.cam)}}>
        <Vis f={f} dur={len} fps={fps} sc={s} />
      </AbsoluteFill>
      {flash > 0.01 && (
        <AbsoluteFill style={{mixBlendMode: 'screen', opacity: 0.78 * flash, pointerEvents: 'none'}}>
          <AbsoluteFill
            style={{
              background:
                'radial-gradient(ellipse at 50% 50%, rgba(160,235,255,0.85) 0%, rgba(60,160,255,0.3) 38%, rgba(0,0,0,0) 72%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: LW / 2 - 8 - 180 * flash,
              width: 16 + 360 * flash,
              background: 'linear-gradient(90deg, rgba(0,0,0,0), rgba(220,250,255,0.92), rgba(0,0,0,0))',
            }}
          />
        </AbsoluteFill>
      )}
      {s.label && <LabelPill text={s.label} f={f - Math.round((s.labelAt || 0) * fps)} fps={fps} dur={len - Math.round((s.labelAt || 0) * fps)} first={i === 0} />}
      {showMeter && <DepthMeter depth={dispDepth} />}
      {route && typeof s.stop === 'number' && <RouteBadge route={route} stop={s.stop} prev={typeof s.prevStop === 'number' ? s.prevStop : s.stop} f={f} fps={fps} />}
      {i === n - 1 && null}
    </AbsoluteFill>
  );
};

// Top-centre pill badge (matches LongTest.tsx Badge style: dark rounded pill, yellow Baloo 2 text).
// Auto-fits width inside the 16:9 safe area (96 px left/right, 60 px top).
export const LabelPill: React.FC<{text: string; f: number; fps: number; dur: number; first?: boolean}> = ({
  text,
  f,
  fps,
  dur,
  first,
}) => {
  const maxW = LW - LSAFE_X * 2 - 140;
  const fs = fitSize(text, 48, maxW, '800', 30);
  const enter = first ? 1 : interpolate(f, [0, 0.35 * fps], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const exit = interpolate(f, [dur - 0.35 * fps, dur - 0.05 * fps], [1, 0], cl);
  const op = first ? 1 : Math.min(enter, exit);
  return (
    <div
      style={{
        position: 'absolute',
        top: LSAFE_TOP,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        opacity: op,
        transform: `translateY(${first ? 0 : (1 - enter) * -28}px)`,
      }}
    >
      <div
        style={{
          background: 'rgba(27,26,43,0.88)',
          border: '4px solid rgba(255,210,58,0.45)',
          borderRadius: 999,
          padding: '6px 38px 10px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
          maxWidth: LW - LSAFE_X * 2,
          whiteSpace: 'nowrap',
        }}
      >
        <span
          style={{
            fontFamily: TITLE_FONT,
            fontWeight: 800,
            fontSize: fs,
            color: '#ffd23a',
            lineHeight: 1.2,
            letterSpacing: '0.01em',
          }}
        >
          {text}
        </span>
      </div>
    </div>
  );
};

// Persistent depth meter on the right (rounded dark panel like long_0.png), inside the 16:9 safe area.
export const DepthMeter: React.FC<{depth: number}> = ({depth}) => {
  const clamped = Math.max(0, Math.min(MAX_DEPTH, depth));
  // Gently curved bar so shallow depths (200 m, 1000 m, 2000 m) are visibly distinguishable.
  const frac = Math.pow(clamped / MAX_DEPTH, 0.55);
  const barH = 190;
  const fillH = Math.max(clamped > 0 ? 8 : 0, Math.round(barH * frac));
  const numStr = Math.round(clamped).toLocaleString('en-US');
  const numSize = numStr.length >= 6 ? 34 : 38;
  const zoneColor =
    clamped < 200 ? '#ffd23a' : clamped < 1000 ? '#5ee0ff' : clamped < 4000 ? '#7dffe6' : clamped < 6000 ? '#8fa8ff' : '#ff7ad9';

  return (
    <div
      style={{
        position: 'absolute',
        right: LSAFE_X,
        bottom: LSAFE_BOTTOM,
        width: 214,
        height: 236,
        borderRadius: 26,
        background: INK,
        opacity: 0.88,
        border: '3px solid rgba(125,255,230,0.28)',
        boxShadow: '0 10px 28px rgba(0,0,0,0.55)',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        padding: '0 22px',
        gap: 18,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          width: 20,
          height: barH,
          borderRadius: 10,
          background: '#26344d',
          position: 'relative',
          overflow: 'hidden',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: fillH,
            borderRadius: 10,
            background: zoneColor,
          }}
        />
      </div>
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
        <span
          style={{
            fontFamily: TITLE_FONT,
            fontWeight: 800,
            fontSize: numSize,
            color: '#ffffff',
            lineHeight: 1.05,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {numStr}
        </span>
        <span
          style={{
            fontFamily: TITLE_FONT,
            fontWeight: 700,
            fontSize: 28,
            color: '#5ee0ff',
            lineHeight: 1.2,
            marginTop: 4,
          }}
        >
          METER
        </span>
      </div>
    </div>
  );
};

// 1280x720 custom cartoon thumbnail (Peelu + huge anglerfish + glowing lure circled in red).
export const LongThumb: React.FC<LongThumbProps> = (props) =>
  props.visual === 'haveli_thumb' ? <HaveliThumb {...props} /> : props.visual === 'amz_thumb' ? <AmazonThumb {...props} /> : props.visual === 'dino_thumb' ? <DinoThumb {...props} /> : props.visual === 'ice_thumb' ? <IceThumb {...props} /> : <LongThumbArt {...props} />;

// Journey badge (bottom-right, inside the 16:9 safe area): the stops of the trip, current one lit.
export const RouteBadge: React.FC<{route: string[]; stop: number; prev: number; f: number; fps: number}> = ({route, stop, prev, f, fps}) => {
  const changed = prev !== stop;
  const k = changed ? interpolate(f, [0.2 * fps, 0.8 * fps], [0, 1], cl) : 1;
  const rowH = 44;
  return (
    <div style={{position: 'absolute', right: LSAFE_X, bottom: LSAFE_BOTTOM, width: 290, padding: '16px 18px', borderRadius: 26,
      background: 'rgba(27,26,43,0.86)', border: '3px solid rgba(255,210,58,0.35)', boxShadow: '0 10px 28px rgba(0,0,0,0.5)', pointerEvents: 'none'}}>
      {route.map((name, j) => {
        const on = j === stop ? k : j === prev && changed ? 1 - k : 0;
        const done = j < stop;
        return (
          <div key={j} style={{height: rowH, display: 'flex', alignItems: 'center', gap: 14}}>
            <div style={{width: 22, height: 22, borderRadius: 11, flexShrink: 0, background: on > 0.5 ? '#ffd23a' : done ? '#7dffb0' : '#3a3f55',
              border: '3px solid #1b1a2b', transform: `scale(${1 + on * 0.35})`}} />
            <span style={{fontFamily: TITLE_FONT, fontWeight: 800, fontSize: 28, lineHeight: 1.2, whiteSpace: 'nowrap',
              color: on > 0.5 ? '#ffd23a' : done ? '#cfeedd' : '#8d93a8'}}>{name}</span>
          </div>
        );
      })}
    </div>
  );
};
