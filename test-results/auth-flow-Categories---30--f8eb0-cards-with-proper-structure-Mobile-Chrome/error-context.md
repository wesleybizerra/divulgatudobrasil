# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: auth-flow.spec.ts >> Categories - 30 Real Categories >> should display category cards with proper structure
- Location: e2e\auth-flow.spec.ts:103:3

# Error details

```
Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:5173/categorias
Call log:
  - navigating to "http://localhost:5173/categorias", waiting until "domcontentloaded"

```

# Test source

```ts
  4   |   test.setTimeout(120000);
  5   | 
  6   |   test.describe('Login & Profile Persistence', () => {
  7   |     test('should show login button when not authenticated', async ({ page }) => {
  8   |       await page.goto('/', { waitUntil: 'load', timeout: 60000 });
  9   | 
  10  |       const loginLink = page.locator('a[href="/login"]').first();
  11  |       await expect(loginLink).toBeVisible({ timeout: 15000 });
  12  |     });
  13  | 
  14  |     test('should navigate to login page', async ({ page }) => {
  15  |       await page.goto('/login', { waitUntil: 'domcontentloaded', timeout: 15000 });
  16  |       await expect(page).toHaveURL(/\/login/);
  17  |       const emailInput = page.locator('input[type="email"], input[name="email"]').first();
  18  |       await expect(emailInput).toBeVisible();
  19  |     });
  20  |   });
  21  | 
  22  |   test.describe('Meu Perfil - Authenticated User', () => {
  23  |     test.use({ storageState: { cookies: [], origins: [] } });
  24  | 
  25  |     test('should redirect to login when accessing /perfil without auth', async ({ page }) => {
  26  |       await page.goto('/perfil', { waitUntil: 'domcontentloaded', timeout: 15000 });
  27  |       // Should redirect to login or show login prompt
  28  |       await expect(page).toHaveURL(/\/login/);
  29  |     });
  30  | 
  31  |     test('should show profile page after login (requires manual auth)', async ({ page }) => {
  32  |       // This test requires manual login - skip in CI
  33  |       test.skip(true, 'Requires manual login with real credentials');
  34  |     });
  35  |   });
  36  | });
  37  | 
  38  | test.describe('Admin Access Control', () => {
  39  |   test.setTimeout(60000);
  40  | 
  41  |   test.describe('Non-Admin Users', () => {
  42  |     test.beforeEach(async ({ page }) => {
  43  |       await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 30000 });
  44  |       await page.context().clearCookies();
  45  |       await page.evaluate(() => {
  46  |         localStorage.clear();
  47  |         sessionStorage.clear();
  48  |       });
  49  |       await page.waitForTimeout(500);
  50  |     });
  51  | 
  52  |     test('should redirect non-admin from /admin to home', async ({ page }) => {
  53  |       await page.goto('/admin', { waitUntil: 'domcontentloaded', timeout: 15000 });
  54  |       await expect(page).toHaveURL('/');
  55  |     });
  56  | 
  57  |     test('should redirect non-admin from /admin/users to home', async ({ page }) => {
  58  |       await page.goto('/admin/users', { waitUntil: 'domcontentloaded', timeout: 15000 });
  59  |       await expect(page).toHaveURL('/');
  60  |     });
  61  |   });
  62  | 
  63  |   test.describe('Admin User (wesleybizerra)', () => {
  64  |     test.use({ storageState: { cookies: [], origins: [] } });
  65  | 
  66  |     test('should allow admin access to /admin dashboard', async ({ page }) => {
  67  |       // This test requires manual login as admin - skip in CI
  68  |       test.skip(true, 'Requires manual login as admin user wesleybizerra');
  69  |     });
  70  | 
  71  |     test('should persist admin session after page refresh', async ({ page }) => {
  72  |       test.skip(true, 'Requires manual login as admin user wesleybizerra');
  73  |     });
  74  | 
  75  |     test('should access all admin sub-routes', async ({ page }) => {
  76  |       test.skip(true, 'Requires manual login as admin user wesleybizerra');
  77  |     });
  78  |   });
  79  | });
  80  | 
  81  | test.describe('Categories - 30 Real Categories', () => {
  82  |   test.setTimeout(60000);
  83  | 
  84  |   test('should load /categorias with all 30 categories', async ({ page }) => {
  85  |     await page.goto('/categorias', { waitUntil: 'domcontentloaded', timeout: 30000 });
  86  | 
  87  |     // Wait for categories to load - wait for the Categories page list element
  88  |     await page.waitForSelector('[role="list"]', { timeout: 15000 });
  89  | 
  90  |     // Count category cards - look for links in the categories list
  91  |     const categoryCards = page.locator('[role="list"] a[href^="/categoria/"]');
  92  |     const count = await categoryCards.count();
  93  | 
  94  |     // Should have at least some categories (30 expected)
  95  |     expect(count).toBeGreaterThan(0);
  96  | 
  97  |     // Verify no horizontal overflow
  98  |     const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
  99  |     const windowWidth = await page.evaluate(() => window.innerWidth);
  100 |     expect(bodyWidth).toBeLessThanOrEqual(windowWidth + 20); // Allow small margin
  101 |   });
  102 | 
  103 |   test('should display category cards with proper structure', async ({ page }) => {
> 104 |     await page.goto('/categorias', { waitUntil: 'domcontentloaded', timeout: 30000 });
      |                ^ Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:5173/categorias
  105 |     await page.waitForSelector('[role="list"] a[href^="/categoria/"]', { timeout: 15000 });
  106 | 
  107 |     const firstCard = page.locator('[role="list"] a[href^="/categoria/"]').first();
  108 |     await expect(firstCard).toBeVisible();
  109 | 
  110 |     // Check card has name, post count, and icon area
  111 |     await expect(firstCard.locator('h3, [class*="font-semibold"]')).toBeVisible();
  112 |   });
  113 | 
  114 |   test('should search categories', async ({ page }) => {
  115 |     await page.goto('/categorias', { waitUntil: 'domcontentloaded', timeout: 30000 });
  116 |     await page.waitForSelector('[role="list"]', { timeout: 15000 });
  117 | 
  118 |     // Use the Categories page search input (not the header search) - it's in the search/sort bar
  119 |     const searchInput = page.locator('input[placeholder="Buscar categorias..."]').first();
  120 |     await expect(searchInput).toBeVisible();
  121 |     await searchInput.fill('tecnologia');
  122 |     await page.waitForTimeout(500);
  123 | 
  124 |     // Should filter results
  125 |     const visibleCards = page.locator('[role="list"] a[href^="/categoria/"]:visible');
  126 |     const count = await visibleCards.count();
  127 |     expect(count).toBeGreaterThanOrEqual(0);
  128 |   });
  129 | 
  130 |   test('should sort categories', async ({ page }) => {
  131 |     await page.goto('/categorias', { waitUntil: 'domcontentloaded', timeout: 30000 });
  132 |     await page.waitForSelector('[role="list"]', { timeout: 15000 });
  133 | 
  134 |     const select = page.locator('select[aria-label="Ordenar categorias"]').first();
  135 |     await select.selectOption('posts_desc');
  136 |     await page.waitForTimeout(500);
  137 | 
  138 |     // Should reorder
  139 |     const firstCard = page.locator('[role="list"] a[href^="/categoria/"]').first();
  140 |     await expect(firstCard).toBeVisible();
  141 |   });
  142 | });
  143 | 
  144 | test.describe('Category Detail Pages - All 30 Categories', () => {
  145 |   test.setTimeout(60000);
  146 | 
  147 |   const testSlugs = [
  148 |     'tecnologia', 'geral', 'noticias', 'esportes', 'entretenimento',
  149 |     'jogos', 'musica', 'filmes', 'series', 'livros',
  150 |     'arte', 'design', 'fotografia', 'video', 'programacao',
  151 |     'desenvolvimento', 'inteligencia-artificial', 'ciencia', 'educacao', 'saude',
  152 |     'fitness', 'beleza', 'moda', 'comida', 'viagem',
  153 |     'carros', 'motos', 'imoveis', 'empregos', 'negocios', 'financas'
  154 |   ];
  155 | 
  156 |   for (const slug of testSlugs) {
  157 |     test(`should load /categoria/${slug} without 404`, async ({ page }) => {
  158 |       await page.goto(`/categoria/${slug}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  159 | 
  160 |       // Should not redirect to 404 or home
  161 |       const url = page.url();
  162 |       expect(url).toContain(`/categoria/${slug}`);
  163 | 
  164 |       // Should show category name or proper empty state - wait for main to be rendered
  165 |       await page.waitForSelector('main', { timeout: 15000 });
  166 |       const main = page.locator('main');
  167 |       await expect(main).toBeVisible();
  168 | 
  169 |       // Check for no horizontal overflow
  170 |       const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
  171 |       const windowWidth = await page.evaluate(() => window.innerWidth);
  172 |       expect(bodyWidth).toBeLessThanOrEqual(windowWidth + 20);
  173 |     });
  174 |   }
  175 | 
  176 |   test('should handle invalid category slug gracefully', async ({ page }) => {
  177 |     await page.goto('/categoria/invalid-category-slug-12345', { waitUntil: 'domcontentloaded', timeout: 15000 });
  178 | 
  179 |     // Should show 404 or redirect to /categorias
  180 |     const url = page.url();
  181 |     expect(url).toMatch(/\/categoria\/|404|\/categorias/);
  182 |   });
  183 | });
  184 | 
  185 | test.describe('Responsive Design', () => {
  186 |   test.setTimeout(60000);
  187 | 
  188 |   const viewports = [
  189 |     { name: 'mobile', width: 375, height: 667 },
  190 |     { name: 'tablet', width: 768, height: 1024 },
  191 |     { name: 'desktop', width: 1280, height: 720 },
  192 |     { name: 'large-desktop', width: 1920, height: 1080 },
  193 |   ];
  194 | 
  195 |   for (const vp of viewports) {
  196 |     test(`should work on ${vp.name} (${vp.width}x${vp.height})`, async ({ page }) => {
  197 |       await page.setViewportSize({ width: vp.width, height: vp.height });
  198 |       await page.goto('/categorias', { waitUntil: 'domcontentloaded', timeout: 30000 });
  199 |       await page.waitForSelector('main', { timeout: 15000 });
  200 | 
  201 |       // No horizontal scroll (allow small tolerance for padding/scrollbar)
  202 |       const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
  203 |       expect(bodyWidth).toBeLessThanOrEqual(vp.width + 50);
  204 | 
```