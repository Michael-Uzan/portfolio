import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { REDUCED_MOTION_QUERY } from '@/config/breakpoints.config';
import { mockMatchMedia } from '@/test/matchMedia';
import { HeroVideo } from './HeroVideo';

const renderVideo = (): HTMLVideoElement => {
  render(<HeroVideo video="/demo.mp4" poster="/poster.webp" label="Duck Shop · demo video" />);
  const video = screen.getByLabelText('Duck Shop · demo video');
  if (!(video instanceof HTMLVideoElement)) {
    throw new Error('not a video');
  }

  return video;
};

describe('HeroVideo', () => {
  it('plays silently on loop, with controls to pause it', () => {
    mockMatchMedia();
    const video = renderVideo();

    expect(video.autoplay).toBe(true);
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(video.controls).toBe(true);
    expect(video.getAttribute('poster')).toBe('/poster.webp');
  });

  it('waits for the play button under reduced motion', () => {
    mockMatchMedia([REDUCED_MOTION_QUERY]);
    const video = renderVideo();

    expect(video.autoplay).toBe(false);
    expect(video.preload).toBe('none');
  });
});
