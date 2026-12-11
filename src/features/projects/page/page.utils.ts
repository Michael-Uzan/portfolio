import { HIGHLIGHT_KIND } from '@/consts/projects.consts';
import { projects } from '@/content/projects/projects';
import type { Project } from '@/types/projects.types';
import { BACK_TO_MAIN_TEXT, FROM_HOME_STATE, HERO_MEDIA_ID, MAIN_MEDIA } from '../projects.consts';
import type { MainMedia, ProjectNeighbours, ProjectShot, ShotStep } from '../projects.types';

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

/** True when the visitor reached the page through a card's "More details" link in this session. */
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

/** What the hero shows when no screenshot is picked: the demo clip, the terminal replay or the photo. */
export function mainMedia(project: Project): MainMedia {
  if (project.hero.video) {
    return MAIN_MEDIA.video;
  }

  return project.replay ? MAIN_MEDIA.replay : MAIN_MEDIA.image;
}

/**
 * The way-back button's text while a screenshot covers a video or replay, else null.
 * A main photo is one of the tiles, so it needs no way back.
 */
export function backToMainText(project: Project, shot: ProjectShot | null): string | null {
  const media = mainMedia(project);
  if (!shot || media === MAIN_MEDIA.image) {
    return null;
  }

  return BACK_TO_MAIN_TEXT[media];
}

/** A click on a tile shows its screenshot; a click on the one already shown goes back to the main media. */
export function nextShot(
  project: Project,
  shown: ProjectShot | null,
  picked: ProjectShot,
): ProjectShot | null {
  return picked === shown ? heroShot(project) : picked;
}

/** Everything the hero can show, in arrow order: the main video or replay (null) first, then the screenshots. */
export function heroSequence(project: Project): (ProjectShot | null)[] {
  const shots = project.highlights.filter(
    (highlight): highlight is ProjectShot => highlight.kind === HIGHLIGHT_KIND.shot,
  );
  if (shots.length === 0) {
    return [];
  }

  return mainMedia(project) === MAIN_MEDIA.image ? shots : [null, ...shots];
}

/** The hero media one arrow-press away from `shown`, wrapping round both ends. */
export function stepShot(
  project: Project,
  shown: ProjectShot | null,
  step: ShotStep,
): ProjectShot | null {
  const sequence = heroSequence(project);
  const position = Math.max(sequence.indexOf(shown), 0);

  return sequence[(position + step + sequence.length) % sequence.length] ?? null;
}
