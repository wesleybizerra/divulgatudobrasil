-- ============================================================================
-- DIVULGATUDO BRASIL - INSTALAÇÃO COMPLETA DO BANCO DE DADOS SUPABASE
-- ============================================================================
-- Este arquivo contém TODA a estrutura do banco de dados necessária para o
-- funcionamento completo da plataforma DivulgaTudo Brasil.
--
-- INSTRUÇÕES:
-- 1. Crie um novo projeto no Supabase (https://supabase.com)
-- 2. Vá no SQL Editor do painel do Supabase
-- 3. Cole TODO o conteúdo deste arquivo e execute
-- 4. Configure as variáveis de ambiente no Netlify (ver .env.example)
-- 5. Configure os buckets de Storage (ver documentação)
-- 6. Configure as políticas de autenticação (ver documentação)
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================
-- PROFILES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS profiles (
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

CREATE INDEX IF NOT EXISTS idx_profiles_username ON profiles(username);
CREATE INDEX IF NOT EXISTS idx_profiles_display_name ON profiles USING GIN (display_name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_profiles_is_active ON profiles(is_active) WHERE is_active = TRUE;

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- CATEGORIES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  icon TEXT,
  color TEXT DEFAULT '#0ea5e9',
  parent_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  post_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_parent ON categories(parent_id);
CREATE INDEX IF NOT EXISTS idx_categories_active ON categories(is_active) WHERE is_active = TRUE;

CREATE TRIGGER update_categories_updated_at
  BEFORE UPDATE ON categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- TAGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS tags (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  usage_count INTEGER DEFAULT 0,
  is_featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tags_slug ON tags(slug);
CREATE INDEX IF NOT EXISTS idx_tags_usage ON tags(usage_count DESC);
CREATE INDEX IF NOT EXISTS idx_tags_name ON tags USING GIN (name gin_trgm_ops);

-- ============================================
-- POSTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  author_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT,
  content TEXT,
  status TEXT DEFAULT 'published' CHECK (status IN ('draft', 'published', 'pending', 'rejected', 'archived')),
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
  moderation_status TEXT DEFAULT 'approved' CHECK (moderation_status IN ('pending', 'approved', 'rejected', 'flagged')),
  moderation_notes TEXT,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_posts_slug ON posts(slug) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_posts_author ON posts(author_id);
CREATE INDEX IF NOT EXISTS idx_posts_category ON posts(category_id);
CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_posts_visibility ON posts(visibility);
CREATE INDEX IF NOT EXISTS idx_posts_featured ON posts(is_featured, published_at DESC) WHERE is_featured = TRUE AND status = 'published';
CREATE INDEX IF NOT EXISTS idx_posts_published_at ON posts(published_at DESC) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_posts_trending ON posts(like_count + comment_count * 2 + view_count / 100 DESC, published_at DESC) WHERE status = 'published';

CREATE TRIGGER update_posts_updated_at
  BEFORE UPDATE ON posts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- POST MEDIA TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS post_media (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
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

CREATE INDEX IF NOT EXISTS idx_post_media_post ON post_media(post_id);
CREATE INDEX IF NOT EXISTS idx_post_media_type ON post_media(media_type);

-- ============================================
-- POST LINKS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS post_links (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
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

CREATE INDEX IF NOT EXISTS idx_post_links_post ON post_links(post_id);
CREATE INDEX IF NOT EXISTS idx_post_links_platform ON post_links(platform);

-- ============================================
-- POST TAGS (Many-to-Many)
-- ============================================
CREATE TABLE IF NOT EXISTS post_tags (
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, tag_id)
);

CREATE INDEX IF NOT EXISTS idx_post_tags_tag ON post_tags(tag_id);

-- ============================================
-- LIKES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, post_id)
);

CREATE INDEX IF NOT EXISTS idx_likes_user ON likes(user_id);
CREATE INDEX IF NOT EXISTS idx_likes_post ON likes(post_id);

-- ============================================
-- COMMENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  like_count INTEGER DEFAULT 0,
  is_edited BOOLEAN DEFAULT FALSE,
  is_deleted BOOLEAN DEFAULT FALSE,
  moderation_status TEXT DEFAULT 'approved' CHECK (moderation_status IN ('pending', 'approved', 'rejected', 'flagged')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_comments_post ON comments(post_id, created_at DESC) WHERE is_deleted = FALSE;
CREATE INDEX IF NOT EXISTS idx_comments_author ON comments(author_id);
CREATE INDEX IF NOT EXISTS idx_comments_parent ON comments(parent_id);

CREATE TRIGGER update_comments_updated_at
  BEFORE UPDATE ON comments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- COMMENT LIKES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS comment_likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  comment_id UUID NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, comment_id)
);

CREATE INDEX IF NOT EXISTS idx_comment_likes_user ON comment_likes(user_id);
CREATE INDEX IF NOT EXISTS idx_comment_likes_comment ON comment_likes(comment_id);

-- ============================================
-- FOLLOWS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS follows (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  follower_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  following_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(follower_id, following_id),
  CHECK (follower_id != following_id)
);

CREATE INDEX IF NOT EXISTS idx_follows_follower ON follows(follower_id);
CREATE INDEX IF NOT EXISTS idx_follows_following ON follows(following_id);

-- ============================================
-- FAVORITES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS favorites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  collection_name TEXT DEFAULT 'default',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, post_id)
);

CREATE INDEX IF NOT EXISTS idx_favorites_user ON favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_post ON favorites(post_id);

-- ============================================
-- NOTIFICATIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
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

CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);

-- ============================================
-- REPORTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reporter_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reported_type TEXT NOT NULL CHECK (reported_type IN ('post', 'comment', 'profile')),
  reported_id UUID NOT NULL,
  reason TEXT NOT NULL CHECK (reason IN (
    'spam', 'inappropriate', 'harassment', 'hate_speech',
    'violence', 'illegal', 'copyright', 'misinformation',
    'impersonation', 'scam', 'other'
  )),
  description TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'reviewing', 'resolved', 'dismissed')),
  moderator_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  moderation_notes TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reports_reporter ON reports(reporter_id);
CREATE INDEX IF NOT EXISTS idx_reports_reported ON reports(reported_type, reported_id);
CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status) WHERE status IN ('pending', 'reviewing');
CREATE INDEX IF NOT EXISTS idx_reports_created ON reports(created_at DESC);

-- ============================================
-- VIEWS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS views (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  session_id TEXT,
  ip_hash TEXT,
  referrer TEXT,
  user_agent TEXT,
  duration_seconds INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_views_post ON views(post_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_views_user ON views(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_views_session ON views(session_id) WHERE session_id IS NOT NULL;

-- ============================================
-- LINK CLICKS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS link_clicks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  link_id UUID REFERENCES post_links(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  session_id TEXT,
  ip_hash TEXT,
  referrer TEXT,
  platform TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_link_clicks_post ON link_clicks(post_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_link_clicks_link ON link_clicks(link_id);
CREATE INDEX IF NOT EXISTS idx_link_clicks_user ON link_clicks(user_id, created_at DESC);

-- ============================================
-- BLOCKED USERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS blocked_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  blocker_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  blocked_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(blocker_id, blocked_id),
  CHECK (blocker_id != blocked_id)
);

CREATE INDEX IF NOT EXISTS idx_blocked_blocker ON blocked_users(blocker_id);
CREATE INDEX IF NOT EXISTS idx_blocked_blocked ON blocked_users(blocked_id);

-- ============================================
-- USER ROLES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS user_roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('admin', 'moderator', 'editor', 'verified_creator')),
  granted_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  granted_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  UNIQUE(user_id, role)
);

CREATE INDEX IF NOT EXISTS idx_user_roles_user ON user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON user_roles(role);

-- ============================================
-- SITE SETTINGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS site_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key TEXT UNIQUE NOT NULL,
  value JSONB NOT NULL,
  description TEXT,
  is_public BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER update_site_settings_updated_at
  BEFORE UPDATE ON site_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- FEATURED POSTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS featured_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  position INTEGER DEFAULT 0,
  starts_at TIMESTAMPTZ DEFAULT NOW(),
  ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(post_id)
);

CREATE INDEX IF NOT EXISTS idx_featured_posts_active ON featured_posts(starts_at, ends_at) WHERE ends_at IS NULL OR ends_at > NOW();

-- ============================================
-- ADVERTISEMENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS advertisements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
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

CREATE INDEX IF NOT EXISTS idx_ads_active ON advertisements(is_active, starts_at, ends_at) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_ads_position ON advertisements(position);

CREATE TRIGGER update_advertisements_updated_at
  BEFORE UPDATE ON advertisements
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- MODERATION LOGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS moderation_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  moderator_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL CHECK (target_type IN ('user', 'post', 'comment', 'report')),
  target_id UUID NOT NULL,
  reason TEXT,
  previous_state JSONB,
  new_state JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_moderation_logs_moderator ON moderation_logs(moderator_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_moderation_logs_target ON moderation_logs(target_type, target_id);

-- ============================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE comment_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE views ENABLE ROW LEVEL SECURITY;
ALTER TABLE link_clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE featured_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE advertisements ENABLE ROW LEVEL SECURITY;
ALTER TABLE moderation_logs ENABLE ROW LEVEL SECURITY;

-- ============================================
-- PROFILES POLICIES
-- ============================================
CREATE POLICY "Profiles are viewable by everyone" ON profiles
  FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Users can insert their own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can update any profile" ON profiles
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================
-- CATEGORIES POLICIES
-- ============================================
CREATE POLICY "Categories are viewable by everyone" ON categories
  FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Admins can manage categories" ON categories
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================
-- TAGS POLICIES
-- ============================================
CREATE POLICY "Tags are viewable by everyone" ON tags
  FOR SELECT USING (TRUE);

CREATE POLICY "Authenticated users can create tags" ON tags
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- ============================================
-- POSTS POLICIES
-- ============================================
CREATE POLICY "Published posts are viewable by everyone" ON posts
  FOR SELECT USING (
    status = 'published'
    AND visibility = 'public'
    AND moderation_status = 'approved'
  );

CREATE POLICY "Authors can view their own posts" ON posts
  FOR SELECT USING (author_id = auth.uid());

CREATE POLICY "Admins can view all posts" ON posts
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Authenticated users can create posts" ON posts
  FOR INSERT WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can update their own posts" ON posts
  FOR UPDATE USING (author_id = auth.uid());

CREATE POLICY "Admins can update any post" ON posts
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Authors can delete their own posts" ON posts
  FOR DELETE USING (author_id = auth.uid());

CREATE POLICY "Admins can delete any post" ON posts
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================
-- POST MEDIA POLICIES
-- ============================================
CREATE POLICY "Post media follows post visibility" ON post_media
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM posts
      WHERE posts.id = post_media.post_id
      AND (
        (posts.status = 'published' AND posts.visibility = 'public' AND posts.moderation_status = 'approved')
        OR posts.author_id = auth.uid()
        OR EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role = 'admin')
      )
    )
  );

CREATE POLICY "Authors can manage their post media" ON post_media
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM posts
      WHERE posts.id = post_media.post_id
      AND posts.author_id = auth.uid()
    )
  );

-- ============================================
-- POST LINKS POLICIES
-- ============================================
CREATE POLICY "Post links follow post visibility" ON post_links
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM posts
      WHERE posts.id = post_links.post_id
      AND (
        (posts.status = 'published' AND posts.visibility = 'public' AND posts.moderation_status = 'approved')
        OR posts.author_id = auth.uid()
        OR EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role = 'admin')
      )
    )
  );

CREATE POLICY "Authors can manage their post links" ON post_links
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM posts
      WHERE posts.id = post_links.post_id
      AND posts.author_id = auth.uid()
    )
  );

-- ============================================
-- POST TAGS POLICIES
-- ============================================
CREATE POLICY "Post tags follow post visibility" ON post_tags
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM posts
      WHERE posts.id = post_tags.post_id
      AND (
        (posts.status = 'published' AND posts.visibility = 'public' AND posts.moderation_status = 'approved')
        OR posts.author_id = auth.uid()
        OR EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role = 'admin')
      )
    )
  );

CREATE POLICY "Authors can manage their post tags" ON post_tags
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM posts
      WHERE posts.id = post_tags.post_id
      AND posts.author_id = auth.uid()
    )
  );

-- ============================================
-- LIKES POLICIES
-- ============================================
CREATE POLICY "Likes are viewable by everyone" ON likes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM posts
      WHERE posts.id = likes.post_id
      AND posts.status = 'published'
      AND posts.visibility = 'public'
      AND posts.moderation_status = 'approved'
    )
  );

CREATE POLICY "Authenticated users can like" ON likes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove their own likes" ON likes
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================
-- COMMENTS POLICIES
-- ============================================
CREATE POLICY "Approved comments are viewable" ON comments
  FOR SELECT USING (
    is_deleted = FALSE
    AND moderation_status = 'approved'
    AND EXISTS (
      SELECT 1 FROM posts
      WHERE posts.id = comments.post_id
      AND posts.status = 'published'
      AND posts.moderation_status = 'approved'
    )
  );

CREATE POLICY "Authors can view their own comments" ON comments
  FOR SELECT USING (author_id = auth.uid());

CREATE POLICY "Admins can view all comments" ON comments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Authenticated users can comment" ON comments
  FOR INSERT WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can update their own comments" ON comments
  FOR UPDATE USING (author_id = auth.uid());

CREATE POLICY "Authors can delete their own comments" ON comments
  FOR DELETE USING (author_id = auth.uid());

CREATE POLICY "Admins can manage any comment" ON comments
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================
-- COMMENT LIKES POLICIES
-- ============================================
CREATE POLICY "Comment likes are viewable" ON comment_likes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM comments
      WHERE comments.id = comment_likes.comment_id
      AND comments.is_deleted = FALSE
      AND comments.moderation_status = 'approved'
    )
  );

CREATE POLICY "Authenticated users can like comments" ON comment_likes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove their own comment likes" ON comment_likes
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================
-- FOLLOWS POLICIES
-- ============================================
CREATE POLICY "Follows are viewable by everyone" ON follows
  FOR SELECT USING (TRUE);

CREATE POLICY "Authenticated users can follow" ON follows
  FOR INSERT WITH CHECK (auth.uid() = follower_id);

CREATE POLICY "Users can unfollow" ON follows
  FOR DELETE USING (auth.uid() = follower_id);

-- ============================================
-- FAVORITES POLICIES
-- ============================================
CREATE POLICY "Users can view their own favorites" ON favorites
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their favorites" ON favorites
  FOR ALL USING (auth.uid() = user_id);

-- ============================================
-- NOTIFICATIONS POLICIES
-- ============================================
CREATE POLICY "Users can view their own notifications" ON notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications" ON notifications
  FOR UPDATE USING (auth.uid() = user_id);

-- ============================================
-- REPORTS POLICIES
-- ============================================
CREATE POLICY "Users can view their own reports" ON reports
  FOR SELECT USING (auth.uid() = reporter_id);

CREATE POLICY "Admins can view all reports" ON reports
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Authenticated users can create reports" ON reports
  FOR INSERT WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "Admins can update reports" ON reports
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================
-- VIEWS POLICIES
-- ============================================
CREATE POLICY "Post authors can view their views" ON views
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM posts
      WHERE posts.id = views.post_id
      AND posts.author_id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all views" ON views
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "System can insert views" ON views
  FOR INSERT WITH CHECK (TRUE);

-- ============================================
-- LINK CLICKS POLICIES
-- ============================================
CREATE POLICY "Post authors can view their link clicks" ON link_clicks
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM posts
      WHERE posts.id = link_clicks.post_id
      AND posts.author_id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all link clicks" ON link_clicks
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "System can insert link clicks" ON link_clicks
  FOR INSERT WITH CHECK (TRUE);

-- ============================================
-- BLOCKED USERS POLICIES
-- ============================================
CREATE POLICY "Users can view their own blocks" ON blocked_users
  FOR SELECT USING (auth.uid() = blocker_id);

CREATE POLICY "Users can manage their blocks" ON blocked_users
  FOR ALL USING (auth.uid() = blocker_id);

-- ============================================
-- USER ROLES POLICIES
-- ============================================
CREATE POLICY "Users can view their own roles" ON user_roles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles" ON user_roles
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================
-- SITE SETTINGS POLICIES
-- ============================================
CREATE POLICY "Public settings are viewable by everyone" ON site_settings
  FOR SELECT USING (is_public = TRUE);

CREATE POLICY "Admins can manage settings" ON site_settings
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================
-- FEATURED POSTS POLICIES
-- ============================================
CREATE POLICY "Featured posts are viewable by everyone" ON featured_posts
  FOR SELECT USING (
    (ends_at IS NULL OR ends_at > NOW())
    AND EXISTS (
      SELECT 1 FROM posts
      WHERE posts.id = featured_posts.post_id
      AND posts.status = 'published'
      AND posts.visibility = 'public'
      AND posts.moderation_status = 'approved'
    )
  );

CREATE POLICY "Admins can manage featured posts" ON featured_posts
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================
-- ADVERTISEMENTS POLICIES
-- ============================================
CREATE POLICY "Active ads are viewable by everyone" ON advertisements
  FOR SELECT USING (
    is_active = TRUE
    AND starts_at <= NOW()
    AND (ends_at IS NULL OR ends_at > NOW())
  );

CREATE POLICY "Admins can manage ads" ON advertisements
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================
-- MODERATION LOGS POLICIES
-- ============================================
CREATE POLICY "Admins can view moderation logs" ON moderation_logs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can insert moderation logs" ON moderation_logs
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

CREATE OR REPLACE FUNCTION is_admin(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_roles.user_id = is_admin.user_id
    AND user_roles.role = 'admin'
    AND (user_roles.expires_at IS NULL OR user_roles.expires_at > NOW())
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION increment_post_view(post_uuid UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE posts SET view_count = view_count + 1 WHERE id = post_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION increment_post_like(post_uuid UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE posts SET like_count = like_count + 1 WHERE id = post_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION decrement_post_like(post_uuid UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE posts SET like_count = GREATEST(like_count - 1, 0) WHERE id = post_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION increment_post_comment(post_uuid UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE posts SET comment_count = comment_count + 1 WHERE id = post_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION decrement_post_comment(post_uuid UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE posts SET comment_count = GREATEST(comment_count - 1, 0) WHERE id = post_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION generate_slug(base_text TEXT)
RETURNS TEXT AS $$
DECLARE
  slug TEXT;
  counter INTEGER := 1;
  original_slug TEXT;
BEGIN
  slug := lower(regexp_replace(base_text, '[^a-z0-9]+', '-', 'g'));
  slug := trim(both '-' from slug);
  original_slug := slug;

  WHILE EXISTS (SELECT 1 FROM posts WHERE posts.slug = slug) LOOP
    slug := original_slug || '-' || counter;
    counter := counter + 1;
  END LOOP;

  RETURN slug;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION get_user_feed(user_uuid UUID, limit_count INTEGER DEFAULT 20, offset_count INTEGER DEFAULT 0)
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
) AS $$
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
    EXISTS (SELECT 1 FROM likes WHERE likes.post_id = p.id AND likes.user_id = user_uuid) AS user_has_liked,
    EXISTS (SELECT 1 FROM favorites WHERE favorites.post_id = p.id AND favorites.user_id = user_uuid) AS user_has_favorited,
    EXISTS (SELECT 1 FROM follows WHERE follows.follower_id = user_uuid AND follows.following_id = p.author_id) AS user_follows_author
  FROM posts p
  JOIN profiles pr ON pr.id = p.author_id
  LEFT JOIN categories c ON c.id = p.category_id
  WHERE p.status = 'published'
    AND p.visibility = 'public'
    AND p.moderation_status = 'approved'
    AND pr.is_active = TRUE
    AND NOT EXISTS (SELECT 1 FROM blocked_users WHERE blocker_id = user_uuid AND blocked_id = p.author_id)
    AND NOT EXISTS (SELECT 1 FROM blocked_users WHERE blocker_id = p.author_id AND blocked_id = user_uuid)
  ORDER BY
    CASE
      WHEN p.is_featured THEN 0
      WHEN p.is_sponsored AND (p.sponsored_until IS NULL OR p.sponsored_until > NOW()) THEN 1
      ELSE 2
    END,
    p.published_at DESC
  LIMIT limit_count OFFSET offset_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION search_posts(
  query_text TEXT,
  category_slug TEXT DEFAULT NULL,
  author_username TEXT DEFAULT NULL,
  tag_name TEXT DEFAULT NULL,
  location_text TEXT DEFAULT NULL,
  sort_by TEXT DEFAULT 'relevance',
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
  rank REAL
) AS $$
DECLARE
  search_query TEXT;
  order_clause TEXT;
BEGIN
  search_query := plainto_tsquery('portuguese', query_text);

  CASE sort_by
    WHEN 'recent' THEN order_clause := 'p.published_at DESC';
    WHEN 'popular' THEN order_clause := '(p.like_count + p.comment_count * 2 + p.view_count / 100) DESC, p.published_at DESC';
    WHEN 'most_liked' THEN order_clause := 'p.like_count DESC, p.published_at DESC';
    WHEN 'most_commented' THEN order_clause := 'p.comment_count DESC, p.published_at DESC';
    WHEN 'most_viewed' THEN order_clause := 'p.view_count DESC, p.published_at DESC';
    ELSE order_clause := 'ts_rank_cd(p.search_vector, search_query) DESC, p.published_at DESC';
  END CASE;

  RETURN QUERY EXECUTE format(
    'SELECT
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
      ts_rank_cd(p.search_vector, %L) AS rank
    FROM posts p
    JOIN profiles pr ON pr.id = p.author_id
    LEFT JOIN categories c ON c.id = p.category_id
    WHERE p.status = ''published''
      AND p.visibility = ''public''
      AND p.moderation_status = ''approved''
      AND pr.is_active = TRUE
      AND p.search_vector @@ %L
      %s
      %s
      %s
      %s
    ORDER BY %s
    LIMIT %s OFFSET %s',
    search_query,
    search_query,
    CASE WHEN category_slug IS NOT NULL THEN format('AND c.slug = %L', category_slug) ELSE '' END,
    CASE WHEN author_username IS NOT NULL THEN format('AND pr.username = %L', author_username) ELSE '' END,
    CASE WHEN tag_name IS NOT NULL THEN format('AND EXISTS (SELECT 1 FROM post_tags pt JOIN tags t ON t.id = pt.tag_id WHERE pt.post_id = p.id AND t.name = %L)', tag_name) ELSE '' END,
    CASE WHEN location_text IS NOT NULL THEN format('AND p.location ILIKE %L', '%' || location_text || '%') ELSE '' END,
    order_clause,
    limit_count,
    offset_count
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, username, display_name, email_public)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', 'user_' || substr(NEW.id::text, 1, 8)),
    NEW.raw_user_meta_data->>'display_name',
    NEW.email
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

CREATE OR REPLACE FUNCTION handle_post_insert()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.slug IS NULL OR NEW.slug = '' THEN
    NEW.slug := generate_slug(NEW.title);
  END IF;

  IF NEW.published_at IS NULL AND NEW.status = 'published' THEN
    NEW.published_at := NOW();
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_post_insert
  BEFORE INSERT ON posts
  FOR EACH ROW EXECUTE FUNCTION handle_post_insert();

CREATE OR REPLACE FUNCTION update_category_post_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE categories SET post_count = post_count + 1 WHERE id = NEW.category_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE categories SET post_count = GREATEST(post_count - 1, 0) WHERE id = OLD.category_id;
  ELSIF TG_OP = 'UPDATE' AND OLD.category_id IS DISTINCT FROM NEW.category_id THEN
    UPDATE categories SET post_count = GREATEST(post_count - 1, 0) WHERE id = OLD.category_id;
    UPDATE categories SET post_count = post_count + 1 WHERE id = NEW.category_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_post_category_change
  AFTER INSERT OR UPDATE OR DELETE ON posts
  FOR EACH ROW EXECUTE FUNCTION update_category_post_count();

CREATE OR REPLACE FUNCTION update_tag_usage_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE tags SET usage_count = usage_count + 1 WHERE id = NEW.tag_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE tags SET usage_count = GREATEST(usage_count - 1, 0) WHERE id = OLD.tag_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_post_tag_change
  AFTER INSERT OR DELETE ON post_tags
  FOR EACH ROW EXECUTE FUNCTION update_tag_usage_count();

CREATE OR REPLACE FUNCTION create_like_notification()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO notifications (user_id, actor_id, type, title, message, data)
    SELECT
      p.author_id,
      NEW.user_id,
      'like',
      'Nova curtida',
      format('%s curtiu sua publicação "%s"', pr.display_name, p.title),
      jsonb_build_object('post_id', p.id, 'post_slug', p.slug)
    FROM posts p
    JOIN profiles pr ON pr.id = NEW.user_id
    WHERE p.id = NEW.post_id
    AND p.author_id != NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_like_created
  AFTER INSERT ON likes
  FOR EACH ROW EXECUTE FUNCTION create_like_notification();

CREATE OR REPLACE FUNCTION create_comment_notification()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.parent_id IS NULL THEN
      INSERT INTO notifications (user_id, actor_id, type, title, message, data)
      SELECT
        p.author_id,
        NEW.author_id,
        'comment',
        'Novo comentário',
        format('%s comentou na sua publicação "%s"', pr.display_name, p.title),
        jsonb_build_object('post_id', p.id, 'post_slug', p.slug, 'comment_id', NEW.id)
      FROM posts p
      JOIN profiles pr ON pr.id = NEW.author_id
      WHERE p.id = NEW.post_id
      AND p.author_id != NEW.author_id;
    ELSE
      INSERT INTO notifications (user_id, actor_id, type, title, message, data)
      SELECT
        c.author_id,
        NEW.author_id,
        'reply',
        'Nova resposta',
        format('%s respondeu ao seu comentário', pr.display_name),
        jsonb_build_object('post_id', p.id, 'post_slug', p.slug, 'comment_id', NEW.id, 'parent_comment_id', NEW.parent_id)
      FROM comments c
      JOIN posts p ON p.id = c.post_id
      JOIN profiles pr ON pr.id = NEW.author_id
      WHERE c.id = NEW.parent_id
      AND c.author_id != NEW.author_id;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_comment_created
  AFTER INSERT ON comments
  FOR EACH ROW EXECUTE FUNCTION create_comment_notification();

CREATE OR REPLACE FUNCTION create_follow_notification()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO notifications (user_id, actor_id, type, title, message, data)
    SELECT
      NEW.following_id,
      NEW.follower_id,
      'follow',
      'Novo seguidor',
      format('%s começou a te seguir', pr.display_name),
      jsonb_build_object('follower_id', NEW.follower_id)
    FROM profiles pr
    WHERE pr.id = NEW.follower_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_follow_created
  AFTER INSERT ON follows
  FOR EACH ROW EXECUTE FUNCTION create_follow_notification();

CREATE OR REPLACE FUNCTION update_post_search_vector()
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector :=
    setweight(to_tsvector('portuguese', COALESCE(NEW.title, '')), 'A') ||
    setweight(to_tsvector('portuguese', COALESCE(NEW.description, '')), 'B') ||
    setweight(to_tsvector('portuguese', COALESCE(NEW.content, '')), 'C');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

ALTER TABLE posts ADD COLUMN IF NOT EXISTS search_vector TSVECTOR;

CREATE TRIGGER update_post_search_vector_trigger
  BEFORE INSERT OR UPDATE ON posts
  FOR EACH ROW EXECUTE FUNCTION update_post_search_vector();

CREATE INDEX IF NOT EXISTS idx_posts_search_vector ON posts USING GIN (search_vector);

-- ============================================
-- INITIAL DATA
-- ============================================

INSERT INTO categories (name, slug, description, icon, color, sort_order) VALUES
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

INSERT INTO site_settings (key, value, description, is_public) VALUES
  ('site_name', '"DivulgaTudo Brasil"', 'Nome do site', TRUE),
  ('site_slogan', '"Seu trabalho merece ser visto pelo mundo"', 'Slogan do site', TRUE),
  ('site_description', '"Plataforma gratuita para divulgar seus projetos, produtos, serviços e conteúdos"', 'Descrição do site', TRUE),
  ('max_upload_size_mb', '50', 'Tamanho máximo de upload em MB', TRUE),
  ('max_images_per_post', '10', 'Máximo de imagens por publicação', TRUE),
  ('max_videos_per_post', '1', 'Máximo de vídeos por publicação', TRUE),
  ('max_file_size_mb', '100', 'Tamanho máximo de arquivo em MB', TRUE),
  ('allowed_image_types', '["image/jpeg", "image/png", "image/webp", "image/gif"]', 'Tipos de imagem permitidos', TRUE),
  ('allowed_video_types', '["video/mp4", "video/webm"]', 'Tipos de vídeo permitidos', TRUE),
  ('posts_per_page', '20', 'Publicações por página no feed', TRUE),
  ('enable_registration', 'true', 'Permitir cadastro de novos usuários', TRUE),
  ('require_email_verification', 'true', 'Exigir verificação de e-mail', TRUE),
  ('moderation_enabled', 'true', 'Moderação ativada', TRUE),
  ('ads_enabled', 'false', 'Anúncios ativados', TRUE),
  ('maintenance_mode', 'false', 'Modo de manutenção', FALSE)
ON CONFLICT (key) DO NOTHING;

-- ============================================
-- GRANT PERMISSIONS
-- ============================================

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;

-- ============================================
-- STORAGE BUCKETS (Execute no painel do Supabase > Storage)
-- ============================================
-- Crie os seguintes buckets manualmente:
-- 1. avatars (público) - Para avatars de usuários
-- 2. covers (público) - Para capas de perfil
-- 3. post-images (público) - Para imagens de publicações
-- 4. post-videos (público) - Para uploads de vídeo
-- 5. thumbnails (público) - Para thumbnails de vídeo

-- Políticas sugeridas para buckets públicos:
-- CREATE POLICY "Public read access" ON storage.objects FOR SELECT USING (bucket_id = 'bucket-name');
-- CREATE POLICY "Authenticated users can upload" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'bucket-name' AND auth.role() = 'authenticated');
-- CREATE POLICY "Users can update own files" ON storage.objects FOR UPDATE USING (auth.uid() = owner);
-- CREATE POLICY "Users can delete own files" ON storage.objects FOR DELETE USING (auth.uid() = owner);

-- ============================================
-- AUTENTICAÇÃO (Configure no painel do Supabase > Authentication)
-- ============================================
-- Providers recomendados: Email, Google, GitHub
-- Site URL: https://seu-dominio.com
-- Redirect URLs: https://seu-dominio.com/auth/callback
-- Confirm email: Habilitado
-- Email templates: Personalizar conforme necessário