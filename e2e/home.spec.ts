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
  'Done badly, done well',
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

test.describe('step cards: reading time and read mark (#157)', () => {
  const cards = (page: Page) => page.locator('#start .path > li > a');
  const boxes = (page: Page) =>
    cards(page).evaluateAll((as) =>
      as.map((a) => {
        const r = a.getBoundingClientRect();
        const h3 = a.querySelector('h3')!.getBoundingClientRect();
        return [r.width, r.height, h3.left - r.left];
      }),
    );

  test('each card keeps its reading time through hydration and starts unread', async ({ page }) => {
    await open(page);
    await expect(cards(page).locator('.time')).toHaveText([
      /^4 min\s*About 4 minutes to read\.$/,
      /^3 min\s*About 3 minutes to read\.$/,
      /^4 min\s*About 4 minutes to read\.$/,
      /^3 min\s*About 3 minutes to read\.$/,
      /^4 min\s*About 4 minutes to read\.$/,
      /^3 min\s*About 3 minutes to read\.$/,
    ]);
    await expect(cards(page).locator('.read')).toHaveText(['', '', '', '', '', '']);
  });

  for (const width of [390, 1440]) {
    test(`at ${width}px opening a step's page marks its card "Read", without a shift or hydration error`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await open(page);
      const before = await boxes(page);

      await open(page, '/criteria/1.4.3/');
      const errors: string[] = [];
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text());
      });
      page.on('pageerror', (e) => errors.push(e.message));
      await open(page);

      await expect(cards(page).locator('.read')).toHaveText([
        '',
        '✓ Read You have read this step.',
        '',
        '',
        '',
        '',
      ]);
      await expect(cards(page).nth(1)).toHaveAccessibleName(
        /3 minutes to read\. You have read this step\.$/,
      );
      expect(await boxes(page)).toEqual(before);
      expect(errors).toEqual([]);
    });
  }

  test('a page left by Back shows the step it opened as read', async ({ page }) => {
    await open(page);
    await cards(page).first().click();
    await whenReady(page);
    await page.goBack();
    await expect(cards(page).first().locator('.read')).toContainText('✓ Read');
  });

  test('with storage blocked, Home and the step pages still work', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new Error('SecurityError');
        },
      });
    });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await open(page, '/criteria/1.1.1/');
    await open(page);
    await expect(cards(page).locator('.read')).toHaveText(['', '', '', '', '', '']);
    expect(errors).toEqual([]);
  });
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

test('after Try it in the colour check, one link returns to that card', async ({ page }) => {
  await open(page);
  const card = page.locator('.pairs > li').filter({ hasText: 'Pale grey on white' });
  const tryIt = card.getByRole('button', { name: /^Try it in the colour check/ });
  await tryIt.click();
  const back = page.locator('#hc').getByRole('link', { name: /^Back to/ });
  await expect(back).toHaveCount(1);
  await expect(back).toHaveAccessibleName('Back to “Pale grey on white”');
  await expect(back).toBeInViewport();
  await back.click();
  await expect(tryIt).toBeFocused();
  await expect(card).toBeInViewport();
});

test('the fade lab adds no heading to the page', async ({ page }) => {
  await open(page);
  await expect(page.locator('#lab .lab__exhibit')).toContainText('Opening hours');
  await expect(page.locator('#lab').getByRole('heading', { name: 'Opening hours' })).toHaveCount(
    0,
  );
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
  await index
    .getByRole('searchbox', { name: 'Search criteria' })
    .pressSequentially('focus', { delay: 100 });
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
      expect(await overflows(page)).toBe(false);
    });
  }

  for (const width of [1440, 1000]) {
    test(`at ${width}px the principle cards in a row line up their number, name, tagline and count`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await open(page);
      // Each card's parts as tops, keyed by the card's own top, so each row is checked apart.
      const rows = await page.locator('.princ li').evaluateAll((els) => {
        const byRow: Record<number, number[][]> = {};
        for (const li of els) {
          const parts = ['.mark', 'h3', 'p', '.ct'].map((s) =>
            Math.round(li.querySelector(s)!.getBoundingClientRect().top),
          );
          (byRow[Math.round(li.getBoundingClientRect().top)] ??= []).push(parts);
        }
        return Object.values(byRow);
      });
      expect(rows.length, 'rows of cards').toBe(width === 1440 ? 1 : 2);
      for (const cards of rows) {
        ['number', 'name', 'tagline', 'count'].forEach((part, i) =>
          expect(new Set(cards.map((c) => c[i])).size, `${part}s in a row at ${width}px`).toBe(1),
        );
      }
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

/**
 * The phone's first screen (#147, review of 2 December): "Start here" is on it, the header takes
 * two rows with the theme toggle beside the brand, and Tab walks the header in the order it is
 * drawn. The toggle's visible words stay inside its accessible name (2.5.3).
 */
test.describe('the first screen on a phone', () => {
  const toggle = (page: Page) => page.getByRole('button', { name: 'Dark theme' });

  /** Where an element is drawn: its top, left and vertical middle. */
  const place = async (page: Page, selector: string) =>
    page.locator(selector).evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          top: Math.round(r.top),
          left: Math.round(r.left),
          mid: r.top + r.height / 2,
        };
      }),
    );

  /** The header's controls in Tab order, each with where it is drawn. */
  const tabOrder = async (page: Page) => {
    await page.locator('body').focus();
    const seen: { name: string; top: number; left: number }[] = [];
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      const at = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el?.closest('header.top')) return null;
        const r = el.getBoundingClientRect();
        return {
          name: el.textContent!.trim(),
          top: Math.round(r.top),
          left: Math.round(r.left),
        };
      });
      if (at) seen.push(at);
      else if (seen.length) break;
    }
    return seen;
  };

  /** The words a sighted reader sees on the shown toggle: text in boxes wider than the 1px `.sr` clip. */
  const visibleWords = (page: Page) =>
    page.locator('header.top .theme-toggle:visible').evaluate((el) => {
      const words: string[] = [];
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        const parent = n.parentElement!;
        if (parent.closest('[aria-hidden="true"]')) continue;
        if (parent.getBoundingClientRect().width <= 1) continue;
        words.push(n.textContent!);
      }
      return words.join('').trim();
    });

  test('at 390x844 "Start here" is fully inside the first screen', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    const box = (await page.locator('.hero .btn.p').boundingBox())!;
    expect(box.y).toBeGreaterThan(0);
    expect(box.y + box.height).toBeLessThanOrEqual(844);
  });

  test('at 390px the header takes two rows, with the theme toggle on the brand row', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    const [brand] = await place(page, 'header.top .brand');
    const [button] = await place(page, 'header.top .theme-toggle:visible');
    const links = await place(page, 'header.top nav a');
    expect(new Set(links.map((l) => l.top)).size, 'the nav is on one row').toBe(1);
    // The toggle is shorter than the brand row, so compare middles.
    expect(Math.abs(button!.mid - brand!.mid)).toBeLessThan(4);
    expect(links[0]!.top).toBeGreaterThan(Math.max(brand!.top, button!.top));
  });

  for (const width of [390, 1440]) {
    test(`at ${width}px Tab walks the header in the order it is drawn`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await open(page);
      const order = await tabOrder(page);
      expect(order.map((c) => c.name)).toContain('About');
      expect(order.some((c) => c.name.includes('Dark'))).toBe(true);
      // Drawn order: row by row (tops within 12px share a row), then left to right.
      const drawn = [...order].sort((a, b) =>
        Math.abs(a.top - b.top) > 12 ? a.top - b.top : a.left - b.left,
      );
      expect(order.map((c) => c.name)).toEqual(drawn.map((c) => c.name));
    });

    test(`at ${width}px the toggle's name holds its visible words, on a 44px target`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 844 });
      await open(page);
      await expect(toggle(page)).toHaveCount(1);
      const shown = await visibleWords(page);
      expect(shown).toContain('Dark');
      expect('Dark theme').toContain(shown);
      const box = (await toggle(page).boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.width).toBeGreaterThanOrEqual(44);
    });
  }

  for (const width of [1440, 1920]) {
    test(`at ${width}px the header stays one row, the toggle last and labelled "Dark theme"`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await open(page);
      expect(await visibleWords(page)).toBe('Dark theme');
      const all = await place(
        page,
        'header.top .brand, header.top nav a, header.top .theme-toggle:visible',
      );
      const mids = all.map((p) => p.mid);
      expect(Math.max(...mids) - Math.min(...mids)).toBeLessThan(4);
      expect(all.at(-1)!.left).toBe(Math.max(...all.map((p) => p.left)));
    });
  }
});

/**
 * Layout polish from the review of 2 December (#155): no decorative line crosses text, the
 * pledge bullets share one marker, the pair badges wrap alike, the step titles line up, and the
 * fade lab's info column leaves no tall empty space beside the lab.
 */
test.describe('layout polish', () => {
  type Box = { left: number; top: number; right: number; bottom: number };
  const overlaps = (a: Box, b: Box) =>
    a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

  for (const width of [390, 1440, 1920]) {
    test(`at ${width}px no decorative line crosses text`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await open(page);
      // Decorative drawings: hidden svgs bigger than an icon.
      const lines = await page.locator('main svg[aria-hidden="true"]').evaluateAll((svgs) =>
        svgs
          .filter((s) => {
            const r = s.getBoundingClientRect();
            return r.width * r.height > 48 * 48;
          })
          .flatMap((s) => [...s.querySelectorAll('path, line, polyline, circle')])
          .map((p) => p.getBoundingClientRect().toJSON() as Box),
      );
      const text = await page
        .locator('main :is(h1, h2, h3, p, a, li)')
        .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON() as Box));
      for (const line of lines) {
        expect(
          text.some((t) => overlaps(line, t)),
          'a decorative line crosses text',
        ).toBe(false);
      }
    });
  }

  test('the pledge bullets share one neutral marker', async ({ page }) => {
    await open(page);
    const markers = await page
      .locator('.pledge li > [aria-hidden="true"]')
      .evaluateAll((els) => els.map((el) => el.outerHTML));
    expect(markers).toHaveLength(4);
    expect(new Set(markers).size).toBe(1);
    expect(markers[0]).not.toMatch(/\bp[1-4]\b/);
  });

  test('at 390px both badges on each pair card take the same number of lines', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    const cards = await page
      .locator('.pairs > li')
      .evaluateAll((lis) =>
        lis.map((li) =>
          [...li.querySelectorAll('.tag')].map((t) => t.getBoundingClientRect().height),
        ),
      );
    expect(cards).toHaveLength(6);
    for (const [bad, good] of cards) expect(Math.abs(bad! - good!)).toBeLessThan(2);
  });

  for (const width of [390, 1440]) {
    test(`at ${width}px the step card titles share a left edge`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await open(page);
      const insets = await page
        .locator('.path > li > a')
        .evaluateAll((cards) =>
          cards.map((a) =>
            Math.round(
              a.querySelector('h3')!.getBoundingClientRect().left - a.getBoundingClientRect().left,
            ),
          ),
        );
      expect(insets).toHaveLength(6);
      expect(new Set(insets).size).toBe(1);
    });
  }

  test('at 1440px the fade lab has no tall empty column beside it', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    // The info column's text, measured from its children: the column itself stretches.
    const text = await page.locator('#lab .spot .info > *').evaluateAll((els) => {
      const boxes = els.map((el) => el.getBoundingClientRect());
      const top = Math.min(...boxes.map((b) => b.top));
      return {
        right: Math.max(...boxes.map((b) => b.right)),
        top,
        bottom: Math.max(...boxes.map((b) => b.bottom)),
      };
    });
    const lab = (await page.locator('#lab .spot > :last-child').boundingBox())!;
    if (text.right <= lab.x) expect(lab.height - (text.bottom - text.top)).toBeLessThan(200);
    else expect(lab.y).toBeGreaterThanOrEqual(text.bottom);
  });
});
