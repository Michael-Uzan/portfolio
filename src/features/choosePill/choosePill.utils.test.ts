import { afterEach, describe, expect, it, vi } from 'vitest';
import { stubClipboard } from '@/test/clipboard';
import { RAIN_SIDE } from '@/consts/rain.consts';
import { PILL, PILL_STATUS, SHARE_RESULT } from './choosePill.consts';
import {
  buildMailto,
  canNativeShare,
  dimSideFor,
  pillCodeColumns,
  qrPath,
  shareOrCopy,
  shareStatus,
  shareText,
} from './choosePill.utils';

const DATA = { title: 'T', text: 'hello', url: 'https://example.com/' };

function stubShare(share: ((data: ShareData) => Promise<void>) | undefined): void {
  Object.defineProperty(navigator, 'share', { value: share, configurable: true });
}

describe('buildMailto', () => {
  it('percent-encodes subject and body so mail apps show them exactly', () => {
    const href = buildMailto(
      'me@x.com',
      'Full-Stack & Agentic AI Opportunity — Michael Uzan',
      'Hi,\nRole: ?',
    );
    expect(href).toBe(
      'mailto:me@x.com?subject=Full-Stack%20%26%20Agentic%20AI%20Opportunity%20%E2%80%94%20Michael%20Uzan&body=Hi%2C%0ARole%3A%20%3F',
    );
    expect(href).not.toContain('+');
  });
});

describe('shareText', () => {
  it('puts the link after the message', () => {
    expect(shareText('hello', 'https://example.com/')).toBe('hello https://example.com/');
  });
});

describe('shareOrCopy', () => {
  afterEach(() => {
    stubShare(undefined);
    stubClipboard(undefined);
  });

  it('opens the native share sheet when there is one', async () => {
    const share = vi.fn(() => Promise.resolve());
    stubShare(share);
    expect(canNativeShare()).toBe(true);
    await expect(shareOrCopy(DATA)).resolves.toBe(SHARE_RESULT.shared);
    expect(share).toHaveBeenCalledWith(DATA);
  });

  it('does nothing more when the visitor closes the share sheet', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    stubClipboard(writeText);
    stubShare(() => Promise.reject(new DOMException('cancelled', 'AbortError')));
    await expect(shareOrCopy(DATA)).resolves.toBe(SHARE_RESULT.cancelled);
    expect(writeText).not.toHaveBeenCalled();
  });

  it('copies the text with its link when the share sheet fails', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    stubClipboard(writeText);
    stubShare(() => Promise.reject(new DOMException('nope', 'NotAllowedError')));
    await expect(shareOrCopy(DATA)).resolves.toBe(SHARE_RESULT.copied);
    expect(writeText).toHaveBeenCalledWith('hello https://example.com/');
  });

  it('copies the text with its link on browsers without native share', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    stubClipboard(writeText);
    expect(canNativeShare()).toBe(false);
    await expect(shareOrCopy(DATA)).resolves.toBe(SHARE_RESULT.copied);
  });

  it('reports failure when neither share nor clipboard works', async () => {
    await expect(shareOrCopy(DATA)).resolves.toBe(SHARE_RESULT.failed);
  });
});

describe('dimSideFor', () => {
  it('fades the half under the pill that was not picked', () => {
    expect(dimSideFor(PILL.red)).toBe(RAIN_SIDE.right);
    expect(dimSideFor(PILL.blue)).toBe(RAIN_SIDE.left);
    expect(dimSideFor(null)).toBeNull();
  });
});

describe('qrPath', () => {
  it('draws one square per dark module of the code', () => {
    const { size, d } = qrPath('https://example.com/');
    expect(size).toBeGreaterThanOrEqual(21);
    expect(d.startsWith('M')).toBe(true);
    // Every square is "M x y h1 v1 h-1 z"; the three finder patterns alone hold well over 50 dark modules.
    expect(d.split('M').length - 1).toBeGreaterThan(50);
  });
});

describe('pillCodeColumns', () => {
  it('gives the same glyphs for the same seed', () => {
    const columns = pillCodeColumns(7, 5, 9);
    expect(columns).toHaveLength(5);
    expect(columns[0]).toHaveLength(9);
    expect(pillCodeColumns(7, 5, 9)).toEqual(columns);
  });
});

describe('shareStatus', () => {
  it('prints nothing when the visitor closed the share sheet', () => {
    expect(shareStatus(SHARE_RESULT.cancelled)).toBeNull();
    expect(shareStatus(SHARE_RESULT.shared)).toBe(PILL_STATUS.shared);
    expect(shareStatus(SHARE_RESULT.copied)).toBe(PILL_STATUS.messageCopied);
    expect(shareStatus(SHARE_RESULT.failed)).toBe(PILL_STATUS.failed);
  });
});
