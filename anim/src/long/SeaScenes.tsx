import type React from 'react';
import type {LongVisualProps} from './Long';
import {
  EverestDrop, EverestSunk, GlobeTrench, SubIntro, TeaserDark,
  DiveSplash, ReefLife, BlueWhale, ColorsFade, RedFishDark,
  TwilightEnter, Lanternfish, NightMigration, Barreleye, BarreleyeEyes, VampireSquid, MarineSnowScene,
} from './ScenesShallow';
import {
  LightGone, SpermWhaleDive, SonarClick, GiantSquidScene, WhaleVsSquid, SuckerScars,
  MidnightDark, GlowShow, AnglerLure, AnglerTeeth, AnglerMale, AnglerFused, GulperEel,
} from './ScenesMid';
import {
  AbyssFloor, DumboScene, DumboRecord, WhaleFall, SeaPig,
  TrenchEdge, Snailfish, SnailfishBody, PressureScene, AmphipodScene,
  BottomScene, Trieste1960, XenoReveal, MoonVsSea, QuestionScene, OutroSurface,
} from './ScenesDeep';

export {LongThumbArt} from './ScenesDeep';

// All 46 cartoon scene visuals for "Samundar Ki Gehraai Mein Kya Hai?"
export const ALL_LONG_VISUALS: Record<string, React.FC<LongVisualProps>> = {
  // Section 0: Hook (5)
  everest_drop: EverestDrop,
  everest_sunk: EverestSunk,
  globe_trench: GlobeTrench,
  sub_intro: SubIntro,
  teaser_dark: TeaserDark,
  // Section 1: Dhoop Wala Samundar (5)
  dive_splash: DiveSplash,
  reef_life: ReefLife,
  blue_whale: BlueWhale,
  colors_fade: ColorsFade,
  red_fish_dark: RedFishDark,
  // Section 2: Twilight Zone (7)
  twilight_enter: TwilightEnter,
  lanternfish: Lanternfish,
  night_migration: NightMigration,
  barreleye: Barreleye,
  barreleye_eyes: BarreleyeEyes,
  vampire_squid: VampireSquid,
  marine_snow: MarineSnowScene,
  // Section 3: Andhere Ki Ladai (6)
  light_gone: LightGone,
  sperm_whale_dive: SpermWhaleDive,
  sonar_click: SonarClick,
  giant_squid: GiantSquidScene,
  whale_vs_squid: WhaleVsSquid,
  sucker_scars: SuckerScars,
  // Section 4: Midnight Zone (7)
  midnight_dark: MidnightDark,
  glow_show: GlowShow,
  angler_lure: AnglerLure,
  angler_teeth: AnglerTeeth,
  angler_male: AnglerMale,
  angler_fused: AnglerFused,
  gulper_eel: GulperEel,
  // Section 5: Abyss (5)
  abyss_floor: AbyssFloor,
  dumbo: DumboScene,
  dumbo_record: DumboRecord,
  whale_fall: WhaleFall,
  sea_pig: SeaPig,
  // Section 6: Hadal Zone (5)
  trench_edge: TrenchEdge,
  snailfish: Snailfish,
  snailfish_body: SnailfishBody,
  pressure: PressureScene,
  amphipod: AmphipodScene,
  // Section 7: Sabse Neeche (6)
  bottom: BottomScene,
  trieste_1960: Trieste1960,
  xeno_reveal: XenoReveal,
  moon_vs_sea: MoonVsSea,
  question: QuestionScene,
  outro_surface: OutroSurface,
};
