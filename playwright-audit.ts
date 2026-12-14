import { chromium } from 'playwright';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';

const VIEWPORTS = [
  { name: 'desktop-1366', width: 1366, height: 768 },
  { name: 'desktop-1920', width: 1920, height: 1080 },
  { name: 'mobile-390', width: 390, height: 844 },
];

const ROUTES = [
  { path: '/', name: 'home' },
  { path: '/categorias', name: 'categories' },
  { path: '/feed', name: 'feed' },
  { path: '/search', name: 'search' },
  { path: '/login', name: 'login' },
  { path: '/register', name: 'register' },
  { path: '/perfil', name: 'profile' },
  { path: '/dashboard', name: 'dashboard' },
  { path: '/divulgar', name: 'create-post' },
  { path: '/admin', name: 'admin' },
  { path: '/admin/users', name: 'admin-users' },
  { path: '/admin/posts', name: 'admin-posts' },
  { path: '/admin/categories', name: 'admin-categories' },
  { path: '/admin/reports', name: 'admin-reports' },
  { path: '/admin/settings', name: 'admin-settings' },
];

const BASE_URL = 'http://localhost:5173';
const OUTPUT_DIR = 'D:/DivulgaTudoBrasil-Backups/Premium4-Auditoria/before-fixes';

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });

  const browser = await chromium.launch({ headless: true });

  for (const viewport of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
    });

    for (const route of ROUTES) {
      const page = await context.newPage();
      const errors: string[] = [];
      const failedRequests: string[] = [];

      page.on('console', msg => {
        if (msg.type() === 'error') {
          errors.push(msg.text());
        }
      });

      page.on('response', response => {
        if (response.status() >= 400) {
          failedRequests.push(`${response.status()} ${response.url()}`);
        }
      });

      try {
        console.log(`Capturing ${viewport.name} - ${route.name}...`);
        await page.goto(`${BASE_URL}${route.path}`, { waitUntil: 'domcontentloaded', timeout: 20000 });
        await page.waitForTimeout(2000);

        const screenshotPath = path.join(OUTPUT_DIR, `${viewport.name}-${route.name}.png`);
        await page.screenshot({ path: screenshotPath, fullPage: true });
        console.log(`  Saved: ${screenshotPath}`);

        // Check for issues
        const bodyText = await page.locator('body').textContent();
        const hasContent = bodyText && bodyText.length > 50;
        console.log(`  Content: ${hasContent ? 'OK' : 'EMPTY/BLANK'} (${bodyText?.length || 0} chars)`);

        if (errors.length > 0) {
          console.log(`  Console Errors: ${errors.length}`);
          errors.forEach(e => console.log(`    - ${e.substring(0, 100)}`));
        }

        if (failedRequests.length > 0) {
          console.log(`  Failed Requests: ${failedRequests.length}`);
          failedRequests.forEach(r => console.log(`    - ${r}`));
        }

        // Check for horizontal scroll
        const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
        if (scrollWidth > clientWidth) {
          console.log(`  ⚠️ HORIZONTAL SCROLL: ${scrollWidth} > ${clientWidth}`);
        }

      } catch (error) {
        console.error(`  Error capturing ${viewport.name} - ${route.name}:`, error);
      } finally {
        await page.close();
      }
    }

    await context.close();
  }

  await browser.close();
  console.log('Audit complete!');
}

main().catch(console.error);