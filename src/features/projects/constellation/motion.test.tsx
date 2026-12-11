import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SPOKE } from '@/config/projects.config';
import { mockMatchMedia } from '@/test/matchMedia';
import { ProjectsSection } from '../ProjectsSection';
import { MOTION_STATE } from '../projects.consts';
import { flowTimeScale } from './useConstellationMotion.utils';

const inViewMock = vi.hoisted(() => vi.fn(() => true));
vi.mock('@/hooks/useInView', () => ({ useInView: inViewMock }));

const renderSection = () => {
  render(
    <MemoryRouter>
      <ProjectsSection />
    </MemoryRouter>,
  );
};

function constellation(): HTMLElement {
  return screen.getByTestId('projects-constellation');
}

describe('constellation motion', () => {
  beforeEach(() => {
    inViewMock.mockReturnValue(true);
  });

  it('reduced motion: no spinning ring and no flicker, a still frame', () => {
    renderSection();

    expect(constellation()).toHaveAttribute('data-motion', MOTION_STATE.off);
    expect(constellation().querySelector('.projects-ring-spin')).toBeNull();
    expect(constellation().querySelector('.projects-signal-lost')).toBeNull();
  });

  it('with motion: the ring spins while the section is on screen', () => {
    mockMatchMedia([]);
    renderSection();

    expect(constellation()).toHaveAttribute('data-motion', MOTION_STATE.running);
    expect(constellation().querySelector('.projects-ring-spin')).not.toBeNull();
  });

  it('pauses the spin when the section is off-screen', () => {
    mockMatchMedia([]);
    inViewMock.mockReturnValue(false);
    renderSection();

    expect(constellation()).toHaveAttribute('data-motion', MOTION_STATE.paused);
  });
});

describe('flowTimeScale', () => {
  it('runs the focused spoke faster', () => {
    expect(flowTimeScale(false)).toBe(1);
    expect(flowTimeScale(true)).toBe(SPOKE.flowS / SPOKE.hotFlowS);
  });
});
