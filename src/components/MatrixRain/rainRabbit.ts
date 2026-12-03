import { RAIN_RABBIT_TUNING } from '@/config/rabbit.config';
import { RABBIT_ICON_PATH } from '@/consts/rabbit.consts';
import type { Random } from '@/types/random.types';
import { drawRainRabbit } from './drawRainRabbit';
import { readTargets } from './rainRabbit.dom.utils';
import type { RabbitArt, RainRabbit, RainRabbitEvent } from './rainRabbit.types';
import {
  canAddOutline,
  isEventDone,
  rabbitMask,
  scheduleNext,
  spawnEvent,
  visibleTargets,
} from './rainRabbit.utils';

/** Icon path plus the outline grid cells, built once. Without a 2D context the outline is empty. */
function createRabbitArt(): RabbitArt {
  const icon = new Path2D(RABBIT_ICON_PATH);
  const probe = document.createElement('canvas').getContext('2d');
  if (!probe) {
    return { icon, mask: [] };
  }
  probe.lineWidth = RAIN_RABBIT_TUNING.outline.strokeWidth;
  const mask = rabbitMask(
    (x, y) => probe.isPointInStroke(icon, x, y),
    RAIN_RABBIT_TUNING.outline.grid,
  );

  return { icon, mask };
}

/**
 * Small rabbits in the section rain: every few seconds tries to add one in a visible
 * `data-rain-rabbit` section's side gutter, up to `maxEvents` at once. Home is never tagged, so it never gets one.
 */
export function createRainRabbit(random: Random = Math.random): RainRabbit {
  const art = createRabbitArt();
  let nextAt: number | null = null;
  let events: RainRabbitEvent[] = [];

  return {
    draw(ctx, now, viewport, scrollY) {
      nextAt ??= scheduleNext(now, random);
      if (now >= nextAt) {
        if (events.length < RAIN_RABBIT_TUNING.maxEvents) {
          const targets = visibleTargets(readTargets(), scrollY, viewport.height);
          const allowOutline = canAddOutline(events);
          const spawned = spawnEvent({
            targets,
            now,
            scrollY,
            viewport,
            cellCount: art.mask.length,
            random,
            allowOutline,
          });
          if (spawned) {
            events.push(spawned);
          }
        }
        nextAt = scheduleNext(now, random);
      }
      for (const event of events) {
        drawRainRabbit(ctx, event, now, scrollY, art, random);
      }
      events = events.filter((event) => !isEventDone(event, now, scrollY, viewport.height));
    },
  };
}
