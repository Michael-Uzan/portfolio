import { Rabbit } from 'lucide-react';
import type { Ref } from 'react';
import { RABBIT_SIZE_PX } from '@/config/journey.config';
import type { JourneyGeometry } from './journeyLayout.types';

interface JourneyPathProps {
  geometry: JourneyGeometry;
  /** The solid line GSAP draws; the dashed line underneath shows the route ahead. */
  drawnPathRef: Ref<SVGPathElement>;
  /** Hidden until the timeline starts moving it, so it never shows without animation. */
  rabbitRef: Ref<SVGGElement>;
}

export const JourneyPath = ({ geometry, drawnPathRef, rabbitRef }: JourneyPathProps) => {
  const { d, width, height } = geometry;

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-visible"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
    >
      <path d={d} className="stroke-white/30" strokeWidth={1.5} strokeDasharray="6 10" />
      <path
        ref={drawnPathRef}
        d={d}
        className="stroke-lime-200"
        strokeWidth={2}
        strokeLinecap="round"
      />
      <g ref={rabbitRef} opacity={0}>
        <Rabbit
          x={-RABBIT_SIZE_PX / 2}
          y={-RABBIT_SIZE_PX / 2}
          width={RABBIT_SIZE_PX}
          height={RABBIT_SIZE_PX}
          className="text-white drop-shadow-[0_0_8px_rgb(255_255_255/0.9)]"
        />
      </g>
    </svg>
  );
};
