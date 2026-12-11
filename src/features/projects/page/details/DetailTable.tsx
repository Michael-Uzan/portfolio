import { DETAIL_KIND } from '@/consts/projects.consts';
import { cn } from '@/lib/utils';
import type { ProjectDetailOf } from '@/types/projects.types';
import { DETAIL_PANEL, DETAIL_SCROLL } from './details.styles';
import { DetailTableRows } from './DetailTableRows';

interface DetailTableProps {
  block: ProjectDetailOf<typeof DETAIL_KIND.table>;
}

/** Stacked rows on phones; from tablet up, a real table that scrolls sideways inside its frame if it must. */
export const DetailTable = ({ block }: DetailTableProps) => {
  return (
    <>
      <DetailTableRows block={block} />
      <div
        role="region"
        aria-label={block.title}
        // Scroll box: keyboard users must reach it to scroll sideways (axe scrollable-region-focusable).
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={cn(DETAIL_PANEL, DETAIL_SCROLL, 'hidden md:block')}
      >
        <table className="w-full border-collapse font-mono text-xs md:text-sm">
          <thead>
            <tr>
              {block.columns.map((column, index) => (
                <th
                  key={`${String(index)}-${column}`}
                  scope="col"
                  className="border-b border-matrix/25 px-3 py-2 text-left font-normal tracking-wider whitespace-nowrap text-matrix/80 uppercase"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, rowIndex) => (
              <tr
                key={`${String(rowIndex)}-${row.join('|')}`}
                className="border-b border-matrix/10 last:border-b-0"
              >
                {row.map((cell, cellIndex) => (
                  <td
                    key={`${String(cellIndex)}-${cell}`}
                    className={cn(
                      'px-3 py-2 align-top text-white/80',
                      cellIndex === 0 ? 'whitespace-nowrap text-green-100' : null,
                    )}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {block.note ? (
        <p className="mt-2 text-sm leading-relaxed text-white/60">{block.note}</p>
      ) : null}
    </>
  );
};
