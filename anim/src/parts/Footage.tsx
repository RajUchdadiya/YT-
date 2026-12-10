import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile} from 'remotion';

// Real, free-licensed footage for hybrid scenes (cut to 1080x1920 and made silent by wildlib/anim.py).
// A soft dark band at the top keeps the title readable on any picture; the scene's drawing goes on top.
export const Footage: React.FC<{src: string}> = ({src}) => (
  <AbsoluteFill>
    <OffthreadVideo src={staticFile(src)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.6) 22%, rgba(0,0,0,0.5) 33%, rgba(0,0,0,0) 46%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.35) 100%)'}} />
  </AbsoluteFill>
);
