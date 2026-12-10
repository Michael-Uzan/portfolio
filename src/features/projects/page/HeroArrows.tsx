import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PAGE_TEXT, SHOT_STEP } from '../projects.consts';
import type { ShotStep } from '../projects.types';
import { HERO_ARROW } from './page.styles';

interface HeroArrowsProps {
  onStep: (step: ShotStep) => void;
}

/** Previous and next buttons at mid-height on the hero's sides, clear of a video's control bar. */
export const HeroArrows = ({ onStep }: HeroArrowsProps) => {
  return (
    <>
      <Button
        variant="ghost"
        size="none"
        aria-label={PAGE_TEXT.prevShot}
        className={`${HERO_ARROW} left-3`}
        onClick={() => {
          onStep(SHOT_STEP.prev);
        }}
      >
        <ChevronLeft aria-hidden="true" className="size-6" />
      </Button>
      <Button
        variant="ghost"
        size="none"
        aria-label={PAGE_TEXT.nextShot}
        className={`${HERO_ARROW} right-3`}
        onClick={() => {
          onStep(SHOT_STEP.next);
        }}
      >
        <ChevronRight aria-hidden="true" className="size-6" />
      </Button>
    </>
  );
};
