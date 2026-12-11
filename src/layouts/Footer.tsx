import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Youtube, Github, Mail, Globe, Shield, FileText, Users, Heart, Star } from 'lucide-react';

export function Footer() {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    plataforma: [
      { label: 'Como funciona', href: '/como-funciona' },
      { label: 'Categorias', href: '/categorias' },
      { label: 'Criadores em destaque', href: '/criadores' },
      { label: 'Estatísticas', href: '/estatisticas' },
      { label: 'API', href: '/api' },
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
    { icon: Twitter, href: 'https://twitter.com/divulgatudobr', label: 'Twitter' },
    { icon: Instagram, href: 'https://instagram.com/divulgatudobrasil', label: 'Instagram' },
    { icon: Youtube, href: 'https://youtube.com/@divulgatudobrasil', label: 'YouTube' },
    { icon: Github, href: 'https://github.com/divulgatudobrasil', label: 'GitHub' },
    { icon: Mail, href: 'mailto:contato@divulgatudobrasil.com.br', label: 'E-mail' },
  ];

  return (
    <footer className="bg-gray-50 dark:bg-gray-950 border-t border-gray-200 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8">
          <div className="col-span-2">
            <Link to="/" className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                <span className="text-white font-bold text-lg">DBB</span>
              </div>
              <span className="text-xl font-bold text-gray-900 dark:text-white">DivulgaTudo Brasil</span>
            </Link>
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-6 max-w-xs">
              Seu trabalho merece ser visto pelo mundo. A plataforma gratuita para divulgar seus projetos, produtos, serviços e conteúdos.
            </p>
            <div className="flex space-x-4">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-500 hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-400 transition-colors"
                  aria-label={social.label}
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">Plataforma</h3>
            <ul className="space-y-2">
              {footerLinks.plataforma.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">Empresa</h3>
            <ul className="space-y-2">
              {footerLinks.empresa.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">Suporte</h3>
            <ul className="space-y-2">
              {footerLinks.suporte.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">Legal</h3>
            <ul className="space-y-2">
              {footerLinks.legal.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-800">
          <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              © {currentYear} DivulgaTudo Brasil. Todos os direitos reservados.
            </p>

            <div className="flex items-center space-x-6 text-sm text-gray-500 dark:text-gray-400">
              <span className="flex items-center space-x-1">
                <Shield className="w-4 h-4" />
                <span>Seguro</span>
              </span>
              <span className="flex items-center space-x-1">
                <Globe className="w-4 h-4" />
                <span>Brasil</span>
              </span>
              <span className="flex items-center space-x-1">
                <Heart className="w-4 h-4 text-red-500" />
                <span>Feito com carinho</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}