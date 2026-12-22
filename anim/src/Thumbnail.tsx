import React from 'react';
import {AbsoluteFill} from 'remotion';
import {StoryProps} from './types';
import {VISUALS} from './parts/Visuals';
import {Footage} from './parts/Footage';
import {Particles, Vignette} from './parts/Scenery';
import {FONT, TITLE_FONT, CREAM, GOLD, fitSize, gradientTitle, SAFE_W} from './parts/Text';

// Bright look (2026-12-22): the scene frozen at its most striking frame, a small white line over one huge yellow word,
// a red ring + arrow on the strange thing. Text stays inside the phone safe zone (x 170-910, y 190-1490).
const BrightThumb: React.FC<StoryProps> = ({scenes, thumb}) => {
  const th = thumb!, sc = (th.scene !== undefined && scenes[th.scene]) || scenes.find(s => s.visual === th.visual) || scenes[0];
  const Vis = VISUALS[th.visual] || VISUALS.hook, big = th.big || th.title, top = th.top || '';
  const bs = fitSize(big, 230, SAFE_W - 40), ts = fitSize(top, 96, SAFE_W - 60);
  const line = (t: string, fs: number, color: string, stroke: number) => <div style={{fontFamily: TITLE_FONT, fontSize: fs, fontWeight: 800, lineHeight: 1.45, whiteSpace: 'nowrap', wordSpacing: '0.12em', color,
    WebkitTextStroke: `${stroke}px #1b1a2b`, paintOrder: 'stroke fill', filter: 'drop-shadow(0 9px 0 rgba(27,26,43,0.6))'}}>{t}</div>;
  return (
    <AbsoluteFill style={{backgroundColor: '#140a04'}}>
      <Vis f={th.f ?? 20} dur={150} sc={sc} fps={30} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(20,10,40,0.55) 0%, rgba(20,10,40,0.25) 22%, rgba(0,0,0,0) 36%)'}} />
      {(th.ring || th.arrow) && <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {th.ring && <g><circle cx={th.ring[0]} cy={th.ring[1]} r={th.ring[2]} fill="none" stroke="#fff" strokeWidth={30} /><circle cx={th.ring[0]} cy={th.ring[1]} r={th.ring[2]} fill="none" stroke="#ff2a3a" strokeWidth={18} /></g>}
        {th.arrow && <g transform={`translate(${th.arrow[0]} ${th.arrow[1]}) rotate(${th.arrow[2]})`}><path d="M0,0 L-70,-60 L-34,-60 L-34,-190 L34,-190 L34,-60 L70,-60 Z" fill="#ff2a3a" stroke="#fff" strokeWidth={14} strokeLinejoin="round" /></g>}
      </svg>}
      <AbsoluteFill style={{top: 230, height: 'auto', alignItems: 'center', textAlign: 'center'}}>
        {top && line(top, ts, '#ffffff', Math.round(ts * 0.16))}
        <div style={{marginTop: top ? -20 : 0, transform: 'rotate(-3deg)'}}>{line(big, bs, '#ffe23d', Math.round(bs * 0.15))}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Cover image: one scene's artwork + a big 3-5 word Hindi title.
export const Thumbnail: React.FC<StoryProps> = (props) => {
  const {scenes, thumb, particles} = props;
  if (props.look === 'bright' && thumb) return <BrightThumb {...props} />;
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
