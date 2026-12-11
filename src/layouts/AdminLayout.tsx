import { Outlet } from 'react-router-dom';
import { useSupabase } from '../contexts/SupabaseContext';
import { Header } from './Header';
import { Footer } from './Footer';
import { useEffect, useState } from 'react';

export function AdminLayout() {
  const { user, supabase } = useSupabase();
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAdmin = async () => {
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('is_admin')
          .eq('id', user.id)
          .single();

        if (profile?.is_admin) {
          setLoading(false);
        }
      }
    };
    checkAdmin();
  }, [user, supabase]);

  return (
    <div className="bg-gray-50 dark:bg-gray-950">
      <Header />
      <div className="flex flex-col md:flex-row">
        <aside
          className={`w-full md:w-64 bg-gray-50 dark:bg-gray-950 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 ease-in-out ${
            isSidebarOpen ? 'w-full md:w-64' : 'w-16'
          }`}
          onClick={() => setSidebarOpen(!isSidebarOpen)}
        >
          <div className="p-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className="flex items-center space-x-2">
                    <div className="flex items-center space-x-2">
                      <svg className="w-8 h-8 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                      </svg>
                      <h2 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        <span className="text-xs font-bold">DBB</span>
                      </h2>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <nav className="mt-4">
            <div className="px-4 py-2 mb-2 rounded-md border-b border-gray-200 dark:border-gray-700">
              <a href="/admin" className="block py-2 px-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors">
                Dashboard
              </a>
              <a href="/users" className="block py-2 px-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors">
                Usuários
              </a>
              <a href="/posts" className="block py-2 px-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors">
                Publicações
              </a>
              <a href="/categories" className="block py-2 px-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors">
                Categorias
              </a>
              <a href="/reports" className="block py-2 px-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors">
                Relatórios
              </a>
              <a href="/settings" className="block py-2 px-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors">
                Configurações
              </a>
            </div>
          </nav>
          <div className="px-4 py-2 mt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              className="w-full text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
              onClick={() => setSidebarOpen(true)}
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 8l-5.29 5.29L12 16.71 8 7.41 5.71 10.29 8 21m-11-11l5.29 5.29L12 7.71 7.41 4.71 10.29 3.71 16 11m-1.41 12.32L7 19.59A2 2 0 0012 16.59V19" />
              </svg>
              Fechar
            </button>
          </div>
        </aside>

        <main className="flex-1 p-4">
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  );
}