import { projects } from '@/content/projects/projects';
import type { Box } from '@/types/projects.types';
import { HUB_TEXT } from '../projects.consts';
import { boxStyle, hubTextStyle } from '../projects.styles';
import { BinaryRing } from './BinaryRing';

interface HubProps {
  box: Box;
  spinning: boolean;
}

/** The centre of the constellation: how many programs, which years, and what the greys and greens mean. */
export const Hub = ({ box, spinning }: HubProps) => {
  const years = projects.map((project) => project.year);
  const text = hubTextStyle(box.width);

  return (
    <div
      data-testid="projects-hub"
      className="pointer-events-none absolute flex flex-col items-center justify-center rounded-full bg-[radial-gradient(circle,rgb(6_60_26/0.85)_0%,rgb(2_30_12/0.6)_58%,transparent_74%)] text-center"
      style={boxStyle(box)}
    >
      <BinaryRing diameter={box.width} spinning={spinning} />
      <p className="font-display leading-none text-matrix text-glow" style={text.count}>
        {projects.length}
      </p>
      <p className="font-terminal tracking-widest text-white" style={text.label}>
        {HUB_TEXT.label}
      </p>
      <p className="font-terminal text-neutral-400" style={text.label}>
        {`${Math.min(...years)}${HUB_TEXT.arrow}${Math.max(...years)}`}
      </p>
      <p className="mt-1 flex gap-2 font-terminal" style={text.legend}>
        <span className="text-neutral-400">{HUB_TEXT.legendHand}</span>
        <span className="text-matrix">{HUB_TEXT.legendAi}</span>
      </p>
    </div>
  );
};
