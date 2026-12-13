import { Link } from 'react-router-dom';
import { useState,useEffect } from 'react';
import { useSupabase } from '../../contexts/SupabaseContext';
import { motion } from 'framer-motion';
import { AlertTriangle,Flag,Loader2,CheckCircle,XCircle,User,Shield,UserCheck,Activity,TrendingUp,Users,MessageSquare,FileText,BarChart3 } from 'lucide-react';
import { useToast } from '../../components/ui/Toaster';

interface AdminStats {
  total_users: number;
  total_posts: number;
  total_posts_published: number;
  total_posts_draft: number;
  total_posts_archived: number;
  total_comments: number;
  total_likes: number;
  total_views: number;
  active_users: number;
  top_categories: Array<{ name: string; posts: number }>;
}

interface AdminReport {
  id: string;
  reason: string;
  description: string | null;
  status: string;
  created_at: string;
  resolved_at: string | null;
  reporter: {
    id: string;
    full_name: string | null;
    username: string | null;
    avatar_url: string | null;
  };
  reported_user?: {
    id: string;
    full_name: string | null;
    username: string | null;
    avatar_url: string | null;
  };
  reported_post?: {
    id: string;
    title: string;
    slug: string;
    author_id: string;
  };
  reported_comment?: {
    id: string;
    content: string;
    author_id: string;
  };
}

export default function AdminDashboard() {
  const { supabase } = useSupabase();
  const { toast } = useToast();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [viewingReport, setViewingReport] = useState<AdminReport | null>(null);
  const [editStatus, setEditStatus] = useState('pending');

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
    const fetchStats = async () => {
      setIsLoading(true);
      try {
        const [
          { count: totalUsers },
          { count: totalPosts },
          { count: totalPublishedPosts },
          { count: totalDraftPosts },
          { count: totalArchivedPosts },
          { count: totalComments },
          { count: totalLikes },
          { count: totalViews },
        ] = await Promise.all([
          supabase.from('profiles').select('*', { count: 'exact', head: true }),
          supabase.from('posts').select('*', { count: 'exact', head: true }),
          supabase.from('posts').select('*', { count: 'exact', head: true }).eq('status', 'published'),
          supabase.from('posts').select('*', { count: 'exact', head: true }).eq('status', 'draft'),
          supabase.from('posts').select('*', { count: 'exact', head: true }).eq('status', 'archived'),
          supabase.from('comments').select('*', { count: 'exact', head: true }),
          supabase.from('likes').select('*', { count: 'exact', head: true }),
          supabase.from('post_views').select('*', { count: 'exact', head: true }),
        ]);

        const statsData: AdminStats = {
          total_users: totalUsers || 0,
          total_posts: totalPosts || 0,
          total_posts_published: totalPublishedPosts || 0,
          total_posts_draft: totalDraftPosts || 0,
          total_posts_archived: totalArchivedPosts || 0,
          total_comments: totalComments || 0,
          total_likes: totalLikes || 0,
          total_views: totalViews || 0,
          active_users: 0,
          top_categories: [],
        };

        setStats(statsData);
      } catch (error) {
        console.error('Error fetching stats:', error);
        toast({ type: 'error', title: 'Erro ao carregar estatísticas' });
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, [supabase, toast]);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const { data, error } = await supabase
          .from('reports')
          .select(`
            *,
            reporter:profiles!reports_reporter_id_fkey(id, full_name, username, avatar_url),
            reported_user:profiles!reports_reported_user_id_fkey(id, full_name, username, avatar_url),
            reported_post:posts!reports_reported_post_id_fkey(id, title, slug, author_id),
            reported_comment:comments!reports_reported_comment_id_fkey(id, content, author_id)
          `)
          .order('created_at', { ascending: false })
          .limit(5);

        if (error) throw error;

        setReports(data || []);
      } catch (error) {
        console.error('Error fetching reports:', error);
      }
    };

    fetchReports();
  }, [supabase]);

  const filteredReports = reports.filter(report => {
    const matchesSearch = report.reason.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.reporter.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || report.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedStatus(e.target.value);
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

  const getReasonLabel = (reason: string) => {
    switch (reason) {
      case 'spam': return 'Spam';
      case 'inappropriate': return 'Conteúdo impróprio';
      case 'harassment': return 'Assédio';
      case 'copyright': return 'Violação de direitos autorais';
      case 'fake': return 'Informações falsas';
      case 'other': return 'Outro';
      default: return reason;
    }
  };

  const getReasonIcon = (reason: string) => {
    switch (reason) {
      case 'spam': return <AlertTriangle className="w-3 h-3" />;
      case 'inappropriate': return <Flag className="w-3 h-3" />;
      case 'harassment': return <User className="w-3 h-3" />;
      case 'copyright': return <FileText className="w-3 h-3" />;
      case 'fake': return <Shield className="w-3 h-3" />;
      default: return <MessageSquare className="w-3 h-3" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <AlertTriangle className="w-3 h-3" />;
      case 'resolved':
        return <CheckCircle className="w-3 h-3" />;
      case 'dismissed':
        return <XCircle className="w-3 h-3" />;
      default:
        return <AlertTriangle className="w-3 h-3" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return 'Pendente';
      case 'resolved': return 'Resolvido';
      case 'dismissed': return 'Descartado';
      default: return status;
    }
  };

  const getTargetInfo = (report: AdminReport) => {
    if (report.reported_post) {
      return (
        <div>
          <p className="font-medium text-gray-900 dark:text-white">Post: {report.reported_post.title}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Autor: ID {report.reported_post.author_id}</p>
        </div>
      );
    }
    if (report.reported_user) {
      return (
        <div>
          <p className="font-medium text-gray-900 dark:text-white">Usuário: {report.reported_user.full_name || report.reported_user.username}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">@{report.reported_user.username}</p>
        </div>
      );
    }
    if (report.reported_comment) {
      return (
        <div>
          <p className="font-medium text-gray-900 dark:text-white">Comentário</p>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md truncate">{report.reported_comment.content}</p>
        </div>
      );
    }
    return <p className="text-gray-500 dark:text-gray-400">Desconhecido</p>;
  };

  const handleView = (report: AdminReport) => {
    setViewingReport(report);
    setEditStatus(report.status);
  };

  const handleSave = async () => {
    if (!viewingReport) return;

    try {
      const { error } = await supabase
        .from('reports')
        .update({
          status: editStatus,
          resolved_at: editStatus !== 'pending' ? new Date().toISOString() : null,
        })
        .eq('id', viewingReport.id);

      if (error) throw error;

      toast({ type: 'success', title: 'Denúncia atualizada' });
      setReports(reports.map(r => r.id === viewingReport.id ? { ...r, status: editStatus, resolved_at: editStatus !== 'pending' ? new Date().toISOString() : null } : r));
      setViewingReport(null);
    } catch (error) {
      console.error('Error updating report:', error);
      toast({ type: 'error', title: 'Erro ao atualizar denúncia' });
    }
  };

  const handleDelete = async (reportId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta denúncia?')) return;

    try {
      const { error } = await supabase
        .from('reports')
        .delete()
        .eq('id', reportId);

      if (error) throw error;

      toast({ type: 'success', title: 'Denúncia excluída' });
      setReports(reports.filter(r => r.id !== reportId));
    } catch (error) {
      console.error('Error deleting report:', error);
      toast({ type: 'error', title: 'Erro ao excluir denúncia' });
    }
  };

  const statCards = [
    { label: 'Total de Usuários', value: stats?.total_users || 0, icon: Users, color: 'text-primary-600 dark:text-primary-400', bgColor: 'bg-primary-100 dark:bg-primary-900/30' },
    { label: 'Total de Publicações', value: stats?.total_posts || 0, icon: FileText, color: 'text-green-600 dark:text-green-400', bgColor: 'bg-green-100 dark:bg-green-900/30' },
    { label: 'Publicações Publicadas', value: stats?.total_posts_published || 0, icon: CheckCircle, color: 'text-blue-600 dark:text-blue-400', bgColor: 'bg-blue-100 dark:bg-blue-900/30' },
    { label: 'Total de Comentários', value: stats?.total_comments || 0, icon: MessageSquare, color: 'text-purple-600 dark:text-purple-400', bgColor: 'bg-purple-100 dark:bg-purple-900/30' },
    { label: 'Total de Likes', value: stats?.total_likes || 0, icon: UserCheck, color: 'text-red-600 dark:text-red-400', bgColor: 'bg-red-100 dark:bg-red-900/30' },
    { label: 'Total de Visualizações', value: stats?.total_views || 0, icon: TrendingUp, color: 'text-orange-600 dark:text-orange-400', bgColor: 'bg-orange-100 dark:bg-orange-900/30' },
    { label: 'Rascunhos', value: stats?.total_posts_draft || 0, icon: FileText, color: 'text-yellow-600 dark:text-yellow-400', bgColor: 'bg-yellow-100 dark:bg-yellow-900/30' },
    { label: 'Arquivados', value: stats?.total_posts_archived || 0, icon: XCircle, color: 'text-gray-600 dark:text-gray-400', bgColor: 'bg-gray-100 dark:bg-gray-700' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Painel Administrativo</h1>
          <p className="text-gray-600 dark:text-gray-400">Visão geral da plataforma</p>
        </div>

        {/* Stat Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((card, index) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">{card.label}</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white">{card.value.toLocaleString('pt-BR')}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.bgColor}`}>
                  <card.icon className={`w-6 h-6 ${card.color}`} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Últimas Atividades */}
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              Últimas Atividades
            </h2>
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map(i => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.1 }}
                  className="p-4 border-b border-gray-100 dark:border-gray-700 last:border-0 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                    <Loader2 className="w-5 h-5 text-primary-600 dark:text-primary-400 animate-spin" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 dark:text-white">Atividade do sistema</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Há poucos minutos</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Denúncias Recentes */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Flag className="w-5 h-5 text-red-600 dark:text-red-400" />
              Denúncias Recentes
            </h2>
            <div className="mb-4 flex gap-4">
              <input
                type="search"
                placeholder="Buscar denúncias..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <select
                value={selectedStatus}
                onChange={handleStatusChange}
                className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="all">Todos os status</option>
                <option value="pending">Pendente</option>
                <option value="resolved">Resolvido</option>
                <option value="dismissed">Descartado</option>
              </select>
            </div>
            <div className="space-y-4">
              {isLoading || reports.length === 0 ? (
                <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                  <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-gray-800 rounded-full">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                  <p className="text-lg text-gray-500 dark:text-gray-400">Nenhuma denúncia recente</p>
                </div>
              ) : filteredReports.length === 0 ? (
                <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                  <p className="text-lg text-gray-500 dark:text-gray-400">Nenhuma denúncia encontrada com os filtros atuais</p>
                </div>
              ) : (
                <>
                  {filteredReports.map((report, index) => (
                    <motion.div
                      key={report.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer"
                      onClick={() => handleView(report)}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                          {getReasonIcon(report.reason)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">{getReasonLabel(report.reason)}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Reportado por @{report.reporter?.username}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                          report.status === 'pending' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300' :
                          report.status === 'resolved' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' :
                          'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                        }`}>
                          {getStatusBadge(report.status)}
                          {getStatusLabel(report.status)}
                        </span>
                        <div className="flex items-center gap-2">
                          <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(report.created_at)}</p>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(report.id);
                            }}
                            className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                            title="Excluir denúncia"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  <div className="text-center pt-4 border-t border-gray-200 dark:border-gray-700">
                    <a href="/admin/reports" className="text-primary-600 dark:text-primary-400 hover:underline text-sm font-medium">
                      Ver todas as denúncias →
                    </a>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Configurações Rápidas */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              Configurações Rápidas
            </h2>
            <div className="space-y-3">
              <Link to="/admin/users" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Gerenciar Usuários</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Ver, editar e banir usuários</p>
                </div>
              </Link>
              <Link to="/admin/posts" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Gerenciar Publicações</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Moderar posts e destaques</p>
                </div>
              </Link>
              <Link to="/admin/categories" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Gerenciar Categorias</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Criar e organizar categorias</p>
                </div>
              </Link>
              <Link to="/admin/reports" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                  <Flag className="w-5 h-5 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Gerenciar Denúncias</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Revisar e resolver denúncias</p>
                </div>
              </Link>
              <Link to="/admin/settings" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Configurações do Site</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Ajustar configurações globais</p>
                </div>
              </Link>
            </div>
          </div>
        </div>

        {/* View Report Modal */}
        {viewingReport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setViewingReport(null)}>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white dark:bg-gray-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Denúncia: {getReasonLabel(viewingReport.reason)}</h2>
                <button onClick={() => setViewingReport(null)} className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">Detalhes da denúncia</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                        {getReasonIcon(viewingReport.reason)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{getReasonLabel(viewingReport.reason)}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Motivo da denúncia</p>
                      </div>
                    </div>
                    {viewingReport.description && (
                      <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <p className="text-sm text-gray-600 dark:text-gray-400">Descrição:</p>
                        <p className="text-gray-900 dark:text-white mt-1">{viewingReport.description}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">Reportado por</h3>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    {viewingReport.reporter?.avatar_url ? (
                      <img src={viewingReport.reporter.avatar_url} alt="" className="w-10 h-10 rounded-full" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                        <span className="text-primary-600 dark:text-primary-400 font-semibold">
                          {viewingReport.reporter?.full_name?.[0] || viewingReport.reporter?.username?.[0] || '?'}
                        </span>
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {viewingReport.reporter?.full_name || viewingReport.reporter?.username || 'Desconhecido'}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">@{viewingReport.reporter?.username}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">Conteúdo denunciado</h3>
                  <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    {getTargetInfo(viewingReport)}
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-3">Atualizar status</h3>
                  <div className="flex gap-3">
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="pending">Pendente</option>
                      <option value="resolved">Resolvido</option>
                      <option value="dismissed">Descartado</option>
                    </select>
                    <button
                      onClick={handleSave}
                      className="px-6 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700"
                    >
                      Salvar
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}