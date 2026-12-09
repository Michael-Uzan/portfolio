import { describe, expect, it } from 'vitest';
import { FOCUS_VIA } from '../projects.consts';
import { cardTop, nextFocus, statusLine } from './useProjectFocus.utils';
import { CLOSED_FOCUS } from '../projects.consts';
import { projects } from '@/content/projects';
import type { Project } from '@/types/projects.types';

function projectNamed(slug: string): Project {
  const project = projects.find((candidate) => candidate.slug === slug);
  if (!project) {
    throw new Error(slug);
  }

  return project;
}

describe('nextFocus', () => {
  it('opens a project and remembers how', () => {
    expect(nextFocus(CLOSED_FOCUS, { type: 'open', slug: 'hlid', via: FOCUS_VIA.hover })).toEqual({
      slug: 'hlid',
      via: FOCUS_VIA.hover,
    });
  });

  it('switches to another project', () => {
    const open = { slug: 'hlid', via: FOCUS_VIA.hover };

    expect(nextFocus(open, { type: 'open', slug: 'pokedex', via: FOCUS_VIA.focus }).slug).toBe(
      'pokedex',
    );
  });

  it('release closes a hover or focus opening', () => {
    expect(nextFocus({ slug: 'hlid', via: FOCUS_VIA.hover }, { type: 'release' })).toEqual(
      CLOSED_FOCUS,
    );
    expect(nextFocus({ slug: 'hlid', via: FOCUS_VIA.focus }, { type: 'release' })).toEqual(
      CLOSED_FOCUS,
    );
  });

  it('release keeps a click opening', () => {
    const pinned = { slug: 'hlid', via: FOCUS_VIA.click };

    expect(nextFocus(pinned, { type: 'release' })).toEqual(pinned);
  });

  it('close always closes', () => {
    expect(nextFocus({ slug: 'hlid', via: FOCUS_VIA.click }, { type: 'close' })).toEqual(
      CLOSED_FOCUS,
    );
  });
});

describe('cardTop', () => {
  it('centres the card on the tile', () => {
    expect(cardTop(300, 200, 700)).toBe(200);
  });

  it('keeps the card inside the strip', () => {
    expect(cardTop(20, 200, 700)).toBe(0);
    expect(cardTop(690, 200, 700)).toBe(500);
  });

  it('starts at the top when the card is taller than the strip', () => {
    expect(cardTop(100, 800, 700)).toBe(0);
  });
});

describe('statusLine', () => {
  it('says the server is retired for a retired project', () => {
    expect(statusLine(projectNamed('trello-clone'))).toBe(
      'Server retired · screenshots & code remain',
    );
  });

  it("says you're on it for this site", () => {
    expect(statusLine(projectNamed('portfolio'))).toBe("You're on it");
  });
});
