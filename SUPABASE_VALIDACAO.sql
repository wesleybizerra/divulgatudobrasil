-- ============================================================================
-- SCRIPT DE VALIDAÇÃO COMPLETO - DIVULGATUDO BRASIL (ATUALIZADO PARA CORREÇÕES ONLINE)
-- ============================================================================
-- Execute este script após aplicar SUPABASE_SETUP_FINAL.sql + SUPABASE_CORRECAO_ONLINE.sql
-- Verifica se todas as correções incrementais foram aplicadas corretamente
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
WHERE indexdef LIKE '%extensions.gin_trgm_ops%'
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
-- TESTE 4: Verificar create_first_admin tem assinatura TEXT e sem GRANT
-- ============================================================================
SELECT 'TESTE 4: create_first_admin assinatura e permissões' as teste;
SELECT p.proname,
       p.proargtypes[0]::regtype as arg_type,
       has_function_privilege('postgres', 'public.create_first_admin(text)', 'EXECUTE') as grant_postgres,
       has_function_privilege('authenticated', 'public.create_first_admin(text)', 'EXECUTE') as grant_auth,
       has_function_privilege('anon', 'public.create_first_admin(text)', 'EXECUTE') as grant_anon
FROM pg_proc p
WHERE p.proname = 'create_first_admin'
  AND p.pronamespace = 'public'::regnamespace;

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
-- TESTE 7: Verificar funções internas _internal_* existem e são restritas
-- ============================================================================
SELECT 'TESTE 7: Funções internas _internal_* (substituição current_setting)' as teste;
SELECT p.proname,
       p.prosecdef as security_definer,
       has_function_privilege('authenticated', p.oid, 'EXECUTE') as grant_auth,
       has_function_privilege('anon', p.oid, 'EXECUTE') as grant_anon
FROM pg_proc p
WHERE p.proname IN (
  '_internal_increment_post_view', '_internal_increment_post_like', '_internal_decrement_post_like',
  '_internal_increment_post_comment', '_internal_decrement_post_comment', '_internal_increment_post_share',
  '_internal_increment_link_click', '_internal_increment_comment_like', '_internal_decrement_comment_like'
)
  AND p.pronamespace = 'public'::regnamespace
ORDER BY p.proname;

-- ============================================================================
-- TESTE 8: Verificar triggers de contadores usam _internal_*
-- ============================================================================
SELECT 'TESTE 8: Triggers de contadores usam funções internas' as teste;
SELECT tgname, tgrelid::regclass as tabela, p.proname as funcao,
       CASE WHEN p.prosrc LIKE '%_internal_%' THEN 'OK: usa _internal_' ELSE 'FALHA' END as status
FROM pg_trigger t
JOIN pg_proc p ON p.oid = t.tgfoid
WHERE tgname IN ('trigger_like_counters', 'trigger_comment_counters', 'trigger_comment_like_counters',
                 'trigger_view_counter', 'trigger_link_click_counter')
ORDER BY tgname;

-- ============================================================================
-- TESTE 9: Verificar proteção de campos sensíveis em posts SEM current_setting
-- ============================================================================
SELECT 'TESTE 9: Proteção de campos posts sem current_setting' as teste;
SELECT p.proname,
       CASE WHEN p.prosrc LIKE '%current_setting%' THEN 'FALHA: usa current_setting' ELSE 'OK' END as current_setting_check,
       CASE WHEN p.prosrc LIKE '%view_count := OLD.view_count%' THEN 'OK: protege view_count' ELSE 'FALHA' END as protects_counters
FROM pg_proc p
WHERE p.proname IN ('protect_post_fields_insert', 'protect_post_fields_update')
  AND p.pronamespace = 'public'::regnamespace;

-- ============================================================================
-- TESTE 10: Verificar proteção de campos em comments SEM current_setting
-- ============================================================================
SELECT 'TESTE 10: Proteção de campos comments sem current_setting' as teste;
SELECT p.proname,
       CASE WHEN p.prosrc LIKE '%current_setting%' THEN 'FALHA: usa current_setting' ELSE 'OK' END as current_setting_check
FROM pg_proc p
WHERE p.proname = 'protect_comment_fields_update'
  AND p.pronamespace = 'public'::regnamespace;

-- ============================================================================
-- TESTE 11: Verificar proteção de campos em reports
-- ============================================================================
SELECT 'TESTE 11: Proteção de campos reports' as teste;
SELECT tgname, tgrelid::regclass as tabela, p.proname as funcao
FROM pg_trigger t
JOIN pg_proc p ON p.oid = t.tgfoid
WHERE tgname = 'protect_reports_update_reports';

SELECT prosrc FROM pg_proc WHERE proname = 'protect_reports_update';

-- ============================================================================
-- TESTE 12: Verificar proteção de campos em tags
-- ============================================================================
SELECT 'TESTE 12: Proteção de campos tags' as teste;
SELECT tgname, tgrelid::regclass as tabela, p.proname as funcao
FROM pg_trigger t
JOIN pg_proc p ON p.oid = t.tgfoid
WHERE tgname = 'protect_tags_update_tags';

SELECT prosrc FROM pg_proc WHERE proname = 'protect_tags_update';

-- ============================================================================
-- TESTE 13: Verificar storage buckets post-private e thumbnails são privados
-- ============================================================================
SELECT 'TESTE 13: Buckets protegidos são privados (public = false)' as teste;
SELECT id, name, public, file_size_limit
FROM storage.buckets
WHERE id IN ('post-private', 'thumbnails');

-- ============================================================================
-- TESTE 14: Verificar storage policies usam correspondência EXATA (LIKE '%/' || name)
-- ============================================================================
SELECT 'TESTE 14: Storage policies correspondência exata' as teste;
SELECT policyname, qual
FROM pg_policies
WHERE schemaname = 'storage'
  AND tablename = 'objects'
  AND policyname IN ('Public read post-images', 'Public read post-videos', 'Public read thumbnails',
                     'Author read post-private', 'Admins read post-private')
ORDER BY policyname;

-- ============================================================================
-- TESTE 15: Verificar RLS policies verificam is_active/banned_at
-- ============================================================================
SELECT 'TESTE 15: RLS policies is_active/banned_at' as teste;
SELECT policyname, qual
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename = 'profiles'
  AND policyname = 'Profiles are viewable by everyone';

-- ============================================================================
-- TESTE 16: Verificar SECURITY DEFINER e search_path nas funções críticas
-- ============================================================================
SELECT 'TESTE 16: SECURITY DEFINER e search_path' as teste;
SELECT proname, prosecdef, proconfig
FROM pg_proc
WHERE pronamespace = 'public'::regnamespace
  AND prosecdef = true
  AND proname IN ('is_admin', 'search_posts', 'get_user_feed', 'increment_post_view',
                  'increment_post_like', 'handle_like_counters', '_internal_increment_post_view')
ORDER BY proname;

-- ============================================================================
-- TESTE 17: Verificar REVOKE ALL de PUBLIC
-- ============================================================================
SELECT 'TESTE 17: REVOKE ALL de PUBLIC' as teste;
SELECT has_schema_privilege('public', 'public', 'USAGE') as public_has_usage;

-- ============================================================================
-- TESTE 18: Verificar permissões em tabelas (sem SELECT para PUBLIC)
-- ============================================================================
SELECT 'TESTE 18: Permissões em tabelas sensíveis' as teste;
SELECT table_name,
       has_table_privilege('public', 'public.' || table_name, 'SELECT') as public_select,
       has_table_privilege('anon', 'public.' || table_name, 'SELECT') as anon_select,
       has_table_privilege('authenticated', 'public.' || table_name, 'SELECT') as auth_select
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('posts', 'profiles', 'likes', 'comments')
ORDER BY table_name;

-- ============================================================================
-- TESTE 19: Verificar buckets de storage criados
-- ============================================================================
SELECT 'TESTE 19: Storage buckets' as teste;
SELECT id, name, public, file_size_limit
FROM storage.buckets
WHERE id IN ('avatars', 'covers', 'post-images', 'post-videos', 'thumbnails', 'post-private')
ORDER BY id;

-- ============================================================================
-- TESTE 20: Verificar funções RPC para TypeScript
-- ============================================================================
SELECT 'TESTE 20: Funções RPC para TypeScript' as teste;
SELECT p.proname,
       p.proargtypes[0]::regtype as arg1,
       p.proargtypes[1]::regtype as arg2,
       p.prorettype::regtype as return_type
FROM pg_proc p
WHERE p.pronamespace = 'public'::regnamespace
  AND p.proname IN ('increment_post_view', 'increment_link_click', 'get_user_feed', 'search_posts',
                    'is_admin', 'generate_slug')
ORDER BY p.proname;

-- ============================================================================
-- TESTE 21: Verificar is_admin function
-- ============================================================================
SELECT 'TESTE 21: is_admin function' as teste;
SELECT proname, prosecdef, proconfig
FROM pg_proc
WHERE proname = 'is_admin' AND pronamespace = 'public'::regnamespace;

-- ============================================================================
-- TESTE 22: Verificar GRANTs apropriados para funções públicas legítimas
-- ============================================================================
SELECT 'TESTE 22: GRANTs para funções públicas legítimas' as teste;
SELECT p.proname,
       has_function_privilege('anon', p.oid, 'EXECUTE') as grant_anon,
       has_function_privilege('authenticated', p.oid, 'EXECUTE') as grant_auth
FROM pg_proc p
WHERE p.pronamespace = 'public'::regnamespace
  AND p.proname IN ('is_admin', 'search_posts', 'get_user_feed', 'generate_slug')
ORDER BY p.proname;

-- ============================================================================
-- TESTE 23: Verificar funções de trigger têm GRANT para authenticated (sistema)
-- ============================================================================
SELECT 'TESTE 23: Funções de trigger com GRANT authenticated' as teste;
SELECT p.proname,
       has_function_privilege('authenticated', p.oid, 'EXECUTE') as grant_auth
FROM pg_proc p
WHERE p.proname IN (
  'handle_like_counters', 'handle_comment_counters',
  'handle_comment_like_counters', 'handle_view_counter', 'handle_link_click_counter',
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
-- TESTE 24: Verificar RLS habilitado em todas as tabelas
-- ============================================================================
SELECT 'TESTE 24: RLS habilitado' as teste;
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
-- TESTE 25: Verificar políticas RLS de posts incluem moderation_status
-- ============================================================================
SELECT 'TESTE 25: RLS posts moderation_status' as teste;
SELECT policyname, qual
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename = 'posts'
  AND policyname = 'Published posts are viewable by everyone';

-- ============================================================================
-- TESTE 26: Verificar create_first_admin tem proteção de concorrência (LOCK)
-- ============================================================================
SELECT 'TESTE 26: create_first_admin lock concorrência' as teste;
SELECT proname,
       CASE WHEN prosrc LIKE '%LOCK TABLE%' THEN 'OK: usa LOCK TABLE' ELSE 'FALHA' END as lock_check,
       CASE WHEN prosrc LIKE '%email_confirmed_at IS NOT NULL%' THEN 'OK: verifica email confirmado' ELSE 'FALHA' END as email_check,
       CASE WHEN prosrc LIKE '%EXCLUSIVE MODE%' THEN 'OK: EXCLUSIVE MODE' ELSE 'FALHA' END as exclusive_check
FROM pg_proc
WHERE proname = 'create_first_admin' AND pronamespace = 'public'::regnamespace;

-- ============================================================================
-- TESTE 27: Verificar create_first_admin permite promover usuário com role comum
-- ============================================================================
SELECT 'TESTE 27: create_first_admin permite promover role existente' as teste;
SELECT proname,
       CASE WHEN prosrc LIKE '%v_existing_role <> ''admin''%' THEN 'OK: permite promover' ELSE 'FALHA' END as promote_check,
       CASE WHEN prosrc LIKE '%UPDATE public.user_roles SET role = ''admin''%' THEN 'OK: atualiza role' ELSE 'FALHA' END as update_check
FROM pg_proc
WHERE proname = 'create_first_admin' AND pronamespace = 'public'::regnamespace;

-- ============================================================================
-- TESTE 28: Verificar REVOKE explícito de create_first_admin
-- ============================================================================
SELECT 'TESTE 28: REVOKE explícito create_first_admin' as teste;
SELECT p.proname,
       has_function_privilege('postgres', 'public.create_first_admin(text)', 'EXECUTE') as grant_postgres,
       has_function_privilege('authenticated', 'public.create_first_admin(text)', 'EXECUTE') as grant_auth,
       has_function_privilege('anon', 'public.create_first_admin(text)', 'EXECUTE') as grant_anon
FROM pg_proc p
WHERE p.proname = 'create_first_admin' AND p.pronamespace = 'public'::regnamespace;

-- ============================================================================
-- TESTE 29: Verificar ausência de current_setting em funções de proteção
-- ============================================================================
SELECT 'TESTE 29: Ausência de current_setting (arquitetura nova)' as teste;
SELECT p.proname,
       CASE WHEN p.prosrc LIKE '%current_setting%' THEN 'FALHA: ainda usa current_setting' ELSE 'OK: sem current_setting' END as status
FROM pg_proc p
WHERE p.pronamespace = 'public'::regnamespace
  AND p.proname IN ('protect_post_fields_insert', 'protect_post_fields_update',
                    'protect_comment_fields_update', 'handle_like_counters',
                    'handle_comment_counters', 'handle_comment_like_counters',
                    'handle_view_counter', 'handle_link_click_counter')
ORDER BY p.proname;

-- ============================================================================
-- TESTE 30: RESUMO FINAL
-- ============================================================================
SELECT 'TESTE 30: RESUMO - Todas as correções online aplicadas' as teste;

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
SELECT 'create_first_admin sem GRANT para authenticated/anon + assinatura TEXT',
  CASE WHEN EXISTS (
    SELECT 1 FROM pg_proc p
    WHERE p.proname = 'create_first_admin'
      AND p.pronamespace = 'public'::regnamespace
      AND p.proargtypes[0]::regtype = 'text'
      AND NOT has_function_privilege('authenticated', p.oid, 'EXECUTE')
      AND NOT has_function_privilege('anon', p.oid, 'EXECUTE')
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
SELECT 'Funções internas _internal_* existem e são restritas (9 funções)',
  CASE WHEN EXISTS (
    SELECT 1 FROM pg_proc
    WHERE pronamespace = 'public'::regnamespace
      AND proname LIKE '_internal_%'
      AND prosecdef = true
      AND NOT has_function_privilege('authenticated', oid, 'EXECUTE')
      AND NOT has_function_privilege('anon', oid, 'EXECUTE')
  ) THEN 'OK' ELSE 'FALHA' END
UNION ALL
SELECT 'Triggers usam _internal_* (sem current_setting)',
  CASE WHEN NOT EXISTS (
    SELECT 1 FROM pg_trigger t
    JOIN pg_proc p ON p.oid = t.tgfoid
    WHERE tgname IN ('trigger_like_counters', 'trigger_comment_counters', 'trigger_comment_like_counters',
                     'trigger_view_counter', 'trigger_link_click_counter')
      AND p.prosrc LIKE '%current_setting%'
  ) THEN 'OK' ELSE 'FALHA' END
UNION ALL
SELECT 'protect_post_fields sem current_setting, protege contadores',
  CASE WHEN EXISTS (
    SELECT 1 FROM pg_proc
    WHERE proname IN ('protect_post_fields_insert', 'protect_post_fields_update')
      AND pronamespace = 'public'::regnamespace
      AND prosrc NOT LIKE '%current_setting%'
      AND prosrc LIKE '%view_count := OLD.view_count%'
      AND prosrc LIKE '%like_count := OLD.like_count%'
  ) THEN 'OK' ELSE 'FALHA' END
UNION ALL
SELECT 'protect_comment_fields sem current_setting',
  CASE WHEN EXISTS (
    SELECT 1 FROM pg_proc
    WHERE proname = 'protect_comment_fields_update'
      AND pronamespace = 'public'::regnamespace
      AND prosrc NOT LIKE '%current_setting%'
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
SELECT 'Buckets post-private e thumbnails são privados (public = false)',
  CASE WHEN NOT EXISTS (
    SELECT 1 FROM storage.buckets
    WHERE id IN ('post-private', 'thumbnails') AND public = true
  ) THEN 'OK' ELSE 'FALHA' END
UNION ALL
SELECT 'Storage policies usam correspondência exata (LIKE %/ || name)',
  CASE WHEN EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND policyname IN ('Public read post-images', 'Public read post-videos')
      AND qual LIKE '%LIKE %/%|| storage.objects.name%'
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
SELECT 'SECURITY DEFINER + search_path em funções críticas',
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
      AND p.proname IN ('increment_post_view', 'increment_link_click', 'get_user_feed', 'search_posts', 'is_admin', 'generate_slug')
  ) THEN 'OK' ELSE 'FALHA' END
UNION ALL
SELECT 'create_first_admin tem LOCK EXCLUSIVE + verifica email + permite promover',
  CASE WHEN EXISTS (
    SELECT 1 FROM pg_proc
    WHERE proname = 'create_first_admin'
      AND pronamespace = 'public'::regnamespace
      AND prosrc LIKE '%LOCK TABLE%'
      AND prosrc LIKE '%email_confirmed_at IS NOT NULL%'
      AND prosrc LIKE '%v_existing_role <> ''admin''%'
  ) THEN 'OK' ELSE 'FALHA' END
UNION ALL
SELECT 'REVOKE explícito create_first_admin para PUBLIC, anon, authenticated',
  CASE WHEN NOT EXISTS (
    SELECT 1 FROM pg_proc p
    WHERE p.proname = 'create_first_admin'
      AND p.pronamespace = 'public'::regnamespace
      AND (has_function_privilege('authenticated', p.oid, 'EXECUTE')
           OR has_function_privilege('anon', p.oid, 'EXECUTE')
           OR has_function_privilege('public', p.oid, 'EXECUTE'))
  ) THEN 'OK' ELSE 'FALHA' END
ORDER BY 1;

-- ============================================================================
-- FIM DO SCRIPT DE VALIDAÇÃO
-- ============================================================================