import { Fragment, Suspense, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { CONSTELLATION_LAYOUT } from '@/consts/projects.consts';
import { projects } from '@/content/projects/projects';
import type { ConstellationLayout, Size } from '@/types/projects.types';
import { CardPopover } from '../card/CardPopover';
import { LazyCardSheet } from '../card/LazyCardSheet';
import { projectPath } from '@/routes/routes.utils';
import { FROM_HOME_STATE, MOTION_STATE } from '../projects.consts';
import type { MotionState, ProjectFocus } from '../projects.types';
import { Hub } from './Hub';
import { hubBox, spotFor, tileBox } from './layout.utils';
import { ProjectTile } from './ProjectTile';
import { Spokes } from './Spokes';
import { useConstellationMotion } from './useConstellationMotion';
import './constellation.css';

interface ConstellationProps {
  layout: ConstellationLayout;
  strip: Size;
  focus: ProjectFocus;
  motion: MotionState;
}

function isDimmed(focusedSlug: string | null, slug: string): boolean {
  return focusedSlug !== null && focusedSlug !== slug;
}

/**
 * The hub in the middle, a tile per project around it, each joined to the hub by a spoke. The side card
 * comes right after its tile in the DOM, so Tab from a tile moves into its card.
 */
export const Constellation = ({ layout, strip, focus, motion }: ConstellationProps) => {
  const hub = hubBox(layout, strip);
  const rootRef = useRef<HTMLDivElement>(null);
  useConstellationMotion({ scopeRef: rootRef, motion, focusedSlug: focus.focusedSlug });
  const focused = projects.find((project) => project.slug === focus.focusedSlug);
  const desktop = layout === CONSTELLATION_LAYOUT.desktop;
  // Latches on the first phone card, so the sheet's code loads then and the sheet can slide away later.
  const [sheetUsed, setSheetUsed] = useState(false);
  if (!desktop && focused && !sheetUsed) {
    setSheetUsed(true);
  }
  const navigate = useNavigate();
  const enterProject = (slug: string) => {
    void navigate(projectPath(slug), { state: FROM_HOME_STATE });
  };

  return (
    <div
      ref={rootRef}
      data-testid="projects-constellation"
      data-motion={motion}
      className="relative mx-auto"
      style={{ width: strip.width, height: strip.height }}
    >
      <Spokes layout={layout} strip={strip} hub={hub} focusedSlug={focus.focusedSlug} />
      <Hub box={hub} spinning={motion !== MOTION_STATE.off} />
      {projects.map((project) => {
        const box = tileBox(project.slug, layout, strip);

        return (
          <Fragment key={project.slug}>
            <ProjectTile
              project={project}
              box={box}
              tiltDeg={spotFor(project.slug, layout).tiltDeg}
              focused={focus.focusedSlug === project.slug}
              dimmed={isDimmed(focus.focusedSlug, project.slug)}
              flicker={motion !== MOTION_STATE.off}
              onOpen={focus.open}
              onEnter={enterProject}
              onRelease={focus.release}
            />
            {desktop && focus.focusedSlug === project.slug ? (
              <CardPopover
                project={project}
                tile={box}
                strip={strip}
                onHold={focus.hold}
                onRelease={focus.release}
              />
            ) : null}
          </Fragment>
        );
      })}
      {!desktop && sheetUsed ? (
        <Suspense fallback={null}>
          <LazyCardSheet
            project={focused ?? null}
            onClose={() => {
              focus.close();
            }}
            onClosed={focus.refocus}
          />
        </Suspense>
      ) : null}
    </div>
  );
};
