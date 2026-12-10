import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {StoryProps} from './types';
import {VISUALS} from './parts/Visuals';
import {Particles, Vignette} from './parts/Scenery';
import {TitleCard, CaptionBox} from './parts/Text';
import {Footage} from './parts/Footage';

const XF = 0.5; // crossfade seconds
const HOOK = 0.45; // seconds of camera punch-in at the very start (stops the scroll)

export const Story: React.FC<StoryProps> = ({scenes, voice, music, musicVol = 0.22, drums, total, particles, captions = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const time = frame / fps;
  const N = scenes.length;
  const cur = Math.max(0, scenes.findIndex(s => time >= s.start && time < s.start + s.dur));
  const sc = scenes[cur] || scenes[N - 1];
  return (
    <AbsoluteFill style={{backgroundColor: '#140a04'}}>
      {scenes.map((s, i) => {
        const a = Math.max(0, s.start - (i ? XF / 2 : 0));
        const b = Math.min(total, s.start + s.dur + (i < N - 1 ? XF / 2 : 0));
        const from = Math.round(a * fps), len = Math.max(1, Math.round((b - a) * fps));
        const Vis = VISUALS[s.visual] || VISUALS.outro;
        return (
          <Sequence key={i} from={from} durationInFrames={len}>
            <SceneView idx={i} n={N} len={len} fps={fps}>
              {(f: number) => (
                <>
                  <AbsoluteFill style={{transform: camera(i, f, len, fps)}}>
                    {s.clip && <Footage src={s.clip} />}
                    <Vis f={f} dur={len} sc={s} fps={fps} />
                  </AbsoluteFill>
                  {i === 0 && <HookFlash f={f} fps={fps} />}
                  {s.title && <TitleCard title={s.title} sub={s.sub} f={f} instant={i === 0} />}
                </>
              )}
            </SceneView>
          </Sequence>
        );
      })}
      {particles !== 'none' && <Particles t={frame} snow={particles === 'snow'} color={particles === 'snow' ? '#ffffff' : undefined} n={particles === 'snow' ? 80 : 45} />}
      <Vignette />
      {/* no narration paragraph at the top: the caption box alone shows the spoken words (owner's order 2026-12-09) */}
      {captions && <CaptionBox words={sc.words} time={time} />}
      {voice && <Audio src={staticFile(voice)} />}
      {music && <Audio src={staticFile(music)} volume={musicVol} />}
      {drums && <Audio src={staticFile(drums)} volume={musicVol * 0.9} />}
      {scenes.flatMap((s, i) => (s.sfx || []).map(([at, name], j) => (
        <Sequence key={`sfx${i}-${j}`} from={Math.round((s.start + at) * fps)}>
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={0.5} />
        </Sequence>
      )))}
    </AbsoluteFill>
  );
};

// Slow push-in on every scene; the hook scene first slams in from a close-up with a short shake.
const camera = (i: number, f: number, len: number, fps: number) => {
  const drift = `scale(${1 + 0.08 * (f / len)}) translateY(${-10 * (f / len)}px)`;
  if (i !== 0) return drift;
  const t = Math.min(1, f / (HOOK * fps));
  const punch = 1 + 0.3 * Math.pow(1 - t, 3);
  const shake = f < HOOK * fps ? Math.sin(f * 2.3) * 14 * (1 - t) : 0;
  return `translate(${shake}px, ${-shake * 0.6}px) scale(${punch}) ${drift}`;
};

// A white flash over the first few frames, so the very first image pops out of the feed.
const HookFlash: React.FC<{f: number; fps: number}> = ({f, fps}) => {
  const op = interpolate(f, [0, 0.2 * fps], [0.55, 0], {extrapolateRight: 'clamp'});
  return op > 0 ? <AbsoluteFill style={{backgroundColor: '#fff6e0', opacity: op}} /> : null;
};

const SceneView: React.FC<{idx: number; n: number; len: number; fps: number; children: (f: number) => React.ReactNode}> = ({idx, n, len, fps, children}) => {
  const f = useCurrentFrame();
  const xf = XF * fps;
  // the incoming scene fades in over the outgoing one (no dip to black)
  const op = idx === 0 ? 1 : interpolate(f, [0, xf], [0, 1], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{opacity: op}}>{children(f)}</AbsoluteFill>;
};
