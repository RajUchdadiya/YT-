import React from 'react';
import {Composition, Still} from 'remotion';
import {Story} from './Story';
import {Thumbnail} from './Thumbnail';
import {StoryProps} from './types';
import {ShortContact} from './ShortContact';
import {ZombieStill} from './parts/ZombieScenes';
import {MonkeyStill} from './parts/MonkeyScenes';
import {LongTest} from './parts/LongTest';
import {ElephantTest, ElTestProps} from './parts/ElephantScenes';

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
    <Composition
      id="ElephantTest" component={ElephantTest as any} fps={FPS} width={1080} height={1920} durationInFrames={FPS * 8}
      defaultProps={{cuts: [2.6, 4.2, 5.3, 6.4], total: 8} as ElTestProps}
      calculateMetadata={({props}) => ({durationInFrames: Math.ceil((props as ElTestProps).total * FPS)})}
    />
    <Still id="LongTest" component={LongTest as any} width={1920} height={1080} defaultProps={{i: 0}} />
    <Still id="MonkeyStill" component={MonkeyStill as any} width={1080} height={1920} defaultProps={{i: 0}} />
    <Still id="ZombieStill" component={ZombieStill as any} width={1080} height={1920} defaultProps={{i: 0}} />
  </>
);
