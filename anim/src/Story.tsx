import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {StoryProps} from './types';
import {VISUALS} from './parts/Visuals';
import {Particles, Vignette} from './parts/Scenery';
import {TitleCard, Typewriter, CaptionBox} from './parts/Text';

const XF = 0.5; // crossfade seconds

export const Story: React.FC<StoryProps> = ({scenes, voice, music, musicVol = 0.22, drums, total, particles}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const time = frame / fps;
  const N = scenes.length;
  const cur = Math.max(0, scenes.findIndex(s => time >= s.start && time < s.start + s.dur));
  const sc = scenes[cur] || scenes[N - 1];
  // the narration text block fades between scenes
  const tIn = time - sc.start, tOut = sc.start + sc.dur - time;
  const txtOp = Math.min(1, tIn / 0.2, cur === N - 1 ? 1 : tOut / 0.2);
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
                  <AbsoluteFill style={{transform: `scale(${1 + 0.08 * (f / len)}) translateY(${-10 * (f / len)}px)`}}>
                    <Vis f={f} dur={len} sc={s} fps={fps} />
                  </AbsoluteFill>
                  {s.title && <TitleCard title={s.title} sub={s.sub} f={f} />}
                </>
              )}
            </SceneView>
          </Sequence>
        );
      })}
      <Particles t={frame} snow={particles === 'snow'} color={particles === 'snow' ? '#ffffff' : undefined} n={particles === 'snow' ? 80 : 45} />
      <Vignette />
      <Typewriter words={sc.words} time={time} highlight={sc.highlight} fadeOut={Math.max(0, txtOp)} />
      <CaptionBox words={sc.words} time={time} />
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

const SceneView: React.FC<{idx: number; n: number; len: number; fps: number; children: (f: number) => React.ReactNode}> = ({idx, n, len, fps, children}) => {
  const f = useCurrentFrame();
  const xf = XF * fps;
  // the incoming scene fades in over the outgoing one (no dip to black)
  const op = idx === 0 ? 1 : interpolate(f, [0, xf], [0, 1], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{opacity: op}}>{children(f)}</AbsoluteFill>;
};
