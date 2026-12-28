import React from 'react';
import {Composition, Still} from 'remotion';
import {Story} from './Story';
import {Thumbnail} from './Thumbnail';
import {StoryProps} from './types';
import {ShortContact} from './ShortContact';
import {ZombieStill} from './parts/ZombieScenes';
import {MonkeyStill} from './parts/MonkeyScenes';
import {Long, LongThumb, LongProps} from './long/Long';
import {Africa3D, TOTAL as AF_TOTAL} from './three/Africa3D';
import {ElephantTest, ElTestProps} from './parts/ElephantScenes';

export const FPS = 30;

const demo: StoryProps = {
  total: 6, voice: '',
  scenes: [{start: 0, dur: 6, text: 'दस लाख से भी ज़्यादा जानवर', words: [], title: '10 लाख+', sub: 'जानवर', visual: 'hook', mood: 'dusk'}],
};

const longDemo: LongProps = {
  total: 6,
  voice: '',
  title: 'Samundar Ki Gehraai Mein Kya Hai?',
  scenes: [{start: 0, dur: 6, words: [], visual: 'everest_drop', label: 'Everest Ko Samundar Mein Daalo?', depth: 0}],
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
    <Composition
      id="Long" component={Long as any} fps={FPS} width={1920} height={1080}
      durationInFrames={FPS * 6} defaultProps={longDemo}
      calculateMetadata={({props}) => ({durationInFrames: Math.ceil((props as LongProps).total * FPS)})}
    />
    <Still id="LongThumb" component={LongThumb as any} width={1280} height={720} defaultProps={{top: 'Samundar Ki Gehraai', big: '11 KM NEECHE'}} />
    <Composition id="Africa3D" component={Africa3D} fps={FPS} width={1920} height={1080} durationInFrames={FPS * AF_TOTAL} />
    <Still id="MonkeyStill" component={MonkeyStill as any} width={1080} height={1920} defaultProps={{i: 0}} />
    <Still id="ZombieStill" component={ZombieStill as any} width={1080} height={1920} defaultProps={{i: 0}} />
  </>
);
