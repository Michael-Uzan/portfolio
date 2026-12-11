import { HANDOFF } from '@/config/handoff.config';
import { BINARY } from '@/config/binary.config';
import { binaryDigits } from '@/utils/binary.utils';
import { FALL } from '@/config/rabbit.config';
import { scrambleAround } from '@/utils/decode.utils';
import type { JourneyRoute, RouteSegment } from '../route/route.types';
import { dashStart } from '../route/route.utils';
import { DOM_STYLE, JOURNEY_SELECTORS, NO_STATION } from './journeyScroll.consts';
import type { RabbitPose, TitleBand } from './journeyScroll.types';
import {
  activeStationAtY,
  digitsAtY,
  rabbitPose,
  reachedExit,
  tunnelLetter,
} from './journeyScroll.utils';
import type {
  FrameCallbacks,
  FrameState,
  JourneyStage,
  TunnelTitleStage,
} from './journeyStage.types';

/** Band in scene px: letters' left/width, heading's top, bottom stretched by the rabbit's height. */
export function measureBand(
  element: HTMLElement,
  header: HTMLElement,
  scene: HTMLElement,
): TitleBand {
  const box = element.getBoundingClientRect();
  const headerBox = header.getBoundingClientRect();
  const origin = scene.getBoundingClientRect();

  return {
    top: headerBox.top - origin.top,
    bottom: box.bottom - origin.top + FALL.sizePx,
    left: box.left - origin.left,
    width: box.width,
  };
}

function tunnelStage(element: HTMLElement | null, scene: HTMLElement): TunnelTitleStage | null {
  if (!element) {
    return null;
  }
  const letters = Array.from(element.children).filter(
    (child): child is HTMLElement => child instanceof HTMLElement,
  );

  const header = element.closest<HTMLElement>('header') ?? element;

  return {
    element,
    header,
    letters,
    text: element.dataset.text ?? '',
    band: measureBand(element, header, scene),
  };
}

export function collectStage(
  scene: HTMLElement,
  rabbit: HTMLElement,
  titleLetters: HTMLElement | null,
): JourneyStage {
  return {
    scene,
    rabbit,
    seamRabbit: document.querySelector<HTMLElement>(HANDOFF.seamRabbitSelector),
    binaries: Array.from(scene.querySelectorAll<SVGTextElement>(JOURNEY_SELECTORS.binary)),
    dashes: Array.from(scene.querySelectorAll<SVGLineElement>(JOURNEY_SELECTORS.dash)),
    title: tunnelStage(titleLetters, scene),
  };
}

export function remeasureTitle(stage: JourneyStage): void {
  if (stage.title) {
    stage.title.band = measureBand(stage.title.element, stage.title.header, stage.scene);
  }
}

/** Puts the real title letters back (cleanup mid-tunnel must not leave it scrambled). */
export function restoreTitle(stage: JourneyStage): void {
  const title = stage.title;
  if (!title) {
    return;
  }
  const chars = Array.from(title.text);
  title.letters.forEach((letter, index) => {
    letter.textContent = chars[index] ?? '';
  });
}

export function createFrame(route: JourneyRoute): FrameState {
  return {
    active: NO_STATION,
    exitReached: false,
    digits: route.segments.map(() => -1),
    tunnelOn: false,
  };
}

/** The seam rabbit hides the moment the route rabbit takes over, and comes back on scroll up. */
export function setSeamRabbitHidden(seamRabbit: HTMLElement | null, hidden: boolean): void {
  if (seamRabbit) {
    seamRabbit.style.visibility = hidden ? DOM_STYLE.visibilityHidden : DOM_STYLE.visibilityReset;
  }
}

function applyRabbit(rabbit: HTMLElement, pose: RabbitPose): void {
  rabbit.style.opacity = String(pose.opacity);
  rabbit.style.transform = `translate(${pose.x}px, ${pose.y}px) scaleX(${pose.facing})`;
}

function applyBinary(
  text: SVGTextElement | undefined,
  dash: SVGLineElement | undefined,
  segment: RouteSegment,
  shown: number,
): void {
  if (!text || !dash) {
    return;
  }
  text.textContent = binaryDigits(shown);
  if (shown > 0) {
    text.setAttribute('textLength', String(shown * BINARY.charPx));
  } else {
    text.removeAttribute('textLength');
  }
  const start = dashStart(segment, shown);
  dash.setAttribute('x1', String(start.x));
  dash.setAttribute('y1', String(start.y));
}

function applyDigits(stage: JourneyStage, route: JourneyRoute, y: number, frame: FrameState): void {
  digitsAtY(route, y).forEach((shown, index) => {
    const segment = route.segments[index];
    if (!segment || frame.digits[index] === shown) {
      return;
    }
    frame.digits[index] = shown;
    applyBinary(stage.binaries[index], stage.dashes[index], segment, shown);
  });
}

function applyTitle(title: TunnelTitleStage | null, pose: RabbitPose, frame: FrameState): void {
  if (!title) {
    return;
  }
  const center = tunnelLetter(title.band, title.letters.length, pose);
  if (center === null && !frame.tunnelOn) {
    return;
  }
  frame.tunnelOn = center !== null;
  const chars = scrambleAround(title.text, center, Math.random);
  title.letters.forEach((letter, index) => {
    const char = chars[index] ?? '';
    if (letter.textContent !== char) {
      letter.textContent = char;
    }
  });
}

function reportStation(
  route: JourneyRoute,
  y: number,
  frame: FrameState,
  callbacks: FrameCallbacks,
): void {
  const active = activeStationAtY(route, y);
  if (active !== frame.active) {
    frame.active = active;
    callbacks.onActiveChange(active);
  }
  const exitReached = reachedExit(route, y);
  if (exitReached !== frame.exitReached) {
    frame.exitReached = exitReached;
    callbacks.onExitReachedChange(exitReached);
  }
}

/** One scroll frame: everything visual goes straight to the DOM; React only hears station/exit changes. */
export function applyFrame(
  stage: JourneyStage,
  route: JourneyRoute,
  y: number,
  frame: FrameState,
  callbacks: FrameCallbacks,
): void {
  const pose = rabbitPose(route, y, stage.title?.band ?? null);
  applyRabbit(stage.rabbit, pose);
  setSeamRabbitHidden(stage.seamRabbit, y > 0);
  applyDigits(stage, route, y, frame);
  applyTitle(stage.title, pose, frame);
  reportStation(route, y, frame, callbacks);
}
