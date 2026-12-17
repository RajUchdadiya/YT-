import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {Backdrop, Effects, W, Pyre} from './Backdrops';
import {HSETS, Throne, CityGate} from './Harish';
import {YSETS, Bed, Vimana, Desk, GhostRim} from './Yama';
import {Placed, WheelProp, GROUND, Pose} from './Warrior';
import {SETS, GoldText} from './Sets';
Object.assign(SETS, HSETS, YSETS);
import {FONT, fitSize} from '../parts/Text';

// Long 16:9 video (1920x1080). Each scene is either a set piece ("set") or a stage:
// backdrop ("bg" + "mood") + characters ("cast") + effects ("fx") + a lower-third "label".
export type EpicScene = {
  start: number; dur: number; words: [string, number, number][]; marks: number[]; rank?: number; sec: string;
  set?: string; bg?: string; mood?: string; fx?: string[]; label?: string; prop?: string;
  cast?: {w: string; x: number; p?: Pose; a?: string; s?: number; f?: boolean; e?: any; o?: number; y?: number; i?: any; g?: boolean | 'dark'}[];
  sfx?: [number, string][]; [k: string]: any;
};
export type EpicProps = {total: number; voice: string; music?: string; musicVol?: number; scenes: EpicScene[]; ranks: any; honours: any; title: string};

const XF = 0.5;
const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

export const Epic: React.FC<EpicProps> = ({scenes, voice, music, musicVol = 0.16, total, ranks, honours}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const N = scenes.length;
  return (
    <AbsoluteFill style={{background: '#0a0402'}}>
      {scenes.map((s, i) => {
        const a = Math.max(0, s.start - (i ? XF / 2 : 0));
        const b = Math.min(total, s.start + s.dur + (i < N - 1 ? XF / 2 : 0));
        const from = Math.round(a * fps), len = Math.max(1, Math.round((b - a) * fps));
        return (
          <Sequence key={i} from={from} durationInFrames={len}>
            <SceneView i={i} s={s} len={len} fps={fps} ranks={ranks} honours={honours} cut={s.set === 'rank' || s.set === 'countdown'} />
          </Sequence>
        );
      })}
      <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      {voice && <Audio src={staticFile(voice)} />}
      {music && <Audio src={staticFile(music)} volume={musicVol} />}
      {scenes.flatMap((s, i) => (s.sfx || []).map(([at, name], j) => (
        <Sequence key={`x${i}-${j}`} from={Math.max(0, Math.round((s.start + at) * fps))} durationInFrames={Math.round(2.5 * fps)}>
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={name === 'impact' ? 0.4 : 0.3} />
        </Sequence>
      )))}
    </AbsoluteFill>
  );
};

const SceneView: React.FC<{i: number; s: EpicScene; len: number; fps: number; ranks: any; honours: any; cut: boolean}> = ({i, s, len, fps, ranks, honours, cut}) => {
  const f = useCurrentFrame();
  const t = f / fps, dur = len / fps;
  const xf = XF * fps;
  const op = i === 0 || cut ? (f < xf / 2 && i ? 0 : 1) : interpolate(f, [0, xf], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const p = f / len;
  // slow camera: alternating push-in / pull-out with a sideways drift
  const dir = i % 2 ? 1 : -1;
  const zoom = s.set && !['chariot', 'arrowbed', 'sunset', 'shakti', 'astra', 'surround', 'onevsmany', 'kavach', 'title', 'lineup'].includes(s.set)
    ? 1 + 0.03 * p : (i % 3 === 1 ? 1.08 - 0.06 * p : 1.02 + 0.06 * p);
  const pan = dir * (30 - 60 * p);
  const Set = s.set ? SETS[s.set] : null;
  return (
    <AbsoluteFill style={{opacity: op}}>
      <AbsoluteFill style={{transform: `scale(${zoom}) translateX(${s.set ? pan * 0.4 : 0}px)`}}>
        {Set ? <Set sc={s} t={t} dur={dur} f={f} fps={fps} ranks={ranks} honours={honours} /> : <Stage s={s} t={t} dur={dur} pan={pan} id={`s${i}`} />}
      </AbsoluteFill>
      {s.label && <Label text={s.label} t={t} dur={dur} />}
      {s.rank && s.set !== 'rank' && s.set !== 'verdict' && <RankChip rank={s.rank} name={ranks[String(s.rank)][1]} />}
    </AbsoluteFill>
  );
};

export const Stage: React.FC<{s: EpicScene; t: number; dur: number; pan: number; id: string}> = ({s, t, dur, pan, id}) => {
  const fx = s.fx || [];
  const cast = s.cast || [];
  return (
    <AbsoluteFill>
      <Backdrop bg={s.bg || 'field'} mood={s.mood} t={t} pan={pan} army={fx.includes('army')} id={id} />
      <Effects fx={fx} t={t} dur={dur} cast={cast} front={false} />
      <svg width={W} height={1080} style={{position: 'absolute', transform: `translateX(${pan}px)`}}>
        {s.prop === 'sunkwheel' && <g><WheelProp x={W * 0.5 + 220} y={GROUND - 30} r={100} t={t} />
          <rect x={W * 0.5 + 80} y={GROUND - 10} width={300} height={130} fill="#3e2614" /></g>}
        {s.prop === 'throne' && <Throne x={W * (s.propX ?? 0.72)} y={GROUND} />}
        {s.prop === 'pyre' && <g>
          <Pyre x={W * 0.56} y={GROUND - 10} s={1.05} t={t} lit={false} />
          <Placed who="rohit_van" x={0.56 + 0.06} s={0.62} pose="down" t={t} y={GROUND - 100} />
          <rect x={W * 0.56 - 120} y={GROUND - 128} width={250} height={30} rx={14} fill="#f4efe2" opacity={0.9} />
        </g>}
        {s.prop === 'pyre_lit' && <g>
          <Pyre x={W * 0.56} y={GROUND - 10} s={1.05} t={t} lit />
          <rect x={W * 0.56 - 120} y={GROUND - 128} width={250} height={30} rx={14} fill="#f4efe2" opacity={0.85} />
        </g>}
        {s.prop === 'bed' && <Bed x={W * 0.5} t={t} />}
        {s.prop === 'vimana' && <Vimana x={W * 0.5} y={300} t={t} />}
        {s.prop === 'desk' && <Desk x={W * 0.45} t={t} />}
        {s.rope && cast.length > 1 && (() => {
          const a = cast[0], b = cast[1], walk = (k: any) => (k.a === 'walk' ? Math.min(1, t / 6) * 120 : 0);
          const x1 = a.x * W + walk(a) + 40, y1 = GROUND - 300 * (a.s || 1), x2 = b.x * W + walk(b) + 20, y2 = GROUND - 300;
          return <path d={`M${x1},${y1} Q${(x1 + x2) / 2},${y1 + 60 + 10 * Math.sin(t * 2)} ${x2},${y2}`} stroke="#8a6a3a" strokeWidth={7} fill="none" />;
        })()}
        {cast.map((c, k) => {
          const walkin = c.a === 'walkin' ? (1 - Math.min(1, t / 1.6)) * 0.22 * (c.f ? 1 : -1) : 0;
          const yy = GROUND + (1 - (c.s || 1)) * -120 + (c.y || 0);
          const ghost = c.g ? (c.g === 'dark' ? '#4a3a58' : '#e2f2ff') : undefined;
          const walkX = c.a === 'walk' ? Math.min(1, t / 6) * 120 : 0;
          return <g key={k}>
            {ghost && <ellipse cx={c.x * W + walkX} cy={yy - 250 * (c.s || 1)} rx={210 * (c.s || 1)} ry={330 * (c.s || 1)} fill={c.g === 'dark' ? '#c0281e' : '#bfe0ff'}
              opacity={(c.g === 'dark' ? 0.16 : 0.24) + 0.05 * Math.sin(t * 2.5 + k)} />}
            {ghost && <GhostRim />}
            <g transform={ghost ? `translate(0 ${Math.sin(t * 1.8 + k) * 8 - 10})` : undefined} filter={ghost ? `url(#${c.g === 'dark' ? 'grimD' : 'grim'})` : undefined}>
              <Placed who={c.w} x={c.x + walkin} s={c.s || 1} pose={c.p || 'stand'} anim={c.a === 'walkin' ? (t < 1.6 ? 'walk' : undefined) : c.a} flip={c.f} t={t} expr={c.e}
                op={c.o ?? (ghost ? 0.78 : 1)} seed={k} y={yy} item={c.i} sil={ghost} />
            </g>
          </g>;
        })}
        {s.gate && <CityGate t={t} />}
      </svg>
      <Effects fx={fx} t={t} dur={dur} cast={cast} front />
      {s.mood === 'dim' && <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(10,14,30,0.15), rgba(4,6,16,0.7))'}} />}
    </AbsoluteFill>
  );
};

// Lower-third label: gold ribbon sliding in from the left.
export const Label: React.FC<{text: string; t: number; dur: number}> = ({text, t, dur}) => {
  const k = interpolate(t, [0.35, 0.8], [0, 1], {...cl, easing: Easing.out(Easing.cubic)}) * interpolate(t, [dur - 0.5, dur - 0.1], [1, 0], cl);
  const fs = fitSize(text, 54, 900, '800', 32);
  return (
    <div style={{position: 'absolute', left: 90, bottom: 80, opacity: k, transform: `translateX(${(1 - k) * -80}px)`,
      background: 'linear-gradient(90deg, rgba(60,14,4,0.95), rgba(60,14,4,0.75))', borderLeft: '10px solid #f5b942', borderRadius: '0 18px 18px 0',
      padding: '4px 40px 10px 28px', boxShadow: '0 8px 30px rgba(0,0,0,0.5)'}}>
      <GoldText text={text} size={fs} />
    </div>
  );
};

const RankChip: React.FC<{rank: number; name: string}> = ({rank, name}) => (
  <div style={{position: 'absolute', left: 50, top: 40, display: 'flex', alignItems: 'center', background: 'rgba(40,10,4,0.82)', border: '3px solid #f5b942',
    borderRadius: 40, padding: '0 30px 0 8px', height: 76}}>
    <div style={{width: 62, height: 62, borderRadius: '50%', background: 'linear-gradient(180deg,#ffd25a,#e0901c)', display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: FONT, fontWeight: 800, fontSize: 34, color: '#3a1004'}}>{rank}</div>
    <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 36, color: '#fbefd5', marginLeft: 16, lineHeight: 1.6}}>{name}</div>
  </div>
);

// 1280x720 thumbnail (drawn at 1920x1080 and scaled down).
export const EpicThumb: React.FC<{title: string; sub: string; left: string; right: string}> = ({title, sub, left, right}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <div style={{width: 1920, height: 1080, transform: 'scale(0.6667)', transformOrigin: '0 0', position: 'relative'}}>
      <Backdrop bg="field" mood="storm" t={2} pan={0} army id="th" />
      <Effects fx={['divine']} t={2} dur={5} front={false} />
      <svg width={W} height={1080} style={{position: 'absolute'}}>
        <circle cx={330} cy={560} r={360} fill="#7ef0ff" opacity={0.12} />
        <circle cx={1590} cy={560} r={360} fill="#ffb347" opacity={0.16} />
        <Placed who={left} x={0.17} s={1.55} pose="draw" t={0.9} y={1180} />
        <Placed who={right} x={0.83} s={1.55} pose="draw" t={0.9} flip y={1180} />
      </svg>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.6), rgba(0,0,0,0) 55%)'}}>
        <GoldText text={title} size={fitSize(title, 230, 1000)} />
        <div style={{marginTop: 10, background: '#b71c1c', border: '6px solid #ffd25a', borderRadius: 24, padding: '4px 36px 12px'}}>
          <GoldText text={sub} size={fitSize(sub, 72, 900)} color="#fff" />
        </div>
      </AbsoluteFill>
    </div>
  </AbsoluteFill>
);
