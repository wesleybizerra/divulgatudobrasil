-- ============================================================================
-- PROCEDIMENTO SEGURO PARA CRIAR O PRIMEIRO ADMIN (EXECUTÁVEL)
-- ============================================================================
-- Execute APÓS criar sua conta e confirmar email:
-- SELECT public.create_first_admin('seu@email.com');
-- A função abaixo impede auto-promoção e só permite se não houver admin existente.

CREATE OR REPLACE FUNCTION public.create_first_admin(p_email TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_admin_exists BOOLEAN;
BEGIN
  -- Verificar se já existe admin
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

  -- Verificar se o usuário já tem role
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = v_user_id) THEN
    RAISE EXCEPTION 'Usuário já possui roles atribuídas.';
  END IF;

  -- Inserir role de admin (granted_by = NULL para primeiro admin)
  INSERT INTO public.user_roles (user_id, role, granted_by)
  VALUES (v_user_id, 'admin', NULL);

  -- Atualizar flag is_admin no profile
  UPDATE public.profiles SET is_admin = TRUE WHERE id = v_user_id;

  RAISE NOTICE 'Primeiro administrador criado com sucesso para %', p_email;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.create_first_admin(TEXT) FROM PUBLIC;
-- GRANT EXECUTE ON FUNCTION public.create_first_admin(TEXT) TO authenticated; -- Only via SQL Editor (privileged)

COMMIT;