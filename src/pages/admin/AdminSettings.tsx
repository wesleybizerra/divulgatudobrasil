import { useState, useEffect } from 'react';
import { useSupabase } from '../../contexts/SupabaseContext';
import { motion } from 'framer-motion';
import { Shield, Settings, Globe, Palette, Bell, Users, Lock, Database, Mail, Save, RefreshCw, ChevronRight, EyeOff } from 'lucide-react';
import { useToast } from '../../components/ui/Toaster';

// Database record type (matches site_settings table)
interface SiteSetting {
  id: string;
  key: string;
  value: any;
  description: string | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

// Enriched view type for frontend (includes category for UI grouping)
interface SiteSettingView extends SiteSetting {
  category: string;
}

// Default settings type (for initial defaults with category)
type SiteSettingDefault = Omit<SiteSettingView, 'id' | 'created_at' | 'updated_at'>;

// Category mapping based on key prefix - no database column needed
const settingCategoryMap: Record<string, string> = {
  site_name: 'general',
  site_slogan: 'general',
  site_description: 'general',
  site_url: 'general',
  default_language: 'general',
  timezone: 'general',
  maintenance_mode: 'general',
  primary_color: 'appearance',
  secondary_color: 'appearance',
  accent_color: 'appearance',
  dark_mode_default: 'appearance',
  logo_url: 'appearance',
  favicon_url: 'appearance',
  email_notifications: 'notifications',
  push_notifications: 'notifications',
  new_post_notification: 'notifications',
  new_follower_notification: 'notifications',
  new_comment_notification: 'notifications',
  max_login_attempts: 'security',
  session_timeout: 'security',
  password_min_length: 'security',
  require_2fa: 'security',
  allowed_domains: 'security',
  posts_per_page: 'database',
  comments_per_page: 'database',
  max_file_size_mb: 'database',
  allowed_file_types: 'database',
  smtp_host: 'email',
  smtp_port: 'email',
  smtp_user: 'email',
  smtp_password: 'email',
  email_from_name: 'email',
  email_from_address: 'email',
  enable_sharing: 'social',
  twitter_handle: 'social',
  instagram_handle: 'social',
  facebook_page: 'social',
  youtube_channel: 'social',
  linkedin_page: 'social',
  auto_moderate_posts: 'moderation',
  profanity_filter: 'moderation',
  max_reports_before_ban: 'moderation',
  require_email_verification: 'moderation',
};

const settingCategories = [
  { key: 'general', label: 'Geral', icon: Globe, color: 'from-primary-500 to-secondary-500' },
  { key: 'appearance', label: 'Aparência', icon: Palette, color: 'from-violet-500 to-purple-500' },
  { key: 'notifications', label: 'Notificações', icon: Bell, color: 'from-amber-500 to-orange-500' },
  { key: 'security', label: 'Segurança', icon: Lock, color: 'from-rose-500 to-red-500' },
  { key: 'database', label: 'Banco de Dados', icon: Database, color: 'from-emerald-500 to-teal-500' },
  { key: 'email', label: 'E-mail', icon: Mail, color: 'from-blue-500 to-cyan-500' },
  { key: 'social', label: 'Social', icon: Users, color: 'from-pink-500 to-rose-500' },
  { key: 'moderation', label: 'Moderação', icon: Shield, color: 'from-indigo-500 to-blue-500' },
] as const;

const defaultSettings: SiteSettingDefault[] = [
  // General
  { key: 'site_name', value: 'Divulga Tudo Brasil', description: 'Nome do site exibido no header e SEO', category: 'general', is_public: true },
  { key: 'site_description', value: 'A maior plataforma de divulgação do Brasil', description: 'Descrição para SEO e meta tags', category: 'general', is_public: true },
  { key: 'site_url', value: 'https://divulgatudobrasil.com', description: 'URL canônica do site', category: 'general', is_public: true },
  { key: 'default_language', value: 'pt-BR', description: 'Idioma padrão da plataforma', category: 'general', is_public: true },
  { key: 'timezone', value: 'America/Sao_Paulo', description: 'Fuso horário padrão', category: 'general', is_public: false },
  { key: 'maintenance_mode', value: false, description: 'Ativar modo de manutenção', category: 'general', is_public: false },
  // Appearance
  { key: 'primary_color', value: '#1e3a5f', description: 'Cor primária da marca', category: 'appearance', is_public: true },
  { key: 'secondary_color', value: '#6d28d9', description: 'Cor secundária da marca', category: 'appearance', is_public: true },
  { key: 'accent_color', value: '#06b6d4', description: 'Cor de destaque', category: 'appearance', is_public: true },
  { key: 'dark_mode_default', value: false, description: 'Modo escuro como padrão', category: 'appearance', is_public: true },
  { key: 'logo_url', value: '', description: 'URL do logotipo (SVG recomendado)', category: 'appearance', is_public: true },
  { key: 'favicon_url', value: '', description: 'URL do favicon', category: 'appearance', is_public: true },
  // Notifications
  { key: 'email_notifications', value: true, description: 'Enviar notificações por e-mail', category: 'notifications', is_public: false },
  { key: 'push_notifications', value: true, description: 'Notificações push do navegador', category: 'notifications', is_public: false },
  { key: 'new_post_notification', value: true, description: 'Notificar sobre novos posts', category: 'notifications', is_public: false },
  { key: 'new_follower_notification', value: true, description: 'Notificar sobre novos seguidores', category: 'notifications', is_public: false },
  { key: 'new_comment_notification', value: true, description: 'Notificar sobre novos comentários', category: 'notifications', is_public: false },
  // Security
  { key: 'max_login_attempts', value: 5, description: 'Tentativas máximas de login antes de bloqueio', category: 'security', is_public: false },
  { key: 'session_timeout', value: 3600, description: 'Tempo de expiração da sessão (segundos)', category: 'security', is_public: false },
  { key: 'password_min_length', value: 8, description: 'Comprimento mínimo da senha', category: 'security', is_public: false },
  { key: 'require_2fa', value: false, description: 'Exigir autenticação de dois fatores', category: 'security', is_public: false },
  { key: 'allowed_domains', value: [], description: 'Domínios permitidos para cadastro (vazio = todos)', category: 'security', is_public: false },
  // Database
  { key: 'posts_per_page', value: 20, description: 'Posts por página na listagem', category: 'database', is_public: false },
  { key: 'comments_per_page', value: 50, description: 'Comentários por página', category: 'database', is_public: false },
  { key: 'max_file_size_mb', value: 100, description: 'Tamanho máximo de upload (MB)', category: 'database', is_public: false },
  { key: 'allowed_file_types', value: ['jpg', 'jpeg', 'png', 'webp', 'mp4', 'webm', 'gif'], description: 'Tipos de arquivo permitidos', category: 'database', is_public: false },
  // Email
  { key: 'smtp_host', value: '', description: 'Servidor SMTP', category: 'email', is_public: false },
  { key: 'smtp_port', value: 587, description: 'Porta SMTP', category: 'email', is_public: false },
  { key: 'smtp_user', value: '', description: 'Usuário SMTP', category: 'email', is_public: false },
  { key: 'smtp_password', value: '', description: 'Senha SMTP', category: 'email', is_public: false },
  { key: 'email_from_name', value: 'Divulga Tudo Brasil', description: 'Nome do remetente', category: 'email', is_public: false },
  { key: 'email_from_address', value: 'noreply@divulgatudobrasil.com', description: 'E-mail do remetente', category: 'email', is_public: false },
  // Social
  { key: 'enable_sharing', value: true, description: 'Habilitar compartilhamento social', category: 'social', is_public: true },
  { key: 'twitter_handle', value: '', description: 'Handle do Twitter/X', category: 'social', is_public: true },
  { key: 'instagram_handle', value: '', description: 'Handle do Instagram', category: 'social', is_public: true },
  { key: 'facebook_page', value: '', description: 'URL da página do Facebook', category: 'social', is_public: true },
  { key: 'youtube_channel', value: '', description: 'URL do canal do YouTube', category: 'social', is_public: true },
  { key: 'linkedin_page', value: '', description: 'URL da página do LinkedIn', category: 'social', is_public: true },
  // Moderation
  { key: 'auto_moderate_posts', value: false, description: 'Moderar posts automaticamente', category: 'moderation', is_public: false },
  { key: 'profanity_filter', value: true, description: 'Filtro de palavrões', category: 'moderation', is_public: false },
  { key: 'max_reports_before_ban', value: 5, description: 'Denúncias antes de banimento automático', category: 'moderation', is_public: false },
  { key: 'require_email_verification', value: true, description: 'Exigir verificação de e-mail', category: 'moderation', is_public: false },
];

// Centralized function to enrich database records with category
function enrichWithCategory(settings: SiteSetting[]): SiteSettingView[] {
  return settings.map(s => ({
    ...s,
    category: settingCategoryMap[s.key] || 'general',
  }));
}

function SettingCard({ setting, onEdit, isEditing, editValue, onEditValueChange, onSave, onCancel }: {
  setting: SiteSetting & { category: string };
  onEdit: () => void;
  isEditing: boolean;
  editValue: any;
  onEditValueChange: (v: any) => void;
  onSave: () => void;
  onCancel: () => void;
}) {
  const getInput = () => {
    const val = isEditing ? editValue : setting.value;

    if (typeof setting.value === 'boolean') {
      return (
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={val}
            onChange={e => onEditValueChange(e.target.checked)}
            disabled={!isEditing}
            className="w-5 h-5 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
          />
          <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">{val ? 'Ativado' : 'Desativado'}</span>
        </label>
      );
    }

    if (Array.isArray(setting.value)) {
      return (
        <input
          type="text"
          value={val}
          onChange={e => onEditValueChange(e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
          disabled={!isEditing}
          placeholder="Valores separados por vírgula"
          className="w-full px-4 py-2.5 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50 rounded-xl text-sm text-neutral-950 dark:text-neutral-50 placeholder-neutral-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-transparent transition-all duration-300"
        />
      );
    }

    if (typeof setting.value === 'number') {
      return (
        <input
          type="number"
          value={val}
          onChange={e => onEditValueChange(Number(e.target.value))}
          disabled={!isEditing}
          className="w-full px-4 py-2.5 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50 rounded-xl text-sm text-neutral-950 dark:text-neutral-50 placeholder-neutral-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-transparent transition-all duration-300"
        />
      );
    }

    if (setting.key.includes('password') || setting.key.includes('secret')) {
      return (
        <div className="flex gap-2">
          <input
            type="password"
            value={val}
            onChange={e => onEditValueChange(e.target.value)}
            disabled={!isEditing}
            className="flex-1 px-4 py-2.5 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50 rounded-xl text-sm text-neutral-950 dark:text-neutral-50 placeholder-neutral-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-transparent transition-all duration-300"
          />
          {isEditing && (
            <button
              type="button"
              onClick={() => onEditValueChange('')}
              className="p-2.5 text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"
              title="Limpar"
            >
              <EyeOff className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </div>
      );
    }

    return (
      <input
        type="text"
        value={val}
        onChange={e => onEditValueChange(e.target.value)}
        disabled={!isEditing}
        className="w-full px-4 py-2.5 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50 rounded-xl text-sm text-neutral-950 dark:text-neutral-50 placeholder-neutral-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-transparent transition-all duration-300"
      />
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl border ${isEditing ? 'border-primary-200/50 dark:border-primary-800/50 bg-primary-50/30 dark:bg-primary-900/10' : 'border-neutral-200/50 dark:border-neutral-700/50'} p-5 transition-all duration-300 hover:border-primary-200/50 dark:hover:border-primary-800/50`}
    >
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-neutral-950 dark:text-neutral-50 truncate">{setting.key}</h3>
          {setting.description && (
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">{setting.description}</p>
          )}
        </div>
        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${setting.is_public
          ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
          : 'bg-neutral-100 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300'
        }`}>
          {setting.is_public ? (
            <>
              <Globe className="w-3 h-3" aria-hidden="true" />
              Público
            </>
          ) : (
            <>
              <Lock className="w-3 h-3" aria-hidden="true" />
              Privado
            </>
          )}
        </span>
      </div>

      <div className="mb-3">
        {getInput()}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-neutral-200/50 dark:border-neutral-700/50">
        <span className="text-xs text-neutral-500 dark:text-neutral-400 font-mono">{setting.category}</span>
        {isEditing ? (
          <div className="flex gap-2">
            <button
              onClick={onCancel}
              className="px-3 py-1.5 text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={onSave}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700 rounded-xl transition-colors"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              Salvar
            </button>
          </div>
        ) : (
          <button
            onClick={onEdit}
            className="p-2 text-neutral-500 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition-colors"
            title="Editar"
            aria-label={`Editar ${setting.key}`}
          >
            <Settings className="w-4.5 h-4.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </motion.div>
  );
}

export default function AdminSettings() {
  const { supabase } = useSupabase();
  const { toast } = useToast();
  const [settings, setSettings] = useState<SiteSettingView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('general');
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<any>(null);

  useEffect(() => {
    const loadSettings = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('site_settings')
          .select('*')
          .order('key', { ascending: true });

        if (error) throw error;

        // Merge with defaults for missing settings
        const existingKeys = new Set(data?.map(s => s.key) || []);
        const merged = [
          ...(data || []),
          ...defaultSettings
            .filter(d => !existingKeys.has(d.key))
            .map(d => ({
              ...d,
              id: `default-${d.key}`,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            })),
        ];

        // Add category to each setting based on key mapping
        const settingsWithCategory = enrichWithCategory(merged);

        setSettings(settingsWithCategory);
      } catch (error) {
        console.error('Error loading settings:', error);
        toast({ type: 'error', title: 'Erro ao carregar configurações' });
      } finally {
        setIsLoading(false);
      }
    };
    loadSettings();
  }, [supabase, toast]);

  const filteredSettings = settings.filter(s => s.category === activeCategory);

  const handleEdit = (setting: SiteSettingView) => {
    setEditingKey(setting.key);
    setEditValue(typeof setting.value === 'object' ? JSON.parse(JSON.stringify(setting.value)) : setting.value);
  };

  const handleSave = async () => {
    if (!editingKey) return;

    try {
      const valueToSave = editValue;

      const { error } = await supabase
        .from('site_settings')
        .upsert({
          key: editingKey,
          value: valueToSave,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'key' });

      if (error) throw error;

      toast({ type: 'success', title: 'Configuração salva' });
      setSettings(settings.map(s => s.key === editingKey ? { ...s, value: editValue, updated_at: new Date().toISOString() } : s));
      setEditingKey(null);
      setEditValue(null);
    } catch (error) {
      console.error('Error saving setting:', error);
      toast({ type: 'error', title: 'Erro ao salvar configuração' });
    }
  };

  const handleCancel = () => {
    setEditingKey(null);
    setEditValue(null);
  };

  const handleRefresh = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .order('key', { ascending: true });

      if (error) throw error;

      // Add category to each setting based on key mapping
      const settingsWithCategory = enrichWithCategory(data || []);

      setSettings(settingsWithCategory);
      toast({ type: 'success', title: 'Configurações atualizadas' });
    } catch (error) {
      console.error('Error refreshing settings:', error);
      toast({ type: 'error', title: 'Erro ao atualizar' });
    } finally {
      setIsLoading(false);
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
        <div>
          <h1 className="text-3xl lg:text-4xl font-extrabold text-neutral-950 dark:text-neutral-50 tracking-tight bg-gradient-to-r from-neutral-950 via-neutral-800 to-primary-700 dark:from-neutral-50 dark:via-neutral-200 dark:to-primary-400 bg-clip-text text-transparent">
            Configurações
          </h1>
          <p className="text-lg text-neutral-600 dark:text-neutral-400 mt-1">Gerencie todas as configurações da plataforma</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2.5 bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm border border-neutral-200/50 dark:border-neutral-700/50 rounded-xl text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:border-primary-200/50 dark:hover:border-primary-800/50 transition-all duration-300 disabled:opacity-50"
          >
            <RefreshCw className={`w-4.5 h-4.5 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Atualizar
          </button>
        </div>
      </motion.div>

      {/* Category Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50 p-1 overflow-hidden shadow-sm"
      >
        <div className="flex flex-wrap gap-1" role="tablist" aria-label="Categorias de configurações">
          {settingCategories.map((cat) => {
            const Icon = cat.icon;
            const count = settings.filter(s => s.category === cat.key).length;
            return (
              <button
                key={cat.key}
                onClick={() => setActiveCategory(cat.key)}
                role="tab"
                aria-selected={activeCategory === cat.key}
                aria-controls={`panel-${cat.key}`}
                id={`tab-${cat.key}`}
                className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                  activeCategory === cat.key
                    ? 'bg-white dark:bg-neutral-900 text-primary-600 dark:text-primary-400 shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800/50'
                }`}
              >
                <Icon className="w-4.5 h-4.5" aria-hidden="true" />
                <span>{cat.label}</span>
                <span className={`w-5 h-5 rounded-full text-xs font-semibold flex items-center justify-center ${
                  activeCategory === cat.key
                    ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400'
                    : 'bg-neutral-100 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-400'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Settings Panels */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50 overflow-hidden shadow-sm"
      >
        <div className="p-4 lg:p-6 border-b border-neutral-200/50 dark:border-neutral-700/50">
          <h2 className="text-lg font-semibold text-neutral-950 dark:text-neutral-50 capitalize">{settingCategories.find(c => c.key === activeCategory)?.label} ({filteredSettings.length})</h2>
        </div>

        {isLoading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3, 4].map(i => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className="animate-pulse p-5 bg-neutral-50/50 dark:bg-neutral-900/50 rounded-xl border border-neutral-200/50 dark:border-neutral-700/50"
              >
                <div className="h-5 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-1/3 mb-2" />
                <div className="h-4 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-1/2" />
              </motion.div>
            ))}
          </div>
        ) : filteredSettings.length === 0 ? (
          <div className="p-12 text-center">
            <Settings className="w-16 h-16 mx-auto mb-4 text-neutral-300 dark:text-neutral-600" aria-hidden="true" />
            <p className="text-lg text-neutral-600 dark:text-neutral-400">Nenhuma configuração nesta categoria</p>
            <p className="text-sm text-neutral-500 dark:text-neutral-500 mt-1">As configurações aparecerão aqui quando cadastradas</p>
          </div>
        ) : (
          <div className="p-4 lg:p-6 space-y-4 max-h-[600px] overflow-y-auto">
            {filteredSettings.map(setting => (
              <SettingCard
                key={setting.key}
                setting={setting}
                onEdit={() => handleEdit(setting)}
                isEditing={editingKey === setting.key}
                editValue={editValue}
                onEditValueChange={setEditValue}
                onSave={handleSave}
                onCancel={handleCancel}
              />
            ))}
          </div>
        )}
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <QuickActionCard
          icon={Palette}
          title="Personalizar Tema"
          description="Ajuste cores, tipografia e aparência visual"
          color="from-violet-500 to-purple-500"
          actionLabel="Abrir Aparência"
          onClick={() => setActiveCategory('appearance')}
        />
        <QuickActionCard
          icon={Shield}
          title="Segurança e Privacidade"
          description="Configure autenticação, sessões e proteção"
          color="from-rose-500 to-red-500"
          actionLabel="Abrir Segurança"
          onClick={() => setActiveCategory('security')}
        />
        <QuickActionCard
          icon={Bell}
          title="Notificações"
          description="Gerencie e-mails, push e alertas do sistema"
          color="from-amber-500 to-orange-500"
          actionLabel="Abrir Notificações"
          onClick={() => setActiveCategory('notifications')}
        />
      </motion.div>
    </div>
  );
}

function QuickActionCard({ icon: Icon, title, description, color, actionLabel, onClick }: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  color: string;
  actionLabel: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group relative p-6 bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50 hover:border-primary-200/50 dark:hover:border-primary-800/50 transition-all duration-300 text-left overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-primary-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      <div className="relative flex flex-col h-full">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-white mb-4`}>
          <Icon className="w-6 h-6" aria-hidden="true" />
        </div>
        <h3 className="font-semibold text-neutral-950 dark:text-neutral-50 mb-1">{title}</h3>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 flex-1 mb-4">{description}</p>
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-600 dark:text-primary-400 group-hover:gap-2.5 transition-all duration-300">
          {actionLabel}
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </span>
      </div>
    </button>
  );
}