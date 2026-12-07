import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CONTACT_EMAIL } from '@/consts/links.consts';
import { TerminalLine } from './TerminalLine';

describe('TerminalLine', () => {
  it.each(['$ whoami', '$', '********', '***'])(
    'shows what the visitor types in white: %s',
    (line) => {
      render(<TerminalLine line={line} active={false} />);

      expect(screen.getByText(line)).toHaveClass('text-white');
    },
  );

  it.each([CONTACT_EMAIL, '[sudo] password for visitor:'])('leaves output green: %s', (line) => {
    render(<TerminalLine line={line} active={false} />);

    expect(screen.getByText(line)).not.toHaveClass('text-white');
  });
});
