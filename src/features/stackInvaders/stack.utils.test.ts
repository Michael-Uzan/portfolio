import { describe, expect, it } from 'vitest';
import { STACK_CATEGORIES } from '@/consts/stack.consts';
import { stack } from '@/content/stack';
import { categoryColor, groupByCategory, techSlug } from './stack.utils';

describe('groupByCategory', () => {
  it('keeps the category order and every tech once', () => {
    const groups = groupByCategory(stack);
    expect(STACK_CATEGORIES).toEqual(['ai', 'frontend', 'backend', 'workflow', 'languages']);
    expect(groups.map((group) => group.category)).toEqual(STACK_CATEGORIES);
    expect(groups.flatMap((group) => group.items)).toHaveLength(stack.length);
  });

  it('keeps content order inside a group', () => {
    const ai = groupByCategory(stack)[0];
    expect(ai?.items.map((item) => item.name)).toEqual([
      'Claude',
      'Agentic AI',
      'Orchestration',
      'LangGraph',
      'RAG',
      'MCP',
      'Eval',
      'Cursor',
    ]);
  });
});

describe('categoryColor', () => {
  it('returns the color of the tech category', () => {
    expect(categoryColor('Kafka')).toBe('#22d3ee');
    expect(categoryColor('Claude')).toBe('#a78bfa');
  });

  it('falls back to frontend green for an unknown name', () => {
    expect(categoryColor('Cobol')).toBe('#4ade80');
  });
});

describe('techSlug', () => {
  it('lowercases and dashes every space', () => {
    expect(techSlug('Agentic AI')).toBe('agentic-ai');
    expect(techSlug('Chakra UI')).toBe('chakra-ui');
    expect(techSlug('Agile Scrum')).toBe('agile-scrum');
    expect(techSlug('Kafka')).toBe('kafka');
  });
});
