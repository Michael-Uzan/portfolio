import { EYEBROW_RABBIT } from '@/consts/rabbit.consts';
import type { EyebrowRabbit } from '@/types/rabbit.types';
import { EyebrowHop } from './EyebrowHop';
import { EyebrowPeek } from './EyebrowPeek';
import { EyebrowTrail } from './EyebrowTrail';

interface EyebrowRabbitIconProps {
  kind: EyebrowRabbit;
}

export const EyebrowRabbitIcon = ({ kind }: EyebrowRabbitIconProps) => {
  if (kind === EYEBROW_RABBIT.peek) {
    return <EyebrowPeek />;
  }

  if (kind === EYEBROW_RABBIT.trail) {
    return <EyebrowTrail />;
  }

  return <EyebrowHop />;
};
