import { HIGHLIGHT_KIND } from '@/consts/projects.consts';
import { projects } from '@/content/projects';
import type { Project } from '@/types/projects.types';
import { FROM_HOME_STATE, HERO_MEDIA_ID } from '../projects.consts';
import type { ProjectNeighbours, ProjectShot } from '../projects.types';

export function projectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

function projectAt(position: number): Project {
  const wrapped = (position + projects.length) % projects.length;
  const project = projects[wrapped];
  if (!project) {
    throw new Error(`No project at position ${String(position)}`);
  }

  return project;
}

/** The projects before and after `slug`, wrapping round the ends, and its 1-based number. */
export function neighbours(slug: string): ProjectNeighbours {
  const position = projects.findIndex((project) => project.slug === slug);
  if (position < 0) {
    throw new Error(`Unknown project: ${slug}`);
  }

  return {
    prev: projectAt(position - 1),
    next: projectAt(position + 1),
    index: position + 1,
    total: projects.length,
  };
}

/** True when the visitor reached the page through a card's "Open project" link in this session. */
export function cameFromHome(state: unknown): boolean {
  return (
    typeof state === 'object' &&
    state !== null &&
    'fromHome' in state &&
    state.fromHome === FROM_HOME_STATE.fromHome
  );
}

/** Gallery screenshots that are not already shown as highlight shots. */
export function galleryImages(project: Project): string[] {
  const shots = new Set(
    project.highlights.flatMap((highlight) =>
      highlight.kind === HIGHLIGHT_KIND.shot ? [highlight.image] : [],
    ),
  );

  return project.hero.gallery.filter((image) => !shots.has(image));
}

/** The diagram node that is the project itself (hlid's `HLID`) gets the glow. */
export function isSelfNode(nodeTitle: string, projectName: string): boolean {
  return nodeTitle.toLowerCase() === projectName.toLowerCase();
}

/** The screenshot tile whose picture the hero shows at first, if any. */
export function heroShot(project: Project): ProjectShot | null {
  const shot = project.highlights.find(
    (highlight) => highlight.kind === HIGHLIGHT_KIND.shot && highlight.image === project.hero.image,
  );

  return shot?.kind === HIGHLIGHT_KIND.shot ? shot : null;
}

/** Brings the hero media on screen when it is not (phones, after scrolling down to the tiles). */
export function scrollToHeroMedia(smooth: boolean): void {
  document.getElementById(HERO_MEDIA_ID)?.scrollIntoView({
    behavior: smooth ? 'smooth' : 'auto',
    block: 'nearest',
  });
}
