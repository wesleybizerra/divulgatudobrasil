import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useSupabase } from '../../contexts/SupabaseContext';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Flag, Loader2, CheckCircle, XCircle, User, Shield, TrendingUp, Users, MessageSquare, FileText, BarChart3, Search, Trash2, Archive, Heart, ChevronRight, Eye, ChevronDown } from 'lucide-react';
import { useToast } from '../../components/ui/Toaster';
import { CinematicBackground } from '../../components/CinematicBackground';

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

function formatNumber(num: number) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toLocaleString('pt-BR');
}

function StatCard({ label, value, icon: Icon, color, bgColor, index }: { label: string; value: number; icon: React.ComponentType<{ className?: string }>; color: string; bgColor: string; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30, delay: index * 0.08 }}
      className="relative group p-5 lg:p-6 bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50
        hover:border-primary-300/50 dark:hover:border-primary-700/50
        hover:shadow-xl hover:shadow-primary-500/10
        transition-all duration-300"
    >
      <motion.div
        className="absolute top-0 left-0 right-0 h-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: `linear-gradient(90deg, ${color})` }}
      />
      <div className="relative z-10 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-1">{label}</p>
          <p className="text-3xl lg:text-4xl font-extrabold text-neutral-950 dark:text-neutral-50 tracking-tight bg-gradient-to-r from-neutral-950 to-primary-700 dark:from-neutral-50 dark:to-primary-400 bg-clip-text text-transparent">
            {formatNumber(value)}
          </p>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${bgColor}`}>
          <Icon className="w-6 h-6 text-white" aria-hidden="true" />
        </div>
      </div>
    </motion.div>
  );
}

function QuickLink({ icon: Icon, bgColor, title, description, href, index }: { icon: React.ComponentType<{ className?: string }>; bgColor: string; title: string; description: string; href: string; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      whileHover={{ x: 4 }}
    >
      <Link
        to={href}
        className="flex items-center gap-4 p-4 bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-xl border border-neutral-200/50 dark:border-neutral-700/50
          hover:border-primary-300/50 dark:hover:border-primary-700/50
          hover:shadow-lg hover:shadow-primary-500/10
          transition-all duration-300 group"
      >
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${bgColor} flex-shrink-0`}>
          <Icon className="w-5 h-5 text-white" aria-hidden="true" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-neutral-950 dark:text-neutral-50 truncate">{title}</p>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 truncate">{description}</p>
        </div>
        <ChevronRight className="w-5 h-5 text-neutral-400 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors flex-shrink-0" aria-hidden="true" />
      </Link>
    </motion.div>
  );
}

function ReportCard({ report, index, onView, onDelete }: { report: AdminReport; index: number; onView: () => void; onDelete: (e: React.MouseEvent) => void }) {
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
      case 'pending': return <AlertTriangle className="w-3 h-3" />;
      case 'resolved': return <CheckCircle className="w-3 h-3" />;
      case 'dismissed': return <XCircle className="w-3 h-3" />;
      default: return <AlertTriangle className="w-3 h-3" />;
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

  const getStatusColors = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300';
      case 'resolved': return 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300';
      case 'dismissed': return 'bg-neutral-100 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300';
      default: return 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300';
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="p-4 bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-xl border border-neutral-200/50 dark:border-neutral-700/50
        hover:border-primary-300/50 dark:hover:border-primary-700/50
        hover:shadow-lg hover:shadow-primary-500/10
        transition-all duration-300 cursor-pointer"
      onClick={onView}
    >
      <div className="flex items-start gap-3 mb-3">
        <div className="w-9 h-9 rounded-lg bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center flex-shrink-0">
          {getReasonIcon(report.reason)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-neutral-950 dark:text-neutral-50 truncate">{getReasonLabel(report.reason)}</p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Reportado por @{report.reporter?.username}</p>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColors(report.status)}`}>
            {getStatusBadge(report.status)}
            {getStatusLabel(report.status)}
          </span>
          <button
            onClick={onDelete}
            className="p-1.5 text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/20"
            title="Excluir denúncia"
            aria-label="Excluir denúncia"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <p className="text-xs text-neutral-500 dark:text-neutral-400">{formatDate(report.created_at)}</p>
        <Eye className="w-4 h-4 text-neutral-400" aria-hidden="true" />
      </div>
    </motion.div>
  );
}

function ReportModal({ report, onClose, onSave, editStatus, setEditStatus }: { report: AdminReport; onClose: () => void; onSave: () => void; editStatus: string; setEditStatus: (v: string) => void }) {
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
      case 'spam': return <AlertTriangle className="w-4 h-4" />;
      case 'inappropriate': return <Flag className="w-4 h-4" />;
      case 'harassment': return <User className="w-4 h-4" />;
      case 'copyright': return <FileText className="w-4 h-4" />;
      case 'fake': return <Shield className="w-4 h-4" />;
      default: return <MessageSquare className="w-4 h-4" />;
    }
  };

  const getTargetInfo = (report: AdminReport) => {
    if (report.reported_post) {
      return (
        <div>
          <p className="font-medium text-neutral-950 dark:text-neutral-50">Post: {report.reported_post.title}</p>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">Autor: ID {report.reported_post.author_id}</p>
        </div>
      );
    }
    if (report.reported_user) {
      return (
        <div>
          <p className="font-medium text-neutral-950 dark:text-neutral-50">Usuário: {report.reported_user.full_name || report.reported_user.username}</p>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">@{report.reported_user.username}</p>
        </div>
      );
    }
    if (report.reported_comment) {
      return (
        <div>
          <p className="font-medium text-neutral-950 dark:text-neutral-50">Comentário</p>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-md truncate">{report.reported_comment.content}</p>
        </div>
      );
    }
    return <p className="text-neutral-600 dark:text-neutral-400">Desconhecido</p>;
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
          className="bg-white dark:bg-neutral-950 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
          onClick={e => e.stopPropagation()}
        >
          <div className="p-5 lg:p-6 border-b border-neutral-200/50 dark:border-neutral-700/50 flex items-center justify-between">
            <h2 className="text-xl lg:text-2xl font-extrabold text-neutral-950 dark:text-neutral-50">Denúncia: {getReasonLabel(report.reason)}</h2>
            <button onClick={onClose} className="p-2 text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
              <XCircle className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
          <div className="p-5 lg:p-6 space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 uppercase tracking-wider mb-3">Detalhes da denúncia</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-4 bg-neutral-50 dark:bg-neutral-900/50 rounded-xl">
                  <div className="w-12 h-12 rounded-xl bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center flex-shrink-0">
                    {getReasonIcon(report.reason)}
                  </div>
                  <div>
                    <p className="font-semibold text-neutral-950 dark:text-neutral-50">{getReasonLabel(report.reason)}</p>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">Motivo da denúncia</p>
                  </div>
                </div>
                {report.description && (
                  <div className="p-4 bg-neutral-50 dark:bg-neutral-900/50 rounded-xl">
                    <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-1">Descrição:</p>
                    <p className="text-neutral-950 dark:text-neutral-50">{report.description}</p>
                  </div>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 uppercase tracking-wider mb-3">Reportado por</h3>
              <div className="flex items-center gap-4 p-4 bg-neutral-50 dark:bg-neutral-900/50 rounded-xl">
                {report.reporter?.avatar_url ? (
                  <img src={report.reporter.avatar_url} alt="" className="w-12 h-12 rounded-full" />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                    <span className="text-primary-600 dark:text-primary-400 font-semibold text-lg">
                      {report.reporter?.full_name?.[0] || report.reporter?.username?.[0] || '?'}
                    </span>
                  </div>
                )}
                <div>
                  <p className="font-semibold text-neutral-950 dark:text-neutral-50">
                    {report.reporter?.full_name || report.reporter?.username || 'Desconhecido'}
                  </p>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">@{report.reporter?.username}</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 uppercase tracking-wider mb-3">Conteúdo denunciado</h3>
              <div className="p-4 bg-neutral-50 dark:bg-neutral-900/50 rounded-xl">
                {getTargetInfo(report)}
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-200/50 dark:border-neutral-700/50">
              <h3 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 uppercase tracking-wider mb-4">Atualizar status</h3>
              <div className="flex gap-3">
                <select
                  value={editStatus}
                  onChange={e => setEditStatus(e.target.value)}
                  className="flex-1 px-4 py-3 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50 rounded-xl text-sm text-neutral-950 dark:text-neutral-50 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-transparent cursor-pointer appearance-none bg-no-repeat pr-10"
                  style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundPosition: 'right 0.75rem center', backgroundSize: '1rem' }}
                >
                  <option value="pending">Pendente</option>
                  <option value="resolved">Resolvido</option>
                  <option value="dismissed">Descartado</option>
                </select>
                <button
                  onClick={onSave}
                  className="px-8 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-primary-800 transition-all duration-300 shadow-lg shadow-primary-500/25 flex-shrink-0"
                >
                  Salvar alterações
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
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

  const handleDelete = async (reportId: string, e: React.MouseEvent) => {
    e.stopPropagation();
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
    { label: 'Total de Usuários', value: stats?.total_users || 0, icon: Users, color: '#3B82F6', bgColor: 'bg-blue-100 dark:bg-blue-900/30' },
    { label: 'Total de Publicações', value: stats?.total_posts || 0, icon: FileText, color: '#10B981', bgColor: 'bg-emerald-100 dark:bg-emerald-900/30' },
    { label: 'Publicações Publicadas', value: stats?.total_posts_published || 0, icon: CheckCircle, color: '#06B6D4', bgColor: 'bg-cyan-100 dark:bg-cyan-900/30' },
    { label: 'Total de Comentários', value: stats?.total_comments || 0, icon: MessageSquare, color: '#8B5CF6', bgColor: 'bg-violet-100 dark:bg-violet-900/30' },
    { label: 'Total de Likes', value: stats?.total_likes || 0, icon: Heart, color: '#EF4444', bgColor: 'bg-rose-100 dark:bg-rose-900/30' },
    { label: 'Total de Visualizações', value: stats?.total_views || 0, icon: TrendingUp, color: '#F59E0B', bgColor: 'bg-amber-100 dark:bg-amber-900/30' },
    { label: 'Rascunhos', value: stats?.total_posts_draft || 0, icon: FileText, color: '#F97316', bgColor: 'bg-orange-100 dark:bg-orange-900/30' },
    { label: 'Arquivados', value: stats?.total_posts_archived || 0, icon: Archive, color: '#6B7280', bgColor: 'bg-neutral-100 dark:bg-neutral-700' },
  ];

  const quickLinks = [
    { icon: Users, color: '#3B82F6', bgColor: 'bg-blue-100 dark:bg-blue-900/30', title: 'Gerenciar Usuários', description: 'Ver, editar e banir usuários', href: '/admin/users' },
    { icon: FileText, color: '#10B981', bgColor: 'bg-emerald-100 dark:bg-emerald-900/30', title: 'Gerenciar Publicações', description: 'Moderar posts e destaques', href: '/admin/posts' },
    { icon: BarChart3, color: '#8B5CF6', bgColor: 'bg-violet-100 dark:bg-violet-900/30', title: 'Gerenciar Categorias', description: 'Criar e organizar categorias', href: '/admin/categories' },
    { icon: Flag, color: '#EF4444', bgColor: 'bg-rose-100 dark:bg-rose-900/30', title: 'Gerenciar Denúncias', description: 'Revisar e resolver denúncias', href: '/admin/reports' },
    { icon: Shield, color: '#6B7280', bgColor: 'bg-neutral-100 dark:bg-neutral-700', title: 'Configurações do Site', description: 'Ajustar configurações globais', href: '/admin/settings' },
  ];

  return (
    <div className="min-h-screen relative">
      <CinematicBackground intensity="subtle" />

      <div className="relative z-10 max-w-7xl mx-auto p-4 lg:p-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8 lg:mb-12"
        >
          <h1 className="text-3xl lg:text-4xl font-extrabold text-neutral-950 dark:text-neutral-50 tracking-tight bg-gradient-to-r from-neutral-950 via-neutral-800 to-primary-700 dark:from-neutral-50 dark:via-neutral-200 dark:to-primary-400 bg-clip-text text-transparent mb-2">
            Painel Administrativo
          </h1>
          <p className="text-lg text-neutral-600 dark:text-neutral-400">Visão geral da plataforma e gestão de conteúdo</p>
        </motion.div>

        {/* Stat Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 mb-10 lg:mb-12"
        >
          {statCards.map((card, index) => (
            <StatCard key={card.label} {...card} index={index} />
          ))}
        </motion.div>

        {/* Main Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="grid lg:grid-cols-3 gap-6"
        >
          {/* Recent Reports */}
          <motion.div className="lg:col-span-2">
            <div className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50 p-5 lg:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <h2 className="flex items-center gap-2 text-xl lg:text-2xl font-extrabold text-neutral-950 dark:text-neutral-50">
                  <Flag className="w-5 h-5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                  Denúncias Recentes
                </h2>
                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" aria-hidden="true" />
                    <input
                      type="search"
                      placeholder="Buscar denúncias..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50 rounded-xl text-sm text-neutral-950 dark:text-neutral-50 placeholder-neutral-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-transparent transition-all duration-300"
                      aria-label="Buscar denúncias"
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
                    <option value="pending">Pendente</option>
                    <option value="resolved">Resolvido</option>
                    <option value="dismissed">Descartado</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                {isLoading || reports.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <motion.div
                      className="w-16 h-16 mx-auto mb-4 bg-neutral-100 dark:bg-neutral-800 rounded-full flex items-center justify-center"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    >
                      <Loader2 className="w-6 h-6 text-primary-600 dark:text-primary-400 animate-spin" aria-hidden="true" />
                    </motion.div>
                    <p className="text-lg text-neutral-600 dark:text-neutral-400">Nenhuma denúncia recente</p>
                  </motion.div>
                ) : filteredReports.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <Flag className="w-16 h-16 mx-auto mb-4 text-neutral-300 dark:text-neutral-600" aria-hidden="true" />
                    <p className="text-lg text-neutral-600 dark:text-neutral-400">Nenhuma denúncia encontrada com os filtros atuais</p>
                  </motion.div>
                ) : (
                  <>
                    {filteredReports.map((report, index) => (
                      <ReportCard
                        key={report.id}
                        report={report}
                        index={index}
                        onView={() => handleView(report)}
                        onDelete={e => handleDelete(report.id, e)}
                      />
                    ))}
                    <div className="text-center pt-4 border-t border-neutral-200/50 dark:border-neutral-700/50">
                      <Link
                        to="/admin/reports"
                        className="inline-flex items-center gap-2 text-primary-600 dark:text-primary-400 font-semibold hover:text-primary-700 dark:hover:text-primary-300 transition-colors group"
                      >
                        Ver todas as denúncias
                        <ChevronDown className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                      </Link>
                    </div>
                  </>
                )}
              </div>
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div>
            <div className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50 p-5 lg:p-6 h-full">
              <h2 className="flex items-center gap-2 text-xl lg:text-2xl font-extrabold text-neutral-950 dark:text-neutral-50 mb-6">
                <BarChart3 className="w-5 h-5 text-primary-600 dark:text-primary-400" aria-hidden="true" />
                Ações Rápidas
              </h2>
              <div className="space-y-3">
                {quickLinks.map((link, index) => (
                  <QuickLink key={link.title} {...link} index={index} />
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Report Modal */}
        {viewingReport && (
          <ReportModal
            report={viewingReport}
            onClose={() => setViewingReport(null)}
            onSave={handleSave}
            editStatus={editStatus}
            setEditStatus={setEditStatus}
          />
        )}
      </div>
    </div>
  );
}