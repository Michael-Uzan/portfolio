import { PROJECT_ERA } from '@/consts/projects.consts';
import { cn } from '@/lib/utils';
import type { Project } from '@/types/projects.types';
import { CARD_TEXT } from './projects.consts';
import { CHIP, CHIP_TONE } from './projects.styles';

interface ProjectChipsProps {
  project: Project;
  /** Extra plain chips after the era (the page adds kind, and Team for team projects). */
  extra?: readonly string[];
}

/** Year, then `✦ Built with AI` (filled green) or `⌨ Typed by hand` (grey). */
export const ProjectChips = ({ project, extra = [] }: ProjectChipsProps) => {
  const ai = project.era === PROJECT_ERA.ai;

  return (
    <ul className="flex flex-wrap gap-1.5">
      <li className={cn(CHIP, CHIP_TONE.plain)}>{project.year}</li>
      <li className={cn(CHIP, ai ? CHIP_TONE.ai : CHIP_TONE.hand)}>
        {ai ? CARD_TEXT.chipAi : CARD_TEXT.chipHand}
      </li>
      {extra.map((label) => (
        <li key={label} className={cn(CHIP, CHIP_TONE.plain)}>
          {label}
        </li>
      ))}
    </ul>
  );
};
