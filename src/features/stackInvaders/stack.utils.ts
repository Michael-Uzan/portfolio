import { STACK_CATEGORY_COLORS } from '@/config/stackInvaders.config';
import { STACK_CATEGORIES, STACK_CATEGORY } from '@/consts/stack.consts';
import { stack } from '@/content/stack';
import type { StackItem } from '@/types/stack.types';
import type { StackGroup } from './engine/game.types';

/** Groups in category order, techs in content order; empty groups are dropped. */
export function groupByCategory(items: readonly StackItem[]): StackGroup[] {
  return STACK_CATEGORIES.map((category) => ({
    category,
    items: items.filter((item) => item.category === category),
  })).filter((group) => group.items.length > 0);
}

export function categoryColor(name: string, items: readonly StackItem[] = stack): string {
  const category = items.find((item) => item.name === name)?.category ?? STACK_CATEGORY.frontend;

  return STACK_CATEGORY_COLORS[category];
}

export function techSlug(name: string): string {
  return name.toLowerCase().replaceAll(' ', '-');
}
