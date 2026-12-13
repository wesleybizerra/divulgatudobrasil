import { useEffect, useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, ChevronDown, Loader2, Grid, X } from 'lucide-react';
import { categoriesService } from '../services/supabase';
import type { Category } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

type SortOption = 'alphabetical' | 'alphabetical_desc' | 'posts_desc' | 'posts_asc' | 'recent';

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  tecnologia: <Grid className="w-6 h-6" />,
  geral: <Grid className="w-6 h-6" />,
  noticias: <Grid className="w-6 h-6" />,
  esportes: <Grid className="w-6 h-6" />,
  entretenimento: <Grid className="w-6 h-6" />,
  jogos: <Grid className="w-6 h-6" />,
  musica: <Grid className="w-6 h-6" />,
  filmes: <Grid className="w-6 h-6" />,
  series: <Grid className="w-6 h-6" />,
  livros: <Grid className="w-6 h-6" />,
  arte: <Grid className="w-6 h-6" />,
  design: <Grid className="w-6 h-6" />,
  fotografia: <Grid className="w-6 h-6" />,
  video: <Grid className="w-6 h-6" />,
  programacao: <Grid className="w-6 h-6" />,
  desenvolvimento: <Grid className="w-6 h-6" />,
  inteligencia_artificial: <Grid className="w-6 h-6" />,
  ciencia: <Grid className="w-6 h-6" />,
  educacao: <Grid className="w-6 h-6" />,
  saude: <Grid className="w-6 h-6" />,
  fitness: <Grid className="w-6 h-6" />,
  beleza: <Grid className="w-6 h-6" />,
  moda: <Grid className="w-6 h-6" />,
  comida: <Grid className="w-6 h-6" />,
  viagem: <Grid className="w-6 h-6" />,
  carros: <Grid className="w-6 h-6" />,
  motos: <Grid className="w-6 h-6" />,
  imoveis: <Grid className="w-6 h-6" />,
  empregos: <Grid className="w-6 h-6" />,
  negocios: <Grid className="w-6 h-6" />,
  financas: <Grid className="w-6 h-6" />,
};

function getCategoryIcon(category: Category): React.ReactNode {
  if (category.icon) {
    return <span className="text-2xl">{category.icon}</span>;
  }
  const iconKey = category.slug.toLowerCase().replace(/[^a-z0-9_]/g, '_');
  return CATEGORY_ICONS[iconKey] || <Grid className="w-6 h-6" />;
}

function CategoryCard({ category, index, isSearchResult = false }: { category: Category; index: number; isSearchResult?: boolean }) {
  const colorWithOpacity = `${category.color}15`;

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
          className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-gradient-to-br transition-all duration-500"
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
              <span className="text-sm font-medium text-white/90">{category.post_count.toLocaleString()} publicações</span>
              <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <ChevronDown className="w-4 h-4 text-white" />
              </div>
            </div>
          </div>

          {category.post_count === 0 && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
              <span className="text-white/70 text-sm font-medium">Sem publicações</span>
            </div>
          )}
        </div>

        <div className="pt-4 px-1">
          <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors line-clamp-1">
            {category.name}
          </h3>
          {category.description && (
            <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mt-1">
              {category.description}
            </p>
          )}
        </div>
      </Link>
    </motion.article>
  );
}

function CategorySkeleton({ index }: { index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="animate-pulse"
    >
      <div className="aspect-[4/3] rounded-2xl bg-gradient-to-br from-gray-200 via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-800 dark:to-gray-700" />
      <div className="pt-4 px-1 space-y-2">
        <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-5/6" />
      </div>
    </motion.div>
  );
}

function EmptyState({ message, icon: IconComponent }: { message: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <div className="col-span-full text-center py-20">
      <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
        <IconComponent className="w-10 h-10 text-gray-400 dark:text-gray-500" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Nenhuma categoria encontrada</h3>
      <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">{message}</p>
    </div>
  );
}

function SearchInput({ value, onChange, onClear }: { value: string; onChange: (v: string) => void; onClear: () => void }) {
  return (
    <div className="relative">
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="Buscar categorias..."
        className="w-full pl-12 pr-12 py-3.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
        aria-label="Buscar categorias"
      />
      {value && (
        <button
          onClick={onClear}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          aria-label="Limpar busca"
        >
          <X className="w-4 h-4 text-gray-500" />
        </button>
      )}
    </div>
  );
}

function SortSelect({ value, onChange }: { value: SortOption; onChange: (v: SortOption) => void }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value as SortOption)}
      className="px-4 py-3.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none bg-no-repeat bg-right pr-10 cursor-pointer"
      style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundPosition: 'right 0.75rem center', backgroundSize: '1rem' }}
      aria-label="Ordenar categorias"
    >
      <option value="alphabetical">Ordem alfabética (A-Z)</option>
      <option value="alphabetical_desc">Ordem alfabética (Z-A)</option>
      <option value="posts_desc">Mais publicações</option>
      <option value="posts_asc">Menos publicações</option>
      <option value="recent">Mais recentes</option>
    </select>
  );
}

function StatsBar({ total, filtered, hasSearch }: { total: number; filtered: number; hasSearch: boolean }) {
  return (
    <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
      <span>
        {hasSearch
          ? `Mostrando ${filtered} de ${total} categorias`
          : `${total} categorias disponíveis`}
      </span>
      <span className="flex items-center gap-1">
        <Grid className="w-4 h-4" />
        Grade responsiva
      </span>
    </div>
  );
}

export function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'alphabetical' | 'alphabetical_desc' | 'posts_desc' | 'posts_asc' | 'recent'>('alphabetical');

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
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mb-10">
            <div className="h-8 w-64 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-4" />
            <div className="h-4 w-96 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => (
              <CategorySkeleton key={i} index={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="max-w-md mx-auto px-4 text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-red-50 dark:bg-red-900/30 flex items-center justify-center">
            <Loader2 className="w-10 h-10 text-red-500" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Erro ao carregar categorias</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{error}</p>
          <button
            onClick={handleRetry}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
          >
            <Loader2 className="w-5 h-5" />
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  const hasSearch = searchQuery.trim().length > 0;
  const totalCategories = categories.length;
  const filteredCount = filteredCategories.length;

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-10">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-3">
              Categorias
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-3xl">
              Explore todas as categorias disponíveis e encontre conteúdos do seu interesse.
              {totalCategories > 0 && <span className="ml-2 text-primary-600 dark:text-primary-400 font-medium">({totalCategories} categorias)</span>}
            </p>
          </motion.div>
        </div>

        {/* Search & Sort Bar */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-8 flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between"
        >
          <div className="flex-1 max-w-xl">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              onClear={() => setSearchQuery('')}
            />
          </div>
          <div className="flex items-center gap-3">
            <SortSelect value={sortBy} onChange={setSortBy} />
            <StatsBar total={totalCategories} filtered={filteredCount} hasSearch={hasSearch} />
          </div>
        </motion.div>

        {/* Categories Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={searchQuery + sortBy}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6"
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
          className="mt-16 text-center"
        >
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Não encontrou o que procura?
          </p>
          <Link
            to="/divulgar"
            className="inline-flex items-center gap-2 px-8 py-4 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-all hover:shadow-lg hover:shadow-primary-500/25"
          >
            <Grid className="w-5 h-5" />
            Criar nova publicação
          </Link>
        </motion.div>
      </div>
    </main>
  );
}

export default Categories;