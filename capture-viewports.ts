import { chromium } from 'playwright';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';

const VIEWPORTS = [
  { name: 'desktop-1366', width: 1366, height: 768 },
  { name: 'desktop-1920', width: 1920, height: 1080 },
  { name: 'mobile-390', width: 390, height: 844 },
];

const PAGES = [
  { path: '/', name: 'home' },
  { path: '/categorias', name: 'categories' },
  { path: '/admin', name: 'admin' },
];

const BASE_URL = 'http://127.0.0.1:4173';
const OUTPUT_DIR = 'test-results/viewport-screenshots-final';

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });

  const browser = await chromium.launch({ headless: true });

  for (const viewport of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
    });

    for (const pageInfo of PAGES) {
      const page = await context.newPage();

      try {
        console.log(`Capturing ${viewport.name} - ${pageInfo.name}...`);
        await page.goto(`${BASE_URL}${pageInfo.path}`, { waitUntil: 'domcontentloaded', timeout: 20000 });
        await page.waitForTimeout(1000);

        const screenshotPath = path.join(OUTPUT_DIR, `${viewport.name}-${pageInfo.name}.png`);
        await page.screenshot({ path: screenshotPath, fullPage: true });
        console.log(`  Saved: ${screenshotPath}`);

        // Verify content
        const bodyText = await page.locator('body').textContent();
        console.log(`  Content length: ${bodyText?.length || 0} chars`);
      } catch (error) {
        console.error(`  Error capturing ${viewport.name} - ${pageInfo.name}:`, error);
      } finally {
        await page.close();
      }
    }

    await context.close();
  }

  await browser.close();
  console.log('All screenshots captured!');
}

main().catch(console.error);