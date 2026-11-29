import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { REDUCED_MOTION_QUERY } from '@/config/breakpoints.config';
import { mockMatchMedia } from '@/test/matchMedia';
import { Terminal } from './Terminal';

const LINES = ['Wake up, Human...', '', 'Knock, knock, Human.'];

describe('Terminal', () => {
  beforeEach(() => {
    mockMatchMedia([REDUCED_MOTION_QUERY]);
  });

  it('gives assistive tech the full text up front', () => {
    render(<Terminal lines={LINES} label="Message from the Matrix" />);

    const region = screen.getByRole('region', { name: 'Message from the Matrix' });
    expect(region).toHaveTextContent('Wake up, Human...');
    expect(region).toHaveTextContent('Knock, knock, Human.');
  });

  it('hides the animated copy from assistive tech', () => {
    const { container } = render(<Terminal lines={LINES} label="Message" />);

    const animated = container.querySelectorAll('[aria-hidden="true"]');
    expect(animated.length).toBeGreaterThan(0);
    animated.forEach((node) => {
      expect(node.closest('[aria-hidden="true"]')).toBe(node);
    });
  });

  it('shows all text at once under reduced motion', () => {
    const { container } = render(<Terminal lines={LINES} label="Message" />);
    const visible = container.querySelector('[data-testid="terminal-visible"]');

    expect(visible).toHaveTextContent('Wake up, Human...');
    expect(visible).toHaveTextContent('Knock, knock, Human.');
  });

  it('starts empty when motion is allowed', () => {
    mockMatchMedia([]);
    const { container } = render(<Terminal lines={LINES} label="Message" />);
    const visible = container.querySelector('[data-testid="terminal-visible"]');

    expect(visible).not.toHaveTextContent('Wake');
  });
});
