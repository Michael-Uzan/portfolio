import { expect, test } from '@playwright/test';

test.describe('home', () => {
  test('shows the name, contact links and the terminal message', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1, name: 'Michael Uzan' })).toBeVisible();
    for (const name of ['LinkedIn', 'Email', 'GitHub']) {
      await expect(
        page.getByRole('list', { name: 'Contact links' }).getByRole('link', { name }),
      ).toBeVisible();
    }
    await expect(page.getByRole('region', { name: /message from the matrix/i })).toContainText(
      'Knock, knock, Human.',
    );
  });

  test('draws one decorative rain canvas', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('canvas')).toHaveCount(1);
  });
});

test.describe('home with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('shows the whole terminal text without typing', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByTestId('terminal-visible')).toContainText('Knock, knock, Human.');
  });
});
