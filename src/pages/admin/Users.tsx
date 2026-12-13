import { useState, useEffect } from 'react';
import { useSupabase } from '../../contexts/SupabaseContext';
import { motion } from 'framer-motion';
import { Users, Edit, AlertCircle, X } from 'lucide-react';
import { toast } from '../../components/ui/toast';

interface UserProfile {
  id: string;
  username: string;
  display_name?: string;
  email: string;
  location?: string;
  created_at: string;
  role?: string;
  is_banned?: boolean;
}

export default function AdminUsers() {
  const { supabase } = useSupabase();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editModal, setEditModal] = useState<UserProfile | null>(null);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  useEffect(() => {
    const loadUsers = async () => {
      setIsLoading(true);
      try {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false });
        if (data) setUsers(data);
      } catch (error) {
        console.error('Error loading users:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadUsers();
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir este usuário?')) {
      setIsDeleting(id);
      try {
        const { error } = await supabase
          .from('profiles')
          .delete()
          .eq('id', id);
        if (error) throw error;
        setUsers(users.filter(u => u.id !== id));
        toast({ type: 'success', title: 'Usuário excluído' });
      } catch (error) {
        console.error('Error deleting user:', error);
        toast({ type: 'error', title: 'Erro ao excluir usuário' });
      } finally {
        setIsDeleting(null);
      }
    };
  };

  const handleEdit = (user: UserProfile) => {
    setEditModal(user);
  };

  const handleSave = async () => {
    if (!editModal) return;
    const { id, display_name: newDisplayName, email: newEmail, location: newLocation } = editModal;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          display_name: newDisplayName,
          email: newEmail,
          location: newLocation,
        })
        .eq('id', id);
      if (error) throw error;
      setUsers(users.map(u => u.id === id ? { ...u, display_name: newDisplayName, email: newEmail, location: newLocation } : u));
      setEditModal(null);
      toast({ type: 'success', title: 'Perfil atualizado' });
    } catch (error) {
      console.error('Error updating user:', error);
      toast({ type: 'error', title: 'Erro ao atualizar', message: (error as Error).message });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Usuários</h1>
          <p className="text-gray-600 dark:text-gray-400">Gerencie os usuários da plataforma</p>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <Users className="w-8 h-8" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Todos os Usuários ({users.length})</h2>
        </div>

        {isLoading ? (
          <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
            <div className="w-full max-w-3xl mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
              <div className="text-center">
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Carregando usuários...</h1>
                <div className="animate-pulse flex items-center justify-center space-x-2">
                  <div className="w-8 h-8 rounded-full bg-primary-500" />
                  <div className="w-8 h-8 rounded-full bg-primary-500" />
                  <div className="w-8 h-8 rounded-full bg-primary-500" />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {users.length > 0 ? (
              <div className="space-y-4">
                {users.map((user, index) => (
                  <motion.div
                    key={user.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 transition-all duration-300"
                  >
                    <div className="p-4 flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                        <span className="text-white text-sm font-medium">{user.display_name?.[0] || user.username?.[0] || 'U'}</span>
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white">{user.display_name || user.username}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {user.email} • {new Date(user.created_at).toLocaleString()}
                        </p>
                        <div className="flex gap-3 mt-3">
                          <button
                            onClick={() => handleEdit(user)}
                            className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-700 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                          >
                            <Edit className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDelete(user.id)}
                            className={`px-3 py-1 rounded-lg text-gray-700 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${
                              isDeleting === user.id ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                            disabled={isDeleting === user.id}
                          >
                            {isDeleting === user.id ? 'Excluindo...' : <AlertCircle className="w-5 h-5" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="mt-6 text-center text-gray-500 dark:text-gray-400">
                Nenhum usuário encontrado.
              </div>
            )}
          </div>
        )}

        {/* Edit Modal */}
        {editModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setEditModal(null)}>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white dark:bg-gray-900 rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Editar Usuário</h2>
                <button onClick={() => setEditModal(null)} className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome de exibição</label>
                  <input
                    type="text"
                    value={editModal.display_name || ''}
                    onChange={e => setEditModal({ ...editModal, display_name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">E-mail</label>
                  <input
                    type="email"
                    value={editModal.email}
                    onChange={e => setEditModal({ ...editModal, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Localização</label>
                  <input
                    type="text"
                    value={editModal.location || ''}
                    onChange={e => setEditModal({ ...editModal, location: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setEditModal(null)}
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleSave}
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