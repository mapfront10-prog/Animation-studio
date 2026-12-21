// Map Front film: full-screen illustrated shots with hard cuts and slow push-ins (RULEBOOK section 3),
// Zara + Dex dialogue with lip-sync from the voice track, Scout beeps, burned-in captions (section 5).
import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useAudioData, visualizeAudio} from '@remotion/media-utils';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import '@fontsource/inter/900.css';
import '@fontsource/oswald/600.css';
import '@fontsource/oswald/700.css';
import '@fontsource/ibm-plex-mono/600.css';
import {Dex, Scout, Zara} from './cast';
import {SETS} from './sets';
import {Bars, Chip, Label, MapPin, NetWorth, Prop, Stamp} from './items';
import {C, FONT_CAPTION} from './theme';
import type {CastMember, DexFace, Emotion, Film, Item, Scene, ScoutState, Shot, ZaraFace} from './types';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// ---------- timeline ----------
export type TShot = Shot & {start: number; end: number; scene: number};
export const buildShots = (film: Film): TShot[] => {
  const out: TShot[] = [];
  film.scenes.forEach((s, si) => (s.shots ?? []).forEach((sh) => out.push({...sh, start: s.t_start + (sh.at ?? 0), end: 0, scene: si})));
  out.sort((a, b) => a.start - b.start);
  out.forEach((sh, i) => (sh.end = i + 1 < out.length ? out[i + 1].start : film.scenes.at(-1)!.t_end + 0.6));
  return out;
};
const speechLen = (s: Scene) => s.vo_len ?? Math.max(0.8, (s.t_end - s.t_start) - 0.3);

// ---------- faces from the line's emotion (only the four sheet expressions) ----------
const zaraFace = (e: Emotion): ZaraFace => (e === 'skeptical' ? 'skeptical' : e === 'alarmed' ? 'alarmed' : e === 'laughing' ? 'laughing' : 'briefing');
const dexFace = (e: Emotion): DexFace => (e === 'skeptical' ? 'skeptical' : e === 'alarmed' ? 'alarmed' : e === 'laughing' ? 'laughing' : 'asking');

// ---------- camera ----------
const camAt = (sh: TShot, ts: number): [number, number, number] => {
  const D = Math.max(0.5, sh.end - sh.start);
  const p = interpolate(ts, [0, D], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
  const [fx, fy] = sh.focus ?? [960, 540];
  const cam = sh.cam ?? 'push';
  let a: [number, number, number], b: [number, number, number];
  if (typeof cam === 'object') { a = cam.from; b = cam.to; }
  else if (cam === 'pull') { a = [fx, fy, 1.09]; b = [fx, fy, 1.0]; }
  else if (cam === 'pan-l') { a = [fx + 90, fy, 1.1]; b = [fx - 90, fy, 1.1]; }
  else if (cam === 'pan-r') { a = [fx - 90, fy, 1.1]; b = [fx + 90, fy, 1.1]; }
  else if (cam === 'still') { a = [fx, fy, 1.0]; b = a; }
  else { a = [fx, fy, 1.0]; b = [fx, fy, 1.075]; }
  const z = a[2] + (b[2] - a[2]) * p;
  // keep the frame filled: the focus point can't pull the picture edge into view
  const half = (w: number) => w / 2 / z;
  const x = Math.min(1920 - half(1920), Math.max(half(1920), a[0] + (b[0] - a[0]) * p));
  const y = Math.min(1080 - half(1080), Math.max(half(1080), a[1] + (b[1] - a[1]) * p));
  return [x, y, z];
};

// ---------- captions: 2-5 words at a time, timed across the spoken line ----------
type Chunk = {text: string; a: number; b: number};
export const chunks = (s: Scene): Chunk[] => {
  const words = s.vo.trim().split(/\s+/);
  const groups: string[][] = [];
  let cur: string[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const brk = /[.,!?;:\u2014]$/.test(w) || /^\u2014/.test(words[i + 1] ?? '');
    const left = words.length - i - 1;
    if ((cur.length >= 4 && left !== 1) || (brk && cur.length >= 2) || cur.length >= 5) { groups.push(cur); cur = []; }
  });
  if (cur.length) { if (cur.length === 1 && groups.length) groups[groups.length - 1].push(...cur); else groups.push(cur); }
  const weight = (g: string[]) => g.join(' ').length + 6;
  const total = groups.reduce((a, g) => a + weight(g), 0);
  const L = speechLen(s);
  let t = s.t_start + 0.05;
  return groups.map((g) => {
    const d = (weight(g) / total) * L;
    const c = {text: g.join(' '), a: t, b: t + d};
    t += d;
    return c;
  });
};

const Caption: React.FC<{text: string; f: number}> = ({text, f}) => {
  const s = interpolate(f, [0, 4], [0.9, 1], clamp);
  const words = text.split(' ');
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      <g transform={`translate(960 1000) scale(${s})`}>
        <text textAnchor="middle" fontFamily={FONT_CAPTION} fontWeight={700} fontSize={80} letterSpacing={1} stroke={C.navy} strokeWidth={16} strokeLinejoin="round" paintOrder="stroke" fill="#fff">
          {words.map((w, i) => (
            <tspan key={i} fill={/\d|\$|%/.test(w) ? C.sBody : '#fff'}>{(i ? ' ' : '') + w}</tspan>
          ))}
        </text>
      </g>
    </svg>
  );
};

// ---------- one item ----------
const ItemView: React.FC<{it: Item; ts: number; fps: number}> = ({it, ts, fps}) => {
  const at = it.at ?? 0;
  if (ts < at) return null;
  const c = {f: Math.round((ts - at) * fps) + ((it as any).instant ? 900 : 0), fps, t: ts - at};
  const until = it.until as number | undefined;
  if (until !== undefined && ts > until) return null;
  const pos = `translate(${it.x ?? 0} ${it.y ?? 0}) scale(${it.scale ?? 1})`;
  const any = it as any;
  let body: React.ReactNode = null;
  if (it.kind === 'label') body = <Label it={it} c={c} />;
  else if (it.kind === 'source') body = <Chip text={any.text} c={c} />;
  else if (it.kind === 'chip') body = <Chip text={any.text} dark={any.dark !== false} mono={false} size={any.size ?? 28} c={c} />;
  else if (it.kind === 'prop') body = <Prop it={it} c={c} />;
  else if (it.kind === 'networth') return <NetWorth it={it} c={c} />;
  else if (it.kind === 'bars') body = <Bars it={it} c={c} />;
  else if (it.kind === 'stamp') body = <Stamp it={it} c={c} />;
  else if (it.kind === 'pin') return <MapPin it={it} c={c} />;
  return <g transform={pos}>{body}</g>;
};

// ---------- one cast member ----------
const CastView: React.FC<{m: CastMember; scene: Scene; ts: number; t: number; amp: number; frame: number; fps: number; shotD: number; seed: number}> = ({m, scene, ts, t, amp, frame, fps, shotD, seed}) => {
  if (ts < (m.at ?? 0)) return null;
  const s = m.scale ?? 1;
  if (m.who === 'scout') {
    const p = m.to ? interpolate(ts, [m.at ?? 0, Math.max((m.at ?? 0) + 0.5, shotD - 0.3)], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)}) : 0;
    const x = m.x + ((m.to?.[0] ?? m.x) - m.x) * p;
    const y = m.y + ((m.to?.[1] ?? m.y) - m.y) * p + Math.sin(t * 2.4 + seed) * 9;
    const tilt = m.to ? Math.sin(p * Math.PI) * ((m.to[0] - m.x) > 0 ? 6 : -6) : Math.sin(t * 1.3) * 2;
    return (
      <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s * 0.62})`}>
        <Scout state={(m.state ?? 'patrol') as ScoutState} t={t} />
      </g>
    );
  }
  const speaking = scene.speaker === m.who;
  const inSpeech = speaking && t >= scene.t_start && t <= scene.t_start + speechLen(scene) + 0.05;
  const open = inSpeech ? amp : 0;
  const react = scene.react?.[m.who];
  const emo = speaking ? scene.emotion : 'calm';
  const face = (m.face ?? react ?? (m.who === 'zara' ? zaraFace(emo) : dexFace(emo))) as any;
  const blink = (frame + seed * 41) % 113 < 4;
  const nod = inSpeech ? Math.sin(t * 5.2 + seed) * (0.4 + amp) : Math.sin(t * 0.9 + seed) * 0.25;
  const breathe = Math.sin(t * 1.7 + seed);
  const tilt = face === 'skeptical' ? 2.5 : 0;
  return (
    <g transform={`translate(${m.x} ${m.y}) scale(${s}) rotate(${tilt})`}>
      {m.who === 'zara' ? <Zara face={face} open={open} blink={blink} nod={nod} breathe={breathe} /> : <Dex face={face} open={open} blink={blink} nod={nod} breathe={breathe} />}
    </g>
  );
};

// ---------- film ----------
const useAmp = (film: Film) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const audio = useAudioData(staticFile(film.vo_file!));
  if (!audio) return 0;
  const bins = visualizeAudio({fps, frame, audioData: audio, numberOfSamples: 32});
  return Math.min(1, (bins.slice(1, 12).reduce((a, b) => a + b, 0) / 11) * 7);
};
const WithVoice: React.FC<{film: Film}> = ({film}) => <Picture film={film} amp={useAmp(film)} />;
export const MapFront: React.FC<{film: Film}> = ({film}) => (film.vo_file ? <WithVoice film={film} /> : <Picture film={film} amp={-1} />);

const Picture: React.FC<{film: Film; amp: number}> = ({film, amp: voiceAmp}) => {
  const frame = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const t = frame / fps;
  const shots = React.useMemo(() => buildShots(film), [film]);
  const caps = React.useMemo(() => film.scenes.map(chunks), [film]);
  const si = Math.max(0, film.scenes.findIndex((s) => t < s.t_end));
  const scene = film.scenes[si === -1 ? film.scenes.length - 1 : si];
  let k = shots.findIndex((sh) => t < sh.end);
  if (k < 0) k = shots.length - 1;
  const sh = shots[k];
  const ts = t - sh.start;
  const amp = voiceAmp >= 0 ? voiceAmp : Math.max(0, Math.sin(frame * 0.9)) * 0.7;
  const [cx, cy, z] = camAt(sh, ts);
  const Set = SETS[sh.set] ?? SETS.briefing;
  const opts = sh.opts ?? {};
  const cap = caps[si]?.find((c) => t >= c.a && t < c.b + 0.12);
  const end = film.scenes.at(-1)!.t_end;
  const fade = Math.min(interpolate(frame, [0, 10], [0, 1], clamp), interpolate(t, [end - 0.2, end + 0.5], [1, 0], clamp));
  const castProps = {scene, ts, t, amp, frame, fps, shotD: sh.end - sh.start};
  return (
    <AbsoluteFill style={{backgroundColor: C.navy}}>
      <div style={{position: 'absolute', width: 1920, height: 1080, transform: `scale(${width / 1920})`, transformOrigin: '0 0', overflow: 'hidden', opacity: fade}}>
        <svg width={1920} height={1080} style={{position: 'absolute'}}>
          <g transform={`translate(960 540) scale(${z}) translate(${-cx} ${-cy})`}>
            <Set.back opts={opts} t={ts} />
            {(sh.cast ?? []).filter((m) => m.who !== 'scout').map((m, i) => <CastView key={i} m={m} seed={i + k * 3} {...castProps} />)}
            {Set.front && <Set.front opts={opts} t={ts} />}
            {(sh.items ?? []).filter((it) => it.kind !== 'source' && it.kind !== 'chip').map((it, i) => <ItemView key={i} it={it} ts={ts} fps={fps} />)}
            {(sh.cast ?? []).filter((m) => m.who === 'scout').map((m, i) => <CastView key={`s${i}`} m={m} seed={i + k * 5} {...castProps} />)}
          </g>
          {/* source lines sit outside the camera so they stay sharp and put */}
          {(sh.items ?? []).filter((it) => it.kind === 'source' || it.kind === 'chip').map((it, i) => (
            <g key={i} transform={`translate(48 ${44 + i * 64})`}>
              <ItemView it={{...it, x: 0, y: 0}} ts={ts} fps={fps} />
            </g>
          ))}
        </svg>
        {cap && <Caption key={cap.text + cap.a} text={cap.text} f={Math.round((t - cap.a) * fps)} />}
      </div>

      {film.vo_file && <Audio src={staticFile(film.vo_file)} />}
      {film.music_file && <Audio src={staticFile(film.music_file)} volume={film.music_volume ?? 0.07} loop />}
      {shots.flatMap((s, i) => {
        const out: React.ReactNode[] = [];
        const from = (sec: number) => Math.max(0, Math.round(sec * fps));
        (s.cast ?? []).forEach((m, j) => {
          if (m.who !== 'scout') return;
          out.push(
            <Sequence key={`sc${i}-${j}`} from={from(s.start + (m.at ?? 0) + 0.1)} durationInFrames={40}>
              <Audio src={staticFile(`sfx/mf_${m.state ?? 'patrol'}.wav`)} volume={0.28} />
            </Sequence>,
          );
        });
        (s.items ?? []).forEach((it, j) => {
          const file = it.kind === 'stamp' ? 'stamp.wav' : it.kind === 'networth' ? 'mf_draw.wav' : it.kind === 'bars' ? 'mf_draw.wav' : it.kind === 'source' ? null : (it as any).count ? 'ticks.wav' : 'mf_pop.wav';
          if (!file || (it as any).quiet || (it as any).instant) return;
          out.push(
            <Sequence key={`it${i}-${j}`} from={from(s.start + (it.at ?? 0))} durationInFrames={50}>
              <Audio src={staticFile(`sfx/${file}`)} volume={it.kind === 'stamp' ? 0.4 : 0.22} />
            </Sequence>,
          );
        });
        return out;
      })}
    </AbsoluteFill>
  );
};
