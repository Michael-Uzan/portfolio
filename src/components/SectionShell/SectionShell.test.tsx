import { render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { describe, expect, it } from 'vitest';
import { SECTION_SHELLS } from '@/config/sectionShell.config';
import type { SectionShellConfig } from './sectionShell.types';
import { SectionShell } from './SectionShell';

const Harness = ({ config }: { config: SectionShellConfig }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <SectionShell config={config} sectionRef={sectionRef} fadeRefs={[contentRef]}>
      <div ref={contentRef}>content</div>
    </SectionShell>
  );
};

describe('SectionShell', () => {
  it('renders a labelled section tagged for the rain rabbit', () => {
    const { container } = render(<Harness config={SECTION_SHELLS.stackInvaders} />);
    const section = container.querySelector('section');
    expect(section).toHaveAttribute('id', 'stack-invaders');
    expect(section).toHaveAttribute('aria-labelledby', 'stack-invaders-title');
    expect(section).toHaveAttribute('data-rain-rabbit', 'both');
    expect(
      screen.getByRole('heading', { level: 2, name: 'EXTERMINATE THE STACK BUGS' }),
    ).toBeInTheDocument();
  });

  it('leaves the heading to the section when placement is "section"', () => {
    render(<Harness config={SECTION_SHELLS.bulletTime} />);
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();
  });

  it('adds a hidden black veil for the scroll-out fade', () => {
    const { container } = render(<Harness config={SECTION_SHELLS.stackInvaders} />);
    expect(container.querySelector('section > [aria-hidden="true"].bg-black')).not.toBeNull();
  });
});
