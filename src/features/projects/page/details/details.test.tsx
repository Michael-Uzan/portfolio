import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DETAIL_KIND } from '@/consts/projects.consts';
import type { ProjectDetail } from '@/types/projects.types';
import { DetailBlocks } from './DetailBlocks';

const DETAILS: ProjectDetail[] = [
  { kind: DETAIL_KIND.list, title: 'Flow', items: ['save', 'save'] },
  {
    kind: DETAIL_KIND.table,
    title: 'API',
    columns: ['Method', 'Path', 'Does'],
    rows: [
      ['GET', '/a', 'reads'],
      ['POST', '/b', 'writes'],
    ],
    note: 'All JSON.',
  },
  {
    kind: DETAIL_KIND.code,
    title: 'Entity',
    label: 'duck.ts',
    code: '// a duck\ninterface Duck {}',
  },
  {
    kind: DETAIL_KIND.facts,
    title: 'On AWS',
    items: [
      { label: 'Auth', value: 'Cognito' },
      { label: 'DB', value: 'DynamoDB' },
    ],
  },
];

describe('DetailBlocks', () => {
  it('gives every block its title as a heading', () => {
    render(<DetailBlocks details={DETAILS} />);
    ['Flow', 'API', 'Entity', 'On AWS'].forEach((title) => {
      expect(screen.getByRole('heading', { level: 2, name: title })).toBeInTheDocument();
    });
  });

  it('renders two identical list items', () => {
    render(<DetailBlocks details={DETAILS} />);
    expect(screen.getAllByText('save')).toHaveLength(2);
  });

  it('renders the table with one header per column and one cell per value', () => {
    render(<DetailBlocks details={DETAILS} />);
    const table = within(screen.getByRole('table'));
    expect(table.getAllByRole('columnheader')).toHaveLength(3);
    expect(table.getAllByRole('cell')).toHaveLength(6);
    expect(screen.getByText('All JSON.')).toBeInTheDocument();
  });

  it('repeats the table as one labelled card per row for phones', () => {
    render(<DetailBlocks details={DETAILS} />);
    const rows = within(screen.getByRole('list', { name: 'API' }));
    expect(rows.getAllByRole('listitem')).toHaveLength(2);
    expect(rows.getAllByRole('term').map((term) => term.textContent)).toEqual([
      'Path',
      'Does',
      'Path',
      'Does',
    ]);
  });

  it('names the code block by its label', () => {
    render(<DetailBlocks details={DETAILS} />);
    expect(screen.getByRole('region', { name: 'duck.ts' })).toHaveTextContent('interface Duck {}');
  });

  it('renders a table with two same-named columns without a key warning', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const table: ProjectDetail = {
      kind: DETAIL_KIND.table,
      title: 'Twins',
      columns: ['Name', 'Note', 'Note'],
      rows: [['a', 'b', 'c']],
    };
    render(<DetailBlocks details={[table]} />);
    expect(within(screen.getByRole('table')).getAllByRole('columnheader')).toHaveLength(3);
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });

  it('lists facts as terms and values', () => {
    render(<DetailBlocks details={DETAILS} />);
    expect(screen.getByText('Auth').tagName).toBe('DT');
    expect(screen.getByText('Cognito').tagName).toBe('DD');
  });

  it('links a picture to its full size', () => {
    const picture: ProjectDetail = {
      kind: DETAIL_KIND.image,
      title: 'My first design',
      image: '/design.webp',
      alt: 'A hand-drawn flow chart',
    };
    render(<DetailBlocks details={[picture]} />);
    const link = screen.getByRole('link', { name: /A hand-drawn flow chart/ });
    expect(link).toHaveAttribute('href', '/design.webp');
    expect(link).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('img', { name: 'A hand-drawn flow chart' })).toBeInTheDocument();
  });
});
