import { DIAGRAM } from '@/config/projects.config';
import { binaryDigits } from '@/utils/binary.utils';

/** `1010…` flowing from one node to the next; doubled so the loop has no seam. */
export const DiagramLink = () => {
  return (
    <span
      aria-hidden="true"
      className="flex h-12 w-5 shrink-0 justify-center overflow-hidden md:h-5 md:w-14 md:items-center"
    >
      <span className="project-diagram-flow block font-terminal text-sm leading-none text-matrix/70 [writing-mode:vertical-lr] md:whitespace-nowrap md:[writing-mode:horizontal-tb]">
        {binaryDigits(DIAGRAM.linkDigits * 2)}
      </span>
    </span>
  );
};
