import { useState, useEffect } from 'react';
import { useRouter } from 'react-router-dom';
import { useSupabase } from '../contexts/SupabaseContext';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const schema = z.object({
  email: z.string().email({ message: 'E-mail inválido' }),
  password: z.string().min(6, { message: 'A senha deve ter pelo menos 6 caracteres' }),
});

type FormData = z.infer<typeof schema>;

interface Props {
  initialValues?: Partial<FormData>;
  isRedirect?: boolean;
}

export function Login({ initialValues = {}, isRedirect = false }: Props) {
  const { supabase } = useSupabase();
  const router = useRouter();
  const { register, handleSubmit: hookFormSubmit, formState } = useForm<FormData>({
    defaultValues: {
      email: initialValues.email || 'user@example.com',
      password: initialValues.password || 'password123',
    },
  });

  const { errors, isSubmitting } = formState;

  const onSubmit = async (data: FormData) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (error) {
        alert(error.message);
        return;
      }

      if (isRedirect) {
        router.push('/feed');
      } else {
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  useEffect(() => {
    if (isRedirect && router.pathname === '/login') {
      router.push('/dashboard');
    }
  }, [isRedirect, router]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">
          Entrar
        </h2>

        <form
          onSubmit={hookFormSubmit(onSubmit)}
          className="space-y-5"
          noValidate
        >
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              E-mail
            </label>
            <div className="mt-1 flex flex-col">
              <input
                type="email"
                {...register('email')}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-gray-50 dark:bg-gray-700 focus:ring-primary-500 focus:border-primary-500 focus:border-transparent sm:text-sm"
                placeholder="seu@email.com"
                aria-label="E-mail"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-500 dark:text-red-400">{errors.email.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Senha
            </label>
            <div className="mt-1 flex flex-col">
              <input
                type="password"
                {...register('password')}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-gray-50 dark:bg-gray-700 focus:ring-primary-500 focus:border-primary-500 focus:border-transparent sm:text-sm"
                placeholder="••••••••"
                aria-label="Senha"
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-500 dark:text-red-400">{errors.password.message}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-4 rounded-md bg-primary-600 text-white font-medium hover:bg-primary-700 dark:hover:bg-primary-500 disabled:opacity-50 transition-colors"
            >
              {isSubmitting ? 'Entrando...' : 'Entrar'}
            </button>
          </div>

          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Não tem conta? <Link
                href="/register"
                className="text-primary-600 dark:text-primary-400 font-medium hover:underline"
              >
                Crie uma conta
              </Link>
            </p>
          </div>
        </form>

        {formState.isSubmitSuccessful && (
          <div className="mt-4 p-4 bg-green-500/20 rounded-md text-green-600 dark:text-green-300 text-center">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L17 11l-6 6" />
            </svg>
            Cadastro realizado com sucesso!
          </div>
        )}

        <div className="mt-8 text-center">
          <div className="flex justify-center space-x-2">
            <div className="flex items-center w-12 h-12 rounded-full bg-primary-500 border-2 border-primary-300 dark:border-primary-600">
              <div className="w-6 h-6 rounded-full bg-primary-500 border-2 border-primary-300 dark:border-primary-600" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}