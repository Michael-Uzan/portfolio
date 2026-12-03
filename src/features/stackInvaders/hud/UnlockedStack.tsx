import type { CSSProperties, Ref } from 'react';
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import { cn } from '@/lib/utils';
import { unlockedBoxRem } from './hud.utils';
import { categoryColor, techSlug } from '../stack.utils';
import { PANEL_FRAME } from '../stackInvaders.styles';

interface UnlockedStackProps {
  unlocked: readonly string[];
  total: number;
  /** Where the next flying name pill lands: the start of the list, where the newest tag appears. */
  endRef: Ref<HTMLSpanElement>;
}

/** Fixed-height box (2 rows on phones, 3 on desktop) that wraps, newest first; older tags drop off the end. */
export const UnlockedStack = ({ unlocked, total, endRef }: UnlockedStackProps) => {
  const { mobile, desktop } = STACK_INVADERS.unlockedRows;
  const boxHeights = {
    '--tags-h': `${unlockedBoxRem(mobile)}rem`,
    '--tags-h-md': `${unlockedBoxRem(desktop)}rem`,
  } as CSSProperties;
  const newestFirst = [...unlocked].reverse();

  return (
    <div
      className={cn('font-terminal w-full bg-[#020402] px-2.5 py-2 text-[#00ff41]', PANEL_FRAME)}
    >
      <p className="flex justify-between text-base">
        <span>
          <span className="text-[#8a9]">$</span> stack --unlocked{' '}
          <span aria-hidden="true" className="terminal-cursor">
            ▌
          </span>
        </span>
        <span className="text-[#8a9]">
          {unlocked.length}/{total}
        </span>
      </p>
      <ul
        aria-live="polite"
        aria-label="Unlocked stack"
        style={boxHeights}
        className="mt-1 flex h-(--tags-h) flex-wrap content-start gap-1.5 overflow-hidden pb-1 md:h-(--tags-h-md)"
      >
        <li aria-hidden="true" className="shrink-0">
          <span ref={endRef} className="block w-px" />
        </li>
        {newestFirst.map((name, index) => {
          const color = categoryColor(name);
          const newest = index === 0;

          return (
            <li
              key={name}
              data-new={newest ? '' : undefined}
              className="shrink-0 border px-2 text-lg leading-tight"
              style={{
                borderColor: color,
                color: newest ? '#000' : color,
                background: newest ? color : undefined,
              }}
            >
              {techSlug(name)}
            </li>
          );
        })}
      </ul>
    </div>
  );
};
