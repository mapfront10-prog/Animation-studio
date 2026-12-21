export type Who = 'vance' | 'nadia' | 'kael' | 'scout';
export type Emotion = 'curious' | 'skeptical' | 'alarmed' | 'laughing' | 'calm' | 'serious' | 'warm';
export type ZaraFace = 'briefing' | 'skeptical' | 'alarmed' | 'laughing';
export type DexFace = 'asking' | 'skeptical' | 'alarmed' | 'laughing';
export type ScoutState = 'patrol' | 'watch' | 'alert' | 'zoom';

export type CastMember = {
  who: Who;
  x: number; // bust: bottom-centre x in the 1920x1080 picture; scout: body centre
  y: number; // bust: bottom y (usually 1080 or the desk line); scout: body centre
  scale?: number;
  flip?: boolean;
  face?: 'explaining' | 'skeptical' | 'shock' | 'smirk'; // fixed face; otherwise from the line's emotion when speaking
  state?: ScoutState;
  to?: [number, number]; // scout: fly to this point over the shot
  at?: number; // seconds into the shot it appears (default 0)
};

export type Item = {
  kind: 'label' | 'source' | 'pin' | 'prop' | 'networth' | 'bars' | 'stamp' | 'chip';
  at?: number; // seconds into the shot
  x?: number;
  y?: number;
  scale?: number;
  [k: string]: unknown;
};

export type Cam = 'push' | 'pull' | 'pan-l' | 'pan-r' | 'still' | {from: [number, number, number]; to: [number, number, number]};

export type Shot = {
  at?: number; // seconds into the scene this shot cuts in (default 0)
  set: string;
  opts?: Record<string, unknown>;
  cam?: Cam;
  focus?: [number, number];
  cast?: CastMember[];
  items?: Item[];
};

export type Scene = {
  id: string;
  speaker: string; // zara | dex | (story character)
  emotion: Emotion;
  vo: string;
  shots?: Shot[]; // none = the previous picture continues
  react?: Partial<Record<Who, string>>; // listener faces for this line
  elements?: unknown[];
  t_start: number;
  t_end: number;
  vo_len?: number; // seconds of actual speech (written by the voice script)
};

export type Film = {
  format: 'mapfront';
  composition?: string;
  title: string;
  fps?: number;
  width?: number;
  height?: number;
  voices?: Record<string, string>;
  vo_file?: string;
  music_file?: string;
  music_volume?: number;
  scenes: Scene[];
};
