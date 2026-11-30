import { expect, test } from '@playwright/test';

const GROUP = { name: /stop bullet group \d+ of \d+/i };

// Reduced motion keeps the clusters still, so Playwright can click them.
test.describe('bullet time', () => {
  test.use({ reducedMotion: 'reduce' });

  test('clicking a cluster prints the next message and removes the cluster', async ({ page }) => {
    await page.goto('/');
    const groups = page.getByRole('button', GROUP);
    // The page is lazy-loaded: wait for the clusters before counting them.
    await expect(groups.first()).toBeAttached();
    const total = await groups.count();
    expect(total).toBeGreaterThan(0);

    await groups.first().scrollIntoViewIfNeeded();
    await groups.first().click();

    await expect(page.getByRole('region', { name: 'Terminal about Michael' })).toContainText(
      '$ whoami',
    );
    await expect(groups).toHaveCount(total - 1);
  });

  test('a press that is not a click does not stop a cluster', async ({ page }) => {
    await page.goto('/');
    const groups = page.getByRole('button', GROUP);
    // The page is lazy-loaded: wait for the clusters before counting them.
    await expect(groups.first()).toBeAttached();
    const total = await groups.count();
    await groups.first().scrollIntoViewIfNeeded();
    const box = await groups.first().boundingBox();
    expect(box).not.toBeNull();

    await page.mouse.move((box?.x ?? 0) + (box?.width ?? 0) / 2, (box?.y ?? 0) + 10);
    await page.mouse.down();
    await page.mouse.move(2, 2);
    await page.mouse.up();

    await expect(groups).toHaveCount(total);
    await expect(page.getByRole('region', { name: 'Terminal about Michael' })).not.toContainText(
      '$ whoami',
    );
  });
});
