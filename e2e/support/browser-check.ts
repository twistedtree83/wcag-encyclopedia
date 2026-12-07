import { chromium } from '@playwright/test';

/**
 * Global setup: launch Chromium once before any test runs. The browser lives in a cache every
 * project on the machine shares, and another project's Playwright install can delete this one's
 * version. Then every test fails at launch; this stops the run first with one line instead.
 */
export default async function browserCheck() {
  try {
    await (await chromium.launch()).close();
  } catch (error) {
    const first = String((error as Error).message).split('\n')[0];
    throw new Error(`Chromium won't launch, so no test can run: ${first}\nIf it is missing, run: npx playwright install chromium`);
  }
}
