import type { ComponentType } from 'react';
import { EYEBROW_RABBIT } from '@/consts/rabbit.consts';
import type { EyebrowRabbit } from '@/types/rabbit.types';
import { EyebrowChoose } from './EyebrowChoose';
import { EyebrowDecode } from './EyebrowDecode';
import { EyebrowHop } from './EyebrowHop';
import { EyebrowPeek } from './EyebrowPeek';
import { EyebrowTrail } from './EyebrowTrail';
import { EyebrowZap } from './EyebrowZap';

interface EyebrowRabbitIconProps {
  kind: EyebrowRabbit;
}

export const EyebrowRabbitIcon = ({ kind }: EyebrowRabbitIconProps) => {
  const rabbits: Record<EyebrowRabbit, ComponentType> = {
    [EYEBROW_RABBIT.peek]: EyebrowPeek,
    [EYEBROW_RABBIT.hop]: EyebrowHop,
    [EYEBROW_RABBIT.trail]: EyebrowTrail,
    [EYEBROW_RABBIT.decode]: EyebrowDecode,
    [EYEBROW_RABBIT.zap]: EyebrowZap,
    [EYEBROW_RABBIT.choose]: EyebrowChoose,
  };
  const Rabbit = rabbits[kind];

  return <Rabbit />;
};
