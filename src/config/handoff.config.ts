import { SEAM_KIND } from '@/consts/rabbit.consts';

const LINE_RATIO = 0.5;

/** Where the rabbit sits on screen: the land seam ends and Journey's route starts at this line. */
export const HANDOFF = {
  lineRatio: LINE_RATIO,
  /** The same line in ScrollTrigger's `start`/`end` syntax. */
  line: `${LINE_RATIO * 100}%`,
  seamRabbitSelector: `[data-seam="${SEAM_KIND.land}"] [data-falling-rabbit]`,
} as const;
