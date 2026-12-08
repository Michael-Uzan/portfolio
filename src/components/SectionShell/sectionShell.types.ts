import type { ScrollFadeConfig } from '@/hooks/useScrollFade.types';
import type { EyebrowRabbit, HeadingPlacement, RainRabbitMode } from '@/types/rabbit.types';

export interface SectionHeadingContent {
  id: string;
  eyebrow: string;
  title: string;
}

/** CSS colours of a title cut in two at its middle (left half, right half). */
export interface TitleSplit {
  left: string;
  right: string;
}

/** Everything a content section shares: one entry per section in `SECTION_SHELLS`. */
export interface SectionShellConfig {
  sectionId: string;
  heading: SectionHeadingContent;
  headingPlacement: HeadingPlacement;
  /** Omit when the section's real rabbit sits next to the heading (Journey). */
  eyebrowRabbit?: EyebrowRabbit;
  rainRabbit: RainRabbitMode;
  fade: ScrollFadeConfig;
  /** Colours the two halves of the title and eyebrow instead of matrix green. */
  titleSplit?: TitleSplit;
}
