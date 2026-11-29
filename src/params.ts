// Livid's advanced embedding parameters, as typed props.
// https://support.livid.com/article/46-advanced-embedding-parameters
//
// Props are camelCase. PARAM_NAMES maps each one to the snake_case name
// Livid's player expects in the embed URL.

export type LividQuality = '240p' | '360p' | '540p' | '720p' | '1080p' | '2k' | '4k';

export interface LividParams {
  /** Show the AirPlay button (Safari only). Pro/Premium. Livid default: true. */
  airplay?: boolean;
  /** Start playing on load. Browsers usually require `muted` too. Livid default: false. */
  autoplay?: boolean;
  /** Background mode: no controls, looped, autoplaying and muted. Pro/Premium. Livid default: false. */
  background?: boolean;
  /** Show the closed captions button. Pro/Premium. Livid default: true. */
  cc?: boolean;
  /** Show the Chromecast button. Pro/Premium. Livid default: true. */
  chromecast?: boolean;
  /** Player accent color as a hex code, with or without the leading `#`. Pro/Premium. */
  color?: string;
  /** Up to four player colors as hex codes: an array, or a comma-separated string. Pro/Premium. */
  colors?: string | string[];
  /** Show the player controls. Pro/Premium. Livid default: true. */
  controls?: boolean;
  /** Show your custom logo. Pro/Premium. Livid default: the video's own setting. */
  customLogo?: boolean;
  /** Do not track: turns off analytics for this embed. Livid default: false. */
  dnt?: boolean;
  /** Show the fullscreen button. Pro/Premium. Livid default: true. */
  fullscreen?: boolean;
  /** Allow keyboard shortcuts. Livid default: true. */
  keyboard?: boolean;
  /** Show the Livid logo. Pro/Premium. Livid default: true. */
  lividLogo?: boolean;
  /** Loop the video. Livid default: false. */
  loop?: boolean;
  /** Start muted. Livid default: false. */
  muted?: boolean;
  /** Show the picture-in-picture button. Pro/Premium. Livid default: true. */
  pip?: boolean;
  /** Where the play button sits. Pro/Premium. Livid default: auto. */
  playButtonPosition?: 'auto' | 'bottom' | 'center';
  /** Play inline on mobile instead of going fullscreen. Livid default: true. */
  playsinline?: boolean;
  /** How much of the video to load before play. Livid default: none. */
  preload?: 'auto' | 'metadata' | 'none';
  /** Show the progress bar. Pro/Premium. Livid default: true. */
  progressBar?: boolean;
  /** Show the quality selector. Pro/Premium. Livid default: true. */
  qualitySelector?: boolean;
  /** Show the share button. Pro/Premium. Livid default: true. */
  share?: boolean;
  /** Show the playback speed control. Pro/Premium. Livid default: true. */
  speed?: boolean;
  /** Start position in seconds. Added to the URL as `#t=N`. */
  t?: number;
  /** Show the time display. Pro/Premium. Livid default: false. */
  timeDisplay?: boolean;
  /** Show the video's title in the player. Pro/Premium. Livid default: true. */
  title?: boolean;
  /** Transparent player background. Livid default: true. */
  transparent?: boolean;
  /** Show the volume control. Pro/Premium. Livid default: true. */
  volume?: boolean;
  /** Lowest quality the player may use. Pro/Premium. */
  minQuality?: LividQuality;
  /** Highest quality the player may use. Pro/Premium. */
  maxQuality?: LividQuality;
  /** Quality the player starts at. Pro/Premium. */
  initialQuality?: LividQuality;
  /** Fixed quality for the player. Pro/Premium. */
  quality?: LividQuality;
}

/** Prop name to the query parameter Livid expects. `t` is not here: it goes in the URL hash. */
export const PARAM_NAMES = {
  airplay: 'airplay',
  autoplay: 'autoplay',
  background: 'background',
  cc: 'cc',
  chromecast: 'chromecast',
  color: 'color',
  colors: 'colors',
  controls: 'controls',
  customLogo: 'custom_logo',
  dnt: 'dnt',
  fullscreen: 'fullscreen',
  keyboard: 'keyboard',
  lividLogo: 'livid_logo',
  loop: 'loop',
  muted: 'muted',
  pip: 'pip',
  playButtonPosition: 'play_button_position',
  playsinline: 'playsinline',
  preload: 'preload',
  progressBar: 'progress_bar',
  qualitySelector: 'quality_selector',
  share: 'share',
  speed: 'speed',
  timeDisplay: 'time_display',
  title: 'title',
  transparent: 'transparent',
  volume: 'volume',
  minQuality: 'min_quality',
  maxQuality: 'max_quality',
  initialQuality: 'initial_quality',
  quality: 'quality',
} as const satisfies Record<Exclude<keyof LividParams, 't'>, string>;
