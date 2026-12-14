import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BigNumber} from './FalconScenes';
import {Scene} from '../types';

// Shared overlays for hybrid (real footage) scenes: the clip plays underneath, these draw on top.
// First made for the bald eagle Short (its animated DDT / eagle-vs-turkey scenes: git show 77011a6:anim/src/parts/EagleScenes.tsx).
type V = {f: number; dur: number; sc: Scene; fps: number};

// Footage only (the Footage layer and its title shading come from Story.tsx).
export const EShade: React.FC<V> = () => null;

// A dark band behind the big count-up number so it reads on any picture.
const CountOverlay: React.FC<V> = ({f, dur, sc, fps}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,0.55) 40%, rgba(0,0,0,0.55) 56%, rgba(0,0,0,0) 64%)'}} />
    <BigNumber f={f} dur={dur} fps={fps} to={sc.counter?.to ?? 0} label={sc.counter?.label ?? ''} top={740} plus={false} locale="en-US" />
  </AbsoluteFill>
);
export const ECountLow = CountOverlay;
export const ECountHigh: React.FC<V> = (p) => <CountOverlay {...p} sc={{...p.sc, counter: {to: p.sc.counter?.to ?? 316700, label: p.sc.counter?.label ?? ''}}} />;

export const EAGLE_VISUALS: Record<string, React.FC<V>> = {
  e_shade: EShade, e_count_low: ECountLow, e_count_high: ECountHigh,
};
