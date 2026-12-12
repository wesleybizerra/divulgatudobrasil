import { useState, useEffect } from 'react';
import { useSupabase } from '../../contexts/SupabaseContext';
import { postsService } from '../../services/supabase';
import { Post } from '../types';
import { FileText, TrendingUp, Trash2, CheckCircle, AlertCircle, Info, X, Settings, Plus, Edit, Download, Settings as SettingsIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from '../../components/ui/toast';

export default function AdminPosts() {
  const { supabase } = useSupabase();
  const [posts, setPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(null);
  const [editModal, setEditModal] = useState(null);

  useEffect(() => {
    const loadPosts = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('posts')
          .select('*')
          .order('published_at', { ascending: false });
        if (data) setPosts(data);
      } catch (error) {
        console.error('Error loading posts:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadPosts();
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta publicação?')) {
      setIsDeleting(true);
      try {
        const { error } = await supabase
          .from('posts')
          .delete()
          .eq('id', id);
        if (error) throw error;
        setPosts(posts.filter(p => p.id !== id));
        toast({ type: 'success', title: 'Publicação excluída' });
      } finally {
        setIsDeleting(false);
      }
    }
  };

  const handleEdit = (post: any) => {
    setIsEditing(post.id);
    setEditModal(post);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Publicações</h1>
          <p className="text-gray-600 dark:text-gray-400">Gerencie as publicações da plataforma</p>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <FileText className="w-8 h-8" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Publicações</h2>
          <p className="text-gray-500 dark:text-gray-400">Gerencie as publicações da plataforma</p>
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
            {posts.length > 0 ? (
              <div className="space-y-6">
                {posts.map((post, index) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 transition-all duration-300"
                  >
                    <div className="p-6">
                      <div className="flex items-center gap-4">
                        <FileText className="w-8 h-8" />
                        <h2 className="font-semibold text-gray-900 dark:text-white">{post.title}</h2>
                      </div>
                      <div className="mt-4">
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {post.description?.slice(0, 120) + '...'}
                        </p>
                        <div className="flex items-center gap-3 mt-3">
                          <div className="flex items-center gap-2">
                            <TrendingUp className="w-5 h-5" />
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                              {post.like_count.toLocaleString()}
                            </span>
                          </div>
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {post.comment_count.toLocaleString()}
                          </span>
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {post.view_count.toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <div className="mt-4">
                        <button
                          onClick={() => handleEdit(post)}
                          className="px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
                        >
                          <Edit className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(post.id)}
                          className="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors"
                          disabled={isDeleting}
                        >
                          {isDeleting ? 'Excluindo...' : 'Excluir'}
                        </button>
                        <button
                          onClick={() => setIsEditing(post)}
                          className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-700 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                        >
                          <Edit className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Publicações em revisão</h2>
          {posts.filter(p => p.moderation_status === 'pending').length === 0 ? (
            <div className="p-6 text-center text-gray-500 dark:text-gray-400">
              Nenhuma publicação pendente de moderação.
            </div>
          ) : (
            <motion.div className="space-y-6">
              {posts.filter(p => p.moderation_status === 'pending').map((post, index) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <FileText className="w-8 h-8" />
                    <h3 className="font-semibold text-gray-900 dark:text-white">{post.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{post.description?.slice(0, 100)}...</p>
                  </div>
                  <div className="mt-4">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Moderador: {post.moderator?.display_name || post.moderator?.username}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {post.moderation_status === 'pending' ? 'Aguardando análise' : 'Aprovada'}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 mt-4">
                    <button
                      onClick={() => handleDelete(post.id)}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors"
                      disabled={isDeleting}
                    >
                      {isDeleting ? 'Excluindo...' : 'Excluir'}
                    </button>
                    <button
                      onClick={() => setIsEditing(post)}
                      className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-700 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                    >
                      <Edit className="w-5 h-5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}