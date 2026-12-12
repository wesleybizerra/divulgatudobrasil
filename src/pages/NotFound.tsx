import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Search, ArrowLeft, Globe } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-md"
      >
        <div className="mb-8">
          <span className="text-9xl font-bold text-primary-600 dark:text-primary-400">404</span>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Página não encontrada</h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-sm mx-auto">
          A página que você procura não existe ou foi movida. Verifique o endereço ou navegue pelas opções abaixo.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/"
            className="flex items-center justify-center gap-2 px-8 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
          >
            <Home className="w-5 h-5" />
            Início
          </Link>
          <Link
            to="/feed"
            className="flex items-center justify-center gap-2 px-8 py-3 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <Search className="w-5 h-5" />
            Explorar
          </Link>
        </div>
        <div className="mt-12 p-6 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Links úteis</h3>
          <div className="grid sm:grid-cols-2 gap-3 text-left">
            <Link to="/feed" className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
              <Globe className="w-4 h-4" />
              Feed de publicações
            </Link>
            <Link to="/categories" className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
              <Globe className="w-4 h-4" />
              Categorias
            </Link>
            <Link to="/search" className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
              <Search className="w-4 h-4" />
              Buscar conteúdo
            </Link>
            <Link to="/login" className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
              <ArrowLeft className="w-4 h-4" />
              Fazer login
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}