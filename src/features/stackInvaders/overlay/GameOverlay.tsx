import type { MouseEvent } from 'react';
import { GAME_STATUS } from '../engine/game.consts';
import type { GameStatus } from '../engine/game.types';
import { GameResult } from './GameResult';
import { StartOverlay } from './StartOverlay';

interface GameOverlayProps {
  status: GameStatus;
  score: number;
  unlockedCount: number;
  total: number;
  /** Touch device: say "tap" instead of "click". */
  coarse: boolean;
  onStart: (event: MouseEvent<HTMLButtonElement>) => void;
  onRestart: () => void;
}

export const GameOverlay = ({
  status,
  score,
  unlockedCount,
  total,
  coarse,
  onStart,
  onRestart,
}: GameOverlayProps) => {
  if (status === GAME_STATUS.playing) {
    return null;
  }

  if (status === GAME_STATUS.ready || status === GAME_STATUS.paused) {
    return <StartOverlay ready={status === GAME_STATUS.ready} coarse={coarse} onStart={onStart} />;
  }

  return (
    <GameResult
      failed={status === GAME_STATUS.failed}
      score={score}
      unlockedCount={unlockedCount}
      total={total}
      onRestart={onRestart}
    />
  );
};
