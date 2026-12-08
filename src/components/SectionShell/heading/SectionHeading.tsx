import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type { EyebrowRabbit } from '@/types/rabbit.types';
import type { TitleSplit } from '../sectionShell.types';
import { EyebrowRabbitIcon } from './EyebrowRabbitIcon';
import './eyebrowRabbit.css';
import { SplitText } from './SplitText';

interface SectionHeadingProps {
  id: string;
  eyebrow: string;
  title: string;
  /** Replaces the plain title text, e.g. Journey's tunnel letters. Keep `title` for the id/label. */
  titleContent?: ReactNode;
  rabbit?: EyebrowRabbit;
  titleSplit?: TitleSplit;
  className?: string;
}

/** Dim `// eyebrow` line (with an optional tiny rabbit) over a glowing terminal title. */
export const SectionHeading = ({
  id,
  eyebrow,
  title,
  titleContent,
  rabbit,
  titleSplit,
  className,
}: SectionHeadingProps) => {
  return (
    <header className={cn('flex flex-col items-center', className)}>
      <p className="relative inline-flex items-center gap-1.5 text-[11px] tracking-[0.3em] text-matrix/80">
        {titleSplit ? <SplitText text={eyebrow} split={titleSplit} /> : <span>{eyebrow}</span>}
        {rabbit ? <EyebrowRabbitIcon kind={rabbit} /> : null}
      </p>
      <h2
        id={id}
        className="font-terminal text-center text-xl tracking-wider text-matrix [text-shadow:0_0_10px_#4ade80] md:text-3xl"
      >
        {titleSplit ? <SplitText text={title} split={titleSplit} glow /> : (titleContent ?? title)}
      </h2>
    </header>
  );
};
