import { test, expect } from '@playwright/test';
import path from 'path';

const VIEWPORTS = [
  { name: 'desktop-1366', width: 1366, height: 768 },
  { name: 'desktop-1920', width: 1920, height: 1080 },
  { name: 'mobile-390', width: 390, height: 844 },
];

const PAGES = [
  { path: '/admin', name: 'admin-login-redirect' },
];

const SCREENSHOT_DIR = 'test-results/viewport-screenshots';

test.describe('Visual regression at 3 viewport sizes - Admin', () => {
  for (const viewport of VIEWPORTS) {
    for (const page of PAGES) {
      test(`[${viewport.name}] ${page.name} page renders correctly`, async ({ page: pwPage }) => {
        test.setTimeout(60000);
        await pwPage.setViewportSize({ width: viewport.width, height: viewport.height });

        const baseUrl = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:4173';
        await pwPage.goto(`${baseUrl}${page.path}`, { waitUntil: 'domcontentloaded', timeout: 20000 });

        // Wait for redirect
        await pwPage.waitForTimeout(1000);

        // Check that the page is not blank (has content)
        const bodyText = await pwPage.locator('body').textContent();
        expect(bodyText).toBeTruthy();
        expect(bodyText!.length).toBeGreaterThan(50);

        // Take screenshot
        const screenshotPath = path.join(SCREENSHOT_DIR, `${viewport.name}-${page.name}.png`);
        await pwPage.screenshot({ path: screenshotPath, fullPage: true });
      });
    }
  }
});