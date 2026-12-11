import { expect, test, type Page } from '@playwright/test';
import { PWA_TEXT } from '../src/consts/pwa.consts.ts';

const BADGE = /works offline/;
const RECONNECT_VISIBLE_MS = 5000;

/** Waits for the service worker to be active, i.e. the first-visit precache is done. */
async function waitForWorker(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
}

test.describe('offline', () => {
  test('works offline after one visit', async ({ page, context }) => {
    await page.goto('/');
    await waitForWorker(page);
    await expect(page.getByRole('contentinfo').getByText(BADGE)).toBeVisible();

    await context.setOffline(true);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: 'Michael Uzan' })).toBeVisible();
    await expect(page.getByRole('status').getByText(PWA_TEXT.lost)).toBeVisible();

    await page.goto('/projects/trello-clone');
    await expect(page.getByRole('heading', { level: 1, name: 'Trello Clone' })).toBeVisible();
    await expect(page.getByText(PWA_TEXT.videoOffline)).toBeVisible();

    await page.goto('/projects/hlid');
    await expect(page.getByRole('heading', { level: 1, name: 'HLID' })).toBeVisible();
  });

  test('the tab from the first visit works offline without a reload', async ({
    page,
    context,
    isMobile,
  }) => {
    test.skip(isMobile, 'hover opens the card on desktop; phones use the sheet');
    await page.goto('/');
    await waitForWorker(page);
    await context.setOffline(true);

    const section = page.locator('#projects');
    await section.scrollIntoViewIfNeeded();
    await section.locator('[data-project-tile="hlid"]').hover();
    await page.getByRole('link', { name: /more details/i }).click();

    await expect(page.getByRole('heading', { level: 1, name: 'HLID' })).toBeVisible();
    await expect(page.getByRole('heading', { name: /something went wrong/i })).toHaveCount(0);
  });

  test('photos load offline in the tab from the first visit', async ({ page, context }) => {
    await page.goto('/');
    await waitForWorker(page);
    await context.setOffline(true);

    await page.locator('#bullet-time').scrollIntoViewIfNeeded();
    const photo = page.locator('#bullet-time img').first();

    await expect(photo).toBeVisible();
    await expect
      .poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth))
      .toBeGreaterThan(0);
  });

  test('announces the connection coming back, then hides it', async ({ page, context }) => {
    await page.goto('/');
    await waitForWorker(page);

    await context.setOffline(true);
    await expect(page.getByText(PWA_TEXT.lost)).toBeVisible();
    await context.setOffline(false);
    await expect(page.getByText(PWA_TEXT.reconnected)).toBeVisible();
    await expect(page.getByText(PWA_TEXT.reconnected)).toBeHidden({
      timeout: RECONNECT_VISIBLE_MS,
    });
  });

  test('never precaches video, and falls back to index.html', async ({ request }) => {
    const worker = await (await request.get('/sw.js')).text();

    expect(worker).not.toContain('.mp4');
    expect(worker).toContain('createHandlerBoundToURL');
  });

  test('a new worker waits for tabs to close: skipWaiting only on a message', async ({
    request,
  }) => {
    const worker = await (await request.get('/sw.js')).text();

    expect(worker.match(/skipWaiting/g)).toHaveLength(1);
    expect(worker).toMatch(/"SKIP_WAITING"===\w+\.data\.type&&self\.skipWaiting\(\)/);
  });

  test('robots.txt and sitemap.xml are still the real files with the worker active', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForWorker(page);

    await page.goto('/robots.txt');
    await expect(page.locator('body')).toContainText('User-agent');
    await page.goto('/sitemap.xml');
    await expect(page.locator('body')).not.toContainText('Michael Uzan');
  });

  test('shows no install popup or Install button on a first visit', async ({ page }) => {
    await page.goto('/');
    await waitForWorker(page);

    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('button', { name: PWA_TEXT.install })).toHaveCount(0);
  });
});
