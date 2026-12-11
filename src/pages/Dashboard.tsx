import { useState, useEffect } from 'react';
import { useSupabase } from '../contexts/SupabaseContext';
import { postsService, profilesService } from '../services/supabase';
import { Post, Profile } from '../types';
import { motion } from 'framer-motion';
import { Heart, MessageSquare, Share2, Bookmark, Flag, MoreHorizontal, User, Calendar, Globe, MapPin, Link2, ExternalLink, UserCircle, BarChart, TrendingUp, Download, Settings, Plus, Edit, Trash2, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function Dashboard() {
  const { user } = useSupabase();

  const [posts, setPosts] = useState<Post[]>([]);
  const [drafts, setDrafts] = useState<Post[]>([]);
  const [stats, setStats] = useState({ views: 0, likes: 0, comments: 0, posts: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'posts' | 'drafts' | 'stats' | 'settings'>('posts');
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      setIsLoading(true);
      try {
        const [postsData, draftsData, statsData] = await Promise.all([
          postsService.getUserPosts(user!.id),
          postsService.getUserPosts(user!.id, 1, 20, { status: 'draft' }),
          profilesService.getUserPosts(user!.id).then(data => {
            const totalViews = data.data.reduce((sum, p) => sum + p.view_count, 0);
            const totalLikes = data.data.reduce((sum, p) => sum + p.like_count, 0);
            const totalComments = data.data.reduce((sum, p) => sum + p.comment_count, 0);
            return { views: totalViews, likes: totalLikes, comments: totalComments, posts: data.data.length };
          })
        ]);
        if (postsData.data) setPosts(postsData.data);
        if (draftsData.data) setDrafts(draftsData.data);
        if (statsData) setStats(statsData);
      } catch (error) {
        console.error('Error loading dashboard:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadDashboard();
  }, [user]);

  const handleDeletePost = async (postId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta publicação?')) return;
    try {
      await postsService.delete(postId);
      setPosts(posts.filter(p => p.id !== postId));
      toast({ type: 'success', title: 'Publicação excluída' });
    } catch (error) {
      console.error('Error deleting post:', error);
      toast({ type: 'error', title: 'Erro ao excluir' });
    }
  };

  const handleEditPost = async (post: Post) => {
    setIsEditing(post.id);
    setEditTitle(post.title);
    setEditDescription(post.description || '');
  };

  const handleSaveEdit = async (postId: string) => {
    try {
      await postsService.update(postId, { title: editTitle, description: editDescription });
      const updatedPost = posts.find(p => p.id === postId);
      if (updatedPost) {
        updatedPost.title = editTitle;
        updatedPost.description = editDescription;
        setPosts([...posts]);
      }
      setIsEditing(null);
      toast({ type: 'success', title: 'Publicação atualizada' });
    } catch (error) {
      console.error('Error updating post:', error);
      toast({ type: 'error', title: 'Erro ao atualizar' });
    }
  };

  const handleCreatePost = () => {
    window.location.href = '/divulgar';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
        <div className="w-full max-w-3xl mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-400 text-lg mb-6">Carregando suas estatísticas...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto p-4 lg:p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-400">Gerencie suas publicações e acompanhe seu desempenho</p>
          </div>
          <button
            onClick={handleCreatePost}
            className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Nova Publicação
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Visualizações Totais"
            value={stats.views.toLocaleString()}
            icon={<Globe className="w-6 h-6" />}
            color="text-primary-600 dark:text-primary-400"
          />
          <StatCard
            title="Curtidas Recebidas"
            value={stats.likes.toLocaleString()}
            icon={<Heart className="w-6 h-6 fill-current" />}
            color="text-red-600 dark:text-red-400"
          />
          <StatCard
            title="Comentários"
            value={stats.comments.toLocaleString()}
            icon={<MessageSquare className="w-6 h-6" />}
            color="text-blue-600 dark:text-blue-400"
          />
          <StatCard
            title="Publicações"
            value={stats.posts.toLocaleString()}
            icon={<BarChart className="w-6 h-6" />}
            color="text-green-600 dark:text-green-400"
          />
        </div>

        {/* Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="flex border-b border-gray-200 dark:border-gray-700">
            {[
              { id: 'posts', label: 'Publicações', count: posts.length },
              { id: 'drafts', label: 'Rascunhos', count: drafts.length },
              { id: 'stats', label: 'Estatísticas', count: 0 },
              { id: 'settings', label: 'Configurações', count: 0 },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 px-6 py-4 font-medium text-sm transition-colors border-b-2 ${
                  activeTab === tab.id
                    ? 'border-primary-600 text-primary-600 dark:text-primary-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                {tab.label} {tab.count > 0 && <span className="ml-2 px-2 py-0.5 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full text-xs">{tab.count}</span>}
              </button>
            ))}
          </div>

          <div className="p-6">
            {activeTab === 'posts' && (
              <PostList posts={posts} onEdit={handleEditPost} onDelete={handleDeletePost} isEditing={isEditing} editTitle={editTitle} editDescription={editDescription} setEditTitle={setEditTitle} setEditDescription={setEditDescription} onSaveEdit={handleSaveEdit} setIsEditing={setIsEditing} />
            )}

            {activeTab === 'drafts' && (
              <PostList posts={drafts} onEdit={handleEditPost} onDelete={handleDeletePost} isEditing={isEditing} editTitle={editTitle} editDescription={editDescription} setEditTitle={setEditTitle} setEditDescription={setEditDescription} onSaveEdit={handleSaveEdit} setIsEditing={setIsEditing} isDraft />
            )}

            {activeTab === 'stats' && (
              <StatsView stats={stats} />
            )}

            {activeTab === 'settings' && (
              <SettingsView />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }: { title: string; value: string; icon: React.ReactNode; color: string }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
          <p className="text-3xl font-bold {color} mt-1">{value}</p>
        </div>
        <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center {color}">
          {icon}
        </div>
      </div>
    </div>
  );
}

function PostList({ posts, onEdit, onDelete, isEditing, editTitle, editDescription, setEditTitle, setEditDescription, onSaveEdit, setIsEditing, isDraft }: any) {
  if (posts.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
          <BarChart className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          {isDraft ? 'Nenhum rascunho' : 'Nenhuma publicação'}
        </h3>
        <p className="text-gray-500 dark:text-gray-400 mb-6">
          {isDraft ? 'Seus rascunhos aparecerão aqui.' : 'Comece criando sua primeira publicação!'}
        </p>
        <button
          onClick={() => window.location.href = '/divulgar'}
          className="px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
        >
          Criar Publicação
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {posts.map(post => (
        <motion.div
          key={post.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 ${isEditing === post.id ? 'border-primary-300 dark:border-primary-700' : ''}`}
        >
          {isEditing === post.id ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Título</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Descrição</label>
                <textarea
                  value={editDescription}
                  onChange={e => setEditDescription(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => onSaveEdit(post.id)}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors"
                >
                  Salvar
                </button>
                <button
                  onClick={() => setIsEditing(null)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-4">
              {post.featured_image_url && (
                <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
                  <img src={post.featured_image_url} alt={post.title} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-1">{post.title}</h3>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    post.status === 'draft' ? 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400' :
                    post.status === 'published' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                    'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                  }`}>
                    {post.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mt-1">{post.description}</p>
                <div className="flex items-center gap-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                  <span className="flex items-center gap-1">
                    <Globe className="w-4 h-4" />
                    {post.view_count.toLocaleString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <Heart className="w-4 h-4" />
                    {post.like_count.toLocaleString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageSquare className="w-4 h-4" />
                    {post.comment_count.toLocaleString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {formatDistanceToNow(new Date(post.published_at || post.created_at), { addSuffix: true })}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onEdit(post)}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors"
                  aria-label="Editar"
                >
                  <Edit className="w-5 h-5" />
                </button>
                <button
                  onClick={() => onDelete(post.id)}
                  className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 dark:text-red-400 transition-colors"
                  aria-label="Excluir"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
        </motion.div>
      ))}
    </div>
  );
}

function StatsView({ stats }: { stats: { views: number; likes: number; comments: number; posts: number } }) {
  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-4 gap-6">
        <StatCard
          title="Visualizações Totais"
          value={stats.views.toLocaleString()}
          icon={<Globe className="w-6 h-6" />}
          color="text-primary-600 dark:text-primary-400"
        />
        <StatCard
          title="Curtidas Recebidas"
          value={stats.likes.toLocaleString()}
          icon={<Heart className="w-6 h-6 fill-current" />}
          color="text-red-600 dark:text-red-400"
        />
        <StatCard
          title="Comentários"
          value={stats.comments.toLocaleString()}
          icon={<MessageSquare className="w-6 h-6" />}
          color="text-blue-600 dark:text-blue-400"
        />
        <StatCard
          title="Publicações"
          value={stats.posts.toLocaleString()}
          icon={<BarChart className="w-6 h-6" />}
          color="text-green-600 dark:text-green-400"
        />
      </div>

      <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Desempenho Recente</h3>
        <div className="space-y-4">
          {['Semana passada', 'Esta semana', 'Mês passado', 'Este mês'].map((period, i) => (
            <div key={i} className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{period}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">+{Math.floor(Math.random() * 100)}% visualizações</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">{Math.floor(Math.random() * 10000).toLocaleString()}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">visualizações</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SettingsView() {
  return (
    <div className="space-y-6">
      <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Configurações do Perfil</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome de exibição</label>
            <input type="text" defaultValue="" className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bio</label>
            <textarea rows={4} className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
          </div>
          <div className="flex gap-3">
            <button className="px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors">Salvar alterações</button>
          </div>
        </div>
      </div>

      <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Notificações</h3>
        <div className="space-y-3">
          {[
            'Novas curtidas',
            'Novos comentários',
            'Novos seguidores',
            'Menções',
            'Publicações em destaque',
            'Newsletter semanal',
          ].map((item, i) => (
            <label key={i} className="flex items-center justify-between">
              <span className="text-gray-700 dark:text-gray-300">{item}</span>
              <input type="checkbox" defaultChecked className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500" />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}