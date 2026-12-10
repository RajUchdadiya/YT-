export type Word = [string, number, number];
export type Scene = {
  start: number; dur: number; text: string; words: Word[];
  title?: string; sub?: string; visual: string; mood: string;
  highlight?: string[]; counter?: {to: number; label: string};
  sfx?: [number, string][]; clip?: string | null;
};
export type StoryProps = {
  total: number; voice: string; music?: string; musicVol?: number; drums?: string;
  scenes: Scene[]; particles?: 'ember' | 'snow' | 'none'; captions?: boolean; thumb?: {title: string; sub: string; visual: string; mood: string; scene?: number};
};
