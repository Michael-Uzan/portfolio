import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { MATRIX_RAIN } from '@/config/matrixRain.config';
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import { randomGlyph } from '@/utils/random.utils';
import type { Burst } from './arena.types';
import { DripColumn } from './DripColumn';

interface KillBurstProps {
  burst: Burst;
  targetRef: RefObject<HTMLSpanElement | null>;
  onDone: (id: string) => void;
}

/** Katakana drip + a name pill flying to the list; the pill is portalled so the shaking arena can't offset it. */
export const KillBurst = ({ burst, targetRef, onDone }: KillBurstProps) => {
  const [columns] = useState(() => {
    const glyphs = Array.from(MATRIX_RAIN.glyphs);

    return Array.from({ length: STACK_INVADERS.burstColumns }, () =>
      Array.from({ length: STACK_INVADERS.burstGlyphs }, () => randomGlyph(glyphs)).join(''),
    );
  });
  const [pill, setPill] = useState(burst.from);
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onDoneRef.current = onDone;
  });

  useLayoutEffect(() => {
    const target = targetRef.current?.getBoundingClientRect();
    if (!target) {
      return undefined;
    }
    const id = requestAnimationFrame(() => {
      setPill({ left: target.left, top: target.top });
    });

    return () => {
      cancelAnimationFrame(id);
    };
  }, [targetRef]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      onDoneRef.current(burst.id);
    }, STACK_INVADERS.burstMs);

    return () => {
      window.clearTimeout(id);
    };
  }, [burst.id]);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute flex -translate-1/2 gap-0.5"
        style={{ left: `${burst.x}%`, top: `${burst.y}%`, color: burst.color }}
      >
        {columns.map((text, index) => (
          <DripColumn key={index} text={text} index={index} color={burst.color} />
        ))}
      </div>
      {pill &&
        createPortal(
          <div
            aria-hidden="true"
            className="pointer-events-none fixed z-50 rounded-lg px-1.5 text-xs text-black transition-[left,top] ease-[cubic-bezier(.5,0,.2,1)]"
            style={{
              left: pill.left,
              top: pill.top,
              transitionDuration: `${STACK_INVADERS.pillFlightMs}ms`,
              background: burst.color,
              boxShadow: `0 0 10px ${burst.color}`,
            }}
          >
            {burst.name}
          </div>,
          document.body,
        )}
    </>
  );
};
