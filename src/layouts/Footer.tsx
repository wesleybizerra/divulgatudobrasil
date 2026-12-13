import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Youtube, Github, Mail, Globe, Shield, Heart, Sparkles, Zap, Award } from 'lucide-react';
import { motion } from 'framer-motion';

export function Footer() {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    plataforma: [
      { label: 'Feed', href: '/feed' },
      { label: 'Explorar', href: '/search' },
      { label: 'Categorias', href: '/categorias' },
      { label: 'Criadores', href: '/criadores' },
      { label: 'Estatísticas', href: '/estatisticas' },
    ],
    empresa: [
      { label: 'Sobre nós', href: '/sobre' },
      { label: 'Carreiras', href: '/carreiras' },
      { label: 'Imprensa', href: '/imprensa' },
      { label: 'Blog', href: '/blog' },
      { label: 'Parcerias', href: '/parcerias' },
    ],
    suporte: [
      { label: 'Central de ajuda', href: '/ajuda' },
      { label: 'Contato', href: '/contato' },
      { label: 'Denúncias', href: '/denuncias' },
      { label: 'Status do sistema', href: '/status' },
      { label: 'Feedback', href: '/feedback' },
    ],
    legal: [
      { label: 'Termos de uso', href: '/termos' },
      { label: 'Política de privacidade', href: '/privacidade' },
      { label: 'Regras da comunidade', href: '/regras' },
      { label: 'Direitos autorais', href: '/direitos-autorais' },
      { label: 'LGPD', href: '/lgpd' },
    ],
  };

  const socialLinks = [
    { icon: Facebook, href: 'https://facebook.com/divulgatudobrasil', label: 'Facebook' },
    { icon: Twitter, href: 'https://twitter.com/divulgatudobr', label: 'Twitter (X)' },
    { icon: Instagram, href: 'https://instagram.com/divulgatudobrasil', label: 'Instagram' },
    { icon: Youtube, href: 'https://youtube.com/@divulgatudobrasil', label: 'YouTube' },
    { icon: Github, href: 'https://github.com/divulgatudobrasil', label: 'GitHub' },
    { icon: Mail, href: 'mailto:contato@divulgatudobrasil.com.br', label: 'E-mail' },
  ];

  const features = [
    { icon: Shield, label: 'Seguro', desc: 'Proteção total' },
    { icon: Globe, label: 'Brasil', desc: 'Feito para você' },
    { icon: Heart, label: 'Com carinho', desc: 'Criado no Brasil' },
    { icon: Sparkles, label: 'Inovador', desc: 'Sempre evoluindo' },
    { icon: Zap, label: 'Rápido', desc: 'Performance top' },
    { icon: Award, label: 'Premium', desc: 'Qualidade máxima' },
  ];

  return (
    <footer
      className="relative bg-neutral-50 dark:bg-neutral-950 border-t border-neutral-200/50 dark:border-neutral-800/50"
      role="contentinfo"
    >
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/10 dark:from-neutral-950/20 to-transparent pointer-events-none" aria-hidden="true" />

      <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        {/* Main Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-8 lg:gap-12 mb-16">
          {/* Brand Column */}
          <div className="col-span-2 lg:col-span-2">
            <Link
              to="/"
              className="flex items-center gap-3 mb-6 group"
              aria-label="DivulgaTudo Brasil - Página inicial"
            >
              <motion.div
                className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-600 via-primary-700 to-secondary-600 flex items-center justify-center shadow-lg group-hover:shadow-xl group-hover:shadow-primary-500/30 transition-all duration-300"
                whileHover={{ scale: 1.05, rotate: 3 }}
              >
                <span className="text-white font-extrabold text-xl tracking-tight">DBB</span>
              </motion.div>
              <span className="font-extrabold text-2xl lg:text-3xl bg-gradient-to-r from-neutral-950 via-neutral-800 to-primary-700 dark:from-neutral-50 dark:via-neutral-200 dark:to-primary-400 bg-clip-text text-transparent">
                DivulgaTudo Brasil
              </span>
            </Link>
            <p className="text-neutral-600 dark:text-neutral-400 text-base lg:text-lg mb-8 max-w-xs lg:max-w-sm leading-relaxed">
              Seu trabalho merece ser visto pelo mundo. A plataforma gratuita para divulgar seus projetos, produtos, serviços e conteúdos.
            </p>

            {/* Social Links */}
            <div className="flex flex-wrap gap-3">
              {socialLinks.map((social, index) => (
                <motion.a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group w-11 h-11 rounded-xl bg-neutral-100 dark:bg-neutral-800/50 flex items-center justify-center text-neutral-500 dark:text-neutral-400
                    hover:bg-primary-100 dark:hover:bg-primary-900/30 hover:text-primary-600 dark:hover:text-primary-400
                    hover:shadow-lg hover:shadow-primary-500/20
                    transition-all duration-300
                    border border-neutral-200/50 dark:border-neutral-700/50"
                  aria-label={social.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.05 }}
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <social.icon className="w-5 h-5" aria-hidden="true" />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Navigation Columns */}
          {Object.entries(footerLinks).map(([category, links], catIndex) => (
            <motion.div
              key={category}
              className="space-y-3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + catIndex * 0.08 }}
            >
              <h3 className="font-semibold text-neutral-950 dark:text-neutral-50 uppercase tracking-wider text-sm mb-4 flex items-center gap-2">
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </h3>
              <ul className="space-y-2.5" role="list">
                {links.map((link, linkIndex) => (
                  <motion.li
                    key={link.label}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + catIndex * 0.08 + linkIndex * 0.03 }}
                  >
                    <Link
                      to={link.href}
                      className="text-sm text-neutral-600 dark:text-neutral-400
                        hover:text-primary-600 dark:hover:text-primary-400
                        transition-all duration-200
                        group inline-flex items-center gap-1"
                    >
                      {link.label}
                      <motion.span
                        className="w-0 h-0.5 bg-primary-500 group-hover:w-full transition-all duration-300"
                        initial={false}
                        animate={{ width: '100%' }}
                        whileHover={{ width: '100%' }}
                      />
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Features Bar */}
        <motion.div
          className="mb-12 p-6 lg:p-8 rounded-3xl bg-gradient-to-r from-primary-50 via-secondary-50 to-accent-50 dark:from-primary-900/20 dark:via-secondary-900/20 dark:to-accent-900/20 border border-primary-100/50 dark:border-primary-900/30"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
        >
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 lg:gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.label}
                className="flex items-center gap-3 text-center md:text-left group"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + index * 0.05 }}
                whileHover={{ scale: 1.02 }}
              >
                <motion.div
                  className="w-11 h-11 mx-auto md:mx-0 rounded-xl bg-white dark:bg-neutral-900 flex items-center justify-center shadow-lg group-hover:shadow-xl group-hover:shadow-primary-500/20 transition-all duration-300"
                  whileHover={{ scale: 1.1, rotate: 5 }}
                >
                  <feature.icon className="w-5 h-5 text-primary-600 dark:text-primary-400" aria-hidden="true" />
                </motion.div>
                <div className="flex-1">
                  <p className="font-semibold text-neutral-950 dark:text-neutral-50 text-sm">{feature.label}</p>
                  <p className="text-neutral-600 dark:text-neutral-400 text-xs mt-0.5">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-neutral-200/50 dark:border-neutral-800/50">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 md:gap-6">
            {/* Copyright */}
            <p className="text-sm text-neutral-500 dark:text-neutral-400 text-center md:text-left">
              © {currentYear} DivulgaTudo Brasil. Todos os direitos reservados.
            </p>

            {/* Badges */}
            <div className="flex flex-wrap items-center justify-center md:justify-end gap-3">
              <motion.span
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-primary-700 dark:text-primary-300 bg-primary-50 dark:bg-primary-900/30 border border-primary-100/50 dark:border-primary-900/30"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.7 }}
                whileHover={{ scale: 1.05 }}
              >
                <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Seguro</span>
              </motion.span>

              <motion.span
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-neutral-700 dark:text-neutral-300 bg-neutral-100 dark:bg-neutral-800 border border-neutral-200/50 dark:border-neutral-700/50"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.75 }}
                whileHover={{ scale: 1.05 }}
              >
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Brasil</span>
              </motion.span>

              <motion.span
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 border border-red-100/50 dark:border-red-900/30"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 }}
                whileHover={{ scale: 1.05 }}
              >
                <Heart className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Feito com carinho</span>
              </motion.span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;