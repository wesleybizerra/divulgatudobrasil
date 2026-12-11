import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useSupabase } from '../contexts/SupabaseContext';
import { profilesService, likesService, commentsService } from '../services/supabase';
import { Post, Profile as ProfileType } from '../types';
import { motion } from 'framer-motion';
import { Heart, MessageSquare, Share2, Bookmark, Flag, MoreHorizontal, User, Calendar, Globe, MapPin, Link2, ExternalLink, UserCircle, BarChart, TrendingUp, Download, Settings, Plus, Edit, Trash2, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { supabase } from '../services/supabase';
import { useToast } from '../components/ui/Toaster';

export default function Profile() {
  const { username } = useParams<{ username: string }>();
  const { user } = useSupabase();
  const { toast } = useToast();

  const [profile, setProfile] = useState<ProfileType | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isLikingAuthor, setIsLikingAuthor] = useState(false);
  const [loadingStats, setLoadingStats] = useState(true);
  const [stats, setStats] = useState({ views: 0, likes: 0, comments: 0, posts: 0 });

  useEffect(() => {
    const loadProfile = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await profilesService.getByUsername(username);
        if (error || !data) {
          toast({ type: 'error', title: 'Perfil não encontrado', message: 'Não foi possível carregar este perfil.' });
          window.location.href = '/404';
          return;
        }
        setProfile(data);
        await loadStats();
      } catch (error) {
        console.error('Error loading profile:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadProfile();
  }, [username, user]);

  const loadStats = async () => {
    if (!profile) return;
    const [views, likes, comments, postsCount] = await Promise.all([
      supabase.from('views').select('count', { count: 'exact' }).eq('post_id', profile.id).single(),
      likesService.getUserLikes(profile.id).then(data => data.length),
      commentsService.getByPost(profile.id).then(data => data.length),
      posts.length
    ]);
    setStats({ views: views.count || 0, likes, comments, posts: postsCount });
    setLoadingStats(false);
  };

  const handleFollow = async () => {
    if (!user || !profile) return;
    setIsFollowing(true);
    try {
      await profilesService.follow(user.id, profile.id);
      setIsFollowing(true);
      toast({ type: 'success', title: 'Agora você segue este perfil!' });
    } catch (error) {
      console.error('Error following:', error);
    } finally {
      setIsFollowing(false);
    }
  };

  const handleLikeAuthor = async () => {
    if (!user || !profile) return;
    setIsLikingAuthor(true);
    try {
      const hasLiked = await profilesService.getUserLikes(profile.id).then(data => data.some(item => item.user_id === user.id));
      if (hasLiked) {
        await profilesService.unlikeAuthor(profile.id, user.id);
        setIsLikingAuthor(false);
        toast({ type: 'info', title: 'Deixou de curtir o perfil' });
      } else {
        await profilesService.likeAuthor(profile.id, user.id);
        setIsLikingAuthor(true);
        toast({ type: 'success', title: 'Curtido o perfil!' });
      }
    } catch (error) {
      console.error('Error liking author:', error);
    } finally {
      setIsLikingAuthor(false);
    }
  };

  const getVideoTypeIcon = (type: string) => {
    switch (type) {
      case 'youtube': return <Heart className="w-6 h-6 text-red-500" />;
      case 'shorts': return <Heart className="w-6 h-6 text-red-500" />;
      case 'live': return <Heart className="w-6 h-6 text-red-500" />;
      case 'vimeo': return <Heart className="w-6 h-6 text-blue-500" />;
      case 'twitch': return <Heart className="w-6 h-6 text-purple-500" />;
      case 'upload': return <Heart className="w-6 h-6 text-green-500" />;
      default: return <Heart className="w-6 h-6 text-gray-500" />;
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
                <button
                  onClick={handleLikeAuthor}
                  className={`px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-700 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors ${isLikingAuthor ? 'opacity-50' : ''}`}
                >
                  <Heart className="w-6 h-6" />
                  {stats.likes.toLocaleString()}
                </button>
              </div>
            </div>

            {/* Stats */}
            {loadingStats && (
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

            {/* Posts Grid */}
            {posts.length > 0 && (
              <div className="mt-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Publicações</h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {posts.map(post => (
                    <motion.div
                      key={post.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: Math.random() * 0.2 }}
                    >
                      <div className="rounded-lg border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 transition-all duration-300">
                        <div className="relative aspect-video rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800">
                          {post.featured_image_url && (
                            <img
                              src={post.featured_image_url}
                              alt={post.title}
                              className="w-full h-full object-cover"
                            />
                          )}
                          {post.video_type && post.video_type !== 'none' && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                              <div className="w-14 h-14 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
                                {getVideoTypeIcon(post.video_type)}
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="p-4">
                          <h3 className="font-semibold text-lg text-gray-900 dark:text-white line-clamp-2">
                            {post.title}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mt-2">
                            {post.description?.slice(0, 120) + '...'}
                          </p>
                          <div className="flex items-center gap-4 mt-4">
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {post.view_count > 0 ? formatDistanceToNow(new Date(post.published_at || post.created_at)) : 'Há pouco'}
                            </span>
                            <span className="ml-2 text-gray-600 dark:text-gray-400">
                              {post.like_count > 0 ? formatDistanceToNow(new Date(), { addSuffix: true }) : 'Há pouco'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
            {posts.length === 0 && !loadingStats && (
              <div className="mt-12 text-center py-12">
                <div className="text-4xl mb-4">📝</div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Nenhuma publicação ainda</h3>
                <p className="text-gray-600 dark:text-gray-400">Este usuário ainda não publicou nada.</p>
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
                {profile?.followers && profile.followers.length > 0 ? (
                  <div className="space-y-3">
                    {profile.followers.slice(0, 10).map((follower, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                          <span className="text-white text-sm font-medium">{follower.display_name?.[0] || follower.username?.[0] || 'U'}</span>
                        </div>
                        <span className="text-gray-600 dark:text-gray-400">{follower.display_name || follower.username}</span>
                      </div>
                    ))}
                    {profile.followers.length > 10 && (
                      <button className="w-full mt-3 text-sm text-primary-600 dark:text-primary-400 hover:underline">
                        Ver todos os {profile.followers.length} seguidores
                      </button>
                    )}
                  </div>
                ) : (
                  <p className="text-gray-500 dark:text-gray-500 text-sm">Nenhum seguidor ainda.</p>
                )}
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Seguindo</h2>
                {profile?.following && profile.following.length > 0 ? (
                  <div className="space-y-3">
                    {profile.following.slice(0, 10).map((following, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                          <span className="text-white text-sm font-medium">{following.display_name?.[0] || following.username?.[0] || 'U'}</span>
                        </div>
                        <span className="text-gray-600 dark:text-gray-400">{following.display_name || following.username}</span>
                      </div>
                    ))}
                    {profile.following.length > 10 && (
                      <button className="w-full mt-3 text-sm text-primary-600 dark:text-primary-400 hover:underline">
                        Ver todos os {profile.following.length} seguindo
                      </button>
                    )}
                  </div>
                ) : (
                  <p className="text-gray-500 dark:text-gray-500 text-sm">Não está seguindo ninguém.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}