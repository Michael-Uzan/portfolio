import type { RefObject } from 'react';
import type { JourneyRoute } from '../route/route.types';
import type { TitleBand } from './journeyScroll.types';

export interface TunnelTitleStage {
  element: HTMLElement;
  /** Whole heading (eyebrow + title); the band's top, so the rabbit hides under the eyebrow too. */
  header: HTMLElement;
  letters: HTMLElement[];
  text: string;
  band: TitleBand;
}

/** DOM the scroll frame writes to. */
export interface JourneyStage {
  scene: HTMLElement;
  rabbit: HTMLElement;
  seamRabbit: HTMLElement | null;
  binaries: SVGTextElement[];
  dashes: SVGLineElement[];
  title: TunnelTitleStage | null;
}

/** What the last frame wrote, so the next one only touches what changed. */
export interface FrameState {
  active: number;
  exitReached: boolean;
  /** -1 = unknown, so the first frame writes every segment. */
  digits: number[];
  tunnelOn: boolean;
}

export interface FrameCallbacks {
  onActiveChange: (index: number) => void;
  onExitReachedChange: (exitReached: boolean) => void;
}

export interface JourneyScrollOptions extends FrameCallbacks {
  sceneRef: RefObject<HTMLDivElement | null>;
  rabbitRef: RefObject<HTMLDivElement | null>;
  titleLettersRef: RefObject<HTMLSpanElement | null>;
  route: JourneyRoute;
  enabled: boolean;
}
