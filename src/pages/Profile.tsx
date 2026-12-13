import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSupabase } from '../contexts/SupabaseContext';
import { profilesService, postsService } from '../services/supabase';
import type { Profile as ProfileType } from '../types';
import { Heart, Calendar, Globe, MapPin, UserCircle, Users, Loader2, FileText } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useToast } from '../components/ui/Toaster';

export default function Profile() {
  const { username } = useParams<{ username: string }>();
  const { user, loading: authLoading } = useSupabase();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [profile, setProfile] = useState<ProfileType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loadingStats, setLoadingStats] = useState(true);
  const [stats, setStats] = useState({ views: 0, likes: 0, comments: 0, posts: 0 });
  const [isOwnProfile, setIsOwnProfile] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Memoize loadProfile to avoid recreating on every render
  const loadProfile = useCallback(async () => {
    // Don't load profile until auth state is resolved
    if (authLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      let targetUsername = username;

      // If no username in params, use current user's profile
      if (!targetUsername) {
        if (!user?.id) {
          // No user logged in and no username provided
          setError('Faça login para acessar seu perfil.');
          navigate('/login');
          return;
        }

        // Load by user ID directly (more reliable than username from metadata)
        const { data, error: profileError } = await profilesService.getById(user.id);
        if (profileError || !data) {
          setError('Não foi possível carregar seu perfil.');
          navigate('/login');
          return;
        }

        setProfile(data);
        setIsOwnProfile(true);
        await loadStats(data.id);
        setIsLoading(false);
        return;
      }

      // Load profile by username from URL
      const { data, error: profileError } = await profilesService.getByUsername(targetUsername);
      if (profileError || !data) {
        setError('Perfil não encontrado.');
        navigate('/404');
        return;
      }

      setProfile(data);
      setIsOwnProfile(user?.id === data.id);
      await loadStats(data.id);
    } catch (err) {
      console.error('Error loading profile:', err);
      setError('Erro ao carregar perfil.');
    } finally {
      setIsLoading(false);
    }
  }, [username, user, authLoading, navigate]);

  // Load profile when auth state resolves or username changes
  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const loadStats = async (profileId: string) => {
    try {
      const postsData = await postsService.getUserPosts(profileId, 1, 100);
      const totalLikes = postsData.data?.data.reduce((sum, p) => sum + p.like_count, 0) || 0;
      const totalComments = postsData.data?.data.reduce((sum, p) => sum + p.comment_count, 0) || 0;
      const postsCount = postsData.data?.data.length || 0;
      setStats({ views: 0, likes: totalLikes, comments: totalComments, posts: postsCount });
    } catch (err) {
      console.error('Error loading stats:', err);
    } finally {
      setLoadingStats(false);
    }
  };

  const handleFollow = async () => {
    if (!user || !profile || isOwnProfile) return;

    try {
      if (isFollowing) {
        await profilesService.unfollow(user.id, profile.id);
        setIsFollowing(false);
        toast({ type: 'info', title: 'Deixou de seguir' });
      } else {
        await profilesService.follow(user.id, profile.id);
        setIsFollowing(true);
        toast({ type: 'success', title: 'Agora você segue este perfil!' });
      }
    } catch (err) {
      console.error('Error following:', err);
      toast({ type: 'error', title: 'Erro ao seguir' });
    }
  };

  // Check follow status when profile loads
  useEffect(() => {
    const checkFollowStatus = async () => {
      if (user && profile && !isOwnProfile) {
        try {
          const isFollowingResult = await profilesService.isFollowing(user.id, profile.id);
          setIsFollowing(isFollowingResult);
        } catch (err) {
          console.error('Error checking follow status:', err);
        }
      }
    };
    checkFollowStatus();
  }, [user, profile, isOwnProfile]);

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
        <div className="w-full max-w-3xl mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Carregando perfil...</h1>
            <div className="animate-pulse flex items-center justify-center space-x-2">
              <Loader2 className="w-8 h-8 text-primary-500" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
            <UserCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Perfil não encontrado</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
          >
            Voltar ao início
          </button>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 text-center">
          <Loader2 className="w-8 h-8 mx-auto text-primary-500 animate-spin" />
        </div>
      </div>
    );
  }

  const displayName = profile.display_name || profile.username || 'Usuário';
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-4xl mx-auto p-4 lg:p-8">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Main Profile */}
          <div className="md:w-2/3 flex-1">
            <div className="flex flex-col items-center mb-8">
              <div className="relative">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-2xl font-bold overflow-hidden">
                  {profile.avatar_url ? (
                    <img src={profile.avatar_url} alt={displayName} className="w-full h-full object-cover" />
                  ) : (
                    initial
                  )}
                </div>
                {profile.is_verified && (
                  <div className="absolute bottom-1 right-1 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1.066 1.066 0 010 1.506 3.066 3.066 0 01-1.745.723 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-1.506 0 3.066 3.066 0 01-1.506 0 3.066 3.066 0 00-.723-.723 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812 3.066 3.066 0 001.745-.723 3.066 3.066 0 011.506 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-4 mt-4">
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <UserCircle className="w-5 h-5" />
                  <span>{profile.is_verified ? 'Verificado' : 'Não verificado'}</span>
                </div>
                {!isOwnProfile && (
                  <button
                    onClick={handleFollow}
                    disabled={isLoading}
                    className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                      isFollowing
                        ? 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                        : 'bg-primary-600 text-white hover:bg-primary-700'
                    }`}
                  >
                    {isFollowing ? 'Seguindo' : 'Seguir'}
                  </button>
                )}
                <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-700 dark:text-gray-400">
                  <Heart className="w-5 h-5" />
                  {stats.likes.toLocaleString('pt-BR')}
                </div>
              </div>
            </div>

            {/* Stats */}
            {!loadingStats && (
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8 mb-8">
                <StatCard label="Visualizações" value={stats.views} icon={<Globe className="w-5 h-5" />} color="text-blue-600 dark:text-blue-400" />
                <StatCard label="Curtidas" value={stats.likes} icon={<Heart className="w-5 h-5" />} color="text-red-600 dark:text-red-400" />
                <StatCard label="Comentários" value={stats.comments} icon={<Calendar className="w-5 h-5" />} color="text-green-600 dark:text-green-400" />
                <StatCard label="Publicações" value={stats.posts} icon={<FileText className="w-5 h-5" />} color="text-purple-600 dark:text-purple-400" />
              </div>
            )}
            {loadingStats && (
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8 mb-8">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="bg-white dark:bg-gray-800 rounded-lg p-6 animate-pulse">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2" />
                    <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="md:w-1/3 flex-1">
            <div className="sticky top-24 space-y-8">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Sobre</h2>
                {profile.bio && (
                  <p className="text-gray-600 dark:text-gray-400 mb-4 whitespace-pre-wrap">{profile.bio}</p>
                )}
                {!profile.bio && (
                  <p className="text-gray-500 dark:text-gray-500 italic mb-4">Este usuário não adicionou uma bio ainda.</p>
                )}
                <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>Membro desde {profile.created_at ? formatDistanceToNow(new Date(profile.created_at), { addSuffix: true }) : 'recentemente'}</span>
                  </div>
                  {profile.location && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      <span>{profile.location}</span>
                    </div>
                  )}
                  {profile.website && (
                    <a href={profile.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-primary-600 dark:text-primary-400 hover:underline">
                      <Globe className="w-4 h-4" />
                      <span>Website</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Seguidores</h2>
                <div className="flex items-center justify-between">
                  <Users className="w-8 h-8 text-gray-400" />
                  <span className="text-3xl font-bold text-primary-600 dark:text-primary-400">{profile.followers_count || 0}</span>
                </div>
                <p className="text-gray-500 dark:text-gray-500 text-sm mt-2">{profile.followers_count === 1 ? '1 seguidor' : `${profile.followers_count || 0} seguidores`}</p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Seguindo</h2>
                <div className="flex items-center justify-between">
                  <UserCircle className="w-8 h-8 text-gray-400" />
                  <span className="text-3xl font-bold text-primary-600 dark:text-primary-400">{profile.following_count || 0}</span>
                </div>
                <p className="text-gray-500 dark:text-gray-500 text-sm mt-2">{profile.following_count === 1 ? 'Seguindo 1 pessoa' : `Seguindo ${profile.following_count || 0} pessoas`}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color }: { label: string; value: number; icon: React.ReactNode; color: string }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
      <div className="flex items-center justify-between mb-2">
        <span className={color}>{icon}</span>
      </div>
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">{label}</h3>
      <div className="text-3xl font-bold text-gray-900 dark:text-white">{value.toLocaleString('pt-BR')}</div>
    </div>
  );
}