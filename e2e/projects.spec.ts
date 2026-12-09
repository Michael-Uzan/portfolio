import { expect, test, type Page } from '@playwright/test';
import { SECTION_IDS } from '../src/consts/sections.consts.ts';

const TILE_COUNT = 8;
const HEADING_NAME = 'PICK A PROGRAM TO LOAD';
const BACK_NAME = /back to projects/i;

/** The section heading is on screen (scroll restoration or the hash scroll put it there). */
async function expectHeadingInView(page: Page): Promise<void> {
  await expect(
    page.locator(`#${SECTION_IDS.projects}`).getByRole('heading', { name: HEADING_NAME }),
  ).toBeInViewport();
}

test.describe('projects', () => {
  test('a card opens the project page and Back returns to the section', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'hover opens the card on desktop; phones use the sheet (mobile-projects)');
    await page.goto('/');
    const section = page.locator(`#${SECTION_IDS.projects}`);
    await section.scrollIntoViewIfNeeded();
    await expect(section.locator('[data-project-tile]')).toHaveCount(TILE_COUNT);

    await section.locator('[data-project-tile="hlid"]').hover();
    await page.getByRole('link', { name: /open project/i }).click();
    await expect(page).toHaveURL(/\/projects\/hlid$/);
    await expect(page.getByRole('heading', { level: 1, name: 'HLID' })).toBeVisible();

    await page.getByRole('link', { name: BACK_NAME }).click();
    await expect(page).toHaveURL(/\/(#projects)?$/);
    await expectHeadingInView(page);
  });

  test('a direct visit goes Back to /#projects', async ({ page }) => {
    await page.goto('/projects/hlid');
    await page.getByRole('link', { name: BACK_NAME }).click();

    await expect(page).toHaveURL(/\/#projects$/);
    await expectHeadingInView(page);
  });

  test('footer Projects from a project page scrolls home to the section', async ({ page }) => {
    await page.goto('/projects/trello-clone');
    const footer = page.getByRole('contentinfo');
    await footer.scrollIntoViewIfNeeded();
    await footer.getByRole('link', { name: 'Projects' }).click();

    await expect(page).toHaveURL(/\/#projects$/);
    await expectHeadingInView(page);
  });

  test('an unknown project shows the 404 page', async ({ page }) => {
    await page.goto('/projects/nope');

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: 'HLID' })).toHaveCount(0);
    await expect(page.getByText(/404/).first()).toBeVisible();
  });
});
