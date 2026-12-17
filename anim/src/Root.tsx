import React from 'react';
import {Composition, Still} from 'remotion';
import {Story} from './Story';
import {Thumbnail} from './Thumbnail';
import {StoryProps} from './types';
import {Gallery, Contact} from './epic/Gallery';
import {Epic, EpicThumb, EpicProps} from './epic/Epic';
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
    <Composition
      id="Epic" component={Epic as any} fps={FPS} width={1920} height={1080} durationInFrames={FPS * 10}
      defaultProps={{total: 10, voice: '', scenes: [], ranks: {}, honours: [], title: ''} as EpicProps}
      calculateMetadata={({props}) => ({durationInFrames: Math.ceil((props as EpicProps).total * FPS)})}
    />
    <Still id="EpicThumb" component={EpicThumb as any} width={1280} height={720} defaultProps={{title: '', sub: '', left: 'arjun', right: 'karna'}} />
    <Still id="Contact" component={Contact as any} width={1920} height={1080} defaultProps={{page: 0, at: 4} as any} />
    <Still id="ShortContact" component={ShortContact as any} width={2160} height={2560} defaultProps={{scenes: [], page: 0, at: 0.3} as any} />
    <Still id="Gallery" component={Gallery as any} width={1920} height={1080} defaultProps={{}} />
  </>
);
