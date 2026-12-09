import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { ProjectShot } from '../projects.types';

interface ShotTileProps {
  shot: ProjectShot;
  selected: boolean;
  onShow: (shot: ProjectShot) => void;
}

/** A screenshot with its caption; a click shows it in the hero media. */
export const ShotTile = ({ shot, selected, onShow }: ShotTileProps) => {
  return (
    <Button
      variant="ghost"
      size="none"
      aria-pressed={selected}
      className="group block h-full w-full rounded-none p-0 text-left font-normal whitespace-normal hover:bg-transparent dark:hover:bg-transparent"
      onClick={() => {
        onShow(shot);
      }}
    >
      <img
        src={shot.image}
        alt=""
        loading="lazy"
        className={cn(
          'aspect-[16/10] w-full rounded border object-cover transition-colors',
          selected ? 'border-matrix' : 'border-transparent group-hover:border-matrix/60',
        )}
      />
      <span
        className={cn(
          'mt-2 block text-sm leading-snug',
          selected ? 'text-matrix' : 'text-white/65 group-hover:text-white/90',
        )}
      >
        {shot.caption}
      </span>
    </Button>
  );
};
