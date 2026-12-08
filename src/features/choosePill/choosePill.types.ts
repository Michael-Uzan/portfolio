import type { MAIL_PRESET, PILL, PILL_STATUS, SHARE_RESULT } from './choosePill.consts';

export type Pill = (typeof PILL)[keyof typeof PILL];
export type MailPreset = (typeof MAIL_PRESET)[keyof typeof MAIL_PRESET];
export type ShareResult = (typeof SHARE_RESULT)[keyof typeof SHARE_RESULT];
export type PillStatus = (typeof PILL_STATUS)[keyof typeof PILL_STATUS];

export interface ShareInput {
  title: string;
  text: string;
  url: string;
}

/** Where the panel sits on screen (px from the top of the viewport). */
export interface PanelBox {
  top: number;
  bottom: number;
}

/** One glyph of the click burst: where it flies (px from the pill centre), how far it then falls. */
export interface BurstParticle {
  glyph: string;
  dx: number;
  dy: number;
  fall: number;
  spin: number;
}

/** Everything one burst draws: its glyphs and its arcs (SVG points). */
export interface BurstPlan {
  particles: BurstParticle[];
  arcs: string[];
}

/** The pill that was just picked; a new `id` replays the burst. */
export interface BurstShot {
  pill: Pill;
  id: number;
}
