import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { REPLAY } from '@/config/projects.config';
import { mockMatchMedia } from '@/test/matchMedia';
import { TerminalReplay } from './TerminalReplay';

const inViewMock = vi.hoisted(() => vi.fn(() => true));
vi.mock('@/hooks/useInView', () => ({ useInView: inViewMock }));

const LINES = [
  '$ npm run demo',
  '[step 1] read_file',
  '[step 2] read_file',
  '[step 3] read_file',
  '  ✔ Recorded OBS-1',
  '  ✔ Recorded OBS-2',
  'stop: completed',
];
const LONG_WAIT_MS = 20_000;
const TICK_MS = 100;

/** Each typed step schedules the next only after React re-renders, so advance in slices. */
function advance(totalMs: number): void {
  for (let elapsed = 0; elapsed < totalMs; elapsed += TICK_MS) {
    act(() => {
      vi.advanceTimersByTime(TICK_MS);
    });
  }
}

function shownText(): string {
  return screen.getByTestId('replay-visible').textContent;
}

describe('TerminalReplay', () => {
  beforeEach(() => {
    inViewMock.mockReturnValue(true);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows every line at once with reduced motion', () => {
    render(<TerminalReplay lines={LINES} label="hlid demo" />);

    expect(shownText()).toContain('stop: completed');
    expect(screen.getByRole('region', { name: 'hlid demo' })).toBeInTheDocument();
  });

  it('shows only the first lines when compact', () => {
    render(<TerminalReplay lines={LINES} label="hlid demo" compact />);

    expect(LINES.length).toBeGreaterThan(REPLAY.compactLines);
    expect(shownText()).toContain(LINES[REPLAY.compactLines - 1]);
    expect(shownText()).not.toContain(LINES[REPLAY.compactLines]);
  });

  it('stops typing when scrolled out of view', () => {
    mockMatchMedia([]);
    vi.useFakeTimers();
    const { rerender } = render(<TerminalReplay lines={LINES} label="hlid demo" />);
    advance(1500);
    const typedSoFar = shownText();
    expect(typedSoFar.length).toBeGreaterThan(0);

    inViewMock.mockReturnValue(false);
    rerender(<TerminalReplay lines={LINES} label="hlid demo" />);
    advance(LONG_WAIT_MS);

    expect(shownText()).toBe(typedSoFar);
  });

  it('types to the end while in view', () => {
    mockMatchMedia([]);
    vi.useFakeTimers();
    render(<TerminalReplay lines={LINES} label="hlid demo" />);
    advance(LONG_WAIT_MS);

    expect(shownText()).toContain('stop: completed');
  });
});
