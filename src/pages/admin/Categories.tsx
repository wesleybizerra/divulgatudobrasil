import { useState, useEffect } from 'react';
import { useSupabase } from '../../contexts/SupabaseContext';
import { categoriesService } from '../../services/supabase';
import { Category } from '../../types';
import { motion } from 'framer-motion';
import { LayoutGrid, Plus, Edit, Trash2, CheckCircle, AlertCircle, Info, X, Settings, Download, Upload, Eye, EyeOff, Lock, Unlock, UserCheck, UserX, Shield, Bell, BellOff } from 'lucide-react';
import { toast } from '../../components/ui/toast';

export default function AdminCategories() {
  const { supabase } = useSupabase();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(null);
  const [editModal, setEditModal] = useState(null);

  useEffect(() => {
    const loadCategories = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('categories')
          .select('*')
          .order('sort_order');
        if (data) setCategories(data);
      } catch (error) {
        console.error('Error loading categories:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadCategories();
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta categoria?')) {
      setIsDeleting(true);
      try {
        const { error } = await supabase
          .from('categories')
          .delete()
          .eq('id', id);
        if (error) throw error;
        setCategories(categories.filter(c => c.id !== id));
        toast({ type: 'success', title: 'Categoria excluída' });
      } finally {
        setIsDeleting(false);
      }
    }
  };

  const handleEdit = (category: Category) => {
    setIsEditing(category.id);
    setEditModal(category);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Categorias</h1>
          <p className="text-gray-600 dark:text-gray-400">Gerencie as categorias da plataforma</p>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <LayoutGrid className="w-8 h-8" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Categorias</h2>
          <p className="text-gray-500 dark:text-gray-400">Gerencie as categorias da plataforma</p>
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="animate-pulse bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6"
              >
                <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded-xl" />
                <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded-xl" />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            {categories.length > 0 ? (
              <motion.div className="space-y-6">
                {categories.map((category, index) => (
                  <motion.div
                    key={category.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 transition-all duration-300"
                  >
                    <div className="p-6">
                      <div className="flex items-center gap-4">
                        <LayoutGrid className="w-8 h-8" />
                        <h2 className="font-semibold text-gray-900 dark:text-white">{category.name}</h2>
                      </div>
                      <div className="mt-4">
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {category.description || 'Sem descrição'}
                        </p>
                        <div className="flex items-center gap-3 mt-3">
                          <div className="flex items-center gap-2">
                            <LayoutGrid className="w-5 h-5" />
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                              {category.post_count.toLocaleString()}
                            </span>
                          </div>
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {category.sort_order}
                          </span>
                        </div>
                      </div>
                      <div className="mt-4">
                        <button
                          onClick={() => handleEdit(category)}
                          className="px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
                        >
                          <Edit className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(category.id)}
                          className="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}