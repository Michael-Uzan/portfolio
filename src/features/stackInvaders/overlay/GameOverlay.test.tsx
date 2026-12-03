import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GameOverlay } from './GameOverlay';

const base = {
  coarse: false,
  score: 2300,
  unlockedCount: 5,
  total: 29,
  onStart: vi.fn(),
  onRestart: vi.fn(),
};

describe('GameOverlay', () => {
  it('ready: wake up, click starts', () => {
    const onStart = vi.fn();
    render(<GameOverlay {...base} status="ready" onStart={onStart} />);
    fireEvent.click(screen.getByRole('button', { name: /wake up, visitor/i }));
    expect(onStart).toHaveBeenCalled();
  });

  it('paused: click to resume', () => {
    const onStart = vi.fn();
    render(<GameOverlay {...base} status="paused" onStart={onStart} />);
    fireEvent.click(screen.getByRole('button', { name: /click to resume/i }));
    expect(onStart).toHaveBeenCalled();
  });

  it('touch devices say tap', () => {
    const { rerender } = render(<GameOverlay {...base} coarse status="paused" />);
    expect(screen.getByText('Tap to resume')).toBeInTheDocument();
    rerender(<GameOverlay {...base} coarse status="ready" />);
    expect(screen.getByText('The bugs have you. Tap anywhere to fire.')).toBeInTheDocument();
    rerender(<GameOverlay {...base} status="ready" />);
    expect(screen.getByText('The bugs have you. Click anywhere to fire.')).toBeInTheDocument();
  });

  it('failed: system failure, score, rabbit restarts', () => {
    const onRestart = vi.fn();
    render(<GameOverlay {...base} status="failed" onRestart={onRestart} />);
    expect(screen.getByText('SYSTEM FAILURE')).toBeInTheDocument();
    expect(screen.getByText('The Matrix has you.')).toBeInTheDocument();
    expect(screen.getByText(/02300 · 5 of 29 unlocked/)).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('SYSTEM FAILURE');
    expect(screen.getByRole('button', { name: /follow the white rabbit/i })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: /follow the white rabbit/i }));
    expect(onRestart).toHaveBeenCalled();
  });

  it('won: there is no bug, full stack, rabbit restarts', () => {
    render(<GameOverlay {...base} status="won" />);
    expect(screen.getByText('THERE IS NO BUG')).toBeInTheDocument();
    expect(screen.getByText('$ stack --all')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /down the rabbit hole again/i })).toBeInTheDocument();
  });

  it('playing: nothing', () => {
    const { container } = render(<GameOverlay {...base} status="playing" />);
    expect(container).toBeEmptyDOMElement();
  });
});
