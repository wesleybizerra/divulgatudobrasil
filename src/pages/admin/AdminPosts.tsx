import { useState, useEffect } from 'react';
import { useSupabase } from '../../contexts/SupabaseContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Trash2, Edit, Eye, Flag, CheckCircle, XCircle, Star, Globe, Heart, MessageSquare, FileText } from 'lucide-react';
import { useToast } from '../../components/ui/Toaster';
import { adminService } from '../../services/supabase';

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
    display_name: string | null;
    username: string | null;
    avatar_url: string | null;
  };
  category: {
    id: string;
    name: string;
    slug: string;
    color: string;
  } | null;
  tags: Array<{ id: string; name: string }>;
}

function formatNumber(num: number) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toLocaleString('pt-BR');
}

function PostRow({ post, index, isEditing, onView, onEdit, onFeature, onDelete }: {
  post: AdminPost;
  index: number;
  isEditing: boolean;
  onView: () => void;
  onEdit: () => void;
  onFeature: () => void;
  onDelete: () => void;
}) {
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColors = (status: string) => {
    switch (status) {
      case 'published': return 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300';
      case 'draft': return 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300';
      case 'archived': return 'bg-neutral-100 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300';
      default: return 'bg-neutral-100 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300';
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'published': return <CheckCircle className="w-3 h-3" />;
      case 'draft': return <FileText className="w-3 h-3" />;
      case 'archived': return <XCircle className="w-3 h-3" />;
      default: return <FileText className="w-3 h-3" />;
    }
  };

  if (isEditing) {
    return (
      <motion.tr
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="bg-primary-50 dark:bg-primary-900/20"
      >
        <td className="px-5 py-4" colSpan={7}>
          <div className="flex items-center gap-3 max-w-xl">
            <select
              defaultValue={post.status}
              onChange={() => { /* handled by parent */ }}
              className="flex-1 px-3 py-2 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50 rounded-xl text-sm text-neutral-950 dark:text-neutral-50 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-transparent cursor-pointer"
            >
              <option value="draft">Rascunho</option>
              <option value="published">Publicado</option>
              <option value="archived">Arquivado</option>
            </select>
            <button className="p-2 text-emerald-600 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 rounded-xl transition-colors" title="Salvar">
              <CheckCircle className="w-5 h-5" />
            </button>
            <button className="p-2 text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition-colors" title="Cancelar">
              <XCircle className="w-5 h-5" />
            </button>
          </div>
        </td>
      </motion.tr>
    );
  }

  return (
    <motion.tr
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.03 }}
      className="hover:bg-neutral-50 dark:hover:bg-neutral-900/50 transition-colors"
    >
      <td className="px-5 py-4">
        <div className="max-w-md">
          <p className="font-semibold text-neutral-950 dark:text-neutral-50 truncate" title={post.title}>
            {post.title}
          </p>
          {post.excerpt && (
            <p className="text-sm text-neutral-600 dark:text-neutral-400 truncate mt-1" title={post.excerpt}>
              {post.excerpt}
            </p>
          )}
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {post.tags.slice(0, 3).map(tag => (
                <span key={tag.id} className="text-xs px-2 py-0.5 bg-neutral-100 dark:bg-neutral-800 rounded-full text-neutral-600 dark:text-neutral-400">
                  #{tag.name}
                </span>
              ))}
              {post.tags.length > 3 && (
                <span className="text-xs px-2 py-0.5 bg-neutral-100 dark:bg-neutral-800 rounded-full text-neutral-500 dark:text-neutral-500">
                  +{post.tags.length - 3}
                </span>
              )}
            </div>
          )}
        </div>
      </td>

      <td className="px-5 py-4 hidden md:table-cell">
        <div className="flex items-center gap-3">
          {post.author?.avatar_url ? (
            <img src={post.author.avatar_url} alt="" className="w-9 h-9 rounded-full" />
          ) : (
            <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
              <span className="text-primary-600 dark:text-primary-400 text-xs font-semibold">
                {post.author?.display_name?.[0] || post.author?.username?.[0] || '?'}
              </span>
            </div>
          )}
          <div className="min-w-0">
            <p className="font-medium text-neutral-950 dark:text-neutral-50 text-sm truncate">
              {post.author?.display_name || post.author?.username || 'Desconhecido'}
            </p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">@{post.author?.username}</p>
          </div>
        </div>
      </td>

      <td className="px-5 py-4 hidden lg:table-cell">
        {post.category ? (
          <span
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium"
            style={{ backgroundColor: `${post.category.color}20`, color: post.category.color }}
          >
            {post.category.name}
          </span>
        ) : (
          <span className="text-neutral-500 dark:text-neutral-400 text-sm">Sem categoria</span>
        )}
      </td>

      <td className="px-5 py-4">
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium ${getStatusColors(post.status)}`}>
            {getStatusIcon(post.status)}
            {getStatusLabel(post.status)}
          </span>
          {post.is_featured && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300">
              <Star className="w-3 h-3 fill-current" aria-hidden="true" />
              Destaque
            </span>
          )}
        </div>
      </td>

      <td className="px-5 py-4 hidden lg:table-cell text-sm text-neutral-600 dark:text-neutral-400">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
            {formatNumber(post.view_count)}
          </span>
          <span className="flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5 fill-current" aria-hidden="true" style={{ color: '#EF4444' }} />
            {formatNumber(post.like_count)}
          </span>
          <span className="flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
            {formatNumber(post.comment_count)}
          </span>
        </div>
      </td>

      <td className="px-5 py-4 hidden md:table-cell text-sm text-neutral-500 dark:text-neutral-400 whitespace-nowrap">
        {formatDate(post.created_at)}
      </td>

      <td className="px-5 py-4">
        <div className="flex items-center justify-end gap-1">
          <button
            onClick={onView}
            className="p-2.5 text-primary-600 hover:bg-primary-100 dark:hover:bg-primary-900/30 rounded-xl transition-all duration-200"
            title="Visualizar"
            aria-label="Visualizar publicação"
          >
            <Eye className="w-4.5 h-4.5" aria-hidden="true" />
          </button>
          <button
            onClick={onEdit}
            className="p-2.5 text-primary-600 hover:bg-primary-100 dark:hover:bg-primary-900/30 rounded-xl transition-all duration-200"
            title="Editar status"
            aria-label="Editar status da publicação"
          >
            <Edit className="w-4.5 h-4.5" aria-hidden="true" />
          </button>
          <button
            onClick={onFeature}
            className={`p-2.5 rounded-xl transition-all duration-200 ${post.is_featured
              ? 'text-violet-600 hover:bg-violet-100 dark:hover:bg-violet-900/30'
              : 'text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
            title={post.is_featured ? 'Remover destaque' : 'Adicionar destaque'}
            aria-label={post.is_featured ? 'Remover destaque' : 'Adicionar destaque'}
          >
            <Flag className={`w-4.5 h-4.5 ${post.is_featured ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>
          <button
            onClick={onDelete}
            className="p-2.5 text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-900/30 rounded-xl transition-all duration-200"
            title="Excluir"
            aria-label="Excluir publicação"
          >
            <Trash2 className="w-4.5 h-4.5" aria-hidden="true" />
          </button>
        </div>
      </td>
    </motion.tr>
  );
}

function PostModal({ post, onClose }: { post: AdminPost; onClose: () => void }) {
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColors = (status: string) => {
    switch (status) {
      case 'published': return 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300';
      case 'draft': return 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300';
      case 'archived': return 'bg-neutral-100 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300';
      default: return 'bg-neutral-100 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300';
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'published': return <CheckCircle className="w-3.5 h-3.5" />;
      case 'draft': return <FileText className="w-3.5 h-3.5" />;
      case 'archived': return <XCircle className="w-3.5 h-3.5" />;
      default: return <FileText className="w-3.5 h-3.5" />;
    }
  };

  return (
    <AnimatePresence>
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
          className="bg-white dark:bg-neutral-950 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
          onClick={e => e.stopPropagation()}
        >
          <div className="p-5 lg:p-6 border-b border-neutral-200/50 dark:border-neutral-700/50 flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h2 className="text-xl lg:text-2xl font-extrabold text-neutral-950 dark:text-neutral-50 mb-2 truncate">
                {post.title}
              </h2>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">Criado em {formatDate(post.created_at)}</p>
            </div>
            <button onClick={onClose} className="p-2 text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors flex-shrink-0">
              <XCircle className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="p-5 lg:p-6 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${getStatusColors(post.status)}`}>
                {getStatusIcon(post.status)}
                {getStatusLabel(post.status)}
              </span>
              {post.is_featured && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300">
                  <Star className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  Destaque
                </span>
              )}
              {post.category && (
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
                  style={{ backgroundColor: `${post.category.color}20`, color: post.category.color }}
                >
                  {post.category.name}
                </span>
              )}
            </div>

            <div className="pt-4 border-t border-neutral-200/50 dark:border-neutral-700/50">
              <h3 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 uppercase tracking-wider mb-3">Autor</h3>
              <div className="flex items-center gap-3 p-3 bg-neutral-50 dark:bg-neutral-900/50 rounded-xl">
                {post.author?.avatar_url ? (
                  <img src={post.author.avatar_url} alt="" className="w-10 h-10 rounded-full" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                    <span className="text-primary-600 dark:text-primary-400 font-semibold">
                      {post.author?.display_name?.[0] || post.author?.username?.[0] || '?'}
                    </span>
                  </div>
                )}
                <div>
                  <p className="font-semibold text-neutral-950 dark:text-neutral-50">
                    {post.author?.display_name || post.author?.username || 'Desconhecido'}
                  </p>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">@{post.author?.username}</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-200/50 dark:border-neutral-700/50">
              <h3 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 uppercase tracking-wider mb-3">Estatísticas</h3>
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center p-3 bg-neutral-50 dark:bg-neutral-900/50 rounded-xl">
                  <div className="text-2xl font-extrabold text-neutral-950 dark:text-neutral-50">{formatNumber(post.view_count)}</div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400 flex items-center justify-center gap-1">
                    <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                    Visualizações
                  </div>
                </div>
                <div className="text-center p-3 bg-neutral-50 dark:bg-neutral-900/50 rounded-xl">
                  <div className="text-2xl font-extrabold text-neutral-950 dark:text-neutral-50">{formatNumber(post.like_count)}</div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400 flex items-center justify-center gap-1">
                    <Heart className="w-3.5 h-3.5 fill-current" style={{ color: '#EF4444' }} aria-hidden="true" />
                    Curtidas
                  </div>
                </div>
                <div className="text-center p-3 bg-neutral-50 dark:bg-neutral-900/50 rounded-xl">
                  <div className="text-2xl font-extrabold text-neutral-950 dark:text-neutral-50">{formatNumber(post.comment_count)}</div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400 flex items-center justify-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                    Comentários
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-200/50 dark:border-neutral-700/50">
              <h3 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 uppercase tracking-wider mb-3">Conteúdo</h3>
              <div className="prose dark:prose-invert max-w-none p-4 bg-neutral-50 dark:bg-neutral-900/50 rounded-xl">
                <div dangerouslySetInnerHTML={{ __html: post.content }} />
              </div>
            </div>
          </div>

          <div className="p-5 lg:p-6 border-t border-neutral-200/50 dark:border-neutral-700/50 flex justify-end gap-3">
            <button onClick={onClose} className="px-6 py-2.5 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl text-neutral-700 dark:text-neutral-300 rounded-xl font-semibold border border-neutral-200/50 dark:border-neutral-700/50 hover:border-primary-300/50 dark:hover:border-primary-700/50 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-700 dark:hover:text-primary-300 transition-all duration-300">
              Fechar
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default function AdminPosts() {
  const { supabase } = useSupabase();
  const { toast } = useToast();
  const [posts, setPosts] = useState<AdminPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [viewingPost, setViewingPost] = useState<AdminPost | null>(null);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState('draft');

  useEffect(() => {
    const fetchPosts = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('posts')
          .select(`
            *,
            author:profiles!posts_author_id_fkey(id, display_name, username, avatar_url),
            category:categories!posts_category_id_fkey(id, name, slug, color),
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
    setEditingPostId(post.id);
    setEditStatus(post.status);
  };

  const handleSave = async () => {
    if (!editingPostId) return;

    try {
      const { error } = await adminService.moderatePost(editingPostId, editStatus as 'approved' | 'rejected' | 'flagged');

      if (error) throw error;

      toast({ type: 'success', title: 'Publicação atualizada' });
      setEditingPostId(null);

      // Refresh posts
      const { data } = await supabase
        .from('posts')
        .select(`
          *,
          author:profiles!posts_author_id_fkey(id, display_name, username, avatar_url),
          category:categories!posts_category_id_fkey(id, name, slug, color),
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

  const handleCancelEdit = () => {
    setEditingPostId(null);
  };

  const handleDelete = async (postId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta publicação?')) return;

    try {
      const { error } = await adminService.deletePost(postId);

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
      const { error } = await adminService.setFeatured(post.id, !post.is_featured);

      if (error) throw error;

      toast({ type: 'success', title: post.is_featured ? 'Removido dos destaques' : 'Adicionado aos destaques' });
      setPosts(posts.map(p => p.id === post.id ? { ...p, is_featured: !p.is_featured } : p));
    } catch (error) {
      console.error('Error updating featured:', error);
      toast({ type: 'error', title: 'Erro ao atualizar destaque' });
    }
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
          Publicações
        </h1>
        <p className="text-lg text-neutral-600 dark:text-neutral-400">
          {posts.length} publicações no total
        </p>
      </motion.div>

      {/* Table Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50 overflow-hidden shadow-sm"
      >
        {/* Search & Filter Bar */}
        <div className="p-4 lg:p-6 border-b border-neutral-200/50 dark:border-neutral-700/50 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" aria-hidden="true" />
            <input
              type="search"
              placeholder="Buscar publicações por título ou autor..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50 rounded-xl text-sm text-neutral-950 dark:text-neutral-50 placeholder-neutral-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-transparent transition-all duration-300"
              aria-label="Buscar publicações"
            />
          </div>
          <select
            value={selectedStatus}
            onChange={e => setSelectedStatus(e.target.value)}
            className="appearance-none px-4 py-3 pr-10 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50 rounded-xl text-sm text-neutral-950 dark:text-neutral-50 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-transparent cursor-pointer shadow-sm"
            style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundPosition: 'right 0.75rem center', backgroundSize: '1rem' }}
            aria-label="Filtrar por status"
          >
            <option value="all">Todos os status</option>
            <option value="published">Publicados</option>
            <option value="draft">Rascunhos</option>
            <option value="archived">Arquivados</option>
          </select>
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
        ) : filteredPosts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-12 lg:p-16 text-center"
          >
            <FileText className="w-16 h-16 mx-auto mb-4 text-neutral-300 dark:text-neutral-600" aria-hidden="true" />
            <p className="text-lg text-neutral-600 dark:text-neutral-400">Nenhuma publicação encontrada</p>
            <p className="text-sm text-neutral-500 dark:text-neutral-500 mt-1">Tente ajustar os filtros ou a busca</p>
          </motion.div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-neutral-50/50 dark:bg-neutral-900/50">
                <tr className="text-left text-sm font-semibold text-neutral-700 dark:text-neutral-300">
                  <th className="px-5 py-4">Publicação</th>
                  <th className="px-5 py-4 hidden md:table-cell">Autor</th>
                  <th className="px-5 py-4 hidden lg:table-cell">Categoria</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 hidden lg:table-cell">Estatísticas</th>
                  <th className="px-5 py-4 hidden md:table-cell">Criado em</th>
                  <th className="px-5 py-4">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200/50 dark:divide-neutral-700/50">
                {filteredPosts.map((post, index) => (
                  <>
                    <PostRow
                      key={post.id}
                      post={post}
                      index={index}
                      isEditing={editingPostId === post.id}
                      onView={() => handleView(post)}
                      onEdit={() => handleEdit(post)}
                      onFeature={() => handleFeature(post)}
                      onDelete={() => handleDelete(post.id)}
                    />
                    {editingPostId === post.id && (
                      <motion.tr
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="bg-primary-50 dark:bg-primary-900/20"
                      >
                        <td className="px-5 py-4" colSpan={7}>
                          <div className="flex items-center gap-3 max-w-xl">
                            <select
                              value={editStatus}
                              onChange={e => setEditStatus(e.target.value)}
                              className="flex-1 px-3 py-2 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50 rounded-xl text-sm text-neutral-950 dark:text-neutral-50 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-transparent cursor-pointer appearance-none bg-no-repeat pr-10"
                              style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundPosition: 'right 0.75rem center', backgroundSize: '1rem' }}
                            >
                              <option value="draft">Rascunho</option>
                              <option value="published">Publicado</option>
                              <option value="archived">Arquivado</option>
                            </select>
                            <button
                              onClick={handleSave}
                              className="p-2.5 text-emerald-600 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 rounded-xl transition-colors"
                              title="Salvar"
                              aria-label="Salvar alterações"
                            >
                              <CheckCircle className="w-5 h-5" aria-hidden="true" />
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="p-2.5 text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition-colors"
                              title="Cancelar"
                              aria-label="Cancelar edição"
                            >
                              <XCircle className="w-5 h-5" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

      {/* View Post Modal */}
      {viewingPost && (
        <PostModal post={viewingPost} onClose={() => setViewingPost(null)} />
      )}
    </div>
  );
}