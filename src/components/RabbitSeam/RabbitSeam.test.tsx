import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { FALL_TRAIL } from '@/config/rabbit.config';
import { SEAM_KIND } from '@/consts/rabbit.consts';
import { mockMatchMedia } from '@/test/matchMedia';
import { RabbitSeam } from './RabbitSeam';

describe('RabbitSeam', () => {
  it('is decoration only', () => {
    const { container } = render(<RabbitSeam kind={SEAM_KIND.fall} />);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('reduced motion: a fall seam shows no rabbit', () => {
    const { container } = render(<RabbitSeam kind={SEAM_KIND.fall} />);
    expect(container.querySelector('svg')).toBeNull();
  });

  it('reduced motion: a landing seam shows the rabbit sitting still', () => {
    const { container } = render(<RabbitSeam kind={SEAM_KIND.land} />);
    expect(container.querySelector('[data-landed-rabbit]')).not.toBeNull();
    expect(container.querySelector('[data-falling-rabbit]')).toBeNull();
  });

  describe('with motion', () => {
    beforeEach(() => {
      mockMatchMedia([]);
    });

    it('renders the falling rabbit and its glyph trail', () => {
      const { container } = render(<RabbitSeam kind={SEAM_KIND.fall} />);
      expect(container.querySelector('[data-falling-rabbit] svg')).not.toBeNull();
      expect(container.querySelectorAll('[data-trail] span')).toHaveLength(FALL_TRAIL.count);
    });
  });
});
