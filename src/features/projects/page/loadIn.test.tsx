import { act, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PAGE_LOAD } from '@/config/projects.config';
import { ProjectPage } from '@/pages/ProjectPage';
import { mockMatchMedia } from '@/test/matchMedia';

const renderPage = () => {
  return render(
    <MemoryRouter initialEntries={['/projects/hlid']}>
      <Routes>
        <Route path="/projects/:slug" element={<ProjectPage />} />
      </Routes>
    </MemoryRouter>,
  );
};

describe('project page load-in', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows no load bar and no decode curtain with reduced motion', () => {
    const { container } = renderPage();

    expect(screen.queryByText(/LOADING/)).not.toBeInTheDocument();
    expect(container.querySelector('[data-rain-decode]')).toBeNull();
  });

  it('loads the program, decodes the page, then clears both', () => {
    mockMatchMedia([]);
    vi.useFakeTimers();
    const { container } = renderPage();

    expect(screen.getByText(/LOADING hlid\.exe/)).toBeInTheDocument();
    expect(container.querySelector('[data-rain-decode]')).not.toBeNull();

    act(() => {
      vi.advanceTimersByTime((PAGE_LOAD.barS + PAGE_LOAD.decodeS) * 1000 + 100);
    });

    expect(screen.queryByText(/LOADING/)).not.toBeInTheDocument();
    expect(container.querySelector('[data-rain-decode]')).toBeNull();
  });
});
