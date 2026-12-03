import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RAIN_RABBIT_TUNING } from '@/config/rabbit.config';
import { createSeededRandom } from '@/utils/random.utils';
import { createRainRabbit } from './rainRabbit';

const VIEWPORT = { width: 1920, height: 900 };
const FRAME_MS = 100;
const STEPS_MS = 20_000;
const LATER = RAIN_RABBIT_TUNING.intervalMs[1] + 1;

function fakeCtx() {
  return {
    save: vi.fn(),
    restore: vi.fn(),
    fillText: vi.fn(),
    stroke: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
    font: '',
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    globalAlpha: 1,
  };
}

function tagSection(mode: string): HTMLElement {
  const section = document.createElement('section');
  section.dataset.rainRabbit = mode;
  vi.spyOn(section, 'getBoundingClientRect').mockReturnValue({ top: 0, bottom: 2000 } as DOMRect);
  document.body.append(section);

  return section;
}

describe('createRainRabbit', () => {
  beforeEach(() => {
    vi.stubGlobal('Path2D', vi.fn());
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('waits a full interval before the first rabbit', () => {
    tagSection('glyph');
    const ctx = fakeCtx();
    const rabbit = createRainRabbit(createSeededRandom(1));
    rabbit.draw(ctx as unknown as CanvasRenderingContext2D, 0, VIEWPORT, 0);
    rabbit.draw(ctx as unknown as CanvasRenderingContext2D, 1000, VIEWPORT, 0);
    expect(ctx.stroke).not.toHaveBeenCalled();
  });

  it('draws a glyph rabbit in a tagged section once the interval passes', () => {
    tagSection('glyph');
    const ctx = fakeCtx();
    const rabbit = createRainRabbit(createSeededRandom(1));
    rabbit.draw(ctx as unknown as CanvasRenderingContext2D, 0, VIEWPORT, 0);
    rabbit.draw(ctx as unknown as CanvasRenderingContext2D, LATER, VIEWPORT, 0);
    expect(ctx.stroke).toHaveBeenCalledTimes(1);
  });

  it('shows several rabbits in one frame, never more than maxEvents', () => {
    tagSection('glyph');
    const ctx = fakeCtx();
    const rabbit = createRainRabbit(createSeededRandom(1));
    const gl = ctx as unknown as CanvasRenderingContext2D;
    let most = 0;
    for (let now = 0; now <= STEPS_MS; now += FRAME_MS) {
      ctx.stroke.mockClear();
      rabbit.draw(gl, now, VIEWPORT, 0);
      most = Math.max(most, ctx.stroke.mock.calls.length);
    }
    expect(most).toBeGreaterThan(1);
    expect(most).toBeLessThanOrEqual(RAIN_RABBIT_TUNING.maxEvents);
  });

  it('draws nothing when no section is tagged (Home)', () => {
    const ctx = fakeCtx();
    const rabbit = createRainRabbit(createSeededRandom(1));
    rabbit.draw(ctx as unknown as CanvasRenderingContext2D, 0, VIEWPORT, 0);
    rabbit.draw(ctx as unknown as CanvasRenderingContext2D, LATER, VIEWPORT, 0);
    expect(ctx.stroke).not.toHaveBeenCalled();
    expect(ctx.fillText).not.toHaveBeenCalled();
  });
});
