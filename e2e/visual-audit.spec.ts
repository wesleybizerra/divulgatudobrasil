import { test, expect } from '@playwright/test';

const viewports = [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1366, height: 768 },
  { name: 'desktop-lg', width: 1920, height: 1080 },
];

const routes = [
  { path: '/', name: 'home' },
  { path: '/categorias', name: 'categories' },
  { path: '/feed', name: 'feed' },
  { path: '/search', name: 'search' },
  { path: '/login', name: 'login' },
  { path: '/register', name: 'register' },
];

test.describe('Visual Audit - Horizontal Scroll Check', () => {
  for (const viewport of viewports) {
    for (const route of routes) {
      test(`should not have horizontal scroll on ${viewport.name} (${viewport.width}px) - ${route.name}`, async ({ page }) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await page.goto(route.path, { waitUntil: 'domcontentloaded', timeout: 30000 });

        // Wait for any animations to settle
        await page.waitForTimeout(1000);

        // Check for horizontal scroll
        const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);

        console.log(`${route.name} @ ${viewport.name}: scrollWidth=${scrollWidth}, clientWidth=${clientWidth}`);

        // Allow 1px tolerance for subpixel rounding
        expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1);
      });
    }
  }
});

test.describe('Visual Audit - Screenshots', () => {
  for (const viewport of viewports) {
    for (const route of routes) {
      test(`capture ${route.name} @ ${viewport.name}`, async ({ page }) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await page.goto(route.path, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await page.waitForTimeout(1000);

        // Check page height to avoid 32767px limit on fullPage screenshots
        const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
        const maxHeight = 32000; // Safe margin below 32767px limit

        if (pageHeight > maxHeight) {
          // For tall pages, capture viewport only
          await page.screenshot({
            path: `test-results/visual-audit/${route.name}-${viewport.name}.png`,
            fullPage: false
          });
        } else {
          // For normal pages, capture full page
          await page.screenshot({
            path: `test-results/visual-audit/${route.name}-${viewport.name}.png`,
            fullPage: true
          });
        }
      });
    }
  }
});