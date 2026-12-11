import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { choosePill } from '@/content/choosePill';
import { CONTACT_EMAIL, SITE_URL } from '@/consts/links.consts';
import { RAIN_SIDE } from '@/consts/rain.consts';
import { PILL_BURST } from '@/config/choosePill.config';
import { mockMatchMedia } from '@/test/matchMedia';
import { stubClipboard } from '@/test/clipboard';
import { ChoosePillSection } from './ChoosePillSection';
import { PILL_TONE } from './choosePill.styles';

const { pills, presets, actions, status, share } = choosePill;

function pillButton({ name, action }: { name: string; action: string }): HTMLElement {
  return screen.getByRole('button', { name: `${name} ${action}` });
}

function band(container: HTMLElement): HTMLElement {
  const marker = container.querySelector<HTMLElement>('[data-rain-band]');
  if (!marker) {
    throw new Error('no rain band');
  }

  return marker;
}

function stubShare(value: ((data: ShareData) => Promise<void>) | undefined): void {
  Object.defineProperty(navigator, 'share', { value, configurable: true });
}

async function flush(): Promise<void> {
  await act(async () => {
    await Promise.resolve();
  });
}

describe('ChoosePillSection', () => {
  afterEach(() => {
    stubShare(undefined);
    stubClipboard(undefined);
  });

  it('shows the heading, the intro and both pills closed', () => {
    render(<ChoosePillSection />);

    expect(screen.getByRole('heading', { name: 'CHOOSE YOUR CHANNEL' })).toBeInTheDocument();
    expect(screen.getByText(choosePill.intro)).toBeInTheDocument();
    expect(pillButton(pills.red)).toHaveAttribute('aria-expanded', 'false');
    expect(pillButton(pills.blue)).toHaveAttribute('aria-expanded', 'false');
  });

  it('colours the marked pill name in each movie line, without the stars', () => {
    render(<ChoosePillSection />);

    const red = screen.getByText('red pill');
    const blue = screen.getByText('blue pill');
    expect(red).toHaveClass(PILL_TONE.red.word);
    expect(blue).toHaveClass(PILL_TONE.blue.word);
    expect(red.parentElement?.textContent).not.toContain('**');
    expect(red.parentElement).toHaveClass('whitespace-pre-line');
  });

  it('bursts the picked pill into glyphs when motion is on, and only that pill', () => {
    mockMatchMedia([]);
    const { container } = render(<ChoosePillSection />);
    fireEvent.click(pillButton(pills.blue));

    const glyphs = (pill: string) =>
      container.querySelectorAll(`[data-pill="${pill}"] [data-burst-glyph]`).length;
    expect(glyphs('blue')).toBe(PILL_BURST.glyphs);
    expect(glyphs('red')).toBe(0);
  });

  it('removes the burst when the pill is closed again', () => {
    mockMatchMedia([]);
    const { container } = render(<ChoosePillSection />);
    fireEvent.click(pillButton(pills.red));
    fireEvent.click(pillButton(pills.red));

    expect(container.querySelector('[data-burst-glyph]')).toBeNull();
  });

  it('copies the email from the red card and says so', async () => {
    stubClipboard(() => Promise.resolve());
    render(<ChoosePillSection />);
    fireEvent.click(pillButton(pills.red));
    fireEvent.click(screen.getByRole('button', { name: actions.copyEmail }));
    await flush();

    expect(screen.getByRole('status')).toHaveTextContent(status.emailCopied);
  });

  it('labels the share message as the message to send', () => {
    render(<ChoosePillSection />);
    fireEvent.click(pillButton(pills.blue));

    expect(screen.getByText(share.messageLabel)).toBeInTheDocument();
  });

  it('has no burst when motion is reduced', () => {
    const { container } = render(<ChoosePillSection />);
    fireEvent.click(pillButton(pills.red));

    expect(container.querySelector('[data-burst-glyph]')).toBeNull();
  });

  it('opens the email terminal with a pre-filled draft on the red pill', () => {
    render(<ChoosePillSection />);
    fireEvent.click(pillButton(pills.red));

    expect(pillButton(pills.red)).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByText(pills.red.command)).not.toHaveLength(0);
    const draft = screen.getByRole('link', { name: actions.openDraft });
    expect(draft.getAttribute('href')).toContain(
      `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(presets.role.subject)}&`,
    );
  });

  it("offers a let's-connect draft next to the hiring ones", () => {
    render(<ChoosePillSection />);
    fireEvent.click(pillButton(pills.red));
    fireEvent.click(screen.getByRole('button', { name: presets.connect.label }));

    expect(screen.getByRole('button', { name: presets.connect.label })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('link', { name: actions.openDraft }).getAttribute('href')).toContain(
      encodeURIComponent(presets.connect.subject),
    );
  });

  it('switches the draft with the preset toggles', () => {
    render(<ChoosePillSection />);
    fireEvent.click(pillButton(pills.red));
    const referral = screen.getByRole('button', { name: presets.referral.label });
    fireEvent.click(referral);

    expect(referral).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: presets.role.label })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(screen.getByRole('link', { name: actions.openDraft }).getAttribute('href')).toContain(
      'My%20team%20is%20hiring',
    );
  });

  it('prints the white rabbit line when the draft opens', () => {
    render(<ChoosePillSection />);
    fireEvent.click(pillButton(pills.red));
    fireEvent.click(screen.getByRole('link', { name: actions.openDraft }));

    expect(screen.getByRole('status')).toHaveTextContent(status.draftOpened);
  });

  it('closes the panel when the same pill is picked again', () => {
    render(<ChoosePillSection />);
    fireEvent.click(pillButton(pills.red));
    fireEvent.click(pillButton(pills.red));

    expect(screen.queryByRole('link', { name: actions.openDraft })).not.toBeInTheDocument();
    expect(pillButton(pills.red)).toHaveAttribute('aria-expanded', 'false');
  });

  it('fades the rain on the side that was not picked, and follows a switch', () => {
    const { container } = render(<ChoosePillSection />);
    expect(band(container).dataset.rainDim).toBe('');

    fireEvent.click(pillButton(pills.red));
    expect(band(container).dataset.rainDim).toBe(RAIN_SIDE.right);

    fireEvent.click(pillButton(pills.blue));
    expect(band(container).dataset.rainDim).toBe(RAIN_SIDE.left);
    expect(screen.getAllByText(pills.blue.command)).not.toHaveLength(0);
  });

  it('opens the native share sheet with the message and link', async () => {
    const shareSpy = vi.fn(() => Promise.resolve());
    stubShare(shareSpy);
    render(<ChoosePillSection />);
    fireEvent.click(pillButton(pills.blue));
    fireEvent.click(screen.getByRole('button', { name: actions.share }));
    await flush();

    expect(shareSpy).toHaveBeenCalledWith({
      title: share.title,
      text: share.message,
      url: SITE_URL,
    });
    expect(screen.getByRole('status')).toHaveTextContent(status.shared);
  });

  it('offers one main share button: the share sheet where there is one, else copy the message', () => {
    render(<ChoosePillSection />);
    fireEvent.click(pillButton(pills.blue));

    expect(screen.getByRole('button', { name: actions.copyMessage })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: actions.share })).not.toBeInTheDocument();
  });

  it('scrolls the opened panel into view', () => {
    vi.useFakeTimers();
    const scrollBy = vi.fn();
    vi.stubGlobal('scrollBy', scrollBy);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
      DOMRect.fromRect({ y: window.innerHeight + 100, height: 200 }),
    );
    render(<ChoosePillSection />);
    fireEvent.click(pillButton(pills.red));
    act(() => {
      vi.runAllTimers();
    });
    vi.useRealTimers();

    expect(scrollBy).toHaveBeenCalledTimes(1);
    const [{ top }] = scrollBy.mock.calls[0] as [{ top: number }];
    expect(top).toBeGreaterThan(300);
  });

  it('copies the link and says so', async () => {
    stubClipboard(() => Promise.resolve());
    render(<ChoosePillSection />);
    fireEvent.click(pillButton(pills.blue));
    fireEvent.click(screen.getByRole('button', { name: actions.copyLink }));
    await flush();

    expect(screen.getByRole('status')).toHaveTextContent(status.linkCopied);
  });

  it('says the copy failed without a clipboard', async () => {
    render(<ChoosePillSection />);
    fireEvent.click(pillButton(pills.blue));
    fireEvent.click(screen.getByRole('button', { name: actions.copyLink }));
    await flush();

    expect(screen.getByRole('status')).toHaveTextContent(status.failed);
  });

  it('shows a QR code of the site link', async () => {
    render(<ChoosePillSection />);
    fireEvent.click(pillButton(pills.blue));

    expect(await screen.findByRole('img', { name: actions.qrLabel })).toBeInTheDocument();
  });
});
