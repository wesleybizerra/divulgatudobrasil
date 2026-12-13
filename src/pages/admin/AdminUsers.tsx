import { X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useSupabase } from '../../contexts/SupabaseContext';
import { motion } from 'framer-motion';
import { Search, Trash2, Edit, Shield, UserCheck, UserX } from 'lucide-react';
import { useToast } from '../../components/ui/Toaster';
import { adminService } from '../../services/supabase';

interface AdminUser {
  id: string;
  email: string;
  full_name: string | null;
  username: string | null;
  role: string;
  is_admin: boolean;
  is_banned: boolean;
  created_at: string;
  last_sign_in_at: string | null;
  posts_count: number;
  followers_count: number;
}

export default function AdminUsers() {
  const { supabase } = useSupabase();
  const { toast } = useToast();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState('all');
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [editRole, setEditRole] = useState('user');
  const [editAdmin, setEditAdmin] = useState(false);
  const [editBanned, setEditBanned] = useState(false);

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
    const fetchUsers = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select(`
            *,
            posts:posts(count),
            followers:follows!follows_following_id_fkey(count),
            user_roles(role, is_admin)
          `)
          .order('created_at', { ascending: false });

        if (error) throw error;

        const formattedUsers: AdminUser[] = (data || []).map(user => ({
          id: user.id,
          email: user.email || '',
          full_name: user.full_name,
          username: user.username,
          role: user.user_roles?.[0]?.role || 'user',
          is_admin: user.user_roles?.[0]?.is_admin || false,
          is_banned: user.is_banned || false,
          created_at: user.created_at,
          last_sign_in_at: user.last_sign_in_at,
          posts_count: user.posts?.[0]?.count || 0,
          followers_count: user.followers?.[0]?.count || 0,
        }));

        setUsers(formattedUsers);
      } catch (error) {
        console.error('Error fetching users:', error);
        toast({ type: 'error', title: 'Erro ao carregar usuários' });
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, [supabase, toast]);

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.username?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = selectedRole === 'all' || user.role === selectedRole;
    return matchesSearch && matchesRole;
  });

  const handleEdit = (user: AdminUser) => {
    setEditingUser(user);
    setEditRole(user.role);
    setEditAdmin(user.is_admin);
    setEditBanned(user.is_banned);
  };

  const handleSave = async () => {
    if (!editingUser) return;

    try {
      // Update ban status via admin RPC
      if (editBanned !== editingUser.is_banned) {
        if (editBanned) {
          const { error } = await adminService.banUser(editingUser.id, 'Banido por administrador');
          if (error) throw error;
        } else {
          const { error } = await adminService.unbanUser(editingUser.id);
          if (error) throw error;
        }
      }

      // Update user role via admin RPC
      if (editRole !== editingUser.role || editAdmin !== editingUser.is_admin) {
        const { error } = await adminService.setUserRole(editingUser.id, editAdmin ? 'admin' : (editRole as 'admin' | 'moderator' | 'user'));
        if (error) throw error;
      }

      toast({ type: 'success', title: 'Usuário atualizado' });
      setEditingUser(null);

      // Refresh users
      const { data } = await supabase
        .from('profiles')
        .select(`
          *,
          posts:posts(count),
          followers:follows!follows_following_id_fkey(count),
          user_roles(role, is_admin)
        `)
        .order('created_at', { ascending: false });

      if (data) {
        const formattedUsers: AdminUser[] = data.map(user => ({
          id: user.id,
          email: user.email || '',
          full_name: user.full_name,
          username: user.username,
          role: user.user_roles?.[0]?.role || 'user',
          is_admin: user.user_roles?.[0]?.is_admin || false,
          is_banned: user.is_banned || false,
          created_at: user.created_at,
          last_sign_in_at: user.last_sign_in_at,
          posts_count: user.posts?.[0]?.count || 0,
          followers_count: user.followers?.[0]?.count || 0,
        }));
        setUsers(formattedUsers);
      }
    } catch (error) {
      console.error('Error updating user:', error);
      toast({ type: 'error', title: 'Erro ao atualizar usuário' });
    }
  };

  const handleDelete = async (userId: string) => {
    if (!confirm('Tem certeza que deseja excluir este usuário?')) return;

    try {
      // Note: Deleting a user requires service role, which is not available in frontend
      // This should be done via a backend function or the admin would need to use Supabase dashboard
      // For now, we'll ban the user instead
      const { error } = await adminService.banUser(userId, 'Excluído por administrador');
      if (error) throw error;

      toast({ type: 'success', title: 'Usuário banido (exclusão requer backend)' });
      setUsers(users.filter(u => u.id !== userId));
    } catch (error) {
      console.error('Error deleting user:', error);
      toast({ type: 'error', title: 'Erro ao banir usuário' });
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Usuários</h1>
          <p className="text-gray-600 dark:text-gray-400">{users.length} usuários cadastrados</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar usuários..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              />
            </div>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
            >
              <option value="all">Todos os perfis</option>
              <option value="admin">Administradores</option>
              <option value="moderator">Moderadores</option>
              <option value="user">Usuários</option>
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
                  <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                  </div>
                  <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full px-3 w-24" />
                </motion.div>
              ))}
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="p-12 text-center text-gray-500 dark:text-gray-400">
              Nenhum usuário encontrado
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr className="text-left text-sm font-semibold text-gray-600 dark:text-gray-400">
                    <th className="px-6 py-4">Usuário</th>
                    <th className="px-6 py-4 hidden md:table-cell">Perfil</th>
                    <th className="px-6 py-4 hidden lg:table-cell">Posts</th>
                    <th className="px-6 py-4 hidden lg:table-cell">Seguidores</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 hidden md:table-cell">Último login</th>
                    <th className="px-6 py-4">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredUsers.map((user, index) => (
                    <motion.tr
                      key={user.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className={editingUser?.id === user.id ? 'bg-primary-50 dark:bg-primary-900/20' : ''}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                            <span className="text-primary-600 dark:text-primary-400 font-semibold">
                              {user.full_name?.[0] || user.username?.[0] || user.email[0].toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {user.full_name || user.username || 'Sem nome'}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">@{user.username || 'sem-usuario'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                          user.is_admin ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300' :
                          user.role === 'moderator' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' :
                          'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                        }`}>
                          {user.is_admin && <Shield className="w-3 h-3" />}
                          {user.role === 'admin' ? 'Admin' : user.role === 'moderator' ? 'Moderador' : 'Usuário'}
                        </span>
                        {user.is_banned && (
                          <span className="ml-2 inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300">
                            <UserX className="w-3 h-3" />
                            Banido
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 hidden lg:table-cell text-gray-600 dark:text-gray-400">
                        {user.posts_count}
                      </td>
                      <td className="px-6 py-4 hidden lg:table-cell text-gray-600 dark:text-gray-400">
                        {user.followers_count}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                          user.is_banned ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300' :
                          'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                        }`}>
                          {user.is_banned ? (
                            <>
                              <UserX className="w-3 h-3" />
                              Banido
                            </>
                          ) : (
                            <>
                              <UserCheck className="w-3 h-3" />
                              Ativo
                            </>
                          )}
                        </span>
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell text-sm text-gray-500 dark:text-gray-400">
                        {user.last_sign_in_at ? formatDate(user.last_sign_in_at) : 'Nunca'}
                      </td>
                      <td className="px-6 py-4">
                        {editingUser?.id === user.id ? (
                          <div className="flex items-center gap-2">
                            <select
                              value={editRole}
                              onChange={(e) => setEditRole(e.target.value)}
                              className="px-2 py-1 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-sm"
                            >
                              <option value="user">Usuário</option>
                              <option value="moderator">Moderador</option>
                              <option value="admin">Admin</option>
                            </select>
                            <label className="flex items-center gap-1 text-sm">
                              <input
                                type="checkbox"
                                checked={editAdmin}
                                onChange={(e) => setEditAdmin(e.target.checked)}
                                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                              />
                              Admin
                            </label>
                            <label className="flex items-center gap-1 text-sm">
                              <input
                                type="checkbox"
                                checked={editBanned}
                                onChange={(e) => setEditBanned(e.target.checked)}
                                className="rounded border-gray-300 text-red-600 focus:ring-red-500"
                              />
                              Banido
                            </label>
                            <button
                              onClick={handleSave}
                              className="p-2 text-green-600 hover:bg-green-100 dark:hover:bg-green-900/30 rounded transition-colors"
                              title="Salvar"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setEditingUser(null)}
                              className="p-2 text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
                              title="Cancelar"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleEdit(user)}
                              className="p-2 text-primary-600 hover:bg-primary-100 dark:hover:bg-primary-900/30 rounded transition-colors"
                              title="Editar"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(user.id)}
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
      </div>
    </div>
  );
}