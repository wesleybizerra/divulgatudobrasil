import { useState,useEffect } from 'react';
import { useParams,useNavigate,Link } from 'react-router-dom';
import { useSupabase } from '../contexts/SupabaseContext';
import { postsService,likesService,commentsService,favoritesService,profilesService,youtubeService,reportsService,postLinksService } from '../services/supabase';
import { type Post,type Comment } from '../types';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import {
Heart,MessageSquare,Share2,Bookmark,Flag,User,Calendar,Globe,MapPin,Link2,ExternalLink,Youtube,Smartphone,Zap,Play,ArrowLeft
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { toast } from '../components/ui/toast';

export default function PostDetail() {
  const { slug, id } = useParams<{ slug: string; id: string }>();
  const navigate = useNavigate();
  const { user, supabase } = useSupabase();

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLiking, setIsLiking] = useState(false);
  const [isCommenting, setIsCommenting] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [commentForm] = useForm<{ content: string }>({
    defaultValues: { content: '' },
  });

  useEffect(() => {
    const loadPost = async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        const { data, error } = await postsService.getById(id);
        if (error || !data) {
          navigate('/404');
          return;
        }
        setPost(data);
        await incrementView(data.id);
        await loadComments(data.id);
      } catch (error) {
        console.error('Error loading post:', error);
        navigate('/404');
      } finally {
        setIsLoading(false);
      }
    };

    loadPost();
  }, [id, navigate]);

  const incrementView = async (postId: string) => {
    try {
      await postsService.incrementView(postId);
      if (post) {
        setPost({ ...post, view_count: post.view_count + 1 });
      }
    } catch (error) {
      console.error('Error incrementing view:', error);
    }
  };

  const loadComments = async (postId: string) => {
    const { data } = await commentsService.getByPost(postId);
    if (data) setComments(data);
  };

  const handleLike = async () => {
    if (!user || !post) return;
    if (isLiking) return;

    setIsLiking(true);
    try {
      const hasLiked = await likesService.hasLiked(user.id, post.id);
      if (hasLiked) {
        await likesService.unlike(user.id, post.id);
        setPost({ ...post, like_count: post.like_count - 1, user_has_liked: false });
      } else {
        await likesService.like(user.id, post.id);
        setPost({ ...post, like_count: post.like_count + 1, user_has_liked: true });
      }
    } catch (error) {
      console.error('Error liking:', error);
    } finally {
      setIsLiking(false);
    }
  };

  const handleFavorite = async () => {
    if (!user || !post) return;
    try {
      const hasFavorited = await favoritesService.hasFavorited(user.id, post.id);
      if (hasFavorited) {
        await favoritesService.remove(user.id, post.id);
        setPost({ ...post, user_has_favorited: false });
        toast({ type: 'info', title: 'Removido dos favoritos' });
      } else {
        await favoritesService.add(user.id, post.id);
        setPost({ ...post, user_has_favorited: true });
        toast({ type: 'success', title: 'Adicionado aos favoritos' });
      }
    } catch (error) {
      console.error('Error favoriting:', error);
    }
  };

  const handleFollow = async (authorId: string) => {
    if (!user || isFollowing) return;
    setIsFollowing(true);
    try {
      await profilesService.follow(user.id, authorId);
      toast({ type: 'success', title: 'Agora você segue este criador' });
    } catch (error) {
      console.error('Error following:', error);
    } finally {
      setIsFollowing(false);
    }
  };

  const handleComment = async (parentId?: string) => {
    if (!user || !post || isCommenting) return;
    const content = commentForm.getValues('content');
    if (!content.trim()) return;

    setIsCommenting(true);
    try {
      await commentsService.create({
        post_id: post.id,
        author_id: user.id,
        parent_id: parentId || null,
        content: content.trim(),
      });
      commentForm.reset();
      setReplyingTo(null);
      await loadComments(post.id);
    } catch (error) {
      console.error('Error commenting:', error);
    } finally {
      setIsCommenting(false);
    }
  };

  const handleShare = async () => {
    if (!post) return;
    const url = window.location.href;
    const title = post.title;
    const text = `Confira: ${title} no DivulgaTudo Brasil`;

    // Increment share count (trigger handles the counter)
    try {
      const { error } = await supabase
        .from('shares')
        .insert({ post_id: post.id, session_id: crypto.randomUUID() });
      if (error) console.error('Error recording share:', error);
    } catch (error) {
      console.error('Error recording share:', error);
    }

    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
      } catch (error) {
        // User cancelled
      }
    } else {
      await navigator.clipboard.writeText(url);
      toast({ type: 'success', title: 'Link copiado!' });
    }
  };

  const handleReport = async () => {
    if (!user || !post || !reportReason.trim()) return;
    try {
      await reportsService.create({
        reporter_id: user.id,
        reported_type: 'post',
        reported_id: post.id,
        reason: reportReason as any,
        description: reportReason,
      });
      setShowReportModal(false);
      setReportReason('');
      toast({ type: 'success', title: 'Denúncia enviada', message: 'Nossa equipe vai analisar.' });
    } catch (error) {
      console.error('Error reporting:', error);
    }
  };

  const copyLink = async (url: string) => {
    await navigator.clipboard.writeText(url);
    toast({ type: 'success', title: 'Link copiado!' });
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const getVideoTypeIcon = (type?: string) => {
    switch (type) {
      case 'youtube': return <Youtube className="w-4 h-4" />;
      case 'shorts': return <Smartphone className="w-4 h-4" />;
      case 'live': return <Zap className="w-4 h-4" />;
      default: return <Play className="w-4 h-4" />;
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-4 space-y-6 animate-pulse">
        <div className="aspect-video bg-gray-200 dark:bg-gray-700 rounded-xl" />
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
        <div className="grid grid-cols-4 gap-4">
          {[1,2,3,4].map(i => (
            <div key={i} className="h-12 bg-gray-200 dark:bg-gray-700 rounded-lg" />
          ))}
        </div>
        <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-xl" />
        <div className="space-y-4">
          {[1,2,3].map(i => (
            <div key={i} className="h-20 bg-gray-200 dark:bg-gray-700 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-4xl mx-auto p-4 text-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Publicação não encontrada</h1>
        <p className="text-gray-600 dark:text-gray-400 mb-6">Esta publicação não existe ou foi removida.</p>
        <a href="/feed" className="text-primary-600 dark:text-primary-400 hover:underline">Voltar ao feed</a>
      </div>
    );
  }

  return (
    <article className="max-w-4xl mx-auto p-4 lg:p-8">
      <div className="mb-6">
        <a href="/feed" className="inline-flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400">
          <ArrowLeft className="w-4 h-4" />
          Voltar ao feed
        </a>
      </div>

      {/* Main Content */}
      <div className="space-y-6">
        {/* Header */}
        <header>
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <Link to={`/perfil/${post.author?.username}`} className="block">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                  <span className="text-white text-lg font-medium">
                    {post.author?.display_name?.[0] || post.author?.username?.[0] || 'U'}
                  </span>
                </div>
              </Link>
              <div>
                <Link
                  to={`/perfil/${post.author?.username}`}
                  className="font-semibold text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 flex items-center gap-2"
                >
                  {post.author?.display_name || post.author?.username}
                  {post.author?.is_verified && (
                    <svg className="w-5 h-5 text-primary-500" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                    </svg>
                  )}
                </Link>
                <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mt-1">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {formatDistanceToNow(new Date(post.published_at || post.created_at), { addSuffix: true })}
                  </span>
                  {post.category && (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium text-white"
                      style={{ backgroundColor: post.category.color }}>
                      {post.category.name}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleShare}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 transition-colors"
                aria-label="Compartilhar"
              >
                <Share2 className="w-5 h-5" />
              </button>
              <button
                onClick={() => setShowReportModal(true)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 transition-colors"
                aria-label="Denunciar"
              >
                <Flag className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Title */}
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white leading-tight">
          {post.title}
        </h1>

        {/* Media */}
        {post.featured_image_url && (
          <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800">
            <img
              src={post.featured_image_url}
              alt={post.featured_image_alt || post.title}
              className="w-full h-full object-cover"
            />
            {post.video_type && post.video_type !== 'none' && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                <div className="w-20 h-20 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-lg">
                  {getVideoTypeIcon(post.video_type)}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Video Player */}
        {post.video_type && post.video_type !== 'none' && post.video_id && (
          <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800">
            <iframe
              src={youtubeService.getEmbedUrl(post.video_id, post.video_type === 'shorts')}
              title={post.title}
              className="w-full h-full"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        )}

        {/* Video File */}
        {post.media?.some(m => m.media_type === 'video') && (
          <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800">
            <video
              controls
              className="w-full h-full"
              poster={post.featured_image_url}
            >
              <source src={post.media!.find(m => m.media_type === 'video')!.url} type="video/mp4" />
            </video>
          </div>
        )}

        {/* Image Gallery */}
        {post.media?.filter(m => m.media_type === 'image').length! > 1 && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {post.media!.filter(m => m.media_type === 'image').map((media, index) => (
              <div key={media.id} className="aspect-square rounded-lg overflow-hidden">
                <img
                  src={media.url}
                  alt={media.alt_text || `${post.title} - Imagem ${index + 1}`}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        )}

        {/* Description */}
        {post.description && (
          <div className="prose prose-lg dark:prose-invert max-w-none">
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              {post.description}
            </p>
          </div>
        )}

        {/* Content */}
        {post.content && (
          <div className="prose prose-lg dark:prose-invert max-w-none border-t border-gray-200 dark:border-gray-700 pt-6">
            <div className="whitespace-pre-wrap text-gray-700 dark:text-gray-300">
              {post.content}
            </div>
          </div>
        )}

        {/* External Links */}
        {post.links?.length && (
          <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Link2 className="w-5 h-5" />
              Links
            </h3>
            <div className="flex flex-wrap gap-3">
              {post.links.map((link, index) => (
                <a
                  key={index}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    if (link.id) {
                      postLinksService.incrementClick(link.id).catch(console.error);
                    }
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                >
                  {link.platform === 'youtube' && <Youtube className="w-4 h-4 text-red-500" />}
                  <span className="font-medium">{link.title || link.platform}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
        )}

        {/* CTA Button */}
        {post.cta_text && post.cta_url && (
          <div className="text-center py-6">
            <a
              href={post.cta_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-8 py-4 bg-primary-600 text-white rounded-full font-semibold text-lg hover:bg-primary-700 transition-colors shadow-lg shadow-primary-500/25"
            >
              {post.cta_text}
              <ExternalLink className="w-5 h-5" />
            </a>
          </div>
        )}

        {/* Tags */}
        {post.tags?.length && (
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag, index) => (
              <Link
                key={index}
                to={`/search?tag=${encodeURIComponent(tag.name)}`}
                className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full text-sm hover:bg-primary-100 dark:hover:bg-primary-900/30 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
              >
                #{tag.name}
              </Link>
            ))}
          </div>
        )}

        {/* Location */}
        {post.location && (
          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
            <MapPin className="w-5 h-5" />
            <span>{post.location}</span>
          </div>
        )}

        {/* Stats & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 dark:border-gray-700 pt-6">
          <div className="flex items-center gap-6">
            <button
              onClick={handleLike}
              disabled={isLiking || !user}
              className={`flex items-center gap-2 px-4 py-2 rounded-full transition-colors ${
                post.user_has_liked
                  ? 'bg-red-500 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              <Heart className={`w-5 h-5 ${post.user_has_liked ? 'fill-current' : ''}`} />
              <span>{formatNumber(post.like_count)}</span>
            </button>

            <button
              onClick={handleFavorite}
              disabled={!user}
              className={`flex items-center gap-2 px-4 py-2 rounded-full transition-colors ${
                post.user_has_favorited
                  ? 'bg-yellow-500 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              <Bookmark className={`w-5 h-5 ${post.user_has_favorited ? 'fill-current' : ''}`} />
              <span>{formatNumber(post.share_count)}</span>
            </button>

            <button
              onClick={handleShare}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <Share2 className="w-5 h-5" />
              <span>{formatNumber(post.share_count)}</span>
            </button>

            <button
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <MessageSquare className="w-5 h-5" />
              <span>{formatNumber(post.comment_count)}</span>
            </button>

            <button
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <Globe className="w-5 h-5" />
              <span>{formatNumber(post.view_count)}</span>
            </button>
          </div>

          {post.author && user && post.author.id !== user.id && (
            <button
              onClick={() => handleFollow(post.author!.id)}
              disabled={isFollowing}
              className="px-4 py-2 bg-primary-600 text-white rounded-full font-medium hover:bg-primary-700 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              <User className="w-4 h-4" />
              <span>Seguir</span>
            </button>
          )}
        </div>

        {/* Author Bio */}
        {post.author && (
          <div className="flex items-start gap-4 p-6 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <Link to={`/perfil/${post.author.username}`} className="block">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                <span className="text-white text-xl font-medium">
                  {post.author.display_name?.[0] || post.author.username?.[0] || 'U'}
                </span>
              </div>
            </Link>
            <div className="flex-1">
              <Link
                to={`/perfil/${post.author.username}`}
                className="font-semibold text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 flex items-center gap-2"
              >
                {post.author.display_name || post.author.username}
                {post.author.is_verified && (
                  <svg className="w-5 h-5 text-primary-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                  </svg>
                )}
              </Link>
              {post.author.bio && (
                <p className="text-gray-600 dark:text-gray-400 mt-1">{post.author.bio}</p>
              )}
              <div className="flex items-center gap-4 mt-3 text-sm text-gray-500 dark:text-gray-400">
                <button
                  onClick={() => handleFollow(post.author!.id)}
                  disabled={isFollowing}
                  className="px-3 py-1 border border-gray-300 dark:border-gray-700 rounded-full text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
                >
                  Seguir
                </button>
                <a
                  href={`/perfil/${post.author.username}`}
                  className="text-primary-600 dark:text-primary-400 hover:underline"
                >
                  Ver perfil
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Comments Section */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <MessageSquare className="w-6 h-6" />
            Comentários ({post.comment_count})
          </h2>

          {/* Comment Form */}
          {user && (
            <form onSubmit={commentForm.handleSubmit(() => handleComment(replyingTo || undefined))} className="mb-8">
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-sm font-medium">
                    {user.user_metadata?.username?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
                  </span>
                </div>
                <div className="flex-1">
                  <textarea
                    {...commentForm.register('content')}
                    rows={3}
                    placeholder={replyingTo ? 'Escreva sua resposta...' : 'Escreva um comentário...'}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                  />
                  <div className="flex items-center justify-between mt-2">
                    {replyingTo && (
                      <button
                        type="button"
                        onClick={() => setReplyingTo(null)}
                        className="text-sm text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
                      >
                        Cancelar resposta
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={isCommenting || !commentForm.getValues('content')?.trim()}
                      className="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors disabled:opacity-50"
                    >
                      {isCommenting ? 'Enviando...' : replyingTo ? 'Responder' : 'Comentar'}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          )}

          {!user && (
            <div className="mb-8 p-6 bg-gray-50 dark:bg-gray-800 rounded-xl text-center border border-gray-200 dark:border-gray-700">
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Faça login para comentar e participar da conversa.
              </p>
              <div className="flex items-center justify-center gap-3">
                <a href="/login" className="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors">
                  Entrar
                </a>
                <a href="/register" className="px-4 py-2 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  Criar conta
                </a>
              </div>
            </div>
          )}

          {/* Comments List */}
          <div className="space-y-6">
            {comments.length === 0 ? (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Nenhum comentário ainda. Seja o primeiro a comentar!</p>
              </div>
            ) : (
              comments.map(comment => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  onReply={() => setReplyingTo(comment.id)}
                  user={user}
                />
              ))
            )}
          </div>
        </section>
      </div>

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md"
          >
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Denunciar publicação</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Selecione o motivo da denúncia. Nossa equipe analisará o conteúdo.
            </p>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent mb-4"
            >
              <option value="">Selecione o motivo</option>
              <option value="spam">Spam</option>
              <option value="inappropriate">Conteúdo inapropriado</option>
              <option value="harassment">Assédio</option>
              <option value="hate_speech">Discurso de ódio</option>
              <option value="violence">Violência</option>
              <option value="illegal">Atividade ilegal</option>
              <option value="copyright">Violação de direitos autorais</option>
              <option value="misinformation">Desinformação</option>
              <option value="impersonation">Falsa identidade</option>
              <option value="scam">Golpe/Fraude</option>
              <option value="other">Outro</option>
            </select>
            <div className="flex gap-3">
              <button
                onClick={() => setShowReportModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleReport}
                disabled={!reportReason}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                Enviar denúncia
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </article>
  );
}

function CommentItem({ comment, onReply, user }: { comment: Comment; onReply: () => void; user: any }) {
  return (
    <div className="flex gap-3">
      <Link to={`/perfil/${comment.author?.username}`} className="block">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center flex-shrink-0">
          <span className="text-white text-sm font-medium">
            {comment.author?.display_name?.[0] || comment.author?.username?.[0] || 'U'}
          </span>
        </div>
      </Link>
      <div className="flex-1">
        <div className="flex items-start gap-2">
          <div className="flex-1">
            <Link
              to={`/perfil/${comment.author?.username}`}
              className="font-medium text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400"
            >
              {comment.author?.display_name || comment.author?.username}
            </Link>
            <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">
              {new Date(comment.created_at).toLocaleString()}
            </span>
          </div>
        </div>
        <p className="mt-1 text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{comment.content}</p>
        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
          <button className="flex items-center gap-1 hover:text-primary-600 dark:hover:text-primary-400">
            <Heart className="w-4 h-4" />
            <span>{comment.like_count}</span>
          </button>
          {user && (
            <button onClick={onReply} className="hover:text-primary-600 dark:hover:text-primary-400">
              Responder
            </button>
          )}
        </div>
        {comment.replies?.length && (
          <div className="ml-10 mt-4 space-y-3 border-l-2 border-gray-200 dark:border-gray-700 pl-4">
            {comment.replies.map(reply => (
              <CommentItem key={reply.id} comment={reply} onReply={() => {}} user={user} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}