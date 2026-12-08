import type { CSSProperties } from 'react';
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import type { StackItem } from '@/types/stack.types';
import type { Bug } from '../engine/game.types';
import { STACK_SPRITES } from './stackSprites';

interface StackBugProps {
  item: StackItem;
  /** Spawn state; after that the game loop moves the element. */
  bug: Bug;
  bugRef: (el: HTMLDivElement | null) => void;
}

/** Label is CSS content so axe doesn't count it as button text; the game loop moves it. */
export const StackBug = ({ item, bug, bugRef }: StackBugProps) => {
  const mask = `url(${STACK_SPRITES[item.sprite]}) center / contain no-repeat`;

  return (
    <div
      ref={bugRef}
      aria-hidden="true"
      className="absolute size-9 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200 data-dead:opacity-0"
      style={{ '--bug': item.color, left: `${bug.x}%`, top: `${bug.y}%` } as CSSProperties}
    >
      <div
        className="si-bug-body absolute inset-0 rotate-180 bg-(--bug)"
        style={{ mask, WebkitMask: mask, filter: STACK_INVADERS.bugFilter }}
      />
      <span
        data-label={item.label}
        className="absolute top-[53%] left-1/2 -translate-1/2 rounded-md border border-(--bug) bg-black/80 px-0.5 text-[7.5px] whitespace-nowrap text-white before:content-[attr(data-label)]"
      />
      <span className="absolute -bottom-2 left-1/2 flex -translate-x-1/2 gap-0.5">
        {Array.from({ length: bug.maxHp }, (_, index) => (
          <i key={index} data-pip="" className="h-0.5 w-1.5 bg-(--bug) data-off:bg-neutral-700" />
        ))}
      </span>
    </div>
  );
};
