import { describe, expect, it } from 'vitest';
import { BULLET_FADE } from './bulletTime.config';
import { SCROLL_FADE } from './scrollFade.config';
import { STACK_FADE } from './stackInvaders.config';
import { HOME_FADE } from '@/features/home/home.config';

const SECTION_FADES = { HOME_FADE, BULLET_FADE, STACK_FADE };

describe('section scroll fades', () => {
  it.each(Object.entries(SECTION_FADES))(
    '%s waits past the dead zone before fading',
    (_name, fade) => {
      expect(fade.start).toBe(SCROLL_FADE.start);
      expect(fade.start).toBe('top -15%');
    },
  );

  it.each(Object.entries(SECTION_FADES))('%s is still fully black at 80%%', (_name, fade) => {
    expect(fade.end).toBe('80% top');
  });
});
