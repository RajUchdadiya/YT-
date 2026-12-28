export type Word = [string, number, number];
export type Scene = {
  start: number; dur: number; text: string; words: Word[];
  title?: string; sub?: string; visual: string; mood: string;
  highlight?: string[]; counter?: {to: number; label: string};
  sfx?: [number, string, number?][]; clip?: string | null;
  like?: {at: number; text?: string}; // like call-to-action pop (LikePop.tsx), `at` = seconds into the scene
  // cinematic options (2026-12-10): transition into the scene, camera move, foreground depth layer, globe target
  in?: 'zoom' | 'fade' | 'light' | 'cut' | 'whip' | 'down'; cam?: 'push' | 'pull' | 'left' | 'right' | 'rise';
  fg?: 'grass' | 'leaves' | 'reeds' | 'rocks'; map?: {lat: number; lon: number; label?: string; zoom?: number};
};
export type StoryProps = {
  total: number; voice: string; music?: string; musicVol?: number; drums?: string;
  scenes: Scene[]; particles?: 'ember' | 'snow' | 'none'; captions?: boolean; finish?: boolean; look?: 'bright'; three?: boolean; // three = 3D scenes (src/three): no extra colour pop on the hook
  thumb?: {title: string; sub: string; visual: string; mood: string; scene?: number;
    // bright thumbnail (owner 2026-12-22: one best thumbnail with every video): frame of the visual to freeze,
    // top line (small, white) + big line (yellow), and a red ring + arrow on the strange thing
    f?: number; top?: string; big?: string; ring?: [number, number, number]; arrow?: [number, number, number]};
};
