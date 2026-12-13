const fs = require('fs');
let content = fs.readFileSync('SUPABASE_TESTES_ONLINE.sql', 'utf8');

// Fix TESTE 34: Replace grants get_signed_url with protect_post_media_fields_update test (ERRO 3)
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
            'Grants incorretos: authenticated=' || v_auth_grant::TEXT || ', admin=' || v_admin_grant::TEXT);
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
-- TESTE 35: VERIFICAR rpc_increment_link_click E rpc_increment_view EXISTEM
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
-- TESTE 36: VERIFICAR rpc_increment_link_click E rpc_increment_view EXISTEM
-- ============================================================================`;

content = content.replace(afterTeste34, newTeste35);
console.log('Added TESTE 35' + (content.includes('TESTE 35: VERIFICAR create_first_admin') ? ' OK' : ' NOT FOUND'));

// Update subsequent test numbers
content = content.replace('TESTE 35: VERIFICAR rpc_increment_link_click E rpc_increment_view EXISTEM', 'TESTE 36: VERIFICAR rpc_increment_link_click E rpc_increment_view EXISTEM');
content = content.replace("'TESTE 35: rpc_increment_link_click", "'TESTE 36: rpc_increment_link_click");
content = content.replace('TESTE 36: VERIFICAR GRANTS DE rpc_increment_', 'TESTE 37: VERIFICAR GRANTS DE rpc_increment_');
content = content.replace("'TESTE 36: Grants rpc_increment_", "'TESTE 37: Grants rpc_increment_");
content = content.replace('TESTE 37: VERIFICAR RPCs ADMINISTRATIVOS', 'TESTE 38: VERIFICAR RPCs ADMINISTRATIVOS');
content = content.replace("'TESTE 37: RPCs admin", "'TESTE 38: RPCs admin");
content = content.replace('TESTE 38: VERIFICAR PROTEÇÃO DE CONTADORES', 'TESTE 39: VERIFICAR PROTEÇÃO DE CONTADORES');
content = content.replace("'TESTE 38: Proteção", "'TESTE 39: Proteção");
content = content.replace('TESTE 39: VERIFICAR SEGURANÇA DE STORAGE', 'TESTE 40: VERIFICAR SEGURANÇA DE STORAGE');
content = content.replace("'TESTE 39: Segurança", "'TESTE 40: Segurança");
content = content.replace('TESTE 40: VERIFICAR POLÍTICAS DE STORAGE', 'TESTE 41: VERIFICAR POLÍTICAS DE STORAGE');
content = content.replace("'TESTE 40: Políticas", "'TESTE 41: Políticas");
content = content.replace('TESTE 41: VERIFICAR FUNÇÕES DE TRIGGER', 'TESTE 42: VERIFICAR FUNÇÕES DE TRIGGER');
content = content.replace("'TESTE 41: Trigger", "'TESTE 42: Trigger");
content = content.replace('TESTE 42: VERIFICAR SEGURANÇA GERAL', 'TESTE 43: VERIFICAR SEGURANÇA GERAL');
content = content.replace("'TESTE 42: Segurança", "'TESTE 43: Segurança");
content = content.replace('TESTE 43: VERIFICAÇÃO FINAL DE TODAS AS CORREÇÕES', 'TESTE 44: VERIFICAÇÃO FINAL DE TODAS AS CORREÇÕES');
content = content.replace("'TESTE 43: Verificação", "'TESTE 44: Verificação");

fs.writeFileSync('SUPABASE_TESTES_ONLINE.sql', content);
console.log('All SUPABASE_TESTES_ONLINE.sql fixes applied');