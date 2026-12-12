// DivulgaTudo Brasil - Type Definitions

export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  cover_url: string | null;
  location: string | null;
  website: string | null;
  email_public: string | null;
  social_links: SocialLinks;
  is_verified: boolean;
  is_admin: boolean;
  is_active: boolean;
  banned_at: string | null;
  ban_reason: string | null;
  created_at: string;
  updated_at: string;
  last_active_at: string;
  followers_count?: number;
  following_count?: number;
  posts_count?: number;
}

export interface SocialLinks {
  youtube?: string;
  instagram?: string;
  tiktok?: string;
  facebook?: string;
  twitch?: string;
  twitter?: string;
  linkedin?: string;
  github?: string;
  website?: string;
  email?: string;
  whatsapp?: string;
  [key: string]: string | undefined;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  color: string;
  parent_id: string | null;
  sort_order: number;
  is_active: boolean;
  post_count: number;
  created_at: string;
  updated_at: string;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  usage_count: number;
  is_featured: boolean;
  created_at: string;
}

export interface Post {
  id: string;
  author_id: string;
  category_id: string | null;
  title: string;
  slug: string;
  description: string | null;
  content: string | null;
  status: 'draft' | 'published' | 'pending' | 'rejected' | 'archived';
  visibility: 'public' | 'unlisted' | 'private' | 'followers';
  featured_image_url: string | null;
  featured_image_alt: string | null;
  video_url: string | null;
  video_type: 'youtube' | 'shorts' | 'live' | 'vimeo' | 'twitch' | 'upload' | 'none' | null;
  video_id: string | null;
  location: string | null;
  latitude: number | null;
  longitude: number | null;
  cta_text: string | null;
  cta_url: string | null;
  view_count: number;
  like_count: number;
  comment_count: number;
  share_count: number;
  click_count: number;
  is_featured: boolean;
  is_sponsored: boolean;
  sponsored_until: string | null;
  moderation_status: 'pending' | 'approved' | 'rejected' | 'flagged';
  moderation_notes: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  author?: Profile;
  category?: Category;
  tags?: Tag[];
  media?: PostMedia[];
  links?: PostLink[];
  user_has_liked?: boolean;
  user_has_favorited?: boolean;
  user_follows_author?: boolean;
}

export interface PostMedia {
  id: string;
  post_id: string;
  media_type: 'image' | 'video' | 'gif';
  url: string;
  thumbnail_url: string | null;
  alt_text: string | null;
  width: number | null;
  height: number | null;
  file_size: number | null;
  mime_type: string | null;
  sort_order: number;
  created_at: string;
}

export interface PostLink {
  id: string;
  post_id: string;
  platform: 'youtube' | 'instagram' | 'tiktok' | 'facebook' | 'twitch' | 'whatsapp' | 'website' | 'email' | 'other';
  url: string;
  title: string | null;
  description: string | null;
  thumbnail_url: string | null;
  embed_html: string | null;
  click_count: number;
  sort_order: number;
  created_at: string;
}

export interface Like {
  id: string;
  user_id: string;
  post_id: string;
  created_at: string;
}

export interface Comment {
  id: string;
  post_id: string;
  author_id: string;
  parent_id: string | null;
  content: string;
  like_count: number;
  is_edited: boolean;
  is_deleted: boolean;
  moderation_status: 'pending' | 'approved' | 'rejected' | 'flagged';
  created_at: string;
  updated_at: string;
  author?: Profile;
  replies?: Comment[];
  user_has_liked?: boolean;
}

export interface Follow {
  id: string;
  follower_id: string;
  following_id: string;
  created_at: string;
  follower?: Profile;
  following?: Profile;
}

export interface Favorite {
  id: string;
  user_id: string;
  post_id: string;
  collection_name: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  actor_id: string | null;
  type: 'like' | 'comment' | 'reply' | 'follow' | 'mention' | 'post_featured' | 'post_approved' | 'post_rejected' | 'report_resolved' | 'system' | 'milestone';
  title: string;
  message: string | null;
  data: Record<string, unknown>;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
  actor?: Profile;
}

export interface Report {
  id: string;
  reporter_id: string;
  reported_type: 'post' | 'comment' | 'profile';
  reported_id: string;
  reason: 'spam' | 'inappropriate' | 'harassment' | 'hate_speech' | 'violence' | 'illegal' | 'copyright' | 'misinformation' | 'impersonation' | 'scam' | 'other';
  description: string | null;
  status: 'pending' | 'reviewing' | 'resolved' | 'dismissed';
  moderator_id: string | null;
  moderation_notes: string | null;
  resolved_at: string | null;
  created_at: string;
  reporter?: Profile;
  moderator?: Profile;
}

export interface View {
  id: string;
  post_id: string;
  user_id: string | null;
  session_id: string | null;
  ip_hash: string | null;
  referrer: string | null;
  user_agent: string | null;
  duration_seconds: number | null;
  created_at: string;
}

export interface LinkClick {
  id: string;
  post_id: string;
  link_id: string | null;
  user_id: string | null;
  session_id: string | null;
  ip_hash: string | null;
  referrer: string | null;
  platform: string | null;
  created_at: string;
}

export interface BlockedUser {
  id: string;
  blocker_id: string;
  blocked_id: string;
  reason: string | null;
  created_at: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  role: 'admin' | 'moderator' | 'editor' | 'verified_creator';
  granted_by: string | null;
  granted_at: string;
  expires_at: string | null;
}

export interface SiteSetting {
  id: string;
  key: string;
  value: unknown;
  description: string | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface FeaturedPost {
  id: string;
  post_id: string;
  position: number;
  starts_at: string;
  ends_at: string | null;
  created_at: string;
}

export interface Advertisement {
  id: string;
  name: string;
  type: 'banner' | 'sidebar' | 'in_feed' | 'native' | 'video';
  content: Record<string, unknown>;
  target_url: string | null;
  position: 'header' | 'sidebar' | 'footer' | 'in_feed' | 'post_detail' | 'profile';
  starts_at: string;
  ends_at: string | null;
  is_active: boolean;
  impressions: number;
  clicks: number;
  max_impressions: number | null;
  max_clicks: number | null;
  created_at: string;
  updated_at: string;
}

export interface ModerationLog {
  id: string;
  moderator_id: string;
  action: string;
  target_type: 'user' | 'post' | 'comment' | 'report';
  target_id: string;
  reason: string | null;
  previous_state: Record<string, unknown> | null;
  new_state: Record<string, unknown> | null;
  created_at: string;
}

// API Response Types
export interface ApiResponse<T> {
  data: T | null;
  error: ApiError | null;
}

export interface ApiError {
  message: string;
  code: string;
  details?: unknown;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
  has_more: boolean;
}

// Form Types
export interface CreatePostForm {
  title: string;
  description: string;
  content: string;
  category_id: string | null;
  featured_image: File | null;
  featured_image_alt: string;
  images: File[];
  video_url: string;
  video_type: 'youtube' | 'shorts' | 'live' | 'vimeo' | 'twitch' | 'upload' | 'none';
  video_file: File | null;
  location: string;
  latitude: number | null;
  longitude: number | null;
  cta_text: string;
  cta_url: string;
  tags: string[];
  links: CreatePostLinkForm[];
  visibility: 'public' | 'unlisted' | 'private' | 'followers';
  status: 'draft' | 'published';
}

export interface CreatePostLinkForm {
  platform: 'youtube' | 'instagram' | 'tiktok' | 'facebook' | 'twitch' | 'whatsapp' | 'website' | 'email' | 'other';
  url: string;
  title: string;
}

export interface EditProfileForm {
  display_name: string;
  bio: string;
  username: string;
  location: string;
  website: string;
  email_public: string;
  social_links: SocialLinks;
  avatar_file: File | null;
  cover_file: File | null;
}

// Utility Types
export interface SearchFilters {
  query?: string;
  category?: string;
  author?: string;
  tag?: string;
  location?: string;
  sort_by?: 'relevance' | 'recent' | 'popular' | 'most_liked' | 'most_commented' | 'most_viewed';
  page?: number;
  per_page?: number;
}

export interface FeedFilters {
  filter?: 'for_you' | 'recent' | 'popular' | 'trending' | 'most_liked' | 'most_commented' | 'videos' | 'images' | 'products' | 'services' | 'creators' | 'companies';
  category?: string;
  page?: number;
  per_page?: number;
}

export interface YouTubeVideoInfo {
  id: string;
  title: string;
  description: string;
  thumbnail_url: string;
  channel_title: string;
  channel_id: string;
  published_at: string;
  duration: string;
  view_count: number;
  like_count: number;
  is_short: boolean;
  is_live: boolean;
  embed_url: string;
}

export interface VideoPlayerProps {
  videoId: string;
  videoType: 'youtube' | 'shorts' | 'live' | 'vimeo' | 'twitch' | 'upload';
  videoUrl?: string;
  title?: string;
  width?: number;
  height?: number;
  autoplay?: boolean;
  muted?: boolean;
  controls?: boolean;
  className?: string;
}

export interface ImageUploadResult {
  url: string;
  thumbnail_url: string;
  width: number;
  height: number;
  file_size: number;
  mime_type: string;
}