import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  Play,
  Heart,
  MessageSquare,
  Users,
  Star,
  TrendingUp,
  Globe,
  Zap,
  Shield,
  LayoutGrid,
  Youtube,
  Instagram,
  Image,
  Music,
  Gamepad2,
  ChevronRight,
  Film,
  Cpu,
  GraduationCap,
  Smile,
  BarChart,
  Target,
  Share2,
  Lightbulb,
  ArrowRight,
  CheckCircle2,
  X,
  Award,
  Smartphone,
  Sparkles as SparklesIcon,
} from 'lucide-react';
import { postsService, categoriesService } from '../services/supabase';
import type { Category, Post } from '../types';
import { CinematicBackground } from '../components/CinematicBackground';

const featuredCategories = [
  { slug: 'youtube', label: 'YouTube', color: '#FF0000', icon: Youtube },
  { slug: 'redes-sociais', label: 'Redes Sociais', color: '#8B5CF6', icon: Instagram },
  { slug: 'entretenimento', label: 'Entretenimento', color: '#EC4899', icon: Film },
  { slug: 'games', label: 'Games', color: '#10B981', icon: Gamepad2 },
  { slug: 'tecnologia', label: 'Tecnologia', color: '#3B82F6', icon: Cpu },
  { slug: 'musica', label: 'Música', color: '#F43F5E', icon: Music },
  { slug: 'educacao', label: 'Educação', color: '#06B6D4', icon: GraduationCap },
  { slug: 'humor', label: 'Humor', color: '#F59E0B', icon: Smile },
];

const steps = [
  {
    step: '01',
    title: 'Crie sua conta',
    description: 'Cadastre-se gratuitamente com e-mail ou Google. Complete seu perfil com foto, bio e links das suas redes sociais.',
    icon: Users,
    color: 'from-primary-500 to-primary-600',
  },
  {
    step: '02',
    title: 'Publique seu trabalho',
    description: 'Use nosso editor completo para criar publicações ricas com textos, imagens, vídeos, links do YouTube, redes sociais e muito mais.',
    icon: LayoutGrid,
    color: 'from-secondary-500 to-secondary-600',
  },
  {
    step: '03',
    title: 'Alcance o mundo',
    description: 'Sua publicação aparece no feed, nas buscas e nas categorias. Ganhe visualizações, curtidas, comentários e novos seguidores.',
    icon: TrendingUp,
    color: 'from-accent-500 to-accent-600',
  },
];

const features = [
  {
    icon: Youtube,
    title: 'Player YouTube Automático',
    description: 'Cole o link e o vídeo aparece incorporado. Suporte a Shorts, Lives e vídeos normais com controles oficiais.',
    color: 'from-red-500 to-red-600',
  },
  {
    icon: Instagram,
    title: 'Redes Sociais Integradas',
    description: 'Links para Instagram, TikTok, Facebook, Twitch, WhatsApp e mais. Cards profissionais quando embed não disponível.',
    color: 'from-pink-500 via-purple-500 to-blue-500',
  },
  {
    icon: Image,
    title: 'Upload de Mídia Avançado',
    description: 'Imagens JPG, PNG, WebP, GIF e vídeos MP4/WebM. Compressão automática, thumbnails e galeria responsiva.',
    color: 'from-primary-500 to-secondary-500',
  },
  {
    icon: Heart,
    title: 'Engajamento Real',
    description: 'Curtidas, comentários, respostas, compartilhamentos, favoritos e seguidores. Contadores baseados em dados reais.',
    color: 'from-rose-500 to-rose-600',
  },
  {
    icon: Search,
    title: 'Busca Inteligente',
    description: 'Pesquisa full-text no PostgreSQL com filtros por categoria, autor, tags, localização e sugestões automáticas.',
    color: 'from-accent-500 to-accent-600',
  },
  {
    icon: Shield,
    title: 'Segurança e Moderação',
    description: 'RLS no banco, validação server-side, rate limiting, denúncias, bloqueio de usuários e LGPD compliance.',
    color: 'from-green-500 to-green-600',
  },
  {
    icon: BarChart,
    title: 'Analytics no Dashboard',
    description: 'Visualizações, cliques nos links, crescimento de seguidores, desempenho por publicação e gráficos de tendência.',
    color: 'from-amber-500 to-amber-600',
  },
  {
    icon: Globe,
    title: 'SEO Otimizado',
    description: 'Meta tags dinâmicas, Open Graph, Twitter Cards, sitemap XML, URLs canônicas e Schema.org para Google.',
    color: 'from-indigo-500 to-indigo-600',
  },
  {
    icon: Smartphone,
    title: 'Totalmente Responsivo',
    description: 'Funciona perfeitamente em mobile, tablet e desktop. Modo escuro, acessibilidade e animações otimizadas.',
    color: 'from-violet-500 to-violet-600',
  },
];

function CategoryCard({ category, label, color, icon: Icon }: { category: string; label: string; color: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <Link
      to={`/categoria/${category}`}
      className="group flex flex-col items-center p-4 lg:p-6 rounded-2xl bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm border border-neutral-200/50 dark:border-neutral-700/50
        hover:border-primary-300/50 dark:hover:border-primary-700/50
        hover:shadow-xl hover:shadow-primary-500/10
        transition-all duration-500 ease-out
        relative overflow-hidden"
    >
      <motion.div
        className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{ background: `linear-gradient(135deg, ${color}15, ${color}05)` }}
      />
      <div className="relative z-10 w-14 h-14 lg:w-16 lg:h-16 rounded-xl flex items-center justify-center mb-4 transition-all duration-500 group-hover:scale-110" style={{ backgroundColor: `${color}20` }}>
        <span style={{ color }} className="flex items-center justify-center w-full h-full">
          <Icon className="w-7 h-7 lg:w-8 lg:h-8" aria-hidden="true" />
        </span>
      </div>
      <span className="relative z-10 text-sm lg:text-base font-semibold text-neutral-950 dark:text-neutral-50 text-center leading-tight">{label}</span>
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
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
      className="group relative"
      whileHover={{ y: -8, boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.25)' }}
    >
      <Link
        to={`/divulgacao/${post.slug}/${post.id}`}
        className="block group relative bg-white dark:bg-neutral-900 rounded-2xl overflow-hidden border border-neutral-200/50 dark:border-neutral-700/50
          hover:border-primary-300/50 dark:hover:border-primary-700/50
          transition-all duration-500 ease-out
          shadow-sm hover:shadow-2xl"
      >
        {post.featured_image_url && (
          <div className="relative aspect-video overflow-hidden bg-neutral-100 dark:bg-neutral-800">
            <img
              src={post.featured_image_url}
              alt={post.featured_image_alt || post.title}
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-out"
              loading="lazy"
            />
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            {/* Video Play Button */}
            {post.video_type && post.video_type !== 'none' && (
              <motion.div
                className="absolute inset-0 flex items-center justify-center"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              >
                <div className="w-16 h-16 rounded-full bg-white/95 backdrop-blur-sm flex items-center justify-center shadow-2xl">
                  {getVideoTypeIcon(post.video_type)}
                </div>
              </motion.div>
            )}

            {/* Badges */}
            <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
              {post.is_sponsored && (
                <motion.span
                  className="px-2.5 py-1 bg-amber-500/90 text-white text-xs font-semibold rounded-full backdrop-blur-sm"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  Patrocinado
                </motion.span>
              )}
              {post.is_featured && (
                <motion.div
                  className="flex items-center gap-1 px-2.5 py-1 bg-yellow-500/90 text-white text-xs font-semibold rounded-full backdrop-blur-sm"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                >
                  <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                  Destaque
                </motion.div>
              )}
            </div>

            {/* Category Badge */}
            {post.category && (
              <motion.div
                className="absolute bottom-3 left-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <span
                  className="px-2.5 py-1 text-xs font-semibold rounded-full text-white backdrop-blur-sm"
                  style={{ backgroundColor: post.category.color }}
                >
                  {post.category.name}
                </span>
              </motion.div>
            )}
          </div>
        )}

        <div className="p-4 lg:p-5">
          {post.category && !post.featured_image_url && (
            <motion.div
              className="mb-3 inline-block"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <span
                className="px-2.5 py-1 text-xs font-semibold rounded-full text-white"
                style={{ backgroundColor: post.category.color }}
              >
                {post.category.name}
              </span>
            </motion.div>
          )}

          <h3 className="font-semibold text-neutral-950 dark:text-neutral-50 line-clamp-2 mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors duration-300">
            {post.title}
          </h3>

          {post.description && (
            <p className="text-sm text-neutral-600 dark:text-neutral-400 line-clamp-2 mb-3 leading-relaxed">
              {post.description}
            </p>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-neutral-200/50 dark:border-neutral-700/50">
            <div className="flex items-center gap-2">
              <Link
                to={`/perfil/${post.author?.username}`}
                className="block group"
                aria-label={`Ver perfil de ${post.author?.display_name || post.author?.username}`}
              >
                <motion.div
                  className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 via-primary-600 to-secondary-600 flex items-center justify-center shadow-md group-hover:shadow-lg group-hover:shadow-primary-500/30 transition-all duration-300"
                  whileHover={{ scale: 1.05 }}
                >
                  <span className="text-white text-sm font-semibold">
                    {post.author?.display_name?.[0] || post.author?.username?.[0] || 'U'}
                  </span>
                </motion.div>
              </Link>
              <Link
                to={`/perfil/${post.author?.username}`}
                className="text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors line-clamp-1 max-w-[150px]"
              >
                {post.author?.display_name || post.author?.username}
              </Link>
              {post.author?.is_verified && (
                <svg className="w-4 h-4 text-primary-500 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-label="Usuário verificado">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </svg>
              )}
            </div>

            <div className="flex items-center gap-3 lg:gap-4 text-sm text-neutral-500 dark:text-neutral-400">
              {post.view_count > 0 && (
                <span className="flex items-center gap-1.5 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                  <Globe className="w-4 h-4" aria-hidden="true" />
                  {formatNumber(post.view_count)}
                </span>
              )}
              <span className="flex items-center gap-1.5 group-hover:text-rose-500 transition-colors">
                <Heart className="w-4 h-4" aria-hidden="true" />
                {formatNumber(post.like_count)}
              </span>
              <span className="flex items-center gap-1.5 group-hover:text-accent-500 transition-colors">
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
                {formatNumber(post.comment_count)}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

function SectionHeader({ title, subtitle, action, icon }: { title: string; subtitle?: string; action?: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mb-10 lg:mb-12"
    >
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          {icon && (
            <motion.div
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 mb-3"
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30, delay: 0.1 }}
            >
              {icon}
            </motion.div>
          )}
          <h2 className="text-3xl lg:text-4xl font-extrabold text-neutral-950 dark:text-neutral-50 tracking-tight bg-gradient-to-r from-neutral-950 via-neutral-800 to-primary-700 dark:from-neutral-50 dark:via-neutral-200 dark:to-primary-400 bg-clip-text text-transparent">
            {title}
          </h2>
          {subtitle && (
            <p className="text-lg text-neutral-600 dark:text-neutral-400 mt-2 max-w-xl">{subtitle}</p>
          )}
        </div>
        {action && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            {action}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

function StatsCounter({ value, label, icon, color = 'primary' }: { value: number | string; label: string; icon: React.ReactNode; color?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      className="text-center p-5 lg:p-6 bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50 hover:border-primary-300/50 dark:hover:border-primary-700/50 hover:shadow-lg hover:shadow-primary-500/10 transition-all duration-300"
    >
      <motion.div
        className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-3"
        style={{ backgroundColor: `var(--color-${color}-100)` }}
        whileHover={{ scale: 1.1, rotate: 3 }}
      >
        {icon}
      </motion.div>
      <div className="text-3xl lg:text-4xl font-extrabold text-neutral-950 dark:text-neutral-50 tracking-tight bg-gradient-to-r from-neutral-950 to-primary-700 dark:from-neutral-50 dark:to-primary-400 bg-clip-text text-transparent">
        {value}
      </div>
      <div className="text-sm font-medium text-neutral-600 dark:text-neutral-400 mt-1">{label}</div>
    </motion.div>
  );
}

function FeatureCard({ feature, index }: { feature: typeof features[0]; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      className="group relative p-6 lg:p-8 bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50
        hover:border-primary-300/50 dark:hover:border-primary-700/50
        hover:shadow-xl hover:shadow-primary-500/10
        hover:translate-y-[-4px]
        transition-all duration-500 ease-out
        overflow-hidden"
    >
      {/* Gradient accent line */}
      <motion.div
        className="absolute top-0 left-0 right-0 h-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: `linear-gradient(90deg, ${feature.color})` }}
      />

      <motion.div
        className="relative z-10 w-12 h-12 rounded-xl flex items-center justify-center mb-4"
        style={{ background: `linear-gradient(135deg, ${feature.color}20, ${feature.color}10)` }}
        whileHover={{ scale: 1.1, rotate: 3 }}
      >
        <feature.icon className="w-6 h-6" style={{ background: `linear-gradient(135deg, ${feature.color})`, backgroundClip: 'text', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }} aria-hidden="true" />
      </motion.div>
      <h3 className="text-lg lg:text-xl font-semibold text-neutral-950 dark:text-neutral-50 mb-2">{feature.title}</h3>
      <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">{feature.description}</p>
    </motion.div>
  );
}

function BenefitItem({ icon: Icon, title, description, index }: { icon: React.ComponentType<{ className?: string }>; title: string; description: string; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.3 + index * 0.08 }}
      className="flex items-start gap-4"
    >
      <motion.div
        className="flex-shrink-0 w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400"
        whileHover={{ scale: 1.1, rotate: 5 }}
      >
        <Icon className="w-5 h-5" aria-hidden="true" />
      </motion.div>
      <div>
        <h4 className="font-semibold text-neutral-950 dark:text-neutral-50 mb-1">{title}</h4>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">{description}</p>
      </div>
    </motion.div>
  );
}

export default function Home() {
  const [featuredPosts, setFeaturedPosts] = useState<Post[]>([]);
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);
  const [popularPosts, setPopularPosts] = useState<Post[]>([]);
  const [videoPosts, setVideoPosts] = useState<Post[]>([]);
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

        // Mock stats for now - will be replaced with real stats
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
    <div className="min-h-screen relative">
      {/* Cinematic Background */}
      <CinematicBackground intensity="normal" />

      {/* Hero Section */}
      <section className="relative z-10 min-h-[90vh] lg:min-h-[100vh] flex items-center justify-center pt-16 lg:pt-20 pb-20 lg:pb-28 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto w-full">
          <div className="text-center max-w-5xl mx-auto">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm border border-neutral-200/50 dark:border-neutral-700/50 text-primary-700 dark:text-primary-300 text-sm font-semibold mb-8 shadow-lg shadow-primary-500/10"
            >
              <motion.span
                className="w-2 h-2 bg-primary-500 rounded-full"
                animate={{ scale: [1, 1.3, 1], opacity: [1, 0.5, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
              <span>Plataforma 100% gratuita para criadores e empreendedores</span>
              <CheckCircle2 className="w-4 h-4 text-green-500" aria-hidden="true" />
            </motion.div>

            {/* Main Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.34, 1.56, 0.64, 1] }}
              className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-neutral-950 dark:text-neutral-50 leading-[1.05] tracking-tight mb-8"
            >
              DIVULGUE SEU TRABALHO
              <br />
              <span className="relative inline-block">
                <span className="relative z-10 bg-gradient-to-r from-primary-600 via-secondary-600 to-accent-500 bg-clip-text text-transparent">
                  PARA O MUNDO INTEIRO
                </span>
                <motion.span
                  className="absolute -bottom-2 left-0 right-0 h-4 bg-gradient-to-r from-primary-500/30 to-accent-500/30 -z-10 rounded-full"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.8, delay: 0.3, ease: [0.34, 1.56, 0.64, 1] }}
                />
              </span>
            </motion.h1>

            {/* Subheadline */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg sm:text-xl lg:text-2xl text-neutral-600 dark:text-neutral-400 mb-10 max-w-3xl mx-auto leading-relaxed font-medium"
            >
              Compartilhe seus vídeos, redes sociais, produtos, serviços e projetos.
              <br />
              <span className="text-neutral-950 dark:text-neutral-50 font-semibold">Conquiste novas oportunidades e alcance mais pessoas — totalmente grátis.</span>
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12"
            >
              <Link
                to="/divulgar"
                className="group w-full sm:w-auto px-10 py-4.5 bg-gradient-to-r from-primary-600 via-primary-700 to-secondary-600 text-white rounded-2xl font-semibold text-lg hover:from-primary-700 hover:via-primary-800 hover:to-secondary-700 transition-all duration-300 shadow-xl shadow-primary-500/30 flex items-center justify-center gap-3
                  hover:shadow-2xl hover:shadow-primary-500/40 hover:-translate-y-1 active:translate-y-0 active:scale-[0.98]"
              >
                <Zap className="w-5 h-5 group-hover:animate-bounce" aria-hidden="true" />
                <span>COMEÇAR A DIVULGAR GRÁTIS</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
              </Link>
              <Link
                to="/feed"
                className="w-full sm:w-auto px-10 py-4.5 bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm text-neutral-950 dark:text-neutral-50 rounded-2xl font-semibold text-lg border border-neutral-200/50 dark:border-neutral-700/50 hover:bg-white dark:hover:bg-neutral-900 hover:border-primary-300/50 dark:hover:border-primary-700/50 transition-all duration-300 shadow-lg flex items-center justify-center gap-3 hover:shadow-xl"
              >
                <LayoutGrid className="w-5 h-5" aria-hidden="true" />
                <span>Explorar Publicações</span>
              </Link>
            </motion.div>

            {/* Search Bar */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="max-w-3xl mx-auto"
            >
              <form onSubmit={handleSearch} className="relative">
                <div className="relative group">
                  <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400 group-focus-within:text-primary-500 transition-colors" aria-hidden="true" />
                  <input
                    type="search"
                    placeholder="Pesquise publicações, canais, produtos, serviços, criadores..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-14 pr-14 py-5 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border border-neutral-200/50 dark:border-neutral-700/50
                      focus:outline-none focus:ring-4 focus:ring-primary-500/20 focus:border-transparent
                      text-neutral-950 dark:text-neutral-50 placeholder-neutral-500 text-base lg:text-lg
                      rounded-2xl shadow-2xl transition-all duration-300
                      group-hover:border-primary-300/50 dark:group-hover:border-primary-700/50"
                    aria-label="Pesquisar no DivulgaTudo Brasil"
                    autoComplete="off"
                    spellCheck={false}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-5 top-1/2 -translate-y-1/2 p-2 rounded-xl text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all duration-200"
                      aria-label="Limpar busca"
                    >
                      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }}>
                        <X className="w-5 h-5" />
                      </motion.span>
                    </button>
                  )}
                </div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 text-center mt-4 flex flex-wrap justify-center gap-2">
                  <span>Sugestões:</span>
                  {['canal de jogos', 'curso de programação', 'loja de roupas', 'música independente'].map((suggestion, i) => (
                    <span key={i} className="text-primary-600 dark:text-primary-400 hover:underline cursor-default">{suggestion}</span>
                  ))}
                </p>
              </form>
            </motion.div>

            {/* Stats Bar */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="mt-16 lg:mt-20 grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6"
            >
              <StatsCounter value={stats.users.toLocaleString('pt-BR')} label="Criadores ativos" icon={<Users className="w-6 h-6" />} color="primary" />
              <StatsCounter value={stats.posts.toLocaleString('pt-BR')} label="Publicações" icon={<Globe className="w-6 h-6" />} color="secondary" />
              <StatsCounter value={stats.views.toLocaleString('pt-BR')} label="Visualizações" icon={<Globe className="w-6 h-6" />} color="accent" />
              <StatsCounter value={stats.likes.toLocaleString('pt-BR')} label="Engajamentos" icon={<Heart className="w-6 h-6" fill="currentColor" />} color="rose" />
            </motion.div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-neutral-500 dark:text-neutral-400"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          aria-hidden="true"
        >
          <span className="text-xs font-medium uppercase tracking-wider">Explore mais</span>
          <motion.div className="w-6 h-10 border-2 border-current rounded-full flex justify-center pt-2">
            <motion.div className="w-1.5 h-1.5 bg-current rounded-full" animate={{ y: [0, 6, 0] }} transition={{ duration: 1.5, repeat: Infinity }} />
          </motion.div>
        </motion.div>
      </section>

      {/* How It Works */}
      <section className="relative z-10 py-20 lg:py-28 bg-white/50 dark:bg-neutral-950/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="Como funciona"
            subtitle="Em poucos passos, seu trabalho estará visível para milhares de pessoas"
            icon={<Target className="w-6 h-6" />}
          />

          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            {steps.map((step, index) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="relative group p-8 bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-3xl border border-neutral-200/50 dark:border-neutral-700/50
                  hover:border-primary-300/50 dark:hover:border-primary-700/50
                  hover:shadow-2xl hover:shadow-primary-500/10
                  hover:translate-y-[-8px]
                  transition-all duration-500 ease-out
                  overflow-hidden"
              >
                {/* Gradient border animation */}
                <motion.div
                  className="absolute inset-0 rounded-3xl p-[1px] -z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: `linear-gradient(135deg, ${step.color})` }}
                >
                  <div className="rounded-[inherit] bg-white dark:bg-neutral-900 h-full" />
                </motion.div>

                <div className="relative z-10">
                  <div className="flex items-center justify-center gap-3 mb-6">
                    <motion.span
                      className="text-3xl font-extrabold"
                      style={{ background: `linear-gradient(135deg, ${step.color})`, backgroundClip: 'text', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
                    >
                      {step.step}
                    </motion.span>
                    <motion.div
                      className="w-16 h-16 rounded-2xl flex items-center justify-center"
                      style={{ background: `linear-gradient(135deg, ${step.color}20, ${step.color}10)` }}
                      whileHover={{ scale: 1.1, rotate: 5 }}
                    >
                      <step.icon className="w-8 h-8" style={{ background: `linear-gradient(135deg, ${step.color})`, backgroundClip: 'text', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }} aria-hidden="true" />
                    </motion.div>
                  </div>
                  <h3 className="text-xl lg:text-2xl font-semibold text-neutral-950 dark:text-neutral-50 mb-3">{step.title}</h3>
                  <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">{step.description}</p>
                </div>

                {/* Connecting line (only for first two) */}
                {index < 2 && (
                  <motion.div
                    className="hidden md:block absolute top-8 -right-6 w-12 h-0.5"
                    style={{ background: `linear-gradient(90deg, ${step.color})` }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                  />
                )}
              </motion.div>
            ))}
          </div>

          {/* Benefits List */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-16 lg:mt-20 grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
          >
            {[
              { icon: Share2, title: 'Compartilhamento instantâneo', description: 'Links otimizados para redes sociais com preview automático' },
              { icon: Lightbulb, title: 'Descoberta orgânica', description: 'SEO avançado e algoritmo de recomendação para novos públicos' },
              { icon: Award, title: 'Destaque semanal', description: 'Melhores publicações ganham visibilidade extra na home' },
              { icon: SparklesIcon, title: 'Personalização total', description: 'Perfil customizado, links, cores e seções organizadas' },
              { icon: CheckCircle2, title: 'Verificação de identidade', description: 'Badge de verificado para criadores autênticos' },
              { icon: Target, title: 'Público segmentado', description: 'Categorias e tags para atingir exatamente quem interessa' },
            ].map((benefit, index) => (
              <BenefitItem key={benefit.title} {...benefit} index={index} />
            ))}
          </motion.div>
        </div>
      </section>

      {/* Featured Posts */}
      {featuredPosts.length > 0 && (
        <section className="relative z-10 py-20 lg:py-28 bg-neutral-50/50 dark:bg-neutral-950/50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              title="Em Destaque"
              subtitle="Publicações selecionadas pela nossa equipe editorial"
              icon={<Star className="w-6 h-6" />}
              action={
                <Link
                  to="/feed?filter=featured"
                  className="hidden sm:inline-flex items-center gap-1.5 text-primary-600 dark:text-primary-400 font-semibold hover:text-primary-700 dark:hover:text-primary-300 transition-colors group"
                >
                  Ver todos
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              }
            />

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mt-10 text-center sm:hidden"
            >
              <Link
                to="/feed?filter=featured"
                className="inline-flex items-center gap-1.5 text-primary-600 dark:text-primary-400 font-semibold hover:text-primary-700 dark:hover:text-primary-300 transition-colors group"
              >
                Ver todos
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>
          </div>
        </section>
      )}

      {/* Categories */}
      <section className="relative z-10 py-20 lg:py-28 bg-white/50 dark:bg-neutral-950/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="Categorias Populares"
            subtitle="Encontre o que procura navegando pelas categorias mais acessadas"
            icon={<LayoutGrid className="w-6 h-6" />}
            action={
              <Link
                to="/categorias"
                className="hidden sm:inline-flex items-center gap-1.5 px-5 py-2.5 bg-primary-600 text-white rounded-full font-semibold hover:bg-primary-700 transition-all duration-300 shadow-lg shadow-primary-500/25 group"
              >
                Ver todas as {categories.length} categorias
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            }
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            {featuredCategories.map((cat) => (
              <CategoryCard key={cat.slug} category={cat.slug} label={cat.label} color={cat.color} icon={cat.icon} />
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-10 lg:mt-12 text-center"
          >
            <Link
              to="/categorias"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-primary-600 text-white rounded-full font-semibold hover:bg-primary-700 transition-all duration-300 shadow-lg shadow-primary-500/25 group"
            >
              Ver todas as {categories.length} categorias
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Recent Posts */}
      <section className="relative z-10 py-20 lg:py-28 bg-neutral-50/50 dark:bg-neutral-950/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="Publicações Recentes"
            subtitle="O que há de novo na plataforma — atualizado em tempo real"
            icon={<SparklesIcon className="w-6 h-6" />}
            action={
              <Link
                to="/feed"
                className="hidden sm:inline-flex items-center gap-1.5 text-primary-600 dark:text-primary-400 font-semibold hover:text-primary-700 dark:hover:text-primary-300 transition-colors group"
              >
                Ver feed completo
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            }
          />

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
            {recentPosts.length === 0 && loading && (
              <div className="col-span-full grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl overflow-hidden border border-neutral-200/50 dark:border-neutral-700/50 animate-pulse"
                  >
                    <div className="aspect-video bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700" />
                    <div className="p-4 space-y-3">
                      <div className="h-4 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-3/4" />
                      <div className="h-4 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-1/2" />
                      <div className="h-8 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-full" />
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Video Posts */}
      {videoPosts.length > 0 && (
        <section className="relative z-10 py-20 lg:py-28 bg-white/50 dark:bg-neutral-950/50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              title="Vídeos em Alta"
              subtitle="Shorts, lives e vídeos do YouTube mais assistidos esta semana"
              icon={<Play className="w-6 h-6" />}
              action={
                <Link
                  to="/feed?filter=videos"
                  className="hidden sm:inline-flex items-center gap-1.5 text-primary-600 dark:text-primary-400 font-semibold hover:text-primary-700 dark:hover:text-primary-300 transition-colors group"
                >
                  Ver todos
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              }
            />
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {videoPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Popular Posts */}
      <section className="relative z-10 py-20 lg:py-28 bg-neutral-50/50 dark:bg-neutral-950/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="Mais Populares"
            subtitle="Publicações com mais engajamento nos últimos 7 dias"
            icon={<TrendingUp className="w-6 h-6" />}
            action={
              <Link
                to="/feed?filter=popular"
                className="hidden sm:inline-flex items-center gap-1.5 text-primary-600 dark:text-primary-400 font-semibold hover:text-primary-700 dark:hover:text-primary-300 transition-colors group"
              >
                Ver ranking
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            }
          />

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {popularPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 py-20 lg:py-28 bg-white/50 dark:bg-neutral-950/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="Tudo que você precisa para crescer"
            subtitle="Recursos poderosos para tornar sua divulgação profissional e eficaz"
            icon={<Award className="w-6 h-6" />}
          />

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <FeatureCard key={feature.title} feature={feature} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 py-20 lg:py-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900" />
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-float" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/20 text-white text-sm font-semibold mb-8 backdrop-blur-sm border border-white/10"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
            >
              <Award className="w-4 h-4" aria-hidden="true" />
              <span>Totalmente gratuito • Sem taxas ocultas • Para sempre</span>
              <CheckCircle2 className="w-4 h-4 text-green-400" aria-hidden="true" />
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white mb-6 tracking-tight"
            >
              Pronto para divulgar seu trabalho?
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-lg sm:text-xl text-primary-100 mb-10 max-w-3xl mx-auto leading-relaxed"
            >
              Junte-se a milhares de criadores, empreendedores e profissionais que já estão
              alcançando novas audiências com o DivulgaTudo Brasil.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link
                to="/divulgar"
                className="group w-full sm:w-auto px-10 py-4.5 bg-white text-primary-700 rounded-2xl font-semibold text-lg hover:bg-primary-50 transition-all duration-300 shadow-xl flex items-center justify-center gap-3 hover:shadow-2xl hover:-translate-y-1 active:translate-y-0 active:scale-[0.98]"
              >
                <Zap className="w-5 h-5 group-hover:animate-bounce" aria-hidden="true" />
                <span>COMEÇAR AGORA - GRÁTIS</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
              </Link>
              <Link
                to="/feed"
                className="w-full sm:w-auto px-10 py-4.5 bg-white/10 text-white rounded-2xl font-semibold text-lg border border-white/20 hover:bg-white/20 transition-all duration-300 backdrop-blur-sm flex items-center justify-center gap-3"
              >
                <LayoutGrid className="w-5 h-5" aria-hidden="true" />
                <span>Explorar a plataforma</span>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}