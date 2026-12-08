import { ChevronDown, Rabbit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/utils';
import { scrollToSection } from '@/utils/scroll.utils';

interface RabbitCueProps {
  targetId: string;
  className?: string;
}

/** The white "follow" rabbit: scrolls to the next section. */
export const RabbitCue = ({ targetId, className }: RabbitCueProps) => {
  const reducedMotion = usePrefersReducedMotion();

  const handleClick = () => {
    scrollToSection(targetId, reducedMotion);
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="none"
      aria-label="Follow the white rabbit to the next section"
      onClick={handleClick}
      className={cn(
        'flex-col gap-0 rounded-lg px-3 py-1 text-white drop-shadow-[0_0_8px_rgb(255_255_255/0.8)] hover:bg-transparent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white',
        className,
      )}
    >
      <Rabbit aria-hidden="true" className="size-7" />
      <span aria-hidden="true" className="font-terminal text-lg tracking-widest uppercase">
        Follow
      </span>
      <ChevronDown aria-hidden="true" className="size-5 motion-safe:animate-bounce" />
    </Button>
  );
};
