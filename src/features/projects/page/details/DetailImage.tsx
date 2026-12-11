import { DETAIL_KIND } from '@/consts/projects.consts';
import { cn } from '@/lib/utils';
import type { ProjectDetailOf } from '@/types/projects.types';
import { PAGE_TEXT } from '../../projects.consts';
import { DETAIL_LINK, DETAIL_PANEL } from './details.styles';

interface DetailImageProps {
  block: ProjectDetailOf<typeof DETAIL_KIND.image>;
}

/** A wide picture that opens full size in a new tab, so a phone can zoom into it. */
export const DetailImage = ({ block }: DetailImageProps) => {
  return (
    <a
      href={block.image}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(DETAIL_PANEL, DETAIL_LINK)}
    >
      <img src={block.image} alt={block.alt} loading="lazy" className="w-full" />
      <span className="block border-t border-matrix/25 px-3 py-1.5 font-mono text-xs text-matrix/80">
        {`${PAGE_TEXT.fullSize} ↗`}
      </span>
    </a>
  );
};
