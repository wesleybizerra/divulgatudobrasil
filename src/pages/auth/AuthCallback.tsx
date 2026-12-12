import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSupabase } from '../../contexts/SupabaseContext';
import { motion } from 'framer-motion';
import { Loader2, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';

export default function AuthCallback() {
  const { supabase } = useSupabase();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Processando autenticação...');

  useEffect(() => {
    const handleCallback = async () => {
      const code = searchParams.get('code');
      const next = searchParams.get('next') || '/dashboard';
      const type = searchParams.get('type');

      if (!code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code!);
        if (error) {
          setStatus('error');
          setMessage(error.message);
          return;
        }
      }

      if (type === 'recovery') {
        navigate('/reset-password');
        return;
      }

      setStatus('success');
      setMessage('Autenticação realizada com sucesso!');
      setTimeout(() => navigate(next), 1500);
    };

    handleCallback();
  }, [searchParams, supabase, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-8 shadow-xl max-w-md">
          {status === 'loading' && (
            <>
              <div className="mx-auto mb-6 w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-primary-600 dark:text-primary-400 animate-spin" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Processando...</h2>
              <p className="text-gray-600 dark:text-gray-400">{message}</p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="mx-auto mb-6 w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Sucesso!</h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">{message}</p>
              <div className="flex items-center justify-center gap-2 text-primary-600 dark:text-primary-400">
                <span>Redirecionando</span>
                <ArrowRight className="w-5 h-5 animate-bounce" />
              </div>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="mx-auto mb-6 w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Erro</h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">{message}</p>
              <button
                onClick={() => navigate('/login')}
                className="inline-flex items-center justify-center px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
              >
                Tentar novamente
              </button>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}

import { useState } from 'react';