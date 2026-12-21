import React from 'react';
import {Composition, Still} from 'remotion';
import {Story} from './Story';
import {Thumbnail} from './Thumbnail';
import {StoryProps} from './types';
import {ShortContact} from './ShortContact';

export const FPS = 30;

const demo: StoryProps = {
  total: 6, voice: '',
  scenes: [{start: 0, dur: 6, text: 'दस लाख से भी ज़्यादा जानवर', words: [], title: '10 लाख+', sub: 'जानवर', visual: 'hook', mood: 'dusk'}],
};

export const Root: React.FC = () => (
  <>
    <Composition
      id="Story" component={Story as any} fps={FPS} width={1080} height={1920}
      durationInFrames={FPS * 6} defaultProps={demo}
      calculateMetadata={({props}) => ({durationInFrames: Math.ceil((props as StoryProps).total * FPS)})}
    />
    <Still id="Thumbnail" component={Thumbnail as any} width={1080} height={1920} defaultProps={demo} />
    <Still id="ShortContact" component={ShortContact as any} width={2160} height={2560} defaultProps={{scenes: [], page: 0, at: 0.3} as any} />
  </>
);
