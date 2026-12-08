import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { CONTACT_EMAIL } from '../src/consts/links.consts.ts';
import { SECTION_IDS } from '../src/consts/sections.consts.ts';

const TOP_TOLERANCE_PX = 80;
// The content file imports through the `@/` alias, which e2e cannot resolve; match its text loosely.
const RED_PILL = /red pill/i;
const BLUE_PILL = /blue pill/i;
const OPEN_DRAFT = /email draft/i;
const COPY_LINK = /copy the link/i;
const LINK_COPIED = /link copied/i;
const PANELS = [
  { name: 'red', pill: RED_PILL, command: '$ mail --compose' },
  { name: 'blue', pill: BLUE_PILL, command: '$ share --peer' },
];

test.describe('choose a pill', () => {
  test('the footer link glides to the section', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('contentinfo').scrollIntoViewIfNeeded();

    await page.getByRole('contentinfo').getByRole('link', { name: 'Choose a pill' }).click();

    await expect
      .poll(() =>
        page
          .locator(`#${SECTION_IDS.choosePill}`)
          .evaluate((section) => Math.abs(section.getBoundingClientRect().top)),
      )
      .toBeLessThan(TOP_TOLERANCE_PX);
  });

  test('the red pill opens an email draft', async ({ page }) => {
    await page.goto(`/#${SECTION_IDS.choosePill}`);
    await page.getByRole('button', { name: RED_PILL }).click();

    await expect(page.getByRole('link', { name: OPEN_DRAFT })).toHaveAttribute(
      'href',
      new RegExp(`^mailto:${CONTACT_EMAIL}\\?subject=`),
    );
  });

  test('the blue pill copies the link', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'clipboard permission is Chromium-only');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(`/#${SECTION_IDS.choosePill}`);
    await page.getByRole('button', { name: BLUE_PILL }).click();
    await page.getByRole('button', { name: COPY_LINK }).click();

    await expect(page.getByRole('status').filter({ hasText: LINK_COPIED })).toBeVisible();
  });

  for (const panel of PANELS) {
    test(`has no WCAG 2.1 AA violations with the ${panel.name} panel open`, async ({ page }) => {
      await page.goto(`/#${SECTION_IDS.choosePill}`);
      await page.getByRole('button', { name: panel.pill }).click();
      await expect(page.getByText(panel.command).first()).toBeAttached();

      const results = await new AxeBuilder({ page })
        .include(`#${SECTION_IDS.choosePill}`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      expect(results.violations).toEqual([]);
    });
  }
});
