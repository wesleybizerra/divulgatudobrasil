# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin.spec.ts >> Admin Pages - Redirect Non-Admin Users >> Admin categories page redirects non-admin users
- Location: e2e\admin.spec.ts:34:3

# Error details

```
Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:5173/
Call log:
  - navigating to "http://localhost:5173/", waiting until "domcontentloaded"

```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test.describe('Admin Pages - Redirect Non-Admin Users', () => {
  4  |   test.setTimeout(60000);
  5  | 
  6  |   test.beforeEach(async ({ page }) => {
  7  |     // Navigate to home first to establish a page context, then clear storage
> 8  |     await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 30000 });
     |                ^ Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:5173/
  9  |     await page.context().clearCookies();
  10 |     await page.evaluate(() => {
  11 |       localStorage.clear();
  12 |       sessionStorage.clear();
  13 |     });
  14 |     // Wait a bit for storage to clear
  15 |     await page.waitForTimeout(500);
  16 |   });
  17 | 
  18 |   test('Admin dashboard redirects non-admin users', async ({ page }) => {
  19 |     await page.goto('/admin', { waitUntil: 'domcontentloaded', timeout: 30000 });
  20 |     // Should redirect to home if not admin
  21 |     await expect(page).toHaveURL('/');
  22 |   });
  23 | 
  24 |   test('Admin users page redirects non-admin users', async ({ page }) => {
  25 |     await page.goto('/admin/users', { waitUntil: 'domcontentloaded', timeout: 30000 });
  26 |     await expect(page).toHaveURL('/');
  27 |   });
  28 | 
  29 |   test('Admin posts page redirects non-admin users', async ({ page }) => {
  30 |     await page.goto('/admin/posts', { waitUntil: 'domcontentloaded', timeout: 30000 });
  31 |     await expect(page).toHaveURL('/');
  32 |   });
  33 | 
  34 |   test('Admin categories page redirects non-admin users', async ({ page }) => {
  35 |     await page.goto('/admin/categories', { waitUntil: 'domcontentloaded', timeout: 30000 });
  36 |     await expect(page).toHaveURL('/');
  37 |   });
  38 | 
  39 |   test('Admin reports page redirects non-admin users', async ({ page }) => {
  40 |     await page.goto('/admin/reports', { waitUntil: 'domcontentloaded', timeout: 30000 });
  41 |     await expect(page).toHaveURL('/');
  42 |   });
  43 | 
  44 |   test('Admin settings page redirects non-admin users', async ({ page }) => {
  45 |     await page.goto('/admin/settings', { waitUntil: 'domcontentloaded', timeout: 30000 });
  46 |     await expect(page).toHaveURL('/');
  47 |   });
  48 | });
  49 | 
  50 | test.describe('Admin Dashboard (with admin auth)', () => {
  51 |   test.use({ storageState: { cookies: [], origins: [] } });
  52 | 
  53 |   test('should display admin dashboard elements when authenticated as admin', async ({ page }) => {
  54 |     // This test would require actual admin authentication
  55 |     // Skipped for now as it needs real credentials
  56 |     test.skip(true, 'Requires admin authentication');
  57 |   });
  58 | });
```