import { BINARY, BINARY_STYLE } from '@/config/binary.config';
import { FOCUS, SPOKE } from '@/config/projects.config';
import { PROJECT_ERA } from '@/consts/projects.consts';
import { projects } from '@/content/projects/projects';
import { cn } from '@/lib/utils';
import { binaryDigits } from '@/utils/binary.utils';
import type { Box, ConstellationLayout, Size } from '@/types/projects.types';
import { SPOKE_ATTR } from '../projects.consts';
import { flowPadDigits } from './useConstellationMotion.utils';
import {
  boxCenter,
  spokeEnd,
  spokeHubRadius,
  spokePath,
  spokeStart,
  tileBox,
} from './layout.utils';

interface SpokesProps {
  layout: ConstellationLayout;
  strip: Size;
  hub: Box;
  focusedSlug: string | null;
}

/** One curve of flowing `1010` glyphs from each tile to the hub; the AI ones are brighter. */
export const Spokes = ({ layout, strip, hub, focusedSlug }: SpokesProps) => {
  const hubCenter = boxCenter(hub);

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-visible"
      width={strip.width}
      height={strip.height}
      viewBox={`0 0 ${strip.width} ${strip.height}`}
      data-spokes
    >
      {projects.map((project) => {
        const from = spokeStart(tileBox(project.slug, layout, strip), hubCenter);
        const to = spokeEnd(from, hubCenter, spokeHubRadius(hub.width));
        const length = Math.hypot(to.x - from.x, to.y - from.y) * SPOKE.lengthFactor;
        const id = `spoke-${project.slug}`;
        // A tile that already touches the hub needs no spoke: a stub of two digits reads as noise.
        if (length < SPOKE.minLengthPx) {
          return null;
        }

        return (
          <g key={project.slug}>
            <path id={id} fill="none" d={spokePath(from, to, SPOKE.bend)} />
            <text
              className={cn(
                'font-terminal transition-[opacity,filter] duration-300',
                project.era === PROJECT_ERA.ai ? 'fill-matrix/90' : 'fill-neutral-500/45',
                focusedSlug === project.slug ? '[filter:drop-shadow(0_0_5px_#4ade80)]' : null,
              )}
              style={{
                ...BINARY_STYLE,
                opacity:
                  focusedSlug !== null && focusedSlug !== project.slug ? FOCUS.dimOpacity : 1,
              }}
            >
              {/* GSAP restores a missing attribute as "", which the browser logs as an error. */}
              <textPath {...{ [SPOKE_ATTR]: project.slug }} href={`#${id}`} startOffset={0}>
                {binaryDigits(Math.floor(length / BINARY.charPx) + flowPadDigits())}
              </textPath>
            </text>
          </g>
        );
      })}
    </svg>
  );
};
