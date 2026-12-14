import { useState, useEffect } from 'react';
import { useSupabase } from '../../contexts/SupabaseContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Trash2, Edit, Plus, XCircle, ChevronDown, LayoutGrid } from 'lucide-react';
import { useToast } from '../../components/ui/Toaster';
import { adminService } from '../../services/supabase';

interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  color: string | null;
  parent_id: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  posts_count: number;
  children: AdminCategory[];
}

function CategoryRow({ cat, level = 0, index, onEdit, onDelete, onViewChildren }: {
  cat: AdminCategory;
  level: number;
  index: number;
  onEdit: () => void;
  onDelete: () => void;
  onViewChildren?: () => void;
}) {
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const hasChildren = cat.children && cat.children.length > 0;

  return (
    <motion.tr
      key={cat.id}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.03 }}
      className="hover:bg-neutral-50 dark:hover:bg-neutral-900/50 transition-colors"
    >
      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          {level > 0 && (
            <span className="text-neutral-400 font-mono">{'└─ '.repeat(level)}</span>
          )}
          {cat.icon && (
            <span className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: cat.color || '#8B5CF6' }}>
              <i className={`text-white text-lg ${cat.icon}`} aria-hidden="true" />
            </span>
          )}
          <div className="min-w-0">
            <p className="font-semibold text-neutral-950 dark:text-neutral-50 truncate">{cat.name}</p>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 truncate font-mono">/{cat.slug}/</p>
          </div>
        </div>
      </td>
      <td className="px-5 py-4 hidden md:table-cell text-neutral-600 dark:text-neutral-400 text-sm max-w-xs truncate">
        {cat.description || '—'}
      </td>
      <td className="px-5 py-4 hidden lg:table-cell text-center">
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
          <LayoutGrid className="w-3 h-3" aria-hidden="true" />
          {cat.posts_count} posts
        </span>
      </td>
      <td className="px-5 py-4">
        <span className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium ${cat.is_active
          ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
          : 'bg-neutral-100 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300'
        }`}>
          {cat.is_active ? 'Ativa' : 'Inativa'}
        </span>
      </td>
      <td className="px-5 py-4 hidden md:table-cell text-sm text-neutral-500 dark:text-neutral-400 whitespace-nowrap">
        {formatDate(cat.created_at)}
      </td>
      <td className="px-5 py-4">
        <div className="flex items-center justify-end gap-1">
          <button
            onClick={onEdit}
            className="p-2.5 text-primary-600 hover:bg-primary-100 dark:hover:bg-primary-900/30 rounded-xl transition-all duration-200"
            title="Editar"
            aria-label="Editar categoria"
          >
            <Edit className="w-4.5 h-4.5" aria-hidden="true" />
          </button>
          {hasChildren && (
            <button
              onClick={onViewChildren}
              className="p-2.5 text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition-all duration-200"
              title="Ver subcategorias"
              aria-label="Ver subcategorias"
            >
              <ChevronDown className="w-4.5 h-4.5" aria-hidden="true" />
            </button>
          )}
          <button
            onClick={onDelete}
            className="p-2.5 text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-900/30 rounded-xl transition-all duration-200"
            title="Excluir"
            aria-label="Excluir categoria"
          >
            <Trash2 className="w-4.5 h-4.5" aria-hidden="true" />
          </button>
        </div>
      </td>
    </motion.tr>
  );
}

function CategoryFormModal({ isOpen, onClose, editingCategory, categories, onSubmit, isSubmitting }: {
  isOpen: boolean;
  onClose: () => void;
  editingCategory: AdminCategory | null;
  categories: AdminCategory[];
  onSubmit: (e: React.FormEvent) => void;
  isSubmitting: boolean;
}) {
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    icon: '',
    color: '#8B5CF6',
    parent_id: '',
    is_active: true,
    sort_order: 0,
  });

  useEffect(() => {
    if (editingCategory) {
      setFormData({
        name: editingCategory.name,
        slug: editingCategory.slug,
        description: editingCategory.description || '',
        icon: editingCategory.icon || '',
        color: editingCategory.color || '#8B5CF6',
        parent_id: editingCategory.parent_id || '',
        is_active: editingCategory.is_active,
        sort_order: editingCategory.sort_order,
      });
    } else {
      setFormData({
        name: '',
        slug: '',
        description: '',
        icon: '',
        color: '#8B5CF6',
        parent_id: '',
        is_active: true,
        sort_order: 0,
      });
    }
  }, [editingCategory, isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="bg-white dark:bg-neutral-950 rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-5 lg:p-6 border-b border-neutral-200/50 dark:border-neutral-700/50 flex items-center justify-between">
              <h2 className="text-xl lg:text-2xl font-extrabold text-neutral-950 dark:text-neutral-50">
                {editingCategory ? 'Editar categoria' : 'Nova categoria'}
              </h2>
              <button onClick={onClose} className="p-2 text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
                <XCircle className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={onSubmit} className="p-5 lg:p-6 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-2">Nome</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50 rounded-xl text-sm text-neutral-950 dark:text-neutral-50 placeholder-neutral-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-transparent transition-all duration-300"
                  required
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-2">Slug</label>
                <input
                  type="text"
                  value={formData.slug}
                  onChange={e => setFormData({ ...formData, slug: e.target.value })}
                  className="w-full px-4 py-3 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50 rounded-xl text-sm text-neutral-950 dark:text-neutral-50 placeholder-neutral-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-transparent transition-all duration-300"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-2">Descrição</label>
                <textarea
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50 rounded-xl text-sm text-neutral-950 dark:text-neutral-50 placeholder-neutral-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-transparent resize-none transition-all duration-300"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-2">Ícone (classe Lucide)</label>
                <input
                  type="text"
                  value={formData.icon}
                  onChange={e => setFormData({ ...formData, icon: e.target.value })}
                  placeholder="ex: code, youtube, film, gamepad2"
                  className="w-full px-4 py-3 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50 rounded-xl text-sm text-neutral-950 dark:text-neutral-50 placeholder-neutral-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-transparent transition-all duration-300"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-2">Cor</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={formData.color}
                    onChange={e => setFormData({ ...formData, color: e.target.value })}
                    className="w-12 h-12 rounded-xl border border-neutral-200/50 dark:border-neutral-700/50 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={formData.color}
                    onChange={e => setFormData({ ...formData, color: e.target.value })}
                    className="flex-1 px-4 py-3 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50 rounded-xl text-sm text-neutral-950 dark:text-neutral-50 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-transparent transition-all duration-300"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-2">Categoria pai</label>
                <select
                  value={formData.parent_id}
                  onChange={e => setFormData({ ...formData, parent_id: e.target.value })}
                  className="w-full px-4 py-3 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50 rounded-xl text-sm text-neutral-950 dark:text-neutral-50 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-transparent cursor-pointer appearance-none bg-no-repeat pr-10"
                  style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundPosition: 'right 0.75rem center', backgroundSize: '1rem' }}
                >
                  <option value="">Nenhuma (categoria principal)</option>
                  {categories.flatMap(cat => [
                    <option key={cat.id} value={cat.id}>{cat.name}</option>,
                    ...(cat.children?.map(child => (
                      <option key={child.id} value={child.id}>└─ {child.name}</option>
                    )) || [])
                  ])}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-2">Ordem</label>
                <input
                  type="number"
                  value={formData.sort_order}
                  onChange={e => setFormData({ ...formData, sort_order: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-3 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50 rounded-xl text-sm text-neutral-950 dark:text-neutral-50 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-transparent transition-all duration-300"
                />
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={formData.is_active}
                  onChange={e => setFormData({ ...formData, is_active: e.target.checked })}
                  className="w-5 h-5 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                />
                <label htmlFor="is_active" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Ativa</label>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-neutral-200/50 dark:border-neutral-700/50">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2.5 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl text-neutral-700 dark:text-neutral-300 rounded-xl font-semibold border border-neutral-200/50 dark:border-neutral-700/50 hover:border-primary-300/50 dark:hover:border-primary-700/50 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-700 dark:hover:text-primary-300 transition-all duration-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-primary-800 transition-all duration-300 shadow-lg shadow-primary-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Salvando...' : (editingCategory ? 'Atualizar' : 'Criar')}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function AdminCategories() {
  const { supabase } = useSupabase();
  const { toast } = useToast();
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<AdminCategory | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      setIsLoading(true);
      try {
        // Fetch all categories with post counts
        const { data: categoriesData, error: categoriesError } = await supabase
          .from('categories')
          .select('*')
          .order('sort_order', { ascending: true });

        if (categoriesError) throw categoriesError;

        // Fetch post counts for all categories
        const { data: postCountsData, error: countsError } = await supabase
          .from('posts')
          .select('category_id')
          .eq('status', 'published');

        if (countsError) throw countsError;

        const countsMap = new Map<string, number>();
        (postCountsData || []).forEach(post => {
          if (post.category_id) {
            countsMap.set(post.category_id, (countsMap.get(post.category_id) || 0) + 1);
          }
        });

        // Build category tree
        const categoryMap = new Map<string, AdminCategory>();
        (categoriesData || []).forEach(cat => {
          categoryMap.set(cat.id, {
            ...cat,
            icon: cat.icon || 'layout-grid',
            color: cat.color || '#8B5CF6',
            posts_count: countsMap.get(cat.id) || 0,
            children: [],
          });
        });

        const rootCategories: AdminCategory[] = [];
        categoryMap.forEach(cat => {
          if (cat.parent_id && categoryMap.has(cat.parent_id)) {
            const parent = categoryMap.get(cat.parent_id)!;
            parent.children.push(cat);
          } else {
            rootCategories.push(cat);
          }
        });

        // Sort children by sort_order
        rootCategories.forEach(cat => {
          cat.children.sort((a, b) => a.sort_order - b.sort_order);
        });
        rootCategories.sort((a, b) => a.sort_order - b.sort_order);

        setCategories(rootCategories);
      } catch (error) {
        console.error('Error fetching categories:', error);
        toast({ type: 'error', title: 'Erro ao carregar categorias' });
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, [supabase, toast]);

  const filteredCategories = categories.filter(cat => {
    const matchesSearch = cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cat.slug.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const resetForm = () => {
    setEditingCategory(null);
  };

  const handleEdit = (category: AdminCategory) => {
    setEditingCategory(category);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const formData = new FormData(e.currentTarget as HTMLFormElement);
      const formDataObj: Record<string, any> = {};
      formData.forEach((value, key) => {
        formDataObj[key] = value;
      });

      // Convert checkbox to boolean
      formDataObj.is_active = formDataObj.is_active === 'on';
      // Convert sort_order to number
      formDataObj.sort_order = parseInt(formDataObj.sort_order) || 0;
      // Convert empty parent_id to null
      if (formDataObj.parent_id === '') formDataObj.parent_id = null;

      if (editingCategory) {
        const { error } = await adminService.updateCategory(editingCategory.id, {
          name: formDataObj.name,
          slug: formDataObj.slug,
          description: formDataObj.description,
          parent_id: formDataObj.parent_id,
          sort_order: formDataObj.sort_order,
          is_active: formDataObj.is_active,
          icon: formDataObj.icon,
          color: formDataObj.color,
        });

        if (error) throw error;

        toast({ type: 'success', title: 'Categoria atualizada' });
      } else {
        const { error } = await adminService.createCategory({
          name: formDataObj.name,
          slug: formDataObj.slug,
          description: formDataObj.description,
          parent_id: formDataObj.parent_id,
          sort_order: formDataObj.sort_order,
          icon: formDataObj.icon,
          color: formDataObj.color,
        });

        if (error) throw error;

        toast({ type: 'success', title: 'Categoria criada' });
      }

      resetForm();
      setShowForm(false);

      // Refresh categories
      const { data: refreshedData } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true });

      if (refreshedData) {
        // Re-fetch post counts
        const { data: postCountsData } = await supabase
          .from('posts')
          .select('category_id')
          .eq('status', 'published');

        const countsMap = new Map<string, number>();
        (postCountsData || []).forEach(post => {
          if (post.category_id) {
            countsMap.set(post.category_id, (countsMap.get(post.category_id) || 0) + 1);
          }
        });

        const categoryMap = new Map<string, AdminCategory>();
        refreshedData.forEach(cat => {
          categoryMap.set(cat.id, {
            ...cat,
            icon: cat.icon || 'layout-grid',
            color: cat.color || '#8B5CF6',
            posts_count: countsMap.get(cat.id) || 0,
            children: [],
          });
        });

        const rootCategories: AdminCategory[] = [];
        categoryMap.forEach(cat => {
          if (cat.parent_id && categoryMap.has(cat.parent_id)) {
            const parent = categoryMap.get(cat.parent_id)!;
            parent.children.push(cat);
          } else {
            rootCategories.push(cat);
          }
        });

        rootCategories.forEach(cat => {
          cat.children.sort((a, b) => a.sort_order - b.sort_order);
        });
        rootCategories.sort((a, b) => a.sort_order - b.sort_order);

        setCategories(rootCategories);
      }
    } catch (error) {
      console.error('Error saving category:', error);
      toast({ type: 'error', title: 'Erro ao salvar categoria' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (categoryId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta categoria?')) return;

    try {
      const { error } = await adminService.deleteCategory(categoryId);

      if (error) throw error;

      toast({ type: 'success', title: 'Categoria excluída' });
      setCategories(categories.filter(c => c.id !== categoryId));
    } catch (error) {
      console.error('Error deleting category:', error);
      toast({ type: 'error', title: 'Erro ao excluir categoria' });
    }
  };

  const renderCategories = (cats: AdminCategory[], level = 0, baseIndex = 0) => {
    return cats.map((cat, index) => (
      <>
        <CategoryRow
          key={cat.id}
          cat={cat}
          level={level}
          index={baseIndex + index}
          onEdit={() => handleEdit(cat)}
          onDelete={() => handleDelete(cat.id)}
        />
        {cat.children && cat.children.length > 0 && (
          <>
            {cat.children.map((child, childIndex) => (
              <CategoryRow
                key={child.id}
                cat={child}
                level={level + 1}
                index={baseIndex + index + 1 + childIndex}
                onEdit={() => handleEdit(child)}
                onDelete={() => handleDelete(child.id)}
              />
            ))}
          </>
        )}
      </>
    ));
  };

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <h1 className="text-3xl lg:text-4xl font-extrabold text-neutral-950 dark:text-neutral-50 tracking-tight bg-gradient-to-r from-neutral-950 via-neutral-800 to-primary-700 dark:from-neutral-50 dark:via-neutral-200 dark:to-primary-400 bg-clip-text text-transparent">
          Categorias
        </h1>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-primary-800 transition-all duration-300 shadow-lg shadow-primary-500/25"
        >
          <Plus className="w-5 h-5" aria-hidden="true" />
          Nova categoria
        </button>
      </motion.div>

      {/* Table Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50 overflow-hidden shadow-sm"
      >
        {/* Search Bar */}
        <div className="p-4 lg:p-6 border-b border-neutral-200/50 dark:border-neutral-700/50 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" aria-hidden="true" />
            <input
              type="search"
              placeholder="Buscar categorias por nome ou slug..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50 rounded-xl text-sm text-neutral-950 dark:text-neutral-50 placeholder-neutral-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-transparent transition-all duration-300"
              aria-label="Buscar categorias"
            />
          </div>
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3, 4, 5].map(i => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className="animate-pulse flex items-center gap-4 px-6 py-4 border-b border-neutral-200/50 dark:border-neutral-700/50"
              >
                <div className="w-10 h-10 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-3/4" />
                  <div className="h-3 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-1/2" />
                </div>
                <div className="h-6 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded-full px-3 w-24" />
              </motion.div>
            ))}
          </div>
        ) : filteredCategories.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-12 lg:p-16 text-center"
          >
            <LayoutGrid className="w-16 h-16 mx-auto mb-4 text-neutral-300 dark:text-neutral-600" aria-hidden="true" />
            <p className="text-lg text-neutral-600 dark:text-neutral-400">Nenhuma categoria encontrada</p>
            <p className="text-sm text-neutral-500 dark:text-neutral-500 mt-1">Tente ajustar a busca ou crie uma nova categoria</p>
          </motion.div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-neutral-50/50 dark:bg-neutral-900/50">
                <tr className="text-left text-sm font-semibold text-neutral-700 dark:text-neutral-300">
                  <th className="px-5 py-4">Categoria</th>
                  <th className="px-5 py-4 hidden md:table-cell">Descrição</th>
                  <th className="px-5 py-4 hidden lg:table-cell">Posts</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 hidden md:table-cell">Criado em</th>
                  <th className="px-5 py-4">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200/50 dark:divide-neutral-700/50">
                {renderCategories(filteredCategories)}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

      {/* Form Modal */}
      <CategoryFormModal
        isOpen={showForm}
        onClose={() => { setShowForm(false); resetForm(); }}
        editingCategory={editingCategory}
        categories={categories}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}