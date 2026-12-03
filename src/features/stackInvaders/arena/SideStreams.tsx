import { useState } from 'react';
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import { cn } from '@/lib/utils';
import { buildStreams } from './sideStreams.utils';

interface SideStreamsProps {
  side: 'left' | 'right';
}

export const SideStreams = ({ side }: SideStreamsProps) => {
  const [streams] = useState(() => buildStreams(STACK_INVADERS.streams.perSide, Math.random));

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-y-0 flex w-8 gap-0.5 overflow-hidden md:w-16',
        side === 'left' ? 'left-0' : 'right-0 flex-row-reverse',
      )}
    >
      {streams.map((stream, index) => (
        <div
          key={index}
          data-text={stream.text}
          data-head={stream.head}
          className="si-stream w-3.5 text-center text-[13px] leading-[14px] break-all text-matrix-bright [text-shadow:0_0_6px_var(--color-matrix-bright)] before:content-[attr(data-text)] after:block after:text-white after:content-[attr(data-head)] after:[text-shadow:0_0_10px_#fff]"
          style={{
            animationDuration: `${stream.durationS}s`,
            animationDelay: `-${stream.delayS}s`,
            opacity: stream.opacity,
          }}
        />
      ))}
    </div>
  );
};
