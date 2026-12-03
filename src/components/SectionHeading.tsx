import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  id: string;
  eyebrow: string;
  title: string;
  className?: string;
}

/** Dim `// eyebrow` line over a glowing terminal title, shared by the game-style sections. */
export const SectionHeading = ({ id, eyebrow, title, className }: SectionHeadingProps) => {
  return (
    <header className={cn('flex flex-col items-center', className)}>
      <p className="text-[11px] tracking-[0.3em] text-[#00ff41]/80">{eyebrow}</p>
      <h2
        id={id}
        className="font-terminal text-center text-xl tracking-wider text-[#00ff41] [text-shadow:0_0_10px_#00ff41] md:text-3xl"
      >
        {title}
      </h2>
    </header>
  );
};
