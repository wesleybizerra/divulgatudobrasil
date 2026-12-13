import { useState, useEffect } from 'react';
import { useSupabase } from '../../contexts/SupabaseContext';
import { FileText, TrendingUp, Edit, X, CheckCircle, XCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useToast } from '../../components/ui/Toaster';

export default function AdminPosts() {
  const { supabase } = useSupabase();
  const { toast } = useToast();
  const [posts, setPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editModal, setEditModal] = useState<any | null>(null);

  useEffect(() => {
    const loadPosts = async () => {
      setIsLoading(true);
      try {
        const { data } = await supabase
          .from('posts')
          .select('*')
          .order('published_at', { ascending: false });
        if (data) setPosts(data);
      } catch (err) {
        console.error('Error loading posts:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadPosts();
  }, [supabase]);

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta publicação?')) return;
    try {
      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', id);
      if (error) throw error;
      setPosts(posts.filter(p => p.id !== id));
      toast({ type: 'success', title: 'Publicação excluída' });
    } catch (err) {
      console.error('Error deleting post:', err);
      toast({ type: 'error', title: 'Erro ao excluir publicação' });
    }
  };

  const handleEdit = (post: any) => {
    setEditModal(post);
  };

  const handleSaveEdit = async () => {
    if (!editModal) return;
    try {
      const { error } = await supabase
        .from('posts')
        .update({
          title: editModal.title,
          description: editModal.description,
          status: editModal.status,
          is_featured: editModal.is_featured,
        })
        .eq('id', editModal.id);
      if (error) throw error;
      setPosts(posts.map(p => p.id === editModal.id ? editModal : p));
      toast({ type: 'success', title: 'Publicação atualizada' });
      setEditModal(null);
    } catch (err) {
      console.error('Error updating post:', err);
      toast({ type: 'error', title: 'Erro ao atualizar publicação' });
    }
  };

  const handleModerate = async (postId: string, action: 'approve' | 'reject') => {
    try {
      const { error } = await supabase
        .from('posts')
        .update({
          moderation_status: action === 'approve' ? 'approved' : 'rejected',
          moderated_at: new Date().toISOString(),
        })
        .eq('id', postId);
      if (error) throw error;
      setPosts(posts.map(p => p.id === postId ? { ...p, moderation_status: action === 'approve' ? 'approved' : 'rejected', moderated_at: new Date().toISOString() } : p));
      toast({ type: 'success', title: action === 'approve' ? 'Publicação aprovada' : 'Publicação rejeitada' });
    } catch (err) {
      console.error('Error moderating post:', err);
      toast({ type: 'error', title: 'Erro ao moderar publicação' });
    }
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
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Todas as Publicações</h2>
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
            {posts.length > 0 && (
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
                        <span className={`ml-auto px-2 py-1 text-xs font-medium rounded-full ${
                          post.status === 'published' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' :
                          post.status === 'draft' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300' :
                          'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                        }`}>
                          {post.status === 'published' ? 'Publicado' : post.status === 'draft' ? 'Rascunho' : 'Arquivado'}
                        </span>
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
                      <div className="mt-4 flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(post)}
                          className="px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
                        >
                          <Edit className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(post.id)}
                          className="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors"
                        >
                          Excluir
                        </button>
                        {post.moderation_status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleModerate(post.id, 'approve')}
                              className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
                            >
                              <CheckCircle className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => handleModerate(post.id, 'reject')}
                              className="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors"
                            >
                              <XCircle className="w-5 h-5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mt-8">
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
                    >
                      Excluir
                    </button>
                    <button
                      onClick={() => handleModerate(post.id, 'approve')}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
                    >
                      <CheckCircle className="w-5 h-5" /> Aprovar
                    </button>
                    <button
                      onClick={() => handleModerate(post.id, 'reject')}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors"
                    >
                      <XCircle className="w-5 h-5" /> Rejeitar
                    </button>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>

        {/* Edit Modal */}
        {editModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setEditModal(null)}>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white dark:bg-gray-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Editar Publicação</h2>
                <button onClick={() => setEditModal(null)} className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Título</label>
                  <input
                    type="text"
                    value={editModal.title}
                    onChange={e => setEditModal({ ...editModal, title: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Descrição</label>
                  <textarea
                    value={editModal.description || ''}
                    onChange={e => setEditModal({ ...editModal, description: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    rows={4}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                    <select
                      value={editModal.status}
                      onChange={e => setEditModal({ ...editModal, status: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="draft">Rascunho</option>
                      <option value="published">Publicado</option>
                      <option value="archived">Arquivado</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Destaque</label>
                    <select
                      value={String(editModal.is_featured)}
                      onChange={e => setEditModal({ ...editModal, is_featured: e.target.value === 'true' })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="false">Não</option>
                      <option value="true">Sim</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setEditModal(null)}
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700"
                  >
                    Salvar
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}