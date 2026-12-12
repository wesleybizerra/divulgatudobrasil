import { useState, useEffect } from 'react';
import { useSupabase } from '../../contexts/SupabaseContext';
import { reportsService } from '../../services/supabase';
import { Report } from '../../types';
import { motion } from 'framer-motion';
import { Flag, AlertCircle, CheckCircle, XCircle, MoreHorizontal, Search, Filter, Download, Upload, Eye, EyeOff, Lock, Unlock, UserCheck, UserX, Shield, Bell, BellOff } from 'lucide-react';
import { toast } from '../../components/ui/toast';

export default function AdminReports() {
  const { supabase } = useSupabase();
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(null);
  const [editModal, setEditModal] = useState(null);

  useEffect(() => {
    const loadReports = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('reports')
          .select('*, reporter:profiles(*)')
          .order('created_at', { ascending: false });
        if (data) setReports(data);
      } catch (error) {
        console.error('Error loading reports:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadReports();
  }, []);

  const handleResolve = async (reportId: string, status: 'resolved' | 'dismissed') => {
    try {
      const { error } = await supabase
        .from('reports')
        .update({
          status,
          moderator_id: (await supabase.auth.getUser()).data?.user?.id,
          moderation_notes: `Resolvido via painel admin`,
          resolved_at: new Date().toISOString(),
        })
        .eq('id', reportId);
      if (error) throw error;
      setReports(reports.map(r => r.id === reportId ? { ...r, status } : r));
      toast({ type: 'success', title: `Denúncia ${status === 'resolved' ? 'resolvida' : 'arquivada'}` });
    } catch (error) {
      console.error('Error resolving report:', error);
      toast({ type: 'error', title: 'Erro ao resolver denúncia' });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Denúncias</h1>
          <p className="text-gray-600 dark:text-gray-400">Gerencie as denúncias da plataforma</p>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <Flag className="w-8 h-8" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Denúncias</h2>
          <p className="text-gray-500 dark:text-gray-400">Gerencie as denúncias da plataforma</p>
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
            ))
          </div>
        ) : (
          <div className="space-y-6">
            {reports.length > 0 ? (
              <motion.div className="space-y-6">
                {reports.map((report, index) => (
                  <motion.div
                    key={report.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 transition-all duration-300"
                  >
                    <div className="p-6">
                      <div className="flex items-center gap-4 mb-4">
                        <Flag className="w-8 h-8 text-red-600 dark:text-red-400" />
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 dark:text-white">
                            {report.reported_type} - {report.reported_id}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {report.reason} - {report.description || 'Sem descrição'}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            report.status === 'pending' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300' :
                            report.status === 'reviewing' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' :
                            report.status === 'resolved' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' :
                            'bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-300'
                          }`}>
                            {report.status}
                          </span>
                        </div>
                      </div>
                      <div className="mt-4">
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Denunciante: {report.reporter?.display_name || report.reporter?.username || report.reporter?.email}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {new Date(report.created_at).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-4 mt-4">
                        {report.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleResolve(report.id, 'resolved')}
                              className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
                            >
                              <CheckCircle className="w-5 h-5" />
                              Resolver
                            </button>
                            <button
                              onClick={() => handleResolve(report.id, 'dismissed')}
                              className="px-4 py-2 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700 transition-colors"
                            >
                              <XCircle className="w-5 h-5" />
                              Arquivar
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Estatísticas de Denúncias</h2>
            <div className="grid md:grid-cols-4 gap-6">
              <StatCard
                title="Total"
                value={reports.length.toLocaleString()}
                icon={<Flag className="w-6 h-6" />}
                color="text-primary-600 dark:text-primary-400"
              />
              <StatCard
                title="Pendentes"
                value={reports.filter(r => r.status === 'pending').length.toLocaleString()}
                icon={<AlertCircle className="w-6 h-6" />}
                color="text-yellow-600 dark:text-yellow-400"
              />
              <StatCard
                title="Resolvidas"
                value={reports.filter(r => r.status === 'resolved').length.toLocaleString()}
                icon={<CheckCircle className="w-6 h-6" />}
                color="text-green-600 dark:text-green-400"
              />
              <StatCard
                title="Arquivadas"
                value={reports.filter(r => r.status === 'dismissed').length.toLocaleString()}
                icon={<XCircle className="w-6 h-6" />}
                color="text-gray-600 dark:text-gray-400"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }: any) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}