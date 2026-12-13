import { Link } from 'react-router-dom';
import { Play, Star, Layout } from 'lucide-react';
import { useState,useEffect,useRef,useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSupabase } from '../contexts/SupabaseContext';
import { postsService,categoriesService,tagsService } from '../services/supabase';
import type { Category,Tag,SearchFilters } from '../types';
import { type Post } from '../types';
import { motion,AnimatePresence } from 'framer-motion';
import { Heart,MessageSquare,User,Globe,MapPin,Loader2,Filter,Search as SearchIcon,Tag as TagIcon } from 'lucide-react';

const SORT_OPTIONS = [
  { value: 'relevance', label: 'Relevância' },
  { value: 'recent', label: 'Mais recentes' },
  { value: 'popular', label: 'Mais populares' },
  { value: 'most_liked', label: 'Mais curtidas' },
  { value: 'most_commented', label: 'Mais comentadas' },
  { value: 'most_viewed', label: 'Mais visualizadas' },
];

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  useSupabase();

  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [popularTags, setPopularTags] = useState<Tag[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [filters, setFilters] = useState<SearchFilters>({
    query: searchParams.get('q') || '',
    category: searchParams.get('category') || undefined,
    author: searchParams.get('author') || undefined,
    tag: searchParams.get('tag') || undefined,
    location: searchParams.get('location') || undefined,
    sort_by: (searchParams.get('sort') as any) || 'relevance',
  });

  const sentinelRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const handleLoadMore = useCallback(() => {
    if (!isLoading && hasMore) {
      loadSearch(false);
    }
  }, [isLoading, hasMore]);

  useEffect(() => {
    const element = sentinelRef.current;
    if (!element) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading) {
          handleLoadMore();
        }
      },
      { threshold: 1.0 }
    );

    observerRef.current.observe(element);

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [hasMore, isLoading, handleLoadMore]);

  const loadSearch = async (reset = false) => {
    setIsLoading(true);
    try {
      const currentPage = reset ? 1 : page;
      const { data } = await postsService.search({ ...filters, page: currentPage });
      if (data) {
        if (reset) {
          setPosts(data.data);
        } else {
          setPosts(prev => [...prev, ...data.data]);
        }
        setHasMore(data.has_more);
        setTotalResults(data.total);
        setPage(currentPage + 1);
      }
    } catch (error) {
      console.error('Error searching:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const loadCategories = async () => {
      const { data } = await categoriesService.getAll();
      if (data) setCategories(data);
    };
    const loadTags = async () => {
      const { data } = await tagsService.getPopular(20);
      if (data) setPopularTags(data);
    };
    loadCategories();
    loadTags();
  }, []);

  useEffect(() => {
    if (filters.query) {
      loadSearch(true);
    }
  }, [filters]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setFilters(prev => ({ ...prev, query: searchQuery.trim() }));
      setSearchParams({ q: searchQuery.trim() });
    }
  };

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setShowFilters(false);
  };

  const clearFilters = () => {
    setFilters({ query: searchQuery, sort_by: 'relevance' });
    setSearchParams({ q: searchQuery });
  };

  const hasActiveFilters = filters.category || filters.author || filters.tag || filters.location;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-4xl mx-auto p-4 lg:p-6">
        {/* Search Header */}
        <div className="mb-6">
          <form onSubmit={handleSearch} className="relative">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Pesquise publicações, usuários, tags, produtos..."
              className="w-full pl-12 pr-12 py-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent shadow-sm"
            />
          </form>

          {hasActiveFilters && (
            <div className="mt-4 flex flex-wrap gap-2">
              {filters.category && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full text-sm">
                  <Layout className="w-3 h-3" />
                  Categoria
                  <button onClick={() => handleFilterChange('category', undefined)} className="ml-1">×</button>
                </span>
              )}
              {filters.author && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full text-sm">
                  <User className="w-3 h-3" />
                  Autor: {filters.author}
                  <button onClick={() => handleFilterChange('author', undefined)} className="ml-1">×</button>
                </span>
              )}
              {filters.tag && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full text-sm">
                  <TagIcon className="w-3 h-3" />
                  Tag: {filters.tag}
                  <button onClick={() => handleFilterChange('tag', undefined)} className="ml-1">×</button>
                </span>
              )}
              {filters.location && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full text-sm">
                  <MapPin className="w-3 h-3" />
                  Local: {filters.location}
                  <button onClick={() => handleFilterChange('location', undefined)} className="ml-1">×</button>
                </span>
              )}
              <button
                onClick={clearFilters}
                className="px-3 py-1 text-sm text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
              >
                Limpar todos
              </button>
            </div>
          )}
        </div>

        {/* Results Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {filters.query ? `Resultados para "${filters.query}"` : 'Pesquisa'}
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {totalResults > 0 ? `${totalResults} resultado${totalResults !== 1 ? 's' : ''} encontrado${totalResults !== 1 ? 's' : ''}` : 'Nenhum resultado'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={filters.sort_by}
              onChange={e => handleFilterChange('sort_by', e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {SORT_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${
                showFilters ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 border-primary-300 dark:border-primary-700' : ''
              }`}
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
                <h3 className="font-semibold text-gray-900 dark:text-white">Filtros avançados</h3>
                <button onClick={clearFilters} className="text-sm text-primary-600 dark:text-primary-400 hover:underline">
                  Limpar todos
                </button>
              </div>

              <div className="grid md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Categoria</label>
                  <select
                    value={filters.category || ''}
                    onChange={e => handleFilterChange('category', e.target.value || undefined)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="">Todas</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Autor</label>
                  <input
                    type="text"
                    value={filters.author || ''}
                    onChange={e => handleFilterChange('author', e.target.value || undefined)}
                    placeholder="@username"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tag</label>
                  <input
                    type="text"
                    value={filters.tag || ''}
                    onChange={e => handleFilterChange('tag', e.target.value || undefined)}
                    placeholder="#tag"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    list="tag-suggestions"
                  />
                  <datalist id="tag-suggestions">
                    {popularTags.map(tag => (
                      <option key={tag.id} value={tag.name} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Localização</label>
                  <input
                    type="text"
                    value={filters.location || ''}
                    onChange={e => handleFilterChange('location', e.target.value || undefined)}
                    placeholder="Cidade, Estado"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Popular Tags */}
        {!filters.query && popularTags.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Tags populares</h3>
            <div className="flex flex-wrap gap-2">
              {popularTags.slice(0, 15).map(tag => (
                <button
                  key={tag.id}
                  onClick={() => handleFilterChange('tag', tag.name)}
                  className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full text-sm hover:bg-primary-100 dark:hover:bg-primary-900/30 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                >
                  #{tag.name} <span className="text-xs opacity-60 ml-1">({tag.usage_count})</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Search Results */}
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
              <SearchIcon className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Nenhum resultado encontrado</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              {filters.query ? `Não encontramos resultados para "${filters.query}"` : 'Digite algo para pesquisar'}
            </p>
            {filters.query && (
              <div className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
                <p>• Tente termos mais genéricos</p>
                <p>• Verifique a ortografia</p>
                <p>• Remova filtros ativos</p>
              </div>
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
                <PostCard post={post} />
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
                    Carregar mais resultados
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

function PostCard({ post }: { post: Post }) {
  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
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
                  <Play className="w-5 h-5" />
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

