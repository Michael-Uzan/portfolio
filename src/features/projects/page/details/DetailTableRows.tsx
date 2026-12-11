import { DETAIL_KIND } from '@/consts/projects.consts';
import { cn } from '@/lib/utils';
import type { ProjectDetailOf } from '@/types/projects.types';
import { DETAIL_PANEL } from './details.styles';

interface DetailTableRowsProps {
  block: ProjectDetailOf<typeof DETAIL_KIND.table>;
}

/** Phones: each table row as a small card, its first cell as the name and the rest labelled by column. */
export const DetailTableRows = ({ block }: DetailTableRowsProps) => {
  const [, ...labels] = block.columns;

  return (
    <ul aria-label={block.title} className="mt-3 space-y-3 md:hidden">
      {block.rows.map((row, rowIndex) => {
        const [name, ...values] = row;

        return (
          <li key={`${String(rowIndex)}-${row.join('|')}`} className={cn(DETAIL_PANEL, 'mt-0 p-3')}>
            <p className="font-mono text-sm wrap-anywhere text-green-100">{name}</p>
            <dl className="mt-1 space-y-1 text-sm">
              {values.map((value, valueIndex) => (
                <div key={`${String(valueIndex)}-${value}`} className="flex gap-2">
                  <dt className="shrink-0 font-mono text-xs leading-5 tracking-wider text-white/60 uppercase">
                    {labels[valueIndex]}
                  </dt>
                  <dd className="min-w-0 leading-5 wrap-anywhere text-white/80">{value}</dd>
                </div>
              ))}
            </dl>
          </li>
        );
      })}
    </ul>
  );
};
