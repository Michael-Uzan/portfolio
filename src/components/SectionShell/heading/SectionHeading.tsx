import { cn } from '@/lib/utils';
import type { EyebrowRabbit } from '@/types/rabbit.types';
import { EyebrowRabbitIcon } from './EyebrowRabbitIcon';
import './eyebrowRabbit.css';

interface SectionHeadingProps {
  id: string;
  eyebrow: string;
  title: string;
  rabbit?: EyebrowRabbit;
  className?: string;
}

/** Dim `// eyebrow` line (with an optional tiny rabbit) over a glowing terminal title. */
export const SectionHeading = ({ id, eyebrow, title, rabbit, className }: SectionHeadingProps) => {
  return (
    <header className={cn('flex flex-col items-center', className)}>
      <p className="relative inline-flex items-center gap-1.5 text-[11px] tracking-[0.3em] text-[#00ff41]/80">
        <span>{eyebrow}</span>
        {rabbit ? <EyebrowRabbitIcon kind={rabbit} /> : null}
      </p>
      <h2
        id={id}
        className="font-terminal text-center text-xl tracking-wider text-[#00ff41] [text-shadow:0_0_10px_#00ff41] md:text-3xl"
      >
        {title}
      </h2>
    </header>
  );
};
