import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Scene} from './types';
import {VISUALS} from './parts/Visuals';
import {TitleCard} from './parts/Text';
import {BrightTitle} from './parts/ElephantScenes';

// Dev contact sheet for 9:16 Shorts: 24 scenes per page (6x4) at time `at` (0..1 of each scene), 1/3 size,
// title card included. Checks scene art in seconds, before any voice request or full render.
// one: render only scenes[0] at full size (1080x1920; pass that size to renderStill) for the owner's still pictures
export const ShortContact: React.FC<{scenes: Scene[]; page: number; at: number; one?: boolean}> = ({scenes, page, at, one}) => one ? (() => {
  const s = scenes[0], fps = 30, len = Math.round(s.dur * fps), f = Math.min(len - 1, Math.round(at * len)), Vis = VISUALS[s.visual] || VISUALS.outro;
  return <AbsoluteFill style={{background: '#140a04', overflow: 'hidden'}}><Vis f={f} dur={len} sc={s} fps={fps} />{s.title && <BrightTitle text={s.title} f={60} />}</AbsoluteFill>;
})() : (
  <AbsoluteFill style={{background: '#222'}}>
    {scenes.slice(page * 24, page * 24 + 24).map((s, i) => {
      const fps = 30, len = Math.round(s.dur * fps), f = Math.min(len - 1, Math.round(at * len));
      const Vis = VISUALS[s.visual] || VISUALS.outro;
      return (
        <div key={i} style={{position: 'absolute', left: (i % 6) * 360, top: Math.floor(i / 6) * 640, width: 1080, height: 1920, transform: 'scale(0.3333) ', transformOrigin: '0 0', overflow: 'hidden', background: '#140a04'}}>
          <Vis f={f} dur={len} sc={s} fps={fps} />
          {s.title && <TitleCard title={s.title} f={60} />}
          <div style={{position: 'absolute', left: 30, bottom: 30, fontSize: 90, color: '#0f0', fontWeight: 800}}>{page * 24 + i + 1}</div>
        </div>
      );
    })}
  </AbsoluteFill>
);
