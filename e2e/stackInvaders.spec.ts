import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const START = { name: /wake up, visitor/i };
const CHUNK_MS = 10_000;
const MAX_CHUNKS = 12;

test.describe('stack invaders', () => {
  test('sits between the journey and projects, with rabbit seams', async ({ page }) => {
    await page.goto('/');
    const next = page.locator('#journey + [data-seam="fall"] + section');
    await expect(next).toHaveAttribute('id', 'stack-invaders');
    const after = page.locator('#stack-invaders + [data-seam="fall"] + section');
    await expect(after).toHaveAttribute('id', 'projects');
    const last = page.locator('#projects + [data-seam="fall"] + section');
    await expect(last).toHaveAttribute('id', 'bullet-time');
  });

  test('the first click already fires a laser', async ({ page }) => {
    await page.goto('/');
    const start = page.getByRole('button', START);
    await start.scrollIntoViewIfNeeded();
    await start.click({ position: { x: 100, y: 50 } });
    await expect(page.locator('#stack-invaders [data-laser]:not([hidden])')).not.toHaveCount(0);
  });

  test('start, click fires a laser', async ({ page }) => {
    await page.goto('/');
    const start = page.getByRole('button', START);
    await start.scrollIntoViewIfNeeded();
    await start.click();
    const arena = page.getByRole('button', { name: /fire/i });
    await arena.click({ position: { x: 100, y: 50 } });
    await expect(page.locator('#stack-invaders [data-laser]:not([hidden])')).not.toHaveCount(0);
  });

  test('axe clean on start and after a failed game', async ({ page }) => {
    await page.clock.install();
    await page.goto('/');
    const start = page.getByRole('button', START);
    await start.scrollIntoViewIfNeeded();
    const scan = () =>
      new AxeBuilder({ page }).include('#stack-invaders').withTags(AXE_TAGS).analyze();
    expect((await scan()).violations).toEqual([]);
    const section = page.locator('#stack-invaders');
    const counter = section.getByText(/^0\/\d+$/);
    const zeroCount = await counter.textContent();
    await start.click();
    const failure = page.getByText('SYSTEM FAILURE');
    for (let chunk = 0; chunk < MAX_CHUNKS && !(await failure.isVisible()); chunk++) {
      await page.clock.runFor(CHUNK_MS);
    }
    await expect(failure).toBeVisible();
    expect((await scan()).violations).toEqual([]);
    await section.getByRole('button', { name: 'Follow the white rabbit', exact: true }).click();
    await expect(section.getByRole('meter', { name: 'Hull' })).toHaveAttribute(
      'aria-valuenow',
      '100',
    );
    await expect(section.getByText('100%', { exact: true })).toBeVisible();
    await expect(counter).toHaveText(zeroCount ?? '');
    await expect(section.getByText('SCORE 00000')).toBeVisible();
  });

  test('Enter on the focused arena fires a laser', async ({ page }) => {
    await page.goto('/');
    const start = page.getByRole('button', START);
    await start.scrollIntoViewIfNeeded();
    await start.click();
    const arena = page.getByRole('button', { name: /fire/i });
    await expect(arena).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#stack-invaders [data-laser]:not([hidden])')).not.toHaveCount(0);
  });

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('shows the static stack, axe clean', async ({ page }) => {
      await page.goto('/');
      await expect(page.getByText("Motion is off. Here's the stack.")).toBeAttached();
      expect(
        (await new AxeBuilder({ page }).include('#stack-invaders').withTags(AXE_TAGS).analyze())
          .violations,
      ).toEqual([]);
    });
  });
});
