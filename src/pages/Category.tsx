import { Link, useParams, useNavigate } from 'react-router-dom';
import { Play, Smartphone, Zap, Star } from 'lucide-react';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useSupabase } from '../contexts/SupabaseContext';
import { postsService, categoriesService } from '../services/supabase';
import type { Post, Category as CategoryType } from '../types';
import { motion } from 'framer-motion';
import { Heart, MessageSquare, Globe, Plus, Loader2, LayoutGrid, ArrowLeft } from 'lucide-react';

type SortOption = 'recent' | 'popular' | 'trending' | 'most_liked' | 'most_commented' | 'most_viewed';

export default function Category() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  useSupabase();

  const sentinelRef = useRef<HTMLDivElement>(null);
  const [category, setCategory] = useState<CategoryType | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [subCategories, setSubCategories] = useState<CategoryType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [error, setError] = useState<string | null>(null);

  const loadCategory = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data, error: catError } = await categoriesService.getBySlug(slug!);
      if (catError || !data) {
        setError('Categoria não encontrada');
        return;
      }
      setCategory(data);
      await loadSubCategories(data.id);
      loadPosts(true);
    } catch (err) {
      console.error('Error loading category:', err);
      setError('Erro ao carregar categoria');
    } finally {
      setIsLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadCategory();
  }, [loadCategory]);

  const loadSubCategories = async (parentId: string) => {
    try {
      const { data } = await categoriesService.getAll();
      if (data) {
        const subs = data.filter(c => c.parent_id === parentId && c.is_active);
        setSubCategories(subs);
      }
    } catch (err) {
      console.error('Error loading subcategories:', err);
    }
  };

  const loadPosts = async (reset = false) => {
    if (!category) return;
    setIsLoading(true);
    try {
      const currentPage = reset ? 1 : page;
      const { data, error: postsError } = await postsService.getFeed({ filter: sortBy, category: category.id }, currentPage);
      if (postsError) {
        console.error('Error loading posts:', postsError);
      } else if (data) {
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

  const handleLoadMore = () => {
    loadPosts(false);
  };

  const handleSortChange = (newSort: SortOption) => {
    setSortBy(newSort);
    setPage(1);
    setHasMore(true);
    loadPosts(true);
  };

  const handleRetry = () => {
    loadCategory();
  };

  const handleBack = () => {
    navigate('/categorias');
  };

  if (isLoading && posts.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
        <div className="w-full max-w-3xl mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-4 rounded-full border-4 border-primary-500 border-t-transparent animate-spin" />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Carregando categoria...</h1>
            <p className="text-gray-500 dark:text-gray-400">Buscando publicações</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !category) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
        <div className="w-full max-w-3xl mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-red-50 dark:bg-red-900/30 flex items-center justify-center">
            <LayoutGrid className="w-8 h-8 text-red-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Categoria não encontrada</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{error || 'A categoria solicitada não existe.'}</p>
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={handleRetry}
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
            >
              <Loader2 className="w-5 h-5" />
              Tentar novamente
            </button>
            <button
              onClick={handleBack}
              className="inline-flex items-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Voltar às categorias
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto p-4 lg:p-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-6" aria-label="Breadcrumb">
          <a href="/" className="hover:text-primary-600 dark:hover:text-primary-400">Início</a>
          <span>/</span>
          <a href="/categorias" className="hover:text-primary-600 dark:hover:text-primary-400">Categorias</a>
          <span>/</span>
          <span className="text-gray-900 dark:text-white font-medium">{category.name}</span>
        </nav>

        {/* Category Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-2xl font-bold"
                style={{ backgroundColor: category.color }}>
                {category.icon || <LayoutGrid className="w-8 h-8" />}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{category.name}</h1>
                {category.description && (
                  <p className="text-gray-600 dark:text-gray-400 mt-1">{category.description}</p>
                )}
                <div className="flex items-center gap-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                  <span>{category.post_count.toLocaleString()} publicações</span>
                  <span>•</span>
                  <Link to={`/categoria/${category.slug}`} className="text-primary-600 dark:text-primary-400 hover:underline">
                    Ver todas
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sub-categories */}
        {subCategories.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Subcategorias</h2>
            <div className="flex flex-wrap gap-2">
              {subCategories.map(sub => (
                <Link
                  key={sub.id}
                  to={`/categoria/${sub.slug}`}
                  className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full text-sm hover:bg-primary-100 dark:hover:bg-primary-900/30 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                >
                  {sub.name} ({sub.post_count})
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Sort Options */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Publicações em {category.name}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as typeof sortBy)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="recent">Mais recentes</option>
              <option value="popular">Mais populares</option>
              <option value="trending">Em alta</option>
              <option value="most_liked">Mais curtidas</option>
              <option value="most_commented">Mais comentadas</option>
              <option value="most_viewed">Mais visualizadas</option>
            </select>
          </div>
        </div>

        {/* Posts Grid */}
        {isLoading && posts.length === 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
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
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center"
              style={{ backgroundColor: `${category.color}20` }}>
              <LayoutGrid className="w-8 h-8" style={{ color: category.color }} />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Nenhuma publicação nesta categoria</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">Seja o primeiro a publicar em {category.name}!</p>
            <Link to="/divulgar" className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors">
              <Plus className="w-5 h-5" />
              Criar publicação
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post, index) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
              >
                <PostCard post={post} />
              </motion.div>
            ))}

            {/* Load More Sentinel */}
            <div ref={sentinelRef} className="h-4" />
            {hasMore && (
              <div className="col-span-full text-center py-4">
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
    </main>
  );
}

function PostCard({ post }: { post: Post }) {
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

