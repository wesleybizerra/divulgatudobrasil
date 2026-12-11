import { useState, useEffect } from 'react';
import { useSupabase } from '../contexts/SupabaseContext';
import { postsService, categoriesService } from '../services/supabase';
import { Post, Category, FeedFilters } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageSquare, Share2, Bookmark, Flag, MoreHorizontal, User, Calendar, Globe, MapPin, Link2, ExternalLink, UserCircle, BarChart, TrendingUp, Download, Settings, Plus, Edit, Trash2, CheckCircle, AlertCircle, Info, Loader2, ChevronDown, ChevronUp, Filter, X, Grid, List, LayoutGrid, Video, Image, Package, Briefcase, Users } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { toast } from '../components/ui/toast';

const FILTER_OPTIONS: { value: FeedFilters['filter']; label: string; icon: React.ReactNode }[] = [
  { value: 'for_you', label: 'Para você', icon: <Users className="w-4 h-4" /> },
  { value: 'recent', label: 'Mais recentes', icon: <Calendar className="w-4 h-4" /> },
  { value: 'popular', label: 'Mais populares', icon: <TrendingUp className="w-4 h-4" /> },
  { value: 'trending', label: 'Em alta', icon: <Zap className="w-4 h-4" /> },
  { value: 'most_liked', label: 'Mais curtidas', icon: <Heart className="w-4 h-4 fill-current" /> },
  { value: 'most_commented', label: 'Mais comentadas', icon: <MessageSquare className="w-4 h-4" /> },
  { value: 'videos', label: 'Vídeos', icon: <Video className="w-4 h-4" /> },
  { value: 'images', label: 'Imagens', icon: <Image className="w-4 h-4" /> },
  { value: 'products', label: 'Produtos', icon: <Package className="w-4 h-4" /> },
  { value: 'services', label: 'Serviços', icon: <Briefcase className="w-4 h-4" /> },
  { value: 'creators', label: 'Criadores', icon: <Users className="w-4 h-4" /> },
  { value: 'companies', label: 'Empresas', icon: <Building className="w-4 h-4" /> },
];

import { Building } from 'lucide-react';

export default function Feed() {
  const { user } = useSupabase();
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<FeedFilters>({ filter: 'for_you', category: undefined });
  const [showFilters, setShowFilters] = useState(false);

  const loadPosts = async (reset = false) => {
    setIsLoading(true);
    try {
      const currentPage = reset ? 1 : page;
      const { data } = await postsService.getFeed(filters, currentPage);
      if (data) {
        if (reset) {
          setPosts(data.data);
        } else {
          setPosts(prev => [...prev, ...data.data]);
        }
        setHasMore(data.has_more);
        setPage(currentPage + 1);
      }
    } catch (error) {
      console.error('Error loading posts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const loadCategories = async () => {
      const { data } = await categoriesService.getAll();
      if (data) setCategories(data);
    };
    loadCategories();
  }, []);

  useEffect(() => {
    loadPosts(true);
  }, [filters]);

  const handleLoadMore = () => {
    loadPosts(false);
  };

  const handleFilterChange = (filter: FeedFilters['filter']) => {
    setFilters(prev => ({ ...prev, filter, category: undefined }));
    setShowFilters(false);
  };

  const handleCategoryChange = (categoryId?: string) => {
    setFilters(prev => ({ ...prev, category: categoryId }));
    setShowFilters(false);
  };

  const handleIntersection = (entries: IntersectionObserverEntry[]) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && hasMore && !isLoading) {
        handleLoadMore();
      }
    });
  };

  const observerRef = useRef<IntersectionObserver | null>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (observerRef.current) observerRef.current.disconnect();
    observerRef.current = new IntersectionObserver(handleIntersection, { threshold: 0.1 });
    if (sentinelRef.current) observerRef.current.observe(sentinelRef.current);
    return () => observerRef.current?.disconnect();
  }, [hasMore, isLoading]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-3xl mx-auto p-4 lg:p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Feed</h1>
            <p className="text-gray-600 dark:text-gray-400">Descubra novas publicações</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <Filter className="w-4 h-4" />
              Filtros
            </button>
          </div>
        </div>

        {/* Filter Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900 dark:text-white">Filtrar por</h3>
                <button
                  onClick={() => { setFilters({ filter: 'for_you' }); setShowFilters(false); }}
                  className="text-sm text-primary-600 dark:text-primary-400 hover:underline"
                >
                  Limpar
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Ordenação</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {FILTER_OPTIONS.map(option => (
                      <button
                        key={option.value}
                        onClick={() => handleFilterChange(option.value)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                          filters.filter === option.value
                            ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                        }`}
                      >
                        {option.icon}
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Categoria</label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => handleCategoryChange(undefined)}
                      className={`px-3 py-1 rounded-full text-sm transition-colors ${
                        !filters.category
                          ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                      }`}
                    >
                      Todas
                    </button>
                    {categories.slice(0, 15).map(cat => (
                      <button
                        key={cat.id}
                        onClick={() => handleCategoryChange(cat.id)}
                        className={`px-3 py-1 rounded-full text-sm transition-colors ${
                          filters.category === cat.id
                            ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                        }`}
                        style={{ borderColor: cat.color, borderWidth: filters.category === cat.id ? '2px' : '1px', borderStyle: 'solid' }}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Posts Feed */}
        {isLoading && posts.length === 0 ? (
          <div className="space-y-6">
            {[1, 2, 3].map(i => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="animate-pulse bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700"
              >
                <div className="aspect-video bg-gray-200 dark:bg-gray-700" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-full" />
                </div>
              </motion.div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
              <LayoutGrid className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Nenhuma publicação encontrada</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              {filters.filter !== 'for_you' ? 'Tente alterar os filtros' : 'Seja o primeiro a publicar!'}
            </p>
            {filters.filter !== 'for_you' && (
              <button
                onClick={() => setFilters({ filter: 'for_you' })}
                className="text-primary-600 dark:text-primary-400 hover:underline"
              >
                Ver "Para você"
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {posts.map((post, index) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
              >
                <PostCard post={post} user={user} />
              </motion.div>
            ))}

            {/* Load More Sentinel */}
            <div ref={sentinelRef} className="h-4" />
            {hasMore && (
              <div className="text-center py-4">
                {isLoading ? (
                  <div className="inline-flex items-center gap-2 text-gray-500 dark:text-gray-400">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Carregando mais...
                  </div>
                ) : (
                  <button
                    onClick={handleLoadMore}
                    className="px-6 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    Carregar mais publicações
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function PostCard({ post, user }: { post: Post; user: any }) {
  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const getVideoTypeIcon = (type?: string) => {
    switch (type) {
      case 'youtube': return <Play className="w-4 h-4" />;
      case 'shorts': return <Smartphone className="w-4 h-4" />;
      case 'live': return <Zap className="w-4 h-4" />;
      default: return <Play className="w-4 h-4" />;
    }
  };

  return (
    <article className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow">
      <Link to={`/divulgacao/${post.slug}/${post.id}`} className="block">
        {post.featured_image_url && (
          <div className="relative aspect-video overflow-hidden bg-gray-100 dark:bg-gray-700">
            <img
              src={post.featured_image_url}
              alt={post.featured_image_alt || post.title}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
            {post.video_type && post.video_type !== 'none' && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/50 transition-colors">
                <div className="w-14 h-14 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
                  {getVideoTypeIcon(post.video_type)}
                </div>
              </div>
            )}
            {post.is_sponsored && (
              <div className="absolute top-2 left-2 px-2 py-1 bg-amber-500 text-white text-xs font-medium rounded-full">
                Patrocinado
              </div>
            )}
            {post.is_featured && (
              <div className="absolute top-2 right-2 px-2 py-1 bg-yellow-500 text-white text-xs font-medium rounded-full flex items-center gap-1">
                <Star className="w-3 h-3" fill="currentColor" />
                Destaque
              </div>
            )}
          </div>
        )}

        <div className="p-4">
          <div className="flex items-center gap-2 mb-2">
            {post.category && (
              <span
                className="px-2 py-0.5 text-xs font-medium rounded-full text-white"
                style={{ backgroundColor: post.category.color }}
              >
                {post.category.name}
              </span>
            )}
            {post.tags?.length && (
              <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                +{post.tags.length} tags
              </span>
            )}
          </div>

          <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2 mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
            {post.title}
          </h3>

          {post.description && (
            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-3">
              {post.description}
            </p>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-2">
              <Link
                to={`/perfil/${post.author?.username}`}
                className="block"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                  <span className="text-white text-sm font-medium">
                    {post.author?.display_name?.[0] || post.author?.username?.[0] || 'U'}
                  </span>
                </div>
              </Link>
              <Link
                to={`/perfil/${post.author?.username}`}
                className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400"
              >
                {post.author?.display_name || post.author?.username}
              </Link>
              {post.author?.is_verified && (
                <svg className="w-4 h-4 text-primary-500" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
              )}
            </div>

            <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
              {post.view_count > 0 && (
                <span className="flex items-center gap-1">
                  <Globe className="w-4 h-4" />
                  {formatNumber(post.view_count)}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Heart className="w-4 h-4" />
                {formatNumber(post.like_count)}
              </span>
              <span className="flex items-center gap-1">
                <MessageSquare className="w-4 h-4" />
                {formatNumber(post.comment_count)}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}

import { Star } from 'lucide-react';