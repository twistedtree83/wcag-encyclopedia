import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { LEARNING_PATH } from '../src/criteria/structure';
import { SITE_TAGS } from './labs/support';
import { open, whenReady } from './support/open';

/**
 * The quick check, "Does this pass?" (#116), proven on 1.4.3: the answer is in the static page,
 * a real button reveals it from the keyboard, the reveal is announced in a polite live region,
 * the verdict is a word and a glyph, and nothing is kept.
 */

const PAGE = '/criteria/1.4.3/';

const section = (page: Page) => page.getByRole('region', { name: 'Does this pass?' });
const button = (page: Page) => section(page).getByRole('button', { name: 'Show the answer' });

test.describe('before any script runs', () => {
  test.use({ javaScriptEnabled: false });

  test('the question and the answer are both on the page, with no dead button', async ({ page }) => {
    const response = await page.goto(PAGE);
    expect(response?.status()).toBe(200);
    await expect(section(page)).toContainText('Does it pass 1.4.3?');
    await expect(section(page)).toContainText('4.54 : 1');
    await expect(section(page).getByText('Passes 1.4.3')).toBeVisible();
    await expect(section(page).getByRole('button')).toHaveCount(0);
  });
});

test('the button reveals the answer from the keyboard, announced politely', async ({ page }) => {
  await open(page, PAGE);
  const region = section(page).locator('[aria-live="polite"]');
  await expect(region).toHaveCount(1);
  await expect(region).toBeEmpty();
  await expect(button(page)).toHaveAttribute('aria-expanded', 'false');
  await expect(button(page)).toHaveAttribute('aria-controls', (await region.getAttribute('id'))!);

  // Reach it by Tab, the way a keyboard user would.
  await section(page).getByRole('heading', { name: 'Does this pass?' }).click();
  let reached = false;
  for (let i = 0; i < 10 && !reached; i++) {
    await page.keyboard.press('Tab');
    reached = await button(page).evaluate((el) => el === document.activeElement);
  }
  expect(reached, 'Tab reaches the Show the answer button').toBe(true);

  await page.keyboard.press('Enter');
  const open_ = section(page).getByRole('button', { name: 'Hide the answer' });
  await expect(open_).toBeFocused();
  await expect(open_).toHaveAttribute('aria-expanded', 'true');
  await expect(region).toContainText('Passes 1.4.3');
  await expect(region).toContainText('4.54 : 1');

  await page.keyboard.press('Space');
  await expect(button(page)).toHaveAttribute('aria-expanded', 'false');
  await expect(region).toBeEmpty();
});

test('the verdict reads as a word and a glyph, in greyscale too', async ({ page }) => {
  await open(page, PAGE);
  await button(page).press('Enter');
  await page.addStyleTag({ content: 'html { filter: grayscale(1); }' });
  const verdict = section(page).locator('.quick__verdict');
  await expect(verdict).toHaveText('Passes 1.4.3');
  await expect(verdict.locator('svg')).toBeVisible();
});

test('nothing about the quick check is kept: no storage, no URL, closed again on reload', async ({ page }) => {
  await open(page, PAGE);
  const before = await page.evaluate(() => ({ local: { ...localStorage }, session: { ...sessionStorage } }));
  await button(page).press('Enter');
  await expect(section(page).getByRole('button', { name: 'Hide the answer' })).toBeVisible();
  const after = await page.evaluate(() => ({ local: { ...localStorage }, session: { ...sessionStorage } }));
  expect(after).toEqual(before);
  expect(new URL(page.url()).pathname + new URL(page.url()).search + new URL(page.url()).hash).toBe(PAGE);

  await page.reload();
  await whenReady(page);
  await expect(button(page)).toHaveAttribute('aria-expanded', 'false');
  await expect(section(page).locator('[aria-live="polite"]')).toBeEmpty();
});

for (const { num } of LEARNING_PATH) {
  test(`${num} passes axe with its answer revealed`, async ({ page }) => {
    await open(page, `/criteria/${num}/`);
    await button(page).press('Enter');
    await expect(section(page).getByRole('button', { name: 'Hide the answer' })).toBeVisible();
    const results = await new AxeBuilder({ page }).include('section[aria-labelledby="quick-check-title"]').withTags(SITE_TAGS).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
}
