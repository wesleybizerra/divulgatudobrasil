# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: auth-flow.spec.ts >> Authentication Flow - Real Supabase >> Login & Profile Persistence >> should show login button when not authenticated
- Location: e2e\auth-flow.spec.ts:7:5

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator:  locator('a[href="/login"]').first()
Expected: visible
Received: hidden
Timeout:  15000ms

Call log:
  - Expect "toBeVisible" locator('a[href="/login"]').first() with timeout 15000ms
  - waiting for locator('a[href="/login"]').first()
    30 × locator resolved to <a href="/login" class="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors">Entrar</a>
       - unexpected value "hidden"

```

```yaml
- banner:
  - button:
    - img
  - link "DBB":
    - /url: /
  - button "Alternar tema":
    - img
  - link "Divulgar":
    - /url: /divulgar
    - img
    - text: Divulgar
- complementary:
  - img
  - heading "DBB" [level=2]
  - navigation:
    - link "Início":
      - /url: /
    - link "Feed":
      - /url: /feed
    - link "Categorias":
      - /url: /categorias
    - link "Dashboard":
      - /url: /dashboard
    - link "Admin":
      - /url: /admin
  - button "Fechar":
    - img
    - text: Fechar
- main:
  - img
  - text: Plataforma gratuita para divulgar seu trabalho
  - heading "DIVULGUE SEU TRABALHO PARA O MUNDO!" [level=1]
  - paragraph: Compartilhe seus vídeos, redes sociais, produtos, serviços e projetos. Conquiste novas oportunidades e alcance mais pessoas gratuitamente.
  - link "COMEÇAR A DIVULGAR GRÁTIS":
    - /url: /divulgar
    - img
    - text: COMEÇAR A DIVULGAR GRÁTIS
  - link "Explorar Publicações":
    - /url: /feed
    - img
    - text: Explorar Publicações
  - img
  - searchbox "Pesquise publicações, canais, produtos, serviços..."
  - paragraph: "Experimente: \"canal de jogos\", \"curso de programação\", \"loja de roupas\""
  - img
  - text: 1,250 Usuários
  - img
  - text: 3,420 Publicações
  - img
  - text: 156,000 Visualizações
  - img
  - text: 45,800 Curtidas
  - heading "Como funciona" [level=2]
  - paragraph: Em poucos passos, seu trabalho estará visível para milhares de pessoas
  - text: "01"
  - img
  - heading "Crie sua conta" [level=3]
  - paragraph: Cadastre-se gratuitamente com e-mail ou Google. Complete seu perfil com foto, bio e links das suas redes sociais.
  - text: "02"
  - img
  - heading "Publique seu trabalho" [level=3]
  - paragraph: Use nosso editor completo para criar publicações ricas com textos, imagens, vídeos, links do YouTube, redes sociais e muito mais.
  - text: "03"
  - img
  - heading "Alcance o mundo" [level=3]
  - paragraph: Sua publicação aparece no feed, nas buscas e nas categorias. Ganhe visualizações, curtidas, comentários e novos seguidores.
  - heading "Categorias Populares" [level=2]
  - paragraph: Encontre o que procura navegando pelas categorias
  - link "Ver todas":
    - /url: /categorias
    - text: Ver todas
    - img
  - link "YouTube":
    - /url: /categoria/youtube
    - img
    - text: YouTube
  - link "Redes Sociais":
    - /url: /categoria/redes-sociais
    - img
    - text: Redes Sociais
  - link "Entretenimento":
    - /url: /categoria/entretenimento
    - img
    - text: Entretenimento
  - link "Games":
    - /url: /categoria/games
    - img
    - text: Games
  - link "Tecnologia":
    - /url: /categoria/tecnologia
    - img
    - text: Tecnologia
  - link "Música":
    - /url: /categoria/musica
    - img
    - text: Música
  - link "Educação":
    - /url: /categoria/educacao
    - img
    - text: Educação
  - link "Humor":
    - /url: /categoria/humor
    - img
    - text: Humor
  - link "Ver todas as 20 categorias":
    - /url: /categorias
    - text: Ver todas as 20 categorias
    - img
  - heading "Publicações Recentes" [level=2]
  - paragraph: O que há de novo na plataforma
  - link "Ver feed completo":
    - /url: /feed
    - text: Ver feed completo
    - img
  - heading "Mais Populares" [level=2]
  - paragraph: Publicações com mais engajamento esta semana
  - link "Ver ranking":
    - /url: /feed?filter=popular
    - text: Ver ranking
    - img
  - img
  - text: Totalmente gratuito • Sem taxas ocultas • Para sempre
  - heading "Pronto para divulgar seu trabalho?" [level=2]
  - paragraph: Junte-se a milhares de criadores, empreendedores e profissionais que já estão alcançando novas audiências com o DivulgaTudo Brasil.
  - link "COMEÇAR AGORA - GRÁTIS":
    - /url: /divulgar
    - img
    - text: COMEÇAR AGORA - GRÁTIS
  - link "Explorar a plataforma":
    - /url: /feed
    - img
    - text: Explorar a plataforma
  - heading "Tudo que você precisa para crescer" [level=2]
  - paragraph: Recursos poderosos para tornar sua divulgação profissional e eficaz
  - img
  - heading "Player YouTube Automático" [level=3]
  - paragraph: Cole o link e o vídeo aparece incorporado. Suporte a Shorts, Lives e vídeos normais com controles oficiais.
  - img
  - heading "Redes Sociais Integradas" [level=3]
  - paragraph: Links para Instagram, TikTok, Facebook, Twitch, WhatsApp e mais. Cards profissionais quando embed não disponível.
  - img
  - heading "Upload de Mídia" [level=3]
  - paragraph: Imagens JPG, PNG, WebP, GIF e vídeos MP4/WebM. Compressão automática, thumbnails e galeria responsiva.
  - img
  - heading "Engajamento Real" [level=3]
  - paragraph: Curtidas, comentários, respostas, compartilhamentos, favoritos e seguidores. Contadores baseados em dados reais.
  - img
  - heading "Busca Inteligente" [level=3]
  - paragraph: Pesquisa full-text no PostgreSQL com filtros por categoria, autor, tags, localização e sugestões automáticas.
  - img
  - heading "Segurança e Moderação" [level=3]
  - paragraph: RLS no banco, validação server-side, rate limiting, denúncias, bloqueio de usuários e LGPD compliance.
  - img
  - heading "Analytics no Dashboard" [level=3]
  - paragraph: Visualizações, cliques nos links, crescimento de seguidores, desempenho por publicação e gráficos de tendência.
  - img
  - heading "SEO Otimizado" [level=3]
  - paragraph: Meta tags dinâmicas, Open Graph, Twitter Cards, sitemap XML, URLs canônicas e Schema.org para Google.
  - img
  - heading "Totalmente Responsivo" [level=3]
  - paragraph: Funciona perfeitamente em mobile, tablet e desktop. Modo escuro, acessibilidade e animações otimizadas.
- contentinfo:
  - link "DBB DivulgaTudo Brasil":
    - /url: /
  - paragraph: Seu trabalho merece ser visto pelo mundo. A plataforma gratuita para divulgar seus projetos, produtos, serviços e conteúdos.
  - link "Facebook":
    - /url: https://facebook.com/divulgatudobrasil
    - img
  - link "Twitter":
    - /url: https://twitter.com/divulgatudobr
    - img
  - link "Instagram":
    - /url: https://instagram.com/divulgatudobrasil
    - img
  - link "YouTube":
    - /url: https://youtube.com/@divulgatudobrasil
    - img
  - link "GitHub":
    - /url: https://github.com/divulgatudobrasil
    - img
  - link "E-mail":
    - /url: mailto:contato@divulgatudobrasil.com.br
    - img
  - heading "Plataforma" [level=3]
  - list:
    - listitem:
      - link "Como funciona":
        - /url: /como-funciona
    - listitem:
      - link "Categorias":
        - /url: /categorias
    - listitem:
      - link "Criadores em destaque":
        - /url: /criadores
    - listitem:
      - link "Estatísticas":
        - /url: /estatisticas
    - listitem:
      - link "API":
        - /url: /api
  - heading "Empresa" [level=3]
  - list:
    - listitem:
      - link "Sobre nós":
        - /url: /sobre
    - listitem:
      - link "Carreiras":
        - /url: /carreiras
    - listitem:
      - link "Imprensa":
        - /url: /imprensa
    - listitem:
      - link "Blog":
        - /url: /blog
    - listitem:
      - link "Parcerias":
        - /url: /parcerias
  - heading "Suporte" [level=3]
  - list:
    - listitem:
      - link "Central de ajuda":
        - /url: /ajuda
    - listitem:
      - link "Contato":
        - /url: /contato
    - listitem:
      - link "Denúncias":
        - /url: /denuncias
    - listitem:
      - link "Status do sistema":
        - /url: /status
    - listitem:
      - link "Feedback":
        - /url: /feedback
  - heading "Legal" [level=3]
  - list:
    - listitem:
      - link "Termos de uso":
        - /url: /termos
    - listitem:
      - link "Política de privacidade":
        - /url: /privacidade
    - listitem:
      - link "Regras da comunidade":
        - /url: /regras
    - listitem:
      - link "Direitos autorais":
        - /url: /direitos-autorais
    - listitem:
      - link "LGPD":
        - /url: /lgpd
  - paragraph: © 2026 DivulgaTudo Brasil. Todos os direitos reservados.
  - img
  - text: Seguro
  - img
  - text: Brasil
  - img
  - text: Feito com carinho
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | 
  3   | test.describe('Authentication Flow - Real Supabase', () => {
  4   |   test.setTimeout(120000);
  5   | 
  6   |   test.describe('Login & Profile Persistence', () => {
  7   |     test('should show login button when not authenticated', async ({ page }) => {
  8   |       await page.goto('/', { waitUntil: 'load', timeout: 60000 });
  9   | 
  10  |       const loginLink = page.locator('a[href="/login"]').first();
> 11  |       await expect(loginLink).toBeVisible({ timeout: 15000 });
      |                               ^ Error: expect(locator).toBeVisible() failed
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
  104 |     await page.goto('/categorias', { waitUntil: 'domcontentloaded', timeout: 30000 });
  105 |     await page.waitForSelector('[role="list"] a[href^="/categoria/"]', { timeout: 15000 });
  106 | 
  107 |     const firstCard = page.locator('[role="list"] a[href^="/categoria/"]').first();
  108 |     await expect(firstCard).toBeVisible();
  109 | 
  110 |     // Check card has name, post count, and icon area
  111 |     await expect(firstCard.locator('h3, [class*="font-semibold"]')).toBeVisible();
```