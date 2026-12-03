import { STACK_INVADERS } from '@/config/stackInvaders.config';

interface DripColumnProps {
  text: string;
  index: number;
  color: string;
}

export const DripColumn = ({ text, index, color }: DripColumnProps) => {
  return (
    <span
      className="si-drip w-2.5 text-center text-[11px] leading-[11px] break-all"
      style={{
        animationDelay: `${index * STACK_INVADERS.burstStaggerMs}ms`,
        textShadow: `0 0 6px ${color}`,
      }}
    >
      {text}
    </span>
  );
};
