import { expect, test } from '@playwright/test';
import { SECTION_IDS } from '../src/consts/sections.consts.ts';
import { shotPath } from './mobile.utils.ts';

const SETTLE_MS = 800;
const PILLS = ['red', 'blue'];

test('choose a pill: both pills and both choices fit the first screen', async ({
  page,
}, testInfo) => {
  await page.goto('/');
  const section = page.locator(`#${SECTION_IDS.choosePill}`);
  await section.evaluate((el) => {
    scrollTo(0, el.getBoundingClientRect().top + scrollY);
  });
  await page.waitForTimeout(SETTLE_MS);
  // Mobile emulation widens innerWidth to fit overflowing content, so compare to the real viewport.
  const viewport = page.viewportSize() ?? { width: 0, height: 0 };
  const targets = PILLS.flatMap((pill) => [
    section.locator(`[data-pill="${pill}"]`),
    section.getByRole('button', { name: new RegExp(`${pill} pill`, 'i') }),
  ]);
  await page.screenshot({ path: shotPath(testInfo.project.name, 'pill-first-screen') });

  for (const target of targets) {
    const box = (await target.boundingBox()) ?? { x: -1, y: 0, width: 0, height: Infinity };
    expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
  }
});

test('choose a pill: each panel fits the screen width', async ({ page }, testInfo) => {
  await page.goto('/');
  const section = page.locator(`#${SECTION_IDS.choosePill}`);
  const viewportWidth = page.viewportSize()?.width ?? 0;

  for (const pill of PILLS) {
    await section.getByRole('button', { name: new RegExp(`${pill} pill`, 'i') }).click();
    const panel = section.locator('#choose-pill-panel');
    await panel.scrollIntoViewIfNeeded();
    await page.waitForTimeout(SETTLE_MS);
    await page.screenshot({ path: shotPath(testInfo.project.name, `pill-${pill}-panel`) });
    const rightmost = await panel.evaluate((el) =>
      Math.max(
        ...[...el.querySelectorAll('*')].map((child) => child.getBoundingClientRect().right),
      ),
    );

    expect(rightmost - viewportWidth).toBeLessThanOrEqual(0);
  }
});
