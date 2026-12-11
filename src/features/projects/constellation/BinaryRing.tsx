import { useId, type CSSProperties } from 'react';
import { BINARY, BINARY_STYLE } from '@/config/binary.config';
import { HUB } from '@/config/projects.config';
import { cn } from '@/lib/utils';
import { binaryDigits } from '@/utils/binary.utils';
import { MOTION_CLASS } from '../projects.consts';

interface BinaryRingProps {
  diameter: number;
  spinning: boolean;
}

/** A ring of `1010` glyphs around the hub's edge. */
export const BinaryRing = ({ diameter, spinning }: BinaryRingProps) => {
  const pathId = useId();
  const radius = diameter * HUB.ringRadiusRatio;
  const circumference = 2 * Math.PI * radius;
  const digits = binaryDigits(Math.floor(circumference / BINARY.charPx));

  return (
    <svg
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 overflow-visible',
        spinning ? MOTION_CLASS.ringSpin : null,
      )}
      style={{ '--ring-spin-s': `${HUB.ringSpinS}s` } as CSSProperties}
      viewBox={`${-diameter / 2} ${-diameter / 2} ${diameter} ${diameter}`}
      data-ring
    >
      <path
        id={pathId}
        fill="none"
        d={`M0,${-radius} A${radius},${radius} 0 1 1 0,${radius} A${radius},${radius} 0 1 1 0,${-radius}`}
      />
      <text className="fill-matrix/70 font-terminal" style={BINARY_STYLE}>
        <textPath href={`#${pathId}`} textLength={circumference}>
          {digits}
        </textPath>
      </text>
    </svg>
  );
};
