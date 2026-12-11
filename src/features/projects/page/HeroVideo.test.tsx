import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { REDUCED_MOTION_QUERY } from '@/config/breakpoints.config';
import { PWA_TEXT } from '@/consts/pwa.consts';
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

describe('HeroVideo offline note', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  function setOnline(online: boolean): void {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(online);
    act(() => {
      window.dispatchEvent(new Event(online ? 'online' : 'offline'));
    });
  }

  it('shows the note when the video fails offline', () => {
    mockMatchMedia();
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const video = renderVideo();

    fireEvent.error(video);

    expect(screen.getByRole('status')).toHaveTextContent(PWA_TEXT.videoOffline);
  });

  it('shows no note when the video fails online', () => {
    mockMatchMedia();
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
    const video = renderVideo();

    fireEvent.error(video);

    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('retries and clears the note once back online', () => {
    mockMatchMedia();
    const load = vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => undefined);
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const video = renderVideo();
    fireEvent.error(video);

    setOnline(true);

    expect(load).toHaveBeenCalled();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('does not retry a failure that happened online', () => {
    mockMatchMedia();
    const load = vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => undefined);
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
    const video = renderVideo();

    fireEvent.error(video);

    expect(load).not.toHaveBeenCalled();
  });
});
