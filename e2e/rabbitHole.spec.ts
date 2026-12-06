import { expect, test, type Page } from '@playwright/test';

test.use({ reducedMotion: 'no-preference' });

/** Scrolls so a fall seam is at `progress` of its ScrollTrigger range (top at 80% → bottom at 20%). */
async function scrollSeamTo(page: Page, kind: string, progress: number) {
  await page.evaluate(
    ([seamKind, seamProgress]) => {
      const seam = document.querySelector<HTMLElement>(`[data-seam="${seamKind}"]`);
      if (!seam) {
        throw new Error(`no ${seamKind} seam`);
      }
      const top = seam.getBoundingClientRect().top + window.scrollY;
      const start = top - window.innerHeight * 0.8;
      const range = seam.offsetHeight + window.innerHeight * 0.6;
      window.scrollTo(0, start + range * seamProgress);
    },
    [kind, progress] as const,
  );
}

function opacityOf(page: Page, selector: string) {
  return page.locator(selector).evaluate((el) => Number(getComputedStyle(el).opacity));
}

test('the rabbit is mid-fall in the Neo → Stack seam', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-seam="fall"]').waitFor({ state: 'attached' });
  await scrollSeamTo(page, 'fall', 0.5);
  await expect
    .poll(() => opacityOf(page, '[data-seam="fall"] [data-falling-rabbit]'))
    .toBeGreaterThan(0.9);
});

test('the falling rabbit stays inside the black seam', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-seam="fall"]').waitFor({ state: 'attached' });
  for (const progress of [0.2, 0.5, 0.8]) {
    await scrollSeamTo(page, 'fall', progress);
    await expect
      .poll(() => opacityOf(page, '[data-seam="fall"] [data-falling-rabbit]'))
      .toBeGreaterThan(0.9);
    const seamBox = await page.locator('[data-seam="fall"]').boundingBox();
    const rabbitBox = await page.locator('[data-seam="fall"] [data-falling-rabbit]').boundingBox();
    expect(rabbitBox?.y ?? 0).toBeGreaterThanOrEqual((seamBox?.y ?? 0) - 1);
    expect((rabbitBox?.y ?? 0) + (rabbitBox?.height ?? 0)).toBeLessThanOrEqual(
      (seamBox?.y ?? 0) + (seamBox?.height ?? 0) + 1,
    );
  }
});

test('the rabbit lands at the bottom of the last seam and stays', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-seam="land"]').waitFor({ state: 'attached' });
  await page.evaluate(() => {
    window.scrollTo(0, document.body.scrollHeight);
  });
  const rabbit = page.locator('[data-seam="land"] [data-falling-rabbit]');
  await expect.poll(() => opacityOf(page, '[data-seam="land"] [data-falling-rabbit]')).toBe(1);
  const seamBox = await page.locator('[data-seam="land"]').boundingBox();
  const rabbitBox = await rabbit.boundingBox();
  const rabbitBottom = (rabbitBox?.y ?? 0) + (rabbitBox?.height ?? 0);
  const seamBottom = (seamBox?.y ?? 0) + (seamBox?.height ?? 0);
  expect(Math.abs(rabbitBottom - seamBottom)).toBeLessThan(4);
});

test('no rabbit seam between Home and Bullet Time', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#bullet-time')).toBeVisible();
  const before = page.locator('#bullet-time').locator('xpath=preceding-sibling::*[1]');
  await expect(before).toHaveCount(1);
  await expect(before).not.toHaveAttribute('data-seam');
});
