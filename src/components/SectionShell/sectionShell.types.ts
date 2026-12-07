import type { ScrollFadeConfig } from '@/hooks/useScrollFade.types';
import type { EyebrowRabbit, HeadingPlacement, RainRabbitMode } from '@/types/rabbit.types';

export interface SectionHeadingContent {
  id: string;
  eyebrow: string;
  title: string;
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
}
