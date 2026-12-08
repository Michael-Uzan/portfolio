import { useCountUp } from './useCountUp';

interface CountUpProps {
  target: number;
  play: boolean;
}

/** A percentage that counts up; screen readers get the final number. */
export const CountUp = ({ target, play }: CountUpProps) => {
  const count = useCountUp(target, play);

  return (
    <span className="inline-block tabular-nums">
      <span className="sr-only">{target}%</span>
      <span aria-hidden="true">{count}%</span>
    </span>
  );
};
