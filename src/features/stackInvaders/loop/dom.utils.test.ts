import { describe, expect, it, vi } from 'vitest';
import type { GameState } from '../engine/game.types';
import { flash, setPips, writeFrame } from './dom.utils';

function state(over: Partial<GameState> = {}): GameState {
  return {
    status: 'playing',
    bugs: [],
    lasers: [],
    score: 0,
    hull: 100,
    nextLaserId: 0,
    lastShotMs: 0,
    ...over,
  };
}

describe('DOM writers', () => {
  it('writeFrame positions bugs, marks the dead and hides unused lasers', () => {
    const bugEl = document.createElement('div');
    const used = document.createElement('div');
    const unused = document.createElement('div');
    const game = state({
      bugs: [{ id: 'Git', name: 'Git', x: 10, y: 20, speed: 1, hp: 0, maxHp: 1, alive: false }],
      lasers: [{ id: 0, x: 50, y: 60, vx: 0, vy: -1, angleDeg: 30 }],
    });
    writeFrame(game, new Map([['Git', bugEl]]), [used, unused]);
    expect(bugEl.style.left).toBe('10%');
    expect(bugEl.style.top).toBe('20%');
    expect(bugEl.hasAttribute('data-dead')).toBe(true);
    expect(used.hidden).toBe(false);
    expect(used.style.transform).toContain('rotate(30deg)');
    expect(unused.hidden).toBe(true);
  });

  it('setPips turns off the pips past the current hp', () => {
    const el = document.createElement('div');
    el.innerHTML = '<i data-pip></i><i data-pip></i><i data-pip></i>';
    setPips(el, 1);
    const off = [...el.querySelectorAll('[data-pip]')].map((pip) => pip.hasAttribute('data-off'));
    expect(off).toEqual([false, true, true]);
  });
});

describe('flash', () => {
  it('sets the attribute and clears it after the delay', () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    flash(el, 'data-hit', 200);
    expect(el.hasAttribute('data-hit')).toBe(true);
    vi.advanceTimersByTime(200);
    expect(el.hasAttribute('data-hit')).toBe(false);
    vi.useRealTimers();
  });
});
