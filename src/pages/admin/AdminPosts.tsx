import { useState, useEffect } from 'react';
import { useSupabase } from '../../contexts/SupabaseContext';
import { motion } from 'framer-motion';
import { Search, MoreVertical, Trash2, Edit, Eye, Flag, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '../../components/ui/Toaster';

interface AdminPost {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  status: string;
  is_featured: boolean;
  view_count: number;
  like_count: number;
  comment_count: number;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  author: {
    id: string;
    full_name: string | null;
    username: string | null;
    avatar_url: string | null;
  };
  category: {
    id: string;
    name: string;
    slug: string;
  } | null;
  tags: Array<{ id: string; name: string }>;
}

export default function AdminPosts() {
  const { supabase } = useSupabase();
  const { toast } = useToast();
  const [posts, setPosts] = useState<AdminPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [viewingPost, setViewingPost] = useState<AdminPost | null>(null);
  const [editingPost, setEditingPost] = useState<AdminPost | null>(null);
  const [editStatus, setEditStatus] = useState('draft');

  useEffect(() => {
    const checkLogin = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data?.user) {
        window.location.href = '/login';
      }
    };
    checkLogin();
  }, []);

  useEffect(() => {
    const fetchPosts = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('posts')
          .select(`
            *,
            author:profiles!posts_author_id_fkey(id, full_name, username, avatar_url),
            category:categories!posts_category_id_fkey(id, name, slug),
            tags:post_tags(tags(id, name))
          `)
          .order('created_at', { ascending: false });

        if (error) throw error;

        const formattedPosts: AdminPost[] = (data || []).map(post => ({
          ...post,
          tags: post.tags?.map((pt: any) => pt.tags) || [],
        }));

        setPosts(formattedPosts);
      } catch (error) {
        console.error('Error fetching posts:', error);
        toast({ type: 'error', title: 'Erro ao carregar publicações' });
      } finally {
        setIsLoading(false);
      }
    };

    fetchPosts();
  }, [supabase, toast]);

  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.author?.username?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || post.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const handleView = (post: AdminPost) => {
    setViewingPost(post);
  };

  const handleEdit = (post: AdminPost) => {
    setEditingPost(post);
    setEditStatus(post.status);
  };

  const handleSave = async () => {
    if (!editingPost) return;

    try {
      const { error } = await supabase
        .from('posts')
        .update({ status: editStatus })
        .eq('id', editingPost.id);

      if (error) throw error;

      toast({ type: 'success', title: 'Publicação atualizada' });
      setEditingPost(null);

      // Refresh posts
      const { data } = await supabase
        .from('posts')
        .select(`
          *,
          author:profiles!posts_author_id_fkey(id, full_name, username, avatar_url),
          category:categories!posts_category_id_fkey(id, name, slug),
          tags:post_tags(tags(id, name))
        `)
        .order('created_at', { ascending: false });

      if (data) {
        const formattedPosts: AdminPost[] = data.map(post => ({
          ...post,
          tags: post.tags?.map((pt: any) => pt.tags) || [],
        }));
        setPosts(formattedPosts);
      }
    } catch (error) {
      console.error('Error updating post:', error);
      toast({ type: 'error', title: 'Erro ao atualizar publicação' });
    }
  };

  const handleDelete = async (postId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta publicação?')) return;

    try {
      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', postId);

      if (error) throw error;

      toast({ type: 'success', title: 'Publicação excluída' });
      setPosts(posts.filter(p => p.id !== postId));
    } catch (error) {
      console.error('Error deleting post:', error);
      toast({ type: 'error', title: 'Erro ao excluir publicação' });
    }
  };

  const handleFeature = async (post: AdminPost) => {
    try {
      const { error } = await supabase
        .from('posts')
        .update({ is_featured: !post.is_featured })
        .eq('id', post.id);

      if (error) throw error;

      toast({ type: 'success', title: post.is_featured ? 'Removido dos destaques' : 'Adicionado aos destaques' });
      setPosts(posts.map(p => p.id === post.id ? { ...p, is_featured: !p.is_featured } : p));
    } catch (error) {
      console.error('Error updating featured:', error);
      toast({ type: 'error', title: 'Erro ao atualizar destaque' });
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'published':
        return <CheckCircle className="w-3 h-3" />;
      case 'draft':
        return <span className="w-3 h-3" />;
      case 'archived':
        return <XCircle className="w-3 h-3" />;
      default:
        return <span className="w-3 h-3" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'published': return 'Publicado';
      case 'draft': return 'Rascunho';
      case 'archived': return 'Arquivado';
      default: return status;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Publicações</h1>
          <p className="text-gray-600 dark:text-gray-400">{posts.length} publicações no total</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar publicações..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              />
            </div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
            >
              <option value="all">Todos os status</option>
              <option value="published">Publicados</option>
              <option value="draft">Rascunhos</option>
              <option value="archived">Arquivados</option>
            </select>
          </div>

          {isLoading ? (
            <div className="p-8 space-y-4">
              {[1, 2, 3, 4, 5].map(i => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.1 }}
                  className="animate-pulse flex items-center gap-4 px-6 py-4 border-b border-gray-200 dark:border-gray-700"
                >
                  <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                  </div>
                  <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full px-3 w-24" />
                </motion.div>
              ))}
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="p-12 text-center text-gray-500 dark:text-gray-400">
              Nenhuma publicação encontrada
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr className="text-left text-sm font-semibold text-gray-600 dark:text-gray-400">
                    <th className="px-6 py-4">Publicação</th>
                    <th className="px-6 py-4 hidden md:table-cell">Autor</th>
                    <th className="px-6 py-4 hidden lg:table-cell">Categoria</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 hidden lg:table-cell">Estatísticas</th>
                    <th className="px-6 py-4 hidden md:table-cell">Criado em</th>
                    <th className="px-6 py-4">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredPosts.map((post, index) => (
                    <motion.tr
                      key={post.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className={editingPost?.id === post.id ? 'bg-primary-50 dark:bg-primary-900/20' : ''}
                    >
                      <td className="px-6 py-4">
                        <div className="max-w-xs">
                          <p className="font-medium text-gray-900 dark:text-white truncate" title={post.title}>
                            {post.title}
                          </p>
                          {post.excerpt && (
                            <p className="text-sm text-gray-500 dark:text-gray-400 truncate mt-1" title={post.excerpt}>
                              {post.excerpt}
                            </p>
                          )}
                          {post.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {post.tags.slice(0, 3).map(tag => (
                                <span key={tag.id} className="text-xs px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded-full text-gray-600 dark:text-gray-400">
                                  #{tag.name}
                                </span>
                              ))}
                              {post.tags.length > 3 && (
                                <span className="text-xs px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded-full text-gray-500 dark:text-gray-500">
                                  +{post.tags.length - 3}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell">
                        <div className="flex items-center gap-2">
                          {post.author?.avatar_url ? (
                            <img src={post.author.avatar_url} alt="" className="w-8 h-8 rounded-full" />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                              <span className="text-primary-600 dark:text-primary-400 text-xs font-semibold">
                                {post.author?.full_name?.[0] || post.author?.username?.[0] || '?'}
                              </span>
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white text-sm">
                              {post.author?.full_name || post.author?.username || 'Desconhecido'}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">@{post.author?.username}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden lg:table-cell">
                        {post.category ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300">
                            {post.category.name}
                          </span>
                        ) : (
                          <span className="text-gray-400 dark:text-gray-500 text-sm">Sem categoria</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                          post.status === 'published' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' :
                          post.status === 'draft' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300' :
                          'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                        }`}>
                          {getStatusBadge(post.status)}
                          {getStatusLabel(post.status)}
                        </span>
                        {post.is_featured && (
                          <span className="ml-2 inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300">
                            Destaque
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 hidden lg:table-cell text-gray-600 dark:text-gray-400 text-sm">
                        <div className="flex items-center gap-4">
                          <span>👁 {post.view_count}</span>
                          <span>❤ {post.like_count}</span>
                          <span>💬 {post.comment_count}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell text-sm text-gray-500 dark:text-gray-400">
                        {formatDate(post.created_at)}
                      </td>
                      <td className="px-6 py-4">
                        {editingPost?.id === post.id ? (
                          <div className="flex items-center gap-2">
                            <select
                              value={editStatus}
                              onChange={(e) => setEditStatus(e.target.value)}
                              className="px-2 py-1 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-sm"
                            >
                              <option value="draft">Rascunho</option>
                              <option value="published">Publicado</option>
                              <option value="archived">Arquivado</option>
                            </select>
                            <button
                              onClick={handleSave}
                              className="p-2 text-green-600 hover:bg-green-100 dark:hover:bg-green-900/30 rounded transition-colors"
                              title="Salvar"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setEditingPost(null)}
                              className="p-2 text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
                              title="Cancelar"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleView(post)}
                              className="p-2 text-primary-600 hover:bg-primary-100 dark:hover:bg-primary-900/30 rounded transition-colors"
                              title="Visualizar"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleEdit(post)}
                              className="p-2 text-primary-600 hover:bg-primary-100 dark:hover:bg-primary-900/30 rounded transition-colors"
                              title="Editar"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleFeature(post)}
                              className={`p-2 transition-colors rounded ${post.is_featured ? 'text-purple-600 hover:bg-purple-100 dark:hover:bg-purple-900/30' : 'text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                              title={post.is_featured ? 'Remover destaque' : 'Adicionar destaque'}
                            >
                              <Flag className={`w-4 h-4 ${post.is_featured ? 'fill-current' : ''}`} />
                            </button>
                            <button
                              onClick={() => handleDelete(post.id)}
                              className="p-2 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 rounded transition-colors"
                              title="Excluir"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* View Post Modal */}
        {viewingPost && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setViewingPost(null)}>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white dark:bg-gray-900 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">{viewingPost.title}</h2>
                <button onClick={() => setViewingPost(null)} className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6">
                <div className="mb-4 flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                    viewingPost.status === 'published' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' :
                    viewingPost.status === 'draft' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300' :
                    'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}>
                    {getStatusBadge(viewingPost.status)}
                    {getStatusLabel(viewingPost.status)}
                  </span>
                  {viewingPost.is_featured && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300">
                      Destaque
                    </span>
                  )}
                  {viewingPost.category && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300">
                      {viewingPost.category.name}
                    </span>
                  )}
                </div>
                <div className="prose dark:prose-invert max-w-none">
                  <div dangerouslySetInnerHTML={{ __html: viewingPost.content }} />
                </div>
              </div>
              <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
                <button onClick={() => setViewingPost(null)} className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-gray-800">
                  Fechar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}