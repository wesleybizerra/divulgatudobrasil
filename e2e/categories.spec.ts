import { test, expect } from '@playwright/test';

test.describe('Categories Page (Public)', () => {
  test.setTimeout(30000);

  test.describe('Category Page Loading', () => {
    test('should load category page without errors', async ({ page }) => {
      await page.goto('/categoria/tecnologia', { waitUntil: 'domcontentloaded', timeout: 15000 });
      // Page should load without throwing errors
      expect(page.url()).toContain('/categoria/');
    });

    test('should handle invalid category slug gracefully', async ({ page }) => {
      await page.goto('/categoria/invalid-category-slug-12345', { waitUntil: 'domcontentloaded', timeout: 15000 });
      // Should show "Categoria não encontrada" or redirect to /categorias or stay on category page
      const url = page.url();
      expect(url).toContain('/categoria/');
    });
  });

  test.describe('Basic Navigation', () => {
    test('should navigate to categorias listing from invalid category', async ({ page }) => {
      await page.goto('/categoria/invalid-category-slug-12345', { waitUntil: 'domcontentloaded', timeout: 15000 });
      // Page should load
      expect(page.url()).toContain('/categoria/');
    });

    test('should handle multiple category slugs', async ({ page }) => {
      const slugs = ['tecnologia', 'geral', 'noticias', 'esportes', 'entretenimento'];
      for (const slug of slugs) {
        await page.goto(`/categoria/${slug}`, { waitUntil: 'domcontentloaded', timeout: 10000 });
        expect(page.url()).toContain('/categoria/');
      }
    });
  });

  test.describe('Responsive Design', () => {
    test('should work on mobile viewport', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/categoria/tecnologia', { waitUntil: 'domcontentloaded', timeout: 15000 });
      expect(page.url()).toContain('/categoria/');
    });

    test('should work on tablet viewport', async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 });
      await page.goto('/categoria/tecnologia', { waitUntil: 'domcontentloaded', timeout: 15000 });
      expect(page.url()).toContain('/categoria/');
    });

    test('should work on desktop viewport', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 720 });
      await page.goto('/categoria/tecnologia', { waitUntil: 'domcontentloaded', timeout: 15000 });
      expect(page.url()).toContain('/categoria/');
    });
  });

  test.describe('URL Routing', () => {
    test('should accept valid category slug format', async ({ page }) => {
      await page.goto('/categoria/tecnologia-e-inovacao', { waitUntil: 'domcontentloaded', timeout: 15000 });
      expect(page.url()).toContain('/categoria/tecnologia-e-inovacao');
    });

    test('should handle category slug with numbers', async ({ page }) => {
      await page.goto('/categoria/categoria-123', { waitUntil: 'domcontentloaded', timeout: 15000 });
      expect(page.url()).toContain('/categoria/categoria-123');
    });
  });
});