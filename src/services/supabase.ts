// DivulgaTudo Brasil - Supabase Service Layer
import { createClient } from '@supabase/supabase-js';
import type {
  Profile,
  Category,
  Tag,
  Post,
  PostMedia,
  PostLink,
  Like,
  Comment,
  Follow,
  Favorite,
  Notification,
  Report,
  SearchFilters,
  FeedFilters,
  YouTubeVideoInfo,
  PaginatedResponse,
  ApiResponse
} from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'public-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

// ============================================
// PROFILES SERVICE
// ============================================
export const profilesService = {
  async getById(id: string): Promise<ApiResponse<Profile>> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single();
    return { data: data as Profile | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async getByUsername(username: string): Promise<ApiResponse<Profile>> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('username', username)
      .eq('is_active', true)
      .single();
    return { data: data as Profile | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async update(id: string, updates: Partial<Profile>): Promise<ApiResponse<Profile>> {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    return { data: data as Profile | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async search(query: string, limit = 10): Promise<ApiResponse<Profile[]>> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .ilike('username', `%${query}%`)
      .eq('is_active', true)
      .limit(limit);
    return { data: data as Profile[] | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async getFollowers(userId: string, page = 1, perPage = 20): Promise<ApiResponse<Follow[]>> {
    const { data, error, count: _count } = await supabase
      .from('follows')
      .select('*, follower:profiles!follows_follower_id_fkey(*)', { count: 'exact' })
      .eq('following_id', userId)
      .range((page - 1) * perPage, page * perPage - 1)
      .order('created_at', { ascending: false });
    return { data: data as Follow[] | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async getFollowing(userId: string, page = 1, perPage = 20): Promise<ApiResponse<Follow[]>> {
    const { data, error, count: _count } = await supabase
      .from('follows')
      .select('*, following:profiles!follows_following_id_fkey(*)', { count: 'exact' })
      .eq('follower_id', userId)
      .range((page - 1) * perPage, page * perPage - 1)
      .order('created_at', { ascending: false });
    return { data: data as Follow[] | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const { data } = await supabase
      .from('follows')
      .select('id')
      .eq('follower_id', followerId)
      .eq('following_id', followingId)
      .single();
    return !!data;
  },

  async follow(followerId: string, followingId: string): Promise<ApiResponse<Follow>> {
    const { data, error } = await supabase
      .from('follows')
      .insert({ follower_id: followerId, following_id: followingId })
      .select()
      .single();
    return { data: data as Follow | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async unfollow(followerId: string, followingId: string): Promise<ApiResponse<void>> {
    const { error } = await supabase
      .from('follows')
      .delete()
      .eq('follower_id', followerId)
      .eq('following_id', followingId);
    return { data: null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async uploadAvatar(userId: string, file: File): Promise<ApiResponse<string>> {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/avatar.${fileExt}`;
    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(fileName, file, { upsert: true });
    if (uploadError) return { data: null, error: { message: uploadError.message, code: 'STORAGE_ERROR', details: uploadError } };
    const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
    return { data: data.publicUrl, error: null };
  },

  async uploadCover(userId: string, file: File): Promise<ApiResponse<string>> {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/cover.${fileExt}`;
    const { error: uploadError } = await supabase.storage
      .from('covers')
      .upload(fileName, file, { upsert: true });
    if (uploadError) return { data: null, error: { message: uploadError.message, code: 'STORAGE_ERROR', details: uploadError } };
    const { data } = supabase.storage.from('covers').getPublicUrl(fileName);
    return { data: data.publicUrl, error: null };
  },
};

// ============================================
// CATEGORIES SERVICE
// ============================================
export const categoriesService = {
  async getAll(): Promise<ApiResponse<Category[]>> {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('sort_order');
    return { data: data as Category[] | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async getBySlug(slug: string): Promise<ApiResponse<Category>> {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('slug', slug)
      .eq('is_active', true)
      .single();
    return { data: data as Category | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async getTree(): Promise<ApiResponse<Category[]>> {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('sort_order');
    return { data: data as Category[] | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },
};

// ============================================
// TAGS SERVICE
// ============================================
export const tagsService = {
  async getPopular(limit = 20): Promise<ApiResponse<Tag[]>> {
    const { data, error } = await supabase
      .from('tags')
      .select('*')
      .order('usage_count', { ascending: false })
      .limit(limit);
    return { data: data as Tag[] | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async search(query: string, limit = 10): Promise<ApiResponse<Tag[]>> {
    const { data, error } = await supabase
      .from('tags')
      .select('*')
      .ilike('name', `%${query}%`)
      .order('usage_count', { ascending: false })
      .limit(limit);
    return { data: data as Tag[] | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async getOrCreate(names: string[]): Promise<Tag[]> {
    const tags: Tag[] = [];
    for (const name of names) {
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      let { data: tag } = await supabase
        .from('tags')
        .select('*')
        .eq('slug', slug)
        .single();

      if (!tag) {
        const { data: newTag } = await supabase
          .from('tags')
          .insert({ name, slug })
          .select()
          .single();
        tag = newTag;
      }
      if (tag) tags.push(tag as Tag);
    }
    return tags;
  },
};

// ============================================
// POSTS SERVICE
// ============================================
export const postsService = {
  async getById(id: string): Promise<ApiResponse<Post>> {
    const { data, error } = await supabase
      .from('posts')
      .select(`
        *,
        author:profiles!posts_author_id_fkey(*),
        category:categories(*),
        tags:post_tags(tag:tags(*)),
        media:post_media(*),
        links:post_links(*)
      `)
      .eq('id', id)
      .single();
    return { data: data as Post | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async getBySlug(slug: string): Promise<ApiResponse<Post>> {
    const { data, error } = await supabase
      .from('posts')
      .select(`
        *,
        author:profiles!posts_author_id_fkey(*),
        category:categories(*),
        tags:post_tags(tag:tags(*)),
        media:post_media(*),
        links:post_links(*)
      `)
      .eq('slug', slug)
      .eq('status', 'published')
      .eq('visibility', 'public')
      .eq('moderation_status', 'approved')
      .single();
    return { data: data as Post | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async getFeed(filters: FeedFilters = {}, page = 1, perPage = 20): Promise<ApiResponse<PaginatedResponse<Post>>> {
    let query = supabase
      .from('posts')
      .select(`
        *,
        author:profiles!posts_author_id_fkey(*),
        category:categories(*),
        media:post_media(*),
        links:post_links(*)
      `, { count: 'exact' })
      .eq('status', 'published')
      .eq('visibility', 'public')
      .eq('moderation_status', 'approved');

    if (filters.category) {
      query = query.eq('category_id', filters.category);
    }

    // Apply sorting
    switch (filters.filter) {
      case 'recent':
        query = query.order('published_at', { ascending: false });
        break;
      case 'popular':
        query = query.order('like_count', { ascending: false });
        break;
      case 'trending':
        query = query.order('like_count + comment_count * 2 + view_count / 100', { ascending: false });
        break;
      case 'most_liked':
        query = query.order('like_count', { ascending: false });
        break;
      case 'most_commented':
        query = query.order('comment_count', { ascending: false });
        break;
      case 'videos':
        query = query.not('video_type', 'is', null).neq('video_type', 'none');
        break;
      case 'images':
        query = query.not('featured_image_url', 'is', null);
        break;
      default:
        query = query.order('published_at', { ascending: false });
    }

    const { data, error, count } = await query.range((page - 1) * perPage, page * perPage - 1);

    return {
      data: {
        data: data as Post[],
        total: count || 0,
        page,
        per_page: perPage,
        total_pages: Math.ceil((count || 0) / perPage),
        has_more: (page * perPage) < (count || 0),
      },
      error: error ? { message: error.message, code: error.code, details: error } : null,
    };
  },

  async search(filters: SearchFilters): Promise<ApiResponse<PaginatedResponse<Post>>> {
    const page = filters.page || 1;
    const perPage = filters.per_page || 20;

    // Use the search function
    const { data, error } = await supabase.rpc('search_posts', {
      query_text: filters.query || '',
      category_slug: filters.category || null,
      author_username: filters.author || null,
      tag_name: filters.tag || null,
      location_text: filters.location || null,
      sort_by: filters.sort_by || 'relevance',
      limit_count: perPage,
      offset_count: (page - 1) * perPage,
    });

    if (error) {
      return { data: null, error: { message: error.message, code: error.code, details: error } };
    }

    return {
      data: {
        data: data as Post[],
        total: data.length, // Note: This doesn't return total count
        page,
        per_page: perPage,
        total_pages: 1,
        has_more: data.length === perPage,
      },
      error: null,
    };
  },

  async create(post: Omit<Post, 'id' | 'created_at' | 'updated_at' | 'view_count' | 'like_count' | 'comment_count' | 'share_count' | 'click_count'>): Promise<ApiResponse<Post>> {
    const { data, error } = await supabase
      .from('posts')
      .insert(post)
      .select()
      .single();
    return { data: data as Post | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async update(id: string, updates: Partial<Post>): Promise<ApiResponse<Post>> {
    const { data, error } = await supabase
      .from('posts')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    return { data: data as Post | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async delete(id: string): Promise<ApiResponse<void>> {
    const { error } = await supabase
      .from('posts')
      .delete()
      .eq('id', id);
    return { data: null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async getUserPosts(userId: string, page = 1, perPage = 20): Promise<ApiResponse<PaginatedResponse<Post>>> {
    const { data, error, count } = await supabase
      .from('posts')
      .select(`
        *,
        author:profiles!posts_author_id_fkey(*),
        category:categories(*),
        media:post_media(*)
      `, { count: 'exact' })
      .eq('author_id', userId)
      .order('created_at', { ascending: false })
      .range((page - 1) * perPage, page * perPage - 1);

    return {
      data: {
        data: data as Post[],
        total: count || 0,
        page,
        per_page: perPage,
        total_pages: Math.ceil((count || 0) / perPage),
        has_more: (page * perPage) < (count || 0),
      },
      error: error ? { message: error.message, code: error.code, details: error } : null,
    };
  },

  async getFeatured(limit = 10): Promise<ApiResponse<Post[]>> {
    const { data, error } = await supabase
      .from('posts')
      .select(`
        *,
        author:profiles!posts_author_id_fkey(*),
        category:categories(*),
        media:post_media(*)
      `)
      .eq('status', 'published')
      .eq('visibility', 'public')
      .eq('moderation_status', 'approved')
      .eq('is_featured', true)
      .order('published_at', { ascending: false })
      .limit(limit);
    return { data: data as Post[] | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async incrementView(postId: string): Promise<void> {
    // Insert into views table - trigger will increment view_count automatically
    // This works because the views table has INSERT policy "System can insert views" WITH CHECK (TRUE)
    const { error } = await supabase
      .from('views')
      .insert({ post_id: postId, session_id: crypto.randomUUID() });
    if (error) {
      console.error('Error recording view:', error);
    }
  },

  async incrementClick(postId: string, linkId?: string): Promise<void> {
    // Insert into link_clicks table - trigger will increment click_count automatically
    // This works because the link_clicks table has INSERT policy "System can insert link clicks" WITH CHECK (TRUE)
    const { error } = await supabase
      .from('link_clicks')
      .insert({ post_id: postId, link_id: linkId, session_id: crypto.randomUUID() });
    if (error) {
      console.error('Error recording link click:', error);
    }
  },
};

// ============================================
// POST MEDIA SERVICE
// ============================================
export const postMediaService = {
  async uploadImage(file: File, postId: string): Promise<ApiResponse<PostMedia>> {
    const fileExt = file.name.split('.').pop();
    const fileName = `${postId}/${Date.now()}.${fileExt}`;
    const { error: uploadError } = await supabase.storage
      .from('post-images')
      .upload(fileName, file);
    if (uploadError) return { data: null, error: { message: uploadError.message, code: 'STORAGE_ERROR', details: uploadError } };

    const { data: publicUrlData } = supabase.storage.from('post-images').getPublicUrl(fileName);

    const { data, error } = await supabase
      .from('post_media')
      .insert({
        post_id: postId,
        media_type: 'image',
        url: publicUrlData.publicUrl,
        file_size: file.size,
        mime_type: file.type,
      })
      .select()
      .single();

    return { data: data as PostMedia | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async uploadVideo(file: File, postId: string): Promise<ApiResponse<PostMedia>> {
    const fileExt = file.name.split('.').pop();
    const fileName = `${postId}/${Date.now()}.${fileExt}`;
    const { error: uploadError } = await supabase.storage
      .from('post-videos')
      .upload(fileName, file);
    if (uploadError) return { data: null, error: { message: uploadError.message, code: 'STORAGE_ERROR', details: uploadError } };

    const { data: publicUrlData } = supabase.storage.from('post-videos').getPublicUrl(fileName);

    const { data, error } = await supabase
      .from('post_media')
      .insert({
        post_id: postId,
        media_type: 'video',
        url: publicUrlData.publicUrl,
        file_size: file.size,
        mime_type: file.type,
      })
      .select()
      .single();

    return { data: data as PostMedia | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async delete(mediaId: string): Promise<ApiResponse<void>> {
    const { data: media } = await supabase
      .from('post_media')
      .select('url')
      .eq('id', mediaId)
      .single();

    if (media) {
      // Extract path from URL and delete from storage
      const url = new URL(media.url);
      const pathParts = url.pathname.split('/');
      const bucket = pathParts[1];
      const filePath = pathParts.slice(2).join('/');

      await supabase.storage.from(bucket).remove([filePath]);
    }

    const { error } = await supabase
      .from('post_media')
      .delete()
      .eq('id', mediaId);
    return { data: null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },
};

// ============================================
// POST LINKS SERVICE
// ============================================
export const postLinksService = {
  async create(link: Omit<PostLink, 'id' | 'created_at' | 'click_count'>): Promise<ApiResponse<PostLink>> {
    const { data, error } = await supabase
      .from('post_links')
      .insert(link)
      .select()
      .single();
    return { data: data as PostLink | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async update(id: string, updates: Partial<PostLink>): Promise<ApiResponse<PostLink>> {
    const { data, error } = await supabase
      .from('post_links')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    return { data: data as PostLink | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async delete(id: string): Promise<ApiResponse<void>> {
    const { error } = await supabase
      .from('post_links')
      .delete()
      .eq('id', id);
    return { data: null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async incrementClick(linkId: string): Promise<void> {
    // Insert into link_clicks table - trigger will increment click_count automatically
    // The link_id is the primary key we're updating
    const { data: link } = await supabase
      .from('post_links')
      .select('post_id')
      .eq('id', linkId)
      .single();

    if (link) {
      const { error } = await supabase
        .from('link_clicks')
        .insert({ post_id: link.post_id, link_id: linkId, session_id: crypto.randomUUID() });
      if (error) {
        console.error('Error recording link click:', error);
      }
    }
  },
};

// ============================================
// LIKES SERVICE
// ============================================
export const likesService = {
  async getByPost(postId: string): Promise<ApiResponse<Like[]>> {
    const { data, error } = await supabase
      .from('likes')
      .select('*')
      .eq('post_id', postId);
    return { data: data as Like[] | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async hasLiked(userId: string, postId: string): Promise<boolean> {
    const { data } = await supabase
      .from('likes')
      .select('id')
      .eq('user_id', userId)
      .eq('post_id', postId)
      .single();
    return !!data;
  },

  async like(userId: string, postId: string): Promise<ApiResponse<Like>> {
    const { data, error } = await supabase
      .from('likes')
      .insert({ user_id: userId, post_id: postId })
      .select()
      .single();
    return { data: data as Like | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async unlike(userId: string, postId: string): Promise<ApiResponse<void>> {
    const { error } = await supabase
      .from('likes')
      .delete()
      .eq('user_id', userId)
      .eq('post_id', postId);
    return { data: null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async getUserLikes(userId: string, page = 1, perPage = 20): Promise<ApiResponse<Post[]>> {
    const { data, error } = await supabase
      .from('likes')
      .select(`
        post:posts(
          *,
          author:profiles!posts_author_id_fkey(*),
          category:categories(*),
          media:post_media(*)
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range((page - 1) * perPage, page * perPage - 1);

    const posts = (data?.map(item => item.post).filter(Boolean) as unknown as Post[]) || [];
    return { data: posts, error: error ? { message: error.message, code: error.code, details: error } : null };
  },
};

// ============================================
// COMMENTS SERVICE
// ============================================
export const commentsService = {
  async getByPost(postId: string, page = 1, perPage = 20): Promise<ApiResponse<Comment[]>> {
    const { data, error } = await supabase
      .from('comments')
      .select(`
        *,
        author:profiles!comments_author_id_fkey(*),
        replies:comments!comments_parent_id_fkey(
          *,
          author:profiles!comments_author_id_fkey(*)
        )
      `)
      .eq('post_id', postId)
      .is('parent_id', null)
      .eq('is_deleted', false)
      .eq('moderation_status', 'approved')
      .order('created_at', { ascending: true })
      .range((page - 1) * perPage, page * perPage - 1);

    return { data: data as Comment[] | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async create(comment: Omit<Comment, 'id' | 'created_at' | 'updated_at' | 'like_count' | 'is_edited' | 'is_deleted' | 'moderation_status'>): Promise<ApiResponse<Comment>> {
    const { data, error } = await supabase
      .from('comments')
      .insert(comment)
      .select()
      .single();
    return { data: data as Comment | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async update(id: string, content: string): Promise<ApiResponse<Comment>> {
    const { data, error } = await supabase
      .from('comments')
      .update({ content, is_edited: true })
      .eq('id', id)
      .select()
      .single();
    return { data: data as Comment | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async delete(id: string): Promise<ApiResponse<void>> {
    const { error } = await supabase
      .from('comments')
      .update({ is_deleted: true })
      .eq('id', id);
    return { data: null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },
};

// ============================================
// FAVORITES SERVICE
// ============================================
export const favoritesService = {
  async hasFavorited(userId: string, postId: string): Promise<boolean> {
    const { data } = await supabase
      .from('favorites')
      .select('id')
      .eq('user_id', userId)
      .eq('post_id', postId)
      .single();
    return !!data;
  },

  async add(userId: string, postId: string, collectionName = 'default'): Promise<ApiResponse<Favorite>> {
    const { data, error } = await supabase
      .from('favorites')
      .insert({ user_id: userId, post_id: postId, collection_name: collectionName })
      .select()
      .single();
    return { data: data as Favorite | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async remove(userId: string, postId: string): Promise<ApiResponse<void>> {
    const { error } = await supabase
      .from('favorites')
      .delete()
      .eq('user_id', userId)
      .eq('post_id', postId);
    return { data: null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async getUserFavorites(userId: string, page = 1, perPage = 20): Promise<ApiResponse<Post[]>> {
    const { data, error } = await supabase
      .from('favorites')
      .select(`
        post:posts(
          *,
          author:profiles!posts_author_id_fkey(*),
          category:categories(*),
          media:post_media(*)
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range((page - 1) * perPage, page * perPage - 1);

    const posts = (data?.map(item => item.post).filter(Boolean) as unknown as Post[]) || [];
    return { data: posts, error: error ? { message: error.message, code: error.code, details: error } : null };
  },
};

// ============================================
// NOTIFICATIONS SERVICE
// ============================================
export const notificationsService = {
  async getUserNotifications(userId: string, unreadOnly = false, page = 1, perPage = 20): Promise<ApiResponse<Notification[]>> {
    let query = supabase
      .from('notifications')
      .select('*, actor:profiles!notifications_actor_id_fkey(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (unreadOnly) {
      query = query.eq('is_read', false);
    }

    const { data, error } = await query.range((page - 1) * perPage, page * perPage - 1);
    return { data: data as Notification[] | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async markAsRead(notificationId: string): Promise<ApiResponse<void>> {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('id', notificationId);
    return { data: null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async markAllAsRead(userId: string): Promise<ApiResponse<void>> {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('user_id', userId)
      .eq('is_read', false);
    return { data: null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async getUnreadCount(userId: string): Promise<number> {
    const { count } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_read', false);
    return count || 0;
  },
};

// ============================================
// REPORTS SERVICE
// ============================================
export const reportsService = {
  async create(report: Omit<Report, 'id' | 'created_at' | 'status' | 'moderator_id' | 'moderation_notes' | 'resolved_at'>): Promise<ApiResponse<Report>> {
    const { data, error } = await supabase
      .from('reports')
      .insert(report)
      .select()
      .single();
    return { data: data as Report | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async getPending(page = 1, perPage = 20): Promise<ApiResponse<Report[]>> {
    const { data, error } = await supabase
      .from('reports')
      .select('*, reporter:profiles!reports_reporter_id_fkey(*)')
      .in('status', ['pending', 'reviewing'])
      .order('created_at', { ascending: true })
      .range((page - 1) * perPage, page * perPage - 1);
    return { data: data as Report[] | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async resolve(reportId: string, moderatorId: string, status: 'resolved' | 'dismissed', notes?: string): Promise<ApiResponse<Report>> {
    const { data, error } = await supabase
      .from('reports')
      .update({
        status,
        moderator_id: moderatorId,
        moderation_notes: notes,
        resolved_at: new Date().toISOString(),
      })
      .eq('id', reportId)
      .select()
      .single();
    return { data: data as Report | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },
};

// ============================================
// SETTINGS SERVICE
// ============================================
export const settingsService = {
  async getPublicSettings(): Promise<ApiResponse<Record<string, unknown>>> {
    const { data, error } = await supabase
      .from('site_settings')
      .select('key, value')
      .eq('is_public', true);
    if (error) return { data: null, error: { message: error.message, code: error.code, details: error } };

    const settings: Record<string, unknown> = {};
    data?.forEach(item => {
      settings[item.key] = item.value;
    });
    return { data: settings, error: null };
  },

  async getSetting(key: string): Promise<ApiResponse<unknown>> {
    const { data, error } = await supabase
      .from('site_settings')
      .select('value')
      .eq('key', key)
      .single();
    return { data: data?.value || null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },
};

// ============================================
// YOUTUBE SERVICE
// ============================================
export const youtubeService = {
  extractVideoId(url: string): string | null {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/|youtube\.com\/shorts\/|youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11})/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    return null;
  },

  isShorts(url: string): boolean {
    return url.includes('/shorts/');
  },

  isLive(url: string): boolean {
    return url.includes('/live/');
  },

  getEmbedUrl(videoId: string, isShort = false): string {
    if (isShort) {
      return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1`;
    }
    return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`;
  },

  getThumbnailUrl(videoId: string, quality: 'default' | 'mq' | 'hq' | 'sd' | 'max' = 'hq'): string {
    const qualityMap = {
      default: 'default.jpg',
      mq: 'mqdefault.jpg',
      hq: 'hqdefault.jpg',
      sd: 'sddefault.jpg',
      max: 'maxresdefault.jpg',
    };
    return `https://img.youtube.com/vi/${videoId}/${qualityMap[quality]}`;
  },

  async getVideoInfo(videoId: string): Promise<YouTubeVideoInfo | null> {
    // This would require YouTube Data API v3
    // For now, return basic info
    return {
      id: videoId,
      title: '',
      description: '',
      thumbnail_url: this.getThumbnailUrl(videoId),
      channel_title: '',
      channel_id: '',
      published_at: '',
      duration: '',
      view_count: 0,
      like_count: 0,
      is_short: false,
      is_live: false,
      embed_url: this.getEmbedUrl(videoId),
    };
  },
};

// ============================================
// STORAGE SERVICE
// ============================================
export const storageService = {
  async uploadImage(bucket: string, path: string, file: File): Promise<ApiResponse<string>> {
    const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true });
    if (error) return { data: null, error: { message: error.message, code: 'STORAGE_ERROR', details: error } };

    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return { data: data.publicUrl, error: null };
  },

  async uploadVideo(bucket: string, path: string, file: File): Promise<ApiResponse<string>> {
    const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true });
    if (error) return { data: null, error: { message: error.message, code: 'STORAGE_ERROR', details: error } };

    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return { data: data.publicUrl, error: null };
  },

  async delete(bucket: string, paths: string[]): Promise<ApiResponse<void>> {
    const { error } = await supabase.storage.from(bucket).remove(paths);
    return { data: null, error: error ? { message: error.message, code: 'STORAGE_ERROR', details: error } : null };
  },

  getPublicUrl(bucket: string, path: string): string {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  },
};

// ============================================
// ADMIN SERVICE
// ============================================
export const adminService = {
  async getStats(): Promise<ApiResponse<{
    users: number;
    posts: number;
    comments: number;
    reports: number;
    storage_used: number;
  }>> {
    const [users, posts, comments, reports] = await Promise.all([
      supabase.from('profiles').select('*', { count: 'exact', head: true }),
      supabase.from('posts').select('*', { count: 'exact', head: true }),
      supabase.from('comments').select('*', { count: 'exact', head: true }),
      supabase.from('reports').select('*', { count: 'exact', head: true }),
    ]);

    return {
      data: {
        users: users.count || 0,
        posts: posts.count || 0,
        comments: comments.count || 0,
        reports: reports.count || 0,
        storage_used: 0, // Would need to calculate from storage
      },
      error: null,
    };
  },

  async getUsers(page = 1, perPage = 20): Promise<ApiResponse<Profile[]>> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
      .range((page - 1) * perPage, page * perPage - 1);
    return { data: data as Profile[] | null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  // Use admin RPCs for admin operations (these check is_admin() internally)
  async banUser(userId: string, reason: string): Promise<ApiResponse<void>> {
    const { error } = await supabase.rpc('admin_manage_user', {
      p_user_id: userId,
      p_action: 'ban',
      p_ban_reason: reason,
    });
    return { data: null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async unbanUser(userId: string): Promise<ApiResponse<void>> {
    const { error } = await supabase.rpc('admin_manage_user', {
      p_user_id: userId,
      p_action: 'unban',
    });
    return { data: null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async deletePost(postId: string): Promise<ApiResponse<void>> {
    const { error } = await supabase.rpc('admin_moderate_post', {
      p_post_id: postId,
      p_moderation_status: 'rejected',
      p_moderation_notes: 'Deleted by admin',
    });
    return { data: null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async moderatePost(postId: string, status: 'approved' | 'rejected' | 'flagged', notes?: string): Promise<ApiResponse<void>> {
    const { error } = await supabase.rpc('admin_moderate_post', {
      p_post_id: postId,
      p_moderation_status: status,
      p_moderation_notes: notes || null,
    });
    return { data: null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async moderateComment(commentId: string, status: 'approved' | 'rejected' | 'flagged', notes?: string): Promise<ApiResponse<void>> {
    const updateData: Record<string, any> = {
      moderation_status: status,
    };
    if (notes !== undefined) updateData.moderation_notes = notes;
    if (status === 'rejected') updateData.is_deleted = true;

    const { error } = await supabase
      .from('comments')
      .update(updateData)
      .eq('id', commentId);
    return { data: null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async resolveReport(reportId: string, status: 'resolved' | 'dismissed', notes?: string): Promise<ApiResponse<void>> {
    const { error } = await supabase.rpc('admin_resolve_report', {
      p_report_id: reportId,
      p_status: status,
      p_moderation_notes: notes || null,
    });
    return { data: null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async setFeatured(postId: string, featured: boolean): Promise<ApiResponse<void>> {
    if (featured) {
      const { error } = await supabase
        .from('featured_posts')
        .insert({ post_id: postId });
      return { data: null, error: error ? { message: error.message, code: error.code, details: error } : null };
    } else {
      const { error } = await supabase
        .from('featured_posts')
        .delete()
        .eq('post_id', postId);
      return { data: null, error: error ? { message: error.message, code: error.code, details: error } : null };
    }
  },

  // Category management - using direct updates (RLS allows admins to manage)
  async createCategory(category: {
    name: string;
    slug: string;
    description?: string;
    parent_id?: string;
    sort_order?: number;
    icon?: string;
    color?: string;
  }): Promise<ApiResponse<void>> {
    const { error } = await supabase
      .from('categories')
      .insert({
        name: category.name,
        slug: category.slug,
        description: category.description || null,
        parent_id: category.parent_id || null,
        sort_order: category.sort_order || 0,
        is_active: true,
        icon: category.icon || 'layout-grid',
        color: category.color || '#8B5CF6',
      })
      .select()
      .single();
    return { data: null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async updateCategory(categoryId: string, updates: {
    name?: string;
    slug?: string;
    description?: string;
    parent_id?: string;
    sort_order?: number;
    is_active?: boolean;
    icon?: string;
    color?: string;
  }): Promise<ApiResponse<void>> {
    const updateData: Record<string, any> = {};
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.slug !== undefined) updateData.slug = updates.slug;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.parent_id !== undefined) updateData.parent_id = updates.parent_id;
    if (updates.sort_order !== undefined) updateData.sort_order = updates.sort_order;
    if (updates.is_active !== undefined) updateData.is_active = updates.is_active;
    if (updates.icon !== undefined) updateData.icon = updates.icon;
    if (updates.color !== undefined) updateData.color = updates.color;

    const { error } = await supabase
      .from('categories')
      .update(updateData)
      .eq('id', categoryId);
    return { data: null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async deleteCategory(categoryId: string): Promise<ApiResponse<void>> {
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', categoryId);
    return { data: null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  // Tag management - using direct updates (RLS allows admins to manage)
  async createTag(tag: {
    name: string;
    slug: string;
    description?: string;
  }): Promise<ApiResponse<void>> {
    const { error } = await supabase
      .from('tags')
      .insert({
        name: tag.name,
        slug: tag.slug,
        description: tag.description || null,
        is_active: true,
      })
      .select()
      .single();
    return { data: null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async updateTag(tagId: string, updates: {
    name?: string;
    slug?: string;
    description?: string;
    is_active?: boolean;
  }): Promise<ApiResponse<void>> {
    const updateData: Record<string, any> = {};
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.slug !== undefined) updateData.slug = updates.slug;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.is_active !== undefined) updateData.is_active = updates.is_active;

    const { error } = await supabase
      .from('tags')
      .update(updateData)
      .eq('id', tagId);
    return { data: null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  async deleteTag(tagId: string): Promise<ApiResponse<void>> {
    const { error } = await supabase
      .from('tags')
      .delete()
      .eq('id', tagId);
    return { data: null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },

  // User role management via RPC
  async setUserRole(userId: string, role: 'admin' | 'moderator' | 'user'): Promise<ApiResponse<void>> {
    const { error } = await supabase.rpc('admin_manage_user', {
      p_user_id: userId,
      p_action: 'role',
      p_role: role,
    });
    return { data: null, error: error ? { message: error.message, code: error.code, details: error } : null };
  },
};

export default supabase;