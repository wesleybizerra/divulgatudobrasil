import { useState, useEffect } from 'react';
import { useSupabase } from '../../contexts/SupabaseContext';
import { profilesService } from '../../services/supabase';
import { User } from '../types';
import { motion } from 'framer-motion';
import { Users, UserCircle, UserCheck, UserX, Shield, Bell, BellOff, Edit, AlertCircle } from 'lucide-react';
import { toast } from '../../components/ui/toast';

export default function AdminUsers() {
  const { supabase } = useSupabase();
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(null);
  const [editModal, setEditModal] = useState(null);

  useEffect(() => {
    const loadUsers = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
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

  useEffect(() => {
    const checkLogin = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data?.user) {
        window.location.href = '/login';
      }
    };
    checkLogin();
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir este usuário?')) {
      setIsDeleting(true);
      try {
        const { error } = await supabase
          .from('profiles')
          .delete()
          .eq('id', id);
        if (error) throw error;
        setUsers(users.filter(u => u.id !== id));
        toast({ type: 'success', title: 'Usuário excluído' });
      } finally {
        setIsDeleting(false);
      }
    };
  };

  const handleEdit = (user: any) => {
    setEditModal({
      ...user,
      password: undefined,
      email: undefined,
      display_name: undefined,
      location: undefined,
    });
    setIsEditing(user.id);
    setSelectedUser(user);
  };

  const handleSave = async () => {
    if (!isEditing || !selectedUser) return;
    const { id, display_name, email, location } = selectedUser;
    const { display_name: newDisplayName, email: newEmail, location: newLocation } = editModal;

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
      setIsEditing(null);
      setSelectedUser(null);
      toast({ type: 'success', title: 'Perfil atualizado' });
    } catch (error) {
      console.error('Error updating user:', error);
      toast({ type: 'error', title: 'Erro ao atualizar', message: error.message });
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
          <button
            onClick={() => window.location.href = '/admin/users'}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
          >
            Ver todos
          </button>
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
          <div className="flex flex-col md:flex-row">
            <div className="md:w-2/3">
              <div className="flex flex-col mb-6">
                <div className="flex items-center gap-4 mb-4">
                  <Users className="w-8 h-8" />
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Usuários</h2>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <Users className="w-8 h-8" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Todos os Usuários</h2>
              </div>

              {users.length > 0 ? (
                <div className="mt-6">
                  {users.map((user, index) => (
                    <motion.div
                      key={user.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.1 }}
                      className={`p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 transition-all duration-300`}
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                          <span className="text-white text-sm font-medium">{user.display_name?.[0] || user.username?.[0] || 'U'}</span>
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 dark:text-white">{user.display_name || user.username}</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {user.email} • {user.created_at}
                          </p>
                          <div className="flex gap-3 mt-3">
                            <button
                              onClick={() => setSelectedUser(user)}
                              className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-700 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                            >
                              <UserCircle className="w-6 h-6" />
                            </button>
                            <button
                              onClick={() => setIsEditing(user)}
                              className="px-3 py-1 bg-gray-200 dark:bg-gray-800 rounded-lg text-gray-700 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                            >
                              <Edit className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => handleDelete(user.id)}
                              className="px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-lg text-gray-700 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                            >
                              <AlertCircle className="w-5 h-5" />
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

            <div className="md:w-2/3">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mt-8 mb-4">Gerenciar Usuários</h2>
              {isLoading ? (
                <div className="flex items-center justify-center p-8">
                  <div className="w-16 h-16 rounded-full bg-primary-500" />
                  <div className="w-8 h-8 rounded-full bg-primary-500" />
                  <div className="w-8 h-8 rounded-full bg-primary-500" />
                </div>
              ) : (
                <div className="p-6">
                  <div className="flex items-center gap-4 mb-6">
                    <Users className="w-8 h-8" />
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Todos os Usuários ({users.length})</h2>
                  </div>

                  {users.length > 0 ? (
                    <div className="mt-6">
                      <div className="flex items-center gap-4">
                        <Users className="w-8 h-8" />
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Todos os Usuários</h2>
                      </div>

                      <div className="mt-4">
                        <div className="flex items-center gap-4">
                          <div className="flex-1">
                            <div className="text-gray-600 dark:text-gray-400 text-sm">
                              Pesquisar usuários:
                              <input
                                type="text"
                                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                placeholder="Nome de usuário ou e-mail"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="mt-4">
                          <div className="flex items-center gap-4">
                            <div className="flex-1">
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Filtrar por:
                              </label>
                              <select className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                                <option value="">Todos</option>
                                <option value="active">Ativos</option>
                                <option value="pending">Pendentes de verificação</option>
                                <option value="banned">Banidos</option>
                              </select>
                            </div>
                          </div>

                          <div className="mt-4">
                            <div className="flex items-center gap-4">
                              <button
                                onClick={() => setIsDeleting(true)}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors disabled:opacity-50"
                                disabled={isDeleting}
                              >
                                {isDeleting ? 'Excluindo...' : 'Excluir usuário'}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-6 text-center text-gray-500 dark:text-gray-400">
                      Nenhum usuário encontrado.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}