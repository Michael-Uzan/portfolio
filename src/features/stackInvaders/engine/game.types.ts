import type { StackCategory, StackItem } from '@/types/stack.types';
import type { GAME_EVENT, GAME_STATUS } from './game.consts';

export type GameStatus = (typeof GAME_STATUS)[keyof typeof GAME_STATUS];

export interface Point {
  x: number;
  y: number;
}

export interface ArenaSize {
  width: number;
  height: number;
}

export interface Bug extends Point {
  /** The tech name; unique, so it doubles as the id. */
  id: string;
  name: string;
  /** Fall speed, %/s. */
  speed: number;
  hp: number;
  maxHp: number;
  alive: boolean;
}

/** Where one bug starts: across the arena (0–1), its wave (sets speed) and its row. */
export interface SpawnSlot {
  column: number;
  wave: number;
  rowYPct: number;
}

export interface Laser extends Point {
  id: number;
  /** Velocity in %/s on each axis. */
  vx: number;
  vy: number;
  angleDeg: number;
}

export interface GameState {
  status: GameStatus;
  bugs: readonly Bug[];
  lasers: readonly Laser[];
  score: number;
  hull: number;
  nextLaserId: number;
  lastShotMs: number;
}

export type GameEvent =
  | { type: typeof GAME_EVENT.hit; bugId: string; hp: number }
  | { type: typeof GAME_EVENT.kill; bugId: string; name: string; points: number }
  | { type: typeof GAME_EVENT.shipHit; bugId: string }
  | { type: typeof GAME_EVENT.failed }
  | { type: typeof GAME_EVENT.won };

export interface StepResult {
  state: GameState;
  events: GameEvent[];
}

export interface StackGroup {
  category: StackCategory;
  items: readonly StackItem[];
}
