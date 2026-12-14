import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useSupabase } from '../contexts/SupabaseContext';
import {
  LayoutDashboard,
  Users,
  FileText,
  FolderOpen,
  Flag,
  Settings,
  Shield,
  Menu,
  ChevronLeft,
  ChevronRight,
  Bell,
  UserCircle,
  LogOut,
  Sun,
  Moon,
  Activity,
  TrendingUp,
  Home,
  Search,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './AdminLayout.module.css';

interface AdminNavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  badge?: number;
}

const adminNavItems: AdminNavItem[] = [
  { label: 'Dashboard', path: '/admin', icon: <LayoutDashboard className="w-5 h-5" /> },
  { label: 'Usuários', path: '/admin/users', icon: <Users className="w-5 h-5" /> },
  { label: 'Publicações', path: '/admin/posts', icon: <FileText className="w-5 h-5" /> },
  { label: 'Categorias', path: '/admin/categories', icon: <FolderOpen className="w-5 h-5" /> },
  { label: 'Denúncias', path: '/admin/reports', icon: <Flag className="w-5 h-5" /> },
  { label: 'Configurações', path: '/admin/settings', icon: <Settings className="w-5 h-5" /> },
];

interface AdminProfile {
  full_name: string | null;
  username: string | null;
  avatar_url: string | null;
  is_admin: boolean;
}

interface AdminStats {
  totalUsers: number;
  totalPosts: number;
  pendingReports: number;
  totalCategories: number;
}

export function AdminLayout() {
  const { supabase, user, signOut } = useSupabase();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [adminProfile, setAdminProfile] = useState<AdminProfile | null>(null);
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalPosts: 0,
    pendingReports: 0,
    totalCategories: 0,
  });
  const [loading, setLoading] = useState(true);

  // Load admin profile and stats
  useEffect(() => {
    const loadAdminData = async () => {
      if (!user?.id) return;

      try {
        // Load admin profile
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name, username, avatar_url, is_admin')
          .eq('id', user.id)
          .single();

        if (profile) {
          setAdminProfile({
            full_name: profile.full_name,
            username: profile.username,
            avatar_url: profile.avatar_url,
            is_admin: profile.is_admin,
          });
        }

        // Load stats in parallel
        const [
          { count: totalUsers },
          { count: totalPosts },
          { count: pendingReports },
          { count: totalCategories },
        ] = await Promise.all([
          supabase.from('profiles').select('*', { count: 'exact', head: true }),
          supabase.from('posts').select('*', { count: 'exact', head: true }),
          supabase.from('reports').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
          supabase.from('categories').select('*', { count: 'exact', head: true }),
        ]);

        setStats({
          totalUsers: totalUsers || 0,
          totalPosts: totalPosts || 0,
          pendingReports: pendingReports || 0,
          totalCategories: totalCategories || 0,
        });
      } catch (error) {
        console.error('Error loading admin data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadAdminData();
  }, [user, supabase]);

  // Dark mode initialization
  useEffect(() => {
    const savedTheme = localStorage.getItem('admin-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = savedTheme ? savedTheme === 'dark' : prefersDark;
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('admin-theme', newDarkMode ? 'dark' : 'light');
    if (newDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleSignOut = async () => {
    await signOut();
    window.location.href = '/login';
  };

  const navItemsWithBadge = adminNavItems.map(item => ({
    ...item,
    badge: item.path === '/admin/reports' ? stats.pendingReports : undefined,
  }));

  const getActiveNavItem = () => {
    return navItemsWithBadge.find(
      item => location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path))
    );
  };

  return (
    <div className={`${styles['admin-layout']} ${darkMode ? 'dark' : ''}`}>
      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`${styles['admin-sidebar-overlay']} lg:hidden`}
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          >
            <div className={styles['admin-sidebar-overlay-clickable']} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={`${styles['admin-sidebar']} ${sidebarCollapsed ? styles['admin-sidebar-collapsed'] : ''} ${sidebarOpen ? styles['admin-sidebar-open'] : ''}`}
        aria-label="Admin navigation"
      >
        {/* Logo / Brand */}
        <div className={styles['sidebar-logo']}>
          {!sidebarCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-600 to-primary-800 flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <span className={styles['sidebar-logo-text']}>Admin</span>
            </motion.div>
          )}
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-2 rounded-lg text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!sidebarCollapsed}
          >
            {sidebarCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
        </div>

        {/* Navigation */}
        <nav className={styles['admin-nav']} role="navigation" aria-label="Main admin navigation">
          <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
            {!sidebarCollapsed && <span>Menu Principal</span>}
          </div>
          {navItemsWithBadge.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive: active }) => `
                  flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200
                  ${active
                    ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
                  }
                  ${sidebarCollapsed ? 'justify-center' : ''}
                `}
                title={sidebarCollapsed ? item.label : undefined}
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.label}
              >
                <span className="flex-shrink-0" aria-hidden="true">{item.icon}</span>
                {!sidebarCollapsed && (
                  <>
                    <span className="font-medium truncate">{item.label}</span>
                    {item.badge && item.badge > 0 && (
                      <span className="ml-auto px-2 py-0.5 text-xs font-semibold bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full">
                        {item.badge > 99 ? '99+' : item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}

          {/* Quick link to site */}
          <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
            <NavLink
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200
                text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white
                ${sidebarCollapsed ? 'justify-center' : ''}
              `}
              title={sidebarCollapsed ? 'Ver site' : undefined}
              aria-label="Ver site público"
            >
              <span aria-hidden="true"><Home className="w-5 h-5" /></span>
              {!sidebarCollapsed && <span className="font-medium">Ver site</span>}
            </NavLink>
          </div>
        </nav>

        {/* Admin Profile Footer */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-800">
          {!sidebarCollapsed && adminProfile && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center overflow-hidden">
                  {adminProfile.avatar_url ? (
                    <img src={adminProfile.avatar_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <UserCircle className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 dark:text-white truncate">
                    {adminProfile.full_name || adminProfile.username || 'Administrador'}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    @{adminProfile.username || 'admin'}
                  </p>
                </div>
                {adminProfile.is_admin && (
                  <span className="px-2 py-0.5 text-xs font-semibold bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full">
                    Admin
                  </span>
                )}
              </div>
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sair</span>
              </button>
            </motion.div>
          )}
          {sidebarCollapsed && adminProfile && (
            <div className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center overflow-hidden relative">
                {adminProfile.avatar_url ? (
                  <img src={adminProfile.avatar_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <UserCircle className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                )}
                {adminProfile.is_admin && (
                  <span className="absolute bottom-0 right-0 w-4 h-4 bg-purple-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    A
                  </span>
                )}
              </div>
              <button
                onClick={handleSignOut}
                className="p-2 text-gray-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                aria-label="Sair"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main
        className={`
          lg:pl-72 transition-all duration-300 ease-in-out min-h-screen
          ${sidebarCollapsed ? 'lg:pl-20' : ''}
        `}
      >
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between h-16 px-4 lg:px-6">
            {/* Mobile menu button + Page title */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                aria-label="Abrir menu"
              >
                <Menu className="w-6 h-6" />
              </button>
              {!sidebarCollapsed && (
                <h1 className="text-xl font-bold text-gray-900 dark:text-white truncate">
                  {getActiveNavItem()?.label || 'Admin'}
                </h1>
              )}
            </div>

            {/* Header Actions */}
            <div className="flex items-center gap-3">
              {/* Search */}
              {!sidebarCollapsed && (
                <div className="hidden sm:block relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" aria-hidden="true" />
                  <input
                    type="search"
                    placeholder="Buscar no admin..."
                    className="w-64 pl-10 pr-4 py-2 text-sm bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                    aria-label="Buscar no painel administrativo"
                  />
                </div>
              )}

              {/* Theme Toggle */}
              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-lg text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                aria-label={darkMode ? 'Modo claro' : 'Modo escuro'}
              >
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              {/* Notifications */}
              <button
                className="relative p-2 rounded-lg text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                aria-label="Notificações"
              >
                <Bell className="w-5 h-5" />
                {stats.pendingReports > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {stats.pendingReports > 9 ? '9+' : stats.pendingReports}
                  </span>
                )}
              </button>

              {/* User Menu */}
              <div className="relative">
                <button
                  className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  aria-expanded="false"
                  aria-haspopup="true"
                  aria-label="Menu do usuário"
                >
                  <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center overflow-hidden">
                    {adminProfile?.avatar_url ? (
                      <img src={adminProfile.avatar_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <UserCircle className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    )}
                  </div>
                  {!sidebarCollapsed && (
                    <span className="font-medium text-gray-900 dark:text-white hidden sm:block truncate max-w-[120px]">
                      {adminProfile?.full_name || adminProfile?.username || 'Admin'}
                    </span>
                  )}
                  {!sidebarCollapsed && <ChevronRight className="w-4 h-4 text-gray-400" />}
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-4 lg:p-6">
          {/* Stats Cards - Only on Dashboard */}
          {location.pathname === '/admin' && !loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6" role="region" aria-label="Estatísticas do painel">
              <AdminStatCard
                label="Total de Usuários"
                value={stats.totalUsers.toLocaleString('pt-BR')}
                icon={<Users className="w-6 h-6" />}
                color="bg-blue-500"
                trend="+12%"
                trendUp
              />
              <AdminStatCard
                label="Publicações"
                value={stats.totalPosts.toLocaleString('pt-BR')}
                icon={<FileText className="w-6 h-6" />}
                color="bg-green-500"
                trend="+8%"
                trendUp
              />
              <AdminStatCard
                label="Denúncias Pendentes"
                value={stats.pendingReports.toLocaleString('pt-BR')}
                icon={<Flag className="w-6 h-6" />}
                color="bg-yellow-500"
                trend={stats.pendingReports > 0 ? 'Atenção' : 'Tudo ok'}
                trendUp={stats.pendingReports === 0}
              />
              <AdminStatCard
                label="Categorias"
                value={stats.totalCategories.toLocaleString('pt-BR')}
                icon={<FolderOpen className="w-6 h-6" />}
                color="bg-purple-500"
                trend="+3"
                trendUp
              />
            </div>
          )}

          {/* Loading skeleton for stats */}
          {location.pathname === '/admin' && loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6" aria-busy="true" aria-label="Carregando estatísticas">
              {[1, 2, 3, 4].map(i => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.1 }}
                  className="animate-pulse bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6"
                >
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2" />
                  <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                </motion.div>
              ))}
            </div>
          )}

          {/* Outlet for child routes */}
          <Outlet />
        </div>
      </main>
    </div>
  );
}

interface AdminStatCardProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  color: string;
  trend: string;
  trendUp: boolean;
}

function AdminStatCard({ label, value, icon, color, trend, trendUp }: AdminStatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">{label}</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color} text-white`}>
          {icon}
        </div>
      </div>
      <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
        <span className={`text-sm font-medium flex items-center gap-1 ${trendUp ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
          {trendUp ? <TrendingUp className="w-4 h-4" /> : <Activity className="w-4 h-4" />}
          {trend}
        </span>
        <span className="text-xs text-gray-500 dark:text-gray-400">vs mês anterior</span>
      </div>
    </motion.div>
  );
}

export default AdminLayout;