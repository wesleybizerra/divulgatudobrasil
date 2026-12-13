-- ============================================================================
-- DIVULGATUDO BRASIL - VERIFICAÃ‡ÃƒO ONLINE DO SUPABASE REAL
-- ============================================================================
-- Este script Ã© SOMENTE LEITURA (SELECT) e pode ser executado com seguranÃ§a
-- no SQL Editor do Supabase online para validar se a migraÃ§Ã£o
-- SUPABASE_CORRECAO_ONLINE.sql foi aplicada corretamente.
-- NÃ£o faz nenhuma alteraÃ§Ã£o no banco de dados.
-- ============================================================================

-- ============================================================================
-- 1. VERIFICAR REVOKE DE FUNÃ‡Ã•ES DE CONTADOR
-- ============================================================================
-- Verifica se as 9 funÃ§Ãµes de contador NÃƒO tÃªm GRANT para anon/authenticated
SELECT '1. REVOKE contadores' as check_name,
       CASE WHEN COUNT(*) = 0 THEN 'PASS' ELSE 'FAIL' END as status,
       COUNT(*) as grants_encontrados
FROM information_schema.routine_privileges
WHERE routine_schema = 'public'
  AND routine_name IN (
    'increment_post_view', 'increment_post_like', 'decrement_post_like',
    'increment_post_comment', 'decrement_post_comment', 'increment_post_share',
    'increment_link_click', 'increment_comment_like', 'decrement_comment_like'
  )
  AND grantee IN ('anon', 'authenticated');

-- ============================================================================
-- 2. VERIFICAR REVOKE DE create_first_admin
-- ============================================================================
SELECT '2. REVOKE create_first_admin (authenticated)' as check_name,
       CASE WHEN has_function_privilege('authenticated', 'public.create_first_admin(text)', 'EXECUTE') = false
            THEN 'PASS' ELSE 'FAIL' END as status;

SELECT '2b. REVOKE create_first_admin (anon)' as check_name,
       CASE WHEN has_function_privilege('anon', 'public.create_first_admin(text)', 'EXECUTE') = false
            THEN 'PASS' ELSE 'FAIL' END as status;

-- ============================================================================
-- 3. VERIFICAR BUCKETS PRIVADOS
-- ============================================================================
-- post-private, thumbnails, post-images, post-videos devem ser privados (public = false)
SELECT '3. Buckets privados' as check_name,
       b.id as bucket_id,
       b.public as is_public,
       CASE WHEN b.public = false THEN 'PASS' ELSE 'FAIL' END as status
FROM storage.buckets b
WHERE b.id IN ('post-private', 'thumbnails', 'post-images', 'post-videos')
ORDER BY b.id;

-- ============================================================================
-- 4. VERIFICAR FUNÃ‡Ã•ES _INTERNAL_* (SECURITY DEFINER, SEM GRANTS)
-- ============================================================================
SELECT '4. FunÃ§Ãµes _internal_*' as check_name,
       p.proname as function_name,
       p.prosecdef as is_security_definer,
       has_function_privilege('authenticated', p.oid, 'EXECUTE') as grant_authenticated,
       has_function_privilege('anon', p.oid, 'EXECUTE') as grant_anon,
       CASE
         WHEN p.prosecdef = true
              AND has_function_privilege('authenticated', p.oid, 'EXECUTE') = false
              AND has_function_privilege('anon', p.oid, 'EXECUTE') = false
         THEN 'PASS' ELSE 'FAIL'
       END as status
FROM pg_proc p
WHERE p.pronamespace = 'public'::regnamespace
  AND p.proname LIKE '_internal_%'
ORDER BY p.proname;

-- ============================================================================
-- 5. VERIFICAR TRIGGERS USAM _INTERNAL_*
-- ============================================================================
SELECT '5. Triggers usam _internal_*' as check_name,
       t.tgname as trigger_name,
       p.proname as function_name,
       CASE WHEN p.prosrc LIKE '%_internal_%' THEN 'PASS' ELSE 'FAIL' END as status
FROM pg_trigger t
JOIN pg_proc p ON p.oid = t.tgfoid
WHERE t.tgname IN ('trigger_like_counters', 'trigger_comment_counters', 'trigger_comment_like_counters',
                   'trigger_view_counter', 'trigger_link_click_counter')
ORDER BY t.tgname;

-- ============================================================================
-- 6. VERIFICAR PROTEÃ‡ÃƒO DE CAMPOS ADMIN (TRIGGERS RESTAURAM VALORES)
-- ============================================================================
SELECT '6. protect_post_fields_update' as check_name,
       p.proname,
       p.prosrc LIKE '%NEW.is_featured := OLD.is_featured%' as protects_is_featured,
       p.prosrc LIKE '%NEW.is_sponsored := OLD.is_sponsored%' as protects_is_sponsored,
       p.prosrc LIKE '%NEW.moderation_status := OLD.moderation_status%' as protects_moderation_status,
       CASE
         WHEN p.prosrc LIKE '%NEW.is_featured := OLD.is_featured%'
              AND p.prosrc LIKE '%NEW.is_sponsored := OLD.is_sponsored%'
              AND p.prosrc LIKE '%NEW.moderation_status := OLD.moderation_status%'
         THEN 'PASS' ELSE 'FAIL'
       END as status
FROM pg_proc p
WHERE p.pronamespace = 'public'::regnamespace
  AND p.proname = 'protect_post_fields_update';

-- ============================================================================
-- 7. VERIFICAR create_first_admin: LOCK, EMAIL_CONFIRMED, PROMOÃ‡ÃƒO, EXPIRES_AT
-- ============================================================================
-- ERRO 6: Verifica expires_at > NOW() como admin ativo e consistÃªncia profiles.is_admin
SELECT '7. create_first_admin features' as check_name,
       CASE WHEN p.prosrc LIKE '%LOCK TABLE%' THEN 'PASS' ELSE 'FAIL' END as has_lock,
       CASE WHEN p.prosrc LIKE '%email_confirmed_at IS NOT NULL%' THEN 'PASS' ELSE 'FAIL' END as checks_email_confirmed,
       CASE WHEN p.prosrc LIKE '%v_existing_role <> ''admin''%' THEN 'PASS' ELSE 'FAIL' END as allows_promotion,
       CASE WHEN p.prosrc LIKE '%UPDATE public.user_roles SET role = ''admin''%' THEN 'PASS' ELSE 'FAIL' END as updates_existing_role,
       CASE WHEN p.prosrc LIKE '%expires_at > NOW()%' THEN 'PASS' ELSE 'FAIL' END as checks_expires_at_future,
       CASE WHEN p.prosrc LIKE '%UPDATE public.profiles SET is_admin = TRUE%' THEN 'PASS' ELSE 'FAIL' END as updates_profiles_is_admin
FROM pg_proc p
WHERE p.pronamespace = 'public'::regnamespace
  AND p.proname = 'create_first_admin';

-- ============================================================================
-- 8. VERIFICAR STORAGE POLICIES (CORRESPONDÃŠNCIA EXATA object_path)
-- ============================================================================
SELECT '8. Storage policies - correspondÃªncia exata' as check_name,
       pol.policyname,
       CASE WHEN pol.qual LIKE '%post_media%' AND pol.qual LIKE '%object_path%'
            THEN 'PASS' ELSE 'FAIL' END as status,
       pol.qual as policy_qualifier
FROM pg_policies pol
WHERE pol.schemaname = 'storage'
  AND pol.tablename = 'objects'
  AND pol.policyname IN ('Public read post-images', 'Public read post-videos', 'Public read thumbnails',
                         'Author read post-private', 'Admins read post-private')
ORDER BY pol.policyname;

-- ============================================================================
-- 9. VERIFICAR COLUNAS DE POST_MEDIA
-- ============================================================================
SELECT '9. post_media colunas obrigatÃ³rias' as check_name,
       c.column_name,
       c.data_type,
       'PASS' as status
FROM information_schema.columns c
WHERE c.table_schema = 'public'
  AND c.table_name = 'post_media'
  AND c.column_name IN ('bucket_id', 'object_path', 'thumbnail_bucket_id', 'thumbnail_object_path')
ORDER BY c.column_name;

-- Verificar se TODAS as 4 colunas existem
SELECT '9b. post_media tem todas 4 colunas' as check_name,
       CASE WHEN COUNT(*) = 4 THEN 'PASS' ELSE 'FAIL' END as status,
       COUNT(*) as colunas_encontradas
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'post_media'
  AND column_name IN ('bucket_id', 'object_path', 'thumbnail_bucket_id', 'thumbnail_object_path');

-- ============================================================================
-- 10. VERIFICAR ÃNDICES DE POST_MEDIA
-- ============================================================================
SELECT '10. post_media Ã­ndices' as check_name,
       i.indexname,
       i.indexdef,
       'PASS' as status
FROM pg_indexes i
WHERE i.schemaname = 'public'
  AND i.tablename = 'post_media'
  AND i.indexname IN ('idx_post_media_bucket', 'idx_post_media_object_path', 'idx_post_media_bucket_object')
ORDER BY i.indexname;

-- ============================================================================
-- 11. VERIFICAR REVOKE DE COLUNAS (DEFESA EM PROFUNDIDADE - PRODUÃ‡ÃƒO)
-- ============================================================================
-- Verifica se colunas sensÃ­veis NÃƒO tÃªm UPDATE grant para PUBLIC/anon/authenticated
-- Em produÃ§Ã£o, isso deve retornar 0 linhas (nenhum GRANT de UPDATE nas colunas protegidas)
SELECT '11. REVOKE colunas sensÃ­veis (produÃ§Ã£o)' as check_name,
       cp.table_name,
       cp.column_name,
       cp.grantee,
       cp.privilege_type,
       CASE WHEN COUNT(*) OVER () = 0 THEN 'PASS' ELSE 'FAIL' END as status
FROM information_schema.column_privileges cp
WHERE cp.table_schema = 'public'
  AND cp.table_name IN ('posts', 'comments', 'post_links', 'post_media')
  AND cp.privilege_type = 'UPDATE'
  AND cp.grantee IN ('PUBLIC', 'anon', 'authenticated')
  AND cp.column_name IN ('view_count', 'like_count', 'comment_count', 'share_count', 'click_count',
                         'is_featured', 'is_sponsored', 'moderation_status', 'moderation_notes',
                         'sponsored_until', 'published_at', 'is_admin', 'is_active', 'banned_at',
                         'ban_reason', 'is_verified', 'is_deleted', 'is_edited')
ORDER BY cp.table_name, cp.column_name, cp.grantee;

-- ============================================================================
-- 12. VERIFICAR authenticated NÃƒO TEM UPDATE EM TABELAS INTEIRAS (ERRO 1 CORRIGIDO)
-- ============================================================================
-- ERRO 1: authenticated NÃƒO deve ter UPDATE nas tabelas inteiras
-- A proteÃ§Ã£o Ã© via triggers + column REVOKE, nÃ£o via GRANT UPDATE na tabela
SELECT '12. authenticated SEM UPDATE em tabelas (ERRO 1)' as check_name,
       tp.table_name,
       tp.grantee,
       tp.privilege_type,
       CASE WHEN tp.privilege_type IS NULL THEN 'PASS' ELSE 'FAIL' END as status
FROM information_schema.table_privileges tp
WHERE tp.table_schema = 'public'
  AND tp.table_name IN ('posts', 'comments', 'post_links', 'post_media')
  AND tp.grantee = 'authenticated'
  AND tp.privilege_type = 'UPDATE'
ORDER BY tp.table_name;

-- Se a query acima retornar linhas, Ã© FALHA (authenticated tem UPDATE na tabela)

-- ============================================================================
-- 13. VERIFICAR RPCs PÃšBLICOS (GRANTS MÃNIMOS)
-- ============================================================================
SELECT '13. RPCs pÃºblicos - grants' as check_name,
       r.routine_name,
       has_function_privilege('anon', 'public.' || r.routine_name || '(' ||
           CASE r.routine_name
               WHEN 'is_admin' THEN 'uuid'
               WHEN 'generate_slug' THEN 'text'
               WHEN 'get_user_feed' THEN 'integer, integer'
               WHEN 'search_posts' THEN 'text, text, text, text, text, text, integer, integer'
           END || ')', 'EXECUTE') as anon_grant,
       has_function_privilege('authenticated', 'public.' || r.routine_name || '(' ||
           CASE r.routine_name
               WHEN 'is_admin' THEN 'uuid'
               WHEN 'generate_slug' THEN 'text'
               WHEN 'get_user_feed' THEN 'integer, integer'
               WHEN 'search_posts' THEN 'text, text, text, text, text, text, integer, integer'
           END || ')', 'EXECUTE') as authenticated_grant,
       CASE
         WHEN r.routine_name = 'get_user_feed' THEN
           (has_function_privilege('anon', 'public.' || r.routine_name || '(integer, integer)', 'EXECUTE') = false
            AND has_function_privilege('authenticated', 'public.' || r.routine_name || '(integer, integer)', 'EXECUTE') = true)
         WHEN r.routine_name = 'is_admin' THEN
           (has_function_privilege('anon', 'public.' || r.routine_name || '(uuid)', 'EXECUTE') = true
            AND has_function_privilege('authenticated', 'public.' || r.routine_name || '(uuid)', 'EXECUTE') = true)
         WHEN r.routine_name = 'generate_slug' THEN
           (has_function_privilege('anon', 'public.' || r.routine_name || '(text)', 'EXECUTE') = false
            AND has_function_privilege('authenticated', 'public.' || r.routine_name || '(text)', 'EXECUTE') = true)
         ELSE
           (has_function_privilege('anon', 'public.' || r.routine_name || '(text, text, text, text, text, text, integer, integer)', 'EXECUTE') = true
            AND has_function_privilege('authenticated', 'public.' || r.routine_name || '(text, text, text, text, text, text, integer, integer)', 'EXECUTE') = true)
       END as status
FROM information_schema.routines r
WHERE r.routine_schema = 'public'
  AND r.routine_name IN ('is_admin', 'generate_slug', 'get_user_feed', 'search_posts')
ORDER BY r.routine_name;

-- ============================================================================
-- 14. VERIFICAR TRIGGER FUNCTIONS SEM GRANT PARA USUÃRIOS
-- ============================================================================
SELECT '14. Trigger functions SEM grant para authenticated' as check_name,
       r.routine_name,
       has_function_privilege('authenticated', 'public.' || r.routine_name || '()', 'EXECUTE') as auth_grant,
       CASE WHEN has_function_privilege('authenticated', 'public.' || r.routine_name || '()', 'EXECUTE') = false
            THEN 'PASS' ELSE 'FAIL' END as status
FROM information_schema.routines r
WHERE r.routine_schema = 'public'
  AND r.routine_name IN (
    'handle_new_user', 'handle_post_insert', 'update_category_post_count',
    'update_tag_usage_count', 'create_like_notification', 'create_comment_notification',
    'create_follow_notification', 'update_post_search_vector', 'update_updated_at_column',
    'protect_admin_fields_insert', 'protect_admin_fields_update',
    'protect_post_fields_insert', 'protect_post_fields_update',
    'protect_comment_fields_update', 'protect_reports_update', 'protect_tags_update',
    'handle_like_counters', 'handle_comment_counters', 'handle_comment_like_counters',
    'handle_view_counter', 'handle_link_click_counter',
    'protect_comment_fields_insert', 'protect_post_link_fields_insert',
    'protect_post_media_fields_insert', 'protect_post_media_fields_update'
  )
ORDER BY r.routine_name;

-- ============================================================================
-- 15. VERIFICAR protect_admin_fields_update PERMITE SUPERUSER (session_user = postgres)
-- ============================================================================
SELECT '15. protect_admin_fields_update permite superuser' as check_name,
       CASE WHEN p.prosrc LIKE '%session_user = ''postgres''%' THEN 'PASS' ELSE 'FAIL' END as status
FROM pg_proc p
WHERE p.pronamespace = 'public'::regnamespace
  AND p.proname = 'protect_admin_fields_update';

-- ============================================================================
-- 16. VERIFICAR RPCs ADMINISTRATIVOS (GRANTS PARA AUTHENTICATED, VERIFICAÃ‡ÃƒO INTERNA)
-- ============================================================================
-- ERRO 2 CORRIGIDO: Admin RPCs tÃªm GRANT para authenticated (nÃ£o role 'admin')
-- e validam is_admin() internamente
SELECT '16. RPCs admin - grants para authenticated + validaÃ§Ã£o interna' as check_name,
       r.routine_name,
       has_function_privilege('authenticated', 'public.' || r.routine_name || '(' ||
           CASE r.routine_name
               WHEN 'admin_moderate_post' THEN 'uuid, text, text, timestamptz'
               WHEN 'admin_moderate_comment' THEN 'uuid, text, text'
               WHEN 'admin_manage_user' THEN 'uuid, text, text, text'
               WHEN 'admin_resolve_report' THEN 'uuid, text, text'
               WHEN 'admin_manage_category' THEN 'text, uuid, text, text, text, text, text, uuid, boolean, integer'
               WHEN 'admin_manage_tag' THEN 'text, uuid, text, text, text, boolean'
               WHEN 'rpc_increment_link_click' THEN 'uuid'
               WHEN 'rpc_increment_view' THEN 'uuid'
           END || ')', 'EXECUTE') as authenticated_grant,
       has_function_privilege('admin', 'public.' || r.routine_name || '(' ||
           CASE r.routine_name
               WHEN 'admin_moderate_post' THEN 'uuid, text, text, timestamptz'
               WHEN 'admin_moderate_comment' THEN 'uuid, text, text'
               WHEN 'admin_manage_user' THEN 'uuid, text, text, text'
               WHEN 'admin_resolve_report' THEN 'uuid, text, text'
               WHEN 'admin_manage_category' THEN 'text, uuid, text, text, text, text, text, uuid, boolean, integer'
               WHEN 'admin_manage_tag' THEN 'text, uuid, text, text, text, boolean'
               WHEN 'rpc_increment_link_click' THEN 'uuid'
               WHEN 'rpc_increment_view' THEN 'uuid'
           END || ')', 'EXECUTE') as admin_grant,
       -- Verifica se funÃ§Ã£o usa is_admin(auth.uid()) internamente
       CASE WHEN p.prosrc LIKE '%is_admin(auth.uid())%' THEN 'PASS' ELSE 'FAIL' END as has_internal_is_admin_check,
       CASE
         WHEN r.routine_name IN ('admin_moderate_post', 'admin_moderate_comment', 'admin_manage_user', 'admin_resolve_report', 'admin_manage_category', 'admin_manage_tag')
         THEN (has_function_privilege('authenticated', 'public.' || r.routine_name || '(uuid, text, text)', 'EXECUTE') = true
               AND p.prosrc LIKE '%is_admin(auth.uid())%'
               AND p.prosrc NOT LIKE '%session_user = ''postgres''%')
         WHEN r.routine_name IN ('rpc_increment_link_click', 'rpc_increment_view')
         THEN (has_function_privilege('authenticated', 'public.' || r.routine_name || '(uuid)', 'EXECUTE') = true)
         ELSE 'VERIFICAR'
       END as status
FROM information_schema.routines r
JOIN pg_proc p ON p.proname = r.routine_name AND p.pronamespace = 'public'::regnamespace
WHERE r.routine_schema = 'public'
  AND r.routine_name IN (
    'admin_moderate_post', 'admin_moderate_comment', 'admin_manage_user',
    'admin_resolve_report', 'admin_manage_category', 'admin_manage_tag',
    'rpc_increment_link_click', 'rpc_increment_view'
  )
ORDER BY r.routine_name;

-- ============================================================================
-- 17. VERIFICAR RPCs ADMIN SÃƒO SECURITY DEFINER
-- ============================================================================
SELECT '17. RPCs admin sÃ£o SECURITY DEFINER' as check_name,
       p.proname as function_name,
       p.prosecdef as is_security_definer,
       CASE WHEN p.prosecdef = true THEN 'PASS' ELSE 'FAIL' END as status
FROM pg_proc p
WHERE p.pronamespace = 'public'::regnamespace
  AND p.proname IN (
    'admin_moderate_post', 'admin_moderate_comment', 'admin_manage_user',
    'admin_resolve_report', 'admin_manage_category', 'admin_manage_tag',
    'rpc_increment_link_click', 'rpc_increment_view'
  )
ORDER BY p.proname;

-- ============================================================================
-- 18. VERIFICAR protect_post_media_fields_update VALIDA CAMINHOS INDEPENDENTEMENTE (ERRO 3)
-- ============================================================================
SELECT '18. protect_post_media_fields_update valida paths independentemente' as check_name,
       p.proname as function_name,
       CASE WHEN p.prosrc LIKE '%object_path IS DISTINCT FROM OLD.object_path%' THEN 'PASS' ELSE 'FAIL' END as validates_object_path_independently,
       CASE WHEN p.prosrc LIKE '%thumbnail_object_path IS DISTINCT FROM OLD.thumbnail_object_path%' THEN 'PASS' ELSE 'FAIL' END as validates_thumbnail_path_independently,
       CASE
         WHEN p.prosrc LIKE '%object_path IS DISTINCT FROM OLD.object_path%'
              AND p.prosrc LIKE '%thumbnail_object_path IS DISTINCT FROM OLD.thumbnail_object_path%'
         THEN 'PASS' ELSE 'FAIL'
       END as status
FROM pg_proc p
WHERE p.pronamespace = 'public'::regnamespace
  AND p.proname = 'protect_post_media_fields_update';

-- ============================================================================
-- 19. VERIFICAR RPCs DE CONTADOR USAM _INTERNAL_*
-- ============================================================================
SELECT '19. rpc_increment_view usa _internal_increment_post_view' as check_name,
       p.proname as function_name,
       CASE WHEN p.prosrc LIKE '%_internal_increment_post_view%' THEN 'PASS' ELSE 'FAIL' END as status
FROM pg_proc p
WHERE p.pronamespace = 'public'::regnamespace
  AND p.proname = 'rpc_increment_view';

SELECT '19b. rpc_increment_link_click usa _internal_increment_link_click' as check_name,
       p.proname as function_name,
       CASE WHEN p.prosrc LIKE '%_internal_increment_link_click%' THEN 'PASS' ELSE 'FAIL' END as status
FROM pg_proc p
WHERE p.pronamespace = 'public'::regnamespace
  AND p.proname = 'rpc_increment_link_click';

-- ============================================================================
-- 20. VERIFICAR get_signed_url REMOVIDO (ERRO 4 CORRIGIDO)
-- ============================================================================
SELECT '20. get_signed_url removido (frontend usa supabase.storage.createSignedUrl)' as check_name,
       CASE WHEN EXISTS (
           SELECT 1 FROM pg_proc p
           WHERE p.pronamespace = 'public'::regnamespace
           AND p.proname = 'get_signed_url'
       ) THEN 'FAIL - funÃ§Ã£o ainda existe' ELSE 'PASS - funÃ§Ã£o removida' END as status;

-- ============================================================================
-- RESUMO FINAL
-- ============================================================================
-- Execute este script no SQL Editor do Supabase online.
-- Todos os checks devem retornar 'PASS'.
-- Se algum retornar 'FAIL' ou 'VERIFICAR MANUALMENTE', a migraÃ§Ã£o
-- SUPABASE_CORRECAO_ONLINE.sql pode nÃ£o ter sido aplicada completamente.
-- ============================================================================