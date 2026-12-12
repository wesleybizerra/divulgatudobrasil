import { useState, useEffect } from 'react';
import { useSupabase } from '../../contexts/SupabaseContext';
import { supabase } from '../../services/supabase';
import { motion } from 'framer-motion';
import { Shield, Eye } from 'lucide-react';
import { useToast } from '../../components/ui/Toaster';

export default function AdminSettings() {
  const { supabase } = useSupabase();
  const { toast } = useToast();
  const [settings, setSettings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(null);
  const [editModal, setEditModal] = useState(null);

  useEffect(() => {
    const loadSettings = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('site_settings')
          .select('*');
        if (data) setSettings(data);
      } catch (error) {
        console.error('Error loading settings:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadSettings();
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

  const handleSave = async (key: string, value: any) => {
    try {
      const { error } = await supabase
        .from('site_settings')
        .update({ value: JSON.stringify(value) })
        .eq('key', key);
      if (error) throw error;
      toast({ type: 'success', title: 'Configurações salvas' });
    } catch (error) {
      console.error('Error saving settings:', error);
      toast({ type: 'error', title: 'Erro ao salvar configurações' });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Configurações</h1>
          <p className="text-gray-600 dark:text-gray-400">Gerencie as configurações do site</p>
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
            ))}
          </div>
        ) : (
          <div className="flex flex-col md:flex-row">
            <div className="md:w-2/3">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Configurações do Site</h2>
              <div className="space-y-4">
                {settings.map(setting => (
                  <div key={setting.id} className="p-6 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{setting.key}</h3>
                    <div className="text-gray-600 dark:text-gray-400">
                      {JSON.stringify(setting.value)}
                    </div>
                    {editModal && setting.key === editModal.key && (
                      <div className="mt-4">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Editar</h3>
                        <form onSubmit={(e) => {
                          e.preventDefault();
                          handleSave(setting.key, editModal.value);
                          setEditModal(null);
                          setIsEditing(null);
                        }}>
                          <div className="space-y-2">
                            <input
                              type="text"
                              defaultValue={setting.value}
                              name="key"
                              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            />
                            <div className="mt-2">
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {Array.isArray(setting.value) ? 'Array de valores' : 'Valor único'}
                              </p>
                            </div>
                            <button
                              type="submit"
                              className="px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
                            >
                              Salvar
                            </button>
                          </div>
                        </form>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="md:w-1/3">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Configurações Gerais</h2>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <SettingsIcon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                  <p>Configurações gerais da plataforma</p>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                  Ajuste as configurações globais do site, como nome, descrição, tema e outros parâmetros.
                </p>
              </div>

              <div className="mt-6">
                <div className="flex items-center gap-4">
                  <SettingsIcon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                  <p className="text-gray-600 dark:text-gray-400">Segurança</p>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  Proteja seus dados com políticas de segurança, autenticação e autorização.
                </p>
              </div>

              <div className="mt-6">
                <div className="flex items-center gap-4">
                  <ShieldIcon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                  <p className="text-gray-600 dark:text-gray-400">Segurança</p>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  Implementamos políticas de segurança robustas, incluindo RLS (Row Level Security), autenticação forte e proteção contra ataques comuns.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SettingsIcon({ className }: { className: string }) {
  return (
    <div className={className}>
      <Shield className="w-6 h-6 text-primary-600 dark:text-primary-400" />
    </div>
  );
}

function ShieldIcon({ className }: { className: string }) {
  return (
    <div className={className}>
      <Eye className="w-6 h-6 text-primary-600 dark:text-primary-400" />
    </div>
  );
}