import { test } from '@playwright/test';
import path from 'path';

const variant = process.env.SHOT_VARIANT || 'new'; // 'old' | 'new'
const commitShort = process.env.COMMIT_SHA || 'working';
const outDir = path.join('artifacts', 'screenshots', commitShort, variant);
const baseUrl = process.env.APP_URL || 'http://localhost:3000';

test('capture end-to-end user flow states', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });

  // Step 1: Landing / Initial State
  await page.goto(baseUrl);
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: path.join(outDir, '01-initial-view.png'), fullPage: true });

  // Step 2: Primary User Flow Action (match data-testid from spec-planner)
  const trigger = page.getByTestId('primary-action-btn');
  if (await trigger.isVisible().catch(() => false)) {
    await trigger.click();
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: path.join(outDir, '02-after-interaction.png'), fullPage: true });
  }

  // Step 3: Shop Input Store
  await page.goto(`${baseUrl}/shop`);
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: path.join(outDir, '03-shop-store.png'), fullPage: true });

  // Step 4: Mobile Viewport Check (390x844 entry-level Android reference)
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(baseUrl);
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: path.join(outDir, '04-mobile-home.png'), fullPage: true });
});
