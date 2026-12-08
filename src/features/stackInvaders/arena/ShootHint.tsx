import { TapPointer } from '@/components/TapPointer';
import { SHOOT_ZONE_AREA, SHOOT_ZONE_EDGE } from '@/config/stackInvaders.config';

interface ShootHintProps {
  /** Null on the start screen, where the overlay text already says what to do. */
  label: string | null;
}

/** Green firing cone and tapping finger over the arena. Never takes a press. */
export const ShootHint = ({ label }: ShootHintProps) => {
  return (
    <div
      aria-hidden="true"
      data-shoot-hint=""
      className="pointer-events-none absolute inset-0 z-10"
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <polygon points={SHOOT_ZONE_AREA} className="fill-matrix/10" />
        <polyline
          points={SHOOT_ZONE_EDGE}
          vectorEffect="non-scaling-stroke"
          strokeDasharray="6 6"
          className="fill-none stroke-matrix/70 stroke-2"
        />
      </svg>
      <div className="absolute top-[69%] left-1/2 size-16 -translate-1/2">
        <TapPointer />
        {label ? (
          <span className="absolute top-full left-1/2 -translate-x-1/2 font-terminal text-lg leading-none whitespace-nowrap text-matrix">
            {label}
          </span>
        ) : null}
      </div>
    </div>
  );
};
