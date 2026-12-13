import { useEffect, useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, ChevronDown, Loader2, Grid, X, LayoutList } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { categoriesService } from '../services/supabase';
import type { Category } from '../types';
import { CinematicBackground } from '../components/CinematicBackground';

type SortOption = 'alphabetical' | 'alphabetical_desc' | 'posts_desc' | 'posts_asc' | 'recent';
type ViewMode = 'grid' | 'list';

const CATEGORY_ICONS: Record<string, string> = {
  youtube: 'Youtube',
  'redes-sociais': 'Instagram',
  entretenimento: 'Film',
  'filmes-series': 'Clapperboard',
  games: 'Gamepad2',
  tecnologia: 'Cpu',
  educacao: 'GraduationCap',
  musica: 'Music',
  humor: 'Smile',
  esportes: 'Trophy',
  noticias: 'Newspaper',
  negocios: 'Briefcase',
  empreendedorismo: 'Rocket',
  'marketing-digital': 'BarChart',
  produtos: 'Package',
  servicos: 'Wrench',
  moda: 'Shirt',
  beleza: 'Sparkles',
  alimentacao: 'Utensils',
  turismo: 'MapPin',
  arte: 'Palette',
  fotografia: 'Camera',
  design: 'PenTool',
  ebooks: 'BookOpen',
  cursos: 'BookOpen',
  eventos: 'Calendar',
  empregos: 'Briefcase',
  aplicativos: 'Smartphone',
  sites: 'Globe',
};

const iconComponents: Record<string, React.ComponentType<{ className?: string }>> = {
  Youtube: require('lucide-react').Youtube,
  Instagram: require('lucide-react').Instagram,
  Film: require('lucide-react').Film,
  Clapperboard: require('lucide-react').Clapperboard,
  Gamepad2: require('lucide-react').Gamepad2,
  Cpu: require('lucide-react').Cpu,
  GraduationCap: require('lucide-react').GraduationCap,
  Music: require('lucide-react').Music,
  Smile: require('lucide-react').Smile,
  Trophy: require('lucide-react').Trophy,
  Newspaper: require('lucide-react').Newspaper,
  Briefcase: require('lucide-react').Briefcase,
  Rocket: require('lucide-react').Rocket,
  BarChart: require('lucide-react').BarChart,
  Package: require('lucide-react').Package,
  Wrench: require('lucide-react').Wrench,
  Shirt: require('lucide-react').Shirt,
  Sparkles: require('lucide-react').Sparkles,
  Utensils: require('lucide-react').Utensils,
  MapPin: require('lucide-react').MapPin,
  Palette: require('lucide-react').Palette,
  Camera: require('lucide-react').Camera,
  PenTool: require('lucide-react').PenTool,
  BookOpen: require('lucide-react').BookOpen,
  Calendar: require('lucide-react').Calendar,
  Smartphone: require('lucide-react').Smartphone,
  Globe: require('lucide-react').Globe,
};

function getCategoryIcon(category: Category): React.ReactNode {
  if (category.icon) {
    return <span className="text-3xl" aria-hidden="true">{category.icon}</span>;
  }
  const iconKey = category.slug.toLowerCase().replace(/[^a-z0-9_]/g, '_');
  const iconName = CATEGORY_ICONS[iconKey];
  if (iconName && iconName in iconComponents) {
    const Icon = iconComponents[iconName];
    return <Icon className="w-7 h-7" aria-hidden="true" />;
  }
  return <Grid className="w-7 h-7" aria-hidden="true" />;
}

function CategoryCard({ category, index, isSearchResult = false, viewMode = 'grid' }: { category: Category; index: number; isSearchResult?: boolean; viewMode?: ViewMode }) {
  const colorWithOpacity = `${category.color}15`;

  if (viewMode === 'list') {
    return (
      <motion.article
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, delay: isSearchResult ? 0 : index * 0.03 }}
        className="group relative"
      >
        <Link
          to={`/categoria/${category.slug}`}
          className="flex items-center gap-4 p-4 bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50
            hover:border-primary-300/50 dark:hover:border-primary-700/50
            hover:shadow-lg hover:shadow-primary-500/10
            transition-all duration-300"
          aria-label={`Ver categoria ${category.name}, ${category.post_count} publicações`}
        >
          <div
            className="flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110"
            style={{ backgroundColor: colorWithOpacity, color: category.color }}
          >
            {getCategoryIcon(category)}
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-neutral-950 dark:text-neutral-50 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors truncate">
              {category.name}
            </h3>
            {category.description && (
              <p className="text-sm text-neutral-600 dark:text-neutral-400 line-clamp-1 mt-0.5 truncate">
                {category.description}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            <span className="text-sm font-medium text-neutral-600 dark:text-neutral-400 whitespace-nowrap">
              {category.post_count.toLocaleString('pt-BR')} pubs
            </span>
            <motion.div
              className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400"
              whileHover={{ scale: 1.1, rotate: 90 }}
            >
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            </motion.div>
          </div>
        </Link>
      </motion.article>
    );
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: isSearchResult ? 0 : index * 0.05 }}
      className="group relative"
    >
      <Link
        to={`/categoria/${category.slug}`}
        className="block group h-full"
        aria-label={`Ver categoria ${category.name}, ${category.post_count} publicações`}
      >
        <div
          className="relative aspect-[4/3] rounded-2xl overflow-hidden transition-all duration-500"
          style={{ backgroundColor: colorWithOpacity }}
        >
          <div
            className="absolute inset-0 flex items-center justify-center transition-all duration-500 group-hover:scale-110"
            style={{ color: category.color }}
          >
            {getCategoryIcon(category)}
          </div>

          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-white/90">
                {category.post_count.toLocaleString('pt-BR')} publicações
              </span>
              <motion.div
                className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                whileHover={{ scale: 1.1 }}
              >
                <ChevronDown className="w-4 h-4 text-white" aria-hidden="true" />
              </motion.div>
            </div>
          </div>

          {category.post_count === 0 && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
              <span className="text-white/70 text-sm font-medium">Sem publicações</span>
            </div>
          )}
        </div>

        <div className="pt-4 px-1">
          <h3 className="font-semibold text-neutral-950 dark:text-neutral-50 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors line-clamp-1">
            {category.name}
          </h3>
          {category.description && (
            <p className="text-sm text-neutral-600 dark:text-neutral-400 line-clamp-2 mt-1">
              {category.description}
            </p>
          )}
        </div>
      </Link>
    </motion.article>
  );
}

function CategorySkeleton({ index, viewMode = 'grid' }: { index: number; viewMode?: ViewMode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="animate-pulse"
    >
      {viewMode === 'grid' ? (
        <>
          <div className="aspect-[4/3] rounded-2xl bg-gradient-to-br from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700" />
          <div className="pt-4 px-1 space-y-2">
            <div className="h-5 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-3/4" />
            <div className="h-4 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-1/2" />
            <div className="h-4 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-5/6" />
          </div>
        </>
      ) : (
        <div className="flex items-center gap-4 p-4 bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-5 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-1/3" />
            <div className="h-4 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-1/2" />
          </div>
          <div className="w-20 h-5 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded flex-shrink-0" />
        </div>
      )}
    </motion.div>
  );
}

function EmptyState({ message, icon: IconComponent }: { message: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="col-span-full text-center py-20 lg:py-28"
    >
      <motion.div
        className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center"
        initial={{ scale: 0.8, rotate: -10 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      >
        <IconComponent className="w-12 h-12 text-neutral-400 dark:text-neutral-500" aria-hidden="true" />
      </motion.div>
      <motion.h3
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-lg lg:text-xl font-semibold text-neutral-950 dark:text-neutral-50 mb-3"
      >
        Nenhuma categoria encontrada
      </motion.h3>
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-neutral-600 dark:text-neutral-400 max-w-md mx-auto"
      >
        {message}
      </motion.p>
    </motion.div>
  );
}

function SearchInput({ value, onChange, onClear }: { value: string; onChange: (v: string) => void; onClear: () => void }) {
  return (
    <div className="relative group">
      <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400 group-focus-within:text-primary-500 transition-colors" aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="Buscar categorias por nome, descrição ou slug..."
        className="w-full pl-14 pr-14 py-4 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50
          focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-transparent
          text-neutral-950 dark:text-neutral-50 placeholder-neutral-500 text-base
          rounded-2xl shadow-lg transition-all duration-300
          group-hover:border-primary-300/50 dark:group-hover:border-primary-700/50"
        aria-label="Buscar categorias"
        autoComplete="off"
        spellCheck={false}
      />
      {value && (
        <button
          onClick={onClear}
          className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-xl text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all duration-200"
          aria-label="Limpar busca"
        >
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }}>
            <X className="w-5 h-5" />
          </motion.span>
        </button>
      )}
    </div>
  );
}

function SortSelect({ value, onChange }: { value: SortOption; onChange: (v: SortOption) => void }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={e => onChange(e.target.value as SortOption)}
        className="appearance-none px-4 py-3.5 pr-12 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50 rounded-2xl text-sm text-neutral-950 dark:text-neutral-50 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-transparent cursor-pointer shadow-lg transition-all duration-300 hover:border-primary-300/50 dark:hover:border-primary-700/50"
        aria-label="Ordenar categorias"
      >
        <option value="alphabetical">Ordem alfabética (A-Z)</option>
        <option value="alphabetical_desc">Ordem alfabética (Z-A)</option>
        <option value="posts_desc">Mais publicações</option>
        <option value="posts_asc">Menos publicações</option>
        <option value="recent">Mais recentes</option>
      </select>
      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-400">
        <ChevronDown className="w-4 h-4" aria-hidden="true" />
      </div>
    </div>
  );
}

function StatsBar({ total, filtered, hasSearch, viewMode, onViewModeChange }: {
  total: number;
  filtered: number;
  hasSearch: boolean;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-neutral-600 dark:text-neutral-400">
      <span>
        {hasSearch
          ? `Mostrando ${filtered.toLocaleString('pt-BR')} de ${total.toLocaleString('pt-BR')} categorias`
          : `${total.toLocaleString('pt-BR')} categorias disponíveis`}
      </span>
      <div className="flex items-center gap-2">
        <span className="hidden sm:inline">Visualização:</span>
        <div className="flex bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-xl border border-neutral-200/50 dark:border-neutral-700/50 p-1">
          <button
            onClick={() => onViewModeChange('grid')}
            className={viewMode === 'grid'
              ? 'p-2 rounded-lg bg-primary-600 text-white shadow transition-all duration-200'
              : 'p-2 rounded-lg text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-50 transition-all duration-200'}
            aria-label="Visualização em grade"
            aria-pressed={viewMode === 'grid'}
          >
            <Grid className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            onClick={() => onViewModeChange('list')}
            className={viewMode === 'list'
              ? 'p-2 rounded-lg bg-primary-600 text-white shadow transition-all duration-200'
              : 'p-2 rounded-lg text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-50 transition-all duration-200'}
            aria-label="Visualização em lista"
            aria-pressed={viewMode === 'list'}
          >
            <LayoutList className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

function SectionHeader({ title, subtitle, icon }: { title: string; subtitle?: string; icon?: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mb-10 lg:mb-12"
    >
      <div className="flex items-start gap-4">
        {icon && (
          <motion.div
            className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400"
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30, delay: 0.1 }}
          >
            {icon}
          </motion.div>
        )}
        <div>
          <h1 className="text-3xl lg:text-4xl font-extrabold text-neutral-950 dark:text-neutral-50 tracking-tight bg-gradient-to-r from-neutral-950 via-neutral-800 to-primary-700 dark:from-neutral-50 dark:via-neutral-200 dark:to-primary-400 bg-clip-text text-transparent">
            {title}
          </h1>
          {subtitle && (
            <p className="text-lg text-neutral-600 dark:text-neutral-400 mt-2 max-w-xl">{subtitle}</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('alphabetical');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await categoriesService.getAll();
      if (response.error) {
        setError(response.error.message);
        setCategories([]);
      } else {
        setCategories(response.data || []);
      }
    } catch (err) {
      setError('Erro ao carregar categorias. Tente novamente.');
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const filteredCategories = useMemo(() => {
    let result = [...categories];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(cat =>
        cat.name.toLowerCase().includes(query) ||
        cat.description?.toLowerCase().includes(query) ||
        cat.slug.toLowerCase().includes(query)
      );
    }

    switch (sortBy) {
      case 'alphabetical':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'alphabetical_desc':
        result.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'posts_desc':
        result.sort((a, b) => b.post_count - a.post_count);
        break;
      case 'posts_asc':
        result.sort((a, b) => a.post_count - b.post_count);
        break;
      case 'recent':
        result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        break;
    }

    return result;
  }, [categories, searchQuery, sortBy]);

  const handleRetry = () => {
    loadCategories();
  };

  if (loading) {
    return (
      <div className="min-h-screen relative">
        <CinematicBackground intensity="subtle" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <SectionHeader
            title="Categorias"
            subtitle="Carregando categorias..."
            icon={<Grid className="w-6 h-6" />}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => (
              <CategorySkeleton key={i} index={i} viewMode={viewMode} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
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
            <Loader2 className="w-12 h-12 text-red-500" aria-hidden="true" />
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl lg:text-2xl font-semibold text-neutral-950 dark:text-neutral-50 mb-3"
          >
            Erro ao carregar categorias
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-neutral-600 dark:text-neutral-400 mb-6"
          >
            {error}
          </motion.p>
          <motion.button
            onClick={handleRetry}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-all duration-300 shadow-lg shadow-primary-500/25"
          >
            <Loader2 className="w-5 h-5" aria-hidden="true" />
            Tentar novamente
          </motion.button>
        </div>
      </div>
    );
  }

  const hasSearch = searchQuery.trim().length > 0;
  const totalCategories = categories.length;
  const filteredCount = filteredCategories.length;

  return (
    <div className="min-h-screen relative">
      <CinematicBackground intensity="subtle" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        {/* Header */}
        <SectionHeader
          title="Categorias"
          subtitle="Explore todas as categorias disponíveis e encontre conteúdos do seu interesse"
          icon={<Grid className="w-6 h-6" />}
        />

        {/* Search & Sort Bar */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-8 lg:mb-10 flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between"
        >
          <motion.div className="flex-1 max-w-xl" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}>
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              onClear={() => setSearchQuery('')}
            />
          </motion.div>
          <motion.div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
            <SortSelect value={sortBy} onChange={setSortBy} />
            <StatsBar
              total={totalCategories}
              filtered={filteredCount}
              hasSearch={hasSearch}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
            />
          </motion.div>
        </motion.div>

        {/* Categories Grid/List */}
        <AnimatePresence mode="wait">
          <motion.div
            key={searchQuery + sortBy + viewMode}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className={viewMode === 'grid'
              ? 'grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5'
              : 'grid gap-6 grid-cols-1'}
            role="list"
            aria-label="Lista de categorias"
          >
            {filteredCategories.length === 0 ? (
              <EmptyState
                message={hasSearch
                  ? `Nenhuma categoria encontrada para "${searchQuery}". Tente outro termo ou limpe a busca.`
                  : 'Nenhuma categoria cadastrada no momento.'}
                icon={hasSearch ? Search : Grid}
              />
            ) : (
              filteredCategories.map((category, index) => (
                <CategoryCard
                  key={category.id}
                  category={category}
                  index={index}
                  isSearchResult={hasSearch}
                  viewMode={viewMode}
                />
              ))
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
          <p className="text-neutral-600 dark:text-neutral-400 mb-4">Não encontrou o que procura?</p>
          <Link
            to="/divulgar"
            className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-primary-800 transition-all duration-300 shadow-xl shadow-primary-500/25 group"
          >
            <Grid className="w-5 h-5 group-hover:rotate-12 transition-transform" aria-hidden="true" />
            Criar nova publicação
          </Link>
        </motion.div>
      </div>
    </div>
  );
}

export default Categories;