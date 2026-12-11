import { DETAIL_KIND } from '@/consts/projects.consts';
import { cn } from '@/lib/utils';
import type { ProjectDetailOf } from '@/types/projects.types';
import { DETAIL_PANEL } from './details.styles';

interface DetailFactsProps {
  block: ProjectDetailOf<typeof DETAIL_KIND.facts>;
}

/** Key facts at a glance: label on the left, value on the right. */
export const DetailFacts = ({ block }: DetailFactsProps) => {
  return (
    <dl className={cn(DETAIL_PANEL, 'grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 p-4')}>
      {block.items.map((item, index) => (
        <div key={`${String(index)}-${item.label}`} className="contents">
          <dt className="font-terminal text-lg tracking-wider text-white/60 uppercase">
            {item.label}
          </dt>
          <dd className="self-center leading-snug wrap-anywhere text-white/85">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
};
