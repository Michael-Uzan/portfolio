import { expect, test, type Page } from '@playwright/test';

function stations(page: Page) {
  return page.getByRole('list', { name: 'Career milestones' }).getByRole('button');
}

test.describe('journey', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('shows the heading', async ({ page }) => {
    await page.goto('/');
    await page.locator('#journey').scrollIntoViewIfNeeded();
    await expect(
      page.getByRole('heading', { level: 2, name: 'DECODE MY CAREER PATH' }),
    ).toBeVisible();
  });

  test('walking to station 4 turns passed segments into binary', async ({ page }) => {
    await page.goto('/');
    await page.locator('#journey').scrollIntoViewIfNeeded();
    const fourth = stations(page).nth(3);
    await fourth.click();
    await expect(fourth).toHaveAttribute('aria-current', 'step', { timeout: 10_000 });

    const binaries = page.locator('#journey [data-binary]');
    for (const index of [0, 1, 2, 3]) {
      await expect(binaries.nth(index)).not.toHaveText('');
    }
    await expect(binaries.nth(5)).toHaveText('');
    await expect(page.getByText('$ cat coding-academy.log')).toBeVisible();
  });

  test('the last stop types its card', async ({ page }) => {
    await page.goto('/');
    await page.locator('#journey').scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: "What's next" }).click();
    await expect(page.getByText('$ ./whats-next --decrypt')).toBeVisible({ timeout: 10_000 });
  });

  test('only one rabbit after the hand-off', async ({ page }) => {
    await page.goto('/');
    await page.locator('#journey').scrollIntoViewIfNeeded();
    await stations(page).nth(1).click();
    await expect(stations(page).nth(1)).toHaveAttribute('aria-current', 'step', {
      timeout: 10_000,
    });

    await expect(page.locator('[data-seam="land"] [data-falling-rabbit]')).toHaveCSS(
      'visibility',
      'hidden',
    );
    await expect(page.locator('[data-route-rabbit]')).toHaveCSS('opacity', '1');
  });
});

test.describe('not found', () => {
  test('unknown routes show the 404 page', async ({ page }) => {
    await page.goto('/no-such-page');
    await expect(page.getByRole('heading', { level: 1, name: '404' })).toBeVisible();
    await page.getByRole('link', { name: /back to the journey/i }).click();
    await expect(page).toHaveURL('/');
  });
});

test.describe('journey with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('shows the whole route, the first card and the ending', async ({ page }) => {
    await page.goto('/');
    await page.locator('#journey').scrollIntoViewIfNeeded();
    await expect(
      page.getByRole('heading', { level: 2, name: 'DECODE MY CAREER PATH' }),
    ).toBeVisible();
    await expect(page.locator('#journey [data-binary]').first()).not.toHaveText('');
    await expect(stations(page).first()).toHaveAttribute('aria-current', 'step');
    await page.getByRole('button', { name: "What's next" }).click();
    await expect(page.getByText('ACCESS PENDING…', { exact: true })).toBeVisible();
  });
});
