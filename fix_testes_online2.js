const fs = require('fs');
let content = fs.readFileSync('SUPABASE_TESTES_ONLINE.sql', 'utf8');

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

        IF v_validates THEN
            PERFORM record_test_result('TESTE 33: get_signed_url existe e valida permissão', 'PASS',
                'get_signed_url existe, é SECURITY DEFINER e valida permissão via post_media');
        ELSE
            PERFORM record_test_result('TESTE 33: get_signed_url existe e valida permissão', 'FAIL',
                'get_signed_url não valida permissão corretamente');
        END IF;
    END IF;
END $$;`;

const newTeste33 = `-- ============================================================================
-- TESTE 33: VERIFICAR get_signed_url REMOVIDA (ERRO 4 CORRIGIDO)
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

// Fix TESTE 34: Grants get_signed_url - replace with protect_post_media_fields_update test (ERRO 3)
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
-- TESTE 35: VERIFICAR RPCs DE CONTADOR (rpc_increment_*)
-- ============================================================================`;

const newTeste35 = `END $$;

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
END $$;

-- ============================================================================
-- TESTE 36: VERIFICAR RPCs DE CONTADOR (rpc_increment_*)
-- ============================================================================`;

content = content.replace(afterTeste34, newTeste35);
console.log('Added TESTE 35' + (content.includes('TESTE 35: VERIFICAR create_first_admin') ? ' OK' : ' NOT FOUND'));

// Update subsequent test numbers
content = content.replace('TESTE 36: VERIFICAR get_signed_url', 'TESTE 37: VERIFICAR get_signed_url REMOVIDA (ERRO 4)');
content = content.replace("'TESTE 36: get_signed_url", "'TESTE 37: get_signed_url");
content = content.replace('TESTE 37: VERIFICAR GRANTS DE rpc_increment_', 'TESTE 38: VERIFICAR GRANTS DE rpc_increment_');
content = content.replace("'TESTE 37: Grants rpc_increment_", "'TESTE 38: Grants rpc_increment_");
content = content.replace('TESTE 38: VERIFICAR RPCs ADMINISTRATIVOS', 'TESTE 39: VERIFICAR RPCs ADMINISTRATIVOS');
content = content.replace("'TESTE 38: RPCs admin", "'TESTE 39: RPCs admin");
content = content.replace('TESTE 39: VERIFICAR PROTEÇÃO DE CONTADORES', 'TESTE 40: VERIFICAR PROTEÇÃO DE CONTADORES');
content = content.replace("'TESTE 39: Proteção", "'TESTE 40: Proteção");
content = content.replace('TESTE 40: VERIFICAR SEGURANÇA DE STORAGE', 'TESTE 41: VERIFICAR SEGURANÇA DE STORAGE');
content = content.replace("'TESTE 40: Segurança", "'TESTE 41: Segurança");
content = content.replace('TESTE 41: VERIFICAR POLÍTICAS DE STORAGE', 'TESTE 42: VERIFICAR POLÍTICAS DE STORAGE');
content = content.replace("'TESTE 41: Políticas", "'TESTE 42: Políticas");
content = content.replace('TESTE 42: VERIFICAR FUNÇÕES DE TRIGGER', 'TESTE 43: VERIFICAR FUNÇÕES DE TRIGGER');
content = content.replace("'TESTE 42: Trigger", "'TESTE 43: Trigger");
content = content.replace('TESTE 43: VERIFICAR SEGURANÇA GERAL', 'TESTE 44: VERIFICAR SEGURANÇA GERAL');
content = content.replace("'TESTE 43: Segurança", "'TESTE 44: Segurança");
content = content.replace('TESTE 44: VERIFICAÇÃO FINAL DE TODAS AS CORREÇÕES', 'TESTE 45: VERIFICAÇÃO FINAL DE TODAS AS CORREÇÕES');
content = content.replace("'TESTE 44: Verificação", "'TESTE 45: Verificação");

fs.writeFileSync('SUPABASE_TESTES_ONLINE.sql', content);
console.log('All SUPABASE_TESTES_ONLINE.sql fixes applied');