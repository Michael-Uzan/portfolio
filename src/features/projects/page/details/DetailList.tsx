import { DETAIL_KIND } from '@/consts/projects.consts';
import type { ProjectDetailOf } from '@/types/projects.types';
import { DETAIL_MARKER } from './details.styles';

interface DetailListProps {
  block: ProjectDetailOf<typeof DETAIL_KIND.list>;
}

export const DetailList = ({ block }: DetailListProps) => {
  return (
    <ul className="mt-3 space-y-2">
      {block.items.map((item, index) => (
        <li key={`${String(index)}-${item}`} className="flex gap-2 leading-relaxed text-white/80">
          <span aria-hidden="true" className={DETAIL_MARKER}>
            ▸
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
};
