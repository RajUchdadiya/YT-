import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Placed, LOOKS, Pose} from './Warrior';

// Dev sheet: every character, or every pose of one character (props.pose === 'all').
export const Gallery: React.FC<{who?: string; row?: number}> = ({who, row = 0}) => {
  const f = useCurrentFrame();
  const names = Object.keys(LOOKS);
  const poses: Pose[] = ['stand', 'draw', 'raise', 'strike', 'point', 'bless', 'curse', 'roar', 'wheel', 'kneel', 'sit', 'down', 'hurl', 'hug', 'namaste', 'fly'];
  const list = who ? poses.map(p => [who, p] as [string, Pose]) : names.slice(row * 13, row * 13 + 14).map(n => [n, 'stand'] as [string, Pose]);
  return (
    <AbsoluteFill style={{background: '#6d8a9c'}}>
      <svg width={1920} height={1080}>
        {list.map(([n, p], i) => (
          <g key={i}>
            <Placed who={n} x={(i % 7 + 0.5) / 7} y={i < 7 ? 500 : 1040} s={0.8} pose={p} t={f / 30} />
            <text x={(i % 7 + 0.5) / 7 * 1920} y={i < 7 ? 530 : 1070} fontSize={22} textAnchor="middle" fill="#fff">{n} {p}</text>
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// Dev contact sheet: 16 scenes of the props at time `at` (s into each scene), 4x4 grid.
import {Stage, Label, EpicProps} from './Epic';
import {SETS} from './Sets';
export const Contact: React.FC<EpicProps & {page: number; at: number}> = ({scenes, ranks, honours, page, at}) => (
  <AbsoluteFill style={{background: '#222'}}>
    {scenes.slice(page * 16, page * 16 + 16).map((s, i) => {
      const Set = s.set ? SETS[s.set] : null;
      const t = Math.min(at, s.dur - 0.1);
      return (
        <div key={i} style={{position: 'absolute', left: (i % 4) * 480, top: Math.floor(i / 4) * 270, width: 1920, height: 1080, transform: 'scale(0.25)', transformOrigin: '0 0', overflow: 'hidden'}}>
          {Set ? <Set sc={s} t={t} dur={s.dur} f={Math.round(t * 30)} fps={30} ranks={ranks} honours={honours} /> : <Stage s={s} t={t} dur={s.dur} pan={0} id={`c${i}`} />}
          {s.label && <Label text={s.label} t={t} dur={s.dur} />}
          <div style={{position: 'absolute', left: 20, top: 20, fontSize: 80, color: '#0f0', fontWeight: 800}}>{page * 16 + i + 1}</div>
        </div>
      );
    })}
  </AbsoluteFill>
);
