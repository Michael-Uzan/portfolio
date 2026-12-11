import { EyebrowRabbitIcon } from '@/components/SectionShell/heading/EyebrowRabbitIcon';
import { Button } from '@/components/ui/button';
import { PROJECT_STATUS, PROJECT_TEAM } from '@/consts/projects.consts';
import { EYEBROW_RABBIT } from '@/consts/rabbit.consts';
import type { Project } from '@/types/projects.types';
import { MediaFrame } from '../MediaFrame';
import { ProjectChips } from '../ProjectChips';
import { ProjectMedia } from '../ProjectMedia';
import { ProjectStatus } from '../ProjectStatus';
import { CARD_TEXT, HERO_MEDIA_ID, PAGE_TEXT } from '../projects.consts';
import type { ProjectShot, ShotStep } from '../projects.types';
import { BackToMain } from './BackToMain';
import { Gallery } from './Gallery';
import { HeroArrows } from './HeroArrows';
import { HeroVideo } from './HeroVideo';
import { HERO_IMAGE_CLASS, PRIMARY_BUTTON } from './page.styles';
import { backToMainText, heroSequence } from './page.utils';

interface HeroProps {
  project: Project;
  /** A screenshot picked from the highlight tiles; null shows the project's main media. */
  shot: ProjectShot | null;
  /** Leaves the screenshot for the main media (video, replay or photo). */
  onShowMain: () => void;
  /** Moves the hero to the previous or next media. */
  onStep: (step: ShotStep) => void;
}

/** Name, chips, pitch and links on the left; the main media and its thumbnails on the right. */
export const Hero = ({ project, shot, onShowMain, onStep }: HeroProps) => {
  const chips =
    project.team === PROJECT_TEAM.team ? [project.kind, PAGE_TEXT.team] : [project.kind];
  const retired = project.status === PROJECT_STATUS.retired;
  const backText = backToMainText(project, shot);

  return (
    <header className="grid items-center gap-8 pt-10 pb-12 md:grid-cols-[1fr_1.25fr] md:gap-10 md:pt-16">
      <div>
        <p className="flex items-center gap-2 font-mono text-xs tracking-[0.3em] text-matrix/80">
          {PAGE_TEXT.eyebrow}
          <EyebrowRabbitIcon kind={EYEBROW_RABBIT.hop} />
        </p>
        <h1 className="mt-2 font-terminal text-6xl leading-[0.9] tracking-wide text-matrix text-glow md:text-8xl">
          {project.name}
        </h1>
        <div className="mt-4 flex flex-col gap-2">
          <ProjectChips project={project} extra={chips} />
          <ProjectStatus project={project} className="text-sm" />
        </div>
        <p className="mt-4 text-lg leading-relaxed text-white/90">{project.pitch}</p>
        {project.credit ? <p className="mt-2 text-sm text-neutral-400">{project.credit}</p> : null}
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild className={PRIMARY_BUTTON}>
            <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">
              {PAGE_TEXT.viewCode}
            </a>
          </Button>
          {project.liveUrl ? (
            <Button asChild variant="outline">
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                {PAGE_TEXT.live}
              </a>
            </Button>
          ) : null}
          {retired ? (
            <Button variant="outline" disabled>
              <s>{PAGE_TEXT.live}</s>
            </Button>
          ) : null}
        </div>
        {project.demoLogin ? (
          <p className="mt-3 font-terminal text-lg text-neutral-300">
            {`${CARD_TEXT.demoLogin} ${project.demoLogin.user} / ${project.demoLogin.password}`}
          </p>
        ) : null}
      </div>
      <div className="min-w-0">
        <div
          id={HERO_MEDIA_ID}
          data-testid={HERO_MEDIA_ID}
          className="relative scroll-mt-4 shadow-[0_0_50px_rgb(74_222_128/0.18)]"
        >
          <MediaFrame label={shot ? `${project.name} · ${shot.caption}` : project.card.mediaLabel}>
            {shot ? (
              <img src={shot.image} alt="" className={HERO_IMAGE_CLASS} />
            ) : project.hero.video ? (
              <HeroVideo
                video={project.hero.video}
                poster={project.hero.image}
                label={`${project.name} · ${PAGE_TEXT.video}`}
              />
            ) : (
              <ProjectMedia
                project={project}
                image={project.hero.image}
                imageClassName={HERO_IMAGE_CLASS}
              />
            )}
          </MediaFrame>
          {heroSequence(project).length > 1 ? <HeroArrows onStep={onStep} /> : null}
          {backText ? <BackToMain text={backText} onClick={onShowMain} /> : null}
        </div>
        <Gallery project={project} />
      </div>
    </header>
  );
};
