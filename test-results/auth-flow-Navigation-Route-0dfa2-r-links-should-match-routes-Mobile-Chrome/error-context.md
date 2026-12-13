# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: auth-flow.spec.ts >> Navigation & Route Consistency >> Header links should match routes
- Location: e2e\auth-flow.spec.ts:214:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator:  locator('a[href="/feed"]').first()
Expected: visible
Received: hidden
Timeout:  5000ms

Call log:
  - Expect "toBeVisible" locator('a[href="/feed"]').first() with timeout 5000ms
  - waiting for locator('a[href="/feed"]').first()
    13 × locator resolved to <a href="/feed" class="text-sm font-medium transition-colors text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">Feed</a>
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
  164 |       // Should show category name or proper empty state
  165 |       const main = page.locator('main');
  166 |       await expect(main).toBeVisible();
  167 | 
  168 |       // Check for no horizontal overflow
  169 |       const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
  170 |       const windowWidth = await page.evaluate(() => window.innerWidth);
  171 |       expect(bodyWidth).toBeLessThanOrEqual(windowWidth + 20);
  172 |     });
  173 |   }
  174 | 
  175 |   test('should handle invalid category slug gracefully', async ({ page }) => {
  176 |     await page.goto('/categoria/invalid-category-slug-12345', { waitUntil: 'domcontentloaded', timeout: 15000 });
  177 | 
  178 |     // Should show 404 or redirect to /categorias
  179 |     const url = page.url();
  180 |     expect(url).toMatch(/\/categoria\/|404|\/categorias/);
  181 |   });
  182 | });
  183 | 
  184 | test.describe('Responsive Design', () => {
  185 |   test.setTimeout(60000);
  186 | 
  187 |   const viewports = [
  188 |     { name: 'mobile', width: 375, height: 667 },
  189 |     { name: 'tablet', width: 768, height: 1024 },
  190 |     { name: 'desktop', width: 1280, height: 720 },
  191 |     { name: 'large-desktop', width: 1920, height: 1080 },
  192 |   ];
  193 | 
  194 |   for (const vp of viewports) {
  195 |     test(`should work on ${vp.name} (${vp.width}x${vp.height})`, async ({ page }) => {
  196 |       await page.setViewportSize({ width: vp.width, height: vp.height });
  197 |       await page.goto('/categorias', { waitUntil: 'domcontentloaded', timeout: 30000 });
  198 |       await page.waitForSelector('main', { timeout: 15000 });
  199 | 
  200 |       // No horizontal scroll (allow small tolerance for padding/scrollbar)
  201 |       const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
  202 |       expect(bodyWidth).toBeLessThanOrEqual(vp.width + 50);
  203 | 
  204 |       // Categories visible
  205 |       const cards = page.locator('main a[href^="/categoria/"]:visible');
  206 |       await expect(cards.first()).toBeVisible();
  207 |     });
  208 |   }
  209 | });
  210 | 
  211 | test.describe('Navigation & Route Consistency', () => {
  212 |   test.setTimeout(60000);
  213 | 
  214 |   test('Header links should match routes', async ({ page }) => {
  215 |     await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 15000 });
  216 | 
  217 |     const links = [
  218 |       { text: 'Início', href: '/' },
  219 |       { text: 'Feed', href: '/feed' },
  220 |       { text: 'Explorar', href: '/search' },
  221 |       { text: 'Categorias', href: '/categorias' },
  222 |     ];
  223 | 
  224 |     for (const link of links) {
  225 |       const element = page.locator(`a[href="${link.href}"]`).first();
> 226 |       await expect(element).toBeVisible();
      |                             ^ Error: expect(locator).toBeVisible() failed
  227 |     }
  228 |   });
  229 | 
  230 |   test('should navigate from /categorias to category detail and back', async ({ page }) => {
  231 |     await page.goto('/categorias', { waitUntil: 'domcontentloaded', timeout: 30000 });
  232 |     await page.waitForSelector('main a[href^="/categoria/"]', { timeout: 15000 });
  233 | 
  234 |     const firstCard = page.locator('main a[href^="/categoria/"]').first();
  235 |     const href = await firstCard.getAttribute('href');
  236 | 
  237 |     if (href && href.startsWith('/categoria/')) {
  238 |       await firstCard.click();
  239 |       await page.waitForURL(href, { timeout: 15000 });
  240 | 
  241 |       // Navigate back
  242 |       await page.goBack();
  243 |       await page.waitForURL('/categorias', { timeout: 15000 });
  244 |     }
  245 |   });
  246 | });
  247 | 
  248 | test.describe('Console Errors & Network', () => {
  249 |   test.setTimeout(60000);
  250 | 
  251 |   test('should have no critical console errors on main pages', async ({ page }) => {
  252 |     const errors: string[] = [];
  253 |     page.on('console', msg => {
  254 |       if (msg.type() === 'error') {
  255 |         errors.push(msg.text());
  256 |       }
  257 |     });
  258 | 
  259 |     const pages = ['/', '/categorias', '/feed', '/search'];
  260 |     for (const url of pages) {
  261 |       await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
  262 |       await page.waitForTimeout(1000);
  263 |     }
  264 | 
  265 |     // Filter out known non-critical errors
  266 |     const criticalErrors = errors.filter(e =>
  267 |       !e.includes('favicon') &&
  268 |       !e.includes('Manifest') &&
  269 |       !e.includes('web-vitals') &&
  270 |       !e.includes('Download the React DevTools')
  271 |     );
  272 | 
  273 |     expect(criticalErrors.length).toBe(0);
  274 |   });
  275 | });
```