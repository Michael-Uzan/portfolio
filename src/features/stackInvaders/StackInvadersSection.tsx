import { useRef } from 'react';
import { SectionShell } from '@/components/SectionShell';
import { SECTION_SHELLS } from '@/config/sectionShell.config';
import { stack } from '@/content/stack';
import { COARSE_POINTER_QUERY } from '@/config/breakpoints.config';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/utils';
import { GameArena } from './arena/GameArena';
import { ShootHint } from './arena/ShootHint';
import { SideStreams } from './arena/SideStreams';
import { GAME_STATUS } from './engine/game.consts';
import { HullBar } from './hud/HullBar';
import { formatScore } from './hud/hud.utils';
import { UnlockedStack } from './hud/UnlockedStack';
import { showsShootHint } from './loop/ui.utils';
import { useStackInvaders } from './loop/useStackInvaders';
import { GameOverlay } from './overlay/GameOverlay';
import { SHOOT_HINT_LABEL } from './overlay/overlay.consts';
import { StackSummary } from './overlay/StackSummary';
import { PANEL_FRAME } from './stackInvaders.styles';
import './stackInvaders.css';

export const StackInvadersSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const coarse = useMediaQuery(COARSE_POINTER_QUERY);
  const game = useStackInvaders(sectionRef);
  const { ui } = game;
  const pointer = coarse ? 'coarse' : 'fine';

  return (
    <SectionShell
      config={SECTION_SHELLS.stackInvaders}
      sectionRef={sectionRef}
      fadeRefs={[contentRef]}
      className="flex h-svh min-h-[36rem] flex-col items-center px-4 pt-4 pb-3"
    >
      {!reducedMotion ? <SideStreams side="left" /> : null}
      {!reducedMotion ? <SideStreams side="right" /> : null}
      <div ref={contentRef} className="flex min-h-0 w-full flex-1 flex-col items-center">
        {reducedMotion ? (
          <div className="mt-6 flex flex-col items-center gap-4">
            <p className="text-sm text-neutral-300">Motion is off. Here&apos;s the stack.</p>
            <StackSummary items={stack} />
          </div>
        ) : (
          <div className="flex w-full max-w-2xl flex-1 flex-col gap-2 px-6 md:max-w-3xl md:justify-center md:px-16">
            <div className="flex justify-between pt-1 text-xs">
              <span className="text-matrix" aria-live="polite">
                SCORE {formatScore(ui.score)}
              </span>
              <HullBar hull={ui.hull} />
            </div>
            <div className={cn('relative min-h-0 flex-1 md:max-h-[38rem]', PANEL_FRAME)}>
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
              {showsShootHint(ui) ? (
                <ShootHint
                  label={ui.status === GAME_STATUS.playing ? SHOOT_HINT_LABEL[pointer] : null}
                />
              ) : null}
            </div>
            <UnlockedStack unlocked={ui.unlocked} total={stack.length} endRef={game.listEndRef} />
          </div>
        )}
      </div>
    </SectionShell>
  );
};
