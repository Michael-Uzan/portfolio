import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { STATION_LAYOUT } from '@/config/journey.config';
import { TYPING } from '@/config/textEffects.config';
import { JOURNEY_TEXT } from '@/consts/journey.consts';
import { labelSide } from '../station/station.utils';
import { buildRoute } from '../route/buildRoute';
import { EndingCard } from './EndingCard';
import { EndingNode } from './EndingNode';

const route = buildRoute({ slots: STATION_LAYOUT, viewportWidth: 1024 });

describe('EndingCard', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('types the command, then shows the reply', () => {
    vi.useFakeTimers();
    render(<EndingCard play />);

    expect(screen.queryByText(JOURNEY_TEXT.whatsNextReply)).toBeNull();
    act(() => {
      vi.advanceTimersByTime(TYPING.charMs * Array.from(JOURNEY_TEXT.whatsNextCommand).length);
    });
    expect(screen.getByText(JOURNEY_TEXT.whatsNextCommand)).toBeInTheDocument();
    expect(screen.getByText(JOURNEY_TEXT.whatsNextReply)).toBeInTheDocument();
  });

  it('shows both lines at once when not playing', () => {
    render(<EndingCard play={false} />);

    expect(screen.getByText(JOURNEY_TEXT.whatsNextCommand)).toBeInTheDocument();
    expect(screen.getByText(JOURNEY_TEXT.whatsNextReply)).toBeInTheDocument();
  });
});

describe('EndingNode', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('is a dashed button named "What\'s next" that reports clicks', async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(
      <EndingNode
        point={route.end}
        side={labelSide(route.end, route.width, true)}
        isReached={false}
        decode
        onSelect={onSelect}
      />,
    );
    const button = screen.getByRole('button', { name: new RegExp(JOURNEY_TEXT.whatsNextLabel) });

    expect(button.querySelector('.border-dashed')).not.toBeNull();
    await user.click(button);
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it('is encrypted before the rabbit arrives, named by its real title', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2031-05-01T12:00:00Z'));
    render(
      <EndingNode point={route.end} side="below" isReached={false} decode onSelect={vi.fn()} />,
    );
    const button = screen.getByRole('button', { name: new RegExp(JOURNEY_TEXT.whatsNextLabel) });

    expect(within(button).getByText('2031')).toBeInTheDocument();
    expect(button.querySelector('[data-encrypted][aria-hidden="true"]')).not.toBeNull();
  });

  it('shows the real title with reduced motion', () => {
    render(
      <EndingNode point={route.end} side="below" isReached decode={false} onSelect={vi.fn()} />,
    );
    const button = screen.getByRole('button', { name: new RegExp(JOURNEY_TEXT.whatsNextLabel) });

    expect(within(button).getByText(JOURNEY_TEXT.whatsNextTitle)).toBeInTheDocument();
    expect(button.querySelector('[data-encrypted]')).toBeNull();
  });
});
