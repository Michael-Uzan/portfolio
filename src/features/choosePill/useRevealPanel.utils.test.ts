import { describe, expect, it } from 'vitest';
import { revealScrollDelta } from './useRevealPanel.utils';

const VIEWPORT = 800;
const MARGIN = 16;

describe('revealScrollDelta', () => {
  it('does not move when the panel is already on screen', () => {
    expect(revealScrollDelta({ top: 300, bottom: 700 }, VIEWPORT, MARGIN)).toBe(0);
  });

  it('scrolls just enough to show the bottom of a panel below the fold', () => {
    expect(revealScrollDelta({ top: 700, bottom: 1100 }, VIEWPORT, MARGIN)).toBe(316);
  });

  it('puts the top of a panel taller than the screen at the top', () => {
    expect(revealScrollDelta({ top: 700, bottom: 1700 }, VIEWPORT, MARGIN)).toBe(684);
  });

  it('never scrolls up', () => {
    expect(revealScrollDelta({ top: -200, bottom: 300 }, VIEWPORT, MARGIN)).toBe(0);
  });
});
