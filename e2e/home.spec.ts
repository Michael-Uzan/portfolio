import { expect, test } from '@playwright/test';
import { SECTION_IDS } from '../src/consts/sections.consts.ts';

const TERMINAL = { name: /message from the matrix/i };

test.describe('home', () => {
  test('shows the name, contact links and the terminal message', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1, name: 'Michael Uzan' })).toBeVisible();
    for (const name of ['LinkedIn', 'Email', 'GitHub']) {
      await expect(
        page.getByRole('list', { name: 'Contact links' }).getByRole('link', { name }),
      ).toBeVisible();
    }
    const terminal = page.getByRole('region', TERMINAL);
    await expect(terminal).toBeVisible();
    await expect(terminal.locator('.sr-only p').first()).toBeAttached();
  });

  test('the white rabbit scrolls to the next section', async ({ page }) => {
    await page.goto('/');

    await page
      .locator('#home')
      .getByRole('button', { name: /follow the white rabbit/i })
      .click();

    // Projects can be taller than a phone screen, so check that its top arrives, not how much of it shows.
    await expect
      .poll(() =>
        page.locator(`#${SECTION_IDS.projects}`).evaluate((el) => el.getBoundingClientRect().top),
      )
      .toBeLessThan(2);
  });

  test('draws one page-wide rain canvas', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('canvas.fixed')).toHaveCount(1);
  });
});

test.describe('home with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('shows the whole terminal text without typing', async ({ page }) => {
    await page.goto('/');

    const paragraphs = page.getByRole('region', TERMINAL).locator('.sr-only p');
    await expect(paragraphs.first()).toBeAttached();
    const lines = await paragraphs.allTextContents();
    const lastLine = lines.at(-1) ?? '';
    expect(lastLine).not.toBe('');
    await expect(page.getByTestId('terminal-visible')).toContainText(lastLine);
  });
});
