import { STACK_CATEGORY_COLORS } from '@/config/stackInvaders.config';
import type { StackItem } from '@/types/stack.types';
import { groupByCategory, techSlug } from '../stack.utils';

interface StackSummaryProps {
  items: readonly StackItem[];
}

export const StackSummary = ({ items }: StackSummaryProps) => {
  return (
    <div className="font-terminal flex w-full max-w-md flex-col gap-1 text-left text-base">
      <p className="text-matrix-muted">$ stack --all</p>
      {groupByCategory(items).map((group) => (
        <div key={group.category} className="grid grid-cols-[5.5rem_1fr] items-start gap-1">
          <span style={{ color: STACK_CATEGORY_COLORS[group.category] }}>{group.category}</span>
          <ul className="flex flex-wrap gap-1">
            {group.items.map((item) => (
              <li
                key={item.name}
                className="border bg-black/60 px-1.5 leading-tight"
                style={{
                  color: STACK_CATEGORY_COLORS[group.category],
                  borderColor: STACK_CATEGORY_COLORS[group.category],
                }}
              >
                {techSlug(item.name)}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};
