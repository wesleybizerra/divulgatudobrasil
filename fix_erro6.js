const fs = require('fs');
let content = fs.readFileSync('SUPABASE_CORRECAO_ONLINE.sql', 'utf8');

const oldFunction = `-- ============================================================================
-- 4. ATUALIZAÇÃO DA FUNÇÃO create_first_admin
-- ============================================================================

-- 4.1. Função com proteção contra concorrência (SELECT FOR UPDATE)
-- Permite promover usuário que já possui role comum (sem duplicar)
CREATE OR REPLACE FUNCTION public.create_first_admin(p_email TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_user_id UUID;
    v_admin_exists BOOLEAN;
    v_profile_exists BOOLEAN;
    v_email_confirmed BOOLEAN;
    v_existing_role TEXT;
BEGIN
    -- Lock na tabela user_roles para evitar concorrência
    LOCK TABLE public.user_roles IN EXCLUSIVE MODE;

    -- Verificar se já existe admin ativo
    SELECT EXISTS (
        SELECT 1 FROM public.user_roles ur
        JOIN public.profiles p ON p.id = ur.user_id
        WHERE ur.role = 'admin' AND ur.expires_at IS NULL
    ) INTO v_admin_exists;

    IF v_admin_exists THEN
        RAISE EXCEPTION 'Já existe um administrador no sistema. Use o painel de admin para gerenciar roles.';
    END IF;

    -- Buscar user_id pelo email
    SELECT id INTO v_user_id FROM auth.users WHERE email = p_email;

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Usuário com email % não encontrado. Crie a conta primeiro e confirme o email.', p_email;
    END IF;

    -- Verificar se email está confirmado
    SELECT email_confirmed_at IS NOT NULL INTO v_email_confirmed
    FROM auth.users WHERE id = v_user_id;

    IF NOT v_email_confirmed THEN
        RAISE EXCEPTION 'Usuário com email % não tem email confirmado. Verifique a verificação de e-mail.', p_email;
    END IF;

    -- Verificar se o perfil existe
    SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = v_user_id) INTO v_profile_exists;

    IF NOT v_profile_exists THEN
        RAISE EXCEPTION 'Perfil do usuário com email % não existe. Crie o perfil primeiro.', p_email;
    END IF;

    -- Verificar se já tem alguma role (permitir promover, apenas não duplicar admin)
    SELECT role INTO v_existing_role
    FROM public.user_roles
    WHERE user_id = v_user_id
    LIMIT 1;

    IF v_existing_role IS NOT NULL THEN
        -- Usuário já tem role - atualizar para admin se não for admin
        IF v_existing_role <> 'admin' THEN
            UPDATE public.user_roles SET role = 'admin', granted_by = NULL WHERE user_id = v_user_id;
        ELSE
            RAISE EXCEPTION 'Usuário já é administrador.';
        END IF;
    ELSE
        -- Inserir nova role de admin
        INSERT INTO public.user_roles (user_id, role, granted_by)
        VALUES (v_user_id, 'admin', NULL);
    END IF;

    -- Atualizar flag is_admin no profile
    UPDATE public.profiles SET is_admin = TRUE WHERE id = v_user_id;

    RAISE NOTICE 'Primeiro administrador criado/promovido com sucesso para %', p_email;
END;
$$;

-- 4.2. Revogar explicitamente permissões para create_first_admin
REVOKE ALL ON FUNCTION public.create_first_admin(TEXT) FROM PUBLIC, anon, authenticated;`;

const newFunction = `-- ============================================================================
-- 4. ATUALIZAÇÃO DA FUNÇÃO create_first_admin
-- ============================================================================

-- 4.1. Função com proteção contra concorrência (SELECT FOR UPDATE)
-- Permite promover usuário que já possui role comum (sem duplicar)
-- ERRO 6 CORRIGIDO: Considera expires_at futuro como admin ativo; garante consistência user_roles <-> profiles.is_admin
CREATE OR REPLACE FUNCTION public.create_first_admin(p_email TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_user_id UUID;
    v_admin_exists BOOLEAN;
    v_profile_exists BOOLEAN;
    v_email_confirmed BOOLEAN;
    v_existing_role TEXT;
    v_existing_expires_at TIMESTAMPTZ;
BEGIN
    -- Lock na tabela user_roles para evitar concorrência
    LOCK TABLE public.user_roles IN EXCLUSIVE MODE;

    -- Verificar se já existe admin ativo (expires_at IS NULL OU expires_at > NOW())
    SELECT EXISTS (
        SELECT 1 FROM public.user_roles ur
        JOIN public.profiles p ON p.id = ur.user_id
        WHERE ur.role = 'admin'
        AND (ur.expires_at IS NULL OR ur.expires_at > NOW())
    ) INTO v_admin_exists;

    IF v_admin_exists THEN
        RAISE EXCEPTION 'Já existe um administrador ativo no sistema. Use o painel de admin para gerenciar roles.';
    END IF;

    -- Buscar user_id pelo email
    SELECT id INTO v_user_id FROM auth.users WHERE email = p_email;

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Usuário com email % não encontrado. Crie a conta primeiro e confirme o email.', p_email;
    END IF;

    -- Verificar se email está confirmado
    SELECT email_confirmed_at IS NOT NULL INTO v_email_confirmed
    FROM auth.users WHERE id = v_user_id;

    IF NOT v_email_confirmed THEN
        RAISE EXCEPTION 'Usuário com email % não tem email confirmado. Verifique a verificação de e-mail.', p_email;
    END IF;

    -- Verificar se o perfil existe
    SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = v_user_id) INTO v_profile_exists;

    IF NOT v_profile_exists THEN
        RAISE EXCEPTION 'Perfil do usuário com email % não existe. Crie o perfil primeiro.', p_email;
    END IF;

    -- Verificar se já tem alguma role
    SELECT role, expires_at INTO v_existing_role, v_existing_expires_at
    FROM public.user_roles
    WHERE user_id = v_user_id
    LIMIT 1;

    IF v_existing_role IS NOT NULL THEN
        -- Usuário já tem role
        IF v_existing_role = 'admin' THEN
            -- Se já é admin mas expires_at expirou, reativar
            IF v_existing_expires_at IS NOT NULL AND v_existing_expires_at <= NOW() THEN
                UPDATE public.user_roles
                SET role = 'admin', expires_at = NULL, granted_by = NULL
                WHERE user_id = v_user_id;
                UPDATE public.profiles SET is_admin = TRUE WHERE id = v_user_id;
                RAISE NOTICE 'Administrador reativado para %', p_email;
                RETURN;
            ELSE
                RAISE EXCEPTION 'Usuário já é administrador ativo.';
            END IF;
        ELSE
            -- Promover role existente para admin
            UPDATE public.user_roles
            SET role = 'admin', expires_at = NULL, granted_by = NULL
            WHERE user_id = v_user_id;
            UPDATE public.profiles SET is_admin = TRUE WHERE id = v_user_id;
        END IF;
    ELSE
        -- Inserir nova role de admin
        INSERT INTO public.user_roles (user_id, role, granted_by, expires_at)
        VALUES (v_user_id, 'admin', NULL, NULL);
        UPDATE public.profiles SET is_admin = TRUE WHERE id = v_user_id;
    END IF;

    RAISE NOTICE 'Primeiro administrador criado/promovido com sucesso para %', p_email;
END;
$$;

-- 4.2. Revogar explicitamente permissões para create_first_admin
REVOKE ALL ON FUNCTION public.create_first_admin(TEXT) FROM PUBLIC, anon, authenticated;`;

if (content.includes(oldFunction)) {
    content = content.replace(oldFunction, newFunction);
    console.log('Fixed ERRO 6: create_first_admin');
} else {
    console.log('Old function not found');
    const idx = content.indexOf('-- ============================================================================\n-- 4. ATUALIZAÇÃO DA FUNÇÃO create_first_admin');
    if (idx !== -1) {
        console.log('Found header at index:', idx);
    }
}

fs.writeFileSync('SUPABASE_CORRECAO_ONLINE.sql', content);
console.log('Done');