import { MATRIX_RAIN } from '@/config/matrixRain.config';
import { RAIN_RABBIT } from '@/consts/rabbit.consts';
import type { RainRabbitMode } from '@/types/rabbit.types';
import type { TaggedSection } from './rainRabbit.types';

const RAIN_RABBIT_MODES: readonly string[] = Object.values(RAIN_RABBIT);

function isRainRabbitMode(value: string | undefined): value is RainRabbitMode {
  return value !== undefined && RAIN_RABBIT_MODES.includes(value);
}

function toTarget(element: HTMLElement): TaggedSection[] {
  const mode = element.dataset.rainRabbit;
  if (!isRainRabbitMode(mode)) {
    return [];
  }
  const { top, bottom } = element.getBoundingClientRect();

  return [{ mode, top: top + window.scrollY, bottom: bottom + window.scrollY }];
}

/** Every tagged section on the page, in page px. Read only when an event is about to spawn. */
export function readTargets(): TaggedSection[] {
  const elements = document.querySelectorAll<HTMLElement>(MATRIX_RAIN.rabbitSelector);

  return Array.from(elements).flatMap(toTarget);
}
