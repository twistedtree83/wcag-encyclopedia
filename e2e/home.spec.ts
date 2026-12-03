import { test, expect, type Page } from '@playwright/test';
import { open as openPage, whenReady } from './support/open';

/**
 * Home (R-08, spec #98, design guide §9.1): the hero, then eight sections in order, each part
 * working where it was built for the other pages, and the layout at 1440px and 390px in both
 * themes.
 */

const SECTIONS = [
  'What is WCAG?',
  'Start here',
  'Four principles',
  'Try it: fade the text',
  'Done well, done badly',
  'All criteria',
  'New in 2.2',
  'This site meets the criteria it explains.',
];

const open = (page: Page, url = '/') => openPage(page, url);

const overflows = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

test.describe('before any script runs', () => {
  test.use({ javaScriptEnabled: false });

  test('the eight sections are in the markup, in order', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toHaveText('Build websites everyone can use');
    await expect(page.locator('main h2')).toHaveText(SECTIONS);
  });
});

test('logs no hydration errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  expect(errors).toEqual([]);
});

test('skips no heading levels', async ({ page }) => {
  await open(page);
  const levels = await page
    .locator('h1, h2, h3, h4, h5, h6')
    .evaluateAll((els) => els.map((el) => Number(el.tagName[1])));
  expect(levels[0]).toBe(1);
  for (let i = 1; i < levels.length; i++) {
    expect(levels[i]! - levels[i - 1]!, `heading ${i} skips a level`).toBeLessThanOrEqual(1);
  }
});

test('no element id appears twice, with two labs on the page', async ({ page }) => {
  await open(page);
  const duplicates = await page.evaluate(() => {
    const ids = [...document.querySelectorAll('[id]')].map((el) => el.id);
    return ids.filter((id, i) => ids.indexOf(id) !== i);
  });
  expect(duplicates).toEqual([]);
});

test('Start here takes the reader to the learning path, six steps in order', async ({ page }) => {
  await open(page);
  await page.getByRole('link', { name: /^Start here/ }).click();
  await expect(page).toHaveURL(/#start$/);
  const steps = page.locator('#start .path a');
  await expect(steps.locator('.num')).toHaveText(['1.1.1', '1.4.3', '2.1.1', '2.4.7', '1.3.1', '3.3.2']);
  await steps.first().click();
  await expect(page).toHaveURL(/\/criteria\/1\.1\.1\/$/);
});

test('the colour check works below the pairs heading, not in the hero', async ({ page }) => {
  await open(page);
  await expect(page.locator('.hero .chk')).toHaveCount(0);
  const check = page.locator('#pairs #hc');
  await expect(check.locator('.score')).toContainText('11.74');
  await check.getByLabel('Text colour hex code').fill('#FFFFFF');
  await expect(check.locator('.score')).not.toContainText('11.74');
});

test('Try it in the colour check loads the bad pair into the check and focuses it', async ({
  page,
}) => {
  await open(page);
  await page.getByRole('button', { name: /^Try it in the colour check\s*: White on yellow$/ }).click();
  await expect(page.locator('#hc-fg')).toBeFocused();
  await expect(page.locator('#hc-fg')).toHaveValue('#FFFFFF');
});

test('each principle card is one link to All criteria filtered to that principle', async ({
  page,
}) => {
  await open(page);
  const cards = page.locator('.princ a');
  await expect(cards).toHaveCount(4);
  await expect(cards.locator('.mark')).toHaveText(['1', '2', '3', '4']);
  await expect(cards.locator('.shape')).toHaveCount(0);
  await cards.nth(1).click();
  await expect(page).toHaveURL(/\/criteria\/\?p=2$/);
  await whenReady(page);
  await expect(page.getByRole('button', { name: 'Operable' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.locator('.count')).toHaveText('Showing 20 of 55 criteria.');
});

test('the index shows no cards until a search or chip, then every match', async ({ page }) => {
  await open(page);
  const index = page.locator('#index');
  const seeAll = index.getByRole('link', { name: 'Browse all 55 criteria' });
  await expect(index.getByRole('searchbox', { name: 'Search criteria' })).toBeVisible();
  await expect(index.locator('.grid > li')).toHaveCount(0);
  await expect(index.locator('.count')).toHaveText('Search, or pick a principle or level, to list criteria.');
  await expect(seeAll).toHaveAttribute('href', 'criteria/');

  await index.getByRole('button', { name: 'Understandable' }).click();
  await expect(index.locator('.grid > li')).toHaveCount(13);
  await expect(index.locator('.count')).toHaveText('Showing 13 of 55 criteria.');
  // "Browse all" opens all 55, whatever the panel holds.
  await expect(seeAll).toHaveAttribute('href', 'criteria/');

  await index.getByRole('button', { name: 'All', exact: true }).first().click();
  await index.getByLabel('Search criteria').fill('focus');
  await expect(index.locator('.count')).toHaveText(/^Showing \d+ of 55 criteria\.$/);
  const n = Number((await index.locator('.count').textContent())!.match(/\d+/)![0]);
  expect(n).toBeGreaterThan(0);
  await expect(index.locator('.grid > li')).toHaveCount(n);
  await expect(seeAll).toHaveAttribute('href', 'criteria/');
  // Home's filter state is not mirrored to the URL.
  expect(new URL(page.url()).search).toBe('');
});

test('typing a word gives one count announcement, after typing stops', async ({ page }) => {
  await open(page);
  const index = page.locator('#index');
  // Record every text the polite region takes from here on.
  await index.locator('.count').evaluate((el) => {
    const seen: string[] = [];
    (window as unknown as { seen: string[] }).seen = seen;
    new MutationObserver(() => seen.push(el.textContent ?? '')).observe(el, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  });
  await index.getByRole('searchbox', { name: 'Search criteria' }).pressSequentially('focus', { delay: 100 });
  // The cards follow each keystroke; the count line waits.
  await expect(index.locator('.grid > li').first()).toBeVisible();
  await expect(index.locator('.count')).toHaveText(/^Showing \d+ of 55 criteria\.$/);
  await page.waitForTimeout(700);
  const seen = await page.evaluate(() => (window as unknown as { seen: string[] }).seen);
  expect(new Set(seen).size, seen.join(' | ')).toBe(1);
});

test('with no match, the clear button empties the panel and returns focus to the search', async ({
  page,
}) => {
  await open(page);
  const index = page.locator('#index');
  const search = index.getByRole('searchbox', { name: 'Search criteria' });
  await search.fill('zzzz');
  const empty = index.locator('.empty');
  const count = index.locator('.count');
  await expect(empty.locator('p')).toHaveText(
    'Nothing matches “zzzz”. Try a number such as 2.4, or a shorter word.',
  );
  // Only text is set, so neither the message nor the button names filters.
  const clearSearch = empty.getByRole('button', { name: 'Clear search', exact: true });
  await expect(clearSearch).toHaveClass('btn p');
  await expect(index.getByRole('link', { name: 'Browse all 55 criteria' })).toHaveClass('btn o');
  // The live region carries the hint as well as the count.
  await expect(count).toHaveText(
    'Showing 0 of 55 criteria. Try a number such as 2.4, or a shorter word.',
  );

  await index.getByRole('group', { name: 'Level' }).getByRole('button', { name: 'AA', exact: true }).click();
  await expect(empty).toContainText('fewer filters');
  await expect(count).toContainText('fewer filters');
  await empty.getByRole('button', { name: 'Clear search and filters' }).click();

  await expect(search).toHaveValue('');
  await expect(search).toBeFocused();
  await expect(index.locator('.empty')).toHaveCount(0);
  await expect(index.locator('button[aria-pressed="true"]')).toHaveText(['All', 'All']);
  // The idle line fills the polite region, so the clear is spoken and the space is explained.
  await expect(count).toHaveAttribute('aria-live', 'polite');
  await expect(count).toHaveText('Search, or pick a principle or level, to list criteria.');
});

test('the fade lab works on Home', async ({ page }) => {
  await open(page);
  const lab = page.locator('#lab');
  const ratio = lab.locator('output');
  const before = await ratio.textContent();
  await lab.getByRole('slider', { name: 'Fade the text' }).fill('80');
  await expect(ratio).not.toHaveText(before!);
});

test('the contrast thresholds are on the colour check page, not Home', async ({ page }) => {
  await open(page);
  await expect(page.locator('.thresholds')).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText(/contrast rules/i);
  await open(page, '/colour-check/');
  await expect(page.getByRole('heading', { name: 'Three contrast criteria' })).toBeVisible();
  await expect(page.locator('.thresholds li')).toHaveCount(3);
});

test('New in 2.2 links each of the six new criteria to its page', async ({ page }) => {
  await open(page);
  const cards = page.locator('.news a');
  await expect(cards).toHaveCount(6);
  await expect(cards.locator('.num')).toHaveText([
    '2.4.11',
    '2.5.7',
    '2.5.8',
    '3.2.6',
    '3.3.7',
    '3.3.8',
  ]);
  await cards.first().click();
  await expect(page).toHaveURL(/\/criteria\/2\.4\.11\/$/);
});

test.describe('layout, per the design guide', () => {
  for (const theme of ['light', 'dark'] as const) {
    test(`at 1440px in the ${theme} theme the basics four up, the path three up, principles four up`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.emulateMedia({ colorScheme: theme });
      await open(page);
      const rows = (list: string) =>
        page
          .locator(`${list} > li`)
          .evaluateAll((els) => new Set(els.map((el) => Math.round(el.getBoundingClientRect().top))).size);
      expect(await rows('.basics')).toBe(1);
      expect(await rows('.path')).toBe(2);
      const cards = page.locator('.princ li');
      const tops = await cards.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));
      expect(new Set(tops).size).toBe(1);
      const news = page.locator('.news li');
      const newsTops = await news.evaluateAll((els) =>
        els.map((el) => Math.round(el.getBoundingClientRect().top)),
      );
      expect(new Set(newsTops).size).toBe(2);
      expect(await overflows(page)).toBe(false);
    });

    test(`at 390px in the ${theme} theme everything stacks with no sideways scroll`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.emulateMedia({ colorScheme: theme });
      await open(page);
      for (const list of ['.basics', '.path', '.princ', '.news', '.pairs']) {
        const lefts = await page
          .locator(`${list} > li`)
          .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().left)));
        expect(new Set(lefts).size, `${list} is not one column`).toBe(1);
      }
      await expect(page.locator('.loop')).toBeHidden();
      expect(await overflows(page)).toBe(false);
    });
  }

  test('keeps working at 200% zoom', async ({ page }) => {
    // 200% zoom on a 1280px screen presents as a 640px viewport.
    await page.setViewportSize({ width: 640, height: 512 });
    await open(page);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('#hc')).toBeVisible();
    expect(await overflows(page)).toBe(false);
  });
});
