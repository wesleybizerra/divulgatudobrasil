import { test, expect } from '@playwright/test';

test.describe('Admin Pages - Redirect Non-Admin Users', () => {
  test.setTimeout(60000);

  test.beforeEach(async ({ page }) => {
    // Navigate to home first to establish a page context, then clear storage
    await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.context().clearCookies();
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    // Wait a bit for storage to clear
    await page.waitForTimeout(500);
  });

  test('Admin dashboard redirects non-admin users', async ({ page }) => {
    await page.goto('/admin', { waitUntil: 'domcontentloaded', timeout: 30000 });
    // Should redirect to home if not admin
    await expect(page).toHaveURL('/');
  });

  test('Admin users page redirects non-admin users', async ({ page }) => {
    await page.goto('/admin/users', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await expect(page).toHaveURL('/');
  });

  test('Admin posts page redirects non-admin users', async ({ page }) => {
    await page.goto('/admin/posts', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await expect(page).toHaveURL('/');
  });

  test('Admin categories page redirects non-admin users', async ({ page }) => {
    await page.goto('/admin/categories', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await expect(page).toHaveURL('/');
  });

  test('Admin reports page redirects non-admin users', async ({ page }) => {
    await page.goto('/admin/reports', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await expect(page).toHaveURL('/');
  });

  test('Admin settings page redirects non-admin users', async ({ page }) => {
    await page.goto('/admin/settings', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await expect(page).toHaveURL('/');
  });
});

test.describe('Admin Dashboard (with admin auth)', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('should display admin dashboard elements when authenticated as admin', async ({ page }) => {
    // This test would require actual admin authentication
    // Skipped for now as it needs real credentials
    test.skip(true, 'Requires admin authentication');
  });
});