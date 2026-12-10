import React from 'react';
import {AbsoluteFill} from 'remotion';
import {StoryProps} from './types';
import {VISUALS} from './parts/Visuals';
import {Footage} from './parts/Footage';
import {Particles, Vignette} from './parts/Scenery';
import {FONT, TITLE_FONT, CREAM, GOLD, fitSize, gradientTitle, SAFE_W} from './parts/Text';

// Cover image: one scene's artwork + a big 3-5 word Hindi title.
export const Thumbnail: React.FC<StoryProps> = ({scenes, thumb, particles}) => {
  const th = thumb || {title: scenes[0].title || '', sub: scenes[0].sub || '', visual: scenes[0].visual, mood: scenes[0].mood};
  const sc = (th.scene !== undefined && scenes[th.scene]) || scenes.find(s => s.visual === th.visual) || scenes[0];
  const Vis = VISUALS[th.visual] || VISUALS.hook;
  return (
    <AbsoluteFill style={{backgroundColor: '#140a04'}}>
      <AbsoluteFill style={{transform: 'scale(1.08)'}}>
        {sc.clip && <Footage src={sc.clip} />}
        <Vis f={140} dur={150} sc={{...sc, mood: th.mood}} fps={30} />
      </AbsoluteFill>
      {particles !== 'none' && <Particles t={60} snow={particles === 'snow'} color={particles === 'snow' ? '#ffffff' : undefined} n={particles === 'snow' ? 80 : 45} />}
      <Vignette />
      <AbsoluteFill style={{top: 260, height: 'auto', alignItems: 'center', fontFamily: FONT, textAlign: 'center', padding: '0 50px'}}>
        <div style={{...gradientTitle(fitSize(th.title, 150, SAFE_W - 90)),
          filter: 'drop-shadow(0 0 30px rgba(94,224,200,0.55)) drop-shadow(0 8px 0 rgba(0,0,0,0.6))'}}>{th.title}</div>
        <div style={{marginTop: 10, fontFamily: TITLE_FONT, lineHeight: 1.5, wordSpacing: '0.14em', fontSize: fitSize(th.sub, 68, SAFE_W - 110, '800', 36), fontWeight: 800, whiteSpace: 'nowrap', color: GOLD, textShadow: '0 0 24px rgba(245,185,66,0.6), 0 5px 0 #000'}}>{th.sub}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
