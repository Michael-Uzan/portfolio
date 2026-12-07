import { describe, expect, it } from 'vitest';
import { ROUTE, STATION_CARD } from '@/config/journey.config';
import { CARD_PLACEMENT, LABEL_SIDE } from './station.consts';
import { cardCommand, cardPlacement, cardPosition, labelSide } from './station.utils';

describe('cardPlacement', () => {
  it('puts a left station card on the outer left when the screen has room', () => {
    expect(cardPlacement({ x: 180, y: 0 }, ROUTE.maxWidthPx, 1440)).toBe(CARD_PLACEMENT.left);
  });

  it('puts a right station card on the outer right', () => {
    expect(cardPlacement({ x: 540, y: 0 }, ROUTE.maxWidthPx, 1440)).toBe(CARD_PLACEMENT.right);
  });

  it('docks when the outer side is too narrow', () => {
    expect(cardPlacement({ x: 180, y: 0 }, ROUTE.maxWidthPx, 1024)).toBe(CARD_PLACEMENT.dock);
  });
});

describe('cardPosition', () => {
  it('anchors a left card by its right edge', () => {
    expect(cardPosition({ x: 180, y: 300 }, CARD_PLACEMENT.left, 720)).toEqual({
      top: 300,
      right: 720 - 180 + STATION_CARD.offsetPx,
      width: STATION_CARD.widthPx,
    });
  });

  it('anchors a right card by its left edge', () => {
    expect(cardPosition({ x: 540, y: 300 }, CARD_PLACEMENT.right, 720)).toEqual({
      top: 300,
      left: 540 + STATION_CARD.offsetPx,
      width: STATION_CARD.widthPx,
    });
  });
});

describe('labelSide', () => {
  it('goes under the node on desktop', () => {
    expect(labelSide({ x: 100, y: 0 }, 720, true)).toBe(LABEL_SIDE.below);
  });

  it('points toward the centre on phones', () => {
    expect(labelSide({ x: 60, y: 0 }, 312, false)).toBe(LABEL_SIDE.right);
    expect(labelSide({ x: 250, y: 0 }, 312, false)).toBe(LABEL_SIDE.left);
  });
});

describe('cardCommand', () => {
  it('cats the station log', () => {
    expect(cardCommand('intel')).toBe('$ cat intel.log');
  });
});
