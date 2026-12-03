import { STACK_INVADERS } from '@/config/stackInvaders.config';
import { cn } from '@/lib/utils';
import { HULL_LEVEL_CLASS } from './hud.consts';
import { hullLevel } from './hud.utils';

interface HullBarProps {
  hull: number;
}

export const HullBar = ({ hull }: HullBarProps) => {
  const level = hullLevel(hull);

  return (
    <span className="flex items-center gap-2 text-xs text-matrix-muted">
      HULL
      <span
        role="meter"
        aria-label="Hull"
        aria-valuemin={0}
        aria-valuemax={STACK_INVADERS.hullMax}
        aria-valuenow={hull}
        data-level={level}
        className="h-2 w-20 border border-matrix-line bg-matrix-void md:w-30"
      >
        <i
          className={cn(
            'block h-full transition-[width,background-color] duration-300',
            HULL_LEVEL_CLASS[level],
          )}
          style={{ width: `${(hull / STACK_INVADERS.hullMax) * 100}%` }}
        />
      </span>
      <span>{hull}%</span>
    </span>
  );
};
