import { test, expect, type Page } from '@playwright/test';
import { open as openPage } from './support/open';
import { countSpoken, heard, HEARD_WITHIN_MS } from './labs/support';
import { contrastRatio } from '../src/color/contrast';

/**
 * The colour check in the built site: on its own page (wide, with quick-start pairs and the
 * "Done badly, done well" cards) and as the lab on 1.4.3 and 1.4.11. The axe scan of
 * these pages runs from `axe.spec.ts` through ROUTES.
 *
 * Expected ratios are measured values from the design guide, not recomputed here.
 */

const PAGE = '/colour-check/';

const open = (page: Page, url = PAGE) => openPage(page, url);

const check = (page: Page) => page.locator('#cc');
const textHex = (page: Page) => check(page).getByLabel('Text colour hex code');
const bgHex = (page: Page) => check(page).getByLabel('Background hex code');
const score = (page: Page) => check(page).locator('output');
const preview = (page: Page) =>
  check(page).getByRole('group', { name: 'Preview in the chosen colours' });

test('typing a hex code updates the preview, ratio and results; a partial code is ignored', async ({
  page,
}) => {
  await open(page);
  await expect(score(page)).toHaveText('11.74 : 1');

  // 3 digits without # is a whole code: #999999 on sun.
  await textHex(page).fill('999');
  await bgHex(page).fill('#ffffff');
  await expect(preview(page)).toHaveCSS('color', 'rgb(153, 153, 153)');
  await expect(preview(page)).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(score(page)).toHaveText('2.84 : 1');
  await expect(check(page).locator('.res li.bad')).toHaveCount(4);

  // A partial code changes nothing, and is replaced by the colour when the field loses focus.
  await textHex(page).fill('#12');
  await expect(textHex(page)).toHaveValue('#12');
  await expect(score(page)).toHaveText('2.84 : 1');
  await expect(textHex(page)).not.toHaveAttribute('aria-invalid', /.*/);
  await textHex(page).blur();
  await expect(textHex(page)).toHaveValue('#999999');
});

test('leaving a hex code field part-typed says which colour is kept', async ({ page }) => {
  await open(page);
  const live = check(page).locator('[aria-live="polite"]');
  const said = '#12 is not a whole hex code, so the text colour stays #1A1C1C.';

  await textHex(page).fill('#12');
  await textHex(page).blur();
  await expect(textHex(page)).toHaveValue('#1A1C1C');
  await expect(check(page).getByText(said)).toBeVisible();
  await expect(textHex(page)).toHaveAccessibleDescription(
    `Hex code, 3 or 6 digits, such as #1A1C1C ${said}`,
  );
  await expect(textHex(page)).not.toHaveAttribute('aria-invalid', /.*/);
  await expect(live).toHaveText(said, { timeout: HEARD_WITHIN_MS });

  // Reset clears it with everything else.
  await check(page).getByRole('button', { name: 'Reset' }).click();
  await expect(check(page).getByText(said)).toHaveCount(0);

  // Typing again clears it; a whole code, or leaving without a change, says nothing.
  await textHex(page).fill('#999');
  await expect(check(page).getByText(said)).toHaveCount(0);
  await textHex(page).blur();
  await bgHex(page).focus();
  await bgHex(page).blur();
  await expect(check(page).getByText(/is not a whole hex code/)).toHaveCount(0);
  // The last thing said is the verdict on #999999, not a note about a kept colour.
  await expect(live).toHaveText(/^\d+\.\d\d to 1\./, { timeout: HEARD_WITHIN_MS });
});

test('each hex code field shows its format and is described by it', async ({ page }) => {
  await open(page);
  for (const field of [textHex(page), bgHex(page)]) {
    await expect(field).toHaveAccessibleDescription('Hex code, 3 or 6 digits, such as #1A1C1C');
  }
  await expect(check(page).getByText('Hex code, 3 or 6 digits, such as #1A1C1C')).toHaveCount(2);
  await expect(preview(page).getByText('Preview', { exact: true })).toBeVisible();
});

test('at 1440px the hex hint never leaves its example on a line of its own', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  const hints = check(page).locator('.cf-hint');
  await expect(hints).toHaveCount(2);
  for (const hint of await hints.all()) {
    await expect(hint).toHaveText('Hex code, 3 or 6 digits, such as #1A1C1C');
    // "such as #1A1C1C" is drawn on one line: its boxes share one top.
    const lines = await hint.evaluate((el) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      let started = false;
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const at = n.textContent!.indexOf('such as');
        if (!started && at >= 0) {
          range.setStart(n, at);
          started = true;
        }
        if (started) range.setEnd(n, n.textContent!.length);
      }
      const tops = [...range.getClientRects()].filter((r) => r.width > 0).map((r) => r.top);
      return new Set(tops.map((t) => Math.round(t))).size;
    });
    expect(lines).toBe(1);
  }
});

test('at 1440px each colour picker fills its frame', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  for (const name of ['Text colour picker', 'Background picker']) {
    const gaps = await check(page)
      .getByLabel(name)
      .evaluate((el) => {
        const frame = el.closest('.cf')!;
        const border = Number.parseFloat(getComputedStyle(frame).borderTopWidth);
        const r = el.getBoundingClientRect();
        const f = frame.getBoundingClientRect();
        return [r.top - (f.top + border), f.bottom - border - r.bottom];
      });
    for (const gap of gaps) expect(Math.abs(gap)).toBeLessThan(1);
  }
});

test('the colour picker updates the check', async ({ page }) => {
  await open(page);
  await check(page).getByLabel('Text colour picker').fill('#ffffff');
  await expect(textHex(page)).toHaveValue('#FFFFFF');
  await expect(score(page)).not.toHaveText('11.74 : 1');
});

test('results show pass and fail with a word for each of the four thresholds', async ({ page }) => {
  await open(page);
  // #767676 on white: 4.54:1, passes AA body, fails AAA.
  await textHex(page).fill('767676');
  await bgHex(page).fill('FFFFFF');
  await expect(score(page)).toHaveText('4.54 : 1');
  const rows = check(page).locator('.res li');
  await expect(rows).toHaveCount(4);
  await expect(rows.nth(0)).toContainText('Passes');
  await expect(rows.nth(0)).toContainText('Body text, AA · 1.4.3');
  await expect(rows.nth(1)).toContainText('Passes');
  await expect(rows.nth(2)).toContainText('Fails');
  await expect(rows.nth(2)).toContainText('Enhanced text, AAA · 1.4.6');
  await expect(rows.nth(3)).toContainText('Passes');
  await expect(rows.locator('svg')).toHaveCount(4);
  await expect(check(page).locator('.res a')).toHaveCount(0);
});

test('a failing pair offers the nearest passing colour, and the button applies it', async ({
  page,
}) => {
  await open(page);
  await textHex(page).fill('777777');
  await bgHex(page).fill('FFFFFF');
  await expect(score(page)).toHaveText('4.47 : 1');
  await expect(check(page).locator('.fix')).toContainText(
    'Closest text colour that passes for body text: #767676, 4.54 : 1',
  );
  await check(page).getByRole('button', { name: 'Use #767676' }).click();
  await expect(textHex(page)).toHaveValue('#767676');
  await expect(score(page)).toHaveText('4.54 : 1');
  await expect(check(page).locator('.fix')).toHaveCount(0);
  // The button went with the row it was in: focus moves to the colour it changed.
  await expect(textHex(page)).toBeFocused();
});

/** The ring drawn round the focused element: its style, width, colour and box. */
const ringOn = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement as HTMLElement;
    const css = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const reach = Number.parseFloat(css.outlineOffset) + Number.parseFloat(css.outlineWidth);
    const wrap = el.closest('.cf') as HTMLElement;
    const w = wrap.getBoundingClientRect();
    const clips = getComputedStyle(wrap).overflow !== 'visible';
    return {
      label: el.getAttribute('aria-label'),
      style: css.outlineStyle,
      width: Number.parseFloat(css.outlineWidth),
      colour: css.outlineColor,
      // The ring lies inside the field's frame, or the frame does not clip it.
      inside:
        !clips ||
        (r.left - reach >= w.left - 0.5 &&
          r.right + reach <= w.right + 0.5 &&
          r.top - reach >= w.top - 0.5 &&
          r.bottom + reach <= w.bottom + 0.5),
      frame: getComputedStyle(wrap).outlineStyle,
      // What the ring sits on: the frame's background.
      behind: getComputedStyle(wrap).backgroundColor,
    };
  });

const hex = (rgb: string) =>
  `#${(rgb.match(/\d+/g) ?? []).slice(0, 3).map((n) => Number(n).toString(16).padStart(2, '0')).join('')}`;

for (const colorScheme of ['light', 'dark'] as const) {
  test(`in the ${colorScheme} theme the picker and the hex code field each show their own focus ring`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await open(page);
    // Reach the picker by keyboard, as a keyboard user does.
    await check(page).getByLabel('Text colour hex code').focus();
    await page.keyboard.press('Shift+Tab');
    for (const label of ['Text colour picker', 'Text colour hex code']) {
      const ring = await ringOn(page);
      expect(ring.label).toBe(label);
      expect(ring.style).toBe('solid');
      expect(ring.width).toBeGreaterThanOrEqual(2);
      expect(ring.inside, 'the frame clips the ring').toBe(true);
      // No shared ring on the frame round both.
      expect(ring.frame).toBe('none');
      expect(contrastRatio(hex(ring.colour), hex(ring.behind))).toBeGreaterThanOrEqual(3);
      await page.keyboard.press('Tab');
    }
  });
}

test('Swap is announced by name with the ratio and result, and again on a second Swap', async ({
  page,
}) => {
  await open(page);
  const lab = check(page);
  const swap = lab.getByRole('button', { name: 'Swap text and background colours' });
  const said = 'Colours swapped. 11.74 to 1. Passes for body text, large text, enhanced text, and borders, icons and controls.';
  await swap.click();
  await heard(lab, said);
  const spoken = await countSpoken(lab);
  await swap.click();
  await heard(lab, said);
  await expect.poll(spoken, { timeout: HEARD_WITHIN_MS }).toBe(1);
});

test('swap, quick-start pairs and the greyscale preview work', async ({ page }) => {
  await open(page);
  await check(page).getByRole('button', { name: 'Swap text and background colours' }).click();
  await expect(textHex(page)).toHaveValue('#F8D17D');
  await expect(bgHex(page)).toHaveValue('#1A1C1C');

  await page.getByRole('list', { name: 'Start from a common pair' })
    .getByRole('button', { name: 'Grey on white' })
    .click();
  await expect(textHex(page)).toHaveValue('#999999');
  await expect(bgHex(page)).toHaveValue('#FFFFFF');

  await expect(preview(page)).toHaveCSS('filter', 'none');
  await check(page).getByLabel('Preview in greyscale').check();
  await expect(preview(page)).toHaveCSS('filter', 'grayscale(1)');
});

test('Try it in the colour check loads the bad pair and moves focus to the text colour', async ({
  page,
}) => {
  await open(page);
  await page.getByRole('button', { name: /^Try it in the colour check\s*: White on yellow$/ }).click();
  await expect(textHex(page)).toHaveValue('#FFFFFF');
  await expect(bgHex(page)).toHaveValue('#F8D17D');
  await expect(textHex(page)).toBeFocused();
});

test('after Try it in the colour check, one link returns to the card it came from', async ({
  page,
}) => {
  await open(page);
  const backs = check(page).getByRole('link', { name: /^Back to/ });
  await expect(backs).toHaveCount(0);
  const card = page.locator('.pairs > li').filter({ hasText: 'White on yellow' });
  const tryIt = card.getByRole('button', { name: /^Try it in the colour check/ });
  await tryIt.click();
  await expect(backs).toHaveCount(1);
  await expect(backs).toHaveAccessibleName('Back to “White on yellow”');
  await expect(backs).toBeInViewport();
  await backs.click();
  await expect(tryIt).toBeFocused();
  await expect(card).toBeInViewport();
  // Another card replaces it: still one link, now to that card.
  await page.getByRole('button', { name: /^Try it in the colour check\s*: Red on green$/ }).click();
  await expect(backs).toHaveCount(1);
  await expect(backs).toHaveAccessibleName('Back to “Red on green”');
});

test('the verdict is announced politely, half a second after the last change', async ({
  page,
}) => {
  await open(page);
  const live = check(page).locator('[aria-live="polite"]');
  await expect(live).toHaveText('');
  await textHex(page).fill('999');
  await bgHex(page).fill('FFF');
  // Not straight away...
  await page.waitForTimeout(200);
  await expect(live).toHaveText('');
  // ...but once the changes stop.
  await expect(live).toHaveText('2.84 to 1. Fails for body text, large text, enhanced text, and borders, icons and controls.');
});

test('failing samples in pair cards are hidden from assistive technology', async ({ page }) => {
  await open(page);
  const bad = page.locator('.pairs .tile .sm[data-t]');
  await expect(bad).toHaveCount(6);
  for (const el of await bad.all()) {
    await expect(el).toHaveAttribute('aria-hidden', 'true');
    await expect(el).toHaveText('');
  }
  await expect(page.locator('.pairs .tag').first()).toContainText('Badly · 2.05 : 1');
});

test('?fg= and ?bg= preload a pair', async ({ page }) => {
  await open(page, `${PAGE}?fg=B5B5B5&bg=%23fff`);
  await expect(textHex(page)).toHaveValue('#B5B5B5');
  await expect(bgHex(page)).toHaveValue('#FFFFFF');
  await expect(score(page)).toHaveText('2.05 : 1');
});

test('a ?fg= / ?bg= preload is not announced; the reader’s next change is', async ({ page }) => {
  await open(page, `${PAGE}?fg=B5B5B5&bg=FFFFFF`);
  const live = check(page).locator('[aria-live="polite"]');
  await expect(textHex(page)).toHaveValue('#B5B5B5');
  await page.waitForTimeout(800);
  await expect(live).toHaveText('');
  await textHex(page).fill('999');
  await expect(live).toHaveText('2.84 to 1. Fails for body text, large text, enhanced text, and borders, icons and controls.');
});

for (const num of ['1.4.3', '1.4.11']) {
  test(`${num} has a working colour check under Try it yourself`, async ({ page }) => {
    await open(page, `/criteria/${num}/`);
    const lab = page.locator('.lab-slot').filter({ hasText: 'Try it: check your own colours' });
    const form = lab.getByRole('form', { name: 'Colour check' });
    await expect(form).toBeVisible();
    await form.getByLabel('Text colour hex code').fill('777');
    await form.getByLabel('Background hex code').fill('fff');
    await expect(form.locator('output')).toHaveText('4.47 : 1');
    await expect(form.getByRole('button', { name: 'Use #767676' })).toBeVisible();
    await expect(lab.getByRole('link', { name: 'Open the full colour check' })).toHaveAttribute(
      'href',
      '../../colour-check/?fg=777777&bg=FFFFFF',
    );
  });
}

test('at 1440px the wide check has its preview beside the inputs', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  const inputs = await check(page).locator('.chk-in').boundingBox();
  const prev = await preview(page).boundingBox();
  expect(prev!.x).toBeGreaterThan(inputs!.x + inputs!.width);
  const pairs = await page.locator('.pairs > li').evaluateAll((li) =>
    li.slice(0, 3).map((l) => Math.round(l.getBoundingClientRect().top)),
  );
  expect(new Set(pairs).size, 'pair cards three up').toBe(1);
});

test('at 390px the check stacks with no sideways scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  const inputs = await check(page).locator('.chk-in').boundingBox();
  const prev = await preview(page).boundingBox();
  expect(prev!.y).toBeGreaterThan(inputs!.y + inputs!.height - 1);
  await textHex(page).fill('777');
  await bgHex(page).fill('fff');
  await expect(check(page).locator('.fix')).toBeVisible();
  const overflows = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(overflows).toBe(false);
});

for (const { where, url, lab } of [
  { where: 'Home', url: '/', lab: '#hc' },
  { where: '1.4.3', url: '/criteria/1.4.3/', lab: '.lab-slot form.chk' },
]) {
  test(`on ${where}, a pair between 3 : 1 and 4.5 : 1 fails for body text beside a large text pass`, async ({
    page,
  }) => {
    await open(page, url);
    const form = page.locator(lab);
    await form.getByLabel('Text colour hex code').fill('777777');
    await form.getByLabel('Background hex code').fill('FFFFFF');
    await expect(form.locator('output')).toHaveText('4.47 : 1');
    await expect(form.locator('.lab-verdict')).toHaveText('1.4.3 fails for body text');
    await expect(form.locator('.res li').nth(1)).toContainText('Passes');
  });
}
