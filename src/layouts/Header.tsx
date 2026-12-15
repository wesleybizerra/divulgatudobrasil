import { supabase } from '../services/supabase';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Menu,
  X,
  Search,
  Bell,
  User,
  LogOut,
  Plus,
  Sun,
  Moon,
  Settings,
  ChevronDown,
  Sparkles,
  LayoutDashboard,
  Shield,
  Heart,
} from 'lucide-react';
import { useSupabase } from '../contexts/SupabaseContext';
import { motion, AnimatePresence } from 'framer-motion';
import { CinematicBackground } from '../components/CinematicBackground';

interface NavItem {
  label: string;
  href: string;
  icon?: React.ReactNode;
  badge?: string | number;
  external?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Feed', href: '/feed', icon: <LayoutDashboard className="w-4 h-4" /> },
  { label: 'Explorar', href: '/search', icon: <Sparkles className="w-4 h-4" /> },
  { label: 'Categorias', href: '/categorias', icon: <Shield className="w-4 h-4" /> },
];

const USER_MENU_ITEMS = [
  { label: 'Meu Perfil', href: '/perfil', icon: User },
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Configurações', href: '/configuracoes', icon: Settings },
];

export function Header() {
  const { user, signOut } = useSupabase();
  const location = useLocation();
  const navigate = useNavigate();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifications] = useState(0);

  const profileMenuRef = useRef<HTMLDivElement>(null);
  const notificationsMenuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Theme initialization
  useEffect(() => {
    const saved = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const shouldBeDark = saved === 'dark' || (!saved && prefersDark);
    setIsDark(shouldBeDark);
    document.documentElement.classList.toggle('dark', shouldBeDark);
  }, []);

  // Admin check via RPC
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    const checkAdmin = async () => {
      if (!user) {
        setIsAdmin(false);
        return;
      }

      try {
        const { data, error } = await supabase.rpc('is_admin', { user_id: user.id });
        if (error) {
          console.error('is_admin RPC error:', error);
          setIsAdmin(false);
        } else {
          setIsAdmin(!!data);
        }
      } catch (err) {
        console.error('Admin check failed:', err);
        setIsAdmin(false);
      }
    };
    checkAdmin();
  }, [user]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Click outside handlers
  const handleClickOutside = useCallback((event: MouseEvent, ref: React.RefObject<HTMLDivElement>, setter: (value: boolean) => void) => {
    if (ref.current && !ref.current.contains(event.target as Node)) {
      setter(false);
    }
  }, []);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      handleClickOutside(event, profileMenuRef, setIsProfileOpen);
      handleClickOutside(event, notificationsMenuRef, setIsNotificationsOpen);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [handleClickOutside]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsProfileOpen(false);
        setIsNotificationsOpen(false);
        setIsMenuOpen(false);
        setSearchFocused(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setSearchFocused(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    setIsProfileOpen(false);
    navigate('/');
  };

  const getInitials = (name?: string | null, email?: string | null) => {
    if (name) {
      return name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    return email?.[0]?.toUpperCase() || 'U';
  };

  return (
    <>
      {/* Cinematic Background (only on landing pages) */}
      {(location.pathname === '/' || location.pathname === '/categorias') && (
        <CinematicBackground intensity="subtle" />
      )}

      <header
        className={`
          sticky top-0 z-50 transition-all duration-300 ease-out
          ${isScrolled ? 'bg-white/90 dark:bg-neutral-950/90 backdrop-blur-xl shadow-lg' : 'bg-white/80 dark:bg-neutral-950/80 backdrop-blur-lg'}
          border-b border-neutral-200/50 dark:border-neutral-800/50
        `}
        role="banner"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-18 gap-4">
            {/* Left Section - Logo & Primary Nav */}
            <div className="flex items-center gap-2 lg:gap-8 flex-1 lg:flex-none min-w-0">
              {/* Mobile Menu Button */}
              <button
                className="lg:hidden p-2 rounded-xl text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all duration-200"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                aria-label={isMenuOpen ? 'Fechar menu' : 'Abrir menu'}
                aria-expanded={isMenuOpen}
                aria-controls="mobile-menu"
              >
                <span className="sr-only">{isMenuOpen ? 'Fechar menu' : 'Abrir menu'}</span>
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>

              {/* Logo */}
              <Link
                to="/"
                className="flex items-center gap-2 lg:gap-3 flex-shrink-0 group"
                aria-label="DivulgaTudo Brasil - Página inicial"
              >
                <motion.div
                  className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl bg-gradient-to-br from-primary-600 via-primary-700 to-secondary-600 flex items-center justify-center shadow-lg group-hover:shadow-xl group-hover:shadow-primary-500/25 transition-all duration-300"
                  whileHover={{ scale: 1.05, rotate: 2 }}
                  animate={{ boxShadow: ['0 10px 25px -5px rgba(37, 99, 235, 0.3)', '0 20px 25px -5px rgba(37, 99, 235, 0.4)', '0 10px 25px -5px rgba(37, 99, 235, 0.3)'] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  <span className="text-white font-extrabold text-lg lg:text-xl tracking-tight">DBB</span>
                </motion.div>
                <span className="hidden lg:block font-extrabold text-xl lg:text-2xl text-neutral-950 dark:text-neutral-50 tracking-tight bg-gradient-to-r from-neutral-950 via-neutral-800 to-primary-700 dark:from-neutral-50 dark:via-neutral-200 dark:to-primary-400 bg-clip-text text-transparent">
                  DivulgaTudo Brasil
                </span>
              </Link>

              {/* Desktop Navigation */}
              <nav className="hidden lg:flex items-center gap-1 ml-2" aria-label="Navegação principal">
                {NAV_ITEMS.map((item) => {
                  const isActive = location.pathname === item.href || (item.href !== '/' && location.pathname.startsWith(item.href));
                  return (
                    <Link
                      key={item.href}
                      to={item.href}
                      className={`
                        relative flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                        ${isActive
                          ? 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30'
                          : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                        }
                      `}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      {item.icon && <span className="flex-shrink-0" aria-hidden="true">{item.icon}</span>}
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className="ml-1 px-1.5 py-0.5 text-xs font-bold text-primary-600 dark:text-primary-400 bg-primary-100 dark:bg-primary-900/30 rounded-full">
                          {item.badge}
                        </span>
                      )}
                      {isActive && (
                        <motion.span
                          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary-500 rounded-full"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                        />
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Center Section - Search (Desktop) */}
            <div className="hidden lg:flex lg:flex-1 max-w-2xl mx-4">
              <div
                className={`
                  relative w-full group
                  ${searchFocused ? 'bg-white dark:bg-neutral-900 shadow-xl ring-2 ring-primary-500/50' : 'bg-neutral-100 dark:bg-neutral-800'}
                  transition-all duration-300
                  rounded-xl
                `}
              >
                <Search
                  className={`
                    absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors duration-200
                    ${searchFocused ? 'text-primary-500' : 'text-neutral-400'}
                  `}
                  aria-hidden="true"
                />
                <form onSubmit={handleSearch} className="w-full">
                  <input
                    ref={searchInputRef}
                    type="search"
                    placeholder="Pesquisar publicações, usuários, tags, categorias..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setSearchFocused(true)}
                    onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
                    className="w-full pl-12 pr-12 py-3 bg-transparent border-none outline-none text-neutral-950 dark:text-neutral-50 placeholder-neutral-500 text-sm lg:text-base"
                    aria-label="Pesquisar no DivulgaTudo Brasil"
                    autoComplete="off"
                    spellCheck={false}
                  />
                </form>
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all duration-200"
                    aria-label="Limpar busca"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <motion.div
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary-500 via-secondary-500 to-accent-500 rounded-b-xl"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: searchFocused ? 1 : 0 }}
                  transition={{ duration: 0.3, ease: [0.34, 1.56, 0.64, 1] }}
                />
              </div>
            </div>

            {/* Right Section - Actions */}
            <div className="flex items-center gap-2 lg:gap-3 flex-shrink-0">
              {/* Theme Toggle */}
              <button
                onClick={() => setIsDark(!isDark)}
                className={`
                  relative p-2.5 rounded-xl transition-all duration-300
                  ${isDark
                    ? 'text-amber-500 hover:bg-amber-100 dark:hover:bg-amber-900/30'
                    : 'text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                  }
                `}
                aria-label={isDark ? 'Alternar para modo claro' : 'Alternar para modo escuro'}
                aria-pressed={isDark}
              >
                <motion.div
                  initial={false}
                  animate={{ rotate: isDark ? 180 : 0, scale: [1, 0.8, 1] }}
                  transition={{ duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
                >
                  {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </motion.div>
                {/* Tooltip */}
                <motion.span
                  className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-xs font-medium text-neutral-950 dark:text-neutral-50 bg-neutral-950 dark:bg-neutral-50 rounded opacity-0 pointer-events-none whitespace-nowrap"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 0, y: 4 }}
                >
                  {isDark ? 'Modo claro' : 'Modo escuro'}
                </motion.span>
              </button>

              {user ? (
                <>
                  {/* Create Post Button */}
                  <Link
                    to="/divulgar"
                    className={`
                      hidden sm:flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl
                      text-sm font-semibold shadow-lg shadow-primary-500/30
                      hover:from-primary-700 hover:to-primary-800 hover:shadow-xl hover:shadow-primary-500/40 hover:-translate-y-0.5
                      active:translate-y-0 active:scale-[0.98]
                      transition-all duration-200
                      group
                    `}
                    aria-label="Criar nova publicação"
                  >
                    <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-200" aria-hidden="true" />
                    <span>Divulgar</span>
                    <motion.span
                      className="hidden sm:inline-flex w-1.5 h-1.5 bg-accent-400 rounded-full"
                      animate={{ scale: [1, 1.3, 1], opacity: [1, 0.5, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                  </Link>

                  {/* Support Creator Button - Desktop */}
                  <a
                    href="https://livepix.gg/nmg10m"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`
                      hidden sm:flex items-center gap-2 px-4 py-2.5 rounded-xl
                      text-sm font-semibold shadow-lg
                      bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 text-neutral-950
                      hover:from-amber-400 hover:via-yellow-400 hover:to-amber-500
                      transition-all duration-300
                      group relative overflow-hidden
                    `}
                    aria-label="Apoie o criador do site"
                  >
                    {/* Animated background shine */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full"
                      animate={{ translateX: ['-100%', '200%', '200%'] }}
                      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    />
                    {/* Pulsing glow effect */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-amber-400/50 via-yellow-400/50 to-amber-400/50 blur-xl opacity-0"
                      animate={{ opacity: [0, 0.6, 0], scale: [0.9, 1.1, 0.9] }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                    />
                    {/* Content wrapper */}
                    <span className="relative z-10 flex items-center gap-2 whitespace-nowrap">
                      {/* Animated Heart Icon */}
                      <motion.span
                        className="flex items-center justify-center w-5 h-5"
                        animate={{ scale: [1, 1.25, 1] }}
                        transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                      >
                        <Heart className="w-5 h-5 text-red-500 drop-shadow-[0_0_4px_rgba(239,68,68,0.6)]" aria-hidden="true" />
                        {/* Heart beat particles */}
                        <motion.span
                          className="absolute inset-0 bg-gradient-to-r from-red-400/60 to-red-600/60 rounded-full blur"
                          animate={{ scale: [0.8, 1.5, 1.5], opacity: [0.4, 0, 0] }}
                          transition={{ duration: 1.5, repeat: Infinity, delay: 0.3, ease: 'easeOut' }}
                        />
                      </motion.span>
                      <span className="tracking-wide">AJUDE O CRIADOR DO SITE</span>
                      {/* External link indicator */}
                      <motion.span
                        className="w-3.5 h-3.5 flex items-center justify-center rounded-full bg-white/30 hover:bg-white/50 transition-colors"
                        whileHover={{ scale: 1.15, rotate: 45 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </motion.span>
                    </span>
                    {/* Subtle border highlight */}
                    <motion.div
                      className="absolute inset-0 border-2 border-amber-300/50 rounded-xl pointer-events-none"
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  </a>

                  {/* Mobile Create Button */}
                  <Link
                    to="/divulgar"
                    className="sm:hidden flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl text-sm font-semibold shadow-lg shadow-primary-500/30"
                    aria-label="Criar nova publicação"
                  >
                    <Plus className="w-4 h-4" />
                  </Link>

                  {/* Support Creator Button - Mobile */}
                  <a
                    href="https://livepix.gg/nmg10m"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`
                      sm:hidden flex items-center gap-2 px-3 py-2 rounded-xl
                      text-sm font-semibold shadow-lg
                      bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 text-neutral-950
                      hover:from-amber-400 hover:via-yellow-400 hover:to-amber-500
                      transition-all duration-300
                      group relative overflow-hidden
                    `}
                    aria-label="Apoie o criador do site"
                  >
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full"
                      animate={{ translateX: ['-100%', '200%', '200%'] }}
                      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    />
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-amber-400/50 via-yellow-400/50 to-amber-400/50 blur-xl opacity-0"
                      animate={{ opacity: [0, 0.6, 0], scale: [0.9, 1.1, 0.9] }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                    />
                    <span className="relative z-10 flex items-center gap-2 whitespace-nowrap">
                      <motion.span
                        className="flex items-center justify-center w-4 h-4"
                        animate={{ scale: [1, 1.25, 1] }}
                        transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                      >
                        <Heart className="w-4 h-4 text-red-500 drop-shadow-[0_0_4px_rgba(239,68,68,0.6)]" aria-hidden="true" />
                        <motion.span
                          className="absolute inset-0 bg-gradient-to-r from-red-400/60 to-red-600/60 rounded-full blur"
                          animate={{ scale: [0.8, 1.5, 1.5], opacity: [0.4, 0, 0] }}
                          transition={{ duration: 1.5, repeat: Infinity, delay: 0.3, ease: 'easeOut' }}
                        />
                      </motion.span>
                      <span className="tracking-wide">AJUDE O CRIADOR</span>
                    </span>
                    <motion.div
                      className="absolute inset-0 border-2 border-amber-300/50 rounded-xl pointer-events-none"
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  </a>

                  {/* Notifications Button */}
                  <div className="relative">
                    <button
                      onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                      className={`
                        relative p-2.5 rounded-xl transition-all duration-200
                        ${isNotificationsOpen
                          ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400'
                          : 'text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                        }
                      `}
                      aria-label={`Notificações${notifications > 0 ? `, ${notifications} nova${notifications > 1 ? 's' : ''}` : ''}`}
                      aria-expanded={isNotificationsOpen}
                      aria-controls="notifications-menu"
                    >
                      <Bell className="w-5 h-5" aria-hidden="true" />
                      {notifications > 0 && (
                        <motion.span
                          className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center px-1.5 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-bold rounded-full shadow-lg shadow-red-500/40"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                        >
                          {notifications > 99 ? '99+' : notifications}
                        </motion.span>
                      )}
                    </button>

                    {/* Notifications Dropdown */}
                    <AnimatePresence>
                      {isNotificationsOpen && (
                        <motion.div
                          ref={notificationsMenuRef}
                          id="notifications-menu"
                          className="absolute right-0 mt-3 w-80 bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-2xl py-2 overflow-hidden"
                          initial={{ opacity: 0, y: -10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -10, scale: 0.95 }}
                          transition={{ duration: 0.2, ease: [0.34, 1.56, 0.64, 1] }}
                          role="menu"
                        >
                          <div className="px-4 py-3 border-b border-neutral-200 dark:border-neutral-800">
                            <h3 className="font-semibold text-neutral-950 dark:text-neutral-50 flex items-center gap-2">
                              <Bell className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                              Notificações
                              {notifications > 0 && (
                                <span className="ml-auto px-2 py-0.5 text-xs font-bold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30 rounded-full">
                                  {notifications} nova{notifications > 1 ? 's' : ''}
                                </span>
                              )}
                            </h3>
                          </div>
                          <div className="max-h-96 overflow-y-auto">
                            <div className="py-2 text-center text-neutral-500 dark:text-neutral-400">
                              <Bell className="w-10 h-10 mx-auto mb-2 opacity-50" />
                              <p>Nenhuma notificação no momento</p>
                            </div>
                          </div>
                          <div className="px-4 py-3 border-t border-neutral-200 dark:border-neutral-800">
                            <Link
                              to="/notifications"
                              className="block text-center text-sm font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                              onClick={() => setIsNotificationsOpen(false)}
                            >
                              Ver todas as notificações
                            </Link>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Profile Menu */}
                  <div className="relative">
                    <button
                      onClick={() => setIsProfileOpen(!isProfileOpen)}
                      className={`
                        flex items-center gap-2 p-1 rounded-xl transition-all duration-200
                        ${isProfileOpen
                          ? 'bg-primary-50 dark:bg-primary-900/30'
                          : 'hover:bg-neutral-100 dark:hover:bg-neutral-800'
                        }
                      `}
                      aria-label="Menu do usuário"
                      aria-expanded={isProfileOpen}
                      aria-controls="profile-menu"
                    >
                      <motion.div
                        className="w-9 h-9 lg:w-10 lg:h-10 rounded-xl bg-gradient-to-br from-primary-500 via-primary-600 to-secondary-600 flex items-center justify-center shadow-lg ring-2 ring-white dark:ring-neutral-900"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <span className="text-white font-extrabold text-sm lg:text-base">
                          {getInitials(user.user_metadata?.display_name || user.user_metadata?.username, user.email)}
                        </span>
                      </motion.div>
                      <ChevronDown
                        className={`
                          hidden lg:block w-4 h-4 text-neutral-500 dark:text-neutral-400 transition-transform duration-200
                          ${isProfileOpen ? 'rotate-180' : ''}
                        `}
                        aria-hidden="true"
                      />
                    </button>

                    <AnimatePresence>
                      {isProfileOpen && (
                        <motion.div
                          ref={profileMenuRef}
                          id="profile-menu"
                          className="absolute right-0 mt-3 w-56 lg:w-64 bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-2xl py-2 overflow-hidden"
                          initial={{ opacity: 0, y: -10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -10, scale: 0.95 }}
                          transition={{ duration: 0.2, ease: [0.34, 1.56, 0.64, 1] }}
                          role="menu"
                        >
                          {/* User Info Header */}
                          <div className="px-4 py-4 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950/50">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 via-primary-600 to-secondary-600 flex items-center justify-center shadow-lg">
                                <span className="text-white font-extrabold text-base">
                                  {getInitials(user.user_metadata?.display_name || user.user_metadata?.username, user.email)}
                                </span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-semibold text-neutral-950 dark:text-neutral-50 truncate">
                                  {user.user_metadata?.display_name || user.user_metadata?.username || 'Usuário'}
                                </p>
                                <p className="text-sm text-neutral-500 dark:text-neutral-400 truncate">
                                  @{user.user_metadata?.username || user.email?.split('@')[0]}
                                </p>
                              </div>
                              {user.user_metadata?.is_verified && (
                                <svg className="w-5 h-5 text-primary-500 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-label="Verificado">
                                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                                </svg>
                              )}
                            </div>
                          </div>

                          {/* Menu Items */}
                          <nav className="py-2" aria-label="Opções do usuário">
                            {USER_MENU_ITEMS.map((item, index) => (
                              <Link
                                key={item.href}
                                to={item.href}
                                className={`
                                  flex items-center gap-3 px-4 py-3 text-sm font-medium text-neutral-700 dark:text-neutral-300
                                  hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors duration-150
                                  group
                                `}
                                onClick={() => setIsProfileOpen(false)}
                              >
                                <motion.span
                                  className="flex-shrink-0 w-5 h-5 text-neutral-400 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors"
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: index * 0.05 }}
                                >
                                  <item.icon className="w-5 h-5" aria-hidden="true" />
                                </motion.span>
                                <span>{item.label}</span>
                              </Link>
                            ))}

                            {/* Admin Link */}
                            {user && isAdmin && (
                              <Link
                                to="/admin"
                                className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/30 transition-colors group"
                                onClick={() => setIsProfileOpen(false)}
                              >
                                <motion.span
                                  className="flex-shrink-0 w-5 h-5 text-purple-400 group-hover:text-purple-600 dark:group-hover:text-purple-300 transition-colors"
                                >
                                  <Shield className="w-5 h-5" aria-hidden="true" />
                                </motion.span>
                                <span>Painel Admin</span>
                              </Link>
                            )}

                            <hr className="my-2 border-neutral-200 dark:border-neutral-800" />

                            <button
                              onClick={handleSignOut}
                              className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors group"
                            >
                              <motion.span
                                className="flex-shrink-0 w-5 h-5 group-hover:rotate-90 transition-transform"
                              >
                                <LogOut className="w-5 h-5" aria-hidden="true" />
                              </motion.span>
                              <span>Sair</span>
                            </button>
                          </nav>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </>
              ) : (
                <div className="hidden sm:flex items-center gap-2">
                  <Link
                    to="/login"
                    className="px-4 py-2.5 text-sm font-semibold text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition-all duration-200"
                  >
                    Entrar
                  </Link>
                  <Link
                    to="/register"
                    className="px-5 py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl text-sm font-semibold shadow-lg shadow-primary-500/30 hover:from-primary-700 hover:to-primary-800 hover:shadow-xl hover:shadow-primary-500/40 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-200"
                  >
                    Criar conta
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Menu */}
          <AnimatePresence>
            {isMenuOpen && (
              <motion.div
                id="mobile-menu"
                className="lg:hidden py-4 border-t border-neutral-200 dark:border-neutral-800"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: [0.34, 1.56, 0.64, 1] }}
              >
                <nav className="flex flex-col gap-1 pt-2" aria-label="Menu mobile">
                  {NAV_ITEMS.map((item) => (
                    <Link
                      key={item.href}
                      to={item.href}
                      className={`
                        flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium transition-all duration-200
                        ${location.pathname === item.href
                          ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400'
                          : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-neutral-100'
                        }
                      `}
                      onClick={() => setIsMenuOpen(false)}
                      aria-current={location.pathname === item.href ? 'page' : undefined}
                    >
                      {item.icon && <span className="w-5 h-5 flex-shrink-0" aria-hidden="true">{item.icon}</span>}
                      <span>{item.label}</span>
                    </Link>
                  ))}
                  {!user && (
                    <>
                      <Link
                        to="/login"
                        className="px-4 py-3 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition-colors"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Entrar
                      </Link>
                      <Link
                        to="/register"
                        className="px-4 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl text-center font-semibold shadow-lg shadow-primary-500/30"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Criar conta
                      </Link>
                    </>
                  )}
                  {user && (
                    <Link
                      to="/divulgar"
                      className="px-4 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl text-center font-semibold shadow-lg shadow-primary-500/30"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Divulgar gratuitamente
                    </Link>
                  )}
                </nav>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>
    </>
  );
}

export default Header;