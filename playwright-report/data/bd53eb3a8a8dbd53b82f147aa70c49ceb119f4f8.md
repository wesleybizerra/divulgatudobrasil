# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: categories.spec.ts >> Categories Page (Public) >> Basic Navigation >> should navigate to categorias listing from invalid category
- Location: e2e\categories.spec.ts:22:5

# Error details

```
Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:5173/categoria/invalid-category-slug-12345
Call log:
  - navigating to "http://localhost:5173/categoria/invalid-category-slug-12345", waiting until "domcontentloaded"

```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test.describe('Categories Page (Public)', () => {
  4  |   test.setTimeout(30000);
  5  | 
  6  |   test.describe('Category Page Loading', () => {
  7  |     test('should load category page without errors', async ({ page }) => {
  8  |       await page.goto('/categoria/tecnologia', { waitUntil: 'domcontentloaded', timeout: 15000 });
  9  |       // Page should load without throwing errors
  10 |       expect(page.url()).toContain('/categoria/');
  11 |     });
  12 | 
  13 |     test('should handle invalid category slug gracefully', async ({ page }) => {
  14 |       await page.goto('/categoria/invalid-category-slug-12345', { waitUntil: 'domcontentloaded', timeout: 15000 });
  15 |       // Should show "Categoria não encontrada" or redirect to /categorias or stay on category page
  16 |       const url = page.url();
  17 |       expect(url).toContain('/categoria/');
  18 |     });
  19 |   });
  20 | 
  21 |   test.describe('Basic Navigation', () => {
  22 |     test('should navigate to categorias listing from invalid category', async ({ page }) => {
> 23 |       await page.goto('/categoria/invalid-category-slug-12345', { waitUntil: 'domcontentloaded', timeout: 15000 });
     |                  ^ Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:5173/categoria/invalid-category-slug-12345
  24 |       // Page should load
  25 |       expect(page.url()).toContain('/categoria/');
  26 |     });
  27 | 
  28 |     test('should handle multiple category slugs', async ({ page }) => {
  29 |       const slugs = ['tecnologia', 'geral', 'noticias', 'esportes', 'entretenimento'];
  30 |       for (const slug of slugs) {
  31 |         await page.goto(`/categoria/${slug}`, { waitUntil: 'domcontentloaded', timeout: 10000 });
  32 |         expect(page.url()).toContain('/categoria/');
  33 |       }
  34 |     });
  35 |   });
  36 | 
  37 |   test.describe('Responsive Design', () => {
  38 |     test('should work on mobile viewport', async ({ page }) => {
  39 |       await page.setViewportSize({ width: 375, height: 667 });
  40 |       await page.goto('/categoria/tecnologia', { waitUntil: 'domcontentloaded', timeout: 15000 });
  41 |       expect(page.url()).toContain('/categoria/');
  42 |     });
  43 | 
  44 |     test('should work on tablet viewport', async ({ page }) => {
  45 |       await page.setViewportSize({ width: 768, height: 1024 });
  46 |       await page.goto('/categoria/tecnologia', { waitUntil: 'domcontentloaded', timeout: 15000 });
  47 |       expect(page.url()).toContain('/categoria/');
  48 |     });
  49 | 
  50 |     test('should work on desktop viewport', async ({ page }) => {
  51 |       await page.setViewportSize({ width: 1280, height: 720 });
  52 |       await page.goto('/categoria/tecnologia', { waitUntil: 'domcontentloaded', timeout: 15000 });
  53 |       expect(page.url()).toContain('/categoria/');
  54 |     });
  55 |   });
  56 | 
  57 |   test.describe('URL Routing', () => {
  58 |     test('should accept valid category slug format', async ({ page }) => {
  59 |       await page.goto('/categoria/tecnologia-e-inovacao', { waitUntil: 'domcontentloaded', timeout: 15000 });
  60 |       expect(page.url()).toContain('/categoria/tecnologia-e-inovacao');
  61 |     });
  62 | 
  63 |     test('should handle category slug with numbers', async ({ page }) => {
  64 |       await page.goto('/categoria/categoria-123', { waitUntil: 'domcontentloaded', timeout: 15000 });
  65 |       expect(page.url()).toContain('/categoria/categoria-123');
  66 |     });
  67 |   });
  68 | });
```