import { useState,useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSupabase } from '../contexts/SupabaseContext';
import { profilesService,postsService } from '../services/supabase';
import type { Profile as ProfileType } from '../types';
import { Heart,Calendar,Globe,MapPin,UserCircle,Users } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useToast } from '../components/ui/Toaster';

export default function Profile() {
  const { username } = useParams<{ username: string }>();
  const { user } = useSupabase();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [profile, setProfile] = useState<ProfileType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loadingStats, setLoadingStats] = useState(true);
  const [stats, setStats] = useState({ views: 0, likes: 0, comments: 0, posts: 0 });
  const [, setIsOwnProfile] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      setIsLoading(true);
      try {
        let targetUsername = username;

        // If no username in params, use current user's username
        if (!targetUsername) {
          if (user?.user_metadata?.username) {
            targetUsername = user.user_metadata.username;
            setIsOwnProfile(true);
          } else if (user?.id) {
            // Fallback: load by user ID if no username in metadata
            const { data, error } = await profilesService.getById(user.id);
            if (error || !data) {
              toast({ type: 'error', title: 'Perfil não encontrado', message: 'Não foi possível carregar seu perfil.' });
              navigate('/login');
              return;
            }
            setProfile(data);
            setIsOwnProfile(true);
            await loadStats();
            setIsLoading(false);
            return;
          } else {
            // No user logged in and no username provided
            toast({ type: 'error', title: 'Perfil não encontrado', message: 'Faça login para acessar seu perfil.' });
            navigate('/login');
            return;
          }
        }

        // Load profile by username
        const { data, error } = await profilesService.getByUsername(targetUsername);
        if (error || !data) {
          toast({ type: 'error', title: 'Perfil não encontrado', message: 'Não foi possível carregar este perfil.' });
          navigate('/404');
          return;
        }
        setProfile(data);
        setIsOwnProfile(user?.id === data.id);
        await loadStats();
      } catch (error) {
        console.error('Error loading profile:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadProfile();
  }, [username, user, navigate]);

  const loadStats = async () => {
    if (!profile) return;
    try {
      const postsData = await postsService.getUserPosts(profile.id, 1, 100);
      const totalViews = 0; // Views would need a separate table
      const totalLikes = postsData.data?.data.reduce((sum, p) => sum + p.like_count, 0) || 0;
      const totalComments = postsData.data?.data.reduce((sum, p) => sum + p.comment_count, 0) || 0;
      const postsCount = postsData.data?.data.length || 0;
      setStats({ views: totalViews, likes: totalLikes, comments: totalComments, posts: postsCount });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  const handleFollow = async () => {
    if (!user || !profile) return;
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
    } catch (error) {
      console.error('Error following:', error);
      toast({ type: 'error', title: 'Erro ao seguir' });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
        <div className="w-full max-w-3xl mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Carregando perfil...</h1>
            <div className="animate-pulse flex items-center justify-center space-x-2">
              <div className="w-8 h-8 rounded-full bg-primary-500" />
              <div className="w-8 h-8 rounded-full bg-primary-500" />
              <div className="w-8 h-8 rounded-full bg-primary-500" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-4xl mx-auto p-4 lg:p-8">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Main Profile */}
          <div className="md:w-2/3 flex-1">
            <div className="flex flex-col items-center mb-8">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-2xl font-bold">
                {profile?.display_name?.[0] || profile?.username?.[0] || 'U'}
              </div>
              <div className="flex items-center gap-4 mt-4">
                <div className="flex items-center gap-4">
                  <UserCircle className="w-8 h-8" />
                  <span className="text-gray-600 dark:text-gray-400">
                    {profile?.is_verified ? 'Verificado' : 'Não verificado'}
                  </span>
                </div>
                <button
                  onClick={() => handleFollow()}
                  className={`px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50 ${isFollowing ? 'opacity-50' : ''}`}
                >
                  {isFollowing ? 'Seguindo' : 'Seguir'}
                </button>
                <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-700 dark:text-gray-400">
                  <Heart className="w-6 h-6" />
                  {stats.likes.toLocaleString()}
                </div>
              </div>
            </div>

            {/* Stats */}
            {!loadingStats && (
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8 mb-8">
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Visualizações</h3>
                  <div className="text-3xl font-bold text-primary-600 dark:text-primary-400">{stats.views}</div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Curtidas</h3>
                  <div className="text-3xl font-bold text-primary-600 dark:text-primary-400">{stats.likes}</div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Comentários</h3>
                  <div className="text-3xl font-bold text-primary-600 dark:text-primary-400">{stats.comments}</div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Publicações</h3>
                  <div className="text-3xl font-bold text-primary-600 dark:text-primary-400">{stats.posts}</div>
                </div>
              </div>
            )}
            {loadingStats && (
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8 mb-8">
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 animate-pulse">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2" />
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 animate-pulse">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2" />
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 animate-pulse">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2" />
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 animate-pulse">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2" />
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="md:w-1/3 flex-1">
            <div className="sticky top-24 space-y-8">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Sobre</h2>
                {profile?.bio && (
                  <p className="text-gray-600 dark:text-gray-400 mb-4 whitespace-pre-wrap">{profile.bio}</p>
                )}
                {!profile?.bio && (
                  <p className="text-gray-500 dark:text-gray-500 italic mb-4">Este usuário não adicionou uma bio ainda.</p>
                )}
                <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>Membro desde {profile?.created_at ? formatDistanceToNow(new Date(profile.created_at), { addSuffix: true }) : 'recentemente'}</span>
                  </div>
                  {profile?.location && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      <span>{profile.location}</span>
                    </div>
                  )}
                  {profile?.website && (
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
                  <span className="text-3xl font-bold text-primary-600 dark:text-primary-400">{profile?.followers_count || 0}</span>
                </div>
                <p className="text-gray-500 dark:text-gray-500 text-sm mt-2">{profile?.followers_count === 1 ? '1 seguidor' : `${profile?.followers_count || 0} seguidores`}</p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Seguindo</h2>
                <div className="flex items-center justify-between">
                  <UserCircle className="w-8 h-8 text-gray-400" />
                  <span className="text-3xl font-bold text-primary-600 dark:text-primary-400">{profile?.following_count || 0}</span>
                </div>
                <p className="text-gray-500 dark:text-gray-500 text-sm mt-2">{profile?.following_count === 1 ? 'Seguindo 1 pessoa' : `Seguindo ${profile?.following_count || 0} pessoas`}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}