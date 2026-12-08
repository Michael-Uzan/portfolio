import { expect, test, type Page } from '@playwright/test';

test.use({ reducedMotion: 'no-preference' });

function topOf(page: Page, selector: string) {
  return page.locator(selector).evaluate((element) => element.getBoundingClientRect().top);
}

function scrollToTopOf(page: Page, selector: string) {
  return page.locator(selector).evaluate((element) => {
    element.scrollIntoView({ behavior: 'instant' });
  });
}

test('the About rabbit scrolls to Journey', async ({ page }) => {
  await page.goto('/');
  await scrollToTopOf(page, '#about');
  await page
    .locator('#about')
    .getByRole('button', { name: /follow the white rabbit/i })
    .click();

  await expect.poll(async () => Math.abs(await topOf(page, '#journey'))).toBeLessThan(2);
});

test('About animations replay after leaving the section', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('#about .about-card').first();

  await scrollToTopOf(page, '#about');
  await expect(card).toHaveAttribute('data-state', 'play');

  await scrollToTopOf(page, '#stack-invaders');
  await expect(card).toHaveAttribute('data-state', 'hidden');

  await scrollToTopOf(page, '#about');
  await expect(card).toHaveAttribute('data-state', 'play');
});

test('Journey fades to black while its end is still on screen', async ({ page }) => {
  await page.goto('/');
  await page.locator('#journey').waitFor({ state: 'attached' });
  // Section bottom a twentieth from the screen top: past the end of the fade.
  await page.evaluate(() => {
    const section = document.querySelector<HTMLElement>('#journey');
    const bottom = (section?.getBoundingClientRect().bottom ?? 0) + window.scrollY;
    window.scrollTo(0, bottom - window.innerHeight * 0.05);
  });

  const veil = page.locator('#journey > [aria-hidden="true"].bg-black');
  await expect
    .poll(() => veil.evaluate((element) => Number(getComputedStyle(element).opacity)))
    .toBeGreaterThan(0.99);
});
