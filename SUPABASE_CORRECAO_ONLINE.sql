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
REVOKE ALL ON FUNCTION public.set_skip_counter_protection(TEXT) FROM PUBLIC, anon, authenticated;

-- ============================================================================
-- 1.5. PRIVILÉGIOS DE COLUNA (COLUMN-LEVEL PERMISSIONS) - DEFESA EM PROFUNDIDADE
-- ============================================================================
-- A proteção primária é via triggers. Os comandos REVOKE/GRANT de coluna abaixo
-- são para defesa em profundidade no PostgreSQL/Supabase real.
-- PGlite (SQLite-based) não suporta privilégios de coluna, então os triggers são a garantia de teste.

-- profiles: REVOKE UPDATE em campos sensíveis para authenticated
-- NOTA: Colunas followers_count, following_count, posts_count não existem no schema original
REVOKE UPDATE ON public.profiles FROM PUBLIC, anon, authenticated;
REVOKE UPDATE (id, created_at, updated_at, last_active_at, is_verified, is_admin, is_active, banned_at, ban_reason) ON public.profiles FROM PUBLIC, anon, authenticated;
-- GRANT UPDATE nos campos que authenticated pode alterar (own profile)
GRANT UPDATE (display_name, bio, username, location, website, email_public, social_links, avatar_url, cover_url) ON public.profiles TO authenticated;
-- admin pode alterar campos administrativos
-- GRANT removido: role admin inexistente no Supabase.

-- categories: REVOKE UPDATE em campos de sistema
REVOKE UPDATE (id, created_at, updated_at, post_count) ON public.categories FROM PUBLIC, anon, authenticated;
-- GRANT removido: role admin inexistente no Supabase.

-- tags: REVOKE UPDATE em campos de sistema
REVOKE UPDATE (id, created_at, usage_count, is_featured) ON public.tags FROM PUBLIC, anon, authenticated;
GRANT UPDATE (name, slug, description) ON public.tags TO authenticated;

-- posts: REVOKE UPDATE em contadores e campos administrativos
REVOKE UPDATE (id, author_id, slug, view_count, like_count, comment_count, share_count, click_count, is_featured, is_sponsored, moderation_status, moderation_notes, sponsored_until, published_at, created_at, updated_at) ON public.posts FROM PUBLIC, anon, authenticated;
-- authenticated pode atualizar próprios posts (drafts/published)
GRANT UPDATE (title, description, content, category_id, status, visibility, featured_image_url, featured_image_alt, video_url, video_type, video_id, location, latitude, longitude, cta_text, cta_url) ON public.posts TO authenticated;
-- admin pode atualizar campos de moderação
-- GRANT removido: role admin inexistente no Supabase.

-- comments: REVOKE UPDATE em campos de sistema
REVOKE UPDATE (id, author_id, post_id, parent_id, like_count, is_edited, is_deleted, moderation_status, created_at, updated_at) ON public.comments FROM PUBLIC, anon, authenticated;
-- authenticated pode inserir (own), admin pode moderar
-- GRANT removido: role admin inexistente no Supabase.

-- likes: REVOKE UPDATE (apenas INSERT/DELETE own)
REVOKE UPDATE (id, user_id, post_id, created_at) ON public.likes FROM PUBLIC, anon, authenticated;

-- favorites: REVOKE UPDATE (apenas INSERT/DELETE own)
REVOKE UPDATE (id, user_id, post_id, collection_name, created_at) ON public.favorites FROM PUBLIC, anon, authenticated;

-- follows: REVOKE UPDATE (apenas INSERT)
REVOKE UPDATE (id, follower_id, following_id, created_at) ON public.follows FROM PUBLIC, anon, authenticated;

-- post_media: REVOKE UPDATE (protegido por trigger)
-- NOTA: Colunas bucket_id, object_path, thumbnail_bucket_id, thumbnail_object_path são adicionadas depois via ALTER TABLE
REVOKE UPDATE (id, post_id, media_type, url, thumbnail_url, alt_text, width, height, file_size, mime_type, sort_order, created_at) ON public.post_media FROM PUBLIC, anon, authenticated;
GRANT INSERT ON public.post_media TO authenticated;

-- post_links: REVOKE UPDATE em campos de sistema
REVOKE UPDATE (id, post_id, click_count, sort_order, created_at) ON public.post_links FROM PUBLIC, anon, authenticated;
GRANT INSERT (post_id, platform, url, title, description, thumbnail_url, embed_html) ON public.post_links TO authenticated;
-- GRANT removido: role admin inexistente no Supabase.

-- post_tags: REVOKE UPDATE
REVOKE UPDATE (post_id, tag_id) ON public.post_tags FROM PUBLIC, anon, authenticated;
GRANT INSERT (post_id, tag_id) ON public.post_tags TO authenticated;

-- reports: REVOKE UPDATE em campos sensíveis
REVOKE UPDATE (id, reporter_id, reported_type, reported_id, reason, description, created_at, moderator_id) ON public.reports FROM PUBLIC, anon, authenticated;
GRANT INSERT (reported_type, reported_id, reason, description) ON public.reports TO authenticated;
-- GRANT removido: role admin inexistente no Supabase.
-- GRANT removido: role admin inexistente no Supabase.


-- views: REVOKE UPDATE
REVOKE UPDATE (id, post_id, user_id, session_id, ip_hash, referrer, user_agent, duration_seconds, created_at) ON public.views FROM PUBLIC, anon, authenticated;

-- link_clicks: REVOKE UPDATE
REVOKE UPDATE (id, post_id, link_id, user_id, session_id, ip_hash, referrer, platform, created_at) ON public.link_clicks FROM PUBLIC, anon, authenticated;

-- site_settings: REVOKE UPDATE em campos de sistema
REVOKE UPDATE (id, key, created_at, updated_at) ON public.site_settings FROM PUBLIC, anon, authenticated;
GRANT SELECT (key, value, description) ON public.site_settings TO anon, authenticated; -- WHERE is_public = true via RLS
-- GRANT removido: role admin inexistente no Supabase.

-- user_roles: apenas admin
REVOKE SELECT, INSERT, UPDATE, DELETE ON public.user_roles FROM PUBLIC, anon, authenticated;
-- GRANT removido: role admin inexistente no Supabase.

-- featured_posts: apenas admin
REVOKE ALL ON public.featured_posts FROM PUBLIC, anon, authenticated;
-- GRANT removido: role admin inexistente no Supabase.

-- advertisements: apenas admin
REVOKE ALL ON public.advertisements FROM PUBLIC, anon, authenticated;
-- GRANT removido: role admin inexistente no Supabase.

-- moderation_logs: apenas admin
REVOKE ALL ON public.moderation_logs FROM PUBLIC, anon, authenticated;
-- GRANT removido: role admin inexistente no Supabase.

-- ============================================================================
-- 2. CORREÇÃO DA ARQUITETURA DE PROTEÇÃO DE CONTADORES
-- ============================================================================
-- Eliminar dependência de GUC current_setting como mecanismo de autorização
-- Implementar privilégios efetivos de coluna via REVOKE/GRANT em colunas específicas
-- Funções internas restritas (SECURITY DEFINER) atualizam apenas colunas de contador
-- Os campos administrativos permanecem protegidos mesmo durante atualizações legítimas

-- ============================================================================
-- 2.0. Adicionar colunas necessárias à tabela post_media
-- ============================================================================
-- bucket_id: identifica o bucket de storage (post-images, post-videos, thumbnails, post-private)
-- object_path: caminho exato do objeto no bucket (para validação de propriedade)
-- thumbnail_bucket_id: bucket da thumbnail (quando aplicável)
-- thumbnail_object_path: caminho exato da thumbnail no bucket

ALTER TABLE public.post_media
  ADD COLUMN IF NOT EXISTS bucket_id TEXT,
  ADD COLUMN IF NOT EXISTS object_path TEXT,
  ADD COLUMN IF NOT EXISTS thumbnail_bucket_id TEXT,
  ADD COLUMN IF NOT EXISTS thumbnail_object_path TEXT;

-- Índices para consultas de validação de propriedade
CREATE INDEX IF NOT EXISTS idx_post_media_bucket ON public.post_media(bucket_id);
CREATE INDEX IF NOT EXISTS idx_post_media_object_path ON public.post_media(object_path);
CREATE INDEX IF NOT EXISTS idx_post_media_bucket_object ON public.post_media(bucket_id, object_path);

-- Migrar dados existentes: preencher bucket_id baseado no tipo de mídia e URL
UPDATE public.post_media
SET bucket_id = CASE
  WHEN media_type = 'video' THEN 'post-videos'
  WHEN media_type = 'image' THEN 'post-images'
  ELSE 'post-images'
END
WHERE bucket_id IS NULL;

-- Para thumbnails existentes, preencher thumbnail_bucket_id
UPDATE public.post_media
SET thumbnail_bucket_id = 'thumbnails'
WHERE thumbnail_url IS NOT NULL AND thumbnail_bucket_id IS NULL;

-- ============================================================================
-- 2.1. PROTEÇÃO DE COLUNAS VIA TRIGGERS (primária) + REVOKE DE COLUNA (defesa em profundidade)
-- ============================================================================
-- NOTA: A proteção primária é via triggers (protect_post_fields_update, protect_comment_fields_update)
-- que restauram valores originais para não-admins.
-- Os comandos REVOKE de coluna abaixo são para defesa em profundidade no PostgreSQL/Supabase real.
-- PGlite (SQLite-based) não suporta privilégios de coluna, então os triggers são a garantia de teste.

-- REVOKE UPDATE em colunas de contador (defesa em profundidade para produção)
REVOKE UPDATE (view_count, like_count, comment_count, share_count, click_count) ON public.posts FROM PUBLIC, anon, authenticated;
REVOKE UPDATE (like_count) ON public.comments FROM PUBLIC, anon, authenticated;
REVOKE UPDATE (click_count) ON public.post_links FROM PUBLIC, anon, authenticated;

-- REVOKE UPDATE em campos administrativos (defesa em profundidade para produção)
REVOKE UPDATE (is_featured, is_sponsored, moderation_status, moderation_notes, sponsored_until, published_at) ON public.posts FROM PUBLIC, anon, authenticated;
REVOKE UPDATE (moderation_status) ON public.comments FROM PUBLIC, anon, authenticated;

-- REVOKE UPDATE a nível de tabela para authenticated/anon (ERRO 1: remover GRANT UPDATE amplo)
-- O Supabase padrão concede UPDATE em todas as tabelas; revogamos para tabelas sensíveis
REVOKE UPDATE ON public.posts FROM PUBLIC, anon, authenticated;
REVOKE UPDATE ON public.comments FROM PUBLIC, anon, authenticated;
REVOKE UPDATE ON public.post_links FROM PUBLIC, anon, authenticated;
REVOKE UPDATE ON public.post_media FROM PUBLIC, anon, authenticated;

-- GRANT UPDATE nas colunas permitidas para authenticated (após REVOKE de tabela)
-- authenticated pode atualizar próprios posts (drafts/published)
GRANT UPDATE (title, description, content, category_id, status, visibility, featured_image_url, featured_image_alt, video_url, video_type, video_id, location, latitude, longitude, cta_text, cta_url) ON public.posts TO authenticated;
-- authenticated pode atualizar próprios comentários (content, parent_id) - NÃO moderation_status, like_count, is_edited, is_deleted
GRANT UPDATE (content, parent_id) ON public.comments TO authenticated;
-- authenticated pode atualizar próprios post_links
GRANT UPDATE (url, title, description, platform, thumbnail_url, embed_html, sort_order) ON public.post_links TO authenticated;
-- authenticated pode atualizar própria post_media (colunas permitidas, NÃO bucket_id, object_path, post_id)
GRANT UPDATE (url, media_type, alt_text, width, height, file_size, mime_type, sort_order, thumbnail_url) ON public.post_media TO authenticated;
-- authenticated pode inserir própria post_media
GRANT INSERT ON public.post_media TO authenticated;

-- ============================================================================
-- 2.2. REMOVIDO: GRANT UPDATE amplo em tabelas (ERRO 1 CORRIGIDO)
-- ============================================================================
-- A proteção de contadores e campos sensíveis é feita EXCLUSIVAMENTE via:
-- 1. Triggers BEFORE INSERT/UPDATE que validam e restauram valores (SECURITY DEFINER)
-- 2. Funções internas _internal_* (SECURITY DEFINER) que atualizam apenas contadores
-- 3. REVOKE a nível de coluna para contadores/campos admin (defense-in-depth)
-- NÃO conceder UPDATE em tabelas inteiras para authenticated - isso permitiria
-- burlar triggers via UPDATE direto em colunas não protegidas.
-- O frontend atualiza posts via RPCs específicos (ex: update_post) ou políticas RLS.

-- ============================================================================
-- 2.3. PROTEGER INSERT: impedir que usuários forneçam contadores ou campos administrativos na criação
-- ============================================================================
-- O trigger protect_post_fields_insert já existe, mas vamos garantir que ele zere contadores e campos admin
-- Também precisamos proteger INSERT em comments e post_links

-- Verificar e recriar protect_post_fields_insert se necessário
DROP TRIGGER IF EXISTS protect_post_fields_insert_posts ON public.posts;

CREATE OR REPLACE FUNCTION public.protect_post_fields_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    NEW.is_featured := FALSE;
    NEW.is_sponsored := FALSE;
    NEW.moderation_status := 'pending';
    NEW.moderation_notes := NULL;
    NEW.sponsored_until := NULL;
    NEW.view_count := 0;
    NEW.like_count := 0;
    NEW.comment_count := 0;
    NEW.share_count := 0;
    NEW.click_count := 0;
    NEW.published_at := NULL;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER protect_post_fields_insert_posts
  BEFORE INSERT ON public.posts
  FOR EACH ROW EXECUTE FUNCTION public.protect_post_fields_insert();

-- Proteger INSERT em comments: não permitir like_count manipulado
DROP TRIGGER IF EXISTS protect_comment_fields_insert_comments ON public.comments;

CREATE OR REPLACE FUNCTION public.protect_comment_fields_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    NEW.like_count := 0;
    NEW.is_edited := FALSE;
    NEW.is_deleted := FALSE;
    NEW.moderation_status := 'approved';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER protect_comment_fields_insert_comments
  BEFORE INSERT ON public.comments
  FOR EACH ROW EXECUTE FUNCTION public.protect_comment_fields_insert();

-- Proteger INSERT em post_links: não permitir click_count manipulado
DROP TRIGGER IF EXISTS protect_post_link_fields_insert ON public.post_links;

CREATE OR REPLACE FUNCTION public.protect_post_link_fields_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    NEW.click_count := 0;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER protect_post_link_fields_insert
  BEFORE INSERT ON public.post_links
  FOR EACH ROW EXECUTE FUNCTION public.protect_post_link_fields_insert();

-- Proteger INSERT em post_media: não permitir campos manipulados, validar bucket_id
DROP TRIGGER IF EXISTS protect_post_media_fields_insert ON public.post_media;

CREATE OR REPLACE FUNCTION public.protect_post_media_fields_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_valid_buckets TEXT[] := ARRAY['post-images', 'post-videos', 'thumbnails', 'post-private'];
  v_post_author UUID;
  v_is_admin BOOLEAN;
BEGIN
  -- auth.uid() pode ser NULL (superuser direto) - tratar como não-admin por segurança
  IF auth.uid() IS NULL THEN
    v_is_admin := FALSE;
  ELSE
    v_is_admin := public.is_admin(auth.uid());
  END IF;

  IF NOT v_is_admin THEN
    -- Validar bucket_id
    IF NEW.bucket_id IS NOT NULL THEN
      IF NOT (NEW.bucket_id = ANY(v_valid_buckets)) THEN
        RAISE EXCEPTION 'bucket_id inválido: %. Buckets permitidos: %', NEW.bucket_id, v_valid_buckets;
      END IF;

      -- Validar se o usuário está fazendo upload no próprio bucket (pasta do usuário)
      -- O storage policy já faz isso, mas validamos aqui também
      IF NEW.object_path IS NOT NULL THEN
        IF auth.uid() IS NULL OR (storage.foldername(NEW.object_path))[1] <> auth.uid()::text THEN
          RAISE EXCEPTION 'object_path deve estar na pasta do usuário autenticado';
        END IF;
      END IF;
    END IF;

    -- Validar thumbnail_bucket_id se presente
    IF NEW.thumbnail_bucket_id IS NOT NULL THEN
      IF NEW.thumbnail_bucket_id <> 'thumbnails' THEN
        RAISE EXCEPTION 'thumbnail_bucket_id deve ser "thumbnails"';
      END IF;
      IF NEW.thumbnail_object_path IS NOT NULL THEN
        IF auth.uid() IS NULL OR (storage.foldername(NEW.thumbnail_object_path))[1] <> auth.uid()::text THEN
          RAISE EXCEPTION 'thumbnail_object_path deve estar na pasta do usuário autenticado';
        END IF;
      END IF;
    END IF;
  END IF;

  -- Validar propriedade: o post deve pertencer ao usuário (ou ser admin)
  SELECT author_id INTO v_post_author FROM public.posts WHERE id = NEW.post_id;
  IF v_post_author IS NULL THEN
    RAISE EXCEPTION 'Post não encontrado';
  END IF;

  IF NOT v_is_admin AND v_post_author <> auth.uid() THEN
    RAISE EXCEPTION 'Usuário não é autor do post';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER protect_post_media_fields_insert
  BEFORE INSERT ON public.post_media
  FOR EACH ROW EXECUTE FUNCTION public.protect_post_media_fields_insert();

-- ============================================================================
-- 2.4. PROTEGER UPDATE em post_media: impedir associação de arquivos privados de terceiros
-- ============================================================================
-- ERRO 3 CORRIGIDO: Validar object_path e thumbnail_object_path independentemente de bucket_id
DROP TRIGGER IF EXISTS protect_post_media_fields_update ON public.post_media;

CREATE OR REPLACE FUNCTION public.protect_post_media_fields_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_post_author UUID;
  v_valid_buckets TEXT[] := ARRAY['post-images', 'post-videos', 'thumbnails', 'post-private'];
  v_is_admin BOOLEAN;
BEGIN
  -- auth.uid() pode ser NULL (superuser direto) - tratar como não-admin por segurança
  IF auth.uid() IS NULL THEN
    v_is_admin := FALSE;
  ELSE
    v_is_admin := public.is_admin(auth.uid());
  END IF;

  IF NOT v_is_admin THEN
    -- Validar bucket_id se alterado
    IF NEW.bucket_id IS DISTINCT FROM OLD.bucket_id THEN
      IF NEW.bucket_id IS NOT NULL THEN
        IF NOT (NEW.bucket_id = ANY(v_valid_buckets)) THEN
          RAISE EXCEPTION 'bucket_id inválido: %. Buckets permitidos: %', NEW.bucket_id, v_valid_buckets;
        END IF;
      END IF;
    END IF;

    -- Validar object_path SEMPRE que for alterado (independente de bucket_id)
    -- ERRO 3: Validar independentemente
    IF NEW.object_path IS DISTINCT FROM OLD.object_path THEN
      IF NEW.object_path IS NOT NULL THEN
        -- Validar bucket_id atual (pode ser OLD ou NEW)
        IF NEW.bucket_id IS NOT NULL AND NOT (NEW.bucket_id = ANY(v_valid_buckets)) THEN
          RAISE EXCEPTION 'bucket_id inválido para object_path: %', NEW.bucket_id;
        END IF;
        IF auth.uid() IS NULL OR (storage.foldername(NEW.object_path))[1] <> auth.uid()::text THEN
          RAISE EXCEPTION 'object_path deve estar na pasta do usuário autenticado';
        END IF;
      END IF;
    END IF;

    -- Validar thumbnail_bucket_id se alterado
    IF NEW.thumbnail_bucket_id IS DISTINCT FROM OLD.thumbnail_bucket_id THEN
      IF NEW.thumbnail_bucket_id IS NOT NULL AND NEW.thumbnail_bucket_id <> 'thumbnails' THEN
        RAISE EXCEPTION 'thumbnail_bucket_id deve ser "thumbnails"';
      END IF;
    END IF;

    -- Validar thumbnail_object_path SEMPRE que for alterado (independente de thumbnail_bucket_id)
    -- ERRO 3: Validar independentemente
    IF NEW.thumbnail_object_path IS DISTINCT FROM OLD.thumbnail_object_path THEN
      IF NEW.thumbnail_object_path IS NOT NULL THEN
        IF NEW.thumbnail_bucket_id IS NOT NULL AND NEW.thumbnail_bucket_id <> 'thumbnails' THEN
          RAISE EXCEPTION 'thumbnail_bucket_id deve ser "thumbnails" para thumbnail_object_path';
        END IF;
        IF auth.uid() IS NULL OR (storage.foldername(NEW.thumbnail_object_path))[1] <> auth.uid()::text THEN
          RAISE EXCEPTION 'thumbnail_object_path deve estar na pasta do usuário autenticado';
        END IF;
      END IF;
    END IF;

    -- Impedir mudança de post_id (não permitir associar mídia a outro post)
    IF NEW.post_id IS DISTINCT FROM OLD.post_id THEN
      RAISE EXCEPTION 'Não é permitido alterar post_id de mídia existente';
    END IF;
  END IF;

  -- Validar propriedade do post (mesmo para admin, para evitar acidentes)
  SELECT author_id INTO v_post_author FROM public.posts WHERE id = NEW.post_id;
  IF v_post_author IS NULL THEN
    RAISE EXCEPTION 'Post não encontrado';
  END IF;

  IF NOT v_is_admin AND v_post_author <> auth.uid() THEN
    RAISE EXCEPTION 'Usuário não é autor do post';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER protect_post_media_fields_update
  BEFORE UPDATE ON public.post_media
  FOR EACH ROW EXECUTE FUNCTION public.protect_post_media_fields_update();

-- ============================================================================
-- 2.5. Funções internas restritas para atualização APENAS de contadores (SECURITY DEFINER)
-- ============================================================================
-- Estas funções executam como owner (postgres) e podem atualizar colunas que usuários comuns não podem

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
-- 2.6. Atualizar triggers de contadores para usar funções internas restritas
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
-- 2.7. Atualizar proteção de campos posts/comments SEM current_setting
-- ============================================================================
-- A proteção de contadores agora é feita via privilégios de coluna (REVOKE/GRANT)
-- O trigger apenas impede alteração direta de campos administrativos
-- Trata auth.uid() NULL (superuser) como não-admin para máxima segurança

-- protect_post_fields_update: protege campos administrativos, contadores protegidos por privilégios de coluna
CREATE OR REPLACE FUNCTION public.protect_post_fields_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_is_admin BOOLEAN;
BEGIN
    -- auth.uid() pode ser NULL (superuser direto) - tratar como não-admin por segurança
    IF auth.uid() IS NULL THEN
        v_is_admin := FALSE;
    ELSE
        v_is_admin := public.is_admin(auth.uid());
    END IF;

    -- Usuários não-admin não podem alterar campos administrativos
    IF NOT v_is_admin THEN
        NEW.is_featured := OLD.is_featured;
        NEW.is_sponsored := OLD.is_sponsored;
        NEW.moderation_status := OLD.moderation_status;
        NEW.moderation_notes := OLD.moderation_notes;
        NEW.sponsored_until := OLD.sponsored_until;
        NEW.published_at := OLD.published_at;
        -- Contadores são protegidos por REVOKE de coluna - tentativas de UPDATE direto falharão
        -- As funções _internal_* (SECURITY DEFINER) podem atualizar pois executam como owner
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
DECLARE
    v_is_admin BOOLEAN;
BEGIN
    -- auth.uid() pode ser NULL (superuser direto) - tratar como não-admin por segurança
    IF auth.uid() IS NULL THEN
        v_is_admin := FALSE;
    ELSE
        v_is_admin := public.is_admin(auth.uid());
    END IF;

    IF NOT v_is_admin THEN
        NEW.moderation_status := OLD.moderation_status;
        -- like_count protegido por REVOKE de coluna
    END IF;
    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.protect_comment_fields_update() FROM PUBLIC, anon, authenticated;

-- protect_admin_fields_update: protege campos admin em profiles, mas permite superuser (postgres)
-- O trigger original bloqueia UPDATE de is_admin mesmo para superuser porque auth.uid() é NULL
-- Correção: permitir quando session_user = 'postgres' (superuser direto)
CREATE OR REPLACE FUNCTION public.protect_admin_fields_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_is_admin BOOLEAN;
BEGIN
    -- Superuser direto (session_user = postgres) pode alterar campos admin
    -- Isso permite que create_first_admin (executado como postgres) funcione
    IF session_user = 'postgres' THEN
        RETURN NEW;
    END IF;

    -- auth.uid() pode ser NULL (superuser via SET ROLE) - tratar como não-admin por segurança
    IF auth.uid() IS NULL THEN
        v_is_admin := FALSE;
    ELSE
        v_is_admin := public.is_admin(auth.uid());
    END IF;

    -- Usuários não-admin não podem alterar campos administrativos
    IF NOT v_is_admin THEN
        NEW.is_verified := OLD.is_verified;
        NEW.is_admin := OLD.is_admin;
        NEW.is_active := OLD.is_active;
        NEW.banned_at := OLD.banned_at;
        NEW.ban_reason := OLD.ban_reason;
    END IF;
    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.protect_admin_fields_update() FROM PUBLIC, anon, authenticated;

-- ============================================================================
-- 3. CORREÇÕES DE BUCKETS DE STORAGE
-- ============================================================================

-- 3.1. Tornar buckets protegidos explicitamente privados
-- post-private, thumbnails, post-images, post-videos são privados
-- avatars e covers permanecem públicos quando apropriado
UPDATE storage.buckets SET public = false WHERE id IN ('post-private', 'thumbnails', 'post-images', 'post-videos');

-- 3.2. Políticas de storage com correspondência EXATA de bucket e caminho usando bucket_id
-- Remover políticas antigas
DROP POLICY IF EXISTS "Public read post-images" ON storage.objects;
DROP POLICY IF EXISTS "Public read post-videos" ON storage.objects;
DROP POLICY IF EXISTS "Author read post-private" ON storage.objects;
DROP POLICY IF EXISTS "Admins read post-private" ON storage.objects;
DROP POLICY IF EXISTS "Public read thumbnails" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated upload post-images" ON storage.objects;
DROP POLICY IF EXISTS "Users update own post-images" ON storage.objects;
DROP POLICY IF EXISTS "Users delete own post-images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated upload post-videos" ON storage.objects;
DROP POLICY IF EXISTS "Users update own post-videos" ON storage.objects;
DROP POLICY IF EXISTS "Users delete own post-videos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated upload thumbnails" ON storage.objects;
DROP POLICY IF EXISTS "Users update own thumbnails" ON storage.objects;
DROP POLICY IF EXISTS "Users delete own thumbnails" ON storage.objects;
DROP POLICY IF EXISTS "Author upload post-private" ON storage.objects;
DROP POLICY IF EXISTS "Author update post-private" ON storage.objects;
DROP POLICY IF EXISTS "Author delete post-private" ON storage.objects;

-- Policy: Public read post-images (apenas posts publicados, públicos, aprovados)
-- Correspondência exata via bucket_id e object_path
-- Permite autor acessar antes da aprovação
CREATE POLICY "Public read post-images" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'post-images'
    AND (
      -- Público: apenas posts publicados, públicos, aprovados
      EXISTS (
        SELECT 1 FROM public.post_media pm
        JOIN public.posts p ON p.id = pm.post_id
        WHERE pm.bucket_id = 'post-images'
        AND pm.object_path = storage.objects.name
        AND p.status = 'published'
        AND p.visibility = 'public'
        AND p.moderation_status = 'approved'
      )
      OR
      -- Autor: pode acessar suas próprias mídias antes da aprovação
      EXISTS (
        SELECT 1 FROM public.post_media pm
        JOIN public.posts p ON p.id = pm.post_id
        WHERE pm.bucket_id = 'post-images'
        AND pm.object_path = storage.objects.name
        AND p.author_id = auth.uid()
      )
      OR
      -- Admin: pode acessar para moderação
      public.is_admin(auth.uid())
    )
  );

-- Policy: Public read post-videos (apenas posts publicados, públicos, aprovados)
CREATE POLICY "Public read post-videos" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'post-videos'
    AND (
      -- Público: apenas posts publicados, públicos, aprovados
      EXISTS (
        SELECT 1 FROM public.post_media pm
        JOIN public.posts p ON p.id = pm.post_id
        WHERE pm.bucket_id = 'post-videos'
        AND pm.object_path = storage.objects.name
        AND p.status = 'published'
        AND p.visibility = 'public'
        AND p.moderation_status = 'approved'
      )
      OR
      -- Autor: pode acessar suas próprias mídias antes da aprovação
      EXISTS (
        SELECT 1 FROM public.post_media pm
        JOIN public.posts p ON p.id = pm.post_id
        WHERE pm.bucket_id = 'post-videos'
        AND pm.object_path = storage.objects.name
        AND p.author_id = auth.uid()
      )
      OR
      -- Admin: pode acessar para moderação
      public.is_admin(auth.uid())
    )
  );

-- Policy: Public read thumbnails (para posts públicos)
CREATE POLICY "Public read thumbnails" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'thumbnails'
    AND (
      -- Público: apenas posts publicados, públicos, aprovados
      EXISTS (
        SELECT 1 FROM public.post_media pm
        JOIN public.posts p ON p.id = pm.post_id
        WHERE pm.thumbnail_bucket_id = 'thumbnails'
        AND pm.thumbnail_object_path = storage.objects.name
        AND p.status = 'published'
        AND p.visibility = 'public'
        AND p.moderation_status = 'approved'
      )
      OR
      -- Autor: pode acessar suas próprias thumbnails antes da aprovação
      EXISTS (
        SELECT 1 FROM public.post_media pm
        JOIN public.posts p ON p.id = pm.post_id
        WHERE pm.thumbnail_bucket_id = 'thumbnails'
        AND pm.thumbnail_object_path = storage.objects.name
        AND p.author_id = auth.uid()
      )
      OR
      -- Admin: pode acessar para moderação
      public.is_admin(auth.uid())
    )
  );

-- Policy: Author read post-private (apenas autor do post)
CREATE POLICY "Author read post-private" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'post-private'
    AND EXISTS (
      SELECT 1 FROM public.post_media pm
      JOIN public.posts p ON p.id = pm.post_id
      WHERE pm.bucket_id = 'post-private'
      AND pm.object_path = storage.objects.name
      AND p.author_id = auth.uid()
    )
  );

-- Policy: Admins read post-private (apenas administradores podem acessar mídias privadas)
CREATE POLICY "Admins read post-private" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'post-private'
    AND public.is_admin(auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.post_media pm
      JOIN public.posts p ON p.id = pm.post_id
      WHERE pm.bucket_id = 'post-private'
      AND pm.object_path = storage.objects.name
    )
  );

-- Policy: Authenticated upload post-images (autor pode fazer upload na própria pasta)
CREATE POLICY "Authenticated upload post-images" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'post-images'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users update own post-images" ON storage.objects
  FOR UPDATE USING (bucket_id = 'post-images' AND owner = auth.uid());

CREATE POLICY "Users delete own post-images" ON storage.objects
  FOR DELETE USING (bucket_id = 'post-images' AND owner = auth.uid());

-- Policy: Authenticated upload post-videos
CREATE POLICY "Authenticated upload post-videos" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'post-videos'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users update own post-videos" ON storage.objects
  FOR UPDATE USING (bucket_id = 'post-videos' AND owner = auth.uid());

CREATE POLICY "Users delete own post-videos" ON storage.objects
  FOR DELETE USING (bucket_id = 'post-videos' AND owner = auth.uid());

-- Policy: Authenticated upload thumbnails
CREATE POLICY "Authenticated upload thumbnails" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'thumbnails'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users update own thumbnails" ON storage.objects
  FOR UPDATE USING (bucket_id = 'thumbnails' AND owner = auth.uid());

CREATE POLICY "Users delete own thumbnails" ON storage.objects
  FOR DELETE USING (bucket_id = 'thumbnails' AND owner = auth.uid());

-- Policy: Author upload post-private
CREATE POLICY "Author upload post-private" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'post-private'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Author update post-private" ON storage.objects
  FOR UPDATE USING (bucket_id = 'post-private' AND owner = auth.uid());

CREATE POLICY "Author delete post-private" ON storage.objects
  FOR DELETE USING (bucket_id = 'post-private' AND owner = auth.uid());

-- ============================================================================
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
REVOKE ALL ON FUNCTION public.create_first_admin(TEXT) FROM PUBLIC, anon, authenticated;

-- ============================================================================
-- 5. GRANTS EXPLÍCITOS PARA FUNÇÕES PÚBLICAS LEGÍTIMAS
-- ============================================================================

-- Revogar EXECUTE de PUBLIC para get_user_feed (apenas authenticated pode chamar)
REVOKE EXECUTE ON FUNCTION public.get_user_feed(INTEGER, INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_user_feed(INTEGER, INTEGER) TO authenticated;

-- Funções que o frontend precisa chamar via RPC
GRANT EXECUTE ON FUNCTION public.is_admin(UUID) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_posts(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, INTEGER, INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.generate_slug(TEXT) TO authenticated;

-- Funções de trigger: NÃO conceder EXECUTE para authenticated
-- Triggers executam automaticamente via sistema, não precisam de permissão direta do usuário
-- REVOKE explícito para garantir
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_post_insert() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_category_post_count() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_tag_usage_count() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.create_like_notification() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.create_comment_notification() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.create_follow_notification() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_post_search_vector() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.protect_admin_fields_insert() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.protect_admin_fields_update() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.protect_post_fields_insert() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.protect_post_fields_update() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.protect_comment_fields_update() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.protect_reports_update() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.protect_tags_update() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.protect_comment_fields_insert() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.protect_post_link_fields_insert() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.protect_post_media_fields_insert() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.protect_post_media_fields_update() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_like_counters() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_comment_counters() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_comment_like_counters() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_view_counter() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_link_click_counter() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.set_skip_counter_protection(TEXT) FROM PUBLIC, anon, authenticated;

-- ============================================================================
-- 6. RPCs ADMINISTRATIVOS PARA MODERAÇÃO E GESTÃO
-- ============================================================================
-- Estas funções são SECURITY DEFINER e só podem ser chamadas por admin (verificado via is_admin)
-- Grants apenas para role 'admin'

-- 6.1. RPC para moderar posts (aprovar/rejeitar/featured/sponsored)
-- ERRO 2 CORRIGIDO: Grant para authenticated, verificação via is_admin() internamente
CREATE OR REPLACE FUNCTION public.admin_moderate_post(
    p_post_id UUID,
    p_action TEXT, -- 'approve', 'reject', 'feature', 'unfeature', 'sponsor', 'unsponsor'
    p_moderation_notes TEXT DEFAULT NULL,
    p_sponsored_until TIMESTAMPTZ DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_is_admin BOOLEAN;
BEGIN
    -- Verificar se é admin (apenas via is_admin, sem bypass session_user='postgres')
    IF auth.uid() IS NULL THEN
        v_is_admin := FALSE;
    ELSE
        v_is_admin := public.is_admin(auth.uid());
    END IF;

    IF NOT v_is_admin THEN
        RAISE EXCEPTION 'Acesso negado: apenas administradores podem moderar posts';
    END IF;

    -- Validar ação
    IF p_action NOT IN ('approve', 'reject', 'feature', 'unfeature', 'sponsor', 'unsponsor') THEN
        RAISE EXCEPTION 'Ação inválida: %', p_action;
    END IF;

    -- Executar ação
    CASE p_action
        WHEN 'approve' THEN
            UPDATE public.posts
            SET moderation_status = 'approved', moderation_notes = p_moderation_notes, updated_at = NOW()
            WHERE id = p_post_id;
        WHEN 'reject' THEN
            UPDATE public.posts
            SET moderation_status = 'rejected', moderation_notes = p_moderation_notes, updated_at = NOW()
            WHERE id = p_post_id;
        WHEN 'feature' THEN
            UPDATE public.posts
            SET is_featured = TRUE, updated_at = NOW()
            WHERE id = p_post_id;
        WHEN 'unfeature' THEN
            UPDATE public.posts
            SET is_featured = FALSE, updated_at = NOW()
            WHERE id = p_post_id;
        WHEN 'sponsor' THEN
            UPDATE public.posts
            SET is_sponsored = TRUE, sponsored_until = p_sponsored_until, updated_at = NOW()
            WHERE id = p_post_id;
        WHEN 'unsponsor' THEN
            UPDATE public.posts
            SET is_sponsored = FALSE, sponsored_until = NULL, updated_at = NOW()
            WHERE id = p_post_id;
    END CASE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Post não encontrado: %', p_post_id;
    END IF;

    -- Log de moderação
    INSERT INTO public.moderation_logs (moderator_id, target_type, target_id, action, notes)
    VALUES (
        COALESCE(auth.uid(), '00000000-0000-0000-0000-000000000000'::UUID),
        'post',
        p_post_id,
        p_action,
        p_moderation_notes
    );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_moderate_post(UUID, TEXT, TEXT, TIMESTAMPTZ) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_moderate_post(UUID, TEXT, TEXT, TIMESTAMPTZ) TO authenticated;

-- 6.2. RPC para moderar comments
CREATE OR REPLACE FUNCTION public.admin_moderate_comment(
    p_comment_id UUID,
    p_action TEXT, -- 'approve', 'reject', 'delete'
    p_moderation_notes TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_is_admin BOOLEAN;
BEGIN
    -- ERRO 2 CORRIGIDO: Verificar se é admin (apenas via is_admin, sem bypass session_user='postgres')
    IF auth.uid() IS NULL THEN
        v_is_admin := FALSE;
    ELSE
        v_is_admin := public.is_admin(auth.uid());
    END IF;

    IF NOT v_is_admin THEN
        RAISE EXCEPTION 'Acesso negado: apenas administradores podem moderar comentários';
    END IF;

    IF p_action NOT IN ('approve', 'reject', 'delete') THEN
        RAISE EXCEPTION 'Ação inválida: %', p_action;
    END IF;

    CASE p_action
        WHEN 'approve' THEN
            UPDATE public.comments
            SET moderation_status = 'approved', updated_at = NOW()
            WHERE id = p_comment_id;
        WHEN 'reject' THEN
            UPDATE public.comments
            SET moderation_status = 'rejected', updated_at = NOW()
            WHERE id = p_comment_id;
        WHEN 'delete' THEN
            UPDATE public.comments
            SET is_deleted = TRUE, updated_at = NOW()
            WHERE id = p_comment_id;
    END CASE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Comentário não encontrado: %', p_comment_id;
    END IF;

    INSERT INTO public.moderation_logs (moderator_id, target_type, target_id, action, notes)
    VALUES (
        COALESCE(auth.uid(), '00000000-0000-0000-0000-000000000000'::UUID),
        'comment',
        p_comment_id,
        p_action,
        p_moderation_notes
    );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_moderate_comment(UUID, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_moderate_comment(UUID, TEXT, TEXT) TO authenticated;

-- 6.3. RPC para gerenciar usuários (ban/unban, verificação, role)
CREATE OR REPLACE FUNCTION public.admin_manage_user(
    p_user_id UUID,
    p_action TEXT, -- 'ban', 'unban', 'verify', 'unverify', 'set_role'
    p_ban_reason TEXT DEFAULT NULL,
    p_role TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_is_admin BOOLEAN;
    v_target_profile RECORD;
BEGIN
    -- ERRO 2 CORRIGIDO: Verificar se é admin (apenas via is_admin, sem bypass session_user='postgres')
    IF auth.uid() IS NULL THEN
        v_is_admin := FALSE;
    ELSE
        v_is_admin := public.is_admin(auth.uid());
    END IF;

    IF NOT v_is_admin THEN
        RAISE EXCEPTION 'Acesso negado: apenas administradores podem gerenciar usuários';
    END IF;

    -- Não permitir auto-ban ou auto-role-change
    IF auth.uid() IS NOT NULL AND auth.uid() = p_user_id THEN
        RAISE EXCEPTION 'Não é permitido gerenciar a si mesmo via admin_manage_user';
    END IF;

    SELECT * INTO v_target_profile FROM public.profiles WHERE id = p_user_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Perfil não encontrado: %', p_user_id;
    END IF;

    CASE p_action
        WHEN 'ban' THEN
            UPDATE public.profiles
            SET is_active = FALSE, banned_at = NOW(), ban_reason = p_ban_reason, updated_at = NOW()
            WHERE id = p_user_id;
        WHEN 'unban' THEN
            UPDATE public.profiles
            SET is_active = TRUE, banned_at = NULL, ban_reason = NULL, updated_at = NOW()
            WHERE id = p_user_id;
        WHEN 'verify' THEN
            UPDATE public.profiles
            SET is_verified = TRUE, updated_at = NOW()
            WHERE id = p_user_id;
        WHEN 'unverify' THEN
            UPDATE public.profiles
            SET is_verified = FALSE, updated_at = NOW()
            WHERE id = p_user_id;
        WHEN 'set_role' THEN
            IF p_role IS NULL OR p_role NOT IN ('user', 'moderator', 'admin') THEN
                RAISE EXCEPTION 'Role inválida: %', p_role;
            END IF;
            -- Verificar se já existe role
            IF EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = p_user_id) THEN
                UPDATE public.user_roles SET role = p_role, granted_by = auth.uid() WHERE user_id = p_user_id;
            ELSE
                INSERT INTO public.user_roles (user_id, role, granted_by) VALUES (p_user_id, p_role, auth.uid());
            END IF;
            -- Atualizar is_admin no profile
            UPDATE public.profiles SET is_admin = (p_role = 'admin') WHERE id = p_user_id;
        ELSE
            RAISE EXCEPTION 'Ação inválida: %', p_action;
    END CASE;

    INSERT INTO public.moderation_logs (moderator_id, target_type, target_id, action, notes)
    VALUES (
        COALESCE(auth.uid(), '00000000-0000-0000-0000-000000000000'::UUID),
        'user',
        p_user_id,
        p_action,
        COALESCE(p_ban_reason, p_role)
    );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_manage_user(UUID, TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_manage_user(UUID, TEXT, TEXT, TEXT) TO authenticated;

-- 6.4. RPC para resolver reports
CREATE OR REPLACE FUNCTION public.admin_resolve_report(
    p_report_id UUID,
    p_action TEXT, -- 'resolve', 'dismiss'
    p_moderation_notes TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_is_admin BOOLEAN;
BEGIN
    -- ERRO 2 CORRIGIDO: Verificar se é admin (apenas via is_admin, sem bypass session_user='postgres')
    IF auth.uid() IS NULL THEN
        v_is_admin := FALSE;
    ELSE
        v_is_admin := public.is_admin(auth.uid());
    END IF;

    IF NOT v_is_admin THEN
        RAISE EXCEPTION 'Acesso negado: apenas administradores podem resolver denúncias';
    END IF;

    IF p_action NOT IN ('resolve', 'dismiss') THEN
        RAISE EXCEPTION 'Ação inválida: %', p_action;
    END IF;

    UPDATE public.reports
    SET status = CASE p_action WHEN 'resolve' THEN 'resolved' ELSE 'dismissed' END,
        resolved_at = NOW(),
        moderator_id = auth.uid(),
        moderation_notes = p_moderation_notes
    WHERE id = p_report_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Denúncia não encontrada: %', p_report_id;
    END IF;

    INSERT INTO public.moderation_logs (moderator_id, target_type, target_id, action, notes)
    VALUES (
        COALESCE(auth.uid(), '00000000-0000-0000-0000-000000000000'::UUID),
        'report',
        p_report_id,
        p_action,
        p_moderation_notes
    );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_resolve_report(UUID, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_resolve_report(UUID, TEXT, TEXT) TO authenticated;

-- 6.5. RPC para gerenciar categorias
CREATE OR REPLACE FUNCTION public.admin_manage_category(
    p_action TEXT, -- 'create', 'update', 'delete'
    p_category_id UUID DEFAULT NULL,
    p_name TEXT DEFAULT NULL,
    p_slug TEXT DEFAULT NULL,
    p_description TEXT DEFAULT NULL,
    p_icon TEXT DEFAULT NULL,
    p_color TEXT DEFAULT NULL,
    p_parent_id UUID DEFAULT NULL,
    p_is_active BOOLEAN DEFAULT TRUE,
    p_sort_order INTEGER DEFAULT 0
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_is_admin BOOLEAN;
    v_new_id UUID;
BEGIN
    -- ERRO 2 CORRIGIDO: Verificar se é admin (apenas via is_admin, sem bypass session_user='postgres')
    IF auth.uid() IS NULL THEN
        v_is_admin := FALSE;
    ELSE
        v_is_admin := public.is_admin(auth.uid());
    END IF;

    IF NOT v_is_admin THEN
        RAISE EXCEPTION 'Acesso negado: apenas administradores podem gerenciar categorias';
    END IF;

    CASE p_action
        WHEN 'create' THEN
            IF p_name IS NULL OR p_slug IS NULL THEN
                RAISE EXCEPTION 'Nome e slug são obrigatórios para criar categoria';
            END IF;
            INSERT INTO public.categories (name, slug, description, icon, color, parent_id, is_active, sort_order)
            VALUES (p_name, p_slug, p_description, p_icon, p_color, p_parent_id, p_is_active, p_sort_order)
            RETURNING id INTO v_new_id;
            RETURN v_new_id;
        WHEN 'update' THEN
            IF p_category_id IS NULL THEN
                RAISE EXCEPTION 'category_id é obrigatório para update';
            END IF;
            UPDATE public.categories
            SET name = COALESCE(p_name, name),
                slug = COALESCE(p_slug, slug),
                description = COALESCE(p_description, description),
                icon = COALESCE(p_icon, icon),
                color = COALESCE(p_color, color),
                parent_id = COALESCE(p_parent_id, parent_id),
                is_active = COALESCE(p_is_active, is_active),
                sort_order = COALESCE(p_sort_order, sort_order),
                updated_at = NOW()
            WHERE id = p_category_id;
            IF NOT FOUND THEN
                RAISE EXCEPTION 'Categoria não encontrada: %', p_category_id;
            END IF;
            RETURN p_category_id;
        WHEN 'delete' THEN
            IF p_category_id IS NULL THEN
                RAISE EXCEPTION 'category_id é obrigatório para delete';
            END IF;
            DELETE FROM public.categories WHERE id = p_category_id;
            IF NOT FOUND THEN
                RAISE EXCEPTION 'Categoria não encontrada: %', p_category_id;
            END IF;
            RETURN p_category_id;
        ELSE
            RAISE EXCEPTION 'Ação inválida: %', p_action;
    END CASE;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_manage_category(TEXT, UUID, TEXT, TEXT, TEXT, TEXT, TEXT, UUID, BOOLEAN, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_manage_category(TEXT, UUID, TEXT, TEXT, TEXT, TEXT, TEXT, UUID, BOOLEAN, INTEGER) TO authenticated;

-- 6.6. RPC para gerenciar tags
CREATE OR REPLACE FUNCTION public.admin_manage_tag(
    p_action TEXT, -- 'create', 'update', 'delete', 'feature', 'unfeature'
    p_tag_id UUID DEFAULT NULL,
    p_name TEXT DEFAULT NULL,
    p_slug TEXT DEFAULT NULL,
    p_description TEXT DEFAULT NULL,
    p_is_featured BOOLEAN DEFAULT FALSE
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_is_admin BOOLEAN;
    v_new_id UUID;
BEGIN
    -- ERRO 2 CORRIGIDO: Verificar se é admin (apenas via is_admin, sem bypass session_user='postgres')
    IF auth.uid() IS NULL THEN
        v_is_admin := FALSE;
    ELSE
        v_is_admin := public.is_admin(auth.uid());
    END IF;

    IF NOT v_is_admin THEN
        RAISE EXCEPTION 'Acesso negado: apenas administradores podem gerenciar tags';
    END IF;

    CASE p_action
        WHEN 'create' THEN
            IF p_name IS NULL OR p_slug IS NULL THEN
                RAISE EXCEPTION 'Nome e slug são obrigatórios para criar tag';
            END IF;
            INSERT INTO public.tags (name, slug, description, is_featured)
            VALUES (p_name, p_slug, p_description, p_is_featured)
            RETURNING id INTO v_new_id;
            RETURN v_new_id;
        WHEN 'update' THEN
            IF p_tag_id IS NULL THEN
                RAISE EXCEPTION 'tag_id é obrigatório para update';
            END IF;
            UPDATE public.tags
            SET name = COALESCE(p_name, name),
                slug = COALESCE(p_slug, slug),
                description = COALESCE(p_description, description),
                is_featured = COALESCE(p_is_featured, is_featured)
            WHERE id = p_tag_id;
            IF NOT FOUND THEN
                RAISE EXCEPTION 'Tag não encontrada: %', p_tag_id;
            END IF;
            RETURN p_tag_id;
        WHEN 'delete' THEN
            IF p_tag_id IS NULL THEN
                RAISE EXCEPTION 'tag_id é obrigatório para delete';
            END IF;
            DELETE FROM public.tags WHERE id = p_tag_id;
            IF NOT FOUND THEN
                RAISE EXCEPTION 'Tag não encontrada: %', p_tag_id;
            END IF;
            RETURN p_tag_id;
        WHEN 'feature' THEN
            IF p_tag_id IS NULL THEN
                RAISE EXCEPTION 'tag_id é obrigatório para feature';
            END IF;
            UPDATE public.tags SET is_featured = TRUE WHERE id = p_tag_id;
            IF NOT FOUND THEN
                RAISE EXCEPTION 'Tag não encontrada: %', p_tag_id;
            END IF;
            RETURN p_tag_id;
        WHEN 'unfeature' THEN
            IF p_tag_id IS NULL THEN
                RAISE EXCEPTION 'tag_id é obrigatório para unfeature';
            END IF;
            UPDATE public.tags SET is_featured = FALSE WHERE id = p_tag_id;
            IF NOT FOUND THEN
                RAISE EXCEPTION 'Tag não encontrada: %', p_tag_id;
            END IF;
            RETURN p_tag_id;
        ELSE
            RAISE EXCEPTION 'Ação inválida: %', p_action;
    END CASE;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_manage_tag(TEXT, UUID, TEXT, TEXT, TEXT, BOOLEAN) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_manage_tag(TEXT, UUID, TEXT, TEXT, TEXT, BOOLEAN) TO authenticated;

-- 6.7. REMOVIDO: RPC get_signed_url (ERRO 4 CORRIGIDO)
-- O frontend DEVE usar o cliente Supabase nativo para URLs assinadas:
--   const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, expiresIn)
-- As políticas RLS do storage (bucket policies) controlam o acesso.
-- Buckets privados (post-images, post-videos, thumbnails, post-private) permitem
-- createSignedUrl apenas para usuários com permissão SELECT no objeto (autor do arquivo).
-- Ver seção de STORAGE POLICIES para políticas de acesso assinado.

-- 6.8. RPC para incrementar link click (frontend chama via RPC)
CREATE OR REPLACE FUNCTION public.rpc_increment_link_click(p_link_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- Validação básica: link existe
    IF NOT EXISTS (SELECT 1 FROM public.post_links WHERE id = p_link_id) THEN
        RAISE EXCEPTION 'Link não encontrado: %', p_link_id;
    END IF;
    PERFORM public._internal_increment_link_click(p_link_id);
END;
$$;

REVOKE ALL ON FUNCTION public.rpc_increment_link_click(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_increment_link_click(UUID) TO anon, authenticated;

-- 6.9. RPC para registrar view (frontend chama via RPC)
CREATE OR REPLACE FUNCTION public.rpc_increment_view(p_post_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- Validação básica: post existe e é visível
    IF NOT EXISTS (
        SELECT 1 FROM public.posts
        WHERE id = p_post_id
        AND status = 'published'
        AND visibility = 'public'
        AND moderation_status = 'approved'
    ) THEN
        RAISE EXCEPTION 'Post não encontrado ou não acessível: %', p_post_id;
    END IF;
    PERFORM public._internal_increment_post_view(p_post_id);
END;
$$;

REVOKE ALL ON FUNCTION public.rpc_increment_view(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_increment_view(UUID) TO anon, authenticated;

COMMIT;

-- ============================================================================
-- NOTAS FINAIS
-- ============================================================================
-- Esta migração incremental:
-- 1. Revoga UPDATE em colunas de contador e administrativas (defesa em profundidade)
-- 2. Mantém UPDATE nas tabelas para authenticated (para triggers funcionarem)
-- 3. Protege INSERT para impedir contadores/campos administrativos manipulados
-- 4. Adiciona colunas bucket_id, object_path, thumbnail_bucket_id, thumbnail_object_path em post_media
-- 5. Valida propriedade de objetos: impede associação de arquivos privados de terceiros
-- 6. Substitui current_setting por funções internas restritas (_internal_*)
-- 7. Torna buckets protegidos explicitamente privados (UPDATE storage.buckets)
-- 8. Políticas de storage usam correspondência exata de bucket_id e object_path
-- 9. create_first_admin tem lock EXCLUSIVE, permite promover usuário com role comum
-- 10. Revogação explícita de create_first_admin para PUBLIC, anon, authenticated
-- 11. Triggers tratam auth.uid() NULL como não-admin (segurança máxima)
-- 12. Inclui BEGIN/COMMIT para execução transacional
-- ============================================================================