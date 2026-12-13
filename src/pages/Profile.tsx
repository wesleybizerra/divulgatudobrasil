import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSupabase } from '../contexts/SupabaseContext';
import { profilesService, postsService } from '../services/supabase';
import type { Profile as ProfileType, Post } from '../types';
import { Heart, Calendar, Globe, MapPin, UserCircle, Users, Loader2, FileText, ArrowRight, CheckCircle2, Shield, Star, Settings, ExternalLink, Play, Smartphone, Zap, MessageSquare, Plus, ChevronDown, Image } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useToast } from '../components/ui/Toaster';
import { motion, AnimatePresence } from 'framer-motion';
import { CinematicBackground } from '../components/CinematicBackground';

type TabType = 'posts' | 'media' | 'about';

function formatNumber(num: number) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}

function getVideoTypeIcon(type?: string) {
  switch (type) {
    case 'youtube': return <Play className="w-4 h-4" />;
    case 'shorts': return <Smartphone className="w-4 h-4" />;
    case 'live': return <Zap className="w-4 h-4" />;
    default: return <Play className="w-4 h-4" />;
  }
}

function PostCard({ post }: { post: Post }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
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
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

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

function PostSkeleton() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="animate-pulse"
    >
      <article className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl overflow-hidden border border-neutral-200/50 dark:border-neutral-700/50">
        <div className="aspect-video bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700" />
        <div className="p-4 space-y-3">
          <div className="h-5 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-3/4" />
          <div className="h-4 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-1/2" />
          <div className="h-8 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-700 dark:via-neutral-800 dark:to-neutral-700 rounded w-full" />
        </div>
      </article>
    </motion.div>
  );
}

function EmptyState({ icon: Icon, title, description, action }: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="col-span-full text-center py-20 lg:py-28"
    >
      <motion.div
        className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center"
        initial={{ scale: 0.8, rotate: -10 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      >
        <Icon className="w-10 h-10 text-neutral-400 dark:text-neutral-500" aria-hidden="true" />
      </motion.div>
      <motion.h3
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-xl lg:text-2xl font-semibold text-neutral-950 dark:text-neutral-50 mb-3"
      >
        {title}
      </motion.h3>
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-neutral-600 dark:text-neutral-400 mb-6 max-w-md mx-auto"
      >
        {description}
      </motion.p>
      {action && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          {action}
        </motion.div>
      )}
    </motion.div>
  );
}

function StatCard({ label, value, icon, color, index }: { label: string; value: number; icon: React.ReactNode; color: string; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30, delay: index * 0.08 }}
      className="relative group p-5 lg:p-6 bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50
        hover:border-primary-300/50 dark:hover:border-primary-700/50
        hover:shadow-lg hover:shadow-primary-500/10
        transition-all duration-300"
    >
      <motion.div
        className="absolute top-0 left-0 right-0 h-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: `linear-gradient(90deg, ${color})` }}
      />
      <div className="relative z-10 flex items-center justify-between mb-2">
        <span className="text-2xl" style={{ color }}>{icon}</span>
      </div>
      <h3 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-1">{label}</h3>
      <div className="text-3xl lg:text-4xl font-extrabold text-neutral-950 dark:text-neutral-50 tracking-tight bg-gradient-to-r from-neutral-950 to-primary-700 dark:from-neutral-50 dark:to-primary-400 bg-clip-text text-transparent">
        {formatNumber(value)}
      </div>
    </motion.div>
  );
}

function TabButton({ label, icon, isActive, count, onClick, index }: {
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  count: number;
  onClick: () => void;
  index: number;
}) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`relative flex items-center gap-2 px-4 py-3.5 rounded-xl font-semibold text-sm transition-all duration-300 ${
        isActive
          ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-lg shadow-primary-500/25'
          : 'bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm text-neutral-700 dark:text-neutral-300 border border-neutral-200/50 dark:border-neutral-700/50 hover:border-primary-300/50 dark:hover:border-primary-700/50 hover:text-primary-600 dark:hover:text-primary-400'
      }`}
    >
      {icon}
      <span>{label}</span>
      {count > 0 && (
        <span
          className={`px-2 py-0.5 text-xs font-bold rounded-full ${
            isActive
              ? 'bg-white/20 text-white'
              : 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
          }`}
        >
          {formatNumber(count)}
        </span>
      )}
    </motion.button>
  );
}

function ProfileHeader({ profile, isOwnProfile, isFollowing, onFollow, user, stats }: {
  profile: ProfileType;
  isOwnProfile: boolean;
  isFollowing: boolean;
  onFollow: () => void;
  user: any;
  stats: { views: number; likes: number; comments: number; posts: number };
}) {
  const displayName = profile.display_name || profile.username || 'Usuário';
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
      className="relative"
    >
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 via-transparent to-secondary-500/10 rounded-3xl" />
      <div className="absolute inset-0 bg-gradient-to-t from-white dark:from-neutral-950 to-transparent z-10" />

      <div className="relative z-20 p-6 lg:p-8">
        <div className="flex flex-col md:flex-row items-center gap-6 lg:gap-8 mb-8">
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <motion.div
              className="relative w-28 h-28 lg:w-32 lg:h-32 rounded-2xl overflow-hidden shadow-2xl"
              whileHover={{ scale: 1.02 }}
              style={{ boxShadow: `0 20px 40px -15px ${profile.avatar_url ? 'rgba(0,0,0,0.3)' : 'rgba(15,23,42,0.3)'}` }}
            >
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt={displayName} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-primary-500 via-primary-600 to-secondary-600 flex items-center justify-center">
                  <span className="text-white text-4xl lg:text-5xl font-bold">{initial}</span>
                </div>
              )}
            </motion.div>

            {/* Verified badge */}
            {profile.is_verified && (
              <motion.div
                className="absolute -bottom-2 -right-2 w-7 h-7 bg-primary-600 text-white rounded-full flex items-center justify-center shadow-lg border-4 border-white dark:border-neutral-950"
                whileHover={{ scale: 1.2, rotate: 10 }}
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              </motion.div>
            )}

            {/* Status badge */}
            {!isOwnProfile && !profile.is_verified && (
              <motion.div
                className="absolute -bottom-2 -left-2 px-3 py-1 bg-white/90 dark:bg-neutral-800/90 backdrop-blur-sm rounded-full text-xs font-semibold text-neutral-600 dark:text-neutral-400 border border-neutral-200/50 dark:border-neutral-700/50"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                Perfil público
              </motion.div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 text-center md:text-left">
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-3xl lg:text-4xl font-extrabold text-neutral-950 dark:text-neutral-50 tracking-tight bg-gradient-to-r from-neutral-950 via-neutral-800 to-primary-700 dark:from-neutral-50 dark:via-neutral-200 dark:to-primary-400 bg-clip-text text-transparent"
            >
              {displayName}
            </motion.h1>

            {profile.username && (
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="text-lg text-neutral-600 dark:text-neutral-400 mt-1 flex items-center justify-center md:justify-start gap-2"
              >
                <span className="px-2.5 py-0.5 bg-neutral-100 dark:bg-neutral-800 rounded-full text-sm font-medium">@{profile.username}</span>
                {profile.is_verified && (
                  <span className="flex items-center gap-1 px-2.5 py-0.5 bg-primary-100 dark:bg-primary-900/30 rounded-full text-sm font-medium text-primary-700 dark:text-primary-300">
                    <CheckCircle2 className="w-3 h-3 fill-current" aria-hidden="true" />
                    Verificado
                  </span>
                )}
              </motion.p>
            )}

            {/* Actions */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-5"
            >
              {!isOwnProfile && user && (
                <motion.button
                  onClick={onFollow}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                    isFollowing
                      ? 'bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm text-neutral-700 dark:text-neutral-300 border border-neutral-200/50 dark:border-neutral-700/50 hover:border-primary-300/50 dark:hover:border-primary-700/50 hover:text-primary-600 dark:hover:text-primary-400'
                      : 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-lg shadow-primary-500/25 hover:from-primary-700 hover:to-primary-800'
                  }`}
                >
                  {isFollowing ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      Seguindo
                    </>
                  ) : (
                    <>
                      <Users className="w-4 h-4" aria-hidden="true" />
                      Seguir
                    </>
                  )}
                </motion.button>
              )}

              {isOwnProfile && (
                <Link
                  to="/configuracoes"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm text-neutral-700 dark:text-neutral-300 rounded-xl font-semibold border border-neutral-200/50 dark:border-neutral-700/50 hover:border-primary-300/50 dark:hover:border-primary-700/50 hover:text-primary-600 dark:hover:text-primary-400 transition-all duration-300"
                >
                  <Settings className="w-4 h-4" aria-hidden="true" />
                  Configurações
                </Link>
              )}

              {profile.website && (
                <a
                  href={profile.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-3 bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 rounded-xl font-semibold hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-all duration-300"
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  Site
                </a>
              )}
            </motion.div>
          </div>
        </div>

        {/* Bio */}
        {profile.bio && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="mb-8 p-5 lg:p-6 bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50"
          >
            <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed whitespace-pre-wrap">{profile.bio}</p>
          </motion.div>
        )}

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid md:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <StatCard label="Visualizações" value={stats.views} icon={<Globe className="w-6 h-6" />} color="#3B82F6" index={0} />
          <StatCard label="Curtidas" value={stats.likes} icon={<Heart className="w-6 h-6" fill="currentColor" />} color="#EF4444" index={1} />
          <StatCard label="Comentários" value={stats.comments} icon={<MessageSquare className="w-6 h-6" />} color="#06B6D4" index={2} />
          <StatCard label="Publicações" value={stats.posts} icon={<FileText className="w-6 h-6" />} color="#8B5CF6" index={3} />
        </motion.div>
      </div>
    </motion.div>
  );
}

function Sidebar({ profile, stats }: { profile: ProfileType; stats: { views: number; likes: number; comments: number; posts: number } }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="space-y-5"
    >
      {/* About Card */}
      <motion.div
        className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50 p-6"
        whileHover={{ y: -2, boxShadow: '0 20px 40px -15px rgba(15, 23, 42, 0.1)' }}
      >
        <h3 className="flex items-center gap-2 text-lg font-semibold text-neutral-950 dark:text-neutral-50 mb-4">
          <UserCircle className="w-5 h-5 text-primary-600 dark:text-primary-400" aria-hidden="true" />
          Sobre
        </h3>

        <div className="space-y-4">
          {profile.bio ? (
            <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">{profile.bio}</p>
          ) : (
            <p className="text-neutral-500 dark:text-neutral-500 italic">Nenhuma bio adicionada ainda.</p>
          )}

          <div className="pt-4 border-t border-neutral-200/50 dark:border-neutral-700/50 space-y-3">
            <div className="flex items-center gap-3 text-sm text-neutral-600 dark:text-neutral-400">
              <div className="w-8 h-8 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 flex-shrink-0">
                <Calendar className="w-4 h-4" aria-hidden="true" />
              </div>
              <span>Membro desde {profile.created_at ? formatDistanceToNow(new Date(profile.created_at), { addSuffix: true }) : 'recentemente'}</span>
            </div>

            {profile.location && (
              <div className="flex items-center gap-3 text-sm text-neutral-600 dark:text-neutral-400">
                <div className="w-8 h-8 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 flex-shrink-0">
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                </div>
                <span>{profile.location}</span>
              </div>
            )}

            {profile.website && (
              <a
                href={profile.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-sm text-primary-600 dark:text-primary-400 hover:underline group"
              >
                <div className="w-8 h-8 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 flex-shrink-0">
                  <Globe className="w-4 h-4" aria-hidden="true" />
                </div>
                <span className="group-hover:underline">Website</span>
                <ExternalLink className="w-3 h-3 ml-auto" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </motion.div>

      {/* Followers Card */}
      <motion.div
        className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50 p-6"
        whileHover={{ y: -2, boxShadow: '0 20px 40px -15px rgba(15, 23, 42, 0.1)' }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-neutral-950 dark:text-neutral-50">
            <Users className="w-5 h-5 text-primary-600 dark:text-primary-400" aria-hidden="true" />
            Seguidores
          </h3>
          <span className="text-2xl font-extrabold text-primary-600 dark:text-primary-400 bg-gradient-to-r from-primary-600 to-primary-700 bg-clip-text text-transparent">
            {formatNumber(profile.followers_count || 0)}
          </span>
        </div>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          {profile.followers_count === 1 ? '1 seguidor' : `${formatNumber(profile.followers_count || 0)} seguidores`}
        </p>
      </motion.div>

      {/* Following Card */}
      <motion.div
        className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50 p-6"
        whileHover={{ y: -2, boxShadow: '0 20px 40px -15px rgba(15, 23, 42, 0.1)' }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-neutral-950 dark:text-neutral-50">
            <UserCircle className="w-5 h-5 text-secondary-600 dark:text-secondary-400" aria-hidden="true" />
            Seguindo
          </h3>
          <span className="text-2xl font-extrabold text-secondary-600 dark:text-secondary-400 bg-gradient-to-r from-secondary-600 to-secondary-700 bg-clip-text text-transparent">
            {formatNumber(profile.following_count || 0)}
          </span>
        </div>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          {profile.following_count === 1 ? 'Seguindo 1 pessoa' : `Seguindo ${formatNumber(profile.following_count || 0)} pessoas`}
        </p>
      </motion.div>

      {/* Quick Stats Card */}
      <motion.div
        className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50 p-6"
      >
        <h3 className="flex items-center gap-2 text-lg font-semibold text-neutral-950 dark:text-neutral-50 mb-4">
          <Shield className="w-5 h-5 text-accent-600 dark:text-accent-400" aria-hidden="true" />
          Resumo
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-neutral-50 dark:bg-neutral-900/50 rounded-xl">
            <div className="text-2xl font-extrabold text-neutral-950 dark:text-neutral-50">{formatNumber(stats.posts)}</div>
            <div className="text-xs text-neutral-500 dark:text-neutral-400">Posts</div>
          </div>
          <div className="text-center p-3 bg-neutral-50 dark:bg-neutral-900/50 rounded-xl">
            <div className="text-2xl font-extrabold text-neutral-950 dark:text-neutral-50">{formatNumber(stats.likes)}</div>
            <div className="text-xs text-neutral-500 dark:text-neutral-400">Curtidas</div>
          </div>
          <div className="text-center p-3 bg-neutral-50 dark:bg-neutral-900/50 rounded-xl">
            <div className="text-2xl font-extrabold text-neutral-950 dark:text-neutral-50">{formatNumber(stats.comments)}</div>
            <div className="text-xs text-neutral-500 dark:text-neutral-400">Comentários</div>
          </div>
          <div className="text-center p-3 bg-neutral-50 dark:bg-neutral-900/50 rounded-xl">
            <div className="text-2xl font-extrabold text-neutral-950 dark:text-neutral-50">{formatNumber(stats.views)}</div>
            <div className="text-xs text-neutral-500 dark:text-neutral-400">Views</div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Profile() {
  const { username } = useParams<{ username: string }>();
  const { user, loading: authLoading } = useSupabase();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [profile, setProfile] = useState<ProfileType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [stats, setStats] = useState({ views: 0, likes: 0, comments: 0, posts: 0 });
  const [isOwnProfile, setIsOwnProfile] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('posts');
  const [posts, setPosts] = useState<Post[]>([]);
  const [postsPage, setPostsPage] = useState(1);
  const [hasMorePosts, setHasMorePosts] = useState(true);
  const [postsLoading, setPostsLoading] = useState(false);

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
        await loadPosts(data.id, true);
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
      await loadPosts(data.id, true);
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
    }
  };

  const loadPosts = async (profileId: string, reset = false) => {
    setPostsLoading(true);
    try {
      const currentPage = reset ? 1 : postsPage;
      const { data, error: postsError } = await postsService.getUserPosts(profileId, currentPage, 12);
      if (postsError) {
        console.error('Error loading posts:', postsError);
      } else if (data) {
        if (reset) {
          setPosts(data.data);
        } else {
          setPosts(prev => [...prev, ...data.data]);
        }
        setHasMorePosts(data.has_more);
        setPostsPage(currentPage + 1);
      }
    } catch (error) {
      console.error('Error loading posts:', error);
    } finally {
      setPostsLoading(false);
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

  // Load more posts when tab changes or for infinite scroll
  useEffect(() => {
    if (profile && activeTab === 'posts') {
      setPostsPage(1);
      setHasMorePosts(true);
      loadPosts(profile.id, true);
    }
  }, [activeTab, profile]);

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen relative">
        <CinematicBackground intensity="subtle" />
        <div className="relative z-10 max-w-4xl mx-auto p-4 lg:p-8">
          <div className="text-center py-20">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center"
            >
              <Loader2 className="w-10 h-10 text-primary-600 dark:text-primary-400 animate-spin" aria-hidden="true" />
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-3xl font-extrabold text-neutral-950 dark:text-neutral-50 mb-3 bg-gradient-to-r from-neutral-950 to-primary-700 dark:from-neutral-50 dark:to-primary-400 bg-clip-text text-transparent"
            >
              Carregando perfil...
            </motion.h1>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen relative flex items-center justify-center">
        <CinematicBackground intensity="subtle" />
        <div className="relative z-10 max-w-md mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-red-50 dark:bg-red-900/30 flex items-center justify-center"
          >
            <UserCircle className="w-10 h-10 text-red-500" aria-hidden="true" />
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl lg:text-2xl font-semibold text-neutral-950 dark:text-neutral-50 mb-3"
          >
            Perfil não encontrado
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-neutral-600 dark:text-neutral-400 mb-6"
          >
            {error}
          </motion.p>
          <motion.button
            onClick={() => navigate('/')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-all duration-300 shadow-lg shadow-primary-500/25"
          >
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
            Voltar ao início
          </motion.button>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen relative flex items-center justify-center">
        <CinematicBackground intensity="subtle" />
        <div className="relative z-10 text-center">
          <Loader2 className="w-10 h-10 mx-auto text-primary-600 dark:text-primary-400 animate-spin" aria-hidden="true" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      <CinematicBackground intensity="subtle" />

      <div className="relative z-10 max-w-6xl mx-auto p-4 lg:p-8">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col lg:flex-row gap-8 lg:gap-12"
        >
          {/* Main Content */}
          <div className="lg:w-2/3 flex-1">
            <ProfileHeader
              profile={profile}
              isOwnProfile={isOwnProfile}
              isFollowing={isFollowing}
              onFollow={handleFollow}
              user={user}
              stats={stats}
            />

            {/* Tabs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mb-8"
            >
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Abas do perfil">
                <TabButton
                  label="Publicações"
                  icon={<FileText className="w-4 h-4" aria-hidden="true" />}
                  isActive={activeTab === 'posts'}
                  count={stats.posts}
                  onClick={() => setActiveTab('posts')}
                  index={0}
                />
                <TabButton
                  label="Mídia"
                  icon={<Image className="w-4 h-4" aria-hidden="true" />}
                  isActive={activeTab === 'media'}
                  count={0}
                  onClick={() => setActiveTab('media')}
                  index={1}
                />
                <TabButton
                  label="Sobre"
                  icon={<UserCircle className="w-4 h-4" aria-hidden="true" />}
                  isActive={activeTab === 'about'}
                  count={0}
                  onClick={() => setActiveTab('about')}
                  index={2}
                />
              </div>
            </motion.div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
              {activeTab === 'posts' && (
                <motion.div
                  key="posts"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  {postsLoading && posts.length === 0 ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {[1, 2, 3, 4, 5, 6].map(i => (
                        <PostSkeleton key={i} />
                      ))}
                    </div>
                  ) : posts.length === 0 ? (
                    <EmptyState
                      icon={FileText}
                      title="Nenhuma publicação ainda"
                      description={isOwnProfile ? 'Comece a compartilhar seu trabalho criando sua primeira publicação!' : `${profile.display_name || profile.username} ainda não publicou nada.`}
                      action={isOwnProfile && (
                        <motion.button
                          onClick={() => navigate('/divulgar')}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="inline-flex items-center gap-2 px-8 py-3.5 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-all duration-300 shadow-lg shadow-primary-500/25"
                        >
                          <Plus className="w-5 h-5" aria-hidden="true" />
                          Criar primeira publicação
                        </motion.button>
                      )}
                    />
                  ) : (
                    <>
                      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {posts.map((post) => (
                          <PostCard key={post.id} post={post} />
                        ))}
                      </div>

                      {hasMorePosts && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="text-center py-8"
                        >
                          {postsLoading ? (
                            <div className="inline-flex items-center gap-2 text-neutral-500 dark:text-neutral-400">
                              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                              Carregando mais...
                            </div>
                          ) : (
                            <motion.button
                              onClick={() => loadPosts(profile.id, false)}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              className="inline-flex items-center gap-2 px-8 py-3.5 bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm text-neutral-700 dark:text-neutral-300 rounded-xl font-semibold border border-neutral-200/50 dark:border-neutral-700/50 hover:border-primary-300/50 dark:hover:border-primary-700/50 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-700 dark:hover:text-primary-300 transition-all duration-300"
                            >
                              <ChevronDown className="w-5 h-5" aria-hidden="true" />
                              Carregar mais publicações
                            </motion.button>
                          )}
                        </motion.div>
                      )}
                    </>
                  )}
                </motion.div>
              )}

              {activeTab === 'media' && (
                <motion.div
                  key="media"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <EmptyState
                    icon={Image}
                    title="Nenhuma mídia ainda"
                    description={isOwnProfile ? 'Suas imagens e vídeos aparecerão aqui automaticamente quando você publicar.' : 'Este usuário não tem mídia pública.'}
                  />
                </motion.div>
              )}

              {activeTab === 'about' && (
                <motion.div
                  key="about"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <motion.div
                    className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm rounded-2xl border border-neutral-200/50 dark:border-neutral-700/50 p-6 lg:p-8"
                  >
                    <h3 className="flex items-center gap-2 text-xl font-semibold text-neutral-950 dark:text-neutral-50 mb-6">
                      <UserCircle className="w-5 h-5 text-primary-600 dark:text-primary-400" aria-hidden="true" />
                      Sobre {profile.display_name || profile.username}
                    </h3>

                    <div className="space-y-6">
                      {profile.bio ? (
                        <div>
                          <h4 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-2 uppercase tracking-wider">Bio</h4>
                          <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed whitespace-pre-wrap">{profile.bio}</p>
                        </div>
                      ) : (
                        <div className="text-center py-12">
                          <UserCircle className="w-16 h-16 mx-auto mb-4 text-neutral-300 dark:text-neutral-600" aria-hidden="true" />
                          <p className="text-neutral-500 dark:text-neutral-500">Nenhuma bio adicionada ainda.</p>
                        </div>
                      )}

                      <div className="pt-6 border-t border-neutral-200/50 dark:border-neutral-700/50">
                        <h4 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-4 uppercase tracking-wider">Informações</h4>
                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="flex items-center gap-3 p-4 bg-neutral-50 dark:bg-neutral-900/50 rounded-xl">
                            <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 flex-shrink-0">
                              <Calendar className="w-5 h-5" aria-hidden="true" />
                            </div>
                            <div>
                              <div className="text-xs text-neutral-500 dark:text-neutral-400">Membro desde</div>
                              <div className="text-sm font-medium text-neutral-950 dark:text-neutral-50">
                                {profile.created_at ? formatDistanceToNow(new Date(profile.created_at), { addSuffix: true }) : 'recentemente'}
                              </div>
                            </div>
                          </div>

                          {profile.location && (
                            <div className="flex items-center gap-3 p-4 bg-neutral-50 dark:bg-neutral-900/50 rounded-xl">
                              <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 flex-shrink-0">
                                <MapPin className="w-5 h-5" aria-hidden="true" />
                              </div>
                              <div>
                                <div className="text-xs text-neutral-500 dark:text-neutral-400">Localização</div>
                                <div className="text-sm font-medium text-neutral-950 dark:text-neutral-50">{profile.location}</div>
                              </div>
                            </div>
                          )}

                          {profile.website && (
                            <a
                              href={profile.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-3 p-4 bg-neutral-50 dark:bg-neutral-900/50 rounded-xl group hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                            >
                              <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 flex-shrink-0">
                                <Globe className="w-5 h-5" aria-hidden="true" />
                              </div>
                              <div>
                                <div className="text-xs text-neutral-500 dark:text-neutral-400">Website</div>
                                <div className="text-sm font-medium text-primary-600 dark:text-primary-400 group-hover:underline">{profile.website}</div>
                              </div>
                              <ExternalLink className="w-4 h-4 ml-auto text-neutral-400 group-hover:text-primary-600 dark:group-hover:text-primary-400" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sidebar */}
          <div className="lg:w-1/3 flex-1">
            <Sidebar profile={profile} stats={stats} />
          </div>
        </motion.div>
      </div>
    </div>
  );
}