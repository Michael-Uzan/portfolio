import type { CSSProperties } from 'react';
import { DIAGRAM } from '@/config/projects.config';

/** Top-bar links: terminal text that turns green on hover, no ghost-button background. */
export const PAGE_LINK_CLASS =
  'px-2 font-terminal text-lg text-white/80 hover:bg-transparent md:text-xl hover:text-matrix dark:hover:bg-transparent';

/** Filled green call to action, with the `dark:hover:` twin the ghost/default button needs. */
export const PRIMARY_BUTTON = 'bg-matrix text-black hover:bg-matrix/80 dark:hover:bg-matrix/80';

/** The hero's main picture. */
export const HERO_IMAGE_CLASS = 'aspect-[16/10] w-full object-cover';
/** A demo clip keeps its whole frame: wider than 16:10, so it letterboxes. */
export const HERO_VIDEO_CLASS = 'aspect-[16/10] w-full bg-black object-contain';

/** Glass panel in the About-card family. */
export const PAGE_PANEL = 'rounded-xl border border-matrix/20 bg-green-950/25';

/** Section titles: glowing terminal green. */
export const PAGE_HEADING = 'font-terminal text-2xl tracking-wider text-matrix text-glow';

/** Feeds the flow speed to `diagram.css`. */
export const DIAGRAM_STYLE = { '--diagram-flow-s': `${String(DIAGRAM.flowS)}s` } as CSSProperties;

/** A round arrow at mid-height on the hero media; `left-3` / `right-3` place it. */
export const HERO_ARROW =
  'absolute top-1/2 size-10 -translate-y-1/2 rounded-full border border-matrix/50 bg-black/70 text-matrix shadow-[0_0_16px_rgb(0_0_0/0.7)] hover:border-matrix hover:bg-black/90 hover:text-matrix dark:hover:bg-black/90';
