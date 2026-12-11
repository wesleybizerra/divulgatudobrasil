# DivulgaTudo Brasil

Plataforma de publicação de conteúdo gratuita e de código aberto, onde usuários podem compartilhar seus projetos, vídeos, redes sociais, produtos, serviços e portfólios.

## Tecnologias

- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS + Framer Motion + Lucide Icons + React Router v6
- **Backend**: Supabase (PostgreSQL) com RLS (Row Level Security)
- **Autenticação**: Supabase Auth com provedor OAuth (Google, GitHub, etc.)
- **Banco de Dados**: PostgreSQL com RLS e triggers
- **Deploy**: Netlify
- **Testes**: Vitest + Playwright

## Funcionalidades

- Autenticação de usuário (login, registro, recuperação de senha)
- Criação de posts com suporte a YouTube, imagens e vídeos
- Feed de publicações com filtros e busca
- Perfis de usuário com seguidores e estatísticas
- Painel administrativo para gestão de conteúdo
- SEO otimizado
- Modo escuro e animações suaves
- Responsivo para todos os dispositivos

## Requisitos

- Node.js 20+
- NPM 9+
- Conta no Supabase (https://supabase.com)

## Configuração Inicial

1. Crie um projeto no Supabase
2. Copie as credenciais (API URL e anônimo) para `.env.local`
3. Instale as dependências:

```bash
npm install
```

4. Inicie o projeto:

```bash
npm run dev
```

5. Acesse http://localhost:3000

## Scripts

- `npm run dev` - Inicia o servidor de desenvolvimento
- `npm run build` - Compila o projeto para produção
- `npm run preview` - Visualiza a versão de produção localmente
- `npm test` - Executa testes unitários
- `npm run test:e2e` - Executa testes end-to-end

## Deploy no Netlify

1. Faça push do projeto para um repositório GitHub
2. Crie um novo site no Netlify
3. Conecte seu repositório GitHub
4. Defina o comando de build como `npm run build`
5. Defina o diretório de publicação como `dist`
6. Clique em "Deploy site"

## Estrutura de Diretórios

- `src/pages` - Páginas da aplicação
- `src/components` - Componentes reutilizáveis
- `src/services` - Serviços de API e integração com Supabase
- `src/contexts` - Context API para gerenciamento de estado
- `src/hooks` - Hooks personalizados
- `src/types` - Definições de tipos TypeScript
- `src/contexts` - Context API para gerenciamento de estado
- `src/services` - Serviços de API e integração com Supabase
- `src/contexts` - Context API para gerenciamento de estado
- `src/hooks` - Hooks personalizados
- `src/types` - Definições de tipos TypeScript

## Contribuição

1. Faça um fork do projeto
2. Crie uma branch para sua nova feature
3. Commit suas alterações
4. Envie um pull request

## Licença

Licença MIT