import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, ArrowRight, Play, Heart, MessageSquare, Share2, Users,
  Star, TrendingUp, Globe, Zap, Shield, Award, LayoutGrid,
  Youtube, Instagram, Tiktok, Facebook, Twitch, Music, Gamepad2,
  BookOpen, Briefcase, Package, Calendar, Camera, Palette,
  MapPin, Smartphone, Globe as GlobeIcon, MoreHorizontal,
  ChevronRight, Loader2, ExternalLink,
  Film, Clapperboard, Cpu, GraduationCap, Smile, Trophy, Newspaper, Rocket, BarChart, Wrench, Shirt, Sparkles, Utensils, PenTool
} from 'lucide-react';
import { postsService, categoriesService } from '../services/supabase';
import { Category, Post } from '../types';

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  youtube: Youtube,
  'redes-sociais': Instagram,
  entretenimento: Film,
  'filmes-series': Clapperboard,
  games: Gamepad2,
  tecnologia: Cpu,
  educacao: GraduationCap,
  musica: Music,
  humor: Smile,
  esportes: Trophy,
  noticias: Newspaper,
  negocios: Briefcase,
  empreendedorismo: Rocket,
  'marketing-digital': BarChart,
  produtos: Package,
  servicos: Wrench,
  moda: Shirt,
  beleza: Sparkles,
  alimentacao: Utensils,
  turismo: MapPin,
  arte: Palette,
  fotografia: Camera,
  design: PenTool,
  ebooks: BookOpen,
  cursos: BookOpen,
  eventos: Calendar,
  empregos: Briefcase,
  aplicativos: Smartphone,
  sites: GlobeIcon,
  outros: MoreHorizontal,
};

const featuredCategories = [
  { slug: 'youtube', label: 'YouTube', color: '#FF0000' },
  { slug: 'redes-sociais', label: 'Redes Sociais', color: '#8B5CF6' },
  { slug: 'entretenimento', label: 'Entretenimento', color: '#EC4899' },
  { slug: 'games', label: 'Games', color: '#10B981' },
  { slug: 'tecnologia', label: 'Tecnologia', color: '#3B82F6' },
  { slug: 'musica', label: 'Música', color: '#F43F5E' },
  { slug: 'educacao', label: 'Educação', color: '#06B6D4' },
  { slug: 'humor', label: 'Humor', color: '#F59E0B' },
];

function CategoryCard({ category, color }: { category: string; label: string; color: string }) {
  const Icon = categoryIcons[category] || MoreHorizontal;
  return (
    <Link
      to={`/categoria/${category}`}
      className="group flex flex-col items-center p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 transition-all duration-300 hover:shadow-lg hover:shadow-primary-500/10"
    >
      <div className="w-14 h-14 rounded-xl flex items-center justify-center mb-3 transition-all duration-300 group-hover:scale-110" style={{ backgroundColor: `${color}20` }}>
        <Icon className="w-7 h-7" style={{ color }} />
      </div>
      <span className="text-sm font-medium text-gray-900 dark:text-white text-center">{label}</span>
    </Link>
  );
}

function PostCard({ post }: { post: Post }) {
  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const getVideoTypeIcon = (type?: string) => {
    switch (type) {
      case 'youtube': return <Play className="w-4 h-4" />;
      case 'shorts': return <Smartphone className="w-4 h-4" />;
      case 'live': return <Zap className="w-4 h-4" />;
      default: return <Play className="w-4 h-4" />;
    }
  };

  return (
    <article className="group bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 hover:shadow-xl hover:border-primary-300 dark:hover:border-primary-700 transition-all duration-300">
      <Link to={`/divulgacao/${post.slug}/${post.id}`} className="block">
        {post.featured_image_url && (
          <div className="relative aspect-video overflow-hidden bg-gray-100 dark:bg-gray-700">
            <img
              src={post.featured_image_url}
              alt={post.featured_image_alt || post.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
            {post.video_type && post.video_type !== 'none' && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/50 transition-colors">
                <div className="w-14 h-14 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                  {getVideoTypeIcon(post.video_type)}
                </div>
              </div>
            )}
            {post.is_sponsored && (
              <div className="absolute top-2 left-2 px-2 py-1 bg-amber-500 text-white text-xs font-medium rounded-full">
                Patrocinado
              </div>
            )}
            {post.is_featured && (
              <div className="absolute top-2 right-2 px-2 py-1 bg-yellow-500 text-white text-xs font-medium rounded-full flex items-center gap-1">
                <Star className="w-3 h-3" fill="currentColor" />
                Destaque
              </div>
            )}
          </div>
        )}

        <div className="p-4">
          {post.category && (
            <div className="flex items-center gap-1 mb-2">
              <span
                className="px-2 py-0.5 text-xs font-medium rounded-full text-white"
                style={{ backgroundColor: post.category.color }}
              >
                {post.category.name}
              </span>
            </div>
          )}

          <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2 mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
            {post.title}
          </h3>

          {post.description && (
            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-3">
              {post.description}
            </p>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                <span className="text-white text-xs font-medium">
                  {post.author?.display_name?.[0] || post.author?.username?.[0] || 'U'}
                </span>
              </div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {post.author?.display_name || post.author?.username}
              </span>
              {post.author?.is_verified && (
                <svg className="w-4 h-4 text-primary-500" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
              )}
            </div>

            <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
              {post.view_count > 0 && (
                <span className="flex items-center gap-1">
                  <Globe className="w-4 h-4" />
                  {formatNumber(post.view_count)}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Heart className="w-4 h-4" />
                {formatNumber(post.like_count)}
              </span>
              <span className="flex items-center gap-1">
                <MessageSquare className="w-4 h-4" />
                {formatNumber(post.comment_count)}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}

function SectionHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h2>
        {subtitle && <p className="text-gray-600 dark:text-gray-400 mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function StatsCounter({ value, label, icon }: { value: number | string; label: string; icon: React.ReactNode }) {
  return (
    <div className="text-center p-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-center gap-2 mb-3 text-primary-600 dark:text-primary-400">
        {icon}
      </div>
      <div className="text-3xl font-bold text-gray-900 dark:text-white">{value}</div>
      <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">{label}</div>
    </div>
  );
}

export default function Home() {
  const [featuredPosts, setFeaturedPosts] = useState<Post[]>([]);
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);
  const [popularPosts, setPopularPosts] = useState<Post[]>([]);
  const [videoPosts, setVideoPosts] = useState<Post[]>([]);
  const [featuredCreators, setFeaturedCreators] = useState<Post['author'][]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [stats, setStats] = useState({ users: 0, posts: 0, views: 0, likes: 0 });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [featured, recent, popular, videos, cats] = await Promise.all([
          postsService.getFeatured(6),
          postsService.getFeed({ filter: 'recent' }, 1, 8),
          postsService.getFeed({ filter: 'popular' }, 1, 8),
          postsService.getFeed({ filter: 'videos' }, 1, 8),
          categoriesService.getAll(),
        ]);

        if (featured.data) setFeaturedPosts(featured.data);
        if (recent.data) setRecentPosts(recent.data.data);
        if (popular.data) setPopularPosts(popular.data.data);
        if (videos.data) setVideoPosts(videos.data.data);
        if (cats.data) setCategories(cats.data.slice(0, 20));

        // Mock stats for now
        setStats({ users: 1250, posts: 3420, views: 156000, likes: 45800 });
      } catch (error) {
        console.error('Error loading home data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-50 via-white to-primary-100 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 py-20 lg:py-32">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-500/10 rounded-full blur-3xl animate-float" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-primary-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary-500/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-sm font-medium mb-6">
                <Zap className="w-4 h-4" />
                <span>Plataforma gratuita para divulgar seu trabalho</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white leading-tight mb-6">
                DIVULGUE SEU TRABALHO
                <br />
                <span className="text-primary-600 dark:text-primary-400">PARA O MUNDO!</span>
              </h1>

              <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto leading-relaxed">
                Compartilhe seus vídeos, redes sociais, produtos, serviços e projetos.
                Conquiste novas oportunidades e alcance mais pessoas gratuitamente.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  to="/divulgar"
                  className="group w-full sm:w-auto px-8 py-4 bg-primary-600 text-white rounded-full font-semibold text-lg hover:bg-primary-700 transition-all duration-200 shadow-lg shadow-primary-500/25 flex items-center justify-center gap-2"
                >
                  <Zap className="w-5 h-5 group-hover:animate-bounce" />
                  COMEÇAR A DIVULGAR GRÁTIS
                </Link>
                <Link
                  to="/feed"
                  className="w-full sm:w-auto px-8 py-4 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full font-semibold text-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <LayoutGrid className="w-5 h-5" />
                  Explorar Publicações
                </Link>
              </div>
            </motion.div>

            {/* Search Bar */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-12 max-w-3xl mx-auto"
            >
              <form onSubmit={handleSearch} className="relative">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="search"
                    placeholder="Pesquise publicações, canais, produtos, serviços..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-12 py-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700 rounded-full text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all shadow-xl"
                  />
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-3">
                  Experimente: "canal de jogos", "curso de programação", "loja de roupas"
                </p>
              </form>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto"
            >
              <StatsCounter value={stats.users.toLocaleString()} label="Usuários" icon={<Users className="w-6 h-6" />} />
              <StatsCounter value={stats.posts.toLocaleString()} label="Publicações" icon={<Globe className="w-6 h-6" />} />
              <StatsCounter value={stats.views.toLocaleString()} label="Visualizações" icon={<Globe className="w-6 h-6" />} />
              <StatsCounter value={stats.likes.toLocaleString()} label="Curtidas" icon={<Heart className="w-6 h-6" fill="currentColor" />} />
            </motion.div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 lg:py-28 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Como funciona
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              Em poucos passos, seu trabalho estará visível para milhares de pessoas
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Crie sua conta', description: 'Cadastre-se gratuitamente com e-mail ou Google. Complete seu perfil com foto, bio e links das suas redes sociais.', icon: <Users className="w-8 h-8" /> },
              { step: '02', title: 'Publique seu trabalho', description: 'Use nosso editor completo para criar publicações ricas com textos, imagens, vídeos, links do YouTube, redes sociais e muito mais.', icon: <LayoutGrid className="w-8 h-8" /> },
              { step: '03', title: 'Alcance o mundo', description: 'Sua publicação aparece no feed, nas buscas e nas categorias. Ganhe visualizações, curtidas, comentários e novos seguidores.', icon: <TrendingUp className="w-8 h-8" /> },
            ].map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center p-6 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 transition-colors"
              >
                <div className="flex items-center justify-center gap-2 mb-4">
                  <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">{item.step}</span>
                  <div className="w-16 h-16 rounded-2xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400">
                    {item.icon}
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{item.title}</h3>
                <p className="text-gray-600 dark:text-gray-400">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Posts */}
      {featuredPosts.length > 0 && (
        <section className="py-20 lg:py-28 bg-gray-50 dark:bg-gray-950">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              title="Em Destaque"
              subtitle="Publicações selecionadas pela nossa equipe"
              action={
                <Link to="/feed?filter=featured" className="text-primary-600 dark:text-primary-400 font-medium hover:underline flex items-center gap-1">
                  Ver todos <ChevronRight className="w-4 h-4" />
                </Link>
              }
            />

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredPosts.map((post, index) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                >
                  <PostCard post={post} />
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Categories */}
      <section className="py-20 lg:py-28 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="Categorias Populares"
            subtitle="Encontre o que procura navegando pelas categorias"
            action={
              <Link to="/categorias" className="text-primary-600 dark:text-primary-400 font-medium hover:underline flex items-center gap-1">
                Ver todas <ChevronRight className="w-4 h-4" />
              </Link>
            }
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            {featuredCategories.map((cat) => (
              <CategoryCard key={cat.slug} category={cat.slug} label={cat.label} color={cat.color} />
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              to="/categorias"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-full font-medium hover:bg-primary-700 transition-colors"
            >
              Ver todas as {categories.length} categorias
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Recent Posts */}
      <section className="py-20 lg:py-28 bg-gray-50 dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="Publicações Recentes"
            subtitle="O que há de novo na plataforma"
            action={
              <Link to="/feed" className="text-primary-600 dark:text-primary-400 font-medium hover:underline flex items-center gap-1">
                Ver feed completo <ChevronRight className="w-4 h-4" />
              </Link>
            }
          />

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentPosts.map((post, index) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
              >
                <PostCard post={post} />
              </motion.div>
            ))}
            {recentPosts.length === 0 && loading && (
              <div className="col-span-full grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 animate-pulse">
                    <div className="aspect-video bg-gray-200 dark:bg-gray-700" />
                    <div className="p-4 space-y-3">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                      <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-full" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Video Posts */}
      {videoPosts.length > 0 && (
        <section className="py-20 lg:py-28 bg-white dark:bg-gray-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              title="Vídeos em Alta"
              subtitle="Shorts, lives e vídeos do YouTube mais assistidos"
              action={
                <Link to="/feed?filter=videos" className="text-primary-600 dark:text-primary-400 font-medium hover:underline flex items-center gap-1">
                  Ver todos <ChevronRight className="w-4 h-4" />
                </Link>
              }
            />

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {videoPosts.map((post, index) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                >
                  <PostCard post={post} />
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Popular Posts */}
      <section className="py-20 lg:py-28 bg-gray-50 dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="Mais Populares"
            subtitle="Publicações com mais engajamento esta semana"
            action={
              <Link to="/feed?filter=popular" className="text-primary-600 dark:text-primary-400 font-medium hover:underline flex items-center gap-1">
                Ver ranking <ChevronRight className="w-4 h-4" />
              </Link>
            }
          />

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {popularPosts.map((post, index) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
              >
                <PostCard post={post} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Creators */}
      <section className="py-20 lg:py-28 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="Criadores em Destaque"
            subtitle="Conheça os principais criadores da plataforma"
            action={
              <Link to="/criadores" className="text-primary-600 dark:text-primary-400 font-medium hover:underline flex items-center gap-1">
                Ver todos <ChevronRight className="w-4 h-4" />
              </Link>
            }
          />

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredCreators.length > 0 ? (
              featuredCreators.map((creator, index) => (
                <motion.div
                  key={creator.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  className="group p-6 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 transition-colors"
                >
                  <Link to={`/perfil/${creator.username}`} className="block">
                    <div className="relative w-24 h-24 mx-auto mb-4">
                      <div className="w-full h-full rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-3xl font-bold">
                        {creator.display_name?.[0] || creator.username?.[0] || 'U'}
                      </div>
                      {creator.is_verified && (
                        <div className="absolute bottom-0 right-0 w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center border-2 border-white dark:border-gray-900">
                          <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                          </svg>
                        </div>
                      )}
                    </div>
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white text-center group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                      {creator.display_name || creator.username}
                    </h4>
                    {creator.bio && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 text-center mt-1 line-clamp-2">
                        {creator.bio}
                      </p>
                    )}
                  </Link>
                </motion.div>
              ))
            ) : (
              [1, 2, 3, 4].map((i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                  className="p-6 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 animate-pulse"
                >
                  <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gray-200 dark:bg-gray-700" />
                  <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mx-auto mb-2" />
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mx-auto" />
                </motion.div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 lg:py-28 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 text-white text-sm font-medium mb-6 backdrop-blur-sm">
              <Award className="w-4 h-4" />
              <span>Totalmente gratuito • Sem taxas ocultas • Para sempre</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">
              Pronto para divulgar seu trabalho?
            </h2>

            <p className="text-lg text-primary-100 mb-8 max-w-2xl mx-auto">
              Junte-se a milhares de criadores, empreendedores e profissionais que já estão
              alcançando novas audiências com o DivulgaTudo Brasil.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/divulgar"
                className="group px-8 py-4 bg-white text-primary-700 rounded-full font-semibold text-lg hover:bg-primary-50 transition-all duration-200 shadow-xl flex items-center justify-center gap-2"
              >
                <Zap className="w-5 h-5 group-hover:animate-bounce" />
                COMEÇAR AGORA - GRÁTIS
              </Link>
              <Link
                to="/feed"
                className="px-8 py-4 bg-white/10 text-white rounded-full font-semibold text-lg border border-white/20 hover:bg-white/20 transition-all duration-200 backdrop-blur-sm flex items-center justify-center gap-2"
              >
                <LayoutGrid className="w-5 h-5" />
                Explorar a plataforma
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 lg:py-28 bg-gray-50 dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Tudo que você precisa para crescer
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              Recursos poderosos para tornar sua divulgação profissional e eficaz
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: <Youtube className="w-6 h-6" />, title: 'Player YouTube Automático', description: 'Cole o link e o vídeo aparece incorporado. Suporte a Shorts, Lives e vídeos normais com controles oficiais.' },
              { icon: <Instagram className="w-6 h-6" />, title: 'Redes Sociais Integradas', description: 'Links para Instagram, TikTok, Facebook, Twitch, WhatsApp e mais. Cards profissionais quando embed não disponível.' },
              { icon: <Image className="w-6 h-6" />, title: 'Upload de Mídia', description: 'Imagens JPG, PNG, WebP, GIF e vídeos MP4/WebM. Compressão automática, thumbnails e galeria responsiva.' },
              { icon: <Heart className="w-6 h-6" />, title: 'Engajamento Real', description: 'Curtidas, comentários, respostas, compartilhamentos, favoritos e seguidores. Contadores baseados em dados reais.' },
              { icon: <Search className="w-6 h-6" />, title: 'Busca Inteligente', description: 'Pesquisa full-text no PostgreSQL com filtros por categoria, autor, tags, localização e sugestões automáticas.' },
              { icon: <Shield className="w-6 h-6" />, title: 'Segurança e Moderação', description: 'RLS no banco, validação server-side, rate limiting, denúncias, bloqueio de usuários e LGPD compliance.' },
              { icon: <BarChart className="w-6 h-6" />, title: 'Analytics no Dashboard', description: 'Visualizações, cliques nos links, crescimento de seguidores, desempenho por publicação e gráficos de tendência.' },
              { icon: <Globe className="w-6 h-6" />, title: 'SEO Otimizado', description: 'Meta tags dinâmicas, Open Graph, Twitter Cards, sitemap XML, URLs canônicas e Schema.org para Google.' },
              { icon: <Smartphone className="w-6 h-6" />, title: 'Totalmente Responsivo', description: 'Funciona perfeitamente em mobile, tablet e desktop. Modo escuro, acessibilidade e animações otimizadas.' },
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="p-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-lg transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{feature.title}</h3>
                <p className="text-gray-600 dark:text-gray-400">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

