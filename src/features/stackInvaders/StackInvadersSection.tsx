import { useRef } from 'react';
import { SECTION_IDS } from '@/consts/sections.consts';
import { stack } from '@/content/stack';
import { COARSE_POINTER_QUERY } from '@/config/breakpoints.config';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { GameArena } from './arena/GameArena';
import { SideStreams } from './arena/SideStreams';
import { GAME_STATUS } from './engine/game.consts';
import { HullBar } from './hud/HullBar';
import { formatScore } from './hud/hud.utils';
import { UnlockedStack } from './hud/UnlockedStack';
import { useStackInvaders } from './loop/useStackInvaders';
import { GameOverlay } from './overlay/GameOverlay';
import { StackSummary } from './overlay/StackSummary';
import './stackInvaders.css';

export const StackInvadersSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const coarse = useMediaQuery(COARSE_POINTER_QUERY);
  const game = useStackInvaders(sectionRef);
  const { ui } = game;

  return (
    <section
      ref={sectionRef}
      id={SECTION_IDS.stackInvaders}
      aria-labelledby="stack-invaders-title"
      className="relative flex h-svh min-h-[36rem] flex-col items-center overflow-hidden px-4 pt-4 pb-3"
    >
      {!reducedMotion && <SideStreams side="left" />}
      {!reducedMotion && <SideStreams side="right" />}
      <p className="text-[11px] tracking-[0.3em] text-[#00ff41]/80">// stack invaders</p>
      <h2
        id="stack-invaders-title"
        className="font-terminal text-center text-xl tracking-wider text-[#00ff41] [text-shadow:0_0_10px_#00ff41] md:text-3xl"
      >
        EXTERMINATE THE STACK BUGS
      </h2>
      {reducedMotion ? (
        <div className="mt-6 flex flex-col items-center gap-4">
          <p className="text-sm text-neutral-300">Motion is off. Here&apos;s the stack.</p>
          <StackSummary items={stack} />
        </div>
      ) : (
        <div className="flex w-full max-w-2xl flex-1 flex-col gap-2 px-6 md:max-w-3xl md:justify-center md:px-16">
          <div className="flex justify-between pt-1 text-xs">
            <span className="text-[#00ff41]" aria-live="polite">
              SCORE {formatScore(ui.score)}
            </span>
            <HullBar hull={ui.hull} />
          </div>
          <div className="relative min-h-0 flex-1 md:max-h-[38rem]">
            <div
              className={
                ui.status === GAME_STATUS.failed || ui.status === GAME_STATUS.won
                  ? 'size-full blur-sm saturate-50'
                  : 'size-full'
              }
            >
              <GameArena
                bugs={game.bugs}
                bursts={game.bursts}
                arenaRef={game.arenaRef}
                listEndRef={game.listEndRef}
                bugRef={game.bugRef}
                laserRef={game.laserRef}
                fire={game.fire}
                removeBurst={game.removeBurst}
                round={ui.round}
                playing={ui.status === GAME_STATUS.playing}
              />
            </div>
            <GameOverlay
              status={ui.status}
              score={ui.score}
              coarse={coarse}
              unlockedCount={ui.unlocked.length}
              total={stack.length}
              onStart={game.start}
              onRestart={game.restart}
            />
          </div>
          <UnlockedStack unlocked={ui.unlocked} total={stack.length} endRef={game.listEndRef} />
        </div>
      )}
    </section>
  );
};
