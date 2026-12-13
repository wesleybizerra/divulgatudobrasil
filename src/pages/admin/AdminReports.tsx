import { useState, useEffect } from 'react';
import { useSupabase } from '../../contexts/SupabaseContext';
import { motion } from 'framer-motion';
import { Search, Trash2, Eye, Flag, CheckCircle, XCircle, AlertTriangle, Shield, User, MessageSquare, FileText } from 'lucide-react';
import { useToast } from '../../components/ui/Toaster';
import { adminService } from '../../services/supabase';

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

export default function AdminReports() {
  const { supabase } = useSupabase();
  const { toast } = useToast();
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
    const fetchReports = async () => {
      setIsLoading(true);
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
          .order('created_at', { ascending: false });

        if (error) throw error;

        setReports(data || []);
      } catch (error) {
        console.error('Error fetching reports:', error);
        toast({ type: 'error', title: 'Erro ao carregar denúncias' });
      } finally {
        setIsLoading(false);
      }
    };

    fetchReports();
  }, [supabase, toast]);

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
      const { error } = await adminService.resolveReport(viewingReport.id, editStatus as 'resolved' | 'dismissed');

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
      // Note: Direct delete of reports not exposed via RPC, use direct table operation
      // This is acceptable as reports don't have counter fields that need protection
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
        return <span className="w-3 h-3" />;
      case 'resolved':
        return <CheckCircle className="w-3 h-3" />;
      case 'dismissed':
        return <XCircle className="w-3 h-3" />;
      default:
        return <span className="w-3 h-3" />;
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

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Denúncias</h1>
          <p className="text-gray-600 dark:text-gray-400">{reports.length} denúncias no total</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar denúncias..."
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
              <option value="pending">Pendentes</option>
              <option value="resolved">Resolvidas</option>
              <option value="dismissed">Descartadas</option>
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
          ) : filteredReports.length === 0 ? (
            <div className="p-12 text-center text-gray-500 dark:text-gray-400">
              Nenhuma denúncia encontrada
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr className="text-left text-sm font-semibold text-gray-600 dark:text-gray-400">
                    <th className="px-6 py-4">Denúncia</th>
                    <th className="px-6 py-4 hidden md:table-cell">Reportado por</th>
                    <th className="px-6 py-4 hidden lg:table-cell">Alvo</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 hidden md:table-cell">Criado em</th>
                    <th className="px-6 py-4">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredReports.map((report, index) => (
                    <motion.tr
                      key={report.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                            {getReasonIcon(report.reason)}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">{getReasonLabel(report.reason)}</p>
                            {report.description && (
                              <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs truncate">{report.description}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell">
                        <div className="flex items-center gap-2">
                          {report.reporter?.avatar_url ? (
                            <img src={report.reporter.avatar_url} alt="" className="w-8 h-8 rounded-full" />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                              <span className="text-primary-600 dark:text-primary-400 text-xs font-semibold">
                                {report.reporter?.full_name?.[0] || report.reporter?.username?.[0] || '?'}
                              </span>
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white text-sm">
                              {report.reporter?.full_name || report.reporter?.username || 'Desconhecido'}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">@{report.reporter?.username}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden lg:table-cell">
                        {getTargetInfo(report)}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                          report.status === 'pending' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300' :
                          report.status === 'resolved' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' :
                          'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                        }`}>
                          {getStatusBadge(report.status)}
                          {getStatusLabel(report.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell text-sm text-gray-500 dark:text-gray-400">
                        {formatDate(report.created_at)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleView(report)}
                            className="p-2 text-primary-600 hover:bg-primary-100 dark:hover:bg-primary-900/30 rounded transition-colors"
                            title="Visualizar"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(report.id)}
                            className="p-2 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 rounded transition-colors"
                            title="Excluir"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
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