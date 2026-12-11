import { useState } from 'react';
import { profile } from '@/content/profile';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import type { Project } from '@/types/projects.types';
import type { ProjectShot, ShotStep } from '../projects.types';
import { DetailBlocks } from './details/DetailBlocks';
import { Diagram } from './Diagram';
import { EraPanel } from './EraPanel';
import { Hero } from './Hero';
import { Highlights } from './Highlights';
import { LoadIn } from './LoadIn';
import { heroShot, nextShot, scrollToHeroMedia, stepShot } from './page.utils';
import { PrevNext } from './PrevNext';
import { StackChips } from './StackChips';
import { StoryBlocks } from './StoryBlocks';
import { TopBar } from './TopBar';

interface ProjectArticleProps {
  project: Project;
}

/** One project's page. Owns which screenshot the hero shows, picked from the highlight tiles; null is the main media. */
export const ProjectArticle = ({ project }: ProjectArticleProps) => {
  const [shot, setShot] = useState<ProjectShot | null>(() => heroShot(project));
  const reducedMotion = usePrefersReducedMotion();
  const show = (picked: ProjectShot) => {
    setShot(nextShot(project, shot, picked));
    scrollToHeroMedia(!reducedMotion);
  };
  const showMain = () => {
    setShot(heroShot(project));
  };
  const step = (direction: ShotStep) => {
    setShot(stepShot(project, shot, direction));
  };

  return (
    <article className="mx-auto max-w-6xl px-5 pt-4 pb-16 text-white md:px-12 md:pt-6">
      <title>{`${project.name} · ${profile.name}`}</title>
      <LoadIn slug={project.slug} />
      <TopBar project={project} />
      <Hero project={project} shot={shot} onShowMain={showMain} onStep={step} />
      <div className="flex flex-col gap-10 md:gap-12">
        <Highlights project={project} shown={shot} onShow={show} />
        <StackChips project={project} />
        <StoryBlocks project={project} />
        <EraPanel project={project} />
        <Diagram project={project} />
        {project.details ? <DetailBlocks details={project.details} /> : null}
        <PrevNext project={project} />
      </div>
    </article>
  );
};
