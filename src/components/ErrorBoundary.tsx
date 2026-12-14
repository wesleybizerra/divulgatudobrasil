import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { motion } from 'framer-motion';
interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): Partial<State> {
    return {
      hasError: true,
      error,
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      error,
      errorInfo,
    });

    // Log error details to console during development
    if (import.meta.env.DEV) {
      console.group('🔴 ErrorBoundary caught an error');
      console.error('Error:', error);
      console.error('Component Stack:', errorInfo.componentStack);
      console.groupEnd();
    }
  }

  private handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  private handleGoHome = () => {
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      // If a custom fallback is provided, render it
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="min-h-screen flex items-center justify-center p-4 bg-bg-primary"
          role="alert"
        >
          <div className="w-full max-w-md text-center">
            <motion.div
              initial={{ scale: 0.8, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center"
            >
              <AlertTriangle className="w-10 h-10 text-rose-600 dark:text-rose-400" aria-hidden="true" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-2xl lg:text-3xl font-extrabold text-neutral-950 dark:text-neutral-50 mb-3"
            >
              Ops! Algo deu errado
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-neutral-600 dark:text-neutral-400 mb-6"
            >
              Encontramos um erro inesperado e a página não pôde ser carregada corretamente.
            </motion.p>

            {import.meta.env.DEV && this.state.error && (
              <motion.details
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mb-6 p-4 bg-neutral-100 dark:bg-neutral-800 rounded-xl text-left text-sm font-mono text-neutral-700 dark:text-neutral-300 max-h-40 overflow-auto"
              >
                <summary className="font-semibold mb-2 cursor-pointer text-neutral-950 dark:text-neutral-50">
                  Detalhes técnicos (desenvolvimento)
                </summary>
                <pre className="whitespace-pre-wrap break-words">{this.state.error.message}</pre>
                {this.state.errorInfo?.componentStack && (
                  <pre className="mt-2 whitespace-pre-wrap break-words text-xs opacity-70">
                    {this.state.errorInfo.componentStack}
                  </pre>
                )}
              </motion.details>
            )}

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-3 justify-center"
            >
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={this.handleRetry}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-primary-800 transition-all duration-300 shadow-lg shadow-primary-500/25"
              >
                <RefreshCw className="w-5 h-5" aria-hidden="true" />
                Tentar novamente
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={this.handleGoHome}
                className="inline-flex items-center gap-2 px-6 py-3 bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm text-neutral-700 dark:text-neutral-300 rounded-xl font-semibold border border-neutral-200/50 dark:border-neutral-700/50 hover:border-primary-300/50 dark:hover:border-primary-700/50 transition-all duration-300"
              >
                <Home className="w-5 h-5" aria-hidden="true" />
                Voltar para o início
              </motion.button>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 1 }}
              className="mt-6 text-xs text-neutral-500 dark:text-neutral-400"
            >
              Se o problema persistir, entre em contato com o suporte.
            </motion.p>
          </div>
        </motion.div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;