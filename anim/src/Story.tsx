import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {StoryProps, Scene} from './types';
import {VISUALS} from './parts/Visuals';
import {Particles, Vignette} from './parts/Scenery';
import {TitleCard, CaptionBox} from './parts/Text';
import {Footage} from './parts/Footage';
import {BrightTitle} from './parts/ElephantScenes';
import {Finish, Foreground} from './parts/Finish';
import {LikePop} from './parts/LikePop';

const XF = 0.5; // transition seconds
const HOOK = 0.45; // seconds of camera punch-in at the very start (stops the scroll)
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
type In = NonNullable<Scene['in']>;
type Move = NonNullable<Scene['cam']>;
// Cinematic camera (2026-12-10): the camera never stands still, and the move changes from scene to scene.
const CYCLE: Move[] = ['push', 'left', 'pull', 'right'];

// The re-hook beat (~15-18 s, RETENTION rule 2) gets a light-burst transition and a small punch-in,
// unless the topic sets "in" on any scene itself. Short loop-test videos (22-30 s, 2026-12-14) aim at ~42% of the length.
const rehookScene = (scenes: Scene[]) => {
  if (scenes.some(s => s.in)) return -1;
  const end = scenes.length ? scenes[scenes.length - 1].start + scenes[scenes.length - 1].dur : 0;
  const aim = Math.min(16, end * 0.42), lo = aim - 4, hi = aim + 4;
  let best = -1, gap = 99;
  scenes.forEach((s, i) => {
    if (i >= 2 && s.start >= lo && s.start <= hi && Math.abs(s.start - aim) < gap) { gap = Math.abs(s.start - aim); best = i; }
  });
  return best;
};

export const Story: React.FC<StoryProps> = ({scenes, voice, music, musicVol = 0.22, drums, total, particles, captions = true, finish = true, look, three}) => {
  const bright = look === 'bright'; // acted cartoon look (2026-12-21): yellow titles, no dark edges, gentle camera so nobody is cut off
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const time = frame / fps;
  const N = scenes.length;
  const cur = Math.max(0, scenes.findIndex(s => time >= s.start && time < s.start + s.dur));
  const sc = scenes[cur] || scenes[N - 1];
  const rehook = rehookScene(scenes);
  const kind = (i: number): In => (i === 0 ? 'cut' : scenes[i].in || (bright ? 'whip' : i === rehook ? 'light' : 'zoom'));
  return (
    <AbsoluteFill style={{backgroundColor: '#140a04'}}>
      {scenes.map((s, i) => {
        const a = Math.max(0, s.start - (i ? XF / 2 : 0));
        // the last scene runs to the very end (total has 0.3 s of tail after the voice): before 2026-12-14 that tail
        // showed the dark background, a black blink right where a loop Short jumps back to the hook
        const b = i < N - 1 ? Math.min(total, s.start + s.dur + XF / 2) : total;
        const from = Math.round(a * fps), len = Math.max(1, Math.round(b * fps) - from); // both edges rounded the same way: no dark gap between sliding scenes
        const Vis = VISUALS[s.visual] || VISUALS.outro;
        const move: Move = s.cam || (i === 0 ? 'push' : CYCLE[i % CYCLE.length]);
        return (
          <Sequence key={i} from={from} durationInFrames={len}>
            <SceneView idx={i} n={N} len={len} fps={fps} kin={kind(i)} kout={i < N - 1 ? kind(i + 1) : 'fade'}>
              {(f: number) => (
                <>
                  <AbsoluteFill style={{transform: bright ? brightCam(i, f, len, fps) : camera(i, f, len, fps, move, i === rehook, !!s.clip), filter: i === 0 && !three ? hookPop(f, fps) : undefined}}>
                    {s.clip && <Footage src={s.clip} />}
                    <Vis f={f} dur={len} sc={s} fps={fps} />
                  </AbsoluteFill>
                  {s.fg && <Foreground kind={s.fg} f={f} len={len} />}
                  {i === 0 && <HookGleam f={f} fps={fps} />}
                  {s.title && bright && <BrightTitle text={s.title} f={i === 0 ? f + 60 : f - 4} />}
                  {s.title && !bright && <TitleCard title={s.title} sub={s.sub} f={f} instant={i === 0} />}
                  {s.like && <LikePop f={f} fps={fps} at={Math.round((s.start + s.like.at - a) * fps)} text={s.like.text} />}
                </>
              )}
            </SceneView>
          </Sequence>
        );
      })}
      {particles !== 'none' && <Particles t={frame} snow={particles === 'snow'} color={particles === 'snow' ? '#ffffff' : undefined} n={particles === 'snow' ? 80 : 45} />}
      {finish && !bright && <Finish frame={frame} fps={fps} />}
      {!bright && <Vignette />}
      {/* no narration paragraph at the top: the caption box alone shows the spoken words (owner's order 2026-12-09) */}
      {captions && <CaptionBox words={sc.words} time={time} />}
      {voice && <Audio src={staticFile(voice)} />}
      {music && <Audio src={staticFile(music)} volume={musicVol} />}
      {drums && <Audio src={staticFile(drums)} volume={musicVol * 0.9} />}
      {scenes.flatMap((s, i) => (s.sfx || []).map(([at, name, vol], j) => (
        <Sequence key={`sfx${i}-${j}`} from={Math.round((s.start + at) * fps)}>
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol ?? 0.5} />
        </Sequence>
      )))}
    </AbsoluteFill>
  );
};

// Each scene drifts the whole time (max 8% zoom / 15 px pan, same range as before, so labels stay in the safe zone).
// The hook scene first slams in from a close-up with a short shake; the re-hook scene gets a smaller punch.
// Real-footage hooks punch in only 6% (not 30%): owl_head_en (2026-12-15) started on an unreadable close-up of
// feathers and lost 60.5% of viewers in the swipe test. The viewer must see the WHOLE animal in frame 0.
const camera = (i: number, f: number, len: number, fps: number, move: Move, rehook: boolean, clip = false) => {
  const p = f / len;
  const drift = {
    push: `scale(${1 + 0.08 * p}) translateY(${-10 * p}px)`,
    pull: `scale(${1.08 - 0.08 * p}) translateY(${-10 * (1 - p)}px)`,
    left: `scale(1.05) translateX(${15 - 30 * p}px)`,
    right: `scale(1.05) translateX(${-15 + 30 * p}px)`,
    rise: `scale(1.05) translateY(${20 - 40 * p}px)`,
  }[move];
  if (rehook) {
    const t = Math.min(1, f / (0.6 * fps));
    return `scale(${1 + 0.12 * Math.pow(1 - t, 3)}) ${drift}`;
  }
  if (i !== 0) return drift;
  const t = Math.min(1, f / (HOOK * fps));
  const punch = 1 + (clip ? 0.06 : 0.3) * Math.pow(1 - t, 3);
  const shake = f < HOOK * fps ? Math.sin(f * 2.3) * 14 * (1 - t) : 0;
  return `translate(${shake}px, ${-shake * 0.6}px) scale(${punch}) ${drift}`;
};

// Bright look: the scenes act and move their own camera; this only adds a small breathing push.
const brightCam = (i: number, f: number, len: number, fps: number) => {
  const t = Math.min(1, f / (0.4 * fps)), punch = i === 0 ? 0.05 * Math.pow(1 - t, 3) : 0;
  return `scale(${1 + 0.025 * (f / len) + punch})`;
};

// Hook "pop": the first image starts extra vivid and settles in 0.4 s. (Until 2026-12-10 a white flash
// washed frame 0 out to grey, saturation 0.17 instead of 0.65, title hard to read: measured on our videos.)
const hookPop = (f: number, fps: number) => {
  const k = interpolate(f, [0, 0.4 * fps], [1, 0], clamp);
  return k > 0 ? `saturate(${1 + 0.35 * k}) brightness(${1 + 0.1 * k}) contrast(${1 + 0.08 * k})` : undefined;
};

// A bright diagonal gleam sweeps across the hook in its first 0.35 s: motion that catches the eye
// without washing the colours out.
const HookGleam: React.FC<{f: number; fps: number}> = ({f, fps}) => {
  const t = f / (0.35 * fps);
  if (t >= 1) return null;
  const x = -500 + 2100 * Easing.out(Easing.quad)(t);
  return (
    <AbsoluteFill style={{
      mixBlendMode: 'screen', opacity: 0.55 * (1 - t * 0.5),
      background: `linear-gradient(115deg, rgba(0,0,0,0) ${x - 260}px, rgba(255,246,224,0.9) ${x}px, rgba(0,0,0,0) ${x + 260}px)`,
    }} />
  );
};

// Transitions: 'zoom' (default) = the outgoing scene pushes forward and blurs while the next one
// settles in from slightly larger, like a camera moving through; 'light' = the same with a warm burst
// and a light slit (re-hook); 'fade' = plain crossfade (the old look); 'cut' = hard cut.
const SceneView: React.FC<{idx: number; n: number; len: number; fps: number; kin: In; kout: In; children: (f: number) => React.ReactNode}> = ({idx, n, len, fps, kin, kout, children}) => {
  const f = useCurrentFrame();
  const xf = XF * fps;
  let op = 1, scale = 1, blur = 0;
  // 'whip' = the camera swings to the next scene (the two pictures slide side by side, never a double image);
  // 'down' = the same, moving downwards (into a burrow). Default of the bright look.
  const slide = (k: In, a: number) => k === 'whip' || k === 'down' ? interpolate(f, [a + 2, a + xf - 3], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)}) : 0;
  const inK = idx > 0 && (kin === 'whip' || kin === 'down') ? 1 - slide(kin, 0) : 0, outK = idx < n - 1 ? slide(kout, len - xf) : 0;
  const tx = (kin === 'whip' ? inK * 1080 : 0) - (kout === 'whip' ? outK * 1080 : 0), ty = (kin === 'down' ? inK * 1920 : 0) - (kout === 'down' ? outK * 1920 : 0);
  if (idx > 0) {
    const k = interpolate(f, [0, xf], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
    if (kin === 'cut') op = f >= xf / 2 ? 1 : 0;
    else op = kin === 'whip' || kin === 'down' ? 1 : kin === 'fade' ? interpolate(f, [0, xf], [0, 1], clamp) : k;
    if (kin === 'zoom' || kin === 'light') { scale = 1.07 - 0.07 * k; blur = 8 * (1 - k); }
  }
  if (idx < n - 1 && (kout === 'zoom' || kout === 'light')) {
    const k = interpolate(f, [len - xf, len], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
    scale *= 1 + 0.06 * k; blur += 6 * k;
  }
  const flash = idx > 0 && kin === 'light' ? Math.sin(Math.PI * Math.min(1, f / (xf * 1.4))) : 0;
  return (
    <>
      <AbsoluteFill style={{opacity: op, transform: tx || ty ? `translate(${tx}px, ${ty}px)` : scale !== 1 ? `scale(${scale})` : undefined, overflow: tx || ty ? 'hidden' : undefined, filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined}}>
        {children(f)}
      </AbsoluteFill>
      {flash > 0.01 && (
        <AbsoluteFill style={{mixBlendMode: 'screen', opacity: 0.75 * flash}}>
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(255,214,150,0.75) 0%, rgba(255,170,90,0.25) 35%, rgba(0,0,0,0) 70%)'}} />
          <div style={{position: 'absolute', top: 0, bottom: 0, left: 540 - 6 - 160 * flash, width: 12 + 320 * flash,
            background: 'linear-gradient(90deg, rgba(0,0,0,0), rgba(255,236,190,0.9), rgba(0,0,0,0))'}} />
        </AbsoluteFill>
      )}
    </>
  );
};
