import { Button } from '@/components/ui/button';
import { STACK_INVADERS } from '@/config/stackInvaders.config';
import { stack } from '@/content/stack';
import type { Bug } from '../engine/game.types';
import type { Game } from '../loop/useStackInvaders.types';
import { HovercraftShip } from './HovercraftShip';
import { KillBurst } from './KillBurst';
import { Laser } from './Laser';
import { StackBug } from './StackBug';

interface GameArenaProps extends Pick<
  Game,
  'bugs' | 'bursts' | 'arenaRef' | 'listEndRef' | 'bugRef' | 'laserRef' | 'fire' | 'removeBurst'
> {
  round: number;
  playing: boolean;
}

/** The whole arena is one button: click/tap fires toward the point, Enter/Space fires straight up. */
export const GameArena = ({
  bugs,
  bursts,
  arenaRef,
  listEndRef,
  bugRef,
  laserRef,
  fire,
  removeBurst,
  round,
  playing,
}: GameArenaProps) => {
  const itemOf = (bug: Bug) => stack.find((item) => item.name === bug.name);

  return (
    <Button
      ref={arenaRef}
      type="button"
      variant="ghost"
      size="none"
      aria-label="Game arena: click or press Enter to fire"
      disabled={!playing}
      onClick={fire}
      className="relative block size-full cursor-crosshair touch-manipulation overflow-hidden rounded-none border border-matrix-line p-0 hover:bg-transparent dark:hover:bg-transparent disabled:opacity-100"
    >
      {bugs.map((bug) => {
        const item = itemOf(bug);

        return item ? (
          <StackBug
            key={`${round}:${bug.id}`}
            item={item}
            maxHp={bug.maxHp}
            bugRef={bugRef(bug.id)}
          />
        ) : null;
      })}
      {Array.from({ length: STACK_INVADERS.maxLasers }, (_, index) => (
        <Laser key={index} laserRef={laserRef(index)} />
      ))}
      {bursts.map((burst) => (
        <KillBurst key={burst.id} burst={burst} targetRef={listEndRef} onDone={removeBurst} />
      ))}
      <div className="absolute bottom-1 left-1/2 w-11 -translate-x-1/2 md:w-14">
        <HovercraftShip />
      </div>
    </Button>
  );
};
