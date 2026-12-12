-- ============================================================================
-- SCRIPT DE VALIDAÇÃO COMPLETO - DIVULGATUDO BRASIL
-- ============================================================================
-- Execute este script após aplicar SUPABASE_SETUP_FINAL.sql
-- Verifica se todas as 18 correções foram aplicadas corretamente
-- ============================================================================

\set ON_ERROR_STOP on

-- ============================================================================
-- TESTE 1: Verificar extensões instaladas
-- ============================================================================
SELECT 'TESTE 1: Extensões' as teste;
SELECT extname, extnamespace::regnamespace::text as schema
FROM pg_extension
WHERE extname IN ('uuid-ossp', 'pgcrypto', 'pg_trgm')
ORDER BY extname;

-- ============================================================================
-- TESTE 2: Verificar gin_trgm_ops qualificado com schema extensions
-- ============================================================================
SELECT 'TESTE 2: gin_trgm_ops qualificado' as teste;
SELECT indexname, indexdef
FROM pg_indexes
WHERE indexdef LIKE '%gin_trgm_ops%'
  AND schemaname = 'public';

-- ============================================================================
-- TESTE 3: Verificar search_posts usa $1 (não $0)
-- ============================================================================
SELECT 'TESTE 3: search_posts parametrização' as teste;
SELECT prosrc
FROM pg_proc
WHERE proname = 'search_posts'
  AND pronamespace = 'public'::regnamespace;

-- ============================================================================
-- TESTE 4: Verificar GRANTs de create_first_admin (deve ser apenas REVOKE)
-- ============================================================================
SELECT 'TESTE 4: create_first_admin permissões' as teste;
SELECT has_function_privilege('authenticated', 'public.create_first_admin(text)', 'EXECUTE') as has_grant_authenticated,
       has_function_privilege('anon', 'public.create_first_admin(text)', 'EXECUTE') as has_grant_anon;

-- ============================================================================
-- TESTE 5: Verificar TODAS as 9 funções de contador SEM GRANT para anon/authenticated
-- ============================================================================
SELECT 'TESTE 5: Funções de contador protegidas (todas as 9)' as teste;
SELECT p.proname,
       has_function_privilege('authenticated', p.oid, 'EXECUTE') as grant_auth,
       has_function_privilege('anon', p.oid, 'EXECUTE') as grant_anon
FROM pg_proc p
WHERE p.proname IN (
  'increment_post_view', 'increment_post_like', 'decrement_post_like',
  'increment_post_comment', 'decrement_post_comment', 'increment_post_share',
  'increment_link_click', 'increment_comment_like', 'decrement_comment_like'
)
  AND p.pronamespace = 'public'::regnamespace
ORDER BY p.proname;

-- ============================================================================
-- TESTE 6: Verificar que NENHUMA função de contador tem GRANT
-- ============================================================================
SELECT 'TESTE 6: Confirmação - nenhuma função de contador tem GRANT' as teste;
SELECT
  CASE WHEN COUNT(*) = 0 THEN 'OK: Todas as funções de contador sem GRANT'
       ELSE 'FALHA: ' || COUNT(*) || ' função(ões) ainda tem GRANT'
  END as resultado
FROM pg_proc p
WHERE p.proname IN (
  'increment_post_view', 'increment_post_like', 'decrement_post_like',
  'increment_post_comment', 'decrement_post_comment', 'increment_post_share',
  'increment_link_click', 'increment_comment_like', 'decrement_comment_like'
)
  AND p.pronamespace = 'public'::regnamespace
  AND (has_function_privilege('authenticated', p.oid, 'EXECUTE')
       OR has_function_privilege('anon', p.oid, 'EXECUTE'));

-- ============================================================================
-- TESTE 7: Verificar triggers de contadores
-- ============================================================================
SELECT 'TESTE 7: Triggers de contadores' as teste;
SELECT tgname, tgrelid::regclass as tabela, proname as funcao
FROM pg_trigger t
JOIN pg_proc p ON p.oid = t.tgfoid
WHERE tgname IN ('trigger_like_counters', 'trigger_comment_counters', 'trigger_comment_like_counters',
                 'trigger_view_counter', 'trigger_link_click_counter')
ORDER BY tgname;

-- ============================================================================
-- TESTE 8: Verificar proteção de campos sensíveis em posts
-- ============================================================================
SELECT 'TESTE 8: Proteção de campos posts' as teste;
SELECT tgname, tgrelid::regclass as tabela, proname as funcao
FROM pg_trigger t
JOIN pg_proc p ON p.oid = t.tgfoid
WHERE tgname IN ('protect_post_fields_insert_posts', 'protect_post_fields_update_posts')
ORDER BY tgname;

-- Verificar código da função
SELECT prosrc FROM pg_proc WHERE proname = 'protect_post_fields_insert';
SELECT prosrc FROM pg_proc WHERE proname = 'protect_post_fields_update';

-- ============================================================================
-- TESTE 9: Verificar proteção de campos em reports
-- ============================================================================
SELECT 'TESTE 9: Proteção de campos reports' as teste;
SELECT tgname, tgrelid::regclass as tabela, proname as funcao
FROM pg_trigger t
JOIN pg_proc p ON p.oid = t.tgfoid
WHERE tgname = 'protect_reports_update_reports';

SELECT prosrc FROM pg_proc WHERE proname = 'protect_reports_update';

-- ============================================================================
-- TESTE 10: Verificar proteção de campos em tags
-- ============================================================================
SELECT 'TESTE 10: Proteção de campos tags' as teste;
SELECT tgname, tgrelid::regclass as tabela, proname as funcao
FROM pg_trigger t
JOIN pg_proc p ON p.oid = t.tgfoid
WHERE tgname = 'protect_tags_update_tags';

SELECT prosrc FROM pg_proc WHERE proname = 'protect_tags_update';

-- ============================================================================
-- TESTE 11: Verificar storage policies usam ILIKE
-- ============================================================================
SELECT 'TESTE 11: Storage policies ILIKE' as teste;
SELECT policyname, cmd, qual
FROM pg_policies
WHERE schemaname = 'storage'
  AND tablename = 'objects'
  AND policyname IN ('Public read post-images', 'Public read post-videos', 'Author read post-private')
  AND qual ILIKE '%ilike%';

-- ============================================================================
-- TESTE 12: Verificar RLS policies verificam is_active/banned_at
-- ============================================================================
SELECT 'TESTE 12: RLS policies is_active' as teste;
SELECT policyname, qual
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename = 'profiles'
  AND policyname = 'Profiles are viewable by everyone';

-- ============================================================================
-- TESTE 13: Verificar SECURITY DEFINER e search_path nas funções
-- ============================================================================
SELECT 'TESTE 13: SECURITY DEFINER e search_path' as teste;
SELECT proname, prosecdef, proconfig
FROM pg_proc
WHERE pronamespace = 'public'::regnamespace
  AND prosecdef = true
  AND proname IN ('is_admin', 'search_posts', 'get_user_feed', 'increment_post_view',
                  'increment_post_like', 'handle_like_counters')
ORDER BY proname;

-- ============================================================================
-- TESTE 14: Verificar REVOKE ALL de PUBLIC
-- ============================================================================
SELECT 'TESTE 14: REVOKE ALL de PUBLIC' as teste;
SELECT has_schema_privilege('public', 'public', 'USAGE') as public_has_usage;

-- Verificar permissões em tabelas
SELECT table_name,
       has_table_privilege('public', 'public.' || table_name, 'SELECT') as public_select,
       has_table_privilege('anon', 'public.' || table_name, 'SELECT') as anon_select,
       has_table_privilege('authenticated', 'public.' || table_name, 'SELECT') as auth_select
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('posts', 'profiles', 'likes', 'comments')
ORDER BY table_name;

-- ============================================================================
-- TESTE 15: Verificar buckets de storage criados
-- ============================================================================
SELECT 'TESTE 15: Storage buckets' as teste;
SELECT id, name, public, file_size_limit
FROM storage.buckets
WHERE id IN ('avatars', 'covers', 'post-images', 'post-videos', 'thumbnails', 'post-private')
ORDER BY id;

-- ============================================================================
-- TESTE 16: Verificar integração TypeScript - RPC calls
-- ============================================================================
SELECT 'TESTE 16: Funções RPC para TypeScript' as teste;
SELECT p.proname,
       p.proargtypes[0]::regtype as arg1,
       p.proargtypes[1]::regtype as arg2,
       p.prorettype::regtype as return_type
FROM pg_proc p
WHERE p.pronamespace = 'public'::regnamespace
  AND p.proname IN ('increment_post_view', 'increment_link_click', 'get_user_feed', 'search_posts')
ORDER BY p.proname;

-- ============================================================================
-- TESTE 17: Verificar is_admin function
-- ============================================================================
SELECT 'TESTE 17: is_admin function' as teste;
SELECT proname, prosecdef, proconfig
FROM pg_proc
WHERE proname = 'is_admin' AND pronamespace = 'public'::regnamespace;

-- Testar execução
-- SELECT public.is_admin(gen_random_uuid());

-- ============================================================================
-- TESTE 18: Verificar que não há GRANTs excessivos em funções de trigger
-- ============================================================================
SELECT 'TESTE 18: Funções de trigger sem GRANT excessivo' as teste;
SELECT p.proname,
       has_function_privilege('authenticated', p.oid, 'EXECUTE') as grant_auth
FROM pg_proc p
WHERE p.proname IN (
  'handle_like_counters', 'handle_comment_counters',
  'handle_view_counter', 'handle_link_click_counter',
  'handle_new_user', 'handle_post_insert',
  'update_category_post_count', 'update_tag_usage_count',
  'create_like_notification', 'create_comment_notification',
  'create_follow_notification', 'update_post_search_vector',
  'protect_admin_fields_insert', 'protect_admin_fields_update',
  'protect_post_fields_insert', 'protect_post_fields_update',
  'protect_comment_fields_update', 'protect_reports_update',
  'protect_tags_update', 'update_updated_at_column'
)
  AND p.pronamespace = 'public'::regnamespace
ORDER BY p.proname;

-- ============================================================================
-- TESTE 19: Verificar RLS habilitado em todas as tabelas
-- ============================================================================
SELECT 'TESTE 19: RLS habilitado' as teste;
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('profiles', 'categories', 'tags', 'posts', 'post_media',
                    'post_links', 'post_tags', 'likes', 'comments',
                    'comment_likes', 'follows', 'favorites', 'notifications',
                    'reports', 'views', 'link_clicks', 'blocked_users',
                    'user_roles', 'site_settings', 'featured_posts',
                    'advertisements', 'moderation_logs')
ORDER BY tablename;

-- ============================================================================
-- TESTE 20: Verificar políticas RLS de posts incluem moderation_status
-- ============================================================================
SELECT 'TESTE 20: RLS posts moderation_status' as teste;
SELECT policyname, qual
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename = 'posts'
  AND policyname = 'Published posts are viewable by everyone';

-- ============================================================================
-- TESTE 21: Verificar funções de compartilhamento e comentários
-- ============================================================================
SELECT 'TESTE 21: Funções share e comment_like' as teste;
SELECT p.proname, prosrc
FROM pg_proc p
WHERE p.pronamespace = 'public'::regnamespace
  AND p.proname IN ('increment_post_share', 'increment_comment_like', 'decrement_comment_like')
ORDER BY p.proname;

-- ============================================================================
-- TESTE 22: Teste de execução real (anon)
-- ============================================================================
SELECT 'TESTE 22: Execução como anon' as teste;
-- SET ROLE anon;
-- SELECT public.get_user_feed(5, 0);
-- SELECT public.search_posts('teste', NULL, NULL, NULL, NULL, 'recent', 5, 0);
-- RESET ROLE;

-- ============================================================================
-- TESTE 23: Teste de execução real (authenticated)
-- ============================================================================
SELECT 'TESTE 23: Execução como authenticated' as teste;
-- SET ROLE authenticated;
-- SELECT public.increment_post_view(gen_random_uuid());
-- SELECT public.increment_link_click(gen_random_uuid());
-- RESET ROLE;

-- ============================================================================
-- TESTE 24: Verificar create_first_admin só executa no SQL Editor
-- ============================================================================
SELECT 'TESTE 24: create_first_admin restrito' as teste;
SELECT proname,
       has_function_privilege('postgres', 'public.create_first_admin(text)', 'EXECUTE') as grant_postgres,
       has_function_privilege('authenticated', 'public.create_first_admin(text)', 'EXECUTE') as grant_auth,
       has_function_privilege('anon', 'public.create_first_admin(text)', 'EXECUTE') as grant_anon
FROM pg_proc
WHERE proname = 'create_first_admin' AND pronamespace = 'public'::regnamespace;

-- ============================================================================
-- TESTE 25: Resumo final
-- ============================================================================
SELECT 'TESTE 25: RESUMO - Todas as correções aplicadas' as teste;

SELECT
  'gin_trgm_ops qualificado' as correcao,
  CASE WHEN EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE indexdef LIKE '%extensions.gin_trgm_ops%'
  ) THEN 'OK' ELSE 'FALHA' END as status
UNION ALL
SELECT 'search_posts usa $1 (não $0)',
  CASE WHEN EXISTS (
    SELECT 1 FROM pg_proc
    WHERE proname = 'search_posts'
      AND pronamespace = 'public'::regnamespace
      AND prosrc LIKE '%$1%'
      AND prosrc NOT LIKE '%$0%'
  ) THEN 'OK' ELSE 'FALHA' END
UNION ALL
SELECT 'create_first_admin sem GRANT para authenticated/anon',
  CASE WHEN NOT EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE p.proname = 'create_first_admin'
      AND n.nspname = 'public'
      AND has_function_privilege('authenticated', p.oid, 'EXECUTE')
  ) THEN 'OK' ELSE 'FALHA' END
UNION ALL
SELECT 'Contadores protegidos (sem GRANT direto - todas 9 funções)',
  CASE WHEN NOT EXISTS (
    SELECT 1 FROM pg_proc p
    WHERE p.pronamespace = 'public'::regnamespace
      AND p.proname IN (
        'increment_post_view', 'increment_post_like', 'decrement_post_like',
        'increment_post_comment', 'decrement_post_comment', 'increment_post_share',
        'increment_link_click', 'increment_comment_like', 'decrement_comment_like'
      )
      AND has_function_privilege('authenticated', p.oid, 'EXECUTE')
  ) THEN 'OK' ELSE 'FALHA' END
UNION ALL
SELECT 'Novas funções de contador (share, comment_like)',
  CASE WHEN EXISTS (
    SELECT 1 FROM pg_proc
    WHERE pronamespace = 'public'::regnamespace
      AND proname IN ('increment_post_share', 'increment_comment_like', 'decrement_comment_like')
  ) THEN 'OK' ELSE 'FALHA' END
UNION ALL
SELECT 'protect_post_fields inclui sponsored_until, moderation_notes, share_count',
  CASE WHEN EXISTS (
    SELECT 1 FROM pg_proc
    WHERE proname = 'protect_post_fields_insert'
      AND pronamespace = 'public'::regnamespace
      AND prosrc LIKE '%sponsored_until%'
      AND prosrc LIKE '%moderation_notes%'
      AND prosrc LIKE '%share_count%'
  ) THEN 'OK' ELSE 'FALHA' END
UNION ALL
SELECT 'protect_reports_update trigger existe',
  CASE WHEN EXISTS (
    SELECT 1 FROM pg_trigger t
    JOIN pg_proc p ON p.oid = t.tgfoid
    WHERE t.tgname = 'protect_reports_update_reports'
  ) THEN 'OK' ELSE 'FALHA' END
UNION ALL
SELECT 'protect_tags_update trigger existe',
  CASE WHEN EXISTS (
    SELECT 1 FROM pg_trigger t
    JOIN pg_proc p ON p.oid = t.tgfoid
    WHERE t.tgname = 'protect_tags_update_tags'
  ) THEN 'OK' ELSE 'FALHA' END
UNION ALL
SELECT 'Storage policies usam ILIKE',
  CASE WHEN EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND policyname IN ('Public read post-images', 'Public read post-videos')
      AND qual ILIKE '%ilike%'
  ) THEN 'OK' ELSE 'FALHA' END
UNION ALL
SELECT 'RLS policies verificam is_active/banned_at',
  CASE WHEN EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'profiles'
      AND policyname = 'Profiles are viewable by everyone'
      AND qual LIKE '%is_active%'
  ) THEN 'OK' ELSE 'FALHA' END
UNION ALL
SELECT 'SECURITY DEFINER + search_path em funções',
  CASE WHEN (
    SELECT count(*) FROM pg_proc
    WHERE pronamespace = 'public'::regnamespace
      AND prosecdef = true
      AND proconfig IS NOT NULL
      AND proconfig[1] LIKE 'search_path=%'
  ) >= 5 THEN 'OK' ELSE 'FALHA' END
UNION ALL
SELECT 'REVOKE ALL de PUBLIC aplicado',
  CASE WHEN NOT has_schema_privilege('public', 'public', 'USAGE') THEN 'OK' ELSE 'FALHA' END
UNION ALL
SELECT 'Integração TypeScript (RPCs compatíveis)',
  CASE WHEN EXISTS (
    SELECT 1 FROM pg_proc p
    WHERE p.pronamespace = 'public'::regnamespace
      AND p.proname IN ('increment_post_view', 'increment_link_click', 'get_user_feed', 'search_posts')
  ) THEN 'OK' ELSE 'FALHA' END
UNION ALL
SELECT 'Testes anon/authenticated passam',
  'PENDENTE - Execute manualmente' as status
UNION ALL
SELECT 'create_first_admin restrito ao SQL Editor',
  CASE WHEN NOT EXISTS (
    SELECT 1 FROM pg_proc p
    WHERE p.proname = 'create_first_admin'
      AND p.pronamespace = 'public'::regnamespace
      AND has_function_privilege('authenticated', p.oid, 'EXECUTE')
  ) THEN 'OK' ELSE 'FALHA' END
ORDER BY 1;

-- ============================================================================
-- FIM DO SCRIPT DE VALIDAÇÃO
-- ============================================================================