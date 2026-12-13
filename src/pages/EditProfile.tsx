import { useState,useEffect } from 'react';
import { useNavigate,Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
ArrowLeft,
User,MapPin,
Globe,
Link as LinkIcon,
Camera,
Save,
Loader2
} from 'lucide-react';
import { useSupabase } from '../contexts/SupabaseContext';
import { useToast } from '../components/ui/Toaster';
import { profilesService } from '../services/supabase';

export default function EditProfile() {
  const { supabase, user } = useSupabase();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [coverUploading, setCoverUploading] = useState(false);
  const [profile, setProfile] = useState<any>(null);

  const form = useForm({
    defaultValues: {
      full_name: '',
      username: '',
      bio: '',
      location: '',
      website: '',
      twitter: '',
      instagram: '',
      linkedin: '',
      github: '',
    },
  });

  const { register, handleSubmit, watch, formState: { errors } } = form;

  useEffect(() => {
    const loadProfile = async () => {
      if (user?.id) {
        const { data } = await profilesService.getById(user.id);
        if (data) {
          setProfile(data);
          // Update form with profile data
          Object.keys(data).forEach(key => {
            if (key !== 'id' && key !== 'created_at' && key !== 'updated_at') {
              // @ts-ignore
              form.setValue(key, data[key] || '');
            }
          });
        }
      }
    };
    loadProfile();
  }, [user]);

  useEffect(() => {
    const checkLogin = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data?.user) {
        navigate('/login');
      }
    };
    checkLogin();
  }, [navigate]);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({ type: 'error', title: 'Arquivo inválido', message: 'Apenas imagens são permitidas' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({ type: 'error', title: 'Arquivo muito grande', message: 'Máximo 5MB' });
      return;
    }

    setAvatarUploading(true);
    const reader = new FileReader();
    reader.onload = () => setAvatarPreview(reader.result as string);
    reader.readAsDataURL(file);

    try {
      const fileName = `${user?.id}/avatar-${Date.now()}.${file.type.split('/')[1]}`;
      const { data: uploadData, error } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, { upsert: true });

      if (error) throw error;

      const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(uploadData.path);
      const avatarUrl = urlData.publicUrl;

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: avatarUrl })
        .eq('id', user?.id);

      if (updateError) throw updateError;

      // Reload profile data
      const { data: profileData } = await profilesService.getById(user?.id || '');
      if (profileData) setProfile(profileData);
      toast({ type: 'success', title: 'Avatar atualizado' });
    } catch (err: any) {
      toast({ type: 'error', title: 'Erro', message: err.message });
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleCoverChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({ type: 'error', title: 'Arquivo inválido', message: 'Apenas imagens são permitidas' });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast({ type: 'error', title: 'Arquivo muito grande', message: 'Máximo 10MB' });
      return;
    }

    setCoverUploading(true);
    const reader = new FileReader();
    reader.onload = () => setCoverPreview(reader.result as string);
    reader.readAsDataURL(file);

    try {
      const fileName = `${user?.id}/cover-${Date.now()}.${file.type.split('/')[1]}`;
      const { data: uploadData, error } = await supabase.storage
        .from('covers')
        .upload(fileName, file, { upsert: true });

      if (error) throw error;

      const { data: urlData } = supabase.storage.from('covers').getPublicUrl(uploadData.path);
      const coverUrl = urlData.publicUrl;

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ cover_url: coverUrl })
        .eq('id', user?.id);

      if (updateError) throw updateError;

      // Reload profile data
      const { data: profileData } = await profilesService.getById(user?.id || '');
      if (profileData) setProfile(profileData);
      toast({ type: 'success', title: 'Capa atualizada' });
    } catch (err: any) {
      toast({ type: 'error', title: 'Erro', message: err.message });
    } finally {
      setCoverUploading(false);
    }
  };

  const onSubmit = async (formData: any) => {
    setIsLoading(true);
    try {
      const socialLinks = {
        twitter: formData.twitter,
        instagram: formData.instagram,
        linkedin: formData.linkedin,
        github: formData.github,
        website: formData.website,
      };

      const { error } = await supabase
        .from('profiles')
        .update({
          display_name: formData.full_name,
          username: formData.username,
          bio: formData.bio,
          location: formData.location,
          social_links: socialLinks,
        })
        .eq('id', user?.id);

      if (error) throw error;

      // Reload profile data
      const { data: profileData } = await profilesService.getById(user?.id || '');
      if (profileData) setProfile(profileData);
      toast({ type: 'success', title: 'Perfil atualizado', message: 'Suas informações foram salvas com sucesso.' });
    } catch (err: any) {
      toast({ type: 'error', title: 'Erro', message: err.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 mb-8"
        >
          <ArrowLeft className="w-5 h-5" />
          Voltar
        </Link>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-xl overflow-hidden">
          <div className="relative h-48 bg-gradient-to-r from-primary-600 to-primary-800">
            {coverPreview || profile?.cover_url ? (
              <img
                src={coverPreview || profile?.cover_url}
                alt="Capa do perfil"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white/50">
                <Camera className="w-12 h-12" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <label
              htmlFor="cover-upload"
              className="absolute bottom-4 right-4 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-full p-3 shadow-lg hover:bg-white dark:hover:bg-gray-800 transition-colors cursor-pointer"
            >
              <input
                id="cover-upload"
                type="file"
                accept="image/*"
                onChange={handleCoverChange}
                className="hidden"
                disabled={coverUploading}
              />
              <Camera className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            </label>
            {coverUploading && (
              <div className="absolute bottom-4 right-16 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                <Loader2 className="w-4 h-4 animate-spin" />
                Enviando...
              </div>
            )}
          </div>

          <div className="p-8 -mt-20 pb-20">
            <div className="flex items-end gap-6 mb-8">
              <div className="relative">
                <div className="w-32 h-32 rounded-full border-4 border-white dark:border-gray-900 overflow-hidden bg-gray-100 dark:bg-gray-800">
                  {avatarPreview || profile?.avatar_url ? (
                    <img
                      src={avatarPreview || profile?.avatar_url}
                      alt="Avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <User className="w-16 h-16" />
                    </div>
                  )}
                </div>
                <label
                  htmlFor="avatar-upload"
                  className="absolute bottom-0 right-0 bg-primary-600 hover:bg-primary-700 text-white rounded-full p-3 shadow-lg transition-colors cursor-pointer"
                >
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                    disabled={avatarUploading}
                  />
                  <Camera className="w-5 h-5" />
                </label>
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {profile?.full_name || profile?.username || 'Usuário'}
                </h1>
                <p className="text-gray-600 dark:text-gray-400">@{profile?.username || user?.email?.split('@')[0]}</p>
              </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              <div className="border-t border-gray-200 dark:border-gray-800 pt-8">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Informações do Perfil</h2>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="full_name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Nome completo
                    </label>
                    <input
                      {...register('full_name')}
                      id="full_name"
                      type="text"
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                    />
                  </div>
                  <div>
                    <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Nome de usuário
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">@</span>
                      <input
                        {...register('username', {
                          pattern: {
                            value: /^[a-zA-Z0-9_]{3,30}$/,
                            message: 'Apenas letras, números e underscore (3-30 caracteres)',
                          },
                        })}
                        id="username"
                        type="text"
                        className="w-full pl-8 pr-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                      />
                    </div>
                    {errors.username && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">{(errors.username as { message?: string }).message || 'Nome de usuário inválido'}</p>
                    )}
                  </div>
                </div>

                <div className="mt-6">
                  <label htmlFor="bio" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Bio
                  </label>
                  <textarea
                    {...register('bio', { maxLength: 500 })}
                    id="bio"
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all resize-none"
                    placeholder="Conte algo sobre você..."
                  />
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 text-right">
                    {watch('bio')?.length || 0}/500
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="location" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Localização
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        {...register('location')}
                        id="location"
                        type="text"
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                        placeholder="São Paulo, Brasil"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="website" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Site/Website
                    </label>
                    <div className="relative">
                      <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        {...register('website', {
                          pattern: {
                            value: /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/,
                            message: 'URL inválida',
                          },
                        })}
                        id="website"
                        type="url"
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                        placeholder="https://seusite.com"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-200 dark:border-gray-800 pt-8">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Redes Sociais</h2>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="twitter" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Twitter/X
                    </label>
                    <div className="relative">
                      <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        {...register('twitter')}
                        id="twitter"
                        type="text"
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                        placeholder="@usuario"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="instagram" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Instagram
                    </label>
                    <div className="relative">
                      <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        {...register('instagram')}
                        id="instagram"
                        type="text"
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                        placeholder="@usuario"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="linkedin" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      LinkedIn
                    </label>
                    <div className="relative">
                      <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        {...register('linkedin')}
                        id="linkedin"
                        type="text"
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                        placeholder="usuario"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="github" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      GitHub
                    </label>
                    <div className="relative">
                      <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        {...register('github')}
                        id="github"
                        type="text"
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                        placeholder="usuario"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-4 pt-6 border-t border-gray-200 dark:border-gray-800">
                <Link
                  to="/dashboard"
                  className="px-6 py-3 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  Cancelar
                </Link>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Save className="w-5 h-5" />
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    'Salvar alterações'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}