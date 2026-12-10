import { describe, expect, it } from 'vitest';
import {
  cameFromHome,
  backToMainText,
  galleryImages,
  heroShot,
  mainMedia,
  neighbours,
  projectBySlug,
} from './page.utils';

describe('projectBySlug', () => {
  it('finds a project by its slug', () => {
    expect(projectBySlug('hlid')?.name).toBe('HLID');
  });

  it('returns undefined for an unknown slug', () => {
    expect(projectBySlug('nope')).toBeUndefined();
  });
});

describe('neighbours', () => {
  it('wraps the last project round to the first', () => {
    const { prev, next, index, total } = neighbours('hlid');

    expect(prev.slug).toBe('lazy-apply');
    expect(next.slug).toBe('duck-shop');
    expect(index).toBe(8);
    expect(total).toBe(8);
  });

  it('wraps the first project back to the last', () => {
    const { prev, next, index } = neighbours('duck-shop');

    expect(prev.slug).toBe('hlid');
    expect(next.slug).toBe('trello-clone');
    expect(index).toBe(1);
  });
});

describe('cameFromHome', () => {
  it('is true only for the state the card link sets', () => {
    expect(cameFromHome({ fromHome: true })).toBe(true);
    expect(cameFromHome(null)).toBe(false);
    expect(cameFromHome({ fromHome: 'yes' })).toBe(false);
  });
});

describe('galleryImages', () => {
  it('drops screenshots already shown as highlight shots', () => {
    const base = projectBySlug('lazy-apply');
    if (!base) {
      throw new Error('lazy-apply missing');
    }
    const shots = base.highlights.flatMap((highlight) =>
      highlight.kind === 'shot' ? [highlight.image] : [],
    );
    const extra = 'extra.webp';
    const project = { ...base, hero: { ...base.hero, gallery: [...shots, extra] } };

    expect(galleryImages(project)).toEqual([extra]);
  });
});

describe('heroShot', () => {
  it('is the screenshot tile holding the hero image', () => {
    const project = projectBySlug('pokedex');
    if (!project) {
      throw new Error('pokedex missing');
    }

    expect(heroShot(project)?.image).toBe(project.hero.image);
  });

  it('is null for a project whose tiles are all stats', () => {
    const project = projectBySlug('hlid');
    if (!project) {
      throw new Error('hlid missing');
    }

    expect(heroShot(project)).toBeNull();
  });
});

describe('mainMedia', () => {
  it('is the video, then the replay, then the photo', () => {
    expect(
      ['trello-clone', 'hlid', 'memory-game'].map((slug) => {
        const project = projectBySlug(slug);
        if (!project) {
          throw new Error(`${slug} missing`);
        }

        return mainMedia(project);
      }),
    ).toEqual(['video', 'replay', 'image']);
  });
});

describe('backToMainText', () => {
  it('is null for a project whose main media is a photo', () => {
    const project = projectBySlug('pokedex');
    if (!project) {
      throw new Error('pokedex missing');
    }

    const [, second] = project.highlights;
    if (second.kind !== 'shot') {
      throw new Error('pokedex second tile is not a shot');
    }

    expect(backToMainText(project, second)).toBeNull();
    expect(backToMainText(project, null)).toBeNull();
  });
});
