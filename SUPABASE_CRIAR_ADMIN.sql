-- ============================================================================
-- PROCEDIMENTO SEGURO PARA CRIAR O PRIMEIRO ADMIN (EXECUTÁVEL)
-- ============================================================================
-- Execute APÓS criar sua conta e confirmar email:
-- SELECT public.create_first_admin('seu@email.com');
-- A função impede auto-promoção, só permite se não houver admin existente,
-- exige email confirmado, perfil existente, e usa lock EXCLUSIVE para concorrência.
-- Permite promover usuário que já possui role comum (sem duplicar).
-- ============================================================================

BEGIN;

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

-- Revogação explícita para PUBLIC, anon, authenticated
REVOKE ALL ON FUNCTION public.create_first_admin(TEXT) FROM PUBLIC, anon, authenticated;

COMMIT;

-- ============================================================================
-- INSTRUÇÕES DE EXECUÇÃO
-- ============================================================================
-- 1. Crie sua conta no Supabase Auth e confirme o email
-- 2. Execute este arquivo completo no SQL Editor do Supabase
-- 3. Execute: SELECT public.create_first_admin('seu@email.com');
-- ============================================================================