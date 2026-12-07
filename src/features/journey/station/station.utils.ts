import type { CSSProperties } from 'react';
import { ROUTE, STATION_CARD } from '@/config/journey.config';
import { JOURNEY_TEXT } from '@/consts/journey.consts';
import type { RoutePoint } from '../route/route.types';
import { CARD_PLACEMENT, LABEL_SIDE } from './station.consts';
import type { CardPlacement, LabelSide } from './station.types';

/** Outer side of the node (away from the centre, where the lines cross); dock if the card doesn't fit there. */
export function cardPlacement(
  point: RoutePoint,
  routeWidth: number,
  viewportWidth: number,
): CardPlacement {
  const margin = (viewportWidth - routeWidth) / 2;
  const outerIsLeft = point.x < routeWidth / 2;
  const outerRoom = outerIsLeft ? margin + point.x : margin + routeWidth - point.x;
  const needed = STATION_CARD.offsetPx + STATION_CARD.widthPx + ROUTE.gutterPx;
  if (outerRoom < needed) {
    return CARD_PLACEMENT.dock;
  }

  return outerIsLeft ? CARD_PLACEMENT.left : CARD_PLACEMENT.right;
}

/** Absolute position inside the route scene; the card centres on the node with `-translate-y-1/2`. */
export function cardPosition(
  point: RoutePoint,
  placement: CardPlacement,
  routeWidth: number,
): CSSProperties {
  if (placement === CARD_PLACEMENT.left) {
    return {
      top: point.y,
      right: routeWidth - point.x + STATION_CARD.offsetPx,
      width: STATION_CARD.widthPx,
    };
  }

  return { top: point.y, left: point.x + STATION_CARD.offsetPx, width: STATION_CARD.widthPx };
}

/** Desktop has room under the node; a phone zigzag doesn't, so the label sits beside it toward the centre. */
export function labelSide(point: RoutePoint, routeWidth: number, isDesktop: boolean): LabelSide {
  if (isDesktop) {
    return LABEL_SIDE.below;
  }

  return point.x < routeWidth / 2 ? LABEL_SIDE.right : LABEL_SIDE.left;
}

export function cardCommand(stationId: string): string {
  return `${JOURNEY_TEXT.cardPrompt}${stationId}${JOURNEY_TEXT.logExtension}`;
}
