import { decimalsOf, formatCount } from './countUp.utils';
import { useCountUp } from './useCountUp';

interface CountUpProps {
  target: number;
  play: boolean;
  prefix?: string;
  suffix?: string;
}

/** A number that counts up; screen readers get the final value. */
export const CountUp = ({ target, play, prefix = '', suffix = '' }: CountUpProps) => {
  const count = useCountUp(target, play);
  const decimals = decimalsOf(target);

  return (
    <span className="inline-block tabular-nums">
      <span className="sr-only">{`${prefix}${formatCount(target, decimals)}${suffix}`}</span>
      <span aria-hidden="true" data-testid="count-up-visible">
        {`${prefix}${formatCount(count, decimals)}${suffix}`}
      </span>
    </span>
  );
};
