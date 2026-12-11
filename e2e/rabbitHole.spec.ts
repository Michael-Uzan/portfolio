import { expect, test, type Page } from '@playwright/test';

test.use({ reducedMotion: 'no-preference' });

const JOURNEY_SEAM = '#journey + [data-seam="fall"]';

/** Scrolls so a fall seam is at `progress` of its ScrollTrigger range (top at 80% → bottom at 20%). */
async function scrollSeamTo(page: Page, selector: string, progress: number) {
  await page.evaluate(
    ([seamSelector, seamProgress]) => {
      const seam = document.querySelector<HTMLElement>(seamSelector);
      if (!seam) {
        throw new Error(`no seam at ${seamSelector}`);
      }
      const top = seam.getBoundingClientRect().top + window.scrollY;
      const start = top - window.innerHeight * 0.8;
      const range = seam.offsetHeight + window.innerHeight * 0.6;
      window.scrollTo(0, start + range * seamProgress);
    },
    [selector, progress] as const,
  );
}

function opacityOf(page: Page, selector: string) {
  return page.locator(selector).evaluate((el) => Number(getComputedStyle(el).opacity));
}

test('the rabbit is mid-fall in the Journey → Stack seam', async ({ page }) => {
  await page.goto('/');
  await page.locator(JOURNEY_SEAM).waitFor({ state: 'attached' });
  await scrollSeamTo(page, JOURNEY_SEAM, 0.5);
  await expect
    .poll(() => opacityOf(page, `${JOURNEY_SEAM} [data-falling-rabbit]`))
    .toBeGreaterThan(0.9);
});

test('the falling rabbit stays inside the black seam', async ({ page }) => {
  await page.goto('/');
  await page.locator(JOURNEY_SEAM).waitFor({ state: 'attached' });
  for (const progress of [0.2, 0.5, 0.8]) {
    await scrollSeamTo(page, JOURNEY_SEAM, progress);
    await expect
      .poll(() => opacityOf(page, `${JOURNEY_SEAM} [data-falling-rabbit]`))
      .toBeGreaterThan(0.9);
    const seamBox = await page.locator(JOURNEY_SEAM).boundingBox();
    const rabbitBox = await page.locator(`${JOURNEY_SEAM} [data-falling-rabbit]`).boundingBox();
    expect(rabbitBox?.y ?? 0).toBeGreaterThanOrEqual((seamBox?.y ?? 0) - 1);
    expect((rabbitBox?.y ?? 0) + (rabbitBox?.height ?? 0)).toBeLessThanOrEqual(
      (seamBox?.y ?? 0) + (seamBox?.height ?? 0) + 1,
    );
  }
});

test('the rabbit lands at the bottom of the land seam on the hand-off line', async ({ page }) => {
  await page.goto('/');
  const seam = page.locator('[data-seam="land"]');
  await seam.waitFor({ state: 'attached' });
  // Seam bottom one px above mid-screen: landing done, Journey's route not started yet.
  await page.evaluate(() => {
    const element = document.querySelector<HTMLElement>('[data-seam="land"]');
    if (!element) {
      throw new Error('no land seam');
    }
    const bottom = element.getBoundingClientRect().bottom + window.scrollY;
    window.scrollTo(0, bottom - window.innerHeight * 0.5 - 1);
  });
  const rabbit = page.locator('[data-seam="land"] [data-falling-rabbit]');
  await expect
    .poll(() => opacityOf(page, '[data-seam="land"] [data-falling-rabbit]'))
    .toBeGreaterThan(0.99);
  const seamBox = await seam.boundingBox();
  const rabbitBox = await rabbit.boundingBox();
  const rabbitBottom = (rabbitBox?.y ?? 0) + (rabbitBox?.height ?? 0);
  const seamBottom = (seamBox?.y ?? 0) + (seamBox?.height ?? 0);
  expect(Math.abs(rabbitBottom - seamBottom)).toBeLessThan(4);
});

test('Journey keeps its height as stations appear, so triggers below it stay put', async ({
  page,
}) => {
  await page.goto('/');
  const journey = page.locator('#journey');
  const height = () => journey.evaluate((el) => (el as HTMLElement).offsetHeight);
  const before = await height();
  await journey.evaluate((el) => {
    scrollTo(0, el.getBoundingClientRect().top + scrollY + (el as HTMLElement).offsetHeight / 2);
  });
  await expect(journey.getByText('Intel').first()).toBeVisible();
  await page.waitForTimeout(500);
  expect(await height()).toBe(before);
});

test('no rabbit seam between Home and Projects', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#projects')).toBeVisible();
  const before = page.locator('#projects').locator('xpath=preceding-sibling::*[1]');
  await expect(before).toHaveCount(1);
  await expect(before).not.toHaveAttribute('data-seam');
});

test('Projects comes before About, with a fall seam between them', async ({ page }) => {
  await page.goto('/');
  const next = page.locator('#projects + [data-seam="fall"] + section');
  await expect(next).toHaveAttribute('id', 'about');
});
