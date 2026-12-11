import { useState, useEffect } from 'react';
import { useRouter } from 'react-router-dom';
import { useSupabase } from '../contexts/SupabaseContext';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const schema = z.object({
  username: z.string().min(3, { message: 'Nome de usuário deve ter pelo menos 3 caracteres' }),
  email: z.string().email({ message: 'E-mail inválido' }),
  password: z.string().min(6, { message: 'A senha deve ter pelo menos 6 caracteres' }),
  display_name: z.string().min(3, { message: 'Nome completo deve ter pelo menos 3 caracteres' }),
});

type FormData = z.infer<typeof schema>;

interface Props {
  initialValues?: Partial<FormData>;
  isRedirect?: boolean;
}

export function Register({ initialValues = {}, isRedirect = false }: Props) {
  const { supabase } = useSupabase();
  const router = useRouter();
  const { register, handleSubmit: hookFormSubmit, formState } = useForm<FormData>({
    defaultValues: {
      username: initialValues.username || 'novo_usuario',
      email: initialValues.email || 'user@example.com',
      password: initialValues.password || 'password123',
      display_name: initialValues.display_name || 'Nome Completo',
    },
  });

  const { errors, isSubmitting } = formState;

  const onSubmit = async (data: FormData) => {
    try {
      const { error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            username: data.username,
            display_name: data.display_name,
          },
        },
      });

      if (error) {
        alert(error.message);
        return;
      }

      if (isRedirect) {
        router.push('/login');
      } else {
        router.push('/feed');
      }
    } catch (error) {
      console.error('Registration error:', error);
    }
  };

  useEffect(() => {
    if (isRedirect && router.pathname === '/register') {
      router.push('/login');
    }
  }, [isRedirect, router]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">
          Criar Conta
        </h2>

        <form
          onSubmit={hookFormSubmit(onSubmit)}
          className="space-y-5"
          noValidate
        >
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Nome de Usuário
            </label>
            <div className="mt-1 flex flex-col">
              <input
                type="text"
                {...register('username')}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-gray-50 dark:bg-gray-700 focus:ring-primary-500 focus:border-primary-500 focus:border-transparent sm:text-sm"
                placeholder="novo_usuario"
                aria-label="Nome de usuário"
              />
              {errors.username && (
                <p className="mt-1 text-sm text-red-500 dark:text-red-400">{errors.username.message}</p>
              )}
            </div>
          </div>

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

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Nome Completo
            </label>
            <div className="mt-1 flex flex-col">
              <input
                type="text"
                {...register('display_name')}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-gray-50 dark:bg-gray-700 focus:ring-primary-500 focus:border-primary-500 focus:border-transparent sm:text-sm"
                placeholder="Nome Completo"
                aria-label="Nome Completo"
              />
              {errors.display_name && (
                <p className="mt-1 text-sm text-red-500 dark:text-red-400">{errors.display_name.message}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-4 rounded-md bg-primary-600 text-white font-medium hover:bg-primary-700 dark:hover:bg-primary-500 disabled:opacity-50 transition-colors"
            >
              {isSubmitting ? 'Criando conta...' : 'Criar conta'}
            </button>
          </div>

          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Já tem conta? <Link
                href="/login"
                className="text-primary-600 dark:text-primary-400 font-medium hover:underline"
              >
                Entrar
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
      </div>
    </div>
  );
}