import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { stack } from '@/content/stack';
import { StackSummary } from './StackSummary';

describe('StackSummary', () => {
  it('lists every tech under its category', () => {
    render(<StackSummary items={stack} />);
    expect(screen.getByText('languages')).toBeInTheDocument();
    expect(screen.getByText('agile-scrum')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(stack.length);
  });
});
