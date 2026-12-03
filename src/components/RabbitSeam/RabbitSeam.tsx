import { Rabbit } from 'lucide-react';
import { useRef } from 'react';
import { SEAM_KIND } from '@/consts/rabbit.consts';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import type { SeamKind } from '@/types/rabbit.types';
import { FallingRabbit } from './FallingRabbit';
import { FALLING_RABBIT_STYLE } from './rabbitFall.styles';
import { seamHeight } from './rabbitFall.utils';
import { useRabbitFall } from './useRabbitFall';

interface RabbitSeamProps {
  kind: SeamKind;
}

/** Black gap between two sections where the rabbit falls (or lands). Only rain shows behind it. */
export const RabbitSeam = ({ kind }: RabbitSeamProps) => {
  const seamRef = useRef<HTMLDivElement>(null);
  const rabbitRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const showStill = reducedMotion && kind === SEAM_KIND.land;

  useRabbitFall({ seamRef, rabbitRef, trailRef, kind, enabled: !reducedMotion });

  return (
    <div
      ref={seamRef}
      aria-hidden="true"
      data-seam={kind}
      className="pointer-events-none relative"
      style={{ height: seamHeight(reducedMotion) }}
    >
      {!reducedMotion ? <FallingRabbit rabbitRef={rabbitRef} trailRef={trailRef} /> : null}
      {showStill ? (
        <div data-landed-rabbit className="absolute bottom-0 left-1/2" style={FALLING_RABBIT_STYLE}>
          <Rabbit className="size-full" />
        </div>
      ) : null}
    </div>
  );
};
