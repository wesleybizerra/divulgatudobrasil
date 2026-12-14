import { X, Eye, Flag, AlertTriangle, CheckCircle2, Search, Clock, MessageSquare, Video } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { useSupabase } from '../../contexts/SupabaseContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '../../components/ui/Toaster';
import type { Report, Profile, Post, Comment } from '../../types';

interface AdminReport extends Report {
  reporter: Profile;
  reportedUser?: Profile;
  reportedPost?: Post;
  reportedComment?: Comment;
}

function formatDate(date: string | null) {
  if (!date) return 'Nunca';
  return new Date(date).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getReasonLabel(reason: string) {
  const reasons: Record<string, string> = {
    spam: 'Spam',
    inappropriate: 'Inapropriado',
    harassment: 'Assédio',
    hate_speech: 'Discurso de ódio',
    violence: 'Violência',
    illegal: 'Atividade ilegal',
    copyright: 'Direitos autorais',
    misinformation: 'Desinformação',
    impersonation: 'Impersonação',
    scam: 'Golpe',
    other: 'Outro',
  };
  return reasons[reason] || reason;
}

function ReportCard({ report, index, onView, onResolve, onDismiss }: {
  report: AdminReport;
  index: number;
  onView: () => void;
  onResolve: () => void;
  onDismiss: () => void;
}) {
  const getStatusConfig = () => {
    switch (report.status) {
      case 'pending':
        return { label: 'Pendente', color: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300', icon: <Clock className="w-3 h-3" aria-hidden="true" /> };
      case 'reviewing':
        return { label: 'Em análise', color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300', icon: <Eye className="w-3 h-3" aria-hidden="true" /> };
      case 'resolved':
        return { label: 'Resolvido', color: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300', icon: <CheckCircle2 className="w-3 h-3" aria-hidden="true" /> };
      case 'dismissed':
        return { label: 'Arquivado', color: 'bg-neutral-100 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300', icon: <X className="w-3 h-3" aria-hidden="true" /> };
    }
  };

  const statusConfig = getStatusConfig();

  const getReportedContentPreview = () => {
    if (report.reported_type === 'post' && report.reportedPost) {
      return (
        <div className="flex items-start gap-3">
          {report.reportedPost.featured_image_url && (
            <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-neutral-200 dark:bg-neutral-700">
              <img src={report.reportedPost.featured_image_url} alt="" className="w-full h-full object-cover" />
            </div>
          )}
          {report.reportedPost.video_url && !report.reportedPost.featured_image_url && (
            <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-neutral-200 dark:bg-neutral-700 flex items-center justify-center">
              <Video className="w-6 h-6 text-neutral-400" aria-hidden="true" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="font-medium text-neutral-950 dark:text-neutral-50 truncate">{report.reportedPost.title}</p>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 truncate line-clamp-2 mt-1">{report.reportedPost.content || 'Sem descrição'}</p>
          </div>
        </div>
      );
    }
    if (report.reported_type === 'comment' && report.reportedComment) {
      return (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center flex-shrink-0">
            <MessageSquare className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-neutral-950 dark:text-neutral-50 truncate">Comentário</p>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 truncate line-clamp-2 mt-1">{report.reportedComment.content}</p>
          </div>
        </div>
      );
    }
    if (report.reported_type === 'profile' && report.reportedUser) {
      return (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center flex-shrink-0">
            <span className="text-white font-semibold">
              {report.reportedUser.display_name?.[0] || report.reportedUser.username?.[0] || 'U'}
            </span>
          </div>
          <div>
            <p className="font-medium text-neutral-950 dark:text-neutral-50">@{report.reportedUser.username}</p>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">{report.reportedUser.display_name || ''}</p>
          </div>
        </div>
      );
    }
    return (
      <div className="flex items-center gap-3 text-neutral-500 dark:text-neutral-400">
        <AlertTriangle className="w-5 h-5" aria-hidden="true" />
        <span>Conteúdo não disponível</span>
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50 p-5 lg:p-6 hover:border-primary-200/50 dark:hover:border-primary-800/50 transition-all duration-300"
    >
      {/* Header */}
      <div className="flex items-start gap-4 mb-4">
        <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
          <Flag className="w-5 h-5 text-white" aria-hidden="true" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className="font-semibold text-neutral-950 dark:text-neutral-50 truncate">
              {'@' + (report.reporter.username || report.reporter.display_name || 'Anônimo')}
            </span>
            <span className="text-sm text-neutral-500 dark:text-neutral-400">denunciou</span>
            {report.reported_type === 'profile' && report.reportedUser && (
              <>
                <span className="font-medium text-primary-600 dark:text-primary-400 truncate max-w-xs">
                  {'@' + (report.reportedUser.username || report.reportedUser.display_name)}
                </span>
              </>
            )}
            {report.reported_type === 'post' && report.reportedPost && (
              <>
                <span className="text-sm text-neutral-500 dark:text-neutral-400">o post</span>
                <span className="font-medium text-secondary-600 dark:text-secondary-400 truncate max-w-xs">
                  "{report.reportedPost.title?.slice(0, 30)}..."
                </span>
              </>
            )}
            {report.reported_type === 'comment' && (
              <>
                <span className="text-sm text-neutral-500 dark:text-neutral-400">o comentário</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-3 text-sm text-neutral-500 dark:text-neutral-400 flex-wrap">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              {formatDate(report.created_at)}
            </span>
            <span className={statusConfig.color + ' px-2.5 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1'}>
              {statusConfig.icon}
              {statusConfig.label}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={onView}
            className="p-2.5 text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition-colors"
            title="Ver detalhes"
            aria-label="Ver detalhes da denúncia"
          >
            <Eye className="w-4.5 h-4.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Reason & Details */}
      <div className="mb-4 p-4 bg-neutral-50/50 dark:bg-neutral-900/50 rounded-xl border border-neutral-200/50 dark:border-neutral-700/50">
        <div className="flex items-center gap-2 mb-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          <span className="font-medium text-neutral-950 dark:text-neutral-50">Motivo: </span>
          <span className="text-neutral-700 dark:text-neutral-300 capitalize">{getReasonLabel(report.reason)}</span>
        </div>
        {report.description && (
          <p className="text-sm text-neutral-600 dark:text-neutral-400 ml-6">
            {report.description}
          </p>
        )}
      </div>

      {/* Reported Content Preview */}
      <div className="mb-4 p-4 bg-primary-50/50 dark:bg-primary-900/10 rounded-xl border border-primary-200/50 dark:border-primary-800/50">
        <p className="text-xs font-medium text-primary-700 dark:text-primary-300 mb-2">Conteúdo denunciado</p>
        {getReportedContentPreview()}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-4 border-t border-neutral-200/50 dark:border-neutral-700/50">
        {report.status === 'pending' && (
          <>
            <button
              onClick={onResolve}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              Resolver
            </button>
            <button
              onClick={onDismiss}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              Arquivar
            </button>
          </>
        )}
        {report.status === 'reviewing' && (
          <>
            <button
              onClick={onResolve}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              Marcar resolvido
            </button>
            <button
              onClick={onDismiss}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              Arquivar
            </button>
          </>
        )}
        {['resolved', 'dismissed'].includes(report.status) && (
          <span className="text-sm text-neutral-500 dark:text-neutral-400">
            {report.status === 'resolved' ? 'Denúncia resolvida' : 'Denúncia arquivada'}
            {report.resolved_at && ` em ${formatDate(report.resolved_at)}`}
          </span>
        )}
      </div>
    </motion.div>
  );
}

function StatCard({ label, value, icon: Icon, color, index }: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 + index * 0.05 }}
      className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50 p-5 lg:p-6 hover:border-primary-200/50 dark:hover:border-primary-800/50 transition-all duration-300"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">{label}</p>
          <p className="text-3xl lg:text-4xl font-extrabold text-neutral-950 dark:text-neutral-50 mt-1">{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-white`}>
          <Icon className="w-6 h-6" aria-hidden="true" />
        </div>
      </div>
    </motion.div>
  );
}

export default function AdminReports() {
  const { supabase } = useSupabase();
  const { toast } = useToast();
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [viewingReport, setViewingReport] = useState<AdminReport | null>(null);

  const fetchReports = useCallback(async () => {
    setIsLoading(true);
    try {
      // First fetch reports with reporter
      const { data: reportsData, error: reportsError } = await supabase
        .from('reports')
        .select(`
          *,
          reporter:profiles!reports_reporter_id_fkey(*)
        `)
        .order('created_at', { ascending: false });

      if (reportsError) throw reportsError;

      if (!reportsData || reportsData.length === 0) {
        setReports([]);
        setIsLoading(false);
        return;
      }

      // Group reported_ids by type for batch fetching
      const postIds = reportsData
        .filter(r => r.reported_type === 'post')
        .map(r => r.reported_id);
      const commentIds = reportsData
        .filter(r => r.reported_type === 'comment')
        .map(r => r.reported_id);
      const profileIds = reportsData
        .filter(r => r.reported_type === 'profile')
        .map(r => r.reported_id);

      // Fetch related entities in parallel
      const [postsData, commentsData, profilesData] = await Promise.all([
        postIds.length > 0 ? supabase.from('posts').select('*').in('id', postIds) : { data: null, error: null },
        commentIds.length > 0 ? supabase.from('comments').select('*, author:profiles!comments_author_id_fkey(*)').in('id', commentIds) : { data: null, error: null },
        profileIds.length > 0 ? supabase.from('profiles').select('*').in('id', profileIds) : { data: null, error: null },
      ]);

      if (postsData.error) throw postsData.error;
      if (commentsData.error) throw commentsData.error;
      if (profilesData.error) throw profilesData.error;

      // Create lookup maps
      const postsMap = new Map<string, Post>((postsData.data || []).map(p => [p.id, p]));
      const commentsMap = new Map<string, Comment>((commentsData.data || []).map(c => [c.id, c]));
      const profilesMap = new Map<string, Profile>((profilesData.data || []).map(p => [p.id, p]));

      // Merge data
      const enrichedReports: AdminReport[] = reportsData.map(report => {
        let reportedUser: Profile | undefined;
        let reportedPost: Post | undefined;
        let reportedComment: Comment | undefined;

        if (report.reported_type === 'profile') {
          reportedUser = profilesMap.get(report.reported_id);
        } else if (report.reported_type === 'post') {
          reportedPost = postsMap.get(report.reported_id);
        } else if (report.reported_type === 'comment') {
          reportedComment = commentsMap.get(report.reported_id);
        }

        return {
          ...report,
          reportedUser,
          reportedPost,
          reportedComment,
        } as AdminReport;
      });

      setReports(enrichedReports);
    } catch (error) {
      console.error('Error fetching reports:', error);
      toast({ type: 'error', title: 'Erro ao carregar denúncias' });
    } finally {
      setIsLoading(false);
    }
  }, [supabase, toast]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const filteredReports = reports.filter(report => {
    const matchesSearch = report.reporter.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.reporter.display_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.reportedUser?.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.reportedUser?.display_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.reportedPost?.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.reason.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || report.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const handleResolve = async (reportId: string) => {
    try {
      // Use direct update since RPC might not exist
      const { error } = await supabase
        .from('reports')
        .update({
          status: 'resolved',
          moderator_id: supabase.auth.getUser().then(({ data }) => data.user?.id),
          moderation_notes: 'Resolvido pelo administrador',
          resolved_at: new Date().toISOString(),
        })
        .eq('id', reportId);

      if (error) throw error;

      toast({ type: 'success', title: 'Denúncia resolvida' });
      setReports(reports.map(r => r.id === reportId ? { ...r, status: 'resolved', resolved_at: new Date().toISOString() } : r));
    } catch (error) {
      console.error('Error resolving report:', error);
      toast({ type: 'error', title: 'Erro ao resolver denúncia' });
    }
  };

  const handleDismiss = async (reportId: string) => {
    try {
      const { error } = await supabase
        .from('reports')
        .update({
          status: 'dismissed',
          moderator_id: supabase.auth.getUser().then(({ data }) => data.user?.id),
          moderation_notes: 'Arquivado pelo administrador',
          resolved_at: new Date().toISOString(),
        })
        .eq('id', reportId);

      if (error) throw error;

      toast({ type: 'success', title: 'Denúncia arquivada' });
      setReports(reports.map(r => r.id === reportId ? { ...r, status: 'dismissed', resolved_at: new Date().toISOString() } : r));
    } catch (error) {
      console.error('Error dismissing report:', error);
      toast({ type: 'error', title: 'Erro ao arquivar denúncia' });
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
          Denúncias
        </h1>
        <p className="text-lg text-neutral-600 dark:text-neutral-400">
          {reports.filter(r => r.status === 'pending').length} pendentes · {reports.filter(r => r.status === 'reviewing').length} em análise
        </p>
      </motion.div>

      {/* Stats Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <StatCard
          label="Total"
          value={reports.length}
          icon={Flag}
          color="from-primary-500 to-secondary-500"
          index={0}
        />
        <StatCard
          label="Pendentes"
          value={reports.filter(r => r.status === 'pending').length}
          icon={Clock}
          color="from-amber-500 to-orange-500"
          index={1}
        />
        <StatCard
          label="Em análise"
          value={reports.filter(r => r.status === 'reviewing').length}
          icon={Eye}
          color="from-blue-500 to-cyan-500"
          index={2}
        />
        <StatCard
          label="Resolvidas"
          value={reports.filter(r => r.status === 'resolved').length}
          icon={CheckCircle2}
          color="from-emerald-500 to-teal-500"
          index={3}
        />
      </motion.div>

      {/* Reports List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50 overflow-hidden shadow-sm"
      >
        {/* Search & Filter Bar */}
        <div className="p-4 lg:p-6 border-b border-neutral-200/50 dark:border-neutral-700/50 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" aria-hidden="true" />
            <input
              type="search"
              placeholder="Buscar por usuário, motivo ou detalhes..."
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
            <option value="pending">Pendentes</option>
            <option value="reviewing">Em análise</option>
            <option value="resolved">Resolvidas</option>
            <option value="dismissed">Arquivadas</option>
          </select>
        </div>

        {/* Reports */}
        {isLoading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3].map(i => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className="animate-pulse p-6 bg-neutral-50/50 dark:bg-neutral-900/50 rounded-xl border border-neutral-200/50 dark:border-neutral-700/50"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-1/3" />
                    <div className="h-3 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-1/2" />
                  </div>
                </div>
                <div className="h-4 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-3/4" />
              </motion.div>
            ))}
          </div>
        ) : filteredReports.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-12 lg:p-16 text-center"
          >
            <Flag className="w-16 h-16 mx-auto mb-4 text-neutral-300 dark:text-neutral-600" aria-hidden="true" />
            <p className="text-lg text-neutral-600 dark:text-neutral-400">Nenhuma denúncia encontrada</p>
            <p className="text-sm text-neutral-500 dark:text-neutral-500 mt-1">Tente ajustar os filtros ou a busca</p>
          </motion.div>
        ) : (
          <div className="p-4 lg:p-6 space-y-4">
            {filteredReports.map((report, index) => (
              <ReportCard
                key={report.id}
                report={report}
                index={index}
                onView={() => setViewingReport(report)}
                onResolve={() => handleResolve(report.id)}
                onDismiss={() => handleDismiss(report.id)}
              />
            ))}
          </div>
        )}
      </motion.div>

      {/* View Modal */}
      <AnimatePresence>
        {viewingReport && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setViewingReport(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 border-b border-neutral-200/50 dark:border-neutral-700/50 flex items-center justify-between">
                <h2 id="report-modal-title" className="text-xl font-bold text-neutral-950 dark:text-neutral-50">Detalhes da Denúncia</h2>
                <button
                  onClick={() => setViewingReport(null)}
                  className="p-2 text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition-colors"
                  aria-label="Fechar"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Reporter */}
                <div className="bg-neutral-50/50 dark:bg-neutral-800/50 rounded-xl p-4 border border-neutral-200/50 dark:border-neutral-700/50">
                  <p className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider mb-2">Denunciante</p>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                      <span className="text-white font-semibold">
                        {viewingReport.reporter.display_name?.[0] || viewingReport.reporter.username?.[0] || 'A'}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-neutral-950 dark:text-neutral-50">@{viewingReport.reporter.username}</p>
                      <p className="text-sm text-neutral-500 dark:text-neutral-400">{viewingReport.reporter.display_name}</p>
                    </div>
                  </div>
                </div>

                {/* Reported User */}
                {viewingReport.reported_type === 'profile' && viewingReport.reportedUser && (
                  <div className="bg-neutral-50/50 dark:bg-neutral-800/50 rounded-xl p-4 border border-neutral-200/50 dark:border-neutral-700/50">
                    <p className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider mb-2">Usuário Denunciado</p>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-rose-500 to-red-500 flex items-center justify-center">
                        <span className="text-white font-semibold">
                          {viewingReport.reportedUser.display_name?.[0] || viewingReport.reportedUser.username?.[0] || 'U'}
                        </span>
                      </div>
                      <div>
                        <p className="font-semibold text-neutral-950 dark:text-neutral-50">@{viewingReport.reportedUser.username}</p>
                        <p className="text-sm text-neutral-500 dark:text-neutral-400">{viewingReport.reportedUser.display_name}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Reported Post */}
                {viewingReport.reported_type === 'post' && viewingReport.reportedPost && (
                  <div className="bg-neutral-50/50 dark:bg-neutral-800/50 rounded-xl p-4 border border-neutral-200/50 dark:border-neutral-700/50">
                    <p className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider mb-2">Post Denunciado</p>
                    <div className="flex gap-3">
                      {viewingReport.reportedPost.featured_image_url && (
                        <div className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0 bg-neutral-200 dark:bg-neutral-700">
                          <img src={viewingReport.reportedPost.featured_image_url} alt="" className="w-full h-full object-cover" />
                        </div>
                      )}
                      {viewingReport.reportedPost.video_url && !viewingReport.reportedPost.featured_image_url && (
                        <div className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0 bg-neutral-200 dark:bg-neutral-700 flex items-center justify-center">
                          <Video className="w-8 h-8 text-neutral-400" aria-hidden="true" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-neutral-950 dark:text-neutral-50 truncate">{viewingReport.reportedPost.title}</p>
                        <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 line-clamp-3">{viewingReport.reportedPost.content}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Reported Comment */}
                {viewingReport.reported_type === 'comment' && viewingReport.reportedComment && (
                  <div className="bg-neutral-50/50 dark:bg-neutral-800/50 rounded-xl p-4 border border-neutral-200/50 dark:border-neutral-700/50">
                    <p className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider mb-2">Comentário Denunciado</p>
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-semibold">
                          {viewingReport.reportedComment.author?.display_name?.[0] || viewingReport.reportedComment.author?.username?.[0] || 'U'}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-neutral-950 dark:text-neutral-50">@{viewingReport.reportedComment.author?.username || 'Anônimo'}</p>
                        <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">{viewingReport.reportedComment.content}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Reason & Details */}
                <div className="bg-amber-50/50 dark:bg-amber-900/10 rounded-xl p-4 border border-amber-200/50 dark:border-amber-800/50">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                    <span className="font-semibold text-neutral-950 dark:text-neutral-50">Motivo: </span>
                    <span className="text-neutral-700 dark:text-neutral-300 capitalize">{getReasonLabel(viewingReport.reason)}</span>
                  </div>
                  {viewingReport.description && (
                    <p className="text-sm text-neutral-700 dark:text-neutral-300 ml-6 mt-2">{viewingReport.description}</p>
                  )}
                </div>

                {/* Status & Timestamps */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-neutral-50/50 dark:bg-neutral-800/50 rounded-xl p-4 border border-neutral-200/50 dark:border-neutral-700/50">
                    <p className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider mb-1">Status</p>
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium ${
                      viewingReport.status === 'pending' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300' :
                      viewingReport.status === 'reviewing' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' :
                      viewingReport.status === 'resolved' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300' :
                      'bg-neutral-100 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300'
                    }`}>
                      {viewingReport.status === 'pending' && <Clock className="w-3 h-3" aria-hidden="true" />}
                      {viewingReport.status === 'reviewing' && <Eye className="w-3 h-3" aria-hidden="true" />}
                      {viewingReport.status === 'resolved' && <CheckCircle2 className="w-3 h-3" aria-hidden="true" />}
                      {viewingReport.status === 'dismissed' && <X className="w-3 h-3" aria-hidden="true" />}
                      {viewingReport.status === 'pending' ? 'Pendente' :
                       viewingReport.status === 'reviewing' ? 'Em análise' :
                       viewingReport.status === 'resolved' ? 'Resolvido' : 'Arquivado'}
                    </span>
                  </div>
                  <div className="bg-neutral-50/50 dark:bg-neutral-800/50 rounded-xl p-4 border border-neutral-200/50 dark:border-neutral-700/50">
                    <p className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider mb-1">Criado em</p>
                    <p className="text-neutral-700 dark:text-neutral-300">{formatDate(viewingReport.created_at)}</p>
                  </div>
                </div>

                {/* Actions */}
                {viewingReport.status === 'pending' || viewingReport.status === 'reviewing' ? (
                  <div className="flex gap-3 pt-4 border-t border-neutral-200/50 dark:border-neutral-700/50">
                    <button
                      onClick={() => {
                        handleResolve(viewingReport.id);
                        setViewingReport(null);
                      }}
                      className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 className="w-4.5 h-4.5" aria-hidden="true" />
                      Resolver
                    </button>
                    <button
                      onClick={() => {
                        handleDismiss(viewingReport.id);
                        setViewingReport(null);
                      }}
                      className="flex-1 py-3 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
                    >
                      <X className="w-4.5 h-4.5" aria-hidden="true" />
                      Arquivar
                    </button>
                  </div>
                ) : (
                  <div className="pt-4 border-t border-neutral-200/50 dark:border-neutral-700/50">
                    <p className="text-center text-sm text-neutral-500 dark:text-neutral-400">
                      {viewingReport.status === 'resolved' ? 'Esta denúncia foi resolvida' : 'Esta denúncia foi arquivada'}
                      {viewingReport.resolved_at && ` em ${formatDate(viewingReport.resolved_at)}`}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}