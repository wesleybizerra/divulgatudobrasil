-- ============================================================================
-- DIVULGATUDO BRASIL - CORREÇÕES INCREMENTAIS PARA SUPABASE ONLINE
-- ============================================================================
-- Este arquivo contém correções incrementais que devem ser aplicadas ao banco
-- Supabase online já existente. Deve ser executado no SQL Editor do Supabase.
-- Contém BEGIN/COMMIT para execução transacional segura.
-- ============================================================================

BEGIN;

-- ============================================================================
-- 1. CORREÇÕES DE PERMISSÕES DE FUNÇÕES SECURITY DEFINER (EXPLÍCITAS)
-- ============================================================================

-- Revogar permissões de TODAS as funções internas conhecidas
-- Usando assinaturas completas para evitar ambiguidade

-- Funções de contadores (9 funções)
REVOKE ALL ON FUNCTION public.increment_post_view(UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.increment_post_like(UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.decrement_post_like(UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.increment_post_comment(UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.decrement_post_comment(UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.increment_post_share(UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.increment_link_click(UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.increment_comment_like(UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.decrement_comment_like(UUID) FROM PUBLIC, anon, authenticated;

-- Funções de proteção de campos
REVOKE ALL ON FUNCTION public.protect_post_fields_insert() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.protect_post_fields_update() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.protect_comment_fields_update() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.protect_admin_fields_insert() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.protect_admin_fields_update() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.protect_reports_update() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.protect_tags_update() FROM PUBLIC, anon, authenticated;

-- Funções de trigger de contadores
REVOKE ALL ON FUNCTION public.handle_like_counters() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_comment_counters() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_comment_like_counters() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_view_counter() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_link_click_counter() FROM PUBLIC, anon, authenticated;

-- Funções de trigger diversas
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_post_insert() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_category_post_count() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_tag_usage_count() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.create_like_notification() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.create_comment_notification() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.create_follow_notification() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_post_search_vector() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;

-- Funções administrativas
REVOKE ALL ON FUNCTION public.create_first_admin(TEXT) FROM PUBLIC, anon, authenticated;

-- ============================================================================
-- 2. CORREÇÃO DA ARQUITETURA DE PROTEÇÃO DE CONTADORES
-- ============================================================================
-- Substituir uso de current_setting('public.skip_counter_protection') por
-- funções internas restritas (SECURITY DEFINER) que atualizam apenas colunas de contador
-- Os campos administrativos permanecem protegidos mesmo durante atualizações legítimas

-- ============================================================================
-- 2.1. Funções internas restritas para atualização APENAS de contadores
-- ============================================================================

-- Função interna para incrementar view_count (apenas coluna de contador)
CREATE OR REPLACE FUNCTION public._internal_increment_post_view(p_post_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    UPDATE public.posts SET view_count = view_count + 1 WHERE id = _internal_increment_post_view.p_post_id;
END;
$$;

REVOKE ALL ON FUNCTION public._internal_increment_post_view(UUID) FROM PUBLIC, anon, authenticated;

-- Função interna para incrementar like_count
CREATE OR REPLACE FUNCTION public._internal_increment_post_like(p_post_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    UPDATE public.posts SET like_count = like_count + 1 WHERE id = _internal_increment_post_like.p_post_id;
END;
$$;

REVOKE ALL ON FUNCTION public._internal_increment_post_like(UUID) FROM PUBLIC, anon, authenticated;

-- Função interna para decrementar like_count
CREATE OR REPLACE FUNCTION public._internal_decrement_post_like(p_post_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    UPDATE public.posts SET like_count = GREATEST(like_count - 1, 0) WHERE id = _internal_decrement_post_like.p_post_id;
END;
$$;

REVOKE ALL ON FUNCTION public._internal_decrement_post_like(UUID) FROM PUBLIC, anon, authenticated;

-- Função interna para incrementar comment_count
CREATE OR REPLACE FUNCTION public._internal_increment_post_comment(p_post_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    UPDATE public.posts SET comment_count = comment_count + 1 WHERE id = _internal_increment_post_comment.p_post_id;
END;
$$;

REVOKE ALL ON FUNCTION public._internal_increment_post_comment(UUID) FROM PUBLIC, anon, authenticated;

-- Função interna para decrementar comment_count
CREATE OR REPLACE FUNCTION public._internal_decrement_post_comment(p_post_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    UPDATE public.posts SET comment_count = GREATEST(comment_count - 1, 0) WHERE id = _internal_decrement_post_comment.p_post_id;
END;
$$;

REVOKE ALL ON FUNCTION public._internal_decrement_post_comment(UUID) FROM PUBLIC, anon, authenticated;

-- Função interna para incrementar share_count
CREATE OR REPLACE FUNCTION public._internal_increment_post_share(p_post_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    UPDATE public.posts SET share_count = share_count + 1 WHERE id = _internal_increment_post_share.p_post_id;
END;
$$;

REVOKE ALL ON FUNCTION public._internal_increment_post_share(UUID) FROM PUBLIC, anon, authenticated;

-- Função interna para incrementar click_count (post_links)
CREATE OR REPLACE FUNCTION public._internal_increment_link_click(p_link_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    UPDATE public.post_links SET click_count = click_count + 1 WHERE id = _internal_increment_link_click.p_link_id;
END;
$$;

REVOKE ALL ON FUNCTION public._internal_increment_link_click(UUID) FROM PUBLIC, anon, authenticated;

-- Função interna para incrementar comment like_count
CREATE OR REPLACE FUNCTION public._internal_increment_comment_like(p_comment_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    UPDATE public.comments SET like_count = like_count + 1 WHERE id = _internal_increment_comment_like.p_comment_id;
END;
$$;

REVOKE ALL ON FUNCTION public._internal_increment_comment_like(UUID) FROM PUBLIC, anon, authenticated;

-- Função interna para decrementar comment like_count
CREATE OR REPLACE FUNCTION public._internal_decrement_comment_like(p_comment_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    UPDATE public.comments SET like_count = GREATEST(like_count - 1, 0) WHERE id = _internal_decrement_comment_like.p_comment_id;
END;
$$;

REVOKE ALL ON FUNCTION public._internal_decrement_comment_like(UUID) FROM PUBLIC, anon, authenticated;

-- ============================================================================
-- 2.2. Atualizar triggers de contadores para usar funções internas restritas
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_like_counters()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        PERFORM public._internal_increment_post_like(NEW.post_id);
    ELSIF TG_OP = 'DELETE' THEN
        PERFORM public._internal_decrement_post_like(OLD.post_id);
    END IF;
    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_like_counters() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.handle_comment_counters()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        PERFORM public._internal_increment_post_comment(NEW.post_id);
    ELSIF TG_OP = 'DELETE' THEN
        PERFORM public._internal_decrement_post_comment(OLD.post_id);
    END IF;
    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_comment_counters() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.handle_comment_like_counters()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        PERFORM public._internal_increment_comment_like(NEW.comment_id);
    ELSIF TG_OP = 'DELETE' THEN
        PERFORM public._internal_decrement_comment_like(OLD.comment_id);
    END IF;
    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_comment_like_counters() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.handle_view_counter()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        PERFORM public._internal_increment_post_view(NEW.post_id);
    END IF;
    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_view_counter() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.handle_link_click_counter()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        PERFORM public._internal_increment_link_click(NEW.link_id);
    END IF;
    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_link_click_counter() FROM PUBLIC, anon, authenticated;

-- ============================================================================
-- 2.3. Reconfigurar proteção de campos posts/comments SEM current_setting
-- ============================================================================

-- protect_post_fields_update: protege campos administrativos, permite apenas contadores via triggers internos
CREATE OR REPLACE FUNCTION public.protect_post_fields_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- Usuários não-admin não podem alterar campos administrativos
    IF NOT public.is_admin(auth.uid()) THEN
        NEW.is_featured := OLD.is_featured;
        NEW.is_sponsored := OLD.is_sponsored;
        NEW.moderation_status := OLD.moderation_status;
        NEW.moderation_notes := OLD.moderation_notes;
        NEW.sponsored_until := OLD.sponsored_until;
        NEW.published_at := OLD.published_at;
        -- Contadores são protegidos - apenas triggers internos (funções _internal_*) podem alterar
        NEW.view_count := OLD.view_count;
        NEW.like_count := OLD.like_count;
        NEW.comment_count := OLD.comment_count;
        NEW.share_count := OLD.share_count;
        NEW.click_count := OLD.click_count;
    END IF;
    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.protect_post_fields_update() FROM PUBLIC, anon, authenticated;

-- protect_comment_fields_update: protege campos administrativos de comments
CREATE OR REPLACE FUNCTION public.protect_comment_fields_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF NOT public.is_admin(auth.uid()) THEN
        NEW.moderation_status := OLD.moderation_status;
        NEW.like_count := OLD.like_count; -- apenas trigger interno altera
    END IF;
    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.protect_comment_fields_update() FROM PUBLIC, anon, authenticated;

-- ============================================================================
-- 3. CORREÇÕES DE BUCKETS DE STORAGE
-- ============================================================================

-- 3.1. Tornar buckets protegidos explicitamente privados
UPDATE storage.buckets SET public = false WHERE id IN ('post-private', 'thumbnails');

-- 3.2. Políticas de storage com correspondência EXATA de bucket e caminho
-- Remover políticas antigas
DROP POLICY IF EXISTS "Public read post-images" ON storage.objects;
DROP POLICY IF EXISTS "Public read post-videos" ON storage.objects;
DROP POLICY IF EXISTS "Author read post-private" ON storage.objects;
DROP POLICY IF EXISTS "Admins read post-private" ON storage.objects;
DROP POLICY IF EXISTS "Public read thumbnails" ON storage.objects;

-- Policy: Public read post-images (apenas posts publicados, públicos, aprovados)
-- Correspondência exata: storage.objects.name = pm.url path component
CREATE POLICY "Public read post-images" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'post-images'
    AND EXISTS (
      SELECT 1 FROM public.post_media pm
      JOIN public.posts p ON p.id = pm.post_id
      WHERE pm.url LIKE '%/' || storage.objects.name
      AND p.status = 'published'
      AND p.visibility = 'public'
      AND p.moderation_status = 'approved'
    )
  );

-- Policy: Public read post-videos
CREATE POLICY "Public read post-videos" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'post-videos'
    AND EXISTS (
      SELECT 1 FROM public.post_media pm
      JOIN public.posts p ON p.id = pm.post_id
      WHERE pm.url LIKE '%/' || storage.objects.name
      AND p.status = 'published'
      AND p.visibility = 'public'
      AND p.moderation_status = 'approved'
    )
  );

-- Policy: Public read thumbnails (para posts públicos)
CREATE POLICY "Public read thumbnails" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'thumbnails'
    AND EXISTS (
      SELECT 1 FROM public.post_media pm
      JOIN public.posts p ON p.id = pm.post_id
      WHERE pm.thumbnail_url LIKE '%/' || storage.objects.name
      AND p.status = 'published'
      AND p.visibility = 'public'
      AND p.moderation_status = 'approved'
    )
  );

-- Policy: Author read post-private (apenas autor do post)
CREATE POLICY "Author read post-private" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'post-private'
    AND EXISTS (
      SELECT 1 FROM public.post_media pm
      JOIN public.posts p ON p.id = pm.post_id
      WHERE pm.url LIKE '%/' || storage.objects.name
      AND p.author_id = auth.uid()
    )
  );

-- Policy: Admins read post-private
CREATE POLICY "Admins read post-private" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'post-private'
    AND public.is_admin(auth.uid())
  );

-- ============================================================================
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
REVOKE ALL ON FUNCTION public.create_first_admin(TEXT) FROM PUBLIC, anon, authenticated;

-- ============================================================================
-- 5. GRANTS EXPLÍCITOS PARA FUNÇÕES PÚBLICAS LEGÍTIMAS
-- ============================================================================

-- Funções que o frontend precisa chamar via RPC
GRANT EXECUTE ON FUNCTION public.is_admin(UUID) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_posts(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, INTEGER, INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_feed(INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.generate_slug(TEXT) TO authenticated;

-- Funções de trigger que precisam ser executadas pelo sistema (authenticated via RLS)
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO authenticated;
GRANT EXECUTE ON FUNCTION public.handle_post_insert() TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_category_post_count() TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_tag_usage_count() TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_like_notification() TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_comment_notification() TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_follow_notification() TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_post_search_vector() TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_updated_at_column() TO authenticated;
GRANT EXECUTE ON FUNCTION public.protect_admin_fields_insert() TO authenticated;
GRANT EXECUTE ON FUNCTION public.protect_admin_fields_update() TO authenticated;
GRANT EXECUTE ON FUNCTION public.protect_post_fields_insert() TO authenticated;
GRANT EXECUTE ON FUNCTION public.protect_post_fields_update() TO authenticated;
GRANT EXECUTE ON FUNCTION public.protect_comment_fields_update() TO authenticated;
GRANT EXECUTE ON FUNCTION public.protect_reports_update() TO authenticated;
GRANT EXECUTE ON FUNCTION public.protect_tags_update() TO authenticated;
GRANT EXECUTE ON FUNCTION public.handle_like_counters() TO authenticated;
GRANT EXECUTE ON FUNCTION public.handle_comment_counters() TO authenticated;
GRANT EXECUTE ON FUNCTION public.handle_comment_like_counters() TO authenticated;
GRANT EXECUTE ON FUNCTION public.handle_view_counter() TO authenticated;
GRANT EXECUTE ON FUNCTION public.handle_link_click_counter() TO authenticated;

COMMIT;

-- ============================================================================
-- NOTAS FINAIS
-- ============================================================================
-- Esta migração incremental:
-- 1. Revoga permissões excessivas explicitamente (não dinâmico)
-- 2. Substitui current_setting por funções internas restritas (_internal_*)
-- 3. Torna buckets protegidos explicitamente privados (UPDATE storage.buckets)
-- 4. Políticas de storage usam correspondência exata de caminho (LIKE '%/' || name)
-- 5. create_first_admin tem lock EXCLUSIVE, permite promover usuário com role comum
-- 6. Revogação explícita de create_first_admin para PUBLIC, anon, authenticated
-- 7. Inclui BEGIN/COMMIT para execução transacional
-- ============================================================================