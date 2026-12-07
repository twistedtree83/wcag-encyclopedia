import { defineConfig } from '@playwright/test';
import { availableParallelism, loadavg } from 'node:os';

// E2E_PORT lets several checkouts (worktrees) run the scan at once without
// one run silently reusing another checkout's preview server.
const port = Number(process.env.E2E_PORT ?? 4173);
const url = `http://localhost:${port}`;

const freeCores = () => Math.max(1, Math.min(6, Math.floor(availableParallelism() - (loadavg()[0] ?? 0))));

export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/support/browser-check.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // E2E_WORKERS sets Playwright's workers. Unset, a local run takes the cores the machine has
  // free (cores less the one-minute load average), from 1 to 6, so checkouts running the suite at
  // once share the machine instead of timing each other out. CI keeps 6.
  workers: Number(process.env.E2E_WORKERS ?? (process.env.CI ? 6 : freeCores())),
  // One local retry absorbs load flakes; scripts/flaky.mjs lists them so they stay visible.
  retries: process.env.CI ? 0 : 1,
  reporter: [
    [process.env.CI ? 'github' : 'list'],
    ['json', { outputFile: 'test-results/results.json' }],
  ],
  use: { baseURL: url },
  webServer: {
    command: `npx vite preview --port ${port} --strictPort`,
    url,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
