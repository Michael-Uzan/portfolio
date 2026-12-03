import { expect, test, type Page } from '@playwright/test';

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

test.describe('neo decode', () => {
  const section = (page: Page) => page.getByRole('region', { name: 'FREEZE THEM TO MEET ME' });

  test('covers Neo as the section enters and clears it once in view', async ({ page }) => {
    await page.goto('/');
    const canvas = section(page).locator('canvas');
    await expect(canvas).toHaveCount(1);
    const centerAlpha = () =>
      canvas.evaluate((element: HTMLCanvasElement) => {
        const ctx = element.getContext('2d');
        const pixel = ctx?.getImageData(element.width / 2, element.height / 2, 1, 1).data;

        return pixel?.[3] ?? -1;
      });

    await expect.poll(centerAlpha).toBe(255);
    await section(page).evaluate((element) => {
      window.scrollTo(
        0,
        element.getBoundingClientRect().top + window.scrollY + window.innerHeight / 2,
      );
    });
    await expect.poll(centerAlpha).toBe(0);
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('shows Neo without the cover', async ({ page }) => {
      await page.goto('/');
      await expect(section(page)).toBeAttached();

      await expect(section(page).locator('canvas')).toHaveCount(0);
    });
  });
});
