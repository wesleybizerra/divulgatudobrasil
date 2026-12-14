import { X, Users, FileText } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useSupabase } from '../../contexts/SupabaseContext';
import { motion } from 'framer-motion';
import { Search, Trash2, Edit, Shield, UserCheck, UserX, User, CheckCircle2 } from 'lucide-react';
import { useToast } from '../../components/ui/Toaster';
import { adminService } from '../../services/supabase';

interface AdminUser {
  id: string;
  display_name: string | null;
  username: string | null;
  role: string;
  is_admin: boolean;
  is_banned: boolean;
  banned_at: string | null;
  ban_reason: string | null;
  created_at: string;
  last_active_at: string | null;
  posts_count: number;
  followers_count: number;
}

function formatNumber(num: number) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toLocaleString('pt-BR');
}

function UserRow({ user, index, isEditing, onEdit, onDelete, editRole, setEditRole, editAdmin, setEditAdmin, editBanned, setEditBanned, onSave, onCancel }: {
  user: AdminUser;
  index: number;
  isEditing: boolean;
  onEdit: () => void;
  onDelete: () => void;
  editRole: string;
  setEditRole: (v: string) => void;
  editAdmin: boolean;
  setEditAdmin: (v: boolean) => void;
  editBanned: boolean;
  setEditBanned: (v: boolean) => void;
  onSave: () => void;
  onCancel: () => void;
}) {
  const formatDate = (date: string | null) => {
    if (!date) return 'Nunca';
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getRoleBadge = () => {
    if (user.is_admin) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300">
          <Shield className="w-3 h-3" aria-hidden="true" />
          Administrador
        </span>
      );
    }
    if (user.role === 'moderator') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">
          <UserCheck className="w-3 h-3" aria-hidden="true" />
          Moderador
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium bg-neutral-100 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300">
        <User className="w-3 h-3" aria-hidden="true" />
        Usuário
      </span>
    );
  };

  const isBanned = user.banned_at !== null;

  if (isEditing) {
    return (
      <motion.tr
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="bg-primary-50 dark:bg-primary-900/20"
      >
        <td className="px-5 py-4" colSpan={7}>
          <div className="flex flex-wrap items-center gap-3 max-w-4xl">
            <select
              value={editRole}
              onChange={e => setEditRole(e.target.value)}
              className="px-3 py-2 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50 rounded-xl text-sm text-neutral-950 dark:text-neutral-50 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-transparent cursor-pointer appearance-none bg-no-repeat pr-10"
              style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundPosition: 'right 0.75rem center', backgroundSize: '1rem' }}
            >
              <option value="user">Usuário</option>
              <option value="moderator">Moderador</option>
              <option value="admin">Administrador</option>
            </select>
            <label className="flex items-center gap-1.5 text-sm font-medium text-neutral-700 dark:text-neutral-300 cursor-pointer">
              <input
                type="checkbox"
                checked={editAdmin}
                onChange={e => setEditAdmin(e.target.checked)}
                className="w-4 h-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
              />
              <span>Admin</span>
            </label>
            <label className="flex items-center gap-1.5 text-sm font-medium text-neutral-700 dark:text-neutral-300 cursor-pointer">
              <input
                type="checkbox"
                checked={editBanned}
                onChange={e => setEditBanned(e.target.checked)}
                className="w-4 h-4 rounded border-neutral-300 text-rose-600 focus:ring-rose-500"
              />
              <span className="text-rose-600 dark:text-rose-400">Banido</span>
            </label>
            <button
              onClick={onSave}
              className="p-2.5 text-emerald-600 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 rounded-xl transition-colors"
              title="Salvar"
              aria-label="Salvar alterações"
            >
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              onClick={onCancel}
              className="p-2.5 text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition-colors"
              title="Cancelar"
              aria-label="Cancelar edição"
            >
              <X className="w-5 h-5" aria-hidden="true" />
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
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
            <span className="text-white font-semibold">
              {user.display_name?.[0] || user.username?.[0] || 'U'}
            </span>
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-neutral-950 dark:text-neutral-50 truncate max-w-xs">
              {user.display_name || user.username || 'Sem nome'}
            </p>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 truncate max-w-xs">@{user.username || 'sem-usuario'}</p>
          </div>
        </div>
      </td>

      <td className="px-5 py-4 hidden md:table-cell">
        <div className="flex flex-col gap-1">
          {getRoleBadge()}
          {isBanned && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300">
              <UserX className="w-3 h-3" aria-hidden="true" />
              Banido
            </span>
          )}
        </div>
      </td>

      <td className="px-5 py-4 hidden lg:table-cell text-center">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-sm font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
          <FileText className="w-3.5 h-3.5" aria-hidden="true" />
          {formatNumber(user.posts_count)}
        </span>
      </td>

      <td className="px-5 py-4 hidden lg:table-cell text-center">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-sm font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
          <Users className="w-3.5 h-3.5" aria-hidden="true" />
          {formatNumber(user.followers_count)}
        </span>
      </td>

      <td className="px-5 py-4">
        <span className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium ${isBanned
          ? 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300'
          : 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
        }`}>
          {isBanned ? (
            <>
              <UserX className="w-3 h-3" aria-hidden="true" />
              Banido
            </>
          ) : (
            <>
              <UserCheck className="w-3 h-3" aria-hidden="true" />
              Ativo
            </>
          )}
        </span>
      </td>

      <td className="px-5 py-4 hidden md:table-cell text-sm text-neutral-500 dark:text-neutral-400 whitespace-nowrap">
        {formatDate(user.last_active_at)}
      </td>

      <td className="px-5 py-4">
        <div className="flex items-center justify-end gap-1">
          <button
            onClick={onEdit}
            className="p-2.5 text-primary-600 hover:bg-primary-100 dark:hover:bg-primary-900/30 rounded-xl transition-all duration-200"
            title="Editar"
            aria-label="Editar usuário"
          >
            <Edit className="w-4.5 h-4.5" aria-hidden="true" />
          </button>
          <button
            onClick={onDelete}
            className="p-2.5 text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-900/30 rounded-xl transition-all duration-200"
            title="Banir/Excluir"
            aria-label="Banir usuário"
          >
            <Trash2 className="w-4.5 h-4.5" aria-hidden="true" />
          </button>
        </div>
      </td>
    </motion.tr>
  );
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
    const fetchUsers = async () => {
      setIsLoading(true);
      try {
        // Fetch profiles with posts count and followers count
        const { data: profiles, error: profilesError } = await supabase
          .from('profiles')
          .select(`
            *,
            posts:posts(count),
            followers:follows!follows_following_id_fkey(count)
          `)
          .order('created_at', { ascending: false });

        if (profilesError) throw profilesError;

        // Fetch user_roles separately
        const { data: userRoles, error: rolesError } = await supabase
          .from('user_roles')
          .select('user_id, role')
          .in('user_id', (profiles || []).map(p => p.id));

        if (rolesError) throw rolesError;

        // Create a map of user_id -> role
        const rolesMap = new Map<string, string>();
        userRoles?.forEach(ur => {
          // Keep the highest priority role (admin > moderator > user)
          const existingRole = rolesMap.get(ur.user_id);
          const rolePriority = { admin: 3, moderator: 2, editor: 1, verified_creator: 1, user: 0 };
          if (!existingRole || rolePriority[ur.role as keyof typeof rolePriority] > rolePriority[existingRole as keyof typeof rolePriority]) {
            rolesMap.set(ur.user_id, ur.role);
          }
        });

        const formattedUsers: AdminUser[] = (profiles || []).map(user => ({
          id: user.id,
          display_name: user.display_name,
          username: user.username,
          role: rolesMap.get(user.id) || 'user',
          is_admin: user.is_admin || false,
          is_banned: user.banned_at !== null,
          banned_at: user.banned_at,
          ban_reason: user.ban_reason,
          created_at: user.created_at,
          last_active_at: user.last_active_at,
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
    const matchesSearch = user.display_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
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
      const { data: profiles } = await supabase
        .from('profiles')
        .select(`
          *,
          posts:posts(count),
          followers:follows!follows_following_id_fkey(count)
        `)
        .order('created_at', { ascending: false });

      const { data: userRoles } = await supabase
        .from('user_roles')
        .select('user_id, role')
        .in('user_id', (profiles || []).map(p => p.id));

      const rolesMap = new Map<string, string>();
      userRoles?.forEach(ur => {
        const existingRole = rolesMap.get(ur.user_id);
        const rolePriority = { admin: 3, moderator: 2, editor: 1, verified_creator: 1, user: 0 };
        if (!existingRole || rolePriority[ur.role as keyof typeof rolePriority] > rolePriority[existingRole as keyof typeof rolePriority]) {
          rolesMap.set(ur.user_id, ur.role);
        }
      });

      if (profiles) {
        const formattedUsers: AdminUser[] = profiles.map(user => ({
          id: user.id,
          display_name: user.display_name,
          username: user.username,
          role: rolesMap.get(user.id) || 'user',
          is_admin: user.is_admin || false,
          is_banned: user.banned_at !== null,
          banned_at: user.banned_at,
          ban_reason: user.ban_reason,
          created_at: user.created_at,
          last_active_at: user.last_active_at,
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

  const handleCancel = () => {
    setEditingUser(null);
  };

  const handleDelete = async (userId: string) => {
    if (!confirm('Tem certeza que deseja banir este usuário?')) return;

    try {
      const { error } = await adminService.banUser(userId, 'Banido por administrador');
      if (error) throw error;

      toast({ type: 'success', title: 'Usuário banido' });
      setUsers(users.filter(u => u.id !== userId));
    } catch (error) {
      console.error('Error banning user:', error);
      toast({ type: 'error', title: 'Erro ao banir usuário' });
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
          Usuários
        </h1>
        <p className="text-lg text-neutral-600 dark:text-neutral-400">
          {users.length} usuários cadastrados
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
              placeholder="Buscar usuários por nome, username ou e-mail..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50 rounded-xl text-sm text-neutral-950 dark:text-neutral-50 placeholder-neutral-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-transparent transition-all duration-300"
              aria-label="Buscar usuários"
            />
          </div>
          <select
            value={selectedRole}
            onChange={e => setSelectedRole(e.target.value)}
            className="appearance-none px-4 py-3 pr-10 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50 rounded-xl text-sm text-neutral-950 dark:text-neutral-50 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-transparent cursor-pointer shadow-sm"
            style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundPosition: 'right 0.75rem center', backgroundSize: '1rem' }}
            aria-label="Filtrar por perfil"
          >
            <option value="all">Todos os perfis</option>
            <option value="admin">Administradores</option>
            <option value="moderator">Moderadores</option>
            <option value="user">Usuários</option>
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
                <div className="w-10 h-10 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-1/4" />
                  <div className="h-3 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-1/2" />
                </div>
                <div className="h-6 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded-full px-3 w-24" />
              </motion.div>
            ))}
          </div>
        ) : filteredUsers.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-12 lg:p-16 text-center"
          >
            <User className="w-16 h-16 mx-auto mb-4 text-neutral-300 dark:text-neutral-600" aria-hidden="true" />
            <p className="text-lg text-neutral-600 dark:text-neutral-400">Nenhum usuário encontrado</p>
            <p className="text-sm text-neutral-500 dark:text-neutral-500 mt-1">Tente ajustar os filtros ou a busca</p>
          </motion.div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-neutral-50/50 dark:bg-neutral-900/50">
                <tr className="text-left text-sm font-semibold text-neutral-700 dark:text-neutral-300">
                  <th className="px-5 py-4">Usuário</th>
                  <th className="px-5 py-4 hidden md:table-cell">Perfil</th>
                  <th className="px-5 py-4 hidden lg:table-cell">Posts</th>
                  <th className="px-5 py-4 hidden lg:table-cell">Seguidores</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 hidden md:table-cell">Último login</th>
                  <th className="px-5 py-4">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200/50 dark:divide-neutral-700/50">
                {filteredUsers.map((user, index) => (
                  <UserRow
                    key={user.id}
                    user={user}
                    index={index}
                    isEditing={editingUser?.id === user.id}
                    onEdit={() => handleEdit(user)}
                    onDelete={() => handleDelete(user.id)}
                    editRole={editRole}
                    setEditRole={setEditRole}
                    editAdmin={editAdmin}
                    setEditAdmin={setEditAdmin}
                    editBanned={editBanned}
                    setEditBanned={setEditBanned}
                    onSave={handleSave}
                    onCancel={handleCancel}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  );
}