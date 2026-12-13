const fs = require('fs');
let content = fs.readFileSync('SUPABASE_TESTES_ONLINE.sql', 'utf8');

// Fix TESTE 32: Admin RPCs should HAVE grant for authenticated (ERRO 2)
const oldTeste32 = `-- ============================================================================
-- TESTE 32: VERIFICAR GRANTS DE RPCs ADMIN (APENAS PARA ROLE ADMIN)
-- ============================================================================

DO $$
DECLARE
    v_func TEXT;
    v_auth_grant BOOLEAN;
    v_any_auth_grant BOOLEAN := FALSE;
    v_failed_funcs TEXT[] := ARRAY[]::TEXT[];
BEGIN
    FOREACH v_func IN ARRAY ARRAY[
        'admin_moderate_post', 'admin_moderate_comment', 'admin_manage_user',
        'admin_resolve_report', 'admin_manage_category', 'admin_manage_tag'
    ]
    LOOP
        -- Verificar se authenticated NÃO tem grant (usando assinaturas corretas)
        DECLARE v_sig TEXT;
        BEGIN
            CASE v_func
                WHEN 'admin_moderate_post' THEN v_sig := 'uuid, text, text, timestamptz';
                WHEN 'admin_moderate_comment' THEN v_sig := 'uuid, text, text';
                WHEN 'admin_manage_user' THEN v_sig := 'uuid, text, text, text';
                WHEN 'admin_resolve_report' THEN v_sig := 'uuid, text, text';
                WHEN 'admin_manage_category' THEN v_sig := 'text, uuid, text, text, text, text, text, uuid, boolean, integer';
                WHEN 'admin_manage_tag' THEN v_sig := 'text, uuid, text, text, text, boolean';
            END CASE;

            SELECT has_function_privilege('authenticated', 'public.' || v_func || '(' || v_sig || ')', 'EXECUTE') INTO v_auth_grant;

            IF v_auth_grant THEN
                v_any_auth_grant := TRUE;
                v_failed_funcs := v_failed_funcs || v_func;
            END IF;
        END;
    END LOOP;

    IF NOT v_any_auth_grant THEN
        PERFORM record_test_result('TESTE 32: RPCs admin sem grant para authenticated', 'PASS',
            'Nenhum dos 6 RPCs admin tem GRANT para authenticated');
    ELSE
        PERFORM record_test_result('TESTE 32: RPCs admin sem grant para authenticated', 'FAIL',
            'RPCs admin têm GRANT indevido para authenticated: ' || array_to_string(v_failed_funcs, ', '));
    END IF;
END $$;`;

const newTeste32 = `-- ============================================================================
-- TESTE 32: VERIFICAR GRANTS DE RPCs ADMIN (PARA AUTHENTICATED + VALIDAÇÃO INTERNA is_admin)
-- ============================================================================
-- ERRO 2 CORRIGIDO: Admin RPCs têm GRANT para authenticated (não role 'admin')
-- e validam is_admin() internamente
DO $$
DECLARE
    v_func TEXT;
    v_auth_grant BOOLEAN;
    v_admin_grant BOOLEAN;
    v_any_missing_auth BOOLEAN := FALSE;
    v_failed_funcs TEXT[] := ARRAY[]::TEXT[];
BEGIN
    FOREACH v_func IN ARRAY ARRAY[
        'admin_moderate_post', 'admin_moderate_comment', 'admin_manage_user',
        'admin_resolve_report', 'admin_manage_category', 'admin_manage_tag'
    ]
    LOOP
        DECLARE v_sig TEXT;
        BEGIN
            CASE v_func
                WHEN 'admin_moderate_post' THEN v_sig := 'uuid, text, text, timestamptz';
                WHEN 'admin_moderate_comment' THEN v_sig := 'uuid, text, text';
                WHEN 'admin_manage_user' THEN v_sig := 'uuid, text, text, text';
                WHEN 'admin_resolve_report' THEN v_sig := 'uuid, text, text';
                WHEN 'admin_manage_category' THEN v_sig := 'text, uuid, text, text, text, text, text, uuid, boolean, integer';
                WHEN 'admin_manage_tag' THEN v_sig := 'text, uuid, text, text, text, boolean';
            END CASE;

            SELECT has_function_privilege('authenticated', 'public.' || v_func || '(' || v_sig || ')', 'EXECUTE') INTO v_auth_grant;
            SELECT has_function_privilege('admin', 'public.' || v_func || '(' || v_sig || ')', 'EXECUTE') INTO v_admin_grant;

            -- ERRO 2: Deve ter grant para authenticated, validar is_admin internamente
            IF NOT v_auth_grant THEN
                v_any_missing_auth := TRUE;
                v_failed_funcs := v_failed_funcs || v_func || ' (sem grant authenticated)';
            END IF;

            -- Verificar se função usa is_admin(auth.uid()) internamente
            DECLARE v_prosrc TEXT;
            BEGIN
                SELECT prosrc INTO v_prosrc FROM pg_proc
                WHERE pronamespace = 'public'::regnamespace AND proname = v_func;

                IF v_prosrc NOT LIKE '%is_admin(auth.uid())%' THEN
                    v_failed_funcs := v_failed_funcs || v_func || ' (sem validação is_admin interna)';
                END IF;

                -- Verificar que NÃO tem bypass session_user = 'postgres'
                IF v_prosrc LIKE '%session_user = ''postgres''%' THEN
                    v_failed_funcs := v_failed_funcs || v_func || ' (tem bypass session_user=postgres)';
                END IF;
            END;
        END;
    END LOOP;

    IF NOT v_any_missing_auth AND array_length(v_failed_funcs, 1) IS NULL THEN
        PERFORM record_test_result('TESTE 32: RPCs admin grant authenticated + validação is_admin interna (ERRO 2)', 'PASS',
            'Todos os 6 RPCs admin têm GRANT para authenticated e validam is_admin internamente');
    ELSE
        PERFORM record_test_result('TESTE 32: RPCs admin grant authenticated + validação is_admin interna (ERRO 2)', 'FAIL',
            'Problemas: ' || array_to_string(v_failed_funcs, ', '));
    END IF;
END $$;`;

content = content.replace(oldTeste32, newTeste32);
console.log('Fixed TESTE 32' + (content.includes(newTeste32) ? ' OK' : ' NOT FOUND'));

// Fix TESTE 33: get_signed_url should NOT exist (ERRO 4)
const oldTeste33 = `-- ============================================================================
-- TESTE 33: VERIFICAR get_signed_url EXISTE E VALIDA PERMISSÃO
-- ============================================================================

DO $$
DECLARE
    v_count INTEGER;
    v_def TEXT;
    v_validates BOOLEAN := TRUE;
BEGIN
    SELECT COUNT(*) INTO v_count FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'get_signed_url' AND p.prosecdef = TRUE;

    IF v_count = 0 THEN
        PERFORM record_test_result('TESTE 33: get_signed_url existe e valida permissão', 'FAIL',
            'get_signed_url não existe ou não é SECURITY DEFINER');
    ELSE
        SELECT pg_get_functiondef(p.oid) INTO v_def
        FROM pg_proc p
        JOIN pg_namespace n ON n.oid = p.pronamespace
        WHERE n.nspname = 'public' AND p.proname = 'get_signed_url';

        IF v_def NOT LIKE '%v_can_access%' OR v_def NOT LIKE '%post_media%' OR v_def NOT LIKE '%storage.create_signed_url%' THEN
            v_validates := FALSE;
        END IF;

        SELECT has_function_privilege('authenticated', 'public.get_signed_url(text, text, integer)', 'EXECUTE') INTO v_auth_grant;
        SELECT has_function_privilege('admin', 'public.get_signed_url(text, text, integer)', 'EXECUTE') INTO v_admin_grant;

        IF v_validates AND v_auth_grant AND v_admin_grant THEN
            PERFORM record_test_result('TESTE 33: get_signed_url existe e valida permissão', 'PASS',
                'get_signed_url existe, é SECURITY DEFINER e valida permissão via post_media');
        ELSE
            PERFORM record_test_result('TESTE 33: get_signed_url existe e valida permissão', 'FAIL',
                'get_signed_url não valida permissão corretamente');
        END IF;
    END IF;
END $$;`;

const newTeste33 = `-- ============================================================================
-- TESTE 33: VERIFICAR get_signed_url REMOVIDO (ERRO 4 CORRIGIDO)
-- ============================================================================
-- Frontend usa supabase.storage.from(bucket).createSignedUrl() diretamente
DO $$
DECLARE
    v_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO v_count FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'get_signed_url';

    IF v_count = 0 THEN
        PERFORM record_test_result('TESTE 33: get_signed_url REMOVIDA (ERRO 4)', 'PASS',
            'get_signed_url removida - frontend usa supabase.storage.from().createSignedUrl() nativo');
    ELSE
        PERFORM record_test_result('TESTE 33: get_signed_url REMOVIDA (ERRO 4)', 'FAIL',
            'get_signed_url ainda existe - deve ser removida');
    END IF;
END $$;`;

content = content.replace(oldTeste33, newTeste33);
console.log('Fixed TESTE 33' + (content.includes(newTeste33) ? ' OK' : ' NOT FOUND'));

// Fix TESTE 34: Grants get_signed_url - remove since function is removed
const oldTeste34 = `-- ============================================================================
-- TESTE 34: VERIFICAR GRANTS DE get_signed_url (AUTHENTICATED E ADMIN)
-- ============================================================================

DO $$
DECLARE
    v_auth_grant BOOLEAN;
    v_admin_grant BOOLEAN;
BEGIN
    SELECT has_function_privilege('authenticated', 'public.get_signed_url(text, text, integer)', 'EXECUTE') INTO v_auth_grant;
    SELECT has_function_privilege('admin', 'public.get_signed_url(text, text, integer)', 'EXECUTE') INTO v_admin_grant;

    IF v_auth_grant AND v_admin_grant THEN
        PERFORM record_test_result('TESTE 34: Grants get_signed_url', 'PASS',
            'get_signed_url tem GRANT para authenticated e admin');
    ELSE
        PERFORM record_test_result('TESTE 34: Grants get_signed_url', 'FAIL',
            'get_signed_url não tem grants corretos: auth=' || v_auth_grant || ', admin=' || v_admin_grant);
    END IF;
END $$;`;

const newTeste34 = `-- ============================================================================
-- TESTE 34: VERIFICAR protect_post_media_fields_update VALIDA PATHS INDEPENDENTEMENTE (ERRO 3)
-- ============================================================================
DO $$
DECLARE
    v_prosrc TEXT;
    v_validates_object_path BOOLEAN := FALSE;
    v_validates_thumbnail_path BOOLEAN := FALSE;
BEGIN
    SELECT prosrc INTO v_prosrc FROM pg_proc
    WHERE pronamespace = 'public'::regnamespace AND proname = 'protect_post_media_fields_update';

    IF v_prosrc IS NULL THEN
        PERFORM record_test_result('TESTE 34: protect_post_media_fields_update valida paths independentes (ERRO 3)', 'FAIL',
            'Função não encontrada');
    ELSE
        -- ERRO 3: Validar object_path e thumbnail_object_path independentemente de bucket_id
        IF v_prosrc LIKE '%object_path IS DISTINCT FROM OLD.object_path%' THEN
            v_validates_object_path := TRUE;
        END IF;
        IF v_prosrc LIKE '%thumbnail_object_path IS DISTINCT FROM OLD.thumbnail_object_path%' THEN
            v_validates_thumbnail_path := TRUE;
        END IF;

        IF v_validates_object_path AND v_validates_thumbnail_path THEN
            PERFORM record_test_result('TESTE 34: protect_post_media_fields_update valida paths independentes (ERRO 3)', 'PASS',
                'Valida object_path e thumbnail_object_path independentemente de bucket_id/thumbnail_bucket_id');
        ELSE
            PERFORM record_test_result('TESTE 34: protect_post_media_fields_update valida paths independentes (ERRO 3)', 'FAIL',
                'object_path_indep=' || v_validates_object_path || ', thumbnail_path_indep=' || v_validates_thumbnail_path);
        END IF;
    END IF;
END $$;`;

content = content.replace(oldTeste34, newTeste34);
console.log('Fixed TESTE 34' + (content.includes(newTeste34) ? ' OK' : ' NOT FOUND'));

// Add TESTE 35: create_first_admin checks expires_at > NOW() and syncs profiles.is_admin (ERRO 6)
const afterTeste34 = `END $$;

-- ============================================================================
-- TESTE 35: VERIFICAR create_first_admin CONSIDERA EXPIRES_AT FUTURO E SINCRONIZA PROFILES (ERRO 6)
-- ============================================================================
DO $$
DECLARE
    v_prosrc TEXT;
    v_checks_expires_at BOOLEAN := FALSE;
    v_updates_profiles_is_admin BOOLEAN := FALSE;
BEGIN
    SELECT prosrc INTO v_prosrc FROM pg_proc
    WHERE pronamespace = 'public'::regnamespace AND proname = 'create_first_admin';

    IF v_prosrc IS NULL THEN
        PERFORM record_test_result('TESTE 35: create_first_admin expires_at futuro + sync is_admin (ERRO 6)', 'FAIL',
            'Função não encontrada');
    ELSE
        -- ERRO 6: Considera expires_at > NOW() como admin ativo
        IF v_prosrc LIKE '%expires_at > NOW()%' THEN
            v_checks_expires_at := TRUE;
        END IF;

        -- ERRO 6: Garante consistência user_roles <-> profiles.is_admin
        IF v_prosrc LIKE '%UPDATE public.profiles SET is_admin = TRUE%' THEN
            v_updates_profiles_is_admin := TRUE;
        END IF;

        IF v_checks_expires_at AND v_updates_profiles_is_admin THEN
            PERFORM record_test_result('TESTE 35: create_first_admin expires_at futuro + sync is_admin (ERRO 6)', 'PASS',
                'Verifica expires_at > NOW() e sincroniza profiles.is_admin');
        ELSE
            PERFORM record_test_result('TESTE 35: create_first_admin expires_at futuro + sync is_admin (ERRO 6)', 'FAIL',
                'expires_at_check=' || v_checks_expires_at || ', updates_profiles_is_admin=' || v_updates_profiles_is_admin);
        END IF;
    END IF;
END $$;`;

content = content.replace('END $$;\n\n-- ============================================================================\n-- TESTE 35: VERIFICAR RPCs DE CONTADOR', afterTeste34);
console.log('Added TESTE 35' + (content.includes('TESTE 35: VERIFICAR create_first_admin') ? ' OK' : ' NOT FOUND'));

// Update TESTE 36 (was 35) - RPCs de contador
content = content.replace('TESTE 35: VERIFICAR RPCs DE CONTADOR', 'TESTE 36: VERIFICAR RPCs DE CONTADOR');
content = content.replace("'TESTE 35: RPCs de contador", "'TESTE 36: RPCs de contador");
content = content.replace("'TESTE 35: rpc_increment_*", "'TESTE 36: rpc_increment_*");

// Update TESTE 37 (was 36) - get_signed_url validação
content = content.replace('TESTE 36: VERIFICAR get_signed_url', 'TESTE 37: VERIFICAR get_signed_url REMOVIDA');
content = content.replace("'TESTE 36: get_signed_url", "'TESTE 37: get_signed_url");

// Update TESTE 38 (was 37) - RPC increment grants
content = content.replace('TESTE 37: VERIFICAR GRANTS DE rpc_increment_*', 'TESTE 38: VERIFICAR GRANTS DE rpc_increment_*');
content = content.replace("'TESTE 37: Grants rpc_increment_", "'TESTE 38: Grants rpc_increment_");

fs.writeFileSync('SUPABASE_TESTES_ONLINE.sql', content);
console.log('All SUPABASE_TESTES_ONLINE.sql fixes applied');