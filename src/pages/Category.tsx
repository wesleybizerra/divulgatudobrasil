import { Link, useParams, useNavigate } from 'react-router-dom';
import { Play, Smartphone, Zap, Star, Plus, Loader2, LayoutGrid, ArrowLeft, ChevronDown, LayoutList, Filter } from 'lucide-react';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useSupabase } from '../contexts/SupabaseContext';
import { postsService, categoriesService } from '../services/supabase';
import type { Post, Category as CategoryType } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageSquare, Globe } from 'lucide-react';
import { CinematicBackground } from '../components/CinematicBackground';

type SortOption = 'recent' | 'popular' | 'trending' | 'most_liked' | 'most_commented';
type ViewMode = 'grid' | 'list';

function getVideoTypeIcon(type?: string) {
  switch (type) {
    case 'youtube': return <Play className="w-4 h-4" />;
    case 'shorts': return <Smartphone className="w-4 h-4" />;
    case 'live': return <Zap className="w-4 h-4" />;
    default: return <Play className="w-4 h-4" />;
  }
}

function formatNumber(num: number) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}

function PostCard({ post, viewMode = 'grid' }: { post: Post; viewMode?: ViewMode }) {
  if (viewMode === 'list') {
    return (
      <motion.article
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
        className="group relative"
      >
        <Link
          to={`/divulgacao/${post.slug}/${post.id}`}
          className="flex gap-4 p-4 bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50
            hover:border-primary-300/50 dark:hover:border-primary-700/50
            hover:shadow-lg hover:shadow-primary-500/10
            transition-all duration-300"
        >
          {post.featured_image_url && (
            <div className="relative flex-shrink-0 w-40 h-24 rounded-xl overflow-hidden bg-neutral-100 dark:bg-neutral-800">
              <img
                src={post.featured_image_url}
                alt={post.featured_image_alt || post.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
              {post.video_type && post.video_type !== 'none' && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <div className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-lg">
                    {getVideoTypeIcon(post.video_type)}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex-1 min-w-0 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                {post.category && (
                  <span
                    className="px-2 py-0.5 text-xs font-medium rounded-full text-white"
                    style={{ backgroundColor: post.category.color }}
                  >
                    {post.category.name}
                  </span>
                )}
                {post.is_sponsored && (
                  <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-amber-500 text-white">Patrocinado</span>
                )}
                {post.is_featured && (
                  <span className="flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-yellow-500 text-white">
                    <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                    Destaque
                  </span>
                )}
              </div>
              <h3 className="font-semibold text-neutral-950 dark:text-neutral-50 line-clamp-2 mb-1 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                {post.title}
              </h3>
              {post.description && (
                <p className="text-sm text-neutral-600 dark:text-neutral-400 line-clamp-1">{post.description}</p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 border-t border-neutral-200/50 dark:border-neutral-700/50">
              <div className="flex items-center gap-2">
                <Link to={`/perfil/${post.author?.username}`} className="block" aria-label={`Ver perfil de ${post.author?.display_name || post.author?.username}`}>
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                    <span className="text-white text-sm font-medium">
                      {post.author?.display_name?.[0] || post.author?.username?.[0] || 'U'}
                    </span>
                  </div>
                </Link>
                <Link to={`/perfil/${post.author?.username}`} className="text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors truncate max-w-[200px]">
                  {post.author?.display_name || post.author?.username}
                </Link>
                {post.author?.is_verified && (
                  <svg className="w-4 h-4 text-primary-500 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-label="Usuário verificado">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                  </svg>
                )}
              </div>

              <div className="flex items-center gap-3 sm:gap-4 text-sm text-neutral-500 dark:text-neutral-400">
                {post.view_count > 0 && (
                  <span className="flex items-center gap-1.5 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                    <Globe className="w-4 h-4" aria-hidden="true" />
                    {formatNumber(post.view_count)}
                  </span>
                )}
                <span className="flex items-center gap-1.5 group-hover:text-rose-500 transition-colors">
                  <Heart className="w-4 h-4" aria-hidden="true" />
                  {formatNumber(post.like_count)}
                </span>
                <span className="flex items-center gap-1.5 group-hover:text-accent-500 transition-colors">
                  <MessageSquare className="w-4 h-4" aria-hidden="true" />
                  {formatNumber(post.comment_count)}
                </span>
              </div>
            </div>
          </div>
        </Link>
      </motion.article>
    );
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="group relative"
      whileHover={{ y: -8, boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.25)' }}
    >
      <Link
        to={`/divulgacao/${post.slug}/${post.id}`}
        className="block group relative bg-white dark:bg-neutral-900 rounded-2xl overflow-hidden border border-neutral-200/50 dark:border-neutral-700/50
          hover:border-primary-300/50 dark:hover:border-primary-700/50
          transition-all duration-500 ease-out
          shadow-sm hover:shadow-2xl"
      >
        {post.featured_image_url && (
          <div className="relative aspect-video overflow-hidden bg-neutral-100 dark:bg-neutral-800">
            <img
              src={post.featured_image_url}
              alt={post.featured_image_alt || post.title}
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-out"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            {post.video_type && post.video_type !== 'none' && (
              <motion.div
                className="absolute inset-0 flex items-center justify-center"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              >
                <div className="w-16 h-16 rounded-full bg-white/95 backdrop-blur-sm flex items-center justify-center shadow-2xl">
                  {getVideoTypeIcon(post.video_type)}
                </div>
              </motion.div>
            )}

            <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
              {post.is_sponsored && (
                <motion.span
                  className="px-2.5 py-1 bg-amber-500/90 text-white text-xs font-semibold rounded-full backdrop-blur-sm"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  Patrocinado
                </motion.span>
              )}
              {post.is_featured && (
                <motion.div
                  className="flex items-center gap-1 px-2.5 py-1 bg-yellow-500/90 text-white text-xs font-semibold rounded-full backdrop-blur-sm"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                >
                  <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                  Destaque
                </motion.div>
              )}
            </div>

            {post.category && (
              <motion.div
                className="absolute bottom-3 left-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <span
                  className="px-2.5 py-1 text-xs font-semibold rounded-full text-white backdrop-blur-sm"
                  style={{ backgroundColor: post.category.color }}
                >
                  {post.category.name}
                </span>
              </motion.div>
            )}
          </div>
        )}

        <div className="p-4 lg:p-5">
          {post.category && !post.featured_image_url && (
            <motion.div
              className="mb-3 inline-block"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <span
                className="px-2.5 py-1 text-xs font-semibold rounded-full text-white"
                style={{ backgroundColor: post.category.color }}
              >
                {post.category.name}
              </span>
            </motion.div>
          )}

          <h3 className="font-semibold text-neutral-950 dark:text-neutral-50 line-clamp-2 mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors duration-300">
            {post.title}
          </h3>

          {post.description && (
            <p className="text-sm text-neutral-600 dark:text-neutral-400 line-clamp-2 mb-3 leading-relaxed">
              {post.description}
            </p>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-neutral-200/50 dark:border-neutral-700/50">
            <div className="flex items-center gap-2">
              <Link
                to={`/perfil/${post.author?.username}`}
                className="block group"
                aria-label={`Ver perfil de ${post.author?.display_name || post.author?.username}`}
              >
                <motion.div
                  className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 via-primary-600 to-secondary-600 flex items-center justify-center shadow-md group-hover:shadow-lg group-hover:shadow-primary-500/30 transition-all duration-300"
                  whileHover={{ scale: 1.05 }}
                >
                  <span className="text-white text-sm font-semibold">
                    {post.author?.display_name?.[0] || post.author?.username?.[0] || 'U'}
                  </span>
                </motion.div>
              </Link>
              <Link
                to={`/perfil/${post.author?.username}`}
                className="text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors line-clamp-1 max-w-[150px]"
              >
                {post.author?.display_name || post.author?.username}
              </Link>
              {post.author?.is_verified && (
                <svg className="w-4 h-4 text-primary-500 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-label="Usuário verificado">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </svg>
              )}
            </div>

            <div className="flex items-center gap-3 lg:gap-4 text-sm text-neutral-500 dark:text-neutral-400">
              {post.view_count > 0 && (
                <span className="flex items-center gap-1.5 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                  <Globe className="w-4 h-4" aria-hidden="true" />
                  {formatNumber(post.view_count)}
                </span>
              )}
              <span className="flex items-center gap-1.5 group-hover:text-rose-500 transition-colors">
                <Heart className="w-4 h-4" aria-hidden="true" />
                {formatNumber(post.like_count)}
              </span>
              <span className="flex items-center gap-1.5 group-hover:text-accent-500 transition-colors">
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
                {formatNumber(post.comment_count)}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

function PostSkeleton({ viewMode = 'grid' }: { viewMode?: ViewMode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="animate-pulse"
    >
      {viewMode === 'grid' ? (
        <article className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl overflow-hidden border border-neutral-200/50 dark:border-neutral-700/50">
          <div className="aspect-video bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700" />
          <div className="p-4 space-y-3">
            <div className="h-5 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-3/4" />
            <div className="h-4 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-1/2" />
            <div className="h-8 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-full" />
          </div>
        </article>
      ) : (
        <div className="flex gap-4 p-4 bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50">
          <div className="w-40 h-24 rounded-xl bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-5 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-1/3" />
            <div className="h-4 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-1/2" />
            <div className="h-4 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-full" />
          </div>
        </div>
      )}
    </motion.div>
  );
}

function EmptyState({ category, onCreatePost }: { category: CategoryType; onCreatePost: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="col-span-full text-center py-20 lg:py-28"
    >
      <motion.div
        className="w-24 h-24 mx-auto mb-6 rounded-2xl flex items-center justify-center"
        style={{ backgroundColor: `${category.color}20` }}
        initial={{ scale: 0.8, rotate: -10 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      >
        <LayoutGrid className="w-10 h-10" style={{ color: category.color }} aria-hidden="true" />
      </motion.div>
      <motion.h3
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-xl lg:text-2xl font-semibold text-neutral-950 dark:text-neutral-50 mb-3"
      >
        Nenhuma publicação em {category.name}
      </motion.h3>
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-neutral-600 dark:text-neutral-400 mb-6 max-w-md mx-auto"
      >
        Seja o primeiro a publicar em {category.name} e comece a compartilhar seu trabalho!
      </motion.p>
      <motion.button
        onClick={onCreatePost}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="inline-flex items-center gap-2 px-8 py-3.5 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-all duration-300 shadow-lg shadow-primary-500/25"
      >
        <Plus className="w-5 h-5" aria-hidden="true" />
        Criar publicação
      </motion.button>
    </motion.div>
  );
}

function SectionHeader({ title, subtitle, icon, action }: { title: string; subtitle?: string; icon?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mb-8 lg:mb-10"
    >
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          {icon && (
            <motion.div
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 mb-3"
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30, delay: 0.1 }}
            >
              {icon}
            </motion.div>
          )}
          <h2 className="text-2xl lg:text-3xl font-extrabold text-neutral-950 dark:text-neutral-50 tracking-tight bg-gradient-to-r from-neutral-950 via-neutral-800 to-primary-700 dark:from-neutral-50 dark:via-neutral-200 dark:to-primary-400 bg-clip-text text-transparent">
            {title}
          </h2>
          {subtitle && (
            <p className="text-lg text-neutral-600 dark:text-neutral-400 mt-2 max-w-xl">{subtitle}</p>
          )}
        </div>
        {action && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            {action}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

function SortSelect({ value, onChange }: { value: SortOption; onChange: (v: SortOption) => void }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={e => onChange(e.target.value as SortOption)}
        className="appearance-none px-4 py-3 pr-12 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50 rounded-2xl text-sm text-neutral-950 dark:text-neutral-50 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-transparent cursor-pointer shadow-lg transition-all duration-300 hover:border-primary-300/50 dark:hover:border-primary-700/50"
        aria-label="Ordenar publicações"
      >
        <option value="recent">Mais recentes</option>
        <option value="popular">Mais populares</option>
        <option value="trending">Em alta</option>
        <option value="most_liked">Mais curtidas</option>
        <option value="most_commented">Mais comentadas</option>
      </select>
      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-400">
        <ChevronDown className="w-4 h-4" aria-hidden="true" />
      </div>
    </div>
  );
}

function ViewModeToggle({ viewMode, onChange }: { viewMode: ViewMode; onChange: (mode: ViewMode) => void }) {
  return (
    <div className="flex bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-xl border border-neutral-200/50 dark:border-neutral-700/50 p-1" role="group" aria-label="Alternar visualização">
      <button
        onClick={() => onChange('grid')}
        className={viewMode === 'grid'
          ? 'p-2 rounded-lg bg-primary-600 text-white shadow transition-all duration-200'
          : 'p-2 rounded-lg text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-50 transition-all duration-200'}
        aria-label="Visualização em grade"
        aria-pressed={viewMode === 'grid'}
      >
        <LayoutGrid className="w-4 h-4" aria-hidden="true" />
      </button>
      <button
        onClick={() => onChange('list')}
        className={viewMode === 'list'
          ? 'p-2 rounded-lg bg-primary-600 text-white shadow transition-all duration-200'
          : 'p-2 rounded-lg text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-50 transition-all duration-200'}
        aria-label="Visualização em lista"
        aria-pressed={viewMode === 'list'}
      >
        <LayoutList className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}

function SubCategoryChip({ sub, index }: { sub: CategoryType; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -2 }}
    >
      <Link
        to={`/categoria/${sub.slug}`}
        className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm text-neutral-700 dark:text-neutral-300 rounded-full text-sm font-medium
          border border-neutral-200/50 dark:border-neutral-700/50
          hover:border-primary-300/50 dark:hover:border-primary-700/50
          hover:text-primary-700 dark:hover:text-primary-300
          hover:shadow-lg hover:shadow-primary-500/10
          transition-all duration-300"
      >
        {sub.name}
        <span className="px-2 py-0.5 text-xs bg-neutral-100 dark:bg-neutral-800 rounded-full text-neutral-500 dark:text-neutral-400">
          {sub.post_count.toLocaleString('pt-BR')}
        </span>
      </Link>
    </motion.div>
  );
}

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
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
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
      <div className="min-h-screen relative">
        <CinematicBackground intensity="subtle" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <SectionHeader
            title="Carregando categoria..."
            subtitle="Buscando publicações"
            icon={<LayoutGrid className="w-6 h-6 animate-spin" />}
          />
          <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
            {[1, 2, 3, 4, 5, 6].map(i => (
              <PostSkeleton key={i} viewMode={viewMode} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !category) {
    return (
      <div className="min-h-screen relative flex items-center justify-center">
        <CinematicBackground intensity="subtle" />
        <div className="relative z-10 max-w-md mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-red-50 dark:bg-red-900/30 flex items-center justify-center"
          >
            <LayoutGrid className="w-10 h-10 text-red-500" aria-hidden="true" />
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl lg:text-2xl font-semibold text-neutral-950 dark:text-neutral-50 mb-3"
          >
            Categoria não encontrada
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-neutral-600 dark:text-neutral-400 mb-6"
          >
            {error || 'A categoria solicitada não existe.'}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <motion.button
              onClick={handleRetry}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-all duration-300 shadow-lg shadow-primary-500/25"
            >
              <Loader2 className="w-5 h-5" aria-hidden="true" />
              Tentar novamente
            </motion.button>
            <motion.button
              onClick={handleBack}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm text-neutral-700 dark:text-neutral-300 rounded-xl font-semibold border border-neutral-200/50 dark:border-neutral-700/50 hover:border-primary-300/50 dark:hover:border-primary-700/50 transition-all duration-300"
            >
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
              Voltar às categorias
            </motion.button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      <CinematicBackground intensity="subtle" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Breadcrumb */}
        <motion.nav
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex items-center gap-2 text-sm text-neutral-500 dark:text-neutral-400 mb-8 lg:mb-10"
          aria-label="Navegação"
        >
          <Link to="/" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Início</Link>
          <ChevronDown className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          <Link to="/categorias" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Categorias</Link>
          <ChevronDown className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          <span className="text-neutral-950 dark:text-neutral-50 font-medium truncate max-w-[300px]">{category.name}</span>
        </motion.nav>

        {/* Category Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-10 lg:mb-12"
        >
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div
                className="flex-shrink-0 w-20 h-20 rounded-2xl flex items-center justify-center text-white text-3xl font-bold shadow-lg"
                style={{
                  background: `linear-gradient(135deg, ${category.color}, ${adjustColor(category.color, -20)})`,
                  boxShadow: `0 10px 30px -10px ${category.color}80`
                }}
              >
                {category.icon || <LayoutGrid className="w-10 h-10" aria-hidden="true" />}
              </div>
              <div>
                <h1 className="text-3xl lg:text-4xl font-extrabold text-neutral-950 dark:text-neutral-50 tracking-tight bg-gradient-to-r from-neutral-950 via-neutral-800 to-primary-700 dark:from-neutral-50 dark:via-neutral-200 dark:to-primary-400 bg-clip-text text-transparent">
                  {category.name}
                </h1>
                {category.description && (
                  <p className="text-lg text-neutral-600 dark:text-neutral-400 mt-2 max-w-xl">{category.description}</p>
                )}
                <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-neutral-600 dark:text-neutral-400">
                  <span className="flex items-center gap-1.5 font-medium">
                    <LayoutGrid className="w-4 h-4" aria-hidden="true" />
                    {category.post_count.toLocaleString('pt-BR')} publicações
                  </span>
                  <Link
                    to={`/categoria/${category.slug}`}
                    className="flex items-center gap-1.5 text-primary-600 dark:text-primary-400 hover:underline font-medium"
                  >
                    Ver todas
                    <ChevronDown className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>

            <Link
              to="/divulgar"
              className="flex-shrink-0 inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-primary-800 transition-all duration-300 shadow-lg shadow-primary-500/25 group"
            >
              <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" aria-hidden="true" />
              Publicar aqui
            </Link>
          </div>
        </motion.div>

        {/* Sub-categories */}
        {subCategories.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mb-10 lg:mb-12"
          >
            <SectionHeader
              title="Subcategorias"
              subtitle={`Encontre publicações mais específicas dentro de ${category.name}`}
              icon={<Filter className="w-5 h-5" />}
            />
            <div className="flex flex-wrap gap-2">
              {subCategories.map((sub, index) => (
                <SubCategoryChip key={sub.id} sub={sub} index={index} />
              ))}
            </div>
          </motion.div>
        )}

        {/* Posts Section */}
        <SectionHeader
          title={`Publicações em ${category.name}`}
          subtitle={`${posts.length} publicações${hasMore ? ' (carregando mais...)' : ''}`}
          icon={<LayoutGrid className="w-5 h-5" />}
          action={
            <div className="flex items-center gap-3">
              <SortSelect value={sortBy} onChange={handleSortChange} />
              <ViewModeToggle viewMode={viewMode} onChange={setViewMode as (mode: ViewMode) => void} />
            </div>
          }
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={sortBy + viewMode}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}
            role="list"
            aria-label="Lista de publicações"
          >
            {posts.length === 0 ? (
              <EmptyState category={category} onCreatePost={() => navigate('/divulgar')} />
            ) : (
              <>
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} viewMode={viewMode} />
                ))}

                {/* Load More Sentinel */}
                <div ref={sentinelRef} className="h-4" />
                {hasMore && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="col-span-full text-center py-8"
                  >
                    {isLoading ? (
                      <div className="inline-flex items-center gap-2 text-neutral-500 dark:text-neutral-400">
                        <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                        Carregando mais publicações...
                      </div>
                    ) : (
                      <motion.button
                        onClick={handleLoadMore}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="inline-flex items-center gap-2 px-8 py-3.5 bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm text-neutral-700 dark:text-neutral-300 rounded-xl font-semibold border border-neutral-200/50 dark:border-neutral-700/50 hover:border-primary-300/50 dark:hover:border-primary-700/50 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-700 dark:hover:text-primary-300 transition-all duration-300"
                      >
                        <ChevronDown className="w-5 h-5" aria-hidden="true" />
                        Carregar mais publicações
                      </motion.button>
                    )}
                  </motion.div>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Footer CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-16 lg:mt-20 text-center"
        >
          <p className="text-neutral-600 dark:text-neutral-400 mb-4">Quer ver seu trabalho aqui?</p>
          <Link
            to="/divulgar"
            className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-primary-800 transition-all duration-300 shadow-xl shadow-primary-500/25 group"
          >
            <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" aria-hidden="true" />
            Criar publicação em {category.name}
          </Link>
        </motion.div>
      </div>
    </div>
  );
}

function adjustColor(hex: string, amount: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.max(0, Math.min(255, (num >> 16) + amount));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amount));
  const b = Math.max(0, Math.min(255, (num & 0x0000FF) + amount));
  return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}