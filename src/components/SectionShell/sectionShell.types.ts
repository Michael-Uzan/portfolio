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
  eyebrowRabbit: EyebrowRabbit;
  rainRabbit: RainRabbitMode;
  fade: ScrollFadeConfig;
}
