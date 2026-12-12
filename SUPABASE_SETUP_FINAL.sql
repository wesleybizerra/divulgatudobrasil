-- ============================================================================
-- DIVULGATUDO BRASIL - CONFIGURAÇÃO FINAL DO BANCO DE DADOS SUPABASE
-- ============================================================================
-- Arquivo corrigido com 18 correções obrigatórias aplicadas
-- Execute no SQL Editor do Supabase (painel > SQL Editor > New Query).
-- Versão para testes (sem transação para permitir DROP TRIGGER IF EXISTS funcionar)
-- ============================================================================

-- ============================================================================
-- BACKUP DO ARQUIVO ANTERIOR (referência)
-- ============================================================================
-- O arquivo original foi preservado como SUPABASE_SETUP_FINAL.sql.backup
-- antes desta execução.

-- ============================================================================
-- EXTENSÕES (compatíveis com schema extensions do Supabase)
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS "pg_trgm" WITH SCHEMA extensions;

-- ============================================================================
-- TABELA PROFILES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT,
  bio TEXT,
  avatar_url TEXT,
  cover_url TEXT,
  location TEXT,
  website TEXT,
  email_public TEXT,
  social_links JSONB DEFAULT '{}'::jsonb,
  is_verified BOOLEAN DEFAULT FALSE,
  is_admin BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  banned_at TIMESTAMPTZ,
  ban_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  last_active_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles(username);
CREATE INDEX IF NOT EXISTS idx_profiles_display_name ON public.profiles USING GIN (display_name extensions.gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_profiles_is_active ON public.profiles(is_active) WHERE is_active = TRUE;

-- Trigger para updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger para proteger campos administrativos em INSERT
CREATE OR REPLACE FUNCTION public.protect_admin_fields_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Impede que usuários comuns definam campos administrativos no INSERT
  IF NOT public.is_admin(auth.uid()) THEN
    NEW.is_verified := FALSE;
    NEW.is_admin := FALSE;
    NEW.is_active := TRUE;
    NEW.banned_at := NULL;
    NEW.ban_reason := NULL;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER protect_admin_fields_insert_profiles
  BEFORE INSERT ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_admin_fields_insert();

-- Trigger para proteger campos administrativos em UPDATE
CREATE OR REPLACE FUNCTION public.protect_admin_fields_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Impede que usuários comuns alterem campos administrativos no UPDATE
  IF NOT public.is_admin(auth.uid()) THEN
    NEW.is_verified := OLD.is_verified;
    NEW.is_admin := OLD.is_admin;
    NEW.is_active := OLD.is_active;
    NEW.banned_at := OLD.banned_at;
    NEW.ban_reason := OLD.ban_reason;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER protect_admin_fields_update_profiles
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_admin_fields_update();

-- ============================================================================
-- TABELA CATEGORIES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  icon TEXT,
  color TEXT DEFAULT '#0ea5e9',
  parent_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  post_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_categories_slug ON public.categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_parent ON public.categories(parent_id);
CREATE INDEX IF NOT EXISTS idx_categories_active ON public.categories(is_active) WHERE is_active = TRUE;

CREATE TRIGGER update_categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================================
-- TABELA TAGS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.tags (
  id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  usage_count INTEGER DEFAULT 0,
  is_featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tags_slug ON public.tags(slug);
CREATE INDEX IF NOT EXISTS idx_tags_usage ON public.tags(usage_count DESC);
CREATE INDEX IF NOT EXISTS idx_tags_name ON public.tags USING GIN (name extensions.gin_trgm_ops);

-- Trigger para proteger campos de tags em UPDATE
CREATE OR REPLACE FUNCTION public.protect_tags_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    NEW.usage_count := OLD.usage_count;
    NEW.is_featured := OLD.is_featured;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER protect_tags_update_tags
  BEFORE UPDATE ON public.tags
  FOR EACH ROW EXECUTE FUNCTION public.protect_tags_update();

-- ============================================================================
-- TABELA POSTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.posts (
  id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT,
  content TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'pending', 'rejected', 'archived')),
  visibility TEXT DEFAULT 'public' CHECK (visibility IN ('public', 'unlisted', 'private', 'followers')),
  featured_image_url TEXT,
  featured_image_alt TEXT,
  video_url TEXT,
  video_type TEXT CHECK (video_type IN ('youtube', 'shorts', 'live', 'vimeo', 'twitch', 'upload', 'none')),
  video_id TEXT,
  location TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  cta_text TEXT,
  cta_url TEXT,
  view_count INTEGER DEFAULT 0,
  like_count INTEGER DEFAULT 0,
  comment_count INTEGER DEFAULT 0,
  share_count INTEGER DEFAULT 0,
  click_count INTEGER DEFAULT 0,
  is_featured BOOLEAN DEFAULT FALSE,
  is_sponsored BOOLEAN DEFAULT FALSE,
  sponsored_until TIMESTAMPTZ,
  moderation_status TEXT DEFAULT 'pending' CHECK (moderation_status IN ('pending', 'approved', 'rejected', 'flagged')),
  moderation_notes TEXT,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE UNIQUE INDEX IF NOT EXISTS idx_posts_slug ON public.posts(slug) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_posts_author ON public.posts(author_id);
CREATE INDEX IF NOT EXISTS idx_posts_category ON public.posts(category_id);
CREATE INDEX IF NOT EXISTS idx_posts_status ON public.posts(status) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_posts_visibility ON public.posts(visibility);
CREATE INDEX IF NOT EXISTS idx_posts_featured ON public.posts(is_featured, published_at DESC) WHERE is_featured = TRUE AND status = 'published';
CREATE INDEX IF NOT EXISTS idx_posts_published_at ON public.posts(published_at DESC) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_posts_trending ON public.posts((like_count + comment_count * 2 + view_count / 100) DESC, published_at DESC) WHERE status = 'published';

-- Coluna e índice de busca full-text
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS search_vector TSVECTOR;
CREATE INDEX IF NOT EXISTS idx_posts_search_vector ON public.posts USING GIN (search_vector);

CREATE TRIGGER update_posts_updated_at
  BEFORE UPDATE ON public.posts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger para proteger campos sensíveis em INSERT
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

-- Trigger para proteger campos sensíveis em UPDATE
CREATE OR REPLACE FUNCTION public.protect_post_fields_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Permite que triggers internos contorne a proteção de campos de contadores
  IF current_setting('public.skip_counter_protection', true) = 'on' THEN
    RETURN NEW;
  END IF;

  IF NOT public.is_admin(auth.uid()) THEN
    NEW.is_featured := OLD.is_featured;
    NEW.is_sponsored := OLD.is_sponsored;
    NEW.moderation_status := OLD.moderation_status;
    NEW.moderation_notes := OLD.moderation_notes;
    NEW.sponsored_until := OLD.sponsored_until;
    NEW.view_count := OLD.view_count;
    NEW.like_count := OLD.like_count;
    NEW.comment_count := OLD.comment_count;
    NEW.share_count := OLD.share_count;
    NEW.click_count := OLD.click_count;
    NEW.published_at := OLD.published_at;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER protect_post_fields_update_posts
  BEFORE UPDATE ON public.posts
  FOR EACH ROW EXECUTE FUNCTION public.protect_post_fields_update();

-- ============================================================================
-- TABELA POST_MEDIA
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.post_media (
  id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  media_type TEXT NOT NULL CHECK (media_type IN ('image', 'video', 'gif')),
  url TEXT NOT NULL,
  thumbnail_url TEXT,
  alt_text TEXT,
  width INTEGER,
  height INTEGER,
  file_size BIGINT,
  mime_type TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_post_media_post ON public.post_media(post_id);
CREATE INDEX IF NOT EXISTS idx_post_media_type ON public.post_media(media_type);

-- ============================================================================
-- TABELA POST_LINKS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.post_links (
  id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('youtube', 'instagram', 'tiktok', 'facebook', 'twitch', 'whatsapp', 'website', 'email', 'other')),
  url TEXT NOT NULL,
  title TEXT,
  description TEXT,
  thumbnail_url TEXT,
  embed_html TEXT,
  click_count INTEGER DEFAULT 0,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_post_links_post ON public.post_links(post_id);
CREATE INDEX IF NOT EXISTS idx_post_links_platform ON public.post_links(platform);

-- ============================================================================
-- TABELA POST_TAGS (Many-to-Many)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.post_tags (
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES public.tags(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, tag_id)
);

CREATE INDEX IF NOT EXISTS idx_post_tags_tag ON public.post_tags(tag_id);

-- ============================================================================
-- TABELA LIKES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.likes (
  id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, post_id)
);

CREATE INDEX IF NOT EXISTS idx_likes_user ON public.likes(user_id);
CREATE INDEX IF NOT EXISTS idx_likes_post ON public.likes(post_id);

-- ============================================================================
-- TABELA COMMENTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.comments (
  id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES public.comments(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  like_count INTEGER DEFAULT 0,
  is_edited BOOLEAN DEFAULT FALSE,
  is_deleted BOOLEAN DEFAULT FALSE,
  moderation_status TEXT DEFAULT 'approved' CHECK (moderation_status IN ('pending', 'approved', 'rejected', 'flagged')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_comments_post ON public.comments(post_id, created_at DESC) WHERE is_deleted = FALSE;
CREATE INDEX IF NOT EXISTS idx_comments_author ON public.comments(author_id);
CREATE INDEX IF NOT EXISTS idx_comments_parent ON public.comments(parent_id);

CREATE TRIGGER update_comments_updated_at
  BEFORE UPDATE ON public.comments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger para proteger campos sensíveis em UPDATE
CREATE OR REPLACE FUNCTION public.protect_comment_fields_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Skip counter protection when skip_counter_protection is on (uses current_setting like protect_post_fields_update)
  IF current_setting('public.skip_counter_protection', true) = 'on' THEN
    RETURN NEW;
  END IF;

  IF NOT public.is_admin(auth.uid()) THEN
    NEW.moderation_status := OLD.moderation_status;
    NEW.like_count := OLD.like_count;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER protect_comment_fields_update_comments
  BEFORE UPDATE ON public.comments
  FOR EACH ROW EXECUTE FUNCTION public.protect_comment_fields_update();

-- ============================================================================
-- TABELA COMMENT_LIKES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.comment_likes (
  id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  comment_id UUID NOT NULL REFERENCES public.comments(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, comment_id)
);

CREATE INDEX IF NOT EXISTS idx_comment_likes_user ON public.comment_likes(user_id);
CREATE INDEX IF NOT EXISTS idx_comment_likes_comment ON public.comment_likes(comment_id);

-- ============================================================================
-- TABELA FOLLOWS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.follows (
  id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  follower_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  following_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(follower_id, following_id),
  CHECK (follower_id != following_id)
);

CREATE INDEX IF NOT EXISTS idx_follows_follower ON public.follows(follower_id);
CREATE INDEX IF NOT EXISTS idx_follows_following ON public.follows(following_id);

-- ============================================================================
-- TABELA FAVORITES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.favorites (
  id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  collection_name TEXT DEFAULT 'default',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, post_id)
);

CREATE INDEX IF NOT EXISTS idx_favorites_user ON public.favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_post ON public.favorites(post_id);

-- ============================================================================
-- TABELA NOTIFICATIONS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  type TEXT NOT NULL CHECK (type IN (
    'like', 'comment', 'reply', 'follow', 'mention',
    'post_featured', 'post_approved', 'post_rejected',
    'report_resolved', 'system', 'milestone'
  )),
  title TEXT NOT NULL,
  message TEXT,
  data JSONB DEFAULT '{}'::jsonb,
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON public.notifications(type);

-- ============================================================================
-- TABELA REPORTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reported_type TEXT NOT NULL CHECK (reported_type IN ('post', 'comment', 'profile')),
  reported_id UUID NOT NULL,
  reason TEXT NOT NULL CHECK (reason IN (
    'spam', 'inappropriate', 'harassment', 'hate_speech',
    'violence', 'illegal', 'copyright', 'misinformation',
    'impersonation', 'scam', 'other'
  )),
  description TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'reviewing', 'resolved', 'dismissed')),
  moderator_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  moderation_notes TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reports_reporter ON public.reports(reporter_id);
CREATE INDEX IF NOT EXISTS idx_reports_reported ON public.reports(reported_type, reported_id);
CREATE INDEX IF NOT EXISTS idx_reports_status ON public.reports(status) WHERE status IN ('pending', 'reviewing');
CREATE INDEX IF NOT EXISTS idx_reports_created ON public.reports(created_at DESC);

-- Trigger para proteger campos de reports em UPDATE
CREATE OR REPLACE FUNCTION public.protect_reports_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    NEW.status := OLD.status;
    NEW.moderator_id := OLD.moderator_id;
    NEW.moderation_notes := OLD.moderation_notes;
    NEW.resolved_at := OLD.resolved_at;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER protect_reports_update_reports
  BEFORE UPDATE ON public.reports
  FOR EACH ROW EXECUTE FUNCTION public.protect_reports_update();

-- ============================================================================
-- TABELA VIEWS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.views (
  id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  session_id TEXT,
  ip_hash TEXT,
  referrer TEXT,
  user_agent TEXT,
  duration_seconds INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_views_post ON public.views(post_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_views_user ON public.views(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_views_session ON public.views(session_id) WHERE session_id IS NOT NULL;

-- ============================================================================
-- TABELA LINK_CLICKS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.link_clicks (
  id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  link_id UUID REFERENCES public.post_links(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  session_id TEXT,
  ip_hash TEXT,
  referrer TEXT,
  platform TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_link_clicks_post ON public.link_clicks(post_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_link_clicks_link ON public.link_clicks(link_id);
CREATE INDEX IF NOT EXISTS idx_link_clicks_user ON public.link_clicks(user_id, created_at DESC);

-- ============================================================================
-- TABELA BLOCKED_USERS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.blocked_users (
  id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  blocker_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  blocked_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(blocker_id, blocked_id),
  CHECK (blocker_id != blocked_id)
);

CREATE INDEX IF NOT EXISTS idx_blocked_blocker ON public.blocked_users(blocker_id);
CREATE INDEX IF NOT EXISTS idx_blocked_blocked ON public.blocked_users(blocked_id);

-- ============================================================================
-- TABELA USER_ROLES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('admin', 'moderator', 'editor', 'verified_creator')),
  granted_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  granted_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  UNIQUE(user_id, role)
);

CREATE INDEX IF NOT EXISTS idx_user_roles_user ON public.user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON public.user_roles(role);

-- ============================================================================
-- TABELA SITE_SETTINGS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.site_settings (
  id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  key TEXT UNIQUE NOT NULL,
  value JSONB NOT NULL,
  description TEXT,
  is_public BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER update_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================================
-- TABELA FEATURED_POSTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.featured_posts (
  id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  position INTEGER DEFAULT 0,
  starts_at TIMESTAMPTZ DEFAULT NOW(),
  ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(post_id)
);

CREATE INDEX IF NOT EXISTS idx_featured_posts_active ON public.featured_posts(starts_at, ends_at);

-- ============================================================================
-- TABELA ADVERTISEMENTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.advertisements (
  id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('banner', 'sidebar', 'in_feed', 'native', 'video')),
  content JSONB NOT NULL,
  target_url TEXT,
  position TEXT NOT NULL CHECK (position IN ('header', 'sidebar', 'footer', 'in_feed', 'post_detail', 'profile')),
  starts_at TIMESTAMPTZ DEFAULT NOW(),
  ends_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE,
  impressions INTEGER DEFAULT 0,
  clicks INTEGER DEFAULT 0,
  max_impressions BIGINT,
  max_clicks BIGINT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ads_active ON public.advertisements(is_active, starts_at, ends_at) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_ads_position ON public.advertisements(position);

CREATE TRIGGER update_advertisements_updated_at
  BEFORE UPDATE ON public.advertisements
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================================
-- TABELA MODERATION_LOGS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.moderation_logs (
  id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  moderator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL CHECK (target_type IN ('user', 'post', 'comment', 'report')),
  target_id UUID NOT NULL,
  reason TEXT,
  previous_state JSONB,
  new_state JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_moderation_logs_moderator ON public.moderation_logs(moderator_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_moderation_logs_target ON public.moderation_logs(target_type, target_id);

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comment_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.link_clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.featured_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.advertisements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_logs ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- FUNÇÃO AUXILIAR SEGURA PARA VERIFICAÇÃO DE ADMIN
-- ============================================================================
CREATE OR REPLACE FUNCTION public.is_admin(user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_is_admin BOOLEAN := FALSE;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = is_admin.user_id
      AND ur.role = 'admin'
      AND (ur.expires_at IS NULL OR ur.expires_at > NOW())
  ) INTO v_is_admin;
  RETURN v_is_admin;
END;
$$;

-- Conceder EXECUTE para anon e authenticated (necessário para políticas RLS funcionarem)
REVOKE EXECUTE ON FUNCTION public.is_admin(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin(UUID) TO anon, authenticated;

-- ============================================================================
-- POLÍTICAS RLS - PROFILES
-- ============================================================================
CREATE POLICY "Profiles are viewable by everyone" ON public.profiles
  FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Users can insert their own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can update any profile" ON public.profiles
  FOR UPDATE USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can delete profiles" ON public.profiles
  FOR DELETE USING (public.is_admin(auth.uid()));

-- ============================================================================
-- POLÍTICAS RLS - CATEGORIES
-- ============================================================================
CREATE POLICY "Categories are viewable by everyone" ON public.categories
  FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Admins can manage categories" ON public.categories
  FOR ALL USING (public.is_admin(auth.uid()));

-- ============================================================================
-- POLÍTICAS RLS - TAGS
-- ============================================================================
CREATE POLICY "Tags are viewable by everyone" ON public.tags
  FOR SELECT USING (TRUE);

CREATE POLICY "Authenticated users can create tags" ON public.tags
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- ============================================================================
-- POLÍTICAS RLS - POSTS
-- ============================================================================
CREATE POLICY "Published posts are viewable by everyone" ON public.posts
  FOR SELECT USING (
    status = 'published'
    AND visibility = 'public'
    AND moderation_status = 'approved'
  );

CREATE POLICY "Authors can view their own posts" ON public.posts
  FOR SELECT USING (author_id = auth.uid());

CREATE POLICY "Admins can view all posts" ON public.posts
  FOR SELECT USING (public.is_admin(auth.uid()));

CREATE POLICY "Authenticated users can create posts" ON public.posts
  FOR INSERT WITH CHECK (
    auth.uid() = author_id
    AND status IN ('draft', 'pending')
    AND moderation_status = 'pending'
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
      AND p.is_active = TRUE
      AND p.banned_at IS NULL
    )
  );

CREATE POLICY "Authors can update their own posts" ON public.posts
  FOR UPDATE USING (author_id = auth.uid());

CREATE POLICY "Admins can update any post" ON public.posts
  FOR UPDATE USING (public.is_admin(auth.uid()));

CREATE POLICY "Authors can delete their own posts" ON public.posts
  FOR DELETE USING (author_id = auth.uid());

CREATE POLICY "Admins can delete any post" ON public.posts
  FOR DELETE USING (public.is_admin(auth.uid()));

-- ============================================================================
-- POLÍTICAS RLS - POST_MEDIA
-- ============================================================================
CREATE POLICY "Post media follows post visibility" ON public.post_media
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.posts p
      WHERE p.id = post_media.post_id
      AND (
        (p.status = 'published' AND p.visibility = 'public' AND p.moderation_status = 'approved')
        OR p.author_id = auth.uid()
        OR public.is_admin(auth.uid())
      )
    )
  );

CREATE POLICY "Authors can manage their post media" ON public.post_media
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.posts p
      WHERE p.id = post_media.post_id
      AND p.author_id = auth.uid()
    )
  );

-- ============================================================================
-- POLÍTICAS RLS - POST_LINKS
-- ============================================================================
CREATE POLICY "Post links follow post visibility" ON public.post_links
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.posts p
      WHERE p.id = post_links.post_id
      AND (
        (p.status = 'published' AND p.visibility = 'public' AND p.moderation_status = 'approved')
        OR p.author_id = auth.uid()
        OR public.is_admin(auth.uid())
      )
    )
  );

CREATE POLICY "Authors can manage their post links" ON public.post_links
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.posts p
      WHERE p.id = post_links.post_id
      AND p.author_id = auth.uid()
    )
  );

-- ============================================================================
-- POLÍTICAS RLS - POST_TAGS
-- ============================================================================
CREATE POLICY "Post tags follow post visibility" ON public.post_tags
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.posts p
      WHERE p.id = post_tags.post_id
      AND (
        (p.status = 'published' AND p.visibility = 'public' AND p.moderation_status = 'approved')
        OR p.author_id = auth.uid()
        OR public.is_admin(auth.uid())
      )
    )
  );

CREATE POLICY "Authors can manage their post tags" ON public.post_tags
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.posts p
      WHERE p.id = post_tags.post_id
      AND p.author_id = auth.uid()
    )
  );

-- ============================================================================
-- POLÍTICAS RLS - LIKES
-- ============================================================================
CREATE POLICY "Likes are viewable on public posts" ON public.likes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.posts p
      WHERE p.id = likes.post_id
      AND p.status = 'published'
      AND p.visibility = 'public'
      AND p.moderation_status = 'approved'
    )
  );

CREATE POLICY "Authenticated users can like" ON public.likes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove their own likes" ON public.likes
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================================================
-- POLÍTICAS RLS - COMMENTS
-- ============================================================================
CREATE POLICY "Approved comments are viewable" ON public.comments
  FOR SELECT USING (
    is_deleted = FALSE
    AND moderation_status = 'approved'
    AND EXISTS (
      SELECT 1 FROM public.posts p
      WHERE p.id = comments.post_id
      AND p.status = 'published'
      AND p.moderation_status = 'approved'
    )
  );

CREATE POLICY "Authors can view their own comments" ON public.comments
  FOR SELECT USING (author_id = auth.uid());

CREATE POLICY "Admins can view all comments" ON public.comments
  FOR SELECT USING (public.is_admin(auth.uid()));

CREATE POLICY "Authenticated users can comment" ON public.comments
  FOR INSERT WITH CHECK (
    auth.uid() = author_id
    AND moderation_status = 'approved'
  );

CREATE POLICY "Authors can update their own comments" ON public.comments
  FOR UPDATE USING (author_id = auth.uid());

CREATE POLICY "Authors can delete their own comments" ON public.comments
  FOR DELETE USING (author_id = auth.uid());

CREATE POLICY "Admins can manage any comment" ON public.comments
  FOR ALL USING (public.is_admin(auth.uid()));

-- ============================================================================
-- POLÍTICAS RLS - COMMENT_LIKES
-- ============================================================================
CREATE POLICY "Comment likes are viewable" ON public.comment_likes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.comments c
      WHERE c.id = comment_likes.comment_id
      AND c.is_deleted = FALSE
      AND c.moderation_status = 'approved'
    )
  );

CREATE POLICY "Authenticated users can like comments" ON public.comment_likes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove their own comment likes" ON public.comment_likes
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================================================
-- POLÍTICAS RLS - FOLLOWS
-- ============================================================================
CREATE POLICY "Follows are viewable by everyone" ON public.follows
  FOR SELECT USING (TRUE);

CREATE POLICY "Authenticated users can follow" ON public.follows
  FOR INSERT WITH CHECK (auth.uid() = follower_id);

CREATE POLICY "Users can unfollow" ON public.follows
  FOR DELETE USING (auth.uid() = follower_id);

-- ============================================================================
-- POLÍTICAS RLS - FAVORITES
-- ============================================================================
CREATE POLICY "Users can view their own favorites" ON public.favorites
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their favorites" ON public.favorites
  FOR ALL USING (auth.uid() = user_id);

-- ============================================================================
-- POLÍTICAS RLS - NOTIFICATIONS
-- ============================================================================
CREATE POLICY "Users can view their own notifications" ON public.notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications" ON public.notifications
  FOR UPDATE USING (auth.uid() = user_id);

-- ============================================================================
-- POLÍTICAS RLS - REPORTS
-- ============================================================================
CREATE POLICY "Users can view their own reports" ON public.reports
  FOR SELECT USING (auth.uid() = reporter_id);

CREATE POLICY "Admins can view all reports" ON public.reports
  FOR SELECT USING (public.is_admin(auth.uid()));

CREATE POLICY "Authenticated users can create reports" ON public.reports
  FOR INSERT WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "Admins can update reports" ON public.reports
  FOR UPDATE USING (public.is_admin(auth.uid()));

-- ============================================================================
-- POLÍTICAS RLS - VIEWS
-- ============================================================================
CREATE POLICY "Post authors can view their views" ON public.views
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.posts p
      WHERE p.id = views.post_id
      AND p.author_id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all views" ON public.views
  FOR SELECT USING (public.is_admin(auth.uid()));

CREATE POLICY "System can insert views" ON public.views
  FOR INSERT WITH CHECK (TRUE);

-- ============================================================================
-- POLÍTICAS RLS - LINK_CLICKS
-- ============================================================================
CREATE POLICY "Post authors can view their link clicks" ON public.link_clicks
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.posts p
      WHERE p.id = link_clicks.post_id
      AND p.author_id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all link clicks" ON public.link_clicks
  FOR SELECT USING (public.is_admin(auth.uid()));

CREATE POLICY "System can insert link clicks" ON public.link_clicks
  FOR INSERT WITH CHECK (TRUE);

-- ============================================================================
-- POLÍTICAS RLS - BLOCKED_USERS
-- ============================================================================
CREATE POLICY "Users can view their own blocks" ON public.blocked_users
  FOR SELECT USING (auth.uid() = blocker_id);

CREATE POLICY "Users can manage their blocks" ON public.blocked_users
  FOR ALL USING (auth.uid() = blocker_id);

-- ============================================================================
-- POLÍTICAS RLS - USER_ROLES (SEM RECURSÃO)
-- ============================================================================
CREATE POLICY "Users can view their own roles" ON public.user_roles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles" ON public.user_roles
  FOR ALL USING (public.is_admin(auth.uid()));

-- ============================================================================
-- POLÍTICAS RLS - SITE_SETTINGS
-- ============================================================================
CREATE POLICY "Public settings are viewable by everyone" ON public.site_settings
  FOR SELECT USING (is_public = TRUE);

CREATE POLICY "Admins can manage settings" ON public.site_settings
  FOR ALL USING (public.is_admin(auth.uid()));

-- ============================================================================
-- POLÍTICAS RLS - FEATURED_POSTS
-- ============================================================================
CREATE POLICY "Active featured posts are viewable by everyone" ON public.featured_posts
  FOR SELECT USING (
    (ends_at IS NULL OR ends_at > NOW())
    AND EXISTS (
      SELECT 1 FROM public.posts p
      WHERE p.id = featured_posts.post_id
      AND p.status = 'published'
      AND p.visibility = 'public'
      AND p.moderation_status = 'approved'
    )
  );

CREATE POLICY "Admins can manage featured posts" ON public.featured_posts
  FOR ALL USING (public.is_admin(auth.uid()));

-- ============================================================================
-- POLÍTICAS RLS - ADVERTISEMENTS
-- ============================================================================
CREATE POLICY "Active ads are viewable by everyone" ON public.advertisements
  FOR SELECT USING (
    is_active = TRUE
    AND starts_at <= NOW()
    AND (ends_at IS NULL OR ends_at > NOW())
  );

CREATE POLICY "Admins can manage ads" ON public.advertisements
  FOR ALL USING (public.is_admin(auth.uid()));

-- ============================================================================
-- POLÍTICAS RLS - MODERATION_LOGS
-- ============================================================================
CREATE POLICY "Admins can view moderation logs" ON public.moderation_logs
  FOR SELECT USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can insert moderation logs" ON public.moderation_logs
  FOR INSERT WITH CHECK (public.is_admin(auth.uid()));

-- ============================================================================
-- FUNÇÕES HELPER PROTEGIDAS (SECURITY DEFINER COM VALIDAÇÕES)
-- ============================================================================

-- GUC para permitir que triggers internos contornem a proteção de campos de contadores
-- Esta função define o GUC 'public.skip_counter_protection' que é verificado pelo trigger
-- protect_post_fields_update para permitir atualizações legítimas de contadores vindas de triggers.
CREATE OR REPLACE FUNCTION public.set_skip_counter_protection(v_value TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM set_config('public.skip_counter_protection', v_value, true);
END;
$$;

-- Incrementar visualização - validado por trigger de insert em views
CREATE OR REPLACE FUNCTION public.increment_post_view(post_uuid UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.posts SET view_count = view_count + 1 WHERE id = increment_post_view.post_uuid;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.increment_post_view(UUID) FROM PUBLIC;
-- GRANT EXECUTE ON FUNCTION public.increment_post_view(UUID) TO authenticated;

-- Incrementar curtida - apenas via trigger em likes
CREATE OR REPLACE FUNCTION public.increment_post_like(post_uuid UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.posts SET like_count = like_count + 1 WHERE id = increment_post_like.post_uuid;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.increment_post_like(UUID) FROM PUBLIC;
-- GRANT EXECUTE ON FUNCTION public.increment_post_like(UUID) TO authenticated; -- Only called by trigger

-- Decrementar curtida - apenas via trigger em likes
CREATE OR REPLACE FUNCTION public.decrement_post_like(post_uuid UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.posts SET like_count = GREATEST(like_count - 1, 0) WHERE id = decrement_post_like.post_uuid;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.decrement_post_like(UUID) FROM PUBLIC;
-- GRANT EXECUTE ON FUNCTION public.decrement_post_like(UUID) TO authenticated; -- Only called by trigger

-- Incrementar comentário - apenas via trigger em comments
CREATE OR REPLACE FUNCTION public.increment_post_comment(post_uuid UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.posts SET comment_count = comment_count + 1 WHERE id = increment_post_comment.post_uuid;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.increment_post_comment(UUID) FROM PUBLIC;
-- GRANT EXECUTE ON FUNCTION public.increment_post_comment(UUID) TO authenticated; -- Only called by trigger

-- Decrementar comentário - apenas via trigger em comments
CREATE OR REPLACE FUNCTION public.decrement_post_comment(post_uuid UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.posts SET comment_count = GREATEST(comment_count - 1, 0) WHERE id = decrement_post_comment.post_uuid;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.decrement_post_comment(UUID) FROM PUBLIC;
-- GRANT EXECUTE ON FUNCTION public.decrement_post_comment(UUID) TO authenticated; -- Only called by trigger

-- Incrementar compartilhamento - apenas via trigger em shares
CREATE OR REPLACE FUNCTION public.increment_post_share(post_uuid UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.posts SET share_count = share_count + 1 WHERE id = increment_post_share.post_uuid;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.increment_post_share(UUID) FROM PUBLIC;
-- GRANT EXECUTE ON FUNCTION public.increment_post_share(UUID) TO authenticated;

-- Incrementar clique em link - apenas via trigger em link_clicks
CREATE OR REPLACE FUNCTION public.increment_link_click(link_uuid UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.post_links SET click_count = click_count + 1 WHERE id = increment_link_click.link_uuid;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.increment_link_click(UUID) FROM PUBLIC;
-- GRANT EXECUTE ON FUNCTION public.increment_link_click(UUID) TO authenticated;

-- Incrementar curtida de comentário - apenas via trigger em comment_likes
CREATE OR REPLACE FUNCTION public.increment_comment_like(comment_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RAISE NOTICE 'increment_comment_like called with comment_id: %', comment_id;
  UPDATE public.comments SET like_count = like_count + 1 WHERE id = increment_comment_like.comment_id;
  RAISE NOTICE 'Updated comment_id %', increment_comment_like.comment_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.increment_comment_like(UUID) FROM PUBLIC;
-- GRANT EXECUTE ON FUNCTION public.increment_comment_like(UUID) TO authenticated;

-- Decrementar curtida de comentário - apenas via trigger em comment_likes
CREATE OR REPLACE FUNCTION public.decrement_comment_like(comment_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.comments SET like_count = GREATEST(like_count - 1, 0) WHERE id = decrement_comment_like.comment_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.decrement_comment_like(UUID) FROM PUBLIC;
-- GRANT EXECUTE ON FUNCTION public.decrement_comment_like(UUID) TO authenticated;

-- Triggers para contadores automáticos (protegem contra manipulação arbitrária)
CREATE OR REPLACE FUNCTION public.handle_like_counters()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  SET LOCAL public.skip_counter_protection = 'on';
  IF TG_OP = 'INSERT' THEN
    PERFORM public.increment_post_like(NEW.post_id);
  ELSIF TG_OP = 'DELETE' THEN
    PERFORM public.decrement_post_like(OLD.post_id);
  END IF;
  SET LOCAL public.skip_counter_protection = '';
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_like_counters ON public.likes;
CREATE TRIGGER trigger_like_counters
  AFTER INSERT OR DELETE ON public.likes
  FOR EACH ROW EXECUTE FUNCTION public.handle_like_counters();

CREATE OR REPLACE FUNCTION public.handle_comment_counters()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  SET LOCAL public.skip_counter_protection = 'on';
  IF TG_OP = 'INSERT' THEN
    PERFORM public.increment_post_comment(NEW.post_id);
  ELSIF TG_OP = 'DELETE' THEN
    PERFORM public.decrement_post_comment(OLD.post_id);
  END IF;
  SET LOCAL public.skip_counter_protection = '';
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_comment_counters ON public.comments;
CREATE TRIGGER trigger_comment_counters
  AFTER INSERT OR DELETE ON public.comments
  FOR EACH ROW EXECUTE FUNCTION public.handle_comment_counters();

-- Separate function for comment_likes (no post_id field)
CREATE OR REPLACE FUNCTION public.handle_comment_like_counters()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  SET LOCAL public.skip_counter_protection = 'on';
  IF TG_OP = 'INSERT' THEN
    PERFORM public.increment_comment_like(NEW.comment_id);
  ELSIF TG_OP = 'DELETE' THEN
    PERFORM public.decrement_comment_like(OLD.comment_id);
  END IF;
  SET LOCAL public.skip_counter_protection = '';
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_comment_like_counters ON public.comment_likes;
CREATE TRIGGER trigger_comment_like_counters
  AFTER INSERT OR DELETE ON public.comment_likes
  FOR EACH ROW EXECUTE FUNCTION public.handle_comment_like_counters();

CREATE OR REPLACE FUNCTION public.handle_view_counter()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  SET LOCAL public.skip_counter_protection = 'on';
  IF TG_OP = 'INSERT' THEN
    PERFORM public.increment_post_view(NEW.post_id);
  END IF;
  SET LOCAL public.skip_counter_protection = '';
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_view_counter ON public.views;
CREATE TRIGGER trigger_view_counter
  AFTER INSERT ON public.views
  FOR EACH ROW EXECUTE FUNCTION public.handle_view_counter();

CREATE OR REPLACE FUNCTION public.handle_link_click_counter()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  SET LOCAL public.skip_counter_protection = 'on';
  IF TG_OP = 'INSERT' THEN
    PERFORM public.increment_link_click(NEW.link_id);
  END IF;
  SET LOCAL public.skip_counter_protection = '';
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_link_click_counter ON public.link_clicks;
CREATE TRIGGER trigger_link_click_counter
  AFTER INSERT ON public.link_clicks
  FOR EACH ROW EXECUTE FUNCTION public.handle_link_click_counter();

-- Gerar slug único
CREATE OR REPLACE FUNCTION public.generate_slug(base_text TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  slug TEXT;
  counter INTEGER := 1;
  original_slug TEXT;
BEGIN
  slug := lower(regexp_replace(base_text, '[^a-z0-9]+', '-', 'g'));
  slug := trim(both '-' from slug);
  original_slug := slug;

  WHILE EXISTS (SELECT 1 FROM public.posts WHERE posts.slug = slug) LOOP
    slug := original_slug || '-' || counter;
    counter := counter + 1;
  END LOOP;

  RETURN slug;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.generate_slug(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.generate_slug(TEXT) TO authenticated;

-- Feed do usuário - usa auth.uid() internamente, não aceita UUID arbitrário
CREATE OR REPLACE FUNCTION public.get_user_feed(
  limit_count INTEGER DEFAULT 20,
  offset_count INTEGER DEFAULT 0
)
RETURNS TABLE (
  id UUID,
  author_id UUID,
  category_id UUID,
  title TEXT,
  slug TEXT,
  description TEXT,
  content TEXT,
  status TEXT,
  visibility TEXT,
  featured_image_url TEXT,
  featured_image_alt TEXT,
  video_url TEXT,
  video_type TEXT,
  video_id TEXT,
  location TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  cta_text TEXT,
  cta_url TEXT,
  view_count INTEGER,
  like_count INTEGER,
  comment_count INTEGER,
  share_count INTEGER,
  click_count INTEGER,
  is_featured BOOLEAN,
  is_sponsored BOOLEAN,
  sponsored_until TIMESTAMPTZ,
  moderation_status TEXT,
  moderation_notes TEXT,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  author_username TEXT,
  author_display_name TEXT,
  author_avatar_url TEXT,
  author_is_verified BOOLEAN,
  category_name TEXT,
  category_slug TEXT,
  category_icon TEXT,
  category_color TEXT,
  user_has_liked BOOLEAN,
  user_has_favorited BOOLEAN,
  user_follows_author BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    p.id, p.author_id, p.category_id, p.title, p.slug, p.description, p.content,
    p.status, p.visibility, p.featured_image_url, p.featured_image_alt,
    p.video_url, p.video_type, p.video_id, p.location, p.latitude, p.longitude,
    p.cta_text, p.cta_url, p.view_count, p.like_count, p.comment_count,
    p.share_count, p.click_count, p.is_featured, p.is_sponsored, p.sponsored_until,
    p.moderation_status, p.moderation_notes, p.published_at, p.created_at, p.updated_at,
    pr.username AS author_username,
    pr.display_name AS author_display_name,
    pr.avatar_url AS author_avatar_url,
    pr.is_verified AS author_is_verified,
    c.name AS category_name,
    c.slug AS category_slug,
    c.icon AS category_icon,
    c.color AS category_color,
    EXISTS (SELECT 1 FROM public.likes l WHERE l.post_id = p.id AND l.user_id = auth.uid()) AS user_has_liked,
    EXISTS (SELECT 1 FROM public.favorites f WHERE f.post_id = p.id AND f.user_id = auth.uid()) AS user_has_favorited,
    EXISTS (SELECT 1 FROM public.follows fl WHERE fl.follower_id = auth.uid() AND fl.following_id = p.author_id) AS user_follows_author
  FROM public.posts p
  JOIN public.profiles pr ON pr.id = p.author_id
  LEFT JOIN public.categories c ON c.id = p.category_id
  WHERE p.status = 'published'
    AND p.visibility = 'public'
    AND p.moderation_status = 'approved'
    AND pr.is_active = TRUE
    AND NOT EXISTS (SELECT 1 FROM public.blocked_users bu WHERE bu.blocker_id = auth.uid() AND bu.blocked_id = p.author_id)
    AND NOT EXISTS (SELECT 1 FROM public.blocked_users bu WHERE bu.blocker_id = p.author_id AND bu.blocked_id = auth.uid())
  ORDER BY
    CASE
      WHEN p.is_featured THEN 0
      WHEN p.is_sponsored AND (p.sponsored_until IS NULL OR p.sponsored_until > NOW()) THEN 1
      ELSE 2
    END,
    p.published_at DESC
  LIMIT get_user_feed.limit_count OFFSET get_user_feed.offset_count;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.get_user_feed(INTEGER, INTEGER) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_user_feed(INTEGER, INTEGER) TO authenticated;

-- Busca de posts - CORRIGIDA com parâmetros seguros via EXECUTE USING
CREATE OR REPLACE FUNCTION public.search_posts(
  p_query_text TEXT,
  p_category_slug TEXT DEFAULT NULL,
  p_author_username TEXT DEFAULT NULL,
  p_tag_name TEXT DEFAULT NULL,
  p_location_text TEXT DEFAULT NULL,
  p_sort_by TEXT DEFAULT 'relevance',
  p_limit_count INTEGER DEFAULT 20,
  p_offset_count INTEGER DEFAULT 0
)
RETURNS TABLE (
  id UUID,
  author_id UUID,
  category_id UUID,
  title TEXT,
  slug TEXT,
  description TEXT,
  content TEXT,
  status TEXT,
  visibility TEXT,
  featured_image_url TEXT,
  featured_image_alt TEXT,
  video_url TEXT,
  video_type TEXT,
  video_id TEXT,
  location TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  cta_text TEXT,
  cta_url TEXT,
  view_count INTEGER,
  like_count INTEGER,
  comment_count INTEGER,
  share_count INTEGER,
  click_count INTEGER,
  is_featured BOOLEAN,
  is_sponsored BOOLEAN,
  sponsored_until TIMESTAMPTZ,
  moderation_status TEXT,
  moderation_notes TEXT,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  author_username TEXT,
  author_display_name TEXT,
  author_avatar_url TEXT,
  author_is_verified BOOLEAN,
  category_name TEXT,
  category_slug TEXT,
  category_icon TEXT,
  category_color TEXT,
  rank REAL
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_search_query TSQUERY;
  v_where_clauses TEXT := '';
  v_order_clause TEXT;
  v_sql TEXT;
BEGIN
  -- Converter texto em tsquery de forma segura
  v_search_query := plainto_tsquery('portuguese', p_query_text);

  -- Construir cláusulas WHERE dinamicamente (seguro contra SQL injection)
  IF p_category_slug IS NOT NULL THEN
    v_where_clauses := v_where_clauses || ' AND c.slug = $2';
  END IF;

  IF p_author_username IS NOT NULL THEN
    v_where_clauses := v_where_clauses || ' AND pr.username = $' || (CASE WHEN p_category_slug IS NOT NULL THEN 3 ELSE 2 END);
  END IF;

  IF p_tag_name IS NOT NULL THEN
    v_where_clauses := v_where_clauses || ' AND EXISTS (SELECT 1 FROM public.post_tags pt JOIN public.tags t ON t.id = pt.tag_id WHERE pt.post_id = p.id AND t.name = $' || (CASE WHEN p_category_slug IS NOT NULL OR p_author_username IS NOT NULL THEN 4 ELSE 2 END) || ')';
  END IF;

  IF p_location_text IS NOT NULL THEN
    v_where_clauses := v_where_clauses || ' AND p.location ILIKE $' || (CASE WHEN p_category_slug IS NOT NULL OR p_author_username IS NOT NULL OR p_tag_name IS NOT NULL THEN 5 ELSE 2 END);
  END IF;

  -- Definir ordenação
  CASE p_sort_by
    WHEN 'recent' THEN v_order_clause := 'p.published_at DESC';
    WHEN 'popular' THEN v_order_clause := '(p.like_count + p.comment_count * 2 + p.view_count / 100.0) DESC, p.published_at DESC';
    WHEN 'most_liked' THEN v_order_clause := 'p.like_count DESC, p.published_at DESC';
    WHEN 'most_commented' THEN v_order_clause := 'p.comment_count DESC, p.published_at DESC';
    WHEN 'most_viewed' THEN v_order_clause := 'p.view_count DESC, p.published_at DESC';
    ELSE v_order_clause := 'ts_rank_cd(p.search_vector, $1) DESC, p.published_at DESC';
  END CASE;

  -- SQL estático com parâmetros posicionais (parameter $1 is the tsquery)
  v_sql := format(
    $q$
    SELECT
      p.id, p.author_id, p.category_id, p.title, p.slug, p.description, p.content,
      p.status, p.visibility, p.featured_image_url, p.featured_image_alt,
      p.video_url, p.video_type, p.video_id, p.location, p.latitude, p.longitude,
      p.cta_text, p.cta_url, p.view_count, p.like_count, p.comment_count,
      p.share_count, p.click_count, p.is_featured, p.is_sponsored, p.sponsored_until,
      p.moderation_status, p.moderation_notes, p.published_at, p.created_at, p.updated_at,
      pr.username AS author_username,
      pr.display_name AS author_display_name,
      pr.avatar_url AS author_avatar_url,
      pr.is_verified AS author_is_verified,
      c.name AS category_name,
      c.slug AS category_slug,
      c.icon AS category_icon,
      c.color AS category_color,
      ts_rank_cd(p.search_vector, $1) AS rank
    FROM public.posts p
    JOIN public.profiles pr ON pr.id = p.author_id
    LEFT JOIN public.categories c ON c.id = p.category_id
    WHERE p.status = 'published'
      AND p.visibility = 'public'
      AND p.moderation_status = 'approved'
      AND pr.is_active = TRUE
      AND p.search_vector @@ $1
      %s
    ORDER BY %s
    LIMIT %s OFFSET %s
    $q$,
    v_where_clauses,
    v_order_clause,
    p_limit_count,
    p_offset_count
  );

  -- Executar com parâmetros seguros
  IF p_category_slug IS NOT NULL AND p_author_username IS NOT NULL AND p_tag_name IS NOT NULL AND p_location_text IS NOT NULL THEN
    RETURN QUERY EXECUTE v_sql USING v_search_query, p_category_slug, p_author_username, p_tag_name, '%' || p_location_text || '%';
  ELSIF p_category_slug IS NOT NULL AND p_author_username IS NOT NULL AND p_tag_name IS NOT NULL THEN
    RETURN QUERY EXECUTE v_sql USING v_search_query, p_category_slug, p_author_username, p_tag_name;
  ELSIF p_category_slug IS NOT NULL AND p_author_username IS NOT NULL AND p_location_text IS NOT NULL THEN
    RETURN QUERY EXECUTE v_sql USING v_search_query, p_category_slug, p_author_username, '%' || p_location_text || '%';
  ELSIF p_category_slug IS NOT NULL AND p_tag_name IS NOT NULL AND p_location_text IS NOT NULL THEN
    RETURN QUERY EXECUTE v_sql USING v_search_query, p_category_slug, p_tag_name, '%' || p_location_text || '%';
  ELSIF p_author_username IS NOT NULL AND p_tag_name IS NOT NULL AND p_location_text IS NOT NULL THEN
    RETURN QUERY EXECUTE v_sql USING v_search_query, p_author_username, p_tag_name, '%' || p_location_text || '%';
  ELSIF p_category_slug IS NOT NULL AND p_author_username IS NOT NULL THEN
    RETURN QUERY EXECUTE v_sql USING v_search_query, p_category_slug, p_author_username;
  ELSIF p_category_slug IS NOT NULL AND p_tag_name IS NOT NULL THEN
    RETURN QUERY EXECUTE v_sql USING v_search_query, p_category_slug, p_tag_name;
  ELSIF p_category_slug IS NOT NULL AND p_location_text IS NOT NULL THEN
    RETURN QUERY EXECUTE v_sql USING v_search_query, p_category_slug, '%' || p_location_text || '%';
  ELSIF p_author_username IS NOT NULL AND p_tag_name IS NOT NULL THEN
    RETURN QUERY EXECUTE v_sql USING v_search_query, p_author_username, p_tag_name;
  ELSIF p_author_username IS NOT NULL AND p_location_text IS NOT NULL THEN
    RETURN QUERY EXECUTE v_sql USING v_search_query, p_author_username, '%' || p_location_text || '%';
  ELSIF p_tag_name IS NOT NULL AND p_location_text IS NOT NULL THEN
    RETURN QUERY EXECUTE v_sql USING v_search_query, p_tag_name, '%' || p_location_text || '%';
  ELSIF p_category_slug IS NOT NULL THEN
    RETURN QUERY EXECUTE v_sql USING v_search_query, p_category_slug;
  ELSIF p_author_username IS NOT NULL THEN
    RETURN QUERY EXECUTE v_sql USING v_search_query, p_author_username;
  ELSIF p_tag_name IS NOT NULL THEN
    RETURN QUERY EXECUTE v_sql USING v_search_query, p_tag_name;
  ELSIF p_location_text IS NOT NULL THEN
    RETURN QUERY EXECUTE v_sql USING v_search_query, '%' || p_location_text || '%';
  ELSE
    RETURN QUERY EXECUTE v_sql USING v_search_query;
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.search_posts(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, INTEGER, INTEGER) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.search_posts(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, INTEGER, INTEGER) TO authenticated, anon;

-- Trigger para novo usuário - NÃO copia email privado para email_public
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  base_username TEXT;
  final_username TEXT;
  counter INTEGER := 1;
BEGIN
  base_username := COALESCE(NEW.raw_user_meta_data->>'username', 'user_' || substr(NEW.id::text, 1, 8));
  base_username := lower(regexp_replace(base_username, '[^a-z0-9]+', '-', 'g'));
  base_username := trim(both '-' from base_username);
  final_username := base_username;

  WHILE EXISTS (SELECT 1 FROM public.profiles WHERE username = final_username) LOOP
    final_username := base_username || '_' || counter;
    counter := counter + 1;
  END LOOP;

  INSERT INTO public.profiles (id, username, display_name)
  VALUES (
    NEW.id,
    final_username,
    NEW.raw_user_meta_data->>'display_name'
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger para inserção de post
CREATE OR REPLACE FUNCTION public.handle_post_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.slug IS NULL OR NEW.slug = '' THEN
    NEW.slug := public.generate_slug(NEW.title);
  END IF;

  IF NEW.published_at IS NULL AND NEW.status = 'published' THEN
    NEW.published_at := NOW();
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_post_insert ON public.posts;
CREATE TRIGGER on_post_insert
  BEFORE INSERT ON public.posts
  FOR EACH ROW EXECUTE FUNCTION public.handle_post_insert();

-- Atualizar contagem de posts por categoria
CREATE OR REPLACE FUNCTION public.update_category_post_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.categories SET post_count = post_count + 1 WHERE id = NEW.category_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.categories SET post_count = GREATEST(post_count - 1, 0) WHERE id = OLD.category_id;
  ELSIF TG_OP = 'UPDATE' AND OLD.category_id IS DISTINCT FROM NEW.category_id THEN
    UPDATE public.categories SET post_count = GREATEST(post_count - 1, 0) WHERE id = OLD.category_id;
    UPDATE public.categories SET post_count = post_count + 1 WHERE id = NEW.category_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_post_category_change ON public.posts;
CREATE TRIGGER on_post_category_change
  AFTER INSERT OR UPDATE OR DELETE ON public.posts
  FOR EACH ROW EXECUTE FUNCTION public.update_category_post_count();

-- Atualizar contagem de uso de tags
CREATE OR REPLACE FUNCTION public.update_tag_usage_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.tags SET usage_count = usage_count + 1 WHERE id = NEW.tag_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.tags SET usage_count = GREATEST(usage_count - 1, 0) WHERE id = OLD.tag_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_post_tag_change ON public.post_tags;
CREATE TRIGGER on_post_tag_change
  AFTER INSERT OR DELETE ON public.post_tags
  FOR EACH ROW EXECUTE FUNCTION public.update_tag_usage_count();

-- Notificação ao curtir
CREATE OR REPLACE FUNCTION public.create_like_notification()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.notifications (user_id, actor_id, type, title, message, data)
    SELECT
      p.author_id,
      NEW.user_id,
      'like',
      'Nova curtida',
      format('%s curtiu sua publicação "%s"', pr.display_name, p.title),
      jsonb_build_object('post_id', p.id, 'post_slug', p.slug)
    FROM public.posts p
    JOIN public.profiles pr ON pr.id = NEW.user_id
    WHERE p.id = NEW.post_id
    AND p.author_id != NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_like_created ON public.likes;
CREATE TRIGGER on_like_created
  AFTER INSERT ON public.likes
  FOR EACH ROW EXECUTE FUNCTION public.create_like_notification();

-- Notificação ao comentar
CREATE OR REPLACE FUNCTION public.create_comment_notification()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.parent_id IS NULL THEN
      INSERT INTO public.notifications (user_id, actor_id, type, title, message, data)
      SELECT
        p.author_id,
        NEW.author_id,
        'comment',
        'Novo comentário',
        format('%s comentou na sua publicação "%s"', pr.display_name, p.title),
        jsonb_build_object('post_id', p.id, 'post_slug', p.slug, 'comment_id', NEW.id)
      FROM public.posts p
      JOIN public.profiles pr ON pr.id = NEW.author_id
      WHERE p.id = NEW.post_id
      AND p.author_id != NEW.author_id;
    ELSE
      INSERT INTO public.notifications (user_id, actor_id, type, title, message, data)
      SELECT
        c.author_id,
        NEW.author_id,
        'reply',
        'Nova resposta',
        format('%s respondeu ao seu comentário', pr.display_name),
        jsonb_build_object('post_id', p.id, 'post_slug', p.slug, 'comment_id', NEW.id, 'parent_comment_id', NEW.parent_id)
      FROM public.comments c
      JOIN public.posts p ON p.id = c.post_id
      JOIN public.profiles pr ON pr.id = NEW.author_id
      WHERE c.id = NEW.parent_id
      AND c.author_id != NEW.author_id;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_comment_created ON public.comments;
CREATE TRIGGER on_comment_created
  AFTER INSERT ON public.comments
  FOR EACH ROW EXECUTE FUNCTION public.create_comment_notification();

-- Notificação ao seguir
CREATE OR REPLACE FUNCTION public.create_follow_notification()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.notifications (user_id, actor_id, type, title, message, data)
    SELECT
      NEW.following_id,
      NEW.follower_id,
      'follow',
      'Novo seguidor',
      format('%s começou a te seguir', pr.display_name),
      jsonb_build_object('follower_id', NEW.follower_id)
    FROM public.profiles pr
    WHERE pr.id = NEW.follower_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_follow_created ON public.follows;
CREATE TRIGGER on_follow_created
  AFTER INSERT ON public.follows
  FOR EACH ROW EXECUTE FUNCTION public.create_follow_notification();

-- Atualizar vetor de busca
CREATE OR REPLACE FUNCTION public.update_post_search_vector()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.search_vector :=
    setweight(to_tsvector('portuguese', COALESCE(NEW.title, '')), 'A') ||
    setweight(to_tsvector('portuguese', COALESCE(NEW.description, '')), 'B') ||
    setweight(to_tsvector('portuguese', COALESCE(NEW.content, '')), 'C');
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS update_post_search_vector_trigger ON public.posts;
CREATE TRIGGER update_post_search_vector_trigger
  BEFORE INSERT OR UPDATE ON public.posts
  FOR EACH ROW EXECUTE FUNCTION public.update_post_search_vector();

-- ============================================================================
-- STORAGE BUCKETS E POLÍTICAS (EXECUTÁVEIS - NÃO COMENTÁRIOS)
-- ============================================================================

-- Buckets para arquivos públicos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('avatars', 'avatars', true, 5242880, ARRAY['image/jpeg','image/png','image/webp']),
  ('covers', 'covers', true, 10485760, ARRAY['image/jpeg','image/png','image/webp']),
  ('post-images', 'post-images', true, 10485760, ARRAY['image/jpeg','image/png','image/webp','image/gif']),
  ('post-videos', 'post-videos', true, 52428800, ARRAY['video/mp4','video/webm']), -- 50MB limite free tier
  ('thumbnails', 'thumbnails', true, 5242880, ARRAY['image/jpeg','image/png','image/webp'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Bucket PRIVADO para posts com visibility != 'public'
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('post-private', 'post-private', false, 10485760, ARRAY['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Políticas Storage para avatars (público)
CREATE POLICY "Public read avatars" ON storage.objects
  FOR SELECT USING (bucket_id = 'avatars');

CREATE POLICY "Authenticated upload avatars" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'avatars'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users update own avatars" ON storage.objects
  FOR UPDATE USING (bucket_id = 'avatars' AND owner = auth.uid());

CREATE POLICY "Users delete own avatars" ON storage.objects
  FOR DELETE USING (bucket_id = 'avatars' AND owner = auth.uid());

-- Políticas Storage para covers (público)
CREATE POLICY "Public read covers" ON storage.objects
  FOR SELECT USING (bucket_id = 'covers');

CREATE POLICY "Authenticated upload covers" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'covers'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users update own covers" ON storage.objects
  FOR UPDATE USING (bucket_id = 'covers' AND owner = auth.uid());

CREATE POLICY "Users delete own covers" ON storage.objects
  FOR DELETE USING (bucket_id = 'covers' AND owner = auth.uid());

-- Políticas Storage para post-images (público - apenas posts publicados públicos)
CREATE POLICY "Public read post-images" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'post-images'
    AND EXISTS (
      SELECT 1 FROM public.posts p
      JOIN public.post_media pm ON pm.post_id = p.id
      WHERE pm.url ILIKE '%' || storage.objects.name || '%'
      AND p.status = 'published'
      AND p.visibility = 'public'
      AND p.moderation_status = 'approved'
    )
  );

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

-- Políticas Storage para post-videos (público - apenas posts publicados públicos)
CREATE POLICY "Public read post-videos" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'post-videos'
    AND EXISTS (
      SELECT 1 FROM public.posts p
      JOIN public.post_media pm ON pm.post_id = p.id
      WHERE pm.url ILIKE '%' || storage.objects.name || '%'
      AND p.status = 'published'
      AND p.visibility = 'public'
      AND p.moderation_status = 'approved'
    )
  );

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

-- Políticas Storage para thumbnails (público)
CREATE POLICY "Public read thumbnails" ON storage.objects
  FOR SELECT USING (bucket_id = 'thumbnails');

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

-- Políticas Storage para post-private (PRIVADO - apenas autor e admins)
CREATE POLICY "Author read post-private" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'post-private'
    AND EXISTS (
      SELECT 1 FROM public.posts p
      JOIN public.post_media pm ON pm.post_id = p.id
      WHERE pm.url ILIKE '%' || storage.objects.name || '%'
      AND p.author_id = auth.uid()
    )
  );

CREATE POLICY "Admins read post-private" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'post-private'
    AND public.is_admin(auth.uid())
  );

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
-- PERMISSÕES (REVOGAÇÃO EFETIVA DE PERMISSÕES EXCESSIVAS + GRANTS RESTRITOS)
-- ============================================================================

-- Revogar TUDO do PUBLIC primeiro (inclui permissões padrão do Postgres)
REVOKE ALL ON SCHEMA public FROM PUBLIC;
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM PUBLIC;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM PUBLIC;

-- Revogar de anon e authenticated também (limpeza completa)
REVOKE ALL ON SCHEMA public FROM anon, authenticated;
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM anon, authenticated;

-- Conceder apenas USAGE no schema
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Tabelas - SELECT mínimo
GRANT SELECT ON public.categories, public.tags, public.site_settings TO anon, authenticated;
GRANT SELECT ON public.posts, public.post_media, public.post_links, public.post_tags TO anon, authenticated;
GRANT SELECT ON public.profiles TO anon, authenticated;
GRANT SELECT ON public.likes, public.comments, public.comment_likes TO anon, authenticated;
GRANT SELECT ON public.follows TO authenticated;
GRANT SELECT ON public.featured_posts, public.advertisements TO anon, authenticated;

-- Tabelas - SELECT apenas para authenticated
GRANT SELECT ON public.favorites, public.notifications, public.reports TO authenticated;
GRANT SELECT ON public.views, public.link_clicks TO authenticated;
GRANT SELECT ON public.blocked_users, public.user_roles TO authenticated;
GRANT SELECT ON public.moderation_logs TO authenticated;

-- Inserção - apenas authenticated onde necessário
GRANT INSERT ON public.posts, public.post_media, public.post_links, public.post_tags TO authenticated;
GRANT INSERT ON public.likes, public.comments, public.comment_likes TO authenticated;
GRANT INSERT ON public.follows, public.favorites TO authenticated;
GRANT INSERT ON public.reports TO authenticated;
GRANT INSERT ON public.views, public.link_clicks TO anon, authenticated;
GRANT INSERT ON public.blocked_users TO authenticated;
GRANT INSERT ON public.profiles TO authenticated;

-- Atualização - apenas authenticated onde necessário
GRANT UPDATE ON public.profiles TO authenticated;
GRANT UPDATE ON public.posts, public.post_media, public.post_links, public.post_tags TO authenticated;
GRANT UPDATE ON public.comments TO authenticated;
GRANT UPDATE ON public.notifications TO authenticated;

-- Deleção - apenas authenticated onde necessário
GRANT DELETE ON public.posts, public.post_media, public.post_links, public.post_tags TO authenticated;
GRANT DELETE ON public.likes, public.comments, public.comment_likes TO authenticated;
GRANT DELETE ON public.follows, public.favorites, public.blocked_users TO authenticated;

-- Sequences
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- Funções - apenas as necessárias
GRANT EXECUTE ON FUNCTION public.is_admin(UUID) TO anon, authenticated;
-- GRANT EXECUTE ON FUNCTION public.increment_post_view(UUID) TO authenticated;
-- GRANT EXECUTE ON FUNCTION public.increment_post_share(UUID) TO authenticated;
-- GRANT EXECUTE ON FUNCTION public.increment_link_click(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.generate_slug(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_feed(INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.search_posts(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, INTEGER, INTEGER) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO authenticated;
GRANT EXECUTE ON FUNCTION public.handle_post_insert() TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_category_post_count() TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_tag_usage_count() TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_like_notification() TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_comment_notification() TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_follow_notification() TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_post_search_vector() TO authenticated;
GRANT EXECUTE ON FUNCTION public.protect_admin_fields_insert() TO authenticated;
GRANT EXECUTE ON FUNCTION public.protect_admin_fields_update() TO authenticated;
GRANT EXECUTE ON FUNCTION public.protect_post_fields_insert() TO authenticated;
GRANT EXECUTE ON FUNCTION public.protect_post_fields_update() TO authenticated;
GRANT EXECUTE ON FUNCTION public.protect_comment_fields_update() TO authenticated;
GRANT EXECUTE ON FUNCTION public.protect_reports_update() TO authenticated;
GRANT EXECUTE ON FUNCTION public.protect_tags_update() TO authenticated;
GRANT EXECUTE ON FUNCTION public.handle_like_counters() TO authenticated;
GRANT EXECUTE ON FUNCTION public.handle_comment_counters() TO authenticated;
GRANT EXECUTE ON FUNCTION public.handle_view_counter() TO authenticated;
GRANT EXECUTE ON FUNCTION public.handle_link_click_counter() TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_updated_at_column() TO authenticated;

-- ============================================================================
-- DADOS INICIAIS
-- ============================================================================

-- 30 Categorias iniciais
INSERT INTO public.categories (name, slug, description, icon, color, sort_order) VALUES
  ('YouTube', 'youtube', 'Canais, vídeos e Shorts do YouTube', 'youtube', '#FF0000', 1),
  ('Redes Sociais', 'redes-sociais', 'Perfis e conteúdos de redes sociais', 'share2', '#8B5CF6', 2),
  ('Entretenimento', 'entretenimento', 'Filmes, séries, humor e diversão', 'film', '#EC4899', 3),
  ('Filmes e Séries', 'filmes-series', 'Cinema, streaming e TV', 'clapperboard', '#F97316', 4),
  ('Games', 'games', 'Jogos, gameplay e eSports', 'gamepad2', '#10B981', 5),
  ('Tecnologia', 'tecnologia', 'Tech, programação, gadgets e inovação', 'cpu', '#3B82F6', 6),
  ('Educação', 'educacao', 'Cursos, tutoriais e aprendizado', 'graduation-cap', '#06B6D4', 7),
  ('Música', 'musica', 'Músicas, álbuns, artistas e podcasts', 'music', '#F43F5E', 8),
  ('Humor', 'humor', 'Memes, comédia e entretenimento leve', 'smile', '#F59E0B', 9),
  ('Esportes', 'esportes', 'Futebol, basquete, MMA e mais', 'trophy', '#22C55E', 10),
  ('Notícias', 'noticias', 'Jornalismo, atualidades e reportagens', 'newspaper', '#6366F1', 11),
  ('Negócios', 'negocios', 'Empreendedorismo, startups e mercado', 'briefcase', '#8B5CF6', 12),
  ('Empreendedorismo', 'empreendedorismo', 'Dicas, cases e inspiração para empreender', 'rocket', '#EC4899', 13),
  ('Marketing Digital', 'marketing-digital', 'SEO, tráfego, redes sociais e growth', 'bar-chart', '#06B6D4', 14),
  ('Produtos', 'produtos', 'Produtos físicos e digitais à venda', 'package', '#F97316', 15),
  ('Serviços', 'servicos', 'Serviços profissionais e freelancers', 'wrench', '#10B981', 16),
  ('Moda', 'moda', 'Roupas, acessórios e estilo', 'shirt', '#F43F5E', 17),
  ('Beleza', 'beleza', 'Maquiagem, skincare e cuidados pessoais', 'sparkles', '#F59E0B', 18),
  ('Alimentação', 'alimentacao', 'Receitas, restaurantes e gastronomia', 'utensils', '#22C55E', 19),
  ('Turismo', 'turismo', 'Viagens, destinos e hospedagem', 'map-pin', '#6366F1', 20),
  ('Arte', 'arte', 'Artes visuais, ilustração e design', 'palette', '#8B5CF6', 21),
  ('Fotografia', 'fotografia', 'Fotos, técnicas e equipamentos', 'camera', '#EC4899', 22),
  ('Design', 'design', 'UI/UX, branding, gráfico e motion', 'pen-tool', '#06B6D4', 23),
  ('Ebooks', 'ebooks', 'Livros digitais e publicações', 'book-open', '#F97316', 24),
  ('Cursos', 'cursos', 'Cursos online e treinamentos', 'book-open', '#10B981', 25),
  ('Eventos', 'eventos', 'Eventos, meetups e conferências', 'calendar', '#F43F5E', 26),
  ('Empregos', 'empregos', 'Vagas de emprego e oportunidades', 'briefcase', '#F59E0B', 27),
  ('Aplicativos', 'aplicativos', 'Apps mobile, web e desktop', 'smartphone', '#22C55E', 28),
  ('Sites', 'sites', 'Websites, blogs e plataformas web', 'globe', '#6366F1', 29),
  ('Outros', 'outros', 'Conteúdos diversos não categorizados', 'more-horizontal', '#94A3B8', 30)
ON CONFLICT (slug) DO NOTHING;

-- Configurações do site
INSERT INTO public.site_settings (key, value, description, is_public) VALUES
  ('site_name', '"DivulgaTudo Brasil"', 'Nome do site', TRUE),
  ('site_slogan', '"Seu trabalho merece ser visto pelo mundo"', 'Slogan do site', TRUE),
  ('site_description', '"Plataforma gratuita para divulgar seus projetos, produtos, serviços e conteúdos"', 'Descrição do site', TRUE),
  ('max_upload_size_mb', '50', 'Tamanho máximo de upload em MB', TRUE),
  ('max_images_per_post', '10', 'Máximo de imagens por publicação', TRUE),
  ('max_videos_per_post', '1', 'Máximo de vídeos por publicação', TRUE),
  ('max_file_size_mb', '50', 'Tamanho máximo de arquivo em MB (compatível free tier)', TRUE),
  ('allowed_image_types', '["image/jpeg", "image/png", "image/webp", "image/gif"]', 'Tipos de imagem permitidos', TRUE),
  ('allowed_video_types', '["video/mp4", "video/webm"]', 'Tipos de vídeo permitidos', TRUE),
  ('posts_per_page', '20', 'Publicações por página no feed', TRUE),
  ('enable_registration', 'true', 'Permitir cadastro de novos usuários', TRUE),
  ('require_email_verification', 'true', 'Exigir verificação de e-mail', TRUE),
  ('moderation_enabled', 'true', 'Moderação ativada', TRUE),
  ('ads_enabled', 'false', 'Anúncios ativados', TRUE),
  ('maintenance_mode', 'false', 'Modo de manutenção', FALSE)
ON CONFLICT (key) DO NOTHING;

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

-- ============================================================================
-- FIM DO SCRIPT
-- ============================================================================