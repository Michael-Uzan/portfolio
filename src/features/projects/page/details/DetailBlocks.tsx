import { DETAIL_KIND } from '@/consts/projects.consts';
import { cn } from '@/lib/utils';
import type { ProjectDetail } from '@/types/projects.types';
import { DetailCode } from './DetailCode';
import { DetailFacts } from './DetailFacts';
import { DetailHead } from './DetailHead';
import { DetailImage } from './DetailImage';
import { DetailList } from './DetailList';
import { DetailTable } from './DetailTable';
import { DETAIL_WIDE } from './details.styles';

interface DetailBlocksProps {
  details: ProjectDetail[];
}

const DetailBody = ({ block }: { block: ProjectDetail }) => {
  switch (block.kind) {
    case DETAIL_KIND.list:
      return <DetailList block={block} />;
    case DETAIL_KIND.table:
      return <DetailTable block={block} />;
    case DETAIL_KIND.code:
      return <DetailCode block={block} />;
    case DETAIL_KIND.facts:
      return <DetailFacts block={block} />;
    case DETAIL_KIND.image:
      return <DetailImage block={block} />;
  }
};

/** The page's technical blocks: lists and facts share a row on desktop; code, tables and pictures take it whole. */
export const DetailBlocks = ({ details }: DetailBlocksProps) => {
  return (
    <div className="grid min-w-0 gap-10 md:grid-cols-2 md:gap-x-7 md:gap-y-12">
      {details.map((block, index) => {
        const id = `detail-${String(index)}`;
        const wide = block.kind !== DETAIL_KIND.list && block.kind !== DETAIL_KIND.facts;

        return (
          <section
            key={id}
            aria-labelledby={id}
            className={cn('min-w-0', wide ? DETAIL_WIDE : null)}
          >
            <DetailHead
              id={id}
              title={block.title}
              intro={'intro' in block ? block.intro : undefined}
            />
            <DetailBody block={block} />
          </section>
        );
      })}
    </div>
  );
};
