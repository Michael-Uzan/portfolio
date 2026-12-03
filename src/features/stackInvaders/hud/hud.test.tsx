import { render, screen, within } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { stack } from '@/content/stack';
import { HullBar } from './HullBar';
import { UnlockedStack } from './UnlockedStack';

describe('HullBar', () => {
  it('shows the percentage and the level', () => {
    render(<HullBar hull={34} />);
    expect(screen.getByText('34%')).toBeInTheDocument();
    expect(screen.getByRole('meter', { name: 'Hull' })).toHaveAttribute('data-level', 'warn');
  });
});

describe('UnlockedStack', () => {
  it('lists unlocked techs, marks the newest and counts them', () => {
    render(
      <UnlockedStack unlocked={['React', 'Kafka']} total={stack.length} endRef={createRef()} />,
    );
    expect(screen.getByText(`2/${stack.length}`)).toBeInTheDocument();
    expect(screen.getByText('kafka')).toHaveAttribute('data-new');
    expect(screen.getByText('react')).not.toHaveAttribute('data-new');
  });

  it('lists newest first, with the flight anchor at the start', () => {
    const { container } = render(
      <UnlockedStack
        unlocked={['React', 'Kafka', 'Git']}
        total={stack.length}
        endRef={createRef()}
      />,
    );
    const items = [...container.querySelectorAll('li')];
    expect(items[0]).toHaveAttribute('aria-hidden', 'true');
    expect(items.slice(1).map((li) => li.textContent)).toEqual(['git', 'kafka', 'react']);
    expect(items[1]).toHaveAttribute('data-new');
  });

  it('keeps a fixed height and never scrolls', () => {
    render(<UnlockedStack unlocked={[]} total={stack.length} endRef={createRef()} />);
    const list = screen.getByRole('list', { name: 'Unlocked stack' });
    expect(list).toHaveClass('overflow-hidden', 'flex-wrap');
    expect(list.style.getPropertyValue('--tags-h')).toMatch(/^3\.68\d*rem$/);
    expect(list.style.getPropertyValue('--tags-h-md')).toMatch(/^5\.59\d*rem$/);
  });

  it('announces a kill: the live list gains the new tag', () => {
    const props = { total: stack.length, endRef: createRef<HTMLSpanElement>() };
    const { rerender } = render(<UnlockedStack unlocked={['React']} {...props} />);
    const live = screen.getByRole('list', { name: 'Unlocked stack' });
    expect(live).toHaveAttribute('aria-live', 'polite');
    expect(within(live).queryByText('agentic-ai')).not.toBeInTheDocument();
    rerender(<UnlockedStack unlocked={['React', 'Agentic AI']} {...props} />);
    expect(within(live).getByText('agentic-ai')).toHaveAttribute('data-new');
  });
});
