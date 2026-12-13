# DivulgaTudo Brasil - Permission Matrix

Generated from frontend audit of all `src/**/*.tsx` files.

## Authentication (Supabase Auth)

| Operation | Frontend Usage | Role Required |
|-----------|---------------|---------------|
| `signInWithPassword` | Login.tsx | anon |
| `signUp` | Register.tsx | anon |
| `getUser` | Multiple pages (auth check) | anon/authenticated |
| `admin.deleteUser` | AdminUsers.tsx | service_role (admin API) |

---

## Database Tables

### profiles

| Operation | Columns | Frontend Usage | Role Required |
|-----------|---------|---------------|---------------|
| SELECT | id, username, display_name, bio, avatar_url, cover_url, location, website, email_public, social_links, is_verified, is_admin, is_active, banned_at, ban_reason, created_at, updated_at, last_active_at, followers_count, following_count, posts_count | Profile.tsx, PostDetail.tsx, Feed.tsx, Search.tsx, Category.tsx, Dashboard.tsx, AdminDashboard.tsx, AdminUsers.tsx, AdminPosts.tsx | authenticated (own), admin (all) |
| INSERT | Handled by `handle_new_user` trigger | - | trigger (SECURITY DEFINER) |
| UPDATE | display_name, bio, username, location, website, email_public, social_links, avatar_url, cover_url | EditProfile.tsx | authenticated (own) |
| UPDATE | is_banned | AdminUsers.tsx | admin |
| DELETE | - | None (handled by auth.admin.deleteUser) | - |

**Column-level permissions needed:**
- `authenticated`: UPDATE on (display_name, bio, username, location, website, email_public, social_links, avatar_url, cover_url)
- `admin`: UPDATE on (is_banned, is_admin, is_active, banned_at, ban_reason)
- All roles: REVOKE UPDATE on (id, created_at, updated_at, last_active_at, followers_count, following_count, posts_count, is_verified)

---

### categories

| Operation | Columns | Frontend Usage | Role Required |
|-----------|---------|---------------|---------------|
| SELECT | id, name, slug, description, icon, color, parent_id, sort_order, is_active, post_count, created_at, updated_at | Feed.tsx, Search.tsx, Category.tsx, CreatePost.tsx, AdminCategories.tsx, AdminDashboard.tsx | anon (active only), authenticated, admin |
| INSERT | name, slug, description, icon, color, parent_id, is_active, sort_order | AdminCategories.tsx | admin |
| UPDATE | name, slug, description, icon, color, parent_id, is_active, sort_order | AdminCategories.tsx | admin |
| DELETE | - | AdminCategories.tsx | admin |

**Column-level permissions needed:**
- `anon`: SELECT on active categories only (via RLS policy)
- `authenticated`: SELECT on all
- `admin`: INSERT, UPDATE, DELETE on all columns except (id, created_at, updated_at, post_count)

---

### tags

| Operation | Columns | Frontend Usage | Role Required |
|-----------|---------|---------------|---------------|
| SELECT | id, name, slug, description, usage_count, is_featured, created_at | Search.tsx, CreatePost.tsx, PostDetail.tsx | anon, authenticated |
| INSERT/UPSERT | name, slug, description | CreatePost.tsx (tagsService.getOrCreate) | authenticated |
| DELETE | - | None | - |

**Column-level permissions needed:**
- `authenticated`: INSERT, SELECT
- All roles: REVOKE UPDATE on (id, created_at, usage_count, is_featured)

---

### posts

| Operation | Columns | Frontend Usage | Role Required |
|-----------|---------|---------------|---------------|
| SELECT | All columns + author, category, tags, media, links | Feed.tsx, Search.tsx, Category.tsx, PostDetail.tsx, Dashboard.tsx, AdminDashboard.tsx, AdminPosts.tsx | anon (published only), authenticated (own + published), admin (all) |
| INSERT | author_id, category_id, title, slug, description, content, status, visibility, featured_image_url, featured_image_alt, video_url, video_type, video_id, location, latitude, longitude, cta_text, cta_url | CreatePost.tsx, Dashboard.tsx | authenticated |
| UPDATE | title, description, status, visibility, is_featured, content, category_id, featured_image_url, featured_image_alt, video_url, video_type, video_id, location, latitude, longitude, cta_text, cta_url | Dashboard.tsx (title, description), AdminPosts.tsx (status, is_featured) | authenticated (own drafts), admin (all) |
| DELETE | - | Dashboard.tsx (own), AdminPosts.tsx (any) | authenticated (own), admin (all) |

**Column-level permissions needed:**
- `authenticated`: INSERT on all except (id, author_id, slug, view_count, like_count, comment_count, share_count, click_count, is_featured, is_sponsored, sponsored_until, moderation_status, moderation_notes, published_at, created_at, updated_at)
- `authenticated`: UPDATE on (title, description, content, category_id, status, visibility, featured_image_url, featured_image_alt, video_url, video_type, video_id, location, latitude, longitude, cta_text, cta_url) WHERE author_id = auth.uid() AND status IN ('draft', 'published')
- `admin`: UPDATE on (status, is_featured, moderation_status, moderation_notes)
- All roles: REVOKE UPDATE on (id, author_id, slug, view_count, like_count, comment_count, share_count, click_count, is_sponsored, sponsored_until, published_at, created_at, updated_at)
- `admin`: DELETE on all

---

### comments

| Operation | Columns | Frontend Usage | Role Required |
|-----------|---------|---------------|---------------|
| SELECT | All columns + author, replies | PostDetail.tsx, Profile.tsx, AdminDashboard.tsx | anon (approved only), authenticated, admin |
| INSERT | post_id, author_id, parent_id, content | PostDetail.tsx | authenticated |
| UPDATE | - | None | - |
| DELETE | - | None (admin via reports) | admin |

**Column-level permissions needed:**
- `authenticated`: INSERT on (post_id, parent_id, content) - author_id set by trigger
- All roles: REVOKE UPDATE on (id, author_id, post_id, parent_id, like_count, is_edited, is_deleted, moderation_status, created_at, updated_at)
- `admin`: DELETE on all

---

### likes

| Operation | Columns | Frontend Usage | Role Required |
|-----------|---------|---------------|---------------|
| SELECT | user_id, post_id, created_at | PostDetail.tsx (hasLiked), Profile.tsx (getUserLikes) | authenticated (own), admin |
| INSERT | user_id, post_id | PostDetail.tsx (like) | authenticated |
| DELETE | user_id, post_id | PostDetail.tsx (unlike) | authenticated (own) |
| UPDATE | - | None | - |

**Column-level permissions needed:**
- `authenticated`: INSERT, DELETE on own likes
- All roles: REVOKE UPDATE on all columns

---

### favorites

| Operation | Columns | Frontend Usage | Role Required |
|-----------|---------|---------------|---------------|
| SELECT | user_id, post_id, collection_name, created_at | PostDetail.tsx (hasFavorited) | authenticated (own), admin |
| INSERT | user_id, post_id, collection_name | PostDetail.tsx (add) | authenticated |
| DELETE | user_id, post_id | PostDetail.tsx (remove) | authenticated (own) |
| UPDATE | - | None | - |

**Column-level permissions needed:**
- `authenticated`: INSERT, DELETE on own favorites
- All roles: REVOKE UPDATE on all columns

---

### follows

| Operation | Columns | Frontend Usage | Role Required |
|-----------|---------|---------------|---------------|
| SELECT | follower_id, following_id, created_at | Profile.tsx (followers/following), AdminUsers.tsx | authenticated (own), admin |
| INSERT | follower_id, following_id | PostDetail.tsx (follow), Profile.tsx (follow) | authenticated |
| DELETE | - | None | - |
| UPDATE | - | None | - |

**Column-level permissions needed:**
- `authenticated`: INSERT on (following_id) - follower_id set by trigger
- All roles: REVOKE UPDATE on all columns

---

### post_media

| Operation | Columns | Frontend Usage | Role Required |
|-----------|---------|---------------|---------------|
| SELECT | id, post_id, media_type, url, thumbnail_url, alt_text, width, height, file_size, mime_type, sort_order, created_at, bucket_id, object_path, thumbnail_bucket_id, thumbnail_object_path | PostDetail.tsx, CreatePost.tsx | anon (public posts), authenticated, admin |
| INSERT | post_id, media_type, url, thumbnail_url, alt_text, width, height, file_size, mime_type, sort_order, bucket_id, object_path, thumbnail_bucket_id, thumbnail_object_path | CreatePost.tsx (via supabase.from insert) | authenticated (own posts) |
| UPDATE | - | None (blocked by trigger) | - |
| DELETE | - | None | - |

**Column-level permissions needed:**
- `authenticated`: INSERT on all except (id, created_at)
- All roles: REVOKE UPDATE on all columns (enforced by trigger)
- `admin`: DELETE on all

---

### post_links

| Operation | Columns | Frontend Usage | Role Required |
|-----------|---------|---------------|---------------|
| SELECT | All columns | PostDetail.tsx, CreatePost.tsx | anon (public posts), authenticated, admin |
| INSERT | post_id, platform, url, title, description, thumbnail_url, embed_html | CreatePost.tsx (postLinksService.create) | authenticated (own posts) |
| UPDATE | click_count (via RPC increment_click) | PostDetail.tsx (incrementClick) | authenticated (via RPC) |
| DELETE | - | None | - |

**Column-level permissions needed:**
- `authenticated`: INSERT on (post_id, platform, url, title, description, thumbnail_url, embed_html)
- All roles: REVOKE UPDATE on (id, post_id, click_count, sort_order, created_at)
- `admin`: UPDATE, DELETE on all

---

### post_tags

| Operation | Columns | Frontend Usage | Role Required |
|-----------|---------|---------------|---------------|
| SELECT | post_id, tag_id | PostDetail.tsx, CreatePost.tsx | anon, authenticated |
| INSERT | post_id, tag_id | CreatePost.tsx | authenticated (own posts) |
| DELETE | - | None | - |
| UPDATE | - | None | - |

**Column-level permissions needed:**
- `authenticated`: INSERT on (post_id, tag_id)
- All roles: REVOKE UPDATE on all columns

---

### reports

| Operation | Columns | Frontend Usage | Role Required |
|-----------|---------|---------------|---------------|
| SELECT | All columns + reporter, reported_user, reported_post, reported_comment | AdminDashboard.tsx, AdminReports.tsx | admin |
| INSERT | reporter_id, reported_type, reported_id, reason, description | PostDetail.tsx (handleReport) | authenticated |
| UPDATE | status, resolved_at, moderator_id, moderation_notes | AdminDashboard.tsx, AdminReports.tsx | admin |
| DELETE | - | AdminDashboard.tsx, AdminReports.tsx | admin |

**Column-level permissions needed:**
- `authenticated`: INSERT on (reported_type, reported_id, reason, description) - reporter_id set by trigger
- `admin`: UPDATE on (status, resolved_at, moderation_notes)
- All roles: REVOKE UPDATE on (id, reporter_id, reported_type, reported_id, reason, description, created_at, moderator_id)
- `admin`: DELETE on all

---

### shares

| Operation | Columns | Frontend Usage | Role Required |
|-----------|---------|---------------|---------------|
| SELECT | - | None | - |
| INSERT | post_id, session_id | PostDetail.tsx (handleShare) | authenticated/anon |
| UPDATE | - | None | - |
| DELETE | - | None | - |

**Column-level permissions needed:**
- `anon`, `authenticated`: INSERT on (post_id, session_id)

---

### views

| Operation | Columns | Frontend Usage | Role Required |
|-----------|---------|---------------|---------------|
| SELECT | count | Profile.tsx (loadStats) | authenticated (own posts), admin |
| INSERT | Handled by trigger/RPC | PostDetail.tsx (incrementView) | authenticated/anon (via RPC) |
| UPDATE | - | None | - |
| DELETE | - | None | - |

**Column-level permissions needed:**
- `authenticated`: SELECT on own post views
- All roles: REVOKE UPDATE on all columns

---

### link_clicks

| Operation | Columns | Frontend Usage | Role Required |
|-----------|---------|---------------|---------------|
| SELECT | - | None | - |
| INSERT | Handled by RPC | PostDetail.tsx (postLinksService.incrementClick) | authenticated/anon (via RPC) |
| UPDATE | - | None | - |
| DELETE | - | None | - |

---

### site_settings

| Operation | Columns | Frontend Usage | Role Required |
|-----------|---------|---------------|---------------|
| SELECT | id, key, value, description, is_public, created_at, updated_at | AdminSettings.tsx | admin (all), anon/authenticated (is_public only) |
| UPDATE | value | AdminSettings.tsx | admin |
| INSERT | - | None | - |
| DELETE | - | None | - |

**Column-level permissions needed:**
- `anon`, `authenticated`: SELECT on (key, value, description) WHERE is_public = true
- `admin`: SELECT, UPDATE on all columns except (id, created_at, updated_at)

---

### user_roles

| Operation | Columns | Frontend Usage | Role Required |
|-----------|---------|---------------|---------------|
| SELECT | user_id, role, is_admin, granted_by, granted_at, expires_at | AdminUsers.tsx, AdminDashboard.tsx | admin |
| UPSERT | user_id, role, is_admin | AdminUsers.tsx | admin |
| UPDATE | - | None | - |
| DELETE | - | None | - |

**Column-level permissions needed:**
- `admin`: SELECT, INSERT, UPDATE on all columns except (id, granted_by, granted_at)

---

### featured_posts

| Operation | Columns | Frontend Usage | Role Required |
|-----------|---------|---------------|---------------|
| SELECT | - | None in frontend (maybe future) | admin |
| INSERT | - | None | admin |
| UPDATE | - | None | admin |
| DELETE | - | None | admin |

---

### advertisements

| Operation | Columns | Frontend Usage | Role Required |
|-----------|---------|---------------|---------------|
| SELECT | - | None in frontend (maybe future) | admin |
| INSERT | - | None | admin |
| UPDATE | - | None | admin |
| DELETE | - | None | admin |

---

### moderation_logs

| Operation | Columns | Frontend Usage | Role Required |
|-----------|---------|---------------|---------------|
| SELECT | - | None in frontend (maybe future) | admin |
| INSERT | Handled by trigger | - | trigger |
| UPDATE | - | None | - |
| DELETE | - | None | - |

---

## Storage Buckets

| Bucket | Purpose | Frontend Usage | Access Pattern |
|--------|---------|---------------|----------------|
| `post-images` | Post featured images, additional images | CreatePost.tsx, EditProfile.tsx (postMediaService.uploadImage) | Private - signed URLs only |
| `post-videos` | Post video uploads | CreatePost.tsx (postMediaService.uploadVideo) | Private - signed URLs only |
| `thumbnails` | Image/video thumbnails | CreatePost.tsx, EditProfile.tsx | Private - signed URLs only |
| `post-private` | Private post media (unlisted, followers-only, private posts) | CreatePost.tsx | Private - signed URLs only |
| `avatars` | User profile avatars | EditProfile.tsx | Private - signed URLs only |
| `covers` | User profile cover images | EditProfile.tsx | Private - signed URLs only |

**Storage Policies:**
- All buckets: PRIVATE (not public)
- `authenticated`: INSERT on own folder (`user_id/*`)
- `authenticated`: SELECT on own files
- `admin`: SELECT, INSERT, UPDATE, DELETE on all
- Public access: NONE (all access via signed URLs created by RPCs)

---

## RPC Functions (called from frontend)

| Function | Frontend Usage | Called By | Role Required |
|----------|---------------|-----------|---------------|
| `get_user_feed` | Feed.tsx (postsService.getFeed) | postsService.getFeed | authenticated |
| `search_posts` | Search.tsx (postsService.search) | postsService.search | authenticated |
| `increment_view` | PostDetail.tsx (postsService.incrementView) | postsService.incrementView | authenticated/anon |
| `increment_click` | PostDetail.tsx (postLinksService.incrementClick) | postLinksService.incrementClick | authenticated/anon |
| `is_admin` | Used in RLS policies | Multiple | authenticated |
| `create_first_admin` | Admin setup | SUPABASE_CRIAR_ADMIN.sql | postgres (superuser) |
| `get_signed_url` | For private bucket access | Storage RPC wrapper | authenticated |
| `get_public_url` | Not used (buckets are private) | - | - |

---

## Summary: Required Grants by Role

### anon
```sql
-- Tables
GRANT SELECT ON categories, tags, posts, comments, post_media, post_links, post_tags, shares, views, link_clicks TO anon;
GRANT INSERT ON shares, views, link_clicks TO anon;

-- Column REVOKEs (defense in depth)
REVOKE UPDATE ON categories, tags, posts, comments, post_media, post_links, post_tags, shares, views, link_clicks, site_settings, user_roles FROM anon;

-- Storage
-- NO direct storage access (all via signed URLs)
```

### authenticated
```sql
-- Tables
GRANT SELECT ON profiles, categories, tags, posts, comments, likes, favorites, follows, post_media, post_links, post_tags, reports, shares, views, link_clicks TO authenticated;
GRANT INSERT ON profiles (handled by trigger), posts, comments, likes, favorites, follows, post_media, post_links, post_tags, reports, shares, views, link_clicks TO authenticated;
GRANT UPDATE ON profiles (display_name, bio, username, location, website, email_public, social_links, avatar_url, cover_url) TO authenticated;
GRANT UPDATE ON posts (title, description, content, category_id, status, visibility, featured_image_url, featured_image_alt, video_url, video_type, video_id, location, latitude, longitude, cta_text, cta_url) TO authenticated;
GRANT DELETE ON likes, favorites, posts (own) TO authenticated;

-- Column REVOKEs (defense in depth)
REVOKE UPDATE ON profiles (id, created_at, updated_at, last_active_at, followers_count, following_count, posts_count, is_verified, is_admin, is_active, banned_at, ban_reason) FROM authenticated;
REVOKE UPDATE ON posts (id, author_id, slug, view_count, like_count, comment_count, share_count, click_count, is_featured, is_sponsored, sponsored_until, moderation_status, moderation_notes, published_at, created_at, updated_at) FROM authenticated;
REVOKE UPDATE ON comments (id, author_id, post_id, parent_id, like_count, is_edited, is_deleted, moderation_status, created_at, updated_at) FROM authenticated;
REVOKE UPDATE ON likes, favorites, follows, post_media, post_links (id, post_id, click_count, sort_order, created_at), post_tags, reports (id, reporter_id, reported_type, reported_id, reason, description, created_at, moderator_id), shares, views, link_clicks FROM authenticated;

-- RPCs
GRANT EXECUTE ON FUNCTION get_user_feed, search_posts, increment_view, increment_click, is_admin, get_signed_url TO authenticated;

-- Storage
-- INSERT on own folder via policies
-- SELECT on own files via policies
-- All access via signed URLs (RPC)
```

### admin
```sql
-- Tables
GRANT ALL ON profiles, categories, tags, posts, comments, likes, favorites, follows, post_media, post_links, post_tags, reports, shares, views, link_clicks, site_settings, user_roles, featured_posts, advertisements, moderation_logs TO admin;

-- Column REVOKEs (defense in depth)
REVOKE UPDATE ON profiles (id, created_at, updated_at) FROM admin;
REVOKE UPDATE ON posts (id, author_id, slug, created_at) FROM admin;
-- Counters still protected by triggers even for admin

-- RPCs
GRANT EXECUTE ON FUNCTION get_user_feed, search_posts, increment_view, increment_click, is_admin, create_first_admin, get_signed_url TO admin;

-- Storage
GRANT ALL ON storage.objects TO admin; -- via policies
```

### postgres (superuser)
```sql
-- Full access for create_first_admin and maintenance
-- Only used by superuser for initial setup
```

---

## RLS Policy Summary

| Table | Policies Needed |
|-------|-----------------|
| profiles | SELECT own + public, UPDATE own (allowed cols), INSERT by trigger |
| categories | SELECT active (anon), SELECT all (auth), CRUD (admin) |
| tags | SELECT all, INSERT/UPSERT (auth) |
| posts | SELECT published (anon), SELECT own + published (auth), SELECT all (admin), INSERT own (auth), UPDATE own drafts (auth), UPDATE status/featured (admin), DELETE own (auth), DELETE all (admin) |
| comments | SELECT approved (anon), SELECT all (auth/admin), INSERT (auth), DELETE (admin) |
| likes | SELECT own (auth), INSERT own (auth), DELETE own (auth) |
| favorites | SELECT own (auth), INSERT own (auth), DELETE own (auth) |
| follows | SELECT own (auth), INSERT (auth) |
| post_media | SELECT via post access, INSERT own posts (auth) |
| post_links | SELECT via post access, INSERT own posts (auth), UPDATE click_count via RPC |
| post_tags | SELECT via post access, INSERT own posts (auth) |
| reports | SELECT (admin), INSERT (auth), UPDATE/DELETE (admin) |
| shares | INSERT (anon/auth) |
| views | SELECT own posts (auth), INSERT via RPC |
| link_clicks | INSERT via RPC |
| site_settings | SELECT public (anon/auth), SELECT/UPDATE all (admin) |
| user_roles | SELECT/INSERT/UPDATE (admin) |
| featured_posts | ALL (admin) |
| advertisements | ALL (admin) |
| moderation_logs | SELECT/INSERT (admin) |

---

## Storage Policies (All Buckets Private)

| Bucket | Policies |
|--------|----------|
| post-images | INSERT own folder, SELECT own, admin all |
| post-videos | INSERT own folder, SELECT own, admin all |
| thumbnails | INSERT own folder, SELECT own, admin all |
| post-private | INSERT own folder, SELECT own, admin all |
| avatars | INSERT own folder, SELECT own, admin all |
| covers | INSERT own folder, SELECT own, admin all |

**Note:** No public access policies. All file access via `get_signed_url` RPC.