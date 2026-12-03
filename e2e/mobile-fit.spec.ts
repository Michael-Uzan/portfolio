import { expect, test, type Page } from '@playwright/test';
import { SECTION_IDS } from '../src/consts/sections.consts.ts';

const SHOTS_DIR = 'test-results/mobile';
const SETTLE_MS = 800;
/** Scroll positions, in viewport heights, for the Home fade screenshots. */
const FADE_STEPS = [0.3, 0.6];
/** The hero must fill at least this share of the screen height, so it never looks tiny on tall phones. */
const MIN_FILL = 0.7;
/** The arena must keep at least this share of the screen height, or there is no room to play. */
const MIN_ARENA = 0.4;
const PLAY_MS = 2500;
const MIN_TAGS = 5;
const KILL_TIMEOUT_MS = 45_000;
const SHOT_GAP_MS = 130;
const SHOTS_PER_VISIT = 4;
const RABBIT = { name: /follow the white rabbit/i };
const CHUNK_MS = 10_000;
const MAX_CHUNKS = 12;
const ONE_LINE_RATIO = 1.6;
/** Largest drift of a bullet group (`BULLET_GROUP.driftPx` max); the config imports `@/` paths e2e can't resolve. */
const MAX_DRIFT_PX = 16;

function shotPath(project: string, name: string): string {
  return `${SHOTS_DIR}/${project.replaceAll(/\W+/g, '-')}--${name}.png`;
}

/** Shoots the lowest visible bug until the strip holds `count` tags (bugs fall slowly, so this converges). */
async function killBugsUntil(page: Page, count: number): Promise<void> {
  const tags = page.locator('#stack-invaders [aria-label="Unlocked stack"] li:not([aria-hidden])');
  const deadline = Date.now() + KILL_TIMEOUT_MS;

  while ((await tags.count()) < count && Date.now() < deadline) {
    const target = await page.evaluate(() => {
      const arena = document.querySelector('#stack-invaders [aria-label^="Game arena"]');
      const box = arena?.getBoundingClientRect();
      const centres = [...(arena?.querySelectorAll(':scope > div:has(> .si-bug-body)') ?? [])]
        .filter((el) => !el.hasAttribute('data-dead'))
        .map((el) => el.getBoundingClientRect())
        .filter((rect) => box && rect.top > box.top && rect.bottom < box.bottom - 60)
        .map((rect) => ({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }));

      return centres.sort((a, b) => b.y - a.y).at(0) ?? null;
    });
    for (let shot = 0; target && shot < SHOTS_PER_VISIT; shot++) {
      await page.mouse.click(target.x, target.y);
      await page.waitForTimeout(SHOT_GAP_MS);
    }
    await page.waitForTimeout(SHOT_GAP_MS);
  }
}

test.describe('fits on phones', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
  });

  test('first screen shows the whole hero, rabbit included', async ({ page }, testInfo) => {
    const rabbit = page.getByRole('button', RABBIT);
    await expect(rabbit).toBeVisible();
    const box = await rabbit.boundingBox();
    const viewport = page.viewportSize();
    await page.screenshot({ path: shotPath(testInfo.project.name, '0-home') });

    expect(box).not.toBeNull();
    expect(viewport).not.toBeNull();
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(viewport?.height ?? 0);
  });

  test('the hero fills most of the screen height', async ({ page }) => {
    const content = page.locator('[data-home-content]');
    const box = await content.boundingBox();
    const viewport = page.viewportSize();

    expect(box).not.toBeNull();
    expect(viewport).not.toBeNull();
    expect((box?.height ?? 0) / (viewport?.height ?? 1)).toBeGreaterThanOrEqual(MIN_FILL);
  });

  test('no section scrolls sideways', async ({ page }, testInfo) => {
    const sections = page.locator('body section[aria-labelledby]:not(section section)');
    const count = await sections.count();

    for (let index = 0; index < count; index++) {
      const top = await sections
        .nth(index)
        .evaluate((el) => el.getBoundingClientRect().top + scrollY);
      await page.evaluate((y) => {
        scrollTo(0, y);
      }, top);
      await page.waitForTimeout(SETTLE_MS);
      await page.screenshot({ path: shotPath(testInfo.project.name, `${index + 1}-section`) });
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('Home fades to black on the way to the next section', async ({ page }, testInfo) => {
    await expect(page.locator(`#${SECTION_IDS.bulletTime}`)).toBeAttached();

    for (const [step, ratio] of FADE_STEPS.entries()) {
      await page.evaluate((fraction) => {
        scrollTo(0, innerHeight * fraction);
      }, ratio);
      await page.waitForTimeout(SETTLE_MS);
      await page.screenshot({ path: shotPath(testInfo.project.name, `0-home-fade-${step}`) });
    }
  });

  test('bullet groups stay above the terminal, drift included', async ({ page }) => {
    const section = page.locator(`#${SECTION_IDS.bulletTime}`);
    await section.evaluate((el) => {
      scrollTo(0, el.getBoundingClientRect().top + scrollY);
    });
    const terminal = section.getByRole('region', { name: 'Terminal about Michael' });
    await expect(terminal).toBeVisible();
    await page.waitForTimeout(SETTLE_MS);
    const terminalTop = (await terminal.boundingBox())?.y ?? 0;
    const groupBottoms = await section
      .locator('[data-group]')
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().bottom));

    expect(groupBottoms.length).toBeGreaterThan(0);
    expect(Math.max(...groupBottoms) + MAX_DRIFT_PX).toBeLessThanOrEqual(terminalTop);
  });

  test('stack invaders fits: title, HUD, arena, start text, tag strip', async ({
    page,
  }, testInfo) => {
    test.setTimeout(KILL_TIMEOUT_MS + 30_000);
    const section = page.locator(`#${SECTION_IDS.stackInvaders}`);
    await section.scrollIntoViewIfNeeded();
    await page.waitForTimeout(SETTLE_MS);
    const viewport = page.viewportSize();
    const title = page.locator('#stack-invaders-title');
    const lines = await title.evaluate(
      (el) => el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight),
    );
    const arena = await page.getByRole('button', { name: /game arena/i }).boundingBox();
    const hud = page.locator(`#${SECTION_IDS.stackInvaders}`).getByText(/^SCORE/);
    const score = await hud.boundingBox();
    const hull = await hud.page().getByRole('meter', { name: 'Hull' }).locator('..').boundingBox();
    const startText = await page
      .getByRole('button', { name: /wake up, visitor/i })
      .evaluate((el) =>
        [...el.querySelectorAll('span')].every((span) => span.scrollWidth <= span.clientWidth),
      );
    const strip = page.getByRole('list', { name: 'Unlocked stack' });
    const boxHeight = () => strip.evaluate((el) => el.getBoundingClientRect().height);
    const heightBefore = await boxHeight();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await page.screenshot({ path: shotPath(testInfo.project.name, 'stack-invaders-start') });
    await page.getByRole('button', { name: /wake up, visitor/i }).click();
    await page.waitForTimeout(PLAY_MS);
    await page.screenshot({ path: shotPath(testInfo.project.name, 'stack-invaders-playing') });
    await killBugsUntil(page, MIN_TAGS);
    await page.screenshot({ path: shotPath(testInfo.project.name, 'stack-invaders-tags') });
    const tagCount = await strip.locator('li:not([aria-hidden])').count();
    const heightAfter = await boxHeight();
    const rowHeight = await strip
      .locator('li:not([aria-hidden])')
      .first()
      .evaluate((li) => li.getBoundingClientRect().height);
    const noScroll = await strip.evaluate(
      (el) => el.scrollWidth <= el.clientWidth && getComputedStyle(el).overflowX !== 'auto',
    );

    expect(tagCount).toBeGreaterThanOrEqual(MIN_TAGS);
    expect(heightAfter).toBe(heightBefore);
    expect(heightBefore).toBeGreaterThanOrEqual(rowHeight * 2);
    expect(heightBefore).toBeLessThan(rowHeight * 3);
    expect(noScroll).toBe(true);
    expect(lines).toBeLessThan(1.5);
    expect(startText).toBe(true);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(score?.x ?? -1).toBeGreaterThanOrEqual(0);
    expect((score?.x ?? 0) + (score?.width ?? 0)).toBeLessThanOrEqual(viewport?.width ?? 0);
    expect(hull?.x ?? -1).toBeGreaterThanOrEqual(0);
    expect((hull?.x ?? 0) + (hull?.width ?? 0)).toBeLessThanOrEqual(viewport?.width ?? 0);
    expect((arena?.height ?? 0) / (viewport?.height ?? 1)).toBeGreaterThanOrEqual(MIN_ARENA);
  });

  test('the failed-screen rabbit button is one line and not clipped', async ({
    page,
  }, testInfo) => {
    await page.clock.install();
    await page.reload();
    const section = page.locator(`#${SECTION_IDS.stackInvaders}`);
    await section.scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: /wake up, visitor/i }).click();
    const failure = page.getByText('SYSTEM FAILURE');
    for (let chunk = 0; chunk < MAX_CHUNKS && !(await failure.isVisible()); chunk++) {
      await page.clock.runFor(CHUNK_MS);
    }
    await expect(failure).toBeVisible();
    const metrics = await section.getByRole('button', RABBIT).evaluate((el) => {
      const style = getComputedStyle(el);
      const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);

      return {
        height: el.getBoundingClientRect().height,
        width: el.getBoundingClientRect().width,
        line: parseFloat(style.lineHeight),
        padding,
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
      };
    });
    testInfo.annotations.push({ type: 'rabbit-width', description: String(metrics.width) });
    await page.screenshot({ path: shotPath(testInfo.project.name, 'stack-invaders-failed') });

    expect(metrics.height).toBeLessThan(metrics.line * ONE_LINE_RATIO + metrics.padding);
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth);
  });
});
